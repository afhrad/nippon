# Nippon

Rekonstruktion und Neuimplementierung des Rollenspiels **Nippon**, das
Thorsten Sommermann und Rüdiger Hoppe 1986 auf dem Commodore 64
entwickelt und 1988 bei Markt & Technik veröffentlicht haben.

Das Spiel wird **nicht emuliert**. Es wird aus dem Original-Assembler
heraus verstanden und in TypeScript neu geschrieben — damit es ohne
Emulator und ohne Commodore-ROMs im Browser läuft.

```
Referenzen/C64/SourceA/*.asm   17 801 Zeilen 6510-Assembler von 1986–88
            ↓   gelesen, nachgerechnet, in Tests festgehalten
Dokumentation/*.md             16 Dokumente, 12 311 Zeilen Analyse
            ↓
Spiel/src/*.ts                 49 Dateien, 13 869 Zeilen, 613 Tests
Homepage/                      711 statische Seiten, inkl. Spiel
```

## Was hier drin liegt

Das Repository verfolgt drei Zwecke, in dieser Rangfolge:

**1. Die Analyse.** Der eigentliche Wert. Was das Spiel tut, warum es
das tut, und wo im Originalquelltext das steht. Trefferformeln,
Begegnungsraten, Dateiformate Byte für Byte, die vierzehn Klänge des
SID, die sieben Tonfälle der Gespräche. Der Code folgt daraus, nicht
umgekehrt.

**2. Das Spiel.** Eine spielbare Neufassung in TypeScript. Die
Spielelemente bleiben erhalten, die Bedienung darf modernisiert werden
— aus dem Joystick wird `WASD`, aus dem Diskettenlaufwerk der
Browser-Speicher.

**3. Die Webseite.** Ein Python-Skript baut aus den Daten 711 statische
Seiten: Städte, Personen, Händler, Zaubersprüche, Rätsel, ein
Bestiarium, eine zoombare Weltkarte mit Leaflet — und das Spiel
eingebettet.

## Die Leitregel

> **Das Original ist die Wahrheit.**

Bei jeder Frage zum Spielverhalten entscheidet der Assembler in
`Referenzen/C64/SourceA/` und `SourceB/` — nicht die Erinnerung und
nicht die Vermutung. Was sich dort nicht belegen läßt, kommt nach
[Offene-Fragen.md](Dokumentation/Offene-Fragen.md), statt still
erfunden zu werden.

Deshalb prüfen die 613 Tests nicht die Neufassung gegen sich selbst,
sondern gegen die Originaldaten: ob wirklich dreizehn Zeittore auf der
Weltkarte stehen, ob `LTIMER` mit 1 genau 66,5 Millisekunden wartet.

Drei Quellenarten mit unterschiedlichem Gewicht:

| Quelle | Gewicht |
|---|---|
| `Referenzen/C64/` | Das ausgelieferte Programm. **Entscheidet.** |
| `Referenzen/Handbuch/`, `Technische Doku/`, `Diskettensektoren/` | Von den Autoren, aber die **Absicht** von 1986–88 |
| `Referenzen/Daten/`, Grafikordner | Spätere Aufbereitung, also **Interpretation** |

## Verzeichnisse

```
Referenzen/     Lesematerial, wird nicht verändert
  C64/            Original-Disketten (*.D64) und das Extrahierte
    SourceA/        detokenisierter Assembler-Quelltext
    SourceB/
    DatCity1/       Stadtdaten: Figuren und Karten
    MapEdit/        Karteneditor und Weltkartendaten von 1986
  Handbuch/       Original-Handbuch von 1988, wortgetreu
  Technische Doku/  Arbeitsunterlagen der Autoren als Scans
  Daten/          aufbereiteter Spielinhalt als XML
  Zeichensatz/    Gelände- und Stadtkacheln als PNG (je 64)
  Händler/ Sounds/ Zaubersprüche/   Bilder und die 16 Spielklänge
Dokumentation/  Die Analyse — 16 Dokumente
Werkzeuge/      12 Python-Skripte zur Analyse der Originaldaten
Spiel/          Die Neuimplementierung (TypeScript, Vite)
Homepage/       Der statische Seitenbau (Python, ohne Fremdbibliotheken)
```

Alles unterhalb von `Referenzen/` ist Lesematerial und wird **nicht
verändert** ([E-006](Dokumentation/Entscheidungen.md)); einzige
Ausnahme sind neu extrahierte Dateien.

## Loslegen

```bash
cd Spiel
npm install
npm run daten      # Originaldaten nach public/daten/ überführen
npm start          # Entwicklungsserver
npm test           # 613 Tests gegen die Originaldaten
```

Die Webseite samt eingebettetem Spiel:

```bash
python3 Homepage/bauen.py              # nach Homepage/dist/
python3 Homepage/bauen.py --ohne-spiel # schneller, ohne Vite-Bau
python3 Homepage/werkzeuge/pruefen.py  # alle Verweise nachgehen
```

Der Seitenbau kommt ohne fremde Python-Bibliotheken aus — eigener
YAML-Leser, eigener Markdown-Wandler, eigener PNG-Leser. Was er
braucht, ist Python 3 und für das eingebettete Spiel Node.

## Die Dokumentation

| Dokument | Inhalt |
|---|---|
| [Projektziele.md](Dokumentation/Projektziele.md) | Was erhalten bleibt, was modernisiert wird |
| [Entscheidungen.md](Dokumentation/Entscheidungen.md) | 34 nummerierte Entscheidungen mit Begründung |
| [Originalanalyse.md](Dokumentation/Originalanalyse.md) | Befunde aus Disketten, Quelltext, Begleitmaterial |
| [Datenformate.md](Dokumentation/Datenformate.md) | Entschlüsselte Dateiformate, Kacheltabellen |
| [Bedienung.md](Dokumentation/Bedienung.md) | Steuerung, die 20 Befehlssymbole, Charakterwerte |
| [Kampfsystem.md](Dokumentation/Kampfsystem.md) | Trefferformeln, Waffen- und Gegnertabellen |
| [Magiesystem.md](Dokumentation/Magiesystem.md) | Zaubersprüche, Artefakte, Zeit, Alterung |
| [Handel.md](Dokumentation/Handel.md) | Händler, Preise, Lebenszeit als Währung |
| [Zustaende.md](Dokumentation/Zustaende.md) | Hunger, Müdigkeit, Krankheit, Flüche |
| [Klaenge.md](Dokumentation/Klaenge.md) | Die vierzehn Klänge, der SID, das Meeresrauschen |
| [Raetselsystem.md](Dokumentation/Raetselsystem.md) | Rätsel als Fortschrittsmechanismus |
| [Gegnerverhalten.md](Dokumentation/Gegnerverhalten.md) | Begegnungsraten, Geländebits |
| [Gespraeche.md](Dokumentation/Gespraeche.md) | Gespräche, die sieben Tonfälle, Personendaten |
| [Namen.md](Dokumentation/Namen.md) | 698 Namen gegen das Japanische geprüft |
| [Offene-Fragen.md](Dokumentation/Offene-Fragen.md) | Was noch nicht belegt ist |
| [Werkzeuge.md](Dokumentation/Werkzeuge.md) | Bedienung der Analyse-Werkzeuge |

Dazu [GESPRAECHSLOG.md](GESPRAECHSLOG.md), das fortlaufende Protokoll
aller Arbeitssitzungen — Überlegungen und Irrwege eingeschlossen, denn
oft ist der verworfene Weg die lehrreichere Hälfte.

## Mitarbeiten

Die Projektsprache ist **Deutsch**: Dokumentation, Kommentare,
Commit-Messages und Variablennamen in neuem Code. Etablierte englische
Fachbegriffe (Sprite, Tile, Interrupt) bleiben englisch.

Weiteres in [CLAUDE.md](CLAUDE.md), das auch die Arbeitsweise für
KI-gestützte Sitzungen festlegt.

## Rechtelage

Markt & Technik hat sämtliche Rechte an die beiden Autoren
zurückgegeben. Das Projekt ist rechtlich unbedenklich;
Commodore-ROMs werden nicht benötigt und sind nicht enthalten.

Einzelheiten in [Projektziele.md](Dokumentation/Projektziele.md).

## Autoren

**Thorsten Sommermann** und **Rüdiger Hoppe**, 1986–88.

Zum Spiel gibt es außerdem <http://nippon-museum.de> — Thorsten
Sommermanns eigene Webseite, aus der Handbuch und Scans hierher
übernommen wurden.
