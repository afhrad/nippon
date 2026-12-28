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

## Platzhalter: wo die Bilder stehen

Was der Bau selbst erzeugt — Stadtpläne, Kartenausschnitte, die
Weltkarte, das Spielfenster — steht da, wo sein Platzhalter steht.
Damit bestimmt die Textdatei nicht nur den Wortlaut, sondern auch die
Reihenfolge auf der Seite:

| Platzhalter | in | wird zu |
|---|---|---|
| `{{stadtplan}}` | `staedte/*.md` | dem Stadtplan mit den Bewohnern darauf |
| `{{umgebung}}` | `personen/*.md` | dem Ausschnitt der Stadtkarte |
| `{{bilder}}` | `teleporter/*.md` | dem Bild des Tores |
| `{{liste}}` | `teleporter.md` | dem Gitter mit allen Teleportern |
| `loesung.md` | `{{vorwort}}` — das Vorwort der Autoren, `{{weg}}` — die 66 Schritte |
| `{{liste}}` | `raetsel.md` | dem Gitter mit allen Rätseln |
| `{{bilder}}` | `sprueche/*.md` | dem Siegel des Spruchs |
| `{{angaben}}` | `sprueche/*.md` | seiner Wirkung |
| `{{liste}}` | `sprueche.md` | dem Gitter mit allen Sprüchen |
| `{{bilder}}` | `haendler/*.md` | dem Bild des Ladens |
| `{{angaben}}` | `haendler/*.md` | seinen Sätzen, der Preisliste und den Orten |
| `{{liste}}` | `haendler.md` | dem Gitter mit allen Händlern |
| `{{bilder}}` | `galerie.md` | allen Bildern aus `bilder/galerie/` |
| `{{kacheln}}` | `start.md` | den Kacheln mit den Bereichen |
| `{{karte}}` | `karte.md` | der großen, zoombaren Weltkarte |
| `{{spiel}}` | `spielen.md` | dem Spielfenster |

**Läßt man einen Platzhalter weg, erscheint das Stück nicht.** Wer
den Stadtplan einer Stadt nicht zeigen will, streicht `{{stadtplan}}`
aus ihrer Datei.

Auf Start-, Karten- und Spielseite wird der erste Absatz größer
gesetzt.

**Mehrere Bilder:** Eine Zeile, auf der nichts als Bilder steht,
wird ein eigener Absatz. Zwei Bilder auf zwei Zeilen stehen also
untereinander, zwei in einer Zeile nebeneinander:

```markdown
![eins](a.png)
![zwei](b.png)

![eins](a.png) ![zwei](b.png)
```

Für Fließtext gilt das nicht: Dort werden aufeinanderfolgende Zeilen
wie in Markdown üblich zu einem Absatz zusammengefaßt.

## Eigene Bilder

Ein Bild bindet gewöhnliches Markdown ein:

    ![Was darauf zu sehen ist](mein-bild.png)

Die Datei gehört nach `Homepage/quelle/bilder/eigene/`. Gesucht wird
erst im Bildordner der Seite, dann dort — der bloße Dateiname genügt
also.

Was in der Unterschrift steht, steht später unter dem Bild. Ein Bild
aus einem anderen Ordner nimmt man mit vollem Pfad, etwa
`![](../bilder/towns/town-akuji.png)`.

## Eine fehlende Datei

Fehlt eine Datei, nimmt der Bau den ursprünglichen Text aus
`quelle/seiten/inhalt.json`, den Daten der alten Grav-Seite. So geht
nichts verloren. Eine **leere** Datei ist dagegen eine Entscheidung:
die Seite bleibt dann ohne Text.

Neue Dateien legt `texte.py` an — nur solche, die noch fehlen:

    python3 -I Homepage/werkzeuge/texte.py
