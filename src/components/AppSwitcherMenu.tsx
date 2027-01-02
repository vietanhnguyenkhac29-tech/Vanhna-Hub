import { useEffect, useRef } from 'react';
import { EcosystemApp } from '../config/apps.registry';
import { AppAvatar, Icon } from './Icons';

interface AppSwitcherMenuProps {
  open: boolean;
  apps: EcosystemApp[];
  onClose: () => void;
  onNavigateHome: () => void;
  onOpenApp: (appId: string, path?: string) => void;
  onOpenView: (view: 'storage' | 'settings' | 'install') => void;
}

export function AppSwitcherMenu({
  open,
  apps,
  onClose,
  onNavigateHome,
  onOpenApp,
  onOpenView
}: AppSwitcherMenuProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div ref={ref} className="switcher-popover" role="menu" aria-label="Chuyển nhanh ứng dụng">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <span style={{ fontSize: 'var(--text-sm)', fontWeight: 700 }}>Vanhna Hub</span>
        <span className="badge badge-soft">{apps.length} ứng dụng</span>
      </div>

      <div className="switcher-grid">
        <button
          type="button"
          className="switcher-item"
          role="menuitem"
          onClick={() => {
            onNavigateHome();
            onClose();
          }}
        >
          <span
            className="switcher-icon"
            style={{ background: 'var(--accent-primary-soft)', color: 'var(--accent-primary)' }}
          >
            <Icon name="home" size={22} />
          </span>
          <span>Trang chủ</span>
        </button>

        {apps.map((app) => (
          <button
            key={app.id}
            type="button"
            className="switcher-item"
            role="menuitem"
            onClick={() => {
              onOpenApp(app.id);
              onClose();
            }}
          >
            <span
              className="switcher-icon"
              style={{ background: app.softBgVar, color: app.accentVar, overflow: 'hidden', padding: 0 }}
            >
              <AppAvatar src={app.avatarUrl} alt="" fallbackIcon={app.icon} size={44} iconSize={22} />
            </span>
            <span>{app.shortName}</span>
          </button>
        ))}

        <button
          type="button"
          className="switcher-item"
          role="menuitem"
          onClick={() => {
            onOpenView('storage');
            onClose();
          }}
        >
          <span
            className="switcher-icon"
            style={{ background: 'var(--accent-amber-soft)', color: 'var(--accent-amber)' }}
          >
            <Icon name="storage" size={22} />
          </span>
          <span>Sao lưu</span>
        </button>

        <button
          type="button"
          className="switcher-item"
          role="menuitem"
          onClick={() => {
            onOpenView('install');
            onClose();
          }}
        >
          <span
            className="switcher-icon"
            style={{ background: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
          >
            <Icon name="device" size={22} />
          </span>
          <span>Cài App</span>
        </button>

        <button
          type="button"
          className="switcher-item"
          role="menuitem"
          onClick={() => {
            onOpenView('settings');
            onClose();
          }}
        >
          <span
            className="switcher-icon"
            style={{ background: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
          >
            <Icon name="settings" size={22} />
          </span>
          <span>Cài đặt</span>
        </button>
      </div>
    </div>
  );
}
