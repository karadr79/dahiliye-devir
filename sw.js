/* Yalnızca uygulama dosyaları önbelleğe alınır; hasta verisi alınmaz.
   index.html her açılışta ağdan sorulur (3 saniye yanıt yoksa saklanan açılır). ?v= taşıyan dosyalar sürüm değişene kadar cihazdan açılır.
   Güncellemede V değerini burada, index.html içindeki ?v= değerlerinde ve uygulama.js SURUM satırında birlikte artırın. */
var V = '17', SURUM = 'devir-' + V;
var DOSYA = ['./', 'fonts/fonts.css', 'icon.svg', 'icon-192.png', 'manifest.webmanifest', 'kutuphane/jspdf.umd.min.js', 'kutuphane/jspdf.plugin.autotable.min.js', 'kutuphane/yazi.js'].concat(['stil.css', 'config.js', 'cekirdek.js', 'bellek.js', 'basvuru.js', 'disaktar.js', 'uygulama.js'].map(function (x) { return x + '?v=' + V; }));
self.addEventListener('install', function (e) { e.waitUntil(caches.open(SURUM).then(function (c) { return c.addAll(DOSYA.map(function (x) { return new Request(x, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x.indexOf('devir-') === 0 && x !== SURUM; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  var koy = function (r) { if (r.ok) { var k = r.clone(); caches.open(SURUM).then(function (c) { c.put(e.request.mode === 'navigate' ? './' : e.request, k); }); } return r; };
  if (e.request.mode === 'navigate') {
    var ag = fetch(e.request.url, { cache: 'no-cache' }).then(koy);
    e.respondWith(Promise.race([ag, new Promise(function (t, h) { setTimeout(h, 3000); })]).catch(function () { return caches.match('./').then(function (r) { return r || ag; }); })); return;
  }
  e.respondWith(caches.match(e.request).then(function (r) { return r || fetch(e.request.url, { cache: 'no-cache' }).then(koy); }));
});
