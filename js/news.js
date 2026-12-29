/* Tagesschau: Startseite, Ressorts, Region, ganze Artikel, Videos, Livestream, Suche, Vorlesen. Quelle: öffentliche Schnittstelle von tagesschau.de, nur zum privaten Lesen. */
(function () {
  'use strict';
  var N = HD.news = {}, A = HD.plus.A, X = HD.plus, esc = HD.esc, ic = HD.icon, API = 'https://www.tagesschau.de/api2u/', sec = 'home', mem = {}, busy = {}, art = null, liste = [];
  var SEC = [['home', 'Aktuell'], ['sendung', 'Sendungen'], ['region', 'Region'], ['inland', 'Inland'], ['ausland', 'Ausland'], ['wirtschaft', 'Wirtschaft'], ['sport', 'Sport'], ['wissen', 'Wissen'], ['investigativ', 'Investigativ'], ['video', 'Videos'], ['merk', 'Gemerkt']];
  var REG = ['', 'Baden-Württemberg', 'Bayern', 'Berlin', 'Brandenburg', 'Bremen', 'Hamburg', 'Hessen', 'Mecklenburg-Vorpommern', 'Niedersachsen', 'Nordrhein-Westfalen', 'Rheinland-Pfalz', 'Saarland', 'Sachsen', 'Sachsen-Anhalt', 'Schleswig-Holstein', 'Thüringen'];
  function U() { return window.UI; }
  function $(s) { return document.querySelector(s); }
  function btn(a, t, c) { return '<button class="pill ' + (c || '') + '" data-a="' + esc(a) + '">' + t + '</button>'; }
  function reg() { var r = HD.local('nreg'); if (r) return r; var i = REG.indexOf(X.LAND[HD.local('land') || '-']); return i > 0 ? i : 0; }
  function https(u) { return /^https:\/\//.test(u || '') ? u : ''; }
  function img(o, w) { var v = o && o.imageVariants || {}, k = w >= 900 ? ['16x9-960', '16x9-1280', '16x9-640'] : w >= 500 ? ['16x9-640', '16x9-512', '16x9-960'] : ['16x9-384', '16x9-256', '16x9-512'], i; for (i = 0; i < k.length; i++) if (https(v[k[i]])) return v[k[i]]; for (i in v) if (/^16x9/.test(i) && https(v[i])) return v[i]; return ''; }
  function ago(d) { var t = new Date(d), m = Math.round((Date.now() - t) / 6e4); return isNaN(t) ? '' : m < 1 ? 'gerade eben' : m < 60 ? 'vor ' + m + ' min' : m < 60 * 12 ? 'vor ' + Math.round(m / 60) + ' h' : (HD.day(t) === HD.day() ? 'heute' : HD.WD[HD.wd(HD.day(t))] + ' ' + HD.short(HD.day(t))) + ', ' + HD.z(t.getHours()) + ':' + HD.z(t.getMinutes()); }
  function stream(v) { var s = v && v.streams || {}; return https(s.h264m) || https(s.h264xl) || https(s.h264s) || https(s.adaptivestreaming) || ''; }

  /* ================= Laden ================= */
  function url(k) { return k === 'home' ? 'homepage' : k === 'sendung' ? 'channels' : k === 'region' ? 'news/?regions=' + reg() : k.indexOf('q:') === 0 ? 'search/?pageSize=20&searchText=' + encodeURIComponent(k.slice(2)) : 'news/?ressort=' + k; }
  function key(k) { return k === 'region' ? 'region' + reg() : k; }
  N.load = async function (k, force) {
    if (HD.local('newsOff')) return; var q = key(k), c = mem[q]; if (busy[q] || (c && Date.now() - c.at < (force ? 6e4 : 8 * 6e4))) return; busy[q] = 1;
    try {
      var r = await fetch(API + url(k)); if (!r.ok) throw new Error('Fehler ' + r.status); var j = await r.json();
      mem[q] = { at: Date.now(), l: (k === 'sendung' ? j.channels : j.news || j.searchResults || []).filter(function (x) { return x.title && !/^im livestream/i.test(x.title); }), r: j.regional || [] };
      if (k === 'home') HD.local('news', { at: Date.now(), l: mem[q].l.slice(0, 15).map(function (x) { return { t: x.title.slice(0, 200), d: (x.firstSentence || '').slice(0, 300), i: img(x.teaserImage, 300), b: x.breakingNews ? 1 : 0, at: +new Date(x.date) || 0 }; }) });
    } catch (e) { mem[q] = c || { at: Date.now() - 7 * 6e4, l: [], err: 1 }; if (k === 'home' && !HD.local('news')) X.newsRss(true); }
    busy[q] = 0; if (U().tab() === 'news' && !U().cur()) U().draw(); if (U().cur() === 'nsuch') hits();
  };
  X.news = function (force) { var o = HD.local('news'); if (!force && o && Date.now() - o.at < 30 * 6e4) return; N.load('home', force); };

  /* ================= Übersicht ================= */
  function pic(x, w) { var i = img(x.teaserImage, w); return i ? '<img src="' + esc(i) + '" alt="" loading="lazy">' : ''; }
  function vid(x) { return stream(x.video || x) ? '<span class="nplay">' + ic('play', 18) + '</span>' : ''; }
  function row(x, i) { return '<button class="glass nrow" data-a="nopen:' + i + '"><span class="ni">' + pic(x, 300) + vid(x) + '</span><span class="nx">' + (x.topline ? '<small class="top">' + esc(x.topline) + '</small>' : '') + '<b>' + esc(x.title) + '</b><small>' + ago(x.date) + '</small></span></button>'; }
  function hero(x, i, c) { return '<button class="nhero ' + (c || '') + '" data-a="nopen:' + i + '">' + pic(x, c ? 500 : 900) + vid(x) + '<span><small class="top">' + (x.breakingNews ? '<em>EILMELDUNG</em> ' : '') + esc(x.topline || '') + '</small><b>' + esc(x.title) + '</b><small>' + ago(x.date) + '</small></span></button>'; }
  N.page = function () {
    var c = mem[key(sec)], h = '<div class="head nwh"><h1>Tagesschau</h1>' + btn('nsay', ic('play', 16) + 'Vorlesen', 'gh') + btn('nsuch', ic('search', 18) + 'Suchen', 'gh') + btn('n100', '100 Sek.') + '</div><div class="nseg">' + SEC.map(function (s) { return '<button data-a="nsec:' + s[0] + '" class="' + (sec === s[0] ? 'on' : '') + '">' + s[1] + '</button>'; }).join('') + '</div>';
    if (HD.local('newsOff')) return h + '<section class="glass empty"><p>Nachrichten sind ausgeschaltet.</p>' + btn('newsoff', 'Einschalten') + '</section>';
    if (sec === 'merk') { liste = HD.all('nsave').sort(function (a, b) { return b.at - a.at; }).map(function (x) { return { title: x.t, topline: x.o, date: x.d, details: x.u, teaserImage: { imageVariants: { '16x9-384': x.i } } }; }); return h + (liste.length ? '<div class="nlist">' + liste.map(row).join('') + '</div>' : '<section class="glass empty"><p>Merk dir Artikel mit dem Stern, dann findest du sie hier wieder, auch auf deinen anderen Geräten.</p></section>'); }
    if (sec === 'region') h += '<div class="nreg">' + U().sel('n-reg', 'Bundesland', REG.reduce(function (o, r, i) { o[i] = r || 'Bitte wählen'; return o; }, {}), reg()) + '</div>'; if (sec === 'region' && !reg()) return h;
    setTimeout(function () { N.load(sec); }, 0); if (!c) return h + '<div class="nlist">' + [1, 2, 3, 4].map(function () { return '<div class="glass nrow sk"></div>'; }).join('') + '</div>';
    if (!c.l.length) return h + '<section class="glass empty"><p>' + (c.err ? (navigator.onLine === false ? 'Kein Internet. Sobald du wieder verbunden bist, geht es weiter.' : 'Die Tagesschau ist gerade nicht erreichbar.') : 'Hier gibt es gerade nichts.') + '</p>' + btn('nre', 'Erneut laden') + '</section>';
    liste = c.l; if (sec === 'sendung' || sec === 'video') return h + '<div class="nvids">' + liste.slice(0, 30).map(function (x, i) { return hero(x, i, 'sm'); }).join('') + '</div>' + foot(c);
    return h + '<div class="ntop">' + hero(liste[0], 0) + '<div>' + liste.slice(1, 3).map(function (x, i) { return hero(x, i + 1, 'sm'); }).join('') + '</div></div><div class="nlist">' + liste.slice(3, 40).map(function (x, i) { return row(x, i + 3); }).join('') + '</div>' + (sec === 'home' && c.r.length && !reg() ? '<p class="mut nfoot">Tipp: Unter „Region“ wählst du dein Bundesland.</p>' : '') + foot(c);
  };
  function foot(c) { var t = new Date(c.at); return '<p class="mut nfoot">Stand ' + HD.z(t.getHours()) + ':' + HD.z(t.getMinutes()) + ' Uhr · Quelle: tagesschau.de</p><div style="text-align:center">' + btn('nre', 'Aktualisieren', 'gh') + ' ' + btn('newsoff', 'Nachrichten ausschalten', 'gh') + '</div>'; }
  N.card = function () { var n = HD.local('news'); if (!n || !n.l.length || HD.local('newsOff')) return ''; return '<section class="glass card ncard">' + n.l.slice(0, 3).map(function (x, i) { return '<button data-a="nfront:' + i + '"><span class="ni">' + (https(x.i) ? '<img src="' + esc(x.i) + '" alt="">' : '') + '</span><b>' + esc(x.t) + '</b></button>'; }).join('') + '</section>'; };
  A.news = function () { if (U().cur()) U().close(); U().go('news'); };
  A.nfront = function (i) { sec = 'home'; A.news(); var c = mem.home, t = ((HD.local('news') || {}).l || [])[+i], f = function () { var l = (mem.home || {}).l || [], k = l.map(function (x) { return x.title; }).indexOf(t && t.t); if (k > -1) { liste = l; A.nopen(k); } }; if (c && c.l.length) f(); else N.load('home', 1).then(f); };
  A.nsec = function (s) { sec = s; U().draw(); var p = $('#page'); if (p) p.scrollTop = 0; var o = $('.nseg .on'); if (o) o.parentNode.scrollLeft = o.offsetLeft - 80; }; A.nre = function () { var c = mem[key(sec)]; if (c) c.at = 0; N.load(sec, 1); };
  A.newsoff = function () { HD.local('newsOff', HD.local('newsOff') ? null : 1); U().draw(); };
  document.addEventListener('change', function (e) { if (e.target.id === 'n-reg') { HD.local('nreg', +e.target.value || null); U().draw(); } });

  /* ================= Artikel ================= */
  var OK = { P: 1, STRONG: 1, B: 1, EM: 1, I: 1, BR: 1, UL: 1, OL: 1, LI: 1, H2: 1, H3: 1 };
  function clean(html) {                                                /* nur harmlose Textauszeichnung übernehmen */
    var d = new DOMParser().parseFromString('<div>' + html + '</div>', 'text/html'), w = function (n) { return [].map.call(n.childNodes, function (c) {
      if (c.nodeType === 3) return esc(c.nodeValue); if (c.nodeType !== 1 || /^(SCRIPT|STYLE|IFRAME|OBJECT)$/.test(c.tagName)) return ''; var i = w(c);
      if (c.tagName === 'A') { var u = c.getAttribute('href') || ''; return /^https:\/\/www\.tagesschau\.de\/api2u\/[^"]+\.json$/.test(u) ? '<button class="nlink" data-a="nurl:' + esc(u) + '">' + i + '</button>' : https(u) ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + i + '</a>' : i; }
      return OK[c.tagName] ? '<' + c.tagName.toLowerCase() + '>' + (c.tagName === 'BR' ? '' : i + '</' + c.tagName.toLowerCase() + '>') : i;
    }).join(''); }; return w(d.body);
  }
  function player(v, auto) { var s = stream(v), p = img(v.teaserImage, 900); return s ? '<div class="nvid"><video controls playsinline webkit-playsinline preload="none"' + (auto ? ' autoplay' : '') + (p ? ' poster="' + esc(p) + '"' : '') + ' src="' + esc(s) + '"></video>' + (v.title && !auto && !/\.mxf|NiF/.test(v.title) ? '<small>' + esc(v.title) + '</small>' : '') + '</div>' : ''; }
  function fig(o) { var i = img(o, 900); return i ? '<div class="nfig"><img src="' + esc(i) + '" alt="' + esc(o.alttext || '') + '" loading="lazy"><small>' + esc((o.title ? o.title + ' ' : '') + (o.copyright ? '© ' + o.copyright : '')) + '</small></div>' : ''; }
  function block(c, i) {
    if (c.type === 'text' || c.type === 'headline') { if (!c.value || /^\s*$/.test(c.value)) return ''; return c.type === 'text' ? '<p>' + clean(c.value) + '</p>' : clean(c.value).replace(/<(\/?)(h2|h3|strong)>/g, '').replace(/^/, '<h4>') + '</h4>'; }
    if (c.type === 'video' && c.video) return player(c.video); if (c.type === 'audio' && https(c.stream)) return '<div class="nvid"><small>' + esc(c.title || 'Audio') + '</small><audio controls preload="none" src="' + esc(c.stream) + '"></audio></div>';
    if (c.type === 'quotation' && c.quotation) return '<blockquote>' + clean(c.quotation.text) + '</blockquote>'; if (c.type === 'list' && c.list) return (c.list.title ? '<h4>' + esc(c.list.title) + '</h4>' : '') + '<ul>' + (c.list.items || []).map(function (x) { return '<li>' + clean(typeof x === 'string' ? x : x.url || x.title || '') + '</li>'; }).join('') + '</ul>';
    if (c.type === 'box' && c.box) { var b = c.box; return b.image && !b.text ? fig(Object.assign({}, b.image, { title: b.title || b.image.title })) : '<div class="nbox">' + (b.image ? fig(b.image) : '') + (b.title ? '<b>' + esc(b.title) + '</b>' : '') + (b.text ? '<p>' + clean(b.text) + '</p>' : '') + '</div>'; }
    if (c.type === 'image_gallery') return '<div class="ngal">' + (c.gallery || []).slice(0, 12).map(fig).join('') + '</div>';
    if (c.type === 'related') return '<h4>Mehr dazu</h4>' + (c.related || []).slice(0, 5).filter(function (r) { return https(r.details); }).map(function (r) { return '<button class="nw" data-a="nurl:' + esc(r.details) + '"><span class="ni">' + (img(r.teaserImage, 300) ? '<img src="' + esc(img(r.teaserImage, 300)) + '" alt="">' : '') + '</span><span class="nx"><b>' + esc(r.title) + '</b><small>' + ago(r.date) + '</small></span></button>'; }).join('');
    return '';
  }
  function saved(x) { return HD.all('nsave').filter(function (y) { return y.u === (x.details || x.detailsweb); })[0]; }
  function draw(x, i) {
    art = x; var v = x.type === 'video' || !x.content && stream(x), first = (x.content || [])[0], lead = first && first.type === 'text' ? '' : x.firstSentence, top = v ? player(x, 1) : x.video && stream(x.video) ? player(x.video) : fig(x.teaserImage || {}), g = HD.local('nfs') || 18;
    U().open(v ? 'Video' : 'Tagesschau', '<article class="nart" style="font-size:' + g + 'px">' + (v ? '' : top) + '<small class="top">' + esc(x.topline || '') + '</small><h2>' + esc(x.title) + '</h2><small>' + ago(x.date) + '</small>' + (v ? top : '') + '<div class="nakt">' + (v ? '' : btn('nart', ic('play', 16) + 'Vorlesen', 'gh sm') + '<button class="pill gh sm" data-a="nfs:-1" aria-label="Schrift kleiner">A−</button><button class="pill gh sm" data-a="nfs:1" aria-label="Schrift größer">A+</button>') + '<button class="pill sm ' + (saved(x) ? '' : 'gh') + '" data-a="nsave" aria-label="Merken">' + ic('star', 18) + '</button></div>' +
      (x.content ? (lead ? '<p><b>' + esc(lead) + '</b></p>' : '') + x.content.map(block).join('') : v ? '<p>' + esc(x.firstSentence || '') + '</p>' : '<p>' + esc(x.firstSentence || '') + '</p><p id="n-lad">Lade den Artikel …</p>') + '</article><div class="btns">' + (i > 0 ? btn('nopen:' + (i - 1), ic('left', 18) + 'Vorige', 'gh') : '') + (i > -1 && liste[i + 1] ? btn('nopen:' + (i + 1), 'Nächste' + ic('right', 18)) : btn('close', 'Fertig')) + '</div>' + (https(x.shareURL || x.detailsweb) ? '<p class="nts2"><a class="pill gh sm" href="' + esc(x.shareURL || x.detailsweb) + '" target="_blank" rel="noopener">Auf tagesschau.de öffnen</a></p>' : ''), 'nart');
    var s = $('.sh'); if (s) s.scrollTop = 0; art.i = i;
  }
  function radioAus() { X.stopRadio(); U().stopSnd(); }
  A.nopen = async function (i) { hush(); var x = liste[i = +i]; if (!x) return; if (stream(x) && !x.content) radioAus(); draw(x, i); if (!x.content && https(x.details) && !stream(x)) { try { var j = await (await fetch(x.details)).json(); if (art === x) draw(Object.assign({}, x, j), i); } catch (e) { if ($('#n-lad')) $('#n-lad').textContent = 'Der Artikel lässt sich gerade nicht laden.'; } } };
  A.nurl = async function (u) { if (!/^https:\/\/www\.tagesschau\.de\/api2u\//.test(u)) return; hush(); HD.toast('Lade …'); try { var j = await (await fetch(u)).json(); draw(j, -1); } catch (e) { HD.toast('Gerade nicht erreichbar'); } };
  A.nfs = function (d) { var g = Math.max(14, Math.min(30, (HD.local('nfs') || 18) + 2 * d)); HD.local('nfs', g); var a = $('.nart'); if (a) a.style.fontSize = g + 'px'; };
  A.nsave = function (_, b) { var x = art, o = x && saved(x); if (!x) return; if (o) HD.del('nsave', o.id); else HD.put('nsave', HD.uid(), { t: x.title, o: x.topline || '', d: x.date, u: x.details || x.detailsweb || '', i: img(x.teaserImage, 300), at: Date.now() }); b.classList.toggle('gh', !!o); HD.toast(o ? 'Nicht mehr gemerkt' : 'Gemerkt'); };
  /* tagesschau24 sendet nicht mehr, der Livestream zeigt nur noch eine Tafel. Darum gleich die neueste Ausgabe. */
  A.n100 = async function () { await N.load('sendung'); var l = (mem.sendung || {}).l || [], x = l.filter(function (y) { return /100 sek/i.test(y.title); })[0] || l.filter(stream)[0]; if (!x) return HD.toast('Gerade nicht erreichbar'); radioAus(); draw(x, -1); };
  /* Suche */
  var q = '';
  A.nsuch = function () { U().open('Nachrichten suchen', U().inp('n-q', 'Wonach?', q, 'placeholder="z. B. Solar"') + btn('nsuch2', 'Suchen') + '<div id="n-l"></div>', 'nsuch'); if (q) hits(); };
  A.nsuch2 = function () { q = U().val('n-q'); if (!q) return; $('#n-l').innerHTML = '<p>Suche …</p>'; N.load('q:' + q); hits(); };
  document.addEventListener('keydown', function (e) { if (e.keyCode === 13 && e.target.id === 'n-q') { e.target.blur(); A.nsuch2(); } });
  function hits() { var c = mem['q:' + q], e = $('#n-l'); if (!e || !c) return; liste = c.l; e.innerHTML = '<div style="height:12px"></div>' + (c.l.map(function (x, i) { return '<button class="nw" data-a="nopen:' + i + '"><span class="ni">' + pic(x, 300) + '</span><span class="nx"><b>' + esc(x.title) + '</b><small>' + ago(x.date) + '</small></span></button>'; }).join('') || '<p>' + (c.err ? 'Gerade nicht erreichbar.' : 'Nichts gefunden.') + '</p>'); }
  /* Vorlesen */
  function hush() { if (window.speechSynthesis && speechSynthesis.speaking) { speechSynthesis.cancel(); return true; } return false; }
  function say(l) { if (!window.speechSynthesis) return HD.toast('Dieses Gerät kann nicht vorlesen'); if (hush()) return; radioAus(); var v = (speechSynthesis.getVoices() || []).filter(function (x) { return /^de/i.test(x.lang); })[0]; l.filter(Boolean).forEach(function (t) { (t.match(/[^.!?]+[.!?]*\s*/g) || [t]).forEach(function (s) { var u = new SpeechSynthesisUtterance(s); u.lang = 'de-DE'; if (v) u.voice = v; speechSynthesis.speak(u); }); }); }
  function plain(h) { var d = new DOMParser().parseFromString(h, 'text/html'); return d.body.textContent.replace(/\s+/g, ' ').trim(); }
  A.nart = function () { if (art) say([art.title + '.'].concat((art.content || []).filter(function (c) { return c.type === 'text' || c.type === 'headline'; }).map(function (c) { return plain(c.value || ''); }))); };
  A.nsay = function () { var l = (sec === 'home' || !liste.length ? ((HD.local('news') || {}).l || []).map(function (x) { return x.t + '. ' + x.d; }) : liste.map(function (x) { return x.title + '. ' + (x.firstSentence || ''); })).slice(0, 6); say(['Die Nachrichten.'].concat(l)); };
  N.say = A.nsay; N.sec = function (s) { sec = s; };
  HD.heimNews = function () { return N.card(); };
})();
