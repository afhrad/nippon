# Technische Dokumentation der Autoren (1986–88)

Eingescannte Arbeitsunterlagen, von TS in Sitzung 19 beigesteuert. **Das sind
Originaldokumente der Autoren** und damit eine Quelle ersten Ranges — sie
beschreiben allerdings den *geplanten* Stand und können vom ausgelieferten
Programm abweichen. Bei Widersprüchen gilt der Quelltext
([E-002](../../Dokumentation/Entscheidungen.md)).

## Was worin steht

| Datei | Inhalt | Ausgewertet in |
|---|---|---|
| `Diskettenaufteilung.TIF` | Spur/Sektor-Belegung aller drei Diskettenarten, blockgenau | [Datenformate.md](../../Dokumentation/Datenformate.md) |
| `Organisation der Daten ... 512 bytes Stadtd.TIF` | Vollständiger Aufbau des 512-Byte-Kopfes einer Stadtdatei | [Datenformate.md](../../Dokumentation/Datenformate.md) |
| `Staedteliste.TIF` | Alle **40 Städte** mit Spur/Sektor, Weltposition, Gebiet, Rätsel, Zeittor; dazu die **13 Zeitfelder** | [Originalanalyse.md](../../Dokumentation/Originalanalyse.md) |
| `Land Zeichensatz.TIF` | Die 64 Landkacheln mit **Tag- und Nachtfarben** (4 je Kachel) und Statusbyte | [Datenformate.md](../../Dokumentation/Datenformate.md) |
| `Stadt Zeichensatz.TIF` | Dasselbe für die 64 Stadtkacheln | [Datenformate.md](../../Dokumentation/Datenformate.md) |
| `Zeichensatz.TIF` | Belegung des Statusbereich-Zeichensatzes („ZS Lower") | [Datenformate.md](../../Dokumentation/Datenformate.md) |
| `Waffen, Ruestungen.TIF` | 18 Waffen mit Preisen je Stand, 9 Rüstungen | [Kampfsystem.md](../../Dokumentation/Kampfsystem.md) |
| `Spritedaten Land.TIF` | Die 32 Landgegner mit Werten — **einschließlich Nr. 10** | [Kampfsystem.md](../../Dokumentation/Kampfsystem.md) |
| `Spritedaten Stadt.TIF` | Die 32 Stadtfiguren | [Kampfsystem.md](../../Dokumentation/Kampfsystem.md) |
| `Berge, Spells, Artifacts.TIF` | 6 Zeitberge, 10 Sprüche, 10 Artefakte — je mit Wirkung und Position | [Magiesystem.md](../../Dokumentation/Magiesystem.md) |
| `Icons, Menuflag.TIF` | Die **Reihenfolge aller 20 Symbole** und die Bits des Menü-Flags | [Bedienung.md](../../Dokumentation/Bedienung.md) |
| `Gesamtstatistik.TIF` | 564 Personen, 171 Händler, 11 Statuen, 1653 Textbildschirme, 99 KB Text | [Originalanalyse.md](../../Dokumentation/Originalanalyse.md) |
| `Liste aller Leute.TIF` | **Alle Personen alphabetisch mit ihrer Stadt** — beantwortet B9 und bestätigt unsere Extraktion | [Originalanalyse.md](../../Dokumentation/Originalanalyse.md) |
| `Speicher Mapping.TIF` | Jeder benannte Speicherbereich mit Adresse; klärt `ZSkoldat` (A36) und die Größe von `ZSanidat` | [Datenformate.md](../../Dokumentation/Datenformate.md) |
| `Datenverteilung PseudoVICS.TIF` | Die drei Bildschirmbereiche V1/V2/V3 mit je eigenem Spritesatz | — (C64-Interna) |
| `Speicherbelegung der Sprite-Bewegungsroutine.TIF` | **Die Laufzeitstruktur jedes bewegten Sprites** — 16 Felder zu 8 Byte; belegt „fliegt“, „nachts“, „auf Zeichen“ und den Fernkampf | [Gegnerverhalten.md](../../Dokumentation/Gegnerverhalten.md) |
| `Poke-Liste 1.TIF`, `Poke-Liste 2.TIF` | 81 benannte Werte des Spielstands ab `$0500` — Fertigkeiten, Begleiter, Zähler | [Datenformate.md](../../Dokumentation/Datenformate.md) |
| `Disk Sector Map.JPG` | Sektorzettel, Farbfoto (bessere Fassung als in `../Diskettensektoren/`) | — |
| `Texteddi 1–3.JPG` | Handschriftliche Notizen zum Texteditor. ⚠️ Die Feldgrößen beschreiben ein **älteres Format**; brauchbar ist die Variablenbelegung auf Blatt 3 | [Datenformate.md](../../Dokumentation/Datenformate.md) |

**Stand nach Sitzung 20: alle Blätter sind gesichtet.** Nur
`Datenverteilung PseudoVICS.TIF` und `Disk Sector Map.JPG` tragen nichts bei,
was nicht anderswo schon steht — das erste sind C64-Grafikinterna, das zweite
eine bessere Aufnahme der schon ausgewerteten Sektorzettel.

⚠️ Die vorige Fassung dieser Liste hatte sechs Blätter als „C64-Interna, die
bei der Neuimplementierung entfallen“ abgetan — ohne hineingesehen zu haben.
Das war falsch: Darunter lagen die Antwort auf B9, die Laufzeitstruktur aller
Gegner und der Hinweis auf `ZSkoldat` (A36).

## Benachbarte Ordner, gleiche Herkunft

- `../Händler/` — 14 Händlerbilder als PNG (das „Blick in das Geschäft", das
  das Handbuch beschreibt). Die Statistik nennt genau diese 14 Arten.
- `../Zaubersrpüche/` — die 10 Spruchsymbole als PNG.
- `../Sounds/` — 16 Klänge des Spiels als MP3.
