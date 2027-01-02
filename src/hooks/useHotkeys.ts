import { useEffect } from 'react';
import { INSTALLED_APPS } from '../config/apps.registry';

interface HotkeyHandlers {
  onOpenSearch: () => void;
  onGoHome: () => void;
  onOpenApp: (appId: string) => void;
  onToggleSplit: () => void;
  onToggleFocus: () => void;
  onToggleLock: () => void;
  onEscape: () => void;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

export function useHotkeys(handlers: HotkeyHandlers) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();

      if ((event.ctrlKey || event.metaKey) && key === 'k') {
        event.preventDefault();
        handlers.onOpenSearch();
        return;
      }

      if (key === 'escape') {
        handlers.onEscape();
        return;
      }

      if (isEditableTarget(event.target)) return;

      if (event.altKey && !event.ctrlKey && !event.metaKey) {
        if (key === '0') {
          event.preventDefault();
          handlers.onGoHome();
        } else if (/^[1-9]$/.test(key)) {
          const idx = Number(key) - 1;
          const target = INSTALLED_APPS[idx];
          if (target) {
            event.preventDefault();
            handlers.onOpenApp(target.id);
          }
        } else if (key === 's') {
          event.preventDefault();
          handlers.onToggleSplit();
        } else if (key === 'f') {
          event.preventDefault();
          handlers.onToggleFocus();
        } else if (key === 'l') {
          event.preventDefault();
          handlers.onToggleLock();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlers]);
}
