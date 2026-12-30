/**
 * Vanhna Hub — Sao lưu & Khôi phục hợp nhất (.vanhnahub.json)
 * Gộp cài đặt Hub + VANHMICO (settings + IndexedDB custom_cards) + CleanBox (cleanbox-*, cb-*).
 * Xác thực chặt chẽ để chống ghi đè khóa lạ hoặc dữ liệu hỏng/XSS.
 */

import {
  DEFAULT_HUB_SETTINGS,
  HUB_SETTINGS_KEY,
  HubSettings,
  loadHubSettings,
  readVanhmicoCustomCards,
  safeGetItem,
  safeSetItem,
  sanitizeHubSettings,
  saveHubSettings
} from './storage';

export const BACKUP_FORMAT = 'vanhnahub-backup';
export const BACKUP_SCHEMA_VERSION = 1;
export const MAX_BACKUP_BYTES = 25 * 1024 * 1024; // 25 MB

export interface VanhnaHubBackupPayload {
  format: typeof BACKUP_FORMAT;
  schemaVersion: number;
  exportedAt: string;
  hubSettings: HubSettings;
  apps: {
    vanhmico: {
      localStorage: Record<string, string>;
      customCards: unknown[];
    };
    cleanbox: {
      localStorage: Record<string, string>;
    };
  };
}

export interface BackupSummary {
  exportedAt: string;
  hasHubSettings: boolean;
  vanhmicoKeyCount: number;
  vanhmicoCardCount: number;
  cleanboxKeyCount: number;
}

function collectLocalKeys(predicate: (key: string) => boolean): Record<string, string> {
  const result: Record<string, string> = {};
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (!key || !predicate(key)) continue;
      const val = window.localStorage.getItem(key);
      if (typeof val === 'string') {
        result[key] = val;
      }
    }
  } catch {
    return {};
  }
  return result;
}

export async function createUnifiedBackup(): Promise<VanhnaHubBackupPayload> {
  const hubSettings = loadHubSettings();
  const vanhmicoLocal = collectLocalKeys((k) => k.startsWith('vanhmico.'));
  const cleanboxLocal = collectLocalKeys((k) => k.startsWith('cleanbox-') || k.startsWith('cb-'));
  const extraAppsLocal = collectLocalKeys(
    (k) => k.startsWith('shenhe') || k.startsWith('hosheno_') || k === 'pwa-dismissed'
  );
  const customCards = await readVanhmicoCustomCards();

  return {
    format: BACKUP_FORMAT,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    hubSettings: {
      ...hubSettings,
      // Không xuất mã băm PIN để khi sang máy mới không bị khóa ngoài ý muốn
      lockPinHash: null,
      lockPinSalt: null
    },
    apps: {
      vanhmico: {
        localStorage: vanhmicoLocal,
        customCards
      },
      cleanbox: {
        localStorage: {
          ...cleanboxLocal,
          ...extraAppsLocal
        }
      }
    }
  };
}

function isSafeCardObject(card: unknown): card is Record<string, unknown> {
  if (!card || typeof card !== 'object') return false;
  const c = card as Record<string, unknown>;
  if (typeof c.id !== 'string' || c.id.length === 0 || c.id.length > 120) return false;
  if (typeof c.imageDataUrl === 'string' && c.imageDataUrl.length > 0) {
    if (!/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(c.imageDataUrl)) {
      return false;
    }
  }
  if (typeof c.image === 'string' && c.image.length > 0) {
    if (!/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(c.image)) {
      return false;
    }
  }
  return true;
}

export function validateBackupJson(rawText: string): {
  ok: true;
  payload: VanhnaHubBackupPayload;
  summary: BackupSummary;
} | {
  ok: false;
  error: string;
} {
  if (!rawText || typeof rawText !== 'string') {
    return { ok: false, error: 'Tệp sao lưu rỗng hoặc không đọc được.' };
  }
  if (rawText.length > MAX_BACKUP_BYTES) {
    return { ok: false, error: 'Tệp sao lưu vượt quá giới hạn an toàn (25 MB).' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'Tệp không phải định dạng JSON hợp lệ.' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Cấu trúc tệp sao lưu không hợp lệ.' };
  }

  const obj = parsed as Record<string, unknown>;
  if (obj.format !== BACKUP_FORMAT) {
    return { ok: false, error: 'Đây không phải tệp sao lưu của Vanhna Hub (.vanhnahub.json).' };
  }
  if (obj.schemaVersion !== BACKUP_SCHEMA_VERSION) {
    return {
      ok: false,
      error: `Phiên bản sao lưu (${String(obj.schemaVersion)}) chưa được hỗ trợ.`
    };
  }

  const appsRaw = (obj.apps && typeof obj.apps === 'object'
    ? obj.apps
    : {}) as Record<string, unknown>;

  const vanhRaw = (appsRaw.vanhmico && typeof appsRaw.vanhmico === 'object'
    ? appsRaw.vanhmico
    : {}) as Record<string, unknown>;
  const cbRaw = (appsRaw.cleanbox && typeof appsRaw.cleanbox === 'object'
    ? appsRaw.cleanbox
    : {}) as Record<string, unknown>;

  // Lọc nghiêm ngặt khóa hợp lệ
  const cleanVanhLocal: Record<string, string> = {};
  if (vanhRaw.localStorage && typeof vanhRaw.localStorage === 'object') {
    for (const [k, v] of Object.entries(vanhRaw.localStorage as Record<string, unknown>)) {
      if (k.startsWith('vanhmico.') && typeof v === 'string') {
        cleanVanhLocal[k] = v;
      }
    }
  }

  const isAllowedAppKey = (k: string) =>
    k.startsWith('cleanbox-') ||
    k.startsWith('cb-') ||
    k.startsWith('shenhe') ||
    k.startsWith('hosheno_') ||
    k === 'pwa-dismissed';

  const cleanCbLocal: Record<string, string> = {};
  if (cbRaw.localStorage && typeof cbRaw.localStorage === 'object') {
    for (const [k, v] of Object.entries(cbRaw.localStorage as Record<string, unknown>)) {
      if (isAllowedAppKey(k) && typeof v === 'string') {
        cleanCbLocal[k] = v;
      }
    }
  }

  const cleanCards = Array.isArray(vanhRaw.customCards)
    ? vanhRaw.customCards.filter(isSafeCardObject)
    : [];

  const exportedAt =
    typeof obj.exportedAt === 'string' && !Number.isNaN(Date.parse(obj.exportedAt))
      ? obj.exportedAt
      : new Date().toISOString();

  const payload: VanhnaHubBackupPayload = {
    format: BACKUP_FORMAT,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt,
    hubSettings: sanitizeHubSettings(obj.hubSettings || DEFAULT_HUB_SETTINGS),
    apps: {
      vanhmico: {
        localStorage: cleanVanhLocal,
        customCards: cleanCards
      },
      cleanbox: {
        localStorage: cleanCbLocal
      }
    }
  };

  return {
    ok: true,
    payload,
    summary: {
      exportedAt,
      hasHubSettings: Boolean(obj.hubSettings),
      vanhmicoKeyCount: Object.keys(cleanVanhLocal).length,
      vanhmicoCardCount: cleanCards.length,
      cleanboxKeyCount: Object.keys(cleanCbLocal).length
    }
  };
}

async function replaceVanhmicoCustomCards(cards: unknown[]): Promise<void> {
  if (cards.length === 0) return;
  if (typeof window === 'undefined' || !('indexedDB' in window)) return;

  await new Promise<void>((resolve, reject) => {
    const req = window.indexedDB.open('vanhmico_aac_db', 1);
    req.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains('custom_cards')) {
        const store = db.createObjectStore('custom_cards', { keyPath: 'id' });
        store.createIndex('createdAt', 'createdAt', { unique: false });
      }
    };
    req.onerror = () => reject(req.error || new Error('Không thể mở bộ nhớ thẻ ảnh AAC.'));
    req.onsuccess = () => {
      const db = req.result;
      try {
        const tx = db.transaction('custom_cards', 'readwrite');
        const store = tx.objectStore('custom_cards');
        store.clear();
        for (const card of cards) {
          if (isSafeCardObject(card)) {
            store.put(card);
          }
        }
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onerror = () => {
          db.close();
          reject(tx.error || new Error('Lỗi khi khôi phục thẻ ảnh AAC.'));
        };
      } catch (err) {
        db.close();
        reject(err);
      }
    };
  });
}

export async function restoreUnifiedBackup(payload: VanhnaHubBackupPayload): Promise<void> {
  const current = loadHubSettings();
  saveHubSettings({
    ...payload.hubSettings,
    // Giữ PIN cục bộ nếu thiết bị hiện tại đã đặt
    lockPinHash: current.lockPinHash,
    lockPinSalt: current.lockPinSalt,
    lastBackupAt: payload.exportedAt
  });

  for (const [k, v] of Object.entries(payload.apps.vanhmico.localStorage)) {
    if (k.startsWith('vanhmico.')) safeSetItem(k, v);
  }
  for (const [k, v] of Object.entries(payload.apps.cleanbox.localStorage)) {
    if (
      k.startsWith('cleanbox-') ||
      k.startsWith('cb-') ||
      k.startsWith('shenhe') ||
      k.startsWith('hosheno_') ||
      k === 'pwa-dismissed'
    ) {
      safeSetItem(k, v);
    }
  }

  if (payload.apps.vanhmico.customCards.length > 0) {
    await replaceVanhmicoCustomCards(payload.apps.vanhmico.customCards);
  }

  // Đảm bảo đồng bộ khóa cài đặt Hub hiện tại
  if (!safeGetItem(HUB_SETTINGS_KEY)) {
    saveHubSettings(payload.hubSettings);
  }
}

export function downloadBackupFile(payload: VanhnaHubBackupPayload): void {
  const stamp = new Date().toISOString().slice(0, 10);
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `vanhnahub-backup-${stamp}.vanhnahub.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
