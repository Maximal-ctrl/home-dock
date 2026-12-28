/* Tages-Streak: jeden Abend einmal auf die Flamme tippen. Wird über alle Geräte abgeglichen (Sammlung „streak“, ein Eintrag pro Tag). */
(function () {
  'use strict';
  var S = HD.fire = {}, FROM = 17, NIGHT = 4;          /* abends ab 17 Uhr, nach Mitternacht zählt es bis 4 Uhr noch zum Vortag */
  var Q = [
    'Nicht perfekt. Aber jeden Tag.', 'Heute war ein Tag, an dem du drangeblieben bist.', 'Du musst nicht schnell sein. Nur nicht stehen bleiben.', 'Disziplin ist, wenn du es auch ohne Lust machst.',
    'Kleine Schritte, jeden Tag. So entsteht Großes.', 'Dein späteres Ich schaut gerade zu.', 'Die Flamme brennt, weil du sie fütterst.', 'Ein schlechter Tag zählt auch, wenn du weitermachst.',
    'Stark wird, wer wiederkommt.', 'Muskeln wachsen langsam. Charakter auch. Bleib dran.', 'Motivation bringt dich los. Gewohnheit bringt dich hin.', 'Was du heute tust, trägt dich morgen.',
    'Niemand bereut das Training, das er gemacht hat.', 'Du bist weiter als gestern. Das reicht.', 'Mach es müde. Mach es langsam. Aber mach es.', 'Konstanz schlägt Talent, das zu Hause bleibt.',
    'Jeder Tag ist ein Stein. Du baust gerade etwas.', 'Kein Tag muss glänzen. Er muss nur zählen.', 'Du hast es dir vorgenommen. Und du hältst Wort.', 'Wer dranbleibt, braucht kein Glück.',
    'Heute abhaken, morgen stärker aufwachen.', 'Dein Tempo ist richtig, solange du gehst.', 'Fortschritt ist leise. Man sieht ihn erst später.', 'Ausreden werden leiser, wenn du sie nicht fütterst.',
    'Du trainierst nicht nur Muskeln, du trainierst Verlässlichkeit.', 'Ein Prozent heute. Und morgen noch eins.', 'Es wird nicht leichter. Du wirst stärker.', 'Gut geschlafen, gut gegessen, gut trainiert. Wiederholen.',
    'Zeig dir selbst, dass du es ernst meinst.', 'Die Kette ist nur so lang, wie du sie heute machst.'
  ];
  S.day = function () { var d = new Date(); d.setHours(d.getHours() - NIGHT); return HD.day(d); };
  S.on = function (d) { return !!HD.get('streak', d); };
  S.done = function () { return S.on(S.day()); };
  S.open = function () { var h = new Date().getHours(); return h >= FROM || h < NIGHT; };
  /* Rechnet die ganze Kette nach: pro 7 Abende gibt es einen Schutz (höchstens zwei). Fehlt ein Abend, wird er automatisch eingelöst. Nichts davon wird gespeichert, darum stimmt es auf allen Geräten. */
  var memo = null; HD.on(function () { memo = null; });
  function walk() {
    var d = S.day(); if (memo && memo.d === d) return memo; var l = HD.all('streak').map(function (x) { return x.id; }).sort(), o = { d: d, n: 0, best: 0, sh: 0, ice: {}, runs: {} }, last = '', end = S.on(d) ? d : HD.addDays(d, -1);
    var gap = function (to) { var g = HD.diff(last, to) - 1, i; if (g > 0) { if (g <= o.sh) { for (i = 1; i <= g; i++) o.ice[HD.addDays(last, i)] = 1; o.sh -= g; } else { o.n = 0; o.sh = 0; } } };
    l.forEach(function (x) { if (x > d) return; if (last) gap(x); o.n++; if (o.n % 7 === 0) o.sh = Math.min(2, o.sh + 1); if (o.n > o.best) o.best = o.n; last = x; }); if (last && last < end) gap(HD.addDays(end, 1)); return memo = o;
  }
  S.count = function () { return walk().n; }; S.best = function () { return walk().best; }; S.shields = function () { return walk().sh; }; S.ice = function (d) { return !!walk().ice[d]; };
  var MS = [3, 7, 14, 21, 30, 50, 75, 100, 150, 200, 250, 300, 365, 500, 730, 1000]; S.next = function () { var n = S.count(); return MS.filter(function (x) { return x > n; })[0] || Math.ceil((n + 1) / 365) * 365; }; S.prev = function () { var n = S.count(); return MS.filter(function (x) { return x <= n; }).pop() || 0; };
  S.total = function () { return HD.all('streak').length; };
  S.quote = function () { var i = HD.diff('2026-01-01', S.day()) % Q.length; return Q[(i + Q.length) % Q.length]; };
  S.state = function () { return S.done() ? 'on' : S.open() ? 'now' : 'wait'; };
  S.tag = function () { return { on: 'Heute geschafft', now: 'Jetzt antippen', wait: S.count() ? 'Heute ab ' + FROM + ' Uhr weiter' : 'Startet heute ab ' + FROM + ' Uhr' }[S.state()]; };
  S.days = function (n) { return n + (n === 1 ? ' Tag' : ' Tage'); };
  /* true, wenn gerade neu angetippt */
  S.tap = function () {
    if (S.done()) return false; if (!S.open()) { HD.toast('Die Flamme wartet auf dich, ab ' + FROM + ' Uhr'); return false; }
    HD.put('streak', S.day(), { at: Date.now() }); var n = S.count(); if (!party(n)) HD.toast(S.days(n) + ' in Folge. Stark!'); return true;
  };
  /* kurzer Funkenregen, nur transform und opacity */
  function party(n) {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) return false; var c = document.createElement('div'), big = MS.indexOf(n) > -1, h = '', i, C = ['#ffb02e', '#ff7a1a', '#ffe98a', '#7be39f', '#8ec9ff', '#ff8fb3']; c.id = 'party';
    for (i = 0; i < (big ? 44 : 20); i++) h += '<i style="left:' + Math.round(Math.random() * 100) + '%;background:' + C[i % 6] + ';-webkit-animation-delay:' + (Math.random() * 0.7).toFixed(2) + 's;animation-delay:' + (Math.random() * 0.7).toFixed(2) + 's"></i>';
    c.innerHTML = h + '<div>' + S.flame(150, 'on') + '<b>' + n + '</b><span>' + (big ? 'Meilenstein geschafft!' : n === 1 ? 'Der Anfang ist gemacht' : 'Tage in Folge') + '</span></div>'; document.body.appendChild(c); setTimeout(function () { c.remove(); }, big ? 3600 : 2400); return true;
  }
  /* Farbe wächst mit: ab 30 Gold, ab 100 Blau, ab 365 Violett */
  var COL = [['#ff3d1f', '#ff7a1a', '#ffb02e', '#ff8a1f', '#ffd84a'], ['#ff8a00', '#ffb300', '#ffe14d', '#ffc21f', '#fff08a'], ['#1246ff', '#2f8bff', '#7fd4ff', '#48a6ff', '#c4f0ff'], ['#7a1fff', '#b14dff', '#f09bff', '#c86bff', '#ffd6ff']];
  S.flame = function (size, st) {
    var n = S.count(), k = COL[n >= 365 ? 3 : n >= 100 ? 2 : n >= 30 ? 1 : 0];
    return '<span class="flm ' + (st || S.state()) + '" style="width:' + size + 'px;height:' + Math.round(size * 1.2) + 'px"><svg viewBox="0 0 100 120" width="100%" height="100%" aria-hidden="true"><defs>' +
      '<linearGradient id="fl1" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="' + k[0] + '"/><stop offset=".55" stop-color="' + k[1] + '"/><stop offset="1" stop-color="' + k[2] + '"/></linearGradient>' +
      '<linearGradient id="fl2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="' + k[3] + '"/><stop offset="1" stop-color="' + k[4] + '"/></linearGradient>' +
      '<linearGradient id="fl3" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fffbe6"/><stop offset="1" stop-color="#ffe98a"/></linearGradient>' +
      '<linearGradient id="fl0" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset="1" stop-color="#fff" stop-opacity=".14"/></linearGradient></defs>' +
      '<path class="f1" d="M52 3C57 24 84 38 88 70C91 97 73 117 50 117C27 117 9 98 12 71C14 56 23 47 28 35C31 43 34 48 39 51C37 33 41 15 52 3Z"/>' +
      '<path class="f2" d="M53 34C56 50 73 58 74 80C75 99 65 112 50 112C35 112 25 100 26 83C27 72 34 66 37 57C40 63 42 66 46 68C45 56 47 44 53 34Z"/>' +
      '<path class="f3" d="M51 66C53 76 62 81 62 93C62 104 57 110 50 110C43 110 38 104 38 95C38 87 44 83 45 76C47 79 48 81 50 82C49 77 49 71 51 66Z"/></svg></span>';
  };
  function yz() { var n = HD.link.eatStreak(); return n === null ? '' : '<span class="fc">🥗 Yazio: ' + (n ? S.days(n) : 'heute starten') + '</span>'; }
  /* Karte für Startseite, Fitness und Coach */
  S.card = function (cls) {
    var n = S.count(), st = S.state();
    return '<section class="' + cls + ' fire ' + st + '"><button class="fb" data-a="fire" aria-label="Streak: ' + S.days(n) + '. ' + S.tag() + '">' + S.flame(58) + '<span class="ft"><span class="fn"><b>' + n + '</b> ' + (n === 1 ? 'Tag' : 'Tage') + ' Streak</span><span class="fq">' + HD.esc(S.quote()) + '</span></span></button><div class="fr"><span class="fc ' + st + '">' + S.tag() + '</span>' + (S.shields() ? '<span class="fc">🛡️ ' + S.shields() + '</span>' : '') + (n ? '<span class="fc">Noch ' + (S.next() - n) + ' bis ' + S.next() + '</span>' : '') + yz() + '</div></section>';
  };
  S.sheet = function (cls) {
    var n = S.count(), d = S.day(), w = '', i, st = S.state(), a = HD.addDays(HD.monday(d), -28), nx = S.next(), pv = S.prev();
    w = HD.WD.map(function (x) { return '<em>' + x + '</em>'; }).join(''); for (i = 0; i < 35; i++) { var x = HD.addDays(a, i); w += '<i class="' + (S.on(x) ? 'd' : S.ice(x) ? 's' : x > d ? 'z' : '') + (x === d ? ' t' : '') + '">' + (S.on(x) ? '🔥' : S.ice(x) ? '🛡️' : +x.slice(8)) + '</i>'; }
    return '<div class="fbig">' + S.flame(130) + '<b>' + n + '</b><span>' + (n === 1 ? 'Tag' : 'Tage') + ' in Folge</span><p>„' + HD.esc(S.quote()) + '“</p></div>' +
      (st === 'now' ? '<button class="' + cls + '" data-a="fire">Heute geschafft, weiter so</button>' : '<p class="fmid">' + (st === 'on' ? 'Für heute erledigt. Morgen Abend geht es weiter.' : 'Ab ' + FROM + ' Uhr kannst du die Flamme antippen.') + '</p>') +
      '<div class="fms"><span>Nächster Meilenstein: ' + nx + ' Tage</span><u><i style="width:' + (n - pv) / (nx - pv) * 100 + '%"></i></u></div><div class="fw">' + w + '</div><div class="fst"><div><b>' + S.best() + '</b>Rekord</div><div><b>' + S.total() + '</b>Abende gesamt</div><div><b>' + S.shields() + '</b>Schutz</div>' + (HD.link.eatStreak() === null ? '' : '<div><b>' + HD.link.eatStreak() + '</b>Yazio-Tage in Folge</div>') + '</div><p class="fmid">Tippe jeden Abend zwischen ' + FROM + ' und ' + NIGHT + ' Uhr einmal auf die Flamme. Für je sieben Abende bekommst du einen Schutz, höchstens zwei. Verpasst du einen Abend, wird er von selbst eingelöst. Ohne Schutz beginnt die Flamme neu.</p>';
  };
})();
