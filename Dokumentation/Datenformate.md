# Datenformate

Entschlüsselte Formate der Originaldaten. Jedes gesicherte Format hier ist eine
Frage weniger in [Offene-Fragen.md](Offene-Fragen.md).

---

## Weltkarte ✅

**Quelle:** `Referenzen/C64/Maps/1` bis `4`, je 40.962 Bytes (2 Bytes C64-Ladeadresse
+ 40.960 Nutzdaten). Zusammengehängt ergeben sie die vollständige Welt.

| Eigenschaft | Wert |
|---|---|
| Größe | **320 Felder breit, 512 hoch** = 163.840 Felder |
| Speicherung | ein Byte je Feld, zeilenweise zu 320 Bytes |
| Kachelnummer | **untere 6 Bit** (`Byte & 63`), also 64 Kacheln |
| Bit 6 | **unpassierbares Gelände** (Wasser, Berge, Fuji) |
| Bit 7 | **verdeckendes Gelände** (Berge, Wald) — Figuren dahinter sind unsichtbar |
| Aufteilung | Datei 1 = Zeilen 0–127, Datei 2 = 128–255, usw. |

**Ausrichtung:** Die Welt ist **hochformatig**: 320 Felder breit, 512 hoch. Der
Index eines Feldes ist `Zeile × 320 + Spalte`. Das entspricht unmittelbar der
Spielerposition, die das Original in `PLRPOSX` (Spalte, Wertebereich 0–319) und
`PLRPOSY` (Zeile, 0–511) führt — jeweils in halben Feldern.

⚠️ **Nicht verwechseln:** Das Vorschauprogramm `SHOWMAP.C` zeichnet um 90° gedreht
(`Bild-X = 511 − Zeile`, `Bild-Y = Spalte`). Das ist eine Eigenart jenes
Programms — ein Bildschirm mit 640 × 480 Punkten kann 512 Zeilen nicht
darstellen —, **nicht** die Ausrichtung des Spiels. Beim ersten Nachzeichnen in
Sitzung 1 bin ich darauf hereingefallen; korrigiert in Sitzung 10.

Probe (hier in der gedrehten Ansicht von `SHOWMAP.C`): ![Weltkarte](Bilder/weltkarte.png)

**Belegt durch:** `Referenzen/Maps/SHOWMAP/SHOWMAP.C` (`#define COLUMNS 320`,
`#define LINES 512`) und durch Nachzeichnen — es ergibt sich ein zusammenhängender
Archipel.

### Kacheln der Weltkarte (0–63)

| Nr. | Kachel | Nr. | Kachel | Nr. | Kachel | Nr. | Kachel |
|---|---|---|---|---|---|---|---|
| 0 | Wasser | 16 | Wasser l | 32 | Wald o | 48 | Burg ru |
| 1 | Berge | 17 | Wasser r | 33 | Wald li | 49 | Fuji |
| 2 | Land | 18 | Feuer | 34 | Wald re | 50 | Fuji |
| 3 | Hügel | 19 | Feuer o | 35 | Wald | 51 | Castle l |
| 4 | Winterland | 20 | Feuer u | 36 | Palme b | 52 | Castle r |
| 5 | Winterberge | 21 | Feuer l | 37 | Pass s | 53 | **Schrein** |
| 6 | Sumpf | 22 | Feuer r | 38 | Pass w | 54 | **Schule** |
| 7 | Bäume | 23 | Feuer lo | 39 | Pass ro | 55 | **Pferd** |
| 8 | Palme A | 24 | Feuer ro | 40 | Pass lo | 56 | **Einsiedler** |
| 9 | Brücke w | 25 | Feuer lu | 41 | Pass lu | 57 | **Stadt l** |
| 10 | Brücke s | 26 | Feuer ru | 42 | Pass ru | 58 | **Stadt r** |
| 11 | Fuji lo | 27 | Wald u | 43 | Schiff | 59 | **Dorf** |
| 12 | Fuji ro | 28 | Wald lo | 44 | Schädel | 60 | **Zeittor l** |
| 13 | Fuji lu | 29 | Wald ro | 45 | Burg lo | 61 | **Zeittor r** |
| 14 | Fuji ru | 30 | Wald lu | 46 | Burg ro | 62 | VOID |
| 15 | Wasser o | 31 | Wald ru | 47 | Burg lu | 63 | BLANK |

Fett: begehbare Orte, die den Ortswechsel auslösen.
Die Kürzel `lo ro lu ru o u l r` bedeuten links/rechts oben/unten — mehrfeldige
Objekte wie Fuji, Burgen und Wälder sind aus Teilkacheln zusammengesetzt.

**Namen seit Sitzung 19 aus `Technische Doku/Land Zeichensatz.TIF`**, der
Kacheltabelle der Autoren. Vier unserer früheren Namen waren geraten und falsch:

| Nr. | früher (falsch) | richtig | Beleg |
|---|---|---|---|
| 15 | Wasser u | **Wasser o** | `OWASSER EQU 15` in `LABEL.asm` |
| 54 | Tempel | **Schule** | Autorentabelle |
| 55 | Höhle | **Pferd** (Reittier) | `STEEDCHR EQU 55`, `SEARCHEXE` gibt Code 7 |
| 63 | Schatten | **BLANK** | Autorentabelle |

Besonders Nr. 55 war folgenreich: Das ist das **Reittier auf der Karte**, kein
Geländemerkmal. `SEARCHEXE` behandelt es wie das Schiff (Nr. 43) — darauf
stellen und Knopf drücken, dann steigt man auf.

Zugehörige Grafiken: `Referenzen/Zeichensatz/Land/` (64 PNG-Dateien, durchnummeriert
und benannt).

---

## Die Sperre steht im Feld, nicht in der Kachel ✅

**Gefunden in Sitzung 23**, beim Neuzeichnen der Stadtpläne.

Die Bits 6 und 7 sind Teil des **Kartenbytes**, also eine Eigenschaft des
einzelnen Feldes. Daß eine Kachel „unpassierbar ist", ist nur die Regel,
nicht das Gesetz: Dieselbe Mauer kann an einer Stelle sperren und an der
nächsten nicht.

Zählt man alle 40 Stadtkarten durch, trägt fast jede Kachel mehr als eine
Bitkombination. Bei den meisten ist das harmlos — ein Baum sperrt mal
(1.344 Felder), verdeckt mal (3.005) oder tut beides nicht (4.744), je
nachdem, ob er als Hindernis, als Dickicht oder als Zierde gedacht war.

Bei **Mauerwerk** ist es etwas anderes. Liegt ein offenes Mauerfeld
zwischen zwei sperrenden desselben Bauwerks, dann sieht man dort eine
Wand und kommt trotzdem hindurch:

| | |
|---|---|
| **53 solcher Durchgänge** | in 19 der 40 Städte |
| die meisten | Takedo (15), Mawari-Michi (5) |
| betroffene Kacheln | Wand (8), Mauer (9), Säule (10), Shoji-Wand (11, 12) |

`Homepage/werkzeuge/stadtplan.py` zeichnet sie als zweite Bildlage in die
Stadtpläne ein; auf der Stadtseite läßt sich die Lage zuschalten.

⚠️ Ob die Autoren jeden dieser Durchgänge als Geheimnis gemeint haben
oder einige davon ein Versehen im Karteneditor sind, sagen die Daten
nicht. Die Pläne zeigen sie unkommentiert — wer sie deutet, deutet
selbst.

---

## Farben und Status je Kachel ✅

`Technische Doku/Land Zeichensatz.TIF` und `Stadt Zeichensatz.TIF` geben für
**jede der 64 Kacheln** beider Sätze:

- **vier Tagfarben** — eine je Zeichen, denn eine Kachel besteht aus 2 × 2
  Zeichen. Das bestätigt den Befund aus Sitzung 18 aus zweiter Quelle. ✅
- **vier Nachtfarben** — bisher nirgends erfasst. 🟡 Das Spiel hat also eine
  **eigene Nachtpalette**, nicht nur eine Abdunklung.
- ein **Statusbyte**: 0, 64, 128 oder 192.

Das Statusbyte deckt sich genau mit den in Sitzung 7 erschlossenen Bits
([Gegnerverhalten.md](Gegnerverhalten.md)):

| Status | Bits | Bedeutung | Beispiele (Land) |
|---|---|---|---|
| 0 | — | frei begehbar, durchsichtig | Land, Hügel, Sumpf, Pass, Brücke |
| 64 | 6 | **unpassierbar** | Wasser, Fuji, Feuer |
| 128 | 7 | **verdeckend**, aber begehbar | alle neun Wald-Kacheln |
| 192 | 6+7 | unpassierbar **und** verdeckend | Berge, Winterberge, VOID |

Bemerkenswert: **Wald verdeckt, sperrt aber nicht.** Man kann hineingehen und
sieht dann heraus — genau das Verhalten, das das Handbuch beschreibt
(„Um … in einen Wald sehen zu können, müssen Sie Ihre Spielfigur in den Wald
führen").

Die Nachtfarben sind fast durchweg `06` (Dunkelblau). Ausgenommen sind die
Kacheln, die **von sich aus leuchten** oder farbig bleiben müssen: Feuer (02),
Schule, Pferd, Burg, Schloß, Dorf, Zeittor, Magisches Feld. Das ergibt bei Nacht
ein nahezu einfarbiges Bild, aus dem nur die wichtigen Orte herausstechen.

---

## Kacheln der Stadtkarte (0–63) ✅

Aus `Technische Doku/Stadt Zeichensatz.TIF`.

**Die Kacheln 37 bis 60 sind Buchstaben** — A bis Z, ohne Q und X. Damit
sind die Aufschriften auf den Stadtplänen erklärt (HOTEL, ALCHEMIST,
WAFFEN, und in Takedo quer über den Platz NIMM ES ALLES): Sie stehen
Zeichen für Zeichen in den Kartendaten, wie jede andere Kachel auch, und
tragen in aller Regel Bit 6 — man kann nicht durch sie hindurchgehen.
Eine eigene Textschicht gibt es nicht.

| Nr. | Kachel | Nr. | Kachel | Nr. | Kachel | Nr. | Kachel |
|---|---|---|---|---|---|---|---|
| 0 | Wasser | 16 | Busch | 32 | Opferschale | 48 | L |
| 1 | Land | 17 | Lampe | 33 | Feuer | 49 | M |
| 2 | Steinfliesen | 18 | Teppich 3 | 34 | Space ( | 50 | N |
| 3 | Boden (grün) | 19 | Vase | 35 | Space ) | 51 | O |
| 4 | Teppich 1 | 20 | **Buddha (klein)** | 36 | Space = | 52 | P |
| 5 | Teppich 2 | 21 | Buddha lo | 37 | A | 53 | R |
| 6 | Holzboden | 22 | Buddha ro | 38 | B | 54 | S |
| 7 | Kachelboden | 23 | Buddha lu | 39 | C | 55 | T |
| 8 | Wand | 24 | Buddha ru | 40 | D | 56 | U |
| 9 | Mauer | 25 | Scroll | 41 | E | 57 | V |
| 10 | Säule | 26 | Waffe | 42 | F | 58 | W |
| 11 | Shoijwand wg | 27 | Rüstung | 43 | G | 59 | Y |
| 12 | Shoijwand se | 28 | Drugs | 44 | H | 60 | Z |
| 13 | **Shoijtür wg** | 29 | **Magisches Feld** | 45 | I | 61 | Tisch (Wechselz.) |
| 14 | **Shoijtür se** | 30 | **Schiff** | 46 | J | 62 | VOID |
| 15 | Baum | 31 | **Gold** | 47 | K | 63 | BLANK |

Fett: Kacheln mit eigener Bedeutung im Spiel. Belegt durch Konstanten in
`LABEL.asm`: `WDOOR EQU 13`, `SDOOR EQU 14`, `KLBUDDHA EQU 20`,
`MAP EQU 25`, `CSHIPCHR EQU 30`, `GOLDSACK EQU 31`. ✅

### Kachel 61: das Wechselzeichen ✅

Der Zusatz „(Wechselz.)" auf dem Blatt der Autoren ist der eigentliche
Zweck dieser Kachel. Jede Stadt darf in `CLANDCHR` (CDATRAM+$24) eine
Kachel des **Geländezeichensatzes** nennen, die beim Laden darübergelegt
wird. So trägt jede Stadt die Landschaft ihrer Umgebung in sich, ohne daß
der Stadtzeichensatz dafür Platz hergeben müßte.

Das besorgt `ZSDATCOPY` in `NIPPON.asm`, nur wenn `MAPFLG` gesetzt ist (wir
sind in einer Stadt) und Bit 7 von `CLANDCHR` frei:

```asm
                LDA CLANDCHR
                BMI ZSDATCPYC       ; Bit 7 gesetzt = kein Wechselzeichen
                AND #63
                PHA
                LDY #32
                JSR MULT8BIT        ; Kachel * 32 Byte
                ...                 ; + ZSRAM1, dem Geländezeichensatz
                LDY #31
ZSDATCPYA       LDA (ZPA),Y
                STA TEXTRAM+2464,Y  ; 32 Byte = 4 Zeichen = eine Kachel
                DEY
                BPL ZSDATCPYA
                PLA
                TAX
                LDA ZSKOLDAT,X      ; dazu das Kollisionsbyte
                STA TEXTRAM+429
                LDA ZSCASTDAT,X     ; und das „Cast“-Byte
                STA TEXTRAM+493
                ...                 ; und die vier Farben aus ZS1FARBDT
```

Die Zieladresse nennt die Kachel: Der Zeichensatz beginnt bei
`TEXTRAM+512`, also ist (2464 − 512) / 8 = Zeichen 244, und 244 / 4 = **61**.
`TEXTRAM+429` und `+493` liegen im zweiten Block, der nach `ZSANIDAT`
($0300) kopiert wird: 429 − 256 = 173 = `ZSKOLDAT` ($0370, Versatz 112)
plus 61, und 493 − 256 = 237 = `ZSCASTDAT` ($03B0, Versatz 176) plus 61.
Derselbe Block trägt also **Animationsdaten, Kollisionsbytes und
Cast-Bytes** hintereinander.

**Dreiundzwanzig der vierzig Städte** haben ein Wechselzeichen, und die Wahl
paßt jedes Mal zur Gegend:

| Landkachel | Städte |
|---|---|
| Berge (1) | FUJOKAWA, NAMAZAKI, YAMABITO, MAWARI-MICHI, KAMI-NO-MURA, KOKORO-KAZAN, HI-DO, ULTI-TORI |
| Hügel (3) | HAYAGAKE-DO, SAMUSA-TOSHI, MIZU-DO, HINODE TORI |
| Winterland (4) | TSUSHO-JO (»Eisbucht«) |
| Winterberge (5) | UBAMACHI, YUGURE, ATSAMUI |
| Sumpf (6) | FUKO-MURA, SAWA-BYOKI (beide »Sumpfland«), CHUIBUKAI |
| Palme (8) | TOKORO CHIAN (»Oase der Ruhe«), NIKKOYOKU, JANGURU, KOKORO-HI |

Die übrigen siebzehn behalten den Tisch — nur sie können also Tische
stellen. In ihren Karten kommt die Kachel 61 höchstens ein paar Dutzend Mal
vor, in den anderen bis zu 2389 Mal.

**Die Sperrbits stehen schon in der Karte.** Gegengeprüft: Die Kachel 61
trägt in jeder Stadtkarte dasselbe Sperrbit wie ihre Geländekachel auf der
Weltkarte — Berge sperren, Hügel, Sumpf, Palme und Winterland nicht. Das
gilt für alle 23. Beim Verdeckungsbit gibt es **eine** Ausnahme: In YUGURE
verdecken die Winterberge nicht, und zwar uneinheitlich (21 Felder ohne,
14 mit). Das sieht nach Nachlässigkeit beim Kartenzeichnen aus.

### Das Füllzeichen ✅

`CFILLCHR` (CDATRAM+$23) sagt, was jenseits der 64 × 64 Felder einer Stadt
zu sehen ist. Denn die **Stadtkarte rollt nicht um** — die Weltkarte schon.
Genau das unterscheidet `NXTPRPTRC` in `PROCS.asm`:

```asm
NXTPRPTRC       LDA #0
                STA MAPOUTFLG
                LDA ZEILENCTR
                CLC
                ADC MAPCY128
                BPL NXTPRPTRE       ; noch innerhalb
                LDY MAPFLG
                BEQ NXTPRPTRE       ; Weltkarte: rollt um
                DEC MAPOUTFLG       ; Stadt: außerhalb
NXTPRPTRE       AND #127
```

`MAPOUTFLG` wandert dann als Bit 7 in `CFILLCHR` selbst, und `MPEXE`
entscheidet daran, ob es die Kachel aus der Karte holt oder das Füllzeichen
nimmt. Waagerecht geschieht dasselbe beim Überlauf über Spalte 64.

Welche Kachel gewählt ist, sagt viel über die Lage der Stadt:

| Füllkachel | Städte |
|---|---|
| Land (1) | 19 Städte — der Normalfall |
| **Tisch/Wechselzeichen (61)** | HAYAGAKE-DO, SAMUSA-TOSHI, FUKO-MURA, TSUSHO-JO, SAWA-BYOKI, MIZU-DO, NIKKOYOKU, JANGURU |
| Wasser (0) | CHUIBUKAI, HINODE TORI, ARFNI-DO, MOKUTEKI, ULTI-TORI |
| Baum (15) | HAYASHI-TORI (»Endloser Wald«), ATATAKAMI |
| Feuer (33) | MAHO-TORI, YOGAN-HAIKYO (»Lava Felder«) |
| Boden grün (3) | TAIYO-HOKA |

Die acht Städte mit Füllzeichen 61 sind der hübscheste Fall: Dort füllt die
Stadt ihren Rand mit **ihrer eigenen Landschaft**, und alle acht haben auch
ein Wechselzeichen. Wer in SAWA-BYOKI an den Westrand geht, sieht den Sumpf
ohne Bruch weitergehen.

**Zu Schiff wird das Füllzeichen zu Wasser.** `SETFILCHR` in `NIPPON.asm`
sichert `CFILLCHR` nach `CFILLSWIT` und setzt `WASSER+64` ein; beim
Verlassen des Schiffs holt `LSHIPIN` den alten Wert zurück.

**Die Buchstaben A–Z als Kacheln** (37–60) sind die Beschriftung der
Händlerläden auf der Stadtkarte. Sie tragen Status 64, sind also unpassierbar —
man läuft nicht über die Schrift.

---

## Die Bildschirmvorlage des Statusfelds ✅

**Gefunden in Sitzung 20.** Das Statusfeld ist nicht gemalt, sondern aus
Zeichen gesetzt. Drei Teile gehören dazu, alle im Hauptprogramm (Datei `A`):

| Was | Adresse | Inhalt |
|---|---|---|
| `VRAM3` | `$A400` | 40 × 25 Zeichennummern — die fertige Vorlage |
| `ZSRAM2` | `$A800` | der Zeichensatz, 128 Zeichen zu 8 Byte |
| `Farbram1` | `$9400` | eine Farbe je Position |

Die Rolle belegt die Zeichenzeilen **15 bis 23**; die Zeilen 13, 14 und 24
sind leer. Daraus ergibt sich der Bildaufbau zeichengenau, ohne Messen.

### Was wo steht

| Zeilen | Spalten | Inhalt |
|---|---|---|
| 15/16 und 22/23 | 7/8 und 32/33 | die **vier Spulen** (Zeichen 64–71) |
| 15 | 9–31 | obere Papierkante (80) |
| 17–21 | 9 und 31 | die **Ränder** der Rolle (72–79) |
| 16–20 | 10–30 | das **Textfenster**, 21 Zeichen breit |
| 21–23 | 14–26 | der **Iconkasten**, drei Fenster (81–89) |
| 15 | 35/36 | der **Kopf** der Statusfigur (91/92) |
| 18 | 34 und 37 | die **Hände** (93/94) |
| 20 | 34–37 | die **Füße** (95–98) |
| 21–23 | 0–3 | Balkenbeschriftung, senkrecht: STR BEW GES TRE |
| 23 | 34–39 | `W:` und `%` der Waffenkenntnis |

Das Textfenster deckt sich mit `UPOS` (650) und `DPOS` (810): 650 ist
Zeile 16, Spalte 10; 810 ist Zeile 20, Spalte 10. `NPRINT` bricht ab Spalte 21
um — genau die Fensterbreite.

### Die Zeichenbelegung

| Zeichen | Inhalt |
|---|---|
| 0, 27–29 | Ä, Ö, ß, Ü |
| 1–26 | A–Z |
| 32–63 | wie ASCII: Leerzeichen, Satzzeichen, Ziffern, `:` `;` `<` `=` `>` `?` |
| 64–79 | Rolle und Ränder — die Animation tauscht genau diese aus |
| 80–90 | Papierkante und Iconkasten |
| 91–98 | Kopf, Hände, Füße der Statusfigur |
| 108–117 | kleine Ziffern 0–9 |
| 118/119 | kleines `:` und `%` |
| 120–127 | S, T, R, B, G, E, W, W — die Balkenkürzel |

⚠️ **Die Schrift ist invers.** Ein Buchstabe ist eine **Aussparung** in
einem gefüllten Block: Das Papier der Rolle ist das Zeichen, die Schrift das
Loch darin. Deshalb ist das Leerzeichen auf der Rolle Zeichen 32 (ein voller
Block) und das Leerzeichen daneben Zeichen 36 (wirklich leer). Wer Text
darüber malt, ohne die Fläche vorher zu löschen, sieht das Papier durch jede
Buchstabenlücke scheinen.

## Die Schriftrolle dreht sich ✅

**Gefunden in Sitzung 20**, auf den Hinweis des Autors hin: Wenn Text
erscheint, ist die Rolle animiert.

Die Textausgabe läuft über `NPRINT` (`PROCS.asm`). Zeichen unter 4 sind
Steuerzeichen, ab Spalte 21 bricht sie selbst um; beides war bekannt. Neu ist,
was beim **Zeilenvorschub** `NPRINT2` geschieht:

1. `NPRINT21` oder `NPRINT22` schiebt die **vier Textzeilen** um eine Zeile
   — je nach `NPFLG` nach oben oder nach unten — und leert die freiwerdende.
   Dabei zählt `NPCTR` mit, hoch oder herunter.
2. **`NPRINT23`** kopiert **128 Byte** aus `SCROLLRAM` nach `ZSRAM2+512`.
3. `LTIMER 1` bremst danach kurz — ohne das sähe man die Drehung nicht.

`ZSRAM2+512` ist Zeichen **64**, und 128 Byte sind **16 Zeichen**: genau
64–79, die Papierrolle samt Rand. Welche der vier Quellen kopiert wird,
sagt `NPCTR`, auf 0–3 begrenzt:

```
NP23DAT  DAT SCROLLRAM, SCROLLRAM+$80, SCROLLRAM+$100, SCROLLRAM+$180
```

**Die Rolle hat also vier Drehphasen, und sie dreht sich um eine Phase je
ausgegebener Zeile** — vorwärts oder rückwärts, je nachdem ob der Text
hoch- oder herunterläuft. Nicht der Text wird animiert, sondern der
**Zeichensatz**: dieselbe Bauart wie die Geländeanimation weiter oben, nur
von Hand getaktet statt im Interrupt.

In den Phasen wandern helle Maserungsstriche über das Holz — das ist alles,
was die Drehung ausmacht.

### Wo die Phasen liegen

`SCROLLRAM` ist `$A200` und schließt **unmittelbar an `ZSRAMANI`** an
(`$9F00` + 768). Die 512 Byte kommen wie der Animationsvorrat mit der Datei
`A` des Hauptprogramms, nicht von einer Datendiskette.

`Werkzeuge/export.py` legt sie als `schriftrolle.png` ab (128 × 32: sechzehn
Zeichen breit, vier Phasen hoch); `animation.json` nennt die Kennzahlen unter
`schriftrolle`.

## Der Statusbereich-Zeichensatz ✅

Aus `Technische Doku/Zeichensatz.TIF` („ZS Lower"), dem Zeichensatz des unteren
Bildschirmdrittels:

| Zeichen | Inhalt |
|---|---|
| 0–63 | Schrift: `Ä A–Z Ö ß Ü ^ – Space ! … 0–9 : § < = > ?` |
| 64–71 | Papierrolle links und rechts |
| 72–79 | Rand der Rolle links und rechts |
| 80–90 | **Iconkasten** (die drei Fenster) |
| 91/92 | **Kopf** der Statusfigur — zwei Hälften eines runden Kopfes, der über eine Zeichengrenze läuft (Frage D9) |
| 93/94 | **Hände** |
| 95/96 | **Fuß links** |
| 97/98 | **Fuß rechts** |
| 99–107 | **Balken** (die vier Wertanzeigen) |
| 108–117 | Zahlen 0–9, nicht invertiert |
| 118–127 | `:%stragihw`, nicht invertiert |
| 128–139 | Blätterdach (12 Zeichen, 4 × 3) |
| 140–145 | Säule (6 Zeichen, 2 × 3) |
| 146 | Sockel |
| 147–187 | **Schwert** (41 Zeichen) |
| 188 | Schwertunterteil |
| 189–191 | frei |
| 192–255 | **Händlerbild** (64 Zeichen = 8 × 8) |

Das **ergänzt Frage D8**: Die Statusfigur ist nicht allein aus Sprites gebaut.
Kopf, Hände und Füße sind **Zeichen** (91–98), die Rüstung kommt als Sprites
aus `armors` (`SETASHP`), und die geführte Waffe wird aus dem Schwert-Vorrat
147–188 zusammengesetzt. 🟡 Die genaue Anordnung bleibt offen.

Die 64 Zeichen für das **Händlerbild** erklären die Angabe der
Diskettenaufteilung, je Händler würden „2 Block Zeichensatzgraphik" abgelegt:
64 Zeichen à 8 Byte sind 512 Byte, also genau zwei Blöcke. ✅

---

## Stadtkarte ✅

**Quelle:** `Referenzen/C64/DatCity2/<name>`, je 4.098 Bytes (2 + 4.096).
Dieselben Daten als PC-Dateien: `Referenzen/Maps/<NAME>.MAP` (4.096 Bytes).

| Eigenschaft | Wert |
|---|---|
| Größe | **64 × 64 Felder** |
| Speicherung | ein Byte je Feld, zeilenweise zu 64 Bytes |
| Kachelnummer | untere 6 Bit |
| Ausrichtung | nicht gedreht: `Bild-X = Spalte`, `Bild-Y = Zeile` |
| Anzahl | 39 Städte |

Probe (Akuji): ![Akuji](Bilder/stadt-akuji.png)

### Kacheln der Stadtkarte (0–63)

| Nr. | Kachel | Nr. | Kachel | Nr. | Kachel |
|---|---|---|---|---|---|
| 0 | Wasser | 12 | Shoji-Wand s | 24 | Buddha ur |
| 1 | Land | 13 | Shoji-Tür w | 25 | Schriftrolle |
| 2 | Steinfliesen | 14 | Shoji-Tür s | 26 | Waffe |
| 3 | Boden grün | 15 | Baum | 27 | Rüstung |
| 4 | Teppich 1 | 16 | Busch | 28 | Drogen |
| 5 | Teppich 2 | 17 | Lampe | 29 | Magisches Feld |
| 6 | Holzboden | 18 | Teppich 3 | 30 | Schiff |
| 7 | Kachelboden | 19 | Vase | 31 | Gold |
| 8 | Wand | 20 | Buddha klein | 32 | Opferschale |
| 9 | Mauer | 21 | Buddha ol | 33 | Feuer |
| 10 | Säule | 22 | Buddha or | 34–36 | Schilder-Rahmen `[ ] =` |
| 11 | Shoji-Wand w | 23 | Buddha ul | 37–60 | Buchstaben A–Z (ohne Q und X) |
| | | | | 61 | Tisch |
| | | | | 62 | Void |
| | | | | 63 | Leer |

Bemerkenswert: **Buchstaben sind Kacheln.** Schilder und Beschriftungen in Städten
werden direkt in die Karte gelegt. Q und X fehlen, weil sie in den Texten nicht
vorkommen.

Zugehörige Grafiken: `Referenzen/Zeichensatz/Stadt/` und `Referenzen/townfont/`
(je 64 Dateien).

---

## Stadtfiguren ✅ (teilweise)

**Quelle:** `Referenzen/C64/DatCity1/q_<name>`, 3–4,5 KB je Stadt.

Aufbau: Ortsname, Straßenname, Kopfdaten, danach je Figur ein Name und
**11 Zahlenwerte**. Beispiel aus `q_akuji`:

```
AKUJI · BAUMALLEE · <Kopfdaten> ·
WUSHI-SAN      2 2 2 3 152 5 28 72 30 198 14
KASUMAJI       2 1 2 14 175 0 54 6 143 199 28
CHANG-WEN-POH  2 2 2 2 127 1 62 72 140 198 28
```

❓ Die Bedeutung der einzelnen Werte ist noch offen (Frage B4). Die Entsprechung in
`Referenzen/Daten/towns.xml` ist bereits ausgewertet und enthält Position, Typ,
Beweglichkeit und alle Texte — der Abgleich beider Quellen sollte die Werte klären.

---

## Texte im Assembler-Quelltext ✅

In `SourceA/TEXTE.asm` stehen Zeichenketten als `DAT`-Zeilen.

**Ende einer Zeichenkette:** beim **letzten Zeichen ist Bit 7 gesetzt.**

```
DAT 'DIE PERLE VON K' 201      →  201 = 'I' + 128  →  "DIE PERLE VON KI"
DAT 'DIE FL[T' 197             →  197 = 'E' + 128  →  "DIE FLÖTE"
```

**Sonderzeichen (PETSCII):** `[` → Ö, `@` → Ä. 🟡 Die vollständige Tabelle steht
noch aus (Frage B10).

---

## Assembler-Quelltext ✅

Siehe [Originalanalyse.md](Originalanalyse.md), Abschnitt 2. Zeilen enden mit `$0D`,
Befehle sind Token-Bytes `$80`–`$C3`.


---

## Stadttexte und Personendaten ✅

**Quelle:** `NIPPON2A.D64` (Städte 0–19) und `NIPPON2B.D64` (Städte 20–39).
Diese Disketten haben kein Dateisystem; die Daten liegen roh auf Spur und Sektor.

Jede Stadt belegt **30 aufeinanderfolgende Blöcke**:

| Blöcke | Inhalt | Ziel im Speicher |
|---|---|---|
| 0–15 | Stadtkarte 64 × 64 | `MAPRAM` |
| 16–17 | Personendaten, 16 Plätze | `CDATRAM` (`$7E00`) |
| 18–29 | Texte, 3.072 Bytes | `TEXTRAM` (`$9000`) |

Die Blocknummer einer Stadt ist `Stadtnummer × 30`. Die Umrechnung in Spur und
Sektor übernimmt `GETTUS` anhand der Zonentabelle aus `PROCS.asm`:

| Ab Block | Startspur | Sektoren je Spur |
|---|---|---|
| 598 | 31 | 17 |
| 490 | 25 | 18 |
| 357 | 18 | 19 |
| 0 | 1 | 21 |

### Die Zeichenkodierung: das Alphabet steht rückwärts ✅

Texte auf den Stadtdisketten nutzen **nicht** PETSCII, sondern eine eigene
Kodierung. Der Schlüssel dazu: **Das Alphabet ist rückwärts abgelegt.**

```
$00 = O   $01 = N   $02 = M   …   $0D = B   $0E = A
$15 = Z   $16 = Y   $17 = X   …   $1E = Q   $1F = P
```

Also A–O rückwärts auf `$00`–`$0E` und P–Z rückwärts auf `$15`–`$1F`.
**Auch die Ziffern stehen rückwärts:** `$7F` = 0 bis `$76` = 9.

| Code | Zeichen | Code | Zeichen |
|---|---|---|---|
| `$0F` | Ä | `$62` | - |
| `$11` | ß | `$63` | , |
| `$12` | Ü | `$68` | " |
| `$14` | Ö | `$6E` | ! |
| `$4E`, `$6F` | Leerzeichen | `$70` | ? |
| `$61` | . | `$74` | § 🟡 |
| `$75` | Zeilenumbruch | | |

Wie überall im Spiel endet eine Zeichenkette dadurch, dass beim letzten Zeichen
**Bit 7 gesetzt** ist.

Entschlüsselt wurde das durch Abgleich mit `Referenzen/Daten/towns.xml`: Der erste
Text von Teijnashi lautet dort „HIER IM SCHREIN WERDE ICH EUCH EIN RÄTSEL
STELLEN", was sich Byte für Byte zuordnen ließ.

### Aufbau eines Personenplatzes ✅

16 Plätze je Stadt, tabellenweise organisiert (jede Tabelle 16 Bytes):

| Versatz | Feld | Bedeutung |
|---|---|---|
| `$00` | `CITYNAME` | Stadtname, 12 Zeichen |
| `$0C` | `REGNAME` | Regionsname, 14 Zeichen |
| `$30` / `$40` | `FIXPXPOS` / `FIXPYPOS` | Position |
| `$50` | `FIXPTYP` | Gestalt; Bit 7 = Händler |
| `$60` | `FIXPMART` | Bewegung, Geländebindung |
| `$70` | `FIXPTLKDT` | angenommene Tonfälle; Bit 7 = verschlossen |
| `$80` | `FIXPNAME` | Name, 14 Zeichen je Person |
| `$160`/`$170` | `FIXPTXTL/H` | Zeiger auf den Haupttext |
| `$180`/`$190` | `FIXPQSTL/H` | Zeiger auf die Fragen |
| `$1A0`/`$1B0` | `FIXPANSL/H` | Zeiger auf die Antworten |
| `$1C0`–`$1E0` | `FIXPAANZ1-3` | Fragenanzahl je Tonfall (untere 3 Bit) |
| `$1F0` | `FIXPSHOP` | Händlertyp (untere 4 Bit), Rätselnummer (obere 4 Bit) |

Ein freier Platz erkennt man daran, dass im Namensfeld **kein Byte mit Bit 7**
steht.

**Positionen stehen in halben Feldern**, wie überall im Spiel: Feldkoordinate
= Wert ÷ 2. Gegenprobe: Wushi-san in Akuji steht bei (16, 20) → Feld (8, 10),
und `towns.xml` gibt für ihn das Rechteck 128,160–144,176 Bildpunkte an, also
genau dasselbe Feld. ✅

**Gestalt und Farbe einer Person** ✅

```
Gestalt = FIXPTYP & 15       →  eine von 16 Sprite-Gestalten
Farbe   = ECOL[FIXPTYP & 31] →  aus der Gegnertabelle der eingelegten Diskette
Händler = FIXPTYP & 128
```

Die 16 Gestalten liegen als je 8 Sprite-Lagen (vier Richtungen à zwei Bildern) in
`Editor1b/enemy 1` bis `enemy 4`, zusammen 128 Sprites. Der Sprite-Zeiger lautet
`64 + Gestalt × 8 + Richtung × 2` (`MESETJOBG` in `NIPPON.asm`).

Dass nur 16 Gestalten für 32 Arten zur Verfügung stehen, ist Absicht: Je zwei
Arten teilen sich eine Gestalt und unterscheiden sich allein durch die Farbe —
Fledermaus und Vampir, Spinne und Weiße Spinne, Bushi und Pilger. Auf einem
Rechner mit 64 KB war das die naheliegende Ersparnis.

### Vier Gestalten wechseln beim Betreten der Stadt ✅

Die 128 Sprites stehen von `$D000` bis `$EFFF`, vier Dateien zu je vier
Gestalten. Die dritte davon steht **nicht** fest im Speicher:

```
WSPRLOAD   LDA #34          ; Spur 34
           LDY #13          ; Sektor 13
           LDX #EDATRAM<    ; 2 Blöcke Gegnerwerte nach $7C00
           LDA #2
           JSR NLOAD
           LDX #WSPRRAM<    ; 8 Blöcke Sprites nach $E000
           LDA #8
           JSR NLOAD
```

`$E000` ist Spriteblock 128, und `64 + Gestalt × 8 = 128` heißt **Gestalt 8**.
Der Block trägt 32 Sprites, also die Gestalten **8 bis 11**.

`MAPLOADR1` ruft `WSPRLOAD` jedesmal, wenn eine Karte geladen wird — und
`CITYLOAD` läßt vorher die Diskette wechseln (`DISKWAIT` mit 5 für die Städte
0–19, mit 6 für 20–39). Spur 34, Sektor 13 trägt darum nicht überall dasselbe.
Byteweise nachgeprüft:

| Diskette | was dort steht |
|---|---|
| NIPPON1B (Weltkarte) | `Editor1b/enemy 3` — Wani, Dargon … |
| NIPPON2A und 2B (Städte) | `Editor1b/enemy 3a` — Philosoph, Wache, Geisha |

Daher liegt in `Referenzen/` neben `landsprites/` auch `townsprites/`, und die
beiden Sätze unterscheiden sich an genau den Plätzen 9, 10, 11 und 24, 25, 26,
27 — also bei den Gestalten 8 bis 11, einmal direkt und einmal über `& 15`.
`Editor1b` hat dafür die fünfte Datei `enemy 3a`.

**Die Gegnerwerte wechseln mit.** Dieselben zehn Blöcke tragen vorn die zwei
Blöcke für `EDATRAM`. Die Arten 8–11 und 24–27 haben in der Stadt darum
durchweg andere Werte: Waffe, Treffer, Abwehr, Erfahrung, Schaden, Farbe,
Tempo, Wesen.

⚠️ **Der Abzug im Spiel-Binary ist wertlos.** Bei `$7C00` steht in der Datei `A`
nur, was beim Speichern zufällig im Speicher lag; `WSPRLOAD` überschreibt es
sofort. Die Farben gehen weit auseinander — Art 2 etwa ist dort 14 statt 9.
Bis Sitzung 22 zog `export.py` die Farben der Stadtleute aus diesem Abzug,
weshalb **alle** Personen in den Städten falsch gefärbt waren.

### Stadtpositionen auf der Weltkarte ✅

`Editor1b/citypos` ist Assembler-Quelltext und enthält drei Listen:

| Liste | Anzahl | Inhalt |
|---|---|---|
| `CP` | 41 | Städte |
| `GP` | 13 | Teleporter-Tore |
| `DP` | 6 | weitere Orte |

Je Eintrag vier Bytes: X und Y als 16-Bit-Werte in halben Feldern. Eine Stadt
wird betreten, wenn die Spielerposition **genau** mit einem Eintrag
übereinstimmt und der Knopf gedrückt wird (`SEARCHEXE` in `PROCS.asm`).

Gegenprobe: Der erste Toreintrag lautet (135, 392) — in `teleporter.xml` steht
„Kokai 135,392 → Atatakami". ✅

Werkzeug: `Werkzeuge/stadttexte.py`. Ergebnis: `Dokumentation/Texte/stadtdialoge.txt`
mit 565 Personen aus 40 Städten.

---

## Zeichensätze und Sprites ✅

Beides liegt im **C64-Standardformat** vor, ohne Eigenheiten.

| Art | Format | Größe |
|---|---|---|
| Zeichensatz | 8 × 8 Punkte, 8 Bytes je Zeichen | 2.048 Bytes = 256 Zeichen |
| Sprite | 24 × 21 Punkte, 63 Bytes + 1 Byte Rest | 64 Bytes je Sprite |

### Laufanimation und Sprite-Zeiger ✅

Der Zeiger auf ein Sprite ist zusammengesetzt:

```
Zeiger = 64 + Gestalt × 8 + Richtung × 2 + Bild
            Bit 3–7        Bit 1–2        Bit 0
```

Jede Gestalt hat also **vier Richtungen zu je zwei Bildern**. Die
Richtungsnummern stehen im Quelltext kommentiert (`MAPMOVDAT` in `NIPPON.asm`):

```
MAPMOVDAT  DAT 128,00,129,1
;          OB ,UN,LI ,RE
```

Also **0 = oben, 1 = unten, 2 = links, 3 = rechts**.

**Beim Laufen wechselt das Bild**, im Stehen nicht:

| Figur | Routine | Takt |
|---|---|---|
| Spielfigur | `PLSPRANI` | solange gescrollt wird, alle vier Durchläufe (`PLANICTR`) |
| Gegner und Stadtleute | `MEJOB3A` | jeden zweiten Schritt ihres Zählers (`SMBITCTR`) |

Umgeschaltet wird mit `EOR #1` — also schlicht Bit 0 des Zeigers.

Zwei Sonderfälle:

- **Im Wasser** zeigt die Spielfigur ein eigenes Sprite, `SWIMSHP` = 251.
- **`MEJOB4`** dreht einen Gegner auf der Stelle; die Reihenfolge steht in
  `MEJOB4DAT` = 6,4,0,2, also 0 → 3 → 1 → 2 → 0.

**Wer sich bewegt:** Stadtleute mit gesetztem **Bit 7 in `FIXPMART`**
(`MESJOBA`). Das trifft auf **199 der 565 Personen** zu; die übrigen stehen
fest an ihrem Platz.

### Die vier Sondersprites 251 bis 254 ✅

Die Spielfigur hat über ihre acht Laufbilder hinaus **vier eigene
Sprites**, und sie stehen in `LABEL.asm` direkt beieinander:

| Block | Label | Wofür | Adresse |
|---|---|---|---|
| 251 | `SWIMSHP` | im Wasser schwimmen | `$FEC0` |
| 252 | `MEDISHP` | meditieren (`ICON6`) | `$FF00` |
| 253 | `SLEEPSHP1` | schlafen zu Fuß | `$FF40` |
| 254 | `SLEEPSHP2` | schlafen auf dem Schiff | `$FF80` |

**Die Adressen folgen aus der Blocknummer.** `$E000` ist Spriteblock 128
(siehe oben), also liegt die VIC-Bank bei `$C000` und Block *n* bei
`$C000 + 64n`. Die vier Blöcke liegen damit lückenlos von `$FEC0` bis
`$FFBF` — die obersten 256 Byte des Speichers, hinter allem anderen. Sie
stehen in der Datei **`B`** der Spieldiskette, die nach `$E000` lädt
(8.192 Byte); im Bild selbst sind sie bei Versatz `$1EC0` bis `$1FBF` zu
finden.

Nachgesehen haben wir sie und sie zeigen, was ihre Namen sagen: 252 eine
hockende Gestalt mit angewinkelten Beinen, 253 eine **waagerecht
liegende** mit dem Kopf rechts, 254 eine liegende Gestalt unter einem
senkrechten Mast — ein Schläfer an Bord.

**Welches der beiden Schlafsprites gilt, entscheidet die Gestalt**
(`ASLEEP`, NIPPON.asm 1919):

```
ASLEEPG  LDA SHAPE
         CMP #1
         BEQ ASLEEPC      ; Schiff  -> SLEEPSHP2
         CMP #2
         BNE ASLEEPD      ; zu Fuss -> SLEEPSHP1
         LDA #0
         STA SHADEFL
         SEC
         JSR LSTEEDIN     ; Pferd: erst absteigen,
ASLEEPD  LDA #SLEEPSHP1   ; dann wie zu Fuss
         DAT $2C
ASLEEPC  LDA #SLEEPSHP2
         STA V1+27
```

**Wer vom Pferd aus schlafen geht, steigt ab** — `LSTEEDIN` mit gesetztem
Carry ist dieselbe Routine wie beim Absteigen von Hand. Am Ende setzt
`ASLEEP` den Zeiger mit `LDA #4 / ADC SHAPENR` auf das gewohnte Laufbild
zurück.

`V1` ist dabei nicht der Bildschirm, sondern die erste von drei
Sprite-Tabellen zu je 35 Byte (`V1 EQU $0400`, `V2 $0423`, `V3 $0446`),
die der Rasterinterrupt abarbeitet; `V1+27` ist der Bildzeiger des
ersten Sprites, also der Spielfigur.

**Seit Sitzung 32 gehen sie mit.** `Editor1b/div spr` trägt dieselben
vier Blöcke in derselben Reihenfolge; der Export macht daraus
`sondersprites.png` und `sondersprites-eigen.png` — zwei Ebenen, denn sie
tragen wie der Mann die Farbe des Spielers. Vorher behalf sich `bild.ts`
mit `SCHWIMM_LAGE % 8`, nahm also das vierte Laufbild statt des echten
Blocks 251.

Benutzt werden bisher drei: das Schwimmen und die beiden Schlafbilder.
`MEDISHP` wartet darauf, daß das Meditieren vorgeführt wird.

### Die Zeichensatzanimation ✅

**Gefunden in Sitzung 20**, auf den Hinweis des Autors hin. Das Spiel
animiert Kacheln, indem es zur Laufzeit den **Zeichensatz selbst**
verändert — nicht einzelne Felder der Karte. Wer eine Wasserkachel sieht,
sieht immer dieselbe Kachelnummer; was sich bewegt, sind die Bits dahinter.

⚠️ **Nur der Zeichensatz wird verändert, nie die Farbtabelle.** `ZSANI`
rührt `ZS1FARBDT` nicht an. Eine Wasserkachel bleibt also blau, gleichgültig
welches Einzelbild gerade in ihr steht — jedes Bild trägt die Farbe **seiner
Zielkachel**, nicht die seiner Stelle im Vorrat. Wer das verwechselt, bekommt
eine Animation, deren Farbe bei jedem Bildwechsel umspringt.

Die Routine steht in `INTERRUPTS.asm` unter der Überschrift
`;--- 16/16 ZEICHENSATZANIMATION`. Sie führt **16 Plätze** und arbeitet je
Interrupt **einen** davon ab — daher der Name: einer von sechzehn, und nach
sechzehn Durchläufen ist die Runde zu Ende.

#### Die sieben Felder je Platz

`ZSANIDAT` (`$0300`) ist spaltenweise abgelegt, sieben Spalten zu je 16 Bytes:

| Feld | Versatz | Bedeutung |
|---|---|---|
| `AUFCHR` | 0 | Die **Zielkachel** (0–63). Bit 7 gesetzt beendet die Liste. |
| `VONCHR` | 16 | Das erste **Einzelbild** im Vorrat |
| `ANZAHL` | 32 | Wie viele Einzelbilder |
| `SPEED` | 48 | Takt: erst nach so vielen Durchläufen geschieht etwas |
| `ANIART` | 64 | **Bitmaske** der Animationsarten |
| `ANZAHLCTR` | 80 | laufender Bildzähler |
| `SPEEDCTR` | 96 | laufender Taktzähler |

`CHRADR` maskiert mit `AND #63` und multipliziert mit 32 — eine Kachel sind
vier Zeichen zu acht Bytes. Die Animation arbeitet also immer auf einer
**ganzen Kachel**, nie auf einem einzelnen Zeichen.

#### Sechs Arten, und sie lassen sich mischen

`ANIART` ist keine Nummer, sondern eine Maske: `ZSANID` schiebt sie bitweise
durch und ruft jede gesetzte Routine auf. Mehrere Arten dürfen zugleich
wirken.

| Bit | Routine | Kommentar im Quelltext | Wirkung |
|---|---|---|---|
| 0 | `ZSANI1` | `;SCHLEIFE` | Einzelbilder der Reihe nach, dann von vorn |
| 1 | `ZSANI2` | `;VOR/RUCK` | hin und zurück (Bit 7 merkt die Richtung) |
| 2 | `ZSANI4` | `;SCHIEB  U` | das Bitmuster rollt nach **unten** |
| 3 | `ZSANI5` | `;SCHIEB LI` | nach **links** |
| 4 | `ZSANI6` | `;SCHIEB  O` | nach **oben** |
| 5 | `ZSANI7` | `;SCHIEB RE` | nach **rechts** |

Die vier Schieberoutinen rollen die Bits zyklisch, mit Übertrag über die
Zeichengrenzen hinweg — `ZSANI5` und `ZSANI7` rotieren je zwei nebeneinander
liegende Zeichen als eine 16 Bit breite Reihe. Darum wirkt die Bewegung
über die ganze Kachel hinweg zusammenhängend, obwohl vier Zeichen beteiligt
sind.

#### Wer sich bewegt

| Kachel | Takt | Art |
|---|---|---|
| **Wasser** | 2 | Schleife über 4 Bilder |
| Wasser oben / links / rechts | 1 | schiebt nach oben / links / rechts |
| **Feuer** | 1 | Schleife über 2 Bilder |
| Feuer o / u / l / r | 2 | schiebt in die jeweilige Richtung |
| Feuer lo / ro / lu / ru | 2 | **zwei Richtungen zugleich**, also diagonal |
| Burg links oben | 2 | Vor/Zurück über 4 Bilder — die **Fahne** weht |

In den Städten:

| Kachel | Takt | Art |
|---|---|---|
| **Wasser** | 2 | Schleife über 4 Bilder |
| **Lampe** | 2 | Schleife über 4 Bilder |
| Magisches Feld | 1 | Vor/Zurück über 4 Bilder |
| Opferschale | 1 | Vor/Zurück über 4 Bilder |
| Feuer | 2 | Schleife über 2 Bilder |
| Gold | 1 | Schleife über 2 Bilder |

Die acht Feuerkacheln sind der schönste Fall: Die geraden Richtungen schieben
einfach, die vier Ecken setzen **zwei Bits zugleich** und fließen dadurch
diagonal. Lava, die in alle Richtungen läuft, aus einer Bitmaske.

#### Der Bildvorrat liegt im Programm, nicht auf der Datendiskette

`VONCHR` zeigt in einen Vorrat bei `ZSRAMANI` (`$9F00`). Der reicht bis
`SCROLLRAM` (`$A200`), also **768 Byte = 24 Kacheln** — genau so viele
Einzelbilder, wie die beiden Tabellen zusammen ansprechen.

⚠️ Dieser Vorrat wird **nirgends nachgeladen**: Im ganzen Quelltext steht
kein Ladebefehl für `ZSRAMANI`. Er kommt mit der Datei `A` der Hauptdiskette,
die ab `$0800` über 51.200 Byte lädt und `$9F00` einschließt. Anders als bei
der Gegnertabelle (Frage A38) ist hier das Programm also die richtige Quelle.

Deshalb teilen sich Gelände und Stadt **einen** Vorrat, und die Belegung
überschneidet sich sauber:

| Bilder | Wofür |
|---|---|
| 0–3 | Wasser (beide) |
| 4–5 | Feuer (beide) |
| 6–9 | Burg links oben (Gelände) |
| 10–13 | Magisches Feld (Stadt) |
| 14–17 | Lampe (Stadt) |
| 18–21 | Opferschale (Stadt) |
| 22–23 | Gold (Stadt) |

Nur die ersten sechs Bilder werden von beiden Seiten benutzt; die übrigen
gehören je einer. Deshalb kommt der gemeinsame Vorrat ohne Dopplung aus.

`Werkzeuge/export.py` legt das nach `Spiel/public/daten/`: `animation.json`
mit den Plätzen beider Zeichensätze, dazu **zwei** Bilderstreifen,
`animationsbilder-welt.png` und `animationsbilder-stadt.png`. Zwei, weil die
Farbe von der Zielkachel kommt und beide Seiten dieselben Bilder 0–5
verschieden färben: Feuer ist im Gelände orange (8), in der Stadt rot (2).

### Die Farben der Karte ✅

**Gefunden in Sitzung 18** (vorher Frage B20). `ZSLOAD` in `NIPPON.asm` lädt
**zehn Sektoren ab Spur 35, Sektor 6** nach `TEXTRAM` (`$9000`). Der Block
gliedert sich so (`ZSDATCPY`):

| Versatz | Länge | Inhalt | Ziel |
|---|---|---|---|
| 0 | 256 | **eine Farbe je Zeichen** | `ZS1FARBDT` |
| 256 | 256 | **Animationsdaten** (siehe unten) | `ZSANIDAT` |
| 512 | 2.048 | Zeichensatz | `ZSRAM1` |

Jede Datendiskette trägt ihren eigenen Satz: `NIPPON1B` den der Landkarte,
`NIPPON2A`/`2B` den der Städte.

**Der Modus ist Hires, nicht mehrfarbig.** `INIT` setzt `ZSMCFLG = 0`, und der
Rasterinterrupt schreibt `SCRBITS ORA ZSMCFLG` nach `$D016`. Ebenso stehen
Rahmen und Hintergrund auf **Schwarz** (`V+32` und `V+33` auf 0). Jedes Zeichen
hat also genau eine Farbe auf schwarzem Grund — nur das untere Nibble der
Tabelle zählt.

Da eine Kachel aus **vier Zeichen** besteht, kann sie bis zu vier Farben tragen.
Davon macht das Spiel Gebrauch: Ein Baum ist oben hellgrün und unten braun
(`[13, 13, 9, 9]`), ein Schiff hellgrau über orange.

Einige Geländefarben:

| Kachel | Farbe | | Kachel | Farbe |
|---|---|---|---|---|
| Wasser | **Hellblau** (wirkt violett) | | Wald | Grün |
| Berge | Braun | | Feuer | Orange und Rot |
| Land | Grün | | Schrein | Cyan |
| Hügel | Grau | | Tempel | Hellgrün |
| Winterland | Weiß | | Höhle | Gelb |
| Sumpf | Cyan | | Zeittor | Violett und Gelb |

⚠️ Bis Sitzung 17 hatte ich stattdessen die Farbtabelle aus `SHOWMAP.C`
verwendet — eine grobe Näherung mit einer Farbe je Kachel und dunkelgrünem
Hintergrund. Thorsten hat den Unterschied an einem Standbild aus einem Video
bemerkt.

**Die Homepage hing länger nach** (Frage D13, Sitzung 23). Das Spiel zeichnete
längst aus `kacheln.png`, aber `Homepage/werkzeuge/karte.py` las weiter die
PNGs unter `Referenzen/Zeichensatz/Land/`, und die gehen auf dieselbe Näherung
von 1991 zurück. Der Vergleich Kachel für Kachel:

| | |
|---|---|
| unterscheidbare Farbsätze | alt **14**, neu **21** |
| Farben je Kachel | alt höchstens 3, neu bis 4 |
| Kacheln mit anderer Zeichnung | 21, davon **18 feiner** (ein Baum bekommt seinen braunen Stamm) |
| reine Artefakte der Näherung | 2 — Berg und Eisberg tragen alt je **einen** Punkt in einer Farbe, die sonst nirgends vorkommt |

Dieselbe Näherung steckte in den zehn Einzelkacheln unter
`Homepage/quelle/bilder/stadtkacheln/`, die eine Stadtseite über die Felder
legt, welche ein Opfer an der Statue öffnet. Auch sie kommen jetzt aus
`stadtkacheln.png`.

### Die Ausrüstungsansicht 🟡

Im Statusfeld steht rechts eine stehende Figur, die die getragene Rüstung zeigt
(`SETASHP` in `PROCS.asm`). Sie besteht aus **fünf Sprites** aus
`Editor1b/armors`; die Gruppe ergibt sich aus `Rüstung & 3`, ohne Rüstung ist es
die fünfte. Die Farben stehen in `ARMCOLDTA`, fünf je Gruppe:

```
ARMCOLDTA  DAT 11,8,15,0,12  9,9,8,9,9  11,12,6,2,9
           DAT 11,12,3,11,11  11,10,10,1,10
```

Für „keine Rüstung" ergibt das Dunkelgrau, Hellrot, Hellrot, **Weiß**, Hellrot —
daher die weiße Hose der nackten Figur.

🟡 Die genaue Anordnung der fünf Teile steht nicht im Quelltext: Die
Grundstellung des Sprite-Blocks `V2` wird dort nirgends gesetzt. Die Teile sind
daher geschätzt untereinander gelegt (Frage D8).

### Die Sprites sind mehrfarbig ✅

Im Rasterinterrupt steht `LDA #255 / STA V+28` — das ist `$D01C`, und damit sind
**alle acht Sprites im Mehrfarbenmodus**. Je zwei Bit bilden einen Punkt, der
doppelt so breit ist; ein Sprite hat also 12 Punkte in der Breite bei
unveränderten 24 Bildpunkten.

| Bitpaar | Farbe | Quelle |
|---|---|---|
| `00` | durchsichtig | — |
| `01` | gemeinsame Farbe 1 | `$D025`, im Spiel `MCA` |
| `10` | **eigene Farbe des Sprites** | `$D027`+n |
| `11` | gemeinsame Farbe 2 | `$D026`, im Spiel `MCB` |

Auf der Karte gilt `MCA = 10` (hellrot) und `MCB = 0` (schwarz), gesetzt in
`INIT` (`NIPPON.asm`). Die eigene Farbe stammt bei Gegnern und Stadtpersonen aus
`ECOL`, bei der Spielfigur aus **`ARMCOLDTB`** in `PROCS.asm`:

```
ARMCOLDTB  DAT 11,9,2,12,11,9,2,12,10
```

Das sind die Farben je Rüstung — womit die Angabe des Handbuchs belegt ist, die
Farbe der Spielfigur richte sich nach der Rüstung.

Beim Zaubern der Infravision werden `MCA = 0` und `MCB = 2` gesetzt und alle
eigenen Farben auf 0 — daher die veränderte Darstellung (`ICON13`).

⚠️ Wer die Sprites als einfarbige Bitmuster zeichnet, erhält gestreifte
Zerrbilder statt Figuren. Das ist mir in Sitzung 11 passiert; Thorsten hat darauf
hingewiesen, korrigiert in Sitzung 13.

Bestände auf `EDITOR1B`:

| Datei | Inhalt |
|---|---|
| `zs 1`, `zs 2`, `zs 1 a` | Geländezeichensätze, je 256 Zeichen |
| `zs low jap`, `zs low nor` | Textzeichensätze, je 32 Zeichen |
| `zs big jap` | 96 Zeichen |
| `icons` | **20 Sprites — genau die 20 Befehlssymbole** |
| `spell icons` | **10 Sprites — genau die 10 Zaubersprüche** |
| `enemy 1`–`enemy 4` | je 32 Sprites |
| `weapons` | 16 Sprites |
| `armors` | 25 Sprites |
| `shots` | 32 Sprites |
| `ship/steed` | 16 Sprites |
| `man spr` | 8 Sprites (Spielfigur) |

Dass `icons` exakt 20 und `spell icons` exakt 10 Sprites enthalten, bestätigt die
Befunde aus [Bedienung.md](Bedienung.md) und [Magiesystem.md](Magiesystem.md)
ein weiteres Mal.

Werkzeug: `Werkzeuge/grafik.py`.

Probe der 20 Befehlssymbole: ![Symbole](Bilder/icons.png)

---

## Der Schattenwurf ✅

Das auffälligste Darstellungsmerkmal des Spiels. Hohes Gelände verdeckt, was
dahinter liegt — erkennbar an **Bit 7** des Kartenbytes (Berge, Winterberge,
Wald; in Städten Mauern, Wände und Säulen).

**Wie es funktioniert** (`MPEXE`, `SHADERGT`, `SHADELFT`, `SPRSHADE`):

1. Die Karte wird **vom Spieler nach außen** gezeichnet: erst seine Zeile, dann
   aufwärts bis zum Rand, dann abwärts (`GETPRPTR`, `NEXTPRPTR`). Innerhalb
   einer Zeile von seiner Spalte nach rechts, dann nach links.
2. Trifft ein verdeckendes Feld, wird der Bereich dahinter mit dem
   **Schattenzeichen** überschrieben:

   | Lage zum Spieler | Schatten |
   |---|---|
   | gleiche Spalte | Streifen in dieser Spalte nach außen |
   | gleiche Zeile | Streifen in dieser Zeile nach außen |
   | schräg | der ganze Viertelbereich dahinter |

3. Das Feld selbst wird **danach** gezeichnet und bleibt daher sichtbar.
4. Beim weiteren Zeichnen bricht die Zeile am ersten bereits beschatteten Feld
   ab (`MPEXERGTI`). Dadurch gewinnt immer das **nächstgelegene** Hindernis.

**Die Schattenzeichen sind 252 bis 255** und werden bei jedem Schritt
weitergeschaltet (`SHADECHR`) — der Schatten flimmert also leicht.

**Sprites verschwinden darin:** `SPRSHADE` prüft die vier Zeichen unter jedem
Sprite; liegt dort ein Wert über 251, bekommt das Sprite Hintergrundpriorität
und verschwindet hinter dem Schatten.

**Abschaltungen:**

- `SHADEFL` — zu Pferd und zu Schiff sieht man über die Hindernisse hinweg.
- `INFRAFLG` — Infravision hebt die Sprite-Priorität auf, Gegner werden auch
  hinter Wald und Bergen sichtbar.

---

## Der Statusbereich ✅

Das Original zeigt die Charakterwerte **nicht als Zahlen, sondern als senkrechte
Balken** (`ABALKEN`, `SETBALKEN` in NIPPON.asm):

- Je Balken ein Zeichen Breite, **sieben Zeichen Höhe**, jedes Zeichen steht für
  **acht Einheiten** (Höchstwert 48).
- Spalten 0, 1, 2, 3 und 5 (`SETBALKDT`).
- Das unterste Segment ist **rot**, die darüber **grün** (Farbwerte 2 und 5).
- **Der Magiebalken erscheint erst**, wenn man beim Sensei das Zaubern gelernt
  hat (`MSENSEI`). Vorher sind es nur vier Balken — passend dazu, dass `MAXWIT`
  bei null beginnt.

Daneben liegt das Textfeld, das im Handbuch als **Papierrolle** beschrieben
wird, mit fünf Zeilen (`UPOS`, `DPOS`, `ZANZ`).

---

## Wie Texte auf den Disketten verschlüsselt sind ✅

Alle Texte auf den Disketten — Stadtdialoge, Spruchtexte, Gegnernamen — sind
mit **XOR 79** abgelegt. Die Regel steht in `PRSTRING` (`PROCS.asm`):

```asm
PRSTRINGA       LDA $FFFF,X
                EOR #38
                EOR #105        ; zusammen: EOR #79
                JSR NPRINT
```

Dazu drei Konventionen:

- **Bit 7 des gespeicherten Bytes beendet eine Zeichenkette.** `GETSTRING`
  zählt daran die Einträge ab, wenn es den n-ten Text sucht.
- `NPRINT` behandelt Werte **unter 4 als Steuerzeichen**:
  0 = Bildschirm löschen, **1 = Zeilenumbruch**, 2 = nach unten, 3 = nach oben.
- Alle übrigen Werte maskiert `NPRINT` mit `AND #63` zum Zeichensatzindex.
  Bei Spalte 21 bricht es selbsttätig um (`CPX #21`) — die **Textbreite ist
  also 21 Zeichen**.

Wichtig für die Darstellung: Der **Selbstumbruch ist Teil der Gestaltung**.
Viele gespeicherte Zeilen sind länger als 21 Zeichen und verlassen sich
darauf, dass `NPRINT` umbricht; die Steuerzeichen kommen zusätzlich dazu. Wer
die Texte nachbaut, muss beides tun — sonst stimmt das Schriftbild nicht.
Die Spruchtexte dagegen sind durchweg als feste 21-Zeichen-Zeilen gesetzt,
mit Leerzeichen zentriert und ganz ohne Steuerzeichen.

### Der Zeichensatz

| Index | Zeichen |
|---|---|
| 0 | Ä |
| 1–26 | A–Z |
| 27 | Ö |
| 29 | Ü |
| **30** | **ß** |
| 31 | – |
| 32 | Leerzeichen |
| 33–63 | wie ASCII; 59 = § |

⚠️ **Eine Abweichung vom Autorenzettel.** `Technische Doku/Zeichensatz.TIF`
führt ß auf **28** und `^` auf **30**. Die Spieldaten sagen das Gegenteil:
Index 30 kommt in den Stadttexten **243-mal** vor, Index 28 **kein einziges
Mal**. Deutscher Text von 1988 ohne ein einziges ß gibt es nicht — es gilt der
Befund, nicht der Zettel ([E-002](Entscheidungen.md)).

### Was das berichtigt

Bis Sitzung 19 hatte `stadttexte.py` eine **von Hand erschlossene**
Zeichentabelle. 46 ihrer 50 Einträge waren richtig; vier nicht:

| Code | Tabelle (geraten) | richtig |
|---|---|---|
| `$4E` | Leerzeichen | **Zeilenumbruch** (Steuerzeichen 1) |
| `$75` | Zeilenumbruch | **`:`** |
| `$68` | `"` | **`'`** |
| `$11` | ß | ß ✅ (die Regel bestätigt es) |

Die ersten beiden waren vertauscht. Dadurch standen in
`Dokumentation/Texte/stadtdialoge.txt` **alle Zeilenumbrüche an der falschen
Stelle** — die Texte lasen sich als Fließtext statt in der Gestalt, die der
Spieler sieht. Die Datei ist neu erzeugt und gibt jetzt das 21-Zeichen-Raster
des Originals wieder.

Entschlüsselt wird zentral in `Werkzeuge/texte.py` (`entschluessle`,
`zerlege_ketten`).

---

## Der 512-Byte-Kopf einer Stadt ✅

**Damit ist Frage B4 beantwortet.**

Aus `Technische Doku/Organisation der Daten und Zeiger innerhalb der 512 bytes
Stadtd.TIF`. Die Daten liegen im Speicher ab **`$7E00`**, auf der Diskette als
**2 Blöcke nach den 16 Blöcken Kartendaten**.

### Kopf (Bytes 0–47)

| Bytes | Inhalt |
|---|---|
| 000–011 | Name der Stadt (12 Byte) |
| 012–025 | Name der Region (14 Byte) |
| 026–027 | X/Y-Startposition des Spielers (0–127) |
| 028–029 | X/Y-Position **kleiner Buddha** (0–127) |
| 030–031 | X/Y-Zeichenposition kleiner Buddha (0–63) |
| 032–033 | Richtung/Anzahl kl. Buddha (positiv = unten, negativ = rechts) |
| 034 | Füllzeichen kleiner Buddha |
| 035 | Füllzeichen **Stadtrand** (0–63) |
| 036 | **Wechselzeichen** (0–63 oder 255) |
| 037 | Feindtypart |
| 038 | **Auftretgeschwindigkeit** (0–255) |
| 039 | Blickrichtung des Spielers beim Eintreten (Shape-Nr.) |
| 040–041 | X/Y-Position **Schiff** für den Schiffshändler |
| 042–043 | X/Y-Position **Schlafplatz** für den Tavernen-Händler (0–127) |
| 044–045 | X/Y-Position **Magic-Field** (0–127) |
| 046 | **Gatenummer** zum Magic-Field |
| 047 | Scan-Bitkombination für das Wechselzeichen |

### ⚠️ Der Texteditor-Zettel beschreibt ein älteres Format

`Technische Doku/Texteddi 1–3.JPG` sind handschriftliche Notizen zum
Texteditor von 1986 und enthalten dieselbe Tabelle — **mit anderen Größen**:
Stadtname 16 Byte ab 0, Region 16 Byte ab 16. Nachgemessen an den
Stadtdateien stimmt das nicht: Byte 12 beginnt die Region
(`AKUJI` / `BAUMALLEE`, `TAKEDO` / `BENTENS INSEL`). Es gilt die Tabelle oben.

Der Zettel beschreibt den **BASIC-Speicher des Editors** ab `$9000`, wo die
Felder auf 16 Byte gerundet liegen; auf der Diskette sind sie auf 12 + 14
gepackt. Ein Lehrstück zu [E-002](Entscheidungen.md): Autorenmaterial
beschreibt die Absicht, die Daten entscheiden.

Richtig und brauchbar ist dagegen die **Variablenbelegung** auf Texteddi 3.
Sie benennt die Felder 28–47, die sonst namenlos wären: `Gate x,y` und
`Gate Nr.` (das Magic-Field-Tor), `Ship x,y`, `Sleep x,y` (der Schlafplatz des
Wirts), `Buddha x,y`, `Char x,y`, `Ware`, `Typart`, `Speed`, `Shape` und
`WZcol`, die Farbe des Wechselzeichens. Die Namen decken sich mit der
Tabelle oben.

### Die 16 Personen (Bytes 48–511)

Jede Stadt führt **16 Personenplätze**, jedes Feld als Reihung von 16 Werten:

| Bytes | Inhalt |
|---|---|
| 048–063 | X-Positionen (Bit 7 = 1: Platz nicht belegt) |
| 064–079 | Y-Positionen (Bit 7 = 1: Platz nicht belegt) |
| 080–095 | **Personendatentyp** 0–32 (Bit 7 = 1: Händler) |
| 096–111 | **Bewegungsart**: Bits 0–5 Zeichen, Bit 6 „auf Zeichen“, Bit 7 beweglich |
| 112–127 | Personendaten: **7 Ansprechbits** |
| 128–351 | **Personennamen**, je 14 Byte |
| 352–367 | Lobyte Textdaten |
| 368–383 | Hibyte Textdaten |
| 384–399 | Lobyte Zusatzfragen |
| 400–415 | Hibyte Zusatzfragen |
| 416–431 | Lobyte Antworten |
| 432–447 | Hibyte Antworten |
| 448–463 | Anzahl Antworten auf 1. Ansprache |
| 464–479 | Anzahl Antworten auf 2. Ansprache (Bit 7 = 1: kein Bild) |
| 480–495 | Anzahl Antworten auf 3. Ansprache (Bits 4–7: Listanfang) |
| 496–511 | Händlerdaten: Bits 0–3 Händlernummer, Bits 4–7 Anzahl in der Liste |

Das **bestätigt und ergänzt** die in Sitzung 8 rekonstruierte Gesprächsmechanik
([Gespraeche.md](Gespraeche.md)): die drei Ansprachen, die sieben Ansprechbits
und die Zusatzfragen stehen hier als Datenfelder. ✅

🟡 Die Zeile „432–447 Lobyte Antworten" steht so auf dem Zettel, meint aber
nach Lage und Muster das **Hibyte**. Ein Tippfehler der Autoren.

---

## Die Speicherkarte der Autoren ✅

`Technische Doku/Speicher Mapping.TIF` listet **jeden benannten
Speicherbereich** des Spiels mit Adresse, dazu zwei Ladelagen (`C-$7500` und
`C-$2500`) und den Vermerk `file` für alles, was von Diskette nachkommt.
Nachgeprüft an `LABEL.asm` stimmt sie.

Sie klärt drei Dinge, die wir uns bisher herleiten mußten:

| Bereich | Adresse | Was der Zettel sagt |
|---|---|---|
| `ZSanidat` | `$0300` | Animationsdaten — und sie reicht bis `$0370`, also **112 Byte**: genau die 7 Spalten zu 16, die wir hergeleitet hatten |
| `ZSkoldat` | `$0370` | **„Kollisionsauswirkungen“** — das ist Frage A36, 64 Byte, eine je Kachel |
| `ZScastdat` | `$03b0` | Daten für den „Pass“-Spruch |

Dazu Bereiche, die wir noch gar nicht angesehen haben: `Dposram`
(**Dungeon**-Positionsdaten, 6 Einträge laut `MECHKDTB`), `EHitpoints`
(`$7540`), `Shotdat` (`$7580`, Daten zu Waffen) und `Plnshpram`
(„Ram für Fluggerätshapes“).

⚠️ Der Name `Fluggerät` führt in die Irre. `PLNEPOS` steht im Quelltext
mitten im **Reittier**-Code (`ESTEEDC`, `LEAVESTED`, `STEEDSTAT`) und merkt
sich, wo das Tier abgestellt wurde. Beim Aufsitzen setzt das Spiel zugleich
`SHADEFL` auf 255 — einen **Schattenmerker**. Zusammen mit `SMCOL` Bit 7
(„fliegt“, siehe [Gegnerverhalten.md](Gegnerverhalten.md)) deutet das darauf
hin, daß das Reittier fliegt und einen Schatten auf den Boden wirft. Gehört
zu Frage A11 und ist dort noch nicht zu Ende verfolgt.

## Der Spielstand: was in `CHDT` steht ✅

`Technische Doku/Poke-Liste 1–2.TIF` ist die Adressliste des eingebauten
POKE-Werkzeugs und damit zugleich das **vollständige Verzeichnis des
Spielstands** ab `$0500` — 81 benannte Werte. Das meiste ist aus
`LABEL.asm` schon bekannt; drei Gruppen sind es nicht:

- **Fertigkeiten**, einzeln als Bytes: `SWIM`, `HIDE`, `INFRA`, `ENDURANCE`,
  `TEMPSTR`, dazu `WSKILLS` (`$0570`) als Block. `INFRAFLG` wird in
  `ICON13` gesetzt und im Interrupt abgefragt — Infrarotsicht.
- **Begleiter und Besitz**: `SLAVE` (`$05BD`), `OWNSHIP`, `SHIP`,
  `STEEDSTAT`, `WATCHDOG`, dazu `FOOD`, `TOOLS`, `SACK`, `KEY`, `INCENSE`
  und `UHR`. `SHOP10` trägt im Original den Kommentar `;SLAVES` — es gibt
  einen Sklavenhändler.
- **Zähler**, die die Zustände aus [Zustaende.md](Zustaende.md) tragen:
  `SLEEPCTR`, `HUNGERCTR`, `HITPTCTR`, `SICKPTR`, `RESISTPTR`, `RESISTCTR`,
  `DAMAGECTR`, `SHPDAM`, `SHPDAMCTR`.

Für die Neuimplementierung ist das die Umrissliste dessen, was ein
Spielstand enthalten muß.

### Unser Spielstand nennt seine Plätze beim Namen

Das Original hat keine Wahl: `WAREN` ist ein Block von 77 Bytes, und
welches davon die Katana ist, weiß nur der Quelltext. Unser Spielstand
ist JSON, und der wird von Hand gelesen und geändert — eine Reihe aus
siebenundsiebzig Nullen und drei Einsen taugt dafür nicht.

Seit **Fassung 3** stehen die fünf Zahlenreihen des Charakters darum als
**benannte Objekte** in der Datei. Was null ist, fehlt:

```json
"waren":          { "katana": 1, "ashigaru": 1, "reis": 12, "schluessel": 2 },
"schaeden":       { "katana": 2 },
"kenntnisse":     { "katana": 3 },
"spruchWirkt":    { "kamban": 40 },
"artefaktladung": { "steinVonToshi": 5, "perleVonKi": 1, "floete": 10,
                    "spiegelDerErde": 5, "kristallkugel": 3 }
```

| Feld | Plätze | Namen aus |
|---|---|---|
| `waren` | 77 | `haendler.json`, nach Ladentypen geordnet |
| `schaeden` | 32 | die ersten 24 wie `waren`, dann `pferd`, `schiff`, `schiffZaehler` |
| `kenntnisse` | 20 | die 16 Klingen, dann `feuerball`, `kanone`, `biss`, `haende` |
| `spruchWirkt` | 10 | `SPELLIST` |
| `artefaktladung` | 8 | `ARTEFLIST`, ohne Spruchbuch und Inschrift |

Doppelte Warennamen tragen den Laden als Vorsilbe: TANTO gibt es beim
Waffenhändler und in der Waffenschule (`tanto` / `schuleTanto`), GALEERE
bei den Reparaturen und beim Schiffshändler, HEILEN beim Beschwörer und
beim Heiler.

Die Namen stehen im Quelltext (`Spiel/src/standnamen.ts`), nicht in den
Spieldaten — ein Stand soll sich auch dann noch lesen lassen, wenn
`haendler.json` neu erzeugt wurde.

**Ein unbekannter Name läßt den ganzen Stand durchfallen.** Wer von Hand
ändert, vertippt sich; dann ist eine Abweisung besser als ein Stand, in
dem die Katana stillschweigend fehlt.

Das Spiel selbst rechnet weiter mit Reihen — es spricht die Plätze über
ihre Nummer an (`held.waren[held.waffe]`), genau wie das Original.
Übersetzt wird nur beim Schreiben und Lesen der Datei.

**Jedes Feld und jeder mögliche Wert** steht in
[Spielstand.md](Spielstand.md).

## Belegung der Disketten ✅

**Damit sind die Fragen B14 und B19 beantwortet.**

Die vier Diskettenseiten des Handbuchs sind genau die vier D64-Dateien:

| Handbuch | Datei | Dateisystem? |
|---|---|---|
| HAUPTDISKETTE | `NIPPON1A (V2).D64` | ✅ ja, normales CBM-Format |
| KARTENDISKETTE | `NIPPON1B.D64` | ❌ nein |
| STADTDISKETTE 1 | `NIPPON2A.D64` | ❌ nein |
| STADTDISKETTE 2 | `NIPPON2B.D64` | ❌ nein |

Das Handbuch sagt es selbst: „Einzig die ‚Hauptdiskette' ist eine normal lesbare
Diskette." `Werkzeuge/d64.py` bestätigt es — auf 1A liest es ein Verzeichnis,
auf den drei anderen bricht es ab.

### Die Aufteilung, wie die Autoren sie führten ✅

`Technische Doku/Diskettenaufteilung.TIF` gibt sie **blockgenau**. Das ersetzt
die Schätzung aus den Sektorzetteln.

**Bootdiskette (NIPPON1A):**

| Objekt | Spur | Sektor | Länge | Bemerkung |
|---|---|---|---|---|
| Files | 9 | 0 | … | normales CBM-Verzeichnis |
| Einleitung | 31 | 14 | 39 | Einleitungszeremonie bei Spielstart |
| Zeichensatz | 35 | 6 | 10 | 1 Blk Farbdaten, 1 Blk Animation/Kollision/„Pass", 8 Blk Grafik |

**Kartendiskette (NIPPON1B):**

| Objekt | Spur | Sektor | Länge | Bemerkung |
|---|---|---|---|---|
| **Map** | 1 | 0 | **640** | bis Spur 33, Sektor 7 |
| Spelltexte | 33 | 8 | 11 | 1 Block je Spruch, 1 Block Artefakt 9, bis 34/2 |
| ZS lower nrm. | 34 | 8 | 1 | |
| ZS lower jap. | 34 | 9 | 1 | letztes Byte = **Kartenkennung**, `Map = chr$(1)` |
| **Map (Ende)** | 34 | 10 | 3 | die drei Blöcke, die `EBLCKCHK` einwechselt |
| **Wechselsprites** | 34 | 13 | 10 | 1 Blk Daten, 1 Blk Namen, 8 Blk Shapes |
| Zeichensatz | 35 | 6 | 10 | wie oben |

⚠️ **Die zwei Blöcke bei 34/13 sind die Gegnertabelle `EDATRAM`.** Sie werden
zur Laufzeit von `WSPRLOAD` nachgeladen. Im Spiel-Binary steht an derselben
Adresse (`$7C00`) ein **veralteter Abzug** aus der Entwicklung — wer von dort
liest, bekommt falsche Werte. Das hat uns bis Sitzung 19 eine unbrauchbare
Gegnertabelle beschert ([Kampfsystem.md](Kampfsystem.md), Abschnitt 8).

Dieselbe Falle droht überall dort, wo das Programm Daten nachlädt: `TEXTRAM`,
`ZSRAM1/2`, `MAPRAM`, `CDATRAM`, `WSPRRAM`, `CHDT`. **Was nachgeladen wird,
darf nicht aus dem Binary gelesen werden.**

**Stadtdiskette (NIPPON2A/2B):**

| Objekt | Spur | Sektor | Länge | Bemerkung |
|---|---|---|---|---|
| **20 Städte** | 1 | 0 | **600** | je Stadt: 2 Blk Daten / 16 Blk Karte / 12 Blk Texte |
| **16 Händler** | 31 | 2 | 48 | je Händler: 2 Blk Zeichensatzgrafik / 1 Blk Daten |
| **8 Rätsel** | 34 | 0 | 8 | 1 Block je Rätsel |
| ZS lower nrm. | 34 | 8 | 1 | |
| ZS lower jap. | 34 | 9 | 1 | |
| ZS Stadt jap. | 34 | 10 | 3 | große Buchstaben |
| Wechselsprites | 34 | 13 | 10 | |
| Zeichensatz | 35 | 6 | 10 | |

**Drei Zahlen, die sich schließen:**

- **640 Blöcke Karte** × 256 Byte = 163.840 Byte — genau die Größe von
  `Spiel/public/daten/weltkarte.bin` (160 KB). ✅
- **600 Blöcke** = 20 Städte × 30 Blöcke. Mit zwei Stadtdiskettenseiten sind das
  **40 Städte**. ✅
- **2 Blöcke Daten je Stadt** = 512 Byte — der Kopf aus dem Abschnitt oben. ✅

**Berichtigung (Sitzung 20):** Die Zeile „ZS Stadt jap." gehört zum Zettel der
**Stadtdiskette** und meint dort wirklich einen Zeichensatz. Auf der
**Kartendiskette** tragen dieselben Sektoren 34/10–12 etwas ganz anderes: die
drei Blöcke, die `EBLCKCHK` am Spielende in die Weltkarte einwechselt. Die
Schlußkarte ist also **keine eigene Karte**, sondern ein Austausch von drei
Blöcken der Weltkarte → [Originalanalyse.md](Originalanalyse.md), Abschnitt 5b.

Nachgeprüft an den Disketten: Zählt man je Block, wie viele verschiedene Werte
nach `AND 63` vorkommen, trennen sich Karten- und Zeichensatzdaten sauber —
Karten nutzen wenige Kacheln, Zeichensätze sind Bitmuster.

| Diskette | 34/8 | 34/9 | 34/10 | 34/11 | 34/12 | 31/1 | 35/6 |
|---|---|---|---|---|---|---|---|
| `NIPPON1B` (Karte) | 25 | 39 | **4** | **6** | **8** | 4 | 19 |
| `NIPPON2A` (Stadt) | 25 | 39 | **34** | **29** | **27** | 1 | 20 |

Die Zeichensätze auf 34/8 und 34/9 sind auf beiden Disketten byte-identisch.

### Wie die Weltkarte auf der Diskette liegt ✅

**Damit ist Frage B23 beantwortet** (Sitzung 20).

Die **640 Kartenblöcke** liegen ab **Spur 1, Sektor 0** der Kartendiskette
fortlaufend hintereinander, bis Spur 33, Sektor 7. Jeder Block trägt ein
quadratisches Feld von **16 × 16 Kacheln**; **20 Blöcke stehen nebeneinander,
32 untereinander**:

```
Blockindex   = laufender Sektorindex ab Spur 1, Sektor 0   (0 … 639)
Blockspalte  = Blockindex mod 20          Blockzeile = Blockindex div 20
Feldbereich  = Spalten Blockspalte×16 … +15, Zeilen Blockzeile×16 … +15
```

20 × 16 = 320 Spalten, 32 × 16 = 512 Zeilen. ✅

**Nachgeprüft:** Alle 640 Blöcke der Diskette stimmen nach dieser Regel
**byte-identisch** mit den Dateien `Referenzen/C64/Maps/1..4` des
Karteneditors überein — 640 von 640, ohne eine einzige Abweichung. Die
Editordateien sind also dieselbe Karte, nur zeilenweise umsortiert. Seit
Sitzung 20 liest `export.py` die Karte direkt von der Spieldiskette, weil das
die Quelle ist, die zählt ([E-002](Entscheidungen.md)); das Ergebnis ist
unverändert.

> ⚠️ Dieser Abgleich war bis Sitzung 20 zweimal gescheitert, und beide Male
> aus demselben banalen Grund: Zwei der vier Editordateien tragen die
> C64-Ladeadresse von zwei Bytes am Anfang. Acht Bytes Versatz, und keine
> einzige Kachel paßt mehr.

### Die Spielerposition zählt in halben Feldern ✅

`PLRPOSX` und `PLRPOSY` sind 16-Bit-Werte, aber sie zählen **nicht in
Kacheln**: Sie laufen von 0 bis 639 beziehungsweise 0 bis 1023, also in
**halben Feldern**. Darum ergeben die Zeitberge und die Stadtpositionen
Zahlen wie 1014, die auf einer 320 × 512 großen Karte zunächst unmöglich
wirken.

`GETMAP` zieht erst den Bildversatz ab (`ATTACKSPA` 18, `ATTACKZEI` 6) und
teilt dann durch 32 — das ergibt genau die Blocknummer, denn ein Block ist
16 Kacheln, also 32 halbe Felder breit:

```asm
GETMAPA         LSR PLRPOSX+1      ; fünfmal: Division durch 32
                ROR PLRPOSX
```

Der Startcharakter steht auf `PLRPOSX` 243, `PLRPOSY` 271 — das ist Feld
**121/135**, in Akuji.

**Abgerundet wird, und eine halbe Stellung ist ein Sonderfall.** `RAMPOS`
schiebt die Position mit `LSR` auf die Kachel, rundet also ab. Steht die
Figur auf einer **ungeraden** Halbstelle, also auf der Grenze zweier
Kacheln, meldet `RIGHTPOS` das mit gesetztem Carry, und `SEARCHEXE`
überspringt die Kachelprüfung ganz — dort gilt dann überhaupt keine
Kachel, nur noch die Ortstabellen.

### `GPOSRAM` nennt nicht das Tor, sondern das Feld davor ✅

**Gefunden in Sitzung 23**, weil die Teleporterseiten der Homepage ins
Leere zeigten.

Die dreizehn Einträge in `GPOSRAM` (aus `Editor1b/citypos`, Gruppe `GP`)
sind die **magischen Felder**, auf denen die Versetzung auslöst — nicht
die Kacheln „Zeittor l/r", die man sieht. Das Zeittor steht genau eine
Kachel darüber.

`MAGFIELD` in `NIPPON.asm` rechnet das beim Rückweg aus der Stadt
ausdrücklich nach:

```asm
MAGFIELDA       LDA GPOSRAM,X
                STA PLRPOSX,Y      ; die Torstelle als Spielerposition
                ...
                LDA PLRPOSY
                SBC #1             ; eine halbe Zeile hoch
                STA PLRPOSY
```

Ohne das `SBC #1` stünde der Heimkehrer sofort wieder auf dem magischen
Feld und würde erneut versetzt. Mit ihm steht er auf dem Tor selbst.

| | |
|---|---|
| `GPOSRAM`-Zeile geteilt durch 2 | das **magische Feld** — Gelände: Baum, Wald, Winterland |
| eine Kachel höher | 13 × die Kachel „Zeittor l" |

Bei den Städten (`CPOSRAM`) gibt es diesen Versatz **nicht**: `MAPLOADC`
übernimmt die vier Bytes unverändert, und alle vierzig Einträge treffen
ihr Ortszeichen. Ein Tor betritt man also von dem Feld **unter** ihm,
eine Stadt von ihrem eigenen.

### Die halben Schritte gehören in die Darstellung ✅

Rundet man eine Ortsangabe auf die Kachel, geht die Hälfte der
Auflösung verloren — und mit ihr die Auskunft, wo genau der Spieler
steht. Die Marken der Homepage rechnen deshalb **nicht** auf Kacheln um,
sondern setzen sich auf die Stelle selbst:

> Lage in Feldern = Halbstelle ÷ 2 + ½

Die Figur ist ein Feld groß; ihre linke obere Ecke liegt bei
`halb / 2`, ihre Mitte einen halben Schritt weiter. Daraus folgt von
selbst das Richtige:

| | |
|---|---|
| **zweikacheliges** Zeichen — Stadt, Burg, Schloß, Zeittor, Fuji | steht auf **ungerader** Halbspalte; die Marke landet auf der Grenze der beiden Kacheln, also in der Mitte des Bauwerks |
| **einkacheliges** — Dorf, Schrein, Einsiedler | steht gerade; die Marke landet in der Kachelmitte |
| **Kokoro-Hi** | steht als einziges Stadtzeichen auf einer **ungeraden Halbzeile**; seine Marke sitzt sichtbar auf der Kachelgrenze, denn genau dort steht die Figur |

Die ganze Kachel wird daneben weiter geführt, abgerundet wie `RAMPOS`
es tut: Sie benennt die Stelle (`?feld=124,156`) und steht im Text der
Seiten. Siehe `stelle` in `Homepage/werkzeuge/marker.py`.

⚠️ Ein **Bild**ausschnitt kann das nicht: Er rastert auf ganze Kacheln.
Die kleinen Stadtkarten (`umgebung.py`) zentrieren darum auf das
Stadtzeichen, nicht auf die Figur — bei Kokoro-Hi also eine Zeile tiefer
als die Marke.

### Die Figur geht in halben Feldern ✅

**Sitzung 33, auf den Hinweis des Autors hin nachgeprüft.** Die halben
Felder sind nicht bloß eine Zähleinheit der Datentabellen: **Die Figur
bewegt sich wirklich in halben Kacheln** und steht die Hälfte der Zeit
genau zwischen zwei Feldern.

Fünf Stellen belegen es, und sie stützen einander:

**1. Ein Schritt zählt den Kartenzeiger um eins weiter.** `SETMAPCTR`
macht je Schritt genau ein `INC MAPCX128` oder `DEC MAPCX128`, und
`MAPCX128` läuft über `AND #127` von 0 bis 127 — das sind 128 Stellen
für die 64 Kacheln einer Stadtkarte.

**2. Der Kachelzugriff halbiert.** `RAMPOS` beginnt mit `LDA B / LSR`
und `LDA A / LSR`, bevor es die `MAPRAM`-Adresse rechnet. Die Koordinate
muß also doppelt so fein sein wie das Kachelraster.

**3. Das Scrollen läuft über acht Takte.** `MAPMOVED` setzt
`SCROLLFL = 7`, und jeder Interrupt zählt einen Punkt weiter
(`SCRBITZ`). Acht Punkte sind eine halbe Kachel von sechzehn.

**4. Es gibt eine eigene Routine für die Frage „stehst du gerade?"**

```asm
RIGHTPOS        LDA MAPCX128
                CLC
                ADC ATTACKSPA
                LSR              ; halbieren, Rest ins Carry
                PHP              ; und merken
                ASL
                TAY
                LDA MAPCY128
                CLC
                ADC ATTACKZEI
                LSR
                PHP
                ASL
                PLP
                BCS RIGHTPOSX    ; Zeile ungerade -> nein
                PLP
                RTS              ; Carry sagt, ob die Spalte gerade ist
```

Wer das braucht, kann sich nicht darauf verlassen: **`ICON14`** (Schatz
heben), **`SEARCHEXE`** und **`CSEARCH`** (suchen), **`SPELL5`**
(Mauern durchschreiten), **`LEAVESHIP`** (Schiff verlassen). Steht die
Figur auf einer halben Stelle, antwortet `ICON14` mit „HIER IST
NICHTS" — die Kachel unter ihr ist dann keine.

**5. Der Startcharakter steht selbst halb.** 243 und 271 sind **beide
ungerade**: Das Spiel beginnt diagonal zwischen vier Feldern.

#### Zweikachelige Orte liegen auf ungeraden Stellen

Das Paritätsmuster der Ortstabellen ist makellos und erklärt, wozu das
feine Raster da ist. Nachgezählt über alle Tabellen, und für jeden Ort
die Kachel links und rechts der Halbstelle nachgesehen:

| Tabelle | Stück | ungerade X | Kacheln an der Stelle |
|---|---|---|---|
| `GPOSRAM` (Zeittore) | 13 | **13** | beidseits dieselbe — ein Tor ist unsichtbar, bis es aufgeht |
| `DPOSRAM` (Zeitberge) | 6 | **6** | durchweg 49 „Fuji l" \| 50 „Fuji r" |
| `CPOSRAM` (Orte) | 41 | 19 | die 19 sind Stadt (57 \| 58), Burg (47 \| 48) und Schloß (51 \| 52) |
| `ARTPOS` (Artefakte) | 7 | 0 | einzelne Kacheln |
| `SPELLPOS` (Sprüche) | 10 | 0 | einzelne Kacheln |
| `CBUDDAT` (Statuen) | 24 | 0 | Kachel 20, einzeln |
| Personen | 565 | 0 | einzeln |

**Jeder zweikachelige Ort sitzt auf einer ungeraden Halbspalte, jeder
einkachelige auf einer geraden.** Wer eine Stadt betritt, steht also
genau in ihrer Mitte — zwischen den beiden Türmen. Akuji, der Startort,
ist das Musterbeispiel: Halbspalte 249, links Kachel 57 „Stadt l",
rechts 58 „Stadt r".

Daß der Autor sich daran erinnert, ist also kein Zufall: Es ist die
Grundstellung des Spiels.

**Unsere Neuimplementierung folgt dem seit [E-042](Entscheidungen.md).**
`held.halbSpalte` und `held.halbZeile` zählen in halben Feldern, der
Export halbiert die Ortstabellen nicht mehr, `Spiel/src/halbfeld.ts`
hält die Umrechnung samt `stehtGerade()` als Entsprechung zu `RIGHTPOS`,
und die Figur prüft bei jedem Schritt beide Halbfelder vor sich
(`PLPOSCMP` fragt `PLRRAM1` **und** `PLRRAM2`). Die Einheitentabelle —
was in halben, was in ganzen Kacheln zählt — steht bei E-042.

⚠️ Bis Sitzung 135 war das anders: `held.spalte` und `held.zeile`
zählten in ganzen Kacheln, und der Export halbierte alle Ortstabellen
mit `>> 1`. Die ungeraden Stellen lagen dadurch eine halbe Kachel weiter
links als im Original. Spielstände aus jener Zeit tragen Fassung 1 und
werden beim Laden verdoppelt.

### Was die Sektorzettel bedeuteten ✅

**Damit ist Frage B22 beantwortet.** Die Beschriftungen, die ich in Sitzung 19
aus den Scans nur raten konnte, lassen sich jetzt zuordnen — und meine Lesungen
waren teils falsch:

| Zettel | Gelesen als | Ist | Spur/Sektor |
|---|---|---|---|
| `SPELLS` | SPELLS ✅ | Spelltexte | 33/8 |
| `MAP` | MAP ✅ | Map (Ende), die Schlußmap | 34/10 |
| `SPIR` | 🟡 unbekannt | **SPRI** = Wechselsprites | 34/13 |
| `RS` / `PS` | 🟡 unbekannt | **ZS** = Zeichensatz | 35/6 bzw. 34/8–10 |
| `JAP` | 🟡 unbekannt | **ZS lower jap.** | 34/9 |
| `RIDDLES` | RIDDLES ✅ | 8 Rätsel | 34/0 |
| `HÄNDLER` | HÄNDLER ✅ | 16 Händler | 31/2 |
| `20 STÄDTE` | 20 STÄDTE ✅ | 20 Städte | 1/0 |

Die Scans sind dafür zu grob gewesen; `SPRI` hatte ich als `SPIR` gelesen und
`ZS` als `RS` beziehungsweise `PS`.

### Feste Spur/Sektor-Angaben aus dem Quelltext ✅

Jede Routine nennt Spur und Sektor als Konstante. Die Angaben gelten **je
eingelegter Diskette** — dieselbe Spur trägt auf verschiedenen Seiten
Verschiedenes.

| Routine | Spur | Sektor | Sektoren | Ziel | Inhalt |
|---|---|---|---|---|---|
| `NCHARLOAD` | 18 | 17 | 1 | `CHDT` | **Startcharakter** („NEUES SPIEL") |
| `CHARLOAD` | 18 | 18 | 1 | `CHDT` | **Spielstand** („ALTES SPIEL") |
| `CHARSAVE` | 18 | 18 | 1 | `CHDT` | Spielstand schreiben |
| `EINLEIT` | 31 | 14 | 8 | `ZSRAM1` | Einleitungssequenz |
| `GAMEENDIN` | 34 | 8 | 1 | `ZSRAM2` | Spielende bei Fluch Bit 2 |
| `MAPLOADB` | 34 | 9 | 1 | `ZSRAM2` | Kartenwechsel bei Fluch Bit 2 |
| `CURSELOAD` | 34 | 9 + 10 | 1 + 3 | `ZSRAM2`, `NEXTVRAM` | Schriftfluch **an** |
| `CURSELOAD` | 34 | 8, dann 35/12 | 1 + 4 | `ZSRAM2`, `NEXTVRAM` | Schriftfluch **aus** |
| `WSPRLOAD` | 34 | 13 | 2 | `EDATRAM` | Sprites |
| `ZSLOAD` | 35 | 6 | 10 | `TEXTRAM` (`$9000`) | Zeichensatz, Farben, Animation |
| `DISKCHK` | 35 | 16 | — | — | Prüft, welche Diskette liegt |

`EBLCKCHK` verschiebt außerdem drei Blöcke: wer auf Spur 31/32/33 den Sektor
1/4/7 anfordert, bekommt statt dessen Spur 34, Sektor 10/11/12
(`ETRACK`/`ESECTOR`/`CHGSECTOR`).

### Der Spielstand ✅

**Damit ist Frage B15 beantwortet.**

Der Spielstand ist **ein einziger Sektor**: die 256 Bytes des Charakterblocks
`CHDT` (`$0500`), geschrieben nach **Spur 18, Sektor 18** der Hauptdiskette.
Daneben, auf **Sektor 17**, liegt der unveränderte Startcharakter — darum
bewirkt „ALTES SPIEL" beim allerersten Start dasselbe wie „NEUES SPIEL", wie es
das Handbuch beschreibt.

Auf dem Zettel der Hauptdiskette ist genau diese Stelle mit einem
**handgezeichneten Kasten über zwei Zellen** markiert: Spur 18, Sektoren 17 und
18. Zettel und Quelltext stimmen überein. ✅

Spur 18 ist die Verzeichnisspur der 1541. Die beiden Sektoren liegen hinter dem
Verzeichnis und sind im BAM als belegt geführt — deshalb stört sie kein
normaler Dateizugriff.

Die Feldaufteilung von `CHDT` steht vollständig in `SourceA/LABEL.asm`:

| Offset | Feld | Offset | Feld |
|---|---|---|---|
| `$00` | `MAPFLG` | `$2F` | `OWNSHIP` |
| `$01` | `CITYNR` | `$30` | `MOMABIL` (5 Werte, dann `MAXABIL`) |
| `$02` | `PLRPOSX` (2 Bytes) | `$40` | `GOLD` (2 Bytes) |
| `$04` | `PLRPOSY` (2 Bytes) | `$42` | `ARTEFAKTS` (2 Bytes) |
| `$06`–`$0A` | Minute, Stunde, Tag, Monat, Jahr | `$44` | `CURSES` |
| `$0C` | `SHAPE` | `$45` | `SPELLS` (2 Bytes) |
| `$0D`–`$10` | Waffe, Rüstung, Fertigkeit, Spruch | `$47` | `RIDDLES` (2 Bytes) |
| `$11`–`$14` | Treffer- und Erfahrungszähler | `$49` | `MOUNTAINS` |
| `$15`–`$1B` | Schlaf, Hunger, Verstecken, Krankheit, Widerstand | `$50` | `ARTEFCTR` (5 Bytes) |
| `$1C` | `AGE` | `$58` | `STATUEFLG` |
| `$1D` | `CURSETYP` | `$5A` | `PTIME` (5 Bytes) |
| `$1E` | `ENDFLG` | `$60` | `DOORSTAT` (10 Bytes) |
| `$1F` | `CHARMFLG` | `$70` | `WSKILLS` |
| `$20`/`$24` | `SHIPPOS`, `PLNEPOS` (je 4) | `$80` | `WAREN` |

Das deckt sich mit `Referenzen/C64/Editor1a/chardat.beginner`, aus dem der
Startcharakter in [Zustaende.md](Zustaende.md) rekonstruiert wurde.

---

## Noch unentschlüsselt

| Format | Datei | Frage |
|---|---|---|
| Vollbilder (`pic 0`–`pic 5`) | `Editor1b/*` | B11 |
| Musik und Klänge (das **Ergebnis** liegt als 16 MP3 in `Referenzen/Sounds/` vor, nur das C64-Format fehlt) | `SourceB/SOUND.asm` | B12 |
| Rätselformat | `Editor1a/riddle.seq_d` | B8 |
| `SPIX QUE` | `SourceB` | B13 |


## Die Nachtfarben stecken im oberen Nibble ✅

Jede Kachelfarbe trägt **zwei** Farben: eine für den Tag und eine für die
Nacht. `LIGHTCHK` in `PROCS.asm` prüft die Stunde — Nacht ist von 22 bis 4 —
und ruft bei jedem Wechsel `LIGHT1`:

```asm
LIGHT1    LDX #0
LIGHT1A   LDA ZS1FARBDT,X
          ASL ZS1FARBDT,X     ; das untere Nibble nach oben
          ASL ZS1FARBDT,X
          ASL ZS1FARBDT,X
          ASL ZS1FARBDT,X
          LSR                 ; das obere Nibble nach unten
          LSR
          LSR
          LSR
          ORA ZS1FARBDT,X
          STA ZS1FARBDT,X
          INX
          BNE LIGHT1A         ; alle 256 Zeichen
```

Das **vertauscht die beiden Nibbles** jedes der 256 Farbbytes. Derselbe Aufruf
schaltet also hin und zurück; `LIGHTFLG` merkt sich, welche Hälfte gerade
oben liegt.

Die Zahlen bestätigen es. In der Farbtabelle der Kartendiskette
(Spur 35 Sektor 6; `NIPPON1A (V2).D64` und `NIPPON1B.D64` tragen dieselbe):

| | die häufigsten Werte |
|---|---|
| unteres Nibble (Tag) | 5 (53×), 2 und 9 (je 32×), 14 und 15 (je 24×) |
| oberes Nibble (Nacht) | **6 (164×)**, 2 (32×), 8 (14×) |

Farbe 6 ist **dunkelblau**: Zwei Drittel aller Zeichen werden nachts
schlicht dunkelblau, während tagsüber Grün, Braun und Grau vorherrschen.
Auf der Stadtdiskette sind es sogar 190 von 256.

### Welche Seite ist welche?

Auf der Diskette steht die **Tagfarbe unten**. Das sichert `ZSDATCOPY` in
`NIPPON.asm`: Beim Zeichensatzwechsel dreht es über `LIGHTCEXE` — dasselbe
`LIGHT1` — die alte Tabelle erst auf Tag zurück und löscht `LIGHTFLG`, ehe
die frisch geladene einzieht. Steht die Sonne noch unten, färbt `LIGHTCHK`
sie beim nächsten Durchgang wieder ein.

### Was nachts leuchtet, behält seine Farbe

Der Vergleich Kachel für Kachel zeigt, daß hier niemand pauschal abgedunkelt
hat. Es bleiben genau die Dinge farbig, die von sich aus Licht geben oder
drinnen liegen:

| | bleibt wie am Tag |
|---|---|
| Gelände | alle neun Feuerkacheln, Burg, Schloß (die Fackeln), Pferd, Zeittor |
| Stadt | Lampe, Feuer, Gold, Opferschale, Magisches Feld, Buddhagesicht |
| Stadt, Böden | Steinfliesen, Kachelboden, die drei Teppiche, Boden grün |

Die Böden sind der hübscheste Beleg: Sie liegen in Häusern, und drinnen
ändert sich bei Nacht nichts. Draußen wird alles blau — Gras, Bäume, Berge,
auch der grüne Teil der Stadtmauern.

Eine Kachel geht den umgekehrten Weg: der **Schädel** im Gelände ist tagsüber
schwarz und wird nachts hellgrau. Er leuchtet erst im Dunkeln auf.

Sein Farbbyte ist `$F0` — Tag 0, Nacht 15 —, und er steht genau **einmal** auf
der Weltkarte, auf der Insel bei Feld 315/482, die erst nach dem Meditieren
erscheint. Wer sie bei Tag ansteuert, sieht dort nichts als schwarzes Wasser.
Die Nachschlagekarte der Homepage zeigt ohnehin, was am Ende dort steht, und
zeichnet darum **diese eine Kachel in ihrer Nachtfarbe** — sonst klaffte mitten
auf der Insel ein schwarzes Loch, das wie ein Fehler aussähe.

### Umgesetzt ✅

`zs_block()` in `export.py` liest beide Nibbles; `kachelbild_echt()` und
`animationsbild()` legen zwei Zeilen übereinander — oben der Tag, unten die
Nacht. `kacheln.png`, `stadtkacheln.png` und die beiden Streifen der
Einzelbilder sind deshalb 32 statt 16 Punkte hoch.

Im Spiel hält `AnimierterZeichensatz` beide Lagen und bemalt sie immer
zugleich; sie teilen sich einen Zustand, wie im Original, wo nachts allein
die Farbtabelle wechselt und der Zeichensatz weiterläuft. `flaeche(nacht)`
gibt die Lage heraus, die gerade gilt. Die Sprites — Figur, Personen,
Gegner — bleiben unberührt, denn `LIGHT1` faßt nur `ZS1FARBDT` an.

Nebenbei zeigt `SUNSET`, was der Sonnenaufgang sonst noch tut: Er füllt die
Magiepunkte auf (`MAXWIT` nach `MOMWIT`) — sofern kein Fluch (`CURSES` Bit 3)
das verhindert — und läßt die Artefakte nachzählen (`ARTEFSET`).
## Die vier besonderen Stellen einer Stadt zählen verschieden ✅

Der Stadtkopf führt vier Stellen, und sie stehen **nicht in derselben
Einheit**. Das fiel beim Eintragen auf die Stadtpläne der Webseite auf
und ließ sich für jede einzeln belegen.

| Feld | Einheit | Woran es sich zeigt |
|---|---|---|
| `CBUDDAT` (Opferstatue) | halbe Kacheln | `amPlatz` vergleicht `statue.spalte === spalte * 2` |
| `CMFPOS` (magisches Feld) | halbe Kacheln | `CSEARCHA` vergleicht es ohne `LSR` mit `PLRPOSX` — alle 18 Werte sind gerade, darum fällt es nicht auf |
| `CSHIPPOS` (Liegeplatz) | ganze Kacheln | alle fünf liegen dann auf Kachel 30 (`30Ship`) |
| `CTAVPOS` (Taverne) | halbe Kacheln | acht von neun liegen dann auf Kachel 34 (`34SpaceLeft`) |

**Sitzung 33: Für den Liegeplatz steht der Beleg jetzt auch im
Quelltext.** `MYSHPCITY` beginnt mit

```asm
MYSHPCITY       LDA PLRPOSX
                LSR
                CMP SHIPPOS
```

— die Halbkachelposition wird **erst halbiert**, dann verglichen. Damit
ist `CSHIPPOS` als einziges der vier Felder zweifelsfrei in ganzen
Kacheln, und zwar aus demselben Grund, aus dem die anderen drei es nicht
sind: Dort fehlt das `LSR`. `ICON17D` vergleicht `PLRPOSX` mit `CBUDDAT`
geradeheraus, `CSEARCHA` ebenso mit `CMFPOS`, und `SHOP13` rechnet
`MAPCX128 = CTAVPOS − ATTACKSPA`.

Die Zeile zur Taverne ist zusätzlich durch die Karte bewiesen. Das Verfahren ist bei solchen Fragen brauchbar
und sei hier festgehalten: **Man liest die Kachel nach, auf der die
Stelle landet.**

* Ein Liegeplatz muß auf Wasser liegen, und tatsächlich steht unter
  allen fünf Werten als ganze Kacheln gelesen die Kachel 30 — das ist
  `SCHIFFSKACHEL_STADT`, das Schiff ist dort bereits in die Karte
  gezeichnet. Als halbe Kacheln gelesen käme viermal etwas anderes
  heraus (2, 0, 3, 0, 61).
* Wo man nach einer Nacht in der Taverne aufwacht, muß ein Bett sein.
  Als halbe Kacheln gelesen liegen acht der neun Werte auf Kachel 34,
  `34SpaceLeft`. Als ganze Kacheln gelesen lägen vier davon mit 89,
  116, 83 und 82 sogar außerhalb der 64 × 64 Felder einer Stadt.

Die eine Ausnahme ist **Atatakami**: Dort steht unter `CTAVPOS` die
Kachel 3 statt 34. Ringsum liegen 12, 61, 3, 8 und 11 — kein Bett in
der Nähe. Ob das ein Fehler in den Originaldaten ist oder die Taverne
dort anders gebaut wurde, ist offen; für die Darstellung spielt es
keine Rolle, denn gezeigt wird die Stelle, die das Spiel ansteuert.

Zur Erinnerung: Die **Personen** einer Stadt zählen ebenfalls in
halben Kacheln. Eine Stadtkarte ist 64 × 64 Kacheln groß, als Bild
1024 × 1024 Punkte; eine halbe Kachel ist also 8 Punkte.

### Die Statuenmarken stehen alle auf einer Buddhakachel ✅

Beim Einbau der Opferstatuen in die Stadtpläne der Webseite geprüft:
Von den **24 Städten mit `CBUDDAT`** steht die Marke in **allen 24**
auf Kachel **20** (`20Buddha.png`, `KLBUDDHA` im Quelltext) —
gerechnet in halben Kacheln, wie
[oben](#die-vier-besonderen-stellen-einer-stadt-zählen-verschieden-)
festgehalten. Das bestätigt Einheit und Position unabhängig.

`STATUEEXE` schreibt `anzahl` mal dieselbe Kachel, waagerecht oder
senkrecht; über alle 24 Statuen hinweg werden zehn verschiedene
Kacheln gesetzt (0, 1, 2, 3, 5, 6, 7, 15, 25, 31). Was sie ersetzen,
ist bunt gemischt — darunter dreimal eine weitere Buddhakachel.
