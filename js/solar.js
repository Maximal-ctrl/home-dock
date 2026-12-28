/* Solarstrom, vorbereitet: Karte, Übersicht und Prognose stehen, die Verbindung zur eigenen Anlage folgt.
   Neue Quelle anschließen: unten in Q einen Eintrag ergänzen, dessen read() {pv, haus, netz, akku, soc, heute} liefert (Watt, Prozent, kWh; netz > 0 = Bezug, akku > 0 = lädt). Unbekanntes einfach weglassen. */
(function () {
  'use strict';
  var L = HD.solar = {}, A = HD.plus.A, esc = HD.esc, ic = HD.icon, nf = HD.nf, last = null, at = 0, busy = false, fc = null, err = '';
  function U() { return window.UI; }
  function btn(a, t, c) { return '<button class="pill ' + (c || '') + '" data-a="' + a + '">' + t + '</button>'; }
  function cfg() { return HD.local('solar') || {}; }
  function num(x) { var n = parseFloat(String(x).replace(',', '.')); return isFinite(n) ? n : undefined; }
  function sens(e) { var s = e && HA.st[e], v = s && num(s.s), u = s && s.a.unit_of_measurement; return v === undefined ? undefined : /^kW$/i.test(u || '') ? v * 1000 : /^Wh$/.test(u || '') ? v / 1000 : v; }
  function pfad(o, p) { return p ? p.split('.').reduce(function (x, k) { return x === undefined || x === null ? undefined : x[k]; }, o) : undefined; }
  var F = [['pv', 'Solarleistung (W)'], ['haus', 'Hausverbrauch (W)'], ['netz', 'Netz (W, Bezug positiv)'], ['akku', 'Batterie (W, Laden positiv)'], ['soc', 'Batteriestand (%)'], ['heute', 'Ertrag heute (kWh)']];
  var Q = {
    ha: { n: 'Home Assistant', read: function (c) { var o = {}; F.forEach(function (f) { o[f[0]] = sens((c.ha || {})[f[0]]); }); return Promise.resolve(o); } },
    url: { n: 'Eigene Adresse (JSON)', read: function (c) { return fetch(c.url).then(function (r) { if (!r.ok) throw new Error('Antwort ' + r.status); return r.json(); }).then(function (j) { var o = {}; F.forEach(function (f) { var v = pfad(j, (c.p || {})[f[0]]); o[f[0]] = v === undefined ? undefined : num(v); }); return o; }); } },
    demo: { n: 'Beispielwerte', read: function () { var d = new Date(), h = d.getHours() + d.getMinutes() / 60, s = Math.max(0, Math.sin((h - 8) / 8.5 * Math.PI)), pv = h > 8 && h < 16.5 ? Math.round(5200 * s) : 0, hs = 480, ak = Math.max(0, Math.min(2000, pv - hs)); if (pv < hs) ak = -(hs - pv); return Promise.resolve({ pv: pv, haus: hs, akku: ak, netz: hs + ak - pv, soc: 64, heute: Math.round((h < 8 ? 0 : h > 16.5 ? 1 : (1 - Math.cos((h - 8) / 8.5 * Math.PI)) / 2) * 281) / 10 }); } }
  };
  L.quellen = Q; L.ids = function () { var c = cfg(); return c.src === 'ha' ? Object.keys(c.ha || {}).map(function (k) { return c.ha[k]; }).filter(Boolean) : []; };
  function load(force) {
    var c = cfg(), q = Q[c.src]; if (!q || busy || (!force && Date.now() - at < 9500)) return; busy = true;
    Promise.resolve().then(function () { return q.read(c); }).then(function (o) { last = o; at = Date.now(); err = ''; }, function (e) { at = Date.now(); err = 'Keine Verbindung (' + (e.message || 'Fehler') + ')'; }).then(function () { busy = false; paint(); });
  }
  function paint() { var e = document.querySelectorAll('.sol'); if (U().cur() === 'solar') { var f = document.querySelector('#so-f'); if (f) f.innerHTML = flow(); } if (e.length && !U().cur()) [].forEach.call(e, function (x) { x.innerHTML = inner(); }); }
  function kw(w) { return w === undefined ? '–' : Math.abs(w) >= 1000 ? nf(Math.abs(w) / 1000, 1) + ' kW' : nf(Math.abs(w)) + ' W'; }
  function ok() { return last && last.pv !== undefined; }
  function mark() { return cfg().src === 'demo' ? '<em class="sod">Beispielwerte</em>' : ''; }
  function inner() { if (!ok()) return '<span class="soi">☀️</span><span class="sp"><b>Solarstrom</b><small>' + (cfg().src ? err || 'Warte auf Werte …' : 'Vorbereitet, noch nicht verbunden') + '</small></span>'; var n = last.netz; return '<span class="soi">☀️</span><span class="sp"><b>' + kw(last.pv) + '</b><small>' + (last.haus !== undefined ? 'Haus ' + kw(last.haus) : 'Solarleistung') + (n === undefined ? '' : n > 30 ? ' · ' + kw(n) + ' aus dem Netz' : n < -30 ? ' · ' + kw(n) + ' ins Netz' : ' · ohne Netz') + '</small>' + mark() + '</span><span class="sor">' + (last.heute !== undefined ? '<b>' + nf(last.heute, 1) + '</b><small>kWh heute</small>' : '') + '</span>'; }
  L.card = function () { setTimeout(load, 0); return '<button class="glass card sol" data-a="solar">' + inner() + '</button>'; };
  /* Energiefluss: Punkte laufen in Stromrichtung, nur transform/opacity */
  function flow() {
    if (!ok()) return '<p>' + (cfg().src ? err || 'Warte auf Werte …' : 'Sobald du weißt, welche App oder welcher Wechselrichter es wird, schließen wir ihn hier an.') + '</p>'; var o = last, z = function (c, e, t, v, d) { return '<div class="so ' + c + '"><i>' + e + '</i><b>' + v + '</b><small>' + t + '</small>' + (d ? '<u class="' + d + '"></u>' : '') + '</div>'; };
    return mark() + '<div class="sog">' + z('pv', '☀️', 'Solar', kw(o.pv), o.pv > 30 ? 'ab' : '') + z('hs', '🏠', 'Haus', kw(o.haus)) + (o.akku !== undefined || o.soc !== undefined ? z('ak', '🔋', o.soc !== undefined ? nf(o.soc) + ' %' : 'Batterie', kw(o.akku), o.akku < -30 ? 're' : o.akku > 30 ? 'li' : '') : '') + (o.netz !== undefined ? z('nz', '⚡', o.netz < -30 ? 'Einspeisung' : 'Bezug', kw(o.netz), o.netz > 30 ? 'li' : o.netz < -30 ? 're' : '') : '') + '</div>' + (o.haus ? '<p style="text-align:center">' + Math.round(Math.max(0, Math.min(1, 1 - Math.max(0, o.netz || 0) / o.haus)) * 100) + ' % deines Verbrauchs deckst du gerade selbst.</p>' : '');
  }
  /* Prognose aus der erwarteten Strahlung auf die geneigte Fläche, 80 % Anlagenwirkungsgrad */
  function prog() {
    var c = cfg(), o = HD.local('city'), e = document.querySelector('#so-p'); if (!e) return; if (!c.kwp || !o) { e.innerHTML = '<p>Trag Leistung und Ausrichtung ein, dann schätze ich den Ertrag für heute und morgen' + (o ? '' : '. Dafür brauche ich auch deinen Ort') + '.</p>'; return; }
    var k = [o.lat, o.lon, c.kwp, c.tilt, c.az].join(), p = fc && fc.k === k && Date.now() - fc.at < 36e5 ? Promise.resolve(fc) : fetch('https://api.open-meteo.com/v1/forecast?latitude=' + o.lat + '&longitude=' + o.lon + '&hourly=global_tilted_irradiance&tilt=' + (c.tilt || 30) + '&azimuth=' + (c.az || 0) + '&forecast_days=2&timezone=auto').then(function (r) { return r.json(); }).then(function (j) { return fc = { k: k, at: Date.now(), l: j.hourly.global_tilted_irradiance.map(function (g) { return (g || 0) / 1000 * c.kwp * 0.8; }) }; });
    p.then(function (f) { e = document.querySelector('#so-p'); if (!e) return; var s = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); }, h = f.l.slice(0, 24), m = f.l.slice(24, 48), mx = Math.max.apply(null, f.l.concat([0.1])), b = function (a, n) { var i = a.indexOf(Math.max.apply(null, a)); return '<div class="sop"><b>' + n + ': etwa ' + nf(s(a), 1) + ' kWh</b><small>' + (s(a) > 0.2 ? 'Am meisten um ' + i + ' Uhr' : 'Kaum Sonne') + '</small><div class="sob">' + a.slice(5, 22).map(function (x) { return '<i style="height:' + Math.max(2, x / mx * 100) + '%"></i>'; }).join('') + '</div></div>'; }; e.innerHTML = b(h, 'Heute') + b(m, 'Morgen'); }).catch(function () { if (e) e.innerHTML = '<p>Die Prognose ist gerade nicht erreichbar.</p>'; });
  }
  A.solar = function () { load(1); U().open('Solarstrom', '<div id="so-f">' + flow() + '</div><h3>Prognose</h3><div id="so-p"><p>Lädt …</p></div><div class="btns">' + btn('solset', 'Verbindung einrichten') + '</div>', 'solar'); prog(); };
  A.solset = function () {
    var c = cfg(), q = { '': 'Noch keine' }; Object.keys(Q).forEach(function (k) { q[k] = Q[k].n; });
    U().open('Solar einrichten', U().sel('so-s', 'Woher kommen die Werte?', q, c.src || '') + (c.src === 'ha' ? '<p>Trag die Namen der Sensoren ein, zum Beispiel sensor.solar_power.</p>' + F.map(function (f) { return U().inp('so-' + f[0], f[1], (c.ha || {})[f[0]] || ''); }).join('') : c.src === 'url' ? U().inp('so-u', 'Adresse (https)', c.url || '', 'type="url"') + '<p>Welches Feld der Antwort ist welcher Wert? Verschachtelt mit Punkt, zum Beispiel data.pv.power.</p>' + F.map(function (f) { return U().inp('so-' + f[0], f[1], (c.p || {})[f[0]] || ''); }).join('') : c.src === 'demo' ? '<p>So sieht es später aus. Die Werte sind erfunden.</p>' : '') + '<h3>Deine Anlage</h3><div class="two">' + U().inp('so-k', 'Leistung (kWp)', c.kwp || '', 'inputmode="decimal"') + U().inp('so-t', 'Dachneigung (Grad)', c.tilt || 30, 'inputmode="numeric"') + '</div>' + U().sel('so-a', 'Ausrichtung', { 0: 'Süd', '-45': 'Südost', 45: 'Südwest', '-90': 'Ost', 90: 'West', 180: 'Nord' }, c.az || 0) + '<div class="btns">' + btn('solsave', 'Speichern') + '</div>', 'solset');
  };
  function keep() { var c = Object.assign({}, cfg()), g = function (id) { return document.querySelector('#' + id) ? U().val(id) : null; }, m = {}; if (g('so-pv') !== null) { F.forEach(function (f) { if (g('so-' + f[0])) m[f[0]] = g('so-' + f[0]); }); if (c.src === 'ha') c.ha = m; else if (c.src === 'url') c.p = m; } if (g('so-u') !== null) c.url = /^https?:\/\//.test(g('so-u')) ? g('so-u') : ''; c.kwp = Math.max(0, Math.min(500, HD.num(g('so-k')) || 0)) || null; c.tilt = Math.max(0, Math.min(90, HD.num(g('so-t')) || 0)); c.az = +g('so-a') || 0; c.src = g('so-s') || ''; HD.local('solar', c); last = null; at = 0; HA.watch(); }
  A.solsave = function () { keep(); A.solar(); };
  document.addEventListener('change', function (e) { if (e.target.id === 'so-s') { keep(); A.solset(); } });
  L.say = function () { return ok() ? 'Gerade kommen ' + kw(last.pv).replace('kW', 'Kilowatt').replace(/ W$/, ' Watt') + ' vom Dach' + (last.heute !== undefined ? ', heute bisher ' + nf(last.heute, 1) + ' Kilowattstunden' : '') + (cfg().src === 'demo' ? '. Das sind Beispielwerte.' : '.') : 'Deine Solaranlage ist noch nicht verbunden.'; };
  L.text = function () { return ok() ? kw(last.pv) + (cfg().src === 'demo' ? ' (Beispiel)' : '') : 'Vorbereitet'; };
  L.tick = function () { if (!document.hidden && (document.querySelector('.sol') || U().cur() === 'solar')) load(); };
})();
