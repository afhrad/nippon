# Bedienung des Originals

Grundlage für die Modernisierung der Steuerung
([Projektziele.md](Projektziele.md)). Hier steht, **wie das Spiel 1988 bedient
wurde** — nicht, wie die Neufassung es tun soll.

**Quelle:** Handbuch auf <http://nippon-museum.de/story/handbuch>, ergänzt um die
Symboldateien in `Referenzen/sprites/`.

⚠️ **Einschränkung:** Das Handbuch wurde bisher nur sinngemäß erfasst, nicht
wortgetreu. Zahlenangaben sind zuverlässig, Formulierungen nicht. Vor der
Umsetzung einzelner Regeln ist der Abgleich mit dem Assembler-Quelltext nötig
([E-002](Entscheidungen.md)).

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
Magie und Fortbewegung: Spruch lernen, Zaubern, Schwimmen, Teleport, Infravision,
Zeit, Verstecken. Zu klären aus dem Quelltext (Frage D6). Zu „Zeit" und „Teleport"
gibt es Entsprechungen: der Spruch *Yukuri* beeinflusst die Zeit, und
`teleporter.xml` listet 13 Teleporter.

---

## Was die Befehle bewirken

### Angreifen (nur Land)

Im Angriffsmodus führt der Feuerknopf einen Schlag mit der getragenen Waffe in
Blickrichtung aus. **Gehen** bricht den Kampf ab.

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
