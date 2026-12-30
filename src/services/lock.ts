/**
 * Vanhna Hub — Tiện ích Khóa Đồng hành (Companion Lock)
 * Bảo vệ khi đưa thiết bị cho trẻ nhỏ hoặc người nhà sử dụng (ví dụ trong Bảng AAC).
 * Mã PIN tùy chọn chỉ lưu dạng băm SHA-256 kèm salt ngẫu nhiên bằng Web Crypto API.
 */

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
  // Fallback cực hiếm khi chạy ở context không hỗ trợ crypto.subtle
  throw new Error('Trình duyệt hiện tại không hỗ trợ Web Crypto API để đặt mã PIN.');
}

export async function verifyPin(pin: string, salt: string, expectedHash: string): Promise<boolean> {
  if (!pin || !salt || !expectedHash) return false;
  try {
    const actual = await hashPin(pin, salt);
    if (actual.length !== expectedHash.length) return false;
    // So sánh hằng thời gian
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
