import { useEffect, useRef, useState } from 'react';
import { buildAppUrl, INSTALLED_APPS } from '../config/apps.registry';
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
  locked: boolean;
  onChangeSplitPair: (slot: 0 | 1, appId: string) => void;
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
  splitPair,
  locked,
  onChangeSplitPair,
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

  const isVisiblePane = (appId: string) => {
    if (splitMode) return splitPair[0] === appId || splitPair[1] === appId;
    return activeAppId === appId;
  };

  return (
    <div
      ref={hostRef}
      className={`workspace-frames ${visible ? '' : 'hidden'} ${locked ? '' : 'with-bottom-nav'}`}
      aria-hidden={!visible}
    >
      {INSTALLED_APPS.map((app) => {
        const isMounted = mountedAppIds.includes(app.id) || (splitMode && splitPair.includes(app.id));
        if (!isMounted) return null;

        const isPaneVisible = isVisiblePane(app.id);
        const token = reloadTokens[app.id] || 0;
        const liveOverride = getLiveOverride(app.id);
        const cacheBuster = liveOverride
          ? `${liveOverride.commit.slice(0, 7)}${token > 0 ? `-${token}` : ''}`
          : token > 0
            ? `r${token}`
            : undefined;
        const src = buildAppUrl(app, appPaths[app.id], Boolean(liveOverride), cacheBuster);
        const displayVersion = liveOverride?.version
          ? `${liveOverride.version} · Trực tuyến`
          : liveOverride
            ? 'Bản mới nhất · Trực tuyến'
            : app.version;

        const splitSlot: 0 | 1 | -1 = splitMode
          ? splitPair[0] === app.id
            ? 0
            : splitPair[1] === app.id
              ? 1
              : -1
          : -1;

        const paneStyle: React.CSSProperties = splitMode
          ? {
              order: splitSlot === 0 ? 1 : 3,
              flex: `0 0 ${splitSlot === 0 ? `${splitRatio}%` : `calc(${100 - splitRatio}% - 8px)`}`
            }
          : { flex: '1 1 100%' };

        return (
          <section
            key={app.id}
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
                        maxWidth: 180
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
                        {displayVersion}
                      </span>
                    </>
                  )}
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
                // Tinh chỉnh gọn không xâm lấn khi chạy nhúng trong Hub
                try {
                  const doc = e.currentTarget.contentDocument;
                  if (!doc || doc.getElementById('vanhnahub-embed-style')) return;
                  let css = '';
                  if (app.id === 'cleanbox') {
                    css = [
                      '.mobile-bottom-nav { display: none !important; }',
                      '.main-area { padding-bottom: 24px !important; }'
                    ].join('\n');
                  } else if (app.id === 'yibohuy') {
                    css = [
                      'html body #pwa-banner, html body .pwa-banner { display: none !important; }',
                      '@media (max-width: 768px) {',
                      '  html body nav.bottom-nav#bottom-nav, html body .bottom-nav {',
                      '    position: sticky !important;',
                      '    top: 0 !important;',
                      '    bottom: auto !important;',
                      '    left: 0 !important;',
                      '    right: 0 !important;',
                      '    width: 100% !important;',
                      '    border-top: 0 !important;',
                      '    border-bottom: 2px solid rgba(255,217,61,0.45) !important;',
                      '    padding: 0.25rem 0.5rem !important;',
                      '    box-shadow: 0 2px 10px rgba(0,0,0,0.06) !important;',
                      '    z-index: 120 !important;',
                      '  }',
                      '  html body .bottom-nav-item { flex-direction: row !important; min-height: 40px !important; gap: 6px !important; }',
                      '  html body .bottom-nav-icon { font-size: 1.05rem !important; }',
                      '  html body .bottom-nav-label { font-size: 0.82rem !important; }',
                      '  html body { padding-bottom: 18px !important; }',
                      '}'
                    ].join('\n');
                  }
                  if (!css) return;
                  const style = doc.createElement('style');
                  style.id = 'vanhnahub-embed-style';
                  style.textContent = css;
                  doc.head.appendChild(style);
                } catch {
                  // Bỏ qua an toàn nếu trình duyệt hạn chế truy cập frame
                }
              }}
              style={{ pointerEvents: dragging ? 'none' : 'auto' }}
            />
          </section>
        );
      })}

      {splitMode && (
        <div
          className={`split-resizer ${dragging ? 'dragging' : ''}`}
          style={{ order: 2 }}
          role="separator"
          aria-orientation="vertical"
          aria-label="Kéo để chỉnh tỷ lệ hai ứng dụng"
          onPointerDown={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
        />
      )}
    </div>
  );
}
