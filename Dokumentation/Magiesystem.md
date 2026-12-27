# Magiesystem, Zeit und Regeneration

Rekonstruiert aus `SourceA/ICONS.asm`, `PROCS.asm` und `TEXTE.asm`.
Ergänzt [Kampfsystem.md](Kampfsystem.md).

Stand: Sitzung 3, 2026-11-16

---

## 1. Magie läuft über den Wert `WIT` ✅

`MOMWIT` ist zugleich Magiepunktevorrat. Jeder Zauber kostet davon, abgezogen über
dieselbe Routine `CALCABI`, die auch Schaden verrechnet.

**Reicht der Vorrat nicht, wird `WIT` auf 0 gesetzt** und eine Fehlermeldung
ausgegeben — der Versuch kostet also den gesamten Rest. Das ist eine harte Regel,
die im Handbuch nicht steht.

### Regeneration ✅

```
Um 4:00 Uhr morgens:  MOMWIT = MAXWIT
```

Magie regeneriert **nicht fortlaufend**, sondern wird einmal täglich bei
Tagesanbruch vollständig aufgefüllt. Bei einem bestimmten Fluch (`CURSES` Bit 3)
entfällt die Auffüllung.

🟡 Kurios: Die Routine heißt `SUNSET`, wird aber bei Sonnenaufgang aufgerufen —
dort, wo die Nachtdarstellung endet. Vermutlich ein Überbleibsel aus der
Entwicklung.

---

## 2. Die zehn Zaubersprüche ✅

Namen aus `SPELLIST` in `TEXTE.asm`, Kosten aus `ICON9DAT`, Wirkung aus den
Routinen `SPELL0`–`SPELL9`.

| Nr. | Name | Kosten | Wirkung |
|---|---|---|---|
| 0 | **Saimuji** | 10 | Hypnose. Nur in Städten. Setzt `CHARMFLG` und geht direkt ins Gespräch über. |
| 1 | **Yukuri** | = Stundenzahl | Zeit vorstellen. Abgefragt wird eine Stundenzahl, höchstens der aktuelle `WIT`-Wert; genau so viele Punkte kostet es. |
| 2 | **Kajiboru** | 10 / 30 / 4 / 10 | Lädt eines von vier Artefakten auf, höchstens bis Ladung 5. |
| 3 | **Kamban** | 10 | **Schild: völlige Unverwundbarkeit.** Im Kampf wird jeder Treffer wirkungslos. |
| 4 | **Naosu** | 5 | Heilung: je **4 bis 11 Punkte** auf STR, DEX, HLH und TRE. |
| 5 | **Tsuranuku** | je nach Gelände | Durchschreiten: erlaubt 4 Felder weit das Betreten eines sonst unpassierbaren Geländes. Die Kosten stehen je Geländeart in `ZSCASTDAT`. |
| 6 | **Mukeru** | 2 | Stimmt alle Gegner auf dem Bildschirm um. Nicht im Kampf und nicht in Städten. |
| 7 | **Mosha** | 15 | Spiegelbild als Köder. Der teuerste Spruch. Nicht in Städten. |
| 8 | **Kyofu** | 5 | Furcht: setzt `FEARFLG`, die Gegner fliehen. 🟡 |
| 9 | **Deguchi** | 10 | Verlässt die Stadt sofort. Nicht in Stadt Nr. 38 — dort ist der Ausgang gesperrt. 🟡 |

**Abweichung:** `Referenzen/Daten/spells.xml` führt **elf** Sprüche auf, der
Quelltext kennt **zehn**. `Technische Doku/Berge, Spells, Artifacts.TIF` nennt
ebenfalls **zehn**, und `Referenzen/Zaubersrpüche/` enthält **zehn** Symbole.
Damit steht es 3 : 1 für zehn; `spells.xml` ist die Ausnahme. ✅

### Zaubern geht in zwei Schritten ✅

Es gibt nicht ein Symbol für Magie, sondern **zwei**, und das ist Absicht:

```
ICON8     ...                  ; "Spruch wählen"
          LDA #10
          JSR NMENU
          CMP #10
          BCS ICON8X
          STA MOMSPELL         ; merken, nicht wirken
```

`ICON9` („Zaubern") führt aus, was in `MOMSPELL` liegt — und tut nichts,
wenn dort nichts liegt (`LDX MOMSPELL / BMI ICON8X`). Wer im Kampf steht,
hat den Spruch längst gewählt und braucht einen einzigen Druck. Das Menü
blendet mit `NMENUWPTR` aus, was man nicht kann; die Maske ist `SPELLS`.

Beides hängt am **Spruchbuch**: `ICONCHKB` gibt Symbol 8 erst frei, wenn
`ARTEFAKTS+1` Bit 0 gesetzt ist.

Der Preis wird **vor** der Wirkung abgebucht, und wer nicht zahlen kann,
hat nichts ausgerichtet und nichts verloren:

```
ICON9     LDA ICON9DAT,X
          BMI ICON9A           ; 255: der Spruch rechnet selbst ab
          LDX #4               ; sonst WIT
          SEC
          JSR CALCABI
          BCC ICON9A
ICON9IN   ... ICON9TXT         ; "IHR SEID ZU SCHWACH"
```

Die 255 in `ICON9DAT` heißt also nicht „unbezahlbar", sondern „der Preis
steht noch nicht fest": *Yukuri* kennt ihn erst nach der Stundenzahl,
*Kajiboru* erst nach dem Artefakt, *Tsuranuku* erst nach der Kachel.

### Keine Wirkung übersteht die volle Stunde ✅

`CLOCKE0` — der Stundentakt — arbeitet sechs Dinge ab, und `SPELLSOFF`
ist das letzte davon:

```
CLOCKE0   JSR PLRSLEEP
          JSR PLRHUNGER
          JSR PLRTSTR
          JSR HITREST
          JSR PLRSICK
          JMP SPELLSOFF
```

```
SPELLSOFF LDA #0
          STA SPELLCTR+8       ; Kyofu
          STA FEARFLG
          STA SPELLCTR+1       ; Yukuri
          STA SPELLCTR+3       ; Kamban
          LDA #1
          STA SLOWSPEED
          ...                  ; Spiegelbild weg, Klang aus
```

Darum setzen *Kamban*, *Mosha* und *Kyofu* als letzte Handlung `MINUTE`
auf null (`SPELL3X LDA #0 / STA MINUTE`): So bekommen sie eine **ganze**
Stunde statt des Restes der laufenden. Ein Schild, den man um 10:59
spricht, hielte sonst eine Minute.

Die Bezauberung läuft anders: Sie steht nicht in `SPELLSOFF`, weil
`ICON3` den Merker selbst löscht, sobald das Gespräch vorbei ist — an
sechs Stellen, in jedem Ausgang.

🟡 **Eine Beobachtung ohne Beleg:** `SPELLSOFF` setzt `SLOWSPEED` auf
eins zurück, und `MOVENEMY` benutzt den Wert als Taktteiler für die
Gegner. Ein Spruch, der die Gegner verlangsamt, läge nahe — nur setzt
ihn keine der zehn Routinen je höher. Nach der Lehre aus A39 sage ich
nicht „es gibt ihn nicht", sondern: Ich habe in beiden Quellbänden
keine schreibende Stelle außer der Rücksetzung gefunden.

### `ZSCASTDAT`: was es kostet, durch etwas hindurchzugehen ✅

*Tsuranuku* ist der einzige Spruch, dessen Preis am Gelände hängt. Die
Tabelle liegt bei `$03B0`, vierzig Byte hinter `ZSKOLDAT`, und wird
mit demselben Block von **Spur 35, Sektor 7** geladen. Ausgelesen:

| Kosten | Gelände |
|---|---|
| 5 | Land |
| 10 | Winterland, Sumpf, alle neun Feuerkacheln, alle Pässe |
| 15 | Hügel, Baum, Palme |
| 20 | Berge, Winterberge, Brücken, alle neun Waldkacheln |
| 40 | Burg, Schloß, Schrein, Schule, Einsiedler, Stadt, Dorf |
| 45 | **Fuji**, alle sechs Kacheln |
| 255 | Wasser, Schiff, Schädel, Pferd, Zeittore, VOID, BLANK |

Die Ordnung ist eine Aussage über die Welt: Durch den heiligen Berg zu
gehen kostet am meisten, durch gebaute Mauern mehr als durch gewachsenen
Fels, und durch Wasser führt kein Spruch — 255 ist mehr, als ein Mensch
je an Weisheit hat, also schlägt `CALCABI` dort immer fehl.

**Freigegeben wird eine Kachelart, kein Feld.** `FREECHK` vergleicht die
Nummer, nicht den Ort:

```
FREECHK   AND #63
          TAX
          CPX FREECHR
          BNE FREECHKB
          LDY FREECTR
          BEQ FREECHKB
          DEC FREECTR
          CLC                  ; durch
FREECHKB  LDY #255
          STY FREECHR          ; sonst erlischt es
```

Wer sich durch den Berg zaubert, kommt also vier Schritte weit durch
**Berge** — ein ganzes Massiv, wenn es sich trifft. Betritt er aber
etwas anderes, erlischt die Freigabe auf der Stelle, auch wenn noch
Schritte übrig wären. Derselbe Mechanismus trägt das Schwimmen:
`ICON10` setzt `FREECHR` auf Wasser und `FREECTR` auf 255.

### Die Beschreibungen der Autoren ✅

Dieselbe Quelle gibt zu jedem Spruch eine knappe Wirkungsangabe — und zu
sieben von ihnen eine **Weltposition**, also den Fundort der Schriftrolle:

| Nr. | Spruch | Englisch | Xp | Yp | Wirkung laut Autoren |
|---|---|---|---|---|---|
| 0 | Saimuji | Charm | 88 | 478 | Angesprochene Person gibt alle Informationen preis |
| 1 | Yukuri | Slow | 338 | 308 | verlangsamt Gegner |
| 2 | Kajiboru | Fireball | 422 | 68 | Ungelenkter Schuß |
| 3 | Kamban | Shield | 604 | 612 | Gegnerische Schußwaffen prallen ab |
| 4 | Naosu | Heal | 506 | 470 | Schwacher Heal (Restore von Hitpoints) |
| 5 | Tsuranuku | Pass | 440 | 844 | Character kann durch Hindernisse gehen |
| 6 | Mukeru | Turn | 87 | 46 | Angriffsbit invertieren |
| 7 | Mosha | Mag. Mirror | 142 | 238 | Feinde greifen Spiegelbild an |
| 8 | Kyofu | Fear | 74 | 602 | **Alle Personen flüchten** |
| 9 | Deguchi | Leave | — | — | Exit aus Stadt/Dungeon |

**Die Fundorte sind damit doppelt belegt.** Die Xp/Yp der Autoren
stehen in halben Feldern und sind genau das Doppelte der Werte aus
`spruchorte` in `welt.json` — 88/478 gegen 44/239, 338/308 gegen
169/154, und so fort für alle neun, die der Zettel nennt. Zugleich
ist damit die **Zuordnung über den Index** gesichert: Der wievielte
Spruch, der wievielte Fundort. Die Spruchseiten der Webseite zeigen
den Ort auf dieser Grundlage.

Für **Deguchi** nennt der Zettel keinen Ort, `welt.json` aber Feld
77/229. Hier gilt der Quelltext ([E-002](Entscheidungen.md)).

Zwei Punkte sind damit geklärt:

- **Frage A24 (Kyofu):** „Alle Personen flüchten" — `FEARFLG` lässt die Gegner
  fliehen, nicht kämpfen. ✅
- **Kajiboru** steht auf dem Zettel als „Fireball". Das ist überholt: Der
  Spruchtext im Spiel (siehe unten) beschreibt ausdrücklich das Übertragen
  von Zauberkraft auf Artefakte, genau wie der Quelltext. Der Zettelname ist
  ein früher Entwurf. ✅

🟡 Zwei Abweichungen zur Spalte „Kosten" oben: Die Autoren nennen Yukuri
„verlangsamt Gegner", der Quelltext stellt die Zeit vor. Auch hier gilt der
Quelltext — aber der Name *Slow* erklärt, woher die Zeitmechanik kommt.

### Wirkungsdauer ✅

Die Routine `SPELLSOFF` läuft **zu jeder vollen Stunde** und beendet:

- Kamban (Schild)
- Kyofu (Furcht)
- Yukuri
- Mosha (Spiegelbild)

Anhaltende Zauber wirken also **höchstens bis zur nächsten vollen Spielstunde** —
im Zweifel nur wenige Minuten. Das ist eine wichtige Balance-Eigenschaft: Der
Unverwundbarkeitszauber ist dadurch kein Allheilmittel. Kamban setzt beim Wirken
zusätzlich `MINUTE = 0` und schenkt sich damit selbst eine volle Stunde.

### Sprüche erlernen 🟡

Sprüche werden beim **Suchen** gefunden (Symbol 17), als Schriftrollen. Dazu muss
ein bestimmtes Artefakt vorhanden sein (`ARTEFAKTS+1`, Bit 0). Die bekannten
Sprüche stehen als Bitmaske in `SPELLS` (2 Bytes, 10 Bits).

Gezaubert wird zweistufig: Symbol 8 **wählt** einen Spruch aus den bekannten aus
und zeigt seinen Text, Symbol 9 **wirkt** ihn.

---

## 3. Die acht Artefakte als Magiequelle ✅

`ARTEFCTR` führt je Artefakt eine Ladung. Bei Tagesanbruch (`SUNSET`, um
4 Uhr) werden sie aufgefüllt, aber nur bis zu einem festen Grundwert —
und nur bis dorthin: Wer mehr hat, behält es.

```
ARTEFSET  LDX #7
ARTEFSETA LDA ARTEFSTDT,X
          CMP ARTEFCTR,X
          BCC ARTEFSETB      ; schon mehr: so lassen
          STA ARTEFCTR,X
```

| Artefakt | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| Tägliche Ladung (`ARTEFSTDT`) | 5 | 1 | 10 | 5 | **0** | **0** | **0** | 3 |

> **Berichtigung (Sitzung 22).** Hier stand, die Artefakte 4, 5 und 6
> müßten mit *Kajiboru* geladen werden, weil sie sich nicht von selbst
> aufladen. Das stimmt nicht: Der Spruch lädt **nur die ersten vier**
> (`LDA #4 / JSR NMENU / CMP #4 / BCS SPELL2X`). Die drei bekommen
> deshalb keine Ladung, weil sie **gar keine brauchen** — das Amulett
> und der Ring wirken ununterbrochen, und die drei Räder wirken im
> Augenblick des Findens. Eine Null in dieser Tabelle heißt nicht
> „schwer zu laden", sondern „kein Verbrauchsgegenstand".

Artefakt 7 treibt den **Teleport** an (Symbol 11).

### Die zehn Artefakte mit Wirkung ✅

`Technische Doku/Berge, Spells, Artifacts.TIF` listet **zehn** Artefakte, nicht
acht — `ARTEFCTR` führt nur für die ersten acht eine Ladung, die letzten beiden
sind Besitz ohne Verbrauch.

**Die Namen sind seit Sitzung 20 quelltextbelegt.** `ARTEFLIST` in `TEXTE.asm`
führt sie in der Form, in der das Spiel sie ausgibt — im vierten Fall, weil der
Satz „IHR FINDET …" lautet:

> DEN STEIN VON TOSHI · DIE PERLE VON KI · DIE FLÖTE · DEN SPIEGEL DER ERDE ·
> DREI RÄDER AUS STEIN · DAS AMULET VON HI · DEN RING VON IGAKU ·
> DIE KRISTALLKUGEL · DAS SPRUCHBUCH · EINE INSCHRIFT

**Damit ist Frage C4 beantwortet:** Das Artefakt heißt **„DAS AMULET VON HI"**.
Abweichend von der Autorentabelle nennt der Quelltext das vierte Artefakt
**„drei Räder aus Stein"**, nicht „Rad der Zeit".

| Nr. | Artefakt | Xp | Yp | Wirkung |
|---|---|---|---|---|
| 0 | Stein von Toshi | 0 | 0 | Schaltet die Schattierung aus (5× am Tag) |
| 1 | Perle von Ki | — | — | **Räumt alle Feinde vom Feld** (1× am Tag) |
| 2 | Flöte | — | — | Zeigt die Richtung zur nächsten Stadt (10×) |
| 3 | Spiegel der Erde | — | — | Zeigt die momentane X/Y-Position an (5×) |
| 4 | Drei Räder aus Stein | — | — | Stellt beim Finden die Zeit (`TIMESET`) |
| 5 | Amulet von Hi | 188 | 350 | **Durch Feuer gehen** (dauernd) |
| 6 | Ring von Igaku | 270 | 178 | **Durch Sumpf gehen** (dauernd) |
| 7 | Kristallkugel | 354 | 578 | **Teleporter**, Symbol 11 (3× am Tag) |
| 8 | Spruchbuch | — | — | **Ermöglicht Zaubern** (dauernd) |
| 9 | Inschrift | — | — | Hinweis auf die Zeremonie am Ziel |

### Vier sind Werkzeuge, sechs sind es nicht ✅

Die Zehn zerfallen in drei Gruppen, und der Quelltext zieht die Grenzen
scharf.

**Vier liegen unter Symbol 15 „Benutzen" (`ICON16`).** Das Menü zeigt
genau vier Einträge, und was darüber hinaus gewählt würde, fällt durch:

```
ICON16    ...
          LDA #4
          JSR NMENU
          CMP #4
          BCS ICON16X        ; mehr als vier gibt es nicht
          TAX
          ASL
          TAY
          LDA ARTEFCTR,X
          BEQ ICON16PR       ; "DAS ARTEFAKT IST OHNE ENERGIE"
          DEC ARTEFCTR,X     ; eine Ladung weniger
ICON16JMP JSR ICON16R0       ; die Sprungadresse wurde eingesetzt
```

| Wahl | Artefakt | Routine | Was geschieht |
|---|---|---|---|
| 0 | Stein von Toshi | `ICON16R0` | `SHADEFL = 255`, die Karte ohne Sichtschatten, bis man drückt |
| 1 | Perle von Ki | `ICON16R1` | Klang 11, `ESTOP`: alle acht Gegnerplätze auf 255 — das Feld ist leer |
| 2 | Flöte | `ICON16R2` | Klang 13, rechnet Richtung und Abstand zu den Städten (`KRAMP`, `KRAMX`, `KRAMY`) |
| 3 | Spiegel der Erde | `ICON16R3` | Nennt den Stadtnamen, oder draußen die beiden Koordinaten |

Das Symbol erscheint nur, wenn man wenigstens eines davon hat —
`ICONCHKG` prüft `ARTEFAKTS AND #%00001111`, also genau die unteren vier
Bits.

**Die Kristallkugel hat ein eigenes Symbol.** `ICON11` ist der Teleport
(Symbol 11), und er zählt seinen Vorrat an derselben Stelle:
`LDA ARTEFCTR+7 / BNE ICON11I / JMP ICON16PR` — dieselbe Meldung „ohne
Energie". Danach stellt man vier Ziffern ein, wie bei einer
Zahleneingabe. Freigeschaltet wird das Symbol von `ICONCHKD`:
`LDA ARTEFAKTS / BPL` prüft Bit 7, und `MAPFLG` muß null sein — in der
Stadt teleportiert niemand.

**Zwei wirken, ohne daß man sie anfaßt.** Das Amulett von Hi (Bit 5)
und der Ring von Igaku (Bit 6) werden von `PLKOL5` und `PLKOL1`
abgefragt, also mitten in der Geländeprüfung. Sie haben keinen Zähler
und kein Symbol; man trägt sie, und das Feuer oder der Sumpf läßt einen
in Ruhe ([Zustaende.md](Zustaende.md), Abschnitt 5a).

**Das Spruchbuch ist ein Schlüssel.** `ICON17B` prüft sein Bit, bevor
ein gefundener Spruch überhaupt ins Buch kommt:

```
ICON17B   LDA ARTEFAKTS+1
          LSR
          BCC ICON17BA       ; kein Spruchbuch: der Fund verfällt
```

Dasselbe Bit schaltet `ICONCHKB` das Symbol 7 („Spruch wählen") frei.
Ohne das Buch kann man Schriftrollen finden, so viele man will — sie
nützen nichts.

**Die drei Räder und die Inschrift sind Rätselteile.** Die Räder werden
gar nicht erst aufgenommen: `ICON17A CPX #4 / BNE ICON17AC / JMP
TIMESET` — wer sie findet, stellt damit die Zeit. Und die Inschrift ist
die einzige, die man **mehrfach** finden darf (`CPY #9 / BCC ICON17X`
läßt nur Nummern unter 9 am Doppelfund scheitern); sie ist der
Hinweistext zur Schlußzeremonie, den `ICON6C` zusammen mit allen sechs
Zeitbergen (`MOUNTAINS AND 63 = 63`) abfragt.

### Aufladen: der Spruch *Kajiboru* ✅

`SPELL2` zeigt dasselbe Vierermenü und verlangt **Weisheit**:

```
SPELL2DAT DAT 10,30,4,10
```

| Artefakt | Stein von Toshi | Perle von Ki | Flöte | Spiegel der Erde |
|---|---|---|---|---|
| Kosten an `WIT` | 10 | **30** | 4 | 10 |

Der Preis folgt dem Nutzen: Die Perle, die ein Feld leerräumt, kostet
das Siebenfache der Flöte. Reicht die Weisheit nicht, springt es nach
`ICON9IN` — der Spruch mißlingt.

Gelingt er, steigt der Zähler um **eins**, und mehr als fünf nimmt kein
Artefakt auf:

```
SPELL2A   LDA ARTEFCTR,X
          CMP #5
          BCS SPELL2X        ; voll
          INC ARTEFCTR,X
```

Das ergibt ein geschlossenes Bild: Die Flöte hat von selbst zehn
Ladungen und läßt sich nicht über fünf aufladen — wer sie leert, muß
auf den Morgen warten. Die Perle hat nur eine, läßt sich aber bis fünf
treiben, wenn man 150 Punkte Weisheit dafür ausgibt. Der Spruch ist
kein Ersatz für den Tagesanbruch, sondern ein Vorrat für den Notfall.

Das klärt mehrere Fäden auf einmal:

- **Artefakt 8, das Spruchbuch, schaltet die Magie frei.** Das ist das
  `ARTEFAKTS+1`-Bit, von dem das Finden von Schriftrollen abhängt — und
  vermutlich die Antwort auf **Frage A33** (wo `MAXWIT` gesetzt wird). 🟡
- **Artefakt 9, die Inschrift, ist die Siegbedingung.** `ICON6C` prüft genau
  dessen Bit (`ARTEFAKTS+1 AND %00000010`), bevor am Zielort die Brücke
  erscheint. Es ist das einzige der zehn Artefakte, das zum Gewinnen nötig ist
  → [Originalanalyse.md](Originalanalyse.md), Abschnitt 5b. ✅
- **Artefakte 5 und 6** erklären die Geländeschäden aus
  [Zustaende.md](Zustaende.md): Feuer und Sumpf sind genau die beiden
  Geländearten, gegen die es ein Artefakt gibt.
- `Artefakt 9` liegt auch auf der Kartendiskette als eigener Block
  (Spelltexte, 33/8 ff.: „1 Block/Spell, 1 Block Artef. 9").

### Die sechs Zeitberge ✅

Aus derselben Quelle. Sie sind die `MOUNTAINS` aus dem Charakterblock:

| Nr. | Name | Xp | Yp | Datum | Tierzeichen |
|---|---|---|---|---|---|
| 0 | Dungeon of Swamp | 271 | 306 | 24.12.560 | Keiler |
| 1 | Dungeon of Rocks | 43 | 458 | 7.7.777 | Pferd |
| 2 | Dungeon of Light | 131 | 572 | 8.4.635 | Hase |
| 3 | Dungeon of Wood | 499 | 636 | 25.5.538 | Drache |
| 4 | Dungeon of Ice | 161 | 878 | 1.1.512 | Ratte |
| 5 | Dungeon of Fire | 207 | 1012 | 31.12.682 | Keiler |

Jeder Zeitberg hat ein **festes Datum** und ein Tierzeichen.

**Der Quelltext bestätigt die Tabelle der Autoren Byte für Byte** (Sitzung 20).
In `ICONS.asm` steht sie als `ICON6BDAT`, vier Bytes je Berg — Tag, Monat und
das Jahr als 16-Bit-Wert:

```asm
;MONAT UND TAG MINUS 1
ICON6BDAT       DAT 23,11,560
                DAT 6,6,777
                DAT 7,3,635
                DAT 24,4,538
                DAT 0,0,512
                DAT 30,11,682
```

Der Kommentar der Autoren erklärt den Versatz: `TAG` und `MONAT` zählen intern
ab null. 23/11 ist also der **24. Tag im zwölften Monat** — dem Monat des
Keilers. Alle sechs Daten und alle sechs Tierzeichen stimmen mit der
Autorentabelle überein.

### Wie ein Zeitberg geweiht wird ✅

Das geschieht mit **Symbol 6 (Meditieren)**, dem sitzenden Buddha. `ICON6B`
prüft der Reihe nach:

1. `SEARCHEXE` muss am Standort eine Bergkachel melden (Code 2).
2. Das `MOUNTAINS`-Bit des Berges darf noch nicht gesetzt sein — sonst
   „DIESE STÄTTE IST SCHON GEWEIHT."
3. Alle vier Datumsbytes müssen mit `TAG`, `MONAT` und `JAHR` übereinstimmen.

Stimmt das Datum nicht, kommt: **„IHR SEID AM RICHTIGEN ORT ZUR FALSCHEN
ZEIT."** Stimmt es, wird das Bit gesetzt und das Spiel antwortet:

> IHR WEIHT DEN BERG — IM TIEFSTEN SÜDEN BEGINNT EIN SPROSS DES LEBENSBAUMES
> WIEDER ZU KEIMEN..

### Der Zeitsprung: „drei Räder aus Stein" ✅

**Damit ist Frage A28 beantwortet.** Das vierte Artefakt, die **drei Räder aus
Stein**, ist kein Gegenstand, sondern eine ortsfeste Einrichtung: Wer dort
sucht, landet in `TIMESET` und darf **Jahr, Monat und Tag frei eingeben** (das
Jahr bis 9999). Eine Rückfrage lässt sich verneinen, dann wird das alte Datum
zurückgeschrieben.

Entscheidend ist, was `TIMESET` mit dem Alter macht. Es merkt sich vor dem
Sprung das **Geburtsjahr**:

```asm
                LDA JAHR
                SEC
                SBC AGE
                STA TALKSPR     ; Geburtsjahr
```

und berechnet danach das Alter neu — `AGE = neues JAHR − Geburtsjahr`. Drei
Fälle enden tödlich (`GAMEEND` mit Code 5, „IM LAUFE DER ZEIT"):

- das Ergebnis läuft unter (man landet **vor der eigenen Geburt**),
- das hohe Byte ist belegt (über 255 Jahre),
- das Alter erreicht **80**.

Damit ist die Reichweite eines Sprungs **das eigene Geburtsjahr plus 79 Jahre**
— und genau hier greifen die Dienste des Heilers. „Altern lassen" schiebt das
Geburtsjahr nach hinten und öffnet die Vergangenheit, „verjüngen" schiebt es
nach vorn und öffnet die Zukunft.

🟡 Daraus folgt eine Spielweise, die der Quelltext nahelegt, aber nicht
ausspricht: Die sechs Bergdaten spannen 512 bis 777, also 265 Jahre — mehr als
eine Lebensspanne. Man muss sich **in Etappen** durch die Jahrhunderte
hangeln, an jeder Station erst das Alter verschieben und dann weiterspringen.
Wer vom Startjahr 682 aus direkt das Jahr 512 anspringt, stirbt.

---

## 3a. Die Spruchtexte des Spiels ✅

Jeder Spruch hat einen eigenen **Schriftrollentext**, den man beim Finden
liest. Er liegt auf der Kartendiskette ab **Spur 33, Sektor 8** — elf Blöcke,
je einer pro Spruch. Der erste Block ist leer; ausgeliefert wurden zehn Texte.
Vollständig in [Texte/spruchtexte.txt](Texte/spruchtexte.txt).

Die Texte ergänzen und berichtigen die Wirkungstabelle:

| Spruch | Was der Text sagt, das wir noch nicht wussten |
|---|---|
| **Saimuji** | „DIE MAGIE ERSCHRECKT ANDERE STADTBEWOHNER" — Hypnose hat einen **Preis**: die Umstehenden reagieren. |
| **Yukuri** | „BEDENKT WOHL, DAß IHR DABEI EBENFALLS ÄLTER, HUNGRIGER UND MÜDER WERDET." Die vorgestellte Zeit **vergeht wirklich**. |
| **Kajiboru** | „ZAUBERKRAFT AUF ANDERE ARTEFAKTE ÜBERTRÄGT … DANN WERDET IHR SCWÄCHER." Bestätigt den Quelltext gegen den Zettel. |
| **Kamban** | „UM DIE VOLLE WIRKUNG ZU ERZIELEN, RUFT WÄHREND DES KAMPFES DAS WORT **'YAKIJOK'**" |
| **Naosu** | „ERNEUERT ABGETRENNTE GLIEDMAßEN (AUßER DEM KOPF)… NICHT SO STARK WIE EIN KRÄUTERTRANK EINES DOKTORS." |
| **Tsuranuku** | „EINE GEWISSE KRAFT IN EINER OPFERSCHALE DEN GÖTTERN ÜBERLASSEN" — das sind die Kosten je Geländeart aus `ZSCASTDAT`. |
| **Mukeru** | „ER KEHRT ABER AUCH GLEICHZEITIG FREUNDE ZU FEINDEN UM." Das Angriffsbit wird **invertiert**, nicht gesetzt. |
| **Mosha** | „DAS ZIEHEN EINER WAFFE BRICHT DIE ILLUSION UND ENTLARVT DEN ZAUBERER." |
| **Kyofu** | „JEDER WIRD VERSUCHEN SICH VON DER QUELLE FORTZUBEWEGEN" — bestätigt A24. |
| **Deguchi** | „AUS EINER STADT ODER AUS DEN TIEFEN EINER HÖHLE HERAUS. DIE MACHT REICHT NICHT UM DAS LAND NIPPON ZU VERLASSEN." |

🟡 **„SCWÄCHER"** steht wirklich so in den Daten — ein Tippfehler der Autoren,
kein Entschlüsselungsfehler (geprüft an den Rohbytes).

### Das Zauberwort `YAKIJOK` 🟡

Der Kamban-Text fordert auf, im Kampf ein Wort zu **rufen**. Das ist der
einzige Ort im ganzen Spiel, an dem es vorkommt: Eine Suche über alle
Disketten findet die Zeichenkette nur in diesem Spruchtext selbst — und
zusätzlich im Klartext auf `EDITOR1A`, der Arbeitskopie der Autoren. **Kein
Programmcode prüft darauf.**

Das Spiel hat im Kampf auch keine Tastatureingabe. Nach allem, was die Daten
hergeben, ist `YAKIJOK` also **Beiwerk ohne Wirkung** — ein Köder, der zum
Ausprobieren verleitet. Für die Neuimplementierung heißt das: Der Text bleibt,
eine Wirkung wird nicht nachgebaut, solange sich keine findet.

---

## 4. Die sieben im Handbuch fehlenden Symbole ✅

Damit ist Frage D6 beantwortet.

| Nr. | Symbol | Wirkung |
|---|---|---|
| 8 | **Spruch wählen** | Menü der bekannten Sprüche, zeigt den Spruchtext, merkt die Wahl in `MOMSPELL`. |
| 9 | **Zaubern** | Wirkt den gewählten Spruch, zieht die Kosten von `WIT` ab. |
| 10 | **Schwimmen** | Setzt Wasser als begehbares Feld, **unbegrenzt** (`FREECTR = 255`). |
| 11 | **Teleport** | Verbraucht eine Ladung von Artefakt 7. Ziel wird über ein Ziffernspiel bestimmt, Koordinaten werden auf 640 × 1024 begrenzt. |
| 13 | **Infravision** | Setzt `INFRAFLG` und schaltet die Darstellung auf Nachtsicht um. |
| 15 | **Zeit** | Zeigt Stunde und Monat an — eine Uhr. 🟡 Setzt vermutlich den Gegenstand `UHR` voraus. |
| 19 | **Verstecken** | Setzt `HIDEFLG` auf einen Zufallswert, solange der Spieler stillhält. |

### Nebenbefund: das Koordinatensystem ✅

Der Teleport begrenzt die Zielkoordinaten auf **640 × 1024**. Das ist genau das
Doppelte der Kartengröße von 320 × 512 Feldern. Die Spielerposition wird also in
**halben Feldern** geführt und beim Zeichnen halbiert.

**Damit ist Frage B18 beantwortet:** Die Koordinaten in
`Referenzen/Daten/teleporter.xml` (Höchstwerte 501 und 642) stehen in eben diesen
halben Feldern. Sie passen jetzt widerspruchsfrei zur Karte.

---

## 5. Zeit, Alterung und Regeneration ✅

### Der Kalender ✅

```
60 Minuten  →  24 Stunden  →  31 Tage  →  12 Monate  →  1 Jahr
```

Die Überlaufgrenzen stehen als `CLOCKDAT DAT 60,24,31,12` in `PROCS.asm`. Jeder
Monat hat **31 Tage**, das Jahr also 372 — Schaltregeln oder verschieden lange
Monate kennt das Spiel nicht.

**Die zwölf Monate sind die Tierkreiszeichen** (`ICN15BTXT`):

| 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Ratte | Ochse | Tiger | Hase | Drache | Schlange | Pferd | Ziege | Affe | Hahn | Hund | Keiler |

`TAG` und `MONAT` werden intern **ab null** gezählt. Symbol 15 (Zeit) rechnet
das beim Anzeigen heraus — `LDX TAG / INX` für den Tag, und der Monat dient als
Index in die Namensliste. Die Anzeige lautet:

> DIE STUNDE *n*. DER MONAT DER *Tier* HAT *n* TAGE GESEHEN. IM JAHRE *n*

**Das Spiel beginnt im Jahr 682**, am fünften Tag im Monat des Hundes, um 14:00
Uhr. Das steht so im Startcharakter auf Spur 18, Sektor 17 der Hauptdiskette
(`TAG` = 4, `MONAT` = 10, `JAHR` = 682, `STUNDE` = 14) und gilt damit aus
erster Quelle.

Bei jedem Überlauf läuft eine eigene Routine:

| Takt | Was geschieht |
|---|---|
| **Stündlich** | Schlafbedarf, Hunger, Stärkeprüfung, Regeneration, Krankheit, **Zauber enden** |
| **Täglich** | Prüfung von Rucksack und Uhr |
| **Monatlich** | Prüfung des Wachhundes, **Lohnzahlung** |
| **Jährlich** | **Alterung**, Prüfung des Wachhundes |

### Alterung und Tod ✅

```
Jährlich:  AGE = AGE + 1
Bei AGE >= 80:  Spielende
```

**Damit ist Frage A16 beantwortet: Der Charakter stirbt mit 80 Jahren.** Da die
Alterung nur einmal pro Spieljahr greift, ist nicht die verstrichene Spielzeit der
eigentliche Treiber, sondern die Lehrzeit bei Waffen- und Magielehrern, die den
Kalender sprunghaft vorrücken lässt.

### Natürliche Heilung ✅

```
Alle 3 Stunden:  STR, DEX, HLH und TRE je +1
```

Sie entfällt vollständig, wenn der Charakter **verflucht, hungrig oder krank** ist.
Dieselben drei Zustände blockieren auch den Nutzen des Schlafs — die Spielmechanik
ist hier bemerkenswert konsequent: Wer sich nicht versorgt, regeneriert überhaupt
nicht mehr.

### Tag und Nacht ✅

```
Nacht:  22:00 bis 04:00
```

Bei Einbruch der Nacht wird die Darstellung abgedunkelt, um 4:00 wieder aufgehellt
— und zugleich die Magie aufgefüllt.

---

## 6. Was das für die Neuimplementierung bedeutet

Das Magiesystem ist vollständig rekonstruiert. Vier Eigenheiten sollten bewusst
übernommen und nicht „verbessert" werden:

1. **Ein Fehlversuch kostet den gesamten `WIT`-Vorrat.** Das bestraft schlechtes
   Haushalten hart und macht die Tagesplanung zum eigentlichen Spielelement.
2. **Magie regeneriert nur einmal täglich.** Es gibt keinen Trank und keine
   Rast — der Vorrat muss über den ganzen Tag reichen.
3. **Anhaltende Zauber enden zur vollen Stunde**, nicht nach einer festen Dauer.
   Ein Schild kurz vor der vollen Stunde ist nahezu wertlos.
4. **Regeneration setzt Versorgung voraus.** Hunger, Krankheit oder Fluch legen
   jede Erholung still.

Offen bleibt Frage A23 (zehn oder elf Sprüche) sowie die genaue Wirkung von
*Kyofu* und die Rolle von Stadt Nr. 38 bei *Deguchi*.

## Wo die Artefakte und Sprüche liegen ✅

**Sitzung 22, und damit ist A40 beantwortet.** Die Positionen stehen nicht
auf einer Spieldiskette, sondern im **Editor**: `Referenzen/C64/Editor1b/artefpos`,
237 Bytes, zwei Tabellen hintereinander. Dieselbe Datei, die nach `$1400`
assembliert und von dort nach `$9C00` geladen wird — darum fand sie in
Sitzung 21 niemand unter den Spieldateien.

```asm
ARTPOS    DAT 0,0,15,255
          DAT 524,422
          DAT 90,94,9,255
          ...
SPELLPOS  DAT 88,0,478
          DAT 338,308
          ...
```

Je Eintrag vier Bytes — X und Y als 16-Bit-Wert, in **halben** Kacheln wie
`PLRPOSX`. Der Assembler von 1986 legt einen Wert unter 256 in ein Byte und
einen darüber in zwei; jede Zeile ergibt deshalb genau vier Bytes, auch wenn
sie zwei, drei oder vier Zahlen zeigt. `DAT 278,38,0` heißt X=278, Y=38.

### Drei Artefakte liegen nirgends

Bei drei Einträgen steht im vierten Byte eine **255**, und genau darauf
prüft `MECHKB`:

```asm
MECHKB    LDY #3
          LDA (ZPA),Y
          BMI MECHKD        ; Bit 7 gesetzt -> Eintrag überspringen
```

Diese drei sind nie zu finden. Ihre Bytes — `0,0,15,255`, `90,94,9,255`,
`114,51,21,255` — sehen nicht nach gesetzten Platzhaltern aus, sondern nach
**Resten**: Der Editor hat dort nie eine Position eingetragen, und was im
Speicher stand, blieb stehen. Daß sie trotzdem richtig wirken, ist Zufall
mit System: Was nicht gesetzt wurde, hat ein hohes High-Byte, und `BMI`
überspringt es.

### Die sieben, die liegen

| Nr. | Xp | Yp | Kachel |
|---|---|---|---|
| 1 | 524 | 422 | 262 / 211 |
| 3 | 370 | 730 | 185 / 365 |
| 4 | 278 | 38 | 139 / 19 |
| 5 | 188 | 350 | 94 / 175 |
| 6 | 270 | 178 | 135 / 89 |
| 7 | 382 | 562 | 191 / 281 |
| 9 | 348 | 344 | 174 / 172 |

Die zehn Spruchorte sind dagegen alle gesetzt: 88/478, 338/308, 422/68,
604/612, 506/470, 440/844, 96/870, 142/238, 74/602, 154/458.

**Noch nicht umgesetzt.** Symbol 17 („Suchen") findet bei uns weder Artefakt
noch Spruch, weil die Tabellen noch nicht aus dem Editor in die Spieldaten
überführt sind.

### `DPOSRAM`: die sechs Zeitberge, bestätigt ✅

Dieselbe Spur: In `Editor1b/citypos` steht unter der Überschrift `; DUNGEONS`
die Tabelle `DP` — 271/306, 43/458, 131/572, 499/636, 161/878, 207/1012.
**Das sind Byte für Byte die Werte der Autorentabelle**, die oben schon
stand; der Quelltext bestätigt sie jetzt auch für die Orte, nicht nur für
die Daten.

`SEARCHEXE` durchsucht fünf solche Tabellen und gibt zurück, welche traf:

| Rückgabe | Tabelle | Einträge |
|---|---|---|
| 0 | `CPOSRAM` | 41 Städte |
| 1 | `GPOSRAM` | 13 Tore |
| 2 | `DPOSRAM` | 6 Zeitberge |
| 3 | `ARTPOS` | 10 Artefakte |
| 4 | `SPELLPOS` | 10 Sprüche |

`ICON6` prüft auf die 2 — nur darum führt das Meditieren überhaupt zu den
Zeitbergen.

### Was beim Fund geschieht ✅

`ICON17A` und `ICON17B` haben drei Eigenheiten, die man dem Namen „Suchen"
nicht ansieht.

**Die drei Räder aus Stein sind kein Fund.** Bei Artefakt 4 springt der
Befehl heraus:

```asm
ICON17A   CPX #4
          BNE ICON17AC
          JMP TIMESET
```

Man hebt sie nicht auf, man benutzt sie an Ort und Stelle: `TIMESET` legt
Tag, Monat und Jahr in `DOORSTAT` und läßt sie einstellen. Das ist der
**einzige Weg zu den sechs Zeitbergen** — und er steht an einer einzigen
Stelle der Karte. Wer die Räder nicht findet, sieht von den Bergen nie mehr
als „IHR SEID AM RICHTIGEN ORT ZUR FALSCHEN ZEIT".

**Was man hat, findet man nicht noch einmal — außer der Inschrift.**
`ICON17EX` schiebt das Besitz-Bit ins Carry; bei gesetztem Carry prüft
`CPY #9 / BCC ICON17X`, und nur Nummer 9 kommt durch. Eine Inschrift liest
man, so oft man will.

**Ein Pergament ohne Spruchbuch nützt nichts.** `LDA ARTEFAKTS+1 / LSR /
BCC ICON17BA` prüft Bit 8 der Artefakte. Fehlt es, bekommt man nicht den
Spruch, sondern den Satz „ETWAS, ABER IHR KÖNNT ES NOCH NICHT BENUTZEN" —
der Fundort ist damit verraten, der Spruch aber nicht gelernt. Man muß
wiederkommen.

### Gerade und ungerade

Eine Beobachtung ohne Erklärung, die hier festgehalten sei, weil sie beim
Umrechnen auffiel: Alle zehn Artefakt- und alle zehn Spruchorte haben ein
**gerades** X, alle sechs Zeitberge ein **ungerades**. Die Städte in `CP`
sind gemischt. In halben Feldern gerechnet liegen die Zeitberge also eine
halbe Kachel neben allem anderen. Für uns macht das nichts aus — wir
rechnen in ganzen Kacheln, und `>> 1` führt beide auf dasselbe Feld —, aber
es sieht nach einer Absicht aus, die wir noch nicht kennen.

## `TIMESET`: die drei Räder aus Stein ✅

**Sitzung 22.** Artefakt 4 ist kein Gegenstand, sondern ein Ort. Wer es
sucht, bekommt es nicht ins Gepäck, sondern springt mitten in `TIMESET` —
die einzige Stelle im Spiel, an der sich das Datum ändern läßt.

### Der Ablauf

Erst der Name, dann eine Rückfrage. Dann drei Eingaben, und zwar in der
Reihenfolge **Jahr, Monat, Tag** (`TALKANZ` zählt von 2 auf 0 herunter).
Das Jahr nimmt vier Stellen (`TIMSETDTA` 9999), der Tag zwei (31), und der
Monat wird nicht getippt, sondern mit links und rechts aus den zwölf
Tierkreiszeichen gewählt (`TSMONTH`). Eine Null nimmt das Spiel bei Tag und
Monat nicht an — `TIMESETB TAY / BEQ TIMESETD` fragt dieselbe Stelle noch
einmal.

Sagt man am Ende nein, holt `TIMESTLPB` das alte Datum aus `DOORSTAT`
zurück — einem Zwischenspeicher, der sonst Türzustände hält. Die Autoren
haben sich keinen zweiten geleistet.

### Und dann wird abgerechnet

```asm
TIMESETG   LDA JAHR
           SEC
           SBC TALKSPR        ; neues Jahr minus Geburtsjahr
           ...
           BCC TIMESETX       ; vor der eigenen Geburt
           BNE TIMESETX       ; mehr als 255 Jahre
           LDA TALKSPR
           CMP #80
           BCS TIMESETX       ; achtzig oder älter
           STA AGE            ; sonst: so alt ist man jetzt
TIMESETX   LDA #5
           JMP GAMEEND
```

**Das Geburtsjahr bleibt stehen, das Alter rechnet sich neu.** `TALKSPR`
wird vor der Eingabe als `JAHR − AGE` gesichert und danach nicht mehr
angerührt. Wer zurückspringt, wird jünger; wer vorspringt, älter. Vor die
eigene Geburt oder über die achtzig hinaus zu reisen, endet das Spiel:
`GAMEEND #5`, „IHR SEID IM LAUFE DER ZEIT VERSTORBEN."

### Warum die sechs Zeitberge damit lösbar werden

Ein Charakter von zwanzig Jahren im Jahr 682 ist 662 geboren und kommt
damit an die Jahre **662 bis 741** heran. Von den sechs Bergen liegt darin
genau einer: Dungeon of Fire, 31.12.682.

Die anderen fünf erreicht man nur, indem man **zwischen den Sprüngen sein
Alter ändert** — und dafür gibt es im Spiel genau zwei Mittel:

| Mittel | Wirkung aufs Alter | Wirkung aufs Geburtsjahr |
|---|---|---|
| `TELFAGE` — jedes Zeittor | +0 bis +7 Jahre, **ohne daß das Datum vorrückt** | zurück: die Vergangenheit öffnet sich |
| `SHOP12R3` — der Jungbrunnen | −10 Jahre, nie unter 20 | vor: die Zukunft öffnet sich |

Rückwärts: Wer sich im Jahr 682 durch Zeittore auf 79 altert, ist 603
geboren und erreicht 635 — Dungeon of Light. Von dort wieder altern, und
560 und 538 kommen in Reichweite, dann 512.

Vorwärts: Jeder Gang zum Jungbrunnen und ein Sprung ans obere Ende bringen
**neunundfünfzig Jahre** (79 − 20). Von 512 bis 777 sind das fünf Gänge.

Damit ist keiner der sechs Berge unerreichbar — aber jeder kostet
Lebenszeit, und wer sich verrechnet, stirbt. Aus einer Rechnung wird ein
Rätsel, und aus dem Alter eine Währung. Das ist, soweit wir die
Originalanalyse überblicken, der eleganteste Mechanismus des ganzen
Spiels.

✅ **Seit Sitzung 22 gebaut und gespielt.** Die Kette ist geschlossen:
Tore, magische Felder und `TELFAGE` stehen im Spiel. Ein Durchgang von
Tor 2 nach AKUJI und über AKUJIs Feld zurück kostete sieben Jahre
(Alter 20 → 27), während das Datum unverändert auf dem 5.11.682 blieb.

## Die beiden Versetzungsfelder ✅

**Sitzung 22.** `PLAYERC` kennt zwei Felder, die den Helden versetzen,
und `SEARCHEXE` unterscheidet sie:

```asm
PLAYERCC  JMP TELFIELD      ; SEARCHEXE = 1, auf der Weltkarte
PLAYERCE  JMP MAGFIELD      ; SEARCHEXE = 5, in einer Stadt
```

### `TELFIELD`: die dreizehn Tore der Weltkarte

Sie stehen in `GPOSRAM` (dreizehn Einträge nach `MECHKDTB`). Jedes führt
in **eine feste Stadt**, die `TELFLDDAT` an derselben Stelle nennt:

```asm
TELFLDDAT  DAT 34,19,0,33,25,18,29,14,31,11,36,32,21
```

| Tor | Weltkarte | Ziel |
|---|---|---|
| 0 | 67/196 | 34 ATATAKAMI |
| 1 | 124/111 | 19 FUNATABI |
| 2 | 62/60 | 0 AKUJI |
| 3 | 250/35 | 33 ARFNI-DO |
| 4 | 165/188 | 25 YOGAN-HAIKYO |

Ein Tor kostet ein **Torsymbol** (`GATSYMBL`, `WAREN+48`), und es wird
**vor** der Reise verbraucht (`DEC GATSYMBL` steht gleich nach der
Prüfung). Ohne eines liest man „IHR BESITZT KEIN / PASSENDES TORSYMBOL"
und bleibt stehen.

Zwischen Prüfung und Ankunft liegt eine Animation von acht Takten, die
Zeichensatzbits nach links und rechts schiebt — ein Tor, das aufgeht:

```asm
           LDY #8
TELFIELDD  LDX #7
TELFIELDE  ASL ZSRAM1+1944,X
           LSR ZSRAM1+1968,X
           DEX / BPL TELFIELDE
           LDA #1 / JSR LTIMER
           DEY / BNE TELFIELDD
```

**Welche Zeichen das sind** (Sitzung 22): `ZSRAM1` liegt auf $C800, ein
Zeichen umfaßt acht Bytes. 1944 geteilt durch acht ergibt 243, 1968
ergibt 246. Bei vier Zeichen je Kachel ist 243 das **untere rechte**
Viertel von Kachel 60 und 246 das **untere linke** von Kachel 61 — und
diese beiden Kacheln heißen in der Tabelle „Zeittor l" und „Zeittor r".
Es sind also genau die zwei Hälften, die unten in der Mitte
aneinanderstoßen: die Torflügel. `ASL` schiebt den linken nach links aus
dem Zeichen heraus, `LSR` den rechten nach rechts, einen Punkt je Takt.
Nach acht Takten steht das Tor offen.

Auf der Weltkarte stehen genau **dreizehn** solcher Kachelpaare, eines
je Tor, und zwar immer eine Zeile **über** dem Feld, auf dem der Knopf
fällt: Man steht darunter und geht hindurch.

**Wie lange es dauert:** `LTIMER` mit 1 lädt Timer B der CIA 1 mit eins
und Timer A mit $FFFF, wobei B die Unterläufe von A zählt. Ein Takt sind
also 65536 Prozessortakte, bei 985248 Hz rund 66,5 Millisekunden; die
ganze Animation läuft in gut einer halben Sekunde ab.

Klang 6 (`GATE`) gehört zum Öffnen, Klang 12 (`VERSETZEN`) zur Ankunft.

### `MAGFIELD`: das magische Feld einer Stadt

`CMFPOS` steht in den **Stadtdaten** ab `CDATRAM+$2C`, drei Bytes:
Spalte, Zeile und der Index ins `GPOSRAM`. Ein Byte mit Bit 7 heißt: Diese
Stadt hat keines (`CSEARCHA LDA CMFPOS / BMI CECHKB`).

**Achtzehn der Städte haben ein solches Feld, aber es gibt nur dreizehn
Tore.** Die Rückwege bilden also ein Netz, kein Paar: Tor 1 nimmt sowohl
UBAMACHI als auch FUNATABI auf.

Beim Hinausgehen setzt `SBC #1` den Helden **ein Feld über** das Tor:

```asm
           LDA PLRPOSY
           SBC #1
           STA PLRPOSY
```

Kein Schönheitsfehler, sondern Notwendigkeit — stünde er auf dem Tor,
stünde er sofort wieder auf einem Versetzungsfeld. Und der Rückweg ist
umsonst: Er braucht kein Torsymbol, nur die Jahre kostet er.

### `TELFAGE`: was jede Versetzung kostet

```asm
TELFAGE    LDA RANDOM
           AND #7          ; null bis sieben Jahre
           CLC
           ADC AGE
           STA AGE
           CMP #80
           BCC TELFAGEX
           LDA #1
           JMP GAMEEND     ; AN ALTERSSCHWÄCHE
```

**Das Datum rückt dabei nicht vor.** Nur `AGE` wächst; Tag, Monat und
Jahr bleiben, wo sie waren. Wer durch ein Tor geht, kommt im selben
Augenblick an und ist doch älter geworden.

Genau das trägt die Zeitkette: Das Alter ist eine Währung. Die drei Räder
aus Stein (`TIMESET`) tauschen sie in Jahreszahlen, der Jungbrunnen
(`SHOP12R3`) kauft zehn Jahre zurück, und `SHOP12R4` verkauft zehn.
