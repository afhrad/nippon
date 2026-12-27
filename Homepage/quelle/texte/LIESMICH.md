# Die Seitentexte

Hier liegt der Text jeder Seite, einer je Datei, als Markdown. Was in
diesen Dateien steht, erscheint auf der Seite unter der Überschrift;
alles Weitere — Karten, Tabellen, Listen, Bilder — wird aus den
Spieldaten erzeugt und steht nicht hier.

**Zum Nachbessern genügt es, eine Datei zu ändern und neu zu bauen.**

    python3 -I Homepage/bauen.py

## Was wo liegt

| Datei | Seite |
|---|---|
| `start.md` | die Startseite |
| `spielen.md` | das Spiel |
| `karte.md` | die Weltkarte |
| `galerie.md`, `texte.md`, `quelltext.md` | die übrigen Hauptseiten |
| `impressum.md`, `datenschutz.md` | das Kleingedruckte |
| `staedte.md`, `personen.md`, … | die Einleitung einer Übersicht |
| `staedte/akuji.md` | die Seite der Stadt Akuji |
| `personen/katasa.md` | die Seite einer Person |
| `texte/handbuch.md` | eine Unterseite von »Texte« |

Insgesamt sind es 658 Dateien: sieben Hauptseiten, fünf Unterseiten,
sieben Übersichten und 638 Einzelseiten.

## Was in einer Datei steht

Gewöhnliches Markdown — Absätze, `## Überschriften`, `*kursiv*`,
`**fett**`, `[Verweise](ziel.html)`, `![Bilder](bild.png)`, Listen mit
`-` und Tabellen mit `| Strichen |`.

Oben steht in jeder Datei ein HTML-Kommentar mit einer kurzen
Anleitung. Er erscheint nicht auf der Seite und darf stehenbleiben
oder weg.

Eine `# Überschrift` der ersten Stufe braucht es nicht: Der Titel
kommt aus den Spieldaten, damit er auch in der Navigation und in
Verweisen stimmt.

## Drei Seiten mit Platzhaltern

Auf drei Seiten steht etwas, das nicht aus Text besteht. Wo es steht,
bestimmt ein Platzhalter — und damit die Textdatei:

| Platzhalter | in | wird zu |
|---|---|---|
| `{{kacheln}}` | `start.md` | den Kacheln mit den Bereichen |
| `{{karte}}` | `karte.md` | der großen, zoombaren Weltkarte |
| `{{spiel}}` | `spielen.md` | dem Spielfenster |

Läßt man einen Platzhalter weg, erscheint das Stück nicht. Der erste
Absatz dieser drei Seiten wird größer gesetzt.

## Eine fehlende Datei

Fehlt eine Datei, nimmt der Bau den ursprünglichen Text aus
`quelle/seiten/inhalt.json`, den Daten der alten Grav-Seite. So geht
nichts verloren. Eine **leere** Datei ist dagegen eine Entscheidung:
die Seite bleibt dann ohne Text.

Neue Dateien legt `texte.py` an — nur solche, die noch fehlen:

    python3 -I Homepage/werkzeuge/texte.py
