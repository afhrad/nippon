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

Stand: Sitzung 1, 2026-11-16

---

## A — Spielregeln (höchste Priorität)

Ohne diese Antworten kann der Spielkern nicht geschrieben werden. Das ist der
Bereich, in dem die aufbereiteten Daten am wenigsten helfen — hier führt kein Weg
am Assembler vorbei.

| # | Frage | Quelle |
|---|---|---|
| A1 | Welche Charakterwerte gibt es, welche Wertebereiche, wie wirken sie? | QT `NIPPON.asm`, `CALCABI` |
| A2 | Wie läuft ein Kampf ab? Trefferwahrscheinlichkeit, Schaden, Initiative? | QT `PLRHIT`, `ENEMY`, `ATTCKEND` |
| A3 | Wie steigt ein Charakter auf? Erfahrung, Stufen, Grenzen? | QT |
| A4 | Wie wirken die 11 Zaubersprüche genau? Kosten, Reichweite, Bedingungen? | QT, ED `spell eddi`; Beschreibungen in `spells.xml` |
| A5 | Wie bildet sich der Preis beim Handel? Feilschen möglich? | QT, ED `trade eddi`, `haendler 1/2` |
| A6 | Wie wirken Zeit, Hunger, Müdigkeit, Schlaf, Tag/Nacht? | QT `ASLEEP`, `STIMER`, `LTIMER` |
| A7 | Wie bewegen sich Gegner, wann greifen sie an? | QT `COMPMOVE`, `ENEMY` |
| A8 | Welche Werte haben die 32 Gegner (Angriff, Trefferpunkte, Verhalten)? | QT, ED `enemy 1`–`4`, `monsttxt eddi` |
| A9 | Welche Waffen und Rüstungen gibt es mit welcher Wirkung? | ED `weapons`, `armors`, `arm`, `kat` |
| A10 | Wie endet das Spiel? Siegbedingung, Rolle der neun Artefakte? | QT `GAMEEND`; `loesung.xml` |
| A11 | Wie funktionieren Schiff und Reittier? | QT `LEAVESHIP`, ED `ship/steed` |
| A12 | Die sieben Tonfälle sind bekannt — aber **was entscheidet über Erfolg**? Wie wirken die Werte hinter `answertype` (z. B. `freundlich:2`)? | QT; Werte in `towns.xml` |
| A13 | Was genau unterscheidet die Cheat-Fassung? Der Vergleich der Startdateien zeigt es. | DAT `CHEATEDA` vs. `NIPPON1A` |
| A14 | Das Handbuch deutet an, dass jemand „beim Tragen helfen" kann. Gibt es **Begleiter oder Lasttiere**? | QT, TS |
| A15 | Das Statusfeld zeigt STR, BEW, GES, TRE. Die Webseite nennt als Rätselbelohnung aber **Stärke, Geschick, Magie, Gesundheit**. Gibt es verborgene Werte, insbesondere einen Magiewert? | QT, WEB |
| A16 | Ab welchem **Alter** stirbt die Figur, und wie schnell altert sie? | QT |
| A17 | Welche **gesellschaftlichen Stände** gibt es, bei welchen Erfahrungspunkten, und was genau beeinflussen sie? | QT |
| A18 | Wie schnell nutzen sich Waffen und Rüstungen ab? | QT |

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
| B16 | Was bedeuten die **oberen 2 Bit** jedes Kartenfeldes? Sie sind bei rund 72 % der Felder gesetzt — vermutlich Begehbarkeit, Animation oder Schatten. | QT `ICONS.asm`, DAT |
| B17 | Warum **39** Städte auf den Disketten, aber **40** Einträge in `towns.xml`? | DAT vs. AUF |
| B18 | In welchem Koordinatensystem stehen die Teleporter-Positionen in `teleporter.xml`? Werte bis 642 passen nicht zu 320 × 512. | AUF, DAT `Editor1b/citypos` |
| B19 | Die Webseite zeigt unter `/gallery` eine **Diskettensektor-Dokumentation**. Sie dürfte Frage B14 direkt beantworten. | WEB |

## C — Inhalt und Geschichte

Vieles davon liegt in `Referenzen/Daten/` bereits aufbereitet vor. Offen ist der
Abgleich mit dem Original.

| # | Frage | Quelle |
|---|---|---|
| C1 | Stimmen die Texte in `towns.xml` mit denen im Original überein, oder wurden sie überarbeitet? Stichprobe nötig. | QT + AUF |
| C2 | Alle Spieltexte aus dem Original lesbar herauslösen | QT `TEXTE.asm`, DAT `B TEXTE` |
| C3 | Wie verhält sich `story.xml` zum Vorspann im Spiel? Ist das der Originaltext oder eine spätere Ausarbeitung? | TS, QT `EINLEITUNG.asm` |
| C4 | Vollständige Schreibweise des Artefakts „DAS AMULET VON H…" | QT |
| C5 | Gibt es noch das Originalhandbuch? Karte, Beilagen? | TS, EXT |

## D — Bedienung und Modernisierung

Die Bedienung des Originals ist weitgehend geklärt → [Bedienung.md](Bedienung.md).
Offen ist:

| # | Frage | Entscheidung durch |
|---|---|---|
| D2 | Welche Bedienschritte waren schon 1986 umständlich und sollen geändert werden? | TS |
| D3 | Welche Auflösung und welches Seitenverhältnis als Zielbild? | gemeinsam |
| D4 | Pixelgenaue Darstellung oder geglättet? | TS |
| D5 | Originalgrafik übernehmen oder neu zeichnen? Die PNG-Kacheln liegen vor. | TS |
| D6 | Was tun die **sieben im Handbuch nicht beschriebenen Symbole**: Spruch lernen, Zaubern, Schwimmen, Teleport, Infravision, Zeit, Verstecken? | QT |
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

Vorschlag für die kommende Sitzung, in dieser Reihenfolge:

1. **Handbuch sichern.** Es liegt nur auf der Webseite, nicht in `Referenzen/`.
   Es ist die beste Einzelquelle zum Spiel und sollte als Datei ins Projekt — am
   besten von Thorsten direkt aus seinen Unterlagen.
2. **A1 bis A3** — Charakterwerte, Kampf und Aufstieg aus `NIPPON.asm`
   rekonstruieren. Das ist der eigentliche Kern und der Teil, den nur der Assembler
   beantwortet. Das Handbuch nennt die Größen, aber keine Formeln.
3. **D6** — die sieben unbeschriebenen Symbole klären. Dabei fällt vermutlich auch
   A15 ab (gibt es einen Magiewert?).
4. **C2 und C1** — die Originaltexte herauslösen und stichprobenartig gegen
   `towns.xml` prüfen, um die Verlässlichkeit der Aufbereitung zu belegen.

Die mit `TS` gekennzeichneten Fragen können nur Thorsten beantworten — am besten
nach und nach, wenn sie im Zusammenhang auftauchen.
