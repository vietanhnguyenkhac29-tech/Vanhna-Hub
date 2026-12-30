/**
 * Vanhna Hub — Script đồng bộ mã nguồn sạch của các ứng dụng con trong hệ sinh thái
 * từ GitHub về public/apps/<id>/ để chạy 100% cục bộ & cùng origin (offline-first).
 *
 * Cách dùng:
 *   node scripts/sync-apps.mjs            # Đồng bộ theo đúng commit đã ghim trong apps-lock.json
 *   node scripts/sync-apps.mjs --latest   # Kéo nhánh main mới nhất, tự nhận diện tag version và cập nhật apps-lock.json
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LOCK_PATH = path.join(ROOT, 'apps-lock.json');
const useLatest = process.argv.includes('--latest');

const LEGACY_CHILD_CACHE_PREFIXES = {
  vanhmico: ['vanhmico-cache-'],
  cleanbox: ['cleanbox-cache-'],
  'shenhe-translate': ['shenhe-translate-'],
  yibohuy: ['yibohuy-'],
  hosheno: ['hosheno-']
};

function removeIfExists(target) {
  if (fs.existsSync(target)) {
    fs.rmSync(target, { recursive: true, force: true });
  }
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
    if (excludeSet.has(entry.name) || excludeSet.has(rel)) {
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

/**
 * Thay sw.js của ứng dụng con (khi đóng gói trong Hub) bằng worker tự hủy an toàn:
 * - Không chặn fetch để tránh kẹt bản cũ (Hub SW duy nhất quản lý cache offline-first).
 * - Chỉ xóa cache cũ của chính app con đó, tuyệt đối KHÔNG xóa cache của Vanhna Hub hay app khác.
 */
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

  // Xóa thư mục đích cũ và copy lại bản sạch
  removeIfExists(destDir);
  const excludeSet = new Set((spec.excludePaths || []).map((p) => p.replace(/\\/g, '/')));
  copyRecursive(cloneDir, destDir, cloneDir, excludeSet);

  // Kiểm tra file index.html tồn tại
  if (!fs.existsSync(path.join(destDir, 'index.html'))) {
    throw new Error(`Thiếu index.html sau khi đồng bộ ${appId}!`);
  }

  // Vô hiệu hóa Service Worker riêng của app con để tránh xung đột cache trong Hub
  neutralizeChildServiceWorker(destDir, appId);

  // Ghi metadata nhẹ phục vụ hiển thị & kiểm tra cập nhật trong Hub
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

  const lock = JSON.parse(fs.readFileSync(LOCK_PATH, 'utf8'));
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'vanhnahub-sync-'));

  try {
    let changed = false;
    for (const [appId, spec] of Object.entries(lock.apps)) {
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
      console.log('\n✓ Đã cập nhật apps-lock.json');
    }
    console.log('\n🎉 Đồng bộ toàn bộ ứng dụng con thành công!');
  } finally {
    removeIfExists(tmpRoot);
  }
}

main();
