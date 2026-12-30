import { useEffect, useRef, useState } from 'react';
import { buildAppUrl, INSTALLED_APPS } from '../config/apps.registry';
import { isUsingLiveApp } from '../services/updates';
import { AppAvatar, Icon } from './Icons';

interface WorkspaceHostProps {
  visible: boolean;
  activeAppId: string | null;
  mountedAppIds: string[];
  appPaths: Record<string, string>;
  reloadTokens: Record<string, number>;
  splitMode: boolean;
  locked: boolean;
  onReloadApp: (appId: string) => void;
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
  locked,
  onReloadApp,
  onCloseSplit,
  onGoHome
}: WorkspaceHostProps) {
  const [splitRatio, setSplitRatio] = useState(50);
  const [dragging, setDragging] = useState(false);
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: PointerEvent) => {
      if (!hostRef.current) return;
      const rect = hostRef.current.getBoundingClientRect();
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

  const shouldShowPane = (appId: string) => {
    if (splitMode) return true;
    return activeAppId === appId;
  };

  return (
    <div
      ref={hostRef}
      className={`workspace-frames ${visible ? '' : 'hidden'} ${locked ? '' : 'with-bottom-nav'}`}
      aria-hidden={!visible}
    >
      {INSTALLED_APPS.map((app, index) => {
        const isMounted = mountedAppIds.includes(app.id) || splitMode;
        if (!isMounted) return null;

        const isPaneVisible = shouldShowPane(app.id);
        const token = reloadTokens[app.id] || 0;
        const src = buildAppUrl(app, appPaths[app.id], isUsingLiveApp(app.id));
        const paneStyle: React.CSSProperties = splitMode
          ? { flex: `0 0 ${index === 0 ? `${splitRatio}%` : `calc(${100 - splitRatio}% - 8px)`}` }
          : { flex: '1 1 100%' };

        return (
          <div key={app.id} style={{ display: isPaneVisible ? 'contents' : 'none' }}>
            {splitMode && index === 1 && (
              <div
                className={`split-resizer ${dragging ? 'dragging' : ''}`}
                role="separator"
                aria-orientation="vertical"
                aria-label="Kéo để chỉnh tỷ lệ hai ứng dụng"
                onPointerDown={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
              />
            )}

            <section
              className={`pane ${isPaneVisible ? '' : 'hidden'}`}
              style={paneStyle}
              aria-label={`Không gian ${app.name}`}
            >
              {!locked && (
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
                    <span className="pane-bar-name">{app.name}</span>
                    <span className="muted pane-bar-version" style={{ fontWeight: 400 }}>
                      {app.version}
                    </span>
                  </div>

                  <div className="pane-bar-actions">
                    <button
                      type="button"
                      className="icon-btn"
                      style={{ width: 32, height: 32 }}
                      title={`Tải lại ${app.name}`}
                      aria-label={`Tải lại ${app.name}`}
                      onClick={() => onReloadApp(app.id)}
                    >
                      <Icon name="refresh" size={15} />
                    </button>

                    <a
                      href={src}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="icon-btn"
                      style={{ width: 32, height: 32 }}
                      title={`Mở ${app.name} ở thẻ mới`}
                      aria-label={`Mở ${app.name} ở thẻ mới`}
                    >
                      <Icon name="external" size={15} />
                    </a>

                    {splitMode ? (
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ width: 32, height: 32 }}
                        title="Thoát chia đôi màn hình"
                        aria-label="Thoát chia đôi màn hình"
                        onClick={onCloseSplit}
                      >
                        <Icon name="close" size={15} />
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-sm btn-surface"
                        style={{ minHeight: 28, padding: '0 10px', marginLeft: 4 }}
                        onClick={onGoHome}
                      >
                        Về Trang chủ
                      </button>
                    )}
                  </div>
                </div>
              )}

              <iframe
                key={`${app.id}-${token}`}
                src={src}
                title={app.name}
                className="pane-iframe"
                allow={app.allowPermissions}
                referrerPolicy="no-referrer"
                onLoad={(e) => {
                  // Tinh chỉnh gọn không xâm lấn khi app con chạy nhúng trong Hub:
                  // ẩn thanh bottom-nav trùng của CleanBox (cả Mobile lẫn Split View)
                  if (app.id !== 'cleanbox') return;
                  try {
                    const doc = e.currentTarget.contentDocument;
                    if (!doc || doc.getElementById('vanhnahub-embed-style')) return;
                    const style = doc.createElement('style');
                    style.id = 'vanhnahub-embed-style';
                    style.textContent = [
                      '.mobile-bottom-nav { display: none !important; }',
                      '.main-area { padding-bottom: 24px !important; }'
                    ].join('\n');
                    doc.head.appendChild(style);
                  } catch {
                    // Bỏ qua an toàn nếu trình duyệt hạn chế truy cập frame
                  }
                }}
                style={{ pointerEvents: dragging ? 'none' : 'auto' }}
              />
            </section>
          </div>
        );
      })}
    </div>
  );
}
