/* Gemeinsamer Kern: Speicher, Sync über privates GitHub-Repo, Datum, Icons.
   Muss auf iOS 12 (Safari 12) laufen: kein ?. / ??, kein Flex-gap, keine Class Fields. */
(function (w) {
  'use strict';
  var HD = w.HD = {};
  var KEY = 'hd.db', LKEY = 'hd.local', subs = [];
  function load(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  var db = load(KEY), local = load(LKEY);

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); return true; }
    catch (e) { HD.toast('Speicher voll – bitte Backup machen und alte Daten löschen.'); return false; }
  }
  function emit(src) { subs.forEach(function (f) { f(src); }); }
  HD.on = function (f) { subs.push(f); };
  HD.emit = emit;

  /* ---------- Datensätze: db[sammlung][id] = {u: Zeitstempel, v: Inhalt} oder {u, d:1} ---------- */
  HD.get = function (c, id) { var r = db[c] && db[c][id]; return r && !r.d ? r.v : null; };
  HD.all = function (c) {
    var o = db[c] || {};
    return Object.keys(o).filter(function (k) { return !o[k].d; }).map(function (k) { return Object.assign({ id: k }, o[k].v); });
  };
  HD.put = function (c, id, v) {
    v = Object.assign({}, v); delete v.id;
    (db[c] = db[c] || {})[id] = { u: Date.now(), v: v };
    save(); later(); emit('put'); return id;
  };
  HD.patch = function (c, id, p) { return HD.put(c, id, Object.assign({}, HD.get(c, id) || {}, p)); };
  HD.del = function (c, id) { if (db[c] && db[c][id]) { db[c][id] = { u: Date.now(), d: 1 }; save(); later(); emit('del'); } };
  /* viele Datensätze auf einmal, nur ein Speichervorgang */
  HD.bulk = function (c, map) { db[c] = db[c] || {}; var u = Date.now(); Object.keys(map).forEach(function (id) { db[c][id] = map[id] === null ? { u: u, d: 1 } : { u: u, v: map[id] }; }); var ok = save(); later(); emit('put'); return ok; };
  HD.uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
  /* Nur auf diesem Gerät (Tokens, Ort, Anzeige) – wird nie synchronisiert */
  HD.local = function (k, v) {
    if (arguments.length > 1) { if (v === null) delete local[k]; else local[k] = v; localStorage.setItem(LKEY, JSON.stringify(local)); }
    return local[k];
  };
  w.addEventListener('storage', function (e) {
    if (e.key === KEY) { db = load(KEY); emit('tab'); }
    if (e.key === LKEY) local = load(LKEY);
  });

  function merge(remote) {
    var inn = false, out = false;
    Object.keys(remote).forEach(function (c) {
      db[c] = db[c] || {};
      Object.keys(remote[c]).forEach(function (id) {
        var r = remote[c][id], l = db[c][id];
        if (!r || typeof r.u !== 'number') return;
        if (!l || r.u > l.u) { db[c][id] = r; inn = true; }
      });
    });
    Object.keys(db).forEach(function (c) {
      Object.keys(db[c]).forEach(function (id) {
        var r = remote[c] && remote[c][id];
        if (!r || db[c][id].u > r.u) out = true;
      });
    });
    if (inn) { save(); emit('sync'); }
    return out;
  }
  HD.merge = merge;
  HD.exportData = function () { return JSON.stringify({ app: 'zentrale', v: 1, db: db }); };
  HD.importData = function (txt) {
    var j = JSON.parse(txt);
    if (!j || j.app !== 'zentrale' || !j.db) throw new Error('Das ist kein Zentrale-Backup.');
    merge(j.db); later();
  };

  /* ---------- Sync ---------- */
  var timer = null, busy = false, again = false;
  HD.syncState = { text: 'Nicht verbunden', ok: null };
  function state(t, ok) { HD.syncState = { text: t, ok: ok, at: Date.now() }; emit('state'); }
  function later() { if (!local.ghToken) return; clearTimeout(timer); timer = setTimeout(HD.sync, 8000); }
  function b64e(s) { return btoa(unescape(encodeURIComponent(s))); }
  function b64d(s) { return decodeURIComponent(escape(atob(s.replace(/\s/g, '')))); }
  function gh(path, opt) {
    opt = opt || {};
    return fetch('https://api.github.com/repos/' + local.ghRepo + path, {
      method: opt.method || 'GET', cache: 'no-store', body: opt.body ? JSON.stringify(opt.body) : undefined,
      headers: { Authorization: 'Bearer ' + local.ghToken, Accept: opt.raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json' }
    });
  }
  function fail(r) {
    var m = { 401: 'Token ungültig oder abgelaufen', 403: 'Token darf das nicht (oder Limit erreicht)', 404: 'Repo nicht gefunden – Name und Token prüfen' };
    return new Error(m[r.status] || 'GitHub-Fehler ' + r.status);
  }
  HD.sync = async function () {
    if (!local.ghToken || !local.ghRepo) return;
    if (busy) { again = true; return; }
    busy = true; clearTimeout(timer); state('Synchronisiere …', null);
    try {
      for (var tries = 0; tries < 3; tries++) {
        var r = await gh('/contents/dock.json'), sha, remote = {};
        if (r.status === 404) {
          var repo = await gh(''); if (!repo.ok) throw fail(repo);
          if ((await repo.json()).private !== true) throw new Error('Repo ist öffentlich – bitte ein privates nehmen');
        } else if (!r.ok) throw fail(r);
        else {
          var j = await r.json(); sha = j.sha;
          var txt = j.content ? b64d(j.content) : await (await gh('/contents/dock.json', { raw: 1 })).text();
          try { remote = JSON.parse(txt).db; } catch (x) { remote = null; }
          if (!remote) throw new Error('dock.json ist beschädigt – nichts überschrieben');
        }
        if (!merge(remote)) break;
        var body = { message: 'Sync', content: b64e(HD.exportData()) }; if (sha) body.sha = sha;
        var p = await gh('/contents/dock.json', { method: 'PUT', body: body });
        if (p.ok) break;
        if (p.status !== 409 && p.status !== 422) throw fail(p);   /* 409: anderes Gerät war schneller → neu mischen */
        if (tries === 2) throw new Error('Gerade viel los – versuche es gleich wieder');
      }
      await pullHealth();
      state('Synchronisiert', true);
    } catch (e) { state(e.message === 'Failed to fetch' || e.message === 'Load failed' ? 'Offline' : e.message, false); }
    busy = false; if (again) { again = false; later(); }
  };

  /* Yazio → Apple Health → Kurzbefehl legt yazio/JJJJ-MM/TT-HHMM.txt ab */
  async function pullHealth() {
    var now = HD.day(), months = [now.slice(0, 7)];
    if (+now.slice(8) <= 2) months.unshift(HD.addDays(now, -5).slice(0, 7));
    var seen = local.healthSeen || {};
    for (var i = 0; i < months.length; i++) {
      var r = await gh('/contents/yazio/' + months[i]);
      if (!r.ok) continue;
      var files = (await r.json()).filter(function (f) { return f.type === 'file' && !seen[f.path]; })
        .sort(function (a, b) { return a.name < b.name ? -1 : 1; }).slice(-40);
      for (var k = 0; k < files.length; k++) {
        var fr = await gh('/contents/' + files[k].path.split('/').map(encodeURIComponent).join('/'), { raw: 1 });
        if (!fr.ok) continue;
        HD.applyHealth(HD.parseHealth(await fr.text()));
        seen[files[k].path] = 1; HD.local('healthSeen', seen);
      }
    }
  }
  HD.num = function (s, whole) {
    s = String(s == null ? '' : s).replace(/[^\d.,-]/g, '');
    if (s.indexOf(',') > -1 && s.indexOf('.') > -1) s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
    else if (whole && /^\d{1,3}([.,]\d{3})+$/.test(s)) s = s.replace(/[.,]/g, '');
    else s = s.replace(',', '.');
    var n = parseFloat(s); return isFinite(n) ? n : null;
  };
  HD.parseHealth = function (t) {
    var o = {}, map = { datum: 'date', kcal: 'kcal', kalorien: 'kcal', protein: 'p', eiweiss: 'p', 'eiweiß': 'p', carbs: 'c', kohlenhydrate: 'c', fett: 'f', schritte: 'steps', gewicht: 'weight' };
    String(t).split(/\r?\n/).forEach(function (l) {
      var m = l.match(/^\s*([^=:]+?)\s*[=:]\s*(.+?)\s*$/); if (!m) return;
      var k = map[m[1].toLowerCase()]; if (!k) return;
      if (k === 'date') { var d = m[2].match(/(\d{4})-(\d\d)-(\d\d)/); if (d) o.date = d[0]; }
      else { var n = HD.num(m[2], k === 'kcal' || k === 'steps'); if (n !== null && n >= 0) o[k] = n; }
    });
    return o;
  };
  HD.applyHealth = function (h) {
    if (!h.date) return false;
    if (h.kcal > 0) HD.put('health', h.date, { kcal: Math.round(h.kcal), p: Math.round(h.p || 0), c: Math.round(h.c || 0), f: Math.round(h.f || 0) });
    if (h.steps > 0) HD.put('steps', h.date, { n: Math.round(h.steps) });
    if (h.weight > 25 && h.weight < 350) HD.put('weights', h.date, { kg: Math.round(h.weight * 10) / 10 });
    return true;
  };
  HD.startSync = function (sec) {
    HD.sync(); setInterval(HD.sync, (sec || 90) * 1000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) HD.sync(); });
    w.addEventListener('online', HD.sync);
  };

  /* ---------- Datum & Format ---------- */
  function z(n) { return (n < 10 ? '0' : '') + n; }
  HD.z = z;
  HD.day = function (d) { d = d || new Date(); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); };
  HD.date = function (iso) { var p = iso.split('-'); return new Date(+p[0], p[1] - 1, +p[2], 12); };
  HD.addDays = function (iso, n) { var d = HD.date(iso); d.setDate(d.getDate() + n); return HD.day(d); };
  HD.diff = function (a, b) { return Math.round((HD.date(b) - HD.date(a)) / 864e5); };
  HD.wd = function (iso) { return (HD.date(iso).getDay() + 6) % 7; };               /* 0 = Montag */
  HD.monday = function (iso) { return HD.addDays(iso, -HD.wd(iso)); };
  HD.WD = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  HD.WDL = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
  HD.MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  HD.short = function (iso) { return +iso.slice(8) + '.' + (+iso.slice(5, 7)) + '.'; };
  HD.nf = function (n, d) {
    if (n == null || !isFinite(n)) return '–';
    var s = Math.abs(n).toFixed(d || 0).split('.');
    s[0] = s[0].replace(/\B(?=(\d{3})+$)/g, '.');
    if (s[1] && +s[1] === 0) s.pop(); else if (d === 2 && s[1].slice(-1) === '0') s[1] = s[1].slice(0, 1);
    var out = s.join(','); return (n < 0 && out !== '0' ? '−' : '') + out;
  };
  HD.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  HD.toast = function (t) {
    var e = document.getElementById('toast');
    if (!e) { e = document.createElement('div'); e.id = 'toast'; e.setAttribute('role', 'status'); document.body.appendChild(e); }
    e.textContent = t; e.className = 'on'; clearTimeout(HD._t); HD._t = setTimeout(function () { e.className = ''; }, 3200);
  };

  /* ---------- Habits (von Dock und Fitness-App genutzt) ---------- */
  HD.habits = function () { return HD.all('habits').sort(function (a, b) { return (a.o || 0) - (b.o || 0); }); };
  /* h.goal = Anzahl pro Tag · h.per = x-mal pro Woche · h.quit = abgewöhnen (Eintrag = Rückfall) · Log n = -1: Pausentag */
  HD.habitRaw = function (h, d) { var r = HD.get('habitlog', d + '|' + h.id); return r ? r.n : 0; };
  HD.habitVal = function (h, d) {
    if (h.auto && w.FE) return w.FE.auto(h.auto, d);
    var n = HD.habitRaw(h, d); if (h.quit) return d <= HD.day() && !(n > 0) ? 1 : 0; return Math.max(0, n);
  };
  HD.habitGoal = function (h) { return h.auto || h.quit ? 1 : (h.goal || 1); };
  HD.habitSkip = function (h, d) { return HD.habitRaw(h, d) === -1; };
  HD.habitWeek = function (h, d) { var m = HD.monday(d), n = 0; for (var i = 0; i < 7; i++) if (HD.habitDone(h, HD.addDays(m, i))) n++; return n; };
  HD.habitDue = function (h, d) {
    if (h.since && d < h.since) return false;
    if (HD.habitSkip(h, d)) return false;
    if (h.auto === 'workout') return w.FE ? w.FE.dueOrDone(d) : false;
    if (h.per) return HD.habitDone(h, d) || (d === HD.day() && HD.habitWeek(h, d) < h.per);
    return !h.days || h.days.indexOf(HD.wd(d)) > -1;
  };
  HD.habitDone = function (h, d) { return HD.habitVal(h, d) >= HD.habitGoal(h); };
  HD.habitTap = function (h, d, step) {
    if (h.auto) return;
    var g = HD.habitGoal(h), v = Math.max(0, HD.habitRaw(h, d));
    v = step ? Math.max(0, v + step) : (v >= g ? 0 : v + 1);
    HD.put('habitlog', d + '|' + h.id, { n: v });
  };
  HD.streak = function (h) {
    var d = HD.day(), n = 0, i, miss = 0;
    if (h.per) { var m = HD.monday(d); if (HD.habitWeek(h, d) >= h.per) n++; for (i = 1; i < 110; i++) { var q = HD.addDays(m, -7 * i); if (HD.habitWeek(h, q) >= h.per) n++; else break; } return n; }
    if (HD.habitDue(h, d)) { if (HD.habitDone(h, d)) { if (!h.quit) n++; } else if (h.quit) return 0; }
    for (i = 1; i < 1500; i++) {
      d = HD.addDays(HD.day(), -i);
      if (h.since && d < h.since) break;
      if (!HD.habitDue(h, d)) continue;
      if (HD.habitDone(h, d)) { n++; miss = 0; } else if (h.ext !== 'down' || ++miss > 1) break;   /* wie in Down: ein einzelner Aussetzer bricht die Serie nicht */
    }
    return n;
  };
  HD.streakText = function (h) { var s = HD.streak(h); if (h.per) return HD.habitWeek(h, HD.day()) + ' von ' + h.per + ' diese Woche'; if (h.quit) return !HD.habitDone(h, HD.day()) ? 'Morgen neu starten' : !s ? 'Tag 1 läuft' : s + (s === 1 ? ' Tag' : ' Tage') + ' geschafft'; return s ? s + (s === 1 ? ' Tag' : ' Tage') + ' in Folge' : HD.habitSkip(h, HD.day()) ? 'Heute Pause' : HD.habitDue(h, HD.day()) ? 'Heute starten' : 'Heute frei'; };
  /* Stärke 0–100: jüngere Tage zählen mehr, ein Aussetzer wirft nicht auf null zurück */
  HD.strength = function (h) {
    var s = 0, wt = 0, i, k;
    if (h.per) { for (i = 0; i < 12; i++) { var q = HD.addDays(HD.monday(HD.day()), -7 * i); if (h.since && HD.addDays(q, 6) < h.since) break; var c = Math.min(1, HD.habitWeek(h, q) / h.per); if (!i && c < 1) continue; k = Math.pow(0.85, i); wt += k; s += k * c; } }
    else for (i = 0; i < 84; i++) { var d = HD.addDays(HD.day(), -i); if (h.since && d < h.since) break; if (!HD.habitDue(h, d)) continue; var ok = HD.habitDone(h, d); if (!i && !ok) continue; k = Math.pow(0.965, i); wt += k; if (ok) s += k; }
    return wt ? Math.round(s / wt * 100 * Math.min(1, 0.4 + wt / 8)) : 0;
  };

  /* ---------- Icons (Strichzeichnungen, 24er Raster) ---------- */
  var P = {
    home: 'M3 11l9-8 9 8M5 9.5V20h5v-6h4v6h5V9.5', dumbbell: 'M6.5 6.5v11M3.5 9v6M17.5 6.5v11M20.5 9v6M6.5 12h11',
    check: 'M5 12.5l4.5 4.5L19 7.5', bolt: 'M13 2L5 14h6l-1 8 8-12h-6z', grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
    gear: 'M4 7h9M19 7h1M4 17h1M11 17h9M16 9.5a2.500 2.500 0 100-5 2.500 2.500 0 000 5zM8 19.5a2.500 2.500 0 100-5 2.500 2.500 0 000 5z',
    plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', x: 'M6 6l12 12M18 6L6 18', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', down: 'M5 9l7 7 7-7', up: 'M5 15l7-7 7 7',
    arrowup: 'M12 20V4M5 11l7-7 7 7', arrowdown: 'M12 4v16M5 13l7 7 7-7', chevs: 'M6 12l6-6 6 6M6 19l6-6 6 6', equal: 'M5 9h14M5 15h14',
    fork: 'M7 2v7a2 2 0 01-4 0V2M5 11v11M5 2v5M17 22V2c-3 1-4 5-4 9h4', chart: 'M3 17l6-6 4 4 8-9M15 6h6v6', chat: 'M4 4h16v12H9l-5 4z',
    clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2', timer: 'M12 21a8 8 0 100-16 8 8 0 000 16zM12 9v4M9 2h6', swap: 'M4 8h14l-4-4M20 16H6l4 4', more: 'M12 5.5v.01M12 12v.01M12 18.5v.01',
    note: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', cal: 'M4 5h16v16H4zM4 10h16M8 2v5M16 2v5', book: 'M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2zM12 6v14',
    flame: 'M12 22c4 0 7-3 7-7 0-5-5-7-5-13-4 2-5 6-5 8-1 0-2-1-2-3-1 2-2 5-2 8 0 4 3 7 7 7z', steps: 'M8 3c2 0 3 3 3 6s-1 4-3 4-3-2-3-5 1-5 3-5zM6 16h4v2a2 2 0 01-4 0zM16 7c2 0 3 2 3 5s-1 5-3 5-3-1-3-4 1-6 3-6zM14 19h4v1a2 2 0 01-4 0z',
    scale: 'M4 4h16v16H4zM8 9a6 6 0 018 0l-3 3h-2z', target: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 16a4 4 0 100-8 4 4 0 000 8z', play: 'M7 4l13 8-13 8z', pause: 'M8 5v14M16 5v14', prev: 'M19 5L9 12l10 7zM5 5v14', next: 'M5 5l10 7-10 7zM19 5v14',
    lamp: 'M9 18h6M10 21h4M12 3a6 6 0 00-4 10.5c1 1 1 1.5 1 2.5h6c0-1 0-1.500 1-2.500A6 6 0 0012 3z', plug: 'M8 3v5M16 3v5M6 8h12v3a6 6 0 01-12 0zM12 17v4', temp: 'M10 4a2 2 0 014 0v9a4 4 0 11-4 0zM12 9v7', blind: 'M4 4h16M6 4v14M18 4v14M6 8h12M6 12h12M6 16h12M12 18v3',
    lock: 'M6 11h12v9H6zM8 11V8a4 4 0 018 0v3', tv: 'M3 5h18v12H3zM8 21h8', sensor: 'M12 13a1 1 0 100-2 1 1 0 000 2zM8 16a6 6 0 010-8M16 8a6 6 0 010 8M5 19a10 10 0 010-14M19 5a10 10 0 010 14',
    note2: 'M9 18V5l11-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zM20 16a3 3 0 11-6 0 3 3 0 016 0z', news: 'M4 5h13v14H6a2 2 0 01-2-2zM17 9h3v8a2 2 0 01-2 2h-1M7 9h7M7 12.500h7M7 16h4', mic: 'M12 15a3.500 3.500 0 003.500-3.500v-5a3.500 3.500 0 00-7 0v5A3.500 3.500 0 0012 15zM5.500 11.500a6.500 6.500 0 0013 0M12 18v3.500', trophy: 'M8 4h8v5a4 4 0 01-8 0zM8 5H4c0 4 2 5 4 5M16 5h4c0 4-2 5-4 5M12 13v4M8 20h8', shield: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z',
    star: 'M12 3l2.700 5.800 6.300.800-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.800z', photo: 'M4 6h4l2-2h4l2 2h4v13H4zM12 16a3.500 3.500 0 100-7 3.500 3.500 0 000 7z', cart: 'M3 4h2l2.500 11h10L20 7H6M9 20v.01M17 20v.01', moon: 'M20 14A8 8 0 0110 4a8 8 0 1010 10z', info: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 11v6M12 7.500v.01',
    link: 'M10 14a4 4 0 006 0l3-3a4 4 0 00-6-6l-1 1M14 10a4 4 0 00-6 0l-3 3a4 4 0 006 6l1-1', search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM16 16l5 5', video: 'M3 6h12v12H3zM15 11l6-4v10l-6-4', heart: 'M12 20C5 15 3 12 3 8.500A4.500 4.500 0 0112 6a4.500 4.500 0 019 2.500c0 3.500-2 6.500-9 11.500z', cloud: 'M7 19a4.500 4.500 0 01-.5-9A6 6 0 0118 9.500a4.800 4.800 0 01-.5 9.500z',
    sun: 'M12 16a4 4 0 100-8 4 4 0 000 8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500L19 19M5 19l1.500-1.500M17.500 6.500L19 5', rain: 'M7 15a4 4 0 01-.5-8A6 6 0 0118 6.500a4.300 4.300 0 01-.5 8.500zM8 18l-1 3M12 18l-1 3M16 18l-1 3', snow: 'M7 15a4 4 0 01-.5-8A6 6 0 0118 6.500a4.300 4.300 0 01-.5 8.500zM8 19v.01M12 18v.01M16 19v.01M10 22v.01M14 22v.01', storm: 'M7 14a4 4 0 01-.5-8A6 6 0 0118 5.500a4.300 4.300 0 01-.5 8.500M13 11l-3 5h4l-3 6', fog: 'M4 8h16M6 12h12M4 16h16M8 20h8', partly: 'M8 20a4 4 0 010-8 5 5 0 019.500 1.500A3.300 3.300 0 0117 20zM8 8.500A4 4 0 0115.500 8M11 2v1.500M5 4.500l1 1M17 4.500l-1 1'
  };
  Object.assign(P, { dots: 'M11.500 5.500h1M11.500 12h1M11.500 18.500h1', expand: 'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7', shrink: 'M20 10h-6V4M14 10l7-7M4 14h6v6M10 14l-7 7', pin: 'M9 4h6l-1 7 4 4H6l4-4zM12 15v6', video: 'M3 6h12v12H3zM15 10.500l6-3.500v10l-6-3.500', fwd: 'M5 5l10 7-10 7zM19 5v14' });
  HD.icon = function (n, s) { return '<svg class="ic" width="' + (s || 24) + '" height="' + (s || 24) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (P[n] || P.info) + '"/></svg>'; };
  HD.ring = function (pct, size, sw, color, track, inner) {
    if (color === '#b9f3cf' && HD.AK) color = HD.AK;
    var r = (size - sw) / 2, c = 2 * Math.PI * r, p = Math.max(0, Math.min(1, pct || 0));
    return '<span class="ring" style="width:' + size + 'px;height:' + size + 'px"><svg width="' + size + '" height="' + size + '" aria-hidden="true"><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + track + '" stroke-width="' + sw + '"/>' +
      (p > 0 ? '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-dasharray="' + c * p + ' ' + c + '" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')"/>' : '') + '</svg><span class="ring-in">' + (inner || '') + '</span></span>';
  };
  /* Schwaches Gerät? Ausdrückliche Wahl, sonst Messung, sonst Schätzung (wenig Speicher, wenige Kerne, altes iOS) */
  var schwach = (function () {
    var n = navigator, u = n.userAgent, t = 'ontouchstart' in w || n.maxTouchPoints > 1, ap = /iP(hone|ad|od)|Macintosh/.test(u), v = /Version\/(\d+)/.exec(u) || /OS (\d+)_/.exec(u);
    return t && (ap ? !v || +v[1] < 15 : n.deviceMemory <= 4 || n.hardwareConcurrency <= 4);
  })();
  HD.lite = function () { var g = local.glass; return g !== undefined ? g === 'lite' : schwach || local.glassA === 'lite'; };
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    var base = document.currentScript.src.replace(/js\/core\.js.*$/, '');
    var hatte = !!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', function () { if (hatte) HD.neu = 1; hatte = true; });
    navigator.serviceWorker.register(base + 'sw.js', { scope: base }).then(function (r) { setInterval(function () { r.update().catch(function () { }); }, 36e5); }).catch(function () { });
  }
})(window);
