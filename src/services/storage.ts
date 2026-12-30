/**
 * Vanhna Hub — Quản lý lưu trữ cục bộ an toàn & đo dung lượng thực tế (Local-first)
 * Không dùng bất kỳ máy chủ ngoài nào.
 */

import { getDefaultPinnedKeys } from '../config/apps.registry';

export type ThemeChoice = 'linen' | 'sepia' | 'dusk' | 'auto';
export type ResolvedTheme = 'linen' | 'sepia' | 'dusk';
export type DensityChoice = 'airy' | 'cozy';
export type FontScaleChoice = 'normal' | 'large' | 'xlarge';

export interface HubSettings {
  displayName: string;
  theme: ThemeChoice;
  density: DensityChoice;
  fontScale: FontScaleChoice;
  reduceMotion: boolean;
  showPlannedSection: boolean;
  syncThemeToApps: boolean;
  pinnedKeys: string[];
  lockPinHash: string | null;
  lockPinSalt: string | null;
  lastBackupAt: string | null;
}

export interface ActivityEntry {
  id: string;
  appId: string;
  appName: string;
  title: string;
  path: string;
  timestamp: number;
}

export interface StorageBreakdown {
  supported: boolean;
  quotaBytes: number;
  usageBytes: number;
  hubBytes: number;
  vanhmicoLocalBytes: number;
  vanhmicoIdbBytes: number;
  cleanboxLocalBytes: number;
  cacheBytes: number;
  customAacCardCount: number;
  cleanboxNoteCount: number;
}

export const HUB_SETTINGS_KEY = 'vanhnahub.settings.v1';
export const HUB_ACTIVITY_KEY = 'vanhnahub.activity.v1';
const MAX_ACTIVITY = 8;

export const DEFAULT_HUB_SETTINGS: HubSettings = {
  displayName: '',
  theme: 'linen',
  density: 'airy',
  fontScale: 'normal',
  reduceMotion: false,
  showPlannedSection: true,
  syncThemeToApps: true,
  pinnedKeys: getDefaultPinnedKeys(),
  lockPinHash: null,
  lockPinSalt: null,
  lastBackupAt: null
};

export function safeGetItem(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeSetItem(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function safeRemoveItem(key: string): boolean {
  try {
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function sanitizeHubSettings(raw: unknown): HubSettings {
  const base: HubSettings = {
    ...DEFAULT_HUB_SETTINGS,
    pinnedKeys: [...DEFAULT_HUB_SETTINGS.pinnedKeys]
  };
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;

  if (typeof obj.displayName === 'string') {
    base.displayName = obj.displayName.trim().slice(0, 48);
  }
  if (obj.theme === 'linen' || obj.theme === 'sepia' || obj.theme === 'dusk' || obj.theme === 'auto') {
    base.theme = obj.theme;
  }
  if (obj.density === 'airy' || obj.density === 'cozy') {
    base.density = obj.density;
  }
  if (obj.fontScale === 'normal' || obj.fontScale === 'large' || obj.fontScale === 'xlarge') {
    base.fontScale = obj.fontScale;
  }
  if (typeof obj.reduceMotion === 'boolean') base.reduceMotion = obj.reduceMotion;
  if (typeof obj.showPlannedSection === 'boolean') base.showPlannedSection = obj.showPlannedSection;
  if (typeof obj.syncThemeToApps === 'boolean') base.syncThemeToApps = obj.syncThemeToApps;
  if (Array.isArray(obj.pinnedKeys)) {
    base.pinnedKeys = obj.pinnedKeys
      .filter((item): item is string => typeof item === 'string' && item.length > 0 && item.length <= 80)
      .slice(0, 12);
  }
  if (typeof obj.lockPinHash === 'string' && /^[0-9a-f]{64}$/i.test(obj.lockPinHash)) {
    base.lockPinHash = obj.lockPinHash;
  }
  if (typeof obj.lockPinSalt === 'string' && /^[0-9a-f]{16,64}$/i.test(obj.lockPinSalt)) {
    base.lockPinSalt = obj.lockPinSalt;
  }
  if (typeof obj.lastBackupAt === 'string' && !Number.isNaN(Date.parse(obj.lastBackupAt))) {
    base.lastBackupAt = obj.lastBackupAt;
  }

  return base;
}

export function loadHubSettings(): HubSettings {
  const raw = safeGetItem(HUB_SETTINGS_KEY);
  if (!raw) return sanitizeHubSettings(null);
  try {
    return sanitizeHubSettings(JSON.parse(raw));
  } catch {
    return sanitizeHubSettings(null);
  }
}

export function saveHubSettings(settings: HubSettings): HubSettings {
  const clean = sanitizeHubSettings(settings);
  safeSetItem(HUB_SETTINGS_KEY, JSON.stringify(clean));
  return clean;
}

export function resolveTheme(theme: ThemeChoice): ResolvedTheme {
  if (theme === 'auto') {
    const prefersDark =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    return prefersDark ? 'dusk' : 'linen';
  }
  return theme;
}

export function applyVisualPreferences(settings: HubSettings): ResolvedTheme {
  const resolved = resolveTheme(settings.theme);
  const root = document.documentElement;
  root.setAttribute('data-theme', resolved);
  root.setAttribute('data-density', settings.density);
  root.setAttribute('data-font-scale', settings.fontScale);
  if (settings.reduceMotion) root.setAttribute('data-reduce-motion', 'true');
  else root.removeAttribute('data-reduce-motion');

  const metaColors: Record<ResolvedTheme, string> = {
    linen: '#f6f4ef',
    sepia: '#f2ead8',
    dusk: '#232a27'
  };
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', metaColors[resolved]);
  return resolved;
}

export function loadRecentActivity(): ActivityEntry[] {
  const raw = safeGetItem(HUB_ACTIVITY_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (x): x is ActivityEntry =>
          x &&
          typeof x.id === 'string' &&
          typeof x.appId === 'string' &&
          typeof x.appName === 'string' &&
          typeof x.title === 'string' &&
          typeof x.path === 'string' &&
          typeof x.timestamp === 'number'
      )
      .slice(0, MAX_ACTIVITY);
  } catch {
    return [];
  }
}

export function pushRecentActivity(entry: Omit<ActivityEntry, 'timestamp'>): ActivityEntry[] {
  const current = loadRecentActivity();
  const next: ActivityEntry[] = [
    { ...entry, timestamp: Date.now() },
    ...current.filter((item) => item.id !== entry.id)
  ].slice(0, MAX_ACTIVITY);
  safeSetItem(HUB_ACTIVITY_KEY, JSON.stringify(next));
  return next;
}

export function clearRecentActivity(): void {
  safeRemoveItem(HUB_ACTIVITY_KEY);
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(mb >= 100 ? 0 : 2)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}

export function estimateStringBytes(str: string): number {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(str).length;
  }
  return str.length * 2;
}

function measureLocalStorageBucket(predicate: (key: string) => boolean): number {
  let bytes = 0;
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (!key || !predicate(key)) continue;
      const val = window.localStorage.getItem(key) || '';
      bytes += estimateStringBytes(key) + estimateStringBytes(val);
    }
  } catch {
    return 0;
  }
  return bytes;
}

export async function readVanhmicoCustomCards(): Promise<unknown[]> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) return [];
  return new Promise((resolve) => {
    let settled = false;
    const finish = (cards: unknown[]) => {
      if (!settled) {
        settled = true;
        resolve(cards);
      }
    };
    try {
      const req = window.indexedDB.open('vanhmico_aac_db');
      req.onupgradeneeded = () => {
        // Nếu DB chưa tồn tại thì đóng và trả mảng rỗng, không tạo store rác
        try {
          req.transaction?.abort();
        } catch {
          // ignore
        }
        finish([]);
      };
      req.onerror = () => finish([]);
      req.onsuccess = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('custom_cards')) {
          db.close();
          finish([]);
          return;
        }
        try {
          const tx = db.transaction('custom_cards', 'readonly');
          const store = tx.objectStore('custom_cards');
          const getReq = store.getAll();
          getReq.onsuccess = () => {
            const list = Array.isArray(getReq.result) ? getReq.result : [];
            db.close();
            finish(list);
          };
          getReq.onerror = () => {
            db.close();
            finish([]);
          };
        } catch {
          db.close();
          finish([]);
        }
      };
    } catch {
      finish([]);
    }
  });
}

function countCleanboxNotes(): number {
  const raw = safeGetItem('cleanbox-quick-note');
  if (!raw) return 0;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.length;
    if (parsed && typeof parsed === 'object') return Object.keys(parsed).length;
    return 1;
  } catch {
    return raw.trim().length > 0 ? 1 : 0;
  }
}

export async function measureStorageBreakdown(): Promise<StorageBreakdown> {
  const hubBytes = measureLocalStorageBucket((k) => k.startsWith('vanhnahub.'));
  const vanhmicoLocalBytes = measureLocalStorageBucket((k) => k.startsWith('vanhmico.'));
  const cleanboxLocalBytes = measureLocalStorageBucket(
    (k) => k.startsWith('cleanbox-') || k.startsWith('cb-')
  );

  const cards = await readVanhmicoCustomCards();
  let vanhmicoIdbBytes = 0;
  try {
    vanhmicoIdbBytes = estimateStringBytes(JSON.stringify(cards));
  } catch {
    vanhmicoIdbBytes = 0;
  }

  let supported = false;
  let quotaBytes = 0;
  let usageBytes = 0;

  if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.estimate) {
    try {
      const est = await navigator.storage.estimate();
      supported = true;
      quotaBytes = typeof est.quota === 'number' ? est.quota : 0;
      usageBytes = typeof est.usage === 'number' ? est.usage : 0;
    } catch {
      supported = false;
    }
  }

  const totalLocal = hubBytes + vanhmicoLocalBytes + vanhmicoIdbBytes + cleanboxLocalBytes;
  const cacheBytes = Math.max(0, usageBytes - vanhmicoIdbBytes);

  return {
    supported,
    quotaBytes,
    usageBytes: Math.max(usageBytes, totalLocal),
    hubBytes,
    vanhmicoLocalBytes,
    vanhmicoIdbBytes,
    cleanboxLocalBytes,
    cacheBytes,
    customAacCardCount: cards.length,
    cleanboxNoteCount: countCleanboxNotes()
  };
}

export async function clearOfflineCachesOnly(): Promise<number> {
  if (typeof caches === 'undefined') return 0;
  const keys = await caches.keys();
  let removed = 0;
  for (const key of keys) {
    if (await caches.delete(key)) removed += 1;
  }
  return removed;
}
