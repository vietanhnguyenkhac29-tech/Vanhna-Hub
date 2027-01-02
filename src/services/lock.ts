/**
 * Vanhna Hub — Tiện ích Khóa Đồng hành (Companion Lock)
 * - Mã PIN lưu dạng băm SHA-256 kèm salt ngẫu nhiên bằng Web Crypto API.
 * - Ghi nhớ trạng thái khóa trong sessionStorage (tránh bấm F5 là mở khóa mất chủ đích).
 * - Cooldown tăng dần sau 5 lần nhập sai PIN liên tiếp.
 */

const LOCK_SESSION_KEY = 'vanhnahub.locked.session';
const PIN_FAIL_KEY = 'vanhnahub.pin-fail.session';

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function generateSalt(byteLength = 16): string {
  const arr = new Uint8Array(byteLength);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < byteLength; i += 1) {
      arr[i] = Math.floor(Math.random() * 256);
    }
  }
  return toHex(arr);
}

export async function hashPin(pin: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`vanhnahub-pin:${salt}:${pin}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', data);
    return toHex(new Uint8Array(digest));
  }
  throw new Error('Trình duyệt hiện tại không hỗ trợ Web Crypto API để đặt mã PIN.');
}

export async function verifyPin(pin: string, salt: string, expectedHash: string): Promise<boolean> {
  if (!pin || !salt || !expectedHash) return false;
  try {
    const actual = await hashPin(pin, salt);
    if (actual.length !== expectedHash.length) return false;
    let diff = 0;
    for (let i = 0; i < actual.length; i += 1) {
      diff |= actual.charCodeAt(i) ^ expectedHash.charCodeAt(i);
    }
    return diff === 0;
  } catch {
    return false;
  }
}

export function isValidPinFormat(pin: string): boolean {
  return /^\d{4,6}$/.test(pin);
}

export function getPersistedLockState(): boolean {
  try {
    return window.sessionStorage.getItem(LOCK_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function setPersistedLockState(locked: boolean): void {
  try {
    if (locked) window.sessionStorage.setItem(LOCK_SESSION_KEY, '1');
    else window.sessionStorage.removeItem(LOCK_SESSION_KEY);
  } catch {
    // ignore
  }
}

interface PinFailState {
  count: number;
  until: number;
}

function readFailState(): PinFailState {
  try {
    const raw = window.sessionStorage.getItem(PIN_FAIL_KEY);
    if (!raw) return { count: 0, until: 0 };
    const parsed = JSON.parse(raw) as Partial<PinFailState>;
    return {
      count: typeof parsed.count === 'number' ? parsed.count : 0,
      until: typeof parsed.until === 'number' ? parsed.until : 0
    };
  } catch {
    return { count: 0, until: 0 };
  }
}

export function getPinCooldownRemainingMs(): number {
  const { until } = readFailState();
  return Math.max(0, until - Date.now());
}

export function recordPinFailure(): number {
  const prev = readFailState();
  const count = prev.count + 1;
  let cooldownMs = 0;
  if (count >= 7) cooldownMs = 30000;
  else if (count >= 6) cooldownMs = 15000;
  else if (count >= 5) cooldownMs = 5000;
  const until = cooldownMs > 0 ? Date.now() + cooldownMs : 0;
  try {
    window.sessionStorage.setItem(PIN_FAIL_KEY, JSON.stringify({ count, until }));
  } catch {
    // ignore
  }
  return cooldownMs;
}

export function resetPinFailures(): void {
  try {
    window.sessionStorage.removeItem(PIN_FAIL_KEY);
  } catch {
    // ignore
  }
}
