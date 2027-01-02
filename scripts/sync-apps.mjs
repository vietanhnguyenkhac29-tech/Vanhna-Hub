/**
 * Vanhna Hub — Script đồng bộ mã nguồn sạch của toàn bộ ứng dụng con trong hệ sinh thái
 * từ GitHub về public/apps/<id>/ để chạy 100% cục bộ & cùng origin (offline-first).
 *
 * Tự động:
 * - Build npm (Vite/React...) nếu spec khai `build: { type: "npm" }`.
 * - Tự nhận diện tag version semver mới nhất khi chạy `--latest`.
 * - Thay thế `sw.js` của app con bằng stub tự hủy an toàn + guard đăng ký SW trong iframe.
 * - Tự động nâng `CACHE_NAME` trong `public/sw.js` khi `--latest` cập nhật app để PWA làm mới cache.
 *
 * Cách dùng:
 *   node scripts/sync-apps.mjs                # Đồng bộ đúng commit ghim trong apps-lock.json
 *   node scripts/sync-apps.mjs --latest       # Kéo nhánh mới nhất và cập nhật apps-lock.json + sw.js
 *   node scripts/sync-apps.mjs --only guana   # Chỉ đồng bộ 1 ứng dụng cụ thể
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LOCK_PATH = path.join(ROOT, 'apps-lock.json');
const SW_PATH = path.join(ROOT, 'public', 'sw.js');

const useLatest = process.argv.includes('--latest');
const onlyIdx = process.argv.indexOf('--only');
const onlyAppId = onlyIdx !== -1 ? process.argv[onlyIdx + 1] : null;

const LEGACY_CHILD_CACHE_PREFIXES = {
  vanhmico: ['vanhmico-cache-'],
  cleanbox: ['cleanbox-cache-'],
  'shenhe-translate': ['shenhe-translate-'],
  yibohuy: ['yibohuy-'],
  hosheno: ['hosheno-'],
  guana: ['workbox-precache-']
};

const SW_GUARD_PREFIX =
  '((..._args) => (window.self === window.top ? navigator.serviceWorker.register(..._args) : Promise.resolve({ addEventListener() {}, removeEventListener() {}, update() { return Promise.resolve(); }, unregister() { return Promise.resolve(false); }, installing: null, waiting: null, active: null })))(';

function removeIfExists(target) {
  if (fs.existsSync(target)) {
    fs.rmSync(target, { recursive: true, force: true });
  }
}

function matchesExclude(name, rel, excludeSet) {
  if (excludeSet.has(name) || excludeSet.has(rel)) return true;
  if (excludeSet.has('workbox-*.js') && /^workbox-.*\.js$/i.test(name)) return true;
  return false;
}

function copyRecursive(currentSrc, currentDest, rootSrc, excludeSet) {
  const relFromRoot = path.relative(rootSrc, currentSrc).replace(/\\/g, '/');
  if (relFromRoot && excludeSet.has(relFromRoot)) {
    return;
  }
  fs.mkdirSync(currentDest, { recursive: true });
  for (const entry of fs.readdirSync(currentSrc, { withFileTypes: true })) {
    const fullSrc = path.join(currentSrc, entry.name);
    const fullDest = path.join(currentDest, entry.name);
    const rel = path.relative(rootSrc, fullSrc).replace(/\\/g, '/');
    if (matchesExclude(entry.name, rel, excludeSet)) {
      continue;
    }
    if (entry.isDirectory()) {
      copyRecursive(fullSrc, fullDest, rootSrc, excludeSet);
    } else if (entry.isFile()) {
      fs.copyFileSync(fullSrc, fullDest);
    }
  }
}

function parseSemver(version) {
  const match = String(version || '')
    .trim()
    .match(/^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/);
  if (!match) return null;
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4] || '',
    normalized: `${match[1]}.${match[2]}.${match[3]}${match[4] ? `-${match[4]}` : ''}`
  };
}

function compareSemver(a, b) {
  if (a.major !== b.major) return a.major - b.major;
  if (a.minor !== b.minor) return a.minor - b.minor;
  if (a.patch !== b.patch) return a.patch - b.patch;
  if (!a.prerelease && b.prerelease) return 1;
  if (a.prerelease && !b.prerelease) return -1;
  return a.prerelease.localeCompare(b.prerelease);
}

function resolveLatestTagVersion(repoUrl, fallbackVersion, cloneDir) {
  try {
    const out = execFileSync('git', ['ls-remote', '--tags', '--refs', repoUrl], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    });
    const parsed = out
      .split(/\r?\n/)
      .map((line) => line.split('\t')[1] || '')
      .filter((ref) => ref.startsWith('refs/tags/'))
      .map((ref) => parseSemver(ref.slice('refs/tags/'.length)))
      .filter(Boolean)
      .sort(compareSemver);

    if (parsed.length > 0) {
      return parsed[parsed.length - 1].normalized;
    }
  } catch {
    // Fallback below if ls-remote fails
  }

  try {
    const pkgPath = path.join(cloneDir, 'package.json');
    if (fs.existsSync(pkgPath)) {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      const semver = parseSemver(pkg.version);
      if (semver) return semver.normalized;
    }
  } catch {
    // Ignore malformed package.json
  }

  return fallbackVersion;
}

function runNpmBuild(cloneDir) {
  const isWin = process.platform === 'win32';
  const execOpts = { cwd: cloneDir, stdio: 'inherit' };
  console.log('  Đang cài đặt thư viện & build ứng dụng...');
  if (isWin) {
    const comspec = process.env.ComSpec || 'cmd.exe';
    execFileSync(comspec, ['/d', '/s', '/c', 'npm ci --no-audit --no-fund'], execOpts);
    execFileSync(comspec, ['/d', '/s', '/c', 'npm run build'], execOpts);
  } else {
    execFileSync('npm', ['ci', '--no-audit', '--no-fund'], execOpts);
    execFileSync('npm', ['run', 'build'], execOpts);
  }
}

function stripNestedPwaFromIndex(indexPath) {
  if (!fs.existsSync(indexPath)) return;
  let html = fs.readFileSync(indexPath, 'utf8');
  html = html.replace(/<link\b[^>]*rel=["']manifest["'][^>]*>\s*/gi, '');
  html = html.replace(/<script\b[^>]*id=["']vite-plugin-pwa:register-sw["'][^>]*><\/script>\s*/gi, '');
  fs.writeFileSync(indexPath, html, 'utf8');
}

function neutralizeChildServiceWorker(destDir, appId) {
  const swPath = path.join(destDir, 'sw.js');
  if (!fs.existsSync(swPath)) return;

  const prefixes = LEGACY_CHILD_CACHE_PREFIXES[appId] || [`${appId}-`];
  const stub = `/**
 * Vanhna Hub managed stub for ${appId}.
 * Child Service Workers are disabled inside the Hub to prevent stale cache-first responses
 * and stop child activate handlers from wiping Vanhna Hub's unified offline cache.
 */
const LEGACY_PREFIXES = ${JSON.stringify(prefixes)};

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const keys = await caches.keys();
        await Promise.all(
          keys
            .filter((key) => LEGACY_PREFIXES.some((prefix) => key.startsWith(prefix)))
            .map((key) => caches.delete(key))
        );
      } catch (_err) {
        // Ignore cache cleanup errors
      }
      try {
        await self.registration.unregister();
      } catch (_err) {
        // Ignore unregister errors
      }
    })()
  );
});
`;
  fs.writeFileSync(swPath, stub, 'utf8');
}

function guardNestedServiceWorkers(dir) {
  let patchedCount = 0;
  const walk = (cur) => {
    for (const entry of fs.readdirSync(cur, { withFileTypes: true })) {
      const full = path.join(cur, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (/\.(html?|m?js)$/i.test(entry.name) && entry.name !== 'sw.js') {
        const content = fs.readFileSync(full, 'utf8');
        if (
          !content.includes('navigator.serviceWorker.register(') ||
          content.includes('window.self === window.top ? navigator.serviceWorker.register')
        ) {
          continue;
        }
        const updated = content.replace(/navigator\.serviceWorker\.register\(/g, SW_GUARD_PREFIX);
        if (updated !== content) {
          fs.writeFileSync(full, updated, 'utf8');
          patchedCount += 1;
        }
      }
    }
  };
  walk(dir);
  if (patchedCount > 0) {
    console.log(`  ✓ Đã bảo vệ ${patchedCount} tệp khỏi xung đột nested Service Worker`);
  }
}

function bumpSwCacheStamp() {
  if (!fs.existsSync(SW_PATH)) return;
  const swText = fs.readFileSync(SW_PATH, 'utf8');
  const stamp = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 12);
  const updated = swText.replace(
    /const CACHE_NAME = 'vanhnahub-shell-([^']+)';/,
    (_m, current) => {
      const base = current.replace(/-sync\d+$/, '');
      return `const CACHE_NAME = 'vanhnahub-shell-${base}-sync${stamp}';`;
    }
  );
  if (updated !== swText) {
    fs.writeFileSync(SW_PATH, updated, 'utf8');
    console.log(`  ✓ Đã nâng CACHE_NAME trong public/sw.js (sync${stamp})`);
  }
}

function syncOneApp(appId, spec, tmpRoot) {
  const repoUrl = `https://github.com/${spec.repo}.git`;
  const cloneDir = path.join(tmpRoot, appId);
  const destDir = path.join(ROOT, spec.targetDir);

  console.log(`\n→ Đang đồng bộ ${appId} (${spec.repo})...`);
  removeIfExists(cloneDir);

  execFileSync('git', ['clone', '--quiet', '--depth', '1', '--branch', spec.branch, repoUrl, cloneDir], {
    stdio: 'inherit'
  });

  if (!useLatest) {
    const headSha = execFileSync('git', ['-C', cloneDir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    if (headSha !== spec.commit) {
      console.log(`  Đang chuyển về commit ghim ${spec.commit.slice(0, 7)}...`);
      execFileSync('git', ['-C', cloneDir, 'fetch', '--quiet', '--depth', '1', 'origin', spec.commit], {
        stdio: 'inherit'
      });
      execFileSync('git', ['-C', cloneDir, 'checkout', '--quiet', spec.commit], {
        stdio: 'inherit'
      });
    }
  }

  const resolvedCommit = execFileSync('git', ['-C', cloneDir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const resolvedVersion = useLatest
    ? resolveLatestTagVersion(repoUrl, spec.version, cloneDir)
    : spec.version;

  let copySrcDir = cloneDir;
  const excludeList = [...(spec.excludePaths || [])];
  if (spec.build && spec.build.type === 'npm') {
    runNpmBuild(cloneDir);
    copySrcDir = path.join(cloneDir, spec.build.distDir || 'dist');
    if (!fs.existsSync(copySrcDir)) {
      throw new Error(`Không tìm thấy thư mục build ${copySrcDir} cho ${appId}!`);
    }
    if (spec.build.stripPwaSw) {
      excludeList.push('registerSW.js', 'sw.js', 'workbox-*.js', 'manifest.webmanifest');
    }
  }

  removeIfExists(destDir);
  const excludeSet = new Set(excludeList.map((p) => p.replace(/\\/g, '/')));
  copyRecursive(copySrcDir, destDir, copySrcDir, excludeSet);

  const indexPath = path.join(destDir, 'index.html');
  if (!fs.existsSync(indexPath)) {
    throw new Error(`Thiếu index.html sau khi đồng bộ ${appId}!`);
  }

  if (spec.build && spec.build.stripPwaSw) {
    stripNestedPwaFromIndex(indexPath);
  }
  neutralizeChildServiceWorker(destDir, appId);
  guardNestedServiceWorkers(destDir);

  const meta = {
    id: appId,
    repo: spec.repo,
    commit: resolvedCommit,
    version: resolvedVersion,
    syncedAt: new Date().toISOString()
  };
  fs.writeFileSync(path.join(destDir, 'vanhnahub-meta.json'), JSON.stringify(meta, null, 2) + '\n', 'utf8');

  console.log(`  ✓ Hoàn tất ${appId} v${resolvedVersion} @ ${resolvedCommit.slice(0, 7)} → ${spec.targetDir}`);
  return { commit: resolvedCommit, version: resolvedVersion };
}

function main() {
  if (!fs.existsSync(LOCK_PATH)) {
    throw new Error('Không tìm thấy apps-lock.json');
  }
  if (onlyIdx !== -1 && (!onlyAppId || onlyAppId.startsWith('--'))) {
    throw new Error('Cờ --only cần kèm tên ứng dụng hợp lệ (vd: --only guana).');
  }

  const lock = JSON.parse(fs.readFileSync(LOCK_PATH, 'utf8'));
  if (onlyAppId && !Object.prototype.hasOwnProperty.call(lock.apps, onlyAppId)) {
    throw new Error(`Không tìm thấy ứng dụng "${onlyAppId}" trong apps-lock.json`);
  }
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'vanhnahub-sync-'));

  try {
    let changed = false;
    for (const [appId, spec] of Object.entries(lock.apps)) {
      if (onlyAppId && appId !== onlyAppId) continue;
      const resolved = syncOneApp(appId, spec, tmpRoot);
      if (useLatest && (spec.commit !== resolved.commit || spec.version !== resolved.version)) {
        spec.commit = resolved.commit;
        spec.version = resolved.version;
        changed = true;
      }
    }
    if (changed) {
      lock.updatedAt = new Date().toISOString();
      fs.writeFileSync(LOCK_PATH, JSON.stringify(lock, null, 2) + '\n', 'utf8');
      bumpSwCacheStamp();
      console.log('\n✓ Đã cập nhật apps-lock.json');
    }
    console.log('\n🎉 Đồng bộ toàn bộ ứng dụng con thành công!');
  } finally {
    removeIfExists(tmpRoot);
  }
}

main();
