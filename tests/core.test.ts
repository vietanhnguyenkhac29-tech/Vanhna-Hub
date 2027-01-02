import { describe, expect, it } from 'vitest';
import {
  buildAppUrl,
  getAllSearchableEntries,
  getAppById,
  getOrderedApps,
  HUB_VERSION,
  INSTALLED_APPS,
  normalizeVietnamese,
  searchEntries
} from '../src/config/apps.registry';
import { formatHashRoute, parseHashRoute } from '../src/hooks/useHashRouter';
import {
  BACKUP_ENCRYPTED_FORMAT,
  BACKUP_FORMAT,
  BACKUP_SCHEMA_VERSION,
  decryptBackupEnvelope,
  encryptBackupPayload,
  isEncryptedBackupJson,
  validateBackupJson
} from '../src/services/backup';
import { generateSalt, hashPin, isValidPinFormat, verifyPin } from '../src/services/lock';
import { detectOs } from '../src/services/platform';
import { formatBytes, sanitizeHubSettings } from '../src/services/storage';
import { compareSemver } from '../src/services/updates';

describe('Vanhna Hub v1.0.3 — Registry, Modes & Search', () => {
  it('hiển thị đúng 6 ứng dụng kèm avatar, commit SHA, category và offlineMode', () => {
    expect(HUB_VERSION).toBe('1.0.3');
    expect(INSTALLED_APPS.map((a) => a.id)).toEqual([
      'vanhmico',
      'cleanbox',
      'shenhe-translate',
      'yibohuy',
      'hosheno',
      'guana'
    ]);
    expect(getAppById('vanhmico')?.shortcuts.length).toBe(3);
    expect(getAppById('cleanbox')?.shortcuts.length).toBe(24);
    expect(getAppById('guana')?.shortcuts.length).toBe(6);

    for (const app of INSTALLED_APPS) {
      expect(app.pinnedCommit).toMatch(/^[0-9a-f]{40}$/);
      expect(app.avatarUrl).toBeTruthy();
      expect(app.category).toBeTruthy();
      expect(app.offlineMode === 'full' || app.offlineMode === 'partial').toBe(true);
    }
  });

  it('sắp xếp và lọc theo không gian làm việc (work / family)', () => {
    const reordered = getOrderedApps(['guana', 'hosheno']);
    expect(reordered[0].id).toBe('guana');
    expect(reordered[1].id).toBe('hosheno');
    expect(reordered.length).toBe(INSTALLED_APPS.length);

    const workApps = getOrderedApps([], { mode: 'work' });
    expect(workApps.map((a) => a.id)).toEqual(['cleanbox', 'shenhe-translate', 'hosheno']);

    const familyApps = getOrderedApps([], { mode: 'family' });
    expect(familyApps.map((a) => a.id)).toEqual(['vanhmico', 'yibohuy', 'guana']);

    const withHidden = getOrderedApps([], { hiddenAppIds: ['yibohuy'] });
    expect(withHidden.some((a) => a.id === 'yibohuy')).toBe(false);
  });

  it('tìm kiếm tiếng Việt không dấu & fuzzy chính xác', () => {
    expect(normalizeVietnamese('Bảng giao tiếp Đời sống')).toBe('bang giao tiep doi song');

    const entries = getAllSearchableEntries();
    expect(searchEntries('vietqr', entries).some((e) => e.key === 'cleanbox:vietqr-generator')).toBe(true);
    expect(searchEntries('che mo cccd', entries).some((e) => e.key === 'cleanbox:image-redact')).toBe(true);
    expect(searchEntries('phat am', entries).some((e) => e.key === 'vanhmico:pronunciation')).toBe(true);
    expect(searchEntries('thoi tiet', entries).some((e) => e.key === 'yibohuy:weather-home')).toBe(true);
    expect(searchEntries('dich', entries).some((e) => e.key === 'shenhe-translate:translate-text')).toBe(true);
    expect(searchEntries('lap trinh', entries).some((e) => e.key === 'hosheno:book-home')).toBe(true);
    expect(searchEntries('hoi tho', entries).some((e) => e.key === 'guana:boxbreath')).toBe(true);
    expect(searchEntries('stroop', entries).some((e) => e.key === 'guana:stroop')).toBe(true);
    // Fuzzy subsequence
    expect(searchEntries('vqr', entries).some((e) => e.key === 'cleanbox:vietqr-generator')).toBe(true);
  });

  it('ngăn chặn path traversal & giao thức nguy hiểm khi ghép URL ứng dụng con', () => {
    const cb = getAppById('cleanbox')!;
    expect(buildAppUrl(cb, 'index.html#vietqr-generator')).toBe('./apps/cleanbox/index.html#vietqr-generator');
    expect(buildAppUrl(cb, '../../etc/passwd')).toBe(cb.entryUrl);
    expect(buildAppUrl(cb, 'javascript:alert(1)')).toBe(cb.entryUrl);
  });
});

describe('Vanhna Hub — Hash Router & Semver Updates', () => {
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

  it('so sánh semver chuẩn cho kiểm tra cập nhật Hub & APK', () => {
    expect(compareSemver('1.0.3', '1.0.3')).toBe(0);
    expect(compareSemver('v1.0.4', '1.0.3')).toBe(1);
    expect(compareSemver('1.0.2', '1.0.3')).toBe(-1);
    expect(compareSemver('1.1.0', '1.0.9')).toBe(1);
  });
});

describe('Vanhna Hub — Sao lưu v2, Mã hóa & Bảo mật', () => {
  it('tương thích ngược tệp sao lưu v1 và tách đúng khóa về từng ứng dụng', () => {
    const legacyV1 = JSON.stringify({
      format: BACKUP_FORMAT,
      schemaVersion: 1,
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
            'shenheStats': '{"totalTranslations":5}',
            'hosheno_theme': 'dark',
            'untrusted-key': 'nope'
          }
        }
      }
    });

    const res = validateBackupJson(legacyV1);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.summary.schemaVersion).toBe(1);
      expect(res.summary.vanhmicoKeyCount).toBe(1);
      expect(res.summary.vanhmicoCardCount).toBe(1);
      expect(res.summary.cleanboxKeyCount).toBe(3);
      expect(res.payload.apps['shenhe-translate'].localStorage['shenheStats']).toBe('{"totalTranslations":5}');
      expect(res.payload.apps.hosheno.localStorage['hosheno_theme']).toBe('dark');
    }
  });

  it('xác thực tệp sao lưu v2 bao phủ Guana và chống prototype pollution', () => {
    const v2 = JSON.stringify({
      format: BACKUP_FORMAT,
      schemaVersion: BACKUP_SCHEMA_VERSION,
      exportedAt: '2027-01-02T09:00:00.000Z',
      hubSettings: { displayName: 'Vanhna', theme: 'mist', highContrast: true, workspaceMode: 'family' },
      apps: {
        guana: {
          localStorage: {
            guana_theme_v1: 'forest',
            guana_scores_v1: '{}',
            __proto__: '{"polluted":true}',
            'foreign-key': 'blocked'
          }
        }
      }
    });

    const res = validateBackupJson(v2);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.summary.schemaVersion).toBe(2);
      expect(res.payload.hubSettings.theme).toBe('mist');
      expect(res.payload.hubSettings.highContrast).toBe(true);
      expect(res.payload.hubSettings.workspaceMode).toBe('family');
      expect(Object.keys(res.payload.apps.guana.localStorage)).toEqual(['guana_theme_v1', 'guana_scores_v1']);
    }
  });

  it('mã hóa & giải mã sao lưu bằng AES-256-GCM chính xác', async () => {
    const base = validateBackupJson(
      JSON.stringify({
        format: BACKUP_FORMAT,
        schemaVersion: BACKUP_SCHEMA_VERSION,
        exportedAt: '2027-01-02T09:00:00.000Z',
        hubSettings: { displayName: 'SecretTest', theme: 'dusk' },
        apps: { guana: { localStorage: { guana_lang_v1: 'vi' } } }
      })
    );
    expect(base.ok).toBe(true);
    if (!base.ok) return;

    const envelope = await encryptBackupPayload(base.payload, 'my-pass-1234');
    expect(envelope.format).toBe(BACKUP_ENCRYPTED_FORMAT);
    const serialized = JSON.stringify(envelope);
    expect(isEncryptedBackupJson(serialized)).toBe(true);
    expect(serialized.includes('SecretTest')).toBe(false);

    const decrypted = await decryptBackupEnvelope(serialized, 'my-pass-1234');
    const restored = validateBackupJson(decrypted);
    expect(restored.ok).toBe(true);
    if (restored.ok) {
      expect(restored.payload.hubSettings.displayName).toBe('SecretTest');
      expect(restored.payload.apps.guana.localStorage.guana_lang_v1).toBe('vi');
    }

    await expect(decryptBackupEnvelope(serialized, 'wrong-pass')).rejects.toThrow();
  });

  it('từ chối JSON hỏng hoặc sai định dạng', () => {
    expect(validateBackupJson('{not json').ok).toBe(false);
    expect(validateBackupJson('{"format":"other","schemaVersion":2}').ok).toBe(false);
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

  it('chuẩn hóa cài đặt (bao gồm 4 theme, highContrast, hiddenAppIds an toàn)', () => {
    const clean = sanitizeHubSettings({
      theme: 'neon',
      density: 'ultra',
      displayName: '  An  ',
      hiddenAppIds: INSTALLED_APPS.map((a) => a.id)
    });
    expect(clean.theme).toBe('linen');
    expect(clean.density).toBe('airy');
    expect(clean.displayName).toBe('An');
    expect(clean.hiddenAppIds).toEqual([]); // Không cho ẩn toàn bộ app

    const mist = sanitizeHubSettings({ theme: 'mist', highContrast: true });
    expect(mist.theme).toBe('mist');
    expect(mist.highContrast).toBe(true);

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
    expect(detectOs('Mozilla/5.0 (X11; CrOS x86_64 14541.0.0)')).toBe('chromeos');
  });
});
