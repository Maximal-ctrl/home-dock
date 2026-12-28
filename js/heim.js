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
    ['Minimal', { l: ['uhr', 'datum', 'wetter'], r: [] }], ['Wetter', { l: ['uhr', 'datum', 'wetter'], r: ['tage', 'sonne', 'woche'] }], ['Musik und News', { l: ['uhr', 'datum', 'musik', 'wetter'], r: ['sender', 'news', 'woche'] }], ['Zuhause', { l: ['uhr', 'datum', 'wetter', 'timer'], r: ['geraete', 'solar', 'einkauf', 'notizen'] }]
  ];
  function cfg() { var c = HD.local('heim') || {}; return { l: c.l || STD.l, r: c.r || STD.r, w: c.w || 'auto', ab: c.ab || 'heute', u: Object.assign({ s: 'klassisch', g: 100, f: '#ffffff', p: 'l', sek: 0 }, c.u), b: Object.assign({ p: 'ul', d: 1, w: 1, t: 1, m: 1, tm: 1, h: 0, f: 0 }, c.b) }; }
  function put(p) { HD.local('heim', Object.assign({}, HD.local('heim') || {}, p)); }
  H.cfg = cfg;
  function one(id, col) {
    var w = R[id], h = ''; if (!w) return ''; try { h = w.f(col) || ''; } catch (e) { if (window.console) console.error(id, e); }
    if (!h && !H.edit) return ''; if (w.p && h && (col === 'r')) h = '<section class="glass card">' + h + '</section>';
    if (!H.edit) return h;
    return '<div class="hw" data-w="' + id + '"><div class="hwb"><span>' + w.n + '</span>' + [['up', 'up', 'Nach oben'], ['dn', 'down', 'Nach unten'], ['sw', 'swap', 'Andere Seite'], ['rm', 'x', 'Entfernen']].map(function (b) { return '<button data-a="hw' + b[0] + ':' + id + '" aria-label="' + w.n + ': ' + b[2] + '">' + ic(b[1], 20) + '</button>'; }).join('') + '</div><div class="hwi">' + (h || '<p class="mut">Erscheint, sobald es etwas zu zeigen gibt.</p>') + '</div></div>';
  }
  H.html = function () {
    var c = cfg(), l = c.l.map(function (x) { return one(x, 'l'); }).join(''), r = c.r.map(function (x) { return one(x, 'r'); }).join('');
    var bar = H.edit ? '<div class="hed glass">' + btn('hadd', ic('plus', 18) + 'Element') + btn('hvor', 'Vorlagen', 'gh') + btn('huhr', 'Uhr', 'gh') + btn('hstil', 'Farben', 'gh') + btn('hbild', 'Bilder', 'gh') + btn('hfertig', 'Fertig') + '</div>' : '';
    return bar + '<div class="home' + (r || H.edit ? '' : ' solo') + (H.edit ? ' ed' : '') + ' al-' + c.u.p + '"><div class="l' + (HD.plus.timers().length ? ' tmon' : '') + (HD.musik.cur() ? ' muon' : '') + '">' + l + '</div>' + (r || H.edit ? '<div class="r">' + r + '</div>' : '') + '</div>';
  };
  function move(id, f) { var c = cfg(), l = c.l.slice(), r = c.r.slice(); f(l.indexOf(id) > -1 ? l : r, l, r); put({ l: l, r: r }); U().draw(); }
  A.hwup = function (id) { move(id, function (a) { var i = a.indexOf(id); if (i > 0) { a.splice(i, 1); a.splice(i - 1, 0, id); } }); };
  A.hwdn = function (id) { move(id, function (a) { var i = a.indexOf(id); if (i > -1 && i < a.length - 1) { a.splice(i, 1); a.splice(i + 1, 0, id); } }); };
  A.hwsw = function (id) { move(id, function (a, l, r) { a.splice(a.indexOf(id), 1); (a === l ? r : l).push(id); }); };
  A.hwrm = function (id) { move(id, function (a) { a.splice(a.indexOf(id), 1); }); };
  A.hedit = A.hedit || null; delete A.hedit;
  A.hgest = function () { if (U().cur()) U().close(); H.edit = true; U().go('home'); H.edit = true; U().draw(); };
  A.hfertig = function () { H.edit = false; U().draw(); };
  A.hadd = function () { var c = cfg(), da = c.l.concat(c.r), l = Object.keys(R).filter(function (k) { return da.indexOf(k) < 0; }); show('hadd', 'Element hinzufügen', '<p>Antippen setzt das Element rechts unten ein. Dort kannst du es verschieben.</p>' + l.map(function (k) { return '<button class="li" data-a="haddx:' + k + '"><span>' + R[k].n + '</span><small>' + (R[k].i || '') + '</small></button>'; }).join('') || '<p>Alle Elemente sind schon da.</p>'); };
  A.haddx = function (k) { var c = cfg(); if (c.l.concat(c.r).indexOf(k) < 0) put(R[k].links ? { l: c.l.concat([k]) } : { r: c.r.concat([k]) }); H.edit = true; U().close(); };
  A.hvor = function () { show('hvor', 'Vorlagen', '<p>Eine Vorlage ersetzt die jetzige Anordnung. Uhr, Farben und Bilder bleiben.</p>' + VOR.map(function (v, i) { return '<button class="li" data-a="hvorx:' + i + '"><span>' + v[0] + '</span><small>' + v[1].l.concat(v[1].r).length + ' Elemente</small></button>'; }).join('') + '<h3>Auf andere Geräte mitnehmen</h3><div class="btns">' + btn('hsich', 'Dieses Design sichern', 'gh') + (HD.get('meta', 'heim') ? btn('hhol', 'Gesichertes laden', 'gh') : '') + '</div>'); };
  A.hvorx = function (i) { var v = VOR[i][1]; put({ l: v.l.slice(), r: v.r.slice(), w: v.w || 'auto' }); U().close(); };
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
  H.tick = function () { var c = cfg().u; if (!c.sek) return; [].forEach.call(document.querySelectorAll('#clk>div,#frame .clock>div,#uv>div>div'), function (e) { e.innerHTML = H.clock(U().cur() === 'huhr' ? cfg().u : c); }); };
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
    var p = $('#page'); if (p) p.style.zoom = s.fs === 100 ? '' : s.fs / 100; document.body.className = (HD.local('glass') || '') + (s.nav === 'icon' ? ' navi' : '');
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
  A.design = function () { show('design', 'Aussehen', [['hgest', 'Startseite anordnen', 'Verschieben, hinzufügen, entfernen'], ['hvor', 'Vorlagen', VOR.length + ' fertige Startseiten'], ['huhr', 'Uhr', UHR[cfg().u.s]], ['hbild', 'Hintergrundbilder', HD.bg.count() + ' Naturfotos'], ['hstil', 'Farben und Glas', 'Akzent, Ecken, Größe'], ['hkal', 'Wochenkalender', 'Leiste, Liste, Spalten'], ['hrahm', 'Bilderrahmen', 'Sperrbildschirm'], ['hleiste', 'Bereiche unten', 'Reihenfolge und Auswahl']].map(function (x) { return '<button class="li" data-a="' + x[0] + '"><span>' + x[1] + '</span><small>' + x[2] + '</small></button>'; }).join('')); };
  H.tabs = function (T) { var o = HD.local('tabs'); if (!o) return T.filter(function (t) { return t[0] !== 'smart' || HD.local('haUrl'); }); var l = o.map(function (k) { return T.filter(function (t) { return t[0] === k; })[0]; }).filter(Boolean); return l.length ? l : T; };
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
  var lp = 0, lx, ly; document.addEventListener('touchstart', function (e) { clearTimeout(lp); if (H.edit || !U() || U().cur() || U().framed() || !e.target.closest || !e.target.closest('.home .l') || e.touches.length > 1) return; lx = e.touches[0].clientX; ly = e.touches[0].clientY; lp = setTimeout(function () { H.lang = Date.now(); A.hgest(); }, 700); }, { passive: true });
  document.addEventListener('touchmove', function (e) { if (Math.abs(e.touches[0].clientX - lx) + Math.abs(e.touches[0].clientY - ly) > 12) clearTimeout(lp); }, { passive: true }); document.addEventListener('touchend', function () { clearTimeout(lp); }, { passive: true });
})();
