const V = 'mba-review-v71';
const FILES = ["./", "./index.html", "./studio.html", "./studio.webmanifest", "./icons/studio-192.png", "./icons/studio-512.png", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/maskable-512.png", "./icons/apple-touch-icon.png", "./pdfs/f1.pdf", "./pdfs/f2.pdf", "./pdfs/fa1.pdf", "./pdfs/fa2.pdf", "./pdfs/fg1.pdf", "./pdfs/fg2.pdf", "./pdfs/fg3.pdf", "./pdfs/ia1.pdf", "./pdfs/ia2.pdf", "./pdfs/im1.pdf", "./pdfs/im2.pdf", "./pdfs/im3.pdf", "./pdfs/im4.pdf", "./pdfs/in1.pdf", "./pdfs/in2.pdf", "./pdfs/mm1.pdf", "./pdfs/mm2.pdf", "./pdfs/mm3.pdf", "./pdfs/ms1.pdf", "./pdfs/ms2.pdf", "./pdfs/ms3.pdf", "./pdfs/n1.pdf", "./pdfs/n2.pdf", "./pages/f1-1.webp", "./pages/f1-2.webp", "./pages/f1-3.webp", "./pages/f2-1.webp", "./pages/f2-2.webp", "./pages/f2-3.webp", "./pages/fa1-1.webp", "./pages/fa1-2.webp", "./pages/fa1-3.webp", "./pages/fa2-1.webp", "./pages/fa2-2.webp", "./pages/fa2-3.webp", "./pages/fa2-4.webp", "./pages/fg1-1.webp", "./pages/fg1-2.webp", "./pages/fg1-3.webp", "./pages/fg1-4.webp", "./pages/fg2-1.webp", "./pages/fg2-2.webp", "./pages/fg3-1.webp", "./pages/fg3-2.webp", "./pages/ia1-1.webp", "./pages/ia1-2.webp", "./pages/ia2-1.webp", "./pages/ia2-2.webp", "./pages/ia2-3.webp", "./pages/ia2-4.webp", "./pages/ia2-5.webp", "./pages/ia2-6.webp", "./pages/ia2-7.webp", "./pages/ia2-8.webp", "./pages/im1-1.webp", "./pages/im1-2.webp", "./pages/im2-1.webp", "./pages/im2-2.webp", "./pages/im2-3.webp", "./pages/im3-1.webp", "./pages/im3-2.webp", "./pages/im3-3.webp", "./pages/im4-1.webp", "./pages/im4-2.webp", "./pages/im4-3.webp", "./pages/im4-4.webp", "./pages/in1-1.webp", "./pages/in1-2.webp", "./pages/in1-3.webp", "./pages/in2-1.webp", "./pages/in2-2.webp", "./pages/mm1-1.webp", "./pages/mm1-2.webp", "./pages/mm1-3.webp", "./pages/mm2-1.webp", "./pages/mm2-2.webp", "./pages/mm3-1.webp", "./pages/mm3-2.webp", "./pages/mm3-3.webp", "./pages/ms1-1.webp", "./pages/ms1-2.webp", "./pages/ms1-3.webp", "./pages/ms1-4.webp", "./pages/ms2-1.webp", "./pages/ms2-2.webp", "./pages/ms2-3.webp", "./pages/ms3-1.webp", "./pages/ms3-2.webp", "./pages/n1-1.webp", "./pages/n1-2.webp", "./pages/n1-3.webp", "./pages/n2-1.webp", "./pages/n2-2.webp", "./pages/n2-3.webp", "./pages/n2-4.webp"];
// كل ملف يتحفظ لوحده، عشان لو ملف ناقص ميوقفش الباقي
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.add('./index.html').then(() => Promise.all(FILES.map(u => c.add(u).catch(() => {}))))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// الصفحة: النت الأول لمدة 3 ثواني وبعدين النسخة المحفوظة. باقي الملفات: المحفوظ الأول
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method === 'GET' && /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(r.url)) {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { const copy = res.clone(); caches.open(V).then(c => c.put(r, copy)); return res; })));
    return;
  }
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const net = () => fetch(r.url, {cache: 'no-store'}).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(V).then(c => c.put(r.url, copy)); }
    return res;
  });
  const saved = () => caches.match(r.url, {ignoreSearch: true});
  if (r.mode === 'navigate') {
    const page = () => saved().then(m => m || caches.match('./index.html'));
    const n = net();
    e.waitUntil(n.catch(() => {}));
    e.respondWith(Promise.race([n, new Promise((ok, no) => setTimeout(no, 3000))])
      .then(res => res.ok ? res : page().then(m => m || res))
      .catch(() => page().then(m => m || n)));
  } else {
    e.respondWith(saved().then(m => m || net()));
  }
});
