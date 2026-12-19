/* Kocie klocki: działanie bez internetu. Strona: najpierw sieć (świeża wersja), grafiki i czcionki: najpierw pamięć. */
const C = 'kocie-klocki-v2';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'apple-touch-icon.png', 'icon-512.png',
  ...['dom-1', 'dom-2', 'dom-3', 'dom-4', 'dom-5', 'dom-6', 'dom-7', 'kot-bialy', 'kot-czarny', 'kot-laciaty', 'kot-szary',
    'kotek-klocek', 'kotek-macha', 'kotek-mysli', 'kotek-radosny', 'kotek-spi', 'mapa', 'miska', 'rybka',
    'tlo-budowa', 'tlo-kuchnia', 'tlo-park', 'tlo-pracownia'].map(n => `img/${n}.webp`)];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const page = r.mode === 'navigate' || r.url.endsWith('.html');
  const put = res => { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); } return res; };
  e.respondWith(page
    ? fetch(r).then(put).catch(() => caches.match(r).then(x => x || caches.match('index.html')))
    : caches.match(r).then(x => x || fetch(r).then(put)));
});
