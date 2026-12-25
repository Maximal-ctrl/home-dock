/* Fotos bleiben nur auf diesem Gerät (IndexedDB) – werden nie synchronisiert. */
(function () {
  'use strict';
  function open() {
    return new Promise(function (ok, no) {
      var r = indexedDB.open('zentrale', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('photos', { keyPath: 'id' }); };
      r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); };
    });
  }
  function run(mode, f) {
    return open().then(function (d) {
      return new Promise(function (ok, no) { var t = d.transaction('photos', mode), q = f(t.objectStore('photos')); t.oncomplete = function () { ok(q.result); d.close(); }; t.onerror = function () { no(t.error); }; });
    });
  }
  HD.photos = {
    all: function (kind) { return run('readonly', function (s) { return s.getAll(); }).then(function (a) { return a.filter(function (x) { return x.kind === kind; }).sort(function (x, y) { return x.date < y.date ? -1 : 1; }); }).catch(function () { return []; }); },
    del: function (id) { return run('readwrite', function (s) { return s.delete(id); }); },
    add: function (kind, file, date, max) {
      return new Promise(function (ok, no) {
        var u = URL.createObjectURL(file), im = new Image();
        im.onerror = function () { URL.revokeObjectURL(u); no(new Error('Dieses Bildformat kann das Gerät nicht lesen.')); };
        im.onload = function () {
          var k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
          c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
          c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
          var o = { id: HD.uid(), kind: kind, date: date || HD.day(), src: c.toDataURL('image/jpeg', 0.82) };
          run('readwrite', function (s) { return s.put(o); }).then(function () { ok(o); }, no);
        };
        im.src = u;
      });
    }
  };
})();
