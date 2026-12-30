# Nippon — C64-Legacy-Projekt

Refaktorierung des 1986 von Thorsten Sommermann auf dem C64 entwickelten Rollenspiels
**Nippon** (veröffentlicht 1988 bei Markt & Technik) mit dem Ziel, es im Browser
spielbar zu machen.

## Grundregeln

- **Projektsprache ist Deutsch.** Dokumentation, Kommentare, Commit-Messages und
  Variablennamen in neuem Code: deutsch, wo es natürlich ist. Etablierte englische
  Fachbegriffe (Sprite, Tile, Interrupt) bleiben englisch.
- **Jede Arbeitssitzung wird protokolliert** in [GESPRAECHSLOG.md](GESPRAECHSLOG.md).
  Dort stehen Gespräch, Überlegungen und Entscheidungen — kein Programmcode.
- **Entscheidungen werden festgehalten** in
  [Dokumentation/Entscheidungen.md](Dokumentation/Entscheidungen.md), bevor danach
  gearbeitet wird.
- **Das Original ist die Wahrheit.** Bei jeder Frage zum Spielverhalten gilt der
  Assembler-Quelltext in `Referenzen/C64/SourceA/` und `SourceB/`, nicht die Erinnerung
  und nicht die Vermutung. Was dort nicht belegt ist, kommt nach
  [Dokumentation/Offene-Fragen.md](Dokumentation/Offene-Fragen.md).

## Gewählter Weg: Neuimplementierung (Weg 3)

Das Spiel wird **nicht emuliert**, sondern anhand des Original-Quelltextes in
TypeScript neu geschrieben. Die wesentlichen Spielelemente bleiben erhalten, die
Bedienung darf modernisiert werden.

Begründung und verworfene Alternativen: [Dokumentation/Entscheidungen.md](Dokumentation/Entscheidungen.md) (E-001).

## Dokumentenübersicht

| Dokument | Inhalt |
|---|---|
| [GESPRAECHSLOG.md](GESPRAECHSLOG.md) | Fortlaufendes Protokoll aller Sitzungen |
| [Dokumentation/Projektziele.md](Dokumentation/Projektziele.md) | Was erhalten bleibt, was modernisiert wird |
| [Dokumentation/Entscheidungen.md](Dokumentation/Entscheidungen.md) | Nummerierte Entscheidungen mit Begründung |
| [Dokumentation/Originalanalyse.md](Dokumentation/Originalanalyse.md) | Befunde aus Disketten, Quelltext und Begleitmaterial |
| [Dokumentation/Datenformate.md](Dokumentation/Datenformate.md) | Entschlüsselte Dateiformate, Kacheltabellen |
| [Dokumentation/Spielstand.md](Dokumentation/Spielstand.md) | Das Speicherformat der Neuimplementierung, Feld für Feld |
| [Dokumentation/Bedienung.md](Dokumentation/Bedienung.md) | Steuerung des Originals, die 20 Befehlssymbole, Charakterwerte |
| [Dokumentation/Kampfsystem.md](Dokumentation/Kampfsystem.md) | Charakterwerte, Trefferformeln, Waffen- und Gegnertabellen |
| [Dokumentation/Magiesystem.md](Dokumentation/Magiesystem.md) | Zaubersprüche, Artefakte, Zeit, Alterung, Regeneration |
| [Dokumentation/Handel.md](Dokumentation/Handel.md) | Händler, Preise, Dienstleistungen, Lebenszeit als Währung |
| [Dokumentation/Zustaende.md](Dokumentation/Zustaende.md) | Hunger, Müdigkeit, Krankheit, Flüche, Startcharakter |
| [Dokumentation/Klaenge.md](Dokumentation/Klaenge.md) | Die vierzehn Klänge, der SID, das Meeresrauschen |
| [Dokumentation/Raetselsystem.md](Dokumentation/Raetselsystem.md) | Rätsel als zentraler Fortschrittsmechanismus |
| [Dokumentation/Gegnerverhalten.md](Dokumentation/Gegnerverhalten.md) | Begegnungsraten, Gegnerverhalten, Geländebits |
| [Dokumentation/Gespraeche.md](Dokumentation/Gespraeche.md) | Gespräche, die sieben Tonfälle, Personendaten |
| [Dokumentation/Offene-Fragen.md](Dokumentation/Offene-Fragen.md) | Was wir über das Spiel noch herausfinden müssen |
| [Dokumentation/Werkzeuge.md](Dokumentation/Werkzeuge.md) | Bedienung der Analyse-Werkzeuge |

## Verzeichnisstruktur

```
Referenzen/
  Handbuch/              Original-Handbuch von 1988, wortgetreu von nippon-museum.de
  Technische Doku/       Arbeitsunterlagen der Autoren als Scans: Diskettenaufteilung,
                         Kacheltabellen, Waffen, Gegner, Sprüche, Städteliste
  Diskettensektoren/     Belegungszettel der Autoren (Scans von nippon-museum.de)
  Händler/ Sounds/       14 Händlerbilder, 16 Spielklänge als MP3
  Zaubersrpüche/         die zehn Spruchsymbole
  C64/                   Original-Disketten (*.D64) und daraus extrahierte Dateien
    SourceA/ SourceB/    Detokenisierter Assembler-Quelltext (*.asm)
    DatCity1/ DatCity2/  Stadtdaten: Figuren und Karten
    Editor1a/ Editor1b/  Entwicklungswerkzeuge von 1986–88
    MapEdit/ Maps/       Karteneditor und Weltkartendaten
  Daten/                 Aufbereiteter Spielinhalt als XML (Städte, Story, Lösung,
                         Händler, Rätsel, Monster, Sprüche, Teleporter)
  Maps/                  Stadtkarten als PC-Dateien + Betrachter in C (R. Hoppe, 1991)
  Zeichensatz/           Gelände- und Stadtkacheln als PNG (je 64)
  landsprites/ townsprites/ sprites/ townfont/ townmaps/
                         Grafik in modernen Formaten
Werkzeuge/               Python-Werkzeuge zur Analyse der Originaldaten
Dokumentation/           Projektdokumentation (siehe oben)
  Bilder/                Erzeugte Abbildungen zur Dokumentation
  Texte/                 Herausgelöste Spieltexte und Stadtdialoge
Spiel/                   Die Neuimplementierung (TypeScript, Vite)
  src/                   Quelltext
  test/                  Tests gegen die Originaldaten
  public/daten/          Aus den Originaldaten erzeugte Spieldaten
```

## Das Spiel bauen und starten

```bash
cd Spiel
npm install
npm run daten      # Originaldaten nach public/daten/ überführen
npm start          # Entwicklungsserver
npx tsx --test test/*.test.ts   # Tests
npm run bauen      # Produktionsfassung nach dist/
```

Die Dateien unter `Spiel/public/daten/` werden aus `Referenzen/` erzeugt und sind
mit eingecheckt, damit der Bau nicht von den Disketten abhängt. Nach Änderungen an
`Werkzeuge/export.py` neu erzeugen.

Alles unterhalb von `Referenzen/` ist **Lesematerial und wird nicht verändert**
([E-006](Dokumentation/Entscheidungen.md)). Ausnahme: neu extrahierte Dateien
dürfen ergänzt werden.

**Drei Quellenarten, unterschiedliches Gewicht:** `Referenzen/C64/` ist das
Original und entscheidet. `Referenzen/Handbuch/`, `Technische Doku/` und
`Diskettensektoren/` sind ebenfalls von den Autoren, beschreiben aber die
**Absicht** von 1986–88, nicht zwingend das Verhalten des ausgelieferten
Programms. `Referenzen/Daten/` und die Grafikordner sind eine
spätere Aufbereitung für die Webseite und damit eine Interpretation. Bei
Widersprüchen gilt der Quelltext.

## Weitere Quellen außerhalb des Projekts

- **<http://nippon-museum.de>** — Thorsten Sommermanns eigene Webseite zum Spiel.
  Seit Sitzung 19 liegen lokal vor: das **Handbuch** (`/story/handbuch`) in
  `Referenzen/Handbuch/` und die drei **Diskettensektor-Zettel** aus `/gallery`
  in `Referenzen/Diskettensektoren/`. Noch nicht geholt sind der Rest der
  Galerie und die Weltkarte als Bild (`/mappings`).
- **Rüdiger Hoppe** — Mitautor des Spiels und Mitinhaber der Rechte.

## Rechtelage

Markt & Technik hat sämtliche Rechte an die beiden Autoren zurückgegeben. Das
Projekt ist rechtlich unbedenklich; Commodore-ROMs werden nicht benötigt.
Einzelheiten in [Projektziele.md](Dokumentation/Projektziele.md).

## Arbeitsweise

1. Vor größeren Schritten den Stand in `GESPRAECHSLOG.md` und
   `Dokumentation/Entscheidungen.md` prüfen.
2. Erkenntnisse über das Original sofort in `Originalanalyse.md` festhalten —
   die Analyse ist der eigentliche Projektwert, der Code folgt daraus.
3. Commit-Messages auf Deutsch, Form: `Bereich: Was geändert wurde`.
