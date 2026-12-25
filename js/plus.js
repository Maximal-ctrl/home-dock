/* Alltagsfunktionen der Zentrale: Tagesüberblick, Wecker, Timer, Nachrichten, Wetterwarnungen, Abfahrten, Essensplan, Haushalt, Routinen, Notizen.
   Wird vor dock.js geladen; die Oberfläche kommt zur Laufzeit über window.UI. */
(function () {
  'use strict';
  var X = HD.plus = {}, A = X.A = {}, esc = HD.esc, ic = HD.icon, nf = HD.nf;
  function U() { return window.UI; }
  function $(s) { return document.querySelector(s); }
  function hm(d) { d = d || new Date(); return HD.z(d.getHours()) + ':' + HD.z(d.getMinutes()); }
  function mmss(ms) { var s = Math.max(0, Math.ceil(ms / 1000)); return (s >= 3600 ? Math.floor(s / 3600) + ':' : '') + HD.z(Math.floor(s / 60) % 60) + ':' + HD.z(s % 60); }
  function btn(a, t, c) { return '<button class="pill ' + (c || '') + '" data-a="' + esc(a) + '">' + t + '</button>'; }
  function li(a, l, r) { return '<button class="li" data-a="' + esc(a) + '"><span>' + l + '</span><small>' + (r || '') + '</small></button>'; }
  function show(id, title, html) { U().open(title, html, id); }
  function shown(id) { return U().cur() === id; }
  async function get(u, opt) { var r = await fetch(u, opt); if (!r.ok) throw new Error('Fehler ' + r.status); return r; }

  /* ================= Wetter-Zusatz: Regen, Luft, Pollen, amtliche Warnungen ================= */
  var PO = [['alder_pollen', 'Erle', 10, 100], ['birch_pollen', 'Birke', 10, 100], ['grass_pollen', 'Gräser', 5, 50], ['mugwort_pollen', 'Beifuß', 5, 20], ['ragweed_pollen', 'Ambrosia', 5, 20]];
  X.weather = async function () {
    var c = HD.local('city'); if (!c) { HD.local('wx2', null); return; }
    var la = c.lat.toFixed(2), lo = c.lon.toFixed(2), o = { at: Date.now(), key: la + lo }, old = HD.local('wx2') || {}, j = function (r) { return r.json(); }; if (old.key !== o.key) old = {};
    await Promise.all([
      get('https://api.open-meteo.com/v1/forecast?latitude=' + la + '&longitude=' + lo + '&minutely_15=precipitation&forecast_minutely_15=16&timezone=auto').then(j).then(function (x) { o.rain = x.minutely_15.time.map(function (t, i) { return [t, x.minutely_15.precipitation[i] || 0]; }); }).catch(function () { o.rain = old.rain; }),
      get('https://air-quality-api.open-meteo.com/v1/air-quality?latitude=' + la + '&longitude=' + lo + '&current=european_aqi&hourly=' + PO.map(function (p) { return p[0]; }).join(',') + '&timezone=auto&forecast_days=1').then(j).then(function (x) { o.aqi = x.current.european_aqi; o.pol = PO.map(function (p) { return Math.max.apply(null, (x.hourly[p[0]] || [0]).map(function (v) { return v || 0; })); }); o.pday = HD.day(); }).catch(function () { }),
      get('https://api.brightsky.dev/alerts?lat=' + la + '&lon=' + lo).then(j).then(function (x) { o.warn = (x.alerts || []).map(function (w) { return { e: w.event_de || '', h: w.headline_de || '', t: w.description_de || '', i: w.instruction_de || '', s: w.severity, a: w.onset, b: w.expires }; }); }).catch(function () { o.warn = old.warn; })
    ]);
    HD.local('wx2', o); if (!U().cur()) U().draw();
  };
  function wx2() { var w = HD.local('wx2'), c = HD.local('city'); return w && c && Date.now() - w.at < 3 * 36e5 ? w : {}; }
  function warns() { var n = Date.now(); return (wx2().warn || []).filter(function (w) { return !w.b || new Date(w.b) > n; }); }
  function cap(s) { s = String(s).toLowerCase(); return s.charAt(0).toUpperCase() + s.slice(1); }
  function rainText() {
    var n = HD.day() + 'T' + hm(), l = (wx2().rain || []).filter(function (x) { return x[0] > n; }); if (l.length < 2) return '';
    var wet = l[0][1] >= 0.1, i; for (i = 1; i < l.length; i++) if ((l[i][1] >= 0.1) !== wet) return wet ? 'Niederschlag bis etwa ' + l[i - 1][0].slice(11) + ' Uhr' : 'Niederschlag ab etwa ' + l[i - 1][0].slice(11) + ' Uhr';
    return wet ? 'Niederschlag in den nächsten Stunden' : '';
  }
  function moon() { var a = ((Date.now() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 % 29.530588853 + 29.530588853) % 29.530588853, i = Math.floor(a / 29.530588853 * 8 + 0.5) % 8; return ['🌑 Neumond', '🌒 zunehmende Sichel', '🌓 erstes Viertel', '🌔 zunehmender Mond', '🌕 Vollmond', '🌖 abnehmender Mond', '🌗 letztes Viertel', '🌘 abnehmende Sichel'][i]; }
  X.wxExtra = function () {
    var w = wx2(), h = warns().map(function (x, i) { return li('warn:' + i, '⚠️ ' + esc(cap(x.e)), 'Details'); }).join(''), r = rainText(), o = [];
    if (r) o.push(r + '.'); else if (w.rain) o.push('In den nächsten drei Stunden bleibt es voraussichtlich trocken.');
    if (w.aqi != null) o.push('Luftqualität: ' + (w.aqi <= 20 ? 'gut' : w.aqi <= 40 ? 'ordentlich' : w.aqi <= 60 ? 'mäßig' : w.aqi <= 80 ? 'schlecht' : 'sehr schlecht') + ' (Index ' + nf(w.aqi) + ').');
    if (w.pol && w.pday === HD.day()) { var p = PO.map(function (q, i) { var v = w.pol[i]; return v >= 1 ? q[1] + ' ' + (v > q[3] ? 'stark' : v > q[2] ? 'mittel' : 'schwach') : ''; }).filter(Boolean); o.push('Pollen: ' + (p.join(', ') || 'heute kaum welche') + '.'); }
    o.push('Mond: ' + moon() + '.'); return h + '<p' + (h ? ' style="margin-top:10px"' : '') + '>' + o.join(' ') + '</p>';
  };
  A.warn = function (i) { var w = warns()[i]; if (!w) return; var f = function (t) { var d = new Date(t); return HD.WD[HD.wd(HD.day(d))] + ' ' + hm(d); }; show('warn', cap(w.e), '<p><b>' + esc(w.h) + '</b></p><p>' + (w.a ? f(w.a) : '') + (w.b ? ' bis ' + f(w.b) + ' Uhr' : '') + '</p><p>' + esc(w.t) + '</p>' + (w.i ? '<p>' + esc(w.i) + '</p>' : '') + '<p>Quelle: Deutscher Wetterdienst</p>'); };

  /* ================= Nachrichten ================= */
  var nBusy = false;
  X.news = async function (force) {
    if (HD.local('newsOff') || nBusy) return; var o = HD.local('news'); if (!force && o && Date.now() - o.at < 30 * 6e4) return; if (o && Date.now() - o.at < 2 * 6e4) return; nBusy = true;
    try {
      var d = new DOMParser().parseFromString(await (await get('https://www.tagesschau.de/index~rss2.xml')).text(), 'text/xml'), l = [].slice.call(d.querySelectorAll('item'), 0, 15).map(function (x) { var g = function (n) { var e = x.querySelector(n); return e ? e.textContent.trim() : ''; }, u = g('link'), p = new Date(g('pubDate')); var c = (x.getElementsByTagName('content:encoded')[0] || {}).textContent || '', m = /<img[^>]+src="(https:\/\/images\.tagesschau\.de\/[^"?]+)/.exec(c); return { t: g('title').slice(0, 200), d: g('description').slice(0, 900), i: m ? m[1] : '', u: /^https:\/\//.test(u) ? u : '', at: isNaN(p) ? 0 : +p }; }).filter(function (x) { return x.t; });
      if (l.length) HD.local('news', { at: Date.now(), l: l });
    } catch (e) { /* alte Meldungen bleiben stehen */ }
    nBusy = false; if (shown('news')) A.news();
  };
  function news() { var n = HD.local('news'); return n && !HD.local('newsOff') && Date.now() - n.at < 6 * 36e5 ? n.l : []; }
  function nImg(x, w) { return x.i ? '<span class="ni"><img src="' + esc(x.i + '?width=' + w) + '" alt="" onerror="this.parentNode.remove()"></span>' : ''; }
  function nAt(x) { return x.at ? (HD.day(new Date(x.at)) === HD.day() ? 'Heute' : HD.short(HD.day(new Date(x.at)))) + ', ' + hm(new Date(x.at)) + ' Uhr' : ''; }
  A.news = function () {
    var l = news(), off = HD.local('newsOff'); if (!off) X.news();
    show('news', 'Nachrichten', (off ? '<p>Nachrichten sind ausgeschaltet.</p>' : l.map(function (x, i) { return '<button class="nw" data-a="nwo:' + i + '">' + nImg(x, 512) + '<span class="nx"><b>' + esc(x.t) + '</b><small>' + nAt(x) + '</small></span></button>'; }).join('') || '<p>Gerade nicht erreichbar.</p>') + '<p style="margin-top:12px">Quelle: tagesschau.de</p><div class="btns">' + btn('newsoff', off ? 'Einschalten' : 'Ausschalten', 'gh') + '</div>');
  };
  A.nwo = function (i) {
    var l = news(), x = l[i = +i]; if (!x) return A.news();
    show('nwo', 'Nachricht', '<div class="nbig">' + nImg(x, 1280) + '<small>' + nAt(x) + '</small><h2>' + esc(x.t) + '</h2>' + (x.d && x.d !== x.t ? '<p>' + esc(x.d) + '</p>' : '<p>Zu dieser Meldung gibt es keinen Kurztext.</p>') + '</div><div class="btns">' + btn('news', ic('left', 18) + 'Alle', 'gh') + (l[i + 1] ? btn('nwo:' + (i + 1), 'Nächste' + ic('right', 18)) : '') + '</div>' + (x.u ? '<p class="nts2"><a class="pill gh sm" href="' + esc(x.u) + '" target="_blank" rel="noopener">Bei der Tagesschau lesen</a></p>' : ''));
    var s = document.querySelector('.sh'); if (s) s.scrollTop = 0;
  };
  A.newsoff = function () { HD.local('newsOff', HD.local('newsOff') ? null : 1); X.news(true); A.news(); };

  /* ================= Abfahrten (Transitous) ================= */
  var dep = {}, dBusy = {}, sFound = [], TR = 'https://api.transitous.org/api/v1/';
  function stops() { return HD.all('stops').sort(function (a, b) { return a.o - b.o; }); }
  function tget(p) { return get(TR + p, { referrerPolicy: 'origin' }).then(function (r) { return r.json(); }); }
  async function loadDep(s, max) {
    var c = dep[s.id]; if (dBusy[s.id] || (c && Date.now() - c.at < max)) return; dBusy[s.id] = 1;
    try { var j = await tget('stoptimes?stopId=' + encodeURIComponent(s.sid) + '&n=14'); dep[s.id] = { at: Date.now(), l: (j.stopTimes || []).map(function (x) { var p = x.place || {}, a = new Date(p.departure || p.scheduledDeparture || 0), b = new Date(p.scheduledDeparture || p.departure || 0); return { n: String(x.routeShortName || x.displayName || '').slice(0, 12), z: String(x.headsign || '').slice(0, 60), t: +a, late: x.realTime ? Math.round((a - b) / 6e4) : 0, off: x.cancelled || p.cancelled ? 1 : 0, gl: p.track || '' }; }).filter(function (x) { return x.t; }) }; }
    catch (e) { dep[s.id] = { at: Date.now(), l: c ? c.l : [], err: 1 }; }
    dBusy[s.id] = 0; if (shown('dep')) A.dep();
  }
  function next(s, n) { var c = dep[s.id]; return c ? c.l.filter(function (x) { return x.t > Date.now() + (s.walk || 0) * 6e4; }).slice(0, n) : []; }
  A.dep = function () {
    var l = stops(); l.forEach(function (s) { loadDep(s, 55e3); });
    show('dep', 'Abfahrten', l.map(function (s) {
      var c = dep[s.id], d = next(s, 6); return '<div class="row"><h3 class="sp">' + esc(s.n) + (s.walk ? ' <small>' + s.walk + ' min Weg</small>' : '') + '</h3>' + btn('stop:' + s.id, 'Ändern', 'gh') + '</div>' +
        (d.map(function (x) { var m = Math.floor((x.t - Date.now()) / 6e4); return '<div class="li"><b class="ln">' + esc(x.n) + '</b><span>' + esc(x.z) + (x.gl ? ' · Gl. ' + esc(x.gl) : '') + '</span><small>' + (x.off ? 'fällt aus' : (m < 60 ? m + ' min' : hm(new Date(x.t))) + (x.late > 0 ? ' (+' + x.late + ')' : '')) + '</small></div>'; }).join('') || '<p>' + (!c ? 'Lade …' : c.err ? 'Gerade nicht erreichbar.' : 'Keine Abfahrten gefunden.') + '</p>');
    }).join('') + '<h3>Haltestelle hinzufügen</h3>' + U().inp('d-q', 'Name und Ort', '', 'placeholder="z. B. Altona, Hamburg"') + btn('stopq', 'Suchen') + '<div id="d-l"></div><p style="margin-top:16px">Fahrplandaten: <a href="https://transitous.org/sources/" target="_blank" rel="noopener">Transitous</a>, © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></p>');
  };
  A.stopq = async function () { var q = U().val('d-q'); if (!q) return; try { sFound = (await tget('geocode?language=de&type=STOP&text=' + encodeURIComponent(q))).slice(0, 8); $('#d-l').innerHTML = sFound.map(function (x, i) { return li('stopadd:' + i, esc(x.name), esc(((x.areas || []).filter(function (a) { return a['default']; })[0] || {}).name || '')); }).join('') || '<p>Nichts gefunden.</p>'; } catch (e) { HD.toast('Suche nicht erreichbar'); } };
  A.stopadd = function (i) { var x = sFound[i]; HD.put('stops', HD.uid(), { n: String(x.name).slice(0, 80), sid: x.id, walk: 5, o: Date.now() }); A.dep(); };
  A.stop = function (id) { var s = HD.get('stops', id); show('stop', s.n, U().inp('d-w', 'Dein Weg zur Haltestelle in Minuten', s.walk || 0, 'inputmode="numeric"') + U().sel('d-h', 'Nächste Abfahrt auf der Startseite', { '': 'Nein', 1: 'Ja' }, s.home || '') + '<div class="btns">' + btn('stopsave:' + id, 'Speichern') + btn('stopdel:' + id, 'Entfernen', 'rd') + '</div>'); };
  A.stopsave = function (id) { HD.patch('stops', id, { walk: Math.max(0, Math.min(120, HD.num(U().val('d-w'), 1) || 0)), home: U().val('d-h') ? 1 : 0 }); A.dep(); };
  A.stopdel = function (id) { HD.del('stops', id); A.dep(); };

  /* ================= Feiertage und Schulferien ================= */
  X.LAND = { '': 'Nicht anzeigen', 'DE-BW': 'Baden-Württemberg', 'DE-BY': 'Bayern', 'DE-BE': 'Berlin', 'DE-BB': 'Brandenburg', 'DE-HB': 'Bremen', 'DE-HH': 'Hamburg', 'DE-HE': 'Hessen', 'DE-MV': 'Mecklenburg-Vorpommern', 'DE-NI': 'Niedersachsen', 'DE-NW': 'Nordrhein-Westfalen', 'DE-RP': 'Rheinland-Pfalz', 'DE-SL': 'Saarland', 'DE-SN': 'Sachsen', 'DE-ST': 'Sachsen-Anhalt', 'DE-SH': 'Schleswig-Holstein', 'DE-TH': 'Thüringen' };
  var fc = null;
  X.holidays = async function () {
    var l = HD.local('land'), o = HD.local('ferien'); if (!l) { if (o) { HD.local('ferien', null); fc = null; } return; } if (o && o.l === l && Date.now() - o.at < 7 * 864e5) return;
    var q = '?countryIsoCode=DE&languageIsoCode=DE&subdivisionCode=' + l + '&validFrom=' + HD.addDays(HD.day(), -45) + '&validTo=' + HD.addDays(HD.day(), 400);
    try { var r = await Promise.all(['PublicHolidays', 'SchoolHolidays'].map(function (k) { return get('https://openholidaysapi.org/' + k + q).then(function (x) { return x.json(); }); })); if (HD.local('land') !== l) return; HD.local('ferien', { l: l, at: Date.now(), d: r[0].map(function (x) { return [x.startDate, x.endDate, x.name[0].text, 0]; }).concat(r[1].map(function (x) { return [x.startDate, x.endDate, x.name[0].text, 1]; })) }); fc = null; U().draw(); } catch (e) { /* beim nächsten Mal */ }
  };
  var on0 = HD.eventsOn;
  HD.eventsOn = function (d, all) {
    if (!fc) { fc = {}; ((HD.local('ferien') || {}).d || []).forEach(function (x) { for (var i = 0, q = x[0]; q <= x[1] && i < 60; i++, q = HD.addDays(q, 1)) (fc[q] = fc[q] || []).push({ id: 'fe:' + x[0], t: x[2], e: x[3] ? '🎒' : '🎉', date: x[0], end: x[1], time: '', mehr: i ? 1 : 0 }); }); }
    return (fc[d] || []).concat(on0(d, all));
  };

  /* ================= Timer, Stoppuhr, Weltuhr ================= */
  var sw = { on: 0, sum: 0, laps: [] };
  function timers() { return (HD.local('timers') || []).sort(function (a, b) { return a.end - b.end; }); }
  X.timers = timers; X.left = function (t) { return '<b class="tleft" data-t="' + t.id + '">' + mmss(t.end - Date.now()) + '</b>'; };
  A.timer = function () {
    var l = timers();
    show('timer', 'Timer', l.map(function (t) { return '<div class="row" style="margin-bottom:8px"><span class="sp">' + esc(t.n) + '<div class="tmr">' + X.left(t) + '</div></span>' + btn('tdone:' + t.id, 'Stopp', 'rd') + '</div>'; }).join('') + U().inp('t-n', 'Name (optional)', '', 'placeholder="z. B. Nudeln"') + '<div class="chips">' + [1, 3, 5, 7, 10, 15, 20, 25, 30, 45, 60, 90].map(function (m) { return '<button data-a="tm:' + m + '">' + m + ' min</button>'; }).join('') + '</div><h3>Konzentriert arbeiten</h3><p>25 Minuten arbeiten, dann startet von selbst eine Pause von 5 Minuten.</p>' + btn('fokus', 'Fokus starten', 'gh'));
  };
  function addT(n, m, x) { U().sound(); HD.local('timers', timers().concat([Object.assign({ id: HD.uid(), n: n, end: Date.now() + m * 6e4 }, x || {})])); }
  A.tm = function (m) { addT(U().val('t-n').slice(0, 40) || m + ' Minuten', +m); A.timer(); }; A.tdone = function (id) { HD.local('timers', timers().filter(function (t) { return t.id !== id; })); A.timer(); }; A.fokus = function () { addT('Fokus', 25, { dann: 1 }); A.timer(); };
  var ZO = { 'America/Los_Angeles': 'Los Angeles', 'America/New_York': 'New York', 'America/Sao_Paulo': 'São Paulo', 'Europe/London': 'London', 'Europe/Berlin': 'Berlin', 'Europe/Istanbul': 'Istanbul', 'Asia/Dubai': 'Dubai', 'Asia/Kolkata': 'Delhi', 'Asia/Bangkok': 'Bangkok', 'Asia/Shanghai': 'Peking', 'Asia/Tokyo': 'Tokio', 'Australia/Sydney': 'Sydney' };
  function zt(z) { try { return new Date().toLocaleTimeString('de-DE', { timeZone: z, hour: '2-digit', minute: '2-digit' }); } catch (e) { return '–'; } }
  function swNow() { return sw.sum + (sw.on ? Date.now() - sw.on : 0); }
  function swT(ms) { return HD.z(Math.floor(ms / 6e4)) + ':' + HD.z(Math.floor(ms / 1000) % 60) + ',' + Math.floor(ms / 100) % 10; }
  var swIv = null;
  A.uhren = function () {
    var zs = HD.local('zonen') || ['America/New_York', 'Asia/Tokyo'];
    show('uhren', 'Stoppuhr und Weltuhr', '<div class="tmr" id="sw" style="text-align:center">' + swT(swNow()) + '</div><div class="btns">' + btn('sw', sw.on ? 'Stopp' : 'Start') + btn('swr', sw.on ? 'Runde' : 'Zurücksetzen', 'gh') + '</div>' + sw.laps.map(function (x, i) { return '<div class="li"><span>Runde ' + (sw.laps.length - i) + '</span><small>' + swT(x) + '</small></div>'; }).join('') + '<h3>Weltuhr</h3>' + zs.map(function (z) { return '<div class="li"><span>' + (ZO[z] || esc(z)) + '</span><b>' + zt(z) + '</b></div>'; }).join('') + '<div class="chips" style="margin-top:14px">' + Object.keys(ZO).map(function (z) { return '<button data-a="zone:' + z + '" class="' + (zs.indexOf(z) > -1 ? 'on' : '') + '">' + ZO[z] + '</button>'; }).join('') + '</div>');
    if (!swIv) swIv = setInterval(function () { var e = $('#sw'); if (!e) { clearInterval(swIv); swIv = null; } else if (sw.on) e.textContent = swT(swNow()); }, 100);
  };
  A.sw = function () { if (sw.on) { sw.sum = swNow(); sw.on = 0; } else sw.on = Date.now(); A.uhren(); }; A.swr = function () { if (sw.on) sw.laps.unshift(swNow() - sw.laps.reduce(function (a, b) { return a + b; }, 0)); else sw = { on: 0, sum: 0, laps: [] }; A.uhren(); };
  A.zone = function (z) { var l = HD.local('zonen') || ['America/New_York', 'Asia/Tokyo'], i = l.indexOf(z); if (i > -1) l.splice(i, 1); else l.push(z); HD.local('zonen', l); A.uhren(); };

  /* ================= Wecker mit Lichtaufgang (nur auf diesem Gerät) ================= */
  var ring = null, haStep = -1;
  function alarms() { return HD.local('alarms') || []; }
  function saveAl(l) { HD.local('alarms', l); }
  function when(a) {                                          /* nächster Weckzeitpunkt */
    var n = new Date(), p = a.t.split(':'); for (var i = 0; i < 8; i++) { var d = HD.addDays(HD.day(), i), t = HD.date(d); t.setHours(+p[0], +p[1], 0, 0); if (t <= n || (a.days && a.days.length && a.days.indexOf(HD.wd(d)) < 0) || a.last === d) continue; return +t; } return 0;
  }
  function nextAl() { return alarms().filter(function (a) { return a.on; }).map(function (a) { return { a: a, t: a.snz && a.snz > Date.now() ? a.snz : when(a) }; }).filter(function (x) { return x.t; }).sort(function (x, y) { return x.t - y.t; })[0]; }
  function daysT(a) { return !a.days || !a.days.length ? 'Einmalig' : a.days.length === 7 ? 'Jeden Tag' : a.days.join() === '0,1,2,3,4' ? 'Mo bis Fr' : a.days.map(function (d) { return HD.WD[d]; }).join(', '); }
  X.alText = function () { var n = nextAl(); if (!n) return 'Mit Lichtaufgang'; var d = HD.diff(HD.day(), HD.day(new Date(n.t))); return HD.dayName(d, HD.day(new Date(n.t))) + ', ' + hm(new Date(n.t)); };
  A.alarm = function () {
    U().sound(); show('alarm', 'Wecker', alarms().map(function (a) { return '<div class="row alr"><button class="sp" data-a="aled:' + a.id + '"><div class="tmr">' + a.t + '</div><small>' + esc(a.n ? a.n + ' · ' : '') + daysT(a) + (a.light ? ' · Licht ' + a.light + ' min vorher' : '') + '</small></button>' + btn('altog:' + a.id, a.on ? 'An' : 'Aus', a.on ? '' : 'gh') + '</div>'; }).join('') + '<div class="btns">' + btn('aled', ic('plus', 18) + 'Neuer Wecker') + btn('altest', 'Ton testen', 'gh') + '</div><p style="margin-top:14px">Der Wecker klingelt nur, solange die Zentrale offen ist, das Gerät am Strom hängt und nicht stummgeschaltet ist. Tippe die Zentrale nach jedem Neustart einmal an, sonst bleibt der Ton aus. Für wichtige Termine stelle zusätzlich den normalen Wecker.</p>');
  };
  A.altest = function () { U().beep(); }; A.altog = function (id) { saveAl(alarms().map(function (a) { if (a.id === id) { a.on = a.on ? 0 : 1; delete a.snz; delete a.last; } return a; })); A.alarm(); };
  A.aled = function (id) {
    var a = alarms().filter(function (x) { return x.id === id; })[0] || { t: '07:00', days: [0, 1, 2, 3, 4], light: 15 }, ls = { '': 'Keine Lampe' }; HD.all('tiles').forEach(function (t) { if (/^light\./.test(t.eid)) ls[esc(t.eid)] = esc(t.name); });
    show('aled', id ? 'Wecker ändern' : 'Neuer Wecker', '<div class="two">' + U().inp('al-t', 'Uhrzeit', a.t, 'type="time"') + U().inp('al-n', 'Name (optional)', a.n || '') + '</div><label>Tage (keiner = einmalig)</label><div class="chips" id="al-d">' + HD.WD.map(function (w, i) { return '<button data-a="hday" class="' + ((a.days || []).indexOf(i) > -1 ? 'on' : '') + '">' + w + '</button>'; }).join('') + '</div><div class="two" style="margin-top:14px">' + U().sel('al-l', 'Bildschirm wird hell', { 0: 'Gar nicht vorher', 5: '5 min vorher', 15: '15 min vorher', 30: '30 min vorher' }, a.light || 0) + U().sel('al-h', 'Lampe mit hochdimmen', ls, a.ha || '') + '</div><div class="btns">' + btn('alsave:' + (id || ''), 'Speichern') + (id ? btn('aldel:' + id, 'Löschen', 'rd') : '') + '</div>');
  };
  A.alsave = function (id) { var t = U().val('al-t').slice(0, 5), d = []; if (!/^\d\d:\d\d$/.test(t)) return HD.toast('Uhrzeit fehlt'); [].forEach.call(document.querySelectorAll('#al-d button'), function (b, i) { if (b.classList.contains('on')) d.push(i); }); var v = { id: id || HD.uid(), t: t, n: U().val('al-n').slice(0, 40), days: d, light: +U().val('al-l'), ha: U().val('al-h'), on: 1 }; saveAl(alarms().filter(function (a) { return a.id !== id; }).concat([v]).sort(function (a, b) { return a.t < b.t ? -1 : 1; })); A.alarm(); };
  A.aldel = function (id) { saveAl(alarms().filter(function (a) { return a.id !== id; })); A.alarm(); };
  function endAl(snz) { var id = ring && ring.id; ring = null; haStep = -1; $('#ring').hidden = true; dawn(0); saveAl(alarms().map(function (a) { if (a.id === id) { if (snz) a.snz = Date.now() + 9 * 6e4; else { delete a.snz; a.last = HD.day(); if (!a.days || !a.days.length) a.on = 0; } } return a; })); }
  A.alstop = function () { endAl(); A.tag(); }; A.alsnz = function () { endAl(1); HD.toast('Ich wecke dich in 9 Minuten wieder'); U().draw(); };
  function dawn(p) { var e = $('#dawn'); e.style.opacity = p; X.dawning = p > 0; }
  function alTick() {
    var now = Date.now(), day = HD.day(), light = 0;
    if (ring) { if (now - ring.beep > 3200) { ring.beep = now; U().beep(Math.min(1, 0.15 + (now - ring.at) / 6e4)); } if (now - ring.at > 15 * 6e4) endAl(); return; }
    alarms().forEach(function (a) {
      if (!a.on || ring) return; var due;
      if (a.snz) due = a.snz; else { if (a.last === day || (a.days && a.days.length && a.days.indexOf(HD.wd(day)) < 0)) due = 0; else { due = HD.date(day); due.setHours(+a.t.slice(0, 2), +a.t.slice(3), 0, 0); due = +due; } }
      if (due && now >= due && now - due < 12e4) { ring = { id: a.id, at: now, beep: 0 }; if (U().framed()) U().frame(false); var r = $('#ring'); r.innerHTML = '<div class="clock">' + a.t + '</div><p>' + esc(a.n || 'Guten Morgen') + '</p>' + btn('alsnz', 'Schlummern') + btn('alstop', 'Aufstehen', 'gh'); r.hidden = false; dawn(1); if (a.ha) HA.call('light', 'turn_on', a.ha, { brightness_pct: 100 }); return; }
      var n = a.snz ? 0 : when(a), left = n - now; if (n && a.light && left > 0 && left < a.light * 6e4) { var p = 1 - left / (a.light * 6e4); light = Math.max(light, p); if (a.ha) { var st = Math.max(1, Math.round(p * 20) * 5); if (st !== haStep) { haStep = st; HA.call('light', 'turn_on', a.ha, { brightness_pct: st }); } } }
    });
    if (!ring && (light || X.dawning)) dawn(light * 0.85);
  }

  /* ================= Essensplan ================= */
  function dishes() { return HD.all('dishes').sort(function (a, b) { return a.n.localeCompare(b.n); }); }
  function split(s) { return s.split(/[,\n]/).map(function (x) { return x.trim().slice(0, 80); }).filter(Boolean).slice(0, 40); }
  A.meal = function (d) {
    var m = HD.get('meals', d) || { n: '', z: [] }, l = dishes();
    show('meal', HD.dayName(HD.diff(HD.day(), d), d), U().inp('m-n', 'Was gibt es?', m.n, 'autocapitalize="sentences"') + U().inp('m-z', 'Zutaten, mit Komma getrennt', m.z.join(', '), 'autocapitalize="sentences"') + (l.length ? '<div class="chips">' + l.slice(0, 24).map(function (x) { return '<button data-a="mdish:' + x.id + '">' + esc(x.n) + '</button>'; }).join('') + '</div>' : '') + '<div class="btns">' + btn('msave:' + d, 'Speichern') + btn('mshop:' + d, 'Speichern und einkaufen', 'gh') + '</div>' + (m.n ? '<div class="btns">' + btn('mdel:' + d, 'Tag leeren', 'rd') + '</div>' : ''));
  };
  A.mdish = function (id) { var x = HD.get('dishes', id); $('#m-n').value = x.n; $('#m-z').value = x.z.join(', '); };
  function msave(d) { var n = U().val('m-n').slice(0, 80), z = split(U().val('m-z')); if (!n) { HD.toast('Was gibt es?'); return null; } HD.put('meals', d, { n: n, z: z }); var o = dishes().filter(function (x) { return x.n.toLowerCase() === n.toLowerCase(); })[0]; HD.put('dishes', o ? o.id : HD.uid(), { n: n, z: z }); return z; }
  A.msave = function (d) { if (msave(d)) U().close(); }; A.mdel = function (d) { HD.del('meals', d); U().close(); };
  function shop(z) { var h = {}; HD.list('shop').forEach(function (x) { if (!x.done) h[x.n.toLowerCase()] = 1; }); z = z.filter(function (n, i, a) { return a.indexOf(n) === i && !h[n.toLowerCase()]; }); z.forEach(function (n) { HD.listAdd('shop', n); }); HD.toast(z.length ? z.length + (z.length === 1 ? ' Zutat' : ' Zutaten') + ' auf der Einkaufsliste' : 'Steht schon alles auf der Liste'); }
  A.mshop = function (d) { var z = msave(d); if (z) { U().close(); shop(z); } }; A.mweek = function () { var z = [], t = HD.day(); for (var i = 0; i < 7; i++) z = z.concat((HD.get('meals', HD.addDays(t, i)) || { z: [] }).z); shop(z); };
  function mealCard() { var t = HD.day(), h = '', any = false; for (var i = 0; i < 7; i++) { var d = HD.addDays(t, i), m = HD.get('meals', d); if (m) any = true; h += '<button class="ev" data-a="meal:' + d + '"><span class="em" style="font-size:14px;font-weight:600">' + HD.WD[HD.wd(d)] + '</span><span class="sp">' + (m ? '<b>' + esc(m.n) + '</b>' : '<span class="mut">Noch offen</span>') + '</span></button>'; } return '<section class="glass card"><h2>Essensplan</h2>' + h + (any ? btn('mweek', 'Zutaten der Woche einkaufen', 'gh full') : '') + '</section>'; }

  /* ================= Haushalt ================= */
  var CP = [['🧹', 'Staubsaugen', 7], ['🛁', 'Bad putzen', 7], ['🪴', 'Blumen gießen', 4], ['🛏️', 'Bettwäsche wechseln', 14], ['🧽', 'Küche gründlich putzen', 14], ['🧊', 'Kühlschrank auswischen', 30], ['☕', 'Maschine entkalken', 60], ['🚨', 'Rauchmelder prüfen', 365]];
  function due(c) { return c.last ? HD.diff(HD.day(), HD.addDays(c.last, c.every)) : 0; }
  function chores() { return HD.all('chores').sort(function (a, b) { return due(a) - due(b); }); }
  function dueT(n) { return n < -1 ? 'Seit ' + -n + ' Tagen fällig' : n === -1 ? 'Seit gestern fällig' : n === 0 ? 'Heute' : n === 1 ? 'Morgen' : 'In ' + n + ' Tagen'; }
  function choreCard() { var l = chores(); return '<section class="glass card"><div class="row" style="margin-bottom:6px"><h2 class="sp" style="margin:0">Haushalt</h2>' + btn('chore', ic('plus', 18), 'gh sm') + '</div>' + (l.map(function (c) { var n = due(c), t = c.last === HD.day(); return '<div class="ev"><button class="ck' + (t ? ' d' : '') + '" data-a="cdone:' + c.id + '" aria-label="' + esc(c.n) + (t ? ' wieder offen' : ' erledigt') + '">' + (t ? ic('check', 15) : '') + '</button><button class="sp" data-a="chore:' + c.id + '"><b>' + esc(c.e + ' ' + c.n) + '</b><span class="mut">' + (t ? 'Heute erledigt' : dueT(n)) + ' · alle ' + c.every + ' Tage</span></button></div>'; }).join('') || '<p class="mut">Aufgaben, die regelmäßig wiederkommen. Der nächste Termin zählt ab dem letzten Erledigen.</p>') + '</section>'; }
  A.chore = function (id) { var c = id ? HD.get('chores', id) : { n: '', e: '', every: 7 }; show('chore', id ? 'Aufgabe ändern' : 'Neue Aufgabe', (id ? '' : '<div class="chips" style="margin-bottom:12px">' + CP.map(function (p, i) { return '<button data-a="cpre:' + i + '">' + p[0] + ' ' + p[1] + '</button>'; }).join('') + '</div>') + '<div class="two">' + U().inp('c-n', 'Aufgabe', c.n, 'autocapitalize="sentences"') + U().inp('c-e', 'Emoji', c.e, 'maxlength="8" placeholder="🧹"') + '</div><div class="two">' + U().inp('c-v', 'Alle … Tage', c.every, 'inputmode="numeric"') + U().inp('c-l', 'Zuletzt erledigt (optional)', c.last || '', 'type="date"') + '</div><div class="btns">' + btn('csave:' + (id || ''), 'Speichern') + (id ? btn('cdel:' + id, 'Löschen', 'rd') : '') + '</div>'); };
  A.cpre = function (i) { var p = CP[i]; $('#c-n').value = p[1]; $('#c-e').value = p[0]; $('#c-v').value = p[2]; };
  A.csave = function (id) { var n = U().val('c-n').slice(0, 60), v = Math.round(HD.num(U().val('c-v'), 1) || 0), l = U().val('c-l'); if (!n) return HD.toast('Name fehlt'); if (!(v >= 1 && v <= 1000)) return HD.toast('Alle wie viele Tage?'); if (l > HD.day()) return HD.toast('Das Datum liegt in der Zukunft'); HD.put('chores', id || HD.uid(), { n: n, e: U().val('c-e') || '🧹', every: v, last: l || '', prev: '' }); U().close(); };
  A.cdel = function (id) { HD.del('chores', id); U().close(); }; A.cdone = function (id) { var c = HD.get('chores', id), t = HD.day(); HD.patch('chores', id, c.last === t ? { last: c.prev || '', prev: '' } : { last: t, prev: c.last || '' }); };

  /* ================= Routinen ================= */
  var run = null;
  function routs() { return HD.all('routines').sort(function (a, b) { return a.o - b.o; }); }
  function rDone(r) { return !!HD.get('routlog', HD.day() + '|' + r.id); }
  function parseSteps(s) { return s.split('\n').map(function (l) { l = l.trim(); var m = l.match(/^(.+?)[\s,(]+(\d{1,3})\s*min\.?\)?$/i); return m ? { n: m[1].slice(0, 80), m: +m[2] } : { n: l.slice(0, 80), m: 0 }; }).filter(function (x) { return x.n; }).slice(0, 30); }
  function routCard() { return '<section class="glass card"><div class="row" style="margin-bottom:6px"><h2 class="sp" style="margin:0">Routinen</h2>' + btn('rout', ic('plus', 18), 'gh sm') + '</div>' + (routs().map(function (r) { var m = r.s.reduce(function (a, x) { return a + x.m; }, 0); return '<div class="ev"><button class="sp" data-a="rout:' + r.id + '"><b>' + esc(r.n) + '</b><span class="mut">' + r.s.length + (r.s.length === 1 ? ' Schritt' : ' Schritte') + (m ? ' · ' + m + ' min' : '') + (rDone(r) ? ' · heute geschafft' : '') + '</span></button>' + btn('rgo:' + r.id, 'Start', rDone(r) ? 'gh' : '') + '</div>'; }).join('') || '<p class="mut">Schritt für Schritt durch den Morgen oder Abend, auf Wunsch mit Zeit pro Schritt.</p>') + '</section>'; }
  A.rout = function (id) { var r = id ? HD.get('routines', id) : { n: 'Morgenroutine', tod: 'm', s: [{ n: 'Glas Wasser trinken', m: 0 }, { n: 'Bett machen', m: 0 }, { n: 'Dehnen', m: 5 }] }; show('rout', id ? 'Routine ändern' : 'Neue Routine', '<div class="two">' + U().inp('ro-n', 'Name', r.n, 'autocapitalize="sentences"') + U().sel('ro-t', 'Auf der Startseite', { m: 'Morgens', a: 'Abends', '': 'Nicht anzeigen' }, r.tod) + '</div><label>Ein Schritt pro Zeile, mit Zeit zum Beispiel „Dehnen 5 min“<textarea id="ro-s" class="big">' + esc(r.s.map(function (x) { return x.n + (x.m ? ' ' + x.m + ' min' : ''); }).join('\n')) + '</textarea></label><p>Heißt ein Schritt genau wie ein Habit, wird der Habit gleich mit abgehakt.</p><div class="btns">' + btn('rosave:' + (id || ''), 'Speichern') + (id ? btn('rodel:' + id, 'Löschen', 'rd') : '') + '</div>'); };
  A.rosave = function (id) { var n = U().val('ro-n').slice(0, 60), s = parseSteps(U().val('ro-s')); if (!n || !s.length) return HD.toast('Name und mindestens ein Schritt fehlen'); HD.put('routines', id || HD.uid(), { n: n, tod: U().val('ro-t'), s: s, o: id ? HD.get('routines', id).o : Date.now() }); U().close(); }; A.rodel = function (id) { HD.del('routines', id); U().close(); };
  function step() {
    var r = run && HD.get('routines', run.id), x = r && r.s[run.i]; if (!r) return U().close();
    if (!x) { HD.put('routlog', HD.day() + '|' + run.id, { n: run.ok }); var ok = run.ok; run = null; return show('rdone', 'Geschafft', '<div style="text-align:center;padding:14px 0"><div style="font-size:54px">🎉</div><p>' + ok + ' von ' + r.s.length + ' Schritten erledigt.</p></div><div class="btns">' + btn('close', 'Fertig') + '</div>'); }
    run.end = x.m ? Date.now() + x.m * 6e4 : 0; run.beep = 0;
    show('rgo', r.n, '<div class="prog">' + r.s.map(function (_, i) { return '<i class="' + (i < run.i ? 'd' : i === run.i ? 'n' : '') + '"></i>'; }).join('') + '</div><div class="stp"><b>' + esc(x.n) + '</b>' + (x.m ? '<div class="tmr" id="ro-c">' + mmss(x.m * 6e4) + '</div>' : '') + '<span>' + (r.s[run.i + 1] ? 'Danach: ' + esc(r.s[run.i + 1].n) : 'Letzter Schritt') + '</span></div><div class="btns">' + btn('rnext:1', 'Erledigt') + btn('rnext:0', 'Überspringen', 'gh') + '</div>');
  }
  A.rgo = function (id) { U().sound(); run = { id: id, i: 0, ok: 0 }; step(); };
  A.rnext = function (ok) { if (!run) return; if (+ok) { run.ok++; var n = HD.get('routines', run.id).s[run.i].n.toLowerCase(), d = HD.day(), h = HD.habits().filter(function (x) { return x.name.toLowerCase() === n && !x.auto && !x.lock && !x.quit; })[0]; if (h && !HD.habitDone(h, d)) HD.habitTap(h, d); } run.i++; step(); };

  /* ================= Notizen ================= */
  var NC = ['#fff1a8', '#cdeccf', '#cfe3fb', '#fbd3d8'];
  function noteCard() { var l = HD.all('notes').sort(function (a, b) { return (b.pin || 0) - (a.pin || 0) || b.at - a.at; }); return '<section class="glass card"><div class="row" style="margin-bottom:8px"><h2 class="sp" style="margin:0">Notizen</h2>' + btn('note', ic('plus', 18), 'gh sm') + '</div>' + (l.length ? '<div class="nts">' + l.map(function (n) { return '<button data-a="note:' + n.id + '" style="background:' + (NC[n.c] || NC[0]) + '">' + (n.pin ? '📌 ' : '') + esc(n.t.slice(0, 160)) + '</button>'; }).join('') + '</div>' : '<p class="mut">Kurze Zettel für dich oder andere im Haushalt.</p>') + '</section>'; }
  A.note = function (id) { var n = id ? HD.get('notes', id) : { t: '', c: 0, pin: 1 }; show('note', id ? 'Notiz' : 'Neue Notiz', '<textarea id="n-t" class="big" maxlength="1000" placeholder="Was soll niemand vergessen?">' + esc(n.t) + '</textarea><div class="two" style="margin-top:12px">' + U().sel('n-c', 'Farbe', { 0: 'Gelb', 1: 'Grün', 2: 'Blau', 3: 'Rosa' }, n.c) + U().sel('n-p', 'Auf der Startseite', { 1: 'Ja', '': 'Nein' }, n.pin || '') + '</div><div class="btns">' + btn('nsave:' + (id || ''), 'Speichern') + (id ? btn('ndel:' + id, 'Löschen', 'rd') : '') + '</div>'); };
  A.nsave = function (id) { var t = U().val('n-t'); if (!t) return HD.toast('Die Notiz ist leer'); HD.put('notes', id || HD.uid(), { t: t, c: +U().val('n-c'), pin: U().val('n-p') ? 1 : 0, at: Date.now() }); U().close(); }; A.ndel = function (id) { HD.del('notes', id); U().close(); };
  X.house = function () { return '<div class="cols"><div>' + mealCard() + noteCard() + '</div><div>' + choreCard() + routCard() + '</div></div>'; };

  /* ================= Startseite: eine Zeile, die sich abwechselt ================= */
  function lines() {
    var o = [], d = HD.day(), h = new Date().getHours(), w = warns()[0], r = rainText(), up = HD.upcoming(3).filter(function (x) { return !/^fe:/.test(x.e.id) || !x.e.mehr; }), s = stops().filter(function (x) { return x.home; })[0], m = HD.get('meals', d), c = chores().filter(function (x) { return due(x) <= 0 && x.last !== d; }), n = HD.all('notes').filter(function (x) { return x.pin; }), nw = news();
    var add = function (a, t) { o.push([a, t]); }, al = nextAl();
    if (w) add('warn:0', '⚠️ ' + cap(w.e)); if (al && !U().ready()) add('altest', '🔔 Antippen, damit der Wecker klingeln kann');
    routs().forEach(function (x) { if (!rDone(x) && (x.tod === 'm' && h >= 5 && h < 11 || x.tod === 'a' && h >= 19)) add('rgo:' + x.id, '✨ ' + x.n + ' starten'); });
    if (h >= 20 && !HD.fire.done()) add('fire', '🔥 Deine Streak ist heute noch offen');
    if (r) add('wx', '🌧️ ' + r);
    up.slice(0, 2).forEach(function (x) { add('tab:plan', (x.e.e || '📅') + ' ' + (x.in > 1 ? HD.dayName(x.in, x.d) : ['Heute', 'Morgen'][x.in]) + (x.e.time ? ' ' + x.e.time : '') + ' ' + x.e.t); });
    HD.all('events').filter(function (e) { return e.cd; }).map(function (e) { var q = HD.nextOn(e); return { e: e, n: q ? HD.diff(d, q) : -1 }; }).filter(function (x) { return x.n > 2; }).sort(function (a, b) { return a.n - b.n; }).slice(0, 1).forEach(function (x) { add('tab:plan', (x.e.e || '📅') + ' ' + x.e.t + ' in ' + x.n + ' Tagen'); });
    if (s) next(s, 1).forEach(function (x) { add('dep', '🚏 ' + x.n + ' ' + x.z + ' ' + (x.off ? 'fällt aus' : 'in ' + Math.floor((x.t - Date.now()) / 6e4) + ' min')); });
    if (m && h < 21) add('meal:' + d, '🍽️ Heute: ' + m.n); if (c.length) add('haus', c[0].e + ' ' + c[0].n + (c.length > 1 ? ' und ' + (c.length - 1) + ' mehr' : '') + ' fällig');
    n.slice(0, 3).forEach(function (x) { add('note:' + x.id, '📌 ' + x.t.split('\n')[0].slice(0, 90)); }); if (nw.length) add('news', '📰 ' + nw[Math.floor(Date.now() / 6e4) % Math.min(5, nw.length)].t);
    return o;
  }
  var li0 = 0;
  X.line = function () { var l = lines(); if (!l.length) return ''; var x = l[li0 % l.length]; return '<button class="nxt" id="nxl" data-a="' + esc(x[0]) + '">' + esc(x[1]) + '</button>'; };
  A.haus = function () { U().sub('haus'); };

  /* ================= Tagesüberblick, auch zum Vorlesen ================= */
  function dayInfo() {
    var d = HD.day(), h = new Date().getHours(), eve = h >= 18, o = [], W = U().W(), add = function (a, e, t, s) { o.push({ a: a, e: e, t: t, s: s || '' }); }, i = eve ? 1 : 0, q = HD.addDays(d, i), wo = eve ? 'Morgen' : 'Heute';
    warns().slice(0, 2).forEach(function (w, k) { add('warn:' + k, '⚠️', cap(w.e), 'Amtliche Warnung'); });
    if (W && W.current && Date.now() - W.at < 6 * 36e5 && W.daily.time.indexOf(q) > -1) { var k = W.daily.time.indexOf(q), c = U().code(W.daily.weather_code[k], 1); add('wx', '🌤️', wo + ' ' + Math.round(W.daily.temperature_2m_min[k]) + ' bis ' + Math.round(W.daily.temperature_2m_max[k]) + ' Grad, ' + c[1], (W.daily.precipitation_probability_max[k] || 0) + ' % Regenrisiko' + (rainText() ? ' · ' + rainText() : '')); }
    var ev = HD.eventsOn(q).filter(function (e) { return !e.time || i || e.time >= hm(); }); ev.slice(0, 6).forEach(function (e) { add('tab:plan', e.e || '📅', (e.time ? e.time + ' Uhr: ' : '') + e.t, wo); }); if (!ev.length) add('tab:plan', '📅', eve ? 'Morgen steht nichts im Kalender' : 'Heute steht nichts mehr im Kalender');
    var tm = HD.addDays(q, 1); HD.eventsOn(tm).filter(function (e) { return /müll|sack|tonne|papier/i.test(e.t); }).forEach(function (e) { if (!eve) add('tab:plan', e.e || '🗑️', 'Heute Abend rausstellen: ' + e.t); });
    if (FE.prof() && FE.plan()) { var f = FE.info(); add('fit', '🏋️', f.state === 'today' ? 'Training: ' + f.day.name : f.state === 'done' ? 'Training ist erledigt' : f.state === 'missed' ? f.day.name + ' kannst du nachholen' : 'Heute ist Ruhetag'); }
    var hs = HD.habits().filter(function (x) { return !x.quit && HD.habitDue(x, d) && !HD.habitDone(x, d); }); if (hs.length) add('tab:habits', '✅', hs.length + (hs.length === 1 ? ' Habit offen' : ' Habits offen'), hs.slice(0, 4).map(function (x) { return x.name; }).join(', '));
    var m = HD.get('meals', q); if (m) add('meal:' + q, '🍽️', (eve ? 'Morgen gibt es ' : 'Heute gibt es ') + m.n); chores().filter(function (x) { return due(x) <= 0 && x.last !== d; }).slice(0, 3).forEach(function (c) { add('haus', c.e, c.n + ' ist fällig'); });
    var td = HD.list('todo').filter(function (x) { return !x.done; }); if (td.length) add('tab:plan', '📝', td.length + (td.length === 1 ? ' Aufgabe offen' : ' Aufgaben offen'), td.slice(0, 3).map(function (x) { return x.n; }).join(', '));
    news().slice(0, 3).forEach(function (n) { add('news', '📰', n.t); }); return o;
  }
  function hello() { var h = new Date().getHours(); return h < 5 ? 'Gute Nacht' : h < 11 ? 'Guten Morgen' : h < 18 ? 'Dein Tag' : 'Guten Abend'; }
  A.fit = function () { U().close(); U().go('fit'); };
  A.tag = function () { show('tag', hello(), dayInfo().map(function (x) { return '<button class="dy" data-a="' + esc(x.a) + '"><i>' + esc(x.e) + '</i><span><b>' + esc(x.t) + '</b>' + (x.s ? '<small>' + esc(x.s) + '</small>' : '') + '</span></button>'; }).join('') + (window.speechSynthesis ? '<div class="btns">' + btn('say', 'Vorlesen') + '</div>' : '')); };
  A.say = function () {
    var s = window.speechSynthesis; if (s.speaking) return s.cancel(); var t = new Date(), v = (s.getVoices() || []).filter(function (x) { return /^de/i.test(x.lang); })[0];
    ['Es ist ' + t.getHours() + ' Uhr' + (t.getMinutes() ? ' ' + t.getMinutes() : '') + '.'].concat(dayInfo().map(function (x) { return x.t + '. ' + (x.s && x.a !== 'tab:plan' ? x.s.replace(/·/g, ',') + '.' : ''); })).forEach(function (x) { var u = new SpeechSynthesisUtterance(x.replace(/(\d\d):00 Uhr/g, '$1 Uhr').replace(/(\d\d):(\d\d) Uhr/g, '$1 Uhr $2')); u.lang = 'de-DE'; if (v) u.voice = v; s.speak(u); });
  };

  /* ================= Kamera ================= */
  A.cam = function (eid) { var s = HA.st[eid]; show('cam', (s && s.a.friendly_name) || 'Kamera', '<img id="cam" alt="Kamerabild" style="width:100%;border-radius:16px;display:block;min-height:160px;background:#dfe9e5">'); camT = 0; X.camE = eid; };
  var camT = 0;
  function camTick() { var i = $('#cam'), s = i && HA.st[X.camE]; if (!s || Date.now() - camT < 3000 || !s.a.entity_picture) return; camT = Date.now(); var u = s.a.entity_picture; i.src = (/^https?:/.test(u) ? u : HD.local('haUrl').replace(/\/+$/, '') + u) + (u.indexOf('?') > -1 ? '&' : '?') + 't=' + camT; }

  /* ================= Takt, jede Sekunde aus dock.js ================= */
  X.busy = function () { return timers().length || ring; };
  X.tick = function () {
    var l = timers(), n = Date.now(), dn = l.filter(function (t) { return t.end <= n; });
    if (dn.length) { var rest = l.filter(function (t) { return t.end > n; }); dn.forEach(function (t) { if (t.dann && n - t.end < 6e4) rest.push({ id: HD.uid(), n: 'Pause', end: n + 3e5 }); }); HD.local('timers', rest); U().beep(); HD.toast(dn.map(function (t) { return t.n; }).join(', ') + ': Zeit ist um'); if (shown('timer')) A.timer(); U().draw(); }
    [].forEach.call(document.querySelectorAll('.tleft'), function (e) { var t = l.filter(function (x) { return x.id === e.getAttribute('data-t'); })[0]; if (t) e.textContent = mmss(t.end - n); });
    alTick(); camTick(); HD.musik.tick();
    if (run && run.end) { var c = $('#ro-c'); if (!shown('rgo')) run = null; else if (c) { c.textContent = mmss(run.end - n); if (n >= run.end && !run.beep) { run.beep = 1; U().beep(); } } }
    var s = Math.floor(n / 1000); if (s % 9 === 0) { li0++; var e = $('#nxl'); if (e) { var d = document.createElement('div'); d.innerHTML = X.line(); if (d.firstChild) { e.textContent = d.firstChild.textContent; e.setAttribute('data-a', d.firstChild.getAttribute('data-a')); } } }
    if (s % 30 === 0 && !document.hidden) { if (shown('dep')) A.dep.call(null); else { var hs = stops().filter(function (x) { return x.home; })[0]; if (hs) loadDep(hs, 3e5); } X.news(); }
  };
  X.start = function () { HD.musik.back(); X.weather(); setInterval(X.weather, 15 * 6e4); X.news(); X.holidays(); setInterval(X.holidays, 6 * 36e5); };
})();
