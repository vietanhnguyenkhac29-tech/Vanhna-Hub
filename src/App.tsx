import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { CommandPalette, PaletteAction } from './components/CommandPalette';
import { HomeView } from './components/HomeView';
import { InstallGuideView } from './components/InstallGuideView';
import { LockOverlay } from './components/LockOverlay';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { StorageBackupView } from './components/StorageBackupView';
import { ToastContainer, ToastItem } from './components/Toast';
import { Topbar } from './components/Topbar';
import { WorkspaceHost } from './components/WorkspaceHost';
import {
  getAppById,
  getOrderedApps,
  INSTALLED_APPS,
  SearchableEntry
} from './config/apps.registry';
import { HubView, useHashRouter } from './hooks/useHashRouter';
import { useHotkeys } from './hooks/useHotkeys';
import { usePwaInstall } from './hooks/usePwaInstall';
import { syncPreferencesToChildApps } from './services/bridge';
import { getPersistedLockState, setPersistedLockState } from './services/lock';
import {
  ActivityEntry,
  applyVisualPreferences,
  clearRecentActivity,
  HubSettings,
  loadHubSettings,
  loadRecentActivity,
  MAX_PINNED_SHORTCUTS,
  measureStorageBreakdown,
  pushRecentActivity,
  ResolvedTheme,
  saveHubSettings,
  StorageBreakdown,
  ThemeChoice
} from './services/storage';
import { clearLiveOverride } from './services/updates';

const EMPTY_STORAGE: StorageBreakdown = {
  supported: false,
  quotaBytes: 0,
  usageBytes: 0,
  hubBytes: 0,
  totalUserBytes: 0,
  cacheBytes: 0,
  customAacCardCount: 0,
  cleanboxNoteCount: 0,
  apps: {}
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
      return true;
    } catch {
      return true;
    }
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [splitMode, setSplitMode] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [splitPair, setSplitPair] = useState<[string, string]>(() => {
    const first = INSTALLED_APPS[0]?.id || 'vanhmico';
    const second = INSTALLED_APPS[1]?.id || first;
    return [first, second];
  });
  const [locked, setLocked] = useState<boolean>(() => getPersistedLockState());
  const [liveRevision, setLiveRevision] = useState(0);

  const [mountedAppIds, setMountedAppIds] = useState<string[]>([]);
  const [appPaths, setAppPaths] = useState<Record<string, string>>({});
  const [reloadTokens, setReloadTokens] = useState<Record<string, number>>({});

  const toastIdRef = useRef(1);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const orderedVisibleApps = useMemo(
    () =>
      getOrderedApps(settings.appOrder, {
        hiddenAppIds: settings.hiddenAppIds,
        mode: settings.workspaceMode
      }),
    [settings.appOrder, settings.hiddenAppIds, settings.workspaceMode]
  );

  const addToast = useCallback(
    (
      message: string,
      tone: ToastItem['tone'] = 'info',
      actionLabel?: string,
      onAction?: () => void,
      dedupeKey?: string
    ) => {
      const id = toastIdRef.current++;
      setToasts((prev) => {
        const filtered = dedupeKey ? prev.filter((t) => t.dedupeKey !== dedupeKey) : prev;
        return [...filtered.slice(-3), { id, dedupeKey, message, tone, actionLabel, onAction }];
      });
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

  // Ghi nhớ trạng thái khóa qua F5
  useEffect(() => {
    setPersistedLockState(locked);
  }, [locked]);

  // Áp dụng theme, cỡ chữ, mật độ, tương phản + đồng bộ xuống tất cả ứng dụng con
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

  // Thông báo khi tải xong gói offline
  const lastPrecacheCompletedRef = useRef<number | null>(null);
  useEffect(() => {
    if (
      pwa.precache.completedAt &&
      pwa.precache.completedAt !== lastPrecacheCompletedRef.current
    ) {
      lastPrecacheCompletedRef.current = pwa.precache.completedAt;
      addToast(
        pwa.precache.failed > 0
          ? `Đã lưu ${pwa.precache.done}/${pwa.precache.total} tệp offline (${pwa.precache.failed} tệp bỏ qua).`
          : `Đã tải trọn bộ ${pwa.precache.done} tệp để dùng Offline!`,
        pwa.precache.failed > 0 ? 'warn' : 'ok'
      );
      void refreshStorage();
    }
  }, [pwa.precache, addToast, refreshStorage]);

  // Đồng bộ URL hash với iframe (reset subpath về '' khi điều hướng về root app)
  useEffect(() => {
    if (route.view === 'app' && route.appId) {
      const id = route.appId;
      setMountedAppIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
      setAppPaths((prev) => ((prev[id] || '') === route.subPath ? prev : { ...prev, [id]: route.subPath }));
    } else {
      setFocusMode(false);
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
      setAppPaths((prev) => ({ ...prev, [appId]: path }));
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
        if (!exists && prev.pinnedKeys.length >= MAX_PINNED_SHORTCUTS) {
          addToast(`Tối đa ${MAX_PINNED_SHORTCUTS} lối tắt được ghim — hãy bỏ bớt 1 mục trước.`, 'warn');
          return prev;
        }
        const next = exists ? prev.pinnedKeys.filter((k) => k !== key) : [...prev.pinnedKeys, key];
        addToast(exists ? 'Đã bỏ ghim khỏi Trang chủ.' : 'Đã ghim lên Trang chủ.', 'ok');
        return { ...prev, pinnedKeys: next };
      });
    },
    [addToast]
  );

  const handleCycleTheme = useCallback(() => {
    const order: ThemeChoice[] = ['linen', 'sepia', 'mist', 'dusk'];
    const current = resolvedTheme;
    const next = order[(order.indexOf(current) + 1) % order.length];
    updateSettings({ theme: next });
    const names: Record<string, string> = {
      linen: 'Sáng Ấm',
      sepia: 'Giấy Sepia',
      mist: 'Sương Xanh',
      dusk: 'Hoàng Hôn Dịu'
    };
    addToast(`Đã chuyển sang ${names[next]}.`, 'info', undefined, undefined, 'theme');
  }, [resolvedTheme, updateSettings, addToast]);

  const handleNavigateHome = useCallback(() => {
    setSplitMode(false);
    setFocusMode(false);
    navigate({ view: 'home', appId: null, subPath: '' });
  }, [navigate]);

  const handleOpenView = useCallback(
    (view: Exclude<HubView, 'home' | 'app'>) => {
      setSplitMode(false);
      setFocusMode(false);
      navigate({ view, appId: null, subPath: '' });
    },
    [navigate]
  );

  const handleToggleSplit = useCallback(() => {
    setSplitMode((prev) => {
      const next = !prev;
      if (next) {
        setFocusMode(false);
        setMountedAppIds((ids) => Array.from(new Set([...ids, splitPair[0], splitPair[1]])));
        setSidebarCollapsed(true);
        addToast('Đã bật chia đôi: chọn ứng dụng hoặc kéo thanh giữa.', 'info');
      }
      return next;
    });
  }, [splitPair, addToast]);

  const handleToggleFocus = useCallback(() => {
    if (!splitMode && route.view !== 'app') {
      addToast('Hãy mở một ứng dụng trước khi bật chế độ tập trung.', 'info');
      return;
    }
    setFocusMode((prev) => !prev);
  }, [splitMode, route.view, addToast]);

  const handleChangeSplitPair = useCallback((slot: 0 | 1, nextAppId: string) => {
    setSplitPair((prev) => {
      const otherSlot = slot === 0 ? 1 : 0;
      const updated: [string, string] = [...prev];
      if (prev[otherSlot] === nextAppId) {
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
    setFocusMode(false);
    setLocked(true);
    addToast(
      settings.lockPinHash ? 'Đã khóa màn hình (nhập PIN để mở).' : 'Đã khóa màn hình (giữ 3 giây để mở).',
      'info'
    );
  }, [locked, settings.lockPinHash, addToast]);

  const handleReloadApp = useCallback((appId: string) => {
    setReloadTokens((prev) => ({ ...prev, [appId]: (prev[appId] || 0) + 1 }));
  }, []);

  const handleRevertOffline = useCallback(
    (appId: string, appName?: string) => {
      clearLiveOverride(appId);
      setLiveRevision((r) => r + 1);
      handleReloadApp(appId);
      addToast(`Đã đưa ${appName || getAppById(appId)?.name || appId} về bản Offline tích hợp.`, 'ok');
    },
    [handleReloadApp, addToast]
  );

  const paletteActions = useMemo<PaletteAction[]>(
    () => [
      {
        id: 'theme-linen',
        label: 'Chuyển giao diện: Sáng Ấm',
        description: 'Màu kem giấy dịu mắt mặc định',
        keywords: ['theme', 'giao dien', 'sang', 'linen', 'light'],
        icon: 'sun',
        run: () => {
          updateSettings({ theme: 'linen' });
          addToast('Đã chuyển sang Sáng Ấm.', 'info', undefined, undefined, 'theme');
        }
      },
      {
        id: 'theme-sepia',
        label: 'Chuyển giao diện: Giấy Sepia',
        description: 'Ấm nhẹ phù hợp đọc lâu',
        keywords: ['theme', 'giao dien', 'sepia', 'giay'],
        icon: 'bookOpen',
        run: () => {
          updateSettings({ theme: 'sepia' });
          addToast('Đã chuyển sang Giấy Sepia.', 'info', undefined, undefined, 'theme');
        }
      },
      {
        id: 'theme-mist',
        label: 'Chuyển giao diện: Sương Xanh',
        description: 'Tông xanh sáng thanh hiện đại',
        keywords: ['theme', 'giao dien', 'suong', 'mist', 'xanh'],
        icon: 'droplet',
        run: () => {
          updateSettings({ theme: 'mist' });
          addToast('Đã chuyển sang Sương Xanh.', 'info', undefined, undefined, 'theme');
        }
      },
      {
        id: 'theme-dusk',
        label: 'Chuyển giao diện: Hoàng Hôn Dịu',
        description: 'Tối mềm chống chói ban đêm',
        keywords: ['theme', 'giao dien', 'toi', 'dark', 'dusk'],
        icon: 'moon',
        run: () => {
          updateSettings({ theme: 'dusk' });
          addToast('Đã chuyển sang Hoàng Hôn Dịu.', 'info', undefined, undefined, 'theme');
        }
      },
      {
        id: 'toggle-split',
        label: splitMode ? 'Thoát chia đôi màn hình' : 'Bật chia đôi 2 ứng dụng',
        description: 'Chạy song song 2 ứng dụng trên cùng cửa sổ',
        keywords: ['split', 'chia doi', 'song song'],
        icon: 'split',
        shortcut: 'Alt+S',
        run: handleToggleSplit
      },
      {
        id: 'toggle-focus',
        label: focusMode ? 'Thoát chế độ Tập trung' : 'Bật chế độ Tập trung (Zen)',
        description: 'Ẩn thanh điều hướng để mở rộng không gian ứng dụng',
        keywords: ['zen', 'focus', 'tap trung', 'toan man hinh'],
        icon: 'maximize',
        shortcut: 'Alt+F',
        run: handleToggleFocus
      },
      {
        id: 'toggle-lock',
        label: 'Khóa màn hình hiện tại',
        description: 'Bật Khóa đồng hành bảo vệ khi chia sẻ thiết bị',
        keywords: ['lock', 'khoa', 'pin'],
        icon: 'lock',
        shortcut: 'Alt+L',
        run: handleToggleLock
      },
      {
        id: 'mode-work',
        label: 'Không gian: Học & Làm việc',
        description: 'Ưu tiên tiện ích, dịch thuật và tài liệu lập trình',
        keywords: ['mode', 'khong gian', 'lam viec', 'hoc tap'],
        icon: 'layers',
        run: () => {
          updateSettings({ workspaceMode: 'work' });
          handleNavigateHome();
          addToast('Đã chuyển sang không gian Học & Làm việc.', 'info');
        }
      },
      {
        id: 'mode-family',
        label: 'Không gian: Gia đình & Sức khỏe',
        description: 'Ưu tiên giao tiếp AAC, thời tiết cho bé và nhận thức',
        keywords: ['mode', 'khong gian', 'gia dinh', 'suc khoe', 'tre em'],
        icon: 'guana',
        run: () => {
          updateSettings({ workspaceMode: 'family' });
          handleNavigateHome();
          addToast('Đã chuyển sang không gian Gia đình & Sức khỏe.', 'info');
        }
      },
      {
        id: 'open-storage',
        label: 'Mở Dung lượng, Offline & Sao lưu',
        description: 'Xuất/nhập tệp .vanhnahub.json và tải gói ngoại tuyến',
        keywords: ['sao luu', 'backup', 'dung luong', 'offline', 'storage'],
        icon: 'storage',
        run: () => handleOpenView('storage')
      },
      {
        id: 'open-settings',
        label: 'Mở Cài đặt hệ thống',
        description: 'Màu sắc, cỡ chữ, trợ năng, sắp xếp ứng dụng & PIN',
        keywords: ['cai dat', 'settings', 'pin', 'font'],
        icon: 'settings',
        run: () => handleOpenView('settings')
      },
      {
        id: 'open-install',
        label: 'Cài đặt đa thiết bị (APK / Desktop / PWA)',
        description: 'Kiểm tra bản phát hành mới và hướng dẫn cài đặt',
        keywords: ['apk', 'exe', 'dmg', 'install', 'cai dat'],
        icon: 'device',
        run: () => handleOpenView('install')
      }
    ],
    [
      splitMode,
      focusMode,
      updateSettings,
      addToast,
      handleToggleSplit,
      handleToggleFocus,
      handleToggleLock,
      handleNavigateHome,
      handleOpenView
    ]
  );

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
      onToggleFocus: () => {
        if (!locked) handleToggleFocus();
      },
      onToggleLock: () => {
        if (!locked) handleToggleLock();
      },
      onEscape: () => {
        if (searchOpen) setSearchOpen(false);
        else if (drawerOpen) setDrawerOpen(false);
        else if (focusMode) setFocusMode(false);
      }
    }),
    [locked, searchOpen, drawerOpen, focusMode, handleNavigateHome, handleOpenApp, handleToggleSplit, handleToggleFocus, handleToggleLock]
  );
  useHotkeys(hotkeys);

  const showWorkspace = splitMode || route.view === 'app';
  const hideChrome = locked || (showWorkspace && focusMode);
  const showDesktopSidebar = !hideChrome && !showWorkspace;

  const handleToggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('vanhnahub.sidebar-collapsed.v1', next ? '1' : '0');
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  return (
    <div className="app-shell">
      {!hideChrome && (
        <Topbar
          route={route}
          apps={orderedVisibleApps}
          resolvedTheme={resolvedTheme}
          splitMode={splitMode}
          focusMode={focusMode}
          onCycleTheme={handleCycleTheme}
          onOpenSearch={() => setSearchOpen(true)}
          onToggleSplit={handleToggleSplit}
          onToggleFocus={handleToggleFocus}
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
            apps={orderedVisibleApps}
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
              liveRevision={liveRevision}
              onUpdateDisplayName={(name) => {
                updateSettings({ displayName: name });
                addToast(name ? `Xin chào ${name}!` : 'Đã xóa tên cá nhân.', 'ok');
              }}
              onUpdateSettings={updateSettings}
              onOpenApp={handleOpenApp}
              onOpenStorage={() => handleOpenView('storage')}
              onOpenSearch={() => setSearchOpen(true)}
              onOpenInstall={() => handleOpenView('install')}
              onToggleSplit={handleToggleSplit}
              onClearActivity={() => {
                clearRecentActivity();
                setRecentActivity([]);
                addToast('Đã xóa lịch sử mở gần đây.', 'ok');
              }}
              onAppUpdated={(appId, appName, mode) => {
                setLiveRevision((r) => r + 1);
                handleReloadApp(appId);
                addToast(
                  mode === 'live-updated'
                    ? `Đang mở ${appName} ở bản trực tuyến mới nhất.`
                    : `Đã cập nhật gói Offline của ${appName}.`,
                  mode === 'live-updated' ? 'info' : 'ok'
                );
              }}
              onAppRevertedOffline={(appId, appName) => handleRevertOffline(appId, appName)}
            />
          )}

          {!showWorkspace && route.view === 'storage' && (
            <StorageBackupView
              settings={settings}
              storage={storage}
              online={pwa.online}
              swStatus={pwa.swStatus}
              precache={pwa.precache}
              onRefreshStorage={refreshStorage}
              onPrecacheOffline={pwa.precacheOfflineBundle}
              onBackupExported={(iso) => updateSettings({ lastBackupAt: iso })}
              onRestored={(restoredIds) => {
                setSettings(loadHubSettings());
                setReloadTokens((prev) => {
                  const next = { ...prev };
                  const ids = restoredIds.length > 0 ? restoredIds : INSTALLED_APPS.map((a) => a.id);
                  for (const id of ids) {
                    next[id] = (next[id] || 0) + 1;
                  }
                  return next;
                });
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
            focusMode={focusMode}
            locked={locked}
            liveRevision={liveRevision}
            settings={settings}
            onChangeSplitPair={handleChangeSplitPair}
            onReloadApp={handleReloadApp}
            onRevertOffline={(id) => handleRevertOffline(id)}
            onToggleFocus={handleToggleFocus}
            onCloseSplit={() => setSplitMode(false)}
            onGoHome={handleNavigateHome}
          />
        </main>
      </div>

      {!hideChrome && (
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
              apps={orderedVisibleApps}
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
        actions={paletteActions}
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

      <ToastContainer toasts={toasts} onDismiss={dismissToast} aboveLock={locked && showWorkspace} />
    </div>
  );
}

export default App;
