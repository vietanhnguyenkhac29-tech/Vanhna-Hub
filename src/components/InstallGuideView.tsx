import { detectPlatform, OsKind } from '../services/platform';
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
      'Cài đặt tệp VanhnaHub-Setup.exe (Electron) để có cửa sổ riêng và quyền Camera/Mic ổn định.',
      'Hoặc mở bằng Edge/Chrome → bấm biểu tượng “Cài đặt ứng dụng” trên thanh địa chỉ.'
    ]
  },
  {
    id: 'macos',
    title: 'macOS (Apple Silicon & Intel)',
    subtitle: 'Electron (.dmg) hoặc Safari Add to Dock',
    steps: [
      'Tải bản .dmg từ GitHub Actions Release để dùng như ứng dụng gốc.',
      'Hoặc mở bằng Safari → chọn Tệp (File) → Thêm vào Dock (Add to Dock).'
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
      'Cài tệp .apk từ bản phát hành Android (hỗ trợ đầy đủ vùng an toàn Android 15).',
      'Hoặc mở bằng Chrome / Samsung Internet → Cài đặt ứng dụng.'
    ]
  },
  {
    id: 'ios',
    title: 'iPhone / iPad (iOS / iPadOS)',
    subtitle: 'Safari PWA (Chạy Offline 100%)',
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

  return (
    <div className="page-scroll">
      <div className="page-container">
        <header className="hero-header">
          <div>
            <h1 className="hero-title">Cài đặt trên mọi thiết bị</h1>
            <p className="hero-subtitle">
              Thiết bị hiện tại được nhận diện là <strong>{platform.osLabel}</strong>
              {platform.runtime !== 'web' ? ` (đang chạy dạng ${platform.runtime.toUpperCase()})` : ''}.
            </p>
          </div>

          {canInstallPwa && !installed && (
            <button type="button" className="btn btn-primary" onClick={() => void onInstallPwa()}>
              <Icon name="download" size={17} />
              <span>Cài ngay lên máy này</span>
            </button>
          )}
          {installed && <span className="badge badge-ok">Đã cài đặt</span>}
        </header>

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
            Đóng gói ứng dụng gốc từ mã nguồn
          </h2>
          <p className="section-hint">
            Dự án đã cấu hình sẵn <strong>Electron</strong> (Windows / macOS / Linux), <strong>Capacitor</strong> (Android / iOS) và <strong>GitHub Actions</strong> tự động build khi đẩy tag phát hành.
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
