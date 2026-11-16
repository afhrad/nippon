# Datenformate

Entschlüsselte Formate der Originaldaten. Jedes gesicherte Format hier ist eine
Frage weniger in [Offene-Fragen.md](Offene-Fragen.md).

---

## Weltkarte ✅

**Quelle:** `Referenzen/C64/Maps/1` bis `4`, je 40.962 Bytes (2 Bytes C64-Ladeadresse
+ 40.960 Nutzdaten). Zusammengehängt ergeben sie die vollständige Welt.

| Eigenschaft | Wert |
|---|---|
| Größe | **320 × 512 Felder** = 163.840 Felder |
| Speicherung | ein Byte je Feld, zeilenweise zu 320 Bytes |
| Kachelnummer | **untere 6 Bit** (`Byte & 63`), also 64 Kacheln |
| Bit 6 | **unpassierbares Gelände** (Wasser, Berge, Fuji) |
| Bit 7 | **verdeckendes Gelände** (Berge, Wald) — Figuren dahinter sind unsichtbar |
| Aufteilung | Datei 1 = Zeilen 0–127, Datei 2 = 128–255, usw. |

**Ausrichtung:** Die Datei ist gegenüber der Bildschirmdarstellung gedreht. Das
Vorschauprogramm `SHOWMAP.C` zeichnet `Bild-X = 511 − Zeile`, `Bild-Y = Spalte`.
Die Welt ist also im Querformat 512 breit und 320 hoch.

Probe: ![Weltkarte](Bilder/weltkarte.png)

**Belegt durch:** `Referenzen/Maps/SHOWMAP/SHOWMAP.C` (`#define COLUMNS 320`,
`#define LINES 512`) und durch Nachzeichnen — es ergibt sich ein zusammenhängender
Archipel.

### Kacheln der Weltkarte (0–63)

| Nr. | Kachel | Nr. | Kachel | Nr. | Kachel | Nr. | Kachel |
|---|---|---|---|---|---|---|---|
| 0 | Wasser | 16 | Wasser l | 32 | Wald o | 48 | Burg ru |
| 1 | Berge | 17 | Wasser r | 33 | Wald li | 49 | Fuji |
| 2 | Land | 18 | Feuer | 34 | Wald re | 50 | Fuji |
| 3 | Hügel | 19 | Feuer o | 35 | Wald | 51 | Castle l |
| 4 | Winterland | 20 | Feuer u | 36 | Palme b | 52 | Castle r |
| 5 | Winterberge | 21 | Feuer l | 37 | Pass s | 53 | **Schrein** |
| 6 | Sumpf | 22 | Feuer r | 38 | Pass w | 54 | **Tempel** |
| 7 | Baum | 23 | Feuer lo | 39 | Pass ro | 55 | **Höhle** |
| 8 | Palme | 24 | Feuer ro | 40 | Pass lo | 56 | **Einsiedelei** |
| 9 | Brücke w | 25 | Feuer lu | 41 | Pass lu | 57 | **Stadt l** |
| 10 | Brücke s | 26 | Feuer ru | 42 | Pass ru | 58 | **Stadt r** |
| 11 | Fuji lo | 27 | Wald u | 43 | Schiff | 59 | **Dorf** |
| 12 | Fuji ro | 28 | Wald lo | 44 | Schädel | 60 | **Zeittor l** |
| 13 | Fuji lu | 29 | Wald ro | 45 | Burg lo | 61 | **Zeittor r** |
| 14 | Fuji ru | 30 | Wald lu | 46 | Burg ro | 62 | Void |
| 15 | Wasser u | 31 | Wald ru | 47 | Burg lu | 63 | Schatten |

Fett: begehbare Orte, die den Ortswechsel auslösen.
Die Kürzel `lo ro lu ru o u l r` bedeuten links/rechts oben/unten — mehrfeldige
Objekte wie Fuji, Burgen und Wälder sind aus Teilkacheln zusammengesetzt.

Zugehörige Grafiken: `Referenzen/Zeichensatz/Land/` (64 PNG-Dateien, durchnummeriert
und benannt).

---

## Stadtkarte ✅

**Quelle:** `Referenzen/C64/DatCity2/<name>`, je 4.098 Bytes (2 + 4.096).
Dieselben Daten als PC-Dateien: `Referenzen/Maps/<NAME>.MAP` (4.096 Bytes).

| Eigenschaft | Wert |
|---|---|
| Größe | **64 × 64 Felder** |
| Speicherung | ein Byte je Feld, zeilenweise zu 64 Bytes |
| Kachelnummer | untere 6 Bit |
| Ausrichtung | nicht gedreht: `Bild-X = Spalte`, `Bild-Y = Zeile` |
| Anzahl | 39 Städte |

Probe (Akuji): ![Akuji](Bilder/stadt-akuji.png)

### Kacheln der Stadtkarte (0–63)

| Nr. | Kachel | Nr. | Kachel | Nr. | Kachel |
|---|---|---|---|---|---|
| 0 | Wasser | 12 | Shoji-Wand s | 24 | Buddha ur |
| 1 | Land | 13 | Shoji-Tür w | 25 | Schriftrolle |
| 2 | Steinfliesen | 14 | Shoji-Tür s | 26 | Waffe |
| 3 | Boden grün | 15 | Baum | 27 | Rüstung |
| 4 | Teppich 1 | 16 | Busch | 28 | Drogen |
| 5 | Teppich 2 | 17 | Lampe | 29 | Magisches Feld |
| 6 | Holzboden | 18 | Teppich 3 | 30 | Schiff |
| 7 | Kachelboden | 19 | Vase | 31 | Gold |
| 8 | Wand | 20 | Buddha klein | 32 | Opferschale |
| 9 | Mauer | 21 | Buddha ol | 33 | Feuer |
| 10 | Säule | 22 | Buddha or | 34–36 | Schilder-Rahmen `[ ] =` |
| 11 | Shoji-Wand w | 23 | Buddha ul | 37–60 | Buchstaben A–Z (ohne Q und X) |
| | | | | 61 | Tisch |
| | | | | 62 | Void |
| | | | | 63 | Leer |

Bemerkenswert: **Buchstaben sind Kacheln.** Schilder und Beschriftungen in Städten
werden direkt in die Karte gelegt. Q und X fehlen, weil sie in den Texten nicht
vorkommen.

Zugehörige Grafiken: `Referenzen/Zeichensatz/Stadt/` und `Referenzen/townfont/`
(je 64 Dateien).

---

## Stadtfiguren ✅ (teilweise)

**Quelle:** `Referenzen/C64/DatCity1/q_<name>`, 3–4,5 KB je Stadt.

Aufbau: Ortsname, Straßenname, Kopfdaten, danach je Figur ein Name und
**11 Zahlenwerte**. Beispiel aus `q_akuji`:

```
AKUJI · BAUMALLEE · <Kopfdaten> ·
WUSHI-SAN      2 2 2 3 152 5 28 72 30 198 14
KASUMAJI       2 1 2 14 175 0 54 6 143 199 28
CHANG-WEN-POH  2 2 2 2 127 1 62 72 140 198 28
```

❓ Die Bedeutung der einzelnen Werte ist noch offen (Frage B4). Die Entsprechung in
`Referenzen/Daten/towns.xml` ist bereits ausgewertet und enthält Position, Typ,
Beweglichkeit und alle Texte — der Abgleich beider Quellen sollte die Werte klären.

---

## Texte im Assembler-Quelltext ✅

In `SourceA/TEXTE.asm` stehen Zeichenketten als `DAT`-Zeilen.

**Ende einer Zeichenkette:** beim **letzten Zeichen ist Bit 7 gesetzt.**

```
DAT 'DIE PERLE VON K' 201      →  201 = 'I' + 128  →  "DIE PERLE VON KI"
DAT 'DIE FL[T' 197             →  197 = 'E' + 128  →  "DIE FLÖTE"
```

**Sonderzeichen (PETSCII):** `[` → Ö, `@` → Ä. 🟡 Die vollständige Tabelle steht
noch aus (Frage B10).

---

## Assembler-Quelltext ✅

Siehe [Originalanalyse.md](Originalanalyse.md), Abschnitt 2. Zeilen enden mit `$0D`,
Befehle sind Token-Bytes `$80`–`$C3`.

---

## Noch unentschlüsselt

| Format | Datei | Frage |
|---|---|---|
| Kopfdaten der Stadtdateien | `DatCity1/q_*` | B4 |
| Zeichensätze, Sprites, Bilder im C64-Format | `Editor1b/*` | B11 |
| Musik und Klänge | `SourceB/SOUND.asm` | B12 |
| Spielstand | `SAVEGAME` in `NIPPON.asm` | B15 |
| Rätselformat | `Editor1a/riddle.seq_d` | B8 |
| `SPIX QUE` | `SourceB` | B13 |
