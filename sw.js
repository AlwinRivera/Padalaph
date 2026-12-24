/* PadalaPH service worker: opens the wallet fast and keeps QR images available offline. */
const VERSION = 'v223-2026-12-24';
const SHELL = 'shell-' + VERSION;
const IMAGES = 'qr-images-v2';
const SHELL_FILES = [
  '/app',
  '/assets/style.css', '/assets/common.js', '/assets/config.js', '/assets/telemetry.js', '/assets/favicon.svg',
  '/assets/vendor/supabase.js', '/assets/vendor/qrcode.js', '/assets/vendor/jsQR.js',
  '/manifest.webmanifest', '/assets/icons/icon-192.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(SHELL_FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => (k.startsWith('shell-') && k !== SHELL) || k === 'qr-images-v1').map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // QR images live at unique, never-reused paths: cache first.
  if (url.pathname.includes('/storage/v1/object/public/qr-images/')) {
    e.respondWith(caches.open(IMAGES).then(async (c) => {
      const hit = await c.match(req);
      // An opaque copy can't serve code that reads pixels (signs, crops); refetch in that case.
      if (hit && !(req.mode === 'cors' && hit.type === 'opaque')) return hit;
      const res = await fetch(req);
      if (res.ok) c.put(req, res.clone());
      return res;
    }));
    return;
  }

  if (url.origin !== location.origin) return;

  // Pages: network first so updates land, cache as fallback for weak signal.
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((res) => {
      if (res.ok && url.pathname === '/app') caches.open(SHELL).then((c) => c.put('/app', res.clone()));
      return res;
    }).catch(async () => (await caches.match(url.pathname === '/app' ? '/app' : req)) || caches.match('/app')));
    return;
  }

  // Our own code changes with every deploy: always try the network first, so a new page never runs old code.
  if (/^\/assets\/[^/]+\.(js|css)$/.test(url.pathname)) {
    e.respondWith(fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(SHELL).then((c) => c.put(req, copy)); }
      return res;
    }).catch(async () => (await caches.match(req)) || Response.error()));
    return;
  }

  // Libraries, fonts, icons: serve cached, refresh in the background.
  if (url.pathname.startsWith('/assets/') || url.pathname === '/manifest.webmanifest') {
    e.respondWith(caches.open(SHELL).then(async (c) => {
      const hit = await c.match(req);
      const fresh = fetch(req).then((res) => { if (res.ok) c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || fresh;
    }));
  }
});
