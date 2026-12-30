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

### Drei Antworten von TS

**TS:** Die XML-Daten stammen aus einer aufbereiteten Fassung für seine Webseite
**nippon-museum.de**. **R. Hoppe ist Rüdiger Hoppe**, sein ältester Freund, mit dem
er das Spiel gemeinsam entwickelt hat. **Markt & Technik hat sämtliche Rechte an
Nippon an die Autoren zurückgegeben** — das Projekt steht rechtlich sauber da.

**C:** Damit sind drei Fragen auf einmal erledigt. Zwei Anmerkungen von meiner Seite:

Die Herkunft der XML-Daten erhöht ihren Wert deutlich. Sie stammen vom Autor selbst,
nicht von Dritten. Trotzdem bleibe ich bei der Einstufung als Aufbereitung: Sie sind
Jahre später entstanden, und zwischen Diskette und Webseite liegt ein
Übersetzungsschritt, der Fehler enthalten kann. Die Unstimmigkeit 39 gegen 40 Städte
ist ja bereits ein Beleg dafür.

Zur Rechtelage: Die Rechte liegen bei **beiden** Autoren. Entscheidungen über eine
Veröffentlichung betreffen damit auch Rüdiger Hoppe. Ich habe das als Frage E7
notiert — nicht als Bedenken, sondern weil es früh bedacht sein will und später
unangenehm wäre.

### Die Webseite lebt — und hat, was uns fehlt

Ich habe geprüft, ob nippon-museum.de noch erreichbar ist. Sie ist es, und sie
enthält Material, das **lokal nicht vorliegt**: eine Bildergalerie mit einer
Diskettensektor-Dokumentation, die Weltkarte als Bild, vier Fassungen der
Geschichte — und vor allem **das vollständige Handbuch**.

Das Handbuch habe ich ausgewertet. Es beantwortet die Bedienfrage nahezu
vollständig:

- **Das Spiel kennt keine Tastenbelegung.** Es wird ausschließlich mit dem Joystick
  bedient, vier Richtungen und ein Knopf.
- Die **20 Befehlssymbole** sind nun vollständig benannt. Das Handbuch beschreibt
  13 davon; die restlichen sieben konnte ich über die Dateinamen in
  `Referenzen/sprites/` ergänzen: Spruch lernen, Zaubern, Schwimmen, Teleport,
  Infravision, Zeit, Verstecken. Dass ausgerechnet Magie und Fortbewegung im
  Handbuch fehlen, ist auffällig — womöglich Absicht, damit der Spieler es selbst
  entdeckt.
- **Charakterwerte:** STR, BEW, GES, TRE sowie die Waffenkenntnis in Prozent
  (ungelernt 25 %, höchstens 100 %, bloße Hände stets 100 %). Dazu Alter und
  gesellschaftlicher Stand.
- **Sieben Gesprächstonfälle**: untertänig, fromm, normal, freundlich, Gold
  bietend, überlegen, bedrohend. Das passt genau zu dem Feld `answertype` in
  `towns.xml`, das mir vorher aufgefallen war.
- Nebenbei eine unabhängige Bestätigung: Die Webseite gibt die Weltkarte mit
  5120 × 8192 Pixeln bei 16 × 16 Pixeln je Feld an — das sind exakt 320 × 512
  Felder.

Eine Einschränkung, die ich wichtig finde und deshalb auch im Dokument vermerkt
habe: Das Handbuch liegt mir **nicht wortgetreu** vor, sondern sinngemäß
zusammengefasst. Zahlenangaben sind verlässlich, Formulierungen nicht. Für Regeln,
die wir später umsetzen, bleibt der Assembler maßgeblich.

### Eine Empfehlung

Das Handbuch ist die beste Einzelquelle zum Spiel, und es liegt **nur auf der
Webseite**. Ich würde es gern als Datei im Projekt haben — am besten direkt aus
Thorstens Unterlagen, gescannt oder als Text. Gleiches gilt für die
Diskettensektor-Dokumentation aus der Galerie, die vermutlich Frage B14 zum Aufbau
der Datendisketten beantwortet.

### Angelegt in dieser Sitzung

Git-Repository, Dokumentationsstruktur, dieses Protokoll, drei Analyse-Werkzeuge
(Diskettenleser, Detokenizer, Kartenzeichner) und die Dokumente zu Zielen,
Entscheidungen, Originalanalyse, Datenformaten, Bedienung, offenen Fragen und
Werkzeugen.

### Was als Nächstes zu klären ist

Die Liste steht in `Dokumentation/Offene-Fragen.md`. Was das Handbuch **nicht**
liefert, sind die Formeln: Es nennt die Größen, nicht ihre Berechnung. Alter,
Standesschwellen, Abnutzung, Trefferwahrscheinlichkeit — all das steht nur im
Assembler. Das ist der nächste große Brocken und zugleich der letzte wirklich
unbekannte Teil des Spiels.

---

## Sitzung 2 — 2026-11-16

### Auftrag

**TS:** „leg los mit dem Kampfsystem".

### Vorgehen

Ich bin vom Groben ins Feine gegangen: erst die Datenstrukturen in `LABEL.asm`,
dann die Routinen in `NIPPON.asm`, zuletzt die Zahlenwerte. Die Reihenfolge war
richtig — die Strukturdefinitionen allein haben schon mehr verraten als erwartet.

### Der fünfte Charakterwert

Gleich der erste Blick in die Charakterstruktur brachte die Antwort auf Frage A15:
Es gibt **fünf** Werte, nicht vier. Neben STR, DEX, HLH und HTP existiert
**`WIT`** — Magie beziehungsweise Verstand —, der im Statusfeld nicht angezeigt
wird. Damit löst sich der Widerspruch zwischen dem Handbuch und den
Rätselbelohnungen auf der Webseite auf.

### Die Wertetabellen liegen im Spiel selbst

Ein Glücksfall: `EHPTS` und `EDATRAM` liegen bei `$7540` und `$7C00` — also
innerhalb der Spieldatei `A`. Ich konnte **alle Gegner- und Waffenwerte direkt aus
dem Binary auslesen**, statt sie aus Editordateien rekonstruieren zu müssen. Dazu
fand sich in `Editor1b/shotdat bas` das BASIC-Programm, das die Waffentabelle
erzeugt — mitsamt den Klarnamen aller 20 Waffen als Kommentar.

Damit sind 20 Waffen und 32 Gegnerarten vollständig beziffert.

### Was mich am Kampfsystem überrascht hat

Drei Dinge, die ich für bemerkenswert halte und die man beim Nachbauen nicht
übersehen darf:

**Erstens der Zufallsgenerator.** `GHRANDOM` zieht eine Zufallszahl mit einer
Bitmaske und **kappt** anschließend alles, was über dem Höchstwert liegt, auf
diesen Höchstwert. Dadurch ist der Höchstwert viel wahrscheinlicher als jeder
andere Wert. Das ist keine Gleichverteilung, und es prägt die Balance spürbar. Wer
das beim Nachbauen durch ein sauberes `random(min, max)` ersetzt, verändert das
Spiel, ohne es zu merken. Ich halte das für die wichtigste Einzelerkenntnis dieser
Sitzung.

**Zweitens der eingebaute Vorteil für den Spieler.** Der Spieler würfelt seinen
Angriff zwischen der Hälfte und dem vollen Wert, der Gegner zwischen 0 und seinem
Wert. Das steht in keinem Handbuch und ist im Spiel nicht sichtbar — aber es
verschiebt jede Begegnung deutlich.

**Drittens die zwei Trefferpunkt-Welten.** Der Spieler hat Trefferpunkte mit
1/256-Auflösung, Gegner nur ganze Zahlen. Die Schadenswerte beider Seiten sind
deshalb **nicht vergleichbar**. Ein Gegnerschaden von 128 ist genau ein
Trefferpunkt; Spielerschaden zählt direkt. Wer das übersieht, baut ein Spiel, das
sich völlig anders anfühlt.

Dazu eine hübsche Entwurfsentscheidung: Erfahrung und Beute werden **erst beim
bewussten Beenden des Kampfes** mit dem Symbol „Gehen" gutgeschrieben. Wer
wegläuft, bekommt nichts.

### Was ich nicht klären konnte

Die Nahkampf-Schadenswerte der Gegner ergeben keine erkennbare Ordnung: Eine
Fledermaus richtet mehr Schaden an als ein Drache. Meine Vermutung ist, dass
Gegner mit Fernwaffen ihren eigentlichen Schaden über das Geschoss verursachen und
der Nahkampfwert bei ihnen kaum zum Tragen kommt. Das habe ich als Frage A19
notiert, statt es zu glätten — es könnte auch schlicht eine Unwucht im Original
sein, und die gehört dann übernommen.

Außerdem fehlt in `landsprites/` der Gegner Nr. 10, dessen Werte durchaus Gewicht
haben (Abwehr 100, 60 Erfahrungspunkte). Frage A20 — vielleicht weiß Thorsten es.

### Stand

Die Fragen A1, A2, A3, A15 und A18 sind beantwortet. Der Spielkern ist damit zu
einem guten Teil rekonstruiert: Werte, Kampf, Aufstieg, Ausrüstung, Abnutzung.

Als Nächstes würde ich mir die **Magie** vornehmen — den Wert `WIT`, die elf
Sprüche und die sieben Symbole, die das Handbuch verschweigt. Das ist der größte
zusammenhängende weiße Fleck, der noch übrig ist.

---

## Sitzung 3 — 2026-11-16

### Auftrag

**TS:** „notiere die offenen fragen und mach mit dem Magiesystem weiter".

**C:** Die offenen Punkte aus Sitzung 2 habe ich eingetragen, einschließlich der
beiden Fragen, die ich mündlich gestellt hatte: ob der unsichtbare Spielervorteil
beim Würfeln Absicht war (A21) und ob die Verzerrung in `GHRANDOM` gewollt oder
Nebenwirkung der Bitmasken-Lösung ist (A22). Die zweite halte ich für die
wichtigere, weil sie entscheidet, ob wir eine Eigenart nachbauen oder eine
Spielregel.

### Magie hängt am Wert WIT

Der in Sitzung 2 gefundene fünfte Charakterwert ist zugleich der
Magiepunktevorrat. Zwei Regeln dazu haben mich überrascht:

**Ein Fehlversuch kostet alles.** Reicht der Vorrat für einen Spruch nicht, wird
`WIT` auf 0 gesetzt — nicht etwa der Spruch abgelehnt. Das ist eine harte Strafe
für schlechtes Haushalten und steht in keinem Handbuch.

**Magie regeneriert nur einmal täglich**, um 4:00 Uhr morgens, dann aber
vollständig. Es gibt keinen Trank und keine Rast. Damit wird die Tagesplanung zum
eigentlichen Spielelement: Man muss morgens entscheiden, wofür der Vorrat reicht.

Eine Kuriosität am Rande: Die Routine heißt `SUNSET`, läuft aber bei
Sonnenaufgang. Vermutlich ein Überbleibsel aus der Entwicklung.

### Zehn Sprüche, nicht elf

Alle zehn sind benannt und beziffert: Saimuji, Yukuri, Kajiboru, Kamban, Naosu,
Tsuranuku, Mukeru, Mosha, Kyofu, Deguchi. Mosha ist mit 15 Punkten der teuerste,
Mukeru mit 2 der billigste.

`spells.xml` auf der Webseite führt allerdings **elf** Sprüche auf. Einer ist zu
viel, oder im Quelltext fehlt einer. Das ist bereits die zweite Unstimmigkeit
zwischen Webseite und Original nach den 39 gegen 40 Städten — ich notiere sie als
A23, ohne sie zu bewerten.

Besonders elegant finde ich die Wirkungsdauer: Anhaltende Zauber enden nicht nach
einer festen Zeit, sondern **zur nächsten vollen Spielstunde**. Der
Unverwundbarkeitszauber Kamban setzt deshalb beim Wirken die Minutenzahl auf 0 und
sichert sich so eine volle Stunde. Wer ihn ohne diesen Kniff kurz vor der vollen
Stunde wirken würde, hätte ihn verschwendet.

### Die sieben fehlenden Symbole sind geklärt

Spruch wählen, Zaubern, Schwimmen, Teleport, Infravision, Zeit und Verstecken.
Damit ist Frage D6 erledigt und die Befehlsliste des Spiels vollständig.

### Ein Nebenbefund, der eine alte Frage löst

Der Teleport begrenzt die Zielkoordinaten auf 640 × 1024 — genau das Doppelte der
Kartengröße von 320 × 512 Feldern. Die Spielerposition wird also in **halben
Feldern** geführt.

Damit löst sich Frage B18 auf: Die Teleporter-Koordinaten in der XML-Datei, deren
Höchstwerte von 501 und 642 nicht zur Karte passen wollten, stehen schlicht in
diesen halben Feldern. Die Daten waren die ganze Zeit richtig, nur meine Annahme
über die Einheit war falsch.

### Zeit und Alterung

Der Kalender läuft 60 Minuten → 24 Stunden → 31 Tage → 12 Monate. **Die Figur
stirbt mit 80 Jahren** (Frage A16). Da die Alterung nur jährlich greift, ist nicht
das normale Spielen der Treiber, sondern die Lehrzeit bei Waffen- und
Magielehrern, die den Kalender sprunghaft vorrücken lässt. Das Handbuch deutet
genau das an, nun ist es beziffert.

Natürliche Heilung gibt es alle drei Stunden, +1 auf STR, DEX, GES und TRE. Sie
entfällt vollständig bei Hunger, Krankheit oder Fluch — dieselben drei Zustände,
die auch den Schlaf nutzlos machen. Das System ist hier bemerkenswert konsequent:
Wer sich nicht versorgt, erholt sich überhaupt nicht mehr.

### Stand

Die Spielregeln sind jetzt zum größten Teil rekonstruiert: Kampf, Charakterwerte,
Aufstieg, Magie, Zeit, Alterung, Regeneration. Was noch fehlt, ist vor allem die
**Wirtschaft** — Handel und Preisbildung — sowie das Verhalten der Gegner.

Neue offene Fragen aus dieser Sitzung: A23 (zehn oder elf Sprüche), A24 (Wirkung
von Kyofu), A25 (warum Stadt 38 kein Deguchi erlaubt) und A26 (die Flüche).

---

## Sitzung 4 — 2026-11-16

### Auftrag

**TS:** „Fragen notieren und Handel beginnen".

### Die Preise sind Daten, keine Formel

Die erste Erkenntnis nimmt dem Thema die Schwierigkeit: Jeder Händler lädt beim
Betreten einen eigenen 256-Byte-Block von der Stadtdiskette, und darin stehen
**seine Preise**. Es gibt keine Angebot-und-Nachfrage-Rechnung und kein Feilschen
beim Kauf. Für die Neuimplementierung heißt das: Preise sind schlicht eine
Tabelle.

### Eine erfreuliche Bestätigung

Die Warenzahlen aus `haendler.xml` — 16 Waffen, 8 Rüstungen, 6 Nahrungsmittel,
13 Waffenschulen und so fort — stimmen **exakt** mit der Tabelle `EQUIPLIST` im
Spiel-Binary überein. Nach den beiden Unstimmigkeiten bei Städten und
Zaubersprüchen ist das die erste harte Bestätigung, dass die Daten der Webseite
verlässlich sind. Ich habe Frage C1 entsprechend eingeschränkt: Für die
Händlerdaten ist sie beantwortet.

### Der eigentliche Fund: Lebenszeit ist die Währung

Jede Schulung — bei der Waffenschule wie beim Sensei — ruft `LEHRZEIT` auf, und
die addiert **zwei Jahre auf das Alter**. Bei einem Tod mit 80 Jahren bedeutet
das eine harte Obergrenze von rund **30 Schulungen im ganzen Spielerleben**.

Das ändert meine Sicht auf das Spiel. Gold ist nicht der Engpass — man kann sich
jede Waffe kaufen, aber nicht die Zeit, sie alle zu beherrschen. Der Spieler muss
sich früh festlegen, worin er gut werden will, und jede Festlegung ist
unwiderruflich. Die Waffenkenntnis ist zugleich, wie in Sitzung 2 festgestellt,
der stärkste Hebel im Kampf.

Diese Verzahnung von Lernen, Altern und Sterben halte ich für den elegantesten
Mechanismus des ganzen Spiels. Sie ist nirgends erklärt, ergibt sich aber
zwingend aus den Zahlen.

### Wofür Sklaven da sind

Der Hinweis im Handbuch, man solle sich umsehen, wer „beim Tragen helfen" kann,
meint den Sklavenhändler: Die Höchstzahl mitführbarer Waffen und Rüstungen
beträgt **1 plus Anzahl der Sklaven**. Damit ist Frage A14 beantwortet.

Der Preis dafür ist beachtlich: 20 Gold Lohn pro Sklave und Monat. **Wer nicht
zahlen kann, verliert einen Sklaven — und der nimmt die gerade getragene Waffe
und Rüstung mit.** Ein Meister-Samurai für 8.000 Gold kann also an einer
versäumten Zahlung von 20 Gold verloren gehen. Hart, aber einprägsam.

### Vier Symbole muss man kaufen

Der Sensei verkauft Ausdauer, Schwimmen, Verstecken, Infravision und Zaubern —
und schaltet damit genau vier der sieben Symbole frei, die das Handbuch
verschweigt. Jetzt ergibt das Verschweigen Sinn: Diese Fähigkeiten soll der
Spieler selbst entdecken, sie gehören nicht zur Grundausstattung.

### Woran ich mich gestoßen habe

Beim Heiler kostet „verjüngen" **100 Gold für zehn Lebensjahre** — also fünf
weitere Schulungen zum Preis einer Portion Honigwaben. Gemessen daran, wie knapp
Lebenszeit sonst ist, wirkt das wie eine Unwucht. Entweder habe ich eine
Begrenzung übersehen, oder es ist tatsächlich eine Lücke in der Balance. Ich habe
es als Frage A27 notiert statt es stillschweigend zu glätten — nach
[E-002](Dokumentation/Entscheidungen.md) gehört auch eine Unwucht übernommen,
wenn sie im Original so ist.

Ebenso rätselhaft: Man kann für 100 Gold **absichtlich zehn Jahre altern**. Dafür
muss es einen Grund geben, vermutlich eine Aufgabe, die ein bestimmtes Alter
verlangt (A28).

### Stand

Die Wirtschaft ist vollständig rekonstruiert. Damit sind die großen Regelblöcke
beisammen: Kampf, Charakterwerte, Aufstieg, Magie, Zeit, Alterung, Regeneration
und Handel.

Was den Charakter betrifft, fehlt noch der Block Hunger, Müdigkeit, Krankheit und
Flüche. Danach bleiben Gegnerverhalten und Gesprächsmechanik.

---

## Sitzung 5 — 2026-11-16

### Auftrag

**TS:** „weiter mit Hunger, Müdigkeit, Krankheit und Flüchen".

### Ein Netz aus Folgekosten

Die vier Zustände sind mehr als Zeitdruck. Was mir beim Durchgehen auffiel: Jeder
einzelne von ihnen **schaltet die natürliche Heilung ab** — also genau die
Erholung, die ihn beheben würde. Wer hungert und krank ist, verliert vier
Trefferpunkte pro Stunde und regeneriert nichts. Krankheit senkt zudem dauerhaft
die Gesundheit, und weil `MAXHTP` aus Gesundheit und Stärke berechnet wird, sinkt
damit auch die Obergrenze der Trefferpunkte.

Das ist konsequent zu Ende gedacht, und es macht Versorgung zu einem echten
Spielelement statt zu lästigem Beiwerk.

### Die Zahlen hinter den Handbuchtexten

Die vage Angabe „einige NIPPON-Stunden" aus dem Handbuch sind **genau 6 Stunden**
zwischen der Müdigkeitswarnung und dem Zusammenbruch. Hunger kostet danach
1 Trefferpunkt je Stunde, Krankheit 1 Gesundheit und 3 Trefferpunkte.

Beim Essen ist mir eine hübsche Eigenheit aufgefallen: Reis ist mit 1 Stunde je
Goldstück das mit Abstand wirtschaftlichste Essen, Honigwaben mit 0,12 das
teuerste. Trotzdem sind Honigwaben sinnvoll — weil nur 20 Rationen in die Taschen
passen. Man zahlt also nicht für Nährwert, sondern für Nährwert **je Ration**.
Das ist eine stille, nirgends erklärte Abwägung.

### Der Wachhund ist die beste Anschaffung des Spiels

Beim Schlafen läuft je Spielstunde eine Warteschleife: 40 Durchläufe ohne
Wachhund, **4 mit**. Der Schlaf vergeht also zehnmal schneller, und damit sinkt
die Zeit, in der die Figur wehrlos daliegt, um 90 %. Für 700 Gold ist das die
unauffälligste und zugleich wirksamste Kaufentscheidung — das Handbuch verrät
davon nichts.

### Die vier Flüche und ein durchdachtes Detail

Flüche bekommt man durch falsch beantwortete Rätsel. Es sind vier: ein Verfolger,
Stummheit, unlesbare Schrift und Siechtum. Die vier Dienste des Beschwörers —
„frei sein", „sprechen", „lesen", „heilen" — entsprechen ihnen genau, und ihre
Namen sagen, welchen sie aufheben. Eine saubere Eins-zu-eins-Zuordnung.

Besonders gefallen hat mir eine Ausnahme im Code: Die Stummheit verbietet jedes
Gespräch — **außer mit dem Beschwörer**. Ohne diese Ausnahme wäre der Fluch nicht
heilbar und das Spiel in einer Sackgasse. Das ist bewusst abgefangen worden. Beim
Nachbau müssen wir darauf achten, diese Ausnahme nicht zu verlieren.

Der Verfolger passt sich außerdem der Charakterstufe an: erst ein Riese, dann ein
Behemoth, dann eine Harpie und ab Stufe 3 Tatsu — der stärkste Gegner des Spiels.

### Der Startcharakter, und was er über das Spiel verrät

Zum Schluss habe ich die Datei `chardat.beginner` dekodiert. Sie ist eine
Werteliste des Charaktereditors und entspricht byteweise dem Charakterblock.

Das Ergebnis hat zwei Dinge erklärt, die ich vorher falsch eingeschätzt hatte:

**Die Maximalwerte starten niedrig** — 8, 5, 9 und 8, nicht 48. Die 48 aus
Sitzung 2 ist das absolute Limit, nicht der Normalfall. Dazwischen liegt das
ganze Spiel. Gesteigert werden die Maxima durch Rätsel, und damit ist das
Rätselsystem nicht Beiwerk, sondern **der eigentliche Fortschrittsmechanismus**.
Ich habe es als nächsten Schritt vorgemerkt.

**MAXWIT ist am Anfang 0.** Magie ist für einen neuen Charakter vollständig
gesperrt. Erst der Sensei-Kauf „Zaubern" für 5.000 Gold öffnet sie, danach muss
der Wert über Rätsel aufgebaut werden. Jetzt ergibt auch das Schweigen des
Handbuchs über die Magie Sinn: Sie ist kein Grundbestandteil, sondern ein
Spätspiel-Zweig, den man sich verdienen muss.

Nebenbei: Das Spiel beginnt am 4. Tag des 10. Monats im **Jahr 682**, um 14 Uhr,
mit 300 Gold und bloßen Händen. Der Charakter ist 20 Jahre alt und hat damit
60 Jahre bis zum Tod — also rund 30 Schulungen.

### Stand

Alle Regeln, die den Charakter betreffen, sind rekonstruiert. Was bleibt:
das Rätselsystem, das Gegnerverhalten und die Gesprächsmechanik.

---

## Sitzung 6 — 2026-11-16

### Auftrag

**TS:** „weiter mit dem Rätselsystem".

### Der Fortschrittsmechanismus des Spiels

Die Vermutung aus Sitzung 5 hat sich bestätigt, und zwar deutlicher als erwartet.
Rätsel steigern die Maximalwerte nicht um einen Betrag, sondern **springen auf
feste Stufen: 12, 24, 36, 47**. Vom Startwert 8 aus sind das genau vier Sprünge
je Fähigkeit — und bei vier steigerbaren Fähigkeiten genau **16 Rätsel**. Die
Zahlen gehen glatt auf, das ist kein Zufall, sondern Entwurf.

Damit lässt sich die Struktur des ganzen Spiels in einem Satz sagen: Erkunden
liefert Wissen, Wissen löst Rätsel, Rätsel heben die Maximalwerte, und
Lebenszeit begrenzt, wie viel davon in Können umgesetzt werden kann. Gold und
Erfahrungspunkte sind demgegenüber Nebengrößen.

Besonders deutlich wird das bei der Magie: `MAXWIT` beginnt bei 0. Selbst nach
dem Sensei-Kauf für 5.000 Gold bleibt der Vorrat leer, bis das erste
Magie-Rätsel gelöst ist. Magie ist damit doppelt verdient — einmal mit Gold,
einmal mit Wissen.

### Die Härte des Systems

Jedes Rätsel wird nur einmal gestellt. Eine falsche Antwort bringt einen Fluch
**und** kostet die Fähigkeitsstufe endgültig. Man darf die Antwort verweigern und
den Text noch einmal lesen, aber nicht zweimal raten. Das ist unversöhnlich, und
ich halte es für richtig so — es macht das Zuhören in den Städten wertvoll.

Denn das ist der eigentliche Kniff: Die Rätsel fragen **Wissen über die Spielwelt**
ab. Orte, Personen, Geschichte, Zahlenverhältnisse. Raten hilft nicht, nur
Erkunden und Zuhören.

### Zwei Rätsel bestätigen unsere eigene Analyse

Beim Durchgehen der Rätseltexte bin ich auf zwei Antworten gestoßen, die
Befunde aus früheren Sitzungen unabhängig bestätigen:

In Fujokawa lautet die richtige Antwort **„zehn Sprüche"**. Damit ist Frage A23
entschieden: Das Spiel kennt zehn Zaubersprüche, die Angabe von elf auf der
Webseite ist ein Fehler. Schöner hätte sich das nicht klären lassen — das Spiel
beantwortet die Frage selbst.

In Minami-kado wird gefragt, wie lang die Nächte von Nippon sind. Antwort:
**6 Stunden**. Genau das hatte ich in Sitzung 3 aus `LIGHTCHK` herausgelesen,
Nacht von 22:00 bis 04:00.

Das gibt mir Zuversicht für die bisherige Arbeit: Die aus dem Assembler
gewonnenen Zahlen decken sich mit dem, was das Spiel selbst als Wissen abfragt.

### Ein mutmaßlicher Fehler

An einer Stelle bin ich hängengeblieben. Beim Lösen eines Rätsels nimmt der Code
einen laufenden Stärkebonus des Heilers zurück, damit dieser beim Ablaufen nicht
den neuen Maximalwert überschreibt. Die Prüfung lautet `CPX #STR` — `SHOPRAM+4`
ist aber ein Index von 0 bis 4, während `STR` als Bitmaske mit dem Wert 1
definiert ist. Geprüft wird damit auf Index 1, also Geschick statt Stärke.

Wenn ich das richtig lese, könnte ein Stärke-Rätsel, das man während eines
aktiven „kräftigen" löst, seine Wirkung wieder verlieren. Das ist ein schmaler
Sonderfall, aber ein echter.

Ich habe es als Frage A34 notiert und **nicht** stillschweigend korrigiert. Nach
[E-002](Dokumentation/Entscheidungen.md) ist der Quelltext maßgeblich, und ob
ein Fehler im Original behoben wird, sollte eine bewusste Entscheidung sein — am
besten von dem, der ihn vor fast vierzig Jahren geschrieben hat.

### Noch eine Lücke in den Webdaten

`raetsel.xml` führt 15 Rätsel auf, das Spiel kennt 16. Es fehlt eines der
Kategorie Gesundheit — die Verteilung lautet dort 4 Geschick, 4 Magie, 4 Stärke,
aber nur 3 Gesundheit. Notiert als C6. Das ist nach den Städten und den Sprüchen
die dritte kleine Lücke in der Aufbereitung; die Struktur stimmt aber jedes Mal,
es fehlt nur jeweils ein Eintrag.

### Stand

Das Regelwerk ist bis auf zwei Blöcke rekonstruiert: Es fehlen das
Gegnerverhalten und die Gesprächsmechanik mit den sieben Tonfällen. Danach
liegt das Spiel vollständig als Spezifikation vor.

---

## Sitzung 7 — 2026-11-16

### Auftrag

**TS:** „mache mit gegnerverhalten weiter".

### Die Welt wird gefährlicher, je besser man wird

Der auffälligste Befund steckt in einer unscheinbaren Tabelle von 16 Werten.
Jede Gegnerart hat eine Erscheinungsschwelle, und von dieser Schwelle wird die
**Charakterstufe abgezogen**. Mit jeder Stufe steigt also die Begegnungsrate,
und zwar am stärksten bei den seltenen Gegnern: Tatsu erscheint auf Stufe 0 mit
2 %, auf Stufe 9 mit 6 % — dreimal so oft.

Das ist die mechanische Entsprechung zu dem Satz im Handbuch, ein höherer Stand
mache das Spiel schwieriger. Aufstieg bringt in Nippon keine Erleichterung. Man
wird stärker, aber die Welt zieht nach. Das finde ich bemerkenswert
unsentimental für ein Spiel von 1986.

Die Schwellen selbst sind hübsch sortiert: Fledermäuse, Spinnen, Mönche, Bauern
und Händler erscheinen **immer**, der Drache mit 2 %. Die Welt ist also dicht
bevölkert, aber überwiegend harmlos.

### Man macht sich seine Feinde selbst

Nur **ein Viertel** der Gegner erscheint von vornherein feindselig, in Städten
sogar niemand. Feindselig wird jemand vor allem dadurch, dass der Spieler das
Symbol „Angreifen" wählt — das setzt das Feindseligkeitsbit bei **allen**
Umstehenden gleichzeitig.

Dazu passt der Spruch *Mukeru*: Er kippt dieses Bit bei allen Gegnern. Wer ihn
im falschen Moment wirkt, macht aus friedlichen Bauern und Mönchen eine
feindselige Menge. Ob das Absicht war oder ein netter Nebeneffekt, weiß ich
nicht — es ist jedenfalls konsequent.

### Eine alte Frage ist gelöst

In `SECHRCHK` fiel mir ein `AND #64` auf eine Kartenbyte auf. Das war der
Schlüssel zu Frage B16, die seit Sitzung 1 offen war: Was bedeuten die oberen
zwei Bits jedes Kartenfeldes?

Ich habe alle 163.840 Felder ausgezählt und nach Geländeart aufgeschlüsselt. Das
Ergebnis ist eindeutig:

- **Bit 6 = unpassierbar.** Gesetzt bei Wasser (99 %), Bergen (99 %),
  Winterbergen (99 %) und Fuji (100 %), bei Land, Hügeln, Sumpf, Wald und Pässen
  dagegen nie.
- **Bit 7 = verdeckendes Gelände.** Gesetzt bei Bergen und Wald zu 99 bis 100 %,
  sonst nie. Es markiert genau die *hohen* Dinge.

Der zweite Befund hat dann noch etwas anderes erklärt. `SPRSHADE` sorgt dafür,
dass Figuren hinter solchen Feldern verschwinden — und prüft als Allererstes
`INFRAFLG`. **Infravision schaltet das vollständig ab.** Für 4.000 Gold beim
Sensei bekommt man also nicht Nachtsicht, sondern Durchsicht: Alle Gegner werden
sichtbar, auch hinter Wald und Bergen. Damit ist auch Symbol 13 endgültig
geklärt.

Ein Detail, das mich gefreut hat: Burgen tragen Bit 6 nur in der oberen Hälfte.
Die untere ist betretbar — das ist der Eingang.

### Verstecken wirkt absolut

Ist `HIDEFLG` gesetzt, überspringt der Code die Angriffsprüfung vollständig. Ein
versteckter Spieler wird **nicht angegriffen**, unabhängig davon, wie feindselig
die Umgebung ist. Keine Wahrscheinlichkeit, keine Abstufung. Zusammen mit der
Infravision sind das zwei echte taktische Werkzeuge und keine Spielereien.

### Stand

Es fehlt nur noch ein Block: die Gesprächsmechanik mit den sieben Tonfällen.
Danach liegt das Regelwerk des Spiels vollständig als Spezifikation vor.

---

## Sitzung 8 — 2026-11-16

### Auftrag

**TS:** „ja" — der letzte Block, die Gesprächsmechanik.

### Die härteste Regel des Spiels

Jede Person nimmt nur bestimmte Tonfälle an, hinterlegt als Bitmaske. Trifft man
daneben, setzt der Code Bit 7 — und **die Person spricht nie wieder mit dem
Spieler**. Nicht in dieser Begegnung, sondern überhaupt nicht mehr. Samt ihren
Texten, ihren Hinweisen und, falls sie ein Rätsel stellt oder handelt, auch
diesen Möglichkeiten.

Da die Rätselantworten aus Gesprächen stammen, kann ein unbedachtes „Bedrohend"
einen Fortschrittsweg unwiderruflich schließen. Das Handbuch warnt davor mit
keinem Wort.

Ein Detail hat mich dabei aufhorchen lassen: Diese eine Zeile steht unter
`IFZ CHEATMODE`, ist in der Cheat-Fassung also abgeschaltet. Offenbar war schon
damals klar, wie hart die Regel in der Praxis ist. Das ist nebenbei auch ein
erster Hinweis darauf, was die Cheat-Disketten unterscheidet (Frage A13).

### „Normal" ist fast immer richtig

Die Auszählung über alle 558 Personen mit Gesprächsdaten zeigt eine klare
Ordnung:

- normal: 501 Personen
- freundlich: 382
- bestechen: 332
- fromm: 134
- überlegen: 71
- untertänig: 45
- bedrohen: **19**

„Bedrohend" wirkt also bei rund 3 % der Leute. Die seltenen Tonfälle sind keine
Geschmacksfrage, sondern Spezialschlüssel für wenige, besondere Personen. Wer
sie beim Nachbau gleichmäßiger verteilt, nimmt ihnen die Bedeutung.

Bestechen ist übrigens der einzige Tonfall, der etwas kostet: 10 Gold je
Versuch. Damit ist auch Frage A29 beantwortet — der Tonfall wirkt **nur** auf
Gespräche, nicht auf Preise.

### Saimuji ist die Versicherung

Wirkt die Hypnose, nimmt der Code statt des tonfallabhängigen Werts das
**Maximum** der drei hinterlegten Fragenzahlen. Der Spruch liefert also immer
das bestmögliche Ergebnis, unabhängig vom Ton — und schützt zugleich davor, eine
Person für immer zu verlieren.

Das ist für mich der schönste Fund dieser Sitzung: Die Spruchbeschreibung auf
der Webseite sagt wörtlich „Sie wird dann alle ihre Geheimnisse verraten", und
der Code macht exakt das. Magie und Gesprächssystem sind bewusst miteinander
verzahnt, nicht nebeneinandergestellt.

### Noch eine Bestätigung der Webdaten

Zwei Strukturmerkmale aus `towns.xml` decken sich exakt mit dem Quelltext: nie
mehr als drei Tonfälle je Person — genau die drei Tabellen `FIXPAANZ1-3` — und
Fragenzahlen von 0 bis 3, was in drei Bit passt.

Damit zeichnet sich ein Muster ab, das ich für belastbar halte: Die Aufbereitung
der Webseite ist **strukturtreu**. Alle bisher gefundenen Abweichungen — eine
Stadt, ein Spruch, ein Rätsel — waren fehlende Einzeleinträge, nie falsche
Strukturen. Das spricht für Übertragungslücken, nicht für Missverständnisse.

### Ein Blick auf die Speicherknappheit

Beim Durchgehen der Personendatenstruktur fiel mir auf, dass `FIXPSHOP` im
oberen Nibble die Rätselnummer trägt und `FIXPAANZ3` den Warenlisten-Versatz des
Händlers. Zwei Tabellen, jeweils doppelt belegt. Auf einem Rechner mit 64 KB war
offensichtlich kein Byte übrig — und beim Nachbau muss man wissen, dass diese
Felder nichts miteinander zu tun haben.

### Das Regelwerk ist vollständig

Mit diesem Dokument sind alle Spielregeln von Nippon aus dem Original
rekonstruiert: Karten und Formate, Steuerung, Kampf, Magie, Zeit, Handel,
Zustände, Rätsel, Gegnerverhalten und Gespräche. Neun Dokumente.

Was bleibt, sind **Inhalte** — Texte, Quests, Geschichte — und die
**Darstellungsformate**: Zeichensätze, Sprites, Bilder, Musik. Dazu die
technischen Entscheidungen zur Umsetzung, die ich bewusst offengelassen habe
([E-003](Dokumentation/Entscheidungen.md)), bis klar ist, was das Spiel braucht.
Jetzt ist es klar.

---

## Sitzung 9 — 2026-11-16

### Auftrag

**TS:** „ja arbeite die 3 punkte oben ab" — Texte, Darstellungsformate,
technische Entscheidungen.

### Punkt 1: die Texte

Die Texte des Hauptprogramms waren schnell gewonnen: 232 Zeichenketten aus
`TEXTE.asm`, Umlaute über PETSCII (`@`=Ä, `[`=Ö, `]`=Ü, `^`=ß). Nebenbei fiel
die Antwort auf Frage C4 ab — das neunte Artefakt heißt **„DAS AMULET VON HI"**.
Und die Artefaktliste hat elf Einträge, nicht neun: Es kommen „DREI RÄDER AUS
STEIN" als zweizeiliger Eintrag und „EINE INSCHRIFT" hinzu.

Die Stadtdialoge waren der eigentliche Brocken. Sie liegen auf den
Stadtdisketten, die kein Dateisystem haben. Über `CITYLOAD` und `GETTUS` konnte
ich die Blockaufteilung rekonstruieren: 30 Blöcke je Stadt, davon 16 Karte,
2 Personendaten, 12 Text.

Zur Kontrolle habe ich die Stadtkarten gegen die bekannten Dateien aus
`DatCity2/` gehalten — 24 von 40 stimmten exakt. Damit war die Adressierung
belegt.

### Das Alphabet steht rückwärts

Die Texte waren trotzdem unlesbar. Weder PETSCII noch Bildschirmcodes passten,
und meine Häufigkeitsanalyse führte zunächst in die Irre.

Der Durchbruch kam über einen Abgleich: `towns.xml` kennt den ersten Text von
Teijnashi, und den konnte ich Byte für Byte danebenlegen. Daraus ergab sich
`H`=`$07`, `I`=`$06`, `E`=`$0A`, `R`=`$1D` — und beim Sortieren fiel es auf:

> **Das Alphabet ist rückwärts abgelegt.** A–O liegen rückwärts auf `$00`–`$0E`,
> P–Z rückwärts auf `$15`–`$1F`. Auch die Ziffern sind rückwärts: `$7F` = 0.

Bestätigt hat es sich an einer hübschen Stelle. Ein Kind in einer Stadt zählt
beim Versteckspiel, und mit der Rückwärtstabelle liest sich das als
„5..4..3..2..1..0 ICH KOMME !!!". Mit jeder anderen Deutung wäre dort Unsinn
gestanden.

Warum rückwärts? Ich vermute, der Zeichensatz der Städte war so angeordnet, dass
die Kacheln mit Nummer 0 beginnen mussten und die Buchstaben hinten anschlossen —
und dann war es einfacher, sie absteigend einzutragen. Das ist aber Vermutung.

### towns.xml ist verlässlich

Mit dem Dekoder konnte ich endlich prüfen, was seit Sitzung 1 offen war:
**565 Personen aus 40 Städten** gegen die Webseitendaten gehalten. Ergebnis:
**97,7 % wortgleich.** Die verbleibenden 13 Abweichungen sind Kleinigkeiten in
der Zeichensetzung.

Damit ist Frage C1 beantwortet, und ich halte die aufbereiteten Daten jetzt für
eine belastbare Zweitquelle — nicht als Ersatz für das Original, aber als
verlässliche Gegenprobe.

### Punkt 2: die Darstellungsformate

Hier gab es keine Überraschungen, und das ist die gute Nachricht. Zeichensätze
und Sprites liegen im **C64-Standardformat** vor: 8 Bytes je Zeichen, 64 Bytes je
Sprite. Ich habe beide gerendert, sie sind sofort brauchbar.

Zwei Dateigrößen haben mich gefreut, weil sie frühere Befunde bestätigen:
`icons` enthält **genau 20** Sprites — die 20 Befehlssymbole. `spell icons`
enthält **genau 10** — die zehn Zaubersprüche. Beides passt lückenlos zu dem,
was ich in Sitzung 3 und 8 aus dem Code gelesen hatte.

Offen bleiben die Vollbilder `pic 0`–`pic 5` und die Musik.

### Punkt 3

Den dritten Punkt — die technischen Entscheidungen — möchte ich nicht allein
treffen. Er betrifft Darstellung, Auflösung und den Umgang mit der Grafik, und
das sind gestalterische Fragen, bei denen die Meinung des Autors zählt. Ich lege
sie Thorsten vor.

### Stand

Alle Inhalte liegen lesbar vor: 232 Programmtexte, 565 Personen mit Dialogen,
Karten, Zeichensätze, Sprites. Zusammen mit dem Regelwerk aus den Sitzungen 2
bis 8 ist die Analyse damit im Wesentlichen abgeschlossen.

### Punkt 3: die Entscheidungen

Ich habe Thorsten vier Fragen vorgelegt, bei denen seine Meinung als Autor zählt.
Alle vier wurden im Sinne meiner Empfehlung entschieden:

- **Originalgrafik 1:1 übernehmen.** Zeichensätze und Sprites unverändert, nur
  sauber skaliert. Eine Überarbeitung bleibt später möglich, weil die Grafik in
  einer eigenen Schicht liegt.
- **Pixelgenau skaliert**, ohne Glättung und ohne Röhrenmonitor-Effekt.
- **Alle 20 Befehlssymbole gleichzeitig sichtbar**, anklickbar, mit
  Tastenkürzeln. Die Symbole selbst bleiben unverändert — es ändert sich nur der
  Zugriff darauf. Das ist genau die Trennlinie aus den Projektzielen: Gestaltung
  bleibt, Bedienung darf modernisiert werden.
- **Spielbarer Kern zuerst.** Weltkarte, Bewegung, Darstellung — danach Städte,
  Kampf und Regeln.

Die technische Grundlage habe ich daraufhin festgelegt: TypeScript, **Canvas 2D**
mit einer internen Auflösung von **320 × 200**, ganzzahlig skaliert, kein
UI-Framework. WebGL habe ich bewusst verworfen — das Spiel zeichnet Kacheln und
höchstens acht Sprites, dafür ist Canvas 2D mühelos ausreichend, und jede weitere
Schicht wäre nur Aufwand ohne Gewinn.

Festgehalten als E-003 (geschärft) sowie E-007 bis E-010.

### Damit endet die Analysephase

Neun Sitzungen, neun Fachdokumente, sechs Werkzeuge. Das Regelwerk ist
vollständig, die Inhalte liegen lesbar vor, die Formate sind entschlüsselt, und
die technischen Entscheidungen sind getroffen.

Als Nächstes beginnt die Umsetzung: Projektgerüst, Datenaufbereitung, und dann
die erste Fassung, in der man durch Nippon laufen kann.

---

## Sitzung 10 — 2026-11-16

### Auftrag

**TS:** „ja" — mit der Umsetzung beginnen.

### Das Gerüst

Angelegt ist ein eigenständiges Projekt unter `Spiel/`: TypeScript, Vite, kein
Framework. Dazu ein Exportwerkzeug, das die Originaldaten in browsertaugliche
Formate überführt — Weltkarte als rohe Bytes, Kacheln und Sprites als PNG,
Kennzahlen als JSON. Die erzeugten Dateien sind mit eingecheckt, damit der Bau
nicht von den Disketten abhängt.

Die erste Fassung zeigt die Weltkarte in einem Fenster von 20 × 8 Feldern, die
Spielfigur in der Mitte, darunter Charakterwerte, Spielzeit und die Leiste mit
allen zwanzig Befehlssymbolen. Bewegung mit Pfeiltasten oder WASD,
Hindernisprüfung über das Sperrbit der Karte.

### Ein Fehler, den ich erst im Bild gesehen habe

Die erste Fassung zeigte die Figur mitten im Ozean auf einem ein Feld breiten
Landstreifen. Der Grund war ein Fehler von mir, der bis in Sitzung 1
zurückreicht.

`SHOWMAP.C` zeichnet die Weltkarte um 90° gedreht, und ich hatte das für die
Ausrichtung der Welt gehalten. Tatsächlich ist es eine Eigenart jenes Programms:
Ein Bildschirm mit 640 × 480 Punkten kann keine 512 Zeilen darstellen, also hat
Rüdiger das Bild gekippt, damit es passt.

**Die Welt ist in Wirklichkeit hochformatig: 320 Felder breit, 512 hoch.** Das
passt auch unmittelbar zur Spielerposition, die das Original in `PLRPOSX`
(0–319) und `PLRPOSY` (0–511) führt — darauf hätte ich früher kommen können.

Ich habe den Export korrigiert und die Stelle in `Datenformate.md`
richtiggestellt, mitsamt einer Warnung, damit niemand später erneut darauf
hereinfällt. Danach zeigte das Bild eine glaubwürdige Landschaft mit Wiesen,
Sumpf, einem Fluss mit zwei Brücken, Bergen im Westen und Wald im Osten — und
die Figur stand an Land.

Bemerkenswert fand ich, dass der Fehler neun Sitzungen lang unentdeckt blieb.
Er hatte keine Auswirkung, solange ich nur analysierte; erst das laufende Bild
hat ihn sichtbar gemacht. Das spricht für die Entscheidung E-010, früh etwas
Spielbares zu bauen.

### Prüfen statt hoffen

Einen Versuch, die Bewegung über einen ferngesteuerten Browser zu prüfen, habe
ich abgebrochen — unter virtueller Zeit feuern Zeitgeber und Bildschleife nicht
zuverlässig, und ich wollte kein Ergebnis, dem ich nicht trauen kann.

Stattdessen habe ich die Bewegungslogik aus der Bildschleife herausgelöst und
acht Tests dagegen geschrieben, die mit der **echten Weltkarte** laufen: Maße,
Startplatz, Schritt, Sperrbit bei Wasser und Bergen, Verhalten am Kartenrand und
der Kalender. Alle acht laufen durch.

Das ist ohnehin der bessere Aufbau: Die Regeln liegen jetzt in einer Schicht, die
unabhängig von der Darstellung prüfbar ist. Für Kampf, Magie und Handel werde ich
das genauso halten.

### Stand

Das Spiel lässt sich starten, man kann durch Nippon laufen, und die
Hindernisprüfung stimmt mit dem Original überein. Die Startwerte sind die echten
aus `chardat.beginner`: 20 Jahre alt, 300 Gold, bloße Hände, 14 Uhr am 4. Tag des
10. Monats im Jahr 682.

Als Nächstes stünden die Städte an — Betreten über die Stadtkacheln, Stadtkarte,
Personen und Gespräche. Dafür sind alle Daten bereits erschlossen.

---

## Sitzung 11 — 2026-11-16

### Auftrag

**TS:** „weiter mit den Städten".

### Wie man eine Stadt betritt

Überraschend für mich: Das Spiel prüft **nicht**, ob man auf einer Stadtkachel
steht. `SEARCHEXE` vergleicht die Spielerposition Byte für Byte mit einer Liste
fester Orte — Städte, Tore, weitere Plätze — und nur bei genauer
Übereinstimmung öffnet der Knopf die Stadt. Die Kachel ist bloß die sichtbare
Markierung.

Die Liste liegt in `Editor1b/citypos`, wieder als Assembler-Quelltext: 41 Städte,
13 Tore, 6 weitere Orte. Beim Nachrechnen fiel die Gegenprobe günstig aus: Der
erste Toreintrag lautet (135, 392), und `teleporter.xml` nennt für Kokai nach
Atatakami genau diese Werte.

### Drei Gegenproben, die alle aufgingen

Diese Sitzung bestand zu großen Teilen aus Zuordnen, und dreimal hat sich eine
Annahme sauber bestätigen lassen:

**Personenpositionen.** Wushi-san steht in den Diskettendaten bei (16, 20). Geteilt
durch zwei ergibt das Feld (8, 10) — und `towns.xml` gibt für ihn das Rechteck
128,160 bis 144,176 Bildpunkte an, also dasselbe Feld. Positionen stehen auch
hier in halben Feldern.

**Gestalten.** `FIXPTYP & 31` trifft genau den Index der Figurenbilder auf der
Webseite: 12 = Bushi, 15 = Händler, 30 = Mönch, 11 = Geisha. Der Sprite-Zeiger im
Code nutzt allerdings nur `& 15`.

**Warum nur 16 Gestalten für 32 Arten?** Weil je zwei Arten sich eine Gestalt
teilen und sich allein durch die Farbe unterscheiden — Fledermaus und Vampir,
Spinne und Weiße Spinne, Bushi und Pilger. Die Farbe kommt aus derselben
`ECOL`-Tabelle, die ich in Sitzung 2 für den Kampf ausgelesen hatte. Eine
sparsame Lösung, die mir gut gefällt.

### Was jetzt läuft

Man kann eine Stadt betreten und wieder verlassen, indem man an den Rand geht.
Die Stadtkarte zeigt sich mit dem eigenen Zeichensatz, die Personen stehen an
ihren Plätzen, in ihrer Gestalt und in ihrer Farbe.

Ein Detail hat mich beim ersten Bild gefreut: In Akuji steht der Stadtname
**als Buchstabenkacheln in der Karte**. Genau das hatte ich in Sitzung 1 aus der
Kacheltabelle gelesen — Buchstaben sind dort eigene Kacheln —, aber es im Bild zu
sehen ist etwas anderes als es in einer Tabelle zu lesen.

### Das Gespräch, mit seiner Härte

Angesprochen wird, wer direkt daneben steht. Es erscheint die Wahl aus den sieben
Tonfällen, „Gold bietend" mit dem Hinweis auf die zehn Goldstücke.

Die harte Regel aus Sitzung 8 habe ich **unverändert übernommen**: Wer den
falschen Ton wählt, verschließt die Person für immer. Sie wird danach
abgedunkelt dargestellt und schweigt. Nach [E-002](Dokumentation/Entscheidungen.md)
gilt das Original, und ich halte die Regel für einen wesentlichen Teil des
Spielgefühls — sie macht Zuhören wertvoll. Ob wir sie später mildern, sollte eine
eigene, bewusste Entscheidung sein und nicht nebenbei passieren.

### Prüfen

Sechzehn weitere Tests gegen die Originaldaten, zusammen jetzt 24. Sie decken
unter anderem ab, dass alle 40 Städte Namen, Region und Weltposition haben, dass
keine zwei auf demselben Feld liegen, dass der Startplatz jeder Stadt begehbar
ist, dass niemand mehr als drei Tonfälle annimmt — und das Gesprächsverhalten
einschließlich des endgültigen Verschließens.

Für die Sichtprüfung habe ich einen Entwicklungsschalter eingebaut: `?stadt=<nr>`
startet unmittelbar in einer Stadt. Der bleibt drin, er ist für die weitere
Arbeit nützlich.

### Offen geblieben

Die Kachelfarben stammen weiterhin aus `SHOWMAP.C` und `SHOWCITY.C`, nicht aus
den echten C64-Farbdaten. Wo `ZS1FARBDT` herkommt, habe ich noch nicht gefunden —
notiert als B20.

---

## Sitzung 12 — 2026-11-16

### Auftrag

**TS:** „weiter mit dem Kampfsystem".

### Zuerst die Zahlen

Alle Tabellen kamen aus dem Spiel-Binary in eine Datei: 20 Waffen mit Schaden,
Trefferwert und Fernwaffen-Merkmal, 9 Rüstungen mit den Werten aus `PARMOR`,
32 Gegnerarten mit Trefferpunkten, Waffe, Treffer, Abwehr, Erfahrung, Schaden,
Farbe und Erscheinungsschwelle.

Zwei Flaggen in `ECOL` habe ich dabei mit ausgewertet: Bit 6 bedeutet
„erscheint nur nachts", Bit 5 „immer feindselig". Zehn Arten sind Nachtwesen,
darunter Tatsu, Tengu und Harpie. Bemerkenswert ist, wer in der Liste der stets
Feindseligen steht: neben Oger und Drache auch Priester, Mönch und Pilger. Auf
der Weltkarte ist nicht jeder Mönch ein freundlicher Mönch.

### Der Zufallsgenerator, und ein Test, der mich korrigiert hat

`GHRANDOM` habe ich Befehl für Befehl nachgebaut. Beim Prüfen bin ich dann über
meine eigene Erwartung gestolpert: Ich hatte angenommen, ein hoher Zufallswert
liefere den Höchstwert. Tatsächlich wird **zuerst maskiert und erst danach
gekappt** — 200 wird mit der Maske 31 zu 8, und das liegt unter dem Mindestwert.
Der Test war falsch, nicht der Code.

Das fand ich lehrreich: Hätte ich den Test an die Umsetzung angepasst, ohne
nachzusehen, wäre mir entgangen, dass ich das Verfahren selbst falsch im Kopf
hatte. Ich habe die Reihenfolge jetzt ausdrücklich im Testnamen festgehalten.

Ein zweiter Test weist die Verzerrung nach: Über alle 256 Zufallswerte kommt der
Höchstwert häufiger heraus als jeder andere. Das ist die Eigenart, vor der ich in
Sitzung 2 gewarnt hatte, und sie ist jetzt gegen Veränderung abgesichert.

### Was läuft

Angreifen macht alle Umstehenden feindselig, wie im Original. Danach schlägt der
Feuerknopf in Blickrichtung zu. Treffer, Schaden, der Soforttod mit rund vier
Prozent, die Abnutzung der Ausrüstung nach dem dritten Schaden, der unsichtbare
Spielervorteil beim Würfeln, die Sonderwürfe eins zu sechzehn — alles drin.

Erfahrung und Beute sammeln sich während des Kampfes an und werden **erst beim
Symbol „Gehen" gutgeschrieben**. Wer wegläuft, bekommt nichts.

Gegner erscheinen nach der Schwellentabelle, höchstens drei gleichzeitig, nicht
direkt neben der Figur und nicht auf unpassierbarem Grund. Ein Viertel von ihnen
ist feindselig, sofern die Art es nicht ohnehin immer ist. Feindselige suchen
den Spieler, friedliche ziehen ziellos umher.

### Prüfen

Elf weitere Tests für den Kampf und elf für die Gegnerwelt, zusammen jetzt 59.
Sie sichern unter anderem die Waffentabelle gegen das Original ab, die
Verzerrung in `GHRANDOM`, den 16-Bit-Schaden am Spieler, den Schild, die beiden
Sonderwürfe, die Abnutzung, die Stufengrenze bei neun und dass Verstecken jeden
Angriff verhindert.

### Offen

Die Trefferpunkte des Spielers werden noch nicht angezeigt, wenn sie sich ändern
— die Statuszeile zeigt `TRE`, aber der Bruchteil bleibt unsichtbar. Das ist
originalgetreu, fühlt sich aber beim Spielen womöglich unklar an. Außerdem fehlen
die Geschosse: Fernwaffen schlagen derzeit wie Nahwaffen zu.

---

## Sitzung 13 — 2026-11-16

### Hinweis von TS

**TS:** „die sprites sehen noch nicht echt aus. wir hatten sie meines erachtens
als multicolor sprites definiert. wo die farben definiert waren, weiss ich nicht"

### Der Hinweis war richtig

Im Rasterinterrupt steht `LDA #255 / STA V+28` — das ist `$D01C`, und damit sind
**alle acht Sprites mehrfarbig**. Je zwei Bit bilden einen doppelt breiten Punkt
mit vier möglichen Zuständen: durchsichtig, zwei gemeinsame Farben und die
eigene Farbe des Sprites.

Ich hatte die Sprites als einfarbige Bitmuster gezeichnet. Dabei kommt gestreifter
Unsinn heraus statt einer Figur — was Thorsten sofort gesehen hat und ich nicht.
Dass mir die Gestalten in Sitzung 11 „erkennbar" vorkamen, war Wunschdenken: Ich
hatte eine Erwartung an das Bild und habe sie hineingelesen.

### Wo die Farben stehen

Die beiden gemeinsamen Farben werden im Interrupt aus `MCA` und `MCB` nach
`$D025` und `$D026` geschrieben. Gesetzt werden sie in `INIT`:

```
MCA = 10   (hellrot)
MCB = 0    (schwarz)
```

Die eigene Farbe je Sprite kommt bei Gegnern und Stadtpersonen aus `ECOL` — der
Tabelle, die ich schon für den Kampf ausgelesen hatte. Für die Spielfigur fand
sich eine eigene Tabelle in `PROCS.asm`:

```
ARMCOLDTB  DAT 11,9,2,12,11,9,2,12,10
```

Neun Werte für neun Rüstungen. Damit ist nebenbei die Angabe des Handbuchs
belegt, die Farbe der Spielfigur richte sich nach der Rüstung — was ich in
Sitzung 2 noch als bloße Behauptung notiert hatte.

Und noch eine Sache fiel dabei ab: Beim Zaubern der Infravision setzt `ICON13`
`MCA = 0` und `MCB = 2` und alle eigenen Farben auf null. Deshalb sieht die Welt
unter Infravision anders aus.

### Umsetzung

Der Export liefert jetzt zwei Ebenen je Sprite-Blatt: eine mit den fest
eingefärbten Anteilen und eine Maske für die eigene Farbe. Das Spiel tönt die
Maske und legt die feste Ebene darüber. Das Ergebnis wird je Kombination aus
Gestalt und Farbe einmal berechnet und behalten.

Aus den gestreiften Mustern sind damit Fledermäuse, Spinnen, Oger und Schlangen
geworden, und die Spielfigur ist eine Figur.

### Was ich daraus mitnehme

Ich hätte das selbst prüfen können — `V+28` steht sichtbar im Interrupt, den ich
in Sitzung 7 für `SPRSHADE` schon gelesen hatte. Dass ich es übersehen habe,
liegt daran, dass ich beim Export nicht gefragt habe, in welchem Modus die
Sprites laufen, sondern das C64-Standardformat angenommen habe.

Für den Rest des Projekts: Bei jedem Grafikformat zuerst den Darstellungsmodus
im Quelltext nachsehen, nicht den Standard annehmen. Dasselbe steht noch für die
Zeichensätze aus — ob die Karte im Mehrfarbenmodus läuft, habe ich bisher nicht
geprüft.

---

## Sitzung 14 — 2026-11-16

### Auftrag

**TS:** Verweis auf ein Video des Spiels, dazu: „redesigne den mainscreen und
achte auf den schattenwurf. die schattenroutine war eines der highlights des
spiels"

### Was ich nicht konnte

**Ich kann keine Videos ansehen.** Bewegte Bilder sind mir nicht zugänglich; ich
habe die Seite abgerufen, aber YouTube lädt Titel, Beschreibung und Transkript
per JavaScript nach, sodass auch davon nichts ankam.

Das habe ich vorweg gesagt, statt so zu tun, als hätte ich das Spiel gesehen.
Stattdessen bin ich an die Quelle gegangen, die ohnehin maßgeblich ist — den
Assembler.

### Die Schattenroutine

Sie ist tatsächlich bemerkenswert. Das Verfahren:

Die Karte wird **vom Spieler nach außen** gezeichnet — erst seine Zeile, dann
aufwärts, dann abwärts; innerhalb jeder Zeile von seiner Spalte nach rechts und
nach links. Trifft das Zeichnen auf ein hohes Feld, wird der Bereich dahinter
sofort mit einem Schattenzeichen überschrieben. Das Feld selbst kommt danach
und bleibt sichtbar. Und beim Weiterzeichnen bricht die Zeile am ersten bereits
beschatteten Feld ab.

Aus diesen drei einfachen Regeln ergibt sich eine echte Sichtlinie: Man sieht
eine unregelmäßige Lichtung um sich herum, begrenzt vom jeweils nächsten
Hindernis. Auf einem C64 in Echtzeit, ohne eine einzige Multiplikation.

Die Form des Schattens hängt davon ab, wo das Hindernis steht: in derselben
Spalte ein senkrechter Streifen, in derselben Zeile ein waagerechter, schräg
dahinter der ganze Viertelbereich. Das ist grob, sieht aber im Bild
überzeugend aus — und es ist billig, was damals den Ausschlag gegeben haben
dürfte.

Zwei Feinheiten, die dazugehören: Die Schattenzeichen 252 bis 255 werden bei
jedem Schritt weitergeschaltet, der Schatten flimmert also leicht. Und zu Pferd
oder zu Schiff ist er abgeschaltet — man sieht dann über die Hindernisse hinweg.

Dass die Infravision die Sprite-Priorität aufhebt, hatte ich in Sitzung 7 schon
gefunden; jetzt fügt es sich zusammen: Sie lässt einen durch den Schatten sehen.

### Der Bildschirm

Beim Nachsehen für den Statusbereich fand ich etwas, das ich bisher falsch
gemacht hatte: Das Original zeigt die Charakterwerte **nicht als Zahlen,
sondern als senkrechte Balken** am linken Rand. Sieben Zeichen hoch, jedes für
acht Einheiten, das unterste rot und die übrigen grün.

Und eine Kleinigkeit, die mir gefällt: **Der Magiebalken erscheint erst, wenn
man beim Sensei das Zaubern gelernt hat.** Vorher sind es vier Balken. Das passt
genau zu dem, was ich in Sitzung 5 über `MAXWIT = 0` herausgefunden hatte — der
Spieler sieht erst dann, dass es Magie überhaupt gibt.

Das Textfeld heißt im Handbuch „Papierrolle"; das habe ich übernommen.

### Prüfen

Elf Tests für den Schattenwurf, zusammen jetzt 70. Sie sichern die drei
Schattenformen, dass das Hindernis selbst sichtbar bleibt, dass das
nächstgelegene gewinnt, dass die Gegenrichtung frei bleibt und dass der Schatten
zu Pferd abgeschaltet ist.

### Woran ich zweifle

Ich habe das Spiel nie laufen sehen. Die Umsetzung folgt dem Quelltext, aber ob
sie **aussieht** wie das Original, kann ich nicht beurteilen — besonders bei
Farben, Flimmern und der genauen Aufteilung des Statusbereichs. Hier bin ich auf
Thorstens Urteil angewiesen.

---

## Sitzung 15 — 2026-11-16

### Auftrag

**TS:** „ja das passt alles soweit. schalte bitte aktuell den kampfmodus aus.
den betrachten wir ein anderes mal"

### Umgesetzt

Der Kampf ist abgeschaltet, aber nicht entfernt. In `main.ts` steht dafür eine
einzelne Konstante:

```
const KAMPF_AKTIV = false;
```

Solange sie falsch ist, erscheinen keine Gegner, es greift niemand an, und das
Symbol „Angreifen" meldet nur, dass der Kampf ruht. Die Regeln in `kampf.ts` und
`gegnerwelt.ts` bleiben unberührt und werden weiter von den Tests abgedeckt —
alle 70 laufen durch.

Ich habe den Code bewusst **nicht gelöscht**. Die Kampfregeln waren mühsam genug
zu rekonstruieren, und sie sind vollständig geprüft; sie verschwinden zu lassen
hieße, die Arbeit beim Wiederanschalten noch einmal zu machen. Eine Konstante
ist billiger als ein Rückbau.

Nebeneffekt: Die Welt ist jetzt friedlich, man kann in Ruhe erkunden. Für die
nächsten Schritte — Händler, Karte, Spielstand — ist das eher hilfreich.

### Nebenbei bestätigt

Die vier Balken im Statusbereich sind jetzt gut zu erkennen (S, B, G, T) — der
fünfte für Magie fehlt richtigerweise, weil `MAXWIT` bei null steht.

---

## Sitzung 16 — 2026-11-16

### Hinweis von TS

**TS:** „zunächst sind die sprites beim laufen animiert, sowohl die gegner als
auch alle anderen beweglichen leute. schau mal ob du animationen findest"

### Gefunden

Die Animation steckt in der Struktur des Sprite-Zeigers, die ich schon in
Sitzung 7 gelesen, aber nicht zu Ende gedacht hatte:

```
Zeiger = 64 + Gestalt × 8 + Richtung × 2 + Bild
```

Das letzte Bit ist das Animationsbild. Jede Gestalt hat also vier Richtungen zu
je **zwei Bildern**. Mir war damals die Formel aufgefallen, aber ich hatte das
„× 2" nicht hinterfragt — dabei steht die Antwort direkt darin.

Zwei Routinen schalten um:

- **`PLSPRANI`** für die Spielfigur. Solange gescrollt wird, zählt `PLANICTR`
  herunter und schaltet alle vier Durchläufe mit `EOR #1` um. Im Stehen wird
  stattdessen das Grundbild der Richtung gesetzt.
- **`MEJOB3A`** für Gegner und Stadtleute, dort jeden zweiten Schritt ihres
  Zählers.

Dazu zwei Sonderfälle, die ich mitgenommen habe: Im Wasser zeigt die Figur ein
eigenes Sprite (`SWIMSHP` = 251), und `MEJOB4` dreht einen Gegner auf der Stelle
nach der Tabelle 6,4,0,2.

### Ein Fehler nebenbei

Beim Nachsehen der Richtungsnummern fand ich meine Zuordnung falsch. Im
Quelltext steht es auskommentiert:

```
MAPMOVDAT  DAT 128,00,129,1
;          OB ,UN,LI ,RE
```

Also 0 = oben, 1 = unten. Ich hatte oben und unten vertauscht — die Figur schaute
beim Gehen also in die falsche Richtung. Dass mir das nicht aufgefallen ist,
liegt daran, dass ich die Sprites bis Sitzung 13 als einfarbige Streifenmuster
gezeichnet hatte; da sieht man keine Blickrichtung.

### Die Stadtleute bewegen sich auch

Der Hinweis auf „alle anderen beweglichen leute" führte auf `FIXPMART`: Ist
Bit 7 gesetzt, zieht die Person umher, sonst steht sie fest (`MESJOBA`).
Das trifft auf **199 der 565 Personen** zu — ich hatte bisher alle starr
stehen lassen.

Jetzt gehen sie umher, drehen sich dabei in Laufrichtung und wechseln das Bild.
Sie weichen einander, der Spielfigur und Hindernissen aus.

### Prüfen

Zehn Tests für die Animation, zusammen jetzt 80. Sie sichern die
Zeigerformel, die Richtungszuordnung nach `MAPMOVDAT`, dass sich die acht Lagen
einer Gestalt nicht überschneiden, und den Bildwechsel beim Laufen.

### Was ich daraus mitnehme

Das ist nach den Multicolor-Sprites das zweite Mal, dass Thorsten etwas sieht,
was ich übersehen habe — und beide Male stand die Antwort im Quelltext, den ich
schon gelesen hatte. Der Unterschied: Er weiß, wie das Spiel **aussehen** soll,
und prüft das Bild gegen diese Erwartung. Ich prüfe den Code gegen sich selbst.

Für die weitere Arbeit heißt das: Bei allem Sichtbaren lohnt die Frage, ob es
sich auch **bewegt** — und ich sollte öfter fragen, statt das Standbild für
fertig zu halten.

---

## Sitzung 17 — 2026-11-16

### Fehlermeldung von TS

**TS:** „Enter/Space zum Betreten funktioniert nicht"

### Ursache

In `ausloesen()` wurde zuerst das gewählte Symbol ausgewertet und erst danach
geprüft, ob die Figur auf einer Stadt steht. Voreingestellt ist Symbol 2
(„Gehen"), und dessen Behandlung kehrte sofort zurück — die Stadtprüfung wurde
nie erreicht. Seit dem Abschalten des Kampfes tat „Gehen" zudem gar nichts mehr,
sodass der Knopf vollständig wirkungslos war.

Das war kein Flüchtigkeitsfehler in der Umsetzung, sondern eine falsch
übernommene Reihenfolge. Im Original steht sie andersherum:

```
PLAYERC   JSR SEARCHEXE      ; erst der Ort
          BMI PLAYERCA       ; nichts da → Symbolmenü
          BEQ PLAYERCB       ; Stadt → CITYLOAD
PLAYERCA  JMP ICONMAIN
```

Der Ort geht also vor dem Symbol. Steht man auf einer Stadt, öffnet der Knopf
die Stadt, gleichgültig was gewählt ist.

### Behoben

Die Entscheidung liegt jetzt in `src/knopf.ts` als eigene Funktion mit dem
Verweis auf `PLAYERC`. Dadurch ist sie prüfbar, und die Reihenfolge steht an
einer Stelle statt verstreut im Ablauf.

Fünf Tests dazu, darunter einer, der genau den gemeldeten Fall festhält: Mit
dem voreingestellten Symbol „Gehen" muss das Betreten gelingen. Zusammen jetzt
85 Tests.

### Was ich daraus mitnehme

Die bisherigen 80 Tests prüften alle die Regeln — Kampf, Magie, Schatten,
Gespräche — aber **keiner prüfte das Zusammenspiel der Bedienung**. Genau dort
saß der Fehler. Ich hatte das Betreten in Sitzung 11 nur über den
Entwicklungsschalter `?stadt=0` angesehen und nie den Weg über den Knopf.

Für die weitere Arbeit: Wenn ich eine Abkürzung zum Prüfen einbaue, prüft sie
nicht den Weg, den der Spieler nimmt. Den muss ich zusätzlich gehen.

---

## Sitzung 18 — 2026-11-16

### Hinweis von TS

**TS:** „Die Farben auf dem Land und in der Stadt sehen anders aus." Dazu ein
Standbild aus einem Video.

### Das Bild hat geholfen, wo das Video nicht ging

Ein Standbild kann ich auswerten, ein Video nicht. Daraus war sofort zu sehen,
wo ich danebenlag: **Wasser ist violett, nicht blau**, und das Gelände steht auf
**schwarzem Grund**, nicht auf dunklem Grün.

### Die Farbtabelle gefunden

Frage B20 war seit Sitzung 11 offen. Die Antwort steht in `ZSLOAD`: Zehn
Sektoren ab **Spur 35, Sektor 6** werden nach `$9000` geladen, und `ZSDATCPY`
verteilt sie:

- 256 Bytes **eine Farbe je Zeichen** → `ZS1FARBDT`
- 256 Bytes Animationsdaten
- 2.048 Bytes Zeichensatz

Jede Datendiskette trägt ihren eigenen Satz. Dass ich die Tabelle so lange nicht
fand, lag daran, dass ich nach einer *Datei* gesucht hatte — sie liegt aber roh
auf einer festen Spur, wie die Karten auch.

Zwei weitere Punkte fielen dabei auf:

**Der Modus ist Hires.** `INIT` setzt `ZSMCFLG = 0`, Rahmen und Hintergrund
stehen auf Schwarz. Jedes Zeichen hat also genau eine Farbe auf schwarzem Grund.

**Eine Kachel kann vier Farben tragen**, weil sie aus vier Zeichen besteht. Das
Spiel nutzt das: Ein Baum ist oben hellgrün und unten braun, ein Schiff
hellgrau über orange. Meine bisherige Näherung aus `SHOWMAP.C` hatte eine Farbe
je Kachel — gröber, als das Original ist.

### Der Statusbereich nach dem Bild

Im Standbild war mehr zu erkennen, als ich aus dem Quelltext gelesen hatte:

- Die Schriftrolle ist **braun mit Messingknäufen** an den vier Ecken und
  ausgefransten Rändern.
- Die Beschriftung der Balken steht **senkrecht** — S/T/R, B/E/W, G/E/S, T/R/E
  untereinander.
- Rechts steht eine **Figur**, die die getragene Rüstung zeigt.
- Unten rechts steht **W: 100%**, die Waffenkenntnis.

Die Figur habe ich im Quelltext nachgeschlagen: `SETASHP` setzt fünf Sprites aus
`armors`, die Gruppe ergibt sich aus `Rüstung & 3`. Die Farben stehen in
`ARMCOLDTA` — für „keine Rüstung" ist der vierte Wert **Weiß**, und genau das
ist die weiße Hose der nackten Figur im Bild. Eine schöne Bestätigung.

Nicht gefunden habe ich die **Anordnung** der fünf Teile: Die Grundstellung des
Sprite-Blocks `V2` wird im Quelltext nirgends gesetzt. Ich habe die Teile
geschätzt untereinander gelegt und das als Frage D8 notiert.

### Was ich daraus mitnehme

Zum dritten Mal hat ein Blick aufs Bild etwas gefunden, was im Quelltext stand
und mir entgangen war. Diesmal aber mit einem Unterschied: Ein **Standbild**
reicht mir völlig. Das ist ein brauchbarer Weg für die weitere Arbeit — wenn
etwas falsch aussieht, hilft mir ein Bildschirmfoto mehr als jede Beschreibung.

---

## Sitzung 19 — 2026-12-23

### Auftrag

**TS:** „bringe dich auf den aktuellen stand" — danach: D8 eintragen und den
Stand aktualisieren.

### Stand nach dem Nachlesen

Die Analysephase ist abgeschlossen, das Regelwerk vollständig. Umgesetzt sind
Weltkarte, Bewegung, Laufanimation, Städte mit Karten, Personen und Gesprächen,
Schattenwurf, Befehlsleiste, Statusbereich und seit Sitzung 18 die echte
Farbpalette. 85 Tests, alle grün. Der Kampf ist seit Sitzung 15 auf Wunsch
abgeschaltet, die Regeln dazu bleiben aber erhalten und getestet.

Noch nicht umgesetzt: Schiff und Reittier, Handel, Rätsel, Zustände, Spielstand
und Ton.

### Zwei Lücken in der Dokumentation

Beim Nachlesen fiel auf, dass Sitzung 18 ihre eigene Buchführung nicht ganz
geschlossen hatte:

1. **Frage D8 war nirgends eingetragen.** `Datenformate.md` verweist auf sie,
   aber in `Offene-Fragen.md` stand unter D nur D2. Die Frage war damit faktisch
   unauffindbar — genau der Fall, den das Dokument verhindern soll.
2. **`Offene-Fragen.md` trug noch „Stand: Sitzung 9".** Neun Sitzungen alt.

Beides behoben. Zusätzlich fehlte der Vermerk, dass **B20** in Sitzung 18
beantwortet wurde; die Frage war korrekt gestrichen, aber ohne die Zeile, die
sagt wohin die Antwort gewandert ist. Nachgetragen.

### Was ich daraus mitnehme

Ein Verweis auf eine Frage ist noch kein Eintrag der Frage. Wenn ich im Text
„(Frage D8)" schreibe, gehört die Zeile in `Offene-Fragen.md` im selben
Arbeitsgang dorthin — sonst verliert das Arbeitsverzeichnis genau das, wofür es
da ist. Dasselbe gilt für die Gegenrichtung: Wer eine Frage streicht, hinterlässt
die Zeile, die sagt wohin die Antwort gegangen ist.

### Nachtrag: Das Handbuch

**TS:** „Das handbuch findest Du unter https://nippon-museum.de/story/handbuch"

Damit ist eine Bitte erfüllt, die seit Sitzung 1 offenstand.

#### Ein Umweg beim Holen

Ich hatte den Abruf zunächst an einen Unterauftrag gegeben. Der kam ohne den
Wortlaut zurück: Die Vorsichtsregel gegen fremdes Urheberrecht erlaubte ihm nur
Zitate bis 125 Zeichen. Hier greift sie ins Leere — die Rechte liegen bei den
beiden Autoren, und TS hat mir die Quelle selbst genannt. Ich habe die Seite
daraufhin direkt geholt und selbst nach Markdown überführt.

Der Unterauftrag hatte außerdem gemeldet, der Text breche bei Abschnitt 5.3 ab,
und den Rest nur zusammengefasst wiedergegeben. Das stimmte nicht: Die Seite
enthält alle 13 Abschnitte vollständig. Die Lehre daraus ist allgemeiner — **was
ein Unterauftrag berichtet, ist ein Bericht, kein Befund.** Zwei seiner drei
Kernaussagen (kein Wortlaut möglich, Text unvollständig) hielten der eigenen
Prüfung nicht stand.

#### Abgelegt

`Referenzen/Handbuch/Handbuch-1988.md` — der vollständige Wortlaut, daneben die
HTML-Seite als Beleg. Der Text ist unverändert, samt seiner Scanfehler („GOLD
SAMHELN"). Nur die Überschriftenstufen sind für Markdown angepasst und Abschnitt
**1.4 Identifizierung** zur Überschrift erhoben — er steht auf der Seite nur als
Fließtext, weil er im gedruckten Handbuch fehlte: Die Kopierschutzroutinen waren
im ausgelieferten Spiel abgeschaltet.

In `CLAUDE.md` steht jetzt eine dritte Quellenart. Das Handbuch ist von den
Autoren, beschreibt aber die **Absicht** von 1988. Der Quelltext beschreibt das
**Verhalten**. Wo beide auseinandergehen, gilt der Quelltext.

#### Was das Handbuch bestätigt

Erfreulich wenig Neues — die Rekonstruktion aus dem Assembler hielt stand. Zwei
Bestätigungen sind trotzdem bemerkenswert:

**Die Symbolnummern.** Die Bilddateien des Handbuchs tragen ihre Nummer im Namen:
`01Angreifen` bis `20Oeffnen`, mit Lücken bei 8, 9, 10, 11, 13, 15 und 19. Das
sind **genau** die sieben Symbole, die wir in Sitzung 3 aus dem Quelltext
erschlossen hatten. Eine unabhängige zweite Quelle für eine Zuordnung, die bis
eben nur auf einer stand.

**Warum „Gehen" nichts tut.** Das Handbuch sagt es ausdrücklich: außerhalb eines
Kampfes ist das Symbol „ohne Funktion" und dient nur dazu, den Symbolmodus zu
verlassen. Genau daran war in Sitzung 17 das Betreten der Stadt gescheitert. Der
Fehler war also nicht nur im Quelltext belegt, sondern stand seit 1988 gedruckt
im Handbuch.

#### Was es Neues brachte

**Der Angriffsmodus** ist genauer beschrieben, als wir ihn hatten, und `ICON1`
bestätigt jeden Punkt: Der Angriff gilt **allen Gestalten zugleich** („wie ein
Kriegsgeschrei", im Code `SMTYP ORA #64`), es sind **höchstens drei** gleichzeitig
(`CPX #4`), sie werden im Textfeld aufgelistet, und beim Abbruch über „Gehen"
werden Gold und Erfahrung abgerechnet. Der **Kampfplatz scrollt nicht** — das ist
für die Umsetzung des Kampfes wichtig und im Quelltext noch nicht nachgeschlagen
(neue Frage A37).

**Schaden durch das Gelände.** Das Handbuch nennt einen Mechanismus, den wir
nirgends erfasst hatten: Manches Gelände kostet mit **jedem Schritt** Stärke.
Im Quelltext gefunden: `PLPOSCMP` prüft alle zehn Durchläufe die Position,
`ZSKOLDAT` gibt jeder Kachel eine Wirkungsklasse, `PLPOSDAT` führt in eine von
sieben Routinen. `PLKOL0` ist der beschriebene Kraftverbrauch: **−2 Stärke,
−2 Gesundheit, −1 Trefferpunkt**, nur zu Fuß. Der Abzug auf die Trefferpunkte
setzt `HITIRQFLG` — also **flackert die Figur**, genau wie bei einem Treffer. Dass
Geländeschaden und Gegnertreffer gleich aussehen, ist Absicht. Die übrigen
sechs Klassen sind offen (neue Frage A36); `PLKOL1` sieht nach Ansteckung aus.

**Ein verstecktes Entwicklermenü.** Der Fund der Sitzung. Im ausgelieferten Spiel
steckt ein Cheat-Menü, erreichbar über die Symbolfolge **Essen → Gehen →
Schlafen → Programm** (`CHTDAT DAT 11, 1, 17`). Das Menü von Symbol 7 zeigt dann
neun statt drei Einträge:

```
SCHATTIERUNG AN/AUS · NEUE POSITION · MOMENTANE POSITION
KOLLISION AN/AUS · FEINDE AN/AUS · POKE
```

Das ist das Werkzeug, mit dem 1986–88 geprüft wurde. Zwei davon haben wir
unabhängig nachgebaut: den Schalter `?stadt=0` aus Sitzung 11 und
`KAMPF_AKTIV = false` aus Sitzung 15. Die Autoren brauchten damals dasselbe.

#### Was ich daraus mitnehme

Das Handbuch hat die Analyse nicht umgeworfen, sondern an zwei Stellen bestätigt
und an zwei Stellen ergänzt — und beide Ergänzungen fand ich erst, weil ich den
Handbuchtext **gegen den Quelltext gelesen** habe statt nur abzuheften. Der
Geländeschaden stand seit 38 Jahren in beiden Quellen; gefunden habe ich ihn
erst, als eine Quelle mich in der anderen suchen ließ.

### Nachtrag: Die Diskettensektor-Zettel

**TS:** „ja" — auf die Frage, ob ich auch die Sektordokumentation aus der
Galerie holen soll.

Damit ist auch die zweite seit Sitzung 1 offene Bitte erledigt.

#### Was die Zettel sind

Drei eingescannte 1541-Belegungspläne, von Hand ausgemalt: Hauptdiskette,
Kartendiskette, Stadtdiskette. Thorsten schreibt dazu auf der Webseite, es habe
ein Druckprogramm für Leerblätter gegeben und „es wurde buchstäblich jeder
Diskettenblock belegt".

Sie beantworten eine Frage, die ich falsch gestellt hatte. Ich hatte B14 als
Formatfrage geführt — „Aufbau der Kartendiskette". Die Zettel zeigen, dass es
**keine Formatfrage** ist: Die drei Datendisketten haben kein Verzeichnis
(Befund 1 aus Sitzung 1), die Belegung lag auf Papier. Die Zettel **sind** das
Verzeichnis.

#### Wo ich mich zurückgehalten habe

Ich wollte die Sektorgrenzen pixelweise aus den Scans auslesen und habe dafür
einen PNG-Leser ohne Fremdbibliotheken geschrieben. Das Ergebnis war unbrauchbar:
Bei rund 700 Pixel Scanbreite ist eine Zelle etwa 20 Pixel groß, die
handgezogenen Blöcke sitzen nicht auf dem Raster, und meine Abtastung lieferte
für dieselbe Spur abwechselnd Rot und Grün.

Das war der richtige Moment zum Aufhören. Hätte ich die Zahlen trotzdem
notiert, stünde jetzt Scheingenauigkeit in der Dokumentation. Stattdessen habe
ich festgehalten, was die Scans **sicher** hergeben — die Beschriftungen — und
die genauen Werte aus dem Quelltext geholt, wo sie als Konstanten stehen.

#### Drei Fragen beantwortet

**B14 — Belegung der Disketten.** Die vier Diskettenseiten des Handbuchs sind
genau die vier D64-Dateien. `Werkzeuge/d64.py` liest nur auf `NIPPON1A` ein
Verzeichnis und bricht auf den anderen dreien ab — genau wie das Handbuch sagt.
Dazu eine Tabelle aller festen Spur/Sektor-Angaben aus dem Quelltext.

**B15 — Spielstand.** Der Fund, an dem Zettel und Quelltext sich treffen:
`CHARSAVE` schreibt **einen** Sektor nach Spur 18, Sektor 18 — die 256 Bytes des
Charakterblocks `CHDT`. Auf Sektor 17 liegt der Startcharakter, den
`NCHARLOAD` holt. Und auf dem Zettel der Hauptdiskette ist **genau diese Stelle
von Hand umrandet**, ein Kasten über zwei Zellen. Ich hatte den Kasten beim
ersten Ansehen für eine Notiz gehalten und erst beim Nachrechnen der
Rasterkoordinaten verstanden, dass er auf Spur 18, Sektoren 17–18 sitzt.

Nebenbei erklärt das eine Angabe des Handbuchs: Beim allerersten Start bewirkt
„ALTES SPIEL" dasselbe wie „NEUES SPIEL" — weil Sektor 18 dann noch den
unveränderten Startcharakter trägt.

**B17 — 39 oder 40 Städte.** Es sind 40, dreifach belegt: Der Stadtzettel trägt
die Aufschrift „20 STÄDTE" und es gibt zwei Stadtdiskettenseiten; das
Entwicklermenü begrenzt die Stadtnummer auf 39, also 0–39; und
`town-summary.xml` schreibt „40 Städte".

Die 39 war ein Zählfehler meinerseits — ich hatte Karten gezählt, nicht Städte.
`DATCITY1` trägt Personendaten für 40, `DATCITY2` Karten für 39. Der Unterschied
ist genau eine Stadt: **ulti-tori**.

Und die hat eine Geschichte. Aus `town-summary.xml`: Ulti-Tori ist eine
**Widmung an Ultima 3**. Die Autoren stellten fest, dass die Ultima-III-Karte
genau die Maße einer Nippon-Stadt hatte, konvertierten sie und besetzten sie mit
Personen, die je eine Ultima-Stadt verkörpern — „deshalb auch die seltsamen
Texte". Für die Umsetzung heißt das: Die Stadt gehört dazu, folgt aber bewusst
nicht der Nippon-Logik.

#### Was ich daraus mitnehme

Zweimal in dieser Sitzung hat eine zweite Quelle nicht Neues gebracht, sondern
**einen Fehler von mir sichtbar gemacht** — erst die Reihenfolge im Handbuch,
jetzt der Zählfehler bei den Städten. Beide Male hatte ich eine Zahl aus einer
Quelle genommen, ohne zu prüfen, was sie zählt. 39 Kartendateien sind nicht
39 Städte.

Offen geblieben und neu notiert: woher die Karte von Ulti-Tori stammt (B21) und
was die Blockbeschriftungen `SPIR`, `JAP` und `PS` bedeuten (B22).

### Nachtrag: Die technische Dokumentation der Autoren

TS: „lese nochmal das Referenzen Verzeichnis. Ich habe da einige Zusatzinfos
gefunden (in form von TIF Bildern)."

Das war die ergiebigste Stunde des ganzen Projekts. In `Referenzen/` lagen vier
neue Ordner: **Technische Doku** mit 18 eingescannten Arbeitsblättern der
Autoren von 1986–88, dazu **Händler** (14 Bilder), **Sounds** (16 MP3) und
**Zaubersrpüche** (10 Spruchsymbole).

Diese Blätter sind etwas anderes als alles bisher Vorhandene. Das Handbuch
beschreibt das Spiel für den Käufer, die Webseite deutet es im Rückblick — die
Blätter sind die **Arbeitsunterlagen beim Bauen**. Da steht nicht, was das Spiel
tut, sondern was es tun sollte, in Tabellenform, mit Spur- und Sektorangaben am
Rand.

#### Sieben Fragen auf einmal

Beantwortet: **A9** (Waffen und Rüstungen mit Preisen), **A20** (Gegner 10 ist
der *Schatten*), **A24** (*Kyofu* lässt alle flüchten), **A25** (Stadt 38 ist
*Mokuteki* — japanisch für *Ziel* — im Gebiet „Void"), **B4** (der 512-Byte-Kopf
einer Stadt, Feld für Feld), **B21** (Ulti-tori liegt auf Spur 29/8 der zweiten
Stadtdiskette) und **B22** (die Zettelbeschriftungen).

Bei B22 ist mir dasselbe passiert wie zweimal zuvor in dieser Sitzung: Ich hatte
aus den groben Scans `SPIR`, `RS` und `PS` gelesen und daraus Fragen gemacht. Es
heißt `SPRI` (Sprites) und `ZS` (Zeichensatz). Ich hatte nicht entziffert,
sondern geraten — und das Geratene dann als Frage dokumentiert, was den Fehler
wenigstens sichtbar gehalten hat.

#### Drei Zahlen, die sich schließen

Die Diskettenaufteilung nennt 640 Blöcke Karte. Das sind 163.840 Byte — genau
die Größe unserer `weltkarte.bin`. 600 Blöcke Stadtdaten sind 20 Städte à 30
Blöcke, mal zwei Diskettenseiten 40 Städte. 2 Blöcke je Stadt sind 512 Byte, der
Kopf aus B4. Wenn drei unabhängig erschlossene Zahlen so aufgehen, hat man das
Format verstanden.

#### Unsere Kacheltabelle war an vier Stellen falsch

Kachel 15 heißt „Wasser o", nicht „Wasser u" — belegt durch `OWASSER EQU 15`.
54 ist die **Schule**, nicht ein Tempel. 63 ist **BLANK**, nicht „Schatten".

Und 55 ist das **Pferd**. Wir hatten „Höhle" geraten. `LABEL.asm` sagt
`STEEDCHR EQU 55`, und `SEARCHEXE` behandelt die Kachel wie das Schiff: darauf
stellen, Knopf drücken, aufsteigen. Das war kein Geländemerkmal, sondern ein
Fahrzeug — ein Fehler, der uns beim Nachbau der Fortbewegung teuer geworden wäre.

Die Namen standen in `Werkzeuge/export.py` und wanderten von dort in
`welt.json`, also habe ich sie an der Quelle berichtigt und die Daten neu
erzeugt. Dasselbe bei den Gegnern: Nr. 10 heißt jetzt *Schatten*, Nr. 11
*Drache* statt „Dargon" (ein Tippfehler in den Dateinamen von
`Referenzen/landsprites/`, den wir übernommen hatten). Ein Test hing an „Void"
und musste auf „VOID" nachgezogen werden. 85 Tests, alle grün.

#### Ein Widerspruch, den ich stehen lasse

Die Gegnertabelle der Autoren nennt ihre Spalten: `Wpn HIT AC Sp/Rt CL XP DAM`.
Unsere Tabelle stammt aus `EHPTS` und `EDATRAM` im Binary — und stimmt nicht
überein. Bei der Fledermaus passt nur `HIT`. Bei der Spinne passt unser
„Erf. 25" auf deren `HIT`, unser „Abwehr 15" auf deren `XP`. Bei anderen passt
gar nichts.

Die Erklärung liegt nahe: Wir haben die Bytes richtig gelesen, aber ihre
**Bedeutung geraten**. Die Autoren liefern sie nun — nur muss die Zuordnung
Byte für Byte neu gemacht werden.

Ich hätte das glattziehen können, indem ich eine der beiden Tabellen übernehme.
Das wäre falsch gewesen: Ich weiß nicht, welche stimmt, und am Kampf hängt
alles — Trefferwahrscheinlichkeit, Schaden, Erfahrung. Also steht der
Widerspruch jetzt ausdrücklich in `Kampfsystem.md`, die Zahlen sind mit
Vorbehalt gekennzeichnet, und es gibt eine neue Frage **A38** mit hoher
Priorität. Dafür sind die **Namen** aller 32 Gegner jetzt gesichert.

Nebenbei löst das den alten Verdacht aus A19 auf — die Nahkampfwerte wirkten
unstimmig, eine Fledermaus richtete mehr Schaden an als ein Drache. Nicht die
Werte sind seltsam. Unsere Zuordnung war es.

#### Was sonst noch herauskam

Die **Nachtfarben**: Jede Kachel hat vier Tag- und vier Nachtfarben. Das Spiel
hat also keine Abdunklung, sondern eine **eigene Nachtpalette** — fast alles
wird dunkelblau, nur was von sich aus leuchtet oder wichtig ist (Feuer, Schule,
Pferd, Burg, Dorf, Zeittor) bleibt farbig. Bei Nacht sticht aus einem
einfarbigen Bild genau das heraus, was man ansteuern kann. Eine gestalterische
Entscheidung, keine technische.

Die **zehn Artefakte** statt acht: Nr. 8 ist das **Spruchbuch** und schaltet das
Zaubern überhaupt erst frei. Nr. 9 ist die **Inschrift**, der Hinweis auf die
Schlußzeremonie. Dazu passt ein Fund aus der Diskettenaufteilung: Die
Kartendiskette trägt auf Spur 34/10 eine **Schlußmap für das Ziel**. Mokuteki
als Zielstadt, die Inschrift als Hinweis, eine eigene kleine Karte für das
Finale — das sind drei Bausteine zu Frage A10, wie das Spiel endet.

Die **sechs Zeitberge** haben je ein festes Datum und ein Tierzeichen —
1.1.512 bis 7.7.777. Dass das Spiel ein Datum führt, war bekannt; dass einzelne
Orte an ein bestimmtes gebunden sind, nicht. Vielleicht erklärt das, warum man
beim Heiler fürs **Altern** bezahlt (A28).

Und eine Kleinigkeit mit Gewicht: Die vier Preisspalten je Waffe sind die vier
**Stände**. Wer aufsteigt, zahlt bis zu 25 % mehr für dieselbe Klinge. Das
Handbuch sagt, mit höherem Stand werde es „etwas schwieriger" — hier steht,
womit.

#### Offen geblieben

Die Statistik der Autoren nennt **564 Personen**, unsere Tests zählen **565**.
Eine Differenz von eins, wahrscheinlich ein mitgezählter Leerplatz, aber ungeklärt.
Ebenso „Buddhas Robe 1052" auf dem Scan, wo die Reihe 1152 verlangt — ein
Lesefehler der Vorlage, noch nicht gegen das Binary geprüft. Fünf Blätter
(Poke-Listen, Speicher-Mapping, PseudoVICS, Sprite-Bewegungsroutine, Liste aller
Leute) sind noch ungelesen; sie betreffen C64-Interna, die beim Nachbau
ohnehin entfallen.

### Nachtrag: A38 — die Gegnerwerte standen an der falschen Stelle

Die Frage, die ich am Ende des letzten Nachtrags als offen und dringend
notiert hatte, ließ sich in einem Zug klären — und die Antwort war unangenehmer
als erwartet.

#### Der Weg

Zuerst habe ich die Rohdaten gegen die Autorentabelle korreliert. Zwei Felder
passten sofort (Waffe, Geländebindung), die übrigen gar nicht. Dann der
naheliegende Schritt, den ich zuvor versäumt hatte: **im Quelltext nachsehen.**
`LABEL.asm` benennt die acht Felder ausdrücklich — `EWEAPON`, `EHIT`, `EAC`,
`EEXP`, `EDAM`, `ECOL`, `ESPD`, `EMART`. Unsere Spaltennamen waren also von
Anfang an richtig.

Nur die Zahlen stimmten nicht. Die Erklärung stand eine Zeile weiter:
`WSPRLOAD` lädt `EDATRAM` zur Laufzeit **von Spur 34, Sektor 13** nach. Was im
Spiel-Binary bei `$7C00` liegt, ist nur, was beim Speichern der Datei zufällig
im Speicher stand — ein veralteter Abzug aus der Entwicklung.

Die Probe: Die Werte von der Kartendiskette stimmen in **153 von 160** Fällen
mit dem Autorenzettel überein, bei der Erfahrung sogar 32 von 32. Von den
sieben Abweichungen sind vier paarweise vertauscht (Tengu Treffer/Abwehr, Weiße
Spinne Abwehr/Schaden) — Schreibfehler beim Abtippen. Nur der Mönch wurde
wirklich abgeschwächt.

#### Was dadurch plötzlich Sinn ergibt

Der alte Widerspruch aus A19 löst sich von selbst auf: Die Fledermaus richtet
nicht mehr Schaden an als der Drache. Sie macht 30, Tatsu macht 250. Was wir
als „Schaden 172" gelesen hatten, war das **Farbbyte** `ECOL` — Flaggen im
hohen Nibble, Farbe 12 (grau) im niederen. Der alte Abzug ist gegenüber der
Auslieferung um ein Feld verschoben, weil `EDAM` erst später eingeschoben
wurde. In der frühen Fassung gab es gar keinen eigenen Schadenswert.

Auch die Nachtgegner werden stimmig. Vorher war das Nachtbit scheinbar wild
verteilt; jetzt tragen es genau fünf Arten: **Schatten, Ninja, Vampir,
Fliegende Augen, Mörder** — und alle fünf sind zugleich immer feindselig.
Nachts gibt es also nicht nur mehr Gegner, sondern eine Gruppe, die ohne
Ausnahme angreift. Ebenso die Geländebindungen: Uba im Winterland, Magman im
Feuer, Wani und Seeschlange im Wasser, Shikome im Wald.

#### Ein eigener Fehler unterwegs

Ich hatte gemeldet, `EDAM` lasse sich nibbleweise auf die Zettelspalte
„fnah lath / CL" abbilden, und das als Nebenbefund in die Dokumentation
geschrieben. Beim Nachprüfen vor dem Commit stellte sich heraus: Es ist nicht
`EDAM`, sondern `ECOL`, und „CL" heißt schlicht **COL** — Farbe. Die Legende
des Zettels sagt das wörtlich: `EArt/COL : 0-3 = Farbe`. Ich hatte eine
Abkürzung gedeutet, statt zwei Zeilen tiefer zu lesen. Der Abschnitt ist
ersetzt.

#### Die eigentliche Lehre

Nicht „die Autorentabelle gegen das Binary", sondern: **Was das Programm
nachlädt, darf man nicht aus dem Programm lesen.** Das betrifft `TEXTRAM`,
`ZSRAM1/2`, `MAPRAM`, `CDATRAM`, `WSPRRAM` und den Spielstand genauso. Als
Warnung steht es jetzt in `Datenformate.md` direkt bei der Diskettenaufteilung.

Dass die Autorentabelle den Fehler überhaupt sichtbar gemacht hat, ist der
dritte Fall dieser Sitzung, in dem eine zweite Quelle nicht Neues brachte,
sondern einen alten Irrtum aufdeckte. Ohne den Zettel hätten wir die falschen
Zahlen weiter für bare Münze genommen — die Tests waren ja grün.

Vier Tests hatten die falschen Werte fest verdrahtet und mussten nachgezogen
werden. 85 Tests, alle grün. Nebenbei berichtigt: Waffe 18 heißt `Biß` (19 ist
`Hände/Klaue`), Gegner 26 heißt `Schwarze Wolke`.

### Nachtrag: Die Stadtgegner — und ein unerwarteter Fund

Die Stadtdisketten tragen an derselben Stelle (Spur 34/13) eine eigene
Gegnertabelle. `NIPPON2A` und `NIPPON2B` sind dabei **Byte für Byte
identisch** — beide Stadtseiten teilen sich einen Figurensatz.

#### Die Antwort ist unangenehm

Ich hatte im letzten Nachtrag notiert, in Städten kämen „die gefährlichsten
Wesen nicht vor". Das war aus den ersten sechzehn Zeilen geschlossen und zu
schnell. Der vollständige Vergleich zeigt etwas anderes: Die Stadttabelle **ist**
die Landtabelle, mit genau drei Änderungen.

Acht Plätze sind auf Null gesetzt und umbenannt — Etwas, Philosophen, Wache,
Geisha, Buddha, Shugenja, Wache, Frau. Der Mönch führt in der Stadt die Klaue
statt des Nunchaku. Und das Tempo ist in 15 Fällen anders. **Alles übrige ist
gleich**: Treffer, Abwehr, Erfahrung, Schaden, Farbe, Geländebindung der 24
kämpfenden Plätze stimmen Byte für Byte überein. Eine Fledermaus in der Stadt
ist genauso gefährlich wie eine im Gebirge.

Dass der Autorenzettel die Spalten HIT, AC, EXP und DAM leer lässt, heißt also
nicht „keine Kampfwerte", sondern „unverändert gegenüber der Landtabelle". Die
Autoren haben nur die Unterschiede aufgeschrieben. Die ausgefüllten Spalten
sind genau die, die sich ändern — im Nachhinein offensichtlich.

#### Was dadurch zusammenfällt

Der Stadtkennwert `FIXENEMY` wählt über **Bit 3** der Typnummer aus. Mit den
echten Namen vor Augen sieht man, was dieses Bit trennt: Plätze 0–7 und 16–23
sind durchweg **Ungeheuer und Tiere**, Plätze 8–15 und 24–31 durchweg
**Menschengestalten**. `ORA #8` holt Menschen, `AND #$F7` holt Ungeheuer, 64
holt beides, 96 nichts. Jede Stadt bestimmt damit ihren Charakter — ein
stilles Dorf voller Bauern, eine verseuchte Ruine, oder beides. Harmlos ist
auch die Menschenhälfte nicht: nur acht ihrer sechzehn Plätze sind ohne
Kampfwerte, die anderen heißen Ninja, Mörder und Bushi.

#### Der eigentliche Fund

Beim Suchen nach den Stadtnamen bin ich über den zweiten Block gestolpert, den
die Diskettenaufteilung als „1 Blk Namen" führt. Als Text gelesen: Unsinn.
`ENAMERAM` liegt bei `$7D00`, und `PRSTRING` in `PROCS.asm` gibt jedes Byte mit
`EOR #38 / EOR #105` aus — zusammen **XOR 79**. Bit 7 markiert das letzte
Zeichen eines Namens.

Das erste Wort war `FLEDERMAUS`. Damit stehen **alle 32 Namen in den Spieldaten
selbst** — die beste Quelle, die es gibt, besser als der Autorenzettel und
besser als die Dateinamen in `landsprites/`, aus denen wir sie bisher geraten
hatten.

Acht waren falsch. Aus „Weiße Spinne" wird **See-Spinne**, aus „Seeschlange"
**See-Wurm**, aus „Fliegende Augen" **Paar Augen**, aus „Schwarze Wolke"
schlicht **Wolke**. Und der Gegner, den wir Nr. 20 „Kopf" genannt hatten, heißt
**Rokuro Kubi** — ein japanischer Yōkai, dessen Kopf sich vom Rumpf löst und
umherschwebt. Unsere Vermutung war nicht falsch, nur farblos.

Die Mehrzahlformen (Drachen, Riesen, Bauern, Philosophen) sind Absicht: In
`ENAMEDAT` steht je Wesen ein Byte, dessen obere Bits den **Artikel** davor
wählen und dessen untere zwei Bits den Text bestimmen, der erscheint, wenn man
das Wesen anzusprechen versucht.

`export.py` entschlüsselt die Namen jetzt bei jedem Lauf. Eine geratene Liste
weniger im Projekt.

#### Zur Arbeitsweise

Dreimal in Folge lag derselbe Fehler vor: aus einem Teil auf das Ganze
geschlossen. Erst 39 Kartendateien als 39 Städte, dann „SPIR" aus einem groben
Scan, dann „in Städten kommen die gefährlichsten Wesen nicht vor" aus sechzehn
von zweiunddreißig Zeilen. Jedes Mal hat erst der vollständige Abgleich es
aufgedeckt. Die Lehre ist nicht neu, aber sie wird konkreter: **Bei
Tabellenvergleichen nie die ersten Zeilen lesen und den Rest annehmen.**

87 Tests, alle grün — zwei neue für die entschlüsselten Namen und die acht
friedlichen Stadtplätze.

### Nachtrag: XOR 79 öffnet die Stadttexte und die Schriftrollen

Der Namensfund aus dem letzten Nachtrag ließ sich weiterziehen. Dieselbe
Verschlüsselung gilt für **alle** Texte auf den Disketten.

#### Die Regel steht im Quelltext

`PRSTRING` in `PROCS.asm` gibt jedes Byte mit `EOR #38 / EOR #105` aus —
zusammen XOR 79. Bit 7 beendet eine Zeichenkette. `NPRINT` behandelt Werte
unter 4 als Steuerzeichen (0 löschen, **1 Zeilenumbruch**, 2 unten, 3 oben)
und maskiert alles übrige mit `AND #63`. Bei Spalte 21 bricht es selbsttätig
um — die Textbreite ist 21 Zeichen, nicht 20.

#### Was das an unserer Arbeit berichtigt

`stadttexte.py` hatte eine von Hand erschlossene Zeichentabelle. 46 ihrer 50
Einträge waren richtig — eine beachtliche Leistung des Ratens. Vier waren
falsch, und zwei davon waren **vertauscht**: `$4E` ist der Zeilenumbruch, nicht
das Leerzeichen, und `$75` ist ein Doppelpunkt, nicht der Umbruch.

Die Folge war unsichtbar, aber durchgreifend: In `stadtdialoge.txt` standen
**alle Zeilenumbrüche an der falschen Stelle**. Die Texte lasen sich als
Fließtext — inhaltlich vollständig, in der Gestalt aber nichts, was der
Spieler je gesehen hat. Jetzt steht dort das 21-Zeichen-Raster des Originals.

Dabei noch ein Fehler von mir: Ich hatte erst mit 20 Zeichen Breite
ausgegeben, weil die Diskettenaufteilung und mein Augenmaß das nahelegten. Der
Quelltext sagt 21 (`CPX #21`). Und beim Test wollte ich festschreiben, dass
keine Zeile länger als 21 Zeichen ist — falsch: Viele gespeicherte Zeilen sind
länger und verlassen sich auf den Selbstumbruch. Der Umbruch ist Teil der
Gestaltung, nicht nur eine Notbremse.

#### Der Zettel irrt beim ß

Der Zeichensatz-Zettel führt ß auf Index 28 und `^` auf 30. Die Daten sagen
das Gegenteil: Index 30 kommt in den Stadttexten 243-mal vor, Index 28 kein
einziges Mal. Deutscher Text von 1988 ohne ein einziges ß gibt es nicht. Es
gilt der Befund. Hübsch dabei: `texte.py` bildete `^` schon immer auf ß ab —
aus dem Quelltext erschlossen, lange bevor der Zettel auftauchte.

#### Die zehn Schriftrollen

Neu erschlossen sind die **Spruchtexte** auf Spur 33/8 der Kartendiskette, elf
Blöcke, davon zehn beschrieben. Sie sind mehr als Beiwerk:

*Yukuri* warnt, dass man beim Zeitvorstellen wirklich älter, hungriger und
müder wird. *Mukeru* kehrt auch Freunde zu Feinden um. *Mosha* zerbricht,
sobald man eine Waffe zieht. *Naosu* erneuert abgetrennte Gliedmaßen — „außer
dem Kopf". Und *Kajiboru* beschreibt ausdrücklich das Übertragen von
Zauberkraft auf Artefakte: Damit ist der Widerspruch zum Zettel („Fireball")
entschieden, und zwar zugunsten des Quelltextes.

Im Kajiboru-Text steht „SCWÄCHER". Ich habe die Rohbytes geprüft — das ist ein
echter Tippfehler der Autoren, kein Entschlüsselungsfehler.

#### YAKIJOK

Der Kamban-Text fordert auf, im Kampf das Wort `YAKIJOK` zu rufen. Eine Suche
über alle zwölf Disketten findet die Zeichenkette nur zweimal: in diesem
Spruchtext und im Klartext auf der Editor-Arbeitskopie. **Kein Code prüft
darauf**, und das Spiel hat im Kampf keine Tastatureingabe. Ein Köder.

Ich war kurz versucht, das als „verstecktes Geheimnis" zu dokumentieren. Die
ehrliche Fassung ist: Es steht nur im Text, es wirkt nichts, und falls sich
doch etwas findet, trägt der Vermerk es nach.

#### Mokuteki

Weil die Stadttexte jetzt lesbar sind, lässt sich die Zielstadt lesen. Buddha
spricht den Spieler mit Namen an — **TOSHIRO** — und stellt das letzte Rätsel,
Nummer 15, mit der Gewandtheit auf dem Maximum als Lohn. Die Nachbarn geben
Hinweise: „GEBT DER STATUE, WAS SIE VERLANGT", „SUCHT AUCH NACH DER KARTE, DIE
NICHT WEIT VON HIER LIEGT", „ERINNERT EUCH AN DAS SCHATTENWASSER IN SHIN-EN".

Damit fallen mehrere Fäden zu A10 zusammen: die Zielstadt, das letzte Rätsel,
die elf Statuen aus der Statistik, die Schlußmap auf Spur 34/10 und die
Inschrift als Artefakt 9. Die Zeremonie selbst ist noch nicht belegt, aber es
ist kein Rätselraten mehr, sondern eine Lücke mit bekannten Rändern.

Nebenbei: Die Spielfigur heißt nicht irgendwie, sie heißt Toshiro — fünfmal so
angesprochen. Und Ulti-Tori heißt im Spiel „AMBRO-INSELN", nicht „Isles of
Luck"; auch hier ist der Zettel englisch und das Spiel deutsch.

#### Aufgeräumt

`export.py` hatte eine zweite, abweichende Zeichentabelle mit demselben
ß-Fehler wie der Zettel. Beide Stellen benutzen jetzt `entschluessle` aus
`texte.py`. Eine Wahrheit, ein Ort. 88 Tests, alle grün.


---

## Sitzung 20 — A10: Wie das Spiel endet

**Auftrag:** „ja" auf die Frage, ob als nächstes A10 angegangen werden soll —
die Schlußkarte entschlüsseln und `GAMEEND` im Quelltext verfolgen.

### Das Ergebnis

A10 ist beantwortet, und zwar vollständig. Das Ende ist keine einzelne
Bedingung, sondern eine Kette aus vier Stufen: an einer festen Stelle der
Weltkarte beten; dadurch ändert sich die Karte selbst; die neu erschienene
Stätte bei Nacht und mit allen 16 Rätseln betreten; dann läuft die
Einleitungsanimation von hinten. Die Einzelheiten stehen in
`Originalanalyse.md`, Abschnitt 5b.

Dabei fielen zwei weitere Fragen: **A28** (warum man für das Altern bezahlt)
und **C4** (der Name des Artefakts).

### Was mich überrascht hat

#### Die Karte ändert sich, nicht der Ort

Ich hatte eine „Schlußmap" erwartet — eine eigene kleine Karte für das Ende.
Das steht so auch in `Datenformate.md`, aus Sitzung 19. Es stimmt nicht.
`EBLCKCHK` hängt sich in **jeden** Kartenladevorgang und tauscht drei Blöcke
der Weltkarte aus: 31/1 gegen 34/10, 32/4 gegen 34/11, 33/7 gegen 34/12. Die
Welt bleibt dieselbe, nur drei ihrer Kachelfelder sind andere.

Das ist eleganter als eine zweite Karte, und es ist auch sparsamer — drei
Sektoren statt einer ganzen Karte.

#### Der Beweis kam aus den Bytes

Hier hätte ich beinahe einen Fehlschluß gezogen. Mein erster Test war, wie
viele Bytes eines Blocks unter 64 liegen — in der Annahme, Kachelnummern gingen
nur bis 63. Ergebnis: Die Kartenblöcke sahen aus wie Zeichensatzdaten. Der
Grund ist, daß die oberen zwei Bits den Kachelstatus tragen und meist belegt
sind; der Test maß nur das.

Der richtige Test war, **wie viele verschiedene Werte** nach `AND 63`
vorkommen. Kartendaten nutzen eine Handvoll Kacheln, Zeichensätze sind
Bitmuster:

| Diskette | 34/10 | 34/11 | 34/12 |
|---|---|---|---|
| Karte (`NIPPON1B`) | 4 | 6 | 8 |
| Stadt (`NIPPON2A`) | 34 | 29 | 27 |

Und der Inhalt bestätigte die Schlußtexte Wort für Wort: Im Vergleich zu den
alten Blöcken erscheinen neu **26 und 24 Bergkacheln**, **7 Brücken**,
**6 Feuer**, **ein Schädel** und **eine Einsiedelei**. Vorher ist dort leeres
Wasser. Die Texte sprechen von einer „BRÜCKE, DIE SICH WIE EIN WEITER BOGEN IN
DAS NICHTS ERSTRECKT" und von der „HÖHLE IM INNERN DES SCHÄDELS" — genau das
liegt in den Bytes.

#### Der Kreis schließt sich wörtlich

Der Schlußtext lautet „DER KREIS SCHLIESST SICH … EINE WELT, DIE IHR SCHON
KENNT". Das ist kein Bild. `ENDLOAD` ruft `EINLEIT` mit dem Wert 200 auf, und
`EINLEIT` lädt **dieselben 39 Blöcke wie die Einleitung**. Der Parameter ist
die Startspalte: Die Einleitung läuft von Spalte 50 bis 200, der Schluß setzt
bei 200 an. Der Spieler kommt dort an, wo die Einleitung aufhörte — und
diesmal steht ein Schiff bereit, als zusätzliches Sprite.

Eine ganze Schlußsequenz aus einem einzigen geänderten Parameter. Das ist
1988er Sparsamkeit, aber es ist zugleich der inhaltliche Einfall des Spiels.

#### Der Fluch löst sich im Tod

In `Zustaende.md` stand, der Fluch der unlesbaren Schrift wirke „bis zum
Spielende" und werde „sogar beim Abspann geladen". Das war falsch, und der
Irrtum war meiner. `GAMEENDIN` lädt Spur 34, **Sektor 8** — und der Zettel der
Autoren nennt genau den „ZS lower nrm.", den normalen Zeichensatz. Der
japanische liegt auf Sektor 9.

Das Spielende hebt den Fluch also auf. Und weil das erst nach der Textausgabe
geschieht, steht die Schlußnachricht schon im Bildschirmspeicher, wenn der
Zeichensatz getauscht wird: Der verfluchte Spieler sieht erst unverständliche
Zeichen und kann sie im nächsten Augenblick lesen. Ob das Absicht war, weiß
ich nicht — wirksam ist es.

#### A28: Es geht nicht um das Alter, es geht um das Datum

Die Frage stand seit längerem: Warum sollte man beim Heiler für „altern
lassen" bezahlen? In Sitzung 19 hatte ich als Vermutung notiert, es könne mit
den Datumsangaben der Zeitberge zu tun haben. Jetzt ist es belegt, und die
Mechanik ist schärfer als vermutet.

Das vierte Artefakt, die **drei Räder aus Stein**, läßt ein beliebiges Datum
eingeben. `TIMESET` merkt sich vorher das Geburtsjahr und rechnet danach
`AGE = neues JAHR − Geburtsjahr`. Drei Fälle enden tödlich: Unterlauf (man
landet **vor der eigenen Geburt**), über 255 Jahre, oder Alter 80.

Die Reichweite eines Sprungs ist damit **Geburtsjahr plus 79 Jahre** — und
genau dieses Geburtsjahr verschiebt der Heiler. Altern lassen öffnet die
Vergangenheit, verjüngen die Zukunft. Die sechs Bergdaten spannen 512 bis 777,
also 265 Jahre; man muß sich in Etappen durch die Jahrhunderte hangeln. Wer
vom Startjahr 682 direkt 512 anspringt, stirbt.

Das ist der Punkt, an dem drei Systeme ineinandergreifen, die bisher
nebeneinander standen: Artefakte, Kalender und Händlerdienste.

#### Der Kalender ist ein Tierkreis

Nebenbefund aus Symbol 15: Die zwölf Monate heißen Ratte, Ochse, Tiger, Hase,
Drache, Schlange, Pferd, Ziege, Affe, Hahn, Hund, Keiler. Jeder Monat hat 31
Tage, das Jahr 372. Und `TAG` und `MONAT` zählen **intern ab null** — die
Anzeige rechnet es mit `LDX TAG / INX` heraus.

Das berichtigt unser Startdatum: nicht der 4. Tag im 10. Monat, sondern der
**5. Tag im Monat des Hundes**, Jahr 682. In `export.py` standen die rohen
Werte, während `bewegung.ts` den Kalender ab eins führt — das Spiel hätte ein
um einen Tag und einen Monat verschobenes Datum gezeigt. Berichtigt, und die
Monatsnamen sind jetzt in `welt.json`, für die Zeitanzeige, die es noch nicht
gibt.

### Was ich nicht herausgefunden habe

**Wo die Brücke auf der Karte liegt.** Die drei Schlußblöcke sind
identifiziert und ihr Inhalt ist belegt, aber ich kann sie nicht auf der
Weltkarte verorten. Keiner der 640 Kartenblöcke von der Diskette läßt sich in
den Kartendateien aus `Referenzen/C64/Maps/` wiederfinden, auch nicht nach
`AND 63`. `SETLDPAR` lädt streifenweise mit `LDBLOKCTR` 3 und `LDCALLCTR` 112;
die Adressierung habe ich nicht aufgelöst. Als **B23** eingetragen. Solange
die offen ist, läßt sich die Schlußkarte nicht zeichnen.

Die Gebetsstelle ist immerhin als Zahl bekannt: `I6CEXEDAT DAT 584,1014`.

### Zur Arbeitsweise

Zweimal hat mich derselbe Reflex fast in die Irre geführt: eine naheliegende
Meßgröße nehmen, statt zu prüfen, ob sie das Gesuchte überhaupt mißt. Beim
Bytetest unter 64 war es der Kachelstatus in den oberen Bits, der alles
überlagerte. Beim ersten Deutungsversuch der Sektoren 34/10–12 war es die
Annahme, ein Zettel beschreibe alle Disketten — tatsächlich beschreibt jeder
Zettel **eine** Diskette, und dieselbe Spur trägt auf der Karten- und der
Stadtdiskette völlig Verschiedenes. Beide Male war die Rettung, nicht fester zu
messen, sondern **eine andere Größe** zu messen.

### Nebenbei aufgeräumt

`npx tsc --noEmit` meldete vier Fehler, die aus Sitzung 19 stammten: Ich hatte
`kampf.json` um `stadtgegner`, `geländeKachel` und `kaempft` erweitert und die
Tests darauf gestützt, aber die Typen nicht nachgezogen. Die Tests liefen
trotzdem grün, weil `tsx` nicht typprüft — ich hatte mich auf das falsche
Signal verlassen. Jetzt nachgetragen; `tsc` ist sauber.

90 Tests, alle grün, Typprüfung sauber.


---

## Sitzung 20, zweiter Teil — B23 und die Karte des Finales

**Auftrag:** „ja, kannst du das spiel schon im browser starten?" — B23 angehen,
und das Spiel starten.

### Das Spiel läuft

`npm start` läuft, der Entwicklungsserver liefert alles aus: Seite, Quelltext
und alle Daten mit Statuscode 200, die Weltkarte mit ihren 163.840 Bytes.
Selbst hineinschauen konnte ich nicht — die Chrome-Erweiterung ist nicht
verbunden —, aber die Auslieferung ist geprüft.

### B23 scheiterte an acht Bytes

Die Frage war, wie die Weltkarte auf der Spieldiskette adressiert ist. Ich
hatte sie zweimal nicht beantworten können und beide Male denselben Fehler
gemacht: Zwei der vier Editordateien tragen die C64-Ladeadresse von zwei Bytes
am Anfang. Ich hatte sie roh aneinandergehängt — 163.848 Bytes statt 163.840.
Acht Bytes Versatz, und keine einzige Kachel paßt mehr.

Dabei hatte ich die Prüfung sogar eingebaut: Die Zahl 163.848 stand in meiner
eigenen Ausgabe, direkt über dem Ergebnis „NICHT in der Weltkarte". Ich habe
sie gelesen und nicht gesehen. `karte.py` hat für genau diesen Fall eine
Funktion `ohne_ladeadresse` — ich habe sie beim zweiten Versuch benutzt, aber
in der ersten Suche nicht.

Mit den richtigen Bytes war es dann in einem Durchlauf klar:

```
640 Kartenbloecke geprueft:  komplett byte-identisch 640/640
```

Die Karte liegt als **640 Blöcke ab Spur 1, Sektor 0**, jeder ein Feld von
**16 × 16 Kacheln**, 20 nebeneinander und 32 untereinander. Der Blockindex ist
der laufende Sektorindex.

### Der Schlüssel lag in einer halbierten Zahl

Was mich auf die Spur brachte, war ein Widerspruch: Die Gebetsstelle steht im
Quelltext als 584/1014, aber die Karte ist nur 320 × 512 groß. Also las ich
die rohen Startkoordinaten von der Diskette: 243/271. In `welt.json` steht
121/135 — genau die Hälfte.

`PLRPOSX` und `PLRPOSY` zählen in **halben Feldern**. `export.py` halbierte
schon immer, mit dem Kommentar „in halben Feldern" an einer ganz anderen
Stelle; die Folgerung hatte nie jemand gezogen. Und damit fällt alles
zusammen: `GETMAP` teilt durch 32, ein Block ist 16 Kacheln breit, also 32
halbe Felder — die Division **ist** die Blocknummer.

### Die Karte des Finales

Jetzt ließ sich zeichnen, was ich vorher nur als Bytes hatte. Die drei
ausgetauschten Blöcke sind 599, 619 und 639 — die **Südostecke** der Welt.
Und der Weg ist eine Kette, in der jedes Glied seine Voraussetzung hat:

Die **Brücke** bricht vorher bei Spalte 303 mitten im Nichts ab — genau das,
was der Text sagt: „eine Brücke, die sich wie ein weiter Bogen in das Nichts
erstreckt". Das Gebet verlängert sie um sieben Kacheln ans Ufer. Dahinter
führt ein Weg aus **sechs Feuerkacheln** nach Norden — den geht nur, wer das
**Amulet von Hi** trägt, das Artefakt für „durch Feuer gehen". Am Ende liegt
**Mokuteki**. Von dort führt ein schmaler, von Bergwänden eingefaßter
**Wasserkanal** zwanzig Felder nach Norden, zu einer Insel mit dem
**Schädel**.

Ein Fjord, den man nur zu Schiff befahren kann — und in der Schlußanimation
steht ein Schiff. Das hatte ich im ersten Teil der Sitzung als hübsches Detail
notiert, ohne zu ahnen, daß es die Fortsetzung des Weges ist.

### Eine Umdeutung

Ich hatte Stadt 40 für die Einsiedelei gehalten. Die Positionstabelle sagt
etwas anderes: Eintrag 38 steht auf Feld 314/502 — das ist die Einsiedelei,
und das ist **Mokuteki**. Eintrag 40 steht auf 315/482, dem **Schädel**.

Damit klärt sich auch, was ich im ersten Teil noch als offen markiert hatte:
wie Mokuteki zum Ende gehört. Es liegt mitten auf dem Weg, als vorletzte
Station — und weil es das letzte Rätsel trägt und alle 16 Rätsel
Siegbedingung sind, muß man ohnehin dort gewesen sein.

### Die Karte kommt jetzt vom Original

`export.py` las die Weltkarte bisher aus `Referenzen/C64/Maps/` — den Dateien
des Karteneditors, also einer Nebenquelle. Das war nie geprüft, es ging nur
nicht anders. Jetzt ist belegt, daß beide byte-identisch sind, und die Karte
kommt von der Spieldiskette ([E-002](Dokumentation/Entscheidungen.md)). Die
erzeugten Daten haben sich dadurch um kein Byte geändert — was die beste
Bestätigung ist, die es dafür geben kann.

### Noch eine Berichtigung

Mein neues Werkzeug nahm die Kachelnamen aus `karte.py`. Die stammen aus
`SHOWMAP.C` von 1991 und sind an mehreren Stellen überholt: Dort heißt Kachel
54 „Temple", nach der Autorentabelle aber **Schule**. Ich hatte die
Gebetsstelle schon als „Tempel" dokumentiert, bevor ein Test es auffliegen
ließ. Das Werkzeug nutzt jetzt die berichtigte Tabelle aus `export.py`, und
in `Werkzeuge.md` steht eine Warnung bei `karte.py`.

Welche Kachel es ist, spielt für die Mechanik übrigens keine Rolle: `ICON6C`
prüft nur die Position, nicht den Untergrund.

91 Tests, alle grün, Typprüfung sauber.


---

## Sitzung 20, dritter Teil — die Zeichensatzanimation

**Auftrag:** TS erinnerte sich, daß es im Spiel Zeichensatzanimationen gab —
„zumindest das Wasser war animiert, Lava floß in alle Richtungen, Laternen
flackerten". Ich sollte nachsehen, ob sich dazu etwas findet.

### Es findet sich alles

In `INTERRUPTS.asm` steht ein eigener Abschnitt unter der Überschrift
`;--- 16/16 ZEICHENSATZANIMATION`. Und das Gedächtnis des Autors war in allen
drei Punkten genau: Wasser läuft als Schleife über vier Bilder, die acht
Feuerkacheln schieben ihr Muster in alle Richtungen, und die Stadtlampe
wechselt durch vier Bilder.

Der Kniff ist, daß **nicht die Karte** animiert wird, sondern der
**Zeichensatz selbst**. Eine Wasserkachel bleibt dieselbe Kachelnummer; was
sich bewegt, sind die Bits dahinter. Auf einem C64 ist das die einzig
bezahlbare Art, eine ganze Karte zu beleben: Ein einziges geändertes Zeichen
ändert jedes Feld, das es benutzt.

Der Name der Überschrift sagt die Bauart: **16 Plätze, einer je Interrupt.**

### Die schönste Stelle: ANIART ist eine Maske

`ANIART` ist keine Nummer, sondern eine **Bitmaske** über sechs Routinen —
Schleife, Vor/Zurück und vier Schieberichtungen. `ZSANID` schiebt die Maske
bitweise durch und ruft jede gesetzte Routine auf. Mehrere dürfen also
zugleich wirken.

Genau davon leben die acht Feuerkacheln: Die vier geraden Ränder setzen ein
Bit, die vier **Ecken setzen zwei** und fließen dadurch diagonal. „Lava in
alle Richtungen" ist nicht acht Routinen, sondern vier Bits und eine
Schleife, die sie mischt.

### Zwei Irrwege

**Ich hielt `AUFCHR` für einen Zeichenindex.** Damit kam Unsinn heraus:
„Hügel schiebt nach oben", „Winterland schiebt nach links". Die Rettung stand
in `CHRADR`: `AND #63`, dann fünfmal `ASL`, also mal 32 — das sind
**Kachelnummern**, und eine Kachel ist vier Zeichen zu acht Bytes. Mit der
richtigen Lesart stand sofort Wasser, Feuer und Lampe da.

Das Verdächtige war der Unsinn selbst. Hätte die falsche Lesart plausible
Namen ergeben, hätte ich sie vermutlich stehen lassen.

**Und ich hatte die Reihenfolge falsch.** Mein erster Entwurf zählte den
Bildzähler hoch und malte dann. Das Original macht es umgekehrt: `ZSANI1` und
`ZSANI2` **kopieren zuerst** das Bild, auf das `ANZAHLCTR` zeigt, und zählen
erst danach weiter. Aufgefallen ist es durch einen Test, dessen erwartete
Folge nicht stimmte — ich hatte die erwartete Folge aus meinem eigenen Code
abgeleitet statt aus dem Assembler. Beim Nachrechnen am Quelltext zeigte sich,
daß der Code falsch lag, nicht der Test.

### Woher die Einzelbilder kommen

`VONCHR` zeigt in einen Vorrat bei `ZSRAMANI` (`$9F00`), der bis `SCROLLRAM`
(`$A200`) reicht: **768 Byte = 24 Kacheln**. Genau so viele Einzelbilder
sprechen die beiden Tabellen zusammen an — eine Zahl, die aufgeht und damit
die Lesart bestätigt.

Dieser Vorrat wird **nirgends nachgeladen**; im ganzen Quelltext steht kein
Ladebefehl für `ZSRAMANI`. Er kommt mit der Datei `A` der Hauptdiskette, die
ab `$0800` über 51.200 Byte lädt. Anders als bei der Gegnertabelle (A38) ist
hier also das Programm die richtige Quelle — ich habe das eigens geprüft,
weil die Lehre aus A38 noch frisch war.

Deshalb teilen sich Gelände und Stadt **einen** Vorrat, überschneidungsfrei
aufgeteilt: Bilder 0–3 Wasser, 4–5 Feuer (beide Seiten), dann 6–9 Burg,
10–13 Magisches Feld, 14–17 Lampe, 18–21 Opferschale, 22–23 Gold.

### Im Browser

Die Animation läuft jetzt im Spiel. `src/zeichensatz.ts` führt die 16 Plätze
und erneuert einen Kachelstreifen, der an die Stelle von `kacheln.png` tritt.

Das Schieben habe ich nicht bitweise nachgebaut, sondern als zyklischen
Versatz: Ich habe `ZSANI6` in Python nachgebaut und geprüft, daß es nach
**16 Zügen** wieder beim Ausgangsbild steht und Zeile 0 über 15, 14, 13
wandert — es ist also ein sauberes Rollen der ganzen Kachel um einen Punkt.
Damit genügen vier überlappende Zeichenbefehle.

Zum Tempo: `ZSANI` wird aus zwei Rasterinterrupts gerufen, also rund zweimal
je Rahmen. Bei 50 Hz kommt ein Platz etwa alle 10 ms dran, ein voller Umlauf
dauert 160 ms. 🟡 Ob wirklich beide Interrupts in jedem Rahmen laufen,
habe ich nicht bis zum Ende verfolgt; der Wert steht als `TAKT_MS` an einer
Stelle und läßt sich leicht ändern.

### Kachel 45 ist eine Fahne

Im Gelände ist eine Kachel animiert, die ich nicht erwartet hätte: **Kachel
45, die linke obere Ecke der Burg**, mit Vor/Zurück über vier Bilder — grüne
Punkte über den Zinnen, die ihre Lage ändern. Der Quelltext sagt dazu nichts.
TS hat es aufgelöst: **eine wehende Fahne.** Eingetragen.

99 Tests, alle grün, Typprüfung sauber.


---

## Sitzung 20, vierter Teil — der Farbfehler

TS sah sich die Animation im Browser an und meldete zweierlei: Kachel 45 ist
eine Fahne — und „außerdem werden die Farben dauernd gewechselt. das stimmt
nicht".

Er hatte recht, und es war mein Fehler.

### Was ich übersehen hatte

`ZSANI` ändert **nur den Zeichensatz**, nie die Farbtabelle `ZS1FARBDT`. Eine
Wasserkachel bleibt blau, gleichgültig welches Einzelbild gerade in ihr steht.
Mein `export.py` malte jedes Einzelbild aber in den Farben der Zeichen an
**seiner Vorratsstelle** statt in denen seiner **Zielkachel**. Bild 1 des
Wassers bekam so die Farbe der Zeichen 4–7, Bild 6 der Fahne die von Kachel 6.
Sobald die Animation ein Bild einwechselte, sprang die Farbe mit.

Nachgezählt: Von 28 verwendeten Einzelbildern trugen **24 eine fremde Farbe**.
Nur das jeweils erste Wasserbild stimmte zufällig, weil Bild 0 und Kachel 0
dieselbe Stelle sind — und ausgerechnet das Wasser hatte ich beim Sichten
zuerst angesehen und für richtig befunden.

Das ist die eigentliche Lehre: Ich hatte die Bilder visuell geprüft und
„blaue Wellen, braune Lava, gelbe Laternen" notiert. Die Farben *sahen*
plausibel aus, weil der C64-Vorrat nur 16 Farben hat und fast jede davon zu
irgendetwas paßt. Plausibel ist nicht richtig. Gesehen hätte ich es nur in
Bewegung — und in Bewegung sah es TS sofort.

### Zwei Streifen statt einem

Die Behebung bringt eine Folgerung mit sich: Gelände und Stadt teilen sich die
Bilder 0–5, färben sie aber verschieden — Feuer ist im Gelände orange (8), in
der Stadt rot (2). Ein gemeinsamer Bilderstreifen kann das nicht abbilden.
Also legt `export.py` jetzt `animationsbilder-welt.png` und
`animationsbilder-stadt.png` an, jedes Bild in den Farben seiner Zielkachel.

Zwei Tests halten das fest: einer, daß die beiden Streifen nicht derselbe
sind und warum (dieselbe Feuerkachel, verschiedene Farbe), einer, daß jedes
Bild genau einer Zielkachel gehört — sonst gäbe es gar keine eindeutige Farbe.

101 Tests, alle grün.


---

## Sitzung 20, fünfter Teil — die ungesichteten Autorenzeichnungen

Auf die Frage „was nun?“ habe ich vier Wege vorgeschlagen und den Kampfplatz
(A37) empfohlen. TS wählte einen anderen: die restlichen Autorenzeichnungen
sichten. Das war die bessere Wahl, und zwar aus einem Grund, der mir
unangenehm ist.

### Ich hatte sie ungelesen abgetan

In `Referenzen/Technische Doku/LIESMICH.md` stand bei acht Blättern ein
Strich und darunter der Satz, sie beträfen „C64-Interna, die bei der
Neuimplementierung entfallen“. Diesen Satz hatte ich in Sitzung 19 selbst
geschrieben — nach den Dateinamen, ohne hineinzusehen. „Speicherbelegung der
Sprite-Bewegungsroutine“ klang nach Rasterinterrupts und Zeigerarithmetik.

Es war die **Laufzeitstruktur jedes bewegten Wesens im Spiel**.

### Was die acht Blätter wirklich enthielten

**Die Sprite-Bewegungsroutine** führt 16 Felder zu je 8 Bytes ab `$0480` —
acht gleichzeitig bewegte Gestalten, Gegner und Stadtbewohner und Geschosse in
derselben Struktur. `LABEL.asm` bestätigt sie Feld für Feld. Drei Bits waren
bisher nirgends belegt, und der Quelltext kommentiert sie selbst: `SMCOL`
Bit 7 `;FLIEGEN` (dann entfällt die Geländeprüfung ganz), Bit 6 nachts, und
`SMART` Bit 6 `;AUF ZEICHEN` — die Gestalt darf nur auf ihre eigene Kachelart
treten. So bleibt ein Fisch im Wasser, ohne daß es eine Geländetabelle
braucht.

Dazu der Fernkampf: Ein Geschoss ist kein eigener Mechanismus, sondern
dasselbe Sprite mit anderer Belegung — bei einer Waffe tragen die Felder
Schaden und Trefferwert statt der Werte einer Person.

**Die Liste aller Leute** beantwortet B9: Die Namen werden nicht erzeugt,
jeder ist einzeln vergeben und einer Stadt zugeordnet. Zwölf Stichproben
stimmen mit unserer Extraktion überein — nachdem ich drei eigene Lesefehler
bereinigt hatte (`ABIRU` statt `ADIRU`; `MOKUTEKI` ist eine Stadt, keine
Person). 565 Plätze, 546 verschiedene Namen; `BUDDHA` kommt sechzehnmal vor.

**Die Speicherkarte** nennt `ZSkoldat` bei `$0370` ausdrücklich
„Kollisionsauswirkungen“ — das ist Frage A36, und wir wissen jetzt, wo sie
liegt. Sie bestätigt auch beiläufig die Animationsstruktur von heute früh:
`ZSanidat` reicht von `$0300` bis `$0370`, also 112 Byte, genau die sieben
Spalten zu sechzehn.

**Die Poke-Listen** sind die Umrissliste des Spielstands, 81 benannte Werte.
Darin Fertigkeiten, die ich nicht kannte — `SWIM`, `HIDE`, `INFRA`,
`ENDURANCE` — und ein `SLAVE`; `SHOP10` trägt im Original den Kommentar
`;SLAVES`.

### Zwei Stellen, an denen der Zettel irrt

Der Reiz dieser Blätter ist zugleich ihre Gefahr: Sie sind von den Autoren,
aber sie sind der **Entwurf**.

Ab Feld 9 weicht die Sprite-Struktur ab. Der Zettel plante Strength,
Dexterity und ein Feld **Experience/Treasure**; ausgeliefert wurde etwas
anderes, und Experience entfiel ersatzlos. Und die Texteddi-Notiz gibt den
Stadtnamen mit 16 Byte an, die Region ab Byte 16 — nachgemessen beginnt die
Region bei Byte 12 (`AKUJI` / `BAUMALLEE`). Der Zettel beschreibt den
BASIC-Speicher des Editors, wo die Felder auf 16 gerundet liegen; auf der
Diskette sind sie gepackt.

Beide Male gilt [E-002](Dokumentation/Entscheidungen.md), und beide Male habe
ich es gemerkt, weil ich nachgemessen habe statt abzuschreiben.

### Eine Berichtigung am eigenen Code

Texteddi 3 behauptet für die Bewegungsdaten „B6=1: nicht gehen, B7=1: auf
Zeichen“ — um ein Bit verschoben gegenüber dem Quelltext. Das ließ mich am
eigenen Leser zweifeln, der Bit 7 als „beweglich“ liest. Nachgeschlagen:
`SECHRCHKB` prüft Bit 6 und springt in den Zweig mit dem Kommentar
`;AUF ZEICHEN`, `MESJOBA` prüft Bit 7 und nagelt den Job sonst auf „stehen“
fest. Der Code war richtig, die Dokumentation beschrieb Bit 7 als „Toggle“ —
das ist jetzt berichtigt.

### Was ich daraus mitnehme

Ein Dateiname ist kein Inhaltsverzeichnis. Ich hatte acht Dokumente der
Autoren eingeordnet, ohne sie zu öffnen, und die Einordnung hielt eine
Sitzung lang als Tatsache in einer Liesmich-Datei. Der Strich in dieser
Tabelle sah aus wie ein Befund; er war eine Vermutung. Die Tabelle sagt das
jetzt dazu.

### Nachtrag: die Bildschirmfotos im Projekt

Beim Prüfen vor dem Commit lag ein Verzeichnis `Referenzen/Bilder/` da, das
ich nicht angelegt hatte — sechs Bildschirmfotos des laufenden Originals, von
TS beigesteuert. Angesehen, bevor ich committe, und sie beantworten **D8**:
Die Statusfigur steht rechts unten als eine zusammenhängende Gestalt, die
Teile untereinander. Unsere Schätzung war richtig.

Nebenbei zwei Dinge, die ich so nicht erwartet hätte: Die Balkenbeschriftung
läuft **senkrecht** (STR, BEW, GES, TRE, je ein Buchstabe pro Zeile), und auf
dem Foto der englischen Fassung sind es **sieben Balken** statt vier. Die Zahl
ist also nicht fest. Und der große Buddha sitzt zwischen zwei Opferschalen —
genau den Kacheln, deren Animation ich heute früh gefunden hatte.

Die Bilder selbst habe ich **nicht mit eingecheckt**: Es ist Material von TS,
und ob es ins Repository gehört, ist seine Entscheidung.

---

## Sitzung 20, sechster Teil — der Bildschirm, ausgemessen

TS ließ die Bildschirmfotos einchecken und bat, mir den Aufbau anzusehen und
aus der Bedienung mehr herauszuholen — die Startsequenz ausgenommen.

### Drei Quellen, die sich decken

Ich habe nicht nur hingesehen, sondern **gemessen**: einen kleinen PNG-Leser
ins Scratchpad geschrieben und `Nippon_akuji.png` Punkt für Punkt
durchgezählt. Dazu die Rasterzeilen aus `INTERRUPTS.asm` und das Blatt
PseudoVICS, das ich gestern noch als „C64-Interna“ abgetan hatte.

Alle drei sagen dasselbe. `IRQSET` setzt die Rasterzeilen 0, **157** und
**221**; die erste sichtbare Zeile des C64 ist Raster 51, also liegen die
Grenzen bei Bildzeile **106** und **170**. PseudoVICS nennt für das
Scrollfeld **„13 Zeilen“**, und 13 Textzeilen sind 104 Punkte. Im Foto
nachgemessen: Karteninhalt von Zeile 4 bis 107 — **104 Punkte**.

### Der Befund, der weh tut

Eine Kachel ist 16 Punkte hoch. 104 Punkte sind **6½ Kacheln**, nicht 8.

Unsere Umsetzung zeichnet acht volle Reihen. **Der Spieler sieht anderthalb
Kachelreihen mehr als im Original.** Das ist keine Kosmetik — wie weit man
vorausschaut, entscheidet mit, wann man einen Gegner bemerkt. Ich habe es
dokumentiert und lege den Umbau TS vor, weil er das Aussehen spürbar ändert.

Erfreulicher: Die Figurposition stimmt. `ATTACKSPA` 18 / `ATTACKZEI` 6 sind
halbe Felder, also Feld 9 / 3 — genau unsere Werte. Und die Breite stimmt
auch: 320 Punkte sind 20 Kacheln.

### Die drei Symbolfenster

Die Fotos zeigen stets **drei** Symbole, und in jedem Foto andere. Das war der
Hinweis, im Handbuch nachzuschlagen — Abschnitt 2.3 beschreibt den
Mechanismus vollständig und ich hatte ihn bisher überlesen: Knopfdruck
öffnet den Iconmodus mit einem **Gong**, das **mittlere Fenster blinkt**,
links und rechts schieben die Reihe wie einen Film weiter, sie **überdreht**,
ein Knopfdruck löst aus, oben oder unten verläßt ohne auszulösen.

Unsere Umsetzung zeigt alle zwanzig nebeneinander und wählt mit Ziffern. Das
bleibt so — die Bedienung darf modernisiert werden —, aber jetzt steht in
`Bedienung.md`, wogegen sich das abhebt.

### Nebenbei aufgelöst

Das **`W:`** unter der Figur ist die **Waffenkenntnis** in Prozent, 25 %
ungelernt bis 100 % — steht im Handbuch, in der englischen Fassung `A:`.
Die Balkenbeschriftung läuft **senkrecht**, vier Spalten zu drei Buchstaben.
Läden tragen **Schilder** in der Stadtkarte (`HERBALIST`, `WEAPON`, `SAGE`).
Das Händlermenü endet stets mit `LEAVE WITHOUT CHOICE` — ein Menü hat immer
einen Ausgang. Und die Zeitausgabe nennt den **Monat der Ratte**, den ersten
der zwölf Tierkreismonate: die Monatsnamen aus `ICN15BTXT` stimmen.

### Was ich mitnehme

Gestern hatte ich PseudoVICS nach dem Dateinamen als entbehrlich eingestuft.
Heute war es eine der drei Quellen, die das Kartenfenster klärten. Und den
Iconmodus hat das Handbuch die ganze Zeit vollständig beschrieben — ich bin
erst hingegangen, als fünf Fotos mir dieselbe Frage stellten.

### Nachtrag: das Kartenfenster umgebaut

TS gab das Umbauen frei. `FENSTER_HOEHE` ist jetzt **104** statt 128,
gezeichnet werden **sieben** Reihen, und ein Clip beschneidet das
Kartenfenster an der Unterkante — Kacheln wie Sprites, sonst ragten Gegner
unten heraus. Daraus ergibt sich der ganze untere Aufbau von selbst und
trifft die Ausmessung genau: schwarzer Streifen 104–123, Schriftrolle
124–171, Symbolleiste ab 172, bündig ohne Überlapp.

`test/aufbau.test.ts` bindet die sieben Zahlen an ihre Belege — die
Rasterzeile 157 wird aus `51 + 106` nachgerechnet, die 104 aus `13 × 8`, die
Figurposition aus den halben Feldern 18 und 6. Wer eine Zahl ändert, muß am
Test vorbei, und der nennt die Quelle.

⚠️ **Visuell geprüft habe ich es nicht.** Die Browser-Erweiterung ist in
dieser Sitzung nicht verbunden; ich konnte nur rechnerisch prüfen (alle
Bereiche schließen bündig, nichts läuft über den Bildrand) und bestätigen,
daß Vite die geänderten Dateien fehlerfrei ausliefert. Den Augenschein muß
TS machen.

Eine Kleinigkeit bleibt: Unsere Ausrüstungsfigur ist 57 Punkte hoch, die des
Originals 48. Sie beginnt dadurch bei Bildzeile 115 statt 122 und ragt neun
Punkte in den schwarzen Streifen. Nicht störend, aber notiert.

108 Tests, alle grün.

### Nachtrag: die Ausrüstungsfigur — ein größerer Fehler als gedacht

TS bat, die Figur von 57 auf 48 Punkte zu bringen. Ich wollte den Versatz der
fünf Teile nachrechnen — 21 + 4×v = 48 ergibt 6,75, also ging die Annahme
„gleichmäßig untereinander“ nicht auf. Daraufhin habe ich unsere Fassung
neben das Foto gelegt.

Links eine saubere Figur mit Kopf, Armen, Lendenschurz und Beinen. Rechts
**verstreute Einzelpunkte**. Die Höhe war das kleinere Problem.

### Hires statt Multicolor

Die Lösung stand auf demselben Blatt, das ich vorgestern als „C64-Interna“
abgetan hatte. `Datenverteilung PseudoVICS.TIF` sagt für den Displaybereich:
„8 Sprites (1,5,6,7,8=hires/2,3,4=multi)“. `SETASHP` legt die Rüstung auf
die Plätze 0 und 4–7 — **die hires-Plätze**. Multicolor sind nur 1 und 2,
und die trägt die Waffe (`SETWSHP`, mit eigenen Positionstabellen).

Unser Werkzeug las alle als Multicolor: vier Doppelpunkte je Byte statt acht
Punkten. Nach der Umstellung standen auf einen Schlag fünf erkennbare
Gestalten da — vier Rüstungen und die unbekleidete Figur.

Die Versätze habe ich dann am Foto abgelesen statt geraten: **0, 9, 18, 25,
33**. Der Schurz liegt damit auf 26–32 und die Beine auf 33–47, genau wo das
Foto sie zeigt — und die Gesamthöhe ist 48.

### Was mich das lehrt

Ich hätte den Fehler viel früher sehen können. Die Figur war die ganze Zeit
im Spiel sichtbar, und „verstreute Punkte“ ist kein subtiler Fehler. Gesehen
habe ich ihn erst, als ich unsere Fassung **neben** das Original legte. Ein
Bild allein prüft nichts; erst der Vergleich tut es. Dasselbe galt heute
früh bei den Animationsfarben, die TS auffielen und mir nicht.

🟡 Offen bleibt der **Kopf**: `armors` enthält nur Kopfbedeckung, Rumpf,
Hüfte und Beine. Das Gesicht steht nicht darin, und Sprite 3 ist es auch
nicht — das ist laut `MEQUIPIRQ` die flackernde Magiewaffe. Als D9 notiert.

108 Tests, alle grün.

---

## Sitzung 20, siebenter Teil — die Schriftrolle dreht sich

TS: „Es muß noch für die unten stehende Schriftrolle Zeichensatz-Definitionen
gegeben haben. Wenn Text erscheint, ist die Rolle auch animiert.“

Beides stimmt, und beides stand da.

### Der Weg

`PRSTRING` entschlüsselt mit `EOR #38 / EOR #105` — das ist XOR 79, bekannt —
und ruft `NPRINT` je Zeichen. Bis dahin kannte ich die Routine. Was ich nie
weiterverfolgt hatte, ist der **Zeilenvorschub** `NPRINT2`. Der schiebt die
vier Textzeilen, und ruft dann `NPRINT23`.

`NPRINT23` kopiert **128 Byte** aus einer von vier Quellen nach `ZSRAM2+512`.
512 durch 8 ist Zeichen **64**, und 128 Byte sind **16 Zeichen** — genau die
Zeichen 64–79, die in unserer eigenen Dokumentation seit Sitzung 19 als
„Papierrolle links und rechts“ und „Rand der Rolle“ stehen. Die Tabelle:

```
NP23DAT  DAT SCROLLRAM, SCROLLRAM+$80, SCROLLRAM+$100, SCROLLRAM+$180
```

`NPCTR` zählt zyklisch 0–3 und wird von `NPRINT21`/`NPRINT22` hoch- oder
heruntergezählt, je nachdem ob der Text hoch- oder herunterläuft. Danach
`LTIMER 1` — eine Bremse, ohne die man die Drehung nicht sähe.

**Die Rolle dreht sich also um eine von vier Phasen je ausgegebener Zeile,
und in der Richtung, in der der Text läuft.** In den Phasen wandern helle
Maserungsstriche über das Holz; mehr ist es nicht.

Dieselbe Bauart wie die Geländeanimation von heute früh — nicht das Bild
wird bewegt, sondern der **Zeichensatz** —, nur hier von Hand getaktet statt
im Interrupt.

### Und `SCROLLRAM` kannte ich schon

`SCROLLRAM` ist `$A200`. Das ist genau die Adresse, an der heute früh der
Animationsvorrat `ZSRAMANI` endete — `$9F00` plus 768. Ich hatte die Grenze
benutzt, um die 24 Einzelbilder zu zählen, und nie gefragt, was dahinter
liegt. Dahinter lagen die vier Rollenphasen.

### Nebenher: D9 gelöst

Auf der Suche nach dem Zeichensatz fiel die Antwort auf die Frage ab, die ich
vor einer Stunde erst gestellt hatte. Der **Kopf der Statusfigur ist kein
Sprite**: Er steht als **Zeichen 91 und 92** im Statusbereich-Zeichensatz,
zwei Hälften eines runden Kopfes über einer Zeichengrenze. Hände (93/94) und
Füße (95–98) ebenso.

Das erklärt `armors` vollständig: Die **Sprites tragen die Rüstung**, der
**Zeichensatz trägt den Körper**. Deshalb mußte die Rüstung nicht für jede
Haltung neu gezeichnet werden — eine sparsame Aufteilung, die ich für einen
fehlenden Datensatz gehalten hatte.

Und es stand die ganze Zeit in unserer eigenen `Datenformate.md`, Tabelle
„Der Statusbereich-Zeichensatz“, Zeile „91/92 Kopf der Statusfigur“. Ich
hatte sie in Sitzung 19 selbst eingetragen.

### Was bleibt

Exportiert ist `schriftrolle.png` mit den vier Phasen. **Eingebaut ist es
nicht**: Unsere Rolle ist gezeichnet (`zeichnePapierrolle`), nicht aus
Zeichen zusammengesetzt, und der Kopf fehlt der Statusfigur weiterhin. Beides
wäre ein eigener Umbau des Statusfelds.

110 Tests, alle grün.

---

## Sitzung 20, achter Teil — das Statusfeld kommt aus dem Original

TS: „ja“ — das Statusfeld auf die echte Zeichengrafik umbauen.

### Die Vorlage lag fertig im Programm

Erst wollte ich das Layout aus dem Foto ableiten: für jede Zeichenposition
den 8 × 8-Block mit dem Zeichensatz vergleichen. Das funktionierte und
förderte nebenbei einen Fehler zutage (siehe unten), war aber unnötig. `VRAM3`
steht laut Speicherkarte bei `$A400` — und dort liegt die **fertige
Bildschirmvorlage**, 40 × 25 Zeichennummern, vollständig, ohne die Lücken, die
im Foto von darüberliegenden Sprites stammen.

Dazu `ZSRAM2` ($A800) mit 128 Zeichen und `Farbram1` ($9400) mit einer Farbe
je Position. Drei Tabellen, und das ganze Statusfeld ist zeichengenau da.

Damit bestätigte sich auch die Rollenanimation von vorhin: Die vier Spulen
(Zeichen 64–71) stehen in den vier Ecken, die Ränder (72–79) dazwischen —
zusammen genau die sechzehn Zeichen, die `NPRINT23` austauscht.

### Ein Meßfehler von heute früh, um vier Punkte

Der Blockabgleich gegen den Zeichensatz traf bei Bildursprung **(32, 39)**
174 von 189 Blöcken, bei jedem Nachbarwert höchstens 133. Mein heute früh
angenommener Ursprung (32, 35) war also um vier Punkte daneben, und damit
alle daraus gelesenen Zahlen.

Die Kartenhöhe wird dadurch nicht falsch, sondern **schärfer**: Der
Karteninhalt reicht von Punkt 0 bis 103, nicht von 4 bis 107. Genau die 104,
die ich aus der Rasterzeile gerechnet hatte — vorhin stimmte das Ergebnis
trotz schiefer Messung. Die Rolle sitzt bei 120–191, nicht 124–171.

Lehre: Eine Messung an einem Foto hängt an einer Annahme, die man mitmessen
muß. Der Abgleich gegen den Zeichensatz tut das; das bloße Abzählen heller
Zeilen nicht.

### Die Schrift ist invers

Beim Rendern des Zeichensatzes fiel auf, daß ein „A“ kein Buchstabe ist,
sondern ein **gefüllter Block mit einer Aussparung in Form eines A**. Das
Papier der Rolle ist das Zeichen, die Schrift das Loch darin. Deshalb gibt es
zwei Leerzeichen: 32 (voller Block, auf dem Papier) und 36 (wirklich leer,
daneben).

Das hat eine praktische Folge, über die ich beim ersten Entwurf gestolpert
wäre: Wer Text über die Vorlage malt, ohne die Fläche vorher zu löschen,
sieht das Papier durch jede Buchstabenlücke scheinen. `zeichneText` leert das
Fenster daher zuerst.

### Was jetzt aus dem Original kommt

Schriftrolle samt Drehung, Iconkasten, **Kopf, Hände und Füße** der
Statusfigur, die Balkenbeschriftung (senkrecht STR/BEW/GES/TRE, Zeichen
120–126) und das `W:`/`%` der Waffenkenntnis mit den kleinen Ziffern
(108–119). Die Sprites aus `armors` tragen nur noch die Rüstung darüber —
so war es gemeint.

Rund siebzig Zeilen gemalter Ersatz sind dafür entfallen.

### Zwei Dinge paßen nicht und bleiben anders

**Die Symbolleiste.** Im Original sitzen die drei Befehlsfenster *in* der
Rolle. Wir zeigen alle zwanzig Symbole (E-009) und brauchen die ganze Breite.
Sie stehen jetzt in den Zeilen 13/14, die das Original leer läßt, verkleinert
von 24 × 21 auf 16 × 14. Als [E-011](Dokumentation/Entscheidungen.md)
festgehalten.

**Die Magiebalken-Beschriftung.** Der Zeichensatz kennt nur S, T, R, B, E, W
und G — genug für die vier Grundwerte, nicht für einen fünften. Offenbar war
er auch im Original unbeschriftet.

### Geprüft

112 Tests grün, `tsc` sauber, Produktionsbau läuft. Das Statusfeld habe ich
zusätzlich in Python aus genau den Dateien gerendert, die das Spiel lädt
(`statusfeld.json`, `statuszeichen.png`, `schriftrolle.png`): Rolle, Text,
Iconkasten, Balkenkürzel, Kopf und Gliedmaßen stehen richtig, und die Ränder
wandern zwischen den vier Phasen sichtbar.

⚠️ **Im Browser gesehen habe ich es nicht** — die Chrome-Erweiterung ist den
ganzen Tag nicht verbunden. Die Probe zeigt, daß die Daten stimmen, nicht daß
der TypeScript-Code sie richtig zeichnet. Das muß TS prüfen.

---

## Sitzung 20, neunter Teil — im Browser gesehen, drei Fehler

TS sah sich den Umbau an: „es paßt leider nicht.“ Er hatte recht — **die
Schriftrolle fehlte vollständig**, der Statusbereich war schwarz. Diesmal war
die Chrome-Erweiterung verbunden, und ich konnte selbst hinsehen.

### Der Fehler: `source-in` wirkt auf die ganze Fläche

Ich färbte den weißen Zeichensatz für jede der 16 Farben ein, indem ich ihn
in eine Reihe der Tafel zeichnete und mit `globalCompositeOperation =
"source-in"` ein Rechteck darüber füllte.

`source-in` behält aber nur, wo **beide** Ebenen decken — und zwar auf der
**ganzen Zeichenfläche**, nicht nur im gefüllten Rechteck. Jede Farbreihe
löschte also alle vorher gezeichneten. Übrig blieb allein die letzte, Farbe
15; die Vorlage benutzt 2, 3, 5, 8, 9 und 10. Alles unsichtbar.

Behoben: Eingefärbt wird jetzt auf einer eigenen Hilfsfläche in Zeichengröße,
das Ergebnis dann in die Tafel kopiert.

Das ist genau der Fehler, den meine Python-Probe **nicht** finden konnte: Sie
prüfte die Daten, nicht den Zeichenweg. Ich hatte das gestern so geschrieben
— und es stimmte: „Das belegt, daß die Daten stimmen, nicht daß der Code sie
richtig zeichnet.“ Nur nützt eine richtig benannte Lücke nichts, wenn man sie
nicht schließt.

### Zwei weitere Abweichungen, im Vergleich mit dem Foto gefunden

Nachdem die Rolle stand, habe ich den Statusbereich des Originalfotos
ausgeschnitten und danebengelegt:

- **Die leeren Balkensegmente waren sichtbar** (dunkelblau). Im Original
  zeichnet `SETBALKEN` dort überhaupt nichts, der Hintergrund bleibt schwarz.
  Dadurch wirkten unsere Balken viel länger als die des Originals.
- **`W:100%` stand in Weiß** statt in Grün. Ich hatte die Farbe fest
  gesetzt, statt sie aus der Vorlage zu nehmen — die sie für genau diese
  Stelle nennt. Jetzt liest `farbeBei` sie dort ab.

### Geprüft, diesmal am laufenden Bild

Rolle, Text, Iconkasten, Balken, Kopf, Hände, Füße und `W:100%` stehen
richtig. Keine Konsolenfehler. Und beim Gehen ändert sich die Meldung, die Uhr
läuft — und **die Ränder der Rolle nehmen eine andere Form an**: Die Drehung
läuft.

Was noch offen ist: Die Figur trägt ein dunkles Band am Kopf, das Original
nicht erkennbar. Das kommt aus der Kopfbedeckung der Rüstungsgruppe, nicht
aus dem Umbau — noch nicht nachgegangen.

---

## Sitzung 20, zehnter Teil — die Symbole bekommen ihre Farben

TS: „Die Icons oben müssen noch entsprechend eingefärbt werden. Dafür muß es
eine Farbtabelle geben.“

Die gibt es: **`ICONDAT`** bei `$0462`, ein Byte je Symbol. Untere vier Bit
die Farbe, Bit 7 sperrt. `ICONOFF` setzt das Bit, `ICONON` löscht es mit
`AND #15` und behält dabei die Farbe — daran war die Tabelle zu erkennen.
Nebenbei erklärt das, warum in den drei Fenstern des Originals nicht immer
drei benachbarte Symbole stehen: `NEXTICON` überspringt die gesperrten.

### Die Startwerte standen nicht im Programm

`ICONDAT` liegt im RAM, und keine Datei der Spieldisketten lädt dorthin. Ich
habe das Hauptprogramm nach einem 20-Byte-Muster durchsucht, das zu den aus
Bildschirmfotos abgelesenen Farben paßt — nichts.

Also andersherum: Ich habe die drei Iconfenster aus allen zehn deutschen
Bildschirmfotos ausgeschnitten, die Fenster über ihre dunklen Flächen
automatisch gefunden und je Fenster die häufigste Nicht-Hintergrundfarbe
gegen die C64-Palette gehalten. Das ergab neun Farben — aber die **Zuordnung
zur Symbolnummer** blieb wacklig: Der Formabgleich gegen unseren
Symbolstreifen scheiterte, weil die Fotos um das 1,25-fache skaliert und
dadurch interpoliert sind.

### TS wußte, wo sie stehen

Auf den Hinweis hin: `Referenzen/sprites/` enthält die zwanzig Symbole
**einzeln als GIF**, benannt und numeriert — und jedes trägt seine Farbe als
Paletteneintrag 0. Damit entfiel das Raten über die Zuordnung vollständig.

Es sind **zehn Farben auf zwanzig Symbole**. Und das mühsam aus den Fotos
Gemessene war nicht umsonst: Es dient jetzt als Gegenprobe. Von den sieben
dort eindeutig erkennbaren Symbolen stimmen **sechs genau**, beim siebten
(Ausrüstung) liegt die Farbe eine Graustufe daneben — bei interpolierten
Fotos die erwartbare Genauigkeit. Meine beiden gröberen Abweichungen kamen
nicht von falsch gemessenen Farben, sondern von falsch zugeordneten Symbolen.

### Nebenbei

Die Abblendung nicht gewählter Symbole ist entfallen. Sie war sinnvoll,
solange alle gleich aussahen; jetzt ist die Farbe die Information, und den
gewählten hebt sein Hintergrund hervor.

113 Tests, im Browser gesehen.

---

## Sitzung 20, elfter Teil — nur noch, was geht

TS: nur die beim Start aktiven Icons zeigen, und sie gehören in die drei
leeren Kästen unter der Rolle; das mittlere ist die aktive Funktion. Dazu der
Hinweis auf das C64-Wiki.

### `ICONCHK` sagt es genau

Die Routine läuft bei jedem Bildaufbau durch und setzt oder löscht in
`ICONDAT` das Sperrbit. Dreizehn Symbole hängen je an einer Bedingung,
**sieben rührt sie nie an**: Gehen, Ausrüstung, Status, Programm, Essen,
Suchen, Schlafen. Genau die nennt auch das Wiki als dauerhaft verfügbar —
zwei unabhängige Quellen, dasselbe Ergebnis.

`MAPFLG` war zuerst unklar: Der Name legt „Weltkarte“ nahe, die Logik aber
das Gegenteil (Angreifen nur bei `MAPFLG = 0`, Sprechen nur bei `≠ 0`).
`CITYLOAD` setzt es auf 1, `MAPLOAD` auf 0 — es ist die **Stadt**.

**Beim Spielbeginn sind acht Symbole verfügbar:** Angreifen, Gehen,
Ausrüstung, Status, Programm, Essen, Suchen, Schlafen. In der Stadt fällt
Angreifen weg, Sprechen und Gold sammeln kommen hinzu.

### Die Kästen waren schon da

Sie gehören zur Bildschirmvorlage und standen seit dem Umbau leer. Jetzt
tragen sie, was sie sollen: in der Mitte das Gewählte, links und rechts die
Nachbarn — wobei `NEXTICON` die gesperrten überspringt. Wählt man Status,
steht rechts Programm, nicht Meditieren: Weihrauch hat niemand am Anfang.

Die Fenster sind verschieden breit. Das mittlere nimmt ein ganzes Sprite auf,
die äußeren beschneiden es — im Original, weil die Symbole seitlich
hereingleiten (`MOVEICON`).

### Was das Wiki beitrug

Vor allem die **Bedienung**, die im Quelltext nicht als solche dasteht: Alles
läuft über den Joystick, die Tastatur wird nicht gebraucht. Der Feuerknopf
schaltet den **Iconmodus** ein, erkennbar daran, daß das mittlere Fenster
**blinkt**. Im Kampf unterscheidet die Druckdauer: kurz schlägt zu, zwei bis
drei Sekunden öffnen den Iconmodus. Hinter mehreren Symbolen liegen
**Textmenüs** — Ausrüstung, Status, Programm, Essen, und beim Sprechen die
Wahl des Tonfalls.

Beides haben wir noch nicht; es ist in [E-012](Dokumentation/Entscheidungen.md)
ausdrücklich als offen vermerkt, damit es nicht untergeht.

### E-009 geändert

Zwanzig Symbole zu zeigen, von denen zwölf nichts tun, war keine
Modernisierung, sondern eine Falle. E-009 wollte das Blättern sparen, nicht
verwischen, was überhaupt geht. Als E-012 festgehalten.

122 Tests, im Browser gesehen.

---

## Sitzung 20, zwölfter Teil — vier Punkte zu hoch

TS: die Icons in den Kästen sitzen zu hoch, sie müssen in die Mitte; später
sollen sie hinter der Rolle wegscrollen.

Ich hatte die Sprites an den Kastenrand plus einen Punkt gesetzt — gerechnet,
nicht gemessen. Die Messung am Originalfoto: Der Innenraum zwischen den
Rahmenlinien reicht von Punkt **171 bis 189**, das Symbol „Gehen“ steht auf
**173–187**. Beide haben die Mitte 180. Meine Oberkante lag auf 169, also
vier Punkte zu hoch.

Daß es genau 15 Zeilen sind, paßt zum Sprite: Symbol 2 belegt die Zeilen 0
bis 14. Die Sprite-Oberkante liegt damit auf 173, und nach unten ragt das 21
Zeilen hohe Sprite über den Kasten hinaus — dort ist es leer.

### Das Scrollen vorbereitet

Weil die Symbole später seitlich durchgleiten und hinter der Rolle
verschwinden sollen, zeichne ich sie jetzt mit **Beschnitt auf den
Innenraum**. Das erledigt nebenbei die äußeren Kästen sauberer als vorher:
Bisher schnitt ich den Bildausschnitt zurecht, jetzt steht das ganze Sprite
an seinem Platz und das Fenster beschneidet es. Zum Scrollen ist dann nur
noch `x` zu verschieben.

123 Tests, im Browser gesehen.

---

## Sitzung 20, dreizehnter Teil — der Kopf saß zu tief

TS: die Figur sitzt noch nicht richtig, Haare und Gesicht müssen drei Punkte
nach oben.

Diesmal habe ich **vor** dem Ändern gemessen, und zwar nicht nur am Foto,
sondern auch an unserem eigenen Bild — die Zeichenfläche läßt sich ja
auslesen. Der Vergleich Zeile für Zeile:

| | Original | bei uns |
|---|---|---|
| Haar, oberste Zeile | 118 | 120 |
| Augen | 123 | 125 |
| Schultern | 129 | 131 |
| **Gesicht** | **122–127** | **122–127** |

Das Gesicht stand also schon richtig; zu tief lagen allein die
**Rüstungssprites**, und zwar um **zwei** Punkte. Da die Haare über dem
Gesicht liegen, verdeckten sie es — der ganze Kopf wirkte dadurch abgesackt.
Das ist wohl, was TS gesehen hat.

### Ein Umweg

Zuerst hatte ich TS wörtlich genommen und den Kopf aus der Vorlage
herausgelöst, um ihn mitsamt den Haaren drei Punkte zu heben. Das Ergebnis
war schlechter: Der Kopf schwebte über dem Hals, zwischen beiden klaffte eine
Lücke. Erst die Messung zeigte, warum — das Gesicht war nie das Problem.
Also zurück in die Vorlage damit und nur die Sprites verschoben.

### Und eine Reihenfolge

Nach dem Verschieben fehlte die oberste Haarzeile. Sie liegt auf 118, also
**über** dem Statusfeld, und die Symbolleiste füllt genau diesen Streifen —
sie wurde nach dem Statusfeld gezeichnet und übermalte das Haar. Im Original
ragt die Figur ebenso in die leeren Vorlagenzeilen 13 und 14, dort liegen
Sprites aber immer obenauf. Also zeichnen wir jetzt erst die Leiste, dann das
Statusfeld.

Den Rumpf konnte ich nicht gegen das Foto prüfen: Akuji trägt dort eine
andere Rüstung, der Held fängt in Bauernkluft an.

124 Tests, im Browser nachgemessen.

---

## Sitzung 20, vierzehnter Teil — die Figur ausgemessen

TS: vergleiche das Foto vergrößert mit unserer Figur, da ist ein Versatz, und
die Füße stimmen nicht.

Also beide nebeneinander gelegt, vierfach vergrößert. Beim ersten Versuch
zeigte meine Montage eine braungraue Rüstung neben Akujis nacktem
Oberkörper — mein Vergleichsskript griff Gruppe 0 statt der richtigen. Das
Spiel selbst lag richtig.

### Der Held trägt gar nichts

`welt.json` setzt die Startrüstung auf **8**, und das ist kein Zufallswert:
`PARMOR` gibt dem Index 8 den Schutzwert **0**, und `ARMDAM` setzt
`MOMARMOR` auf genau 8, wenn eine Rüstung im Kampf zerbricht. Acht heißt
„keine“. Die *Bauernkluft* ist also nicht die fehlende Rüstung, sondern die
billigste gekaufte — `niparmor.PNG` zeigt sie im Laden für 100 Goldstücke.

### Zwei Byte, die alles verschoben

Beim Nachmessen der Sprites bekam ich zuerst Unsinn: Teile, die aussahen wie
Blöcke mit Streifen daneben, und beste Treffer weit links der Figur. Die
Datei `armors` ist **1602** Byte lang, nicht 1600 — die ersten zwei sind die
C64-Ladeadresse. `export.py` zieht sie ab, mein Meßskript nicht. Mit dem
Versatz stimmte nichts; ohne ihn war alles sofort klar.

### Die Versätze

Jedes Teil über alle Höhen gegen das Foto geschoben und die Deckung
gezählt. Vier von fünf treffen **auf den Punkt** — jeder gesetzte
Spritepunkt auf einem hellen Fotopunkt, kein einziger daneben:

| Teil | abgelesen | gemessen | Deckung |
|---|---|---|---|
| Kopf | 0 | 0 | 22/22 |
| Rumpf | 9 | **8** | 234/234 |
| Gewand | 18 | 11 ⚠️ | nicht meßbar |
| Hüfte | 25 | 25 | 67/67 |
| Beine | 33 | **28** | 144/144 |

Die Beine lagen **fünf** Punkte zu tief — das waren TS' Füße: Die zu
tiefen Sprites überdeckten die Füße, die als Zeichen in der Vorlage stehen.
Der Rumpf einen Punkt — das war der Versatz. Beides hatte ich in einer
früheren Sitzung „abgelesen“ statt gemessen.

### Und eine Priorität

Danach stimmten alle Zeilen, aber der weiße Lendenschurz war angeschnitten.
Auf dem C64 verdeckt das Sprite mit der **kleineren** Nummer das mit der
gröÞeren; der Schurz ist Sprite 6, die Beine sind Sprite 7. Wir malten
vorwärts und schnitten uns damit die Beine in den Schurz. Rückwärts
gezeichnet stimmt es.

Jetzt deckt sich die Figur Zeile für Zeile mit dem Foto. Teil 2 bleibt offen
und steht als **D10** in den Offenen Fragen: Es ist bei dieser Gruppe leer,
also gibt es am Foto nichts zu messen.

125 Tests.

---

## Sitzung 20, fünfzehnter Teil — ein Testmenü

TS: ein Admin-Menü auf Taste C, zum Prüfen an verschiedenen Stellen.
Kollisionen, Schattierung, Tag/Nacht, Position setzen, Startposition setzen,
die ein Neuladen überlebt.

Alles sechs gebaut und im Browser durchprobiert. Zwei Entscheidungen dabei:

**Das Menü zieht alle Tasten an sich**, solange es offen ist. Sonst wählt
ein getipptes „5“ nebenbei das fünfte Symbol. Und das Spiel ruht derweil —
niemand zieht, niemand greift an, man liest ja gerade.

**Keine Browserdialoge.** Für die Positionseingabe wäre `prompt()` der
kürzeste Weg, aber ein solcher Dialog legt die Seite still und ist auch sonst
ein Fremdkörper. Stattdessen tippt man die Ziffern ins Menü selbst, Enter
bestätigt, Esc bricht ab.

Der **Startplatz** liegt im `localStorage`, nicht im Spielstand: Er gehört zur
Testsitzung, nicht zum Charakter. Die drei Schalter sind absichtlich *nicht*
dauerhaft — nach einem Neuladen soll das Spiel sich wieder wie das Spiel
verhalten, nur eben an der gewählten Stelle.

### Ein Fund nebenbei: die Nachtfarben

Beim Suchen, woran „Tag/Nacht“ überhaupt hängt, fiel `LIGHT1` auf. Die
Routine schiebt jedes der 256 Farbbytes viermal nach links und das
ursprüngliche Byte viermal nach rechts, dann ODER — das **vertauscht die
beiden Nibbles**. Jede Kachelfarbe trägt also eine Tag- *und* eine
Nachtfarbe, und derselbe Aufruf schaltet hin und zurück.

Nachgezählt: Im oberen Nibble steht **164 mal die 6** — dunkelblau. Zwei
Drittel aller Zeichen werden nachts schlicht dunkelblau.

Wir werfen dieses Nibble bisher weg (`b & 15` in `zs_block`). Eine sichtbare
Nacht bräuchte ein zweites Kachelbild und einen zweiten Satz
Animationsbilder je Diskette — ein eigenes Vorhaben, nicht Teil dieses
Auftrags. In [Datenformate.md](Dokumentation/Datenformate.md) steht der Fund
mit den Zahlen.

### Beim Prüfen gestolpert

Die Kollision schien kaputt: Tastendrücke bewegten die Figur nicht. Es lag am
Prüfverfahren — das Spiel läuft die Schritte über eine Uhr und eine Menge
gedrückter Tasten, und meine Drücke waren so kurz, daß `keydown` und `keyup`
in denselben Rahmen fielen. Mit gehaltener Taste kam prompt
„WASSER — KEIN DURCHKOMMEN“, und mit abgeschalteter Kollision stand die Figur
anschließend mitten im See.

138 Tests.
## Teil 16 — Die Nacht wird sichtbar

**Auftrag TS:** „ja, mach die Nachtfarben sichtbar“.

Also das Vorhaben, das am Ende von Teil 15 als eigenes Stück liegengeblieben
war. Der Weg war kurz, weil der Fund schon stand: `zs_block()` nimmt jetzt
beide Nibbles statt nur `b & 15`, und `kachelbild_echt()` wie
`animationsbild()` malen das Ergebnis als **zwei Zeilen übereinander** — oben
der Tag, unten die Nacht.

Vorher war noch eine Frage zu klären, die man leicht übersieht: Welche Hälfte
ist eigentlich welche? Darauf antwortet `ZSDATCOPY` in `NIPPON.asm`. Beim
Zeichensatzwechsel ruft es `LIGHTCEXE` — dasselbe `LIGHT1` — und löscht
`LIGHTFLG`, dreht die alte Tabelle also erst auf Tag zurück, ehe die frisch
geladene einzieht. Auf der Diskette steht demnach immer die **Tagfarbe
unten**. Hätten wir es verwechselt, wäre tagsüber alles blau gewesen; so
herum stimmt es.

### Zwei Zeilen statt zwei Dateien

Festgehalten als [E-013](Dokumentation/Entscheidungen.md). Mit zwei Dateien
je Satz gäbe es einen Augenblick, in dem die eine geladen ist und die andere
nicht — ausgerechnet beim Umschalten um 22 Uhr. Mit einer Datei gibt es
diesen Zustand nicht.

Im Spiel hält `AnimierterZeichensatz` nun beide Lagen und bemalt sie bei
jedem Takt zugleich. Sie teilen sich einen Zustand: welches Einzelbild dran
ist, wie weit eine Kachel geschoben wurde. Das ist nicht bloß bequem,
sondern entspricht dem Original — dort bewegt `ZSANI` den Zeichensatz und
`LIGHT1` wechselt allein die Farbtabelle. Die Animation springt beim
Tagesanbruch also nicht.

### Was nachts leuchtet, behält seine Farbe

Die schönste Erkenntnis kam beim Gegenprüfen Kachel für Kachel. Hier hat
niemand pauschal abgedunkelt. Farbig bleiben genau die Dinge, die von sich
aus Licht geben: alle neun Feuerkacheln, Burg und Schloß mit ihren Fackeln,
Pferd und Zeittor, in der Stadt Lampe, Gold, Opferschale, Magisches Feld und
das Gesicht des Buddha.

Und die Böden der Stadt — Steinfliesen, Kachelboden, die drei Teppiche —
bleiben ebenfalls, denn sie liegen in Häusern. Drinnen ändert sich bei Nacht
nichts. Draußen wird alles blau: Gras, Bäume, Berge, auch der grüne Teil der
Stadtmauern.

Eine Kachel geht den umgekehrten Weg. Der **Schädel** im Gelände ist tagsüber
schwarz und wird nachts hellgrau: Er leuchtet erst im Dunkeln auf.

### Geprüft

Im Browser zeigt sich die Nacht sofort, und die Uhr schlägt durch: Stellt man
den Schalter wieder auf „nach der Uhr“, während es 23:00 ist, bleibt es Nacht
— die 22-bis-4-Regel aus `LIGHTCHK` greift. In der Stadt dasselbe Bild, mit
den hellen Böden und den leuchtenden Laternen. Die Animation läuft nachts
weiter; gemessen über die Zeichenfläche waren es 1364 veränderte Bildpunkte
in zweieinhalb Sekunden.

Die neuen Tests gehen an die Originaldiskette selbst: Für Gelände und Stadt
wird jedes der 256 Farbbytes gegen die beiden exportierten Tabellen gehalten,
und geprüft, daß die Streifen zwei Kachelzeilen hoch sind.

143 Tests.

## Teil 17 — Der Iconmodus, und die Leiste darüber fällt weg

**Auftrag TS:** „wir sollten die icons unten verwenden. leertaste wählt
iconmode aus, dann kann man mit a/d links/rechts scrollen, Enter/Space
aktiviert und Esc bricht ab. Die Iconleiste oben über der Scroll brauchen
wir nicht“.

Damit nimmt TS die eigene Entscheidung E-009 zurück, und zwar zu Recht: Die
Leiste war ein Notbehelf, solange die drei Kästen der Vorlage leer standen.
Seit Teil 13 stehen sie nicht mehr leer — und zwei Anzeigen derselben Sache
nebeneinander sind eine zu viel. Festgehalten als
[E-014](Dokumentation/Entscheidungen.md).

### Was der Quelltext zur Bedienung sagt

Vor dem Umbau nachgesehen, und es war ein Glücksfall: `ICONIN` in
`ICONS.asm` steht vollständig da. Die Schleife `ICONMAINA` liest den
Joystick, und was sie damit tut, deckt sich fast eins zu eins mit dem, was
TS beschrieben hat.

- links und rechts blättern über `NEXTICON` — und **beschleunigen beim
  Halten**: `ICONSPD` geht in Dreierschritten von 35 auf 20 herunter;
- **oben und unten brechen ab** (`CPX #2 / BCC ICONJMPX`), ohne auszulösen;
- der Feuerknopf führt aus (`ICONJMP`).

Darum brechen bei uns außer **Esc** auch **w** und **s** ab. Wer laufen
will, ist damit aus dem Modus heraus — das ist die Geste des Originals, nur
auf der Tastatur. Das Beschleunigen beim Halten fehlt noch; es steht als
einzige bekannte Lücke in der Bedienung vermerkt.

Noch ein Fund: Ein gesperrtes Symbol **läßt** das Original zu und meldet
erst beim Auslösen, daß nichts geht (`ICONDAT` Bit 7 → `NORMTEXT`). Bei uns
kommen gesperrte gar nicht erst ins Fenster. Das ist die freundlichere
Variante und bleibt so.

### Das Blinken, nachgerechnet

`ICONIRQ` in `INTERRUPTS.asm` färbt fünfzehn Zeichen ab `CRAM+858`
abwechselnd schwarz und `ICONGCOL` = 8, also orange. Zwei Zahlen daran waren
zu klären.

**Welche fünfzehn Zeichen?** 858 = 21 × 40 + 18, also Zeichenzeile 21,
Spalte 18, drei Zeilen zu fünf. Ein Blick in die Vorlage bestätigt es
genau: Der mittlere Kasten steht in den Spalten 18 bis 22, die Rahmenzeichen
außen, innen das leere Zeichen 36, wo das Symbol hingehört. Es blinkt also
der Rahmen des mittleren Kastens — und nur dieser.

**Wie schnell?** Der Zähler steht auf 30, und `ICONIRQ` hängt im
Rasterinterrupt `IRQB`, der einmal je Rahmen läuft. Bei 50 Hz sind das
**600 ms** je Halbphase. Im Browser nachgemessen: genau drei Meßpunkte à
200 ms je Phase, und die Rahmenecke wechselt zwischen Schwarz und
`139, 84, 41` — der C64-Farbe 8.

### Was neu dazukommt, und warum

Zwei Zutaten, die das Original nicht hat und die das Spiel nicht verändern.
Der **Name des Befehls** erscheint beim Blättern in der Rolle; ohne ihn
müßte man zwanzig Bildchen auswendig können, und die Zifferntasten, die das
bisher leisteten, fallen mit der Leiste weg. Und der **Mausklick** wandert
von der Leiste auf die Kästen: außen blättern, Mitte ausführen — dieselben
drei Möglichkeiten, die `ICONMAINA` dem Joystick gibt.

### Beim Prüfen gestolpert

Das Blinken schien zu stehen: zehn Messungen, immer derselbe Wert. Die
Ursache stand in der Browserkonsole — die Seite hatte zwischendurch neu
geladen (Vite), und damit war der Iconmodus aus. Nach einem sauberen
Durchgang kam die erwartete Rechteckkurve heraus.

Außerdem sah im vergrößerten Bildschirmfoto das Kasteninnere in der dunklen
Phase braun aus, als läge die Rolle darunter frei. Am Bildpunkt gemessen war
es durchweg schwarz — ein Artefakt der Bildkompression im hochskalierten
Foto, kein Fehler. Eine Erinnerung daran, daß man Farben nicht aus einem
JPEG abliest.

144 Tests.

## Teil 18 — Wechselzeichen und Füllzeichen

**Auftrag TS:** „Jede Stadt hatte evtl. ein ‚Wechselzeichen‘, welches durch
ein Element des Landzeichensatzes ersetzt wurde. Diese Info sollte sich
finden lassen, ebenfalls gab es ein Füllzeichen, welches ausserhalb des
sichtbaren Bereiches einer Stadt angezeigt wurde“.

Die Erinnerung stimmte in jedem Punkt, und beides stand direkt nebeneinander
in `LABEL.asm`:

```asm
CFILLCHR        EQU CDATRAM+$23
CLANDCHR        EQU CDATRAM+$24
```

Noch schöner: `Werkzeuge/stadttexte.py` **las die beiden Felder schon** —
`landkachel=cdat[0x24]`, `fuellkachel=cdat[0x23] & 0x3F`. Irgendwann beim
Kartieren der Stadtdatenstruktur sind sie mitgenommen worden, aber nie
ausgewertet. Es lag also alles bereit und wartete auf die Frage.

### Das Wechselzeichen

`ZSDATCOPY` in `NIPPON.asm` kopiert beim Betreten einer Stadt 32 Byte aus
dem Geländezeichensatz nach `TEXTRAM+2464`. Die Adresse verrät die Kachel:
Der Zeichensatz beginnt bei `TEXTRAM+512`, also ist das Zeichen 244 und
damit Kachel **61** — in der Kacheltabelle der Autoren seit jeher als
„Tisch (Wechselz.)" geführt. Das zweite Wort war der eigentliche Zweck.

Mitgenommen werden außerdem die vier Farben aus `ZS1FARBDT`, das
Kollisionsbyte aus `ZSKOLDAT` und ein `ZSCASTDAT`-Byte. Die letzten beiden
Adressen lösten nebenbei eine offene Frage: `TEXTRAM+429` und `+493` liegen
im zweiten geladenen Block, und rechnet man zurück, landet man genau bei
`ZSKOLDAT+61` und `ZSCASTDAT+61`. Damit ist der Aufbau dieses Blocks klar —
er trägt Animationsdaten, Kollisionsbytes und Cast-Bytes hintereinander.

**Dreiundzwanzig der vierzig Städte** haben ein Wechselzeichen, und die Wahl
paßt jedes Mal zur Gegend: Die »Oase der Ruhe« bekommt die Palme, beide
Städte im »Sumpfland« den Sumpf, die »Eisbucht« das Winterland, die
»Hexen Inseln« die Winterberge. Die übrigen siebzehn behalten den Tisch —
nur sie können also Tische stellen.

### Die Sperrbits brauchten keine Arbeit

Eine Frage stand im Weg: Das Original überträgt auch `ZSKOLDAT`, also die
Begehbarkeit. Müssen wir das nachbauen? Die Gegenprobe sagte nein. In jeder
der 23 Städte trägt die Kachel 61 dasselbe Sperrbit wie ihre Geländekachel
auf der Weltkarte — die Karteneditoren haben es beim Zeichnen mitgesetzt.

Beim Verdeckungsbit gibt es eine Ausnahme, und die ist zu klein, um Absicht
zu sein: In YUGURE verdecken die Winterberge nicht, und zwar uneinheitlich
(21 Felder ohne, 14 mit). Im Test steht sie namentlich als bekannte
Abweichung.

### Das Füllzeichen

`NXTPRPTRC` in `PROCS.asm` zeigt den Unterschied, auf den es ankommt: Läuft
der Zeilenzähler unter null, so rollt die **Weltkarte um** (`AND #127`) —
die Stadtkarte dagegen setzt `MAPOUTFLG`, und von da an zeichnet `MPEXE` das
Füllzeichen. Waagerecht dasselbe beim Überlauf über Spalte 64.

Acht Städte füllen mit der Kachel 61, also mit **ihrer eigenen Landschaft**,
und alle acht haben auch ein Wechselzeichen. Wer in SAWA-BYOKI an den
Westrand geht, sieht den Sumpf ohne Bruch weitergehen. Andere füllen mit
Wasser (Inseln), mit Bäumen (»Endloser Wald«), mit Feuer (»Lava Felder«).

Ein Nachtrag aus `SETFILCHR`: Zu Schiff wird das Füllzeichen zu Wasser, und
`LSHIPIN` holt beim Aussteigen den alten Wert zurück.

### Geprüft

Im Browser zeigt SAWA-BYOKI jetzt Sumpf statt Tische. Bildpunktweise gegen
den Geländestreifen gehalten: **alle 256 Punkte** der Kachel stimmen mit der
Sumpfkachel überein. Für das Füllzeichen MAHO-TORI, das mit Feuer füllt —
die linke obere Fensterecke liegt dort sicher außerhalb der Karte und trägt
256 von 256 Punkten der Feuerkachel, vorher war es »Leer«.

Ein weißes Rechteck in SAWA-BYOKI sah zunächst nach einem Fehler aus. Es war
Kachel 11, eine Shoij-Papierwand — weiß, wie sie sein soll.

Beim Testen stand ein gemerkter Startplatz (90/243) im `localStorage`, der
den `?stadt=`-Parameter überschrieb. Er stammte nicht aus dieser Sitzung,
also wurde er beiseitegelegt und nach dem Test wieder eingesetzt, statt ihn
zu löschen.

149 Tests.

---

## Teil 19 — wie ein Gespräch wirklich abläuft

TS: Nun zur Schriftrolle und den Texten darin, zur Zahleneingabe, und die
Gespräche sollen dort stattfinden statt in einem Popup. Auch die Aktionen der
Symbole sollen allmählich in den Blick kommen. **Zuerst aber die
Gesprächsführung analysieren — die Verhaltensweisen sollten alle in den NPC
Stadtdaten stehen.**

Das war die richtige Reihenfolge. Die Analyse hat vier Dinge zutage gefördert,
die den Nachbau verändern, und eine Korrektur an unserer eigenen Doku.

### Es gibt nur eine Menüroutine

Ich hatte erwartet, für jeden Befehl eine eigene Bedienung zu finden. Es gibt
aber genau **eine**: `NMENU` in `PROCS.asm`. Das Tonfallmenü benutzt sie, das
Fragenmenü, die Waffenauswahl, die Warenliste des Händlers — alle dieselbe
Routine, unterschieden nur durch ein Flagbyte.

Damit ist die Schriftrolle nicht ein Ort, an dem auch Menüs erscheinen, sondern
**das** Bedienelement des Spiels. Fünf Zeilen zu 21 Zeichen, und der gewählte
Eintrag wird nicht durch einen Balken markiert, sondern dadurch, dass seine 21
Farbbytes umgefärbt werden.

Zwei Bits von `NMENUFLG` tragen die ganze Unterscheidung: Bit 7 sagt, dass es
eine Kopfzeile gibt, Bit 6 sagt, dass sie **mitwählbar** ist. Genau ein Menü
im ganzen Spiel setzt Bit 6 — das Fragenmenü eines Gesprächs, wo die Kopfzeile
„TEXT NOCHMAL SEHEN" heißt. Dass der Rückgabewert dann negativ wird, ist der
Griff, an dem `ICON3` die Wiederholung aufhängt.

### Die Bedienung ist spiegelbildlich, und das mit Absicht

Im Iconmodus blättert man **links/rechts** und bricht mit **hoch/runter** ab.
Im Menü ist es genau andersherum: hoch/runter blättert, links/rechts bricht ab.

Das sah erst nach Inkonsequenz aus. Es ist aber die einzige Belegung, bei der
ein unbedachter Stoß in dieselbe Richtung nicht zwei Dinge zugleich tut. Für
die Tastatur heißt das: A/D blättern im Iconmodus, W/S im Menü — in beiden
Fällen bricht die jeweils andere Achse ab.

### Die Zahleneingabe hat immer eine Obergrenze

`NINPUT` stellt fünf Ziffern, hoch/runter ändert die Ziffer, links/rechts
wechselt die Stelle. Was ich nicht erwartet hatte: Bei **jedem** Tastendruck
wird gegen einen mitgegebenen Höchstwert geprüft. Man kann gar nicht erst
eingeben, was nicht geht — keine Fehlermeldung, die Ziffer bewegt sich
einfach nicht mehr.

Die Aufrufstellen sind eine kleine Liste dessen, wo das Spiel überhaupt Zahlen
will: Kaufmenge, Essensmenge, Stunden für Yukuri, Uhr stellen — und das
Cheatmenü des Originals, mit Stadtnummer 0–39 und Position 0–639/0–1023.

Das Original hatte also selbst ein Testmenü mit Positionseingabe, und wir haben
in Teil 15 eines nachgebaut, ohne davon zu wissen. Die Höchstwerte sind
nebenbei ein weiterer Beleg für die Kartengröße: 640 × 1024 halbe Felder.

### Der Buddha gehört nicht zum Sprechen

Der stärkste Fund. `ICON3` bricht ab, sobald die Gestalt daneben den Spritetyp
24 trägt — eine Statue spricht nicht auf „Sprechen" an. Stattdessen prüft das
**Räucherstäbchen** (`ICON6`) genau diesen Typ und springt dann mit
`JMP ICON3IN` mitten in die Gesprächsroutine hinein.

Das erklärt eine Zahl, die mir beim Auszählen aufgefallen war: Von den 18
Personen mit Ladentyp 14 („Rätsel") heißen **16 BUDDHA**. Wer die Rätsel
sucht und nur das Sprechsymbol probiert, findet sie nie. Das Handbuch deutet
es an („danach lässt sich mit einer Gottheit sprechen wie mit einem
Einwohner") — der Quelltext sagt, dass es wörtlich zu nehmen ist: ab `ICON3IN`
ist es dasselbe Gespräch.

### Die Daten tragen das Verhalten, wie TS vermutet hat

565 der 640 Personenplätze sind belegt. Ausgezählt:

- **187 Händler**, 199 beweglich, und **358 an eine einzige Kachelart
  gebunden**. Die häufigste Bindung ist Wasser — 160 Personen, das sind die
  Boote und Fischer. Holzboden, Steinfliesen und Teppich halten Personen in
  ihrem Haus.
- **Niemand ist von Anfang an verschlossen.** Bit 7 von `FIXPTLKDT` ist in
  keinem einzigen Datensatz gesetzt. Es ist keine Eigenschaft, sondern eine
  Narbe, die erst das Spiel schlägt.
- **Vier Personen nehmen keinen Tonfall an** — drei Spinnen in KOKUSO-DO und
  SHIRU in HI-DO. Jeder Versuch verschließt sie, ohne dass je ein Satz fiele.
- Die häufigste Tonfallmaske ist „normal + freundlich + Gold bietend", 251 Mal.

### Zwei Korrekturen an unserer eigenen Doku

**Erstens**, `FIXPSHOP` oben: Wir hatten „Rätselnummer" notiert. Das stimmt
nur bei Ladentyp 14. Bei einem Warenladen liest `SHOPDEAL` dieselbe Stelle als
**Anzahl der angebotenen Waren**. Dasselbe Nibble, zwei Bedeutungen, und
welche gilt, entscheidet das Nibble darunter.

**Zweitens**, die Fragenanzahl: Wir hatten „0 bis 3" aus `towns.xml`. Im
Original kommt **auch die Vier vor**, dreizehnmal. Wieder eine Auslassung der
Webaufbereitung, keine Strukturabweichung — aber beim Nachbau gilt das
Original.

Und eine Präzisierung, die mir erst beim Lesen von `ICON3EA` klar wurde: Für
die Fragenanzahl zählt nicht, **welchen** Tonfall man wählt, sondern **der
wievielte angenommene** er ist. Daraus folgt, warum nie mehr als drei Tonfälle
je Person gesetzt sind — ein vierter liefe über `FIXPAANZ3` hinaus in
`FIXPSHOP` hinein. Die Grenze ist keine Stilfrage, sie ist Speicherarithmetik.

### Festgehalten

`Dokumentation/Gespraeche.md` um den genauen Ablauf, die ausgezählten Daten
und die Texttabellen erweitert, `Dokumentation/Bedienung.md` um die
Schriftrolle als Menü und Eingabefeld. Noch kein Code — der kommt als
Nächstes, und jetzt mit einer Vorlage, die bis auf die Farbbytes feststeht.

---

## Teil 20 — das Gespräch zieht in die Schriftrolle

Nach der Analyse der Bau. Vier Stücke, in dieser Reihenfolge.

### Erst fehlten die Fragen

Beim Schreiben der Gesprächskette fiel auf, dass wir die Fragen und Antworten
nie aus den Disketten geholt hatten — nur die Haupttexte. `FIXPQSTL/H` und
`FIXPANSL/H` lagen brach.

Wie viele Zeichenketten je Person zu lesen sind, sagt die größte der drei
Fragenzahlen: mehr kann kein Tonfall freischalten. Bei Händlern ist es eine
Frage und zwei Antworten. Mit dieser Regel liest `stadttexte.py` sie jetzt
sauber heraus.

Und dabei wurde sichtbar, **wie das Gespräch eigentlich gedacht ist**. Taro
der Weise sagt: „NIPPON IST WIRKLICH EIN SCHÖNES LAND: BREITE FLÜSSE, HOHE
GEBIRGE UND TIEFE MEERE FINDET MAN!" Seine drei Fragen lauten `NIPPON`,
`MEERE`, `GEBIRGE`.

Die Fragen sind **Stichwörter aus dem Gesagten**. Man greift ein Wort auf und
bekommt einen Absatz zurück. Über alle Städte sind die Fragen im Mittel unter
zwölf Zeichen lang, die Antworten über vierzig. Das hatte ich aus dem Code
allein nicht sehen können — erst die Daten haben es gezeigt.

### Die Rolle als Bedienelement

`rolle.ts` bildet `NMENU` und `NINPUT` nach. Weil beide im Original warten,
bis gewählt ist, geben die Methoden hier Promises zurück; damit ließ sich die
Gesprächskette fast Zeile für Zeile so schreiben wie `ICON3`:

Gestalt melden, Name nennen, Tonfall wählen, prüfen, Haupttext, Fragenmenü
mit der wählbaren Kopfzeile, Antwort, zurück zum Fragenmenü. Das
Einblendungsfenster für Gespräche ist weg.

Ein Fehler beim ersten Durchlauf: Ohne Kopfzeile hatte meine Liste trotzdem
einen Platz 0, und der war leer. Im Original gibt es diesen Platz nur, wenn
Bit 7 gesetzt ist. Zwei Tests fielen darüber — die erste Menüzeile blieb leer
und die Liste rollte eine Zeile zu spät. Mit einem Versatzfeld behoben.

### Im Browser durchgespielt

Taro der Weise in Akuji, Feld 27/61, drei Fragen. Der ganze Weg:

- „IHR SPRECHT MIT / TARO DER WEISE"
- „WIE WIRD GESPROCHEN" mit den sieben Tonfällen, der gewählte dunkler
- Haupttext über vier Zeilen
- „TEXT NOCHMAL SEHEN / NIPPON / MEERE / GEBIRGE / NICHTS WÄHLEN"
- auf GEBIRGE: „DIE GEBIRGE SIND URALT UND WURDEN VON DEN GÖTTERN
  AUFGETÜRMT. JEDOCH HABEN SIE PÄSSE."
- die Kopfzeile wiederholt den Haupttext, `a` beendet mit „SAYONARA."

Die Zahleneingabe hat noch keinen Ort im Spiel — es gibt weder Laden noch
Essen. Damit sie nicht ungeprüft herumliegt, hängt sie am Testmenü als Punkt
7. Fünf Ziffern, `w`/`s` ändert, `a`/`d` wechselt die Stelle: „ZAHL: 00023",
bestätigt „EINGEGEBEN: 23". Sobald der erste Laden steht, zieht sie dorthin.

### Zwei Funde am Rande

**Der Autorenzettel hatte recht.** Die `NMENUFLG`-Bits, die ich aus
`NMPRNTSTR` und `NMSELON` erschlossen hatte, stehen Bit für Bit genauso auf
`Technische Doku/Icons, Menuflag.TIF`. Besonders Bit 6, „Kopfzeile anwählbar
(nur zusammen mit Bit 7)" — das ist im ganzen Spiel genau ein Menü.

**Der Cheatzugang des Originals.** Symbol 7 (Programm) hat drei Menüpunkte —
außer `CHEATCTR` steht auf 3, dann sind es neun. Der Zähler wächst nur bei
dieser Folge:

```
CHTDAT   DAT 11, 1, 17
         ; ESSEN,LAUFEN,SCHLAFEN,PROGRAMM
```

Essen, Gehen, Schlafen, dann Programm. Dahinter liegt ein Testmenü mit
Positionseingabe und Stadtwechsel — also genau das, was wir in Teil 15 auf
Taste C gebaut haben, ohne davon zu wissen. Die Höchstwerte dort, 639 und
1023, bestätigen nebenbei die Kartengröße ein weiteres Mal.

### Geprüft

162 Tests, davon 13 neue für die Rolle: Blättern und Anschlag, das Rollen der
Liste, die Kopfzeile mit und ohne Bit 6, die Zahl rechtsbündig ab Spalte 16,
der Höchstwert der Zahleneingabe, die fünf Stellen, das seitenweise Blättern
langer Texte. Dazu drei Datentests: dass jede Person mit Fragen auch
Antworten hat, dass die Fragen kurz und die Antworten lang sind, und dass
alle 187 Händler genau eine Ladenoption führen.

Die Doku hat `Bedienung.md` um die Rolle als Menü, um eine Tabelle aller
zwanzig Symbolwirkungen und um den Cheatzugang erweitert.

---

## Teil 21 — der Laden, und wo die Preise wirklich stehen

TS: erst der Laden. Und die Statuszeile mit Uhrzeit und Gold gab es im Spiel
nicht — sie kann ins Testmenü.

### Die Statuszeile war unsere Erfindung

Stimmt. Die Rolle hatte bei uns vier Zeilen Meldung und eine fünfte mit
Uhrzeit, Datum und Gold. Im Original steht dort nichts dergleichen: Die Zeit
holt Symbol 15, das Gold Symbol 5 — beides auf Verlangen. Die fünfte Zeile
gehört jetzt der Meldung, der Stand steht im Testmenü.

### Die Preise standen die ganze Zeit auf den Disketten

Das war der eigentliche Fund des Tages. Unsere Preise kamen bisher aus
`haendler.xml`, also aus der Webaufbereitung — eine Interpretation. Im Code
stand aber der Weg zum Original: `SHOPLOAD` lädt drei Blöcke ab
`600 + Ladentyp * 3` von der Stadtdiskette, und `SHOPPRICE` liegt bei $250.

Nachgesehen bei Ladentyp 0: 200, 350, 400, 650, 700, 2000, 3200, 3400, 3450,
4000, 4500, 5000, 5500, 6000, 7000, 8000. Zahl für Zahl unsere Tabelle. Die
Blöcke 600 bis 647 liegen hinter den zwanzig Städten — man muß nur wissen,
wo man nachschaut.

Die **Warennamen** stehen dort allerdings nicht. Ich habe alle vier
Spieldisketten mit allen 256 XOR-Schlüsseln in beiden Kodierungen
durchsucht — „KATANA" findet sich nur als Stichwortfrage in einem
Stadttext, nie als Warenname. `EQUIPTEXT` liegt offenbar gepackt im
Hauptprogramm.

Gefunden habe ich die Namen dann in `Editor1a/trade.seq_d`, der Arbeitsdatei
der Autoren: 833 Felder, erst 16 Läden zu je vier Texten, dann 16 × 16 Waren
zu Name, Preis und einer Null. Und weil ihre Überschriften, Texte **und
Preise** Zeichen für Zeichen in den Diskettenblöcken wiederkehren, ist sie
nachweislich die Datei, aus der die Blöcke erzeugt wurden.

Darum prüft `export.py` jetzt bei jedem Lauf beide Quellen gegeneinander und
bricht ab, wenn auch nur ein Preis abweicht. Bei allen 77 Waren und allen 16
Überschriften stimmt es (E-016).

### Kein Händler führt die ganze Liste

Das hatten wir übersehen. `SHOPDEAL` liest zwei Werte: `FIXPSHOP` oben sagt,
**wie viele** Waren der Händler führt, `FIXPAANZ3` oben, **ab welcher
Stelle**. Ein Waffenhändler verkauft also nicht alle sechzehn Klingen.

In Akuji: SLAI-ER-SAN führt die Waren 0 bis 4, HIKKI-HAKKI 0 bis 9,
BUKI-SAN 4 bis 7, ANIWOJI 7 bis 12. Über alle 187 Händler reicht der Versatz
bis 14.

Das ändert den Charakter des Spiels mehr, als es klingt: Die guten Waffen
gibt es nicht überall. Wer das Jin-Shuriken für 8000 will, muß erst den
Händler finden, der es überhaupt im Regal hat.

### Gebaut und durchgespielt

`laden.ts` bildet `SHOPEXE`, `SHOPDEAL` und `SHOPDEAL1` nach, der Charakter
bekam das Besitzfeld `WAREN` mit seinen 77 Plätzen. Bei SLAI-ER-SAN in Akuji:

- „WAFFEN", darunter TANTO 200, KAMA 350, SHURIKEN 400, BO-STAB 650 — die
  Preise rechtsbündig, wie `NMPRNTSTR` sie ab Spalte 16 setzt, und nur die
  fünf Waren seines Sortiments
- Tanto gekauft: „IHR HABT GEKAUFT: 1 TANTO"
- nochmal versucht: „DAS BESITZT IHR BEREITS." — die `SHOP0`-Regel, von
  Waffen und Rüstungen gibt es nur je ein Stück
- dann die Kama für 350: „OHNE GELD KANN ICH EUCH NICHT HELFEN." Das ist
  nicht unser Text, sondern der dieses Händlers aus seinem Diskettenblock
- im Testmenü nachgesehen: **100 Gold**, von 300 minus 200

Ein Kauf von mehreren Stück geht über die Zahleneingabe der Rolle, die damit
ihren richtigen Ort hat und nicht mehr nur am Testmenü hängt. Das Höchstmaß
ist, was das Gold hergibt — mehr läßt `NINPUT` gar nicht erst eingeben.

Zwei Typen sind keine Läden: 7 ist unbenutzt, 14 ist das Rätsel. Beide tragen
in `trade.seq_d` nur ein „X" und haben keine Waren. Ein Test hält das fest,
damit es nicht später als Fehler gelesen wird.

### Geprüft

174 Tests, davon 12 neue für den Laden: die 16 Typen mit zusammen 77 Waren
und lückenloser Nummernfolge (das ist `EQUIPLIST`), die Warenzahlen je Typ
gegen Handel.md, die Preise gegen das Original, daß jeder der 187 Händler
einen gültigen Ausschnitt führt, der Goldabzug, der Teilkauf bei knappem
Geld, die Einzelstückregel und die Grenze bei 255.

### Was noch fehlt

Der Besitz liegt jetzt in `WAREN`, aber **wirken** tut er noch nicht: Eine
gekaufte Waffe muß über Symbol 4 angelegt werden, und das ist noch nicht
gebaut. Ebensowenig wirken die Dienstleistungen — Heiler, Sensei, Badehaus
und Taverne nehmen Gold und tragen den Besitz ein, aber die Werte des
Charakters rühren sie nicht an. Auch die Tragfähigkeit (`SLAVE`) prüft der
Laden noch nicht.

---

## Teil 22 — das Händlerbild, und eine Farbe, die sich selbst beweist

TS: Jeder Händler hatte beim Ansprechen ein Bild, das statt der Karte
geladen wurde. Unter `Referenzen/Händler` liegen diese Bilder — prüfe, ob
Du sie im Original herholen kannst. Damit funktionieren dann auch die
Händler.

### Es ist gar kein Bild

`SHOPPICON` in ICONS.asm malt nichts. Es **tauscht Zeichen**: Die 512 Byte
am Anfang des Händlerblocks gehen nach `ZSRAM2+$0600`, also auf die Zeichen
192 bis 255 des Statuszeichensatzes. 64 Zeichen zu 8 × 8 Punkten.

Wo die stehen, steht längst fest. Die Bildschirmvorlage `VRAM3` trägt in den
Zeilen 0 bis 12 ein ganzes Ladeninneres — Dach, Säulen, ein Bogen mit
Troddeln — und mittendrin, Zeile 4 bis 11, Spalte 16 bis 23, ein 8 × 8
großes Feld mit genau den Zeichen 192 bis 255, zeilenweise aufsteigend.

Das Händlerbild ist also 64 × 64 Punkte, und der Laden wechselt es, indem er
nur den Zeichensatz austauscht. Eine sehr sparsame Lösung: sechzehn Bilder
zum Preis von einem Bildschirm.

Der erste Versuch, die 64 Zeichen aus Block 600 als Punkte zu malen, zeigte
sofort einen Mann mit Bogen und Schwert. Daneben `waffen.png` gelegt:
dieselbe Figur.

### Die eine Farbe, die fehlte

Die Farbe nimmt `SHOPPIC2` je **Zeichen** aus `ZS2FARBDT` ($0700). Die
oberen 64 Einträge kommen aus dem Händlerblock — die hatte ich. Die unteren
192, also Dach, Säulen und Bogen, stehen nirgends:

$0700 liegt unterhalb der Ladeadresse des Hauptprogramms. Keine der sechs
Dateien auf der Hauptdiskette lädt dorthin. Und im ganzen Quelltext kommt
`ZS2FARBDT` an genau zwei Stellen vor, beide in `SHOPPICON` selbst.

Bleiben die Screenshots. Die sind von den Autoren, also Abbild des
laufenden Spiels — aber ein Screenshot ist eine wacklige Quelle, solange man
nicht weiß, ob man ihn richtig liest.

### Also soll er sich selbst beweisen

Das Verfahren prüft sich an dem, was ich schon habe:

Erst das Raster über das **Bitmuster** ausrichten — die 64 Zeichen aus dem
Diskettenblock gegen die Punkte des Screenshots, alle Versätze
durchprobiert. Drei Bilder treffen zu **100 %**: waffen, ruestungen,
nahrung. Die anderen elf liegen bei 82 bis 94 % und sind offenbar
nachträglich skaliert worden; sie fliegen raus.

Dann aus jedem der drei die Palette gewinnen: Welche RGB-Farbe hat jedes
Bildzeichen, und welche Nummer steht dafür in `SHOPICCOL` auf der Diskette?
Ist diese Zuordnung eindeutig, stimmt das Verfahren. Sie ist es — **null
Widersprüche** in allen drei Bildern.

Und erst damit die Kulisse lesen. 61 Zeichen, und die drei Bilder sind sich
über jedes einzelne einig: Dach grün (5), Säulen und Bogen hellgrau (15),
die Troddeln hellblau (14).

Das steht jetzt als E-017 fest, und `export.py` läuft die Prüfung bei jedem
Lauf mit. Weicht ein Bild ab oder paßt die Tabelle nicht mehr, bricht der
Export ab.

### Im Spiel

`ladeninneres.png` ist 320 × 104 — und das Kartenfenster ist 320 × 104. Es
paßt auf den Punkt, ohne eine einzige Anpassung. Dazu sechzehn Bilder zu
64 × 64, die bei Zeile 4, Spalte 16 daraufgesetzt werden.

Beim Waffenhändler in Akuji: Die Karte verschwindet, der Mann mit Bogen und
Katana steht unter dem Bogen zwischen den Säulen, und darunter in der Rolle
die Warenliste mit den Preisen. Daneben das Autorenfoto gehalten — dasselbe
Bild.

Nur die Überschriftzeile fehlt, und zwar mit Absicht: Sie steht bei uns als
Kopfzeile des Warenmenüs in der Rolle, wo sie neben den Preisen steht. Ihre
Farbe wäre auch gar nicht zu belegen, weil alle vierzehn Screenshots nach
dreizehn Zeilen abgeschnitten sind (D11).

### Was die Bilder noch verraten

Auch die beiden Nicht-Läden haben eins. Typ 7, der unbenutzte, zeigt eine
Reihe Symbole. Und Typ 14, das Rätsel, zeigt einen **Buddha** — dieselbe
Gestalt, unter deren Namen 16 der 18 Rätselsteller auftreten. Das paßt
zusammen und bestätigt nebenbei, daß Typ 14 nie ein Laden war.

### Geprüft

178 Tests, davon vier neue: das Ladeninnere mißt 320 × 104, alle sechzehn
Bilder messen 64 × 64, keines ist leer, keine zwei sind gleich, und jeder
Händler verweist auf einen Ladentyp, für den es ein Bild gibt.

---

## Teil 23 — ein Screenshot beantwortet die Frage vom Vormittag

TS: Du siehst einen typischen Händler in `Referenzen/Bilder/nipendurance1.PNG`.
Und bau im Cheatmenü ein, daß man das Gold eingeben kann.

### Das Bild schließt D11

Keine zwei Stunden alt war die offene Frage, welche Farbe die
Überschriftzeile im Laden hat — alle vierzehn Händlerbilder sind nach
dreizehn Zeilen abgeschnitten. Dieser Screenshot zeigt den ganzen
Bildschirm beim Sensei, Überschriftzeile inbegriffen.

Erst hatte ich mich verlesen: Ich maß Hellgrau in der Zeile und hielt den
Balken für grau. Vergrößert stellte sich heraus, daß das die **Säulenfüße**
waren. Der Balken selbst ist braun — und zwar Punkt für Punkt dieselbe
Farbe wie die Schriftrolle darunter, (185, 140, 86) hier wie dort. Also
Farbe 9, das Holzbraun.

Die zweite Hälfte der Antwort stand im Zeichensatz: Die Buchstaben 0 bis 31
sind in ZSRAM2 **invertiert** gezeichnet, voller Block mit ausgespartem
Buchstaben. Darum dunkle Schrift auf hellem Grund, ohne daß das Spiel zwei
Farben je Position bräuchte. Zeichen 32 ist der volle Block, mit dem
`SHOPPIC1` die Zeile zuerst füllt.

Die Zeile liegt bei y = 104, also genau in dem Streifen zwischen
Kartenfenster und Rolle, den wir nach E-014 leer gelassen hatten. Er war
nie leer — dort stand der Name des Ladens.

### Und noch ein Fund im selben Bild

In der Rolle steht beim Sensei nicht „DER SENSEI" als Kopfzeile, sondern
**„656 GOLDSTÜCKE"**. Nachgesehen: `DEALHEAD` wandelt `GOLD` in fünf Ziffern
und schreibt sie über die ersten fünf Zeichen von

```
GOLDTXT  DAT '      GOLDST]CK' 197
```

Der Spieler hat den Betrag also beim Aussuchen immer vor Augen, und nach
jedem Kauf steht die neue Zahl da. Bei uns stand dort bisher der Name des
Ladens — der ist jetzt dahin umgezogen, wo er hingehört, auf den Balken
über der Rolle.

Beides zusammen macht den Laden erst stimmig: oben das Bild, darunter der
Name auf dem Balken, darunter der Goldstand und die Waren.

### Gold im Testmenü

Punkt 7 setzt jetzt das Gold, bis 65535 — im Original ist `GOLD` zwei Byte,
also ist das die echte Grenze, keine ausgedachte. Die Zahleneingabe der
Rolle ist auf Punkt 8 gerückt.

Beim Waffenhändler in Akuji mit 12345 Gold ausprobiert: Der Kopf zeigt
„12345 GOLDSTÜCKE", nach dem Tanto für 200 steht da „12145 GOLDSTÜCKE".

### Geprüft

180 Tests, davon zwei neue: jeder Laden hat seine Überschriftzeile mit
320 × 8 Punkten, und `goldkopf` liefert fünf Stellen rechtsbündig, auch bei
0 und 65535, und sprengt die 21 Zeichen der Rolle nicht.

Nebenbei umgezogen: `goldkopf` saß erst in `main.ts`, aber dessen Import
startet das ganze Spiel — im Test fiel prompt `document is not defined` an.
Die Funktion gehört ohnehin zu `laden.ts`.

## Teil 24 — Die übrigen Bildschirmfotos (Sitzung 20)

> „werte die restlichen Screenshots aus"

In `Referenzen/Bilder/` lagen neun unausgewertete Fotos des laufenden
Spiels, davon drei von einem Fernseher abfotografierte der englischen
Fassung. Zusammen zeigen sie den Bildschirm in Lagen, die wir bisher nur
aus dem Assembler kannten: im Kampf, nach dem Kampf, beim Rüstungshändler,
beim Nahrungshändler, im Schlüsselwortmenü, beim Einschlafen, beim
Diskettenwechsel, beim Betreten der Welt. Jedes Foto wurde gegen den
Quelltext gehalten — nicht umgekehrt: das Foto sagt, wo man nachsehen muß,
der Quelltext sagt, was gilt.

### Was die Fotos bestätigt haben

Vieles, was wir aus dem Quelltext gebaut hatten, steht genau so auf den
Fotos. Das Schlüsselwortmenü in `nipkeyword.PNG` zeigt „TEXT NOCHMAL
SEHEN", darunter die Fragen, darunter „NICHTS WÄHLEN", und den gewählten
Eintrag als durchgehenden dunkleren Balken über die ganze Fensterbreite —
Zeile für Zeile das, was `AHEADTXT`, `NMENUTXT` und `NMSELON` vorgeben und
was bei uns schon so läuft. `niparmor.PNG` bestätigt den Laden mitsamt
Goldkopf und Balkenzeile aus Teil 23.

### Die fünf Balken am linken Rand

Auf **jedem** Foto stehen links unten vier bis fünf senkrechte Balken, und
darunter in winziger Schrift „STR BEW GES TRE", senkrecht gelesen. Das
hatten wir gebaut, aber falsch: als gemalte Rechtecke.

`SETBALKEN` in NIPPON.asm zeigt, daß auch sie **Zeichengrafik** sind, wie
alles andere im Statusfeld. `BALKENCHR` ist 99; Zeichen 99 ist leer, 100
bis 107 sind ein bis acht Punkte hoch gefüllt. Ein Balken ist ein Zeichen
breit und sieben hoch — bei einem Höchstwert von 48 bleibt das oberste
Zeichen also immer frei. Das unterste bekommt Farbe 2, rot, alle darüber
Farbe 5, grün: wer auf den roten Sockel fällt, ist in Gefahr.

Die Spalten stehen in `SETBALKDT DAT 0,1,2,3,5` — Spalte 4 bleibt leer,
und der fünfte Balken, die Magie, erscheint erst, wenn `MSENSEI` gesetzt
ist. Für ihn hat der Zeichensatz keine Beschriftung; die vier anderen
tragen sie als eigene Zeichen 120 bis 126 in den Vorlagenzeilen 21 bis 23.

Nachgebaut und danebengehalten: Der Spielstart zeigt bei uns jetzt dieselbe
Figur wie `nipland.PNG` — erster Balken voll, zweiter kurz, dritter voll
mit einem grünen Strich darüber, vierter mittel.

### „W: 25%" — die Waffenkenntnis

Unten rechts unter der Ausrüstungsfigur steht auf allen Fotos ein grünes
„W:" mit einer Prozentzahl. `PRSKILL` schreibt vier Zeichen ab `VRAM3+955`,
also Zeile 23 ab Spalte 35, und `PRSKILLDT` hat genau vier Einträge: „: 25",
„: 50", „: 75", „:100". Es sind die vier Stufen von `MOMSKILL`, der
Kenntnis mit der **angelegten** Waffe; `WSKILLS` wächst beim Sensei bis 3.

Das „W" in Spalte 34 und das „%" in Spalte 39 stehen fest in der Vorlage.
Wir hatten die Zahl eine Spalte zu weit links gesetzt und das Prozentzeichen
selbst mitgeschrieben — es erschien also doppelt. Jetzt steht die Zahl
rechtsbündig in den drei freien Spalten, in Farbe 13, wie `PRSKILL` es tut.

### Symbol 15: die Zeit

`…-engl2.png` zeigt etwas, das in keinem anderen Foto vorkommt: einen
Kalender in der Schriftrolle. „THE HOUR 16 / THE MONTH OF THE RAT / HAS
SEEN 8 DAYS, / IN THE YEAR OF 1681", und darunter drei Symbole, von denen
das mittlere eine Sanduhr ist.

Das ist Symbol 15. `ICON15` setzt den Text aus vier Stücken von `ICN15ATXT`
und einem Monatsnamen aus `ICN15BTXT` zusammen. Die zwölf Monate sind die
Tierkreiszeichen, und zwar im **Plural** und von Hand eingerückt: „ RATTEN",
„ OCHSEN", „  TIGER" … Unsere Daten führten sie im Singular, aus der
Autorentabelle; jetzt stehen sie so da, wie sie im Programm stehen.

Damit ist auch die Frage aus Teil 23 beantwortet, warum Uhrzeit und Datum
nirgends auf dem Bildschirm stehen: Sie standen nie dort. Man fragt sie ab.

Und man braucht dafür eine Uhr. `UHR` ist kein Flag, sondern `WAREN+46` —
ein Platz im Besitz, und die Uhr steht für 100 Gold im Laden. Ebenso sind
`INCENSE` (Weihrauch, Platz 45) und `KEY` (Schlüssel, Platz 44) nur
Warenplätze, an denen die Symbole 6 und 20 hängen. Diese drei Verbindungen
sind jetzt gezogen: Wer eine Uhr kauft, bekommt Symbol 15 freigeschaltet.
Im Browser durchgespielt — in Chuibukai beim Händler, dessen Text lautet
„ICH FÜHRE UHREN UND HUNDE", was zugleich den rekonstruierten
Sortimentsausschnitt bestätigt.

### „PLATZ FÜR 16 RATIONEN"

`nipnumbers.PNG` zeigt beim Nahrungshändler zwei Zeilen: „PLATZ FÜR 16
RATIONEN" und darunter „WIEVIEL : 00006" — fünf Ziffern mit führenden
Nullen. Unsere Zahleneingabe hatte keine Kopfzeile; jetzt hat sie eine.

Der Blick in `SHOP2` brachte dann mehr, als das Foto versprochen hatte:

- **Nur zwei der sechzehn Läden fragen überhaupt nach einer Menge**, der
  Nahrungshändler und der Laden. In allen anderen setzt `SHOPEXE` vor dem
  Sprung `KAUFANZ` auf 1. Wir hatten bei jedem Laden gefragt.
- Im Laden gilt das zudem nur für die ersten drei Waren (`SHOP4DAT`):
  Säcke, Schlüssel, Weihrauch. Uhren, Wachhunde und Tor-Symbole gehen
  einzeln über den Tisch.
- Der Höchstwert beim Nahrungshändler ist nicht das Gold, sondern der
  **Platz**: ohne Sack 20 Rationen, mit Sack 50, abzüglich des Vorrats.
  Damit ist ein Stück der Tragfähigkeit belegt, die bisher offen war.
- Dabei zählt `SHOP2B` nur fünf der sechs Nahrungsarten — die Honigwaben
  auf Platz 29 bleiben außen vor, obwohl `ICON12` sie beim Essen anbietet.
  Das ist im Original so und bleibt so.

Im Browser nachgespielt: erst „PLATZ FÜR 20 RATIONEN", nach dem Kauf von
vier Portionen Reis „PLATZ FÜR 16 RATIONEN" — dieselbe Zahl wie auf dem
Foto, aus derselben Rechnung.

### Eine Kleinigkeit zu `BYTEASC`

Für die Zeitanzeige mußte geklärt werden, warum dort „16" steht und nicht
„00016" — `ICON15` ruft `BYTEASC` mit gelöschtem Carry auf, und bei
gelöschtem Carry bleiben die führenden Nullen in der Zeichenkette stehen.
Die Auflösung steht ein paar Zeilen weiter: Der Zeiger, mit dem `PRSTRING`
schließlich gerufen wird, rückt über sie hinweg. Der Unterschied zwischen
gesetztem und gelöschtem Carry ist allein, ob `NPSPALTE` mitrückt — und
damit, ob die Zahl rechtsbündig in fünf Stellen steht oder linksbündig.
Beim Goldkopf (`BYTEHEAD`, gesetztes Carry) steht sie rechtsbündig, bei
der Zeit linksbündig. Beides stimmt jetzt.

### Was aus den Fotos noch offen blieb

`nipattackwhleenter.PNG` zeigt die Aufforderung, die Stadtdiskette zu
wechseln — für uns gegenstandslos. `nipcombat.PNG`, `nipshoot.PNG` und
`nipaftercombat.PNG` zeigen das Kampfsystem mit seinen Texten („IHR KÄMPFT
MIT EINEM RIESEN", „IHR ERHALTET 53 GOLDSTÜCKE UND 10 ERFAHRUNGSPUNKTE");
das sind `ICON1TXT` und `ICON2TXT` und gehören zum Kampf, der noch ruht.
`…-engl3.png` zeigt ein Fragenmenü mit dem Kopf „YOUR INTEREST ?" statt
„TEXT NOCHMAL SEHEN" — die englische Fassung hat dort einen anderen Text
als `AHEADTXT`. Das ist ein Befund über die englische Fassung, kein Grund,
die deutsche zu ändern.

### Geprüft

196 Tests, davon sechzehn neue: die Balkenzeichen für neun Füllstände, die
Spalten, die Farben, die Beschriftung in der Vorlage, die Lage von „W" und
„%", die fünf Zeilen der Zeitanzeige in jedem Monat, die Kopplung von
Besitz und Symbol, und die Mengenregeln aller sechzehn Läden.

---

## Teil 25 — Die englischen Fotos fallen weg

Noch während ich den Bericht zu Teil 24 schrieb, kam vom Autor die
Richtigstellung: Die drei von einem Fernseher abfotografierten Bildschirme
mit englischem Text stammen aus einer **Demoversion**, nicht aus dem
ausgelieferten Spiel. Er hat sie aus `Referenzen/Bilder/` gelöscht und mich
gebeten, sie zu ignorieren.

Das ist mehr als eine Aufräumarbeit, denn ich hatte sie in Teil 24 als
Quelle behandelt — als „das ausgelieferte Programm im Betrieb", wie ich es
selbst nannte. Genau das waren sie nicht. Damit mußte ich durchgehen, was
sich auf sie stützte, und bei jedem Punkt unterscheiden, ob er am Quelltext
hängt oder nur am Foto.

### Was bleibt

**Symbol 15 und der Kalender in der Rolle.** Das Foto war der Anstoß, aber
der Befund steht in `ICON15`, `ICN15ATXT` und `ICN15BTXT`. Daß die Zeit
nicht ständig auf dem Bildschirm steht, folgt ohnehin aus dem Programm
selbst: `ICON15` schreibt durch `PRSTRING` in das Textfenster der Rolle,
und im Statusfeld ist für eine Uhrzeit keine Stelle vorgesehen. Die
Begründung in `zeit.ts` und in `Bedienung.md` zeigt jetzt dorthin statt
auf das Foto.

**Die Waffe wird neben der Figur mitgezeichnet.** Ich hatte das „gezückte
Schwert" vom englischen Foto abgelesen; belegt ist es durch `SETWPNSHP`
und `SETARMSHP`, und so steht es jetzt auch da.

**Die Monatsnamen (E-018).** Die Entscheidung stützt sich auf `ICN15BTXT`;
die Zeile, die das englische Foto als Bestätigung anführte, ist gestrichen.
An der Entscheidung ändert sich nichts.

### Was wegfällt

**Die „sieben Balken".** Das war der ärgerlichste Punkt. Schon in einer
früheren Sitzung hatte ich aus dem unscharfen Foto gelesen, es seien sieben
Statusbalken statt vier, und daraus die Vermutung abgeleitet, die Zahl sei
nicht fest. Teil 24 hatte das am Quelltext längst widerlegt — `SETBALKDT
DAT 0,1,2,3,5` erlaubt genau fünf —, aber die Vermutung stand noch im
Bildschirmaufbau-Abschnitt. Sie ist jetzt durch den Verweis auf den
Quelltext ersetzt. Ebenso die Bemerkung, auf dem Foto seien weitere
Beschriftungen wie `WIT` zu erkennen: Die Vorlage setzt für den fünften
Balken keine.

**Die abweichenden Texte.** „YOUR INTEREST ?" statt `AHEADTXT` und `A: 100`
statt `W: 100%` sind Eigenheiten der Demoversion und für das Projekt
bedeutungslos. Sie waren an drei Stellen vermerkt und sind überall heraus.

**Die englischen Ladenschilder.** „HERBALIST", „WEAPON", „SAGE" standen als
Beispiele für die in die Stadtkarte gezeichneten Schriftzüge. Daß es solche
Schilder gibt, zeigen auch die deutschen Fotos („SCHULE DES KAMPFES"); die
englischen Namen sind ersetzt.

### Eine offene Frage weniger

E8 aus `Offene-Fragen.md` fragte seit Sitzung 1, ob es eine englische Fassung
oder Übersetzungen gibt — die Webseite erwähnt eine Demoversion und englische
Bildschirmfotos, und Activision hatte von der Mehrsprachigkeit abgeraten. Die
Antwort ist jetzt da und lautet: keine englische Fassung des fertigen Spiels.
Die Fotos gehörten zur Demo. E8 ist damit beantwortet.

### Was ich daraus mitnehme

Fotos sagen, **wo** man nachsehen muß, und nichts darüber hinaus. Bei den
zehn deutschen Fotos ist mir das in Teil 24 gelungen — jeder Fund wurde am
Assembler geprüft. Bei den englischen habe ich zweimal direkt vom Bild
abgelesen und das Ergebnis stehen lassen, weil es keinen Quelltext gab, an
dem es hätte scheitern können. Eben deshalb hätte es gar nicht erst in die
Dokumentation gehört. E-002 gilt auch für das, was sich nicht widerlegen
läßt.

---

## Teil 26 — Die Händler: Waffe und Rüstung

Der Auftrag: die Händler durchgehen, beim Waffenhändler anfangen, den
Rüstungshändler gleich mit. Wenn eine Waffe gekauft ist, soll sie an der
Figur erscheinen, und die Kampfkraft soll sich ändern.

### Zwei Schritte, nicht einer

Die erste Überraschung stand gleich in `SHOP0`: Der Kauf legt **nichts an**.
Er setzt `WAREN[x]` auf eins und `DAMAGECTR[x]` auf null, und damit ist er
fertig. `MOMWEAPON` rührt er nicht an. Wer beim Waffenhändler eine Klinge
kauft und davonzieht, kämpft weiter mit bloßer Hand — er trägt die Klinge
bloß mit sich herum.

Angelegt wird erst mit Symbol 4, und erst dann zeichnet `SETWPNSHP` die
Waffe an die Figur und `PRSKILL` die Kenntnis darunter. Der Auftrag „wenn
eine Waffe gekauft wurde, dann muss das Sprite gezeichnet werden" war also
in zwei Teile zu zerlegen, und beide mußten gebaut werden: der Kauf und das
Anlegen.

Das Ablegen ist dabei ein Wegwerfen. `ICON4C` setzt `WAREN,X` auf null,
bevor es `MOMWEAPON` auf 19 stellt — das Stück ist aus dem Spiel, nicht im
Gepäck. Darum fragt das Original vorher nach.

### Wie viel man tragen darf

`SHOP0` prüft vor jedem Kauf die Summe dessen, was man von dieser Art schon
mit sich führt, und hält sie gegen `SLAVE`. Drei Zweige, und der dritte
fällt durch: Gleichstand ist erlaubt. Ohne Sklaven trägt man darum genau
eine Waffe und eine Rüstung.

Der Händler sagt es auch: „SOVIEL KÖNNT IHR **ALLEIN** NICHT TRAGEN". Das
„allein" ist kein Füllwort, sondern der Hinweis auf den Sklavenhändler.
Damit hängt eine ganze Wirtschaftsschleife zusammen, die schon notiert war:
Sklaven kosten monatlich Lohn, und wer nicht zahlt, verliert einen — mitsamt
der Waffe und der Rüstung, die er gerade trägt.

### Wo die Figur steht — eine Sackgasse, die keine war

Für das Waffensprite brauchte ich die Lage der Figur. `SETWPNSHP` setzt
Gestalt, Farbe und Position auf Sprite 1 und 2 eines Blocks namens `V2`, und
`V2` ist eine nackte `EQU`-Zeile auf $0423. Kein Schreibzugriff im
Quelltext, keine Datei, die dorthin lädt. Genau diese Sackgasse hatte Frage
D10 schon vermerkt: Die Werte „liegen im RAM bei $0423 und werden von keiner
Diskettendatei dorthin geladen."

Ich habe erst versucht, mich daran vorbeizumessen — Sprites gegen
Bildschirmfotos geschoben, Deckungen gezählt, Kriterien erfunden, bei denen
„die Waffe soll die Figur möglichst überlappen" herauskam. Das Ergebnis
streute um zwanzig Punkte und war offensichtlich Unsinn.

Dann habe ich die Frage anders gestellt: Nicht „wer schreibt nach $0423",
sondern „was passiert überhaupt beim Programmstart". Und da stand es, in
`INIT`, fünf Zeilen lang: sechs Seiten von **$C200 nach $0200**. Der ganze
Block — Zeichensatzfarben, Symbolfarben, Gegnerplätze, Startcharakter und
eben die drei VIC-Schattensätze — steht als Teil der Programmdatei auf der
Diskette. Jedes Sprite mit X, Y, Farbe und Gestalt.

Daraus fiel gleich die Antwort auf D10 mit ab, die seit zwei Sitzungen auf
ein unskaliertes Foto wartete: Der Versatz des Gewandteils ist **12**, nicht
die geschätzten 11.

### Und eine Falle, in die ich prompt getreten bin

Mit den Rohwerten rechnete ich die übliche Umrechnung: Spritekoordinate
minus 24 waagerecht, minus 50 senkrecht. Die Figur landete auf Punkt 122 —
vier tiefer als bisher. Ich hielt das zunächst für eine Korrektur und schrieb
sie als Entscheidung auf: die Fotomessung habe danebengelegen.

Der Browser zeigte dann eine Figur, deren Haare neben dem Kopf schwebten.
Zwei Gegenproben gegen die Zeichengrafik der Vorlage, die ja unabhängig
feststeht, machten es eindeutig: Bei 122 läge das Haar nicht über dem
Gesicht, sondern darin, und die Beine ragten in die Füße. Bei 118 stimmt
beides auf den Punkt.

Die Ursache fand sich im Rasterinterrupt: `IRQB` setzt $D011 auf
%00010111 — RSEL 0 und **YSCROLL 7**. Das Spiel zeigt 24 Zeichenzeilen und
schiebt den Inhalt vier Rasterzeilen tiefer als im Normalfall, während die
Spritekoordinate unbeirrt weiterzählt. Der Abstand ist 54, nicht 50.

Die Gegenprobe dazu liefert ein Nebenschauplatz: Die Symbolkästen aus `V3`
stehen auf Y = 227, und 227 − 54 = 173 — genau der Wert, den eine frühere
Sitzung am Foto gemessen hatte. Die Fotomessungen waren also richtig; mein
Umrechnungsfaktor war falsch. E-019 habe ich entsprechend richtiggestellt.

### Die Waffen selbst

`weapons` auf der Editordiskette hält sechzehn Sprites, und sie sind
byte-identisch mit dem Block ab $8640 in der Programmdatei — gleich hinter
den 25 Rüstungssprites ab $8000. Beides geprüft.

Sie sind **Multicolor**, während die Rüstung hires ist: `IRQB` setzt $D01C
auf %00000110, und das sind genau die beiden Sprites, auf denen die Waffe
liegt. Die beiden gemeinsamen Farben stehen im selben Interrupt fest, 9 und
12. Braun ist damit jeder Griff und jeder Schaft, und die dritte Farbe kommt
je Waffe aus `WPNCOLDT`. Ein Katana hat einen braunen Griff und eine weiße
Klinge, ohne daß die Tabelle das eigens sagen müßte.

Die Lage hängt nicht an der Figur. Jede Waffe hat ihre eigene, und das ist
der Grund, warum ein Katana in der linken Hand liegt und ein Bo-Stab
aufrecht danebensteht. Sieben Waffen bringen ein zweites Sprite mit; bei den
fünf Stangenwaffen sitzt es genau 21 Punkte tiefer, also lückenlos unter dem
ersten. Daher ihre doppelte Länge.

Beim Katana ergab sich dabei eine hübsche Bestätigung: Sein Griff landet
Punkt für Punkt in der linken Hand der Figur — und die Hand ist
Zeichengrafik aus der Vorlage, das Katana ein Sprite aus einer ganz anderen
Tabelle. Daß die beiden zusammenfinden, konnte nur stimmen, wenn Basis und
Umrechnung stimmten.

Drei Waffen teilen ihre Kenntnis mit dreien anderen: 13 mit 5, 14 mit 12, 15
mit 2. `SETWPNSHP` kopiert sie bei jedem Anlegen herüber. Die Waffentabelle
im Kampfsystem nennt dieselben drei unabhängig davon „+Katana", „+No-Dachi"
und „+Shuriken" — zwei Quellen, dieselbe Zuordnung.

### Die Kampfkraft

Sie paßt sich von selbst an, denn `angriffswert` und `abwehrwert` hingen
immer schon an `held.waffe` und `held.ruestung`. Zwei Dinge waren dennoch zu
tun. Die Kenntnis holte ich aus `kenntnisse[waffe]`, ohne die drei geteilten
Plätze zu beachten; mit einer magischen Waffe wäre man dauerhaft bei 25 %
geblieben, obwohl man die gewöhnliche Fassung gemeistert hat. Und ich habe
nachgetragen, woher der Faktor kommt: nicht aus einer Multiplikation,
sondern aus einer Schleife in `GETWPNPA`, die den Trefferwert so oft addiert,
wie der auf `MOMSKILL` gesetzte Zähler es zuläßt.

### Ein Text, den ich erfunden hatte

Beim Nachlesen von `SHOP2` fiel mir auf, daß die Meldung „MEHR KÖNNT IHR
DAVON NICHT TRAGEN", die ich in Teil 24 für den Nahrungshändler eingebaut
hatte, im Original gar nicht vorkommt. `SHOP2` hat keinen Sonderfall für
„kein Platz mehr": Es ruft `NINPUT` mit Höchstwert null, jede Eingabe ist
dann null, und man landet wieder in der Liste. Die Kopfzeile „PLATZ FÜR 0
RATIONEN" erklärt es von selbst. Der erfundene Text ist heraus.

### Geprüft

211 Tests, davon fünfzehn neue. Im Browser durchgespielt: Tanto gekauft,
zweite Waffe abgelehnt mit dem Originalwortlaut, Tanto angelegt — „W:"
springt von 100 % auf 25 % —, abgelegt, Bo-Stab gekauft und angelegt, der
in voller Länge neben der Figur steht, Mönchsrobe beim Rüstungshändler
gekauft und angelegt. Die Figur trägt jetzt ein Gewand und hält einen Stab.

---

## Teil 27 — Die übrigen vierzehn Händler

Nach Waffen und Rüstung der Rest. Vierzehn Ladentypen, und anders als die
ersten beiden verkaufen sie fast alle nichts, was man tragen kann: Sie
wirken unmittelbar auf den Charakter.

### Was dabei zuerst fehlte

Die Zustandszähler. `Charakter` kannte Stärke, Gold und Zeit, aber keinen
Hunger, keine Krankheit, keine Widerstandskraft und keine Flüche. Für
Heiler, Badehaus und Taverne ist genau das aber der Gegenstand des Handels.

Dabei fiel auf, daß der Startcharakter im Werkzeug **von Hand
abgeschrieben** stand — fünfzehn Werte aus `Editor1a/chardat.beginner`, in
einer früheren Sitzung aus der Dokumentation übernommen. Jetzt liest das
Werkzeug die Datei selbst. Sie ist eine Textliste, die den Block `CHDT`
Byte für Byte beschreibt; mit der Feldtabelle aus LABEL.asm ergibt sich
alles von selbst, die Zustandszähler eingeschlossen. Die abgeschriebenen
Werte waren übrigens alle richtig.

Drei Testdateien bauten denselben Startcharakter ebenfalls von Hand nach.
Auch sie nehmen ihn jetzt aus den Spieldaten.

### Die Lehrzeit

`LEHRZEIT` addiert zwei Jahre und würfelt Monat, Tag und Stunde neu. Wer aus
der Lehre tritt, weiß nicht, wann er ist.

Die Masken dabei sind merkwürdig: `AND #7` für den Monat, `AND #15` für Tag
und Stunde. Beide sind zu klein für ihren Wertebereich — es gibt zwölf
Monate und mehr als sechzehn Tage. Aus einer Lehre tritt man deshalb nie im
Winter und nie in der zweiten Monatshälfte. Ob das Absicht war, läßt sich
nicht sagen. Wir übernehmen es, weil es das Verhalten des Originals ist, und
haben einen Test, der genau das festhält.

Gerechnet summiert sich die Lehre auf: vier Schulungen je Waffe, fünf
Fertigkeiten beim Sensei, zwei Jahre das Stück. Bei einem Start mit zwanzig
und einem Ende mit achtzig ist die Lebenszeit die eigentliche Währung, nicht
das Gold. Das stand so schon in der Dokumentation; jetzt steht es auch im
Code.

### Der Beschwörer und das Rätsel sind dieselbe Routine

`SHOP8DAT` und `SHOP14DAT` zeigen auf dieselben vier Adressen. Das Rätsel
setzt ein Fluchbit und ruft die Routine, der Beschwörer löscht das Bit und
ruft dieselbe. Ein Fluch und seine Auflösung sind im Original buchstäblich
derselbe Code, einmal vorwärts und einmal rückwärts gelesen.

Die vier Flüche nehmen je eine Fähigkeit: einen festen Verfolger auf die
Karte, alle Gesprächspartner bis auf den Magiehändler, die Lesbarkeit der
Schrift, und schließlich jede Heilung. Der letzte ist der härteste, denn er
sperrt auch den Heiler aus — der antwortet dann „IHR SEID VERFLUCHT".

### Ein Angebot, das einen umbringen kann

Der Heiler bietet „altern lassen" für 100 Gold. `SHOP12R4` prüft `CMP #71`,
also das Alter **vor** der Erhöhung. Wer mit siebzig bezahlt, steht danach
bei achtzig — und `PLRAGE` beendet das Spiel bei genau achtzig. Für hundert
Gold.

Warum man das Angebot überhaupt annehmen würde, war schon vorher offen
(Frage A28). Jetzt ist es noch eine Frage mehr wert.

### Zwei alte Fragen fielen nebenbei

**A33** fragte, wo der Sensei-Kauf „Zaubern" den Wert `MAXWIT` setzt. Die
Antwort: nirgends. `SHOP15` setzt `MOMWIT` auf `MAXWIT`, füllt also den
Balken, rührt die Obergrenze aber nicht an. Die Frage hatte eine falsche
Annahme.

**A36** fragte nach den sieben Geländewirkungen `PLKOL0` bis `PLKOL6`. Beim
Suchen nach `RESISTCTR` stellte sich heraus, daß `PLKOL1` die Ansteckung ist
— die Ansteckungsquelle ist also keine Begegnung, sondern eine Kachel.

### Geprüft

236 Tests, davon 25 neue. Im Browser: Heiler in Akuji angesprochen, der nur
zwei seiner fünf Angebote führt, den Stärketrank gekauft — der Stärkebalken
schnellt von acht auf achtundvierzig und ragt über das halbe Statusfeld.
Danach im Badehaus die Massage. Beide Ladenbilder, „DER HEILER" mit dem
Kranken auf der Liege und „BADEHAUS" mit dem Masseur, kommen aus den
Disketten.

---

## Teil 28 — Die Dienste im Browser, und was dabei auffiel

Der Auftrag: die Dienstleistungen durchspielen und im Testmenü die Zahl der
Sklaven setzbar machen. Das zweite zuerst, denn ohne es wäre das erste
mühsam geblieben: Die Tragfähigkeit hängt an den Sklaven, und um sie zu
prüfen, muß man sie stellen können.

### Was sich bestätigt hat

Mit zwei Sklaven ließen sich drei Waffen kaufen, die vierte nicht — „SOVIEL
KÖNNT IHR ALLEIN NICHT TRAGEN", genau 1 + 2. Die Waffenschule hob die
Kenntnis des getragenen Shuriken in drei Stunden von 25 auf 100 Prozent und
wies die vierte mit dem Wortlaut aus `SHOP3TXT` ab. Beim Sensei sprang die
Uhr von 14 Uhr am 5. im elften Monat 682 auf 4 Uhr am 11. im siebten Monat
684 — zwei Jahre Lehrzeit und ein neu gewürfelter Kalender, beide Werte
brav innerhalb der zu kleinen Masken. Der Sklavenhändler erhöhte die Zahl im
Testmenü auf zwei, der Beschwörer bot seine vier Flüche feil, und der
Stärketrank des Heilers ließ den Stärkebalken von acht auf achtundvierzig
schnellen, was im Statusfeld ein handfester Unterschied ist.

### Drei Dinge waren falsch

**Die Taverne ließ keine Zeit vergehen.** Ich hatte das Schlafen als zwei
Zuweisungen umgesetzt, ohne `ASLEEP` nachzulesen. Dort steht mehr: sechs
Stunden, der Schlafzähler auf 24 — und auf 48, wenn man beim Sensei
Ausdauer gelernt hat. Damit ist auch erklärt, wozu diese Fertigkeit gut
ist: Sie ist die einzige der fünf, die kein Befehlssymbol freischaltet, und
ihr ganzer Nutzen sind diese zusätzlichen Stunden Wachheit. Dazu kommen
drei Trefferpunkte, aber nur, wenn man weder hungrig noch krank ist.

**Das Testmenü hatte die Standzeile verloren.** Die neue Zeile für die
Sklaven drängte sie aus dem Fenster, in das nur zehn Zeilen passen. Merken
und Vergessen stehen jetzt in einer Zeile, und der Hinweis auf C und Esc
steht im Titel.

### Der Fund des Tages

Der Sensei begrüßte mich mit „HIER KÖNNT IHR LERNENEURE AUSDAUER ZU". Ich
hielt es erst für einen Fehler beim Entschlüsseln, dann für einen
Tippfehler der Autoren. Es ist weder das eine noch das andere.

Die Texte sind **auf 21 Zeichen gesetzt** — genau die Breite des
Textfensters —, und `PRSTRING` schreibt sie zeichenweise hinein. Eine volle
Zeile bricht von selbst um; ein Trennzeichen braucht es dafür nicht, und
also steht in den Daten keines. Zwei Wörter, die auf zwei Zeilen fielen,
stoßen bündig aneinander.

Die Probe war schnell und eindeutig: Jeder lange Absatz in den vierzig
Städten beginnt mit genau 21 Zeichen. „ICH VERKAUFE FRISCHEN", „WILLKOMMEN
IN TAKEDO,", „STÖRT MICH NICHT, ICH" — alle einundzwanzig. In den
Stadtdaten gibt es 111 solcher Stellen, und alle lösen sich so auf.

Unser Umbruch an Wortgrenzen hatte daraus „LERNENEURE" gemacht und das seit
Wochen so angezeigt. Jetzt werden Personentexte hart geschnitten, und der
Sensei sagt wieder, was er 1988 sagte. Die eigenen Meldungen des Spiels
bleiben beim Wortumbruch — die entstehen zur Laufzeit und waren nie gesetzt.

Es ist ein kleiner Fehler mit einer hübschen Lehre: Ein Text aus dem
Original ist kein Text, sondern ein Bild aus Zeichen. Wer ihn umbricht,
setzt ihn neu, und das darf man hier nicht.

---

## Teil 29 — Die Dienste der anderen Städte

Zehn Diensttypen gibt es, und nach dieser Sitzung sind alle zehn
durchgespielt. Ich habe mir zuerst eine Übersicht erzeugt — welche Stadt
welchen Laden führt, mit welchen Angeboten und ob der Händler wandert —,
denn ohne die hätte ich wieder Zeit damit verloren, einem beweglichen
Lehrer hinterherzulaufen. Daraus wurde eine Liste unbeweglicher Händler,
die alle fehlenden Angebote abdeckt: Ukosa für die Reparatur,
Watashibune für das Schiff, Tokoro Chian für die Taverne, Yugure für den
Heiler mit allen fünf Diensten, Atsamui für das Badehaus mit allen
vieren, Teijnashi für die Zauberkunde, Ochi-na für die Pferde.

### Was dabei herauskam

Die Reparatur in Ukosa wies die Galeere mit „IHR HABT KEIN SCHIFF" ab,
der Heiler in Yugure trug mich von zwanzig auf dreißig Jahre und wieder
zurück, die Taverne in Tokoro Chian antwortete auf das Frühstück mit
„MAMPF ... (GULP) !" und auf das vierte Zimmer mit Krankheit und 250
Erfahrungspunkten, das Badehaus in Atsamui gab für die Zeremonie 70
Punkte, der Pferdehändler nahm seine 250 Gold ohne Lehrzeit, und der
Sensei in Teijnashi verlangte 5.000 Gold und zwei Lebensjahre für die
Zauberkunde.

### Vier Fehler

**Der Schiffskauf trug nichts ein.** `SHOP11` ist die umfangreichste
Ladenroutine des Spiels, und ich hatte sie für die einfachste gehalten.
Sie nullt den Warenplatz, den der Kauf eben gefüllt hat, und schreibt
statt dessen `SHIPPOS`: Spalte, Zeile, Stadt, Merker. Ein Schiff ist kein
Vorrat im Gepäck, sondern ein Ding, das an einer Stelle der Welt liegt —
und genau danach fragt die Reparatur mit einem Bit-7-Test. Meine Prüfung
las den Warenplatz, der nach einem richtig umgesetzten Kauf für immer
null gewesen wäre. Beides ist jetzt richtig, samt der Hafenplätze aus den
Stadtdaten, die bisher gar nicht exportiert waren.

Dabei fiel `OWNSHIP` ab, ein Byte, dessen Name in die Irre führt: Es
merkt sich nicht, ob man ein Schiff besitzt, sondern ob man gerade auf
dem **eigenen** fährt. Es gibt also fremde Schiffe, die man nehmen kann,
mit eigenem Schadenszustand. Das gehört zur Schiffsfahrt, die noch
aussteht; ich habe es vermerkt, bevor es verlorengeht.

**Die Erfahrungsmeldung war einzeilig.** `SHOP5IN` druckt „IHR ERHALTET",
einen Zeilenwechsel, dann die Zahl, dann „ ERFAHRUNGSPUNKTE" — die Zahl
steht am Anfang der zweiten Zeile, nicht hinter dem ersten Teil. Mir war
die zweite Zeile ganz abhanden gekommen.

**Die Zauberkunde schaltete nichts frei.** Ich hatte das Befehlssymbol
und den fünften Statusbalken an `MAXWIT > 0` gehängt. Beide hängen in
Wahrheit am Warenplatz 76: `ICONCHKK` blendet das Symbol ein, `ABALKEN`
zählt dann bis fünf statt bis vier. Das erklärt zugleich eine ältere
Beobachtung aus den Bildschirmfotos, dass der fünfte Balken manchmal da
ist und manchmal nicht.

Und es verfeinert die Antwort auf A33: `MAXWIT` wird in keiner Routine
geschrieben außer in der Rätselbelohnung. Die Höchstweisheit wächst
allein durch gelöste Rätsel, auf 12, 24, 36, 47. Der Sensei füllt nur
auf, was dort erarbeitet wurde — wer vor dem ersten Rätsel zahlt, bekommt
ein Symbol und einen leeren Balken. Das ist eine strengere Ordnung, als
ich dachte: Die Zauberei ist nicht käuflich, sie ist verdient; gekauft
wird nur der Zugang.

### Ein Umweg, der etwas zeigte

Beim Sensei habe ich zweimal den Tonfall verfehlt und ihn verloren. Das
ärgerte mich, bis ich nachsah, welche Töne er überhaupt annimmt:
untertänig, fromm, freundlich — und **nicht** normal. Er ist der einzige
der sechs Lehrer, dem es so geht; die vier weltlichen und der
Pferdehändler wollen genau umgekehrt das Umgangssprachliche und weisen
Demut ab. Die Tonfälle sind also keine Würfelwerte, sie zeichnen die
Figur. Mit „fromm" antwortete er: „ICH HALTE EUCH FÜR WÜRDIG, MEINE
FÄHIGKEITEN ZU ERLERNEN."

Nebenbei hat sich dabei die Textsetzung von gestern bewährt: Sein langer
Satz steht sauber in fünf Zeilen, die Trennung „FÄHIG-KEITEN" ist die
der Autoren.

---

## Teil 30 — Die Schiffsfahrt

Nach den Händlern war das Schiff an der Reihe. Es liegt gekauft im
Hafen, und bis heute konnte man es nur ansehen.

Der Quelltext gab die Mechanik in einem Stück her. `PLAYERC` fragt beim
Knopfdruck zuerst, was unter der Figur liegt, und erst danach das
gewählte Symbol — Schiff, Pferd, Stadt und Karte gehen also dem Befehl
vor. Das Absteigen dagegen ist selbst ein Symbol: „Gehen" heißt zu Fuß
gehen und an Bord von Bord gehen, je nach `SHAPE`. Zwei Bedeutungen auf
einer Taste, und beide fühlen sich richtig an.

Die schönste Entdeckung war die Liste der befahrbaren Kacheln. Ich hatte
Wasser erwartet und fand sechzehn Einträge: Wasser in vier Formen, beide
Brücken, den leeren Rand — und dann Burg, Schloß, Schrein, Einsiedler,
Stadt und Dorf. Das Schiff fährt nicht nur, es **legt an**. Alles, was
vom Wasser aus erreichbar sein soll, steht in der Liste, und weil das
Aussteigen nur dort erlaubt ist, wo ein Mensch stehen könnte, steigt man
genau auf diesen Kacheln aus. Mitten auf dem Wasser sagt das Spiel nein.
Das ist kein Zufall zweier Tabellen, das ist ein Entwurf.

Ein Befund gehört festgehalten, weil er unbequem ist: Der Schiffsschaden
wird gezählt und nie gelesen. Jeder Stoß gegen Land zählt `SHPDAMCTR`
herunter, und in beiden Quellbänden steht kein einziges `LDA` darauf.
Das Schiff geht nie unter. Damit ist auch die Reparatur für 300 Gold
ohne Wirkung — sie setzt einen Wert zurück, der nichts tut. Vermutlich
war mehr geplant. Wir bauen es nach, wie es ist; eine erfundene Folge
wäre eine Änderung am Spiel, keine Rekonstruktion.

`SHIPPOS` hat mich kurz aufgehalten: vier Byte, die in der Stadt etwas
anderes bedeuten als auf der Welt — dort Spalte, Zeile, Stadtnummer,
255, hier Blockspalte, Spalte im Block, Blockzeile, Zeile im Block. Das
letzte Byte unterscheidet die Fälle. Unsere Weltkarte liegt in einem
Stück, darum speichern wir Spalte und Zeile direkt und behalten nur die
Unterscheidung, nicht die Rechnung.

Die Sprites fanden sich in `Editor1b/ship_steed`: sechzehn Stück,
Schiff und Pferd beisammen, je vier Richtungen zu zwei Bildern. Ihre
Farben stehen in einer Zweiertabelle neben den Sprite-Basen, und die 0
beim Mann heißt dort nicht „schwarz", sondern „nimm die Farbe des
Spielers". Schiff und Pferd tragen ihre eigene — braun und weiß — und
brauchen deshalb keine zweite Ebene.

Beim Prüfen im Browser kam eine alte Schwäche ans Licht: Die Bewegung
hängt an gehaltenen Tasten, und die Tastendrücke der Browser-Steuerung
sind zu kurz dafür. Mit keydown, Warten, keyup ging es. Außerdem habe
ich einen Testmenüpunkt eingebaut, der das Schiff an die Stelle der
Figur legt — ohne ihn hätte jede Probe eine Reise nach Watashibune und
1.500 Gold gekostet.

Durchgespielt: einsteigen („IHR BETRETET EUER SCHIFF"), das braune Boot
in der Bildmitte, Fahrt über den Fluß, Stoß gegen den Sumpf („KEIN
DURCHKOMMEN"), verweigertes Aussteigen auf offenem Wasser, und
schließlich das Aussteigen auf einer Brücke. Alles so, wie der Quelltext
es beschreibt.

---

## Teil 31 — Das Pferd fliegt

Das Pferd sollte die kleine Zugabe zur Schiffsfahrt werden: dieselbe
Mechanik, Sprites schon exportiert, eine halbe Stunde. Es wurde die
interessanteste Entdeckung der ganzen Sitzung.

Der erste Hinweis war die Kollisionsprüfung. `PLPOSCMPC` gilt für
`SHAPE = 2` und läßt alles durch außer dem leeren Rand — Berge, Wasser,
Wald, Sumpf, nichts hält auf. Das paßt zu keinem Reittier. Dann fiel
`SHADEFL = 255` beim Aufsitzen auf: Die Schattierung wird abgeschaltet,
man sieht die ganze Karte. Und dann die Texte: „KNOPF DRÜCKEN ZUM
LANDEN UND ABSTEIGEN", „DAS PFERD LANDET".

Den letzten Zweifel nahm `LABEL.asm`. Die Stelle, an der das Tier auf
der Karte steht, heißt dort **`PLNEPOS`** — *plane position*. Die
Autoren selbst nannten es Flugzeug. Das Pferd von Nippon ist ein
Flugpferd, und vierzig Jahre später steht es noch im Variablennamen.

Die Landung ist eigenartig streng. `STEEDEXE` läßt das Pferd nach dem
Landebefehl bis zu 96 Felder auslaufen, und **jedes** davon muß offenes
Land sein; beim ersten Berg bricht es ab und das Tier ist lahm. Offenes
Land macht 7,1 % der Weltkarte aus, die längste Reihe mißt 116 Felder.
Die Landung gelingt also an einer Handvoll Stellen. Ich habe lange
überlegt, ob ich die Verzweigung falsch lese, sie dreimal nachgezählt
und sie dann gebaut, wie sie dasteht — mit der Frage A38, ob das so
gemeint war. Vielleicht sollte `BNE` dort auf die Schleife zeigen, dann
flöge das Pferd bis zum ersten offenen Land. Das ist eine Frage an
Thorsten, nicht an mich.

Auch schön: Der Stallmeister verkauft gar kein Pferd. `SHOP9` setzt nur
`STEEDSTAT = 0`, heilt also das lahme Tier. Deshalb steht der Wert beim
Startcharakter schon auf null, und man darf von der ersten Minute an
fliegen — wenn man das Pferd findet. Es wartet bei 149/93, und das ist
offenes Land. Dasselbe Muster wie beim Schiff: Der „Kauf" ist eine
Reparatur.

Beim Prüfen kam ein Fehler ans Licht, der mir schon beim Schiff
unterlaufen war. Im Original steht in `SHIPPOS+0` die Blockspalte, die
nie über 4 hinausgeht, und Bit 7 heißt dort „kein Fahrzeug". Bei uns
liegt die Karte in einem Stück, das Byte trägt die wirkliche Spalte, und
die geht bis 319. Das Pferd bei Spalte 149 hat Bit 7 gesetzt — und war
unsichtbar. Beim Schiff wäre derselbe Fehler aufgetreten, sobald man
östlich von Spalte 127 anlegt; ich hatte es gestern nur zufällig weiter
westlich geprüft. Jetzt steht dort −1 für „nirgends", und zwei Tests
halten den Fall fest.

Durchgespielt: das Pferd auf der Karte, Aufsitzen (weiß, Schattierung
aus), selbständiges Weiterfliegen ohne Taste, Flug über Berge, die zu
Fuß sperren, die mißlungene Landung samt Lahmheit, der abgewiesene
Aufsitzversuch danach — und zuletzt die geglückte Landung auf der langen
Bahn in Zeile 197, wo „DAS PFERD LANDET" ohne den zweiten Satz kommt.

### Teil 32: `LDY #96` sind zwölf Felder

„Das Landen", sagte Thorsten — also noch einmal an `STEEDEXE`, und
diesmal nicht nur an die Schleife, sondern an das, was in ihr steckt.

Ich hatte dreimal nachgezählt und war jedesmal zum selben Schluß
gekommen: 96 Felder offenes Land am Stück, sonst ist das Pferd lahm.
Gezählt hatte ich richtig. Nur zählt `LDY #96` keine Felder.

`JSR PLAYERB` ist kein Schritt, sondern ein Durchlauf der Hauptschleife.
`PLAYERB` ruft `MAPMOVE`, und dessen erste Frage lautet, ob gerade
gescrollt wird. Ist `SCROLLFL` negativ, rückt die Position vor und das
Bild beginnt zu wandern (`LDA #7 / STA SCROLLFL`). Ist `SCROLLFL` null
bis sieben, springt `MAPMOVE` sofort nach `MAPMOVE2` und schiebt nur
eine Pixelreihe nach — der Positionswechsel `DEX / BPL MAPMOVEA` wird
dabei gar nicht erst erreicht. Von sieben bis unter null sind es acht
Dekremente: **acht Aufrufe je Kachel.**

Daß `STEEDEXE` immer mit leerem Scrollpuffer beginnt, steht zwei
Routinen weiter oben: `PLAYERC` — und damit `LEAVESTED` — wird nur
erreicht, wenn `LDA SCROLLFL / BPL PLAYERB` nicht greift. 96 geht glatt
durch acht auf, und das Pferd läuft **zwölf Felder** aus.

Der Unterschied entscheidet über das Spiel. Mit zwölf Feldern gibt es
5520 Stellen, von denen aus die Landung in wenigstens einer Richtung
glückt — 3,4 % der Welt. Mit 96 wären es 212 gewesen, 0,13 %, praktisch
nur die eine lange Bahn in Zeile 197. Rüdiger und ich haben das Pferd
1986 offenbar nicht als Falle gebaut, sondern als etwas, wofür man sich
eine Ebene sucht. A38 ist damit beantwortet, und die Antwort lautet:
unser Lesefehler, keine Härte von damals.

Dabei fiel noch auf, was `CMP PLRRAM2` eigentlich prüft. `PLPOSIT` holt
über `PLPOSDATX/Y/S/Z` **zwei** Kacheln — die Figur des Originals ist
zwei Kacheln breit und zwei hoch —, und beide müssen byteweise gleich
sein. Die Landebahn muß also zwei Kacheln breit sein. Unsere Figur wird
seit jeher eine Kachel breit geführt; wir prüfen entsprechend eine. Ich
habe nachgerechnet, was die Vereinfachung kostet: 5167 statt 5520
Landeplätze, sechs Prozent. Das ist vertretbar, und es steht jetzt im
Quelltext und in der Bedienung.

Im Browser nachgespielt, und es war mühsamer als nötig: Das Pferd fliegt
selbständig weiter, während ich zwischen zwei Tastendrücken sekundenlang
überlege. Zweimal landete es deshalb im Wald und im Wasser — beides
korrekte Fehlschläge, nur nicht die, die ich prüfen wollte. Erst als ich
Aufsitzen und Landen in einen einzigen Tastenlauf legte, kam der Satz,
auf den es ankam: **„DAS PFERD LANDET"**, allein, auf einer gewöhnlichen
Ebene bei 204/176 — einer Stelle, an der die alte Lesart niemals
funktioniert hätte.

### Teil 33: Der Buddha war eine Harpie

Thorsten meldete, in den Städten stünden falsche Sprites bei den Leuten. Er
hatte recht, und der Grund lag tiefer, als ich erwartet hatte.

Die 16 Gestalten liegen von `$D000` bis `$EFFF`, vier Dateien zu je vier.
Die dritte steht nicht fest im Speicher: `WSPRLOAD` lädt sie von Spur 34,
Sektor 13 nach `WSPRRAM` — und `$E000` ist Spriteblock 128, also Gestalt 8.
Vier Gestalten passen hinein, 8 bis 11.

Entscheidend ist, **wann** das geschieht. `MAPLOADR1` ruft `WSPRLOAD` bei
jedem Kartenwechsel, und `CITYLOAD` läßt vorher die Diskette tauschen:
`DISKWAIT` mit 5 für die Städte 0–19, mit 6 für 20–39. Spur 34, Sektor 13
trägt also nicht überall dasselbe. Ich habe die Bytes verglichen: Auf
NIPPON1B steht dort Zeichen für Zeichen `Editor1b/enemy 3`, auf NIPPON2A und
2B `enemy 3a`. Daher liegen in `Referenzen/` zwei Spritesätze nebeneinander,
und daher gibt es in `Editor1b` eine fünfte Datei, die ich bisher für einen
Zwischenstand gehalten hatte.

Die beiden Sätze unterscheiden sich an den Plätzen 9, 10, 11 und 24, 25, 26,
27 — einmal die Gestalten selbst, einmal dieselben über `& 15`. Draußen sind
das Wani und Dargon, drinnen Philosoph, Wache und Geisha. Wir zeigten
überall die Landfassung, und so saß in HAYASHI-TORI statt des Buddha ein
geflügeltes Ungeheuer.

Beim Nachprüfen fiel ein zweiter Fehler auf, der mehr Figuren betraf als der
erste. Dieselben zehn Blöcke tragen vorn die Gegnerwerte für `EDATRAM`, und
`ECOL` daraus färbt jede Person in der Stadt. Unser `export.py` las diese
Farben aber aus dem Abzug bei `$7C00` im Spiel-Binary — und der ist wertlos,
nur das, was beim Speichern der Datei zufällig im Speicher lag. `WSPRLOAD`
überschreibt ihn in der ersten Sekunde. Die Stände gehen weit auseinander;
Art 2 ist dort 14 statt 9. **Alle** Stadtleute trugen falsche Farben, nicht
nur die vier ausgetauschten Gestalten.

Umgesetzt mit einem Bild von 160 Lagen: die 128 der Weltkarte, dahinter die
32 der Stadt als Gestalt 16 bis 19. `gestaltFuerOrt` schaltet um, und weil
`WSPRLOAD` Sprites und Werte gemeinsam holt, nimmt `zeichneGegner` in der
Stadt jetzt auch `stadtgegner`. Gegner erscheinen dort bisher ohnehin nicht,
aber die Weiche steht nun richtig.

Im Browser besucht: HAYASHI-TORI bei 182/106, die Stadt mit den meisten
betroffenen Figuren. Der Buddha sitzt golden in seinem Tempel, zwei graue
Wachen flankieren das Tor, und der Philosoph ist ein Mensch in brauner Robe.

### Teil 34: Wo die Geräusche herkommen

Thorsten fragte, wo im Quelltext Klänge erzeugt werden und ob ich sie im
Browser eins zu eins wiedergeben kann. Die Analyse steht jetzt in
[Dokumentation/Klaenge.md](Dokumentation/Klaenge.md).

Kurz: vierzehn Klänge, alle zur Laufzeit im SID erzeugt, keine Samples.
`SETVOICE1`/`SETVOICE2` melden nur an — das Spielen besorgen vierzehn kleine
Zustandsautomaten `SND0` bis `SND13` im Rasterinterrupt, einmal je Bild. Sie
schreiben nie direkt in den SID, sondern in ein Schattenregister `SSID`, das
`SOUNDCOPY` überträgt. Eine Rangfolge `SNDPRIOR` entscheidet, welcher Klang
welchen verdrängen darf.

Zwei Funde, die über den Klang hinausgehen. Erstens `MAPMOVEC`: `LDA SHAPE /
LSR / ADC #7` — zu Fuß Klang 7 (Schritte), zu Pferd Klang 8, und der heißt
im Quelltext **FLUEGEL**. Das Pferd macht Flügelschläge. Nach `PLNEPOS` und
`PLPOSCMPC` ist das der dritte unabhängige Beleg fürs Fliegen, und der
hübscheste.

Zweitens das Meer. Auf dem Schiff ist der Schritt stumm, weil dort etwas
anderes läuft: Stimme 3 rauscht seit dem Programmstart ununterbrochen, nur
abgeschaltet durch Bit 7 von `$D418`. Genau eine Lage hebt das auf —
`SOUNDCOPY` prüft `SHAPE = 1`. Und `SHIPSND` läßt die Frequenz in einem
langsamen Zufallslauf zwischen `$2000` und `$2F00` wogen. Wellen.

Zur Frage der Wiedergabe: Ja, eins zu eins ist möglich, und der Grund dafür
ist eine Lücke, die ich erst beim Durchsuchen fand — **kein einziger
Schreibzugriff auf die Filterregister**. Der analoge Filter ist der eine
Teil des SID, der von Chip zu Chip verschieden klingt. Wo er ausbleibt, ist
der Baustein rein digital: Phasenakkumulator, vier Wellenformen, ein LFSR
fürs Rauschen, Ringmodulation, ADSR. Das läßt sich bitgenau nachbauen.

Web Audio allein reicht nicht — es kennt das SID-Rauschen nicht, keine
Ringmodulation, und seine Hüllkurven sind linear. Es liefe über ein
AudioWorklet mit demselben 50-Hz-Takt wie das Original. Geprüft werden kann
es gegen die sechzehn Mitschnitte in `Referenzen/Sounds/`, deren Namen genau
den Klängen entsprechen.

---

## Teil 35 — Der SID im Browser

Auf die Frage, ob ich den Kern als AudioWorklet bauen und mit den Schritten
anfangen soll, kam ein knappes „ja". Es wurden dann nicht nur die Schritte.

### Was gebaut wurde

Vier Dateien, die den drei Schichten des Originals folgen: `sid.ts` ist der
Baustein, `klaenge.ts` sind die vierzehn Automaten samt `SOUNDEXE` und
`SOUNDCOPY`, `klangwerk-worklet.ts` ist der Rasterinterrupt, und `klang.ts`
die Browserseite. Übersetzt wurde Zeile für Zeile aus dem Assembler, nicht
nachempfunden. Daß das Original das Filter nie beschreibt, war dabei das
größte Geschenk: Es gibt keine Stelle, an der man raten müßte, wie ein
bestimmtes Exemplar des Bausteins klingt.

Zwei Stellen habe ich zuerst falsch gelesen. Bei `SND9` hatte ich das
Verzweigungsziel vertauscht (`BMI SND9ON / BNE SND9X` — der Z-Fall ist das
Ende, nicht der Nicht-Z-Fall); das fiel auf, weil die Typprüfung eine
unbenutzte Variable meldete. Und das Stummbit der dritten Stimme setzte ich
erst im ersten Bild statt schon beim Aufbau, so daß das Meer eine
Fünfzigstelsekunde lang durch die Stube rauschte, bevor es verstummte.

### Der Fehler, der sich hören ließ

Der Baustein gibt knapp eine Million Werte je Sekunde aus, der Browser nimmt
achtundvierzigtausend. Ich hatte anfangs einfach jeden zweiundzwanzigsten
Wert genommen. Das faltet alles oberhalb von 22 kHz in den hörbaren Bereich
zurück, und beim Rauschen hört man das: Gemessen am Mitschnitt `schiff.mp3`
lag der Spektralschwerpunkt bei 6513 Hz statt 3918 — das Meer rauschte zu
hell und zu scharf.

Die Abhilfe ist keine Glättung aus Bequemlichkeit, sondern das, was im
echten Gerät der Ausgang selbst besorgt: über alle Takte eines Abtastwerts
mitteln. Der Schwerpunkt ging auf 3386 Hz. Die Rechenlast liegt bei knapp
fünf Prozent eines Kerns.

Mein erster Versuch, das in einem Test festzuhalten, taugte nichts: Ich maß,
wie stark die Reihe von Wert zu Wert springt, und beide Reihen sprangen
gleich stark. Der Grund ist lehrreich — das Rauschen des Bausteins wechselt
viel langsamer, als wir abtasten, beim Meer nur alle paar tausend Takte.
Zwischen den Kanten steht ein fester Wert, dort ändert Mitteln nichts.
Entscheidend ist die Kante selbst, und die mißt man an ihrem größten Sprung.

### Was die Mitschnitte hergaben

Die sechzehn MP3-Dateien sind eine härtere Meßlatte, als ich erwartet hatte.
Der Gong steht in der Aufnahme auf 130,1 Hz und in unserer Nachbildung auf
130,1 Hz. Die Flöte spielt in beiden dieselben sieben Töne. Am schönsten ist
der Klang des Versetzens: Seine Frequenzrampe stimmt über fünfunddreißig
Meßfenster hinweg Wert für Wert — 1227, 1227, 1206, 1184 und so fort bis
1292.

Oberhalb von 12 kHz läßt sich nichts prüfen. Die Aufnahmen sind mit
128 kbit/s gepreßt und tragen dort exakt keine Energie mehr. Wer das nicht
beachtet, vergleicht die MP3-Pressung und nicht den Klang — mir ist das
zuerst passiert, und es sah nach einem Fehler in der Nachbildung aus.

### Ein Name, der nicht paßte

Der Mitschnitt heißt `teleport.mp3`, der Klang stand im Quelltext aber unter
`MAGFIELD`. Beim Messen stellte sich heraus, daß die Aufnahme genau diesen
Klang trägt. Der Blick in `TELFIELD` löste es auf: Beim Öffnen des Tores
klingt Klang 6, dann läuft die Zeichensatzanimation, die Stadt wird geladen,
und beim Ankommen klingt Klang 12 — derselbe, den `MAGFIELDC` gibt, wenn das
magische Feld den Spieler weggetragen hat. Beides ist dasselbe Ereignis.
Klang 12 heißt darum jetzt `VERSETZEN`, und beide Mitschnitte sind richtig
benannt gewesen; nur mein Name war aus dem falschen Blickwinkel gewählt.

### Im Browser

Die Prüfung im Browser lief erst ins Leere, weil ein OfflineAudioContext
sofort rechnet, die Meldungen an das Worklet aber erst danach ankommen. Mit
einer Pause dazwischen kam die Antwort: Spitze 0,6581 für den Gong — auf
vier Stellen derselbe Wert wie unter Node. Dieselbe Rechnung, dasselbe
Ergebnis.

Daß der Kontext ruhen bleibt, bis eine **echte** Eingabe ihn freigibt, war
die zweite Hürde; meine synthetischen Tastendrücke zählen nicht. Mit einer
echten Taste lief er an. Danach: fünf Schritte zu Fuß ergaben fünfmal
Klang 7, der Flug zehnmal Klang 8.

Nach 39 Jahren macht Nippon wieder Geräusche.

---

## Teil 36 — Fenster in der Schrift des Spiels, und der Spielstand

Zwei Wünsche auf einmal: Das Testmenü soll dieselbe Schrift benutzen wie
das Spiel oder wenigstens eine, die mitskaliert — „wir brauchen für später
eh noch Popups" —, und der Spielstand soll als JSON in den Browserspeicher,
damit auf einer gehosteten Seite jeder Besucher seinen eigenen hat.

### Die Schrift war schon da

Das Testmenü schrieb mit `8px monospace`. Beim Vergrößern des Bildes wird
so eine Fremdschrift weichgezeichnet, während alles andere pixelgenau
bleibt — man sieht es sofort. Die Lösung lag im Projekt selbst, in der
Schrift der Schriftrolle.

Daß das so leicht geht, liegt an einer Eigenheit des Originals: Die Schrift
des Statusbereichs ist **invers**. Zeichen 32 ist ein voller Block, die
Buchstaben sind Aussparungen darin. Also malt man schwarz, füllt die Fläche
mit Zeichen 32 und schreibt den Text hinein; das Papier ist der Hintergrund,
die Buchstaben sind die Löcher. Ein Fenster entsteht von selbst und sieht
aus wie ein Stück Schriftrolle.

Sechsunddreißig Zeichen je Zeile sind weniger, als die Fremdschrift hergab,
und dreizehn Zeilen alles, was das Kartenfenster faßt. Das Testmenü mußte
enger gefaßt werden; die Statuszeile mit Uhrzeit und Gold wanderte in die
Fußzeile des Fensters, wo sie besser aufgehoben ist.

Beim Ansehen im Browser fiel auf, daß Gedankenstriche und Unterstriche
spurlos verschwanden — der Zeichensatz von 1986 kennt sie nicht, und mein
Code machte stillschweigend ein Leerzeichen daraus. Jetzt bildet
`zeichenNummer` solche Typografie auf das nächstliegende Zeichen ab.

### Der Spielstand

Entschieden (E-020): JSON im `localStorage`, fünf Plätze mit Namen. Der
`localStorage` gehört dem einzelnen Besucher und der einzelnen Herkunft —
damit ist der Wunsch von selbst erfüllt, ohne Server, ohne Anmeldung, ohne
daß irgendwo Daten lägen. Ein Stand ist knapp tausend Zeichen groß.

Zwei Entscheidungen darin halte ich für wichtiger, als sie aussehen.

**Gespeichert wird nur, was sich nicht wiederherstellen läßt.** Der
Charakter, seine Stelle, die Stadt. Karten, Leute und Gegner entstehen beim
Laden neu aus den Spieldaten. Das hält den Stand klein, vor allem aber
verträglich: Eine verbesserte Stadtkarte bricht keinen alten Stand.

**Geladen wird in den vorhandenen Helden hinein.** Überall im Spiel liegen
Verweise auf das Heldenobjekt — ein Austausch ließe sie ins Leere zeigen.
`uebertragen` schreibt Feld für Feld und läßt stehen, was der Stand nicht
kennt, so daß ein alter Stand auch dann noch lädt, wenn der Charakter
inzwischen neue Werte bekommen hat.

Dazu die Vorsichtsmaßnahmen, die ein Fremdformat verlangt: eine
Fassungsnummer, eine Prüfung der Pflichtfelder, und jeder Zugriff gegen
Ausnahmen gesichert. Ein beschädigter Stand ist ein leerer Platz, kein
Absturz; ein voller Speicher eine Meldung, kein Stillstand.

### Zwei Fehler

Der erste wäre im Test fast durchgerutscht. Bei `Enter` löscht das Menü die
Namenseingabe und gibt die Wirkung zurück — `main.ts` wollte den Namen
danach abholen und fand nichts mehr vor. Im Browser fiel es auf, weil der
gespeicherte Stand einen leeren Namen trug. Der Name reist jetzt in der
Wirkung mit, und der Test prüft das ausdrücklich.

Der zweite war meiner: Beim Prüfen des Löschens hielt ich den falschen Platz
für den gewählten und schloß daraus, das Löschen wirke nicht. Es wirkte;
der Zeiger stand nur woanders. Mit einem Blick auf das Fenster statt auf
den Speicher war es in einem Zug geklärt.

### Geprüft

Im Browser durchgespielt: Gold auf 4242 setzen, speichern unter AKUJI,
weglaufen, Gold auf 11 ändern, laden — Stelle und Gold sind zurück. Dann
derselbe Weg in einer Stadt: Der Stand merkt sich Stadt und Stelle darin
und findet beides wieder, mitsamt der Weltstelle vor dem Tor. Das Löschen
fragt nach, überlebt ein Nein und wirkt bei Ja.

---

## Sitzung 22, siebenunddreißigster Teil — die Diskette

> „Speichern und laden sollte jetzt über das Icon gehen"

Das Standfenster lag auf F2, einer Taste, die es 1988 nicht gab. Also erst
einmal nachsehen, wohin es gehört.

### Was im Quelltext stand

Symbol 7 heißt im Handbuch „Programm" und trägt eine Diskette; was es tut,
steht dort nicht. `ICON7TXT` in TEXTE.asm sagt es in neun Zeilen: SPIEL
SPEICHERN, SPIEL VERLASSEN, PAUSE — und sechs weitere, die `ICON7` nur
zeigt, wenn `CHEATCTR` auf 3 steht: Schattierung, Neue Position, Momentane
Position, Kollision, Feinde, Poke.

Das ist unser Testmenü. Wir haben es in Sitzung 20 auf Taste C gelegt, ohne
zu wissen, daß die Autoren genau diese sechs Schalter selbst eingebaut
hatten — hinter demselben Symbol, das den Spielstand hält.

Hochgezählt wird der Zähler in `CHEATTST` gegen `CHTDAT DAT 11, 1, 17`,
nullbasierte Symbolindizes: **Essen, Gehen, Schlafen**, in dieser
Reihenfolge ausgelöst, dann die Diskette. Jedes andere Symbol dazwischen
setzt zurück. Der Kommentar der Autoren steht direkt darunter und nennt
alle vier Symbole der Folge.

### Was übernommen wurde und was nicht

Drei Einträge, wie im Original. An die Stelle von „SPIEL VERLASSEN" tritt
„SPIEL LADEN". Das Verlassen endet in `QGAMEEXE` auf `JMP 64738`, dem
Kaltstart des C64 — dazu gibt es im Browser nichts. Das Laden fehlte im
Original an dieser Stelle, weil man dafür die Diskette wechseln mußte;
`MAINMENU` bot es beim Start an („ALTES SPIEL"), und ein Hauptmenü haben
wir noch nicht. Ohne diesen Eintrag wäre ein Stand unerreichbar.

Die **Pause** ist geblieben, wie sie war: `PAUSEGAME` hält die Gegner an
und setzt `ZSANIFLG`, also steht auch das Wasser still. Bei uns tut das ein
Flag, das den Takt der Zeichensatzanimation überspringt.

Dazu zwei Regeln, die ich vorher nicht kannte. `SAVEGAME` verweigert den
Dienst **im Kampf** und **in Mokuteki**, der Zielstadt, und meldet beide
Male „DAS IST NICHT MÖGLICH". Beides ist jetzt da. Das Laden bleibt frei —
es ist der Ausweg, nicht die Falle.

### Der Zweck gehört ins Fenster

Bisher riet das Fenster, was gemeint war: Enter lud einen belegten Platz
und beschrieb einen leeren. Das ging, solange es einen Weg hinein gab.
Jetzt kommt man aus zwei Richtungen, und Raten wäre gefährlich — ein
Fehlgriff überschreibt einen Stand. Also trägt das Fenster seinen Zweck im
Titel, und Enter tut das eine oder das andere.

### Ein Fehler, den erst das Bild zeigte

Meine Meldung lautete „DAS IST NICHT MÖGLICH — NICHT IN MOKUTEKI.",
zweiundvierzig Zeichen. Die Schriftrolle faßt einundzwanzig und bricht
nicht um: Im Browser stand nur die erste Hälfte da, der Grund fiel hinten
ab. Zwei Zeilen daraus, und ein Test, der die Breite jeder Zeile prüft.

### Geprüft

Im Browser den ganzen Weg gegangen: Leertaste, zur Diskette blättern,
Enter — das Menü steht in der Rolle. Speichern unter RONIN auf Platz 2,
weglaufen, laden: „RONIN IST DA.", die Stelle ist zurück. Dasselbe in einer
Stadt, Platz 3: Stadt, Stelle darin und Weltstelle vor dem Tor kommen alle
wieder. In Mokuteki verweigert das Speichern den Dienst und sagt, warum.

Die Pause habe ich nicht nur angesehen, sondern gemessen: zwei Abdrücke der
Bildfläche im Abstand einer Sekunde sind in der Pause **gleich** und danach
**verschieden**. Das Wasser steht wirklich still.

Die Kampfsperre ließ sich im Browser nicht auslösen — das Kampfsystem ruht
noch (`KAMPF_AKTIV = false`). Sie steht im Test.

311 Tests, keiner rot.

---

## Sitzung 22, achtunddreißigster Teil — der Kopf mit dem Fragezeichen

> „nein, wir gehen die icons weiter durch. gehen, ausrüstung funktioniert.
> jetzt Status"

`ICON5` ist das erste Symbol, das nicht eine Sache tut, sondern vier. Es
fragt zuerst: „ FRAGEN ZU " — GOLD, STATUS, GESUNDHEIT, WERKZEUG. Alle vier
sind jetzt da.

### Drei Stellen, an denen ich nicht nachgebaut habe

**Der harte Umbruch.** Das Original schreibt zeichenweise und bricht um,
sobald `NPSPALTE` 21 erreicht — gleichgültig, ob mitten im Wort. Bei der
Gesundheit fällt das auf: `ICON5R2PR` hängt „ UND" an die laufende Zeile,
und „IHR SEID VERFLUCHT UND" sind zweiundzwanzig Zeichen. Das letzte D
stünde allein in der nächsten Zeile. Ich breche an Wortgrenzen um.

**Der fremde Wert.** `ICON5R1` liest `DAMAGECTR,X` ohne zu prüfen, ob
überhaupt etwas angelegt ist. Mit bloßer Hand steht in `MOMWEAPON` die 19,
und `DAMAGECTR+19` ist der Abnutzungszähler der vierten Rüstung; ohne
Rüstung fällt die Rechnung auf `STEEDSTAT`, den Zustand des Pferdes. Das
Original zeigt dort also den Zustand eines anderen Dings. Bei uns steht
„KEINE".

**Die stumme Rolle.** Wer kein Werkzeug hat, bekommt im Original eine leere
Liste. Das sieht nach einem Fehler aus, also sagen wir es.

### Was ich bewußt gelassen habe, wie es war

Die Sklavenzeile erscheint nur mit Sklaven. Der Name der Waffe steht nicht
dabei, nur ihr Zustand — das Stück sieht man an der Figur. Die Krankheit
beendet die Gesundheitsprüfung, wer krank ist erfährt nichts mehr über
seinen Widerstand. „EUCH GEHT ES GUT" kommt nur, wenn gar nichts anlag.
Und der Hunger meldet sich schon bei null, die Müdigkeit erst darunter —
`BMI`/`BNE` gegen `BPL`, zwei verschiedene Schwellen für zwei ähnliche
Zähler.

### Ein Nebenbefund, der mehr wert ist als die Routine selbst

Beim Lesen von `NMENU` wurde klar, daß **`NLIST` und `NMENU` derselbe
Einsprung sind** — beide `PR+$2A`. Was ein Menü von einer Liste
unterscheidet, sind allein die Flagbits. Die sind jetzt vollständig
beschrieben: Besitzprüfung, Schlußzeile, Zahl je Eintrag, Kopfzeile
sichtbar, Kopfzeile wählbar. Damit ist jedes weitere Symbol, das eine Liste
zeigt, nur noch eine Frage der richtigen Flags.

### Geprüft

Im Browser alle vier Antworten durchgegangen, mit einem eigens gebauten
Spielstand: 4242 Goldstücke, Alter 23, Stand RONIN, drei Sklaven, Waffe
abgenutzt, Rüstung intakt. Die Werkzeugliste zeigte genau die drei Plätze,
auf denen etwas lag — Säcke 2, Uhren 1, Tor-Symbole 4 —, mit der Stückzahl
rechts und „KNOPF ZUM VERLASSEN" darunter. Dann derselbe Held hungrig, müde
und verflucht: drei Zeilen, sauber an den Wortgrenzen getrennt. Und ohne
Werkzeug die neue Meldung.

Meine eigene Blindnavigation hat mehr Zeit gekostet als die Sache: Ich
zählte 5→7 als zwei Schritte, obwohl `NEXTICON` die gesperrten überspringt
und es einer ist. Und die Tastendrücke kamen zu schnell hintereinander, so
daß das Menü sie verschluckte.

325 Tests, keiner rot.

---

## Sitzung 22, neununddreißigster Teil — der Gong und drei Symbole

> „ein wechsel in den Icon Modus lässt den Gong ertönen, Essen, suchen und
> schlafen als nächstes"

Der Gong war keine Vermutung, sondern steht in der ersten Zeile von
`ICONIN`: `LDA #9 / JSR SETVOICE1`. Und er schlägt **zweimal** — beim
Aufgehen des Symbolmodus und, in `ICONJMPA`, kurz bevor das gewählte
Symbol anspringt. Dazwischen ist es still: Blättern gibt keinen Laut. Der
Gong rahmt die Wahl ein. Daß es gerade er ist, paßt — er ist der einzige
zweistimmige Klang des Spiels.

### Essen: die Reihenfolge ist die Regel

`ICON12` sieht harmlos aus, aber in der Rechnung steckt eine Entscheidung:

```
LDX HUNGERCTR
BPL ICON12A
LDX #0
STX HUNGERCTR     ; erst auf null heben
ICON12A LDX ENDURANCE
BEQ ICON12F
ASL               ; dann erst verdoppeln
ICON12F CLC
ADC HUNGERCTR
```

Der angesammelte Hunger wird auf null gehoben, **bevor** der Nährwert
dazukommt. Wer zwölf Stunden gehungert hat, ißt sie nicht mit einer Schale
Reis weg. Und die Ausdauer verdoppelt den Nährwert, nicht die Grenze —
`ENDUPTR` steht fest auf 24. Man kommt schneller an die Sättigung heran,
nicht weiter darüber hinaus.

Nach jedem Bissen geht es zurück in die Liste: `ICON12B` endet auf
`JMP ICON12E`.

### Suchen: was es absichtlich nicht findet

`ICON17` ruft `SEARCHEXE`, sieht sich aber nur vier der Antworten an —
Artefakt, Spruch, Landkarte, Statue. Städte, Tore, Schiffe und Pferde
ergeben „IHR FINDET NICHTS", obwohl dieselbe Routine sie findet. Das ist
kein Versehen: Diese Dinge betritt oder besteigt man mit dem Knopf, man
sucht sie nicht.

Ein Fund nebenbei: `MAP EQU 25` heißt in der Kacheltabelle der Autoren
**„Schriftrolle"**. Die zusammengerollte Landkarte, nicht eine ausgebreitete
Karte. Die Namen widersprechen sich nicht, sie beschreiben dasselbe Bild von
zwei Seiten.

Was hinter den Funden liegt, fehlt noch: Artefakt- und Spruchpositionen
(`ARTPOS` bei $9C00, `SPELLPOS` bei $9C28) stehen in keiner Datei, die wir
ausgelesen haben; die Weltkarte im Bitmapmodus und das Opfer an der Statue
sind eigene Stücke Arbeit. Das steht jetzt als **A40** bei den offenen
Fragen. Das Suchen selbst ist vollständig, es findet nur noch nichts außer
der Landkarte.

### Schlafen: eine Berichtigung am eigenen Code

`ICON18` läßt nur schlafen, wenn `SLEEPCTR` unter acht steht — auf Vorrat
schläft niemand. Beim Nachlesen von `ASLEEP` fiel mir auf, daß unsere
Erholungsregel seit Sitzung 21 eine Stunde zu streng war: Das Original
prüft `LDA HUNGERCTR / BMI`, also nur auf **negativ**. Bei null ist man
hungrig, aber noch nicht geschwächt, und bekommt seine drei Trefferpunkte.
Unser Code verlangte einen Zähler größer als null. Berichtigt, und der
Test, der das alte Verhalten festhielt, gleich mit.

Der Wachhund bringt den Satz „ABER EUER HUND WACHT" — und im Original
läuft der Schlaf dann zehnmal schneller ab (`LDA #4` statt `LDA #40` als
Wartezähler). Das ist reine Darstellung, am Ergebnis ändert der Hund
nichts.

### Geprüft

Die Klangmeldungen habe ich mitgeschnitten, indem ich `postMessage`
abgefangen habe: genau ein `{art:"melde",klang:9}` beim Öffnen des
Symbolmodus, keines beim Blättern, keines beim Abbrechen. Dann mit echter
Tastatur nachgefaßt, damit der Audiokontext aufwacht.

Im Spiel: Vorrat „PORTIONEN REIS 5 / SOJA-BOHNEN 3", zwei Bohnen gegessen
(Nährwert 6, Hunger von 2 auf 14), „MAMPF ... (GULP) !", zurück in der
Liste, Bohnen jetzt 1. Suchen auf freiem Feld: „IHR FINDET NICHTS". Auf der
Schriftrollen-Kachel in Tokoro Chian: „IHR FINDET / EINE LANDKARTE / VON
TOKORO CHIAN". Schlafen mit Hund: beide Sätze, dann „IHR WACHT AUF", und
beim zweiten Versuch „IHR SEID NICHT MÜDE".

340 Tests, keiner rot.

---

## Sitzung 22, vierzigster Teil — zwei Debug-Ausgaben entfernt

> „Die Kollisionsmeldung, und das Zeichen auf dem der Spieler steht sind
> debug ausgaben. die müssen weg"

Beide stammten aus den ersten Sitzungen, als die Schriftrolle noch das
einzige Fenster war, in dem ich sehen konnte, was die Bewegungsroutine
tat. Der Kachelname unter der Figur war meine Kontrolle beim Prüfen der
Geländebits, „KEIN DURCHKOMMEN" die Bestätigung, daß das Sperrbit greift.
Beides hat längst Tests, die es besser prüfen, und im Spiel stand damit bei
jedem Schritt ein Wort in der Rolle, das dort nie hingehörte.

Im Original ist die Rolle beim Gehen **still**. `MAPMOVE` schreibt nichts
hinein; was zuletzt dort stand, bleibt stehen, bis eine Handlung es
ersetzt. Nur das Schiff gibt beim Anstoßen einen Laut — aber keinen Text.

Ich habe das Feld `meldung` ganz aus dem `Schrittergebnis` genommen, statt
es nur nicht mehr auszugeben: Dann kann es auch nicht wieder
hereinrutschen. Mit ihm fielen die beiden anderen Gehmeldungen weg, die
derselben Bauzeit entstammten — „DA STEHT JEMAND IM WEG." und „HIER STEHT
JEMAND.". Der Schritt endet in diesen Fällen genauso wie im Original: Die
Figur dreht sich und bleibt stehen.

Geblieben ist der Hinweis „⟨Stadt⟩ — KNOPF ZUM BETRETEN", wenn man auf
einer Stadtkachel steht. Das ist keine Debug-Ausgabe, sondern eine
Bedienhilfe — aber auch sie ist eine Zutat von uns; das Original zeigt dort
nichts. Sie räumt sich jetzt selbst weg, sobald man die Kachel verläßt;
vorher hat das jeder Schritt von allein erledigt, weil er die Rolle ohnehin
überschrieb.

Beim Nachlesen gleich noch bestätigt, daß unsere Betretensmeldung richtig
ist: `CITYLOAD` gibt Text 7 aus, dann `MAINMTXT` Stück 4 „DEN ORT" und
dahinter `CITYNAME`.

Auf der Weltkarte gegen Wasser und Berge gerannt: Die Rolle zeigt
unverändert „NIPPON". 340 Tests, keiner rot.

### Der Knopf lag einen Druck zu spät

> „bei ‚stadt betreten' sollte dann nach dem Knopf auch die stadt betreten
> werden"

Richtig, und mein Fehler war ein feiner: Die Ortsprüfung aus `PLAYERC`
hatte ich zwar gebaut — `knopf.ts` bildet sie seit Sitzung 18 nach —, aber
an der falschen Stelle aufgerufen. Sie saß in `ausloesen()`, also **hinter**
dem Symbolmenü. Damit brauchte es zwei Drücke: einen, der das Menü
aufschlug, und einen zweiten, der es wieder zuschlug und die Stadt betrat.

Im Original steht die Prüfung davor:

```
PLAYERC   JSR SEARCHEXE
          BMI PLAYERCA      ; nichts gefunden → Symbolmenü
          BEQ PLAYERCB      ; Stadt → CITYLOAD
          CMP #1 ...        ; Tor → TELFIELD, usw.
PLAYERCA  JMP ICONMAIN
```

`ICONMAIN` — und damit `ICONIN` mit dem Gong — wird nur erreicht, wenn
`SEARCHEXE` nichts gefunden hat. Wer auf einer Stadt steht, betritt sie mit
einem Druck, und es bleibt still: Der Gong gehört dem Menü, nicht dem Knopf.

Die Prüfung ist jetzt eine eigene Funktion `knopf()`, die an der Leertaste
und am mittleren Kasten hängt; `ausloesen()` wendet nur noch das Symbol an.
Dasselbe gilt damit für Schiff und Pferd: Man steht darauf und drückt, statt
erst ein Symbol zu suchen. Daß man an Bord trotzdem ins Menü kommt, besorgen
`aufSchiffskachel()` und `aufPferdekachel()` — beide geben auf, sobald die
Gestalt nicht mehr zu Fuß ist.

Im Browser: auf Akuji gestellt, ein Druck, „IHR BETRETET AKUJI —
BAUMALLEE". In der Stadt öffnet die Leertaste weiterhin das Menü.
340 Tests, keiner rot.

### Zwei Zeilen weniger im Testmenü

> „Im cheat menü kannst du position 9 herausnehmen, das funktioniert,
> Hinweis auf Spielstand ebenfalls. das räumt ein wenig auf"

Punkt 9 war die Vorführung der Zahleneingabe aus der Schriftrolle. Sie war
nötig, solange `rolle.zahl` nirgends im Spiel vorkam und ich sie nur
losgelöst prüfen konnte. Seit dem Essen ist sie an der Stelle in Betrieb,
an der sie hingehört, und damit auch dort geprüft.

Der Wegweiser „SPIELSTAND: SYMBOL 7, DIE DISKETTE" stand da, weil
Speichern und Laden einmal auf F2 lagen und ich mir die alte Taste
abgewöhnen mußte. Auch das hat sich erledigt.

Beim Durchsehen fiel auf, daß Punkt 0 — Schiff und Pferd herbeiholen — in
[Werkzeuge.md](Dokumentation/Werkzeuge.md) nie eingetragen war. Jetzt
nachgetragen; dafür ist die Tabelle wieder vollständig.

Das Fenster hat damit sieben Zeilen statt neun. 339 Tests.

### Das Schiff gehört aufs Wasser

> „das schiff solltest du auf das nächste freie wasserfeld in der nähe des
> spielers setzen"

Der Punkt setzte das Schiff bisher auf die Stelle der Figur. Zum Prüfen der
Schiffsfahrt habe ich dabei immer an der Küste gestanden, so daß es nie
auffiel — stünde man im Binnenland, käme man zwar an Bord, aber keinen
Schritt weit: `PLPOSCMPB` läßt nur befahrbare Kacheln durch.

Die Suche geht ringweise nach außen, und innerhalb eines Kranzes
entscheidet die wirkliche Entfernung, damit nicht eine Ecke vor einer Seite
gewinnt. So landet das Schiff an der Küste vor den Füßen und nicht
irgendwo im Meer.

Dabei fiel eine Unterscheidung auf, die ich bisher nicht gebraucht hatte:
`BEFAHRBAR_WELT` (`PPCMPBDTA`) ist **weiter** als Wasser. Darin stehen auch
Burgen, Schlösser, der Schrein, der Einsiedler, Städte und das Dorf — weil
man sie **vom Wasser aus anläuft**. Zum Abstellen taugen sie nicht; man
käme nicht wieder los. Dafür gibt es jetzt `OFFENES_WASSER` mit den vier
Wasserkacheln, und ein Test hält beides auseinander.

Das Pferd steht nun auf dem ersten begehbaren Nachbarfeld statt stur auf
`spalte + 1` — das konnte Wasser oder Fels sein.

Im Browser: „SCHIFF 2 FELDER ENTFERNT, PFERD DANEBEN.", hingelaufen, ein
Druck, „IHR BETRETET EUER SCHIFF", und es fährt. 344 Tests.

---

## Sitzung 22, einundvierzigster Teil — was das Gelände mit dem Wanderer macht

> „analysiere bitte ob bestimmte zeichen auf denen der spieler geht, effekte
> auf ihn haben (schaden, krankheiten, etc)"

Das war offene Frage **A36**, seit Sitzung 19 halb beantwortet. Jetzt ist sie
ganz beantwortet — und A35 zur Hälfte gleich mit.

### Der fehlende Schlüssel lag in den Zeichensatzdaten

Woran es bisher scheiterte: `ZSKOLDAT` liegt bei `$0370` und ist nirgends im
Quelltext aufgeschrieben, sondern wird von Diskette geladen. Diesmal habe ich
nachgesehen, **wohin**: `ZSDATCPY` holt zehn Blöcke ab Spur 35 Sektor 6 nach
`TEXTRAM` und verteilt sie auf `ZS1FARBDT` ($0200), `ZSANIDAT` ($0300) und den
Zeichensatz. `ZSKOLDAT` liegt mit `$0370` **mitten in** `ZSANIDAT` — also im
zweiten Block, 112 Byte hinein. Dieselbe Ladung, aus der wir längst Farben und
Animationen beziehen. Ein Zweizeiler, und die Tabelle lag da.

Nur sechs Geländearten wirken überhaupt, die übrigen 51 Kacheln sind
folgenlos: Wasser, Sumpf, drei Strömungen, Feuer und das Nichts. Sparsam —
und genau deshalb wirksam.

### Die Namen der Autoren waren die ganze Zeit die Antwort

Dreimal hat sich die Kacheltabelle als besser lesbar erwiesen als der Code:

- **„Wasser o/l/r"** heißt nicht „oben/links/rechts" als Bildvariante,
  sondern **Strömung in diese Richtung**. Eine nach Süden gibt es nicht —
  `SOGFLG` kennt nur 0, 2 und 3.
- Artefakt-Bit 6 schützt vor Krankheit; es ist der **Ring von Igaku**.
  *Igaku* (医学) heißt Medizin.
- Artefakt-Bit 5 schützt vor Feuer; es ist das **Amulett von Hi**.
  *Hi* (火) heißt Feuer.

Wer japanisch kann, hätte die Schutzwirkungen aus der Artefaktliste ablesen
können, ohne eine Zeile Assembler zu lesen.

### Drei Dinge, die ich falsch erwartet hatte

**Erstens: Es trifft im Stehen.** Ich hatte eine Prüfung je Schritt erwartet,
wie das Handbuch es nahelegt („mit jedem Schritt"). Tatsächlich zählt
`POSCMPCTR` in `NMIROUT` herunter — **in derselben Zeile wie die Spieluhr**:

```
INC MINUTE
LDA POSCMPCTR
BEQ NMIROUTX
DEC POSCMPCTR
```

Alle zehn Spielminuten, ob man geht oder nicht. Im Feuer stehenbleiben kostet
genausoviel wie weitergehen.

**Zweitens: Es trifft doppelt.** `PLPCMPIN` wertet beide Kacheln unter der
Figur aus und nur dann einmal, wenn sie gleich sind. Zwischen zwei
verschiedenen Feuerkacheln verliert man **−6 TRE und −6 GES** statt −3. Das
folgt daraus, daß die Figur 24 Pixel breit ist.

**Drittens: Man stirbt nicht „im Kampf".** `CALCABI` springt bei
Trefferpunkten unter null nach `GAMEEND #3`, und das ist Stück 3 von
`GAMENDTXT` — „VOR ENTKRÄFTUNG". „IM KAMPF" ist Stück 2 und kommt von
woanders. Das Gelände hat seine eigene Todesursache. `VOID` hat noch eine:
„IM NICHTS".

### Die Furt

Die Rechnung in `PLKOL0` greift nur, wenn **beide** Kachelhälften das Bit
„unpassierbar" tragen — man muß ganz im Wasser stehen. Da Wasser gesperrt
ist, fragte ich mich, wie man überhaupt hineinkommt, und habe die Weltkarte
durchgezählt: Von 94.592 Wasserfeldern sind genau **zwanzig** begehbar. Und
sie liegen nicht verstreut, sondern bilden eine zusammenhängende Linie von
17/238 nach 24/247 — eine **Furt zwischen zwei Inseln**.

Wer kein Schiff hat, watet hinüber und bezahlt mit Stärke, Gesundheit und
Trefferpunkten. Es ist der einzige Ort der Welt, an dem das Schwimmen
überhaupt stattfindet. Zwanzig von Hand gesetzte Bits, und daraus wird eine
Entscheidung: Schiff kaufen oder Kraft lassen.

### Zwei Nebenbefunde

**Die Taktrate des Spiels.** `NMIDAT` lädt Timer A von CIA 2 mit `$EF42`
(61250), Timer B mit 8, und B zählt die Unterläufe von A. 61250 × 8 Takte
sind bei 985248 Hz rund **0,497 Sekunden**. Eine Spielminute ist eine halbe
Sekunde, ein Spieltag zwölf Minuten Echtzeit. Das steht quer zu unserer
Umsetzung, die eine Minute je **Schritt** zählt — ein Punkt, den wir uns
ansehen sollten.

**Der Cheat schaltet mehr ab als gedacht.** `PLPOSCMP` steigt bei
`PLKOLLFL = 0` sofort aus. Wer die Kollisionen abschaltet, schaltet damit
**alle Geländewirkungen** ab — in unserem Testmenü genauso, weil wir die
Prüfung an derselben Stelle führen. Das war Zufall, aber der richtige.

Alles in [Zustaende.md](Dokumentation/Zustaende.md), Abschnitt 5a, mit
Tabellen und Quelltextauszügen. Umgesetzt ist davon noch **nichts** — das
wäre der nächste Schritt.

---

## Sitzung 22, zweiundvierzigster Teil — das Gelände wirkt, und ein alter Fehler

> „ja, ausserdem kann ich nirgends vom schiff absteigen. überall wird gesagt,
> es geht nicht"

### Der Fehler war ein Denkfehler, kein Tippfehler

Unsere Prüfung lautete: Ist das Feld unter dem Schiff begehbar? Das ist es
**nie** — Schiffe stehen im Wasser, und Wasser trägt das Sperrbit.
Aussteigen war damit überall unmöglich, in jeder Lage, von Anfang an.

Das Original prüft etwas ganz anderes. `RIGHTPOS` sieht gar nicht auf die
Kachel:

```
RIGHTPOS  LDA MAPCX128
          CLC
          ADC ATTACKSPA
          LSR
          PHP              ; Carry = Bit 0: steht es halb daneben?
```

Es verlangt, daß Schiff und Figur **genau auf dem Kachelraster** stehen,
nicht zwischen zwei Feldern. Das Original scrollt pixelweise und kann
dazwischen landen; wir bewegen uns von Feld zu Feld und sind immer
ausgerichtet. Die Bedingung ist bei uns also stets erfüllt.

Ich habe den Parameter stehenlassen statt ihn zu streichen, mit der Stelle
aus dem Original im Kommentar. Sonst verschwindet die Spur, und in fünf
Sitzungen fragt sich jemand, warum wir hier nichts prüfen.

**Ein Folgefall fiel dabei auf:** Wer ein *fremdes* Schiff verläßt, stünde
bei uns im gesperrten Wasser — im Original schreibt `CHRONMAP` die
Schiffskachel für beide Fälle, nur `MYSHIPSET` unterbleibt. Das Original
schreibt dabei in die Kartendaten im RAM, so daß ein versetztes fremdes
Schiff beim nächsten Nachladen des Blocks wieder verschwindet. Das ist
Speichersparsamkeit, kein Entwurf; wir merken uns die Stelle stattdessen in
drei Feldern.

### Die Geländewirkung

Umgesetzt wie in Abschnitt 5a beschrieben, in `gelaende.ts` als reine
Rechnung mit 19 Tests. Drei Dinge waren zu entscheiden, sie stehen in
**E-023**.

Das Wichtigste: **Die Spieluhr läuft jetzt in Echtzeit**, nicht mehr pro
Schritt. Eine Spielminute ist eine halbe Sekunde, ein Spieltag zwölf
Minuten. Den Wert rechnen wir im Code aus den Timerwerten aus, statt ihn
hinzuschreiben — dann steht die Herleitung neben dem Ergebnis.

Dabei ein Fehler, den erst der Browser zeigte: Beide Taktzähler standen auf
null, und `jetzt` ist die Zeit seit dem Laden der Seite. Beim ersten Bild
holte die Schleife die ganze Zwischenzeit nach — wer im Feuer startete,
starb im ersten Bild. Jetzt werden die Zähler beim ersten Bild auf die Uhr
gesetzt. Danach kam der Tod nach drei Takten, wie es sich gehört.

Geprüft: ins Feuer gesetzt, gewartet, „IHR SEID / VOR ENTKRÄFTUNG /
VERSTORBEN. / VERSUCHT ES ERNEUT..." — in vier Zeilen, genau wie das
Original sie mit seinen Steuerbytes umbricht. Die Uhr stand nach sechs
Sekunden auf 14:12 und blieb im offenen Testmenü stehen, wie `ICONFLG` es
verlangt.

### Die Farbe des Feuers

> „Das Feuer und die fliessende Lava haben unterschiedliche Farben. Feuer
> bitte in dem Rot zeichnen, wie die Lava"

Nachgesehen: Auf der Diskette trägt der Herd das Byte `$88` (Farbe 8,
orange), die acht Lavakacheln `$22` (Farbe 2, rot). Unsere Darstellung gab
also das Original wieder — die Änderung ist eine bewußte Abweichung, und
als Autor entscheidet Thorsten Sommermann darüber.

Beim Umbauen kam ein Argument dazu, das ich vorher nicht hatte: **Das
Stadtfeuer war immer schon rot.** Kachel 33 im Stadtzeichensatz trägt
Farbe 2, mit denselben Einzelbildern wie das Geländefeuer. Der orange Herd
war die einzige Ausnahme in beiden Zeichensätzen. Jetzt brennt alles
gleich.

Zwei Tests sind dabei umgefallen, beide zu Recht. Einer prüfte, daß jede
Farbe unverändert von der Diskette kommt — er kennt jetzt die eine
Ausnahme. Der andere belegte, warum Gelände und Stadt eigene Bilderstreifen
brauchen, und begründete das mit der **Farbe**. Diese Begründung ist
hinfällig; der eigentliche Grund sind die verschiedenen Kachelnummern und
Zeichensätze, und so steht es jetzt da.

Die Änderung sitzt in `export.py` als eigene Funktion `feuerrot()`, nur für
die Landdiskette — im Stadtzeichensatz ist Kachel 18 ein Teppich und 19
eine Vase. Beim ersten Anlauf hatte ich das übersehen und dem Teppich die
Farbe der Vase gegeben; die Tests haben es gefangen.

364 Tests.

---

## Sitzung 22, dreiundvierzigster Teil — eine Berichtigung

> „das schiff nimmt schaden bei kollision? Analysiere es bitte"

Ja — und zwar mit Folgen. **Was in Sitzung 21 dazu in der Doku stand, war
falsch**, und das muß zuerst gesagt werden.

Dort stand: `SHPDAMCTR` werde nirgends gelesen, das Schiff gehe nie unter,
und die Reparatur für 300 Gold sei wirkungslos. Ich hatte das als
Negativbefund formuliert, mit der Begründung, es gebe kein `LDA
SHPDAMCTR`. Es gibt eines. Es steht in `SHIPCHK`, in der ersten Zeile.

Die Lehre ist unbequem genug, um sie aufzuschreiben: **Ein Negativbefund
ist nur so gut wie die Suche, die ihn stützt.** Ich hatte nach dem
Zählernamen gesucht und `SHPDAM` dabei nicht mitgenommen; eine Suche über
beide Namen zeigt `SHIPCHK` sofort. „Es gibt keine Stelle" ist die
gefährlichste Aussage in dieser Analyse, weil sie sich nicht beweisen,
sondern nur widerlegen läßt — und weil sie, einmal in der Doku, als
Tatsache weitergereicht wird. Sie hat in Sitzung 21 sogar A30 mitgefärbt,
wo seither stand, die Reparatur bleibe beim Schiff folgenlos.

### Was wirklich geschieht

Elf Stöße kosten eine Stufe, drei Stufen das Schiff. Dazwischen meldet es
sich jedes Mal: ABGENUTZT, BESCHÄDIGT, ZERSTÖRT — dieselben Wörter wie
für Waffe und Rüstung, aus demselben Textblock. Die Zahl dahinter ist 33
Stöße, wenn man es darauf anlegt.

Und dann kommt die Stelle, die das Ganze zusammenbindet. Beim Untergang
schreibt das Original `WASSER+64` unter die Figur — Wasser **mit**
Sperrbit. Man steht zu Fuß im tiefen Meer, und das ist genau die Lage,
die `PLKOL0` behandelt: schwimmen, Kraft verlieren, Land suchen. Der
Schiffbruch ist damit der eigentliche Grund, warum es `PLKOL0` überhaupt
gibt — die zwanzig begehbaren Wasserfelder der Furt sind der harmlose
Fall, dies ist der ernste.

Nebenbei löst sich ein zweites Rätsel aus Sitzung 21. In `LEAVESHIP`
stand ein Zweig `CMP #WASSER+64 / BEQ LSHIPXX`, den ich für tot hielt,
weil ihn nichts zu erreichen schien. Er wird von hier erreicht: Beim
Schiffbruch soll nicht „IHR VERLASST DAS SCHIFF" erscheinen, sondern „DAS
SCHIFF IST ZERSTÖRT". Zwei Befunde, die einzeln seltsam aussahen, ergeben
zusammen einen Satz.

### Umgesetzt

`schiffspruefung()` baut `SHIPCHK` nach, `gehen()` ruft es. Reparatur und
Kauf setzten beides schon richtig zurück — das war in Sitzung 21 bereits
richtig gebaut, nur falsch beschrieben.

Im Browser habe ich die erste Stufe gesehen: elfmal gegen die Küste
gefahren, dann „DAS SCHIFF IST ABGENUTZT". Den Untergang habe ich **nicht**
im Browser nachgespielt — die Rolle fängt beim Rammen die Tasten ab, und
meine Versuche, sie mit Enter oder Escape dazwischen loszuwerden, haben
teils den Iconmodus geöffnet, teils die Fahrt freigegeben. Die beiden
weiteren Stufen und das Sinken sind durch Tests gedeckt, nicht durch
Augenschein. Das ist der ehrliche Stand.

369 Tests.

---

## Sitzung 22, vierundvierzigster Teil — das Warten und die zehn Artefakte

> „nach Ausgabe bspw. Status oder suchen muss man noch mal mit dem Knopf
> raus, was unnötig ist"

Stimmt, und das Original macht es auch nicht so. `ICON5` und `ICON17`
rufen `PRSTRING` und kehren zurück — kein `WAITBUTTN`. Der Text bleibt in
der Rolle stehen, das Spiel läuft weiter. Die sechzehn `WAITBUTTN` im
ganzen Band stehen fast alle bei Händlern und bei der Ausrüstung, also
dort, wo gleich ein Menü nachkommt und den Text sonst sofort überschriebe.
Beim Essen wartet es sogar ausdrücklich (`ICON12C`), bevor es ins Menü
zurückgeht — sonst sähe man „MAMPF" nie.

Also eine zweite Art, die Rolle zu beschreiben: `melde()` statt `text()`.
Sie hält keine Tasten fest.

**Dabei kam ein alter Entwurfsfehler ans Licht.** Es gab zwei Textquellen:
die Rolle und daneben eine `meldung`-Variable, und der Bildschirm zeigte
die Rolle, wenn sie etwas hielt, sonst die Meldung. Das ging gut, solange
die Rolle immer nur kurz offen war. Mit `melde()` hätte eine stehende
Meldung jede spätere verdeckt. Statt die Vorrangregel zu verfeinern, habe
ich die zweite Quelle abgeschafft: Die Rolle hält jetzt allen Text, 35
Zuweisungen sind umgestellt, und `bild.ts` hat nur noch einen Zweig.

Ein Fehler steckte noch darin: Die Szene bekam die Rolle nur bei
`rolle.offen`, und eine Meldung ist nicht „offen". Die Rolle blieb leer.
`beschrieben` ist jetzt die Frage fürs Zeichnen, `offen` die für die
Tasten — zwei Fragen, die vorher eine waren.

Geprüft: Status gewählt, er steht da, und im selben Augenblick läuft die
Figur weiter.

### „Hast Du alle Artefakte schon analysiert?"

Nein — und beim Nachsehen fand ich in der Doku gleich zwei falsche Sätze
aus Sitzung 20. Beide stammen daher, daß ich damals die **Autorentabelle**
gelesen hatte und nicht den Quelltext.

**Erstens** stand dort, die Artefakte 4, 5 und 6 müßten mit *Kajiboru*
geladen werden, weil sie sich nicht von selbst aufladen. Falsch: Der
Spruch lädt nur die ersten vier. Die drei haben keine Ladung, weil sie
keine brauchen — Amulett und Ring wirken ununterbrochen, die drei Räder
im Augenblick des Findens. Eine Null in der Tabelle heißt nicht „schwer zu
laden", sondern „kein Verbrauchsgegenstand". Ich hatte die Null gesehen
und eine Geschichte dazu erfunden, die gut klang.

**Zweitens** stand „Stein von Toshi: 1× am Tag". Es sind fünf. Die Eins
gehört der Perle von Ki.

### Was wirklich dasteht

Die zehn zerfallen sauber in drei Gruppen. **Vier** sind Werkzeuge unter
Symbol 15: Der Stein nimmt den Sichtschatten, die Perle räumt alle acht
Gegnerplätze leer, die Flöte zeigt zur nächsten Stadt, der Spiegel sagt,
wo man ist. **Die Kristallkugel** hat ein eigenes Symbol, den Teleport,
zählt aber aus demselben Vorrat. **Zwei** wirken, ohne daß man sie
anfaßt — Amulett und Ring werden mitten in der Geländeprüfung abgefragt,
genau dort, wo Feuer und Sumpf wehtun. **Das Spruchbuch** ist ein
Schlüssel: Ohne es verfällt jede gefundene Schriftrolle, und das Symbol
„Spruch wählen" bleibt dunkel. **Die drei Räder und die Inschrift** sind
Rätselteile; die Räder wandern nicht einmal ins Gepäck, sondern stellen
beim Finden die Zeit.

Die Preise des Aufladens verraten die Absicht der Autoren besser als jede
Beschreibung: Flöte 4, Stein 10, Spiegel 10, **Perle 30**. Wer ein Feld
leerräumen will, zahlt das Siebenfache dessen, was ein Wegweiser kostet.
Und über fünf Ladungen geht nichts, auch nicht mit Magie — der Spruch ist
ein Notvorrat, kein Ersatz für den Morgen.

Als nächstes das Zaubern.

---

## Sitzung 22, fünfundvierzigster Teil — zaubern

> „zaubern umsetzen"

### Was der Quelltext hergab

Das Entscheidende zuerst: **Zaubern ist zweistufig**, und das ist kein
Umweg. `ICON8` wählt den Spruch und merkt ihn in `MOMSPELL`, `ICON9`
führt aus, was dort liegt. Wer im Kampf steht, hat längst gewählt und
braucht einen Druck. Zwei Symbole für eine Handlung sehen nach
Umständlichkeit aus, bis man sieht, wofür sie gedacht sind.

Die Kostentabelle `ICON9DAT` hat eine Eigenheit, die ich fast falsch
gelesen hätte: Drei Sprüche tragen dort **255**. Das sieht nach
„unbezahlbar" aus, heißt aber „der Preis steht noch nicht fest" —
`BMI ICON9A` überspringt den Abzug, und der Spruch rechnet selbst.
*Yukuri* kennt den Preis erst nach der Stundenzahl, *Kajiboru* erst nach
dem Artefakt, *Tsuranuku* erst nach der Kachel.

**Keine Wirkung übersteht die volle Stunde.** `CLOCKE0` ruft `SPELLSOFF`
als letztes seiner sechs Geschäfte. Darum setzen *Kamban*, *Mosha* und
*Kyofu* als letzte Handlung `MINUTE` auf null: So bekommen sie eine ganze
Stunde statt des Restes der laufenden. Ein Schild, um 10:59 gesprochen,
hielte sonst eine Minute. Das ist eine dieser Stellen, wo eine einzelne
Zeile — `LDA #0 / STA MINUTE` — erst Sinn ergibt, wenn man weiß, was
dreißig Zeilen weiter steht.

### Die schönste Tabelle des Tages

`ZSCASTDAT` liegt vierzig Byte hinter `ZSKOLDAT`, im selben Block von
Spur 35, Sektor 7. Sie sagt, was es kostet, durch eine Kachel zu gehen:

Land 5, Sumpf und Feuer 10, Bäume 15, Berge und Wald 20, **Gebäude 40**,
**Fuji 45**, Wasser 255.

Das ist eine Aussage über die Welt, nicht nur eine Preisliste. Durch den
heiligen Berg zu gehen kostet am meisten. Gebaute Mauern kosten mehr als
gewachsener Fels. Und durch Wasser führt kein Spruch — 255 ist mehr, als
ein Mensch je an Weisheit hat, also schlägt der Abzug dort immer fehl.
Die Autoren haben „unmöglich" nicht als Sonderfall programmiert, sondern
als Preis, den niemand zahlen kann. Das ist eleganter.

Und: **Freigegeben wird eine Kachelart, kein Feld.** `FREECHK` vergleicht
die Nummer. Wer sich durch den Berg zaubert, kommt vier Schritte weit
durch *Berge* — ein ganzes Massiv, wenn es sich trifft. Betritt er etwas
anderes, erlischt die Freigabe sofort, auch mit Schritten übrig.
Derselbe Mechanismus trägt das Schwimmen.

### Beim Bauen aufgeräumt

Vier Testdateien trugen denselben Startcharakter wortgleich; jede
Erweiterung von `Charakter` verlangte vier gleiche Änderungen, und heute
wäre es die dritte gewesen. Jetzt steht er einmal in `test/helfer.ts`.

Dabei zeigte sich, daß die vier eben **nicht** gleich waren: In
`gelaende.test.ts` hatte die Widerstandskraft 20 statt 10 gestanden, und
drei Tests fielen um. Zwei Dateien, die gleich aussehen, sind nicht
dieselbe Datei — das ist genau der Grund, sie zusammenzulegen, und
zugleich der Grund, dabei die Tests laufen zu lassen.

Der Helfer nimmt jetzt Abweichungen an: `held({ widerstand: 20 })`.

### Geprüft

Im Browser: Spruch gewählt („IHR WÄHLT DEN SPRUCH / NAOSU / ER IST
BEREIT"), *Yukuri* gezaubert, fünf Stunden eingegeben — die Uhr sprang
von 15:22 auf 20:36. Dann *Naosu* dreimal hintereinander: zweimal
geheilt, beim dritten Mal „IHR SEID ZU SCHWACH". Der Startcharakter hat
eben nur zwölf Punkte Weisheit.

Ein Zwischenschritt war irreführend: Ich hatte dem Testpunkt zunächst 200
Weisheit gegeben, und der Balken blieb voll, weil er bei 48 deckelt
(`BALKEN_HOECHSTWERT`). Es sah aus, als würde nichts abgezogen. Der
Testpunkt setzt die Weisheit jetzt nur auf ihren eigenen Höchstwert —
ehrlicher und sichtbarer.

**Was noch nicht wirkt:** *Mukeru* kippt im Original `SMTYP` Bit 6, den
Merker, den `ICON1` beim Angreifen setzt. Solange der Kampf ruht, führen
wir keinen solchen Merker; der Spruch meldet das. Ebenso bleiben
*Kamban*, *Kyofu* und *Mosha* vorerst Merker ohne sichtbare Folge — sie
gehören in den Kampf.

393 Tests.

## Teil 46 — Die letzten acht Symbole

> „jetzt die restlichen icons durchgehen"

Von zwanzig fehlten noch acht: Meditieren, Schwimmen, Teleport,
Infravision, Gold sammeln, Benutzen, Verstecken, Öffnen. Angreifen bleibt
liegen, solange der Kampf ruht.

### Zwei Symbole brauchten etwas, das es nicht gab

Gold sammeln und Öffnen **ändern die Karte** — der Beutel verschwindet, die
Tür verliert ihre Sperre. Im Original ist das ein `STA (ZPA),Y`, bei uns gab
es dafür keine Stelle: `Bytekarte` konnte lesen und sonst nichts. Also eine
Schreibmethode, und weil `KarteMitSchiff` sich davorschiebt, dort gleich
mit: Geschrieben wird in die echte Karte, nicht auf das Schiff.

Dabei fiel ein Unterschied auf, den wir nicht wegmachen können und auch
nicht sollten. Das Original schreibt in den Kartenblock im Arbeitsspeicher,
und der wird neu geladen, sobald man die Gegend verläßt. Ein gehobener
Goldbeutel liegt beim Zurückkommen wieder da. Das ist kein Entwurf, sondern
Speichersparsamkeit von 1986 — es gab keinen Platz, sich zu merken, welche
Beutel schon gehoben sind. Bei uns bleibt er weg, solange die Stadt offen
ist. Ich habe den Unterschied an der Methode notiert, statt ihn
nachzubauen.

### Was die acht wirklich tun

Die meisten sind kleiner, als ihr Name verspricht.

**Schwimmen** ist keine eigene Mechanik: Es setzt `FREECHR` auf Wasser und
`FREECTR` auf 255 — dieselbe Durchdringung, die der Spruch *Mokutaku*
benutzt, nur ohne Zähler. Es hält, bis man etwas anderes betritt.

**Verstecken** war der schönste Fund. `ICON19` legt **`RANDOM`** in
`HIDEFLG`, und gelesen wird später nur Bit 7. Das Verstecken gelingt also
in der Hälfte der Fälle — und der Spieler erfährt nie, in welcher er ist.
Die Meldung sagt „IHR VERSUCHT EUCH ZU VERSTECKEN", und das ist wörtlich
gemeint. Ein Zufall, der als Zustand getarnt im Speicher liegt.

**Gold sammeln** sieht auf das Feld, auf dem man **steht**, nicht auf das
davor — `RAMPOS` ohne `RIGHTPOS`. Man läuft über den Beutel und hebt ihn
dann. Zehn bis dreiundsiebzig Stücke, nie mehr.

**Meditieren** kostet das Weihrauchstäbchen **bedingungslos**: `DEC
INCENSE` steht als erstes, vor jeder Prüfung. Wer an der falschen Stelle
betet, hat es trotzdem verbraucht.

### Die sechs Zeitberge sind ein Zeiträtsel

`ICON6` führt außerhalb der Stadt zu `ICON6BDAT`, und erst beim Nachbauen
wurde klar, was diese Tabelle bedeutet. Jeder der sechs Berge hat **ein
einziges Datum**, an dem er sich weihen läßt: der 24.12.560, der 7.7.777,
der 1.1.512. Das Spiel beginnt im Jahr 682. Niemand kommt je an diese Tage
heran — es sei denn über *Yukuri*, der die Zeit vorstellt, und die drei
Räder aus Stein, die sie setzen.

Die sechs Berge sind damit kein Suchrätsel. Man findet sie leicht; man
steht davor und bekommt „IHR SEID AM RICHTIGEN ORT ZUR FALSCHEN ZEIT". Das
Rätsel ist nicht, wo sie liegen, sondern wann.

Über der Tabelle steht der Kommentar der Autoren: `;MONAT UND TAG MINUS 1`.
Die Positionen selbst kommen aus `DPOSRAM`, das wir noch nicht aus den
Disketten haben — ich habe die Werte aus der Tabelle der Autoren genommen,
deren Datumsangaben der Quelltext Byte für Byte bestätigt (Sitzung 20).
`DPOSRAM` steht jetzt neben `ARTPOS` und `SPELLPOS` in A40.

### Der Morgen, der `SUNSET` heißt

Beim Einhängen der Artefaktladungen fiel die Routine auf, die sie füllt.
Sie heißt `SUNSET` und läuft um **vier Uhr morgens**, bei Sonnenaufgang.
Ein Überbleibsel aus der Entwicklung, das die Autoren stehenließen und das
nun seit vierzig Jahren das Gegenteil von dem heißt, was es tut.

Sie füllt die Weisheit auf und lädt die Artefakte — es sei denn, ein Fluch
liegt an: `LDA CURSES / AND #8 / BNE SUNSETX`. Dann bringt der Morgen
nichts. Das Auffüllen setzt die Ladung übrigens nicht, es hebt sie nur auf
den Grundwert; was *Kajiboru* darüber hinaus hineingelegt hat, bleibt.

### Im Browser

Teleport nach 200/400 brachte die Figur nach 100/200 — die Eingabe zählt in
halben Kacheln, die Karte in ganzen. Der Spiegel der Erde meldete daraufhin
„200 / 400", also wieder fein. Die Flöte zeigte „TOKORO CHIAN / IM OSTEN",
und die Stadt liegt tatsächlich siebenundzwanzig Felder östlich.

Der Goldbeutel in der zweiten Stadt gab fünfzehn Stücke. Beim zweiten
Versuch auf derselben Stelle: „HIER IST NICHTS" — die Kachel ist wirklich
überschrieben.

413 Tests.

## Teil 47 — Das Suchen findet etwas

> „ja" — die Fundorte aus dem Editor in die Spieldaten überführen.

Die Tabellen lagen schon seit Sitzung 20 im Haus, nur an der falschen
Stelle gesucht: `ARTPOS` und `SPELLPOS` stehen in `Editor1b/artefpos`,
einer Datei des **Editors**, die nach `$1400` assembliert und erst im
Spiel nach `$9C00` geladen wird. Unter den Spieldateien konnte sie
niemand finden.

Beim Einbauen stellte sich heraus, daß `export.py` den Parser längst
hatte — `ortspositionen()` las seit langem die Städte und Tore aus
`citypos`, mit derselben Vier-Byte-Regel. Ich hatte einen zweiten daneben
gebaut und dabei den vorhandenen `dat_bytes` überschrieben, worauf der
alte Aufrufer brach. Die Lehre ist die gewohnte: erst sehen, was da ist.
Jetzt teilen sich beide Tabellenleser eine Funktion.

### Drei Artefakte liegen nirgends

Bei drei der zehn Einträge trägt das vierte Byte eine 255, und `MECHKB`
springt mit `BMI` darüber hinweg. Ihre Bytes — `0,0,15,255`,
`90,94,9,255`, `114,51,21,255` — sehen nicht nach gesetzten Platzhaltern
aus, sondern nach **Resten**: Der Editor hat dort nie etwas eingetragen,
und was im Speicher stand, blieb stehen. Daß es trotzdem richtig wirkt,
ist Zufall mit System — was nie gesetzt wurde, hat ein hohes High-Byte.

Die zehn Spruchorte sind dagegen alle gesetzt.

### Drei Eigenheiten des Suchens

Beim Nachlesen von `ICON17` kamen drei Dinge heraus, die den Befehl
größer machen, als er aussieht.

**Die drei Räder aus Stein sind kein Fund**, sondern eine Uhr. `CPX #4 /
JMP TIMESET` — man hebt sie nicht auf, man stellt an ihnen das Datum. Das
ist der einzige Weg zu den sechs Zeitbergen, und er liegt an einer
einzigen Stelle der Karte. Damit schließt sich der Kreis von gestern: Die
Berge sind nicht nur ein Zeiträtsel, sie haben auch genau einen
Schlüssel.

**Die Inschrift darf man mehrfach lesen** — `CPY #9 / BCC` läßt allein
Nummer 9 durch, wenn sie schon im Besitz ist.

**Ohne Spruchbuch bleibt das Pergament unlesbar.** Man bekommt „ETWAS,
ABER IHR KÖNNT ES NOCH NICHT BENUTZEN": Der Fundort ist verraten, der
Spruch aber nicht gelernt. Man muß wiederkommen. Das ist eine freundliche
Lösung — sie bestraft nicht, sie merkt sich.

### Gerade und ungerade

Eine Beobachtung, für die ich keine Erklärung habe: Alle zwanzig
Artefakt- und Spruchorte haben ein gerades X, alle sechs Zeitberge ein
ungerades. Die Städte sind gemischt. In halben Feldern liegen die Berge
also eine halbe Kachel neben allem anderen. Für uns ändert das nichts —
wir rechnen in ganzen Kacheln —, aber es sieht nach Absicht aus. Notiert,
nicht erklärt.

### Im Browser

Auf 262/211 gesucht: „IHR FINDET / EIN ARTEFAKT / DIE PERLE VON KI", und
das Symbol „Benutzen" erschien im selben Augenblick in der Reihe. Noch
einmal gesucht: „IHR FINDET NICHTS". Auf 44/239, ohne Spruchbuch: „IHR
FINDET / ETWAS, ABER / IHR KÖNNT ES NOCH / NICHT BENUTZEN".

422 Tests.

## Teil 48 — Das Alter als Währung

> „timeset umsetzen"

`TIMESET` sah nach einer Eingabemaske aus und war das Gegenteil: der
Mechanismus, um den herum das halbe Spiel gebaut ist.

### Zwölf Zeilen, die alles ändern

Nach den drei Eingaben steht eine Rechnung, die ich erst beim dritten
Lesen verstanden habe. Vor der Eingabe sichert das Spiel das
**Geburtsjahr** (`JAHR − AGE`). Nach der Eingabe rechnet es das Alter neu:
neues Jahr minus Geburtsjahr. Wer zurückspringt, wird jünger; wer
vorspringt, älter. Und wer vor die eigene Geburt will oder über die
achtzig hinaus, stirbt — `GAMEEND #5`, „IHR SEID IM LAUFE DER ZEIT
VERSTORBEN."

Das Geburtsjahr ist die einzige Größe, die ein Zeitsprung nicht anrührt.
Daran hängt alles.

### Die Rechnung, die ein Rätsel ist

Ein Zwanzigjähriger im Jahr 682 ist 662 geboren und kommt an die Jahre
662 bis 741. Von den sechs Zeitbergen liegt darin **genau einer**:
Dungeon of Fire, 31.12.682.

Gestern hatte ich geschrieben, die Berge seien ein Zeiträtsel. Das war
noch zu freundlich. Sie sind ein Rätsel über das eigene Alter — und die
Lösung steht an zwei Stellen, die bisher wie Beiwerk aussahen:

- **`TELFAGE`**: Jedes Zeittor altert um null bis sieben Jahre, *ohne daß
  das Datum vorrückt*. Das schiebt das Geburtsjahr zurück und öffnet die
  Vergangenheit.
- **`SHOP12R3`**: Der Jungbrunnen verjüngt um zehn Jahre, nie unter
  zwanzig. Das schiebt es vor und öffnet die Zukunft.

Wer nach 635 will, muß erst alt werden. Wer nach 777 will, muß erst
springen, dann verjüngen, dann wieder springen — fünfmal, denn jeder
Zyklus bringt nur neunundfünfzig Jahre (79 minus 20).

Damit ist kein Berg unerreichbar, aber jeder kostet Lebenszeit. Das Alter
ist in diesem Spiel keine Anzeige, sondern eine Währung — dieselbe, mit
der man beim Händler bezahlt. Ich habe im Projekt noch nichts gefunden,
das so dicht gebaut ist.

Beim Testen fiel mir das selbst auf die Füße: Mein erster Kettentest
rechnete mit siebzig Jahren je Zyklus und scheiterte. Es sind
neunundfünfzig. Der Test sagt das jetzt so.

### Kleinigkeiten

Zwei Dinge wollte ich „berichtigen" und habe vorher nachgesehen, was gut
war. Die Zahleneingabe zeigt fünf Stellen, obwohl das Jahr nur vier
braucht — aber `NINPUT` hat im Original fünf, und `TIMSETDTA` ist nur die
Obergrenze, nicht die Stellenzahl. Und `WOLLT IHR WIRKLICH ?` stand schon
in `ausruestung.ts`; eine zweite Konstante wäre eine Lüge über die
Herkunft gewesen.

Einen echten Fehler gab es: Bei Tag 0 brach meine Fassung ab, statt noch
einmal zu fragen. `TIMESETB TAY / BEQ TIMESETD` springt zurück auf
dieselbe Stelle. Jetzt auch bei uns.

Beim Anlegen von `zeit.ts` habe ich die vorhandene Datei überschrieben —
sie hieß schon so und hielt die Zeitanzeige. Aus git zurückgeholt und
angehängt. Dasselbe Muster wie gestern bei `dat_bytes`: erst sehen, was
da ist.

### Im Browser

Auf 139/19 gesucht: „DREI RÄDER AUS STEIN — JA / NEIN". Jahr 700, Monat
TIGER, Tag 15, bestätigt: „SO SEI ES". Der Status sagte danach
**ALTER : 38** — 700 minus 662, auf den Punkt.

Dann dasselbe mit dem Jahr 650, vor der Geburt: „IHR SEID IM LAUFE / DER
ZEIT / VERSTORBEN. / VERSUCHT ES ERNEUT..."

435 Tests.

## Teil 49 — Der Kampf schreibt nichts

> „was jetzt?" — und auf die Auswahl hin: der Kampf.

In Sitzung 15 hatten wir ihn abgeschaltet. `kampf.ts` war seitdem
gebaut und getestet, aber `KAMPF_AKTIV` stand auf `false`, und die
Meldungen, die ich damals hineingeschrieben hatte, waren erfunden:
„DANEBEN.", „TREFFER.", „X FÄLLT."

### Das Original sagt nichts

Beim Nachsehen, wie diese Sätze im Original lauten, fand ich: Es gibt
sie nicht. Keine Trefferzeile in `TEXTE.asm`, nirgends. Eine Suche über
`TREFFER`, `DANEBEN`, `VERFEHLT`, `GETROFFEN` ergibt nichts.

Statt dessen: Der Gegner verliert Trefferpunkte, und wenn er fällt,
schaltet `SPRITEOFF` sein Sprite aus — er verschwindet. Trifft es den
Spieler, setzt `CALCDAM` nur `BALKENFLG`, und der Balken wird neu
gezeichnet.

Man sieht den Kampf und hört ihn. Lesen muß man ihn nicht.

Das ist eine Gestaltungsentscheidung, keine Auslassung — und eine, die
ich ohne das Nachsehen zerstört hätte. Meine erfundenen Meldungen hätten
den Kampf in eine Textausgabe verwandelt, wo er eine Bewegung ist.

### Vier Klänge, wo einer gereicht hätte

`SHOTSND EQU SHOTDAT+80`: zwanzig Bytes, eines je Waffe. Als ich sie
auslas, standen sie Zeile für Zeile neben den Namen:

Tanto, Kama, Katana → 1 (KLING). Shuriken → 2. Han-Kyu → 3 (PFEIL).
Bo-Stab, Nunchaku, Sasumata → 0 (HIEB).

Das bestätigt nebenbei die Klangnamen, die wir in Sitzung 20 nach Gehör
vergeben hatten. Und es erklärt, warum es vier Kampfklänge gibt: Der
Klang **ist** die Rückmeldung. Wer weiß, wie sein Katana klingt, hört den
Unterschied zwischen Treffer und Fehlschlag nicht — aber er hört, daß er
zugeschlagen hat.

Auch die Gegner greifen mit Waffen aus derselben Tabelle an (`SETHIT`
holt `SHOTSND` über `SMWEAPON AND 31`). Ein Tiger „führt" eine Waffe.

### Zwei Sparsamkeiten

„IHR KÄMPFT MIT" plus `NTEXTTXT` Stück 19 — „ NIEMANDEM" — ergibt einen
Satz, ohne daß ein eigener Text nötig wäre. Dasselbe Muster wie
`DOORSTAT` in `TIMESET`, das als Zwischenspeicher für das Datum
herhalten muß. Wo wir heute eine Konstante anlegen würden, haben die
Autoren etwas Vorhandenes zweckentfremdet.

### Und das Gold nur zu Fuß

`LDA SHAPE / BNE ICON2C` überspringt die Beute, wer reitet oder segelt.
Die Erfahrung bleibt. Keine Strafe, sondern eine Beobachtung: Man kann
nicht gleichzeitig reiten und sich bücken.

### Im Browser

Nach zwanzig Schritten standen drei Gegner da. „IHR KÄMPFT MIT / BUSHI /
SCHLANGE / PRIESTER". Nach acht Hieben waren zwei davon verschwunden —
und beim neunten lag ich selbst: „IHR SEID IM KAMPF / VERSTORBEN. /
VERSUCHT ES ERNEUT...", die Balken links sichtbar kürzer.

Im zweiten Anlauf den Kampf früh verlassen: „IHR ERHALTET / 0
GOLDSTÜCKE / 0 ERFAHRUNGSPUNKTE". Der Lohn steht, auch wenn er diesmal
keiner war.

Damit sind alle zwanzig Symbole gebaut.

442 Tests.

## Teil 50 — Ein Byte, zwei Wirkungen

> „die kampfsprüche im kampf testen"

Vier Sprüche greifen in den Kampf ein: *Kamban* (Schild), *Mukeru*
(Wenden), *Mosha* (Spiegelbild) und *Kyofu* (Furcht). Drei davon setzten
bei uns nur ein Flag, das nirgends gelesen wurde — solange der Kampf
ruhte, war das nicht aufgefallen.

### `SETATTACK` war die offene Frage A35

Beim Nachsehen, wo `FEARFLG` und `MIRRORFLG` wirken, landete ich mitten
in `SETATTACK` — der Routine, die seit Sitzung 14 als offene Frage
dasteht. Sie entscheidet je Gegner, ob er zuschlägt oder sich bewegt, und
genau dort greifen die beiden Sprüche ein.

**`MIRRORFLG` ist kein Schalter, sondern ein Zeiger.** Es wird an
`SPRBITPOS` übergeben und sagt, welches Sprite das Ziel ist: sonst 0, die
Figur, nach *Mosha* aber 4 — das Trugbild. Kein Gegner weiß etwas von
einem Zauber, keiner bekommt ein neues Verhalten. Es wird nur das Ziel
umgehängt.

**`FEARFLG` wirkt zweimal.** Erst springt die Prüfung über den Angriff
hinweg, dann dreht ein `EOR FEARFLG` am Ende die Bewegungsrichtung. Zwei
Wirkungen aus einem Byte, und beide fallen beim Lesen fast nicht auf.

Und das Schönste steht in `PLRHIT`: Wer selbst zuschlägt, verliert sein
Trugbild. `STX MIRRORFLG` mit X=0, und das Ziel hängt zurück an der
eigenen Figur. Der Spruch schützt nur, solange man sich still verhält.

### Der Startcharakter kann nicht zaubern

Im Browser meldete jeder Spruch „IHR SEID ZU SCHWACH", auch nach dem
Testmenüpunkt. Die Ursache stand in `welt.json`: Der Startcharakter hat
**`wit: 0` und `maxWit: 0`**. Er kann überhaupt nicht zaubern, ehe er
Weisheit erwirbt — originalgetreu aus `chardat.beginner`.

Mein Testmenüpunkt setzte `wit = maxWit`, also null auf null. Gestern
hatte ich sogar einen Kommentar dazugeschrieben: „Die Weisheit nicht
aufblähen". Der Gedanke war richtig — ein künstlicher Höchstwert
verdeckt, was man sehen will —, nur gab der Punkt dadurch gar nichts.
Jetzt hebt er auch `maxWit`, auf 48, soviel der Balken faßt.

### Im Browser

*Mosha*: Nach dem Zaubern drei Schritte zur Seite — und da standen
**zwei identische Figuren**, die eigene und das Trugbild, das
stehenblieb, wo es entstanden war.

*Kyofu*: Erst angreifen, damit die drei Gegner feindlich werden („IHR
KÄMPFT MIT / PRIESTER / FLEDERMAUS / PRIESTER"), dann die Furcht. Fünf
Sekunden später war der Priester von der Bildmitte an den oberen Rand
gewandert, statt heranzukommen.

*Kamban* und *Mukeru* stehen in Tests: Der Schild fängt den Hieb ab, ehe
er gerechnet wird, und *Mukeru* weigert sich im Kampf wie in der Stadt.
Daß er sich weigert, ist selbst der Befund — wer schon angegriffen hat,
kann sich die Freundschaft nicht zurückzaubern.

450 Tests.

## Teil 51 — Der Tod war ein Stillstand

> „und jetzt?" → Neustart nach dem Tod

Seit der Kampf läuft, stirbt man wirklich. Bei uns blieb danach alles
stehen: Der Abschiedstext kam, und dann half nur noch das Neuladen der
Seite. Im Original geht es weiter.

### `GAMEEND` nimmt mehr mit, als ich dachte

Die Routine ist keine Textausgabe. Sie stoppt Klang und Nachladen, nimmt
die Durchdringung zurück, setzt die Gestalt auf null, schlägt den Gong —
und löscht die **acht Fertigkeiten** mit `LDX #7 / STA MOMABIL,X`. Wer
stirbt, verliert, was er gelernt hat: Ausdauer, Schwimmen, Verstecken,
Infravision, Zauberkunde.

Dann `WAITSTICK`, dann `WARMSTART`, dann das Hauptmenü:
„WILLKOMMEN IN NIPPON / ALTES SPIEL / NEUES SPIEL". Zwei Punkte und kein
dritter — `NMENUFLG` trägt hier kein Abbruchbit. Dafür habe ich der Rolle
ein `ohneAbbruch` gegeben, das auch die Schlußzeile wegläßt.

### Der Fluch, der den Zeichensatz vertauscht

Beim Lesen von `GAMEENDIN` fiel ein Nebenzweig auf: Trägt man `CURSES`
Bit 2, lädt das Spielende erst noch Spur 34, Sektor 8 nach `ZSRAM2` — das
Zeichensatz-RAM. Der Blick auf `SHOP14R2` bestätigte es: Dieser Fluch
**vertauscht den Zeichensatz**, und zum Spielende wird der richtige
zurückgeholt, damit der Abschied lesbar bleibt. Damit sind alle vier
Flüche beieinander.

### Zwei eigene Fehler

Erst fror der Browser ein. Meine `for(;;)`-Schleife im Hauptmenü rief
`rolle.menue` und sprang bei allem außer „gewählt" per `continue` zurück
— und `menue` ruft als erstes `abbrechen`, das ein wartendes Versprechen
sofort auflöst. Eine Schleife ohne Pause, und der Renderer stand. Der Tab
war nicht mehr zu retten.

Dann fand ich beim Prüfen die zweite Lücke, diesmal eine im Entwurf: Wer
„ALTES SPIEL" wählte und das Ladefenster dann mit Esc verließ, spielte
mit dem toten Charakter weiter. Das Original kennt das nicht —
`MAINMENUB` endet auf `BCS MAINMENU`, und an der Wahl führt kein Weg
vorbei. Jetzt bei uns auch nicht.

### Geprüft

Testmenü „T STERBEN" ist dazugekommen; ohne den Punkt müßte man sich für
jede Probe erschlagen lassen. Der Weg: Tod („IHR SEID IM KAMPF /
VERSTORBEN. / VERSUCHT ES ERNEUT..."), Knopf, Hauptmenü mit genau zwei
Punkten, Esc ohne Wirkung, „NEUES SPIEL", Rückfrage „WOLLT IHR
WIRKLICH ?", dann der Status: **ALTER 20, STAND ETA, WAFFE KEINE**. Der
Startcharakter steht.

456 Tests.

## Teil 52 — Das Alter als Währung, jetzt begehbar

> „die zeitkette schließen"

In der Doku stand seit Sitzung 21 der Satz, die Zeitberg-Kette sei
„gerechnet, nicht gespielt". Der Jungbrunnen war gebaut, `TIMESET` auch
— aber die Tore fehlten ganz, und damit das Stück, das Alter überhaupt
erst kostet.

### Zwei Felder, nicht eines

Ich hatte in der Doku von „Zeittoren" geschrieben. Der Quelltext kennt
zwei verschiedene Dinge, und `SEARCHEXE` unterscheidet sie: `TELFIELD`
für die dreizehn **Tore der Weltkarte**, `MAGFIELD` für das **magische
Feld** einer Stadt. Beide enden auf `JMP TELFAGE`.

Die Tore stehen in `GPOSRAM` und führen je in eine feste Stadt, die
`TELFLDDAT` nennt. Das kostet ein **Torsymbol** (`GATSYMBL`, `WAREN+48`),
und zwar vor der Reise: `DEC GATSYMBL` steht gleich nach der Prüfung. Wer
keines hat, liest „IHR BESITZT KEIN / PASSENDES TORSYMBOL".

Das magische Feld fand ich in den Stadtdaten bei `CDATRAM+$2C`, drei
Bytes: Spalte, Zeile und der Index ins `GPOSRAM`. Bit 7 im ersten heißt:
keines vorhanden.

**Achtzehn Städte haben ein Feld, aber es gibt nur dreizehn Tore.** Die
Rückwege bilden also ein Netz, kein Paar — Tor 1 nimmt sowohl UBAMACHI
als auch FUNATABI auf. Das hätte ich bei einem Paar nie vermutet.

Und das `SBC #1` beim Hinausgehen ist kein Schönheitsfehler: Stünde der
Held auf dem Tor, stünde er sofort wieder auf einem Versetzungsfeld. Ein
Feld darüber ist er frei.

### Die Währung

`TELFAGE` nimmt null bis sieben Jahre, **ohne daß das Datum vorrückt**.
Nur `AGE` wächst. Ab achtzig ist es vorbei, „AN ALTERSSCHWÄCHE". Wer
durch ein Tor geht, kommt im selben Augenblick an und ist doch älter.

Das trägt die ganze Kette: Das Alter ist eine Währung, die `TIMESET` in
Jahreszahlen tauscht, der Jungbrunnen zurückkauft und `SHOP12R4` wieder
verkauft.

### Gespielt

Testmenü „G ZEHN TORSYMBOLE" dazu, dann auf Tor 2 bei 62/60 gestellt. Im
Bild stand ein grünes Torii mit lila Pfosten — die Kachel hatte ich nie
beachtet. Knopf: **„IHR BETRETET AKUJI – BAUMALLEE"**, genau was
`TELFLDDAT[2] = 0` verspricht.

Dann AKUJIs magisches Feld bei 38/6, Knopf — zurück auf der Weltkarte,
**62/59**. Ein Feld über dem Tor, das `SBC #1` sitzt.

Und der Status danach: **ALTER 27**. Angefangen mit zwanzig, zwei
Versetzungen, sieben Jahre fort — bei einem Datum, das unverändert auf
dem 5.11.682 stand.

466 Tests.

## Teil 53 — Der Text war die Anleitung

Das Rätselsystem stand im Code fertig da: sechzehn Fragen, die Staffel
12/24/36/47, das Gedächtnis in `RIDDLES`, die vier Flüche. Achtundvierzig
Tests liefen grün. Nur bekam ich im Browser kein einziges Rätsel zu sehen.

Ich stand vor der Buddhastatue von HAYAGAKE-DO und lief dagegen. Nichts.
Ich sprach sie an — und bekam „STÖRT MICH NICHT IM GEBET !". Erst als ich
untertänig fragte und das Fragenmenü mit dem Punkt „GEBET" durchging,
antwortete das Spiel selbst:

> MEDITIERT AUCH VOR DEM BUDDHA UND ZÜNDET EIN WEIHRAUCHSTÄBCHEN AN.
> DANN WIRD ER ANTWORTEN.

Der Stadttext von 1986 war die Lösung. `ICON6` (Meditieren) prüft in der
Stadt per `NEARSPR`, wer danebensteht, vergleicht `SMTYP AND 31` mit
`BUDDHA` und springt bei Treffer nach `ICON3IN` — ins Gespräch. Das
normale Sprechen führt bei einer Statue nirgendwohin. Und weil das Symbol
„Meditieren" nur erscheint, solange Weihrauch im Gepäck ist, ist der
Weihrauchhändler keine Dekoration, sondern Voraussetzung.

Dazwischen lagen zwei Tode. Der Startcharakter hat nichts zu essen, und
`PLRHUNGER` zählt `HUNGERCTR` in `CLOCKE0` einmal je Stunde herunter —
bei unseren 0,497 Sekunden je Spielminute sind die vierundzwanzig
Startpunkte nach zwölf echten Minuten aufgebraucht. Das ist
originalgetreu und war trotzdem lästig; ein Testmenüpunkt „V" gibt nun
Rationen, Weihrauch, Uhr und Schlüssel auf einmal. Dreimal hat mich dabei
das Hauptmenü aus Teil 51 begrüßt — ungewollt, aber eine saubere
Bestätigung, daß der Neustart trägt.

Ein letzter Stolperstein war meine eigene Schlamperei: Ich prüfte
`p.kachel === BUDDHA`, doch die Sprite-Art steht im Feld `art`
(`SMTYP`), nicht in `kachel`. Ein Zeichen Unterschied zwischen „IHR
BETET ..." und „IHR SPRECHT MIT BUDDHA".

Dann lief es durch: die Frage nach dem Hengst, der als „Pferd der Götter"
bekannt war, vier Antworten, HACHIMAN — den nennen die Stadtdialoge als
Kerkermeister des Pferdes —, „ICH SEGNE EUCH, TOSHIRO !" und schließlich
„EURE WEISHEIT STEHT NUN AUF 12.". Die erste Sprosse der Staffel.

Zur Quellenlage: Die Rätsel liegen im Spielformat (`SHOPLDIN`, Spur 34)
auf keiner der vorliegenden Disketten. Zwei Texte stehen im Klartext in
der Arbeitsdatei `EDITOR1A.D64`, Spur 15 Sektor 12, und stimmen wörtlich
mit `Referenzen/Daten/raetsel.xml` überein. Entscheidend ist aber, daß
die Stadt-zu-Rätsel-Zuordnung der XML sich exakt mit `FIXPSHOP` der
Stadtdaten deckt: Stadt 7 OCHI-NA stellt Rätsel 0 („Ochi-na"), Stadt 1
TAKEDO Rätsel 1. Darum gilt die XML hier ausnahmsweise als Quelle,
obwohl sie sonst nur Aufbereitung ist.

Beantwortet ist damit auch A34: `STR EQU 1` in `LABEL.asm`, aber im
`MOMABIL`-Array ist die Stärke Index 0. `SHOP14`s `CPX #STR` trifft das
Geschick. Ein echter Fehler im Original — wir bilden ihn nach.

## Teil 54 — Was die Statue verlangt

Nach dem Rätselsystem lag der zweite Weg zur Buddhastatue nahe: das
Opfer. Er führt nicht übers Meditieren, sondern übers **Suchen** —
`ICON17` sieht nach, welche Kachel unter der Figur liegt, und bei
`KLBUDDHA` springt es nach `ICON17D`.

Dort steht ein hübsch gebauter Fallstrick. Jede Stadt hat mehrere
Statuenkacheln, aber `CBUDDAT` nennt genau einen Platz. Wer anderswo
sucht, hört nur: „ABER IHR ENTDECKT NICHTS AUSSERGEWÖHNLICHES." Wer
richtig steht, dem sagt die Statue, was sie will — und prüft erst
*danach*, ob er es überhaupt dabei hat. Hat er es nicht: „WOLLT IHR MICH
BETRÜGEN ?"

Das Schönste steckt in `STATUEEXE`: Das Opfer schreibt eine Reihe
Kacheln in die Stadtkarte. Ein Durchgang öffnet sich, wo vorher eine
Mauer war. Die Richtung steht in Bit 7 des fünften Bytes — Schritt 1
nach rechts, Schritt 64 nach unten, weil die Stadtkarte vierundsechzig
breit ist. Und weil `MAPLOADD` beim Betreten jeder Stadt `STATUEFLG`
löscht, gilt das nur für diesen Besuch. Wer wiederkommt, zahlt erneut.

Vierundzwanzig der sechsunddreißig Städte tragen so eine Statue. AKUJI
verlangt eine KAMA, TAKEDO Fische, HAYAGAKE-DO einen Schlüssel.

Mir selbst ist der Browsertest diesmal nicht gelungen. Die Figur ließ
sich über die Tastatursteuerung nicht zuverlässig auf das eine Feld
bringen: Mal blätterte das Symbolmenü nicht, mal lief die Figur statt zu
blättern, zweimal verhungerte sie unterwegs. Ein neuer Testpunkt „K"
nennt jetzt die Kachel unter der Figur — damit war immerhin belegt, daß
15/1 in AKUJI tatsächlich „BUDDHA KLEIN" trägt.

Thorsten hat es dann selbst ausprobiert, und es lief. Eine kleine
Lehre nebenbei: Wo die Eingabeautomatik an der Zeitsteuerung des Spiels
scheitert, ist der Mensch am Gerät schneller als jeder weitere Anlauf
von mir.

## Teil 55 — Vier Farben für sechzig Gelände

Die Landkarte war der letzte offene Zweig von „Suchen". Sie zeigt nicht,
was ihr Name verspricht: Man findet sie in einer Stadt, und die Rolle
sagt „EINE LANDKARTE VON OCHI-NA", aber was dann erscheint, ist die
Weltkarte. `ICON17CEX` liest `MAPRAM`, und darin steht der
Weltkartenblock, nicht die Stadt.

Ein Block sind vierundsechzig mal vierundsechzig Kacheln — mehr hält der
C64 nie auf einmal. Gezeichnet wird im Mehrfarben-Bitmapmodus, zwei Bit
je Kachel: **sechzig Geländearten teilen sich vier Farben.** Jedes Byte
wird zweimal geschrieben, sonst wäre die Karte nur vierundsechzig Punkte
breit. Der eigene Standort kommt über einen Kunstgriff hinein — Kachel 61
bekommt in `ZSKOLDAT` eine Sonderfarbe, bevor das Bild entsteht.

Beim Nachbauen bin ich in die naheliegende Falle gelaufen. Ich mittelte
die Farbe jeder Kachel und bekam eine Karte, auf der alles braun-grau
verschwamm. Der Grund ist einfach: Eine C64-Kachel ist meist schwarzer
Grund mit wenigen hellen Punkten, und der Durchschnitt zieht alles ins
Dunkle. Das Original hatte dieses Problem nie, weil es ohnehin nur eine
von vier Flächenfarben je Kachel wählte. Also nehme ich jetzt die
häufigste Farbe und lasse Schwarz draußen — und auf einmal liegt eine
lesbare Landschaft da: brauner Grund, grüner Wald, graue Berge, blaue
Flüsse, die Stadt als roter Punkt.

Eine Lehre, die über diesen Fall hinausreicht: Wo das Original wenig
konnte, hat es oft eine Entscheidung getroffen, die wir mit unseren
Mitteln versehentlich wegglätten. Treue heißt hier nicht, die vier
Farben nachzubauen, sondern die Klarheit, die sie erzwungen haben.

## Teil 56 — Ein Weg aus dem Browser hinaus

Thorsten wollte im Speichern-Fenster einen sechsten Punkt: den
Spielstand als Datei auf den Rechner. Das ist eine kleine Sache mit
einem größeren Hintergrund. Seit Teil 50 liegen die Stände im
`localStorage`, und das ist bequem — aber der Browserspeicher gehört
dem Browser. Er verschwindet, wenn jemand seine Daten löscht, und er
reist nicht mit. Die Diskette von 1988 konnte man einstecken.

Also: Unter den fünf Plätzen steht jetzt „ALS DATEI SICHERN". Der Punkt
läuft im Umlauf mit, trägt beim Laden nicht auf (dort gibt es ihn
nicht), und die Fußzeile wechselt auf „ENTER LÄDT HERUNTER". Der
Dateiname nennt Ort und Zeitpunkt, damit man beim Wiederfinden etwas
davon hat: `nippon-akuji-20261226-1438.json`. Weil der Held keinen
eigenen Namen trägt — das Spiel nennt ihn überall Toshiro —, steht an
dieser Stelle die Stadt oder schlicht „unterwegs".

Ein alter Test fiel dabei um, und das zu Recht: Er prüfte, daß der
Zeiger am oberen Rand auf den fünften Platz umläuft. Jetzt läuft er auf
den sechsten Eintrag. Die Erwartung war richtig für ein Menü mit fünf
Zeilen und falsch für eines mit sechs.

Was fehlt, ist der Rückweg: Eine Datei wieder einzulesen, haben wir
nicht gebaut. Bis dahin ist sie eine Sicherungskopie, kein Austausch.

## Teil 57 — Und wieder herein

Der Rückweg fehlte noch, und Thorsten wollte ihn gleich zweifach: über
das Ladefenster und durch Ziehen auf das Spiel.

Das Ladefenster war die kleinere Hälfte. Der sechste Eintrag, den das
Speichern schon hatte, bekommt beim Laden nur eine andere Aufschrift —
„AUS DATEI LADEN" statt „ALS DATEI SICHERN" — und öffnet statt des
Downloads den Dateiwähler.

Das Ziehen ist die hübschere Geste: Eine Datei auf das Fenster fallen
lassen heißt heute, was früher „Diskette einlegen" hieß. Technisch
braucht es dafür nur zwei Zeilen, von denen eine leicht vergessen wird:
Ohne `preventDefault` im `dragover` öffnet der Browser die Datei selbst,
und das Spiel ist fort.

Dabei fiel ein Fehler auf, den ich ohne den Browsertest nicht gefunden
hätte. Zieht man eine Datei, während „WILLKOMMEN IN NIPPON" steht, lädt
das Spiel richtig — aber das Hauptmenü kommt zurück. Seine Schleife
fragt nur, ob etwas gewählt wurde, und ein abgebrochenes Versprechen
schickt sie in die nächste Runde. Jetzt fragt sie zusätzlich, ob
inzwischen ein Stand hereingekommen ist.

Was von außen kommt, geht durch dieselbe Schranke wie der
Browserspeicher. `istStand` war schon da und prüft Fassung, Charakter,
Weltplatz und Stadtnummer; eine Datei, die daran scheitert, wird gar
nicht übernommen. Das ist kein Mißtrauen gegen den Spieler, sondern
gegen das, was ein Dateisystem so enthält.

Geprüft: Das Ziehen lädt, auch aus dem Hauptmenü heraus — „PROBE IST
DA.", Gold 4711, Position 200/300, genau wie in der Datei. Den
Menüpunkt belegen Tests; sein Dateiwähler ist ein Systemdialog, den ich
nicht fernsteuern kann.

## Teil 58 — Wo die Stadt lag

Thorsten hat das Ziehen ausprobiert und gleich einen Fehler gefunden:
Lädt man einen Stand, der in einer Stadt spielt, und verläßt die Stadt,
steht man irgendwo auf der Weltkarte.

Die Ursache ist eine jener Stellen, an denen eine Funktion stillschweigend
voraussetzt, wie sie gerufen wird. `betreten` merkt sich den Rückweg als
`weltplatz = { held.spalte, held.zeile }` — und das stimmt, solange der
Held tatsächlich auf der Stadtkachel steht und gerade hineingeht. Beim
Laden stimmt es nicht: Da steht er schon mitten in der Stadt, auf etwa
21/20, und genau diese Zahlen wurden zum Rückweg. Beim Hinausgehen
setzte das Spiel ihn dann auf Weltkoordinate 21/20 — mitten ins Nichts.

Der erste Griff wäre gewesen, nach `betreten` einfach `weltplatz` aus
dem Stand zurückzuholen. Das behebt den Fall, trägt aber einen Fehler
weiter: Stände, die mit dem falschen Rückweg gespeichert wurden, blieben
falsch. Besser ist, gar nicht zu fragen — wo eine Stadt auf der Welt
liegt, steht in ihren eigenen Daten. Jetzt kommt der Rückweg von dort,
und alte Dateien finden gleich mit zurecht.

Geprüft: Stand mit absichtlich falschem Rückweg (21/20) in AKUJI gezogen,
Stadt verlassen — heraus kommt 124/156, die Weltposition von AKUJI.

## Teil 59 — Ein Titel und sonst nichts

A17 fragte, welche gesellschaftlichen Stände es gibt, ab welcher
Erfahrung, und was sie beeinflussen. Die ersten beiden Teile waren rasch
beantwortet: zehn Stände von ETA bis SHOGUN, je tausendvierundzwanzig
Punkte, gedeckelt bei neun. `LEVELCHK` ist sechs Zeilen lang und wird
bei jedem Bildaufbau neu gerechnet — der Stand wird nirgends gespeichert.

Der dritte Teil war die Überraschung. Ich suchte nach Stellen, an denen
`LEVEL` gelesen wird, und fand genau zwei: die Statusanzeige und
`SHOP14R0`. Keine Preise, keine Türen, keine Kampfboni. **Der Stand ist
ein Titel und sonst nichts.**

Die eine Ausnahme ist dann auch noch eine Strafe. `SHOP14R0` wählt
damit den Verfolger, den der erste Fluch des Rätsels schickt — Riesen,
Behemoth, Harpie oder Tatsu, je nachdem, wie weit man gekommen ist. Ab
GAKUSHO ist es immer der Tatsu. Wer aufsteigt, wird schlimmer bestraft;
das ist die einzige Wirkung des Aufstiegs im ganzen Programm.

Dabei ist mir auch aufgefallen, wie hart dieser Fluch wirkt. `FIXENEMY`
hebelt das Auswürfeln aus: Der Verfluchte trifft nicht etwa häufiger auf
seinen Verfolger, sondern auf **keinen anderen mehr**. Bei uns wurde
`fluchTyp` bisher mit der Fluchnummer statt der Gegnernummer gefüllt und
nirgends gelesen — der Fluch tat also gar nichts.

Ein zweiter Fehler lag versteckter. Unsere Begegnungsrate rechnete mit
`held.stufe`, also mit dem gedeckelten Wert. `SETMENEMY` rechnet
dieselbe Division ohne Deckel: Wer über die 9216 Punkte des Shogun
hinauskommt, bleibt Shogun, trifft aber weiter zunehmend auf stärkere
Gegner. Der Titel steht still, die Welt nicht. Das ist jetzt getrennt —
`stand` für die Anzeige, `erfahrungsrang` für die Welt.

## Teil 60 — Über die Gegner hinweg

Thorsten hat das fliegende Pferd ausprobiert und blieb an Gegnern
hängen. Der Quelltext gab die Antwort überraschend deutlich. `PLPOSCMP`
hat drei Zweige, und ich hatte bisher nur den Geländeteil nachgebaut.
Entscheidend ist, wie die Zweige **enden**: Der Fußgänger fällt nach
`PLPCMPIN` durch, wo die Sprites geprüft werden, und das Schiff springt
nach seiner Wasserprüfung mit `BMI PLPCMPIN` ausdrücklich dorthin
zurück. Der Pferdezweig — den die Autoren mit `;STUTE` kommentiert
haben — endet mit `CLC / RTS` und kommt dort nie an.

Im Flug hält also einzig `VOID` auf, der leere Rand der Karte. Unser
Fehler lag nicht in `schritt`, wo das längst richtig stand, sondern eine
Ebene darüber: Die Gegner- und Personensperre saß in `gehen` und fragte
die Gestalt nicht.

Beim Prüfen kam mir die Anschlußfrage, und Thorsten hat sie gleich
selbst beantwortet, bevor ich sie stellen konnte: Gegner sollen während
des Fluges nicht angreifen können.

Hier mußte ich ihm sagen, daß der Quelltext das nicht hergibt. `PLAYER`
ruft `KOLLISION` ohne jede Rücksicht auf `SHAPE`, und `KOLL1EXE` schlägt
zu, sobald die Sprites sich berühren — auch beim Reiter. Im Original
fiel das bloß nie auf, weil der Reiter den Gegnern auswich und es zur
Berührung kaum kam. Erst mit dem behobenen Überfliegen entsteht die
Merkwürdigkeit: über einen Gegner hinwegfliegen und dabei einen Schlag
abbekommen.

Das ist einer der wenigen Fälle, in denen wir gegen den Buchstaben des
Originals entscheiden, um seinem Sinn zu folgen. Deshalb steht er als
E-025 geschrieben, mit der Belegstelle dabei — damit ihn später niemand
für einen Fehler hält und zurückbaut.

## Teil 61 — Sechsunddreißig Punkte, und die Kästen neu vermessen

Beim Feinschliff kam eines zum anderen.

Angefangen hat es mit `MOVEICON`. Daß die Symbole im Original seitlich
durch die Kästen gleiten, stand längst als Notiz im Code; was fehlte,
war die Zahl. Sie steht da unmißverständlich: `LDA #36 / STA A`, und
dann sechsunddreißig Durchläufe, die das Sprite je **einen** Punkt
weiterschieben, mit einer Pause von `ICONSPD` dazwischen. Keine
Sprungbewegung, sondern eine gezeichnete.

Die Dauer ließ sich ausrechnen. `MAINTIMER` schreibt seinen Wert in
beide Bytes von Timer A — `STA CIA1+4 / STA CIA1+5` —, aus `ICONSPD`
= 35 wird also der Timerwert $2323, und das sind bei 985248 Hz rund
9,1 Millisekunden. Ein Symbolwechsel dauert damit 329 ms. Hält man die
Taste, zieht `SBC #3` den Wert stufenweise bis auf 20 herunter, und der
Wechsel verkürzt sich auf 188 ms. Loslassen oder Richtungswechsel setzt
auf 35 zurück.

Und `MOVEICON` verschiebt **vier** Sprites, nicht drei: `LDX #6 / DEX /
DEX / BPL`. Das ist der Grund — während eines Wechsels sind vier
Symbole im Spiel, eines schiebt sich herein, eines verschwindet hinter
der Rolle.

Dann hat Thorsten hingesehen und etwas gefunden, das viel länger
falsch war: Die Symbole in den äußeren Kästen waren abgeschnitten und
saßen versetzt.

Ich habe die Kästen am Originalbildschirm ausgemessen, und gleich zwei
Annahmen fielen. Die Fenster standen bei uns in **Zeichenspalten** — 2,
3, 2 Zeichen breit. Aber die Kästen liegen gar nicht auf
Zeichengrenzen: Die Rahmen sind zwar Zeichengrafik, ihr Innenraum
beginnt mitten im Zeichen. Und sie sind breiter, als ich angenommen
hatte: 24, 32, 24 Punkte statt 16, 24, 16.

Damit löst sich der Fehler von selbst auf. Ein Symbolsprite ist 24
Punkte breit und füllt die äußeren Kästen **genau** aus. Es mußte nie
beschnitten werden; mein Zentrieren im zu schmalen Fenster hat es
obendrein verschoben. Der Vergleich mit `Nippon_akuji.png` zeigt jetzt
dieselbe Hand, dasselbe Bein, dieselben Maße.

Hübsch ist, daß die neuen Maße die 36 bestätigen: Die Kastenmitten
liegen bei Punkt 128, 164 und 200 — je sechsunddreißig auseinander,
genau die Strecke, die `MOVEICON` zurücklegt.

## Teil 62 — Die Jin-Waffen flackern

Der dritte Feinschliff-Punkt war schnell belegt. `MEQUIPIRQ` steht in
INTERRUPTS.asm unter einer Überschrift, die keine Fragen offenläßt:
„MAGISCHE WAFFE FLAKERN". Sie zählt die Farben der beiden Waffensprites
bei jedem Rasterinterrupt um eins weiter, also rund fünfzigmal je
Sekunde; ein voller Durchlauf durch die sechzehn C64-Farben dauert damit
etwa 320 Millisekunden.

Welche Waffen das betrifft, sagt `SETWSHPX`: `CMP #16 / BCS` und
`CMP #13 / BCC` lassen genau drei durch — 13, 14 und 15. In der
Waffentabelle sind das Jin-Katana, Jin-No-Dachi und Jin-Shuriken, die
drei mit dem Zusatz *Jin* im Namen. Hübsch, daß die Daten das von sich
aus bestätigen: Der Namenspräfix und das Flackerfeld meinen dieselben
drei.

Beim Einbauen hätte ich beinahe doppelt gearbeitet. Ich schrieb eine
Funktion `magisch`, bevor mir auffiel, daß `magischeWaffe` längst in
`ausruestung.ts` stand, mitsamt den Konstanten. Das Duplikat ist wieder
heraus; geblieben ist der Beleg, der dort fehlte — die vorhandene
Funktion trug nur den Hinweis „(MEQUIPFLG)" ohne den Quelltext dazu.

Gezeichnet wird über ein Hilfsfeld von Spritegröße: erst die Waffe
darauf, dann die Farbe mit `source-atop` darüber, damit nur trifft, wo
auch etwas steht. Schwarz überspringe ich dabei — es stünde für einen
Rahmen als Loch in der Figur. Im Browser ließ sich das messen: Zwischen
zwei aufeinanderfolgenden Bildern wechseln achtundvierzig Punkte die
Farbe, und zwar genau die der Klinge.

## Teil 63 — Das Tor geht auf

Der letzte der drei Feinschliff-Punkte war im Gesprächslog seit
Sitzungen als „Toranimation aus acht Takten" vermerkt, und der
Assembler dazu stand längst in Magiesystem.md. Was fehlte, war die
Antwort auf die Frage, **was** da eigentlich animiert wird:

```asm
ASL ZSRAM1+1944,X
LSR ZSRAM1+1968,X
```

Rechnen hilft. `ZSRAM1` liegt auf $C800, ein Zeichen umfaßt acht Bytes.
1944 durch acht ist 243, 1968 ist 246. Bei vier Zeichen je Kachel ist
243 das untere rechte Viertel von Kachel 60, und 246 das untere linke
von Kachel 61. Ein Blick in die Kacheltabelle, und die Sache ist klar:
Die beiden heißen **„Zeittor l" und „Zeittor r"**. Es sind genau die
zwei Hälften, die unten in der Mitte aneinanderstoßen — die Torflügel.
`ASL` schiebt den linken nach links aus dem Zeichen heraus, `LSR` den
rechten nach rechts, einen Punkt je Takt.

Die Karte bestätigt es doppelt. Kachel 60 kommt auf der Weltkarte genau
dreizehnmal vor, und dreizehn Tore gibt es; rechts daneben steht jedesmal
die 61. Und die Paare liegen immer eine Zeile **über** der Torposition —
man steht darunter und geht hindurch. Die Umgebung des ersten Tors liest
sich als `[7, 60, 61, 7]`: Baum, Flügel, Flügel, Baum.

Die Dauer ließ sich wie beim Symbolblättern ausrechnen. `LTIMER` mit 1
lädt Timer B mit eins und Timer A mit $FFFF, wobei B die Unterläufe von A
zählt: 65536 Takte je Schritt, also 66,5 ms, und acht davon sind eine
gute halbe Sekunde.

Im Browser ließ es sich messen. Ich habe nach dem Knopfdruck die hellen
Punkte der Kartenfläche gezählt, Bild für Bild: 1817, 1803, 1787, 1771,
1755, 1739, 1723, 1711, 1699 — und dann der Sprung auf 5840, die Ankunft
in der Stadt. Hundertachtzehn Punkte verschwinden über acht Takte; bei
zwei Zeichen von acht mal acht sind höchstens hundertachtundzwanzig
möglich. Das Tor geht auf.

## Teil 64 — Der Kampfplatz

A37 stand seit dem Handbuchkapitel offen: Im Kampf soll sich die Figur
aus der Bildmitte lösen und frei über eine Fläche laufen, das Bild soll
nicht mehr scrollen. Ich hatte das nie im Quelltext nachgeschlagen,
weil ich eine größere Mechanik dahinter vermutete.

Es ist **eine Zeile**:

```asm
MAPMOVE2  JSR PLSPRANI
          LDA ATTACKFLG
          BEQ MAPMOVE2A    ; kein Kampf: die Karte scrollen
          JMP ATTCKMOVE    ; Kampf: statt dessen das Sprite bewegen
```

Derselbe Tastendruck, dieselbe Richtung, nur das Ziel der Bewegung ist
ein anderes. Außerhalb des Kampfes wandert die Karte unter der Figur
durch; im Kampf wandert die Figur über die Karte. `ATTCKMOVE` besteht
aus vier Routinen von je zwei Zeilen, die nichts tun als `V1+3` und
`V1+4` hoch- und herunterzuzählen.

Beim Weiterlesen fiel mir etwas Hübsches auf. `ATTACKZEI` liegt auf $70
und `ATTACKSPA` gleich dahinter auf $71 — und das ist Absicht:
`SMAPCTRIN` greift beide mit **einem** indizierten Zugriff ab,
`LDA ATTACKZEI,Y` mit Y = Richtung >> 1. Oben und unten ergeben Y = 0,
links und rechts Y = 1. Zwei Variablen, eine Routine.

Die Grenzen stehen als vier Zahlen da: `PLPOSCDAT DAT 0,11,0,36`. In
halben Feldern gerechnet ist der Kampfplatz also 37 mal 12 groß, in
ganzen 18,5 mal 6 — und das Kartenfenster zeigt 20 mal 6,5 Kacheln. Die
Fläche *ist* der Aktionsbereich, wörtlich wie im Handbuch.

Auch die Ruhelage paßte sofort: `SETPLRSPR` setzt 18 und 6, und
halbiert sind das genau unsere `FIGUR_SPALTE` = 9 und `FIGUR_ZEILE` = 3.
Die Zahlen, die ich vor Sitzungen am Bildschirm ausgemessen hatte,
stehen so im Quelltext.

Eine Stelle verlangte Nachdenken. Weil die Karte stillsteht, ist
`held.spalte` nicht mehr die Stelle, an der die Figur zu sehen ist —
Treffer und Gegnerzüge müssen mit der gerechneten Position arbeiten.
Das Original macht es in `PLRHIT` vor: Fensterecke plus `ATTACKSPA`,
dann `LSR` für ganze Felder. In der Ruhelage kommt dabei wieder genau
die Heldenposition heraus, was die Formel gleich mitbestätigt.

Im Browser nachgemessen: Der linke Rand der Figur wandert bei jedem
Tastendruck um acht Punkte — 10, 18, 26, 34, 42 —, also um ein halbes
Feld, während die Karte steht. Nach dem Kampf steht sie wieder auf
ihrem Platz in der Mitte.

(Eine Messung führte mich kurz in die Irre: Der Schwerpunkt aller
hautfarbenen Punkte wanderte nur um fünf. Der Grund war ein Gegner in
derselben Farbe, der mitgezählt wurde. Der linkeste Punkt allein zeigt
die acht sauber.)

## Teil 65 — Fünf Dinge, die noch fehlten

Thorsten hat den neuen Kampfplatz ausprobiert und fünf Punkte gemeldet.
Vier davon waren Fehler in meiner Umsetzung, einer eine Ergänzung — und
bei zwei Punkten hatte ich den Quelltext schlicht zu flüchtig gelesen.

**Das Gelände gilt auch im Kampf.** Ich hatte die Grenzprüfung in
`PLPOSCMP` für den ganzen Kampffall gehalten. Sie endet aber nicht mit
einem Sprung zurück, sondern **fällt durch** nach `PLPOSCMPA`, wo die
gewöhnliche Prüfung steht. Wer kämpft, geht also so wenig über Berge und
Wasser wie sonst. Mein Code hatte die Prüfung im Kampf ganz
übersprungen.

**Der Schatten auch.** `SHADERGT` rechnet gegen `ATTACKSPA` und
`ATTACKZEI`, also gegen die wirkliche Stelle der Figur, nicht gegen die
Bildmitte. Unsere `schattenwurf` nahm immer die Mitte an; sie bekommt
jetzt die Lichtquelle als Parameter.

**Die Rückkehr war grundfalsch gedacht.** Ich hatte `ATTCKEND` so
gelesen, daß die Figur zurückläuft. Sie läuft aber nicht — die *Welt*
wandert. Die Routine setzt zuerst `ATTACKFLG` auf null, damit
`MAPMOVE2` wieder scrollt, und ruft dann `PLAYERB`, also einen
gewöhnlichen Schritt. Anschließend dreht sie mit `EOR #1` die Richtung
um und zählt `ATTACKSPA`/`ATTACKZEI` **gegenläufig** zurück. Karte und
Versatz heben einander auf: Die Figur steht still, das Spielfeld schiebt
sich unter ihr zurecht. Genau wie Thorsten es beschrieben hat.

**Der Trefferblitz** war neu. `HITIRQ` ist dieselbe Technik wie beim
Flackern der magischen Waffe, nur einmalig: Die Farbe des getroffenen
Sprites zählt weiter, bis sie wieder bei der eigenen ankommt, und dann
löscht die Routine ihr eigenes Bit. Sechzehn Rahmen, rund 320
Millisekunden. `HITIRQFLG` ist eine Bitmaske über die acht Sprites, Bit
0 ist der Spieler — gesetzt in `GETHITYES` für jeden Treffer und in
`CALCABI`, wenn die Trefferpunkte sinken.

**Und der Iconmodus** war mein frischer Fehler vom Vortag. Ich hatte
jedes Symbol für sich beschnitten, mit einem Rechteck, das mitwanderte.
Dadurch erschien das hereinkommende Symbol mitten auf der Rolle — es
hatte ja noch keinen Kasten, in dem es stünde. Richtig ist das
Gegenteil: Der Beschnitt sind die **drei Kästen**, fest, und die
Symbole wandern darunter durch. So macht es das Original auch, nur
umgekehrt gedacht: Dort sind die Symbole Sprites und die Rolle ist
Zeichengrafik davor.

Geprüft im Browser: Beim Blättern in beide Richtungen bleibt die Rolle
neben den Kästen unverändert — kein Symbol erscheint darauf. Und im
Kampf tauchen beim Zuschlagen zwei Farben auf, die vorher nicht im Bild
waren, Weiß und Dunkelgrau: der Blitz.

## Teil 66 — Die Einleitung ist kein Text

Thorsten wollte als nächstes die Einleitung. Ich hatte einen Vorspann
erwartet, der die Geschichte erzählt. `EINLEITUNG.asm` handelt aber von
Joystickabfrage, Sprites und Scrolling — es ist eine **Szene, die man
selbst spielt**.

Die Suche nach den Bilddaten führte über mehrere Irrwege. Im Spiel
liegt bei `$B000` die Weltkarte (`MAPRAM`), die Einleitung lädt dorthin
ihre eigene; was ich zuerst extrahierte, war also die Weltkarte. Fündig
wurde ich im Entwicklerordner `Editor1b`: sechs Dateien `pic 0` bis
`pic 5`, je ein Bildschirm von 40 Spalten, dazu ein eigener
Zeichensatz. Daß sie nebeneinandergehören, sagt der Quelltext selbst —
`COLCOPY` rückt je Zeile um 240 Bytes weiter, und 6 × 40 sind 240.
Zusammengesetzt paßt das Panorama lückenlos.

Und dann sieht man, was die Einleitung erzählt: eine **nächtliche Stadt
der Gegenwart**, Mietshäuser, Laternen, eine Skyline, ein Lattenzaun.
Weiter rechts ein Hafen mit Kran und Leuchtturm, dann offenes Meer mit
Wolken, und ganz am Ende ein Felsen, in dem ein Tor steht. Der Held
geht von heute nach Nippon hinüber — zu Fuß durch die Stadt, mit dem
Schiff über das Meer.

Die fünf Marken in `POSCHKDTA` sind die Dramaturgie: bei 110 aufs
Schiff, bei 160 mitten auf dem Meer der Farbwechsel, bei 221 wieder an
Land. Und `EINIT` zeigt, daß es die Szene **zweimal** gibt: einmal
beim Anfang des Spiels, einmal bei der Rückkehr, dann rückwärts und mit
einem Schiff schon im Bild.

Eine Stelle bleibt offen. `EINITB` setzt `SHIPPOS` auf 221, den Felsen —
dann aber käme der Held auf dem Hinweg nie über das Wasser, denn
`SHIPON` sperrt jeden Schritt dorthin, wo kein Schiff liegt. Für die
Rückkehr ist 221 richtig, für den Hinweg muß es der Kai sein. Der
Quelltext der Einleitung steht für sich und nennt keinen Aufrufer; ich
habe es als A39 vermerkt und das Schiff beim ersten Mal an den Kai
gelegt.

Den Farbwechsel bei 160 habe ich wieder herausgenommen. `MCSET` setzt
die beiden Multicolor-Register des Bildschirms; unser Zeichensatz wird
einfarbig gezeichnet, wie `ZSMCFLG` es für diese Szene vorgibt, und hat
dafür gar keine Entsprechung. Den ganzen Hintergrund einzufärben sah im
Browser denn auch deutlich zu grob aus.

Nebenbei fiel noch etwas ab: In der Datei `NIPPON` der Spieldiskette
steht der Scrolltext des Laders mit den Danksagungen. Er nennt die
Werkzeuge von damals — Milan Ass, Hypra Basic, Vizawrite, Koala
Painter, „literweise Flens" — und verrät, daß Nippon in sieben Stunden
Spielzeit lösbar sei.

## Teil 67 — Thorsten stellt die Einleitung richtig

Vier Dinge hatte ich falsch, und drei davon kamen daher, daß ich
`StartSequenz.gif` nicht angesehen hatte, bevor ich losbaute.

**Die Szene ist geteilt.** Ich hatte sie als einen durchgehenden Weg
gebaut: Stadt, Schiff, Meer, drüben ankommen. In Wirklichkeit sind es
zwei Hälften, die zusammen den Kreis des Spiels schließen. Am Anfang
kann man nur durch die Stadt bis zum Hafen — und da liegt kein Schiff.
Der Weg führt nach **links**, zu zwei Statuen, und zwischen ihnen ist
der Eingang zur Welt. Am Ende tritt man aus dem Schädel, besteigt das
Schiff und fährt zurück in den Hafen.

Damit löst sich auch A39 auf, und zwar anders als ich dachte: `SHIPPOS`
steht nicht aus Versehen auf 221, sondern mit Absicht. Am Anfang *soll*
man nicht hinüber. Ich hatte dem Quelltext einen Fehler unterstellt, wo
er recht hatte.

Und `EMAINA` wird jetzt verständlich. Es prüft `PLRPOSX` auf 246, und
246 ist −10. Weiter links als `MAPSPALTE` gleich null geht es nicht,
und `POSCHK` rechnet `MAPSPALTE + 18 + PLRPOSX` — ganz links steht der
Held also auf Spalte 8, genau zwischen den Statuen. Das Rätsel, warum
die Szene bei einer negativen Figurposition endet, war die ganze Zeit
die Antwort auf die Frage, wo der Eingang liegt.

**Die Farben waren falsch, weil ich einfarbig gezeichnet hatte.**
`EINITB` setzt `ZSMCFLG` auf `%00010000` — die Szene ist
**mehrfarbig**. Je zwei Bit sind ein Punkt doppelter Breite, und ein
Zeichen ist nur dann mehrfarbig, wenn seine Farbe das vierte Bit
gesetzt hat. In dieser Szene steht beides nebeneinander: die Häuser
mehrfarbig, die Skyline und die Fensterlichter einfarbig. Erst damit
erschienen die Leuchtreklame, das gelbe und das rote Haus.

Eine hübsche Falle lag darin, daß Zeichen 0 in diesem Zeichensatz nicht
leer ist, sondern rundum gesetzt: Es trägt den Nachthimmel. Ich hatte
es als leer übersprungen, und darum war der Himmel schwarz statt blau.

**Die Figur stand zu hoch**, und auch das steht im Quelltext, man muß
es nicht schätzen: `LDA #$85` sind 133 zu Fuß, 139 auf dem Schiff.
Sprite-Koordinaten zählen vom Rand des Rasters, Y gleich 50 ist die
oberste sichtbare Zeile.

Geprüft im Browser: Am Kai ist ohne Schiff wirklich Schluß, ganz links
stehen die beiden Statuen in ihrer beleuchteten Nische, und der Knopf
dort bringt ins Spiel.

## Teil 68 — Zwei Nachbesserungen an der Einleitung

Die Figur lief links aus dem Bild heraus. Der Grund war ein Fehler, den
man nur macht, wenn man in einer Sprache mit großen Zahlen schreibt:
**`PLRPOSX` ist ein Byte.** Nach links zählt es über null hinaus
zurück, 255, 254, bis 246 — und 246 ist die −10, auf die `SPRMOVLFT`
prüft. Ich hatte mit Vorzeichen weitergerechnet, da traf der Vergleich
nie zu, und die Figur lief immer weiter. Dasselbe gilt für den rechten
Anschlag bei 15. Beide Werte stehen im Quelltext, ich hatte nur den
Datentyp nicht beachtet.

Dazu fehlte die Meldung. Sie steht in TEXTE.asm, aus zwei Stücken
zusammengesetzt: `NTEXTTXT` hat „IHR BETRETET", `MAINMTXT` die
Fortsetzung „DIE WELT VON NIPPON". Daß sie getrennt stehen, hat seinen
Grund — dasselbe „IHR BETRETET" meldet auch jede Region, die man
betritt, und bekommt seine Fortsetzung erst beim Ausgeben.

Ein Test war übrigens falsch, nicht der Code: Ich hatte erwartet, daß
die Figur nach rechts bis zum Anschlag läuft, aber bei Spalte 221 liegt
eine Schiffsmarke, und ohne Schiff ist dort zu Recht Schluß.

## Teil 69 — Das Spielende: der Weg nach Mokuteki

Nach der Einleitung war das Spielende an der Reihe. Mein erster Anlauf ging
gründlich daneben, und zwar auf eine Art, die zweimal dieselbe Wurzel hatte:
ich habe Zahlen aus dem Quelltext für bare Münze genommen, statt nachzusehen,
wie sie entstehen.

`I6CEXEDAT DAT 584,1014` hielt ich für Spalte und Zeile. Die Weltkarte ist aber
nur 320 × 512 Felder groß, also hätte mir auffallen müssen, dass 1014 nicht
hineinpasst. `MAPPOS` rechnet `PLRPOSX` in **halben Feldern** aus — halbiert
ergeben die Zahlen Spalte 292, Zeile 507, und dort steht eine **Schule**. Das
ist ein Ort, an dem man meditiert.

Der zweite und wichtigere Fehler: Ich hatte das Meditieren als Wechsel auf eine
eigene Schlusskarte gedeutet. Thorsten hat das richtiggestellt — es werden
**neue Blöcke in die Hauptkarte geladen**, um den Weg freizumachen. Der Beleg
steht in `EBLCKCHK`, einer Routine im Kartenlader, die ich vorher gar nicht
angesehen hatte: Sobald `ENDFLG` gesetzt ist, biegt sie für drei bestimmte
Blöcke die Spur-und-Sektor-Angabe um. `GETMAP` lädt dieselbe Karte wie immer;
drei ihrer Blöcke kommen nur von anderer Stelle.

Was dabei erscheint, ist der eigentliche Fund. Die drei Blöcke liegen
übereinander in der rechten unteren Ecke der Welt, wo vorher nur Wasser und
VOID war. Danach führt eine **Brücke** von Süden herein, ein Pfad aus **Feuer**
nach Norden, vorbei an **Mokuteki**, durch ein Tal zwischen Bergen bis zu einer
Insel mit einem **Schädel**. Damit ist der Endtext kein Bild, sondern eine
Wegbeschreibung: „VOR EUREM GEISTIGEN AUGE ERSCHEINT EINE BRÜCKE, DIE SICH WIE
EIN WEITER BOGEN IN DAS NICHTS ERSTRECKT."

Offen blieb, wie man den Schädel betritt — `CITYLOAD` schickt alles ab Nummer
40 zum Spielende, aber es gibt nur vierzig Städte (0 bis 39). Die Antwort stand
in einer Längentabelle: `MECHKDTB DAT 41,13,6,10,10`. **`CPOSRAM` hat
einundvierzig Einträge.** Der letzte ist keine Stadt, sondern der Schädel, und
unser Export hatte ihn stillschweigend abgeschnitten, weil die Schleife nur
über die vierzig Städte lief. Er liegt bei 315/482 — genau auf der
Schädelkachel aus dem eingewechselten Block.

Beim Durchspielen fiel noch auf, dass die Heimfahrt zwar startete, aber nicht
zu sehen war: die Hauptschleife lief weiter und malte der Szene ins Bild.
Beim Spielstart war das nie aufgefallen, weil die Einleitung dort läuft, bevor
die Schleife überhaupt beginnt.

Durchgespielt ist jetzt der ganze Bogen: Meditation an der Schule, die Brücke
erscheint, über den Feuerpfad an Mokuteki vorbei zum Schädel, „IHR DURCHQUERT
DIE HÖHLE IM INNERN DES SCHÄDELS", dann die Heimfahrt — aus dem Schädel
heraus, aufs Schiff, in den Hafen mit dem Leuchtturm — und zuletzt „DER KREIS
SCHLIESST SICH."

Eine Lehre für mich aus dieser Sitzung, die über den Einzelfall hinausgeht:
Als der Browsertest nicht weiterkam, habe ich zehnmal dasselbe versucht, statt
innezuhalten. Das Meditieren-Symbol fehlte schlicht, weil der Held keinen
Weihrauch hatte. Zwei Minuten in `symbole.ts` hätten das gezeigt.

## Teil 70 — Kein Gegner im Nichts, und das Testmenü hinter einem Riegel

Thorsten: Monster und Feinde spawnen nie im VOID und laufen da auch nicht rein.

Das steht in `SECHRCHK`, und zwar als allererste Prüfung — noch vor dem
Sperrbit, vor dem Fliegen und vor der Gegnerart: `AND #63 / CMP #62 / BCC`.
Alles ab Kachel 62 ist für Gegner zu. Gerufen wird es an genau zwei Stellen,
`SETEPOS` beim Setzen und `MESETJOBD` bei jedem Schritt.

Warum uns das überhaupt gefehlt hat, zeigt ein Blick in die Kartendaten: Von
2392 VOID-Feldern tragen nur 214 das Sperrbit. Die übrigen 2178 sind für den
Spieler offen — und das muß auch so sein, sonst wäre die Brücke am Ende des
Spiels nicht begehbar, die ja ins Nichts hinausführt. Unser `begehbar()` prüfte
nur das Bit, und so standen den Gegnern über zweitausend Felder offen, die
ihnen nie offengestanden haben. Nachgebaut als `gegnerfeld()`, geprüft gegen
alle 2392 Felder der Weltkarte.

Dazu ein Schalter im Testmenü: `A ANGRIFFE`. Aus heißt, die Gegner ziehen und
leben weiter, schlagen aber nicht zu — zum Durchqueren der Karte, ohne alle
paar Schritte in einen Kampf zu geraten.

Und auf Zuruf noch ein Riegel: Das Testmenü erscheint nur, wenn die aufrufende
Adresse `cheat=1` trägt. Ohne das bleibt `C` stumm und der Hinweis darauf
verschwindet aus der Fußzeile. Der Riegel sitzt in `Admin` selbst, nicht in der
Tastenweiche, damit er nirgends zu umgehen ist.

Eine Anmerkung zum Prüfen: Ich habe zweimal versucht, die VOID-Sperre im
Browser über Pixel nachzuweisen, und beide Male das Falsche gemessen — erst
scrollte die Karte mit, dann flackerten die Zeichensatzanimationen, die selbst
schwarze Punkte haben. Der Beweis liegt in den Tests, die alle 2392 Felder
durchgehen; der Browser kann hier nur bestätigen, was ohnehin schon feststeht.

## Teil 71 — Das Hauptmenü, und was dahinter nicht liegt

Thorsten: das Hauptmenü umsetzen.

Die zwei Punkte gab es schon — aber nur nach dem Tod. Im Original steht
`MAINMENU` gleich hinter dem Kaltstart, als allererstes, lange vor der
Einleitung. Das hatten wir genau verkehrt herum.

Der Quelltext ist in dem Punkt unmißverständlich. `NEWGAME` löscht den ganzen
Charakterblock und ruft dann `LDA #50 / JSR EINLEIT`; `OLDGAME` dagegen ruft
`CHARLOAD` und sonst nichts. **Die Einleitung gehört zum neuen Spiel**, nicht
zum Programmstart. Wer ein altes Spiel lädt, steht sofort dort, wo er
aufgehört hat — was auch viel vernünftiger ist, als jedesmal durch die Hafen‑
szene laufen zu müssen.

Das `LDA #50` ist dabei ein hübscher Beleg nebenbei: dieselbe Startspalte, die
wir in `beginn()` schon stehen hatten.

Ein dritter Punkt fiel erst beim Hinsehen auf. `MAPLOAD` steht in `OLDGAMEB`,
also hinter der Wahl — beim Hauptmenü ist die Karte noch gar nicht geladen.
Bei uns lag sie fertig dahinter, weil wir ohnehin alles beim Start laden. Jetzt
bleibt der Kartenbereich schwarz, bis gewählt ist; nur Schriftrolle und
Statusfeld stehen schon da.

Die Rückfrage vor dem neuen Spiel ist Text 20 aus `NTEXTTXT`: „WOLLT IHR
WIRKLICH ?". Die stand schon richtig im Code, nur an der falschen Stelle im
Ablauf.

Beide Wege durchgespielt: Menü auf schwarzem Grund, „NEUES SPIEL" fragt zurück
und führt in die Einleitung, „ALTES SPIEL" öffnet die Standliste und setzt
einen mitten in Akuji ab — ohne Einleitung.

## Teil 72 — Alle Quelltexte durchgesehen

Thorsten: beim Tod sollte man auch ins Hauptmenü kommen. Und: alle Original-
Quelltexte durchgehen, was fehlt noch?

Das Hauptmenü kam beim Tod schon — aber mit der Karte dahinter. `GAMEEND` ruft
`JSR CLRDISPL`, bevor es nach `WARMSTART` springt: der Bildschirm ist leer,
wenn das Menü erscheint. Das ist jetzt auch bei uns so.

Für die Durchsicht habe ich alle Sprungmarken aus `SourceA/` und `SourceB/`
gezogen und gegen unseren Code und die Dokumentation gehalten. 1832 Marken,
davon sind die meisten Fortsetzungen (`SETENEMYA`, `SETENEMYB`); bleiben 688
echte Einsprungpunkte, von denen 332 bei uns benannt waren. Die `-QUE.asm`
sind Werkzeuge der Autoren, kein Spielcode.

Der weitaus größte Teil der restlichen Marken ist hardwarenah — Floppy, VIC,
SID, Interrupts — oder Hilfsroutinen für Text und Zahlen. Vier waren echte
Spielmechanik, und eine davon ist ein richtig schöner Fund:

**`STONESET`.** Für jeden gefundenen Zeitberg wächst am Ort der Meditation ein
Baum. Die sechs Stellen stehen in einer kleinen Tabelle, und ausgerechnet
ergeben sie ein Sechseck um die Schule bei 292/507 — genau um den Punkt, an
dem später meditiert wird. Der Spieler bekommt keine Liste und keinen Zähler:
er kommt an den Ort und **sieht** an den Bäumen, wie weit er ist. Steht der
Kreis, öffnet das Meditieren den Weg. Technisch ist es derselbe Kunstgriff wie
bei `EBLCKCHK`: die Kachel wird beim Laden in den Block geschrieben.

**`SACKCHK` und `DOGCHK`.** Sack und Wachhund halten nicht ewig, beide mit
derselben Wahrscheinlichkeit von eins zu sechzehn — der Sack täglich, der Hund
monatlich. Beim Sack ist die Strafe hart: mit dem letzten reißt nicht nur er,
sondern die **ganze Nahrung** verdirbt, alle sechs Plätze. Wer zwei dabei hat,
kommt mit einem davon.

Was ich gesehen, aber nicht umgesetzt habe, steht in den Offenen Fragen: das
Original hatte sechs eingebaute **Cheats** (`CHEATDAT DAT CHEAT0..CHEAT5`),
und `GAMEENDIN` lädt bei einem bestimmten Fluch am Spielende noch etwas nach.
Beides ist notiert, keines eilt.

### Teil 73 — Die Homepage, von PHP befreit

Das Spiel steht, und Thorsten wendet sich der Webseite zu. Die alte
läuft unter Grav, einem CMS in PHP, und genau davon will er weg. Was
er stattdessen will, beschreibt er genau: ein Python-Skript, das die
Seite statisch erzeugt, ein Quellverzeichnis, aus dem gebaut wird, das
Spiel mit eingebettet — und, ihm besonders wichtig, **die zoombare
Karte neu**. Die alte sei verzerrt.

#### Warum die alte Karte verzerrt war

Das ließ sich belegen statt vermuten. Unter
`user/pages/images/interactive/` liegen 3417 Kacheln, und sie reichen
bis **Zoom 6**. Das Skript der Seite gibt aber `mapMaxZoom = 5` an.
Zoom 6 deckt die doppelte Kartenbreite ab — also zieht die Karte sich
in die Breite. Dazu kam eine `crs.transformation`, wie gdal2tiles sie
für Landkarten ausgibt, auf ein Raster aus 16 × 16 Punkten angewandt.

#### Die neue Karte rechnet in Feldern

Der Gedanke, der alles einfach machte: **nicht in Bildpunkten rechnen,
sondern in Feldern** — in der Einheit, in der die Karte selbst gemacht
ist. Leaflet skaliert mit 2^zoom, eine 256er Kachel deckt also
256 / 2^zoom Felder ab. Schneidet man die Pyramide genau so, paßt
beides ohne eine einzige Umrechnung zusammen. Und die Koordinate eines
Markers ist dann unmittelbar die Spalte und Zeile aus dem Spielstand.

Zwei Dinge gingen zuerst schief, beide lehrreich:

Die **Zoomstufen** waren falsch herum gerechnet. Ich hatte `punkte =
KACHEL // felder` geschrieben, was bei 512 Feldern auf 256 Punkte
glatt null ergibt — Zoom 0 wurde schwarz. Umgedreht stimmt es:
`punkte = 1 << zoom`, und die Felder folgen daraus.

Die **y-Achse** zeigte nach oben. `L.CRS.Simple` ist für Breitengrade
gemacht, und so suchte Leaflet brav Kacheln mit der Nummer −2. Ein
eigenes Bezugssystem mit der Transformation `(1, 0, 1, 0)` dreht sie
um, und die Karte zählt von oben wie das Spiel.

Dazu kam eine Verbesserung, die nicht Fehlerbehebung war: Bei einem
Punkt je Feld entschied anfangs der Punkt links oben über die Farbe
des ganzen Feldes — ein Glücksspiel, und das Ergebnis war fast
durchweg schwarz. Mit der Durchschnittsfarbe je Kachel wurde die
Übersicht auf einmal lesbar: blaues Meer, grüne Wälder, braune Berge
im Norden, rote Lava im Süden.

#### Woher die Punkte auf der Karte kommen

Die Grav-Seiten führten alle Städte, Personen und Teleporter mit
eigenen Koordinaten, als `lat` und `long` in Bildpunkten. Das war eine
Abschrift von 2016. Ich habe sie an Mokuteki geprüft — `lat: -8042,
long: 5033`, geteilt durch 16 ergibt 314/502, genau unser Wert — und
mich trotzdem dagegen entschieden. Die Marker kommen aus
`Spiel/public/daten/`, aus denselben Dateien, aus denen das Spiel
liest. Eine Abschrift, die zufällig stimmt, ist immer noch eine
Abschrift.

78 Punkte stehen jetzt auf der Karte: 40 Städte, 13 Tore, 10
Spruchorte, 7 Artefaktorte, 6 Zeitberge, der Schädel und der Anfang.

#### Was die Seite jetzt ist

653 Seiten, aus `Homepage/quelle/` gebaut, ohne eine einzige fremde
Bibliothek — der YAML-Leser für die Grav-Köpfe, der Markdown-Wandler
und der PNG-Leser sind alle selbst geschrieben und können genau so
viel, wie die Inhalte verlangen. Die 2,5 GB Grav werden nicht mehr
gebraucht: Was von ihnen übrig bleiben muß, liegt jetzt in 10 MB
Quellverzeichnis.

Festgehalten als [E-026](Dokumentation/Entscheidungen.md) und
[E-027](Dokumentation/Entscheidungen.md).

### Teil 74 — „schön sieht die seite noch nicht aus"

Mein erster Entwurf war ein dunkler, aufgeräumter Nachbau dessen, was
ich im Grav-Theme an Farben gefunden hatte: `#212529` für den Kopf,
`#DB3341` als Akzent. Thorstens Urteil war knapp und richtig. Er wollte
die Seite im Stil von nippon-museum.de, „auch mit der animation oben
und dem font".

Mein Fehler war, aus dem CSS auf das Aussehen zu schließen, statt die
Seite anzusehen. Die Farben hatte ich richtig gelesen, aber `#212529`
ist dort die Schrift einer Tabellenkopfzeile, nicht der Kopf der Seite.
Die echte Seite ist hell, luftig und zentriert, und das Erste, was man
sieht, ist eine Bergsilhouette, hinter der die Sonne aufgeht.

Ein Blick auf nippon-museum.de hätte das in zehn Sekunden geklärt.

#### Was im alten Theme alles schon dalag

Es war alles da, man mußte nur hinsehen:

- **Torii**, der Hausfont — kantig, wie aus Balken gebaut, als
  `woff2` im Theme.
- Die **Animation** als fertige Tumult-Hype-Ausgabe, mit den beiden
  Zeichnungen `Mountains.svg` und `NipponMuseum.svg`. Sie ließ sich
  unverändert übernehmen; das Einbindungsschnipsel ist vier Zeilen
  lang.
- Zwölf **SVG-Zeichen** für die Bereiche, einfarbig gezeichnet und
  deshalb mit `filter: brightness(0) invert(1)` im roten Kreis weiß.

Eines fehlte: ein Zeichen fürs Spielen. Das Logo des Museums wäre das
Naheliegende gewesen, aber es ist selbst ein roter Kreis und wurde im
roten Kreis der Kachel zu einer weißen Scheibe. Dafür habe ich einen
Joystick gezeichnet, wie er 1986 am C64 steckte — auf 512 wie die
anderen, damit er derselben Behandlung folgt.

#### Was sich noch änderte

Die Navigation führt jetzt oben nur die Hauptbereiche und rechts das
Verzeichnis der Listen, wie es die alte Seite auch hielt. Die Städte
stehen wieder als Gitter ihrer Stadtpläne statt als Tabelle — die
Koordinate der Weltkarte steht klein darunter, das ist der eine
Zusatz, den wir haben und die alte Seite nicht hatte.

Karte und Spiel bekommen die ganze Breite und keine Leiste.

### Teil 75 — Die Regionen auf Deutsch, und ein Fehler bei der Zuordnung

Zwei kleine Aufträge mit einer lehrreichen Falle darin: Die Regionen
sollen aus unseren Daten kommen statt aus den englischen Grav-Köpfen,
und die Städteübersicht soll die Bilder zeigen, die auch das Museum
zeigt.

Das zweite war schnell beantwortet — `towns.html.twig` nimmt
`town.surrounding`, also die Umgebung, nicht den Stadtplan. Die Liste
dafür steht aber nicht in den Unterseiten, sondern im **Kopf der
Sammelseite**, als YAML-Liste von Abbildungen. Mein selbstgebauter
Leser konnte das nicht und machte stille Leere daraus.

#### Der Leser, zweimal geschrieben

Mein erster Versuch arbeitete mit einem Stapel aus (Tiefe, Behälter,
offener Name) und scheiterte daran, daß ein Strich seinen eigenen
Schlüssel nicht mehr fand. Statt daran herumzubessern habe ich ihn
rekursiv neu geschrieben: erst die Zeilen zu (Tiefe, Strich, Name,
Wert) zerlegen, dann `_block` sich selbst rufen lassen, solange tiefer
eingerückt wird. Dreißig Zeilen, und er liest jetzt auch die
Personenlisten der Stadtseiten — mit Namen, Sprite, Tonfall und
Händler.

#### Der Fehler, den der Browser zeigte

Für die Regionen wollte ich über die Reihenfolge zuordnen. Ich hatte
sie geprüft: die Liste im Grav-Kopf steht in derselben Folge wie
`staedte.json`, 39 von 40 Namen stimmen wörtlich. Was ich übersehen
hatte: Ich greife gar nicht auf diese Liste zu, sondern auf
`eintraege` — und die kommen aus `os.listdir()`, also **alphabetisch**
von der Platte.

Also stand im Browser hinter ARFNI-DO „Bentens Insel", und das ist
Takedos Gegend. Der erste Eintrag stimmte zufällig, weil Akuji in
beiden Ordnungen vorne steht.

Die Lehre ist nicht neu, aber sie wiederholt sich gern: Ich hatte die
richtige Prüfung an der falschen Stelle gemacht. Daß zwei Listen in
derselben Folge stehen, nützt nichts, wenn man eine dritte benutzt.
Jetzt wird über den entkleideten Namen zugeordnet — „TOKORO CHIAN",
„Tokoro-chian" und „tokorochian" fallen dabei zusammen —, und alle
vierzig treffen eindeutig. Die Reihenfolge der Übersicht kommt
getrennt davon aus dem Grav-Kopf, damit sie wie bisher der Folge des
Spiels entspricht.

Die Versalien der Spieldaten werden dabei zu lesbarer Schrift:
„OASE DER RUHE" wird „Oase der Ruhe", mit kleinen Artikeln und
großen Buchstaben hinter dem Bindestrich.

### Teil 76 — Die Personenseiten, und was die Verweisprüfung zutage brachte

Der neue YAML-Leser hatte mehr freigelegt, als die Seiten zeigten: In
jedem Personenkopf stehen Haupttext, Antworten mit ihren Fragen, die
Tonfälle mit ihren Gewichten, Gewerbe, Warenliste und die Stelle in
der Stadt. Daraus sind jetzt richtige Seiten geworden.

#### Was die Zahl hinter dem Tonfall bedeutet

`answertype: bestechen:2, freundlich:2, normal:2` — die Zahl ist die
**Zahl der Zusatzfragen**. Das stand schon in unserer eigenen
Dokumentation: `FIXPAANZ1` bis `FIXPAANZ3`, und entscheidend ist nicht
welcher Tonfall gewählt wurde, sondern **der wievielte angenommene**
er ist. Darum werden die Tonfälle auf der Seite in der Folge ihrer
Bits sortiert und nicht in der, in der Grav sie notiert hat — sonst
stünde der Rang falsch.

Dazu der Hinweis, den das Spiel nirgends gibt: Wer den falschen
Tonfall wählt, bekommt bei dieser Person **nie wieder** ein Gespräch.

Die 544 Personen haben jetzt ein Suchfeld. Die Probe: „badehaus"
findet 19, „akuji" findet 16 — und sechzehn ist genau die Zahl, die
eine Stadt fassen kann.

#### Die Verweisprüfung

Bei 659 Seiten sieht man einen falschen Bildpfad nicht mehr von Hand,
also habe ich `pruefen.py` geschrieben: jedes `href` und `src` gegen
die Platte. Beim ersten Lauf waren **58 Ziele tot**, in drei Gruppen,
die ich einzeln nie gefunden hätte:

- **Die Händlerbilder** lagen im falschen Ordner — meine Einzelseite
  suchte sie stur unter `persons/`.
- **Die Galerie** verwies ins Leere, weil mein Markdown-Wandler
  **Bilder gar nicht kannte**. Er machte aus `![Engl1](Engl1.png)`
  einen Link. Daß die Galerie trotzdem Bilder zeigte, lag daran, daß
  ich sie daneben noch einmal selbst aus dem Ordner einhängte.
- **Das Handbuch fehlte ganz.** Die Story-Fassungen und das Handbuch
  liegen als Unterseiten unter `03.story/`, und mein Sammler nahm von
  jeder Seite nur die Hauptdatei. Fünf Seiten, darunter das ganze
  Handbuch von 1988, waren nie gebaut worden — und ohne die Prüfung
  wäre mir nur aufgefallen, daß ein Link nicht geht.

Die restlichen Fehlstellen waren keine: `artifact-*.png` zu den
Sprüchen und die Kartenausschnitte von zwölf Personen fehlen schon in
Grav, sind also auf der echten Seite auch kaputt. Dort wird das Bild
jetzt weggelassen statt gebrochen angezeigt.

Am Ende: 659 Seiten, 17.980 Verweise, alle Ziele vorhanden.

### Teil 77 — Die Figuren auf den Stadtplänen

Auf jeder der vierzig Stadtkarten stehen jetzt die Bewohner als
Marken: ein Punkt an ihrer Stelle, beim Zeigen der Name, ein Klick
führt auf ihre Seite. 565 Figuren, davon 544 mit eigener Seite.

#### Wo die Figuren stehen

Die Grav-Köpfe führen eine `position` wie `128,160,144,176`, unsere
Spieldaten für dieselbe Person `spalte: 16, zeile: 20`. Der Faktor 8
zwischen beiden erklärt sich damit, daß unsere Daten **in halben
Kacheln** zählen — genau wie `PLRPOSX` auf der Weltkarte, was in
Sitzung 22 schon einmal für Verwirrung gesorgt hatte. Eine Stadtkarte
ist 64 × 64 Kacheln groß und wird als Bild von 1024 × 1024 Punkten
gezeigt; Spalte 16 meint also Kachel 8 und damit Punkt 128.

Nachgerechnet an 542 Personen: 526 stimmten. Die 16 Abweichungen
waren kein Fehler in den Daten, sondern in meiner Prüfung — Namen wie
„Buddha" und „Daimyo" gibt es in mehreren Städten, und mein
Wörterbuch ließ nur den letzten übrig. Stadt für Stadt verglichen
stimmt alles.

Genommen werden die Stellen aus den Spieldaten, nicht aus den
Grav-Köpfen. Beide sind gleich, aber die einen kommen aus den
Disketten.

#### Der Name kommt von der Seite

Ein Detail, das erst im Browser auffiel: Unsere Daten führen alles in
Versalien, und aus „CHA-IN-MA-IL" machte meine Verschönerung
„Cha-In-Ma-Il". Auf seiner eigenen Seite heißt er aber
**„Cha-in-ma-il"**, von Hand so geschrieben. Aus Versalien läßt sich
das nicht wiederherstellen, also nimmt die Blase den Namen von der
Seite, wo es eine gibt.

#### Ohne JavaScript

Die Marken sind Links mit einem Punkt und einer Blase darin; die
Blase erscheint über CSS bei `:hover` und `:focus`. Das genügt — auf
dem Telefon öffnet das Antippen den Fokus, und ohne JavaScript
funktioniert es genauso.

### Teil 78 — Vier Stellen, vier Fragen nach der Einheit

Die vier besonderen Stellen einer Stadt — Opferstatue, magisches Feld,
Liegeplatz, Tavernenbett — sollten auf die Stadtpläne. Dabei stellte
sich heraus, daß sie **nicht in derselben Einheit** gezählt werden.

Zwei davon beantwortete unser eigener Code: `amPlatz` in `statue.ts`
vergleicht `statue.spalte === spalte * 2`, also halbe Kacheln; das
magische Feld wird unmittelbar mit `held.spalte` verglichen, also
ganze. Für Liegeplatz und Taverne stand es nirgends.

#### Die Karte als Zeuge

Statt zu raten, habe ich die Kachel nachgelesen, auf der die Stelle
landet. Das ist eine Prüfung mit eindeutigem Ausgang, weil beide
Stellen etwas Bestimmtes unter sich haben müssen:

Ein Liegeplatz muß auf Wasser liegen — und als ganze Kacheln gelesen
steht unter **allen fünf** die Kachel 30. Das ist `30Ship`: Das
Schiff ist dort schon eingezeichnet. Als halbe Kacheln gelesen käme
viermal etwas anderes heraus.

Wo man nach einer Nacht aufwacht, muß ein Bett sein — und als halbe
Kacheln gelesen liegen **acht von neun** auf Kachel 34,
`34SpaceLeft`. Als ganze gelesen lägen vier davon mit 89, 116, 83 und
82 sogar außerhalb der 64 × 64 Felder einer Stadt.

Im Browser bestätigt: Die Marke „Liegeplatz für das Schiff" in
Watashibune steht mitten im Wasser, direkt unter der Küste.

Eine Ausnahme bleibt: In **Atatakami** liegt der Tavernenplatz auf
Kachel 3, und ringsum ist kein Bett. Ob das ein Fehler in den
Originaldaten ist, ist offen — für die Darstellung ist es gleich,
denn gezeigt wird, was das Spiel ansteuert.

#### Die Umgebung in der Seitenleiste

Dazu kam, was die alte Seite unter der Navigation hatte: ein
Kartenausschnitt der Umgebung. Er nutzt dieselbe Kachelpyramide wie
die große Karte und dieselbe Rechnung in Feldern — nur auf die Stadt
gezoomt, mit ihrem Namen am Punkt und einem Weg zur ganzen Karte.

Die alte Fassung setzte dafür `setView(..., 12)` bei einem
angegebenen `mapMaxZoom = 5`. Daß das überhaupt etwas anzeigte, lag
daran, daß Leaflet den Wert stillschweigend begrenzt — es ist
dieselbe Nachlässigkeit, aus der auch die Verzerrung der großen Karte
kam.

### Teil 79 — Der Punkt verschwindet, und ein Fehler wird sichtbar

Die Punkte auf den Stadtplänen sollten weg: Die Figur ist im Bild ja
schon gezeichnet, und wer auf sie zeigt, soll ihren Namen sehen. Dazu
der Hinweis, einige Marken lägen weit unterhalb der Figur, andere
genau darauf.

#### Erst messen, dann ändern

Statt die Positionen zu verschieben, bis es paßt, habe ich sie
nachgemessen — und zwar gegen das Bild selbst. Die Stadtkarte als
Bild zeigt die Figuren mit eingezeichnet, `stadtkarten.bin` kennt nur
den Untergrund. Wo beide sich unterscheiden, steht eine Figur.

Das Ergebnis war eindeutig: Die Figur sitzt genau auf dem
berechneten Feld, die Abweichung ringsum ist fast null. **Die Daten
waren nie falsch.**

#### Zwei Fehler in der Darstellung

Der erste: Die Marke war mit 22 Punkten fest bemessen, eine Kachel im
dargestellten Bild aber nur dreizehneinhalb — und je schmaler das
Fenster, desto größer der Unterschied. Jetzt ist sie in Prozent
bemessen und genau eine Kachel groß.

Der zweite wog schwerer und erklärt den Befund ganz. Die
Bildunterschrift lag im selben Rahmen wie die Marken und machte ihn
zweiunddreißig Punkte höher als das Bild. Die Marken stehen in
Prozent dieses Rahmens — oben stimmte darum alles, und nach unten hin
rutschte jede Zeile weiter ab, in der letzten um mehr als zwei
Kacheln. Genau das war zu sehen. Die Unterschrift steht jetzt
außerhalb.

Nachgemessen: Rahmen und Bild sind beide 864 Punkte, jede Marke ist
13,5 Punkte wie ihre Kachel, keine einzige liegt daneben.

#### Ein Nebenbefund

Beim Prüfen aller vierzig Städte sitzen 530 der 565 Marken auf einer
Figur. Die Ausnahmen sind erklärbar — Buddha ist eine Kachel des
Zeichensatzes und kein Sprite, einige Figuren ähneln ihrem
Untergrund —, bis auf eine: In **Tokoro Chian** ist überhaupt keine
Figur ins Bild gezeichnet. Die Häuser stehen leer, abweichend sind
dort nur die Beschriftungen. Das liegt am Bildmaterial des Museums,
nicht an den Daten; die Marken zeigen auch dort auf die richtige
Stelle, man sieht nur niemanden stehen.

Tokoro Chian soll später neu erzeugt werden; vorgemerkt als D12 in
[Offene-Fragen.md](Dokumentation/Offene-Fragen.md). Alles Nötige liegt
vor — Untergrund, Kachelsatz, Figuren mit Standort, PNG-Schreiber —,
zu klären bleibt, woher die Beschriftungen im Plan stammen. Ist das
geklärt, ließen sich alle vierzig Pläne selbst erzeugen statt sie vom
Museum zu übernehmen.

### Teil 80 — Die Texte aus dem JSON heraus

Der einleitende Text jeder Seite soll von Hand zu pflegen sein, als
Markdown. Bisher lag er in `quelle/seiten/inhalt.json`, wie ihn der
Sammler aus dem Grav-System geholt hatte — maschinenlesbar, aber zum
Schreiben untauglich.

Jetzt liegt jeder Text in einer eigenen Datei unter `quelle/texte/`,
in derselben Gliederung wie die Seiten: `staedte/akuji.md` ist der
Text der Stadt Akuji, `personen/katasa.md` der einer Person. 659
Dateien, angelegt von `werkzeuge/texte.py`; es rührt Vorhandenes
nicht an und legt nur nach, was fehlt.

Oben in jeder Datei steht ein HTML-Kommentar mit einer kurzen
Anleitung. Er erscheint nicht auf der Seite.

#### Was aus dem Code herausging

Drei Seiten hatten ihren Text fest im Programm: die Startseite, die
Kartenseite und die Spielseite. Auch sie liegen jetzt als Markdown —
aber sie enthalten etwas, das nicht Text ist. Dafür gibt es
Platzhalter: `{{kacheln}}`, `{{karte}}`, `{{spiel}}`. Damit bestimmt
die Textdatei nicht nur den Wortlaut, sondern auch, **wo** die Karte
oder das Spielfenster steht — und ob überhaupt.

Dazu mußte der Markdown-Wandler zwei Dinge dazulernen: Tabellen mit
`| Strichen |`, weil die Bedienungstabelle der Spielseite sonst
verlorengegangen wäre, und den ersten Absatz als Anriß.

#### Was dabei nicht hineingehört

Die Überschrift bleibt im Code. Sie kommt aus den Spieldaten, und
dort muß sie auch bleiben, weil dieselbe Zeichenkette die Navigation
und jeden Verweis auf die Seite trägt. Stünde sie zweimal, liefen
beide auseinander.

Festgehalten als E-028.

### Teil 81 — Auch die Bilder stehen, wo man sie hinschreibt

Nach den Texten die Bilder. Was der Bau selbst erzeugt — Stadtpläne,
Kartenausschnitte, die Weltkarte, das Spielfenster, die Bilder aus
den Spieldaten — steht jetzt dort, wo sein Platzhalter in der
Textdatei steht: `{{stadtplan}}`, `{{umgebung}}`, `{{bilder}}`,
`{{kacheln}}`, `{{karte}}`, `{{spiel}}`. Läßt man ihn weg, erscheint
das Stück nicht.

Dazu kommen eigene Bilder: `![Unterschrift](datei.png)` im Text, die
Datei nach `quelle/bilder/eigene/`. Gesucht wird erst im Bildordner
der Seite, dann dort — der bloße Dateiname genügt also.

#### Die Probe, die den Umbau trägt

Ein solcher Umbau rührt an 659 Seiten, und Bilder verschwinden
lautlos. Darum habe ich die Seiten vorher und nachher gebaut und
gezählt: **2362 Bilder auf 659 Seiten, vorher wie nachher, und keine
einzige Seite mit anderer Zahl.**

Danach noch einmal Zeichen für Zeichen verglichen. Fünf Seiten wichen
ab, alle erklärt:

* Drei nur um einen Zeilenumbruch im Quelltext, weil der Platzhalter
  als eigene Zeile eingesetzt wird — am Ergebnis ändert das nichts.
* Auf der Personenübersicht stehen jetzt drei Absätze statt eines
  Blocks: Die Markdown-Datei trennt sie sauberer, als es der Text aus
  dem Grav-Export tat.
* Auf der einen Spruchseite, die überhaupt Text hat, steht dieser nun
  vor der Angabentabelle statt dahinter.

Zwei Stellen mußte ich dabei zurückrichten, weil der erste Wurf die
Reihenfolge verschoben hatte: Der Kartenausschnitt einer Person
gehört über ihre Angaben, und die Bilder einer Händlerseite vor die
Tabelle. Beides fiel nur durch den Vergleich auf — zu sehen war es
nicht, denn von 544 Personenseiten hat keine einzige Text, und von
54 Händler-, Spruch-, Rätsel- und Teleporterseiten genau eine.

Festgehalten bei E-028.

### Teil 82 — Die Händler, wie das Museum sie zeigt

Die Händlerseiten waren bei uns das, was der Sammler aus Grav
mitgenommen hatte: Bild und eine magere Angabentabelle. Das Museum
zeigt sehr viel mehr, und die Daten dafür lagen längst da — nur
rührte sie niemand an.

Nachgesehen in `merchant.html.twig` und `merchants.html.twig`. Dort
steht, was eine Händlerseite ausmacht:

* das Bild des Ladens,
* die drei Sätze, die er sagt — beim Kauf, wenn das Gold nicht
  reicht, und zum Abschied,
* seine **Preisliste**,
* und die Liste, **wo in Nippon er zu finden ist**: jede Person, die
  dieses Gewerbe betreibt, mit ihrer Stadt.

Das Letzte ist das Nützlichste und fehlte ganz. Das Badehaus etwa
gibt es in neunzehn Städten, jede Zeile führt auf die Person und auf
die Stadt.

Die Übersicht steht jetzt zu zweit in der Reihe wie im Museum — so
kommen die Ladenbilder im C64-Format zur Geltung — und in der
Reihenfolge des Spiels, nicht im Alphabet: Waffen, Rüstungen,
Nahrung, Waffenschule. Die steht im Kopf der Grav-Seite.

#### Zwei Kleinigkeiten am Rande

Im Satz beim Kauf steht `<WARE>`; dort setzt das Spiel den gekauften
Gegenstand ein. Ohne Hervorhebung liest sich das wie ein
Schreibfehler, jetzt steht dort hervorgehoben »die Ware«.

Und beim Prüfen im Browser sah ich das neue Gitter zunächst zerfallen
— der Browser hielt sein altes `seite.css` fest. Das wäre nicht nur
mein Problem gewesen, sondern das jedes Besuchers, der die Seite
schon einmal gesehen hat. Die Stildatei trägt jetzt eine Kennzahl im
Namen, die sich mit ihr ändert.

### Teil 83 — Die Zaubersprüche, und ein Fundort, den das Museum nicht zeigen konnte

Nach den Händlern die Sprüche, wieder nach `spell.html.twig` und
`spells.html.twig`. Die Übersicht steht jetzt zu vieren in der Reihe,
der Name über dem Siegel, in der Reihenfolge des Spiels. Auf der
Einzelseite das Siegel, darunter die **Wirkung** als Zitat — so wie
die Schriftrolle sie im Spiel ausspricht.

#### Der Fundort

Das Museum hatte dafür eine Karte in der Seitenleiste vorgesehen,
unter der Überschrift »Zu finden«. Sie zeigte nichts: In den Daten
steht bei jedem Spruch `lat: '0', long: '0'`.

Wir haben die Orte: zehn `spruchorte` in `welt.json`, aus dem
Original. Die Frage war nur, welcher zu welchem Spruch gehört — und
die ließ sich belegen statt raten.

Die Reihenfolge im Kopf der Grav-Seite ist die des Quelltextes, von 0
Saimuji bis 9 Deguchi. Und auf dem Zettel der Autoren
([Magiesystem.md](Dokumentation/Magiesystem.md)) steht zu neun
Sprüchen eine Weltposition — **jede genau das Doppelte** der Werte
aus `welt.json`: 88/478 gegen 44/239, 338/308 gegen 169/154. Es sind
dieselben Orte in halben Feldern, und damit ist die Zuordnung über
den Index doppelt gesichert.

Nachgerechnet für alle elf Einträge: zehn Sprüche auf ihrem Feld,
und »Am Ende des Spiels« ohne Ort — der ist kein Spruch, sondern der
Text, der am Ende erscheint.

Für **Deguchi** nennt der Zettel keinen Ort, `welt.json` aber Feld
77/229. Da gilt der Quelltext.

### Teil 84 — Die Rätsel, und eine Doku-Anmerkung, die sich erledigt

Nach `riddle.html.twig` und `riddles.html.twig`. Die Übersicht steht
zu dreien in der Reihe, Stadt und Fähigkeit über dem Bild der
Umgebung. Auf der Einzelseite heißt es wie im Museum »Rätsel von
⟨Stadt⟩«, darunter die Frage als Zitat, die vier Antworten mit der
richtigen hervorgehoben, und in der Leiste die Stadt auf der Karte.

Dazu eine Zeile, die das Museum nur in der Übersicht hatte: **welche
Fähigkeit ein gelöstes Rätsel hebt.** Das ist der Kern des Systems
und gehört auf die Seite selbst.

#### Zwei Prüfungen, zwei Ergebnisse

Die richtige Antwort steht in beiden Quellen: in den Grav-Daten als
`correct: yes`, in `welt.json` als Index `richtig`. Beide gegeneinander
gehalten — **alle sechzehn stimmen überein.**

Damit erledigt sich eine Anmerkung in
[Raetselsystem.md](Dokumentation/Raetselsystem.md), die seit Sitzung
17 mit 🟡 dastand: »Die Webseite führt 15 Rätsel auf — ein Rätsel der
Kategorie Gesundheit fehlt dort.« Die Grav-Daten führen sechzehn, und
die Städte decken sich vollständig. Die Lücke lag in `raetsel.xml`,
nicht in der Webseite.

#### Ein Fehler, der nie auffiel

Beim Suchen nach dem Rätselsteller fand ich in `personenseite` eine
Abfrage auf `riddleslug` — ein Feld, das es in den Daten nicht gibt.
Sie hätte eine Überschrift »Sie stellt ein Rätsel« erzeugt und hat
nie gegriffen. Die Rätsel hängen an der Stadt, nicht an einer Person;
`riddle` ist bei allen 543 Personen nur ein Ja/Nein und steht bei
genau zweien auf »yes«.

### Teil 85 — Die Teleporter, und drei vertauschte Koordinaten

Die Übersicht zeigt wie im Museum beide Enden untereinander: das Tor
und, durch einen Pfeil getrennt, die Stadt, in die es führt. Auf der
Einzelseite steht das Tor, und in der Leiste die Stadt und die
Umgebung des Tores.

#### Welcher Teleporter steht wo?

`welt.json` führt dreizehn Tore mit ihrem Ort und in `torziele` die
Zielstadt. Da **jede Zielstadt genau ein Tor** hat, ist die
Zuordnung eindeutig — über die Stadt, nicht über eine Koordinate.

Zur Gegenprobe habe ich die `lat`/`long` der alten Webseite
umgerechnet (sechzehn Bildpunkte je Feld, y negativ). Zehn der
dreizehn treffen ihr Tor auf ein Feld genau. **Drei nicht:** Bei
Kokai und Mori sind die Koordinaten gegeneinander vertauscht, und
Kodoku trägt die von Kazan.

Welche Angabe der alten Seite der Fehler ist — Stadt oder Koordinate
— läßt sich nicht entscheiden, denn **die Namen der Teleporter stehen
nirgends im Quelltext.** Genkan, Kokai, Mori: alle dreizehn sind eine
spätere Zutat der Webseite. Die Orte nehme ich darum aus `welt.json`
und ordne über die Zielstadt zu. Festgehalten in
[Originalanalyse.md](Dokumentation/Originalanalyse.md).

#### Ein Nachtrag zu den Sprüchen

Beim Suchen nach den Torbildern fiel auf, daß die `artifact-*.png`
doch vorhanden sind — nur liegen sie unter `misc/` und nicht bei den
Siegeln, wo ich sie gesucht hatte. Neun der elf Spruchseiten zeigen
jetzt zusätzlich **das Bild ihrer Fundstelle**, über der Karte. Für
Deguchi und »Am Ende des Spiels« gibt es keines.

### Teil 86 — Die Weltkarte öffnet, wo das Spiel beginnt

Die Karte zeigte bisher beim Aufruf die ganze Welt und alle Ebenen
auf einmal — 78 Punkte über 320 mal 512 Felder, in denen nichts mehr
zu erkennen war.

Jetzt öffnet sie auf der feinsten Stufe und mittig auf dem
Startpunkt, Feld 121/135; eingeschaltet ist allein dessen Ebene. Die
übrigen stehen rechts oben bereit und lassen sich einzeln dazunehmen.

Nachgemessen im Browser: Zoomstufe 4, der Startpunkt auf null Punkte
in der Mitte, ein einziger Marker sichtbar. Die geladene Kachel
`4/7/8` deckt die Felder 112–127 und 128–143 ab — da liegt er drin.
Beim Anhaken der Städte kommen vierzig Punkte dazu und beim
Abhaken wieder weg.

### Teil 87 — Die Stadtpunkte decken nichts mehr zu, und 23 tote Verweise

Zwei Befunde auf der Weltkarte, beide behoben.

#### Der Punkt saß auf der Stadt

Jeder Marker lag mittig auf seinem Feld — bei einer Stadt also genau
auf der Kachel, die er zeigen soll. Städte bekommen jetzt einen
Versatz von einem Feld nach unten. Die Rechnung geht auf: bei Zoom 4
ist ein Feld sechzehn Punkte, der Punkt hat Radius sieben, die halbe
Kachel acht — acht plus sieben ist fünfzehn, also bleibt ein Punkt
Luft. Im Bild nachgesehen: die Stadtkachel liegt frei.

#### 23 von 40 Stadtverweisen zeigten ins Leere

`marker.py` baute die Kennung als `ulti-tori`, die Stadtseiten heißen
aber `ultitori` — ohne Bindestrich, wie die Grav-Daten sie führen.
Betroffen war **jede Stadt mit Bindestrich oder Leerzeichen im
Namen**, also genau die, die der Nutzer gemeldet hat. Mit
`nackt(name)` treffen jetzt alle vierzig.

Warum es mir entgangen war: `pruefen.py` liest die Verweise aus dem
HTML, diese aber stehen in `marker.json` und wurden nie geprüft. Die
Prüfung sieht sie jetzt.

#### Und ein drittes, das erst die Probe zeigte

Nach der Reparatur zeigte der Browser weiter 404 — er hielt seine
alte `marker.json` fest. Das träfe jeden Besucher, der die Seite
schon einmal gesehen hat. Die Fassungskennung, die bisher nur an
`seite.css` hing, gilt jetzt für **alle Skripte und die
Markerdatei** und richtet sich nach der jüngsten Änderung an einer
von ihnen.

### Teil 88 — Die Punkte bekommen Namen, die Tore ihre Linie

Bisher trugen nur Städte, Schädel und Startpunkt einen Namen; Tore,
Sprüche und Artefakte waren namenlose Punkte mit einem Platzhalter
(„Tor 1", „Spruch 1") im Popup.

Woher die Namen kommen:

- **Tore** — die Teleporternamen der alten Webseite, zugeordnet über
  die Zielstadt. Das geht eindeutig auf, weil jede Zielstadt genau
  ein Tor hat (Teil 85).
- **Zaubersprüche** — aus derselben Quelle, über die Reihenfolge in
  `spruchorte`, die mit der Liste der alten Seite übereinstimmt.
- **Artefakte** — aus `ARTEFLIST` in TEXTE.asm. Dort stehen sie
  verschlüsselt (EOR 105, EOR 38); entziffert liegen sie in
  `Spiel/src/artefakte.ts`, von wo sie übernommen sind. Das sind die
  einzigen Namen hier, die **aus dem Original** stammen.
- **Zeitberge** behalten ihren Platzhalter: einen Namen haben sie
  nirgends.

Tore und Sprüche verweisen jetzt auch auf ihre eigenen Seiten, nicht
nur die Städte. Und jedes Tor zieht, wenn seine Ebene an ist, eine
gestrichelte Linie zu der Stadt, in die es führt — zwei Linien
übereinander, eine dunkle als Saum, damit sie über grüner Wiese und
blauem Wasser gleich gut zu lesen ist.

Nachgemessen: 76 Verweise aus den Markern, keiner tot; 72 von 78
Markern mit echtem Namen; dreizehn Linien.

### Teil 89 — Die Endblöcke im unteren rechten Eck

Im Eck der Weltkarte fehlte, was das Spiel erst nachlädt. `weltkarte.bin`
hält den Zustand vor dem Meditieren fest; die drei Blöcke, die den Weg
nach Mokuteki öffnen, stehen getrennt in `endbloecke.json` — je 16 mal
16 Felder bei Spalte 304, Zeilen 464, 480 und 496.

Die Kartenwerkzeuge legen sie jetzt über die Grundkarte. Eine Karte zum
Nachschlagen soll zeigen, was am Ende dort steht; der Schädel war als
Marker ohnehin schon eingezeichnet.

Nachgerechnet: 229 Felder ändern sich, alle zwischen Spalte 304 und 319
und Zeile 472 und 510 — kein einziges außerhalb. Die Leere (`62Void`)
geht von 416 der 768 Felder auf 231 zurück. Neu erscheinen die Kacheln
1, 9, 18, 56 (Haus) und **44 — der Schädel**, genau einmal, auf Feld
315/482. Das ist dasselbe Feld, auf dem auch sein Marker steht: die
Endblöcke bestätigen die Position unabhängig.

Beim Nachzählen zunächst eine falsche Zahl gehabt: Leere steht im Eck
sowohl als 254 wie als 190. `karte.py` maskiert mit `& 63`, und beide
ergeben Kachel 62. Wer nur die 254 zählt, sieht 213 statt 416.

### Teil 90 — Die Opferstatuen sagen, was sie verlangen

Vierundzwanzig der vierzig Städte haben eine Opferstatue. Ihre Marke
auf dem Stadtplan hieß bisher nur „Opferstatue"; jetzt steht dort,
welche Ware sie verlangt — „Opferstatue — verlangt Weihrauch". Der
Name kommt über `CBUDDAT+6` aus den Händlerdaten, wo die Waren mit
ihren Nummern stehen; alle 24 ließen sich auflösen.

Und wer auf die Statue zeigt, sieht **was ihr Opfer öffnet**: die
Kacheln, die `STATUEEXE` dann in die Stadt schreibt, erscheinen rot
umrandet an ihrer Stelle. Dafür brauchte es die zehn Kachelbilder,
die überhaupt vorkommen; sie liegen jetzt unter
`quelle/bilder/stadtkacheln/`. Das Einblenden macht das Stilblatt
allein — die Durchgangsfelder stehen nach der Statue im Papier,
darum genügt `.statue:hover ~ .durchgang`.

#### Ein Beleg nebenbei

Beim Prüfen gegen `stadtkarten.bin`: **alle 24 Statuenmarken stehen
auf Kachel 20**, der Buddhakachel aus dem Quelltext. Das bestätigt
die Einheit (halbe Kacheln) und die Positionen unabhängig.
Festgehalten in [Datenformate.md](Dokumentation/Datenformate.md).

Ein stiller Fehler dabei gefunden: `kachelflaeche()` endete ohne
Semikolon. Solange nur sie den Stil einer Marke setzte, fiel das
nicht auf — sobald etwas dahinterkam, verschmolz es mit der
Höhenangabe und das Hintergrundbild blieb weg.

### Teil 91 — „Ganze Karte" führt jetzt auf die Stelle

Der Verweis unter den kleinen Umgebungskarten führte auf die große
Karte, und die öffnete seit Teil 86 immer auf dem Startpunkt — man
stand also irgendwo in der Welt und mußte die Stelle wiedersuchen,
von der man gerade gekommen war.

Jetzt trägt der Verweis das Feld mit: `karte.html?feld=54,104`. Die
große Karte sucht sich den Marker dazu **selbst**, schaltet dessen
Ebene ein, fährt auf der feinsten Stufe hin und öffnet sein Popup.
Dadurch braucht die kleine Karte nicht zu wissen, was für ein Ding
sie zeigt — Stadt, Tor oder Schriftrolle ergibt sich aus dem Feld.

Liegt dort kein Marker, fährt die Karte trotzdem hin; ohne
`?feld=` bleibt es beim Startpunkt wie bisher.

Nachgemessen: Von den **79 Seiten mit Umgebungskarte treffen alle
79** einen Marker. Bei Ochi-na steht die Stadt waagerecht genau in
der Mitte, bei Saimuji die Schriftrolle — und die richtige Ebene ist
jeweils an.

### Teil 92 — Das Bestiarium

Die Seite kannte vierzig Städte und 544 Personen, aber keinen
einzigen Gegner. Jetzt gibt es einen Bereich „Gegner" mit allen
zweiunddreißig: eine Übersicht und je eine Seite.

#### Was dabei zusammenkam

Drei Quellen: die Werte aus `kampf.json` (aus den Disketten
erzeugt), die Bilder aus `Referenzen/landsprites/` und
`townsprites/`, und was die Stadtgegner sagen aus `monster.xml` —
27 der 32 haben einen eigenen Ruf, vom „FLAP-FLAP" der Fledermaus
bis zu „HABT IHR MEINE KONTAKTLINSEN GESEHEN?".

Das Reizvolle an den Daten ist ihre Doppelnatur, und die Seite zeigt
sie: **Jede Tabellenstelle ist zweimal belegt.** Draußen steht ein
Drache, in der Stadt an derselben Stelle eine Geisha; draußen ein
Schatten, drinnen eine Wache. Zwölf der 32 unterscheiden sich, acht
davon schon im Namen. Das deckt sich mit
[Gegnerverhalten.md](Dokumentation/Gegnerverhalten.md): Dort steht,
daß die Stadtdisketten eine eigene Tabelle tragen und **acht Plätze
auf Null gesetzt** sind — genau acht Stadtwesen kämpfen nicht.

Die Werte stehen als Zahl mit einem Streifen daneben, gemessen am
höchsten Wert aller Gegner. So sieht man auf einen Blick, daß der
Tatsu mit 255 die Spitze ist und die Fledermaus mit 20 kaum zählt.

#### Zwei Kleinigkeiten, die der Bau zutage brachte

**Der Schatten hat kein Landbild.** `landsprites/` hat 31 Dateien,
die Nummer 10 fehlt. Zuerst zeigte meine Übersicht an seiner Stelle
das Bild der Wache — also ein falsches Wesen. Jetzt steht dort ein
dunkler Platzhalter, was einem Schatten ohnehin ansteht.

**Der Torii-Font der Überschriften kennt kein ß.** „DRAUSSEN IN DER
WELT" erschien als „DRAU EN IN DER WELT", mit einer Lücke. Die
Überschrift heißt jetzt „In der Welt". Das ist beim Schreiben
künftiger Überschriften zu beachten; Umlaute gehen, nur das ß nicht.

### Teil 93 — Was die Geländezahl bedeutet

Nachbesserung am Bestiarium: Die Bindung an eine Kachel stand dort
als nackte Zahl — „nur auf Gelände 18". Beim Auflösen in Namen fiel
auf, daß **dieselbe Zahl draußen und drinnen Verschiedenes meint**:
draußen eine Kachel des Land-, in der Stadt eine des
Stadtzeichensatzes. Der Magman, draußen ein Feuerwesen, steht in der
Stadt auf einem Teppich; die Uba wechselt von Schnee auf Teppich,
die Shikome vom Wald auf einen freien Platz.

Das hatte eine Folge für die Seite: Drei Gegner galten mir als
„drinnen wie draußen dasselbe", weil alle Zahlen übereinstimmten —
die Bedeutung aber nicht. Sie bekommen jetzt beide Abschnitte, und
aus 20 gleichen wurden 17.

Dabei eine neue offene Frage (**A41**): „Etwas" und Buddha sind an
Kachel 62 gebunden, die Leere. In einer Stadt liegt die nur
außerhalb des sichtbaren Bereichs — ob die beiden überhaupt
erscheinen können, ist am Quelltext von `MONSTERSET` zu klären.

### Teil 94 — A41 beantwortet: die beiden erscheinen nie

Die Frage aus Teil 93 ließ sich am Quelltext klären. `SECHRCHK` in
`NIPPON.asm` prüft, ob ein Wesen auf eine Kachel darf — und bricht
noch vor jeder anderen Prüfung ab, wenn die Kachelnummer 62 oder
höher ist. Beide Aufrufer (beim Absetzen und beim Weitergehen)
deuten das Ergebnis gleich: null heißt erlaubt, und der Abbruch
liefert 1.

**Jede Kachel ab 62 ist damit für jedes Wesen gesperrt.** Die
Bindung an ein Zeichen wird erst danach geprüft. Ein Wesen, das an
62 gebunden ist, darf also nur dort stehen, wo nie jemand stehen
darf — es erscheint nie.

Das betrifft die Stadtplätze 8 („Etwas") und 24 (Buddha). Der
scheinbare Widerspruch, daß in fünfzehn Städten ein Buddha steht,
löst sich auf: Der ist eine **feste Person** aus den Stadtdaten, kein
Gegner aus der Tabelle. Und das Bild in `monster.xml` bildet nur die
Tabelle ab, nicht das Verhalten.

Nebenbei bestätigt: `MOMMART` trägt die Bindung in Bit 6 (Fahne) und
Bits 0–5 (Kachel) — genau so liest `export.py` sie auch.

Auf den beiden Gegnerseiten steht der Befund jetzt im Klartext.

### Teil 95 — Waffen und Rüstungen

Die Händlerseiten nannten bisher nur Preise. Was man dafür bekommt,
stand nirgends. Jetzt gibt es eine Seite „Ausrüstung" mit drei
Tafeln: die sechzehn käuflichen Waffen, die vier, mit denen Gegner
kämpfen, und die acht Rüstungen.

Die Spalte **je Schaden** rechnet Preis und Leistung gegeneinander —
und zeigt, daß die teuerste Waffe nicht die vernünftigste ist: Die
Tanto kostet 100 Gold je Schadenspunkt, das Jin-Shuriken 667. Bei
den Rüstungen dasselbe: die Bauernkluft 3 Gold je Punkt Abwehr, die
Meister-Samurai ein Vielfaches davon.

#### Die Waffenbilder aus dem Streifen

`waffen.png` hält neunzehn Sprites zu 24 × 21 Punkten. Die ersten
sechzehn sind die Waffen, die drei letzten **zweite Hälften** langer
Waffen — ein Bo-Stab paßt nicht in ein Sprite. Welches Stück wohin
gehört, sagt `waffenlage` aus `welt.json`: Der Unterschied der
Bildpunkte, mit denen das Spiel beide Sprites an die Figur setzt,
ist genau ihr Versatz zueinander. Sieben Waffen sind so
zusammengesetzt, der Bo-Stab wird dabei zu einem durchgehenden Stab
über 24 × 42 Punkte.

#### Zwei Fehler, die der Bau zeigte

**Waffen 16 bis 19 bekamen Rüstungspreise.** Ihre Nummern sind keine
Warennummern — dort fangen schon die Rüstungen an. Der Feuerball war
damit für 100 Gold zu haben, zum Preis einer Bauernkluft. Jetzt
tragen nur die ersten sechzehn einen Preis.

**Shuriken und Nunchaku blieben unsichtbar.** Beide sind ganz in
Weiß gezeichnet und verschwanden auf dem hellen Grund der Seite. Sie
stehen jetzt, wie im Spiel, auf einem dunklen Feld.

### Teil 96 — Feinschliff: die Startseite und die Galerie

Beim Nachsehen, was die Seite noch braucht, fielen zwei Dinge auf,
die nichts mit neuen Bereichen zu tun hatten.

**Die Startseite kannte die neuen Bereiche nicht.** Ihre Kacheln
stammen aus den `sections` der alten Grav-Daten — was seither
dazugekommen ist, kann dort nicht stehen. Gegner und Ausrüstung
waren über die Leiste rechts erreichbar, aber nicht von der
Startseite aus. Dafür gibt es jetzt eine eigene Liste im Bau, und
zwei neue Zeichen: eine Oni-Maske und zwei gekreuzte Klingen. Das
erste Klingenzeichen las sich bei vierzig Punkten wie eine Ziffer
und wurde noch einmal gezeichnet.

**Die Galerie zeigte jedes Bild zweimal.** Der übernommene Text
führt die vierzehn Bilder schon einzeln auf, jedes mit seiner
Unterschrift und oft einem Satz dazu — darunter hängte der
Platzhalter `{{bilder}}` noch einmal alle vierzehn an, ohne
Erklärung. Der Platzhalter ist jetzt weg.

Dazu standen in demselben Text noch Reste der alten Seite: siebenmal
`{.center}`, eine Grav-Anweisung, die hier niemand mehr deutet und
die darum wörtlich auf der Seite erschien, und Größenangaben wie
`?resize=,210` an den Dateinamen. Beides entfernt. Kein anderer Text
hat solche Reste.

### Teil 97 — Das Zeichen der Seite, für jeden Browser

Die neue Seite hatte gar kein Favicon. Die alte hatte neun PNG im
Theme-Ordner, eingebunden über ein Twig-Schnipsel: drei Größen für
die Lasche und sechs Apple-Zeichen. Das deckte 2017 ab, was es zu
decken gab, heute fehlt daran einiges.

**Die Quelle ist besser als gedacht.** Unter den Zeichen der
Startseite lag `Logo.svg` — derselbe rote Kreis mit dem schwarzen N,
aber als Vektor. Aus ihm wird jede Größe scharf, auch die 512
Punkte, die Android für den Startbildschirm will und die aus einem
180er PNG nur unscharf zu gewinnen gewesen wären.

Der Kreis sitzt im Logo nicht mittig und füllt seine Fläche nicht
aus. `werkzeuge/favicon.py` schneidet darum auf ihn zu — das Zeichen
soll randlos sein wie auf der alten Seite.

Was jetzt da ist, und warum:

- **`favicon.svg`** — wer es lesen kann, hat das Zeichen in jeder
  Größe scharf, auch auf einem Bildschirm mit dreifacher Dichte.
- **`favicon.ico`** mit 16, 32 und 48 Punkten, zusätzlich in der
  Wurzel. Manches holt sich `/favicon.ico` blind, ohne das HTML zu
  lesen — Feedleser etwa.
- **`icon-180.png`** als `apple-touch-icon` für den iOS-Startbildschirm.
- **`site.webmanifest`** mit 192 und 512 Punkten für Android.
- **`theme-color`** in der Farbe des Kreises, `#E42A36`.

#### Das `maskable`-Zeichen ist ein anderes Bild

Android schneidet ein Zeichen auf seine eigene Form zu — Kreis,
Quadrat oder Squircle, je nach Gerät. Ein randloses rundes Bild
bekäme dabei durchsichtige Ecken. Darum liegt für `maskable` der
Kreis kleiner auf einem Grund derselben Farbe: der Grund füllt jede
Form, der Kreis geht in ihm auf, und das N bleibt weit innerhalb der
Zone, die kein Gerät beschneidet.

Nicht gebaut wurden zwei Dinge: Safaris `mask-icon` für angeheftete
Laschen verlangt eine einfarbige Silhouette, bei der das N
verschwände — seit Safari 15 nimmt Safari ohnehin das gewöhnliche
Zeichen. Und `browserconfig.xml` für die Windows-Kacheln beschreibt
eine Oberfläche, die es nicht mehr gibt; das heutige Edge liest das
Manifest.

Die Dateien sind eingecheckt. Das Werkzeug braucht ImageMagick, der
Bau selbst nicht.

#### Auch das Spiel trägt es jetzt

`Spiel/index.html` ist die Vorlage für Vite und hatte gar kein
Zeichen — wer das Spiel unmittelbar öffnet oder als Lesezeichen
ablegt, sah eine leere Lasche. Die Zeilen stehen trotzdem nicht in
der Vorlage: das Spiel läuft auch allein auf dem
Entwicklungsserver, und dort gibt es kein `../symbole/`. Der Bau
setzt sie darum erst ein, nachdem das Gebaute im Unterordner
`spiel/` liegt.

### Teil 98 — Der Lösungsweg

Beim Durchsehen, was von den alten Daten noch ungenutzt ist, blieb
genau eine Datei übrig: `Referenzen/Daten/loesung.xml`. Alles andere
— Städte, Händler, Rätsel, Sprüche, Teleporter, Klänge — steht
längst auf der Seite, nur über die Grav-Sammlung statt über das XML.
Und `story.xml` ist dort als „Finale Version" zu finden, was ich
zunächst falsch in Erinnerung hatte.

Die Lösung dagegen hat es **nie auf eine Seite geschafft**, auch
nicht in Grav. Dabei ist sie bemerkenswert: ein vollständiger Weg
durch das Spiel in sechsundsechzig Schritten, von den Autoren selbst
geschrieben und nach eigener Angabe nachgespielt — sieben Stunden
haben sie dafür gebraucht, mit Ortskenntnis.

#### Was verlinkt wird, und was nicht

Die Lösung nennt 27 der 40 Städte und 10 der 11 Sprüche beim Namen.
Beides sind eindeutige Eigennamen; daraus wurden 61 Verweise auf 40
verschiedene Seiten.

Personen werden **nicht** verlinkt, obwohl 26 Namen zu treffen
wären. Der Grund steht im Text selbst: Er spricht vom „Sensei" und
vom „Buddha", und die gibt es in vielen Städten — welcher gemeint
ist, weiß nur, wer den Schritt liest. Ein Verweis träfe
zwangsläufig den falschen. Rätsel tragen den Namen ihrer Stadt und
wären von ihr nicht zu unterscheiden.

#### Die Reihenfolge entscheidet

Sechzehn Anweisungen nennen eine Rätselantwort. Die sind verdeckt;
ein Klick zeigt eine, der Schalter oben alle.

Dabei steckte eine Falle: Die Antwort auf das Rätsel von Ochi-na
lautet „Takedo" — ein Städtename. Wäre erst verlinkt und dann
verdeckt worden, stünde dort ein Verweis auf die Stadt Takedo offen
im Text und verriete genau das, was der Balken verbergen soll. Die
Antworten werden darum **vor** dem Verlinken herausgenommen und
erst danach wieder eingesetzt.

Verdeckt wird durch den Stil, nicht durch das Skript: Wer kein
JavaScript hat, sieht die Antworten offen daliegen statt gar nicht.

Die Seite ist die 694. und bekam eine eigene Kachel mit einem
Schlüssel — das Rätselzeichen war schon vergeben.

### Teil 99 — Das Spiel übersteht ein Neuladen

Auf der Museumsseite steckt das Spiel in einem `iframe`. Lädt der
Besucher die Seite neu, lädt das Spiel mit — und alles seit dem
letzten Speichern war fort. Den Reload abzufangen geht nicht
verläßlich; einen Spielstand, der ihn übersteht, gibt es dagegen
sehr wohl.

Das Spiel schreibt jetzt laufend mit, wo es steht, in einen eigenen
Eintrag neben den fünf Plätzen. Beim Start nimmt es den Faden von
selbst wieder auf und meldet „WEITER WIE ZUVOR.". Festgehalten wird
bei `pagehide`, beim Verbergen der Lasche und alle vier Sekunden —
der Takt ist der Rückhalt für den Fall, daß der Browser das `iframe`
ohne Vorwarnung aufgibt.

Einzelheiten und Begründung in
[E-029](Dokumentation/Entscheidungen.md).

#### Zwei Dinge, die dabei auffielen

**Der Weg nach Mokuteki ging beim Laden verloren.** Das ist ein
Fehler, der nichts mit dem Reload zu tun hat und schon vorher da
war: `wegOffen` steht im Charakter und wird mitgespeichert, aber der
Weg selbst steht in der **Weltkarte** — `dieBrueckeSehen` tauscht
drei ihrer Blöcke aus. Beim Laden geschah das nicht. Wer nach dem
Meditieren speicherte und lud, hatte also einen Helden, der den
Schädel sehen konnte, aber vor derselben Leere stand wie zuvor; das
Spiel wäre an dieser Stelle nicht zu Ende zu bringen gewesen.
`standUebernehmen` macht den Weg jetzt frei oder setzt die Karte
zurück, je nachdem, was im Stand steht.

**Es gab keinen Weg mehr zum Hauptmenü.** Bisher war das Neuladen
der Seite dieser Weg — unbeabsichtigt, aber faktisch. Nimmt man ihm
die Wirkung, käme niemand mehr zu einem neuen Spiel, ohne zu
sterben.

Das Original hat dafür einen Eintrag: `SPIEL VERLASSEN`, der zweite
unter dem Diskettensymbol. [E-021](Dokumentation/Entscheidungen.md)
hatte ihn gestrichen, mit der Begründung „ein Hauptmenü, in das man
zurückkehren könnte, haben wir noch nicht". Das stimmt seit Sitzung
22 nicht mehr. Der Eintrag ist zurück, fragt wie das Original nach
(„WOLLT IHR WIRKLICH ?") und führt ins Hauptmenü.

Damit stehen unter Symbol 7 alle drei Einträge des Originals, und
das Laden kommt hinzu — näher am Quelltext als vorher.

### Teil 100 — Zwei Beobachtungen am Spiel, beide zutreffend

Zwei Dinge waren aufgefallen, und der Quelltext gibt beiden recht.

#### Durch Leute und Wesen geht man hindurch

`PLPOSCMP`, die Prüfung für jeden Schritt des Spielers, sieht die
Sprite-Tabelle überhaupt nicht an. Sie fragt die Kachel, den Spruch
*Tsuranuku* und im Kampf die Ränder des Kampfplatzes — mehr nicht.

Eine Kollisionsprüfung zwischen Sprites gibt es zwar, `SEPOSCHK`,
aber ihre Schleife läuft von 3 beziehungsweise 7 abwärts und endet
bei **1**: Sprite 0, die Figur des Spielers, wird nie geprüft. Sie
hält die Wesen voneinander frei, nicht vom Spieler.

Zum Kampf kommt es andersherum: Das Wesen läuft auf die Figur zu und
greift von sich aus an. Der Spieler rennt niemanden um.

Unsere Umsetzung sperrte beides — Gegner draußen und Leute in der
Stadt. Jetzt nicht mehr. Für das Gespräch ändert das nichts: Es
beginnt über die Nähe, nicht über das Anrennen.

#### Es waren wirklich zu viele Gegner

Die Schwellentabelle, die wir schon hatten, sagt nur, **ob** eine
ausgewürfelte Art erscheint. Wie oft überhaupt gewürfelt wird, steht
woanders — in `SETETIMER`, und das hatten wir übersehen.

Jeder der drei Gegnerplätze trägt im Original zwei verschachtelte
Zähler: `SMSTPCTR` (0–255) und `SMBITCTR` (1–4). Gesetzt werden sie,
sobald der Platz frei wird. Erst wenn beide durch null sind, darf
dort etwas Neues erscheinen.

Dabei ist eine Null der **längste** Wert, nicht der kürzeste: `DEC`
auf einem Zähler, der schon null ist, macht daraus 255. Im Mittel
sind es 512 Schritte, und bei gut sechzehn Schritten je Sekunde
heißt das: **einunddreißig Sekunden**, die ein Platz leer bleibt.

Unsere Umsetzung versuchte es bei jedem Zug, also alle 220
Millisekunden. Da Fledermaus, Spinne, Mönch und Bauer die Schwelle 0
tragen und immer erscheinen, war die Welt entsprechend voll. Gemessen
an einer Minute Wanderschaft:

| | Wesen je Minute |
|---|---|
| bisher | **56,9** |
| mit `SETETIMER` | **4,0** |

Fast eines je Sekunde gegen eines alle fünfzehn Sekunden.

Beides steht jetzt in
[Gegnerverhalten.md](Dokumentation/Gegnerverhalten.md), mit den
Belegstellen. Drei neue Tests sichern die Wartezeit ab.

### Teil 101 — Das Spiel ohne Drumherum, und die Analyse wird öffentlich

#### Nippon allein auf der Seite

Das Spiel lag bisher nur im Rahmen der Museumsseite, achthundert
Punkte hoch, mit Kopfbild und Navigation ringsum. Für ein Spiel ist
das viel Umgebung.

Es braucht aber keine zweite Seite: Das gebaute Spiel liegt ohnehin
unter `spiel/index.html` und ist dort schon rahmenlos — schwarzer
Grund, Bild in der Mitte, Tastenhilfe darunter. Es fehlte nur der Weg
hin und zurück.

Hin führt jetzt ein Knopf unter dem Rahmen auf der Spielseite, zurück
ein dezenter Verweis oben links im Spiel. Der Gewinn ist nicht nur
die Ruhe: Das Bild richtet sich nach `innerHeight`, und das ist ohne
Rahmen das ganze Fenster statt achthundert Punkte.

Beides kommt erst beim Bauen in die Datei. `Spiel/index.html` ist
Vites Vorlage und bleibt unberührt — auf dem Entwicklungsserver gäbe
es keine Homepage, auf die ein Rückweg zeigen könnte.

#### Die Analyse als Teil der Seite

In CLAUDE.md steht seit dem ersten Tag, die Analyse sei der
eigentliche Projektwert. Dann gehört sie nicht in einen Ordner, den
nur sieht, wer das Projekt auscheckt. Also: eigener Bereich,
fünfzehn Dokumente, elftausend Zeilen. Festgehalten als **E-030**.

Gelesen wird unmittelbar aus `Dokumentation/` — keine zweite Fassung,
die veralten könnte.

Der Markdown-Wandler mußte dafür einiges dazulernen. Er konnte
Überschriften, Absätze, Listen und Tabellen; die Analyse braucht
**Codeblöcke** (201 Stück, überwiegend Assembler), Blockquotes,
nummerierte Listen und Trennlinien. Der Assembler bekommt eine
schlichte Einfärbung in drei Farben — Label, Befehl, Kommentar —,
die ohne Fremdbibliothek auskommt.

Die Sprungmarken rechnen wie GitHub, damit die Verweise treffen, die
die Dokumente schon untereinander haben: 219 Stück, und alle 219
kommen an. Vier taten es anfangs nicht — drei Verweise auf E-002, die
nur `#e-002` sagten, und einer, dem der Strich fehlte, den ein ✅ am
Ende einer Überschrift hinterläßt. Das waren Fehler in den Dokumenten
selbst, auch auf GitHub; sie sind jetzt behoben.

#### Zwei Fehler, die beim Bauen auffielen

**Codebeispiele wurden zu dem, was sie erklären.** In E-030 steht
`[…](Kampfsystem.md)` als Beispiel dafür, wie ein Verweis aussieht —
und wurde prompt zu einem Verweis. Dasselbe traf
`![Unterschrift](datei.png)`. Der Grund lag tiefer als im neuen Code:
`inline()` setzte Backticks zuerst in `<code>` und ließ die
Bild- und Linkregeln danach **in das Code-Element hinein** laufen.
Jetzt wird Code beiseitegelegt und zuletzt eingesetzt. Das hat die
ganze Seite betroffen, nicht nur die Analyse.

**Die Abbildungen verschwanden wieder.** Sie landeten in
`dist/bilder/analyse/`, und der Schritt, der kurz darauf `bilder/`
kopiert, räumt sein Ziel vorher leer. Jetzt werden sie danach
kopiert.

#### Die Marken

In den Texten stehen fünf Zeichen, 436 Mal: ✅ belegt, 🟡 noch nicht
geprüft, ⚠️ Einschränkung, ❓ unbekannt, ❌ nicht vorhanden. Sie sind
das Wichtigste an diesen Seiten, weil sie sagen, worauf man sich
verlassen kann. Darum tragen sie jetzt eine Beschriftung, werden
kleiner gesetzt — und auf der Übersicht steht, was sie bedeuten.

### Teil 102 — Warum auf nippon-museum.de nichts zu sehen war

#### Erst ein Schalter

Seit der Faden da ist, führt F5 nicht mehr ins Hauptmenü — das Spiel
nimmt seinen Augenblick wieder auf. Gut für den Spieler, hinderlich
beim Prüfen. `?neu=1` läßt den Faden fallen und fängt von vorn an;
der Spielstand auf seinem Platz bleibt unberührt. Auf der Spielseite
sitzt dafür ein Knopf neben „Ohne Drumherum spielen", der den Rahmen
mit diesem Parameter neu lädt.

#### Die Gegnerdichte, diesmal im Browser

Über sechsundsechzig Sekunden Wanderschaft, mit Aufnahmen alle zehn
bis zwölf Sekunden: **nie mehr als ein Wesen gleichzeitig im Bild**,
bei dreißig Sekunden gar keines, und kein einziger erzwungener Kampf.
Das deckt sich mit der Rechnung aus Teil 100 (4,0 statt 56,9 Wesen
je Minute).

#### Und dann der eigentliche Fund

Das Spiel war auf nippon-museum.de nicht zu sehen — ein schwarzer
Kasten, sonst nichts. Die Ursache stand in einer einzigen Zeile:

```
spiel/index.html  ->  assets/index-Cv3x04ch.js     HTTP 404
lokal liegt dort  ->  assets/index-B_pI6Ulq.js
```

Kein Cache-Problem. Vite nannte seine Dateien nach einer Prüfsumme,
und die ist bei jedem Bau eine andere. Beim Hochladen sind Seite und
Datei auseinandergelaufen — die eine zeigte auf die andere ins Leere.

Drei Dinge dagegen:

**Feste Namen.** `assets/index.js` und
`assets/klangwerk-worklet.js`, bei jedem Bau gleich. Ein Upload kann
jetzt nicht mehr halb danebengehen, weil jede Datei die ihre
überschreibt. Gegen den Browser-Cache tritt an die Stelle der
Prüfsumme eine Fassungskennung an der Adresse und eine `.htaccess`,
die für alles Wandelbare ein „vorher nachfragen" setzt und für
Bilder und Klänge eine Woche.

**Eine Ladewache.** Fehlt das Skript doch einmal, steht das jetzt da
— statt eines schwarzen Kastens. Zwei Netze: das `onerror` des
Skripts, und eine Frist von zwölf Sekunden für den Fall, daß es zwar
lädt, aber nicht anläuft (die Leinwand hätte dann noch die 300 × 150
des Browsers).

**Ein Prüfwerkzeug für die Seite im Netz.** `pruefen.py` sieht nur,
was in `dist/` liegt; `livepruefen.py` holt sechs Seiten vom Server
und jede Datei, an der sie hängen. Es hat den Fehler beim ersten
Lauf gefunden — und nebenbei gezeigt, daß die Analyse oben noch
fehlt.

### Teil 103 — Eine Fassungsnummer, damit man den Stand sieht

Nach dem Fund aus Teil 102 fehlte noch das Einfachste: zu sehen,
**welcher** Stand eigentlich oben liegt. Das Spiel trägt jetzt oben
rechts seine Bauzeit, im Format `JJMMTT.HHMM` — `261228.1243` für
den 28. Dezember 2026 um 12:43.

Eingesetzt wird sie von Vite selbst, über `define`. Damit stimmt sie
bei jedem Bau von allein, auch wenn das Spiel ohne die Homepage
gebaut wird; von Hand ist daran nichts zu pflegen und nichts zu
vergessen.

Auf dem Entwicklungsserver steht statt einer Nummer „Entwicklung".
Dort wäre sie irreführend: Sie sagte nur, wann der Server gestartet
wurde, nicht, welchen Stand der Quelltext hat. Wer genauer hinsieht,
findet im `title` das ausgeschriebene Datum.

`livepruefen.py` liest die Nummer nun auch vom Webserver und schreibt
sie mit hin. Damit beantwortet ein einziger Lauf beide Fragen, die
man nach dem Hochladen hat: Ist alles angekommen — und ist es das
Neue?

### Teil 104 — Ein Gästebuch, das Bots nicht mögen

Erst war PHP gesetzt, dann sollte es ganz verschwinden, dann durfte
es doch bleiben — aber als das, was es hier ist: drei kleine Dateien,
kein CMS. Festgehalten als **E-031**.

Der Weg dorthin führte über eine Einsicht, die ich erst aussprechen
mußte: **Browser-JavaScript kann auf dem Server nichts ablegen.** Was
im `localStorage` steht, sieht nur, wer es geschrieben hat; das ist
kein Gästebuch, sondern ein Notizzettel. Irgendwo muß etwas laufen,
das schreibt — die Frage war nur, wo. Ein Dienst eines Dritten hätte
es getan, aber dieses Projekt schreibt sich seinen YAML-Leser, seinen
PNG-Leser und seinen Markdown-Wandler selbst; da wäre ein fremdes
Konto ein seltsamer Bruch gewesen.

#### Wo die Einträge liegen

Der heikle Punkt bei einer Seite, die als Ganzes hochgeladen wird:
Alles unterhalb von `dist/` kann beim nächsten Mal weg sein. Die
Einträge liegen darum **neben** der Seite, in einem Verzeichnis, das
der Upload nie berührt und das `bauen.py` gar nicht kennt.

Zwei Dateien, aus einem Grund: Die wartende trägt alles, auch
Mailadresse und IP. Die öffentliche trägt nur Name, Ort, Text und
Datum — das Feld für die Mailadresse gibt es dort nicht einmal. Mit
der Freigabe verschwindet die wartende Datei, und damit auch alles,
was den Schreiber betrifft.

#### Die fünf Filter, geprüft

Jeden einzeln durchgespielt, dazu ein paar Angriffe:

| | |
|---|---|
| Honeypot ausgefüllt | still geschluckt, nichts abgelegt |
| Ticket gefälscht | abgewiesen |
| Ticket zu alt (zwei Stunden) | abgewiesen |
| In unter vier Sekunden gesendet | abgewiesen |
| Fachfrage falsch oder leer | abgewiesen |
| Link als `www.`, `https://` oder bloße Domain | dreimal abgewiesen |
| Zweiter Eintrag von derselben Adresse | abgewiesen |
| Freigabelink mit falscher Signatur | abgewiesen |
| **Ja-Marke als Nein-Link benutzt** | abgewiesen |
| **Kennung `../../etc/passwd`** | abgewiesen |
| Freigabelink zweimal geklickt | „Schon erledigt" |

Die beiden fettgedruckten sind der Grund, warum die Signatur den
Zweck mit einschließt und warum die Kennung geprüft wird, bevor sie
einen Dateinamen bildet.

#### Und der wichtigste Test

Ein Eintrag mit `<script>document.title="GEKAPERT"</script>` und
einem `<img onerror=…>` — freigegeben und angesehen: kein Skript
lief, kein Bild wurde geladen, der Titel blieb, wie er war. Alles
stand als sichtbarer Text da. Der Grund ist eine einzige
Entscheidung im Browserskript: `textContent`, niemals `innerHTML`.

#### Was noch zu tun ist

Auf dem Server einmal `einstellungen.php` anlegen — Geheimnis,
Adressen, Pfad — und das Datenverzeichnis beschreibbar machen. Steht
Schritt für Schritt in [GAESTEBUCH.md](Homepage/GAESTEBUCH.md).

### Teil 105 — Eine Datenschutzerklärung, die stimmt

Der Auftrag war, das Gästebuch zu ergänzen. Beim Lesen der Seite
stellte sich heraus, daß dort noch die Grav-Zeit beschrieben war:
**Disqus**-Kommentare, die es nicht mehr gibt, **Google Webfonts**,
die nie geladen werden, **Kommentarabonnements**, die es nie gab —
und zweimal eine Berufung auf das **Privacy-Shield-Abkommen**, das
der EuGH 2020 gekippt hat.

#### Der Fund, der Arbeit machte

Die Frage „lädt die Seite etwas von fremden Servern?" war schnell
gestellt und hatte eine unerwartete Antwort: **achtzig Kartenseiten
holten Leaflet von `unpkg.com`.** Das steht in keiner Erklärung, und
es ist auch nicht nötig.

Hier hätte man zwei Wege gehen können. Der bequeme wäre gewesen, es
in die Erklärung zu schreiben. Der richtige war, es abzustellen —
zumal das Argument gegen fremde Dienste in diesem Projekt schon
einmal gefallen war, als es um das Gästebuch ging. Leaflet liegt
jetzt im Haus, gegen die veröffentlichten Prüfsummen abgeglichen.
Festgehalten als **E-032**.

Danach sagte die Karte im Browser, was sie sagen sollte:
`fremdeServer: []`.

#### Was die Erklärung jetzt sagt

Nicht mehr, sondern anderes. Fünf Zeilen kürzer als vorher, weil drei
Abschnitte über Dinge, die es nicht gibt, kürzer sind, wenn man sie
wegläßt. Dafür steht jetzt da, was tatsächlich geschieht:

- **Gästebuch** — was Pflicht ist, was freiwillig, daß die
  Mailadresse nie erscheint, und daß sie mit der Freigabe gelöscht
  wird, gleich wie die Entscheidung ausfällt
- **Spielstände** — `localStorage`, kein Cookie, verläßt den Rechner
  nie
- **Keine Cookies, keine Fremdabrufe, keine Drittländer** — drei
  Sätze statt zweier Seiten Belehrung

#### Was ich nicht beurteilen kann

Der juristische Rahmen stammt weiter aus dem Generator. Berichtigt
habe ich die Beschreibung der Technik — da weiß ich, was der Code
tut. Ob die Erklärung als Ganzes genügt, ist eine Frage für einen
Anwalt, und das steht auch so in E-032.

### Teil 106 — Die Mail, die nicht ankam

Ein Testeintrag auf dem echten Server, und keine Mail. Beim
Nachsehen kamen drei Dinge zutage, von denen das dritte das
eigentliche ist.

#### Der Betreff war nicht kodiert

`Gästebuch: ein Eintrag von …` ging als rohes UTF-8 hinaus. Ein
Betreff mit Umlauten muß nach **RFC 2047** kodiert werden; roh
verschickt wird er je nach Empfänger verstümmelt — oder die Mail
wird gleich verworfen. Das allein kann die Ursache sein.

#### `mail()` wurde nicht geprüft

Da stand `@mail(…)`: das Klammeräffchen unterdrückt jede
Fehlermeldung, und der Rückgabewert wurde weggeworfen. Gut gemeint
— ein Mailfehler sollte den Eintrag nicht gefährden —, aber so
erfuhr niemand etwas.

Beim Nachbessern stellte sich allerdings heraus, daß die Prüfung
weniger wert ist als gedacht: **`mail()` gibt auch dann `true`
zurück, wenn die Mail nie ankommt.** Lokal nachgemessen — die
Funktion bestätigt nur die Übergabe an `sendmail`, nicht die
Zustellung. Ein harter Fehler wird jetzt vermerkt, aber auf diesen
Vermerk ist kein Verlaß.

#### Und der eigentliche Mangel

Mein Entwurf hing **vollständig an der Mail**. Kam sie nicht an, war
das Gästebuch unbedienbar: Die Einträge lagen sicher auf dem Server,
aber niemand kannte die Freigabelinks, und niemand erfuhr überhaupt,
daß etwas wartete. Ein Weg, der auf einem Dienst beruht, den man
nicht kontrolliert, braucht einen zweiten.

Den gibt es jetzt: **`wartend.php`** zeigt, was auf eine Entscheidung
wartet, und läßt von dort freigeben oder verwerfen — ohne Mail.
Geschützt durch einen Schlüssel in den Einstellungen; ohne ihn
antwortet die Seite mit 404, als gäbe es sie nicht. Ein Lesezeichen
genügt.

Beim Prüfen fiel auf, daß sie zunächst 200 statt 404 antwortete:
`seite_zeigen` setzte den Status hart. Inhalte sickerten keine
durch, aber der Code war falsch; die Zeile ist weg.

Durchgespielt wurde der ganze Weg ohne eine einzige Mail: Eintrag
angenommen, in der Übersicht erschienen, von dort freigegeben, im
Gästebuch sichtbar — und die Mailadresse war, wie sie soll, nicht
mehr dabei.

### Teil 107 — Selbst mit dem Mailserver reden

`mail()` taugte für diesen Zweck nicht, und zwar aus einem Grund,
der erst beim Nachmessen auffiel: **Es meldet auch dann Erfolg, wenn
die Nachricht nie ankommt.** Es bestätigt nur die Übergabe an
`sendmail`. Damit kann man keinen Fehler finden, weil es nie einen
Fehler gibt.

Also redet das Gästebuch jetzt selbst: rund 200 Zeilen, keine
Bibliothek, STARTTLS und SMTPS, AUTH LOGIN und PLAIN. Der Gewinn ist
nicht der Versand — der ging vorher auch manchmal —, sondern die
**Antwort des Servers**. Die Mailprobe in der Übersicht zeigt jetzt
das ganze Gespräch, und bei einem Fehlschlag steht da, woran es lag.

#### Zwei Fehler meinerseits

Beim Einbauen traf mein Ersetzen die falsche Stelle: Ich suchte nach
`antworten(200, …)`, und das erste Vorkommen war der Honeypot weiter
oben. Dadurch wurde der Mittelteil der Datei verdoppelt. Git hatte
die heile Fassung; danach habe ich mit dem vollständigen Block
ersetzt statt mit einem Suchbegriff, der mehrmals vorkommt.

Der zweite war im Testaufbau: Mein nachgebauter SMTP-Server
antwortete auf `STARTTLS` mit `334`. Der Client hat das richtig
erkannt und sauber abgebrochen — der Fehler lag in meinem Server.
Danach einen mit echtem TLS gebaut und den ganzen Weg durchgespielt.

#### Was dabei geprüft wurde

Die Dinge, die man bei SMTP leicht falsch macht: **Punkt-Stuffing**
(eine Zeile, die mit `.` beginnt, bricht sonst die Nachricht ab),
der **Betreff nach RFC 2047**, keine Zeilenumbrüche in Kopfzeilen,
und daß unverschlüsselt nichts hinausgeht. Dazu: Im Mitschnitt, den
die Übersicht im Browser anzeigt, stehen weder Kennwort noch
Benutzername — dort steht `***`.

#### Microsoft 365

Das Postfach liegt bei Microsoft, und dort wird die Anmeldung mit
Kennwort gerade abgeschaltet — angekündigt für Ende Dezember 2026,
also in diesen Tagen. Die Fehler `5.7.30` und `5.7.139` fängt das
Gästebuch ab und sagt, was sie bedeuten.

Der Rat ist darum, den SMTP-Server des Hosters einzutragen statt
Microsoft. Kein OAuth, keine Abschaltung, und die Mail kommt von der
eigenen Domain — was die Spamfilter ohnehin lieber mögen.
Festgehalten als **E-033**.

### Teil 108 — Gar keine Mail

Erst sollte eine Mail den Freigabelink bringen. Dann kam keine an.
Dann sollte SMTP es richten — gebaut, geprüft, funktionierte. Und
dann kam der Satz, der die ganze Richtung umdrehte: *„nimm den
Mailversand komplett raus. Wenn ich die wartend.php url speichere,
schaue ich immer mal wieder dort hinein."*

Das ist die richtige Entscheidung, und sie war die ganze Zeit zu
haben. Die Mail sollte **benachrichtigen**, nicht freigeben — das
konnte die Verwaltungsseite längst allein. Für ein Gästebuch, in dem
ein Eintrag im Monat erscheint, ist eine Benachrichtigung aber kein
Gewinn, sondern eine Abhängigkeit: ein Kennwort auf dem Server, ein
Anbieter, der sein Verfahren umstellt, ein Weg mehr, der kaputtgehen
kann. Und es drängt ja nichts.

#### Was wegfiel

`smtp.php` mit 225 Zeilen, `freigabe.php` mit 76 (ging in
`wartend.php` auf), zwei Funktionen aus dem Kern, sieben
Einstellungsfelder wurden drei. Zusammen gut 300 Zeilen weniger —
und ein Geheimnis weniger, das auf dem Server liegt. Die
Microsoft-365-Frage hat sich erledigt, bevor sie eine wurde.

Daß der SMTP-Code nur einen halben Tag gehalten hat, ist kein
Verlust: Er steht in der Versionsgeschichte, falls er je wieder
gebraucht wird. Festgehalten als **E-034**, E-033 ist als überholt
vermerkt.

#### Zwei Dinge wurden beim Umbau besser

Die Entscheidung läuft jetzt über **POST**, nicht über einen Link.
Ein Link, der etwas ändert, wird früher oder später von einem
Browser vorgeladen — und gibt dann Einträge frei, die niemand
gesehen hat. Nachgeprüft: Der alte GET-Weg tut nichts mehr.

Und **`bauen.py` räumt im Ziel auf**. Beim Löschen der beiden
PHP-Dateien blieben sie im `dist` liegen und wären mitgegangen. Eine
alte `freigabe.php` auf dem Server wäre ein zweiter Weg ins
Gästebuch gewesen, den niemand mehr im Blick hat. Darum steht in der
Anleitung jetzt auch, daß beide beim Umstieg von Hand zu löschen
sind.

#### Ein Fehler, den ich mir merke

Die Meldung erschien als *„Der Eintrag von „, steht jetzt im
Gästebuch."* — ohne Namen. PHP hatte `$wer“` als Variablennamen
gelesen: Das typografische Anführungszeichen ist ein Byte über 0x7F
und zählt für PHP zum Namen. `{$wer}` beendet ihn. In diesem Projekt
stehen solche Anführungszeichen überall.

### Teil 109 — Das Gästebuch kommt nach oben

In der Kopfzeile steht jetzt **Gästebuch**, wo bisher *Source* war.

Eine Kleinigkeit mit einem Haken: Alle 711 Verweise auf
`quelltext.html` kamen aus genau dieser Kopfzeile — sie ist auf
jeder Seite. Ein Tausch allein hätte die Seite also nicht nur
versteckt, sondern von nirgendwo mehr erreichbar gemacht. Sie ist
darum in die Seitenleiste gerutscht, neben die Analyse, wo sie
thematisch ohnehin hingehört.

Daß das Gästebuch jetzt in beiden Listen steht, ist kein Versehen:
Die Karten standen schon immer oben *und* in der Leiste.

### Teil 110 — Source fällt weg

Die Seite *Source* wird nicht mehr gebaut. Was dort stand — wie die
Assembler-Quellen mit Milan-Ass und einem Perl-Skript
wiederhergestellt wurden, und der TextEddie —, steht heute
ausführlicher und belegt im Bereich **Analyse**.

Drei Stellen: aus der Seitenleiste heraus, in `einfache_seiten` auf
die Ausschlußliste, und die alte Grav-Adresse `/source` zeigt jetzt
auf `analyse.html` statt ins Leere. Das ist die richtige
Nachfolge — es ist dasselbe Thema, nur besser belegt.

`texte/quelltext.md` bleibt liegen. Der Text ist vom Autor, und
„erstmal nicht mehr" heißt nicht „nie wieder": Wer die Seite
zurückholen will, nimmt `quelltext` aus der Ausschlußliste.

710 Seiten statt 711, und kein Verweis zeigt mehr ins Leere.

### Teil 111 — Bilder auf eigener Zeile stehen für sich

In `galerie.md` stehen drei Bildverweise untereinander — im Browser
standen sie nebeneinander. Das ist regelrechtes Markdown:
Aufeinanderfolgende Zeilen werden zu einem Absatz zusammengefaßt,
der Umbruch wird ein Leerzeichen.

Der naheliegende Griff wäre gewesen, jeden Zeilenumbruch zu einem
`<br>` zu machen — was viele Renderer als Schalter anbieten. Hier
wäre das falsch gewesen, und das Nachmessen zeigte, wie falsch:
**Fast jeder Text in diesem Projekt ist auf etwa sechzig Zeichen
umbrochen**, die Analysedokumente wie die Seitentexte. Aus jedem
dieser Umbrüche ein `<br>` zu machen hätte jeden Fließtext zerrissen
— sechshundert Seiten kaputt, damit eine richtig wird.

Also eine Regel, die nur das trifft, worum es geht: **Eine Zeile,
auf der nichts als Bilder steht, bildet einen eigenen Absatz.** Der
Gewinn ist, daß damit beides ausdrückbar wird:

```markdown
![eins](a.png)                   untereinander
![zwei](b.png)

![eins](a.png) ![zwei](b.png)    nebeneinander
```

Und genau so war `galerie.md` schon geschrieben: drei Startscreens
in einer Zeile, die entrollte Startsequenz darunter. Die Absicht
stand längst da, nur hat sie niemand gelesen.

Nachgemessen: **3 von 710 Seiten** ändern sich, keine davon
unbeabsichtigt. Bei der einen — dem Vorher/Nachher der Schlußkarte
in der Originalanalyse — gehörten die Bilder ohnehin nebeneinander;
dort stehen sie jetzt in einer Zeile.

### Teil 112 — Was die Namen heißen

698 Namen aus den Originaldaten gesammelt und gegen das Japanische
gehalten: 40 Städte, 10 Sprüche, 13 Tore, die Waffen, die Gegner und
543 Personen. Daraus `Dokumentation/Namen.md`, als sechzehntes
Dokument im Analysebereich.

#### Was sich zeigte

**Die Städte sind Beschriftung, keine Zierde.** *Samusa-toshi* ist
die »Stadt der Kälte« und liegt im Eis, *Yogan-haikyo* die
»Lavaruine«, *Watashibune* die »Fähre«. Wer Japanisch kann, liest
die Karte wie eine Legende. Und Stadt 39 heißt *Mokuteki* — »das
Ziel«.

**Die Zaubersprüche kann man gegenprüfen**, denn jeder beschreibt im
Spiel, was er tut. Sieben von zehn treffen genau: *Tsuranuku*
(durchbohren) geht durch Wände, *Naosu* (heilen) heilt, *Yukuri*
(langsam) beeinflußt die Zeit, *Deguchi* (Ausgang) teleportiert
hinaus.

**Die Tore stehen bei den passenden Städten.** *Yashi* (Palme) im
Dschungel, *Kazan* (Vulkan) in der Eisstadt, und *Genkan* — der
Vorraum eines japanischen Hauses, wo man die Schuhe auszieht — bei
Stadt 1.

#### Und dann die Scherze

*Arfni-do* ist »infra« rückwärts. *Atsamui* schiebt 暑い (heiß) und
寒い (kalt) ineinander. *Kamban* heißt 看板, das Ladenschild — der
Spruch erhöht den Schutz und funktioniert nur, weil das **deutsche**
»Schild« beides bedeutet; im Japanischen heißt der Schutzschild 盾
*tate*. Zwischen Gelehrten und Gärtnern steht ein Herr **Kadaver**,
und daneben *Besserisdas*, *Kann-se-in*, *Nu-is-shlus*.

Das Hübscheste: *Kappu-keki*, *Masutado*, *Naifu* und *Shampoo*
sehen aus wie Witze, sind aber regelrechtes Japanisch — カップケーキ,
マスタード, ナイフ, シャンプー. Die Sprache hat so viele englische Wörter
aufgenommen, daß die Grenze zwischen Scherz und Vokabel verschwimmt.

Dazu eine Spur, die zu *Ultima* führt: YEW, MOON, DAWN, AMBROSIA,
EXODUS, DOOM, BRITI-LO — und die Stadt *Ulti-tori*.

#### Was ich nicht behaupte

Jeder Eintrag trägt eine Marke: belegt, frei zusammengesetzt oder
Vermutung. **Von den 543 Personennamen sind 130 einzeln
zugeordnet**, die übrigen nicht geprüft — das steht auch so im
Dokument. Und was die Wörter heißen, ist etwas anderes als das, was
1986 gemeint war; das weiß nur, wer dabei war.

### Teil 113 — Ein README für das Repository

Nach 153 Commits fiel auf, daß die oberste Ebene keine Datei hat, die
erklärt, worum es hier geht. Wer das Verzeichnis zum ersten Mal
öffnet, sieht sieben Ordner und muß raten.

`CLAUDE.md` erklärt die Arbeitsweise, nicht das Projekt — es richtet
sich an jemanden, der schon mitarbeitet. Das README richtet sich an
jemanden, der gerade angekommen ist.

#### Was ich hineingeschrieben habe

Zuerst der Satz, der alles andere erklärt: Das Spiel wird **nicht
emuliert**, sondern aus dem Assembler heraus verstanden und neu
geschrieben. Wer das nicht weiß, sucht im Repository nach einem
Emulator und wundert sich.

Dann drei Zwecke in ihrer Rangfolge — Analyse, Spiel, Webseite. Die
Reihenfolge ist Absicht: die Analyse ist der Wert, der Code folgt
daraus. Dazu der Weg vom Assembler zur Dokumentation zum TypeScript,
mit Zahlen.

**Alle Zahlen sind gemessen, keine geschätzt:** 17 801 Zeilen
Assembler, 16 Dokumente mit 12 311 Zeilen, 49 TypeScript-Dateien mit
13 869 Zeilen, 613 Tests (eben durchgelaufen, 0 Fehler), 711 Seiten,
34 Entscheidungen, 12 Werkzeuge.

Die Leitregel bekam einen eigenen Abschnitt, samt der Begründung,
warum die Tests gegen die *Originaldaten* prüfen und nicht gegen die
Neufassung: »ob wirklich dreizehn Zeittore auf der Weltkarte stehen,
ob `LTIMER` mit 1 genau 66,5 Millisekunden wartet«. Daneben die
Tabelle der drei Quellenarten — die ist beim Mitarbeiten die
wichtigste Regel überhaupt.

Dann die Verzeichnisse mit Erklärung statt nur Namen, die
Startbefehle für beide Hälften, die Dokumententabelle mit je einer
Zeile Inhalt, Projektsprache, Rechtelage, Autoren.

#### Geprüft

Alle 21 Verweise im Dokument gegen das Dateisystem gehalten: keiner
tot. Die Links zeigen auf Dateien, die es wirklich gibt — bei einem
README, das vor allem weiterverweist, ist das der einzige Fehler, der
zählt.

### Teil 114 — Die restlichen 390 Personennamen

Die Namensprüfung war bei 153 von 543 Personennamen stehengeblieben.
Jetzt sind alle durch. Dazu kamen elf neue Tabellen nach Sachgruppen
ins Dokument, das damit auf 984 Zeilen wächst.

**Belegen ließen sich 254 von 390** (65 %), 54 sind aus belegten
Teilen zusammengesetzt, **69 bleiben offen**. Die offenen stehen mit
❓ in der Tabelle, nicht etwa gar nicht da — eine Lücke, die man
sieht, ist mehr wert als eine Quote, die stimmt.

#### Drei Befunde, die erst die Vollerhebung zeigt

**Das Wörterbuch war ein gutes.** Das sieht man an den langen
Wörtern: 火災報知器 *kasai-hōchiki* ist der Feuermelder, 切手収集家
*kitte-shūshūka* der Briefmarkensammler, 海水パンツ *kaisui-pantsu*
die Badehose, 話し相手 *hanashi-aite* der Gesprächspartner. Solche
Zusammensetzungen findet man nicht, indem man Silben rät.

**Die Formen stimmen auch.** Die Adjektive tragen ihr *-na* oder
*-no*, das sie im Japanischen an ihr Hauptwort bindet; *-suru* macht
aus einem Hauptwort richtig ein Zeitwort. Das ist mehr als
Nachschlagen — jemand wußte, in welcher Gestalt ein Wort dastehen
muß.

**Und ein Bild kippt.** Nach den ersten 153 Namen sah Nippon nach
Berufen und Orten aus. Über alle 543 gerechnet sind die größten
Gruppen aber Zustände (62) und Tätigkeiten (57), nicht Berufe (31).
Die Leute heißen seltener nach dem, was sie tun, als nach dem, was
gerade der Fall ist: *Einsam*, *Langweilig*, *Gefangen*, *Berühmt*,
*Nutzlos*.

Dazu neue Scherze: **ATSUI-INU** ist der »heiße Hund«, also ein
Hotdog, und **KIKERIKI-CHAN** kräht auf deutsch.

#### Zwei eigene Fehler

Mein erster Parser fand **null** Namen: Ich hatte `<city>` gesucht,
wo `<town>` steht, und ISO-8859-15 als UTF-8 gelesen. Daß das
Ergebnis glatt null war statt irgendeiner halben Zahl, hat den
Fehler sofort verraten — eine stille Teilmenge wäre gefährlicher
gewesen.

Beim Abgleich hatte ich 391 Zuordnungen für 390 Namen. Der
Überzählige war **YUSU-FUKURO**, den ich mir selbst gebaut hatte;
in den Daten steht *JUSU-FUKURO*. Der Abgleich gegen die Sollmenge
hat ihn gefunden — deshalb mache ich ihn.

#### Was ungeprüft blieb

Die Darstellung im Browser. Die Erweiterung war nach dem
Sitzungswechsel nicht mehr verbunden. Die Tabellen sind baugleich mit
den sechzehn bestehenden, die ich gesehen habe, und im HTML steht
kein rohes Markdown mehr — aber angesehen habe ich die Seite nicht.

### Teil 115 — Die Namen bekommen eine eigene Kachel

Auf der Startseite steht jetzt **Die Namen** als eigene Rubrik,
zwischen der Analyse und dem Gästebuch, und führt direkt auf
`analyse/namen.html`.

#### Das Zeichen

Für das Symbol habe ich **名** genommen — *na*, »Name«. Das ist das
einzige Kachelzeichen, das kein SVG ist: Ein Kanji in einen
Vektorpfad zu wandeln bräuchte `potrace` oder `fontTools`, und
beides gibt es hier nicht. Also gesetzt aus *Hiragino Sans GB* und
als 512er PNG abgelegt; bei 42 Punkten Anzeige sieht man keinen
Unterschied.

Zwei Dinge habe ich vorher nachgemessen statt geraten. **Die
Strichstärke:** die Grundform franst bei 42 Punkten aus, bei 12
Punkten Verdickung laufen die Innenräume zu — 6 ist richtig. **Die
Größe:** die vorhandenen Symbole füllen sehr unterschiedlich viel
vom 512er Feld (*analysis* nur 194 Punkte, *persons* 379). Mit
316 × 359 liegt das Kanji im Mittelfeld, also blieb es wie es war.

`kachel()` nimmt jetzt SVG **oder** PNG, je nachdem was in der
Quelle liegt, statt die Endung fest einzusetzen.

#### Nachgeholt: die Seite angesehen

Im vorigen Teil stand die Darstellung als ungeprüft — die
Browser-Erweiterung war nicht verbunden. Jetzt nachgeholt: 27
Tabellen, 637 Zeilen, **keine davon überbreit**, kein Querscrollen,
alle elf Gruppenüberschriften da, Kanji sauber gesetzt.

#### Und ein Fund nebenbei

Beim Auflisten der Kacheln fiel auf: **»Source-Code« und »Die
Analyse« zeigen beide auf `analyse.html`.** Das ist ein Überbleibsel
aus Teil 110 — die Quelltextseite entfiel, die Umleitung blieb. Die
alte Kachel verspricht außerdem »Beispiele und Einblicke in den
Quelltext« und hält das nicht mehr.

Nicht angefaßt: Das ist eine Gestaltungsentscheidung über die
Startseite, keine Folge des Auftrags. Beim Nutzer nachgefragt.

### Teil 116 — Source-Code fällt von der Startseite

Die Kachel ist weg. Sie stand in `inhalt.json` unter `sections`,
wo die aus Grav übernommenen Rubriken liegen; der Eintrag ist dort
gelöscht. Die Startseite hat jetzt **17 Kacheln und kein doppeltes
Ziel mehr**.

#### Dabei einen eigenen Irrtum bemerkt

Beim Ankündigen hatte ich geschrieben, die Umleitung
`/source → analyse.html` bleibe bestehen, damit alte Links weiter
funktionieren. **Das stimmt nicht.** `UMLEITUNG` in `bauen.py` ist
keine HTTP-Umleitung, sondern eine Bauzeit-Funktion: Sie biegt alte
Grav-Adressen, die noch in den Quelldaten stehen, auf die heutigen
Dateinamen um. Für einen Besucher, der von außen
`nippon-museum.de/source` aufruft, tut sie nichts.

Daß mein Test `200` zeigte, hat mich fast getäuscht — das kam vom
PHP-Entwicklungsserver, der bei unbekannten Pfaden die `index.html`
ausliefert. Apache auf IONOS antwortet dort mit 404. Der Test hat
also den Testserver geprüft, nicht die Seite.

Die Sache gilt übrigens seit Teil 110, nicht erst seit heute: Mit
der Quelltextseite fiel damals auch die Adresse weg. In der
`.htaccess` ließe sich das mit zwei Zeilen beheben; beim Nutzer
nachgefragt, weil eine Umleitung Serverkonfiguration ist.

Das Symbol `source.svg` bleibt liegen. Es wird nicht mehr benutzt,
schadet aber nichts.

### Teil 117 — Die Personennamen werden anklickbar

In `Namen.md` führt jetzt jeder Personenname auf seine Seite, und
dahinter steht kursiv die Stadt, in der die Person wohnt:
**ANNAI-SAN** *(Namazaki)*. **535 Links** sind es geworden.

#### Warum der Seitenbau das macht und nicht die Datei

Die Links stehen nicht im Markdown. Dort wären es Verweise auf
`../personen/…`, die es nur im gebauten Verzeichnis gibt — wer das
Dokument im Projekt oder auf GitHub liest, klickte ins Leere. Also
setzt sie `namen_verlinken()` beim Bauen, und die Datei bleibt
lesbar. Ein Hinweis in der Einleitung sagt das.

#### Die Falle: drei Namen gibt es doppelt

Vor dem Verlinken habe ich die Namensräume gegeneinander gehalten,
und es gibt tatsächlich Überschneidungen: Die **Stadt Hido** heißt
wie eine Person, der **Spruch Kyofu** auch, und das **Tor Kodoku**
ebenso. Eine Ersetzung über das ganze Dokument hätte in der
Städtetabelle einen Link auf eine Person gelegt.

Darum greift die Funktion erst unterhalb von »## Die Personen«.
Nachgemessen: **null Personenlinks oberhalb dieser Grenze.**

#### Zwei Anläufe für die Zellen

Mein erster Ausdruck verlangte eine Zelle ohne `*`, weil ich die
Fettschrift nur außen erwartet hatte. In drei Zeilen steht sie aber
um jeden Namen einzeln — `**HON-DA**, **SU-ZUKI**, **KOBOYASHI**` —,
und die blieben unverlinkt. Der zweite Anlauf zieht erst alle
Sternchen ab, zerlegt am Komma und legt die Fettschrift danach
wieder an. Damit kamen 28 Namen in Sammelzellen dazu.

Bei einer Zelle mit elf Namen bleibt die Stadt weg; sonst bliebe von
der Zeile nichts übrig.

#### Was absichtlich unverlinkt bleibt

Die Waffenzeile *Jin-Katana, Jin-No-Dachi, Jin-Shuriken* (steht
oberhalb der Grenze) und die drei Anreden *-san*, *-chan*, *-sama* —
das sind Endungen, keine Personen.

Geprüft: 535 Links, davon drei Stichproben einzeln abgerufen (alle
200), und `pruefen.py` geht ohnehin jedem der 26 944 Verweise nach.

### Teil 118 — Auch Städte, Sprüche, Tore und Gegner werden anklickbar

Die Verlinkung in `Namen.md` gilt jetzt für alle Namensgruppen, die
eine eigene Seite haben. **606 Links** sind es insgesamt:

| Gruppe | Links |
|---|---|
| Städte | 40 von 40 |
| Zaubersprüche | 10 von 10 |
| Tore | 13 von 13 |
| Gegner | 8 von 8 |
| Personen | 535 |

#### Abschnittsweise, nicht über das ganze Dokument

Die Lösung von Teil 117 — alles unterhalb von »## Die Personen« —
trug nicht mehr. Jetzt ordnet `NAMENSTEILE` jeder Überschrift ihre
Sammlung zu, und der Text wird Abschnitt für Abschnitt bearbeitet.

Das löst die Kollisionen von selbst: *Hido* in der Städtetabelle
führt zur Stadt, *Hido* im Personenteil zur Person. Dasselbe gilt
für *Kyofu* (Spruch) und *Kodoku* (Tor).

#### Zwei Dinge, die ich erst beim Nachzählen fand

**Die Städtetabelle führt die Nummer in der ersten Spalte.** Dort
zu ersetzen hätte aus der »1« einen Link gemacht. Für Städte gilt
darum Spalte 2, für alle anderen Spalte 1.

**Gegner haben zwei Namen.** Erst kamen nur 6 von 8 Links zustande.
Der Grund: Die Seiten heißen nach dem Namen draußen auf der Karte,
und der ist oft deutsch — `drachen.html`. In der Stadt heißt
dasselbe Wesen aber *Geisha*, und so steht es im Dokument. Jetzt
führt jeder der beiden Namen auf dieselbe Seite, und es sind 8 von 8.

#### Was absichtlich ohne Link bleibt

Die vierzehn Waffen und Rüstungen. Zu ihnen gibt es keine
Einzelseiten, nur `ausruestung.html` — vierzehn gleiche Links
dorthin helfen niemandem. Das steht jetzt auch im Dokument. Dazu die
drei Anreden *-san*, *-chan*, *-sama*: Endungen, keine Dinge.

Geprüft: von jeder Gruppe der erste und letzte Link einzeln abgerufen
(zehn Stichproben, alle 200), dazu `pruefen.py` über alle 27 015
Verweise.

### Teil 119 — Der Begrüßungstext steht ganz mittig

Bisher stand auf der Startseite nur der **erste** Absatz mittig, die
beiden anderen linksbündig darunter — das sah aus wie ein Versehen.
Jetzt steht der ganze Text aus `start.md` mittig.

Die Ursache lag im CSS: `.inhalt:has(.kacheln) .vorspann` traf nur
den ersten Absatz, denn nur der bekommt diese Klasse. Die Regel
gilt jetzt für alle Blöcke im Inhalt, ausgenommen die Überschrift
(die kommt nicht aus `start.md`) und die Kacheln (die haben ihre
eigene Ausrichtung).

#### Fast hätte ich den Text umgebaut

Beim Nachsehen zeigte `cat -n` die Datei mit drei Textzeilen
unmittelbar untereinander, ohne Leerzeilen — **das stimmte nicht.**
Das Werkzeug `rtk`, das hier die Shell-Ausgaben kürzt, läßt leere
Zeilen weg. In Wahrheit sind es drei durch Leerzeilen getrennte
Absätze.

Schlimmer: Nach meiner Änderung am Kommentarkopf fehlten die
Leerzeilen auch in der Datei, und aus drei Absätzen war einer
geworden. Aufgefallen ist es nur, weil das HTML plötzlich ein `<p>`
statt drei hatte — eine Zahl, die vorher und nachher verglichen
werden konnte. `git diff` bestätigte es dann: drei gelöschte
Leerzeilen, die ich nie anfassen wollte.

Also die Datei aus `HEAD` zurückgeholt, die Kommentaränderung neu
gemacht und sofort nachgemessen: Leerzeilen da, vier Absätze, und
der Diff zeigt nur noch die beabsichtigte Zeile.

**Merken:** Ausgaben von `cat`, die über `rtk` laufen, taugen nicht
zur Prüfung von Leerzeilen. Dafür den Text in Python zerlegen und
die Zeilen einzeln einrahmen.

Geprüft: drei Absätze im HTML, alle drei `text-align: center`, die
Überschrift und die Kacheln unverändert linksbündig.

### Teil 120 — Zwei Dinge hießen `marke`

Im Assembler sah jedes Sprungziel falsch aus: An seiner Stelle
klaffte eine Lücke, und der Befehl der Zeile stand allein und
verrutscht da. In `Datenformate.md` etwa fehlte `ZSDATCPYA`, und
`LDA (ZPA),Y` hing zwei Zeilen tiefer schief im Block.

#### Die Ursache war ein Klassenname zu viel

Der Einfärber gibt einem Sprungziel `class="marke"`. Diese Klasse
war aber schon vergeben — an die **Wortmarke im Seitenkopf**:

```css
.marke {
  display: block; width: 260px; height: 64px;
  text-indent: -9999px; overflow: hidden;
}
```

Das ist der alte Kniff, mit dem ein Schriftzug durch ein Bild
ersetzt wird: Der Text wandert 9999 Punkte nach links aus dem Bild.
Angewandt auf ein Assembler-Label heißt das: ein Block von 260 × 64
Punkten, dessen Beschriftung niemand sieht. Genau die Lücke.

Die spätere Regel `.analysetext .marke { color: … }` gab zwar Farbe
und Gewicht, konnte aber `display`, `width`, `height` und
`text-indent` nicht zurücknehmen — sie setzt diese Eigenschaften gar
nicht erst.

#### Behoben, und zwar am richtigen Ende

Das Sprungziel heißt jetzt `sprungmarke`. Die Wortmarke behält
ihren Namen, denn sie hatte ihn zuerst und ihre Regel ist richtig.
**138 Labels auf 16 Seiten** sind betroffen gewesen.

Im Quelltext steht jetzt ein Hinweis an der Stelle, damit der Name
nicht wieder zurückfällt.

#### Nachgemessen

Die Marke ist wieder `display: inline`, `text-indent: 0`, gelb und
68 Punkte breit statt 260. Über alle Blöcke einer Seite gezählt:
**null Marken, die nicht inline stehen.** Die Wortmarke im Kopf ist
unverändert 260 × 64 mit ihrem versteckten Text.

Nebenbei gelernt: Generische Klassennamen wie `marke`, `kopf` oder
`zeile` sind in einem gewachsenen Stylesheet eine Falle. Der Fehler
fiel erst auf, als jemand hinsah — die Seite hat nie gemeldet, daß
sie etwas versteckt.

### Teil 121 — Luft, die niemand getippt hat

Im Fließtext stand »…und `OPFER` , wobei« — ein Abstand vor dem
Komma. In der Quelle steht keiner; er kam allein aus der Polsterung
des Inline-Codes (`padding: 1px 5px`).

Gemessen, bevor ich etwas änderte: **957 Stellen**, an denen ein
Satzzeichen unmittelbar auf Code folgt, und **345**, an denen eines
davorsteht — meist die öffnende Klammer.

CSS allein kann das nicht lösen: Es gibt keinen Weg, ein Element
danach zu fragen, ob rechts von ihm ein Komma steht. Also entscheidet
es der Renderer beim Einsetzen des Codes, wo der Nachbar bekannt ist,
und vergibt `eng-links` oder `eng-rechts`. Das CSS nimmt dort die
Polsterung auf einen Punkt zurück.

Nachgezählt: genau 345 und 957 Klassen vergeben — dieselben Zahlen
wie bei der Messung vorher.

#### Ein zweiter Fund im selben Bild

Beim Nachsehen fiel in derselben Liste auf: `**und übergibt erst
dann Beute und Erfahrung.**` stand mit Sternchen im Text statt fett.

Die Ursache: Die Fettschrift reicht in der Quelle über **zwei
Zeilen**, und Listenpunkte wurden zeilenweise gerendert — die erste
Hälfte fand ihr Gegenstück nicht, die zweite auch nicht. Bei
gewöhnlichen Absätzen gibt es das nicht, die werden gesammelt und
gemeinsam gerendert (`inline(' '.join(absatz))`).

Jetzt sammelt auch der Listenpunkt seinen Rohtext und wird daraus
neu gerendert. **Sechs Stellen auf fünf Seiten** waren betroffen,
jetzt sind es null. Die Listen sind dabei heil geblieben: 10 063
`<li>` und ebenso viele `</li>`.

#### Mein eigener Fehler unterwegs

Mein erstes Änderungsskript brach ab, weil ich die Zeile, die die
Zähler anlegt, falsch erraten hatte. Das war die glückliche
Variante: Der Abbruch kam **vor** dem Schreiben, die Datei blieb
unberührt, und die Fehlermeldung nannte die richtige Zeile. Hätte
ich stattdessen blind ersetzt, stünde jetzt eine halbe Änderung in
der Datei.

### Teil 122 — Wie im Kampf geschlagen und geschossen wird

TS fragte, wie der Kampf im Original funktioniert: Nahkampf, der
eigene Schuß (Shuriken, Schiff) und der Schuß der Gegner (Drache).
Die Antwort stand teils in `Kampfsystem.md`, das Entscheidende aber
nicht — also im Assembler nachgesehen und als Abschnitt 2a ergänzt.

#### Der Befund, der alles zusammenhält

**Nah- und Fernkampf sind dieselbe Mechanik.** Beide legen ein
Waffen-Sprite auf Platz 4, beide prüfen Berührung mit `PLRHITCHK`.
Der einzige Unterschied ist ein Job:

```asm
MEJOB6          RTS
```

Job 6 tut nichts — das Sprite bleibt vor der Figur stehen, 25
Durchläufe lang. Das *ist* der Schlag. Die Jobs 0 bis 3 dagegen
bewegen es in eine Richtung, und das ist der Schuß.

Welche Waffe welchen Job bekommt, hängt an **Bit 7 von `SHOTCOL`**,
plus dem Speer, der in `WEAPONON` namentlich genannt wird
(`CMP #8 ;SPEER`). Sieben der zwanzig Waffen sind Fernwaffen.

#### Zwei Dinge, die ich nicht erwartet hatte

**Diagonal greift kein Gegner an.** `ATTACKCHK` prüft erst Y, dann
X; steht der Spieler schräg, fällt die Routine durch beide Zweige
und tut nichts. Wer sich diagonal hält, ist sicher.

**Ein Gegner mit Nahkampfwaffe kann gar nicht schießen.** `SETSHOT`
prüft dieselbe Bedingung wie der Spieler — kein Bit 7, kein Schuß.
Und selbst mit Fernwaffe entscheidet je Durchlauf ein Münzwurf
(`LDA RANDOM / BMI`).

#### Zum Drachen

Er führt den **Feuerball** (Nr. 16), dieselbe Waffe wie Tatsu und
Magman, Schaden 9, Treffer 35 — und dieselbe, die der Spieler als
Zauber wirkt. Zusammen mit Harpie (Speer), Shikome (Kurzbogen),
Tengu und Ninja (Shuriken) sind es sieben von zweiunddreißig Arten,
die auf Entfernung angreifen können.

Alles aus `NIPPON.asm` belegt; die Waffen- und Gegnerwerte stammen
aus `kampf.json`, das aus `SHOTDAT` ($7580) erzeugt wird.

### Teil 123 — Der Kampf bekommt fliegende Waffen

Nach den Befunden aus Teil 122 sollten alle vier Abweichungen weg:
keine Geschosse, keine Reichweite, diagonale Angriffe, Hieb nur übers
Menü. Festgehalten als [E-035](Dokumentation/Entscheidungen.md).

#### Die Sprites lagen schon da

In `Referenzen/C64/Editor1b/` stehen `shots` (32 Sprites) und
`shots 2` (3 Sprites) — zusammen die Nummern 216 bis 250, genau die
Spanne, die `SHOTSHAPE` nennt. Der Feuerball ist im ASCII-Abzug
sofort zu erkennen. Dazu `shotdat bas`, das wir nicht brauchten,
weil `SHOTDAT` ohnehin im Spielbinary steht.

Neu ausgelesen: `SHOTSHAPE` und die vollen `SHOTCOL`-Bits. Bit 6 und
Bit 7 zusammen sagen, wie die Richtung den Versatz bestimmt — vier
Fälle, vom runden Shuriken ohne Lagen bis zum Speer mit zweien. Die
Reihenfolge in `WEAPONON` ist dabei entscheidend: Die Form wird noch
mit der **Richtung** gerechnet, erst danach setzt die Routine den Job
auf 6.

#### Ein Befund, den ich in Teil 122 übersehen hatte

```asm
                DEC PLRHITCTR
                BNE PLRHITCHX
                LDA SMCOL+4
                BMI PLRHITCHX     ; Fernwaffe: bleibt, fliegt weiter
PLRHITCHE       LDX #4
                JSR SPRITEOFF     ; Nahkampfwaffe: weg
```

Die 25 Durchläufe gelten **nur für den stehenden Hieb**. Ein
fliegendes Geschoß läuft weiter, bis es trifft oder aus dem Bild
fliegt. Ich hatte die Zahl vorher für beide gelesen.

#### Was im Browser nachgemessen ist

Vor dem Umbau griffen alle acht Nachbarfelder an. Danach:

```
  Lage            Bushi      Drache
  oben           SCHLAEGT   SCHLAEGT
  links oben     —          —
  vier hoch      —          SCHIESST
  schraeg weit   —          —
```

Der Hieb im laufenden Spiel, über einen Prüfzugang gemessen, der nur
mit `cheat=1` entsteht:

```
    80 ms  [{"waffe":"Hände","feld":[115,136],"job":6,"lebt":42}]
   480 ms  [{"waffe":"Hände","feld":[115,136],"job":6,"lebt":2}]
   560 ms  []
```

Das Sprite steht ein Feld in Blickrichtung, rührt sich nicht und
vergeht nach einer halben Sekunde — die 25 Durchläufe des Originals.
Antippen schlägt zu und läßt den Symbolmodus zu; Halten über 300 ms
öffnet ihn und legt kein Geschoß an. Beides gemessen.

**Noch nicht im Bild gesehen habe ich das Fliegen.** Dafür braucht es
eine Fernwaffe, und der Weg dorthin (Schiff holen, einsteigen) war
gerade im Gange, als TS das Testen übernommen hat. Die Flugbahn ist
durch die Tests belegt, nicht durch den Augenschein.

#### Ein Umweg beim Messen

Mein erster Versuch verglich Bildpunkte vor und nach dem Hieb — 7446
Punkte Unterschied, konstant über eine Sekunde. Das war kein
Waffensprite, sondern der Tod: Drei Gegner hatten einen Anfänger
erschlagen, und ich maß das Hauptmenü. Der zweite Versuch mit
abgeschalteten Angriffen zeigte 1256 Punkte, aber auch die kamen vom
Gegner nebenan, nicht von der Waffe. Pixel zählen taugt nicht, wenn
sich im Bild noch anderes bewegt; der Prüfzugang hat die Frage in
einem Zug beantwortet.

22 neue Tests, alle beim ersten Lauf grün. Insgesamt 635.

### Teil 124 — Am Hafen wurde schon gekämpft

TS fiel auf, daß er im Startbildschirm angegriffen wird. Der Befund
stand schnell fest, und er ist älter als der neue Kampf.

`neuAnfangen()` setzt den Ort **vor** der Einleitung:

```js
ort = { art: "welt" };
held.spalte = weltdaten.start.spalte;
...
await einleitungSpielen();    // dauert
amSpielen = true;             // erst danach
```

Die Einleitung hat ihre eigene Schleife und ihre eigenen
Tastenhandler, **aber die Hauptschleife läuft daneben weiter**. Sie
ruft `gegnerzug()`, und der prüft nur `ort.art !== "welt"` — was zu
diesem Zeitpunkt längst „welt" ist. Also erschienen Wesen auf dem
Startplatz in Nippon und schlugen zu, während die Figur am Hafen
entlanglief. Zu sehen war davon nichts: Die Einleitung malt ihr
eigenes Bild darüber.

Der Riegel heißt `amSpielen`, und es gab ihn schon — die Bedingung
`ruht` kannte ihn nur nicht:

```js
const ruht = !amSpielen || rolle.offen || admin.offen
  || standmenue.offen || iconmodus || gestorben;
```

`amSpielen` ist genau dafür gedacht („Im Hauptmenü, in der
Einleitung und nach dem Tod"). Damit ruhen auch die Personen und die
Schritte: Bisher lief die Weltfigur mit, wenn man am Hafen nach
links ging, denn `gedrueckt` wird von den Haupthandlern gefüllt, die
während der Einleitung mithören. Derselbe Fehler, dieselbe Zeile.

Dazu werden die Geschosse jetzt überall dort mit abgeräumt, wo auch
die Gegnerwelt geleert wird — sieben Stellen, von `neuAnfangen` über
das Betreten einer Stadt bis zum Spruch *Feinde fort*.

#### Die `.replace()`-Falle, schon wieder

Mein Skript meldete neun Einfügungen bei sieben Vorkommen. Grund:
`    gegnerwelt.leeren();` (vier Leerzeichen) ist ein Teilstring von
`        gegnerwelt.leeren();` (acht), also traf die erste Ersetzung
auch die eingerückten Fälle und die zweite setzte noch eine Zeile
dazu. Zwei Stellen hatten die Zuweisung doppelt, eine davon falsch
eingerückt. Der Diff zeigte es sofort — die Zahl neun war das
Warnsignal.

Die Korrektur ist nicht im Spiel nachgemessen, weil TS das Testen
übernommen hat. Sie ist aus dem Quelltext zwingend: `amSpielen` wird
erst hinter `await einleitungSpielen()` gesetzt.

### Teil 125 — Das Testmenü zieht hinter einen Tastengriff

TS: „änder das cheat menü, es soll nicht mehr über den URL Parameter
verfügbar sein, sondern über einen versteckten Keystroke. Beim Mac über
Option-#, bei windows entsprechend über Ctrl-#"

Der Parameter `cheat=1` war von Anfang an ein schwaches Versteck. Eine
Adresse steht in der Verlaufsliste des Browsers, wandert beim
Weiterreichen eines Links mit, landet in Lesezeichen und bleibt im
Gedächtnis, wer sie einmal gesehen hat. Auf nippon-museum.de soll
niemand zufällig an einen Schalter geraten, der Gold setzt und Sprüche
verschenkt.

#### Warum `code` und nicht `key`

Der eigentliche Kniff steckt in der Frage, *woran* man die Taste
erkennt. Auf dem Mac verwandelt die Wahltaste das Zeichen: Aus `#`
wird auf deutschem Layout ein `'`. Wer `e.key` prüft, prüft also das
falsche. Die **Lage** der Taste ändert sich dagegen nie — sie heißt
`Backslash`, auch wenn dort eine Raute aufgedruckt ist (auf
amerikanischer Tastatur liegt die Raute über der Drei, darum gilt
`Digit3` ebenso). Die Befehlstaste schließt aus: Cmd-# gehört dem
Browser.

#### Ein Umschalter, der gleich aufgeht

`freischalten()` legt den Zugang um und öffnet das Menü im selben Zug.
Das ist kein Komfort, sondern die einzige Rückmeldung, die es gibt:
Ein versteckter Griff, der nichts sichtbar tut, lässt einen rätseln,
ob er gesessen hat. Derselbe Griff noch einmal sperrt wieder — das
Menü fällt zu, eine halbfertige Zahleneingabe verfällt, und das
Fenster nach innen (`globalThis.nippon`) wird abgeräumt, damit nach
dem Sperren auch nichts mehr nachzumessen ist.

#### Was bewusst **nicht** gespeichert wird

Ein Eintrag im `localStorage` wäre bequemer — einmal freischalten und
Ruhe. Aber dann bliebe er stehen, und auf einem geteilten Rechner
hätte jeder spätere Spieler das Menü mit. Ein Tastengriff nach dem
Neuladen ist der kleinere Preis. Der gemerkte **Startplatz** liegt
weiter im `localStorage`, ist aber ohne Menü wirkungslos.
`?stadt=<nr>` bleibt ebenfalls, denn der Parameter verrät nichts und
verschenkt nichts.

#### Geprüft

`npx tsc --noEmit` sauber, **637 Tests** grün (einer fiel weg —
`cheatErlaubt` gibt es nicht mehr —, drei kamen dazu: die beiden
Tastenkombinationen samt der Fälle, die *nicht* zählen, und der
Umschalter mitsamt der verfallenden Eingabe). Produktionsbau
100,91 kB, Homepage 711 Seiten und 27 020 Verweise, alle Ziele
vorhanden; die beiden neuen sind die Querverweise auf E-036.

**Nicht geprüft:** ob der Griff an einer echten Tastatur sitzt. Dazu
braucht es einen echten Tastendruck — synthetische Ereignisse aus dem
Browser-Werkzeug tragen `code` und `key`, die ich selbst hineinschreibe,
und beweisen deshalb nichts über das Layout. Das muss TS ausprobieren.

### Teil 126 — Die Landkarte zeigt die Stadt, und C fällt weg

TS: „Stop. Die Landkarte kann nur in der Stadt aktiviert werden und
zeigt nur diese. Alt-# öffnet immer das cheat-menü. die taste C ist
dafür nicht mehr vorgesehen. Auch den Hinweis in der Fußzeile
entfernst du"

#### Ein Lesefehler, der ein Jahr alt war

Ich hatte in `Originalanalyse.md` geschrieben, die Landkarte zeige die
**Weltkarte**, weil `I17CEXLD` aus `MAPRAM` liest und `CITYLDIN`
sechzehn Sektoren dorthin lädt. Der Fehler steckte im Namen: Ich hielt
`CITYLDIN` für einen Weltkartenlader. Es ist der **Stadtlader**.
`CITYLOADC` setzt davor `MAPFLG = 1` — wir sind in einer Stadt — und
lädt dann die Stadtkarte nach `MAPRAM`. Sechzehn Sektoren à 256 Byte
sind 4096 Felder, und das ist genau eine Stadt: 64 × 64.

Zwei weitere Stellen sagen dasselbe, und ich hatte sie beide zitiert,
ohne sie zu Ende zu lesen:

- `ICON17C` druckt `CITYNAME` — den Namen der Stadt, in der man steht.
- Der Standort kommt aus `CSCANPTR`, dem Zeiger in die **Stadt**karte,
  nicht aus den Weltkoordinaten.

Drei Belege, alle in dieselbe Richtung, und ich hatte sie gegen den
einen Namen abgewogen, den ich falsch verstand. Die Lehre ist nicht
„genauer lesen", sondern: Wenn drei Stellen dasselbe sagen und eine
widerspricht, ist die eine erklärungsbedürftig, nicht die drei.

Das Spiel zeigt jetzt die Stadtkarte, mit den Farben des
**Stadt**zeichensatzes, und außerhalb einer Stadt heißt es „HIER IST
KEINE LANDKARTE."

#### Das Testmenü: ein Griff, sonst nichts

Die Taste **C** ist raus — als Öffner und als Schließer. Ein
Buchstabe ist kein Versteck, und wer in einem Namensfeld ein C tippt,
soll nicht unversehens im Testmenü landen. Geblieben sind
Wahltaste-# (Strg-# unter Windows) als Umschalter und **Esc** zum
Schließen. Der Hinweis in der Fußzeile ist ganz entfernt: Ein
Versteck, das sich ankündigt, ist keines.

Das Fenster nach innen (`globalThis.nippon`) hängt jetzt an `benutzt`
statt an `erlaubt` — einmal offen gewesen, bleibt es für die Sitzung
da. Wer messen will, soll das Menü dafür nicht offen halten müssen.

#### Geprüft

`npx tsc --noEmit` sauber, **635 Tests** grün. Im Browser war ich
davor so weit gekommen, daß die Landkarte draußen den Weltblock zeigte
— also genau der Fehler, den TS gemeldet hat.

**Nicht geprüft:** die neue Fassung im Spiel. Der synthetische
Tastendruck, mit dem ich den Griff im Browser nachstellen wollte,
wurde vom Auto-Modus abgewiesen; einen Umweg dafür zu suchen verbietet
sich. Die Probe im Spiel steht also aus.

### Teil 127 — Der Kampf übersteht das Neuladen

TS fragte, ob der Reload auch den laufenden Kampf samt Gegnern und
Wesen mitnimmt. Er tat es nicht: `standUebernehmen` räumte die
Gegnerwelt ab und setzte `imKampf` auf falsch. Wer mitten im Kampf F5
drückte, behielt jeden Treffer, den er eingesteckt hatte — die Gegner
aber waren fort. Auf die Frage, ob das bleiben soll: „ja", also
ändern.

#### Was jetzt mitgeht

Die Wesen auf dem Schirm, jedes mit Art, Stellung, Trefferpunkten,
Blickrichtung, Laufbild, Schrittzähler und dem Feindlichkeitsmerkmal,
dazu die Angabe, ob gerade gekämpft wird. `Gegnerwelt` hat dafür zwei
neue Methoden: `alsStand()` gibt **Abschriften** heraus — ein Verweis
würde sich weiter mit dem Spiel verändern —, und `ausStand()` stellt
sie wieder hin. Letzteres nimmt höchstens `GEGNER_PLAETZE` Wesen an,
denn ein Stand von außen darf beliebig viele behaupten, und es zieht
für jedes Wesen einen Wartezähler ab, damit die Rechnung des Originals
aufgeht: Zähler plus Wesen ist stets drei.

Die Wiederherstellung steht **hinter** dem Stadtzweig, denn `betreten`
leert die Gegnerwelt selbst. Stünde sie davor, wäre die Arbeit gleich
wieder zunichte.

#### Was bewußt nicht mitgeht

Fliegende Waffen — ein Geschoß lebt eine halbe Sekunde, und einen
Bruchteil davon zu konservieren hieße nichts. Die Stadtleute: Sie
stehen wieder auf ihren Startplätzen und tragen keinen Zustand mit
sich. Die Wartezähler der leeren Plätze werden neu gewürfelt; ihr Sinn
ist nur, daß sich der Schirm nicht sofort wieder auffüllt.

#### Die Fassungsnummer bleibt bei 1

Das Feld `kampf` ist freiwillig. Ein alter Stand ohne es wird gelesen
wie bisher — dann stand eben niemand da. Eine neue Fassungsnummer
würde alte Stände abweisen, ohne daß an ihnen etwas falsch wäre. Ist
das Feld aber da, muß es vollständig sein: `istKampf` prüft jedes
Zahlenfeld jedes Gegners. Eine Datei von außen ist nichts, dem man
trauen müßte, und ein halb verstandener Gegner wäre schlimmer als gar
keiner.

#### Eine Lücke in E-029, die ich damals nicht sah

E-029 argumentiert, der fortlaufende Faden hebele die Sperre
`SAVEGAME` nicht aus, weil immer nur der neueste Augenblick dasteht
und sich nichts zurückspulen lasse. Das stimmte — nur führte der
Ausweg nicht in die Vergangenheit, sondern auf ein leeres Feld: Die
Gegner wurden beim Laden gelöscht. Die Absicht des Originals war
gewahrt, die Wirkung nicht.

#### Geprüft

`npx tsc --noEmit` sauber, **642 Tests** grün (sieben neue: Abschrift
statt Verweis, Wiederherstellung von Stellung und Trefferpunkten, die
Obergrenze von drei Wesen samt Wartezählern, das Abräumen, die
Lesbarkeit alter Stände und zwei Proben, daß ein halber Kampfteil den
ganzen Stand durchfallen läßt). Im Spiel nicht nachgemessen.

### Teil 128 — „Kräftigen", und A34 ist beantwortet

TS fragte, was „Kräftigen" beim Heiler bedeutet und ob es stimmt, daß
es auch wirkt, wenn die Stärke schon auf dem Maximum steht. Ja — das
ist gerade der Zweck: `SHOP12R1` setzt Stärke **und Höchststärke** auf
48, den absoluten Höchstwert des Spiels, für zwölf Stunden. „Heilen"
füllt bis zum persönlichen Höchstwert, „Kräftigen" hebt ihn.

Drei Feinheiten dazu: Er stapelt nicht, kostet aber trotzdem
(`SHOPDEAL1` kassiert, bevor `DEC TEMPSTR / BNE` abbricht). Wer schon
48 hat, bekommt für sein Geld nichts. Und nach Ablauf holt `PLRTSTR`
den alten Höchstwert zurück.

#### A34, beantwortet vom Autor

Daran hängt die alte Frage A34: `SHOP14` will vor dem Anheben eines
Höchstwerts einen laufenden Trank beenden, vergleicht dafür aber
`SHOPRAM+4` (ein Index, Stärke = 0) mit der Konstanten `STR` (eine
Bitmaske, Wert 1) — und trifft damit das Geschick.

TS: „ich denke, es war eine verwechslung, anders ergäbe es keinen
Sinn."

Damit ist es kein mutmaßlicher Fehler mehr, sondern ein belegter. Der
Schaden ist doppelt, was ich vorher nicht sauber auseinandergehalten
hatte: Das **Stärke**-Rätsel verpufft (der Trank läuft weiter, die
Staffel springt wegen der 48 gleich auf 47, und beim Ablaufen holt
`PLRTSTR` den alten Wert zurück), und das **Geschick**-Rätsel kostet
einen laufenden Trank vorzeitig.

#### Eine Abweichung, die bisher nirgends stand

Beim Nachsehen fiel auf: Wir bilden den Sonderfall **gar nicht** nach.
`raetsel.ts` kennt `staerkeZaehler` nicht. Im Stärkefall kommt
dasselbe heraus wie im Original — auch bei uns steht `maxStr` während
des Tranks auf 48, die Staffel gibt 47, und `staerketrankAblaufen`
setzt auf `alteMaxStr` zurück. Beim Geschick-Rätsel weichen wir ab:
Bei uns bleibt ein laufender Trank bestehen.

Das stand in keiner Datei, obwohl es eine Abweichung vom Original ist.
Jetzt steht es in `Raetselsystem.md` unter „Was bei uns davon
ankommt". Was damit geschehen soll, entscheidet TS.

### Teil 129 — Der Fehler aus A34 ist behoben

TS wählte von den drei Möglichkeiten die dritte: beheben.

`raetsel.ts` beendet jetzt einen laufenden Stärketrank, wenn ein
**Stärke**-Rätsel gelöst wird — der alte Höchstwert kehrt zurück, und
erst darauf setzt die Staffel ihre nächste Stufe. Ein Rätsel auf eine
andere Fähigkeit läßt den Trank laufen; den sinnlosen Zweig beim
Geschick bauen wir nicht nach.

#### Warum das E-002 nicht widerspricht

„Das Original ist die Wahrheit, auch wo es sich irrt" schützt davor,
eigene Vorstellungen für Befunde zu halten. Es verlangt nicht, jeden
Tippfehler mitzuschleppen. Hier steht die **Absicht** im Quelltext
selbst: Der Sonderfall ist da, und er ist da, um den Spieler zu
schützen — nur die Prüfung daneben. Dazu kommt, daß dieser Fehler
nicht als Eigenart spürbar wird, sondern als Verlust: Wer ihn bemerkt,
hält ihn für einen Fehler unserer Umsetzung, denn er sieht nur, daß
sein Rätsel nichts gebracht hat. Und jedes Rätsel ist nur einmal
lösbar.

Was das Original tatsächlich tut, bleibt in `Raetselsystem.md`
beschrieben. Wir wissen es nicht weniger, weil wir es anders machen.

#### Geprüft

`npx tsc --noEmit` sauber, **645 Tests** grün (drei neue: der Trank
wird beendet und die Staffel setzt auf dem alten Wert auf — 20 → 24
statt der wirkungslosen 47 —, ein Geschick-Rätsel läßt ihn laufen, und
ohne Trank funkt `alteMaxStr` nicht dazwischen).

### Teil 130 — Ein Fernsehbild über das Spiel

TS: „durch den damaligen Einsatz von Fernsehern als Monitor für den
C64 waren die Grafiken nicht so scharf zu sehen, wie hier. gibt es
einen Filter, der das emulieren könnte?" — und nach der Übersicht:
„baue weg A mit schalter im testmenü".

#### Der Punkt, den die meisten CRT-Filter verfehlen

Am Fernseher verschmiert das Bild **nur waagerecht**. Das FBAS-Signal
überträgt die Farbe mit weit geringerer Bandbreite als die Helligkeit;
Farben laufen seitlich ineinander, die Zeilen bleiben scharf. Genau
daher kommt der C64-Kniff, aus zwei abwechselnden Farbspalten eine
dritte Mischfarbe zu machen. Ein rundes Weichzeichnen, wie CSS
`blur()` es kann, trifft das nicht.

Ein SVG-Filter kann es: `feGaussianBlur stdDeviation="x 0"` verwischt
waagerecht und läßt die Senkrechte in Ruhe. Darum liegt der Filter als
Inline-SVG in der Seite, das Canvas trägt `filter: url(#roehre)`, und
das Strahlen entsteht im selben Durchgang — zweite, weite Unschärfe,
mit `screen` daraufgeblendet.

Die **Zeilenlücken** kommen dagegen als eigene Schicht darüber. Das
ist kein Umweg, sondern die Sache selbst: Sie entstehen am
Bildschirm, nicht im Signal, und dürfen deshalb nicht mitverwischen.

#### Alles hängt am Zoomfaktor

Das Bild ist 320 × 200 und wird ganzzahlig vergrößert, ein Spielpunkt
ist also `zoom` Bildschirmpunkte breit. Schmier (0,55 × zoom),
Strahlen (2,2 × zoom) und Zeilenteilung (genau `zoom`) müssen
mitwachsen. Die Teilung ist der heikle Wert: Jede andere als genau ein
Spielpunkt ergäbe Schwebungen, und beim Rollen wanderten dunkle Bänder
durchs Bild.

Unter dreifacher Vergrößerung gibt es **keine** Zeilen. Bei
zweifacher wäre jede zweite Bildschirmzeile dunkel — das nimmt dem
Bild die Hälfte seines Lichts und macht es unleserlich, statt es alt
aussehen zu lassen.

#### Im Browser angesehen

Diesmal habe ich es gesehen, nicht nur gerechnet: Ich habe die
CSS-Klasse von Hand gesetzt — den Filter, nicht das Testmenü — und
denselben Ausschnitt zweimal vergrößert. Ohne Filter steht die Schrift
gestochen da; mit Filter sind die Zeilenlücken deutlich, die
Buchstabenränder weich und seitlich verlaufen, und das Ganze bleibt
lesbar. Genau das war gewollt.

#### Eine Doppelung, gleich wieder beseitigt

Die Strahlstärke stand zuerst an zwei Stellen: als Konstante
`STRAHLSTAERKE` im Modul und fest im `slope`-Attribut des HTML. Einer
der beiden Werte wäre eines Tages der falsche gewesen. Jetzt setzt das
Modul auch diesen Wert.

#### Geprüft

`npx tsc --noEmit` sauber, **652 Tests** grün (sieben neue: das
Mitwachsen mit der Vergrößerung, der Schmier unter einem ganzen
Spielpunkt, die Zeilenteilung für sechs Zoomstufen, die Schwelle bei
drei, die Tiefe als Schleier statt Wand, `roehreSetzen` ohne `document`
— und der Schalter F im Testmenü).

### Teil 131 — F gehört allen, nicht nur dem Testmenü

TS: „Das Fernsehbild kann immer per ‚F' ein und ausgeschaltet werden.
Nimm es aus dem Cheat Menu heraus"

Richtig einsortiert ist es damit zum ersten Mal. Das Fernsehbild ist
keine Entwicklungshilfe, sondern Geschmackssache — der eine will das
Bild von 1988, der andere das scharfe, und beide sind gewöhnliche
Spieler. Die haben im Testmenü nichts verloren, erst recht nicht
hinter einem versteckten Tastengriff.

**F** liegt jetzt ganz vorn in der Tastenweiche: vor dem Testmenü, vor
der Schriftrolle, vor dem Symbolmodus. Nur **hinter** dem
Standfenster, und das aus gutem Grund — dort wird ein Name getippt,
und ein F gehört dann in den Namen und nicht an den Bildschirm.

#### Die Wahl überlebt das Neuladen

Das war nicht ausdrücklich verlangt, folgt aber aus dem Auftrag: Was
jederzeit umschaltbar ist, ist eine Einstellung, und eine Einstellung,
die jedes F5 vergißt, ist ein Ärgernis. Sie liegt in
`nippon.fernsehbild` **neben** dem Spielstand, nicht darin: Das
Fernsehbild gehört zum Gerät, nicht zum Charakter. Wer einen alten
Stand lädt, bekommt nicht dessen Bildschirmeinstellung dazu.

Alles, was dort nicht ausdrücklich „an" sagt, heißt aus — ein kaputter
Eintrag ebenso wie ein Browser, der den Speicher verweigert (privates
Fenster, `file://`). Dafür stehen zwei Tests mit einer Attrappe, einer
davon mit einem Speicher, der bei jedem Zugriff wirft.

Dazu steht F jetzt auch in der Fußzeile der Seite, bei den anderen
Tasten. Es ist kein Versteck.

#### Geprüft

`npx tsc --noEmit` sauber, **654 Tests** grün. Der alte Admin-Test ist
umgedreht: Er prüft jetzt, daß F im Testmenü **nichts** tut und dort
auch nicht mehr steht.

### Teil 132 — Warum der Spieler nie müde wird

TS: „analysiere über den sourcecode noch mal das Schlafen. Der Spieler
wird nie müde. ausserdem gibt es glaube ich ein Schlafen-Sprite.
weiterhin gibt es pro Stadt ein Feld, wo man im Gasthaus aufwacht"

Alle drei Punkte stimmen. Der Reihe nach.

#### Die Uhr zählt nur zwei von sechs Zählern

`CLOCKE0` — der Stundenschlag des Originals — ruft sechs Routinen:
`PLRSLEEP`, `PLRHUNGER`, `PLRTSTR`, `HITREST`, `PLRSICK`, `SPELLSOFF`.
`zeitSchritt()` in `bewegung.ts` ruft davon **zwei**: den Stärketrank und
das Ende der Spruchwirkungen. Es steht sogar als Kommentar dort —
„Hunger, Schlaf und Krankheit folgen mit den Zuständen".

Also wird `held.schlaf` nie heruntergezählt. Der Startwert aus
`chardat.beginner` ist 8, und `darfSchlafen` verlangt `< 8`. Damit ist
nicht nur die Müdigkeit ohne Wirkung — **das Schlafen-Symbol ist im Spiel
vollständig tot**: Es antwortet seit jeher und für immer „IHR SEID NICHT
MÜDE". Dasselbe gilt für Hunger (bleibt auf 24) und Krankheit, und
`HITREST`, die dreistündliche Regeneration aller vier Werte, fehlt ganz.

Für den Einbau sind zwei Feinheiten wichtig, die beim Lesen auffielen:
`ASLEEP` setzt `SLEEPCTR` vor der Schleife auf 245 — das ist −11, und
sechs Durchläufe von `PLRSLEEP` kommen auf −17, treffen also weder die
Warnschwelle −1 noch die Zusammenbruchschwelle −6. Ohne diesen Griff
löst der Schlaf im Schlaf den nächsten Zusammenbruch aus. Und die
Schlafschleife ruft je Stunde `CLOCKEXE` mit `X = 0, Y = 1`, also einen
vollen `CLOCKE0`: Sechs Stunden Schlaf kosten sechs Stunden Vorrat, und
keine Spruchwirkung übersteht eine Nacht. Unser `stundeWeiter()` in
`dienste.ts` läßt nur den Stärketrank ablaufen.

#### Es sind zwei Schlafsprites, nicht eines

`LABEL.asm` führt vier Sondersprites der Spielfigur beieinander:
`SWIMSHP` 251, `MEDISHP` 252, `SLEEPSHP1` 253, `SLEEPSHP2` 254. Weil
`$E000` Block 128 ist, liegt die VIC-Bank bei `$C000` und die vier
Blöcke damit lückenlos von `$FEC0` bis `$FFBF` — die obersten 256 Byte
des Speichers. Gefunden haben wir sie in der Datei `B` der
Spieldiskette, die nach `$E000` lädt, bei Versatz `$1EC0`.

Ausgelesen und als Bitpaare ausgedruckt zeigen sie genau das, was ihre
Namen sagen: 252 eine hockende Gestalt, 253 eine waagerecht liegende mit
dem Kopf rechts, 254 eine liegende unter einem senkrechten Mast. Das ist
der Schläfer an Bord, und `ASLEEP` wählt danach: `SHAPE` 1 (Schiff) →
254, sonst 253 — und wer auf dem Pferd sitzt, steigt vorher ab
(`JSR LSTEEDIN` mit gesetztem Carry).

Dabei fiel nebenbei auf, daß `V1` keine Bildschirmadresse ist, sondern
die erste von drei Sprite-Tabellen zu je 35 Byte, die der
Rasterinterrupt abarbeitet; `V1+27` ist der Bildzeiger der Spielfigur.

Im Spiel fehlen alle vier. `bild.ts` behilft sich mit
`SCHWIMM_LAGE % 8` — das nimmt das vierte Laufbild statt des echten
Sprites 251.

#### Das Feld heißt `CTAVPOS`

Es war schon dokumentiert, nur nicht mit dem Quelltextbeleg: `SHOP13`
rechnet `CTAVPOS − ATTACKSPA` nach `MAPCX128`. Die beiden Abzüge 18 und
6 sind der feste Abstand zwischen Ausschnittsecke und der Figur, die
immer in der Mitte steht; der Abzug setzt sie also genau auf `CTAVPOS`.
`PLRHITB` rechnet dasselbe rückwärts und bestätigt mit seinem `LSR`
zugleich die Einheit: halbe Kacheln.

Neun der vierzig Städte haben eine Taverne, bei den übrigen steht 255.
Das Feld liegt als `tavernenplatz` in `staedte.json` und ist in
`stadt.ts` richtig beschrieben — benutzt wird es nirgends. Wer in der
Taverne schläft, wacht bei uns dort auf, wo er sich hingelegt hat.

### Teil 133 — Die Stunde schlägt endlich vollständig

TS: „ja, bau alle drei ein, bedenke auch die Wachhunde und was sie für
eine Auswirkung haben"

Der Hinweis auf die Hunde war der wichtigste, denn er führte auf eine
Stelle, die ich beim Lesen überflogen hatte.

#### Was der Wachhund wirklich tut

In der Doku stand bisher, er lasse den Schlaf zehnmal schneller
vergehen, und das sei „reine Darstellung". Das erste stimmt, das zweite
nicht. In der Warteschleife steht mehr als das Warten:

```
ASLEEPA   LDA #1 / JSR LTIMER
          JSR JOYSTICK          ← und darin: JSR KOLLISION
          DEC FOUNDVAR / BNE ASLEEPA
```

`KOLLISION` ruft über `KOLL1EXE` das `GETHIT` des Spielers. Wer neben
einem Gegner einschläft, wird im Schlaf getroffen — der Hund kürzt die
Gelegenheit dazu auf ein Zehntel. Bewegt werden die Gegner dabei nicht,
`MEJOB` läuft nur aus der Hauptschleife; es trifft also, wer schon
danebensteht. 700 Gold sind damit erklärt.

Nebenbei ließ sich die Dauer beziffern: `LTIMER` mit A = 1 gibt Timer A
`$FFFF` und läßt Timer B einen Unterlauf zählen — 65.536 Takte, rund
66,5 ms. Eine Schlafstunde dauert 2,7 Sekunden, mit Hund 0,27. Eine
wache Spielstunde braucht fast eine halbe Minute: **im Schlaf läuft die
Zeit elfmal schneller.**

#### Und was das Pferd angeht

```
CMP #2 / BNE ASLEEPD
LDA #0 / STA SHADEFL
SEC
JSR LSTEEDIN
```

Das `SEC` hatte ich für Beiwerk gehalten. Es ist keins: `LSTEEDIN` prüft
mit `PLP / BCC` genau dieses Carry und setzt bei gesetztem
`STEEDSTAT = 1`. **Wer im Flug einschläft, dessen Pferd lahmt** und muß
in den Stall. Dieselbe Stelle bestraft die mißglückte Landung.

#### Eine Stunde, eine Rechnung

Beim Einbau zeigte sich der eigentliche Schaden: Es gab **zwei**
Stundenrechnungen — `zeitSchritt` in bewegung.ts und ein kleineres
`stundeWeiter` in dienste.ts für den Schlaf —, und beide kannten nur
zwei der sechs Zähler. Das ist derselbe Fehler wie die doppelte
Strahlstärke beim Fernsehbild, nur folgenreicher.

Also zog die ganze Uhr nach `zustaende.ts`: Müdigkeit, Hunger,
Krankheit, Erholung, Stärketrank, Sprüche, dazu Tagesanbruch, Sack und
Hund. In bewegung.ts blieb `zeitSchritt`, das die Minuten zählt und zum
vollen Schlag `stunde()` ruft. Der Schlaf ruft dieselbe Stunde sechsmal.

Damit er sich trotzdem vorführen läßt, ist `schlafgang` ein **Generator**,
der nach jeder Stunde anhält; `schlafen` läuft ihn in einem Zug leer, für
die Taverne und die Tests. Gerechnet wird nur im Generator.

#### Was dabei auffiel

`ASLEEP` setzt `SLEEPCTR` vor der Schleife auf 245 = −11. Sechs Stunden
kommen auf −17 und treffen weder die Warnschwelle −1 noch die
Zusammenbruchschwelle −6 — beides sind exakte Vergleiche. Ohne diesen
Griff löste der Schlaf im Schlaf den nächsten Zusammenbruch aus.

Die Prüfung „nicht hungrig, nicht krank" steht **hinter** der Schleife,
und die Schleife senkt den Hungerzähler. Wer mit weniger als sechs
Stunden Vorrat einschläft, bekommt die drei Trefferpunkte also nicht —
das mußten vier Tests lernen, die bisher das Gegenteil behaupteten.

Und `HITREST` steht hinter `PLRHUNGER`: Wer in dieser Stunde hungrig
geworden ist, erholt sich nicht mehr.

#### Die Sprites

`Editor1b/div spr` trug die vier Sondersprites die ganze Zeit — 251 bis
254 in derselben Reihenfolge wie im Speicher. Der Export macht daraus
`sondersprites.png` mit der Ebene für die Spielerfarbe. Sie gehen allem
vor, auch dem Schiff, denn `ASLEEP` und `ICON6` schreiben den
Spritezeiger geradeheraus. Darum hat der Schlaf an Bord sein eigenes
Bild.

#### Das Bett in der Stadt

`tavernenbett` rechnet `CTAVPOS` von halben auf ganze Kacheln, und
`taverne()` setzt den Helden dorthin, bevor es schläft. Neun der vierzig
Städte haben eine Taverne.

#### Was das Spiel jetzt härter macht

Es ist **möglich zu verhungern**, und der Startcharakter hat nichts zu
essen. Nach 24 Stunden beginnt der Hunger zu zehren, nach weiteren acht
ist er mit seinen acht Trefferpunkten tot. Der Laden mit den Rationen
ist kein Schmuck, sondern der erste Weg. Wer krank einschläft, wacht
womöglich nicht mehr auf: sechs Stunden zu drei Trefferpunkten sind
achtzehn.

#### Geprüft

`npx tsc --noEmit` sauber, **667 Tests** grün, darunter elf neue für die
Zähler und einer für die Versetzung. Produktionsbau 104,83 kB.

### Teil 134 — Die Figur geht in halben Feldern

TS: „Überprüfe bitte nochmal die Position des Spielers. Meiner Meinung
nach steht er nie direkt zentriert auf einem Feld und ich glaube mich zu
erinnern, dass er auch genau zwischen zwei Feldern stehen konnte. Ich
weiss das, weil der Eingang zur Stadt Akuji auf dem Land genau zwischen
den Türmen lag. Auch das Sprechen mit dem Buddha war in der Mitte.
Kontrolliere hier nochmal den Original Sourcecode"

Die Erinnerung stimmt in jedem Punkt, und sie betrifft etwas
Grundsätzliches, das wir seit der ersten Zeile anders gebaut haben.

Daß `PLRPOSX` in halben Feldern zählt, wußten wir seit Sitzung 20. Wir
hatten es aber für eine **Zähleinheit der Datentabellen** gehalten und
überall `>> 1` gerechnet. Es ist mehr: Es ist das Raster, in dem die
Figur sich bewegt.

#### Fünf Belege, die einander stützen

`SETMAPCTR` macht je Schritt genau ein `INC MAPCX128`, und der Zähler
läuft über `AND #127` von 0 bis 127 — 128 Stellen für 64 Kacheln.
`RAMPOS` beginnt mit zwei `LSR`, bevor es die Kacheladresse rechnet.
Das Scrollen läuft über acht Takte (`SCROLLFL = 7`), und acht Punkte
sind eine halbe Kachel von sechzehn.

Dann gibt es eine Routine, die es nur geben kann, wenn halbe Stellen
vorkommen: **`RIGHTPOS`** prüft mit zweimal `LSR / PHP`, ob beide
Koordinaten gerade sind. Fünf Stellen verlangen das — `ICON14` (Schatz
heben), `SEARCHEXE` und `CSEARCH` (suchen), `SPELL5` (Mauern
durchschreiten), `LEAVESHIP`. Wer auf einer halben Stelle steht, bekommt
von `ICON14` „HIER IST NICHTS": Unter ihm ist dann keine Kachel.

Und der stärkste Beleg steht in `chardat.beginner`: Der
Startcharakter beginnt auf **243/271 — beide ungerade**. Das Spiel fängt
diagonal zwischen vier Feldern an.

#### Das Paritätsmuster

Ich habe alle Ortstabellen durchgezählt und für jeden Ort die Kachel
links und rechts der Halbstelle nachgesehen. Das Ergebnis ist
makellos: **Jeder zweikachelige Ort sitzt auf einer ungeraden
Halbspalte, jeder einkachelige auf einer geraden.**

Alle 13 Zeittore ungerade. Alle 6 Zeitberge ungerade, durchweg zwischen
„Fuji l" und „Fuji r". Von den 41 Orten 19 ungerade — und das sind
genau die Städte (57 \| 58), Burgen (47 \| 48) und Schlösser (51 \| 52);
die geraden sind Dörfer, Schreine und der Einsiedler, alle einkachelig.
Artefakte, Sprüche, Statuen und alle 565 Personen: durchweg gerade.

Akuji ist das Musterbeispiel: Halbspalte 249, links Kachel 57
„Stadt l", rechts 58 „Stadt r". Der Eingang liegt genau zwischen den
Türmen, so wie der Autor es erinnert.

#### Nebenbei zwei Richtigstellungen

Für den **Liegeplatz** steht der Beleg jetzt im Quelltext statt nur auf
der Karte: `MYSHPCITY` beginnt mit `LDA PLRPOSX / LSR / CMP SHIPPOS` —
erst halbieren, dann vergleichen. `CSHIPPOS` ist damit als einziges der
vier Stadtfelder zweifelsfrei in ganzen Kacheln, und zwar aus demselben
Grund, aus dem die anderen es nicht sind: Dort fehlt das `LSR`.

Das **magische Feld** hatte ich als „ganze Kacheln" geführt, weil es
unmittelbar mit der Spielerposition verglichen wird. Richtig ist das
Gegenteil: Gerade weil `CSEARCHA` es ohne `LSR` vergleicht, zählt es in
halben. Daß alle 18 Werte gerade sind, hat die Verwechslung verdeckt.

#### Was das für uns heißt

`held.spalte` und `held.zeile` zählen in ganzen Kacheln. Die 19 Orte, 13
Tore, 6 Zeitberge, 7 Tavernenbetten und 13 Stadtstartplätze mit
ungerader Stelle liegen bei uns deshalb eine halbe Kachel zu weit links,
und `RIGHTPOS` hat keine Entsprechung, weil die Frage nie „nein" lauten
kann. Der Umbau wäre tief: Koordinaten, Kollision über zwei Kacheln
(`PLRRAM1`/`PLRRAM2`), Zeichnen mit Achtpunktversatz, alle Ortstabellen,
Spielstände. Darum erst der Befund, dann die Entscheidung.

### Teil 135 — Der Umbau auf halbe Felder

TS: „befund pushen und umbauen. wir können immer noch zurückgehen, oder?"

Ja — und ich habe es doppelt abgesichert: Der Befund ging auf `main`
(`bd3992e7`, gepusht), der Umbau läuft im Branch `halbfelder`. Ein
`git checkout main` wirft nichts weg.

#### Wie ich vorgegangen bin

Zuerst habe ich die letzten offenen Fragen geklärt, damit ich nicht auf
Vermutungen baue. Zwei Antworten waren entscheidend:

**Wie zeichnet das Original bei halber Stellung?** `SETEPOSIN` hat es:

```
LDA MAPCX128 / LSR
LDA #0
BCC SETEPOSC
SBC #8                ; Halbstellung: acht Punkte nach links
```

Die Sprites der Gegner sitzen im **ganzen** Raster (`SPRORIGIN` rundet
mit `AND #254` ab); steht die Figur dazwischen, wird alles um acht Punkte
verschoben. Damit war klar, wie unsere Anzeige es machen muß.

**Wie prüft es die Begehbarkeit?** `PLPOSCMP` fragt `PLRRAM1` **und**
`PLRRAM2` — zwei Kacheln. Mit `PLPOSDATX/Y` für die erste und
`PLPOSDATS/Z` für die zweite ergibt sich: Die Figur belegt zwei mal zwei
Halbfelder, also genau eine Kachel, und vor ihr liegen zwei Halbfelder
nebeneinander. Beide müssen frei sein.

Danach: ein neues Modul `halbfeld.ts` mit den Umrechnungen, `RIGHTPOS`
und den `PLPOSIT`-Tabellen. Dann habe ich die beiden Felder im
Charakter umbenannt — `spalte` → `halbSpalte` — und mir von TypeScript
alle 268 betroffenen Stellen zeigen lassen. Das war Absicht: Hätte ich
nur die Einheit gewechselt und die Namen gelassen, wäre jede übersehene
Stelle stillschweigend falsch geblieben.

Eine ist mir trotzdem fast entwischt: `{ ...held(), spalte: s, zeile: z }`
in einem Test. TypeScript prüft überschüssige Eigenschaften nur bei
direkter Zuweisung, nicht über eine Zwischenvariable — der Test lief
weiter und prüfte nichts mehr. Erst die rote Ampel hat ihn verraten.

#### Was dabei noch herauskam

Beim Durchgehen von `landen()` fiel eine falsche Zahl auf, die seit
Sitzung 22 in der Doku stand. `PLAYERB` ruft `MAPMOVE` genau einmal, und
das ist ein **Scrolltakt**, also ein Punkt — acht Takte machen einen
Schritt. Die 96 Aufrufe der Pferdelandung sind damit zwölf **halbe**
Felder, also sechs Kacheln. Wir hatten zwölf ganze gelesen; der Auslauf
ist halb so lang wie gedacht. Die Konstante `LANDEWEG = 12` bleibt
richtig, seit wir Schritte zählen, und sie heißt jetzt auch nicht mehr
`AUFRUFE_JE_KACHEL`, sondern `AUFRUFE_JE_SCHRITT`.

Zwei Prüfungen konnte ich dabei strenger machen, als sie waren. Die
Landung verlangt im Original `LDA PLRRAM1 / CMP PLRRAM2`, also daß
**beide** Kacheln gleich sind — das ging bisher nicht, weil wir nur eine
führten. Jetzt geht es. Und das Goldsammeln antwortet „HIER IST NICHTS",
wenn man zwischen zwei Feldern steht, wie `ICON14` es tut.

#### Alte Spielstände

Die wollte ich nicht wegwerfen. Das Format steigt auf Fassung 2, und
`aufHalbeFelder` rechnet Stände der Fassung 1 beim Lesen um: Stelle der
Figur und gemerkter Weltplatz verdoppeln sich, Schiff und Pferd nicht —
die zählen auch im Original in ganzen Kacheln (`MYSHPCITY` und `LSTEEDB`
halbieren beziehungsweise rechnen über `POSTOBLCK`).

#### Stand

675 Prüfungen, alle grün; davon sieben neue für das Rechenmodul selbst.
Der Bau läuft, die Webseiten bleiben unverändert — `marker.py` halbiert
beim Einlesen, die Weltkarte dort ist in Kacheln gerastert.

Was ich **nicht** geprüft habe: wie es sich spielt. Das übernimmt der
Autor.

#### Nachtrag: der Weg zurück blieb offen

Der Autor hatte gefragt, ob wir immer noch zurückkönnen. Deshalb lief
der Umbau nicht auf `main`, sondern im Branch `halbfelder`: Der Befund
aus Teil 134 ging sofort auf `main`, der Umbau daneben. So blieb ein
`git checkout main` die ganze Zeit ein vollständiger Rückweg, ohne daß
etwas verworfen werden mußte.

Beim Pushen fiel noch ein Rest auf. In `Datenformate.md` stand der
Warnabsatz „Unsere Neuimplementierung weicht hier ab — `held.spalte`
zählt in ganzen Kacheln" unverändert da, obwohl ihn derselbe Umbau
gerade erledigt hatte. Das ist die typische Lücke zwischen Analyse und
Arbeit: Der Absatz war richtig, als ich ihn schrieb, und drei Stunden
später falsch. Er steht jetzt in der Vergangenheitsform, weil er für
Spielstände der Fassung 1 weiterhin gilt.

Nach dem Spieltest des Autors ging `halbfelder` ohne Merge-Commit nach
`main` — die Entwicklung lief linear, `main` war nicht weitergerückt.

### Teil 136 — Drei Punkte, die man nur von vorn sieht

Thorsten hatte nach dem Umbau zwei Dinge gesehen: „Die Position des
Spielers vorne/hinten ist etwas nach links verschoben. Die Angriffswaffen
sind auch versetzt vom Spieler Sprite."

Beides stimmte, und beides hatte einen eigenen Grund.

#### Warum ausgerechnet vorne und hinten

Wir zeichnen jedes Sprite mittig auf seine Kachel: vier Punkte nach
links, drei nach oben, denn ein Sprite ist 24 × 21 groß und eine Kachel
16 × 16. Das ist für die Gegner richtig — ihre Bilder füllen das Sprite
mittig aus.

Das Bild der Figur tut das nicht. Es belegt nur die Spalten 0 bis 17
ihres 24 Punkte breiten Sprites und liegt damit drei Punkte links aus
der Mitte. Wer es mittig auf die Kachel setzt, setzt die Figur drei
Punkte zu weit links.

Das Original weiß das. `SETPLRSPR` holt die Stelle der Figur nicht aus
der Spritetabelle, sondern schreibt sie als feste Zahl hin: 175 und 102.
Ein Gegner auf derselben Kachel bekäme aus `SEPOSDTXL`/`SEPOSDTY` die
Werte 172 und 99. **Drei Punkte weiter rechts und drei tiefer** — genau
die Berichtigung, die das linkslastige Bild braucht.

Daß Thorsten es an den Bildern von vorn und von hinten gesehen hat und
nicht an denen von der Seite, ist der schönste Teil des Befundes: Diese
beiden Bilder sind in sich seitengleich, also verrät jede Unwucht sich
sofort. Ein Seitenbild ist ohnehin unsymmetrisch, da fällt nichts auf.

Eine Unstimmigkeit bleibt und steht jetzt als [A42] in den offenen
Fragen: Dieselbe Rechnung setzt die Gegner acht Punkte weiter rechts,
als wir sie zeichnen. Senkrecht trifft sie auf den Punkt, waagerecht
nicht. Ich habe die Gegner darum gelassen, wo sie sind — ihre Bilder
sitzen mittig im Sprite, und mittig auf der Kachel sehen sie richtig
aus. Nur das Verhältnis der Figur zu ihnen, und das ist belegt, habe ich
hergestellt.

#### Die Waffe hing am Raster statt am Werfer

Der zweite Befund war eine Folge des Umbaus auf halbe Felder. Wir haben
das Geschoß an die Kachel gehängt, von der aus geworfen wurde. Steht die
Figur zwischen zwei Feldern, liegt die Kachel acht Punkte neben ihr —
und die Waffe entsprechend auch.

Im Original ist das anders gelöst, und zwar sauberer, als ich es gebaut
hatte. `WEAPONON` führt **zwei** Stellen nebeneinander: Das Sprite
übernimmt die Koordinate des Schützen und zieht genau sechzehn Punkte
ab, die Trefferprüfung bekommt davon getrennt eine gerundete Kachel
(`SMXPOS+4`). Punktgenaue Anzeige, gerasterte Rechnung — und beides darf
auseinanderliegen.

Das heißt auch: Eine Waffe sitzt so wie der, der sie geworfen hat. Die
eigene bekommt darum den Versatz der Figur, die fremde den der Gegner.

Beim Nachrechnen fiel noch auf, daß `kampfstelleVon` die halbe Stelle
zweimal rundete und dabei die ungerade Hälfte verlor. Jetzt rechnet es
wie das Original: `MAPCX128 + ATTACKSPA`, und erst ganz am Ende wird
halbiert.

680 Prüfungen, alle grün; vier neue, darunter drei in einer eigenen
Datei für die Frage, wo ein Sprite auf seiner Kachel sitzt.

### Teil 137 — Warum der Tanto reichte

Thorstens Befund nach dem Spielen: „funktioniert besser und ist dichter
am Original. Der Kampf ist selbst mit Tanto kein Problem. Überprüfe mal
den Schwierigkeitsgrad."

Er hatte recht, und der Grund war ein einziger fehlender Merker.

#### Ein Hieb, fünfzig Würfe

Unser stehender Hieb blieb nach dem Zuschlagen ein halbe Sekunde liegen
— das stimmt, das Original tut es auch. Nur haben wir ihn in **jedem**
Takt neu gegen den Gegner gerechnet, der darauf stand. Bei zehn
Millisekunden je Takt waren das bis zu fünfzig Angriffswürfe für einen
Tastendruck. Daß der Tanto zwei Schadenspunkte macht, fällt dann nicht
mehr ins Gewicht: Allein die Aussicht auf den kritischen Treffer, vier
Prozent je Wurf, macht aus fünfzig Würfen fast neunzig Prozent.

Das Original hat dagegen ein Bit. `PLRHITCHK` prüft als erstes Bit 6 von
`SMFIXPERS+4` und springt bei gesetztem Bit sofort ans Ende; `PLRHITCHC`
setzt es, sobald das Waffensprite einen Gegner **berührt**. Nicht beim
Treffer — bei der Berührung. Wer danebenhaut, hat seinen Hieb genauso
verbraucht. Die Fernwaffe verschwindet danach, die Nahkampfwaffe bleibt
liegen und richtet nichts mehr aus.

Dasselbe gilt auf der Gegenseite: `KOLL1EXE` setzt dieselbe Marke für
die Gegnerwaffe. Bei uns verging die Nahkampfwaffe des Gegners zwar
richtig, seine Fernwaffe aber blieb liegen und traf weiter — derselbe
Fehler, nur zu unseren Ungunsten.

#### Die zweite Bremse, die ganz oben stand

Beim Nachlesen fiel noch etwas auf, das ich bisher überblättert hatte.
Es sind drei Zeilen am Anfang von `PLAYER`:

```asm
                JSR PLRHITCHK
                LDA PLRHITCTR
                BEQ PLAYERE
                JMP KOLLISION
```

Solange der Hiebzähler läuft, kommt die Hauptschleife **gar nicht** bis
zum Joystick. Kein Schritt, kein zweiter Hieb, nichts — nur `KOLLISION`,
also das Zuschlagen der Gegner. Und `PLRHITCHD` wartet dabei je
Durchlauf einen CIA-Zeitgeber ab, den `MAINTIMER` mit $8080 lädt: 33,4
Millisekunden, fünfundzwanzigmal, zusammen **835 Millisekunden**.

Damit ist auch eine alte Zahl berichtigt. In `geschoss.ts` stand seit
Sitzung 22 „fünfundzwanzig Durchläufe zu zwanzig Millisekunden, also
eine halbe Sekunde". Die zwanzig Millisekunden waren geraten — der
Rasterinterrupt läuft so, die Hauptschleife nicht.

Jeder Hieb ist im Original also eine Wette: ein Angriff, gekauft mit
einer knappen Sekunde Wehrlosigkeit, während die Gegner im
Rasterinterrupt weiterziehen.

#### Nachgemessen

Mit beiden Berichtigungen sieht der Startcharakter (STR 8, BEW 5, TRE 8,
keine Rüstung) so aus: Eine Fledermaus kostet sechs Hiebe, eine Spinne
acht — beide gut zu schaffen. Eine Viper kostet neununddreißig Hiebe,
also eine halbe Minute, und trifft dabei in achtundachtzig Prozent der
Fälle; dreiundzwanzig ihrer Treffer genügen. Ein Oger ist mit dem Tanto
mathematisch möglich und praktisch Selbstmord.

Genau so soll es sein. Der Tanto ist eine Anfängerwaffe, und er bleibt
eine.

#### Eine dritte Kleinigkeit

`GETWPNP` entscheidet mit `CPY #16`, ob die Waffenkenntnis zählt, und
`CPY` steht auf der **geführten** Waffe (`SMWEAPON`), nicht auf der
getragenen. Bei uns las `angriffswert` die Kenntnis immer an der
getragenen ab. Das fällt nur an einer Stelle auf, dort aber deutlich:
Wer zu Pferd oder an Bord kämpft, führt die Kanone, und die zählt
vierfach — bei uns bisher einfach.

### Teil 138 — Ein Byte, das zweimal gelesen wird

> „prüf auch die Gegnerzüge und die Begegnungsrate"

Zwei Aufträge in einem Satz. Die Begegnungsrate war schnell abgehakt:
Sie stimmt. `SETETIMER` würfelt auf der Weltkarte zwei Zähler, die
`SETENEMY` ineinander abzählt — ein bis vier Runden zu je bis zu 256
Durchläufen, im Mittel gut fünfhundert. Da `ENEMY` die Arbeit reihum an
die drei Gegnerplätze weiterreicht, kommt jeder nur jeden dritten
Rasterdurchlauf an die Reihe, also alle sechzig Millisekunden. Rund eine
halbe Minute bleibt ein frei gewordener Platz leer, und genau das rechnet
unsere `wartezeit` seit Sitzung 22 nach. Nichts zu tun.

Die Gegnerzüge waren eine andere Geschichte.

#### Wo die Taktung wirklich steht

Ich hatte nach einer Routine gesucht, die entscheidet, *wann* ein Gegner
zieht — und keine gefunden, weil es keine gibt. `MESETJOB` fragt nur, ob
der laufende Job fertig ist (`LDA SMJOBPTR,X / BMI MESETJOBB`), und setzt
dann sofort den nächsten. Es gibt keine Pause zwischen zwei Zügen. Die
ganze Taktung steckt in `MOVENEMY`, und zwar in einem einzigen
Tabellenbyte: `ESPD`.

Dieses Byte trägt **zwei** Zahlen, und das Programm liest es an zwei
Stellen verschieden aus. `MOVENEMY` nimmt `AND #7` — das ist das Tempo,
also wie viele Rasterdurchläufe auf einen Jobtakt gehen. `SETHIT` nimmt
viermal `LSR` — das sind die oberen vier Bits, und die sind die Dauer
eines Hiebs.

Unser Export warf diese Hälfte weg. In `export.py` stand
`"tempo": f["tempo"][i] & 7`, und die oberen vier Bits gingen über Bord,
bevor sie je jemand gesehen hatte. Sie standen in keiner Tabelle, in
keinem Autorenzettel und in keiner Dokumentationszeile.

#### Was ein Job ist

Dazu brauchte es noch das Stück, das ich bis dahin nicht gelesen hatte.
`MESETJOBH` setzt `SMBITCTR` auf sieben, und die vier Bewegungsjobs
schieben das Sprite je Takt um zwei Punkte weiter. Acht Takte, sechzehn
Punkte — **ein Job ist genau ein Feld**. Ein Feldwechsel kostet also
`8 × tempo` Rasterdurchläufe, das sind je nach Art 320 bis 960
Millisekunden.

Bei uns wartete ein Gegner statt dessen `(zufall & 15) + 1` Züge zu je
220 Millisekunden, im Mittel also fast zwei Sekunden. Das war ein
Lesefehler mit Ansage: Der Kommentar im Typ sagte schon „Schritte bis zur
nächsten Entscheidung (SMSTPCTR)" — die Absicht war richtig, die
Umsetzung hatte aus den Schritten eine Wartezeit gemacht. `SMSTPCTR` ist
nämlich kein Wartezähler, sondern ein **Wegvorrat**: ein bis sechzehn
Felder geradeaus, dann würfelt das Wesen eine neue Richtung. Bei
feindlichen spielt er keine Rolle, weil `SETATTACK` die Richtung ohnehin
überschreibt.

#### Der heimliche Ausgleich

Und dann wurde es interessant. Das `ORA #128` in `SETHIT` verdoppelt die
Hiebdauer, weil `MEJOB5` den Zähler erst von 128+n auf 127 laufen läßt
und ihn danach noch einmal von n auf null setzt. `SETSHOT` läßt das
`ORA #128` weg, und bei einer Fernwaffe biegt `MEJOB5` über das Bit 7 in
`SMCOL+4` gleich ab — ein Schuß bindet den Schützen nur halb so lange.

Daraus ergeben sich Zahlen, die das Spiel in einem neuen Licht zeigen:

- Der Drache braucht für einen Hieb **2,90 Sekunden**.
- Der Riese sogar **3,00 Sekunden**.
- Der Ninja schlägt alle **0,56 Sekunden** zu und wirft alle **0,24
  Sekunden** ein Shuriken.

Der Spieler kommt seit Teil 137 auf 0,835 Sekunden je Hieb. Das heißt:
Nicht der stärkste Gegner ist der gefährlichste, sondern der schnellste.
Ein Ninja hat weniger Trefferpunkte als ein Oger und einen viel
schlechteren Abwehrwert — und ist trotzdem der schlimmere Gegner, weil er
doppelt so oft zuschlägt, wie man zurückschlagen kann. Dieser Ausgleich
war bei uns vollständig verschwunden, weil alle Gegner mit demselben
festen Takt liefen.

#### Nachgemessen, diesmal mit beiden Uhren

Die Tabellen aus Teil 137 zählten jede Seite für sich. Jetzt ließ sich
der Zweikampf wirklich durchrechnen, mit beiden Rhythmen zugleich. Je
5000 Kämpfe, Startcharakter mit Tanto gegen Katana:

Die Fledermaus und die Spinne verliert man nicht, mit keiner Waffe. Die
Viper schafft der Tanto in drei von fünf Fällen, das Katana immer. Beim
Ninja kippt es: acht Prozent mit dem Tanto, siebenundsechzig mit dem
Katana. Oger und Bushi sind mit dem Katana gut zu schaffen (82 und 91
Prozent), der Behemoth gerade noch (51). Gegen Magman und Drachen hilft
auch das Katana nichts mehr — die vier bis sieben Prozent Siege dort sind
keine Kämpfe, sondern Glücksfälle: Sie fallen nach wenigen Sekunden, und
das kann nur der kritische Treffer aus `GETDAMAGE` gewesen sein.

Das ist eine stimmige Kurve. Man flieht vor dem Drachen, und das soll man
auch.

#### Noch zwei Kleinigkeiten aus demselben Stück Quelltext

`MESETJOBE` probiert bei einem versperrten Zielfeld die nächste Richtung,
zyklisch, bis zu viermal — so weit reicht `JOBDIRCTR`. Erst wenn alle
vier zu sind, setzt `MESETJOBF` den Ruhejob, und der dauert 87 Takte.
Eine eingeschlossene Fledermaus steht damit fast sieben Sekunden still.
Bei uns gab ein Gegner nach einem einzigen Versuch auf und probierte beim
nächsten Zug dieselbe Richtung noch einmal.

Und der Takt selbst: Unsere Hauptschleife hatte für die Wesen einen
eigenen Zugtakt von 220 Millisekunden. Der ist zu grob, um fünf
verschiedene Tempi und vierzehn verschiedene Hiebdauern auseinanderzu-
halten. Er ist jetzt durch den Rasterdurchlauf ersetzt, zwanzig
Millisekunden, so wie `IRQA` ihn liefert — und die Zahl der verstrichenen
Durchläufe wird gerechnet, nicht von der Bildwiederholrate übernommen.
Die Stadtleute behalten ihren alten Takt; wie das Original sie taktet,
ist eine andere Frage.

### Teil 139 — Dieselbe Tabelle, eine Diskette weiter

> „ja"

A43 war die Frage, die ich am Ende von Teil 138 selbst gestellt hatte:
Woher nehmen die Stadtleute ihr Tempo? Meine Vermutung war, daß dieselbe
Zwei-in-einem-Struktur dahintersteckt. Sie war richtig, nur noch einfacher
als gedacht.

#### Es ist buchstäblich dieselbe Routine

`FIXPERS4C` blendet eine Person ein, wenn man am Fensterrand an ihr
vorbeiläuft. Und am Ende steht:

```asm
                LDA FIXPTYP,Y
                AND #31
                STA MOMTYP
                JSR SETEPOSIN
                JSR SETENEMYF
                LDA #0
                STA SMSTPCTR,X
```

`SETENEMYF` ist die Routine, die auch einen Gegner aufstellt — mitsamt
`LDA ESPD,Y / STA SMSPD,X`. Eine Stadtfigur ist kein eigener
Mechanismus, sondern ein Gegner mit anderer Herkunft: dieselben acht
Felder in `SMDAT`, dieselbe Tabelle, nur in der Fassung der
Stadtdiskette, die `WSPRLOAD` bei jedem Ortswechsel nachlädt.

Von 565 Personen in den vierzig Städten sind 199 beweglich. Die
siebzehn Mönche laufen mit Tempo 2, also ein Feld in 0,32 Sekunden; die
acht Oger und Riesen mit Tempo 6, also dreimal so langsam. Bei uns
liefen bisher alle gleich, mit `2 + zufall × 14` Zügen zu 220
Millisekunden.

Weil die Regeln dieselben sind, habe ich die Bewegungslogik in eine
gemeinsame Funktion `wandern` gezogen — Wegvorrat, vier
Richtungsversuche, Ruhejob — und sie dient jetzt beiden. Das Original
macht es genauso, und das ist kein Zufall: Es hatte den Speicher nicht,
um zweimal dasselbe zu schreiben.

#### Zwei Bytes, über die ich dabei gestolpert bin

In `CDATRAM`, den zwei Blöcken Stadtdaten, stehen zwei Felder, die wir
gar nicht exportieren — und beide steuern die Begegnungen in der Stadt.

`CTYPSPD` wandert über `MAPLOADR1` nach `SETJOBSPD`, und dort holt
`SETETIMER` es im Stadtzweig ab. Es ist die **Nachrückzeit der Stadt**,
und einunddreißig der vierzig Städte tragen hier eine schlichte 1: Dort
wird jeden dritten Rasterdurchlauf neu gewürfelt, und nur die
Begegnungsschwelle hält die Gegner auf. Sechs Städte haben 3, Arfni-Do
2, Hi-Do 4 — und Teijnashi hat **100**. Sechs Sekunden Ruhe, ehe ein
Platz überhaupt wieder bedacht wird. Jemand hat sich etwas dabei gedacht.

`CFIXTYP` ist der **feste Gegner einer Stadt**. Dasselbe Byte, das auf
der Weltkarte der erste Fluch setzt, steht in sieben Städten schon in
den Daten: Hayagake-Do bekommt den Mönch, Ubamachi und Samusa-Toshi die
Uba, Yugure den Kopf, Hayashi-Tori den Wani, Teijnashi den See-Wurm.
Wer dort einem Gegner begegnet, begegnet immer demselben.

#### Was dabei ans Licht kam

Beim Nachsehen, wo wir das einbauen müßten, fiel mir auf, daß es
nirgends hinpaßt: `gegnerzug` kehrt bei `ort.art !== "welt"` gleich am
Anfang zurück. **In unseren Städten erscheinen überhaupt keine Gegner.**
Das Original läßt sie dort sehr wohl auftreten — `SETETIMER` hat einen
eigenen Stadtzweig, `WSPRLOAD` lädt eigene Gegnerwerte, und acht der 32
Plätze der Stadttabelle sind genullt, damit sie dort *nicht* kämpfen.
Wir werten `stadtgegner` bisher nur für die Farbe der Sprites aus.

Das ist kein Nachtrag zu A43, sondern ein eigener Auftrag, und es steht
jetzt als A44 in den offenen Fragen. Angefaßt habe ich es nicht.

### Teil 140 — Nachtrag: zwei Fehler und ein Bit

Beim Nachsehen, wie groß A44 eigentlich wäre, habe ich zwei Fehler in
meiner eigenen Dokumentation von vor zehn Minuten gefunden — und
dahinter steckte mehr, als ich beim ersten Lesen gesehen hatte.

Die Fehler zuerst. Ich hatte die festen Gegnertypen der Städte in der
**Weltkartentabelle** nachgeschlagen. In der Stadt gilt aber die
Stadttabelle: Die 9 von Hayashi-Tori ist kein Wani, sondern ein
Philosoph, und die 25 von Teijnashi kein See-Wurm, sondern ein
Shugenja. Derselbe Fehler, vor dem ich in Sitzung 19 die Gegnerwerte
gerettet hatte, nur eine Ebene tiefer.

Und Mawari-Michi hatte ich mit „— (Bit 7 gesetzt)" abgetan, weil ich
gar nicht nachgesehen hatte, was bei gesetztem Bit 7 passiert. Das war
Bequemlichkeit, und sie hat mich die interessantere Hälfte des Befundes
gekostet.

#### Was wirklich dasteht

`GETETYP` verzweigt nach `MAPFLG`, und der Stadtzweig `SETCENEMY` liest
dasselbe Byte `CFIXTYP` ein zweites Mal — diesmal nur die Bits 5 und 6.
Dort stehen zwei Dinge, die nirgends sonst belegt sind.

**In der Stadt gibt es keine Begegnungsschwelle.** Jeder Zweig endet mit
`CLC`, also „Gegner erscheint". Die Tabelle `SETMENDAT`, die draußen mit
dem Erfahrungsstand verrechnet wird, kommt drinnen überhaupt nicht vor.
Was die Begegnungen in der Stadt bremst, ist allein `CTYPSPD`.

**Bit 3 der Gegnernummer trennt Menschen von Monstern.** `ORA #8` und
`AND #$F7` — zwei Befehle, und sie wählen die eine oder die andere
Hälfte der 32 Arten. Die Nummern mit gesetztem Bit 3 (8–15 und 24–31)
sind in der Stadttabelle genau die menschlichen Gestalten, die anderen
sechzehn die Ungeheuer. Keine Liste, keine Flagge, nur ein Bit, das in
der Reihenfolge der Tabelle steckt. Jemand hat die 32 Plätze so
angeordnet, daß diese Trennung umsonst zu haben war.

Damit ergibt sich für die vierzig Städte ein Bild, das zu ihren Namen
paßt: *Fuko-Mura*, das Unglücksdorf, ist als einzige Stadt ausschließlich
mit Ungeheuern besetzt. *Mawari-Michi* läßt alle 32 Arten zu.
*Maho-Tori*, *Yogan-Haikyo* und *Mokuteki* bekommen den Wert 255, und
der heißt `SEC` — dort erscheint überhaupt nichts. Drei sichere Orte.
Und *Teijnashi* ist doppelt ausgezeichnet: fester Shugenja und als
einzige Stadt `CTYPSPD` 100.

Die 31 übrigen Städte tragen 128, und das heißt „nur menschliche
Gestalten". Von denen kämpfen die Arten 8–11 und 24–27 gar nicht
(genullte Werte, Abschnitt 8a in Kampfsystem.md). Es bleiben Bushi,
Ninja, Priester, Händler, Pilger, Mörder, Mönch und Bauern — wer in
einer Stadt angegriffen wird, wird von einem Menschen angegriffen.

### Teil 141 — Gegner in der Stadt, und ein Dorf bekommt seine Leute

> „ja, sichere aber alles erstmal in einem branch. ich werde das
> überprüfen. kannst du auch die fehlende Stadt mit NPCs befüllen und ein
> image genauso wie die anderen Städte erzeugen? Dann wäre diese Lücke
> auch geschlossen"

Alles liegt im Branch `stadtgegner`. Zwei Aufträge, beide erledigt.

#### A44 — die Städte bevölkern sich

Nach dem Nachtrag aus Teil 140 war die Arbeit geradlinig: zwei Bytes
exportieren, die Ortsregeln als eigene Größe einführen, und `gegnerzug`
auch in der Stadt laufen lassen. Dazu `kampfwerte()`, das nachbildet, was
`WSPRLOAD` tut — in der Stadt gelten die Werte der Stadtdiskette, auch im
Kampf und beim Geschoß.

Gemessen, je 500 Läufe: In einer gewöhnlichen Stadt steht nach einer
Zehntelsekunde etwas im Bild, in Teijnashi nach sechs Sekunden, in
Maho-Tori, Yogan-Haikyo und Mokuteki nie. Eine Stadt ist also **belebt,
nicht gefährlich**: Nur ein Viertel erscheint feindselig, und von den
menschlichen Gestalten sind acht in der Stadttabelle genullt. Wache,
Geisha, Buddha und Philosoph laufen umher und sind Staffage.

#### D12 — der Plan von Tokoro Chian

Hier bin ich einen anderen Weg gegangen als den, der in der Frage
vorgezeichnet war. Dort stand, der Plan sei **neu zu erzeugen**, und
dafür müsse erst geklärt werden, woher die Beschriftungen kommen (HOTEL,
ALCHEMIST, WEIHER). Das war ein Umweg um ein Hindernis, das sich auch
umgehen läßt: Das vorhandene Bild ist ja richtig, es fehlen nur die
Figuren. Also dient es als **Untergrund**, und nur die zwölf Bewohner
kommen hinzu. Alles andere bleibt Zeichen für Zeichen, wie es war — die
Beschriftungsfrage stellt sich gar nicht.

Blieb, woher die Figuren nehmen. `Referenzen/townsprites/` schied aus:
Die Vorlagen dort sind 22 bis 24 Punkte breit, die Pläne aber 16, und wie
das Museum verkleinert hat, ist nirgends überliefert. Also habe ich die
Figuren **aus den anderen Plänen gelernt** — was dort steht, *ist* ja das
Ergebnis jener Verkleinerung.

Das brauchte drei Anläufe. Der erste nahm für jede Gestalt die Punkte,
die in allen Fundstellen gleich sind; bei häufigen Gestalten blieben
davon neun von 256 übrig. Der zweite stimmte punktweise ab und lieferte
Figuren, die aussahen wie durchlöchert. Erst der dritte traf: die
**häufigste Fassung** nehmen (das überstimmt Figuren, die auf einer
Beschriftung stehen), die durchsichtigen Punkte daran erkennen, daß sie
über mehrere Untergründe hinweg immer die Kachel zeigen, und zuletzt auf
die vier Farben kürzen, die ein C64-Sprite überhaupt haben kann.

#### Die Probe brachte den eigentlichen Fund

Als Probe läuft dasselbe Verfahren über die Pläne, die ihre Figuren schon
haben: Zu welcher Gestalt paßt ein Feld am besten, und ist das die, die
in den Daten steht? Beim ersten Durchgang: 316 von 539. Die Fehlzuordnungen
hatten ein Muster — 12 gegen 28, 14 gegen 30, 31 gegen 15, 25 gegen 9.
Lauter Paare mit Abstand sechzehn.

**Es gibt sechzehn Gestalten, nicht zweiunddreißig.** Maßgeblich sind die
unteren vier Bits, genau wie im Original, das die Spritenummer in
`MESETJOBK` mit `LDA MOMTYP / AND #15` bildet. Ein Pilger sieht aus wie
ein Bushi, ein Mönch wie ein Priester, ein Bauer wie ein Händler. Mit
dieser Lesart: **535 von 539**.

Die vier, die blieben, sind gar keine Figuren — an drei Stellen in
Hayashi-Tori und einer in Taiyo-Hoka steht ein Baum oder eine Statue.

Und Fujokawa fiel ganz heraus: Dort steht an **jeder** Stelle die falsche
Gestalt. Jede Figur paßt punktgenau zu einer anderen, aber einen festen
Versatz gibt es nicht — die zwölf Bilder wurden dort offenbar in anderer
Reihenfolge auf die Plätze gesetzt. Ein Fehler des Museumsbildes, nicht
unserer Daten. Das Werkzeug läßt Fujokawa beim Lernen aus.

Vorher wichen in Tokoro Chian null von zwölf Stellen vom Untergrund ab,
jetzt zwölf von zwölf. Die Leute sind da.

### Teil 142 — Die Pläne noch einmal, und diesmal richtig

> „Kannst Du die Städte für die Homepage neu erzeugen? Und zwar so, dass
> sie richtig sind? Ich denke auch an ein Layer für ‚Betretbar', welches
> in einigen Städten Geheimtüre anzeigt (wo man durchgehen konnte)"

Zwei Fragen standen vor der Arbeit, und beide waren im Quelltext zu
klären: Woher kommen die Aufschriften, und was macht eine Kachel
durchlässig.

#### Die Aufschriften sind Kacheln

Das hatte den ersten Versuch zum Umweg gemacht — ich hatte das alte Bild
als Untergrund genommen, nur um HOTEL und ALCHEMIST nicht nachbauen zu
müssen. Die Kachelliste beantwortet es in einer Zeile: **37 bis 60 sind
Buchstaben**, A bis Z ohne Q und X. Die Aufschriften stehen Zeichen für
Zeichen in den Kartendaten wie jede andere Kachel. Beim Neuzeichnen
kommen sie von selbst mit, und in Takedo steht dann wieder NIMM ES ALLES
quer über dem Platz.

Das ist dieselbe Lehre wie bei `CFIXTYP` vorgestern: Ich hatte eine Frage
umgangen statt sie zu stellen, und die Antwort war billiger als der
Umweg.

#### Die Sperre steht im Feld, nicht in der Kachel

Bits 6 und 7 gehören zum **Kartenbyte**. Daß eine Mauer sperrt, ist die
Regel, nicht das Gesetz. Zählt man alle vierzig Karten durch, trägt fast
jede Kachel mehrere Bitkombinationen — ein Baum sperrt mal, verdeckt mal,
tut mal beides nicht.

Bei Mauerwerk ist das etwas anderes. Liegt ein offenes Mauerfeld zwischen
zwei sperrenden desselben Bauwerks, sieht man eine Wand und kommt
trotzdem hindurch. **53 solcher Durchgänge in 19 der 40 Städte**, die
meisten in Takedo (15). Genau das, was Thorsten meinte.

Ob alle Absicht waren, sagen die Daten nicht. Die Lage zeigt sie
unkommentiert; wer sie deutet, deutet selbst.

#### Und dann der eigentliche Fund

Beim ersten Probebild stimmte jede Form, aber die Farben waren fahl:
Gras grau statt grün, Wasser violett statt blau. Mein erster Gedanke war,
ich hätte etwas falsch gerechnet.

Es war umgekehrt. Die Museumsbilder gehen auf die Farbtabelle aus
`SHOWMAP.C` von 1991 zurück — **eine** Farbe je Kachel, aus einer
Näherungspalette, in der reines `#00ff00` sowohl für Grün als auch für
Hellgrün steht. Eine Kachel hat aber **vier** Farben, eine je Zeichen,
und zwei Grüntöne sind zwei Grüntöne. Von den 64 Stadtkacheln ließen sich
in der Näherung nur 13 verschiedene Farbbilder unterscheiden statt 21.

Dasselbe bei den Figuren: Es gibt sechzehn Gestalten, aber
zweiunddreißig Arten, und `ECOL` färbt jede einzeln. Ein Bushi ist grau,
ein Pilger weiß — in den alten Plänen sahen beide gleich aus.

Damit war Nachzeichnen die ehrlichere Lösung als Nachbessern. Alle
vierzig Pläne kommen jetzt aus denselben Dateien, aus denen das Spiel
sein Bild aufbaut, mit derselben Rechnung. Tokoro Chian hat seine zwölf
Bewohner, Fujokawa nicht mehr überall die falsche Gestalt.

#### Was offen bleibt

Die Weltkarte und die 64 Kachelbilder der Homepage stehen weiterhin in
der Näherung von 1991 — `karte.py` liest aus `Referenzen/Zeichensatz/`,
und das sind dieselben groben PNGs. Die Stadtpläne fallen damit jetzt
aus dem Rahmen: Sie sind richtig, der Rest der Seite ist es nicht. Das
ist D13, und es ist Thorstens Entscheidung, denn es ändert das Aussehen
der ganzen Seite.

### Teil 143 — Und der Rest der Karte

**Thorsten:** „ja, stell die Weltkarte und die Kachelbilder auch um"

Damit war D13 entschieden, und zwar für die Wahrheit.

#### Was noch an der Näherung hing

Zwei Stellen. Die **Kachelpyramide der Weltkarte** — 856 Bilder von Zoom
0 bis 4 — und die **zehn Einzelkacheln der Opferstatuen**, die eine
Stadtseite über die Felder legt, welche ein Opfer öffnet. Woher die zehn
stammten, ließ sich nicht mehr feststellen; sie waren in keinem Werkzeug
erzeugt. Neun von ihnen zeigen dieselbe Zeichnung wie der Stadtzeichensatz,
die zehnte — der Baum — weicht an vier Punkten des Stammes ab.

Der Vergleich Kachel für Kachel sagt, was die Näherung gekostet hat: alt
14 unterscheidbare Farbsätze, neu 21. Bei 21 Kacheln ist sogar die
Zeichnung eine andere, und bei 18 davon ist die neue feiner — der Baum
bekommt seinen braunen Stamm, die Palme auch, die vier Burgkacheln
ebenso. Die zwei übrigen Unterschiede sind pure Artefakte: Berg und
Eisberg tragen in der alten Fassung je **einen** Punkt in einer Farbe,
die sonst nirgends vorkommt. Ein Umrechnungsfehler von 1991, den
dreiunddreißig Jahre niemand bemerkt hat.

#### Der erste Versuch war zu dunkel

Umgestellt, neu erzeugt, angesehen — und die Übersichtskarte war ein
dunkler Brei. Meer graulila, Inseln fast schwarz, Lava kaum von Wald zu
unterscheiden. Die alte Karte war viel lesbarer gewesen.

Der Grund lag nicht an der Palette, sondern an einer Zeile, die vorher
nie auffiel. Für die kleinen Zoomstufen rechnet `mischfarben()` je Kachel
eine Farbe aus, und sie tat das als **Durchschnitt aller 256 Punkte**.
Das war in der Näherung harmlos, denn dort füllte die Kachelfarbe die
ganze Fläche. Im Original ist der Bildschirmhintergrund aber schwarz, und
eine Kachel ist überwiegend Hintergrund: beim Baum sind 175 von 256
Punkten die Luft um ihn herum. Mitteln heißt dann, zwei Drittel Schwarz
hineinzurühren.

Jetzt nimmt `mischfarben()` die **häufigste Farbe, die nicht der
Hintergrund ist** — die Kennfarbe der Kachel. Das ist genau der Gedanke,
dem auch `SHOWMAP.C` 1991 folgte, als es jeder Kachel eine Farbe gab; nur
stammt sie diesmal aus `ZS1FARBDT` und nicht aus einer Schätzung. Die
Übersicht ist damit lesbarer als je zuvor: Wiesen hellgrün, Wald
dunkelgrün, Berge braun, das Eisgebirge im Norden endlich weiß statt
grau, die Lava im Süden rot.

Daß es die Näherung so lange gab, ist also kein Zufall. Sie löste ein
echtes Problem — nur eben mit erfundenen Farben.

#### Der Schädel leuchtet nur nachts

Beim Durchzählen blieb eine Kachel übrig, die in der neuen Fassung ganz
schwarz war: Nummer 44, der Schädel. Erst sah es nach einem Fehler aus.
Der Zeichensatz der Diskette hat sie aber, und zwar vollständig — es ist
die **Farbe**, die schwarz ist. Ihr Farbbyte lautet `$F0`: Tag 0, Nacht
15.

Das steht seit Sitzung 18 in `Datenformate.md`, in einem Nebensatz über
die Nachtfarben: „der Schädel im Gelände ist tagsüber schwarz und wird
nachts hellgrau. Er leuchtet erst im Dunkeln auf." Was mir erst jetzt
auffiel: Er kommt **genau einmal** auf der ganzen Weltkarte vor, auf der
Insel bei Feld 315/482, die erst nach dem Meditieren erscheint. Wer bei
Tag dorthin fährt, sieht nichts als schwarzes Wasser.

Für die Karte der Homepage habe ich diese eine Kachel in ihrer
Nachtfarbe gezeichnet. Die Karte zeigt den Schädel ohnehin, lange bevor
man ihn im Spiel erreichen kann — ein schwarzes Loch mitten auf der Insel
sähe wie ein Fehler aus, nicht wie ein Befund.

#### Was dabei sichtbar wurde

Zwischen Zoom 2 und Zoom 3 springt die Karte jetzt deutlich. Dort
wechselt sie von der flächigen Kennfarbe zur echten Zeichnung, und die
hat viel schwarzen Grund. Vorher fiel das nicht auf, weil die Näherung
ganze Flächen füllte. Es ist der Unterschied zwischen einer Übersicht und
dem, was man im Spiel wirklich sieht — ob er so bleiben soll, ist
Geschmack und gehört Thorsten.

### Teil 144 — Die kleinen Karten, und ein ausgefranster Rand

**Thorsten:** „ja, analysiere auch alle surroundings. diese auch neu
erzeugen, bedenke die Ausfransung der Surroundings"

Damit war beides beauftragt: Zoom 3 flächig lassen, und die
Umgebungsausschnitte angehen.

#### Zwei Sorten kleiner Karten

Auf den Personenseiten steht ein Ausschnitt von 7 × 7 Feldern der
Stadtkarte — „wo sie zu finden ist". Auf den Stadt- und Rätselseiten
einer von 9 × 9 Feldern der Weltkarte. Zusammen 583 Bilder, alle aus dem
alten Grav, alle in der Näherung von 1991. Kein Werkzeug im Projekt
erzeugte sie.

#### Der ausgefranste Rand

Jedes dieser Bilder hat einen Rand wie gerissenes Papier. Das ist
Gestaltung, kein Befund aus dem Spiel — und es wäre schade darum.

Das Durchzählen der Deckkraftkanäle ergab: Es gibt **vier** verschiedene
Ränder je Größe, und sie verteilen sich auf die 531 Personenbilder im
Verhältnis 220 : 108 : 102 : 89. Neun Bilder fielen heraus, mit je
eigener Maske — bis sich zeigte, daß alle neun **Ausschnitte** einer der
vier sind, jeweils ab der linken oberen Ecke. Es sind die Bilder, die am
Kartenrand liegen und darum schmaler oder niedriger ausfielen.

Die vier Ränder liegen jetzt als Graustufenbilder unter
`werkzeuge/ausfransung/`, aus den alten Dateien herausgelöst. Welches
Bild welchen Rand trägt, bleibt wie es war: Das Werkzeug liest die
vorhandene Datei und erkennt ihren Rand wieder. Nur wenn es keine gibt,
fällt die Wahl über die Kennung.

#### Dabei fiel eine alte Unstimmigkeit auf

Die alte Fassung war am Kartenrand uneinheitlich. Links und oben schob
sie den Ausschnitt nach innen, rechts und unten schnitt sie ihn ab. Neun
Bilder waren darum kleiner und hatten an einer Seite einen geraden Rand;
dreizehn andere lagen genauso am Rand und trugen trotzdem die volle
Größe. Es war beides zugleich, je nachdem, an welcher Seite man stand.

Jetzt wird überall geschoben. Alle 543 Personenausschnitte sind 112 ×
112, alle 40 Stadtausschnitte 144 × 144, und jede Ausfransung ist
vollständig. Am Kartenrand steht die Person dann nicht mehr genau in der
Mitte — höchstens drei Felder daneben, und dafür geht nichts verloren.

#### Sechzehn Stellen stimmen nicht

Der Kopf jeder Personenseite führt eine `position`. Der Vergleich mit
`staedte.json` zeigt: 527 stimmen, **16 nicht**. Elf davon in
**Fujokawa** — derselben Stadt, in der schon die alten Pläne die zwölf
Figuren in falscher Reihenfolge zeigten (D12). Dort sind also nicht nur
die Bilder vertauscht gewesen, sondern auch die Stellen in den
Seitenköpfen. Die übrigen fünf sind Einzelfälle: Buddha in Mokuteki,
Daimyo in Atsamui, Sensei in Arfni-do, Tay-no-songo in Hayashi-tori — und
„Carsten-jes", der in den Spieldaten „KARSTEN-JES" heißt und deshalb nur
über seine Stelle wiederzufinden war.

Die Bilder folgen den Spieldaten. Das ist E-002, und es ist auch
praktisch: Die Seitenköpfe stammen aus dem Grav, die Spieldaten aus der
Diskette.

#### Und Tokoro Chian ist jetzt ganz da

Die zwölf Bewohner hatten keine Umgebungsbilder — dieselbe Lücke wie
beim Stadtplan selbst. Jetzt haben sie welche, und in einem davon ist
der Waffenladen mit seiner Aufschrift zu sehen.

#### Zoom 3

`SCHARF_AB` steht auf 16. Zoom 2 und Zoom 3 zeigen jetzt dasselbe Bild,
nur verschieden scharf, und der Sprung kommt erst beim letzten Schritt —
dort, wo die Karte das Feld so zeigt, wie es im Spiel aussieht.

### Teil 145 — Das Tor steht eine Kachel höher

**Thorsten:** „die Position einiger Ort stimmt nicht. bspw. Teleporter
Keiho: „Wo das Tor steht" zeigt ins leere"

Er hatte recht, und es waren mehr als nur die Tore.

#### Der erste Blick

Die Teleporterseite setzte in die Umgebungskarte, was in `welt.json`
steht: für Keiho `143/1020`. Auf einer Karte von 320 × 512 Feldern ist
das unmöglich — die Zahlen sind **halbe** Felder. Das Skript deutete sie
als ganze und zeigte irgendwohin.

Dasselbe bei den **Zaubersprüchen**: zehn Fundorte, alle roh
durchgereicht. Dort fiel es nicht auf, weil die halbierten Werte
zufällig noch auf der Karte landen — nur eben an der falschen Stelle.
Die Stadt- und Rätselseiten waren richtig; die holen ihre Angaben aus
`marker.json`, und `marker.py` rechnet um.

#### Der zweite Blick war der interessante

Mit `//2` landete Keiho bei Feld 71/510 — und dort steht „Feuer o", kein
Tor. Alle dreizehn Tore lagen um genau **eine Zeile** daneben.

Der Grund steht im Quelltext. `GPOSRAM` nennt nicht das Tor, sondern das
**magische Feld davor**, auf dem die Versetzung auslöst. `MAGFIELD` in
`NIPPON.asm` rechnet das beim Rückweg aus der Stadt ausdrücklich nach:

    LDA GPOSRAM,X
    STA PLRPOSX,Y
    ...
    LDA PLRPOSY
    SBC #1

Ohne dieses `SBC #1` stünde der Heimkehrer sofort wieder auf dem
magischen Feld und würde erneut versetzt. Mit ihm steht er auf dem Tor.
Dieselbe Rechnung trifft bei allen dreizehn die Kachel „Zeittor l" —
vorher: Baum, Wald, Winterland. Bei den Städten gibt es den Versatz
nicht; `MAPLOADC` übernimmt die vier Bytes unverändert.

#### Und dann war da noch Kokoro-Hi

Beim Durchzählen aller 78 Marken gegen die Kacheln blieb eine Stadt auf
„Land" stehen. Von allen Ortsangaben des Spiels stehen genau zwei auf
einer **ungeraden** Halbzeile: der Startpunkt — gleichgültig, beide
Kacheln sind Land — und Kokoro-Hi, das einzige der vierzig Stadtzeichen.

Das Original rundet ab: `RAMPOS` schiebt die Position mit `LSR` auf die
Kachel. Steht die Figur auf der Grenze zweier Kacheln, meldet
`RIGHTPOS` das mit gesetztem Carry, und `SEARCHEXE` überspringt die
Kachelprüfung ganz — dort gilt gar keine Kachel. Für eine Marke auf
einer Karte braucht es aber eine, und Kokoro-His Stadtbild liegt auf der
unteren.

Darum jetzt zwei Regeln statt einer: Bei **Ortszeichen** — Städte, Tore,
Zeitberge, Schädel — gilt auf halber Zeile die untere Kachel, denn dort
steht das Bauwerk. Bei **Spielerpositionen** — Startpunkt, Fundstellen —
wird gerundet wie im Original. Das ist kein Kniff, sondern der
Unterschied zwischen „wo etwas steht" und „wo man steht".

#### Nachgezählt

Alle 78 Marken und alle Umgebungskarten der 711 Seiten gegen die
Weltkarte geprüft: 40 Städte auf ihrem Ortszeichen, 13 Tore auf
„Zeittor l", 6 Zeitberge auf „Fuji l", der Schädel auf dem Schädel. Die
Fundstellen der Artefakte und Sprüche liegen im Gelände — das sind
Stellen, auf die man treten muß, keine Bauwerke.

### Teil 146 — Die Marke gehört dorthin, wo man steht

**Thorsten:** „ich hatte ursprünglich gesagt, die marker sollen
unterhalb der städte sein, setze sie bitte jetzt direkt auf das Feld, wo
der Spieler betreten kann. Berücksichtige bei allen Positionen die
halben schritte"

Zwei Dinge, und das zweite war das größere.

#### Die Verschiebung

In `karte.js` trug die Markenart „Stadt" ein `versetzt: 1` — eine Kachel
nach unten, damit der Punkt nicht gerade das zudeckt, was er zeigen
soll. Das ist jetzt weg.

#### Die halben Schritte

Bis hierher rechneten alle Marken auf eine **ganze Kachel** um. Damit
ging die Hälfte der Auflösung verloren, und mit ihr die Auskunft, wo
genau jemand steht. Die Rechnung ist denkbar einfach:

    Lage in Feldern = Halbstelle ÷ 2 + ½

Die Figur ist ein Feld groß; ihre linke obere Ecke liegt bei `halb / 2`,
ihre Mitte einen halben Schritt weiter. Und daraus folgt von selbst, was
vorher drei Sonderregeln gebraucht hätte:

* Ein **zweikacheliges** Zeichen — Stadt, Burg, Schloß, Zeittor, Fuji —
  steht auf einer **ungeraden** Halbspalte. Die Marke landet damit auf
  der Grenze der beiden Kacheln, also genau in der Mitte des Bauwerks,
  statt auf seiner linken Hälfte.
* Ein **einkacheliges** — Dorf, Schrein, Einsiedler — steht gerade. Die
  Marke landet in der Kachelmitte.
* **Kokoro-Hi** steht als einziges Stadtzeichen auf einer ungeraden
  Halbzeile. Seine Marke sitzt jetzt sichtbar auf der Kachelgrenze —
  und das ist keine Ungenauigkeit, sondern genau dort steht die Figur.

Damit ist die Sonderregel aus Teil 145 wieder verschwunden. Sie war ein
Umweg: Ich hatte gerundet und dann nachgebessert, wo das Runden schadet.
Rechnet man die halben Schritte einfach mit, erübrigt sich beides.

#### Und das Tor

In Teil 145 hatte ich die Tormarke eine Kachel nach oben gesetzt, damit
sie auf dem sichtbaren Zeittor sitzt. Das ist jetzt zurückgenommen:
`GPOSRAM` nennt das **magische Feld** unter dem Tor, und das ist genau
die Stelle, auf die man treten muß. Die Marke gehört also dorthin — das
Tor steht darüber und ist im Bild ohnehin zu sehen. Die Bildunterschrift
sagt es seither auch: „Wo man durch das Tor geht".

So ist es durchgehend dieselbe Auskunft: Hier stellt sich der Spieler
hin, um hineinzukommen.

#### Was die Kachel noch tut

Die abgerundete Kachel wird weiter geführt — sie benennt die Stelle in
`?feld=124,156`, mit dem eine kleine Umgebungskarte auf die große
verweist, und sie steht im Text der Seiten. Nur gesetzt wird die Marke
nicht mehr nach ihr.

Ein **Bild**ausschnitt kann die halben Schritte nicht mitmachen, denn er
rastert auf ganze Kacheln. Die vierzig kleinen Stadtkarten zentrieren
darum weiterhin auf das Stadtzeichen — bei Kokoro-Hi eine Zeile tiefer
als die Marke.

### Teil 147 — In der Stadt wird nicht gekämpft

**Thorsten:** „In Städten wird nicht gekämpft, es gibt keine
zufallsgegner. prüfe das aus dem original source code" — und kurz
darauf: „Und die Figuren bleiben bei Kollision auch stehen"

Er hat recht, und mein Befund A44 aus Sitzung 23 war in der Benennung
falsch. Ich hatte gesehen, daß `SETCENEMY` in der Stadt Gestalten
würfelt, und daraus geschlossen, dort erschienen **Gegner**. Daß sie
nicht kämpfen, steht an drei Stellen, und ich hatte keine davon
gelesen.

#### Erstens: das Angriffsbit

`SETENEMYD` prüft als allererstes `MAPFLG` und überspringt den ganzen
Angriffsteil, wenn man drinnen ist. Draußen bekommt Bit 6 des Typs, wer
eine immer feindselige Art ist oder jeden vierten Wurf trifft —
drinnen niemand. Und ohne Bit 6 kommt es nie zum Hieb: `MESETJOBC` ist
die einzige Stelle im ganzen Programm, die `SETATTACK` ruft, und sie
prüft genau dieses Bit mit `BIT MOMTYP / BVC MESETJOBD`.

Dasselbe Bit entscheidet zwanzig Zeilen höher auch, ob eine Gestalt
zielgerichtet auf den Spieler zugeht oder frei umherläuft. Ein Byte,
zwei Wirkungen — das ist in diesem Programm die Regel.

#### Zweitens: die Berührung

Und hier steckt genau das, was Thorsten im zweiten Satz beschreibt.
`KOLLISION` verzweigt ebenfalls nach `MAPFLG`: draußen `KOLLIS1`, das
über `KOLL1EXE` ein `GETHIT` auslöst — der Gegner trifft. Drinnen
`KOLLIS2`, und das setzt nur **Bit 5** in `SMTYP`, oder löscht es
wieder. Bit 5 heißt „bewegt sich nicht"; `MOVENEMY` fragt es als erstes
ab.

Also: Läuft man in der Stadt gegen eine Figur, bleibt sie stehen,
solange man sie berührt, und sonst passiert nichts. Genau so hat er es
beschrieben, bevor ich die Stelle gefunden hatte.

Ein Nebenbefund, der zur Arbeit des letzten Teils paßt: Ein Sprite ist
16 Punkte breit und ein Feld ebenso. Zwei Figuren auf benachbarten
**ganzen** Feldern stoßen darum nur aneinander — der VIC meldet erst
dann eine Kollision, wenn der Spieler mit einem **halben Schritt** ins
Nachbarfeld hineinragt. Mein erster Testfall nahm das Gegenteil an und
fiel durch; der Code hatte recht, nicht der Test.

#### Drittens: das Symbol

Auch von sich aus kann der Spieler drinnen keinen Kampf anfangen.
`ICONCHK` schaltet Symbol 0 — den Hieb — bei gesetztem `MAPFLG` ab. Das
hatten wir immerhin schon richtig: `verfuegbar` in `symbole.ts` führt
`case 1: return !l.inStadt`.

#### Was wir geändert haben

Zwei Dinge. `erscheinenLassen` setzt `feindlich` in der Stadt jetzt
niemals, und eine berührte Stadtfigur bleibt stehen — die gewürfelten
Gestalten wie die festen Personen, denn `KOLLIS2` läuft über die
Sprites 7 bis 1 und schließt sie ein.

#### Und die Zufallsfrage

„Es gibt keine Zufallsgegner" stimmt in dem Sinn, auf den es ankommt:
Es gibt drinnen keine Gegner. Gewürfelt wird aber durchaus — 31 der
vierzig Städte ziehen ihre Gestalten per `RANDOM` aus den 32 Arten, 6
haben eine feste Art, und 3 bringen gar keine (`CFIXTYP` Bits 5/6 = 96,
`SETCENC SEC RTS`). Sie tragen sogar die vollen Kampfwerte der
Stadtdiskette. Sie benutzen sie nur nie.

### Teil 148 — Zusammenführen, und ein vierter Riegel

**Thorsten:** „überprüfe die beiden branches und merge den aktuellen
stadt zurück auf den main branch"

Beim Durchsehen des Branches fiel noch ein Widerspruch auf, den Teil 147
hinterlassen hatte. Weiter unten in `Gegnerverhalten.md` stand seit
Sitzung 23:

> Gefährlich wird davon wenig: Nur ein Viertel erscheint feindselig
> (`LDA RANDOM / AND #3 / BNE SETENEMYF`) …

Diese Zeilen werden in der Stadt nie erreicht — `SETENEMYD` prüft zwei
Befehle davor auf `MAPFLG` und springt. Der Absatz ist richtiggestellt,
ebenso der zugehörige Punkt in der Zusammenfassung.

Und beim Nachsehen, ob Magie das Bit nicht doch noch kippen kann, kam
ein **vierter** Riegel zum Vorschein:

```asm
SPELL6          LDA ATTACKFLG  ;TURN
                ORA MAPFLG
                BNE SPELL5C    ; Stadt: Spruch wirkt gar nicht
```

*Mukeru* ist die einzige Stelle außer `SETENEMYD` und `ICON1`, die Bit 6
setzen könnte — und auch sie ist drinnen gesperrt. Damit ist der Kreis
geschlossen: Es gibt **keinen** Weg, in einer Stadt einen Kampf zu
erzeugen.

#### Der Zusammenschluß

`main` stand noch auf `58729de3` und hatte keinen eigenen Commit —
die Zusammenführung war ein reiner Vorlauf ohne Verschmelzung. Geprüft
wurde vorher: 700 Tests, `tsc`, Produktionsbau, die Spieldaten gegen
ihre Werkzeuge, 711 Seiten mit 27 093 Verweisen, die Syntax aller
Python- und JavaScript-Dateien.

### Teil 149 — Der Spielstand nennt seine Plätze beim Namen

**Thorsten:** „schau dir noch mal das json datenformat an. kannst du die
arrays artefaktladung, spruchwirkt, schaeden, waren, kenntnisse mit
benannten werten füllen? Eine manuelle Änderung wäre viel zu raten. dass
das alte format dann nicht mehr gelesen werden kann, wäre egal"

Ein berechtigter Einwand. Im Stand stand bisher:

    "waren": [0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,1,0, … ]

Wer da von Hand etwas ändern will, muß Plätze abzählen — und sich bei
77 Stellen verzählen.

#### Was es zu benennen gab

Fünf Reihen, und jede hat ihre eigene Länge und ihre eigene Quelle:

| Feld | Plätze | woher die Namen |
|---|---|---|
| `waren` | 77 | `haendler.json`, nach Ladentypen |
| `schaeden` | 32 | die ersten 24 wie `waren`, dann drei Zähler |
| `kenntnisse` | 20 | die 20 Waffen aus `kampf.json` |
| `spruchWirkt` | 10 | `SPELLIST` |
| `artefaktladung` | 8 | `ARTEFLIST` |

Beim Durchzählen kamen zwei Dinge heraus, die ich nicht erwartet hatte.

**`schaeden` ist nicht einfach `waren` mit 32 Plätzen.** Die ersten 24
stehen für dieselben Gegenstände — `abnutzen` zählt bei der
Waffennummer hoch, `ruestungAblegen` bei `RUESTUNG_PLATZ0 + platz`.
Danach weicht der Block ab: Platz 25 ist das Pferd, 26 und 27 sind
Schaden und Zähler des Schiffs, und fünf Plätze tragen gar nichts.

**Namen kommen doppelt vor.** TANTO gibt es beim Waffenhändler und in
der Waffenschule, GALEERE bei den Reparaturen und beim Schiffshändler,
HEILEN beim Beschwörer und beim Heiler. Sie tragen jetzt den Laden als
Vorsilbe.

#### Wie es aussieht

    "waren":          { "katana": 1, "ashigaru": 1, "reis": 12,
                        "schluessel": 2 },
    "schaeden":       { "katana": 2 },
    "kenntnisse":     { "katana": 3 },
    "spruchWirkt":    { "kamban": 40 },
    "artefaktladung": { "steinVonToshi": 5, "perleVonKi": 1,
                        "floete": 10, "spiegelDerErde": 5,
                        "kristallkugel": 3 }

Was null ist, fehlt. Das macht den Stand nicht nur kürzer, es sagt auch
mehr: Was dasteht, hat man.

#### Zwei Entscheidungen

**Die Namen stehen im Quelltext, nicht in den Spieldaten.** Sonst hinge
das Standformat an `haendler.json`, und ein neu erzeugter Datensatz
könnte alte Stände unlesbar machen. Die Daten kommen ohnehin unverändert
von den Originaldisketten.

**Ein unbekannter Name läßt den ganzen Stand durchfallen.** Das war
nicht selbstverständlich — man könnte Unbekanntes auch überlesen. Aber
gerade weil von Hand geändert wird, ist eine Abweisung besser: Ein
Tippfehler soll auffallen und nicht dazu führen, daß die Katana
stillschweigend fehlt.

#### Was sonst noch wegfiel

Fassung 1 und 2 werden nicht mehr gelesen, wie Thorsten gesagt hat.
Damit war auch `aufHalbeFelder` tot — die Umrechnung von ganzen auf
halbe Felder, die Stände aus der Zeit vor Sitzung 33 brauchte. Sie ist
weg, und zwei Kommentare, die auf Fassung 1 verwiesen, sind
nachgezogen.

Das Spiel selbst rechnet weiter mit Reihen: Es spricht die Plätze über
ihre Nummer an, genau wie das Original. Übersetzt wird nur beim
Schreiben und Lesen der Datei.

Vier neue Tests, darunter einer, der jeden Platz jedes Feldes mit einem
eigenen Wert belegt — eine vertauschte Reihenfolge fiele dabei auf.

### Teil 150 — Das Speicherformat, Feld für Feld

**Thorsten:** „Bitte dokumentire das Speicherformat in einer extra datei
mit allen möglichen Werten"

[Dokumentation/Spielstand.md](Dokumentation/Spielstand.md), rund 500
Zeilen: jedes Feld des Standes mit seinem Wertebereich, dazu alle
Aufzählungen vollständig ausgeschrieben — zwanzig Waffen, zehn
Rüstungsstufen, zwölf Monatsnamen, die vier Flüche mit Wirkung und
Heilungspreis, die zehn Sprüche mit ihren Weisheitskosten, die zehn
Artefakte mit Grundladung, alle 77 Warenplätze.

Beim Zusammentragen fielen drei Dinge auf, die vorher nirgends
standen:

**Die Rüstung hat zehn Werte, nicht neun.** Im Typ steht „Rüstung 0–8",
und die Tabelle hat neun Einträge mit `8 = keine`. Tatsächlich gibt es
zwei verschiedene Arten von „keine": **8** setzt `ARMDAM`, wenn die
Rüstung im Kampf zerstört wird, **9** setzt `ICON4D` beim freiwilligen
Ablegen. `SETARMSHP` kappt beide auf 8 und zeichnet den Lendenschurz.

**`schiffZaehler` ist kein Schadenswert.** Er steht im selben Block wie
die Abnutzungszähler, die bei 3 enden — er geht höher. Das gehörte
gesagt, sonst setzt jemand ihn auf 3 und wundert sich.

**`spruchWirkt` gibt es im Original gar nicht im Stand.** Die Zähler
liegen außerhalb des Charakterblocks, auf `$B6`, und überleben kein
Speichern; der Stundenschlag räumt sie ohnehin weg. Bei uns stehen sie
im Stand — wer sie von Hand setzt, verliert sie zur nächsten vollen
Stunde. Auch das steht jetzt dort.

#### Die Doku prüft sich selbst

Eine Formatbeschreibung, die niemand nachprüft, veraltet beim ersten
neuen Feld. `spielstanddoku.test.ts` fällt deshalb durch, sobald

* ein Name aus `standnamen.ts` in der Datei fehlt,
* ein Feld des Charakters oder des Rahmens dort nicht vorkommt,
* oder das vollständige Beispiel kein gültiger Stand mehr ist.

Das dritte ist mir das liebste: Das Beispiel im Dokument wird
tatsächlich durch `ausText` geschickt. Es ist damit kein Abbild eines
Standes, sondern einer.

Gegenprobe gemacht: Zwei Namen aus der Datei entfernt, beide Tests
fielen durch und nannten den fehlenden beim Namen.

Beim ersten Durchlauf fielen prompt vier Plätze auf, die ich als
Bereich `platz28`–`platz31` geschrieben hatte statt einzeln — der Test
hatte recht.

---

### Teil 151 — Die Stadt wird ruhiger, und das Volk bekommt eine Stimme

Drei Beobachtungen auf einmal: zu viele zufällige Gestalten in der
Stadt, kein Wort von ihnen, und einige halten sich nicht an ihr
Bewegungszeichen. Alle drei haben sich auf eine Ursachenfamilie
zurückführen lassen — wir prüften beim Gehen weniger, als das Original
prüft.

**Erstens das Revier.** `FIXPMART` hat drei Teile: Bit 7 sagt
beweglich, Bit 6 sagt „an eine einzige Kachelart gebunden", die
unteren sechs Bits sagen welche. Das Bit 7 beachteten wir, die beiden
anderen nicht. `personenzug` fragte nur `karte.begehbar`, und damit lief
der Wirt aus seiner Schenke. Gemessen: In Akuji kam eine Person nach
2000 Zügen 104 Felder von ihrer Stelle weg, quer durch die ganze Stadt.

Die Prüfung steht in `SECHRCHK`, derselben Routine, die auch Gegner an
ihr Gelände bindet. Ihr Rückgabewert ist das Z-Flag, nicht der
Akkumulator — beide Aufrufer verzweigen mit `BEQ` beziehungsweise
`BNE`. Darauf wäre ich beinahe hereingefallen, denn `SECHRCHKC` läßt
die Kachelnummer im Akku stehen.

Zur Gegenprobe habe ich gezählt, wie viele bewegliche Personen zu
Spielbeginn überhaupt auf ihrer gebundenen Kachelart stehen: **179 von
199.** Das ist die Bestätigung. Stünde die Zahl bei der Hälfte, wäre
meine Auslegung falsch gewesen.

**Zweitens das Erscheinen.** Hier lag der eigentliche Grund für das
Gewimmel, und er ist von anderer Art als vermutet: Es sind nicht zu
viele, sie erscheinen an der falschen Stelle. `SETEPOS` würfelt
zuerst eine der **vier Kanten** und setzt die Gestalt dorthin; sie läuft
herein. Wir setzten sie irgendwo ins Fenster, nur zwei Felder vom
Spieler weg. Drei Gestalten, die von außen hereinkommen, wirken wie eine
belebte Stadt; dieselben drei, die neben einem aus dem Nichts
auftauchen, wirken wie ein Gedränge.

Hübsch an der Stelle: Die Kantennummer wird zugleich zum Job, und Job
0–3 sind die vier Laufrichtungen. Ein Byte, zwei Bedeutungen, und beide
richtig. Dazu der alte `DAT $2C`-Trick — `BIT abs` verschluckt das
folgende `LDA` und spart so ein zweites Unterprogramm.

**Drittens die Stimme.** `MTEXTLIST` war seit Sitzung 20 als Begriff
bekannt und nirgends zu finden: kein `NLOAD`-Aufruf zeigt auf $7900, in
`Dokumentation/Texte/` lag nichts, in den Werkzeugen nichts.

Also habe ich die Disketten sektorweise durchsucht, jeden Block mit der
Textentschlüsselung zerlegt und nach Blöcken gesucht, deren Ketten wie
Sätze aussehen und die in `spieltexte.txt` noch nicht vorkommen. Drei
Treffer auf der Hauptdiskette: 11/19, 11/20 und 10/0, mit „GRMMBL !
ROOARR !" und „RIESEN HABEN RIESIGE MUSKELN !!!". Die Verkettungsbytes
am Sektoranfang bestätigten die Reihenfolge, und das Verzeichnis zeigte,
wem sie gehören: der Programmdatei `A`, 202 Blöcke, Ladeadresse $0800.

Die Liste ist also **gar nicht nachgeladen**, sondern steht fest im
Programm. Deshalb war sie in keinem Lader. Sauber herausgeschnitten wird
sie jetzt über die Ladeadresse, nicht über Sektoren.

Der schönste Beleg kam beim Gegenlesen der Zuordnung. Die Sätze passen
nicht zur Weltkartentabelle, aber lückenlos zur **Stadt**tabelle:
Nummer 24 ist draußen die Harpie, drinnen der Buddha — und sagt „...".
25 ist draußen der See-Wurm, drinnen der Shugenja — „ICH WERDE EUCH
ETWAS VORZAUBERN !". 27 draußen Tatsu, drinnen die Frau — „BESUCHT MICH
DOCH HEUTE ABEND !". Und 23, das Paar Augen, fragt: „HABT IHR MEINE
KONTAKTLINSEN GESEHEN ?"

Daß der Buddha in dieser Liste schweigt, ist kein Versehen, sondern
derselbe Befund wie in Sitzung 20 von der anderen Seite: Man spricht
ihn nicht an, man beräuchert ihn.

**Was das Gewimmel nicht war.** Zwei Verdächtige habe ich entlastet,
bevor ich die richtige Spur hatte. Die festen Personen zeigen wir nicht
zu zahlreich: Das Original hält nur vier Sprites für sie bereit, aber
auf keiner der vierzig Stadtkarten können überhaupt mehr als vier
gleichzeitig ins Fenster geraten. Und die gewürfelten sind bei uns schon
auf drei begrenzt, genau wie die Sprites 1–3 im Original. Die Zahl
stimmte also; es war der Ort.

Nebenbei ein beruhigender Fund: Die Personenstellen in `staedte.json`
stehen in halben Feldern, 422 von 565 liegen damit außerhalb einer
64×64-Karte. Das sah nach einem schweren Fehler aus, bis ich
`personenVon` las — dort wird mit `>> 1` umgerechnet. Der Kommentar im
Typ stimmte, meine Messung nicht.

---

### Teil 152 — Wer schläft, geht nicht, und wehrt sich auch nicht

Zwei Sätze, zwei Befunde, und einer davon hat eine alte Behauptung in
unserer eigenen Dokumentation umgeworfen.

**Im Schlaf geht niemand.** `ASLEEP` ruft in seiner Stundenschleife
`JSR JOYSTICK` — und wertet den Rückgabewert nicht aus. Der Aufruf steht
dort nur wegen der ersten beiden Zeilen von `JOYSTICK`, nämlich
`JSR KOLLISION / JSR DISPLAY`. Der Joystick wird zwar abgefragt, aber
niemand liest das Ergebnis.

Bei uns stand der Schlaf nur in der Uhr still. `ruht` kannte ihn nicht,
und damit lief der Schritt weiter: Man konnte schlafend durch die Welt
spazieren. Jetzt ist der Schritt gesperrt, der Feuerknopf auch — denn
`PLAYERC` wird im Schlaf nie erreicht, also gibt es weder Symbolmenü
noch Hieb —, und die Strömung entfällt gleich mit, weil `COMPMOVE` in
`PLAYER` steht und `PLAYER` nicht läuft. Wer im Wasser einschläft,
treibt nicht ab.

Wichtig war dabei, `ruht` selbst **nicht** anzufassen: Sonst hätten auch
die Wesen angehalten, und genau das sollen sie nicht.

**Draußen wird im Schlaf zugeschlagen.** Das war schon umgesetzt und
steht so auch im Kommentar bei `schlafVorfuehren`: `KOLLISION` verzweigt
nur bei `MAPFLG` ≠ 0 in den harmlosen Stadtzweig. In der Stadt macht
eine Berührung die Figur bloß unbeweglich, draußen kostet sie
Trefferpunkte.

Dazu habe ich einen Fall ergänzt, den es vorher nicht gab: Wer im Schlaf
erschlagen wird, schläft jetzt nicht mehr die sechs Stunden zu Ende. Im
Original stellt sich die Frage nicht, weil `GETHIT` über `CALCDAM` nach
`GAMEEND` führt und nie zurückkehrt; bei uns läuft die Schleife weiter,
also prüfen wir es.

**Und die Berichtigung.** In `Zustaende.md` stand seit Sitzung 32:
„Bewegt werden die Gegner dabei nicht — `MEJOB` läuft nur aus der
Hauptschleife —, es trifft also, wer schon danebensteht." Das ist falsch.

`JSR ENEMY` steht im **Rasterinterrupt**, gleich hinter der Schleife,
die die acht Spriteregister umkopiert. Das Label dort heißt `IRQASLP`,
was verführerisch nach „asleep" aussieht — es ist aber bloß „IRQ A
sprite loop". Und `ENEMY` ruft `MOVENEMY` als erstes, unbedingt; danach
`MESETJOB` samt `SETATTACK`, sobald `ENEMYFLG` steht, und danach rücken
über `SETENEMY` sogar neue nach.

`ENEMYFLG` steht im Schlaf auf 1. Ich habe alle sechs Stellen
nachgesehen, die es anfassen: Spielstart setzt es, `FIXPERS` löscht es
kurz gegen den Wiedereintritt, `MAPSWITCH` sichert und stellt es wieder
her, `ESTOP` räumt beim Ortswechsel auf. Keine hat mit dem Schlaf zu
tun.

Blieb die Frage, ob `LTIMER` die Interrupts sperrt. Tut es nicht — eine
reine Warteschleife über die beiden Timer von CIA 1, ohne `SEI`.

Im Schlaf läuft also alles weiter, nur der Schlafende nicht. Das macht
den Wachhund erst richtig teuer wert: Er kürzt nicht die Zeit, in der
man danebenstehende Gegner aushält, sondern die Zeit, in der neue
herankommen können.

Erfreulich an dieser Berichtigung ist, daß sie unsere Umsetzung
bestätigt statt sie zu ändern: Wir lassen die Wesen im Schlaf ziehen,
und das war schon richtig — nur begründet war es falsch.
