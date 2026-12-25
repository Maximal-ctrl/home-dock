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
  S.count = function () { var d = S.day(), n = 0; if (!S.on(d)) d = HD.addDays(d, -1); while (n < 5000 && S.on(d)) { n++; d = HD.addDays(d, -1); } return n; };
  S.best = function () { var b = 0, n = 0, last = ''; HD.all('streak').map(function (x) { return x.id; }).sort().forEach(function (d) { n = last && HD.addDays(last, 1) === d ? n + 1 : 1; last = d; if (n > b) b = n; }); return b; };
  S.total = function () { return HD.all('streak').length; };
  S.quote = function () { var i = HD.diff('2026-01-01', S.day()) % Q.length; return Q[(i + Q.length) % Q.length]; };
  S.state = function () { return S.done() ? 'on' : S.open() ? 'now' : 'wait'; };
  S.tag = function () { return { on: 'Heute geschafft', now: 'Jetzt antippen', wait: S.count() ? 'Heute ab ' + FROM + ' Uhr weiter' : 'Startet heute ab ' + FROM + ' Uhr' }[S.state()]; };
  S.days = function (n) { return n + (n === 1 ? ' Tag' : ' Tage'); };
  /* true, wenn gerade neu angetippt */
  S.tap = function () {
    if (S.done()) return false; if (!S.open()) { HD.toast('Die Flamme wartet auf dich, ab ' + FROM + ' Uhr'); return false; }
    HD.put('streak', S.day(), { at: Date.now() }); var n = S.count(); HD.toast(n === 1 ? 'Tag 1. Der Anfang ist gemacht!' : n % 7 ? n + ' Tage in Folge. Stark!' : n + ' Tage! ' + n / 7 + (n === 7 ? ' ganze Woche' : ' ganze Wochen') + ' am Stück!'); return true;
  };
  S.flame = function (size, st) {
    return '<span class="flm ' + (st || S.state()) + '" style="width:' + size + 'px;height:' + Math.round(size * 1.2) + 'px"><svg viewBox="0 0 100 120" width="100%" height="100%" aria-hidden="true"><defs>' +
      '<linearGradient id="fl1" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff3d1f"/><stop offset=".55" stop-color="#ff7a1a"/><stop offset="1" stop-color="#ffb02e"/></linearGradient>' +
      '<linearGradient id="fl2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff8a1f"/><stop offset="1" stop-color="#ffd84a"/></linearGradient>' +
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
    return '<section class="' + cls + ' fire ' + st + '"><button class="fb" data-a="fire" aria-label="Streak: ' + S.days(n) + '. ' + S.tag() + '">' + S.flame(58) + '<span class="ft"><span class="fn"><b>' + n + '</b> ' + (n === 1 ? 'Tag' : 'Tage') + ' Streak</span><span class="fq">' + HD.esc(S.quote()) + '</span></span></button><div class="fr"><span class="fc ' + st + '">' + S.tag() + '</span>' + yz() + '</div></section>';
  };
  S.sheet = function (cls) {
    var n = S.count(), d = S.day(), w = '', i, st = S.state();
    for (i = 13; i >= 0; i--) { var x = HD.addDays(d, -i); w += '<span>' + HD.WD[HD.wd(x)] + '<i class="' + (S.on(x) ? 'd' : '') + (i ? '' : ' t') + '">' + (S.on(x) ? '🔥' : +x.slice(8)) + '</i></span>'; }
    return '<div class="fbig">' + S.flame(130) + '<b>' + n + '</b><span>' + (n === 1 ? 'Tag' : 'Tage') + ' in Folge</span><p>„' + HD.esc(S.quote()) + '“</p></div>' +
      (st === 'now' ? '<button class="' + cls + '" data-a="fire">Heute geschafft, weiter so</button>' : '<p class="fmid">' + (st === 'on' ? 'Für heute erledigt. Morgen Abend geht es weiter.' : 'Ab ' + FROM + ' Uhr kannst du die Flamme antippen.') + '</p>') +
      '<div class="fw">' + w + '</div><div class="fst"><div><b>' + S.best() + '</b>Rekord</div><div><b>' + S.total() + '</b>Abende gesamt</div>' + (HD.link.eatStreak() === null ? '' : '<div><b>' + HD.link.eatStreak() + '</b>Yazio-Tage in Folge</div>') + '</div><p class="fmid">Tippe jeden Abend zwischen ' + FROM + ' und ' + NIGHT + ' Uhr einmal auf die Flamme. Lässt du einen Abend aus, beginnt sie neu.</p>';
  };
})();
