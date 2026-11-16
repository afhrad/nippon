# Gesprächsprotokoll

Fortlaufendes Protokoll der Zusammenarbeit zwischen Thorsten Sommermann (TS) und
Claude (C) an der Neuauflage von *Nippon*.

**Was hier hineingehört:** Fragen, Antworten, Überlegungen, Vorschläge, Abwägungen,
Entscheidungen, Irrtümer und Korrekturen.
**Was nicht:** Programmcode, Datei-Inhalte, Werkzeugausgaben. Dafür gibt es die
Dokumente in `Dokumentation/` und das Repository selbst.

Neueste Sitzung unten anfügen. Format: `## Sitzung N — JJJJ-MM-TT`.

---

## Sitzung 1 — 2026-11-16

### Einstieg

**TS:** Bat zunächst darum, die `CLAUDE.md` zu lesen.

**C:** Las die Projektanweisung. Festgehalten: C64-Legacy-Projekt, ein 1986 von TS
selbst entwickeltes Spiel soll browserfähig werden, Projektsprache Deutsch. Mir fiel
auf, dass das Verzeichnis noch kein Git-Repository war, und ich bot an, als Nächstes
in die vorhandenen Dateien zu schauen.

### Auftrag: Disketten analysieren

**TS:** In `Referenzen/C64` liegen die alten Diskimages. `NIPPON1A/B` und `2A/B` sind
die echten spielbaren Disks, `SOURCEA/B` enthalten den Assembler-Quelltext. Ziel:
das Projekt möglichst 1:1 im Browser spielbar machen. Auftrag: Technologie überlegen,
zunächst aber die Diskettenin­halte analysieren.

**C:** Vorgefunden: 14 D64-Images und daneben bereits entpackte Verzeichnisse. Die
Ordner `SourceA/` und `SourceB/` waren allerdings **leer** — der eigentliche Quelltext
war also noch gar nicht ausgelesen. Weder `c1541` (VICE) noch ein anderes
D64-Werkzeug war auf dem Rechner installiert.

Mein Gedanke dazu: das D64-Format ist gut dokumentiert und simpel genug, um es
direkt zu lesen, statt erst VICE zu installieren. Ich habe daher ein eigenes
Python-Werkzeug geschrieben, das Directory und Datei-Ketten über Track/Sektor
ausliest. Das erwies sich später als Glücksfall, weil drei der Spieldisks ein
Directory gar nicht erst besitzen und ein Standardwerkzeug dort nichts gefunden
hätte.

### Befund 1: Die Datendisks haben kein Dateisystem

`NIPPON1B`, `NIPPON2A` und `NIPPON2B` ließen sich nicht als Dateisystem lesen. Die
Untersuchung der Sektorbelegung zeigte: fast jeder Sektor der Disketten ist belegt,
es gibt kein Directory und keine BAM. Schlussfolgerung: Es sind reine Datendisks,
die das Spiel direkt über Track und Sektor adressiert.

### Befund 2: Der Quelltext ist vollständig erhalten

`SOURCEA` enthält die sechs Hauptmodule (PROCS, NIPPON, ICONS, INTERRUPTS,
EINLEITUNG, TEXTE) samt gemeinsamer Label-Datei und den zugehörigen Objektdateien.
`SOURCEB` enthält Loader, Initialisierung, Sound, Floppy-Code und diverse
Testprogramme.

Die Quelldateien waren zunächst nicht lesbar. Meine erste Vermutung, es handle sich
um Hypra-Ass, war **falsch** — korrigiert, als mir auffiel, dass der Assembler `ASS`
selbst mit auf der Diskette liegt. Es ist also ein von TS selbst geschriebener
Assembler mit einem eigenen Format: Zeilen enden mit CR, Opcodes sind als einzelne
Bytes abgelegt. Die Token-Tabelle fand ich im Binärcode des Assemblers und konnte
daraus einen Detokenizer bauen. Seitdem liegen rund 13.000 Zeilen 6502-Quelltext
lesbar vor.

Lehre daraus, die ich für den weiteren Projektverlauf festhalten möchte: Die
Werkzeuge dieses Projekts stammen aus demselben Haus wie das Spiel. Wenn ein Format
unbekannt ist, liegt der Schlüssel dazu mit hoher Wahrscheinlichkeit auf einer der
Disketten.

### Befund 3: Quelltext und ausgeliefertes Spiel stimmen überein

Ich habe die assemblierten Objektdateien gegen die Spieldatei `A` der Bootdisk
geprüft: PROCS, NIPPON, ICONS, INTERRUPTS und die Texte stimmen zu **100 %** Byte für
Byte überein. Nur die Einleitung weicht ab, sie wird separat nachgeladen.

Das ist der wichtigste Befund der Sitzung. Er bedeutet: Der vorliegende Quelltext
ist exakt der des veröffentlichten Spiels, keine ältere Zwischenfassung. Jede Frage
zum Spielverhalten lässt sich damit am Original klären.

### Befund 4: Eigene Floppy-Routinen

Das Spiel benutzt nicht die Lade-Routinen des Betriebssystems, sondern ein eigenes
serielles Protokoll, und lädt sogar eigenen Code in die Floppy, der dort auf deren
Hardware zugreift. Damit wird die Landkarte während des Spielens im Hintergrund
häppchenweise nachgeladen.

Meine Einschätzung: Das ist technisch beeindruckend, aber für jede Form der
Emulation der schwierigste Punkt — ein Emulator müsste die 1541 vollständig
mitemulieren. Für eine Neuimplementierung dagegen ist es **irrelevant**: Im Browser
liegen die Daten einfach im Speicher. Der gesamte Lade-Apparat entfällt ersatzlos.

### Vorschlag: drei Wege

Ich habe drei Wege vorgeschlagen und bewertet:

1. **Vorhandener C64-Emulator im Browser** (VICE/vc64web als WebAssembly) — schnell
   zum Ziel, garantiert 1:1, aber Ladezeiten und Diskwechsel bleiben, und die
   Commodore-ROMs sind rechtlich heikel.
2. **Emulator mit abgefangenen Floppy-Zugriffen** — Mittelweg, Ladezeiten entfallen,
   Spielcode bleibt original.
3. **Neuimplementierung in TypeScript nach dem Quelltext** — aufwendig
   (Größenordnung Monate), dafür modernisierbar.

Meine Empfehlung lautete Weg 1 als schneller erster Schritt. Ich habe dabei die
Zielsetzung von TS zu eng ausgelegt: „1:1 spielbar" hatte ich als „technisch
identisch" gelesen, gemeint war eher „inhaltlich vollständig".

### Entscheidung

**TS:** Git einrichten. **Weg 3** — Neuimplementierung. Das Spiel soll in etwas
modernerer Art neu erstellt werden, die wesentlichen Elemente bleiben erhalten, die
Bedienung darf angepasst werden. Zusätzlich: Gesprächsprotokoll anlegen, Richtlinien
und Entscheidungen strukturiert in `CLAUDE.md` bzw. Unterdokumenten festhalten.
Anmerkung von TS: „Wir müssen noch viel über das Spiel herausfinden."

**C:** Halte die Entscheidung für gut begründet. Der 100-%-Abgleich aus Befund 3
nimmt Weg 3 sein größtes Risiko: Wir müssen Spielverhalten nicht aus der Erinnerung
rekonstruieren, sondern können es im Zweifel Zeile für Zeile nachlesen. Der Satz
„wir müssen noch viel herausfinden" ist dabei für mich die eigentliche Arbeitsanweisung
— deshalb habe ich `Offene-Fragen.md` als eigenes, gepflegtes Dokument angelegt und
nicht als Absatz irgendwo untergebracht.

Angelegt in dieser Sitzung: Git-Repository, Dokumentationsstruktur, dieses Protokoll,
Übernahme der beiden Analyse-Werkzeuge ins Projekt.

### Mein Versäumnis: der Rest von `Referenzen/`

Beim Einrichten von Git fielen mir in der Liste der vorgemerkten Dateien Namen auf,
die ich noch nie gesehen hatte: `Daten/story.xml`, `Maps/SHOWMAP/SHOWMAP.C`,
`townmaps/`. **Ich hatte in der gesamten Analyse nur `Referenzen/C64/` angesehen**,
weil der Auftrag diesen Pfad nannte — und dabei übersehen, dass daneben acht weitere
Verzeichnisse liegen.

Das ist ein Fehler, den ich festhalten möchte, weil er lehrreich ist: Ich habe die
Pfadangabe im Auftrag als Begrenzung gelesen statt als Einstiegspunkt. Ein Blick in
das übergeordnete Verzeichnis hätte zwei Sekunden gekostet. Für die Zukunft: erst
den Gesamtbestand sichten, dann gezielt vertiefen.

### Befund 5: Es gibt bereits eine umfangreiche Aufbereitung

Was ich übersehen hatte, ist erheblich:

- **PC-Werkzeuge von 1991** (`SHOWMAP.C`, `SHOWCITY.C`), geschrieben von **R. Hoppe**
  in Borland-C. Sie zeichnen die Karten und enthalten die **vollständigen
  Kacheltabellen mit deutschen Namen**.
- **Aufbereitete Spieldaten als XML**: 562 Figuren mit allen Dialogen, die komplette
  Geschichte (68.500 Zeichen), eine Komplettlösung mit 188 Schritten, Händler,
  Rätsel, Monster, Zaubersprüche, Teleporter.
- **Grafik in modernen Formaten**: je 64 Gelände- und Stadtkacheln als PNG,
  Gegner- und Stadtfiguren, 40 fertige Stadtkarten und 20 Handlungssymbole.

Mit den Kacheltabellen war das Kartenformat sofort geklärt — das wäre sonst mühsame
Arbeit gewesen. Meine Hypothese von 320 × 512 Feldern hat sich dabei als **exakt
richtig** erwiesen, `SHOWMAP.C` nennt genau diese Zahlen.

Zur Kontrolle habe ich die vier Kartendateien zusammengesetzt und gezeichnet: Es
erscheint ein zusammenhängender Archipel mit Inseln, Gebirgen, Wäldern und Flüssen.
Dasselbe mit einer Stadt — erkennbare Gebäude, Räume und Wege. Damit ist das Format
nicht nur plausibel, sondern bewiesen.

Interessant am Rande: In der Stadtkarte sind **Buchstaben eigene Kacheln**.
Beschriftungen und Schilder werden direkt in die Karte gelegt. Q und X fehlen, weil
sie in den Texten nicht vorkommen.

### Meine Einschätzung zu diesem Fund

Das verschiebt den Schwerpunkt des Projekts spürbar. Ich war von „wir müssen fast
alles aus dem Assembler rekonstruieren" ausgegangen. Tatsächlich liegen Inhalt,
Texte und Dialoge bereits lesbar vor. Was im Assembler noch gesucht werden muss,
sind die **Regeln und Formeln** — Kampf, Charakterwerte, Preisbildung, Zeit.

Zwei Dinge halte ich dabei für wichtig:

Erstens bleibt das Original maßgeblich. Die XML-Dateien sind eine Interpretation,
entstanden Jahre später und offenbar für eine Webseite. Sie können Fehler oder
Glättungen enthalten. Mir ist bereits eine Unstimmigkeit aufgefallen: Die Disketten
enthalten **39** Städte, die XML-Dateien **40**. Das muss geklärt werden, bevor wir
den Daten vertrauen.

Zweitens ist eine Frage jetzt dringender als vorher: **Woher stammt diese
Aufbereitung, und wer ist R. Hoppe?** Der Name steht sowohl im Startprogramm des
Spiels von 1988 als auch unter den Werkzeugen von 1991. Das betrifft die
Zuverlässigkeit der Daten und möglicherweise auch die Rechtelage.

Eine Beobachtung noch, die zu Befund 2 passt: Zum zweiten Mal lag der Schlüssel zu
einem unbekannten Format auf den Datenträgern selbst — erst der Assembler, nun die
Kacheltabellen. Ich nehme das als Arbeitsregel mit: Bevor ich ein Format mühsam
rückwärts erschließe, suche ich erst das Werkzeug, das es erzeugt hat.

### Angelegt in dieser Sitzung

Git-Repository, Dokumentationsstruktur, dieses Protokoll, drei Analyse-Werkzeuge
(Diskettenleser, Detokenizer, Kartenzeichner) und die Dokumente zu Zielen,
Entscheidungen, Originalanalyse, Datenformaten, offenen Fragen und Werkzeugen.

### Was als Nächstes zu klären ist

Ich habe vorgeschlagen, vor der ersten Codezeile die Analyse zu vertiefen. Die Liste
steht in `Dokumentation/Offene-Fragen.md`. Ganz oben stehen jetzt zwei kurze Fragen
an Thorsten — zur Herkunft der aufbereiteten Daten und zu R. Hoppe —, weil deren
Antwort darüber entscheidet, wie stark wir uns auf dieses Material stützen können.
