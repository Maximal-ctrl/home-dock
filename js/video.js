/* Video: YouTube und Twitch über die offiziellen Player zum Einbetten. Der Player liegt außerhalb der Seite und läuft beim Wechseln der Bereiche als kleines Fenster weiter.
   Schlüssel: HD.get('video','yt').key (YouTube-API), HD.get('video','tw').key (Twitch-Client-ID). Die Twitch-Anmeldung bleibt auf dem Gerät. */
(function () {
  'use strict';
  var V = HD.video = {}, A = HD.plus.A, X = HD.plus, esc = HD.esc, ic = HD.icon, nf = HD.nf;
  var nv = 24, now = null, kino = false, chat = false, queue = [], state = -1, tv, bar, box, chb, mem = {}, load = {}, err = {}, view = { yt: '', tw: '' }, q = { yt: '', tw: '' }, art = 'video';
  function $(s) { return document.querySelector(s); }
  function U() { return window.UI; }
  function btn(a, t, c) { return '<button class="pill ' + (c || '') + '" data-a="' + esc(a) + '">' + t + '</button>'; }
  function chip(a, t, on) { return '<button data-a="' + esc(a) + '" class="' + (on ? 'on' : '') + '">' + t + '</button>'; }
  function get(k) { return HD.get('video', k) || {}; }
  function list(k) { return (get(k).l || []).slice(); }
  function putl(k, l) { HD.put('video', k, { l: l }); }
  function src() { return HD.local('vq') || 'yt'; }
  function form(o) { return Object.keys(o).filter(function (k) { return o[k] !== undefined && o[k] !== ''; }).map(function (k) { return [].concat(o[k]).map(function (v) { return k + '=' + encodeURIComponent(v); }).join('&'); }).join('&'); }
  function redraw() { if (!U()) return; if ((U().tab() === 'video' || U().tab() === 'home') && !U().cur()) U().draw(); }
  function ago(t) { var m = (Date.now() - new Date(t).getTime()) / 6e4; if (!(m >= 0)) return ''; if (m < 60) return 'vor ' + Math.max(1, Math.round(m)) + ' min'; if (m < 1440) return 'vor ' + Math.round(m / 60) + ' Std.'; m = Math.round(m / 1440); return m === 1 ? 'gestern' : m < 14 ? 'vor ' + m + ' Tagen' : m < 60 ? 'vor ' + Math.round(m / 7) + ' Wochen' : m < 365 ? 'vor ' + Math.round(m / 30) + ' Monaten' : m < 730 ? 'vor einem Jahr' : 'vor ' + Math.floor(m / 365) + ' Jahren'; }
  function cnt(n) { n = +n || 0; return n >= 1e6 ? nf(n / 1e6, 1) + ' Mio.' : n >= 1e4 ? nf(Math.round(n / 1e3)) + ' Tsd.' : nf(n); }
  function secs(d) { var m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(d || ''); return m ? (+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0) : 0; }
  function hms(s) { s = Math.floor(s); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + HD.z(m) : m) + ':' + HD.z(s % 60); }
  /* Titel kommen teils mit HTML-Zeichen wie &amp; */
  function plain(t) { return String(t || '').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); }

  /* Ergebnis k einmal laden und merken; fn liefert ein Versprechen */
  function once(k, fn, min) {
    var m = mem[k]; if ((!m || Date.now() - m.at > min * 6e4) && !load[k] && !(err[k] && Date.now() - err[k].at < 6e4)) {
      load[k] = 1; fn().then(function (r) { mem[k] = { at: Date.now(), r: r }; delete err[k]; }, function (e) { err[k] = { at: Date.now(), t: e.message || 'Keine Verbindung' }; }).then(function () { delete load[k]; redraw(); });
    }
    return m ? m.r : null;
  }
  function wait(k, what) { return err[k] ? '<section class="glass empty"><p>' + esc(err[k].t) + '</p>' + btn('vneu:' + k, 'Noch einmal', 'gh') + '</section>' : '<p class="mut vwait">' + (what || 'Lädt …') + '</p>'; }
  A.vneu = function (k) { delete err[k]; delete mem[k]; U().draw(); };

  /* ================= Gemeinsames Konto über die Server-Funktion =================
     vz[dienst] = { a: Zugang, x: gültig bis, cid, u }. Nur ein kurzlebiger Zugang liegt auf dem Gerät. */
  var zl = {}, zn = {};
  function zk(d) { var z = (HD.local('vz') || {})[d]; return z && HD.link.who() && z.w === HD.link.who() ? z : null; }
  function zput(d, j) { var z = Object.assign({}, HD.local('vz')); if (j) z[d] = { a: j.a, x: Date.now() + (j.s - 90) * 1000, cid: j.cid, u: j.u || {}, w: HD.link.who() }; else delete z[d]; HD.local('vz', z); return j && z[d]; }
  function zhol(d, alt) {
    if (!zl[d]) zl[d] = HD.link.konto({ dienst: d, alt: alt }).then(function (j) { zl[d] = null; return zput(d, j); }, function (e) { zl[d] = null; zn[d] = Date.now() + 6e5; if (e.code === 'konto-leer') { var da = zk(d); zput(d, null); if (da) redraw(); } throw e; }); return zl[d];
  }
  /* neue Geräte finden das Konto von selbst */
  V.such = function () { if (!HD.link.who() || document.hidden || V.on()) return; ['yt', 'tw'].forEach(function (d) { if (!zk(d) && !(zn[d] > Date.now())) { zn[d] = Date.now() + 6e5; zhol(d).then(function () { mem = {}; err = {}; redraw(); }, function () { }); } }); };

  /* ================= YouTube: Daten ================= */
  function yown() { return get('yt').key || ''; }
  function ykey() { return yown() || (zk('yt') ? 'konto' : ''); }
  /* Abos: aus dem Konto und die hier gemerkten */
  function abos() { var l = zk('yt') ? (HD.local('vsub') || {}).l || [] : [], h = {}; l.forEach(function (x) { h[x.id] = 1; }); return l.concat(list('ytabo').filter(function (x) { return !h[x.id]; })); }
  function konAbo(id) { return zk('yt') && ((HD.local('vsub') || {}).l || []).some(function (x) { return x.id === id; }); }
  function getSubs() { var c = HD.local('vsub'); if (!zk('yt')) return; if (c && !mem.subs) mem.subs = { at: c.at, r: 1 }; return once('subs', async function () { var l = [], p = '', i, j; for (i = 0; i < 20; i++) { j = await yt('subscriptions', { part: 'snippet', mine: 'true', maxResults: 50, order: 'relevance', pageToken: p }); (j.items || []).forEach(function (x) { var q = x.snippet; l.push({ id: q.resourceId.channelId, t: plain(q.title), i: ((q.thumbnails || {}).default || {}).url || '' }); }); p = j.nextPageToken; if (!p) break; } var alt = ((HD.local('vsub') || {}).l || []).length; HD.local('vsub', { at: Date.now(), l: l }); if (alt !== l.length) { delete mem.feed; HD.local('vfeed', null); } return 1; }, 360); }
  async function yt(path, p, neu) {
    var z = zk('yt'), r, o = {}; if (z) { if (Date.now() > z.x || neu) z = await zhol('yt', neu ? z.a : ''); o.headers = { Authorization: 'Bearer ' + z.a }; } else p.key = yown(); try { r = await fetch('https://www.googleapis.com/youtube/v3/' + path + '?' + form(p), o); } catch (e) { throw new Error('YouTube ist gerade nicht erreichbar.'); }
    if (r.status === 401 && z && !neu) return yt(path, p, 1);
    var j = await r.json().catch(function () { return {}; }); if (r.ok) return j;
    var w = j.error && ((j.error.errors || [])[0] || {}).reason || '', m = j.error && j.error.message || ''; throw Object.assign(new Error(/quota|rateLimit/i.test(w) ? 'Das kostenlose Tageskontingent von YouTube ist aufgebraucht. Es füllt sich morgens wieder auf.' : /API key not valid/i.test(m) ? 'YouTube erkennt den Schlüssel nicht. Prüfe ihn in den Video-Einstellungen.' : /referer/i.test(m) ? 'Der Schlüssel ist nicht für diese Adresse freigegeben.' : /accessNotConfigured/i.test(w) || /has not been used|disabled/i.test(m) ? 'Die „YouTube Data API v3“ ist im Google-Projekt noch nicht eingeschaltet.' : 'YouTube meldet einen Fehler (' + r.status + ').'), { why: w, st: r.status });
  }
  function vid(x) { var s = x.snippet || {}, c = x.contentDetails || {}, st = x.statistics || {}; return { id: x.id, t: plain(s.title), c: s.channelTitle, ci: s.channelId, at: s.publishedAt, d: secs(c.duration), v: +st.viewCount || 0, live: s.liveBroadcastContent === 'live' ? 1 : 0, soon: s.liveBroadcastContent === 'upcoming' ? 1 : 0 }; }
  async function full(ids) { var o = [], i; for (i = 0; i < ids.length; i += 50) o = o.concat((await yt('videos', { part: 'snippet,contentDetails,statistics', id: ids.slice(i, i + 50).join(','), hl: 'de' })).items || []); return o.map(vid); }
  async function ysearch(t, a) {
    var j = await yt('search', { part: 'snippet', q: t, maxResults: 24, type: a === 'kanal' ? 'channel' : 'video', eventType: a === 'live' ? 'live' : '', videoEmbeddable: a === 'kanal' ? '' : 'true', regionCode: 'DE', relevanceLanguage: 'de' });
    if (a === 'kanal') return j.items.map(function (x) { return { k: 1, id: x.id.channelId, t: plain(x.snippet.title), i: ((x.snippet.thumbnails || {}).default || {}).url || '' }; });
    var ids = j.items.map(function (x) { return x.id.videoId; }), l = await full(ids); return l.sort(function (x, y) { return ids.indexOf(x.id) - ids.indexOf(y.id); });
  }
  async function chan(id) { var c = (await yt('channels', { part: 'snippet,statistics', id: id, hl: 'de' })).items; if (!c || !c[0]) throw new Error('Kanal nicht gefunden'); var s = c[0].snippet; return { id: id, t: plain(s.title), i: (s.thumbnails.default || {}).url || '', n: +c[0].statistics.subscriberCount || 0, l: await full(await ups(id, 30)) }; }
  async function ups(id, n) { try { return ((await yt('playlistItems', { part: 'contentDetails', playlistId: 'UU' + id.slice(2), maxResults: n })).items || []).map(function (x) { return x.contentDetails.videoId; }); } catch (e) { if (e.st === 404) return []; throw e; } }
  async function feed() {
    var l = abos().slice(0, 60), ids = [], i, r; for (i = 0; i < l.length; i += 8) { r = await Promise.all(l.slice(i, i + 8).map(function (c) { return ups(c.id, 5); })); r.forEach(function (x) { ids = ids.concat(x); }); }
    r = (await full(ids)).filter(function (x) { return x.live || x.soon || x.d > 61; }).sort(function (a, b) { return a.at < b.at ? 1 : -1; }).slice(0, 60); HD.local('vfeed', { at: Date.now(), k: l.length, l: r.slice(0, 24) }); return r;
  }
  function getFeed() { var f = HD.local('vfeed'), n = Math.min(60, abos().length); if (!mem.feed && f && f.k === n) mem.feed = { at: f.at, r: f.l }; return once('feed', feed, 30); }
  /* Link, @Name oder Kennung erkennen */
  function ylink(t) {
    t = t.trim(); var m = /(?:youtu\.be\/|[?&]v=|\/(?:shorts|live|embed)\/)([\w-]{11})/.exec(t), p = /[?&]list=([\w-]{12,})/.exec(t), s = /[?&]t=(\d+)/.exec(t), c = /\/channel\/(UC[\w-]{22})/.exec(t) || /^(UC[\w-]{22})$/.exec(t), h = /youtube\.com\/(@[^/?\s]+)/.exec(t) || /^(@[^/?\s]+)$/.exec(t);
    return m ? { id: m[1], list: p && p[1], s: s ? +s[1] : 0 } : p && /youtu/.test(t) ? { list: p[1] } : c ? { ci: c[1] } : h ? { h: decodeURIComponent(h[1]) } : null;
  }
  async function toCh(t) { var k = ylink(t), j; if (k && k.ci) return k.ci; j = k && k.h ? await yt('channels', { part: 'id', forHandle: k.h }) : null; if (j && j.items && j.items[0]) return j.items[0].id; throw new Error('Kanal nicht gefunden. Nimm den Link oder den Namen mit @.'); }

  /* ================= Twitch: Daten ================= */
  var TS = 'user:read:follows', pend = null, ref = null;
  var TWID = 'qhmlxc43dso65keaqbjt0e6ijd9eix';                 /* öffentliche Kennung der Twitch-Anwendung, kein Geheimnis */
  function tid() { var z = zk('tw'); return !HD.local('twt') && z ? z.cid : get('tw').key || TWID; }
  function tok() { var z = zk('tw'); return HD.local('twt') || (z && { a: z.a, ex: z.x, u: z.u, z: 1 }); }
  function tpost(u, o) { return fetch('https://id.twitch.tv/oauth2/' + u, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: form(o) }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, st: r.status, j: j }; }); }); }
  function keep(j) { var o = tok() || {}; HD.local('twt', Object.assign({}, o, { a: j.access_token, r: j.refresh_token || o.r, ex: Date.now() + (j.expires_in - 120) * 1000 })); }
  /* Der Erneuerungsschlüssel gilt nur einmal, deshalb nie zwei Erneuerungen gleichzeitig */
  function renew() { var t = tok(); if (t && t.z) return zhol('tw', Date.now() > t.ex ? '' : t.a); if (!ref) ref = tpost('token', { client_id: tid(), grant_type: 'refresh_token', refresh_token: tok().r }).then(function (r) { ref = null; if (r.ok) return keep(r.j); if (r.st === 400 || r.st === 401) { HD.local('twt', null); throw new Error('Bitte melde dich neu bei Twitch an.'); } throw new Error('Twitch ist gerade nicht erreichbar.'); }, function () { ref = null; throw new Error('Twitch ist gerade nicht erreichbar.'); }); return ref; }
  async function tw(path, p, again) {
    if (!tok()) throw new Error('Melde dich zuerst bei Twitch an.'); if (Date.now() > tok().ex) await renew(); var r;
    try { r = await fetch('https://api.twitch.tv/helix/' + path + '?' + form(p || {}), { headers: { Authorization: 'Bearer ' + tok().a, 'Client-Id': tid() } }); } catch (e) { throw new Error('Twitch ist gerade nicht erreichbar.'); }
    if (r.status === 401 && !again) { await renew(); return tw(path, p, 1); } if (!r.ok) throw new Error('Twitch meldet einen Fehler (' + r.status + ').'); return r.json();
  }
  function st(x) { return { ch: x.user_login, n: x.user_name, t: x.title, g: x.game_name, v: x.viewer_count, at: x.started_at, i: (x.thumbnail_url || '').replace('{width}', HD.lite() ? 320 : 440).replace('{height}', HD.lite() ? 180 : 248) }; }
  function thumb(c) { return 'https://static-cdn.jtvnw.net/previews-ttv/live_user_' + c + (HD.lite() ? '-320x180.jpg?' : '-440x248.jpg?') + Math.floor(Date.now() / 3e5); }
  /* ohne Anmeldung: Twitch liefert für Kanäle, die offline sind, ein Ersatzbild */
  async function favLive() { return (await Promise.all(list('twabo').slice(0, 30).map(function (c) { return fetch(thumb(c)).then(function (r) { return r.ok && !/404_preview/.test(r.url) ? { ch: c, n: c, t: '', g: '', i: thumb(c) } : null; }, function () { return null; }); }))).filter(Boolean); }
  async function live() {
    var l = [], f = list('twabo'), h = {}; if (tok()) { l = (await tw('streams/followed', { user_id: tok().u.id, first: 100 })).data.map(st); l.forEach(function (x) { h[x.ch] = 1; }); f = f.filter(function (c) { return !h[c]; }); if (f.length) l = l.concat((await tw('streams', { user_login: f.slice(0, 90) })).data.map(st)); }
    else l = await favLive(); return l.sort(function (a, b) { return (b.v || 0) - (a.v || 0); });
  }
  function getLive() { return tok() || list('twabo').length ? once('live', live, V.on() ? 6 : 2) : []; }
  function tlink(t) { t = t.trim(); var v = /twitch\.tv\/videos\/(\d+)/.exec(t), c = /(?:clips\.twitch\.tv\/|\/clip\/)([\w-]+)/.exec(t), k = /twitch\.tv\/(\w{3,25})/.exec(t); return v ? { vod: v[1] } : c ? { clip: c[1] } : k ? { ch: k[1].toLowerCase() } : null; }

  /* ================= Player ================= */
  function build() {
    tv = document.createElement('div'); tv.id = 'tv'; tv.hidden = true; tv.innerHTML = '<div class="tvb"></div><div class="tvf"></div>'; chb = document.createElement('div'); chb.id = 'tvc'; chb.hidden = true;
    document.body.insertBefore(tv, $('#sheet')); document.body.insertBefore(chb, $('#sheet')); bar = tv.firstChild; box = tv.lastChild; dragMini(); window.addEventListener('resize', function () { setTimeout(V.lay, 60); });
  }
  function cmd(f, a) { var i = box.firstChild; if (i && now && now.q === 'yt' && i.contentWindow) i.contentWindow.postMessage(JSON.stringify({ event: 'command', func: f, args: a || [], id: 1 }), 'https://www.youtube.com'); }
  function iframe(u, t) { var f = document.createElement('iframe'); f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin'); f.setAttribute('allow', 'autoplay; fullscreen; encrypted-media; picture-in-picture'); f.setAttribute('allowfullscreen', ''); f.setAttribute('webkitallowfullscreen', ''); f.title = t; f.src = u; return f; }
  function put(f) { box.innerHTML = ''; box.appendChild(f); }
  function start(n) {
    X.stopRadio(); U().stopSnd(); var old = now; now = n; state = -1; if (n.q !== 'tw' || !n.ch) chat = false; var host = location.hostname, p;
    if (n.q === 'yt') {
      if (old && old.q === 'yt' && old.ready && n.id && !n.list && !old.list) { n.ready = 1; cmd('loadVideoById', [n.id, n.s || 0]); }
      else {
        p = { autoplay: 1, playsinline: 1, enablejsapi: 1, rel: 0, hl: 'de', origin: location.origin, start: n.s ? Math.floor(n.s) : '', list: n.list || '', listType: n.list ? 'playlist' : '' }; var f = iframe('https://www.youtube.com/embed/' + (n.id || 'videoseries') + '?' + form(p), 'YouTube');
        f.onload = function () { var k = 0, iv = setInterval(function () { if (!f.contentWindow || !now || now.ready || ++k > 40) return clearInterval(iv); f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), 'https://www.youtube.com'); }, 250); }; put(f);
      }
    } else if (old && old.q === 'tw' && old.ch && old.bereit && n.ch) { n.bereit = 1; n.t0 = n.t1 = Date.now(); n.stumm = old.stumm; tcmd(5, n.ch); } else { n.t0 = Date.now(); put(iframe(n.clip ? 'https://clips.twitch.tv/embed?' + form({ clip: n.clip, parent: host, autoplay: true }) : 'https://player.twitch.tv/?' + form({ channel: n.ch || '', video: n.vod || '', parent: host, autoplay: true, playsinline: true, muted: false }), 'Twitch')); }
    takt(); if (U().cur()) U().close(); if (U().tab() !== 'video' && !n.bg) { HD.local('vq', n.q); U().go('video'); } note(); chatIt(); V.lay(); redraw();
  }
  window.addEventListener('message', function (e) {
    if (e.origin !== 'https://www.youtube.com' || !now || now.q !== 'yt' || !box.firstChild || e.source !== box.firstChild.contentWindow) return; var d; try { d = JSON.parse(e.data); } catch (x) { return; }
    if (!now.ready && (d.event === 'onReady' || d.event === 'initialDelivery' || d.event === 'infoDelivery')) { now.ready = 1; ['onStateChange', 'onError'].forEach(function (f) { cmd('addEventListener', [f]); }); }
    if (d.event === 'onError') return fehler(+d.info);
    var i = d.info || {}; if (d.event === 'onStateChange') i = { playerState: d.info }; if (i.videoData && i.videoData.video_id && (now.list || !now.t) && i.videoData.title) { if (now.list) now.id = i.videoData.video_id; if (now.t !== i.videoData.title) { now.t = i.videoData.title; now.c = i.videoData.author; head(); note(); } }
    if (i.duration) now.d = i.duration; if (i.currentTime !== undefined) { now.p = i.currentTime; if (Date.now() - (now.sv || 0) > 15000) { now.sv = Date.now(); note(); } }
    if (i.playerState !== undefined && i.playerState !== state) { state = i.playerState; document.body.classList[V.on() ? 'add' : 'remove']('tvan'); if (state === 2) note(); if (state === 0) { now.p = 0; note(); if (!now.list && HD.local('vAuto') !== 0) V.next(1); } head(); }
  });
  function fehler(n) { HD.toast(n === 101 || n === 150 ? 'Dieses Video darf nur auf YouTube selbst laufen' : n === 100 ? 'Das Video gibt es nicht mehr' : n === 153 ? 'YouTube hat den Player abgelehnt (Fehler 153)' : 'Das Video lässt sich nicht abspielen'); }
  /* Verlauf mit Stelle, nur auf diesem Gerät */
  function hist() { return HD.local('vh') || []; }
  function note() { if (!now || now.q !== 'yt' || !now.id || !now.t || HD.local('vhOff')) return; var l = hist().filter(function (x) { return x.id !== now.id; }); l.unshift({ id: now.id, t: now.t, c: now.c, ci: now.ci, d: Math.round(now.d || 0), p: now.d && now.p > now.d - 20 ? 0 : Math.round(now.p || 0), w: now.d && now.p > now.d - 20 ? 1 : 0, seen: Date.now() }); HD.local('vh', l.slice(0, 60)); }
  /* ---------- Twitch: Player steuern (dieselben Nachrichten wie Twitchs eigene Einbett-Datei, ohne sie zu laden) ---------- */
  var tt1 = null, warmT = {};
  function tcmd(e, p) { var i = box.firstChild; if (i && now && now.q === 'tw' && i.contentWindow) i.contentWindow.postMessage({ eventName: e, params: p, namespace: 'twitch-embed-player-proxy' }, 'https://player.twitch.tv'); }
  window.addEventListener('message', function (e) {
    if (e.origin !== 'https://player.twitch.tv' || !now || now.q !== 'tw' || !box.firstChild || e.source !== box.firstChild.contentWindow) return; var d = e.data || {}, p = d.params || {};
    if (d.namespace === 'twitch-embed' && d.eventName === 'video.ready' && !now.bereit) { now.bereit = 1; now.t1 = Date.now(); }
    if (d.eventName !== 'UPDATE_STATE') return; var s = now.s = Object.assign({}, now.s, p); if (Date.now() - now.t0 < 800) return; lage(s.playback, p); });
  function lage(b, p) {
    if (p.muted === false && now.stumm) { now.stumm = 0; head(); } if (b === 'Playing') { now.t1 = now.t1 || Date.now(); if (!now.lief) { now.lief = 1; head(); } now.st = 0; if (now.pau) { now.pau = 0; V.lay(); } }
    else if (b === 'Buffering' && now.lief && !now.st) { now.st = Date.now(); now.hak = (now.hak || []).filter(function (t) { return Date.now() - t < 6e4; }).concat(Date.now()); }
    else if (now.lief && b === 'Idle' && !now.pau && Date.now() - now.t0 > 5000) { now.pau = 1; V.lay(); }
  }
  /* Ziel: feste kleine Stufe statt „auto“. Stockt es oder fallen Bilder aus, geht es eine Stufe tiefer. */
  function ziel() { var w = +HD.local('twq') || 0, h = HD.local('twh'); return w || (h && Date.now() - h.at < 72e5 ? h.h : HD.lite() ? 480 : 720); }
  function stufe() {
    var l = ((now.s || {}).qualitiesAvailable || []).filter(function (x) { return x.height; }), z = ziel(), r; if (!l.length) return null; l.sort(function (a, b) { return b.height - a.height || (HD.lite() ? a.framerate - b.framerate : b.framerate - a.framerate); });
    r = l.filter(function (x) { return x.height <= z; })[0]; return r || l[l.length - 1];
  }
  function runter() {
    now.hak = []; now.st = 0; now.ruhe = Date.now() + 2e4; if (HD.local('twq')) return; var s = stufe(), n = s && [720, 480, 360, 160].filter(function (h) { return h < s.height; })[0]; if (!n) return;
    HD.local('twh', { h: n, at: Date.now() }); now.qn = now.qok = 0;
  }
  function takt() { clearInterval(tt1); if (now && now.q === 'tw' && !now.clip) tt1 = setInterval(tick, 1000); }
  function tick() {
    if (!now || now.q !== 'tw' || document.hidden) return; var t = Date.now(), s = now.s || {}, a = t - now.t0, q, f;
    if (!now.bereit) { if (a > 25000 && !now.neu) { now.neu = 1; A.twneu(); } return; }
    if (a < 1500) return; if (!now.lief && s.playback === 'Playing') lage('Playing', {});
    /* ohne Ton starten, wenn das Gerät den Ton nicht von selbst erlaubt */
    if (!now.lief && !now.mv && now.t1 && t - now.t1 > 2500 && /Ready|Idle/.test(s.playback)) { now.mv = now.stumm = 1; tcmd(10, true); tcmd(3); head(); }
    if (!now.qok && (now.qn || 0) < 5 && (q = stufe()) && t - (now.qt || 0) > 2500) { if (s.quality === q.group) { now.qok = 1; now.ruhe = t + 8000; } else { now.qn = (now.qn || 0) + 1; now.qt = t; tcmd(8, q.group); } }
    if (!now.lief || t < (now.ruhe || 0)) { now.fv = null; return; }
    f = ((s.stats || {}).videoStats || {}).skippedFrames || 0; if (!now.fv || f < now.fv.f) now.fv = { f: f, t: t }; if (t - now.fv.t > 1e4) { if (f - now.fv.f > 50) runter(); now.fv = null; }
    if ((now.hak || []).length > 2 || (now.st && t - now.st > 8000)) runter();
  }
  A.twneu = function () { if (!now || now.q !== 'tw') return; var n = { q: 'tw', ch: now.ch, vod: now.vod, clip: now.clip, n: now.n, t: now.t, neu: now.neu, bg: 1 }; now = null; if (U().cur() === 'vmehr') U().close(); var c = chat; start(n); chat = c; };
  A.twq = function (x) { HD.local('twq', x || null); HD.local('twh', null); if (now) now.qn = now.qok = now.qt = 0; A.vmehr(); };
  A.twton = function () {
    if (!now) return; var me = now; tcmd(10, false); tcmd(3); now.stumm = 0; head();
    setTimeout(function () { if (now !== me || !me.s || me.s.playback === 'Playing' || me.s.playback === 'Buffering') return; tcmd(10, true); tcmd(3); HD.toast('Tippe im Bild auf das Lautsprecher-Symbol'); }, 1500);
  };
  /* Verbindungen schon öffnen, bevor ein Video angetippt wird */
  function warm(s) { if (warmT[s]) return; warmT[s] = 1; (s === 'tw' ? ['https://player.twitch.tv', 'https://static.twitchcdn.net', 'https://gql.twitch.tv', 'https://usher.ttvnw.net', 'https://static-cdn.jtvnw.net'] : ['https://www.youtube.com', 'https://i.ytimg.com']).forEach(function (u) { var l = document.createElement('link'); l.rel = 'preconnect'; l.href = u; document.head.appendChild(l); }); }

  /* ---------- Chat: leichte Ansicht zum Mitlesen. Der volle Twitch-Chat ist eine eigene große Seite und kommt erst auf Wunsch. ---------- */
  var voll = false, ws = null, cq = [], ct = null, cw = 0;
  function chatAus() { clearTimeout(cw); clearInterval(ct); ct = null; cq = []; if (ws) { var w = ws; ws = null; w.onclose = w.onmessage = w.onopen = null; try { w.close(); } catch (e) { } } }
  function chatIt() {
    var c = now && now.ch && chat ? now.ch : '', k = c + (voll ? '*' : ''); if (chb.getAttribute('data-c') === k) return; chb.setAttribute('data-c', k); chatAus(); chb.innerHTML = ''; if (!c) return;
    if (voll) { chb.appendChild(iframe('https://www.twitch.tv/embed/' + c + '/chat?darkpopout&parent=' + location.hostname, 'Twitch-Chat')); return; }
    chb.innerHTML = '<div class="tcl"><p class="mut">Verbindet …</p></div><button class="tcb" data-a="vcvoll">Mitschreiben</button>'; irc(c);
  }
  A.vcvoll = function () { voll = true; chatIt(); };
  function irc(c) {
    var w; try { w = ws = new WebSocket('wss://irc-ws.chat.twitch.tv:443'); } catch (e) { return; }
    w.onopen = function () { w.send('CAP REQ :twitch.tv/tags twitch.tv/commands'); w.send('NICK justinfan' + (1e4 + Math.floor(Math.random() * 8e4))); w.send('JOIN #' + c); var l = $('.tcl'); if (l) l.innerHTML = '<p class="mut">Chat ist verbunden.</p>'; };
    w.onmessage = function (e) { String(e.data).split('\r\n').forEach(function (z) { if (z.slice(0, 4) === 'PING') return w.send('PONG' + z.slice(4)); zeile(z); }); };
    w.onclose = function () { if (ws === w) { ws = null; cw = setTimeout(function () { if (now && now.ch === c && chat && !voll) irc(c); }, 5000); } };
    clearInterval(ct); ct = setInterval(zeig, HD.lite() ? 1000 : 400);
  }
  function zeile(z) {
    var m = /^@(\S+) :(\S+?)(?:!\S+)? (\w+) #\w+(?: :([\s\S]*))?$/.exec(z), g = {}; if (!m) return; m[1].split(';').forEach(function (x) { var i = x.indexOf('='); g[x.slice(0, i)] = x.slice(i + 1); });
    if (m[3] === 'CLEARCHAT' || m[3] === 'CLEARMSG') { var u = g['target-user-id'], id = g['target-msg-id']; cq = cq.filter(function (x) { return id ? x.id !== id : u ? x.u !== u : false; }); [].forEach.call(document.querySelectorAll('.tcl p'), function (p) { if (id ? p.getAttribute('data-i') === id : !u || p.getAttribute('data-u') === u) p.parentNode.removeChild(p); }); return; }
    if (m[3] !== 'PRIVMSG') return; var t = (m[4] || '').replace(/^\u0001ACTION ([\s\S]*)\u0001$/, '$1'); cq.push({ id: g.id || '', u: g['user-id'] || '', n: (g['display-name'] || m[2]).replace(/\\s/g, ' '), f: g.color, t: t, e: g.emotes }); if (cq.length > 50) cq.shift();
  }
  function farbe(f) { var m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(f || ''); if (!m) return '#bf94ff'; var c = m.slice(1).map(function (x) { return parseInt(x, 16); }), l = c[0] * .3 + c[1] * .59 + c[2] * .11; if (l < 120) c = c.map(function (x) { return Math.round(x + (255 - x) * (.3 + (120 - l) / 240)); }); return 'rgb(' + c.join(',') + ')'; }
  function emo(t, e) {
    if (!e) return esc(t); var z = Array.from(t), p = [], i = 0, h = ''; e.split('/').forEach(function (x) { var k = x.split(':'); if (/^\w+$/.test(k[0]) && k[1]) k[1].split(',').forEach(function (r) { r = r.split('-'); p.push([+r[0], +r[1], k[0]]); }); }); p.sort(function (a, b) { return a[0] - b[0]; });
    p.forEach(function (x) { if (x[0] < i) return; h += esc(z.slice(i, x[0]).join('')) + '<img alt="' + esc(z.slice(x[0], x[1] + 1).join('')) + '" src="https://static-cdn.jtvnw.net/emoticons/v2/' + x[2] + '/static/dark/1.0">'; i = x[1] + 1; }); return h + esc(z.slice(i).join(''));
  }
  function zeig() {
    var l = $('.tcl'); if (!l || !cq.length || document.hidden || chb.hidden) return; var unten = l.scrollHeight - l.scrollTop - l.clientHeight < 60, max = HD.lite() ? 40 : 90; if (!unten) return;
    l.insertAdjacentHTML('beforeend', cq.splice(0).map(function (x) { return '<p data-i="' + esc(x.id) + '" data-u="' + esc(x.u) + '"><b style="color:' + farbe(x.f) + '">' + esc(x.n) + '</b>: ' + emo(x.t, x.e) + '</p>'; }).join('')); while (l.childNodes.length > max) l.removeChild(l.firstChild); l.scrollTop = l.scrollHeight;
  }
  function xb(a, i, l) { return '<button data-a="' + a + '" aria-label="' + l + '">' + ic(i, 20) + '</button>'; }
  function head() {
    if (!now) return; var m = mode(), yq = now.q === 'yt'; bar.innerHTML = '<span><b>' + esc(now.t || now.n || now.ch || (now.list ? 'Playlist' : yq ? 'YouTube' : 'Twitch')) + (now.q === 'tw' && !now.clip && !now.lief ? ' · lädt …' : '') + '</b></span>' + (now.stumm ? '<button class="tvt" data-a="twton">Ton an</button>' : '') +
      (m === 'mini' ? xb('vgross', 'expand', 'Groß zeigen') : (now.ch ? xb('vchat', 'chat', 'Chat ein oder aus') : '') + (yq && queue.length > 1 && !now.list && m === 'tab' ? xb('vnext:1', 'fwd', 'Nächstes Video') : '') + (m === 'tab' ? xb('vmehr', 'dots', 'Mehr') : '') + xb('vkino', m === 'kino' ? 'shrink' : 'expand', m === 'kino' ? 'Verkleinern' : 'Ganzer Bildschirm')) + xb('vzu', 'x', 'Video schließen');
  }
  function mode() { return kino ? 'kino' : U().tab() === 'video' ? 'tab' : 'mini'; }
  function rect(e, x, y, w, h) { e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.width = w + 'px'; e.style.height = h + 'px'; }
  V.lay = function () {
    var p = $('#page'); if (!tv || !p) return; var W = window.innerWidth, H = window.innerHeight, on = !!now && !U().framed(), m = mode(), tt = now && now.q === 'tw', w, h, B = 34, quer = W > H && W >= 560, s = 1, sf = parseInt(getComputedStyle(p).paddingTop, 10) || 0;
    tv.hidden = !on; chb.hidden = !(on && chat && m !== 'mini'); p.style.left = p.style.top = ''; document.body.classList[on && m === 'tab' ? 'add' : 'remove']('tvon'); document.body.classList[V.on() ? 'add' : 'remove']('tvan'); document.body.classList[on && m === 'kino' ? 'add' : 'remove']('tvkino'); if (!on) return; tv.className = m;
    if (m === 'kino') { var cw = chat ? quer ? Math.min(340, Math.round(W * .32)) : 0 : 0, ch = chat && !quer ? Math.round(H * .45) : 0; rect(tv, 0, 0, W - cw, H - ch); rect(box, 0, 0, W - cw, H - ch); if (chat) rect(chb, quer ? W - cw : 0, quer ? 0 : H - ch, quer ? cw : W, quer ? H : ch); }
    else if (m === 'tab' && quer) { var t0 = H < 500 ? 6 : 40; w = Math.max(400, Math.round(W * .58) - 14); h = Math.max(tt ? 300 : 200, Math.round(w * 9 / 16)); h = Math.min(h, Math.max(tt ? 300 : 200, H - t0 - B - 74)); rect(tv, 12, t0, w, h + B); rect(box, 0, B, w, h); p.style.left = w + 12 + 'px'; var ct0 = t0 > 12 ? 12 : t0; rect(chb, w + 22, ct0, W - w - 34, H - ct0 - 80); }
    else if (m === 'tab') { w = W; h = Math.max(tt ? 300 : 200, Math.round(w * 9 / 16)); var tp = Math.min(44, sf > 30 ? sf - 20 : 0); rect(tv, 0, tp, w, h + B); rect(box, 0, B, w, h); p.style.top = tp + h + B + 'px'; rect(chb, 0, tp + h + B, W, H - tp - h - B - 76); }
    else { w = tt ? 400 : 356; h = tt ? 300 : 200; s = Math.min(W >= 1000 ? 1 : .72, (W - 20) / w); var P = HD.local('tvp') || { x: 1, y: .82 }, mw = Math.round(w * s), mh = Math.round(h * s) + 32; rect(tv, Math.round(8 + P.x * (W - mw - 16)), Math.round(8 + P.y * (H - mh - 16)), mw, mh); rect(box, 0, 32, w, h); }
    box.style.webkitTransform = box.style.transform = s === 1 ? '' : 'scale(' + s + ')'; head();
  };
  function dragMini() {
    var d = null; function pt(e) { return e.touches ? e.touches[0] : e; }
    function dn(e) { if (mode() !== 'mini' || e.target.closest('button')) return; var q = pt(e); d = { x: q.clientX - tv.offsetLeft, y: q.clientY - tv.offsetTop }; tv.classList.add('zieh'); document.addEventListener('touchmove', mv, { passive: false }); e.preventDefault(); }
    function mv(e) { if (!d) return; var q = pt(e), W = window.innerWidth - tv.offsetWidth, H = window.innerHeight - tv.offsetHeight; tv.style.left = Math.max(4, Math.min(W - 4, q.clientX - d.x)) + 'px'; tv.style.top = Math.max(4, Math.min(H - 4, q.clientY - d.y)) + 'px'; e.preventDefault(); }
    function up() { if (!d) return; d = null; document.removeEventListener('touchmove', mv, { passive: false }); tv.classList.remove('zieh'); var W = window.innerWidth - tv.offsetWidth - 16, H = window.innerHeight - tv.offsetHeight - 16; HD.local('tvp', { x: Math.max(0, Math.min(1, (tv.offsetLeft - 8) / W)), y: Math.max(0, Math.min(1, (tv.offsetTop - 8) / H)) }); }
    bar.addEventListener('touchstart', dn, { passive: false }); bar.addEventListener('mousedown', dn); document.addEventListener('mousemove', mv); document.addEventListener('touchend', up); document.addEventListener('touchcancel', up); document.addEventListener('mouseup', up);
  }
  V.close = function () { if (!now) return false; note(); now = null; kino = chat = false; queue = []; box.innerHTML = ''; takt(); chatIt(); V.lay(); redraw(); return true; };
  /* läuft gerade etwas? Dann kein Bilderrahmen, kein Nachtdimmen, kein Zurück zur Uhr */
  V.on = function () { return !!now && !(now.q === 'yt' && (state === 2 || state === 0)) && !(now.q === 'tw' && now.pau); };
  V.pause = function () { if (!now) return false; if (now.q === 'yt') cmd('pauseVideo'); else V.close(); return true; };
  V.resume = function () { if (!now || now.q !== 'yt') return false; cmd('playVideo'); return true; };
  V.next = function (d) { var i = now ? queue.map(function (x) { return x.id; }).indexOf(now.id) : -1, n = i > -1 && queue[i + d]; if (!n) return false; start(Object.assign({ q: 'yt' }, n, { s: pos(n.id), bg: 1, p: 0, ready: 0, sv: 0 })); return true; };
  V.cur = function () { return now; };
  function pos(id) { var h = hist().filter(function (x) { return x.id === id; })[0]; return h && h.p > 20 ? h.p : 0; }
  A.vzu = function () { V.close(); }; A.vkino = function () { kino = !kino; V.lay(); }; A.vchat = function () { chat = !chat; voll = false; chatIt(); V.lay(); }; A.vnext = function (d) { V.next(+d); };
  A.vgross = function () { HD.local('vq', now.q); U().go('video'); };
  function url(n) { return n.q === 'tw' ? n.clip ? 'https://clips.twitch.tv/' + n.clip : 'https://www.twitch.tv/' + (n.vod ? 'videos/' + n.vod : n.ch) : n.list && !n.id ? 'https://www.youtube.com/playlist?list=' + n.list : 'https://www.youtube.com/watch?v=' + n.id; }
  A.vext = function () { var u = url(now); V.pause(); window.open(u, '_blank', 'noopener'); };
  A.vmehr = function () { if (!now) return; if (now.q === 'yt' && now.id) return A.vinfo(now.id); var c = now.ch; U().open(now.n || c || 'Twitch', '<div class="btns">' + (c ? btn('twfav:' + c, list('twabo').indexOf(c) > -1 ? '♥ Aus der Liste nehmen' : '♥ Kanal merken', 'gh') + (tok() ? btn('twk:' + c, 'Kanal ansehen', 'gh') : '') : '') + btn('vext', now.q === 'tw' ? 'Bei Twitch öffnen' : 'Bei YouTube öffnen', 'gh') + '</div>' + (now.q === 'tw' && !now.clip ? '<h3>Bildqualität</h3><div class="chips">' + [['', 'Automatisch'], ['720', '720p'], ['480', '480p'], ['360', '360p'], ['160', '160p'], ['9999', 'Beste']].map(function (x) { return chip('twq:' + x[0], x[1], (HD.local('twq') || '') === x[0]); }).join('') + '</div><p style="margin-top:8px">Automatisch nimmt weniger, sobald das Bild stockt.</p><div class="btns">' + btn('twneu', 'Stream neu laden', 'gh') + '</div>' : ''), 'vmehr'); };

  /* ================= YouTube: Oberfläche ================= */
  function find(id) { var r = null; [now && now.id === id ? [now] : [], queue].concat(Object.keys(mem).map(function (k) { var x = mem[k].r; return Array.isArray(x) ? x : x && x.l || []; }), [hist(), list('merk')]).some(function (l) { r = l.filter(function (x) { return x && x.id === id && x.t; })[0] || null; return r; }); return r || { id: id }; }
  function vcard(x) {
    var h = hist().filter(function (y) { return y.id === x.id; })[0], p = h && h.d ? (h.w ? 1 : h.p / h.d) : 0;
    return '<div class="vc' + (now && now.id === x.id ? ' on' : '') + '"><button data-a="vp:' + x.id + '"><span class="vt"><img loading="lazy" decoding="async" src="https://i.ytimg.com/vi/' + x.id + '/mqdefault.jpg" alt="">' + (x.live ? '<em class="vlive">LIVE</em>' : x.soon ? '<em>Bald</em>' : x.d ? '<em>' + hms(x.d) + '</em>' : '') + (p ? '<u><i style="width:' + Math.round(p * 100) + '%"></i></u>' : '') + '</span><b>' + esc(x.t) + '</b></button><div class="vx"><small>' + esc(x.c || '') + (x.at ? '<br>' + (x.v ? cnt(x.v) + ' Aufrufe · ' : '') + ago(x.at) : '') + '</small><button data-a="vinfo:' + x.id + '" aria-label="Mehr zu ' + esc(x.t) + '">' + ic('dots', 20) + '</button></div></div>';
  }
  function grid(l, k) { return l.length ? '<div class="vg" data-k="' + k + '">' + l.slice(0, nv).map(vcard).join('') + '</div>' + mehr(l) : ''; }
  function mehr(l) { return l.length > nv ? '<div class="btns">' + btn('vmz', 'Mehr zeigen', 'gh') + '</div>' : ''; }
  A.vmz = function () { nv += 24; U().draw(); };
  A.vp = function (id, b) { var x = find(id), g = b && b.closest ? b.closest('.vg') : null; queue = g ? [].slice.call(g.querySelectorAll('.vt')).map(function (e) { return e.parentNode.getAttribute('data-a').slice(3); }).map(find) : [x]; start(Object.assign({ q: 'yt' }, x, { s: pos(id), p: 0, ready: 0, sv: 0 })); };
  A.vinfo = function (id) { var x = find(id), m = list('merk').some(function (y) { return y.id === id; }), ab = x.ci && list('ytabo').some(function (y) { return y.id === x.ci; }), ka = konAbo(x.ci); U().open('Video', '<img class="vbig" src="https://i.ytimg.com/vi/' + id + '/mqdefault.jpg" alt=""><h3 style="margin-top:12px">' + esc(x.t || '') + '</h3><p>' + esc(x.c || '') + '</p><div class="btns">' + (now && now.id === id ? '' : btn('vp:' + id, 'Abspielen')) + btn('vmerk:' + id, m ? 'Aus der Merkliste' : 'Später ansehen', 'gh') + '</div><div class="btns">' + (x.ci && ykey() ? btn('vkan:' + x.ci, 'Zum Kanal', 'gh') + (ka ? '' : btn('vabo:' + x.ci, ab ? 'Kanal entfernen' : 'Kanal folgen', 'gh')) : '') + btn('vyt:' + id, 'Bei YouTube öffnen', 'gh') + '</div>', 'vinfo'); };
  A.vyt = function (id) { V.pause(); window.open('https://www.youtube.com/watch?v=' + id, '_blank', 'noopener'); };
  A.vmerk = function (id) { var l = list('merk'), n = l.filter(function (x) { return x.id !== id; }), x = find(id); if (n.length === l.length) { n.unshift({ id: id, t: x.t || 'Video', c: x.c || '', ci: x.ci || '', d: x.d || 0 }); HD.toast('Auf der Merkliste'); } else HD.toast('Von der Merkliste genommen'); putl('merk', n.slice(0, 200)); A.vinfo(id); };
  A.vkan = function (id) { HD.local('vq', 'yt'); view.yt = 'k:' + id; if (U().cur()) U().close(); U().go('video'); };
  A.vabo = async function (id) { var l = list('ytabo'), n = l.filter(function (x) { return x.id !== id; }), c; if (n.length === l.length) { try { c = (await yt('channels', { part: 'snippet', id: id })).items[0].snippet; } catch (e) { return HD.toast(e.message); } n.push({ id: id, t: plain(c.title), i: (c.thumbnails.default || {}).url || '' }); HD.toast('Du folgst jetzt ' + plain(c.title)); } else HD.toast('Entfernt'); putl('ytabo', n); delete mem.feed; HD.local('vfeed', null); if (U().cur()) U().close(); else U().draw(); };
  A.vv = function (x) { var s = src(); nv = 24; view[s] = x; q[s] = ''; if ($('#v-q')) $('#v-q').value = ''; $('#page').scrollTop = 0; U().draw(); };
  A.vart = function (x) { art = x; U().draw(); };
  A.vq = function (s) { nv = 24; HD.local('vq', s); $('#page').scrollTop = 0; U().draw(); };
  A.vsuch = function () {
    var s = src(), t = U().val('v-q'), k; if (!t) return HD.toast('Gib zuerst etwas ein'); if ($('#v-q')) $('#v-q').blur();
    if ((k = tlink(t)) && /twitch/.test(t)) { HD.local('vq', 'tw'); $('#v-q').value = ''; queue = []; return start(Object.assign({ q: 'tw' }, k)); }
    k = ylink(t); if (k && (k.id || k.list)) { HD.local('vq', 'yt'); $('#v-q').value = ''; queue = []; return V.link(k); }
    if (s === 'tw') { if (!tok()) return A.twp(t.toLowerCase().replace(/[^a-z0-9_]/g, '')); q.tw = t; return U().draw(); }
    if (!ykey()) return HD.toast('Ohne Schlüssel gehen nur Links. Tippe auf „YouTube verbinden“.'); if (k) return toCh(t).then(A.vkan, function (e) { HD.toast(e.message); }); q.yt = t; U().draw();
  };
  V.link = function (k) { start({ q: 'yt', id: k.id, list: k.list, s: k.s || 0 }); if (k.id && !k.list) fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + k.id)).then(function (r) { return r.json(); }).then(function (j) { if (now && now.id === k.id && !now.t) { now.t = j.title; now.c = j.author_name; head(); note(); redraw(); } }).catch(function () { }); };
  function leer(t, p, b) { return '<section class="glass empty"><h2>' + t + '</h2><p>' + p + '</p>' + (b || '') + '</section>'; }
  function weiter() { return hist().filter(function (x) { return !x.w && x.p > 20; }); }
  function ytPage() {
    getSubs(); var k = ykey(), v = view.yt, ab = abos(), kto = !!zk('yt'), T = [], h, r; if (k) T = [['', 'Neu'], ['hot', 'Beliebt'], ['10', 'Musik'], ['20', 'Gaming'], ['abo', 'Kanäle']].concat(kto ? [['pl', 'Playlists']] : []); T = T.concat([['merk', 'Merkliste'], ['hist', 'Verlauf']]); if (!k && ['merk', 'hist'].indexOf(v) < 0) v = weiter().length || hist().length ? 'hist' : 'start';
    h = '<div class="chips vch">' + T.map(function (x) { return chip('vv:' + x[0], x[1], !q.yt && v === x[0]); }).join('') + '</div>';
    if (q.yt) { h = '<div class="chips vch">' + [['video', 'Videos'], ['live', 'Live'], ['kanal', 'Kanäle']].map(function (x) { return chip('vart:' + x[0], x[1], art === x[0]); }).join('') + chip('vv:' + v, 'Suche beenden') + '</div>'; r = once('s:' + art + ':' + q.yt, function () { return ysearch(q.yt, art); }, 120); return h + (!r ? wait('s:' + art + ':' + q.yt, 'Sucht …') : !r.length ? leer('Nichts gefunden', 'Versuch es mit anderen Wörtern.') : r[0].k ? kan(r) : grid(r, 's')); }
    if (v === 'start') return h + einr();
    if (v === 'merk') return h + (grid(list('merk'), 'm') || leer('Noch nichts gemerkt', 'Tippe bei einem Video auf die drei Punkte und dann auf „Später ansehen“.'));
    if (v === 'hist') return h + (k ? '' : einr(1)) + (grid(hist(), 'h') || leer('Noch nichts angesehen', 'Hier findest du später deine Videos wieder, mit der Stelle, an der du warst.')) + (hist().length ? '<div class="btns">' + btn('vhweg', 'Verlauf löschen', 'gh') + '</div>' : '');
    if (v === 'pl') { r = once('pl', function () { return yt('playlists', { part: 'snippet,contentDetails', mine: 'true', maxResults: 50 }).then(function (j) { return j.items.map(function (x) { var t = x.snippet.thumbnails || {}; return { id: x.id, t: plain(x.snippet.title), n: x.contentDetails.itemCount, i: (t.medium || t.default || {}).url || '' }; }); }); }, 30); return h + (!r ? wait('pl') : '<div class="vg">' + small('vv:p:LL', '', 'Videos, die ich mag', 'Deine Liste', '♥') + r.map(function (x) { return small('vv:p:' + x.id, x.i, x.t, x.n + (x.n === 1 ? ' Video' : ' Videos')); }).join('') + '</div>'); }
    if (v.slice(0, 2) === 'p:') { var pid = v.slice(2); r = once(v, async function () { return full(((await yt('playlistItems', { part: 'contentDetails', playlistId: pid, maxResults: 50 })).items || []).map(function (x) { return x.contentDetails.videoId; })); }, 15); return h + (!r ? wait(v) : grid(r, 'p') || leer('Leer', 'In dieser Playlist ist noch nichts.')); }
    if (v === 'abo') return h + (ab.length ? kan(ab) : '') + '<section class="glass card"><h2>Kanäle hinzufügen</h2>' + (kto ? '<p class="mut">Abos aus deinem YouTube-Konto erscheinen hier von selbst. Weitere Kanäle findest du über die Suche.</p>' : (ab.length ? '' : '<p class="mut">Suche oben nach einem Kanal oder übernimm deine Abos von YouTube.</p>') + '<div class="btns">' + btn('vimp', 'Abos übernehmen', ab.length ? 'gh' : '') + '</div>') + '</section>';
    if (v.slice(0, 2) === 'k:') { var id = v.slice(2), da = ab.some(function (x) { return x.id === id; }); r = once(v, function () { return chan(id); }, 30); return h + (!r ? wait(v) : '<section class="glass card row vkh"><img src="' + esc(r.i) + '" alt=""><span class="sp"><b>' + esc(r.t) + '</b><span class="mut">' + cnt(r.n) + ' Abonnenten</span></span>' + (konAbo(id) ? '<span class="mut">Abonniert</span>' : btn('vabo:' + id, da ? 'Entfernen' : 'Folgen', da ? 'gh' : '')) + '</section>' + grid(r.l, 'k')); }
    if (v === 'hot' || v === '10' || v === '20') { r = once('hot' + v, function () { return yt('videos', { part: 'snippet,contentDetails,statistics', chart: 'mostPopular', regionCode: 'DE', hl: 'de', maxResults: 30, videoCategoryId: v === 'hot' ? '' : v }).then(function (j) { return j.items.map(vid); }); }, 60); return h + (r ? grid(r, 'b') : wait('hot' + v)); }
    if (!ab.length && kto) return h + (mem.subs ? leer('Noch keine Abos', 'Sobald du auf YouTube einen Kanal abonnierst, stehen hier seine neuen Videos.') : wait('subs', 'Holt deine Abos …'));
    if (!ab.length) return h + leer('Wem folgst du?', 'Übernimm deine Abos von YouTube. Dann stehen hier immer die neuesten Videos.', btn('vimp', 'Abos übernehmen')); r = getFeed(); var w = weiter().slice(0, 4);
    return h + (w.length ? '<h3 class="vh3">Weiterschauen</h3>' + grid(w, 'w') + '<h3 class="vh3">Neu von deinen Kanälen</h3>' : '') + (r ? grid(r, 'n') : wait('feed', 'Holt neue Videos …'));
  }
  function kan(l) { return '<div class="vk">' + l.map(function (x) { return '<button class="glass" data-a="vkan:' + x.id + '">' + (x.i ? '<img loading="lazy" decoding="async" src="' + esc(x.i) + '" alt="">' : '') + '<span>' + esc(x.t) + '</span></button>'; }).join('') + '</div>'; }
  function einr(kurz) { return '<section class="glass card"><h2>' + (kurz ? 'Suchen auf YouTube' : 'YouTube hier ansehen') + '</h2><p class="mut" style="margin-bottom:12px">' + (kurz ? 'Verbinde dein YouTube-Konto einmal. Dann kannst du suchen und siehst deine Abos und Playlists.' : 'Füge oben einen Link zu einem Video oder einer Playlist ein, dann läuft es sofort. Zum Suchen und für deine Abos und Playlists verbindest du einmal dein YouTube-Konto.') + '</p>' + btn('vset', 'YouTube verbinden') + '</section>'; }
  A.vhweg = function () { HD.local('vh', null); U().draw(); };
  A.vimp = function () { U().open('Abos übernehmen', '<p>Gib deinen eigenen YouTube-Kanal an, zum Beispiel @deinname. Du findest ihn in YouTube unter deinem Profilbild.</p>' + U().inp('vi-k', 'Dein Kanal', '', 'placeholder="@deinname" autocapitalize="off" autocorrect="off"') + '<div class="btns">' + btn('vimpx', 'Übernehmen') + '</div><p style="margin-top:12px">Das geht nur, wenn deine Abos öffentlich sind: YouTube-Einstellungen, Datenschutz, „Alle meine Abos privat halten“ ausschalten. Danach kannst du es wieder einschalten.</p>', 'vimp'); };
  A.vimpx = async function () {
    var t = U().val('vi-k'), l = list('ytabo'), h = {}, n = 0, p = '', j, i; if (!t) return; if (!/^@|youtu|^UC/.test(t)) t = '@' + t; HD.toast('Holt deine Abos …'); l.forEach(function (x) { h[x.id] = 1; });
    try { var id = await toCh(t); for (i = 0; i < 10; i++) { j = await yt('subscriptions', { part: 'snippet', channelId: id, maxResults: 50, order: 'relevance', pageToken: p }); (j.items || []).forEach(function (x) { var s = x.snippet, c = s.resourceId.channelId; if (!h[c]) { h[c] = 1; n++; l.push({ id: c, t: plain(s.title), i: (s.thumbnails.default || {}).url || '' }); } }); p = j.nextPageToken; if (!p) break; } }
    catch (e) { return HD.toast(e.why === 'subscriptionForbidden' || e.st === 403 && !/quota/i.test(e.why) ? 'Deine Abos sind privat. Mach sie kurz öffentlich.' : e.message); } putl('ytabo', l); delete mem.feed; HD.local('vfeed', null); view.yt = ''; U().close(); HD.toast(n + (n === 1 ? ' Kanal' : ' Kanäle') + ' übernommen');
  };

  /* ================= Twitch: Oberfläche ================= */
  function tcard(x) { return '<div class="vc' + (now && now.ch === x.ch ? ' on' : '') + '"><button data-a="twp:' + x.ch + '"><span class="vt"><img loading="lazy" decoding="async" src="' + esc(x.i) + '" alt=""><em class="vlive">LIVE</em>' + (x.v ? '<em class="zu">' + cnt(x.v) + '</em>' : '') + '</span><b>' + esc(x.n) + '</b></button><div class="vx"><small>' + esc(x.t || '') + (x.g ? '<br>' + esc(x.g) : '') + '</small>' + (tok() ? '<button data-a="twk:' + x.ch + '" aria-label="Kanal ' + esc(x.n) + '">' + ic('dots', 20) + '</button>' : '') + '</div></div>'; }
  function tgrid(l) { return '<div class="vg">' + l.slice(0, nv).map(tcard).join('') + '</div>' + mehr(l); }
  A.twp = function (c) { c = String(c || '').toLowerCase(); if (!/^\w{3,25}$/.test(c)) return HD.toast('So heißt kein Twitch-Kanal'); var x = ((mem.live || {}).r || []).filter(function (y) { return y.ch === c; })[0]; queue = []; if ($('#v-q')) $('#v-q').value = ''; start({ q: 'tw', ch: c, n: x ? x.n : c, t: x && x.t ? x.n + ': ' + x.t : '' }); };
  A.twv = function (id) { start({ q: 'tw', vod: id, n: 'Aufzeichnung' }); }; A.twc = function (id) { start({ q: 'tw', clip: id, n: 'Clip' }); };
  A.twfav = function (c) { var l = list('twabo'), i = l.indexOf(c); if (i > -1) l.splice(i, 1); else l.unshift(c); putl('twabo', l); delete mem.live; HD.toast(i > -1 ? 'Entfernt' : 'Gemerkt'); if (U().cur()) U().close(); else U().draw(); };
  A.twk = function (c) { view.tw = 'k:' + c; q.tw = ''; HD.local('vq', 'tw'); if (U().cur()) U().close(); U().go('video'); };
  async function tchan(c) { var u = (await tw('users', { login: c })).data[0]; if (!u) throw new Error('Kanal nicht gefunden'); var r = await Promise.all([tw('streams', { user_id: u.id }), tw('videos', { user_id: u.id, type: 'archive', first: 12 }), tw('clips', { broadcaster_id: u.id, first: 12, started_at: new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 19) + 'Z' })]); return { u: u, s: r[0].data[0] && st(r[0].data[0]), v: r[1].data, c: r[2].data }; }
  function small(a, i, t, s, d) { return '<div class="vc"><button data-a="' + esc(a) + '"><span class="vt">' + (i ? '<img loading="lazy" decoding="async" src="' + esc(i) + '" alt="">' : '') + (d ? '<em>' + esc(d) + '</em>' : '') + '</span><b>' + esc(t) + '</b></button><div class="vx"><small>' + esc(s) + '</small></div></div>'; }
  function twPage() {
    var v = view.tw, f = list('twabo'), r, h; if (!tok()) {
      r = getLive() || []; var on = r.map(function (x) { return x.ch; });
      return (r.length ? '<h3 class="vh3">Gerade live</h3>' + tgrid(r) : '') + (f.length ? '<section class="glass card"><h2>Deine Kanäle</h2>' + f.map(function (c) { return '<div class="row li"><button class="sp" style="text-align:left" data-a="twp:' + c + '"><b>' + esc(c) + '</b> <span class="mut">' + (on.indexOf(c) > -1 ? 'live' : mem.live ? 'offline' : '') + '</span></button><button class="xb" data-a="twfav:' + c + '" aria-label="' + esc(c) + ' entfernen">' + ic('x', 18) + '</button></div>'; }).join('') + '</section>' : '') +
        '<section class="glass card"><h2>' + (f.length ? 'Alle Kanäle, denen du folgst' : 'Livestreams ansehen') + '</h2><p class="mut" style="margin-bottom:12px">' + (f.length ? '' : 'Tippe oben den Namen eines Kanals ein, dann läuft der Stream sofort. ') + 'Mit deinem Twitch-Konto siehst du, wer gerade live ist, und kannst nach Spielen und Kanälen stöbern.</p>' + btn('vset', 'Mit Twitch verbinden') + '</section>';
    }
    h = '<div class="chips vch">' + [['', 'Live'], ['top', 'Auf Deutsch'], ['games', 'Spiele']].map(function (x) { return chip('vv:' + x[0], x[1], !q.tw && v === x[0]); }).join('') + (q.tw ? chip('vv:' + v, 'Suche beenden') : '') + '</div>';
    if (q.tw) { var sk = 't:' + q.tw; r = once(sk, function () { return Promise.all([tw('search/channels', { query: q.tw, first: 20 }), tw('search/categories', { query: q.tw, first: 8 })]); }, 5); return h + (!r ? wait(sk, 'Sucht …') : (r[1].data.length ? games(r[1].data) : '') + '<div class="vk">' + r[0].data.map(function (x) { return '<button class="glass" data-a="' + (x.is_live ? 'twp:' : 'twk:') + x.broadcaster_login + '"><img loading="lazy" decoding="async" src="' + esc(x.thumbnail_url) + '" alt=""><span>' + esc(x.display_name) + (x.is_live ? ' <em class="vlive">LIVE</em>' : '') + '</span></button>'; }).join('') + '</div>'); }
    if (v === 'top') { r = once('top', function () { return tw('streams', { language: 'de', first: 40 }).then(function (j) { return j.data.map(st); }); }, 3); return h + (r ? tgrid(r) : wait('top')); }
    if (v === 'games') { r = once('games', function () { return tw('games/top', { first: 40 }).then(function (j) { return j.data; }); }, 30); return h + (r ? games(r) : wait('games')); }
    if (v.slice(0, 2) === 'g:') { var gi = v.slice(2); r = once(v, function () { return Promise.all([tw('streams', { game_id: gi, language: 'de', first: 20 }), tw('streams', { game_id: gi, first: 20 })]).then(function (a) { var s = {}; return a[0].data.concat(a[1].data).filter(function (x) { return !s[x.user_login] && (s[x.user_login] = 1); }).map(st); }); }, 3); return h + (r ? r.length ? tgrid(r) : leer('Niemand live', 'Hier streamt gerade niemand.') : wait(v)); }
    if (v.slice(0, 2) === 'k:') {
      var c = v.slice(2); r = once(v, function () { return tchan(c); }, 3); if (!r) return h + wait(v); var da = f.indexOf(c) > -1;
      return h + '<section class="glass card row vkh"><img src="' + esc(r.u.profile_image_url) + '" alt=""><span class="sp"><b>' + esc(r.u.display_name) + '</b><span class="mut">' + (r.s ? 'Gerade live' : 'Offline') + '</span></span>' + btn('twfav:' + c, da ? '♥ Gemerkt' : '♥ Merken', 'gh') + '</section>' + (r.s ? tgrid([r.s]) : '') + (r.v.length ? '<h3 class="vh3">Letzte Streams</h3><div class="vg">' + r.v.map(function (x) { return small('twv:' + x.id, x.thumbnail_url.replace('%{width}', 440).replace('%{height}', 248), x.title, ago(x.created_at), x.duration.replace(/(\d+)([hms])/g, function (a, n, e) { return e === 's' ? '' : n + (e === 'h' ? ' Std. ' : ' min'); }).trim()); }).join('') + '</div>' : '') + (r.c.length ? '<h3 class="vh3">Beliebte Clips</h3><div class="vg">' + r.c.map(function (x) { return small('twc:' + x.id, x.thumbnail_url, x.title, cnt(x.view_count) + ' Aufrufe', hms(x.duration)); }).join('') + '</div>' : '');
    }
    r = getLive(); return h + (!r ? wait('live') : r.length ? tgrid(r) : leer('Gerade ist niemand live', 'Sobald jemand streamt, dem du folgst, steht er hier.', btn('vv:top', 'Andere Streams ansehen', 'gh')));
  }
  function games(l) { return '<div class="vgm">' + l.map(function (x) { return '<button data-a="vv:g:' + x.id + '"><img loading="lazy" decoding="async" src="' + esc(x.box_art_url.replace('{width}', 188).replace('{height}', 250).replace(/-\d+x\d+\./, '-188x250.')) + '" alt=""><span>' + esc(x.name) + '</span></button>'; }).join('') + '</div>'; }

  V.page = function () {
    var s = src(); warm(s); return '<div class="head"><h1>Video</h1><div class="seg2 inl">' + [['yt', 'YouTube'], ['tw', 'Twitch']].map(function (x) { return '<button data-a="vq:' + x[0] + '" class="' + (s === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="vs"><input id="v-q" type="search" autocomplete="off" autocorrect="off" autocapitalize="off" enterkeyhint="search" aria-label="Suchen oder Link" placeholder="' + (s === 'yt' ? ykey() ? 'Suchen oder Link einfügen' : 'YouTube-Link einfügen' : tok() ? 'Kanal oder Spiel suchen' : 'Name des Kanals') + '">' + '<button class="pill" data-a="vsuch" aria-label="Los">' + ic('search', 20) + '</button><button class="pill gh" data-a="vset" aria-label="Video-Einstellungen">' + ic('gear', 20) + '</button></div>' + (s === 'yt' ? ytPage() : twPage());
  };
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'v-q') { e.preventDefault(); A.vsuch(); } if (e.key === 'Escape' && kino) A.vkino(); });

  /* ================= Einrichten ================= */
  var AT = 'autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false"';
  var zp = null;
  function kopf(d, n) {
    var z = zk(d); if (z) return '<p>Verbunden mit <b>' + esc(z.u.n || n) + '</b>. Gilt für alle deine Geräte.</p><div class="btns">' + btn('vzweg:' + d, 'Trennen', 'gh') + '</div>';
    if (zp && zp.d === d) return pcode(zp); return '';
  }
  A.vset = function () {
    var o = HD.local('vAuto') !== 0, team = !!HD.link.who(), lt = HD.local('twt'), h = '<h3>YouTube</h3>' + (kopf('yt', 'YouTube') || (team ? '<p>Einmal verbinden, dann haben alle deine Geräte Suche, Abos und Playlists. Dein Passwort gibst du nur bei Google ein.</p><div class="btns">' + btn('vz:yt', 'Mit YouTube verbinden') + '</div>' : '<p>Melde dich zuerst bei Down an. Dann gilt die Verbindung für alle deine Geräte.</p><div class="btns">' + btn('set:down', 'Bei Down anmelden') + '</div>') + (yown() ? '<p>Auf diesem Weg ist ein API-Schlüssel eingetragen.</p><div class="btns">' + btn('vimp', 'Abos übernehmen', 'gh') + btn('vkeyweg', 'Schlüssel entfernen', 'gh') + '</div>' : team ? '' : '<p>Ohne Down geht es mit einem API-Schlüssel, die Schritte stehen in der Anleitung, Abschnitt 9a.</p>' + U().inp('v-key', 'API-Schlüssel', '', AT) + '<div class="btns">' + btn('vkey', 'Speichern und testen', 'gh') + '</div>'));
    h += '<h3>Twitch</h3>' + (lt ? '<p>Nur auf diesem Gerät angemeldet als <b>' + esc(lt.u.n) + '</b>.</p><div class="btns">' + btn('twaus', 'Abmelden', 'gh') + '</div>' : kopf('tw', 'Twitch') || (pend ? pcode(pend) : (team ? '<p>Einmal verbinden, dann sehen alle deine Geräte, wer live ist. Dein Passwort gibst du nur bei Twitch ein.</p>' : '<p>Gilt nur für dieses Gerät. Mit Down-Anmeldung gilt es für alle.</p>') + '<div class="btns">' + btn(team ? 'vz:tw' : 'twan', 'Mit Twitch verbinden') + '</div>'));
    h += '<h3>Nach einem Video</h3><div class="chips">' + chip('vauto:1', 'Nächstes abspielen', o) + chip('vauto:0', 'Anhalten', !o) + '</div>'; U().open('Video einrichten', h, 'vset');
  };
  A.vz = async function (d) {
    var cid = d === 'tw' ? get('tw').key || TWID : '', j; if (d === 'tw' && !/^[a-z0-9]{20,40}$/.test(cid)) return HD.toast('Die Client-ID hat etwa 30 Zeichen, nur Buchstaben und Ziffern');
    try { j = await HD.link.konto({ dienst: d, start: 1, cid: cid }); if (!j.code) throw new Error('Die Server-Funktion ist noch nicht auf dem neuen Stand'); } catch (e) { return HD.toast(e.message === 'Unbekannte Anfrage' ? 'Die Server-Funktion ist noch nicht auf dem neuen Stand' : e.status === 404 ? 'Die Server-Funktion fehlt noch' : e.message); }
    var ok = d === 'yt' ? /^https:\/\/(www\.)?google\.com\/device/ : /^https:\/\/(www\.)?twitch\.tv\//;
    var me = zp = { d: d, code: j.code, url: ok.test(j.url) ? j.url : d === 'yt' ? 'https://www.google.com/device' : 'https://www.twitch.tv/activate', end: Date.now() + j.s * 1000 }, iv = Math.max(5, j.iv) * 1000 + 500; A.vset();
    (async function poll() {
      if (zp !== me) return; var p = null, f = ''; if (Date.now() > me.end) f = 'Der Code ist abgelaufen'; else try { p = await HD.link.konto({ dienst: d, dc: j.dc, cid: cid }); } catch (e) { if (e.code) f = e.message; } if (zp !== me) return;
      if (f) { zp = null; HD.toast(f); if (U().cur() === 'vset') A.vset(); return; } if (!p || p.warten) return setTimeout(poll, iv);
      zp = null; zput(d, p); mem = {}; err = {}; HD.local('vfeed', null); if (d === 'yt') HD.local('vsub', null); HD.local('vq', d); view[d] = ''; HD.toast((d === 'yt' ? 'YouTube' : 'Twitch') + ' ist verbunden'); if (U().cur() === 'vset') A.vset(); else redraw();
    })();
  };
  A.vzweg = async function (d) { try { await HD.link.konto({ dienst: d, weg: 1 }); } catch (e) { return HD.toast(e.message); } zput(d, null); zn[d] = Date.now() + 6e5; mem = {}; if (d === 'yt') { HD.local('vsub', null); HD.local('vfeed', null); } HD.toast('Getrennt'); A.vset(); };
  A.vauto = function (n) { HD.local('vAuto', +n); A.vset(); };
  A.vkey = async function () { var k = U().val('v-key'); if (!/^[\w-]{30,60}$/.test(k)) return HD.toast('Das sieht nicht wie ein API-Schlüssel aus'); HD.put('video', 'yt', { key: k }); try { await yt('videos', { part: 'id', id: 'jNQXAC9IVRw' }); HD.toast('YouTube ist eingerichtet'); mem = {}; err = {}; view.yt = ''; if (!list('ytabo').length) A.vimp(); else U().close(); } catch (e) { HD.put('video', 'yt', {}); HD.toast(e.message); } };
  A.vkeyweg = function () { HD.put('video', 'yt', {}); A.vset(); }; A.twidweg = function () { HD.put('video', 'tw', {}); A.vset(); }; A.twaus = function () { var t = tok(); HD.local('twt', null); delete mem.live; if (t) tpost('revoke', { client_id: tid(), token: t.a }).catch(function () { }); A.vset(); };
  function pcode(p) { return '<p>Öffne am Handy <b>' + esc(p.url.replace(/^https:\/\/(www\.)?/, '').split('?')[0]) + '</b> und gib diesen Code ein:</p><div class="vcode">' + esc(p.code) + '</div><div class="btns">' + btn('twoff', 'Hier öffnen') + btn('twab', 'Abbrechen', 'gh') + '</div><p class="mut">Wartet auf deine Bestätigung …</p>'; }
  A.twoff = function () { window.open((zp || pend).url, '_blank', 'noopener'); }; A.twab = function () { pend = zp = null; A.vset(); };
  A.twan = async function () {
    var c = tid() || U().val('v-cid').toLowerCase(), r; if (!/^[a-z0-9]{20,40}$/.test(c)) return HD.toast('Die Client-ID hat etwa 30 Zeichen, nur Buchstaben und Ziffern'); try { r = await tpost('device', { client_id: c, scopes: TS }); } catch (e) { return HD.toast('Twitch ist gerade nicht erreichbar'); }
    if (!r.ok) return HD.toast(/client/i.test(r.j.message) ? 'Twitch kennt diese Client-ID nicht' : 'Twitch meldet: ' + r.j.message); if (!tid()) HD.put('video', 'tw', { key: c }); var me = pend = { code: r.j.user_code, url: /^https:\/\/(www\.)?twitch\.tv\//.test(r.j.verification_uri) ? r.j.verification_uri : 'https://www.twitch.tv/activate', dc: r.j.device_code, end: Date.now() + r.j.expires_in * 1000, iv: Math.max(3, r.j.interval || 5) * 1000 }; A.vset();
    (async function poll() {
      if (pend !== me) return; if (Date.now() > me.end) { pend = null; HD.toast('Der Code ist abgelaufen'); if (U().cur() === 'vset') A.vset(); return; } var p = null;
      try { p = await tpost('token', { client_id: c, scopes: TS, device_code: me.dc, grant_type: 'urn:ietf:params:oauth:grant-type:device_code' }); } catch (e) { /* gleich noch einmal */ } if (pend !== me) return;
      if (p && p.ok) { pend = null; keep(p.j); try { var u = (await fetch('https://api.twitch.tv/helix/users', { headers: { Authorization: 'Bearer ' + tok().a, 'Client-Id': c } }).then(function (x) { return x.json(); })).data[0]; HD.local('twt', Object.assign({}, tok(), { u: { id: u.id, l: u.login, n: u.display_name } })); } catch (e) { HD.local('twt', null); HD.toast('Anmeldung hat nicht geklappt'); return A.vset(); } mem = {}; err = {}; HD.local('vq', 'tw'); view.tw = ''; HD.toast('Twitch ist verbunden'); if (U().cur() === 'vset') U().close(); return; }
      if (p && !/pending/i.test(p.j.message || '')) { pend = null; HD.toast('Twitch hat abgelehnt: ' + (p.j.message || '')); if (U().cur() === 'vset') A.vset(); return; } setTimeout(poll, me.iv);
    })();
  };

  /* ================= Startseite ================= */
  function mini(a, i, t, s, lv) { return '<button data-a="' + esc(a) + '"><span class="vt"><img loading="lazy" decoding="async" src="' + esc(i) + '" alt="">' + (lv ? '<em class="vlive">LIVE</em>' : '') + '</span><span class="vm"><b>' + esc(t) + '</b><small>' + esc(s) + '</small></span></button>'; }
  (function (reg) {
    reg('live', { n: 'Twitch live', i: 'Wer gerade streamt', f: function () { var l = getLive() || []; return l.length ? '<section class="glass card vhome"><h2>Gerade live</h2>' + l.slice(0, 3).map(function (x) { return mini('twp:' + x.ch, x.i, x.n, x.g || x.t, 1); }).join('') + '</section>' : ''; } });
    reg('ytneu', { n: 'Neue YouTube-Videos', i: 'Von deinen Kanälen', f: function () { getSubs(); var l = ykey() && abos().length ? getFeed() || [] : []; return l.length ? '<section class="glass card vhome"><h2>Neue Videos</h2>' + l.slice(0, 3).map(function (x) { return mini('vp:' + x.id, 'https://i.ytimg.com/vi/' + x.id + '/mqdefault.jpg', x.t, x.c + ' · ' + ago(x.at), x.live); }).join('') + '</section>' : ''; } });
    reg('ytweiter', { n: 'Weiterschauen', i: 'Angefangene Videos', f: function () { var l = weiter().slice(0, 3); return l.length ? '<section class="glass card vhome"><h2>Weiterschauen</h2>' + l.map(function (x) { return mini('vp:' + x.id, 'https://i.ytimg.com/vi/' + x.id + '/mqdefault.jpg', x.t, 'noch ' + Math.max(1, Math.round((x.d - x.p) / 60)) + ' min'); }).join('') + '</section>' : ''; } });
  })(HD.heim.reg);

  /* ================= Sprache ================= */
  V.say = {
    yt: async function (t, play) { HD.local('vq', 'yt'); if (!t) { U().go('video'); return 'Hier ist YouTube.'; } if (!ykey()) { U().go('video'); return 'Für die Suche fehlt noch der Schlüssel von Google.'; } if (!play) { art = 'video'; q.yt = t; U().go('video'); return 'Das habe ich gefunden.'; } var l = await ysearch(t, 'video'); if (!l.length) return 'Dazu finde ich kein Video.'; mem['s:video:' + t] = { at: Date.now(), r: l }; art = 'video'; q.yt = t; queue = l; start(Object.assign({ q: 'yt' }, l[0])); return ''; },
    tw: async function (t) { HD.local('vq', 'tw'); if (!t) { view.tw = ''; U().go('video'); return 'Hier ist Twitch.'; } var c = t.replace(/[^a-z0-9_]/g, ''), l = (getLive() || []).concat(list('twabo').map(function (x) { return { ch: x, n: x }; })), x = l.filter(function (y) { return y.ch === c || y.n.toLowerCase().replace(/[^a-z0-9]/g, '') === c; })[0]; if (!x && tok()) { var r = (await tw('search/channels', { query: t, first: 5 })).data[0]; if (r) c = r.broadcaster_login; } A.twp(x ? x.ch : c); return ''; }
  };
  V.start = function () { build(); setTimeout(V.such, 4000); setInterval(V.such, 6e4); };
  V._test = { ylink: ylink, tlink: tlink, secs: secs, hms: hms, ago: ago, mem: function () { return mem; }, state: function () { return state; } };
})();
