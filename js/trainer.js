/* Trainer, Teil 3: Form des Tages, Tages-Briefing, Wochenaufgaben, Kraftziele mit Prognose, Muskelbalance, Stufe und bessere Antworten. Alles aus deinen eigenen Daten, feste Regeln. */
(function () {
  'use strict';
  var EX = FD.EX, T = HD.trainer = {}, nf = HD.nf, esc = HD.esc, z = HD.z;
  function avg(a) { return a.length ? a.reduce(function (s, x) { return s + x; }, 0) / a.length : null; }
  function kg(n) { return k2(n) + ' kg'; }
  function pl(n, a, b) { return n + ' ' + (n === 1 ? a : b); }
  function okSets(i) { return i.sets.filter(function (s) { return s.ok && s.t !== 'w'; }); }
  function setsIn(a, b) { return FE.workouts().filter(function (w) { return !w.cardio && w.date >= a && w.date <= b; }).reduce(function (s, w) { return s + (w.items || []).reduce(function (q, i) { return q + okSets(i).length; }, 0); }, 0); }

  /* ================= Form des Tages: 0–100, nur aus vorhandenen Daten ================= */
  T.form = function () {
    var d = HD.day(), f = HD.get('form', d), i = FE.info(), l = [], ws = FE.workouts().filter(function (w) { return !w.cardio; }); if (!FE.prof() || !FE.plan()) return null;
    if (f) l.push({ n: 'Dein Gefühl', v: Math.round((f.sleep + f.sore + f.energy) / 9 * 100), g: 5, t: 'Schlaf ' + ['schlecht', 'mäßig', 'gut', 'sehr gut'][f.sleep] + ', Energie ' + ['leer', 'mäßig', 'gut', 'top'][f.energy] });
    if (ws.length) {
      var r = FE.recovery(), ms = {}; if (i.day && i.state !== 'done') i.day.items.forEach(function (x) { if (EX[x.ex]) ms[EX[x.ex].m] = 1; }); ms = Object.keys(ms); if (!ms.length) ms = Object.keys(FD.M);
      var v = Math.round(avg(ms.map(function (m) { return Math.min(1, r[m]); })) * 100), low = ms.filter(function (m) { return r[m] < 0.7; }).sort(function (a, b) { return r[a] - r[b]; });
      l.push({ n: 'Erholung', v: v, g: 3, t: low.length ? low.slice(0, 2).map(function (m) { return FD.M[m]; }).join(' und ') + (low.length > 1 ? ' brauchen' : ' braucht') + ' noch etwas' : 'Muskeln sind erholt' });
      var a = setsIn(HD.addDays(d, -7), HD.addDays(d, -1)), c = setsIn(HD.addDays(d, -35), HD.addDays(d, -8)) / 4;
      if (c >= 10) { var q = a / c; l.push({ n: 'Belastung', v: q > 1.5 ? 45 : q > 1.25 ? 70 : 95, g: 2, t: q > 1.25 ? Math.round((q - 1) * 100) + ' % mehr Sätze als sonst' : q < 0.6 ? 'Ruhige Woche hinter dir' : 'Im üblichen Rahmen' }); }
    }
    var y = FE.intake(HD.addDays(d, -1)), t = FE.target(); if (y.any && t) { var pr = Math.min(1, y.p / t.p), kc = Math.min(1, y.kcal / t.kcal); l.push({ n: 'Essen gestern', v: Math.round((pr * 0.6 + kc * 0.4) * 100), g: 2, t: y.p + ' g Protein, ' + nf(y.kcal) + ' kcal' }); }
    if (!l.length) return { v: null, l: l, f: f }; var g = l.reduce(function (s, x) { return s + x.g; }, 0), v2 = Math.round(l.reduce(function (s, x) { return s + x.v * x.g; }, 0) / g), rd = f ? FE.ready(f) : null;
    if (rd === 'light') v2 = Math.min(v2, 45); else if (rd === 'less') v2 = Math.min(v2, 69);
    return { v: v2, l: l, f: f, k: v2 >= 70 ? 'full' : v2 >= 46 ? 'less' : 'light', t: v2 >= 85 ? 'Topform' : v2 >= 70 ? 'Bereit' : v2 >= 46 ? 'Etwas gebremst' : 'Heute locker' };
  };
  /* Einheit an die Form anpassen */
  T.fit = function (items) { var f = T.form(); if (!f || !f.f || f.k === 'full') return items; if (f.k === 'light') return FE.shorten(items, 30); return items.map(function (i) { return Object.assign({}, i, { sets: EX[i.ex] && !EX[i.ex].comp ? Math.max(1, i.sets - 1) : i.sets }); }); };

  /* ================= Briefing ================= */
  T.lift = function (day) { var b = null; (day ? day.items : []).forEach(function (i) { var n = FE.next(i, FE.isDeload()), e = EX[i.ex]; if (!b && n.last && n.dir === 'kg' && e.comp) b = e.name.replace(/ \(.*/, '') + ' heute mit ' + kg(n.sets[0].kg); }); return b; };
  T.brief = function () {
    var i = FE.info(), f = T.form(), hr = new Date().getHours(), o = [], t = FE.target(), n = FE.intake(HD.day()), h = hr < 4 || hr > 17 ? 'Guten Abend.' : hr < 11 ? 'Guten Morgen.' : 'Hallo.'; if (!f) return null;
    if (i.state === 'today' || i.state === 'missed') { var L = T.lift(i.day); o.push((i.state === 'today' ? 'Heute ist ' + i.day.name + ' dran, etwa ' + FE.mins(i.day.items) + ' Minuten.' : i.day.name + ' ist diese Woche noch offen, heute passt es gut.') + (L ? ' ' + L + '.' : '')); if (f.f && f.k !== 'full') o.push(f.k === 'less' ? 'Du bist nicht ganz frisch: große Übungen wie geplant, bei den kleinen je ein Satz weniger.' : 'Mach heute nur eine kurze, lockere Einheit. Hingehen zählt.'); }
    else if (i.state === 'done') o.push('Training ist erledigt. Jetzt zählen Essen und Schlaf.'); else o.push('Heute ist Ruhetag.' + (i.next ? ' Weiter geht es am ' + HD.WDL[HD.wd(i.next.date)] + ' mit ' + i.next.day.name + '.' : ''));
    if (t && n.any && t.p - n.p > 15 && hr >= 12) o.push('Dir fehlen noch ' + (t.p - n.p) + ' g Protein.'); else if (t && hr < 12) o.push('Dein Tagesziel: ' + nf(FE.dayGoal(HD.day()).kcal || t.kcal) + ' kcal und ' + t.p + ' g Protein.');
    var ms = T.quests().filter(function (q) { return !q.ok; })[0]; if (ms && hr >= 12) o.push('Wochenaufgabe: ' + ms.n + ', ' + ms.v + ' von ' + ms.z + '.');
    return { h: h, l: o };
  };
  T.speak = function () { var b = T.brief(); return b ? b.h + ' ' + b.l.join(' ') : 'Richte zuerst deinen Plan ein.'; };

  /* ================= Wochenaufgaben ================= */
  T.quests = function (mo) {
    var p = FE.plan(), t = FE.target(), pr = FE.prof(); if (!p || !pr) return []; mo = mo || HD.monday(HD.day()); var d = [], i; for (i = 0; i < 7; i++) if (HD.addDays(mo, i) <= HD.day()) d.push(HD.addDays(mo, i));
    var cnt = function (f) { return d.filter(f).length; }, food = 0; for (i = 1; i < 15; i++) if (FE.intake(HD.addDays(HD.day(), -i)).any) food++;
    var o = [{ e: '🏋️', n: 'Alle Einheiten schaffen', v: FE.weekDone(mo), z: p.days.length }];
    o.push(food >= 3 ? { e: '🥩', n: 'Proteinziel an fünf Tagen', v: cnt(function (x) { return FE.intake(x).p >= t.p * 0.95; }), z: 5 } : { e: '💧', n: 'Genug trinken an fünf Tagen', v: cnt(function (x) { return FE.water(x) >= FE.waterGoal(); }), z: 5 });
    var st = HD.all('steps').some(function (s) { return s.id >= HD.addDays(HD.day(), -14); }), wk = HD.diff('2026-01-05', mo) / 7 % 2;
    o.push(st && wk ? { e: '👟', n: 'Schrittziel an vier Tagen', v: cnt(function (x) { return FE.steps(x) >= FE.stepGoal(); }), z: 4 } : { e: '⚖️', n: 'Dreimal wiegen', v: cnt(function (x) { return !!HD.get('weights', x); }), z: 3 });
    o.push({ e: '🔥', n: 'Flamme an sechs Abenden', v: cnt(function (x) { return HD.fire.on(x); }), z: 6 });
    return o.map(function (q) { q.v = Math.min(q.v, q.z); q.ok = q.v >= q.z; return q; });
  };

  /* ================= Stufe: jede Einheit, Bestleistung und Flamme zählt ================= */
  var NAM = ['Starter', 'Dranbleiber', 'Macher', 'Kämpfer', 'Antreiber', 'Kraftpaket', 'Maschine', 'Titan', 'Legende'];
  T.level = function () { var b = FE.badges(), xp = b[0].v * 100 + b[3].v * 25 + HD.fire.total() * 10 + Math.min(b[5].v, 365) * 2, n = 1, need = 200, r = xp; while (r >= need && n < 99) { r -= need; n++; need = 200 + (n - 1) * 100; } return { n: n, xp: xp, r: r, need: need, t: NAM[Math.min(NAM.length - 1, Math.floor((n - 1) / 3))] }; };

  /* ================= Kraftziele ================= */
  function line(id) {                                                    /* Steigerung des geschätzten Maximums pro Woche, lineare Regression über höchstens 12 Wochen */
    var e = EX[id], h = FE.hist(id).filter(function (x) { return !x.deload && x.date >= HD.addDays(HD.day(), -84); }); if (h.length < 4) return null;
    var p = h.map(function (x) { return [HD.diff(h[0].date, x.date), FE.best(e, x.sets)]; }), s = p[p.length - 1][0]; if (s < 14) return null; var mx = avg(p.map(function (q) { return q[0]; })), my = avg(p.map(function (q) { return q[1]; }));
    var b = p.reduce(function (a, q) { return a + (q[0] - mx) * (q[1] - my); }, 0) / p.reduce(function (a, q) { return a + (q[0] - mx) * (q[0] - mx); }, 0); return { w: b * 7, now: Math.max.apply(null, p.slice(-3).map(function (q) { return q[1]; })) };
  }
  T.goal = function (g) {                                                /* g: {ex, kg, r} */
    var e = EX[g.ex], k = (g.kg || 0) + (e.inc && e.eq.indexOf('bar') > -1 ? FE.weight() : 0), z1 = e.inc ? k * (1 + g.r / 30) : g.r, h = FE.hist(g.ex), best = h.reduce(function (m, x) { return Math.max(m, FE.best(e, x.sets)); }, 0), l = line(g.ex);
    var ok = h.some(function (x) { return x.sets.some(function (s) { return (s.kg || 0) >= (g.kg || 0) && s.r >= g.r; }); }), w = l && l.w > 0.02 ? (z1 - l.now) / l.w : null, o = { e: e, p: Math.min(100, best / z1 * 100), ok: ok };
    o.t = ok ? 'Geschafft!' : !h.length ? 'Noch keine Einheit mit dieser Übung' : !l ? 'Für eine Prognose brauche ich vier Einheiten über zwei Wochen' : w === null ? 'Gerade kein Aufwärtstrend, darum keine Prognose' : w <= 1 ? 'In Reichweite, probier es bald' : w > 52 ? 'Mit deinem Tempo dauert es über ein Jahr' : 'Mit deinem Tempo etwa ' + HD.short(HD.addDays(HD.day(), Math.round(w * 7 * 1.25))) + ' (grob geschätzt)'; return o;
  };
  T.goals = function () { return HD.all('ziele').filter(function (g) { return EX[g.ex]; }); };

  /* ================= Balance: Sätze pro Woche im Schnitt der letzten vier Wochen ================= */
  T.balance = function () {
    var from = HD.addDays(HD.monday(HD.day()), -28), first = FE.workouts().filter(function (w) { return !w.cardio; })[0]; if (!first) return null; if (first.date > from) from = HD.monday(first.date); var to = HD.addDays(HD.monday(HD.day()), -1), n = Math.round((HD.diff(from, to) + 1) / 7); if (n < 1) return null;
    var v = FE.doneVolume(from, to), o = {}; Object.keys(v).forEach(function (m) { o[m] = v[m] / n; }); var s = function (a) { return a.reduce(function (x, m) { return x + (o[m] || 0); }, 0); }, l = Object.keys(o).filter(function (m) { return ['fdelt', 'forearm'].indexOf(m) < 0; });
    return { n: n, v: o, low: l.filter(function (m) { return o[m] < 6; }).sort(function (a, b) { return o[a] - o[b]; }), high: l.filter(function (m) { return o[m] > 22; }), push: s(['chest', 'fdelt', 'triceps']), pull: s(['lats', 'upback', 'rdelt', 'biceps']) };
  };

  /* ================= Karten (für Zentrale und Coach) ================= */
  T.ring = function (v, size, txt) { var c = 2 * Math.PI * 42, col = v === null ? '#9db1ab' : v >= 70 ? '#7be39f' : v >= 46 ? '#ffd35c' : '#ff9a6b'; return '<span class="frm" style="width:' + size + 'px;height:' + size + 'px"><svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true"><circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="9"/><circle cx="50" cy="50" r="42" fill="none" stroke="' + col + '" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + (v || 0) / 100 * c + ' ' + c + '" transform="rotate(-90 50 50)"/></svg><b>' + (v === null ? '?' : v) + '</b>' + (txt ? '<i>' + txt + '</i>' : '') + '</span>'; };
  T.card = function (cls, dock) {
    var f = T.form(), b = T.brief(); if (!f) return ''; var head = '<div class="tb1">' + T.ring(f.v, 84, 'Form') + '<div class="tb2"><b>' + (f.v === null ? 'Wie geht es dir?' : f.t) + '</b>' + b.l.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + '</div></div>';
    if (dock) return '<a class="' + cls + ' tbr" href="fit/index.html" style="display:block">' + head + '</a>';
    return '<section class="' + cls + ' tbr">' + head + '<div class="tb3"><button data-a="tcheck">' + (f.f ? 'Check-in ändern' : 'Einchecken') + '</button><button data-a="tform">Warum?</button><button data-a="tsay">Anhören</button></div></section>';
  };
  T.questCard = function (cls) { var q = T.quests(), n = q.filter(function (x) { return x.ok; }).length; return q.length ? '<section class="' + cls + ' qst"><div class="qh"><h3>Diese Woche</h3><span>' + n + ' von ' + q.length + '</span></div>' + q.map(function (x) { var p = '', i; for (i = 0; i < x.z; i++) p += '<i class="' + (i < x.v ? 'on' : '') + '"></i>'; return '<div class="q' + (x.ok ? ' ok' : '') + '"><em>' + (x.ok ? '✅' : x.e) + '</em><span><b>' + x.n + '</b><u>' + p + '</u></span></div>'; }).join('') + '</section>' : ''; };
  T.levelCard = function (cls) { var l = T.level(); return '<section class="' + cls + ' lvl"><span class="lv">' + l.n + '</span><span class="lx"><b>' + l.t + '</b><small>Stufe ' + l.n + ', noch ' + nf(l.need - l.r) + ' Punkte bis Stufe ' + (l.n + 1) + '</small><u><i style="width:' + l.r / l.need * 100 + '%"></i></u></span></section>'; };
  T.goalCard = function (cls) { var g = T.goals(); return '<section class="' + cls + '"><h3>Deine Kraftziele</h3>' + (g.map(function (x) { var r = T.goal(x); return '<button class="kz" data-a="zedit:' + x.id + '"><span><b>' + esc(r.e.name) + '</b><b>' + (x.kg ? kg(x.kg) + ' × ' : '') + x.r + '</b></span><u><i style="width:' + r.p + '%"></i></u><small>' + (r.ok ? '🏆 ' : '') + r.t + '</small></button>'; }).join('') || '<p class="mut">Setz dir ein Ziel, zum Beispiel 100 kg im Bankdrücken. Ich schätze, wann du es schaffst.</p>') + '<button class="b s k mt" data-a="zneu">Ziel hinzufügen</button></section>'; };
  T.balCard = function (cls) {
    var b = T.balance(); if (!b) return ''; var r = b.push && b.pull ? b.pull / b.push : 0, t = b.low.length ? 'Kommt zu kurz: ' + b.low.slice(0, 3).map(function (m) { return FD.M[m] + ' (' + nf(b.v[m], 1) + ')'; }).join(', ') + '. Ab etwa 6 bis 10 Sätzen pro Woche wächst es deutlich besser.' : 'Alle Muskeln bekommen genug Arbeit.', tot = b.push + b.pull;
    return '<section class="' + cls + '"><h3>Muskelbalance</h3><p class="mut">Schnitt aus ' + pl(b.n, 'Woche', 'Wochen') + '</p>' + (tot ? '<div class="pp"><i style="width:' + b.push / tot * 100 + '%"></i></div><div class="ppl"><span>Drücken ' + nf(b.push, 0) + '</span><span>Ziehen ' + nf(b.pull, 0) + '</span></div>' : '') + '<p>' + t + (r && r < 0.75 ? ' Du drückst deutlich mehr, als du ziehst. Mehr Rudern gleicht das aus.' : '') + '</p></section>';
  };
  T.why = function () { var f = T.form(); return (f.l.length ? f.l.map(function (x) { return '<div class="kz"><span><b>' + x.n + '</b><b>' + x.v + '</b></span><u><i style="width:' + x.v + '%"></i></u><small>' + esc(x.t) + '</small></div>'; }).join('') : '<p>Noch keine Daten. Checke kurz ein, dann rechne ich.</p>') + '<p class="mut" style="margin-top:12px">Eine grobe Schätzung aus deinen Daten, keine medizinische Messung. Dein Gefühl geht vor.</p>'; };

  /* ================= Antworten: ergänzt die festen Regeln im Coach ================= */
  var STOP = /^(der|die|das|und|oder|ich|du|mir|mich|ist|sind|ein|eine|einen|wie|was|wann|warum|wieso|soll|sollte|kann|darf|muss|beim|bei|vom|von|mit|für|auf|auch|noch|nicht|mehr|viel|gut|besser|machen|mache|heute|mein|meine|meinen|training|trainieren|coach|bitte|mal|denn|eigentlich|wirklich)$/;
  function stem(w) { return w.replace(/(ungen|ung|en|er|es|e|n|s)$/, ''); }
  T.ex = function (t) {
    var hit = FD.EXL.filter(function (x) { return !x.off; }).map(function (x) { var n = x.name.toLowerCase().replace(/ \(.*/, ''); return { x: x, l: t.indexOf(n) > -1 ? n.length : 0, h: FE.hist(x.id).length }; }).filter(function (x) { return x.l > 4; }).sort(function (a, b) { return b.l - a.l || b.h - a.h; })[0]; if (hit) return hit.x;
    var id = null; t.split(/[\s,.?!]+/).some(function (w) { if (w.length > 6) id = FE.mapEx(w); return id; }); return id ? EX[id] : null;
  };
  function lesson(t) {
    var w = t.split(/[^a-zäöüß]+/).filter(function (x) { return x.length > 3 && !STOP.test(x); }).map(stem), b = null; if (!w.length) return null;
    FD.LESSONS.forEach(function (l) { var h = l[0].toLowerCase(), x = l[1].toLowerCase(), s = 0; w.forEach(function (k) { if (h.indexOf(k) > -1) s += 3; else if (x.indexOf(k) > -1) s++; }); if (s >= Math.max(2, w.length) && (!b || s > b.s)) b = { s: s, l: l }; }); return b && b.l;
  }
  T.eat = function () {                                                  /* was noch passt: aus der Lebensmittelliste, nach Rest-Kalorien und Protein */
    var g = FE.dayGoal(HD.day()), t = FE.target(), n = FE.intake(HD.day()), k = (g.kcal || t.kcal) - n.kcal, p = t.p - n.p; if (k < 80) return 'Dein Tagesziel ist erreicht. Hast du noch Hunger, iss ruhig etwas Gemüse oder Quark, ein Tag darüber macht nichts.';
    var l = [['Magerquark', 250], ['Skyr', 300], ['Hähnchen', 200], ['Thunfisch', 150], ['Eier', 180], ['Hüttenkäse', 200], ['Tofu', 200], ['Linsen', 250]].map(function (a) { var f = FD.FOODS.filter(function (x) { return x.n.toLowerCase().indexOf(a[0].toLowerCase()) > -1; })[0]; return f && { n: f.n, g: a[1], k: f.k * a[1] / 100, p: f.p * a[1] / 100 }; }).filter(function (x) { return x && x.k <= k; }).sort(function (a, b) { return p > 25 ? b.p - a.p : b.p / b.k - a.p / a.k; }).slice(0, 3);
    return 'Dir bleiben ' + nf(k) + ' kcal' + (p > 0 ? ' und ' + p + ' g Protein.' : ', dein Protein ist schon geschafft.') + (l.length ? ' Passt gut:\n' + l.map(function (x) { return '• ' + x.g + ' g ' + x.n + ': ' + nf(x.p) + ' g Protein, ' + nf(x.k) + ' kcal'; }).join('\n') : '');
  };
  T.week = function (n) {
    var mo = HD.addDays(HD.monday(HD.day()), -7 * n), a = FE.report(mo), b = FE.report(HD.addDays(mo, -7)), l = [], c = function (x, y, u, d) { return x === null ? null : nf(x, d) + u + (y ? ' (' + (x >= y ? '+' : '−') + nf(Math.abs(x - y), d) + ' zur Vorwoche)' : ''); };
    l.push('Training: ' + a.n + ' von ' + FE.plan().days.length + ' Einheiten, ' + a.min + ' Minuten'); if (a.ton) l.push('Bewegt: ' + c(a.ton / 1000, b.ton / 1000, ' t', 1)); if (a.pr.length) l.push('Bestleistungen: ' + a.pr.map(function (x) { return x.e.name; }).slice(0, 4).join(', ')); if (a.kcal) l.push('Essen: im Schnitt ' + nf(a.kcal) + ' kcal, Proteinziel an ' + pl(a.prot, 'Tag', 'Tagen')); if (a.steps) l.push('Schritte: ' + c(a.steps, b.steps, '', 0)); if (a.kg !== null) l.push('Gewichtstrend: ' + (a.kg > 0 ? '+' : '') + nf(a.kg, 2) + ' kg'); if (a.hab !== null) l.push('Gewohnheiten: ' + nf(a.hab) + ' %'); return l;
  };
  /* gibt [Text, [Knopf, Aktion]] oder null zurück. ctx merkt sich die letzte Übung */
  function k2(n) { return String(Math.round(n * 100) / 100).replace('.', ','); }
  /* ================= Auswertung einer Einheit: jede Übung gegen das letzte Mal, dazu das nächste Ziel ================= */
  function sets2(l) { return l.map(function (s) { return (s.kg ? k2(s.kg) + '×' : '') + s.r; }).join(' · '); }
  T.review = function (w) {
    var pl0 = FE.plan(), it = {}, l = [], up = 0, dn = 0, eq = 0, pr = {}; if (!w || w.cardio || !(w.items || []).length) return null;
    if (pl0) pl0.days.forEach(function (d) { d.items.forEach(function (i) { if (!it[i.ex] || d.id === w.dayId) it[i.ex] = i; }); }); FE.records(w).forEach(function (r) { pr[r.e.id] = 1; });
    w.items.forEach(function (i) {
      var e = EX[i.ex], s = okSets(i).filter(function (x) { return x.r > 0; }); if (!e || !s.length) return; var dl = s.every(function (x) { return x.t === 'l'; }), h = FE.hist(i.ex).filter(function (x) { return x.wid !== w.id && x.date <= w.date && !x.deload; }).pop(), o = { e: e, s: sets2(s), pr: pr[e.id] };
      if (h && !dl) { var a = FE.best(e, h.sets), b = FE.best(e, s), p = a ? (b / a - 1) * 100 : 0, ts = s.length - h.sets.length; o.p = p; o.k = p > 0.5 ? 'up' : p < -2.5 ? 'dn' : 'eq'; if (o.k === 'up') up++; else if (o.k === 'dn') dn++; else eq++; o.t = 'Letztes Mal ' + sets2(h.sets) + (ts && o.k !== 'up' ? ' (' + pl(Math.abs(ts), 'Satz', 'Sätze') + (ts > 0 ? ' mehr' : ' weniger') + ')' : ''); } else o.t = dl ? 'Leichte Woche' : 'Zum ersten Mal dabei';
      var neu = FE.hist(i.ex).slice(-1)[0]; if (it[i.ex] && neu && neu.wid === w.id) { var n = FE.next(it[i.ex], FE.isDeload()), g = n.sets[0]; if (g && g.r) o.n = (g.kg ? k2(g.kg) + ' kg × ' : '') + g.r + (e.sec ? ' s' : ''); } l.push(o);
    });
    if (!l.length) return null; var c = up + dn + eq, m = Math.round((w.end - w.start) / 6e4), h1 = !c ? 'Guter Anfang' : up > c / 2 ? 'Klar stärker als letztes Mal' : up > dn ? 'Es geht voran' : dn > c / 2 ? 'Heute lief es schwerer' : dn > up ? 'Etwas schwächer als letztes Mal' : 'Niveau gehalten', x = '';
    if (c) x = [up ? up + ' stärker' : '', eq ? eq + ' gleich' : '', dn ? dn + ' schwächer' : ''].filter(Boolean).join(', ') + '.';
    if (dn > up) { var f = HD.get('form', w.date), y = FE.intake(HD.addDays(w.date, -1)), t = FE.target(), g2 = []; if (f && f.sleep < 2) g2.push('du hast nicht gut geschlafen'); if (y.any && t && y.kcal < t.kcal * 0.8) g2.push('am Tag davor hast du wenig gegessen'); x += g2.length ? ' Möglicher Grund: ' + g2.join(' und ') + '.' : ' Eine schwächere Einheit ist normal. Achte auf Schlaf und Essen, dann kommt es zurück.'; }
    return { h: h1, x: x, l: l, m: m, up: up, dn: dn, eq: eq };
  };
  T.reviewHtml = function (w) {
    var r = T.review(w); if (!r) return ''; return '<section class="c"><h2>' + r.h + '</h2>' + (r.x ? '<p class="mut">' + r.x + '</p>' : '') + r.l.map(function (o) {
      return '<div class="li"><span class="sp"><b>' + esc(o.e.name) + '</b><small>' + o.s + '</small><small>' + o.t + '</small>' + (o.n ? '<small><b>Nächstes Ziel: ' + o.n + '</b></small>' : '') + '</span>' + (o.pr ? '<span class="tag g">Rekord</span>' : o.k ? '<span class="tag ' + ({ up: 'g', dn: 'w', eq: 'n' })[o.k] + '">' + (o.k === 'eq' ? 'gehalten' : (o.p > 0 ? '+' : '−') + nf(Math.abs(o.p), 1) + ' %') + '</span>' : '') + '</div>';
    }).join('') + '</section>';
  };
  T.say = function (q) {
    var t = ' ' + q.toLowerCase().trim() + ' ', has = function (r) { return r.test(t); }, p = FE.prof(), i = FE.info(), e = T.ex(t), old = HD.local('chEx'), N = /(\d{1,3}(?:[.,]\d+)?)\s*(kg|kilo)/.exec(t), n; if (!p || !FE.plan()) return null;
    if (e) HD.local('chEx', e.id); else if (old && EX[old] && has(/\b(da|dabei|damit|davon|die übung|dort)\b|^ und /) && has(/gewicht|kilo|schwer|technik|ziel|rekord|maximum|wann/)) e = EX[old];
    if (N && has(/scheibe|auflegen|auf die stange|hantel lad/)) { var pk = HD.num(N[1]), pr = FE.plates(pk, 20); return [!pr ? 'Eine normale Langhantel wiegt schon 20 kg.' : 'Für ' + kg(pk) + ' mit 20-kg-Stange kommen auf jede Seite: ' + (pr.list.map(function (x) { return k2(x); }).join(' + ') || 'nichts') + (pr.list.length ? ' kg.' : '.') + (pr.rest ? ' Es fehlen ' + k2(pr.rest) + ' kg pro Seite.' : ''), ['Scheibenrechner', 'plates:' + pk]]; }
    if (has(/(wie war|bewerte|auswert|analys|wie lief).*(training|einheit)|(training|einheit).*(auswert|analys|bewert)/) && !e) { var rw = FE.workouts().filter(function (x) { return !x.cardio && (x.items || []).length; }).pop(), rv = rw && T.review(rw); return rv ? [rv.h + '. ' + rv.x + '\n' + rv.l.map(function (o) { return '• ' + o.e.name + ': ' + o.s + (o.pr ? ', Rekord' : o.k === 'up' ? ', stärker' : o.k === 'dn' ? ', schwächer' : '') + (o.n ? '. Nächstes Ziel ' + o.n : ''); }).join('\n'), ['Ganze Auswertung', 'wo:' + rw.id]] : ['Du hast noch keine Einheit eingetragen.']; }
    if (has(/(letzte[ns]?|zuletzt).*(training|einheit|trainiert|mal)|(training|einheit).*zuletzt|wann war ich/) && !e) { var lw = FE.workouts().filter(function (x) { return !x.cardio && (x.items || []).length; }).pop(); if (!lw) return ['Du hast noch keine Einheit eingetragen.']; var dd = HD.diff(lw.date, HD.day()); return ['Zuletzt ' + (dd === 0 ? 'heute' : dd === 1 ? 'gestern' : 'vor ' + dd + ' Tagen') + (lw.name ? ', ' + lw.name : '') + ':\n' + lw.items.filter(function (x) { return EX[x.ex]; }).map(function (x) { var ss = x.sets.filter(function (s) { return s.ok && s.t !== 'w'; }); return '• ' + EX[x.ex].name + ': ' + (ss.map(function (s) { return (s.kg ? k2(s.kg) + ' × ' : '') + s.r; }).join(', ') || 'ausgelassen'); }).join('\n') + '\n\nZusammen ' + nf(FE.tonnage(lw) / 1000, 1) + ' t bewegt.']; }
    if (has(/insgesamt|alles zusammen|gesamt.*(gehoben|bewegt)|wie viele? (trainings|einheiten)/) && !e) { var al = FE.workouts().filter(function (x) { return !x.cardio; }), tt = al.reduce(function (s, x) { return s + FE.tonnage(x); }, 0) / 1000; return [al.length ? pl(al.length, 'Einheit', 'Einheiten') + ' seit ' + HD.short(al[0].date) + ' und ' + nf(tt, 1) + ' Tonnen bewegt.' + (tt >= 6 ? ' Das sind etwa ' + pl(Math.round(tt / 6), 'ausgewachsener Elefant', 'ausgewachsene Elefanten') + '.' : '') : 'Du hast noch keine Einheit eingetragen.', ['Fortschritt ansehen', 'tab:prog']]; }
    if (e && N && has(/wann|schaff|ziel|erreich|will/)) { n = { ex: e.id, kg: HD.num(N[1]), r: 1 }; var r0 = /(\d{1,2})\s*(mal|x|wdh|wiederhol)/.exec(t); if (r0) n.r = +r0[1]; var g = T.goal(n); return [e.name + ', ' + kg(n.kg) + ' × ' + n.r + ':\n' + g.t + (g.ok ? '' : '. Du bist bei etwa ' + Math.round(g.p) + ' % davon.'), ['Als Ziel merken', 'zadd:' + e.id + ':' + n.kg + ':' + n.r]]; }
    if (e && has(/gewicht|kilo|\bkg\b|wie schwer|nächst|womit/)) { var it = null; FE.plan().days.forEach(function (d) { d.items.forEach(function (x) { if (x.ex === e.id) it = it || x; }); }); n = FE.next(it || FE.item(e, 3, p), FE.isDeload()); return [e.name + ': ' + n.title + '.\n' + n.text + (n.last ? '\n\nZiel: ' + n.sets.map(function (s) { return (s.kg ? k2(s.kg) + ' kg × ' : '') + s.r; }).join(', ') : ''), ['Übung öffnen', 'exd:' + e.id]]; }
    if (e && has(/rekord|bestleist|maximum|1rm|stärkst/)) { var h = FE.hist(e.id); if (!h.length) return ['Zu ' + e.name + ' habe ich noch keine Einheit von dir.']; var bs = null; h.forEach(function (x) { x.sets.forEach(function (s) { if (!bs || FE.score(e, s) > FE.score(e, bs.s)) bs = { s: s, d: x.date }; }); }); return ['Dein bester Satz: ' + (bs.s.kg ? kg(bs.s.kg) + ' × ' : '') + bs.s.r + ' am ' + HD.short(bs.d).replace(/\.$/, '') + '.' + (e.inc ? ' Das entspricht geschätzt ' + nf(FE.score(e, bs.s), 1) + ' kg für eine Wiederholung.' : ''), ['Verlauf ansehen', 'exd:' + e.id]]; }
    if (e) return null;
    if (has(/wie (fit|erholt|bereit)|\bfit\b|soll ich (heute )?trainier|bin ich (fit|bereit|erholt)|meine form|erhol/)) { var f = T.form(); if (f.v === null) return ['Checke kurz ein, dann sage ich es dir genauer.', ['Einchecken', 'tcheck']]; return ['Deine Form heute: ' + f.v + ' von 100, ' + f.t.toLowerCase() + '.\n' + f.l.map(function (x) { return '• ' + x.n + ': ' + x.t; }).join('\n') + (i.state === 'today' ? '\n\n' + { full: 'Zieh ' + i.day.name + ' wie geplant durch.', less: 'Trainiere ' + i.day.name + ', aber mit etwas weniger Sätzen bei den kleinen Übungen.', light: 'Eine kurze, lockere Einheit reicht heute.' }[f.k] : ''), f.f ? ['Heute ansehen', 'tab:heute'] : ['Einchecken', 'tcheck']]; }
    if (has(/(diese|letzte|meine|vergangene)n? woche|wochenbericht|wochenrück|zusammenfass/)) { n = has(/letzte|vergangene/) ? 1 : 0; return [(n ? 'Letzte' : 'Diese') + ' Woche:\n' + T.week(n).map(function (x) { return '• ' + x; }).join('\n'), ['Rückblick öffnen', 'rep:' + n]]; }
    if (has(/noch essen|was (soll|kann|könnte) ich.*essen|hunger|snack|abendessen|zu abend/) && !has(/plan/)) return [T.eat(), ['Ernährung öffnen', 'tab:food']];
    if (has(/balance|ausgeglichen|vernachläss|zu kurz|welche[rn]? muskel|schwachstelle|schwäche/)) { var b = T.balance(); return b ? [b.low.length ? 'Zu wenig Arbeit bekommen: ' + b.low.slice(0, 4).map(function (m) { return FD.M[m] + ' mit ' + nf(b.v[m], 1); }).join(', ') + ' Sätzen pro Woche. Peile 8 bis 12 an.' : 'Deine Muskeln sind gut verteilt trainiert.', b.low.length ? ['Fokus auf ' + FD.M[b.low[0]], 'focus:' + b.low[0]] : ['Fortschritt ansehen', 'tab:prog']] : ['Dafür brauche ich mindestens eine volle Trainingswoche.']; }
    if (has(/motiv|keine lust|kein bock|keinen bock|faul|aufgeben|aufraffen/)) { var fs = HD.fire.count(), w = FE.workouts().filter(function (x) { return !x.cardio; }).length; return [(w ? 'Du hast schon ' + pl(w, 'Einheit', 'Einheiten') + ' geschafft' + (fs > 1 ? ' und bist ' + fs + ' Tage in Folge dran' : '') + '. ' : '') + 'Mach einen Deal mit dir: zieh dich um und mach nur die erste Übung. Willst du danach aufhören, darfst du. Meistens machst du weiter.\n\n„' + HD.fire.quote() + '“'].concat(i.day && i.state !== 'done' ? [['Kurze Version', 'short:' + i.day.id]] : []); }
    if (has(/kraftziel|ziele\b/) && !has(/kcal|kalorie|protein/)) { var zs = T.goals(); return [zs.length ? zs.map(function (x) { var r = T.goal(x); return r.e.name + ', ' + (x.kg ? kg(x.kg) + ' × ' : '') + x.r + ': ' + r.t; }).join('\n') : 'Du hast noch keine Kraftziele. Sag zum Beispiel: „Wann schaffe ich 100 kg Bankdrücken?“', ['Ziele öffnen', 'tab:prog']]; }
    if (has(/stufe|level|punkte|aufgabe/)) { var L = T.level(); return ['Du bist Stufe ' + L.n + ', ' + L.t + '. Eine Einheit bringt 100 Punkte, eine Bestleistung 25, die Flamme 10.\n\nDiese Woche:\n' + T.quests().map(function (x) { return (x.ok ? '✅ ' : '• ') + x.n + ': ' + x.v + ' von ' + x.z; }).join('\n')]; }
    if (has(/streak|flamme|serie/)) return ['Deine Flamme brennt seit ' + HD.fire.days(HD.fire.count()) + '. Rekord: ' + HD.fire.best() + '.', ['Streak öffnen', 'fire']];
    if (has(/^ (hi|hallo|hey|moin|servus|guten (morgen|tag|abend))\b/)) { var br = T.brief(); return [br.h + '\n\n' + br.l.join('\n\n')]; }
    if (has(/\b(danke|dankeschön|super|top|perfekt|cool)\b/) && t.length < 40) return ['Gern! Zieh durch, ich passe auf den Rest auf.'];
    return null;
  };
  T.fallback = function (q) { var l = lesson(q.toLowerCase()); return l ? [l[0] + '\n\n' + l[1], ['Mehr Lektionen', 'lessons']] : null; };
  T.tips = function () {                                                 /* passende Fragen zum Moment */
    var i = FE.info(), h = new Date().getHours(), o = [], st = Object.keys(EX).filter(FE.stalled), d = i.day && i.day.items[0] && EX[i.day.items[0].ex]; if (i.state === 'today' && d) o.push('Wie viel Gewicht beim ' + d.name.replace(/ \(.*/, '') + '?'); o.push('Bin ich heute fit?'); if (h >= 14) o.push('Was kann ich noch essen?'); if (st.length) o.push('Warum stagniere ich?'); o.push('Wie war meine Woche?', 'Welcher Muskel kommt zu kurz?', 'Bin ich auf Kurs?', 'Was habe ich zuletzt trainiert?', 'Ich habe wenig Zeit', 'Motivier mich', 'Kalorien neu berechnen'); return o.slice(0, 9);
  };
})();
