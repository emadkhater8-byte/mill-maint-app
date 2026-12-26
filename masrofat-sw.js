// خدمة تشغيل برنامج المصروفات بدون إنترنت — نطاقها masrofat.html فقط ولا تؤثر على باقي البرامج في نفس المستودع
const CACHE = 'masrofat-v2';
const CORE = ['./masrofat.html', './masrofat.webmanifest', './icons/masrofat-v2-192.png', './icons/masrofat-v2-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('masrofat-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // الخطوط من جوجل: من الكاش أولاً
  if (url.hostname.includes('fonts.g')) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res;
    }).catch(() => hit)));
    return;
  }
  if (url.origin !== self.location.origin) return;
  // الصفحة: من الشبكة أولاً عشان التحديثات توصل، ومن الكاش لو مفيش نت
  e.respondWith(fetch(req).then(res => {
    if (res && res.status === 200) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true })));
});
