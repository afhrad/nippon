# Offene Fragen

Was wir über das Spiel noch herausfinden müssen. Dieses Dokument ist das
Arbeitsverzeichnis der Analysephase ([E-004](Entscheidungen.md)).

**Regel:** Beantwortete Fragen wandern mit ihrer Antwort nach
[Originalanalyse.md](Originalanalyse.md) oder [Datenformate.md](Datenformate.md)
und werden hier gestrichen — nicht hier beantwortet. So bleibt diese Liste kurz und
die Analyse vollständig.

**Quellenarten:** `QT` C64-Quelltext · `DAT` Originaldaten · `AUF` aufbereitete
Daten in `Referenzen/Daten` · `ED` Editoren von 1986–88 · `WEB` nippon-museum.de ·
`TS` Nur Thorsten weiß es · `RH` Rüdiger Hoppe · `EXT` sonstige Quellen

Stand: Sitzung 20, 2026-12-24

---

## A — Spielregeln (höchste Priorität)

Ohne diese Antworten kann der Spielkern nicht geschrieben werden. Das ist der
Bereich, in dem die aufbereiteten Daten am wenigsten helfen — hier führt kein Weg
am Assembler vorbei.

**In Sitzung 2 beantwortet:** A1 (Charakterwerte), A2 (Kampfablauf), A3 (Aufstieg),
A15 (verborgener Magiewert) und A18 (Abnutzung) → [Kampfsystem.md](Kampfsystem.md).

**In Sitzung 3 beantwortet:** A4 (Zaubersprüche), A16 (Alterung, Tod mit 80),
Zeitsystem und Regeneration → [Magiesystem.md](Magiesystem.md).

**In Sitzung 4 beantwortet:** A5 (Handel und Preise) und A14 (Sklaven als Träger)
→ [Handel.md](Handel.md).

**In Sitzung 5 beantwortet:** A6 (Hunger, Müdigkeit, Krankheit), A26 (die vier
Flüche) und A31 (Startcharakter) → [Zustaende.md](Zustaende.md).

**In Sitzung 6 beantwortet:** A32 (Rätselsystem) und A23 (es sind zehn Sprüche —
ein Rätsel im Spiel bestätigt das) → [Raetselsystem.md](Raetselsystem.md).

**In Sitzung 7 beantwortet:** A7 und A8 (Gegnerverhalten, Begegnungsraten) sowie
B16 (die oberen Bits der Kartenbytes: Bit 6 unpassierbar, Bit 7 verdeckend)
→ [Gegnerverhalten.md](Gegnerverhalten.md).

**In Sitzung 8 beantwortet:** A12 und A29 (Gesprächsmechanik, Tonfall)
→ [Gespraeche.md](Gespraeche.md). **Damit ist das Regelwerk vollständig.**

**In Sitzung 9 entschieden:** D3, D4, D5 und D7 sowie die technische Grundlage
→ [Entscheidungen.md](Entscheidungen.md), E-003 und E-007 bis E-010.

**In Sitzung 9 beantwortet:** C2 (alle Spieltexte herausgelöst), C1 (towns.xml zu
97,7 % wortgleich mit dem Original), B4 und B10 (Kodierungen), B11 teilweise
(Zeichensätze und Sprites) → [Datenformate.md](Datenformate.md) und
`Dokumentation/Texte/`.

**In Sitzung 18 beantwortet:** B20 (die Farbdaten der Zeichensätze liegen roh ab
Spur 35, Sektor 6) → [Datenformate.md](Datenformate.md).

**In Sitzung 19 beantwortet:** Das **Handbuch** liegt wortgetreu vor
(`Referenzen/Handbuch/`); damit ist die Bedienung aus erster Quelle belegt
→ [Bedienung.md](Bedienung.md). Dabei neu gefunden: das versteckte
Entwicklermenü → [Originalanalyse.md](Originalanalyse.md) Abschnitt 5a, und der
Kraftverbrauch durch Gelände → [Zustaende.md](Zustaende.md) Abschnitt 5a.

Ebenfalls in Sitzung 19: Die **Textverschlüsselung** aller Disketten ist
geklärt — XOR 79 nach `PRSTRING`, Bit 7 beendet eine Kette, Werte unter 4 sind
Steuerzeichen, die Textbreite ist 21. Damit sind die **zehn Spruchtexte** neu
erschlossen und die Stadtdialoge mit den richtigen Zeilenumbrüchen neu erzeugt.
Teilantworten zu **A10** (Mokuteki, das letzte Rätsel, die Statue, die
Schlußkarte) → [Originalanalyse.md](Originalanalyse.md),
[Magiesystem.md](Magiesystem.md), [Datenformate.md](Datenformate.md).

Ebenfalls in Sitzung 19: Die **Gegnernamen** sind jetzt quelltextbelegt. Sie
stehen ab `ENAMERAM` (`$7D00`) im selben Diskettenblock wie die Werte, mit
XOR 79 verschlüsselt. Acht unserer aus Dateinamen geratenen Namen waren falsch
→ [Kampfsystem.md](Kampfsystem.md), Abschnitt 8b.

Ebenfalls in Sitzung 19, durch den Abgleich der Autorentabelle mit dem
Quelltext: **A38** und **A19**. Die Gegnerwerte standen nicht im Spiel-Binary,
sondern werden von der Kartendiskette (Spur 34/13) nachgeladen; was im Binary
bei `$7C00` liegt, ist ein veralteter Abzug. Mit den richtigen Werten löst sich
auch die alte Unstimmigkeit der Schadenswerte auf →
[Kampfsystem.md](Kampfsystem.md), Abschnitt 8.

Ebenfalls in Sitzung 19, aus der **technischen Dokumentation der Autoren**
(`Referenzen/Technische Doku/`, von TS beigesteuert): **A9** (Waffen- und
Rüstungstabelle mit Preisen je Stand), **A20** (Gegner 10 ist der *Schatten*),
**A24** (*Kyofu* lässt alle flüchten), **A25** (Stadt 38 ist *Mokuteki* im
„Void", das Ziel des Spiels), **B4** (der 512-Byte-Stadtkopf), **B21**
(*Ulti-tori* liegt auf Spur 29/8 der zweiten Stadtdiskette) und **B22**
(die Zettelbeschriftungen: `SPRI` = Sprites, `ZS` = Zeichensatz, `JAP` =
japanischer Zeichensatz). Dazu Teilantworten zu **A10**, **A17**, **A28** und
**A33** → [Datenformate.md](Datenformate.md),
[Kampfsystem.md](Kampfsystem.md), [Magiesystem.md](Magiesystem.md),
[Originalanalyse.md](Originalanalyse.md).

In **Sitzung 21** fielen **D10** (die Lage des Gewandsprites, siehe unten)
und **A33** (wo der Sensei-Kauf die Weisheit auffüllt): `SHOP15` vergleicht
den belegten Warenplatz mit `MSENSEI` und setzt dann `MOMWIT` auf `MAXWIT`
— es setzt also **nicht `MAXWIT` selbst**, wie die Frage annahm. Siehe
[Handel.md](Handel.md), Abschnitt 6. **Ergänzung aus dem Durchspielen:**
`MAXWIT` wird in keiner Routine des Spiels geschrieben *außer* `SHOP14D`,
der Rätselbelohnung — die Höchstweisheit wächst allein durch **gelöste
Rätsel**, auf 12, 24, 36 und 47. Der Sensei füllt nur auf, was dort
erarbeitet wurde. Wer die 5.000 Gold vor dem ersten Rätsel ausgibt,
bekommt das Befehlssymbol und einen leeren Balken. Dazu eine Teilantwort auf **A36**: die
Geländeklasse `PLKOL1` ist die Ansteckung.

Außerdem in Sitzung 19, aus der Diskettensektor-Dokumentation der Webseite
(`Referenzen/Diskettensektoren/`) und dem Quelltext: **B14** (Belegung der
Disketten), **B15** (Spielstand: ein Sektor auf Spur 18/18, Feldaufteilung von
`CHDT`), **B17** (es sind **40** Städte; die vierzigste ist *Ulti-Tori*, eine
Widmung an Ultima 3) und **B19** (die Zettel liegen jetzt vor)
→ [Datenformate.md](Datenformate.md) und
[Originalanalyse.md](Originalanalyse.md).

**In Sitzung 20 beantwortet:** **A10** — wie das Spiel endet. Es ist eine
Kette aus vier Stufen: an einer festen Stelle der Weltkarte beten (mit dem
zehnten Artefakt und allen sechs geweihten Zeitbergen), worauf `EBLCKCHK` drei
Blöcke der Weltkarte austauscht und Brücke, Schädel und eine Einsiedelei
erscheinen; diese Einsiedelei als Stadt 40 **bei Nacht** und mit **allen 16
Rätseln** betreten; dann läuft die Einleitungsanimation ab Spalte 200 mit
einem Schiff. Nur **eines** der zehn Artefakte ist Siegbedingung
→ [Originalanalyse.md](Originalanalyse.md), Abschnitt 5b.

Ebenfalls in Sitzung 20: **A28** — warum man für das Altern bezahlt. Nicht
wegen eines Alters, sondern wegen eines **Datums**. Die drei Räder aus Stein
erlauben einen Zeitsprung, und `TIMESET` rechnet das Alter aus dem Geburtsjahr
neu; wer vor die eigene Geburt springt, stirbt. Die Reichweite eines Sprungs ist
damit Geburtsjahr + 79 Jahre, und der Heiler verschiebt genau dieses
Geburtsjahr → [Magiesystem.md](Magiesystem.md), Abschnitt 3.

Ebenfalls in Sitzung 20: **C4** — das Artefakt heißt **„DAS AMULET VON HI"**.
Die zehn Artefaktnamen stehen als `ARTEFLIST` in `TEXTE.asm` und sind damit
nicht mehr nur aus der Autorentabelle belegt
→ [Magiesystem.md](Magiesystem.md), Abschnitt 3.

Ebenfalls in Sitzung 20: **B23** — die Weltkarte liegt als 640 Blöcke ab
Spur 1, Sektor 0 auf der Kartendiskette, jeder Block ein Feld von 16 × 16
Kacheln, 20 nebeneinander und 32 untereinander. Alle 640 stimmen
byte-identisch mit den Editordateien überein; `export.py` liest sie jetzt von
der Spieldiskette. Dazu: `PLRPOSX`/`PLRPOSY` zählen in **halben Feldern**
→ [Datenformate.md](Datenformate.md).

Damit ließ sich die Schlußkarte endlich zeichnen — `Werkzeuge/schlusskarte.py`
und die beiden Bilder in `Dokumentation/Bilder/`. Der Weg führt über die
Brücke, einen Feuerweg (dafür braucht man das Amulet von Hi), **Mokuteki** und
einen von Bergen eingefaßten Wasserkanal zum **Schädel**, der Stadt 40 ist.

Dabei berichtigt: Die Schlussmap ist **keine eigene Karte**; der Fluch der
unlesbaren Schrift wirkt **nicht** bis zum Spielende, sondern wird dort
aufgehoben; und das Startdatum ist der **5. Tag im Monat des Hundes**, weil
`TAG` und `MONAT` intern ab null zählen.

| # | Frage | Quelle |
|---|---|---|
| A11 | Wie funktionieren Schiff und Reittier? | QT `LEAVESHIP`, ED `ship/steed` |
| ~~A45~~ | ~~**Wo liegen die Zufallssprüche `MTEXTLIST`?**~~ ✅ **beantwortet und umgesetzt (Sitzung 25):** Sie sind gar nicht nachgeladen, sondern stehen fest im Programmabbild — in der Datei `A` der Hauptdiskette (Spur 16, Sektor 5, 202 Blöcke), die ab $0800 geladen wird. Darum zeigt kein einziger `NLOAD`-Aufruf auf $7900. 32 Sätze, einer je Gestaltart, Index `SMTYP AND 31`, und die Zuordnung gehört zur **Stadt**tabelle: 24 ist der Buddha und schweigt, 25 der Shugenja. Stehen jetzt in `kampf.json` unter `zufallssprueche`. Siehe [Gespraeche.md](Gespraeche.md), Abschnitt 1. | ✅ |
| ~~A46~~ | ~~**Warum wimmelt es in unseren Städten?**~~ ✅ **beantwortet und umgesetzt (Sitzung 25):** zwei Ursachen, beide in `SECHRCHK` und `SETEPOS`. Erstens band `personenzug` die festen Personen nicht an ihre Kachelart (`FIXPMART` Bit 6 und Bits 0–5), sodaß sie frei durch die Stadt liefen — in Akuji eine bis 104 Felder weit. Zweitens ließen wir die gewürfelten Gestalten irgendwo im Fenster erscheinen, während `SETEPOS` eine der vier **Kanten** würfelt und sie dort hereinlaufen läßt. Siehe [Gegnerverhalten.md](Gegnerverhalten.md), Abschnitt 2. | ✅ |
| A42 | **Woher kommen die acht Punkte in `SEPOSDTXL`?** Senkrecht stimmt die Spritetabelle mit unserer Zeichnung auf den Punkt überein (`SEPOSDTY` ergibt −3), waagerecht setzt sie das Sprite acht Punkte weiter rechts (+4 statt −4). Die Gegnerbilder füllen ihr 24 Punkte breites Sprite mittig aus, säßen damit aber halb neben ihrer Kachel. Entweder legt `SPRORIGIN`s `SBC #2` den Ursprung anders, als ich lese, oder der Bildschirm steht waagerecht anders, als die Bildkante bei 24 annimmt. Senkrecht trifft dieselbe Rechnung, also ist es kein durchgehender Versatz. | QT `SPRORIGIN`, `SETEPOSIN` |
| ~~A43~~ | ~~**Woher nehmen die Stadtleute ihr Tempo?**~~ ✅ **beantwortet (Sitzung 23), noch in derselben Sitzung, in der die Frage entstand:** aus **derselben Tabelle wie die Gegner**. `FIXPERS4C` richtet eine Stadtfigur mit `JSR SETENEMYF` ein, und das holt `LDA ESPD,Y / STA SMSPD,X` mit `FIXPTYP AND 31` als Index — der Gestalt der Person. Die Tabelle ist die der **Stadtdiskette**, die `WSPRLOAD` bei jedem Ortswechsel neu lädt. Von 565 Personen in 40 Städten sind 199 beweglich, mit Tempi von 2 (Mönch, ein Feld in 0,32 s) bis 6 (Oger und Riesen, 0,96 s). Siehe [Gegnerverhalten.md](Gegnerverhalten.md), Abschnitt 4c. | ✅ |
| ~~A44~~ | ~~**In der Stadt erscheinen bei uns keine Gegner.**~~ ✅ **umgesetzt (Sitzung 23), in Sitzung 24 berichtigt:** Der Befund war in der Benennung falsch — in der Stadt wird **nicht gekämpft**. Das Original sperrt das an drei Stellen: `SETENEMYD` setzt bei `MAPFLG` ≠ 0 nie das Angriffsbit (ohne das kommt `MESETJOBC` nie zu `SETATTACK`), `KOLLISION` verzweigt drinnen nach `KOLLIS2` und macht statt Schaden nur die berührte Figur unbeweglich (Bit 5, das `MOVENEMY` abfragt), und `ICONCHK` schaltet das Hiebsymbol drinnen ab. Es erscheinen also Gestalten mit Kampfwerten, aber keine greift an. Belege in [Gegnerverhalten.md](Gegnerverhalten.md), „In der Stadt wird nicht gekämpft". Ursprünglicher Umsetzungsvermerk (Sitzung 23): `CDATRAM+$25/$26` werden exportiert, `gegnerzug` läuft an beiden Orten, und `WSPRLOAD` ist als `kampfwerte()` nachgebildet — in der Stadt gelten die Werte der Stadtdiskette. Einzelheiten und Meßwerte in [Gegnerverhalten.md](Gegnerverhalten.md), Abschnitt 4c. Ursprünglicher Befund: **In der Stadt erscheinen bei uns keine Gegner.** `gegnerzug` kehrt bei `ort.art !== "welt"` zurück; `stadtgegner` werten wir nur für die Farbe der Sprites aus. Das Original hat dafür einen vollständigen eigenen Zweig, und er ist seit Sitzung 23 gelesen: `SETETIMER` wartet in der Stadt `CTYPSPD` Durchläufe (31 Städte 1, Teijnashi 100), `GETETYP` verzweigt nach `SETCENEMY`, und das kennt **keine Begegnungsschwelle** — jeder Wurf bringt einen Gegner. `CFIXTYP` entscheidet, welchen: feste Art, nur Menschen, nur Ungeheuer, alles, oder nichts. Zu tun wäre: `CDATRAM+$25/$26` exportieren, `erscheinenLassen` auch in der Stadt rufen, die acht genullten Plätze (`kaempft`) beachten. Einzelheiten in [Gegnerverhalten.md](Gegnerverhalten.md), Abschnitt 4c. | QT `SETCENEMY`, `SETETIMER`, `MAPLOADR1` |
| ~~A13~~ | ~~Was genau unterscheidet die Cheat-Fassung?~~ **Wird nicht verfolgt (Sitzung 22):** Thorsten hat entschieden, die Cheat-Fassung auf sich beruhen zu lassen. Die Frage bleibt stehen, falls sie einmal von selbst beim Lesen anderer Dateien beantwortet wird. | ⊘ |
| ~~A17~~ | ~~Welche **gesellschaftlichen Stände** gibt es, bei welchen Erfahrungspunkten, und was genau beeinflussen sie?~~ **Beantwortet (Sitzung 22):** Zehn Stände von ETA bis SHOGUN (`LEVELTXT`), je 1024 Erfahrungspunkte, gedeckelt bei neun (`LEVELCHK`). Beeinflussen tun sie fast nichts: Im ganzen Programm wird `LEVEL` nur zweimal gelesen — für die Anzeige (`ICON5R1`) und für `SHOP14R0`, das den Verfolger des ersten Fluchs auswählt. Die Begegnungsrate hängt **nicht** am Stand, sondern an derselben Rechnung ohne Deckel (`SETMENEMY`). Siehe [Zustaende.md](Zustaende.md). | ✅ |
| A21 | War der **unsichtbare Spielervorteil** Absicht? Der Spieler würfelt seinen Angriff ab der Hälfte seines Wertes, Gegner ab null. | TS |
| A22 | War die **Verzerrung in `GHRANDOM`** Absicht oder Nebenwirkung der Bitmasken-Lösung? Das entscheidet, ob wir sie als Spielregel oder als Eigenart übernehmen. | TS |
| A27 | **Unwucht beim Heiler?** „Verjüngen" schenkt für 100 Gold zehn Lebensjahre, also fünf Schulungen. Gibt es eine Begrenzung, die ich übersehen habe? | QT, TS |
| ~~A30~~ | ~~Was bewirken die Dienste von **Pferdehändler** und **Reparaturen** im Einzelnen?~~ ✅ **beantwortet (Sitzung 21):** Der Stallmeister verkauft kein Pferd, er heilt das lahme — `SHOP9` setzt nur `STEEDSTAT = 0`. Die Reparatur setzt `DAMAGECTR` des getragenen Stücks auf null; beim Schiff setzt sie Schadensstufe **und** Zähler zurück und wirkt damit voll (siehe A39). | — |
| ~~A35~~ | ~~Wie arbeitet `SETATTACK`?~~ ~~Und `COMPMOVE`, das Bewegung erzwingt — Strömung, Sog oder etwas anderes?~~ ✅ **zur Hälfte beantwortet (Sitzung 22):** `COMPMOVE` ist die **Meeresströmung**. `PLKOL2`–`PLKOL4` setzen `SOGFLG` auf eine von drei Richtungen und `SOGCTR` auf 2; wer gegensteuert, kommt je Versuch mit halber Wahrscheinlichkeit frei ([Zustaende.md](Zustaende.md), Abschnitt 5a). **Seit Sitzung 22 ganz beantwortet:** `SETATTACK` entscheidet je Gegner, ob er angreift oder sich bewegt — und genau hier greifen zwei Zauber ein, jeder mit einem einzigen Byte. `MIRRORFLG` ist der **Sprite-Index des Ziels** (sonst 0, nach *Mosha* 4), `FEARFLG` überspringt die Angriffsprüfung und kehrt über `EOR` die Richtung um ([Kampfsystem.md](Kampfsystem.md)). | QT |
| ~~A36~~ | ~~**Wie wirkt das Gelände auf den Charakter?** Welche Kachel trägt welche Klasse, und was tun `PLKOL2` bis `PLKOL6`?~~ ✅ **beantwortet (Sitzung 22):** `ZSKOLDAT` liegt bei `$0370` in den Zeichensatzdaten und ist ausgelesen. Nur sechs Geländearten wirken: Wasser (Schwimmen), Sumpf (Ansteckung), die drei Strömungen, Feuer (−3 TRE, −3 GES) und `VOID` (Tod). Die Wirkung trifft alle zehn **Spielminuten**, auch im Stehen, und doppelt, wenn die Figur auf zwei verschiedenen Feldern steht. ([Zustaende.md](Zustaende.md), Abschnitt 5a) | — |
| ~~A37~~ | ~~**Wie ist der Kampfplatz umgesetzt?**~~ **Beantwortet (Sitzung 22):** An einer einzigen Verzweigung. `MAPMOVE2` springt bei gesetztem `ATTACKFLG` nach `ATTCKMOVE`, und das rührt die Karte nicht an, sondern verschiebt die Sprite-Koordinaten der Figur. Ihre Stelle steht in `ATTACKSPA`/`ATTACKZEI` (halbe Felder, Ruhelage 18/6), die Grenzen in `PLPOSCDAT DAT 0,11,0,36` — eine Fläche von 37 mal 12 halben Feldern. `ATTCKEND` führt die Figur am Ende selbst zurück. Siehe [Kampfsystem.md](Kampfsystem.md). | ✅ |
| ~~A38~~ | ~~Ist die Landebedingung des Flugpferds Absicht? `STEEDEXE` verlangt beim Absteigen 96 Felder offenes Land am Stück.~~ ✅ **beantwortet (Sitzung 21, eigener Lesefehler):** `LDY #96` zählt keine Felder, sondern Aufrufe von `PLAYERB`. Ein Kachelschritt braucht acht davon, weil `MAPMOVE` bei `SCROLLFL ≥ 0` sofort nach `MAPMOVE2` springt und nur eine Pixelreihe scrollt. 96 ÷ 8 = **zwölf Felder**. Damit glückt die Landung von 5520 Feldern aus (3,4 % der Karte) statt von 212. Am Quelltext ist nichts auffällig. ([Bedienung.md](Bedienung.md)) | — |
| ~~A39~~ | ~~**Wird der Schiffsschaden irgendwo gelesen?** `SHPDAMCTR` wird bei jedem Stoß heruntergezählt, und in beiden Quellbänden steht kein lesender Zugriff.~~ ✅ **beantwortet (Sitzung 22) — die Frage war falsch gestellt:** `PLAYER` ruft `SHIPCHK`, und dort steht alles. Elf Stöße kosten eine Stufe, drei Stufen das Schiff; bei der dritten **sinkt** es, und man schwimmt. Die Reparatur für 300 Gold wirkt also sehr wohl. ([Handel.md](Handel.md), [Zustaende.md](Zustaende.md) Abschnitt 5b) | — |
| ~~A40~~ | ~~**Wo liegen `ARTPOS` und `SPELLPOS`?**~~ **Beantwortet in Sitzung 22:** in `Editor1b/artefpos`, direkt hintereinander, je zehn Einträge zu vier Bytes. Siehe [Magiesystem.md](Magiesystem.md). Die Tabellen stehen seit Sitzung 22 in `welt.json`, und Symbol 17 findet damit Artefakte und Sprüche. **Offen bleiben** drei Folgen des Fundes: die Weltkarte im Bitmapmodus (`ICON17C`), das Opfer an der Statue (`ICON17D` mit `CBUDDAT`) und `TIMESET` — die drei Räder aus Stein, mit denen man das Datum stellt und damit allein an die Zeitberge herankommt. | QT |
| ~~A34~~ | ~~**Mutmaßlicher Fehler in `SHOP14`:** Der Code prüft `CPX #STR` (Wert 1 = Index von DEX), wo Index 0 (STR) gemeint scheint.~~ **Beantwortet (Sitzung 22):** Es ist ein echter Fehler. `LABEL.asm` setzt `STR EQU 1`, im `MOMABIL`-Array ist die Stärke aber Index **0** (0 STR, 1 DEX, 2 HLH, 3 HTP, 4 WIT). `CPX #STR` vergleicht also mit 1 und trifft das Geschick. Das Stärke-Rätsel läuft am Sonderfall vorbei, das Geschick-Rätsel gerät hinein. **Vom Autor bestätigt (Sitzung 22, 29.12.2026):** „ich denke, es war eine verwechslung, anders ergäbe es keinen Sinn." Damit ist es kein mutmaßlicher Fehler mehr, sondern ein belegter. Behoben nach [E-038](Entscheidungen.md): Bei uns beendet ein Stärke-Rätsel den Trank, bevor es den Höchstwert anhebt. | ✅ |

## B — Datenformate

Entschlüsseltes steht in [Datenformate.md](Datenformate.md). Offen ist noch:

| # | Frage | Quelle |
|---|---|---|
| B8 | Format der Rätsel im Original | ED `riddle eddi`, `riddle.seq_d` |
| B11 | Format der **Vollbilder** `pic 0`–`pic 5` (Zeichensätze und Sprites sind geklärt) | ED, QT `ICONS.asm` |
| B12 | Format der Musik- und Klangdaten. **Weniger dringend seit Sitzung 19:** Die 16 Klänge liegen als MP3 in `Referenzen/Sounds/` vor und sind damit unmittelbar verwendbar; nur das C64-Format selbst ist noch unerschlossen. | QT `SourceB/SOUND.asm`, ED `music` |
| B13 | Was ist `SPIX QUE` auf `SOURCEB`? Format nicht erkannt. | DAT |

## C — Inhalt und Geschichte

Vieles davon liegt in `Referenzen/Daten/` bereits aufbereitet vor. Offen ist der
Abgleich mit dem Original.

| # | Frage | Quelle |
|---|---|---|
| C3 | Wie verhält sich `story.xml` zum Vorspann im Spiel? Ist das der Originaltext oder eine spätere Ausarbeitung? | TS, QT `EINLEITUNG.asm` |
| C5 | Gibt es noch das Originalhandbuch? Karte, Beilagen? | TS, EXT |
| C6 | Das Spiel kennt **16 Rätsel**, `raetsel.xml` führt nur **15** auf. Es fehlt eines der Kategorie Gesundheit. | AUF, DAT |

## D — Bedienung und Modernisierung

Die Bedienung des Originals ist geklärt → [Bedienung.md](Bedienung.md), alle
20 Symbole in [Magiesystem.md](Magiesystem.md) Abschnitt 4. Offen ist:

| # | Frage | Entscheidung durch |
|---|---|---|
| D2 | Welche Bedienschritte waren schon 1986 umständlich und sollen geändert werden? | TS |
| ~~D12~~ | ~~Der Stadtplan von **Tokoro Chian** ist neu zu erzeugen — im Bild des Museums fehlen die Figuren.~~ ✅ **erledigt (Sitzung 23):** `Homepage/werkzeuge/stadtplan.py` zeichnet jetzt **alle vierzig** Pläne aus den Spieldaten neu, dazu je eine zuschaltbare Lage mit der Begehbarkeit. | ✅ |
| ~~D13~~ | ~~Die **Weltkarte** und die Kachelbilder der Homepage stehen noch in der groben Farbnäherung von 1991 (eine Farbe je Kachel).~~ ✅ **erledigt (Sitzung 23):** Thorsten hat die Umstellung beauftragt; `karte.py`, `stadtplan.py` und das neue `umgebung.py` zeichnen jetzt aus `Spiel/public/daten/`. Siehe unten. | ✅ |

## E — Projektumfeld

| # | Frage | Quelle |
|---|---|---|
| E3 | Was bedeutet das „(V2)" im Namen der Bootdiskette? Gibt es eine V1? | TS |
| E5 | Gibt es weitere Disketten, Notizen oder Unterlagen von damals? | TS |
| E6 | Ist das Spiel in Sammlungen oder Zeitschriftenarchiven dokumentiert? | EXT |
| E7 | Wie steht **Rüdiger Hoppe** zu dem Vorhaben? Er ist Mitinhaber der Rechte. Soll er einbezogen werden? | TS, RH |

**Beantwortet in Sitzung 20 (E8):** Eine englische Fassung des Spiels gibt es
**nicht**. Die englischen Bildschirmfotos stammen aus einer **Demoversion**.
Der Autor hat die drei Fotos aus `Referenzen/Bilder/` entfernt; sie sind keine
Quelle und waren es nie. Siehe
[Originalanalyse.md](Originalanalyse.md), Abschnitt 5c.

**Beantwortet in Sitzung 1:** Herkunft der aufbereiteten Daten (Webseite
nippon-museum.de), Identität von R. Hoppe (Rüdiger Hoppe, Mitautor), Rechtelage
(von Markt & Technik an die Autoren zurückgegeben). Siehe
[Originalanalyse.md](Originalanalyse.md) und [Projektziele.md](Projektziele.md).

## D12 — Die Stadtpläne der Homepage ✅ erledigt

**Geschlossen in Sitzung 23.** `Homepage/werkzeuge/stadtplan.py` zeichnet
die vierzig Pläne aus den Spieldaten neu — aus denselben Dateien, aus
denen das Spiel sein Bild aufbaut, und mit derselben Rechnung.

Angefangen hatte es mit der einen fehlenden Stadt. Der erste Versuch
nahm das vorhandene Bild als Untergrund und lernte die Figuren aus den
übrigen Plänen. Das funktionierte, förderte aber zutage, daß die
Museumsbilder selbst an mehreren Stellen ungenau sind — und damit war
Nachzeichnen die ehrlichere Lösung als Nachbessern.

**Was jetzt anders ist:**

**Eine Kachel trägt vier Farben, nicht eine.** Sie besteht aus 2 × 2
Zeichen, und `ZS1FARBDT` gibt jedem seine eigene. Die alten Pläne gehen
auf die grobe Tabelle aus `SHOWMAP.C` von 1991 zurück: eine Farbe je
Kachel, und dazu eine Näherungspalette, in der reines `#00ff00` sowohl
für Grün als auch für Hellgrün steht. Von den 64 Stadtkacheln ließen
sich so nur **13 verschiedene Farbbilder** unterscheiden statt **21**.

**Eine Figur trägt die Farbe ihrer Art, nicht ihrer Gestalt.** Es gibt
sechzehn Gestalten, aber zweiunddreißig Arten; `ECOL` färbt jede
einzeln. Ein Bushi (12) ist grau, ein Pilger (28) weiß.

**Tokoro Chian hat seine zwölf Bewohner**, und in **Fujokawa** steht
nicht mehr an jeder Stelle die falsche Gestalt.

**Die Aufschriften kommen von selbst mit.** Das war die Frage, die den
ersten Versuch zum Umweg gemacht hatte: Woher stammen HOTEL, ALCHEMIST,
WEIHER? Antwort: Die **Kacheln 37 bis 60 sind Buchstaben**. Die
Aufschriften stehen Zeichen für Zeichen in den Kartendaten (siehe
[Datenformate.md](Datenformate.md)).

**Dazu eine zweite Lage je Stadt.** `townpass-<kennung>.png` zeigt, wo
man gehen kann, und hebt die 53 Stellen hervor, an denen eine Mauer
durchlässig ist. Auf der Stadtseite läßt sie sich zuschalten.

**Was dabei nebenbei herauskam:** Es gibt sechzehn Gestalten, nicht
zweiunddreißig — maßgeblich ist `FIXPTYP AND 15`, genau wie im
Original, das die Spritenummer in `MESETJOBK` mit `LDA MOMTYP / AND #15`
bildet. Und die vier Marken, die auf keine Figur zeigen (drei in
Hayashi-Tori, eine in Taiyo-Hoka), sitzen auf einem Baum oder einer
Statue — genau die Stellen, die unten als „35 von 565" offenblieben.

---

## D13 — Weltkarte und Kachelbilder der Homepage ✅ erledigt

**Sitzung 23.** Beim Neuzeichnen der Stadtpläne (D12) fiel auf, daß die
Homepage an vier weiteren Stellen noch die Farbnäherung von 1991 benutzte.
Thorsten hat die Umstellung beauftragt.

**Was umgestellt wurde**

| Stelle | Anzahl | vorher | jetzt |
|---|---|---|---|
| Kachelpyramide der Weltkarte (Zoom 0–4) | 856 | `Referenzen/Zeichensatz/Land/` | `kacheln.png` |
| Einzelkacheln der Opferstatuen | 10 | Herkunft nicht feststellbar | `stadtkacheln.png` |
| Ausschnitte „wo eine Person steht" | 543 | aus dem alten Grav | die fertigen Stadtpläne |
| Ausschnitte „wo eine Stadt liegt" | 40 | aus dem alten Grav | Weltkarte und `kacheln.png` |

Damit zeigt die Homepage überall dieselben Farben wie das Spiel. Die
Zahlen zum Unterschied stehen in
[Datenformate.md](Datenformate.md) unter „Die Farben der Karte".

**Drei Dinge waren dabei zu entscheiden**

1. **Die Übersichtsstufen brauchen eine Kennfarbe, keinen Durchschnitt.**
   Der Bildschirmhintergrund des C64 ist schwarz, und eine Kachel ist
   überwiegend Hintergrund — beim Baum 175 von 256 Punkten. Mittelt man
   für die kleinen Zoomstufen über alle Punkte, zieht das Schwarz jede
   Farbe ins Graue, und die Karte wird ein dunkler Brei. `mischfarben()`
   nimmt darum die **häufigste Farbe, die nicht der Hintergrund ist**.
   Das ist derselbe Gedanke, dem `SHOWMAP.C` 1991 folgte — nur stammt die
   Farbe jetzt aus `ZS1FARBDT`.

2. **Der Schädel wird in seiner Nachtfarbe gezeichnet.** Kachel 44 trägt
   das Farbbyte `$F0`: am Tag schwarz, nachts weiß. Im Spiel ist sie
   tagsüber unsichtbar. Auf einer Nachschlagekarte, die den Schädel
   ohnehin zeigt, bevor man ihn im Spiel erreichen kann, sähe ein
   schwarzes Feld mitten auf der Insel wie ein Fehler aus.

3. **Der Sprung liegt jetzt bei der vollen Auflösung.** `SCHARF_AB` stand
   auf 8, und Zoom 3 nahm jeden zweiten Punkt der Kachel; mit den echten
   Kacheln sprang die Karte dort von bunt auf fast schwarz. Thorsten hat
   entschieden, Zoom 3 ebenfalls flächig zu lassen — `SCHARF_AB = 16`.
   Der Sprung kommt nun beim letzten Schritt, der das Feld so zeigt, wie
   es im Spiel aussieht.

**Die Ausfransung bleibt.** Die Ausschnitte haben einen ausgefransten
Rand — Gestaltung, kein Befund aus dem Spiel. Es gibt je Größe **vier**
solcher Ränder; sie sind aus den alten Dateien herausgelöst und liegen
jetzt unter `Homepage/werkzeuge/ausfransung/`. Welches Bild welchen Rand
trägt, bleibt wie es war: Das Werkzeug erkennt den Rand der vorhandenen
Datei wieder.

**Der Ausschnitt ist jetzt überall gleich groß.** Die alte Fassung war
uneinheitlich: Am linken und oberen Kartenrand schob sie den Ausschnitt
nach innen, am rechten und unteren schnitt sie ihn ab. Neun Bilder waren
darum kleiner und hatten an einer Seite einen geraden Rand, während
dreizehn andere am Rand lagen und trotzdem die volle Größe trugen. Jetzt
wird überall geschoben: 543 Bilder zu 112 × 112, 40 zu 144 × 144.

⚠️ **Sechzehn Stellen im Seitenkopf sind falsch.** Der Kopf jeder
Personenseite führt eine `position`; sie stammt aus dem alten Grav und
weicht an sechzehn Stellen von den Spieldaten ab:

| Stadt | Stellen |
|---|---|
| Fujokawa | 11 — dieselbe Stadt, in der schon die alten Pläne die Figuren vertauscht hatten (D12) |
| Mokuteki, Atsamui, Arfni-do, Hayashi-tori | je 1 |

Die Bilder folgen den Spieldaten. Die Köpfe in `inhalt.json` sind
unverändert geblieben — wer sie anfaßt, müßte das Grav-Original
mitpflegen; für die Seite selbst spielen sie keine Rolle mehr.

**Und die zwölf Bewohner von Tokoro Chian** haben jetzt auch ihre
Umgebungsbilder. Sie fehlten, wie schon der Stadtplan selbst gefehlt
hatte.

---

### Der ursprüngliche Befund

Beim Eintragen der Bewohner auf die Stadtpläne der Webseite sitzen 530
der 565 Marken nachweislich auf einer Figur. Geprüft wurde gegen das
Bild selbst: Die Stadtkarte als Bild zeigt die Figuren mit
eingezeichnet, `stadtkarten.bin` kennt nur den Untergrund, und wo
beide abweichen, steht eine Figur.

In **Tokoro Chian** weicht an keiner der zwölf Stellen etwas ab. Die
Häuser stehen leer; abweichend sind dort allein die Beschriftungen
(HOTEL, ALCHEMIST, WAFFEN, WEIHER, FISCHE, EREMIT). Das Bild
`town-tokorochian.png` des Museums wurde also ohne die Bewohner
erzeugt. Die Marken zeigen auf die richtige Stelle — man sieht nur
niemanden dort stehen.

**Der Stadtplan ist später neu zu erzeugen.** Alles Nötige liegt
bereits vor und muß nicht erst beschafft werden:

* der Untergrund in `Spiel/public/daten/stadtkarten.bin`
  (40 Städte zu 64 × 64 Feldern),
* die 64 Kacheln in `Referenzen/Zeichensatz/Stadt/*.png`,
* die Figuren mit Standort in `staedte.json` (`spalte`/`zeile` in
  halben Kacheln) und ihre Sprites in `Referenzen/townsprites/`,
* ein PNG-Schreiber in `Homepage/werkzeuge/png.py`.

Zu klären wäre dabei, woher die Beschriftungen kommen (HOTEL, WAFFEN
und so fort) — sie stehen nicht im Kachelsatz und müssen aus den
Stadtdaten stammen. Wenn das geklärt ist, ließen sich **alle
vierzig** Pläne selbst erzeugen statt sie vom Museum zu übernehmen;
sie wären dann einheitlich und vollständig.

---

## Nächste Schritte

**Die Spielregeln sind vollständig rekonstruiert.** Was bleibt, sind Inhalte
(Texte, Quests, Geschichte), Darstellungsformate (Zeichensätze, Sprites, Musik)
und die Entscheidungen zur Umsetzung.

Vorschlag für die kommenden Sitzungen, in dieser Reihenfolge:

**Die Analysephase ist abgeschlossen.** Als Nächstes beginnt die Umsetzung nach
[E-010](Entscheidungen.md): spielbarer Kern zuerst.

1. **Projektgerüst aufsetzen** und die Originaldaten in JSON und PNG überführen.
2. **Weltkarte und Bewegung** — die Fassung, in der man durch Nippon laufen kann.
3. **B12** — Musik- und Klangformat, sobald Ton gebraucht wird.
4. **B11 Rest** (Vollbilder) und **B15** (Spielstand), wenn sie an die Reihe kommen.

**Von Thorsten erbeten:**

- ~~**Das Handbuch als Datei.**~~ ✅ Erledigt in Sitzung 19: von der Webseite
  geholt und wortgetreu abgelegt in `Referenzen/Handbuch/Handbuch-1988.md`.
- ~~**Die Diskettensektor-Dokumentation** aus der Galerie der Webseite.~~
  ✅ Erledigt in Sitzung 19, abgelegt in `Referenzen/Diskettensektoren/`.
- 🟡 **Woher stammt die Karte von Ulti-Tori?** Auf der Entwicklungsdiskette
  `DATCITY2` fehlt sie als einzige (Frage B21).
- Die mit `TS` gekennzeichneten Fragen — am besten nach und nach, wenn sie im
  Zusammenhang auftauchen.


## D10 — Wie hoch sitzt das Gewandsprite der Statusfigur? ✅ beantwortet

**Antwort (Sitzung 21): 12, nicht die geschätzten 11.** Es brauchte kein
Foto. Die Frage endete seinerzeit mit der Bemerkung, die richtigen Werte
stünden in den Spriteregistern `V2+2`, `+10`, `+12`, `+14`, `+16`, die „im
RAM bei $0423 liegen und von keiner Diskettendatei dorthin geladen werden".

Das stimmt so nicht: `INIT` in NIPPON.asm kopiert sechs Seiten von **$C200
nach $0200**, und das ist genau dieser Bereich. Der ganze Block steht damit
in der Programmdatei `A`. Siehe [E-019](Entscheidungen.md).

Die fünf Sprites stehen auf Y = 172, 180, 184, 197 und 200, also auf den
Höhen 0, 8, **12**, 25 und 28. Vier davon bestätigen die Fotomessung, der
fünfte berichtigt die Schätzung um einen Punkt.

Zugleich ist damit die Lage der **Waffe** an der Figur bestimmbar geworden,
die vorher nicht zu haben war — siehe [Bedienung.md](Bedienung.md), „Die
Waffe an der Statusfigur".
---

## D11 — Welche Farbe hat die Überschriftzeile im Laden? ✅ beantwortet

**Gefragt in Sitzung 20, beantwortet in Sitzung 20 (2026-12-24)**

`SHOPPIC1` füllt Zeile 13 der Bildschirmvorlage mit dem Zeichen 32 — einem
vollen Block —, und `SHOPPICON` schreibt den Namen des Ladens ab Spalte 12
darüber. Welche Farbe beide bekommen, steht in `ZS2FARBDT`, und die unteren
Einträge dieser Tabelle sind nirgends überliefert ([E-017](Entscheidungen.md)).
Die vierzehn Händlerbilder in `Referenzen/Händler/` sind nach dreizehn
Zeilen abgeschnitten und halfen darum nicht weiter.

**Die Antwort steht in `Referenzen/Bilder/nipendurance1.PNG`** — einem
Screenshot beim Sensei, der den ganzen Bildschirm zeigt. Dort trägt die
Zeile den Balken mit „DER SENSEI", und er hat **exakt dieselbe Farbe wie
die Schriftrolle darunter**: im Bild Punkt für Punkt (185, 140, 86), in der
Balkenzeile wie in der Rollenfläche. Also Farbnummer 9, das Holzbraun.

Dazu die zweite Hälfte der Antwort, aus dem Zeichensatz selbst: Die
Buchstaben 0 bis 31 sind in ZSRAM2 **invertiert** gezeichnet — voller Block
mit ausgespartem Buchstaben. Darum erscheint dunkle Schrift auf hellem
Grund, ohne daß das Spiel zwei Farben je Position bräuchte.

Beides ist in `export.py` umgesetzt (`haendlerkopf`), und das Ergebnis
deckt sich mit dem Screenshot.

**A39 — Wo liegt das Schiff zu Beginn der Einleitung?** ✅

`EINITB` setzt `SHIPPOS` auf `SPOS`, also 221, und das wirkte
widersprüchlich: Dann käme der Held auf dem Hinweg nie über das Wasser,
denn `SHIPON` sperrt jeden Schritt dorthin, wo keines liegt.

**Das ist aber gar kein Widerspruch, sondern Absicht.** Am Anfang
*soll* man nicht hinüber. Die Szene ist geteilt: Der Aufbruch führt
nur durch die Stadt bis zum Hafen und dann nach links, zwischen die
beiden Statuen — dort geht es in die Welt. Erst am Ende des Spiels
tritt man aus dem Schädel, besteigt das Schiff und fährt zurück in den
Hafen. Von TS bestätigt.


## Durchsicht aller Quelltexte, Sitzung 22

Alle Sprungmarken aus `SourceA/` und `SourceB/` gegen unseren Stand geprüft.
Die Dateien mit Endung `-QUE.asm` sind Werkzeuge und Testprogramme der
Autoren, nicht das Spiel, und bleiben außer Betracht.

Von 688 echten Einsprungpunkten waren 332 bei uns benannt. Die übrigen sind
überwiegend hardwarenah (Floppy, VIC, SID, Interrupts) oder Hilfsroutinen für
Textausgabe und Zahlendarstellung, die in der Neufassung keine Entsprechung
brauchen. Vier Lücken waren echte Spielmechanik und sind geschlossen:

| Marke | Was fehlte |
|---|---|
| `STONESET` | der Hain um die Schule — ein Baum je gefundenem Zeitberg |
| `SACKCHK` | der Sack reißt, und alle Nahrung verdirbt |
| `DOGCHK` | der Wachhund läuft irgendwann weg |
| `CLRDISPL` in `GAMEEND` | beim Tod wird der Bildschirm geleert, bevor das Hauptmenü kommt |

### Was dabei auffiel, aber (noch) nicht umgesetzt ist

- **`CHEATS` in ICONS.asm** — das Original hat sechs eingebaute Cheats
  (`CHEATDAT DAT CHEAT0..CHEAT5`); `CHEAT0` schaltet `SHADEFL` um, also die
  Schattierung. Wie sie aufgerufen wurden, ist noch nicht verfolgt. Unser
  Testmenü leistet dasselbe und mehr, darum eilt es nicht — interessant wäre
  es trotzdem zu wissen, ob die Autoren einen Tastencode dafür hatten.
- **`GAMEENDIN` prüft `CURSES AND #4`** und lädt dann Spur 34, Sektor 8 nach.
  Bei einem bestimmten Fluch gibt es am Spielende also noch etwas zu sehen.
  Was dort liegt, ist noch nicht nachgesehen.
- **`TURNENEMY`** dreht Gegner in Richtung eines Schusses (`SHOTJOB`). Ob das
  bei uns sichtbar fehlt, ist offen — wir haben Wurfwaffen bisher nur grob.
- **`MYSHPCHK`, `SETCSHIP`** — eigenes Schiff in der Stadt. Teilweise da,
  nicht systematisch geprüft.


## A41 — Erscheinen „Etwas" und Buddha überhaupt? ✅ Nein

**Beantwortet.** Beide Stadtgegner (Plätze 8 und 24) sind an
Geländekachel **62** gebunden — und auf 62 darf nie ein Wesen
stehen. Der Beleg steht in
[Gegnerverhalten.md](Gegnerverhalten.md), Abschnitt 2.

Daß `monster.xml` für beide ein Bild führt, widerspricht dem nicht:
Es ist eine spätere Aufbereitung, die die Tabelle abbildet, nicht
das Spielverhalten. Und der Buddha, der in fünfzehn Städten steht,
ist eine **feste Person** aus den Stadtdaten, kein Gegner.
