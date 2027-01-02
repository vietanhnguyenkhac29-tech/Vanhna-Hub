/**
 * Khởi tạo theme / cỡ chữ / mật độ / độ tương phản sớm trước khi React mount
 * để chống nháy trắng màn hình (FOUC) trên Web, PWA, Electron và Capacitor.
 */
(function () {
  var THEME_COLORS = {
    linen: '#f5f2eb',
    sepia: '#f1e8d4',
    mist: '#eef3f5',
    dusk: '#1c2321'
  };

  try {
    var raw = window.localStorage.getItem('vanhnahub.settings.v1');
    var parsed = raw ? JSON.parse(raw) : {};
    var theme = parsed.theme;

    if (!theme || theme === 'auto') {
      var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      theme = prefersDark ? 'dusk' : 'linen';
    }
    if (theme !== 'linen' && theme !== 'sepia' && theme !== 'mist' && theme !== 'dusk') {
      theme = 'linen';
    }

    var density = parsed.density === 'cozy' ? 'cozy' : 'airy';
    var fontScale = ['normal', 'large', 'xlarge'].indexOf(parsed.fontScale) >= 0 ? parsed.fontScale : 'normal';
    var reduceMotion = Boolean(parsed.reduceMotion);
    var highContrast = Boolean(parsed.highContrast);

    var root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-density', density);
    root.setAttribute('data-font-scale', fontScale);
    if (reduceMotion) root.setAttribute('data-reduce-motion', 'true');
    if (highContrast) root.setAttribute('data-contrast', 'high');

    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', THEME_COLORS[theme] || '#f5f2eb');
    }
    root.style.colorScheme = theme === 'dusk' ? 'dark' : 'light';
  } catch (_err) {
    document.documentElement.setAttribute('data-theme', 'linen');
  }
})();
