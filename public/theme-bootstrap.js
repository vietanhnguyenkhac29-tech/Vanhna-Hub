/**
 * Khởi tạo theme / cỡ chữ / mật độ sớm trước khi React mount
 * để chống nháy trắng màn hình (FOUC) khi mở ứng dụng.
 */
(function () {
  var THEME_COLORS = {
    linen: '#f6f4ef',
    sepia: '#f2ead8',
    dusk: '#222826'
  };

  try {
    var raw = window.localStorage.getItem('vanhnahub.settings.v1');
    var parsed = raw ? JSON.parse(raw) : {};
    var theme = parsed.theme;

    if (!theme || theme === 'auto') {
      var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      theme = prefersDark ? 'dusk' : 'linen';
    }
    if (theme !== 'linen' && theme !== 'sepia' && theme !== 'dusk') {
      theme = 'linen';
    }

    var density = parsed.density === 'cozy' ? 'cozy' : 'airy';
    var fontScale = ['normal', 'large', 'xlarge'].indexOf(parsed.fontScale) >= 0 ? parsed.fontScale : 'normal';
    var reduceMotion = Boolean(parsed.reduceMotion);

    var root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-density', density);
    root.setAttribute('data-font-scale', fontScale);
    if (reduceMotion) root.setAttribute('data-reduce-motion', 'true');

    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', THEME_COLORS[theme] || '#f6f4ef');
    }
  } catch (_err) {
    document.documentElement.setAttribute('data-theme', 'linen');
  }
})();
