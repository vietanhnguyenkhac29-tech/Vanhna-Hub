import { useEffect, useRef, useState } from 'react';
import {
  getPinCooldownRemainingMs,
  recordPinFailure,
  resetPinFailures,
  verifyPin
} from '../services/lock';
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

export function LockOverlay({
  locked,
  coverScreen = false,
  hasPin,
  pinHash,
  pinSalt,
  onUnlock
}: LockOverlayProps) {
  const [holdProgress, setHoldProgress] = useState(0);
  const [showPinDialog, setShowPinDialog] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [cooldownSec, setCooldownSec] = useState(0);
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
      setCooldownSec(0);
    } else if (hasPin && coverScreen) {
      setShowPinDialog(true);
    }
    return () => stopHold();
  }, [locked, hasPin, coverScreen]);

  useEffect(() => {
    if (cooldownSec <= 0) return;
    const id = window.setInterval(() => {
      const rem = Math.ceil(getPinCooldownRemainingMs() / 1000);
      setCooldownSec(rem);
    }, 500);
    return () => window.clearInterval(id);
  }, [cooldownSec]);

  if (!locked) return null;

  const startHold = () => {
    if (hasPin) {
      const rem = Math.ceil(getPinCooldownRemainingMs() / 1000);
      setCooldownSec(rem);
      setShowPinDialog(true);
      return;
    }
    if (timerRef.current !== null) return;
    startRef.current = performance.now();
    timerRef.current = window.setInterval(() => {
      const elapsed = performance.now() - startRef.current;
      const pct = Math.min(100, (elapsed / HOLD_DURATION_MS) * 100);
      setHoldProgress(pct);
      if (elapsed >= HOLD_DURATION_MS) {
        stopHold();
        resetPinFailures();
        onUnlock();
      }
    }, 50);
  };

  const handleHoldKeyDown = (e: React.KeyboardEvent) => {
    if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
      e.preventDefault();
      startHold();
    }
  };
  const handleHoldKeyUp = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      stopHold();
    }
  };

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinHash || !pinSalt) {
      onUnlock();
      return;
    }
    const remMs = getPinCooldownRemainingMs();
    if (remMs > 0) {
      setCooldownSec(Math.ceil(remMs / 1000));
      setPinError(`Vui lòng chờ ${Math.ceil(remMs / 1000)} giây trước khi thử lại.`);
      return;
    }

    const ok = await verifyPin(pinInput, pinSalt, pinHash);
    if (ok) {
      resetPinFailures();
      onUnlock();
    } else {
      const waitMs = recordPinFailure();
      if (waitMs > 0) {
        const secs = Math.ceil(waitMs / 1000);
        setCooldownSec(secs);
        setPinError(`Nhập sai nhiều lần. Vui lòng chờ ${secs} giây.`);
      } else {
        setPinError('Mã PIN chưa đúng. Vui lòng thử lại.');
      }
      setPinInput('');
    }
  };

  // Màn che toàn màn hình khi khóa ngoài iframe (gộp duy nhất 1 backdrop khi đã có PIN)
  if (coverScreen) {
    return (
      <div
        className="modal-backdrop center"
        role="dialog"
        aria-modal="true"
        aria-label="Màn hình Vanhna Hub đang khóa"
        style={{ zIndex: 90, backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' }}
      >
        {hasPin ? (
          <form className="pin-card" onSubmit={(e) => void handlePinSubmit(e)} style={{ textAlign: 'center' }}>
            <span
              style={{
                width: 54,
                height: 54,
                margin: '0 auto',
                borderRadius: 16,
                background: 'var(--accent-primary-soft)',
                color: 'var(--accent-primary)',
                display: 'grid',
                placeItems: 'center'
              }}
            >
              <Icon name="lock" size={24} />
            </span>
            <h2 className="section-title">Vanhna Hub đang khóa</h2>
            <p className="section-hint">Nhập mã PIN 4–6 số để tiếp tục sử dụng.</p>
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              autoFocus
              disabled={cooldownSec > 0}
              className="text-input"
              style={{ width: '100%', textAlign: 'center', letterSpacing: '0.28em', fontSize: '1.2rem' }}
              value={pinInput}
              onChange={(e) => {
                setPinError('');
                setPinInput(e.target.value.replace(/\D/g, ''));
              }}
              placeholder="••••"
              aria-label="Mã PIN mở khóa"
            />
            {pinError && (
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--status-danger)' }}>{pinError}</p>
            )}
            <button type="submit" className="btn btn-primary" disabled={cooldownSec > 0}>
              <Icon name="unlock" size={16} />
              <span>{cooldownSec > 0 ? `Chờ ${cooldownSec}s` : 'Mở khóa'}</span>
            </button>
          </form>
        ) : (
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
            <p className="section-hint">Giữ nút mở khóa bên dưới (hoặc phím Space/Enter) trong 3 giây để tiếp tục.</p>
            <button
              type="button"
              className="btn btn-primary"
              onPointerDown={startHold}
              onPointerUp={stopHold}
              onPointerLeave={stopHold}
              onPointerCancel={stopHold}
              onKeyDown={handleHoldKeyDown}
              onKeyUp={handleHoldKeyUp}
              onBlur={stopHold}
              style={{ position: 'relative', overflow: 'hidden', minWidth: 200 }}
            >
              <span
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${holdProgress}%`,
                  background: 'rgba(255,255,255,0.24)',
                  transition: 'width 60ms linear',
                  pointerEvents: 'none'
                }}
              />
              <Icon name="lock" size={17} />
              <span style={{ position: 'relative', zIndex: 1 }}>
                {holdProgress > 0 ? 'Đang mở...' : 'Giữ 3s mở khóa'}
              </span>
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        className="lock-fab"
        onPointerDown={startHold}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
        onKeyDown={handleHoldKeyDown}
        onKeyUp={handleHoldKeyUp}
        onBlur={stopHold}
        aria-label={hasPin ? 'Nhập PIN để mở khóa' : 'Giữ 3 giây để mở khóa'}
      >
        <span className="lock-progress" style={{ width: `${holdProgress}%` }} />
        <Icon name="lock" size={18} />
        <span>{hasPin ? 'Mở khóa (PIN)' : holdProgress > 0 ? 'Đang mở...' : 'Giữ 3s mở khóa'}</span>
      </button>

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
              disabled={cooldownSec > 0}
              className="text-input"
              style={{ width: '100%', textAlign: 'center', letterSpacing: '0.28em', fontSize: '1.2rem' }}
              value={pinInput}
              onChange={(e) => {
                setPinError('');
                setPinInput(e.target.value.replace(/\D/g, ''));
              }}
              placeholder="••••"
              aria-label="Mã PIN mở khóa"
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
              <button type="submit" className="btn btn-primary btn-sm" disabled={cooldownSec > 0}>
                <Icon name="unlock" size={15} />
                <span>{cooldownSec > 0 ? `Chờ ${cooldownSec}s` : 'Mở khóa'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
