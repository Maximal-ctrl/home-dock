/* Übungen, Lebensmittel, Rezepte, Lektionen. Alle Texte selbst geschrieben. */
(function (w) {
  'use strict';
  var FD = w.FD = {};
  FD.M = { chest: 'Brust', lats: 'Latissimus', upback: 'Oberer Rücken', fdelt: 'Vordere Schulter', sdelt: 'Seitliche Schulter', rdelt: 'Hintere Schulter', biceps: 'Bizeps', triceps: 'Trizeps', forearm: 'Unterarme', quads: 'Quadrizeps', hams: 'Beinbeuger', glutes: 'Gesäß', calves: 'Waden', abs: 'Bauch' };
  FD.EQ = { bb: 'Langhantel & Rack', db: 'Kurzhanteln', bench: 'Hantelbank', cable: 'Kabelzug', machine: 'Maschinen', bar: 'Klimmzugstange', band: 'Widerstandsband' };
  /* id | Name | Hauptmuskel | Nebenmuskeln | Muster | Geräte | Wdh | Schritt kg | c=Mehrgelenk/i=Isolation | belastet | Technik ; ; | Häufiger Fehler */
  var RAW = `bench|Bankdrücken (Langhantel)|chest|fdelt,triceps|hpush|bb,bench|6-10|2.5|c|shoulder|Schulterblätter nach hinten unten ziehen und so halten;Stange zur unteren Brust führen, Ellbogen etwa 45–60° vom Körper;Füße fest in den Boden, dann explosiv hochdrücken|Ellbogen stehen im rechten Winkel ab – das reizt die Schulter
dbbench|Kurzhantel-Bankdrücken|chest|fdelt,triceps|hpush|db,bench|8-12|2|c|shoulder|Hanteln neben der Brust tief führen, bis du Dehnung spürst;Unterarme bleiben senkrecht;Oben leicht zusammenführen, ohne die Hanteln zu knallen|Zu kurze Bewegung – unten fehlt die Dehnung
mpress|Brustpresse (Maschine)|chest|fdelt,triceps|hpush|machine|8-12|5|c||Sitz so einstellen, dass die Griffe auf Höhe der mittleren Brust sind;Schulterblätter an die Lehne;2–3 Sekunden zurücklassen|Schultern rollen beim Drücken nach vorne
pushup|Liegestütze|chest|triceps,fdelt,abs|hpush||8-20|0|c||Körper bildet eine gerade Linie, Bauch und Gesäß fest;Hände etwas breiter als schulterbreit;Brust bis knapp über den Boden|Hüfte hängt durch
bandpress|Brustdrücken mit Band|chest|triceps,fdelt|hpush|band|12-20|0|c||Band hinter dem Rücken auf Brusthöhe führen;Arme nach vorne und leicht zusammen drücken;Langsam zurück gegen den Zug|Band schnappt unkontrolliert zurück
incdb|Schrägbankdrücken (Kurzhantel)|chest|fdelt,triceps|ipush|db,bench|8-12|2|c|shoulder|Bank auf 15–30° stellen, nicht steiler;Hanteln zur oberen Brust absenken;Brustbein oben halten|Bank zu steil – dann arbeitet vor allem die Schulter
incbb|Schrägbankdrücken (Langhantel)|chest|fdelt,triceps|ipush|bb,bench|6-10|2.5|c|shoulder|Bank auf etwa 30°;Stange knapp unter das Schlüsselbein führen;Schulterblätter bleiben fixiert|Stange wird von der Brust abgeprallt
inccable|Schräges Kabeldrücken|chest|fdelt,triceps|ipush|cable,bench|10-15|2.5|c||Kabel tief einstellen, Bank leicht schräg;Hände im Bogen nach oben innen führen;Unten eine Sekunde Dehnung halten|Zu viel Gewicht, dadurch kein Bogen mehr
decpush|Liegestütze, Füße erhöht|chest|fdelt,triceps|ipush||8-20|0|c|shoulder|Füße auf Stuhl oder Bank;Kopf und Hüfte in einer Linie;Kontrolliert bis zur Nase am Boden|Hohlkreuz durch lockeren Bauch
cablefly|Kabelfliegende|chest|fdelt|fly|cable|10-15|2.5|i||Leicht gebeugte Ellbogen, Winkel bleibt gleich;Arme weit öffnen, bis die Brust dehnt;Hände vor der Brust zusammenführen|Aus dem Fliegenden wird ein Drücken
pecdeck|Butterfly (Maschine)|chest|fdelt|fly|machine|10-15|5|i||Griffe auf Brusthöhe;Brust raus, Schultern tief;Vorne eine Sekunde anspannen|Schultern wandern nach vorne
dbfly|Fliegende (Kurzhantel)|chest|fdelt|fly|db,bench|10-15|1|i|shoulder|Leichte Hanteln, Ellbogen leicht gebeugt;Im weiten Bogen absenken;Nur so tief, wie es sich gut anfühlt|Zu schwer – wird zur Schulterbelastung
bandfly|Fliegende mit Band|chest|fdelt|fly|band|15-20|0|i||Band hinter dir auf Brusthöhe befestigen;Hände vor der Brust zusammenführen;Langsam öffnen|Arme werden zu stark gebeugt
ohp|Schulterdrücken (Langhantel)|fdelt|sdelt,triceps|vpush|bb|6-10|2.5|c|shoulder,back|Gesäß und Bauch fest anspannen;Stange nah am Gesicht hochdrücken;Oben den Kopf leicht nach vorne schieben|Starkes Hohlkreuz beim Drücken
dbohp|Schulterdrücken (Kurzhantel)|fdelt|sdelt,triceps|vpush|db,bench|8-12|2|c|shoulder|Lehne fast senkrecht, 75–80°;Hanteln bis auf Ohrhöhe absenken;Ellbogen leicht vor dem Körper|Ellbogen ganz außen – engt die Schulter ein
mohp|Schulterpresse (Maschine)|fdelt|sdelt,triceps|vpush|machine|8-12|5|c||Sitz so hoch, dass die Griffe auf Schulterhöhe starten;Rücken an der Lehne lassen;Oben nicht hart durchstrecken|Sitz zu hoch – halber Bewegungsweg
pike|Pike-Liegestütze|fdelt|triceps,sdelt|vpush||6-15|0|c|shoulder|Hüfte hoch, Körper wie ein umgedrehtes V;Kopf vor die Hände absenken;Ellbogen zeigen schräg nach hinten|Hüfte sinkt ab und es wird ein normaler Liegestütz
bandohp|Schulterdrücken mit Band|fdelt|sdelt,triceps|vpush|band|12-20|0|c||Auf dem Band stehen, Griffe auf Schulterhöhe;Senkrecht nach oben drücken;Rippen unten halten|Ausweichen ins Hohlkreuz
latraise|Seitheben (Kurzhantel)|sdelt||lat|db|12-20|1|i||Leicht vorgebeugt, Ellbogen minimal gebeugt;Arme nach außen statt nach oben denken;Bis Schulterhöhe, langsam ablassen|Schwung aus der Hüfte
cablelat|Seitheben am Kabel|sdelt||lat|cable|12-20|1.25|i||Kabel auf Handgelenkhöhe, hinter dem Körper führen;Arm leicht vor dem Körper anheben;Ganz unten nicht ablegen|Schulter wird zum Ohr gezogen
mlat|Seithebemaschine|sdelt||lat|machine|12-20|2.5|i||Polster knapp über den Ellbogen;Mit den Ellbogen drücken, nicht mit den Händen;2 Sekunden ablassen|Nacken übernimmt die Arbeit
bandlat|Seitheben mit Band|sdelt||lat|band|15-25|0|i||Auf dem Band stehen;Arme seitlich bis Schulterhöhe;Spannung unten halten|Zu schnelles Ablassen
latpull|Latzug|lats|biceps,upback|vpull|cable|8-12|5|c||Griff etwas breiter als schulterbreit;Ellbogen Richtung Hosentaschen ziehen;Oben die Arme ganz lang lassen|Weit nach hinten lehnen und mit Schwung ziehen
pullup|Klimmzüge|lats|biceps,upback|vpull|bar|5-10|2.5|c||Aus dem vollen Hang starten;Brust zur Stange, Ellbogen nach unten;Kontrolliert ganz ablassen|Halbe Wiederholungen
asspull|Klimmzüge mit Bandhilfe|lats|biceps,upback|vpull|bar,band|6-12|0|c||Band über die Stange, Knie oder Fuß hinein;Schultern zuerst nach unten ziehen;3 Sekunden ablassen|Beine schwingen mit
bandpull|Latziehen mit Band|lats|biceps|vpull|band|12-20|0|c||Band oben an der Tür fixieren;Ellbogen eng am Körper nach unten;Oben voll strecken|Oberkörper kippt mit
row|Langhantelrudern|upback|lats,biceps,rdelt|hpull|bb|8-12|2.5|c|back|Oberkörper 30–45° über der Waagerechten, Rücken gerade;Stange zum Bauchnabel ziehen;Schulterblätter am Ende zusammen|Rücken rundet sich
dbrow|Einarmiges Kurzhantelrudern|lats|upback,biceps|hpull|db,bench|8-12|2|c||Hand und Knie auf der Bank abstützen;Hantel zur Hüfte ziehen, nicht zur Brust;Unten die Schulter lang werden lassen|Oberkörper dreht sich auf
cablerow|Kabelrudern sitzend|upback|lats,biceps|hpull|cable|8-12|5|c||Aufrecht sitzen, Knie leicht gebeugt;Zum Bauch ziehen und Schulterblätter zusammenführen;Vorne bewusst dehnen lassen|Mit dem unteren Rücken schaukeln
csrow|Brustgestütztes Rudern|upback|lats,rdelt,biceps|hpull|db,bench|8-12|2|c||Bäuchlings auf die Schrägbank (ca. 30–45°);Ellbogen 45–60° vom Körper nach hinten;Oben eine Sekunde halten|Brust hebt von der Bank ab
mrow|Rudermaschine|upback|lats,biceps|hpull|machine|8-12|5|c||Brust fest ans Polster;Ellbogen nach hinten ziehen;Langsam nach vorne lassen|Schultern hochgezogen
invrow|Rudern unterm Tisch|upback|lats,biceps,abs|hpull||8-15|0|c||Stabilen Tisch oder tiefe Stange greifen;Körper gerade, Fersen am Boden;Brust zur Kante ziehen|Hüfte hängt durch
bandrow|Rudern mit Band|upback|lats,biceps|hpull|band|12-20|0|c||Band um die Füße oder eine Säule;Ellbogen eng nach hinten;Eine Sekunde halten|Rundrücken im Sitzen
facepull|Face Pulls|rdelt|upback|rear|cable|12-20|2.5|i||Seil auf Augenhöhe;Zum Gesicht ziehen und Hände nach außen drehen;Schultern unten lassen|Zu schwer, dadurch Ausfallschritt nötig
revfly|Vorgebeugtes Seitheben|rdelt|upback|rear|db|12-20|1|i||Oberkörper fast waagerecht;Arme weit nach außen führen;Schulterblätter eher ruhig halten|Rudern statt Fliegen
mrev|Reverse Butterfly|rdelt|upback|rear|machine|12-20|2.5|i||Brust ans Polster;Arme fast gestreckt nach hinten;Ganz vorne dehnen|Schwung holen
bandapart|Band auseinanderziehen|rdelt|upback|rear|band|15-25|0|i||Arme gestreckt auf Schulterhöhe;Band bis zur Brust auseinanderziehen;Langsam zurück|Rippen klappen auf
dbcurl|Bizepscurls (Kurzhantel)|biceps|forearm|bi|db|8-15|1|i||Oberarme bleiben ruhig am Körper;Handfläche beim Heben nach oben drehen;3 Sekunden ablassen|Ellbogen wandern nach vorne
inccurl|Schrägbankcurls|biceps|forearm|bi|db,bench|10-15|1|i||Bank auf 45–60°, Arme hängen hinter dem Körper;Unten ganz strecken;Schultern bleiben hinten|Halbe Bewegung – gerade die Dehnung zählt
cablecurl|Kabelcurls|biceps|forearm|bi|cable|10-15|2.5|i||Einen Schritt vom Kabel weg stehen;Ellbogen fest neben dem Körper;Oben kurz anspannen|Oberkörper lehnt zurück
bbcurl|Langhantelcurls|biceps|forearm|bi|bb|8-12|2.5|i||Schulterbreit greifen;Hüfte bleibt still;Langsam zurück bis die Arme lang sind|Schwung mit der Hüfte
bandcurl|Bandcurls|biceps|forearm|bi|band|12-20|0|i||Auf dem Band stehen;Ellbogen am Körper;Spannung unten halten|Zu schnelles Tempo
hammer|Hammercurls|biceps|forearm|bi|db|8-15|1|i||Daumen zeigen nach oben;Ellbogen ruhig;Bis knapp unter die Schulter|Abwechselndes Schwingen
pushdown|Trizepsdrücken am Kabel|triceps||tri|cable|10-15|2.5|i||Ellbogen am Körper festkleben;Unten Seil auseinanderziehen;Bis Unterarme waagerecht zurück|Ellbogen wandern vor und zurück
ohtri|Überkopf-Trizeps am Kabel|triceps||tri|cable|10-15|2.5|i|shoulder|Vom Kabel wegdrehen, Ellbogen neben dem Kopf;Tief hinter den Kopf dehnen;Ganz durchstrecken|Ellbogen klappen nach außen
dbohtri|Überkopf-Trizeps (Kurzhantel)|triceps||tri|db|10-15|2|i|shoulder|Hantel mit beiden Händen hinter dem Kopf;Ellbogen zeigen nach vorne oben;Langsam in die Dehnung|Hohlkreuz
skull|Stirndrücken|triceps||tri|bb,bench|8-12|2.5|i||Oberarme leicht nach hinten geneigt;Stange hinter den Kopf ablassen;Nur die Ellbogen bewegen sich|Stange zur Nase statt hinter den Kopf
closepush|Enge Liegestütze|triceps|chest,fdelt|tri||8-20|0|c||Hände unter der Brust, enger als schulterbreit;Ellbogen eng am Körper;Rumpf fest|Handgelenke knicken stark ab
bandtri|Trizepsdrücken mit Band|triceps||tri|band|12-20|0|i||Band oben fixieren;Ellbogen am Körper;Unten voll strecken|Schultern rollen nach vorne
squat|Kniebeugen (Langhantel)|quads|glutes,abs|squat|bb|6-10|2.5|c|knee,back|Füße schulterbreit, Zehen leicht nach außen;Knie folgen den Zehen, Brust bleibt oben;So tief, wie der Rücken gerade bleibt|Knie fallen nach innen
goblet|Goblet Squat|quads|glutes,abs|squat|db|8-15|2|c|knee|Hantel dicht vor der Brust;Zwischen die Knie setzen;Ellbogen innen an den Knien vorbei|Fersen heben ab
legpress|Beinpresse|quads|glutes|squat|machine|8-15|10|c|knee|Füße schulterbreit mittig auf der Platte;So tief, bis das Becken gerade noch liegen bleibt;Knie oben nicht durchdrücken|Becken rollt unten ein
hack|Hackenschmidt-Kniebeuge|quads|glutes|squat|machine|8-12|5|c|knee|Rücken komplett am Polster;Füße etwas tiefer für mehr Quadrizeps;Tief und kontrolliert|Halbe Tiefe mit zu viel Gewicht
bwsquat|Kniebeugen (Körpergewicht)|quads|glutes|squat||15-30|0|c||Arme nach vorne als Gegengewicht;3 Sekunden runter;Unten kurz halten|Hektisches Tempo
rdl|Rumänisches Kreuzheben|hams|glutes,upback|hinge|bb|8-12|2.5|c|back|Hüfte weit nach hinten schieben;Stange bleibt an den Beinen;Tief, bis die Beinrückseite dehnt|Es wird eine Kniebeuge daraus
dbrdl|Rumänisches Kreuzheben (Kurzhantel)|hams|glutes|hinge|db|8-12|2|c|back|Knie leicht gebeugt und dann starr;Hanteln an den Oberschenkeln entlang;Aus der Hüfte aufrichten|Rücken rundet sich unten
deadlift|Kreuzheben|glutes|hams,upback,quads|hinge|bb|5-8|5|c|back|Stange über der Fußmitte;Rücken fest, Luft anhalten, Boden wegdrücken;Oben Hüfte strecken ohne Hohlkreuz|Stange ist zu weit vor dem Körper
slrdl|Einbeiniges Kreuzheben|hams|glutes,abs|hinge||10-15|0|c||Standbein leicht gebeugt;Hinteres Bein und Oberkörper bilden eine Linie;Hüfte bleibt waagerecht|Hüfte dreht auf
legcurl|Beinbeuger sitzend|hams||lcurl|machine|10-15|5|i||Knie auf Höhe der Drehachse;Oberkörper leicht vorbeugen für mehr Dehnung;Langsam zurück|Gesäß hebt ab
lycurl|Beinbeuger liegend|hams||lcurl|machine|10-15|5|i||Hüfte ins Polster drücken;Fersen zum Gesäß;3 Sekunden zurück|Hüfte kommt hoch
slidecurl|Beinbeuger auf Handtuch|hams|glutes|lcurl||8-15|0|i||Rückenlage, Fersen auf Handtuch, Hüfte hoch;Fersen langsam wegschieben;Zurückziehen ohne die Hüfte abzulegen|Hüfte sinkt sofort ab
legext|Beinstrecker|quads||lext|machine|10-15|5|i|knee|Lehne etwas nach hinten;Oben eine Sekunde halten;Ganz tief zurücklassen|Gewicht fallen lassen
sissy|Sissy Squat (gehalten)|quads||lext||8-15|0|i|knee|An einer Stange festhalten;Knie nach vorne, Hüfte gestreckt;Nur so tief wie schmerzfrei|Hüfte knickt ein
bulgarian|Bulgarische Kniebeuge|quads|glutes|lunge|db|8-12|2|c|knee|Hinterer Fuß auf der Bank;Leicht vorgebeugt für mehr Gesäß;Vorderes Knie über den Zehen|Zu kurzer Abstand zur Bank
lunge|Ausfallschritte gehend|quads|glutes,hams|lunge||10-20|0|c|knee|Langer Schritt nach vorne;Hinteres Knie knapp über den Boden;Durch die ganze Fußsohle drücken|Oberkörper kippt seitlich
stepup|Step-ups|glutes|quads|lunge||10-15|0|c||Kniehohe Stufe;Nur mit dem oberen Bein drücken;Langsam absteigen|Abstoßen mit dem unteren Fuß
hipthrust|Hip Thrust (Langhantel)|glutes|hams|glute|bb,bench|8-12|5|c||Schulterblätter an die Bankkante;Oben Schienbeine senkrecht, Kinn zur Brust;Eine Sekunde fest anspannen|Hohlkreuz statt Hüftstreckung
mthrust|Hip Thrust (Maschine)|glutes|hams|glute|machine|8-12|5|c||Polster über dem Hüftknochen;Durch die Fersen drücken;Oben halten|Halbe Streckung
glutebridge|Glute Bridge einbeinig|glutes|hams|glute||10-20|0|i||Eine Ferse nah am Gesäß;Becken gerade hochdrücken;Oben 2 Sekunden halten|Becken kippt zur Seite
kickback|Kabel-Kickbacks|glutes||glute|cable|12-20|2.5|i||Leicht vorgebeugt festhalten;Bein schräg nach hinten außen;Becken bleibt still|Schwung aus dem Rücken
calfm|Wadenheben (Maschine)|calves||calf|machine|10-15|5|i||Fußballen auf der Kante;Unten 1–2 Sekunden dehnen;Ganz hoch auf die Zehen|Federn unten
calfdb|Wadenheben (Kurzhantel)|calves||calf|db|12-20|2|i||Einbeinig auf einer Stufe;Unten dehnen, oben halten;Knie gestreckt|Zu schnelles Wippen
calfbw|Einbeiniges Wadenheben|calves||calf||12-25|0|i||Auf einer Treppenstufe;Volle Dehnung unten;Oben 2 Sekunden halten|Nur der halbe Weg
crunchc|Kabelcrunch|abs||abs|cable|10-15|2.5|i||Knien, Seil neben dem Kopf;Brustbein Richtung Becken einrollen;Hüfte bleibt still|Aus der Hüfte beugen
legraise|Beinheben hängend|abs||abs|bar|8-15|0|i||Becken nach oben einrollen;Ohne Schwung;Langsam ablassen|Nur die Beine heben, Becken bleibt still
revcrunch|Reverse Crunch|abs||abs||10-20|0|i||Rückenlage, Knie zur Brust;Becken vom Boden abrollen;Langsam zurück|Schwung mit den Beinen
plank|Unterarmstütz (Sekunden)|abs|glutes|abs||30-75|0|i||Ellbogen unter den Schultern;Gesäß fest, Becken leicht einrollen;Ruhig weiteratmen|Hüfte hängt oder steht zu hoch
wrist|Handgelenkcurls|forearm||fore|db|12-20|1|i||Unterarme auf der Bank ablegen;Hantel in die Finger rollen lassen;Hoch einrollen|Unterarm hebt ab
hang|Passiver Hang (Sekunden)|forearm|lats|fore|bar|20-60|0|i|shoulder|Schulterbreit greifen;Schultern leicht aktiv;Ruhig atmen|Ruckartiges Loslassen
shrug|Schulterheben (Kurzhantel)|upback|forearm|trap|db|10-15|2|i||Schultern gerade nach oben;Oben kurz halten;Langsam tief ablassen|Schultern kreisen`;
  FD.EX = {}; FD.EXL = [];
  RAW.split('\n').forEach(function (l) {
    var a = l.split('|'), r = a[6].split('-');
    var e = { id: a[0], name: a[1], m: a[2], s: a[3] ? a[3].split(',') : [], pat: a[4], eq: a[5] ? a[5].split(',') : [], lo: +r[0], hi: +r[1], inc: +a[7], comp: a[8] === 'c', avoid: a[9] ? a[9].split(',') : [], cues: a[10].split(';'), err: a[11], sec: /Sekunden\)/.test(a[1]) };
    FD.EX[e.id] = e; FD.EXL.push(e);
  });
  FD.PAT = { hpush: 'Brust drücken', ipush: 'Obere Brust', fly: 'Brust isoliert', vpush: 'Schulterdrücken', lat: 'Seitliche Schulter', vpull: 'Vertikal ziehen', hpull: 'Rudern', rear: 'Hintere Schulter', bi: 'Bizeps', tri: 'Trizeps', squat: 'Kniebeuge', hinge: 'Hüftbeuge', lcurl: 'Beinbeuger', lext: 'Beinstrecker', lunge: 'Einbeinig', glute: 'Gesäß', calf: 'Waden', abs: 'Bauch', fore: 'Unterarme', trap: 'Nacken' };

  /* Name | kcal | Protein | KH | Fett je 100 g | übliche Portion g | Portionsname – typische Durchschnittswerte */
  FD.FOODS = `Haferflocken|370|13.5|59|7|50|Portion
Magerquark|67|12|4|0.2|250|halber Becher
Skyr natur|63|11|4|0.2|150|Becher klein
Griechischer Joghurt 2 %|73|9|4|2|150|Schale
Naturjoghurt 3,5 %|64|3.5|4.7|3.5|150|Schale
Milch 1,5 %|47|3.4|4.9|1.5|250|Glas
Haferdrink|45|0.8|7.5|1.3|250|Glas
Sojadrink ungesüßt|33|3.3|0.4|1.8|250|Glas
Ei|143|12.6|0.7|9.5|60|Stück
Hüttenkäse|98|12|3|4.3|200|Becher
Gouda|356|25|0|28|30|Scheibe
Mozzarella|254|18|1.5|19.5|125|Kugel
Feta|264|14|1.5|22|50|Portion
Frischkäse light|130|9|5|8|30|Portion
Butter|741|0.7|0.6|82|10|Portion
Whey-Protein|390|78|7|6|30|Messlöffel
Veganes Proteinpulver|380|75|6|6|30|Messlöffel
Hähnchenbrust roh|108|23|0|1.5|180|Filet
Putenbrust roh|107|24|0|1|180|Portion
Putenbrust Aufschnitt|105|21|1.5|1.5|30|2 Scheiben
Rinderhack roh|215|19.5|0|15|150|Portion
Rindersteak roh|140|22|0|5.5|200|Steak
Lachs roh|206|20|0|14|150|Filet
Thunfisch in Wasser|110|25|0|1|130|Dose
Kabeljau roh|78|18|0|0.7|180|Filet
Garnelen|90|19|0.5|1.3|125|Portion
Tofu natur|130|14|1.5|8|150|Portion
Räuchertofu|170|17|1.5|10.5|100|Portion
Tempeh|170|19|3|9|120|Portion
Kidneybohnen Dose|95|7|13|0.6|120|halbe Dose
Kichererbsen Dose|120|6.5|17|2.2|120|halbe Dose
Linsen gekocht|116|9|17|0.5|150|Portion
Reis roh|350|7.5|77|1|75|Portion
Reis gekocht|130|2.7|28|0.3|200|Portion
Nudeln roh|355|12.5|71|1.5|100|Portion
Nudeln gekocht|150|5.5|30|0.8|250|Portion
Kartoffeln|73|2|15.500|0.1|250|Portion
Süßkartoffel|86|1.6|18|0.1|200|Portion
Pommes|290|3.5|38|13.5|150|Portion
Vollkornbrot|215|7.5|39|1.5|50|Scheibe
Toastbrot|265|8.5|48|3.5|25|Scheibe
Brötchen|275|9|55|1.5|60|Stück
Wrap|310|8.5|51|7.5|62|Stück
Müsli|375|10|60|9|60|Portion
Banane|93|1.1|20|0.2|120|Stück
Apfel|54|0.3|12|0.2|160|Stück
Beeren gemischt|45|1|8|0.4|125|Schale
Orange|47|1|9|0.2|150|Stück
Trauben|70|0.7|16|0.2|150|Schale
Brokkoli|34|3.3|3|0.4|200|Portion
Paprika|33|1.2|6|0.3|150|Stück
Tomate|18|0.9|3|0.2|100|Stück
Gurke|13|0.6|2|0.2|150|Portion
Karotte|38|0.9|7|0.2|80|Stück
Spinat|22|2.8|0.8|0.4|150|Portion
Salat gemischt|15|1.3|1.5|0.2|100|Schale
Champignons|22|3|0.6|0.3|150|Portion
Mais Dose|85|2.8|15|1.5|100|Portion
Tomatensoße|45|1.5|6.5|1.2|150|Portion
Avocado|160|2|2|15|80|halbe
Mandeln|600|21|6|52|25|Handvoll
Walnüsse|680|15|7|65|25|Handvoll
Erdnussmus|610|26|13|50|20|Esslöffel
Olivenöl|884|0|0|100|10|Esslöffel
Honig|320|0.3|80|0|15|Teelöffel
Nussnougatcreme|540|6|57|31|20|Portion
Marmelade|250|0.4|60|0.1|20|Portion
Zartbitterschokolade|550|8|45|37|20|Reihe
Milchschokolade|540|7|57|31|25|Reihe
Gummibärchen|340|6.5|77|0.2|40|Handvoll
Chips|535|6|50|34|50|Schale
Eis Vanille|200|3.5|23|10.5|75|Kugel
Reiswaffel|385|8|82|2.5|8|Stück
Proteinriegel|360|33|35|11|55|Riegel
Tiefkühlpizza Salami|250|10|28|10.5|350|Pizza
Döner|215|11|20|10|350|Stück
Burger mit Fleisch|255|13|25|11|220|Stück
Currywurst|260|10|10|20|200|Portion
Schnitzel paniert|230|17|14|12|180|Stück
Cola|42|0|10.6|0|330|Dose
Orangensaft|44|0.7|9.5|0.2|250|Glas
Apfelschorle|25|0.1|6|0|330|Glas
Bier|43|0.5|3|0|500|Flasche
Kaffee schwarz|2|0.1|0.3|0|200|Tasse`.split('\n').map(function (l) { var a = l.split('|'); return { n: a[0], k: +a[1], p: +a[2], c: +a[3], f: +a[4], g: +a[5], u: a[6] }; });

  /* Mahlzeit: b/m/s = Frühstück/Hauptmahlzeit/Snack; Diät: 0 alles, 1 vegetarisch, 2 vegan */
  FD.MEALS = [
    ['b', 1, 'Protein-Oats mit Beeren', 'Haferflocken:60,Magerquark:200,Beeren gemischt:120,Mandeln:15', 'Haferflocken mit Wasser quellen lassen, Quark und Beeren unterheben, Mandeln darüber.'],
    ['b', 1, 'Rührei-Brot', 'Ei:180,Vollkornbrot:100,Tomate:100,Hüttenkäse:80', 'Eier stocken lassen, auf Brot mit Hüttenkäse und Tomate servieren.'],
    ['b', 1, 'Skyr-Bowl', 'Skyr natur:300,Banane:120,Müsli:50,Erdnussmus:15', 'Alles in eine Schale – fertig in zwei Minuten.'],
    ['b', 2, 'Vegane Power-Oats', 'Haferflocken:60,Sojadrink ungesüßt:250,Veganes Proteinpulver:30,Banane:100,Erdnussmus:15', 'Oats im Sojadrink aufkochen, Pulver erst danach einrühren.'],
    ['m', 0, 'Hähnchen-Reis-Pfanne', 'Hähnchenbrust roh:180,Reis roh:75,Brokkoli:200,Olivenöl:10', 'Hähnchen anbraten, Brokkoli 5 Minuten mitgaren, mit Reis mischen.'],
    ['m', 0, 'Lachs mit Kartoffeln', 'Lachs roh:150,Kartoffeln:300,Spinat:150,Naturjoghurt 3,5 %:50', 'Lachs 12 Minuten bei 200 °C backen, Kartoffeln kochen, Spinat kurz dünsten.'],
    ['m', 0, 'Chili con Carne', 'Rinderhack roh:130,Kidneybohnen Dose:120,Mais Dose:60,Tomatensoße:200,Reis roh:60', 'Hack scharf anbraten, Rest dazu, 20 Minuten köcheln.'],
    ['m', 0, 'Thunfisch-Wrap', 'Thunfisch in Wasser:130,Wrap:124,Frischkäse light:40,Paprika:100,Salat gemischt:50', 'Wraps bestreichen, belegen, rollen.'],
    ['m', 1, 'Nudeln mit Linsen-Bolognese', 'Nudeln roh:90,Linsen gekocht:180,Tomatensoße:200,Hüttenkäse:100', 'Linsen in der Soße erwärmen, über die Nudeln geben, Hüttenkäse darauf.'],
    ['m', 1, 'Ofenkartoffel mit Quark', 'Kartoffeln:400,Magerquark:250,Gurke:100,Olivenöl:10', 'Kartoffeln 45 Minuten backen, Kräuterquark dazu.'],
    ['m', 2, 'Tofu-Gemüse-Reis', 'Räuchertofu:150,Reis roh:75,Paprika:150,Brokkoli:150,Olivenöl:5', 'Tofu knusprig braten, Gemüse kurz mitbraten, auf Reis geben.'],
    ['m', 2, 'Kichererbsen-Curry', 'Kichererbsen Dose:200,Tofu natur:120,Tomatensoße:150,Spinat:100,Reis roh:60', 'Alles mit Currypulver 10 Minuten köcheln.'],
    ['s', 1, 'Quark mit Apfel', 'Magerquark:250,Apfel:160', 'Apfel klein schneiden, Zimt dazu.'],
    ['s', 1, 'Shake & Banane', 'Whey-Protein:30,Milch 1,5 %:300,Banane:120', 'Mixen und trinken.'],
    ['s', 2, 'Sojashake & Nüsse', 'Veganes Proteinpulver:30,Sojadrink ungesüßt:300,Mandeln:20', 'Shake mixen, Nüsse dazu.'],
    ['s', 1, 'Hüttenkäse & Reiswaffeln', 'Hüttenkäse:200,Reiswaffel:24,Tomate:100', 'Waffeln bestreichen, Tomate darauf.']
  ].map(function (a) {
    return { t: a[0], diet: a[1], n: a[2], how: a[4], items: a[3].split(/,(?=[^\d ])/).map(function (x) { var i = x.lastIndexOf(':'); return { n: x.slice(0, i), g: +x.slice(i + 1) }; }) };
  });

  FD.LESSONS = [
    ['Steigerung schlägt Abwechslung', 'Muskeln wachsen, wenn die Anforderung über Wochen langsam steigt. Deshalb zeigt dir die App pro Satz, ob du eine Wiederholung oder etwas Gewicht drauflegen sollst. Wechsle Übungen nur, wenn etwas zwickt oder wochenlang nichts mehr vorangeht.'],
    ['Nah ans Limit, nicht darüber', 'Ein Satz zählt, wenn danach nur noch etwa 0–3 saubere Wiederholungen möglich gewesen wären. Ständig bis zum völligen Versagen zu gehen bringt wenig extra, kostet aber viel Erholung.'],
    ['Warum die App nach Reserven fragt', 'Deine Einschätzung „Wie viele hätte ich noch geschafft?“ sagt mehr als die reine Zahl. 12 Wiederholungen mit 4 in Reserve heißen: Gewicht rauf. 12 mit 0 in Reserve heißen: erst mal festigen.'],
    ['Protein über den Tag', 'Rund 1,6–2,2 g pro Kilo Körpergewicht reichen für praktisch alle. Verteile es auf 3–4 Mahlzeiten. Ein Shake direkt nach dem Training ist bequem, aber kein Muss.'],
    ['Die Waage lügt täglich', 'Wasser, Salz und Kohlenhydrate verschieben dein Gewicht schnell um 1–2 kg. Schau auf die blaue Trendlinie, nicht auf den einzelnen Punkt.'],
    ['Pausen sind Training', 'Bei großen Übungen bringen 2–3 Minuten Pause meist mehr Wiederholungen im nächsten Satz. Bei kleinen Übungen reichen 60–90 Sekunden.'],
    ['Dehnung unter Last', 'Die untere, gedehnte Position einer Übung ist besonders wertvoll. Lass das Gewicht 2–3 Sekunden ab und kürze unten nicht ab.'],
    ['Schlaf ist Aufbauzeit', 'Mit wenig Schlaf sinken Leistung und Appetitkontrolle. Eine feste Aufstehzeit hilft oft mehr als jede Einschlafroutine.'],
    ['Zwei Mal pro Woche', 'Die meisten Muskeln profitieren davon, zweimal pro Woche trainiert zu werden – vor allem, weil sich die Sätze dann besser verteilen.'],
    ['Wie viele Sätze?', 'Etwa 10–20 harte Sätze pro Muskel und Woche sind für viele ein guter Bereich. Einsteiger wachsen schon mit weniger. Mehr hilft nur, solange du dich erholst.'],
    ['Aufwärmen mit Plan', 'Zwei bis drei leichtere Sätze der ersten Übung bereiten dich besser vor als zehn Minuten Dehnen. Die App rechnet sie dir aus.'],
    ['Muskelkater ist kein Maßstab', 'Kein Muskelkater heißt nicht, dass das Training umsonst war. Entscheidend ist, ob deine Leistung über Wochen steigt.'],
    ['Abnehmen, Kraft behalten', 'In einer Diät bleibt das Training schwer. Wer plötzlich nur leicht mit vielen Wiederholungen trainiert, gibt dem Körper weniger Grund, Muskeln zu halten.'],
    ['Schritte: der leise Helfer', 'Alltagsbewegung verbraucht oft mehr als eine Cardio-Einheit und ermüdet kaum. Steigere dich lieber um 1.000 Schritte als sofort auf 10.000.'],
    ['Cardio frisst keine Muskeln', 'Moderates Ausdauertraining verträgt sich gut mit Krafttraining. Lege harte Einheiten möglichst nicht direkt vor das Beintraining.'],
    ['Kreatin kurz erklärt', 'Kreatin-Monohydrat ist gut untersucht: 3–5 g täglich, Zeitpunkt egal. Ein bis zwei Kilo mehr am Anfang sind Wasser im Muskel. Bei Nierenerkrankung vorher ärztlich klären.'],
    ['Die Deload-Woche', 'Wenn mehrere Übungen gleichzeitig stocken und du dich platt fühlst, hilft eine leichtere Woche: weniger Sätze, gleiche Übungen, saubere Technik.'],
    ['Technik zuerst', 'Mehr Gewicht mit kürzerem Weg ist keine Steigerung. Filme ab und zu einen Satz von der Seite.'],
    ['Eine schlechte Woche', 'Eine ausgelassene Einheit ändert nichts. Hole sie nach oder mach einfach weiter – die App schiebt nichts auf, was du nicht schaffst.'],
    ['Kohlenhydrate sind Treibstoff', 'Wer hart trainiert, braucht Energie. Iss die meisten Kohlenhydrate rund ums Training, wenn dir das guttut.'],
    ['Kleine Schritte beim Gewicht', 'Bei Seitheben sind 2 kg mehr ein riesiger Sprung. Steigere dort lieber zuerst die Wiederholungen.'],
    ['Schmerz ist nicht Anstrengung', 'Brennen im Muskel ist normal, stechender Schmerz im Gelenk nicht. Tausche die Übung – und lass es untersuchen, wenn es bleibt.']
  ];
})(window);
