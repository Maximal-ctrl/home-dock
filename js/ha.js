/* Home Assistant über WebSocket: Matter, Zigbee, WLAN … alles, was Home Assistant kennt. */
(function () {
  'use strict';
  var HA = window.HA = { st: {}, status: 'off', msg: '' }, ws, id = 1, wait = {}, sub = null, retry = 0, tm, gen = 0;
  HA.onchange = function () { };
  function set(s, m) { HA.status = s; HA.msg = m || ''; HA.onchange(); }
  function send(o) { return new Promise(function (ok, no) { if (!ws || ws.readyState !== 1) return no(new Error('Nicht verbunden')); o.id = id++; wait[o.id] = { ok: ok, no: no }; ws.send(JSON.stringify(o)); }); }
  HA.connect = function () {
    var url = HD.local('haUrl'), tok = HD.local('haToken'), my = ++gen;
    clearTimeout(tm); if (ws) { ws.onclose = null; ws.close(); ws = null; } wait = {}; sub = null; id = 1;
    if (!url || !tok) return set('off');
    if (location.protocol === 'https:' && /^http:/.test(url)) return set('error', 'Die Seite läuft über https, Home Assistant aber über http. Das blockiert der Browser – siehe Anleitung.');
    set('wait', 'Verbinde …');
    try { ws = new WebSocket(url.replace(/^http/, 'ws').replace(/\/+$/, '') + '/api/websocket'); } catch (e) { return set('error', 'Adresse ungültig'); }
    ws.onmessage = function (ev) {
      var m = JSON.parse(ev.data);
      if (m.type === 'auth_required') ws.send(JSON.stringify({ type: 'auth', access_token: tok }));
      else if (m.type === 'auth_invalid') { ws.onclose = null; ws.close(); set('error', 'Token wurde abgelehnt'); }
      else if (m.type === 'auth_ok') { retry = 0; set('on'); HA.watch(); }
      else if (m.type === 'result') { var w = wait[m.id]; delete wait[m.id]; if (w) m.success ? w.ok(m.result) : w.no(new Error(m.error && m.error.message || 'Fehler')); }
      else if (m.type === 'event') apply(m.event);
    };
    ws.onclose = function () {
      if (my !== gen) return;
      Object.keys(wait).forEach(function (k) { wait[k].no(new Error('Verbindung getrennt')); }); wait = {}; sub = null;
      set('error', 'Home Assistant nicht erreichbar – neuer Versuch läuft'); tm = setTimeout(HA.connect, Math.min(60000, 3000 * Math.pow(1.7, retry++)));
    };
  };
  function apply(e) {
    if (e.a) Object.keys(e.a).forEach(function (k) { HA.st[k] = { s: e.a[k].s, a: e.a[k].a || {} }; });
    if (e.r) e.r.forEach(function (k) { delete HA.st[k]; });
    if (e.c) Object.keys(e.c).forEach(function (k) {
      var c = e.c[k], o = HA.st[k] = HA.st[k] || { s: '', a: {} };
      if (c['+']) { if (c['+'].s !== undefined) o.s = c['+'].s; Object.assign(o.a, c['+'].a || {}); }
      if (c['-'] && c['-'].a) c['-'].a.forEach(function (x) { delete o.a[x]; });
    });
    HA.onchange();
  }
  HA.watch = function () {
    if (HA.status !== 'on') return;
    var ids = HD.all('tiles').map(function (t) { return t.eid; }).concat(HD.solar ? HD.solar.ids() : []).sort(), key = ids.join();
    if (sub && sub.key === key) return;
    if (sub && sub.id) send({ type: 'unsubscribe_events', subscription: sub.id }).catch(function () { });
    sub = { key: key }; if (!ids.length) return;
    sub.id = id; send({ type: 'subscribe_entities', entity_ids: ids }).catch(function (e) { HD.toast(e.message); });
  };
  HA.list = function () { return send({ type: 'get_states' }); };
  HA.call = function (domain, service, eid, data) {
    return send({ type: 'call_service', domain: domain, service: service, service_data: data || {}, target: { entity_id: eid } }).catch(function (e) { HD.toast('Geht gerade nicht: ' + e.message); });
  };
  HA.DOM = { light: ['lamp', 'Licht'], switch: ['plug', 'Schalter'], input_boolean: ['plug', 'Schalter'], cover: ['blind', 'Rollladen'], climate: ['temp', 'Heizung'], media_player: ['tv', 'Medien'], lock: ['lock', 'Schloss'], scene: ['star', 'Szene'], script: ['play', 'Skript'], button: ['play', 'Taste'], automation: ['bolt', 'Automation'], fan: ['cloud', 'Lüfter'], vacuum: ['home', 'Saugroboter'], sensor: ['sensor', 'Sensor'], binary_sensor: ['sensor', 'Sensor'], camera: ['video', 'Kamera'], person: ['home', 'Person'] };
  HA.isOn = function (s) { return !!s && ['on', 'open', 'opening', 'playing', 'heat', 'cool', 'auto', 'heat_cool', 'cleaning', 'unlocked', 'home'].indexOf(s.s) > -1; };
  HA.text = function (eid) {
    var s = HA.st[eid], d = eid.split('.')[0]; if (!s) return HA.status === 'on' ? 'Unbekannt' : '…';
    if (s.s === 'unavailable') return 'Nicht erreichbar';
    if (d === 'light') return s.s === 'on' ? (s.a.brightness ? Math.round(s.a.brightness / 2.55) + ' %' : 'An') : 'Aus';
    if (d === 'climate') return HD.nf(s.a.current_temperature, 1) + '° · Ziel ' + HD.nf(s.a.temperature, 1) + '°';
    if (d === 'sensor') { var n = parseFloat(s.s); return (isFinite(n) && String(s.s).trim() !== '' && !/[a-z]|\d-\d/i.test(s.s) ? HD.nf(n, 1) : s.s) + (s.a.unit_of_measurement ? ' ' + s.a.unit_of_measurement : ''); }
    if (d === 'media_player' && s.a.media_title) return s.a.media_title;
    if (d === 'binary_sensor') { var c = s.a.device_class, on = s.s === 'on'; return /door|window|opening|garage/.test(c || '') ? (on ? 'Offen' : 'Zu') : c === 'motion' || c === 'occupancy' ? (on ? 'Bewegung' : 'Ruhig') : on ? 'Aktiv' : 'Inaktiv'; }
    if (/scene|button|script/.test(d)) return s.s === 'on' ? 'Läuft' : 'Antippen';
    if (d === 'camera') return 'Bild ansehen'; if (d === 'person') return s.s === 'home' ? 'Zuhause' : s.s === 'not_home' ? 'Unterwegs' : s.s;
    return { on: 'An', off: 'Aus', open: 'Offen', closed: 'Zu', opening: 'Öffnet', closing: 'Schließt', locked: 'Verriegelt', unlocked: 'Offen', playing: 'Läuft', paused: 'Pause', idle: 'Bereit', docked: 'An der Station', cleaning: 'Saugt' }[s.s] || s.s;
  };
  HA.tap = function (eid) {
    var d = eid.split('.')[0], s = HA.st[eid] || {};
    if (d === 'scene' || d === 'script') return HA.call(d, 'turn_on', eid);
    if (d === 'button') return HA.call('button', 'press', eid);
    if (d === 'cover') return HA.call('cover', 'toggle', eid);
    if (d === 'media_player') return HA.call(d, 'media_play_pause', eid);
    if (d === 'vacuum') return HA.call(d, s.s === 'cleaning' ? 'return_to_base' : 'start', eid);
    if (d === 'lock') { if (s.s === 'locked' && !confirm('Schloss wirklich öffnen?')) return; return HA.call(d, s.s === 'locked' ? 'unlock' : 'lock', eid); }
    if (/^(light|switch|input_boolean|fan|automation)$/.test(d)) return HA.call(d, 'toggle', eid);
    return null;
  };
})();
