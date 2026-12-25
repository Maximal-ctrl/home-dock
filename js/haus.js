/* Gäste-WLAN als QR-Code und Börsenstrompreise. Wird nach plus.js geladen. */
(function () {
  'use strict';
  var A = HD.plus.A, esc = HD.esc, nf = HD.nf;
  function U() { return window.UI; }
  function btn(a, t, c) { return '<button class="pill ' + (c || '') + '" data-a="' + a + '">' + t + '</button>'; }

  /* ================= QR-Code (Byte-Modus, Fehlerkorrektur M, Version 1–10) ================= */
  var ECC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26], BLK = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5], TOT = [0, 26, 44, 70, 100, 134, 172, 196, 242, 292, 346];
  var AL = [0, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  function mul(a, b) { var z = 0; for (var i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((b >>> i) & 1) * a; } return z; }
  function ecc(data, n) {
    var g = [], i, j, r = 1, f; for (i = 0; i < n; i++) g.push(i === n - 1 ? 1 : 0);
    for (i = 0; i < n; i++) { for (j = 0; j < n; j++) { g[j] = mul(g[j], r); if (j + 1 < n) g[j] ^= g[j + 1]; } r = mul(r, 2); }
    var o = g.map(function () { return 0; }); data.forEach(function (b) { f = b ^ o.shift(); o.push(0); for (j = 0; j < n; j++) o[j] ^= mul(g[j], f); }); return o;
  }
  HD.qr = function (text) {
    var d = Array.prototype.slice.call(new TextEncoder().encode(text)), v, cap, bits = [], i, j, k;
    for (v = 1; v <= 10; v++) { cap = TOT[v] - ECC[v] * BLK[v]; if (d.length + (v < 10 ? 2 : 3) <= cap) break; } if (v > 10) return null;
    var put = function (x, n) { for (var q = n - 1; q >= 0; q--) bits.push((x >>> q) & 1); };
    put(4, 4); put(d.length, v < 10 ? 8 : 16); d.forEach(function (b) { put(b, 8); }); put(0, Math.min(4, cap * 8 - bits.length)); while (bits.length % 8) bits.push(0);
    var cw = []; for (i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (i = 0; cw.length < cap; i++) cw.push(i % 2 ? 17 : 236);
    var nb = BLK[v], sh = Math.floor(cap / nb), lg = cap % nb, bl = [], p = 0; for (i = 0; i < nb; i++) { var l = sh + (i >= nb - lg ? 1 : 0), b = cw.slice(p, p + l); p += l; bl.push([b, ecc(b, ECC[v])]); }
    var out = []; for (i = 0; i <= sh; i++) bl.forEach(function (x) { if (i < x[0].length) out.push(x[0][i]); }); for (i = 0; i < ECC[v]; i++) bl.forEach(function (x) { out.push(x[1][i]); });
    var N = 17 + v * 4, m = [], fx = []; for (i = 0; i < N; i++) { m.push([]); fx.push([]); for (j = 0; j < N; j++) { m[i][j] = 0; fx[i][j] = 0; } }
    var set = function (y, x, c) { if (y >= 0 && x >= 0 && y < N && x < N) { m[y][x] = c ? 1 : 0; fx[y][x] = 1; } };
    for (i = 0; i < N; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    [[3, 3], [3, N - 4], [N - 4, 3]].forEach(function (c) { for (var a = -4; a <= 4; a++) for (var e = -4; e <= 4; e++) { var r = Math.max(Math.abs(a), Math.abs(e)); set(c[0] + a, c[1] + e, r !== 2 && r !== 4); } });
    AL[v].forEach(function (y, a) { AL[v].forEach(function (x, e) { var z = AL[v].length - 1; if ((!a && !e) || (!a && e === z) || (a === z && !e)) return; for (var q = -2; q <= 2; q++) for (var w = -2; w <= 2; w++) set(y + q, x + w, Math.max(Math.abs(q), Math.abs(w)) !== 1); }); });
    var fmt = function (mask) {
      var r = mask, q; for (q = 0; q < 10; q++) r = (r << 1) ^ ((r >>> 9) * 0x537); var f = ((mask << 10) | r) ^ 0x5412, g = function (n) { return (f >>> n) & 1; };      /* Stufe M = 00 */
      for (q = 0; q <= 5; q++) set(q, 8, g(q)); set(7, 8, g(6)); set(8, 8, g(7)); set(8, 7, g(8)); for (q = 9; q < 15; q++) set(8, 14 - q, g(q));
      for (q = 0; q < 8; q++) set(8, N - 1 - q, g(q)); for (q = 8; q < 15; q++) set(N - 15 + q, 8, g(q)); set(N - 8, 8, 1);
    };
    fmt(0);
    if (v >= 7) { var r = v; for (i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25); var vb = (v << 12) | r; for (i = 0; i < 18; i++) { var c = (vb >>> i) & 1, a = N - 11 + i % 3, e = Math.floor(i / 3); set(e, a, c); set(a, e, c); } }
    k = 0; for (var right = N - 1; right >= 1; right -= 2) { if (right === 6) right = 5; for (var ve = 0; ve < N; ve++) for (j = 0; j < 2; j++) { var x = right - j, y = ((right + 1) & 2) === 0 ? N - 1 - ve : ve; if (!fx[y][x] && k < out.length * 8) { m[y][x] = (out[k >>> 3] >>> (7 - (k & 7))) & 1; k++; } } }
    var MK = [function (y, x) { return (x + y) % 2; }, function (y) { return y % 2; }, function (y, x) { return x % 3; }, function (y, x) { return (x + y) % 3; }, function (y, x) { return (Math.floor(x / 3) + Math.floor(y / 2)) % 2; }, function (y, x) { return x * y % 2 + x * y % 3; }, function (y, x) { return (x * y % 2 + x * y % 3) % 2; }, function (y, x) { return ((x + y) % 2 + x * y % 3) % 2; }];
    var flip = function (f) { for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) if (!fx[y][x] && !f(y, x)) m[y][x] ^= 1; };
    var score = function () { var s = 0, dark = 0; for (var t = 0; t < 2; t++) for (var y = 0; y < N; y++) { var run = 0, last = -1; for (var x = 0; x < N; x++) { var q = t ? m[x][y] : m[y][x]; if (!t) { dark += q; if (y && x && q === m[y - 1][x] && q === m[y][x - 1] && q === m[y - 1][x - 1]) s += 3; } if (q === last) { run++; s += run === 5 ? 3 : run > 5 ? 1 : 0; } else { run = 1; last = q; } } } return s + Math.floor(Math.abs(dark / N / N - 0.5) * 20) * 10; };
    var best = 0, bs = 1e9; MK.forEach(function (f, n) { fmt(n); flip(f); var s = score(); if (s < bs) { bs = s; best = n; } flip(f); }); fmt(best); flip(MK[best]); return m;
  };
  function svg(m) { var N = m.length, d = ''; m.forEach(function (r, y) { r.forEach(function (c, x) { if (c) d += 'M' + (x + 4) + ' ' + (y + 4) + 'h1v1h-1z'; }); }); return '<svg viewBox="0 0 ' + (N + 8) + ' ' + (N + 8) + '" shape-rendering="crispEdges" role="img" aria-label="QR-Code für das WLAN" style="display:block;width:100%;max-width:250px;margin:0 auto 12px;background:#fff;border-radius:16px"><path d="' + d + '" fill="#000"/></svg>'; }

  /* ================= Gäste-WLAN ================= */
  function q(s) { return String(s).replace(/([\\;,:"])/g, '\\$1'); }
  A.wlan = function (e) {
    var w = HD.local('wlan'), m = w && !e && HD.qr('WIFI:T:' + (w.p ? 'WPA' : 'nopass') + ';S:' + q(w.n) + ';' + (w.p ? 'P:' + q(w.p) + ';' : '') + ';');
    if (m) return U().open('WLAN für Gäste', svg(m) + '<p style="text-align:center"><b style="font-size:18px;color:#17322b">' + esc(w.n) + '</b><br>Mit der Handykamera scannen, dann „Verbinden“ antippen.</p><div class="btns">' + btn('wlan:1', 'Ändern', 'gh') + btn('wdel', 'Entfernen', 'rd') + '</div>', 'wlan');
    U().open('WLAN für Gäste', '<p>Jeder, der das Handy in die Hand nimmt, kann den Code scannen. Nimm deshalb am besten das Gastnetz deines Routers. Name und Passwort bleiben nur auf diesem Gerät.</p>' + U().inp('w-n', 'Name des WLANs', w ? w.n : '', 'autocomplete="off" autocapitalize="off" maxlength="32"') + U().inp('w-p', 'Passwort (leer, wenn offen)', '', 'type="password" autocomplete="off" maxlength="63"') + btn('wsave', 'QR-Code anzeigen'), 'wlan');
  };
  A.wsave = function () { var n = U().val('w-n'), p = document.querySelector('#w-p').value; if (!n) return HD.toast('Wie heißt das WLAN?'); if (p && p.length < 8) return HD.toast('WLAN-Passwörter haben mindestens 8 Zeichen'); HD.local('wlan', { n: n, p: p }); A.wlan(); };
  A.wdel = function () { HD.local('wlan', null); U().close(); };

  /* ================= Strompreis (Börse, aWATTar) ================= */
  var err = '';
  async function load() {
    var s = HD.local('strom') || {}; if (s.at && Date.now() - s.at < 30 * 6e4 && s.d) return;
    try { var d0 = new Date(); d0.setMinutes(0, 0, 0); var r = await fetch('https://api.awattar.de/v1/marketdata?start=' + d0.getTime() + '&end=' + (d0.getTime() + 36 * 36e5)); if (!r.ok) throw new Error(); var j = await r.json(); s.d = j.data.map(function (x) { return [x.start_timestamp, x.marketprice / 10]; }); s.at = Date.now(); HD.local('strom', s); err = ''; }
    catch (e) { err = 'Preise gerade nicht erreichbar'; }
  }
  function ct(v) { var s = HD.local('strom') || {}; return v * 1.19 + (s.x || 0); }
  function hh(t) { return HD.z(new Date(t).getHours()); }
  function strom() {
    var s = HD.local('strom') || {}, l = (s.d || []).filter(function (x) { return x[0] + 36e5 > Date.now(); }).slice(0, 24); if (!l.length) return '<p>' + (err || 'Lade Preise …') + '</p>';
    var p = l.map(function (x) { return ct(x[1]); }), mx = Math.max.apply(null, p.concat(1)), bi = 0, bv = 1e9; for (var i = 0; i + 3 <= l.length; i++) { var v = (p[i] + p[i + 1] + p[i + 2]) / 3; if (v < bv) { bv = v; bi = i; } }
    var th = new Date(l[bi][0]).getDate() !== new Date().getDate();
    return '<div class="stat"><div><b>' + nf(p[0], 1) + ' ct</b>jetzt pro kWh</div><div><b>' + hh(l[bi][0]) + '–' + hh(l[bi][0] + 3 * 36e5) + ' Uhr</b>am günstigsten' + (th ? ', morgen' : '') + '</div></div><div class="stro" role="img" aria-label="Strompreis der nächsten Stunden">' + l.map(function (x, i) { return '<div><i class="' + (i >= bi && i < bi + 3 ? 'g' : '') + '" style="height:' + Math.max(3, Math.max(0, p[i]) / mx * 100) + '%"></i>' + (i % 4 === 0 ? '<span>' + hh(x[0]) + '</span>' : '') + '</div>'; }).join('') + '</div><p>Grün sind die drei günstigsten Stunden am Stück, im Schnitt ' + nf(bv, 1) + ' ct.</p>';
  }
  A.strom = function () {
    var f = function () { U().open('Strompreis', strom() + U().inp('st-x', 'Fester Aufschlag deines Tarifs in ct pro kWh', nf((HD.local('strom') || {}).x || 0, 2), 'inputmode="decimal"') + btn('stx', 'Speichern', 'gh') + '<p style="margin-top:14px">Börsenpreis plus 19 % Mehrwertsteuer und Aufschlag. Das hilft nur mit einem dynamischen Tarif, zum Beispiel von Tibber oder aWATTar. Quelle: aWATTar.</p>', 'strom'); };
    f(); return load().then(function () { if (U().cur() === 'strom') f(); });
  };
  A.stx = function () { var v = HD.num(U().val('st-x')); if (v === null || v < 0 || v > 60) return HD.toast('Bitte 0 bis 60 ct eintragen'); var s = HD.local('strom') || {}; s.x = v; HD.local('strom', s); A.strom(); };
})();
