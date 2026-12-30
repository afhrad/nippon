# Entscheidungen

Nummerierte, dauerhafte Entscheidungen mit Begründung. Eine getroffene Entscheidung
wird nicht gelöscht, sondern bei Bedarf als *überholt* markiert und durch eine neue
ersetzt. So bleibt nachvollziehbar, warum etwas einmal anders war.

Status: **gültig** · **überholt** · **vorläufig**

---

## E-001 — Neuimplementierung statt Emulation

**Datum:** 2026-11-16 · **Status:** gültig

Das Spiel wird anhand des Original-Quelltextes neu geschrieben, nicht emuliert.

**Begründung:** Eine modernisierte Bedienung und spätere Weiterentwicklung sind mit
einem Emulator nicht möglich. Das Hauptrisiko einer Neuimplementierung — abweichendes
Spielverhalten — ist deutlich kleiner als üblich, weil der vollständige Quelltext
vorliegt und nachweislich Byte für Byte dem veröffentlichten Spiel entspricht
(siehe [Originalanalyse.md](Originalanalyse.md), Abschnitt „Abgleich").

**Verworfene Alternativen:**
- *C64-Emulator im Browser (VICE/vc64web als WebAssembly):* technisch exakt und in
  Tagen umsetzbar, aber Ladezeiten und Diskwechsel bleiben, Modernisierung
  unmöglich, und die benötigten Commodore-ROMs sind rechtlich heikel.
- *Emulator mit abgefangenen Floppy-Zugriffen:* löst nur das Ladeproblem, nicht das
  Bedienproblem.

**Folge:** Der gesamte Lade- und Floppy-Apparat des Originals (eigenes serielles
Protokoll, Code in der Floppy, Nachladen der Karte im Hintergrund) entfällt
ersatzlos. Das sind mehrere hundert Zeilen Quelltext, die nicht übertragen werden
müssen.

---

## E-002 — Der Original-Quelltext ist die maßgebliche Quelle

**Datum:** 2026-11-16 · **Status:** gültig

Bei jeder Frage zum Spielverhalten gilt der Assembler-Quelltext, nicht die
Erinnerung und nicht die Vermutung.

**Begründung:** Das Spiel ist bald 40 Jahre alt. Erinnerung an Formeln, Wertebereiche
und Sonderfälle ist naturgemäß lückenhaft, der Quelltext ist es nicht. Wo der
Quelltext eine Antwort gibt, wird sie übernommen, auch wenn sie überrascht.

**Folge:** Jede nicht aus dem Quelltext belegte Annahme wird als Frage in
[Offene-Fragen.md](Offene-Fragen.md) eingetragen statt stillschweigend geraten.

---

## E-003 — Zielplattform: TypeScript im Browser

**Datum:** 2026-11-16 · **Status:** gültig (geschärft nach Abschluss der Analyse)

Umsetzung als Webanwendung in TypeScript, ohne UI-Framework.

**Begründung:** Browser ist die vorgegebene Zielplattform. TypeScript gibt bei einem
Projekt dieser Größe die nötige Typsicherheit, besonders bei der Übertragung von
Tabellen und Wertebereichen aus dem Assembler. Ein UI-Framework brauchen wir nicht:
Die Oberfläche besteht aus einer Zeichenfläche und einer Symbolleiste.

**Festgelegt:**

| Bereich | Entscheidung |
|---|---|
| Sprache | TypeScript |
| Darstellung | **Canvas 2D**, interne Auflösung **320 × 200**, ganzzahlig skaliert, Glättung abgeschaltet |
| Framework | keines |
| Ton | Web Audio API; Musikformat noch offen (Frage B12) |
| Daten | Die Python-Werkzeuge erzeugen aus den Originaldaten JSON und PNG. Diese Zwischenstände werden mit eingecheckt, damit der Bau nicht von den Disketten abhängt. |

**Warum Canvas 2D und nicht WebGL:** Das Spiel zeichnet 320 × 200 Punkte aus
Kacheln und höchstens acht Sprites. Das ist für Canvas 2D mühelos. WebGL würde
nur Komplexität hinzufügen, ohne etwas zu gewinnen.

---

## E-004 — Analyse vor Implementierung

**Datum:** 2026-11-16 · **Status:** gültig

Vor dem Beginn der Implementierung werden Spielwelt, Regeln und Datenformate
dokumentiert.

**Begründung:** Es ist noch vieles über das Spiel unbekannt. Ein zu früh begonnener
Nachbau müsste bei jeder neuen Erkenntnis umgebaut werden. Die Analyse ist
zudem der eigentliche bleibende Wert des Projekts: Sie überlebt jede technische
Entscheidung und wäre auch dann noch nützlich, wenn die Umsetzung später anders
aussieht.

---

## E-005 — Projektdokumentation und Protokoll

**Datum:** 2026-11-16 · **Status:** gültig

Das Projekt führt ein fortlaufendes Gesprächsprotokoll
([GESPRAECHSLOG.md](../GESPRAECHSLOG.md)) und eine strukturierte Dokumentation in
`Dokumentation/`. Die `CLAUDE.md` bleibt schlank und verweist auf diese Dokumente.

**Begründung:** Arbeit über viele Sitzungen hinweg mit wechselndem Kontext. Das
Protokoll hält fest, *warum* etwas so ist, die Dokumente halten fest, *was* gilt.

---

## E-006 — Originaldaten sind unveränderlich

**Datum:** 2026-11-16 · **Status:** gültig

Die Inhalte von `Referenzen/C64/` werden nicht verändert. Die D64-Images sind die
letzte Sicherung eines fast 40 Jahre alten Datenträgers.

**Folge:** Aus den Images extrahierte Dateien dürfen ergänzt werden, Originale
werden nie überschrieben. Umwandlungen erzeugen stets neue Dateien an anderer
Stelle.

---

## E-007 — Originalgrafik unverändert übernehmen

**Datum:** 2026-11-16 · **Status:** gültig

Zeichensätze, Kacheln und Sprites werden **unverändert** aus den Originaldaten
übernommen. (Entscheidung TS, Sitzung 9.)

**Begründung:** Schnellster Weg zu einer spielbaren Fassung, und das Spiel bleibt
zweifelsfrei als das Original erkennbar. Die Grafik liegt in einer eigenen
Schicht, eine spätere Überarbeitung bleibt damit jederzeit möglich.

**Verworfen:** behutsame Überarbeitung und vollständige Neuzeichnung — beides
deutlich aufwendiger, und das Ergebnis hängt an zeichnerischer Qualität statt an
der Treue zum Original.

---

## E-008 — Pixelgenaue Darstellung

**Datum:** 2026-11-16 · **Status:** gültig

Das Bild wird **ganzzahlig vergrößert** mit harten Pixelkanten, ohne Glättung und
ohne Röhrenmonitor-Effekt. (Entscheidung TS, Sitzung 9.)

**Folge:** `imageSmoothingEnabled = false`, Skalierungsfaktor stets ganzzahlig.
Die Fenstergröße richtet sich nach dem größten ganzzahligen Faktor, der hineinpasst.

---

## E-009 — Befehlsleiste: alle Symbole sichtbar

**Datum:** 2026-11-16 · **Status:** gültig

Die 20 Befehlssymbole des Originals bleiben unverändert, werden aber **alle
gleichzeitig** angezeigt und sind direkt anklickbar. Zusätzlich gibt es
Tastenkürzel. (Entscheidung TS, Sitzung 9.)

**Begründung:** Das seitliche Durchschieben durch drei Fenster war eine Lösung für
das Fehlen einer Maus und die umständlichste Stelle der ganzen Bedienung. Die
Gestaltung bleibt erhalten, nur der Zugriff ändert sich — genau die Trennlinie aus
[Projektziele.md](Projektziele.md): Inhalt bleibt, Bedienung darf modernisiert
werden.

**Folge:** Nicht verfügbare Symbole werden abgeblendet statt ausgeblendet, damit
der Spieler sieht, was es überhaupt gibt.

---

## E-010 — Spielbarer Kern zuerst

**Datum:** 2026-11-16 · **Status:** gültig

Die Umsetzung beginnt mit Weltkarte, Bewegung und Darstellung — einer Fassung, in
der man durch Nippon laufen kann. Danach folgen Städte, Gespräche, Kampf und die
übrigen Regeln. (Entscheidung TS, Sitzung 9.)

**Begründung:** Früh sichtbar, ob sich das Spiel richtig anfühlt. Das Regelwerk ist
vollständig dokumentiert und läuft nicht weg; das Spielgefühl dagegen lässt sich
nur am laufenden Bild beurteilen.

## E-011 — Statusfeld als Zeichengrafik des Originals

**Datum:** 2026-12-24 · **Status:** gültig

Der Statusbereich wird nicht mehr nachgemalt, sondern aus der
**Bildschirmvorlage des Originals** zusammengesetzt: `VRAM3` ($A400) sagt,
welches Zeichen an welcher Stelle steht, `ZSRAM2` ($A800) liefert die 128
Zeichen, `Farbram1` ($9400) eine Farbe je Position. Damit kommen Schriftrolle,
Iconkasten sowie Kopf, Hände und Füße der Statusfigur zeichengenau aus dem
Original; die Sprites aus `armors` tragen nur die Rüstung darüber.

**Begründung:** Das nachgemalte Textfeld war eine Vermutung darüber, wie die
Rolle aussah. Die Vorlage ist keine Vermutung. Sie bringt außerdem die
Drehanimation mit (die Zeichen 64–79 werden getauscht, siehe
[Datenformate.md](Datenformate.md)) und die Beschriftung der Balken, die wir
bis dahin selbst gesetzt hatten.

**Folge für die Symbolleiste:** Die Rolle belegt im Original die
Zeichenzeilen 15 bis 23, und die drei Befehlsfenster sitzen **in** ihr. Da wir
nach [E-009](#e-009--befehlsleiste-alle-symbole-sichtbar) alle zwanzig Symbole
zeigen, brauchen sie die ganze Bildbreite. Sie stehen nun in den Zeilen 13 und
14, die das Original leer läßt, also zwischen Karte und Rolle — sechzehn
Punkte, in die wir die Symbole von 24 × 21 auf 16 × 14 verkleinern. Der
Iconkasten der Vorlage bleibt sichtbar, aber leer.

**Nicht übernommen:** Die Magiebalken-Beschriftung. Der Zeichensatz kennt nur
die Buchstaben S, T, R, B, E, W und G — genug für STR, BEW, GES und TRE, aber
nicht für den fünften Balken. Offenbar war er auch im Original unbeschriftet.

## E-012 — Nur verfügbare Symbole, und die drei Kästen des Originals

**Datum:** 2026-12-24 · **Status:** gültig · **ändert E-009**

Die Befehlsleiste zeigt weiterhin alle Symbole auf einmal und direkt
anklickbar ([E-009](#e-009--befehlsleiste-alle-symbole-sichtbar)), aber
**nur die gerade verfügbaren** — nach denselben Bedingungen, die `ICONCHK`
im Original prüft (siehe [Bedienung.md](Bedienung.md)). Beim Spielbeginn sind
das acht von zwanzig.

Zusätzlich werden die **drei Kästen** unten in der Schriftrolle gefüllt, wie
im Original: in der Mitte das gewählte Symbol, links und rechts das
vorhergehende und das nächste verfügbare.

**Begründung:** Zwanzig Symbole anzuzeigen, von denen zwölf nichts tun, ist
keine Modernisierung, sondern eine Falle — E-009 wollte den Umweg über das
Blättern sparen, nicht die Information verwischen, was überhaupt geht. Und
die Kästen sind ohnehin da: Sie gehören zur Bildschirmvorlage und standen
leer. (Entscheidung TS, Sitzung 20.)

**Noch nicht umgesetzt:** Der **Iconmodus**. Im Original schaltet ihn der
Feuerknopf ein, und das mittlere Fenster blinkt dabei; dahinter liegen
Textmenüs (Ausrüstung, Status, Programm, Essen, Tonfall beim Sprechen).
Bei uns wählt man unmittelbar.

## E-013 — Tag und Nacht als zwei Zeilen in einem Bild

**Datum:** 2026-12-24 · **Status:** gültig

Die Kachelstreifen `kacheln.png` und `stadtkacheln.png` und die beiden
Streifen der Animationseinzelbilder tragen **zwei Zeilen übereinander**: oben
die Tagfarben, unten die der Nacht. Nicht zwei Dateien je Satz.

**Begründung:** Mit zwei Dateien gäbe es einen Augenblick, in dem die eine
geladen ist und die andere nicht — ausgerechnet beim Umschalten um 22 Uhr.
Mit einer Datei gibt es diesen Zustand nicht. Dazu kommt, daß beide Fassungen
denselben Zeichensatz zeigen und sich nur in der Farbe unterscheiden; sie
gehören zusammen wie die beiden Nibbles des Farbbytes, aus denen sie stammen
(siehe [Datenformate.md](Datenformate.md)).

**Folge:** `AnimierterZeichensatz` hält beide Lagen und bemalt sie bei jedem
Takt zugleich. Sie teilen sich einen Zustand — welches Einzelbild gerade
dran ist, wie weit eine Kachel geschoben wurde. Das entspricht dem Original,
wo `ZSANI` den Zeichensatz bewegt und `LIGHT1` allein die Farbtabelle
wechselt: Die Animation springt beim Tagesanbruch nicht.

**Was die Nacht nicht betrifft:** Sprites. `LIGHT1` faßt nur `ZS1FARBDT` an,
also die Kacheln. Spielfigur, Personen, Gegner und das Statusfeld behalten
nachts ihre Farben.

## E-014 — Der Iconmodus des Originals, ohne Leiste darüber

**Datum:** 2026-12-24 · **Status:** gültig · **nimmt E-009 zurück, ändert E-012**

Die **Symbolleiste zwischen Karte und Schriftrolle entfällt**. Befehle werden
allein über die drei Kästen in der Rolle gewählt, wie im Original. Der
Streifen darüber bleibt leer, wie in der Bildschirmvorlage.

| Taste | |
|---|---|
| **Leertaste** (oder Enter) | in den Iconmodus |
| **a** / **d** | ein Symbol zurück / vor — nur verfügbare, zyklisch |
| **Enter** oder **Leertaste** | das mittlere Symbol ausführen |
| **Esc**, **w**, **s** | abbrechen |

**Begründung:** E-009 wollte den Umweg über das Blättern sparen und zeigte
deshalb alle Symbole zugleich in einer eigenen Leiste. Das war ein Notbehelf,
solange die Kästen der Vorlage leer standen. Sie stehen nicht mehr leer
([E-012](#e-012--nur-verfügbare-symbole-und-die-drei-kästen-des-originals)),
und zwei Anzeigen derselben Sache nebeneinander sind eine zu viel. Die
Leiste nahm außerdem Platz, den das Original frei läßt.
(Entscheidung TS, Sitzung 20.)

**Woher die Tasten kommen.** `ICONIN` in `ICONS.asm`, die Schleife
`ICONMAINA`: Der Joystick liefert eine Richtung; links und rechts blättern
über `NEXTICON` (und beschleunigen beim Halten, `ICONSPD` von 35 auf 20),
**oben und unten brechen ab** (`CPX #2 / BCC ICONJMPX`), der Feuerknopf
führt aus (`ICONJMP`). Darum brechen bei uns außer **Esc** auch **w** und
**s** ab: Wer laufen will, ist aus dem Modus heraus. Ein gesperrtes Symbol
führt das Original nicht aus, sondern meldet (`ICONDAT` Bit 7 → `NORMTEXT`);
bei uns kommen gesperrte gar nicht erst ins Fenster.

**Das Blinken.** `ICONIRQ` in `INTERRUPTS.asm` färbt die fünfzehn Zeichen
des mittleren Kastens (`CRAM+858`, drei Zeilen zu fünf) abwechselnd schwarz
und `ICONGCOL` = 8, also orange. Der Zähler steht auf 30, und die Routine
hängt im Rasterinterrupt `IRQB`, der einmal je Rahmen läuft: **600 ms** je
Halbphase. Das Blinken ist das einzige Zeichen dafür, daß der Modus an ist —
deshalb gehört es dazu.

**Was entfällt:** Die Zifferntasten 1–9 wählten bisher unmittelbar ein
Symbol. Ohne Leiste sieht man die Zuordnung nicht mehr, und sie wählten auch
gesperrte. Der Mausklick bleibt, wandert aber auf die Kästen: links und
rechts blättern, die Mitte führt aus.

---

## E-015 — Die Schriftrolle übernimmt Menüs, Texte und Zahlen

**Sitzung 20, 2026-12-24**

Alles, was das Spiel den Spieler fragt oder ihm sagt, läuft in der
Schriftrolle — Gesprächstexte, Auswahlmenüs, Zahleneingaben. Kein eigenes
Fenster, kein Popup, kein Browserdialog.

**Warum.** Das ist keine Gestaltungsentscheidung, sondern der Befund aus
`PROCS.asm`: Es gibt im ganzen Spiel genau **eine** Menüroutine (`NMENU`) und
genau **eine** Zahleneingabe (`NINPUT`), und beide spielen in derselben Fläche
von fünf Zeilen zu 21 Zeichen. Das Tonfallmenü, das Fragenmenü, die
Waffenauswahl und die Warenliste des Händlers sind dasselbe Bedienelement mit
verschiedenen Flagbytes. Ein Popup daneben wäre eine Erfindung, keine
Rekonstruktion.

Das Einblendungsfenster, mit dem wir Gespräche bisher gezeigt haben, entfällt
damit.

**Die Tasten.** Das Original belegt die beiden Joystickachsen in Menü und
Iconmodus **spiegelbildlich**, und das verhindert, daß ein unbedachter Stoß in
dieselbe Richtung zwei Dinge zugleich tut. Das übernehmen wir:

| | Iconmodus ([E-014](#e-014--der-iconmodus-des-originals-ohne-leiste-darüber)) | Menü und Zahleneingabe |
|---|---|---|
| blättern, Ziffer ändern | A, D oder ←, → | W, S oder ↑, ↓ |
| abbrechen | W, S oder ↑, ↓ | A, D oder ←, → |
| bestätigen | Enter, Leertaste | Enter, Leertaste |
| abbrechen (ergänzt) | Esc | Esc |

**Was wir vom Original übernehmen.** Die wählbare Kopfzeile (`NMENUFLG` Bit 6,
im Spiel nur beim Fragenmenü: „TEXT NOCHMAL SEHEN"), die Zahl rechts neben dem
Eintrag für Preise, den Abschlußeintrag „NICHTS WÄHLEN", und vor allem die
**Obergrenze der Zahleneingabe**: Statt eine zu große Zahl abzuweisen, läßt
`NINPUT` sie gar nicht erst entstehen. Diese Art, einen Fehler unmöglich zu
machen statt ihn zu melden, ist 1986 teurer gewesen als eine Fehlermeldung und
heute die bessere Bedienung.

**Was wir ändern dürfen.** Der gewählte Eintrag darf anders hervorgehoben
werden als durch Umfärben von 21 Farbbytes, solange die Fläche dieselbe
bleibt. Und Mausklick auf eine Zeile wählt sie, wie der Klick auf die Kästen
im Iconmodus.

Belege und Einzelheiten: [Bedienung.md](Bedienung.md), Abschnitt „Die
Schriftrolle als Menü und Eingabefeld", und
[Gespraeche.md](Gespraeche.md).

---

## E-016 — Preise aus dem Spiel, Namen aus der Arbeitsdatei

**Sitzung 20, 2026-12-24**

Die Händlerdaten in `haendler.json` kommen aus **zwei** Quellen, und das
widerspricht nur scheinbar [E-002](#e-002--der-original-quelltext-ist-die-maßgebliche-quelle) („das Original ist die Wahrheit"):

- **Preise, Überschriften und die drei Händlertexte** stammen aus dem
  ausgelieferten Spiel — den Diskettenblöcken ab 600 auf `NIPPON2A.D64`, die
  `SHOPLOAD` zur Laufzeit lädt.
- **Die Warennamen** stammen aus `Referenzen/C64/Editor1a/trade.seq_d`, der
  Arbeitsdatei der Autoren.

**Warum nicht alles aus dem Spiel.** Die Namen liegen dort in `EQUIPTEXT`
($7610), und diese Tabelle ist auf keiner der vier Spieldisketten im
Klartext zu finden. Gesucht wurde mit allen 256 XOR-Schlüsseln, in PETSCII
und in Zeichensatzindizes, auf `NIPPON1A (V2)`, `1B`, `2A` und `2B` — ohne
Treffer. Vermutlich liegt sie gepackt im Hauptprogramm.

**Warum das trotzdem belastbar ist.** `trade.seq_d` ist nicht irgendeine
Quelle, sondern die Datei, **aus der die Diskettenblöcke erzeugt wurden**:
ihre Überschriften, ihre drei Texte je Händler und ihre Preise kehren Zeichen
für Zeichen in den Blöcken wieder. `export.py` prüft das bei jedem Lauf und
bricht ab, wenn auch nur ein Preis abweicht oder eine Überschrift nicht zum
Namen paßt. Bei allen 77 Waren und allen 16 Läden stimmt es.

Damit ist die Rangfolge gewahrt: Wo das Spiel spricht, gilt das Spiel. Die
Arbeitsdatei füllt nur die eine Lücke, die es offenläßt — und sie tut es
nachweislich mit denselben Daten.

**Was daraus folgt.** `Referenzen/Daten/haendler.xml` wird für die Preise
nicht mehr gebraucht. Es bleibt als dritte, unabhängige Bestätigung
stehen — alle drei Quellen nennen dieselben Zahlen.


---

## E-017 — Die Kulissenfarben kommen aus den Autorenbildern, und beweisen sich selbst

**Sitzung 20, 2026-12-24**

Das Ladeninnere färbt `SHOPPIC2` aus `ZS2FARBDT` ($0700), einer Tabelle mit
einer Farbe je Zeichen. Die **oberen 64 Einträge** (das Händlerbild) kommen
aus dem Diskettenblock und sind damit Original. Die **unteren 192** —
darunter Dach, Säulen und Bogen — stehen nirgends:

- $0700 liegt unterhalb von $0800, der Ladeadresse des Hauptprogramms.
- Keine Datei der vier Disketten lädt dorthin (geprüft: alle sechs Dateien
  der Hauptdiskette).
- Im überlieferten Quelltext kommt `ZS2FARBDT` an genau zwei Stellen vor,
  beide in `SHOPPICON` und `SHOPPIC2` — lesend und für die oberen 64.

**Die Entscheidung.** Die Farben werden aus den vierzehn Händler-Screenshots
in `Referenzen/Händler/` abgelesen. Das sind Aufnahmen des laufenden Spiels
von den Autoren selbst, also keine Interpretation, sondern ein Abbild des
ausgelieferten Programms — in der Quellenordnung näher am Original als
`Referenzen/Daten/`.

**Warum das belastbar ist.** Das Verfahren prüft sich an den Daten, die wir
schon haben:

1. Das Zeichenraster jedes Bildes wird über das **Bitmuster** ausgerichtet:
   die 64 Zeichen aus dem Diskettenblock plus die Kulissenzeichen aus
   ZSRAM2, gegen die Punkte des Screenshots. Drei Bilder — `waffen`,
   `ruestungen`, `nahrung` — treffen dabei zu **100 %**. Nur sie werden
   benutzt; die übrigen elf liegen bei 82 bis 94 % und sind offenbar
   nachträglich skaliert worden.
2. Aus jedem dieser drei Bilder wird die Palette gewonnen, indem die
   abgelesene Farbe jedes **Bildzeichens** (192–255) gegen `SHOPICCOL` aus
   dem Diskettenblock gehalten wird. Ergibt das eine eindeutige Zuordnung
   RGB → Farbnummer, so ist bewiesen, daß Raster und Ableseverfahren
   stimmen. Es tut es: **null Widersprüche** in allen drei Bildern.
3. Mit dieser bewiesenen Palette werden dann die Kulissenzeichen gelesen.
   61 Zeichen, und die drei Bilder sind sich über **jedes einzelne** einig.

`export.py` führt diese Prüfung bei jedem Lauf aus (`pruefe_kulissenfarben`)
und bricht ab, sobald ein Bild widerspricht oder die Tabelle nicht mehr
paßt.

**Was offenbleibt.** Die Farbe der Überschriftzeile (Zeile 13 der Vorlage)
ist nicht belegt — die Screenshots sind darüber abgeschnitten. Sie entfällt
bei uns ohnehin, weil die Überschrift in der Schriftrolle als Menükopf
steht, wo sie besser lesbar ist. Siehe
[Offene-Fragen.md](Offene-Fragen.md).

---

## E-018 — Die Monatsnamen kommen aus dem Programm, nicht aus der Tabelle

**Sitzung 20 (2026-12-25)**

Die zwölf Monate von Nippon sind die Tierkreiszeichen. Unsere Spieldaten
führten sie bisher so, wie die Autorentabelle in `Referenzen/Daten/` sie
nennt: `Ratte`, `Ochse`, `Tiger`, `Hase`, `Drache`, `Schlange`, `Pferd`,
`Ziege`, `Affe`, `Hahn`, `Hund`, `Keiler`.

`ICN15BTXT` in TEXTE.asm nennt sie anders — im **Plural** und mit je ein
bis zwei Leerzeichen davor:

```
' RATTEN'  ' OCHSEN'  '  TIGER'  '  HASEN'  ' DRACHEN'  'SCHLANGEN'
' PFERDE'  ' ZIEGEN'  '  AFFEN'  '  HÄHNE'  '  HUNDE'   ' KEILER'
```

**Entschieden:** Es gelten die Namen aus `ICN15BTXT`, mitsamt ihrer
Einrückung. Nach [E-002](#e-002--der-original-quelltext-ist-die-maßgebliche-quelle) entscheidet der Quelltext; die Autorentabelle
ist eine spätere Aufbereitung. Die Einrückung ist nicht Beiwerk, sondern
die von Hand gesetzte Zentrierung der Zeile: `ICON15` schreibt fünf
Leerzeichen und setzt den Eintrag unmittelbar dahinter. Nähme man sie
heraus, müßte man sie im Spielcode wieder erfinden — und dabei raten, denn
sie ist für jeden Namen anders und nicht aus der Länge berechenbar.

**Folge:** `monatsnamen` in `welt.json` enthält die Einträge wortgetreu.
Wer den bloßen Namen braucht, nimmt `.trim()`. Der Test in
`bewegung.test.ts` prüft alle zwölf gegen die Tabelle, und die sechs
Zeitberge (`ICON6BDAT`) bleiben wie bisher dagegen gegengeprüft.

---

## E-019 — Die Spritelagen kommen aus dem Datenblock bei $C200, nicht aus Messungen

**Sitzung 20 (2026-12-25)**

Für die Ausrüstungsfigur im Statusfeld wurden bisher zwei Werte **am Foto
ausgemessen**, weil der Assembler sie nicht nennt: wo die Figur steht
(`FIGUR_HOCH`) und wie weit ihre fünf Teile untereinander sitzen
(`PORTRAET_VERSATZ`). Beim Teil 2 stand sogar ausdrücklich „geschätzt" im
Werkzeug, weil der Startcharakter dort nichts trägt und es nichts zu messen
gab (Frage D10).

Beides ist jetzt gegenstandslos. `INIT` in NIPPON.asm kopiert sechs Seiten
von **$C200 nach $0200**, und in diesem Block liegen die drei
VIC-Schattenregistersätze `V1` ($0400), `V2` ($0423) und `V3` ($0446), die
der Rasterinterrupt `IRQB` in den VIC schreibt. `V2` ist der Satz des
Statusfelds. Er steht als Teil der Programmdatei `A` auf der Diskette und
enthält für jedes der acht Sprites X, Y, Farbe und Gestalt.

Die Figur steht danach so:

| Sprite | Teil | X | Y | Bildpunkt |
|---|---|---|---|---|
| 0 | Kopf | 44+256 | 172 | 276 / 118 |
| 4 | Rumpf | 44+256 | 180 | 276 / 126 |
| 5 | Oberkörper | 44+256 | 184 | 276 / 130 |
| 6 | Hüfte | 44+256 | 197 | 276 / 143 |
| 7 | Beine | 44+256 | 200 | 276 / 146 |

**Die Umrechnung ist nicht die übliche.** Waagerecht schon: `IRQB` setzt
$D016 auf %00001000, also 40 Spalten, und die linke Bildkante liegt auf
Spritekoordinate 24. Senkrecht steht in $D011 aber %00010111 — **RSEL = 0
und YSCROLL = 7**. Das Spiel zeigt 24 Zeichenzeilen und schiebt den Inhalt
vier Rasterzeilen tiefer als im Normalfall; die Spritekoordinate zählt
davon unbeirrt weiter. Der Abstand ist damit **54**, nicht 50.

Diesen Faktor habe ich zuerst übersehen und daraus geschlossen, die Figur
beginne auf Punkt 122. Zwei Gegenproben zeigten den Fehler: Bei 122 läge
das Haar nicht über dem Gesicht, sondern darin, und die Beine ragten in die
Füße der Vorlage. Bei 118 stimmt beides auf den Punkt — und die
Symbolkästen aus `V3` (Y = 227) landen auf 173, genau dem Wert, der in
einer früheren Sitzung am Foto gemessen wurde.

**Entschieden:** Es gilt der Datenblock, mit dem Abstand 54.

1. Die Figurhöhe **bestätigt** die frühere Fotomessung: 118.
2. Der Versatz von Teil 2 ist **12**, nicht die geschätzten 11. Damit ist
   D10 beantwortet, ohne daß ein unskaliertes Foto nötig war.
3. Die Lage der Waffe an der Figur ist damit überhaupt erst bestimmbar.

**Folge:** Wo der Assembler schweigt, wird künftig erst im Datenblock
nachgesehen, bevor gemessen wird. Gemessene Werte bleiben zulässig, aber
nur mit dem Vermerk, daß keine Quelle gefunden wurde.

---

## E-020 — Spielstände als JSON im Browserspeicher, Fenster in der Schrift des Spiels

**Stand:** Sitzung 35, beschlossen und umgesetzt.

### Worum es geht

Das Original speicherte auf Diskette: eine Seite je Spielstand, der Name
des Charakters darauf. Im Browser gibt es keine Diskette, und einen Server
soll das Spiel nicht brauchen — es ist eine einzelne Seite, die man
irgendwohin legen kann.

### Was entschieden wurde

**Der Spielstand liegt als JSON im `localStorage`.** Fünf Plätze, jeder mit
frei wählbarem Namen. Ein Stand ist knapp tausend Zeichen groß.

Der `localStorage` gehört dem einzelnen Besucher und der einzelnen Herkunft
(Protokoll, Rechnername, Port). Wer das Spiel auf eine Webseite stellt,
bekommt damit von selbst, was gewünscht ist: Jeder Besucher hat seine
eigenen Stände, auf seinem eigenen Rechner, und der Server erfährt nichts
davon und speichert nichts. Es gibt keine Anmeldung, keine Benutzerkonten
und keine Daten, die irgendwohin abfließen könnten.

**Gespeichert wird nur, was sich nicht wiederherstellen läßt:** der
Charakter, wo er steht, in welcher Stadt. Stadtkarten, Leute und Gegner
werden beim Laden neu aus den Spieldaten erzeugt. Das hält den Stand klein
und macht ihn verträglich mit späteren Fassungen der Daten — eine neue
Stadtkarte bricht keinen alten Stand.

**Geladen wird in den vorhandenen Helden hinein, nicht als Ersatz.** Überall
im Spiel liegen Verweise auf das Heldenobjekt; ein Austausch ließe sie ins
Leere zeigen. `uebertragen` schreibt Feld für Feld und läßt stehen, was der
Stand nicht kennt — so überlebt ein alter Stand das Hinzukommen neuer
Charakterwerte.

**Jeder gelesene Stand wird geprüft.** Er kann aus einer älteren Fassung
stammen, von Hand geändert oder halb geschrieben worden sein. Eine
Fassungsnummer und eine Prüfung der Pflichtfelder weisen ab, was nicht paßt;
ein abgewiesener Stand ist ein leerer Platz, kein Absturz.

**Jeder Zugriff ist gegen Ausnahmen gesichert.** `localStorage` wirft im
privaten Modus mancher Browser, bei `file://` und wenn der Platz voll ist.
Ein fehlgeschlagenes Speichern ist eine Meldung wert, aber kein Grund, das
Spiel anzuhalten.

### Die Fenster

Bis zu dieser Sitzung schrieb das Testmenü mit `8px monospace` — einer
Fremdschrift, die beim Vergrößern des Bildes weichgezeichnet wird, während
alles andere pixelgenau bleibt. Fenster benutzen jetzt **denselben
Zeichensatz wie die Schriftrolle**.

Das geht auf, weil die Schrift des Statusbereichs invers ist: Zeichen 32 ist
ein voller Block, die Buchstaben sind Aussparungen darin. Man malt schwarz,
füllt die Fläche mit Zeichen 32 und schreibt den Text hinein — das Papier
ist der Hintergrund, die Buchstaben sind die Löcher. Ein Fenster entsteht
von selbst und sieht aus wie das Spiel, weil es das Spiel ist.

Sechsunddreißig Zeichen je Zeile, höchstens dreizehn Zeilen: so viel faßt
das Kartenfenster. Was der Zeichensatz von 1986 nicht kennt — Gedankenstrich,
typografische Anführungszeichen, Unterstrich —, bildet `zeichenNummer` jetzt
auf das nächstliegende Zeichen ab, statt es stumm wegfallen zu lassen.

### Warum nicht anders

**Eine Datei zum Herunterladen** wäre der Diskette am nächsten, verlangt aber
bei jedem Speichern einen Dialog und beim Laden das Wiederfinden der Datei.
Als *zusätzlicher* Weg ist das später sinnvoll — der Stand ist JSON und läßt
sich unverändert in eine Datei schreiben.

**IndexedDB** kann mehr und ist asynchron; für tausend Zeichen je Stand ist
das Aufwand ohne Gewinn.

**Ein Server mit Konten** widerspricht dem Wesen der Sache. Das Spiel soll
eine Seite sein, die man irgendwohin legt und die dann läuft.

### Folgen

- `Spiel/src/spielstand.ts` hält Format, Zugriff und das Menü.
- `Spiel/src/fenster.ts` hält die Fensterdarstellung, für Testmenü,
  Spielstand und was noch kommt.
- Taste **F2** öffnet das Standfenster, aus dem Spiel wie aus dem Testmenü.
- Der Startplatz des Testmenüs bleibt, wo er war (`nippon.startplatz`): Er
  gehört zur Testsitzung, nicht zum Charakter.

---

## E-021 — Speichern und Laden liegen auf Symbol 7 „Programm"

**Sitzung 22.** Das Standfenster lag auf Taste F2, einer Erfindung von uns.
Es gehört dorthin, wo das Original es hatte.

### Der Befund im Quelltext

`ICON7TXT` in TEXTE.asm nennt die Einträge des Menüs, das Symbol 7 öffnet:

```
ICON7TXT        DAT 'SPIEL SPEICHER' 206
                DAT 'SPIEL VERLASSE' 206
                DAT 'PAUS' 197
                DAT 'SCHATTIERUNG AN/AU' 211
                DAT 'NEUE POSITIO' 206
                DAT 'MOMENTANE POSITIO' 206
                DAT 'KOLLISION AN/AU' 211
                DAT 'FEINDE AN/AU' 211
                DAT 'POK' 197
```

Symbol 7 trägt eine **Diskette** als Bild, und es ist eines der sieben, die
`ICONCHK` nie sperrt. Das Handbuch nennt es „Programm" und erklärt nicht,
was es tut — hier steht es.

**Die Einträge 4 bis 9 sind das Testmenü des Originals.** `ICON7` zeigt
drei Einträge, und neun, wenn `CHEATCTR = 3` ist. Hochgezählt wird dort von
`CHEATTST` bei jedem ausgelösten Symbol, gegen `CHTDAT DAT 11, 1, 17` —
nullbasierte Symbolindizes, also **Essen (12), Gehen (2), Schlafen (18)**
in dieser Reihenfolge. Jedes andere Symbol setzt den Zähler zurück. Damit
ist belegt, daß unser Testmenü kein Fremdkörper ist, sondern die
Wiederherstellung dessen, was die Autoren selbst eingebaut hatten.

### Was wir übernehmen

| Eintrag | Bei uns |
|---|---|
| SPIEL SPEICHERN | öffnet das Standfenster zum Speichern |
| SPIEL VERLASSEN | **fällt weg** |
| PAUSE | hält Gegner und Zeichensatzanimation an, bis ein Knopf kommt |
| *neu:* SPIEL LADEN | öffnet das Standfenster zum Laden |

**`SPIEL VERLASSEN` fällt weg**, weil `QGAMEEXE` auf `JMP 64738` endet —
einen Kaltstart des C64. Im Browser gibt es dazu keinen Gegenpart: Den Tab
schließt der Spieler selbst, und ein Hauptmenü, in das man zurückkehren
könnte, haben wir noch nicht.

> **Überholt seit [E-029](#e-029--das-spiel-übersteht-ein-neuladen-der-seite).**
> Das Hauptmenü gibt es seit Sitzung 22, und seit das Spiel ein Neuladen
> der Seite übersteht, ist dieser Eintrag der einzige Weg dorthin. Er ist
> wieder da und führt ins Hauptmenü statt in einen Kaltstart.

**`SPIEL LADEN` kommt hinzu.** Das Original lud einen Stand ausschließlich
im Hauptmenü beim Start (`MAINMENU` → `OLDGAME` → `CHARLOAD`), weil dabei
die Diskette gewechselt werden mußte. Diese Einschränkung ist technisch,
nicht spielerisch; im Browser kostet das Laden nichts. Solange es kein
Hauptmenü gibt, wäre ein Stand ohne diesen Eintrag unerreichbar.

### Die beiden Sperren des Originals

`SAVEGAME` in NIPPON.asm verweigert den Dienst in zwei Lagen und meldet
`NTEXTTXT` — „DAS IST NICHT MÖGLICH":

```
SAVEGAME        LDA ATTACKFLG
                BNE SAVEGAMEF      ; im Kampf nicht
                LDA MAPFLG
                BEQ SAVEGAMEA
                LDA CITYNR
                CMP #38 ; MOKUTEKI ; und in der Zielstadt nicht
                BNE SAVEGAMEA
SAVEGAMEF       LDA #0
                JMP NORMTEXT
```

Beides übernehmen wir. Im Kampf nicht zu speichern verhindert, daß man
einen verlorenen Kampf beliebig oft neu beginnt; in **Mokuteki** nicht zu
speichern verhindert, daß man sich in der Zielstadt festsetzt, deren
Schlußrätsel den Charakter sonst in einer Sackgasse ließe. Das **Laden**
sperren wir nicht — es ist der Ausweg, nicht die Falle.

### Folgen

- Taste **F2 entfällt**. Der Weg führt über den Iconmodus (Leertaste),
  Symbol 7, dann durch das Menü in der Schriftrolle.
- `Standmenue.oeffnen` bekommt einen **Zweck** — speichern oder laden.
  Das Fenster zeigt im Titel, worum es geht, und Enter tut das eine oder
  das andere, statt es aus der Belegung des Platzes zu erraten.
- Der **Cheatcode des Originals** (Essen, Gehen, Schlafen) ist noch nicht
  umgesetzt; unser Testmenü liegt weiter auf Taste C.

---

## E-022 — Symbol 5 „Status": vier Fragen, und wo wir vom Original abweichen

**Sitzung 22.** `ICON5` fragt zuerst, worum es geht (`ICON5TXT`: „ FRAGEN ZU "
mit GOLD, STATUS, GESUNDHEIT, WERKZEUG) und springt dann in eine von vier
Routinen (`ICON5DAT`). Alle vier sind übernommen. Drei Stellen weichen ab,
und jede hat einen Grund.

### 1. Der Umbruch geschieht an Wortgrenzen

Das Original schreibt zeichenweise. `NPRINTC` prüft vor jedem Zeichen, ob
`NPSPALTE` schon 21 erreicht hat, und bricht dann um — **mitten im Wort**:

```
NPRINTC         LDX NPSPALTE
                CPX #21
                BCC NPRINTCA
                JSR NPRINT2      ; Zeilenumbruch
```

Bei der Gesundheit fällt das auf. `ICON5R2PR` hängt vor jede weitere
Meldung ein „ UND" an die laufende Zeile, und „IHR SEID VERFLUCHT UND" sind
zweiundzwanzig Zeichen — das letzte D stünde allein in der nächsten Zeile.
Wir brechen statt dessen an Wortgrenzen um. Dieselbe Breite, derselbe
Inhalt, nur ohne den zerrissenen Wortrest.

### 2. „KEINE" statt eines fremden Wertes

`ICON5R1` liest den Zustand der Ausrüstung, ohne zu prüfen, ob überhaupt
etwas angelegt ist:

```
                LDX MOMWEAPON
                LDA DAMAGECTR,X
                CLC
                ADC #12
                JSR NORMTEXT
```

Mit bloßer Hand steht in `MOMWEAPON` die 19 — `DAMAGECTR+19` ist aber der
Abnutzungszähler der vierten **Rüstung**. Ohne Rüstung steht in `MOMARMOR`
die 9, und `DAMAGECTR+16+9` fällt auf `STEEDSTAT`, den Zustand des Pferdes.
Das Original zeigt dort also den Zustand eines ganz anderen Dings.

Wir schreiben „KEINE". Das ist kein Eingriff ins Spiel: Es gibt keinen
Zustand anzuzeigen, wenn nichts angelegt ist.

### 3. Eine Meldung, wo das Original schweigt

Hat man kein Werkzeug, zeigt `NLIST` eine leere Liste — Kopfzeile,
Schlußzeile, nichts dazwischen. Wir sagen „IHR TRAGT KEINERLEI WERKZEUG BEI
EUCH.", wie schon bei der Ausrüstung (`NICHTS_DABEI`). Eine stumme Rolle
sieht nach einem Fehler aus.

### Was unverändert bleibt

- **Die Sklavenzeile erscheint nur mit Sklaven** (`LDA SLAVE / BEQ`).
- **Der Name der Waffe steht nicht dabei**, nur ihr Zustand — das Stück
  selbst sieht man an der Ausrüstungsfigur.
- **Die Krankheit beendet die Gesundheitsprüfung** (`JMP STATPRINT` statt
  `JSR`): Wer krank ist, erfährt nichts mehr über seinen Widerstand.
- **„EUCH GEHT ES GUT" kommt nur, wenn gar nichts anlag** — `ICON5R2E`
  prüft `FOUNDVAR`.
- **Hunger meldet sich bei null**, Müdigkeit erst darunter: `LDA HUNGERCTR
  / BMI … / BNE …` gegen `LDA SLEEPCTR / BPL …`.
- **Die Werkzeugliste zeigt nur, was man besitzt** (`NMENUFLG` Bit 2,
  `NMGETSTR3`), mit der Stückzahl rechts (Bit 4) und „KNOPF ZUM VERLASSEN"
  als Schlußzeile (Bit 3).

### Nebenbefund: die Bits von `NMENUFLG`

Beim Lesen von `NMENU` sind sie vollständig geworden. `NLIST` und `NMENU`
sind **derselbe Einsprung** (beide `PR+$2A`); nur die Flags unterscheiden
Menü und Liste.

| Bit | Wirkung | geprüft in |
|---|---|---|
| 0 | alle Einträge zeigen, ohne Besitzprüfung | `NMGETSTRC` |
| 1 | zweite Quelle für die Einträge | `NMGETSTRC` |
| 2 | nur zeigen, was man besitzt (`NMENUWPTR`) | `NMGETSTR3` |
| 3 | Schlußzeile „KNOPF ZUM VERLASSEN" statt „NICHTS WÄHLEN" | `NMGETSTRA` |
| 4–5 | eine Zahl je Eintrag: ein Byte (16) oder ein Wort (32) | `NMPRNTSTR` |
| 6 | die Kopfzeile ist mitwählbar | `NMSELON` |
| 7 | die Kopfzeile wird gezeigt | `NMENU` |

### Folgen

- `Spiel/src/status.ts` hält die vier Antworten, prüfbar ohne Spieldaten.
- `STUFENNAMEN` (`LEVELTXT`) und `ZUSTANDSNAMEN` (`NTEXTTXT` 12–15) stehen
  dort als Konstanten, wie `ICON4_MENUE` in `ausruestung.ts`.
- `NICHTS_WAEHLEN` und `KNOPF_ZUM_VERLASSEN` sind jetzt Konstanten in
  `rolle.ts`.

---

## E-023 — Das Gelände wirkt, die Uhr läuft in Echtzeit

**Sitzung 22.** Die Geländewirkungen aus
[Zustaende.md](Zustaende.md), Abschnitt 5a, sind umgesetzt. Drei
Entscheidungen waren dabei zu treffen.

### 1. Die Spieluhr läuft nicht mehr pro Schritt

Bis hierher zählte `schritt()` eine Spielminute je Schritt. Das Original
macht es anders: `MINUTE` wird in `NMIROUT` hochgezählt, also **in
Echtzeit**; `CLOCK` rechnet daraus nur Stunden, Tage und Monate. Wer
stehenbleibt, altert trotzdem.

`NMIINIT` lädt Timer A von CIA 2 aus `NMIDAT` mit `$EF42` (61250) und Timer
B mit 8, und `CIA2+15 = %01000001` läßt B die Unterläufe von A zählen:
61250 × 8 Takte sind bei 985248 Hz rund **0,497 Sekunden** je Spielminute.
Ein Spieltag dauert damit zwölf Minuten.

Wir rechnen den Wert im Code aus, statt ihn als Zahl hinzuschreiben —
dann steht die Herleitung neben dem Ergebnis.

**Folge:** Hunger, Müdigkeit und Alterung laufen damit auch im Stehen
weiter. Das ist im Original so und ändert, wie sich das Spiel anfühlt:
Trödeln kostet.

### 2. Nur die Mitte, nicht die ganze Breite

`PLPCMPIN` wertet beide Kacheln unter der 24 Pixel breiten Figur aus. Wir
nehmen das Feld der Figur und seinen rechten Nachbarn — das ist dieselbe
Überdeckung, solange man auf dem Raster steht, und das tut man bei uns
immer. Damit kommt auch der doppelte Feuerschaden zwischen zwei
verschiedenen Kacheln heraus.

### 3. Das Feuer bekommt das Rot der Lava — die einzige Farbabweichung

Die neun Feuerkacheln bilden einen Vulkan: Kachel 18 ist der Herd in der
Mitte und flackert (`schleife`, zwei Bilder), die acht ringsum scrollen in
ihre Himmelsrichtung — das ist die fließende Lava.

Auf der Diskette trägt der Herd Farbe 8 (orange, Byte `$88`), die Lava
Farbe 2 (rot, `$22`). **Wir zeichnen beide rot.** Das gesprenkelte Orange
läßt den Herd im Browser wie ein Loch in der Lava aussehen statt wie ihren
heißesten Punkt. Thorsten Sommermann hat es so angewiesen, und als Autor
entscheidet er über solche Fragen.

Die Änderung steht in `Werkzeuge/export.py` als eigene Funktion
`feuerrot()`, damit sie auffällt und rückgängig zu machen ist. Es ist die
**einzige** Stelle, an der wir eine Originalfarbe ändern.

### Was noch fehlt

Artefakte gibt es im Charakter jetzt als Bitfeld `ARTEFAKTS`, aber zu
finden sind sie nicht: `ARTPOS` fehlt uns (Frage A40). Der Ring von Igaku
und das Amulett von Hi schützen also korrekt — nur hat sie niemand.

Nach `GAMEEND` ruht das Spiel; einen Neustart gibt es noch nicht.

## E-024 — Der Spielstand darf als Datei aus dem Browser heraus

**Entscheidung:** Das Fenster „SPIEL SPEICHERN" trägt unter den fünf
Plätzen einen sechsten Eintrag: **ALS DATEI SICHERN**. Er legt den
aktuellen Spielstand als JSON-Datei im Downloads-Ordner ab, benannt nach
Ort und Zeitpunkt — `nippon-akuji-20261226-1438.json`.

**Begründung:** [E-020](#e-020--spielstände-als-json-im-browserspeicher-fenster-in-der-schrift-des-spiels)
legt die Spielstände in den `localStorage`. Das ist bequem und reicht
für das Spielen, hat aber zwei Lücken, die das Original nicht hatte:

1. Der Browserspeicher gehört dem Browser. Wer seine Daten löscht —
   oder wessen Browser es von selbst tut —, verliert alles.
2. Er bleibt auf diesem Rechner und in diesem Browser. Die Diskette von
   1988 konnte man einstecken und mitnehmen.

Die Datei schließt beide Lücken und kostet nichts: Sie ist dasselbe
JSON, das ohnehin geschrieben wird, nur mit Einrückung.

**Im Original:** Nicht vorhanden. `ICON7` kennt nur die Diskette. Diese
Abweichung ist also eine Ergänzung, keine Änderung — das Speichern auf
die fünf Plätze bleibt, wie es war.

**Der Rückweg** steht ebenfalls, auf zwei Arten:

1. Im Fenster „SPIEL LADEN" trägt derselbe sechste Eintrag die
   Aufschrift **AUS DATEI LADEN** und öffnet den Dateiwähler.
2. Eine JSON-Datei, die man **auf das Spielfenster zieht**, wird
   geladen. Das ist die nächstliegende Geste, die ein Browser für
   „Diskette einlegen" kennt. Sie wirkt auch, während „WILLKOMMEN IN
   NIPPON" steht — wer nach dem Tod eine Sicherung hereinzieht, soll
   nicht erst durchs Menü müssen.

**Was von außen kommt, wird geprüft.** `ausText` parst und schickt das
Ergebnis durch dieselbe Schranke wie den Browserspeicher (`istStand`):
richtige Fassung, Charakter mit allen Pflichtfeldern, Weltplatz,
Stadtnummer. Was daran scheitert, wird nicht halb übernommen, sondern
gar nicht — die Rolle sagt „DIESE DATEI IST KEIN SPIELSTAND."

---

## E-025 — Wer fliegt, bleibt unbehelligt

**Sitzung 22.** Thorsten beim Spielen: „beim flug mit dem pferd stoppt
es bei gegner kollision. das pferd sollte über die gegner rüberfliegen",
und gleich darauf: „gegner sollten während des Fluges nicht angreifen
können".

Der erste Teil ist eine Fehlerbehebung, der zweite eine Entscheidung.

**Das Überfliegen steht im Quelltext.** `PLPOSCMP` hat drei Zweige, und
nur zwei davon sehen nach, wer auf dem Zielfeld steht. Der Fußgänger
fällt nach `PLPCMPIN` durch, wo `PLPOSC1` die Sprites prüft; das Schiff
springt nach seiner Geländeprüfung mit `BMI PLPCMPIN` dorthin zurück.
Der Pferdezweig — im Quelltext mit dem Kommentar `;STUTE` versehen —
endet mit `CLC / RTS` und erreicht diese Stelle nie:

```asm
PLPOSCMPC LDA PLRRAM1 ;STUTE
          AND #63
          CMP #VOID
          BNE PLPCMPCB
PLPCMPCA  JMP PLKOL6
PLPCMPCB  LDA PLRRAM2
          AND #63
          CMP #VOID
          BEQ PLPCMPCA
          CLC
          RTS
```

Im Flug hält einzig `VOID` auf, der leere Rand der Karte. Daß unser
Spiel vor Gegnern und Leuten stehenblieb, war schlicht ein Fehler:
Die Sperre lag in `gehen`, außerhalb von `schritt`, und fragte die
Gestalt nicht.

**Das Nichtangreifen steht dort nicht.** `PLAYER` ruft `KOLLISION` ohne
jede Rücksicht auf `SHAPE`, und `KOLL1EXE` schlägt zu, sobald die
Sprites einander berühren — auch beim Reiter. Im Original fiel das nie
auf, weil der Reiter die Gegner gar nicht erst überfliegen konnte: Er
wich ihnen aus, also berührten sich die Sprites selten.

Mit dem behobenen Überfliegen wäre daraus eine Merkwürdigkeit geworden
— man fliegt über einen Gegner hinweg und bekommt im Vorbeiflug einen
Schlag ab. Thorsten als Autor hat entschieden: **Wer fliegt, ist außer
Reichweite.** Die Gegner ziehen und erscheinen weiter wie bisher, nur
ihre Hiebe bleiben aus, solange `SHAPE` auf dem Pferd steht.

Das ist die seltene Entscheidung gegen den Buchstaben des Originals zugunsten seines
Sinnes. Sie steht hier, damit sie später nicht als Fehler
zurückgebaut wird.

## E-026 — Die Webseite wird statisch gebaut, aus einem eigenen Quellverzeichnis

Die bisherige Webseite lief unter **Grav**, einem CMS in PHP. Thorsten
will von PHP weg. Die neue Seite wird darum **einmal gebaut** und
besteht danach nur noch aus HTML, CSS, Bildern und dem Spiel — das
läuft auf jedem Webserver und braucht keine Laufzeitumgebung.

**Die Inhalte ziehen um, einmalig.** `Homepage/werkzeuge/sammeln.py`
liest `Homepage-Grav/user/pages/` und legt alles nach
`Homepage/quelle/` — Texte als JSON, Bilder und Klänge als Dateien.
Danach wird Grav nicht mehr gebraucht; der 2,5-GB-Ordner kann weg.
Deshalb liegt `Homepage/quelle/` mit im Repository, obwohl es
abgeleitete Daten sind: Es ist von da an die einzige Quelle.

**Spieldaten kommen nicht aus Grav.** Die Grav-Seiten führten Städte,
Personen und Teleporter mit eigenen Koordinaten (`lat`/`long` in
Bildpunkten). Das war eine Abschrift von 2016, und Abschriften
veralten. Die Karte nimmt ihre Punkte darum aus
`Spiel/public/daten/`, also aus denselben Dateien, aus denen auch das
Spiel liest und die unmittelbar aus den Disketten entstehen
([E-002](#e-002--der-original-quelltext-ist-die-maßgebliche-quelle)). Geprüft an Mokuteki: Grav sagt `lat: -8042,
long: 5033`, geteilt durch 16 ergibt das 314/502 — genau unser Wert.

**Das Aussehen bleibt das des Museums.** Hellerer Grund, die
Bergsilhouette mit der aufgehenden Sonne im Kopf, Überschriften im
Hausfont **Torii** in Rot (`#E42A36`), die Bereiche als weiße Zeichen
in roten Kreisen. Übernommen sind der Font, die zwölf SVG-Zeichen und
die Kopfanimation (Tumult Hype), alle unverändert aus dem alten Theme;
neu gezeichnet ist nur ein Joystick für das Spiel, weil das Logo des
Museums selbst ein roter Kreis ist und im roten Kreis der Kachel
verschwände. Das Bootstrap darunter — 380 KB, von denen die Seite
einen Bruchteil nutzte — ist durch knapp 300 Zeilen eigenes CSS
ersetzt.

**Keine fremden Bibliotheken im Bau.** `bauen.py` kommt mit der
Standardbibliothek aus: ein kleiner YAML-Leser für die Seitenköpfe,
ein Markdown-Wandler, der genau so viel kann wie die Texte verlangen,
und Vorlagen als Python-Zeichenketten. Dasselbe gilt für die Bilder —
`Homepage/werkzeuge/png.py` liest und schreibt PNG selbst, weil PIL
hier nicht installiert ist.

**Was gebaut wird, wird nicht eingecheckt.** `Homepage/dist/` und die
856 Kartenkacheln entstehen beim Bau; fehlen die Kacheln, erzeugt
`bauen.py` sie selbst. Nur `Homepage/quelle/` liegt im Repository.

## E-027 — Die Karte rechnet in Feldern, nicht in Bildpunkten

Die alte Leaflet-Karte war **verzerrt**, und der Grund ließ sich
nachweisen: Ihre Kachelpyramide unter
`user/pages/images/interactive/` reicht bis **Zoom 6** — das sind
10240 × 16384 Punkte, also die doppelte Kartenbreite —, während das
Skript der Seite `mapMaxZoom = 5` angibt. Dazu kam eine von
gdal2tiles übernommene `crs.transformation` samt eigener `crs.scale`,
die für Landkarten gedacht ist, nicht für ein Raster aus 16 × 16
Punkten.

Die neue Karte rechnet in der Einheit, in der die Karte selbst gemacht
ist: **im Feld**. Die Welt ist 320 Felder breit und 512 hoch.
`L.CRS.Simple` skaliert mit 2^zoom, eine 256er Kachel deckt also
256 / 2^zoom Felder ab — bei Zoom 0 genau 256 Felder, bei Zoom 4
genau 16. Danach schneidet `Homepage/werkzeuge/karte.py` die Kacheln,
und beides paßt ohne Umrechnung zusammen. Der Nebengewinn: Die
Koordinate eines Markers **ist** die Spalte und Zeile aus dem
Spielstand.

Zwei Dinge mußten dafür anders sein als bei Leaflet üblich:

- **Die y-Achse zeigt nach unten.** `L.CRS.Simple` läßt sie nach oben
  laufen (Transformation `(1, 0, -1, 0)`), dann wird aus Zeile 512 der
  Bildpunkt −512 und Leaflet sucht Kacheln mit negativer Nummer. Mit
  `(1, 0, 1, 0)` zählt die Karte von oben, wie das Spiel auch.
- **Kleine Zoomstufen mitteln, große lassen weg.** Bei acht und
  sechzehn Punkten je Feld bleibt die Zeichnung der Kachel erkennbar;
  da wird nur jeder zweite Punkt genommen, und die harte C64-Kante
  bleibt stehen. Bei vier Punkten und weniger entschiede der Zufall,
  welcher Punkt die Farbe des ganzen Feldes bestimmt — dort steht
  stattdessen die Durchschnittsfarbe der Kachel. Erst damit wird die
  Übersicht lesbar: Wasser blau, Wald grün, Berge braun, die Lava im
  Süden rot.

Die Randkacheln ragen über die Karte hinaus. Sie bekommen einen
Alphakanal, damit dort der Seitenhintergrund durchscheint statt eines
schwarzen Balkens.

## E-028 — Der Text jeder Seite liegt als eigene Markdown-Datei

**Entschieden in Sitzung 22.**

Der Text jeder Seite der Homepage liegt unter
`Homepage/quelle/texte/` als eigene Markdown-Datei und wird dort von
Hand gepflegt. 659 Dateien: sieben Hauptseiten, fünf Unterseiten,
sieben Übersichten und 638 Einzelseiten.

**Begründung.** Die Texte kamen aus dem Grav-System und lagen
gesammelt in einer JSON-Datei — maschinenlesbar, aber zum Schreiben
untauglich. Wer einen Satz nachbessern will, soll eine Datei öffnen
und nicht in JSON nach Anführungszeichen suchen. Die Dateien liegen
im Repository, jede Änderung ist also eine Änderung mit Verlauf.

**Was in den Dateien steht und was nicht.** In der Datei steht nur
der Text. Überschrift, Karten, Tabellen, Bewohnerlisten und alles
andere aus den Spieldaten erzeugt der Bau. Der Titel kommt aus den
Daten, damit er auch in der Navigation und in Verweisen stimmt.

**Drei Seiten mit Platzhaltern.** Startseite, Kartenseite und
Spielseite enthalten etwas, das nicht Text ist. Wo es steht,
bestimmt ein Platzhalter in der Textdatei — `{{kacheln}}`,
`{{karte}}`, `{{spiel}}` — und damit der Text, nicht der Code. Läßt
man ihn weg, erscheint das Stück nicht.

**Eine fehlende Datei** läßt den Bau auf `inhalt.json` zurückgreifen,
die Daten der alten Grav-Seite; so geht nichts verloren, wenn eine
Seite hinzukommt. Eine **leere** Datei ist dagegen eine Entscheidung
und läßt die Seite ohne Text. `werkzeuge/texte.py` legt an, was
fehlt, und rührt Vorhandenes nicht an.

**Auch die Bilder stehen, wo ihr Platzhalter steht.** Was der Bau
erzeugt — Stadtpläne, Kartenausschnitte, die Weltkarte, das
Spielfenster, die Bilder aus den Spieldaten — wird über
`{{stadtplan}}`, `{{umgebung}}`, `{{bilder}}`, `{{kacheln}}`,
`{{karte}}` und `{{spiel}}` eingesetzt. Fehlt der Platzhalter,
erscheint das Stück nicht: Wer den Plan einer Stadt nicht zeigen
will, streicht eine Zeile.

Eigene Bilder bindet gewöhnliches Markdown ein,
`![Unterschrift](datei.png)`; die Datei gehört nach
`quelle/bilder/eigene/`. Gesucht wird erst im Bildordner der Seite,
dann dort, so daß der bloße Dateiname genügt. Dieser Ordner ist der
einzige unter `bilder/`, der nicht aus den Originaldaten oder aus
Grav stammt — er ist für das, was später von Hand dazukommt.

## E-029 — Das Spiel übersteht ein Neuladen der Seite

**Sitzung 23.** Auf der Museumsseite steckt das Spiel in einem `iframe`.
Lädt der Besucher die Seite neu — versehentlich, nach einem Wechsel des
Netzes, oder weil er einen anderen Teil der Seite besucht hat und
zurückkommt —, startet das Spiel mit. Alles, was seit dem letzten
Speichern geschah, war fort.

Das konnte dem Original nicht passieren: Eine Diskette vergißt nicht von
selbst, und der C64 lud nur, wenn man es ihm sagte.

### Was wir tun

Das Spiel schreibt laufend mit, wo es steht — in einen eigenen Eintrag
`nippon.laufend`, **neben** den fünf Plätzen, nicht in einen davon. Beim
Start nimmt es den Faden von selbst wieder auf und meldet „WEITER WIE
ZUVOR."; das Hauptmenü erscheint nur, wenn kein Faden daliegt.

Geschrieben wird bei `pagehide`, beim Verbergen der Lasche und alle vier
Sekunden. Der Takt ist der Rückhalt für den Fall, daß der Browser das
`iframe` ohne Vorwarnung aufgibt.

### Warum das kein Spielstand ist

Die fünf Plätze gehören dem Spieler, dieser Eintrag dem Programm. Daraus
folgt zweierlei:

**Die Sperren von `SAVEGAME` gelten hier nicht.** Das Original verweigert
das Speichern im Kampf und in Mokuteki, damit niemand eine verlorene
Lage zurücknimmt. Diese Absicht bleibt gewahrt: Es steht immer nur der
neueste Augenblick da und nie ein älterer, also läßt sich damit nichts
zurückspulen. Den Fortschritt zu verlieren, weil der Browser neu lädt,
wäre dagegen keine Strafe für schlechtes Spiel, sondern für den falschen
Tastendruck.

**Beim Tod verfällt der Faden.** Sonst stünde der Gestorbene beim
nächsten Laden wieder auf den Beinen, kurz vor seinem Ende — und das
Hauptmenü hätte nichts mehr zu sagen.

### `SPIEL VERLASSEN` kommt zurück

[E-021](#e-021--speichern-und-laden-liegen-auf-symbol-7-programm) hat den
zweiten Eintrag des Menüs hinter Symbol 7 gestrichen, mit der Begründung:
„ein Hauptmenü, in das man zurückkehren könnte, haben wir noch nicht."

Das stimmt seit Sitzung 22 nicht mehr, und mit der Fortsetzung wird der
Eintrag **notwendig**: Bisher war das Neuladen der Seite der einzige Weg
vom laufenden Spiel zurück ins Hauptmenü. Nimmt man ihm diese Wirkung,
ohne einen anderen Weg zu öffnen, käme niemand mehr zu einem neuen
Spiel, ohne zu sterben.

Der Eintrag heißt wie im Original und tut, was `QGAMEEXE` im Rahmen des
Browsers tun kann: Er läßt den Faden fallen und kehrt ins Hauptmenü
zurück. Gefragt wird vorher — das Original fragt bei „NEUES SPIEL"
ebenso (`LDA #20 / JSR NORMTEXT`, „WOLLT IHR WIRKLICH ?").

---

## E-030 — Die Analyse kommt mit auf die Seite

**Sitzung 23.** Die fünfzehn Dokumente unter `Dokumentation/` werden als
eigener Bereich der Homepage veröffentlicht.

### Warum

In CLAUDE.md steht seit dem ersten Tag:

> Erkenntnisse über das Original sofort in `Originalanalyse.md` festhalten
> — die Analyse ist der eigentliche Projektwert, der Code folgt daraus.

Wenn das stimmt, gehört sie nicht in einen Ordner, den nur sieht, wer das
Projekt auscheckt. Sie ist elftausend Zeilen über ein Spiel, das es seit
1988 gibt und über das sonst fast nichts geschrieben steht: wie die
Trefferformel rechnet, warum ein Spruch mißlingt, wie die Stadtdaten auf
der Diskette liegen, welche Kachel krank macht. Jede Behauptung mit der
Stelle im Assembler, an der sie steht.

Das ist für den, der das Spiel damals gespielt hat, interessanter als
alles, was wir sonst auf die Seite stellen könnten — und für den, der
heute an seinem eigenen C64-Fund sitzt, möglicherweise nützlich.

### Wie

Die Dokumente werden **nicht kopiert**, sondern beim Bauen aus
`Dokumentation/` gelesen. Es gibt keine zweite Fassung, die veralten
könnte: Was im Projekt steht, steht auf der Seite.

Verweise zwischen den Dokumenten (`[…](Kampfsystem.md)`) werden auf die
gebauten Seiten umgebogen. Verweise auf Dateien, die es auf der Seite
nicht gibt — Quelltext, Referenzen, Werkzeuge —, verlieren ihren Link und
bleiben als Text stehen.

### Was der Markdown-Wandler dazulernen mußte

Die Texte der Homepage brauchten bisher Überschriften, Absätze, Listen
und Tabellen. Die Analyse braucht mehr, vor allem **Codeblöcke**: 201
Stück, überwiegend Assembler. Dazu Blockquotes, nummerierte Listen und
Trennlinien. Der Assembler bekommt eine schlichte Einfärbung — Label,
Befehl, Kommentar —, die ohne Fremdbibliothek auskommt.

### Was nicht mitkommt

`GESPRAECHSLOG.md` ist das Protokoll der Arbeitssitzungen, kein Befund
über das Spiel. Es bleibt im Projekt.

---

## E-031 — Das Gästebuch bekommt ein eigenes kleines PHP

**Sitzung 23.** Die Seite bekommt ein Gästebuch. Einträge nimmt ein
kleines PHP-Skript entgegen, legt sie als JSON im Dateisystem ab und
schickt dem Betreiber einen Freigabelink per Mail. Erst sein Klick
macht einen Eintrag sichtbar.

### Warum überhaupt wieder PHP

[E-001](#e-001--neuimplementierung-statt-emulation) und der Umzug von
Grav hatten das Ziel, von PHP wegzukommen. Das galt dem **CMS**:
vierzigtausend Dateien, ein Framework, eine Angriffsfläche, die
niemand mehr überblickt. Ein Gästebuch braucht davon nichts.

Die Alternativen wurden erwogen und verworfen:

- **Browser-JavaScript allein** kann auf dem Server nichts ablegen.
  Was im `localStorage` steht, sieht nur, wer es geschrieben hat —
  das ist kein Gästebuch.
- **Ein Dienst eines Dritten** (Formspree, Disqus, Cloudflare
  Workers) bedeutet ein weiteres Konto, fremde Hände an den Daten der
  Besucher und eine Abhängigkeit, die dieses Projekt sonst nirgends
  eingeht — es schreibt sich seinen YAML-Leser, seinen PNG-Leser und
  seinen Markdown-Wandler selbst.

Bleibt das, was der Webserver ohnehin kann. Drei Dateien, keine
Bibliothek, keine Datenbank.

### Die Daten liegen außerhalb des Uploads

Der heikle Punkt bei einer statischen Seite, die als Ganzes
hochgeladen wird: Alles unterhalb von `dist/` kann beim nächsten Mal
überschrieben werden. Die Einträge liegen darum in einem eigenen
Verzeichnis **neben** der Seite, das der Upload nie berührt und das
`bauen.py` auch nicht kennt. Für den Browser ist es gesperrt.

Zwei Dateien, aus einem Grund:

| | was darin steht | wer es sehen darf |
|---|---|---|
| `wartend/<kennung>.json` | alles — auch Mailadresse und IP | niemand |
| `oeffentlich.json` | Name, Text, Datum | jeder |

Die Mailadresse eines Besuchers kommt also nie auf die Seite, auch
nicht versehentlich: Sie steht in der Datei, die öffentlich
ausgeliefert wird, überhaupt nicht drin.

### Freigabe vorab

Nichts erscheint, bevor der Betreiber es gesehen hat. Damit ist Spam
kein Veröffentlichungsproblem mehr, sondern nur noch eine Mail zuviel
— und die Filter davor sorgen dafür, daß auch die selten kommt.

Der Freigabelink trägt eine Signatur (HMAC) über Kennung und Zweck.
Ohne das Geheimnis des Servers läßt er sich nicht erraten und nicht
auf einen anderen Eintrag umbiegen.

### Die Filter

In dieser Reihenfolge, vom Billigsten zum Teuersten:

1. **Honeypot** — ein Feld, das kein Mensch sieht. Ist es ausgefüllt,
   war es ein Bot.
2. **Zeitfalle** — das Formular holt sich beim Laden ein signiertes
   Ticket. Wer in unter vier Sekunden absendet, hat nicht getippt.
   Die Signatur ist nötig, weil die Seite statisch ist und den
   Zeitstempel sonst jeder selbst setzen könnte.
3. **Fachfrage** — „Auf welchem Computer lief Nippon?" Ein
   allgemeiner Spambot kennt die Antwort nicht. Besser als ein
   CAPTCHA: kein Dritter, kein Tracking, und für die Besucher dieser
   Seite keine Hürde, sondern ein Augenzwinkern.
4. **Keine Links** — ein Eintrag mit `http`, `www.` oder einem
   Klammeraffen wird abgewiesen. Spam gibt es, um Links zu setzen;
   wo keiner durchkommt, lohnt der Aufwand nicht.
5. **Zeitsperre je Adresse** — ein Eintrag alle zehn Minuten.

Kein CAPTCHA, keine Rechenaufgabe, kein Cookie.

## E-032 — Leaflet liegt im Haus, und die Datenschutzerklärung sagt die Wahrheit

**Stand:** entschieden, umgesetzt (Sitzung 23)

Beim Ergänzen der Datenschutzerklärung um das Gästebuch ([E-031](#e-031--das-gästebuch-bekommt-ein-eigenes-kleines-php))
fiel auf, daß die Seite etwas tat, was nirgends stand: **achtzig
Kartenseiten luden Leaflet von `unpkg.com`.** Bei jedem Aufruf ging
die Adresse des Besuchers an einen fremden Server in den USA.

Zwei Wege standen offen: es in der Erklärung beschreiben, oder es
abstellen. Abgestellt ist besser. Leaflet sind zwei Dateien und fünf
kleine Bilder, zusammen 150 KB; sie liegen jetzt unter
`quelle/leaflet/` und werden mit der Seite ausgeliefert. Beide
Hauptdateien wurden gegen die Prüfsummen abgeglichen, die das
Leaflet-Projekt für 1.9.4 veröffentlicht — sie stimmten.

Damit lädt die Seite **nichts mehr von fremden Servern**. Das ist
nicht nur datenschutzfreundlicher, sondern auch schneller und
unabhängiger: Fällt unpkg aus, bleiben die Karten sichtbar.

### Was an der Erklärung sonst nicht stimmte

Der Text stammt aus einem Generator und beschrieb die Grav-Seite von
damals. Mehreres traf nicht mehr zu:

| Stand da | Tatsächlich |
|---|---|
| **Disqus**-Kommentare, »unter dem Privacy-Shield-Abkommen zertifiziert« | Gibt es nicht mehr — und das Privacy Shield hat der EuGH 2020 für ungültig erklärt |
| **Kommentarabonnements** mit Bestätigungsmail | Gab es nie |
| **Google Webfonts** | Die Seite nutzt ihre eigene Schrift *Torii* |
| Zweck »Reichweitenmessung/Marketing« | Findet nicht statt |
| Seitenlange Cookie-Belehrung | Die Seite setzt keine Cookies |
| Drittländer »z.B. für die USA durch das Privacy Shield« | Es findet keine Übermittlung statt |

Eine Datenschutzerklärung, die Dinge behauptet, die nicht geschehen,
ist schlechter als eine kurze, die stimmt. Die genannten Abschnitte
sind darum ersetzt oder gestrichen. Neu hinzugekommen sind das
Gästebuch und ein Abschnitt über die Spielstände, die das Spiel im
Browser ablegt — kein Cookie, und sie verlassen den Rechner nie.

**Der juristische Teil ist damit nicht geprüft.** Die DSGVO-Artikel
und die Rechtsgrundlagen stammen weiter aus der Vorlage; was hier
berichtigt wurde, ist die Beschreibung der Technik. Ob die Erklärung
in ihrer Form genügt, kann nur ein Anwalt sagen.


## E-033 — Der Mailversand redet selbst mit dem Server

**Stand:** überholt durch [E-034](#e-034--das-gästebuch-verschickt-gar-nichts) (Sitzung 23)

Weil `mail()` auch dann Erfolg meldet, wenn nichts ankommt, sprach
das Gästebuch eine Zeitlang selbst SMTP: rund 200 Zeilen, STARTTLS,
AUTH LOGIN. Es funktionierte und war gegen einen eigenen Server mit
echtem TLS geprüft.

Gehalten hat es einen halben Tag. Die Entscheidung dagegen steht in
E-034 — kurz: Wer ohnehin regelmäßig in die Verwaltung sieht,
braucht die Benachrichtigung nicht, und was man nicht braucht, soll
man nicht pflegen. Der Code ist gelöscht; er steht in der
Versionsgeschichte, falls er je wieder gebraucht wird.

## E-034 — Das Gästebuch verschickt gar nichts

**Stand:** entschieden, umgesetzt (Sitzung 23)

Erst sollte eine Mail den Freigabelink bringen, dann kam keine an,
dann sollte SMTP es richten. Die Entscheidung danach war die
richtige: **gar keine Mail.** Ein Lesezeichen auf `wartend.php`, und
beim Hineinsehen steht da, was wartet.

Dahinter steckt eine nüchterne Überlegung. Die Mail sollte
benachrichtigen, nicht freigeben — das Freigeben konnte die
Verwaltungsseite längst allein. Für ein Gästebuch, in dem ein
Eintrag im Monat erscheint, ist eine Benachrichtigung aber kein
Gewinn, sondern eine Abhängigkeit: ein Kennwort, ein fremder
Dienst, ein Anbieter, der sein Verfahren umstellt. Nichts davon
trägt etwas zur Sache bei. Und es drängt ja nichts — ein Eintrag
kann drei Tage warten.

### Was dabei wegfiel

| | |
|---|---|
| `smtp.php` | 225 Zeilen |
| `freigabe.php` | 76 Zeilen, ging in `wartend.php` auf |
| `nachricht_senden`, `mime_betreff` | aus dem Kern |
| `adresse`, `empfaenger`, `absender`, vier `smtp_*` | aus den Einstellungen |
| Das Kennwort auf dem Server | ganz |
| Die Microsoft-365-Frage | erledigt, bevor sie eine wurde |

Die Einstellungen schrumpften von sieben Feldern auf drei, der
PHP-Teil um gut 300 Zeilen. Weniger Text, weniger, was schiefgehen
kann, und ein Geheimnis weniger, das auf dem Server liegt.

### Zwei Dinge wurden dabei besser

**Entschieden wird jetzt per POST**, nicht über einen Link. Ein Link,
der etwas ändert, wird früher oder später von einem Browser
vorgeladen oder von einem Lesezeichendienst angetippt — und gibt
dann Einträge frei, die niemand gesehen hat. Geprüft: Der alte
GET-Weg tut nichts mehr.

**`bauen.py` räumt im Ziel auf.** Beim Löschen von `smtp.php` und
`freigabe.php` blieben beide im `dist` liegen und wären
mitgegangen — eine alte `freigabe.php` auf dem Server wäre ein
zweiter Weg ins Gästebuch gewesen, den niemand mehr im Blick hat.

### Ein Fehler, der lehrreich war

In `"Der Eintrag von „$wer“ steht jetzt im Gästebuch."` las PHP
`$wer“` als Variablennamen — das typografische Anführungszeichen
ist ein Byte über 0x7F und zählt für PHP zum Namen. Die Meldung
erschien ohne Namen. `{$wer}` beendet ihn eindeutig. Solche
Anführungszeichen stehen in diesem Projekt überall; der Fehler kann
wiederkommen.

---

## E-035 — Der Kampf bekommt fliegende Waffen und seinen eigenen Knopf

**Entschieden am 28.12.2026.** Die Prüfung des Kampfes gegen
`NIPPON.asm` (siehe [Kampfsystem.md](Kampfsystem.md), Abschnitt 2a)
hat vier Abweichungen gezeigt, die zusammengehören. Alle vier werden
behoben.

### Was nicht stimmte

**Es gab keine Geschosse.** Unser `angreifen()` prüfte das Feld vor
der Nase und rechnete sofort ab. Das Original legt ein Waffen-Sprite
auf Platz 4, das 25 Durchläufe lebt und dabei trifft, wen es berührt.

**Fernwaffen hatten keine Reichweite.** `fernwaffe` stand im ganzen
Spiel an einer einzigen Stelle: `waffe.fernwaffe ? held.bew :
held.str`. Mit dem Shuriken schlug man aufs Nachbarfeld wie mit dem
Tanto.

**Gegner griffen diagonal an.** `Math.abs(dx) <= 1 && Math.abs(dy)
<= 1` ist ein 3×3-Feld; `ATTACKCHK` prüft ein Kreuz. Im Browser
nachgemessen: alle acht Nachbarfelder griffen an, im Original nur
vier.

**Der Hieb ging nur übers Menü.** Jeder einzelne Schlag verlangte
Leertaste, Symbol wählen, Enter.

### Was an die Stelle tritt

**Geschosse als eigene Wesen.** Ein neues Modul führt sie: Form,
Farbe, Richtung, Geschwindigkeit, Lebensdauer. Sie fliegen je
Durchlauf ein Feld weiter, prüfen Berührung und vergehen nach 25
Durchläufen oder beim Treffer — wie `MEJOB0` bis `MEJOB3` und
`PLRHITCHK`.

Nahkampfwaffen bekommen **dasselbe** Geschoss, nur mit Job 6: Es
bleibt vor der Figur stehen. Damit ist der Nahkampf kein Sonderfall
mehr, sondern derselbe Vorgang mit stehendem Sprite — genau wie im
Original.

**Die Sprites kommen aus `Referenzen/C64/Editor1b/shots` und
`shots 2`** (32 + 3 Stück, Nummern 216 bis 250). Welche Form eine
Waffe nimmt, sagt `SHOTSHAPE`, und wie sie sich auf die vier
Richtungen verteilt, entscheiden zwei Bits in `SHOTCOL`:

| Bit 6 | Bit 7 | Versatz zur Grundform | Beispiel |
|---|---|---|---|
| 0 | — | immer 0, ein Bild für alle Richtungen | Shuriken, Feuerball, Kanone |
| 1 | 0 | Richtung 0–3 | Katana, Nunchaku, Ono |
| 1 | 1 | Richtung × 2 | Han-Kyu, Dai-Kyu |
| 1 | 1 | Richtung UND 2 — nur zwei Bilder | Yari (der Speer, Sonderfall) |

Die unteren vier Bits von `SHOTCOL` sind die Farbe.

**Die Angriffsprüfung wird zum Kreuz**, und wer weiter weg in
derselben Zeile oder Spalte steht, wird beschossen — sofern die
Waffe das kann und der Münzwurf aus `SETSHOT` es zuläßt. Die
diagonale Lücke des Originals entsteht damit von selbst, weil sie
dort auch nur aus der Prüfung fällt.

**Enter schlägt zu, solange der Kampf läuft.** Das Original
unterscheidet über die Haltedauer: antippen heißt zuschlagen, halten
öffnet das Menü. Wir übernehmen das sinngemäß mit der Zeit, die eine
Taste gedrückt bleibt.

### Warum nicht einfach die Reichweite erhöhen

Das wäre weniger Arbeit gewesen: „Fernwaffe trifft bis vier Felder
weit". Aber dann fehlt, was den Kampf des Originals ausmacht — daß
ein Geschoß unterwegs ist, daß man es sieht, daß es den Falschen
treffen kann und daß man ihm ausweichen kann. Der Kampf ist in
Nippon nicht rundenbasiert, sondern eine Sache von Sprites, die
einander berühren. Ohne fliegende Waffen bleibt davon nichts übrig.

## E-036 — Das Testmenü hängt an einem Tastengriff, nicht an der Adresse

*Entschieden am 29.12.2026.*

Bisher gab es das Testmenü nur, wenn die aufrufende Adresse `cheat=1`
trug ([E-010](#e-010--spielbarer-kern-zuerst) hatte es eingeführt, der
Parameter kam später dazu). Das ist ein schlechtes Versteck: Eine
Adresse steht in der Verlaufsliste des Browsers, wird mitsamt dem
Parameter weitergereicht, taucht in Lesezeichen auf und bleibt jedem im
Gedächtnis, der sie einmal gesehen hat. Wer Nippon auf
nippon-museum.de spielt, soll nicht durch Zufall über einen Schalter
stolpern, der Gold setzt und Sprüche verschenkt.

**Stattdessen ein Tastengriff:**

| | |
|---|---|
| Mac | **Wahltaste (Option) + #** |
| Windows, Linux | **Strg + #** |

Der Griff macht das Menü auf und wieder zu, und er ist der **einzige**
Weg hinein. Die Taste **C**, die es früher öffnete, tut nichts mehr:
Ein bloßer Buchstabe ist kein Versteck, und wer ihn beim Tippen eines
Namens trifft, hätte sonst unversehens das Menü vor sich. Geschlossen
wird außerdem mit **Esc**; eine halbfertige Zahleneingabe verfällt
dabei. In der Fußzeile steht **kein Hinweis** mehr darauf — ein
Versteck, das sich selbst ankündigt, ist keines.

Das Fenster nach innen (`globalThis.nippon`), mit dem sich im Browser
nachmessen läßt, erscheint, sobald das Menü einmal offen war, und
bleibt dann für die Sitzung. Wer mißt, soll das Menü dafür nicht offen
halten müssen.

**Geprüft wird `code`, nicht `key`.** Die Wahltaste verwandelt das
Zeichen — auf deutschem Mac-Layout wird aus `#` ein `'` —, die *Lage*
der Taste ändert sich nicht. `Backslash` ist auf deutscher Tastatur
die Raute rechts neben dem Ä; auf amerikanischer liegt sie über der
Drei, darum gilt `Digit3` ebenso. Die Befehlstaste schließt aus:
Cmd-# gehört dem Browser.

**Nicht dauerhaft.** Der Zugang überlebt kein Neuladen und wird
nirgends gespeichert. Ein Eintrag im `localStorage` wäre bequemer,
aber er bliebe stehen — und dann hätte jeder, der einmal
freigeschaltet hat, das Menü für immer, auch auf einem geteilten
Rechner. Ein Tastengriff nach dem Neuladen ist der kleinere Preis.
Der gemerkte **Startplatz** bleibt davon unberührt; der liegt weiter
im `localStorage` und ist ohne das Menü wirkungslos.

Der Parameter `?stadt=<nr>`, der unmittelbar in einer Stadt beginnt,
bleibt wie er war: Er verrät nichts und verschenkt nichts.

## E-037 — Der Kampf übersteht das Neuladen

*Entschieden am 29.12.2026.*

Seit [E-029](#e-029--das-spiel-übersteht-ein-neuladen-der-seite) schreibt
das Spiel alle vier Sekunden mit, wo der Held steht und wie es ihm geht.
Was dabei **nicht** mitging, waren die Wesen auf dem Schirm: `gegnerwelt`
wurde beim Übernehmen geleert, `imKampf` auf falsch gesetzt. Ein
Neuladen mitten im Kampf war damit ein kostenloser Fluchtweg — der Held
behielt jeden Treffer, den er eingesteckt hatte, aber die Gegner waren
fort.

**Die Gegner gehen jetzt mit in den Stand**, jeder mit Art, Stellung,
Trefferpunkten, Blickrichtung, Laufbild, Schrittzähler und dem
Feindlichkeitsmerkmal; dazu, ob gerade gekämpft wird. Nach dem Laden
steht die Lage wieder so da, wie sie war.

**Was weiterhin nicht mitgeht:**

- **Fliegende Waffen.** Ein Geschoß ist nach einer halben Sekunde am
  Ziel oder aus dem Bild. Es über ein Neuladen zu retten hieße, einen
  Bruchteil einer Sekunde zu konservieren, der beim Wiederauftauchen
  ohnehin nichts mehr bedeutet.
- **Die Stadtleute.** Sie stehen nach dem Laden wieder auf ihren
  Startplätzen. Wer wandert (`FIXPMART` Bit 7), steht also anderswo als
  vorher. Sie tragen keinen Zustand mit sich, den man verlieren könnte.
- **Die Wartezähler der leeren Plätze.** Sie werden neu gewürfelt. Ihr
  Sinn ist, daß sich der Schirm nicht sofort wieder auffüllt; dafür ist
  ein frischer Wurf so gut wie der alte.

**Die Erfahrung des laufenden Kampfes bleibt liegen, wo sie lag.**
`erfahrungZaehler` und `beuteZaehler` gehören zum Charakter und wurden
schon immer mitgeschrieben. Da der Kampf jetzt weiterläuft statt
abzubrechen, werden sie beim Beenden regulär gutgeschrieben — vorher
verfielen sie beim nächsten Kampfbeginn.

**Das Standformat bleibt bei Fassung 1.** Das neue Feld `kampf` ist
optional: Ein alter Stand ohne es wird gelesen wie bisher, und es stand
niemand da. Eine neue Fassungsnummer würde alte Stände abweisen, ohne
daß etwas daran falsch wäre.

Mitgeschrieben wird der Kampf auf **allen drei Wegen** — beim
fortlaufenden Sichern, beim Speichern von Hand und beim Ausgeben als
Datei. Ein Stand soll überall dasselbe bedeuten. Von Hand kommt dabei
ohnehin nie ein laufender Kampf in einen Stand: `speichersperre`
verweigert den Dienst im Kampf, wie `SAVEGAME` im Original. Was dort
landen kann, sind Wesen, die dastehen, ohne daß gekämpft wird — und die
gehören festgehalten wie alles andere auch.

**Damit schließt sich eine Lücke, die E-029 offengelassen hatte.** Dort
steht, der fortlaufende Faden hebele die Sperre nicht aus, weil immer
nur der neueste Augenblick dasteht und sich nichts zurückspulen lasse.
Das stimmte, aber ein Neuladen *löschte* die Gegner, statt die Lage
zurückzuspulen — der Ausweg führte nicht in die Vergangenheit, sondern
auf ein leeres Feld. Jetzt führt er nirgendwohin.

## E-038 — Der Stärketrank wird vor dem Rätsel beendet

*Entschieden am 29.12.2026. Eine bewußte Abweichung vom Original.*

`SHOP14` will einen laufenden Stärketrank beenden, **bevor** ein Rätsel
den Höchstwert anhebt — sonst holt `PLRTSTR` beim Ablaufen den alten
Wert aus `OLDSTR` zurück und nimmt dem Spieler, was er sich eben
erspielt hat. Der Vergleich dafür trifft aber die falsche Fähigkeit:

```asm
LDX SHOPRAM+4      ; Index der Faehigkeit: 0 = Staerke
CPX #STR           ; STR ist eine Bitmaske mit dem Wert 1
BNE SHOP14DA       ; also wird gegen Index 1 = Geschick geprueft
```

`SHOPRAM+4` ist ein **Index** (0 Stärke, 1 Geschick, 2 Gesundheit,
3 Trefferpunkte, 4 Weisheit), `STR` dagegen eine **Bitmaske** mit dem
Wert 1. Der Schutz greift damit beim Geschick, wo nie ein Stärketrank zu
beenden wäre, und nicht bei der Stärke, wo es darauf ankäme. Thorsten
Sommermann hat am 29.12.2026 bestätigt, daß es eine Verwechslung ist:
„anders ergäbe es keinen Sinn" ([A34](Offene-Fragen.md)).

### Was wir tun

**Wir beheben den Fehler**, statt ihn nachzubilden: Ein laufender
Stärketrank wird beendet, wenn ein **Stärke**-Rätsel gelöst wird, und
nur dann. Der alte Höchstwert kehrt zurück, und erst darauf setzt die
Staffel ihre nächste Stufe.

Ohne das verpufft ein Stärke-Rätsel vollständig: Während des Tranks
steht `MAXSTR` auf 48, die Staffel springt deshalb gleich auf ihre
höchste Stufe 47 — und zwölf Stunden später steht wieder der alte Wert
da. Der Spieler hat ein Rätsel verbraucht (jedes ist nur einmal lösbar)
und nichts davon.

### Warum nicht nachbilden

[E-002](#e-002--der-original-quelltext-ist-die-maßgebliche-quelle) sagt,
das Original sei die Wahrheit, auch wo es sich irrt. Diese Regel schützt
davor, eigene Vorstellungen für Befunde zu halten — sie verlangt nicht,
jeden Tippfehler mitzuschleppen. Hier ist die **Absicht** des Originals
im Quelltext selbst niedergeschrieben: Der Sonderfall steht da, und er
steht da, um den Spieler zu schützen. Nur die Prüfung daneben.

Dazu kommt: Der Fehler ist nicht spürbar als Eigenart, sondern als
Verlust. Wer ihn bemerkt, hält ihn für einen Fehler **unserer**
Umsetzung — er sieht ja nur, daß sein Rätsel nichts gebracht hat.

### Was der Fehler sonst noch anrichtet, bleibt behoben

Im Original beendet der fehlgeleitete Zweig einen laufenden Trank beim
**Geschick**-Rätsel, wo es dafür keinen Grund gibt. Auch das tun wir
nicht: Ein Trank läuft bei uns weiter, wenn ein Rätsel ihn nichts
angeht.

Die Stelle im Original bleibt in [Raetselsystem.md](Raetselsystem.md)
beschrieben. Was wir vom Original wissen, geht nicht verloren, weil wir
es anders machen.

## E-039 — Ein Fernsehbild über das Spiel legen

*Entschieden am 29.12.2026.*

Nippon wurde 1986–88 an **Fernsehern** gespielt, nicht an scharfen
Bildschirmen. Unsere Darstellung zeigt jeden Punkt gestochen — das ist
nicht falsch, aber es ist nicht das Bild, das damals jemand sah.

### Was der Fernseher tat

| | |
|---|---|
| **Waagerechter Schmier** | Das FBAS-Signal überträgt die Farbe mit weit geringerer Bandbreite als die Helligkeit. Farben laufen **seitlich** ineinander, die Zeilen bleiben scharf. Daher der C64-Kniff, aus zwei abwechselnden Farbspalten eine dritte Mischfarbe zu machen. |
| **Zeilenlücken** | Zweihundert Bildzeilen auf einem gröberen Raster: zwischen ihnen bleibt es dunkel. |
| **Strahlen** | Helle Flächen leuchten in dunkle Nachbarschaft hinein. |

### Weg A: SVG-Filter und eine Schicht darüber

Der Schmier ist **anisotrop** — nur waagerecht. Das kann CSS `blur()`
nicht, es ist immer rund; ein SVG-Filter kann es:

```xml
<feGaussianBlur stdDeviation="1.6 0"/>
```

Darum liegt der Filter als Inline-SVG in der Seite, und das Canvas trägt
`filter: url(#roehre)`. Strahlen entstehen im selben Filter — zweite,
weite Unschärfe, mit `screen` daraufgeblendet. Die **Zeilen** dagegen
kommen als eigene Schicht über das gefilterte Bild: Sie entstehen am
Bildschirm, nicht im Signal, und dürfen deshalb nicht mitverwischen.

Verworfen wurden: Nachbearbeitung im Canvas (Rechenzeit in jedem Bild,
ohne sichtbaren Gewinn) und ein WebGL-Shader (am nächsten am echten
Gerät, aber ein zweites Canvas, ein Shader-Durchgang je Bild und
deutlich mehr Code — bleibt möglich, ohne daß am Spiel etwas anders
wird).

### Alles hängt am Zoomfaktor

Das Bild ist 320 × 200 und wird **ganzzahlig** vergrößert
([E-008](#e-008--pixelgenaue-darstellung)). Ein Spielpunkt
ist also `zoom` Bildschirmpunkte breit, und beides muß mitwachsen: der
Schmier (`0,55 × zoom`, also gut ein halber Spielpunkt) und die
Zeilenteilung (genau `zoom`, sonst entstehen Schwebungen und das Bild
flimmert beim Rollen).

**Unter dreifacher Vergrößerung keine Zeilen.** Bei zweifacher wäre jede
zweite Bildschirmzeile dunkel — das nimmt dem Bild die Hälfte seines
Lichts und macht es unleserlich, statt es alt aussehen zu lassen.

### Taste F, jederzeit — und nicht im Testmenü

Zuerst saß der Schalter im Testmenü. Das war falsch einsortiert: Das
Fernsehbild ist **keine Entwicklungshilfe**, sondern eine Frage des
Geschmacks. Der eine will das Bild von 1988, der andere das scharfe,
und beide sind gewöhnliche Spieler — die haben im Testmenü nichts
verloren, erst recht nicht hinter einem versteckten Tastengriff
([E-036](#e-036--das-testmenü-hängt-an-einem-tastengriff-nicht-an-der-adresse)).

**F** schaltet es, jederzeit: im Spiel, im offenen Testmenü, während
die Schriftrolle spricht. Nur hinter dem Standfenster nicht — dort wird
ein Name getippt, und ein F gehört dann in den Namen.

**Die Wahl überlebt das Neuladen**, in `nippon.fernsehbild` neben dem
Spielstand, nicht darin: Sie gehört zum Gerät, nicht zum Charakter. Wer
einen alten Stand lädt, bekommt nicht dessen Bildschirmeinstellung
dazu. Alles, was dort nicht ausdrücklich „an" sagt, heißt aus — auch
ein kaputter Eintrag und ein Browser, der den Speicher verweigert.

Voreingestellt ist **aus**: Zum Entwickeln ist das scharfe Bild besser,
und auf einem kleinen Bildschirm kostet der Filter Lesbarkeit.

---

## E-040 — Die Stunde schlägt vollständig, und nur an einer Stelle

*Entschieden am 29.12.2026.*

Der Spieler wurde nie müde. Der Grund stand als Kommentar im eigenen
Quelltext: `zeitSchritt` rief zwei der sechs Routinen, die `CLOCKE0`
abarbeitet, und die Zustände sollten „mit den Zuständen folgen".

```
CLOCKE0   JSR PLRSLEEP ;STD      ← fehlte
          JSR PLRHUNGER          ← fehlte
          JSR PLRTSTR            ✓
          JSR HITREST            ← fehlte
          JSR PLRSICK            ← fehlte
          JMP SPELLSOFF          ✓
```

Die Folgen reichten weiter als bis zur Müdigkeit: Weil
`darfSchlafen` einen Zähler unter acht verlangt und der Startwert acht
ist, war **das Schlafen-Symbol von Anfang an tot** — es antwortete
immer „IHR SEID NICHT MÜDE". Hunger und Krankheit standen ebenso still,
und die stille Erholung (`HITREST`) gab es gar nicht.

### Eine Stunde, eine Rechnung

Die Stunde steht jetzt vollständig in `zustaende.ts`, samt Kalender, und
**jeder** Weg führt dorthin: der Minutentakt der Hauptschleife ebenso wie
die sechs Stunden eines Schlafs. Vorher gab es zwei Rechnungen — eine in
`bewegung.ts`, eine kleinere in `dienste.ts` —, und die zweite kannte die
Hälfte der Zähler nicht. Das ist derselbe Fehler wie die doppelte
Strahlstärke bei
[E-039](#e-039--ein-fernsehbild-über-das-spiel-legen), nur folgenreicher.

Dafür zog die ganze Uhr aus `bewegung.ts` um: `tagesanbruch`,
`sackPruefen`, `hundPruefen` und der Stundenschlag selbst. In
`bewegung.ts` bleibt nur noch `zeitSchritt`, das die Minuten zählt und
zum vollen Schlag die Stunde ruft.

### Der Schlaf als Generator

`ASLEEP` **führt den Schlaf vor**: sechs Stunden, je Stunde eine
Wartezeit und das Schlafsprite statt des Laufbildes. Die Taverne und die
Tests wollen dagegen nur das Ergebnis. Statt zweier Fassungen ist
`schlafgang` ein Generator, der nach jeder Stunde anhält; `schlafen`
läuft ihn in einem Zug leer. Gerechnet wird nur im Generator.

### Was das für das Spiel heißt

Es ist jetzt **möglich zu verhungern**, und der Startcharakter hat nichts
zu essen. Nach 24 Stunden beginnt der Hunger zu zehren, nach weiteren
acht ist der Startcharakter mit seinen acht Trefferpunkten tot. Das ist
das Original: Der Laden mit den Rationen ist kein Schmuck, sondern der
erste Weg. Wer krank einschläft, wacht womöglich nicht mehr auf — sechs
Stunden zu drei Trefferpunkten sind achtzehn.

---

## E-041 — Die vier Sondersprites, und was der Wachhund wirklich tut

*Entschieden am 29.12.2026.*

Die Spielfigur hat vier Sprites außer ihren acht Laufbildern:
`SWIMSHP` 251, `MEDISHP` 252, `SLEEPSHP1` 253, `SLEEPSHP2` 254. Keines
davon war im Spiel; das Schwimmen behalf sich mit `SCHWIMM_LAGE % 8`,
nahm also das vierte Laufbild. Sie liegen in `Editor1b/div spr`, in
derselben Reihenfolge wie im Speicher von `$FEC0` bis `$FFBF`, und gehen
jetzt als `sondersprites.png` mit.

**Sie gehen allem vor, auch dem Schiff.** `ASLEEP` und `ICON6` schreiben
den Spritezeiger geradeheraus, ohne nach `SHAPE` zu fragen — darum gibt
es für den Schlaf an Bord ein eigenes Bild (254: eine liegende Gestalt
unter einem Mast).

### Wer reitet, dessen Pferd lahmt

```
ASLEEPG  LDA SHAPE / CMP #2 / BNE ASLEEPD
         LDA #0 / STA SHADEFL
         SEC
         JSR LSTEEDIN
```

Das `SEC` ist kein Beiwerk: `LSTEEDIN` prüft mit `PLP / BCC` genau
dieses Carry und setzt bei gesetztem `STEEDSTAT = 1`. Wer im Flug
einschläft, kommt herunter — aber sein Pferd muß in den Stall. Dieselbe
Stelle macht die mißglückte Landung aus (`LEAVESTED` läßt `STEEDEXE` das
Carry setzen).

### Der Wachhund kürzt die wehrlose Zeit

Bisher stand in der Doku, der Hund lasse den Schlaf zehnmal schneller
vergehen, und das sei „reine Darstellung". Das erste stimmt, das zweite
nicht ganz:

```
ASLEEPA   LDA #1 / JSR LTIMER
          JSR JOYSTICK          ← und darin: JSR KOLLISION
          DEC FOUNDVAR / BNE ASLEEPA
```

`KOLLISION` ruft über `KOLL1EXE` das `GETHIT` des Spielers: **Wer neben
einem Gegner einschläft, wird im Schlaf getroffen.** Je kürzer die Nacht,
desto weniger Gelegenheit dazu. 700 Gold für den Hund sind damit
erklärt.

`LTIMER` mit A = 1 lädt Timer A von CIA 1 mit `$FFFF` und läßt Timer B
einen Unterlauf zählen: 65.536 Takte, bei 985.248 Hz rund **66,5 ms**.
Mit `FOUNDVAR = 40` dauert eine Schlafstunde 2,7 Sekunden, mit dem Hund
0,27 — während eine wache Spielstunde 60 × `SPIELMINUTE_MS` braucht,
also fast eine halbe Minute. **Im Schlaf läuft die Zeit elfmal
schneller.** Beides ist übernommen.

## E-042 — Die Figur geht in halben Feldern

**Sitzung 33.** Das Spiel führt die Stelle der Figur ab sofort in
**halben Feldern**, so wie das Original: `held.halbSpalte` und
`held.halbZeile` statt `held.spalte` und `held.zeile`. Ein Tastendruck
trägt eine halbe Kachel weit, acht Bildpunkte.

### Warum

Daß `PLRPOSX` in halben Feldern zählt, wußten wir seit Sitzung 20 und
hielten es für eine Zähleinheit der Datentabellen; der Export rechnete
überall `>> 1`. Es ist aber das **Bewegungsraster**. Die Belege stehen
vollständig in [Datenformate.md](Datenformate.md), „Die Figur geht in
halben Feldern" — fünf Stellen im Quelltext, dazu ein lückenloses
Paritätsmuster über alle Ortstabellen und der Startcharakter, der auf
243/271 steht, beide ungerade.

Der Anstoß kam vom Autor, aus der Erinnerung: „der Eingang zur Stadt
Akuji auf dem Land lag genau zwischen den Türmen". Genau so ist es —
Halbspalte 249, links Kachel 57 „Stadt l", rechts 58 „Stadt r".

**Die Entscheidung steht hier nach der Arbeit, nicht davor.** Der Autor
hat den Umbau unmittelbar nach dem Befund beauftragt; festgehalten ist
er trotzdem, weil er den Aufbau des ganzen Spiels betrifft.

### Was sich dadurch ändert

* **Die Figur belegt zwei mal zwei Halbfelder** und prüft bei jedem
  Schritt **beide** Halbfelder vor sich — `PLPOSCMP` mit `PLRRAM1` und
  `PLRRAM2`. Ist eines versperrt, bleibt sie stehen. Steht sie
  ausgerichtet, ist es zweimal dieselbe Kachel.
* **Das Bild rückt um acht Punkte**, wenn die Figur halb steht. Das
  Original tut dasselbe: `SETEPOSIN` zieht den Sprites acht Punkte ab,
  wenn Bit 0 der Position gesetzt ist.
* **`RIGHTPOS` bekommt eine Entsprechung.** Wer zwischen zwei Feldern
  steht, hat keine Kachel unter sich: Das Goldsammeln (`ICON14`)
  antwortet dann „HIER IST NICHTS", und das Suchen überspringt die
  Kachelprüfung und fragt nur noch die Ortstabellen (`BCS MSEARCH`).
* **Die Ortstabellen behalten ihre halben Werte.** Städte, Tore,
  Zeitberge, Tavernenbetten, Stadtstartplätze, Artefakt- und
  Spruchorte, Statuen und magische Felder kommen unhalbiert aus dem
  Original.
* **Der Auslauf der Pferdelandung ist halb so lang wie gedacht.**
  `PLAYERB` ruft `MAPMOVE` einmal, und das ist ein **Scrolltakt**, also
  ein Punkt; acht Takte machen einen Schritt. Die 96 Aufrufe sind zwölf
  halbe Felder, also sechs Kacheln. `LANDEWEG = 12` bleibt richtig, weil
  wir jetzt Schritte zählen.

### Was in ganzen Kacheln bleibt

Nicht alles zählt halb, und das ist kein Versehen des Originals, sondern
hängt an einem einzigen `LSR`:

| Größe | Einheit | Beleg |
|---|---|---|
| Gegner und Stadtleute | ganze | `SPRORIGIN` rundet mit `AND #254`, `FIXPERS` rechnet mit `ASL` |
| Geschosse | ganze | `PLRHITB`: `ADC ATTACKSPA / LSR` |
| Schiff (`CSHIPPOS`, `PLSHIPOS`) | ganze | `MYSHPCITY`: `LDA PLRPOSX / LSR / CMP SHIPPOS` |
| Pferd (`PLNEPOS`) | ganze | `LSTEEDB` schreibt die Blöcke aus `POSTOBLCK` |
| Kachelzugriff | ganze | `RAMPOS` halbiert mit `LSR` |

### Was es kostet

Alte Spielstände werden **nicht** abgewiesen: Das Format steigt auf
Fassung 2, und `aufHalbeFelder` verdoppelt die Stelle der Figur und den
gemerkten Weltplatz. Wer in einem alten Stand mitten auf einer Kachel
stand, steht danach in deren Mitte.

Für die Weltkarte dieser Webseiten bleibt alles beim alten:
`marker.py` halbiert beim Einlesen und setzt zweikachelige Orte auf ihre
linke Kachel.
