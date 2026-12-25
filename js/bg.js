/* Hintergrundfotos: Zentrale und Coach zeigen zur selben Zeit dasselbe Bild */
(function () {
  'use strict';
  var SHOTS = {
    morgen: ['1506744038136-46273834b3fb', '1511497584788-876760111969', '1507525428034-b723cf961d3e', '1470071459604-3b5ec3a7fe05'],
    tag: ['1501785888041-af3ef285b470', '1433086966358-54859d0ed716', '1464822759023-fed622ff2c3b', '1439066615861-d1af74d74000', '1441974231531-c6227db76b6e', '1426604966848-d7adac402bff', '1454496522488-7a8e488e8606'],
    abend: ['1472214103451-9374bd1c798e', '1475924156734-496f6cac6ec1', '1532274402911-5a369e4c4bb5', '1469474968028-56623f02e42e'],
    nacht: ['1519681393784-d120267933ba', '1444703686981-a3abbc4d4fe3', '1518837695005-2083093ee35b']
  };
  var own = [], shown = '', layer = 0, B = HD.bg = {};
  function phase() { var h = new Date().getHours(); return h < 5 || h >= 21 ? 'nacht' : h < 10 ? 'morgen' : h < 17 ? 'tag' : 'abend'; }
  B.own = function () { return own; };
  B.load = function () { return HD.photos.all('bg').then(function (a) { own = a; }); };
  B.draw = function () {
    var mode = HD.local('bgMode') || 'auto', mins = HD.local('bgMin') || 30, slot = Math.floor(Date.now() / 6e4 / mins), src;
    if (mode === 'own' && own.length) src = own[slot % own.length].src;
    else {
      var l = SHOTS[SHOTS[mode] ? mode : phase()], px = Math.min(2400, Math.ceil(Math.max(screen.width, screen.height) * Math.min(2, window.devicePixelRatio || 1) / 400) * 400);
      src = 'https://images.unsplash.com/photo-' + l[slot % l.length] + '?w=' + px + '&q=70&fm=jpg&fit=max';
    }
    if (src === shown) return;
    var im = new Image();
    im.onload = function () {
      shown = src; var p = document.querySelectorAll('.ph0'); layer = 1 - layer;
      p[layer].style.backgroundImage = 'url("' + src + '")'; p[layer].className = 'ph0 on'; p[1 - layer].className = 'ph0';
    };
    im.src = src;
  };
  B.start = function () { B.load().then(B.draw, B.draw); setInterval(B.draw, 6e4); };
})();
