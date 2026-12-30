/**
 * Vanhna Hub — Kiểm tra bản cập nhật mới của VANHMICO & CleanBox từ GitHub.
 * Chạy 100% ở phía client bằng GitHub public API (không cần token, không gửi dữ liệu cá nhân).
 * Khi không có mạng (offline), tự xử lý nhẹ nhàng mà không báo lỗi gắt.
 */

import { EcosystemApp } from '../config/apps.registry';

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
  remoteMessage?: string;
  remoteDate?: string;
  remoteUrl?: string;
  checkedAt?: number;
  errorMessage?: string;
}

export async function readLocalAppMeta(app: EcosystemApp): Promise<LocalAppMeta | null> {
  const baseDir = app.entryUrl.replace(/[^/]+$/, '');
  try {
    const res = await fetch(`${baseDir}vanhnahub-meta.json`, { cache: 'no-store' });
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

export async function checkAppUpdate(app: EcosystemApp): Promise<AppUpdateInfo> {
  const localMeta = await readLocalAppMeta(app);
  const localCommit = localMeta?.commit || app.pinnedCommit || '';
  const localVersion = localMeta?.version || app.version;

  if (!app.repoSlug) {
    return {
      appId: app.id,
      status: 'error',
      localCommit,
      localVersion,
      errorMessage: 'Ứng dụng chưa cấu hình repository GitHub.'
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
        errorMessage:
          res.status === 403
            ? 'GitHub API tạm giới hạn lượt truy vấn, hãy thử lại sau ít phút.'
            : `Không kiểm tra được (HTTP ${res.status}).`
      };
    }

    const commitData = (await res.json()) as {
      sha?: string;
      html_url?: string;
      commit?: {
        message?: string;
        committer?: { date?: string };
      };
    };

    const remoteCommit = commitData.sha || '';
    const firstLine = (commitData.commit?.message || '').split('\n')[0].trim().slice(0, 120);
    const remoteDate = commitData.commit?.committer?.date || '';
    const isUpToDate =
      Boolean(localCommit && remoteCommit) &&
      (localCommit === remoteCommit || remoteCommit.startsWith(localCommit) || localCommit.startsWith(remoteCommit));

    return {
      appId: app.id,
      status: isUpToDate ? 'up-to-date' : 'update-available',
      localCommit,
      localVersion,
      remoteCommit,
      remoteMessage: firstLine,
      remoteDate,
      remoteUrl: commitData.html_url || app.repoUrl,
      checkedAt: Date.now()
    };
  } catch {
    return {
      appId: app.id,
      status: 'error',
      localCommit,
      localVersion,
      errorMessage: 'Không có kết nối mạng để kiểm tra GitHub.'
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
