// Server-Funktion „zentrale“ für Supabase Edge Functions: Yazio und Apple-Kalender live für die Home-Zentrale.
// Zugangsdaten stehen nur in den Secrets der Funktion, nie hier im Code:
//   ZENTRALE_MAIL    deine Down-E-Mail (nur dieses Konto darf die Funktion benutzen)
//   YAZIO_MAIL, YAZIO_PASSWORT
//   APPLE_ID, APPLE_APP_PASSWORT  (app-spezifisches Passwort von account.apple.com, nicht dein Apple-Passwort)
//   Spotify und Twitch brauchen kein Secret, aber einmalig die Tabelle aus zentrale.sql.
//   GOOGLE_ID, GOOGLE_SECRET  (OAuth-Client „Fernseher und Geräte mit begrenzter Eingabe“, nur für YouTube)
// Yazio ist inoffiziell und kann jederzeit ausfallen. Formate nach juriadams/yazio und fliptheweb/yazio-mcp (MIT).
// @ts-nocheck
const env = (k) => (Deno.env.get(k) || '').trim();
class Fehler extends Error { constructor(m, code) { super(m); this.code = code; } }
const pad = (n) => String(n).padStart(2, '0');

/* ================= Yazio ================= */
const YZ = 'https://yzapi.yazio.com/v15';
const YC = ['1_4hiybetvfksgw40o0sog4s884kwc840wwso8go4k8c04goo4c', '6rok2m65xuskgkgogw40wkkk8sw0osg84s8cggsc4woos4s8o'];
const ZEITEN = ['breakfast', 'lunch', 'dinner', 'snack'];
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/, TAG = /^\d{4}-\d\d-\d\d$/;
let yt = null, yLogin = null, ySperre = 0;
const produkte = new Map(), rezepte = new Map();

async function yLogon(neu) {
  if (!neu && yt && yt.exp > Date.now() + 60000) return yt.a;
  if (yLogin) return yLogin;
  if (Date.now() < ySperre) throw new Fehler('Yazio-Anmeldung abgelehnt. Prüfe YAZIO_MAIL und YAZIO_PASSWORT.', 'yazio-login');
  yLogin = (async () => {
    const ruf = (b) => fetch(YZ + '/oauth/token', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ client_id: YC[0], client_secret: YC[1], ...b }) });
    let r = yt && yt.r ? await ruf({ grant_type: 'refresh_token', refresh_token: yt.r }) : null;
    if (!r || !r.ok) r = await ruf({ grant_type: 'password', username: env('YAZIO_MAIL'), password: Deno.env.get('YAZIO_PASSWORT') });
    if (r.status === 400 || r.status === 401) { yt = null; ySperre = Date.now() + 300000; throw new Fehler('Yazio-Anmeldung abgelehnt. Prüfe YAZIO_MAIL und YAZIO_PASSWORT.', 'yazio-login'); }
    if (!r.ok) throw new Fehler('Yazio antwortet mit Fehler ' + r.status);
    const j = await r.json(); yt = { a: j.access_token, r: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000 }; return yt.a;
  })();
  try { return await yLogin; } finally { yLogin = null; }
}
async function yz(art, pfad, body, zweit) {
  const a = await yLogon(zweit); let r;
  try { r = await fetch(YZ + pfad, { method: art, headers: { Authorization: 'Bearer ' + a, Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined }); }
  catch { throw new Fehler('Yazio nicht erreichbar'); }
  if (r.status === 401 && !zweit) return yz(art, pfad, body, true);
  const t = await r.text();
  if (!r.ok) throw new Fehler('Yazio antwortet mit Fehler ' + r.status);
  return t.trim() ? JSON.parse(t) : null;
}
const zahl = (x, lo, hi, n) => { if (typeof x !== 'number' || !(x >= lo && x <= hi)) throw new Fehler(n + ' ungültig', 'auftrag'); return x; };
async function yAuftrag(a) {
  if (!UUID.test(a.id) || !TAG.test(a.datum)) throw new Fehler('Auftrag unvollständig', 'auftrag');
  const wann = a.datum + ' ' + (/^\d\d:\d\d:\d\d$/.test(a.zeit) ? a.zeit : '12:00:00');
  if (a.art === 'wasser') {                       // Yazio erwartet die Tagessumme
    const ist = (await yz('GET', '/user/water-intake?date=' + a.datum))?.water_intake || 0, ml = zahl(a.ml, -3000, 3000, 'Menge');
    if (typeof a.vorher === 'number' && ist === Math.max(0, a.vorher + ml)) return;   // kam beim letzten Versuch schon an
    await yz('POST', '/user/water-intake', [{ date: wann, water_intake: Math.max(0, ist + ml) }]);
  } else if (a.art === 'gewicht') {
    await yz('POST', '/user/bodyvalues', { weight: [{ id: a.id, date: wann, value: zahl(a.kg, 25, 350, 'Gewicht') }] });
  } else if (a.art === 'ziel') {                  // Tagesziel ab diesem Datum, alles andere (Wasser, Schritte, Zielgewicht) bleibt
    await yz('PATCH', '/user/goals', { goals: { 'energy.energy': zahl(a.kcal, 1300, 7000, 'Kalorienziel'), 'nutrient.protein': zahl(a.p, 0, 600, 'Protein'), 'nutrient.carb': zahl(a.c, 0, 1200, 'Kohlenhydrate'), 'nutrient.fat': zahl(a.f, 0, 400, 'Fett') }, date: a.datum });
  } else if (a.art === 'essen') {
    if (![0, 1, 2, 3].includes(a.mahlzeit)) throw new Fehler('Mahlzeit fehlt', 'auftrag');
    const da = (await yz('GET', '/user/consumed-items?date=' + a.datum)) || {};
    if ([...(da.products || []), ...(da.simple_products || [])].some((x) => x.id === a.id)) return;
    const b = { id: a.id, date: wann, daytime: ZEITEN[a.mahlzeit] };
    if (a.pid) await yz('POST', '/user/consumed-items', { products: [{ ...b, product_id: String(a.pid), amount: zahl(a.g, 0.1, 10000, 'Menge'), serving: null, serving_quantity: null }] });
    else await yz('POST', '/user/consumed-items', { simple_products: [{ ...b, name: String(a.n || 'Eintrag').slice(0, 100), nutrients: { 'energy.energy': zahl(a.k, 0, 15000, 'Kalorien'), 'nutrient.protein': zahl(a.p || 0, 0, 2000, 'Protein'), 'nutrient.carb': zahl(a.c || 0, 0, 3000, 'Kohlenhydrate'), 'nutrient.fat': zahl(a.f || 0, 0, 2000, 'Fett') } }] });
  } else throw new Fehler('Unbekannter Auftrag', 'auftrag');
}
const NW = { k: 'energy.energy', p: 'nutrient.protein', c: 'nutrient.carb', f: 'nutrient.fat', bal: 'nutrient.dietaryfiber', zu: 'nutrient.sugar', sa: 'nutrient.salt', gf: 'nutrient.saturated' };
const werte = (n, x = 1) => { const o = {}; for (const k in NW) { const v = n?.[NW[k]]; if (v != null || 'kpcf'.includes(k)) o[k] = Math.round((v || 0) * x * 100) / 100; } return o; };
async function produkt(id) {
  if (!produkte.has(id)) { const p = (await yz('GET', '/products/' + encodeURIComponent(id))) || {}; produkte.set(id, { ...werte(p.nutrients, 100), n: p.name || 'Produkt', b: p.producer || '' }); }
  return produkte.get(id);
}
async function rezept(id) { if (!rezepte.has(id)) { const p = (await yz('GET', '/recipes/' + encodeURIComponent(id))) || {}; rezepte.set(id, { ...werte(p.nutrients), n: p.name || 'Rezept' }); } return rezepte.get(id); }
const mal = (o, x) => { const r = {}; for (const k in NW) if (o[k] != null) r[k] = Math.round(o[k] * x * 100) / 100; return r; };
async function yTag(d, genau) {
  const [q, e] = await Promise.all([yz('GET', '/user/widgets/daily-summary?date=' + d), genau ? yz('GET', '/user/consumed-items?date=' + d) : null]);
  const t = { wasser: Math.round(q?.water_intake || 0), schritte: Math.round(q?.steps || 0), sport: Math.round(q?.activity_energy || 0) };
  const z = q?.goals || {}; t.ziel = { kcal: Math.round(z['energy.energy'] || 0), p: Math.round(z['nutrient.protein'] || 0), c: Math.round(z['nutrient.carb'] || 0), f: Math.round(z['nutrient.fat'] || 0), wasser: Math.round(z.water || 0), plus: q?.consume_activity_energy === false ? 0 : t.sport };   // kcal enthält die angerechnete Bewegung (plus)
  if (!e) return [t, []];
  const ids = (e.products || []).map((x) => x.product_id), m = (x) => Math.max(0, ZEITEN.indexOf(x.daytime));
  t.essen = [
    ...(await Promise.all((e.products || []).map(async (x) => { const p = await produkt(x.product_id); return { ...mal(p, (x.amount || 0) / 100), m: m(x), n: p.n, g: Math.round((x.amount || 0) * 10) / 10, id: x.id }; }))),
    ...(e.simple_products || []).map((x) => ({ ...werte(x.nutrients), m: m(x), n: x.name || 'Eintrag', g: 0, id: x.id })),
    ...(await Promise.all((e.recipe_portions || []).map(async (x) => { const p = await rezept(x.recipe_id); return { ...mal(p, x.portion_count || 1), m: m(x), n: p.n, g: 0, id: x.id }; }))),
  ];
  const sum = (k) => t.essen.some((x) => x[k] != null) ? Math.round(t.essen.reduce((s, x) => s + (x[k] || 0), 0) * 10) / 10 : null;
  t.mehr = { bal: sum('bal'), zu: sum('zu'), sa: sum('sa'), gf: sum('gf') };
  return [t, ids];
}
async function yazio(b) {
  if (!env('YAZIO_MAIL') || !env('YAZIO_PASSWORT')) throw new Fehler('Yazio-Zugang fehlt in den Secrets', 'yazio-fehlt');
  if (!TAG.test(b.heute)) throw new Fehler('Datum fehlt');
  const tag = (n) => { const d = new Date(b.heute + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };
  const erledigt = {};
  for (const a of (b.auftraege || []).slice(0, 30)) { try { await yAuftrag(a); erledigt[a.id] = 'ok'; } catch (e) { if (e.code !== 'auftrag') throw Object.assign(e, { erledigt }); erledigt[a.id] = e.message; } }
  const n = b.voll ? 14 : 2, tage = {}, folge = [];
  const [sum, gew, ...tg] = await Promise.all([yz('GET', `/user/consumed-items/nutrients-daily?start=${tag(n - 1)}&end=${b.heute}`), yz('GET', `/user/bodyvalues/weight?start=${tag(b.voll ? 90 : 7)}&end=${b.heute}`), ...Array.from({ length: n }, (_, i) => yTag(tag(i), i < 3))]);
  tg.forEach(([t, ids], i) => { const d = tag(i), s = (sum || []).find((x) => String(x.date).slice(0, 10) === d) || {}; tage[d] = { ...t, kcal: Math.round(s.energy || 0), p: Math.round(s.protein || 0), c: Math.round(s.carb || 0), f: Math.round(s.fat || 0) }; folge.push(...ids); });
  const gewicht = {}; (gew || []).sort((x, y) => (x.date < y.date ? -1 : 1)).forEach((x) => { if (x.value) gewicht[String(x.date).slice(0, 10)] = Math.round(x.value * 10) / 10; });
  const zuletzt = [...new Set(folge)]; let serie;   // Tage mit Einträgen, für die Yazio-Streak
  if (b.voll) for (const w of [400, 90]) { try { serie = ((await yz('GET', `/user/consumed-items/nutrients-daily?start=${tag(w)}&end=${b.heute}`)) || []).filter((x) => x.energy > 0).map((x) => String(x.date).slice(0, 10)); break; } catch { /* kürzerer Zeitraum */ } }
  return { tage, gewicht, zuletzt, produkte: Object.fromEntries(zuletzt.map((i) => [i, produkte.get(i)])), erledigt, serie };
}

/* ================= Apple-Kalender (CalDAV) ================= */
const NS = 'xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav" xmlns:s="http://calendarserver.org/ns/" xmlns:a="http://apple.com/ns/ical/"';
let kHeim = null, kListe = null;
// App-spezifisches Passwort: 16 Buchstaben. Leerzeichen, fehlende oder falsche Striche vom Kopieren werden ausgeglichen.
const aRoh = () => env('APPLE_APP_PASSWORT').replace(/[\s\-\u00ad\u200b-\u200d\u2010-\u2015\u2212\ufeff]/g, '').toLowerCase();
const aForm = () => /^[a-z]{16}$/.test(aRoh());
const aPass = () => aForm() ? aRoh().match(/.{4}/g).join('-') : env('APPLE_APP_PASSWORT');
const b64 = (t) => btoa(String.fromCharCode(...new TextEncoder().encode(t)));
const uml = { '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'", '&amp;': '&' };
const klar = (s) => /^\s*<!\[CDATA\[/.test(s) ? s.replace(/^\s*<!\[CDATA\[|\]\]>\s*$/g, '') : s.replace(/&#(x?)([0-9a-f]+);/gi, (_, x, n) => String.fromCodePoint(parseInt(n, x ? 16 : 10))).replace(/&(lt|gt|quot|apos|amp);/g, (m) => uml[m]);
const alle = (x, n) => [...x.matchAll(new RegExp(`<(?:[\\w-]+:)?${n}(?:\\s[^>]*?)?(?:/>|>([\\s\\S]*?)</(?:[\\w-]+:)?${n}>)`, 'g'))].map((m) => m[1] || '');
const eins = (x, n) => alle(x, n)[0];
async function dav(art, url, o = {}) {
  const u = new URL(url); if (u.protocol !== 'https:' || !/(^|\.)icloud\.com$/.test(u.hostname)) throw new Fehler('Unerwartete Kalender-Adresse');
  let r; try { r = await fetch(u, { method: art, redirect: 'manual', headers: { Authorization: 'Basic ' + b64(env('APPLE_ID') + ':' + aPass()), 'Content-Type': o.ics ? 'text/calendar; charset=utf-8' : 'application/xml; charset=utf-8', ...(o.tiefe != null ? { Depth: String(o.tiefe) } : {}), ...(o.kopf || {}) }, body: o.xml ? '<?xml version="1.0" encoding="utf-8"?>' + o.xml : o.ics }); } catch { throw new Fehler('Apple-Kalender nicht erreichbar'); }
  if ([301, 302, 307, 308].includes(r.status) && !o.zweit) { const z = r.headers.get('location'); await r.text(); return dav(art, new URL(z, u).href, { ...o, zweit: 1 }); }
  const text = await r.text(); if (r.status === 401) { kHeim = null; throw new Fehler(aForm() ? 'Apple lehnt APPLE_ID oder das app-spezifische Passwort ab.' : 'APPLE_APP_PASSWORT ist kein app-spezifisches Passwort (16 Buchstaben: xxxx-xxxx-xxxx-xxxx).', 'apple-login'); }
  return { status: r.status, ok: r.ok, text, etag: r.headers.get('etag'), url: u.href };
}
async function kalender() {
  if (!kHeim) {
    let r = await dav('PROPFIND', 'https://caldav.icloud.com/', { tiefe: 0, xml: `<d:propfind ${NS}><d:prop><d:current-user-principal/></d:prop></d:propfind>` });
    const p = eins(eins(r.text, 'current-user-principal') || '', 'href'); if (!p) throw new Fehler('Apple-Kalender antwortet unerwartet (' + r.status + ')');
    r = await dav('PROPFIND', new URL(klar(p).trim(), r.url).href, { tiefe: 0, xml: `<d:propfind ${NS}><d:prop><c:calendar-home-set/></d:prop></d:propfind>` });
    const h = eins(eins(r.text, 'calendar-home-set') || '', 'href'); if (!h) throw new Fehler('Kein Apple-Kalender gefunden'); kHeim = new URL(klar(h).trim(), r.url).href;
  }
  const r = await dav('PROPFIND', kHeim, { tiefe: 1, xml: `<d:propfind ${NS}><d:prop><d:displayname/><d:resourcetype/><c:supported-calendar-component-set/><s:getctag/><a:calendar-color/><d:current-user-privilege-set/></d:prop></d:propfind>` });
  if (!r.ok) throw new Fehler('Apple-Kalender antwortet mit Fehler ' + r.status);
  kListe = alle(r.text, 'response').map((x) => { const t = eins(x, 'resourcetype') || '', k = eins(x, 'supported-calendar-component-set') || '', rechte = eins(x, 'current-user-privilege-set'); return { cal: /<(?:[\w-]+:)?calendar[\s/>]/.test(t) && (!k || /name=["']VEVENT/.test(k)), url: new URL(klar(eins(x, 'href')).trim(), r.url).href, n: klar(eins(x, 'displayname') || 'Kalender'), tag: klar(eins(x, 'getctag') || ''), farbe: klar(eins(x, 'calendar-color') || '').trim().slice(0, 7), rw: rechte == null || /<(?:[\w-]+:)?(write|all|write-content|bind)[\s/>]/.test(rechte) }; }).filter((x) => x.cal);
  return kListe;
}

/* ---- Zeit: „Wand-Zeit“ als Minuten seit 1970, damit Wiederholungen über die Sommerzeit stimmen ---- */
const fmtr = new Map();
function versatz(ms, zone) { let f = fmtr.get(zone); if (!f) fmtr.set(zone, f = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' })); const p = {}; f.formatToParts(new Date(ms)).forEach((x) => p[x.type] = +x.value); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000; }
const zoneOk = (z) => { try { versatz(0, z); return true; } catch { return false; } };
const zuMs = (wand, zone) => { const u = wand * 60000; if (zone === 'UTC') return u; let t = u - versatz(u, zone); return u - versatz(t, zone); };
const zuWand = (ms, zone) => Math.floor((ms + (zone === 'UTC' ? 0 : versatz(ms, zone))) / 60000);
const teile = (wand) => { const s = new Date(wand * 60000).toISOString(); return [s.slice(0, 10), s.slice(11, 16)]; };
const ausTag = (d, z = '00:00') => Date.parse(d + 'T' + z + ':00Z') / 60000;

function icsLesen(txt) {                          // -> Liste der VEVENTs mit Feldern (ohne VALARM usw.)
  const out = []; let cur = null, tief = 0;
  for (const l of txt.replace(/\r?\n[ \t]/g, '').split(/\r?\n/)) {
    if (/^BEGIN:VEVENT/i.test(l)) { cur = { ex: [] }; tief = 0; continue; } if (!cur) continue;
    if (/^BEGIN:/i.test(l)) { tief++; continue; } if (/^END:VEVENT/i.test(l)) { out.push(cur); cur = null; continue; } if (/^END:/i.test(l)) { tief--; continue; } if (tief) continue;
    const m = l.match(/^([\w-]+)((?:;[\w-]+=(?:"[^"]*"|[^;:]*))*):(.*)$/); if (!m) continue; const k = m[1].toUpperCase();
    if (k === 'EXDATE') cur.ex.push(...m[3].split(',').map((v) => ({ p: m[2], v }))); else if (['UID', 'SUMMARY', 'DTSTART', 'DTEND', 'DURATION', 'RRULE', 'RECURRENCE-ID', 'LOCATION', 'DESCRIPTION', 'STATUS', 'ATTENDEE', 'ORGANIZER', 'RDATE'].includes(k)) cur[k] = { p: m[2], v: m[3] };
  }
  return out;
}
const wort = (f) => f ? f.v.replace(/\\n/gi, '\n').replace(/\\([,;\\])/g, '$1').trim() : '';
function icsZeit(f, zone) {
  const m = f && f.v.match(/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)\d\d(Z)?)?/); if (!m) return null; const d = `${m[1]}-${m[2]}-${m[3]}`;
  if (!m[4]) return { ganz: true, w: ausTag(d), z: 'UTC' }; let z = m[6] ? 'UTC' : ((f.p.match(/TZID="?([^";:]+)/i) || [])[1] || zone); if (!zoneOk(z)) z = zone;
  return { ganz: false, w: ausTag(d, m[4] + ':' + m[5]), z };
}
const dauer = (v) => { const m = (v || '').match(/^(-)?P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:\d+S)?)?$/); return m ? (m[1] ? -1 : 1) * ((+m[2] || 0) * 10080 + (+m[3] || 0) * 1440 + (+m[4] || 0) * 60 + (+m[5] || 0)) : 0; };
const WT = { MO: 0, TU: 1, WE: 2, TH: 3, FR: 4, SA: 5, SU: 6 }, wtag = (t) => (((t + 3) % 7) + 7) % 7;   // 1.1.1970 war Donnerstag
/** Starts (Wand-Minuten) einer Serie zwischen von und bis */
function serie(s, regel, von, bis, bisUtc) {
  const r = {}; regel.toUpperCase().split(';').forEach((x) => { const [a, b] = x.split('='); r[a] = b; });
  const t0 = Math.floor(s.w / 1440), uhr = s.w - t0 * 1440, iv = Math.max(1, +r.INTERVAL || 1), max = +r.COUNT || 0, out = [], D0 = new Date(t0 * 864e5), y0 = D0.getUTCFullYear(), m0 = D0.getUTCMonth(), d0 = D0.getUTCDate();
  const by = r.BYDAY ? r.BYDAY.split(',').map((x) => { const m = x.match(/^([+-]?\d+)?(\w\w)$/); return m && [+m[1] || 0, WT[m[2]]]; }).filter(Boolean) : null, md = r.BYMONTHDAY ? r.BYMONTHDAY.split(',').map(Number) : null, mo = r.BYMONTH ? r.BYMONTH.split(',').map(Number) : null, sp = r.BYSETPOS ? r.BYSETPOS.split(',').map(Number) : null;
  const wk0 = t0 - (wtag(t0) - (r.WKST === 'SU' ? 6 : 0) + 7) % 7, mon = new Map();
  const monat = (y, m) => {                       // passende Tage eines Monats
    const k = y * 12 + m; if (mon.has(k)) return mon.get(k); const a = Date.UTC(y, m, 1) / 864e5, n = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); let l = [];
    for (let i = 1; i <= n; i++) { const w = wtag(a + i - 1); const okD = !md || md.some((x) => x === i || x < 0 && n + 1 + x === i), okW = !by || by.some(([o, t]) => t === w && (!o || (o > 0 ? Math.ceil(i / 7) === o : Math.ceil((n - i + 1) / 7) === -o))); if (md || by ? okD && okW : i === d0) l.push(i); }
    if (sp) l = l.filter((_, i) => sp.includes(i + 1) || sp.includes(i - l.length)); mon.set(k, l); return l;
  };
  let zahl = 0; const start = max ? t0 : Math.max(t0, Math.floor(von / 1440) - 1);
  for (let t = start; t <= Math.floor(bis / 1440); t++) {
    const w = t * 1440 + uhr, d = new Date(t * 864e5), y = d.getUTCFullYear(), m = d.getUTCMonth(), i = d.getUTCDate(); let ok = false;
    if (r.FREQ === 'DAILY') ok = (t - t0) % iv === 0 && (!by || by.some((x) => x[1] === wtag(t))) && (!mo || mo.includes(m + 1));
    else if (r.FREQ === 'WEEKLY') ok = Math.floor((t - wk0) / 7) % iv === 0 && (by ? by.some((x) => x[1] === wtag(t)) : wtag(t) === wtag(t0)) && (!mo || mo.includes(m + 1));
    else if (r.FREQ === 'MONTHLY') ok = ((y - y0) * 12 + m - m0) % iv === 0 && (!mo || mo.includes(m + 1)) && monat(y, m).includes(i);
    else if (r.FREQ === 'YEARLY') ok = (y - y0) % iv === 0 && (mo ? mo.includes(m + 1) : m === m0) && monat(y, m).includes(i);
    else ok = t === t0;
    if (t === t0) ok = true; if (!ok) continue; if (bisUtc != null && w > bisUtc) break; if (max && ++zahl > max) break; if (w >= von) out.push(w);
  }
  return out;
}
function termine(ics, href, etag, kal, zone, von, bis) {
  const l = icsLesen(ics), out = [], haupt = l.filter((e) => !e['RECURRENCE-ID']), aus = l.filter((e) => e['RECURRENCE-ID']), ersetzt = new Set(aus.map((e) => { const z = icsZeit(e['RECURRENCE-ID'], zone); return z && zuMs(z.w, z.z); }));
  const rein = (e, s, w, reihe) => {
    if (/CANCELLED/i.test(e.STATUS?.v || '')) return; const en = icsZeit(e.DTEND, zone); let len = en ? Math.round((zuMs(en.w, en.z) - zuMs(s.w, s.z)) / 60000) : e.DURATION ? dauer(e.DURATION.v) : s.ganz ? 1440 : 0; if (len < 0) len = 0;
    const a = s.ganz ? w : zuWand(zuMs(w, s.z), zone), b = s.ganz ? a + Math.max(1440, len) - 1440 : zuWand(zuMs(w, s.z) + len * 60000, zone), [d, z] = teile(a), [ed, ez] = teile(b); if (b < von - 1440 || a > bis) return;
    out.push({ id: href + '|' + d + z, href, etag, kal, t: wort(e.SUMMARY) || 'Ohne Titel', ort: wort(e.LOCATION).slice(0, 200), notiz: wort(e.DESCRIPTION).slice(0, 500), d, z: s.ganz ? '' : z, ed: !s.ganz && ez === '00:00' && b > a ? teile(b - 1)[0] : ed, ez: s.ganz ? '' : ez, fest: reihe ? 'serie' : e.ATTENDEE || e.ORGANIZER ? 'gast' : '' });
  };
  haupt.forEach((e) => {
    const s = icsZeit(e.DTSTART, zone); if (!s) return; if (!e.RRULE) return rein(e, s, s.w, aus.length > 0);
    const u = (e.RRULE.v.match(/UNTIL=(\d{8}(?:T\d{6}Z?)?)/i) || [])[1], un = u ? icsZeit({ p: '', v: u }, s.z) : null, ub = un ? (un.ganz ? un.w + 1439 : /Z$/.test(u) ? zuWand(un.w * 60000, s.z) : un.w) : null, ex = new Set(e.ex.map((x) => { const z = icsZeit(x, s.z); return z && zuMs(z.w, z.z); }));
    serie(s, e.RRULE.v, von - 20160, bis + 1440, ub).forEach((w) => { const ms = zuMs(w, s.z); if (!ex.has(ms) && !ersetzt.has(ms)) rein(e, s, w, true); });
  });
  aus.forEach((e) => { const s = icsZeit(e.DTSTART, zone); if (s) rein(e, s, s.w, true); });
  return out;
}
/* ---- Schreiben ---- */
const flucht = (s) => String(s).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
const falten = (l) => { const e = new TextEncoder(); let o = '', n = 0; for (const c of l) { const b = e.encode(c).length; if (n + b > 73) { o += '\r\n '; n = 1; } o += c; n += b; } return o; };
const roh = (d, z) => d.replace(/-/g, '') + (z ? 'T' + z.replace(':', '') + '00' : '');
const BERLIN = 'BEGIN:VTIMEZONE\r\nTZID:Europe/Berlin\r\nBEGIN:DAYLIGHT\r\nTZOFFSETFROM:+0100\r\nRRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU\r\nDTSTART:19810329T020000\r\nTZNAME:CEST\r\nTZOFFSETTO:+0200\r\nEND:DAYLIGHT\r\nBEGIN:STANDARD\r\nTZOFFSETFROM:+0200\r\nRRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU\r\nDTSTART:19961027T030000\r\nTZNAME:CET\r\nTZOFFSETTO:+0100\r\nEND:STANDARD\r\nEND:VTIMEZONE';
const REP = { d: 'FREQ=DAILY', w1: 'FREQ=WEEKLY', w2: 'FREQ=WEEKLY;INTERVAL=2', w3: 'FREQ=WEEKLY;INTERVAL=3', w4: 'FREQ=WEEKLY;INTERVAL=4', m: 'FREQ=MONTHLY', y: 'FREQ=YEARLY' };
function zeilen(a, zone) {
  if (!TAG.test(a.d) || !TAG.test(a.ed || a.d) || a.z && !/^\d\d:\d\d$/.test(a.z) || a.ez && !/^\d\d:\d\d$/.test(a.ez) || !String(a.t || '').trim()) throw new Fehler('Termin unvollständig', 'auftrag');
  const s = ausTag(a.d, a.z || '00:00'); let e = ausTag(a.ed || a.d, a.z ? a.ez || a.z : '00:00'); if (!a.z) e += 1440; else if (!a.ez && e <= s) e = s + 60; if (e < s) throw new Fehler('Das Ende liegt vor dem Beginn', 'auftrag');
  const f = (n, w) => { const [d, z] = teile(w); if (!a.z) return `${n};VALUE=DATE:${roh(d)}`; if (zone === 'Europe/Berlin') return `${n};TZID=Europe/Berlin:${roh(d, z)}`; const [ud, uz] = teile(zuMs(w, zone) / 60000); return `${n}:${roh(ud, uz)}Z`; };
  return ['SUMMARY:' + flucht(String(a.t).slice(0, 300)), f('DTSTART', s), f('DTEND', e), ...(a.ort ? ['LOCATION:' + flucht(String(a.ort).slice(0, 300))] : []), ...(a.notiz ? ['DESCRIPTION:' + flucht(String(a.notiz).slice(0, 2000))] : [])].map(falten);
}
async function kAuftrag(a, zone) {
  const jetzt = new Date().toISOString().replace(/[-:]|\.\d+/g, ''), mein = (u) => kListe.find((k) => String(u).startsWith(k.url));
  if (a.art === 'neu') {
    const k = kListe.find((x) => x.url === a.kal && x.rw); if (!k || !UUID.test(a.id)) throw new Fehler('Dieser Kalender lässt sich nicht beschreiben', 'auftrag');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Home-Zentrale//DE', ...(a.z && zone === 'Europe/Berlin' ? [BERLIN] : []), 'BEGIN:VEVENT', 'UID:' + a.id, 'DTSTAMP:' + jetzt, ...zeilen(a, zone), ...(REP[a.rep] ? ['RRULE:' + REP[a.rep]] : []), 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
    const r = await dav('PUT', k.url + a.id + '.ics', { ics, kopf: { 'If-None-Match': '*' } }); if (!r.ok && r.status !== 412) throw new Fehler('Apple hat den Termin abgelehnt (' + r.status + ')', r.status < 500 ? 'auftrag' : ''); return;
  }
  const k = mein(a.href); if (!k || !k.rw || !/\.ics$/i.test(new URL(a.href).pathname) || !new URL(a.href).href.startsWith(k.url)) throw new Fehler('Dieser Termin lässt sich nicht ändern', 'auftrag');
  const r = await dav('GET', a.href); if (r.status === 404 || r.status === 410) { if (a.art === 'weg') return; throw new Fehler('Der Termin wurde inzwischen gelöscht', 'auftrag'); } if (!r.ok) throw new Fehler('Apple antwortet mit Fehler ' + r.status);
  const l = icsLesen(r.text); if (l.length !== 1 || l[0].RRULE || l[0].RDATE) throw new Fehler('Serientermine änderst du im Apple-Kalender', 'auftrag'); if (l[0].ATTENDEE || l[0].ORGANIZER) throw new Fehler('Termine mit Gästen änderst du im Apple-Kalender', 'auftrag');
  if (a.etag && r.etag && a.etag.replace(/^W\//, '') !== r.etag.replace(/^W\//, '')) throw new Fehler('Der Termin wurde inzwischen woanders geändert', 'auftrag');
  let w;
  if (a.art === 'weg') w = await dav('DELETE', a.href, { kopf: r.etag ? { 'If-Match': r.etag } : {} });
  else if (a.art === 'aendern') {
    let drin = false, tief = 0, ics = [], raus = false; const neu = zeilen(a, zone);
    for (const x of r.text.replace(/\r?\n[ \t]/g, '').split(/\r?\n/)) {
      if (/^BEGIN:VEVENT/i.test(x)) { drin = true; tief = 0; ics.push(x, ...neu); continue; }
      if (drin && /^END:VEVENT/i.test(x)) drin = false; else if (drin && /^BEGIN:/i.test(x)) tief++; else if (drin && /^END:/i.test(x)) tief--;
      else if (drin && !tief && /^(SUMMARY|DTSTART|DTEND|DURATION|LOCATION|DESCRIPTION|DTSTAMP|LAST-MODIFIED|X-APPLE-STRUCTURED-LOCATION)[;:]/i.test(x)) { if (/^DTSTAMP/i.test(x)) ics.push('DTSTAMP:' + jetzt); continue; }
      ics.push(falten(x));
    }
    let t = ics.join('\r\n'); if (a.z && zone === 'Europe/Berlin' && !/TZID:Europe\/Berlin/.test(t)) t = t.replace('BEGIN:VEVENT', BERLIN + '\r\nBEGIN:VEVENT');
    w = await dav('PUT', a.href, { ics: t, kopf: r.etag ? { 'If-Match': r.etag } : {} });
  } else throw new Fehler('Unbekannter Auftrag', 'auftrag');
  if (!w.ok && !(a.art === 'weg' && w.status === 404)) throw new Fehler('Apple hat die Änderung abgelehnt (' + w.status + ')', w.status < 500 ? 'auftrag' : '');
}
async function kalenderLesen(b) {
  if (!env('APPLE_ID') || !env('APPLE_APP_PASSWORT')) throw new Fehler('Apple-Zugang fehlt in den Secrets', 'apple-fehlt');
  if (!TAG.test(b.von) || !TAG.test(b.bis)) throw new Fehler('Zeitraum fehlt'); const zone = zoneOk(b.zone) ? b.zone : 'Europe/Berlin', erledigt = {};
  let ks = await kalender();
  if ((b.auftraege || []).length) { for (const a of b.auftraege.slice(0, 30)) { try { await kAuftrag(a, zone); erledigt[a.id] = 'ok'; } catch (e) { if (e.code !== 'auftrag') throw Object.assign(e, { erledigt }); erledigt[a.id] = e.message; } } ks = await kalender(); }
  const von = ausTag(b.von), bis = ausTag(b.bis, '23:59'), tags = b.tags || {}, neu = {}, z = (w) => roh(...teile(w)) + 'Z';
  await Promise.all(ks.filter((k) => !k.tag || tags[k.url] !== k.tag).map(async (k) => {
    const r = await dav('REPORT', k.url, { tiefe: 1, xml: `<c:calendar-query ${NS}><d:prop><d:getetag/><c:calendar-data/></d:prop><c:filter><c:comp-filter name="VCALENDAR"><c:comp-filter name="VEVENT"><c:time-range start="${z(von - 1440)}" end="${z(bis + 1440)}"/></c:comp-filter></c:comp-filter></c:filter></c:calendar-query>` });
    if (!r.ok) throw new Fehler('Kalender „' + k.n + '“ nicht lesbar (' + r.status + ')');
    neu[k.url] = alle(r.text, 'response').flatMap((x) => { const d = eins(x, 'calendar-data'); if (!d) return []; try { return termine(klar(d), new URL(klar(eins(x, 'href')).trim(), k.url).href, klar(eins(x, 'getetag') || ''), k.url, zone, von, bis); } catch { return []; } });
  }));
  return { kalender: ks.map(({ url, n, farbe, rw, tag }) => ({ url, n, farbe, rw, tag })), termine: neu, erledigt };
}

/* ================= Songtitel aus einem Radiostream (ICY) ================= */
function radioUrl(s) {
  let u; try { u = new URL(String(s)); } catch { throw new Fehler('Senderadresse ungültig', 'titel'); }
  if (u.protocol !== 'https:' || u.username || !/^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(u.hostname) || /\.(local|internal|localhost|lan|home|corp|arpa)$/i.test(u.hostname)) throw new Fehler('Senderadresse nicht erlaubt', 'titel');
  return u;
}
async function titel(url) {
  let u = radioUrl(url), r; const stop = new AbortController(), uhr = setTimeout(() => stop.abort(), 8000);
  try {
    for (let i = 0; ; i++) {
      r = await fetch(u, { headers: { 'Icy-MetaData': '1', 'User-Agent': 'Zentrale' }, redirect: 'manual', signal: stop.signal });
      if (r.status < 300 || r.status > 399 || i > 4) break; const z = r.headers.get('location'); await r.body?.cancel(); u = radioUrl(new URL(z || '', u).href);
    }
    const n = +(r.headers.get('icy-metaint') || 0); if (!r.ok || !n || n > 200000 || !r.body) return '';
    const l = r.body.getReader(); let b = new Uint8Array(0), p = n;
    for (let v = 0; v < 4; v++) {
      while (b.length <= p || b.length < p + 1 + b[p] * 16) { const c = await l.read(); if (c.done) return ''; const x = new Uint8Array(b.length + c.value.length); x.set(b); x.set(c.value, b.length); b = x; }
      const w = b[p] * 16; if (w) { const d = b.subarray(p + 1, p + 1 + w); let t; try { t = new TextDecoder('utf-8', { fatal: true }).decode(d); } catch { t = new TextDecoder('iso-8859-1').decode(d); } return (/StreamTitle='([\s\S]*?)';/.exec(t)?.[1] || '').trim().slice(0, 200); }
      p += 1 + n;
    }
    return '';
  } catch (e) { if (e instanceof Fehler) throw e; return ''; } finally { clearTimeout(uhr); stop.abort(); }
}

/* ================= Spotify: eine Anmeldung für alle Geräte =================
   Der dauerhafte Schlüssel liegt nur in der Tabelle zentrale_zugang (nur diese Funktion kommt heran).
   Spotify tauscht ihn beim Erneuern aus, deshalb erneuert nur die Funktion und Geräte bekommen kurzlebige Zugänge. */
let sLauf = null;
async function tabelle(art, frage, body, wunsch) {
  let k = env('SUPABASE_SERVICE_ROLE_KEY'); if (!k) { try { k = Object.values(JSON.parse(env('SUPABASE_SECRET_KEYS')))[0] || ''; } catch { k = ''; } }
  const r = await fetch(env('SUPABASE_URL') + '/rest/v1/zentrale_zugang' + frage, { method: art, headers: { apikey: k, ...(k.startsWith('sb_') ? {} : { Authorization: 'Bearer ' + k }), 'Content-Type': 'application/json', Prefer: wunsch || 'resolution=merge-duplicates,return=minimal' }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); if (r.status === 409) return null; if (!r.ok) throw new Fehler('Der Speicher fehlt noch (Tabelle zentrale_zugang, ' + r.status + ')', 'spotify-speicher');
  return t.trim() ? JSON.parse(t) : null;
}
const sLesen = async () => (await tabelle('GET', '?name=eq.spotify&select=wert'))?.[0]?.wert || null;
const sWeg = () => tabelle('DELETE', '?name=eq.spotify');
async function sTausch(cid, r0) {                 // erneuern und sofort sichern
  let r; try { r = await fetch('https://accounts.spotify.com/api/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: r0, client_id: cid }) }); }
  catch { throw new Fehler('Spotify ist gerade nicht erreichbar'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Fehler(j.error === 'invalid_grant' ? 'Bitte melde dich neu bei Spotify an.' : 'Spotify antwortet mit Fehler ' + r.status, j.error === 'invalid_grant' ? 'spotify-ab' : 'spotify');
  const w = { cid, r: j.refresh_token || r0, a: j.access_token, x: Date.now() + (j.expires_in || 3600) * 1000 };
  await tabelle('POST', '?on_conflict=name', { name: 'spotify', wert: w, stand: new Date().toISOString() }); return w;
}
async function sZugang(b) {
  if (b.neu) {
    if (!/^[0-9a-f]{32}$/i.test(b.neu.cid) || typeof b.neu.r !== 'string' || b.neu.r.length < 20 || b.neu.r.length > 2000) throw new Fehler('Spotify-Anmeldung unvollständig', 'spotify');
    await sLesen();                               // fehlt die Tabelle, den Schlüssel nicht verbrauchen
    return sTausch(b.neu.cid, b.neu.r);
  }
  const w = await sLesen(); if (!w) throw new Fehler('Spotify ist noch nicht verbunden', 'spotify-leer');
  if (w.x > Date.now() + 120000 && b.alt !== w.a) return w;
  try { return await sTausch(w.cid, w.r); }
  catch (e) {
    if (e.code !== 'spotify-ab') throw e; const n = await sLesen(); if (n && n.r !== w.r) return n;   // ein anderes Gerät war schneller
    await sWeg(); throw e;
  }
}
async function spotify(b) {
  while (sLauf) await sLauf; let frei; sLauf = new Promise((ok) => frei = ok);
  try { if (b.weg) { await sWeg(); return { weg: true }; } const w = await sZugang(b); return { a: w.a, s: Math.round((w.x - Date.now()) / 1000), cid: w.cid }; }
  finally { sLauf = null; frei(); }
}

/* ================= YouTube- und Twitch-Konto: eine Anmeldung für alle Geräte =================
   Anmeldung mit Code am Handy. Der dauerhafte Schlüssel bleibt in zentrale_zugang, Geräte bekommen kurzlebige Zugänge.
   YouTube darf nur lesen, Twitch nur die Liste der Kanäle, denen du folgst. */
const DIENST = {
  yt: { n: 'YouTube', code: 'https://oauth2.googleapis.com/device/code', token: 'https://oauth2.googleapis.com/token', recht: { scope: 'https://www.googleapis.com/auth/youtube.readonly' } },
  tw: { n: 'Twitch', code: 'https://id.twitch.tv/oauth2/device', token: 'https://id.twitch.tv/oauth2/token', recht: { scopes: 'user:read:follows' } },
};
const kLauf = {};
const kLesen = async (d) => (await tabelle('GET', '?name=eq.konto-' + d + '&select=wert'))?.[0]?.wert || null;
const kSichern = (d, w) => tabelle('POST', '?on_conflict=name', { name: 'konto-' + d, wert: w, stand: new Date().toISOString() });
async function kPost(d, u, o) {
  let r; try { r = await fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(o) }); } catch { throw new Fehler(DIENST[d].n + ' ist gerade nicht erreichbar', 'konto'); }
  return { ok: r.ok, st: r.status, j: await r.json().catch(() => ({})) };
}
function kClient(d, cid) {
  if (d === 'yt') { if (!env('GOOGLE_ID') || !env('GOOGLE_SECRET')) throw new Fehler('GOOGLE_ID und GOOGLE_SECRET fehlen in den Secrets', 'konto-secret'); return { client_id: env('GOOGLE_ID'), client_secret: env('GOOGLE_SECRET') }; }
  if (!/^[a-z0-9]{20,40}$/.test(cid || '')) throw new Fehler('Die Twitch-Client-ID fehlt', 'konto-cid'); return { client_id: cid };
}
async function kWer(d, a, cid) {
  const r = await fetch(d === 'yt' ? 'https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true' : 'https://api.twitch.tv/helix/users', { headers: { Authorization: 'Bearer ' + a, ...(d === 'tw' ? { 'Client-Id': cid } : {}) } }), j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Fehler(d === 'yt' && /disabled|not been used/i.test(j.error?.message || '') ? 'Die „YouTube Data API v3“ ist im Google-Projekt noch nicht eingeschaltet' : DIENST[d].n + ' antwortet mit Fehler ' + r.status, 'konto');
  if (d === 'yt') { const x = j.items?.[0]; return { id: x?.id || '', n: x?.snippet?.title || 'YouTube' }; } const u = j.data[0]; return { id: u.id, l: u.login, n: u.display_name };
}
async function kZugang(d, alt) {
  const w = await kLesen(d); if (!w) throw new Fehler(DIENST[d].n + ' ist noch nicht verbunden', 'konto-leer'); if (w.x > Date.now() + 120000 && alt !== w.a) return w;
  const r = await kPost(d, DIENST[d].token, { ...kClient(d, w.cid), grant_type: 'refresh_token', refresh_token: w.r });
  if (!r.ok) {
    const ab = d === 'yt' ? r.j.error === 'invalid_grant' : r.st === 400 || r.st === 401; if (!ab) throw new Fehler(DIENST[d].n + ' antwortet mit Fehler ' + r.st, 'konto');
    const n = await kLesen(d); if (n && n.r !== w.r) return n;   // ein anderes Gerät war schneller
    await tabelle('DELETE', '?name=eq.konto-' + d); throw new Fehler('Bitte verbinde ' + DIENST[d].n + ' neu', 'konto-leer');
  }
  const n = { ...w, a: r.j.access_token, r: r.j.refresh_token || w.r, x: Date.now() + (r.j.expires_in || 3600) * 1000 }; await kSichern(d, n); return n;
}
async function konto(b) {
  const d = b.dienst, D = Object.hasOwn(DIENST, d) ? DIENST[d] : null; if (!D) throw new Fehler('Unbekannter Dienst', 'konto');
  while (kLauf[d]) await kLauf[d]; let frei; kLauf[d] = new Promise((ok) => frei = ok);
  try {
    if (b.weg) { const w = await kLesen(d); await tabelle('DELETE', '?name=eq.konto-' + d); if (w) await kPost(d, d === 'yt' ? 'https://oauth2.googleapis.com/revoke' : 'https://id.twitch.tv/oauth2/revoke', d === 'yt' ? { token: w.r } : { client_id: w.cid, token: w.a }).catch(() => 0); return { weg: true }; }
    if (b.start) {
      const c = kClient(d, b.cid); await kLesen(d); const r = await kPost(d, D.code, { client_id: c.client_id, ...D.recht });
      if (!r.ok) throw new Fehler(D.n + ' lehnt ab: ' + String(r.j.error_description || r.j.message || r.j.error || r.st).slice(0, 120), 'konto'); return { code: r.j.user_code, url: r.j.verification_url || r.j.verification_uri, dc: r.j.device_code, s: r.j.expires_in, iv: r.j.interval || 5 };
    }
    if (b.dc) {
      if (typeof b.dc !== 'string' || b.dc.length > 500) throw new Fehler('Anmeldung unvollständig', 'konto'); const c = kClient(d, b.cid), r = await kPost(d, D.token, { ...c, ...(d === 'tw' ? D.recht : {}), device_code: b.dc, grant_type: 'urn:ietf:params:oauth:grant-type:device_code' });
      if (!r.ok) { const g = r.j.error === 'slow_down' || /pending/i.test((r.j.error || '') + (r.j.message || '')); if (g) return { warten: true }; throw new Fehler(r.j.error === 'access_denied' ? 'Die Anmeldung wurde abgelehnt' : 'Der Code ist abgelaufen. Starte noch einmal.', 'konto'); }
      const w = { cid: d === 'tw' ? b.cid : '', a: r.j.access_token, r: r.j.refresh_token, x: Date.now() + (r.j.expires_in || 3600) * 1000 }; w.u = await kWer(d, w.a, w.cid); await kSichern(d, w); return kAus(w);
    }
    return kAus(await kZugang(d, b.alt));
  } finally { delete kLauf[d]; frei(); }
}
const kAus = (w) => ({ a: w.a, s: Math.round((w.x - Date.now()) / 1000), cid: w.cid, u: w.u });

/* ================= Gemeinsamer Stand aller Geräte (Plan, Habits, Streak, Listen …) =================
   Gemischt wird auf den Geräten. Hier zählt nur eine Nummer mit, damit niemand einen neueren Stand überschreibt. */
async function stand(b) {
  const nr = (await tabelle('GET', '?name=eq.stand&select=rev:wert->rev'))?.[0]?.rev || 0, rev = Number(b.rev) || 0;
  const holen = async () => (await tabelle('GET', '?name=eq.stand&select=wert'))?.[0]?.wert || { rev: 0, db: {} };
  if (!b.db) return rev === nr && nr ? { rev: nr } : await holen();
  if (typeof b.db !== 'object' || Array.isArray(b.db) || JSON.stringify(b.db).length > 6e6) throw new Fehler('Der Stand ist ungültig oder zu groß', 'stand');
  if (rev === nr) {
    const z = { name: 'stand', wert: { rev: nr + 1, db: b.db }, stand: new Date().toISOString() }, w = 'return=representation';
    const ok = nr ? await tabelle('PATCH', '?name=eq.stand&wert->>rev=eq.' + nr + '&select=name', z, w) : await tabelle('POST', '?select=name', z, w);
    if (ok && ok.length) return { rev: nr + 1 };
  }
  return { konflikt: true, ...(await holen()) };
}

/* ================= Zugang ================= */
const ausweis = new Map();
async function darf(req) {
  const a = req.headers.get('authorization') || '', key = req.headers.get('apikey') || '', soll = env('ZENTRALE_MAIL').toLowerCase();
  if (!soll) throw new Fehler('ZENTRALE_MAIL fehlt in den Secrets', 'mail-fehlt'); if (!/^Bearer ./.test(a)) throw new Fehler('Nicht angemeldet', 'zugang');
  const c = ausweis.get(a); if (c && c > Date.now()) return;
  const r = await fetch(env('SUPABASE_URL') + '/auth/v1/user', { headers: { Authorization: a, apikey: key } }); if (!r.ok) { await r.text(); throw new Fehler('Nicht angemeldet', 'zugang'); }
  const u = await r.json(); if (!u.email || u.email.toLowerCase() !== soll || !(u.email_confirmed_at || u.confirmed_at)) throw new Fehler('Dieses Konto darf die Zentrale-Funktion nicht benutzen', 'fremd');
  if (ausweis.size > 50) ausweis.clear(); ausweis.set(a, Date.now() + 300000);
}
Deno.serve(async (req) => {
  const H = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Cache-Control': 'no-store' };
  if (req.method === 'OPTIONS') return new Response('ok', { headers: H });
  const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...H, 'Content-Type': 'application/json' } });
  try {
    await darf(req); const b = await req.json();
    if (b.was === 'yazio') return J(await yazio(b)); if (b.was === 'kalender') return J(await kalenderLesen(b)); if (b.was === 'stand') return J(await stand(b)); if (b.was === 'spotify') return J(await spotify(b)); if (b.was === 'konto') return J(await konto(b)); if (b.was === 'titel') return J({ titel: await titel(b.url) });
    throw new Fehler('Unbekannte Anfrage');
  } catch (e) {
    const bekannt = e instanceof Fehler; if (!bekannt) console.error(e?.name, String(e?.stack || '').split('\n')[1]);
    return J({ fehler: bekannt ? e.message : 'Unerwartete Antwort, vielleicht hat sich ein Format geändert', code: (bekannt && e.code) || 'fehler', erledigt: e?.erledigt }, bekannt && e.code === 'zugang' ? 401 : 200);
  }
});
