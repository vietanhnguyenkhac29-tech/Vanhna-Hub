import { useMemo, useState } from 'react';
import {
  APP_CATEGORY_LABELS,
  AppCategory,
  EcosystemApp,
  getAllSearchableEntries,
  getOrderedApps,
  HUB_VERSION,
  INSTALLED_APPS,
  WORKSPACE_MODES,
  WorkspaceMode
} from '../config/apps.registry';
import { ActivityEntry, formatBytes, HubSettings, StorageBreakdown } from '../services/storage';
import {
  AppUpdateInfo,
  applyAppUpdate,
  checkAllAppUpdates,
  checkHubReleaseUpdate,
  clearLiveOverride,
  HubReleaseCheckResult,
  isUsingLiveApp
} from '../services/updates';
import { AppAvatar, Icon } from './Icons';
import { StorageRing } from './StorageRing';

interface HomeViewProps {
  settings: HubSettings;
  storage: StorageBreakdown;
  recentActivity: ActivityEntry[];
  online: boolean;
  liveRevision: number;
  onUpdateDisplayName: (name: string) => void;
  onUpdateSettings: (partial: Partial<HubSettings>) => void;
  onOpenApp: (appId: string, path?: string, label?: string) => void;
  onOpenStorage: () => void;
  onOpenSearch: () => void;
  onOpenInstall: () => void;
  onToggleSplit: () => void;
  onClearActivity: () => void;
  onAppUpdated: (appId: string, appName: string, mode: 'offline-updated' | 'live-updated') => void;
  onAppRevertedOffline: (appId: string, appName: string) => void;
}

function getGreetingByHour(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'Chào buổi sáng';
  if (hour >= 12 && hour < 18) return 'Chào buổi chiều';
  if (hour >= 18 && hour < 22) return 'Chào buổi tối';
  return 'Chúc bạn buổi tối dịu nhẹ';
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

const BACKUP_REMINDER_DAYS = 30;
const SNOOZE_MS = 7 * 24 * 60 * 60 * 1000;

export function HomeView({
  settings,
  storage,
  recentActivity,
  online,
  liveRevision,
  onUpdateDisplayName,
  onUpdateSettings,
  onOpenApp,
  onOpenStorage,
  onOpenSearch,
  onOpenInstall,
  onToggleSplit,
  onClearActivity,
  onAppUpdated,
  onAppRevertedOffline
}: HomeViewProps) {
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(settings.displayName);
  const [showAllPins, setShowAllPins] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<AppCategory | 'all'>('all');
  const [checkingUpdates, setCheckingUpdates] = useState(false);
  const [updatingAppId, setUpdatingAppId] = useState<string | null>(null);
  const [confirmLiveApp, setConfirmLiveApp] = useState<{ app: EcosystemApp; remoteCommit: string } | null>(null);
  const [updateMap, setUpdateMap] = useState<Record<string, AppUpdateInfo>>({});
  const [hubRelease, setHubRelease] = useState<HubReleaseCheckResult | null>(null);

  const visibleOrderedApps = useMemo(
    () =>
      getOrderedApps(settings.appOrder, {
        hiddenAppIds: settings.hiddenAppIds,
        mode: settings.workspaceMode
      }),
    [settings.appOrder, settings.hiddenAppIds, settings.workspaceMode]
  );

  const availableCategories = useMemo(() => {
    const set = new Set<AppCategory>();
    for (const app of visibleOrderedApps) set.add(app.category);
    return Array.from(set);
  }, [visibleOrderedApps]);

  const displayedApps = useMemo(() => {
    if (categoryFilter === 'all') return visibleOrderedApps;
    return visibleOrderedApps.filter((a) => a.category === categoryFilter);
  }, [visibleOrderedApps, categoryFilter]);

  const handleCheckUpdates = async () => {
    setCheckingUpdates(true);
    try {
      const [results, release] = await Promise.all([
        checkAllAppUpdates(INSTALLED_APPS),
        checkHubReleaseUpdate()
      ]);
      setUpdateMap(results);
      setHubRelease(release);
    } finally {
      setCheckingUpdates(false);
    }
  };

  const handleApplyUpdate = async (appId: string, allowLiveFallback = false) => {
    const app = INSTALLED_APPS.find((a) => a.id === appId);
    const info = updateMap[appId];
    if (!app || !info?.remoteCommit) return;

    setUpdatingAppId(appId);
    try {
      const outcome = await applyAppUpdate(app, info.remoteCommit, allowLiveFallback);
      if (outcome === 'pending-sync') {
        // Hỏi xác nhận rõ ràng trước khi chuyển sang bản trực tuyến (cross-origin)
        setConfirmLiveApp({ app, remoteCommit: info.remoteCommit });
        return;
      }
      setConfirmLiveApp(null);
      setUpdateMap((prev) => ({
        ...prev,
        [appId]: {
          ...prev[appId],
          status: outcome === 'live-updated' ? 'live-override' : 'up-to-date',
          isLive: outcome === 'live-updated'
        }
      }));
      onAppUpdated(app.id, app.name, outcome);
    } finally {
      setUpdatingAppId(null);
    }
  };

  const handleRevertOffline = (app: EcosystemApp) => {
    clearLiveOverride(app.id);
    setUpdateMap((prev) => {
      const cur = prev[app.id];
      if (!cur) return prev;
      return {
        ...prev,
        [app.id]: { ...cur, isLive: false, status: 'update-available' }
      };
    });
    onAppRevertedOffline(app.id, app.name);
  };

  const allEntries = useMemo(() => getAllSearchableEntries(), []);
  const pinnedEntries = useMemo(() => {
    const map = new Map(allEntries.map((e) => [e.key, e]));
    return settings.pinnedKeys.map((k) => map.get(k)).filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [allEntries, settings.pinnedKeys]);

  const displayedPins = showAllPins ? pinnedEntries : pinnedEntries.slice(0, 6);
  const hiddenPinCount = Math.max(0, pinnedEntries.length - 6);

  const greetingText = settings.displayName
    ? `${getGreetingByHour()}, ${settings.displayName}`
    : getGreetingByHour();

  const shouldShowBackupReminder = useMemo(() => {
    if (storage.totalUserBytes < 512) return false;
    if (settings.backupSnoozeUntil && Date.now() < settings.backupSnoozeUntil) return false;
    if (!settings.lastBackupAt) return true;
    const elapsedDays = (Date.now() - Date.parse(settings.lastBackupAt)) / (1000 * 60 * 60 * 24);
    return elapsedDays >= BACKUP_REMINDER_DAYS;
  }, [storage.totalUserBytes, settings.lastBackupAt, settings.backupSnoozeUntil]);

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
                  style={{ minWidth: 'min(260px, 100%)' }}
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
              Không gian tổng hợp {INSTALLED_APPS.length} ứng dụng Vanhna — dịu mắt, dữ liệu 100% cục bộ và luôn sẵn sàng ngoại tuyến.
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

        {/* First-time Onboarding Banner */}
        {!settings.onboardingDismissed && (
          <section className="callout-banner accent" aria-label="Hướng dẫn bắt đầu nhanh">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 'var(--text-base)', color: 'var(--text-primary)' }}>
                  Chào mừng đến Vanhna Hub v{HUB_VERSION}
                </div>
                <p className="section-hint">Mọi dữ liệu chỉ nằm trên thiết bị này — không tài khoản, không quảng cáo.</p>
              </div>
              <button
                type="button"
                className="btn btn-surface btn-sm"
                onClick={() => onUpdateSettings({ onboardingDismissed: true })}
              >
                Đã hiểu, ẩn gợi ý
              </button>
            </div>
            <div className="callout-steps">
              <div className="callout-step">
                <Icon name="search" size={16} />
                <span><strong>Ctrl+K</strong> để tìm nhanh công cụ, đổi giao diện hoặc bật lệnh nhanh.</span>
              </div>
              <div className="callout-step">
                <Icon name="split" size={16} />
                <span><strong>Alt+S</strong> chia đôi 2 ứng dụng song song; <strong>Alt+F</strong> tập trung toàn màn hình.</span>
              </div>
              <div className="callout-step">
                <Icon name="storage" size={16} />
                <span>Vào <strong>Sao lưu</strong> để xuất tệp <code>.vanhnahub.json</code> hoặc tải trọn bộ Offline.</span>
              </div>
            </div>
          </section>
        )}

        {/* New Hub Release Notification (quan trọng cho APK & Desktop) */}
        {hubRelease?.status === 'update-available' && (
          <section className="callout-banner warn" aria-label="Có bản cài đặt Vanhna Hub mới">
            <div>
              <div style={{ fontWeight: 700, color: 'var(--status-warn)' }}>
                Đã có bản Vanhna Hub v{hubRelease.latestVersion} (đang dùng v{HUB_VERSION})
              </div>
              <p className="section-hint">
                Nếu dùng APK Android hoặc bản Desktop, hãy tải gói mới nhất để nhận các ứng dụng cập nhật offline.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={onOpenInstall}>
                <Icon name="download" size={15} />
                <span>Xem bản tải</span>
              </button>
            </div>
          </section>
        )}

        {/* Gentle Backup Reminder */}
        {shouldShowBackupReminder && settings.onboardingDismissed && (
          <section className="callout-banner warn" aria-label="Nhắc sao lưu dữ liệu">
            <div>
              <div style={{ fontWeight: 700, color: 'var(--status-warn)' }}>
                {settings.lastBackupAt ? 'Đã hơn 30 ngày chưa sao lưu' : 'Nên tạo bản sao lưu đầu tiên'}
              </div>
              <p className="section-hint">
                Lưu toàn bộ ghi chú, thẻ ảnh AAC, lịch sử và cài đặt của {INSTALLED_APPS.length} ứng dụng ra một tệp an toàn.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={onOpenStorage}>
                <Icon name="download" size={15} />
                <span>Sao lưu ngay</span>
              </button>
              <button
                type="button"
                className="btn btn-surface btn-sm"
                onClick={() => onUpdateSettings({ backupSnoozeUntil: Date.now() + SNOOZE_MS })}
              >
                Nhắc sau 7 ngày
              </button>
            </div>
          </section>
        )}

        {/* Bento Top Row */}
        <section className="bento-top" aria-label="Tổng quan nhanh">
          <div className="card">
            <div className="section-header">
              <div>
                <h2 className="section-title">Bộ nhớ trên thiết bị</h2>
                <p className="section-hint">Đo trực tiếp {INSTALLED_APPS.length} ứng dụng cục bộ</p>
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
                    <span className="legend-val">{formatBytes(storage.totalUserBytes)}</span>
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
                <p className="section-hint">Mở thẳng công cụ hoặc nhấn ★ trong Ctrl+K để ghim</p>
              </div>
              <button type="button" className="chip" onClick={onOpenSearch}>
                <Icon name="search" size={14} />
                <span>Tất cả {allEntries.length} mục</span>
              </button>
            </div>

            {pinnedEntries.length === 0 ? (
              <div className="muted" style={{ padding: '18px 8px', fontSize: 'var(--text-sm)' }}>
                Chưa có lối tắt nào. Hãy mở <strong>Ctrl+K</strong> và bấm ngôi sao để ghim công cụ bạn hay dùng.
              </div>
            ) : (
              <>
                <div className="quick-grid">
                  {displayedPins.map((entry) => (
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
                {hiddenPinCount > 0 && (
                  <div style={{ marginTop: 10, display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="chip"
                      onClick={() => setShowAllPins((prev) => !prev)}
                    >
                      {showAllPins ? 'Thu gọn bớt' : `Xem thêm ${hiddenPinCount} ghim`}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* Installed Apps with Workspace Mode + Category Filter */}
        <section aria-label="Ứng dụng của bạn">
          <div className="section-header">
            <div>
              <h2 className="section-title">Ứng dụng của bạn ({displayedApps.length}/{INSTALLED_APPS.length})</h2>
              <p className="section-hint">Giữ nguyên trạng thái đang làm dở khi chuyển qua lại giữa các ứng dụng</p>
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

          <div className="mode-strip" style={{ marginBottom: 16 }} role="group" aria-label="Chế độ không gian làm việc">
            {WORKSPACE_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`chip ${settings.workspaceMode === m.id ? 'active' : ''}`}
                aria-pressed={settings.workspaceMode === m.id}
                onClick={() => {
                  setCategoryFilter('all');
                  onUpdateSettings({ workspaceMode: m.id as WorkspaceMode });
                }}
              >
                {m.label}
              </button>
            ))}

            {availableCategories.length > 1 && (
              <>
                <span style={{ width: 1, height: 22, background: 'var(--border-subtle)', flexShrink: 0, margin: '0 2px' }} />
                {availableCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`chip ${categoryFilter === cat ? 'active' : ''}`}
                    onClick={() => setCategoryFilter((prev) => (prev === cat ? 'all' : cat))}
                  >
                    {APP_CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </>
            )}
          </div>

          <div className="bento-apps">
            {displayedApps.map((app) => {
              const info = updateMap[app.id];
              const isLive = Boolean(liveRevision >= 0 && isUsingLiveApp(app.id));
              return (
                <article
                  key={app.id}
                  className="card card-interactive app-card"
                  style={{ '--card-accent': app.accentVar } as React.CSSProperties}
                >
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
                          size={54}
                          iconSize={26}
                        />
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <h3 className="app-card-name">{app.name}</h3>
                        <p className="app-card-meta">
                          {app.version} · {APP_CATEGORY_LABELS[app.category]}
                        </p>
                      </div>
                    </div>

                    <div className="app-card-badges">
                      {isLive ? (
                        <span className="badge badge-info">
                          <Icon name="globe" size={12} />
                          Trực tuyến
                        </span>
                      ) : info?.status === 'update-available' ? (
                        <span className="badge badge-warn">Có bản mới</span>
                      ) : info?.status === 'up-to-date' ? (
                        <span className="badge badge-ok">Mới nhất</span>
                      ) : app.offlineMode === 'full' ? (
                        <span className="badge badge-ok">Offline 100%</span>
                      ) : (
                        <span className="badge badge-soft">Offline cơ bản</span>
                      )}
                    </div>
                  </div>

                  {isLive && (
                    <div
                      style={{
                        padding: '10px 13px',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--status-info-soft)',
                        color: 'var(--status-info)',
                        fontSize: 'var(--text-xs)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        flexWrap: 'wrap'
                      }}
                    >
                      <span>Đang chạy bản trực tuyến mới nhất (cần Internet, tách riêng dữ liệu cục bộ).</span>
                      <button
                        type="button"
                        className="btn btn-surface btn-sm"
                        onClick={() => handleRevertOffline(app)}
                      >
                        Quay về bản Offline
                      </button>
                    </div>
                  )}

                  {info?.status === 'update-available' && !isLive && (
                    <div
                      style={{
                        padding: '10px 13px',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--status-warn-soft)',
                        color: 'var(--status-warn)',
                        fontSize: 'var(--text-sm)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        flexWrap: 'wrap'
                      }}
                    >
                      <span style={{ fontWeight: 600 }}>Có bản cập nhật mới từ GitHub</span>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={updatingAppId === app.id}
                        onClick={() => void handleApplyUpdate(app.id, false)}
                      >
                        <Icon name="refresh" size={14} />
                        <span>{updatingAppId === app.id ? 'Đang kiểm tra...' : 'Cập nhật ngay'}</span>
                      </button>
                    </div>
                  )}

                  {info?.status === 'error' && (
                    <p className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                      {info.errorMessage}
                    </p>
                  )}

                  <p className="app-card-desc">{app.description}</p>

                  {app.offlineNote && (
                    <p className="app-card-note">
                      <Icon name="info" size={13} />
                      <span>{app.offlineNote}</span>
                    </p>
                  )}

                  <div className="app-card-chips">
                    {app.shortcuts.slice(0, 4).map((sc) => (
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

        {/* Recent Activity */}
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
              {recentActivity.slice(0, 6).map((item) => (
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
                  <span className="muted tabular-nums" style={{ fontSize: 'var(--text-xs)', whiteSpace: 'nowrap' }}>
                    {formatRelativeTime(item.timestamp)}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Confirmation dialog before switching to live cross-origin fallback */}
      {confirmLiveApp && (
        <div
          className="modal-backdrop center"
          role="dialog"
          aria-modal="true"
          aria-label="Xác nhận mở bản trực tuyến"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setConfirmLiveApp(null);
          }}
        >
          <div className="pin-card" style={{ maxWidth: 440 }}>
            <h2 className="section-title">Gói Offline chưa có bản mới của {confirmLiveApp.app.name}</h2>
            <p className="section-hint">
              Bạn có muốn tạm mở bản trực tuyến mới nhất từ GitHub Pages không?
              <br />• Bản trực tuyến cần kết nối Internet và dùng kho dữ liệu trình duyệt tách riêng.
              <br />• Bạn luôn có thể bấm <strong>“Quay về bản Offline”</strong> bất kỳ lúc nào.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-surface btn-sm" onClick={() => setConfirmLiveApp(null)}>
                Giữ bản Offline
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => void handleApplyUpdate(confirmLiveApp.app.id, true)}
              >
                Mở bản trực tuyến
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
