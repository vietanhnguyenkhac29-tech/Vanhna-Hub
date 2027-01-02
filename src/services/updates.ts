/**
 * Vanhna Hub — Kiểm tra & cập nhật ổn định cho cả ứng dụng con lẫn bản cài Hub (Web/Electron/APK).
 * - Tôn trọng nhánh (`app.branch || 'main'`) của từng ứng dụng.
 * - Timeout 8 giây, phân biệt rõ lỗi rate-limit GitHub (403/429), mất mạng và chưa có gói offline.
 * - Minh bạch 100% giữa bản Offline cục bộ và bản Trực tuyến (không bao giờ báo sai "Mới nhất").
 * - Kiểm tra phiên bản GitHub Release của chính Vanhna Hub để người dùng APK / Desktop biết khi có bản mới.
 */

import { EcosystemApp, HUB_REPO_SLUG, HUB_VERSION } from '../config/apps.registry';
import { safeGetItem, safeSetItem } from './storage';

export interface LocalAppMeta {
  id: string;
  repo: string;
  commit: string;
  version: string;
  syncedAt: string;
}

export type UpdateStatusKind =
  | 'idle'
  | 'checking'
  | 'up-to-date'
  | 'update-available'
  | 'live-override'
  | 'error';

export interface AppUpdateInfo {
  appId: string;
  status: UpdateStatusKind;
  localCommit: string;
  localVersion: string;
  remoteCommit?: string;
  isLive?: boolean;
  checkedAt?: number;
  errorMessage?: string;
}

export interface LiveOverrideEntry {
  commit: string;
  updatedAt: number;
}

export interface HubReleaseAsset {
  name: string;
  url: string;
  sizeBytes: number;
}

export interface HubReleaseCheckResult {
  status: 'up-to-date' | 'update-available' | 'error';
  currentVersion: string;
  latestVersion?: string;
  releaseUrl?: string;
  publishedAt?: string;
  assets: HubReleaseAsset[];
  errorMessage?: string;
}

const LIVE_OVERRIDES_KEY = 'vanhnahub.live-overrides.v1';

async function fetchWithTimeout(url: string, init: RequestInit = {}, timeoutMs = 8000): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

export function compareSemver(a: string, b: string): number {
  const parse = (v: string) =>
    v
      .replace(/^v/i, '')
      .split('.')
      .map((part) => parseInt(part.replace(/\D.*$/, ''), 10) || 0);
  const pa = parse(a);
  const pb = parse(b);
  const len = Math.max(pa.length, pb.length, 3);
  for (let i = 0; i < len; i += 1) {
    const x = pa[i] || 0;
    const y = pb[i] || 0;
    if (x > y) return 1;
    if (x < y) return -1;
  }
  return 0;
}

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

export function getLiveOverride(appId: string): LiveOverrideEntry | null {
  return loadLiveOverrides()[appId] || null;
}

export function isUsingLiveApp(appId: string): boolean {
  return Boolean(loadLiveOverrides()[appId]);
}

export async function readLocalAppMeta(app: EcosystemApp, forceReload = false): Promise<LocalAppMeta | null> {
  const baseDir = app.entryUrl.replace(/[^/]+$/, '');
  try {
    const res = await fetchWithTimeout(`${baseDir}vanhnahub-meta.json`, {
      cache: forceReload ? 'reload' : 'no-store'
    }, 5000);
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

function mapHttpError(status: number): string {
  if (status === 403 || status === 429) {
    return 'GitHub đang giới hạn lượt kiểm tra. Vui lòng thử lại sau khoảng 1 giờ.';
  }
  if (status === 404) {
    return 'Không tìm thấy nhánh cập nhật của ứng dụng.';
  }
  return `Chưa thể kiểm tra lúc này (mã ${status}).`;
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
      isLive: Boolean(activeOverride),
      errorMessage: 'Ứng dụng này chưa khai báo nguồn cập nhật.'
    };
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      appId: app.id,
      status: 'error',
      localCommit,
      localVersion,
      isLive: Boolean(activeOverride),
      errorMessage: 'Thiết bị đang ngoại tuyến — vui lòng kết nối mạng để kiểm tra.'
    };
  }

  const branch = encodeURIComponent(app.branch || 'main');
  try {
    const res = await fetchWithTimeout(`https://api.github.com/repos/${app.repoSlug}/commits/${branch}`, {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store'
    });

    if (!res.ok) {
      return {
        appId: app.id,
        status: 'error',
        localCommit,
        localVersion,
        isLive: Boolean(activeOverride),
        errorMessage: mapHttpError(res.status)
      };
    }

    const commitData = (await res.json()) as { sha?: string };
    const remoteCommit = commitData.sha || '';

    // Nếu bản offline tích hợp đã bắt kịp bản mới nhất thì tự quay về bản offline
    if (activeOverride && sameCommit(localCommit, remoteCommit)) {
      clearLiveOverride(app.id);
      return {
        appId: app.id,
        status: 'up-to-date',
        localCommit,
        localVersion,
        remoteCommit,
        isLive: false,
        checkedAt: Date.now()
      };
    }

    const isLiveNow = Boolean(activeOverride && !sameCommit(localCommit, remoteCommit));
    const effectiveCommit = isLiveNow ? activeOverride!.commit : localCommit;
    const isUpToDate = sameCommit(effectiveCommit, remoteCommit);

    return {
      appId: app.id,
      status: isUpToDate ? (isLiveNow ? 'live-override' : 'up-to-date') : 'update-available',
      localCommit,
      localVersion,
      remoteCommit,
      isLive: isLiveNow,
      checkedAt: Date.now()
    };
  } catch {
    return {
      appId: app.id,
      status: 'error',
      localCommit,
      localVersion,
      isLive: Boolean(activeOverride),
      errorMessage: 'Không kết nối được GitHub (mạng yếu hoặc bị chặn).'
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

export async function checkHubReleaseUpdate(): Promise<HubReleaseCheckResult> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      status: 'error',
      currentVersion: HUB_VERSION,
      assets: [],
      errorMessage: 'Đang ngoại tuyến — không thể kiểm tra bản phát hành mới.'
    };
  }
  try {
    const res = await fetchWithTimeout(`https://api.github.com/repos/${HUB_REPO_SLUG}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store'
    });
    if (!res.ok) {
      return {
        status: 'error',
        currentVersion: HUB_VERSION,
        assets: [],
        errorMessage: mapHttpError(res.status)
      };
    }
    const data = (await res.json()) as {
      tag_name?: string;
      html_url?: string;
      published_at?: string;
      assets?: Array<{ name?: string; browser_download_url?: string; size?: number }>;
    };
    const latestVersion = (data.tag_name || '').replace(/^v/i, '');
    const assets: HubReleaseAsset[] = (Array.isArray(data.assets) ? data.assets : [])
      .filter(
        (a): a is { name: string; browser_download_url: string; size?: number } =>
          typeof a.name === 'string' &&
          typeof a.browser_download_url === 'string' &&
          /^https:\/\/github\.com\//i.test(a.browser_download_url)
      )
      .map((a) => ({
        name: a.name,
        url: a.browser_download_url,
        sizeBytes: typeof a.size === 'number' ? a.size : 0
      }));

    const hasNew = latestVersion && compareSemver(latestVersion, HUB_VERSION) > 0;
    return {
      status: hasNew ? 'update-available' : 'up-to-date',
      currentVersion: HUB_VERSION,
      latestVersion: latestVersion || HUB_VERSION,
      releaseUrl: data.html_url,
      publishedAt: data.published_at,
      assets
    };
  } catch {
    return {
      status: 'error',
      currentVersion: HUB_VERSION,
      assets: [],
      errorMessage: 'Không kết nối được GitHub để kiểm tra bản cài đặt.'
    };
  }
}

export async function purgeAppOfflineCache(appId: string): Promise<void> {
  if (typeof caches === 'undefined') return;
  try {
    const cacheNames = await caches.keys();
    for (const name of cacheNames) {
      if (!name.startsWith('vanhnahub-')) continue;
      const cache = await caches.open(name);
      const requests = await cache.keys();
      for (const req of requests) {
        if (req.url.includes(`/apps/${appId}/`)) {
          await cache.delete(req);
        }
      }
    }
  } catch {
    // ignore
  }
}

/**
 * Áp dụng cập nhật an toàn:
 * 1) Xóa cache cũ của ứng dụng đó.
 * 2) Nếu gói offline cục bộ đã bắt kịp commit mới → dùng bản offline mới.
 * 3) Nếu gói offline chưa đồng bộ → tạm chuyển sang bản trực tuyến chính thức (chỉ khi người dùng đồng ý).
 */
export async function applyAppUpdate(
  app: EcosystemApp,
  remoteCommit: string,
  allowLiveFallback = true
): Promise<'offline-updated' | 'live-updated' | 'pending-sync'> {
  await purgeAppOfflineCache(app.id);
  const freshMeta = await readLocalAppMeta(app, true);
  if (freshMeta && sameCommit(freshMeta.commit, remoteCommit)) {
    clearLiveOverride(app.id);
    return 'offline-updated';
  }
  if (allowLiveFallback && app.fallbackUrl) {
    saveLiveOverride(app.id, remoteCommit);
    return 'live-updated';
  }
  return 'pending-sync';
}
