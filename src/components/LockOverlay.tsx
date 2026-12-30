import { useEffect, useRef, useState } from 'react';
import { verifyPin } from '../services/lock';
import { Icon } from './Icons';

interface LockOverlayProps {
  locked: boolean;
  coverScreen?: boolean;
  hasPin: boolean;
  pinHash: string | null;
  pinSalt: string | null;
  onUnlock: () => void;
}

const HOLD_DURATION_MS = 3000;

export function LockOverlay({ locked, coverScreen = false, hasPin, pinHash, pinSalt, onUnlock }: LockOverlayProps) {
  const [holdProgress, setHoldProgress] = useState(0);
  const [showPinDialog, setShowPinDialog] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const timerRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);

  const stopHold = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setHoldProgress(0);
  };

  useEffect(() => {
    if (!locked) {
      stopHold();
      setShowPinDialog(false);
      setPinInput('');
      setPinError('');
    }
    return () => stopHold();
  }, [locked]);

  if (!locked) return null;

  const startHold = () => {
    if (hasPin) {
      setShowPinDialog(true);
      return;
    }
    stopHold();
    startRef.current = performance.now();
    timerRef.current = window.setInterval(() => {
      const elapsed = performance.now() - startRef.current;
      const pct = Math.min(100, (elapsed / HOLD_DURATION_MS) * 100);
      setHoldProgress(pct);
      if (elapsed >= HOLD_DURATION_MS) {
        stopHold();
        onUnlock();
      }
    }, 50);
  };

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinHash || !pinSalt) {
      onUnlock();
      return;
    }
    const ok = await verifyPin(pinInput, pinSalt, pinHash);
    if (ok) {
      onUnlock();
    } else {
      setPinError('Mã PIN chưa đúng. Vui lòng thử lại.');
      setPinInput('');
    }
  };

  return (
    <>
      {coverScreen && (
        <div
          className="modal-backdrop center"
          role="dialog"
          aria-modal="true"
          aria-label="Màn hình Vanhna Hub đang khóa"
          style={{ zIndex: 90, backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' }}
        >
          <div className="pin-card" style={{ alignItems: 'center', textAlign: 'center' }}>
            <span
              style={{
                width: 56,
                height: 56,
                borderRadius: 18,
                background: 'var(--accent-primary-soft)',
                color: 'var(--accent-primary)',
                display: 'grid',
                placeItems: 'center'
              }}
            >
              <Icon name="lock" size={26} />
            </span>
            <h2 className="section-title">Vanhna Hub đang khóa</h2>
            <p className="section-hint">
              {hasPin
                ? 'Nhập mã PIN để tiếp tục sử dụng.'
                : 'Giữ nút mở khóa bên dưới hoặc ở góc phải 3 giây để tiếp tục.'}
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onPointerDown={startHold}
              onPointerUp={stopHold}
              onPointerLeave={stopHold}
              onPointerCancel={stopHold}
              style={{ position: 'relative', overflow: 'hidden', minWidth: 190 }}
            >
              <span
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${holdProgress}%`,
                  background: 'rgba(255,255,255,0.22)',
                  transition: 'width 60ms linear',
                  pointerEvents: 'none'
                }}
              />
              <Icon name={hasPin ? 'unlock' : 'lock'} size={17} />
              <span style={{ position: 'relative', zIndex: 1 }}>
                {hasPin ? 'Nhập PIN mở khóa' : holdProgress > 0 ? 'Đang mở...' : 'Giữ 3s mở khóa'}
              </span>
            </button>
          </div>
        </div>
      )}

      {!coverScreen && (
        <button
          type="button"
          className="lock-fab"
          onPointerDown={startHold}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
          onPointerCancel={stopHold}
          aria-label={hasPin ? 'Nhập PIN để mở khóa' : 'Giữ 3 giây để mở khóa'}
        >
          <span className="lock-progress" style={{ width: `${holdProgress}%` }} />
          <Icon name="lock" size={18} />
          <span>{hasPin ? 'Mở khóa (PIN)' : holdProgress > 0 ? 'Đang mở...' : 'Giữ 3s mở khóa'}</span>
        </button>
      )}

      {showPinDialog && (
        <div
          className="modal-backdrop center"
          role="dialog"
          aria-modal="true"
          aria-label="Nhập mã PIN mở khóa"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowPinDialog(false);
          }}
        >
          <form className="pin-card" onSubmit={(e) => void handlePinSubmit(e)}>
            <h2 className="section-title">Nhập mã PIN để mở khóa</h2>
            <p className="section-hint">Khóa đồng hành đang giữ bạn ở trong ứng dụng hiện tại.</p>
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              autoFocus
              className="text-input"
              style={{ width: '100%', textAlign: 'center', letterSpacing: '0.28em', fontSize: '1.2rem' }}
              value={pinInput}
              onChange={(e) => {
                setPinError('');
                setPinInput(e.target.value.replace(/\D/g, ''));
              }}
              placeholder="••••"
            />
            {pinError && (
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--status-danger)' }}>{pinError}</p>
            )}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-surface btn-sm"
                onClick={() => setShowPinDialog(false)}
              >
                Hủy
              </button>
              <button type="submit" className="btn btn-primary btn-sm">
                <Icon name="unlock" size={15} />
                <span>Mở khóa</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
