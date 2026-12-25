/* Trainer, Teil 2: weitere Übungen, Übungsbilder, MuscleWiki-Verweise, Dehnen je Muskel, Trainingsblock, Feedback pro Muskel, Lektionen.
   Alle Texte selbst geschrieben. Zeichnungen: Everkinetic über wger.de, CC BY-SA 3.0 (siehe fit/img/QUELLEN.md). */
(function () {
  'use strict';
  var EX = FD.EX;

  /* ================= Bilder und Anleitungen ================= */
  var IMG = 'bench,dbbench,row,bbcurl,dbcurl,cablecurl,pecdeck,chinup,crunch,decbb,benchdips,lunge,inccable,skull,frontsquat,hammer,ropehammer,hyperext,cablefly,latraise,lycurl,legcurl,hack,lyraise,cablerow,preacher,tbar,incdb,incbb,mohp,ohp,dbohp,bbshrug,shrug,sidecrunch,goodmorning'.split(',');
  FD.img = function (id) { return IMG.indexOf(id) > -1; };
  var MW = {}; 'bench barbell-bench-press,dbbench dumbbell-bench-press,mpress machine-chest-press,pushup push-up,incdb dumbbell-incline-bench-press,incbb barbell-incline-bench-press,inccable cable-incline-bench-press,decpush decline-push-up,cablefly cable-pec-fly,pecdeck machine-pec-fly,dbfly dumbbell-chest-fly,ohp barbell-overhead-press,dbohp dumbbell-seated-overhead-press,latraise dumbbell-lateral-raise,cablelat cable-low-single-arm-lateral-raise,latpull machine-pulldown,pullup pull-ups,row barbell-bent-over-row,dbrow dumbbell-row-unilateral,cablerow machine-seated-cable-row,invrow inverted-row,facepull machine-face-pulls,revfly dumbbell-rear-delt-fly,mrev machine-reverse-fly,dbcurl dumbbell-curl,inccurl dumbbell-incline-curl,cablecurl cable-bar-curl,bbcurl barbell-curl,hammer dumbbell-hammer-curl,pushdown cable-rope-pushdown,ohtri cable-rope-overhead-tricep-extension,dbohtri dumbbell-overhead-tricep-extension,skull barbell-skullcrusher,closepush diamond-push-ups,squat barbell-squat,goblet dumbbell-goblet-squat,legpress machine-leg-press,hack machine-hack-squat,bwsquat bodyweight-squat,rdl barbell-romanian-deadlift,dbrdl dumbbell-romanian-deadlift,deadlift barbell-deadlift,legcurl machine-seated-leg-curl,lycurl machine-hamstring-curl,legext machine-leg-extension,bulgarian dumbbell-bulgarian-split-squat,stepup dumbbell-step-up,hipthrust barbell-hip-thrust,mthrust machine-hip-thrust,glutebridge single-leg-glute-bridge,kickback cable-standing-glute-kickback,calfm machine-standing-calf-raises,calfdb dumbbell-calf-raise,crunchc cable-rope-kneeling-crunch,revcrunch reverse-crunch,plank forearm-plank,wrist dumbbell-wrist-curl,shrug dumbbell-shrug,chinup chin-ups,dips parralel-bar-dips,decbb barbell-decline-bench-press,tbar machine-plate-loaded-t-bar-row,hyperext machine-45-degree-back-extension,goodmorning barbell-low-bar-good-morning,frontsquat barbell-front-squat-olympic,preacher ez-bar-preacher-curl,lyraise laying-leg-raises,crunch crunches,bbshrug barbell-shrug,benchdips bench-dips,calfseat machine-seated-calf-raises,deadbug dead-bug,sideplank elbow-side-plank,pallof cable-pallof-press,nordic nordic-hamstring-curl,sumo barbell-sumo-deadlift,smithsq smith-machine-squat,arnold dumbbell-arnold-press,revcurl barbell-reverse-curl,conc dumbbell-concentration-curl,straightarm cable-rope-pullover,abduct machine-hip-abduction,frontraise dumbbell-front-raise'.split(',').forEach(function (p) { p = p.split(' '); MW[p[0]] = p[1]; });
  var MWM = { chest: 'chest', lats: 'lats', upback: 'traps-middle', fdelt: 'front-shoulders', sdelt: 'shoulders', rdelt: 'rear-shoulders', biceps: 'biceps', triceps: 'triceps', forearm: 'forearms', quads: 'quads', hams: 'hamstrings', glutes: 'glutes', calves: 'calves', abs: 'abdominals' };
  FD.wiki = function (id) { return MW[id] ? 'https://musclewiki.com/de-de/exercise/' + MW[id] : null; };
  FD.wikiM = function (m) { return 'https://musclewiki.com/de-de/exercises/' + MWM[m]; };

  /* ================= Weitere Übungen (gleiches Format wie in data.js). Der Planer nimmt sie nicht von selbst, du kannst sie einbauen. ================= */
  var NEU = `chinup|Klimmzüge im Untergriff|lats|biceps,upback|vpull|bar|5-10|2.5|c||Schulterbreit greifen, Handflächen zu dir;Aus dem vollen Hang starten;Ellbogen nach unten und hinten ziehen|Kinn über die Stange recken statt ziehen
dips|Dips|chest|triceps,fdelt|hpush|bar|6-12|2.5|c|shoulder|Oberkörper leicht nach vorne neigen;Absenken, bis die Oberarme etwa waagerecht sind;Schultern unten halten|Zu tief, die Schultern rollen nach vorne
decbb|Negativbankdrücken (Langhantel)|chest|triceps,fdelt|hpush|bb,bench|6-10|2.5|c|shoulder|Bank nur leicht negativ, 15–20°;Stange zur unteren Brust führen;Sicherung oder Trainingspartner nutzen|Stange zu Richtung Hals geführt
tbar|T-Bar-Rudern|upback|lats,biceps,rdelt|hpull|bb|8-12|2.5|c|back|Hüfte weit zurück, Rücken gerade;Zum unteren Brustbein ziehen;Unten die Schulterblätter nach vorne lassen|Mit jeder Wiederholung aufrechter werden
straightarm|Lat-Überzüge am Kabel|lats|triceps,abs|liso|cable|10-15|2.5|i||Einen Schritt zurück, leicht vorgebeugt;Arme fast gestreckt zur Hüfte führen;Oben die Dehnung im Lat spüren|Ellbogen beugen, dadurch wird es Trizepsdrücken
hyperext|Hyperextensions|glutes|hams,upback|hinge|machine|10-15|2.5|c|back|Polster knapp unter der Hüfte;Aus der Hüfte beugen, Rücken bleibt fest;Oben eine gerade Linie, nicht überstrecken|Schwung nach oben ins Hohlkreuz
goodmorning|Good Mornings|hams|glutes,upback|hinge|bb|8-12|2.5|c|back|Leicht anfangen, Stange auf dem oberen Rücken;Hüfte weit nach hinten schieben, Knie weich;Nur so tief, wie der Rücken gerade bleibt|Aus dem Rücken statt aus der Hüfte beugen
sumo|Sumo-Kreuzheben|glutes|quads,hams,upback|hinge|bb|5-8|2.5|c|back|Breiter Stand, Fußspitzen nach außen;Knie in Richtung der Zehen drücken;Brust stolz, Stange nah am Körper|Hüfte schießt zuerst hoch
frontsquat|Frontkniebeugen (Langhantel)|quads|glutes,abs|squat|bb|6-10|2.5|c|knee|Stange liegt vorne auf den Schultern;Ellbogen die ganze Zeit hoch halten;Aufrecht tief zwischen die Beine setzen|Ellbogen fallen, der Rücken rundet
smithsq|Kniebeugen (Multipresse)|quads|glutes|squat|machine|8-12|5|c|knee|Füße etwas vor die Stange stellen;Kontrolliert tief gehen;Durch den ganzen Fuß drücken|Fersen heben ab
nordic|Nordic Curls|hams|calves|lcurl||4-8|0|c||Füße gut fixieren, Knie weich lagern;Körper gerade so langsam wie möglich absenken;Unten mit den Händen abfangen und hochdrücken|In der Hüfte einknicken
abduct|Abduktoren-Maschine|glutes||glute|machine|12-20|5|i||Leicht nach vorne lehnen;Knie nach außen drücken, kurz halten;Langsam zurück, ohne abzusetzen|Schwung und kurzer Weg
calfseat|Wadenheben sitzend|calves||calf|machine|12-20|2.5|i||Polster knapp über dem Knie;Ferse tief sinken lassen und kurz halten;Hoch auf den großen Zeh|Schnelles Federn
calfpress|Wadenheben an der Beinpresse|calves||calf|machine|10-15|5|i||Nur die Fußballen auf der Platte;Knie fast gestreckt;Unten zwei Sekunden dehnen|Knie beugen und strecken mit
arnold|Arnold Press|fdelt|sdelt,triceps|vpush|db,bench|8-12|2|c|shoulder|Start mit den Handflächen zu dir;Beim Drücken nach außen drehen;Langsam denselben Weg zurück|Zu schwer, die Drehung fällt weg
frontraise|Frontheben|fdelt||front|db|12-15|1|i|shoulder|Arme fast gestreckt;Bis Schulterhöhe heben;Ohne Schwung ablassen|Oberkörper lehnt sich zurück
bbshrug|Schulterheben (Langhantel)|upback|forearm|trap|bb|8-12|2.5|i||Arme bleiben lang;Schultern gerade nach oben ziehen;Oben eine Sekunde halten|Rollen mit den Schultern
preacher|Scottcurls (SZ-Stange)|biceps|forearm|bi|bb,bench|8-12|2.5|i||Oberarme ganz auf dem Polster;Unten fast strecken, ohne durchzuschlagen;Schultern unten lassen|Die untere Hälfte weglassen
conc|Konzentrationscurls|biceps||bi|db|10-15|1|i||Ellbogen an die Innenseite des Oberschenkels;Ganz strecken;Oben kurz anspannen|Mit dem Oberkörper nachhelfen
ropehammer|Hammercurls am Seil|biceps|forearm|bi|cable|10-15|2.5|i||Seil neutral greifen, Daumen oben;Ellbogen bleiben am Körper;Drei Sekunden ablassen|Schultern ziehen mit
revcurl|Reverse Curls|forearm|biceps|fore|bb|10-15|2.5|i||Obergriff, Handgelenke gerade;Ellbogen fest am Körper;Leicht anfangen|Handgelenke knicken ab
benchdips|Bankdips|triceps|chest,fdelt|tri|bench|10-20|0|c|shoulder|Hände an der Bankkante, Finger nach vorne;Rücken nah an der Bank;Nur so tief, wie die Schulter es angenehm findet|Zu tief, die Schulter kippt nach vorne
crunch|Crunches|abs||abs||12-20|0|i||Beine angewinkelt, unterer Rücken bleibt liegen;Rippen Richtung Becken einrollen;Oben ausatmen|Am Kopf ziehen
sidecrunch|Seitliche Crunches|abs||abs||12-20|0|i||Rückenlage, ein Bein angewinkelt;Schulter diagonal zum Knie führen;Langsam zurück, dann Seite wechseln|Nur den Ellbogen bewegen
lyraise|Beinheben liegend|abs||abs||8-15|0|i|back|Hände unter das Gesäß;Beine nur so tief, wie der Rücken liegen bleibt;Oben das Becken leicht abheben|Hohlkreuz am tiefsten Punkt
abwheel|Bauchroller|abs|lats|abs||6-12|0|c|back|Auf den Knien starten, Gesäß fest;Nur so weit rollen, wie der Bauch die Spannung hält;Mit dem Bauch zurückziehen|Hüfte hängt durch
deadbug|Dead Bug|abs||abs||8-12|0|i||Unteren Rücken in den Boden drücken;Gegenüberliegenden Arm und Bein strecken;Ausatmen, langsam wechseln|Rücken löst sich vom Boden
sideplank|Seitstütz (Sekunden)|abs|glutes|abs||20-45|0|i||Ellbogen unter der Schulter;Hüfte hoch, Körper gerade;Danach die andere Seite|Hüfte sinkt ab
pallof|Pallof Press|abs||abs|cable|10-15|2.5|i||Seitlich zum Kabel stehen, Griff vor der Brust;Arme strecken und dem Zug widerstehen;Zwei Sekunden halten|Der Oberkörper dreht sich mit`;
  NEU.split('\n').forEach(function (l) {
    var a = l.split('|'), r = a[6].split('-'); if (EX[a[0]]) return;
    var e = { id: a[0], name: a[1], m: a[2], s: a[3] ? a[3].split(',') : [], pat: a[4], eq: a[5] ? a[5].split(',') : [], lo: +r[0], hi: +r[1], inc: +a[7], comp: a[8] === 'c', avoid: a[9] ? a[9].split(',') : [], cues: a[10].split(';'), err: a[11], sec: /Sekunden\)/.test(a[1]), extra: 1 };
    EX[e.id] = e; FD.EXL.push(e);
  });
  FD.PAT.liso = 'Latissimus isoliert'; FD.PAT.front = 'Vordere Schulter';

  /* ================= Dehnen je Muskel: Name, Anleitung, Sekunden pro Seite ================= */
  FD.STRETCH = {
    chest: ['Brustdehnung am Türrahmen', 'Unterarm an den Rahmen, Ellbogen auf Schulterhöhe. Langsam vom Arm wegdrehen.', 30, 2],
    lats: ['Lat-Dehnung an der Stange oder Tür', 'Mit einer Hand festhalten, Hüfte nach hinten schieben und den Arm lang werden lassen.', 30, 2],
    upback: ['Umarmung', 'Beide Hände greifen die Schultern. Oberen Rücken rund machen und die Schulterblätter auseinanderziehen.', 30, 1],
    fdelt: ['Hände hinter dem Rücken', 'Finger verschränken, Arme strecken und leicht anheben. Brust bleibt aufrecht.', 30, 1],
    sdelt: ['Arm vor der Brust', 'Arm gestreckt vor den Körper ziehen, die Schulter bleibt unten.', 25, 2],
    rdelt: ['Arm quer, etwas tiefer', 'Arm auf Brusthöhe heranziehen, bis du es hinten in der Schulter spürst.', 25, 2],
    biceps: ['Handfläche an die Wand', 'Arm gestreckt hinter dir an die Wand, Daumen nach unten. Vorsichtig wegdrehen.', 25, 2],
    triceps: ['Hand zwischen die Schulterblätter', 'Ellbogen zeigt nach oben. Mit der anderen Hand sanft nach hinten schieben.', 25, 2],
    forearm: ['Handgelenk beugen und strecken', 'Arm strecken, Finger mit der anderen Hand erst zu dir, dann nach unten ziehen.', 20, 2],
    quads: ['Ferse zum Gesäß', 'Im Stand festhalten, Knie bleiben nebeneinander, Becken leicht nach vorne kippen.', 35, 2],
    hams: ['Bein auf eine Erhöhung', 'Bein fast gestreckt ablegen, mit geradem Rücken aus der Hüfte nach vorne beugen.', 35, 2],
    glutes: ['Liegende Vier', 'Rückenlage, Knöchel auf das andere Knie, Oberschenkel zu dir ziehen.', 35, 2],
    calves: ['Wadendehnung an der Wand', 'Hinteres Bein gestreckt, Ferse am Boden, Körper nach vorne schieben.', 35, 2],
    abs: ['Kobra', 'Bauchlage, auf die Unterarme oder Hände stützen, Hüfte bleibt liegen. Ruhig atmen.', 30, 1]
  };
  FE.stretchFor = function (d) {                                    /* Dehnfolge passend zu den Muskeln, die heute dran waren */
    var m = {}; FE.onDay(d || HD.day()).forEach(function (w) { (w.items || []).forEach(function (i) { var e = EX[i.ex]; if (e) m[e.m] = (m[e.m] || 0) + i.sets.length; }); });
    var o = []; Object.keys(m).sort(function (a, b) { return m[b] - m[a]; }).slice(0, 6).forEach(function (k) { var s = FD.STRETCH[k]; for (var i = 0; i < s[3]; i++) o.push([s[0] + (s[3] > 1 ? (i ? ', links' : ', rechts') : ''), s[2]]); });
    return o;
  };

  /* ================= Trainingsblock: mit der Woche etwas näher ans Limit, danach eine leichte Woche ================= */
  FE.block = function () {
    var p = FE.plan(), pr = FE.prof(); if (!p || !pr) return null;
    var td = HD.monday(HD.day()), s = p.lastDeload && p.lastDeload > p.created && p.lastDeload <= HD.day() ? p.lastDeload : p.created, len = [10, 8, 6][pr.level] || 8;
    var n = Math.max(1, Math.round(HD.diff(HD.monday(s), td) / 7) + 1), f = (Math.min(n, len) - 1) / (len - 1), rir = FE.isDeload() ? 4 : f < 0.34 ? 3 : f < 0.75 ? 2 : 1;
    return { n: n, len: len, over: n > len, light: FE.isDeload(), rir: FE.isDeload() ? 4 : pr.level === 0 ? Math.max(2, rir) : rir };
  };
  FE.rirText = function () { var b = FE.block(); return b ? 'Hör auf, wenn du noch etwa ' + b.rir + ' saubere ' + (b.rir === 1 ? 'Wiederholung' : 'Wiederholungen') + ' schaffen würdest.' : ''; };

  /* ================= Feedback pro Muskel → Sätze in der nächsten Woche =================
     er: 0 lange erholt, 1 gerade so, 2 noch Muskelkater   um: 0 zu wenig, 1 passt, 2 zu viel */
  FE.muscles = function (w) { var m = {}; (w.items || []).forEach(function (i) { var e = EX[i.ex], n = i.sets.filter(function (s) { return s.ok && s.t !== 'w'; }).length; if (e && n) m[e.m] = (m[e.m] || 0) + n; }); return Object.keys(m).sort(function (a, b) { return m[b] - m[a]; }).slice(0, 6); };
  FE.fbOpen = function () {
    var ab = HD.addDays(HD.day(), -2); return FE.workouts().filter(function (w) { return !w.cardio && w.date >= ab && FE.muscles(w).length && !HD.get('mfb', w.id); }).pop() || null;
  };
  FE.fbStep = function (a) { return a.er === 2 || a.um === 2 ? -1 : a.er === 0 && a.um === 0 ? 1 : 0; };
  FE.fbApply = function (wid, ans) {
    if (HD.get('mfb', wid)) return []; var w = HD.get('workouts', wid), p = JSON.parse(JSON.stringify(FE.plan())), out = [], vol = FE.volume(p.days), light = FE.isDeload();
    Object.keys(ans).forEach(function (m) {
      var st = FE.fbStep(ans[m]); if (!st || light) return; var name = FD.M[m];
      if (st > 0 && vol[m] >= 20) return out.push(name + ' bleibt gleich, du bist schon bei etwa 20 Sätzen pro Woche'); if (st < 0 && vol[m] <= 4) return out.push(name + ' bleibt gleich, weniger wäre zu wenig Reiz');
      var its = []; p.days.forEach(function (d) { d.items.forEach(function (i) { if (EX[i.ex] && EX[i.ex].m === m) its.push({ i: i, here: d.id === w.dayId ? 0 : 1 }); }); });
      its = its.filter(function (x) { return st > 0 ? x.i.sets < 5 : x.i.sets > 1; }).sort(function (a, b) { return a.here - b.here || (st > 0 ? a.i.sets - b.i.sets : b.i.sets - a.i.sets); });
      if (!its.length) return; its[0].i.sets += st; out.push(name + ': ' + (st > 0 ? 'ein Satz mehr' : 'ein Satz weniger') + ' (' + EX[its[0].i.ex].name + ')');
    });
    HD.put('mfb', wid, { d: w.date, a: ans, r: out }); if (out.length) HD.put('plan', 'main', p); return out;
  };

  /* ================= Lektionen ================= */
  FD.LESSONS = FD.LESSONS.concat([
    ['Muskelgefühl ist ein Werkzeug', 'Bei kleinen Übungen hilft es, an den Zielmuskel zu denken. Bei schweren Grundübungen konzentrierst du dich besser auf die Bewegung selbst.'],
    ['Der Pump allein baut nichts auf', 'Ein praller Muskel fühlt sich gut an und zeigt, dass er gearbeitet hat. Ob er wächst, entscheidet aber die Steigerung über Wochen.'],
    ['Warum Trainingsblöcke?', 'Zu Beginn eines Blocks bleibst du weiter weg vom Limit, später gehst du näher heran. So sammelst du gute Wiederholungen, bevor die Ermüdung groß wird. Danach folgt eine leichte Woche.'],
    ['Weniger Sätze können mehr sein', 'Bist du beim nächsten Training desselben Muskels noch deutlich verkatert, war der Umfang wahrscheinlich zu hoch. Ein Satz weniger bringt dann oft mehr Fortschritt.'],
    ['Maschine oder freie Hantel?', 'Beides baut Muskeln auf. Maschinen sind stabil und leicht zu lernen, freie Gewichte fordern zusätzlich die Balance. Nimm, was du sauber steigern kannst.'],
    ['Reihenfolge zählt', 'Was am Anfang steht, trainierst du mit der meisten Kraft. Zieh deshalb die Übung nach vorne, deren Muskel dir am wichtigsten ist.'],
    ['Wie tief ist tief genug?', 'So weit, wie du die Spannung hältst und nichts schmerzt. Mehr Bewegungsweg ist meist besser als mehr Gewicht mit halbem Weg.'],
    ['Das Tempo', 'Hoch kraftvoll, runter in zwei bis drei Sekunden. Künstlich langsames Heben kostet nur Wiederholungen.'],
    ['Dehnen nach dem Training', 'Dehnen macht beweglicher, verhindert aber Muskelkater kaum. Direkt vor schweren Sätzen sind lockere Bewegungen besser als langes Halten.'],
    ['Alkohol und Aufbau', 'Größere Mengen stören Schlaf und Erholung. Ein Glas ruiniert keinen Trainingsplan, regelmäßig viel schon eher.'],
    ['Ballaststoffe machen satt', 'Etwa 30 g am Tag sind ein guter Richtwert. Gemüse, Hülsenfrüchte, Haferflocken und Vollkorn bringen dich dorthin.'],
    ['Essen vor dem Training', 'Zwei bis drei Stunden vorher eine normale Mahlzeit, oder kurz vorher etwas Leichtes wie eine Banane. Probiere aus, was dein Magen mag.'],
    ['Koffein', 'Eine Tasse Kaffee 30 bis 60 Minuten vorher kann helfen. Am späten Nachmittag kostet sie dich eher Schlaf, und der ist wichtiger.'],
    ['Diätpause', 'Nach vielen Wochen im Defizit kann eine Woche auf Erhaltungskalorien guttun. Du verlierst dadurch keinen Fortschritt.'],
    ['Zu schnell abnehmen', 'Etwa ein halbes Prozent deines Gewichts pro Woche ist ein gutes Tempo. Schneller geht öfter auf Kosten von Muskeln und Laune.'],
    ['Zu schnell zunehmen', 'Mehr Überschuss heißt nicht mehr Muskeln, sondern vor allem mehr Fett. Einsteiger dürfen etwas schneller zulegen als Erfahrene.'],
    ['Schwache Seite', 'Fast jeder hat eine stärkere Seite. Beginne einarmige Übungen mit der schwächeren und mach auf der anderen nicht mehr Wiederholungen.'],
    ['Griffkraft als Bremse', 'Lässt beim Ziehen zuerst die Hand los, helfen Zughilfen beim schweren Satz. Trainiere die Unterarme dann extra.'],
    ['Bauch bewusst trainieren', 'Bauchmuskeln wachsen wie andere auch, mit Steigerung. Sichtbar werden sie vor allem durch weniger Körperfett. Gezielt am Bauch abnehmen geht nicht.'],
    ['Fotos statt Spiegel', 'Du siehst dich jeden Tag, deshalb fallen kleine Veränderungen nicht auf. Ein Foto alle vier Wochen bei gleichem Licht zeigt sie dir.'],
    ['Krank ins Training?', 'Bei Fieber, Gliederschmerzen oder Husten: Pause. Danach mit etwa 10 Prozent weniger Gewicht wieder einsteigen, die Kraft kommt schnell zurück.'],
    ['Atmen und Spannung', 'Vor schweren Wiederholungen tief in den Bauch einatmen und fest anspannen, nach dem schwersten Punkt ausatmen. Bei hohem Blutdruck nicht lange die Luft anhalten.'],
    ['Zwei Minuten reichen', 'Keine Lust? Nimm dir nur das Aufwärmen vor. Wer angefangen hat, macht meistens weiter.'],
    ['Mehr Gewicht, gleiche Form', 'Vergleiche deine Videos: Sieht die letzte Wiederholung noch aus wie die erste, darfst du steigern.']
  ]);
})();
