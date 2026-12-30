import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import appsLock from '../apps-lock.json';
import {
  buildAppUrl,
  getAllSearchableEntries,
  getAppById,
  INSTALLED_APPS,
  normalizeVietnamese,
  searchEntries
} from '../src/config/apps.registry';
import { formatHashRoute, parseHashRoute } from '../src/hooks/useHashRouter';
import { BACKUP_FORMAT, BACKUP_SCHEMA_VERSION, validateBackupJson } from '../src/services/backup';
import { generateSalt, hashPin, isValidPinFormat, verifyPin } from '../src/services/lock';
import { detectOs } from '../src/services/platform';
import { formatBytes, sanitizeHubSettings } from '../src/services/storage';

describe('Vanhna Hub — Registry & Search', () => {
  it('hiển thị đúng 5 ứng dụng đã tích hợp kèm avatar PNG thật & đồng bộ apps-lock.json', () => {
    expect(INSTALLED_APPS.map((a) => a.id)).toEqual([
      'vanhmico',
      'cleanbox',
      'shenhe-translate',
      'yibohuy',
      'hosheno'
    ]);
    expect(getAppById('vanhmico')?.shortcuts.length).toBe(3);
    expect(getAppById('cleanbox')?.shortcuts.length).toBe(24);
    expect(getAppById('shenhe-translate')?.avatarUrl).toBe('./apps/shenhe-translate/assets/icon-192.png');
    expect(getAppById('yibohuy')?.avatarUrl).toBe('./apps/yibohuy/icon-192.png');
    expect(getAppById('hosheno')?.avatarUrl).toBe('./apps/hosheno/assets/icon-192.png');

    const lockApps = appsLock.apps as Record<string, { commit: string; version: string; targetDir: string }>;
    for (const app of INSTALLED_APPS) {
      expect(app.pinnedCommit).toMatch(/^[0-9a-f]{40}$/);
      expect(app.avatarUrl).toBeTruthy();

      const locked = lockApps[app.id];
      expect(locked).toBeDefined();

      const metaPath = path.resolve(process.cwd(), locked.targetDir, 'vanhnahub-meta.json');
      expect(fs.existsSync(metaPath)).toBe(true);
      const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8')) as { commit: string; version: string };
      expect(meta.commit).toBe(locked.commit);
      expect(meta.version).toBe(locked.version);

      const swPath = path.resolve(process.cwd(), locked.targetDir, 'sw.js');
      if (fs.existsSync(swPath)) {
        const swContent = fs.readFileSync(swPath, 'utf8');
        expect(swContent).not.toContain("addEventListener('fetch'");
        expect(swContent).toContain('unregister()');
      }
    }
  });

  it('tìm kiếm tiếng Việt không dấu chính xác', () => {
    expect(normalizeVietnamese('Bảng giao tiếp Đời sống')).toBe('bang giao tiep doi song');

    const entries = getAllSearchableEntries();
    const vietqr = searchEntries('vietqr', entries);
    expect(vietqr.some((e) => e.key === 'cleanbox:vietqr-generator')).toBe(true);

    const cccd = searchEntries('che mo cccd', entries);
    expect(cccd.some((e) => e.key === 'cleanbox:image-redact')).toBe(true);

    const speech = searchEntries('phat am', entries);
    expect(speech.some((e) => e.key === 'vanhmico:pronunciation')).toBe(true);

    const weather = searchEntries('thoi tiet', entries);
    expect(weather.some((e) => e.key === 'yibohuy:weather-home')).toBe(true);

    const translate = searchEntries('dich', entries);
    expect(translate.some((e) => e.key === 'shenhe-translate:translate-text')).toBe(true);

    const book = searchEntries('lap trinh', entries);
    expect(book.some((e) => e.key === 'hosheno:book-home')).toBe(true);
  });

  it('ngăn chặn path traversal và gắn cache-buster trước #hash khi ghép URL ứng dụng con', () => {
    const cb = getAppById('cleanbox')!;
    const hosheno = getAppById('hosheno')!;
    expect(buildAppUrl(cb, 'index.html#vietqr-generator')).toBe('./apps/cleanbox/index.html#vietqr-generator');
    expect(buildAppUrl(cb, 'index.html#vietqr-generator', false, 'r2')).toBe(
      './apps/cleanbox/index.html?v=r2#vietqr-generator'
    );
    expect(buildAppUrl(hosheno, undefined, true, '1325795')).toBe(
      'https://vietanhnguyenkhac29-tech.github.io/Hosheno-a-book-programmers/?v=1325795'
    );
    expect(buildAppUrl(cb, '../../etc/passwd')).toBe(cb.entryUrl);
    expect(buildAppUrl(cb, 'javascript:alert(1)')).toBe(cb.entryUrl);
  });
});

describe('Vanhna Hub — Hash Router', () => {
  it('parse và format đúng các route hợp lệ', () => {
    expect(parseHashRoute('#home').view).toBe('home');
    expect(parseHashRoute('#storage').view).toBe('storage');
    expect(parseHashRoute('#app/cleanbox?path=index.html%23vietqr-generator')).toEqual({
      view: 'app',
      appId: 'cleanbox',
      subPath: 'index.html#vietqr-generator'
    });
    expect(parseHashRoute('#app/khong-ton-tai').view).toBe('home');

    const formatted = formatHashRoute({
      view: 'app',
      appId: 'vanhmico',
      subPath: 'aac-board.html'
    });
    expect(formatted).toBe('#app/vanhmico?path=aac-board.html');
  });
});

describe('Vanhna Hub — Sao lưu & Bảo mật', () => {
  it('xác thực tệp sao lưu hợp lệ và lọc sạch khóa lạ / ảnh không an toàn', () => {
    const valid = JSON.stringify({
      format: BACKUP_FORMAT,
      schemaVersion: BACKUP_SCHEMA_VERSION,
      exportedAt: '2026-12-30T08:00:00.000Z',
      hubSettings: { displayName: 'Việt Anh', theme: 'sepia', density: 'airy', fontScale: 'large' },
      apps: {
        vanhmico: {
          localStorage: {
            'vanhmico.settings.v1': '{"language":"vi"}',
            'evil.injected.key': 'bad'
          },
          customCards: [
            { id: 'c1', label: 'Nước', imageDataUrl: 'data:image/png;base64,AAAA' },
            { id: 'c2', label: 'XSS', imageDataUrl: 'javascript:alert(1)' }
          ]
        },
        cleanbox: {
          localStorage: {
            'cleanbox-theme': 'light',
            'cleanbox-quick-note': '[]',
            'cb-sidebar-collapsed': '0',
            'untrusted-key': 'nope'
          }
        }
      }
    });

    const res = validateBackupJson(valid);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.summary.vanhmicoKeyCount).toBe(1);
      expect(res.summary.vanhmicoCardCount).toBe(1);
      expect(res.summary.cleanboxKeyCount).toBe(3);
      expect(res.payload.hubSettings.displayName).toBe('Việt Anh');
      expect(res.payload.hubSettings.theme).toBe('sepia');
    }
  });

  it('từ chối JSON hỏng hoặc sai định dạng', () => {
    expect(validateBackupJson('{not json').ok).toBe(false);
    expect(validateBackupJson('{"format":"other","schemaVersion":1}').ok).toBe(false);
    expect(validateBackupJson('').ok).toBe(false);
  });

  it('băm và xác minh PIN an toàn bằng SHA-256 + salt', async () => {
    expect(isValidPinFormat('1234')).toBe(true);
    expect(isValidPinFormat('12')).toBe(false);
    expect(isValidPinFormat('abcd')).toBe(false);

    const salt = generateSalt();
    const hash = await hashPin('2580', salt);
    expect(hash).not.toBe('2580');
    expect(await verifyPin('2580', salt, hash)).toBe(true);
    expect(await verifyPin('1111', salt, hash)).toBe(false);
  });

  it('chuẩn hóa cài đặt và dung lượng an toàn', () => {
    const clean = sanitizeHubSettings({ theme: 'neon', density: 'ultra', displayName: '  An  ' });
    expect(clean.theme).toBe('linen');
    expect(clean.density).toBe('airy');
    expect(clean.displayName).toBe('An');

    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(2048)).toBe('2.0 KB');
  });
});

describe('Vanhna Hub — Nhận diện nền tảng', () => {
  it('nhận diện đúng các hệ điều hành phổ biến', () => {
    expect(detectOs('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('windows');
    expect(detectOs('Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0)')).toBe('macos');
    expect(detectOs('Mozilla/5.0 (X11; Linux x86_64)')).toBe('linux');
    expect(detectOs('Mozilla/5.0 (Linux; Android 15; Pixel 9)')).toBe('android');
    expect(detectOs('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)')).toBe('ios');
    expect(detectOs('Mozilla/5.0 (Linux; HarmonyOS 4.2)')).toBe('harmonyos');
  });
});
