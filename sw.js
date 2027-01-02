/* Alles sofort aus dem Speicher. Eine neue Fassung (V hochzählen!) wird im Hintergrund komplett geladen und gilt ab dem nächsten Öffnen. */
var V = 'homedock-24', PH = 'zentrale-fotos';
var FILES = ['./', 'index.html', 'manifest.json', 'css/dock.css', 'css/streak.css', 'css/wetter.css', 'css/heim.css', 'css/musik.css', 'css/news.css', 'css/video.css', 'css/trainer.css', 'css/stimme.css', 'js/core.js', 'js/photos.js', 'js/bg.js', 'js/streak.js', 'js/data.js', 'js/engine.js', 'js/extra.js', 'js/downex.js', 'js/coach.js', 'js/link.js', 'js/trainer.js', 'js/ha.js', 'js/plus.js', 'js/musik.js', 'js/haus.js', 'js/news.js', 'js/wetter.js', 'js/heim.js', 'js/video.js', 'js/solar.js', 'js/stimme.js', 'js/dock.js', 'fit/', 'fit/index.html', 'fit/fit.css', 'fit/fit.js', 'fit/manifest.json', 'icons/dock-180.png', 'icons/fit-180.png'];
/* Übungszeichnungen: fehlt eine, darf das die Installation nicht aufhalten */
var IMG = 'bbcurl bbshrug bench benchdips cablecurl cablefly cablerow chinup crunch dbbench dbcurl dbohp decbb frontsquat goodmorning hack hammer hyperext incbb inccable incdb latraise legcurl lunge lycurl lyraise mohp ohp pecdeck preacher ropehammer row shrug sidecrunch skull tbar'.split(' ');
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return Promise.all(FILES.map(function (f) { return fetch(new Request(f, { cache: 'reload' })).then(function (r) { if (!r.ok) throw new Error(f); return c.put(f, r); }); })).then(function () { IMG.forEach(function (n) { [1, 2].forEach(function (i) { c.add('fit/img/' + n + '-' + i + '.png').catch(function () { }); }); }); }); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x.indexOf('homedock-') === 0 && x !== V && x !== PH; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (u.hostname === 'images.unsplash.com') {
    e.respondWith(caches.open(PH).then(function (c) {
      return c.match(u.href).then(function (m) { return m || fetch(u.href, { mode: 'cors' }).then(function (r) { if (r.ok) c.put(u.href, r.clone()).then(function () { return c.keys(); }).then(function (k) { k.slice(0, Math.max(0, k.length - 80)).forEach(function (x) { c.delete(x); }); }).catch(function () { }); return r; }); });
    }));
  } else if (u.origin === location.origin) {
    e.respondWith(caches.open(V).then(function (c) { return c.match(e.request, { ignoreSearch: true }); }).then(function (m) {
      return m || fetch(e.request).then(function (r) { if (r.ok && !u.search) { var k = r.clone(); caches.open(V).then(function (c) { c.put(e.request, k); }); } return r; }, function () { return caches.match(e.request, { ignoreSearch: true }).then(function (x) { return x || Response.error(); }); });
    }));
  }
});
