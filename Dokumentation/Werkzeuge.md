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

---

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

- **Textauszug** — holt alle Zeichenketten aus `TEXTE.asm` und `B TEXTE` und wandelt
  PETSCII nach Unicode (Fragen B10, C2).
- **XML-Leser** — überführt `Referenzen/Daten/*.xml` in eine prüfbare Form und
  gleicht sie gegen die Originaldaten ab (Fragen C1, B4, B17).
- **Grafikbetrachter** — zeigt Zeichensätze, Sprites und Bilder (Frage B11).
- **Stadtdaten-Leser** — zerlegt `q_<name>` in Figuren und Werte (Frage B4).
