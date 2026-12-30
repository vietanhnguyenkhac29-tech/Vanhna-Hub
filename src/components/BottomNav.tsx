import { HubView, RouteState } from '../hooks/useHashRouter';
import { Icon } from './Icons';

interface BottomNavProps {
  route: RouteState;
  onNavigateHome: () => void;
  onOpenApp: (appId: string) => void;
  onOpenView: (view: Exclude<HubView, 'home' | 'app'>) => void;
  onOpenSearch: () => void;
}

export function BottomNav({
  route,
  onNavigateHome,
  onOpenApp,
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
        className={`bnav-btn ${route.view === 'app' && route.appId === 'vanhmico' ? 'active' : ''}`}
        onClick={() => onOpenApp('vanhmico')}
      >
        <span className="bnav-icon">
          <Icon name="vanhmico" size={20} />
        </span>
        <span>VANHMICO</span>
      </button>

      <button
        type="button"
        className={`bnav-btn ${route.view === 'app' && route.appId === 'cleanbox' ? 'active' : ''}`}
        onClick={() => onOpenApp('cleanbox')}
      >
        <span className="bnav-icon">
          <Icon name="cleanbox" size={20} />
        </span>
        <span>CleanBox</span>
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
    </nav>
  );
}
