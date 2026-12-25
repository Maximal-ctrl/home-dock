/* Termine (mit .ics-Import), Listen, Fasten, Wasser, Aufwärm-Routinen, CSV-Import, Rückblick, Erfolge */
(function () {
  'use strict';
  /* ================= Termine ================= */
  HD.REP = { '': 'Einmalig', d: 'Täglich', w1: 'Jede Woche', w2: 'Alle 2 Wochen', w3: 'Alle 3 Wochen', w4: 'Alle 4 Wochen', m: 'Jeden Monat', y: 'Jedes Jahr' };
  function dim(y, m) { return new Date(y, m, 0).getDate(); }
  HD.occurs = function (e, d) {
    if (d < e.date || (e.until && d > e.until) || (e.ex && e.ex.indexOf(d) > -1)) return false;
    if (!e.rep) return d === e.date || (!!e.end && d <= e.end);
    if (e.rep === 'd') return true;
    if (e.rep.charAt(0) === 'w') return HD.diff(e.date, d) % (7 * +e.rep.slice(1)) === 0;
    var day = Math.min(+e.date.slice(8), dim(+d.slice(0, 4), +d.slice(5, 7)));
    return +d.slice(8) === day && (e.rep === 'm' || e.date.slice(5, 7) === d.slice(5, 7));
  };
  HD.eventsOn = function (d, all) {
    return (all || HD.all('events')).filter(function (e) { return HD.occurs(e, d); }).sort(function (a, b) { return (a.time || '') < (b.time || '') ? -1 : 1; });
  };
  HD.upcoming = function (days) {
    var o = [], all = HD.all('events'), t = HD.day(), n = new Date(), now = HD.z(n.getHours()) + ':' + HD.z(n.getMinutes());
    for (var i = 0; i < days; i++) { var d = HD.addDays(t, i); HD.eventsOn(d, all).forEach(function (e) { if (i || !e.time || e.time >= now) o.push({ d: d, in: i, e: e }); }); }
    return o;
  };
  HD.nextOn = function (e) { for (var i = 0; i < 800; i++) { var d = HD.addDays(HD.day(), i); if (HD.occurs(e, d)) return d; } return null; };
  HD.dayName = function (i, d) { return i === 0 ? 'Heute' : i === 1 ? 'Morgen' : i < 7 ? HD.WDL[HD.wd(d)] : HD.WD[HD.wd(d)] + ', ' + HD.short(d); };
  HD.guessIcon = function (t) { t = t.toLowerCase(); var m = [[/rest(müll|abfall)|graue tonne|schwarze tonne/, '🗑️'], [/papier|blaue tonne/, '📦'], [/gelb|leichtverpack|wertstoff/, '♻️'], [/bio|braune tonne|grün/, '🌿'], [/glas/, '🍾'], [/geburtstag/, '🎂'], [/arzt|zahn/, '🩺'], [/urlaub|ferien|reise/, '🏖️'], [/schule|prüfung|klausur/, '📚']].filter(function (x) { return x[0].test(t); })[0]; return m ? m[1] : '📅'; };

  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36); }
  function icsDate(v) {
    var m = v.match(/(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?/); if (!m) return null;
    if (m[7]) { var u = new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5])); return { d: HD.day(u), t: HD.z(u.getHours()) + ':' + HD.z(u.getMinutes()) }; }
    return { d: m[1] + '-' + m[2] + '-' + m[3], t: m[4] ? m[4] + ':' + m[5] : '' };
  }
  HD.parseIcs = function (txt) {
    var out = [], skipped = 0, cur = null, sub = 0, today = HD.day();
    txt.replace(/\r?\n[ \t]/g, '').split(/\r?\n/).forEach(function (l) {
      if (/^BEGIN:VEVENT/.test(l)) { cur = { ex: [] }; sub = 0; return; }
      if (!cur) return;
      if (/^BEGIN:/.test(l)) { sub++; return; }                                   /* VALARM usw. überspringen */
      if (/^END:VEVENT/.test(l)) { add(cur); cur = null; return; }
      if (/^END:/.test(l)) { sub--; return; }
      if (sub) return;
      var i = l.indexOf(':'), k = l.slice(0, i).split(';')[0].toUpperCase(), v = l.slice(i + 1);
      if (k === 'SUMMARY') cur.t = v.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1').trim();
      if (k === 'DTSTART') cur.s = icsDate(v); if (k === 'DTEND') cur.e = icsDate(v); if (k === 'UID') cur.uid = v; if (k === 'RRULE') cur.r = v; if (k === 'STATUS' && /CANCELLED/i.test(v)) cur.off = 1; if (k === 'RECURRENCE-ID') cur.rid = icsDate(v);
      if (k === 'EXDATE') v.split(',').forEach(function (x) { var q = icsDate(x); if (q) cur.ex.push(q.d); });
    });
    function add(c) {
      if (!c.t || !c.s || c.off) return;
      var base = { t: c.t.slice(0, 120), date: c.s.d, time: c.s.t, rep: '', e: HD.guessIcon(c.t), ics: 1 }, key = (c.uid || c.t) + (c.rid ? c.rid.d : ''), starts = [c.s.d];
      if (c.ex.length) base.ex = c.ex;
      if (c.e && !c.s.t && HD.addDays(c.e.d, -1) > c.s.d) base.end = HD.addDays(c.e.d, -1); else if (c.e && c.s.t && c.e.d > c.s.d && c.e.t > '06:00') base.end = c.e.d;
      if (c.r) {
        var r = {}; c.r.split(';').forEach(function (x) { var p = x.split('='); r[p[0].toUpperCase()] = p[1]; });
        var n = +(r.INTERVAL || 1), f = r.FREQ, ok = (f === 'DAILY' && n === 1) || (f === 'WEEKLY' && n <= 4) || ((f === 'MONTHLY' || f === 'YEARLY') && n === 1 && !r.BYDAY && !r.BYSETPOS);
        if (!ok) { skipped++; }
        else {
          base.rep = f === 'DAILY' ? 'd' : f === 'WEEKLY' ? 'w' + n : f === 'MONTHLY' ? 'm' : 'y'; delete base.end;
          if (r.UNTIL) base.until = icsDate(r.UNTIL).d;
          if (f === 'WEEKLY' && r.BYDAY) { var W = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'], mo = HD.monday(c.s.d); starts = r.BYDAY.split(',').map(function (x) { var i = W.indexOf(x), d = HD.addDays(mo, i); return d < c.s.d ? HD.addDays(d, 7 * n) : d; }).sort(); }
          if (r.COUNT) { var left = Math.min(2000, +r.COUNT), d = starts[0], last = d, list = starts.map(function (s) { return Object.assign({}, base, { date: s }); }); for (var g = 0; g < 8000 && left > 0; g++) { if (list.some(function (q) { return HD.occurs(Object.assign({}, q, { ex: null }), d); })) { left--; last = d; } d = HD.addDays(d, 1); } base.until = last; }
        }
      }
      if (base.rep ? base.until && base.until < today : (base.end || base.date) < today) return;
      starts.forEach(function (s) { out.push({ id: 'i' + hash(key + s), v: Object.assign({}, base, { date: s }) }); });
    }
    return { list: out.sort(function (a, b) { return a.v.date < b.v.date ? -1 : 1; }).slice(0, 600), skipped: skipped };
  };

  /* ================= Listen ================= */
  HD.list = function (l) { return HD.all('lists').filter(function (x) { return x.l === l; }).sort(function (a, b) { return (a.done || 0) - (b.done || 0) || a.at - b.at; }); };
  HD.listAdd = function (l, n) {
    n = n.trim().slice(0, 120); if (!n) return;
    var old = HD.list(l).filter(function (x) { return x.n.toLowerCase() === n.toLowerCase(); })[0];
    if (old) HD.patch('lists', old.id, { done: 0, at: Date.now() }); else HD.put('lists', HD.uid(), { l: l, n: n, at: Date.now() });
  };

  if (!window.FE) return;
  /* ================= Wasser & Fasten ================= */
  FE.water = function (d) { var w = HD.get('water', d); return w ? w.ml : 0; };
  FE.waterGoal = function () { var p = FE.prof(); return p && p.water || Math.max(1500, Math.min(3000, Math.round(FE.weight() * 30 / 250) * 250)); };
  FE.drink = function (ml, d) { d = d || HD.day(); var a = FE.water(d), b = Math.max(0, a + ml); if (a === b) return; HD.put('water', d, { ml: b }); if (HD.link) HD.link.water(b - a, a, d); };
  FE.canFast = function () { var p = FE.prof(); return !!p && !FE.guard(p); };
  FE.fast = function () {
    var f = HD.get('fast', 'main'); if (!f || !f.start || !FE.canFast()) return null;
    var h = (Date.now() - f.start) / 36e5; return { start: f.start, goal: f.goal, h: h, left: f.goal - h, done: h >= f.goal };
  };
  FE.fastStart = function (goal, at) { HD.put('fast', 'main', { start: at || Date.now(), goal: goal }); };
  FE.fastEnd = function () { var f = HD.get('fast', 'main'); if (f && f.start) { if (Date.now() - f.start > 36e5) HD.put('fasts', String(f.start), { s: f.start, e: Date.now(), goal: f.goal, day: HD.day() }); HD.put('fast', 'main', { start: 0, goal: f.goal }); } };
  FE.hm = function (h) { var m = Math.max(0, Math.round(h * 60)); return Math.floor(m / 60) + ':' + HD.z(m % 60) + ' h'; };

  /* ================= Erholung & Tagesform ================= */
  FE.recovery = function () {                          /* grobe Schätzung: mehr harte Sätze → längere Erholung, 24–72 h */
    var o = {}, from = HD.addDays(HD.day(), -5); Object.keys(FD.M).forEach(function (m) { o[m] = 1; });
    FE.workouts().filter(function (w) { return w.date >= from && !w.cardio; }).forEach(function (w) {
      var v = FE.volume([{ items: w.items.map(function (i) { return { ex: i.ex, sets: i.sets.filter(function (s) { return s.ok && s.t !== 'w'; }).length }; }) }]);
      Object.keys(v).forEach(function (m) { if (v[m]) o[m] = Math.min(o[m], Math.max(0, (Date.now() - w.end) / 36e5 / Math.min(72, 24 + v[m] * 6))); });
    });
    return o;
  };
  FE.ready = function (a) { var s = a.sleep + a.sore + a.energy; return s >= 6 && Math.min(a.sleep, a.sore, a.energy) > 0 ? 'full' : s >= 3 ? 'less' : 'light';   /* je 0–3 */ };

  /* ================= Geführte Routinen ================= */
  FD.ROUT = {
    up: ['Aufwärmen Oberkörper', [['Locker auf der Stelle gehen, Arme mitschwingen', 40], ['Armkreisen vorwärts', 25], ['Armkreisen rückwärts', 25], ['Katze und Kuh im Vierfüßlerstand', 40], ['Oberkörper drehen im Vierfüßlerstand, rechts', 30], ['Oberkörper drehen im Vierfüßlerstand, links', 30], ['Schulterblatt-Liegestütze', 30]]],
    low: ['Aufwärmen Unterkörper', [['Locker auf der Stelle gehen, Knie hoch', 40], ['Beinpendel rechts', 25], ['Beinpendel links', 25], ['Hüftbeuger im Ausfallschritt, rechts', 30], ['Hüftbeuger im Ausfallschritt, links', 30], ['Tiefe Hocke halten und atmen', 40], ['Glute Bridge', 40]]],
    str: ['Dehnen & Runterkommen', [['Kindhaltung, ruhig atmen', 45], ['Brustdehnung am Türrahmen, rechts', 30], ['Brustdehnung am Türrahmen, links', 30], ['Hüftbeuger, rechts', 40], ['Hüftbeuger, links', 40], ['Beinrückseite, rechts', 40], ['Beinrückseite, links', 40], ['Liegende Drehung, beide Seiten', 60]]]
  };

  /* ================= Eigene Übungen ================= */
  var PATM = { chest: 'hpush', lats: 'vpull', upback: 'hpull', sdelt: 'lat', rdelt: 'rear', fdelt: 'vpush', biceps: 'bi', triceps: 'tri', quads: 'squat', hams: 'hinge', glutes: 'glute', calves: 'calf', abs: 'abs', forearm: 'fore' };
  FE.loadOwn = function () {
    HD.all('myex').forEach(function (x) {
      var e = { id: x.id, name: x.name, m: x.m, s: [], pat: PATM[x.m], eq: x.eq ? [x.eq] : [], lo: x.lo, hi: x.hi, inc: x.inc, comp: !!x.comp, avoid: [], cues: [x.note || 'Sauber und kontrolliert bewegen'], err: 'Mehr Gewicht auf Kosten der Technik', own: 1, off: x.off };
      if (FD.EX[x.id]) Object.assign(FD.EX[x.id], e); else { FD.EX[x.id] = e; FD.EXL.push(e); }
    });
  };
  FE.loadOwn(); HD.on(function (s) { if (s === 'sync' || s === 'tab') FE.loadOwn(); });

  /* ================= Import aus Hevy / Strong ================= */
  FE.csv = function (t) {
    t = t.replace(/^\uFEFF/, ''); var head = t.split(/\r?\n/)[0], sep = head.split(';').length > head.split(',').length ? ';' : ',', rows = [], row = [], c = '', q = false;
    for (var i = 0; i < t.length; i++) { var x = t[i]; if (q) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; } else if (x === '"') q = true; else if (x === sep) { row.push(c); c = ''; } else if (x === '\n' || x === '\r') { if (x === '\r' && t[i + 1] === '\n') i++; row.push(c); c = ''; if (row.length > 1) rows.push(row); row = []; } else c += x; }
    row.push(c); if (row.length > 1) rows.push(row);
    var h = (rows.shift() || []).map(function (x) { return x.trim().toLowerCase(); });
    return rows.map(function (r) { var o = {}; h.forEach(function (k, i) { o[k] = (r[i] || '').trim(); }); return o; });
  };
  var MAP = [[/(incline).*(dumbbell|db)|schräg.*kurzhantel/, 'incdb'], [/incline.*(bench|press)|schrägbank/, 'incbb'], [/(dumbbell|db).*bench|bench press.*dumbbell|kurzhantel.*bankdr/, 'dbbench'], [/chest press.*machine|machine.*chest press|brustpresse/, 'mpress'], [/^(?!.*(close|decline|incline)).*bench press|^bankdrücken/, 'bench'], [/butterfly|pec deck|chest fly.*machine/, 'pecdeck'], [/(cable).*(fly|crossover)|(fly|crossover).*cable/, 'cablefly'], [/^(?!.*(reverse|rear)).*(chest )?fly.*dumbbell/, 'dbfly'], [/push[ -]?up|liegestütz/, 'pushup'],
    [/(shoulder|overhead|arnold).*press.*dumbbell|dumbbell.*(shoulder|overhead) press/, 'dbohp'], [/(shoulder press).*machine|machine.*shoulder press/, 'mohp'], [/overhead press|shoulder press|military|schulterdrücken/, 'ohp'], [/lateral raise.*cable|cable.*lateral/, 'cablelat'], [/lateral raise.*machine/, 'mlat'], [/lateral raise|seitheben/, 'latraise'], [/face ?pull/, 'facepull'], [/rear delt.*machine|reverse fly.*machine|reverse pec/, 'mrev'], [/rear delt|reverse fly/, 'revfly'],
    [/pull ?down|latzug/, 'latpull'], [/assisted.*(pull|chin)/, 'asspull'], [/pull[ -]?up|chin[ -]?up|klimmz/, 'pullup'], [/seated.*cable.*row|cable row|seated row.*cable|kabelrudern/, 'cablerow'], [/chest supported/, 'csrow'], [/row.*machine|machine row|rudermaschine/, 'mrow'], [/dumbbell row|row.*dumbbell/, 'dbrow'], [/bent over row|barbell row|pendlay|langhantelrudern/, 'row'], [/shrug/, 'shrug'],
    [/hammer/, 'hammer'], [/incline.*curl/, 'inccurl'], [/^(?!.*(leg|wrist)).*curl.*cable|cable.*curl/, 'cablecurl'], [/^(?!.*(leg|wrist)).*curl.*(barbell|ez)|barbell curl|ez bar curl/, 'bbcurl'], [/^(?!.*(leg|wrist|hamstring)).*bicep.*curl|dumbbell curl|bizeps/, 'dbcurl'], [/overhead.*(tricep|extension).*cable|cable.*overhead/, 'ohtri'], [/overhead.*(tricep|extension)|tricep.*extension.*dumbbell/, 'dbohtri'], [/push ?down/, 'pushdown'], [/skull|lying tricep/, 'skull'],
    [/bulgarian|split squat/, 'bulgarian'], [/goblet/, 'goblet'], [/hack squat/, 'hack'], [/leg press|beinpresse/, 'legpress'], [/^(?!.*(front|smith|box|bodyweight)).*squat|kniebeuge/, 'squat'], [/(romanian|stiff|rdl).*dumbbell|dumbbell.*romanian/, 'dbrdl'], [/romanian|rdl|rumänisch/, 'rdl'], [/^(?!.*(sumo|trap)).*deadlift|kreuzheben/, 'deadlift'], [/seated leg curl/, 'legcurl'], [/leg curl|hamstring curl|beinbeuger/, 'lycurl'], [/leg extension|beinstrecker/, 'legext'], [/lunge|ausfallschritt/, 'lunge'], [/step[ -]?up/, 'stepup'], [/hip thrust.*machine/, 'mthrust'], [/hip thrust/, 'hipthrust'], [/kickback.*(cable|glute)|glute kickback/, 'kickback'], [/calf.*dumbbell/, 'calfdb'], [/calf|wadenheben/, 'calfm'], [/cable crunch/, 'crunchc'], [/leg raise|knee raise|beinheben/, 'legraise'], [/plank|unterarmstütz/, 'plank'], [/wrist curl/, 'wrist'], [/dead hang/, 'hang']];
  FE.mapEx = function (n) { n = n.toLowerCase().trim(); var own = FD.EXL.filter(function (e) { return e.name.toLowerCase() === n; })[0]; if (own) return own.id; var m = MAP.filter(function (x) { return x[0].test(n); })[0]; return m ? m[1] : null; };
  var MO = { jan: 0, feb: 1, mar: 2, 'mär': 2, mrz: 2, apr: 3, may: 4, mai: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, okt: 9, nov: 10, dec: 11, dez: 11 };
  FE.when = function (s) { var m = s.match(/(\d{4})-(\d\d)-(\d\d)[ T](\d\d):(\d\d)/); if (m) return new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5]).getTime(); m = s.match(/(\d{1,2})\.? ([a-zä]{3})[a-z]*\.? (\d{4}),? (\d{1,2}):(\d\d)/i); if (m && MO[m[2].toLowerCase()] !== undefined) return new Date(+m[3], MO[m[2].toLowerCase()], +m[1], +m[4], +m[5]).getTime(); return null; };
  FE.importCsv = function (txt) {
    var rows = FE.csv(txt), w = {}, miss = {}, n = 0, hevy = rows[0] && 'exercise_title' in rows[0], strong = rows[0] && 'exercise name' in rows[0]; if (!hevy && !strong) throw new Error('Datei nicht erkannt. Nimm den CSV-Export aus Hevy oder Strong.');
    rows.forEach(function (r) {
      var name = hevy ? r.exercise_title : r['exercise name'], st = FE.when(hevy ? r.start_time : r.date); if (!st || !name) return;
      var lb = r.weight_lbs != null || /lb/i.test(r['weight unit'] || ''), kg = HD.num(r.weight_kg || r.weight_lbs || r['weight (kg)'] || r.weight), reps = HD.num(r.reps), sec = HD.num(r.duration_seconds || r.seconds), rpe = HD.num(r.rpe), ty = hevy ? r.set_type : r['set order'];
      if (/rest|note/i.test(ty)) return; var id = FE.mapEx(name); if (!id) { miss[name] = 1; return; }
      var e = FD.EX[id], val = Math.round(e.sec ? (sec || reps) : reps); if (!(val > 0)) return;
      var k = 'x' + Math.round(st / 6e4).toString(36), en = hevy && r.end_time ? FE.when(r.end_time) : null, dm = (r.duration || '').match(/(?:(\d+)h)?\s*(?:(\d+)m)?/);
      if (!w[k]) w[k] = { name: (hevy ? r.title : r['workout name']) || 'Training', dayId: '', date: HD.day(new Date(st)), start: st, end: en || st + ((+(dm && dm[1] || 0) * 60 + +(dm && dm[2] || 0)) || 60) * 6e4, items: [], imp: 1 };
      var it = w[k].items.filter(function (i) { return i.ex === id; })[0]; if (!it) { it = { ex: id, lo: e.lo, hi: e.hi, rest: e.comp ? 150 : 75, note: '', sets: [] }; w[k].items.push(it); }
      var s = { t: /warm|^w$/i.test(ty) ? 'w' : /drop|^d$/i.test(ty) ? 'd' : 'n', r: val, ok: 1 }; if (e.inc && kg !== null) s.kg = Math.round(kg * (lb ? 0.45359 : 1) * 100) / 100; if (rpe) s.rir = Math.max(0, Math.min(4, Math.round(10 - rpe))); it.sets.push(s); n++;
    });
    return { workouts: w, sets: n, missing: Object.keys(miss) };
  };

  /* ================= Rückblick & Erfolge ================= */
  FE.report = function (mo) {
    var so = HD.addDays(mo, 6), ws = FE.workouts().filter(function (w) { return w.date >= mo && w.date <= so; }), st = ws.filter(function (w) { return !w.cardio; }), k = [], p = 0, sp = [], hd = 0, hn = 0, t = FE.target(), hs = HD.habits();
    for (var i = 0; i < 7; i++) {
      var d = HD.addDays(mo, i); if (d > HD.day()) break; var x = FE.intake(d); if (x.any) { k.push(x.kcal); if (x.p >= t.p * 0.95) p++; } if (FE.steps(d)) sp.push(FE.steps(d));
      hs.forEach(function (h) { if (HD.habitDue(h, d)) { hd++; if (HD.habitDone(h, d)) hn++; } });
    }
    var avg = function (a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : null; }, a = FE.trendAt(HD.addDays(mo, -1)), b = FE.trendAt(so);
    return { n: st.length, cardio: ws.length - st.length, min: Math.round(ws.reduce(function (s, w) { return s + (w.end - w.start) / 6e4; }, 0)), ton: st.reduce(function (s, w) { return s + FE.tonnage(w); }, 0), pr: st.reduce(function (s, w) { return s.concat(FE.records(w)); }, []), kcal: avg(k), prot: p, logged: k.length, steps: avg(sp), kg: a !== null && b !== null ? b - a : null, hab: hd ? hn / hd * 100 : null };
  };
  FE.badges = function () {
    var ws = FE.workouts().filter(function (w) { return !w.cardio && w.items.length; }), ton = ws.reduce(function (s, w) { return s + FE.tonnage(w); }, 0) / 1000, st = FE.weekStreak(), sd = HD.all('steps').filter(function (x) { return x.n >= 10000; }).length, wg = HD.all('weights').length, best = {}, pr = 0;
    ws.forEach(function (w) { w.items.forEach(function (i) { var e = FD.EX[i.ex]; if (!e) return; var b = FE.best(e, i.sets.filter(function (s) { return s.ok && s.t !== 'w' && s.t !== 'l'; })); if (best[i.ex] && b > best[i.ex] * 1.001) pr++; best[i.ex] = Math.max(best[i.ex] || 0, b); }); });
    var o = []; [['🏋️', 'Einheiten', ws.length, [1, 10, 25, 50, 100, 200, 365]], ['🔥', 'Wochen in Folge', st, [2, 4, 8, 12, 26, 52]], ['🚚', 'Tonnen bewegt', ton, [10, 50, 100, 250, 500, 1000]], ['🏆', 'Bestleistungen', pr, [1, 10, 25, 50, 100, 250]], ['👟', 'Tage mit 10.000 Schritten', sd, [1, 10, 30, 100, 365]], ['⚖️', 'Mal gewogen', wg, [7, 30, 100, 365]]]
      .forEach(function (x) { var got = x[3].filter(function (g) { return x[2] >= g; }), next = x[3].filter(function (g) { return x[2] < g; })[0]; o.push({ e: x[0], n: x[1], v: x[2], got: got[got.length - 1] || 0, next: next || null }); });
    return o;
  };
})();
