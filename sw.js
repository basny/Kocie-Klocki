/* Kocie klocki: działanie bez internetu. Strona: najpierw sieć (świeża wersja), ale najwyżej 2 s, potem pamięć; nowa wersja dociąga się w tle na następny raz.
   Grafiki i czcionki: najpierw pamięć. Paczki głosu (glos/*.mp3) pobiera i pamięta sama strona w osobnym magazynie GLOS. */
const C = 'kocie-klocki-v2', GLOS = 'kocie-glos';
const CORE = ['./', 'index.html', 'glos/spis.json', 'manifest.webmanifest', 'apple-touch-icon.png', 'icon-512.png',
  ...['dom-1', 'dom-2', 'dom-3', 'dom-4', 'dom-5', 'dom-6', 'dom-7', 'kot-bialy', 'kot-czarny', 'kot-laciaty', 'kot-szary',
    'kotek-klocek', 'kotek-macha', 'kotek-mysli', 'kotek-radosny', 'kotek-spi', 'mapa', 'miska', 'rybka',
    'tlo-budowa', 'tlo-kuchnia', 'tlo-park', 'tlo-pracownia'].map(n => `img/${n}.webp`)];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && k !== GLOS).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  if (/\/glos\/.*\.mp3$/.test(r.url)) return;
  const page = r.mode === 'navigate' || r.url.endsWith('.html') || r.url.endsWith('spis.json');
  const put = res => { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); e.waitUntil(caches.open(C).then(c => c.put(r, cp))); } return res; };
  const net = () => { const n = fetch(r).then(put); e.waitUntil(n.catch(() => {})); return n; };
  const late = f => new Promise(ok => setTimeout(ok, 2000)).then(f);
  if (page) {
    const saved = () => caches.match(r).then(x => x || (r.mode === 'navigate' ? caches.match('index.html') : Response.error())), n = net();
    e.respondWith(Promise.race([n, late(saved).then(x => x || n)]).catch(saved));
  } else e.respondWith(caches.match(r).then(x => x || (new URL(r.url).origin === location.origin ? net()
    : Promise.race([net(), late(() => Response.error())])))); /* czcionka z innego serwera nie może wstrzymać gry */
});
