/* Hintergrundfotos (Unsplash): Zentrale und Coach zeigen zur selben Zeit dasselbe Bild */
(function () {
  'use strict';
  var SHOTS = {
    berge: '1534106474077-f9e9c6f5a47c 1604998103924-89e012e5265a 1768834605031-10b64c6bc206 1604766664165-668315c14b76 1606145573422-4143383ee7a6 1694770767534-f6dff0db8791 1603279312618-5009a6caf08b 1761651025382-0f28ca7e8f98 1677741447337-48aba59a8f61 1531275090635-95f0974c3073 1530258422663-6749b47598fd 1579609872305-cd979b49650f 1486707471592-8e7eb7e36f78 1491824989090-cc2d0b57eb0d 1641125639624-1197fdee779d 1552152370-fb05b25ff17d 1762553915946-cc84412a6358 1549321495-305eb13f8aa9 1766859813732-20a127bb6023 1723529424854-6090e211133b 1656355691828-5f56cb726437 1670316857992-dea1a7fad333 1464822759023-fed622ff2c3b 1454496522488-7a8e488e8606 1501785888041-af3ef285b470',
    wald: '1425913397330-cf8af2ff40a1 1732130318657-c8740c0f5215 1672254725231-6487824b239a 1701874571071-a2aa3f3bfb57 1707867283398-b3c34501d108 1567853042143-8d8480f022ad 1724770646663-2a806ed04ca4 1638229590912-e38e6efb4d1a 1701874571057-81b10ffd2027 1633181219247-18790cf79956 1511497584788-876760111969 1441974231531-c6227db76b6e 1426604966848-d7adac402bff 1470071459604-3b5ec3a7fe05',
    wasserfall: '1493713838217-28e23b41b798 1597099911706-1f7c9ba6839b 1656086407297-0779ee11ca2e 1760947580581-789c4e5c9868 1629754647257-d9e17b3e9b6f 1632291160593-894392daea92 1667337104810-b846d9293ed4 1730368454360-7365c84f11eb 1673527700492-5576e0a5e840 1433086966358-54859d0ed716',
    fjord: '1664825381616-5cb8397fd9b1 1508592931388-95bc7b61033d 1505731324189-3d0afbeafcbf 1721463890748-87863c8f37a7 1669696688454-ef99d2e18327 1779991830181-f3493f08be2f 1698307781486-7c63dadf5fb7 1505312917212-9db5bde78aff 1763020797170-38a60938025e 1724709253749-6d79fdb49d62 1650493359585-f394207e8460 1439066615861-d1af74d74000 1506744038136-46273834b3fb',
    island: '1500043357865-c6b8827edf10 1473654729523-203e25dfda10 1778872782874-22257be2fc9a 1511300636408-a63a89df3482 1504829857797-ddff29c27927 1519092437326-bfd121eb53ae 1784143366204-6521d6c2bb63 1501908734255-16579c18c25f 1770764368979-fe80e163bbf4 1547626740-02cb6aed9ef8 1682547094948-1d764fc412ce 1451903978882-b165bd94e45d',
    meer: '1603477849227-705c424d1d80 1535262412227-85541e910204 1672841828459-bc913fdcd995 1432889490240-84df33d47091 1659559108523-4bd5d4f17fe3 1672841828478-2fad29c8fa25 1728042743603-e84b7f033050 1437719417032-8595fd9e9dc6 1507525428034-b723cf961d3e 1571043281665-9debfed10719 1618822461310-da1be362e30c 1545579133-99bb5ab189bd 1544945582-052b29cd29e4',
    abendrot: '1500964757637-c85e8a162699 1490682143684-14369e18dce8 1770106678115-ec9aa241cdf6 1489493512598-d08130f49bea 1759434236990-3ce36b930edf 1599551528722-6b6d968512a2 1625465004402-d16eb1e01960 1604223190546-a43e4c7f29d7 1544294299-699898e428c7 1519414442781-fbd745c5b497 1765527219001-2810d2689423 1625647891375-91463187659f 1629482472125-a8a8faae4dd6 1591387091135-1bd5a83d27ab 1668653893803-0b645b9257a1 1619719973329-5504db6e23e5 1652953552047-d8fe57042a3a 1682423595407-48d2c7b94599 1472214103451-9374bd1c798e 1475924156734-496f6cac6ec1 1532274402911-5a369e4c4bb5 1469474968028-56623f02e42e',
    sterne: '1519681393784-d120267933ba 1709804889528-66d4e8f269f4 1508402476522-c77c2fa4479d 1774462578811-358d5a76b566 1501838578394-0a4de3194324 1464983953574-0892a716854b 1494253188410-ff0cdea5499e 1598332504664-4717290189e5 1724685203633-127d78e3fb57 1504557708456-9521e9e347e3 1678054055852-0f9d40a24dab 1444703686981-a3abbc4d4fe3',
    polar: '1531366936337-7c912a4589a7 1483347756197-71ef80e95f73 1768813282031-2aec62eee8b7 1568607689150-17e625c1586e 1475518845976-0fd87b7e4e5d 1488415032361-b7e238421f1b 1637055972140-64608c1abe53 1609528911883-fc7e0ee63c51 1759675739458-6e5a4a60a117 1504858700536-882c978a3464 1605286700104-15889419f60b 1526644253653-a411eaafdfe6 1525220964737-6c299398493c',
    winter: '1610011722905-a2d4b5fca8c0 1675373420153-809b8d1da50c 1614630669107-f48325791b57 1553085912-c1f2f489dcf4 1548262783-202c5b633d80 1614093643263-7ebf3d099724 1515613904476-ba466e4743ce 1612099452850-ed8efe7d58ff 1611004739509-f23bd5730705 1485594050903-8e8ee7b071a8 1639380540776-1a8c1376b26d 1610295434404-8ea904930a12 1610295434066-24e725163e6e 1609393919580-6410fe845398 1687428896920-fae2683df1f3 1610295434223-933f171af446 1641930185999-c4b19997fe7c 1634907606489-bcfea62f5eaf 1568821873334-4d2145a35f0d 1713545642033-b232b7737347',
    herbst: '1523712999610-f77fbcfc3843 1508255139162-e1f7b7288ab7 1445855743215-296f71d4b49c 1613985212734-166ffb5a513d 1507371341162-763b5e419408 1698681889353-d39a24b78bac 1759806642296-5ba05e043d84 1508144322886-717c284ab392 1634662488276-087e4e126917 1628440622704-59047e272aed 1664896192176-a2151370ce41 1445964047600-cdbdb873673d',
    blumen: '1590252497923-3c2b38e85d37 1611968572459-5fd8d543a929 1777572733144-03f2c242fa64 1771554283625-02beb3f954e9 1686866694468-0d452973ce7c 1713089155046-578e67dd9d31 1778494824865-4360881917da 1779226371995-7cd79ad8a189 1756211007534-5bcda2178a6b 1703514569026-933dfb31f400 1600930383967-31d0604377b9 1676937957718-b1371f3a29bd 1788094711345-f7b2db599ba1 1787145876068-6fe17a319cb9 1711756183980-671852d6157a 1529061498291-c978a148ee6e 1780608597071-90f24801d047',
    lavendel: '1600759487717-62bbb608106e 1600699260716-d5ed9a3f9efe 1628329559503-0b0c32cf8f50 1560407387-4364b1947524 1499002238440-d264edd596ec 1631909790671-33e2e9d1ed8d 1733690577845-4f4641a456b3',
    dolomiten: '1612798453110-996873720c2e 1609155627149-8c6b32d4e222 1664398557235-f2a18403f68a 1699963011088-f884905c221c 1610552050890-fe99536c2615 1625252568254-256958377c1d 1511162862207-a0857d04c7b6 1698235933866-83c6dadeff6d 1533811097408-37b102ee4f2a 1725719642728-2ce9a767d6aa 1683962943713-b1868e2396d8',
    canyon: '1627623651173-7613fc0588e9 1682695794816-7b9da18ed470 1701239005162-a30c8b0ecee0 1607644546432-45b4e524dd3d 1701483807739-13e9982425a9 1701238914656-e8f6bfe662f9 1761393422143-6a65f00ef6c2 1701238973883-6c8b01439deb',
    dschungel: '1583470790878-4f4f3811a01f 1589163745033-bee434407f7e 1570828066702-7706220a65f6 1611223157162-e4cb1419a7d6 1599998372764-ac8cbb604f21 1728050448200-b3c965d7c4e2 1692877380682-978925c2195d 1674558350402-84bf8cee7c2a 1432298026442-0eabd0a98870 1468442348891-5e70bc562876 1599209692026-1d9e12b923bc 1682887523090-8eed9a92a6e5 1521706862577-47b053587f91',
    nebel: '1793857274682-24875c043a93 1642376344435-2997525e8bd2 1645373080576-d087e4b7a58b 1608658593420-c80326394b70 1643037825354-74d66b1fd14b 1698759087676-f1c08f7d160a 1717908586212-e9730dfbe72b 1788872020183-7dcce7c5d1f3 1718811693166-964fbc74360b 1674195649562-e44f30388acf',
    kirsch: '1647290577730-dae14eb60a68 1647290576542-5f6d63bcc028 1656508731715-711d60d707e5 1711393817552-ad288b54159f 1624970415514-2d47e9ec3721 1776251903934-d0b41f52095f 1664809547588-5c3e967e9a8e'
  };
  var own = [], shown = '', layer = 0, B = HD.bg = {}, tries = 0;
  B.CATS = { berge: 'Berge', wald: 'Wald', wasserfall: 'Wasserfälle', fjord: 'Seen und Fjorde', island: 'Island', meer: 'Strand und Meer', abendrot: 'Abendrot', sterne: 'Sternenhimmel', polar: 'Nordlichter', winter: 'Winter', herbst: 'Herbst', blumen: 'Blumenwiesen', lavendel: 'Lavendel', dolomiten: 'Dolomiten', canyon: 'Canyons und Wüste', dschungel: 'Dschungel', nebel: 'Nebel', kirsch: 'Kirschblüte' };
  B.MODES = { auto: 'Passend zu Tageszeit und Jahreszeit', wetter: 'Passend zum Wetter', cats: 'Nur ausgewählte Motive', fav: 'Nur Favoriten', own: 'Eigene Fotos', fix: 'Ein festes Bild', morgen: 'Immer Morgen', tag: 'Immer Tag', abend: 'Immer Abend', nacht: 'Immer Nacht' };
  Object.keys(SHOTS).forEach(function (k) { SHOTS[k] = SHOTS[k].split(' '); });
  B.shots = function (k) { return SHOTS[k] || []; };
  B.count = function () { return Object.keys(SHOTS).reduce(function (n, k) { return n + SHOTS[k].length; }, 0); };
  function phase() { var h = new Date().getHours(); return h < 5 || h >= 21 ? 'nacht' : h < 10 ? 'morgen' : h < 17 ? 'tag' : 'abend'; }
  function season() { var m = new Date().getMonth(); return m === 11 || m < 2 ? 'winter' : m < 4 ? 'kirsch' : m < 5 ? 'blumen' : m < 8 ? 'lavendel' : 'herbst'; }
  function sets(mode) {
    var s = season(), p = SHOTS[mode] ? '' : /^(morgen|tag|abend|nacht)$/.test(mode) ? mode : phase();
    if (mode === 'wetter') {
      var w = HD.local('wx'), c = w && w.current && Date.now() - w.at < 6 * 36e5 ? w.current.weather_code : -1;
      if (c >= 95) return ['island', 'fjord']; if ((c >= 71 && c <= 77) || c === 85 || c === 86) return ['winter']; if (c >= 51) return ['wasserfall', 'wald', 'dschungel']; if (c >= 45) return ['nebel']; if (c === 3 && p !== 'nacht') return ['fjord', 'island', s];
    }
    return { nacht: ['sterne', 'polar'], morgen: ['wald', 'nebel', 'fjord', s], tag: ['berge', 'dolomiten', 'wasserfall', 'fjord', 'island', s], abend: ['abendrot'] }[p] || ['berge'];
  }
  function mix(ks) { var l = [], n = 0, i; ks.forEach(function (k) { n = Math.max(n, SHOTS[k].length); }); for (i = 0; i < n; i++) ks.forEach(function (k) { if (SHOTS[k][i]) l.push(SHOTS[k][i]); }); return l; }      /* Motive abwechselnd */
  B.url = function (id, w, q) { return 'https://images.unsplash.com/photo-' + id + '?w=' + w + '&q=' + (q || 70) + '&fm=jpg&fit=max'; };
  B.own = function () { return own; };
  B.load = function () { return HD.photos.all('bg').then(function (a) { own = a; }); };
  B.list = function () {
    var mode = HD.local('bgMode') || 'auto', out = HD.local('bgOut') || [], l = [];
    if (mode === 'fix' && HD.local('bgFix')) return [HD.local('bgFix')];
    if (mode === 'fav') l = (HD.local('bgFav') || []).slice(); if (mode === 'cats') l = mix((HD.local('bgCats') || []).filter(function (k) { return SHOTS[k]; }));
    if (!l.length) { l = mix(sets(mode)); if (mode !== 'fav') l = l.filter(function (x) { return out.indexOf(x) < 0; }); } else if (mode === 'cats') l = l.filter(function (x) { return out.indexOf(x) < 0; });
    return l.length ? l : SHOTS.berge;
  };
  B.id = '';
  B.next = function (d) { HD.local('bgSkip', (HD.local('bgSkip') || 0) + (d || 1)); B.draw(); };
  B.draw = function () {
    if (shown && HD.video && HD.video.on()) return;      /* während ein Video läuft, kein neues Bild laden */
    var mode = HD.local('bgMode') || 'auto', mins = HD.local('bgMin') || 30, slot = Math.floor(Date.now() / 6e4 / mins) + (HD.local('bgSkip') || 0), src, id = '';
    if (mode === 'own' && own.length) src = own[(slot % own.length + own.length) % own.length].src;
    else {
      var l = B.list(), li = HD.lite(), px = Math.min(li ? 1200 : 2400, Math.ceil(Math.max(screen.width, screen.height) * Math.min(2, window.devicePixelRatio || 1) / 400) * 400);
      id = l[(slot % l.length + l.length) % l.length]; src = B.url(id, px, li ? 60 : 70);
    }
    if (src === shown) return;
    var im = new Image();
    im.onload = function () {
      var p = document.querySelectorAll('.ph0'); if (!p.length) return; shown = src; B.id = id; tries = 0; layer = 1 - layer;
      p[layer].style.backgroundImage = 'url("' + src + '")'; p[layer].className = 'ph0 on'; p[1 - layer].className = 'ph0';
      setTimeout(function () { var o = p[1 - layer]; if (o && shown === src && o.className === 'ph0') o.style.backgroundImage = ''; }, 3000);      /* altes Bild aus dem Speicher nehmen */
    };
    im.onerror = function () { if (navigator.onLine !== false && id && mode !== 'fix' && tries++ < 3) B.next(); };
    im.src = src;
  };
  B.start = function () { B.load().then(B.draw, B.draw); setInterval(B.draw, 6e4); };
})();
