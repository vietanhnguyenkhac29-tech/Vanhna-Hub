/**
 * Vanhna Hub — Quản lý lưu trữ cục bộ an toàn & đo dung lượng động theo INSTALLED_APPS (Local-first).
 * Không dùng bất kỳ máy chủ ngoài nào.
 */

import { getDefaultPinnedKeys, INSTALLED_APPS, matchesAppStorageKey, WorkspaceMode } from '../config/apps.registry';

export type ThemeChoice = 'linen' | 'sepia' | 'mist' | 'dusk' | 'auto';
export type ResolvedTheme = 'linen' | 'sepia' | 'mist' | 'dusk';
export type DensityChoice = 'airy' | 'cozy';
export type FontScaleChoice = 'normal' | 'large' | 'xlarge';

export interface HubSettings {
  displayName: string;
  theme: ThemeChoice;
  density: DensityChoice;
  fontScale: FontScaleChoice;
  reduceMotion: boolean;
  highContrast: boolean;
  showPlannedSection: boolean;
  syncThemeToApps: boolean;
  workspaceMode: WorkspaceMode;
  appOrder: string[];
  hiddenAppIds: string[];
  pinnedKeys: string[];
  lockPinHash: string | null;
  lockPinSalt: string | null;
  lastBackupAt: string | null;
  backupSnoozeUntil: number | null;
  onboardingDismissed: boolean;
}

export interface ActivityEntry {
  id: string;
  appId: string;
  appName: string;
  title: string;
  path: string;
  timestamp: number;
}

export interface AppStorageStat {
  appId: string;
  name: string;
  localBytes: number;
  idbBytes: number;
  keyCount: number;
  itemCount: number;
}

export interface StorageBreakdown {
  supported: boolean;
  quotaBytes: number;
  usageBytes: number;
  hubBytes: number;
  totalUserBytes: number;
  cacheBytes: number;
  customAacCardCount: number;
  cleanboxNoteCount: number;
  apps: Record<string, AppStorageStat>;
}

export const HUB_SETTINGS_KEY = 'vanhnahub.settings.v1';
export const HUB_ACTIVITY_KEY = 'vanhnahub.activity.v1';
export const MAX_PINNED_SHORTCUTS = 12;
const MAX_ACTIVITY = 10;

export const THEME_META_COLORS: Record<ResolvedTheme, string> = {
  linen: '#f5f2eb',
  sepia: '#f1e8d4',
  mist: '#eef3f5',
  dusk: '#1c2321'
};

export const DEFAULT_HUB_SETTINGS: HubSettings = {
  displayName: '',
  theme: 'linen',
  density: 'airy',
  fontScale: 'normal',
  reduceMotion: false,
  highContrast: false,
  showPlannedSection: true,
  syncThemeToApps: true,
  workspaceMode: 'all',
  appOrder: INSTALLED_APPS.map((a) => a.id),
  hiddenAppIds: [],
  pinnedKeys: getDefaultPinnedKeys(),
  lockPinHash: null,
  lockPinSalt: null,
  lastBackupAt: null,
  backupSnoozeUntil: null,
  onboardingDismissed: false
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

function isValidTheme(v: unknown): v is ThemeChoice {
  return v === 'linen' || v === 'sepia' || v === 'mist' || v === 'dusk' || v === 'auto';
}

function isValidWorkspaceMode(v: unknown): v is WorkspaceMode {
  return v === 'all' || v === 'work' || v === 'family';
}

export function sanitizeHubSettings(raw: unknown): HubSettings {
  const base: HubSettings = {
    ...DEFAULT_HUB_SETTINGS,
    appOrder: [...DEFAULT_HUB_SETTINGS.appOrder],
    hiddenAppIds: [],
    pinnedKeys: [...DEFAULT_HUB_SETTINGS.pinnedKeys]
  };
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;

  if (typeof obj.displayName === 'string') {
    base.displayName = obj.displayName.trim().slice(0, 48);
  }
  if (isValidTheme(obj.theme)) base.theme = obj.theme;
  if (obj.density === 'airy' || obj.density === 'cozy') base.density = obj.density;
  if (obj.fontScale === 'normal' || obj.fontScale === 'large' || obj.fontScale === 'xlarge') {
    base.fontScale = obj.fontScale;
  }
  if (typeof obj.reduceMotion === 'boolean') base.reduceMotion = obj.reduceMotion;
  if (typeof obj.highContrast === 'boolean') base.highContrast = obj.highContrast;
  if (typeof obj.showPlannedSection === 'boolean') base.showPlannedSection = obj.showPlannedSection;
  if (typeof obj.syncThemeToApps === 'boolean') base.syncThemeToApps = obj.syncThemeToApps;
  if (isValidWorkspaceMode(obj.workspaceMode)) base.workspaceMode = obj.workspaceMode;
  if (typeof obj.onboardingDismissed === 'boolean') base.onboardingDismissed = obj.onboardingDismissed;

  if (Array.isArray(obj.appOrder)) {
    const validIds = new Set(INSTALLED_APPS.map((a) => a.id));
    const filtered = obj.appOrder.filter(
      (id): id is string => typeof id === 'string' && validIds.has(id)
    );
    const dedup = Array.from(new Set(filtered));
    for (const app of INSTALLED_APPS) {
      if (!dedup.includes(app.id)) dedup.push(app.id);
    }
    base.appOrder = dedup;
  }

  if (Array.isArray(obj.hiddenAppIds)) {
    const validIds = new Set(INSTALLED_APPS.map((a) => a.id));
    base.hiddenAppIds = Array.from(
      new Set(obj.hiddenAppIds.filter((id): id is string => typeof id === 'string' && validIds.has(id)))
    );
    // Đảm bảo luôn hiển thị ít nhất 1 ứng dụng
    if (base.hiddenAppIds.length >= INSTALLED_APPS.length) {
      base.hiddenAppIds = [];
    }
  }

  if (Array.isArray(obj.pinnedKeys)) {
    base.pinnedKeys = Array.from(
      new Set(
        obj.pinnedKeys.filter(
          (item): item is string => typeof item === 'string' && item.length > 0 && item.length <= 80
        )
      )
    ).slice(0, MAX_PINNED_SHORTCUTS);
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
  if (typeof obj.backupSnoozeUntil === 'number' && Number.isFinite(obj.backupSnoozeUntil)) {
    base.backupSnoozeUntil = obj.backupSnoozeUntil;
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
  root.style.colorScheme = resolved === 'dusk' ? 'dark' : 'light';
  if (settings.reduceMotion) root.setAttribute('data-reduce-motion', 'true');
  else root.removeAttribute('data-reduce-motion');
  if (settings.highContrast) root.setAttribute('data-contrast', 'high');
  else root.removeAttribute('data-contrast');

  const metaColor = THEME_META_COLORS[resolved];
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', metaColor);
  try {
    window.vanhnahubDesktop?.setThemeBackground?.(metaColor);
  } catch {
    // ignore
  }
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

function measureLocalStorageBucket(predicate: (key: string) => boolean): { bytes: number; count: number } {
  let bytes = 0;
  let count = 0;
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (!key || !predicate(key)) continue;
      const val = window.localStorage.getItem(key) || '';
      bytes += estimateStringBytes(key) + estimateStringBytes(val);
      count += 1;
    }
  } catch {
    return { bytes: 0, count: 0 };
  }
  return { bytes, count };
}

export async function readIndexedDbStore(dbName: string, storeName: string): Promise<unknown[]> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) return [];
  return new Promise((resolve) => {
    let settled = false;
    const finish = (rows: unknown[]) => {
      if (!settled) {
        settled = true;
        resolve(rows);
      }
    };
    try {
      const req = window.indexedDB.open(dbName);
      req.onupgradeneeded = () => {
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
        if (!db.objectStoreNames.contains(storeName)) {
          db.close();
          finish([]);
          return;
        }
        try {
          const tx = db.transaction(storeName, 'readonly');
          const store = tx.objectStore(storeName);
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

export async function readVanhmicoCustomCards(): Promise<unknown[]> {
  return readIndexedDbStore('vanhmico_aac_db', 'custom_cards');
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
  const hubBucket = measureLocalStorageBucket((k) => k.startsWith('vanhnahub.'));
  const apps: Record<string, AppStorageStat> = {};

  let totalAppLocal = 0;
  let totalAppIdb = 0;
  let customAacCardCount = 0;

  for (const app of INSTALLED_APPS) {
    const local = measureLocalStorageBucket((k) => matchesAppStorageKey(app, k));
    let idbBytes = 0;
    let itemCount = 0;

    for (const dbSpec of app.storageKeys.indexedDbs) {
      const rows = await readIndexedDbStore(dbSpec.name, dbSpec.store);
      itemCount += rows.length;
      if (dbSpec.name === 'vanhmico_aac_db' && dbSpec.store === 'custom_cards') {
        customAacCardCount = rows.length;
      }
      try {
        idbBytes += estimateStringBytes(JSON.stringify(rows));
      } catch {
        // ignore
      }
    }

    apps[app.id] = {
      appId: app.id,
      name: app.name,
      localBytes: local.bytes,
      idbBytes,
      keyCount: local.count,
      itemCount
    };
    totalAppLocal += local.bytes;
    totalAppIdb += idbBytes;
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

  const totalUserBytes = hubBucket.bytes + totalAppLocal + totalAppIdb;
  const cacheBytes = Math.max(0, usageBytes - totalAppIdb);

  return {
    supported,
    quotaBytes,
    usageBytes: Math.max(usageBytes, totalUserBytes),
    hubBytes: hubBucket.bytes,
    totalUserBytes,
    cacheBytes,
    customAacCardCount,
    cleanboxNoteCount: countCleanboxNotes(),
    apps
  };
}

/**
 * Chỉ dọn các bộ đệm Cache Storage thuộc Vanhna Hub (`vanhnahub-*`)
 * để tuyệt đối không làm hỏng dữ liệu cục bộ hay cache của ứng dụng khác cùng origin.
 */
export async function clearOfflineCachesOnly(): Promise<number> {
  if (typeof caches === 'undefined') return 0;
  const keys = await caches.keys();
  let removed = 0;
  for (const key of keys) {
    if (!key.startsWith('vanhnahub-')) continue;
    if (await caches.delete(key)) removed += 1;
  }
  return removed;
}
