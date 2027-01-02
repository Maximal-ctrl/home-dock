/* Oberfläche der Home-Zentrale */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, esc = HD.esc, ic = HD.icon, nf = HD.nf;
  var page = $('#page'), sheet = $('#sheet'), tab = 'home', cur = null, edit = false, sub = '';
  var TABS = [['home', 'home', 'Start'], ['musik', 'note2', 'Musik'], ['video', 'video', 'Video'], ['news', 'news', 'News'], ['fit', 'dumbbell', 'Fitness'], ['habits', 'check', 'Habits'], ['plan', 'cal', 'Kalender'], ['smart', 'lamp', 'Zuhause'], ['apps', 'grid', 'Apps']];

  var bg = HD.bg.draw;

  var weather = HD.wetter.load, code = HD.wetter.code;

  /* ---------- Bausteine ---------- */
  function ring(v, g, col, size, inner) { return HD.ring(g ? v / g : 0, size || 62, 6, col, 'rgba(255,255,255,.2)', inner); }
  function clock() { var d = new Date(); return HD.z(d.getHours()) + ':' + HD.z(d.getMinutes()); }
  function dateline() { var t = HD.day(); return HD.WDL[HD.wd(t)] + ', ' + new Date().getDate() + '. ' + HD.MON[new Date().getMonth()]; }
  /* Tagesziele: vom Coach, sonst aus Yazio */
  function goalOf() { var z = HD.link.ziel(HD.day()) || {}; return FE.dayGoal(HD.day()) || { kcal: z.kcal ? z.kcal + z.plus : 0, p: z.p || 0, c: z.c || 0, f: z.f || 0 }; }
  function rings() {
    var d = HD.day(), t = goalOf(), i = FE.intake(d), s = FE.steps(d);
    return '<div class="rings"><button data-a="food">' + ring(i.kcal, t.kcal, '#ffd28a', 68, nf(i.kcal)) + 'Kalorien<br>' + (t.kcal ? 'von ' + nf(t.kcal) : 'heute') + '</button>' +
      '<button data-a="food">' + ring(i.p, t.p, '#b9f3cf', 68, i.p + ' g') + 'Protein<br>' + (t.p ? 'von ' + t.p + ' g' : 'heute') + '</button>' +
      '<button data-a="steps">' + ring(s, FE.stepGoal(), '#a9d8ff', 68, s >= 1000 ? nf(s / 1000, 1) + 'k' : s) + 'Schritte<br>von ' + nf(FE.stepGoal()) + '</button></div>';
  }
  function woLine() {
    var i = FE.info(), t, s, b = 'Öffnen', a = HD.local('active');
    if (a) { t = a.name + ' läuft'; s = 'Seit ' + Math.max(1, Math.round((Date.now() - a.start) / 6e4)) + ' Minuten'; b = 'Weiter'; }
    else if (i.state === 'today') { t = i.day.name; s = i.day.items.length + ' Übungen · ca. ' + FE.mins(i.day.items) + ' min'; b = (FE.prof().track !== 'own') ? 'Vorgaben' : 'Starten'; }
    else if (i.state === 'done') { t = 'Training erledigt'; s = i.workout.name + ' · ' + Math.round((i.workout.end - i.workout.start) / 6e4) + ' min'; }
    else if (i.state === 'missed') { t = i.day.name + ' nachholen?'; s = 'Heute wäre Platz dafür'; b = 'Ansehen'; }
    else { t = 'Ruhetag'; s = i.next ? 'Als Nächstes: ' + i.next.day.name + ' am ' + HD.WDL[HD.wd(i.next.date)] : 'Erholung zählt auch'; }
    return '<a class="wo" href="fit/index.html' + (b === 'Starten' || b === 'Vorgaben' || b === 'Weiter' ? '#start' : '') + '"><span class="sp"><b>' + esc(t) + '</b><span class="mut">' + esc(s) + '</span></span><span class="pill">' + b + '</span></a>';
  }
  function setupFit() { return '<h2>Dein Personal Trainer wartet</h2><p class="mut" style="margin-bottom:14px">Ein paar Fragen, dann stehen Trainingsplan, Kalorien und Protein. ' + (HD.link.who() ? 'Hast du ihn schon auf einem anderen Gerät? Öffne dort kurz die Zentrale, dann erscheint er hier von selbst.' : 'Hast du ihn schon auf einem anderen Gerät? Dann melde dich hier bei Down an.') + '</p><div class="row"><a class="pill" href="fit/index.html">Plan erstellen</a>' + (HD.link.who() ? '' : '<button class="pill gh" style="margin-left:8px" data-a="set:down">Bei Down anmelden</button>') + '</div>'; }
  function tod() { var h = new Date().getHours(); return h < 11 ? 'm' : h < 17 ? 't' : 'a'; }
  function hInner(h, d) { if (h.quit) return HD.habitDone(h, d) ? HD.streak(h) + ' T' : ic('x', 24); if (HD.habitSkip(h, d)) return ic('pause', 22); var g = HD.habitGoal(h), v = HD.habitVal(h, d); return v >= g ? ic('check', 24) : g > 1 ? v + '/' + g : '<span class="em">' + esc(h.e || '•') + '</span>'; }

  /* ---------- Seiten ---------- */
  var P = {
    home: function () { return HD.heim.html(); }, musik: function () { return HD.musik.page(); }, news: function () { return HD.news.page(); }, video: function () { return HD.video.page(); },
    fit: function () {
      var links = (HD.link.yazio() ? ext(HD.link.YAZIO, 'pill gh', ic('fork', 18) + 'Yazio') : '<button class="pill gh" data-a="yazio">' + ic('fork', 18) + 'Yazio</button>') + ext(HD.link.DOWNAPP, 'pill gh', ic('dumbbell', 18) + 'Down') + '<a class="pill" href="fit/index.html">Coach</a>';
      if (!FE.prof() || !FE.plan()) return '<div class="head"><h1>Fitness</h1>' + links + '</div><div class="cols"><div>' + HD.fire.card('glass card') + '<section class="glass card">' + setupFit() + '</section></div><div><section class="glass card">' + rings() + '</section>' + yzCard(FE.intake(HD.day()), goalOf()) + '</div></div>';
      var d = HD.day(), mo = HD.monday(d), pl = FE.plan(), i = FE.info(), day = i.day || (i.next && i.next.day), wk = '', t = FE.trend(), t7 = FE.trendAt(HD.addDays(d, -7)), it = FE.intake(d), tg = goalOf();
      for (var n = 0; n < 7; n++) { var x = HD.addDays(mo, n), dn = FE.onDay(x).length; wk += '<div>' + HD.WD[n] + '<i class="' + (dn ? 'd' : pl.days.some(function (q) { return q.wd === n; }) ? 'p' : '') + '">' + (dn ? ic('check', 17) : +x.slice(8)) + '</i></div>'; }
      return '<div class="head"><h1>Fitness</h1>' + links + '</div><div class="cols"><div>' + HD.fire.card('glass card') +
        HD.trainer.card('glass card', 1) + '<section class="glass card">' + rings() + woLine() + '</section>' + HD.trainer.questCard('glass card') + coachLine() + drinkCard() + '<section class="glass card"><div class="week">' + wk + '</div><p class="mut" style="margin-top:8px">' + FE.weekDone() + ' von ' + pl.days.length + ' Einheiten diese Woche · Serie: ' + FE.weekStreak() + (FE.weekStreak() === 1 ? ' Woche' : ' Wochen') + '</p>' + recent() + '</section></div><div>' + yzCard(it, tg) +
        (day && i.state !== 'done' ? '<section class="glass card"><h2>' + esc(day.name) + (i.state === 'rest' ? ' <span class="mut">am ' + HD.WDL[HD.wd(i.next.date)] + '</span>' : '') + '</h2>' + day.items.map(function (q) { return '<div class="ex"><span>' + esc(FD.EX[q.ex].name) + '</span><span>' + q.sets + ' × ' + q.lo + '–' + q.hi + '</span></div>'; }).join('') + '</section>' : '') +
        '<section class="glass card row"><span class="sp"><span class="mut">Trendgewicht</span><b style="display:block;font-size:26px;font-weight:500">' + (t.length ? nf(t[t.length - 1].t, 1) + ' kg' : '–') + '</b>' + (t.length && t7 !== null ? '<span class="mut">' + (t[t.length - 1].t - t7 > 0 ? '+' : '') + nf(t[t.length - 1].t - t7, 1) + ' kg in 7 Tagen</span>' : '<span class="mut">Trag dein Gewicht ein</span>') + '</span><button class="pill gh" data-a="weigh">' + ic('scale', 18) + 'Wiegen</button></section></div></div>';
    },
    habits: function () {
      var d = HD.day(), hs = HD.habits();
      var due = hs.filter(function (h) { return HD.habitDue(h, d); }), dn = due.filter(function (h) { return HD.habitDone(h, d); }).length;
      if (!hs.length) return '<h1 style="margin-bottom:14px">Habits</h1><section class="glass empty"><h2>Womit fängst du an?</h2><p>Tippe an, was du verfolgen willst. Training, Protein und Schritte haken sich von selbst ab.</p><div class="chips">' + SUG.map(function (s, i) { return '<button data-a="sug:' + i + '">' + s.e + ' ' + s.name + '</button>'; }).join('') + '<button data-a="hnew">Eigener Habit</button></div></section>' + diaryCard();
      return '<div class="head"><h1>Habits</h1><span class="mut">' + dn + ' von ' + due.length + ' heute</span><button class="pill" data-a="hnew">' + ic('plus', 18) + 'Neu</button></div>' + [['', ''], ['m', 'Morgens'], ['t', 'Tagsüber'], ['a', 'Abends'], ['q', 'Abgewöhnen']].map(function (g) {
        var l = hs.filter(function (h) { return (h.quit ? 'q' : h.tod || '') === g[0]; });
        return l.length ? (g[1] ? '<h2 class="gh2">' + g[1] + '</h2>' : '') + '<div class="grid">' + l.map(hCard).join('') + '</div>' : '';
      }).join('') + diaryCard();
    },
    plan: function () {
      var up = HD.upcoming(21), kt = HD.link.kal(), sh = HD.list('shop'), td = HD.list('todo');
      var sw = '<div class="chips seg">' + [['', 'Termine'], ['haus', 'Haushalt']].map(function (x) { return '<button data-a="sub:' + x[0] + '" class="' + (sub === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>';
      if (sub === 'haus') return '<div class="head"><h1>Haushalt</h1></div>' + sw + HD.plus.house();
      return '<div class="head"><h1>Kalender</h1><button class="pill gh" data-a="month:0">' + ic('cal', 18) + 'Monat</button><button class="pill" data-a="evnew">' + ic('plus', 18) + 'Termin</button></div>' + sw + HD.heim.weekTab() + '<div class="cols"><div><section class="glass card"><h2>Als Nächstes</h2>' +
        (up.slice(0, 12).map(function (x) { return '<button class="ev" data-a="ev:' + esc(x.e.id) + '"' + (x.e.ap ? ' style="border-left:4px solid ' + kcol(x.e.kal) + ';padding-left:10px"' : '') + '><span class="em">' + esc(x.e.e || '📅') + '</span><span class="sp"><b>' + esc(x.e.t) + '</b><span class="mut">' + HD.dayName(x.in, x.d) + (x.e.time ? ', ' + x.e.time + (x.e.ez && x.e.ez !== x.e.time && x.e.end === x.e.date ? ' bis ' + x.e.ez : '') + ' Uhr' : x.e.mehr ? ', läuft weiter' : '') + (x.e.ort ? ' · ' + esc(x.e.ort) : '') + (x.e.wait ? ' · wird übertragen' : '') + '</span></span></button>'; }).join('') || '<p class="mut">In den nächsten drei Wochen steht nichts an. Trag Termine, Müllabfuhr oder Geburtstage ein.</p>') +
        '<div class="row" style="margin-top:12px"><span class="sp mut">Apple-Kalender: ' + esc(HD.link.kalText()) + '</span>' + (kt ? '<button class="pill gh" data-a="kget">Neu laden</button>' : '<button class="pill gh" data-a="set:live">Verbinden</button>') + '</div><button class="pill gh full" style="margin-top:12px" data-a="ics">Kalenderdatei einlesen (.ics)</button></section></div><div>' + listCard('shop', 'Einkaufsliste', sh) + listCard('todo', 'Aufgaben', td) + '</div></div>';
    },
    smart: function () {
      var ts = HD.all('tiles').sort(function (a, b) { return a.o - b.o; });
      if (!HD.local('haUrl')) return '<h1 style="margin-bottom:14px">Zuhause</h1><section class="glass empty"><h2>Smart Home verbinden</h2><p>Matter-Geräte sprechen nicht direkt mit einer Webseite. Home Assistant übersetzt: Dort meldest du Matter, Hue, Shelly, IKEA und Co. einmal an, hier steuerst du alles.</p><button class="pill" data-a="set:ha">Home Assistant verbinden</button></section>';
      return '<div class="head"><h1>Zuhause</h1>' + (ts.length ? '<button class="pill gh" data-a="edit">' + (edit ? 'Fertig' : 'Bearbeiten') + '</button>' : '') + '<button class="pill" data-a="tadd">' + ic('plus', 18) + 'Gerät</button></div>' +
        (HA.status !== 'on' ? '<section class="glass card row"><span class="sp">' + esc(HA.msg || 'Nicht verbunden') + '</span><button class="pill gh" data-a="set:ha">Prüfen</button></section>' : '') +
        (ts.some(function (t) { return /^light\./.test(t.eid) && HA.isOn(HA.st[t.eid]); }) ? '<button class="pill gh" style="margin-bottom:12px" data-a="loff">Alle Lichter aus</button>' : '') +
        (ts.length ? '<div class="grid">' + ts.map(function (t) {
          var dm = t.eid.split('.')[0], k = HA.DOM[dm] || ['sensor', ''], s = HA.st[t.eid], on = HA.isOn(s), more = /^(light|cover|climate|media_player)$/.test(dm), big = dm === 'sensor';
          return '<div class="glass tile' + (on && !big ? ' on' : '') + '"><div class="top">' + ic(k[0], 26) + (edit ? '<button class="mb" data-a="tdel:' + t.id + '" aria-label="Entfernen">' + ic('x', 20) + '</button>' : more ? '<button class="mb" data-a="tmore:' + t.id + '" aria-label="Mehr">' + ic('more', 20) + '</button>' : '') + '</div><button data-a="t:' + t.id + '"><b>' + esc(t.name) + '</b><small>' + esc(HA.text(t.eid)) + '</small></button></div>';
        }).join('') + '</div>' : '<section class="glass empty"><p>Verbunden. Füge jetzt Lampen, Steckdosen, Heizungen oder Szenen hinzu.</p></section>');
    },
    apps: function () {
      var a = HD.all('apps').sort(function (x, y) { return x.o - y.o; });
      return '<div class="head"><h1>Apps</h1>' + (a.length ? '<button class="pill gh" data-a="edit">' + (edit ? 'Fertig' : 'Bearbeiten') + '</button>' : '') + '<button class="pill" data-a="aadd">' + ic('plus', 18) + 'App</button></div><div class="grid">' +
        '<a class="glass tile" href="fit/index.html">' + ic('dumbbell', 28) + '<span><b>Formkurve</b><small>Training & Ernährung</small></span></a>' +
        a.map(function (x) { return '<button class="glass tile" data-a="' + (edit ? 'adel:' : 'app:') + x.id + '"><span class="top" style="width:100%"><span style="font-size:28px;line-height:1">' + esc(x.e || '🔗') + '</span>' + (edit ? ic('x', 20) : '') + '</span><span style="width:100%"><b>' + esc(x.name) + '</b><small>' + (x.hook ? 'Aktion auslösen' : 'Öffnen') + '</small></span></button>'; }).join('') +
        [['stset', 'mic', 'Assistent', HD.stimme.text()], ['solar', 'sun', 'Solarstrom', HD.solar.text()], ['alarm', 'sun', 'Wecker', HD.plus.alText()], ['dep', 'steps', 'Abfahrten', 'Bus und Bahn'], ['uhren', 'clock', 'Uhren', 'Stoppuhr, Weltuhr'], ['wlan', 'link', 'Gäste-WLAN', 'QR-Code zum Scannen'], ['strom', 'bolt', 'Strompreis', 'Günstige Stunden'], ['design', 'photo', 'Aussehen', 'Startseite, Uhr, Bilder']].map(function (x) { return '<button class="glass tile" data-a="' + x[0] + '">' + ic(x[1], 28) + '<span style="width:100%"><b>' + x[2] + '</b><small>' + esc(x[3]) + '</small></span></button>'; }).join('') +
        '<button class="glass tile" data-a="timer">' + ic('timer', 28) + '<span><b>Timer</b><small>' + (HD.plus.timers().length ? HD.plus.timers().length + (HD.plus.timers().length === 1 ? ' läuft' : ' laufen') : 'Küche, Pause, Fokus') + '</small></span></button>' +
        '<button class="glass tile" data-a="snd">' + ic('moon', 28) + '<span><b>Naturklänge</b><small>' + (sndOn ? SND[sndOn][1] + ' läuft' : 'Regen, Meer, Wind') + '</small></span></button>' +
        '<button class="glass tile" data-a="set">' + ic('gear', 28) + '<span><b>Einstellungen</b><small>' + esc(HD.link.who() ? HD.link.cloudText() : 'Geräte verbinden') + '</small></span></button></div>';
    }
  };
  HD.heim.reg('fit', { n: 'Fitness', f: function () { return '<section class="glass card">' + (FE.prof() && FE.plan() ? rings() + woLine() : setupFit()) + '</section>'; } });
  HD.heim.reg('habits', { n: 'Habits', f: function () {
    var d = HD.day(), now = tod(), hs = HD.habits().filter(function (h) { return !h.quit && HD.habitDue(h, d); }); hs.sort(function (a, b) { return HD.habitDone(a, d) - HD.habitDone(b, d) || (b.tod === now) - (a.tod === now); });
    return '<section class="glass card hb">' + (hs.length ? '<div class="hq">' + hs.slice(0, 5).map(function (h) { return '<button data-a="h:' + h.id + '" aria-label="' + esc(h.name) + '">' + ring(HD.habitVal(h, d), HD.habitGoal(h), '#b9f3cf', 50, hInner(h, d)) + '<span class="nm">' + esc(h.name) + '</span></button>'; }).join('') + '</div>' :
      '<button class="row" style="width:100%" data-a="tab:habits"><span class="sp"><b>' + (HD.habits().length ? 'Heute steht kein Habit an' : 'Ersten Habit anlegen') + '</b></span>' + ic('right', 20) + '</button>') + '</section>';
  } });
  HD.heim.reg('form', { n: 'Form und Tagesplan', i: 'Dein Trainer am Morgen', f: function () { return HD.trainer.card('glass card', 1); } }); HD.heim.reg('aufgabenw', { n: 'Wochenaufgaben Fitness', f: function () { return HD.trainer.questCard('glass card'); } });
  HD.heim.reg('solar', { n: 'Solarstrom', i: 'Vorbereitet für deine Anlage', f: function () { return HD.solar.card(); } });
  HD.heim.reg('coach', { n: 'Tipps vom Coach', f: function () { return FE.prof() && FE.plan() ? coachLine() : ''; } });
  HD.heim.reg('wasser', { n: 'Wasser', f: function () { return drinkCard(); } });
  HD.heim.reg('einkauf', { n: 'Einkaufsliste', f: function () { return listCard('shop', 'Einkaufsliste', HD.list('shop').slice(0, 6)); } });
  HD.heim.reg('aufgaben', { n: 'Aufgaben', f: function () { return listCard('todo', 'Aufgaben', HD.list('todo').slice(0, 6)); } });
  HD.heim.reg('notizen', { n: 'Notizen', f: function () { return HD.plus.noteCard(); } });
  HD.heim.reg('geraete', { n: 'Smart-Home-Geräte', i: 'Die ersten vier', f: function () { var ts = HD.all('tiles').sort(function (a, b) { return a.o - b.o; }).slice(0, 4); return ts.length ? '<div class="grid" style="margin-bottom:12px">' + ts.map(function (t) { var k = HA.DOM[t.eid.split('.')[0]] || ['sensor'], on = HA.isOn(HA.st[t.eid]) && !/^sensor/.test(t.eid); return '<button class="glass tile' + (on ? ' on' : '') + '" data-a="t:' + t.id + '">' + ic(k[0], 26) + '<span style="width:100%"><b>' + esc(t.name) + '</b><small>' + esc(HA.text(t.eid)) + '</small></span></button>'; }).join('') + '</div>' : ''; } });
  function hCard(h) {
    var d = HD.day(), dots = ''; for (var i = 6; i >= 0; i--) { var x = HD.addDays(d, -i); dots += '<i class="' + (HD.habitDue(h, x) ? (HD.habitDone(h, x) ? 'd' : '') : 'n') + '"></i>'; }
    return '<div class="glass hc"><button data-a="h:' + h.id + '" style="display:block;width:100%" aria-label="' + esc(h.name) + (h.quit ? ': Rückfall eintragen' : ' abhaken') + '">' + ring(HD.habitVal(h, d), HD.habitGoal(h), h.quit ? '#ffd28a' : '#b9f3cf', 70, hInner(h, d)) + '</button><button data-a="hd:' + h.id + '" style="display:block;width:100%;text-align:center"><b>' + esc(h.name) + '</b><span class="mut">' + HD.streakText(h) + '</span><span class="dots">' + dots + '</span></button></div>';
  }
  function listCard(k, n, l) {
    var open = l.filter(function (x) { return !x.done; }).length, dn = l.length - open;
    return '<section class="glass card"><div class="row" style="margin-bottom:6px"><h2 class="sp" style="margin:0">' + n + (open ? ' <span class="mut">' + open + '</span>' : '') + '</h2><button class="pill gh" style="height:36px;padding:0 13px" data-a="ladd:' + k + '" aria-label="' + n + ': hinzufügen">' + ic('plus', 18) + '</button></div>' +
      (l.slice(0, 30).map(function (x) { return '<button class="tick' + (x.done ? ' d' : '') + '" data-a="ltick:' + x.id + '" aria-pressed="' + !!x.done + '"><i>' + (x.done ? ic('check', 15) : '') + '</i><span>' + esc(x.n) + '</span></button>'; }).join('') || '<p class="mut">Noch leer.</p>') + (dn ? '<button class="pill gh full" style="margin-top:10px;height:38px" data-a="lclr:' + k + '">Erledigte entfernen</button>' : '') + '</section>';
  }
  function ext(u, c, h) { return '<a class="' + c + '" href="' + u + '" target="_blank" rel="noopener">' + h + '</a>'; }
  function bar(n, v, g, u) { return '<div class="nb"><div class="ex"><span>' + n + '</span><span>' + nf(v) + (g ? ' / ' + nf(g) : '') + ' ' + u + '</span></div><i><b style="width:' + Math.min(100, g ? v / g * 100 : 0) + '%"></b></i></div>'; }
  function yzCard(it, tg) {
    var y = HD.link.day(HD.day()), st = HD.link.state(), m = y && y.mehr || {}, fs = HD.link.foods(HD.day()), h = bar('Kalorien', it.kcal, tg.kcal, 'kcal') + bar('Protein', it.p, tg.p, 'g') + bar('Kohlenhydrate', it.c, tg.c, 'g') + bar('Fett', it.f, tg.f, 'g');
    var x = [['bal', 'Ballaststoffe'], ['zu', 'Zucker'], ['gf', 'Gesättigte Fette'], ['sa', 'Salz']].filter(function (a) { return m[a[0]] != null; }).map(function (a) { return a[1] + ' ' + nf(m[a[0]], 1) + ' g'; }).join(' · ');
    if (x) h += '<p class="mut" style="margin-top:8px">' + x + '</p>';
    if (tg.plus) h += '<p class="mut" style="margin-top:8px">Ziel mit ' + nf(tg.plus) + ' kcal Bewegung</p>';
    ['Frühstück', 'Mittagessen', 'Abendessen', 'Snacks'].forEach(function (n, i) { var l = fs.filter(function (f) { return f.m === i; }); if (l.length) h += '<div class="ex"><span style="padding-right:12px"><b>' + n + '</b><br><span class="mut">' + l.map(function (f) { return esc(f.n); }).join(', ') + '</span></span><span>' + nf(l.reduce(function (s, f) { return s + (f.k || 0); }, 0)) + ' kcal</span></div>'; });
    return '<section class="glass card">' + (HD.link.yazio() ? ext(HD.link.YAZIO, 'yz', '<div class="row"><h2 class="sp" style="margin:0">Yazio</h2><span class="mut">Öffnen</span>' + ic('right', 18) + '</div>' + h) : '<h2>Ernährung</h2>' + h) +
      '<div class="row" style="margin-top:12px"><span class="sp mut">' + esc(st.text) + (HD.link.eatStreak() ? '<br>🥗 ' + HD.fire.days(HD.link.eatStreak()) + ' in Folge getrackt' : '') + '</span>' + (HD.link.yazio() ? '<button class="pill gh" data-a="yzget">Neu laden</button><a class="pill" style="margin-left:8px" href="fit/index.html#food">' + ic('plus', 18) + 'Essen</a>' : '<button class="pill gh" data-a="yazio">Verbinden</button>') + '</div></section>';
  }
  function coachLine() { var a = FE.advice().slice(0, 2); return a.length ? '<section class="glass card">' + a.map(function (x) { return '<a class="row cl" href="fit/index.html"><span style="font-size:24px;width:38px;flex:none">' + x.e + '</span><span class="sp"><b>' + esc(x.h) + '</b><span class="mut" style="display:block">' + esc(x.x) + '</span></span></a>'; }).join('') + '</section>' : ''; }
  function recent() { return FE.workouts().slice(-3).reverse().map(function (w) { var n = w.items.reduce(function (s, i) { return s + i.sets.filter(function (x) { return x.t !== 'w'; }).length; }, 0); return '<div class="ex"><span>' + esc(w.name) + '<br><span class="mut">' + HD.WD[HD.wd(w.date)] + ', ' + HD.short(w.date) + '</span></span><span>' + (w.cardio ? (w.cardio.km ? nf(w.cardio.km, 1) + ' km · ' : '') : n + ' Sätze · ') + Math.round((w.end - w.start) / 6e4) + ' min</span></div>'; }).join(''); }
  /* Tagebuch aus Down */
  var MOOD = ['', '😞', '😕', '😐', '🙂', '😄'];
  function diaryCard() {
    if (!HD.link.down()) return ''; var j = HD.link.diary(), d = HD.day(), e = j[d] || { m: 0, t: '' }, l = Object.keys(j).filter(function (x) { return x < d; }).sort().reverse().slice(0, 5);
    return '<h2 class="gh2">Tagebuch</h2><section class="glass card"><div class="moods">' + [1, 2, 3, 4, 5].map(function (n) { return '<button data-a="mood:' + n + '" class="' + (e.m === n ? 'on' : '') + '" aria-pressed="' + (e.m === n) + '" aria-label="Stimmung ' + n + ' von 5">' + MOOD[n] + '</button>'; }).join('') + '</div><button class="dtext" data-a="diary:' + d + '">' + (e.t ? esc(e.t) : '<span class="mut">Wie war dein Tag? Antippen und schreiben.</span>') + '</button>' +
      l.map(function (x) { return '<button class="ev" data-a="diary:' + x + '"><span class="em">' + (MOOD[j[x].m] || '📓') + '</span><span class="sp"><b>' + HD.WDL[HD.wd(x)] + ', ' + HD.short(x) + '</b><span class="mut">' + (esc(j[x].t.slice(0, 120)) || (j[x].f ? 'Foto in Down' : 'Nur Stimmung')) + '</span></span></button>'; }).join('') + '</section>';
  }
  /* Apple-Termin */
  function apSheet(e) {
    var zt = (e.end !== e.date ? HD.short(e.date) + (e.time ? ', ' + e.time : '') + ' bis ' + HD.short(e.end) + (e.ez ? ', ' + e.ez : '') : e.time ? e.time + (e.ez && e.ez !== e.time ? ' bis ' + e.ez : '') + ' Uhr' : 'Ganztägig'), k = (HD.link.kal().kals.filter(function (x) { return x.url === e.kal; })[0] || {});
    var w = e.wait ? 'Wird gerade an Apple übertragen.' : e.fest === 'serie' ? 'Serientermine änderst du im Apple-Kalender.' : e.fest === 'gast' ? 'Termine mit Gästen änderst du im Apple-Kalender.' : k.rw === false ? 'Dieser Kalender ist schreibgeschützt.' : '';
    if (!w) return evForm(e); open(e.t, '<p>' + HD.WDL[HD.wd(e.date)] + ', ' + zt + '</p>' + (e.ort ? '<p>' + esc(e.ort) + '</p>' : '') + (e.notiz ? '<p style="white-space:pre-wrap">' + esc(e.notiz) + '</p>' : '') + '<p>' + w + '</p><div class="btns"><a class="pill" href="calshow://">Apple-Kalender öffnen</a></div>');
  }
  function drinkCard() {
    var w = FE.water(HD.day()), g = FE.waterGoal(), f = FE.fast();
    return '<section class="glass card row"><span class="sp"><span class="mut">Wasser</span><b style="display:block;font-size:22px;font-weight:500">' + nf(w / 1000, 2) + ' <span class="mut">von ' + nf(g / 1000, 2) + ' l</span></b>' + (f ? '<span class="mut">' + (f.done ? 'Fastenziel erreicht' : 'Fasten: noch ' + FE.hm(f.left)) + '</span>' : '') + '</span><button class="pill gh" data-a="drink:-250" aria-label="250 ml weniger">' + ic('minus', 18) + '</button><button class="pill" style="margin-left:8px" data-a="drink:250">+ 250 ml</button></section>';
  }
  var SUG = [{ e: '🏋️', name: 'Training', auto: 'workout' }, { e: '🥩', name: 'Proteinziel', auto: 'protein' }, { e: '👟', name: 'Schrittziel', auto: 'steps' }, { e: '🎯', name: 'Kalorien getroffen', auto: 'kcal' }, { e: '⚖️', name: 'Wiegen', auto: 'weigh' }, { e: '💧', name: 'Wasser', auto: 'water' }, { e: '😴', name: '8 Stunden Schlaf' }, { e: '📖', name: 'Lesen' }, { e: '🧘', name: 'Dehnen' }, { e: '📵', name: 'Kein Handy im Bett', tod: 'a' }, { e: '🍬', name: 'Keine Süßigkeiten', quit: 1 }, { e: '🚭', name: 'Nicht rauchen', quit: 1 }];
  var AUTO = { '': 'Ich hake selbst ab', workout: 'Training absolviert', protein: 'Proteinziel erreicht', steps: 'Schrittziel erreicht', kcal: 'Kalorienziel getroffen', weigh: 'Gewicht eingetragen', water: 'Wasserziel erreicht', fast: 'Fastenziel erreicht' };

  var last = '', lastNav = '', dq = 0;
  var lastTab = '';
  /* nur ersetzen, was sich geändert hat: Bilder, Glasflächen und Animationen bleiben stehen */
  function patch(h) {
    var t = document.createElement('template'); t.innerHTML = h; var a = [].slice.call(page.childNodes), b = [].slice.call(t.content.childNodes);
    if (a.length !== b.length) { page.innerHTML = h; return; }
    a.forEach(function (x, i) { morph(x, b[i]); });
  }
  function morph(a, b) {
    if (a.isEqualNode(b)) return;
    if (a.nodeType === 3 && b.nodeType === 3) { a.nodeValue = b.nodeValue; return; }
    if (a.nodeType !== 1 || a.tagName !== b.tagName || a.namespaceURI !== 'http://www.w3.org/1999/xhtml' || /^(SELECT|TEXTAREA|INPUT|VIDEO|IFRAME)$/.test(a.tagName) || a.childNodes.length !== b.childNodes.length) { a.parentNode.replaceChild(document.importNode(b, true), a); return; }
    var i, n = a.attributes, m = b.attributes; for (i = n.length - 1; i >= 0; i--) if (!b.hasAttribute(n[i].name)) a.removeAttribute(n[i].name);
    for (i = 0; i < m.length; i++) if (a.getAttribute(m[i].name) !== m[i].value) a.setAttribute(m[i].name, m[i].value);
    var x = [].slice.call(a.childNodes), y = [].slice.call(b.childNodes); x.forEach(function (c, k) { morph(c, y[k]); });
  }
  /* Ruckelt das Gerät mehrmals beim Wechseln, wird das Glas einmalig vereinfacht */
  var fps = [];
  function mess() {
    if (HD.local('glass') !== undefined || HD.lite() || fps.length > 11 || document.hidden || !window.requestAnimationFrame) return; var n = 0, t0 = 0;
    requestAnimationFrame(function f(t) { if (!t0) t0 = t; n++; if (t - t0 < 700) return requestAnimationFrame(f); if (document.hidden) return; fps.push((n - 1) * 1000 / (t - t0)); if (fps.length % 3) return; if (fps.slice(-3).sort(function (a, b) { return a - b; })[1] < 42) { HD.local('glassA', 'lite'); HD.heim.stil(); HD.toast('Auf flüssig umgestellt'); } });
  }
  /* nur neu aufbauen, wenn sich wirklich etwas geändert hat */
  function draw() {
    dq = 0; var h = P[tab](), n; if (h !== last || !page.firstChild) { var y = page.scrollTop; if (lastTab === tab && page.firstChild) patch(h); else page.innerHTML = h; last = h; lastTab = tab; page.scrollTop = y; }
    HD.wetter.fx(tab === 'home');
    n = HD.heim.tabs(TABS).map(function (t) { return '<button data-a="tab:' + t[0] + '"' + (t[0] === tab ? ' class="on" aria-current="page"' : '') + ' aria-label="' + t[2] + '">' + ic(t[1], 23) + '<span>' + t[2] + '</span></button>'; }).join(''); if (n !== lastNav) $('#nav').innerHTML = lastNav = n;
    HD.heim.lay();
  }
  /* mehrere Änderungen kurz hintereinander: ein Aufbau */
  function soon() { if (!dq) dq = 1, setTimeout(function () { if (dq) draw(); }, 30); }
  function go(t) { tab = t; if (t !== 'home') HD.heim.edit = false; HD.link.fast = t === 'fit' || t === 'home'; if (HD.link.fast) HD.link.soonYazio(); edit = false; if (!HD.lite()) { page.style.animation = 'none'; void page.offsetWidth; page.style.animation = ''; } page.scrollTop = 0; draw(); HD.video.lay(); mess(); }

  /* ---------- Blatt ---------- */
  function open(title, html, id) { cur = id || title; sheet.innerHTML = '<div class="sh" role="dialog" aria-label="' + esc(title) + '"><div class="ttl"><span>' + esc(title) + '</span><button data-a="close" aria-label="Schließen">' + ic('x', 24) + '</button></div>' + html + '</div>'; sheet.hidden = false; }
  function close() { sheet.hidden = true; sheet.innerHTML = ''; cur = null; draw(); }
  function val(id) { var e = $('#' + id); return e ? e.value.trim() : ''; }
  function inp(id, label, v, extra) { return '<label>' + label + '<input id="' + id + '" value="' + esc(v == null ? '' : v) + '" autocomplete="off" autocapitalize="off" ' + (extra || '') + '></label>'; }
  function sel(id, label, opts, v) { return '<label>' + label + '<select id="' + id + '">' + Object.keys(opts).map(function (k) { return '<option value="' + k + '"' + (String(v) === k ? ' selected' : '') + '>' + opts[k] + '</option>'; }).join('') + '</select></label>'; }
  var NUM = 'inputmode="decimal" type="text"';

  function settings(part) {
    var all = !part, h = '';
    if (all || part === 'ort') h += '<h3>Ort fürs Wetter</h3>' + inp('s-city', HD.local('city') ? 'Aktuell: ' + esc(HD.local('city').name) : 'Stadt', '', 'placeholder="Stadt suchen"') + '<button class="pill" data-a="city">Suchen</button><div id="cities"></div>';
    if (all) h += '<h3>Aussehen</h3><div class="btns" style="margin-top:0"><button class="pill" data-a="design">Startseite, Uhr, Bilder und Farben</button></div>'; if (all) h += '<h3>Sprachassistent</h3><div class="btns" style="margin-top:0"><button class="pill" data-a="stset">' + esc(HD.stimme.name()) + ' einrichten</button></div>'; if (all) h += '<h3>Anzeige</h3><div class="two">' + sel('s-glass', 'Glaseffekt', { auto: 'Automatisch', '': 'Voll', lite: 'Leicht (schneller)' }, HD.local('glass') === undefined ? 'auto' : HD.local('glass')) + sel('s-n1', 'Nachts dimmen ab', { '': 'nie', 20: '20 Uhr', 21: '21 Uhr', 22: '22 Uhr', 23: '23 Uhr' }, HD.local('n1') === undefined ? 22 : HD.local('n1')) + sel('s-n2', 'bis', { 5: '5 Uhr', 6: '6 Uhr', 7: '7 Uhr', 8: '8 Uhr' }, HD.local('n2') || 6) + sel('s-red', 'Nachts rötlich', { '': 'Nein', 1: 'Ja' }, HD.local('red') || '') + '</div><h3>Feiertage und Schulferien</h3>' + sel('s-land', 'Bundesland', HD.plus.LAND, HD.local('land') || '');
    if (all || part === 'sync') h += '<h3>Deine Geräte</h3><p>Plan, Habits, Streak und Listen gleichen sich über dein Down-Konto ab. ' + esc(HD.link.cloudText()) + '.</p><h3>Zusätzlich: Sicherung bei GitHub</h3><p>Nicht nötig. Deine Daten landen dann auch in einem privaten GitHub-Repo, das nur dir gehört. Status: ' + esc(HD.syncState.text) + '</p>' + inp('s-repo', 'Repo', HD.local('ghRepo'), 'placeholder="deinname/zentrale-daten"') + inp('s-tok', 'Zugangs-Token' + (HD.local('ghToken') ? ' (gespeichert)' : ''), '', 'type="password" placeholder="' + (HD.local('ghToken') ? 'Leer lassen = behalten' : 'github_pat_…') + '"') + '<div class="btns"><button class="pill" data-a="sync">Verbinden</button>' + (HD.local('ghToken') ? '<button class="pill rd" data-a="unsync">Trennen</button>' : '') + '</div>';
    if (all || part === 'live') h += '<h3>Yazio</h3><p>' + esc(HD.link.state().text) + '</p><h3>Apple-Kalender</h3><p>' + esc(HD.link.kalText()) + '</p><p>Beide laufen über deinen Down-Server. Zugangsdaten trägst du dort als Secrets ein, nicht hier. Die Schritte stehen in der Anleitung, Abschnitt 4.</p><div class="btns"><button class="pill" data-a="livetest">Verbindung prüfen</button>' + (HD.link.down() ? '' : '<button class="pill gh" data-a="set:down">Down verbinden</button>') + '</div>';
    if (all || part === 'down') h += '<h3>Down</h3><p>' + esc(HD.link.downText()) + '</p>' + (HD.link.down() ? '<div class="btns"><button class="pill gh" data-a="dnsync">Aktualisieren</button><button class="pill rd" data-a="dnout">Trennen</button></div>' : '<p>Melde dich mit deinem Down-Konto an. Das Passwort wird nicht gespeichert.</p>' + inp('s-dm', 'E-Mail', '', 'type="email"') + inp('s-dp', 'Passwort', '', 'type="password"') + '<div class="btns"><button class="pill" data-a="dnin">Verbinden</button></div>');
    if (all || part === 'ha') h += '<h3>Home Assistant (Matter & Co.)</h3>' + (HA.msg ? '<p>' + esc(HA.msg) + '</p>' : '') + inp('s-hau', 'Adresse', HD.local('haUrl'), 'placeholder="https://…" type="url"') + inp('s-hat', 'Langlebiger Token' + (HD.local('haToken') ? ' (gespeichert)' : ''), '', 'type="password"') + '<div class="btns"><button class="pill" data-a="ha">Verbinden</button>' + (HD.local('haUrl') ? '<button class="pill rd" data-a="unha">Trennen</button>' : '') + '</div>';
    if (all) h += '<h3>Backup</h3><div class="btns"><button class="pill gh" data-a="exp">Sichern</button><button class="pill gh" data-a="imp">Einspielen</button></div><input type="file" id="s-imp" accept=".json,application/json" hidden><p style="margin-top:22px">Fotos: Unsplash. Wetter, Luft und Pollen: Open-Meteo (CAMS). Warnungen: Deutscher Wetterdienst über Bright Sky. Ferien: OpenHolidays.</p>';
    open(all ? 'Einstellungen' : { ort: 'Wetter', sync: 'Sync verbinden', ha: 'Smart Home', down: 'Down verbinden', live: 'Yazio und Kalender' }[part], h, 'set:' + (part || ''));
  }
  function habitForm(h) {
    h = h || {}; open(h.id ? 'Habit bearbeiten' : 'Neuer Habit', '<div class="two">' + inp('h-n', 'Name', h.name, 'autocapitalize="sentences" placeholder="z. B. Lesen"') + inp('h-e', 'Emoji', h.e || '', 'placeholder="📖" maxlength="8"') + '</div>' +
      '<div class="two">' + sel('h-t', 'Art', { '': 'An festen Tagen', per: 'Mehrmals pro Woche', quit: 'Abgewöhnen' }, h.quit ? 'quit' : h.per ? 'per' : '') + '<label id="hw-o">Tageszeit<select id="h-o">' + [['', 'Egal'], ['m', 'Morgens'], ['t', 'Tagsüber'], ['a', 'Abends']].map(function (o) { return '<option value="' + o[0] + '"' + ((h.tod || '') === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label></div><p id="hw-q">Du musst nichts abhaken. Jeder Tag zählt als geschafft, bis du einen Rückfall einträgst.</p><div id="hw-p">' + sel('h-p', 'Wie oft pro Woche?', { 1: '1-mal', 2: '2-mal', 3: '3-mal', 4: '4-mal', 5: '5-mal', 6: '6-mal' }, h.per || 3) + '</div><div id="hw-a">' + sel('h-a', 'Abhaken', AUTO, h.auto || '') + inp('h-g', 'Ziel pro Tag (z. B. 8 Gläser)', h.goal || 1, NUM) + '</div><div id="hw-d"><label>Tage</label><div class="chips" id="h-d">' + HD.WD.map(function (w, i) { return '<button data-a="hday" class="' + (!h.days || h.days.indexOf(i) > -1 ? 'on' : '') + '">' + w + '</button>'; }).join('') + '</div></div><div class="btns"><button class="pill" data-a="hsave:' + (h.id || '') + '">Speichern</button></div>'); hType();
  }
  function hType() { var t = val('h-t'); $('#hw-q').hidden = t !== 'quit'; $('#hw-o').hidden = t === 'quit'; $('#hw-p').hidden = t !== 'per'; $('#hw-a').hidden = t === 'quit'; $('#hw-d').hidden = t !== ''; }
  function habitDetail(id) {
    var h = Object.assign({ id: id }, HD.get('habits', id)), d = HD.day(), ext = h.ext, st = HD.addDays(HD.monday(d), -77), heat = '', due = 0, dn = 0;
    for (var i = 0; i < 84; i++) { var x = HD.addDays(st, i), q = x <= d && HD.habitDue(h, x), y = q && HD.habitDone(h, x); if (q && !(x === d && !y)) due++; if (y) dn++; heat += '<i class="' + (y ? 'd' : q ? '' : 'n') + '" title="' + HD.short(x) + '"></i>'; }
    open(h.name, '<div class="stat"><div><b>' + HD.streak(h) + '</b>' + (h.per ? 'Wochen' : 'Tage') + ' in Folge</div><div><b>' + HD.strength(h) + ' %</b>Stärke</div><div><b>' + (due ? Math.round(dn / due * 100) : 0) + ' %</b>in 12 Wochen</div><div><b>' + dn + '</b>mal geschafft</div></div><p>Die Stärke zeigt, wie fest die Gewohnheit sitzt. Ein einzelner Aussetzer kostet nur wenig.</p><div class="heat">' + heat + '</div>' +
      (ext ? '<p>Kommt aus deiner Down-App. Heute abhaken geht hier und dort, ändern und nachtragen in Down.</p>' : '') + (ext ? '' : (h.quit ? '<div class="btns"><button class="pill gh" data-a="hq:0:' + id + '">Heute: ' + (HD.habitDone(h, d) ? 'geschafft' : 'Rückfall') + '</button><button class="pill gh" data-a="hq:1:' + id + '">Gestern: ' + (HD.habitDone(h, HD.addDays(d, -1)) ? 'geschafft' : 'Rückfall') + '</button></div>' : h.auto ? '<p>Wird automatisch erkannt: ' + AUTO[h.auto] + '.</p>' : '<div class="btns"><button class="pill gh" data-a="hm:' + id + '">' + ic('minus', 18) + 'Weniger</button><button class="pill gh" data-a="hp:' + id + '">' + ic('plus', 18) + 'Heute: ' + HD.habitVal(h, d) + '</button><button class="pill gh" data-a="hy:' + id + '">Gestern: ' + (HD.habitDone(h, HD.addDays(d, -1)) ? 'erledigt' : 'offen') + '</button></div>') +
      '<div class="btns">' + (h.quit ? '' : '<button class="pill gh" data-a="hskip:' + id + '">' + (HD.habitSkip(h, d) ? 'Pause aufheben' : 'Heute pausieren') + '</button>') + '<button class="pill gh" data-a="hfirst:' + id + '">Nach vorn</button></div><div class="btns"><button class="pill" data-a="hedit:' + id + '">Bearbeiten</button><button class="pill rd" data-a="hdel:' + id + '">Löschen</button></div>'));
  }
  function tileMore(id) {
    var t = HD.get('tiles', id), d = t.eid.split('.')[0], s = HA.st[t.eid] || { a: {} }, h = '<p>' + esc(HA.text(t.eid)) + '</p>';
    if (d === 'light') h += '<label>Helligkeit<input type="range" min="1" max="100" value="' + Math.round((s.a.brightness || 0) / 2.55) + '" data-r="light:' + t.eid + '"></label>' + (s.a.supported_color_modes && s.a.supported_color_modes.indexOf('color_temp') > -1 ? '<label>Lichtfarbe: warm bis kalt<input type="range" min="2200" max="6500" step="100" value="' + (s.a.color_temp_kelvin || 2700) + '" data-r="ct:' + t.eid + '"></label>' : '');
    if (d === 'cover') h += '<div class="btns"><button class="pill" data-a="cv:open_cover:' + t.eid + '">Auf</button><button class="pill gh" data-a="cv:stop_cover:' + t.eid + '">Stopp</button><button class="pill" data-a="cv:close_cover:' + t.eid + '">Zu</button></div>' + (s.a.current_position != null ? '<label style="margin-top:14px">Position<input type="range" min="0" max="100" value="' + s.a.current_position + '" data-r="cover:' + t.eid + '"></label>' : '');
    if (d === 'climate') h += '<div class="stat"><div><b>' + nf(s.a.temperature, 1) + '°</b>Zieltemperatur</div></div><div class="btns"><button class="pill gh" data-a="cl:-0.5:' + t.eid + '">' + ic('minus', 20) + '</button><button class="pill gh" data-a="cl:0.5:' + t.eid + '">' + ic('plus', 20) + '</button></div>';
    if (d === 'media_player') h += '<div class="btns"><button class="pill" data-a="mp:media_play_pause:' + t.eid + '">Play / Pause</button><button class="pill gh" data-a="mp:media_next_track:' + t.eid + '">Weiter</button></div><label style="margin-top:14px">Lautstärke<input type="range" min="0" max="100" value="' + Math.round((s.a.volume_level || 0) * 100) + '" data-r="vol:' + t.eid + '"></label>';
    open(t.name, h, 'tmore:' + id);
  }
  var ents = [];
  async function tileAdd() {
    open('Gerät hinzufügen', inp('t-q', 'Suchen', '', 'placeholder="Name oder Raum"') + '<div id="t-l"><p>Lade Geräte …</p></div>');
    try { ents = (await HA.list()).filter(function (e) { return HA.DOM[e.entity_id.split('.')[0]]; }).map(function (e) { return { id: e.entity_id, n: e.attributes.friendly_name || e.entity_id }; }).sort(function (a, b) { return a.n.localeCompare(b.n); }); tileList(); }
    catch (e) { if ($('#t-l')) $('#t-l').innerHTML = '<p>' + esc(e.message) + '. Prüfe zuerst die Verbindung.</p>'; }
  }
  function tileList() {
    var q = val('t-q').toLowerCase(), have = HD.all('tiles').map(function (t) { return t.eid; }), l = ents.filter(function (e) { return (e.n + e.id).toLowerCase().indexOf(q) > -1 && have.indexOf(e.id) < 0; });
    $('#t-l').innerHTML = l.slice(0, 60).map(function (e) { return '<button class="li" data-a="tnew:' + esc(e.id) + '"><span>' + esc(e.n) + '</span><small>' + HA.DOM[e.id.split('.')[0]][1] + '</small></button>'; }).join('') || '<p>Nichts gefunden.</p>';
  }
  var PRE = [['Yazio', '🥗', 'https://app.yazio.com/'], ['Spotify', '🎵', 'spotify:'], ['YouTube', '▶️', 'https://www.youtube.com'], ['Kurzbefehle', '⚡', 'shortcuts://'], ['Kalender', '📅', 'calshow://']];
  function safeUrl(u) { u = u.trim(); if (!u || /^\s*(javascript|data|vbscript|file|blob):/i.test(u)) return null; return /^[a-z][a-z0-9+.-]*:/i.test(u) ? u : 'https://' + u; }
  var ac; function sound() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { ac = null; } return ac; }
  function beep(v) { if (!sound()) return; v = 0.4 * (v || 1); for (var i = 0; i < 6; i++) { var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.45; o.frequency.value = i % 2 ? 880 : 660; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.03); g.gain.exponentialRampToValueAtTime(0.001, t + 0.4); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.42); } }

  /* ---------- Planer ---------- */
  var EVP = [['🗑️', 'Restmüll', 'w2'], ['📦', 'Papiermüll', 'w4'], ['♻️', 'Gelber Sack', 'w2'], ['🌿', 'Biomüll', 'w2'], ['🎂', 'Geburtstag', 'y'], ['🏖️', 'Urlaub', '']];
  function kcol(u) { var k = HD.link.kal(), c = k && (k.kals.filter(function (x) { return x.url === u; })[0] || {}).farbe; return /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#fff'; }
  var EV = null;
  function evForm(e) {
    EV = e; var k = HD.link.kal(), rw = k ? k.kals.filter(function (x) { return x.rw; }) : [], opt = {}, last = HD.local('kalLast'), def = e.ap ? e.kal : e.id ? '' : last !== undefined && (last === '' || rw.some(function (x) { return x.url === last; })) ? last : (rw[0] || {}).url || ''; if (!e.ap) opt[''] = 'Nur in der Zentrale'; rw.forEach(function (x) { if (!e.ap || x.url === e.kal) opt[x.url] = 'Apple: ' + x.n; });
    var ap = rw.length && (e.ap || !e.id) ? '<div class="two">' + sel('e-k', 'Kalender', opt, def) + inp('e-o', 'Ort (optional, nur Apple)', e.ort || '', 'autocapitalize="sentences"') + '</div><div class="two">' + inp('e-ed', 'Endet am (nur Apple)', e.end && e.end !== e.date ? e.end : '', 'type="date"') + inp('e-eh', 'Endet um (nur Apple)', e.ez || '', 'type="time"') + '</div>' : '';
    open(e.id ? 'Termin bearbeiten' : 'Neuer Termin', (e.id ? '' : '<div class="chips" style="margin-bottom:12px">' + EVP.map(function (p, i) { return '<button data-a="evpre:' + i + '">' + p[0] + ' ' + p[1] + '</button>'; }).join('') + '</div>') + '<div class="two">' + inp('e-t', 'Was?', e.t, 'autocapitalize="sentences"') + inp('e-e', 'Emoji', e.e || '', 'maxlength="8" placeholder="automatisch"') + '</div><div class="two">' + inp('e-d', 'Datum', e.date, 'type="date"') + inp('e-h', 'Uhrzeit (optional)', e.time, 'type="time"') + '</div>' + ap + (e.ap ? '' : '<div class="two">' + sel('e-r', 'Wiederholung', HD.REP, e.rep || '') + sel('e-c', 'Countdown auf der Startseite', { '': 'Nein', 1: 'Ja' }, e.cd ? 1 : '') + '</div>') + '<div class="btns"><button class="pill" data-a="evsave:' + esc(e.id || '') + '">Speichern</button>' + (e.id ? '<button class="pill rd" data-a="evdel:' + esc(e.id) + '">Löschen</button>' : '') + '</div>');
  }
  function apSave(id, t, d, z) {
    var ez = val('e-eh').slice(0, 5), ed = val('e-ed') || d; if (!z) ez = ''; if (z && !ez) { if (EV.ap && EV.time && EV.ez && ed === d) { var p = function (x) { return x.slice(0, 2) * 60 + +x.slice(3); }, l = p(EV.ez) - p(EV.time), m = p(z) + (l > 0 ? l : 60); } else m = p0(z) + 60; if (m >= 1440 && ed === d) { ed = HD.addDays(d, 1); m -= 1440; } ez = HD.z(Math.floor(m / 60) % 24) + ':' + HD.z(m % 60); }
    if (ed < d || (ed === d && z && ez < z)) return HD.toast('Das Ende liegt vor dem Beginn');
    var o = { art: EV.ap ? 'aendern' : 'neu', kal: val('e-k'), t: t, d: d, z: z, ed: ed, ez: ez, ort: val('e-o'), notiz: EV.notiz || '' }; if (EV.ap) { o.href = EV.href; o.etag = EV.etag; } else { o.rep = val('e-r'); HD.local('kalLast', o.kal); } HD.link.kalOrder(o); close(); HD.toast('Geht an deinen Apple-Kalender');
  }
  function p0(x) { return x.slice(0, 2) * 60 + +x.slice(3); }
  function monthSheet(n) {
    var t = new Date(), m = new Date(t.getFullYear(), t.getMonth() + n, 1), f = HD.day(m), len = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(), all = HD.all('events'), c = HD.WD.map(function (w) { return '<span>' + w + '</span>'; }).join(''), i;
    for (i = 0; i < HD.wd(f); i++) c += '<i></i>';
    for (i = 0; i < len; i++) { var d = HD.addDays(f, i), ev = HD.eventsOn(d, all); c += '<button data-a="mday:' + d + '" class="' + (d === HD.day() ? 't' : '') + '">' + (i + 1) + '<small>' + ev.slice(0, 2).map(function (e) { return esc(e.e || '•'); }).join('') + '</small></button>'; }
    open(HD.MON[m.getMonth()] + ' ' + m.getFullYear(), '<div class="mon">' + c + '</div><div class="btns"><button class="pill gh" data-a="month:' + (n - 1) + '">Vorheriger</button><button class="pill gh" data-a="month:' + (n + 1) + '">Nächster</button></div>');
  }
  function listAdd(k) {
    var often = HD.get('meta', 'often') || {}, have = {}; HD.list(k).forEach(function (x) { if (!x.done) have[x.n.toLowerCase()] = 1; });
    var l = k === 'shop' ? Object.keys(often).sort(function (a, b) { return often[b] - often[a]; }).concat(['Milch', 'Brot', 'Eier', 'Obst', 'Gemüse', 'Magerquark', 'Wasser', 'Klopapier']).filter(function (n, i, a) { return a.indexOf(n) === i && !have[n.toLowerCase()]; }).slice(0, 14) : [];
    open(k === 'shop' ? 'Auf die Einkaufsliste' : 'Neue Aufgabe', inp('l-n', k === 'shop' ? 'Mehrere mit Komma trennen' : 'Was ist zu tun?', '', 'autocapitalize="sentences"') + '<div class="btns" style="margin:4px 0 16px"><button class="pill" data-a="ladd2:' + k + '">Hinzufügen</button><button class="pill gh" data-a="close">Fertig</button></div>' + (l.length ? '<div class="chips">' + l.map(function (n) { return '<button data-a="ladd3:shop:' + esc(n) + '">' + esc(n) + '</button>'; }).join('') + '</div>' : ''));
  }

  /* ---------- Bilderrahmen ---------- */
  var framed = false;
  function frame(on) { framed = on; $('#frame').hidden = !on; $('#page').hidden = $('#nav').hidden = $('#scrim').hidden = on; orbs(); HD.video.lay(); if (on) frameTick(); }
  function orbs() { HD.stimme.orb(); }
  function frameTick() { HD.heim.frame(); }

  /* ---------- Naturklänge (im Gerät erzeugt, keine Dateien) ---------- */
  var SND = { rain: ['🌧️', 'Regen'], sea: ['🌊', 'Meer'], wind: ['🍃', 'Wind'], brown: ['🌌', 'Tiefes Rauschen'] }, sn = null, sg = null, slfo = null, sndOn = '', sndEnd = 0, sndVol = 0.6;
  function stopSnd() { [sn, slfo].forEach(function (x) { if (x) try { x.stop(); } catch (e) { } }); if (sg) sg.disconnect(); sn = slfo = sg = null; sndOn = ''; }
  function play(k) {
    var was = sndOn; stopSnd(); HD.plus.stopRadio(); if (was === k || !sound()) { sndEnd = 0; return; }
    var len = 8 * ac.sampleRate, fade = ac.sampleRate, raw = new Float32Array(len + fade), b = ac.createBuffer(1, len, ac.sampleRate), o = b.getChannelData(0), y = 0, i;
    for (i = 0; i < raw.length; i++) { var w = Math.random() * 2 - 1; if (k === 'rain') { y = 0.6 * y + 0.4 * w; raw[i] = y * 0.5 + (Math.random() < 0.0004 ? w * 0.7 : 0); } else { y = (y + 0.02 * w) / 1.02; raw[i] = y * 3.2; } }
    for (i = 0; i < len; i++) { var q = i < fade ? i / fade : 1; o[i] = i < fade ? raw[i] * Math.sqrt(q) + raw[len + i] * Math.sqrt(1 - q) : raw[i]; }      /* nahtlose Schleife */
    sn = ac.createBufferSource(); sn.buffer = b; sn.loop = true; sg = ac.createGain(); sg.gain.value = sndVol * sndVol;
    var f = ac.createBiquadFilter(), g = ac.createGain(); f.type = k === 'rain' ? 'highpass' : k === 'wind' ? 'bandpass' : 'lowpass'; f.frequency.value = { rain: 700, sea: 700, wind: 420, brown: 500 }[k]; if (k === 'wind') f.Q.value = 0.9; g.gain.value = { rain: 1, sea: 0.8, wind: 1.6, brown: 1 }[k];
    if (k === 'sea' || k === 'wind') { slfo = ac.createOscillator(); var lg = ac.createGain(); slfo.frequency.value = k === 'sea' ? 0.1 : 0.07; lg.gain.value = k === 'sea' ? 0.55 : 0.9; slfo.connect(lg); lg.connect(g.gain); slfo.start(); }
    sn.connect(f); f.connect(g); g.connect(sg); sg.connect(ac.destination); sn.start(); sndOn = k;
  }
  function sndSheet() { open('Naturklänge', '<div class="chips">' + Object.keys(SND).map(function (k) { return '<button data-a="sndp:' + k + '" class="' + (sndOn === k ? 'on' : '') + '">' + SND[k][0] + ' ' + SND[k][1] + '</button>'; }).join('') + '</div><label style="margin-top:16px">Lautstärke<input type="range" id="sn-v" min="5" max="100" value="' + Math.round(sndVol * 100) + '"></label><h3>Ausschalten nach</h3><div class="chips">' + [0, 15, 30, 60].map(function (m) { var on = m ? sndEnd && Math.abs(sndEnd - Date.now() - m * 6e4) < 6e4 : !sndEnd; return '<button data-a="sndt:' + m + '" class="' + (on ? 'on' : '') + '">' + (m ? m + ' min' : 'Nie') + '</button>'; }).join('') + '</div>'); }

  /* ---------- Aktionen ---------- */
  var A = {
    tab: function (t) { if (cur) { sheet.hidden = true; sheet.innerHTML = ''; cur = null; } sub = ''; go(t); }, close: close, set: function (p) { settings(p); }, edit: function () { edit = !edit; draw(); },
    h: function (id) { var h = Object.assign({ id: id }, HD.get('habits', id)); if (h.quit) return habitDetail(id); if (h.auto === 'water') return FE.drink(250); if (h.auto) HD.toast(AUTO[h.auto] + ' – hakt sich von selbst ab'); else HD.habitTap(h, HD.day()); },
    hq: function (s) { var d = HD.addDays(HD.day(), -s.charAt(0)), id = s.slice(2), h = Object.assign({ id: id }, HD.get('habits', id)), r = HD.habitRaw(h, d) > 0; if (h.since > d) HD.patch('habits', id, { since: d }); HD.put('habitlog', d + '|' + id, { n: r ? 0 : 1 }); habitDetail(id); },
    hskip: function (id) { var h = { id: id }, d = HD.day(); HD.put('habitlog', d + '|' + id, { n: HD.habitSkip(h, d) ? 0 : -1 }); habitDetail(id); },
    hfirst: function (id) { HD.patch('habits', id, { o: Math.min.apply(null, HD.habits().map(function (h) { return h.o || 0; })) - 1 }); close(); },
    drink: function (n) { FE.drink(+n); },
    fire: function () { var neu = !HD.fire.done() && HD.fire.open() && HD.fire.tap(); if (neu && !cur) return; open('Deine Streak', HD.fire.sheet('pill full'), 'fire'); },
    mood: function (n) { var d = HD.day(), e = HD.link.diary()[d] || { m: 0, t: '' }; HD.link.write(d, e.m === +n ? 0 : +n, e.t); draw(); },
    diary: function (d) { var e = HD.link.diary()[d] || { m: 0, t: '' }; open('Tagebuch, ' + HD.short(d), '<textarea id="d-t" rows="7" maxlength="4000" placeholder="Was lief heute gut?" style="width:100%">' + esc(e.t) + '</textarea>' + (e.f ? '<p>Das Foto dazu siehst du in Down.</p>' : '') + '<div class="btns"><button class="pill" data-a="dsave:' + d + '">Speichern</button></div>'); },
    dsave: function (d) { HD.link.write(d, (HD.link.diary()[d] || {}).m || 0, val('d-t')); close(); draw(); },
    kget: async function () { await HD.link.kalSync(); HD.toast('Kalender: ' + HD.link.kalText()); },
    /* Planer */
    sub: function (x) { sub = x; if (tab !== 'plan' || cur) { sheet.hidden = true; sheet.innerHTML = ''; cur = null; tab = 'plan'; } draw(); page.scrollTop = 0; },
    evnew: function (d) { evForm({ date: d || HD.day() }); }, ev: function (id) { if (id.indexOf('fe:') === 0) return HD.toast('Feiertage und Ferien kommen automatisch'); if (id.indexOf('ap:') === 0) { var a = HD.link.kalEvents().filter(function (x) { return x.id === id; })[0]; return a ? apSheet(a) : HD.toast('Der Termin ist nicht mehr da'); } evForm(Object.assign({ id: id }, HD.get('events', id))); }, evpre: function (i) { var p = EVP[i]; $('#e-t').value = p[1]; $('#e-e').value = p[0]; $('#e-r').value = p[2]; },
    evsave: function (id) { var t = val('e-t'), d = val('e-d'), tm = val('e-h'); if (!t) return HD.toast('Wie heißt der Termin?'); if (!/^\d{4}-\d\d-\d\d$/.test(d)) return HD.toast('Datum fehlt'); if ($('#e-k') && val('e-k')) return apSave(id, t, d, /^\d\d:\d\d/.test(tm) ? tm.slice(0, 5) : ''); if ($('#e-k')) HD.local('kalLast', ''); var o = Object.assign({}, id ? HD.get('events', id) : {}, { t: t, e: val('e-e') || HD.guessIcon(t), date: d, time: /^\d\d:\d\d/.test(tm) ? tm.slice(0, 5) : '', rep: val('e-r'), cd: val('e-c') ? 1 : 0 }); if (o.end && o.end < d) delete o.end; HD.put('events', id || HD.uid(), o); close(); },
    evdel: function (id) { if (id.indexOf('ap:') === 0) { if (!confirm('Termin löschen? Er verschwindet auch im Apple-Kalender.')) return; HD.link.kalOrder({ art: 'weg', href: EV.href, etag: EV.etag, kal: EV.kal }); return close(); } if (confirm('Termin löschen?' + (HD.get('events', id).rep ? ' Alle Wiederholungen verschwinden mit.' : ''))) { HD.del('events', id); close(); } },
    month: function (n) { monthSheet(+n); }, mday: function (d) { var l = HD.eventsOn(d); open(HD.WDL[HD.wd(d)] + ', ' + HD.short(d), l.map(function (e) { return '<button class="li" data-a="ev:' + esc(e.id) + '"><span>' + esc((e.e || '📅') + ' ' + e.t) + '</span><small>' + (e.time || 'ganztägig') + '</small></button>'; }).join('') + '<div class="btns"><button class="pill" data-a="evnew:' + d + '">Termin eintragen</button></div>'); },
    ics: function () { var n = HD.all('events').filter(function (e) { return e.ics; }).length; open('Kalenderdatei einlesen', '<p>Viele Städte bieten den Müllkalender als .ics-Datei an, Google und Apple Kalender lassen sich ebenso exportieren. Beim erneuten Einlesen werden vorhandene Termine aktualisiert, nicht verdoppelt.</p><label>Datei wählen<input type="file" id="e-ics" accept=".ics,text/calendar"></label>' + (n ? '<div class="btns"><button class="pill rd" data-a="icsdel">' + n + ' eingelesene Termine löschen</button></div>' : '')); },
    icsdel: function () { if (!confirm('Alle eingelesenen Termine löschen? Selbst eingetragene bleiben.')) return; var m = {}; HD.all('events').forEach(function (e) { if (e.ics) m[e.id] = null; }); HD.bulk('events', m); close(); },
    ladd: listAdd, ladd2: function (k) { val('l-n').split(',').forEach(function (n) { HD.listAdd(k, n); }); listAdd(k); }, ladd3: function (s) { var i = s.indexOf(':'); HD.listAdd(s.slice(0, i), s.slice(i + 1)); listAdd(s.slice(0, i)); },
    ltick: function (id) { var x = HD.get('lists', id); HD.patch('lists', id, { done: x.done ? 0 : 1 }); }, lclr: function (k) { var m = {}, u = Object.assign({}, HD.get('meta', 'often') || {}); HD.list(k).forEach(function (x) { if (x.done) { m[x.id] = null; if (k === 'shop') u[x.n] = (u[x.n] || 0) + 1; } }); if (k === 'shop') { var t = {}; Object.keys(u).sort(function (a, b) { return u[b] - u[a]; }).slice(0, 60).forEach(function (n) { t[n] = u[n]; }); HD.put('meta', 'often', t); } HD.bulk('lists', m); },
    frame: function () { frame(true); }, snd: sndSheet, sndp: function (k) { play(k); sndSheet(); }, sndt: function (m) { sndEnd = +m ? Date.now() + m * 6e4 : 0; sndSheet(); },
    hd: habitDetail, hnew: function () { habitForm(); }, hedit: function (id) { habitForm(Object.assign({ id: id }, HD.get('habits', id))); },
    hp: function (id) { HD.habitTap(Object.assign({ id: id }, HD.get('habits', id)), HD.day(), 1); habitDetail(id); },
    hm: function (id) { HD.habitTap(Object.assign({ id: id }, HD.get('habits', id)), HD.day(), -1); habitDetail(id); },
    hy: function (id) { var h = Object.assign({ id: id }, HD.get('habits', id)), y = HD.addDays(HD.day(), -1); if (h.since > y) HD.patch('habits', id, { since: y }); HD.put('habitlog', y + '|' + id, { n: HD.habitDone(h, y) ? 0 : HD.habitGoal(h) }); habitDetail(id); },
    hdel: function (id) { if (confirm('Habit mit Verlauf löschen?')) { HD.del('habits', id); close(); } },
    hday: function (_, b) { b.classList.toggle('on'); },
    hsave: function (id) {
      var n = val('h-n'); if (!n) return HD.toast('Gib dem Habit einen Namen'); var d = []; [].forEach.call(document.querySelectorAll('#h-d button'), function (b, i) { if (b.classList.contains('on')) d.push(i); }); var ty = val('h-t'); if (!d.length && !ty) return HD.toast('Wähle mindestens einen Tag');
      var old = id ? HD.get('habits', id) : null; HD.put('habits', id || HD.uid(), { name: n, e: val('h-e') || '✅', quit: ty === 'quit' ? 1 : 0, per: ty === 'per' ? +val('h-p') : 0, tod: ty === 'quit' ? '' : val('h-o'), auto: ty === 'quit' ? '' : val('h-a'), goal: Math.max(1, Math.round(HD.num(val('h-g')) || 1)), days: ty || d.length === 7 ? null : d, since: old ? old.since : HD.day(), o: old ? old.o : Date.now() }); close();
    },
    sug: function (i) { HD.put('habits', HD.uid(), Object.assign({ since: HD.day(), o: Date.now() }, SUG[i])); },
    t: function (id) { if (edit) return; var e = HD.get('tiles', id).eid; if (/^camera\./.test(e)) A.cam(e); else HA.tap(e); }, loff: function () { HD.all('tiles').forEach(function (t) { if (/^light\./.test(t.eid) && HA.isOn(HA.st[t.eid])) HA.call('light', 'turn_off', t.eid); }); }, tmore: tileMore, tdel: function (id) { HD.del('tiles', id); HA.watch(); }, tadd: tileAdd,
    tnew: function (e) { var x = ents.filter(function (q) { return q.id === e; })[0]; HD.put('tiles', HD.uid(), { eid: e, name: x.n, o: Date.now() }); HA.watch(); HD.toast(x.n + ' hinzugefügt'); tileList(); },
    cv: function (a) { var i = a.indexOf(':'); HA.call('cover', a.slice(0, i), a.slice(i + 1)); }, mp: function (a) { var i = a.indexOf(':'); HA.call('media_player', a.slice(0, i), a.slice(i + 1)); },
    cl: function (a) { var i = a.indexOf(':'), e = a.slice(i + 1), s = HA.st[e]; if (s && s.a.temperature != null) { s.a.temperature += +a.slice(0, i); HA.call('climate', 'set_temperature', e, { temperature: s.a.temperature }); HA.onchange(); } },
    aadd: function () { open('App oder Aktion', '<div class="chips">' + PRE.map(function (p, i) { return '<button data-a="apre:' + i + '">' + p[1] + ' ' + p[0] + '</button>'; }).join('') + '</div><h3>Eigene</h3><div class="two">' + inp('a-n', 'Name', '') + inp('a-e', 'Emoji', '', 'maxlength="8"') + '</div>' + inp('a-u', 'Adresse oder App-Link', '', 'placeholder="https://… oder app://"') + sel('a-h', 'Beim Antippen', { '': 'Öffnen', 1: 'Webhook auslösen (im Hintergrund)' }, '') + '<div class="btns"><button class="pill" data-a="asave">Hinzufügen</button></div>'); },
    apre: function (i) { var p = PRE[i]; HD.put('apps', HD.uid(), { name: p[0], e: p[1], url: p[2], o: Date.now() }); close(); },
    asave: function () { var u = safeUrl(val('a-u')); if (!val('a-n') || !u) return HD.toast('Name und gültige Adresse fehlen'); HD.put('apps', HD.uid(), { name: val('a-n'), e: val('a-e'), url: u, hook: !!val('a-h'), o: Date.now() }); close(); },
    adel: function (id) { HD.del('apps', id); },
    app: function (id) { var a = HD.get('apps', id), u = safeUrl(a.url || ''); if (!u) return; if (a.hook) fetch(u, { method: 'POST', mode: 'no-cors' }).then(function () { HD.toast(a.name + ' ausgelöst'); }, function () { HD.toast(a.name + ' nicht erreichbar'); }); else if (/^https?:/i.test(u)) window.open(u, '_blank', 'noopener'); else location.href = u; },
    food: function () { location.href = 'fit/index.html#food'; },
    dnin: async function () { var m = val('s-dm'), p = $('#s-dp').value; if (!m || !p) return HD.toast('E-Mail und Passwort eingeben'); HD.toast('Verbinde mit Down …'); try { await HD.link.login(m, p); HD.toast('Down ist verbunden'); close(); draw(); } catch (e) { HD.toast(e.message); } },
    dnsync: async function () { await HD.link.downSync(); HD.toast(HD.link.downText()); draw(); },
    livetest: async function () { HD.toast('Prüfe …'); await Promise.all([HD.link.yazioSync(), HD.link.kalSync()]); settings('live'); draw(); },
    dnout: function () { if (!confirm('Verbindung zu Down trennen? In Down bleibt alles erhalten.')) return; HD.link.logout(); close(); draw(); },
    yzget: async function () { await HD.link.refresh(); HD.toast('Yazio: ' + HD.link.state().text); draw(); },
    yazio: function () { if (HD.link.yazio() || (FE.prof() || {}).src !== 'own' && HD.link.down()) return settings('live'); var d = HD.day(), y = HD.get('health', d) || {}; open('Tageswerte aus Yazio', '<p>Mit dem Kurzbefehl aus der Anleitung kommen die Werte von selbst. Bis dahin trägst du hier die vier Zahlen aus deinem Yazio-Tagebuch ein.</p>' + inp('y-k', 'Kalorien', y.kcal, NUM) + '<div class="two">' + inp('y-p', 'Protein (g)', y.p, NUM) + inp('y-c', 'Kohlenhydrate (g)', y.c, NUM) + inp('y-f', 'Fett (g)', y.f, NUM) + '</div><div class="btns"><button class="pill" data-a="ysave">Speichern</button></div>'); },
    ysave: function () { var k = HD.num(val('y-k'), 1); if (!(k > 0)) return HD.toast('Kalorien fehlen'); HD.applyHealth({ date: HD.day(), kcal: k, p: HD.num(val('y-p')), c: HD.num(val('y-c')), f: HD.num(val('y-f')) }); if (FE.prof()) HD.patch('profile', 'main', { src: 'yazio' }); close(); },
    steps: function () { open('Schritte heute', inp('st-n', 'Anzahl', FE.steps(HD.day()) || '', NUM) + '<div class="btns"><button class="pill" data-a="stsave">Speichern</button></div>'); },
    stsave: function () { var n = HD.num(val('st-n'), 1); if (n === null || n < 0) return HD.toast('Zahl fehlt'); HD.put('steps', HD.day(), { n: Math.round(n) }); close(); },
    weigh: function () { open('Gewicht heute', inp('w-n', 'Kilogramm', (HD.get('weights', HD.day()) || {}).kg, NUM) + '<div class="btns"><button class="pill" data-a="wsave">Speichern</button></div>'); },
    wsave: function () { var n = HD.num(val('w-n')); if (!(n > 25 && n < 350)) return HD.toast('Bitte ein Gewicht in kg eingeben'); HD.link.weigh(n, HD.day()); close(); },
    city: async function () { var q = val('s-city'); if (!q) return; try { var j = await (await fetch('https://geocoding-api.open-meteo.com/v1/search?count=6&language=de&name=' + encodeURIComponent(q))).json(); found = j.results || []; $('#cities').innerHTML = found.map(function (c, i) { return '<button class="li" data-a="pick:' + i + '"><span>' + esc(c.name) + '</span><small>' + esc([c.admin1, c.country].filter(Boolean).join(', ')) + '</small></button>'; }).join('') || '<p>Keinen Ort gefunden.</p>'; } catch (e) { HD.toast('Suche nicht erreichbar'); } },
    pick: function (i) { var c = found[i]; HD.local('city', { name: c.name, lat: c.latitude, lon: c.longitude }); HD.local('wx', null); HD.local('wx2', null); close(); weather(1); HD.plus.weather(); },
    sync: function () { var r = val('s-repo').replace(/^https?:\/\/github\.com\//, '').replace(/(\.git)?\/*$/, ''), t = val('s-tok'); if (!/^[\w.-]+\/[\w.-]+$/.test(r)) return HD.toast('Repo als deinname/reponame eingeben'); if (!t && !HD.local('ghToken')) return HD.toast('Token fehlt'); HD.local('ghRepo', r); if (t) HD.local('ghToken', t); HD.sync().then(function () { HD.toast(HD.syncState.text); if (cur && cur.indexOf('set:') === 0) settings(cur.slice(4)); }); },
    unsync: function () { HD.local('ghToken', null); HD.syncState = { text: 'Nicht verbunden' }; close(); },
    ha: function () { var u = val('s-hau').replace(/\/+$/, ''), t = val('s-hat'); if (!/^https?:\/\//.test(u)) return HD.toast('Adresse muss mit http:// oder https:// beginnen'); HD.local('haUrl', u); if (t) HD.local('haToken', t); close(); go('smart'); HA.connect(); },
    unha: function () { HD.local('haUrl', null); HD.local('haToken', null); HA.connect(); close(); },
    exp: function () { var a = document.createElement('a'); if (!('download' in a)) { open('Backup', '<p>Alles markieren, kopieren und in einer Notiz sichern. Zum Einspielen als .json-Datei speichern.</p><textarea readonly>' + esc(HD.exportData()) + '</textarea>'); return; } a.href = URL.createObjectURL(new Blob([HD.exportData()], { type: 'application/json' })); a.download = 'zentrale-' + HD.day() + '.json'; document.body.appendChild(a); a.click(); a.remove(); }, imp: function () { $('#s-imp').click(); },
    pdel: function (id) { if (confirm('Foto entfernen?')) HD.photos.del(id).then(loadOwn).then(function () { A.hbild(); }); }
  };
  Object.assign(A, HD.plus.A);
  window.UI = { run: function (a, x) { A[a](x); }, evForm: function (e) { evForm(e); }, open: open, close: close, draw: draw, go: go, val: val, inp: inp, sel: sel, sound: sound, beep: beep, code: code, stopSnd: function () { sndEnd = 0; stopSnd(); }, frame: frame, framed: function () { return framed; }, cur: function () { return cur; }, W: HD.wetter.data, TABS: TABS, tab: function () { return tab; }, kcol: kcol, sub: A.sub, ready: function () { return !!ac && ac.state === 'running'; } };
  var found = [];
  window.addEventListener('offline', function () { HD.toast('Kein Internet. Uhr, Wecker, Habits und Training gehen weiter'); });
  window.addEventListener('online', function () { HD.toast('Wieder verbunden'); setTimeout(function () { if (tab === 'news' && A.nre && !UI.cur()) A.nre(); }, 1500); });
  document.addEventListener('click', function (e) {
    if (framed) { frame(false); return; } if (HD.heim.lang && Date.now() - HD.heim.lang < 900) return;
    if (e.target === sheet) return close();
    var b = e.target.closest('[data-a]'); if (!b) return;
    var s = b.getAttribute('data-a'), i = s.indexOf(':'), f = A[i < 0 ? s : s.slice(0, i)]; if (f) f(i < 0 ? '' : s.slice(i + 1), b);
  });
  sheet.addEventListener('input', function (e) { if (e.target.id === 't-q') tileList(); });
  sheet.addEventListener('change', function (e) {
    var t = e.target, r = t.getAttribute('data-r'), v = t.value;
    if (t.id === 'h-t') hType(); if (t.id === 's-fr') HD.local('frameMin', +v || null); if (t.id === 'sn-v') { sndVol = v / 100; if (sg) sg.gain.value = sndVol * sndVol; }
    if (t.id === 'e-ics' && t.files[0]) { var ir = new FileReader(); ir.onload = function () { var p = HD.parseIcs(String(ir.result)), m = {}; if (!p.list.length) return HD.toast('Keine kommenden Termine in der Datei gefunden'); p.list.forEach(function (x) { m[x.id] = x.v; }); HD.bulk('events', m); close(); HD.toast(p.list.length + (p.list.length === 1 ? ' Termin' : ' Termine') + ' eingelesen' + (p.skipped ? ', ' + p.skipped + ' mit komplizierter Wiederholung nur einmal' : '')); }; ir.readAsText(t.files[0]); }
    if (r) { var i = r.indexOf(':'), k = r.slice(0, i), en = r.slice(i + 1); return k === 'light' ? HA.call('light', 'turn_on', en, { brightness_pct: +v }) : k === 'ct' ? HA.call('light', 'turn_on', en, { color_temp_kelvin: +v }) : k === 'cover' ? HA.call('cover', 'set_cover_position', en, { position: +v }) : HA.call('media_player', 'volume_set', en, { volume_level: v / 100 }); }
    if (t.id === 's-bg') { HD.local('bgMode', v); bg(); } if (t.id === 's-min') { HD.local('bgMin', +v); bg(); }
    if (t.id === 's-glass') { HD.local('glass', v === 'auto' ? null : v); HD.heim.stil(); } if (t.id === 's-n1') { HD.local('n1', v === '' ? '' : +v); } if (t.id === 's-n2') HD.local('n2', +v); if (t.id === 's-red') HD.local('red', v ? 1 : null); if (t.id === 's-land') { HD.local('land', v || null); HD.local('ferien', null); HD.plus.holidays(); }
    if (t.id === 's-photo') { var fs = [].slice.call(t.files); fs.reduce(function (p, f) { return p.then(function () { return HD.photos.add('bg', f, null, 1600); }); }, Promise.resolve()).then(function () { HD.local('bgMode', 'own'); return loadOwn(); }).then(function () { bg(); A.hbild(); }).catch(function (x) { HD.toast(x.message); }); }
    if (t.id === 's-imp' && t.files[0]) { var fr = new FileReader(); fr.onload = function () { try { HD.importData(fr.result); HD.toast('Backup eingespielt'); close(); } catch (x) { HD.toast(x.message); } }; fr.readAsText(t.files[0]); }
  });
  var loadOwn = HD.bg.load;

  /* Wischen zwischen den Bereichen */
  var sx, sy; page.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  page.addEventListener('touchend', function (e) { var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) < 70 || Math.abs(dy) > 45) return; if (HD.heim.edit) return; var tl = HD.heim.tabs(TABS), i = tl.map(function (t) { return t[0]; }).indexOf(tab) + (dx < 0 ? 1 : -1); if (tl[i]) go(tl[i][0]); }, { passive: true });

  /* Takt */
  var touched = Date.now(), lastDay = HD.day(), lastMin = '', lastDraw = clock();
  document.addEventListener('touchstart', function () { touched = Date.now(); night(); }, { passive: true }); document.addEventListener('mousedown', function () { touched = Date.now(); night(); });
  function night() { var a = HD.local('n1'), b = HD.local('n2') || 6, h = new Date().getHours(); if (a === undefined) a = 22; $('#night').className = a !== '' && (h >= a || h < b) && Date.now() - touched > 30000 && !HD.plus.dawning ? 'on' + (HD.local('red') ? ' red' : '') : ''; }
  setInterval(function () {
    var c = $('#clk'), n = clock(); if (framed && lastMin !== n) frameTick();
    if (lastMin !== n) { if (lastMin) HD.eventsOn(HD.day()).forEach(function (e) { if (e.time === n) { beep(); HD.toast((e.e || '📅') + ' Jetzt: ' + e.t); } }); lastMin = n; if (tab === 'home' && !cur) draw(); }
    if (sndEnd && Date.now() > sndEnd) { sndEnd = 0; stopSnd(); }
    if (HD.video.on()) touched = Date.now();
    if (!framed && !cur && !HD.heim.edit && !HD.plus.busy() && HD.local('frameMin') && Date.now() - touched > HD.local('frameMin') * 6e4) frame(true);
    if (lastDraw !== n) { lastDraw = n; bg(); if (lastDay !== HD.day()) { lastDay = HD.day(); draw(); } }
    HD.plus.tick(); HD.heim.tick(); if (new Date().getSeconds() % 5 === 0) HD.solar.tick();
    if (HD.neu && tab === 'home' && !cur && !framed && !HD.video.cur() && !HD.musik.on() && !sndEnd && !HD.plus.busy() && Date.now() - touched > 12e4) { HD.neu = 0; return location.reload(); }      /* neue Fassung in Ruhe übernehmen */
    night(); if (tab !== 'home' && !cur && Date.now() - touched > 180000) { touched = Date.now(); go('home'); }          /* Dock: nach 3 min zurück zur Uhr */
  }, 1000);
  setInterval(weather, 15 * 6e4);
  HD.on(function (s) { if (s === 'sync') HA.watch(); if (s !== 'state' || tab === 'apps') soon(); });
  HA.onchange = function () { if (tab === 'smart' || tab === 'home') soon(); };
  HD.heim.stil();
  HD.bg.start(); draw(); weather(); HA.connect(); HD.startSync(60); HD.plus.start(); HD.video.start(); HD.stimme.start();
  if (navigator.wakeLock) { var wl = function () { if (!document.hidden) navigator.wakeLock.request('screen').catch(function () { }); }; wl(); document.addEventListener('visibilitychange', wl); }
})();
