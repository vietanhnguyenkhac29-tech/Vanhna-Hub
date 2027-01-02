import { useRef, useState } from 'react';
import { HUB_VERSION, INSTALLED_APPS } from '../config/apps.registry';
import { PrecacheProgress, SwStatus } from '../hooks/usePwaInstall';
import {
  BackupSummary,
  createUnifiedBackup,
  decryptBackupEnvelope,
  downloadBackupFile,
  encryptBackupPayload,
  isEncryptedBackupJson,
  restoreUnifiedBackup,
  validateBackupJson,
  VanhnaHubBackupPayload
} from '../services/backup';
import { detectPlatform } from '../services/platform';
import {
  clearOfflineCachesOnly,
  formatBytes,
  HubSettings,
  StorageBreakdown
} from '../services/storage';
import { AppAvatar, Icon } from './Icons';
import { StorageRing } from './StorageRing';

interface StorageBackupViewProps {
  settings: HubSettings;
  storage: StorageBreakdown;
  online: boolean;
  swStatus: SwStatus;
  precache: PrecacheProgress;
  onRefreshStorage: () => Promise<void>;
  onPrecacheOffline: () => Promise<boolean>;
  onBackupExported: (isoDate: string) => void;
  onRestored: (restoredAppIds: string[]) => void;
  onToast: (msg: string, tone?: 'info' | 'ok' | 'warn' | 'error') => void;
}

export function StorageBackupView({
  settings,
  storage,
  online,
  swStatus,
  precache,
  onRefreshStorage,
  onPrecacheOffline,
  onBackupExported,
  onRestored,
  onToast
}: StorageBackupViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>(() => INSTALLED_APPS.map((a) => a.id));
  const [useEncryption, setUseEncryption] = useState(false);
  const [exportPassword, setExportPassword] = useState('');
  const [encryptedRaw, setEncryptedRaw] = useState<string | null>(null);
  const [decryptPassword, setDecryptPassword] = useState('');
  const [confirmClearCache, setConfirmClearCache] = useState(false);
  const [pendingBackup, setPendingBackup] = useState<{
    payload: VanhnaHubBackupPayload;
    summary: BackupSummary;
  } | null>(null);

  const platform = detectPlatform();

  const toggleSelectApp = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleExport = async () => {
    if (selectedIds.length === 0) {
      onToast('Vui lòng chọn ít nhất 1 ứng dụng để sao lưu.', 'warn');
      return;
    }
    if (useEncryption && exportPassword.length < 4) {
      onToast('Mật khẩu mã hóa cần tối thiểu 4 ký tự.', 'warn');
      return;
    }

    setBusy(true);
    try {
      const payload = await createUnifiedBackup(selectedIds);
      if (useEncryption) {
        const envelope = await encryptBackupPayload(payload, exportPassword);
        downloadBackupFile(envelope, true);
        setExportPassword('');
        onToast('Đã xuất tệp sao lưu mã hóa AES-256 (.enc.vanhnahub.json).', 'ok');
      } else {
        downloadBackupFile(payload, false);
        onToast('Đã xuất tệp sao lưu hợp nhất (.vanhnahub.json).', 'ok');
      }
      onBackupExported(payload.exportedAt);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Không thể tạo tệp sao lưu lúc này.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handlePickFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      if (isEncryptedBackupJson(text)) {
        setPendingBackup(null);
        setDecryptPassword('');
        setEncryptedRaw(text);
        return;
      }
      setEncryptedRaw(null);
      const result = validateBackupJson(text);
      if (!result.ok) {
        onToast(result.error, 'error');
        return;
      }
      setPendingBackup({ payload: result.payload, summary: result.summary });
    } catch {
      onToast('Không đọc được tệp đã chọn.', 'error');
    }
  };

  const handleDecryptSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!encryptedRaw) return;
    setBusy(true);
    try {
      const plain = await decryptBackupEnvelope(encryptedRaw, decryptPassword);
      const result = validateBackupJson(plain);
      if (!result.ok) {
        onToast(result.error, 'error');
        return;
      }
      setEncryptedRaw(null);
      setDecryptPassword('');
      setPendingBackup({ payload: result.payload, summary: result.summary });
      onToast('Đã giải mã tệp sao lưu thành công.', 'ok');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Không giải mã được tệp.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmRestore = async () => {
    if (!pendingBackup) return;
    setBusy(true);
    try {
      const restoredIds = await restoreUnifiedBackup(pendingBackup.payload);
      setPendingBackup(null);
      await onRefreshStorage();
      onRestored(restoredIds);
      onToast(`Đã khôi phục dữ liệu cho ${restoredIds.length || INSTALLED_APPS.length} ứng dụng.`, 'ok');
    } catch {
      onToast('Có lỗi khi khôi phục dữ liệu từ bản sao lưu.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleClearCache = async () => {
    setBusy(true);
    try {
      const count = await clearOfflineCachesOnly();
      setConfirmClearCache(false);
      await onRefreshStorage();
      onToast(
        count > 0
          ? `Đã dọn ${count} bộ đệm Vanhna Hub (giữ nguyên toàn bộ dữ liệu cá nhân).`
          : 'Không có bộ đệm tạm nào cần dọn.',
        'ok'
      );
    } catch {
      onToast('Không thể dọn bộ đệm lúc này.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const precachePct = precache.total > 0 ? Math.min(100, Math.round(((precache.done + precache.failed) / precache.total) * 100)) : 0;
  const swLabel =
    swStatus === 'active'
      ? 'Đang hoạt động'
      : swStatus === 'waiting'
        ? 'Có bản cập nhật chờ áp dụng'
        : swStatus === 'unsupported'
          ? 'Không hỗ trợ'
          : 'Chưa kích hoạt';

  return (
    <div className="page-scroll">
      <div className="page-container">
        <header className="hero-header">
          <div>
            <h1 className="hero-title">Dung lượng, Offline & Sao lưu</h1>
            <p className="hero-subtitle">
              Theo dõi từng ứng dụng trong hệ sinh thái ({INSTALLED_APPS.length} app), tải trước gói ngoại tuyến và sao lưu v2 có mã hóa tùy chọn.
            </p>
          </div>
          <button type="button" className="btn btn-surface btn-sm" onClick={() => void onRefreshStorage()}>
            <Icon name="refresh" size={16} />
            <span>Làm mới số liệu</span>
          </button>
        </header>

        <section className="settings-grid">
          {/* Storage Breakdown */}
          <div className="card">
            <h2 className="section-title" style={{ marginBottom: 16 }}>
              Phân bổ bộ nhớ cục bộ
            </h2>

            <div className="storage-card-body">
              <StorageRing data={storage} size={140} />
              <div className="storage-info">
                <div className="storage-legend">
                  <div className="legend-row">
                    <span className="legend-left">
                      <span className="dot" style={{ background: 'var(--accent-primary)' }} />
                      Cài đặt Vanhna Hub
                    </span>
                    <span className="legend-val">{formatBytes(storage.hubBytes)}</span>
                  </div>
                  <div className="legend-row">
                    <span className="legend-left">
                      <span className="dot" style={{ background: 'var(--app-vanhmico)' }} />
                      Tổng dữ liệu {INSTALLED_APPS.length} ứng dụng
                    </span>
                    <span className="legend-val">{formatBytes(storage.totalUserBytes - storage.hubBytes)}</span>
                  </div>
                  <div className="legend-row">
                    <span className="legend-left">
                      <span className="dot" style={{ background: 'var(--accent-amber)' }} />
                      Bộ đệm chạy Offline
                    </span>
                    <span className="legend-val">{formatBytes(storage.cacheBytes)}</span>
                  </div>
                </div>
                {storage.quotaBytes > 0 && (
                  <p className="muted tabular-nums" style={{ fontSize: 'var(--text-xs)' }}>
                    Hạn mức trình duyệt cấp: {formatBytes(storage.quotaBytes)}
                  </p>
                )}
              </div>
            </div>

            <div className="app-storage-list">
              {INSTALLED_APPS.map((app) => {
                const stat = storage.apps[app.id];
                const bytes = (stat?.localBytes || 0) + (stat?.idbBytes || 0);
                return (
                  <div key={app.id} className="app-storage-item">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                      <span
                        className="nav-icon-pill"
                        style={{ width: 24, height: 24, background: app.softBgVar, color: app.accentVar, overflow: 'hidden', padding: 0 }}
                      >
                        <AppAvatar src={app.avatarUrl} alt="" fallbackIcon={app.icon} size={24} iconSize={14} />
                      </span>
                      <span style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {app.shortName}
                      </span>
                    </span>
                    <span className="muted tabular-nums" style={{ whiteSpace: 'nowrap' }}>
                      {formatBytes(bytes)}
                      {stat?.itemCount ? ` · ${stat.itemCount} thẻ` : stat?.keyCount ? ` · ${stat.keyCount} mục` : ''}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Backup v2 with Selective Apps + Optional AES-256 Encryption */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <h2 className="section-title">Sao lưu hợp nhất v2 (.vanhnahub.json)</h2>
              <p className="section-hint" style={{ marginTop: 4 }}>
                Hỗ trợ cả bản sao lưu v1 cũ lẫn v2 mới. Không xuất mã PIN để tránh bị khóa khi chuyển máy.
              </p>
            </div>

            <div className="backup-preview">
              <div className="legend-row">
                <span className="secondary">Lần sao lưu gần nhất</span>
                <span className="legend-val">
                  {settings.lastBackupAt
                    ? new Date(settings.lastBackupAt).toLocaleString('vi-VN')
                    : 'Chưa sao lưu'}
                </span>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--text-secondary)' }}>
                  Chọn ứng dụng cần xuất ({selectedIds.length}/{INSTALLED_APPS.length})
                </span>
                <button
                  type="button"
                  className="chip"
                  style={{ minHeight: 28, fontSize: '0.72rem' }}
                  onClick={() =>
                    setSelectedIds(
                      selectedIds.length === INSTALLED_APPS.length ? [] : INSTALLED_APPS.map((a) => a.id)
                    )
                  }
                >
                  {selectedIds.length === INSTALLED_APPS.length ? 'Bỏ chọn' : 'Chọn tất cả'}
                </button>
              </div>
              <div className="check-grid">
                {INSTALLED_APPS.map((app) => (
                  <label key={app.id} className="check-chip">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(app.id)}
                      onChange={() => toggleSelectApp(app.id)}
                    />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {app.shortName}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 'var(--text-xs)', fontWeight: 600, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={useEncryption}
                  onChange={(e) => setUseEncryption(e.target.checked)}
                  style={{ accentColor: 'var(--accent-primary)', width: 15, height: 15 }}
                />
                <span>Mã hóa bằng mật khẩu (AES-256-GCM an toàn khi lưu đám mây)</span>
              </label>
              {useEncryption && (
                <input
                  type="password"
                  className="text-input"
                  value={exportPassword}
                  placeholder="Nhập mật khẩu mã hóa (tối thiểu 4 ký tự)"
                  onChange={(e) => setExportPassword(e.target.value)}
                />
              )}
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void handleExport()}>
                <Icon name="download" size={17} />
                <span>{useEncryption ? 'Xuất bản mã hóa' : 'Xuất bản sao lưu'}</span>
              </button>

              <button
                type="button"
                className="btn btn-surface"
                disabled={busy}
                onClick={() => fileInputRef.current?.click()}
              >
                <Icon name="upload" size={17} />
                <span>Nhập bản sao lưu</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".json,.vanhnahub.json,application/json"
                hidden
                onChange={(e) => void handlePickFile(e)}
              />
            </div>

            {encryptedRaw && (
              <form
                onSubmit={(e) => void handleDecryptSubmit(e)}
                className="backup-preview"
                style={{ borderColor: 'var(--accent-primary-border)', background: 'var(--accent-primary-soft)' }}
              >
                <div style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>
                  Tệp sao lưu được bảo vệ bằng mật khẩu
                </div>
                <input
                  type="password"
                  className="text-input"
                  autoFocus
                  value={decryptPassword}
                  placeholder="Nhập mật khẩu giải mã..."
                  onChange={(e) => setDecryptPassword(e.target.value)}
                />
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
                    Giải mã & xem trước
                  </button>
                  <button type="button" className="btn btn-surface btn-sm" onClick={() => setEncryptedRaw(null)}>
                    Hủy
                  </button>
                </div>
              </form>
            )}

            {pendingBackup && (
              <div
                className="backup-preview"
                style={{ borderColor: 'var(--accent-primary-border)', background: 'var(--accent-primary-soft)' }}
              >
                <div style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>
                  Xem trước bản sao lưu hợp lệ (schema v{pendingBackup.summary.schemaVersion})
                </div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-primary)' }}>
                  • Ngày xuất: {new Date(pendingBackup.summary.exportedAt).toLocaleString('vi-VN')}
                  {pendingBackup.summary.apps.length > 0 ? (
                    pendingBackup.summary.apps.map((a) => (
                      <div key={a.appId}>
                        • {a.name}: {a.keyCount} cài đặt{a.idbItemCount > 0 ? `, ${a.idbItemCount} bản ghi/thẻ` : ''}
                      </div>
                    ))
                  ) : (
                    <div>• Chỉ chứa cài đặt Vanhna Hub</div>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={busy}
                    onClick={() => void handleConfirmRestore()}
                  >
                    Xác nhận khôi phục
                  </button>
                  <button type="button" className="btn btn-surface btn-sm" onClick={() => setPendingBackup(null)}>
                    Hủy
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Offline Precache Manager */}
        <section className="card">
          <div className="setting-row">
            <div style={{ flex: 1, minWidth: 220 }}>
              <div className="setting-label">Tải trước trọn bộ Offline</div>
              <div className="setting-desc">
                Lưu sẵn toàn bộ tài nguyên Hub + {INSTALLED_APPS.length} ứng dụng con vào thiết bị để dùng mượt khi mất mạng hoặc đi máy bay.
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={precache.active || !online}
              onClick={() => void onPrecacheOffline()}
            >
              <Icon name="download" size={16} />
              <span>{precache.active ? `Đang tải ${precachePct}%...` : 'Tải trọn bộ Offline'}</span>
            </button>
          </div>

          {(precache.active || precache.total > 0) && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 10 }}>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${precachePct}%` }} />
              </div>
              <div className="legend-row">
                <span className="muted">
                  {precache.active
                    ? `Đang lưu ${precache.done}/${precache.total} tệp...`
                    : `Đã lưu ${precache.done}/${precache.total} tệp${precache.failed > 0 ? ` (${precache.failed} tệp bỏ qua)` : ''}.`}
                </span>
                <span className="legend-val tabular-nums">{precachePct}%</span>
              </div>
            </div>
          )}

          {precache.error && (
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--status-warn)', marginTop: 8 }}>
              {precache.error}
            </p>
          )}

          <div className="setting-row" style={{ marginTop: 8 }}>
            <div>
              <div className="setting-label">Dọn bộ đệm chạy Offline</div>
              <div className="setting-desc">
                Chỉ xóa bản sao tạm <code>vanhnahub-*</code> — không xóa ghi chú, thẻ ảnh AAC hay lịch sử người dùng.
              </div>
            </div>
            {confirmClearCache ? (
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                {!online && (
                  <span className="badge badge-warn">Đang mất mạng — cân nhắc trước khi xóa!</span>
                )}
                <button type="button" className="btn btn-danger-soft btn-sm" disabled={busy} onClick={() => void handleClearCache()}>
                  Xác nhận xóa
                </button>
                <button type="button" className="btn btn-surface btn-sm" onClick={() => setConfirmClearCache(false)}>
                  Hủy
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn btn-danger-soft btn-sm"
                disabled={busy}
                onClick={() => setConfirmClearCache(true)}
              >
                <Icon name="trash" size={16} />
                <span>Dọn đệm an toàn</span>
              </button>
            )}
          </div>
        </section>

        {/* Local Diagnostics */}
        <section className="card">
          <h2 className="section-title" style={{ marginBottom: 12 }}>
            Chẩn đoán cục bộ
          </h2>
          <div className="diag-grid">
            <div className="diag-item">
              <span className="diag-label">Phiên bản Hub</span>
              <span className="diag-value">v{HUB_VERSION}</span>
            </div>
            <div className="diag-item">
              <span className="diag-label">Thiết bị & Môi trường</span>
              <span className="diag-value">{platform.osLabel} ({platform.runtime.toUpperCase()})</span>
            </div>
            <div className="diag-item">
              <span className="diag-label">Service Worker (Offline)</span>
              <span className="diag-value">{swLabel}</span>
            </div>
            <div className="diag-item">
              <span className="diag-label">Kết nối mạng</span>
              <span className="diag-value">{online ? 'Đang trực tuyến' : 'Ngoại tuyến'}</span>
            </div>
            <div className="diag-item">
              <span className="diag-label">Số ứng dụng tích hợp</span>
              <span className="diag-value">{INSTALLED_APPS.length} ứng dụng</span>
            </div>
            <div className="diag-item">
              <span className="diag-label">Lưu trữ bền vững</span>
              <span className="diag-value">{storage.supported ? 'Hỗ trợ Storage API' : 'Chế độ cơ bản'}</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
