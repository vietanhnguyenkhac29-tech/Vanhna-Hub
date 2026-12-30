/**
 * Vanhna Hub — Cầu nối đồng bộ không xâm lấn sang VANHMICO & CleanBox.
 * KHÔNG chỉnh sửa mã nguồn gốc của 2 ứng dụng con; chỉ ghi đúng key hợp lệ
 * mà chúng vốn hỗ trợ sẵn (`vanhmico.settings.v1`, `cleanbox-theme`).
 */

import { HubSettings, ResolvedTheme, resolveTheme, safeGetItem, safeSetItem } from './storage';

export function syncPreferencesToChildApps(settings: HubSettings): boolean {
  if (!settings.syncThemeToApps) return false;

  const resolved: ResolvedTheme = resolveTheme(settings.theme);
  let changed = false;

  // 1. CleanBox: hỗ trợ 'light' | 'dark' trong localStorage['cleanbox-theme']
  const cbTheme = resolved === 'dusk' ? 'dark' : 'light';
  if (safeGetItem('cleanbox-theme') !== cbTheme) {
    safeSetItem('cleanbox-theme', cbTheme);
    changed = true;
  }

  // 2. VANHMICO: hỗ trợ fontScale ('normal' | 'large' | 'xlarge') và reduceMotion
  try {
    const rawVanh = safeGetItem('vanhmico.settings.v1');
    const vanh = rawVanh ? (JSON.parse(rawVanh) as Record<string, unknown>) : {};
    if (vanh.fontScale !== settings.fontScale || vanh.reduceMotion !== settings.reduceMotion) {
      safeSetItem(
        'vanhmico.settings.v1',
        JSON.stringify({
          ...vanh,
          fontScale: settings.fontScale,
          reduceMotion: settings.reduceMotion
        })
      );
      changed = true;
    }
  } catch {
    // Bỏ qua nhẹ nhàng nếu JSON cũ lỗi
  }

  return changed;
}
