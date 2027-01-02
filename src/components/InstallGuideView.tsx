import { useState } from 'react';
import { HUB_RELEASES_URL, HUB_VERSION } from '../config/apps.registry';
import { detectPlatform, OsKind } from '../services/platform';
import { formatBytes } from '../services/storage';
import { checkHubReleaseUpdate, HubReleaseCheckResult } from '../services/updates';
import { Icon } from './Icons';

interface InstallGuideViewProps {
  canInstallPwa: boolean;
  installed: boolean;
  onInstallPwa: () => Promise<void>;
}

interface OsGuide {
  id: OsKind;
  title: string;
  subtitle: string;
  steps: string[];
}

const OS_GUIDES: OsGuide[] = [
  {
    id: 'windows',
    title: 'Windows 10 / 11',
    subtitle: 'App Desktop Electron (.exe) hoặc PWA',
    steps: [
      'Cài tệp VanhnaHub-Setup.exe (Electron) — cố định cổng nội bộ giúp lưu dữ liệu bền vững vĩnh viễn.',
      'Hoặc mở bằng Edge/Chrome → bấm biểu tượng “Cài đặt ứng dụng” trên thanh địa chỉ.'
    ]
  },
  {
    id: 'macos',
    title: 'macOS (Apple Silicon & Intel)',
    subtitle: 'Electron (.dmg) hoặc Safari Add to Dock',
    steps: [
      'Tải bản .dmg từ GitHub Releases để chạy như ứng dụng gốc.',
      'Hoặc mở bằng Safari → Tệp (File) → Thêm vào Dock (Add to Dock).'
    ]
  },
  {
    id: 'linux',
    title: 'Linux (Ubuntu, Fedora, Arch...)',
    subtitle: 'Electron (.AppImage / .deb) hoặc PWA',
    steps: [
      'Cấp quyền chạy cho tệp .AppImage (chmod +x) hoặc cài gói .deb.',
      'Hoặc cài trực tiếp qua Chrome / Chromium / Edge.'
    ]
  },
  {
    id: 'android',
    title: 'Android & ChromeOS',
    subtitle: 'Capacitor (.apk) hoặc PWA',
    steps: [
      'Cài tệp .apk từ GitHub Releases (đủ quyền Camera/Mic/GPS cho mọi app con và vùng an toàn Android 15).',
      'Khuyến nghị sao lưu .vanhnahub.json trước khi cài đè phiên bản APK lớn. Hoặc cài qua Chrome PWA để tự cập nhật.'
    ]
  },
  {
    id: 'ios',
    title: 'iPhone / iPad (iOS / iPadOS)',
    subtitle: 'Safari PWA (Hỗ trợ vùng an toàn Notch)',
    steps: [
      'Mở Vanhna Hub bằng trình duyệt Safari.',
      'Chạm nút Chia sẻ → chọn “Thêm vào Màn hình chính”.'
    ]
  },
  {
    id: 'harmonyos',
    title: 'HarmonyOS (Huawei)',
    subtitle: 'PWA trình duyệt hoặc tệp .apk',
    steps: [
      'Thêm ra màn hình chính trực tiếp từ trình duyệt Huawei.',
      'Hoặc cài tệp .apk trên phiên bản hỗ trợ ứng dụng Android.'
    ]
  }
];

export function InstallGuideView({ canInstallPwa, installed, onInstallPwa }: InstallGuideViewProps) {
  const platform = detectPlatform();
  const [checking, setChecking] = useState(false);
  const [release, setRelease] = useState<HubReleaseCheckResult | null>(null);

  const handleCheckRelease = async () => {
    setChecking(true);
    try {
      setRelease(await checkHubReleaseUpdate());
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="page-scroll">
      <div className="page-container">
        <header className="hero-header">
          <div>
            <h1 className="hero-title">Cài đặt trên mọi thiết bị</h1>
            <p className="hero-subtitle">
              Đang chạy <strong>Vanhna Hub v{HUB_VERSION}</strong> trên <strong>{platform.osLabel}</strong>
              {platform.runtime !== 'web' ? ` (${platform.runtime.toUpperCase()})` : ''}.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            {canInstallPwa && !installed && (
              <button type="button" className="btn btn-primary" onClick={() => void onInstallPwa()}>
                <Icon name="download" size={17} />
                <span>Cài ngay lên máy này</span>
              </button>
            )}
            {installed && <span className="badge badge-ok">Đã cài đặt</span>}
            <button
              type="button"
              className="btn btn-surface btn-sm"
              disabled={checking}
              onClick={() => void handleCheckRelease()}
            >
              <Icon name="refresh" size={15} />
              <span>{checking ? 'Đang kiểm tra...' : 'Kiểm tra bản phát hành'}</span>
            </button>
          </div>
        </header>

        {/* Live GitHub Release Asset List (on demand) */}
        {release && (
          <section className="card">
            <div className="section-header">
              <div>
                <h2 className="section-title">
                  {release.status === 'update-available'
                    ? `Có bản mới: v${release.latestVersion}`
                    : release.status === 'up-to-date'
                      ? `Bạn đang dùng bản mới nhất (v${HUB_VERSION})`
                      : 'Chưa thể kiểm tra bản phát hành'}
                </h2>
                {release.errorMessage && <p className="section-hint">{release.errorMessage}</p>}
              </div>
              <a
                href={release.releaseUrl || HUB_RELEASES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-surface btn-sm"
              >
                <span>Trang GitHub Releases</span>
                <Icon name="external" size={14} />
              </a>
            </div>
            {release.assets.length > 0 && (
              <div className="app-storage-list" style={{ marginTop: 4 }}>
                {release.assets.map((asset) => (
                  <a
                    key={asset.name}
                    href={asset.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="app-storage-item"
                    style={{ color: 'var(--text-primary)', textDecoration: 'none' }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                      <Icon name="download" size={15} />
                      <span style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {asset.name}
                      </span>
                    </span>
                    <span className="muted tabular-nums">
                      {asset.sizeBytes > 0 ? formatBytes(asset.sizeBytes) : 'Tải'}
                    </span>
                  </a>
                ))}
              </div>
            )}
          </section>
        )}

        <section className="install-os-grid" aria-label="Hướng dẫn cài đặt theo hệ điều hành">
          {OS_GUIDES.map((guide) => {
            const isCurrent = guide.id === platform.os;
            return (
              <article key={guide.id} className={`os-card ${isCurrent ? 'current' : ''}`}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <h2 style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>{guide.title}</h2>
                  {isCurrent && <span className="badge badge-ok">Thiết bị này</span>}
                </div>
                <p className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                  {guide.subtitle}
                </p>
                <ol className="step-list">
                  {guide.steps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
              </article>
            );
          })}
        </section>

        <section className="card">
          <h2 className="section-title" style={{ marginBottom: 8 }}>
            Cập nhật APK Android & Đóng gói từ mã nguồn
          </h2>
          <p className="section-hint">
            CI tự động tăng <code>versionCode</code> theo semver (<code>v1.0.3 → 10003</code>) và hỗ trợ ký release bằng GitHub Secrets (<code>ANDROID_KEYSTORE_BASE64</code>) để cài đè bản mới không mất dữ liệu. Desktop workflow tự đính kèm <code>.exe</code>, <code>.dmg</code>, <code>.AppImage</code>, <code>.deb</code> vào GitHub Release khi đẩy tag <code>v*</code>.
          </p>
          <div
            style={{
              marginTop: 14,
              padding: 14,
              borderRadius: 'var(--radius-sm)',
              background: 'var(--bg-canvas)',
              border: '1px solid var(--border-subtle)',
              fontFamily: 'var(--font-mono)',
              fontSize: 'var(--text-xs)',
              color: 'var(--text-primary)',
              overflowX: 'auto'
            }}
          >
            npm run electron:build:win &nbsp;# Windows (.exe)<br />
            npm run electron:build:mac &nbsp;# macOS (.dmg)<br />
            npm run electron:build:linux # Linux (.AppImage / .deb)<br />
            npm run mobile:sync &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;# Đồng bộ Android / iOS Capacitor
          </div>
        </section>
      </div>
    </div>
  );
}
