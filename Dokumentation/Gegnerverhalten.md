# Gegnerverhalten und Begegnungen

Rekonstruiert aus `SourceA/NIPPON.asm` (`ENEMY`, `SETENEMY`, `GETETYP`, `SETEPOS`,
`SECHRCHK`, `MESETJOB`).
Ergänzt [Kampfsystem.md](Kampfsystem.md), das die Gegnerwerte enthält.

Stand: Sitzung 7, 2026-11-16

---

## 1. Wie Gegner entstehen ✅

Das Spiel führt **drei Gegnerplätze** (Sprites 1–3) plus einen Platz für Waffen
und Geschosse. Reihum wird je Durchlauf ein Platz geprüft; ist er frei, kann dort
ein Gegner erscheinen.

```
Kein Erscheinen, solange  ATTACKFLG  (ein Kampf läuft)
Kein Erscheinen, solange  CHARMFLG   (Saimuji wirkt)
```

Zwischen zwei Versuchen liegt eine zufällige Pause (`SMSTPCTR`, `SMBITCTR`).

### Die Begegnungswahrscheinlichkeit ✅

Auf der Weltkarte wird zunächst eine Gegnerart ausgewürfelt (`Zufall & 31`).
Ob sie wirklich erscheint, entscheidet eine Schwellentabelle, indiziert mit
`Art & 15` — die Arten 0–15 und 16–31 teilen sich also ihre Häufigkeit:

```
Erscheinen, wenn   (Schwelle − LEVEL) < Zufallszahl
Schwelle 0         →  erscheint immer
```

| Arten | Gegner | Schwelle | Chance (Stufe 0) |
|---|---|---|---|
| 0 / 16 | Fledermaus / Vampir | 0 | **immer** |
| 1 / 17 | Spinne / Weiße Spinne | 0 | **immer** |
| 14 / 30 | Priester / Mönch | 0 | **immer** |
| 15 / 31 | Händler / Bauer | 0 | **immer** |
| 4 / 20 | Kopf | 100 | 61 % |
| 5 / 21 | Uba / Shikome | 100 | 61 % |
| 13 / 29 | Ninja / Mörder | 100 | 61 % |
| 12 / 28 | Bushi / Pilger | 128 | 50 % |
| 3 / 19 | Viper / Schlange | 160 | 37 % |
| 2 / 18 | Oger / Riese | 200 | 22 % |
| 6 / 22 | Behemoth | 220 | 14 % |
| 7 / 23 | Magman / Fliegende Augen | 230 | 10 % |
| 8 / 24 | Tengu / Harpie | 240 | 6 % |
| 9 / 25 | Wani / Seeschlange | 245 | 4 % |
| 10 / 26 | Schatten / Schwarze Wolke | 245 | 4 % |
| 11 / 27 | **Drache / Tatsu** | 250 | **2 %** |

Harmlose Wesen — Fledermäuse, Spinnen, Mönche, Bauern, Händler — erscheinen
immer. Die gefährlichen sind selten, der Drache am seltensten.

**Die Charakterstufe senkt die Schwelle.** Mit jeder Stufe steigt also die
Begegnungsrate, und zwar am deutlichsten bei den seltenen Gegnern: Tatsu
erscheint auf Stufe 0 mit 2 %, auf Stufe 9 mit 6 % — dreimal so oft.

Das ist die mechanische Entsprechung zur Aussage des Handbuchs, ein höherer Stand
mache das Spiel schwieriger. Aufstieg bringt hier keine Erleichterung, sondern
eine gefährlichere Welt.

### Nachtgegner ✅

Ist in `ECOL` der Gegnerart **Bit 6** gesetzt, erscheint sie **nur bei
Dunkelheit** (22:00 bis 04:00). Bei Tag wird der Versuch verworfen.

Seit Sitzung 19 sind die Daten aus der richtigen Quelle gelesen (Kartendiskette
Spur 34/13 statt Spiel-Binary, siehe [Kampfsystem.md](Kampfsystem.md)). Genau
**fünf** Arten tragen das Nachtbit:

| Nr. | Gegner |
|---|---|
| 10 | Schatten |
| 13 | Ninja |
| 16 | Vampir |
| 23 | Fliegende Augen |
| 29 | Mörder |

Alle fünf sind zugleich **immer feindselig** (`ECOL` Bit 5). Nachts gibt es
also nicht nur mehr Gegner, sondern eine Gruppe, die ohne Ausnahme angreift.

### Immer feindselige Arten ✅

Ohne Bit 5 entscheidet der Zufall mit 1 : 4, ob ein erschienener Gegner
angreift. Mit gesetztem Bit greift er **immer** an. Das betrifft zehn Arten:
Kopf (4), Behemoth (6 und 22), Magman (7), Wani (9) und die fünf Nachtarten.

### An Gelände gebundene Arten ✅

`EMART` Bit 6 bindet eine Art an **eine einzige Kachel** (Bits 0–5):

| Gegner | Kachel | Gelände |
|---|---|---|
| Uba (5) | 4 | Winterland |
| Magman (7) | 18 | Feuer |
| Wani (9), Weiße Spinne (17), Seeschlange (25) | 0 | Wasser |
| Shikome (21) | 35 | Wald |

Sechs Arten also, die man nur dort trifft, wo sie hingehören — und die
umgekehrt ein Gelände gefährlich machen. Die Angaben decken sich mit dem
Autorenzettel (`Eisland`, `Lava`, `Wasser`, `Wald`). ✅

### Gegner in Städten ✅

> ⚠️ **„Gegner" ist hier das falsche Wort.** In der Stadt wird **nicht
> gekämpft** — siehe den Abschnitt
> [In der Stadt wird nicht gekämpft](#in-der-stadt-wird-nicht-gekämpft-).
> Es erscheinen Gestalten, und sie tragen Kampfwerte, aber keine von
> ihnen greift je an.

In Städten entscheidet ein Stadtkennwert (`FIXENEMY`, Bits 5–6) über die
Auswahl:

| Kennwert | Erlaubte Arten |
|---|---|
| 0 | nur Arten mit gesetztem Bit 3 (8–15, 24–31) — die **Menschengestalten** |
| 32 | nur Arten mit gelöschtem Bit 3 (0–7, 16–23) — die **Ungeheuer** |
| 64 | alle Arten |
| 96 | keine — die Stadt bleibt friedlich |

**Bit 3 trennt Menschen von Ungeheuern.** Das ist seit Sitzung 19 belegt: Die
Plätze 0–7 und 16–23 tragen durchweg Tier- und Ungeheuernamen, die Plätze
8–15 und 24–31 durchweg Menschengestalten. Jede Stadt wählt damit, ob man dort
auf Leute, auf Ungeziefer oder auf beides trifft.

Harmlos ist das nicht: Von den sechzehn Menschengestalten sind nur acht ohne
Kampfwerte. Ninja, Mörder, Bushi und Bauern führen Waffen
([Kampfsystem.md](Kampfsystem.md), Abschnitt 8a).

Jede Stadt bestimmt damit selbst, womit man dort rechnen muss.

**Die Stadtdisketten tragen eine eigene Gegnertabelle.** Sie liegt auf Spur 34,
Sektor 13 und ist auf beiden Stadtseiten gleich. Acht Plätze sind dort auf Null
gesetzt und mit friedlichen Stadtbewohnern besetzt; die übrigen 24 behalten die
vollen Kampfwerte der Landschaft. Einzelheiten in
[Kampfsystem.md](Kampfsystem.md), Abschnitt 8a. ✅

---

### In der Stadt wird nicht gekämpft ✅

**Nachgeprüft in Sitzung 24**, auf den Einwand des Autors hin. Der
frühere Befund A44 war in der Sache halb richtig — es erscheinen
Gestalten — und in der Benennung falsch: Es sind **keine Gegner**. Das
Original sperrt den Kampf in der Stadt an **drei** Stellen, jede für
sich ausreichend.

#### 1. Das Angriffsbit wird drinnen nie gesetzt

`SETENEMYD` prüft als erstes `MAPFLG` und überspringt den ganzen
Angriffsteil:

```asm
SETENEMYD       LDA MAPFLG
                BNE SETENEMYF   ; Stadt: Bit 6 gar nicht erst setzen
                LDA MOMCOL      ;ANGRIFF
                AND #%00100000
                BNE SETENEMYE
                LDA RANDOM
                AND #3
                BNE SETENEMYF
SETENEMYE       LDA MOMTYP
                ORA #64
                STA MOMTYP
```

Draußen bekommt Bit 6 (`#64`), wer eine immer feindselige Art ist
(`MOMCOL` Bit 5) oder jeden vierten Wurf trifft. Drinnen: niemand.

Und ohne Bit 6 kommt es nie zum Hieb. `MESETJOBC` ist die einzige
Stelle, die `SETATTACK` ruft, und sie prüft genau dieses Bit:

```asm
MESETJOBC       BIT MOMTYP
                BVC MESETJOBD   ; Bit 6 fehlt -> kein Angriff
                BIT HIDEFLG
                BMI MESETJOBD
                LDA JOBDIRCTR
                CMP #3
                BCC MESETJOBD
                JSR SETATTACK
```

`BIT` legt Bit 6 des Operanden ins Overflow-Flag; `BVC` springt daran
vorbei. Dasselbe Bit entscheidet zwanzig Zeilen höher auch, ob eine
Gestalt zielgerichtet auf den Spieler zugeht (`RANDOM AND 3`) oder
frei umherläuft (`RANDOMIZE` über alle Jobs).

#### 2. Eine Berührung macht drinnen keinen Schaden

`KOLLISION` verzweigt ebenfalls nach `MAPFLG`:

```asm
KOLLISION       LDA SPRKOLFLG
                BEQ KOLLIS1X
                LDA SPRKOLVAR
                STA A
                LDX MAPFLG
                BNE KOLLIS2
```

| | |
|---|---|
| draußen → `KOLLIS1` | ruft `KOLL1EXE`, und das ruft **`GETHIT`** — der Gegner trifft |
| drinnen → `KOLLIS2` | setzt nur **Bit 5** in `SMTYP`, oder löscht es wieder |

Und Bit 5 heißt „bewegt sich nicht". `MOVENEMY` fragt es als erstes ab:

```asm
MOVENEMYA       LDX IA
                LDA SMTYP,X
                BMI MOVENEMYB      ; Platz leer
                AND #%00100000
                BNE MOVENEMYB      ; Bit 5: stehen bleiben
```

**Das ist das Verhalten, das man im Spiel sieht:** Läuft man in der
Stadt gegen eine Figur, bleibt sie stehen, solange man sie berührt. Es
passiert sonst nichts. `KOLLIS2` läuft dabei über die Sprites 7 bis 1,
die festen Personen also eingeschlossen.

Ein Sprite ist 16 Punkte breit und ein Feld ebenso. Zwei Figuren auf
benachbarten **ganzen** Feldern stoßen darum nur aneinander; der VIC
meldet erst dann eine Kollision, wenn der Spieler mit einem **halben
Schritt** ins Nachbarfeld hineinragt.

#### 3. Das Hiebsymbol ist drinnen gesperrt

Auch von sich aus kann der Spieler keinen Kampf anfangen. `ICONCHK`
schaltet Symbol 0 — den Hieb — in der Stadt ab:

```asm
ICONCHK         LDX #0
                JSR ICONOFF     ; abschalten
                LDA MAPFLG
                BNE ICONCHKA    ; Stadt: abgeschaltet lassen
                JSR ICONON      ; draußen: wieder an
```

`ICONJMP` prüft vor dem Sprung `LDA ICONDAT,Y / BPL ICONJMPA` und gibt
bei gesetztem Bit 7 nur die Meldung aus. Die Zuordnung steht in
`ICNJMPDAT DAT ICON1,ICON2,…`: Index 0 ist `ICON1`, und das ist die
Routine, die mit `SMTYP,X ORA #64` die Sprites 1 bis 3 angriffsfähig
macht und `ATTACKFLG` setzt.

#### Viertens: auch Magie kippt es nicht

*Mukeru* (`SPELL6`, „Turn") ist die einzige weitere Stelle, die Bit 6
setzen könnte. Sie prüft es ebenfalls:

```asm
SPELL6          LDA ATTACKFLG  ;TURN
                ORA MAPFLG
                BNE SPELL5C    ; Stadt: Spruch wirkt gar nicht
```

Es gibt damit keinen Weg, in einer Stadt einen Kampf zu erzeugen.

#### Was dann in der Stadt erscheint

Gestalten, die umherlaufen und mit denen man spricht. `SETCENEMY`
würfelt sie aus denselben 32 Arten, und sie bekommen über `SETENEMYF`
die vollen Kampfwerte der Stadtdiskette — nur greift keine an. In den
vierzig Städten: 31 würfeln, 6 haben eine feste Art, **3 bringen gar
keine** (`CFIXTYP` Bits 5/6 = 96 → `SETCENC SEC RTS`).

---

## 2. Wo Gegner stehen dürfen ✅

Vor dem Platzieren prüft `SECHRCHK` das Zielfeld:

| Prüfung | Wirkung |
|---|---|
| Kachel ≥ 62 (VOID, BLANK) | nie |
| `MOMMART` Bit 6 gesetzt | Gegner ist **an eine einzige Geländeart gebunden** (`MOMMART & 63`) |
| Feuer (Kacheln 18–25) | nie |
| **Bit 6 des Kartenbytes** | unpassierbares Gelände |
| `MOMCOL` Bit 7 gesetzt | **fliegend** — Gelände ist gleichgültig |

Deshalb bleiben Seeschlangen im Wasser und Harpien kommen überallhin.

### Dasselbe Bit bindet die festen Personen an ihr Revier ✅

`SECHRCHK` ist nicht nur für Gegner da. In der Stadt läuft jede feste Person
durch dieselbe Prüfung, und ihr `MOMMART` kommt aus `FIXPMART` (CDATRAM+$60):

| Bit | Bedeutung |
|---|---|
| 7 | beweglich — ohne dieses Bit erzwingt `MESJOBA` Job 4 (stehen) |
| 6 | an eine einzige **Stadt**kachelart gebunden |
| 0–5 | welche Kachelart das ist |

```asm
SECHRCHKB       LDA IC
                BIT MOMMART
                BVS SECHRCHKC   ; Bit 6: an ein Zeichen gebunden
...
SECHRCHKC       AND #63   ;AUF ZEICHEN
                STA IC
                LDA MOMMART
                AND #63
                CMP IC          ; nur auf diese Kachelart
                RTS
```

Der Rückgabewert ist das **Z-Flag**: Beide Aufrufer prüfen mit `BEQ`
beziehungsweise `BNE`, gleich heißt also begehbar.

Daß `kachel` wirklich das Revier meint, belegen die Daten: **179 der 199
beweglichen Personen stehen zu Spielbeginn genau auf ihrer gebundenen
Kachelart.** Von den 173, die woanders stehen, sind 153 ohnehin unbeweglich.
Die wenigen beweglichen Ausnahmen sind meist an Kachel 61 oder 63 gebunden —
und 63 ist nach der ersten Zeile von `SECHRCHKA` (`CMP #62 / BCS SECHRCHKE`)
nie begehbar, die Person steht also fest.

Ohne diese Prüfung lief der Wirt aus seiner Schenke: In Akuji kam eine Person
nach 2000 Zügen **104 Felder** von ihrer Stelle weg, quer durch die Stadt.

### Niemand erscheint mitten im Bild ✅

`SETEPOS` würfelt zuerst **eine der vier Kanten** und setzt die Gestalt
dorthin — sie läuft herein, statt aus dem Nichts neben dem Spieler
aufzutauchen:

```asm
SETEPOS         JSR SPRORIGIN
                LDA RANDOM
                AND #3           ; eine der vier Kanten
                STA MOMJOB       ; und zugleich die Laufrichtung
                ASL
                TAY
                LDA SEPOSDAT,Y   ; DAT SETEPOS1,SETEPOS2,SETEPOS3,SETEPOS4
```

| Einsprung | Was er festlegt | Die Stelle längs der Kante |
|---|---|---|
| `SETEPOS1` | `SPRZEILE` = 10, untere Kante | `RANDOMIZE` mit X=21, Y=31 → Spalte 0–20 |
| `SETEPOS2` | `SPRZEILE` = 0, obere Kante | dieselbe Zeile Code |
| `SETEPOS3` | `SPRSPALTE` = 21, rechte Kante | `RANDOMIZE` mit X=10, Y=15 → Zeile 0–9 |
| `SETEPOS4` | `SPRSPALTE` = 0, linke Kante | dieselbe Zeile Code |

`SETEPOS1` und `SETEPOS2` teilen sich den Rumpf über den alten Trick
`DAT $2C` — das ist `BIT abs`, das den folgenden Zweibyter als Operand
verschluckt und damit das zweite `LDA` überspringt. Dasselbe bei 3 und 4.

`RANDOMIZE` nimmt in `Y` eine Maske und in `X` eine Grenze: `A = RANDOM AND Y`,
und liegt das Ergebnis über der Grenze, wird es halbiert. Heraus kommt ein
Wert unterhalb der Grenze, mit einer Häufung in der Mitte.

Daß die Gestalt zugleich ihren Job erbt (`STA MOMJOB`), ist kein Zufall:
Job 0–3 sind die vier Laufrichtungen, und die Kante bestimmt, in welche sie
hereinkommt.

---

## 3. Gelöst: die oberen Bits der Kartenbytes ✅

Die seit Sitzung 1 offene Frage B16 lässt sich jetzt beantworten. `SECHRCHK`
prüft `AND #64`, und die Auszählung aller 163.840 Kartenfelder bestätigt die
Bedeutung eindeutig:

| Kachel | Anzahl | Bit 6 | Bit 7 |
|---|---|---|---|
| Wasser | 90.237 | **99 %** | 0 % |
| Berge | 14.505 | **99 %** | **99 %** |
| Winterberge | 1.556 | **99 %** | **100 %** |
| Fuji (4 Teile) | 24 | **100 %** | 0 % |
| Wasserkanten | 4.355 | **100 %** | 0 % |
| Wald (alle Teile) | 5.824 | 0–5 % | **100 %** |
| Land, Hügel, Sumpf, Palme | 27.000 | 0 % | 0 % |
| Feuer, Pässe, Brücken, Städte | 10.000 | 0 % | 0 % |

```
Bit 6 = unpassierbar        (Wasser, Berge, Fuji)
Bit 7 = verdeckendes Gelände (Berge, Winterberge, Wald)
```

Bit 7 markiert genau die **hohen** Geländearten. Sie verbergen, was hinter ihnen
liegt: `SPRSHADE` setzt für solche Felder die Sprite-Priorität so, dass Figuren
dahinter verschwinden.

**Und damit erklärt sich die Infravision** (Symbol 13): `SPRSHADE` prüft als
Allererstes `INFRAFLG` und setzt bei gesetztem Flag die Priorität komplett auf
null. Mit Infravision sind **alle Gegner sichtbar, auch hinter Wald und
Bergen**. Für 4.000 Gold beim Sensei bekommt man also nicht Nachtsicht, sondern
Durchsicht.

Hübsches Detail am Rande: Burgen tragen Bit 6 nur in der oberen Hälfte. Die
untere Hälfte ist betretbar — das ist der Eingang.

---

## 4. Wie Gegner sich verhalten ✅

Jeder Gegner hat einen **Auftrag** (`SMJOBPTR`) und einen Schrittzähler.

```
Schrittzähler = (Zufall & 15) + 1
```

Läuft er ab, wird ein neuer Auftrag gewählt. Ein Gegner überlegt also alle 1 bis
16 Schritte neu.

### Friedlich oder feindselig ✅

Entscheidend ist **Bit 6 der Gegnerart** (`SMTYP`):

| Bit 6 | Verhalten |
|---|---|
| nicht gesetzt | wandert ziellos umher, Richtung per Zufall aus 5 Aufträgen |
| gesetzt | sucht den Spieler und greift an |

Wie ein Gegner feindselig wird:

- **Beim Erscheinen auf der Weltkarte:** Arten mit `ECOL` Bit 5 sind *immer*
  feindselig, alle übrigen mit **25 % Wahrscheinlichkeit**.
- **In Städten** wird das Bit **nie** gesetzt — `SETENEMYD` springt bei
  gesetztem `MAPFLG` daran vorbei.
- **Durch den Spieler:** Das Symbol „Angreifen" setzt das Bit bei allen Gegnern
  auf dem Bildschirm — man macht sich selbst Feinde. In der Stadt ist das
  Symbol abgeschaltet (`ICONCHK`).
- **Durch Magie:** *Mukeru* kippt das Bit bei allen Gegnern. Feindselige werden
  friedlich — und Friedliche feindselig. Auch dieser Weg ist drinnen
  versperrt: `SPELL6 LDA ATTACKFLG / ORA MAPFLG / BNE SPELL5C` — in der
  Stadt wirkt der Spruch gar nicht.

Es gibt damit **keinen** Weg, in einer Stadt einen Kampf zu erzeugen.

Ein Gegner, dessen `MOMMART` Bit 7 nicht gesetzt ist, bewegt sich überhaupt
nicht. Das sind die ortsfesten Figuren.

### Der Angriff ✅

Ein feindseliger Gegner greift an, wenn er den Spieler nach höchstens vier
Richtungsversuchen erreicht. Dann wechselt er auf den Angriffsauftrag.

**Verstecken schützt davor vollständig:** Ist `HIDEFLG` gesetzt (Symbol 19),
überspringt der Code die Angriffsprüfung. Ein versteckter Spieler wird nicht
angegriffen, egal wie feindselig die Umgebung ist.

### Darstellung

Die Sprite-Form berechnet sich aus Art und Richtung:

```
Form = 64 + (Art & 15) × 8 + (Richtung & 3) × 2
```

16 Gestalten, je vier Richtungen, je zwei Animationsbilder.

---

## 4b. Die Laufzeitstruktur jedes bewegten Sprites ✅

**Gefunden in Sitzung 20** auf dem Zettel
`Technische Doku/Speicherbelegung der Sprite-Bewegungsroutine.TIF` und am
Quelltext geprüft. Diese Struktur führt **jede bewegte Gestalt** — Gegner,
Stadtbewohner und Geschosse gleichermaßen.

`SMDAT` liegt bei `$0480` und ist **spaltenweise** abgelegt: 16 Felder zu je
**8 Bytes**, also acht gleichzeitig bewegte Sprites. Die Beschriftung des
Zettels und die Namen in `LABEL.asm` decken sich bis auf die zweite Hälfte:

| Versatz | `LABEL.asm` | Zettel | Inhalt |
|---|---|---|---|
| `$00` | `SMJOBPTR` | Jobptr | Bits 0–2 der laufende Job, Bit 7 Job fertig |
| `$08` | `SMTYP` | Typ | 0–4 Typ, 5 Kontakt, **6 Angriff**, 7 Typ-Umschalter |
| `$10` | `SMXPOS` | Xpos | |
| `$18` | `SMYPOS` | Ypos | |
| `$20` | `SMART` | Moveart | 0–5 Zeichen, **6 „auf Zeichen“**, 7 beweglich |
| `$28` | `SMSPD` | Speed | Bits 0–2 **Tempo**, Bits 4–7 **Hiebdauer** |
| `$30` | `SMFIXPERS` | Fixpers | 0–5 Personen- oder Waffennummer, 6 Schuß aktiv, 7 Waffe |
| `$38` | `SMCOL` | color | 0–3 Farbe, 5 Angriff, 6 **nachts**, 7 **fliegt** |
| `$40` | `SMWEAPON` | *(Strength)* | Waffe |
| `$48` | `SMHPTS` | *(Dexterity)* | Trefferpunkte |
| `$50` | `SMDAM` | *(Weapon)* | Schaden |
| `$58` | `SMHIT` | *(Armor)* | Trefferwert |
| `$60` | `SMAC` | *(Experience)* | Rüstungsklasse |
| `$68` | `SMSPDCTR` | Speedctr | |
| `$70` | `SMSTPCTR` | Stepctr | |
| `$78` | `SMBITCTR` | Bitctr | |

⚠️ **Ab `$40` weicht die Endfassung vom Entwurf ab.** Der Zettel plante
Strength, Dexterity, Weapon, Armor und ein Feld **Experience/Treasure**; die
Trefferpunkte sollten in drei Bits von `Speed` stecken. Ausgeliefert wurde
etwas anderes: Trefferpunkte bekamen ein eigenes Byte, Schaden und Trefferwert
ebenfalls — und **Experience/Treasure entfiel ersatzlos**. Wieder gilt
[E-002](Entscheidungen.md): der Zettel ist die Absicht, `LABEL.asm` die
Wirklichkeit.

### Was dabei neu herauskam

Drei Bits waren bisher nirgends belegt, und der Quelltext kommentiert sie
selbst:

- **`SMCOL` Bit 7 = fliegt.** In `SECHRCHK` steht `BIT MOMCOL` mit dem
  Kommentar `;FLIEGEN`; ist es gesetzt, entfällt die Geländeprüfung
  vollständig (`LDA #0 / RTS`). Ein fliegendes Wesen geht überall hin.
- **`SMCOL` Bit 6 = nachts.** Ergänzt die Nachtgegner aus Abschnitt 1 um
  einen Merker am einzelnen Sprite.
- **`SMART` Bit 6 = „auf Zeichen“.** Der Zweig trägt im Original den
  Kommentar `;AUF ZEICHEN`: die Gestalt darf nur auf eine Kachel treten, die
  ihrer eigenen Zeichennummer entspricht. So bleibt ein Fisch im Wasser,
  ohne daß eine Geländetabelle nötig wäre.

Dazu zwei Felder, die den Fernkampf belegen: `SMFIXPERS` Bit 6 „Schuß aktiv“
und Bit 7 „Waffe“. Ein Geschoss ist kein eigener Mechanismus, sondern
**dasselbe Sprite mit anderer Belegung** — bei einer Waffe tragen die Felder
Schaden und Trefferwert statt der Werte einer Person. `NIPPON.asm` setzt beim
Abschuß `SMART+4` auf 255 und `SMSPD+4` auf 1: die Geschosse belegen die
oberen vier der acht Plätze.

### Wann ein Gegner zuschlägt

`MESETJOBC` prüft drei Dinge nacheinander, bevor `SETATTACK` fällt:

1. `BIT MOMTYP` / `BVC` — **Bit 6 des Typs** muß gesetzt sein (Angriff).
2. `BIT HIDEFLG` / `BPL` — wer sich **versteckt** hat, wird nicht angegriffen.
3. `JOBDIRCTR` muß mindestens 3 erreicht haben.

Damit ist ein Teil von Frage A35 beantwortet: `SETATTACK` ist kein Zufall,
sondern hängt am Typ-Bit, am Versteck und an einem Zähler.

---

## 4c. Der Takt der Wesen — ein Byte für zwei Zahlen ✅

**Gefunden in Sitzung 23**, beim Nachprüfen des Schwierigkeitsgrades.

Alles, was ein Wesen tut, hängt an einem einzigen Tabellenbyte: `ESPD`,
dem siebten Feld von `EDATRAM`. Es trägt **zwei** voneinander unabhängige
Zahlen, und beide werden an verschiedenen Stellen anders ausgelesen.

### Die unteren drei Bits: das Tempo

`MOVENEMY` hängt im Rasterinterrupt (`IRQA` ruft `JSR ENEMY`, und den
Scrollfeld-Interrupt gibt es genau einmal je Bildrahmen — bei PAL also
**fünfzigmal je Sekunde**). Es geht reihum über alle acht Sprites und
teilt den Interrupt auf das Tempo des einzelnen Wesens herunter:

```asm
MOVENEMY        DEC SLOWCTR
                BNE MOVENEMYX     ; der Zauber Slow setzt SLOWSPEED hoch
                LDA SLOWSPEED
                STA SLOWCTR
                LDA #7
                STA IA
MOVENEMYA       LDX IA
                ...
                DEC SMSPDCTR,X
                BNE MOVENEMYB     ; noch nicht dran
                JSR MOVENEMYC
...
MOVENEMYC       LDA SMSPD,X
                AND #7            ; die unteren drei Bits
                STA SMSPDCTR,X
```

`SLOWSPEED` steht gewöhnlich auf 1 — nur der Zauber *Slow* schiebt
etwas dazwischen, und `SPELLSOFF` setzt es wieder zurück. Ein Jobtakt
kostet also **`tempo` Rasterdurchläufe**, das sind `tempo` mal 20
Millisekunden.

### Ein Job ist genau ein Feld

`MESETJOBH` setzt `SMBITCTR` auf 7, und die vier Bewegungsjobs rücken das
Sprite je Takt um zwei Punkte:

```asm
MEJOB0          LDY #0
                DAT $2C      ; BIT frisst das naechste LDY
MEJOB1          LDY #1
                DAT $2C
MEJOB2          LDY #2
                DAT $2C
MEJOB3          LDY #3
                LDA #2       ; zwei Punkte
                JSR SPRMOVE
```

Von 7 herunter bis unter null sind das acht Takte zu zwei Punkten —
**sechzehn Punkte, also ein ganzes Feld je Job**. Ein Feldwechsel kostet
damit `8 × tempo` Durchläufe: 320 Millisekunden beim Mönch (Tempo 2) bis
960 beim Oger (Tempo 6).

### Die oberen vier Bits: die Hiebdauer

Dasselbe Byte, viermal nach rechts geschoben, ist die Dauer eines
Angriffs:

```asm
SETHIT          JSR TURNENEMY
                JSR WEAPONON
                BCC ATTCKCHKX
                LDA SMSPD,X
                LSR
                LSR
                LSR
                LSR          ; die oberen vier Bits
                ORA #128     ; nur im Nahkampf
SETHITX         PHA
```

Der Wert landet in `SMBITCTR`, und `MEJOB5` zählt ihn ab. Das `ORA #128`
macht aus einem Hieb **das Doppelte**: Erst läuft der Zähler von 128+n
auf 127 herunter — `BMI MEJOB5X` hält ihn solange fest, und das Sprite
der Waffe bleibt stehen —, dann wird sie abgeräumt und der Zähler auf n
zurückgesetzt:

```asm
MEJOB5          DEC SMBITCTR,X
                BMI MEJOB5X       ; Bit 7 noch gesetzt: warten
                BEQ MEJOB5A       ; durch: Job zu Ende
                LDA SMFIXPERS+4,X
                BMI MEJOB5B       ; Waffe schon weg
                LDA SMCOL+4,X
                BMI MEJOB5B       ; Fernwaffe: das Geschoss fliegt weiter
                ...               ; Nahwaffe abraeumen
                LDA SMSPD,X
                LSR
                LSR
                LSR
                LSR
                STA SMBITCTR,X    ; und noch einmal von vorn
```

`SETSHOT` lässt das `ORA #128` weg, und `SMCOL+4` mit Bit 7 (die
Fernwaffenkennung aus `SHOTCOL`) biegt gleich nach `MEJOB5B` ab. Ein
Schuss bindet den Schützen darum **nur halb so lange** wie ein Hieb:

| | Nahkampf | Fernkampf |
|---|---|---|
| Takte | `2 × dauer + 1` | `dauer` |

### Was dabei herauskommt

Mit 20 Millisekunden je Rasterdurchlauf:

| Gegner | Tempo | Dauer | ein Feld | ein Hieb | ein Schuss |
|---|---|---|---|---|---|
| Mönch | 2 | 1 | 0,32 s | 0,12 s | — |
| See Spinne | 3 | 6 | 0,48 s | 0,78 s | — |
| Ninja | 4 | 3 | 0,64 s | **0,56 s** | **0,24 s** |
| Fledermaus | 4 | 6 | 0,64 s | 1,04 s | — |
| Spinne | 4 | 6 | 0,64 s | 1,04 s | — |
| Viper | 5 | 7 | 0,80 s | 1,50 s | — |
| Bushi | 5 | 7 | 0,80 s | 1,50 s | — |
| Behemoth | 4 | 9 | 0,64 s | 1,52 s | — |
| Magman | 4 | 10 | 0,64 s | 1,68 s | 0,80 s |
| Tengu | 5 | 11 | 0,80 s | 2,30 s | 1,10 s |
| Oger | 6 | 10 | 0,96 s | 2,52 s | — |
| Drachen | 5 | 14 | 0,80 s | **2,90 s** | 1,40 s |
| Riesen | 6 | 12 | 0,96 s | **3,00 s** | — |

**Das ist der heimliche Ausgleich des Spiels.** Der Drache trifft fast
immer und nimmt je Treffer das Zehnfache eines Fledermausbisses — aber er
braucht für jeden Hieb fast drei Sekunden. Der Ninja dagegen schlägt alle
0,56 Sekunden zu und wirft alle 0,24 Sekunden ein Shuriken; der Spieler
kommt mit seinen 0,835 Sekunden je Hieb nicht dagegen an. Nicht der
stärkste Gegner ist der gefährlichste, sondern der schnellste.

### Wer geradeaus läuft

`SMSTPCTR` ist **kein** Wartezähler, sondern ein Wegvorrat:

```asm
                DEC SMSTPCTR,X
                BPL MESJOBA       ; noch Schritte uebrig: Richtung behalten
                ...
                LDA RANDOM
                AND #15
                ADC #1
                STA SMSTPCTR,X    ; sonst: 1 bis 16 neue Schritte
```

Ein friedliches Wesen läuft also ein bis sechzehn Felder geradeaus und
würfelt erst dann eine neue Richtung. Bei feindlichen spielt das keine
Rolle — `SETATTACK` überschreibt `MOMJOB` ohnehin mit der Richtung zum
Spieler.

### Wer nirgends hin kann

Ist das Zielfeld versperrt, probiert `MESETJOBE` die nächste Richtung,
zyklisch (`INC MOMJOB / AND #3`), bis zu viermal — so weit reicht
`JOBDIRCTR`. Erst wenn alle vier versperrt sind, setzt `MESETJOBF` den
Ruhejob, und der ist lang: sieben Takte, dann viermal zwanzig, zusammen
**87 Takte**. Eine eingeschlossene Fledermaus steht damit fast sieben
Sekunden still.

### Die Stadtleute laufen nach derselben Tabelle ✅

**Frage A43, beantwortet in derselben Sitzung, in der sie entstand.**

Eine Stadtfigur ist kein eigener Mechanismus. `FIXPERS4C` — die Routine,
die eine Person einblendet, wenn man am Fensterrand an ihr vorbeiläuft —
richtet sie mit genau der Routine ein, die auch einen Gegner aufstellt:

```asm
FIXPERS4C       ...
                TYA
                STA SMFIXPERS,X    ; die Personennummer
                LDA FIXPMART,Y
                STA MOMMART        ; Bit 7 beweglich, Bit 6 kachelgebunden
                ...
                LDA FIXPTYP,Y
                AND #31
                STA MOMTYP         ; die Gestalt
                JSR SETEPOSIN
                JSR SETENEMYF      ; und hier kommt ESPD ins Spiel
                LDA #0
                STA SMSTPCTR,X     ; gleich beim ersten Job wuerfeln
```

`SETENEMYF` holt `LDA ESPD,Y / STA SMSPD,X`, und `Y` ist `MOMTYP`, also
`FIXPTYP AND 31`. Eine Stadtfigur trägt damit das Tempo **ihrer
Gestalt** — aus der Fassung der Tabelle, die auf der **Stadtdiskette**
liegt und die `WSPRLOAD` bei jedem Ortswechsel nachlädt. Dieselben acht
Felder, dieselben zwei Zahlen in einem Byte.

Von 565 Personen in den 40 Städten sind 199 beweglich:

| Gestalt | bewegliche | Tempo | ein Feld |
|---|---|---|---|
| Mönch | 17 | 2 | 0,32 s |
| Spinne, Behemoth | 5 | 3 | 0,48 s |
| Bushi, Händler, Philosoph, Mörder, Priester, Pilger, Ninja, Wache, Shugenja, Frau, Bauer, Uba, Magman, Shikome, Fledermaus, Paar Augen | 148 | 4 | 0,64 s |
| Geisha, Kopf, Schlange, Rokuro Kubi | 13 | 5 | 0,80 s |
| Oger, Riesen | 8 | 6 | 0,96 s |

Die siebzehn Mönche sind damit die flinksten Gestalten des Spiels — sie
laufen dreimal so schnell wie ein Oger. Bis Sitzung 23 liefen bei uns
alle gleich.

### Zwei Bytes der Stadt, die wir noch nicht lesen ✅

Beim Nachgehen von A43 fielen zwei Felder aus `CDATRAM` auf, die wir
nicht exportieren — und die beide die Begegnungen in der Stadt steuern.

**`CTYPSPD` (`CDATRAM+$26`): die Nachrückzeit der Stadt.** `CITYLDIN`
übergibt es an `MAPLOADR1`, und das legt es ganz am Ende nach
`SETJOBSPD` — wo `SETETIMER` es im Stadtzweig abholt:

```asm
SETETIMER       LDA MAPFLG
                BEQ SETETIMA      ; MAPFLG 0 = Weltkarte
                LDA #1
                STA SMBITCTR,X
                LDA SETJOBSPD     ; in der Stadt: CTYPSPD
                STA SMSTPCTR,X
                RTS
```

Einunddreißig der vierzig Städte tragen hier eine **1**: Dort wird jeden
dritten Rasterdurchlauf neu gewürfelt, und nur die Begegnungsschwelle
entscheidet. Sechs Städte haben 3, Arfni-Do 2, Hi-Do 4 — und
**Teijnashi 100**. Dort vergehen rund sechs Sekunden, ehe ein frei
gewordener Platz überhaupt wieder bedacht wird.

**`CFIXTYP` (`CDATRAM+$25`): wer in dieser Stadt überhaupt erscheint.**
`MAPLOADR1` legt es nach `FIXENEMY`, und das Byte wird an **zwei**
Stellen verschieden gelesen — schon wieder.

`SETENEMY` prüft zuerst `LDA FIXENEMY / BPL SETENEMYA`: Ist Bit 7 nicht
gesetzt, wird `GETETYP` gar nicht erst gerufen und `FIXENEMY AND 31`
direkt als Gegnerart genommen. Sechs Städte haben so einen **festen
Gegner**.

Ist Bit 7 gesetzt, entscheidet `GETETYP`, und das verzweigt nach
`MAPFLG` in einen eigenen Stadtzweig:

```asm
GETETYP         LDA MAPFLG
                BEQ SETMENEMY     ; Weltkarte: die Schwellentabelle
;
SETCENEMY       LDA FIXENEMY
                AND #%01100000    ; nur die Bits 5 und 6
                BNE SETCENA
                LDA RANDOM
                ORA #8            ; Bit 3 setzen
                CLC
                RTS
SETCENA         CMP #32
                BNE SETCENB
                LDA RANDOM
                AND #$F7          ; Bit 3 loeschen
                CLC
                RTS
SETCENB         CMP #64
                BNE SETCENC
                LDA RANDOM        ; alles erlaubt
                CLC
                RTS
SETCENC         SEC               ; gar nichts
                RTS
```

**Zwei Dinge stehen hier, die nirgends sonst belegt sind.**

Erstens: **In der Stadt gibt es keine Begegnungsschwelle.** Jeder der
drei Zweige endet mit `CLC`, also „Gegner erscheint". Die Tabelle
`SETMENDAT`, die auf der Weltkarte mit dem Erfahrungsstand verrechnet
wird, kommt drinnen gar nicht vor. Was die Begegnungen in der Stadt
bremst, ist allein `CTYPSPD`.

Zweitens: **Bit 3 der Gegnernummer trennt Menschen von Monstern.** Die
Arten mit gesetztem Bit 3 (8–15 und 24–31) sind in der Stadttabelle
genau die menschlichen Gestalten — Etwas, Philosophen, Wache, Geisha,
Bushi, Ninja, Priester, Händler, Buddha, Shugenja, Wache, Frau, Pilger,
Mörder, Mönch, Bauern. Die anderen sechzehn sind die Ungeheuer. `ORA #8`
und `AND #$F7` wählen damit die eine oder die andere Hälfte der Tabelle,
mit zwei Befehlen und ohne jede Liste.

Daraus ergibt sich für die vierzig Städte:

| `CFIXTYP` | Städte | Was dort erscheint |
|---|---|---|
| 128 | 31 | nur menschliche Gestalten |
| 160 | Fuko-Mura | nur Ungeheuer |
| 192 | Mawari-Michi | alle 32 Arten |
| 255 | Maho-Tori, Yogan-Haikyo, Mokuteki | **gar nichts** |
| 30 | Hayagake-Do | fest: Mönch |
| 25 | Teijnashi | fest: Shugenja |
| 9 | Hayashi-Tori | fest: Philosophen |
| 5 | Ubamachi, Samusa-Toshi | fest: Uba |
| 4 | Yugure | fest: Kopf |

Die Namen passen zur Belegung: *Fuko-Mura*, das Unglücksdorf, ist die
einzige Stadt voller Ungeheuer; *Maho-Tori*, *Yogan-Haikyo* und
*Mokuteki* sind die drei Orte, an denen einem nichts geschieht. Und
*Teijnashi* ist doppelt ausgezeichnet — fester Shugenja **und** als
einzige Stadt `CTYPSPD` 100.

⚠️ **Achtung bei den festen Typen:** Sie sind in der **Stadttabelle**
nachzuschlagen, nicht in der der Weltkarte. Die 9 ist drinnen ein
Philosoph und draußen ein Wani, die 25 drinnen ein Shugenja und draußen
ein See-Wurm. Beim ersten Niederschreiben dieses Abschnitts habe ich
genau diesen Fehler gemacht.

### Was in einer Stadt tatsächlich erscheint ✅

**Umgesetzt in Sitzung 23 (A44).** Gemessen an unserer Umsetzung, je 500
Läufe, bis ein Platz zum ersten Mal besetzt wird:

| Ort | nach | wer erscheint |
|---|---|---|
| gewöhnliche Stadt (31×) | 0,1 s | Wache 20 %, Händler 10 %, Bauern 9 %, Pilger 9 %, Philosophen 9 %, Mönch 8 % |
| Fuko-Mura | 0,1 s | Behemoth 13 %, Fledermaus 9 %, Shikome 9 %, Spinne 8 % |
| Mawari-Michi | 0,1 s | alles bunt gemischt |
| Maho-Tori u. a. | — | niemand |
| Teijnashi | 6,0 s | Shugenja 100 % |
| *(Weltkarte zum Vergleich)* | 15,0 s | Priester 10 %, Fledermaus 9 %, Mönch 9 % |

**Eine Stadt ist belebt, keine Falle.** Mit `CTYPSPD` 1 füllen sich die
drei Plätze praktisch sofort und nach jedem Abgang sogleich wieder — es
steht also fast immer etwas im Bild, zusätzlich zu den bis zu sechzehn
festen Bewohnern.

Gefährlich ist davon **nichts**. Der Satz, der hier bis Sitzung 24
stand — nur ein Viertel erscheine feindselig —, war falsch: Die Zeilen
`LDA RANDOM / AND #3 / BNE SETENEMYF` werden in der Stadt gar nicht
erreicht, weil `SETENEMYD` zwei Befehle davor auf `MAPFLG` prüft und
springt. In der Stadt wird überhaupt nicht gekämpft; die Belege stehen
oben in [In der Stadt wird nicht
gekämpft](#in-der-stadt-wird-nicht-gekämpft-).

Daß von den menschlichen Gestalten acht in der Stadttabelle **genullt**
sind — Etwas, Philosophen, Wache, Geisha, Buddha, Shugenja, Wache und
Frau tragen Trefferwert, Abwehr und Schaden null —, bleibt richtig und
ist nun ein zweiter Riegel vor demselben Tor. Die übrigen acht, Bushi,
Ninja, Priester, Händler, Pilger, Mörder, Mönch und Bauern, behalten
ihre Werte, benutzen sie drinnen aber nie: Sie sind dieselben Arten,
die einem **draußen** gefährlich werden.

---

## 5. Was das für die Neuimplementierung bedeutet

Das Gegnerverhalten ist rekonstruiert, die Fragen A7, A8 und B16 sind
beantwortet.

Vier Punkte sind für das Spielgefühl entscheidend:

1. **Die Welt wird mit der Stufe gefährlicher, nicht leichter.** Die
   Begegnungsschwelle sinkt mit `LEVEL`. Wer das beim Nachbau weglässt, nimmt dem
   Aufstieg seinen Preis.
2. **Nur ein Viertel der Gegner ist von vornherein feindselig**, und das
   auch nur **draußen**. Die Welt ist bevölkert, nicht bedrohlich. Wer
   angreift, erzeugt die Bedrohung selbst — „Angreifen" macht *alle*
   Umstehenden feindselig. In der Stadt gibt es beides nicht: kein
   Angriffsbit, keinen Hieb bei Berührung, kein Hiebsymbol.
3. **Verstecken und Infravision sind echte taktische Werkzeuge**, keine
   Spielereien: das eine verhindert Angriffe vollständig, das andere macht
   verborgene Gegner sichtbar.
4. **Die Geländebindung** (Seeschlangen im Wasser, fliegende Wesen überall) gibt
   der Welt ihre Glaubwürdigkeit und sollte erhalten bleiben.

Offen bleibt die genaue Arbeitsweise von `SETATTACK` und `COMPMOVE` (erzwungene
Bewegung, vermutlich Strömung oder Sog) — Frage A35.

## Das Nichts ist für Gegner gesperrt ✅

Gegner erscheinen nie im VOID und laufen auch nicht hinein. Das steht in
`SECHRCHK`, und zwar als allererste Prüfung — noch vor dem Sperrbit, vor dem
Fliegen und vor der Gegnerart:

```asm
SECHRCHK   STA IC
           AND #63
           CMP #62          ; VOID (62) oder BLANK (63)?
           BCC SECHRCHKA    ; kleiner: weiter pruefen
SECHRCHKE  LDA #1           ; sonst: gesperrt
           RTS
```

Gerufen wird es an genau zwei Stellen, und beide Male entscheidet es über den
Platz eines Gegners:

| Stelle | Aufruf | Folge |
|---|---|---|
| `SETEPOS` | `JSR SECHRCHK / BNE SETEPOSX` | der Platz wird verworfen, der Gegner erscheint nicht |
| `MESETJOBD` | `JSR SECHRCHK / BEQ MESETJOBG` | der Schritt wird verworfen (`MESETJOBE` setzt die alte Position zurück) |

**Das ist keine Doppelung des Sperrbits.** In der Weltkarte stehen 2392 Felder
auf VOID, aber nur 214 davon tragen Bit 6; die übrigen 2178 sind für den
Spieler offen — die Brücke am Ende des Spiels führt ja ins Nichts hinaus, und
sie wäre sonst nicht begehbar. Was Gegner heraushält, ist allein diese
Zeichenprüfung.

Nachgebaut in `gegnerwelt.ts` als `gegnerfeld()`, geprüft in
`test/gegnerfeld.test.ts` gegen alle 2392 VOID-Felder der Weltkarte.


### Die Geländezahl bedeutet drinnen etwas anderes ✅

Beim Bau des Bestiariums für die Webseite aufgefallen: Die Kachel,
an die eine Art gebunden ist, steht in beiden Tabellen als **Zahl**
— und die meint draußen eine Kachel des Land-, in der Stadt aber
eine des Stadtzeichensatzes.

| Zahl | draußen | in der Stadt | wer |
|---|---|---|---|
| 0 | Wasser | Wasser | Wani, See Spinne, See-Wurm |
| 4 | Schnee | Teppich 1 | Uba |
| 18 | Feuer | Teppich 3 | Magman |
| 35 | Wald | freier Platz | Shikome |
| 62 | die Leere | die Leere | „Etwas" und Buddha, **nur in der Stadt** |

Dreimal fällt die Bedeutung also auseinander: Der Magman, draußen
ein Feuerwesen, steht in der Stadt auf einem Teppich. Das ist kein
Entwurf, sondern folgt daraus, daß beide Tabellen dasselbe Feld
führen.

Bemerkenswert ist die **62**: „Etwas" und Buddha sind an die Leere
gebunden — und können damit **nie erscheinen**. Der Beleg steht im
nächsten Abschnitt.

### Auf der Leere darf nie ein Wesen stehen ✅

`SECHRCHK` in `NIPPON.asm` prüft, ob ein Wesen auf eine Kachel darf.
Noch vor jeder anderen Prüfung steht:

```asm
SECHRCHK        STA IC
                AND #63
                CMP #62
                BCC SECHRCHKA     ; Kachel < 62: weiterprüfen
SECHRCHKE       LDA #1            ; sonst: 1
                RTS
```

Beide Aufrufer deuten das Ergebnis gleich: **null heißt erlaubt.**

```asm
                JSR SECHRCHK      ; beim Absetzen, Zeile 673
                BNE SETEPOSX      ; ungleich null -> Platz verwerfen

                JSR SECHRCHK      ; beim Weitergehen, Zeile 1159
                BEQ MESETJOBG     ; null -> Schritt geht
```

`LDA #1` läßt das Z-Flag gelöscht. **Jede Kachel ab 62 ist damit für
jedes Wesen gesperrt**, gleich ob draußen oder in der Stadt.

Die Bindung an ein Zeichen wird erst danach geprüft:

```asm
SECHRCHKB       LDA IC
                BIT MOMMART
                BVS SECHRCHKC     ; Bit 6 gesetzt: an ein Zeichen gebunden
...
SECHRCHKC       AND #63   ;AUF ZEICHEN
                STA IC
                LDA MOMMART
                AND #63           ; die Kachel, an die es gebunden ist
                CMP IC            ; gleich? -> erlaubt
                RTS
```

`MOMMART` trägt die Bindung: **Bit 6** ist die Fahne, **Bits 0–5**
die Kachel — so liest `Werkzeuge/export.py` sie auch
(`wesen[i] & 63 if wesen[i] & 64`).

**Daraus folgt für die Plätze 8 und 24 der Stadttabelle:** Sie sind
an 62 gebunden, dürfen also nur auf 62 stehen — und 62 ist gesperrt.
`SECHRCHKC` wird für sie nie erreicht. **„Etwas" und Buddha
erscheinen nie als Gegner.** Der Buddha, der in fünfzehn Städten
steht, ist eine feste Person aus den Stadtdaten.

### Wie oft überhaupt gewürfelt wird — `SETETIMER` ✅

Die Schwellentabelle oben sagt, **ob** eine ausgewürfelte Art erscheint. Sie
sagt nicht, **wie oft** gewürfelt wird — und das ist der Hebel, der die
Begegnungsdichte wirklich bestimmt.

Auf der Weltkarte hält das Original **drei** Sprites für Wesen bereit.
`ENEMY` hängt im Rasterinterrupt, läuft also fünfzigmal je Sekunde, und
reicht die Arbeit reihum an die drei Plätze weiter:

```asm
ENEMY     JSR MOVENEMY
          ...
          DEC SETSPRPTR
          BNE ENEMYB
          LDA #3
          STA SETSPRPTR
ENEMYB    LDX SETSPRPTR
          LDA SMTYP,X
          BPL ENEMYX        ; Platz belegt: nichts zu tun
          JSR SETENEMY
```

Jeder Platz kommt damit gut sechzehnmal je Sekunde an die Reihe. Dort
wartet er aber erst einmal ab:

```asm
SETENEMY  DEC SMSTPCTR,X
          BNE SETENEMYX
          DEC SMBITCTR,X
          BNE SETENEMYX
          LDA SCROLLFL
          BPL SETENEMYC     ; mitten im Scrollen: nicht jetzt
```

Die beiden Zähler setzt `SETETIMER`, und zwar **draußen anders als drinnen**:

```asm
SETETIMER  LDA MAPFLG
           BEQ SETETIMA
           LDA #1             ; in der Stadt: sofort wieder
           STA SMBITCTR,X
           LDA SETJOBSPD
           STA SMSTPCTR,X
           RTS
SETETIMA   LDA RANDOM
           AND #3
           ADC #1             ; SMBITCTR: 1 bis 4
           STA SMBITCTR,X
           LDA RANDOM
           STA SMSTPCTR,X     ; SMSTPCTR: 0 bis 255
           RTS
```

**Eine Null kostet am meisten.** `DEC` auf einem Zähler, der schon null ist,
macht daraus 255. Ein `SMSTPCTR` von 0 wartet also nicht gar nicht, sondern
volle 256 Schritte — und jede weitere Runde `SMBITCTR` ebenso. Das ergibt
1 bis 1024 Schritte, **im Mittel 512**.

Bei gut sechzehn Schritten je Sekunde sind das **rund einunddreißig
Sekunden**, die ein frei gewordener Platz leer bleibt. Mit drei Plätzen
kommt im Mittel alle zehn Sekunden ein Wurf zustande — und der kann an der
Schwelle noch scheitern.

Gesetzt werden die Zähler an genau zwei Stellen: in `SPRITEOFF`, wenn ein
Wesen aus dem Bild läuft, und in `ESTOP`, wenn alle abgeräumt werden
(Kartenwechsel, Stadt betreten).

> **Unsere Umsetzung hatte diese Wartezeit nicht.** Sie versuchte bei
> **jedem** Zug — alle 220 Millisekunden — einen neuen Gegner, solange
> weniger als drei dastanden. Da Fledermaus, Spinne, Mönch und Bauer die
> Schwelle 0 tragen und **immer** erscheinen, stand nach jedem zweiten
> Schritt ein neues Wesen da: rund **siebenundvierzigmal** so dicht wie im
> Original. Seit Sitzung 23 tragen die drei Plätze ihre Zähler.

### Durch Leute und Wesen geht man hindurch ✅

`PLPOSCMP` prüft jeden Schritt des Spielers — und sieht die Sprite-Tabelle
dabei **überhaupt nicht an**. Geprüft werden:

- die Kachel unter dem Ziel (`PLRRAM1`/`PLRRAM2`, Sperrbit),
- der Spruch *Tsuranuku* (`FREECHK`),
- im Kampf die Ränder des Kampfplatzes (`ATTACKZEI`/`ATTACKSPA` gegen
  `PLPOSCDAT DAT 0,11,0,36`),
- und über `PLPOSC1` die Wirkung der Kachel auf den Helden (`ZSKOLDAT`,
  `PLKOL0`–`PLKOL6`) — das ist Schaden und Krankheit, keine Sperre.

Eine Kollisionsprüfung zwischen Sprites gibt es zwar, `SEPOSCHK`, aber sie
ist nicht für den Spieler:

```asm
SEPOSCHKB  STX ID
SEPOSCHKC  CPY ID
           BEQ SEPOSCHKD
           LDA SMTYP,Y
           BMI SEPOSCHKD
           ...
SEPOSCHKD  DEY
           BNE SEPOSCHKC    ; endet bei 1 — Sprite 0 nie
```

Die Schleife läuft von 3 (draußen) beziehungsweise 7 (in der Stadt) abwärts
und endet bei **1**. Sprite 0 — die Figur des Spielers — wird nie geprüft.
`SEPOSCHK` hält also die Wesen voneinander frei, nicht vom Spieler.

**Zum Kampf kommt es trotzdem, aber andersherum:** Das Wesen läuft auf die
Figur zu und greift von sich aus an (`SETATTACK` → `ATTACKCHK`). Der Spieler
rennt niemanden um; er geht hindurch.

> **Unsere Umsetzung sperrte beides** — Gegner auf der Weltkarte und Leute
> in der Stadt. Seit Sitzung 23 nicht mehr. Für das Gespräch ändert das
> nichts: Es beginnt über die Nähe (ein Feld), nicht über das Anrennen.
