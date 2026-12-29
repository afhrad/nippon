# Analyse des Originals

Befunde aus den Original-Disketten und dem Assembler-Quelltext.

**Kennzeichnung der Sicherheit:**
✅ belegt (im Quelltext oder in den Daten nachgewiesen) ·
🟡 begründete Annahme (noch zu prüfen) ·
❓ offen → [Offene-Fragen.md](Offene-Fragen.md)

Stand: Sitzung 1, 2026-11-16

---

## 1. Die Disketten

14 D64-Images, je 170 KB (Standard 1541, 35 Spuren).

### Spieldisketten

| Image | Rolle |
|---|---|
| `NIPPON1A (V2).D64` | ✅ Bootdiskette, Titel „NIPPON (C)M&T'88" |
| `NIPPON1B.D64` | ✅ Datendiskette ohne Dateisystem |
| `NIPPON2A.D64` | ✅ Datendiskette ohne Dateisystem |
| `NIPPON2B.D64` | ✅ Datendiskette ohne Dateisystem |
| `CHEATEDA.D64` / `CHEATEDB.D64` | ✅ Fassung mit Cheat, Startdatei `NIPPON CHEATED` |

Inhalt der Bootdiskette:

| Datei | Lädt nach | Größe | Bedeutung |
|---|---|---|---|
| `NIPPON` | `$0801` | 6.247 | ✅ Startprogramm (BASIC-Zeile + Maschinencode), enthält den Hinweis „R. HOPPE" |
| `@` | `$4700` | 15.210 | 🟡 Titel-/Einleitungsbild |
| `A` | `$0800` | 51.200 | ✅ Hauptprogramm, `$0800`–`$CBFF` |
| `B` | `$E000` | 8.192 | ✅ Nachlader unter dem KERNAL-ROM |
| `MASTER COPY` | `$0801` | 4.835 | 🟡 Kopierprogramm für Sicherungskopien |

**Die drei Datendisketten besitzen kein Directory und keine BAM.** Fast jeder Sektor
ist belegt. Das Spiel adressiert sie direkt über Spur und Sektor. ✅

### Quelltext-Disketten

`SOURCEA.D64` enthält das Hauptprogramm in sechs Modulen, `SOURCEB.D64` die
Systemteile und Testprogramme. Beide enthalten auch den Assembler selbst.

### Werkzeug-Disketten

`EDITOR1A/B` (Zeichensatz-, Text-, Rätsel-, Händler-, Namenseditor, Animator,
Sprites, Musik), `MAPEDIT` (Karten- und Stadteditor), `MAPS` (Kartendaten),
`DATCITY1/2` (Stadtdaten). Das sind die Entwicklungswerkzeuge von 1986–88. Für
die Neuimplementierung sind sie wertvoll, weil sie die **Datenformate** offenlegen.

---

## 2. Der Quelltext

### Format

Die Quelldateien liegen in einem **selbst entwickelten Assembler-Format** vor. Der
zugehörige Assembler (`ASS`) liegt auf denselben Disketten. ✅

- Zeilen enden mit `$0D` (CR).
- Befehle sind als **einzelne Token-Bytes** `$80`–`$C3` gespeichert.
- Aufbau einer Zeile: `[Label][Token][Operand]`.
- Reihenfolge der Token: `DAT EQU LDA LDX LDY STA STX STY TAX TAY TXA TYA TXS TSX
  PLA PHA PLP PHP ADC SBC INC DEC INX DEX INY DEY AND ORA EOR CMP CPX CPY BIT BCC
  BCS BEQ BNE BMI BPL BVC BVS JMP JSR ASL LSR ROL ROR CLC CLD CLI CLV SEC SED SEI
  NOP RTS RTI BRK ORG ??? RUN LOA LOC CUT IFZ IFN END ELS`
- Besonderheiten gegenüber üblichem 6502-Assembler:
  - `<` und `>` **hinter** dem Ausdruck bedeuten Low- und High-Byte
    (`LDA #NMIROUT<`).
  - `IFZ` / `IFN` / `ELS` / `END` sind bedingte Übersetzung.
  - `DAT` legt Daten ab, auch Zeichenketten in Hochkommata.

Das Werkzeug `Werkzeuge/detok.py` wandelt diese Dateien in lesbaren Text um. Die
Ergebnisse liegen in `Referenzen/C64/SourceA/` und `SourceB/` als `*.asm`.

### Module auf SOURCEA

| Modul | Zeilen | Lädt nach | Inhalt |
|---|---|---|---|
| `LABEL` | 675 | — | ✅ Gemeinsame Konstanten und Sprungtabellen aller Module |
| `PROCS` | 3.826 | `$0800` | ✅ Dienstroutinen: Ein-/Ausgabe, Floppy, Text, Menü, Rechnen |
| `NIPPON` | 3.683 | `$2400` | ✅ Hauptprogramm: Spielablauf, Welt, Kampf, Speichern |
| `ICONS` | 3.457 | `$4000` | ✅ Darstellung, Symbole, Bildschirmaufbau |
| `INTERRUPTS` | 1.135 | `$5BA0` | ✅ Raster- und NMI-Interrupts |
| `TEXTE` | 589 | `$6500` | ✅ Spieltexte und Textverwaltung |
| `EINLEITUNG` | 405 | `$9000` | ✅ Vorspann |

Zusammen rund **13.000 Zeilen** 6502-Assembler.

### Speicheraufteilung ✅

Aus `LABEL.asm`:

```
$0800  PR   PROCS        Dienstroutinen
$2400  NI   NIPPON       Hauptprogramm
$4000  ICS  ICONS        Darstellung
$5BA0  IRQ  INTERRUPTS   Interrupts
$6500  TXT  TEXTE        Texte
$9000  EIN  EINLEITUNG   Vorspann
$E000  B                 Nachlader
```

Die Module rufen sich über **Sprungtabellen** mit festen Abständen von 3 Bytes auf
(`STIMER EQU PR`, `LTIMER EQU PR+$03`, `NPRINT EQU PR+$06` …). Das ist für uns
günstig: Die Tabelle in `LABEL.asm` ist praktisch ein Inhaltsverzeichnis aller
öffentlichen Funktionen des Spiels.

### Einsprungpunkte des Hauptprogramms ✅

Die Sprungtabelle am Anfang von `NIPPON.asm` nennt die zentralen Vorgänge des
Spiels:

```
KALTSTART  ENEMY      SPRSHADE   MAPLOAD    CITYLOAD   SAVEGAME
ATTCKEND   ASLEEP     DISPLAY    LEAVESHIP  CALCABI    GAMEEND
COMPMOVE   KOLLISION  SPRONSCR   PLRHIT     PLSPRANI   PLRONSCR
```

Daraus ablesbar: Es gibt Gegner, Kämpfe, Schiffsreisen (`LEAVESHIP`), Schlafen
(`ASLEEP`), berechnete Fähigkeiten (`CALCABI`, 🟡 „calculate abilities"), ein
Spielende (`GAMEEND`) und computergesteuerte Bewegung (`COMPMOVE`).

### Abgleich Quelltext ↔ ausgeliefertes Spiel ✅

Die mitgelieferten Objektdateien wurden gegen die Spieldatei `A` der Bootdiskette
geprüft:

| Objekt | Adresse | Länge | Übereinstimmung |
|---|---|---|---|
| `PRO` (PROCS) | `$0800` | 7.107 | **100 %** |
| `NIP` (NIPPON) | `$2400` | 7.003 | **100 %** |
| `ICO` (ICONS) | `$4000` | 7.058 | **100 %** |
| `INT` (INTERRUPTS) | `$5BA0` | 2.360 | **100 %** |
| `B TEXTE` | `$6500` | 4.096 | **100 %** |
| `EIN` (EINLEITUNG) | `$9000` | 736 | 0,8 % — wird separat nachgeladen |

**Der vorliegende Quelltext ist der des veröffentlichten Spiels**, keine ältere
Fassung. Das ist die Grundlage für [E-001](Entscheidungen.md) und
[E-002](Entscheidungen.md).

---

## 3. Laden und Floppy

Das Spiel benutzt **nicht** die Laderoutinen des Betriebssystems. ✅

- Eigenes serielles Protokoll direkt über CIA2 (`TALK`, `LISTEN`, `IECIN`,
  `IECOUT`, `UNTALK` in `PROCS.asm`).
- Eigener Code läuft **in der Floppy** (`SourceB/1541-QUE.asm`, Zugriff auf VIA1/VIA2
  der 1541) — ein Schnelllader.
- `LDMAPEXE` in `PROCS.asm` lädt die Landkarte **während des Spiels im Hintergrund**
  häppchenweise nach, 16 Bytes je Aufruf, gesteuert über die Bewegungsrichtung des
  Spielers.
- Die Adressierung erfolgt über `Zeile × 20 + Spalte` → Spur/Sektor (`GETTUS`).
  Grenzen im Code: Spalte < 20, Zeile < 32. ✅

**Für die Neuimplementierung ist dieser gesamte Bereich gegenstandslos** ([E-001](Entscheidungen.md)).
Er bleibt dennoch interessant, weil die Lade-Logik verrät, **wie die Welt aufgeteilt**
ist.

---

## 4. Daten der Spielwelt

Die Formate sind entschlüsselt und in einem eigenen Dokument beschrieben:
→ **[Datenformate.md](Datenformate.md)**

Kurzfassung:

- **Weltkarte:** 320 × 512 Felder, ein Byte je Feld, 64 Geländearten. Die vier
  Dateien `Maps/1`–`4` ergeben zusammengehängt die ganze Welt. ✅
- **Städte:** 39 Orte, je eine Karte von 64 × 64 Feldern mit 64 Kacheln. ✅
- **Figuren:** je Stadt Namen und 11 Zahlenwerte pro Figur; Bedeutung teilweise
  noch offen. 🟡

Ortsnamen (39): akuji, arfni-do, atatakami, atsamui, chuibukai, fujokawa,
fuko-mura, funatabi, hayagake-do, hayashi-tori, hi-do, hinode-tori, janguru,
kami-no-mura, kokoro-hi, kokoro-kazan, kokuso-do, maho-tori, mawari-michi,
minami-kado, mizu-do, mokuteki, namazaki, nikkoyoku, ochi-na, samusa-toshi,
sawa-byoki, shin-en, taiyo-hoka, takedo, teijnashi, tokoro chian, tsusho-jo,
ubamachi, ukosa, ulti-tori, watashibune, yamabito, yogan-haikyo, yugure.

### Texte

In `SourceA/TEXTE.asm` liegen die Spieltexte als `DAT`-Zeilen. ✅

**Textkodierung:** Zeichenketten enden dadurch, dass beim **letzten Zeichen Bit 7
gesetzt** ist (`'DIE PERLE VON K' 201` → `201 = 'I' + 128` → „DIE PERLE VON KI"). ✅
Umlaute sind über PETSCII-Sonderzeichen abgebildet (`@` → Ä, `[` → Ö). 🟡

**Die neun Artefakte** (aus `ARTEFLIST`): ✅

```
DEN STEIN VON TOSHI · DIE PERLE VON KI · DIE FLÖTE · DEN SPIEGEL DER ERDE
DREI RÄDER · DAS AMULET VON H… · DEN RING VON IGAKU · DIE KRISTALLKUGEL
DAS SPRUCHBUCH
```

🟡 Das Sammeln dieser Artefakte dürfte der Kern der Spielhandlung sein.

### Grafik und Ton

Auf `EDITOR1B` liegen die Gestaltungsdaten: ✅ Zeichensätze (`zs …`), Bilder
(`pic 0`–`pic 5`), Sprites (`man spr`, `enemy 1`–`4`, `weapons`, `armors`, `icons`,
`ship/steed`, `spell icons`, `shots`), Animationen und Musik (`music`,
`sound.rout`). Auf `SOURCEB` zusätzlich `NIPPON MUSIC` und `SOUND` (554 Zeilen
Quelltext).

---

## 5. Die zweite Quelle: aufbereitete Daten von 1991 und später

Neben den C64-Disketten liegt in `Referenzen/` eine **umfangreiche Aufbereitung des
Spielinhalts**, offenbar für eine Webseite erstellt. Sie ist für das Projekt
mindestens so wertvoll wie der Quelltext, weil sie Inhalte bereits in lesbarer Form
enthält. ✅

### PC-Werkzeuge von 1991

`Referenzen/Maps/SHOWMAP/SHOWMAP.C` und `SHOWCITY/SHOWCITY.C`, beide von **R. Hoppe**,
Juli 1991, in Borland-C. Sie zeichnen Welt- und Stadtkarten und enthalten die
**vollständigen Kacheltabellen mit deutschen Namen**. Damit war das Kartenformat in
wenigen Minuten geklärt, wofür sonst mühsames Rückübersetzen nötig gewesen wäre.

**R. Hoppe ist Rüdiger Hoppe, Mitautor des Spiels** und ältester Freund von Thorsten
Sommermann. Die beiden haben Nippon gemeinsam entwickelt. ✅ (Auskunft TS,
Sitzung 1.) Derselbe Name steht im Startprogramm der Spieldiskette.

### Die Webseite nippon-museum.de ✅

Die aufbereiteten Daten stammen aus Thorsten Sommermanns Webseite
**<http://nippon-museum.de>** („Nippon Museum — Das C64 Museum"). Die Seite ist
erreichbar und enthält Material, das in `Referenzen/` **nicht** vorliegt:

| Bereich | Inhalt | Lokal vorhanden? |
|---|---|---|
| `/story/handbuch` | **Das vollständige Handbuch** | ✅ seit Sitzung 19 in `Referenzen/Handbuch/` |
| `/story/version1` … `/versionfinal` | Vier Fassungen der Geschichte | teilweise (`story.xml`) |
| `/gallery` | Bildschirmfotos der Demoversion (englisch, siehe 5c), M&T-Anzeige, **Diskettensektor-Dokumentation**, Foto der Autoren von 1986/87 | teilweise: die drei Sektorzettel seit Sitzung 19 in `Referenzen/Diskettensektoren/` |
| `/mappings` | Weltkarte als Bild, 5120 × 8192 Pixel bei 16 × 16 Pixel je Feld | ❌ nein |
| `/source` | Quelltexte zum Herunterladen, Hinweise zur Rekonstruktion | als Disketten |
| `/towns`, `/personen`, `/spells`, `/merchants`, `/riddles`, `/teleporters`, `/sounds` | Spieldaten | ✅ als XML |

Zwei Dinge davon sind für das Projekt unmittelbar wertvoll:

1. **Das Handbuch** beantwortet die Frage nach der Bedienung nahezu vollständig.
   → [Bedienung.md](Bedienung.md)
2. Die Kartenangabe **5120 × 8192 Pixel bei 16 × 16 je Feld** ergibt genau
   320 × 512 Felder und bestätigt damit unabhängig die ermittelte Geometrie. ✅

Ein Hinweis von der Seite zum Quelltext: Der Assembler heißt **Milan-Ass**, und die
Quelltexte wurden seinerzeit mit einem Perl-Skript rekonstruiert. 🟡 Das deckt sich
mit unserem Befund eines eigenen Token-Formats.

### Aufbereitete Spieldaten (`Referenzen/Daten/`)

| Datei | Umfang | Inhalt |
|---|---|---|
| `towns.xml` | 370 KB | **562 Figuren** in 40 Städten: Position, Typ, Beweglichkeit, Händlerware, sämtliche Dialoge mit Fragen und Antworten |
| `story.xml` | 70 KB | Die vollständige Rahmenhandlung als Fließtext (≈ 68.500 Zeichen) |
| `loesung.xml` | 19 KB | **Komplettlösung** mit 188 Einzelschritten |
| `haendler.xml` | 14 KB | 28 Händler, 77 Waren, Reaktionstexte |
| `raetsel.xml` | 8 KB | 32 Rätsel mit je zwei Antworten |
| `monster.xml` | 6,5 KB | 32 Monster mit Bild und Spruch |
| `spells.xml` | 5,3 KB | 11 Zaubersprüche mit Beschreibung |
| `town-summary.xml` | 5,3 KB | Übersicht der 40 Orte |
| `teleporter.xml` | 1,9 KB | 13 Teleporter mit Koordinaten und Zielstadt |
| `sounds.xml` | 4,3 KB | 16 Klänge |

Beispiel für den Detailgrad (aus `towns.xml`):

```
Wushi-san, Bushi, Waffenschule
Ware: TANTO, KAMA, SHURIKEN, BO-STAB, NUNCHAKU
Text: „Wollt Ihr bei mir für eure Waffen trainieren?"
Reaktion: bestechen:2, freundlich:2, normal:2
```

Das Feld `answertype` ist besonders aufschlussreich: Es belegt, dass Figuren
**unterschiedlich auf Gesprächshaltungen reagieren** (bestechen, freundlich, normal,
fromm …) — ein Spielmechanismus, der sonst erst mühsam aus dem Assembler hätte
erschlossen werden müssen.

### Grafik in modernen Formaten

| Ordner | Inhalt |
|---|---|
| `Zeichensatz/Land/` | 64 Geländekacheln als PNG, benannt und nummeriert |
| `Zeichensatz/Stadt/` | 64 Stadtkacheln als PNG |
| `townfont/` | 64 Stadtkacheln als GIF |
| `landsprites/` | 31 Weltkarten-Figuren (Gegner) |
| `townsprites/` | 32 Stadtfiguren (Monster, Mönch, Geisha, Wache …) |
| `sprites/` | 20 Handlungssymbole: Angreifen, Gehen, Sprechen, Ausrüstung, Status, Meditieren, Spruch lernen, Zaubern, Schwimmen, Teleport, Essen … |
| `townmaps/` | 40 fertig gezeichnete Stadtkarten als PNG |

Die 20 Handlungssymbole in `sprites/` sind faktisch **die Befehlsliste des Spiels**
und damit der direkte Einstieg in Frage D1 (Bedienung).

### Einordnung

Diese Sammlung verschiebt den Projektschwerpunkt spürbar. Inhalt, Texte, Dialoge und
Lösung liegen bereits aufbereitet vor. Was im Assembler noch gesucht werden muss,
sind vor allem die **Regeln und Formeln** — nicht mehr die Inhalte.

⚠️ Einschränkung: Diese Dateien sind eine **Aufbereitung** der Originaldaten für die
Webseite, keine Originaldaten. Sie stammen zwar vom Autor selbst, sind aber Jahre
später entstanden. Wo sie dem C64-Quelltext widersprechen, gilt nach
[E-002](Entscheidungen.md) der Quelltext.

### 39 oder 40 Städte? ✅

**Damit ist Frage B17 beantwortet. Es sind 40.**

Drei unabhängige Belege:

1. Der **Zettel der Stadtdiskette** trägt die Aufschrift „20 STÄDTE" — und es
   gibt zwei Stadtdiskettenseiten.
2. Das **Entwicklermenü** (Abschnitt 5a) fragt bei „NEUE POSITION" eine
   Stadtnummer ab und begrenzt sie auf **39** (`NINPUT` mit Höchstwert 39). Die
   Nummern 0 bis 39 sind 40 Städte.
3. `town-summary.xml` schreibt es aus: „40 Städte".

Die 39 stammen aus einem Vergleich der Entwicklungsdisketten. Dort steht:

| Diskette | Inhalt | Städte |
|---|---|---|
| `DATCITY1` | Personen und Gespräche (`q/...`, SEQ) | **40** |
| `DATCITY2` | Stadtkarten (PRG) | **39** |

Der Unterschied ist **genau eine Stadt: `ulti-tori`.** Sie hat Personendaten,
aber auf dieser Entwicklungsdiskette keine Karte.

**Was es mit ihr auf sich hat,** steht in `town-summary.xml` und erklärt
zugleich, warum sie aus dem Rahmen fällt:

> „Die Stadt Ulti-Tori warf bei einigen Leuten, die uns schrieben, viele Fragen
> auf. Was ist der tiefere Sinn dieser Stadt, sie hat scheinbar nichts mit
> Nippon zu tun. Das ist durchaus korrekt. Ulti-Tori war von uns eine Widmung an
> **Ultima 3** ... Wir schauten uns die Kartenstruktur auf den Ultima 3 Disketten
> an und fanden, dass die Karte von der Grösse her genau den Dimensionen einer
> unserer Städte entsprach. Danach war es sehr einfach, die Karte zu konvertieren
> und einzubinden. Alle Personen, die dort standen, verkörperten eine Stadt in
> Ultima. Deshalb auch die seltsamen Texte."

Ulti-Tori liegt bei **44,290** in der Region „Isles of Luck". Für die
Neuimplementierung heißt das: Die Stadt gehört dazu, ihre Karte ist aber eine
**konvertierte Ultima-III-Karte** und ihre Personentexte folgen nicht der
Nippon-Logik.

**Frage B21 ist ebenfalls beantwortet.** `Technische Doku/Staedteliste.TIF`
führt alle 40 Städte mit **Spur und Sektor**. Ulti-tori ist Stadt **Nr. 39** und
liegt auf **Spur 29, Sektor 8** der zweiten Stadtdiskette — genau dort, wo auch
Funatabi (Nr. 19) auf der ersten liegt, nämlich als zwanzigste und letzte Stadt
ihrer Seite. Die Karte **ist** also auf der Spieldiskette; sie fehlt nur in der
Ausspielung `DATCITY2`, einer Entwicklungsdiskette. ✅

### Die Städteliste der Autoren ✅

Dieselbe Quelle gibt je Stadt: Nummer, Name, Spur/Sektor, Weltposition, Gebiet,
eine Notiz, die Rätselnummer samt Art und zwei Zahlen unter „Boot".

Daraus folgt die Aufteilung:

| Stadtdiskette | Städte | Spuren |
|---|---|---|
| **2A** | Nr. 0–19, Akuji bis Funatabi | 1–29 |
| **2B** | Nr. 20–39, Teijnashi bis Ulti-tori | 1–29 |

**Die 16 Rätsel** sind über die Städte verteilt und tragen je eine Art:
`STR`, `AGI`, `HLT` oder `POW` — das sind die vier Belohnungsarten aus
[Raetselsystem.md](Raetselsystem.md). Acht Rätsel je Diskette, passend zum
Block „8 Rätsel" in der Diskettenaufteilung. ✅

**Die Notizspalte** nennt bei 13 Städten ein `Gate 0`–`Gate 12`. Das sind die
**13 Teleporter** aus `teleporter.xml` — jeder liegt **in** einer Stadt. Die
zugehörige Liste „Zeitfelder" auf demselben Blatt gibt für jedes Tor Namen
(Kokai, Mori, Genkan, Seishin, Yama, Yokuda, Yashi, Hashi, Taiyo, Kazan,
Kodoku, Kurai, Keiho), Weltposition **und** die Position innerhalb der Stadt. ✅

Weitere Notizen: `Hide` (Kokuso-do), `Flöte` (Namazaki), `Gem` (Hayashi-tori),
`Endur.` (Hayagake-do), `Swim` (Mizu-do). 🟡 Das sind offenbar die Fundorte von
Fähigkeiten und Artefakten — noch nicht im Einzelnen geprüft.

**Stadt Nr. 38 ist Mokuteki, Gebiet „Void".** Damit ist **Frage A25**
beantwortet: *Deguchi* lässt sie nicht verlassen, weil sie das **Ziel** des
Spiels ist. „Mokuteki" heißt auf Japanisch *Ziel, Zweck*.

**Mokuteki liegt auf dem Weg zum Ende** — das war in Sitzung 19 noch offen und
ist seit Sitzung 20 belegt. Die Stadt erscheint erst, wenn das Gebet die drei
Kartenblöcke eingewechselt hat, und sie ist die **vorletzte** Station: hinter
der Brücke und dem Feuerweg, vor dem Schädel. Sie trägt das letzte Rätsel,
und alle 16 Rätsel sind Siegbedingung — wer das Ende betreten will, muß also
erst hier gewesen sein (Abschnitt 5b).

### Mokuteki — was in der Zielstadt gesagt wird ✅

Seit die Stadttexte richtig entschlüsselt sind (Sitzung 19), lässt sich Stadt
38 lesen. Sie heißt **MOKUTEKI**, Region **ABGRUND** (der Zettel nennt sie
englisch „Void"), und ihre sieben Bewohner sagen fast nur Dinge, die das
Spielende betreffen:

> **BUDDHA** *(untertänig)* — WOHL NUN, TOSHIRO ! LÖSET DAS LETZTE RÄTSEL,
> AUF DAS ICH EURE GEWANDHEIT AUF DAS MAXIMUM STEIGERE.
>
> **FURUMONO** — DIES IST DIE LETZTE STADT EURER SUCHE, TOSHIRO. ERINNERT
> EUCH AN DAS SCHATTENWASSER IN SHIN-EN !
>
> **KYUTOKUSHA** — SEID VORSICHTIG, UND GEBT DER STATUE, WAS SIE VERLANGT !
>
> **KAGE NO OI** — HÜTET EUCH VOR DEN SCHATTEN. SIE SIND TÜCKISCH UND KÖNNEN
> EUCH LEICHT IN DEN TOD TREIBEN !
>
> **SHOGAI** — SUCHT AUCH NACH DER KARTE, DIE NICHT WEIT VON HIER LIEGT !
>
> **NU-IS-SHLUS** — ICH BEGLÜCKWÜNSCHE EUCH ! WEIT HABT IHR ES GEBRACHT !
> ABER SEID IHR AUCH WIRKLICH GERÜSTET ?

Daraus für **Frage A10** (wie das Spiel endet):

- Die Spielfigur heißt **TOSHIRO**. Der Name steht fünfmal in den Dialogen
  und ist damit gesetzt, nicht frei wählbar. ✅
- Mokuteki trägt **Rätsel 15**, das letzte. Buddha stellt es und setzt bei
  Lösung die **Gewandtheit auf das Maximum**.
- „GEBT DER STATUE, WAS SIE VERLANGT" — die elf Statuen aus der
  Gesamtstatistik haben eine Rolle im Finale.
- „SUCHT AUCH NACH DER KARTE, DIE NICHT WEIT VON HIER LIEGT" — gemeint ist
  wohl ein **Fundstück**: `ICON17TXT` kennt den Fund „EINE LANDKARTE VON …",
  und die Kachel `MAP` (25) ist der zugehörige Ort. 🟡 In Sitzung 19 hatte
  ich das auf die Schlußblöcke auf 34/10 bezogen; die werden aber nicht
  gesucht, sondern eingewechselt (Abschnitt 5b).
- Der Hinweis auf das **Schattenwasser in Shin-En** verweist auf eine andere
  Stadt; das Rätsel endet also nicht in Mokuteki allein.
- Die Schatten sind dieselben, die nachts als Gegner Nr. 10 auftreten
  ([Kampfsystem.md](Kampfsystem.md)).

🟡 Die Zeremonie selbst ist damit noch nicht belegt — aber alle Bausteine
liegen jetzt beisammen: Zielstadt, letztes Rätsel, Statue, Schlußkarte,
Inschrift (Artefakt 9).

Nebenbei: Ulti-Tori heißt im Spiel **AMBRO-INSELN**, nicht „Isles of Luck" —
auch hier ist der Zettel englisch und das Spiel deutsch.

### Die Liste aller Leute — B9 beantwortet ✅

`Technische Doku/Liste aller Leute.TIF` führt **alle Personen des Spiels
alphabetisch, jede mit ihrer Stadt**. Damit ist Frage B9 beantwortet: Die
Namen werden **nicht zufällig erzeugt**. Jeder ist einzeln vergeben und fest
einer Stadt zugeordnet; es gibt keine Namensbausteine und keine Würfelei.

Die Liste ist zugleich eine **Gegenprobe für unsere Extraktion**. Zwölf
Stichproben quer durch das Alphabet — von `ABIRU-CHAN` über `QWERTY`,
`HELL-FIRE` und `ZAPPA-DONG` bis `TARO DER WEISE` — stimmen in Name **und**
Stadt mit den aus den Stadtdateien gelesenen Daten überein. Die drei
scheinbaren Abweichungen beim ersten Durchgang waren sämtlich meine eigenen
Lesefehler am Scan (`ADIRU` statt `ABIRU`) oder ein Irrtum in der Stichprobe
(`MOKUTEKI` ist eine **Stadt**, keine Person).

Die Zählung geht auf: **565 Personenplätze, 546 verschiedene Namen.** Der
Unterschied sind Mehrfachvergaben, allen voran `BUDDHA` mit **16** Auftritten,
dazu `SPIDER` dreimal, `SENSEI` und `DAIMYO` je zweimal. Das paßt zu den 564
Personen der Gesamtstatistik.

Bemerkenswert ist die Mischung: Neben japanischen Namen stehen westliche
Scherznamen — `HERBERT`, `FRANK`, `HANNES`, `NORBERT`, `QWERTY`,
`RAZAMATAZ`, `TARO DER WEISE`, `ZAPPA-DONG`.

### Die Gesamtstatistik der Autoren ✅

`Technische Doku/Gesamtstatistik.TIF`:

| Gegenstand | Anzahl |
|---|---|
| Personen | **564** |
| Händler | **171** |
| Statuen | 11 |
| Textbildschirme | 1.653 |
| Text | 99 KB (101.773 Byte) |

Die 171 Händler verteilen sich auf **14 Arten** — genau die 14 Bilder in
`Referenzen/Händler/`: Waffen 25, Laden 27, Nahrung 19, Badehaus 19, Doktor 14,
Rüstungen 11, Waffenschule 10, Taverne 9, Beschwörer 8, Sklaven 7, Pferde 6,
Reparaturen 6, Schiffe 5, Sensei 5.

🟡 **Eine Abweichung:** Unsere Tests zählen **565** Personen, die Autoren 564.
Die Differenz ist eins und noch nicht erklärt — vielleicht ein mitgezählter
Leerplatz. Nicht dringend, aber festgehalten.

---

## 5a. Das versteckte Entwicklermenü ✅

Beim Abgleich des Handbuchs mit `ICONS.asm` (Sitzung 19) fiel ein **Cheat-Menü
auf, das im ausgelieferten Spiel enthalten ist** und im Handbuch
selbstverständlich fehlt.

**Die Eingabe** ist eine Folge von Symbolwahlen. `CHEATTST` vergleicht jedes
gewählte Symbol mit `CHTDAT`:

```
CHTDAT    DAT 11, 1, 17
; ESSEN,LAUFEN,SCHLAFEN,PROGRAMM
```

Das sind die Symbolnummern **12 (Essen) → 2 (Gehen) → 18 (Schlafen)**, danach
**7 (Programm)**. Jede andere Wahl setzt den Zähler `CHEATCTR` zurück. Symbol 7
selbst ist von der Prüfung ausgenommen (`ICONJMP` überspringt `CHEATTST` bei
Symbol 7), damit das Öffnen des Menüs die Folge nicht zerstört.

**Die Wirkung:** `ICON7` zeigt sein Menü sonst mit drei Einträgen; steht
`CHEATCTR` auf 3, sind es **neun**. Die sechs zusätzlichen stehen in `ICON7TXT`
(`TEXTE.asm`) und führen über `CHEATDAT` nach `CHEAT0` bis `CHEAT5`:

| Eintrag | Marke | Wirkung |
|---|---|---|
| SCHATTIERUNG AN/AUS | `CHEAT0` | Kippt `SHADEFL` und zeichnet neu — schaltet den Sichtbereich ab |
| NEUE POSITION | `CHEAT1` | Versetzt die Figur: wahlweise an eine Stadt (Nummer 0–39 über `CPOSRAM`) oder an freie Koordinaten |
| MOMENTANE POSITION | `CHEAT2` | Zeigt `PLRPOSX` und `PLRPOSY` als Zahl an |
| KOLLISION AN/AUS | `CHEAT3` | Kippt `PLKOLLFL` — Gelände hält die Figur nicht mehr auf |
| FEINDE AN/AUS | `CHEAT4` | Kippt `ENEMYFLG`, ruft zum Abschalten `ESTOP` |
| POKE | `CHEAT5` | Fragt Adresse und Wert ab und schreibt direkt in den Speicher |

**Warum das zählt:**

1. Es ist das **Werkzeug, mit dem die Autoren 1986–88 selbst geprüft haben**, und
   damit ein Hinweis darauf, was beim Prüfen gebraucht wurde: Position setzen,
   Position ablesen, Kollision aus, Gegner aus, Sichtbereich aus.
2. Zwei davon haben wir in der Neufassung unabhängig nachgebaut — den
   Entwicklungsschalter `?stadt=0` (Sitzung 11) und das Abschalten des Kampfes
   (Sitzung 15, `KAMPF_AKTIV`). Das Original kannte beide schon.
3. 🟡 Es ist **nicht** die Antwort auf Frage A13. Die fragt nach dem Unterschied
   zwischen den Startdateien `CHEATEDA` und `NIPPON1A`; dieses Menü steckt im
   Programm, nicht in den Daten. Beides kann nebeneinander bestehen.

---

## 5b. Wie das Spiel endet ✅

**Damit ist Frage A10 beantwortet.** Das Ende ist nicht ein Ereignis, sondern
eine Kette aus vier Stufen. Alles hier steht im Quelltext; die Kartenblöcke sind
zusätzlich an den Disketten nachgeprüft (Sitzung 20).

### Stufe 1: Die Brücke erwecken

Der Spieler muss an einer **einzigen Stelle der Weltkarte** mit Symbol 6
(Meditieren) beten. `ICON6C` prüft drei Dinge:

| Bedingung | Prüfung |
|---|---|
| Das **zehnte Artefakt** („EINE INSCHRIFT") | `ARTEFAKTS+1 AND %00000010` |
| **Alle sechs Zeitberge** geweiht | `MOUNTAINS AND 63 = 63` |
| Die **genaue Position** 584/1014 | `I6CEXEDAT DAT 584,1014` |

Stimmt alles, antwortet das Spiel:

> VOR EUREM GEISTIGEN AUGE ERSCHEINT EINE BRÜCKE, DIE SICH WIE EIN WEITER BOGEN
> IN DAS NICHTS ERSTRECKT.

Dann wird `ENDFLG` gesetzt und die Karte neu geladen. Wer danach noch einmal
dort betet, hört nur „DIESE STÄTTE IST SCHON GEWEIHT."

### Stufe 2: Die Karte selbst ändert sich

Mit gesetztem `ENDFLG` schaltet sich `EBLCKCHK` in **jeden** Kartenladevorgang
ein und tauscht drei Blöcke aus:

```asm
ETRACK          DAT 31,32,33
ESECTOR         DAT 1,4,7
CHGSECTOR       DAT 10,11,12
```

Wer Spur 31/32/33 Sektor 1/4/7 anfordert, bekommt statt dessen Spur 34,
Sektor 10/11/12.

**An der Kartendiskette nachgeprüft.** Der Bytevergleich der alten gegen die
neuen Blöcke zeigt genau das, was die Schlußtexte beschreiben:

| Umleitung | geänderte Bytes | was neu erscheint |
|---|---|---|
| 31/1 → 34/10 | 28 von 256 | nur Wasser und Void |
| 32/4 → 34/11 | 108 von 256 | 26 × Berge, 8 × Land, **1 × Schädel** |
| 33/7 → 34/12 | 93 von 256 | 24 × Berge, **7 × Brücke**, 6 × Feuer, **1 × Einsiedelei** |

Vorher ist dieser Bereich leeres Wasser mit Void. Die Berge bilden einen Gang,
und am Ende steht die Einsiedelei. Damit ist auch die ältere Lesung berichtigt:
Die Schlußkarte ist **keine eigene kleine Karte**, sondern ein Austausch von
drei Blöcken der Weltkarte.

### Wo das alles auf der Karte liegt ✅

Seit **B23** gelöst ist ([Datenformate.md](Datenformate.md)), lassen sich die
drei Blöcke verorten. Es sind die Blöcke 599, 619 und 639 — die **drei
untersten der rechten Randspalte**, also die Südostecke der Weltkarte:
Spalten 304–319, Zeilen 464–511.

| Ort | Feld | `PLRPOS` |
|---|---|---|
| Der Ort, an dem gebetet wird | 292 / 507 | 584 / 1014 |
| Brücke (vorher) | 297–303 / 509 | |
| Brücke (neu dazu) | 304–310 / 509 | |
| Feuerweg nach Norden | 311 / 503–508 | |
| **Mokuteki**, Stadt 38 | 314 / 502 | 628 / 1004 |
| **Der Schädel**, Stadt 40 | 315 / 482 | 630 / 964 |

![Vorher](Bilder/schlusskarte-vorher.png) ![Nachher](Bilder/schlusskarte-nachher.png)

*Links die Karte, wie der Spieler sie kennt; rechts dieselbe Stelle nach dem
Gebet. Erzeugt mit `Werkzeuge/schlusskarte.py`.*

**Der Weg ist eine Kette, und jedes Glied hat seine Voraussetzung:**

1. Die **Brücke** endet vorher bei Spalte 303 mitten im Nichts — genau das,
   was der Text beschreibt: „eine Brücke, die sich wie ein weiter Bogen in das
   Nichts erstreckt". Das Gebet verlängert sie um sieben Kacheln bis ans Ufer.
2. Dahinter führt ein Weg aus **sechs Feuerkacheln** nach Norden. Feuer
   schadet — außer man trägt das **Amulet von Hi** (Artefakt 5), das
   „durch Feuer gehen" erlaubt ([Magiesystem.md](Magiesystem.md)).
3. Am oberen Ende liegt **Mokuteki**, die Zielstadt. Auch sie erscheint erst
   mit dem Gebet: Auf der normalen Weltkarte ist an ihrer Stelle Void.
4. Von Mokuteki führt ein schmaler, von **Bergwänden eingefaßter Wasserkanal**
   zwanzig Felder weiter nach Norden — ein Fjord, den man nur zu **Schiff**
   befahren kann.
5. Dort oben, auf einer kleinen Insel, liegt der **Schädel**: Stadt 40.

Das erklärt das Schiff in der Schlußanimation, und es erklärt den Text
„IHR DURCHQUERT DIE HÖHLE IM INNERN DES SCHÄDELS UND ERREICHT DAS ANDERE UFER"
wörtlich.

### Stufe 3: Die Schlußstätte betreten

Die Schlußstätte ist **Stadt 40**, und das ist der **Schädel**, nicht die
Einsiedelei — die ist Mokuteki, Stadt 38. Die Positionstabelle in
`Editor1b/citypos` entscheidet das: Eintrag 38 steht auf 628/1004 (Feld
314/502, die Einsiedelei), Eintrag 40 auf 630/964 (Feld 315/482, der Schädel).
Sie hat einen Eintrag mehr als es Städte gibt — `MECHKDTB DAT 41,13,6,10,10`
zählt 41 Einträge in `CPOSRAM` bei 40 Städten. `CITYLOAD` fängt jede Nummer ab 40 ab und
springt nach `ENDLOAD`. Dort stehen die letzten zwei Bedingungen:

```asm
ENDLOAD         LDA LIGHTFLG      ; es muss NACHT sein
                BNE ENDLOADA
                JMP ICONMAIN      ; sonst kommentarlos zurueck
ENDLOADA        JSR RESTLOAD
                LDA RIDDLES       ; alle 16 Raetsel geloest?
                AND RIDDLES+1
                CMP #255
                BNE ENDLOADX
```

- **Es muss Nacht sein** (`LIGHTFLG`, also zwischen 22:00 und 04:00). Bei Tag
  geschieht schlicht nichts — kein Text, keine Erklärung.
- **Alle 16 Rätsel** müssen gelöst sein. Das `AND` der beiden `RIDDLES`-Bytes
  muss 255 ergeben, also beide Bytes voll. Sonst:
  „IHR HABT DEN WILLEN, ABER NOCH NICHT DIE FÄHIGKEITEN."

Sind beide erfüllt:

> IHR DURCHQUERT DIE HÖHLE IM INNERN DES SCHÄDELS UND ERREICHT DAS ANDERE UFER.

### Stufe 4: Der Kreis schließt sich

`ENDLOAD` ruft `EINLEIT` mit dem Wert 200 (`ENDEPOS`). Das ist **dieselbe
Routine und dieselbe Karte wie die Einleitung** — es werden dieselben 39 Blöcke
ab Spur 31, Sektor 14 geladen. Der Parameter ist die Startspalte:

| | Einleitung | Schluß |
|---|---|---|
| Spalte | 50 (`ANFPOS`) | **200** (`ENDEPOS`) |
| Spielerposition | 0 | 10 |
| Sprites | nur der Spieler | Spieler **und ein Schiff** |

Die Einleitung läuft von Spalte 50 bis 200 (`SCREENEND`). Der Schluß setzt
genau dort an, wo die Einleitung aufhörte — und diesmal liegt ein Schiff bereit.
Darum der Schlußtext:

> DER KREIS SCHLIESST SICH. DIE STATUEN ZIEHEN EUCH IN EINE WELT, DIE IHR SCHON
> KENNT.

Danach geht es über `GAMEENDIN` zum Warmstart. Ein Abspann oder eine Highscore
folgt nicht; `EINLEIT` löscht `ENDFLG` wieder.

### Die Rolle der Artefakte ✅

Die Frage nannte „die neun Artefakte". Tatsächlich führt `ARTEFLIST` **zehn**
Einträge, und nur **eines** ist Siegbedingung: das zehnte, „EINE INSCHRIFT".
Die übrigen schalten Symbole frei oder wirken für sich — das vierte, die „drei
Räder aus Stein", ist der Zeitsprung
(→ [Magiesystem.md](Magiesystem.md), Abschnitt 3).

### Die fünf Arten zu sterben ✅

`GAMEEND` bekommt im Akku einen Code und setzt daraus einen Satz zusammen:
`STATTXT` („IHR SEID"), dann den Grund, dann „VERSTORBEN. VERSUCHT ES ERNEUT..."

| Code | Text | Auslöser |
|---|---|---|
| 1 | AN ALTERSSCHWÄCHE | `PLRAGE` und `TELFAGE`: Alter erreicht 80 |
| 2 | IM KAMPF | `CALCDAM`: die Trefferpunkte laufen unter null |
| 3 | VOR ENTKRÄFTUNG | `CALCABI`: der vierte Grundwert fällt auf null |
| 4 | IM NICHTS | `PLKOL6`: Betreten einer Void-Kachel |
| 5 | IM LAUFE DER ZEIT | `TIMESET`: ein Zeitsprung vor die eigene Geburt |

Ist Bit 7 des Codes gesetzt, unterbleibt jede Ausgabe und das Spiel startet
stumm neu.

---

## 5c. Die Bildschirmfotos als Quelle ✅

**Sitzung 20.** In `Referenzen/Bilder/` liegen elf Fotos des laufenden
Spiels: zehn Bildschirmabzüge (400 × ~250, also skaliert) und eine
vergrößerte Figur.

Sie sind eine eigene Quellenart: kein Quelltext, aber auch keine spätere
Aufbereitung, sondern das ausgelieferte Programm im Betrieb. Ihr Wert liegt
darin, daß sie zeigen, **wo man nachsehen muß** — gelten tut dann, was dort
steht.

| Foto | Was es zeigt | Wohin es führte |
|---|---|---|
| `nipland.PNG` | Spielstart, „IHR BETRETET DIE WELT VON NIPPON" | `SETBALKEN` — die Balken sind Zeichengrafik |
| `nipnumbers.PNG` | Nahrungshändler, „PLATZ FÜR 16 RATIONEN" | `SHOP2` — Mengenfrage und Nahrungsplatz |
| `niparmor.PNG` | Rüstungshändler mit Goldkopf | bestätigt Teil 23 |
| `nipkeyword.PNG` | Fragenmenü mit Markierung | bestätigt `AHEADTXT`, `NMENUTXT`, `NMSELON` |
| `nipasleepbud.PNG` | „IHR SCHLAFT EIN", Buddha zwischen Opferschalen | `SLEEPTXT` |
| `nipcombat.PNG`, `nipshoot.PNG` | „IHR KÄMPFT MIT EINEM RIESEN / KOPF" | `ICON1TXT` |
| `nipaftercombat.PNG` | „IHR ERHALTET 53 GOLDSTÜCKE UND 10 ERFAHRUNGSPUNKTE" | `ICON2TXT` |
| `nipattackwhleenter.PNG` | „BITTE LEGEN SIE DIE STADTDISKETTE 1 EIN" | `NTEXTTXT` |
| `nipendurance1.PNG` | Sensei mit Überschriftzeile | D11, siehe [Offene-Fragen.md](Offene-Fragen.md) |

### Die englischen Fotos sind keine Quelle ⛔

**Sitzung 20, vom Autor geklärt.** In diesem Ordner lagen zunächst noch drei
von einem Fernseher abfotografierte Bildschirme mit englischem Text. Sie
stammen aus einer **Demoversion**, nicht aus dem ausgelieferten Spiel, und
sind deshalb gelöscht worden. Was sie zeigten, zählt nicht: weder abweichende
Menütexte noch eine andere Zahl von Statusbalken. Damit ist zugleich die
offene Frage E8 beantwortet — eine englische Fassung des fertigen Spiels gibt
es nicht.

Die Befunde, zu denen sie den Anstoß gaben — Symbol 15 und der Kalender in
der Rolle —, stehen unabhängig davon im Quelltext (`ICON15`, `ICN15ATXT`,
`ICN15BTXT`) und bleiben gültig.

---

## 5d. Der Datenblock bei $C200 ✅

**Sitzung 21.** Was im Assembler nur als `EQU` auftaucht und nirgends
beschrieben wird, steht oft trotzdem in der Programmdatei. `INIT` in
NIPPON.asm kopiert vor dem ersten Bild sechs Seiten:

```
LDA #$C2 / STA ZPA+1      ; Quelle $C200
LDA #$02 / STA ZPB+1      ; Ziel   $0200
LDX #6   / JSR PCOPY      ; sechs Seiten
```

Damit ist alles zwischen $0200 und $07FF vorbesetzt, und das ist eine ganze
Reihe von Dingen, die man sonst für Laufzeitwerte hielte:

| Ziel | was dort liegt |
|---|---|
| $0200 | `ZS1FARBDT` — Farben des Zeichensatzes |
| $0300 | `ZSANIDAT` — die Zeichensatzanimation |
| $0400 / $0423 / $0446 | **`V1`, `V2`, `V3`** — drei VIC-Schattensätze |
| $0462 | `ICONDAT` — Farben der Befehlssymbole |
| $0480 | `SMDAT` — die Gegnerplätze |
| $0500 | `CHDT` — der Startcharakter |
| $0700 | `ZS2FARBDT` |

Ein Schattensatz ist 35 Byte groß und wird von `IRQB` in den VIC geschrieben:
Enable, das neunte X-Bit, Vorrang, acht X/Y-Paare, acht Farben und acht
Gestaltzeiger. `V2` ist der Satz des Statusfelds und sagt damit auf den
Punkt, wo die Ausrüstungsfigur steht.

**Die Umrechnung in Bildpunkte ist nicht die lehrbuchübliche.** Waagerecht
schon — `IRQB` setzt $D016 auf %00001000, also 40 Spalten, linke Kante auf
24. Senkrecht steht in $D011 aber %00010111: **RSEL = 0 und YSCROLL = 7**.
Das Spiel zeigt 24 Zeichenzeilen und schiebt den Inhalt vier Rasterzeilen
tiefer als im Normalfall, die Spritekoordinate zählt davon unbeirrt weiter.
Der Abstand ist **54**, nicht 50. Wer das übersieht, setzt jedes Sprite vier
Punkte zu tief.

Die Lehre daraus steht in [E-019](Entscheidungen.md): erst im Datenblock
nachsehen, dann messen.

### Symbol 7 „Programm" — und der Cheatcode der Autoren ✅

**Gefunden in Sitzung 22.** Das Handbuch nennt Symbol 7 „Programm" und sagt
nicht, was es tut. `ICON7TXT` in TEXTE.asm sagt es:

```
ICON7TXT        DAT 'SPIEL SPEICHER' 206
                DAT 'SPIEL VERLASSE' 206
                DAT 'PAUS' 197
                DAT 'SCHATTIERUNG AN/AU' 211
                DAT 'NEUE POSITIO' 206
                DAT 'MOMENTANE POSITIO' 206
                DAT 'KOLLISION AN/AU' 211
                DAT 'FEINDE AN/AU' 211
                DAT 'POK' 197
```

**Die Diskette speichert das Spiel.** `ICON7` zeigt drei Einträge — und
neun, wenn `CHEATCTR` auf 3 steht:

```
ICON7           ...
                LDA CHEATCTR
                CMP #3
                BNE ICON7B
                LDA #9          ; neun Eintraege
                DAT $2C
ICON7B          LDA #3          ; sonst drei
                JSR NMENU
```

**Die Einträge 4 bis 9 sind das Testmenü der Autoren**: Schattierung,
Position setzen, Position zeigen, Kollision, Feinde, Poke. Dasselbe, was
wir in Sitzung 20 auf Taste C gelegt haben, ohne zu wissen, daß es das
schon gab.

**Der Cheatcode.** `CHEATTST` zählt bei jedem ausgelösten Symbol mit:

```
CHEATTST        PHA
                LDX CHEATCTR
                CMP CHTDAT,X
                BNE CHEATTSTA   ; falsch: zurueck auf null
                INC CHEATCTR
...
CHTDAT          DAT 11, 1, 17
; ESSEN,LAUFEN,SCHLAFEN,PROGRAMM
```

Die Werte sind **nullbasierte Symbolindizes**: 11 = Essen (Symbol 12),
1 = Gehen (2), 17 = Schlafen (18). Wer diese drei **in dieser Reihenfolge**
auslöst und dann die Diskette wählt, bekommt das Testmenü. Jedes andere
Symbol dazwischen setzt den Zähler zurück. Der Kommentarsatz der Autoren
nennt die vier Symbole in der Reihenfolge, in der man sie drückt — das
vierte ist das Programm-Symbol selbst.

**Zwei Lagen, in denen `SAVEGAME` den Dienst verweigert** und
`NTEXTTXT` („DAS IST NICHT MÖGLICH") meldet: im Kampf (`ATTACKFLG`) und in
**Mokuteki**, der Zielstadt (`CMP #38`). Beides ist übernommen
([E-021](Entscheidungen.md)).

**Geladen wurde nur beim Start.** `MAINMENU` zeigt „ALTES SPIEL" und „NEUES
SPIEL" (`MAINMTXT`); `OLDGAME` ruft `CHARLOAD`. Im Spiel gibt es keinen Weg
zurück zu einem Stand — das lag an der Diskette, die dafür gewechselt
werden mußte.

**`SPIEL VERLASSEN` ist wörtlich gemeint:** `QGAMEEXE` fragt mit `WOLLEN`
(„WOLLT IHR WIRKLICH ?") nach und springt dann auf `JMP 64738` — den
Kaltstart des C64.

---

## 6. Was daraus für die Neuimplementierung folgt

1. **Die Spielregeln sind vollständig rekonstruierbar.** Alle Formeln stehen in
   `NIPPON.asm` und `PROCS.asm`.
2. **Die Inhalte sind vollständig vorhanden** — Karten, Städte, Figuren, Texte,
   Grafik, Musik —, und zu großen Teilen bereits aufbereitet (Abschnitt 5).
3. **Die Formate sind entschlüsselbar,** weil die Werkzeuge mitgeliefert sind. Wo ein
   Format unklar ist, ist das zugehörige Werkzeug der Schlüssel. Das hat sich
   zweimal bewährt: beim Assembler-Format über `ASS` und beim Kartenformat über
   `SHOWMAP.C`.
4. **Der technisch anspruchsvollste Teil des Originals** (Schnelllader, Nachladen im
   Hintergrund, Speicherakrobatik unter dem ROM) **entfällt ersatzlos.**
5. **Karten und Grafiken sind sofort verwendbar.** Weltkarte und Stadtkarten lassen
   sich bereits auslesen und darstellen, die Kacheln liegen als PNG vor.

Der verbleibende Aufwand liegt im Verstehen und Übertragen der Spiellogik — nicht
in der Technik und nur noch zum Teil in den Inhalten.

## `ICON17C` — die Landkarte ✅

Wer in einer Stadt auf der Kachel `MAP` (25) sucht, findet „EINE
LANDKARTE VON <Stadt>" — und sie zeigt **genau diese Stadt**.

> **Korrektur (Sitzung 22).** Hier stand zuvor, die Landkarte zeige die
> Weltkarte. Das war falsch gelesen: `CITYLDIN` ist kein Lader für die
> Weltkarte, sondern der **Stadtlader**. Thorsten Sommermann hat den
> Fehler gemeldet, der Quelltext bestätigt ihn.

### Warum die Stadt und nicht die Welt

Drei Stellen sagen dasselbe:

```asm
CITYLOADC JSR SETLDFLGS
          LDA #1
          STA MAPFLG         ; wir sind in einer Stadt
          ...
CITYLDIN  JSR MULT8BIT
          ...
          LDX #MAPRAM<
          LDY #MAPRAM>
          LDA #16            ; 16 Sektoren a 256 Byte
          JSR NLOAD          ; = 4096 Felder = 64 x 64
```

1. **`MAPRAM` hält in der Stadt die Stadtkarte.** `CITYLOADC` lädt sie
   bei `CITYLDIN` dorthin, sechzehn Sektoren, 4096 Felder — genau die
   64 × 64 einer Stadt.
2. **`ICON17C` nennt `CITYNAME`**, den Namen der Stadt, in der man steht:
   `LDX #CITYNAME< / LDY #CITYNAME> / JSR PRSTRING`.
3. **Der Standort kommt aus `CSCANPTR`**, dem Zeiger in die Stadtkarte,
   nicht aus den Weltkoordinaten des Helden.

Es gibt sie deshalb auch nur in der Stadt: Die Kachel `MAP` gehört dem
Stadtzeichensatz, und draußen stünde in `MAPRAM` etwas anderes.

### Wie das Bild entsteht

```asm
I17CEXLD  LDA MAPRAM
          AND #63
          TAX
          LDA ZSKOLDAT,X    ; die Farbe dieser Kachel
          ASL / ROL D       ; die oberen zwei Bits ins Bitmapbyte
          ASL / ROL D
          INC I17CEXLD+1
I17CLP2A  DEC C
          BNE I17CEXLD
          LDA D
          STA (ZPA),Y
          INY
          STA (ZPA),Y       ; waagerecht verdoppelt
```

Vier Kacheln füllen ein Byte: zwei Bit je Kachel, mehr gibt der
Mehrfarbenmodus nicht her. **Sechzig Geländearten teilen sich also vier
Farben.** Jedes Byte wird zweimal geschrieben, die Karte damit
waagerecht verdoppelt — sonst wäre sie nur vierundsechzig Punkte breit.

Davor sichert `PCOPY` den Zeichensatz nach `VRAM2`, danach lädt
`NLOAD` ihn von Spur 35 Sektor 8 zurück und `MAPONSCR` holt das
Spielbild. Dazwischen steht `WAITBUTTN`: Die Karte bleibt, bis jemand
drückt.

### Der eigene Standort

`ICON17C` schreibt vor dem Zeichnen in `ZSKOLDAT+61`:

```asm
LDA ZSKOLDAT+61 / AND #15 / STA ZSKOLDAT+61
LDA CSCANPTR / AND #3 / TAX
CLC / ROR / ROR / ROR / ORA ZSKOLDAT+61 / STA ZSKOLDAT+61
```

Die Position wird also über die Farbtabelle eingeschleust — Kachel 61
bekommt eine eigene Farbe, damit der Punkt heraussticht. Ein Kunstgriff,
der nichts kostet.

### Unsere Umsetzung

Wir haben die Zwei-Bit-Grenze nicht und nehmen je Kachel die **häufigste
Farbe ihres Bildes**, den schwarzen Grund ausgenommen. Gemittelt sähe
alles matt aus, denn eine C64-Kachel besteht meist aus wenigen hellen
Punkten auf Schwarz; die häufigste Farbe dagegen gibt kräftige Flächen,
wie sie das Original mit seinen vier Farben hatte. Jede Kachel wird drei
Punkte groß gezeichnet, die Karte mittig über das ganze Bild gelegt — das
Original schaltet dafür mit `V+17 = %00001111` in den Bitmapmodus. Der
Standort steht als weißes Kreuz darin, sichtbar auf jedem Untergrund.

Gezeichnet wird der Stadtzeichensatz, nicht der Geländezeichensatz —
dieselbe Farbtabelle, aus der auch die Stadt selbst besteht. Der
nächste Knopfdruck holt das Spiel zurück.

## Das Hauptmenü — was vor dem Spiel steht ✅

`MAINMENU` ist das allererste, was nach dem Kaltstart kommt — lange vor der
Einleitung und vor dem Laden der Karte:

```asm
MAINMENU   LDA MANMENTXT
           LDY MANMENTXT+1
           STA NMENUHPTR        ; Kopf: Text 0
           STY NMENUHPTR+1
           LDA #1
           JSR MAINMENPR        ; die Punkte ab Text 1
           LDA #%10000001
           STA NMENUFLG
           LDA #2
           JSR NMENU            ; zwei Punkte
           CMP #2
           BCC MAINMENUA
           ...                  ; alles andere: zurueck ins Menue
MAINMENUA  STA PLANICTR
           CMP #1
           BNE MAINMENUB        ; Wahl 0: altes Spiel, ohne Rueckfrage
           LDA #20
           JSR NORMTEXT         ; "WOLLT IHR WIRKLICH ?"
           LDA #1
           JSR NORMTEXT         ; "KNOPF DRUECKEN"
           JSR WAITSTICK
           BNE MAINMENU         ; abgebrochen: zurueck
MAINMENUB  ...
           LDA PLANICTR
           CMP #1
           BNE OLDGAME
```

Die Texte stehen in `MAINMTXT`:

| Index | Text | Wofür |
|---|---|---|
| 0 | WILLKOMMEN IN NIPPON | der Kopf des Menüs |
| 1 | ALTES SPIEL | Punkt 1 |
| 2 | NEUES SPIEL | Punkt 2 |
| 3 | DIE WELT VON NIPPON | die Fortsetzung von „IHR BETRETET" |
| 4 | DEN ORT | dieselbe Fortsetzung, für Städte |

Die Rückfrage ist Text 20 aus `NTEXTTXT`: **„WOLLT IHR WIRKLICH ?"**. Sie gilt
nur dem neuen Spiel, denn das löscht den Charakter.

### Zwei Wege, und nur einer führt durch die Einleitung

```asm
NEWGAME    LDA #0
           TAX
NEWGAMEA   STA CHDT,X           ; der ganze Charakterblock auf null
           INX
           BNE NEWGAMEA
           LDA #50
           JSR EINLEIT          ; und erst jetzt die Einleitung
           ...
OLDGAME    JSR CHARLOAD         ; kein EINLEIT
           ...
OLDGAMEB   JSR MAPLOAD          ; die Karte kommt erst hier
           BCS OLDGAMEB
           LDA #7
           JSR NORMTEXT         ; "IHR BETRETET"
           LDA #3
           JSR MAINMENPR        ; "DIE WELT VON NIPPON"
```

Daraus folgen drei Dinge, die wir vorher falsch hatten:

1. **Die Einleitung gehört zum neuen Spiel**, nicht zum Programmstart. Wer ein
   altes Spiel lädt, steht sofort dort, wo er aufgehört hat.
2. **`LDA #50`** ist dieselbe Startspalte wie in `beginn()` — die Einleitung
   läuft von Spalte 50 zum Tor zwischen den Statuen.
3. **Hinter dem Hauptmenü liegt keine Karte.** `MAPLOAD` steht erst in
   `OLDGAMEB`, also hinter der Wahl; beim Menü ist der Kartenbereich leer.


## Das Spielende — der Weg nach Mokuteki ✅

Nippon lässt sich gewinnen, und der Weg dahin steht vollständig im Quelltext.

### Die Meditation öffnet den Weg

Symbol 6 (Meditieren) prüft in `ICON6C` drei Dinge, bevor es etwas Besonderes
tut:

```asm
ICON6CA    LDA ARTEFAKTS+1
           AND #%00000010       ; die Inschrift
           BEQ ICON6CX
           LDA MOUNTAINS
           AND #63
           CMP #63              ; alle sechs Zeitberge
           BNE ICON6CX
           JSR MAPPOS
           LDX #3
ICON6CB    LDA PLRPOSX,X
           CMP I6CEXEDAT,X      ; und der richtige Ort
           BNE ICON6CX
           DEX
           BPL ICON6CB
           JSR ICON6CEXE

I6CEXEDAT  DAT 584,1014
```

**Die beiden Zahlen sind nicht Spalte und Zeile.** `PLRPOSX` und `PLRPOSY`
sind je zwei Byte breit, und `MAPPOS` rechnet sie in **halben Feldern** aus
(`ADC ATTACKSPA`, und das zählt in halben Feldern). 584 und 1014 geteilt durch
zwei ergeben **Spalte 292, Zeile 507** — und dort steht, mitten in Hügeln, eine
**Schule**.

### Was dort geschieht: drei Blöcke werden ausgetauscht

```asm
ICON6CEXE  LDA #1
           LDX ENDTXT
           LDY ENDTXT+1
           JSR GUPSTRING
           JSR WAITSTICK
           LDA #1
           STA ENDFLG
           JSR GETMAP
           JMP MAPONSCR
```

`GETMAP` lädt **dieselbe Weltkarte** wie zuvor. Den Unterschied macht
`EBLCKCHK`, das im Kartenlader sitzt und die Spur-und-Sektor-Angabe umbiegt,
sobald `ENDFLG` steht:

```asm
EBLCKCHK   LDA ENDFLG
           BEQ EBLCKCHKX
           LDX #2
           LDA NTRACK
EBLCKCHKA  CMP ETRACK,X
           BEQ EBLCKCHKB
           DEX
           BPL EBLCKCHKA
           RTS
EBLCKCHKB  LDA NSECTOR
           CMP ESECTOR,X
           BNE EBLCKCHKX
           LDA #34
           STA NTRACK
           LDA CHGSECTOR,X
           STA NSECTOR
EBLCKCHKX  RTS

ETRACK     DAT 31,32,33
ESECTOR    DAT 1,4,7
CHGSECTOR  DAT 10,11,12
```

Die drei betroffenen Blöcke sind 599, 619 und 639 — sie liegen übereinander in
der **rechten unteren Ecke**, Spalten 304–319, Zeilen 464–511. Vorher ist dort
nur Wasser und VOID, also kein Durchkommen. Nachher:

```
   ~~~~~~··~~,S,~~·      S = Schaedel (315/482)
   ~~~~~~··~~~~~~~·
   ~~~,~~~···^~^···      ^ = Berge, dazwischen ein Fahrwasser
   ~~~~~~~···^~^^^·
   ~~~~···,,,E~~~~^      E = Mokuteki (314/502)
   ~~~····F·^~~~~~^      F = ein Pfad aus Feuer
   ~~·····F··^^^^^·
   ~······F········
   ·······F········
   =======,········      = die Bruecke
```

Damit ist der Endtext wörtlich zu nehmen: „VOR EUREM GEISTIGEN AUGE ERSCHEINT
EINE BRÜCKE, DIE SICH WIE EIN WEITER BOGEN IN DAS NICHTS ERSTRECKT."

### Der einundvierzigste Ort

`SEARCHEXE` durchsucht fünf Positionslisten, und ihre Längen stehen in einer
Tabelle:

```asm
MECHKDTA   DAT CPOSRAM,GPOSRAM,DPOSRAM,ARTPOS,SPELLPOS
MECHKDTB   DAT 41,13,6,10,10
```

**`CPOSRAM` hat einundvierzig Einträge, aber es gibt nur vierzig Städte.** Der
letzte ist keine; `CITYLOAD` schickt ihn weiter:

```asm
CITYLOAD   STX CITYNR
           CPX #40
           BCC CITYLOADF
           JMP ENDLOAD
```

Ort 40 liegt bei x=630, y=964 — halbiert **Spalte 315, Zeile 482**, und das ist
genau die Schädelkachel aus dem eingewechselten Block. Bis zur Meditation ist
dort VOID; er ist unerreichbar, weil er noch gar nicht existiert.

### Die Siegbedingung

```asm
ENDLOAD    LDA LIGHTFLG         ; nur bei Nacht
           BNE ENDLOADA
           JMP ICONMAIN
ENDLOADA   JSR RESTLOAD
           LDA RIDDLES
           AND RIDDLES+1
           CMP #255             ; alle sechzehn Raetsel
           BNE ENDLOADX
           ...
           LDA #200
           JSR EINLEIT          ; die Heimfahrt
           ...
           JMP GAMEENDIN
ENDLOADX   LDA #3
           JMP ENDPR            ; "IHR HABT DEN WILLEN, ABER NOCH NICHT
                                ;  DIE FAEHIGKEITEN"
```

`LIGHTFLG` ist das Nachtflag, das `LIGHTCHK` zwischen 22 und 4 Uhr setzt — kein
Lichtzauber. Wer tagsüber kommt, wird stumm abgewiesen; wer nachts kommt, aber
nicht alle Rätsel gelöst hat, bekommt Abschnitt 3 des `ENDTXT` zu lesen.

Das `LDA #200 / JSR EINLEIT` ist der Beleg dafür, dass die Heimfahrt genau die
zweite Hälfte der Einleitung ist, von Spalte 200 aus: aus dem Schädel treten,
aufs Schiff, zurück in den Hafen. Danach `GAMEENDIN` und von dort `WARMSTART` —
ein neues Spiel.


## Die Einleitung — eine spielbare Szene ✅

`Referenzen/C64/SourceA/EINLEITUNG.asm` ist kein Vorspanntext. Es ist
eine **Szene, die man selbst spielt**, und sie ist **in zwei Hälften
geteilt**, die zusammen den Kreis des Spiels schließen.

**Am Anfang** steht der Held in einer nächtlichen Hafenstadt der
Gegenwart: Mietshäuser, eine Leuchtreklame mit der Aufschrift BAR, ein
Lattenzaun, eine Garage, ein Hydrant, eine Skyline am Horizont. Er kann
in der Stadt umhergehen und bis zum Hafen laufen — **weiter nicht**,
denn dort liegt kein Schiff. Der Weg führt nach links, zu zwei weißen
Statuen in einer beleuchteten Nische: einem Samurai mit Speer und einer
Gestalt mit Schwert. **Zwischen ihnen ist der Eingang zur Welt.** Wer
dort den Knopf drückt, steht an der Startposition der Karte.

**Am Ende** tritt man aus dem Schädel, der drüben am anderen Ufer liegt,
besteigt das Schiff und fährt zurück in den Hafen. Damit ist man wieder
in seiner eigenen Zeit, und der Kreis ist geschlossen.

### Wo die Bilder liegen

Im Entwicklerordner `Referenzen/C64/Editor1b/`:

| Datei | Inhalt |
|---|---|
| `pic 0` … `pic 5` | je ein Bildschirm, 40 Spalten breit |
| `pic zs` | der Zeichensatz dieser Szene, 256 Zeichen |
| `einleitung` | ein BASIC-Werkzeug, das daraus `START` baut |

Die sechs Bildschirme stehen **nebeneinander** und ergeben ein Panorama
von 240 Spalten. Daß 240 stimmt, sagt der Quelltext selbst — `COLCOPY`
rückt je Zeile um 240 Bytes weiter:

```asm
          LDA COLPTR1+1
          CLC
          ADC #240
          STA COLPTR1+1
```

Vierzehn Zeilen hoch ist es, denn so oft zählt `COLCOPY`:

```asm
SCRCOPY   LDY #2
          DAT $2C
COLCOPY   LDY #14
```

Ein Abgleich mit `Referenzen/Bilder/StartSequenz.gif` zeigt, daß es
lückenlos zusammenpaßt.

### Die Farben: mehrfarbig, nicht einfarbig

`EINITB` setzt `ZSMCFLG` auf `%00010000` — die Szene läuft im
**Mehrfarbenmodus**. Je zwei Bit stehen für einen Punkt doppelter
Breite:

| Bits | Farbe |
|---|---|
| 00 | `$D021`, hier schwarz |
| 01 | `$D022` |
| 10 | `$D023` |
| 11 | die Farbe aus dem Farbspeicher |

Der Kniff: Ein Zeichen ist nur dann mehrfarbig, wenn seine Farbe das
vierte Bit gesetzt hat, also bei 8 und darüber. In dieser Szene stehen
beide Arten nebeneinander — die Häuser mehrfarbig, die Skyline und die
Fensterlichter einfarbig.

`MCSET` setzt die beiden gemeinsamen Register nach der Blickrichtung:
hinüber 12 und 11, zurück 11 und 9. Die Fahrt wechselt damit die
Farbstimmung.

**Eine Falle:** Zeichen 0 ist in diesem Zeichensatz nicht leer, sondern
rundum gesetzt — es trägt den Nachthimmel. Leer ist die 32.

### Wo die Figur steht

Die Höhe steht im Quelltext und muß nicht geschätzt werden:

```asm
EINITB     LDA #$85       ; 133: zu Fuss
           STA V1+4
SHIPONB    LDA #139       ; auf dem Schiff etwas tiefer
           STA V1+4
MANONA     LDA #133       ; und wieder herauf
           STA V1+4
```

Sprite-Koordinaten zählen vom Rand des Rasters: Y gleich 50 ist die
oberste sichtbare Zeile.

### Was unterwegs geschieht

`POSCHK` vergleicht die Spalte, auf die der Held zugeht, mit einer
kleinen Tabelle:

```asm
POSCHKDTA  DAT 109,110,221,222,160,0
POSCHKDTB  DAT MANON,SHIPON,SHIPON,MANON,MCSET
```

| Spalte | Was |
|---|---|
| 109 | von Bord gehen |
| 110 | aufs Schiff — der Kai |
| 160 | die Farbstimmung wechselt |
| 221 | aufs Schiff — beim Schädel |
| 222 | von Bord gehen |

Das Schiff bleibt liegen, wo man es verläßt — `MANON` merkt sich die
Spalte mit `LDA B / STA SHIPPOS`.

### Wo der Eingang liegt

`EMAINA` verrät es:

```asm
EMAINA     LDA PLRPOSX
           CMP #246
           BNE EMAIN
           LDA #0
           STA V1          ; Sprites aus
           RTS
```

246 ist −10 im Byte. Weiter links als `MAPSPALTE` gleich null geht es
nicht, und `POSCHK` rechnet `MAPSPALTE + 18 + PLRPOSX` — ganz links
steht der Held also auf **Spalte 8**. Genau dort, zwischen den beiden
Statuen, hört die Szene auf.

Die beiden Anschläge stehen ebenfalls im Quelltext:

```asm
SPRMOVRGT  LDA PLRPOSX
           CMP #15
           BNE SPMOVRGTA
           RTS              ; rechts ist bei 15 Schluss
SPRMOVLFT  LDA PLRPOSX
           CMP #246
           BNE SPMOVLFTA
           RTS              ; und links bei 246
```

`PLRPOSX` ist dabei ein **Byte**: Nach links zählt es über null hinaus
zurück, 255, 254, … bis 246. Rechnete man statt dessen mit Vorzeichen
weiter, träfe der Vergleich nie zu und die Figur liefe links aus dem
Bild heraus.

### Was die Rolle beim Übergang sagt

```asm
MAINMTXT   DAT 'WILLKOMMEN IN NIPPO' 206
           DAT 'ALTES SPIE' 204
           DAT 'NEUES SPIE' 204
           DAT 'DIE' 1 'WELT VON NIPPON' 129

NTEXTTXT   ...
           DAT 0 'IHR BETRETET' 160
```

Zusammengesetzt: **„IHR BETRETET DIE WELT VON NIPPON"**, so wie es
`Referenzen/Bilder/nipland.PNG` zeigt. Dasselbe Paar meldet auch jede
Region, die man betritt — darum steht „IHR BETRETET" für sich und
bekommt seine Fortsetzung erst beim Ausgeben.

### Der Lader-Text

Nebenbei gefunden, in der Datei `NIPPON` der Spieldiskette: der
Scrolltext des Laders mit den Danksagungen der Autoren. Er nennt die
Werkzeuge von damals — Milan Ass, Hypra Basic, Vizawrite, Koala Painter
— und verrät, daß das Spiel in sieben Stunden Spielzeit lösbar sei.
Datiert ist er auf die „zweite überarbeitete Auflage", MCMLXXXIX.

## Die dreizehn Tore und ihre Namen 🟡

Beim Bau der Teleporterseiten für die Webseite geprüft.

`welt.json` führt dreizehn `tore` mit ihrem Ort und in `torziele` die
Nummer der Stadt, in die jedes führt. **Jede Zielstadt hat genau ein
Tor**, darum ist die Zuordnung eindeutig:

| Tor | Feld | führt nach |
|---|---|---|
| 0 | 67/196 | Atatakami |
| 1 | 124/111 | Funatabi |
| 2 | 62/60 | Akuji |
| 3 | 250/35 | Arfni-do |
| 4 | 165/188 | Yogan-haikyo |
| 5 | 223/141 | Mawari-michi |
| 6 | 131/321 | Janguru |
| 7 | 145/343 | Tsusho-jo |
| 8 | 60/301 | Taiyo-hoka |
| 9 | 171/403 | Samusa-toshi |
| 10 | 26/250 | Kokoro-hi |
| 11 | 133/177 | Atsamui |
| 12 | 71/510 | Maho-tori |

**Die Namen der Teleporter stehen nicht im Quelltext.** Genkan,
Kokai, Mori und die übrigen zehn kommen allein aus den Daten der
alten Webseite und sind damit eine spätere Zutat, keine Quelle.

### Drei Koordinaten der alten Webseite zeigen auf ein fremdes Tor 🟡

Die Grav-Daten führen zu jedem Teleporter ein `lat`/`long` in
Bildpunkten (sechzehn je Feld, y negativ). Zehn der dreizehn treffen
ihr Tor auf ein Feld genau — der Wert liegt durchweg eine Einheit
tiefer, das ist der Ankerpunkt des Kartenzeichens. Drei aber nicht:

| Teleporter | führt laut Grav nach | Grav-Koordinate zeigt auf |
|---|---|---|
| Kodoku | Kokoro-hi (Tor 10, 26/250) | 172/402 — das ist Tor 9, Samusa-toshi |
| Kokai | Atatakami (Tor 0, 67/196) | 124/110 — das ist Tor 1, Funatabi |
| Mori | Funatabi (Tor 1, 124/111) | 68/195 — das ist Tor 0, Atatakami |

Bei **Kokai und Mori** sind die Koordinaten gegeneinander
vertauscht, bei **Kodoku** steht die von Kazan. Welche der beiden
Angaben der alten Seite der Fehler ist — Stadt oder Koordinate —
läßt sich nicht entscheiden, denn die Namen kennt nur sie selbst.

Die Webseite zeigt darum die Orte aus `welt.json`, zugeordnet über
die **Zielstadt**, nicht über die Koordinate
([E-002](Entscheidungen.md)).

### Die Endblöcke setzen den Schädel ✅

`endbloecke.json` hält drei Blöcke zu je 16 × 16 Feldern, die das
Spiel beim Meditieren in die Weltkarte lädt (Spalte 304, Zeilen 464,
480, 496). Beim Einbau in die Kartenwerkzeuge der Webseite geprüft:

- Sie verändern **nur** den Bereich Spalte 304–319, Zeile 472–510.
- Die Leere (`62Void`) geht dort von 416 der 768 Felder auf 231 zurück.
- Kachel **44** (`44Skull.png`) erscheint genau **einmal**, auf Feld
  **315/482** — demselben Feld, das `staedte.json` als Ort des
  Schädels führt. Zwei unabhängige Quellen, dieselbe Stelle.

Zu beachten: Die Leere steht in `weltkarte.bin` sowohl als 254 wie
als 190. Die oberen zwei Bits eines Feldbytes sind Flags, die
Kachelnummer ist `byte & 63`; 254 und 190 ergeben beide 62.
