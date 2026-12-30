import { useEffect } from 'react';

interface HotkeyHandlers {
  onOpenSearch: () => void;
  onGoHome: () => void;
  onOpenApp: (appId: string) => void;
  onToggleSplit: () => void;
  onToggleLock: () => void;
  onEscape: () => void;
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

      if (event.altKey && !event.ctrlKey && !event.metaKey) {
        if (key === '0') {
          event.preventDefault();
          handlers.onGoHome();
        } else if (key === '1') {
          event.preventDefault();
          handlers.onOpenApp('vanhmico');
        } else if (key === '2') {
          event.preventDefault();
          handlers.onOpenApp('cleanbox');
        } else if (key === 's') {
          event.preventDefault();
          handlers.onToggleSplit();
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
