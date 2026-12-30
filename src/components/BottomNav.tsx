import { HubView, RouteState } from '../hooks/useHashRouter';
import { Icon } from './Icons';

interface BottomNavProps {
  route: RouteState;
  onNavigateHome: () => void;
  onOpenAppsDrawer: () => void;
  onOpenView: (view: Exclude<HubView, 'home' | 'app'>) => void;
  onOpenSearch: () => void;
}

export function BottomNav({
  route,
  onNavigateHome,
  onOpenAppsDrawer,
  onOpenView,
  onOpenSearch
}: BottomNavProps) {
  return (
    <nav className="bottom-nav" aria-label="Điều hướng nhanh trên điện thoại">
      <button
        type="button"
        className={`bnav-btn ${route.view === 'home' ? 'active' : ''}`}
        onClick={onNavigateHome}
      >
        <span className="bnav-icon">
          <Icon name="home" size={20} />
        </span>
        <span>Trang chủ</span>
      </button>

      <button
        type="button"
        className={`bnav-btn ${route.view === 'app' ? 'active' : ''}`}
        onClick={onOpenAppsDrawer}
      >
        <span className="bnav-icon">
          <Icon name="gridDots" size={20} />
        </span>
        <span>Ứng dụng</span>
      </button>

      <button type="button" className="bnav-btn" onClick={onOpenSearch}>
        <span className="bnav-icon">
          <Icon name="search" size={20} />
        </span>
        <span>Tìm kiếm</span>
      </button>

      <button
        type="button"
        className={`bnav-btn ${route.view === 'storage' ? 'active' : ''}`}
        onClick={() => onOpenView('storage')}
      >
        <span className="bnav-icon">
          <Icon name="storage" size={20} />
        </span>
        <span>Sao lưu</span>
      </button>

      <button
        type="button"
        className={`bnav-btn ${route.view === 'settings' ? 'active' : ''}`}
        onClick={() => onOpenView('settings')}
      >
        <span className="bnav-icon">
          <Icon name="settings" size={20} />
        </span>
        <span>Cài đặt</span>
      </button>
    </nav>
  );
}
