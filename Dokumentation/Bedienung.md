# Bedienung des Originals

Grundlage für die Modernisierung der Steuerung
([Projektziele.md](Projektziele.md)). Hier steht, **wie das Spiel 1988 bedient
wurde** — nicht, wie die Neufassung es tun soll.

**Quelle:** Das Handbuch liegt seit Sitzung 19 wortgetreu vor in
[`Referenzen/Handbuch/Handbuch-1988.md`](../Referenzen/Handbuch/Handbuch-1988.md),
ergänzt um die Symboldateien in `Referenzen/sprites/`. ✅

Die frühere Einschränkung — das Handbuch sei nur sinngemäß erfasst — ist damit
aufgehoben. Der Abgleich mit dem Assembler bleibt trotzdem die letzte Instanz
([E-002](Entscheidungen.md)): Das Handbuch beschreibt die **Absicht**, der
Quelltext das **Verhalten**. Wo sie auseinandergehen, gilt der Quelltext.

---

## Eingabegerät

**Das Spiel wird ausschließlich mit dem Joystick bedient** (Port 2). Eine
Tastenbelegung gibt es nicht — die Tastatur wird im Spiel nicht benutzt. ✅

Das ist für die Modernisierung die zentrale Tatsache: Es gibt **keine zu
übernehmende Tastenbelegung**. Die gesamte Bedienung läuft über vier Richtungen und
einen Knopf. Wir sind also frei, eine zeitgemäße Steuerung zu entwerfen, ohne
Gewohnheiten zu verletzen.

## Bildschirmaufbau

| Bereich | Inhalt |
|---|---|
| **Aktionsbereich** | obere zwei Drittel: die Spielwelt |
| **Statusbereich** | Werte und ein Textfeld in Form einer Papierrolle |
| **Symbolbereich** | drei Fenster nebeneinander, das mittlere ist das gewählte |

## Grundlegende Bedienmuster

| Vorgang | Bedienung |
|---|---|
| **Bewegen** | Joystick in die Richtung, die Landschaft scrollt mit |
| **Symbolmodus öffnen** | Feuerknopf — das mittlere Fenster blinkt, der **Gong** schlägt |
| **Symbol wählen** | Joystick links/rechts schiebt die Symbole weiter |
| **Symbol auslösen** | Feuerknopf |
| **Symbolmodus verlassen** | Joystick hoch/runter (ohne auszulösen) |
| **Menü bedienen** | hoch/runter bewegt den Farbbalken, Feuer bestätigt |
| **Menü abbrechen** | links/rechts, oder Eintrag „NICHTS WÄHLEN" in der Fußzeile |
| **Liste verlassen** | Feuer oder links/rechts („KNOPF ZUM VERLASSEN") |
| **Zahl eingeben** | hoch/runter ändert die Ziffer, links/rechts wechselt die Stelle, Feuer bestätigt. Start `00000`, Höchstwert `99999` |
| **Symbolmodus im Kampf** | Feuerknopf **2–3 Sekunden** halten |

## Wann welches Symbol verfügbar ist ✅

**Aus `ICONCHK` (NIPPON.asm), Sitzung 20.** Die Routine läuft bei jedem
Bildaufbau durch und setzt in `ICONDAT` Bit 7 (gesperrt) oder löscht es.
`MAPFLG` ist **1 in der Stadt** und **0 auf der Weltkarte** (`CITYLOAD` setzt
es, `MAPLOAD` löscht es).

| Nr. | Symbol | Bedingung im Quelltext |
|---|---|---|
| 1 | Angreifen | `MAPFLG = 0` — nur auf der Weltkarte |
| 3 | Sprechen | `MAPFLG ≠ 0` — nur in der Stadt |
| 6 | Meditieren | `INCENSE` — Weihrauch im Gepäck |
| 8 | Spruch lernen | `ARTEFAKTS+1` Bit 0 |
| 9 | Zaubern | `MSENSEI` — beim Sensei gelernt |
| 10 | Schwimmen | `SHAPE = 0` **und** `SWIM` **und** `MOMSTR` |
| 11 | Teleport | `ARTEFAKTS` Bit 7 **und** `MAPFLG = 0` |
| 13 | Infravision | `INFRA` |
| 14 | Gold sammeln | `MAPFLG ≠ 0` — nur in der Stadt |
| 15 | Zeit | `UHR` |
| 16 | Benutzen | `ARTEFAKTS AND 15` — ein benutzbarer Gegenstand |
| 19 | Verstecken | `HIDE` **und** `SHAPE = 0` **und** `ATTACKFLG = 0` |
| 20 | Öffnen | `KEY` **und** `MAPFLG ≠ 0` |

**Sieben Symbole rührt `ICONCHK` nie an** — sie sind immer verfügbar:
**Gehen (2), Ausrüstung (4), Status (5), Programm (7), Essen (12), Suchen
(17), Schlafen (18).** Das deckt sich mit dem C64-Wiki, das genau diese als
dauerhaft verfügbar beschreibt.

### Beim Spielbeginn

Ein neuer Charakter steht auf der Weltkarte, ohne Weihrauch, Artefakte, Uhr,
Schlüssel oder Magie. Dann sind **acht Symbole** verfügbar:

**1 Angreifen, 2 Gehen, 4 Ausrüstung, 5 Status, 7 Programm, 12 Essen,
17 Suchen, 18 Schlafen.**

Betritt man eine Stadt, fällt Angreifen weg, Sprechen und Gold sammeln kommen
hinzu — dann sind es neun.

### Die drei Kästen unter der Schriftrolle

Sie gehören zur Bildschirmvorlage (Zeilen 21–23, Spalten 14–26). In der
**Mitte steht das gewählte Symbol**, links und rechts das vorhergehende und
das nächste — wobei `NEXTICON` die gesperrten überspringt. Deshalb stehen
dort nicht immer drei benachbarte Nummern.

Die Fenster sind verschieden breit: das mittlere ist drei Zeichen weit und
nimmt ein ganzes Sprite auf, die äußeren sind zwei Zeichen weit und
beschneiden es — im Original, weil die Symbole seitlich **hereingleiten**
(`MOVEICON`, `SETICON`) und dabei hinter der Rolle verschwinden.

**Ausgemessen** an `Nippon_akuji.png`: Der Innenraum eines Kastens reicht von
Punkt **171 bis 189** (zwischen den Rahmenlinien auf 169 und 191), die
**Oberkante des Symbolsprites** liegt auf **173**. Das Symbol „Gehen“ steht
dort auf 173–187 und ist damit genau um 180 zentriert, die Mitte des
Innenraums. Nach unten ragt das 21 Zeilen hohe Sprite über den Kasten
hinaus, ist dort aber leer.

Nach dem C64-Wiki **blinkt das mittlere Fenster**, solange der Iconmodus
aktiv ist; den schaltet der Feuerknopf ein. Den Iconmodus haben wir noch
nicht — bei uns wählt man unmittelbar.

## Die Farben der Befehlssymbole ✅

**Gefunden in Sitzung 20.** Jedes Symbol trägt eine eigene Farbe. Sie steht
im Original in **`ICONDAT`** (`$0462`), ein Byte je Symbol:

- **untere vier Bit:** die C64-Farbe
- **Bit 7:** das Symbol ist gesperrt

`ICONOFF` setzt Bit 7 (`ORA #128`), `ICONON` löscht es mit `AND #15` — und
behält dabei die Farbe. `ICONCHK` schaltet so je nach Spielzustand frei:
Symbol 1 hängt an `MAPFLG`, 6 an `INCENSE`, 13 an `INFRA`, 15 an `UHR` und so
fort. `NEXTICON` überspringt beim Blättern die gesperrten (`BMI`) — deshalb
stehen in den drei Fenstern des Originals nicht immer drei **benachbarte**
Symbole.

### Woher die Startwerte stammen

⚠️ **Nicht aus dem Programm.** `ICONDAT` liegt im RAM bei `$0462`, und keine
Datei der Spieldisketten lädt dorthin; eine Tabelle mit den Anfangsfarben ist
im Quelltext nicht zu finden. Die Suche danach im gesamten Hauptprogramm blieb
ergebnislos.

Sie stehen aber in den Symbolbildern der Autoren: `Referenzen/sprites/`
enthält die zwanzig Symbole einzeln als GIF, und jedes trägt seine Farbe als
**Paletteneintrag 0**. `Werkzeuge/export.py` liest sie von dort.

**Gegengeprüft** an den Originalbildschirmfotos in `Referenzen/Bilder/`: Dort
sind sieben Symbole eindeutig zu erkennen; bei sechs stimmt die Farbe genau,
beim siebten (Ausrüstung) liegt sie eine Graustufe daneben. Da die
Screenshots um das 1,25-fache skaliert und dadurch farbverschoben sind, ist
das die erwartbare Genauigkeit.

| Nr. | Symbol | Farbe |
|---|---|---|
| 1, 5, 9, 10, 16, 19 | Angreifen, Status, Zaubern, Schwimmen, Benutzen, Verstecken | hellrot |
| 2, 8 | Gehen, Spruch lernen | braun |
| 3 | Sprechen | weiß |
| 4 | Ausrüstung | grau |
| 6, 14, 20 | Meditieren, Gold, Öffnen | gelb |
| 7 | Programm | hellgrün |
| 11, 13 | Teleport, Infravision | rot |
| 12 | Essen | hellblau |
| 15, 18 | Zeit, Schlafen | orange |
| 17 | Suchen | grün |

Zehn Farben auf zwanzig Symbole. In unserer Leiste werden die Symbole
deshalb **nicht mehr abgeblendet** — die Farbe ist die Information; den
gewählten hebt sein Hintergrund hervor.

## Die 20 Befehlssymbole

Vollständige Liste aus `Referenzen/sprites/`. Das Handbuch beschreibt 13 davon.

| Nr. | Symbol | Bild | Verfügbar | Beschrieben |
|---|---|---|---|---|
| 1 | **Angreifen** | — | nur auf dem Land | ✅ |
| 2 | **Gehen** | — | immer | ✅ |
| 3 | **Sprechen** | — | nur in Städten | ✅ |
| 4 | **Ausrüstung wechseln** | Schwert | immer | ✅ |
| 5 | **Status** | Kopf mit Fragezeichen | immer | ✅ |
| 6 | **Meditieren** | sitzender Buddha | nur mit Weihrauch | ✅ |
| 7 | **Programm** | Diskette | immer | ✅ (siehe unten) |
| 8 | **Spruch lernen** | — | ❓ | ❌ |
| 9 | **Zaubern** | — | ❓ | ❌ |
| 10 | **Schwimmen** | — | ❓ | ❌ |
| 11 | **Teleport** | — | ❓ | ❌ |
| 12 | **Essen** | Schale mit Stäbchen | immer | ✅ |
| 13 | **Infravision** | — | ❓ | ❌ |
| 14 | **Gold sammeln** | Goldbarren | nur in Städten | ✅ |
| 15 | **Zeit** | — | ❓ | ❌ |
| 16 | **Benutzen** | Hand mit Finger | mit benutzbarem Gegenstand | ✅ |
| 17 | **Suchen** | Landschaft unter Lupe | immer | ✅ |
| 18 | **Schlafen** | Bett | immer | ✅ |
| 19 | **Verstecken** | — | ❓ | ❌ |
| 20 | **Öffnen** | Schlüssel | nur in Städten, mit Schlüssel | ✅ |

**Die sieben nicht beschriebenen Symbole** (8–11, 13, 15, 19) betreffen durchweg
Magie und Fortbewegung: Spruch wählen, Zaubern, Schwimmen, Teleport, Infravision,
Zeit, Verstecken. Aus dem Quelltext geklärt → [Magiesystem.md](Magiesystem.md)
Abschnitt 4, **Frage D6 ist beantwortet**. ✅

## Symbol 5 „Status" ✅

**Sitzung 22.** `ICON5` zeigt ein Menü mit der Kopfzeile „ FRAGEN ZU " und
vier Einträgen (`ICON5TXT`), dann springt `ICON5JMP` über `ICON5DAT` in die
gewählte Routine.

| Eintrag | Routine | Was dasteht |
|---|---|---|
| GOLD | `ICON5R0` | „IHR BESITZT JETZT" und die Zahl mit „ GOLDSTÜCKE" |
| STATUS | `ICON5R1` | Alter, Stand, Sklaven (nur wenn welche da sind), Zustand von Waffe und Rüstung |
| GESUNDHEIT | `ICON5R2` | was einen plagt, mit „ UND" verbunden |
| WERKZEUG | `ICON5R3` | die sechs Plätze ab `TOOLS`, nur was man trägt, mit Stückzahl |

**Die zehn Stände** stehen in `LEVELTXT`, Index ist `LEVEL`:
ETA, AKINDO, ARTISAN, GAKUSHO, RONIN, SAMURAI, GOKENIN, HATAMOTO, DAIMYO,
SHOGUN.

**Die vier Zustände** eines Ausrüstungsstücks stehen in `NTEXTTXT` 12–15:
INTAKT, ABGENUTZT, BESCHÄDIGT, ZERSTÖRT. `ICON5R1` holt sie mit
`DAMAGECTR,X` plus 12. Der **Name** der Waffe steht nicht dabei — das Stück
selbst sieht man an der Ausrüstungsfigur.

**Die Gesundheit** prüft fünf Dinge in fester Reihenfolge und meldet jedes
als „IHR SEID …" (`STATPRINT` mit `STATTXT`): Hunger (`HUNGERCTR` bei null
oder darunter), Müdigkeit (`SLEEPCTR` unter null), Flüche (`CURSES`),
Krankheit (`SICKPTR`) und ein Widerstand unter 10 („IHR KÖNNTET
ERKRANKEN"). Die **Krankheit beendet die Prüfung** — `JMP STATPRINT` statt
`JSR`. „EUCH GEHT ES GUT" kommt nur, wenn gar nichts anlag.

Drei Abweichungen unserer Fassung stehen in [E-022](Entscheidungen.md).

## Die Symbole 12, 17 und 18 ✅

**Sitzung 22.**

**Essen (`ICON12`).** Der eigene Vorrat als Liste, dann die Menge, dann die
Rechnung. Drei Dinge daran sind nicht beliebig:

- **Die Nährwerte** stehen in `ICON12DAT DAT 1,2,4,6,8,12` — Stunden je
  Ration, in der Reihenfolge der Ladenliste.
- **Der angesammelte Hunger verfällt nicht zugunsten des Spielers.** `LDX
  HUNGERCTR / BPL / LDX #0 / STX HUNGERCTR` hebt einen negativen Zähler
  erst auf null, **bevor** der Nährwert dazukommt. Wer zwölf Stunden
  gehungert hat, ißt sie nicht mit einer Schale Reis weg.
- **Ausdauer verdoppelt den Nährwert, nicht die Grenze.** `ENDUPTR` steht
  fest auf 24; `LDX ENDURANCE / BEQ / ASL` verdoppelt die Ration.

Nach jedem Bissen geht es zurück in die Liste (`ICON12B JMP ICON12E`); man
ißt weiter, bis man abbricht oder satt ist. Höchstens neun Rationen auf
einmal (`CPX #10 / BCC / LDX #9`).

**Suchen (`ICON17`).** Es ruft `SEARCHEXE`, sieht sich aber nur vier der
Antworten an: Artefakt (3), Zauberspruch (4), Landkarte (8) und Statue (9).
Was `SEARCHEXE` sonst noch findet — Städte, Tore, Schiffe, Pferde —, ergibt
beim Suchen „IHR FINDET NICHTS". Das ist kein Versehen: Diese Dinge betritt
oder besteigt man mit dem Knopf (`PLAYERC`), man sucht sie nicht.

Zwei Funde stehen als **Kachel** unter der Figur und nur in einer Stadt:
`MAP EQU 25` und `KLBUDDHA EQU 20`. Die Kacheltabelle der Autoren nennt die
25 **„Schriftrolle"** — die zusammengerollte Landkarte. Artefakte und
Sprüche kommen aus `ARTPOS` und `SPELLPOS`; die fehlen uns noch
(Frage A40).

**Schlafen (`ICON18` / `ASLEEP`).** Geschlafen wird erst, wenn `SLEEPCTR`
unter acht steht — auf Vorrat schläft niemand. Sechs Stunden vergehen,
und **jede ist eine volle Stunde**: Hunger, Krankheit und Erholung laufen
mit, denn die Schleife ruft `CLOCKEXE` mit `X = 0, Y = 1`. Danach steht
der Zähler auf 24, mit Ausdauer auf 48. Drei Trefferpunkte kommen zurück,
sofern der Hungerzähler **nicht negativ** ist und keine Krankheit
vorliegt (`BMI ASLEEPH`) — und weil diese Prüfung hinter der Schleife
steht, braucht es dafür sechs Stunden Vorrat.

Ein Wachhund (`WATCHDOG`) bringt den Satz „ABER EUER HUND WACHT" und
läßt den Schlaf in einem Zehntel der Zeit abspielen. Das ist mehr als
Darstellung: In der Schleife steht `JSR JOYSTICK` und darin
`KOLLISION` — wer neben einem Gegner einschläft, wird im Schlaf
getroffen. Wer auf dem Pferd einschläft, steigt ab, und das Tier lahmt
hinterher ([E-041](Entscheidungen.md#e-041--die-vier-sondersprites-und-was-der-wachhund-wirklich-tut)).
Die schlafende Figur hat ihr eigenes Sprite, an Bord ein zweites.

## Symbol 7 „Programm" ✅

**Sitzung 22.** Das Handbuch nennt das Symbol, erklärt es aber nicht.
`ICON7TXT` in TEXTE.asm nennt die neun Einträge seines Menüs; die ersten
drei sind immer da, die übrigen sechs nur nach dem Cheatcode der Autoren
(Essen, Gehen, Schlafen — Einzelheiten in
[Originalanalyse.md](Originalanalyse.md)).

| Nr. | Eintrag | Was es tut |
|---|---|---|
| 1 | SPIEL SPEICHERN | `SAVEGAME` — nicht im Kampf, nicht in Mokuteki |
| 2 | SPIEL VERLASSEN | `WOLLEN` fragt nach, dann Kaltstart (`JMP 64738`) |
| 3 | PAUSE | Gegner und Zeichensatzanimation stehen, bis der Knopf kommt |
| 4–9 | Schattierung, Neue Position, Momentane Position, Kollision, Feinde, Poke | das Testmenü der Autoren |

**Geladen wird im Original nicht hier**, sondern allein im Hauptmenü beim
Start: `MAINMTXT` bietet „ALTES SPIEL" und „NEUES SPIEL", `OLDGAME` ruft
`CHARLOAD`. Der Grund ist die Diskette, die dafür gewechselt werden mußte.

Bei uns liegt **Speichern und Laden** auf diesem Symbol, das Verlassen
fällt weg ([E-021](Entscheidungen.md)).

**Unabhängige Bestätigung der Nummerierung:** Die Bilddateien, die das Handbuch
einbindet, tragen ihre Symbolnummer im Namen — `01Angreifen`, `02Gehen`,
`03Sprechen`, `04Ausruestung`, `05Status`, `06Meditieren`, `07Programm`,
`12Essen`, `14Gold`, `16Benutzen`, `17Suchen`, `18Schlafen`, `20Oeffnen`. Die
Lücken dieser Reihe sind **genau** 8, 9, 10, 11, 13, 15 und 19. Die oben aus
`Referenzen/sprites/` und dem Quelltext erschlossene Zuordnung ist damit aus
zweiter Quelle belegt. ✅

Das Handbuch sagt dazu selbst: „Insgesamt können Sie nach dem ersten Spielstart
über 13 Icons verfügen." Die übrigen sieben erscheinen erst, wenn die Spielfigur
die zugehörige Fähigkeit erlernt hat — ihre Bedeutung sollte der Spieler selbst
herausfinden.

**Dritte Bestätigung, diesmal abschließend:**
`Technische Doku/Icons, Menuflag.TIF` ist die **Symbolliste der Autoren
selbst** und stimmt Zeile für Zeile mit der obigen Tabelle überein — 1
Angreifen bis 20 Öffnen, einschließlich der sieben nicht beschriebenen. ✅
Einziger Unterschied in der Benennung: Symbol 8 heißt dort **„Spruch lernen"**,
nicht „Spruch wählen"; Symbol 9 „Spruch zaubern".

Dasselbe Blatt gibt die Bits des **Menü-Flags** `NMENUFLG`:

| Bit | Bedeutung |
|---|---|
| 0 | Listmodus Reihe |
| 1 | Listmodus 16 Bit |
| 2 | Listmodus Bytefolge |
| 3 | Nur Liste ausgeben (kein Wahlbalken) |
| 4 | mit Zahl aus 1-Byte-Feld |
| 5 | mit Zahl aus 2-Byte-Feld |
| 6 | Kopfzeile anwählbar (nur zusammen mit Bit 7) |
| 7 | Kopfzeile anzeigen |

Bit 3 ist der Unterschied zwischen **Menüwahl** und **Listenausgabe** aus
Abschnitt 3 des Handbuchs, Bit 6 der wählbare Kopfeintrag
„TEXT NOCHMAL SEHEN" im Gespräch. ✅

---

## Was die Befehle bewirken

### Angreifen (nur Land)

Im Angriffsmodus führt der Feuerknopf einen Schlag mit der getragenen Waffe in
Blickrichtung aus. **Gehen** bricht den Kampf ab.

Das Handbuch beschreibt den Angriffsmodus genauer, als bisher erfasst war — und
der Quelltext (`ICON1` in `ICONS.asm`) bestätigt jeden Punkt:

- **Der Angriff gilt allen zugleich.** Er wirkt „wie ein Kriegsgeschrei": auch
  bisher friedliche Gestalten nehmen den Kampf auf. Im Quelltext setzt `ICON1`
  für jede vorhandene Gestalt `SMTYP ORA #64` — das Bit, das sie zum Angreifer
  macht. ✅
- **Höchstens drei Gegner gleichzeitig.** `ICON1` zählt die Sprite-Plätze 1 bis 3
  durch (`CPX #4`). ✅
- **In der Stadt gibt es den Angriff nicht.** `ICONCHK` schaltet Symbol 0 bei
  gesetztem `MAPFLG` ab (`LDX #0 / JSR ICONOFF / LDA MAPFLG / BNE ICONCHKA`),
  und `ICONJMP` springt bei gesetztem Bit 7 in `ICONDAT` gar nicht erst hin.
  Drinnen wird überhaupt nicht gekämpft — siehe
  [Gegnerverhalten.md](Gegnerverhalten.md), „In der Stadt wird nicht
  gekämpft". ✅
- **Die Gegner werden im Textfeld aufgelistet** (`PRTYPIN` je Gestalt). Ist
  niemand da, erscheint Text 19 und der Modus beginnt gar nicht erst. ✅
- **Der Kampfplatz scrollt nicht.** Die Spielfigur löst sich aus der Bildmitte
  und läuft frei über eine Fläche von der Größe des Aktionsbereichs. Hindernisse
  gelten weiter, Feuer schadet weiter. 🟡 Im Quelltext noch nicht nachgeschlagen.
- **Flucht in eine Stadt ist möglich**, wenn auf dem Kampfplatz eine liegt.
- **Beim Abbruch über „Gehen"** werden Gold und Erfahrungspunkte abgerechnet
  (`ICON2` ruft `GOLDZU` mit `PLRTRCTR`). ✅ **Verschonte Gegner verfolgen
  weiter**, bis man sie abschüttelt oder einen neuen Kampf beginnt.
- **Treffer zeigen sich durch Aufflackern** der getroffenen Figur — auf beiden
  Seiten.

Das erklärt zugleich, warum „Gehen" außerhalb eines Kampfes nichts tut: Laut
Handbuch ist es dann „ohne Funktion" und dient nur dazu, den Symbolmodus wieder
zu verlassen. Genau das war in Sitzung 17 der Grund für einen Fehler.

### Sprechen (nur Städte)

Vor dem Gespräch wird der **Tonfall** gewählt. Sieben Möglichkeiten: ✅

```
Untertänig · Fromm · Normal · Freundlich · Gold bietend · Überlegen · Bedrohend
```

Das deckt sich mit dem Feld `answertype` in `Referenzen/Daten/towns.xml`
(dort `bestechen` = Gold bietend). Zusatzfragen erscheinen als Menü, die Kopfzeile
„TEXT NOCHMAL SEHEN" wiederholt den Haupttext.

Der ganze Ablauf, Feld für Feld, steht in
[Gespraeche.md](Gespraeche.md). Zwei Dinge daraus gehören auch hierher:
**eine Statue spricht nicht auf „Sprechen" an** — dafür ist das
Räucherstäbchen da — und ein Fluch (`CURSES` Bit 1) macht alle stumm bis auf
den Magiehändler.

### Ausrüstung wechseln (Symbol 4) ✅

**Sitzung 21, am Quelltext geklärt und umgesetzt.** `ICON4` zeigt vier
Menüpunkte aus `ICON4TXT`:

| | |
|---|---|
| WAFFE WECHSELN | die eigenen Waffen aus `WAREN[0..15]` |
| RÜSTUNG WECHSELN | die eigenen Rüstungen aus `WAREN[16..23]` |
| WAFFE ABLEGEN | `MOMWEAPON` auf 19 — und das Stück ist **weg** |
| RÜSTUNG ABLEGEN | `MOMARMOR` auf 9 — ebenso |

**Kauf und Anlegen sind zwei Schritte.** Wer beim Waffenhändler eine Klinge
kauft, besitzt sie; in der Hand hat er sie erst, wenn er hierher geht. Der
Laden rührt `MOMWEAPON` nicht an, und ohne diesen Schritt kämpft man weiter
mit bloßer Hand — bei voller Kenntnis, aber ohne Schaden und ohne
Trefferzuschlag.

Die Liste zeigt **nur, was man besitzt**: `NMENUFLG` bekommt %10000100, und
Bit 2 läßt `NMENU` für jeden Eintrag den Warenzeiger `NMENUWPTR` prüfen.

Ablegen heißt **wegwerfen**. `ICON4C` setzt `WAREN,X` auf null, bevor es
`MOMWEAPON` auf 19 stellt; das Stück liegt danach nicht herum, es ist aus
dem Spiel. Darum fragt das Original vorher nach — mit `NTEXTTXT` Stück 1,
„KNOPF DRÜCKEN", das den Joystickknopf erwartet. Unsere Bedienung hat
keinen, also nimmt sie die Frage, die `WOLLEN` im Original für genau solche
Rückfragen stellt: „WOLLT IHR WIRKLICH ?"

Was „nichts angelegt" heißt, hängt davon ab, wie es dazu kam:

| Wert | woher | Wirkung |
|---|---|---|
| Waffe 19 | `ICON4C` abgelegt, `WPNDAM` zerbrochen | kein Waffensprite, Kenntnis 3 |
| Rüstung 9 | `ICON4D` abgelegt | fünfte Ansicht, Schutz 0 |
| Rüstung 8 | `ARMDAM` zerstört | dieselbe Ansicht |

- **Nur je eine Waffe und eine Rüstung gleichzeitig** — ohne Sklaven. Siehe
  [Handel.md](Handel.md), Abschnitt 5; damit ist Frage A14 beantwortet.
- Hände und Schurz gelten als Waffe und Rüstung. **Hände werden zu 100 %
  beherrscht**, sind aber nicht wählbar, weil jede Waffe wirksamer sein soll.
- Die Farbe der Spielfigur richtet sich nach der Rüstung (`ARMCOLDTB`).

### Die Waffe an der Statusfigur ✅

**Sitzung 21.** `SETWPNSHP` legt die angelegte Waffe auf die Sprites 1 und
2 — die beiden, die `IRQB` über $D01C auf **Multicolor** schaltet, während
die fünf Rüstungssprites hires bleiben. Die beiden gemeinsamen Farben setzt
derselbe Interrupt fest: $D025 auf 9 (braun) und $D026 auf 12 (grau). Braun
sind damit alle Griffe und Schäfte, die dritte Farbe kommt je Waffe aus
`WPNCOLDT`.

Vier Tabellen beschreiben jede der sechzehn Waffen: `WPNSHPDT` die Gestalt,
`WPNCOLDT` die Farbe, `WPNXPSDT` und `WPNYPSDT` die Lage. Ab Nummer 16
unterbleibt alles — `CMP #16 / BCS SETWSHPX` —, denn die bloße Hand hat kein
Sprite.

Die Lage hängt **nicht** an der Figur, sondern steht je Waffe fest. Ein
Katana liegt darum in der linken Hand, ein Bo-Stab steht aufrecht neben ihr.
Sieben Waffen bringen ein zweites Sprite mit, erkennbar an Bit 7 von
`WPNCOLDT`; die fünf Stangenwaffen hängen es genau 21 Punkte tiefer an, also
lückenlos unter das erste, und bekommen so ihre doppelte Länge.

Drei Waffen sind die magischen Fassungen dreier gewöhnlicher: 13 zu 5
(Katana), 14 zu 12 (No-Dachi) und 15 zu 2 (Shuriken) — dieselbe Zuordnung,
die die Waffentabelle in [Kampfsystem.md](Kampfsystem.md) unabhängig davon
als „+Katana", „+No-Dachi" und „+Shuriken" führt. `SETWPNSHP` kopiert
dafür die Kenntnis — `WSKILLS+5` nach `WSKILLS+13` und so fort —, und sie
tragen dieselbe Gestalt. Wer mit dem Katana geübt hat, führt auch die
magische Fassung sicher. Sie setzen außerdem `MEQUIPFLG`, worauf der
Interrupt ihre Farbe hochzählt: Die magische Waffe schimmert.

### Status

- **Gold** — genaue Anzahl der Goldstücke.
- **Status** — Alter, gesellschaftlicher Stand, Zustand der Ausrüstung.
- **Gesundheit** — dieselben Texte wie die Meldungen über Hunger und Müdigkeit.
- **Werkzeuge** — alle Gegenstände, etwa Schlüssel und Rucksäcke.

### Programm

Spiel speichern (auf die Hauptdiskette), Spiel verlassen, Pause. Nach jedem Aufruf
des Speicherpunkts wird die bisherige Spieldauer angezeigt. Pause endet bei der
nächsten Joystickbewegung.

### Essen

- Bei Hunger erscheint **„IHR SEID HUNGRIG"**. Danach sinken die Trefferpunkte
  fortlaufend bis zum Tod.
- Nahrung wird in **Rationen** gekauft, die ein bestimmtes Gewicht haben.
- **Höchstens 20 Rationen** passen in die Taschen der Rüstung.
- **Eine Ration beendet den Hunger**, mehr verlängert die Zeit bis zum nächsten Mal.

### Schlafen

- Heilt körperliche Schäden und überbrückt die Nacht.
- **„IHR SEID MÜDE"** kündigt es an. Danach bleiben „einige NIPPON-Stunden", dann
  bricht die Figur zusammen und schläft ein.
- **Während des Aufwachens ist die Figur wehrlos.**
- Auch im Schlaf wird verdaut: einsetzender Hunger nimmt dem Schlaf seinen Nutzen.

### Weitere

- **Meditieren** — an heiligen Orten, braucht Weihrauch. Danach lässt sich mit einer
  Gottheit sprechen wie mit einem Einwohner. Kultstätten liegen versteckt.
  ✅ `ICON6` bestätigt das Handbuch und sagt genauer, wie: In der Stadt prüft es
  die nächste Gestalt auf den Spritetyp 24 (`BUDDHA`) und springt dann mit
  `JMP ICON3IN` **mitten in die Gesprächsroutine** — die Statue wird zur
  Gesprächspartnerin, mit Tonfall, Haupttext und Fragen wie jeder Einwohner.
  Außerhalb der Stadt führt derselbe Befehl zu den sechs Zeitbergen
  ([Magiesystem.md](Magiesystem.md)).
- **Gold sammeln** — auf dem Goldstapel stehen, auslösen; der Haufen verschwindet.
- **Benutzen** — Gegenstände ohne Anleitung ausprobieren. Das Handbuch rät, vorher
  zu speichern.
- **Suchen** — untersucht das Feld, auf dem die Figur steht.
- **Öffnen** — braucht einen **Einmal-Schlüssel**. Er bleibt im Schloss stecken, die
  Tür ist danach dauerhaft für jeden offen.

### Die acht letzten Symbole ✅

**Sitzung 22.** Damit sind alle zwanzig gelesen. Die Befunde, nach Symbolen:

**Gold sammeln (`ICON14`)** sieht auf das Feld, auf dem die Figur **steht**,
nicht auf das davor: `JSR RAMPOS` ohne `RIGHTPOS`. Man läuft über den Beutel
und hebt ihn dann. Der Betrag ist `(RANDOM AND 63) + 10`, also zehn bis
dreiundsiebzig Goldstücke — ein kleiner Fund, nie ein Vermögen. Danach
schreibt `LDA #GOLDSWZ / STA (ZPA),Y` die Kachel 1 (blanker Boden) an die
Stelle: Der Beutel ist fort.

Das gilt aber nur, solange der Kartenblock im Speicher bleibt. Das Original
schreibt in den Arbeitsspeicher, und wer die Gegend verläßt und
zurückkommt, findet den Beutel wieder. Bei uns bleibt er weg, solange die
Stadt offen ist — der Unterschied ist Speichersparsamkeit von 1986, kein
Entwurf.

**Öffnen (`ICON20`)** nimmt der Tür nur ihr **Sperrbit** (Bit 6), nicht ihr
Aussehen: Die Tür steht danach offen da und bleibt es. Wer zu Schiff kommt,
bekommt statt der Tür **Wasser** — eine Dschunke paßt durch keine Shoji, und
das Original löst das, indem es den Kanal gleich mitgräbt.

**Schwimmen (`ICON10`)** ist nichts anderes als die Durchdringung aus dem
Zauberwesen, mit der Kachel Wasser und ohne Zähler: `LDA #WASSER / STA
FREECHR / LDA #255 / STA FREECTR`. Es hält, bis man etwas anderes betritt —
dann löscht `FREECHK` die Freigabe von selbst.

**Verstecken (`ICON19`)** legt `RANDOM` in `HIDEFLG` und liest später nur
Bit 7. Es gelingt also in der Hälfte der Fälle, **und man erfährt nicht, in
welcher man ist**. Die Meldung „IHR VERSUCHT EUCH ZU VERSTECKEN" sagt
genau das und nicht mehr.

**Infravision (`ICON13`)** setzt `INFRAFLG`, und `SPRSHADE` überspringt
daraufhin die Verschattung: Gegner im Dunkeln werden sichtbar. Ein zweiter
Druck nimmt es zurück.

**Benutzen (`ICON16`)** und **Teleport (`ICON11`)** gehören zu den
Artefakten und stehen in [Magiesystem.md](Magiesystem.md).

**Meditieren (`ICON6`)** kostet **immer** ein Weihrauchstäbchen — `DEC
INCENSE` steht als erstes und bedingungslos, noch vor jeder Prüfung. Wer an
der falschen Stelle betet, hat das Stäbchen trotzdem verbraucht.

### Zeit (Symbol 15) ✅

**Sitzung 20.** Das Spiel zeigt Uhrzeit und Datum **nirgends ständig an** —
man fragt sie ab, mit diesem Symbol, und die Antwort erscheint in der
Schriftrolle. `ICON15` schreibt seinen Text durch `PRSTRING` in das
Textfenster der Rolle, nicht in das Statusfeld — es gibt dort keine Stelle,
an der die Uhrzeit stehen könnte.

`ICON15` setzt fünf Zeilen zusammen, aus vier Stücken von `ICN15ATXT` und
einem Monatsnamen aus `ICN15BTXT`:

```
    DIE STUNDE 14.
    DER MONAT DER
      HUNDE
HAT 5  TAGE GESEHEN
    IM JAHRE 682
```

Die Einrückungen und die zwei Leerzeichen vor „TAGE" stehen so im Original.
Die zwölf Monate sind die Tierkreiszeichen, im **Plural**: RATTEN, OCHSEN,
TIGER, HASEN, DRACHEN, SCHLANGEN, PFERDE, ZIEGEN, AFFEN, HÄHNE, HUNDE,
KEILER. Jeder trägt in der Tabelle ein oder zwei Leerzeichen vor sich — eine
von Hand gesetzte Zentrierung.

Die Zahlen schreibt `BYTEASC` mit **gelöschtem** Carry, also linksbündig und
ohne führende Nullen. Der Unterschied zum gesetzten Carry (`BYTEHEAD`, für
den Goldstand) ist allein, ob `NPSPALTE` über die weggelassenen Nullen
mitrückt; nur dann steht die Zahl rechtsbündig in fünf Stellen.

### Drei Symbole hängen am Besitz ✅

**Sitzung 20.** Weihrauch, Uhr und Schlüssel sind keine eigenen Flags,
sondern Plätze in `WAREN` (LABEL.asm 579–585):

| Platz | Ware | Freigeschaltetes Symbol |
|---|---|---|
| 43 | Säcke | — (erhöht den Nahrungsplatz, siehe [Handel.md](Handel.md)) |
| 44 | Schlüssel | 20 — Öffnen (zusätzlich nur in der Stadt) |
| 45 | Weihrauch | 6 — Meditieren |
| 46 | Uhren | 15 — Zeit |

Alle vier stehen im **Laden** (Ladentyp 4). Wer keine Uhr gekauft hat, kann
die Zeit nicht abfragen. `UHRCHK` läßt zudem gelegentlich eine Uhr
kaputtgehen (`CMP #240 / DEC UHR`) und meldet das.

---

## Charakterwerte ✅

| Kürzel | Wert |
|---|---|
| **STR** | Stärke |
| **BEW** | Beweglichkeit |
| **GES** | Gesundheit |
| **TRE** | Trefferpunkte |
| **W** | Waffenkenntnis in Prozent, je Waffe |

- Ungelernte Waffe: **25 %**, steigerbar bis **100 %**. Hände: immer 100 %.
- **Alter** steigt mit der Zeit, besonders durch jahrelange Schulungen. Bei einer
  Altersgrenze stirbt die Figur und das Spiel endet. ❓ Grenze unbekannt.
- **Gesellschaftlicher Stand** hängt von den Erfahrungspunkten ab und beeinflusst
  Entscheidungen des Programms. Ein höherer Stand macht das Spiel **schwieriger**.
  ❓ Schwellen unbekannt.
- **Abnutzung:** Waffen und Rüstungen verschleißen. Eine unbrauchbare Waffe wird
  automatisch abgelegt, oft mitten im Kampf.

Auf der Webseite werden als Aufstiegsmöglichkeiten durch Rätsel genannt: Stärke,
**Geschick**, **Magie**, Gesundheit. ❓ „Geschick" und „Magie" passen nicht zu den
vier Kürzeln im Statusfeld — entweder weitere verborgene Werte oder andere
Bezeichnungen für dieselben (Frage A15).

---

## Überlegungen zur Modernisierung

**Entschieden, siehe [E-014](Entscheidungen.md).** Der Gedanke stand hier
lange so:

> Die Symbolleiste mit drei Fenstern und seitlichem Durchschieben war eine Lösung für
> das Fehlen einer Maus. Zwanzig Befehle durchzuschieben, um an den richtigen zu
> kommen, kostet Zeit und ist der offensichtlichste Kandidat für eine Überarbeitung —
> etwa als Leiste aller Symbole mit direktem Anklicken und zusätzlichen Tastenkürzeln.
>
> Zugleich ist diese Leiste ein Stück Gestaltungsidentität des Spiels. Mein Vorschlag
> wäre deshalb, die Symbole beizubehalten und nur den Zugriff darauf zu ändern.

Eine Weile lang war genau das umgesetzt: alle zwanzig Symbole in einer
eigenen Leiste, direkt anklickbar. Es blieb dabei, daß der Satz oben recht
behielt — die drei Fenster **sind** Gestaltungsidentität, und zwei Anzeigen
derselben Sache nebeneinander waren eine zu viel. Geblieben ist der Zugriff:
Maus und Tastatur statt Joystick, mit dem Namen des Befehls in der Rolle.

Der lange Knopfdruck im Kampf (2–3 Sekunden) ist ein Behelf, weil nur ein Knopf zur
Verfügung stand. Heute kann das eine eigene Taste sein.

Die Zahleneingabe Ziffer für Ziffer mit dem Joystick dürfte unstrittig durch
Tastatureingabe zu ersetzen sein.


---

## Wie das Original wirklich aussah ✅

**Damit ist Frage D8 beantwortet.** In `Referenzen/Bilder/` liegen seit
Sitzung 20 Bildschirmfotos des laufenden Spiels, von TS beigesteuert — die
Quelle, die der Frage fehlte.

### Die Statusfigur

Sie steht **rechts unten** und ist **24 × 48 Punkte** groß — ein Sprite
breit, und von Bildzeile 120 bis 167. Sie besteht aus **fünf
hires-Sprites**, die `SETASHP` auf die Plätze 0 und 4–7 legt; die Waffe
kommt getrennt dazu, auf den Multicolor-Plätzen 1 und 2 (`SETWSHP`, mit
eigenen Positionstabellen `WPNXPSDT` / `WPNYPSDT`).

⚠️ **Zwei Fehler unserer Umsetzung, Sitzung 20 berichtigt.**

Erstens las `export.py` die Fünf als **Multicolor**. Sie sind aber hires:
`Datenverteilung PseudoVICS.TIF` sagt für den Displaybereich ausdrücklich
„8 Sprites (1,5,6,7,8=hires/2,3,4=multi)“, und `SETASHP` belegt genau die
hires-Plätze. Jedes Byte trägt also acht Punkte, nicht vier Doppelpunkte —
bei der falschen Lesart zerfiel die Figur in verstreute Einzelpunkte.

Zweitens lagen die Teile gleichmäßig um 9 Punkte versetzt, was 57 Punkte
Höhe ergab. Am Foto abgelesen sind die Versätze **0, 9, 18, 25, 33**, und
damit stimmt die Höhe von 48: Kopfbedeckung 0–8, Rumpf mit Armen 11–27,
Hüfte 26–32, Beine 33–47.

Die fünf Gruppen zeigen nacheinander vier Rüstungen und die unbekleidete
Figur. `test/aufbau.test.ts` hält die Maße fest.

✅ **Der Kopf ist kein Sprite** (damit ist Frage D9 beantwortet). Er steht
im Statusbereich-Zeichensatz als **Zeichen 91 und 92** — zwei Hälften eines
runden Kopfes, der über eine Zeichengrenze läuft. Ebenso sind Hände (93/94)
und Füße (95–98) Zeichengrafik, nicht Sprites.

Das erklärt, warum `Editor1b/armors` nur Kopfbedeckung, Rumpf, Hüfte und
Beine enthält: Die Sprites tragen die **Rüstung**, der Zeichensatz trägt den
**Körper**. Deshalb mußte die Rüstung nicht für jede Haltung neu gezeichnet
werden. Sprite 3 ist übrigens die flackernde magische Waffe (`MEQUIPIRQ`).

🟡 In unserer Umsetzung fehlt der Kopf daher noch — wir zeichnen nur die
Sprites aus `armors`. Der Zeichensatz ist jetzt erschlossen, aber nicht
eingebaut.

Zwei Stufen sind auf den Fotos zu sehen: der Anfangszustand mit bloßem
Lendenschurz (`Nippon_akuji.png`) und eine gekleidete Stufe mit Gewand,
Gürtel und Kopfband (`nipasleepbud.png`). Die **Waffe wird mitgezeichnet**:
`SETWPNSHP` setzt das Sprite der angelegten Waffe neben die Figur, `SETARMSHP`
das der Rüstung.

### Die Statusbalken ✅

Links unten stehen die Werte als **senkrechte Balken**, und die Beschriftung
darunter läuft **senkrecht** — je ein Buchstabe pro Zeile, von oben nach
unten gelesen. Auf den deutschen Fotos sind es vier: **STR, BEW, GES, TRE**.

**Sitzung 20, am Quelltext geklärt.** `ABALKEN` und `SETBALKEN` in
NIPPON.asm geben alles vor:

| | |
|---|---|
| Werte | `MOMABIL[0..4]` — STR, AGI (BEW), HLH (GES), HTP (TRE), WIT |
| Der fünfte Balken | nur wenn `MSENSEI` gesetzt ist, also nach dem Sensei-Kauf |
| Spalten | `SETBALKDT DAT 0,1,2,3,5` — Spalte 4 bleibt leer |
| Zeilen | 14 bis 20 der Bildschirmvorlage, also sieben Zeichen hoch |
| Höchstwert | 48, in `SETBALKEN` hart gekappt (`CMP #48 / BCC`) |
| Zeichen | `BALKENCHR` = 99: 99 leer, 100–107 ein bis acht Punkte hoch |
| Farben | das unterste Zeichen 2 (rot), alle darüber 5 (grün) |
| Beschriftung | Zeichen 120–126 (S T R B G E W) in den Vorlagenzeilen 21–23 |

Ein Balken ist also ein Zeichen breit und 56 Punkte hoch, trägt aber nur 48
Einheiten: das oberste Zeichen bleibt immer leer. Für den fünften Balken ist
in der Vorlage **keine** Beschriftung gesetzt — er steht unbeschriftet da.

Daß der unterste Abschnitt rot ist, ist kein Zufall: Er ist genau acht
Einheiten hoch, und wer darauf zurückfällt, steht kurz vor dem Ende.

### Die Waffenkenntnis unten rechts ✅

Unter der Ausrüstungsfigur steht auf jedem Foto ein grünes **`W: 25%`** bis
**`W: 100%`**. Das ist `MOMSKILL`, die
Kenntnis mit der gerade **angelegten** Waffe.

`PRSKILL` in PROCS.asm schreibt dafür vier Zeichen ab `VRAM3+955`, also
Zeile 23 ab Spalte 35, in Farbe 13; `PRSKILLDT` hält die vier möglichen
Zeichenfolgen bereit: `: 25`, `: 50`, `: 75`, `:100`. Das `W` in Spalte 34
und das `%` in Spalte 39 stehen fest in der Bildschirmvorlage.

Es gibt also genau **vier Stufen**. `MOMSKILL` ist `WSKILLS[MOMWEAPON]`, und
`WSKILLS` wächst beim Sensei (`SHOP3`) bis höchstens 3 — darüber lehnt er ab.

### Weiteres auf den Fotos
- Die Textrolle ist eine gezeichnete **Schriftrolle mit eingerollten Enden**,
  nicht ein schlichtes Rechteck.
- Es sind jeweils nur **drei Symbole** sichtbar — die Leiste zeigt also
  einen Ausschnitt, nicht alle zwanzig.
- Der große Buddha sitzt zwischen **zwei Opferschalen** — genau den Kacheln,
  die laut [Datenformate.md](Datenformate.md) animiert sind.


---

## Der Bildschirmaufbau, vermessen ✅

**Sitzung 20.** Aus drei Quellen, die sich gegenseitig stützen: den
Rasterzeilen in `INTERRUPTS.asm`, dem Blatt
`Technische Doku/Datenverteilung PseudoVICS.TIF` und der Ausmessung von
`Referenzen/Bilder/Nippon_akuji.png` Punkt für Punkt.

### Die drei Bereiche

Das Spiel schaltet den Bildschirm zweimal je Bild um. `IRQSET` setzt die
Rasterzeilen **0**, **157** (`IRQWERT`) und **221**. Die erste sichtbare
Bildzeile des C64 ist Raster 51, also liegen die Grenzen bei Bildzeile
**106** und **170**:

| Bereich | Bildzeilen | PseudoVICS |
|---|---|---|
| **Scrollfeld** (Karte) | 0–105 | `V1`, 13 Zeilen, 8 Multicolorsprites |
| **Displaybereich** (Text, Figur, Balken) | 106–169 | `V2`, 40 Spalten, 8 Sprites |
| **Iconbereich** (Symbole) | 170–199 | `V3`, 40 Spalten, 6 Hiressprites |

Jeder Bereich hat **seinen eigenen Satz Sprites** — daher die drei Tabellen
`V1`, `V2`, `V3` im Speicher. Was im Kartenfeld ein Gegner ist, ist im
Displaybereich ein Stück der Statusfigur.

### ⚠️ Das Kartenfenster ist 6½ Kacheln hoch, nicht 8

Das ist der Befund, der unsere Umsetzung betrifft. PseudoVICS nennt
**„13 Zeilen Softscrollhauptfeld“**; 13 Textzeilen sind **104 Punkte**. Eine
Kachel ist 16 Punkte hoch, also zeigt das Original **sechs volle Kachelzeilen
und eine angeschnittene**.

Im Bildschirmfoto nachgemessen: Karteninhalt von Bildzeile 4 bis 107, also
genau 104 Punkte. Die Breite stimmt dagegen — 320 Punkte sind 20 Kacheln.

Unsere Neuimplementierung zeichnete anfangs acht volle Reihen und zeigte
damit anderthalb Reihen zu viel. **Seit Sitzung 20 ist das berichtigt:**
`FENSTER_HOEHE = 104`, gezeichnet werden sieben Reihen, und das Kartenfenster
wird an der Unterkante beschnitten. Das ist kein Schönheitsfehler — wie weit
man vorausschaut, entscheidet mit, wann man einen Gegner bemerkt.

Daraus folgt der ganze untere Aufbau. ⚠️ **Noch in Sitzung 20 um vier
Punkte berichtigt:** Die Ausmessung am Foto hatte den Bildursprung bei
(32, 35) angenommen; richtig ist **(32, 39)**. Belegt hat das der Abgleich
der 8 × 8-Blöcke des Fotos gegen den Zeichensatz — bei (32, 39) werden 174
von 189 Blöcken wiedererkannt, bei jedem Nachbarwert höchstens 133.

Damit sitzt alles auf dem Zeichenraster, und die Kartenhöhe bestätigt sich
noch schärfer: Der Karteninhalt reicht von Punkt **0 bis 103**, nicht von 4
bis 107. Maßgeblich ist seither nicht mehr das Foto, sondern die
**Bildschirmvorlage** `VRAM3` ($A400), die zeichengenau sagt, was wo steht
(siehe [Datenformate.md](Datenformate.md)):

| Bildpunkte | Zeichenzeilen | Inhalt |
|---|---|---|
| 0–103 | 0–12 | Kartenfenster (6½ Kacheln) |
| 104–119 | 13, 14 | im Original **leer** |
| 120–191 | 15–23 | die Schriftrolle, mit dem Iconkasten darin |
| 192–199 | 24 | leer |

Bei uns sind die Zeilen 13/14 ebenfalls leer: Dort stand eine Weile eine
eigene Symbolleiste, seit [E-014](Entscheidungen.md) nicht mehr.
`test/aufbau.test.ts` hält diese Zahlen an ihre Belege gebunden.

Die Figur steht richtig: `ATTACKSPA` 18 und `ATTACKZEI` 6 sind halbe Felder,
also Feld **9 / 3** — bei 20 Spalten und 6½ Zeilen knapp über der Mitte.

### Die Aufteilung des unteren Bereichs

Aus der Vorlage, in C64-Koordinaten (die früheren Zahlen lagen vier Punkte
tiefer, siehe oben):

| Teil | x | y |
|---|---|---|
| Statusbalken | 0–30 | unten bei 167 verankert, wachsen nach oben |
| Balkenbeschriftung | 0–31 | 168–191 (drei Zeichenzeilen) |
| Schriftrolle | 56–271 | 120–191 |
| Textfenster darin | 80–247 (21 Zeichen) | 128–167 (5 Zeilen) |
| der Iconkasten | 112–215 | 168–191 |
| Statusfigur | 272–303 | 120–167 (48 hoch) |
| `W: 100%` | 272–319 | 184–191 |

Die **Beschriftung der Balken steht senkrecht**: vier Spalten zu drei
Buchstaben, von oben nach unten zu lesen — `STR`, `BEW`, `GES`, `TRE`. Mehr
als fünf Balken kann es nicht geben, und der fünfte ist unbeschriftet; siehe
„Die Statusbalken" weiter oben.

## Der Iconmodus, wie das Handbuch ihn beschreibt ✅

Die Bildschirmfotos zeigen stets **drei** Symbole, und in jedem Foto andere.
Das Handbuch (Abschnitt 2.3) erklärt warum:

1. Der **Joystickknopf** schaltet aus fast jeder Lage in den Iconmodus. Ein
   **Gong** ertönt, und das **mittlere der drei Fenster beginnt zu blinken**.
2. Das blinkende Fenster ist das gewählte Symbol; die beiden Nachbarn dienen
   nur der Orientierung.
3. Die Figur bleibt stehen und ist nicht mehr steuerbar.
4. **Links und rechts** schieben die Reihe um eine Position weiter. Sie ist
   wie ein Film aufgereiht und **überdreht**: nach dem letzten folgt wieder
   das erste.
5. Ein **Knopfdruck** löst das Symbol im Mittelfenster aus.
6. **Oben oder unten** verläßt den Iconmodus, **ohne** auszulösen.

**So ist es jetzt auch bei uns** ([E-014](Entscheidungen.md)). Nur die
Eingabegeräte sind andere:

| Original | bei uns |
|---|---|
| Feuerknopf | **Leertaste** oder **Enter** |
| Joystick links / rechts | **a** / **d** (auch ← und →) |
| Feuerknopf im Modus | **Enter** oder **Leertaste** |
| Joystick oben / unten | **Esc**, **w**, **s** (auch ↑ und ↓) |

Dazu kommt die Maus: Ein Klick auf einen der äußeren Kästen blättert
dorthin, ein Klick auf den mittleren führt aus.

Zwei Zutaten sind neu, und beide helfen, ohne das Spiel zu verändern. Der
**Name des Symbols** erscheint beim Blättern in der Rolle — ohne ihn müßte
man zwanzig Bildchen auswendig können. Und **gesperrte Symbole kommen gar
nicht erst ins Fenster**: Das Original ließe sie zu und meldete erst beim
Auslösen, daß nichts geht (`ICONDAT` Bit 7 → `NORMTEXT`).

Eine Kleinigkeit aus `ICONMAINA` fehlt bisher: Das Original **beschleunigt**,
wenn man den Joystick hält — `ICONSPD` geht in Dreierschritten von 35 auf
20. Bei uns zählt jeder Tastendruck einzeln.

### Was `W:` bedeutet

Das Handbuch löst die Anzeige unter der Figur auf: **`W` ist die
Waffenkenntnis** der gerade geführten Waffe, in Prozent. Ungelernt sind es
**25 %**, steigerbar auf 100 %. Siehe
[Kampfsystem.md](Kampfsystem.md), Abschnitt 6.

### Was die Fotos sonst noch zeigen

- **Läden tragen Schilder** in der Stadt, als Schriftzug in die Karte
  gesetzt, etwa `SCHULE DES KAMPFES`. Das ist keine Programmfunktion,
  sondern von den Autoren so in die Stadtkarte gezeichnet.
- Das **Händlermenü** ist eine Liste in der Schriftrolle: `YOUR INTEREST ?`
  mit `GOLD`, `EQUIPMENT`, `ITEMS`, `LEAVE WITHOUT CHOICE`. Die letzte Zeile
  ist der Abbruch — ein Menü hat immer einen Ausgang.
- Die **Zeitausgabe** lautet im Satzbau: „THE HOUR 16 / THE MONTH OF THE RAT
  / HAS SEEN 8 DAYS / IN THE YEAR OF 1681“. Der Monat der **Ratte** ist der
  erste der zwölf Tierkreismonate — das bestätigt die Monatsnamen aus
  `ICN15BTXT`.
- Die Schriftrolle ist als **Rolle mit zwei Holzspulen** gezeichnet, und die
  drei Symbolfenster sitzen in der **unteren Spule**. Das Handbuch nennt sie
  ausdrücklich „die unteren der beiden Holzspulen“.


## Wo die Statusfigur sitzt ✅

Die Figur rechts im Statusfeld ist **zweierlei**: Kopf, Hände und Füße stehen
als Zeichen in der Bildschirmvorlage, die Kleidung kommt aus den
Rüstungssprites. Beide liegen übereinander, und ihre Höhen stimmen nicht
überein — am Foto `Nippon_akuji.png` ausgemessen:

| Teil | Woher | Punktzeilen |
|---|---|---|
| Haar | Sprite, Zeile 0 | 118 |
| | Sprite, Zeilen 2–3 | 120–121 |
| Gesicht | Zeichen 91/92 | 122–127 |
| Augen | Sprite, Zeile 5 | 123 |
| Schultern | Sprite, Zeile 11 | 129 |

Das Gesicht steht in Vorlagenzeile 15 (Punkt 120) und füllt sie ab der
dritten Zeichenzeile, also ab 122. Die **Sprites sitzen zwei Punkte höher**
als diese Zeile: Ihre oberste Zeile gehört auf 118, nicht auf 120. Damit
ragt die Figur in die leeren Vorlagenzeilen 13 und 14 hinein — im Original
kein Problem, weil Sprites über dem Zeichenbild liegen.

Liegen die Sprites zu tief, verdeckt das Haar das Gesicht, und der ganze Kopf
wirkt abgesackt. Der Statusbereich wird deshalb zuletzt gezeichnet: Die Figur
gehört über alles, was in dem Streifen darüber liegt.

### Die fünf Teile der Figur ✅

Die Kleidung besteht aus **fünf Sprites**, die `SETARMSHP` auf die Plätze
**0, 4, 5, 6, 7** legt — lauter hires-Plätze. Ihre Höhen sind am Foto
ausgemessen, jedes Teil über alle Höhen geschoben und die Deckung gezählt:

| Teil | Sprite | Versatz | Punkt | Deckung |
|---|---|---|---|---|
| Kopf | 0 | 0 | 118 | 22/22 |
| Rumpf | 4 | 8 | 126 | 234/234 |
| Gewand | 5 | 11 ⚠️ | 129 | geschätzt |
| Hüfte | 6 | 25 | 143 | 67/67 |
| Beine | 7 | 28 | 146 | 144/144 |

Vier Teile treffen **auf den Punkt**: jeder gesetzte Punkt des Sprites liegt
auf einem hellen Punkt des Fotos, kein einziger daneben.

**Die Reihenfolge zählt.** Auf dem C64 verdeckt das Sprite mit der
*kleineren* Nummer das mit der gröÞeren. Teil 3 (Sprite 6, der weiße
Lendenschurz) liegt also **vor** Teil 4 (Sprite 7, die Beine). Wer vorwärts
malt, schneidet sich die Beine in den Schurz.

Teil 2 ist bei der Startausrüstung leer: Der Held beginnt **ohne Rüstung**.
`PARMOR` gibt dem Index 8 den Schutzwert 0, und `ARMDAM` setzt `MOMARMOR` auf
genau 8, wenn eine Rüstung zerbricht. Die *Bauernkluft* ist keine fehlende
Rüstung, sondern die billigste gekaufte — `niparmor.PNG` zeigt sie im Laden
für 100 Goldstücke.
---

## Die Schriftrolle als Menü und Eingabefeld ✅

*Belegt in Sitzung 20 aus `PROCS.asm` (`NMENU`, `NINPUT`).*

Was das Handbuch als Bedienmuster beschreibt, steht im Programm als **eine
einzige Routine**, die alle Befehle gemeinsam benutzen. Es gibt kein Menü
neben der Rolle und keinen zweiten Eingabeweg — es gibt `NMENU` und `NINPUT`,
und beide spielen in derselben Fläche.

### Die Fläche

Fünf Zeilen zu 21 Zeichen, Zeile 16 bis 20, Spalte 10 bis 30. Im Programm
heißen die Ecken `UPOS` 650 und `DPOS` 810, die Zeilenanfänge stehen in
`NMSELDAT` als 20, 60, 100, 140, 180. Der gewählte Eintrag wird nicht durch
einen Balken markiert, sondern dadurch, dass seine **21 Farbbytes** von
`NPCOL` auf `NMENUCOL` (9) umgesetzt werden.

### `NMENU` — die Auswahl

| Joystick | Wirkung |
|---|---|
| hoch / runter | blättert, Zeile für Zeile; am Rand rollt die Liste nach |
| links / rechts | **bricht ab** (`NMENUCTR = NMENUANZ`) |
| Feuer | wählt den hervorgehobenen Eintrag |

Vier Einträge werden beim Öffnen gezeigt, die fünfte Zeile ist die Kopfzeile.
Zwei Bits von `NMENUFLG` entscheiden über ihr Verhalten:

- **Bit 7**: es gibt eine Kopfzeile (`NMENUHPTR`).
- **Bit 6**: die Kopfzeile ist **mitwählbar**. Nur das Fragenmenü eines
  Gesprächs setzt es — dort heißt die Kopfzeile „TEXT NOCHMAL SEHEN".
  Ohne Bit 6 überspringt `NMSELON` die Zeile 0, die Kopfzeile ist dann bloße
  Überschrift („WIE WIRD GESPROCHEN").
- **Bit 4 und 5**: rechts neben dem Eintrag steht eine Zahl aus
  `NMENUNPTR` — Bit 4 ein Byte, Bit 5 zwei, ab Spalte 16. So zeigen die Läden
  ihre Preise. Das deckt sich mit dem Autorenzettel
  `Technische Doku/Icons, Menuflag.TIF` (siehe oben).
- **Bit 3**: keine Hervorhebung, und statt „NICHTS WÄHLEN" steht „KNOPF ZUM
  VERLASSEN" in der letzten Zeile.

Der Rückgabewert ist der Index; er ist **negativ**, wenn die Kopfzeile gewählt
wurde, und gleich der Anzahl bei Abbruch. Daran hängt die ganze Ablaufsteuerung
der Befehle.

### `NINPUT` — die Zahl

Fünf Ziffern, alle auf `0`, die aktive Stelle in `NMENUCOL` hervorgehoben.
Sie steht in der oberen oder unteren Zeile der Rolle, je nach `NPFLG`, um
einen übergebenen Spaltenversatz eingerückt.

| Joystick | Wirkung |
|---|---|
| hoch | Ziffer um eins herauf, nicht über 9 und nicht über den Höchstwert |
| runter | Ziffer um eins herab, nicht unter 0 |
| links / rechts | eine Stelle weiter, nicht über die fünf hinaus |
| Feuer | übernimmt die Zahl |

Der **Höchstwert** wird bei jedem Aufruf mitgegeben und bei jedem Tastendruck
geprüft (`NINPUTCMP`): über ihn hinaus lässt sich die Ziffer nicht stellen.
Die Aufrufstellen zeigen, wo im Spiel Zahlen eingegeben werden:

| Stelle | Wofür | Höchstwert |
|---|---|---|
| `SHOP2`, `SHOP4` | Kaufmenge (`KAUFANZ`) | 99 oder was das Gold hergibt |
| `ICON12` | wie viel gegessen wird | Vorrat, höchstens 9 |
| `SPELL1` | Stunden für Yukuri | die Magiepunkte (`MOMWIT`) |
| `TIMESET` | Tag, Monat, Jahr stellen | je nach Feld |
| `CHEAT1` | Stadtnummer / Position | 39 / 639 / 1023 |
| `CHEAT5` | Speicherstelle und Wert | 65535 / 255 |

Die Höchstwerte von `CHEAT1` sind nebenbei ein Beleg für die Größe der
Weltkarte: 640 mal 1024 halbe Felder, also 320 mal 512 Kacheln.

### Was daraus für die Neufassung folgt

Die Tastenbelegung ergibt sich von selbst, wenn man den Iconmodus danebenlegt.
Dort blättert man **links/rechts** und bricht mit **hoch/runter** ab; im Menü
ist es genau andersherum. Das ist kein Zufall, sondern verhindert, dass ein
unbedachter Stoß in dieselbe Richtung zwei Dinge zugleich tut.

| | Iconmodus | Menü und Zahleneingabe |
|---|---|---|
| blättern / ändern | A, D oder ←, → | W, S oder ↑, ↓ |
| abbrechen | W, S oder ↑, ↓ | A, D oder ←, → |
| bestätigen | Enter, Leertaste | Enter, Leertaste |
| abbrechen (zusätzlich) | Esc | Esc |


---

## Was jedes Symbol auslöst ✅

*Sitzung 20, aus den Einstiegspunkten `ICON1` bis `ICON20` in `ICONS.asm`.*

**Wann** ein Symbol verfügbar ist, steht weiter oben (`ICONCHK`). Hier geht es
darum, **was** es tut. Die Sprungtabelle heißt `ICNJMPDAT` und hat genau
zwanzig Einträge.

| Nr. | Symbol | Was die Routine tut |
|---|---|---|
| 1 | Angreifen | setzt `ATTACKFLG`, zählt die Gegner durch und meldet sie mit `PRTYPIN` |
| 2 | Gehen | löscht `ATTACKFLG` — beendet den Angriffsmodus |
| 3 | Sprechen | das Gespräch, siehe [Gespraeche.md](Gespraeche.md) |
| 4 | Ausrüstung | Menü mit vier Punkten, dann die Warenliste aus `EQUIPLIST`; setzt `MOMWEAPON`/`MOMARMOR` und ruft `SETWPNSHP`/`SETARMSHP` |
| 5 | Status | Menü mit vier Punkten und Kopfzeile (siehe unten) |
| 6 | Meditieren | `DEC INCENSE`; in der Stadt der Buddha, draußen die Zeitberge |
| 7 | Programm | Menü mit drei Punkten — **oder neun**, siehe unten |
| 8 | Spruch lernen | Menü mit Kopfzeile aus `ICON8TXT` |
| 9 | Zaubern | wirkt `MOMSPELL` über die Tabelle `ICON9DAT` |
| 10 | Schwimmen | `FREECHR` = Wasser, `FREECTR` = 255: so viele Schritte trägt das Wasser |
| 11 | Teleport | verbraucht Artefakt 7 (`ARTEFCTR+7`); ohne es kommt nur eine Meldung |
| 12 | Essen | Menge über `NINPUT`, höchstens der Vorrat und höchstens 9 |
| 13 | Infravision | `INFRAFLG`; setzt acht Spritefarben und den Rahmen auf Schwarz |
| 14 | Gold sammeln | `RIGHTPOS` prüft das Feld, dann wandert der Haufen ins Gold |
| 15 | Zeit | gibt Stunde, Tag und Monat aus |
| 16 | Benutzen | Menü mit Kopfzeile über die mitgeführten Gegenstände |
| 17 | Suchen | `SEARCHEXE`; an einer Statue führt es ins Opfern („DIE STATUE ERWACHT") |
| 18 | Schlafen | prüft `SLEEPCTR` — unter 8 schläft die Figur nicht ein |
| 19 | Verstecken | `HIDEFLG` auf einen Zufallswert, Sprite aus, dann `WAITSTICK`: versteckt, bis man sich bewegt |
| 20 | Öffnen | prüft die Kachel vor der Figur auf `SDOOR`/`WDOOR`, `DEC KEY`, Tür auf |

### Der Cheatzugang des Originals ✅

Symbol 7 (Programm) hat drei Menüpunkte — außer `CHEATCTR` steht auf 3, dann
sind es **neun**. Hochgezählt wird der Zähler in `CHEATTST`, und zwar nur,
wenn man die Symbole in genau dieser Reihenfolge auslöst:

```
CHTDAT   DAT 11, 1, 17
         ; ESSEN,LAUFEN,SCHLAFEN,PROGRAMM
```

Also **Essen (12), Gehen (2), Schlafen (18), dann Programm (7)** — die Zahlen
im Quelltext sind nullbasiert. Ein Fehlgriff setzt den Zähler zurück. Danach
öffnet Programm das Testmenü mit Positionseingabe, Stadtwechsel und
Speicherstellen (`CHEAT1` bis `CHEAT5`), das `NINPUT` benutzt.

Unser eigenes Testmenü auf Taste C ([E-010](Entscheidungen.md)) ist damit
nicht bloß ein Zugeständnis an die Entwicklung, sondern hat im Original ein
Vorbild — das wir beim Bauen noch nicht kannten. Auch das Versteck hat eines:
Im Original ist es die Abfolge *Essen, Gehen, Schlafen, Programm*, bei uns der
Tastengriff Wahltaste-# auf dem Mac, Strg-# sonst
([E-036](Entscheidungen.md)) — und sonst nichts.

Was darin steht (Stand Sitzung 20):

| Taste | wirkt |
|---|---|
| 1 | Kollisionen an/aus |
| 2 | Schattierung an/aus |
| 3 | Tag, Nacht oder nach der Uhr |
| 4 | Position setzen (Spalte, dann Zeile) |
| 5 | diesen Platz als Startplatz merken |
| 6 | gemerkten Startplatz vergessen |
| 7 | **Gold setzen**, bis 65535 — im Original ist `GOLD` zwei Byte |
| 8 | die Zahleneingabe der Rolle vorführen |

Darunter steht der Stand: Uhrzeit, Datum und Gold. Im Spiel selbst erscheint
der nirgends dauerhaft — die Zeit holt Symbol 15, das Gold Symbol 5, und im
Laden steht es in der Kopfzeile der Warenliste.

## Schiff und Pferd: die drei Gestalten ✅

`SHAPE` ($0C in CHDT) sagt, worin der Spieler gerade steckt: 0 zu Fuß,
1 auf dem Schiff, 2 auf dem Pferd. Die Zahl ist zugleich ein Index in
zwei kurze Tabellen:

```
PONSCRDTA DAT FMS,FSS,FHS       ; Sprite-Basis 192, 200, 208
PONSCRDTB DAT 0,SHIPCOL,STEEDCOL ; Farbe: eigene, braun (9), weiß (1)
```

Jede Gestalt hat acht Lagen — vier Richtungen zu je zwei Bildern. Die
0 in `PONSCRDTB` heißt nicht „schwarz", sondern „nimm die Farbe des
Spielers"; Schiff und Pferd tragen ihre eigene und brauchen darum
keine zweite Ebene. Die sechzehn Sprites liegen beisammen in
`Referenzen/C64/Editor1b/ship_steed` (1026 Byte = Ladeadresse + 16 × 64),
Schiff zuerst, Pferd dahinter.

### An Bord und von Bord

`PLAYERC` fragt beim Knopfdruck **zuerst**, was unter der Figur liegt,
und erst danach das gewählte Symbol:

```
PLAYERC  LDA SHAPE
         CMP #2
         BEQ LEAVESTED      ; auf dem Pferd: absteigen
         JSR SEARCHEXE      ; was liegt hier?
```

`SEARCHEXE` liefert 6 für ein Schiff, 7 für ein Pferd, 0 für eine Stadt,
8 für die Karte, 9 für den kleinen Buddha. Beim Schiff geht es nach
`ENTERSHIP`, und das Symbol kommt gar nicht erst zum Zuge. Das Absteigen
dagegen **ist** ein Symbol: `ICON2B` (das Symbol „Gehen") prüft
`LDA SHAPE / BEQ ICON2X / JMP LEAVESHIP`. Wer zu Fuß ist, geht; wer
fährt, steigt ab. Zwei Dinge auf einer Taste, je nach Lage.

### Wo das Schiff fahren darf

`PLPCMPB` vergleicht die Zielkachel gegen `PPCMPBDTA` (Weltkarte) oder
`PPCMPBDTB` (Stadt). Die Stadtliste ist kurz — nur Wasser (0) und VOID
(62). Die Weltliste hat sechzehn Einträge und ist mehr als Wasser:

| Kacheln | Was |
|---|---|
| 0, 15, 16, 17 | Wasser in seinen vier Formen |
| 9, 10 | Brücken — das Schiff fährt darunter hindurch |
| 62 | VOID, der leere Rand |
| 47, 48 | Burg |
| 51, 52 | Schloß |
| 53 | Schrein |
| 56 | Einsiedler |
| 57, 58 | Stadt |
| 59 | Dorf |

Darin steckt der eigentliche Sinn: Das Schiff fährt nicht nur auf dem
Wasser, es **legt an**. Alles, was man vom Wasser aus erreichen können
soll, steht in der Liste. Und weil `LEAVESHIP` das Absteigen nur dort
erlaubt, wo auch ein Mensch stehen könnte, steigt man genau auf diesen
Kacheln aus — auf der Brücke, am Stadttor, vor dem Schrein. Mitten auf
dem Wasser antwortet das Spiel „IHR KÖNNT EUER SCHIFF HIER NICHT
VERLASSEN".

### Der Stoß gegen Land

Fährt man gegen eine Kachel, die nicht in der Liste steht, zählt
`PLPCMPB` einen Schaden:

```
         DEC SHPDAMCTR
         LDA SHPDAM
         ORA #128
         STA SHPDAM
```

Bit 7 in `SHPDAM` sperrt weitere Stöße, bis `MAPMOVECA` es beim nächsten
gelungenen Schritt wieder löscht — ein Stoß je Schritt, nicht einer je
Bildwechsel. Siehe [Handel.md](Handel.md) dazu, daß dieser Zähler im
ausgelieferten Spiel nie wieder gelesen wird.

### Wo das Schiff liegt, wenn man nicht darin sitzt

`SHIPPOS` ($20, vier Byte) ist **je nach Ort verschieden belegt**, und
`SHIPPOS+3` unterscheidet die Fälle: ab 128 ist es ein Stadtschiff.

| | Byte 0 | Byte 1 | Byte 2 | Byte 3 |
|---|---|---|---|---|
| Stadt | Spalte | Zeile | Stadtnummer | 255 |
| Welt | Blockspalte | Spalte im Block | Blockzeile | Zeile im Block |

Ist `SHIPPOS` als Ganzes negativ (Byte 0 ≥ 128), liegt gar kein Schiff
irgendwo — man fährt es gerade, oder man hat keines. Deshalb prüft
`SHOP6EX` beim Reparieren `LDA SHIPPOS / BMI` und nicht den Warenplatz.

`SHIPCHK` zeichnet das Schiff beim Laden jedes Kartenblocks ein:

```
         LDA #MSHIPCHR      ; 43 auf der Welt, 30 in der Stadt
         JSR CHRONMAP
```

Die nackte Nummer, **ohne** Sperrbit — man darf auf sein Schiff treten,
obwohl ringsum Wasser liegt. `MYSHIPCHK` prüft umgekehrt, ob das Schiff
unter der Figur das eigene ist; in Stadt 38 (`MYSHPCITY`: `CMP #38 /
BEQ MYSHPCHKY`) gehört jedes Schiff dem Spieler, auch ohne eigenes.
Der Rückgabewert ist zugleich der Textindex: „EUER SCHIFF" oder „EIN
SCHIFF".

Fährt man ein fremdes Schiff, legt `ENTERSHIP` den eigenen Schadensstand
in `SHPSTATPF` beiseite und holt ihn beim Aussteigen zurück — das eigene
Schiff wartet unbeschädigt dort, wo man es ließ.

### In der Neuimplementierung

Unsere Weltkarte liegt in einem Stück (320 × 512) statt in Blöcken,
darum speichern wir Spalte und Zeile direkt und setzen `schiffMerker`
auf 0 für die Welt, 255 für eine Stadt — die Unterscheidung des
Originals bleibt, ihre Rechnung entfällt. Die Schiffskachel blendet
`KarteMitSchiff` beim Lesen ein, statt sie in die Karte zu schreiben;
das Ergebnis ist dasselbe, aber die Karte bleibt unberührt.

Zum Prüfen holt der Testmenüpunkt **0** beide Fahrzeuge an die Stelle,
wo die Figur steht — das Schiff darunter, das Pferd daneben. Ohne ihn
müßte man für jede Probe nach Watashibune reisen, 1.500 Gold ausgeben
und anschließend das Pferd bei 149/93 aufsuchen.

## Das Pferd ist ein Flugpferd ✅

Das steht nirgends ausgeschrieben, und es wäre leicht zu übersehen. Vier
Stellen des Quelltextes lassen zusammen aber keinen anderen Schluß zu:

1. **`PLPOSCMPC`**, die Kollisionsprüfung für `SHAPE = 2`, läßt alles
   durch außer `VOID`. Berge, Wasser, Wald, Sumpf: nichts hält auf.
2. **`ENTERSTED`** setzt `SHADEFL = 255`, schaltet also die Schattierung
   ab. Wer oben ist, sieht das ganze Land.
3. Die **Texte**: „KNOPF DRÜCKEN ZUM LANDEN UND ABSTEIGEN" und „DAS
   PFERD LANDET".
4. Und das deutlichste: Die Stelle, an der das Tier auf der Karte steht,
   heißt in `LABEL.asm` **`PLNEPOS`** — *plane position*. Die Autoren
   selbst nannten es Flugzeug.

### Wie es abläuft

| Schritt | Routine | Was geschieht |
|---|---|---|
| Aufsitzen | `ENTERSTED` | nur zu Fuß, nicht im Kampf, nur wenn `STEEDSTAT = 0`; sonst „DAS PFERD IST LAHM" |
| | | Die Pferdekachel wird durch `LAND` ersetzt, `PLNEPOS` auf 255 — das Tier steht nirgends mehr |
| Startrichtung | `WAITSTICK` | Das Spiel wartet; nur der Knopf ohne Richtung steigt sofort wieder ab |
| Fliegen | `STEEDDIR` | **Ohne Eingabe fliegt es weiter.** Erst eine andere Taste lenkt um |
| Landen | `LEAVESTED` | „DAS PFERD LANDET", `SHADEFL = 0`, dann `STEEDEXE` |
| Auslauf | `STEEDEXE` | **zwölf** Felder in Flugrichtung, jedes davon offenes Land |
| | | alle zwölf geschafft → kurze Pause (`LTIMER 5`), heil gelandet |
| | | ein Hindernis → `STEEDSTAT = 1`, „DAS PFERD IST LAHM" |

Weil `PLAYERB` in `STEEDEXE` ein **wirklicher** Schritt ist, versetzt
auch die mißlungene Landung: Man steht dort, wo der Lauf abriß.

### `LDY #96` sind zwölf Felder, nicht sechsundneunzig

Die Zahl im Quelltext führt in die Irre. `STEEDEXE` zählt keine Felder,
sondern **Aufrufe von `PLAYERB`**, und ein Kachelschritt braucht derer acht:

```
STEEDEXE   LDY #96
           LDX PLRDIR
           INX              ; MAPMOVE beginnt mit DEX
STEEDEXEA  ... JSR PLAYERB ...
           DEY
           BNE STEEDEXEA
```

`PLAYERB` ruft `MAPMOVE`, und das sieht als erstes nach, ob noch gescrollt
wird:

| `SCROLLFL` | Was `MAPMOVE` tut |
|---|---|
| negativ | `DEX / BPL MAPMOVEA` — **Positionswechsel**, `PLPOSIT`, `PLPOSCMP`, dann `LDA #7 / STA SCROLLFL`, und noch im selben Aufruf der erste Scrollschritt |
| 0 bis 7 | sofort `MAPMOVE2` — nur eine Pixelreihe scrollen, `DEC SCROLLFL` |
| fällt unter 0 | `MAPSWITCH` übernimmt die Kachelgrenze |

Von 7 bis −1 sind es acht `DEC SCROLLFL`, also **acht Aufrufe je Kachel**.
`STEEDEXE` beginnt immer mit leerem Scrollpuffer, denn `PLAYERC` — und damit
`LEAVESTED` — wird nur über `LDA SCROLLFL / BPL PLAYERB` hinweg erreicht.
96 geht glatt durch 8 auf: **zwölf Kachelschritte.**

### Wie schwer die Landung wirklich ist

Offenes Land (`LAND EQU 2`) macht 7,1 % der Weltkarte aus, und die
längste Reihe davon mißt 116 Felder — Zeile 197, Spalte 108 bis 223.

| Auslauf | Startfelder mit tauglicher Richtung | Anteil der Karte |
|---|---|---|
| zwölf Felder (so steht es da) | 5520 | 3,37 % |
| 96 Felder (so hatten wir es gelesen) | 212 | 0,13 % |

Mit zwölf Feldern ist die Landung eine Aufgabe, aber keine Schikane: Man
sucht sich eine Ebene und zählt. Mit 96 wäre sie an ganzen vier Stellen
der Welt möglich gewesen. Das war A38 — die Frage ist damit beantwortet,
es war unser Lesefehler, keine Härte von 1986.

### Zwei Kacheln breit

`CMP PLRRAM2` verlangt, daß **beide** Kacheln des Zielfeldes byteweise
gleich sind. `PLPOSIT` setzt die beiden aus `PLPOSDATX/Y/S/Z`: Die Figur
des Originals ist zwei Kacheln breit und zwei hoch, die Landebahn muß es
also auch sein. Dieselbe Doppelprüfung macht `PLPOSCMPC` beim Fliegen,
dort gegen `VOID`.

Unsere Figur wird eine Kachel breit geführt — die Vereinfachung steckt
schon in `bewegung.ts` — und wir prüfen entsprechend eine Kachel. Es
kostet wenig: mit der strengen Prüfung wären es 5167 statt 5520
Landeplätze, 6 % weniger.

### Wo das Pferd steht

`PLNEPOS` liegt bei `CHDT+$24`, unmittelbar hinter `SHIPPOS`, und hat
dieselbe Form. **`SHIPCHK` liest beide mit derselben Schleife:**

```
SHIPCHK    LDY #0           ; Schiff
           DAT $2C          ; BIT-Trick, überspringt das nächste LDY
SHIPCHKIN  LDY #4           ; Pferd
           ...
SHIPCHKDT  DAT MSHIPCHR,7,0,0,STEEDCHR
```

Deshalb steht **weder** die 43 **noch** die 55 fest in den Kartendaten —
die Pferdekachel kommt in der ganzen Weltkarte kein einziges Mal vor.
Beide werden beim Laden jedes Blocks eingezeichnet.

Der Startcharakter hat `PLNEPOS = 149, 0, 93, 0`, und Spalte 149, Zeile
93 ist tatsächlich offenes Land. Das Pferd wartet dort von Anfang an:
Man muß keines kaufen. `SHOP9`, der Stallmeister, setzt bloß
`STEEDSTAT = 0` und heilt damit das lahme Tier — genau wie die Werft
ein Schiff repariert, das man schon hat.

### Eine Falle unserer Umsetzung

Im Original steht in `SHIPPOS+0` und `PLNEPOS+0` die **Blockspalte**,
die nie über 4 hinausgeht; Bit 7 ist deshalb frei und heißt dort „kein
Fahrzeug abgestellt" (`BMI`). Bei uns liegt die Weltkarte in einem Stück
und das Byte trägt die **wirkliche** Spalte — und die geht bis 319. Ein
Schiff bei Spalte 149 hätte Bit 7 gesetzt und wäre spurlos verschwunden;
genau daran scheiterte das Pferd bei 149/93 beim ersten Versuch. Wir
nehmen deshalb **−1** als „nirgends", was keine Spalte je ist.
