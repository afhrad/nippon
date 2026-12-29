# Werkzeuge

Eigene Hilfsprogramme zur Analyse der Originaldaten. Python 3, ohne Fremdpakete.

Alle Werkzeuge **lesen nur** und schreiben niemals in die Originaldaten
([E-006](Entscheidungen.md)).

---

## `d64.py` — Disketten lesen

Liest ein D64-Image: zeigt das Directory an und entpackt auf Wunsch alle Dateien.

```bash
python3 Werkzeuge/d64.py <image.d64>                 # Directory anzeigen
python3 Werkzeuge/d64.py <image.d64> <Zielordner>    # zusätzlich entpacken
```

Die Anzeige nennt je Datei Blockzahl, Name, Typ sowie bei Programmen die
Ladeadresse und die tatsächliche Länge.

**Warum ein eigenes Werkzeug?** Es war kein D64-Werkzeug installiert, und das Format
ist einfach genug. Außerdem besitzen drei der Spieldisketten gar kein Directory —
ein Standardwerkzeug hätte dort nichts gefunden, dieses erlaubt den direkten Zugriff
auf Spur und Sektor.

**Technische Eckdaten:** 35 Spuren, 21/19/18/17 Sektoren je Zone, Directory ab
Spur 18 Sektor 1, Dateien als verkettete Sektoren.

---

## `detok.py` — Assembler-Quelltext lesbar machen

Wandelt eine Quelldatei aus dem selbst entwickelten Assembler-Format in lesbaren
Text um.

```bash
python3 Werkzeuge/detok.py <datei.prg> > <datei.asm>
```

Das Format und die Token-Tabelle sind in
[Originalanalyse.md](Originalanalyse.md), Abschnitt 2, beschrieben. Die Tabelle
wurde aus dem Binärcode des Assemblers `ASS` gewonnen.

**Noch nicht umgesetzt:** Der Rückweg (Assemblieren) fehlt. Für die
Neuimplementierung wird er nicht gebraucht; nützlich wäre er nur, wenn wir eine
Annahme durch einen Vergleichslauf im Emulator prüfen wollten.

---

## `karte.py` — Karten zeichnen

Stellt Welt- und Stadtkarten als PNG dar.

```bash
python3 Werkzeuge/karte.py welt  Referenzen/C64/Maps        ziel.png
python3 Werkzeuge/karte.py stadt Referenzen/C64/DatCity2/akuji  ziel.png
```

Kacheltabellen und Farben stammen aus `SHOWMAP.C` und `SHOWCITY.C` (R. Hoppe, 1991),
die Formate sind in [Datenformate.md](Datenformate.md) beschrieben. Das Werkzeug
schreibt PNG ohne Fremdbibliotheken.

Es diente zunächst der Überprüfung: Dass ein zusammenhängender Archipel und
erkennbare Stadtgrundrisse entstehen, bestätigt die angenommene Geometrie.

⚠️ Die Kachelnamen in `karte.py` sind die von 1991 und an mehreren Stellen
überholt — Kachel 54 heißt dort „Temple", nach der Autorentabelle aber
**Schule**. Maßgeblich ist die berichtigte Tabelle `KACHELN` in `export.py`
(siehe [Datenformate.md](Datenformate.md)).

---

## `schlusskarte.py` — der Kartenausschnitt des Spielendes

```bash
python3 Werkzeuge/schlusskarte.py Dokumentation/Bilder
```

Zeichnet die Südostecke der Weltkarte zweimal: einmal so, wie der Spieler sie
kennt, und einmal so, wie sie nach dem Gebet aussieht. Dazu wechselt das
Werkzeug die drei Blöcke aus, die `EBLCKCHK` im Spiel umleitet (31/1, 32/4 und
33/7 gegen 34/10–12).

Es liest die Weltkarte **von der Spieldiskette**, nach der in Sitzung 20
geklärten Blockregel: 640 Blöcke ab Spur 1, Sektor 0, jeder ein Feld von
16 × 16 Kacheln, 20 nebeneinander. Die Benennung folgt `KACHELN` aus
`export.py`, nicht der überholten Tabelle in `karte.py`.

Erzeugt `schlusskarte-vorher.png` und `schlusskarte-nachher.png` und nennt zum
Schluß, wie viele Felder sich unterscheiden (229 von 163.840).
Siehe [Originalanalyse.md](Originalanalyse.md), Abschnitt 5b.

---

## `texte.py` — Spieltexte aus dem Quelltext

```bash
python3 Werkzeuge/texte.py Referenzen/C64/SourceA/TEXTE.asm
```

Löst die Zeichenketten aus einer detokenisierten Assembler-Datei heraus und
wandelt die PETSCII-Umlaute um. Ergebnis: `Dokumentation/Texte/spieltexte.txt`
mit 232 Zeichenketten.

Das Modul trägt außerdem den **Entschlüssler für Diskettentexte**, den
`stadttexte.py` und `spruchtexte.py` benutzen:

- `entschluessle(bytes)` — XOR 79, Steuerzeichen, Zeichensatz
- `zerlege_ketten(bytes)` — zerlegt einen Block in die mit Bit 7 beendeten
  Einzeltexte

---

## `stadttexte.py` — Stadtdaten von der Diskette

```bash
python3 Werkzeuge/stadttexte.py Referenzen/C64/NIPPON2A.D64 --alle
python3 Werkzeuge/stadttexte.py Referenzen/C64/NIPPON2B.D64 3
```

Liest Städte direkt von den Stadtdisketten, die kein Dateisystem besitzen:
Stadtname, Region, alle Personen mit Namen, Rolle, angenommenen Tonfällen und
Haupttext. Entschlüsselt wird mit `entschluessle` aus `texte.py`; die
Kodierung (XOR 79) ist in [Datenformate.md](Datenformate.md) beschrieben.

Die Texte tragen die **Zeilenumbrüche des Originals** und sind 21 Zeichen
breit — so, wie der Spieler sie sieht.

Ergebnis: `Dokumentation/Texte/stadtdialoge.txt` mit 565 Personen aus 40 Städten.

---

## `spruchtexte.py` — die Schriftrollen der Zaubersprüche

```bash
python3 Werkzeuge/spruchtexte.py Referenzen/C64/NIPPON1B.D64
```

Liest die zehn Spruchtexte von der Kartendiskette ab Spur 33, Sektor 8 und
gibt sie im 21-Zeichen-Raster des Originals aus.

Ergebnis: `Dokumentation/Texte/spruchtexte.txt`.

---

## `grafik.py` — Zeichensätze und Sprites

```bash
python3 Werkzeuge/grafik.py zeichensatz "Referenzen/C64/Editor1b/zs 1" ziel.png
python3 Werkzeuge/grafik.py sprites     "Referenzen/C64/Editor1b/icons" ziel.png
```

Zeichnet beides im C64-Standardformat als PNG.

---

## `export.py` — Spieldaten für den Browser

```bash
python3 Werkzeuge/export.py          # oder: cd Spiel && npm run daten
```

Überführt die Originaldaten nach `Spiel/public/daten/`:

| Datei | Inhalt |
|---|---|
| `weltkarte.bin` | 320 × 512 Bytes, ein Byte je Feld — seit Sitzung 20 von der Spieldiskette gelesen, nicht mehr aus `Maps/` |
| `kacheln.png` | 64 Geländekacheln à 16 × 16 |
| `stadtkacheln.png` | 64 Stadtkacheln à 16 × 16 |
| `stadtkarten.bin` | 40 Städte à 64 × 64 Felder |
| `staedte.json` | Städte, Weltpositionen, 565 Personen mit Texten, Teleporter |
| `figur.png`, `gestalten.png`, `symbole.png` | Sprites |
| `kampf.json` | 20 Waffen, 9 Rüstungen, 32 Gegner mit allen Werten |
| `welt.json` | Kennzahlen, Kacheltabelle, Startwerte, Monatsnamen |
| `animation.json` | die 16 Animationsplätze je Zeichensatz |
| `animationsbilder-welt.png` | die 24 Einzelbilder in Geländefarben |
| `animationsbilder-stadt.png` | dieselben Bilder in Stadtfarben |
| `schriftrolle.png` | die vier Drehphasen der Schriftrolle (16 Zeichen je Phase) |
| `statuszeichen.png` | der Statusbereich-Zeichensatz, 128 Zeichen als weiße Maske |
| `statusfeld.json` | die Bildschirmvorlage des Statusfelds samt Farben und Palette |
| `symbole.png` | die 20 Befehlssymbole, jedes in seiner Farbe aus `Referenzen/sprites/` |

Die erzeugten Dateien sind eingecheckt, damit der Bau des Spiels nicht von den
Disketten abhängt.

---

## `klangprobe.ts` — die Klänge als WAV-Dateien

Das einzige Werkzeug, das kein Python ist: Es benutzt den Klangkern des
Spiels selbst und läuft darum unter `tsx`.

```bash
cd Spiel
npx tsx ../Werkzeuge/klangprobe.ts /tmp/klangprobe
```

Es schreibt die vierzehn Klänge einzeln (`00-hieb.wav` bis `13-floete.wav`)
sowie `gehen.wav`, `fliegen.wav` und `meer.wav`. Gedacht sind sie zum
Vergleich mit den Mitschnitten in `Referenzen/Sounds/` — ins Projekt gehören
sie nicht. Welche Vergleiche damit schon gezogen wurden, steht in
[Klaenge.md](Klaenge.md), Abschnitt 7.

Beim Vergleichen zu beachten: Die Mitschnitte sind mit 128 kbit/s als MP3
gepreßt und tragen oberhalb von 12 kHz keine Energie mehr. Wer Spektren
vergleicht, muß dort abschneiden, sonst mißt er die Pressung und nicht den
Klang.

## Arbeitsablauf

Die Originaldisketten sind bereits vollständig entpackt. Die Schritte sind nur zur
Nachvollziehbarkeit festgehalten:

```bash
# Alle Images ins Verzeichnis entpacken
python3 Werkzeuge/d64.py "Referenzen/C64/SOURCEA.D64" /tmp/sa

# Quelldateien lesbar machen
python3 Werkzeuge/detok.py /tmp/sa/NIPPON.prg > Referenzen/C64/SourceA/NIPPON.asm
```

---

## Noch zu bauende Werkzeuge

Ergibt sich aus [Offene-Fragen.md](Offene-Fragen.md):

- **Musikwandler** — Klang- und Musikdaten lesbar machen (Frage B12).
- **Bildbetrachter** — die Vollbilder `pic 0`–`pic 5` (Frage B11).



## Spielstände speichern und laden (Symbol 7 „Programm")

Der Weg führt über das Spiel selbst, nicht über eine Sondertaste:
**Leertaste** öffnet den Iconmodus, **A/D** blättert zur **Diskette**,
**Enter** löst sie aus. In der Schriftrolle stehen dann drei Einträge —
`SPIEL SPEICHERN`, `SPIEL LADEN`, `PAUSE` — wie im Original ([E-021](Entscheidungen.md)).

Speichern und Laden öffnen dasselbe Fenster mit fünf Plätzen, jeder mit
frei wählbarem Namen; der Titel sagt, worum es geht.

| Taste | Wirkung |
|---|---|
| `W` / `S`, Pfeile | Platz wählen; über den Rand hinaus läuft es um |
| `Enter` | speichern oder laden, je nachdem, wozu das Fenster offen ist |
| `X`, `Entf` | löschen, nach Rückfrage mit `J` |
| `Esc` | schließen |

Beim Speichern wird danach der Name getippt und mit `Enter` bestätigt; ein
belegter Platz bringt seinen bisherigen Namen zum Ändern mit.

**Zwei Sperren aus dem Original** (`SAVEGAME`): Im **Kampf** und in
**Mokuteki**, der Zielstadt, wird nicht gespeichert — dann meldet die Rolle
„DAS IST NICHT MÖGLICH" samt Grund. Das **Laden** ist nirgends gesperrt.

Die Stände liegen als JSON im `localStorage` des Browsers, unter
`nippon.stand.0` bis `nippon.stand.4`. Sie gehören dem einzelnen Besucher
und der einzelnen Herkunft: Wer das Spiel auf eine Webseite stellt, gibt
damit jedem Besucher seine eigenen Stände, ohne daß ein Server etwas davon
erführe. Einzelheiten und die Begründung in
[Entscheidungen.md](Entscheidungen.md), E-020.

Zum Prüfen von Hand:

```javascript
Object.keys(localStorage).filter(k => k.startsWith("nippon"))
JSON.parse(localStorage.getItem("nippon.stand.0"))
localStorage.removeItem("nippon.stand.0")
```

Ein Stand ist knapp tausend Zeichen groß. Gespeichert wird nur, was sich
nicht wiederherstellen läßt — der Charakter, seine Stelle und die Stadt;
Karten, Leute und Gegner entstehen beim Laden neu aus den Spieldaten.

## Das Testmenü im Spiel (Wahltaste-#)

Gehört **nicht** zum Original, sondern ist eine Entwicklungshilfe: Um eine
Stelle der Welt zu prüfen, soll man nicht erst dorthin laufen müssen.
`Spiel/src/admin.ts`.

**Ein versteckter Tastengriff macht es auf** — auf dem Mac **Wahltaste
(Option) + #**, unter Windows und Linux **Strg + #**
([E-036](Entscheidungen.md#e-036--das-testmenü-hängt-an-einem-tastengriff-nicht-an-der-adresse)).
Derselbe Griff schließt wieder, **Esc** ebenfalls. Einen anderen Weg
hinein gibt es nicht: Die Taste **C** tut nichts mehr, und in der
Fußzeile steht kein Hinweis darauf.

Solange es offen ist, zieht es **alle** Tasten an sich — sonst würde ein
getipptes „5“ nebenbei ein Symbol wählen — und das Spiel ruht: niemand
zieht, niemand greift an.

| Taste | Wirkung |
|---|---|
| **1** | Kollisionen an/aus. Aus geht es durch Gelände, Personen und Gegner hindurch. |
| **2** | Schattierung an/aus. Aus entfällt der Schattenwurf des Originals, alles ist sichtbar. |
| **3** | Tag/Nacht: *nach der Uhr* → *Tag* → *Nacht* → *nach der Uhr*. |
| **4** | Position setzen: Spalte tippen, **Enter**, Zeile tippen, **Enter**. **Esc** bricht ab, **Rücktaste** löscht. |
| **5** | Die jetzige Stelle als Startplatz merken. |
| **6** | Startplatz vergessen. |
| **7** | Gold setzen, höchstens 65535 — im Original zwei Byte. |
| **8** | Zahl der **Sklaven** setzen. Sie bestimmt, wie viele Waffen und Rüstungen man tragen darf (siehe [Handel.md](Handel.md), Abschnitt 5), und ist deshalb das bequemste Stellrad, um die Tragfähigkeit zu prüfen. |
| **9** | Alle zehn **Sprüche** und alle zehn **Artefakte** geben, dazu die Zauberkunde des Sensei und volle Weisheit. Die Weisheit wird **nicht** über ihren Höchstwert gehoben: Der Statusbalken reicht nur bis 48, ein künstlicher Wert verdeckte gerade das, was man beim Zaubern sehen will. |
| **0** | Schiff aufs **nächstgelegene offene Wasser** setzen, Pferd auf ein begehbares Nachbarfeld. Die Meldung nennt die Entfernung. Steht man tief im Binnenland, kommt „HIER IST KEIN WASSER IN DER NÄHE". Spart den Weg nach Watashibune und die 1.500 Gold. |
| **L** | Die **Landkarte** zeigen (`ICON17C`) — nur in einer Stadt, denn sie zeigt die Stadt. Draußen heißt es „HIER IST KEINE LANDKARTE“. |

Das **Fernsehbild** stand hier einmal auch — es liegt jetzt auf **F**
und ist von überall zu haben, auch ohne Testmenü
([E-039](Entscheidungen.md#e-039--ein-fernsehbild-über-das-spiel-legen)):
Es ist keine Entwicklungshilfe, sondern Geschmackssache.

### Zwei Fallen beim Prüfen

**Der gemerkte Startplatz geht vor `?stadt=`.** Steht in Punkt 6 noch eine
Stadt, landet man dort, auch wenn die Adresse eine andere nennt — dann
stimmen die Koordinaten nicht mehr mit der Stadt überein, und man sucht
lange nach einem Händler, der in einer ganz anderen Stadt steht. Erst
vergessen, dann die Adresse ändern.

**Viele Stadtleute wandern.** `FIXPMART` Bit 7 macht sie beweglich, und
dann stehen sie nicht an der Stelle, die die Personendaten nennen. Für
einen Versuch nimmt man besser einen unbeweglichen Händler; welche das
sind, steht im Feld `beweglich` von `staedte.json`.

### Der Startplatz überlebt das Neuladen

Punkt 5 legt Ort und Koordinate im `localStorage` ab (`nippon.startplatz`),
nicht im Spielstand: Er ist eine Eigenschaft der *Testsitzung*, nicht des
Charakters. Nach **F5** beginnt das Spiel dort — in der Stadt, wenn man in
einer stand. Die drei Schalter sind bewußt **nicht** dauerhaft; sie beginnen
jedes Mal wie im Spiel.

### Was Tag/Nacht tut

Die Umschaltung erzwingt den Zustand für das Erscheinen der Gegner
(`nurNachts`), stellt die Uhr mit — auf 12 oder 23 Uhr —, damit Anzeige und
Zustand zusammenpassen, und **färbt die Karte um**: Nachts gelten die
Nachtfarben aus dem oberen Nibble der Farbtabelle, siehe
[Datenformate.md](Datenformate.md) unter „Die Nachtfarben“.

Auf *nach der Uhr* zurückgestellt, entscheidet wieder die Stunde — nachts ist
es von 22 bis 4 (`LIGHTCHK`). Wer den Schalter also auf *Nacht* und dann
zurück auf *nach der Uhr* stellt, bleibt im Dunkeln, denn die Uhr steht dann
auf 23.