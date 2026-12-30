import { useEffect, useMemo, useState } from 'react';
import { getAllSearchableEntries, INSTALLED_APPS } from '../config/apps.registry';
import { ActivityEntry, formatBytes, HubSettings, StorageBreakdown } from '../services/storage';
import {
  AppUpdateInfo,
  applyAppUpdate,
  checkAllAppUpdates,
  getLiveOverride,
  readLocalAppMeta
} from '../services/updates';
import { AppAvatar, Icon } from './Icons';
import { StorageRing } from './StorageRing';

interface HomeViewProps {
  settings: HubSettings;
  storage: StorageBreakdown;
  recentActivity: ActivityEntry[];
  online: boolean;
  onUpdateDisplayName: (name: string) => void;
  onOpenApp: (appId: string, path?: string, label?: string) => void;
  onOpenStorage: () => void;
  onOpenSearch: () => void;
  onToggleSplit: () => void;
  onClearActivity: () => void;
  onAppUpdated: (appId: string, appName: string) => void;
}

function getGreetingByHour(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'Chào buổi sáng';
  if (hour >= 12 && hour < 18) return 'Chào buổi chiều';
  if (hour >= 18 && hour < 22) return 'Chào buổi tối';
  return 'Chúc bạn một buổi tối dịu nhẹ';
}

function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return 'Vừa xong';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} giờ trước`;
  return new Date(timestamp).toLocaleDateString('vi-VN');
}

export function HomeView({
  settings,
  storage,
  recentActivity,
  online,
  onUpdateDisplayName,
  onOpenApp,
  onOpenStorage,
  onOpenSearch,
  onToggleSplit,
  onClearActivity,
  onAppUpdated
}: HomeViewProps) {
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(settings.displayName);
  const [checkingUpdates, setCheckingUpdates] = useState(false);
  const [updatingAppId, setUpdatingAppId] = useState<string | null>(null);
  const [updateMap, setUpdateMap] = useState<Record<string, AppUpdateInfo>>({});
  const [localVersions, setLocalVersions] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    void Promise.all(
      INSTALLED_APPS.map(async (app) => {
        const meta = await readLocalAppMeta(app);
        return [app.id, meta?.version || app.version] as const;
      })
    ).then((pairs) => {
      if (!active) return;
      const map: Record<string, string> = {};
      for (const [id, ver] of pairs) map[id] = ver;
      setLocalVersions(map);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleCheckUpdates = async () => {
    setCheckingUpdates(true);
    try {
      const results = await checkAllAppUpdates(INSTALLED_APPS);
      setUpdateMap(results);
    } finally {
      setCheckingUpdates(false);
    }
  };

  const handleApplyUpdate = async (appId: string) => {
    const app = INSTALLED_APPS.find((a) => a.id === appId);
    const info = updateMap[appId];
    if (!app || !info?.remoteCommit) return;

    setUpdatingAppId(appId);
    try {
      const mode = await applyAppUpdate(app, info.remoteCommit, info.remoteVersion);
      if (mode === 'offline-updated') {
        const freshMeta = await readLocalAppMeta(app, true);
        if (freshMeta?.version) {
          setLocalVersions((prev) => ({ ...prev, [appId]: freshMeta.version }));
        }
      }
      setUpdateMap((prev) => ({
        ...prev,
        [appId]: {
          ...prev[appId],
          status: 'up-to-date',
          usingLive: mode === 'live-updated'
        }
      }));
      onAppUpdated(app.id, app.name);
    } finally {
      setUpdatingAppId(null);
    }
  };

  const allEntries = useMemo(() => getAllSearchableEntries(), []);
  const pinnedEntries = useMemo(() => {
    const map = new Map(allEntries.map((e) => [e.key, e]));
    return settings.pinnedKeys.map((k) => map.get(k)).filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [allEntries, settings.pinnedKeys]);

  const greetingText = settings.displayName
    ? `${getGreetingByHour()}, ${settings.displayName}`
    : getGreetingByHour();

  const userDataBytes =
    storage.hubBytes + storage.vanhmicoLocalBytes + storage.vanhmicoIdbBytes + storage.cleanboxLocalBytes;

  const commitName = () => {
    onUpdateDisplayName(draftName.trim());
    setEditingName(false);
  };

  return (
    <div className="page-scroll">
      <div className="page-container">
        {/* Hero Greeting */}
        <header className="hero-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h1 className="hero-title">{greetingText}</h1>
              {!editingName && (
                <button
                  type="button"
                  className="chip"
                  onClick={() => {
                    setDraftName(settings.displayName);
                    setEditingName(true);
                  }}
                >
                  {settings.displayName ? 'Đổi tên' : 'Đặt tên chào'}
                </button>
              )}
            </div>

            {editingName && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  commitName();
                }}
                style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10, flexWrap: 'wrap' }}
              >
                <input
                  type="text"
                  className="text-input"
                  style={{ minWidth: 'min(270px, 100%)' }}
                  value={draftName}
                  maxLength={48}
                  autoFocus
                  placeholder="Nhập tên của bạn..."
                  onChange={(e) => setDraftName(e.target.value)}
                />
                <button type="submit" className="btn btn-primary btn-sm">
                  Lưu tên
                </button>
                <button type="button" className="btn btn-surface btn-sm" onClick={() => setEditingName(false)}>
                  Hủy
                </button>
              </form>
            )}

            <p className="hero-subtitle">
              Không gian tổng hợp nhẹ nhàng, thân thiện mắt — dữ liệu của bạn được giữ 100% cục bộ và luôn sẵn sàng kể cả khi mất mạng.
            </p>
          </div>

          <div className="hero-actions">
            <span className={`badge ${online ? 'badge-ok' : 'badge-warn'}`}>
              <span className={`dot ${online ? 'dot-ok' : 'dot-warn'}`} />
              {online ? 'Sẵn sàng ngoại tuyến' : 'Chế độ Offline'}
            </span>
            <button type="button" className="btn btn-soft only-desktop" onClick={onToggleSplit}>
              <Icon name="split" size={17} />
              <span>Chia đôi 2 ứng dụng</span>
            </button>
          </div>
        </header>

        {/* Bento Top Row: Storage Overview + Pinned Quick Launch */}
        <section className="bento-top" aria-label="Tổng quan nhanh">
          <div className="card">
            <div className="section-header">
              <div>
                <h2 className="section-title">Bộ nhớ trên thiết bị</h2>
                <p className="section-hint">Đo trực tiếp trên trình duyệt — không cần gói trả phí</p>
              </div>
              <button type="button" className="btn btn-surface btn-sm" onClick={onOpenStorage}>
                Quản lý
              </button>
            </div>

            <div className="storage-card-body">
              <StorageRing data={storage} />

              <div className="storage-info">
                <div className="storage-legend">
                  <div className="legend-row">
                    <span className="legend-left">
                      <span className="dot" style={{ background: 'var(--accent-primary)' }} />
                      Dữ liệu cá nhân & cài đặt
                    </span>
                    <span className="legend-val">{formatBytes(userDataBytes)}</span>
                  </div>
                  <div className="legend-row">
                    <span className="legend-left">
                      <span className="dot" style={{ background: 'var(--app-vanhmico)' }} />
                      Bộ đệm chạy Offline
                    </span>
                    <span className="legend-val">{formatBytes(storage.cacheBytes)}</span>
                  </div>
                  <div className="legend-row">
                    <span className="legend-left">
                      <span className="dot" style={{ background: 'var(--accent-amber)' }} />
                      Thẻ ảnh AAC tự thêm
                    </span>
                    <span className="legend-val">{storage.customAacCardCount} thẻ</span>
                  </div>
                </div>

                <div>
                  <button type="button" className="btn btn-primary btn-sm" onClick={onOpenStorage}>
                    <Icon name="download" size={15} />
                    <span>Sao lưu toàn bộ dữ liệu</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="section-header">
              <div>
                <h2 className="section-title">Lối tắt đã ghim</h2>
                <p className="section-hint">Bấm để mở thẳng công cụ, hoặc tìm thêm bằng Ctrl+K</p>
              </div>
              <button type="button" className="chip" onClick={onOpenSearch}>
                <Icon name="search" size={14} />
                <span>Tất cả {allEntries.length} mục</span>
              </button>
            </div>

            <div className="quick-grid">
              {pinnedEntries.slice(0, 6).map((entry) => (
                <button
                  key={entry.key}
                  type="button"
                  className="quick-tile"
                  onClick={() => onOpenApp(entry.appId, entry.path, entry.title)}
                >
                  <span
                    className="quick-tile-icon"
                    style={{ background: entry.softBgVar, color: entry.accentVar }}
                  >
                    <Icon name={entry.icon} size={18} />
                  </span>
                  <span className="quick-tile-name">{entry.title}</span>
                  <span className="quick-tile-app">{entry.appName}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Installed Ecosystem Apps */}
        <section aria-label="Ứng dụng của bạn">
          <div className="section-header" style={{ flexWrap: 'wrap' }}>
            <div>
              <h2 className="section-title">Ứng dụng của bạn</h2>
              <p className="section-hint">Giữ nguyên trạng thái khi chuyển đổi qua lại giữa các ứng dụng</p>
            </div>
            <button
              type="button"
              className="btn btn-surface btn-sm"
              disabled={checkingUpdates}
              onClick={() => void handleCheckUpdates()}
            >
              <Icon name="refresh" size={15} />
              <span>{checkingUpdates ? 'Đang kiểm tra...' : 'Kiểm tra cập nhật'}</span>
            </button>
          </div>

          <div className="bento-apps">
            {INSTALLED_APPS.map((app) => {
              const info = updateMap[app.id];
              const liveOverride = getLiveOverride(app.id);
              const baseVersion = localVersions[app.id] || app.version;
              const displayedVersion =
                liveOverride?.version && info?.usingLive !== false
                  ? liveOverride.version
                  : baseVersion;
              const showRemoteVer =
                info?.status === 'update-available' &&
                info.remoteVersion &&
                info.remoteVersion !== displayedVersion;
              return (
                <article key={app.id} className="card card-interactive app-card">
                  <div className="app-card-top">
                    <div className="app-card-identity">
                      <span
                        className="app-avatar"
                        style={{
                          background: app.softBgVar,
                          color: app.accentVar,
                          borderColor: app.borderVar,
                          overflow: 'hidden',
                          padding: 0
                        }}
                      >
                        <AppAvatar
                          src={app.avatarUrl}
                          alt={`Biểu tượng ${app.name}`}
                          fallbackIcon={app.icon}
                          size={56}
                          iconSize={28}
                        />
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <h3 className="app-card-name">{app.name}</h3>
                        <p className="app-card-meta">
                          {displayedVersion}
                          {liveOverride ? ' · Trực tuyến' : ''}
                        </p>
                      </div>
                    </div>
                    {info?.status === 'update-available' ? (
                      <span className="badge badge-warn">Có bản mới</span>
                    ) : info?.status === 'up-to-date' ? (
                      <span className="badge badge-ok">Mới nhất</span>
                    ) : liveOverride ? (
                      <span className="badge badge-ok">Trực tuyến</span>
                    ) : (
                      <span className="badge badge-ok">Offline</span>
                    )}
                  </div>

                  {info?.status === 'update-available' && (
                    <div
                      style={{
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--status-warn-soft)',
                        color: 'var(--status-warn)',
                        fontSize: 'var(--text-sm)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                        flexWrap: 'wrap'
                      }}
                    >
                      <span style={{ fontWeight: 600 }}>
                        {showRemoteVer ? `Có bản cập nhật mới (${info.remoteVersion})` : 'Có bản cập nhật mới'}
                      </span>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={updatingAppId === app.id}
                        onClick={() => void handleApplyUpdate(app.id)}
                      >
                        <Icon name="refresh" size={14} />
                        <span>{updatingAppId === app.id ? 'Đang cập nhật...' : 'Cập nhật ngay'}</span>
                      </button>
                    </div>
                  )}

                  {info?.status === 'error' && (
                    <p className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                      {info.errorMessage}
                    </p>
                  )}

                  <p className="app-card-desc">{app.description}</p>

                  <div className="app-card-chips">
                    {app.shortcuts.slice(0, app.id === 'vanhmico' ? 3 : 4).map((sc) => (
                      <button
                        key={sc.id}
                        type="button"
                        className="chip"
                        onClick={() => onOpenApp(app.id, sc.path, sc.label)}
                      >
                        <Icon name={sc.icon} size={14} />
                        <span>{sc.label}</span>
                      </button>
                    ))}
                  </div>

                  <div className="app-card-footer">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => onOpenApp(app.id, '', app.name)}
                    >
                      <span>Mở {app.name}</span>
                      <Icon name="arrowUpRight" size={17} />
                    </button>
                    {app.repoUrl && (
                      <a
                        href={app.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-surface btn-sm"
                      >
                        <span>Mã nguồn GitHub</span>
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Recent Activity (only when user has opened items) */}
        {recentActivity.length > 0 && (
          <section className="card" aria-label="Hoạt động gần đây">
            <div className="section-header">
              <div>
                <h2 className="section-title">Vừa mở gần đây</h2>
                <p className="section-hint">Lưu cục bộ trên thiết bị này</p>
              </div>
              <button type="button" className="chip" onClick={onClearActivity}>
                <Icon name="trash" size={14} />
                <span>Xóa lịch sử</span>
              </button>
            </div>

            <div className="activity-list">
              {recentActivity.slice(0, 5).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="activity-row"
                  onClick={() => onOpenApp(item.appId, item.path, item.title)}
                >
                  <span className="activity-main">
                    <span
                      className="nav-icon-pill"
                      style={{
                        background:
                          INSTALLED_APPS.find((a) => a.id === item.appId)?.softBgVar || 'var(--bg-subtle)',
                        color: INSTALLED_APPS.find((a) => a.id === item.appId)?.accentVar || 'var(--text-primary)',
                        overflow: 'hidden',
                        padding: 0
                      }}
                    >
                      <AppAvatar
                        src={INSTALLED_APPS.find((a) => a.id === item.appId)?.avatarUrl}
                        alt=""
                        fallbackIcon={INSTALLED_APPS.find((a) => a.id === item.appId)?.icon || 'grid'}
                        size={28}
                        iconSize={16}
                      />
                    </span>
                    <span style={{ minWidth: 0 }}>
                      <div className="activity-title">{item.title}</div>
                      <div className="activity-sub">{item.appName}</div>
                    </span>
                  </span>
                  <span className="muted" style={{ fontSize: 'var(--text-xs)', whiteSpace: 'nowrap' }}>
                    {formatRelativeTime(item.timestamp)}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
