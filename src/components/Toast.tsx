import { useEffect } from 'react';
import { Icon } from './Icons';

export interface ToastItem {
  id: number;
  message: string;
  tone?: 'info' | 'ok' | 'warn' | 'error';
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  useEffect(() => {
    if (toasts.length === 0) return;
    const timers = toasts.map((t) =>
      window.setTimeout(() => onDismiss(t.id), t.actionLabel ? 9000 : 3600)
    );
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [toasts, onDismiss]);

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.tone || 'info'}`}>
          <span>{t.message}</span>
          {t.actionLabel && t.onAction && (
            <button
              type="button"
              onClick={() => {
                t.onAction?.();
                onDismiss(t.id);
              }}
              style={{
                fontWeight: 700,
                textDecoration: 'underline',
                color: 'inherit'
              }}
            >
              {t.actionLabel}
            </button>
          )}
          <button
            type="button"
            aria-label="Đóng thông báo"
            onClick={() => onDismiss(t.id)}
            style={{ display: 'inline-flex', opacity: 0.78, color: 'inherit' }}
          >
            <Icon name="close" size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
