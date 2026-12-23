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
| `Liste aller Leute.TIF` | Namensliste der Personen | — |
| `Speicher Mapping.TIF` | C64-Speicheraufteilung | — |
| `Datenverteilung PseudoVICS.TIF` | Speicherverteilung der Grafikbänke | — |
| `Speicherbelegung der Sprite-Bewegungsroutine.TIF` | Interna der Bewegungsroutine | — |
| `Poke-Liste 1.TIF`, `Poke-Liste 2.TIF` | Adressen für das eingebaute POKE-Werkzeug | — |
| `Disk Sector Map.JPG` | Sektorzettel, Farbfoto (bessere Fassung als in `../Diskettensektoren/`) | — |
| `Texteddi 1–3.JPG` | Bildschirmfotos des Texteditors | — |

Die mit „—" gekennzeichneten betreffen C64-Interna, die bei der
Neuimplementierung entfallen ([Originalanalyse.md](../../Dokumentation/Originalanalyse.md), Abschnitt 6).

## Benachbarte Ordner, gleiche Herkunft

- `../Händler/` — 14 Händlerbilder als PNG (das „Blick in das Geschäft", das
  das Handbuch beschreibt). Die Statistik nennt genau diese 14 Arten.
- `../Zaubersrpüche/` — die 10 Spruchsymbole als PNG.
- `../Sounds/` — 16 Klänge des Spiels als MP3.
