// Bewaart de pagina en de scripts, zodat de app snel start.
// Het model van Teachable Machine en de camera blijven altijd live.
const CACHE = 'ai-afstandsbediening-v2';
const SHELL = ['./', 'index.html', 'manifest.json', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const eigen = url.origin === self.location.origin;
  const cdn = url.hostname === 'cdn.jsdelivr.net';
  if (!eigen && !cdn) return; // Teachable Machine-modellen en alles anders: niet bewaren

  if (cdn) {
    // Scripts met een vast versienummer: eerst uit de bewaarplek.
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      const kopie = res.clone();
      caches.open(CACHE).then((c) => c.put(req, kopie));
      return res;
    })));
    return;
  }
  // Eigen bestanden: eerst het netwerk (nieuwste versie), anders de bewaarde kopie.
  e.respondWith(fetch(req).then((res) => {
    const kopie = res.clone();
    caches.open(CACHE).then((c) => c.put(req, kopie));
    return res;
  }).catch(() => caches.match(req).then((hit) => hit || caches.match('index.html'))));
});
