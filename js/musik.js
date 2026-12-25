/* Musik: Radio (Senderverzeichnis Radio Browser, Songtitel direkt aus dem Stream) oder Spotify (steuert die Wiedergabe auf Handy, Box oder Rechner).
   Wird nach plus.js und vor dock.js geladen. */
(function () {
  'use strict';
  var M = HD.musik = {}, X = HD.plus, A = X.A, esc = HD.esc, ic = HD.icon;
  function U() { return window.UI; }
  function $(s) { return document.querySelector(s); }
  function btn(a, t, c) { return '<button class="pill ' + (c || '') + '" data-a="' + esc(a) + '">' + t + '</button>'; }
  function li(a, l, r) { return '<button class="li" data-a="' + esc(a) + '"><span>' + l + '</span><small>' + (r || '') + '</small></button>'; }
  function ext(u, t, c) { return '<a class="pill ' + (c || 'gh') + '" href="' + esc(u) + '" target="_blank" rel="noopener">' + t + '</a>'; }
  function shown() { return U().cur() === 'musik'; }
  function src() { return HD.local('mq') || 'radio'; }
  function min(ms) { var s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + HD.z(s % 60); }
  function pic(u, big) { return '<span class="cov' + (big ? ' b' : '') + '">' + ic(src() === 'radio' ? 'play' : 'heart', big ? 34 : 20) + (/^https:\/\//.test(u || '') ? '<img src="' + esc(u) + '" alt="" onerror="this.remove()">' : '') + '</span>'; }

  /* ================= Radio ================= */
  var au = null, rn = null, rEnd = 0, found = [], RS = ['de1', 'de2', 'fi1'], VOR = ['1LIVE', 'SWR3', 'BAYERN 3', 'Antenne Bayern', 'bigFM', 'ROCK ANTENNE', 'Deutschlandfunk', 'Lofi'];
  X.radio = function () { return rn; };
  function fail(t) { rn = null; rEnd = 0; HD.toast(t); refresh(1); }
  function rstop() { if (au) { au.pause(); au.removeAttribute('src'); au.load(); } rn = null; rEnd = 0; refresh(1); }
  function rplay(s) {
    if (rn && rn.url === s.url) return rstop();
    U().stopSnd(); if (sp.now && sp.now.on) A.spc('pause');
    if (!au) { au = new Audio(); au.addEventListener('error', function () { if (rn) fail(rn.n + ' ist gerade nicht erreichbar'); }); }
    var my = rn = { n: s.n, url: s.url, f: s.f, rd: s.rd, t: '' }; HD.local('rl', { n: s.n, url: s.url, f: s.f, rd: s.rd }); HD.local('mq', 'radio'); au.src = s.url; var p = au.play();
    if (p && p.catch) p.catch(function (e) { if (rn === my && e.name !== 'AbortError') fail('Der Sender lässt sich nicht abspielen'); });
    tAt = 0; title(); refresh(1);
  }
  /* Songtitel: viele Sender schicken ihn zwischen den Tondaten mit (ICY). Erst direkt, sonst über die eigene Server-Funktion. */
  var tAt = 0, tBusy = false, noDirect = {}, noFn = 0;
  function parse(u8) { var t; try { t = new TextDecoder('utf-8', { fatal: true }).decode(u8); } catch (e) { t = new TextDecoder('iso-8859-1').decode(u8); } var m = /StreamTitle='([\s\S]*?)';/.exec(t); return m ? m[1].trim() : ''; }
  async function direct(url) {
    var r = await fetch(url, { headers: { 'Icy-MetaData': '1' }, cache: 'no-store' }), rd = r.body.getReader(), end = Date.now() + 9000;
    try {
      var n = +r.headers.get('icy-metaint'), buf = new Uint8Array(0); if (!r.ok || !n || n > 2e5) throw new Error('ohne Titel');
      for (var tries = 0, pos = n; tries < 4;) {
        while (buf.length <= pos || buf.length < pos + 1 + buf[pos] * 16) { var c = await rd.read(); if (c.done || Date.now() > end) return ''; var b = new Uint8Array(buf.length + c.value.length); b.set(buf); b.set(c.value, buf.length); buf = b; }
        var l = buf[pos] * 16; if (l) return parse(buf.subarray(pos + 1, pos + 1 + l)); pos += 1 + n; tries++;
      }
      return '';
    } finally { rd.cancel().catch(function () { }); }
  }
  function titleUrl(u) { var m = /^https:\/\/[a-z0-9-]+\.(?:webradio\.)?(?:rockantenne|antenne|oldie-antenne)\.de\/([a-z0-9-]+)/.exec(u); return m ? 'https://s1-webradio.antenne.de/' + m[1] + '/stream/mp3' : u; }      /* ältere Adressen dieser Gruppe leiten um, das blockt der Browser */
  async function title() {
    if (!rn || tBusy || Date.now() - tAt < 25000 || document.hidden) return; tBusy = true; tAt = Date.now(); var my = rn, t = null, u = titleUrl(my.url), host = u.split('/')[2];
    if (!noDirect[host]) try { t = await direct(u); } catch (e) { noDirect[host] = 1; }
    if (t === null && Date.now() > noFn && HD.link && HD.link.titel) try { t = await HD.link.titel(my.url); } catch (e) { noFn = Date.now() + 10 * 6e4; }
    tBusy = false; if (rn !== my) { tAt = 0; return title(); }
    if (t !== null) { t = t.replace(/\s+/g, ' ').replace(/^[-–\s]+|[-–\s]+$/g, ''); if (t.toLowerCase() === my.n.toLowerCase()) t = ''; if (t !== my.t) { my.t = t.slice(0, 120); refresh(); } }
  }
  function rdSlug(s) { var m = /radio\.(?:de|at|net)\/(?:s|p)\/([a-z0-9-]+)/i.exec(s || ''); return m && m[1].toLowerCase(); }
  async function search(q) {
    var rd = rdSlug(q), i, j = null, seen = {}, p = '&limit=20&hidebroken=true&is_https=true&order=clickcount&reverse=true', one = async function (u) { var r = await fetch(u); if (!r.ok) throw new Error(); return r.json(); };
    if (rd) q = rd.replace(/-/g, ' ');
    if ($('#r-l')) $('#r-l').innerHTML = '<p>Suche …</p>';
    for (i = 0; i < RS.length && !j; i++) try {
      var b = 'https://' + RS[i] + '.api.radio-browser.info/json/stations/search?'; j = await one(b + 'name=' + encodeURIComponent(q) + p);
      if (rd && !j.length && q.indexOf(' ') > 0) j = await one(b + 'name=' + encodeURIComponent(q.split(' ').slice(0, 2).join(' ')) + p);
      if (j.length < 5 && !rd) j = j.concat(await one(b + 'tag=' + encodeURIComponent(q.toLowerCase()) + p));
    } catch (e) { j = null; }
    if (!$('#r-l')) return; if (!j) { $('#r-l').innerHTML = '<p>Das Senderverzeichnis antwortet gerade nicht. Versuch es gleich noch einmal.</p>'; return; }
    found = j.filter(function (s) { var u = s.url_resolved || ''; if (!/^https:\/\//.test(u) || !/^(MP3|AAC|AAC\+)$/i.test(s.codec) || seen[u]) return false; return seen[u] = 1; }).slice(0, 12).map(function (s) { var o = { n: String(s.name).trim().slice(0, 50), url: s.url_resolved }; if (/^https:\/\//.test(s.favicon || '')) o.f = s.favicon.slice(0, 300); if (rd) o.rd = rd; return o; });
    $('#r-l').innerHTML = found.map(function (s, i) { return li('radd:' + i, esc(s.n), 'Hinzufügen'); }).join('') || '<p>Nichts gefunden.</p>';
  }
  A.radio = function () { HD.local('mq', 'radio'); A.musik(); };
  A.rq = function () { var q = U().val('r-q'); if (q) search(q); };
  A.rv = function (i) { var e = $('#r-q'); if (e) e.value = VOR[i]; search(VOR[i]); };
  A.radd = function (i) { var s = found[i]; if (!HD.all('radio').some(function (x) { return x.url === s.url; })) HD.put('radio', HD.uid(), Object.assign({ o: Date.now() }, s)); if (!rn || rn.url !== s.url) rplay(s); A.musik(); };
  A.rplay = function (id) { rplay(HD.get('radio', id)); A.musik(); }; A.rdel = function (id) { HD.del('radio', id); A.musik(); };
  A.rstop = rstop; A.rgo2 = function () { var l = HD.local('rl'); if (rn) rstop(); else if (l) rplay(l); if (shown()) A.musik(); };
  A.rend = function (m) { rEnd = +m ? Date.now() + m * 6e4 : 0; A.musik(); };
  A.rskip = function (d) { var l = stations(), c = rn || HD.local('rl'), i = l.map(function (s) { return s.url; }).indexOf(c && c.url); if (l.length) { var s = l[(i + +d + l.length) % l.length]; if (!rn || rn.url !== s.url) rplay(s); if (shown()) A.musik(); } };
  X.stopRadio = function () { if (rn) rstop(); };
  function stations() { return HD.all('radio').sort(function (a, b) { return a.o - b.o; }); }

  /* ================= Spotify (Web API, Anmeldung mit PKCE, ohne geheimen Schlüssel) ================= */
  var ACC = 'https://accounts.spotify.com/', API = 'https://api.spotify.com/v1', SC = 'user-read-playback-state user-modify-playback-state user-read-currently-playing playlist-read-private';
  var sp = M.sp = { now: null, dev: null, pl: null, err: '', next: 0 }, tokB = null, pBusy = false;
  M.redirect = function () { return location.origin + location.pathname.replace(/[^\/]*$/, ''); };
  function cid() { var c = HD.get('musik', 'sp'); return (c && c.key) || ''; }
  function on() { var t = HD.local('spt'); return !!(t && (t.g || cid())); }
  function b64(a) { return btoa(String.fromCharCode.apply(null, new Uint8Array(a))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function form(o) { return Object.keys(o).map(function (k) { return k + '=' + encodeURIComponent(o[k]); }).join('&'); }
  async function token(o) {
    var r = await fetch(ACC + 'api/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: form(Object.assign({ client_id: cid() }, o)) }), j = await r.json().catch(function () { return {}; });
    if (!r.ok) { var e = new Error(j.error === 'invalid_grant' ? 'Die Anmeldung ist abgelaufen' : j.error === 'invalid_client' ? 'Die Client-ID stimmt nicht' : 'Spotify antwortet mit Fehler ' + r.status); e.code = j.error; throw e; }
    var old = HD.local('spt') || {}; HD.local('spt', { a: j.access_token, r: j.refresh_token || old.r, x: Date.now() + (j.expires_in - 90) * 1000 }); return j.access_token;
  }
  /* Eine Anmeldung für alle Geräte: den dauerhaften Schlüssel verwahrt die Server-Funktion, Geräte mit Down-Anmeldung holen dort kurzlebige Zugänge.
     spt = { a, x, g: 1 } gemeinsam, { a, r, x } nur dieses Gerät, n: 1 frisch angemeldet und noch nicht übergeben */
  var shNext = 0, shWho = '';
  function team() { var w = HD.link.who(); if (w !== shWho) { shWho = w; shNext = 0; } return !!w; }
  async function shared(alt) {
    var t = HD.local('spt') || {}, j = null, up = function () { return HD.link.spotify({ neu: { cid: cid(), r: t.r } }); };
    if (t.n && t.r) try { j = await up(); } catch (e) { if (e.code !== 'spotify-ab') throw e; }      /* abgelehnt: vielleicht kam die Übergabe schon an, dann liegt er dort */
    if (!j) try { j = await HD.link.spotify(alt ? { alt: alt } : {}); } catch (e) { if (e.code !== 'spotify-leer' || !t.r || t.n) throw e; j = await up(); }
    HD.local('spt', { a: j.a, x: Date.now() + (j.s - 60) * 1000, g: 1 }); shNext = 0; return j.a;
  }
  function gone() { HD.local('spt', null); sp.now = null; sp.err = 'Bitte melde dich neu bei Spotify an.'; refresh(1); }
  async function fresh() {
    var t = HD.local('spt') || {};
    if (team() && (t.g || Date.now() > shNext)) try { return await shared(t.g && t.x === 0 ? t.a : ''); }
    catch (e) {
      shNext = Date.now() + (e.code === 'spotify-leer' ? 600000 : 300000);
      if (t.g) { if (e.code === 'spotify-leer' || e.code === 'spotify-ab') gone(); throw e; }
      if (!t.r) throw e;                                                                             /* sonst weiter wie bisher nur auf diesem Gerät */
    }
    if (t.g) { gone(); throw new Error('Bitte melde dich bei Down an'); }
    if (!t.r) throw new Error('Nicht mit Spotify verbunden'); if (t.x > Date.now()) return t.a;
    try { return await token({ grant_type: 'refresh_token', refresh_token: t.r }); } catch (e) { if (e.code === 'invalid_grant') gone(); throw e; }
  }
  function access() {
    var t = HD.local('spt'); if (t && t.x > Date.now() && (t.g || !team() || Date.now() < shNext)) return Promise.resolve(t.a);
    if (!tokB) tokB = fresh().then(function (a) { tokB = null; return a; }, function (e) { tokB = null; throw e; });
    return tokB;
  }
  /* Gerät ohne Spotify: nachsehen, ob ein anderes schon verbunden ist */
  function look() { if (on() || tokB || document.hidden || !team() || Date.now() < shNext) return; access().then(function () { sp.err = ''; sp.next = 0; refresh(1); poll(1); }, function () { }); }
  async function api(m, path, body, again) {
    var a = await access(), r = await fetch(API + path, { method: m, headers: Object.assign({ Authorization: 'Bearer ' + a }, body ? { 'Content-Type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined, cache: 'no-store' });
    if (r.status === 401 && !again) { var t = HD.local('spt'); if (t) { t.x = 0; HD.local('spt', t); } return api(m, path, body, 1); }
    if (r.status === 429) sp.next = Date.now() + 1000 * Math.min(600, +r.headers.get('retry-after') || 60);
    var x = await r.text(), j = null; try { j = x ? JSON.parse(x) : null; } catch (e) { j = null; }      /* manche Befehle antworten mit losem Text statt JSON */
    if (!r.ok) { var q = (j && j.error) || {}, e = new Error(q.reason === 'NO_ACTIVE_DEVICE' || (r.status === 404 && /player/.test(path)) ? 'Kein aktives Gerät. Öffne Spotify kurz auf deinem Handy.' : q.reason === 'PREMIUM_REQUIRED' ? 'Zum Steuern brauchst du Spotify Premium.' : r.status === 403 ? 'Spotify erlaubt das gerade nicht (' + (q.message || 403) + ')' : r.status === 429 ? 'Spotify braucht eine kurze Pause.' : 'Spotify antwortet mit Fehler ' + r.status); e.status = r.status; e.reason = q.reason; throw e; }
    return j;
  }
  function take(j) {
    if (!j || !j.item) return j && j.device ? { on: j.is_playing, t: j.currently_playing_type === 'ad' ? 'Werbung' : '', a: '', dev: j.device, at: Date.now(), p: 0, d: 0 } : null;
    var i = j.item, im = ((i.album || i.show || {}).images || i.images || []).slice().sort(function (a, b) { return a.width - b.width; });
    return { id: i.id, on: j.is_playing, t: i.name, a: i.artists ? i.artists.map(function (x) { return x.name; }).join(', ') : (i.show || {}).name || '', p: j.progress_ms || 0, d: i.duration_ms || 0, at: Date.now(), dev: j.device, img: (im.filter(function (x) { return x.width >= 250; })[0] || im[im.length - 1] || {}).url, url: (i.external_urls || {}).spotify };
  }
  async function poll(force) {
    if (!on() || pBusy || (!force && (document.hidden || Date.now() < sp.next)) || (sp.next - Date.now() > 61000)) return; pBusy = true;
    var o = JSON.stringify(sp.now && [sp.now.id, sp.now.on, sp.now.dev && sp.now.dev.id]) + sp.err;
    try { sp.now = take(await api('GET', '/me/player?additional_types=track,episode')); sp.err = ''; sp.next = Date.now() + (shown() ? 4000 : sp.now && sp.now.on ? 10000 : 30000); }
    catch (e) { if (on()) sp.err = e.status ? e.message : 'Spotify ist gerade nicht erreichbar'; if (sp.next < Date.now()) sp.next = Date.now() + 30000; }
    pBusy = false; var n = JSON.stringify(sp.now && [sp.now.id, sp.now.on, sp.now.dev && sp.now.dev.id]) + sp.err; if (n !== o) refresh();
  }
  async function cmd(f) { try { await f(); sp.err = ''; } catch (e) { HD.toast(e.message); if (/aktives Gerät/.test(e.message)) { HD.local('mq', 'spotify'); A.spdev(); } } setTimeout(function () { poll(1); }, 700); }
  A.spc = function (c) {
    var n = sp.now; if (c === 'play' || c === 'pause') { if (n) { if (n.on) n.p += Date.now() - n.at; n.at = Date.now(); n.on = c === 'play'; } if (c === 'play') { if (rn) rstop(); HD.local('mq', 'spotify'); } refresh(); }
    return cmd(function () { return api(c === 'next' || c === 'previous' ? 'POST' : 'PUT', '/me/player/' + c); });
  };
  A.spt = function () { if (sp.now) return A.spc(sp.now.on ? 'pause' : 'play'); HD.local('mq', 'spotify'); A.spdev(); };
  A.spdev = async function () {
    if (!shown()) A.musik(); var e = $('#mu-dev'); if (!e) return; e.innerHTML = '<p>Suche Geräte …</p>';
    try { sp.dev = (await api('GET', '/me/player/devices')).devices.filter(function (d) { return d.id && !d.is_restricted; }); } catch (x) { sp.dev = null; if ($('#mu-dev')) $('#mu-dev').innerHTML = '<p>' + esc(x.message) + '</p>'; return; }
    if ($('#mu-dev')) $('#mu-dev').innerHTML = '<h3>Wo soll es spielen?</h3>' + (sp.dev.map(function (d, i) { return li('spon:' + i, esc(d.name), d.is_active ? 'Aktiv' : { Smartphone: 'Handy', Computer: 'Rechner', Speaker: 'Box', TV: 'Fernseher' }[d.type] || ''); }).join('') || '<p>Spotify sieht kein Gerät. Öffne die Spotify-App auf deinem Handy, dann tippe noch einmal auf „Gerät“.</p>');
  };
  A.spon = function (i) { if (rn) rstop(); HD.local('mq', 'spotify'); return cmd(function () { return api('PUT', '/me/player', { device_ids: [sp.dev[i].id], play: true }); }); };
  A.sppl = async function () {
    var e = $('#mu-dev'); if (!e) return; e.innerHTML = '<p>Lade Playlists …</p>';
    try { sp.pl = (await api('GET', '/me/playlists?limit=30')).items.filter(Boolean); } catch (x) { if ($('#mu-dev')) $('#mu-dev').innerHTML = '<p>' + esc(x.message) + '</p>'; return; }
    if ($('#mu-dev')) $('#mu-dev').innerHTML = '<h3>Deine Playlists</h3>' + (sp.pl.map(function (p, i) { return li('spp:' + i, esc(p.name), 'Abspielen'); }).join('') || '<p>Noch keine Playlists.</p>');
  };
  A.spp = function (i) { if (rn) rstop(); return cmd(function () { return api('PUT', '/me/player/play', { context_uri: sp.pl[i].uri }); }); };
  A.spid = function () { var v = U().val('sp-id').trim(); if (!/^[0-9a-f]{32}$/i.test(v)) return HD.toast('Die Client-ID hat 32 Zeichen, nur Ziffern und a bis f'); HD.put('musik', 'sp', { key: v }); A.musik(); };
  A.splogin = async function () {
    if (!window.crypto || !crypto.subtle) return HD.toast('Das geht nur auf der fertigen Seite mit https');
    var v = b64(crypto.getRandomValues(new Uint8Array(48))), st = b64(crypto.getRandomValues(new Uint8Array(12))), ch = b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)));
    HD.local('spv', { v: v, s: st, at: Date.now() }); location.href = ACC + 'authorize?' + form({ client_id: cid(), response_type: 'code', redirect_uri: M.redirect(), scope: SC, state: st, code_challenge_method: 'S256', code_challenge: ch });
  };
  async function finish(code) { var v = HD.local('spv'); if (!v) throw new Error('Tippe zuerst auf „Mit Spotify anmelden“'); await token({ grant_type: 'authorization_code', code: code, redirect_uri: M.redirect(), code_verifier: v.v }); var t = HD.local('spt'); t.n = 1; HD.local('spt', t); shNext = 0; HD.local('spv', null); HD.local('mq', 'spotify'); sp.err = ''; sp.next = 0; await poll(1); }
  A.spcode = async function () { var c = U().val('sp-c').trim(); if (!c) return HD.toast('Füge zuerst den Code ein'); try { await finish(c); HD.toast('Spotify ist verbunden'); } catch (e) { HD.toast(e.message); } A.musik(); };
  A.spcopy = function (id) { var t = $('#' + id); t.focus(); t.setSelectionRange(0, 9999); try { document.execCommand('copy'); HD.toast('Kopiert'); } catch (e) { HD.toast('Markieren und kopieren'); } };
  A.spout = async function () {
    var t = HD.local('spt') || {}; if (t.g) try { await HD.link.spotify({ weg: 1 }); } catch (e) { return HD.toast('Trennen hat nicht geklappt: ' + e.message); }
    HD.local('spt', null); shNext = Date.now() + 60000; sp.now = null; sp.err = ''; A.musik(); U().draw(); };
  A.spreset = function () { HD.local('spt', null); HD.local('spv', null); HD.del('musik', 'sp'); A.musik(); };
  /* Rückkehr von Spotify */
  M.back = function () {
    var q = {}; location.search.slice(1).split('&').forEach(function (p) { var i = p.indexOf('='); if (i > 0) q[p.slice(0, i)] = decodeURIComponent(p.slice(i + 1).replace(/\+/g, ' ')); });
    if (!q.state || (!q.code && !q.error)) return; history.replaceState(null, '', location.pathname); var v = HD.local('spv');
    if (q.error) { HD.local('mq', 'spotify'); A.musik(); return HD.toast('Anmeldung abgebrochen'); }
    if (v && v.s === q.state) return finish(q.code).then(function () { HD.toast('Spotify ist verbunden'); A.musik(); }, function (e) { HD.toast(e.message); A.musik(); });
    if (v) return HD.toast('Diese Anmeldung passt nicht zu diesem Gerät. Bitte starte sie noch einmal.');
    U().open('Fast fertig', '<p>Spotify hat dich hier im Browser angemeldet, deine Zentrale läuft aber als eigene App. Kopiere den Code, öffne die Zentrale und füge ihn unter Musik, Spotify ein. Er gilt nur wenige Minuten.</p><label>Dein Code<input id="sp-cc" readonly value="' + esc(q.code) + '"></label>' + btn('spcopy:sp-cc', 'Code kopieren'), 'spcode');
  };

  /* ================= Anzeige ================= */
  function cur() {                                                   /* was gerade läuft, egal aus welcher Quelle */
    if (rn) return { q: 'radio', on: true, t: rn.t || rn.n, a: rn.t ? rn.n : 'Radio', img: rn.f };
    if (on() && sp.now && sp.now.t && (sp.now.on || src() === 'spotify')) return { q: 'spotify', on: sp.now.on, t: sp.now.t, a: sp.now.a, img: sp.now.img };
    return null;
  }
  M.cur = cur;
  function bar(c) { return '<button class="mt" data-a="mopen:' + c.q + '" aria-label="Musik öffnen">' + '<span class="cov">' + ic('play', 20) + (/^https:\/\//.test(c.img || '') ? '<img src="' + esc(c.img) + '" alt="" onerror="this.remove()">' : '') + '</span><span class="mx"><b>' + esc(c.t) + '</b><small>' + esc(c.a) + '</small></span></button>' + side(c, 'prev') + '<button class="mc" data-a="' + (c.q === 'radio' ? 'rstop' : 'spt') + '" aria-label="' + (c.on ? 'Pause' : 'Weiter') + '">' + ic(c.on ? 'pause' : 'play', 24) + '</button>' + side(c, 'next'); }
  function side(c, k) { var n = k === 'next', r = c.q === 'radio'; return r && stations().length < 2 ? '' : '<button class="mc" data-a="' + (r ? 'rskip:' + (n ? 1 : -1) : 'spc:' + (n ? 'next' : 'previous')) + '" aria-label="' + (n ? 'Nächster ' : 'Vorheriger ') + (r ? 'Sender' : 'Song') + '">' + ic(k, 24) + '</button>'; }
  M.bar = function () { var c = cur(); return c ? '<div class="mbar" id="mbar">' + bar(c) + '</div>' : ''; };
  M.line = function () { var c = cur(); return c && c.on ? '♪ ' + c.t + (c.a && c.a !== 'Radio' ? ' · ' + c.a : '') : ''; };
  M.text = function () { var c = cur(); return c && c.on ? c.t : on() ? 'Radio und Spotify' : 'Radio, Spotify verbinden'; };
  function refresh(all) { var c = cur(), e = $('#mbar'); if (shown()) { if (all) A.musik(); else if ($('#mu-now')) $('#mu-now').innerHTML = now(); } else if (e && c && !all) e.innerHTML = bar(c); else if (!U().cur()) U().draw(); if ('mediaSession' in navigator && window.MediaMetadata && rn) try { navigator.mediaSession.metadata = new MediaMetadata({ title: rn.t || rn.n, artist: rn.n }); } catch (x) { /* nur Zusatz */ } }
  function big(img, t, a, keys) { return '<div class="mnow">' + pic(img, 1) + '<div class="mx"><b>' + esc(t) + '</b><small>' + esc(a) + '</small></div></div><div class="mkeys">' + keys.map(function (k) { return '<button data-a="' + k[0] + '" class="' + (k[3] || '') + '" aria-label="' + k[2] + '">' + ic(k[1], k[3] ? 32 : 26) + '</button>'; }).join('') + '</div>'; }
  function now() {
    if (src() === 'radio') {
      var l = rn || HD.local('rl'), many = stations().length > 1; if (!l) return '<p>Such dir unten einen Sender aus. Er wird gespeichert und startet sofort.</p>';
      return big(l.f, rn ? rn.t || rn.n : l.n, rn ? (rn.t ? rn.n : 'Live') : 'Zuletzt gehört', [].concat(many ? [['rskip:-1', 'prev', 'Vorheriger Sender']] : [], [['rgo2', rn ? 'pause' : 'play', rn ? 'Stoppen' : 'Abspielen', 'big']], many ? [['rskip:1', 'next', 'Nächster Sender']] : [])) + (l.rd ? '<div style="text-align:center;margin-bottom:10px">' + ext('https://www.radio.de/s/' + l.rd, 'Auf radio.de öffnen') + '</div>' : '');
    }
    var n = sp.now; if (sp.err) return '<p>' + esc(sp.err) + '</p>' + (n ? '' : btn('spdev', 'Erneut versuchen'));
    if (!n || !n.t) return big('', 'Gerade läuft nichts', 'Starte Spotify auf dem Handy oder wähle ein Gerät', [['spdev', 'play', 'Gerät wählen', 'big']]);
    return big(n.img, n.t, n.a, [['spc:previous', 'prev', 'Zurück'], ['spt', n.on ? 'pause' : 'play', n.on ? 'Pause' : 'Weiter', 'big'], ['spc:next', 'next', 'Nächster Song']]) + (n.d ? '<div class="mprog"><i id="mu-p"></i></div><div class="mtime"><span id="mu-t"></span><span>' + min(n.d) + '</span></div>' : '') + (n.dev ? '<p style="text-align:center">Läuft auf ' + esc(n.dev.name) + '</p>' : '');
  }
  function radioHtml() {
    var l = stations();
    return l.map(function (s) { return '<div class="row"><span class="sp">' + li('rplay:' + s.id, (rn && rn.url === s.url ? '▶ ' : '') + esc(s.n)) + '</span><button class="xb" data-a="rdel:' + s.id + '" aria-label="' + esc(s.n) + ' entfernen">' + ic('x', 20) + '</button></div>'; }).join('') +
      (rn ? '<h3>Ausschalten nach</h3><div class="chips">' + [0, 15, 30, 60, 90].map(function (m) { return '<button data-a="rend:' + m + '" class="' + (m ? (rEnd && Math.abs(rEnd - Date.now() - m * 6e4) < 6e4 ? 'on' : '') : rEnd ? '' : 'on') + '">' + (m ? m + ' min' : 'Nie') + '</button>'; }).join('') + '</div>' : '') +
      '<h3>Sender hinzufügen</h3>' + (l.length ? '' : '<div class="chips" style="margin-bottom:10px">' + VOR.map(function (v, i) { return '<button data-a="rv:' + i + '">' + v + '</button>'; }).join('') + '</div>') + U().inp('r-q', 'Name, Musikrichtung oder Link von radio.de', '', 'placeholder="z. B. SWR3" autocomplete="off"') + btn('rq', 'Suchen') + '<div id="r-l"></div><p style="margin-top:14px">Sender aus dem offenen Verzeichnis Radio Browser. radio.de selbst bietet keine Verbindung für andere Apps an.</p>';
  }
  function spHtml() {
    var hin = on() ? '' : HD.link.who() ? '' : '<p>Schon auf einem anderen Gerät mit Spotify verbunden? Dann melde dich hier nur bei Down an, Spotify kommt von selbst dazu.</p>' + btn('set:down', 'Bei Down anmelden') + '<h3>Oder hier neu verbinden</h3>';
    if (!cid() && !on()) return hin + '<p>Du brauchst Spotify Premium und einmalig eine kostenlose eigene App-Kennung von Spotify. Das dauert etwa fünf Minuten.</p><p>1. Öffne das Spotify Dashboard und tippe auf „Create app“. Name und Beschreibung sind frei wählbar.</p><p>2. Trage bei „Redirect URIs“ genau diese Adresse ein und wähle „Web API“:</p><label>Adresse<input id="sp-u" readonly value="' + esc(M.redirect()) + '"></label><div class="btns" style="margin-bottom:14px">' + btn('spcopy:sp-u', 'Adresse kopieren', 'gh') + ext('https://developer.spotify.com/dashboard', 'Dashboard öffnen') + '</div><p>3. Kopiere danach die „Client ID“ hierher.</p>' + U().inp('sp-id', 'Client ID', '', 'autocomplete="off" autocapitalize="off"') + btn('spid', 'Weiter');
    if (!on()) return hin + (sp.err ? '<p>' + esc(sp.err) + '</p>' : '') + '<p>Melde dich jetzt an. Die Zentrale darf sehen, was läuft, deine Playlists lesen und die Wiedergabe steuern.</p>' + btn('splogin', 'Mit Spotify anmelden') + (HD.local('spv') ? '<h3>Code bekommen?</h3><p>Wenn Spotify im Browser statt in der App landet, füge den Code von dort hier ein.</p>' + U().inp('sp-c', 'Code', '', 'autocomplete="off" autocapitalize="off"') + btn('spcode', 'Verbinden', 'gh') : '') + '<div style="margin-top:20px">' + btn('spreset', 'Andere Client ID', 'gh') + '</div>';
    return '<div class="chips" style="margin:6px 0 12px"><button data-a="spdev">Gerät</button><button data-a="sppl">Playlists</button></div>' + (sp.now && sp.now.dev && sp.now.dev.supports_volume !== false && sp.now.dev.volume_percent !== null && sp.now.dev.volume_percent !== undefined ? '<label>Lautstärke<input type="range" id="sp-v" min="0" max="100" value="' + sp.now.dev.volume_percent + '"></label>' : '') + '<div id="mu-dev"></div><div class="btns">' + ext((sp.now && sp.now.url) || 'https://open.spotify.com', 'In Spotify öffnen') + btn('spout', (HD.local('spt') || {}).g ? 'Überall trennen' : 'Trennen', 'gh') + '</div>' + ((HD.local('spt') || {}).g ? '<p style="margin-top:14px">Gilt für alle Geräte, auf denen du bei Down angemeldet bist.</p>' : '');
  }
  A.mopen = function (q) { HD.local('mq', q); A.musik(); };
  A.mq = function (q) { HD.local('mq', q); A.musik(); if (q === 'spotify') { if (!on()) { shNext = 0; look(); } sp.next = 0; poll(); } };
  A.musik = function () {
    var s = src(), old = shown() ? $('.sh').scrollTop : 0, ok = s === 'radio' || on(); U().open('Musik', '<div class="seg2">' + [['radio', 'Radio'], ['spotify', 'Spotify']].map(function (x) { return '<button data-a="mq:' + x[0] + '" class="' + (s === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>' + (ok ? '<div id="mu-now">' + now() + '</div>' : '') + (s === 'radio' ? radioHtml() : spHtml()), 'musik'); if (old) $('.sh').scrollTop = old; prog();
  };
  function prog() { var n = sp.now, e = $('#mu-p'); if (!e || !n || !n.d) return; var p = Math.min(n.d, n.p + (n.on ? Date.now() - n.at : 0)); e.style.width = p / n.d * 100 + '%'; $('#mu-t').textContent = min(p); if (n.on && p >= n.d && sp.next - Date.now() < 30000) sp.next = 0; }
  document.addEventListener('change', function (e) { if (e.target.id === 'sp-v') cmd(function () { return api('PUT', '/me/player/volume?volume_percent=' + +e.target.value); }); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { if (sp.next - Date.now() < 31000) sp.next = 0; tAt = 0; } });
  M.tick = function () { if (rEnd && Date.now() > rEnd) rstop(); title(); look(); poll(); prog(); };
})();
