// ============================================================================
// sw.js — JeetOS Offline App Shell Service Worker (versioned cache)
// ============================================================================

const CACHE_VERSION = 'jeet-os-v2';
const SHELL_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './data.js',
  './404.html',
  './tests.html',
  './tests.js',
  './manifest.webmanifest',
  './assets/og-share.svg',
  './assets/fonts/space-grotesk-latin-500-normal.woff2',
  './assets/fonts/space-grotesk-latin-700-normal.woff2',
  './assets/fonts/jetbrains-mono-latin-400-normal.woff2',
  './assets/fonts/jetbrains-mono-latin-500-normal.woff2',
  './assets/fonts/jetbrains-mono-latin-700-normal.woff2',
  './modules/a11y.js',
  './modules/blueprint.js',
  './modules/credentials.js',
  './modules/dsa-lab.js',
  './modules/emu8085.js',
  './modules/i18n.js',
  './modules/journey-contact.js',
  './modules/kernel-log.js',
  './modules/logiclab.js',
  './modules/oslab.js',
  './modules/paging.js',
  './modules/palette.js',
  './modules/resume.js',
  './modules/scheduler.js',
  './modules/taskmgr.js',
  './modules/terminal.js',
  './modules/theme.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(SHELL_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const clone = res.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(req, clone));
          }
          return res;
        })
        .catch(() => {
          if (req.mode === 'navigate') {
            return caches.match('./index.html');
          }
          return new Response('Offline', { status: 503 });
        });
    })
  );
});
