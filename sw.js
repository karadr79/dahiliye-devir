/* Yalnızca uygulama dosyalarını önbelleğe alır; hasta verisi önbelleğe alınmaz. Her açılışta güncel dosya istenir. Güncellemede sürümü burada, index.html içindeki ?v= değerlerinde ve uygulama.js SURUM satırında artırın. */
var SURUM = 'devir-11';
var DOSYA = ['./', 'index.html', 'stil.css', 'config.js', 'cekirdek.js', 'bellek.js', 'basvuru.js', 'disaktar.js', 'uygulama.js', 'kutuphane/jspdf.umd.min.js', 'kutuphane/jspdf.plugin.autotable.min.js', 'kutuphane/yazi.js', 'fonts/fonts.css', 'icon.svg', 'icon-192.png', 'manifest.webmanifest'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(SURUM).then(function (c) { return c.addAll(DOSYA); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x.indexOf('devir-') === 0 && x !== SURUM; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(function (r) { if (r.ok) { var k = r.clone(); caches.open(SURUM).then(function (c) { c.put(e.request, k); }); } return r; }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); }));
});
