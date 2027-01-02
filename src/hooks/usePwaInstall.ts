import { useCallback, useEffect, useRef, useState } from 'react';
import { detectPlatform } from '../services/platform';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export interface PrecacheProgress {
  active: boolean;
  done: number;
  failed: number;
  total: number;
  completedAt: number | null;
  error: string | null;
}

export type SwStatus = 'unsupported' | 'idle' | 'active' | 'waiting';

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(() =>
    typeof window !== 'undefined' ? detectPlatform().isStandalone : false
  );
  const [updateReady, setUpdateReady] = useState<ServiceWorker | null>(null);
  const [swStatus, setSwStatus] = useState<SwStatus>(() =>
    typeof navigator !== 'undefined' && 'serviceWorker' in navigator ? 'idle' : 'unsupported'
  );
  const [online, setOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [precache, setPrecache] = useState<PrecacheProgress>({
    active: false,
    done: 0,
    failed: 0,
    total: 0,
    completedAt: null,
    error: null
  });
  const reloadingRef = useRef(false);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
    };
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    const onSwMessage = (event: MessageEvent) => {
      const data = event.data;
      if (!data || typeof data !== 'object') return;
      if (data.type === 'PRECACHE_PROGRESS') {
        setPrecache((prev) => ({
          ...prev,
          active: true,
          done: Number(data.done) || 0,
          failed: Number(data.failed) || 0,
          total: Number(data.total) || prev.total,
          error: null
        }));
      } else if (data.type === 'PRECACHE_DONE') {
        setPrecache({
          active: false,
          done: Number(data.done) || 0,
          failed: Number(data.failed) || 0,
          total: Number(data.total) || 0,
          completedAt: Date.now(),
          error: null
        });
      }
    };

    const onControllerChange = () => {
      if (reloadingRef.current) {
        window.location.reload();
      }
    };

    if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
      navigator.serviceWorker.addEventListener('message', onSwMessage);
      navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);

      // Tự động gỡ bỏ các nested Service Worker cũ từng bị đăng ký bên trong /apps/*/
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) =>
          Promise.all(
            regs
              .filter((r) => {
                const url = r.active?.scriptURL || r.waiting?.scriptURL || r.installing?.scriptURL || '';
                return url.includes('/apps/');
              })
              .map((r) => r.unregister())
          )
        )
        .catch(() => {});

      navigator.serviceWorker
        .register('./sw.js', { updateViaCache: 'none' })
        .then((reg) => {
          void reg.update().catch(() => {});
          if (reg.waiting && navigator.serviceWorker.controller) {
            setUpdateReady(reg.waiting);
            setSwStatus('waiting');
          } else if (reg.active) {
            setSwStatus('active');
          }

          reg.addEventListener('updatefound', () => {
            const nw = reg.installing;
            if (!nw) return;
            nw.addEventListener('statechange', () => {
              if (nw.state === 'installed' && navigator.serviceWorker.controller) {
                setUpdateReady(nw);
                setSwStatus('waiting');
              } else if (nw.state === 'activated') {
                setSwStatus('active');
              }
            });
          });
        })
        .catch(() => {
          setSwStatus('idle');
        });
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', onSwMessage);
        navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
      }
    };
  }, []);

  const promptInstall = useCallback(async (): Promise<boolean> => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  }, [deferredPrompt]);

  const applyUpdate = useCallback(() => {
    if (!updateReady) return;
    reloadingRef.current = true;
    updateReady.postMessage({ type: 'SKIP_WAITING' });
    // Fallback reload phòng trường hợp controllerchange không bắn
    window.setTimeout(() => {
      if (reloadingRef.current) window.location.reload();
    }, 1500);
  }, [updateReady]);

  const precacheOfflineBundle = useCallback(async (): Promise<boolean> => {
    if (!('serviceWorker' in navigator)) {
      setPrecache((prev) => ({
        ...prev,
        active: false,
        error: 'Trình duyệt hiện tại không hỗ trợ lưu ngoại tuyến.'
      }));
      return false;
    }
    if (!navigator.onLine) {
      setPrecache((prev) => ({
        ...prev,
        active: false,
        error: 'Cần kết nối mạng để tải trước gói ngoại tuyến.'
      }));
      return false;
    }
    setPrecache({ active: true, done: 0, failed: 0, total: 0, completedAt: null, error: null });
    try {
      const res = await fetch('./offline-manifest.json', { cache: 'no-store' });
      if (!res.ok) throw new Error('Không tìm thấy danh sách tệp ngoại tuyến (cần chạy bản build).');
      const data = (await res.json()) as { urls?: string[] };
      const urls = Array.isArray(data.urls) ? data.urls : [];
      if (urls.length === 0) throw new Error('Danh sách tệp ngoại tuyến trống.');

      const reg = await navigator.serviceWorker.ready;
      const target = navigator.serviceWorker.controller || reg.active;
      if (!target) throw new Error('Service Worker chưa sẵn sàng — hãy tải lại trang rồi thử lại.');

      setPrecache({ active: true, done: 0, failed: 0, total: urls.length, completedAt: null, error: null });
      target.postMessage({ type: 'PRECACHE_URLS', urls });
      return true;
    } catch (err) {
      setPrecache({
        active: false,
        done: 0,
        failed: 0,
        total: 0,
        completedAt: null,
        error: err instanceof Error ? err.message : 'Không thể tải gói ngoại tuyến.'
      });
      return false;
    }
  }, []);

  return {
    canInstall: Boolean(deferredPrompt),
    installed,
    online,
    swStatus,
    hasUpdate: Boolean(updateReady),
    precache,
    promptInstall,
    applyUpdate,
    precacheOfflineBundle
  };
}
