/* Trainer-Logik: Plan, Steigerung, Volumen, Ernährung. Reine Rechenfunktionen ohne Oberfläche. */
(function (w) {
  'use strict';
  var FE = w.FE = {}, EX = FD.EX, cache = {};
  HD.on(function (s) { if (s !== 'state') cache = {}; });
  function memo(k, f) { return cache[k] !== undefined ? cache[k] : (cache[k] = f()); }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function sum(a, f) { return a.reduce(function (s, x) { return s + (f(x) || 0); }, 0); }

  FE.prof = function () { return HD.get('profile', 'main'); };
  FE.plan = function () { return HD.get('plan', 'main'); };
  FE.age = function (p) { return new Date().getFullYear() - p.born; };
  FE.weight = function () { var t = FE.trend(); if (t.length) return t[t.length - 1].t; var p = FE.prof(); return p ? p.kg : 75; };

  /* ================= Plan ================= */
  var T = {
    fa: ['Ganzkörper A', 'squat1 hpush1 vpull1 lcurl2 lat2 bi3 tri3 calf4 abs4'],
    fb: ['Ganzkörper B', 'hinge1 ipush1 hpull1 lunge2 lat2 tri3 bi3 rear4 abs4'],
    fc: ['Ganzkörper C', 'squat1 vpush1 vpull1 glute2 fly2 hpull2 calf3 bi4 tri4'],
    ua: ['Oberkörper A', 'hpush1 vpull1 ipush2 hpull1 lat2 tri2 bi3 rear4'],
    ub: ['Oberkörper B', 'ipush1 hpull1 vpush2 vpull1 lat2 rear2 bi2 tri3 fly4'],
    la: ['Unterkörper A', 'squat1 hinge1 lext2 lcurl1 calf2 abs3'],
    lb: ['Unterkörper B', 'hinge1 lunge1 glute2 lcurl2 lext3 calf2 abs3'],
    pa: ['Push', 'hpush1 vpush1 ipush1 lat1 tri2 fly3'], pb: ['Push B', 'ipush1 hpush1 lat1 vpush2 tri2 fly3'],
    za: ['Pull', 'vpull1 hpull1 rear2 bi1 trap4 fore4'], zb: ['Pull B', 'hpull1 vpull1 rear2 bi1 fore4'],
    ga: ['Beine', 'squat1 hinge1 lcurl1 lext2 calf2 abs3'], gb: ['Beine B', 'hinge1 lunge1 lcurl2 glute2 calf2 abs3']
  };
  FE.TPL = T;
  FE.SPLITS = {
    fb2: ['Ganzkörper 2×', ['fa', 'fb']], fb3: ['Ganzkörper 3×', ['fa', 'fb', 'fc']], ppl3: ['Push / Pull / Beine 3×', ['pa', 'za', 'ga']],
    ul4: ['Oberkörper / Unterkörper 4×', ['ua', 'la', 'ub', 'lb']], ulppl5: ['OK / UK + Push / Pull / Beine', ['ua', 'la', 'pa', 'za', 'gb']], ppl6: ['Push / Pull / Beine 6×', ['pa', 'za', 'ga', 'pb', 'zb', 'gb']]
  };
  FE.splitFor = function (n) { return { 2: 'fb2', 3: 'fb3', 4: 'ul4', 5: 'ulppl5', 6: 'ppl6' }[n]; };
  FE.WEEK = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5] };
  var FALL = { vpull: ['hpull'], lext: ['lunge', 'squat'], lcurl: ['hinge'], lat: ['vpush'], rear: ['hpull'], fly: ['hpush'], vpush: ['lat'], ipush: ['hpush', 'fly'], hpush: ['ipush', 'fly'], hinge: ['lcurl', 'glute'], lunge: ['glute'], squat: ['glute'], trap: [], bi: [], fore: [] };
  var FOC = { chest: 'fly', lats: 'vpull', upback: 'hpull', sdelt: 'lat', rdelt: 'rear', fdelt: 'vpush', biceps: 'bi', triceps: 'tri', quads: 'lext', hams: 'lcurl', glutes: 'glute', calves: 'calf', abs: 'abs', forearm: 'fore' };

  FE.canDo = function (e, p) { return e.eq.every(function (q) { return p.eq.indexOf(q) > -1; }); };
  FE.ok = function (e, p) { return FE.canDo(e, p) && !e.avoid.some(function (a) { return p.limits.indexOf(a) > -1; }); };
  function pick(pat, p, week, today) {
    var c = FD.EXL.filter(function (e) { return e.pat === pat && !e.own && !e.extra && FE.ok(e, p) && !today[e.id]; });
    if (!c.length) return null;
    var gear = p.eq.length > 0;
    c = c.map(function (e, i) {
      var s = i + (week[e.id] || 0) * 6;
      if (gear && !e.eq.length) s += 9;                                              /* mit Geräten lieber belastbare Übungen */
      if (e.eq.indexOf('band') > -1 && p.eq.length > 2) s += 7;
      if (p.level === 0 && e.eq.indexOf('bb') > -1) s += 4;                          /* Einsteiger: erst stabile Varianten */
      if (p.level === 0 && e.id === 'pullup') s += 8;
      return { e: e, s: s };
    }).sort(function (a, b) { return a.s - b.s; });
    return c[0].e;
  }
  FE.item = function (e, sets, p) { return { ex: e.id, sets: sets, lo: e.lo, hi: e.hi, rest: e.comp ? (p && p.level === 0 ? 120 : 150) : 75 }; };
  FE.mins = function (items) { return Math.round(6 + sum(items, function (i) { var e = EX[i.ex]; return i.sets * (0.7 + i.rest / 60) + (e && e.comp ? 1 : 0); })); };
  function trim(items, max) {
    while (FE.mins(items) > max && items.length > 3) {
      var wi = 0; items.forEach(function (x, i) { if (x.prio >= items[wi].prio) wi = i; });
      if (items[wi].prio <= 1) break; items.splice(wi, 1);
    }
    for (var g = 0; g < 20 && FE.mins(items) > max; g++) {
      var b = items.reduce(function (a, x) { return x.sets > a.sets ? x : a; }, items[0]);
      if (b.sets <= 2) break; b.sets--;
    }
    while (FE.mins(items) > max && items.length > 3) items.pop();
    return items;
  }
  FE.buildDay = function (key, p, week) {
    var today = {}, items = [];
    T[key][1].split(' ').forEach(function (s) {
      var pat = s.slice(0, -1), pr = +s.slice(-1), e = pick(pat, p, week, today);
      if (!e) (FALL[pat] || []).some(function (f) { e = pick(f, p, week, today); return e; });
      if (!e) return;
      today[e.id] = 1;
      var it = FE.item(e, p.level === 0 ? (pr === 1 ? 3 : 2) : p.level === 2 && pr === 1 ? 4 : 3, p);
      it.prio = pr; items.push(it);
    });
    items.forEach(function (i) { week[i.ex] = (week[i.ex] || 0) + 1; });
    return items;
  };
  FE.makePlan = function (p) {
    var key = p.split && FE.SPLITS[p.split] && FE.SPLITS[p.split][1].length === p.days.length ? p.split : FE.splitFor(p.days.length);
    var week = {}, sp = FE.SPLITS[key];
    var pulls = FD.EXL.filter(function (e) { return /^(vpull|hpull|rear|bi)$/.test(e.pat) && FE.ok(e, p); }).length;
    if (pulls < 5 && p.days.length > 3) sp = ['Ganzkörper ' + p.days.length + '×', p.days.map(function (_, i) { return ['fa', 'fb', 'fc'][i % 3]; })];   /* zu wenig Zugübungen für reine Zugtage */
    var days = sp[1].map(function (k, i) { return { id: k + i, name: T[k][0], wd: p.days[i], items: FE.buildDay(k, p, week) }; });
    (p.focus || []).forEach(function (m) {
      var pat = FOC[m], n = 0;
      days.forEach(function (d) { d.items.forEach(function (it) { if (EX[it.ex].m === m) { it.sets = Math.min(5, it.sets + 1); it.prio = 1; } }); });
      days.slice().sort(function (a, b) { return a.items.length - b.items.length; }).forEach(function (d) {
        var legM = /^(quads|hams|glutes|calves)$/.test(m), legD = /Unterkörper|Beine/.test(d.name), upD = /Oberkörper|Push|Pull/.test(d.name);
        if (m !== 'abs' && m !== 'forearm' && ((legD && !legM) || (upD && legM))) return;
        if (n >= 2 || d.items.some(function (it) { return EX[it.ex].pat === pat; })) return;
        var t = {}; d.items.forEach(function (it) { t[it.ex] = 1; });
        var e = pick(pat, p, week, t); if (!e) return;
        var it = FE.item(e, 3, p); it.prio = 1.5; d.items.splice(Math.min(2, d.items.length), 0, it); week[e.id] = 1; n++;
      });
    });
    days.forEach(function (d) { trim(d.items, p.time); d.items.forEach(function (i) { delete i.prio; }); });
    return { name: sp[0], days: days, created: HD.day() };
  };
  FE.shorten = function (items, max) {
    var it = items.map(function (x, i) { var e = EX[x.ex]; return Object.assign({}, x, { prio: e && e.comp ? 1 : 2 + i / 10 }); });
    return trim(it, max).map(function (x) { delete x.prio; return x; });
  };
  FE.alts = function (id, p, inUse) {
    var e = EX[id];
    return FD.EXL.filter(function (x) { return x.id !== id && !x.off && (x.pat === e.pat || x.m === e.m) && (inUse || []).indexOf(x.id) < 0; }).map(function (x) {
      return { e: x, s: (FE.ok(x, p) ? 0 : 20) + (x.pat === e.pat ? 0 : 5) + (x.comp === e.comp ? 0 : 2) };
    }).sort(function (a, b) { return a.s - b.s; }).map(function (x) { return x.e; });
  };
  /* Einheit aus den am besten erholten Muskeln */
  FE.fresh = function (p) {
    var r = FE.recovery(), today = {}, items = [], order = ['chest', 'lats', 'quads', 'hams', 'upback', 'sdelt', 'glutes', 'triceps', 'biceps', 'calves', 'abs'];
    order.map(function (m, i) { return { m: m, s: (r[m] >= 0.95 ? 0 : 1 - r[m]) * 100 + i }; }).sort(function (a, b) { return a.s - b.s; }).slice(0, 6).forEach(function (x) {
      var pat = { chest: 'hpush', quads: 'squat', hams: 'hinge' }[x.m] || FOC[x.m], e = pick(pat, p, {}, today); if (!e) return; today[e.id] = 1; items.push(FE.item(e, 3, p));
    });
    return FE.shorten(items, p.time);
  };
  FE.volume = function (days) {
    var v = {}; Object.keys(FD.M).forEach(function (m) { v[m] = 0; });
    days.forEach(function (d) { d.items.forEach(function (it) { var e = EX[it.ex]; if (!e) return; v[e.m] += it.sets; e.s.forEach(function (m) { v[m] += it.sets * 0.5; }); }); });
    return v;
  };
  FE.doneVolume = function (from, to) {
    return FE.volume(FE.workouts().filter(function (x) { return x.date >= from && x.date <= to; }).map(function (x) {
      return { items: (x.items || []).map(function (i) { return { ex: i.ex, sets: i.sets.filter(function (s) { return s.ok && s.t !== 'w'; }).length }; }) };
    }));
  };

  /* ================= Kalender ================= */
  FE.workouts = function () { return memo('wo', function () { return HD.all('workouts').sort(function (a, b) { return (a.start || 0) - (b.start || 0); }); }); };
  FE.onDay = function (d) { return FE.workouts().filter(function (x) { return x.date === d; }); };
  FE.info = function (d) {
    d = d || HD.day(); var pl = FE.plan(); if (!pl) return { state: 'none' };
    var mo = HD.monday(d), wk = FE.workouts().filter(function (x) { return !x.cardio && x.date >= mo && x.date <= HD.addDays(mo, 6); });
    var did = function (id) { return wk.some(function (x) { return x.dayId === id; }); };
    var t = pl.days.filter(function (x) { return x.wd === HD.wd(d); })[0], here = wk.filter(function (x) { return x.date === d; })[0];
    if (here) return { state: 'done', workout: here, day: t };
    if (t && !did(t.id)) return { state: 'today', day: t };
    var miss = pl.days.filter(function (x) { return x.wd < HD.wd(d) && !did(x.id) && HD.addDays(mo, x.wd) >= pl.created; })[0];
    var next = null;
    for (var i = 1; i < 8 && !next; i++) { var q = HD.addDays(d, i), n = pl.days.filter(function (x) { return x.wd === HD.wd(q); })[0]; if (n && !(i < 7 - HD.wd(d) && did(n.id))) next = { day: n, date: q }; }
    return { state: miss ? 'missed' : 'rest', day: miss, next: next };
  };
  FE.weekDone = function (d) { var mo = HD.monday(d || HD.day()); return FE.workouts().filter(function (x) { return !x.cardio && x.date >= mo && x.date <= HD.addDays(mo, 6); }).length; };
  FE.weekStreak = function () {
    var pl = FE.plan(); if (!pl) return 0;
    var g = pl.days.length, m = HD.monday(HD.day()), n = FE.weekDone(m) >= g ? 1 : 0;
    for (var i = 1; i < 300; i++) { if (FE.weekDone(HD.addDays(m, -7 * i)) >= g) n++; else break; }
    return n;
  };
  FE.dueOrDone = function (d) {
    if (FE.onDay(d).length) return true;
    var pl = FE.plan(); return !!pl && d >= pl.created && pl.days.some(function (x) { return x.wd === HD.wd(d); });
  };

  /* ================= Verlauf & Steigerung ================= */
  FE.hist = function (id) {
    var h = memo('hist', function () {
      var o = {};
      FE.workouts().forEach(function (x) {
        (x.items || []).forEach(function (i) {
          var s = i.sets.filter(function (s) { return s.ok && s.t !== 'w' && s.r > 0; });
          if (s.length) (o[i.ex] = o[i.ex] || []).push({ date: x.date, sets: s, wid: x.id, deload: s.every(function (y) { return y.t === 'l'; }), note: i.note });
        });
      });
      return o;
    });
    return h[id] || [];
  };
  FE.score = function (e, s) {                       /* geschätztes 1-Wdh-Maximum (Epley); ohne Gewicht zählen Wiederholungen */
    if (!e.inc) return s.r;
    var kg = (s.kg || 0) + (e.eq.indexOf('bar') > -1 ? FE.weight() : 0);
    return kg * (1 + Math.min(s.r, 20) / 30);
  };
  FE.best = function (e, sets) { return sets.reduce(function (m, s) { return s.t === 'd' ? m : Math.max(m, FE.score(e, s)); }, 0); };
  function round(kg, st) { return Math.max(0, Math.round(Math.round(kg / st) * st * 100) / 100); }
  FE.step = function (e) { return e.inc || 2.5; };

  FE.stalled = function (id) {
    var e = EX[id], h = FE.hist(id).filter(function (x) { return !x.deload; }); if (h.length < 4) return false;
    var s = h.slice(-4).map(function (x) { return FE.best(e, x.sets); });
    return Math.max(s[1], s[2], s[3]) <= s[0] * 1.002;
  };
  FE.isDeload = function (d) { var p = FE.plan(); return !!p && !!p.deload && HD.monday(d || HD.day()) === p.deload; };
  FE.deloadDue = function () {
    var p = FE.plan(), pr = FE.prof(); if (!p || !pr || FE.isDeload()) return null;
    var since = p.lastDeload && p.lastDeload > p.created ? p.lastDeload : p.created;
    var weeks = {}; FE.workouts().forEach(function (x) { if (!x.cardio && x.date >= since) weeks[HD.monday(x.date)] = 1; });
    var n = Object.keys(weeks).length, ids = {}; p.days.forEach(function (d) { d.items.forEach(function (i) { ids[i.ex] = 1; }); });
    var st = Object.keys(ids).filter(FE.stalled);
    if (n >= 4 && st.length >= 3) return st.length + ' Übungen stocken gleichzeitig';
    if (n >= [10, 8, 6][pr.level]) return n + ' Trainingswochen ohne Pause';
    return null;
  };

  /* Empfehlung für die nächste Einheit einer Übung – pro Satz */
  FE.next = function (item, deload) {
    var e = EX[item.ex], h = FE.hist(item.ex).filter(function (x) { return !x.deload; }), st = FE.step(e), u = e.sec ? 'Sekunden' : 'Wiederholungen';
    var last = h[h.length - 1], out = { sets: [], last: last };
    var bk = FE.block ? FE.block() : null, rirT = 'mit noch etwa ' + (bk ? bk.rir : 2) + ' in Reserve';
    if (!last) {
      out.dir = 'new'; out.title = 'Finde dein Startgewicht';
      out.text = (e.inc ? 'Taste dich heran: Wähle ein Gewicht, mit dem du ' + item.lo + '–' + item.hi + ' saubere Wiederholungen schaffst, ' : 'Mach ' + item.lo + '–' + item.hi + ' saubere ' + u + ', ') + rirT + '.';
      for (var a = 0; a < item.sets; a++) out.sets.push({ kg: e.eq.indexOf('bar') > -1 && e.inc ? 0 : null, r: item.lo, dir: 'new' });
      return out;
    }
    var W = last.sets.filter(function (s) { return s.t !== 'd'; }); if (!W.length) W = last.sets;
    var top = Math.max.apply(null, W.map(function (s) { return s.kg || 0; })), all = W.filter(function (s) { return (s.kg || 0) === top; });
    var load = top + (e.eq.indexOf('bar') > -1 ? FE.weight() : 0), hi = item.hi;
    if (e.inc && !e.comp && load && e.inc / load > 0.12) hi += 3;                     /* großer Sprung → erst mehr Wiederholungen */
    var enough = W.length >= Math.min(item.sets, 2), gap = HD.diff(last.date, HD.day());
    var full = enough && all.length === W.length && W.every(function (s) { return s.r >= hi; });
    var easy = enough && W.every(function (s) { return s.r >= item.lo && s.rir != null && s.rir >= 4; });
    var heavy = top > 0 && W[0].r < item.lo - 1;
    var kg = top, dir, i, s;
    if (deload) {
      dir = 'deload'; kg = round(top * 0.9, st); out.title = 'Leichte Woche'; out.text = 'Etwa 10 % weniger Gewicht, weniger Sätze, 4 in Reserve. Nur saubere Technik.';
    } else if (gap > 21) {
      dir = 'down'; kg = round(top * 0.9, st); out.title = 'Sanfter Wiedereinstieg'; out.text = 'Letztes Mal ist ' + gap + ' Tage her. Starte ' + (e.inc ? 'etwa 10 % leichter' : 'entspannt') + ' – die Kraft kommt schnell zurück.';
    } else if ((full || easy) && e.inc) {
      dir = 'kg'; kg = round(top + st, st); if (kg <= top) kg = top + st;
      out.title = 'Erhöhe das Gewicht'; out.text = (full ? 'Du hast überall ' + hi + '+ geschafft. ' : 'Du hattest überall noch mindestens 4 in Reserve. ') + 'Nimm heute ' + HD.nf(kg, 2) + ' kg und starte wieder ab ' + item.lo + ' ' + u + '.';
    } else if (full) {
      dir = 'reps'; out.title = 'Mach es schwerer'; out.text = 'Oberes Ziel erreicht. Lass 3 Sekunden ab oder tausche auf eine schwerere Variante.';
    } else if (heavy) {
      dir = 'down'; kg = round(top * 0.925, st); if (kg >= top) kg = Math.max(0, top - st);
      out.title = 'Geh etwas runter'; out.text = 'Letztes Mal kamst du nicht auf ' + item.lo + '. Mit ' + HD.nf(kg, 2) + ' kg triffst du den Zielbereich sauber.';
    } else {
      dir = 'reps'; out.title = 'Erhöhe deine ' + u; out.text = (top ? 'Bleib bei ' + HD.nf(top, 2) + ' kg' : 'Gleiche Übung') + ' und versuche, das letzte Mal pro Satz um mindestens ' + (e.sec ? '5 Sekunden' : 'eine Wiederholung') + ' zu schlagen.';
    }
    var n = deload ? Math.max(1, Math.round(item.sets * 0.6)) : item.sets, best = FE.best(e, W);
    for (i = 0; i < n; i++) {
      s = W[Math.min(i, W.length - 1)];
      var r;
      if (dir === 'kg') { r = Math.floor((best / (kg + load - top) - 1) * 30) - i; r = clamp(r, item.lo, Math.max(item.lo, item.hi - 1)); }
      else if (dir === 'down' || dir === 'deload') r = clamp(s.r, item.lo, item.hi);
      else r = full ? s.r + 1 : s.r >= hi ? s.r : s.r + (e.sec ? 5 : 1);
      if (dir === 'reps' && i >= W.length) r = s.r;
      out.sets.push({ kg: e.inc ? (dir === 'reps' ? (s.kg || 0) : kg) : null, r: r, dir: dir === 'reps' && !full && s.r >= hi ? 'hold' : dir });
    }
    out.dir = dir; out.stalled = FE.stalled(item.ex);
    return out;
  };
  /* Anpassung innerhalb der Einheit */
  FE.adapt = function (item, s) {
    var e = EX[item.ex], st = FE.step(e); if (!e.inc || !s.kg || s.t !== 'n') return null;
    if (s.r < item.lo - 1) { var d = round(s.kg * 0.925, st); if (d >= s.kg) d = Math.max(0, s.kg - st); return { kg: d, text: 'Zu schwer für ' + item.lo + '+ – nächster Satz ' + HD.nf(d, 2) + ' kg' }; }
    if (s.rir >= 4 && s.r >= item.hi) return { kg: round(s.kg + st, st), text: 'Das war leicht – nächster Satz ' + HD.nf(round(s.kg + st, st), 2) + ' kg' };
    return null;
  };
  FE.warmups = function (e, kg) {
    if (!e.inc || !e.comp || !(kg >= 20)) return [];
    var st = FE.step(e), l = kg >= 60 ? [[0.45, 8], [0.65, 5], [0.85, 2]] : [[0.5, 8], [0.75, 4]];
    return l.map(function (x) { var k = round(kg * x[0], st); if (e.eq.indexOf('bb') > -1) k = Math.max(20, k); return { t: 'w', kg: k, r: x[1] }; })
      .filter(function (x, i, a) { return x.kg < kg && (!i || x.kg > a[i - 1].kg); });
  };
  FE.plates = function (kg, bar) {
    var r = (kg - bar) / 2, o = []; if (r < 0) return null;
    [25, 20, 15, 10, 5, 2.5, 1.25].forEach(function (p) { while (r >= p - 0.001) { o.push(p); r -= p; } });
    return { list: o, rest: Math.round(r * 200) / 100 };
  };
  FE.records = function (wo) {
    var out = [];
    (wo.items || []).forEach(function (i) {
      var e = EX[i.ex]; if (!e) return;
      var now = FE.best(e, i.sets.filter(function (s) { return s.ok && s.t !== 'w' && s.t !== 'l'; }));
      var prev = FE.hist(i.ex).filter(function (h) { return h.wid !== wo.id && h.date <= wo.date; }).reduce(function (m, h) { return Math.max(m, FE.best(e, h.sets)); }, 0);
      if (now && prev && now > prev * 1.001) out.push({ e: e, now: now, prev: prev });
    });
    return out;
  };
  FE.tonnage = function (wo) { return sum(wo.items || [], function (i) { return sum(i.sets, function (s) { return s.ok && s.t !== 'w' ? (s.kg || 0) * s.r : 0; }); }); };
  FE.strength = function (days) {                       /* mittlere Veränderung über alle Übungen in % */
    var from = HD.addDays(HD.day(), -days), a = [];
    Object.keys(EX).forEach(function (id) {
      var h = FE.hist(id).filter(function (x) { return x.date >= from && !x.deload; });
      if (h.length < 3) return; var s = FE.best(EX[id], h[0].sets), n = FE.best(EX[id], h[h.length - 1].sets); if (s > 0) a.push((n / s - 1) * 100);
    });
    return a.length ? sum(a, function (x) { return x; }) / a.length : null;
  };

  /* ================= Gewicht & Ernährung ================= */
  FE.trend = function () {
    return memo('trend', function () {
      var a = HD.all('weights').filter(function (x) { return x.kg > 0; }).sort(function (x, y) { return x.id < y.id ? -1 : 1; }), o = [], t = null;
      a.forEach(function (x, i) {
        if (i) {
          var pr = a[i - 1], n = Math.min(400, HD.diff(pr.id, x.id));
          for (var k = 1; k <= n; k++) { var v = pr.kg + (x.kg - pr.kg) * k / n; t += (v - t) * 0.18; o.push({ d: HD.addDays(pr.id, k), raw: k === n ? x.kg : null, t: t }); }
        } else { t = x.kg; o.push({ d: x.id, raw: x.kg, t: t }); }
      });
      return o;
    });
  };
  FE.trendAt = function (d) { var t = FE.trend(), r = null; for (var i = 0; i < t.length && t[i].d <= d; i++) r = t[i].t; return r; };
  FE.weekly = function () {                             /* kg pro Woche aus den letzten 21 Tagen */
    var from = HD.addDays(HD.day(), -21), a = HD.all('weights').filter(function (x) { return x.id >= from; }).map(function (x) { return [HD.diff(from, x.id), x.kg]; });
    if (a.length < 4) return null;
    var mx = sum(a, function (p) { return p[0]; }) / a.length, my = sum(a, function (p) { return p[1]; }) / a.length;
    var span = Math.max.apply(null, a.map(function (p) { return p[0]; })) - Math.min.apply(null, a.map(function (p) { return p[0]; })); if (span < 10) return null;
    return 7 * sum(a, function (p) { return (p[0] - mx) * (p[1] - my); }) / sum(a, function (p) { return (p[0] - mx) * (p[0] - mx); });
  };
  FE.formula = function (p) {
    var kg = FE.weight(), b = 10 * kg + 6.25 * p.cm - 5 * FE.age(p) + (p.sex === 'm' ? 5 : p.sex === 'w' ? -161 : -78);
    return { bmr: b, tdee: b * ([1.3, 1.42, 1.55, 1.7][p.act] + p.days.length * 0.025) };
  };
  FE.guard = function (p) {
    var kg = FE.weight(), bmi = kg / Math.pow(p.cm / 100, 2);
    if (FE.age(p) < 18) return 'Unter 18 rechnet die App bewusst ohne Kaloriendefizit – dein Körper wächst noch. Wenn du abnehmen möchtest, besprich das mit einer Ärztin oder einem Arzt.';
    if (bmi < 18.5) return 'Dein Gewicht liegt schon im niedrigen Bereich. Die App plant deshalb kein Defizit.';
    return null;
  };
  FE.rate = function (p) { var r = p.goal === 'cut' ? -Math.abs(p.rate || 0.5) : p.goal === 'gain' ? Math.abs(p.rate || 0.25) : 0; if (r < 0 && FE.guard(p)) r = 0; return r; };
  /* Empfehlung des Coachs, aus Verbrauch, Ziel und Gewicht */
  FE.floor = function (p) { return Math.max(p.sex === 'm' ? 1500 : 1300, FE.formula(p).bmr); };
  FE.suggest = function (verbrauch) {
    var p = FE.prof(); if (!p) return null;
    var kg = FE.weight(), tdee = verbrauch || p.tdee || FE.formula(p).tdee, r = FE.rate(p), k = tdee + r / 100 * kg * 7700 / 7, floor = FE.floor(p), low = k < floor; if (low) k = floor;
    var ref = Math.min(kg, 27 * Math.pow(p.cm / 100, 2)), pr = Math.round(ref * (r < 0 ? 2.1 : 1.8) / 5) * 5; k = Math.round(k / 10) * 10;
    var fat = Math.round(Math.max(ref * 0.7, k * 0.27 / 9)), c = Math.max(0, Math.round((k - pr * 4 - fat * 9) / 4));
    return { kcal: k, p: pr, c: c, f: fat, tdee: Math.round(tdee), floor: low };
  };
  /* Ziele, mit denen ich nicht rechne, weil sie zu niedrig sind */
  FE.goalBad = function (p, k) { return k < (p.sex === 'm' ? 1500 : 1300) || (!!FE.guard(p) && k < (p.tdee || FE.formula(p).tdee) * 0.95); };
  /* Es gilt das Ziel aus Yazio (dort änderst du es oder der Coach trägt es ein), ohne Yazio das eigene, sonst die Empfehlung */
  FE.target = function () {
    var p = FE.prof(); if (!p) return null; var s = memo('target', function () { return FE.suggest(); }), y = p.src === 'yazio' && HD.link && HD.link.goal ? HD.link.goal() : null, z = y || p.own || (p.manual ? { kcal: p.manual } : null);
    if (!z || !(z.kcal > 0) || FE.goalBad(p, z.kcal)) return Object.assign({ von: 'coach', zuTief: z && z.kcal > 0 ? z.kcal : 0 }, s);
    if (!(z.p > 0 && z.f > 0)) z = FE.goalWith(Object.assign({}, s), 'kcal', z.kcal);
    return { kcal: z.kcal, p: Math.round(z.p), c: Math.round(z.c || 0), f: Math.round(z.f), tdee: s.tdee, floor: false, von: y ? 'yazio' : 'eigen' };
  };
  /* Was an diesem Tag gegessen werden darf: Ziel plus Bewegung, wenn Yazio sie anrechnet */
  FE.dayGoal = function (d) { var t = FE.target(), p = FE.prof(), y = t && p.src === 'yazio' && HD.link.ziel ? HD.link.ziel(d) : null, b = y && y.plus > 0 ? y.plus : 0; return t && Object.assign({}, t, { kcal: t.kcal + b, plus: b }); };
  /* Einen Wert ändern: Protein und Fett bleiben, die Kohlenhydrate gleichen aus */
  FE.goalWith = function (g, was, n) {
    var o = { kcal: g.kcal, p: g.p, c: g.c, f: g.f }, d = was === 'kcal' ? (n - g.kcal) / 4 : was === 'p' ? g.p - n : was === 'f' ? (g.f - n) * 9 / 4 : 0; o[was] = Math.round(n);
    if (was === 'c') o.kcal = Math.round(g.kcal + (n - g.c) * 4); else o.c = Math.round(g.c + d); if (o.c < 0) { o.f = Math.max(0, Math.round(o.f + o.c * 4 / 9)); o.c = 0; } return o;
  };
  /* Auswertung der letzten sieben Tage; halb eingetragene Tage zählen nicht mit */
  FE.foodReport = function () {
    var p = FE.prof(), t = FE.target(); if (!p || !t) return null; var td = HD.day(), L = HD.link, o = { days: [], half: 0, hit: 0, l: [] }, we = [], wt = [], i, nf = HD.nf;
    var mean = function (a) { return a.length ? sum(a, function (x) { return x; }) / a.length : 0; }, add = function (e, h, x, a) { o.l.push({ e: e, h: h, x: x, a: a }); };
    for (i = 1; i <= 21; i++) {
      var d = HD.addDays(td, -i), x = FE.intake(d), y = p.src === 'yazio' ? L.ziel(d) : null, z = y && !FE.goalBad(p, y.kcal) ? { kcal: y.kcal + y.plus, p: y.p, c: y.c, f: y.f } : t; if (!x.any || !(x.kcal > 0)) continue;
      if (x.kcal < z.kcal * 0.45) { if (i <= 7) o.half++; continue; } (HD.wd(d) > 4 ? we : wt).push(x.kcal); if (i > 7) continue;
      o.days.push({ d: d, x: x, z: z }); if (Math.abs(x.kcal - z.kcal) <= z.kcal * 0.1) o.hit++;
    }
    var n = o.n = o.days.length, av = function (q, k) { return mean(o.days.map(function (e) { return e[q][k] || 0; })); };
    if (n < 3) { o.state = 'wenig'; o.title = 'Noch zu wenig Tage'; o.text = n + ' von 7 Tagen ' + (n === 1 ? 'ist' : 'sind') + ' vollständig eingetragen' + (o.half ? ', ' + o.half + (o.half === 1 ? ' weiterer' : ' weitere') + ' nur teilweise' : '') + '. Ab drei Tagen sage ich dir, ob du auf Kurs bist.'; return o; }
    o.k = Math.round(av('x', 'kcal')); o.zk = Math.round(av('z', 'kcal')); o.p = Math.round(av('x', 'p')); o.zp = Math.round(av('z', 'p')); o.c = Math.round(av('x', 'c')); o.f = Math.round(av('x', 'f')); o.zf = Math.round(av('z', 'f'));
    var df = o.k - o.zk, off = Math.abs(df) > o.zk * 0.07, pl = o.p < o.zp * 0.9, g = !!FE.guard(p), ck = FE.checkin(), kg = ck.weekly !== null ? ' Dein Gewicht verändert sich um ' + (ck.weekly > 0 ? '+' : '') + nf(ck.weekly, 2) + ' kg pro Woche, geplant sind ' + (ck.goal > 0 ? '+' : '') + nf(ck.goal, 2) + '.' : '';
    if (off && !(df > 0 && g)) add(df < 0 ? '📉' : '📈', nf(Math.abs(df)) + ' kcal ' + (df < 0 ? 'unter' : 'über') + ' deinem Ziel', 'Im Schnitt ' + nf(o.k) + ' statt ' + nf(o.zk) + ' kcal. ' + (df < 0 ? 'Eine zusätzliche Kleinigkeit am Tag reicht oft schon.' : 'Schau zuerst auf Getränke, Snacks und Öl beim Kochen.'));
    else add('🎯', 'Kalorien passen', 'Im Schnitt ' + nf(o.k) + ' kcal, Ziel ' + nf(o.zk) + '. ' + o.hit + ' von ' + n + ' Tagen lagen im Zielbereich.');
    add('🥩', pl ? 'Zu wenig Protein' : 'Protein passt', 'Im Schnitt ' + o.p + ' g, Ziel ' + o.zp + ' g.' + (pl ? ' Es fehlen etwa ' + (o.zp - o.p) + ' g am Tag.' : ''));
    if (o.f < FE.weight() * 0.5 && o.f < o.zf * 0.8) add('🥑', 'Wenig Fett', 'Im Schnitt ' + o.f + ' g, Ziel ' + o.zf + ' g. Nüsse, Ei, Öl oder fetter Fisch helfen.');
    if (we.length >= 2 && wt.length >= 4 && !g) { var w = Math.round(mean(we) - mean(wt)); if (w > o.zk * 0.15) add('🗓️', 'Am Wochenende mehr', 'Samstag und Sonntag isst du im Schnitt ' + nf(w) + ' kcal mehr als unter der Woche.'); }
    if (kg) add('⚖️', ck.verdict === 'track' ? 'Gewicht auf Kurs' : 'Gewicht nicht ganz im Plan', kg.trim());
    var ok = !off && !pl && (!ck.verdict || ck.verdict === 'track'); o.state = ok ? 'gut' : 'offen'; o.title = ok ? 'Du bist auf Kurs' : 'Noch nicht ganz auf Kurs';
    o.text = ok ? 'Kalorien und Protein passen' + (ck.verdict ? ', dein Gewicht auch' : '') + '. Am Ziel würde ich nichts ändern.' : !off && !pl ? 'Du isst nach Plan, aber das Gewicht reagiert anders als gedacht. Dann stimmt das Ziel noch nicht, lass es neu berechnen.' : off && ck.verdict === 'track' ? 'Dein Gewicht läuft trotzdem wie geplant. Dann passt eher das Ziel nicht ganz, lass es neu berechnen.' : 'Triff zuerst dein aktuelles Ziel, bevor wir es verändern.';
    var gc = p.src === 'yazio' && L.goalChange && L.goalChange(); if (gc && gc.d > o.days[o.days.length - 1].d) o.text += ' Dein neues Ziel gilt seit dem ' + HD.short(gc.d) + ', die Tage davor messe ich am alten.'; return o;
  };
  FE.foods = function (d) { return HD.all('foods').filter(function (x) { return x.date === d; }); };
  FE.intake = function (d) {
    var p = FE.prof(), y = HD.get('health', d), own = FE.foods(d), o = { kcal: 0, p: 0, c: 0, f: 0, src: 'own', any: own.length > 0 };
    if (y && (!own.length || (p && p.src === 'yazio'))) return { kcal: y.kcal, p: y.p, c: y.c, f: y.f, src: 'yazio', any: true };
    own.forEach(function (x) { o.kcal += x.k; o.p += x.p; o.c += x.c; o.f += x.f; });
    ['kcal', 'p', 'c', 'f'].forEach(function (k) { o[k] = Math.round(o[k]); });
    return o;
  };
  FE.steps = function (d) { var s = HD.get('steps', d); return s ? s.n : 0; };
  FE.stepGoal = function () { var p = FE.prof(); return p && p.steps || 8000; };
  FE.auto = function (kind, d) {
    if (kind === 'workout') return FE.onDay(d).length ? 1 : 0;
    if (kind === 'steps') return FE.steps(d) >= FE.stepGoal() ? 1 : 0;
    if (kind === 'water') return FE.water(d) >= FE.waterGoal() ? 1 : 0;
    if (kind === 'fast') return HD.all('fasts').some(function (f) { return f.day === d && (f.e - f.s) / 36e5 >= f.goal; }) ? 1 : 0;
    if (kind === 'weigh') return HD.get('weights', d) ? 1 : 0;
    var t = FE.dayGoal(d), i = FE.intake(d); if (!t || !i.any) return 0;
    if (kind === 'protein') return i.p >= t.p * 0.95 ? 1 : 0;
    if (kind === 'kcal') return Math.abs(i.kcal - t.kcal) <= t.kcal * 0.1 ? 1 : 0;
    return 0;
  };
  /* Wöchentlicher Check-in: echter Verbrauch aus Zufuhr und Gewichtstrend */
  FE.checkin = function () {
    var p = FE.prof(), kg = FE.weight(), wk = FE.weekly(), days = [], i;
    for (i = 1; i <= 21; i++) { var x = FE.intake(HD.addDays(HD.day(), -i)); if (x.any && x.kcal >= 800) days.push(x.kcal); }
    var o = { logged: days.length, weekly: wk, goal: FE.rate(p) * kg / 100, old: FE.target() };
    if (wk === null) { o.need = 'Wiege dich an mindestens 4 Tagen über gut zwei Wochen verteilt.'; return o; }
    var diff = wk - o.goal, tol = Math.max(0.12, kg * 0.002);
    o.verdict = Math.abs(diff) <= tol ? 'track' : diff > 0 ? 'above' : 'below';
    if (days.length < 10) { o.need = 'Für eine Kalorien-Anpassung brauche ich mindestens 10 geloggte Tage in 3 Wochen (aktuell ' + days.length + ').'; return o; }
    var base = p.tdee || FE.formula(p).tdee, est = sum(days, function (x) { return x; }) / days.length - wk / 7 * 7700, f = FE.formula(p).tdee;
    o.avg = Math.round(sum(days, function (x) { return x; }) / days.length);
    o.tdee = Math.round(clamp(base + clamp((est - base) * 0.6, -250, 250), f * 0.7, f * 1.35));
    return o;
  };
  FE.checkinDue = function () {
    var p = FE.prof(); if (!p) return false;
    var l = HD.all('checkins').map(function (x) { return x.id; }).sort().pop() || p.start; return HD.diff(l, HD.day()) >= 7;
  };
  FE.recomp = function () {
    var s = FE.strength(42), wk = FE.weekly(), kg = FE.weight(); if (s === null || wk === null) return null;
    var m = HD.all('measures').filter(function (x) { return x.waist; }).sort(function (a, b) { return a.id < b.id ? -1 : 1; }), wa = m.length > 1 ? m[m.length - 1].waist - m[0].waist : null;
    return { s: s, wk: wk, waist: wa, yes: s >= 2 && Math.abs(wk) <= kg * 0.0025 && (wa === null || wa <= 0) };
  };
  /* Tagesvorschlag, skaliert auf dein Ziel */
  FE.food = function (n) { return FD.FOODS.filter(function (f) { return f.n === n; })[0]; };
  FE.mealSum = function (items) { var o = { k: 0, p: 0, c: 0, f: 0 }; items.forEach(function (i) { var x = FE.food(i.n); ['k', 'p', 'c', 'f'].forEach(function (z) { o[z] += x[z] * i.g / 100; }); }); return o; };
  FE.dayMeals = function (seed) {
    var p = FE.prof(), t = FE.target(), diet = p.diet || 0, r = function (type, n) {
      var l = FD.MEALS.filter(function (m) { return m.t === type && m.diet >= diet; }); return l[(seed + n) % l.length];
    };
    var pickd = [r('b', 0), r('m', 0), r('m', 1), r('s', 0)], share = [0.25, 0.32, 0.31, 0.12];
    return pickd.map(function (m, i) {
      var s = FE.mealSum(m.items), k = clamp(t.kcal * share[i] / s.k, 0.5, 2.2);
      var it = m.items.map(function (x) { return { n: x.n, g: Math.max(5, Math.round(x.g * k / 5) * 5) }; });
      return { slot: i, n: m.n, how: m.how, items: it, s: FE.mealSum(it) };
    });
  };
})(window);
