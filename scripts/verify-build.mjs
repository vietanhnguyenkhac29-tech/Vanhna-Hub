/**
 * Vanhna Hub — Script kiểm tra chất lượng build offline động theo apps-lock.json
 * - Kiểm tra Hub Shell zero-CDN, manifest.webmanifest hợp lệ, sw.js tồn tại.
 * - Tự động xác thực TẤT CẢ ứng dụng khai báo trong apps-lock.json (không hardcode).
 * - Cảnh báo rõ ràng nếu ứng dụng con có liên kết CDN ngoài (nhưng không chặn build).
 * - Sinh tệp dist/offline-manifest.json để UI tải trước toàn bộ gói offline kèm tiến độ.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const LOCK_PATH = path.join(ROOT, 'apps-lock.json');

const CORE_REQUIRED = [
  'index.html',
  'manifest.webmanifest',
  'sw.js',
  'theme-bootstrap.js',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  '.nojekyll'
];

const errors = [];
const warnings = [];

for (const rel of CORE_REQUIRED) {
  if (!fs.existsSync(path.join(DIST, rel))) {
    errors.push(`Thiếu tệp cốt lõi: dist/${rel}`);
  }
}

// Kiểm tra động mọi app trong apps-lock.json
let appCount = 0;
if (fs.existsSync(LOCK_PATH)) {
  const lock = JSON.parse(fs.readFileSync(LOCK_PATH, 'utf8'));
  const appIds = Object.keys(lock.apps || {});
  appCount = appIds.length;

  const registryPath = path.join(ROOT, 'src', 'config', 'apps.registry.ts');
  const registryText = fs.existsSync(registryPath) ? fs.readFileSync(registryPath, 'utf8') : '';

  for (const appId of appIds) {
    const appDir = path.join(DIST, 'apps', appId);
    const indexFile = path.join(appDir, 'index.html');
    const metaFile = path.join(appDir, 'vanhnahub-meta.json');

    if (!fs.existsSync(indexFile)) {
      errors.push(`Thiếu trang chủ ứng dụng con: dist/apps/${appId}/index.html`);
      continue;
    }
    if (!fs.existsSync(metaFile)) {
      errors.push(`Thiếu metadata phiên bản: dist/apps/${appId}/vanhnahub-meta.json`);
    }
    if (registryText && !registryText.includes(`id: '${appId}'`) && !registryText.includes(`id: "${appId}"`)) {
      warnings.push(`Ứng dụng "${appId}" có trong apps-lock.json nhưng chưa đăng ký trong src/config/apps.registry.ts.`);
    }

    // Kiểm tra CDN ngoài trong index.html của app con để báo minh bạch
    const childHtml = fs.readFileSync(indexFile, 'utf8');
    if (/https?:\/\/(cdn\.|cdnjs\.|fonts\.googleapis\.com|fonts\.gstatic\.com|unpkg\.com|jsdelivr)/i.test(childHtml)) {
      warnings.push(`Ứng dụng con "${appId}" có tham chiếu CDN ngoài trong index.html (chế độ Offline một phần).`);
    }
  }
} else {
  warnings.push('Không tìm thấy apps-lock.json để đối chiếu động.');
}

// Kiểm tra dist/index.html (Hub Shell bắt buộc Zero CDN)
const indexPath = path.join(DIST, 'index.html');
if (fs.existsSync(indexPath)) {
  const html = fs.readFileSync(indexPath, 'utf8');
  if (/https?:\/\/(cdn\.|cdnjs\.|fonts\.googleapis\.com|fonts\.gstatic\.com|unpkg\.com|jsdelivr)/i.test(html)) {
    errors.push('Phát hiện liên kết CDN ngoài trong dist/index.html (vi phạm tiêu chuẩn Offline-first).');
  }
  if (!/manifest\.webmanifest/.test(html)) {
    errors.push('dist/index.html chưa liên kết manifest.webmanifest.');
  }
}

// Kiểm tra manifest.webmanifest hợp lệ
const manifestPath = path.join(DIST, 'manifest.webmanifest');
if (fs.existsSync(manifestPath)) {
  try {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    if (!manifest.name || !manifest.short_name || !Array.isArray(manifest.icons) || manifest.icons.length === 0) {
      errors.push('manifest.webmanifest thiếu trường bắt buộc (name/short_name/icons).');
    }
  } catch (err) {
    errors.push(`manifest.webmanifest không phải JSON hợp lệ: ${err.message}`);
  }
}

if (errors.length > 0) {
  console.error('\n❌ Kiểm tra build thất bại:');
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

// Sinh dist/offline-manifest.json cho tính năng "Tải trọn bộ Offline"
const offlineUrls = [];
let totalBytes = 0;
function walkDist(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkDist(full);
      continue;
    }
    const size = fs.statSync(full).size;
    totalBytes += size;
    const rel = path.relative(DIST, full).replace(/\\/g, '/');
    if (rel === '.nojekyll' || rel === 'offline-manifest.json' || rel === 'sw.js') continue;
    offlineUrls.push(`./${rel}`);
  }
}
walkDist(DIST);
offlineUrls.sort();

const appsBytes = (() => {
  const appsDir = path.join(DIST, 'apps');
  if (!fs.existsSync(appsDir)) return 0;
  let sum = 0;
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) walk(full);
      else sum += fs.statSync(full).size;
    }
  };
  walk(appsDir);
  return sum;
})();

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const offlineManifest = {
  version: pkg.version || '1.0.3',
  generatedAt: new Date().toISOString(),
  fileCount: offlineUrls.length,
  totalBytes,
  urls: offlineUrls
};
fs.writeFileSync(path.join(DIST, 'offline-manifest.json'), JSON.stringify(offlineManifest), 'utf8');

const hubBytes = totalBytes - appsBytes;
console.log(`\n✓ Xác thực bản build Vanhna Hub v${offlineManifest.version} thành công:`);
console.log(`  - Dung lượng Hub Shell: ${(hubBytes / 1024).toFixed(1)} KB`);
console.log(`  - Dung lượng Apps tích hợp (${appCount} ứng dụng): ${(appsBytes / 1024 / 1024).toFixed(2)} MB`);
console.log(`  - Tổng dung lượng dist/: ${(totalBytes / 1024 / 1024).toFixed(2)} MB (${offlineUrls.length} tệp offline)`);
console.log('  - Đạt chuẩn Offline-first (Zero CDN trong Hub Shell).');

if (warnings.length > 0) {
  console.log('\nℹ Ghi chú tương thích offline:');
  for (const w of warnings) console.log(`  - ${w}`);
}
