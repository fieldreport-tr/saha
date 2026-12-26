// Cevrimdisi: once internetten dener (en guncel), olmazsa son kaydedilen surumu acar.
const C = 'saha-v2', ROOT = new URL('./', self.registration.scope).href;
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['./', './manifest.webmanifest', './icon-192.png', './icon-512.png']))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const u = new URL(r.url); u.search = ''; u.hash = '';
  const key = r.mode === 'navigate' ? (u.href === ROOT || u.href === ROOT + 'index.html' ? ROOT : u.href) : r;  // benchmark.html kendi adıyla saklanır
  const net = fetch(r, {cache: 'no-store'}).then(res => { if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(key, cp)); } return res; });
  const yedek = () => caches.match(key).then(m => m || caches.match(ROOT));
  e.respondWith(new Promise(ok => {
    let bitti = false;
    const t = setTimeout(() => yedek().then(m => { if (m && !bitti) { bitti = true; ok(m); } }), 6000);
    net.then(res => { if (!bitti) { bitti = true; clearTimeout(t); ok(res); } })
       .catch(() => yedek().then(m => { if (!bitti) { bitti = true; clearTimeout(t); ok(m || Response.error()); } }));
  }));
});
