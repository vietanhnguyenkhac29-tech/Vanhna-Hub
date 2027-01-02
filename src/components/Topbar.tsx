import { useState } from 'react';
import { EcosystemApp, getAppById } from '../config/apps.registry';
import { HubView, RouteState } from '../hooks/useHashRouter';
import { ResolvedTheme } from '../services/storage';
import { AppSwitcherMenu } from './AppSwitcherMenu';
import { Icon } from './Icons';

interface TopbarProps {
  route: RouteState;
  apps: EcosystemApp[];
  resolvedTheme: ResolvedTheme;
  splitMode: boolean;
  focusMode: boolean;
  onCycleTheme: () => void;
  onOpenSearch: () => void;
  onToggleSplit: () => void;
  onToggleFocus: () => void;
  onToggleLock: () => void;
  onOpenDrawer: () => void;
  onNavigateHome: () => void;
  onOpenApp: (appId: string, path?: string) => void;
  onOpenView: (view: Exclude<HubView, 'home' | 'app'>) => void;
}

const THEME_LABELS: Record<ResolvedTheme, string> = {
  linen: 'Sáng Ấm',
  sepia: 'Giấy Sepia',
  mist: 'Sương Xanh',
  dusk: 'Hoàng Hôn Dịu'
};

export function Topbar({
  route,
  apps,
  resolvedTheme,
  splitMode,
  focusMode,
  onCycleTheme,
  onOpenSearch,
  onToggleSplit,
  onToggleFocus,
  onToggleLock,
  onOpenDrawer,
  onNavigateHome,
  onOpenApp,
  onOpenView
}: TopbarProps) {
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const activeApp = route.view === 'app' && route.appId ? getAppById(route.appId) : null;
  let contextLabel = 'Trang chủ';
  if (splitMode) contextLabel = 'Chia đôi màn hình';
  else if (activeApp) contextLabel = activeApp.name;
  else if (route.view === 'storage') contextLabel = 'Dung lượng & Sao lưu';
  else if (route.view === 'settings') contextLabel = 'Cài đặt';
  else if (route.view === 'install') contextLabel = 'Cài đặt đa thiết bị';

  const themeIcon =
    resolvedTheme === 'dusk'
      ? 'moon'
      : resolvedTheme === 'sepia'
        ? 'bookOpen'
        : resolvedTheme === 'mist'
          ? 'droplet'
          : 'sun';
  const themeTitle = `Đang dùng ${THEME_LABELS[resolvedTheme]} — bấm để chuyển giao diện`;
  const inWorkspace = splitMode || route.view === 'app';

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="icon-btn only-mobile"
          aria-label="Mở menu điều hướng"
          onClick={onOpenDrawer}
        >
          <Icon name="menu" size={21} />
        </button>

        <button
          type="button"
          className="brand-btn"
          onClick={onNavigateHome}
          aria-label="Về trang chủ Vanhna Hub"
        >
          <img src="./icons/icon.svg" alt="" className="brand-logo" />
          <span className="brand-title">
            Vanhna <span>Hub</span>
          </span>
        </button>

        <div className="topbar-context" aria-live="polite">
          <span>{contextLabel}</span>
        </div>
      </div>

      <button
        type="button"
        className="search-trigger hide-xs"
        onClick={onOpenSearch}
        aria-label="Tìm nhanh ứng dụng, công cụ và lệnh (Ctrl+K)"
      >
        <Icon name="search" size={18} />
        <span className="search-trigger-text">Tìm ứng dụng, công cụ hoặc lệnh nhanh...</span>
        <span className="kbd">Ctrl K</span>
      </button>

      <div className="topbar-right">
        <button
          type="button"
          className="icon-btn only-xs"
          onClick={onOpenSearch}
          aria-label="Tìm kiếm nhanh"
          title="Tìm nhanh (Ctrl+K)"
        >
          <Icon name="search" size={20} />
        </button>

        {inWorkspace && (
          <button
            type="button"
            className={`icon-btn hide-xs ${focusMode ? 'active' : ''}`}
            onClick={onToggleFocus}
            aria-label="Chế độ tập trung toàn màn hình"
            title="Chế độ tập trung (Alt+F)"
          >
            <Icon name="maximize" size={18} />
          </button>
        )}

        <button
          type="button"
          className={`icon-btn only-desktop ${splitMode ? 'active' : ''}`}
          onClick={onToggleSplit}
          aria-label="Bật hoặc tắt chế độ chia đôi màn hình"
          aria-pressed={splitMode}
          title="Chia đôi 2 ứng dụng (Alt+S)"
        >
          <Icon name="split" size={19} />
        </button>

        <button
          type="button"
          className="icon-btn hide-xs"
          onClick={onToggleLock}
          aria-label="Khóa màn hình hiện tại"
          title="Khóa màn hình hiện tại (Alt+L)"
        >
          <Icon name="lock" size={19} />
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={onCycleTheme}
          aria-label="Đổi chế độ màu dịu mắt"
          title={themeTitle}
        >
          <Icon name={themeIcon} size={19} />
        </button>

        <div className="switcher-wrap">
          <button
            type="button"
            className={`icon-btn ${switcherOpen ? 'active' : ''}`}
            onClick={() => setSwitcherOpen((prev) => !prev)}
            aria-label="Mở menu chuyển nhanh ứng dụng"
            aria-expanded={switcherOpen}
            title="Chuyển nhanh ứng dụng"
          >
            <Icon name="gridDots" size={20} />
          </button>

          <AppSwitcherMenu
            open={switcherOpen}
            apps={apps}
            onClose={() => setSwitcherOpen(false)}
            onNavigateHome={onNavigateHome}
            onOpenApp={onOpenApp}
            onOpenView={onOpenView}
          />
        </div>
      </div>
    </header>
  );
}
