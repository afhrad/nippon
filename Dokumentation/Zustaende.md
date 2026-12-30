# Hunger, Müdigkeit, Krankheit und Flüche

Rekonstruiert aus `SourceA/PROCS.asm`, `ICONS.asm` und `NIPPON.asm`.
Ergänzt [Kampfsystem.md](Kampfsystem.md), [Magiesystem.md](Magiesystem.md) und
[Handel.md](Handel.md).

Stand: Sitzung 5, 2026-11-16

---

## Überblick

Vier Zustände können den Charakter beeinträchtigen. Sie werden **stündlich**
geprüft und greifen unterschiedlich tief ein:

| Zustand | Zähler | Schaden je Stunde | Blockiert Heilung |
|---|---|---|---|
| Hunger | `HUNGERCTR` | **1 TRE** | ja |
| Müdigkeit | `SLEEPCTR` | kein Schaden, aber Zusammenbruch | ja |
| Krankheit | `SICKPTR` | **1 GES + 3 TRE** | ja |
| Fluch (Bit 3) | `CURSES` | kein Schaden | ja |

Jeder dieser Zustände schaltet die natürliche Heilung ab
([Magiesystem.md](Magiesystem.md), Abschnitt 5). Wer gleichzeitig hungert und
krank ist, verliert **4 Trefferpunkte je Stunde** und regeneriert nichts.

---

## 1. Hunger ✅

`HUNGERCTR` zählt stündlich herunter und gibt die verbleibenden Stunden bis zum
Hunger an.

```
Stündlich:  HUNGERCTR − 1
Bei 0:      Meldung „IHR SEID HUNGRIG"
Danach:     jede Stunde  TRE − 1
```

Nach der Warnung bleibt noch **eine Stunde Schonfrist**, dann beginnt der
Schaden. Bei höchstens 48 Trefferpunkten dauert das Verhungern also bis zu
48 Stunden.

### Nährwert der Lebensmittel ✅

Beim Essen gilt: `HUNGERCTR += Nährwert × Anzahl Rationen`, gedeckelt durch
`ENDUPTR`. Ist die Deckelung erreicht, meldet das Spiel Sättigung.

| Nahrung | Preis | Stunden je Ration | Stunden je Goldstück |
|---|---|---|---|
| Portionen Reis | 1 | 1 | **1,00** |
| Fische | 5 | 2 | 0,40 |
| Bambussprossen | 10 | 4 | 0,40 |
| Soja-Bohnen | 20 | 6 | 0,30 |
| Früchte | 30 | 8 | 0,27 |
| Honigwaben | 100 | 12 | 0,12 |

**Reis ist mit Abstand das wirtschaftlichste Essen.** Die teuren Lebensmittel
kauft man nicht wegen des Nährwerts, sondern wegen der Begrenzung auf 20
Rationen (Handbuch): Wer lange unterwegs ist, braucht Nährwert je Ration, nicht
je Goldstück. Mit 20 Honigwaben kommt man 240 Stunden weit, mit 20 Portionen Reis
nur 20.

Beginnt man zu essen, während man bereits hungert, wird der Zähler zuerst auf 0
gesetzt — **der angesammelte Hunger verfällt also nicht zugunsten des Spielers.**

---

## 2. Müdigkeit ✅

```
Stündlich:  SLEEPCTR − 1
Bei −1:     Meldung „IHR SEID MÜDE"
Bei −6:     Zusammenbruch, erzwungener Schlaf
```

**Nach der Warnung bleiben genau 6 Stunden.** Das beziffert die vage Angabe
„einige NIPPON-Stunden" aus dem Handbuch.

Schlafen ist nur möglich, wenn `SLEEPCTR < 8` ist — man kann also nicht auf
Vorrat schlafen, sondern frühestens 8 Stunden vor dem Bedarf.

Ein Schlaf dauert **6 Spielstunden**. Danach:

```
SLEEPCTR = 24      (ohne Ausdauer)
SLEEPCTR = 48      (mit Ausdauer)
```

**Sitzung 21, nachgetragen und umgesetzt.** Zwei Dinge kommen hinzu:

- Der Schlaf bringt **drei Trefferpunkte** zurück (`CALCHTP` mit 3) — aber
  nur, wenn man weder hungrig noch krank ist. `ASLEEP` prüft beides. Wer
  sich hungrig schlafen legt, erholt sich nicht.
- **Die Taverne ruft dieselbe Routine.** `SHOP13` setzt die Position auf
  den Tavernenplatz, springt nach `ICON18A` — das ist nur ein `JMP ASLEEP`
  — und füllt anschließend die Trefferpunkte ganz auf. Jedes Zimmer kostet
  also sechs Spielstunden, und die drei Punkte des Schlafs gehen in der
  vollen Heilung unter. Siehe [Handel.md](Handel.md), Abschnitt 6.

**Sitzung 32, beim erneuten Durchgehen gefunden.** Drei Dinge fehlten noch:

- **Während des Schlafs läuft die Uhr mit allen Folgen.** Die Schleife in
  `ASLEEP` ruft je Stunde `CLOCKEXE` mit `X = 0, Y = 1`, und das ist
  genau ein Durchlauf von `CLOCKE0` — also auch Hunger, Krankheit,
  Regeneration und `SPELLSOFF`. Sechs Stunden Schlaf kosten damit sechs
  Stunden Vorrat, und **keine Spruchwirkung übersteht eine Nacht**.
- **`ASLEEP` sperrt sich selbst.** Vor der Schleife steht
  `LDA #245 / STA SLEEPCTR`. Das ist −11, und die sechs Durchläufe von
  `PLRSLEEP` zählen auf −17 herunter, ohne je die −1 oder die −6 zu
  treffen. Ohne diesen Griff löste der Schlaf im Schlaf den nächsten
  Zusammenbruch aus.
- **Es gibt zwei eigene Schlafsprites**, 253 und 254, und welches gilt,
  hängt an der Gestalt. Siehe
  [Datenformate.md](Datenformate.md#die-vier-sondersprites-251-bis-254-).
- **Im Schlaf geht niemand.** `ASLEEP` ruft in seiner Schleife zwar
  `JSR JOYSTICK`, wertet aber den Rückgabewert — die Stellung des
  Knüppels — gar nicht aus. Der Aufruf steht dort nur wegen seiner
  ersten beiden Zeilen, `JSR KOLLISION / JSR DISPLAY`. Es gibt im Schlaf
  also weder einen Schritt noch einen Feuerknopf: `PLAYERC` wird nie
  erreicht, damit auch kein Symbolmenü und kein Hieb. Und weil die
  Strömung in `PLAYER` steht und `PLAYER` nicht läuft, treibt auch
  niemand ab, der im Wasser einschläft.
- **Wer auf dem Pferd einschläft, dessen Pferd lahmt.** `ASLEEP` ruft
  `LSTEEDIN` mit gesetztem Carry, und genau danach fragt die Routine, um
  `STEEDSTAT = 1` zu setzen. Es ist dieselbe Stelle, die auch die
  mißglückte Landung bestraft ([E-041](Entscheidungen.md#e-041--die-vier-sondersprites-und-was-der-wachhund-wirklich-tut)).

Alles drei ist seit Sitzung 32 umgesetzt, zusammen mit den vier Zählern,
die den Stundenschlag bis dahin nicht kannten
([E-040](Entscheidungen.md#e-040--die-stunde-schlägt-vollständig-und-nur-an-einer-stelle)).

Damit ist die Fertigkeit **Ausdauer** auch erklärt: Sie ist die einzige der
fünf Sensei-Fertigkeiten, die kein Befehlssymbol freischaltet. Ihr ganzer
Nutzen sind diese 24 zusätzlichen Stunden Wachheit je Schlaf — bei 1.000
Gold und zwei Lebensjahren.

### Der Wachhund ✅

Beim Schlafen läuft je Spielstunde eine Warteschleife:

```
ohne Wachhund:  40 Durchläufe je Stunde
mit Wachhund:    4 Durchläufe je Stunde
```

**Mit Wachhund vergeht der Schlaf zehnmal schneller** — und damit sinkt die Zeit,
in der die Figur wehrlos ist, um 90 %. Das erklärt den hohen Preis von 700 Gold
und macht den Hund zu einer der lohnendsten Anschaffungen des Spiels.

**Sitzung 32: „wehrlos" ist wörtlich zu nehmen.** In der Schleife steht
mehr als das Warten:

```
ASLEEPA   LDA #1 / JSR LTIMER
          JSR JOYSTICK          ← und darin: JSR KOLLISION
          DEC FOUNDVAR / BNE ASLEEPA
```

`KOLLISION` ruft über `KOLL1EXE` das `GETHIT` des Spielers. Wer neben
einem Gegner einschläft, **wird im Schlaf getroffen**; der Hund kürzt die
Gelegenheit dazu auf ein Zehntel.

**Sitzung 25: und die Gegner stehen dabei nicht still.** Hier stand bis
jetzt, `MEJOB` laufe nur aus der Hauptschleife, es treffe also nur, wer
schon danebenstehe. Das ist falsch. `JSR ENEMY` steht im
**Rasterinterrupt** (`INTERRUPTS.asm`), gleich hinter der Schleife, die
die acht Spriteregister umkopiert — unbedingt und ohne jede Prüfung auf
den Schlaf:

```asm
IRQASLP         LDA V1+3,X        ; nur ein Schleifenlabel,
                ...               ; kein Schlafbezug
                DEX
                BPL IRQASLP
                ...
                JSR ENEMY
                JSR SPRSHADE
```

Und `ENEMY` ruft `MOVENEMY` als erstes, ebenfalls unbedingt:

```asm
ENEMY           JSR MOVENEMY
                LDA ENEMYFLG
                BEQ ENEMYX
                JSR MESETJOB      ; neue Jobs, SETATTACK darunter
                LDA ATTACKFLG
                BNE ENEMYX
                ...
                JSR SETENEMY      ; und es rücken welche nach
```

`ENEMYFLG` steht im Schlaf auf 1: Gesetzt wird es beim Spielstart
(`INC ENEMYFLG` in `OLDGAMED`), gelöscht nur kurz in `FIXPERS`, um den
Wiedereintritt zu sperren, in `MAPSWITCH` unter Sicherung des alten
Werts, und in `ESTOP` beim Ortswechsel. Mit dem Schlaf hat keine dieser
Stellen zu tun.

Bliebe die Frage, ob `LTIMER` die Interrupts sperrt. Tut es nicht: Die
Routine ist eine reine Warteschleife über die beiden Timer von CIA 1,
ohne `SEI`.

**Im Schlaf läuft also alles weiter** — die Gestalten ziehen, bekommen
neue Jobs und greifen an, und es rücken sogar neue nach. Nur der
Schlafende tut nichts. Das ist der Grund, warum der Wachhund 700 Gold
wert ist.

Wie lange das dauert, läßt sich beziffern: `LTIMER` mit A = 1 lädt Timer
A von CIA 1 mit `$FFFF` und läßt Timer B einen einzigen Unterlauf zählen
— 65.536 Takte, bei 985.248 Hz rund **66,5 ms**. Eine Schlafstunde
dauert also 2,7 Sekunden, mit Hund 0,27. Eine **wache** Spielstunde
braucht 60 × 0,497 s, fast eine halbe Minute: **im Schlaf läuft die Zeit
elfmal schneller.**

Der Hund hält nicht ewig: `DOGCHK` prüft jeden Monat und jedes Jahr ein
Zufallsbyte gegen 240, in einem von sechzehn Fällen ist er fort. Im
Schnitt sind das etwa acht Monate.

---

## 3. Krankheit ✅

```
Stündlich, solange SICKPTR gesetzt:   GES − 1  und  TRE − 3
```

Krankheit ist mit Abstand der gefährlichste Zustand: Sie zehrt nicht nur an den
Trefferpunkten, sondern senkt dauerhaft die Gesundheit — und damit über
`MAXHTP = (GES + STR) / 2` auch die Obergrenze der Trefferpunkte.

### Ansteckung ✅

**Sitzung 21: Die Routine heißt `PLKOL1`** und ist damit eine der sieben
Geländewirkungen aus Frage A36 — die Ansteckungsquelle ist also kein Gegner,
sondern eine **Kachel**. Welche, sagt `ZSKOLDAT`; das bleibt offen. `PLKOL1`
warnt übrigens vorher: Sinkt der Puffer unter 10, erscheint „IHR KÖNNTET
ERKRANKEN" (`ICN5R2TXT`), und dieselbe Zeile steht im Statusbericht.

Bei Berührung einer Ansteckungsquelle:

```
Immun, wenn Artefakt-Bit 6 vorhanden
Sonst mit 25 % Wahrscheinlichkeit:  RESISTCTR − 5
Fällt RESISTCTR unter 0:            RESISTCTR = 0, Krankheit bricht aus
```

`RESISTCTR` ist also ein Puffer, der etwa **jede zwanzigste Begegnung** um 5
sinkt. Aufgefüllt wird er nur gegen Bezahlung, gedeckelt durch `RESISTPTR`:

| Quelle | Resistenz |
|---|---|
| Badehaus: Reinigung | +10 |
| Badehaus: Massage | +20 |
| Badehaus: Nacht zu zweit | +20 |
| Badehaus: Zeremonie | +100 |
| Taverne: Zimmer + Bad | +10 |

**Heilung** gibt es nur beim Heiler („genesen", 350 Gold) — oder beim Beschwörer
(„heilen", 250 Gold), wenn ein Fluch die Ursache ist.

### Die Wette in der Taverne ✅

„Zimmer + Weib" für 200 Gold hat eine Sonderrolle:

```
50 % Wahrscheinlichkeit:  RESISTCTR = 0  und  Krankheit bricht sofort aus
In jedem Fall:            + 250 Erfahrungspunkte
```

250 Erfahrungspunkte sind ein Viertel einer Charakterstufe — die mit Abstand
größte Einzelportion Erfahrung außerhalb des Kampfes. Dafür steht eine
Münzwurf-Chance auf eine Krankheit, die wiederum 350 Gold zu heilen kostet. Eine
bewusst gesetzte Risikoentscheidung.

---

## 4. Die vier Flüche ✅

Flüche fängt man sich bei **falsch beantworteten Rätseln** ein. Das Spiel wählt
zufällig einen noch freien der vier Flüche. Sind bereits alle vier aktiv,
passiert nichts weiter.

Die vier Dienste des **Beschwörers** entsprechen genau den vier Flüchen — die
Namen der Dienste sagen, welchen sie aufheben:

| Bit | Fluch | Wirkung | Heilung | Preis |
|---|---|---|---|---|
| 0 | **Verfolger** | Ein fester Gegner jagt den Spieler über die Weltkarte. | „frei sein" | 200 |
| 1 | **Stummheit** | Gespräche sind unmöglich. | „sprechen" | 100 |
| 2 | **Unlesbare Schrift** | Ein entstellter Zeichensatz wird geladen. | „lesen" | 300 |
| 3 | **Siechtum** | Keine Magie-Regeneration, keine natürliche Heilung, der Heiler versagt. | „heilen" | 250 |

### Der Verfolger ✅

Beim Fluch wird `CURSETYP` je nach Charakterstufe gesetzt:

| Stufe | 0 | 1 | 2 | ab 3 |
|---|---|---|---|---|
| Gegner | **Riese** (18) | **Behemoth** (22) | **Harpie** (24) | **Tatsu** (27) |

Beim Laden der Karte wird dieser Gegner fest eingesetzt. **Je weiter der Spieler
ist, desto schlimmer der Verfolger** — ab Stufe 3 ist es Tatsu, der stärkste
Gegner des Spiels ([Kampfsystem.md](Kampfsystem.md)).

### Zwei durchdachte Details

**Die Stummheit sperrt nicht ihre eigene Heilung.** Der Code macht genau eine
Ausnahme: Mit dem Beschwörer (Händlertyp 8) darf man auch als Stummer sprechen.
Ohne diese Ausnahme wäre der Fluch nicht heilbar — eine Sackgasse, die bewusst
vermieden wurde.

**Die unlesbare Schrift ist japanisch.** Der Zettel der Autoren nennt den
Zeichensatz auf Spur 34, Sektor 9 „ZS lower jap." und den auf Sektor 8
„ZS lower nrm." — der Fluch ersetzt also die lateinische Schrift durch eine
japanische, er entstellt sie nicht. `CURSELOAD` schaltet zwischen beiden um:
Händler 14 belegt mit dem Fluch und lädt 34/9, Händler 8 löst ihn und lädt 34/8
zurück.

**Berichtigung (Sitzung 20):** Hier stand, der Fluch wirke „bis zum Spielende"
und werde „sogar beim Abspann geladen". Das stimmt nicht. `GAMEENDIN` lädt
**34/8**, also den *normalen* Zeichensatz:

```asm
GAMEENDIN       LDA CURSES
                AND #4
                BEQ GAMEENDB
                LDA #34
                LDY #8        ; ZS lower nrm.
```

Das Spielende **hebt den Fluch auf**. Und weil das erst nach der Textausgabe
geschieht, aber vor `WAITSTICK`, steht die Schlußnachricht bereits im
Bildschirmspeicher, wenn der Zeichensatz getauscht wird: Der verfluchte Spieler
sieht zuerst unverständliche Zeichen und kann sie im nächsten Augenblick lesen.
Beim Laden von Stadt und Karte wirkt der Fluch dagegen wirklich — dort lädt
`CITYLOAD` und `MAPLOADB` den japanischen Satz.

---

## 5. Verschleiß von Ausrüstungsgegenständen ✅

Unabhängig von der Abnutzung im Kampf verschleißen drei Gegenstände von selbst.
Alle mit derselben Wahrscheinlichkeit von **16/256, also 1/16 je Prüfung**:

| Gegenstand | Prüfung | Folge |
|---|---|---|
| **Sack** | täglich | Geht der **letzte** Sack verloren, ist **der gesamte Nahrungsvorrat weg**. |
| **Uhr** | täglich | Die Uhr ist dahin, Symbol 15 fällt aus. |
| **Wachhund** | monatlich und jährlich | Der Hund läuft weg, Schlafen wird wieder gefährlich. |

Ein Sack kostet 10 Gold, der Verlust kann 2.000 Gold Honigwaben vernichten. Wer
reist, sollte Säcke im Dutzend kaufen — eine stille Lehre, die das Spiel nirgends
ausspricht.

---

## 5a. Was das Gelände mit dem Wanderer macht ✅

**Vollständig entschlüsselt in Sitzung 22.** Das Handbuch nennt den
Mechanismus:

> „... es gibt Situationen, in denen das weitere Vordringen viel Kraft kostet.
> Mit jedem Schritt wird dann eine bestimmte ‚Menge' Stärke verbraucht. ... Oft
> geht ein Verlust an Stärke einher mit einer gesundheitlichen Verschlechterung."

Und zu Sumpf- und Lavafeldern: sie seien „zwar begehbar, aber körperlichen
Schaden verursachend, der schnell zum Tode führen kann."

### Der Weg vom Feld zur Wirkung

`PLPOSC1` nimmt die Kachel unter der Figur, schlägt in `ZSKOLDAT` ihre
**Wirkungsklasse 0–7** nach und springt über `PLPOSDAT` in eine von sieben
Routinen:

```
PLPOSDAT  DAT PLPOSC1X,PLKOL0,PLKOL1,PLKOL2,PLKOL3,PLKOL4,PLKOL5,PLKOL6
```

Klasse 0 tut nichts; die Klassen 1 bis 7 führen nach `PLKOL0` bis `PLKOL6`.
**Die Nummern sind also um eins verschoben** — `PLKOL0` gehört zu Klasse 1.

`ZSKOLDAT` liegt bei `$0370`, mitten in den Zeichensatzdaten, die `ZSDATCPY`
von Spur 35 Sektor 7 verteilt — in derselben Ladung wie Farben und
Animationen. Ein Byte je Kachel, die untere Hälfte zählt.

### Die Tabelle: welche Kachel was tut

| Kachel | Name | Klasse | Routine | Wirkung |
|---|---|---|---|---|
| 0 | Wasser | 1 | `PLKOL0` | Schwimmen: −2 STR, −2 GES, −1 TRE |
| 6 | Sumpf | 2 | `PLKOL1` | Ansteckung |
| 15 | Wasser o | 3 | `PLKOL2` | Strömung nach **Norden**, dann `PLKOL0` |
| 16 | Wasser l | 4 | `PLKOL3` | Strömung nach **Westen**, dann `PLKOL0` |
| 17 | Wasser r | 5 | `PLKOL4` | Strömung nach **Osten**, dann `PLKOL0` |
| 18–26 | Feuer, in neun Formen | 6 | `PLKOL5` | −3 TRE, −3 GES |
| 62 | VOID | 7 | `PLKOL6` | **Sofortiger Tod** |

Alle übrigen 51 Kacheln tragen Klasse 0 und sind folgenlos. Das Gelände ist
also sparsam gefährlich: Wasser, Sumpf und Feuer, mehr nicht.

Die Namen der Autoren verraten die Absicht. „Wasser o/l/r" heißt nicht
„Wasser oben/links/rechts" als Bildvariante, sondern **Strömung in diese
Richtung**. Eine Strömung nach Süden gibt es nicht — `SOGFLG` kennt nur die
Werte 0, 2 und 3.

Dasselbe gilt für das Feuer: Die neun Kacheln bilden einen **Vulkan**.
Kachel 18 ist der Herd in der Mitte und flackert (`schleife`, zwei
Bilder), die acht ringsum scrollen in ihre Himmelsrichtung — das ist die
fließende Lava. Alle neun richten denselben Schaden an.

### Wie oft es trifft

`MAIN` ruft `PLPOSCMP` auf, sobald `POSCMPCTR` auf null steht, und setzt den
Zähler dann auf 10 zurück. Heruntergezählt wird er in `NMIROUT` — **in
derselben Zeile wie die Spieluhr**:

```
NMIROUT  PHA
         LDA CIA2+13
         LDA ICONFLG
         BNE NMIROUTX      ; im Symbolmodus steht alles still
         INC MINUTE
         LDA POSCMPCTR
         BEQ NMIROUTX
         DEC POSCMPCTR
```

Das Gelände wirkt also **alle zehn Spielminuten**, und zwar auch dann, wenn
man stehenbleibt. Nicht pro Schritt, wie das Handbuch nahelegt — Stillstand
im Feuer ist genauso teuer wie Vorankommen.

Nebenbei fällt hier die Taktrate des Spiels ab: `NMIDAT` lädt Timer A von
CIA 2 mit `$EF42` (61250) und Timer B mit 8, wobei B die Unterläufe von A
zählt. 61250 × 8 Takte sind bei 985248 Hz rund **0,497 Sekunden** — eine
Spielminute ist eine halbe Sekunde, ein Spieltag zwölf Minuten Echtzeit, und
eine Geländewirkung trifft alle fünf Sekunden.

### Die Figur steht auf zwei Feldern

`PLPCMPIN` wertet **beide** Kacheln unter der Figur aus, und nur wenn sie
gleich sind, einmal:

```
PLPCMPIN  LDA PLRRAM1
          CMP PLRRAM2
          BEQ PLPCMPA       ; gleich? dann genügt einmal
          LDX #0
          JSR PLPOSC1       ; sonst wirkt auch die linke Hälfte
PLPCMPA   LDA PLRRAM2
          LDX #1
          JSR PLPOSC1
```

Wer **zwischen zwei verschiedenen** Feuerkacheln steht, nimmt also den
doppelten Schaden: −6 TRE und −6 GES je Takt statt −3. Wer genau auf einer
steht, kommt mit der Hälfte davon. Das ist keine Nachlässigkeit, sondern
folgt daraus, daß die Figur 24 Pixel breit ist und zwei Kacheln überdeckt.

### `PLKOL0` — das Schwimmen

Greift **nur zu Fuß** (`SHAPE = 0`) und nur, wenn **beide** Kachelhälften
Bit 6 tragen, das Bit „unpassierbar":

```
PLKOL0  LDA SHAPE
        BNE PLKOL0X
        LDA PLRRAM1
        AND PLRRAM2
        AND #64
        BEQ PLKOL0X
```

| Wert | `CALCABI` | Änderung |
|---|---|---|
| Stärke | Index 0 | **−2** |
| Gesundheit | Index 2 | **−2** |
| Trefferpunkte | Index 3 | **−1** |

Damit ist belegt, was das Handbuch beobachtet: Stärkeverlust gehe „oft mit
einer gesundheitlichen Verschlechterung einher" — es sind dieselben drei
Zeilen Code. Der Abzug auf die Trefferpunkte setzt über `CALCABI` zugleich
`HITIRQFLG`, das **Aufflackern der Figur**. Verletzung durch Gelände und
Verletzung durch einen Gegner sehen für den Spieler absichtlich gleich aus.

**Die zwanzig Felder, auf denen das überhaupt möglich ist.** Wasser ist auf
der Weltkarte durchweg gesperrt — mit genau zwanzig Ausnahmen. Sie bilden
eine zusammenhängende Linie von 17/238 nach 24/247:

```
237 ~~~~~~~~~~##.....######
238 ~~~~~~~WWWW..##########
239 ~~~~~~~W~~~..#######~~~
240 ~~~~~~~W~~#########~~~~
241 ~~~~~~~W~~########~~~~~
242 ~~~~~~~W~~~~#####~~~~~~
243 ~~~~~~~WW~~~~###~~~~~~~
244 ~~~~~~~~WW~~~~~~~~~~~~~
245 ~~~~~~~~~WWW~~~~~~~~~~~
246 ~~~~~~~~~~~WWWW~~~~~~~~
247 ~~~~~~~~~~~~~~W...##~~~
      (Spalten 10–32; W = begehbares Wasser, ~ = gesperrt, # = Land)
```

Das ist eine **Furt zwischen zwei Inseln**. Wer kein Schiff hat, watet
hinüber und bezahlt mit Kraft, Gesundheit und Trefferpunkten — bei zehn
Feldern Weg und einer Wirkung alle zehn Spielminuten ein ernsthafter Preis.
Es ist der einzige Ort der Welt, an dem man zu Fuß ins Wasser kommt.

### `PLKOL1` — der Sumpf steckt an

```
PLKOL1  LDA ARTEFAKTS
        AND #%01000000      ; der Ring von Igaku schützt
        BNE PLKOL1X
        LDA SICKPTR
        BNE PLKOL1X         ; wer krank ist, wird nicht kränker
        LDA RANDOM
        CMP #64
        BCS PLKOL1X         ; 64 von 256: jedes vierte Mal
        LDA RESISTCTR
        SEC
        SBC #5
```

Jedes vierte Mal kostet der Sumpf **fünf Punkte Widerstandskraft**. Reicht
sie nicht mehr, wird `RESISTCTR` auf null gesetzt, `SICKPTR` auf 1 — man ist
krank — und `STATPRINT #5` meldet „IHR SEID KRANK". Bleibt die Kraft unter
zehn, kommt die Warnung aus `ICN5R2TXT` Stück 1: „IHR KÖNNTET ERKRANKEN".
Dieselbe Warnung zeigt Symbol 5 unter „GESUNDHEIT".

Artefakt-Bit 6 ist der **Ring von Igaku**. *Igaku* (医学) heißt Medizin.

### `PLKOL2` bis `PLKOL4` — die Strömung

Drei Einsprünge in denselben Code, über den alten Trick mit `DAT $2C`
(`BIT absolut` verschluckt die zwei folgenden Bytes):

```
PLKOL2  LDA #0
        DAT $2C
PLKOL3  LDA #2
        DAT $2C
PLKOL4  LDA #3
        LDX SOGCTR
        BEQ PLKOL4A
        BPL PLKOL4X         ; eine laufende Strömung wird nicht erneuert
PLKOL4A STA SOGFLG
        LDA #2
        STA SOGCTR
PLKOL4X JMP PLKOL0
```

`SOGFLG` bekommt 0, 2 oder 3, `SOGCTR` wird auf 2 gesetzt: **zwei erzwungene
Schritte**. `COMPMOVE` führt sie aus, und `LDX SOGFLG / INX` ergibt die
Richtung in der Zählweise von `JOYSTICK` (1 hoch, 2 runter, 3 links, 4
rechts) — also Norden, Westen, Osten.

Entkommen kann man:

```
COMPMOVE  ...
          JSR JOYSTICK
          DEX
          BMI COMPMOVEA     ; kein Steuerbefehl: es zieht weiter
          LDA RANDOM
          BMI COMPMOVEZ     ; mit Steuerbefehl: jedes zweite Mal frei
```

Wer gegensteuert, kommt **mit halber Wahrscheinlichkeit je Versuch** frei;
wer nichts tut, treibt die vollen zwei Schritte. Da alle Strömungsfelder
gesperrt sind, trifft das in der Praxis nur das **Schiff** — `PLKOL0` am
Ende läuft wegen `SHAPE ≠ 0` ins Leere, der Sog selbst aber wirkt.

Das beantwortet zugleich die Frage, was `COMPMOVE` erzwingt (Teil von A35):
die Meeresströmung.

### `PLKOL5` — das Feuer

```
PLKOL5  LDA ARTEFAKTS
        AND #%00100000      ; das Amulett von Hi schützt
        BNE PLKOL5X
        LDA #3 / LDX #3 / SEC / JSR CALCABI   ; −3 Trefferpunkte
        LDA #3 / LDX #2 / SEC / JSR CALCABI   ; −3 Gesundheit
```

Kein Zufall, keine Bedingung außer dem Artefakt: **−3 und −3, jedesmal.**
Mit 9453 Feuerfeldern auf der Weltkarte ist das die häufigste Gefahr des
Geländes. Und weil `CALCABI` bei Index 3 unter null nach `GAMEEND #3`
springt, ist das Handbuch wörtlich zu nehmen: Feuer „kann schnell zum Tode
führen".

Artefakt-Bit 5 ist das **Amulett von Hi**. *Hi* (火) heißt Feuer. Die
Autoren haben die Schutzwirkung in den Namen gelegt.

### `PLKOL6` — das Nichts

```
PLKOL6  LDA #4
        JMP GAMEEND
```

Kein Schaden, keine Warnung: Wer auf `VOID` steht, ist tot. `GAMEEND` setzt
alle Werte auf null und schreibt „IHR SEID" + Grund + „VERSTORBEN." Die
Gründe stehen in `GAMENDTXT`:

| Nummer | Text | Woher |
|---|---|---|
| 0 | „VERSTORBEN. / VERSUCHT ES ERNEUT..." | der gemeinsame Schluß |
| 1 | „AN ALTERSSCHWÄCHE" | das Alter |
| 2 | „IM KAMPF" | — |
| 3 | „VOR ENTKRÄFTUNG" | `CALCABI`, Trefferpunkte unter null |
| 4 | „IM NICHTS" | `PLKOL6` |
| 5 | „IM LAUFE DER ZEIT" | — |

Bemerkenswert: Wer im Feuer oder beim Schwimmen stirbt, stirbt **nicht** „im
Kampf", sondern „vor Entkräftung" — `CALCABI` meldet `GAMEEND #3`. Das
Gelände hat seine eigene Todesursache.

Und `GAMEEND` schlägt dabei den **Gong** (`LDA #9 / JSR SETVOICE1`),
denselben Klang, mit dem der Symbolmodus aufgeht.

### Was `PLKOLLFL` damit zu tun hat

`PLPOSCMP` steigt gleich zu Beginn aus, wenn `PLKOLLFL` null ist:

```
PLPOSCMPA  LDA PLKOLLFL
           BEQ PLPOSCMPZ
```

Das ist der Schalter, den `CHEAT3` umlegt. Wer im Testmenü der Autoren die
Kollisionen abschaltet, schaltet damit **auch alle Geländewirkungen ab** —
beides hängt an derselben Stelle. In unserem Testmenü gilt dasselbe, weil
wir die Prüfung an derselben Stelle führen.

---

## 5b. Das Schiff nimmt Schaden, und es sinkt ✅

Neben dem Gelände gibt es eine zweite Abnutzung, die nicht am Charakter
hängt, sondern am Fahrzeug. Sie steht ausführlich in
[Handel.md](Handel.md) beim Reparaturhändler; hier das Nötige, weil ihr
Ende den Wanderer ins Wasser setzt.

Jeder Stoß gegen Land zählt `SHPDAMCTR` um eins herunter, höchstens
einmal je Schritt. Nach elf Stößen steigt die Schadensstufe, der Zähler
beginnt von vorn: **ABGENUTZT**, dann **BESCHÄDIGT**, dann —

```
SHIPCHKB LDA #WASSER+64      ; Wasser MIT Sperrbit
         JSR LSHIPIN
         LDA #255
         STA SHIPPOS
```

— **ZERSTÖRT**. Das Schiff ist fort, und die Figur steht zu Fuß im
tiefen Meer. Damit greift `PLKOL0` aus Abschnitt 5a: alle zehn
Spielminuten −2 Stärke, −2 Gesundheit, −1 Trefferpunkt, bis Land kommt
oder nicht.

33 Stöße bis dahin, und man hört jede Stufe. Wer die Warnung überhört,
bezahlt es mit dem Schwimmen.

## 6. Der Startcharakter ✅

Die Anfangswerte stehen in `Referenzen/C64/Editor1a/chardat.beginner` — einer
Werteliste des Charaktereditors, die byteweise dem Charakterblock `CHDT`
entspricht (ab Offset 1).

| Wert | Start |
|---|---|
| Ort | Stadt 0, Position 243 / 271 |
| Zeit | **14:00 Uhr, 5. Tag im Monat des Hundes, Jahr 682** |
| Alter | **20 Jahre** |
| Waffe | Nr. 19 — bloße Hände |
| Rüstung | Nr. 8 — keine |
| Gold | **300** |
| STR / BEW / GES / TRE | **8 / 5 / 9 / 8** |
| WIT | **0** |
| Maximalwerte | **gleich den Startwerten** |
| Waffenkenntnisse | alle 0 |
| Sprüche | keine |
| `HUNGERCTR` | 24 Stunden |
| `SLEEPCTR` | 8 Stunden |
| `RESISTPTR` / `RESISTCTR` | 40 / 40 |

**Damit ist Frage A31 beantwortet** — und zwei Dinge werden erst dadurch
verständlich:

**Die Maximalwerte starten niedrig, nicht bei 48.** Ein neuer Charakter hat
Höchstwerte von 8, 5, 9 und 8. Die Obergrenze von 48 aus
[Kampfsystem.md](Kampfsystem.md) ist das absolute Limit, nicht der Startwert.
Dazwischen liegt das ganze Spiel. Gesteigert werden die Maxima durch **Rätsel** —
die Webseite nennt als Belohnungen genau Stärke, Geschick, Magie und Gesundheit.

Die Formel `MAXHTP = (GES + STR) / 2` geht auf: (9 + 8) / 2 = 8 ✅

**`MAXWIT` ist am Anfang 0.** Magie ist für einen neuen Charakter also
**vollständig gesperrt**. Erst wenn man beim Sensei „Zaubern" für 5.000 Gold
kauft, wird sie überhaupt möglich — und anschließend muss man den Magiewert
durch Rätsel aufbauen. Das macht Magie zum echten Spätspiel-Zweig und erklärt,
warum das Handbuch darüber schweigt.

Zum Vergleich enthalten die anderen Charakterdateien Testfiguren: `chardat.strong`
hat alle Werte auf 48, alle Sprüche, alle Rätsel gelöst und 65.535 Gold —
offensichtlich ein Entwicklertestcharakter.

---

## 7. Was das für die Neuimplementierung bedeutet

**Die Zustandsmechanik ist vollständig rekonstruiert.** Die Fragen A6 und A26 sind
beantwortet.

Was mir an diesem Teil auffällt: Die vier Zustände sind nicht nur Zeitdruck,
sondern bilden ein **Netz aus Folgekosten**. Krankheit senkt die Gesundheit,
Gesundheit begrenzt die Trefferpunkte, fehlende Trefferpunkte verhindern Kämpfe,
fehlende Kämpfe verhindern Erfahrung. Und jeder der vier Zustände schaltet
zugleich die Erholung ab, die ihn beheben würde.

Drei Dinge sollten unverändert übernommen werden:

1. **Die Versorgung ist Teil des Spiels, nicht Beiwerk.** Säcke, Reis, Wachhund
   und Badehaus sind nicht Komfort, sondern Voraussetzung.
2. **Der Wachhund als Zehnfach-Beschleuniger des Schlafs** ist die unauffälligste
   und zugleich stärkste Kaufentscheidung des Spiels.
3. **Die Ausnahme bei der Stummheit.** Sie zeigt, dass die Flüche bewusst immer
   heilbar bleiben sollten. Beim Nachbau darf keine Sackgasse entstehen.

Offen bleibt der genaue Wert von `ENDUPTR` und `RESISTPTR` zu Spielbeginn sowie
die Startwerte eines neuen Charakters (Frage A31).

## `GAMEEND`: was der Tod mitnimmt ✅

**Sitzung 22.** Das Spielende ist keine bloße Textausgabe. `GAMEEND`
räumt gründlicher auf, als man erwartet:

```asm
GAMEEND    PHA
           JSR ESTOP / JSR LOADSTOP    ; Klang und Nachladen aus
           LDA #255 / STA FREECHR      ; Durchdringung zurück
           LDA #0 / STA SHAPE / STA FREECTR
           LDX #7
GAMEENDC   STA MOMABIL,X               ; die acht Fertigkeiten
           DEX / BPL GAMEENDC
           STX ICONFLG
           ...
           LDA #9 / JSR SETVOICE1      ; Klang 9: der Gong
           ...
GAMEENDB   JSR WAITSTICK
GAMEENDA   JMP WARMSTART
```

**Die Fertigkeiten sind fort.** `MOMABIL` sind acht Bytes am Stück
(Ausdauer, Schwimmen, Verstecken, Infravision, Zauberkunde und drei
weitere, `LABEL.asm` 72–79). Wer stirbt, verliert, was er gelernt hat —
auch wenn er gleich darauf einen alten Spielstand lädt, denn der bringt
seine eigenen Werte mit.

### Der Fluch, der den Zeichensatz vertauscht

Eine Eigenheit zum Schluß:

```asm
GAMEENDIN  LDA CURSES
           AND #4
           BEQ GAMEENDB
           LDA #34 / LDY #8
           STA NTRACK / STY NSECTOR
           LDX #ZSRAM2< / LDY #ZSRAM2>
           LDA #1 / JSR NLOAD
```

Trägt man den dritten der vier Flüche, lädt das Spielende erst noch Spur
34, Sektor 8 nach `ZSRAM2` — das **Zeichensatz-RAM**. Dieser Fluch
vertauscht also den Zeichensatz (`SHOP14R2` ruft `CURSELOAD` mit `$CCA0`),
und zum Spielende wird der richtige zurückgeholt, damit der Abschiedstext
lesbar bleibt.

### Die vier Flüche

`SHOP14E` wählt beim Verfluchen eines der vier freien Bits aus
`ZWEIERPOT` und ruft die zugehörige Routine aus `SHOP14DAT`:

| Bit | Routine | Was sie tut |
|---|---|---|
| 0 | `SHOP14R0` | setzt `CURSETYP` nach `LEVEL`: 18, 22, 24 oder 27 |
| 1 | `SHOP14R1` | `RTS` — wirkt nur als Flag, nicht beim Setzen |
| 2 | `SHOP14R2` | lädt einen anderen Zeichensatz (`CURSELOAD`) |
| 3 | `SHOP14R3` | `RTS` — der Fluch ohne Morgen (`SUNSET`) |

Sind alle vier gesetzt (`AND #15 / CMP #15`), geschieht nichts mehr.

## `WARMSTART`: „WILLKOMMEN IN NIPPON"

Nach dem Knopfdruck beginnt das Spiel von vorn — mit dem Hauptmenü, nicht
mit einem neuen Charakter:

```
WILLKOMMEN IN NIPPON
ALTES SPIEL
NEUES SPIEL
```

Zwei Punkte, kein dritter: `NMENUFLG` trägt hier kein Abbruchbit. Und
`NEUES SPIEL` fragt zurück (`LDA #20 / JSR NORMTEXT` — „WOLLT IHR
WIRKLICH ?"), denn `NEWGAME` löscht mit `STA CHDT,X` den ganzen
Charakterblock.

Wer „ALTES SPIEL" wählt und dann doch nicht lädt, landet wieder im
Hauptmenü (`BCS MAINMENU`), nicht im Spiel. An der Wahl führt kein Weg
vorbei.

## Die zehn Stände ✅

`LEVELTXT` in TEXTE.asm nennt sie, der Endbuchstabe trägt jeweils Bit 7
als Textende:

| Stand | Name | ab Erfahrung |
|---|---|---|
| 0 | ETA | 0 |
| 1 | AKINDO | 1024 |
| 2 | ARTISAN | 2048 |
| 3 | GAKUSHO | 3072 |
| 4 | RONIN | 4096 |
| 5 | SAMURAI | 5120 |
| 6 | GOKENIN | 6144 |
| 7 | HATAMOTO | 7168 |
| 8 | DAIMYO | 8192 |
| 9 | SHOGUN | 9216 |

Die Rechnung ist denkbar knapp:

```asm
LEVELCHK  LDA EXPCTR+1    ; das obere Byte der Erfahrung
          LSR
          LSR             ; durch vier
          CMP #10
          BCC LEVELCHKB
          LDA #9          ; beim Shogun ist Schluß
LEVELCHKB STA LEVEL
```

Also `LEVEL = min(9, Erfahrung >> 10)`. `DISPLAY` ruft `LEVELCHK` bei
jedem Bildaufbau; der Stand wird nie gespeichert, sondern immer neu
ausgerechnet.

### Was der Stand bewirkt: fast nichts

Das ist der eigentliche Befund. `LEVEL` wird im gesamten Programm an
**zwei** Stellen gelesen:

1. `ICON5R1` — die Statusanzeige holt damit den Namen aus `LEVELTXT`.
2. `SHOP14R0` — der erste Fluch des Rätsels wählt damit den Verfolger.

Keine Preise, keine Türen, keine Kampfboni. Der Stand ist ein **Titel**,
sonst nichts.

### Die Ausnahme, und sie ist eine Strafe

```asm
SHOP14R0  LDX LEVEL
          CPX #4
          BCC SHOP14R0A
          LDX #3
SHOP14R0A LDA SHP14R0DT,X
          STA CURSETYP
SHP14R0DT DAT 18,22,24,27
```

18, 22, 24, 27 sind Gegnernummern: **Riesen, Behemoth, Harpie, Tatsu**.
`CURSETYP` landet beim nächsten Kartenwechsel in `FIXENEMY`, und das
hebelt das Auswürfeln aus:

```asm
SETENEMY  LDA FIXENEMY
          BPL SETENEMYA   ; steht einer fest, dann der - ohne Wurf
          JSR GETETYP
SETENEMYJ BCS SETENEMYC
```

Der Verfluchte trifft also nicht nur gelegentlich auf diesen Gegner —
er trifft auf **keinen anderen mehr**. Und welcher es wird, sagt sein
Stand: ETA bekommt die Riesen, ab GAKUSHO ist es immer der Tatsu. Die
einzige Wirkung des Aufstiegs im ganzen Spiel ist, daß die Strafe
schlimmer ausfällt.

### Die Begegnungsrate hängt nicht am Stand

Ein feiner Unterschied, der leicht zu übersehen ist. `SETMENEMY` rechnet
dieselbe Division — aber ohne den Deckel:

```asm
SETMENEMY LDA EXPCTR+1
          LSR
          LSR
          STA MOMTYP
          ...
          LDA SETMENDAT,Y
          BEQ SETMENEMX
          SEC
          SBC MOMTYP
          CMP RANDOM
```

Wer über die 9216 Punkte des Shogun hinauskommt, bleibt Shogun, trifft
aber weiter zunehmend auf stärkere Gegner. Der Titel steht still, die
Welt nicht.

## Verschleiß: Sack und Wachhund ✅

Zwei gekaufte Dinge halten nicht ewig. Beide prüfen dasselbe Zufallsbyte gegen
240, treffen also in einem von sechzehn Fällen — der Sack täglich, der Hund
monatlich:

```asm
CLOCKE1    JSR SACKCHK ;TAG
CLOCKE2    JSR DOGCHK  ;MONAT
```

### Der Sack reißt — und alles Essen ist hin

```asm
SACKCHK    LDA RANDOM
           CMP #240
           BCC SACKCHKX
           LDA SACK
           BEQ SACKCHKX
           DEC SACK
           BNE SACKCHKB
           LDX #5
           LDA #0
SACKCHKA   STA FOOD,X       ; alle sechs Nahrungsplaetze
           DEX
           BPL SACKCHKA
```

Das ist die härtere der beiden Strafen: Mit dem letzten Sack verdirbt die
**ganze Nahrung**, alle sechs Plätze ab `FOOD`. Wer zwei Säcke hat, verliert
nur einen und behält sein Essen; wer gar keinen hat, kann nichts verlieren.

### Der Hund läuft weg

```asm
DOGCHK     LDA RANDOM
           CMP #240
           BCC DOGCHKX
           LDA WATCHDOG
           BEQ DOGCHKX
           DEC WATCHDOG
```

Im Schnitt sechzehn Monate, dann ist er fort — und mit ihm der ruhige Schlaf,
den `ASLEEP` an ihm festmacht.

