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
| **Symbolmodus öffnen** | Feuerknopf — das mittlere Fenster blinkt |
| **Symbol wählen** | Joystick links/rechts schiebt die Symbole weiter |
| **Symbol auslösen** | Feuerknopf |
| **Symbolmodus verlassen** | Joystick hoch/runter (ohne auszulösen) |
| **Menü bedienen** | hoch/runter bewegt den Farbbalken, Feuer bestätigt |
| **Menü abbrechen** | links/rechts, oder Eintrag „NICHTS WÄHLEN" in der Fußzeile |
| **Liste verlassen** | Feuer oder links/rechts („KNOPF ZUM VERLASSEN") |
| **Zahl eingeben** | hoch/runter ändert die Ziffer, links/rechts wechselt die Stelle, Feuer bestätigt. Start `00000`, Höchstwert `99999` |
| **Symbolmodus im Kampf** | Feuerknopf **2–3 Sekunden** halten |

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
| 7 | **Programm** | Diskette | immer | ✅ |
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

### Ausrüstung wechseln

- Vier Menüpunkte: Waffe wechseln, Rüstung wechseln, Waffe ablegen, Rüstung ablegen.
- **Nur je eine Waffe und eine Rüstung gleichzeitig.** Händler weisen darauf hin.
- Hände und Schurz gelten als Waffe und Rüstung. **Hände werden zu 100 %
  beherrscht**, sind aber nicht wählbar, weil jede Waffe wirksamer sein soll.
- Abgelegte Ausrüstung **bleibt liegen und kann nicht wieder aufgenommen werden.**
- Die Farbe der Spielfigur richtet sich nach der Rüstung.
- 🟡 Das Handbuch deutet an, dass jemand beim Tragen helfen kann — Begleiter?
  (Frage A14)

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
- **Gold sammeln** — auf dem Goldstapel stehen, auslösen; der Haufen verschwindet.
- **Benutzen** — Gegenstände ohne Anleitung ausprobieren. Das Handbuch rät, vorher
  zu speichern.
- **Suchen** — untersucht das Feld, auf dem die Figur steht.
- **Öffnen** — braucht einen **Einmal-Schlüssel**. Er bleibt im Schloss stecken, die
  Tür ist danach dauerhaft für jeden offen.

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

Noch nicht entschieden, nur Gedanken für die spätere Diskussion:

Die Symbolleiste mit drei Fenstern und seitlichem Durchschieben war eine Lösung für
das Fehlen einer Maus. Zwanzig Befehle durchzuschieben, um an den richtigen zu
kommen, kostet Zeit und ist der offensichtlichste Kandidat für eine Überarbeitung —
etwa als Leiste aller Symbole mit direktem Anklicken und zusätzlichen Tastenkürzeln.

Zugleich ist diese Leiste ein Stück Gestaltungsidentität des Spiels. Mein Vorschlag
wäre deshalb, die Symbole beizubehalten und nur den Zugriff darauf zu ändern.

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

Sie steht **rechts unten**, als eine zusammenhängende Gestalt von rund
24 × 57 Punkten. Die Teile liegen **untereinander**, nicht nebeneinander; die
Schätzung in unserer Umsetzung war richtig. `ausruestung.png` mit fünf
Gruppen zu 24 Punkten Breite gibt das korrekt wieder.

Zwei Stufen sind auf den Fotos zu sehen: der Anfangszustand mit bloßem
Lendenschurz (`Nippon_akuji.png`) und eine gekleidete Stufe mit Gewand,
Gürtel und Kopfband (`nipasleepbud.png`). Auf dem Foto der englischen Fassung
hält die Figur zusätzlich ein **gezücktes Schwert** — die Waffe wird also
mitgezeichnet.

### Die Statusbalken

Links unten stehen die Werte als **senkrechte Balken**, und die Beschriftung
darunter läuft **senkrecht** — je ein Buchstabe pro Zeile, von oben nach
unten gelesen. Auf dem deutschen Foto sind es vier: **STR, BEW, GES, TRE**.

⚠️ Auf dem Foto der englischen Fassung sind es **sieben**. Die Zahl der
Balken ist also nicht fest; vermutlich kommen Werte hinzu, sobald sie
freigeschaltet sind (`MAXWIT` bleibt ohne den Sensei-Kauf auf null, siehe
Frage A33). Das ist noch nicht am Quelltext geprüft.

### Weiteres auf den Fotos

- Rechts unten steht ein Prozentwert: **`W: 100%`** in der deutschen,
  **`A: 100`** in der englischen Fassung.
- Die Textrolle ist eine gezeichnete **Schriftrolle mit eingerollten Enden**,
  nicht ein schlichtes Rechteck.
- Es sind jeweils nur **drei Symbole** sichtbar — die Leiste zeigt also
  einen Ausschnitt, nicht alle zwanzig.
- Der große Buddha sitzt zwischen **zwei Opferschalen** — genau den Kacheln,
  die laut [Datenformate.md](Datenformate.md) animiert sind.
