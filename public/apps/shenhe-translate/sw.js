/**
 * Vanhna Hub managed stub for shenhe-translate.
 * Child Service Workers are disabled inside the Hub to prevent stale cache-first responses
 * and stop child activate handlers from wiping Vanhna Hub's unified offline cache.
 */
const LEGACY_PREFIXES = ["shenhe-translate-"];

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const keys = await caches.keys();
        await Promise.all(
          keys
            .filter((key) => LEGACY_PREFIXES.some((prefix) => key.startsWith(prefix)))
            .map((key) => caches.delete(key))
        );
      } catch (_err) {
        // Ignore cache cleanup errors
      }
      try {
        await self.registration.unregister();
      } catch (_err) {
        // Ignore unregister errors
      }
    })()
  );
});
