// ソフトテニス スコアノート Service Worker
// アプリを更新したら VERSION の数字を上げると、新しい版に切りかわります。
const VERSION = 'v65';
const APP = 'stn-app-' + VERSION;
const FONTS = 'stn-fonts';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './js/core.js', './js/words.js', './js/rules.js', './js/analysis.js', './js/store.js', './js/ui.js', './js/main.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(APP).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k.startsWith('stn-app-') && k !== APP).map(k => caches.delete(k))
  )).then(() => self.clients.claim()));
});

// 保存分が消えていたら（ほかのアプリの古い版が消すことがある）、つながったときに1組まるごと取り直す
const heal = async () => {
  const c = await caches.open(APP);
  const hits = await Promise.all(FILES.map(u => c.match(u)));
  if (!hits.every(Boolean)) await c.addAll(FILES.map(u => new Request(u, { cache: 'reload' })));
};

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Googleフォント：一度読んだらキャッシュして、オフラインでも使う
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONTS).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  // ページ本体：ネットにつながれば最新、つながらなければキャッシュ
  if (req.mode === 'navigate') {
    const net = fetch(req).then(r => { const cp = r.clone(); caches.open(APP).then(c => c.put('./index.html', cp)); return r; });
    e.waitUntil(net.then(heal).catch(() => {}));
    e.respondWith(net
      .catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
