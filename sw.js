const CACHE_NAME = 'casa-expenses-v44';
const STATIC_ASSETS = [
  './fonts/SchibstedGrotesk-Variable.woff2',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
];
// anything outside APP_SHELL is served cache first, so new scripts must live here
const APP_SHELL = ['./', './index.html', './styles.css', './app.js', './voice.js', './search.js', './ask.js', './stats.js', './home.js', './settings.js', './convert.js', './manifest.json'];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  // From Pluty (19 October 2026), ported 18 December 2026. One version is one complete set.
  // Every file is fetched past the browser's own cache, and a file that is not a clean answer
  // from this site (an error, a hotel wifi login page, a redirect) fails the whole install,
  // so the version already on the phone stays in use.
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => Promise.all([...STATIC_ASSETS, ...APP_SHELL].map(async (path) => {
    const response = await fetch(new Request(path, { cache: 'reload' }));
    if (!response.ok || response.type !== 'basic' || response.redirected) throw new Error('bad answer for ' + path);
    await cache.put(path, response);
  }))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const isAppShell = APP_SHELL.some((path) => event.request.url.split('?')[0].endsWith(path.replace('./', '/')));

  if (isAppShell) {
    // The app opens from the set of its own version only. Until v39 each file came from the
    // network first, so on a slow connection a phone could wait for every file, or get a new
    // page with an old script. An update now comes as a new sw.js: it installs the whole new
    // set, takes over, and the app reloads once (registerServiceWorker in app.js), never
    // under an open sheet.
    event.respondWith(caches.open(CACHE_NAME).then(async (cache) => {
      const hit = await cache.match(event.request, { ignoreSearch: true });
      if (hit) return hit;
      const response = await fetch(event.request);
      if (response.ok && response.type === 'basic' && !response.redirected) cache.put(event.request, response.clone());
      return response;
    }));
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
