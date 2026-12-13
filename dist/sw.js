/* BreakVerso: deixa o app funcionando offline.
   Busca primeiro na rede (assim suas edições aparecem ao atualizar) e usa a cópia salva sem internet. */
const CACHE = 'breakverso-v12';
const FILES = ['./', 'index.html', 'style.css', 'dados.js', 'i18n.js', 'app.js', 'peerjs.min.js', 'hero.webp',
  'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-512-maskable.png',
  'privacidade.html'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('index.html')))
  );
});
