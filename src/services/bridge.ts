/**
 * Vanhna Hub — Cầu nối đồng bộ không xâm lấn sang toàn bộ ứng dụng con
 * (CleanBox, VANHMICO, Hosheno, Shenhe Translate, Guana + chuẩn postMessage cho app tương lai).
 * KHÔNG sửa mã nguồn upstream; chỉ ghi đúng key hợp lệ và cập nhật DOM iframe same-origin tức thì.
 */

import { EcosystemApp, INSTALLED_APPS } from '../config/apps.registry';
import { HubSettings, ResolvedTheme, resolveTheme, safeGetItem, safeSetItem } from './storage';

const GUANA_LIGHT_PREF_KEY = 'vanhnahub.guana-light-theme.v1';
const GUANA_LIGHT_THEMES = new Set(['coral', 'ocean', 'forest', 'lavender']);

function resolveGuanaTheme(isDark: boolean): string {
  const current = safeGetItem('guana_theme_v1');
  if (isDark) {
    if (current && GUANA_LIGHT_THEMES.has(current)) {
      safeSetItem(GUANA_LIGHT_PREF_KEY, current);
    }
    return 'dark';
  }
  const savedLight = safeGetItem(GUANA_LIGHT_PREF_KEY);
  return savedLight && GUANA_LIGHT_THEMES.has(savedLight) ? savedLight : 'coral';
}

export function syncPreferencesToChildApps(settings: HubSettings): boolean {
  if (!settings.syncThemeToApps) return false;

  const resolved: ResolvedTheme = resolveTheme(settings.theme);
  const isDark = resolved === 'dusk';
  let changed = false;

  for (const app of INSTALLED_APPS) {
    switch (app.themeAdapter) {
      case 'cleanbox': {
        const next = isDark ? 'dark' : 'light';
        if (safeGetItem('cleanbox-theme') !== next) {
          safeSetItem('cleanbox-theme', next);
          changed = true;
        }
        break;
      }
      case 'hosheno': {
        const hoshenoThemeMap: Record<ResolvedTheme, string> = {
          linen: 'cream',
          sepia: 'sepia',
          mist: 'sage',
          dusk: 'slate'
        };
        const next = hoshenoThemeMap[resolved] || (isDark ? 'slate' : 'cream');
        if (safeGetItem('hosheno_theme') !== next) {
          safeSetItem('hosheno_theme', next);
          changed = true;
        }
        break;
      }
      case 'shenhe': {
        try {
          const raw = safeGetItem('shenheSettings');
          const cur = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
          if (cur.darkMode !== isDark || cur.reducedFx !== settings.reduceMotion) {
            safeSetItem(
              'shenheSettings',
              JSON.stringify({
                ...cur,
                darkMode: isDark,
                reducedFx: settings.reduceMotion
              })
            );
            changed = true;
          }
        } catch {
          // ignore corrupted legacy json
        }
        break;
      }
      case 'vanhmico': {
        try {
          const raw = safeGetItem('vanhmico.settings.v1');
          const cur = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
          if (
            cur.fontScale !== settings.fontScale ||
            cur.reduceMotion !== settings.reduceMotion ||
            cur.highContrast !== settings.highContrast
          ) {
            safeSetItem(
              'vanhmico.settings.v1',
              JSON.stringify({
                ...cur,
                fontScale: settings.fontScale,
                reduceMotion: settings.reduceMotion,
                highContrast: settings.highContrast
              })
            );
            changed = true;
          }
        } catch {
          // ignore
        }
        break;
      }
      case 'guana': {
        const targetTheme = resolveGuanaTheme(isDark);
        if (safeGetItem('guana_theme_v1') !== targetTheme) {
          safeSetItem('guana_theme_v1', targetTheme);
          changed = true;
        }
        const guanaFontScale = settings.fontScale === 'normal' ? 'md' : 'lg';
        try {
          const raw = safeGetItem('guana_prefs_v1');
          const cur = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
          if (
            cur.fontScale !== guanaFontScale ||
            cur.reducedMotion !== settings.reduceMotion ||
            cur.highContrast !== settings.highContrast
          ) {
            safeSetItem(
              'guana_prefs_v1',
              JSON.stringify({
                ...cur,
                fontScale: guanaFontScale,
                reducedMotion: settings.reduceMotion,
                highContrast: settings.highContrast
              })
            );
            changed = true;
          }
        } catch {
          // ignore
        }
        break;
      }
      default:
        break;
    }
  }

  return changed;
}

/**
 * Áp dụng ngay lập tức theme/fontScale/contrast vào iframe đang mở (same-origin)
 * mà không cần reload hay làm mất dữ liệu đang nhập dở.
 */
export function applyLivePreferencesToIframe(
  iframe: HTMLIFrameElement | null,
  app: EcosystemApp,
  settings: HubSettings
): void {
  if (!iframe || !settings.syncThemeToApps) return;
  const resolved = resolveTheme(settings.theme);
  const isDark = resolved === 'dusk';

  try {
    iframe.contentWindow?.postMessage(
      {
        type: 'vanhnahub:preferences',
        theme: resolved,
        isDark,
        fontScale: settings.fontScale,
        reduceMotion: settings.reduceMotion,
        highContrast: settings.highContrast
      },
      window.location.origin
    );
  } catch {
    // ignore cross-origin live mode
  }

  try {
    const doc = iframe.contentDocument;
    if (!doc || !doc.documentElement) return;

    if (app.themeAdapter === 'cleanbox') {
      doc.documentElement.classList.toggle('dark', isDark);
    } else if (app.themeAdapter === 'hosheno') {
      const hoshenoThemeMap: Record<ResolvedTheme, string> = {
        linen: 'cream',
        sepia: 'sepia',
        mist: 'sage',
        dusk: 'slate'
      };
      doc.documentElement.setAttribute('data-theme', hoshenoThemeMap[resolved] || (isDark ? 'slate' : 'cream'));
    } else if (app.themeAdapter === 'shenhe') {
      doc.body?.classList.toggle('dark-mode', isDark);
    } else if (app.themeAdapter === 'guana') {
      const target = resolveGuanaTheme(isDark);
      const guanaFontScale = settings.fontScale === 'normal' ? 'md' : 'lg';
      doc.documentElement.setAttribute('data-theme', target);
      doc.documentElement.setAttribute('data-font-scale', guanaFontScale);
      if (settings.reduceMotion) doc.documentElement.setAttribute('data-reduced-motion', 'true');
      else doc.documentElement.removeAttribute('data-reduced-motion');
      if (settings.highContrast) doc.documentElement.setAttribute('data-high-contrast', 'true');
      else doc.documentElement.removeAttribute('data-high-contrast');
    } else if (app.themeAdapter === 'vanhmico') {
      doc.documentElement.setAttribute('data-font-scale', settings.fontScale);
      if (settings.reduceMotion) doc.documentElement.setAttribute('data-reduce-motion', 'true');
      else doc.documentElement.removeAttribute('data-reduce-motion');
    }
  } catch {
    // Bỏ qua an toàn khi iframe ở origin khác (chế độ live fallback)
  }
}
