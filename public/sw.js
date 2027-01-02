/**
 * Vanhna Hub — Service Worker hợp nhất (Offline-First v1.2.0)
 * - Pre-cache App Shell của Vanhna Hub khi cài đặt.
 * - Hỗ trợ tải trước toàn bộ gói offline (offline-manifest.json) qua PRECACHE_URLS kèm tiến độ.
 * - Ưu tiên mạng (network-first) cho tài liệu HTML/iframe và metadata phiên bản để luôn nhận bản mới.
 * - Không tự skipWaiting() giữa phiên để tránh lệch chunk JS/CSS; đợi người dùng bấm "Cập nhật ngay".
 */

const CACHE_NAME = 'vanhnahub-shell-v1.2.1';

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
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_SHELL))
      .catch(() => {})
      .then(() => {
        // Chỉ tự kích hoạt ngay ở lần cài đầu tiên khi chưa có controller nào
        if (!self.registration.active) {
          return self.skipWaiting();
        }
        return undefined;
      })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('vanhnahub-shell-') && key !== CACHE_NAME)
            .map((oldKey) => caches.delete(oldKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;

  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }

  if (data.type === 'PRECACHE_URLS' && Array.isArray(data.urls)) {
    const cleanUrls = data.urls.filter((u) => typeof u === 'string' && u.startsWith('./') && !u.includes('..'));
    event.waitUntil(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        let done = 0;
        let failed = 0;
        const total = cleanUrls.length;
        const batchSize = 6;

        for (let i = 0; i < total; i += batchSize) {
          const slice = cleanUrls.slice(i, i + batchSize);
          await Promise.all(
            slice.map(async (url) => {
              try {
                const res = await fetch(url, { cache: 'reload' });
                if (res && res.ok) {
                  await cache.put(url, res);
                  done += 1;
                } else {
                  failed += 1;
                }
              } catch (_err) {
                failed += 1;
              }
            })
          );
          if (event.source && 'postMessage' in event.source) {
            event.source.postMessage({
              type: 'PRECACHE_PROGRESS',
              done,
              failed,
              total
            });
          }
        }

        if (event.source && 'postMessage' in event.source) {
          event.source.postMessage({ type: 'PRECACHE_DONE', done, failed, total });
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

  // Tài liệu HTML, iframe ứng dụng con, metadata và manifest offline: ưu tiên mạng để luôn nhận bản mới
  if (
    request.mode === 'navigate' ||
    request.destination === 'document' ||
    request.destination === 'iframe' ||
    url.pathname.endsWith('/vanhnahub-meta.json') ||
    url.pathname.endsWith('/offline-manifest.json')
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
          caches
            .match(request, { ignoreSearch: true })
            .then((cached) => cached || (request.mode === 'navigate' ? caches.match('./index.html') : undefined))
        )
    );
    return;
  }

  // Tài nguyên tĩnh & bundle ứng dụng con: cache-first + làm mới ngầm (stale-while-revalidate)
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
