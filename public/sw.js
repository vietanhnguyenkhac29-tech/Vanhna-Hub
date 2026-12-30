/**
 * Vanhna Hub — Service Worker hợp nhất (Offline-First)
 * - Pre-cache App Shell của Vanhna Hub ngay khi cài đặt.
 * - Runtime cache (stale-while-revalidate) cho mọi asset thuộc /apps/vanhmico/ và /apps/cleanbox/
 *   cùng file JS/CSS/font build bởi Vite.
 * - Hỗ trợ lệnh từ UI: SKIP_WAITING, PRECACHE_URLS.
 */

const CACHE_NAME = 'vanhnahub-shell-v1.1.3';

const CORE_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './theme-bootstrap.js',
  './icons/icon.svg',
  './icons/favicon-96.png',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_SHELL)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith('vanhnahub-shell-') && key !== CACHE_NAME)
          .map((oldKey) => caches.delete(oldKey))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;

  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }

  if (data.type === 'PRECACHE_URLS' && Array.isArray(data.urls)) {
    event.waitUntil(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        let done = 0;
        for (const url of data.urls) {
          if (typeof url !== 'string' || !url.startsWith('./')) continue;
          try {
            const res = await fetch(url, { cache: 'reload' });
            if (res && res.ok) {
              await cache.put(url, res);
              done += 1;
            }
          } catch (_err) {
            // Bỏ qua asset lẻ nếu offline giữa chừng
          }
        }
        if (event.source && 'postMessage' in event.source) {
          event.source.postMessage({ type: 'PRECACHE_DONE', done, total: data.urls.length });
        }
      })()
    );
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Điều hướng HTML (kể cả iframe ứng dụng con & metadata phiên bản): ưu tiên mạng để luôn nhận bản mới
  if (
    request.mode === 'navigate' ||
    request.destination === 'document' ||
    request.destination === 'iframe' ||
    url.pathname.endsWith('/vanhnahub-meta.json')
  ) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(request).then((cached) => cached || caches.match('./index.html'))
        )
    );
    return;
  }

  // Tài nguyên tĩnh & ứng dụng con: cache-first + làm mới ngầm
  event.respondWith(
    caches.match(request).then((cached) => {
      const fetchPromise = fetch(request)
        .then((res) => {
          if (res && res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return res;
        })
        .catch(() => cached);

      return cached || fetchPromise;
    })
  );
});
