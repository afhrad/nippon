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

`ARTEFCTR` führt je Artefakt eine Ladung. Bei Tagesanbruch werden die Ladungen
aufgefüllt, aber nur bis zu einem festen Grundwert:

| Artefakt | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| Tägliche Ladung (`ARTEFSTDT`) | 5 | 1 | 10 | 5 | **0** | **0** | **0** | 3 |

Die Artefakte 4, 5 und 6 laden sich **nicht von selbst auf** — sie müssen mit
*Kajiboru* geladen werden. Das verbindet die beiden Systeme: Wer diese drei
Artefakte nutzen will, braucht Magie.

Artefakt 7 treibt den **Teleport** an (Symbol 11).

### Die zehn Artefakte mit Wirkung ✅

`Technische Doku/Berge, Spells, Artifacts.TIF` listet **zehn** Artefakte, nicht
acht — `ARTEFCTR` führt nur für die ersten acht eine Ladung, die letzten beiden
sind Besitz ohne Verbrauch:

| Nr. | Artefakt | Xp | Yp | Wirkung |
|---|---|---|---|---|
| 0 | Stein von Toshi | 0 | 0 | Schaltet die Schattierung aus (1× am Tag) |
| 1 | Perle von Ki | — | — | **Tötet alle Feinde** (1× am Tag) |
| 2 | Flöte | — | — | Zeigt die Richtung zur nächsten Stadt |
| 3 | Spiegel der Erde | — | — | Zeigt die momentane X/Y-Position an |
| 4 | Rad der Zeit | — | — | Beeinflußt die Zeit |
| 5 | Amulet von Hi | 188 | 350 | **Durch Feuer gehen** |
| 6 | Ring von Igaku | 270 | 178 | **Durch Sumpf gehen** |
| 7 | Kristallkugel | 354 | 578 | **Teleporter** |
| 8 | Spruchbuch | — | — | **Ermöglicht Zaubern** |
| 9 | Inschrift | — | — | Hinweis auf die Zeremonie am Ziel |

Das klärt mehrere Fäden auf einmal:

- **Artefakt 8, das Spruchbuch, schaltet die Magie frei.** Das ist das
  `ARTEFAKTS+1`-Bit, von dem das Finden von Schriftrollen abhängt — und
  vermutlich die Antwort auf **Frage A33** (wo `MAXWIT` gesetzt wird). 🟡
- **Artefakt 9, die Inschrift,** ist der Hinweis auf die Schlußzeremonie. Dazu
  passt die **Schlußmap** auf der Kartendiskette
  ([Datenformate.md](Datenformate.md)). Das sind zwei Bausteine zu
  **Frage A10** (wie das Spiel endet). 🟡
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

Jeder Zeitberg hat ein **festes Datum** und ein Tierzeichen. 🟡 Dass das Spiel
Alterung und eine Jahreszählung führt, war bekannt; dass einzelne Orte an ein
**bestimmtes Datum** gebunden sind, ist neu. Das könnte **Frage A28** erklären
— warum man beim Heiler für „altern lassen" bezahlt: um ein Datum zu
erreichen. Noch nicht belegt.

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

### Der Kalender

```
60 Minuten  →  24 Stunden  →  31 Tage  →  12 Monate  →  1 Jahr
```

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
