/* Startseite zum Selbstgestalten: Bausteine, Uhren, Wochenkalender, Vorlagen, Farben, Bilderrahmen und Hintergrundwahl. Gilt je Gerät. Wird vor dock.js geladen. */
(function () {
  'use strict';
  var H = HD.heim = { edit: false }, A = HD.plus.A, esc = HD.esc, ic = HD.icon, R = {}, sel = '', wkOff = 0;
  function U() { return window.UI; }
  function $(s) { return document.querySelector(s); }
  function btn(a, t, c) { return '<button class="pill ' + (c || '') + '" data-a="' + esc(a) + '">' + t + '</button>'; }
  function chip(a, t, on) { return '<button data-a="' + esc(a) + '" class="' + (on ? 'on' : '') + '">' + t + '</button>'; }
  function show(id, t, h) { var same = U().cur() === id, s = same && $('.sh') ? $('.sh').scrollTop : 0; U().open(t, h, id); if (s) $('.sh').scrollTop = s; }

  /* ================= Bausteine: H.reg(id, { n: Name, f: Inhalt, p: 1 = ohne eigenes Glas }) ================= */
  H.reg = function (id, o) { R[id] = o; };
  var STD = { l: ['uhr', 'datum', 'zeile', 'wetter', 'musik', 'timer'], r: ['woche', 'rueck', 'fire', 'fit', 'habits'] };
  var VOR = [
    ['Alles im Blick', STD], ['Kalender', { l: ['uhr', 'datum', 'wetter', 'musik'], r: ['woche', 'aufgaben', 'einkauf'], w: 'liste' }], ['Fitness', { l: ['uhr', 'datum', 'zeile', 'fire'], r: ['form', 'fit', 'aufgabenw', 'habits'] }],
    ['Minimal', { l: ['uhr', 'datum', 'wetter'], r: [] }], ['Wetter', { l: ['uhr', 'datum', 'wetter'], r: ['tage', 'sonne', 'woche'] }], ['Musik und News', { l: ['uhr', 'datum', 'musik', 'wetter'], r: ['sender', 'news', 'woche'] }], ['Video', { l: ['uhr', 'datum', 'musik', 'wetter'], r: ['live', 'ytweiter', 'ytneu', 'woche'] }], ['Zuhause', { l: ['uhr', 'datum', 'wetter', 'timer'], r: ['geraete', 'solar', 'einkauf', 'notizen'] }]
  ];
  function cfg() { var c = HD.local('heim') || {}; return { fr: (c.fr || {})[key()] || null, l: c.l || STD.l, r: c.r || STD.r, w: c.w || 'auto', ab: c.ab || 'heute', u: Object.assign({ s: 'klassisch', g: 100, f: '#ffffff', p: 'l', sek: 0 }, c.u), b: Object.assign({ p: 'ul', d: 1, w: 1, t: 1, m: 1, tm: 1, h: 0, f: 0 }, c.b) }; }
  /* Freie Anordnung je Bildschirmlage: fr[Lage][Baustein] = { x, w in %, y in px, z Größe, p angeheftet } */
  function key() { var W = window.innerWidth, h = window.innerHeight; return (W > h ? 'q' : 'h') + (Math.min(W, h) < 600 ? 's' : 'l'); }
  function putF(f) { var a = Object.assign({}, (HD.local('heim') || {}).fr); if (f) a[key()] = f; else delete a[key()]; put({ fr: a }); }
  function setF(id, o) { var f = Object.assign({}, cfg().fr); f[id] = Object.assign({}, f[id] || neu(), o); putF(f); }
  function neu() { return key()[0] === 'q' ? { x: 51, y: 1e5, w: 49, z: 1 } : { x: 0, y: 1e5, w: 100, z: 1 }; }
  function put(p) { HD.local('heim', Object.assign({}, HD.local('heim') || {}, p)); }
  H.cfg = cfg;
  function one(id, col) {
    var w = R[id], h = ''; if (!w) return ''; try { h = w.f(col) || ''; } catch (e) { if (window.console) console.error(id, e); }
    if (w.p && h && (col === 'r')) h = '<section class="glass card">' + h + '</section>'; return h;
  }
  /* Anheften geht nur, wenn in derselben Spalte nichts mitscrollt, sonst läge beim Scrollen Text über Text */
  function quer(c, id) { var f = c.fr[id]; return c.l.concat(c.r).some(function (k) { var o = c.fr[k] || neu(); return k !== id && R[k] && !o.p && f.x < o.x + o.w - .6 && o.x < f.x + f.w - .6; }); }
  function frei(c) {
    var fest = '', rest = '', n = 0; c.l.concat(c.r).forEach(function (id) {
      if (!R[id]) return; var col = c.l.indexOf(id) > -1 ? 'l' : 'r', f = c.fr[id] || neu(), h = one(id, col), leer = !h; if (leer && !H.edit) return; if (leer) h = '<p class="mut">' + R[id].n + ': erscheint, sobald es etwas zu zeigen gibt.</p>';
      h = '<div class="bw ' + col + (leer ? ' leer' : '') + (H.edit && selw === id ? ' sel' : '') + '" data-w="' + id + '" data-n="' + n++ + '" style="left:' + f.x + '%;width:' + f.w + '%;top:' + Math.min(f.y, 9000) + 'px"><div class="bi"' + (f.z && f.z !== 1 ? ' style="zoom:' + f.z + '"' : '') + '>' + h + '</div>' + (H.edit ? '<i class="hz" aria-hidden="true"></i>' : '') + '</div>'; if (f.p && !quer(c, id)) fest += h; else rest += h;
    });
    return '<div class="pinl">' + fest + '</div>' + rest;
  }
  var selw = '', mess = false;
  H.html = function () {
    var c = cfg(), m = (HD.plus.timers().length ? ' tmon' : '') + (HD.musik.cur() ? ' muon' : '');
    if (c.fr && !mess) return (H.edit ? leiste(c) : '') + '<div class="home frei' + (H.edit ? ' ed' : '') + ' al-' + c.u.p + m + '">' + frei(c) + '</div>';
    var w = function (col) { return function (x) { var h = one(x, col); return mess && R[x] ? '<div class="hm" data-w="' + x + '">' + h + '</div>' : h; }; }, l = c.l.map(w('l')).join(''), r = c.r.map(w('r')).join('');
    return '<div class="home' + (r ? '' : ' solo') + ' al-' + c.u.p + '"><div class="l' + m + '">' + l + '</div>' + (r ? '<div class="r">' + r + '</div>' : '') + '</div>';
  };
  function leiste(c) {
    var f = selw && (c.fr[selw] || neu()), w = R[selw]; return '<div class="hed glass">' + (w ? '<b>' + w.n + '</b>' + btn('hwz:-1', ic('minus', 18), 'gh') + btn('hwz:1', ic('plus', 18), 'gh') + btn('hwp', ic('pin', 18) + (f.p ? 'Lösen' : 'Anheften'), 'gh') + (w.p ? btn('hwsw', 'Glas', 'gh') : '') + btn('hwrm', ic('trash', 18), 'gh') + btn('hwok', 'OK') : btn('hadd', ic('plus', 18) + 'Element') + btn('hvor', 'Vorlagen', 'gh') + btn('huhr', 'Uhr', 'gh') + btn('hstil', 'Farben', 'gh') + btn('hbild', 'Bilder', 'gh') + btn('hfertig', 'Fertig')) + '</div>';
  }
  /* Nichts überdeckt sich: Wird ein Element höher, rückt das darunter nach. first hat Vorrang (das gerade gezogene) */
  H.lay = function (first) {
    var hm = $('.home.frei'), c, end = 0; document.body.classList[H.edit ? 'add' : 'remove']('edt'); ohr(!!H.edit); if (!hm) return null; c = cfg().fr; if (!c) return null; var all = [].map.call(hm.querySelectorAll('.bw'), function (e) { var id = e.getAttribute('data-w'), f = zug && zug.id === id ? zug : c[id] || neu(); return { e: e, id: id, n: +e.getAttribute('data-n'), x: f.x, w: f.w, y: f.y, p: !!f.p, h: e.offsetHeight, leer: e.classList.contains('leer') }; });
    (function () {
      var l = all.filter(function (i) { return !i.leer; }).sort(function (a, b) { return a.id === first ? -1 : b.id === first ? 1 : a.y - b.y || a.n - b.n; }), ok = [];
      l.forEach(function (i) { var k = 0, hit; if (i.y >= 9e4) i.y = ok.reduce(function (m, o) { return Math.max(m, o.y + o.h); }, 0); do { hit = ok.filter(function (o) { return i.x < o.x + o.w - .6 && o.x < i.x + i.w - .6 && i.y < o.y + o.h - 2 && o.y < i.y + i.h - 2; })[0]; if (hit) i.y = hit.y + hit.h; } while (hit && ++k < 60); ok.push(i); i.e.style.top = Math.round(i.y) + 'px'; end = Math.max(end, i.y + i.h); });
    })();
    /* Leere zeigen sich nur beim Anordnen, gesammelt ganz unten */
    all.forEach(function (i) { if (i.leer && !(zug && zug.id === i.id)) { i.e.style.left = 0; i.e.style.width = '100%'; i.e.style.top = Math.round(end + 14) + 'px'; end += i.h + 14; } });
    hm.style.height = Math.round(end) + 'px'; var pl = hm.querySelector('.pinl'), pe = all.reduce(function (m, i) { return i.p && !i.leer ? Math.max(m, i.y + i.h) : m; }, 0); pl.style.position = pe > window.innerHeight - 40 ? 'relative' : ''; return all;
  };
  /* Beim ersten Mal die jetzige Aufteilung übernehmen, damit nichts springt */
  function start() {
    if (cfg().fr) return; mess = true; U().draw(); $('#page').scrollTop = 0; var hm = $('.home'), b = hm.getBoundingClientRect(), W = b.width, z = W / hm.offsetWidth || 1, f = {}, q = key()[0] === 'q';
    [].forEach.call(hm.querySelectorAll('.hm'), function (e) { var r = e.getBoundingClientRect(); f[e.getAttribute('data-w')] = { x: Math.round((r.left - b.left) / W * 1000) / 10, y: Math.max(0, Math.round((r.top - b.top) / z)), w: Math.round(r.width / W * 1000) / 10, z: 1, p: q && e.parentNode.classList.contains('l') ? 1 : 0 }; });
    mess = false; putF(f);
  }
  function listen(f) { var c = cfg(), l = c.l.slice(), r = c.r.slice(); f(l, r); put({ l: l, r: r }); }
  A.hwz = function (d) { var f = cfg().fr[selw] || neu(); setF(selw, { z: Math.max(.5, Math.min(2, Math.round(((f.z || 1) + d * .1) * 10) / 10)) }); U().draw(); };
  A.hwp = function () { var f = cfg().fr[selw] || neu(); setF(selw, { p: f.p ? 0 : 1, y: f.p ? f.y : Math.min(f.y, Math.max(0, window.innerHeight - 220)) }); U().draw(); HD.toast(f.p ? 'Scrollt wieder mit' : quer(cfg(), selw) ? 'Bleibt stehen, sobald darüber und darunter nichts mehr mitscrollt' : 'Bleibt beim Scrollen stehen'); };
  A.hwsw = function () { var id = selw; listen(function (l, r) { var i = l.indexOf(id); if (i > -1) { l.splice(i, 1); r.push(id); } else { r.splice(r.indexOf(id), 1); l.push(id); } }); U().draw(); };
  A.hwrm = function () { var id = selw, f = Object.assign({}, cfg().fr); selw = ''; delete f[id]; putF(f); listen(function (l, r) { [l, r].forEach(function (a) { var i = a.indexOf(id); if (i > -1) a.splice(i, 1); }); }); U().draw(); };
  A.hwok = function () { selw = ''; U().draw(); };
  A.hfrei = function () { putF(null); H.edit = false; selw = ''; if (U().cur()) U().close(); else U().draw(); HD.toast('Wieder in zwei Spalten geordnet'); };

  /* Ziehen mit Finger oder Maus: markiertes Element sofort, sonst kurz halten. Ecke unten rechts ändert die Breite */
  var zug = null, hold = 0, roll = 0, von = null;
  function pt(e) { return e.touches && e.touches[0] || e; }
  function near(v, l, d) { var b = v; l.forEach(function (x) { if (Math.abs(x - v) < d) { d = Math.abs(x - v); b = x; } }); return b; }
  function greif(w, q, breit) {
    var hm = $('.home.frei'), id = w.getAttribute('data-w'), f = cfg().fr[id] || neu(); H.lay(); zug = Object.assign({}, f, { id: id, y: parseFloat(w.style.top) || 0, e: w, sx: q.clientX, sy: q.clientY + $('#page').scrollTop, W: hm.getBoundingClientRect().width, br: breit }); zug.x0 = zug.x; zug.y0 = zug.y; zug.w0 = zug.w; zug.q = q; if (zug.p) zug.sy = q.clientY;
    if (selw !== id) { selw = id; [].forEach.call(hm.querySelectorAll('.sel'), function (e) { e.classList.remove('sel'); }); w.classList.add('sel'); } w.classList.add('zug'); clearInterval(roll); roll = setInterval(function () { if (!zug || zug.p || zug.br) return; var p = $('#page'), y = zug.q.clientY, d = y < 50 ? -9 : y > window.innerHeight - 100 ? 9 : 0; if (d) { p.scrollTop += d; zieh(zug.q); } }, 30);
  }
  function zieh(q) {
    zug.q = q; var fs = stil().fs / 100, dx = (q.clientX - zug.sx) / zug.W * 100, dy = (q.clientY + (zug.p ? 0 : $('#page').scrollTop) - zug.sy) / fs, o = cfg().fr, k = Object.keys(o).filter(function (i) { return i !== zug.id; }), xs = [0, 50, 100]; k.forEach(function (i) { xs.push(o[i].x, o[i].x + o[i].w); });
    if (zug.br) zug.w = Math.max(18, Math.min(100 - zug.x, near(zug.x + zug.w0 + dx, xs, 1.6) - zug.x));
    else { var x = Math.max(0, Math.min(100 - zug.w, zug.x0 + dx)), a = near(x, xs.concat([50 - zug.w / 2]), 1.6), b = near(x + zug.w, xs, 1.6) - zug.w; zug.x = Math.max(0, Math.min(100 - zug.w, a !== x ? a : b)); zug.y = Math.max(0, zug.y0 + dy); }
    zug.x = Math.round(zug.x * 10) / 10; zug.w = Math.round(zug.w * 10) / 10; zug.e.style.left = zug.x + '%'; zug.e.style.width = zug.w + '%'; H.lay(zug.id);
  }
  function los() { clearTimeout(hold); von = null; if (!zug) return; clearInterval(roll); var id = zug.id, all = H.lay(id), f = Object.assign({}, cfg().fr); all.forEach(function (i) { if (i.leer && i.id !== id) return; f[i.id] = Object.assign({}, f[i.id] || neu(), { y: Math.round(i.y) }); }); f[id].x = zug.x; f[id].w = zug.w; zug.e.classList.remove('zug'); zug = null; putF(f); U().draw(); }
  function runter(e) {
    if (!H.edit || !U() || U().cur() || !e.target.closest || e.touches && e.touches.length > 1) return; var w = e.target.closest('.home.frei.ed .bw'), q = pt(e), br; if (!w) return; if (w.classList.contains('leer')) { if (!e.touches) { selw = w.getAttribute('data-w'); U().draw(); } return; } br = e.target.classList.contains('hz');
    if (br || !e.touches || selw === w.getAttribute('data-w')) { if (e.button) return; e.preventDefault(); return greif(w, q, br); }
    von = { x: q.clientX, y: q.clientY, w: w }; clearTimeout(hold); hold = setTimeout(function () { if (von) { von = null; greif(w, q); } }, 220);
  }
  document.addEventListener('mousedown', runter);
  /* Die bremsenden Zuhörer hängen nur während des Anordnens, sonst ruckelt das Scrollen auf alten Geräten */
  var hoert = false;
  function ohr(on) { if (hoert === on) return; hoert = on; var f = on ? 'addEventListener' : 'removeEventListener'; document[f]('touchstart', runter, { passive: false }); document[f]('touchmove', weg, { passive: false }); }
  function weg(e) { var q = pt(e); if (zug) { e.preventDefault(); zieh({ clientX: q.clientX, clientY: q.clientY }); } else if (von && Math.abs(q.clientX - von.x) + Math.abs(q.clientY - von.y) > 9) { clearTimeout(hold); von = null; } }
  document.addEventListener('mousemove', weg); document.addEventListener('mouseup', los); document.addEventListener('touchcancel', los);
  document.addEventListener('touchend', function () { if (von && !zug) { clearTimeout(hold); selw = von.w.getAttribute('data-w'); von = null; U().draw(); } else los(); });
  window.addEventListener('resize', function () { setTimeout(function () { if (!U() || U().tab() !== 'home' || U().cur() || U().framed()) return; if (H.edit) start(); U().draw(); }, 80); });
  A.hedit = A.hedit || null; delete A.hedit;
  A.hgest = function () { if (U().cur()) U().close(); selw = ''; H.edit = false; U().go('home'); start(); H.edit = true; U().draw(); if (!HD.local('zugTipp')) { HD.local('zugTipp', 1); HD.toast('Halten und ziehen. Die Ecke unten rechts ändert die Breite.'); } };
  A.hfertig = function () { H.edit = false; selw = ''; U().draw(); };
  A.hadd = function () { var c = cfg(), da = c.l.concat(c.r), l = Object.keys(R).filter(function (k) { return da.indexOf(k) < 0; }); show('hadd', 'Element hinzufügen', '<p>Antippen setzt das Element unten ein. Zieh es dann dorthin, wo du es haben willst.</p>' + l.map(function (k) { return '<button class="li" data-a="haddx:' + k + '"><span>' + R[k].n + '</span><small>' + (R[k].i || '') + '</small></button>'; }).join('') || '<p>Alle Elemente sind schon da.</p>'); };
  A.haddx = function (k) { var c = cfg(); if (c.l.concat(c.r).indexOf(k) < 0) put(R[k].links ? { l: c.l.concat([k]) } : { r: c.r.concat([k]) }); U().close(); A.hgest(); selw = k; U().draw(); var e = $('.bw.sel'); if (e && e.scrollIntoView) e.scrollIntoView(false); };
  A.hvor = function () { show('hvor', 'Vorlagen', '<p>Eine Vorlage ersetzt die jetzige Anordnung. Uhr, Farben und Bilder bleiben.</p>' + VOR.map(function (v, i) { return '<button class="li" data-a="hvorx:' + i + '"><span>' + v[0] + '</span><small>' + v[1].l.concat(v[1].r).length + ' Elemente</small></button>'; }).join('') + (cfg().fr ? '<div class="btns">' + btn('hfrei', 'Zurück zu zwei Spalten', 'gh') + '</div>' : '') + '<h3>Auf andere Geräte mitnehmen</h3><div class="btns">' + btn('hsich', 'Dieses Design sichern', 'gh') + (HD.get('meta', 'heim') ? btn('hhol', 'Gesichertes laden', 'gh') : '') + '</div>'); };
  A.hvorx = function (i) { var v = VOR[i][1]; put({ l: v.l.slice(), r: v.r.slice(), w: v.w || 'auto', fr: null }); selw = ''; U().close(); if (H.edit) A.hgest(); };
  A.hsich = function () { HD.put('meta', 'heim', { heim: HD.local('heim') || {}, stil: HD.local('stil') || {} }); HD.toast('Gesichert. Auf dem anderen Gerät unter Vorlagen laden.'); A.hvor(); };
  A.hhol = function () { var m = HD.get('meta', 'heim'); if (!m) return; HD.local('heim', m.heim || {}); HD.local('stil', m.stil || {}); H.stil(); U().close(); HD.toast('Design übernommen'); };

  /* ================= Uhren ================= */
  var UHR = { klassisch: 'Klassisch', fett: 'Kräftig', rund: 'Rund', serif: 'Elegant', kontur: 'Kontur', stapel: 'Gestapelt', klapp: 'Klappuhr', digital: 'Digital', analog: 'Zeiger', worte: 'In Worten' };
  var HZ = ['zwölf', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf'];
  function words(d) { var m = Math.floor(d.getMinutes() / 5) * 5, h = d.getHours(), t = ['', 'fünf nach', 'zehn nach', 'Viertel nach', 'zwanzig nach', 'fünf vor halb', 'halb', 'fünf nach halb', 'zwanzig vor', 'Viertel vor', 'zehn vor', 'fünf vor'][m / 5], n = HZ[(h + (m >= 25 ? 1 : 0)) % 12]; return t ? 'Es ist<br>' + t + '<br>' + n : 'Es ist<br>' + (n === 'eins' ? 'ein' : n) + '<br>Uhr'; }
  function hand(a, l, w, c) { return '<path d="M60 ' + (60 + 8) + 'V' + (60 - l) + '" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" transform="rotate(' + a.toFixed(1) + ' 60 60)"/>'; }
  H.clock = function (u, big) {
    u = u || cfg().u; var d = new Date(), h = HD.z(d.getHours()), m = HD.z(d.getMinutes()), s = HD.z(d.getSeconds()), x;
    if (u.s === 'worte') x = words(d); else if (u.s === 'stapel') x = h + '<br>' + m;
    else if (u.s === 'klapp') x = '<span class="kl">' + h + '</span><span class="kl">' + m + '</span>' + (u.sek ? '<span class="kl">' + s + '</span>' : '');
    else if (u.s === 'analog') { var t = ''; for (var i = 0; i < 12; i++) t += '<path d="M60 ' + (i % 3 ? 9 : 7) + 'v' + (i % 3 ? 4 : 9) + '" stroke="currentColor" stroke-width="' + (i % 3 ? 1.5 : 3) + '" stroke-linecap="round" transform="rotate(' + i * 30 + ' 60 60)"/>'; x = '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="57" fill="rgba(10,24,22,.28)" stroke="currentColor" stroke-opacity=".5" stroke-width="1.500"/>' + t + hand((d.getHours() % 12 + d.getMinutes() / 60) * 30, 27, 5, 'currentColor') + hand((d.getMinutes() + d.getSeconds() / 60) * 6, 41, 3.4, 'currentColor') + (u.sek ? hand(d.getSeconds() * 6, 45, 1.4, '#ff8a5c') : '') + '<circle cx="60" cy="60" r="3.500" fill="currentColor"/></svg>'; }
    else x = h + '<i>:</i>' + m + (u.sek ? '<small>' + s + '</small>' : '');
    return x;
  };
  function clockCss(u) { return 'font-size:' + (u.g / 100).toFixed(2) + 'em;color:' + (/^#[0-9a-f]{6}$/i.test(u.f) ? u.f : '#fff'); }
  function clockBox(u, id, a) { return '<div class="clock ck-' + (UHR[u.s] ? u.s : 'klassisch') + '"' + (id ? ' id="' + id + '"' : '') + (a ? ' data-a="' + a + '" aria-label="Bilderrahmen öffnen"' : '') + '><div style="' + clockCss(u) + '">' + H.clock(u) + '</div></div>'; }
  H.tick = function () { if (!zug && U().tab() === 'home') H.lay(); var c = cfg().u; if (!c.sek) return; [].forEach.call(document.querySelectorAll('#clk>div,#frame .clock>div,#uv>div>div'), function (e) { e.innerHTML = H.clock(U().cur() === 'huhr' ? cfg().u : c); }); };
  var FAR = ['#ffffff', '#ffe9b8', '#ffd45e', '#ffb38a', '#ffb3c7', '#d9c2ff', '#a9d8ff', '#b9f3cf', '#17322b'];
  A.huhr = function () {
    var u = cfg().u; show('huhr', 'Uhr gestalten', '<div class="uv" id="uv">' + clockBox(u) + '</div><h3>Stil</h3><div class="chips">' + Object.keys(UHR).map(function (k) { return chip('hu:s:' + k, UHR[k], u.s === k); }).join('') + '</div><h3>Farbe</h3><div class="far">' + FAR.map(function (f) { return '<button data-a="hu:f:' + f + '" class="' + (u.f === f ? 'on' : '') + '" style="background:' + f + '" aria-label="Farbe ' + f + '"></button>'; }).join('') + '</div><label style="margin-top:16px">Größe<input type="range" id="hu-g" min="50" max="150" step="5" value="' + u.g + '"></label><h3>Ausrichtung</h3><div class="chips">' + [['l', 'Links'], ['m', 'Mitte'], ['r', 'Rechts']].map(function (p) { return chip('hu:p:' + p[0], p[1], u.p === p[0]); }).join('') + '</div><h3>Sekunden</h3><div class="chips">' + chip('hu:sek:0', 'Aus', !u.sek) + chip('hu:sek:1', 'An', u.sek) + '</div><div class="btns">' + btn('close', 'Fertig') + '</div>');
  };
  A.hu = function (x) { var i = x.indexOf(':'), k = x.slice(0, i), v = x.slice(i + 1), o = {}; o[k] = k === 'sek' ? +v : v; put({ u: Object.assign({}, cfg().u, o) }); A.huhr(); };
  H.reg('uhr', { n: 'Uhr', p: 1, links: 1, f: function () { return clockBox(cfg().u, 'clk', 'frame'); } });
  H.reg('datum', { n: 'Datum', p: 1, links: 1, f: function () { var t = HD.day(); return '<button class="dateline" data-a="tag" aria-label="Tagesüberblick öffnen">' + HD.WDL[HD.wd(t)] + ', ' + new Date().getDate() + '. ' + HD.MON[new Date().getMonth()] + ic('right', 18) + '</button>'; } });
  H.reg('zeile', { n: 'Hinweiszeile', i: 'Termine, Regen, News im Wechsel', p: 1, links: 1, f: function () { return HD.plus.line(); } });
  H.reg('wetter', { n: 'Wetter jetzt', p: 1, links: 1, f: function () { return HD.wetter.front(); } });
  H.reg('tage', { n: 'Wetter, 5 Tage', f: function () { return HD.wetter.card(); } });
  H.reg('musik', { n: 'Musik', i: 'Erscheint, wenn etwas läuft', p: 1, links: 1, f: function () { return HD.musik.bar(); } });
  H.reg('sender', { n: 'Radio-Schnellwahl', f: function () { return HD.musik.quick(); } });
  H.reg('news', { n: 'Schlagzeilen', f: function () { return HD.news.card(); } });
  H.reg('timer', { n: 'Timer', i: 'Erscheint, wenn einer läuft', p: 1, links: 1, f: function () { return HD.plus.timers().slice(0, 1).map(function (t) { return '<button class="wx" data-a="timer">' + ic('timer', 26) + HD.plus.left(t) + '<span>' + esc(t.n) + '</span></button>'; }).join(''); } });
  H.reg('fire', { n: 'Streak', f: function () { return HD.fire.card('glass card'); } });
  H.reg('sonne', { n: 'Sonne und Mond', f: function () { var w = HD.wetter.data(); if (!HD.wetter.fresh()) return ''; return '<section class="glass card row"><span style="font-size:30px;margin-right:14px">🌅</span><span class="sp"><b>' + w.daily.sunrise[0].slice(11, 16) + ' bis ' + w.daily.sunset[0].slice(11, 16) + ' Uhr</b><span class="mut" style="display:block">' + HD.plus.moon() + '</span></span></section>'; } });
  H.reg('naechster', { n: 'Nächster Termin, groß', p: 1, links: 1, f: function () { var x = HD.upcoming(14).filter(function (q) { return !/^fe:/.test(q.e.id); })[0]; return x ? '<button class="wx nxe" data-a="tab:plan">' + ic('cal', 28) + '<span style="margin-left:12px">' + esc(x.e.t) + '<small>' + HD.dayName(x.in, x.d) + (x.e.time ? ', ' + x.e.time + ' Uhr' : '') + '</small></span></button>' : ''; } });
  H.reg('jahr', { n: 'Jahresfortschritt', f: function () { var y = new Date().getFullYear(), a = y + '-01-01', n = HD.diff(a, HD.day()) + 1, t = HD.diff(a, (y + 1) + '-01-01'), w = Math.round(n / t * 100); return '<section class="glass card nb"><div class="ex"><span>' + y + '</span><span>Tag ' + n + ' von ' + t + ' · ' + w + ' %</span></div><i><b style="width:' + w + '%"></b></i></section>'; } });
  /* Geburtstage der nächsten 90 Tage, aus eigenen Terminen und dem Apple-Kalender. Alter nur, wenn das Geburtsjahr eingetragen ist */
  H.geb = function (n) {
    var seen = {}; return HD.upcoming(n || 90).filter(function (x) { return /geburtstag|\bgeb\.|birthday/i.test(x.e.t) || (x.e.e === '🎂'); }).map(function (x) {
      var a = x.e.rep === 'y' ? +x.d.slice(0, 4) - +x.e.date.slice(0, 4) : 0, t = /[a-zäöüß]s geburtstag/i.test(x.e.t) ? x.e.t : x.e.t.replace(/[’']s\b/g, '').replace(/\b(hat|von|geburtstag|birthday|geb\.)\b/gi, '').replace(/^[\s:,–-]+|[\s:,–-]+$/g, '').replace(/\s+/g, ' ') || 'Geburtstag';
      return { t: t, d: x.d, in: x.in, a: a > 0 && a < 120 ? a : 0, id: x.e.id };
    }).filter(function (x) { var k = x.t + x.d; return seen[k] ? false : (seen[k] = 1); });
  };
  H.reg('geb', { n: 'Geburtstage', i: 'Aus deinen Terminen', f: function () { var l = H.geb(90).slice(0, 4); return l.length ? '<section class="glass card"><h2>Geburtstage</h2>' + l.map(function (x) { return '<button class="ev" data-a="ev:' + esc(x.id) + '"><span class="em">🎂</span><span class="sp"><b>' + esc(x.t) + '</b><span class="mut" style="display:block">' + HD.short(x.d) + (x.a ? ', wird ' + x.a : '') + '</span></span><span class="mut">' + (x.in === 0 ? 'heute' : x.in === 1 ? 'morgen' : 'in ' + x.in + ' Tagen') + '</span></button>'; }).join('') + '</section>' : ''; } });
  /* Wochenrückblick: Sonntag ab 17 Uhr und am Montag */
  H.reg('rueck', { n: 'Wochenrückblick', i: 'Erscheint Sonntagabend und Montag', f: function () {
    var w = HD.wd(HD.day()), so = w === 6 && new Date().getHours() >= 17; if (!(so || w === 0) || !FE.prof() || !FE.plan() || !FE.workouts().length) return ''; var l = HD.trainer.week(so ? 0 : 1);
    return '<section class="glass card rck"><h2>' + (so ? 'Deine Woche' : 'Letzte Woche') + '</h2>' + l.slice(0, 5).map(function (x) { var i = x.indexOf(': '); return '<p><span>' + esc(x.slice(0, i)) + '</span><b>' + esc(x.slice(i + 2)) + '</b></p>'; }).join('') + '</section>';
  } });
  H.reg('spruch', { n: 'Spruch des Tages', f: function () { return '<section class="glass card"><p style="font-size:17px;line-height:1.4">„' + esc(HD.fire.quote()) + '“</p></section>'; } });

  /* ================= Wochenkalender ================= */
  function kw(d) { var t = HD.date(HD.addDays(d, 3 - HD.wd(d))), a = new Date(t.getFullYear(), 0, 4, 12); return 1 + Math.round((HD.diff(HD.day(a), HD.day(t)) - 3 + HD.wd(HD.day(a))) / 7); }
  function col(e) { return /^fe:/.test(e.id) ? '#ffd28a' : e.kal ? U().kcol(e.kal) : 'var(--ak)'; }
  function ends(e) { return e.ez && e.ez !== e.time && (!e.end || e.end === e.date) ? '–' + e.ez : ''; }
  function evs(d) { return HD.eventsOn(d).slice().sort(function (a, b) { return (a.time || '') < (b.time || '') ? -1 : (a.time || '') > (b.time || '') ? 1 : 0; }); }
  function row(e, past) { return '<button class="we' + (past ? ' past' : '') + '" data-a="ev:' + esc(e.id) + '"><i style="background:' + col(e) + '"></i><small>' + (e.time ? e.time : 'ganztags') + '</small><span>' + esc((e.e && e.e !== '📅' ? e.e + ' ' : '') + e.t) + '</span></button>'; }
  H.week = function (o) {
    o = o || {}; var t = HD.day(), c = cfg(), st = o.voll || c.ab === 'mo' ? HD.monday(t) : t, v = o.v || c.w, i, d, l, h = '', n = new Date(), hm = HD.z(n.getHours()) + ':' + HD.z(n.getMinutes()); st = HD.addDays(st, (o.off || 0) * 7);
    if (v === 'auto') v = window.innerWidth >= 1300 && !o.eng ? 'raster' : 'leiste'; var ende = HD.addDays(st, 6), days = []; for (i = 0; i < 7; i++) days.push(HD.addDays(st, i));
    var old = function (e, x) { return x < t || (x === t && e.time && (e.ez && e.end === e.date ? e.ez : e.time) < hm); };
    var hd = '<div class="wkh"><button data-a="' + (o.voll ? 'month:0' : 'tab:plan') + '"><b>' + (st.slice(5, 7) === ende.slice(5, 7) ? HD.MON[+st.slice(5, 7) - 1] : HD.MON[+st.slice(5, 7) - 1].slice(0, 3) + ' / ' + HD.MON[+ende.slice(5, 7) - 1].slice(0, 3)) + '</b> <span class="mut">KW ' + kw(st) + '</span></button>' + (o.voll ? '<button class="xb" data-a="wk:-1" aria-label="Woche zurück">' + ic('left', 22) + '</button><button class="xb" data-a="wk:1" aria-label="Woche vor">' + ic('right', 22) + '</button>' : '<button class="xb" data-a="evnew:' + (days.indexOf(sel) > -1 ? sel : '') + '" aria-label="Termin eintragen">' + ic('plus', 20) + '</button>') + '</div>';
    if (v === 'raster') return hd + '<div class="wkr">' + days.map(function (x) { l = evs(x); return '<div class="' + (x === t ? 't' : '') + '"><button data-a="mday:' + x + '"><small>' + HD.WD[HD.wd(x)] + '</small><b>' + +x.slice(8) + '</b></button>' + l.slice(0, 6).map(function (e) { return '<button class="wb' + (old(e, x) ? ' past' : '') + '" data-a="ev:' + esc(e.id) + '" style="border-color:' + col(e) + '">' + (e.time ? '<small>' + e.time + ends(e) + '</small>' : '') + esc(e.t) + '</button>'; }).join('') + (l.length > 6 ? '<small>+ ' + (l.length - 6) + '</small>' : '') + '</div>'; }).join('') + '</div>';
    if (v === 'liste') { days.forEach(function (x) { l = evs(x); if (x < t && !o.voll) return; if (l.length || x === t) h += '<div class="wkl"><button data-a="mday:' + x + '" class="' + (x === t ? 't' : '') + '"><b>' + +x.slice(8) + '</b><small>' + HD.WD[HD.wd(x)] + '</small></button><div>' + (l.slice(0, 5).map(function (e) { return row(e, old(e, x)); }).join('') || '<p class="mut">Nichts geplant</p>') + '</div></div>'; }); return hd + h; }
    if (days.indexOf(sel) < 0) sel = ''; var s = sel;
    h = '<div class="wks">' + days.map(function (x) { l = evs(x); return '<button data-a="wkd:' + x + '" class="' + (x === t ? 't' : '') + (x === s ? ' s' : '') + '" aria-label="' + HD.WDL[HD.wd(x)] + ', ' + l.length + ' Termine"><small>' + HD.WD[HD.wd(x)] + '</small><b>' + +x.slice(8) + '</b><span>' + l.slice(0, 3).map(function (e) { return '<i style="background:' + col(e) + '"></i>'; }).join('') + '</span></button>'; }).join('') + '</div>';
    if (s) { l = evs(s); h += '<div class="wke">' + (l.slice(0, 6).map(function (e) { return row(e, old(e, s)); }).join('') || '<p class="mut">' + HD.WDL[HD.wd(s)] + ' ist noch frei</p>') + '</div>'; }
    else { var nx = [], k = o.n || 3; days.forEach(function (x) { if (x < t) return; evs(x).forEach(function (e) { if (old(e, x) || (e.mehr && x !== t)) return; nx.push([x, e]); }); }); h += '<div class="wke">' + (nx.slice(0, k).map(function (y) { return row(y[1]).replace('<small>', '<small><b>' + (y[0] === t ? 'Heute' : HD.WD[HD.wd(y[0])]) + '</b> '); }).join('') || '<p class="mut">Diese Woche steht nichts mehr an</p>') + (nx.length > k ? '<button class="mut wkm" data-a="tab:plan">' + (nx.length - k) + ' weitere</button>' : '') + '</div>'; }
    return hd + h;
  };
  A.wkd = function (d) { sel = sel === d ? '' : d; if (U().cur()) U().close(); else U().draw(); };
  A.wk = function (n) { wkOff += +n; U().draw(); }; H.weekTab = function () { return '<section class="glass card">' + H.week({ voll: 1, off: wkOff, v: window.innerWidth >= 1000 ? 'raster' : 'liste' }) + (wkOff ? btn('wk:' + -wkOff, 'Zu dieser Woche', 'gh full') : '') + '</section>'; };
  H.reg('woche', { n: 'Wochenkalender', f: function () { return '<section class="glass card wkc">' + H.week() + '</section>'; } });

  /* ================= Farben und Glas ================= */
  var AK = [['Mint', '#b9f3cf'], ['Himmel', '#a9d8ff'], ['Lavendel', '#d3c2ff'], ['Abendrot', '#ffb38a'], ['Gold', '#ffd98a'], ['Rosa', '#ffb8cf'], ['Limette', '#dcf58a'], ['Weiß', '#ffffff']];
  var GT = [['Wald', '22,44,46'], ['Nacht', '10,14,22'], ['Ozean', '14,40,74'], ['Beere', '58,22,52'], ['Erde', '54,38,26'], ['Hell', '190,205,205']];
  function stil() { return Object.assign({ ak: '#b9f3cf', gt: '22,44,46', gd: 34, bl: 18, ec: 26, dk: 0, fs: 100, nav: 'text' }, HD.local('stil') || {}); }
  H.stil = function () {
    var s = stil(), e = document.documentElement.style; HD.AK = /^#[0-9a-f]{6}$/i.test(s.ak) ? s.ak : '#b9f3cf'; e.setProperty('--ak', HD.AK); e.setProperty('--gl', 'rgba(' + s.gt + ',' + s.gd / 100 + ')'); e.setProperty('--bl', 'blur(' + s.bl + 'px) saturate(165%) brightness(.8)'); e.setProperty('--ec', s.ec + 'px'); e.setProperty('--dk', 'rgba(4,10,9,' + s.dk / 100 + ')');
    var p = $('#page'); if (p) p.style.zoom = s.fs === 100 ? '' : s.fs / 100; var c = document.body.classList; c[HD.lite() ? 'add' : 'remove']('lite'); c[s.nav === 'icon' ? 'add' : 'remove']('navi');
  };
  function rg(id, l, a, b, st, v) { return '<label>' + l + '<input type="range" data-s="' + id + '" min="' + a + '" max="' + b + '" step="' + st + '" value="' + v + '"></label>'; }
  A.hstil = function () {
    var s = stil(); show('hstil', 'Farben und Glas', '<h3>Akzentfarbe</h3><div class="far">' + AK.map(function (a) { return '<button data-a="hs:ak:' + a[1] + '" class="' + (s.ak === a[1] ? 'on' : '') + '" style="background:' + a[1] + '" aria-label="' + a[0] + '"></button>'; }).join('') + '</div><h3>Glasfarbe</h3><div class="far">' + GT.map(function (a) { return '<button data-a="hs:gt:' + a[1] + '" class="' + (s.gt === a[1] ? 'on' : '') + '" style="background:rgb(' + a[1] + ')" aria-label="' + a[0] + '"></button>'; }).join('') + '</div>' +
      rg('gd', 'Deckkraft', 5, 85, 1, s.gd) + rg('bl', 'Unschärfe', 0, 30, 2, s.bl) + rg('ec', 'Runde Ecken', 6, 36, 2, s.ec) + rg('dk', 'Hintergrund abdunkeln', 0, 70, 5, s.dk) + rg('fs', 'Größe von Text und Karten', 80, 130, 5, s.fs) +
      '<h3>Leiste unten</h3><div class="chips">' + chip('hs:nav:text', 'Symbol und Name', s.nav !== 'icon') + chip('hs:nav:icon', 'Nur Symbole', s.nav === 'icon') + '</div><h3>Wetter hinter der Uhr</h3><div class="chips">' + chip('hfx:', 'Bewegt', HD.local('wxFx') !== 'aus') + chip('hfx:aus', 'Aus', HD.local('wxFx') === 'aus') + '</div><p style="margin-top:8px">Zeigt Regen, Schnee, Nebel und Sterne, wenn es draußen so ist.</p><div class="btns">' + btn('hsweg', 'Zurücksetzen', 'gh') + btn('close', 'Fertig') + '</div>');
  };
  A.hs = function (x) { var i = x.indexOf(':'), o = {}; o[x.slice(0, i)] = x.slice(i + 1); HD.local('stil', Object.assign({}, HD.local('stil') || {}, o)); H.stil(); A.hstil(); };
  A.hsweg = function () { HD.local('stil', null); H.stil(); A.hstil(); }; A.hfx = function (x) { HD.local('wxFx', x || null); A.hstil(); };
  document.addEventListener('input', function (e) {
    var t = e.target, k = t.getAttribute && t.getAttribute('data-s'), o = {}; if (k) { o[k] = +t.value; HD.local('stil', Object.assign({}, HD.local('stil') || {}, o)); H.stil(); }
    if (t.id === 'hu-g') { put({ u: Object.assign({}, cfg().u, { g: +t.value }) }); $('#uv').innerHTML = clockBox(cfg().u); }
  });

  /* ================= Bilderrahmen (Sperrbildschirm) ================= */
  H.frame = function () {
    var c = cfg(), b = c.b, w = HD.wetter.data(), l = [], x, nl = ((HD.local('news') || {}).l || []).slice(0, 8); if (b.d) l.push(HD.WDL[HD.wd(HD.day())] + ', ' + new Date().getDate() + '. ' + HD.MON[new Date().getMonth()]); if (b.w && HD.wetter.fresh()) l.push(Math.round(w.current.temperature_2m) + '°, ' + HD.wetter.code(w.current.weather_code, w.current.is_day)[1]);
    if (b.t) x = HD.upcoming(1).filter(function (q) { return !/^fe:/.test(q.e.id); })[0];
    $('#frame').className = 'fp-' + b.p; $('#frame').innerHTML = clockBox(c.u) + (l.length ? '<span>' + esc(l.join(' · ')) + '</span>' : '') + (x ? '<span>' + esc((x.e.e || '📅') + ' ' + (x.in ? HD.dayName(x.in, x.d) + ' ' : '') + (x.e.time ? x.e.time + ' ' : '') + x.e.t) + '</span>' : '') + (b.m && HD.musik.line() ? '<span>' + esc(HD.musik.line()) + '</span>' : '') + (b.tm ? HD.plus.timers().slice(0, 2).map(function (t) { return '<span>⏱ ' + HD.plus.left(t) + ' ' + esc(t.n || '') + '</span>'; }).join('') : '') + (b.f && !HD.fire.done() && HD.fire.open() ? '<span>🔥 Deine Flamme ist noch offen</span>' : '') + (b.h && nl.length ? '<span class="fnews">' + esc(nl[Math.floor(Date.now() / 6e4) % nl.length].t.replace(/\+\+/g, '').trim()) + '</span>' : '');
  };
  A.hrahm = function () { var b = cfg().b, on = function (k, t) { return chip('hr:' + k + ':' + (b[k] ? 0 : 1), t, b[k]); }; show('hrahm', 'Bilderrahmen', '<p>Zeigt nur das Foto und die Uhr. Er öffnet sich beim Tippen auf die Uhr oder von selbst.</p><h3>Position</h3><div class="chips">' + [['ul', 'Unten links'], ['um', 'Unten Mitte'], ['ur', 'Unten rechts'], ['m', 'Mitte'], ['o', 'Oben Mitte']].map(function (p) { return chip('hr:p:' + p[0], p[1], b.p === p[0]); }).join('') + '</div><h3>Anzeigen</h3><div class="chips">' + on('d', 'Datum') + on('w', 'Wetter') + on('t', 'Nächster Termin') + on('m', 'Musik') + on('tm', 'Timer') + on('f', 'Streak-Erinnerung') + on('h', 'Schlagzeilen') + '</div><h3>Von selbst öffnen</h3><div class="chips">' + [[0, 'Nie'], [2, 'Nach 2 min'], [5, 'Nach 5 min'], [15, 'Nach 15 min']].map(function (m) { return chip('hrz:' + m[0], m[1], (HD.local('frameMin') || 0) === m[0]); }).join('') + '</div><div class="btns">' + btn('huhr', 'Uhr gestalten', 'gh') + btn('hrv', 'Ansehen') + '</div>'); };
  A.hr = function (x) { var i = x.indexOf(':'), o = {}, k = x.slice(0, i); o[k] = k === 'p' ? x.slice(i + 1) : +x.slice(i + 1); put({ b: Object.assign({}, cfg().b, o) }); A.hrahm(); };
  A.hrz = function (m) { HD.local('frameMin', +m || null); A.hrahm(); }; A.hrv = function () { U().close(); U().frame(true); };

  /* ================= Kalenderansicht wählen, Übersicht ================= */
  A.hkal = function () { var c = cfg(); show('hkal', 'Wochenkalender', '<h3>Ansicht</h3><div class="chips">' + [['auto', 'Automatisch'], ['leiste', 'Leiste'], ['liste', 'Liste'], ['raster', 'Sieben Spalten']].map(function (x) { return chip('hk:w:' + x[0], x[1], c.w === x[0]); }).join('') + '</div><h3>Woche beginnt</h3><div class="chips">' + chip('hk:ab:heute', 'Heute', c.ab !== 'mo') + chip('hk:ab:mo', 'Montag', c.ab === 'mo') + '</div><div class="btns">' + btn('close', 'Fertig') + '</div>'); };
  A.hk = function (x) { var i = x.indexOf(':'), o = {}; o[x.slice(0, i)] = x.slice(i + 1); put(o); A.hkal(); };
  A.design = function () { show('design', 'Aussehen', [['hgest', 'Startseite anordnen', 'Frei verschieben, Größe ändern'], ['hvor', 'Vorlagen', VOR.length + ' fertige Startseiten'], ['huhr', 'Uhr', UHR[cfg().u.s]], ['hbild', 'Hintergrundbilder', HD.bg.count() + ' Naturfotos'], ['hstil', 'Farben und Glas', 'Akzent, Ecken, Größe'], ['hkal', 'Wochenkalender', 'Leiste, Liste, Spalten'], ['hrahm', 'Bilderrahmen', 'Sperrbildschirm'], ['hleiste', 'Bereiche unten', 'Reihenfolge und Auswahl']].map(function (x) { return '<button class="li" data-a="' + x[0] + '"><span>' + x[1] + '</span><small>' + x[2] + '</small></button>'; }).join('')); };
  H.tabs = function (T) { var o = HD.local('tabs'); if (o && !HD.local('tabsV')) { HD.local('tabsV', 1); if (o.indexOf('video') < 0) { o = o.slice(); o.splice(Math.min(2, o.length), 0, 'video'); HD.local('tabs', o); } } if (!o) return T.filter(function (t) { return t[0] !== 'smart' || HD.local('haUrl'); }); var l = o.map(function (k) { return T.filter(function (t) { return t[0] === k; })[0]; }).filter(Boolean); return l.length ? l : T; };
  A.hleiste = function () { var T = U().TABS, l = H.tabs(T).map(function (t) { return t[0]; }); show('hleiste', 'Bereiche unten', T.slice().sort(function (a, b) { var x = l.indexOf(a[0]), y = l.indexOf(b[0]); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y); }).map(function (t) { var on = l.indexOf(t[0]) > -1; return '<div class="row li"><span>' + t[2] + '</span>' + (on ? '<button class="xb" data-a="hlu:' + t[0] + '" aria-label="' + t[2] + ' nach vorn">' + ic('up', 20) + '</button>' : '') + (t[0] === 'home' || t[0] === 'apps' ? '<small>immer da</small>' : btn('hlt:' + t[0], on ? 'An' : 'Aus', (on ? '' : 'gh ') + 'sm')) + '</div>'; }).join('') + '<div class="btns">' + btn('hlweg', 'Zurücksetzen', 'gh') + btn('close', 'Fertig') + '</div>'); };
  function tl() { return H.tabs(U().TABS).map(function (t) { return t[0]; }); }
  A.hlt = function (k) { var l = tl(), i = l.indexOf(k); if (i > -1) l.splice(i, 1); else l.splice(Math.max(1, l.length - 1), 0, k); HD.local('tabs', l); A.hleiste(); };
  A.hlu = function (k) { var l = tl(), i = l.indexOf(k); if (i > 0) { l.splice(i, 1); l.splice(i - 1, 0, k); } HD.local('tabs', l); A.hleiste(); }; A.hlweg = function () { HD.local('tabs', null); A.hleiste(); };

  /* ================= Hintergrundbilder ================= */
  var cat = '';
  A.hbild = function () {
    var B = HD.bg, m = HD.local('bgMode') || 'auto', cs = HD.local('bgCats') || [], fav = HD.local('bgFav') || [], out = HD.local('bgOut') || [];
    if (cat) { var l = cat === 'fav' ? fav : B.shots(cat); return show('hbild:' + cat, cat === 'fav' ? 'Favoriten' : B.CATS[cat], '<p>Antippen für mehr. ♥ ist ein Favorit, ausgeblendete Bilder sind dunkel.</p><div class="gal">' + l.map(function (id) { return '<button data-a="hbf:' + id + '" class="' + (out.indexOf(id) > -1 ? 'out' : '') + '"><img loading="lazy" src="' + B.url(id, 300, 55) + '" alt="">' + (fav.indexOf(id) > -1 ? '<b>♥</b>' : '') + '</button>'; }).join('') + '</div><div class="btns">' + btn('hbc:', ic('left', 18) + 'Alle Motive', 'gh') + (cat === 'fav' ? '' : btn('hbt:' + cat, cs.indexOf(cat) > -1 && m === 'cats' ? 'Nicht mehr verwenden' : 'Dieses Motiv verwenden')) + '</div>'); }
    show('hbild', 'Hintergrundbilder', '<div class="btns" style="margin:0 0 12px">' + btn('hbn:-1', ic('left', 18) + 'Voriges', 'gh') + btn('hbn:1', 'Nächstes' + ic('right', 18), 'gh') + (B.id ? btn('hbf:' + B.id, 'Dieses Bild') : '') + '</div>' + U().sel('hb-m', 'Welche Bilder?', B.MODES, m) + U().sel('hb-t', 'Wechsel', { 5: 'alle 5 Minuten', 10: 'alle 10 Minuten', 30: 'alle 30 Minuten', 60: 'stündlich', 1440: 'täglich' }, HD.local('bgMin') || 30) +
      '<h3>Motive</h3><p>Haken setzen, was du sehen willst, oder ein Motiv zum Durchblättern öffnen.</p><div class="gal kat">' + Object.keys(B.CATS).map(function (k) { var on = m === 'cats' && cs.indexOf(k) > -1; return '<div><button data-a="hbc:' + k + '"><img loading="lazy" src="' + B.url(B.shots(k)[0], 300, 55) + '" alt=""><span>' + B.CATS[k] + ' <small>' + B.shots(k).length + '</small></span></button><button class="ck' + (on ? ' d' : '') + '" data-a="hbt:' + k + '" aria-pressed="' + on + '" aria-label="' + B.CATS[k] + ' verwenden">' + (on ? ic('check', 15) : '') + '</button></div>'; }).join('') + '</div>' + (fav.length ? btn('hbc:fav', '♥ Favoriten ansehen (' + fav.length + ')', 'gh full') : '') +
      '<h3>Eigene Fotos</h3><div class="th">' + B.own().map(function (o) { return '<button data-a="pdel:' + o.id + '" aria-label="Foto löschen"><img src="' + o.src + '" alt=""></button>'; }).join('') + '</div><label>Fotos hinzufügen (antippen zum Löschen)<input type="file" id="s-photo" accept="image/*" multiple></label>' + (out.length ? btn('hbo', out.length + ' ausgeblendete zurückholen', 'gh') : '') + '<p style="margin-top:14px">Fotos: Unsplash.</p>');
  };
  A.hbn = function (d) { if (/^(fix)$/.test(HD.local('bgMode'))) HD.local('bgMode', null); HD.bg.next(+d); setTimeout(function () { if (U().cur() === 'hbild') A.hbild(); }, 1500); };
  A.hbc = function (k) { cat = k; A.hbild(); };
  A.hbt = function (k) { var l = HD.local('bgMode') === 'cats' ? (HD.local('bgCats') || []).slice() : [], i = l.indexOf(k); if (i > -1) l.splice(i, 1); else l.push(k); HD.local('bgCats', l); HD.local('bgMode', l.length ? 'cats' : 'auto'); HD.bg.draw(); cat = ''; A.hbild(); };
  A.hbf = function (id) { var f = (HD.local('bgFav') || []).indexOf(id) > -1, o = (HD.local('bgOut') || []).indexOf(id) > -1; show('hbf', 'Bild', '<img src="' + HD.bg.url(id, 900, 65) + '" alt="" style="width:100%;border-radius:20px;display:block;min-height:200px;background:rgba(255,255,255,.1)"><div class="btns">' + btn('hbx:fix:' + id, 'Immer dieses zeigen') + btn('hbx:fav:' + id, f ? '♥ Kein Favorit mehr' : '♥ Favorit', 'gh') + '</div><div class="btns">' + btn('hbx:out:' + id, o ? 'Wieder zeigen' : 'Nicht mehr zeigen', 'gh') + btn('hbild', 'Zurück', 'gh') + '</div>'); };
  A.hbx = function (x) { var i = x.indexOf(':'), k = x.slice(0, i), id = x.slice(i + 1), n = { fav: 'bgFav', out: 'bgOut' }[k]; if (k === 'fix') { HD.local('bgFix', id); HD.local('bgMode', 'fix'); HD.bg.draw(); HD.toast('Dieses Bild bleibt jetzt stehen'); return A.hbild(); } var l = (HD.local(n) || []).slice(), q = l.indexOf(id); if (q > -1) l.splice(q, 1); else l.push(id); HD.local(n, l.length ? l : null); HD.bg.draw(); A.hbf(id); };
  A.hbo = function () { HD.local('bgOut', null); A.hbild(); };
  document.addEventListener('change', function (e) { var t = e.target; if (t.id === 'hb-m') { if (t.value === 'fix') { if (!HD.local('bgFix') && !HD.bg.id) return; if (HD.bg.id) HD.local('bgFix', HD.bg.id); } if (t.value === 'cats' && !(HD.local('bgCats') || []).length) { HD.toast('Hake unten die Motive an'); } HD.local('bgMode', t.value); HD.bg.draw(); A.hbild(); } if (t.id === 'hb-t') { HD.local('bgMin', +t.value); HD.bg.draw(); } });

  /* Lange auf die Startseite drücken: gestalten */
  var lp = 0, lx, ly; document.addEventListener('touchstart', function (e) { clearTimeout(lp); if (H.edit || !U() || U().cur() || U().framed() || !e.target.closest || !e.target.closest('.home') || e.touches.length > 1) return; lx = e.touches[0].clientX; ly = e.touches[0].clientY; lp = setTimeout(function () { H.lang = Date.now(); A.hgest(); }, 700); }, { passive: true });
  document.addEventListener('touchmove', function (e) { if (Math.abs(e.touches[0].clientX - lx) + Math.abs(e.touches[0].clientY - ly) > 12) clearTimeout(lp); }, { passive: true }); document.addEventListener('touchend', function () { clearTimeout(lp); }, { passive: true });
})();
