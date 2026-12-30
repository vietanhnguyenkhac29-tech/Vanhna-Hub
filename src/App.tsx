import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { CommandPalette } from './components/CommandPalette';
import { HomeView } from './components/HomeView';
import { InstallGuideView } from './components/InstallGuideView';
import { LockOverlay } from './components/LockOverlay';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { StorageBackupView } from './components/StorageBackupView';
import { ToastContainer, ToastItem } from './components/Toast';
import { Topbar } from './components/Topbar';
import { WorkspaceHost } from './components/WorkspaceHost';
import { getAppById, SearchableEntry } from './config/apps.registry';
import { HubView, useHashRouter } from './hooks/useHashRouter';
import { useHotkeys } from './hooks/useHotkeys';
import { usePwaInstall } from './hooks/usePwaInstall';
import { syncPreferencesToChildApps } from './services/bridge';
import {
  ActivityEntry,
  applyVisualPreferences,
  clearRecentActivity,
  HubSettings,
  loadHubSettings,
  loadRecentActivity,
  measureStorageBreakdown,
  pushRecentActivity,
  ResolvedTheme,
  saveHubSettings,
  StorageBreakdown,
  ThemeChoice
} from './services/storage';

const EMPTY_STORAGE: StorageBreakdown = {
  supported: false,
  quotaBytes: 0,
  usageBytes: 0,
  hubBytes: 0,
  vanhmicoLocalBytes: 0,
  vanhmicoIdbBytes: 0,
  cleanboxLocalBytes: 0,
  cacheBytes: 0,
  customAacCardCount: 0,
  cleanboxNoteCount: 0
};

export function App() {
  const { route, navigate } = useHashRouter();
  const pwa = usePwaInstall();

  const [settings, setSettings] = useState<HubSettings>(() => loadHubSettings());
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() =>
    applyVisualPreferences(loadHubSettings())
  );
  const [storage, setStorage] = useState<StorageBreakdown>(EMPTY_STORAGE);
  const [recentActivity, setRecentActivity] = useState<ActivityEntry[]>(() => loadRecentActivity());

  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('vanhnahub.sidebar-collapsed.v1');
      if (saved === '0') return false;
      return true; // Mặc định gọn gàng (compact rail)
    } catch {
      return true;
    }
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [splitMode, setSplitMode] = useState(false);
  const [splitPair, setSplitPair] = useState<[string, string]>(['vanhmico', 'cleanbox']);
  const [locked, setLocked] = useState(false);

  const [mountedAppIds, setMountedAppIds] = useState<string[]>([]);
  const [appPaths, setAppPaths] = useState<Record<string, string>>({});
  const [reloadTokens, setReloadTokens] = useState<Record<string, number>>({});

  const toastIdRef = useRef(1);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = useCallback(
    (message: string, tone: ToastItem['tone'] = 'info', actionLabel?: string, onAction?: () => void) => {
      const id = toastIdRef.current++;
      setToasts((prev) => [...prev.slice(-3), { id, message, tone, actionLabel, onAction }]);
    },
    []
  );

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshStorage = useCallback(async () => {
    const measured = await measureStorageBreakdown();
    setStorage(measured);
  }, []);

  // Áp dụng theme, cỡ chữ, mật độ + đồng bộ xuống ứng dụng con
  useEffect(() => {
    const resolved = applyVisualPreferences(settings);
    setResolvedTheme(resolved);
    saveHubSettings(settings);
    syncPreferencesToChildApps(settings);
  }, [settings]);

  // Theo dõi chế độ sáng/tối hệ thống khi chọn theme = auto
  useEffect(() => {
    if (settings.theme !== 'auto' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setResolvedTheme(applyVisualPreferences(settings));
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [settings]);

  // Đo dung lượng ban đầu và khi quay lại Trang chủ / Sao lưu
  useEffect(() => {
    if (route.view === 'home' || route.view === 'storage') {
      void refreshStorage();
    }
  }, [route.view, refreshStorage]);

  // Thông báo bản cập nhật Service Worker mới
  useEffect(() => {
    if (pwa.hasUpdate) {
      addToast('Đã có phiên bản mới của Vanhna Hub.', 'info', 'Cập nhật ngay', pwa.applyUpdate);
    }
  }, [pwa.hasUpdate, pwa.applyUpdate, addToast]);

  // Đảm bảo app ở URL hash ban đầu được mount
  useEffect(() => {
    if (route.view === 'app' && route.appId) {
      const id = route.appId;
      setMountedAppIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
      if (route.subPath) {
        setAppPaths((prev) => (prev[id] === route.subPath ? prev : { ...prev, [id]: route.subPath }));
      }
    }
  }, [route]);

  const updateSettings = useCallback((partial: Partial<HubSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const handleOpenApp = useCallback(
    (appId: string, path = '', label?: string) => {
      const app = getAppById(appId);
      if (!app) return;

      setSplitMode(false);
      setMountedAppIds((prev) => (prev.includes(appId) ? prev : [...prev, appId]));
      if (path !== '') {
        setAppPaths((prev) => ({ ...prev, [appId]: path }));
      }
      navigate({ view: 'app', appId, subPath: path });

      const nextActivity = pushRecentActivity({
        id: `${appId}:${path || '__root__'}`,
        appId,
        appName: app.name,
        title: label || app.name,
        path
      });
      setRecentActivity(nextActivity);
    },
    [navigate]
  );

  const handleSelectSearch = useCallback(
    (entry: SearchableEntry) => {
      handleOpenApp(entry.appId, entry.path, entry.isAppRoot ? entry.appName : entry.title);
    },
    [handleOpenApp]
  );

  const handleTogglePin = useCallback(
    (key: string) => {
      setSettings((prev) => {
        const exists = prev.pinnedKeys.includes(key);
        const next = exists ? prev.pinnedKeys.filter((k) => k !== key) : [...prev.pinnedKeys, key];
        addToast(exists ? 'Đã bỏ ghim khỏi Trang chủ.' : 'Đã ghim lên Trang chủ.', 'ok');
        return { ...prev, pinnedKeys: next };
      });
    },
    [addToast]
  );

  const handleCycleTheme = useCallback(() => {
    const order: ThemeChoice[] = ['linen', 'sepia', 'dusk'];
    const current = resolvedTheme;
    const next = order[(order.indexOf(current) + 1) % order.length];
    updateSettings({ theme: next });
    const names: Record<string, string> = {
      linen: 'Chế độ Sáng Ấm',
      sepia: 'Chế độ Giấy Sepia',
      dusk: 'Chế độ Hoàng Hôn Dịu'
    };
    addToast(`Đã chuyển sang ${names[next]}.`, 'info');
  }, [resolvedTheme, updateSettings, addToast]);

  const handleNavigateHome = useCallback(() => {
    setSplitMode(false);
    navigate({ view: 'home', appId: null, subPath: '' });
  }, [navigate]);

  const handleOpenView = useCallback(
    (view: Exclude<HubView, 'home' | 'app'>) => {
      setSplitMode(false);
      navigate({ view, appId: null, subPath: '' });
    },
    [navigate]
  );

  const handleToggleSplit = useCallback(() => {
    setSplitMode((prev) => {
      const next = !prev;
      if (next) {
        setMountedAppIds((ids) => Array.from(new Set([...ids, splitPair[0], splitPair[1]])));
        setSidebarCollapsed(true);
        addToast('Đã bật chế độ chia đôi: chọn ứng dụng hoặc kéo thanh giữa.', 'info');
      }
      return next;
    });
  }, [splitPair, addToast]);

  const handleChangeSplitPair = useCallback((slot: 0 | 1, nextAppId: string) => {
    setSplitPair((prev) => {
      const otherSlot = slot === 0 ? 1 : 0;
      const updated: [string, string] = [...prev];
      if (prev[otherSlot] === nextAppId) {
        // Đổi vị trí hai app nếu chọn trùng
        updated[otherSlot] = prev[slot];
      }
      updated[slot] = nextAppId;
      setMountedAppIds((ids) => Array.from(new Set([...ids, updated[0], updated[1]])));
      return updated;
    });
  }, []);

  const handleToggleLock = useCallback(() => {
    if (locked) return;
    setDrawerOpen(false);
    setSearchOpen(false);
    // Giữ nguyên màn hình / ứng dụng hiện tại, tuyệt đối không tự nhảy sang app khác
    setLocked(true);
    addToast(
      settings.lockPinHash ? 'Đã khóa màn hình (nhập PIN để mở).' : 'Đã khóa màn hình (giữ nút 3 giây để mở).',
      'info'
    );
  }, [locked, settings.lockPinHash, addToast]);

  const handleReloadApp = useCallback((appId: string) => {
    setReloadTokens((prev) => ({ ...prev, [appId]: (prev[appId] || 0) + 1 }));
  }, []);

  const hotkeys = useMemo(
    () => ({
      onOpenSearch: () => {
        if (!locked) setSearchOpen((prev) => !prev);
      },
      onGoHome: () => {
        if (!locked) handleNavigateHome();
      },
      onOpenApp: (id: string) => {
        if (!locked) handleOpenApp(id);
      },
      onToggleSplit: () => {
        if (!locked) handleToggleSplit();
      },
      onToggleLock: () => {
        if (!locked) handleToggleLock();
      },
      onEscape: () => {
        setSearchOpen(false);
        setDrawerOpen(false);
      }
    }),
    [locked, handleNavigateHome, handleOpenApp, handleToggleSplit, handleToggleLock]
  );
  useHotkeys(hotkeys);

  const showWorkspace = splitMode || route.view === 'app';
  const showDesktopSidebar = !locked && !showWorkspace;

  const handleToggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('vanhnahub.sidebar-collapsed.v1', next ? '1' : '0');
      } catch {
        // Bỏ qua nhẹ nhàng nếu trình duyệt hạn chế storage
      }
      return next;
    });
  }, []);

  return (
    <div className="app-shell">
      {!locked && (
        <Topbar
          route={route}
          resolvedTheme={resolvedTheme}
          splitMode={splitMode}
          onCycleTheme={handleCycleTheme}
          onOpenSearch={() => setSearchOpen(true)}
          onToggleSplit={handleToggleSplit}
          onToggleLock={handleToggleLock}
          onOpenDrawer={() => setDrawerOpen(true)}
          onNavigateHome={handleNavigateHome}
          onOpenApp={handleOpenApp}
          onOpenView={handleOpenView}
        />
      )}

      <div className="shell-body">
        {showDesktopSidebar && (
          <Sidebar
            route={route}
            splitMode={splitMode}
            collapsed={sidebarCollapsed}
            online={pwa.online}
            onToggleCollapse={handleToggleSidebar}
            onNavigateHome={handleNavigateHome}
            onOpenApp={handleOpenApp}
            onOpenView={handleOpenView}
          />
        )}

        <main className="workspace">
          {!showWorkspace && route.view === 'home' && (
            <HomeView
              settings={settings}
              storage={storage}
              recentActivity={recentActivity}
              online={pwa.online}
              onUpdateDisplayName={(name) => {
                updateSettings({ displayName: name });
                addToast(name ? `Xin chào ${name}!` : 'Đã xóa tên cá nhân.', 'ok');
              }}
              onOpenApp={handleOpenApp}
              onOpenStorage={() => handleOpenView('storage')}
              onOpenSearch={() => setSearchOpen(true)}
              onToggleSplit={handleToggleSplit}
              onClearActivity={() => {
                clearRecentActivity();
                setRecentActivity([]);
                addToast('Đã xóa lịch sử mở gần đây.', 'ok');
              }}
              onAppUpdated={(appId, appName) => {
                handleReloadApp(appId);
                addToast(`Đã cập nhật ${appName} lên bản mới nhất.`, 'ok');
              }}
            />
          )}

          {!showWorkspace && route.view === 'storage' && (
            <StorageBackupView
              settings={settings}
              storage={storage}
              onRefreshStorage={refreshStorage}
              onBackupExported={(iso) => updateSettings({ lastBackupAt: iso })}
              onRestored={() => {
                setSettings(loadHubSettings());
                setReloadTokens((prev) => ({
                  vanhmico: (prev.vanhmico || 0) + 1,
                  cleanbox: (prev.cleanbox || 0) + 1
                }));
              }}
              onToast={addToast}
            />
          )}

          {!showWorkspace && route.view === 'settings' && (
            <SettingsView
              settings={settings}
              onUpdateSettings={updateSettings}
              onToast={addToast}
            />
          )}

          {!showWorkspace && route.view === 'install' && (
            <InstallGuideView
              canInstallPwa={pwa.canInstall}
              installed={pwa.installed}
              onInstallPwa={async () => {
                const ok = await pwa.promptInstall();
                if (ok) addToast('Đã cài Vanhna Hub lên thiết bị!', 'ok');
              }}
            />
          )}

          <WorkspaceHost
            visible={showWorkspace}
            activeAppId={route.appId}
            mountedAppIds={mountedAppIds}
            appPaths={appPaths}
            reloadTokens={reloadTokens}
            splitMode={splitMode}
            splitPair={splitPair}
            locked={locked}
            onChangeSplitPair={handleChangeSplitPair}
            onReloadApp={handleReloadApp}
            onCloseSplit={() => setSplitMode(false)}
            onGoHome={handleNavigateHome}
          />
        </main>
      </div>

      {!locked && (
        <BottomNav
          route={route}
          onNavigateHome={handleNavigateHome}
          onOpenAppsDrawer={() => setDrawerOpen(true)}
          onOpenView={handleOpenView}
          onOpenSearch={() => setSearchOpen(true)}
        />
      )}

      {drawerOpen && !locked && (
        <div
          className="drawer-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className="drawer-panel">
            <Sidebar
              route={route}
              splitMode={splitMode}
              collapsed={false}
              online={pwa.online}
              onToggleCollapse={() => {}}
              onNavigateHome={handleNavigateHome}
              onOpenApp={handleOpenApp}
              onOpenView={handleOpenView}
              onCloseDrawer={() => setDrawerOpen(false)}
              isDrawer
            />
          </div>
        </div>
      )}

      <CommandPalette
        open={searchOpen && !locked}
        onClose={() => setSearchOpen(false)}
        onSelect={handleSelectSearch}
        pinnedKeys={settings.pinnedKeys}
        onTogglePin={handleTogglePin}
      />

      <LockOverlay
        locked={locked}
        coverScreen={!showWorkspace}
        hasPin={Boolean(settings.lockPinHash && settings.lockPinSalt)}
        pinHash={settings.lockPinHash}
        pinSalt={settings.lockPinSalt}
        onUnlock={() => {
          setLocked(false);
          addToast('Đã mở khóa màn hình.', 'ok');
        }}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
