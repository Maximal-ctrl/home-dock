/* Anbindung an Down: Server, Übungsliste (Name|Muskel|Typ|Kennung) und Gegenstücke in Formkurve. Der Schlüssel ist der öffentliche aus Down (js/config.js), die Daten schützt dein Login. */
window.DOWN = {
  url: 'https://tvrjtxufxcjjrncheqhl.supabase.co', key: 'sb_publishable_F8w3OkWPGzHHkBy5EgRZXw__U95nLvc',
  map: 'bench bench-bb,dbbench bench-db,mpress chest-press,pushup pushup,bandpress x-brustpresse-band,incdb incline-db,incbb incline-bb,inccable x-brustpresse-schraeg-kabel,decpush pushup-decline,cablefly cable-fly,pecdeck pec-deck,dbfly fly-db,bandfly x-fliegende-band,ohp ohp,dbohp ohp-db,mohp shoulder-press-machine,pike pike-pushup,bandohp x-schulterdruecken-band,latraise lateral-db,cablelat lateral-cable,mlat lateral-machine,bandlat x-seitheben-band,latpull latpull,pullup pullup,asspull x-klimmzuege-mit-band,bandpull x-latziehen-band,row row-bb,dbrow row-db,cablerow row-cable,csrow row-chest-supported,mrow row-machine,invrow row-inverted,bandrow x-rudern-mit-band,facepull face-pull,revfly reverse-fly-db,mrev reverse-pec-deck,bandapart band-pull-apart,dbcurl curl-db,inccurl incline-curl,cablecurl cable-curl,bbcurl curl-bb,bandcurl x-bizepscurls-band,hammer hammer,pushdown pushdown-bar,pushdown pushdown-rope,ohtri overhead-cable,dbohtri overhead-db,skull skullcrusher,closepush x-liegestuetze-enger-griff,bandtri x-trizepsdruecken-band,squat squat,goblet goblet,legpress leg-press,hack hack-squat,bwsquat bw-squat,rdl rdl,dbrdl rdl-db,deadlift deadlift,slrdl x-rumaenisches-kreuzheben-einbeinig-kurzhantel,legcurl leg-curl-seated,lycurl leg-curl-lying,legext leg-ext,sissy sissy,bulgarian bulgarian,lunge walking-lunge,stepup step-up,hipthrust hip-thrust,mthrust hip-thrust-machine,glutebridge x-glute-bridge-einbeinig-koerpergewicht,kickback cable-kickback,calfm calf-standing,calfdb x-wadenheben-stehend-kurzhantel,calfbw x-wadenheben-stehend-einbeinig-koerpergewicht,crunchc cable-crunch,legraise hanging-leg-raise,revcrunch x-crunches-reverse-crunches-koerpergewicht,plank plank,wrist wrist-curl,hang dead-hang,shrug shrug-db,decbb decline-bb,chinup chinup,dips dips,dips dips-chest,tbar row-tbar,straightarm straight-arm-pulldown,hyperext hyperext,goodmorning good-morning,sumo sumo-dl,frontsquat front-squat,smithsq smith-squat,nordic nordic,abduct abductor,calfseat calf-seated,calfpress calf-legpress,arnold arnold,frontraise front-raise,bbshrug shrug-bb,preacher preacher-ez,conc concentration,ropehammer x-hammercurls-seil-kabel,revcurl reverse-curl,benchdips bench-dips,crunch crunch,sidecrunch x-crunches-seitlich-koerpergewicht,lyraise leg-raise,abwheel ab-wheel,deadbug dead-bug,sideplank side-plank,pallof pallof',
  ex: `Bankdrücken (Langhantel)|chest|w|bench-bb
Bankdrücken (Kurzhantel)|chest|w|bench-db
Schrägbankdrücken (Langhantel)|chest|w|incline-bb
Schrägbankdrücken (Kurzhantel)|chest|w|incline-db
Negativbankdrücken (Langhantel)|chest|w|decline-bb
Bankdrücken (Smith-Maschine)|chest|w|bench-smith
Schrägbankdrücken (Smith-Maschine)|chest|w|incline-smith
Brustpresse (Maschine)|chest|w|chest-press
Schrägbrustpresse (Maschine)|chest|w|incline-chest-press
Fliegende (Kurzhantel)|chest|w|fly-db
Schräge Fliegende (Kurzhantel)|chest|w|incline-fly-db
Butterfly (Maschine)|chest|w|pec-deck
Cable Crossover|chest|w|cable-fly
Cable Fly von unten|chest|w|cable-fly-low
Cable Fly von oben|chest|w|cable-fly-high
Liegestütze|chest|b|pushup
Liegestütze erhöht|chest|b|pushup-incline
Liegestütze (Füße erhöht)|chest|b|pushup-decline
Diamond-Liegestütze|triceps|b|pushup-diamond
Dips (Brustfokus)|chest|b|dips-chest
Überzüge (Kurzhantel)|chest|w|pullover-db
Kreuzheben|hams|w|deadlift
Klimmzüge|lats|b|pullup
Klimmzüge (Untergriff)|lats|b|chinup
Klimmzüge (Maschine, unterstützt)|lats|w|pullup-assisted
Latziehen|lats|w|latpull
Latziehen (enger Griff)|lats|w|latpull-close
Latziehen (Untergriff)|lats|w|latpull-under
Latziehen einarmig|lats|w|latpull-single
Langhantelrudern|upback|w|row-bb
Pendlay-Rudern|upback|w|row-pendlay
Kurzhantelrudern einarmig|upback|w|row-db
Brustgestütztes Rudern|upback|w|row-chest-supported
Rudern am Kabel (sitzend)|upback|w|row-cable
Rudern (Maschine)|upback|w|row-machine
T-Bar-Rudern|upback|w|row-tbar
Seal Row|upback|w|row-seal
Australische Klimmzüge|lats|b|row-inverted
Lat-Überzüge am Kabel|lats|w|straight-arm-pulldown
Rack Pulls|lats|w|rack-pull
Hyperextensions|hams|b|hyperext
Good Mornings|hams|w|good-morning
Shrugs (Langhantel)|upback|w|shrug-bb
Shrugs (Kurzhantel)|upback|w|shrug-db
Face Pulls|rdelt|w|face-pull
Schulterdrücken stehend (Langhantel)|fdelt|w|ohp
Schulterdrücken (Kurzhantel)|fdelt|w|ohp-db
Schulterpresse (Maschine)|fdelt|w|shoulder-press-machine
Schulterdrücken (Smith-Maschine)|fdelt|w|ohp-smith
Arnold Press|fdelt|w|arnold
Seitheben (Kurzhantel)|sdelt|w|lateral-db
Seitheben am Kabel|sdelt|w|lateral-cable
Seitheben (Maschine)|sdelt|w|lateral-machine
Frontheben|fdelt|w|front-raise
Reverse Flys vorgebeugt (hintere Schulter)|rdelt|w|reverse-fly-db
Reverse Butterfly (hintere Schulter)|rdelt|w|reverse-pec-deck
Reverse Cable Fly (hintere Schulter)|rdelt|w|reverse-cable-fly
Aufrechtes Rudern|sdelt|w|upright-row
Landmine Press|fdelt|w|landmine-press
Pike Push-ups|fdelt|b|pike-pushup
Handstand-Liegestütze|fdelt|b|handstand-pushup
Bizepscurls (Langhantel)|biceps|w|curl-bb
Bizepscurls (SZ-Stange)|biceps|w|curl-ez
Bizepscurls (Kurzhantel)|biceps|w|curl-db
Hammercurls|biceps|w|hammer
Schrägbank-Curls|biceps|w|incline-curl
Scottcurls (SZ-Stange)|biceps|w|preacher-ez
Scottcurls (Maschine)|biceps|w|preacher-machine
Konzentrationscurls|biceps|w|concentration
Bizepscurls am Kabel|biceps|w|cable-curl
Bayesian Curls|biceps|w|bayesian-curl
Spider Curls|biceps|w|spider-curl
Reverse Curls|forearm|w|reverse-curl
Handgelenk-Curls|forearm|w|wrist-curl
Farmer's Walk|forearm|w|farmers
Dead Hang|forearm|t|dead-hang
Trizepsdrücken am Seil|triceps|w|pushdown-rope
Trizepsdrücken am Kabel (Stange)|triceps|w|pushdown-bar
Überkopf-Trizepsstrecken (Kabel)|triceps|w|overhead-cable
Überkopf-Trizepsstrecken (Kurzhantel)|triceps|w|overhead-db
French Press / Skull Crusher|triceps|w|skullcrusher
Enges Bankdrücken|triceps|w|close-grip-bench
Dips|triceps|b|dips
Bankdips|triceps|b|bench-dips
Trizeps-Kickbacks|triceps|w|kickback
JM Press|triceps|w|jm-press
Dip-Maschine|triceps|w|dip-machine
Kniebeugen (Langhantel)|quads|w|squat
Frontkniebeugen|quads|w|front-squat
Kniebeugen (Smith-Maschine)|quads|w|smith-squat
Goblet Squats|quads|w|goblet
Hackenschmidt-Kniebeugen|quads|w|hack-squat
Pendulum Squat|quads|w|pendulum
Beinpresse|quads|w|leg-press
Bulgarian Split Squats|quads|w|bulgarian
Ausfallschritte|quads|w|lunge-db
Ausfallschritte gehend|quads|w|walking-lunge
Step-ups|quads|w|step-up
Beinstrecker|quads|w|leg-ext
Sissy Squats|quads|b|sissy
Kniebeugen (Körpergewicht)|quads|b|bw-squat
Pistol Squats|quads|b|pistol
Wandsitzen|quads|t|wall-sit
Box Jumps|quads|b|box-jump
Rumänisches Kreuzheben (Langhantel)|hams|w|rdl
Rumänisches Kreuzheben (Kurzhantel)|hams|w|rdl-db
Kreuzheben mit gestreckten Beinen|hams|w|stiff-leg
Sumo-Kreuzheben|glutes|w|sumo-dl
Trap-Bar-Kreuzheben|quads|w|trap-dl
Beinbeuger liegend|hams|w|leg-curl-lying
Beinbeuger sitzend|hams|w|leg-curl-seated
Nordic Curls|hams|b|nordic
Hip Thrusts (Langhantel)|glutes|w|hip-thrust
Hip Thrusts (Maschine)|glutes|w|hip-thrust-machine
Glute Bridge|glutes|b|glute-bridge
Glute Kickbacks am Kabel|glutes|w|cable-kickback
Abduktoren-Maschine|glutes|w|abductor
Adduktoren-Maschine|quads|w|adductor
Kettlebell Swings|glutes|w|kb-swing
Wadenheben stehend|calves|w|calf-standing
Wadenheben sitzend|calves|w|calf-seated
Wadenheben an der Beinpresse|calves|w|calf-legpress
Wadenheben (Körpergewicht)|calves|b|calf-bw
Crunches|abs|b|crunch
Kabel-Crunches|abs|w|cable-crunch
Bauchmaschine|abs|w|crunch-machine
Sit-ups|abs|b|situp
Unterarmstütz (Plank)|abs|t|plank
Seitstütz|abs|t|side-plank
Hollow Hold|abs|t|hollow
Beinheben hängend|abs|b|hanging-leg-raise
Knieheben hängend|abs|b|knee-raise
Beinheben liegend|abs|b|leg-raise
Russian Twists|abs|b|russian-twist
Ab Wheel Rollouts|abs|b|ab-wheel
Dead Bug|abs|b|dead-bug
V-Ups|abs|b|v-up
Pallof Press|abs|w|pallof
Holzhacker am Kabel|abs|w|woodchop
Mountain Climbers|abs|t|mountain
Umsetzen (Power Clean)|glutes|w|clean
Reißen (Snatch)|glutes|w|snatch
Thrusters|glutes|w|thruster
Turkish Get-up|glutes|w|turkish
Wall Balls|glutes|w|wall-ball
Burpees|glutes|b|burpee
Band Pull-aparts|rdelt|b|band-pull-apart
Laufband||c|treadmill
Laufen (draußen)||c|run
Gehen / Spazieren||c|walk
Fahrrad / Ergometer||c|bike
Rudergerät||c|rower
Crosstrainer||c|elliptical
Stepper / Treppensteiger||c|stairs
Schwimmen||c|swim
Seilspringen||t|jump-rope
Bankdrücken, enger Griff (Langhantel)|chest|w
Bankdrücken, enger Griff (Smith-Maschine)|chest|w
Bankdrücken, weiter Griff (Langhantel)|chest|w
Bankdrücken, weiter Griff (Smith-Maschine)|chest|w
Bankdrücken, pausiert (Langhantel)|chest|w
Bankdrücken, pausiert (Kurzhantel)|chest|w
Bankdrücken, pausiert (Smith-Maschine)|chest|w
Bankdrücken, Spoto Press (Langhantel)|chest|w
Bankdrücken, Pin Press (Langhantel)|chest|w
Bankdrücken, Pin Press (Smith-Maschine)|chest|w
Bankdrücken, einarmig (Kurzhantel)|chest|w
Bankdrücken, neutraler Griff (Kurzhantel)|chest|w
Bankdrücken, abwechselnd (Kurzhantel)|chest|w
Bankdrücken, Tempo 3-1-1 (Langhantel)|chest|w
Bankdrücken, Tempo 3-1-1 (Kurzhantel)|chest|w
Bankdrücken, mit Ketten (Langhantel)|chest|w
Bankdrücken, mit Bändern (Langhantel)|chest|w
Bankdrücken, Larsen Press (Langhantel)|chest|w
Bankdrücken, Larsen Press (Kurzhantel)|chest|w
Schrägbankdrücken (Maschine)|chest|w
Schrägbankdrücken, enger Griff (Langhantel)|chest|w
Schrägbankdrücken, enger Griff (Smith-Maschine)|chest|w
Schrägbankdrücken, pausiert (Langhantel)|chest|w
Schrägbankdrücken, pausiert (Kurzhantel)|chest|w
Schrägbankdrücken, neutraler Griff (Kurzhantel)|chest|w
Schrägbankdrücken, einarmig (Kurzhantel)|chest|w
Schrägbankdrücken, flache Schräge (Langhantel)|chest|w
Schrägbankdrücken, flache Schräge (Kurzhantel)|chest|w
Schrägbankdrücken, flache Schräge (Smith-Maschine)|chest|w
Schrägbankdrücken, steile Schräge (Kurzhantel)|chest|w
Schrägbankdrücken, abwechselnd (Kurzhantel)|chest|w
Negativbankdrücken (Kurzhantel)|chest|w
Negativbankdrücken (Smith-Maschine)|chest|w
Negativbankdrücken (Maschine)|chest|w
Negativbankdrücken, enger Griff (Langhantel)|chest|w
Negativbankdrücken, neutraler Griff (Kurzhantel)|chest|w
Floor Press (Langhantel)|chest|w
Floor Press (Kurzhantel)|chest|w
Floor Press (Kettlebell)|chest|w
Floor Press, einarmig (Kurzhantel)|chest|w
Floor Press, einarmig (Kettlebell)|chest|w
Floor Press, pausiert (Langhantel)|chest|w
Brustpresse (Kabel)|chest|w
Brustpresse (Band)|chest|w
Brustpresse, einarmig (Maschine)|chest|w
Brustpresse, einarmig (Kabel)|chest|w
Brustpresse, konvergierend (Maschine)|chest|w
Brustpresse, stehend (Kabel)|chest|w
Brustpresse, stehend (Band)|chest|w
Brustpresse, schräg (Kabel)|chest|w
Squeeze Press (Kurzhantel)|chest|w
Squeeze Press, schräg (Kurzhantel)|chest|w
Svend Press|chest|w
Svend Press, stehend|chest|w
Landmine-Brustpresse|chest|w
Landmine-Brustpresse, einarmig|chest|w
Landmine-Brustpresse, kniend|chest|w
Fliegende (Kabel)|chest|w
Fliegende (Band)|chest|w
Fliegende, schräg (Kurzhantel)|chest|w
Fliegende, schräg (Kabel)|chest|w
Fliegende, negativ (Kurzhantel)|chest|w
Fliegende, negativ (Kabel)|chest|w
Fliegende, einarmig (Kabel)|chest|w
Fliegende, stehend (Kabel)|chest|w
Fliegende, stehend (Band)|chest|w
Kabelzug-Fliegende|chest|w
Kabelzug-Fliegende, von unten nach oben|chest|w
Kabelzug-Fliegende, von oben nach unten|chest|w
Kabelzug-Fliegende, auf Brusthöhe|chest|w
Kabelzug-Fliegende, einarmig|chest|w
Kabelzug-Fliegende, sitzend|chest|w
Kabelzug-Fliegende, kniend|chest|w
Butterfly, einarmig (Maschine)|chest|w
Butterfly, schräg (Maschine)|chest|w
Liegestütze, enger Griff|chest|b
Liegestütze, weiter Griff|chest|b
Liegestütze, Archer|chest|b
Liegestütze, Klatsch|chest|b
Liegestütze, an Ringen|chest|b
Liegestütze, mit Gewichtsweste|chest|b
Liegestütze, Defizit|chest|b
Liegestütze, Spiderman|chest|b
Liegestütze, Hindu|chest|b
Liegestütze, Pseudo-Planche|chest|b
Liegestütze, einarmig|chest|b
Liegestütze, auf Knien|chest|b
Liegestütze, an Griffen|chest|b
Liegestütze, mit Band|chest|b
Liegestütze, Tempo 3-0-1|chest|b
Liegestütze, T-Push-up|chest|b
Brust-Dips (Körpergewicht)|chest|b
Brust-Dips (Maschine)|chest|b
Brust-Dips, an Ringen (Körpergewicht)|chest|b
Brust-Dips, mit Gewicht (Körpergewicht)|chest|b
Brust-Dips, negativ (Körpergewicht)|chest|b
Überzüge (Langhantel)|chest|w
Überzüge (SZ-Stange)|chest|w
Überzüge, quer zur Bank (Kurzhantel)|chest|w
Überzüge, auf der Flachbank (Kurzhantel)|chest|w
Überzüge, auf der Flachbank (Langhantel)|chest|w
Überzüge, auf der Flachbank (SZ-Stange)|chest|w
Pullover-Maschine|lats|w
Pullover-Maschine, einarmig|lats|w
Schulterdrücken (Maschine)|fdelt|w
Schulterdrücken (Kettlebell)|fdelt|w
Schulterdrücken (Band)|fdelt|w
Schulterdrücken, sitzend (Langhantel)|fdelt|w
Schulterdrücken, sitzend (Kurzhantel)|fdelt|w
Schulterdrücken, sitzend (Smith-Maschine)|fdelt|w
Schulterdrücken, stehend (Kurzhantel)|fdelt|w
Schulterdrücken, stehend (Kettlebell)|fdelt|w
Schulterdrücken, stehend (Band)|fdelt|w
Schulterdrücken, einarmig (Kurzhantel)|fdelt|w
Schulterdrücken, einarmig (Kettlebell)|fdelt|w
Schulterdrücken, einarmig (Maschine)|fdelt|w
Schulterdrücken, neutraler Griff (Kurzhantel)|fdelt|w
Schulterdrücken, hinter dem Nacken (Langhantel)|rdelt|w
Schulterdrücken, hinter dem Nacken (Smith-Maschine)|rdelt|w
Schulterdrücken, Z-Press (Langhantel)|fdelt|w
Schulterdrücken, Z-Press (Kurzhantel)|fdelt|w
Schulterdrücken, abwechselnd (Kurzhantel)|fdelt|w
Schulterdrücken, Bottoms-up (Kettlebell)|fdelt|w
Schulterdrücken, halbkniend (Kurzhantel)|fdelt|w
Schulterdrücken, halbkniend (Kettlebell)|fdelt|w
Arnold Press, stehend (Kurzhantel)|fdelt|w
Arnold Press, sitzend (Kurzhantel)|fdelt|w
Arnold Press, einarmig (Kurzhantel)|fdelt|w
Push Press (Langhantel)|fdelt|w
Push Press (Kurzhantel)|fdelt|w
Push Press (Kettlebell)|fdelt|w
Push Press, einarmig (Kurzhantel)|fdelt|w
Push Press, einarmig (Kettlebell)|fdelt|w
Push Press, hinter dem Nacken (Langhantel)|rdelt|w
Landmine Press, einarmig|fdelt|w
Landmine Press, kniend|fdelt|w
Landmine Press, halbkniend|fdelt|w
Landmine Press, stehend beidarmig|fdelt|w
Bradford Press (Langhantel)|fdelt|w
Bradford Press, sitzend (Langhantel)|fdelt|w
Seitheben (Band)|sdelt|w
Seitheben (Kettlebell)|sdelt|w
Seitheben, sitzend (Kurzhantel)|sdelt|w
Seitheben, einarmig (Kurzhantel)|sdelt|w
Seitheben, einarmig (Kabel)|sdelt|w
Seitheben, Lean-away (Kurzhantel)|sdelt|w
Seitheben, Lean-away (Kabel)|sdelt|w
Seitheben, liegend auf der Schrägbank (Kurzhantel)|sdelt|w
Seitheben, hinter dem Rücken (Kabel)|rdelt|w
Seitheben, Teilwiederholungen (Kurzhantel)|sdelt|w
Seitheben, Y-Raise (Kabel)|rdelt|w
Seitheben, Cheat-Seitheben (Kurzhantel)|sdelt|w
Seitheben, vor dem Körper (Kabel)|sdelt|w
Frontheben (Langhantel)|fdelt|w
Frontheben (Kabel)|fdelt|w
Frontheben (Band)|fdelt|w
Frontheben (Sonstiges)|fdelt|w
Frontheben, einarmig (Kurzhantel)|fdelt|w
Frontheben, einarmig (Kabel)|fdelt|w
Frontheben, abwechselnd (Kurzhantel)|fdelt|w
Frontheben, neutraler Griff (Kurzhantel)|fdelt|w
Frontheben, mit Hantelscheibe (Sonstiges)|fdelt|w
Frontheben, Seil (Kabel)|fdelt|w
Vorgebeugtes Seitheben (Kurzhantel)|rdelt|w
Vorgebeugtes Seitheben (Kabel)|rdelt|w
Vorgebeugtes Seitheben (Band)|rdelt|w
Vorgebeugtes Seitheben, sitzend (Kurzhantel)|rdelt|w
Vorgebeugtes Seitheben, liegend auf der Schrägbank (Kurzhantel)|rdelt|w
Vorgebeugtes Seitheben, einarmig (Kabel)|rdelt|w
Vorgebeugtes Seitheben, einarmig (Kurzhantel)|rdelt|w
Vorgebeugtes Seitheben, stehend (Kabel)|rdelt|w
Reverse Butterfly, einarmig (Maschine)|rdelt|w
Reverse Butterfly, einarmig (Kabel)|rdelt|w
Reverse Butterfly, neutraler Griff (Maschine)|rdelt|w
Face Pulls (Band)|rdelt|w
Face Pulls, kniend (Kabel)|rdelt|w
Face Pulls, kniend (Band)|rdelt|w
Face Pulls, sitzend (Kabel)|rdelt|w
Face Pulls, sitzend (Band)|rdelt|w
Face Pulls, Untergriff (Kabel)|rdelt|w
Face Pulls, mit Außenrotation (Kabel)|rdelt|w
Face Pulls, mit Außenrotation (Band)|rdelt|w
Face Pulls, liegend (Kabel)|rdelt|w
Aufrechtes Rudern (Kurzhantel)|sdelt|w
Aufrechtes Rudern (Kabel)|sdelt|w
Aufrechtes Rudern (SZ-Stange)|sdelt|w
Aufrechtes Rudern (Smith-Maschine)|sdelt|w
Aufrechtes Rudern (Kettlebell)|sdelt|w
Aufrechtes Rudern, weiter Griff (Langhantel)|sdelt|w
Aufrechtes Rudern, weiter Griff (SZ-Stange)|sdelt|w
Aufrechtes Rudern, weiter Griff (Smith-Maschine)|sdelt|w
Aufrechtes Rudern, Seil (Kabel)|sdelt|w
Aufrechtes Rudern, einarmig (Kabel)|sdelt|w
Aufrechtes Rudern, einarmig (Kurzhantel)|sdelt|w
Y-Raise (Kurzhantel)|rdelt|w
Y-Raise (Kabel)|rdelt|w
Y-Raise, liegend auf der Schrägbank (Kurzhantel)|rdelt|w
Y-Raise, kniend (Kabel)|rdelt|w
Cuban Press (Kurzhantel)|fdelt|w
Cuban Press (Langhantel)|fdelt|w
Cuban Press, sitzend (Kurzhantel)|fdelt|w
Lu Raises (Kurzhantel)|fdelt|w
Lu Raises (Sonstiges)|fdelt|w
Außenrotation (Kabel)|rdelt|w
Außenrotation (Kurzhantel)|rdelt|w
Außenrotation (Band)|rdelt|w
Außenrotation, liegend (Kurzhantel)|rdelt|w
Außenrotation, stehend 90° (Kabel)|rdelt|w
Außenrotation, stehend 90° (Band)|rdelt|w
Außenrotation, sitzend (Kurzhantel)|rdelt|w
Innenrotation (Kabel)|fdelt|w
Innenrotation (Band)|fdelt|w
Innenrotation, stehend 90° (Kabel)|fdelt|w
Innenrotation, stehend 90° (Band)|fdelt|w
Pike Push-ups, Füße erhöht|fdelt|b
Pike Push-ups, Defizit|fdelt|b
Handstand-Liegestütze, an der Wand|fdelt|b
Handstand-Liegestütze, Defizit|fdelt|b
Handstand-Liegestütze, negativ|fdelt|b
Handstand-Liegestütze, freistehend|fdelt|b
Klimmzüge, weiter Griff|lats|b
Klimmzüge, enger Griff|lats|b
Klimmzüge, neutraler Griff|lats|b
Klimmzüge, mit Gewicht|lats|b
Klimmzüge, L-Sit|lats|b
Klimmzüge, Archer|lats|b
Klimmzüge, Commando|lats|b
Klimmzüge, negativ|lats|b
Klimmzüge, an Ringen|lats|b
Klimmzüge, mit Band|lats|b
Klimmzüge, Typewriter|lats|b
Klimmzüge, Kipping|lats|b
Klimmzüge, Brust zur Stange|lats|b
Klimmzüge, pausiert|lats|b
Klimmzüge, einarmig unterstützt|lats|b
Klimmzüge Untergriff, mit Gewicht|lats|b
Klimmzüge Untergriff, enger Griff|lats|b
Klimmzüge Untergriff, negativ|lats|b
Klimmzüge Untergriff, mit Band|lats|b
Latziehen (Maschine)|lats|w
Latziehen (Band)|lats|w
Latziehen, weiter Griff (Kabel)|lats|w
Latziehen, weiter Griff (Maschine)|lats|w
Latziehen, enger Griff (Kabel)|lats|w
Latziehen, Untergriff (Kabel)|lats|w
Latziehen, Untergriff (Maschine)|lats|w
Latziehen, neutraler Griff (Kabel)|lats|w
Latziehen, neutraler Griff (Maschine)|lats|w
Latziehen, einarmig (Maschine)|lats|w
Latziehen, hinter den Nacken (Kabel)|lats|w
Latziehen, kniend (Kabel)|lats|w
Latziehen, kniend (Band)|lats|w
Latziehen, V-Griff (Kabel)|lats|w
Latziehen, Seil (Kabel)|lats|w
Latziehen, Dual Handle (Kabel)|lats|w
Lat-Überzüge (Band)|lats|w
Lat-Überzüge, Seil (Kabel)|lats|w
Lat-Überzüge, Stange (Kabel)|lats|w
Lat-Überzüge, einarmig (Kabel)|lats|w
Lat-Überzüge, kniend (Kabel)|lats|w
Lat-Überzüge, vorgebeugt (Kabel)|lats|w
Lat-Überzüge, vorgebeugt (Band)|lats|w
Langhantelrudern (Smith-Maschine)|upback|w
Langhantelrudern, Untergriff|upback|w
Langhantelrudern, Untergriff (Smith-Maschine)|upback|w
Langhantelrudern, Yates|upback|w
Langhantelrudern, Pendlay|upback|w
Langhantelrudern, enger Griff|upback|w
Langhantelrudern, weiter Griff|upback|w
Langhantelrudern, weiter Griff (Smith-Maschine)|upback|w
Langhantelrudern, pausiert|upback|w
Kurzhantelrudern|upback|w
Kurzhantelrudern, beidarmig vorgebeugt|upback|w
Kurzhantelrudern, auf der Schrägbank|upback|w
Kurzhantelrudern, Kroc Row|upback|w
Kurzhantelrudern, neutraler Griff|upback|w
Kurzhantelrudern, Seal Row|upback|w
Kurzhantelrudern, Renegade Row|upback|w
Kurzhantelrudern, einarmig stehend|upback|w
Kabelrudern|upback|w
Kabelrudern, enger Griff|upback|w
Kabelrudern, weiter Griff|upback|w
Kabelrudern, einarmig|upback|w
Kabelrudern, Seil|upback|w
Kabelrudern, Untergriff|upback|w
Kabelrudern, stehend|upback|w
Kabelrudern, hoch zum Gesicht|upback|w
Kabelrudern, kniend einarmig|upback|w
Kabelrudern, neutraler Griff|upback|w
Rudermaschine|upback|w
Rudermaschine, einarmig|upback|w
Rudermaschine, hoher Zug|upback|w
Rudermaschine, tiefer Zug|upback|w
Rudermaschine, brustgestützt|upback|w
Rudermaschine, Untergriff|upback|w
Rudermaschine, neutraler Griff|upback|w
T-Bar-Rudern (Landmine)|upback|w
T-Bar-Rudern (Maschine)|upback|w
T-Bar-Rudern, enger Griff (Landmine)|upback|w
T-Bar-Rudern, enger Griff (Maschine)|upback|w
T-Bar-Rudern, weiter Griff (Landmine)|upback|w
T-Bar-Rudern, weiter Griff (Maschine)|upback|w
T-Bar-Rudern, brustgestützt (Maschine)|upback|w
Meadows Row (Landmine)|upback|w
Seal Row (Kurzhantel)|upback|w
Seal Row, enger Griff (Langhantel)|upback|w
Rudern mit Band|upback|w
Rudern mit Band, einarmig|upback|w
Rudern mit Band, stehend|upback|w
Rudern mit Band, sitzend|upback|w
Kettlebell-Rudern|upback|w
Kettlebell-Rudern, einarmig|upback|w
Kettlebell-Rudern, Gorilla Row|upback|w
Kettlebell-Rudern, Renegade Row|upback|w
Australische Klimmzüge (Schlingentrainer)|lats|b
Australische Klimmzüge, Füße erhöht (Körpergewicht)|lats|b
Australische Klimmzüge, an Ringen (Körpergewicht)|lats|b
Australische Klimmzüge, Untergriff (Körpergewicht)|lats|b
Australische Klimmzüge, einarmig (Schlingentrainer)|lats|b
Australische Klimmzüge, mit Gewichtsweste (Körpergewicht)|lats|b
Kreuzheben (Trap Bar)|hams|w
Kreuzheben (Kurzhantel)|hams|w
Kreuzheben (Kettlebell)|hams|w
Kreuzheben (Smith-Maschine)|hams|w
Kreuzheben, Defizit (Langhantel)|hams|w
Kreuzheben, Defizit (Trap Bar)|hams|w
Kreuzheben, pausiert (Langhantel)|hams|w
Kreuzheben, Snatch Grip (Langhantel)|hams|w
Kreuzheben, Block Pull (Langhantel)|hams|w
Kreuzheben, mit Ketten (Langhantel)|hams|w
Kreuzheben, mit Bändern (Langhantel)|hams|w
Kreuzheben, hoher Griff (Trap Bar)|hams|w
Kreuzheben, Touch and Go (Langhantel)|hams|w
Kreuzheben, Hook Grip (Langhantel)|hams|w
Sumo-Kreuzheben (Kurzhantel)|glutes|w
Sumo-Kreuzheben (Kettlebell)|glutes|w
Sumo-Kreuzheben, pausiert (Langhantel)|glutes|w
Sumo-Kreuzheben, Defizit (Langhantel)|glutes|w
Rumänisches Kreuzheben (Smith-Maschine)|hams|w
Rumänisches Kreuzheben (Kabel)|hams|w
Rumänisches Kreuzheben (Kettlebell)|hams|w
Rumänisches Kreuzheben (Trap Bar)|hams|w
Rumänisches Kreuzheben (Landmine)|hams|w
Rumänisches Kreuzheben, einbeinig (Kurzhantel)|hams|w
Rumänisches Kreuzheben, einbeinig (Kettlebell)|hams|w
Rumänisches Kreuzheben, einbeinig (Landmine)|hams|w
Rumänisches Kreuzheben, Defizit (Langhantel)|hams|w
Rumänisches Kreuzheben, Defizit (Kurzhantel)|hams|w
Rumänisches Kreuzheben, pausiert (Langhantel)|hams|w
Rumänisches Kreuzheben, einarmig (Kurzhantel)|hams|w
Rumänisches Kreuzheben, einarmig (Kettlebell)|hams|w
Kreuzheben mit gestreckten Beinen (Kurzhantel)|hams|w
Kreuzheben mit gestreckten Beinen, Defizit (Langhantel)|hams|w
Good Mornings (Smith-Maschine)|hams|w
Good Mornings (Band)|hams|w
Good Mornings, sitzend (Langhantel)|hams|w
Good Mornings, breiter Stand (Langhantel)|hams|w
Good Mornings, Safety Bar (Langhantel)|hams|w
Rack Pulls (Trap Bar)|lats|w
Rack Pulls, unterhalb der Knie (Langhantel)|lats|w
Rack Pulls, oberhalb der Knie (Langhantel)|lats|w
Hyperextensions (Maschine)|hams|b
Hyperextensions, mit Gewicht (Körpergewicht)|hams|b
Hyperextensions, 45° (Körpergewicht)|hams|b
Hyperextensions, Gesäßfokus (Körpergewicht)|hams|b
Hyperextensions, einbeinig (Körpergewicht)|hams|b
Reverse Hyperextensions (Maschine)|glutes|w
Reverse Hyperextensions (Körpergewicht)|glutes|b
Superman|hams|t
Superman, mit Armheben|hams|t
Bird Dog|hams|b
Bird Dog, mit Band|hams|b
Shrugs (Smith-Maschine)|upback|w
Shrugs (Maschine)|upback|w
Shrugs (Kabel)|upback|w
Shrugs (Trap Bar)|upback|w
Shrugs, hinter dem Rücken (Langhantel)|upback|w
Shrugs, hinter dem Rücken (Smith-Maschine)|upback|w
Shrugs, einarmig (Kurzhantel)|upback|w
Shrugs, einarmig (Kabel)|upback|w
Shrugs, Schrägbank (Kurzhantel)|upback|w
Shrugs, Overhead (Langhantel)|upback|w
Farmer's Walk (Trap Bar)|forearm|w
Farmer's Walk (Kettlebell)|forearm|w
Farmer's Walk, einarmig (Suitcase Carry) (Kurzhantel)|forearm|w
Farmer's Walk, einarmig (Suitcase Carry) (Kettlebell)|forearm|w
Farmer's Walk, Bottoms-up (Kettlebell)|forearm|w
Overhead Carry (Kurzhantel)|fdelt|w
Overhead Carry (Kettlebell)|fdelt|w
Overhead Carry, einarmig (Kurzhantel)|fdelt|w
Overhead Carry, einarmig (Kettlebell)|fdelt|w
Bizepscurls (Maschine)|biceps|w
Bizepscurls (Band)|biceps|w
Bizepscurls (Kettlebell)|biceps|w
Bizepscurls, stehend (Kurzhantel)|biceps|w
Bizepscurls, sitzend (Kurzhantel)|biceps|w
Bizepscurls, abwechselnd (Kurzhantel)|biceps|w
Bizepscurls, abwechselnd (Kettlebell)|biceps|w
Bizepscurls, einarmig (Kabel)|biceps|w
Bizepscurls, einarmig (Kurzhantel)|biceps|w
Bizepscurls, einarmig (Maschine)|biceps|w
Bizepscurls, enger Griff (Langhantel)|biceps|w
Bizepscurls, enger Griff (SZ-Stange)|biceps|w
Bizepscurls, weiter Griff (Langhantel)|biceps|w
Bizepscurls, weiter Griff (SZ-Stange)|biceps|w
Bizepscurls, Cheat Curls (Langhantel)|biceps|w
Bizepscurls, Cheat Curls (SZ-Stange)|biceps|w
Bizepscurls, Seil (Kabel)|biceps|w
Bizepscurls, liegend (Kabel)|biceps|w
Bizepscurls, hoch am Kabel|biceps|w
Bizepscurls, 21er (Langhantel)|biceps|w
Bizepscurls, 21er (SZ-Stange)|biceps|w
Bizepscurls, Tempo 4-0-1 (SZ-Stange)|biceps|w
Bizepscurls, Tempo 4-0-1 (Kurzhantel)|biceps|w
Drag Curls (Langhantel)|biceps|w
Drag Curls (SZ-Stange)|biceps|w
Drag Curls (Kurzhantel)|biceps|w
Hammercurls (Kabel)|biceps|w
Hammercurls (Kettlebell)|biceps|w
Hammercurls, Cross-Body (Kurzhantel)|biceps|w
Hammercurls, sitzend (Kurzhantel)|biceps|w
Hammercurls, abwechselnd (Kurzhantel)|biceps|w
Hammercurls, Seil (Kabel)|biceps|w
Hammercurls, Schrägbank (Kurzhantel)|biceps|w
Konzentrationscurls (Kabel)|biceps|w
Konzentrationscurls, stehend vorgebeugt (Kurzhantel)|biceps|w
Scottcurls (Kurzhantel)|biceps|w
Scottcurls (Kabel)|biceps|w
Scottcurls (Langhantel)|biceps|w
Scottcurls, einarmig (Kurzhantel)|biceps|w
Scottcurls, einarmig (Kabel)|biceps|w
Scottcurls, einarmig (Maschine)|biceps|w
Scottcurls, Untergriff eng (SZ-Stange)|biceps|w
Scottcurls, Hammergriff (Kurzhantel)|biceps|w
Schrägbank-Curls, abwechselnd (Kurzhantel)|biceps|w
Schrägbank-Curls, Hammergriff (Kurzhantel)|biceps|w
Spider Curls (SZ-Stange)|biceps|w
Spider Curls (Langhantel)|biceps|w
Spider Curls, Hammergriff (Kurzhantel)|biceps|w
Reverse Curls (Langhantel)|forearm|w
Reverse Curls (Kurzhantel)|forearm|w
Reverse Curls (Kabel)|forearm|w
Reverse Curls, Scott (SZ-Stange)|forearm|w
Zottman Curls (Kurzhantel)|biceps|w
Zottman Curls, sitzend (Kurzhantel)|biceps|w
Waiter Curls (Kurzhantel)|biceps|w
Bayesian Curls, einarmig (Kabel)|biceps|w
Bayesian Curls, Hammergriff (Kabel)|biceps|w
Trizepsdrücken (Band)|triceps|w
Trizepsdrücken, V-Griff (Kabel)|triceps|w
Trizepsdrücken, Untergriff (Kabel)|triceps|w
Trizepsdrücken, einarmig (Kabel)|triceps|w
Trizepsdrücken, einarmig Untergriff (Kabel)|triceps|w
Trizepsdrücken, Cross-Body (Kabel)|triceps|w
Trizepsdrücken, breiter Griff (Kabel)|triceps|w
Überkopf-Trizepsstrecken (SZ-Stange)|triceps|w
Überkopf-Trizepsstrecken (Band)|triceps|w
Überkopf-Trizepsstrecken (Kettlebell)|triceps|w
Überkopf-Trizepsstrecken, einarmig (Kurzhantel)|triceps|w
Überkopf-Trizepsstrecken, einarmig (Kabel)|triceps|w
Überkopf-Trizepsstrecken, sitzend (Kurzhantel)|triceps|w
Überkopf-Trizepsstrecken, sitzend (SZ-Stange)|triceps|w
Überkopf-Trizepsstrecken, Seil (Kabel)|triceps|w
Überkopf-Trizepsstrecken, kniend (Kabel)|triceps|w
Überkopf-Trizepsstrecken, liegend am Kabel|triceps|w
Stirndrücken (SZ-Stange)|triceps|w
Stirndrücken (Langhantel)|triceps|w
Stirndrücken (Kurzhantel)|triceps|w
Stirndrücken (Kabel)|triceps|w
Stirndrücken, Schrägbank (SZ-Stange)|triceps|w
Stirndrücken, Schrägbank (Kurzhantel)|triceps|w
Stirndrücken, Negativbank (SZ-Stange)|triceps|w
Stirndrücken, neutraler Griff (Kurzhantel)|triceps|w
Stirndrücken, hinter den Kopf (SZ-Stange)|triceps|w
Stirndrücken, hinter den Kopf (Kurzhantel)|triceps|w
Trizeps-Kickbacks (Kabel)|triceps|w
Trizeps-Kickbacks (Band)|triceps|w
Trizeps-Kickbacks, beidarmig (Kurzhantel)|triceps|w
Trizeps-Kickbacks, einarmig (Kabel)|triceps|w
Enges Bankdrücken (Smith-Maschine)|triceps|w
Enges Bankdrücken (Kurzhantel)|triceps|w
Enges Bankdrücken, pausiert (Langhantel)|triceps|w
Enges Bankdrücken, Board Press (Langhantel)|triceps|w
Enges Bankdrücken, Pin Press (Langhantel)|triceps|w
JM Press (Smith-Maschine)|triceps|w
Tate Press (Kurzhantel)|triceps|w
Trizepsmaschine|triceps|w
Trizepsmaschine, einarmig|triceps|w
Bankdips, mit Gewicht|triceps|b
Bankdips, Füße erhöht|triceps|b
Dips, mit Gewicht|triceps|b
Dips, an Ringen|triceps|b
Dips, negativ|triceps|b
Dips, Korean Dips|triceps|b
Dips, gerader Oberkörper|triceps|b
Handgelenk-Curls (Langhantel)|forearm|w
Handgelenk-Curls (Kabel)|forearm|w
Handgelenk-Curls (SZ-Stange)|forearm|w
Handgelenk-Curls, hinter dem Rücken (Langhantel)|forearm|w
Handgelenk-Curls, einarmig (Kurzhantel)|forearm|w
Reverse Handgelenk-Curls (Langhantel)|forearm|w
Reverse Handgelenk-Curls (Kurzhantel)|forearm|w
Reverse Handgelenk-Curls (SZ-Stange)|forearm|w
Reverse Handgelenk-Curls, einarmig (Kurzhantel)|forearm|w
Wrist Roller|forearm|w
Pinch Grip Hold|forearm|t
Hängen an der Stange, einarmig|forearm|t
Hängen an der Stange, mit Gewicht|forearm|t
Hängen an der Stange, aktiv (Schultern runter)|forearm|t
Kniebeugen (Kurzhantel)|quads|w
Kniebeugen (Kettlebell)|quads|w
Kniebeugen, Low Bar (Langhantel)|quads|w
Kniebeugen, High Bar (Langhantel)|quads|w
Kniebeugen, pausiert (Langhantel)|quads|w
Kniebeugen, pausiert (Smith-Maschine)|quads|w
Kniebeugen, Box Squat (Langhantel)|quads|w
Kniebeugen, Pin Squat (Langhantel)|quads|w
Kniebeugen, Safety Bar (Langhantel)|quads|w
Kniebeugen, Anderson (Langhantel)|quads|w
Kniebeugen, Tempo 3-1-1 (Langhantel)|quads|w
Kniebeugen, mit Ketten (Langhantel)|quads|w
Kniebeugen, Fersen erhöht (Kurzhantel)|quads|w
Kniebeugen, Fersen erhöht (Smith-Maschine)|quads|w
Kniebeugen, Sumo (Kurzhantel)|quads|w
Kniebeugen, Sumo (Kettlebell)|quads|w
Kniebeugen, Defizit (Smith-Maschine)|quads|w
Frontkniebeugen (Smith-Maschine)|quads|w
Frontkniebeugen (Kurzhantel)|quads|w
Frontkniebeugen (Kettlebell)|quads|w
Frontkniebeugen, pausiert (Langhantel)|quads|w
Frontkniebeugen, Cross-Arm (Langhantel)|quads|w
Frontkniebeugen, Doppel-Kettlebell|quads|w
Zercher Squats (Langhantel)|quads|w
Zercher Squats, pausiert (Langhantel)|quads|w
Overhead Squats (Langhantel)|quads|w
Overhead Squats (Kurzhantel)|quads|w
Overhead Squats, einarmig (Kurzhantel)|quads|w
Goblet Squats (Kettlebell)|quads|w
Goblet Squats, pausiert (Kurzhantel)|quads|w
Goblet Squats, pausiert (Kettlebell)|quads|w
Goblet Squats, Fersen erhöht (Kurzhantel)|quads|w
Goblet Squats, Fersen erhöht (Kettlebell)|quads|w
Goblet Squats, 1¼-Wiederholungen (Kurzhantel)|quads|w
Goblet Squats, 1¼-Wiederholungen (Kettlebell)|quads|w
Hackenschmidt-Kniebeugen (Langhantel)|quads|w
Hackenschmidt-Kniebeugen, enger Stand (Maschine)|quads|w
Hackenschmidt-Kniebeugen, Reverse (Maschine)|quads|w
Hackenschmidt-Kniebeugen, pausiert (Maschine)|quads|w
Belt Squat (Maschine)|quads|w
V-Squat (Maschine)|quads|w
Beinpresse, enger Stand (Maschine)|quads|w
Beinpresse, breiter Stand (Maschine)|quads|w
Beinpresse, einbeinig (Maschine)|quads|w
Beinpresse, hohe Fußposition (Maschine)|quads|w
Beinpresse, tiefe Fußposition (Maschine)|quads|w
Beinpresse, horizontal (Maschine)|quads|w
Beinpresse, pausiert (Maschine)|quads|w
Bulgarian Split Squats (Langhantel)|quads|w
Bulgarian Split Squats (Smith-Maschine)|quads|w
Bulgarian Split Squats (Kettlebell)|quads|w
Bulgarian Split Squats (Körpergewicht)|quads|b
Bulgarian Split Squats, Gesäßfokus (Kurzhantel)|quads|w
Bulgarian Split Squats, Defizit (Kurzhantel)|quads|w
Bulgarian Split Squats, Frontrack (Kettlebell)|quads|w
Split Squats (Kurzhantel)|quads|w
Split Squats (Langhantel)|quads|w
Split Squats (Smith-Maschine)|quads|w
Split Squats (Körpergewicht)|quads|b
Split Squats, vorderer Fuß erhöht (Kurzhantel)|quads|w
Ausfallschritte (Langhantel)|quads|w
Ausfallschritte (Smith-Maschine)|quads|w
Ausfallschritte (Kettlebell)|quads|w
Ausfallschritte (Körpergewicht)|quads|b
Ausfallschritte, rückwärts (Kurzhantel)|quads|w
Ausfallschritte, rückwärts (Langhantel)|quads|w
Ausfallschritte, rückwärts (Körpergewicht)|quads|b
Ausfallschritte, rückwärts (Smith-Maschine)|quads|w
Ausfallschritte, gehend (Langhantel)|quads|w
Ausfallschritte, gehend (Körpergewicht)|quads|b
Ausfallschritte, seitlich (Kurzhantel)|quads|w
Ausfallschritte, seitlich (Körpergewicht)|quads|b
Ausfallschritte, seitlich (Kettlebell)|quads|w
Ausfallschritte, Curtsy (Kurzhantel)|quads|w
Ausfallschritte, Curtsy (Körpergewicht)|quads|b
Ausfallschritte, Defizit rückwärts (Kurzhantel)|quads|w
Ausfallschritte, mit Sprung (Körpergewicht)|quads|b
Step-ups (Langhantel)|quads|w
Step-ups (Körpergewicht)|quads|b
Step-ups (Kettlebell)|quads|w
Step-ups, seitlich (Kurzhantel)|quads|w
Step-ups, seitlich (Körpergewicht)|quads|b
Step-ups, hohe Box (Kurzhantel)|quads|w
Beinstrecker (Band)|quads|w
Beinstrecker, einbeinig (Maschine)|quads|w
Beinstrecker, pausiert (Maschine)|quads|w
Sissy Squats (Maschine)|quads|b
Sissy Squats, mit Gewicht (Körpergewicht)|quads|b
Pistol Squats (Kurzhantel)|quads|b
Pistol Squats (Kettlebell)|quads|b
Pistol Squats, auf die Box (Körpergewicht)|quads|b
Kniebeugen Körpergewicht, Sprungkniebeugen|quads|b
Kniebeugen Körpergewicht, pausiert|quads|b
Kniebeugen Körpergewicht, Sumo|quads|b
Wandsitzen, mit Gewicht|quads|t
Wandsitzen, einbeinig|quads|t
Beinbeuger liegend (Kurzhantel)|hams|w
Beinbeuger liegend, einbeinig (Maschine)|hams|w
Beinbeuger sitzend, einbeinig (Maschine)|hams|w
Beinbeuger stehend (Maschine)|hams|w
Beinbeuger stehend (Kabel)|hams|w
Beinbeuger stehend (Band)|hams|w
Nordic Curls, negativ|hams|b
Nordic Curls, mit Band|hams|b
Glute-Ham Raise (Maschine)|hams|b
Glute-Ham Raise, mit Gewicht (Maschine)|hams|b
Gleit-Beincurls (Sonstiges)|hams|b
Gleit-Beincurls (Schlingentrainer)|hams|b
Gleit-Beincurls, einbeinig (Sonstiges)|hams|b
Hip Thrusts (Smith-Maschine)|glutes|w
Hip Thrusts (Kurzhantel)|glutes|w
Hip Thrusts (Band)|glutes|w
Hip Thrusts (Körpergewicht)|glutes|b
Hip Thrusts, einbeinig (Körpergewicht)|glutes|b
Hip Thrusts, einbeinig (Kurzhantel)|glutes|w
Hip Thrusts, pausiert (Langhantel)|glutes|w
Hip Thrusts, B-Stance (Langhantel)|glutes|w
Hip Thrusts, B-Stance (Kurzhantel)|glutes|w
Hip Thrusts, Tempo 2-2-1 (Langhantel)|glutes|w
Glute Bridge (Langhantel)|glutes|w
Glute Bridge (Kurzhantel)|glutes|w
Glute Bridge (Band)|glutes|w
Glute Bridge, einbeinig (Körpergewicht)|glutes|b
Glute Bridge, einbeinig (Kurzhantel)|glutes|w
Glute Bridge, Füße erhöht (Körpergewicht)|glutes|b
Glute Bridge, pausiert (Langhantel)|glutes|w
Frog Pumps|glutes|b
Frog Pumps, mit Gewicht|glutes|b
Glute Kickbacks (Maschine)|glutes|w
Glute Kickbacks (Band)|glutes|w
Glute Kickbacks (Körpergewicht)|glutes|b
Glute Kickbacks, kniend (Kabel)|glutes|w
Glute Kickbacks, kniend (Körpergewicht)|glutes|b
Glute Kickbacks, stehend (Kabel)|glutes|w
Glute Kickbacks, stehend (Band)|glutes|w
Abduktoren (Kabel)|glutes|w
Abduktoren (Band)|glutes|w
Abduktoren, vorgebeugt (Maschine)|glutes|w
Abduktoren, liegend (Körpergewicht)|glutes|b
Abduktoren, stehend (Kabel)|glutes|w
Seitliches Beinheben (Körpergewicht)|glutes|b
Seitliches Beinheben (Band)|glutes|b
Seitliches Beinheben, liegend (Körpergewicht)|glutes|b
Seitliches Beinheben, liegend (Band)|glutes|b
Seitliches Beinheben, stehend (Körpergewicht)|glutes|b
Seitliches Beinheben, stehend (Band)|glutes|b
Clamshells (Band)|glutes|b
Clamshells (Körpergewicht)|glutes|b
Cable Pull-through (Kabel)|glutes|w
Cable Pull-through (Band)|glutes|w
Adduktoren (Kabel)|quads|w
Adduktoren, einbeinig (Kabel)|quads|w
Copenhagen Plank|quads|t
Copenhagen Plank, kurzer Hebel|quads|t
Wadenheben stehend (Smith-Maschine)|calves|w
Wadenheben stehend (Langhantel)|calves|w
Wadenheben stehend (Kurzhantel)|calves|w
Wadenheben stehend, einbeinig (Kurzhantel)|calves|w
Wadenheben stehend, einbeinig (Körpergewicht)|calves|b
Wadenheben stehend, einbeinig (Maschine)|calves|w
Wadenheben stehend, pausiert (Maschine)|calves|w
Wadenheben stehend, auf der Treppe (Körpergewicht)|calves|b
Wadenheben sitzend (Langhantel)|calves|w
Wadenheben sitzend (Kurzhantel)|calves|w
Wadenheben sitzend, einbeinig (Kurzhantel)|calves|w
Wadenheben an der Beinpresse, einbeinig (Maschine)|calves|w
Donkey Calf Raises (Maschine)|calves|w
Donkey Calf Raises (Körpergewicht)|calves|b
Tibia Raises (Körpergewicht)|calves|b
Tibia Raises (Sonstiges)|calves|b
Crunches (Kurzhantel)|abs|b
Crunches (Band)|abs|b
Crunches, mit Gewicht (Körpergewicht)|abs|b
Crunches, Negativbank (Körpergewicht)|abs|b
Crunches, auf dem Gymnastikball (Körpergewicht)|abs|b
Crunches, Reverse Crunches (Körpergewicht)|abs|b
Crunches, Fahrrad-Crunches (Körpergewicht)|abs|b
Crunches, seitlich (Körpergewicht)|abs|b
Kabel-Crunches, kniend|abs|w
Kabel-Crunches, stehend|abs|w
Kabel-Crunches, schräg|abs|w
Kabel-Crunches, einarmig|abs|w
Bauchmaschine, schräg|abs|w
Sit-ups (Kurzhantel)|abs|b
Sit-ups (Medizinball)|abs|b
Sit-ups, Negativbank (Körpergewicht)|abs|b
Sit-ups, mit Gewicht (Kurzhantel)|abs|b
Sit-ups, mit Gewicht (Medizinball)|abs|b
Sit-ups, Butterfly (Körpergewicht)|abs|b
Sit-ups, mit Wurf (Medizinball)|abs|b
Beinheben hängend, Knie anziehen|abs|b
Beinheben hängend, Zehen zur Stange|abs|b
Beinheben hängend, Knie zu Ellbogen|abs|b
Beinheben hängend, seitlich|abs|b
Beinheben hängend, mit Gewicht|abs|b
Beinheben hängend, Windscheibenwischer|abs|b
Beinheben hängend, L-Sit hängend|abs|b
Beinheben liegend (Kurzhantel)|abs|b
Beinheben liegend, Negativbank (Körpergewicht)|abs|b
Beinheben liegend, Flutter Kicks (Körpergewicht)|abs|b
Beinheben liegend, Scissor Kicks (Körpergewicht)|abs|b
Beinheben am Dip-Barren (Körpergewicht)|abs|b
Beinheben am Dip-Barren (Maschine)|abs|b
Beinheben am Dip-Barren, Knie angezogen (Körpergewicht)|abs|b
Unterarmstütz, mit Gewicht|abs|t
Unterarmstütz, RKC|abs|t
Unterarmstütz, auf dem Gymnastikball|abs|t
Unterarmstütz, Shoulder Taps|abs|t
Unterarmstütz, Up-Down|abs|t
Unterarmstütz, Beinheben|abs|t
Unterarmstütz, Body Saw|abs|t
Seitstütz, mit Hüftheben|abs|t
Seitstütz, Star Plank|abs|t
Seitstütz, mit Rotation|abs|t
Hollow Hold, Hollow Rocks|abs|t
L-Sit|abs|t
L-Sit, am Barren|abs|t
L-Sit, auf dem Boden|abs|t
Ab Wheel Rollouts (Langhantel)|abs|b
Ab Wheel Rollouts, kniend (Sonstiges)|abs|b
Ab Wheel Rollouts, stehend (Sonstiges)|abs|b
Russian Twists (Kurzhantel)|abs|b
Russian Twists (Medizinball)|abs|b
Russian Twists (Kettlebell)|abs|b
Russian Twists, mit Gewicht (Körpergewicht)|abs|b
Holzhacker (Band)|abs|w
Holzhacker (Medizinball)|abs|w
Holzhacker (Kurzhantel)|abs|w
Holzhacker, hoch zu tief (Kabel)|abs|w
Holzhacker, hoch zu tief (Band)|abs|w
Holzhacker, tief zu hoch (Kabel)|abs|w
Holzhacker, tief zu hoch (Band)|abs|w
Holzhacker, kniend (Kabel)|abs|w
Pallof Press (Band)|abs|w
Pallof Press, kniend (Kabel)|abs|w
Pallof Press, kniend (Band)|abs|w
Pallof Press, halbkniend (Kabel)|abs|w
Pallof Press, halbkniend (Band)|abs|w
Pallof Press, mit Rotation (Kabel)|abs|w
Pallof Press, mit Rotation (Band)|abs|w
Pallof Press, Überkopf (Kabel)|abs|w
Pallof Press, Überkopf (Band)|abs|w
Dead Bug (Kurzhantel)|abs|b
Dead Bug (Band)|abs|b
Dragon Flag|abs|b
Dragon Flag, negativ|abs|b
Dragon Flag, Knie gebeugt|abs|b
Mountain Climbers, Cross-Body|abs|t
Mountain Climbers, langsam|abs|t
V-Ups (Medizinball)|abs|b
V-Ups, Tuck-ups (Körpergewicht)|abs|b
Seitbeugen (Kurzhantel)|abs|w
Seitbeugen (Kabel)|abs|w
Seitbeugen (Kettlebell)|abs|w
Seitbeugen, einarmig (Kurzhantel)|abs|w
Seitbeugen, einarmig (Kabel)|abs|w
Seitbeugen, einarmig (Kettlebell)|abs|w
Landmine-Rotation|abs|w
Landmine-Rotation, kniend|abs|w
Toes to Bar|abs|b
Umsetzen (Kurzhantel)|glutes|w
Umsetzen (Kettlebell)|glutes|w
Umsetzen, Power Clean (Kurzhantel)|glutes|w
Umsetzen, Hang Clean (Langhantel)|glutes|w
Umsetzen, Hang Clean (Kurzhantel)|glutes|w
Umsetzen, Hang Power Clean (Langhantel)|glutes|w
Umsetzen, Muscle Clean (Langhantel)|glutes|w
Umsetzen, Squat Clean (Langhantel)|glutes|w
Umsetzen, einarmig (Kurzhantel)|glutes|w
Umsetzen, einarmig (Kettlebell)|glutes|w
Reißen (Kurzhantel)|glutes|w
Reißen (Kettlebell)|glutes|w
Reißen, Power Snatch (Langhantel)|glutes|w
Reißen, Hang Snatch (Langhantel)|glutes|w
Reißen, Hang Power Snatch (Langhantel)|glutes|w
Reißen, Muscle Snatch (Langhantel)|glutes|w
Reißen, einarmig (Kurzhantel)|glutes|w
Reißen, einarmig (Kettlebell)|glutes|w
Umsetzen und Stoßen (Langhantel)|glutes|w
Umsetzen und Stoßen, Power Clean & Push Jerk (Langhantel)|glutes|w
Stoßen (Langhantel)|glutes|w
Stoßen, Push Jerk (Langhantel)|glutes|w
Stoßen, Split Jerk (Langhantel)|glutes|w
Stoßen, Power Jerk (Langhantel)|glutes|w
High Pulls (Langhantel)|upback|w
High Pulls (Kettlebell)|upback|w
High Pulls (Kurzhantel)|upback|w
High Pulls, Snatch Grip (Langhantel)|upback|w
High Pulls, Clean Grip (Langhantel)|upback|w
Thrusters (Kurzhantel)|glutes|w
Thrusters (Kettlebell)|glutes|w
Thrusters, einarmig (Kurzhantel)|glutes|w
Thrusters, einarmig (Kettlebell)|glutes|w
Kettlebell Swings (Kurzhantel)|glutes|w
Kettlebell Swings, einarmig|glutes|w
Kettlebell Swings, American|glutes|w
Kettlebell Swings, Hand-zu-Hand|glutes|w
Turkish Get-up (Kurzhantel)|glutes|w
Turkish Get-up, halber Get-up (Kettlebell)|glutes|w
Kettlebell Snatch|glutes|w
Kettlebell Clean & Press|glutes|w
Kettlebell Clean & Press, Doppel-Kettlebell|glutes|w
Wall Balls (Medizinball)|glutes|w
Medizinball-Slams|glutes|w
Medizinball-Slams, seitlich|glutes|w
Medizinball-Würfe|glutes|w
Medizinball-Würfe, Brustpass|glutes|w
Medizinball-Würfe, rotierend gegen die Wand|glutes|w
Medizinball-Würfe, über Kopf|glutes|w
Burpees, mit Liegestütz|glutes|b
Burpees, Box Jump Burpee|glutes|b
Burpees, Bar-Facing Burpee|glutes|b
Burpees, Weitsprung (Broad Jump)|glutes|b
Burpees, ohne Sprung|glutes|b
Box Jumps (Körpergewicht)|quads|b
Box Jumps, einbeinig (Sonstiges)|quads|b
Box Jumps, seitlich (Sonstiges)|quads|b
Box Jumps, Depth Jumps (Sonstiges)|quads|b
Weitsprung aus dem Stand|quads|b
Weitsprung aus dem Stand, Serien|quads|b
Schlittenschieben|quads|c
Schlittenschieben, schwer|quads|c
Schlittenschieben, Sprint|quads|c
Schlittenziehen|hams|c
Schlittenziehen, rückwärts|hams|c
Schlittenziehen, Hand-über-Hand|hams|c
Battle Ropes|fdelt|t
Battle Ropes, Wellen abwechselnd|fdelt|t
Battle Ropes, Doppelwellen|fdelt|t
Battle Ropes, Slams|fdelt|t
Sandsack-Tragen|glutes|c
Sandsack-Tragen, Bärenumarmung|glutes|c
Sandsack-Tragen, Schulter|glutes|c
Sandsack-Ausfallschritte|quads|w
Sandsack-Ausfallschritte, gehend|quads|w
Sandsack-Ausfallschritte, auf der Schulter|quads|w
Sandsack-Ausfallschritte, rückwärts|quads|w
Sandsack auf die Schulter|glutes|w
Reifen umdrehen|glutes|w
Laufband, Steigung gehen (Maschine)||c
Laufband, Intervalle (Maschine)||c
Laufband, Sprint (Maschine)||c
Laufen, Intervalle||c
Laufen, Tempolauf||c
Laufen, Bergsprints||c
Laufen, Trail||c
Radfahren (Maschine)||c
Radfahren (Sonstiges)||c
Radfahren, Spinning (Maschine)||c
Radfahren, Intervalle (Maschine)||c
Radfahren, Rennrad (Sonstiges)||c
Radfahren, Mountainbike (Sonstiges)||c
Rudergerät, Intervalle (Maschine)||c
Rudergerät, Sprint 500 m (Maschine)||c
Crosstrainer, Intervalle (Maschine)||c
Treppensteiger (Maschine)||c
Treppensteiger, Intervalle (Maschine)||c
Air Bike (Maschine)||c
Air Bike, Intervalle (Maschine)||c
Air Bike, Sprint (Maschine)||c
Ski-Ergometer (Maschine)||c
Ski-Ergometer, Intervalle (Maschine)||c
Schwimmen, Kraul||c
Schwimmen, Brust||c
Schwimmen, Rücken||c
Schwimmen, Delfin||c
Wandern||c
Wandern, mit Rucksack (Rucking)||c
Seilspringen, Double Unders||t
Seilspringen, einbeinig||t
Hampelmänner||t
Shadow Boxing||t
Shadow Boxing, mit Gewichten||t
Rudern am Schlingentrainer|upback|b
Rudern am Schlingentrainer, einarmig|upback|b
Rudern am Schlingentrainer, Y-Fly|upback|b
Liegestütze am Schlingentrainer|chest|b
Liegestütze am Schlingentrainer, Fliegende|chest|b
Schlingentrainer-Beincurls|hams|b
Schlingentrainer-Beincurls, einbeinig|hams|b
Schlingentrainer-Pike|abs|b
Schlingentrainer-Pike, Knie anziehen|abs|b
Muscle-ups|lats|b
Muscle-ups, an Ringen|lats|b
Muscle-ups, an der Stange|lats|b
Muscle-ups, Kipping|lats|b
Muscle-ups, negativ|lats|b
Muscle-ups, mit Band|lats|b
Front Lever|lats|t
Front Lever, Tuck|lats|t
Front Lever, Advanced Tuck|lats|t
Front Lever, Straddle|lats|t
Front Lever, einbeinig|lats|t
Front Lever, Rudern|upback|t
Back Lever|lats|t
Back Lever, Tuck|lats|t
Back Lever, Straddle|lats|t
Planche|fdelt|t
Planche, Tuck|fdelt|t
Planche, Advanced Tuck|fdelt|t
Planche, Straddle|fdelt|t
Planche, Lean|fdelt|t
Skin the Cat|lats|b
Skin the Cat, an Ringen|lats|b
Scapula-Klimmzüge|lats|b
Scapula-Klimmzüge, aktives Hängen|lats|b
Scapula-Liegestütze|chest|b
Scapula-Liegestütze, auf Knien|chest|b
Band Pull-aparts, Untergriff|rdelt|w
Band Pull-aparts, diagonal|rdelt|w
Band Pull-aparts, über Kopf|rdelt|w
Kelso Shrugs (Kurzhantel)|upback|w
Kelso Shrugs (Langhantel)|upback|w
Kelso Shrugs (Maschine)|upback|w
Kelso Shrugs, brustgestützt (Kurzhantel)|upback|w
Kelso Shrugs, brustgestützt (Maschine)|upback|w
Helms Row (Kurzhantel)|upback|w
High Row (Maschine)|upback|w
High Row (Kabel)|upback|w
High Row, einarmig (Maschine)|upback|w
High Row, einarmig (Kabel)|upback|w
High Row, Untergriff (Maschine)|upback|w
High Row, Untergriff (Kabel)|upback|w
Jefferson Curl (Kurzhantel)|hams|w
Jefferson Curl (Langhantel)|hams|w
Jefferson Curl (Kettlebell)|hams|w
Einbeiniges Kreuzheben (Kurzhantel)|hams|w
Einbeiniges Kreuzheben (Kettlebell)|hams|w
Einbeiniges Kreuzheben (Körpergewicht)|hams|b
Einbeiniges Kreuzheben (Landmine)|hams|w
Einbeiniges Kreuzheben, mit Stütze (Kurzhantel)|hams|w
Einbeiniges Kreuzheben, mit Stütze (Kettlebell)|hams|w
Kickstand-Kreuzheben (Kurzhantel)|hams|w
Kickstand-Kreuzheben (Langhantel)|hams|w
Kickstand-Kreuzheben (Kettlebell)|hams|w
Hip Airplane|glutes|b
Hip Airplane, mit Stütze|glutes|b
45°-Rückenstrecker (Maschine)|hams|b
45°-Rückenstrecker, Gesäßfokus (Maschine)|hams|b
45°-Rückenstrecker, mit Gewicht (Maschine)|hams|b
45°-Rückenstrecker, einbeinig (Maschine)|hams|b
Cossack Squats (Körpergewicht)|quads|b
Cossack Squats (Kurzhantel)|quads|w
Cossack Squats (Kettlebell)|quads|w
Cossack Squats, Goblet (Kurzhantel)|quads|w
Cossack Squats, Goblet (Kettlebell)|quads|w
Hindu Squats|quads|b
Cyclist Squats (Kurzhantel)|quads|w
Cyclist Squats (Langhantel)|quads|w
Cyclist Squats (Smith-Maschine)|quads|w
Cyclist Squats, Goblet (Kurzhantel)|quads|w
Spanish Squats (Band)|quads|w
Spanish Squats, mit Gewicht (Band)|quads|w
Reverse Nordic|quads|b
Reverse Nordic, mit Band|quads|b
Reverse Nordic, Teilwiederholungen|quads|b
Poliquin Step-ups (Kurzhantel)|quads|w
Poliquin Step-ups (Körpergewicht)|quads|b
Skater Squats (Körpergewicht)|quads|b
Skater Squats (Kurzhantel)|quads|b
Lateral Lunges (Körpergewicht)|quads|b
Lateral Lunges (Kurzhantel)|quads|w
Lateral Lunges (Kettlebell)|quads|w
Glute Ham Bridge|glutes|b
Glute Ham Bridge, einbeinig|glutes|b
Kniende Hüftstreckung (Kabel)|glutes|w
Kniende Hüftstreckung (Band)|glutes|w
Fire Hydrants (Körpergewicht)|glutes|b
Fire Hydrants (Band)|glutes|b
Monster Walk (Band)|glutes|t
Monster Walk, seitlich (Band)|glutes|t
Monster Walk, vorwärts (Band)|glutes|t
Monster Walk, rückwärts (Band)|glutes|t
Banded Side Steps|glutes|t
Banded Side Steps, tief|glutes|t
Banded Side Steps, über den Knien|glutes|t
Wadenheben einbeinig (Körpergewicht)|calves|b
Wadenheben einbeinig (Kurzhantel)|calves|w
Wadenheben einbeinig (Smith-Maschine)|calves|w
Wadenheben einbeinig, auf der Treppe (Körpergewicht)|calves|b
Tibialis Raises (Körpergewicht)|calves|b
Tibialis Raises (Kurzhantel)|calves|b
Tibialis Raises (Band)|calves|b
Tibialis Raises, an der Wand (Körpergewicht)|calves|b
Tibialis Raises, einbeinig (Körpergewicht)|calves|b
Eselstritte (Körpergewicht)|glutes|b
Eselstritte (Band)|glutes|b
Eselstritte, mit Gewicht (Körpergewicht)|glutes|b
Eselstritte, pulsierend (Körpergewicht)|glutes|b
Lat Prayer (Kabel)|lats|w
Lat Prayer, kniend (Kabel)|lats|w
Lat Prayer, Seil (Kabel)|lats|w
Wadenheben an der Smith-Maschine|calves|w
Wadenheben an der Smith-Maschine, sitzend|calves|w
Wadenheben an der Smith-Maschine, einbeinig|calves|w
Hüftbeuger-Heben (Körpergewicht)|abs|b
Hüftbeuger-Heben (Band)|abs|b
Hüftbeuger-Heben, Psoas-March (Körpergewicht)|abs|b
Hüftbeuger-Heben, Psoas-March (Band)|abs|b
Hüftbeuger-Heben, hängend (Körpergewicht)|abs|b
Heel Taps|abs|b
Toe Touches (Körpergewicht)|abs|b
Toe Touches (Kurzhantel)|abs|b
Stir the Pot|abs|t
Plank Jacks|abs|t
Bear Plank|abs|t
Bear Plank, Shoulder Taps|abs|t
Bear Plank, Beinheben|abs|t
Bear Crawl|glutes|t
Bear Crawl, rückwärts|glutes|t
Bear Crawl, seitlich|glutes|t
Crab Walk|triceps|t
Inchworm|glutes|b
Inchworm, mit Liegestütz|glutes|b
Kettlebell Halo|fdelt|w
Kettlebell Halo (Kurzhantel)|fdelt|w
Kettlebell Halo (Sonstiges)|fdelt|w
Kettlebell Halo, halbkniend|fdelt|w
Kettlebell Windmill|abs|w
Kettlebell Windmill, Low Windmill|abs|w
Kettlebell Goblet Carry|abs|c
Kettlebell Rack Carry|abs|c
Kettlebell Rack Carry, einarmig|abs|c
Kettlebell Rack Carry, Doppel-Kettlebell|abs|c
Waiter Walk (Kurzhantel)|fdelt|c
Waiter Walk (Kettlebell)|fdelt|c
Yoke Walk|glutes|c
Atlas Stones|glutes|w
Atlas Stones, über die Schulter|glutes|w
Atlas Stones, auf den Sockel|glutes|w
Log Press|fdelt|w
Log Press, Clean & Press|fdelt|w
Log Press, Push Press|fdelt|w
Axle Deadlift|hams|w
Viking Press (Landmine)|fdelt|w
Viking Press (Maschine)|fdelt|w
Handtrainer|forearm|w
Finger-Streckung (Band)|forearm|w
Scheiben-Pinch|forearm|t
Fat Grip Hold|forearm|t
Prowler Push|quads|c
Prowler Push, hohe Griffe|quads|c
Prowler Push, tiefe Griffe|quads|c
Kabel-Seitheben hinter dem Körper|rdelt|w
Seitheben am Schlingentrainer|sdelt|b
Brustpresse schräg (Maschine)|chest|w
Brustpresse schräg, einarmig (Maschine)|chest|w
Brustpresse schräg, konvergierend (Maschine)|chest|w
Guillotine Press (Langhantel)|chest|w
Guillotine Press (Smith-Maschine)|chest|w
Plate Press|chest|w
Plate Press, stehend|chest|w
Plate Press, liegend|chest|w
Kurzhantel-Curls auf der Schrägbank|biceps|w
Kurzhantel-Curls auf der Schrägbank, einarmig|biceps|w
Preacher Hammer Curls (Kurzhantel)|biceps|w
Preacher Hammer Curls (Kabel)|biceps|w
Kabel-Curls hinter dem Körper|biceps|w
Kabel-Curls hinter dem Körper, einarmig|biceps|w
Trizeps-Dips an der Maschine|triceps|w
Overhead-Kabel-Trizeps|triceps|w
Overhead-Kabel-Trizeps, Seil|triceps|w
Overhead-Kabel-Trizeps, einarmig|triceps|w
Overhead-Kabel-Trizeps, Stange|triceps|w
Rolling Trizeps Extensions (Kurzhantel)|triceps|w
World's Greatest Stretch|glutes|t
Katze-Kuh|hams|t
Hüftbeuger-Dehnung|quads|t
Hüftbeuger-Dehnung, Couch Stretch|quads|t
Hüftbeuger-Dehnung, kniend|quads|t
Beinbeuger-Dehnung (Körpergewicht)|hams|t
Beinbeuger-Dehnung (Band)|hams|t
Beinbeuger-Dehnung, stehend (Körpergewicht)|hams|t
Beinbeuger-Dehnung, liegend (Band)|hams|t
Brustdehnung|chest|t
Brustdehnung, an der Wand|chest|t
Brustdehnung, im Türrahmen|chest|t
Schulterkreisen (Körpergewicht)|fdelt|t
Schulterkreisen (Band)|fdelt|t
Schulterkreisen, Dislocates mit Band|fdelt|t
Deep Squat Hold|quads|t
Deep Squat Hold, mit Gewicht|quads|t
Rumpfrotation-Maschine|abs|w
Rückenstrecker-Maschine|hams|w
Glute-Kickback-Maschine|glutes|w
Glute-Kickback-Maschine, einbeinig|glutes|w
Dip-Maschine unterstützt|triceps|w
Beinpresse 45° (Maschine)|quads|w
Beinpresse 45°, enger Stand (Maschine)|quads|w
Beinpresse 45°, breiter Stand (Maschine)|quads|w
Beinpresse 45°, einbeinig (Maschine)|quads|w
Ruderzug sitzend (Kabel)|upback|w
Ruderzug sitzend, breiter Griff (Kabel)|upback|w
Ruderzug sitzend, V-Griff (Kabel)|upback|w
Herabschauender Hund|hams|t
Kindhaltung|hams|t
Taube (Hüftöffner)|glutes|t
Krieger-Position|quads|t
Krieger-Position, Krieger 1|quads|t
Krieger-Position, Krieger 2|quads|t
Krieger-Position, Krieger 3|quads|t
Sonnengruß|glutes|t
Sonnengruß, A|glutes|t
Sonnengruß, B|glutes|t
Pilates Hundred|abs|t
Pilates Roll-up|abs|b
Pilates Teaser|abs|b
Schwimmer (Pilates)|hams|t
Sprint-Intervalle||c
Sprint-Intervalle, Berg||c
Sprint-Intervalle, Laufband||c
Sprint-Intervalle, Fahrrad||c
Sprungausfallschritte|quads|b
Skater Jumps|glutes|b
Tuck Jumps|quads|b
Medizinball-Rotationswurf|abs|w
Medizinball-Rotationswurf, kniend|abs|w
Joggen||c
Joggen, locker||c
Joggen, im Wald||c
Joggen, am Strand||c
Joggen, im Schnee||c
Joggen, mit Hund||c
Joggen, mit Kinderwagen||c
Joggen, Nüchternlauf||c
Joggen, Regenerationslauf||c
Dauerlauf||c
Dauerlauf, lang||c
Dauerlauf, Grundlagenausdauer (Zone 2)||c
Dauerlauf, Fahrtspiel||c
Dauerlauf, progressiv||c
Dauerlauf, Halbmarathon-Training||c
Dauerlauf, Marathon-Training||c
Sprinttraining||c
Sprinttraining, 100 m||c
Sprinttraining, 200 m||c
Sprinttraining, 400 m||c
Sprinttraining, Bergsprint||c
Sprinttraining, Pyramide||c
Sprinttraining, fliegende Sprints||c
Sprinttraining, Treppensprints||c
Laufband-Training (Maschine)||c
Laufband-Training, 12-3-30 (Maschine)||c
Laufband-Training, Intervalle 1:1 (Maschine)||c
Laufband-Training, Rückwärts gehen (Maschine)||c
Laufband-Training, seitliches Gehen (Maschine)||c
Laufband-Training, Hill Climb (Maschine)||c
Laufband-Training, Zone 2 (Maschine)||c
Gehen||c
Gehen, zügig||c
Gehen, Spaziergang||c
Gehen, Nordic Walking||c
Gehen, Walking mit Gewichtsweste||c
Gehen, Treppen||c
Gehen, Bergauf||c
Trailrunning||c
Trailrunning, bergauf||c
Trailrunning, bergab||c
Trailrunning, Ultra||c
Crosslauf||c
Crosslauf, Gelände||c
Crosslauf, Wiese||c
Orientierungslauf||c
Orientierungslauf, Sprint||c
Orientierungslauf, Langdistanz||c
Schwimmtraining||c
Schwimmtraining, Kraul Technik||c
Schwimmtraining, Brust Technik||c
Schwimmtraining, Rücken Technik||c
Schwimmtraining, Delfin Technik||c
Schwimmtraining, Lagen||c
Schwimmtraining, Intervalle 100 m||c
Schwimmtraining, Sprints 50 m||c
Schwimmtraining, Ausdauer 1500 m||c
Schwimmtraining, mit Pullbuoy||c
Schwimmtraining, mit Flossen||c
Schwimmtraining, mit Paddles||c
Schwimmtraining, Beinschlag mit Brett||c
Schwimmtraining, Freiwasser||c
Schwimmtraining, im Meer||c
Aquajogging||c
Aquajogging, Intervalle||c
Aquajogging, Tiefwasser||c
Aquafitness||c
Aquafitness, Aqua-Zumba||c
Aquafitness, Aqua-Cycling||c
Wassergymnastik||c
Wassergymnastik, sanft||c
Radtour||c
Radtour, Stadt||c
Radtour, Gravel||c
Radtour, E-Bike||c
Radtour, Bergauf||c
Radtour, Pendeln zur Arbeit||c
Radtour, Langstrecke||c
Ergometer (Maschine)||c
Ergometer, Intervalle (Maschine)||c
Ergometer, Zone 2 (Maschine)||c
Ergometer, Sprint (Maschine)||c
Ergometer, Bergprofil (Maschine)||c
Ergometer, Liegerad (Maschine)||c
Indoor Cycling (Maschine)||c
Indoor Cycling, Kurs (Maschine)||c
Indoor Cycling, Intervalle (Maschine)||c
Indoor Cycling, Ausdauer (Maschine)||c
Indoor Cycling, Tabata (Maschine)||c
Rudern (Sonstiges)||c
Rudern, Intervalle 250 m (Maschine)||c
Rudern, 2000 m Test (Maschine)||c
Rudern, Ausdauer (Maschine)||c
Rudern, Ruderboot (Sonstiges)||c
Rudern, Kajak (Sonstiges)||c
Rudern, Kanu (Sonstiges)||c
Rudern, Stand-up-Paddling (Sonstiges)||c
Rudern, Drachenboot (Sonstiges)||c
Ellipsentrainer (Maschine)||c
Ellipsentrainer, rückwärts (Maschine)||c
Ellipsentrainer, Intervalle (Maschine)||c
Ellipsentrainer, ohne Hände (Maschine)||c
Stepper (Maschine)||c
Stepper, Intervalle (Maschine)||c
Stepper, seitlich (Maschine)||c
Treppenlauf||c
Treppenlauf, Stadion||c
Treppenlauf, Hochhaus||c
Treppenlauf, zwei Stufen auf einmal||c
Hampelmann||c
Hampelmann, Intervalle||c
Hampelmann, Seal Jacks||c
Hampelmann, Power Jacks||c
High Knees||c
High Knees, Intervalle||c
High Knees, auf der Stelle||c
Butt Kicks||c
Butt Kicks, Intervalle||c
Skater Jumps, Intervalle||c
Shuttle Runs||c
Shuttle Runs, 5-10-5||c
Shuttle Runs, Beep-Test||c
Shuttle Runs, Yo-Yo-Test||c
HIIT||c
HIIT, Tabata||c
HIIT, EMOM||c
HIIT, 20/10||c
HIIT, 40/20||c
HIIT, Pyramide||c
HIIT, Partner-HIIT||c
Zirkeltraining (Körpergewicht)||c
Zirkeltraining (Sonstiges)||c
Zirkeltraining, Stationen (Sonstiges)||c
Zirkeltraining, Bodyweight (Körpergewicht)||c
Zirkeltraining, Bootcamp (Sonstiges)||c
Bootcamp||c
Bootcamp, draußen||c
Bootcamp, Kurs||c
CrossFit-WOD||c
CrossFit-WOD, AMRAP||c
CrossFit-WOD, For Time||c
CrossFit-WOD, EMOM||c
CrossFit-WOD, Hero WOD||c
CrossFit-WOD, Chipper||c
Hyrox-Training||c
Hyrox-Training, Simulation||c
Hyrox-Training, Stationen||c
Hyrox-Training, Lauf-Intervalle||c
Boxen||c
Boxen, Sandsack||c
Boxen, Pratzen||c
Boxen, Schattenboxen||c
Boxen, Sparring||c
Boxen, Seil & Sack||c
Boxen, Technik||c
Kickboxen||c
Kickboxen, Sandsack||c
Kickboxen, Pratzen||c
Kickboxen, Sparring||c
Kickboxen, Technik||c
Muay Thai||c
Muay Thai, Sandsack||c
Muay Thai, Pratzen||c
Muay Thai, Clinch||c
Muay Thai, Technik||c
Kampfsport||c
Kampfsport, Judo||c
Kampfsport, Karate||c
Kampfsport, Taekwondo||c
Kampfsport, Brazilian Jiu-Jitsu||c
Kampfsport, Ringen||c
Kampfsport, MMA||c
Kampfsport, Krav Maga||c
Kampfsport, Kung Fu||c
Kampfsport, Aikido||c
Kampfsport, Capoeira||c
Tanzen||c
Tanzen, Zumba||c
Tanzen, Hip-Hop||c
Tanzen, Salsa||c
Tanzen, Standard||c
Tanzen, Latein||c
Tanzen, Ballett||c
Tanzen, Breakdance||c
Tanzen, Jazz Dance||c
Tanzen, Dance Fitness||c
Tanzen, Line Dance||c
Aerobic||c
Aerobic, Step-Aerobic||c
Aerobic, Low Impact||c
Aerobic, High Impact||c
Aerobic, Kurs||c
Fußball||c
Fußball, Spiel||c
Fußball, Training||c
Fußball, Futsal||c
Fußball, Bolzen||c
Basketball||c
Basketball, Spiel||c
Basketball, Training||c
Basketball, Streetball 3x3||c
Basketball, Würfe üben||c
Handball||c
Handball, Spiel||c
Handball, Training||c
Volleyball||c
Volleyball, Halle||c
Volleyball, Beachvolleyball||c
Tennis||c
Tennis, Einzel||c
Tennis, Doppel||c
Tennis, Training||c
Badminton||c
Badminton, Einzel||c
Badminton, Doppel||c
Squash||c
Squash, Spiel||c
Padel||c
Padel, Spiel||c
Tischtennis||c
Tischtennis, Spiel||c
Tischtennis, Training||c
Hockey||c
Hockey, Feldhockey||c
Hockey, Eishockey||c
Hockey, Inlinehockey||c
American Football||c
American Football, Training||c
American Football, Spiel||c
Rugby||c
Rugby, Training||c
Rugby, Spiel||c
Golf||c
Golf, 18 Loch zu Fuß||c
Golf, Driving Range||c
Klettern||c
Klettern, Bouldern||c
Klettern, Seilklettern||c
Klettern, Speed||c
Klettern, Outdoor||c
Klettern, Klettersteig||c
Skifahren||c
Skifahren, Piste||c
Skifahren, Tiefschnee||c
Skifahren, Skitour||c
Skifahren, Langlauf klassisch||c
Skifahren, Langlauf Skating||c
Snowboarden||c
Snowboarden, Piste||c
Snowboarden, Freestyle||c
Snowboarden, Splitboard-Tour||c
Schneeschuhwandern||c
Schneeschuhwandern, Tour||c
Eislaufen||c
Eislaufen, Schlittschuh||c
Eislaufen, Eisschnelllauf||c
Inlineskaten||c
Inlineskaten, Fitness||c
Inlineskaten, Speed||c
Inlineskaten, Rollschuh||c
Skateboarden||c
Skateboarden, Cruisen||c
Skateboarden, Park||c
Skateboarden, Longboard||c
Surfen||c
Surfen, Wellenreiten||c
Surfen, Kitesurfen||c
Surfen, Windsurfen||c
Surfen, Wakeboarden||c
Segeln||c
Segeln, Jolle||c
Reiten||c
Reiten, Ausritt||c
Reiten, Dressur||c
Reiten, Springen||c
Bergsteigen||c
Bergsteigen, Hochtour||c
Bergsteigen, Gipfeltour||c
Wanderung||c
Wanderung, Tagestour||c
Wanderung, Mehrtagestour||c
Wanderung, Bergwanderung||c
Wanderung, Fernwanderweg||c
Spinning-Kurs (Maschine)||c
Spinning-Kurs, 45 min (Maschine)||c
Spinning-Kurs, 60 min (Maschine)||c
Trampolin||c
Trampolin, Jumping Fitness||c
Trampolin, Freestyle||c
Hula-Hoop||c
Hula-Hoop, mit Gewicht||c
Yoga|glutes|t
Yoga, Vinyasa|glutes|t
Yoga, Power Yoga|glutes|t
Yoga, Hatha|glutes|t
Yoga, Yin|glutes|t
Yoga, Ashtanga|glutes|t
Yoga, Hot Yoga|glutes|t
Yoga, Morgenroutine|glutes|t
Pilates|abs|t
Pilates, Matte|abs|t
Pilates, Reformer|abs|t
Mobility|glutes|t
Mobility, Ganzkörper|glutes|t
Mobility, Hüfte|glutes|t
Mobility, Schultern|glutes|t
Mobility, Wirbelsäule|glutes|t
Mobility, Faszienrolle|glutes|t
Dehnen|glutes|t
Dehnen, Ganzkörper|glutes|t
Dehnen, nach dem Training|glutes|t
Dehnen, Spagat-Training|glutes|t
Dehnen, Beine|glutes|t
Dehnen, Oberkörper|glutes|t
Gartenarbeit||c
Gartenarbeit, Umgraben||c
Gartenarbeit, Holz hacken||c
Gartenarbeit, Rasen mähen||c
Schneeschaufeln||c
Schneeschaufeln, schwer||c
Spielplatz-Workout||c
Spielplatz-Workout, Calisthenics-Park||c
Spielplatz-Workout, Parkour||c
Calisthenics-Session|glutes|c
Calisthenics-Session, Skills|glutes|c
Calisthenics-Session, Ausdauer|glutes|c
Calisthenics-Session, Freestyle|glutes|c`
};
