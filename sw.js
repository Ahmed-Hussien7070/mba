const V = 'mba-review-v4';
const FILES = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable-512.png",
  "./downloads/review-fn.docx",
  "./downloads/review-fn.pdf",
  "./downloads/review-hr.docx",
  "./downloads/review-hr.pdf",
  "./downloads/review-is.docx",
  "./downloads/review-is.pdf",
  "./downloads/review-mk.docx",
  "./downloads/review-mk.pdf"
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// network-first for the page (so updates reach everyone), cache fallback offline
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    fetch(r.url, {cache: 'no-store'}).then(res => {
      const copy = res.clone();
      caches.open(V).then(c => c.put(r, copy));
      return res;
    }).catch(() => caches.match(r, {ignoreSearch: true}).then(m => m || caches.match('./index.html')))
  );
});
