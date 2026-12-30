/**
 * Vanhna Hub — Kiểm tra và cập nhật gọn nhẹ các ứng dụng con (không hiển thị jargon kỹ thuật).
 * - Khi phát hiện bản mới: chỉ báo "Có bản cập nhật mới" kèm nút "Cập nhật ngay".
 * - Khi người dùng bấm "Cập nhật ngay": xóa cache cũ của app đó; nếu gói offline đã có bản mới
 *   thì tải lại ngay, nếu chưa kịp đồng bộ thì tạm chuyển sang bản mới nhất trực tuyến và
 *   tự quay lại bản offline ngay khi Hub đồng bộ xong.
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
  checkedAt?: number;
  errorMessage?: string;
}

export interface LiveOverrideEntry {
  commit: string;
  updatedAt: number;
}

const LIVE_OVERRIDES_KEY = 'vanhnahub.live-overrides.v1';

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

export function saveLiveOverride(appId: string, commit: string): Record<string, LiveOverrideEntry> {
  const next = {
    ...loadLiveOverrides(),
    [appId]: { commit, updatedAt: Date.now() }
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
      version: data.version || app.version,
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
      errorMessage: 'Không thể kiểm tra lúc này.'
    };
  }

  try {
    const res = await fetch(`https://api.github.com/repos/${app.repoSlug}/commits/main`, {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store'
    });

    if (!res.ok) {
      return {
        appId: app.id,
        status: 'error',
        localCommit,
        localVersion,
        errorMessage: 'Chưa thể kiểm tra lúc này, thử lại sau ít phút.'
      };
    }

    const commitData = (await res.json()) as { sha?: string };
    const remoteCommit = commitData.sha || '';

    // Nếu bản offline tích hợp đã bắt kịp bản mới nhất thì tự quay về bản offline
    if (activeOverride && sameCommit(localCommit, remoteCommit)) {
      clearLiveOverride(app.id);
    }

    const effectiveCommit =
      activeOverride && !sameCommit(localCommit, remoteCommit) ? activeOverride.commit : localCommit;

    return {
      appId: app.id,
      status: sameCommit(effectiveCommit, remoteCommit) ? 'up-to-date' : 'update-available',
      localCommit,
      localVersion,
      remoteCommit,
      checkedAt: Date.now()
    };
  } catch {
    return {
      appId: app.id,
      status: 'error',
      localCommit,
      localVersion,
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

export async function purgeAppOfflineCache(appId: string): Promise<void> {
  if (typeof caches === 'undefined') return;
  try {
    const cacheNames = await caches.keys();
    for (const name of cacheNames) {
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
 * 1) Xóa cache cũ của ứng dụng đó.
 * 2) Kiểm tra xem bản offline mới đã có sẵn chưa.
 * 3) Nếu chưa, tự chuyển sang bản trực tuyến mới nhất của ứng dụng (same owner allowlist).
 */
export async function applyAppUpdate(
  app: EcosystemApp,
  remoteCommit: string
): Promise<'offline-updated' | 'live-updated'> {
  await purgeAppOfflineCache(app.id);
  const freshMeta = await readLocalAppMeta(app, true);
  if (freshMeta && sameCommit(freshMeta.commit, remoteCommit)) {
    clearLiveOverride(app.id);
    return 'offline-updated';
  }
  if (app.fallbackUrl) {
    saveLiveOverride(app.id, remoteCommit);
    return 'live-updated';
  }
  return 'offline-updated';
}
