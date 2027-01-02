import { useEffect, useRef, useState } from 'react';
import { buildAppUrl, EcosystemApp, getAppById, INSTALLED_APPS } from '../config/apps.registry';
import { applyLivePreferencesToIframe } from '../services/bridge';
import { HubSettings } from '../services/storage';
import { getLiveOverride } from '../services/updates';
import { AppAvatar, Icon } from './Icons';

interface WorkspaceHostProps {
  visible: boolean;
  activeAppId: string | null;
  mountedAppIds: string[];
  appPaths: Record<string, string>;
  reloadTokens: Record<string, number>;
  splitMode: boolean;
  splitPair: [string, string];
  focusMode: boolean;
  locked: boolean;
  liveRevision: number;
  settings: HubSettings;
  onChangeSplitPair: (slot: 0 | 1, appId: string) => void;
  onReloadApp: (appId: string) => void;
  onRevertOffline: (appId: string) => void;
  onToggleFocus: () => void;
  onCloseSplit: () => void;
  onGoHome: () => void;
}

export function WorkspaceHost({
  visible,
  activeAppId,
  mountedAppIds,
  appPaths,
  reloadTokens,
  splitMode,
  splitPair,
  focusMode,
  locked,
  liveRevision,
  settings,
  onChangeSplitPair,
  onReloadApp,
  onRevertOffline,
  onToggleFocus,
  onCloseSplit,
  onGoHome
}: WorkspaceHostProps) {
  const [splitRatio, setSplitRatio] = useState(50);
  const [dragging, setDragging] = useState(false);
  const [mobileSplitSlot, setMobileSplitSlot] = useState<0 | 1>(0);
  const [isNarrow, setIsNarrow] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(max-width: 767px)').matches
      : false
  );
  const hostRef = useRef<HTMLDivElement>(null);
  const iframeRefs = useRef<Record<string, HTMLIFrameElement | null>>({});

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e: MediaQueryListEvent) => setIsNarrow(e.matches);
    setIsNarrow(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Đồng bộ theme/font/contrast trực tiếp tới mọi iframe đang mở mà không reload
  useEffect(() => {
    for (const app of INSTALLED_APPS) {
      const frame = iframeRefs.current[app.id];
      if (frame) {
        applyLivePreferencesToIframe(frame, app, settings);
      }
    }
  }, [settings]);

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: PointerEvent) => {
      if (!hostRef.current) return;
      const rect = hostRef.current.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setSplitRatio(Math.min(72, Math.max(28, pct)));
    };
    const onUp = () => setDragging(false);

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [dragging]);

  const isVisiblePane = (appId: string) => {
    if (splitMode) {
      if (isNarrow) return splitPair[mobileSplitSlot] === appId;
      return splitPair[0] === appId || splitPair[1] === appId;
    }
    return activeAppId === appId;
  };

  const injectEmbedStyle = (iframe: HTMLIFrameElement, app: EcosystemApp) => {
    try {
      const doc = iframe.contentDocument;
      if (!doc || !doc.head) return;
      const css = app.embed?.extraCss;
      if (css && !doc.getElementById('vanhnahub-embed-style')) {
        const style = doc.createElement('style');
        style.id = 'vanhnahub-embed-style';
        style.textContent = css;
        doc.head.appendChild(style);
      }
    } catch {
      // Bỏ qua an toàn khi iframe ở chế độ trực tuyến cross-origin
    }
    applyLivePreferencesToIframe(iframe, app, settings);
  };

  const hideChrome = locked || focusMode;
  const splitDesktop = splitMode && !isNarrow;

  const firstApp = getAppById(splitPair[0]);
  const secondApp = getAppById(splitPair[1]);

  return (
    <div
      ref={hostRef}
      className={`workspace-frames ${visible ? '' : 'hidden'} ${hideChrome ? '' : 'with-bottom-nav'} ${splitMode && isNarrow ? 'split-mobile-layout' : ''}`}
      aria-hidden={!visible}
    >
      {visible && focusMode && !locked && (
        <button
          type="button"
          className="focus-exit-fab"
          onClick={onToggleFocus}
          title="Thoát chế độ tập trung (Alt+F hoặc Esc)"
        >
          <Icon name="minimize" size={14} />
          <span>Thoát tập trung</span>
        </button>
      )}

      {splitMode && isNarrow && !hideChrome && (
        <div className="split-mobile-tabs" role="tablist" aria-label="Chuyển đổi khung chia đôi">
          <button
            type="button"
            role="tab"
            aria-selected={mobileSplitSlot === 0}
            className={`chip ${mobileSplitSlot === 0 ? 'active' : ''}`}
            style={{ flex: 1, justifyContent: 'center' }}
            onClick={() => setMobileSplitSlot(0)}
          >
            {firstApp?.shortName || 'Khung 1'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileSplitSlot === 1}
            className={`chip ${mobileSplitSlot === 1 ? 'active' : ''}`}
            style={{ flex: 1, justifyContent: 'center' }}
            onClick={() => setMobileSplitSlot(1)}
          >
            {secondApp?.shortName || 'Khung 2'}
          </button>
          <button
            type="button"
            className="icon-btn"
            style={{ width: 34, height: 34 }}
            aria-label="Thoát chia đôi"
            onClick={onCloseSplit}
          >
            <Icon name="close" size={16} />
          </button>
        </div>
      )}

      {INSTALLED_APPS.map((app) => {
        const isMounted = mountedAppIds.includes(app.id) || (splitMode && splitPair.includes(app.id));
        if (!isMounted) return null;

        const isPaneVisible = isVisiblePane(app.id);
        const token = reloadTokens[app.id] || 0;
        const liveOverride = getLiveOverride(app.id);
        const isLive = Boolean(liveOverride);
        const cacheBuster = liveOverride
          ? `${liveOverride.commit.slice(0, 7)}${token > 0 ? `-${token}` : ''}`
          : token > 0
            ? `r${token}`
            : undefined;
        const src = buildAppUrl(app, appPaths[app.id], isLive, cacheBuster);

        const splitSlot: 0 | 1 | -1 = splitMode
          ? splitPair[0] === app.id
            ? 0
            : splitPair[1] === app.id
              ? 1
              : -1
          : -1;

        const paneStyle: React.CSSProperties = splitDesktop
          ? {
              order: splitSlot === 0 ? 1 : 3,
              flex: `0 0 ${splitSlot === 0 ? `${splitRatio}%` : `calc(${100 - splitRatio}% - 10px)`}`
            }
          : { flex: '1 1 100%' };

        return (
          <section
            key={app.id}
            className={`pane ${isPaneVisible ? '' : 'hidden'}`}
            style={paneStyle}
            aria-label={`Không gian ${app.name}`}
          >
            {!hideChrome && (
              <div className="pane-bar">
                <div className="pane-bar-title">
                  <span
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 6,
                      overflow: 'hidden',
                      display: 'inline-flex',
                      flexShrink: 0
                    }}
                  >
                    <AppAvatar src={app.avatarUrl} alt="" fallbackIcon={app.icon} size={20} iconSize={14} />
                  </span>

                  {splitMode && splitSlot !== -1 ? (
                    <select
                      aria-label={`Chọn ứng dụng khung ${splitSlot === 0 ? 'trái' : 'phải'}`}
                      value={app.id}
                      onChange={(e) => onChangeSplitPair(splitSlot, e.target.value)}
                      style={{
                        border: '1px solid var(--border-subtle)',
                        background: 'var(--bg-surface)',
                        borderRadius: 8,
                        padding: '2px 8px',
                        fontSize: 'var(--text-xs)',
                        fontWeight: 600,
                        color: 'var(--text-primary)',
                        maxWidth: 165
                      }}
                    >
                      {INSTALLED_APPS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <>
                      <span className="pane-bar-name">{app.name}</span>
                      <span className="muted pane-bar-version" style={{ fontWeight: 400 }}>
                        {app.version}
                      </span>
                    </>
                  )}

                  {isLive && (
                    <button
                      type="button"
                      className="badge badge-info"
                      style={{ fontSize: '0.68rem', padding: '2px 8px', cursor: 'pointer' }}
                      title="Đang chạy bản trực tuyến — bấm để quay về bản Offline tích hợp"
                      onClick={() => onRevertOffline(app.id)}
                    >
                      <Icon name="globe" size={11} />
                      <span>Trực tuyến · Về Offline</span>
                    </button>
                  )}
                </div>

                <div className="pane-bar-actions">
                  <button
                    type="button"
                    className="icon-btn"
                    style={{ width: 30, height: 30 }}
                    title="Chế độ tập trung (Alt+F)"
                    aria-label={`Mở ${app.name} toàn màn hình`}
                    onClick={onToggleFocus}
                  >
                    <Icon name="maximize" size={14} />
                  </button>

                  <button
                    type="button"
                    className="icon-btn"
                    style={{ width: 30, height: 30 }}
                    title={`Tải lại ${app.name}`}
                    aria-label={`Tải lại ${app.name}`}
                    onClick={() => onReloadApp(app.id)}
                  >
                    <Icon name="refresh" size={14} />
                  </button>

                  <a
                    href={src}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="icon-btn"
                    style={{ width: 30, height: 30 }}
                    title={`Mở ${app.name} ở thẻ mới`}
                    aria-label={`Mở ${app.name} ở thẻ mới`}
                  >
                    <Icon name="external" size={14} />
                  </a>

                  {splitMode ? (
                    <button
                      type="button"
                      className="icon-btn"
                      style={{ width: 30, height: 30 }}
                      title="Thoát chia đôi màn hình"
                      aria-label="Thoát chia đôi màn hình"
                      onClick={onCloseSplit}
                    >
                      <Icon name="close" size={14} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-sm btn-surface"
                      style={{ minHeight: 28, padding: '0 10px', marginLeft: 4 }}
                      onClick={onGoHome}
                    >
                      Trang chủ
                    </button>
                  )}
                </div>
              </div>
            )}

            <iframe
              key={`${app.id}-${token}-${isLive ? 'live' : 'off'}-${liveRevision}`}
              ref={(el) => {
                iframeRefs.current[app.id] = el;
              }}
              src={src}
              title={app.name}
              className="pane-iframe"
              allow={app.allowPermissions}
              referrerPolicy="no-referrer"
              onLoad={(e) => injectEmbedStyle(e.currentTarget, app)}
              style={{ pointerEvents: dragging ? 'none' : 'auto' }}
            />
          </section>
        );
      })}

      {splitDesktop && (
        <div
          className={`split-resizer ${dragging ? 'dragging' : ''}`}
          style={{ order: 2 }}
          role="separator"
          tabIndex={0}
          aria-orientation="vertical"
          aria-label="Kéo hoặc dùng phím mũi tên để chỉnh tỷ lệ hai ứng dụng"
          aria-valuemin={28}
          aria-valuemax={72}
          aria-valuenow={Math.round(splitRatio)}
          onPointerDown={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') {
              e.preventDefault();
              setSplitRatio((r) => Math.max(28, r - 4));
            } else if (e.key === 'ArrowRight') {
              e.preventDefault();
              setSplitRatio((r) => Math.min(72, r + 4));
            }
          }}
        />
      )}
    </div>
  );
}
