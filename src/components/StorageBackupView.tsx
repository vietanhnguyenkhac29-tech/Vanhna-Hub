import { useRef, useState } from 'react';
import {
  BackupSummary,
  createUnifiedBackup,
  downloadBackupFile,
  restoreUnifiedBackup,
  validateBackupJson,
  VanhnaHubBackupPayload
} from '../services/backup';
import {
  clearOfflineCachesOnly,
  formatBytes,
  HubSettings,
  StorageBreakdown
} from '../services/storage';
import { Icon } from './Icons';
import { StorageRing } from './StorageRing';

interface StorageBackupViewProps {
  settings: HubSettings;
  storage: StorageBreakdown;
  onRefreshStorage: () => Promise<void>;
  onBackupExported: (isoDate: string) => void;
  onRestored: () => void;
  onToast: (msg: string, tone?: 'info' | 'ok' | 'warn' | 'error') => void;
}

export function StorageBackupView({
  settings,
  storage,
  onRefreshStorage,
  onBackupExported,
  onRestored,
  onToast
}: StorageBackupViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [pendingBackup, setPendingBackup] = useState<{
    payload: VanhnaHubBackupPayload;
    summary: BackupSummary;
  } | null>(null);

  const userTotal =
    storage.hubBytes + storage.vanhmicoLocalBytes + storage.vanhmicoIdbBytes + storage.cleanboxLocalBytes;

  const handleExport = async () => {
    setBusy(true);
    try {
      const payload = await createUnifiedBackup();
      downloadBackupFile(payload);
      onBackupExported(payload.exportedAt);
      onToast('Đã xuất tệp sao lưu hợp nhất (.vanhnahub.json).', 'ok');
    } catch {
      onToast('Không thể tạo tệp sao lưu lúc này.', 'error');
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

  const handleConfirmRestore = async () => {
    if (!pendingBackup) return;
    setBusy(true);
    try {
      await restoreUnifiedBackup(pendingBackup.payload);
      setPendingBackup(null);
      await onRefreshStorage();
      onRestored();
      onToast('Đã khôi phục toàn bộ cài đặt, ghi chú và thẻ ảnh AAC.', 'ok');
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
      await onRefreshStorage();
      onToast(
        count > 0
          ? `Đã dọn ${count} bộ đệm tạm (giữ nguyên toàn bộ ghi chú & thẻ ảnh AAC).`
          : 'Không có bộ đệm tạm nào cần dọn.',
        'ok'
      );
    } catch {
      onToast('Không thể dọn bộ đệm lúc này.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page-scroll">
      <div className="page-container">
        <header className="hero-header">
          <div>
            <h1 className="hero-title">Dung lượng & Sao lưu</h1>
            <p className="hero-subtitle">
              Kiểm tra bộ nhớ thực tế trên thiết bị và sao lưu trọn bộ Vanhna Hub + VANHMICO + CleanBox vào một tệp duy nhất.
            </p>
          </div>
          <button type="button" className="btn btn-surface btn-sm" onClick={() => void onRefreshStorage()}>
            <Icon name="refresh" size={16} />
            <span>Làm mới số liệu</span>
          </button>
        </header>

        <section className="settings-grid">
          <div className="card">
            <h2 className="section-title" style={{ marginBottom: 18 }}>
              Phân bổ bộ nhớ cục bộ
            </h2>

            <div className="storage-card-body">
              <StorageRing data={storage} size={146} />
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
                      VANHMICO (Cài đặt + {storage.customAacCardCount} thẻ AAC)
                    </span>
                    <span className="legend-val">
                      {formatBytes(storage.vanhmicoLocalBytes + storage.vanhmicoIdbBytes)}
                    </span>
                  </div>
                  <div className="legend-row">
                    <span className="legend-left">
                      <span className="dot" style={{ background: 'var(--app-cleanbox)' }} />
                      CleanBox ({storage.cleanboxNoteCount} nhóm ghi chú)
                    </span>
                    <span className="legend-val">{formatBytes(storage.cleanboxLocalBytes)}</span>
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
                  <p className="muted" style={{ fontSize: 'var(--text-xs)' }}>
                    Tổng dữ liệu cá nhân: {formatBytes(userTotal)} · Hạn mức trình duyệt cấp: {formatBytes(storage.quotaBytes)}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <h2 className="section-title">Sao lưu hợp nhất (.vanhnahub.json)</h2>
              <p className="section-hint" style={{ marginTop: 4 }}>
                Tệp sao lưu chứa cài đặt Hub, cài đặt & thẻ ảnh AAC của VANHMICO, cùng ghi chú/theme của CleanBox. Không bao gồm mã PIN để bạn không bị khóa khi đổi máy.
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
              <div className="legend-row">
                <span className="secondary">Thẻ ảnh AAC tự thêm</span>
                <span className="legend-val">{storage.customAacCardCount} thẻ</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void handleExport()}>
                <Icon name="download" size={17} />
                <span>Xuất bản sao lưu</span>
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

            {pendingBackup && (
              <div
                className="backup-preview"
                style={{
                  borderColor: 'var(--accent-primary-border)',
                  background: 'var(--accent-primary-soft)'
                }}
              >
                <div style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>
                  Xem trước tệp sao lưu hợp lệ
                </div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-primary)' }}>
                  • Ngày xuất: {new Date(pendingBackup.summary.exportedAt).toLocaleString('vi-VN')}
                  <br />• VANHMICO: {pendingBackup.summary.vanhmicoKeyCount} cài đặt, {pendingBackup.summary.vanhmicoCardCount} thẻ ảnh AAC
                  <br />• CleanBox: {pendingBackup.summary.cleanboxKeyCount} mục lưu trữ
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={busy}
                    onClick={() => void handleConfirmRestore()}
                  >
                    Xác nhận khôi phục
                  </button>
                  <button
                    type="button"
                    className="btn btn-surface btn-sm"
                    onClick={() => setPendingBackup(null)}
                  >
                    Hủy
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="card">
          <div className="setting-row">
            <div>
              <div className="setting-label">Dọn bộ đệm chạy Offline</div>
              <div className="setting-desc">
                Chỉ xóa bản sao tạm của giao diện/tài nguyên để tải bản mới. Không xóa ghi chú CleanBox hay thẻ ảnh AAC của VANHMICO.
              </div>
            </div>
            <button type="button" className="btn btn-danger-soft btn-sm" disabled={busy} onClick={() => void handleClearCache()}>
              <Icon name="trash" size={16} />
              <span>Dọn đệm an toàn</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
