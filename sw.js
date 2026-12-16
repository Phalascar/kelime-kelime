/* İnternetsiz çalışma. Sürüm damgalarını paketle.mjs yazar. */
const APP = 'kk-app-feba09dbf1', VERI = 'kk-veri-c86590653a';
const DOSYA = ["./","uygulama.js","kok.js","metin.js","tarama.js","app.js","pdf-isci.js","ocr-isci.js","manifest.webmanifest","simge-180.png","simge-192.png","simge-512.png","simge-maske-512.png"];
const BUYUK = /\/(sozluk\.json|eng\.traineddata\.gz)$/;
const DIS = /^https:\/\/(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
self.addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.addAll(DOSYA.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('kk-') && k !== APP && k !== VERI) await caches.delete(k);
  await self.clients.claim();
})()));
async function once(ad, url, dis) { // önce telefondaki kopya, yoksa internet
  const c = await caches.open(ad), v = await c.match(url); if (v) return v;
  const r = await fetch(url, dis ? { mode: 'cors', credentials: 'omit' } : {}); if (r.ok) await c.put(url, r.clone()); return r;
}
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET') return;
  if (DIS.test(q.url)) return e.respondWith(once(VERI, q.url, true));
  const u = new URL(q.url); u.search = u.hash = ''; if (!u.href.startsWith(self.registration.scope)) return;
  if (BUYUK.test(u.pathname)) return e.respondWith(once(VERI, u.href));
  if (q.mode === 'navigate' && u.href === self.registration.scope) return e.respondWith(once(APP, u.href));
  e.respondWith(caches.open(APP).then(c => c.match(u.href)).then(v => v || fetch(q)));
});
