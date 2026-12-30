/**
 * Vanhna Hub — Kiểm tra và cập nhật gọn nhẹ các ứng dụng con (không hiển thị jargon kỹ thuật).
 * - Khi phát hiện bản mới: chỉ báo "Có bản cập nhật mới" kèm nút "Cập nhật ngay" (và version mới nếu có).
 * - Khi người dùng bấm "Cập nhật ngay": gỡ Service Worker con gây kẹt cache, xóa cache cũ của app đó;
 *   nếu gói offline đã có bản mới thì tải lại ngay, nếu chưa kịp đồng bộ thì tạm chuyển sang bản
 *   trực tuyến mới nhất kèm cache-buster và tự quay lại bản offline ngay khi Hub đồng bộ xong.
 */

import { EcosystemApp } from '../config/apps.registry';
import { safeGetItem, safeSetItem } from './storage';

export interface LocalAppMeta {
  id: string;
  repo: string;
  commit: string;
  version: string;
  syncedAt: string;
}

export type UpdateStatusKind = 'idle' | 'checking' | 'up-to-date' | 'update-available' | 'error';

export interface AppUpdateInfo {
  appId: string;
  status: UpdateStatusKind;
  localCommit: string;
  localVersion: string;
  remoteCommit?: string;
  remoteVersion?: string;
  usingLive?: boolean;
  checkedAt?: number;
  errorMessage?: string;
}

export interface LiveOverrideEntry {
  commit: string;
  version?: string;
  updatedAt: number;
}

const LIVE_OVERRIDES_KEY = 'vanhnahub.live-overrides.v1';

const LEGACY_CHILD_CACHE_PREFIXES: Record<string, string[]> = {
  vanhmico: ['vanhmico-cache-'],
  cleanbox: ['cleanbox-cache-'],
  'shenhe-translate': ['shenhe-translate-'],
  yibohuy: ['yibohuy-'],
  hosheno: ['hosheno-']
};

export function loadLiveOverrides(): Record<string, LiveOverrideEntry> {
  const raw = safeGetItem(LIVE_OVERRIDES_KEY);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as Record<string, LiveOverrideEntry>;
  } catch {
    return {};
  }
}

export function getLiveOverride(appId: string): LiveOverrideEntry | null {
  return loadLiveOverrides()[appId] || null;
}

export function saveLiveOverride(
  appId: string,
  commit: string,
  version?: string
): Record<string, LiveOverrideEntry> {
  const next = {
    ...loadLiveOverrides(),
    [appId]: { commit, ...(version ? { version } : {}), updatedAt: Date.now() }
  };
  safeSetItem(LIVE_OVERRIDES_KEY, JSON.stringify(next));
  return next;
}

export function clearLiveOverride(appId: string): Record<string, LiveOverrideEntry> {
  const next = { ...loadLiveOverrides() };
  delete next[appId];
  safeSetItem(LIVE_OVERRIDES_KEY, JSON.stringify(next));
  return next;
}

export function isUsingLiveApp(appId: string): boolean {
  return Boolean(loadLiveOverrides()[appId]);
}

function normalizeVersionTag(version?: string): string | undefined {
  if (!version || typeof version !== 'string') return undefined;
  const cleaned = version.trim();
  if (!cleaned) return undefined;
  return cleaned.startsWith('v') ? cleaned : `v${cleaned}`;
}

export async function readLocalAppMeta(app: EcosystemApp, forceReload = false): Promise<LocalAppMeta | null> {
  const baseDir = app.entryUrl.replace(/[^/]+$/, '');
  try {
    const res = await fetch(`${baseDir}vanhnahub-meta.json`, {
      cache: forceReload ? 'reload' : 'no-store'
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Partial<LocalAppMeta>;
    if (!data.commit || typeof data.commit !== 'string') return null;
    return {
      id: data.id || app.id,
      repo: data.repo || app.repoSlug || '',
      commit: data.commit,
      version: normalizeVersionTag(data.version) || app.version,
      syncedAt: data.syncedAt || ''
    };
  } catch {
    return null;
  }
}

function sameCommit(a: string, b: string): boolean {
  if (!a || !b) return false;
  return a === b || a.startsWith(b) || b.startsWith(a);
}

async function fetchLatestReleaseTag(repoSlug: string): Promise<string | undefined> {
  try {
    const res = await fetch(`https://api.github.com/repos/${repoSlug}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store'
    });
    if (!res.ok) return undefined;
    const data = (await res.json()) as { tag_name?: string };
    return normalizeVersionTag(data.tag_name);
  } catch {
    return undefined;
  }
}

export async function checkAppUpdate(app: EcosystemApp): Promise<AppUpdateInfo> {
  const localMeta = await readLocalAppMeta(app);
  const localCommit = localMeta?.commit || app.pinnedCommit || '';
  const localVersion = localMeta?.version || app.version;
  const overrides = loadLiveOverrides();
  const activeOverride = overrides[app.id];

  if (!app.repoSlug) {
    return {
      appId: app.id,
      status: 'error',
      localCommit,
      localVersion,
      usingLive: Boolean(activeOverride),
      errorMessage: 'Không thể kiểm tra lúc này.'
    };
  }

  try {
    const [commitRes, remoteVersion] = await Promise.all([
      fetch(`https://api.github.com/repos/${app.repoSlug}/commits/main`, {
        headers: { Accept: 'application/vnd.github+json' },
        cache: 'no-store'
      }),
      fetchLatestReleaseTag(app.repoSlug)
    ]);

    if (!commitRes.ok) {
      return {
        appId: app.id,
        status: 'error',
        localCommit,
        localVersion,
        usingLive: Boolean(activeOverride),
        errorMessage: 'Chưa thể kiểm tra lúc này, thử lại sau ít phút.'
      };
    }

    const commitData = (await commitRes.json()) as { sha?: string };
    const remoteCommit = commitData.sha || '';

    // Nếu bản offline tích hợp đã bắt kịp bản mới nhất thì tự quay về bản offline
    let usingLive = Boolean(activeOverride);
    if (activeOverride && sameCommit(localCommit, remoteCommit)) {
      clearLiveOverride(app.id);
      usingLive = false;
    }

    const effectiveCommit = usingLive && activeOverride ? activeOverride.commit : localCommit;
    const isUpToDate = sameCommit(effectiveCommit, remoteCommit);

    return {
      appId: app.id,
      status: isUpToDate ? 'up-to-date' : 'update-available',
      localCommit,
      localVersion,
      remoteCommit,
      remoteVersion,
      usingLive,
      checkedAt: Date.now()
    };
  } catch {
    return {
      appId: app.id,
      status: 'error',
      localCommit,
      localVersion,
      usingLive: Boolean(activeOverride),
      errorMessage: 'Cần kết nối mạng để kiểm tra.'
    };
  }
}

export async function checkAllAppUpdates(apps: EcosystemApp[]): Promise<Record<string, AppUpdateInfo>> {
  const results = await Promise.all(apps.map((app) => checkAppUpdate(app)));
  const map: Record<string, AppUpdateInfo> = {};
  for (const info of results) {
    map[info.appId] = info;
  }
  return map;
}

/**
 * Gỡ bỏ Service Worker con cũ (nếu người dùng từng mở bản Hub trước đây) để tránh
 * tình trạng SW con phục vụ cache cũ hoặc tự xóa cache của Vanhna Hub.
 */
export async function unregisterChildServiceWorkers(appId?: string): Promise<number> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return 0;
  try {
    const registrations = await navigator.serviceWorker.getRegistrations();
    const matchSegment = appId ? `/apps/${appId}/` : '/apps/';
    let removed = 0;
    for (const reg of registrations) {
      if (reg.scope.includes(matchSegment)) {
        const ok = await reg.unregister();
        if (ok) removed += 1;
      }
    }
    return removed;
  } catch {
    return 0;
  }
}

export async function purgeAppOfflineCache(appId: string): Promise<void> {
  if (typeof caches === 'undefined') return;
  const legacyPrefixes = LEGACY_CHILD_CACHE_PREFIXES[appId] || [`${appId}-`];
  try {
    const cacheNames = await caches.keys();
    for (const name of cacheNames) {
      if (legacyPrefixes.some((prefix) => name.startsWith(prefix))) {
        await caches.delete(name);
        continue;
      }
      const cache = await caches.open(name);
      const requests = await cache.keys();
      for (const req of requests) {
        if (req.url.includes(`/apps/${appId}/`)) {
          await cache.delete(req);
        }
      }
    }
  } catch {
    // Bỏ qua nhẹ nhàng nếu trình duyệt hạn chế Cache API
  }
}

/**
 * Áp dụng bản cập nhật ngay cho ứng dụng con:
 * 1) Gỡ Service Worker con cũ (nếu có) và xóa cache cũ của ứng dụng đó.
 * 2) Kiểm tra xem bản offline mới đã có sẵn chưa (force reload metadata).
 * 3) Nếu chưa, tự chuyển sang bản trực tuyến mới nhất của ứng dụng kèm cache-buster.
 */
export async function applyAppUpdate(
  app: EcosystemApp,
  remoteCommit: string,
  remoteVersion?: string
): Promise<'offline-updated' | 'live-updated'> {
  await unregisterChildServiceWorkers(app.id);
  await purgeAppOfflineCache(app.id);
  const freshMeta = await readLocalAppMeta(app, true);
  if (freshMeta && sameCommit(freshMeta.commit, remoteCommit)) {
    clearLiveOverride(app.id);
    return 'offline-updated';
  }
  if (app.fallbackUrl) {
    saveLiveOverride(app.id, remoteCommit, remoteVersion);
    return 'live-updated';
  }
  return 'offline-updated';
}
