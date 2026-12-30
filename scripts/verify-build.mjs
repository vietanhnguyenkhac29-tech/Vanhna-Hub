/**
 * Vanhna Hub — Script kiểm tra chất lượng build offline (Zero CDN trong Hub Shell)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(__dirname, '..', 'dist');

const REQUIRED_PATHS = [
  'index.html',
  'manifest.webmanifest',
  'sw.js',
  'theme-bootstrap.js',
  'icons/icon.svg',
  'apps/vanhmico/index.html',
  'apps/vanhmico/aac-board.html',
  'apps/vanhmico/pronunciation.html',
  'apps/vanhmico/sign-language.html',
  'apps/vanhmico/assets/icons/icon-192.png',
  'apps/vanhmico/vanhnahub-meta.json',
  'apps/cleanbox/index.html',
  'apps/cleanbox/js/core.js',
  'apps/cleanbox/assets/icon-192.png',
  'apps/cleanbox/vanhnahub-meta.json',
  'apps/shenhe-translate/index.html',
  'apps/shenhe-translate/assets/icon-192.png',
  'apps/shenhe-translate/vanhnahub-meta.json',
  'apps/yibohuy/index.html',
  'apps/yibohuy/icon-192.png',
  'apps/yibohuy/vanhnahub-meta.json',
  'apps/hosheno/index.html',
  'apps/hosheno/assets/icon-192.png',
  'apps/hosheno/vanhnahub-meta.json',
  '.nojekyll'
];

const errors = [];

for (const rel of REQUIRED_PATHS) {
  const full = path.join(DIST, rel);
  if (!fs.existsSync(full)) {
    errors.push(`Thiếu tệp bắt buộc: dist/${rel}`);
  }
}

// Kiểm tra dist/index.html không phụ thuộc CDN ngoài
const indexPath = path.join(DIST, 'index.html');
if (fs.existsSync(indexPath)) {
  const html = fs.readFileSync(indexPath, 'utf8');
  if (/https?:\/\/(cdn\.|fonts\.googleapis\.com|fonts\.gstatic\.com|unpkg\.com|jsdelivr)/i.test(html)) {
    errors.push('Phát hiện liên kết CDN ngoài trong dist/index.html (vi phạm tiêu chuẩn Offline-first).');
  }
  if (!/manifest\.webmanifest/.test(html)) {
    errors.push('dist/index.html chưa liên kết manifest.webmanifest.');
  }
}

// Kiểm tra manifest hợp lệ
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

// Thống kê dung lượng
function dirSize(dir) {
  let total = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) total += dirSize(full);
    else total += fs.statSync(full).size;
  }
  return total;
}

const totalBytes = dirSize(DIST);
const appsBytes = fs.existsSync(path.join(DIST, 'apps')) ? dirSize(path.join(DIST, 'apps')) : 0;
const hubBytes = totalBytes - appsBytes;

console.log('\n✓ Xác thực bản build Vanhna Hub thành công:');
console.log(`  - Dung lượng Hub Shell: ${(hubBytes / 1024).toFixed(1)} KB`);
console.log(`  - Dung lượng Apps tích hợp (5 ứng dụng): ${(appsBytes / 1024 / 1024).toFixed(2)} MB`);
console.log(`  - Tổng dung lượng dist/: ${(totalBytes / 1024 / 1024).toFixed(2)} MB`);
console.log(`  - Đạt chuẩn Offline-first (Zero CDN trong Hub Shell).`);
