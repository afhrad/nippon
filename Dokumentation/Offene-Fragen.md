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

Stand: Sitzung 8, 2026-11-16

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

| # | Frage | Quelle |
|---|---|---|
| A9 | Welche Waffen und Rüstungen gibt es mit welcher Wirkung? | ED `weapons`, `armors`, `arm`, `kat` |
| A10 | Wie endet das Spiel? Siegbedingung, Rolle der neun Artefakte? | QT `GAMEEND`; `loesung.xml` |
| A11 | Wie funktionieren Schiff und Reittier? | QT `LEAVESHIP`, ED `ship/steed` |
| A13 | Was genau unterscheidet die Cheat-Fassung? Der Vergleich der Startdateien zeigt es. | DAT `CHEATEDA` vs. `NIPPON1A` |
| A17 | Welche **gesellschaftlichen Stände** gibt es, bei welchen Erfahrungspunkten, und was genau beeinflussen sie? | QT |
| A19 | Wie berechnet sich der Schaden durch **Geschosse** (Pfeile, Shuriken, Feuerbälle)? Die Nahkampfwerte der Gegner wirken unstimmig. | QT |
| A20 | Welcher Gegner ist **Nr. 10**? In `landsprites/` fehlt er, seine Werte sind beachtlich (Abwehr 100, 60 Erfahrungspunkte). | TS, QT |
| A21 | War der **unsichtbare Spielervorteil** Absicht? Der Spieler würfelt seinen Angriff ab der Hälfte seines Wertes, Gegner ab null. | TS |
| A22 | War die **Verzerrung in `GHRANDOM`** Absicht oder Nebenwirkung der Bitmasken-Lösung? Das entscheidet, ob wir sie als Spielregel oder als Eigenart übernehmen. | TS |
| A24 | Was bewirkt *Kyofu* (`FEARFLG`) genau im Verhalten der Gegner? | QT |
| A25 | Warum lässt *Deguchi* die **Stadt Nr. 38** nicht verlassen? Welche Stadt ist das? | TS, QT |
| A27 | **Unwucht beim Heiler?** „Verjüngen" schenkt für 100 Gold zehn Lebensjahre, also fünf Schulungen. Gibt es eine Begrenzung, die ich übersehen habe? | QT, TS |
| A28 | Warum sollte man für **„altern lassen"** bezahlen? Verlangt eine Aufgabe ein bestimmtes Alter? | TS, QT |
| A30 | Was bewirken die Dienste von **Pferdehändler** und **Reparaturen** im Einzelnen? (Taverne und Beschwörer sind geklärt.) | QT |
| A33 | Wo setzt der Sensei-Kauf „Zaubern" den Wert **`MAXWIT`**? Ohne ihn bleibt Magie gesperrt. | QT |
| A35 | Wie arbeiten `SETATTACK` und `COMPMOVE`? Letzteres erzwingt Bewegung — Strömung, Sog oder etwas anderes? | QT |
| A34 | **Mutmaßlicher Fehler in `SHOP14`:** Der Code prüft `CPX #STR` (Wert 1 = Index von DEX), wo Index 0 (STR) gemeint scheint. Ein Stärke-Rätsel während „kräftigen" könnte dadurch verloren gehen. Absicht oder Fehler? | TS, QT |

## B — Datenformate

Entschlüsseltes steht in [Datenformate.md](Datenformate.md). Offen ist noch:

| # | Frage | Quelle |
|---|---|---|
| B4 | Aufbau von `q_<name>`: Bedeutung der Kopfdaten und der 11 Werte je Figur. Abgleich mit `towns.xml` sollte es klären. | DAT + AUF |
| B8 | Format der Rätsel im Original | ED `riddle eddi`, `riddle.seq_d` |
| B9 | Format der Namenslisten — werden Namen zufällig erzeugt? | ED `namen`, `name search` |
| B10 | Vollständige Zeichenkodierung: alle PETSCII-Sonderzeichen und Umlaute | QT `TEXTE.asm` |
| B11 | Format von Zeichensätzen, Sprites und Bildern auf `EDITOR1B` | ED, QT `ICONS.asm` |
| B12 | Format der Musik- und Klangdaten | QT `SourceB/SOUND.asm`, ED `music` |
| B13 | Was ist `SPIX QUE` auf `SOURCEB`? Format nicht erkannt. | DAT |
| B14 | Aufbau der Datendisketten 1B, 2A, 2B: Was liegt auf welcher Spur? | QT `GETTUS`, DAT |
| B15 | Format des Spielstands | QT `SAVEGAME`, `CHARSAVE` |
| B17 | Warum **39** Städte auf den Disketten, aber **40** Einträge in `towns.xml`? | DAT vs. AUF |
| B19 | Die Webseite zeigt unter `/gallery` eine **Diskettensektor-Dokumentation**. Sie dürfte Frage B14 direkt beantworten. | WEB |

## C — Inhalt und Geschichte

Vieles davon liegt in `Referenzen/Daten/` bereits aufbereitet vor. Offen ist der
Abgleich mit dem Original.

| # | Frage | Quelle |
|---|---|---|
| C1 | Stimmen die Texte in `towns.xml` mit denen im Original überein? Für `haendler.xml` ist die Verlässlichkeit inzwischen belegt (Warenzahlen decken sich exakt mit `EQUIPLIST`). | QT + AUF |
| C2 | Alle Spieltexte aus dem Original lesbar herauslösen | QT `TEXTE.asm`, DAT `B TEXTE` |
| C3 | Wie verhält sich `story.xml` zum Vorspann im Spiel? Ist das der Originaltext oder eine spätere Ausarbeitung? | TS, QT `EINLEITUNG.asm` |
| C4 | Vollständige Schreibweise des Artefakts „DAS AMULET VON H…" | QT |
| C5 | Gibt es noch das Originalhandbuch? Karte, Beilagen? | TS, EXT |
| C6 | Das Spiel kennt **16 Rätsel**, `raetsel.xml` führt nur **15** auf. Es fehlt eines der Kategorie Gesundheit. | AUF, DAT |

## D — Bedienung und Modernisierung

Die Bedienung des Originals ist geklärt → [Bedienung.md](Bedienung.md), alle
20 Symbole in [Magiesystem.md](Magiesystem.md) Abschnitt 4. Offen ist:

| # | Frage | Entscheidung durch |
|---|---|---|
| D2 | Welche Bedienschritte waren schon 1986 umständlich und sollen geändert werden? | TS |
| D3 | Welche Auflösung und welches Seitenverhältnis als Zielbild? | gemeinsam |
| D4 | Pixelgenaue Darstellung oder geglättet? | TS |
| D5 | Originalgrafik übernehmen oder neu zeichnen? Die PNG-Kacheln liegen vor. | TS |
| D7 | Soll die Symbolleiste mit drei Fenstern erhalten bleiben oder durch eine vollständige Leiste ersetzt werden? | TS |

## E — Projektumfeld

| # | Frage | Quelle |
|---|---|---|
| E3 | Was bedeutet das „(V2)" im Namen der Bootdiskette? Gibt es eine V1? | TS |
| E5 | Gibt es weitere Disketten, Notizen oder Unterlagen von damals? | TS |
| E6 | Ist das Spiel in Sammlungen oder Zeitschriftenarchiven dokumentiert? | EXT |
| E7 | Wie steht **Rüdiger Hoppe** zu dem Vorhaben? Er ist Mitinhaber der Rechte. Soll er einbezogen werden? | TS, RH |
| E8 | Die Webseite erwähnt eine **Demoversion** und **englische Bildschirmfotos** (Mehrsprachigkeit war geplant, Activision riet ab). Gibt es eine englische Fassung oder Übersetzungen? | TS, WEB |

**Beantwortet in Sitzung 1:** Herkunft der aufbereiteten Daten (Webseite
nippon-museum.de), Identität von R. Hoppe (Rüdiger Hoppe, Mitautor), Rechtelage
(von Markt & Technik an die Autoren zurückgegeben). Siehe
[Originalanalyse.md](Originalanalyse.md) und [Projektziele.md](Projektziele.md).

---

## Nächste Schritte

**Die Spielregeln sind vollständig rekonstruiert.** Was bleibt, sind Inhalte
(Texte, Quests, Geschichte), Darstellungsformate (Zeichensätze, Sprites, Musik)
und die Entscheidungen zur Umsetzung.

Vorschlag für die kommenden Sitzungen, in dieser Reihenfolge:

1. **C2 und C1** — die Originaltexte aus `TEXTE.asm` und `B TEXTE` herauslösen
   und gegen `towns.xml` prüfen. Damit wäre die Verlässlichkeit der Aufbereitung
   endgültig geklärt und alle Inhalte lägen lesbar vor.
2. **B11 und B12** — Zeichensätze, Sprites, Bilder und Musik. Der letzte
   Analyseblock vor der Umsetzung.
3. **B15** — das Format des Spielstands.
4. **E-003 schärfen** — die technischen Entscheidungen zur Umsetzung treffen,
   zusammen mit D3, D4, D5 und D7.

**Von Thorsten erbeten:**

- **Das Handbuch als Datei.** Es liegt nur auf der Webseite, nicht in
  `Referenzen/`, und ist die beste Einzelquelle zum Spiel.
- **Die Diskettensektor-Dokumentation** aus der Galerie der Webseite. Sie dürfte
  Frage B14 beantworten.
- Die mit `TS` gekennzeichneten Fragen — am besten nach und nach, wenn sie im
  Zusammenhang auftauchen.
