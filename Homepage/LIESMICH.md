# Die Webseite von Nippon

Statische Seiten, aus Python gebaut. Kein PHP, keine Datenbank, keine
Laufzeitumgebung — was herauskommt, läuft auf jedem Webserver.

## Bauen

```bash
python3 Homepage/bauen.py              # alles, mit dem Spiel
python3 Homepage/bauen.py --ohne-spiel # schneller, ohne npm
python3 Homepage/bauen.py /pfad/zum/ziel
```

Das Ergebnis liegt in `Homepage/dist/` und ist fertig zum Hochladen.
Zum Ansehen:

```bash
cd Homepage/dist && python3 -m http.server 8000
```

## Woher die Inhalte kommen

| Was | Woher |
|---|---|
| Der Text jeder Seite | `Homepage/quelle/texte/` — eine Datei je Seite |
| Eigene Bilder | `Homepage/quelle/bilder/eigene/` |
| Bilder, Klänge, Schriften | `Homepage/quelle/` |
| Städte, Tore, Fundorte auf der Karte | `Spiel/public/daten/` |
| Die Kartenkacheln | aus `Referenzen/C64/` erzeugt |
| Der Bereich **Analyse** | `Dokumentation/*.md`, unverändert gelesen (E-030) |
| Die Gästebucheinträge | vom Webserver, nicht aus dem Bau (E-031) |
| Das Spiel | `npm run bauen` in `Spiel/` |

Die Analysedokumente werden **nicht kopiert**, sondern beim Bauen
unmittelbar aus `Dokumentation/` gelesen: Es gibt keine zweite
Fassung, die veralten könnte. Welche Dokumente mitkommen, in welcher
Reihenfolge und mit welchem Anrißtext, steht in `ANALYSE` in
`bauen.py`. Ein neues Dokument wird dort eingetragen, sonst erscheint
es nicht.

`Homepage/quelle/` liegt mit im Repository und ist die eigentliche
Quelle. `Homepage/dist/` und die Kartenkacheln entstehen beim Bau und
sind nicht eingecheckt; fehlen die Kacheln, erzeugt `bauen.py` sie.

## Die Texte der Seiten

Der Text jeder Seite liegt als Markdown unter `quelle/texte/` und
wird dort von Hand gepflegt — `staedte/akuji.md` ist der Text der
Stadt Akuji, `start.md` der der Startseite. Was dort steht, erscheint
unter der Überschrift; Karten, Tabellen und Listen werden aus den
Spieldaten erzeugt und stehen nicht in der Datei.

Wo die erzeugten Bilder stehen, bestimmt ebenfalls die Textdatei —
über Platzhalter wie `{{stadtplan}}`, `{{umgebung}}` oder
`{{bilder}}`. Läßt man einen weg, erscheint das Bild nicht. Eigene
Bilder bindet `![Unterschrift](datei.png)` ein; sie gehören nach
`quelle/bilder/eigene/`.

**Wie Bilder angeordnet werden, bestimmt die Zeile.** Eine Zeile, auf
der nichts als Bilder steht, wird ein eigener Absatz:

```markdown
![eins](a.png)          zwei Zeilen, zwei Bilder untereinander
![zwei](b.png)

![eins](a.png) ![zwei](b.png)    eine Zeile: nebeneinander
```

Für Fließtext gilt das **nicht** — dort werden aufeinanderfolgende
Zeilen wie üblich zu einem Absatz zusammengefaßt. Nur so bleiben die
auf sechzig Zeichen umbrochenen Texte lesbar.

Einzelheiten und die vollständige Übersicht:
[quelle/texte/LIESMICH.md](quelle/texte/LIESMICH.md).

## Die Werkzeuge

| Werkzeug | Wofür |
|---|---|
| `bauen.py` | baut die Seite |
| `werkzeuge/sammeln.py` | holt die Inhalte aus dem alten Grav (einmalig) |
| `werkzeuge/texte.py` | legt fehlende Textdateien unter `quelle/texte/` an |
| `werkzeuge/livepruefen.py` | prüft die **hochgeladene** Seite auf fehlende Dateien |
| `werkzeuge/karte.py` | erzeugt die Kachelpyramide für Leaflet, aus `Spiel/public/daten/kacheln.png` |
| `werkzeuge/marker.py` | sammelt die Punkte für die Karte |
| `werkzeuge/gegner.py` | sammelt die 32 Gegner samt Bildern |
| `werkzeuge/loesung.py` | holt den Lösungsweg der Autoren aus `Referenzen/Daten/loesung.xml` |
| `werkzeuge/favicon.py` | erzeugt den Satz Symbole für Browser und Systeme aus `Logo.svg` (braucht ImageMagick) |
| `werkzeuge/ausruestung.py` | Waffen und Rüstungen, schneidet die Waffenbilder aus |
| `werkzeuge/stadtplan.py` | zeichnet alle vierzig Stadtpläne samt Begehbarkeit und die Kacheln der Opferstatuen (D12, D13) |
| `werkzeuge/umgebung.py` | zeichnet die Ausschnitte: wo eine Person in ihrer Stadt steht, wo eine Stadt auf der Karte liegt (D13) |
| `werkzeuge/png.py` | liest und schreibt PNG (ohne PIL) |
| `werkzeuge/pruefen.py` | sucht tote Verweise in der gebauten Seite |

Nach einem Umbau lohnt die Prüfung:

```bash
python3 -I Homepage/werkzeuge/pruefen.py
```

Sie geht jedes `href` und `src` der gebauten Seiten durch und sagt,
welche Ziele fehlen.

## Die Karte

Gerechnet wird in **Feldern**, nicht in Bildpunkten: Die Welt ist 320
Felder breit und 512 hoch, eine Leaflet-Kachel deckt bei Zoom 0 genau
256 Felder ab. Darum ist die Koordinate eines Markers unmittelbar die
Spalte und Zeile aus dem Spielstand. Begründung in
[E-027](../Dokumentation/Entscheidungen.md).

Die Kacheln neu erzeugen, etwa nach einer Änderung an der Weltkarte:

```bash
python3 -I Homepage/werkzeuge/karte.py
python3 -I Homepage/werkzeuge/marker.py
```

## Das alte Grav

`Homepage-Grav/` wird nicht mehr gebraucht. Alles, was von dort
gebraucht wird, steht in `Homepage/quelle/`. Der Ordner wird nur
gelesen, nie geschrieben.

## Das Gästebuch

Es ist das einzige Stück der Seite, das nicht statisch ist: drei
kleine PHP-Dateien nehmen Einträge an und legen sie als JSON ab.
Verschickt wird nichts — unter `wartend.php` steht, was auf eine
Entscheidung wartet. Einmal einzurichten, siehe
[GAESTEBUCH.md](GAESTEBUCH.md).

Die Einträge liegen **außerhalb** dessen, was hochgeladen wird — ein
Upload kann sie also nicht überschreiben. Und `einstellungen.php`,
die das Geheimnis trägt, steht nicht im Repository und wird nie mit
hochgeladen.

## Hochladen

Das Ziel ist `dist/` — vollständig, einschließlich `.htaccess`. Viele
FTP-Programme lassen Punkt-Dateien von sich aus weg; dann fehlen die
Cache-Regeln, und der Browser behält alte Fassungen.

Danach prüfen, ob auch wirklich alles angekommen ist:

```bash
python3 Homepage/werkzeuge/livepruefen.py https://nippon-museum.de
```

Das Werkzeug holt sechs Seiten und jede Datei, an der sie hängt. Es
findet genau den Fall, der die Seite einen Tag lang halb lahmgelegt
hat: `spiel/index.html` war oben, die Datei `assets/index.js`, auf
die sie verwies, nicht.

**Warum das passieren konnte:** Vite nannte seine Dateien nach einer
Prüfsumme — bei jedem Bau anders. Blieb beim Hochladen eine Seite
oder eine Datei zurück, zeigte die eine auf die andere ins Leere.
Seit Sitzung 23 heißen sie fest `assets/index.js` und
`assets/klangwerk-worklet.js`: Jeder Upload überschreibt sauber, was
da war. Gegen den Browser-Cache hilft stattdessen die
Fassungskennung an der Adresse und die `.htaccess`.

Und falls doch einmal etwas fehlt, bleibt das Spiel nicht mehr stumm
schwarz — es schreibt hin, was fehlt.

**Welcher Stand liegt oben?** Das Spiel trägt seit Sitzung 23 oben
rechts seine Fassungsnummer: `JJMMTT.HHMM`, also etwa `261228.1243`
für den 28. Dezember 2026 um 12:43. Vite setzt sie bei jedem Bau neu
ein, von Hand ist daran nichts zu pflegen. `livepruefen.py` liest sie
vom Server und schreibt sie mit hin — ein Blick genügt also, um zu
sehen, ob das Hochladen angekommen ist. Auf dem Entwicklungsserver
steht statt einer Nummer „Entwicklung": Dort sagte sie nichts über
den Stand des Quelltextes, sondern nur, wann der Server gestartet
wurde.
