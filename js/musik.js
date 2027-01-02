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
  var au = null, rn = null, rEnd = 0, found = [], RS = ['de1', 'de2', 'fi1'], retry = 0, rcat = '';
  /* Feste Auswahl: Name, Adresse, Farbe. Alle geprüft am 28.12.2026. */
  var DIR = {
    Hits: [['1LIVE', 'https://wdr-1live-live.icecastssl.wdr.de/wdr/1live/live/mp3/128/stream.mp3', '#e5007d'], ['SWR3', 'https://liveradio.swr.de/sw282p3/swr3/play.mp3', '#e4002c'], ['WDR 2', 'https://wdr-wdr2-rheinland.icecastssl.wdr.de/wdr/wdr2/rheinland/mp3/128/stream.mp3', '#ff7a00'], ['BAYERN 3', 'https://dispatcher.rndfnk.com/br/br3/live/mp3/mid', '#0089c4'], ['Antenne Bayern', 'https://stream.antenne.de/antenne/stream/mp3', '#0057a8'], ['bigFM', 'https://stream.bigfm.de/deutschland/mp3-128/radio-browser', '#d4001f'], ['NDR 2', 'https://icecast.ndr.de/ndr/ndr2/niedersachsen/mp3/128/stream.mp3', '#003c78'], ['N-JOY', 'https://icecast.ndr.de/ndr/njoy/live/mp3/128/stream.mp3', '#e8500a'], ['hr3', 'https://dispatcher.rndfnk.com/hr/hr3/live/mp3/high', '#5b2c86'], ['YOU FM', 'https://dispatcher.rndfnk.com/hr/youfm/live/mp3/high', '#1f1f1f'], ['MDR JUMP', 'https://mdr-284320-0.sslcast.mdr.de/mdr/284320/0/mp3/high/stream.mp3', '#c5007a'], ['SPUTNIK', 'https://mdr-284330-0.sslcast.mdr.de/mdr/284330/0/mp3/high/stream.mp3', '#222831'], ['DASDING', 'https://liveradio.swr.de/d245tgd/dasding/', '#00a37a'], ['Fritz', 'https://dispatcher.rndfnk.com/rbb/fritz/live/mp3/mid', '#007a5a'], ['ENERGY Berlin', 'https://edge01.streamonkey.net/energy-berlin/stream/mp3', '#d50000'], ['KISS FM', 'https://stream.kissfm.de/kissfm/mp3-128/internetradio/', '#b5123e'], ['FFH', 'https://mp3.ffh.de/radioffh/hqlivestream.mp3', '#0061ae'], ['radio ffn', 'https://player.ffn.de/radioffn.mp3', '#f08a00'], ['Antenne Nds.', 'https://stream.antenne.com/antenne-nds/mp3-192', '#2a6db0'], ['radio SAW', 'https://stream.radiosaw.de/saw/mp3-192/', '#c1121f'], ['Radio Hamburg', 'https://frontend.streamonkey.net/rhh-1036?aggregator=linkradiohamburgde', '#d10a2b'], ['Top 40', 'https://stream.antenne.de/top-40/stream/mp3', '#7a2cc0']],
    Rock: [['ROCK ANTENNE', 'https://stream.rockantenne.de/rockantenne/stream/mp3', '#a80d12'], ['RADIO BOB!', 'https://streams.radiobob.de/bob-national/mp3-192/mediaplayer', '#1a1a1a'], ['STAR FM', 'https://stream.starfm.de/berlin/mp3-192/', '#b3000c'], ['Heavy Metal', 'https://stream.rockantenne.de/heavy-metal/stream/mp3', '#33272a'], ['Classic Rock', 'https://stream.rockantenne.de/classic-perlen/stream/mp3', '#7a4a1e'], ['Alternative', 'https://stream.rockantenne.de/alternative/stream/mp3', '#3f5f4a']],
    Training: [['Workout Hits', 'https://stream.antenne.de/workout-hits/stream/mp3', '#e04f00'], ['bigFM Workout', 'https://stream.bigfm.de/workout/mp3-128/', '#b0004b'], ['TechnoBase', 'https://listener3.mp3.tb-group.fm/tb.mp3', '#005bbb'], ['HouseTime', 'https://listen.housetime.fm/tunein-aac-hd-pls', '#d18b00'], ['Deutschrap', 'https://stream.bigfm.de/deutschrap/mp3-128/', '#2b2b2b'], ['Oldschool Rap', 'https://stream.bigfm.de/oldschool/mp3-128/', '#5a3d1e'], ['bigFM Charts', 'https://stream.bigfm.de/charts/mp3-128/', '#c8102e'], ['1LIVE diggi', 'https://wdr-1live-diggi.icecastssl.wdr.de/wdr/1live/diggi/mp3/128/stream.mp3', '#8a005a']],
    Entspannen: [['Chillout', 'https://stream.antenne.de/chillout/stream/mp3', '#2a7f86'], ['Klassik Radio', 'https://live.streams.klassikradio.de/klassikradio-deutschland/stream/mp3', '#6b1f3a'], ['BR-KLASSIK', 'https://dispatcher.rndfnk.com/br/brklassik/live/mp3/high', '#8c1d40'], ['Swiss Jazz', 'https://stream.srg-ssr.ch/srgssr/rsj/aac/192', '#1f4e79'], ['Swiss Classic', 'https://stream.srg-ssr.ch/srgssr/rsc_de/aac/192', '#4a3b78'], ['WDR 3', 'https://wdr-wdr3-live.icecastssl.wdr.de/wdr/wdr3/live/mp3/256/stream.mp3', '#a0522d'], ['NDR Kultur', 'https://icecast.ndr.de/ndr/ndrkultur/live/mp3/128/stream.mp3', '#50616b'], ['Radio Paradise', 'https://stream.radioparadise.com/mp3-192', '#276749'], ['FluxFM', 'https://streams.fluxfm.de/live/mp3-320/', '#0d7377']],
    Wissen: [['Deutschlandfunk', 'https://st01.sslstream.dlf.de/dlf/01/128/mp3/stream.mp3', '#0063a6'], ['DLF Kultur', 'https://st02.sslstream.dlf.de/dlf/02/128/mp3/stream.mp3', '#e2550b'], ['DLF Nova', 'https://st03.sslstream.dlf.de/dlf/03/high/aac/stream.aac', '#2aa198'], ['WDR 5', 'https://wdr-wdr5-live.icecastssl.wdr.de/wdr/wdr5/live/mp3/128/stream.mp3', '#8c6d00'], ['BR24', 'https://dispatcher.rndfnk.com/br/br24/live/mp3/mid', '#00447c'], ['NDR Info', 'https://icecast.ndr.de/ndr/ndrinfo/hamburg/mp3/128/stream.mp3', '#0c1c5c'], ['SWR Aktuell', 'https://liveradio.swr.de/sw282p3/swraktuell/play.aac', '#3a4a6b'], ['radioeins', 'https://dispatcher.rndfnk.com/rbb/radioeins/live/mp3/mid', '#c0392b'], ['COSMO', 'https://wdr-cosmo-live.icecastssl.wdr.de/wdr/cosmo/live/mp3/128/stream.mp3', '#6d28a8'], ['Die Maus', 'https://wdr-diemaus-live.icecastssl.wdr.de/wdr/diemaus/live/mp3/128/stream.mp3', '#e67300']],
    Kult: [['80s80s', 'https://streams.80s80s.de/web/mp3-192/mediaplayer', '#c2185b'], ['90s90s', 'https://streams.90s90s.de/pop/mp3-192/mediaplayer', '#512da8'], ['OLDIE ANTENNE', 'https://stream.oldie-antenne.de/oldie-antenne/stream/mp3', '#b8860b'], ['WDR 4', 'https://wdr-wdr4-live.icecastssl.wdr.de/wdr/wdr4/live/mp3/128/stream.mp3', '#a61c3c'], ['SWR1', 'https://dispatcher.rndfnk.com/swr/swr1/bw/mp3/128/stream.mp3', '#1b5e8c'], ['BAYERN 1', 'https://dispatcher.rndfnk.com/br/br1/obb/mp3/mid', '#00658b'], ['Radio Paloma', 'https://stream.silvacast.com/RPLive/mp3-128/RadioPaloma_Homepage', '#c2255c'], ['Schlagerparadies', 'https://webstream.schlagerparadies.de/schlagerparadies128.mp3', '#ad1457'], ['Weihnachtshits', 'https://stream.antenne.de/weihnachts-hits/stream/mp3', '#1b6b3a']]
  };
  function all() { var o = []; Object.keys(DIR).forEach(function (k) { DIR[k].forEach(function (x) { o.push({ n: x[0], url: x[1], c: x[2] }); }); }); return o; }
  function norm(s) { return String(s).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/\beins?\b/g, '1').replace(/\bzwei\b/g, '2').replace(/\bdrei\b/g, '3').replace(/\bvier\b/g, '4').replace(/\blife\b/g, 'live').replace(/[^a-z0-9]/g, ''); }
  function farbe(s) { if (/^#[0-9a-f]{6}$/i.test(s.c || '')) return s.c; var h = 0, i, n = s.n || ''; for (i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) % 360; return 'hsl(' + h + ',48%,34%)'; }
  function tile(s, cls) { return '<span class="st-t ' + (cls || '') + '" style="background-color:' + farbe(s) + '"><em>' + esc(s.n) + '</em>' + (/^https:\/\//.test(s.f || '') ? '<img src="' + esc(s.f) + '" alt="" loading="lazy" onerror="this.remove()">' : '') + '</span>'; }
  X.radio = function () { return rn; };
  function fail(t) { rn = null; rEnd = 0; HD.toast(t); refresh(1); }
  function rstop() { if (au) { au.pause(); au.removeAttribute('src'); au.load(); } rn = null; rEnd = 0; refresh(1); }
  /* Kurzer Aussetzer im WLAN: bis zu vier neue Versuche */
  var frei = 0;
  function free() {
    if (frei || rn || !(HD.local('alarms') || []).some(function (a) { return a.on && a.rd; })) return;
    mk(); var n = 800, b = 'RIFF' + String.fromCharCode(36 + n & 255, 36 + n >> 8, 0, 0) + 'WAVEfmt \x10\0\0\0\x01\0\x01\0\x40\x1f\0\0\x40\x1f\0\0\x01\0\x08\0data' + String.fromCharCode(n & 255, n >> 8, 0, 0) + new Array(n + 1).join('\x80');
    au.src = 'data:audio/wav;base64,' + btoa(b); var p = au.play(); if (p && p.then) p.then(function () { frei = 1; }).catch(function () { }); else frei = 1;
  }
  document.addEventListener('click', free, true);
  function mk() { if (au) return; au = new Audio(); au.addEventListener('error', function () { if (rn) again(); }); au.addEventListener('ended', function () { if (rn) again(); }); au.addEventListener('playing', function () { retry = 0; if (rn && !rn.ok) { rn.ok = 1; refresh(1); } }); }
  function again() { var my = rn; if (retry++ >= 4) return fail(my.n + ' ist gerade nicht erreichbar'); my.ok = 0; refresh(1); setTimeout(function () { if (rn !== my) return; au.src = my.url; var p = au.play(); if (p && p.catch) p.catch(function () { }); }, 1200 * retry); }
  function rplay(s) {
    if (rn && rn.url === s.url) return rstop();
    U().stopSnd(); if (HD.video) HD.video.pause(); if (sp.now && sp.now.on) A.spc('pause');
    mk();
    retry = 0; var my = rn = { n: s.n, url: s.url, f: s.f, rd: s.rd, c: s.c, t: '' }; HD.local('rl', { n: s.n, url: s.url, f: s.f, rd: s.rd, c: s.c }); HD.local('rh', [{ n: s.n, url: s.url, f: s.f, c: s.c }].concat((HD.local('rh') || []).filter(function (x) { return x.url !== s.url; })).slice(0, 8)); HD.local('mq', 'radio'); au.src = s.url; var p = au.play();
    if (p && p.catch) p.catch(function (e) { if (rn !== my || e.name === 'AbortError') return; if (e.name === 'NotAllowedError') { rn = null; HD.toast('Tippe einmal auf Abspielen, dann darf der Ton an'); refresh(1); } else if (!au.error) again(); });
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
    if (t !== null) { t = t.replace(/\s+/g, ' ').replace(/^[-–\s]+|[-–\s]+$/g, ''); if (t.toLowerCase() === my.n.toLowerCase()) t = ''; if (t !== my.t) { my.t = t.slice(0, 120); my.cov = ''; if (/ [-–] | \/ /.test(my.t)) { HD.local('songs', [{ t: my.t, s: my.n, at: Date.now() }].concat(HD.local('songs') || []).slice(0, 30)); cover(my); } refresh(); } }
  }
  /* Songcover: kostenlose Suche von Apple, ohne Konto */
  var covs = {};
  async function cover(my) {
    var t = my.t, q = t.replace(/\(.*?\)|\[.*?\]|feat\..*$/gi, ' ').replace(/[-–\/&]/g, ' ').replace(/\s+/g, ' ').trim(); if (HD.local('covOff')) return;
    if (covs[t] === undefined) try { var j = await (await fetch('https://itunes.apple.com/search?media=music&entity=song&limit=1&country=DE&term=' + encodeURIComponent(q))).json(), r = (j.results || [])[0]; covs[t] = r && /^https:\/\//.test(r.artworkUrl100 || '') ? r.artworkUrl100.replace(/\d+x\d+bb/, '400x400bb') : ''; } catch (e) { covs[t] = ''; }
    if (rn === my && my.t === t && covs[t]) { my.cov = covs[t]; refresh(); }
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
  A.rsuch = function () { U().open('Sender suchen', U().inp('r-q', 'Name, Musikrichtung oder Link von radio.de', '', 'placeholder="z. B. Radio Köln oder Jazz"') + btn('rq', 'Suchen') + '<div id="r-l"></div><p style="margin-top:14px">Offenes Verzeichnis Radio Browser mit über 50.000 Sendern.</p>', 'rsuch'); };
  document.addEventListener('keydown', function (e) { if (e.keyCode === 13 && e.target.id === 'r-q') { e.target.blur(); A.rq(); } });
  function own(u) { return stations().filter(function (x) { return x.url === u; })[0]; }
  A.radd = function (i) { var s = found[i]; if (!own(s.url)) HD.put('radio', HD.uid(), Object.assign({ o: Date.now() }, s)); if (!rn || rn.url !== s.url) rplay(s); U().close(); HD.toast(s.n + ' ist bei deinen Sendern'); };
  A.rplay = function (id) { var s = HD.get('radio', id); if (s) rplay(s); }; A.rdel = function (id) { HD.del('radio', id); };
  A.rdir = function (u) { var s = all().concat(HD.local('rh') || []).filter(function (x) { return x.url === u; })[0]; if (s) rplay(s); };
  A.rfav = function () { var s = rn || HD.local('rl'), o = s && own(s.url); if (!s) return; if (o) HD.del('radio', o.id); else HD.put('radio', HD.uid(), { o: Date.now(), n: s.n, url: s.url, f: s.f || '', c: s.c || '', rd: s.rd || '' }); HD.toast(o ? 'Aus deinen Sendern entfernt' : s.n + ' ist bei deinen Sendern'); refresh(1); };
  A.rcat = function (k) { rcat = k; U().draw(); }; A.redit = function () { red = !red; U().draw(); }; var red = false;
  A.rstop = rstop; A.rgo2 = function () { var l = HD.local('rl') || all()[0]; if (rn) rstop(); else rplay(l); };
  A.rend = function (m) { rEnd = +m ? Date.now() + m * 6e4 : 0; U().close(); refresh(1); };
  A.rschlaf = function () { U().open('Ausschalten nach', '<div class="chips">' + [0, 15, 30, 45, 60, 90, 120].map(function (m) { return '<button data-a="rend:' + m + '" class="' + (m ? '' : rEnd ? '' : 'on') + '">' + (m ? m + ' min' : 'Nie') + '</button>'; }).join('') + '</div>', 'rschlaf'); };
  A.rskip = function (d) { var l = stations(), c = rn || HD.local('rl'); if (l.length < 2) l = all().slice(0, 22); var i = l.map(function (s) { return s.url; }).indexOf(c && c.url), s = l[(i + +d + l.length) % l.length]; if (s && (!rn || rn.url !== s.url)) rplay(s); };
  /* Lieder: zuletzt gelaufen und gemerkt */
  A.smerk = function (i) { var x = i === '' ? rn && { t: rn.t, s: rn.n } : (HD.local('songs') || [])[+i]; if (!x || !x.t) return HD.toast('Gerade ist kein Titel bekannt'); var o = HD.all('songs').filter(function (y) { return y.t === x.t; })[0]; if (o) HD.del('songs', o.id); else HD.put('songs', HD.uid(), { t: x.t, s: x.s, at: Date.now() }); HD.toast(o ? 'Nicht mehr gemerkt' : 'Lied gemerkt'); if (U().cur() === 'songs') A.songs(); };
  A.sdel = function (id) { HD.del('songs', id); A.songs(); };
  A.songs = function () {
    var m = HD.all('songs').sort(function (a, b) { return b.at - a.at; }), h = HD.local('songs') || [], links = function (t) { var q = encodeURIComponent(t.replace(/ [-–\/] /g, ' ')); return '<a class="pill gh sm" href="https://open.spotify.com/search/' + q + '" target="_blank" rel="noopener">Spotify</a> <a class="pill gh sm" href="https://www.youtube.com/results?search_query=' + q + '" target="_blank" rel="noopener">YouTube</a>'; };
    U().open('Lieder', '<h3>Gemerkt</h3>' + (m.map(function (x) { return '<div class="sgn"><b>' + esc(x.t) + '</b><small>' + esc(x.s) + ', ' + HD.short(HD.day(new Date(x.at))) + '</small><div>' + links(x.t) + ' <button class="pill gh sm" data-a="sdel:' + x.id + '">Entfernen</button></div></div>'; }).join('') || '<p>Tippe beim Hören auf den Stern neben dem Titel, dann steht das Lied hier.</p>') + '<h3>Zuletzt im Radio</h3>' + (h.map(function (x, i) { var d = new Date(x.at), on = m.some(function (y) { return y.t === x.t; }); return '<div class="li"><span>' + esc(x.t) + '</span><small>' + HD.z(d.getHours()) + ':' + HD.z(d.getMinutes()) + '</small><button class="xb" data-a="smerk:' + i + '" aria-label="Merken" style="' + (on ? 'color:var(--ak)' : '') + '">' + ic('star', 20) + '</button></div>'; }).join('') || '<p>Noch keine Titel.</p>'), 'songs');
  };
  /* Für den Sprachassistenten: Sender nach Namen. Gibt den Namen zurück oder null */
  M.find = function (q) { var n = norm(q), l = stations().concat(all()), h = function (f) { return l.filter(f)[0]; }; if (!n) return null; return h(function (s) { return norm(s.n) === n; }) || (n.length > 2 ? h(function (s) { var a = norm(s.n); return a.indexOf(n) === 0 || (a.length > 2 && n.indexOf(a) === 0); }) || h(function (s) { var a = norm(s.n); return a.indexOf(n) > -1 || (a.length > 3 && n.indexOf(a) > -1); }) : null) || null; };
  M.play = async function (q) {
    var s = q ? M.find(q) : HD.local('rl') || all()[0]; if (!s) for (var i = 0; i < RS.length && !s; i++) try { var r = await fetch('https://' + RS[i] + '.api.radio-browser.info/json/stations/search?limit=8&hidebroken=true&is_https=true&order=clickcount&reverse=true&name=' + encodeURIComponent(q)), j = (await r.json()).filter(function (x) { return /^https:/.test(x.url_resolved) && /^(MP3|AAC|AAC\+)$/i.test(x.codec); })[0]; if (j) s = { n: String(j.name).trim().slice(0, 50), url: j.url_resolved, f: /^https:/.test(j.favicon) ? j.favicon : '' }; else break; } catch (e) { /* nächster Server */ }
    if (!s) return null; if (!rn || rn.url !== s.url) rplay(s); return s.n;
  };
  M.ok = function () { return !!(rn && rn.ok && au && !au.paused); };
  M.names = function () { return stations().concat(HD.local('rh') || [], all()).map(function (s) { return s.n; }).filter(function (n, i, a) { return n && a.indexOf(n) === i; }).slice(0, 40); };
  M.stop = function () { var w = cur(); if (rn) rstop(); if (w && w.q === 'spotify' && w.on) A.spc('pause'); return !!w; }; M.on = on; M.next = function (d) { if (rn || src() === 'radio') A.rskip(d); else A.spc(d > 0 ? 'next' : 'previous'); };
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
    if (!shown()) A.spsheet(); var e = $('#mu-dev'); if (!e) return; e.innerHTML = '<p>Suche Geräte …</p>';
    try { sp.dev = (await api('GET', '/me/player/devices')).devices.filter(function (d) { return d.id && !d.is_restricted; }); } catch (x) { sp.dev = null; if ($('#mu-dev')) $('#mu-dev').innerHTML = '<p>' + esc(x.message) + '</p>'; return; }
    if ($('#mu-dev')) $('#mu-dev').innerHTML = '<h3>Wo soll es spielen?</h3>' + (sp.dev.map(function (d, i) { return li('spon:' + i, esc(d.name), d.is_active ? 'Aktiv' : { Smartphone: 'Handy', Computer: 'Rechner', Speaker: 'Box', TV: 'Fernseher' }[d.type] || ''); }).join('') || '<p>Spotify sieht kein Gerät. Öffne die Spotify-App auf deinem Handy, dann tippe noch einmal auf „Gerät“.</p>');
  };
  A.spon = function (i) { if (rn) rstop(); HD.local('mq', 'spotify'); return cmd(function () { return api('PUT', '/me/player', { device_ids: [sp.dev[i].id], play: true }); }); };
  A.sppl = async function () {
    if (!shown()) A.spsheet(); var e = $('#mu-dev'); if (!e) return; e.innerHTML = '<p>Lade Playlists …</p>';
    try { sp.pl = (await api('GET', '/me/playlists?limit=30')).items.filter(Boolean); } catch (x) { if ($('#mu-dev')) $('#mu-dev').innerHTML = '<p>' + esc(x.message) + '</p>'; return; }
    if ($('#mu-dev')) $('#mu-dev').innerHTML = '<h3>Deine Playlists</h3>' + (sp.pl.map(function (p, i) { return li('spp:' + i, esc(p.name), 'Abspielen'); }).join('') || '<p>Noch keine Playlists.</p>');
  };
  A.spp = function (i) { if (rn) rstop(); return cmd(function () { return api('PUT', '/me/player/play', { context_uri: sp.pl[i].uri }); }); };
  A.spid = function () { var v = U().val('sp-id').trim(); if (!/^[0-9a-f]{32}$/i.test(v)) return HD.toast('Die Client-ID hat 32 Zeichen, nur Ziffern und a bis f'); HD.put('musik', 'sp', { key: v }); A.spsheet(); };
  A.splogin = async function () {
    if (!window.crypto || !crypto.subtle) return HD.toast('Das geht nur auf der fertigen Seite mit https');
    var v = b64(crypto.getRandomValues(new Uint8Array(48))), st = b64(crypto.getRandomValues(new Uint8Array(12))), ch = b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)));
    HD.local('spv', { v: v, s: st, at: Date.now() }); location.href = ACC + 'authorize?' + form({ client_id: cid(), response_type: 'code', redirect_uri: M.redirect(), scope: SC, state: st, code_challenge_method: 'S256', code_challenge: ch });
  };
  async function finish(code) { var v = HD.local('spv'); if (!v) throw new Error('Tippe zuerst auf „Mit Spotify anmelden“'); await token({ grant_type: 'authorization_code', code: code, redirect_uri: M.redirect(), code_verifier: v.v }); var t = HD.local('spt'); t.n = 1; HD.local('spt', t); shNext = 0; HD.local('spv', null); HD.local('mq', 'spotify'); sp.err = ''; sp.next = 0; await poll(1); }
  A.spcode = async function () { var c = U().val('sp-c').trim(); if (!c) return HD.toast('Füge zuerst den Code ein'); try { await finish(c); HD.toast('Spotify ist verbunden'); } catch (e) { HD.toast(e.message); } A.spsheet(); };
  A.spcopy = function (id) { var t = $('#' + id); t.focus(); t.setSelectionRange(0, 9999); try { document.execCommand('copy'); HD.toast('Kopiert'); } catch (e) { HD.toast('Markieren und kopieren'); } };
  A.spout = async function () {
    var t = HD.local('spt') || {}; if (t.g) try { await HD.link.spotify({ weg: 1 }); } catch (e) { return HD.toast('Trennen hat nicht geklappt: ' + e.message); }
    HD.local('spt', null); shNext = Date.now() + 60000; sp.now = null; sp.err = ''; A.spsheet(); U().draw(); };
  A.spreset = function () { HD.local('spt', null); HD.local('spv', null); HD.del('musik', 'sp'); A.spsheet(); };
  /* Rückkehr von Spotify */
  M.back = function () {
    var q = {}; location.search.slice(1).split('&').forEach(function (p) { var i = p.indexOf('='); if (i > 0) q[p.slice(0, i)] = decodeURIComponent(p.slice(i + 1).replace(/\+/g, ' ')); });
    if (!q.state || (!q.code && !q.error)) return; history.replaceState(null, '', location.pathname); var v = HD.local('spv');
    if (q.error) { HD.local('mq', 'spotify'); A.spsheet(); return HD.toast('Anmeldung abgebrochen'); }
    if (v && v.s === q.state) return finish(q.code).then(function () { HD.toast('Spotify ist verbunden'); A.spsheet(); }, function (e) { HD.toast(e.message); A.spsheet(); });
    if (v) return HD.toast('Diese Anmeldung passt nicht zu diesem Gerät. Bitte starte sie noch einmal.');
    U().open('Fast fertig', '<p>Spotify hat dich hier im Browser angemeldet, deine Zentrale läuft aber als eigene App. Kopiere den Code, öffne die Zentrale und füge ihn unter Musik, Spotify ein. Er gilt nur wenige Minuten.</p><label>Dein Code<input id="sp-cc" readonly value="' + esc(q.code) + '"></label>' + btn('spcopy:sp-cc', 'Code kopieren'), 'spcode');
  };

  /* ================= Anzeige ================= */
  function cur() {                                                   /* was gerade läuft, egal aus welcher Quelle */
    if (rn) return { q: 'radio', on: true, t: rn.t || rn.n, a: rn.t ? rn.n : 'Radio', img: rn.cov || rn.f, st: rn };
    if (on() && sp.now && sp.now.t && (sp.now.on || src() === 'spotify')) return { q: 'spotify', on: sp.now.on, t: sp.now.t, a: sp.now.a, img: sp.now.img };
    return null;
  }
  M.cur = cur;
  function bar(c) { return '<button class="mt" data-a="mopen:' + c.q + '" aria-label="Musik öffnen">' + (c.st && !c.img ? tile(c.st, 'mini') : '<span class="cov">' + ic('play', 20)) + (c.st && !c.img ? '' : (/^https:\/\//.test(c.img || '') ? '<img src="' + esc(c.img) + '" alt="" onerror="this.remove()">' : '') + '</span>') + '<span class="mx"><b>' + esc(c.t) + '</b><small>' + esc(c.a) + '</small></span></button>' + side(c, 'prev') + '<button class="mc" data-a="' + (c.q === 'radio' ? 'rstop' : 'spt') + '" aria-label="' + (c.on ? 'Pause' : 'Weiter') + '">' + ic(c.on ? 'pause' : 'play', 24) + '</button>' + side(c, 'next'); }
  function side(c, k) { var n = k === 'next', r = c.q === 'radio'; return r && stations().length < 2 ? '' : '<button class="mc" data-a="' + (r ? 'rskip:' + (n ? 1 : -1) : 'spc:' + (n ? 'next' : 'previous')) + '" aria-label="' + (n ? 'Nächster ' : 'Vorheriger ') + (r ? 'Sender' : 'Song') + '">' + ic(k, 24) + '</button>'; }
  M.bar = function () { var c = cur(); return c ? '<div class="mbar" id="mbar">' + bar(c) + '</div>' : ''; };
  M.line = function () { var c = cur(); return c && c.on ? '♪ ' + c.t + (c.a && c.a !== 'Radio' ? ' · ' + c.a : '') : ''; };
  M.text = function () { var c = cur(); return c && c.on ? c.t : on() ? 'Radio und Spotify' : 'Radio, Spotify verbinden'; };
  function refresh(all) {
    var c = cur(), e = $('#mbar'); if (shown()) { if (all) A.spsheet(); else if ($('#mu-now')) $('#mu-now').innerHTML = now(); } else if (!U().cur()) { if (e && c && !all && U().tab() !== 'musik') e.innerHTML = bar(c); else U().draw(); }
    if ('mediaSession' in navigator && window.MediaMetadata && rn) try { navigator.mediaSession.metadata = new MediaMetadata({ title: rn.t || rn.n, artist: rn.n, artwork: rn.cov ? [{ src: rn.cov, sizes: '400x400' }] : [] }); navigator.mediaSession.setActionHandler('nexttrack', function () { A.rskip(1); }); navigator.mediaSession.setActionHandler('previoustrack', function () { A.rskip(-1); }); } catch (x) { /* nur Zusatz */ }
  }
  function big(img, t, a, keys) { return '<div class="mnow">' + pic(img, 1) + '<div class="mx"><b>' + esc(t) + '</b><small>' + esc(a) + '</small></div></div><div class="mkeys">' + keys.map(function (k) { return '<button data-a="' + k[0] + '" class="' + (k[3] || '') + '" aria-label="' + k[2] + '">' + ic(k[1], k[3] ? 32 : 26) + '</button>'; }).join('') + '</div>'; }
  function now() {
    var n = sp.now; if (sp.err) return '<p>' + esc(sp.err) + '</p>' + (n ? '' : btn('spdev', 'Erneut versuchen'));
    if (!n || !n.t) return big('', 'Gerade läuft nichts', 'Starte Spotify auf dem Handy oder wähle ein Gerät', [['spdev', 'play', 'Gerät wählen', 'big']]);
    return big(n.img, n.t, n.a, [['spc:previous', 'prev', 'Zurück'], ['spt', n.on ? 'pause' : 'play', n.on ? 'Pause' : 'Weiter', 'big'], ['spc:next', 'next', 'Nächster Song']]) + (n.d ? '<div class="mprog"><i id="mu-p"></i></div><div class="mtime"><span id="mu-t"></span><span>' + min(n.d) + '</span></div>' : '') + (n.dev ? '<p style="text-align:center">Läuft auf ' + esc(n.dev.name) + '</p>' : '');
  }
  function radioNow() {
    var l = rn || HD.local('rl') || all()[0], o = own(l.url), m = rn && rn.t && HD.all('songs').some(function (x) { return x.t === rn.t; });
    return '<section class="glass card rnow' + (rn ? ' on' : '') + '"><div class="rn1">' + (rn && rn.cov ? '<span class="st-t big"><img src="' + esc(rn.cov) + '" alt=""></span>' : tile(l, 'big')) + '<div class="mx"><small>' + (rn ? (rn.ok ? '<span class="eq"><i></i><i></i><i></i></span>Live' : 'Verbinde …') : 'Zuletzt gehört') + '</small><b>' + esc(rn && rn.t ? rn.t : l.n) + '</b><small>' + (rn && rn.t ? esc(l.n) : '') + '</small></div></div>' +
      '<div class="mkeys"><button data-a="rfav" class="' + (o ? 'ak' : '') + '" aria-label="' + (o ? 'Aus meinen Sendern entfernen' : 'Zu meinen Sendern') + '">' + ic('heart', 24) + '</button><button data-a="rskip:-1" aria-label="Vorheriger Sender">' + ic('prev', 26) + '</button><button data-a="rgo2" class="big" aria-label="' + (rn ? 'Stoppen' : 'Abspielen') + '">' + ic(rn ? 'pause' : 'play', 32) + '</button><button data-a="rskip:1" aria-label="Nächster Sender">' + ic('next', 26) + '</button><button data-a="smerk" class="' + (m ? 'ak' : '') + '" aria-label="Lied merken">' + ic('star', 24) + '</button></div>' +
      '<div class="chips"><button data-a="rschlaf">' + (rEnd ? 'Aus um ' + HD.z(new Date(rEnd).getHours()) + ':' + HD.z(new Date(rEnd).getMinutes()) : 'Schlummern') + '</button><button data-a="songs">Lieder</button>' + (l.rd ? '<button data-a="rdopen">radio.de</button>' : '') + '</div></section>';
  }
  A.rdopen = function () { var l = rn || HD.local('rl'); if (l && l.rd) window.open('https://www.radio.de/s/' + l.rd, '_blank', 'noopener'); };
  function grid(l, a) { return '<div class="st-g">' + l.map(function (s) { var on = rn && rn.url === s.url; return '<div class="' + (on ? 'on' : '') + '"><button data-a="' + (a === 'own' ? 'rplay:' + s.id : 'rdir:' + esc(s.url)) + '" aria-label="' + esc(s.n) + ' abspielen">' + tile(s) + (on ? '<span class="eq"><i></i><i></i><i></i></span>' : '') + '</button>' + (a === 'own' && red ? '<button class="ck d" data-a="rdel:' + s.id + '" aria-label="' + esc(s.n) + ' entfernen">' + ic('x', 15) + '</button>' : '') + '</div>'; }).join('') + '</div>'; }
  function radioHtml() {
    var l = stations(), h = (HD.local('rh') || []).slice(1, 7), k = rcat || (l.length ? '' : 'Hits');
    return '<div class="cols mcol"><div>' + radioNow() + '</div><div>' + (l.length ? '<div class="row"><h2 class="sp gh2">Meine Sender</h2><button class="pill gh sm" data-a="redit">' + (red ? 'Fertig' : 'Bearbeiten') + '</button></div>' + grid(l, 'own') : '') +
      '<div class="row"><h2 class="sp gh2">Sender entdecken</h2><button class="pill gh sm" data-a="rsuch">' + ic('search', 17) + '&nbsp;Suchen</button></div><div class="chips seg">' + Object.keys(DIR).map(function (x) { return '<button data-a="rcat:' + (k === x && l.length ? '' : x) + '" class="' + (k === x ? 'on' : '') + '">' + x + '</button>'; }).join('') + '</div>' + (k ? grid(DIR[k].map(function (x) { return { n: x[0], url: x[1], c: x[2] }; })) : '') +
      (h.length && !k ? '<h2 class="gh2">Zuletzt gehört</h2>' + grid(h) : '') + '</div></div>';
  }
  function spHtml() {
    var hin = on() ? '' : HD.link.who() ? '' : '<p>Schon auf einem anderen Gerät mit Spotify verbunden? Dann melde dich hier nur bei Down an, Spotify kommt von selbst dazu.</p>' + btn('set:down', 'Bei Down anmelden') + '<h3>Oder hier neu verbinden</h3>';
    if (!cid() && !on()) return hin + '<p>Du brauchst Spotify Premium und einmalig eine kostenlose eigene App-Kennung von Spotify. Das dauert etwa fünf Minuten.</p><p>1. Öffne das Spotify Dashboard und tippe auf „Create app“. Name und Beschreibung sind frei wählbar.</p><p>2. Trage bei „Redirect URIs“ genau diese Adresse ein und wähle „Web API“:</p><label>Adresse<input id="sp-u" readonly value="' + esc(M.redirect()) + '"></label><div class="btns" style="margin-bottom:14px">' + btn('spcopy:sp-u', 'Adresse kopieren', 'gh') + ext('https://developer.spotify.com/dashboard', 'Dashboard öffnen') + '</div><p>3. Kopiere danach die „Client ID“ hierher.</p>' + U().inp('sp-id', 'Client ID', '', 'autocomplete="off" autocapitalize="off"') + btn('spid', 'Weiter');
    if (!on()) return hin + (sp.err ? '<p>' + esc(sp.err) + '</p>' : '') + '<p>Melde dich jetzt an. Die Zentrale darf sehen, was läuft, deine Playlists lesen und die Wiedergabe steuern.</p>' + btn('splogin', 'Mit Spotify anmelden') + (HD.local('spv') ? '<h3>Code bekommen?</h3><p>Wenn Spotify im Browser statt in der App landet, füge den Code von dort hier ein.</p>' + U().inp('sp-c', 'Code', '', 'autocomplete="off" autocapitalize="off"') + btn('spcode', 'Verbinden', 'gh') : '') + '<div style="margin-top:20px">' + btn('spreset', 'Andere Client ID', 'gh') + '</div>';
    return '<div class="chips" style="margin:6px 0 12px"><button data-a="spdev">Gerät</button><button data-a="sppl">Playlists</button></div>' + (sp.now && sp.now.dev && sp.now.dev.supports_volume !== false && sp.now.dev.volume_percent !== null && sp.now.dev.volume_percent !== undefined ? '<label>Lautstärke<input type="range" id="sp-v" min="0" max="100" value="' + sp.now.dev.volume_percent + '"></label>' : '') + '<div id="mu-dev"></div><div class="btns">' + ext((sp.now && sp.now.url) || 'https://open.spotify.com', 'In Spotify öffnen') + btn('spout', (HD.local('spt') || {}).g ? 'Überall trennen' : 'Trennen', 'gh') + '</div>' + ((HD.local('spt') || {}).g ? '<p style="margin-top:14px">Gilt für alle Geräte, auf denen du bei Down angemeldet bist.</p>' : '');
  }
  A.mopen = function (q) { HD.local('mq', q); A.musik(); };
  A.mq = function (q) { HD.local('mq', q); U().draw(); if (q === 'spotify') { if (!on()) { shNext = 0; look(); } sp.next = 0; poll(); } };
  A.musik = function () { if (U().cur()) U().close(); U().go('musik'); };
  A.spsheet = function () { var old = shown() ? $('.sh').scrollTop : 0; HD.local('mq', 'spotify'); U().open('Spotify', (on() ? '<div id="mu-now">' + now() + '</div>' : '') + spHtml(), 'musik'); if (old) $('.sh').scrollTop = old; prog(); };
  M.page = function () {
    var s = src(); return '<div class="head"><h1>Musik</h1><div class="seg2 inl">' + [['radio', 'Radio'], ['spotify', 'Spotify']].map(function (x) { return '<button data-a="mq:' + x[0] + '" class="' + (s === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div></div>' + (s === 'radio' ? radioHtml() :
      '<div class="cols mcol"><div><section class="glass card">' + (on() ? now() + '<div class="btns2">' + btn('spdev', 'Gerät wählen', 'gh') + btn('sppl', 'Playlists', 'gh') + '</div>' : '<h2>Spotify verbinden</h2><p class="mut" style="margin-bottom:14px">Zeigt, was läuft, und steuert Handy, Box oder Rechner. Du brauchst Spotify Premium.</p>' + btn('spsheet', 'Einrichten')) + '</section></div><div><section class="glass card row"><span class="sp"><b>Naturklänge</b><span class="mut" style="display:block">Regen, Meer, Wind zum Einschlafen</span></span>' + btn('snd', 'Öffnen', 'gh') + '</section></div></div>');
  };
  /* Schnellwahl für die Startseite */
  M.quick = function () { var l = stations(); if (l.length < 4) l = l.concat(all().slice(0, 4 - l.length)); return '<section class="glass card"><div class="st-g mini">' + l.slice(0, 4).map(function (s) { return '<div class="' + (rn && rn.url === s.url ? 'on' : '') + '"><button data-a="' + (s.id ? 'rplay:' + s.id : 'rdir:' + esc(s.url)) + '" aria-label="' + esc(s.n) + '">' + tile(s) + '</button></div>'; }).join('') + '</div></section>'; };
  function prog() { var n = sp.now, e = $('#mu-p'); if (!e || !n || !n.d) return; var p = Math.min(n.d, n.p + (n.on ? Date.now() - n.at : 0)); e.style.width = p / n.d * 100 + '%'; $('#mu-t').textContent = min(p); if (n.on && p >= n.d && sp.next - Date.now() < 30000) sp.next = 0; }
  document.addEventListener('change', function (e) { if (e.target.id === 'sp-v') cmd(function () { return api('PUT', '/me/player/volume?volume_percent=' + +e.target.value); }); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { if (sp.next - Date.now() < 31000) sp.next = 0; tAt = 0; } });
  M.tick = function () { if (rEnd && Date.now() > rEnd) rstop(); title(); look(); poll(); prog(); };
})();
