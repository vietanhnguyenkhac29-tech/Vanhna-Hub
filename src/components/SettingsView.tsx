import { useState } from 'react';
import { generateSalt, hashPin, isValidPinFormat } from '../services/lock';
import {
  DensityChoice,
  FontScaleChoice,
  HubSettings,
  ThemeChoice
} from '../services/storage';
import { Icon } from './Icons';

interface SettingsViewProps {
  settings: HubSettings;
  onUpdateSettings: (partial: Partial<HubSettings>) => void;
  onToast: (msg: string, tone?: 'info' | 'ok' | 'warn' | 'error') => void;
}

const THEME_OPTIONS: Array<{
  id: ThemeChoice;
  label: string;
  desc: string;
  bg: string;
  dots: string[];
}> = [
  {
    id: 'linen',
    label: 'Sáng Ấm',
    desc: 'Kem giấy dịu mắt (Mặc định)',
    bg: '#f6f4ef',
    dots: ['#2f6f62', '#2b6887', '#a87228']
  },
  {
    id: 'sepia',
    label: 'Giấy Sepia',
    desc: 'Ấm nhẹ khi đọc lâu',
    bg: '#f2ead8',
    dots: ['#2f695b', '#5a5042', '#b07a2f']
  },
  {
    id: 'dusk',
    label: 'Hoàng Hôn Dịu',
    desc: 'Tối mềm, không đen tuyền',
    bg: '#232a27',
    dots: ['#72baa9', '#78b5d3', '#dfb16c']
  }
];

export function SettingsView({ settings, onUpdateSettings, onToast }: SettingsViewProps) {
  const [nameDraft, setNameDraft] = useState(settings.displayName);
  const [pinDraft, setPinDraft] = useState('');
  const [savingPin, setSavingPin] = useState(false);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings({ displayName: nameDraft.trim() });
    onToast('Đã lưu tên hiển thị cá nhân.', 'ok');
  };

  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidPinFormat(pinDraft)) {
      onToast('Mã PIN cần từ 4 đến 6 chữ số.', 'warn');
      return;
    }
    setSavingPin(true);
    try {
      const salt = generateSalt();
      const hash = await hashPin(pinDraft, salt);
      onUpdateSettings({ lockPinHash: hash, lockPinSalt: salt });
      setPinDraft('');
      onToast('Đã bật mã PIN cho Khóa đồng hành.', 'ok');
    } catch {
      onToast('Trình duyệt không hỗ trợ tạo mã PIN an toàn.', 'error');
    } finally {
      setSavingPin(false);
    }
  };

  return (
    <div className="page-scroll">
      <div className="page-container">
        <header className="hero-header">
          <div>
            <h1 className="hero-title">Cài đặt Vanhna Hub</h1>
            <p className="hero-subtitle">
              Điều chỉnh màu sắc dịu mắt, nhịp chữ thoáng đãng và khóa bảo vệ — mọi tùy chỉnh đều lưu cục bộ trên máy bạn.
            </p>
          </div>
        </header>

        <div className="settings-grid">
          {/* Theme & Visual Comfort */}
          <section className="card">
            <h2 className="section-title">Ánh sáng & Dịu mắt</h2>
            <p className="section-hint" style={{ marginTop: 4 }}>
              Chọn bảng màu dễ chịu khi nhìn lâu. Bạn cũng có thể chọn tự động theo thiết bị.
            </p>

            <div className="theme-swatch-row">
              {THEME_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`theme-swatch ${settings.theme === opt.id ? 'active' : ''}`}
                  aria-pressed={settings.theme === opt.id}
                  onClick={() => onUpdateSettings({ theme: opt.id })}
                >
                  <span className="swatch-preview" style={{ background: opt.bg }}>
                    {opt.dots.map((c) => (
                      <span key={c} className="swatch-dot" style={{ background: c }} />
                    ))}
                  </span>
                  <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                    <span style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {opt.label}
                    </span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{opt.desc}</span>
                  </span>
                </button>
              ))}
            </div>

            <div className="setting-row" style={{ marginTop: 10 }}>
              <div>
                <div className="setting-label">Tự đổi theo hệ điều hành</div>
                <div className="setting-desc">Dùng Sáng Ấm ban ngày và Hoàng Hôn Dịu ban đêm</div>
              </div>
              <button
                type="button"
                className={`btn btn-sm ${settings.theme === 'auto' ? 'btn-primary' : 'btn-surface'}`}
                aria-pressed={settings.theme === 'auto'}
                onClick={() => onUpdateSettings({ theme: settings.theme === 'auto' ? 'linen' : 'auto' })}
              >
                {settings.theme === 'auto' ? 'Đang bật' : 'Bật tự động'}
              </button>
            </div>
          </section>

          {/* Typography & Spacing */}
          <section className="card">
            <h2 className="section-title" style={{ marginBottom: 8 }}>
              Chữ viết & Bố cục
            </h2>

            <div className="setting-row">
              <div>
                <div className="setting-label">Cỡ chữ hiển thị</div>
                <div className="setting-desc">Giữ chữ thoáng, dễ đọc trên mọi màn hình</div>
              </div>
              <div className="segmented" role="group" aria-label="Cỡ chữ">
                {(
                  [
                    ['normal', 'Vừa'],
                    ['large', 'Lớn'],
                    ['xlarge', 'Rất lớn']
                  ] as Array<[FontScaleChoice, string]>
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    className={settings.fontScale === val ? 'active' : ''}
                    aria-pressed={settings.fontScale === val}
                    onClick={() => onUpdateSettings({ fontScale: val })}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="setting-row">
              <div>
                <div className="setting-label">Độ thoáng thẻ</div>
                <div className="setting-desc">Mặc định Thoáng để không bị chật chội</div>
              </div>
              <div className="segmented" role="group" aria-label="Độ thoáng">
                {(
                  [
                    ['airy', 'Thoáng'],
                    ['cozy', 'Vừa']
                  ] as Array<[DensityChoice, string]>
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    className={settings.density === val ? 'active' : ''}
                    aria-pressed={settings.density === val}
                    onClick={() => onUpdateSettings({ density: val })}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="setting-row">
              <div>
                <div className="setting-label">Giảm chuyển động</div>
                <div className="setting-desc">Phù hợp khi nhạy cảm với hiệu ứng</div>
              </div>
              <button
                type="button"
                className={`btn btn-sm ${settings.reduceMotion ? 'btn-primary' : 'btn-surface'}`}
                aria-pressed={settings.reduceMotion}
                onClick={() => onUpdateSettings({ reduceMotion: !settings.reduceMotion })}
              >
                {settings.reduceMotion ? 'Đang bật' : 'Đang tắt'}
              </button>
            </div>

            <div className="setting-row">
              <div>
                <div className="setting-label">Đồng bộ sang ứng dụng con</div>
                <div className="setting-desc">Tự áp dụng theme sang CleanBox & cỡ chữ sang VANHMICO</div>
              </div>
              <button
                type="button"
                className={`btn btn-sm ${settings.syncThemeToApps ? 'btn-primary' : 'btn-surface'}`}
                aria-pressed={settings.syncThemeToApps}
                onClick={() => onUpdateSettings({ syncThemeToApps: !settings.syncThemeToApps })}
              >
                {settings.syncThemeToApps ? 'Đang bật' : 'Đang tắt'}
              </button>
            </div>
          </section>

          {/* Personal Greeting */}
          <section className="card">
            <h2 className="section-title">Lời chào cá nhân</h2>
            <p className="section-hint" style={{ marginTop: 4 }}>
              Tên bạn đặt chỉ lưu cục bộ trên thiết bị này để hiển thị lời chào trên Trang chủ.
            </p>
            <form
              onSubmit={handleSaveName}
              style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}
            >
              <input
                type="text"
                className="text-input"
                style={{ flex: 1 }}
                value={nameDraft}
                maxLength={48}
                placeholder="Ví dụ: Việt Anh"
                onChange={(e) => setNameDraft(e.target.value)}
              />
              <button type="submit" className="btn btn-primary btn-sm">
                <Icon name="check" size={16} />
                <span>Lưu tên</span>
              </button>
            </form>
          </section>

          {/* Companion Lock */}
          <section className="card">
            <h2 className="section-title">Khóa đồng hành</h2>
            <p className="section-hint" style={{ marginTop: 4 }}>
              Giữ nút khóa ở góc phải 3 giây để thoát khỏi chế độ khóa. Bạn có thể đặt thêm PIN 4–6 số (chỉ lưu bản băm SHA-256).
            </p>

            <form
              onSubmit={(e) => void handleSavePin(e)}
              style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}
            >
              <input
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                className="text-input"
                style={{ flex: 1 }}
                value={pinDraft}
                placeholder={settings.lockPinHash ? 'Đổi PIN mới (4–6 số)' : 'Đặt PIN tùy chọn (4–6 số)'}
                onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, ''))}
              />
              <button type="submit" className="btn btn-primary btn-sm" disabled={savingPin}>
                {settings.lockPinHash ? 'Đổi PIN' : 'Bật PIN'}
              </button>
              {settings.lockPinHash && (
                <button
                  type="button"
                  className="btn btn-danger-soft btn-sm"
                  onClick={() => {
                    onUpdateSettings({ lockPinHash: null, lockPinSalt: null });
                    onToast('Đã gỡ mã PIN (dùng giữ 3 giây để mở khóa).', 'ok');
                  }}
                >
                  Gỡ PIN
                </button>
              )}
            </form>
          </section>
        </div>

        <section className="card">
          <h2 className="section-title" style={{ marginBottom: 10 }}>
            Phím tắt nhanh (Desktop)
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
            {[
              ['Ctrl + K', 'Tìm ứng dụng & 27 công cụ'],
              ['Alt + 0', 'Về Trang chủ'],
              ['Alt + 1', 'Mở VANHMICO'],
              ['Alt + 2', 'Mở CleanBox'],
              ['Alt + S', 'Bật/tắt Chia đôi màn hình'],
              ['Alt + L', 'Bật Khóa đồng hành']
            ].map(([k, desc]) => (
              <div
                key={k}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-subtle)',
                  fontSize: 'var(--text-xs)'
                }}
              >
                <span className="secondary">{desc}</span>
                <span className="kbd">{k}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
