/**
 * Vanhna Hub — Service Worker hợp nhất (Offline-First)
 * - Pre-cache App Shell của Vanhna Hub ngay khi cài đặt.
 * - Network-first cho HTML/JS/CSS/JSON/iframe/meta để luôn nhận trọn bộ bản cập nhật mới nhất
 *   (tránh lỗi cập nhật nửa vời do lệch cache giữa HTML mới và JS/CSS cũ) và tự dùng cache khi mất mạng.
 * - Stale-while-revalidate cho tài nguyên tĩnh (ảnh, icon, font, audio, wasm).
 * - Hỗ trợ lệnh từ UI: SKIP_WAITING, PRECACHE_URLS.
 */

const CACHE_NAME = 'vanhnahub-shell-v1.2.0';
const LEGACY_CHILD_CACHE_PREFIXES = [
  'vanhmico-cache-',
  'cleanbox-cache-',
  'shenhe-translate-',
  'yibohuy-',
  'hosheno-'
];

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
          .filter(
            (key) =>
              (key.startsWith('vanhnahub-shell-') && key !== CACHE_NAME) ||
              LEGACY_CHILD_CACHE_PREFIXES.some((prefix) => key.startsWith(prefix))
          )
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

function isCodeOrMetaRequest(request, url) {
  if (
    request.mode === 'navigate' ||
    request.destination === 'document' ||
    request.destination === 'iframe' ||
    request.destination === 'script' ||
    request.destination === 'style'
  ) {
    return true;
  }
  return /\.(html|js|mjs|css|json|webmanifest)$/i.test(url.pathname);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // HTML, JS, CSS, JSON & iframe ứng dụng con: network-first để luôn đồng bộ bản mới trọn vẹn
  if (isCodeOrMetaRequest(request, url)) {
    event.respondWith(
      fetch(request, { cache: 'no-cache' })
        .then((res) => {
          if (res && res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(request, { ignoreSearch: true }).then((cached) => {
            if (cached) return cached;
            if (request.mode === 'navigate' || request.destination === 'document') {
              return caches.match('./index.html');
            }
            return new Response('Offline', {
              status: 503,
              statusText: 'Service Unavailable',
              headers: { 'Content-Type': 'text/plain; charset=utf-8' }
            });
          })
        )
    );
    return;
  }

  // Tài nguyên media tĩnh (ảnh, icon, font, audio, wasm): cache-first + làm mới ngầm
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
