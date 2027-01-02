# Zentrale & Formkurve – Anleitung

Zwei Apps in einer Webseite, ohne eigenen Server und ohne laufende Kosten:

- **Zentrale** (`index.html`): Home-Dock mit Uhr, Wetter, Fitness, Habits, Kalender, Smart Home, Apps, Timer, Naturklängen und Musik
- **Formkurve** (`fit/`): Personal Trainer mit Plan, Live-Training, Ernährung, Fortschritt und Coach

## 1. Kostenlos auf GitHub hosten

1. Auf github.com ein neues **öffentliches** Repo anlegen, z. B. `home-dock`. Nimm nicht `zentrale`, das Repo hast du schon. Darin liegt nur der Programmcode, keine Daten von dir.
2. „uploading an existing file“ anklicken und den **Inhalt** dieses Ordners hineinziehen (auch `css`, `fit`, `icons`, `js`). „Commit changes“.
3. Settings → Pages → Branch `main`, Ordner `/ (root)` → Save.
4. Nach etwa einer Minute läuft alles unter `https://DEINNAME.github.io/home-dock/`.

## 2. iPhone 6 Plus als Dock

1. Auf die neueste Version für das Gerät aktualisieren (iOS 12.5.x).
2. Die Adresse in **Safari** öffnen → Teilen → „Zum Home-Bildschirm“. Ab dann nur noch über das Symbol starten: Home-Bildschirm und Safari haben getrennte Speicher.
3. Einstellungen → Anzeige & Helligkeit → Automatische Sperre → **Nie**.
4. Optional: Einstellungen → Allgemein → Bedienungshilfen → **Geführter Zugriff**. Dann bleibt die App im Vordergrund.
5. Falls es ruckelt: Apps → Einstellungen → Glaseffekt → **Leicht**.

Quer und hochkant funktionieren beide. Nach drei Minuten ohne Berührung springt das Dock zur Uhr zurück, nachts dimmt es.

## 3. Alle Geräte auf demselben Stand

Melde dich auf jedem Gerät in der Zentrale bei Down an (Apps → Einstellungen → Down). Plan, Habits, Streak, Listen und Notizen gleichen sich dann von selbst ab. Sie liegen dafür in deinem eigenen Supabase-Projekt (Tabelle `zentrale_zugang`, Zeile `stand`), nur die Server-Funktion kommt daran. Mehr ist nicht nötig.

Zusätzlich kannst du eine Sicherung bei GitHub einrichten:

1. Ein zweites Repo anlegen, **privat**, z. B. `zentrale-daten` (mit README, damit es nicht leer ist).
2. github.com → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate new token
   - Repository access: *Only select repositories* → `zentrale-daten`
   - Permissions → Repository → **Contents: Read and write**
3. Auf **jedem** Gerät: Zentrale → Apps → Einstellungen → Sync: `DEINNAME/zentrale-daten` und Token eintragen.

Der Token bleibt auf dem Gerät. Gib ihn niemandem und lade ihn nirgends hoch. Fortschrittsfotos werden nie synchronisiert.

## 4. Down, Yazio und Apple-Kalender verbinden

Du trackst in **Yazio** (Essen, Wasser, Gewicht) und **Down** (Training, Habits, Tagebuch). Die Zentrale zeigt alles an, und Formkurve wertet es aus.

### 4a. Down

1. In **Down** anmelden: Profil → Konto. Hast du noch keins, erstelle dort eins.
2. In der **Zentrale**: Apps → Einstellungen → **Down**, dieselbe E-Mail und dasselbe Passwort. Das Passwort wird nicht gespeichert, nur ein Zugangs-Token auf diesem Gerät.

Solange die Zentrale offen ist, prüft sie alle 10 Sekunden, ob es Neues gibt:

- **Aus Down:** Trainings, Cardio, Habits, Tagebuch und Körpergewicht.
- **Nach Down:** abgehakte Habits, Tagebuch (Stimmung und Text), Gewicht und auf Knopfdruck der Trainingsplan mit Zielgewichten.
- Fotos aus dem Tagebuch bleiben in Down. Habits, die Down selbst abhakt, kannst du hier nicht abhaken.

Auch Down holt Änderungen beim Öffnen sofort und danach etwa alle 10 Sekunden, solange es offen ist (eingebaut am 25.12.2026, die Änderung steht in `verbindungen/down/down-schneller.patch`).

### 4b. Server-Funktion für Yazio und Apple-Kalender

Yazio und Apple erlauben keinen direkten Zugriff aus einer Webseite. Deshalb läuft eine kleine Funktion in deinem Supabase-Projekt von Down. Sie ist im kostenlosen Tarif enthalten und antwortet nur deinem eigenen Down-Konto.

**Vorher wissen:** Yazio gibt diese Schnittstelle nicht für eigene Programme frei. Sie kann jederzeit ausfallen, und eine Sperre des Kontos ist nicht auszuschließen. Nimm ein Passwort, das du nirgends sonst verwendest. Meldest du dich in Yazio nur über Apple oder Google an, brauchst du dort zuerst ein eigenes Passwort.

1. **App-spezifisches Passwort für Apple:** auf account.apple.com anmelden → „Anmeldung und Sicherheit“ → „Anwendungsspezifische Passwörter“ (manchmal „App-spezifische Passwörter“) → eins erstellen, z. B. „Zentrale“. Apple erzeugt es selbst, es sieht so aus: `xxxx-xxxx-xxxx-xxxx`. Fehlt der Punkt, ist die Zwei-Faktor-Authentifizierung aus. Dein normales Apple-Passwort funktioniert hier nicht und gehört auch nicht hierher.
2. **Secrets:** supabase.com → dein Down-Projekt → Edge Functions → **Secrets**. Lege an:

   | Name | Wert |
   |---|---|
   | `ZENTRALE_MAIL` | E-Mail deines Down-Kontos |
   | `YAZIO_MAIL` | Yazio-E-Mail |
   | `YAZIO_PASSWORT` | Yazio-Passwort |
   | `APPLE_ID` | E-Mail deiner Apple-ID |
   | `APPLE_APP_PASSWORT` | das app-spezifische Passwort aus Schritt 1 |

3. **Funktion:** Edge Functions → „Deploy a new function“ → **Via Editor**. Name genau `zentrale`. Den Beispielcode löschen, den Inhalt von `verbindungen/supabase/zentrale.ts` einfügen → „Deploy function“.
4. **Prüfen:** Zentrale → Apps → Einstellungen → Yazio und Kalender → **Verbindung prüfen**. Bei beiden sollte „Live“ stehen.

Steht dort „Nicht angemeldet“, obwohl Down verbunden ist: In den Einstellungen der Funktion die JWT-Prüfung („Verify JWT“) ausschalten. Die Funktion prüft dein Konto selbst.

Meldest du dich bei Yazio über Apple oder Google an, brauchst du dort zuerst ein eigenes Passwort („Passwort vergessen“ mit der E-Mail aus deinem Yazio-Profil).

Abschalten: die Funktion und die Secrets löschen, das app-spezifische Passwort bei Apple widerrufen. Änderst du dein Apple-Passwort, verfällt das app-spezifische, und du brauchst ein neues.

### 4c. Was dann live ist

- **Yazio:** Kalorien, Nährstoffe, Mahlzeiten, Wasser, Gewicht und Schritte. Abgeglichen wird beim Öffnen, danach alle 2 bis 5 Minuten. Einträge aus der Zentrale gehen sofort raus. Ein Tipp auf die Yazio-Karte öffnet Yazio zum Ändern.
- **Apple-Kalender:** alle iCloud-Kalender, jede Minute. Termine kannst du hier anlegen, ändern und löschen. Serientermine und Termine mit Gästen änderst du im Apple-Kalender. Kalender von Google oder Exchange, die nur auf dem iPhone eingebunden sind, liegen nicht in iCloud und fehlen deshalb.

### 4d. Falls Yazio ausfällt: Weg über Apple Health (nur lesen)

**Yazio → Apple Health → Kurzbefehl → dein privates Repo → Dock**

Auf dem iPhone, auf dem du Yazio nutzt:

1. In Yazio die Verbindung zu Apple Health einschalten und Ernährungsdaten erlauben.
2. App **Kurzbefehle** → neuer Kurzbefehl. Die Namen der Aktionen können je nach iOS-Version leicht abweichen:
   1. *Health-Messungen suchen*: Typ **Nahrungsenergie**, Startdatum ist heute → *Statistik berechnen*: **Summe**
   2. Dasselbe für **Protein**, **Kohlenhydrate**, **Gesamtfett** und **Schritte**
   3. *Datum formatieren* (aktuelles Datum), dreimal mit eigenem Format: `yyyy-MM-dd`, `yyyy-MM` und `dd-HHmm`
   4. *Text*:
      ```
      datum=[yyyy-MM-dd]
      kcal=[Summe Energie]
      protein=[Summe Protein]
      carbs=[Summe Kohlenhydrate]
      fett=[Summe Fett]
      schritte=[Summe Schritte]
      ```
   5. *Base64-codieren* (Zeilenumbrüche: keine)
   6. *Inhalte von URL abrufen*
      - URL: `https://api.github.com/repos/DEINNAME/zentrale-daten/contents/yazio/[yyyy-MM]/[dd-HHmm].txt`
      - Methode: **PUT**
      - Header: `Authorization` = `Bearer DEIN_TOKEN`
      - Anfragetext JSON: `message` = `yazio`, `content` = [Base64-Text]
3. Automation → Tageszeit → z. B. 13, 19 und 22 Uhr → den Kurzbefehl **sofort ausführen**.

Achtung: Ist die Energie in kJ eingestellt, in Health auf kcal umstellen. Wer auch `gewicht=` in den Text schreibt, spart sich das Eintragen.

Ganz ohne Verbindung: Fitness → **Yazio** → vier Zahlen eintippen.

## 5. Smart Home und Matter

Eine Webseite kann nicht direkt mit Matter-Geräten sprechen. Dafür brauchst du **Home Assistant** (kostenlos, z. B. auf einem Raspberry Pi, Mini-PC oder dauerhaft laufenden Rechner). Dort meldest du Matter, Hue, Shelly, IKEA, Tuya usw. an.

1. Home Assistant → dein Profil → Sicherheit → **Langlebiges Zugriffstoken** erstellen.
2. Zentrale → Zuhause → Verbinden: Adresse und Token eintragen, dann mit „Gerät“ Kacheln hinzufügen.

**Wichtig:** Eine https-Seite (GitHub) darf keine http-Adresse ansprechen. Du hast zwei Möglichkeiten:

- **Home Assistant über https** erreichbar machen, z. B. mit Home Assistant Cloud oder einem eigenen Zertifikat, oder
- **die Zentrale in Home Assistant hosten**: diesen Ordner nach `config/www/zentrale/` kopieren und `http://DEIN-HA:8123/local/zentrale/index.html` öffnen. Kostenlos und nur im Heimnetz, allerdings ohne Offline-Modus. Der Ordner `www` ist ohne Anmeldung lesbar, enthält aber nur Programmcode.

Einzelne Dienste ohne Home Assistant gehen als App-Kachel: App-Link (`spotify:`) oder Webhook-Adresse.

## 6. Kalender, Bilderrahmen und Klänge

- **Müllabfuhr und Termine:** Kalender → Termin. Vorlagen für Restmüll, Papier usw. sind dabei. Bietet deine Stadt den Abfuhrkalender als **.ics-Datei** an, liest du sie über „Kalenderdatei einlesen“ ein. Auch Exporte aus Google oder Apple Kalender gehen. Das ist ein einmaliges Einlesen, kein laufender Abgleich. Den Apple-Kalender verbindest du in Abschnitt 4.
- **Countdown:** Beim Termin „Countdown auf der Startseite“ einschalten.
- **Erinnerung:** Termine mit Uhrzeit melden sich mit Ton, solange die Zentrale offen ist und du sie seit dem Start einmal angetippt hast. Als Wecker ist das nicht zuverlässig genug.
- **Bilderrahmen:** Zeigt auf Wunsch auch Timer, Schlagzeilen und die Streak-Erinnerung (Apps → Aussehen). Auf die Uhr tippen, oder in den Einstellungen nach 2, 5 oder 15 Minuten automatisch.
- **Naturklänge:** Apps → Naturklänge, auf Wunsch mit Abschaltzeit.

## 7. Alltag: Überblick, Wecker, Haushalt und mehr

- **Tagesüberblick:** Auf der Startseite auf das Datum tippen. Du siehst Wetter, Termine, Training, offene Habits, Essen, Haushalt und Schlagzeilen, ab 18 Uhr mit Blick auf morgen. „Vorlesen“ liest alles vor.
- **Zeile unter dem Datum:** Sie wechselt alle 9 Sekunden zwischen dem, was gerade zählt: Warnung, Regen, Termin, Abfahrt, Essen, Haushalt, Notizen, Nachrichten. Antippen öffnet den passenden Bereich.
- **Wetter:** Auf das Wetter tippen zeigt eine bewegte Szene, die nächsten 36 Stunden, Regenradar, zehn Tage zum Aufklappen, Luftqualität, Pollen und Warnungen des Deutschen Wetterdienstes. Regen und Schnee fallen auch auf der Startseite; abschalten unter Aussehen.
- **Wecker:** Apps → Wecker, auf Wunsch mit deinem Radiosender. Startet der Sender nicht, kommt der Weckton. Der Bildschirm wird vorher langsam hell, eine Lampe aus Home Assistant kann mit hochdimmen. **Er klingelt nur, wenn die Zentrale offen ist, das iPhone am Strom hängt, laut gestellt ist und du die Zentrale seit dem letzten Start einmal angetippt hast.** Stelle für wichtige Termine zusätzlich den normalen Wecker. Wecker gelten nur auf dem Gerät, auf dem du sie anlegst.
- **Timer, Stoppuhr, Weltuhr:** Unter Apps. Mehrere Timer mit Namen laufen gleichzeitig. „Fokus“ startet nach 25 Minuten von selbst eine Pause.
- **Musik:** Eigener Bereich unten in der Leiste. Mehr in Abschnitt 9.
- **Gäste-WLAN:** Apps → Gäste-WLAN zeigt einen QR-Code. Nimm am besten das Gastnetz deines Routers, denn jeder am Dock kann ihn scannen.
- **Strompreis:** Apps → Strompreis zeigt die günstigsten Stunden. Das hilft nur mit einem dynamischen Tarif.
- **Tagesschau:** Eigener Bereich mit Ressorts, deinem Bundesland, ganzen Artikeln, Videos, der Tagesschau in 100 Sekunden, Suche und Vorlesen. Artikel merkst du dir mit dem Stern. Die Inhalte kommen von tagesschau.de und sind für die private Nutzung gedacht.
- **Haushalt:** Kalender → Haushalt. Dort liegen Essensplan (Zutaten wandern auf die Einkaufsliste), wiederkehrende Aufgaben, Routinen und Notizen.
- **Feiertage und Schulferien:** Einstellungen → Bundesland wählen, dann stehen sie im Kalender.
- **Nachts rötlich:** Einstellungen, zusammen mit der Nachtabdunklung.
- **Smart Home:** Kameras und Personen aus Home Assistant lassen sich als Kachel anlegen. „Alle Lichter aus“ erscheint, sobald eine Lampe an ist.

**Abfahrten für Bus und Bahn** kommen von Transitous, einem Projekt von Freiwilligen. Es erlaubt die Nutzung nur für quelloffene, nicht kommerzielle Projekte mit wenig Abfragen und möchte eine Kontaktmöglichkeit. Beides ist erfüllt, solange das Repo öffentlich bleibt: Die Lizenz (MIT) liegt bei, und die README verweist auf die „Issues“.

Ohne angelegte Haltestelle fragt die Zentrale dort nichts ab.

### Startseite selbst gestalten

Lange auf die Startseite drücken oder Apps → Aussehen → Startseite anordnen. Halte ein Element kurz und zieh es, wohin du willst. Ist es markiert, ziehst du es sofort. Der Punkt unten rechts ändert die Breite, Plus und Minus die Größe. „Anheften“ lässt ein Element beim Scrollen stehen. Nichts überdeckt sich: Was im Weg ist, rückt nach unten. Hoch- und Querformat haben je eine eigene Anordnung. Unter Vorlagen kommst du zurück zu zwei Spalten.

Außerdem kannst du Elemente hinzufügen und entfernen, die Uhr, Farben, Glas und Hintergrundbilder ändern und die Leiste unten sortieren. „Dieses Design sichern“ bringt alles auf deine anderen Geräte. Eigene Fotos gehen auch.

**Geburtstage** gibt es als eigenes Element. Trag sie als jährlichen Termin mit dem Geburtsdatum ein, dann steht auch das Alter dabei. Der **Wochenrückblick** erscheint Sonntagabend und am Montag.

### Sprachassistent

Apps → Assistent. Einschalten, Rufnamen wählen (voreingestellt ist „Jarvis“) und ausprobieren. Beispiele: „Öffne Radio und spiele den Sender 1Live“, „Timer auf zehn Minuten für Nudeln“, „Setze Milch auf die Einkaufsliste“, „Wie wird das Wetter morgen?“, „Was steht morgen an?“, „Guten Morgen“, „Licht Küche aus“.

„Gute Nacht“ schaltet Musik aus, nennt den ersten Termin und den Wecker und wechselt in den Bilderrahmen. Unter „Eigene Befehle“ legst du Sätze an, die mehrere Schritte starten, zum Beispiel „Trainingszeit“ für „Spiele 1LIVE und dann Timer auf 60 Minuten“. Der Assistent rechnet auch („Was ist 20 Prozent von 80?“) und zählt Tage („Wie viele Tage bis Weihnachten?“).

- **iPad oder iPhone ab iOS 14.5, in Safari geöffnet:** Die Zentrale kann selbst zuhören, auf Wunsch dauernd auf den Rufnamen, solange sie offen ist. Die Sprache wandelt dabei Apple in Text um. Als App auf dem Home-Bildschirm lässt iOS das Zuhören oft nicht zu.
- **iPhone 6 Plus (iOS 12):** Apple erlaubt Webseiten dort kein Zuhören. Tippe auf den Mikrofon-Knopf und dann auf das Mikrofon der Tastatur.
- **Mit Siri:** In der App „Kurzbefehle“ einen Kurzbefehl anlegen: „Text diktieren“, danach „URL codieren“, danach „URLs öffnen“ mit `https://DEINNAME.github.io/home-dock/?sag=` und dem codierten Text dahinter. Nenne ihn wie deinen Assistenten, dann reicht „Hey Siri, Jarvis“. Befehle, die etwas ändern, bestätigst du auf diesem Weg mit einem Tippen.

### Solarstrom (vorbereitet)

Apps → Solarstrom. Karte, Energiefluss und Ertragsprognose sind fertig, verbunden ist noch nichts. Sobald feststeht, welche App oder welcher Wechselrichter es ist, wird er unter „Verbindung einrichten“ angeschlossen. Home-Assistant-Sensoren und eine eigene JSON-Adresse gehen schon. „Beispielwerte“ zeigt, wie es aussehen wird.

## 8. Verlauf aus Hevy oder Strong mitnehmen

In Hevy oder Strong die Trainings als **CSV** exportieren, dann Formkurve → Training → Verlauf → „Verlauf aus Hevy oder Strong übernehmen“. Vor dem Übernehmen siehst du, was erkannt wurde. Fehlt eine Übung, legst du sie unter Training → Übungen → „Eigene Übung“ mit genau demselben Namen an und liest die Datei noch einmal ein. Doppelte Einheiten entstehen dabei nicht.

## 9. Musik: Radio und Spotify

### Radio

Musik → **Radio**. Über 60 geprüfte Sender liegen nach Art sortiert bereit. Mit dem Herz landet einer bei deinen Sendern, mit dem Stern merkst du dir das laufende Lied. Weitere Sender findest du über „Suchen“, nach Namen oder mit dem Link eines Senders von radio.de. radio.de bietet keine Verbindung für andere Apps an, deshalb kommen dieselben Sender aus dem offenen Verzeichnis Radio Browser.

Der **Songtitel** steckt bei vielen Sendern im Ton. Einige, zum Beispiel die Antenne-Sender, geben ihn direkt frei. Für andere wie 1LIVE oder SWR3 brauchst du die Server-Funktion aus Abschnitt 4b und die Anmeldung bei Down. Sendet ein Sender keinen Titel, siehst du nur seinen Namen.

Songcover kommen aus der offenen Suche von Apple. Dafür wird der Titel dort angefragt.

Das Radio spielt auf dem Dock selbst und stoppt, wenn du zu Formkurve wechselst oder die Zentrale schließt.

### Spotify

Die Zentrale zeigt, was gerade läuft, und steuert es: Pause, weiter, vor, zurück, Lautstärke, Gerät und Playlists. Der Ton kommt aus dem Handy, der Box oder dem Rechner, nicht aus dem Dock. Du brauchst **Spotify Premium**.

1. Auf [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard) anmelden → „Create app“. Name und Beschreibung sind frei.
2. Bei „Redirect URIs“ genau die Adresse eintragen, die unter Musik → Spotify steht, also `https://DEINNAME.github.io/home-dock/`. „Web API“ auswählen, speichern.
3. Die **Client ID** kopieren und in der Zentrale eintragen. Das „Client Secret“ brauchst du nicht, gib es nirgends ein.
4. „Mit Spotify anmelden“. **Das machst du nur einmal, auf einem Gerät, das bei Down angemeldet ist.** Alle anderen Geräte (iPad, altes iPhone) brauchen dann nur noch die Down-Anmeldung: Apps → Einstellungen → Down. Spotify ist dort von selbst verbunden.

Damit das klappt, braucht dein Supabase-Projekt einmalig einen Speicher: SQL Editor → Inhalt von `verbindungen/supabase/zentrale.sql` einfügen → „Run“. Dort liegt der Spotify-Schlüssel, erreichbar nur für die Server-Funktion aus Abschnitt 4b. Ohne Down-Anmeldung oder ohne diesen Speicher gilt die Spotify-Anmeldung wie früher nur auf dem einen Gerät.

„Überall trennen“ unter Musik → Spotify trennt alle Geräte. Ganz entziehen kannst du den Zugang auf spotify.com → Konto → Apps verwalten.

Ohne gemeinsame Anmeldung: Landet sie auf iPhone oder iPad im Browser statt in der Zentrale, erscheint dort ein Code. Kopiere ihn und füge ihn in der Zentrale unter Musik → Spotify ein.

„Kein aktives Gerät“ heißt: Öffne Spotify kurz auf dem Handy. Es schläft nach einer Weile ein, und dann kann es niemand von außen starten.

## 9a. Video: YouTube und Twitch

**Ohne Einrichtung:** Video → YouTube, Link zu einem Video oder einer Playlist einfügen. Video → Twitch, Namen eines Kanals eingeben. Gemerkte Kanäle zeigen an, ob sie live sind. Wechselst du den Bereich, läuft das Video als kleines Fenster weiter. Das Fenster kannst du an der Titelleiste verschieben.

**Konten verbinden** (einmalig, gilt für alle Geräte): Dafür brauchst du die Server-Funktion aus Abschnitt 4b in der aktuellen Fassung und die Tabelle aus `zentrale.sql`. Die Anmeldung liegt nur dort. Geräte mit Down-Anmeldung finden sie von selbst.

*YouTube* (Suche, Abos, Playlists, nur lesen):

1. Auf [console.cloud.google.com](https://console.cloud.google.com) ein Projekt anlegen und „YouTube Data API v3“ aktivieren.
2. Google Auth Platform einrichten: Nutzertyp „Extern“. Danach unter „Zielgruppe“ die App **veröffentlichen**. Im Testmodus läuft die Anmeldung nach sieben Tagen ab.
3. Clients → Client erstellen → Typ „Fernseher und Geräte mit begrenzter Eingabe“.
4. In Supabase unter Edge Functions → Secrets `GOOGLE_ID` (Client-ID) und `GOOGLE_SECRET` (Clientschlüssel) eintragen.
5. In der Zentrale: Video → Zahnrad → „Mit YouTube verbinden“. Den Code am Handy auf google.com/device eingeben. Google warnt vor einer nicht überprüften App. Das ist deine eigene.

Google erlaubt kostenlos etwa 100 Suchen am Tag. Deine YouTube-Empfehlungen und den Verlauf gibt Google nicht heraus.

*Twitch* (Kanäle, denen du folgst): Auf [dev.twitch.tv/console/apps](https://dev.twitch.tv/console/apps) eine Anwendung registrieren, Weiterleitungs-URL `https://localhost`, Client-Typ „Öffentlich“. Die Client-ID steht in `js/video.js` als `TWID`. Dann unter Video → Zahnrad „Mit Twitch verbinden“ tippen und den Code am Handy auf twitch.tv/activate eingeben. Nach 30 Tagen ganz ohne Nutzung fragt Twitch neu.

*Ohne Down:* Für YouTube reicht ein API-Schlüssel aus demselben Google-Projekt (auf deine Website und die YouTube Data API v3 beschränkt), dann ohne Abos und Playlists aus dem Konto. Twitch meldest du je Gerät an.

Werbung und Regeln kommen von YouTube und Twitch, die Zentrale nutzt deren eigene Player. Beide unterstützen sehr alte Geräte nicht mehr offiziell. Bleibt das Bild auf dem iPhone 6 Plus schwarz, nimm das iPad.

## 10. Trainer: was du einstellen kannst

**Streak:** Tippe jeden Abend zwischen 17 und 4 Uhr einmal auf die Flamme (Startseite, Fitness oder Coach). Für je sieben Abende bekommst du einen Schutz, höchstens zwei. Verpasst du einen Abend, wird er von selbst eingelöst, sonst beginnt die Flamme neu. Die Yazio-Streak daneben zählt die Tage in Folge mit Einträgen in Yazio.

**Kalorien und Nährwerte:** Es gilt immer das Tagesziel aus Yazio. Änderst du es dort, rechnet der Coach nach dem nächsten Abgleich damit (bei offenem Coach etwa alle zwei Minuten). Umgekehrt trägt der Coach ein neues Ziel in Yazio ein: unter Ernährung mit „Neu berechnen“, „± 100“ oder „Ändern“, im Wochen-Check-in oder im Chat („Setz mein Ziel auf 2.500 kcal“). Er schreibt nie ohne dein Antippen. Verbrannte Kalorien, die Yazio auf das Tagesziel aufschlägt, zeigt die Zentrale getrennt an. Unter Ernährung steht auch die Analyse der letzten sieben Tage; halb eingetragene Tage zählen nicht mit.

**Plan in Down:** Der Plan des Coachs liegt automatisch in Down unter Training. Nach jeder Einheit passt er dort die Zielgewichte an. Deine eigenen Pläne in Down bleiben unberührt; Änderungen am Coach-Plan machst du im Coach, sonst werden sie beim nächsten Anpassen überschrieben.

- **Form des Tages:** Oben im Coach. Sie entsteht aus deinem Check-in (Schlaf, Muskelkater, Energie), der Erholung, der Belastung und dem Essen von gestern. „Warum?“ zeigt die Rechnung. Es ist eine grobe Schätzung, kein medizinischer Wert.
- **Wochenaufgaben, Stufe, Kraftziele, Muskelbalance:** Unter Heute und Fortschritt. Für eine Prognose braucht ein Kraftziel vier Einheiten über zwei Wochen.
- **Chat:** Frag nach dem nächsten Gewicht, „Wann schaffe ich 100 kg Bankdrücken?“, deiner Woche oder was du noch essen kannst.
- **Körperkarte:** Training → Übungen. Tippe auf einen Muskel für passende Übungen, Umfang, Erholung und Dehnung.
- **Übungsseite:** Zeichnung mit Start und Ende, Technik, typische Fehler und ein Link zum Video bei MuscleWiki oder YouTube.
- **Auswertung:** Nach jeder Einheit (auch aus Down) vergleicht der Coach jede Übung mit dem letzten Mal und nennt das nächste Ziel. Unter Heute → Auswertung, in jeder Einheit im Verlauf oder mit der Frage „Wie war mein Training?“.
- **Ansagen:** Schreibst du das Training hier mit, liest der Coach auf Wunsch kurz vor Pausenende den nächsten Satz vor. Der Schalter steht unten im laufenden Training.
- **Feedback:** Nach dem Training fragt der Coach pro Muskel nach Erholung und Umfang. Daraus wird ab der nächsten Einheit ein Satz mehr oder weniger. Das gilt auch für Trainings aus Down.
- **Trainingsblock:** 6 bis 10 Wochen, je nach Erfahrung. Du bleibst erst weiter weg vom Limit und gehst dann näher heran, danach kommt eine leichte Woche.
- **Dehnen:** Nach dem Training gibt es eine Folge passend zu den Muskeln, die dran waren.

## Was wo liegt

| Daten | Ort |
|---|---|
| Training, Essen, Gewicht, Habits, Termine, Listen, Kacheln, Notizen, Essensplan, Haushalt, Routinen, Radiosender, Haltestellen, Video-Kanäle, Merkliste, YouTube-Schlüssel | Gerät und dein privates Repo |
| Tokens, Wetter-Ort, Fotos, Wecker, Timer, Gäste-WLAN, Videoverlauf | nur das jeweilige Gerät |
| Spotify | Client ID auf dem Gerät und im privaten Repo, dauerhafter Schlüssel in deinem Supabase-Projekt (nur für die Server-Funktion lesbar), auf den Geräten nur ein Zugang für höchstens eine Stunde |
| YouTube- und Twitch-Konto | dauerhafter Schlüssel in deinem Supabase-Projekt (nur für die Server-Funktion lesbar), auf den Geräten nur ein Zugang für wenige Stunden und die Liste deiner Abos |
| Down-Zugang | Token nur auf dem jeweiligen Gerät, Passwort nirgends |
| Yazio- und Apple-Zugang | nur als Secrets in deinem Supabase-Projekt, nie auf dem Gerät |
| Tagebuch und Apple-Termine | als Kopie auf dem Gerät, nicht im Daten-Repo |
| Abfragen nach außen | Open-Meteo und Bright Sky (gerundeter Ort), Open Food Facts (Suchbegriff), Unsplash (Bilder), Tagesschau (Nachrichten), Deutscher Wetterdienst (Radar), Apple (Titel des laufenden Lieds für das Cover), OpenHolidays (Bundesland), Radio Browser und der gewählte Sender, Transitous (Haltestelle), Spotify (nur wenn verbunden), YouTube und Twitch (nur wenn du Video nutzt), aWATTar (nur wenn du Strompreis öffnest) |

Die Übungszeichnungen stammen von Everkinetic (über wger.de, CC BY-SA 3.0), Details in `fit/img/QUELLEN.md`.

Formkurve ist eine eigenständige App und gehört nicht zu Built With Science oder MuscleWiki. Sie ersetzt keinen ärztlichen Rat.
