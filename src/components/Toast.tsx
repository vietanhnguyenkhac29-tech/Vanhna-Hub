import { useEffect, useRef } from 'react';
import { Icon } from './Icons';

export interface ToastItem {
  id: number;
  dedupeKey?: string;
  message: string;
  tone?: 'info' | 'ok' | 'warn' | 'error';
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
  aboveLock?: boolean;
}

export function ToastContainer({ toasts, onDismiss, aboveLock = false }: ToastContainerProps) {
  const timersRef = useRef<Map<number, number>>(new Map());
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  useEffect(() => {
    const activeIds = new Set(toasts.map((t) => t.id));
    // Dọn timer của toast đã đóng
    for (const [id, timerId] of timersRef.current.entries()) {
      if (!activeIds.has(id)) {
        window.clearTimeout(timerId);
        timersRef.current.delete(id);
      }
    }
    // Chỉ tạo timer mới cho toast chưa có timer (tránh reset bộ đếm toast cũ)
    for (const t of toasts) {
      if (!timersRef.current.has(t.id)) {
        const timerId = window.setTimeout(() => {
          timersRef.current.delete(t.id);
          onDismissRef.current(t.id);
        }, t.actionLabel ? 9500 : 3600);
        timersRef.current.set(t.id, timerId);
      }
    }
  }, [toasts]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timerId of timers.values()) {
        window.clearTimeout(timerId);
      }
      timers.clear();
    };
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div className={`toast-container ${aboveLock ? 'above-lock' : ''}`} role="status" aria-live="polite">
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
                color: 'inherit',
                whiteSpace: 'nowrap'
              }}
            >
              {t.actionLabel}
            </button>
          )}
          <button
            type="button"
            aria-label="Đóng thông báo"
            onClick={() => onDismiss(t.id)}
            style={{ display: 'inline-flex', opacity: 0.8, color: 'inherit' }}
          >
            <Icon name="close" size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
