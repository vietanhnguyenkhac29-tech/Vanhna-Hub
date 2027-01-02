import { useState } from 'react';
import { getOrderedApps, INSTALLED_APPS } from '../config/apps.registry';
import { generateSalt, hashPin, isValidPinFormat, verifyPin } from '../services/lock';
import {
  DensityChoice,
  FontScaleChoice,
  HubSettings,
  ThemeChoice
} from '../services/storage';
import { AppAvatar, Icon } from './Icons';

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
    desc: 'Kem giấy dịu mắt',
    bg: '#f5f2eb',
    dots: ['#246458', '#22668d', '#b0423e']
  },
  {
    id: 'sepia',
    label: 'Giấy Sepia',
    desc: 'Ấm nhẹ khi đọc lâu',
    bg: '#f1e8d4',
    dots: ['#2a5e4f', '#9e6514', '#5d4a7a']
  },
  {
    id: 'mist',
    label: 'Sương Xanh',
    desc: 'Sáng thanh hiện đại',
    bg: '#eef3f5',
    dots: ['#265c78', '#4f5b99', '#1f7061']
  },
  {
    id: 'dusk',
    label: 'Hoàng Hôn Dịu',
    desc: 'Tối mềm tách lớp',
    bg: '#1c2321',
    dots: ['#7bc9b7', '#9aa8e8', '#ea928c']
  }
];

export function SettingsView({ settings, onUpdateSettings, onToast }: SettingsViewProps) {
  const [nameDraft, setNameDraft] = useState(settings.displayName);
  const [currentPin, setCurrentPin] = useState('');
  const [pinDraft, setPinDraft] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [savingPin, setSavingPin] = useState(false);

  const hasPin = Boolean(settings.lockPinHash && settings.lockPinSalt);
  const orderedApps = getOrderedApps(settings.appOrder);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings({ displayName: nameDraft.trim() });
    onToast('Đã lưu tên hiển thị cá nhân.', 'ok');
  };

  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (hasPin && settings.lockPinHash && settings.lockPinSalt) {
      const okOld = await verifyPin(currentPin, settings.lockPinSalt, settings.lockPinHash);
      if (!okOld) {
        onToast('Mã PIN hiện tại không đúng.', 'error');
        return;
      }
    }
    if (!isValidPinFormat(pinDraft)) {
      onToast('Mã PIN mới cần từ 4 đến 6 chữ số.', 'warn');
      return;
    }
    if (pinDraft !== pinConfirm) {
      onToast('Xác nhận mã PIN chưa khớp.', 'warn');
      return;
    }
    setSavingPin(true);
    try {
      const salt = generateSalt();
      const hash = await hashPin(pinDraft, salt);
      onUpdateSettings({ lockPinHash: hash, lockPinSalt: salt });
      setCurrentPin('');
      setPinDraft('');
      setPinConfirm('');
      onToast(hasPin ? 'Đã cập nhật mã PIN mới.' : 'Đã bật mã PIN cho Khóa đồng hành.', 'ok');
    } catch {
      onToast('Trình duyệt không hỗ trợ tạo mã PIN an toàn.', 'error');
    } finally {
      setSavingPin(false);
    }
  };

  const handleRemovePin = async () => {
    if (!hasPin || !settings.lockPinHash || !settings.lockPinSalt) return;
    if (!currentPin) {
      onToast('Vui lòng nhập mã PIN hiện tại để gỡ PIN.', 'warn');
      return;
    }
    const okOld = await verifyPin(currentPin, settings.lockPinSalt, settings.lockPinHash);
    if (!okOld) {
      onToast('Mã PIN hiện tại không đúng.', 'error');
      return;
    }
    onUpdateSettings({ lockPinHash: null, lockPinSalt: null });
    setCurrentPin('');
    setPinDraft('');
    setPinConfirm('');
    onToast('Đã gỡ mã PIN (dùng giữ 3 giây để mở khóa).', 'ok');
  };

  const moveApp = (idx: number, delta: -1 | 1) => {
    const ids = orderedApps.map((a) => a.id);
    const target = idx + delta;
    if (target < 0 || target >= ids.length) return;
    [ids[idx], ids[target]] = [ids[target], ids[idx]];
    onUpdateSettings({ appOrder: ids });
  };

  const toggleAppVisibility = (appId: string) => {
    const hidden = new Set(settings.hiddenAppIds);
    if (hidden.has(appId)) {
      hidden.delete(appId);
    } else {
      if (INSTALLED_APPS.length - hidden.size <= 1) {
        onToast('Cần giữ hiển thị ít nhất 1 ứng dụng.', 'warn');
        return;
      }
      hidden.add(appId);
    }
    onUpdateSettings({ hiddenAppIds: Array.from(hidden) });
  };

  return (
    <div className="page-scroll">
      <div className="page-container">
        <header className="hero-header">
          <div>
            <h1 className="hero-title">Cài đặt Vanhna Hub</h1>
            <p className="hero-subtitle">
              Điều chỉnh 4 bảng màu dịu mắt, trợ năng, sắp xếp {INSTALLED_APPS.length} ứng dụng và Khóa đồng hành — mọi tùy chỉnh lưu cục bộ trên máy bạn.
            </p>
          </div>
        </header>

        {/* Theme & Visual Comfort */}
        <section className="card">
          <h2 className="section-title">Ánh sáng & Phối màu</h2>
          <p className="section-hint" style={{ marginTop: 4 }}>
            4 bảng màu đạt chuẩn tương phản dịu mắt (không trắng chói, không đen kịt).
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

        <div className="settings-grid">
          {/* Typography & Accessibility */}
          <section className="card">
            <h2 className="section-title" style={{ marginBottom: 8 }}>
              Chữ viết & Trợ năng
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
                <div className="setting-label">Tương phản cao</div>
                <div className="setting-desc">Tăng độ nét viền và chữ cho người nhạy cảm ánh sáng</div>
              </div>
              <button
                type="button"
                className={`btn btn-sm ${settings.highContrast ? 'btn-primary' : 'btn-surface'}`}
                aria-pressed={settings.highContrast}
                onClick={() => onUpdateSettings({ highContrast: !settings.highContrast })}
              >
                {settings.highContrast ? 'Đang bật' : 'Đang tắt'}
              </button>
            </div>

            <div className="setting-row">
              <div>
                <div className="setting-label">Giảm chuyển động</div>
                <div className="setting-desc">Phù hợp khi không muốn hiệu ứng động</div>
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
                <div className="setting-desc">Áp dụng theme, cỡ chữ và giảm chuyển động tới tất cả ứng dụng tương thích</div>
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

          {/* App Order & Visibility */}
          <section className="card">
            <div className="section-header" style={{ marginBottom: 10 }}>
              <div>
                <h2 className="section-title">Sắp xếp ứng dụng</h2>
                <p className="section-hint">Thứ tự áp dụng cho Trang chủ, Sidebar & Switcher</p>
              </div>
              <button
                type="button"
                className="chip"
                onClick={() =>
                  onUpdateSettings({
                    appOrder: INSTALLED_APPS.map((a) => a.id),
                    hiddenAppIds: []
                  })
                }
              >
                Mặc định
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {orderedApps.map((app, idx) => {
                const isHidden = settings.hiddenAppIds.includes(app.id);
                return (
                  <div key={app.id} className="reorder-row" style={{ opacity: isHidden ? 0.6 : 1 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                      <span
                        className="nav-icon-pill"
                        style={{ background: app.softBgVar, color: app.accentVar, overflow: 'hidden', padding: 0 }}
                      >
                        <AppAvatar src={app.avatarUrl} alt="" fallbackIcon={app.icon} size={28} iconSize={16} />
                      </span>
                      <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {app.name}
                      </span>
                    </span>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ width: 32, height: 32 }}
                        disabled={idx === 0}
                        aria-label={`Đưa ${app.name} lên`}
                        onClick={() => moveApp(idx, -1)}
                      >
                        <Icon name="arrowUp" size={16} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ width: 32, height: 32 }}
                        disabled={idx === orderedApps.length - 1}
                        aria-label={`Đưa ${app.name} xuống`}
                        onClick={() => moveApp(idx, 1)}
                      >
                        <Icon name="arrowDown" size={16} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ width: 32, height: 32 }}
                        aria-label={isHidden ? `Hiện ${app.name}` : `Ẩn ${app.name}`}
                        title={isHidden ? 'Hiện trên Trang chủ' : 'Ẩn khỏi Trang chủ'}
                        onClick={() => toggleAppVisibility(app.id)}
                      >
                        <Icon name={isHidden ? 'eyeOff' : 'eye'} size={16} />
                      </button>
                    </div>
                  </div>
                );
              })}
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

            <div className="setting-row" style={{ marginTop: 16 }}>
              <div>
                <div className="setting-label">Hiện lại hướng dẫn bắt đầu</div>
                <div className="setting-desc">Bật lại thẻ mẹo sử dụng nhanh trên Trang chủ</div>
              </div>
              <button
                type="button"
                className="btn btn-surface btn-sm"
                onClick={() => {
                  onUpdateSettings({ onboardingDismissed: false });
                  onToast('Đã bật lại thẻ hướng dẫn trên Trang chủ.', 'info');
                }}
              >
                Hiện lại
              </button>
            </div>
          </section>

          {/* Hardened Companion Lock */}
          <section className="card">
            <h2 className="section-title">Khóa đồng hành (PIN)</h2>
            <p className="section-hint" style={{ marginTop: 4 }}>
              {hasPin
                ? 'Đã bật PIN. Nhập PIN hiện tại trước khi đổi hoặc gỡ mã PIN.'
                : 'Đặt mã PIN 4–6 số tùy chọn (băm SHA-256 + salt) hoặc giữ 3 giây để mở khóa.'}
            </p>

            <form
              onSubmit={(e) => void handleSavePin(e)}
              style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}
            >
              {hasPin && (
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  className="text-input"
                  value={currentPin}
                  placeholder="PIN hiện tại (bắt buộc để đổi / gỡ)"
                  onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, ''))}
                />
              )}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8 }}>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  className="text-input"
                  value={pinDraft}
                  placeholder={hasPin ? 'PIN mới (4–6 số)' : 'PIN (4–6 số)'}
                  onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, ''))}
                />
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  className="text-input"
                  value={pinConfirm}
                  placeholder="Nhập lại PIN"
                  onChange={(e) => setPinConfirm(e.target.value.replace(/\D/g, ''))}
                />
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button type="submit" className="btn btn-primary btn-sm" disabled={savingPin}>
                  {hasPin ? 'Đổi PIN' : 'Bật PIN'}
                </button>
                {hasPin && (
                  <button
                    type="button"
                    className="btn btn-danger-soft btn-sm"
                    onClick={() => void handleRemovePin()}
                  >
                    Gỡ PIN
                  </button>
                )}
              </div>
            </form>
          </section>
        </div>

        <section className="card">
          <h2 className="section-title" style={{ marginBottom: 10 }}>
            Phím tắt nhanh (Desktop)
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
            {[
              ['Ctrl + K', 'Tìm ứng dụng & Lệnh nhanh'],
              ['Alt + 0', 'Về Trang chủ'],
              [`Alt + 1 → ${Math.min(INSTALLED_APPS.length, 9)}`, 'Mở nhanh từng ứng dụng'],
              ['Alt + S', 'Bật/tắt Chia đôi màn hình'],
              ['Alt + F', 'Chế độ Tập trung (Zen)'],
              ['Alt + L', 'Bật Khóa đồng hành'],
              ['Esc', 'Đóng hộp thoại / Thoát Tập trung']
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
