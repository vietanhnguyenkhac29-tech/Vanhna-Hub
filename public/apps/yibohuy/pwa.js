/* =====================================================
   YIBOHUY — pwa.js
   Đăng ký Service Worker & nút cài ứng dụng trên navbar
   ===================================================== */

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    ((..._args) => (window.self === window.top ? navigator.serviceWorker.register(..._args) : Promise.resolve({ addEventListener() {}, removeEventListener() {}, update() { return Promise.resolve(); }, unregister() { return Promise.resolve(false); }, installing: null, waiting: null, active: null })))('./sw.js', { scope: './' })
      .then((reg) => {
        reg.addEventListener('updatefound', () => {
          const newSW = reg.installing;
          if (!newSW) return;
          newSW.addEventListener('statechange', () => {
            if (newSW.state === 'installed' && navigator.serviceWorker.controller) {
              showToast('Có phiên bản mới! Tải lại trang để cập nhật.', 5000);
            }
          });
        });
      })
      .catch(() => {});
  });
}

let deferredPrompt = null;
const installBtn = document.getElementById('pwa-install-btn');

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn?.style.setProperty('display', 'inline-flex');
});

installBtn?.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  deferredPrompt = null;
  installBtn.style.display = 'none';
  if (outcome === 'accepted') {
    showToast('Yibohuy đã được cài đặt thành công!', 4000);
  }
});

window.addEventListener('appinstalled', () => {
  if (installBtn) installBtn.style.display = 'none';
  deferredPrompt = null;
});

function showToast(msg, duration = 3000) {
  const existing = document.querySelector('.pwa-toast');
  if (existing) existing.remove();

  const t = document.createElement('div');
  t.className = 'pwa-toast';
  t.setAttribute('role', 'status');
  t.textContent = msg;
  document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => {
    t.classList.remove('show');
    setTimeout(() => t.remove(), 350);
  }, duration);
}
