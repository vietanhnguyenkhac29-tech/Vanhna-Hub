import { Component, ErrorInfo, ReactNode } from 'react';
import { Icon } from './Icons';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Đã xảy ra sự cố không mong muốn.'
    };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Không gửi telemetry ra ngoài theo triết lý 100% riêng tư cục bộ
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="error-fallback">
        <div className="card" style={{ maxWidth: 460, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
          <span
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: 'var(--status-danger-soft)',
              color: 'var(--status-danger)',
              display: 'grid',
              placeItems: 'center'
            }}
          >
            <Icon name="alertCircle" size={28} />
          </span>
          <h1 className="section-title">Vanhna Hub gặp sự cố nhỏ</h1>
          <p className="section-hint" style={{ maxWidth: 380 }}>
            Dữ liệu trong các ứng dụng con (ghi chú, thẻ ảnh AAC, kỷ lục, cài đặt) vẫn được giữ nguyên trên thiết bị.
          </p>
          {this.state.message && (
            <p className="muted" style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', wordBreak: 'break-word' }}>
              {this.state.message}
            </p>
          )}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 4 }}>
            <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
              <Icon name="refresh" size={16} />
              <span>Tải lại ứng dụng</span>
            </button>
            <button
              type="button"
              className="btn btn-surface"
              onClick={() => {
                try {
                  window.localStorage.removeItem('vanhnahub.settings.v1');
                } catch {
                  // ignore
                }
                window.location.hash = '#home';
                window.location.reload();
              }}
            >
              Đặt lại giao diện Hub
            </button>
          </div>
        </div>
      </div>
    );
  }
}
