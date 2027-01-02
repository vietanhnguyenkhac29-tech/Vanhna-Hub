/**
 * VanhOne — Nhận diện Hệ điều hành, Thiết bị & Môi trường thực thi
 * (Trình duyệt Web / PWA đã cài / Desktop Electron / Mobile Capacitor).
 */

export type OsKind = 'windows' | 'macos' | 'linux' | 'android' | 'ios' | 'harmonyos' | 'chromeos' | 'unknown';
export type RuntimeKind = 'web' | 'pwa' | 'electron' | 'capacitor';

export interface PlatformInfo {
  os: OsKind;
  osLabel: string;
  runtime: RuntimeKind;
  isTouchDevice: boolean;
  isStandalone: boolean;
}

declare global {
  interface Window {
    vanhnahubDesktop?: {
      isDesktop: boolean;
      platform: string;
      version: string;
      setThemeBackground?: (hexColor: string) => void;
    };
    Capacitor?: {
      isNativePlatform?: () => boolean;
      getPlatform?: () => string;
    };
  }
}

export function detectOs(userAgent?: string): OsKind {
  const ua = (userAgent ?? (typeof navigator !== 'undefined' ? navigator.userAgent : '')).toLowerCase();
  if (!ua) return 'unknown';
  if (ua.includes('harmonyos') || ua.includes('hms')) return 'harmonyos';
  if (ua.includes('cros')) return 'chromeos';
  if (ua.includes('android')) return 'android';
  if (/iphone|ipad|ipod/.test(ua) || (ua.includes('macintosh') && typeof navigator !== 'undefined' && navigator.maxTouchPoints > 1)) {
    return 'ios';
  }
  if (ua.includes('win')) return 'windows';
  if (ua.includes('mac')) return 'macos';
  if (ua.includes('linux')) return 'linux';
  return 'unknown';
}

export function getOsLabel(os: OsKind): string {
  switch (os) {
    case 'windows':
      return 'Windows';
    case 'macos':
      return 'macOS';
    case 'linux':
      return 'Linux';
    case 'android':
      return 'Android';
    case 'ios':
      return 'iPhone / iPad (iOS)';
    case 'harmonyos':
      return 'HarmonyOS';
    case 'chromeos':
      return 'ChromeOS';
    default:
      return 'Trình duyệt Web';
  }
}

export function detectPlatform(): PlatformInfo {
  const os = detectOs();
  const isElectron = typeof window !== 'undefined' && Boolean(window.vanhnahubDesktop?.isDesktop);
  const isCapacitor =
    typeof window !== 'undefined' && Boolean(window.Capacitor?.isNativePlatform?.());
  const isStandalone =
    typeof window !== 'undefined' &&
    ((typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches) ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true);

  let runtime: RuntimeKind = 'web';
  if (isElectron) runtime = 'electron';
  else if (isCapacitor) runtime = 'capacitor';
  else if (isStandalone) runtime = 'pwa';

  const isTouchDevice =
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(pointer: coarse)').matches || navigator.maxTouchPoints > 0);

  return {
    os,
    osLabel: getOsLabel(os),
    runtime,
    isTouchDevice,
    isStandalone: isStandalone || isElectron || isCapacitor
  };
}
