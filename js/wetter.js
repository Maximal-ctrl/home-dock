/* Wetter: Daten (Open-Meteo), Vorderseite, ausführliche Ansicht, bewegte Szenen und Regenradar (DWD). Wird nach plus.js und vor dock.js geladen. */
(function () {
  'use strict';
  var T = HD.wetter = {}, A = HD.plus.A, X = HD.plus, esc = HD.esc, ic = HD.icon, nf = HD.nf, W = null, busy = false, err = '';
  function U() { return window.UI; }
  function $(s) { return document.querySelector(s); }
  function r0(n) { return Math.round(n) || 0; }
  function btn(a, t, c) { return '<button class="pill ' + (c || '') + '" data-a="' + esc(a) + '">' + t + '</button>'; }

  /* ================= Daten ================= */
  T.code = function (c, day) {
    if (c === 0) return [day ? 'sun' : 'moon', day ? 'Sonnig' : 'Klar']; if (c === 1) return [day ? 'sun' : 'moon', day ? 'Meist sonnig' : 'Meist klar']; if (c === 2) return ['partly', 'Leicht bewölkt']; if (c === 3) return ['cloud', 'Bedeckt'];
    if (c <= 48) return ['fog', c === 48 ? 'Nebel mit Reif' : 'Nebel']; if (c <= 55) return ['rain', 'Nieselregen']; if (c <= 57) return ['rain', 'Gefrierender Niesel']; if (c <= 65) return ['rain', c === 61 ? 'Leichter Regen' : c === 65 ? 'Starker Regen' : 'Regen']; if (c <= 67) return ['rain', 'Gefrierender Regen'];
    if (c <= 77) return ['snow', c === 71 ? 'Leichter Schneefall' : c === 75 ? 'Starker Schneefall' : 'Schnee']; if (c <= 82) return ['rain', c === 82 ? 'Heftige Schauer' : 'Schauer']; if (c <= 86) return ['snow', 'Schneeschauer']; return ['storm', c >= 96 ? 'Gewitter mit Hagel' : 'Gewitter'];
  };
  T.data = function () { return W; };
  function fresh() { return W && W.current && W.current.wind_speed_10m !== undefined && Date.now() - W.at < 6 * 36e5; }
  T.fresh = fresh;
  T.load = async function (force) {
    var c = HD.local('city'); if (!c) { W = null; return; }
    if (!W) W = HD.local('wx') || null; if (busy || (!force && fresh() && Date.now() - W.at < 5 * 6e4)) return; busy = true;
    try {
      var r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=' + c.lat.toFixed(2) + '&longitude=' + c.lon.toFixed(2) + '&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m,is_day&hourly=temperature_2m,apparent_temperature,relative_humidity_2m,dew_point_2m,precipitation_probability,precipitation,weather_code,pressure_msl,visibility,wind_speed_10m,uv_index,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,snowfall_sum,sunrise,sunset,sunshine_duration,uv_index_max,wind_speed_10m_max,wind_gusts_10m_max&timezone=auto&forecast_days=10');
      if (!r.ok) throw new Error('Fehler ' + r.status); W = await r.json(); W.at = Date.now(); ruhig(W.hourly); HD.local('wx', W); err = '';
      if (U().cur() === 'wx') A.wx(); else if (!U().cur()) U().draw();
    } catch (e) { err = 'Gerade keine Verbindung zum Wetterdienst'; }
    busy = false;
  };
  function now() { return HD.day() + 'T' + HD.z(new Date().getHours()) + ':00'; }
  function idx() { return W.hourly.time.indexOf(now()); }
  function hv(k, i) { var a = W.hourly[k]; return a && a[i] != null ? a[i] : null; }

  /* ================= Farbige Symbole ================= */
  var CL = '<path d="M20 50a11 11 0 01-1.500-21.900A15 15 0 0147 24.500 12.500 12.500 0 0146.500 50z" fill="';
  T.icon = function (code, day, s, anim) {
    var k = T.code(code, day)[0], h = '', sun = '<g class="wi-s"><circle cx="32" cy="32" r="11" fill="#ffd45e"/><g stroke="#ffd45e" stroke-width="3.400" stroke-linecap="round"><path d="M32 9v5M32 50v5M9 32h5M50 32h5M15.700 15.700l3.600 3.600M44.700 44.700l3.600 3.600M15.700 48.300l3.600-3.600M44.700 19.300l3.600-3.600"/></g></g>', moon = '<path class="wi-m" d="M45 38A17 17 0 0126 17a17 17 0 1019 21z" fill="#f6efcf"/>';
    var up = '<g transform="translate(0,-7)">' + CL + '#fff"/></g>', dr = function (x, y, d) { return '<path class="wi-d" style="animation-delay:' + d + 's;-webkit-animation-delay:' + d + 's" d="M' + x + ' ' + y + 'l-2.500 7" stroke="#7cc8ff" stroke-width="3.200" stroke-linecap="round"/>'; }, fl = function (x, y, d) { return '<circle class="wi-f" style="animation-delay:' + d + 's;-webkit-animation-delay:' + d + 's" cx="' + x + '" cy="' + y + '" r="2.400" fill="#fff"/>'; };
    if (k === 'sun') h = sun; else if (k === 'moon') h = moon;
    else if (k === 'partly') h = '<g transform="translate(14,-7) scale(.72)">' + (day ? sun : moon) + '</g><g class="wi-c">' + CL + '#fff"/></g>';
    else if (k === 'cloud') h = '<g transform="translate(15,-1) scale(.72)" opacity=".55">' + CL + '#dfe8ee"/></g><g class="wi-c">' + CL + '#fff"/></g>';
    else if (k === 'fog') h = '<g transform="translate(0,-10)">' + CL + '#e9eef0"/></g><g class="wi-c" stroke="#fff" stroke-width="3.200" stroke-linecap="round" opacity=".85"><path d="M14 47h36M20 54h26"/></g>';
    else if (k === 'rain') h = up + dr(22, 47, 0) + dr(33, 47, .35) + dr(44, 47, .7) + (code === 65 || code === 82 ? dr(27, 52, .2) + dr(38, 52, .55) : '');
    else if (k === 'snow') h = up + fl(21, 50, 0) + fl(32, 54, .5) + fl(43, 50, 1) + fl(27, 58, 1.4) + fl(38, 59, .8);
    else h = up + '<path class="wi-b" d="M34 38l-8 12h6l-3 10 10-13h-6l4-9z" fill="#ffd84a"/>' + dr(20, 47, 0) + dr(46, 47, .5);
    return '<svg class="wi' + (anim ? ' an' : '') + '" width="' + s + '" height="' + s + '" viewBox="0 0 64 64" fill="none" aria-hidden="true">' + h + '</svg>';
  };

  /* ================= Bewegte Szene: nur verschobene Kacheln, das übernimmt der Grafikchip ================= */
  var tile = {};
  function mk(k) {
    if (tile[k]) return tile[k]; var c = document.createElement('canvas'), g, i, n = 256; c.width = c.height = n; g = c.getContext('2d'); g.lineCap = 'round';
    var rnd = function (a, b) { return a + Math.random() * (b - a); };
    if (k === 'rain') for (i = 0; i < 26; i++) { var x = rnd(4, n - 4), y = rnd(0, n), l = rnd(12, 26); g.strokeStyle = 'rgba(205,230,255,' + rnd(.25, .65).toFixed(2) + ')'; g.lineWidth = rnd(1, 1.8); [0, -n].forEach(function (o) { g.beginPath(); g.moveTo(x, y + o); g.lineTo(x, y + o + l); g.stroke(); }); }
    if (k === 'snow') for (i = 0; i < 24; i++) { g.fillStyle = 'rgba(255,255,255,' + rnd(.5, .95).toFixed(2) + ')'; g.beginPath(); g.arc(rnd(5, n - 5), rnd(5, n - 5), rnd(1.2, 3.4), 0, 7); g.fill(); }
    if (k === 'star') for (i = 0; i < 38; i++) { g.fillStyle = 'rgba(255,255,255,' + rnd(.3, 1).toFixed(2) + ')'; g.beginPath(); g.arc(rnd(2, n - 2), rnd(2, n - 2), rnd(.5, 1.5), 0, 7); g.fill(); }
    return tile[k] = 'background-image:url(' + c.toDataURL() + ')';
  }
  T.kind = function (c, day) { return c <= 1 ? (day ? 'sonne' : 'sterne') : c === 2 ? (day ? 'teils' : 'teilsn') : c === 3 ? 'wolken' : c <= 48 ? 'nebel' : c >= 95 ? 'gewitter' : (c >= 71 && c <= 77) || c === 85 || c === 86 ? 'schnee' : c === 65 || c === 82 || c === 67 ? 'stark' : c <= 57 ? 'niesel' : 'regen'; };
  T.scene = function (kind, cls) {
    var h = '', wet = /regen|stark|niesel|gewitter/.test(kind);
    if (/^sonne|^teils$/.test(kind)) h += '<i class="su"></i>'; if (/sterne|teilsn/.test(kind)) h += '<i class="st a" style="' + mk('star') + '"></i><i class="st b" style="' + mk('star') + '"></i>';
    if (/teils|wolken|gewitter|regen|stark|schnee|niesel/.test(kind)) h += '<i class="cl a"></i><i class="cl b"></i>'; if (kind === 'nebel') h += '<i class="fo a"></i><i class="fo b"></i>';
    if (wet) h += '<i class="ra a" style="' + mk('rain') + '"></i>' + (kind === 'niesel' ? '' : '<i class="ra b" style="' + mk('rain') + '"></i>'); if (kind === 'schnee') h += '<i class="sn a" style="' + mk('snow') + '"></i><i class="sn b" style="' + mk('snow') + '"></i>'; if (kind === 'gewitter') h += '<i class="fl"></i>';
    return '<div class="wfx k-' + kind + ' ' + (cls || '') + '" aria-hidden="true">' + h + '</div>';
  };
  /* Regensymbol ohne Regenmenge und mit kleiner Wahrscheinlichkeit: als bedeckt zeigen, sonst widersprechen sich Bild und Text */
  function ruhig(h) { h.weather_code.forEach(function (c, i) { if (((c >= 51 && c <= 67) || (c >= 80 && c <= 82)) && !(h.precipitation[i] > 0) && h.precipitation_probability[i] < 30) h.weather_code[i] = 3; }); }
  /* Szene hinter der Startseite; liegt nie unter dem Glas, damit alte Geräte flüssig bleiben */
  T.fx = function (on) {
    var e = $('#fx'); if (!e) return; var k = on && !HD.lite() && HD.local('wxFx') !== 'aus' && fresh() ? T.kind(W.current.weather_code, W.current.is_day) : ''; if (/^(wolken|teils|sonne)$/.test(k)) k = '';
    if (T.fxt && Date.now() - T.fxt.at < 6e4) k = T.fxt.k;
    if (e.getAttribute('data-k') === k) return; e.setAttribute('data-k', k); e.innerHTML = k ? T.scene(k) : '';
  };

  /* ================= Vorderseite ================= */
  T.say = function () { var r = X.rainText && X.rainText(); if (r) return r; if (!fresh()) return ''; var i = idx(), t = ''; if (i < 0) return ''; for (var n = 1; n <= 12; n++) { var p = hv('precipitation_probability', i + n); if (p >= 60 && hv('precipitation', i + n) >= .1) { t = (T.kind(hv('weather_code', i + n), 1) === 'schnee' ? 'Schnee' : 'Regen') + ' ab etwa ' + W.hourly.time[i + n].slice(11, 13) + ' Uhr'; break; } } return t || (W.current.wind_gusts_10m >= 50 ? 'Böen bis ' + r0(W.current.wind_gusts_10m) + ' km/h' : moegl(i)); };
  function nass() { var i = idx(), n; if (i < 0) return false; for (n = 0; n <= 10; n++) if (hv('precipitation_probability', i + n) >= 50) return true; return false; }
  function moegl(i) { for (var n = 1; n <= 12; n++) { var p = hv('precipitation_probability', i + n); if (p >= 40) return 'Regen möglich ab ' + W.hourly.time[i + n].slice(11, 13) + ' Uhr'; } for (n = 1; n <= 12; n++) if (hv('weather_code', i + n) >= 51 && hv('weather_code', i + n) < 95) return 'Eventuell ' + (T.kind(hv('weather_code', i + n), 1) === 'schnee' ? 'Schnee' : 'Regen') + ' gegen ' + W.hourly.time[i + n].slice(11, 13) + ' Uhr'; return 'Bleibt vorerst trocken'; }
  T.front = function () {
    if (!HD.local('city')) return '<button class="wx" data-a="set:ort">' + ic('cloud', 28) + '<b></b><span>Ort für das Wetter festlegen</span></button>';
    if (!fresh()) return '<button class="wx" data-a="wx">' + ic('cloud', 28) + '<b>–</b><small>' + (busy ? 'Wetter lädt …' : 'Wetter nicht aktuell') + '</small></button>';
    var c = W.current, i = idx(), h = '', n; if (i > -1) for (n = 1; n <= 6; n++) if (W.hourly.time[i + n]) { var p = hv('precipitation_probability', i + n); h += '<div>' + W.hourly.time[i + n].slice(11, 13) + T.icon(hv('weather_code', i + n), hv('is_day', i + n), 27) + '<b>' + r0(hv('temperature_2m', i + n)) + '°</b><em>' + (p >= 20 ? p + ' %' : '') + '</em></div>'; }
    return '<button class="wx wxf" data-a="wx" aria-label="Wetter öffnen">' + T.icon(c.weather_code, c.is_day, 58, 1) + '<b>' + r0(c.temperature_2m) + '°</b><span>' + T.code(c.weather_code, c.is_day)[1] + '<small>' + r0(W.daily.temperature_2m_min[0]) + '° bis ' + r0(W.daily.temperature_2m_max[0]) + '° · gefühlt ' + r0(c.apparent_temperature) + '°</small><small class="wsay">' + esc(T.say()) + '</small></span></button><button class="hours" data-a="wx" aria-hidden="true" tabindex="-1">' + h + '</button>';
  };
  T.card = function () {
    if (!fresh()) return '<section class="glass card">' + T.front() + '</section>';
    return '<section class="glass card"><button class="wxd" data-a="wx">' + W.daily.time.slice(0, 5).map(function (d, i) { var p = W.daily.precipitation_probability_max[i]; return '<span>' + (i ? HD.WD[HD.wd(d)] : 'Heute') + T.icon(W.daily.weather_code[i], 1, 34) + '<b>' + r0(W.daily.temperature_2m_max[i]) + '°</b><small>' + r0(W.daily.temperature_2m_min[i]) + '°</small><em>' + (p >= 20 ? p + ' %' : '') + '</em></span>'; }).join('') + '</button></section>';
  };

  /* ================= Ausführliche Ansicht ================= */
  var dayOpen = -1, rad = { i: 0, fr: [], on: 0, iv: null, key: '' };
  function strip(from, n) {
    var w = 54, H = 62, t = [], i, h = '', p = ''; for (i = from; i < from + n && W.hourly.time[i]; i++) t.push(hv('temperature_2m', i)); if (!t.length) return '';
    var lo = Math.min.apply(null, t), hi = Math.max.apply(null, t), y = function (v) { return 8 + (1 - (v - lo) / Math.max(1, hi - lo)) * (H - 18); }, mx = Math.max.apply(null, [1].concat(W.hourly.precipitation.slice(from, from + n)));
    t.forEach(function (v, k) { var x = k * w + w / 2; if (!k) p = 'M' + x + ' ' + y(v).toFixed(1); else { var x0 = x - w / 2; p += 'C' + x0 + ' ' + y(t[k - 1]).toFixed(1) + ' ' + x0 + ' ' + y(v).toFixed(1) + ' ' + x + ' ' + y(v).toFixed(1); } });
    t.forEach(function (v, k) { var q = from + k, a = hv('precipitation', q) || 0, pp = hv('precipitation_probability', q), tm = W.hourly.time[q]; h += '<div>' + '<small>' + (tm === now() ? 'Jetzt' : tm.slice(11, 13) === '00' && k ? HD.WD[HD.wd(tm.slice(0, 10))] : tm.slice(11, 13)) + '</small>' + T.icon(hv('weather_code', q), hv('is_day', q), 32) + '<b>' + r0(v) + '°</b><u></u><span class="rb"><i style="height:' + (a > 0 ? Math.max(8, a / mx * 100) : 0) + '%"></i></span><em>' + (a >= .1 ? nf(a, 1) + ' mm' : '') + '</em><small>' + (pp >= 5 ? pp + ' %' : '–') + '</small><small class="wd">' + r0(hv('wind_speed_10m', q)) + '</small></div>'; });
    return '<div class="wh"><div style="width:' + t.length * w + 'px"><svg width="' + t.length * w + '" height="' + H + '" aria-hidden="true"><defs><linearGradient id="wg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffd45e" stop-opacity=".45"/><stop offset="1" stop-color="#ffd45e" stop-opacity="0"/></linearGradient></defs><path d="' + p + 'L' + (t.length * w - w / 2) + ' ' + H + 'L' + w / 2 + ' ' + H + 'Z" fill="url(#wg)"/><path d="' + p + '" fill="none" stroke="#ffd45e" stroke-width="2.500" stroke-linecap="round"/></svg>' + h + '</div></div><p class="wleg">Balken: Niederschlag in mm, darunter Regenrisiko und Wind in km/h</p>';
  }
  function box(t, v, s, x) { return '<div class="wt"><small>' + t + '</small>' + (x || '') + '<b>' + v + '</b><span>' + (s || '') + '</span></div>'; }
  function dir(d) { return ['Nord', 'Nordost', 'Ost', 'Südost', 'Süd', 'Südwest', 'West', 'Nordwest'][Math.round(d / 45) % 8]; }
  function sunArc() {
    var a = W.daily.sunrise[0], b = W.daily.sunset[0], m = function (s) { return +s.slice(11, 13) * 60 + +s.slice(14, 16); }, n = new Date(), p = (n.getHours() * 60 + n.getMinutes() - m(a)) / Math.max(1, m(b) - m(a)), len = m(b) - m(a), y = '', q = Math.max(0, Math.min(1, p)), an = Math.PI * (1 - q);
    if (W.daily.sunrise[1]) { var dl = (m(W.daily.sunset[1]) - m(W.daily.sunrise[1])) - len; y = dl ? 'morgen ' + Math.abs(dl) + ' min ' + (dl > 0 ? 'länger' : 'kürzer') : ''; }
    return '<div class="wt wide"><small>Sonne</small><svg viewBox="0 0 220 84" width="100%" height="84" aria-hidden="true"><path d="M20 76A90 66 0 01200 76" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="2.500" stroke-dasharray="4 6"/><path d="M6 76H214" stroke="rgba(255,255,255,.35)" stroke-width="1.500"/><circle cx="' + (110 + 90 * Math.cos(an)).toFixed(1) + '" cy="' + (76 - 66 * Math.sin(an)).toFixed(1) + '" r="8" fill="' + (p >= 0 && p <= 1 ? '#ffd45e' : 'rgba(255,255,255,.45)') + '"/></svg><div class="row"><b class="sp">' + a.slice(11, 16) + '</b><span>' + Math.floor(len / 60) + ' h ' + len % 60 + ' min Tageslicht' + (y ? '<br>' + y : '') + '</span><b class="sp" style="text-align:right">' + b.slice(11, 16) + '</b></div></div>';
  }
  function tiles() {
    var c = W.current, i = idx(), x = X.wx2(), h = '', pr = hv('pressure_msl', i), pv = hv('pressure_msl', i + 3), tr = pr && pv ? pv - pr : 0, vi = hv('visibility', i), dw = hv('dew_point_2m', i), uv = hv('uv_index', i) || 0, um = W.daily.uv_index_max[0] || 0;
    h += box('Wind', r0(c.wind_speed_10m) + ' <small>km/h</small>', 'aus ' + dir(c.wind_direction_10m) + '<br>Böen ' + r0(c.wind_gusts_10m) + ' km/h', '<svg class="wcmp" width="54" height="54" viewBox="0 0 54 54" aria-hidden="true"><circle cx="27" cy="27" r="25" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="2"/><g transform="rotate(' + (c.wind_direction_10m + 180) % 360 + ' 27 27)"><path d="M27 8l7 14h-5v20h-4V22h-5z" fill="#b9f3cf"/></g></svg>');
    h += box('Regen heute', nf(W.daily.precipitation_sum[0], 1) + ' <small>mm</small>', (W.daily.precipitation_probability_max[0] || 0) + ' % Risiko' + (W.daily.snowfall_sum[0] > 0 ? '<br>' + nf(W.daily.snowfall_sum[0], 1) + ' cm Schnee' : ''));
    h += box('Luftfeuchte', r0(c.relative_humidity_2m) + ' <small>%</small>', dw === null ? '' : 'Taupunkt ' + r0(dw) + '°');
    h += box('UV-Index', nf(uv, uv && uv < 10 ? 1 : 0), 'heute bis ' + nf(um, 1) + '<br>' + (um < 3 ? 'Kein Schutz nötig' : um < 6 ? 'Sonnencreme nehmen' : um < 8 ? 'Mittags in den Schatten' : 'Sonne meiden'));
    h += box('Luftdruck', nf(c.pressure_msl) + ' <small>hPa</small>', tr > 1 ? 'steigt' : tr < -1 ? 'fällt' : 'gleichbleibend'); if (vi !== null) h += box('Sicht', vi >= 10000 ? '10+ <small>km</small>' : nf(vi / 1000, 1) + ' <small>km</small>', vi < 1000 ? 'Nebel, langsam fahren' : vi < 4000 ? 'Dunstig' : 'Klar');
    if (x.aqi != null) h += box('Luftqualität', nf(x.aqi), x.aqi <= 20 ? 'Gut' : x.aqi <= 40 ? 'Ordentlich' : x.aqi <= 60 ? 'Mäßig' : x.aqi <= 80 ? 'Schlecht' : 'Sehr schlecht'); h += box('Bewölkung', r0(c.cloud_cover) + ' <small>%</small>', W.daily.sunshine_duration ? 'heute ' + nf(W.daily.sunshine_duration[0] / 3600, 1) + ' h Sonne' : '');
    return '<div class="wts">' + h + sunArc() + '</div>';
  }
  function tips() {
    var d = W.daily, t = [], c = W.current; if (nass()) t.push('☂️ Schirm mitnehmen'); if (c.apparent_temperature <= 0) t.push('🧤 Dick anziehen, gefühlt ' + r0(c.apparent_temperature) + '°'); if (d.uv_index_max[0] >= 3) t.push('🧴 Sonnencreme'); if (d.temperature_2m_min[1] <= 0) t.push('🧊 Morgen früh Glätte möglich'); if (d.wind_gusts_10m_max[0] >= 60) t.push('💨 Böen bis ' + r0(d.wind_gusts_10m_max[0]) + ' km/h'); if (d.temperature_2m_max[0] >= 28) t.push('💧 Viel trinken');
    return t.length ? '<div class="wtip">' + t.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div>' : '';
  }
  function soon() {
    var n = HD.day() + 'T' + HD.z(new Date().getHours()) + ':' + HD.z(new Date().getMinutes()), l = (X.wx2().rain || []).filter(function (x) { return x[0] > n; }).slice(0, 12), m = Math.max.apply(null, l.map(function (x) { return x[1]; }).concat(.5)); if (l.length < 4) return '';
    return '<h3>Nächste ' + Math.round(l.length / 4) + ' Stunden</h3><p>' + (X.rainText() || 'Es bleibt voraussichtlich trocken') + '.</p>' + (l.some(function (x) { return x[1] >= .05; }) ? '<div class="stro wr">' + l.map(function (x, i) { return '<div><i style="height:' + (x[1] ? Math.max(4, x[1] / m * 100) : 1) + '%"></i>' + (i % 4 === 0 ? '<span>' + x[0].slice(11) + '</span>' : '') + '</div>'; }).join('') + '</div>' : '');
  }
  function days() {
    var d = W.daily, lo = Math.min.apply(null, d.temperature_2m_min), hi = Math.max.apply(null, d.temperature_2m_max), sp = Math.max(1, hi - lo);
    return '<h3>10 Tage</h3>' + d.time.map(function (x, i) {
      var a = d.temperature_2m_min[i], b = d.temperature_2m_max[i], p = d.precipitation_probability_max[i] || 0;
      return '<button class="wdy" data-a="wxd:' + i + '" aria-expanded="' + (dayOpen === i) + '"><span class="n">' + (i ? HD.WD[HD.wd(x)] + ' ' + HD.short(x) : 'Heute') + '</span>' + T.icon(d.weather_code[i], 1, 32) + '<em>' + (p >= 10 ? p + ' %' : '') + '</em><small>' + r0(a) + '°</small><span class="rg"><i style="left:' + (a - lo) / sp * 100 + '%;right:' + (hi - b) / sp * 100 + '%"></i></span><b>' + r0(b) + '°</b></button>' +
        (dayOpen === i ? '<div class="wdo"><p>' + T.code(d.weather_code[i], 1)[1] + ', ' + nf(d.precipitation_sum[i], 1) + ' mm Niederschlag, ' + nf((d.sunshine_duration[i] || 0) / 3600, 1) + ' h Sonne, Böen bis ' + r0(d.wind_gusts_10m_max[i]) + ' km/h. Sonne ' + d.sunrise[i].slice(11, 16) + ' bis ' + d.sunset[i].slice(11, 16) + ' Uhr.</p>' + strip(W.hourly.time.indexOf(x + 'T' + (i ? '00' : now().slice(11, 13)) + ':00'), i ? 24 : 24 - new Date().getHours()) + '</div>' : '');
    }).join('');
  }
  /* Regenradar */
  var ORT = [['Hamburg', 53.55, 10], ['Berlin', 52.52, 13.4], ['München', 48.14, 11.58], ['Köln', 50.94, 6.96], ['Frankfurt', 50.11, 8.68], ['Stuttgart', 48.78, 9.18], ['Leipzig', 51.34, 12.37], ['Dresden', 51.05, 13.74], ['Hannover', 52.37, 9.73], ['Nürnberg', 49.45, 11.08], ['Bremen', 53.08, 8.8], ['Dortmund', 51.51, 7.46], ['Münster', 51.96, 7.63], ['Bielefeld', 52.02, 8.53], ['Kassel', 51.31, 9.49], ['Erfurt', 50.98, 11.03], ['Magdeburg', 52.12, 11.63], ['Rostock', 54.09, 12.14], ['Kiel', 54.32, 10.14], ['Freiburg', 47.99, 7.85], ['Karlsruhe', 49.01, 8.4], ['Saarbrücken', 49.23, 7], ['Mainz', 50, 8.27], ['Koblenz', 50.36, 7.59], ['Würzburg', 49.79, 9.95], ['Ulm', 48.4, 9.99], ['Augsburg', 48.37, 10.9], ['Regensburg', 49.01, 12.1], ['Passau', 48.57, 13.43], ['Trier', 49.75, 6.64], ['Aachen', 50.78, 6.08], ['Osnabrück', 52.28, 8.05], ['Braunschweig', 52.27, 10.52], ['Chemnitz', 50.83, 12.92], ['Flensburg', 54.78, 9.44], ['Schwerin', 53.63, 11.41], ['Cottbus', 51.76, 14.33], ['Siegen', 50.87, 8.02], ['Göttingen', 51.53, 9.93], ['Konstanz', 47.66, 9.17], ['Prag', 50.08, 14.44], ['Zürich', 47.37, 8.54], ['Straßburg', 48.57, 7.75], ['Salzburg', 47.8, 13.04], ['Innsbruck', 47.27, 11.4], ['Amsterdam', 52.37, 4.9], ['Lüttich', 50.63, 5.57]];
  function merc(la, lo) { return [lo * Math.PI / 180 * 6378137, Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360)) * 6378137]; }
  function view() { var c = HD.local('city'), m = merc(c.lat, c.lon), w = (HD.local('radKm') || 150) * 1000 / Math.cos(c.lat * Math.PI / 180); return { x: m[0] - w, X: m[0] + w, y: m[1] - w * .75, Y: m[1] + w * .75 }; }
  function wms(layers, extra) { var v = view(); return 'https://maps.dwd.de/geoserver/dwd/wms?service=WMS&version=1.3.0&request=GetMap&styles=&crs=EPSG:3857&width=690&height=518&bbox=' + [v.x, v.y, v.X, v.Y].map(Math.round).join(',') + '&layers=' + layers + extra; }
  function frames() { var t = Math.floor((Date.now() - 6 * 6e4) / 3e5) * 3e5, l = []; for (var i = -4; i <= 6; i++) l.push(t + i * 15 * 6e4); return l; }
  function radar() {
    var c = HD.local('city'); if (c.lat < 46.5 || c.lat > 55.8 || c.lon < 4.5 || c.lon > 16) return ''; var v = view(), nah = HD.local('radKm') || 150;
    rad.fr = frames(); if (rad.i > 10 || !rad.i) rad.i = 4;
    return '<h3>Regenradar</h3><div class="rad" id="rad"><img src="' + esc(wms('dwd:bluemarble,dwd:Laender', '&format=image/jpeg')) + '" alt="Karte" class="bm"><div id="rad-f">' + radImg(4) + '</div>' +
      ORT.map(function (o) { var m = merc(o[1], o[2]), x = (m[0] - v.x) / (v.X - v.x) * 100, y = (v.Y - m[1]) / (v.Y - v.y) * 100, near = Math.abs(x - 50) < 9 && Math.abs(y - 50) < 9; return x < 4 || x > 90 || y < 5 || y > 94 || near ? '' : '<span style="left:' + x.toFixed(1) + '%;top:' + y.toFixed(1) + '%">' + o[0] + '</span>'; }).join('') + '<span class="me" style="left:50%;top:50%">' + esc(c.name) + '</span><b id="rad-t"></b></div>' +
      '<div class="row radk"><button class="pill" data-a="radp" id="rad-p">' + ic(rad.on ? 'pause' : 'play', 18) + (rad.on ? 'Anhalten' : 'Abspielen') + '</button><input type="range" id="rad-s" min="0" max="10" value="' + rad.i + '" aria-label="Zeitpunkt"></div><div class="chips" style="margin-top:4px">' + [[60, 'Nah'], [150, 'Region'], [320, 'Weit']].map(function (z) { return '<button data-a="radz:' + z[0] + '" class="' + (nah === z[0] ? 'on' : '') + '">' + z[1] + '</button>'; }).join('') + '</div><p style="margin-top:8px">Eine Stunde zurück bis anderthalb Stunden voraus. Radar: Deutscher Wetterdienst.</p>';
  }
  function radImg(i) { return '<img class="rf" data-i="' + i + '" src="' + esc(wms('dwd:Niederschlagsradar', '&format=image/png&transparent=true&time=' + new Date(rad.fr[i]).toISOString())) + '" alt="" onerror="this.setAttribute(\'data-x\',1)">'; }
  function radShow() {
    var f = $('#rad-f'); if (!f) return; var e = f.querySelector('[data-i="' + rad.i + '"]'); if (!e) { f.insertAdjacentHTML('beforeend', radImg(rad.i)); e = f.lastChild; }
    if (e.complete || !f.querySelector('.on')) [].forEach.call(f.children, function (x) { x.className = 'rf' + (x === e ? ' on' : ''); });
    var t = new Date(rad.fr[rad.i]), d = Math.round((t - Date.now()) / 6e4); $('#rad-t').textContent = HD.z(t.getHours()) + ':' + HD.z(t.getMinutes()) + (d > 4 ? ' Vorhersage' : d > -12 ? ' jetzt' : '') + (e.complete ? '' : ' …'); $('#rad-s').value = rad.i;
  }
  A.radp = function () {
    rad.on = !rad.on; clearInterval(rad.iv); var b = $('#rad-p'); if (b) b.innerHTML = ic(rad.on ? 'pause' : 'play', 18) + (rad.on ? 'Anhalten' : 'Abspielen'); if (!rad.on) return;
    var f = $('#rad-f'), i; for (i = 0; i <= 10; i++) if (!f.querySelector('[data-i="' + i + '"]')) f.insertAdjacentHTML('beforeend', radImg(i));
    rad.iv = setInterval(function () { f = $('#rad-f'); if (!f || !rad.on) { clearInterval(rad.iv); rad.on = 0; return; } var n = (rad.i + 1) % 11, e = f.querySelector('[data-i="' + n + '"]'); if (e && !e.complete) return; rad.i = n; radShow(); }, 650);
  };
  A.radz = function (k) { HD.local('radKm', +k); rad.on = 0; rad.i = 4; A.wx(); };
  document.addEventListener('input', function (e) { if (e.target.id === 'rad-s') { rad.i = +e.target.value; radShow(); } });

  document.addEventListener('load', function (e) { if (e.target.className && /^rf/.test(e.target.className)) radShow(); }, true);

  A.wxd = function (i) { dayOpen = dayOpen === +i ? -1 : +i; A.wx(); };
  A.wxre = function () { T.load(1); X.weather(); };
  A.wx = function () {
    var c = HD.local('city'); if (!c) return A.set ? A.set('ort') : document.querySelector('[data-a="set:ort"]') && document.querySelector('[data-a="set:ort"]').click();
    if (!fresh()) { U().open('Wetter in ' + c.name, '<p>' + (err || 'Lade die Vorhersage …') + '</p><div class="btns">' + btn('wxre', 'Erneut laden') + '</div>', 'wx'); if (!err) T.load(1); return; }
    var same = U().cur() === 'wx', s = same && $('.sh') ? $('.sh').scrollTop : 0, hs = same && $('.wh') ? $('.wh').scrollLeft : 0, n = W.current; if (!same) { dayOpen = -1; rad.i = 4; rad.on = 0; if (Date.now() - W.at > 10 * 6e4) setTimeout(function () { T.load(1); }, 400); }
    U().open('Wetter in ' + c.name, '<div class="whero">' + T.scene(T.kind(n.weather_code, n.is_day), n.is_day ? '' : 'nacht') + '<div class="wq">' + T.icon(n.weather_code, n.is_day, 84, 1) + '<b>' + r0(n.temperature_2m) + '°</b><span><strong>' + T.code(n.weather_code, n.is_day)[1] + '</strong>Gefühlt ' + r0(n.apparent_temperature) + '°<br>' + r0(W.daily.temperature_2m_min[0]) + '° bis ' + r0(W.daily.temperature_2m_max[0]) + '°</span></div></div>' + X.warnHtml() + tips() + soon() + '<h3>Stunde für Stunde</h3>' + strip(idx(), 36) + radar() + '<h3>Jetzt im Detail</h3>' + tiles() + days() + X.wxExtra() +
      '<div class="btns">' + btn('set:ort', 'Ort ändern', 'gh') + btn('wxre', 'Aktualisieren', 'gh') + '</div><p style="margin-top:12px">Stand ' + HD.z(new Date(W.at).getHours()) + ':' + HD.z(new Date(W.at).getMinutes()) + ' Uhr. Quellen: Open-Meteo, Deutscher Wetterdienst.</p>', 'wx');
    if (s) $('.sh').scrollTop = s; if (hs && $('.wh')) $('.wh').scrollLeft = hs; radShow();
  };
})();
