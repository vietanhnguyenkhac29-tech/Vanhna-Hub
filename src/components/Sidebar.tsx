import { EcosystemApp, HUB_VERSION } from '../config/apps.registry';
import { HubView, RouteState } from '../hooks/useHashRouter';
import { AppAvatar, Icon } from './Icons';

interface SidebarProps {
  route: RouteState;
  apps: EcosystemApp[];
  splitMode: boolean;
  collapsed: boolean;
  online: boolean;
  onToggleCollapse: () => void;
  onNavigateHome: () => void;
  onOpenApp: (appId: string, path?: string) => void;
  onOpenView: (view: Exclude<HubView, 'home' | 'app'>) => void;
  onCloseDrawer?: () => void;
  isDrawer?: boolean;
}

export function Sidebar({
  route,
  apps,
  splitMode,
  collapsed,
  online,
  onToggleCollapse,
  onNavigateHome,
  onOpenApp,
  onOpenView,
  onCloseDrawer,
  isDrawer = false
}: SidebarProps) {
  const isMini = collapsed && !isDrawer;
  const finish = () => onCloseDrawer?.();

  return (
    <nav className={isDrawer ? '' : `sidebar ${isMini ? 'collapsed' : ''}`} aria-label="Điều hướng chính">
      {isDrawer && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 4
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontWeight: 700 }}>
            <img src="./icons/icon.svg" alt="" style={{ width: 32, height: 32, borderRadius: 9 }} />
            <span>Vanhna Hub</span>
            <span className="badge badge-soft" style={{ fontSize: '0.68rem' }}>v{HUB_VERSION}</span>
          </span>
          <button type="button" className="icon-btn" onClick={onCloseDrawer} aria-label="Đóng menu">
            <Icon name="close" size={20} />
          </button>
        </div>
      )}

      <div className="sidebar-section">
        {!isMini && <div className="sidebar-label">Không gian</div>}
        <button
          type="button"
          className={`nav-item ${!splitMode && route.view === 'home' ? 'active' : ''}`}
          onClick={() => {
            onNavigateHome();
            finish();
          }}
          title="Trang chủ (Alt+0)"
        >
          <span className="nav-icon-pill" style={{ background: 'var(--accent-primary-soft)', color: 'var(--accent-primary)' }}>
            <Icon name="home" size={17} />
          </span>
          {!isMini && <span className="nav-label">Trang chủ</span>}
        </button>

        {apps.map((app, index) => {
          const active = !splitMode && route.view === 'app' && route.appId === app.id;
          const shortcutHint = index < 9 ? ` (Alt+${index + 1})` : '';
          return (
            <button
              key={app.id}
              type="button"
              className={`nav-item ${active ? 'active' : ''}`}
              onClick={() => {
                onOpenApp(app.id);
                finish();
              }}
              title={`${app.name}${shortcutHint}`}
            >
              <span
                className="nav-icon-pill"
                style={{ background: app.softBgVar, color: app.accentVar, overflow: 'hidden', padding: 0 }}
              >
                <AppAvatar src={app.avatarUrl} alt="" fallbackIcon={app.icon} size={28} iconSize={17} />
              </span>
              {!isMini && <span className="nav-label">{app.name}</span>}
            </button>
          );
        })}
      </div>

      <div className="sidebar-section">
        {!isMini && <div className="sidebar-label">Quản lý</div>}
        <button
          type="button"
          className={`nav-item ${!splitMode && route.view === 'storage' ? 'active' : ''}`}
          onClick={() => {
            onOpenView('storage');
            finish();
          }}
          title="Dung lượng & Sao lưu"
        >
          <span className="nav-icon-pill" style={{ background: 'var(--accent-amber-soft)', color: 'var(--accent-amber)' }}>
            <Icon name="storage" size={17} />
          </span>
          {!isMini && <span className="nav-label">Dung lượng & Sao lưu</span>}
        </button>

        <button
          type="button"
          className={`nav-item ${!splitMode && route.view === 'install' ? 'active' : ''}`}
          onClick={() => {
            onOpenView('install');
            finish();
          }}
          title="Cài đặt đa thiết bị"
        >
          <span className="nav-icon-pill" style={{ background: 'var(--bg-surface)', color: 'var(--text-secondary)' }}>
            <Icon name="device" size={17} />
          </span>
          {!isMini && <span className="nav-label">Cài đa thiết bị</span>}
        </button>

        <button
          type="button"
          className={`nav-item ${!splitMode && route.view === 'settings' ? 'active' : ''}`}
          onClick={() => {
            onOpenView('settings');
            finish();
          }}
          title="Cài đặt giao diện & hệ thống"
        >
          <span className="nav-icon-pill" style={{ background: 'var(--bg-surface)', color: 'var(--text-secondary)' }}>
            <Icon name="settings" size={17} />
          </span>
          {!isMini && <span className="nav-label">Cài đặt</span>}
        </button>
      </div>

      <div className="sidebar-footer">
        {!isMini && (
          <div className="mini-status-card">
            <div className="mini-status-row" style={{ justifyContent: 'space-between' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                <span className={`dot ${online ? 'dot-ok' : 'dot-warn'}`} />
                <span>{online ? 'Trực tuyến' : 'Ngoại tuyến'}</span>
              </span>
              <span className="muted tabular-nums" style={{ fontSize: '0.7rem' }}>v{HUB_VERSION}</span>
            </div>
            <span className="muted">Dữ liệu nằm hoàn toàn trên thiết bị của bạn.</span>
          </div>
        )}

        {!isDrawer && (
          <button
            type="button"
            className="nav-item"
            onClick={onToggleCollapse}
            aria-label={isMini ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
            title={isMini ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
          >
            <Icon name={isMini ? 'chevronRight' : 'chevronLeft'} size={18} />
            {!isMini && <span className="nav-label">Thu gọn thanh bên</span>}
          </button>
        )}
      </div>
    </nav>
  );
}
