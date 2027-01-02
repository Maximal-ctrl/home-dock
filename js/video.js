/* Video: YouTube und Twitch über die offiziellen Player zum Einbetten. Der Player liegt außerhalb der Seite und läuft beim Wechseln der Bereiche als kleines Fenster weiter.
   Schlüssel: HD.get('video','yt').key (YouTube-API), HD.get('video','tw').key (Twitch-Client-ID). Die Twitch-Anmeldung bleibt auf dem Gerät. */
(function () {
  'use strict';
  var V = HD.video = {}, A = HD.plus.A, X = HD.plus, esc = HD.esc, ic = HD.icon, nf = HD.nf;
  var now = null, kino = false, chat = false, queue = [], state = -1, tv, bar, box, chb, mem = {}, load = {}, err = {}, view = { yt: '', tw: '' }, q = { yt: '', tw: '' }, art = 'video';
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

  /* ================= YouTube: Daten ================= */
  function ykey() { return get('yt').key || ''; }
  async function yt(path, p) {
    p.key = ykey(); var r; try { r = await fetch('https://www.googleapis.com/youtube/v3/' + path + '?' + form(p)); } catch (e) { throw new Error('YouTube ist gerade nicht erreichbar.'); }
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
    var l = list('ytabo').slice(0, 60), ids = [], i, r; for (i = 0; i < l.length; i += 8) { r = await Promise.all(l.slice(i, i + 8).map(function (c) { return ups(c.id, 5); })); r.forEach(function (x) { ids = ids.concat(x); }); }
    r = (await full(ids)).filter(function (x) { return x.live || x.soon || x.d > 61; }).sort(function (a, b) { return a.at < b.at ? 1 : -1; }).slice(0, 60); HD.local('vfeed', { at: Date.now(), k: l.length, l: r.slice(0, 24) }); return r;
  }
  function getFeed() { var f = HD.local('vfeed'), n = Math.min(60, list('ytabo').length); if (!mem.feed && f && f.k === n) mem.feed = { at: f.at, r: f.l }; return once('feed', feed, 30); }
  /* Link, @Name oder Kennung erkennen */
  function ylink(t) {
    t = t.trim(); var m = /(?:youtu\.be\/|[?&]v=|\/(?:shorts|live|embed)\/)([\w-]{11})/.exec(t), p = /[?&]list=([\w-]{12,})/.exec(t), s = /[?&]t=(\d+)/.exec(t), c = /\/channel\/(UC[\w-]{22})/.exec(t) || /^(UC[\w-]{22})$/.exec(t), h = /youtube\.com\/(@[^/?\s]+)/.exec(t) || /^(@[^/?\s]+)$/.exec(t);
    return m ? { id: m[1], list: p && p[1], s: s ? +s[1] : 0 } : p && /youtu/.test(t) ? { list: p[1] } : c ? { ci: c[1] } : h ? { h: decodeURIComponent(h[1]) } : null;
  }
  async function toCh(t) { var k = ylink(t), j; if (k && k.ci) return k.ci; j = k && k.h ? await yt('channels', { part: 'id', forHandle: k.h }) : null; if (j && j.items && j.items[0]) return j.items[0].id; throw new Error('Kanal nicht gefunden. Nimm den Link oder den Namen mit @.'); }

  /* ================= Twitch: Daten ================= */
  var TS = 'user:read:follows', pend = null, ref = null;
  function tid() { return get('tw').key || ''; }
  function tok() { return HD.local('twt'); }
  function tpost(u, o) { return fetch('https://id.twitch.tv/oauth2/' + u, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: form(o) }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, st: r.status, j: j }; }); }); }
  function keep(j) { var o = tok() || {}; HD.local('twt', Object.assign({}, o, { a: j.access_token, r: j.refresh_token || o.r, ex: Date.now() + (j.expires_in - 120) * 1000 })); }
  /* Der Erneuerungsschlüssel gilt nur einmal, deshalb nie zwei Erneuerungen gleichzeitig */
  function renew() { if (!ref) ref = tpost('token', { client_id: tid(), grant_type: 'refresh_token', refresh_token: tok().r }).then(function (r) { ref = null; if (r.ok) return keep(r.j); if (r.st === 400 || r.st === 401) { HD.local('twt', null); throw new Error('Bitte melde dich neu bei Twitch an.'); } throw new Error('Twitch ist gerade nicht erreichbar.'); }, function () { ref = null; throw new Error('Twitch ist gerade nicht erreichbar.'); }); return ref; }
  async function tw(path, p, again) {
    if (!tok()) throw new Error('Melde dich zuerst bei Twitch an.'); if (Date.now() > tok().ex) await renew(); var r;
    try { r = await fetch('https://api.twitch.tv/helix/' + path + '?' + form(p || {}), { headers: { Authorization: 'Bearer ' + tok().a, 'Client-Id': tid() } }); } catch (e) { throw new Error('Twitch ist gerade nicht erreichbar.'); }
    if (r.status === 401 && !again) { await renew(); return tw(path, p, 1); } if (!r.ok) throw new Error('Twitch meldet einen Fehler (' + r.status + ').'); return r.json();
  }
  function st(x) { return { ch: x.user_login, n: x.user_name, t: x.title, g: x.game_name, v: x.viewer_count, at: x.started_at, i: (x.thumbnail_url || '').replace('{width}', 440).replace('{height}', 248) }; }
  function thumb(c) { return 'https://static-cdn.jtvnw.net/previews-ttv/live_user_' + c + '-440x248.jpg?' + Math.floor(Date.now() / 3e5); }
  /* ohne Anmeldung: Twitch liefert für Kanäle, die offline sind, ein Ersatzbild */
  async function favLive() { return (await Promise.all(list('twabo').slice(0, 30).map(function (c) { return fetch(thumb(c)).then(function (r) { return r.ok && !/404_preview/.test(r.url) ? { ch: c, n: c, t: '', g: '', i: thumb(c) } : null; }, function () { return null; }); }))).filter(Boolean); }
  async function live() {
    var l = [], f = list('twabo'), h = {}; if (tok()) { l = (await tw('streams/followed', { user_id: tok().u.id, first: 100 })).data.map(st); l.forEach(function (x) { h[x.ch] = 1; }); f = f.filter(function (c) { return !h[c]; }); if (f.length) l = l.concat((await tw('streams', { user_login: f.slice(0, 90) })).data.map(st)); }
    else l = await favLive(); return l.sort(function (a, b) { return (b.v || 0) - (a.v || 0); });
  }
  function getLive() { return tok() || list('twabo').length ? once('live', live, 2) : []; }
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
    } else put(iframe(n.clip ? 'https://clips.twitch.tv/embed?' + form({ clip: n.clip, parent: host, autoplay: true }) : 'https://player.twitch.tv/?' + form({ channel: n.ch || '', video: n.vod || '', parent: host, autoplay: true, playsinline: true, muted: false }), 'Twitch'));
    if (U().cur()) U().close(); if (U().tab() !== 'video' && !n.bg) { HD.local('vq', n.q); U().go('video'); } note(); chatIt(); V.lay(); redraw();
  }
  window.addEventListener('message', function (e) {
    if (e.origin !== 'https://www.youtube.com' || !now || now.q !== 'yt' || !box.firstChild || e.source !== box.firstChild.contentWindow) return; var d; try { d = JSON.parse(e.data); } catch (x) { return; }
    if (!now.ready && (d.event === 'onReady' || d.event === 'initialDelivery' || d.event === 'infoDelivery')) { now.ready = 1; ['onStateChange', 'onError'].forEach(function (f) { cmd('addEventListener', [f]); }); }
    if (d.event === 'onError') return fehler(+d.info);
    var i = d.info || {}; if (d.event === 'onStateChange') i = { playerState: d.info }; if (i.videoData && i.videoData.video_id && (now.list || !now.t) && i.videoData.title) { if (now.list) now.id = i.videoData.video_id; if (now.t !== i.videoData.title) { now.t = i.videoData.title; now.c = i.videoData.author; head(); note(); } }
    if (i.duration) now.d = i.duration; if (i.currentTime !== undefined) { now.p = i.currentTime; if (Date.now() - (now.sv || 0) > 15000) { now.sv = Date.now(); note(); } }
    if (i.playerState !== undefined && i.playerState !== state) { state = i.playerState; if (state === 2) note(); if (state === 0) { now.p = 0; note(); if (!now.list && HD.local('vAuto') !== 0) V.next(1); } head(); }
  });
  function fehler(n) { HD.toast(n === 101 || n === 150 ? 'Dieses Video darf nur auf YouTube selbst laufen' : n === 100 ? 'Das Video gibt es nicht mehr' : n === 153 ? 'YouTube hat den Player abgelehnt (Fehler 153)' : 'Das Video lässt sich nicht abspielen'); }
  /* Verlauf mit Stelle, nur auf diesem Gerät */
  function hist() { return HD.local('vh') || []; }
  function note() { if (!now || now.q !== 'yt' || !now.id || !now.t || HD.local('vhOff')) return; var l = hist().filter(function (x) { return x.id !== now.id; }); l.unshift({ id: now.id, t: now.t, c: now.c, ci: now.ci, d: Math.round(now.d || 0), p: now.d && now.p > now.d - 20 ? 0 : Math.round(now.p || 0), w: now.d && now.p > now.d - 20 ? 1 : 0, seen: Date.now() }); HD.local('vh', l.slice(0, 60)); }
  function chatIt() { var c = now && now.ch && chat ? now.ch : ''; if (chb.getAttribute('data-c') === c) return; chb.setAttribute('data-c', c); chb.innerHTML = ''; if (c) chb.appendChild(iframe('https://www.twitch.tv/embed/' + c + '/chat?darkpopout&parent=' + location.hostname, 'Twitch-Chat')); }
  function xb(a, i, l) { return '<button data-a="' + a + '" aria-label="' + l + '">' + ic(i, 20) + '</button>'; }
  function head() {
    if (!now) return; var m = mode(), yq = now.q === 'yt'; bar.innerHTML = '<span><b>' + esc(now.t || now.n || now.ch || (now.list ? 'Playlist' : yq ? 'YouTube' : 'Twitch')) + '</b></span>' +
      (m === 'mini' ? xb('vgross', 'expand', 'Groß zeigen') : (now.ch ? xb('vchat', 'chat', 'Chat ein oder aus') : '') + (yq && queue.length > 1 && !now.list && m === 'tab' ? xb('vnext:1', 'fwd', 'Nächstes Video') : '') + (m === 'tab' ? xb('vmehr', 'dots', 'Mehr') : '') + xb('vkino', m === 'kino' ? 'shrink' : 'expand', m === 'kino' ? 'Verkleinern' : 'Ganzer Bildschirm')) + xb('vzu', 'x', 'Video schließen');
  }
  function mode() { return kino ? 'kino' : U().tab() === 'video' ? 'tab' : 'mini'; }
  function rect(e, x, y, w, h) { e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.width = w + 'px'; e.style.height = h + 'px'; }
  V.lay = function () {
    var p = $('#page'); if (!tv || !p) return; var W = window.innerWidth, H = window.innerHeight, on = !!now && !U().framed(), m = mode(), tt = now && now.q === 'tw', w, h, B = 34, quer = W > H && W >= 560, s = 1, sf = parseInt(getComputedStyle(p).paddingTop, 10) || 0;
    tv.hidden = !on; chb.hidden = !(on && chat && m !== 'mini'); p.style.left = p.style.top = ''; document.body.classList[on && m === 'tab' ? 'add' : 'remove']('tvon'); document.body.classList[on && m === 'kino' ? 'add' : 'remove']('tvkino'); if (!on) return; tv.className = m;
    if (m === 'kino') { var cw = chat ? quer ? Math.min(340, Math.round(W * .32)) : 0 : 0, ch = chat && !quer ? Math.round(H * .45) : 0; rect(tv, 0, 0, W - cw, H - ch); rect(box, 0, 0, W - cw, H - ch); if (chat) rect(chb, quer ? W - cw : 0, quer ? 0 : H - ch, quer ? cw : W, quer ? H : ch); }
    else if (m === 'tab' && quer) { var t0 = H < 500 ? 6 : 40; w = Math.max(400, Math.round(W * .58) - 14); h = Math.max(tt ? 300 : 200, Math.round(w * 9 / 16)); h = Math.min(h, Math.max(tt ? 300 : 200, H - t0 - B - 74)); rect(tv, 12, t0, w, h + B); rect(box, 0, B, w, h); p.style.left = w + 12 + 'px'; rect(chb, w + 22, t0, W - w - 34, H - t0 - 80); }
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
  V.close = function () { if (!now) return false; note(); now = null; kino = chat = false; queue = []; box.innerHTML = ''; chatIt(); V.lay(); redraw(); return true; };
  /* läuft gerade etwas? Dann kein Bilderrahmen, kein Nachtdimmen, kein Zurück zur Uhr */
  V.on = function () { return !!now && !(now.q === 'yt' && (state === 2 || state === 0)); };
  V.pause = function () { if (!now) return false; if (now.q === 'yt') cmd('pauseVideo'); else V.close(); return true; };
  V.resume = function () { if (!now || now.q !== 'yt') return false; cmd('playVideo'); return true; };
  V.next = function (d) { var i = now ? queue.map(function (x) { return x.id; }).indexOf(now.id) : -1, n = i > -1 && queue[i + d]; if (!n) return false; start(Object.assign({ q: 'yt' }, n, { s: pos(n.id), bg: 1, p: 0, ready: 0, sv: 0 })); return true; };
  V.cur = function () { return now; };
  function pos(id) { var h = hist().filter(function (x) { return x.id === id; })[0]; return h && h.p > 20 ? h.p : 0; }
  A.vzu = function () { V.close(); }; A.vkino = function () { kino = !kino; V.lay(); }; A.vchat = function () { chat = !chat; chatIt(); V.lay(); }; A.vnext = function (d) { V.next(+d); };
  A.vgross = function () { HD.local('vq', now.q); U().go('video'); };
  function url(n) { return n.q === 'tw' ? n.clip ? 'https://clips.twitch.tv/' + n.clip : 'https://www.twitch.tv/' + (n.vod ? 'videos/' + n.vod : n.ch) : n.list && !n.id ? 'https://www.youtube.com/playlist?list=' + n.list : 'https://www.youtube.com/watch?v=' + n.id; }
  A.vext = function () { var u = url(now); V.pause(); window.open(u, '_blank', 'noopener'); };
  A.vmehr = function () { if (!now) return; if (now.q === 'yt' && now.id) return A.vinfo(now.id); var c = now.ch; U().open(now.n || c || 'Twitch', '<div class="btns">' + (c ? btn('twfav:' + c, list('twabo').indexOf(c) > -1 ? '♥ Aus der Liste nehmen' : '♥ Kanal merken', 'gh') + (tok() ? btn('twk:' + c, 'Kanal ansehen', 'gh') : '') : '') + btn('vext', now.q === 'tw' ? 'Bei Twitch öffnen' : 'Bei YouTube öffnen', 'gh') + '</div>', 'vmehr'); };

  /* ================= YouTube: Oberfläche ================= */
  function find(id) { var r = null; [now && now.id === id ? [now] : [], queue].concat(Object.keys(mem).map(function (k) { var x = mem[k].r; return Array.isArray(x) ? x : x && x.l || []; }), [hist(), list('merk')]).some(function (l) { r = l.filter(function (x) { return x && x.id === id && x.t; })[0] || null; return r; }); return r || { id: id }; }
  function vcard(x) {
    var h = hist().filter(function (y) { return y.id === x.id; })[0], p = h && h.d ? (h.w ? 1 : h.p / h.d) : 0;
    return '<div class="vc' + (now && now.id === x.id ? ' on' : '') + '"><button data-a="vp:' + x.id + '"><span class="vt"><img loading="lazy" src="https://i.ytimg.com/vi/' + x.id + '/mqdefault.jpg" alt="">' + (x.live ? '<em class="vlive">LIVE</em>' : x.soon ? '<em>Bald</em>' : x.d ? '<em>' + hms(x.d) + '</em>' : '') + (p ? '<u><i style="width:' + Math.round(p * 100) + '%"></i></u>' : '') + '</span><b>' + esc(x.t) + '</b></button><div class="vx"><small>' + esc(x.c || '') + (x.at ? '<br>' + (x.v ? cnt(x.v) + ' Aufrufe · ' : '') + ago(x.at) : '') + '</small><button data-a="vinfo:' + x.id + '" aria-label="Mehr zu ' + esc(x.t) + '">' + ic('dots', 20) + '</button></div></div>';
  }
  function grid(l, k) { return l.length ? '<div class="vg" data-k="' + k + '">' + l.map(vcard).join('') + '</div>' : ''; }
  A.vp = function (id, b) { var x = find(id), g = b && b.closest ? b.closest('.vg') : null; queue = g ? [].slice.call(g.querySelectorAll('.vt')).map(function (e) { return e.parentNode.getAttribute('data-a').slice(3); }).map(find) : [x]; start(Object.assign({ q: 'yt' }, x, { s: pos(id), p: 0, ready: 0, sv: 0 })); };
  A.vinfo = function (id) { var x = find(id), m = list('merk').some(function (y) { return y.id === id; }), ab = x.ci && list('ytabo').some(function (y) { return y.id === x.ci; }); U().open('Video', '<img class="vbig" src="https://i.ytimg.com/vi/' + id + '/mqdefault.jpg" alt=""><h3 style="margin-top:12px">' + esc(x.t || '') + '</h3><p>' + esc(x.c || '') + '</p><div class="btns">' + (now && now.id === id ? '' : btn('vp:' + id, 'Abspielen')) + btn('vmerk:' + id, m ? 'Aus der Merkliste' : 'Später ansehen', 'gh') + '</div><div class="btns">' + (x.ci && ykey() ? btn('vkan:' + x.ci, 'Zum Kanal', 'gh') + btn('vabo:' + x.ci, ab ? 'Kanal entfernen' : 'Kanal folgen', 'gh') : '') + btn('vyt:' + id, 'Bei YouTube öffnen', 'gh') + '</div>', 'vinfo'); };
  A.vyt = function (id) { V.pause(); window.open('https://www.youtube.com/watch?v=' + id, '_blank', 'noopener'); };
  A.vmerk = function (id) { var l = list('merk'), n = l.filter(function (x) { return x.id !== id; }), x = find(id); if (n.length === l.length) { n.unshift({ id: id, t: x.t || 'Video', c: x.c || '', ci: x.ci || '', d: x.d || 0 }); HD.toast('Auf der Merkliste'); } else HD.toast('Von der Merkliste genommen'); putl('merk', n.slice(0, 200)); A.vinfo(id); };
  A.vkan = function (id) { HD.local('vq', 'yt'); view.yt = 'k:' + id; if (U().cur()) U().close(); U().go('video'); };
  A.vabo = async function (id) { var l = list('ytabo'), n = l.filter(function (x) { return x.id !== id; }), c; if (n.length === l.length) { try { c = (await yt('channels', { part: 'snippet', id: id })).items[0].snippet; } catch (e) { return HD.toast(e.message); } n.push({ id: id, t: plain(c.title), i: (c.thumbnails.default || {}).url || '' }); HD.toast('Du folgst jetzt ' + plain(c.title)); } else HD.toast('Entfernt'); putl('ytabo', n); delete mem.feed; HD.local('vfeed', null); if (U().cur()) U().close(); else U().draw(); };
  A.vv = function (x) { var s = src(); view[s] = x; q[s] = ''; if ($('#v-q')) $('#v-q').value = ''; $('#page').scrollTop = 0; U().draw(); };
  A.vart = function (x) { art = x; U().draw(); };
  A.vq = function (s) { HD.local('vq', s); $('#page').scrollTop = 0; U().draw(); };
  A.vsuch = function () {
    var s = src(), t = U().val('v-q'), k; if (!t) return HD.toast('Gib zuerst etwas ein'); if ($('#v-q')) $('#v-q').blur();
    if ((k = tlink(t)) && /twitch/.test(t)) { HD.local('vq', 'tw'); $('#v-q').value = ''; queue = []; return start(Object.assign({ q: 'tw' }, k)); }
    k = ylink(t); if (k && (k.id || k.list)) { HD.local('vq', 'yt'); $('#v-q').value = ''; queue = []; return V.link(k); }
    if (s === 'tw') { if (!tok()) return A.twp(t.toLowerCase().replace(/[^a-z0-9_]/g, '')); q.tw = t; return U().draw(); }
    if (!ykey()) return HD.toast('Ohne Schlüssel gehen nur Links. Tippe auf „Suche einrichten“.'); if (k) return toCh(t).then(A.vkan, function (e) { HD.toast(e.message); }); q.yt = t; U().draw();
  };
  V.link = function (k) { start({ q: 'yt', id: k.id, list: k.list, s: k.s || 0 }); if (k.id && !k.list) fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + k.id)).then(function (r) { return r.json(); }).then(function (j) { if (now && now.id === k.id && !now.t) { now.t = j.title; now.c = j.author_name; head(); note(); redraw(); } }).catch(function () { }); };
  function leer(t, p, b) { return '<section class="glass empty"><h2>' + t + '</h2><p>' + p + '</p>' + (b || '') + '</section>'; }
  function weiter() { return hist().filter(function (x) { return !x.w && x.p > 20; }); }
  function ytPage() {
    var k = ykey(), v = view.yt, ab = list('ytabo'), T = [], h, r; if (k) T = [['', 'Neu'], ['hot', 'Beliebt'], ['10', 'Musik'], ['20', 'Gaming'], ['abo', 'Kanäle']]; T = T.concat([['merk', 'Merkliste'], ['hist', 'Verlauf']]); if (!k && ['merk', 'hist'].indexOf(v) < 0) v = weiter().length || hist().length ? 'hist' : 'start';
    h = '<div class="chips vch">' + T.map(function (x) { return chip('vv:' + x[0], x[1], !q.yt && v === x[0]); }).join('') + '</div>';
    if (q.yt) { h = '<div class="chips vch">' + [['video', 'Videos'], ['live', 'Live'], ['kanal', 'Kanäle']].map(function (x) { return chip('vart:' + x[0], x[1], art === x[0]); }).join('') + chip('vv:' + v, 'Suche beenden') + '</div>'; r = once('s:' + art + ':' + q.yt, function () { return ysearch(q.yt, art); }, 120); return h + (!r ? wait('s:' + art + ':' + q.yt, 'Sucht …') : !r.length ? leer('Nichts gefunden', 'Versuch es mit anderen Wörtern.') : r[0].k ? kan(r) : grid(r, 's')); }
    if (v === 'start') return h + einr();
    if (v === 'merk') return h + (grid(list('merk'), 'm') || leer('Noch nichts gemerkt', 'Tippe bei einem Video auf die drei Punkte und dann auf „Später ansehen“.'));
    if (v === 'hist') return h + (k ? '' : einr(1)) + (grid(hist(), 'h') || leer('Noch nichts angesehen', 'Hier findest du später deine Videos wieder, mit der Stelle, an der du warst.')) + (hist().length ? '<div class="btns">' + btn('vhweg', 'Verlauf löschen', 'gh') + '</div>' : '');
    if (v === 'abo') return h + (ab.length ? kan(ab) : '') + '<section class="glass card"><h2>Kanäle hinzufügen</h2>' + (ab.length ? '' : '<p class="mut">Suche oben nach einem Kanal oder übernimm deine Abos von YouTube.</p>') + '<div class="btns">' + btn('vimp', 'Abos übernehmen', ab.length ? 'gh' : '') + '</div></section>';
    if (v.slice(0, 2) === 'k:') { var id = v.slice(2), da = ab.some(function (x) { return x.id === id; }); r = once(v, function () { return chan(id); }, 30); return h + (!r ? wait(v) : '<section class="glass card row vkh"><img src="' + esc(r.i) + '" alt=""><span class="sp"><b>' + esc(r.t) + '</b><span class="mut">' + cnt(r.n) + ' Abonnenten</span></span>' + btn('vabo:' + id, da ? 'Entfernen' : 'Folgen', da ? 'gh' : '') + '</section>' + grid(r.l, 'k')); }
    if (v === 'hot' || v === '10' || v === '20') { r = once('hot' + v, function () { return yt('videos', { part: 'snippet,contentDetails,statistics', chart: 'mostPopular', regionCode: 'DE', hl: 'de', maxResults: 30, videoCategoryId: v === 'hot' ? '' : v }).then(function (j) { return j.items.map(vid); }); }, 60); return h + (r ? grid(r, 'b') : wait('hot' + v)); }
    if (!ab.length) return h + leer('Wem folgst du?', 'Übernimm deine Abos von YouTube. Dann stehen hier immer die neuesten Videos.', btn('vimp', 'Abos übernehmen')); r = getFeed(); var w = weiter().slice(0, 4);
    return h + (w.length ? '<h3 class="vh3">Weiterschauen</h3>' + grid(w, 'w') + '<h3 class="vh3">Neu von deinen Kanälen</h3>' : '') + (r ? grid(r, 'n') : wait('feed', 'Holt neue Videos …'));
  }
  function kan(l) { return '<div class="vk">' + l.map(function (x) { return '<button class="glass" data-a="vkan:' + x.id + '">' + (x.i ? '<img loading="lazy" src="' + esc(x.i) + '" alt="">' : '') + '<span>' + esc(x.t) + '</span></button>'; }).join('') + '</div>'; }
  function einr(kurz) { return '<section class="glass card"><h2>' + (kurz ? 'Suchen auf YouTube' : 'YouTube hier ansehen') + '</h2><p class="mut" style="margin-bottom:12px">' + (kurz ? 'Mit einem kostenlosen Schlüssel von Google kannst du suchen und siehst neue Videos deiner Kanäle.' : 'Füge oben einen Link zu einem Video oder einer Playlist ein, dann läuft es sofort. Zum Suchen und für deine Abos brauchst du einmalig einen kostenlosen Schlüssel von Google.') + '</p>' + btn('vset', 'Suche einrichten') + '</section>'; }
  A.vhweg = function () { HD.local('vh', null); U().draw(); };
  A.vimp = function () { U().open('Abos übernehmen', '<p>Gib deinen eigenen YouTube-Kanal an, zum Beispiel @deinname. Du findest ihn in YouTube unter deinem Profilbild.</p>' + U().inp('vi-k', 'Dein Kanal', '', 'placeholder="@deinname" autocapitalize="off" autocorrect="off"') + '<div class="btns">' + btn('vimpx', 'Übernehmen') + '</div><p style="margin-top:12px">Das geht nur, wenn deine Abos öffentlich sind: YouTube-Einstellungen, Datenschutz, „Alle meine Abos privat halten“ ausschalten. Danach kannst du es wieder einschalten.</p>', 'vimp'); };
  A.vimpx = async function () {
    var t = U().val('vi-k'), l = list('ytabo'), h = {}, n = 0, p = '', j, i; if (!t) return; if (!/^@|youtu|^UC/.test(t)) t = '@' + t; HD.toast('Holt deine Abos …'); l.forEach(function (x) { h[x.id] = 1; });
    try { var id = await toCh(t); for (i = 0; i < 10; i++) { j = await yt('subscriptions', { part: 'snippet', channelId: id, maxResults: 50, order: 'relevance', pageToken: p }); (j.items || []).forEach(function (x) { var s = x.snippet, c = s.resourceId.channelId; if (!h[c]) { h[c] = 1; n++; l.push({ id: c, t: plain(s.title), i: (s.thumbnails.default || {}).url || '' }); } }); p = j.nextPageToken; if (!p) break; } }
    catch (e) { return HD.toast(e.why === 'subscriptionForbidden' || e.st === 403 && !/quota/i.test(e.why) ? 'Deine Abos sind privat. Mach sie kurz öffentlich.' : e.message); } putl('ytabo', l); delete mem.feed; HD.local('vfeed', null); view.yt = ''; U().close(); HD.toast(n + (n === 1 ? ' Kanal' : ' Kanäle') + ' übernommen');
  };

  /* ================= Twitch: Oberfläche ================= */
  function tcard(x) { return '<div class="vc' + (now && now.ch === x.ch ? ' on' : '') + '"><button data-a="twp:' + x.ch + '"><span class="vt"><img loading="lazy" src="' + esc(x.i) + '" alt=""><em class="vlive">LIVE</em>' + (x.v ? '<em class="zu">' + cnt(x.v) + '</em>' : '') + '</span><b>' + esc(x.n) + '</b></button><div class="vx"><small>' + esc(x.t || '') + (x.g ? '<br>' + esc(x.g) : '') + '</small>' + (tok() ? '<button data-a="twk:' + x.ch + '" aria-label="Kanal ' + esc(x.n) + '">' + ic('dots', 20) + '</button>' : '') + '</div></div>'; }
  function tgrid(l) { return '<div class="vg">' + l.map(tcard).join('') + '</div>'; }
  A.twp = function (c) { c = String(c || '').toLowerCase(); if (!/^\w{3,25}$/.test(c)) return HD.toast('So heißt kein Twitch-Kanal'); var x = ((mem.live || {}).r || []).filter(function (y) { return y.ch === c; })[0]; queue = []; if ($('#v-q')) $('#v-q').value = ''; start({ q: 'tw', ch: c, n: x ? x.n : c, t: x && x.t ? x.n + ': ' + x.t : '' }); };
  A.twv = function (id) { start({ q: 'tw', vod: id, n: 'Aufzeichnung' }); }; A.twc = function (id) { start({ q: 'tw', clip: id, n: 'Clip' }); };
  A.twfav = function (c) { var l = list('twabo'), i = l.indexOf(c); if (i > -1) l.splice(i, 1); else l.unshift(c); putl('twabo', l); delete mem.live; HD.toast(i > -1 ? 'Entfernt' : 'Gemerkt'); if (U().cur()) U().close(); else U().draw(); };
  A.twk = function (c) { view.tw = 'k:' + c; q.tw = ''; HD.local('vq', 'tw'); if (U().cur()) U().close(); U().go('video'); };
  async function tchan(c) { var u = (await tw('users', { login: c })).data[0]; if (!u) throw new Error('Kanal nicht gefunden'); var r = await Promise.all([tw('streams', { user_id: u.id }), tw('videos', { user_id: u.id, type: 'archive', first: 12 }), tw('clips', { broadcaster_id: u.id, first: 12, started_at: new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 19) + 'Z' })]); return { u: u, s: r[0].data[0] && st(r[0].data[0]), v: r[1].data, c: r[2].data }; }
  function small(a, i, t, s, d) { return '<div class="vc"><button data-a="' + esc(a) + '"><span class="vt">' + (i ? '<img loading="lazy" src="' + esc(i) + '" alt="">' : '') + (d ? '<em>' + esc(d) + '</em>' : '') + '</span><b>' + esc(t) + '</b></button><div class="vx"><small>' + esc(s) + '</small></div></div>'; }
  function twPage() {
    var v = view.tw, f = list('twabo'), r, h; if (!tok()) {
      r = getLive() || []; var on = r.map(function (x) { return x.ch; });
      return (r.length ? '<h3 class="vh3">Gerade live</h3>' + tgrid(r) : '') + (f.length ? '<section class="glass card"><h2>Deine Kanäle</h2>' + f.map(function (c) { return '<div class="row li"><button class="sp" style="text-align:left" data-a="twp:' + c + '"><b>' + esc(c) + '</b> <span class="mut">' + (on.indexOf(c) > -1 ? 'live' : mem.live ? 'offline' : '') + '</span></button><button class="xb" data-a="twfav:' + c + '" aria-label="' + esc(c) + ' entfernen">' + ic('x', 18) + '</button></div>'; }).join('') + '</section>' : '') +
        '<section class="glass card"><h2>' + (f.length ? 'Alle Kanäle, denen du folgst' : 'Livestreams ansehen') + '</h2><p class="mut" style="margin-bottom:12px">' + (f.length ? '' : 'Tippe oben den Namen eines Kanals ein, dann läuft der Stream sofort. ') + 'Mit deinem Twitch-Konto siehst du, wer gerade live ist, und kannst nach Spielen und Kanälen stöbern.</p>' + btn('vset', 'Mit Twitch verbinden') + '</section>';
    }
    h = '<div class="chips vch">' + [['', 'Live'], ['top', 'Auf Deutsch'], ['games', 'Spiele']].map(function (x) { return chip('vv:' + x[0], x[1], !q.tw && v === x[0]); }).join('') + (q.tw ? chip('vv:' + v, 'Suche beenden') : '') + '</div>';
    if (q.tw) { var sk = 't:' + q.tw; r = once(sk, function () { return Promise.all([tw('search/channels', { query: q.tw, first: 20 }), tw('search/categories', { query: q.tw, first: 8 })]); }, 5); return h + (!r ? wait(sk, 'Sucht …') : (r[1].data.length ? games(r[1].data) : '') + '<div class="vk">' + r[0].data.map(function (x) { return '<button class="glass" data-a="' + (x.is_live ? 'twp:' : 'twk:') + x.broadcaster_login + '"><img loading="lazy" src="' + esc(x.thumbnail_url) + '" alt=""><span>' + esc(x.display_name) + (x.is_live ? ' <em class="vlive">LIVE</em>' : '') + '</span></button>'; }).join('') + '</div>'); }
    if (v === 'top') { r = once('top', function () { return tw('streams', { language: 'de', first: 40 }).then(function (j) { return j.data.map(st); }); }, 3); return h + (r ? tgrid(r) : wait('top')); }
    if (v === 'games') { r = once('games', function () { return tw('games/top', { first: 40 }).then(function (j) { return j.data; }); }, 30); return h + (r ? games(r) : wait('games')); }
    if (v.slice(0, 2) === 'g:') { var gi = v.slice(2); r = once(v, function () { return Promise.all([tw('streams', { game_id: gi, language: 'de', first: 20 }), tw('streams', { game_id: gi, first: 20 })]).then(function (a) { var s = {}; return a[0].data.concat(a[1].data).filter(function (x) { return !s[x.user_login] && (s[x.user_login] = 1); }).map(st); }); }, 3); return h + (r ? r.length ? tgrid(r) : leer('Niemand live', 'Hier streamt gerade niemand.') : wait(v)); }
    if (v.slice(0, 2) === 'k:') {
      var c = v.slice(2); r = once(v, function () { return tchan(c); }, 3); if (!r) return h + wait(v); var da = f.indexOf(c) > -1;
      return h + '<section class="glass card row vkh"><img src="' + esc(r.u.profile_image_url) + '" alt=""><span class="sp"><b>' + esc(r.u.display_name) + '</b><span class="mut">' + (r.s ? 'Gerade live' : 'Offline') + '</span></span>' + btn('twfav:' + c, da ? '♥ Gemerkt' : '♥ Merken', 'gh') + '</section>' + (r.s ? tgrid([r.s]) : '') + (r.v.length ? '<h3 class="vh3">Letzte Streams</h3><div class="vg">' + r.v.map(function (x) { return small('twv:' + x.id, x.thumbnail_url.replace('%{width}', 440).replace('%{height}', 248), x.title, ago(x.created_at), x.duration.replace(/(\d+)([hms])/g, function (a, n, e) { return e === 's' ? '' : n + (e === 'h' ? ' Std. ' : ' min'); }).trim()); }).join('') + '</div>' : '') + (r.c.length ? '<h3 class="vh3">Beliebte Clips</h3><div class="vg">' + r.c.map(function (x) { return small('twc:' + x.id, x.thumbnail_url, x.title, cnt(x.view_count) + ' Aufrufe', hms(x.duration)); }).join('') + '</div>' : '');
    }
    r = getLive(); return h + (!r ? wait('live') : r.length ? tgrid(r) : leer('Gerade ist niemand live', 'Sobald jemand streamt, dem du folgst, steht er hier.', btn('vv:top', 'Andere Streams ansehen', 'gh')));
  }
  function games(l) { return '<div class="vgm">' + l.map(function (x) { return '<button data-a="vv:g:' + x.id + '"><img loading="lazy" src="' + esc(x.box_art_url.replace('{width}', 188).replace('{height}', 250).replace(/-\d+x\d+\./, '-188x250.')) + '" alt=""><span>' + esc(x.name) + '</span></button>'; }).join('') + '</div>'; }

  V.page = function () {
    var s = src(); return '<div class="head"><h1>Video</h1><div class="seg2 inl">' + [['yt', 'YouTube'], ['tw', 'Twitch']].map(function (x) { return '<button data-a="vq:' + x[0] + '" class="' + (s === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="vs"><input id="v-q" type="search" autocomplete="off" autocorrect="off" autocapitalize="off" enterkeyhint="search" aria-label="Suchen oder Link" placeholder="' + (s === 'yt' ? ykey() ? 'Suchen oder Link einfügen' : 'YouTube-Link einfügen' : tok() ? 'Kanal oder Spiel suchen' : 'Name des Kanals') + '">' + '<button class="pill" data-a="vsuch" aria-label="Los">' + ic('search', 20) + '</button><button class="pill gh" data-a="vset" aria-label="Video-Einstellungen">' + ic('gear', 20) + '</button></div>' + (s === 'yt' ? ytPage() : twPage());
  };
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'v-q') { e.preventDefault(); A.vsuch(); } if (e.key === 'Escape' && kino) A.vkino(); });

  /* ================= Einrichten ================= */
  var AT = 'autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false"';
  A.vset = function () {
    var t = tok(), o = HD.local('vAuto') !== 0; U().open('Video einrichten', '<h3>YouTube</h3>' + (ykey() ? '<p>Suche und Abos sind eingerichtet.</p><div class="btns">' + btn('vimp', 'Abos übernehmen', 'gh') + btn('vkeyweg', 'Schlüssel entfernen', 'gh') + '</div>' : '<p>Einmalig, kostenlos, etwa fünf Minuten. Am besten am Rechner. Die anderen Geräte bekommen den Schlüssel über den Abgleich.</p><ol class="vol"><li>Öffne console.cloud.google.com und lege ein Projekt an.</li><li>Suche dort nach „YouTube Data API v3“ und tippe auf „Aktivieren“.</li><li>Gehe zu „Anmeldedaten“, dann „Anmeldedaten erstellen“, dann „API-Schlüssel“.</li><li>Beschränke ihn auf die Website <b>' + esc(location.origin) + '/*</b> und auf die YouTube Data API v3.</li></ol>' + U().inp('v-key', 'API-Schlüssel', '', AT) + '<div class="btns">' + btn('vkey', 'Speichern und testen') + '</div>') +
      '<h3>Nach einem Video</h3><div class="chips">' + chip('vauto:1', 'Nächstes abspielen', o) + chip('vauto:0', 'Anhalten', !o) + '</div><h3>Twitch</h3>' + (t ? '<p>Angemeldet als <b>' + esc(t.u.n) + '</b>.</p><div class="btns">' + btn('twaus', 'Abmelden', 'gh') + '</div>' : pend ? '<div id="tw-c">' + pcode() + '</div>' : (tid() ? '<p>Melde dich mit deinem Twitch-Konto an. Dein Passwort gibst du nur bei Twitch ein.</p>' : '<p>Einmalig, kostenlos. Twitch verlangt dafür ein Konto mit Zwei-Faktor-Anmeldung.</p><ol class="vol"><li>Öffne dev.twitch.tv/console/apps und tippe auf „Anwendung registrieren“.</li><li>Name frei wählen, als Weiterleitungs-URL <b>https://localhost</b>, Kategorie „Website Integration“.</li><li>Client-Typ: <b>Öffentlich</b>.</li><li>Kopiere die Client-ID hierher.</li></ol>' + U().inp('v-cid', 'Client-ID', '', AT)) + '<div class="btns">' + btn('twan', 'Anmelden') + (tid() ? btn('twidweg', 'Andere Client-ID', 'gh') : '') + '</div>'), 'vset');
  };
  A.vauto = function (n) { HD.local('vAuto', +n); A.vset(); };
  A.vkey = async function () { var k = U().val('v-key'); if (!/^[\w-]{30,60}$/.test(k)) return HD.toast('Das sieht nicht wie ein API-Schlüssel aus'); HD.put('video', 'yt', { key: k }); try { await yt('videos', { part: 'id', id: 'jNQXAC9IVRw' }); HD.toast('YouTube ist eingerichtet'); mem = {}; err = {}; view.yt = ''; if (!list('ytabo').length) A.vimp(); else U().close(); } catch (e) { HD.put('video', 'yt', {}); HD.toast(e.message); } };
  A.vkeyweg = function () { HD.put('video', 'yt', {}); A.vset(); }; A.twidweg = function () { HD.put('video', 'tw', {}); A.vset(); }; A.twaus = function () { var t = tok(); HD.local('twt', null); delete mem.live; if (t) tpost('revoke', { client_id: tid(), token: t.a }).catch(function () { }); A.vset(); };
  function pcode() { return '<p>Öffne am Handy <b>twitch.tv/activate</b> und gib diesen Code ein:</p><div class="vcode">' + esc(pend.code) + '</div><div class="btns">' + btn('twoff', 'Hier öffnen') + btn('twab', 'Abbrechen', 'gh') + '</div><p class="mut">Wartet auf deine Bestätigung …</p>'; }
  A.twoff = function () { window.open(pend.url, '_blank', 'noopener'); }; A.twab = function () { pend = null; A.vset(); };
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
  function mini(a, i, t, s, lv) { return '<button data-a="' + esc(a) + '"><span class="vt"><img loading="lazy" src="' + esc(i) + '" alt="">' + (lv ? '<em class="vlive">LIVE</em>' : '') + '</span><span class="vm"><b>' + esc(t) + '</b><small>' + esc(s) + '</small></span></button>'; }
  (function (reg) {
    reg('live', { n: 'Twitch live', i: 'Wer gerade streamt', f: function () { var l = getLive() || []; return l.length ? '<section class="glass card vhome"><h2>Gerade live</h2>' + l.slice(0, 3).map(function (x) { return mini('twp:' + x.ch, x.i, x.n, x.g || x.t, 1); }).join('') + '</section>' : ''; } });
    reg('ytneu', { n: 'Neue YouTube-Videos', i: 'Von deinen Kanälen', f: function () { var l = ykey() && list('ytabo').length ? getFeed() || [] : []; return l.length ? '<section class="glass card vhome"><h2>Neue Videos</h2>' + l.slice(0, 3).map(function (x) { return mini('vp:' + x.id, 'https://i.ytimg.com/vi/' + x.id + '/mqdefault.jpg', x.t, x.c + ' · ' + ago(x.at), x.live); }).join('') + '</section>' : ''; } });
    reg('ytweiter', { n: 'Weiterschauen', i: 'Angefangene Videos', f: function () { var l = weiter().slice(0, 3); return l.length ? '<section class="glass card vhome"><h2>Weiterschauen</h2>' + l.map(function (x) { return mini('vp:' + x.id, 'https://i.ytimg.com/vi/' + x.id + '/mqdefault.jpg', x.t, 'noch ' + Math.max(1, Math.round((x.d - x.p) / 60)) + ' min'); }).join('') + '</section>' : ''; } });
  })(HD.heim.reg);

  /* ================= Sprache ================= */
  V.say = {
    yt: async function (t, play) { HD.local('vq', 'yt'); if (!t) { U().go('video'); return 'Hier ist YouTube.'; } if (!ykey()) { U().go('video'); return 'Für die Suche fehlt noch der Schlüssel von Google.'; } if (!play) { art = 'video'; q.yt = t; U().go('video'); return 'Das habe ich gefunden.'; } var l = await ysearch(t, 'video'); if (!l.length) return 'Dazu finde ich kein Video.'; mem['s:video:' + t] = { at: Date.now(), r: l }; art = 'video'; q.yt = t; queue = l; start(Object.assign({ q: 'yt' }, l[0])); return ''; },
    tw: async function (t) { HD.local('vq', 'tw'); if (!t) { view.tw = ''; U().go('video'); return 'Hier ist Twitch.'; } var c = t.replace(/[^a-z0-9_]/g, ''), l = (getLive() || []).concat(list('twabo').map(function (x) { return { ch: x, n: x }; })), x = l.filter(function (y) { return y.ch === c || y.n.toLowerCase().replace(/[^a-z0-9]/g, '') === c; })[0]; if (!x && tok()) { var r = (await tw('search/channels', { query: t, first: 5 })).data[0]; if (r) c = r.broadcaster_login; } A.twp(x ? x.ch : c); return ''; }
  };
  V.start = function () { build(); };
  V._test = { ylink: ylink, tlink: tlink, secs: secs, hms: hms, ago: ago, mem: function () { return mem; }, state: function () { return state; } };
})();
