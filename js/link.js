/* Verbindungen: Down (direkt über das Down-Konto), Yazio und Apple-Kalender (live über die Server-Funktion „zentrale“) */
(function () {
  'use strict';
  var L = HD.link = {};
  function uuid() { var b = new Uint8Array(16), s = '', i; crypto.getRandomValues(b); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128; for (i = 0; i < 16; i++) s += (i === 4 || i === 6 || i === 8 || i === 10 ? '-' : '') + (b[i] < 16 ? '0' : '') + b[i].toString(16); return s; }
  function q() { return HD.local('yq') || []; }
  function same(a, b) { return !!a && !!b && Object.keys(b).every(function (k) { return a[k] === b[k]; }); }
  function putIf(c, id, v) { if (!same(HD.get(c, id), v)) HD.put(c, id, v); }        /* nur echte Änderungen, sonst synchronisieren sich Geräte endlos */

  /* ================= Yazio: live über die Server-Funktion „zentrale“ ================= */
  L.YAZIO = 'https://app.yazio.com/'; L.DOWNAPP = 'https://maximal-ctrl.github.io/Down/';       /* öffnen auf dem iPhone die jeweilige App */
  L.yazio = function () { var s = HD.local('yz'); return s && s.stand ? s : null; };
  L.pending = function (d, art) { return q().filter(function (x) { return x.datum === d && x.art === art; }); };
  L.order = function (art, o, d) {
    if (!L.yazio()) return false; var n = new Date(), l = q();
    l.push(Object.assign({ id: uuid(), art: art, datum: d || HD.day(), zeit: HD.z(n.getHours()) + ':' + HD.z(n.getMinutes()) + ':' + HD.z(n.getSeconds()) }, o)); HD.local('yq', l); clearTimeout(t1); t1 = setTimeout(L.yazioSync, 1200); return true;
  };
  /* mehrere Schlucke kurz hintereinander werden ein Auftrag; „vorher“ verhindert doppeltes Eintragen nach einem Verbindungsabbruch */
  L.water = function (ml, vorher, d) { var l = q(), o = !yBusy && l.filter(function (x) { return x.art === 'wasser' && x.datum === d && !x.raus; })[0]; if (!o) return L.order('wasser', { ml: ml, vorher: vorher }, d); o.ml += ml; o.id = uuid(); HD.local('yq', l.filter(function (x) { return x !== o || x.ml; })); clearTimeout(t1); t1 = setTimeout(L.yazioSync, 1200); };
  var t1 = null, yBusy = null, yAgain = false, yErr = '', yCode = '', yLast = 0;
  async function fn(body) {
    var r, at = Date.now(); try { r = await api('/functions/v1/zentrale', { method: 'POST', body: body }); }
    catch (e) { if (e.off && Date.now() - at < 8000) { var da = await raw('/auth/v1/settings').then(function () { return true; }, function (x) { return !x.off; }); if (da) { var f = new Error('fehlt'); f.status = 404; throw f; } } throw e; }   /* ohne die Funktion blockt schon der Browser: ist Down selbst erreichbar, fehlt sie */
    if (r && r.fehler) { var e = new Error(r.fehler); e.code = r.code; e.erledigt = r.erledigt; throw e; } return r || {}; }
  L.titel = async function (url) { if (!ses()) throw new Error('nicht angemeldet'); return String((await fn({ was: 'titel', url: url })).titel || ''); };      /* Songtitel für Sender, die der Browser nicht direkt lesen darf */
  L.who = function () { var s = ses(); return s ? s.uid : ''; };
  L.konto = function (o) { return fn(Object.assign({ was: 'konto' }, o)); };                    /* gemeinsames YouTube- und Twitch-Konto, siehe video.js */
  L.spotify = function (o) { return fn(Object.assign({ was: 'spotify' }, o)); };                /* gemeinsame Spotify-Anmeldung, siehe musik.js */
  function fnErr(e) { return e.status === 404 ? 'Die Server-Funktion fehlt noch (Anleitung, Abschnitt 4)' : e.message; }
  L.yazioSync = function () {
    if (!ses()) return Promise.resolve(); if (yBusy) { yAgain = true; return yBusy; }
    yBusy = (async function () {
      var l = q(), s = HD.local('yz') || {}, voll = s.vollAm !== HD.day() || !s.serie; yLast = Date.now(); l.forEach(function (x) { x.raus = 1; }); HD.local('yq', l);   /* ab jetzt nicht mehr verändern, er könnte schon angekommen sein */
      try { var r = await fn({ was: 'yazio', heute: HD.day(), voll: voll, auftraege: l }); yErr = yCode = ''; takeYazio(r, voll); }
      catch (e) { if (e.erledigt) done(e.erledigt); yCode = e.status === 404 ? 'fn' : e.code || ''; yErr = fnErr(e); }
    })().then(function () { yBusy = null; if (HD.emit) HD.emit('link'); if (yAgain) { yAgain = false; return L.yazioSync(); } }); return yBusy;
  };
  L.refresh = function () { return L.yazioSync(); };
  function done(m) { var bad = [], rest = q().filter(function (x) { var r = m[x.id]; if (r && r !== 'ok') bad.push(r); return !r; }); HD.local('yq', rest); if (bad.length) HD.toast('Yazio hat einen Eintrag nicht angenommen: ' + bad[0]); }
  function takeYazio(r, voll) {
    done(r.erledigt || {}); var o = HD.local('yz') || {}, tage = {}, ab = HD.addDays(HD.day(), -14), pr = {}, zu;
    [o.tage || {}, r.tage || {}].forEach(function (m) { Object.keys(m).forEach(function (d) { if (d >= ab) tage[d] = m[d]; }); });
    zu = (r.zuletzt || []).concat(o.zuletzt || []).filter(function (x, i, a) { return a.indexOf(x) === i; }).slice(0, 60); zu.forEach(function (i) { var x = (r.produkte || {})[i] || (o.produkte || {})[i]; if (x) pr[i] = x; });
    HD.local('yz', { stand: Date.now(), vollAm: voll ? HD.day() : o.vollAm, serie: r.serie || o.serie || (voll ? [] : undefined), tage: tage, zuletzt: zu, produkte: pr, gewicht: Object.assign({}, o.gewicht, r.gewicht) });
    Object.keys(r.tage || {}).forEach(function (d) {
      var x = r.tage[d]; if (x.kcal > 0) putIf('health', d, { kcal: x.kcal, p: x.p, c: x.c, f: x.f }); else if (HD.get('health', d)) HD.del('health', d);
      if ((x.wasser > 0 || HD.get('water', d)) && !L.pending(d, 'wasser').length) putIf('water', d, { ml: x.wasser });
      if (x.schritte > ((HD.get('steps', d) || {}).n || 0)) putIf('steps', d, { n: x.schritte });
    });
    Object.keys(r.gewicht || {}).forEach(function (d) { if (!L.pending(d, 'gewicht').length) putIf('weights', d, { kg: r.gewicht[d] }); });
  }
  function ago(t) { var m = Math.round((Date.now() - t) / 6e4); return m < 1 ? 'gerade eben' : m < 90 ? 'vor ' + m + ' min' : m < 2880 ? 'vor ' + Math.round(m / 60) + ' Stunden' : 'vor ' + Math.round(m / 1440) + ' Tagen'; }
  L.state = function () {
    var s = L.yazio(); if (!ses()) return { on: !!s, bad: true, text: 'Verbinde zuerst dein Down-Konto' }; if (yErr) return { on: !!s, bad: true, text: yErr + (s ? ' · Stand ' + ago(s.stand) : '') };
    if (!s) return { on: false, text: yBusy ? 'Wird geladen …' : 'Nicht verbunden' }; return { on: true, text: q().length ? 'Wird an Yazio übertragen …' : 'Live · ' + ago(s.stand) };
  };
  /* Tage in Folge mit Einträgen in Yazio; heute zählt erst, wenn etwas drinsteht */
  L.eatStreak = function () {
    var s = L.yazio(); if (!s) return null; var m = {}, n = 0, d = HD.day(); (s.serie || []).forEach(function (x) { m[x] = 1; });
    Object.keys(s.tage || {}).forEach(function (x) { if (s.tage[x].kcal > 0) m[x] = 1; else delete m[x]; }); if (!m[d]) d = HD.addDays(d, -1);
    while (m[d]) { n++; d = HD.addDays(d, -1); } return n;
  };
  L.day = function (d) { var s = L.yazio(); return s && s.tage[d] || null; };
  /* Gewicht eintragen: hier merken und an Yazio weitergeben */
  L.weigh = function (kg, d) { kg = Math.round(kg * 10) / 10; HD.put('weights', d, { kg: kg }); L.order('gewicht', { kg: kg }, d); if (ses()) { var w = HD.local('dw') || {}; w[d] = kg; HD.local('dw', w); later(); } };
  L.foods = function (d) {
    var s = L.yazio(), l = s && s.tage && s.tage[d] && s.tage[d].essen || [], have = {}; l.forEach(function (x) { have[x.id] = 1; });
    return l.concat(L.pending(d, 'essen').filter(function (x) { return !have[x.id]; }).map(function (x) { return { n: x.n, k: x.k, p: x.p, c: x.c, f: x.f, g: x.g || 0, m: x.mahlzeit, wait: 1 }; }));
  };
  /* Tagesziel in Yazio: Änderungen dort gelten hier sofort, Änderungen vom Coach gehen als Auftrag dorthin */
  /* Yazio schlägt verbrannte Kalorien auf das Tagesziel auf. „kcal“ ist hier das eigentliche Ziel, „plus“ die Bewegung dieses Tages. */
  L.ziel = function (d) { var x = L.day(d), z = x && x.ziel; if (!z || !(z.kcal > 0)) return null; var plus = z.plus != null ? z.plus : x.sport || 0; return { kcal: Math.round(z.kcal - plus), p: z.p, c: z.c, f: z.f, plus: Math.round(plus) }; };
  function lastGoal() { var s = L.yazio(), t = s && s.tage || {}, td = HD.day(), d = Object.keys(t).filter(function (x) { return x <= td && t[x].ziel && t[x].ziel.kcal > 0; }).sort().pop(); return d ? L.ziel(d) : null; }
  L.goalWait = function () { return q().filter(function (x) { return x.art === 'ziel'; }).pop() || null; };
  L.goal = function () { return L.goalWait() || lastGoal(); };
  L.setGoal = function (g) { HD.local('yq', q().filter(function (x) { return x.art !== 'ziel' || x.raus; })); var ok = L.order('ziel', { kcal: g.kcal, p: g.p, c: g.c, f: g.f }); if (ok) HD.emit('link'); return ok; };
  /* Wann hat sich das Ziel zuletzt geändert (14 Tage)? */
  L.goalChange = function () { var s = L.yazio(), t = s && s.tage || {}, l = Object.keys(t).filter(function (x) { return t[x].ziel && t[x].ziel.kcal > 0; }).sort(), i; for (i = l.length - 1; i > 0; i--) { var a = L.ziel(l[i - 1]), b = L.ziel(l[i]); if (['kcal', 'p', 'c', 'f'].some(function (k) { return Math.abs(a[k] - b[k]) > 1; })) return { d: l[i], alt: a, neu: b }; } return null; };
  L.recent = function () { var s = L.yazio() || {}; return (s.zuletzt || []).filter(function (i) { return s.produkte && s.produkte[i]; }).map(function (i) { var p = s.produkte[i]; return { pid: i, n: p.n, b: p.b, k: p.k, p: p.p, c: p.c, f: p.f, g: 100, u: '100 g' }; }); };

  /* ================= Down: direkt über dein Down-Konto (Supabase) ================= */
  var D = window.DOWN, table = null, toFe = {}, toDn = {}, dState = '', busy = null, again = false, dt = null;
  D.map.split(',').forEach(function (p) { p = p.split(' '); toFe[p[1]] = p[0]; if (!toDn[p[0]]) toDn[p[0]] = p[1]; });
  function txt(x, n) { return String(x == null ? '' : x).slice(0, n || 80); }
  function day(x) { return /^\d{4}-\d\d-\d\d$/.test(x); }
  function n(x) { return x === '' || x == null ? null : HD.num(String(x)); }
  function slug(t) { return 'x-' + t.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/¼/g, '14').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function look(id) { if (!table) { table = {}; D.ex.split('\n').forEach(function (l) { var a = l.split('|'); table[a[3] || slug(a[0])] = a; }); } return table[id]; }
  /* Übung aus Down, die Formkurve nicht hat: einmal anlegen, damit Verlauf und Steigerung funktionieren */
  function reg(id, own) {
    if (toFe[id]) return toFe[id]; var k = 'dn_' + id; if (FD.EX[k]) return k; var a = look(id) || own; if (!a || !a[1]) return null; var sec = a[2] === 't';
    FD.EX[k] = { id: k, name: a[0], m: a[1], s: [], pat: '', eq: [], lo: sec ? 20 : 8, hi: sec ? 60 : 12, inc: sec ? 0 : 2.5, comp: false, avoid: [], cues: ['Technik und Ausführung findest du in Down'], err: 'Mehr Gewicht auf Kosten der Technik', sec: sec, own: 1, off: 1 }; return k;
  }
  var OWNM = { brust: 'chest', ruecken: 'lats', unterer_ruecken: 'hams', trapez: 'upback', schultern: 'fdelt', bizeps: 'biceps', trizeps: 'triceps', unterarme: 'forearm', bauch: 'abs', quadrizeps: 'quads', beinbeuger: 'hams', gesaess: 'glutes', adduktoren: 'quads', waden: 'calves', ganzkoerper: 'glutes' };
  function regAll() { var own = {}; HD.all('dnex').forEach(function (x) { own[x.id] = [x.n, x.m, x.t]; }); HD.all('workouts').forEach(function (w) { if (w.down) w.items.forEach(function (i) { if (i.ex.indexOf('dn_') === 0) reg(i.ex.slice(3), own[i.ex.slice(3)]); }); }); }
  regAll(); HD.on(function (s) { if (s === 'sync' || s === 'tab') regAll(); });

  /* ---------- Anmeldung: das Passwort wird nie gespeichert, nur das Zugangs-Token auf diesem Gerät ---------- */
  function ses() { return HD.local('dnauth') || null; }
  function keep(j) { HD.local('dnauth', { a: j.access_token, r: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, uid: j.user.id, mail: j.user.email }); }
  async function raw(path, o) {
    o = o || {}; var h = { apikey: D.key }; if (o.tok) h.Authorization = 'Bearer ' + o.tok; if (o.body) h['Content-Type'] = 'application/json'; if (o.back) h.Prefer = 'return=representation'; var r;
    try { r = await fetch(D.url + path, { method: o.method || 'GET', headers: h, body: o.body ? JSON.stringify(o.body) : undefined, cache: 'no-store' }); } catch (e) { var x = new Error('Keine Verbindung zu Down'); x.off = 1; throw x; }
    var t = await r.text(), j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { j = null; }
    if (!r.ok) { var m = j && (j.error_code || j.msg || j.message || j.error_description) || '', y = new Error(/invalid.*(cred|login)/i.test(m) ? 'E-Mail oder Passwort falsch' : /not.confirmed/i.test(m) ? 'Bestätige zuerst deine E-Mail in Down' : 'Down antwortet mit Fehler ' + r.status); y.status = r.status; throw y; }
    return j;
  }
  async function api(path, o, twice) {
    var s = ses(); if (!s) throw new Error('Nicht angemeldet');
    if (twice || s.exp - 6e4 < Date.now()) {
      try { keep(await raw('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: s.r } })); }
      catch (e) { if (e.status === 400 || e.status === 401 || e.status === 403) { HD.local('dnauth', null); throw new Error('Bitte neu bei Down anmelden'); } throw e; }
    }
    try { return await raw(path, Object.assign({ tok: ses().a }, o)); } catch (e) { if (e.status === 401 && !twice) return api(path, o, true); throw e; }
  }
  L.login = async function (mail, pw) { keep(await raw('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: mail, password: pw } })); HD.local('dn', null); await L.downSync(); if (dState) throw new Error(dState); cRev = 0; cStop = 0; cloud(); L.yazioSync(); L.kalSync(); };
  L.logout = function () { var s = ses(); HD.local('dnauth', null); HD.local('dn', null); HD.local('dq', null); ['dnj', 'dj', 'dw', 'yz', 'yq', 'kal', 'kq', 'dps'].forEach(function (k) { HD.local(k, null); }); dState = yErr = yCode = kErr = ''; if ((HD.local('spt') || {}).g) HD.local('spt', null); if (s) raw('/auth/v1/logout?scope=local', { method: 'POST', tok: s.a }).catch(function () {}); };
  L.down = function () { return ses() ? HD.local('dn') || { rev: 0, n: 0, at: 0 } : null; };
  L.downText = function () { var s = L.down(); if (!s) return dState || 'Nicht verbunden'; if (dState) return dState; if (!s.at) return 'Wird geladen …'; var m = Math.round((Date.now() - s.at) / 6e4); return s.n + (s.n === 1 ? ' Training' : ' Trainings') + ' · abgeglichen ' + (m < 2 ? 'gerade eben' : m < 90 ? 'vor ' + m + ' min' : 'vor ' + Math.round(m / 60) + ' Stunden'); };

  /* ---------- Lesen ---------- */
  function dayFor(items) {                                     /* Welche geplante Einheit war das? Mindestens die halbe Übungsliste muss passen */
    var pl = FE.plan(), best = '', hi = 0.49; if (!pl) return '';
    pl.days.forEach(function (d) { var c = d.items.filter(function (i) { return items.some(function (x) { return x.ex === i.ex; }); }).length / Math.max(1, d.items.length); if (c > hi) { hi = c; best = d.id; } }); return best;
  }
  function put(c, id, v) { if (JSON.stringify(HD.get(c, id)) !== JSON.stringify(v)) HD.put(c, id, v); }
  L.takeDown = function (d) {
    if (!d || !Array.isArray(d.workouts)) throw new Error('Down hat noch keine Daten im Konto. Öffne Down einmal und melde dich dort an.');
    var unit = d.unit || 'kg', own = {}, seen = {}, cnt = 0, pl = FE.plan(), train = {}, card = {};
    (d.customExercises || []).forEach(function (x) { own[x.id] = [txt(x.name), OWNM[x.muscle] || '', x.type]; if (x.type !== 'c' && OWNM[x.muscle]) put('dnex', x.id, { n: txt(x.name), m: OWNM[x.muscle], t: x.type }); });
    d.workouts.forEach(function (w) {
      var st = +w.start; if (!(st > 1e12)) return; var items = [], km = 0;
      (w.exercises || []).forEach(function (u) {
        var id = reg(u.exId, own[u.exId]), lb = (u.unit || unit) === 'lbs' ? 0.45359237 : 1; if (!id) { (u.sets || []).forEach(function (s) { km += n(s.dist) || 0; }); return; }
        var e = FD.EX[id], left = (u.sets || []).some(function (s) { return s.side === 'L'; });
        var sets = (u.sets || []).filter(function (s) { return !(left && s.side === 'R'); }).map(function (s) {
          var r = Math.round(n(e.sec ? s.time : s.reps) || 0), kg = n(s.weight), rpe = n(s.rpe); if (!(r > 0 && r < 5000)) return null;
          var o = { t: s.type === 'W' ? 'w' : s.type === 'D' ? 'd' : 'n', r: r, ok: 1 }; if (e.inc && kg !== null && kg >= 0) o.kg = Math.round(kg * lb * 100) / 100; if (rpe) o.rir = Math.max(0, Math.min(4, Math.round(10 - rpe))); else if (s.type === 'F') o.rir = 0; return o;
        }).filter(Boolean);
        if (sets.length) items.push({ ex: id, lo: e.lo, hi: e.hi, rest: e.comp ? 150 : 75, note: txt(u.note, 200), sets: sets });
      });
      var id = 'dn' + txt(w.id, 60), old = HD.get('workouts', id), rd = /^hz-/.test(w.routineId || '') && pl && pl.days.some(function (x) { return x.id === w.routineId.slice(3); }) ? w.routineId.slice(3) : '';
      var v = { name: txt(w.name) || 'Training', dayId: rd || (old && old.dayId) || dayFor(items), date: HD.day(new Date(st)), start: st, end: Math.max(st, +w.end || st + 36e5), items: items, down: 1 }; if (!items.length) v.cardio = { km: Math.round(km * 100) / 100 }; if (old && old.rate) v.rate = old.rate;
      seen[id] = 1; cnt++; train[v.date] = (train[v.date] || 0) + 1; put('workouts', id, v);
    });
    (d.activities || []).forEach(function (a) { var st = +a.ts; if (!(st > 1e12)) return; var id = 'dna' + txt(a.id, 60), dd = HD.day(new Date(st)); seen[id] = 1; card[dd] = (card[dd] || 0) + 1; put('workouts', id, { name: txt(a.name) || 'Cardio', dayId: '', date: dd, start: st, end: st + (n(a.dur) || 0) * 6e4, items: [], down: 1, cardio: { km: n(a.dist) || 0 } }); });
    HD.all('workouts').forEach(function (w) { if (w.down && !seen[w.id]) HD.del('workouts', w.id); });
    var dj = {}, jw = HD.local('dj') || {}, jo0 = HD.local('dnj') || {}; (d.journal || []).forEach(function (x) { if (day(x.id) && (x.mood || x.text || x.photo)) dj[x.id] = { m: +x.mood || 0, t: txt(x.text, 4000), f: x.photo ? 1 : 0 }; });
    Object.keys(jw).forEach(function (x) { if (jo0[x]) dj[x] = jo0[x]; }); HD.local('dnj', dj);          /* Tagebuch bleibt auf dem Gerät, es geht nicht in den GitHub-Sync */
    if (Array.isArray(d.habits)) {
      var hk = {}, log = {}, wait = HD.local('dq') || {}, jo = {}; (d.journal || []).forEach(function (x) { if (x.mood || x.text || x.photo) jo[x.id] = 1; });
      (d.habitLog || []).forEach(function (e) { var p = String(e.id).split('|'); if (day(p[1])) (log[p[0]] = log[p[0]] || {})[p[1]] = n(e.v) || 0; });
      d.habits.filter(function (h) { return !h.archived; }).forEach(function (h, i) {
        var id = 'dn' + txt(h.id, 60), l = h.auto === 'workout' ? train : h.auto === 'cardio' ? card : h.auto === 'journal' ? jo : log[h.id] || {}; hk[id] = 1;
        put('habits', id, { name: txt(h.name, 60), e: txt(h.icon, 8) || '✅', goal: h.kind === 'count' ? Math.max(1, Math.round(n(h.target)) || 1) : 1, days: h.mode !== 'week' && Array.isArray(h.days) && h.days.length < 7 ? h.days : null, per: h.mode === 'week' ? +h.perWeek || 1 : 0, quit: 0, tod: '', auto: '', since: HD.day(new Date(+h.created || Date.now())), o: 1000 + (h.order == null ? i : +h.order), ext: 'down', lock: h.auto ? 1 : 0 });
        var from = HD.addDays(HD.day(), -400); Object.keys(l).forEach(function (x) { if (x >= from && wait[h.id + '|' + x] === undefined) putIf('habitlog', x + '|' + id, { n: l[x] }); });
        HD.all('habitlog').forEach(function (e) { var p = e.id.split('|'); if (p[1] === id && e.n && !l[p[0]] && p[0] >= from && wait[h.id + '|' + p[0]] === undefined) HD.del('habitlog', e.id); });
      });
      HD.all('habits').forEach(function (h) { if (h.ext === 'down' && !hk[h.id]) HD.del('habits', h.id); });
    }
    var ys = L.yazio(), by = {}; (d.body || []).slice().sort(function (a, b) { return a.date - b.date; }).forEach(function (x) { var k = n(x.weight); if (k && +x.date > 1e12) by[HD.day(new Date(+x.date))] = k * (unit === 'lbs' ? 0.45359237 : 1); });
    Object.keys(by).forEach(function (x) { var k = Math.round(by[x] * 10) / 10; if (k > 25 && k < 350 && !(ys && ys.gewicht && ys.gewicht[x]) && !HD.get('weights', x)) HD.put('weights', x, { kg: k }); });
    return cnt;
  };

  /* ---------- Schreiben: immer auf dem neuesten Stand, nie blind überschreiben ---------- */
  async function change(fn) {
    var u = ses().uid;
    for (var i = 0; i < 4; i++) {
      var r = await api('/rest/v1/user_data?select=data,rev&user_id=eq.' + u), row = r && r[0]; if (!row || !row.data || !Array.isArray(row.data.workouts)) throw new Error('Down hat noch keine Daten im Konto. Öffne Down einmal und melde dich dort an.');
      if (fn(row.data) === false) return;
      var ok = await api('/rest/v1/user_data?user_id=eq.' + u + '&rev=eq.' + row.rev + '&select=rev', { method: 'PATCH', back: 1, body: { data: row.data, rev: row.rev + 1, updated_at: new Date().toISOString() } }); if (ok && ok.length) return;
    }
    throw new Error('Down wird gerade woanders geändert, ich versuche es gleich wieder');
  }
  async function flush() {
    var w = HD.local('dq') || {}, ks = Object.keys(w), jw = HD.local('dj') || {}, js = Object.keys(jw), bw = HD.local('dw') || {}, bs = Object.keys(bw); if (!ks.length && !js.length && !bs.length) return;
    await change(function (d) {
      var hs = d.habits || [], l = d.habitLog = d.habitLog || [], ch = false;
      ks.forEach(function (id) { if (!hs.some(function (h) { return h.id === id.split('|')[0]; })) return; var e = l.filter(function (x) { return x.id === id; })[0]; if ((e ? e.v || 0 : 0) === w[id]) return; ch = true; if (!e) l.push({ id: id, v: w[id] }); else if (!w[id] && !e.note) l.splice(l.indexOf(e), 1); else e.v = w[id]; });
      var jl = d.journal = d.journal || []; js.forEach(function (id) { var e = jl.filter(function (x) { return x.id === id; })[0], n = jw[id]; if (e && (e.mood || 0) === n.m && (e.text || '') === n.t) return; if (!e && !n.m && !n.t) return; ch = true; if (!e) { e = { id: id }; jl.push(e); } e.mood = n.m || null; e.text = n.t; e.ts = Date.now(); if (!e.mood && !e.text && !e.photo) jl.splice(jl.indexOf(e), 1); });
      var bl = d.body = d.body || [], lb = d.settings && d.settings.unit === 'lbs'; bs.forEach(function (x) { var id = 'hz-' + x, e = bl.filter(function (y) { return y.id === id; })[0], v = lb ? Math.round(bw[x] / 0.45359237 * 10) / 10 : bw[x]; if (e && e.weight === v) return; ch = true; if (e) e.weight = v; else bl.push({ id: id, date: x === HD.day() ? Date.now() : HD.date(x).getTime() + 288e5, weight: v }); });
      return ch;
    });
    [['dq', w], ['dj', jw], ['dw', bw]].forEach(function (p) { var x = HD.local(p[0]) || {}; Object.keys(p[1]).forEach(function (k) { if (JSON.stringify(x[k]) === JSON.stringify(p[1][k])) delete x[k]; }); HD.local(p[0], x); });
  }
  function later() { clearTimeout(dt); dt = setTimeout(L.downSync, 900); }
  L.diary = function () { return HD.local('dnj') || {}; };
  L.write = function (d, m, t) { if (!ses()) return HD.toast('Melde dich zuerst bei Down an'); var o = L.diary(), v = { m: m, t: t, f: (o[d] || {}).f || 0 }; if (m || t || v.f) o[d] = v; else delete o[d]; HD.local('dnj', o); var w = HD.local('dj') || {}; w[d] = { m: m, t: t }; HD.local('dj', w); later(); };
  async function pull() {
    var u = ses().uid, r = await api('/rest/v1/user_data?select=rev&user_id=eq.' + u), s = HD.local('dn') || {}; if (r && r[0] && r[0].rev === s.rev) { s.at = Date.now(); HD.local('dn', s); return; }
    var p = function (k) { return k + ':data->' + k; };        /* nur was gebraucht wird, Fotos und Beiträge bleiben drüben */
    r = await api('/rest/v1/user_data?select=rev,' + ['workouts', 'activities', 'habits', 'habitLog', 'body', 'customExercises', 'journal'].map(p).join(',') + ',unit:data->settings->unit&user_id=eq.' + u); var d = r && r[0]; if (!d) throw new Error('Down hat noch keine Daten im Konto. Öffne Down einmal und melde dich dort an.');
    HD.local('dn', { rev: d.rev, n: L.takeDown(d), at: Date.now() }); 
  }
  L.downSync = function () {
    if (!ses()) return Promise.resolve(); if (busy) { again = true; return busy; }
    busy = (async function () { try { await flush(); await pull(); await planSync(); dState = ''; } catch (e) { dState = e.message || 'Down-Abgleich fehlgeschlagen'; } })().then(function () { busy = null; if (again) { again = false; return L.downSync(); } }); return busy;
  };
  var tap0 = HD.habitTap;
  HD.habitTap = function (h, d, step) {
    if (h.ext !== 'down') return tap0(h, d, step); if (!ses()) return HD.toast('Melde dich zuerst bei Down an'); if (h.lock) return HD.toast('Hakt sich in Down von selbst ab');
    tap0(h, d, step); var w = HD.local('dq') || {}; w[h.id.slice(2) + '|' + d] = HD.habitRaw(h, d); HD.local('dq', w); later();
  };
  /* Takt, nur solange die Seite sichtbar ist: Down alle 10 s (winzige Abfrage), Yazio alle 2 bis 5 min, Kalender jede Minute; nachts seltener */
  var start0 = HD.startSync, kLast = 0;
  HD.startSync = function (s) {
    start0(s); var all = function () { if (document.hidden) return; cloud(); L.downSync(); if (Date.now() - yLast > 15e3) L.yazioSync(); L.kalSync(); }; all();
    var dz = 0; setInterval(function () { if (!document.hidden && !(HD.video && HD.video.on() && ++dz % 6)) L.downSync(); }, 10000); setInterval(function () { if (!document.hidden) cloud(); }, 45000);
    setInterval(function () {
      if (document.hidden || !ses()) return; var h = new Date().getHours(), nacht = h < 6, stopp = /fehlt|login|fremd|fn/.test(yCode), y = nacht || stopp ? 18e5 : L.fast ? 12e4 : 3e5;
      if (Date.now() - yLast > y || (q().length && Date.now() - yLast > 3e4 && !stopp)) L.yazioSync(); if (Date.now() - kLast > (nacht || kStop ? 18e5 : 6e4)) L.kalSync();
    }, 15000);
    document.addEventListener('visibilitychange', all); window.addEventListener('online', all);
  };
  L.soonYazio = function () { if (ses() && Date.now() - yLast > 2e4 && !/fehlt|login|fremd|fn/.test(yCode)) L.yazioSync(); };

  /* ================= Apple-Kalender ================= */
  var kBusy = null, kAgain = false, kErr = '', kStop = false;
  function kq() { return HD.local('kq') || []; }
  L.kal = function () { var k = HD.local('kal'); return k && k.stand ? k : null; };
  L.kalText = function () { var k = L.kal(); if (!ses()) return 'Verbinde zuerst dein Down-Konto'; if (kErr) return kErr; return !k ? 'Nicht verbunden' : kq().length ? 'Wird übertragen …' : 'Live · ' + ago(k.stand); };
  L.kalSync = function () {
    if (!ses()) return Promise.resolve(); if (kBusy) { kAgain = true; return kBusy; }
    kBusy = (async function () {
      var k = HD.local('kal') || {}, l = kq(), t = HD.day(), tags = {}; kLast = Date.now(); if (k.tag === t) (k.kals || []).forEach(function (x) { tags[x.url] = x.tag; });
      try {
        var z = 'Europe/Berlin'; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || z; } catch (e) { }
        var r = await fn({ was: 'kalender', von: HD.addDays(t, -40), bis: HD.addDays(t, 370), zone: z, tags: tags, auftraege: l }), ev = {}; kErr = ''; kStop = false; kDone(r.erledigt || {});
        r.kalender.forEach(function (x) { ev[x.url] = r.termine[x.url] || (k.ev || {})[x.url] || []; }); HD.local('kal', { stand: Date.now(), tag: t, kals: r.kalender, ev: ev });
      } catch (e) { if (e.erledigt) kDone(e.erledigt); kErr = fnErr(e); kStop = e.status === 404 || /fehlt|login|fremd/.test(e.code || ''); }
    })().then(function () { kBusy = null; HD.emit('link'); if (kAgain) { kAgain = false; return L.kalSync(); } }); return kBusy;
  };
  function kDone(m) { var bad = []; HD.local('kq', kq().filter(function (x) { var r = m[x.id]; if (r && r !== 'ok') bad.push(r); return !r; })); if (bad.length) HD.toast(bad[0]); }
  L.kalOrder = function (o) { o.id = uuid(); HD.local('kq', kq().concat([o])); HD.emit('link'); L.kalSync(); };
  /* alle Apple-Termine samt noch nicht übertragener Änderungen, in der Form der eigenen Termine */
  L.kalEvents = function () {
    var k = L.kal(), o = [], w = kq(), gone = {}; if (!k) return o; w.forEach(function (x) { if (x.href) gone[x.href] = 1; });
    var f = function (x, kal, wait) { return { id: 'ap:' + (x.id || ''), ap: 1, t: x.t, e: HD.guessIcon(x.t), date: x.d, time: x.z || '', end: x.ed || x.d, ez: x.ez || '', ort: x.ort || '', notiz: x.notiz || '', kal: kal, href: x.href, etag: x.etag, fest: x.fest || '', wait: wait }; };
    k.kals.forEach(function (c) { (k.ev[c.url] || []).forEach(function (x) { if (!gone[x.href]) o.push(f(x, c.url)); }); }); w.forEach(function (x) { if (x.art !== 'weg') o.push(f(x, x.kal, 1)); }); return o;
  };
  var on0 = HD.eventsOn, kc = null, kcAt = 0;
  function byDay() { var v = (L.kal() || {}).stand + '|' + kq().length; if (kcAt !== v) { kcAt = v; kc = {}; L.kalEvents().forEach(function (e) { for (var d = e.date, i = 0; d <= e.end && i < 400; d = HD.addDays(d, 1), i++) (kc[d] = kc[d] || []).push(i ? Object.assign({}, e, { time: '', mehr: 1 }) : e); }); } return kc; }
  HD.upcoming = (function (up0) { return function (n) { var t = HD.day(); return up0.call(HD, n).filter(function (x) { return !x.e.mehr || (x.d || x.date) === t; }); }; })(HD.upcoming);
  HD.eventsOn = function (d, all) { return on0(d, all).concat(byDay()[d] || []).sort(function (a, b) { return (a.time || '') < (b.time || '') ? -1 : (a.time || '') > (b.time || '') ? 1 : 0; }); };

  /* Einheiten mit Zielgewichten als Pläne in Down ablegen (überschreibt nur Pläne, die von hier kommen, erkennbar an „hz-“) */
  function rid(g) { return 'hz-' + txt(g.id || 'frei', 40).replace(/[^\w-]/g, ''); }
  function goal(g) { var dl = FE.isDeload(); return g.items.map(function (i) { return { i: i, e: FD.EX[i.ex], s: FE.next(i, dl).sets }; }).filter(function (x) { return x.e; }); }
  function core(ex) { return JSON.stringify(ex.map(function (x) { return [x.exId, x.note || '', x.sets.map(function (s) { return [s.weight || '', s.reps || '', s.time || '']; })]; })); }
  function lay(d, gs, all) {
    var uid = function () { return HD.uid().replace(/[^\w-]/g, ''); }, ch = false, rs = d.routines = d.routines || [], neu = [];
    gs.forEach(function (g) {
      var ex = goal(g).map(function (q) {
        var i = q.i, e = q.e, x = toDn[i.ex] || (i.ex.indexOf('dn_') === 0 ? i.ex.slice(3) : null);
        if (!x) { x = 'c-hz-' + i.ex; d.customExercises = d.customExercises || []; if (!d.customExercises.some(function (c) { return c.id === x; })) { ch = true; d.customExercises.push({ id: x, name: e.name, muscle: Object.keys(OWNM).filter(function (k) { return OWNM[k] === e.m; })[0] || (e.m === 'sdelt' || e.m === 'rdelt' ? 'schultern' : 'ganzkoerper'), secondary: [], equipment: 'Sonstiges', type: e.sec ? 't' : e.inc ? 'w' : 'b', custom: true }); } }
        return { exId: x, note: i.note || '', unilateral: false, ss: null, unit: 'kg', sets: q.s.map(function (s) { return { id: uid(), type: 'N', side: null, weight: s.kg ? String(s.kg) : '', reps: e.sec ? '' : String(s.r), time: e.sec ? String(s.r) : '', dist: '', dur: '', done: false }; }) };
      });
      var id = rid(g), k = rs.map(function (r) { return r.id; }).indexOf(id), old = rs[k]; if (old && old.name === g.name && core(old.exercises || []) === core(ex)) return; ch = true;
      if (old) rs[k] = Object.assign({}, old, { name: g.name, exercises: ex }); else neu.push({ id: id, name: g.name, createdAt: Date.now(), exercises: ex });
    });
    if (neu.length) rs = d.routines = neu.concat(rs);                               /* neue Pläne nach vorn, damit Down sie gleich auf der Startseite zeigt */
    if (all) { var ids = gs.map(rid).concat('hz-frei'), rest = rs.filter(function (r) { return !/^hz-/.test(r.id) || ids.indexOf(r.id) > -1; }); if (rest.length !== rs.length) { ch = true; d.routines = rest; } }
    return ch;
  }
  L.sendPlan = async function (g) { await change(function (d) { return lay(d, [g], false); }); };
  /* Der ganze Coach-Plan liegt immer aktuell in Down: nach jedem Training mit den neuen Zielgewichten */
  async function planSync() {
    var p = FE.prof(), pl = FE.plan(); if (!p || !pl || p.track === 'own' || !pl.days.length) return;
    var sig = JSON.stringify(pl.days.map(function (g) { return [rid(g), g.name, goal(g).map(function (x) { return [x.i.ex, x.i.note || '', x.s.map(function (s) { return [s.kg || 0, s.r]; })]; })]; })); if (HD.local('dps') === sig) return;
    await change(function (d) { return lay(d, pl.days, true); }); HD.local('dps', sig);
  }
  L.planInDown = function () { return !!ses() && !!HD.local('dps') && !!FE.plan(); };

  /* ================= Alle Geräte auf demselben Stand: Plan, Habits, Streak … über die Server-Funktion ================= */
  var cRev = 0, cBusy = false, cDirty = false, cStop = 0, cT = null, cAt = 0, cErr = '';
  async function cloud() {
    if (!ses() || cBusy || Date.now() < cStop) return; cBusy = true;
    try {
      var r = await fn({ was: 'stand', rev: cRev }); if (r.rev === undefined) throw new Error('fehlt'); if (r.db && HD.merge(r.db)) cDirty = true; cRev = r.rev;
      for (var i = 0; cDirty && i < 4; i++) { cDirty = false; r = await fn({ was: 'stand', rev: cRev, db: JSON.parse(HD.exportData()).db }); cRev = r.rev; if (r.konflikt && HD.merge(r.db || {})) cDirty = true; }
      cAt = Date.now(); cErr = '';
    } catch (e) { cDirty = true; cErr = e.off ? 'Offline' : e.message; cStop = Date.now() + (e.off ? 2e4 : 3e5); }
    cBusy = false; if (cDirty && !cErr) more();
  }
  function more() { clearTimeout(cT); cT = setTimeout(cloud, 2500); }
  L.cloud = cloud; L.cloudText = function () { return !ses() ? 'Verbinde zuerst dein Down-Konto' : cErr ? cErr : cAt ? 'Alle Geräte gleich · ' + ago(cAt) : 'Wird abgeglichen …'; };
  HD.on(function (s) { if (s === 'put' || s === 'del') { cDirty = true; if (ses()) more(); } });

  /* ================= Auswertung: Was sagt der Coach? ================= */
  FE.advice = function () {
    var o = [], p = FE.prof(), t = FE.target(), td = HD.day(), i, pl = FE.plan(); if (!p || !t || !pl) return o;
    var add = function (w, e, h, x, a) { o.push({ w: w, e: e, h: h, x: x, a: a }); }, c = FE.checkin(), fr = FE.foodReport();
    var avg = function (a) { return a.reduce(function (s, v) { return s + v; }, 0) / a.length; }, now = FE.intake(td), hr = new Date().getHours();
    if (fr.n >= 3) {
      var d = fr.k - fr.zk, more = c.weekly < c.goal, off = Math.abs(d) > fr.zk * 0.07;
      if (fr.p < fr.zp * 0.9) add(9, '🥩', 'Mehr Protein', 'Im Schnitt ' + fr.p + ' g statt ' + fr.zp + ' g am Tag. Es fehlen etwa ' + (fr.zp - fr.p) + ' g, zum Beispiel ' + HD.nf((fr.zp - fr.p) / 0.12 / 10) + '0 g Magerquark.');
      if (c.verdict && c.verdict !== 'track' && (more || !FE.guard(p))) add(10, '⚖️', more ? 'Iss etwas mehr' : 'Iss etwas weniger', 'Dein Trend liegt bei ' + HD.nf(c.weekly, 2) + ' kg pro Woche, geplant sind ' + HD.nf(c.goal, 2) + '. ' + (off && (d < 0) === more ? 'Du liegst im Schnitt ' + HD.nf(Math.abs(d)) + ' kcal ' + (d < 0 ? 'unter' : 'über') + ' deinem Ziel, triff zuerst das.' : 'Lass dein Ziel neu berechnen, ich trage es auf Wunsch in Yazio ein.'), ['Neu berechnen', 'gnew']);
      else if (off && (d < 0 || !FE.guard(p))) add(7, '🎯', d < 0 ? 'Du isst unter Plan' : 'Du isst über Plan', 'Die letzten Tage im Schnitt ' + HD.nf(Math.abs(d)) + ' kcal ' + (d < 0 ? 'zu wenig' : 'zu viel') + '.', ['Analyse', 'tab:food']);
      else if (fr.state === 'gut') add(5, '🥗', 'Ernährung auf Kurs', 'Im Schnitt ' + HD.nf(fr.k) + ' kcal und ' + fr.p + ' g Protein. Weiter so.', ['Analyse', 'tab:food']);
    } else add(5, '🍽️', 'Mir fehlen Ernährungsdaten', fr.text);
    var gc = p.src === 'yazio' && L.goalChange(); if (gc && HD.diff(gc.d, td) <= 1) add(6, '🔄', 'Dein Tagesziel ist neu', HD.nf(gc.neu.kcal) + ' kcal, ' + gc.neu.p + ' g Protein, ' + gc.neu.c + ' g Kohlenhydrate, ' + gc.neu.f + ' g Fett (vorher ' + HD.nf(gc.alt.kcal) + ' kcal und ' + gc.alt.p + ' g Protein).', ['Ansehen', 'tab:food']);
    if (t.zuTief) add(9, '🛟', 'Dein Ziel in Yazio ist zu niedrig', 'Mit ' + HD.nf(t.zuTief) + ' kcal rechne ich nicht, das ist zu wenig für dich. Ich nehme ' + HD.nf(t.kcal) + ' kcal.', ['Ansehen', 'gnew']);
    if (c.verdict === undefined || c.weekly === null) add(4, '⚖️', 'Wiege dich öfter', 'Drei- bis viermal pro Woche morgens reicht, dann erkenne ich deinen Trend.', ['Wiegen', 'weigh']);
    if (hr >= 15 && now.any && t.p - now.p > 25) add(6, '🥛', 'Heute noch ' + (t.p - now.p) + ' g Protein', 'Dazu bleiben dir ' + HD.nf(Math.max(0, FE.dayGoal(td).kcal - now.kcal)) + ' kcal.');
    var lw = FE.weekDone(HD.addDays(td, -7)); if (pl.created <= HD.addDays(HD.monday(td), -7) && lw < pl.days.length) add(lw < pl.days.length - 1 ? 8 : 5, '📅', lw + ' von ' + pl.days.length + ' Einheiten letzte Woche', lw < pl.days.length - 1 ? 'Wenn das öfter passiert, ist ein Plan mit weniger Tagen besser als ausgefallene Einheiten.' : 'Fast komplett. Eine nachgeholte Einheit zählt genauso.');
    var st = Object.keys(FD.EX).filter(FE.stalled); if (st.length) add(8, '🧱', FD.EX[st[0]].name + ' stockt', 'Seit drei Einheiten kein Fortschritt' + (st.length > 1 ? ', dazu ' + (st.length - 1) + ' weitere Übungen' : '') + '. Prüfe Schlaf, Essen und Pausen. Sonst tausche die Übung.', ['Ansehen', 'exd:' + st[0]]);
    var s = FE.strength(42); if (s !== null && s >= 2) add(3, '💪', 'Deine Kraft steigt', 'Plus ' + HD.nf(s, 1) + ' % in sechs Wochen. Mach so weiter.');
    if (hr >= 14 && FE.water(td) < FE.waterGoal() * 0.4) add(4, '💧', 'Trink etwas', 'Bisher ' + HD.nf(FE.water(td) / 1000, 2) + ' von ' + HD.nf(FE.waterGoal() / 1000, 2) + ' l.');
    var dy = L.diary(), mo = [], tr = [], ru = []; Object.keys(dy).forEach(function (x) { var m = dy[x].m; if (!m) return; if (HD.diff(x, td) < 7) mo.push(m); if (HD.diff(x, td) < 60) (FE.onDay(x).length ? tr : ru).push(m); });
    if (mo.length >= 3 && avg(mo) <= 2.4) add(7, '📓', 'Harte Woche', 'Deine Stimmung im Tagebuch liegt bei ' + HD.nf(avg(mo), 1) + ' von 5. Achte auf Schlaf und nimm bei Bedarf eine leichtere Einheit.');
    else if (tr.length >= 3 && ru.length >= 3 && avg(tr) - avg(ru) >= 0.3) add(3, '📓', 'Training tut dir gut', 'An Trainingstagen ist deine Stimmung im Tagebuch ' + HD.nf(avg(tr) - avg(ru), 1) + ' Punkte besser.');
    if (c.verdict === 'track') add(2, '✅', 'Gewicht auf Kurs', HD.nf(c.weekly, 2) + ' kg pro Woche, genau wie geplant.');
    return o.sort(function (a, b) { return b.w - a.w; }).slice(0, 4);
  };
})();
