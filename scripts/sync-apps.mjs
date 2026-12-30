/**
 * Vanhna Hub — Script đồng bộ mã nguồn sạch của các ứng dụng con (VANHMICO, CleanBox...)
 * từ GitHub về public/apps/<id>/ để chạy 100% cục bộ & cùng origin (offline-first).
 *
 * Cách dùng:
 *   node scripts/sync-apps.mjs            # Đồng bộ theo đúng commit đã ghim trong apps-lock.json
 *   node scripts/sync-apps.mjs --latest   # Kéo nhánh main mới nhất và cập nhật apps-lock.json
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

function removeIfExists(target) {
  if (fs.existsSync(target)) {
    fs.rmSync(target, { recursive: true, force: true });
  }
}

function copyFiltered(srcDir, destDir, excludeSet) {
  fs.mkdirSync(destDir, { recursive: true });
  const entries = fs.readdirSync(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    const rel = path.relative(srcDir, path.join(srcDir, entry.name));
    if (excludeSet.has(entry.name) || excludeSet.has(rel.replace(/\\/g, '/'))) {
      continue;
    }
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyRecursive(srcPath, destPath, srcPath, excludeSet);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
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

function syncOneApp(appId, spec, tmpRoot) {
  const repoUrl = `https://github.com/${spec.repo}.git`;
  const cloneDir = path.join(tmpRoot, appId);
  const destDir = path.join(ROOT, spec.targetDir);

  console.log(`\n→ Đang đồng bộ ${appId} (${spec.repo})...`);
  removeIfExists(cloneDir);

  const ref = useLatest ? spec.branch : spec.commit;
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

  // Xóa thư mục đích cũ và copy lại bản sạch
  removeIfExists(destDir);
  const excludeSet = new Set((spec.excludePaths || []).map((p) => p.replace(/\\/g, '/')));
  copyRecursive(cloneDir, destDir, cloneDir, excludeSet);

  // Kiểm tra file index.html tồn tại
  if (!fs.existsSync(path.join(destDir, 'index.html'))) {
    throw new Error(`Thiếu index.html sau khi đồng bộ ${appId}!`);
  }

  // Ghi metadata nhẹ phục vụ hiển thị trong Hub
  const meta = {
    id: appId,
    repo: spec.repo,
    commit: resolvedCommit,
    version: spec.version,
    syncedAt: new Date().toISOString()
  };
  fs.writeFileSync(path.join(destDir, 'vanhnahub-meta.json'), JSON.stringify(meta, null, 2), 'utf8');

  console.log(`  ✓ Hoàn tất ${appId} @ ${resolvedCommit.slice(0, 7)} → ${spec.targetDir}`);
  return resolvedCommit;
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
      const resolvedCommit = syncOneApp(appId, spec, tmpRoot);
      if (useLatest && spec.commit !== resolvedCommit) {
        spec.commit = resolvedCommit;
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
