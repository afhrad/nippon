# Das Speicherformat des Spielstands

Ein Spielstand ist eine JSON-Datei. Sie liegt im `localStorage` des
Browsers und läßt sich über **SPIEL SPEICHERN → ALS DATEI** auch
herausschreiben, von Hand ändern und wieder einlesen.

Dieses Dokument nennt **jedes Feld und jeden möglichen Wert**. Die
Umrechnung zwischen Datei und Spiel steht in
`Spiel/src/spielstand.ts` (`inFormat`, `ausFormat`), die Namenslisten
in `Spiel/src/standnamen.ts`.

> ⚠️ **Geprüft wird streng.** Fehlt ein Pflichtfeld, stimmt die Fassung
> nicht oder steht in einem der benannten Objekte ein unbekannter Name,
> wird der ganze Stand abgewiesen — `lesen` gibt dann `null`, und das
> Spiel sagt „DER PLATZ IST LEER." Das ist Absicht: Wer von Hand
> ändert, vertippt sich, und eine Abweisung ist besser als ein Stand,
> in dem stillschweigend etwas fehlt.

---

## 1. Der Rahmen

```json
{
  "fassung": 3,
  "zeit": "2026-12-30T12:00:00.000Z",
  "name": "AKUJI",
  "held": { … },
  "weltplatz": { "spalte": 248, "zeile": 312 },
  "stadt": null,
  "kampf": { … }
}
```

| Feld | Werte | Bedeutung |
|---|---|---|
| `fassung` | genau **3** | Formatfassung. Ältere Stände werden abgewiesen. |
| `zeit` | ISO-Zeichenkette | Wann gespeichert wurde. Nur für die Anzeige. |
| `name` | beliebiger Text, auch leer | Standname. Das Spiel trägt den Ortsnamen ein oder `"UNTERWEGS"`. |
| `held` | Objekt | Der Charakter — Abschnitt 2. |
| `weltplatz` | `{spalte, zeile}`, **halbe** Felder | Wo der Held auf der Weltkarte steht, während er in einer Stadt ist. Spalte 0–639, Zeile 0–1023. |
| `stadt` | `null` oder **0–39** | In welcher Stadt er sich befindet. `null` heißt Weltkarte. |
| `kampf` | Objekt oder fehlt | Die Wesen auf dem Schirm — Abschnitt 4. **Freiwillig:** Fehlt es, stand niemand da. |

---

## 2. Der Held

### 2.1 Wo er steht

| Feld | Werte | Original |
|---|---|---|
| `halbSpalte` | auf der Weltkarte 0–639, in der Stadt 0–127 | `PLRPOSX` |
| `halbZeile` | auf der Weltkarte 0–1023, in der Stadt 0–127 | `PLRPOSY` |
| `blick` | `"oben"` \| `"unten"` \| `"links"` \| `"rechts"` | Blickrichtung |
| `bild` | `0` oder `1` | Laufbild |

**Halbe Felder, nicht Kacheln.** Die Figur geht in halben Schritten; das
Raster ist doppelt so fein wie das der Kacheln (320 × 512 Kacheln auf
der Weltkarte, 64 × 64 in der Stadt). Wer auf Kachel 124/156 stehen
will, trägt 248/312 ein. Siehe
[Datenformate.md](Datenformate.md), „Die Spielerposition zählt in
halben Feldern".

### 2.2 Kraftwerte

| Feld | Werte | Bedeutung |
|---|---|---|
| `str` `bew` `ges` `tre` `wit` | 0–255, Anzeige bis 48 | Stärke, Beweglichkeit, Geschick, Trefferpunkte, Weisheit |
| `maxStr` `maxBew` `maxGes` `maxTre` `maxWit` | 0–255 | die persönlichen Höchstwerte; `maxTre` ist `MAXHTP` |
| `treBruch` | 0–255 | Bruchteil der Trefferpunkte, in 1/256 |

Der Statusbalken zeigt höchstens **48** (`BALKEN_HOECHSTWERT`); höhere
Werte sind möglich, laufen aber über den Rand. Der Startcharakter hat
8 / 5 / 9 / 8 / 0.

### 2.3 Erfahrung und Besitz

| Feld | Werte | Bedeutung |
|---|---|---|
| `gold` | 0 aufwärts | Geld |
| `erfahrung` | 0 aufwärts | Erfahrungspunkte |
| `stufe` | 0 aufwärts | Charakterstufe; bestimmt unter anderem den Verfolger |
| `erfahrungZaehler` | 0 aufwärts | im laufenden Kampf gesammelt, erst beim Beenden gutgeschrieben |
| `beuteZaehler` | 0 aufwärts | dasselbe für das Gold |
| `alter` | Jahre, Start **20** | Lebenszeit ist im Spiel eine Währung |

### 2.4 Zeit

| Feld | Werte |
|---|---|
| `minute` | 0–59 |
| `stunde` | 0–23 |
| `tag` | 1–30 |
| `monat` | 0–11 |
| `jahr` | 0 aufwärts, Start **682** |

Die zwölf Monate heißen nach den Tierkreiszeichen:

| 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| RATTEN | OCHSEN | TIGER | HASEN | DRACHEN | SCHLANGEN | PFERDE | ZIEGEN | AFFEN | HÄHNE | HUNDE | KEILER |

Der Startcharakter beginnt am 5. Tag im Monat des Hundes, 14:00 Uhr.

### 2.5 Ausrüstung

| Feld | Werte |
|---|---|
| `waffe` | 0–19 |
| `ruestung` | 0–9 |

**Waffen 0–19.** Die Nummern 16 bis 19 kann man nicht kaufen; ab 16
zeichnet `SETWPNSHP` überhaupt keine Waffe mehr.

| 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|
| Tanto | Kama | Shuriken | Bo-Stab | Nunchaku | Katana | Han-Kyu | Sasumata | Yari | Dai-Kyu |

| 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 |
|---|---|---|---|---|---|---|---|---|---|
| Ono | Nagamaki | No-Dachi | Jin-Katana | Jin-No-Dachi | Jin-Shuriken | Feuerball | Kanone | Biß | **Hände** |

**19 heißt „bloße Hände"** — das setzt `ICON4C` beim Ablegen und
`WPNDAM`, wenn die Waffe im Kampf zerbricht.

**Rüstungen 0–9.**

| 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|
| Bauernkluft | Mönchsrobe | Ashigaru | Samurai | Stahl-Rüstung | Robe Buddhas | Ashigaru-Maho | Meister-Samurai | **zerstört** | **abgelegt** |

8 setzt `ARMDAM`, wenn die Rüstung zerstört wird, 9 `ICON4D` beim
Ablegen; `SETARMSHP` kappt alles ab 8 und zeichnet den bloßen
Lendenschurz. Der Startcharakter trägt 8.

### 2.6 Zustände

| Feld | Werte | Original | Bedeutung |
|---|---|---|---|
| `hunger` | Stunden, Start **24**, kann negativ werden | `HUNGERCTR` | Unter null wird es schädlich. |
| `schlaf` | Stunden, Start **8** | `SLEEPCTR` | Stunden bis zur Müdigkeit. |
| `regeneration` | 0–2 | `HITPTCTR` | Stunden bis zur nächsten stillen Erholung; erholt alle drei Stunden. |
| `krankheit` | **0** gesund, sonst die Schwere | `SICKPTR` | Wird jede Stunde vom Geschick abgezogen. |
| `widerstand` | 0–`widerstandMax`, Start **40** | `RESISTCTR` | Widerstandskraft gegen Krankheit. |
| `widerstandMax` | Start **40** | `RESISTPTR` | ihre Obergrenze |
| `staerkeZaehler` | 0 aufwärts | `TEMPSTR` | Wie lange der Trank des Heilers noch wirkt. |
| `alteMaxStr` | 0–255 | `OLDSTR` | Die Höchststärke vor dem Trank; der Trank hebt sie auf 48. |

### 2.7 Flüche

| Feld | Werte |
|---|---|
| `fluch` | Bitfeld, 0–15 |
| `fluchTyp` | 18, 22, 24, 27 oder **255** |

`fluch` ist `CURSES`, vier Bits:

| Bit | Wert | Fluch | Wirkung | Heilung beim Beschwörer |
|---|---|---|---|---|
| 0 | 1 | **Verfolger** | Ein fester Gegner jagt den Spieler über die Weltkarte. | „frei sein", 200 Gold |
| 1 | 2 | **Stummheit** | Gespräche sind unmöglich — außer mit dem Beschwörer selbst. | „sprechen", 100 Gold |
| 2 | 4 | **Unlesbare Schrift** | Ein entstellter, japanischer Zeichensatz wird geladen. | „lesen", 300 Gold |
| 3 | 8 | **Siechtum** | Keine Magie-Regeneration, keine natürliche Heilung, der Heiler versagt. | „heilen", 250 Gold |

`fluchTyp` ist `CURSETYP` — **welcher Gegner** als Verfolger eingesetzt
wird. Er richtet sich nach der Stufe beim Verfluchen; **255 heißt
keiner**.

| Stufe | 0 | 1 | 2 | ab 3 |
|---|---|---|---|---|
| `fluchTyp` | 18 (Riese) | 22 (Behemoth) | 24 (Harpie) | 27 (Tatsu) |

### 2.8 Fortschritt

| Feld | Werte | Original | Bedeutung |
|---|---|---|---|
| `raetsel` | Bitfeld, 0–65535 | `RIDDLES` | Ein Bit je gelöstem Rätsel. Das eigentliche Fortschrittsgedächtnis des Spiels. |
| `berge` | Bitfeld, 0–63 | `MOUNTAINS` | Welche der sechs Zeitberge geweiht sind. Alle sechs (`63`) sind eine der beiden Bedingungen für die Schlußzeremonie. |
| `artefakte` | Bitfeld, 0–1023 | `ARTEFAKTS` | Welche der zehn Artefakte man hat — Abschnitt 3.5. |
| `wegOffen` | `true` oder fehlt | `ENDFLG` | Der Weg nach Mokuteki ist frei. Wird einmal gesetzt, nach der Meditation am rechten Ort. |

### 2.9 Gestalt, Schiff und Pferd

| Feld | Werte | Original |
|---|---|---|
| `gestalt` | **0** zu Fuß, **1** auf dem Schiff, **2** auf dem Pferd | `SHAPE` |
| `eigenesSchiff` | `true` / `false` | `OWNSHIP` — fährt man das eigene Schiff? |
| `schiffX` | 0–319 oder **−1** für „kein Schiff" | `SHIPPOS` |
| `schiffY` | 0–511 | |
| `schiffOrt` | Stadtnummer oder 0 | |
| `schiffMerker` | 0–255 | |
| `fremdschiffX` | 0–319 oder **−1** | kein Vorbild im Original |
| `fremdschiffY` | 0–511 | |
| `fremdschiffOrt` | Stadtnummer oder 0 | |
| `pferdX` | 0–255; **ab 128** heißt: es wird geflogen | `PLNEPOS` |
| `pferdY` | 0–255 | |

Schiff und Pferd stehen in **ganzen** Kacheln, nicht in halben: Das
Original führt sie als Blockkoordinaten.

Das **fremde Schiff** hat im Original kein Feld. Dort schreibt
`LEAVESHIP` die Schiffskachel einfach in die Kartendaten im RAM, und
beim nächsten Nachladen des Blocks ist sie weg. Wir merken uns die
Stelle, damit das Schiff nicht unter den Füßen verschwindet (E-035).

### 2.10 Magie

| Feld | Werte | Original |
|---|---|---|
| `sprueche` | Bitfeld, 0–1023 | `SPELLS` — welche der zehn Sprüche im Buch stehen |
| `spruch` | 0–9 oder **255** für keinen | `MOMSPELL` — der gewählte Spruch |
| `bezaubert` | `true` / `false` | `CHARMFLG` — das nächste Gespräch läuft bezaubert ab |

### 2.11 Was einen Schritt lang gilt

| Feld | Werte | Original |
|---|---|---|
| `freiKachel` | Kachelnummer 0–63, **255** für keine | `FREECHR` — durch welche Kachelart man gerade gehen darf |
| `freiSchritte` | 0–4 | `FREECTR` — wie viele Schritte die Freigabe noch hält |
| `versteckt` | `true` / `false` | `HIDEFLG` |
| `infravision` | `true` / `false` | `INFRAFLG` |

**Das Verstecken gelingt nur in der Hälfte der Fälle.** Das Original
legt in `HIDEFLG` einen Zufallswert ab und liest nur Bit 7; man erfährt
nicht, in welcher Hälfte man ist.

---

## 3. Die fünf benannten Felder

Im Spiel sind das Zahlenreihen, über ihren Platz angesprochen — so hält
es auch das Original, wo `WAREN` ein Block von 77 Bytes ist. In der
**Datei** stehen sie als benannte Objekte, damit man sie von Hand
ändern kann, ohne Plätze abzuzählen.

**Was null ist, fehlt.** Ein leeres Objekt `{}` ist gültig und heißt:
nichts davon.

### 3.1 `waren` — der Besitz, 77 Plätze

Ein Zähler je Ware, 0–255 (`SHOPDL1Y` bricht bei 255 ab). Beim Waffen-
und beim Rüstungshändler kann man von jedem Stück nur **eines** haben.

**Waffenhändler** (Plätze 0–15)

| Name | Name | Name | Name |
|---|---|---|---|
| `tanto` | `kama` | `shuriken` | `boStab` |
| `nunchaku` | `katana` | `hanKyu` | `sasumata` |
| `yari` | `daiKyu` | `ono` | `nagamaki` |
| `noDachi` | `jinKatana` | `jinNoDachi` | `jinShuriken` |

**Rüstungshändler** (16–23)

`bauernkluft`, `moenchsrobe`, `ashigaru`, `samurai`, `stahlruestung`,
`robeBuddhas`, `ashigaruMaho`, `meisterSamurai`

**Nahrung** (24–29)

`reis`, `fische`, `bambussprossen`, `sojabohnen`, `fruechte`,
`honigwaben`

Ohne Sack faßt man 20 Rationen, mit Sack 50. Gezählt werden dabei nur
die ersten **fünf** — die Honigwaben bleiben außen vor, während man sie
essen kann. Das ist im Original so.

**Waffenschule** (30–42) — eine Lehrstunde je Waffe

`schuleTanto`, `schuleKama`, `schuleShuriken`, `schuleBoStab`,
`schuleNunchaku`, `schuleKatana`, `schuleHanKyu`, `schuleSasumata`,
`schuleYari`, `schuleDaiKyu`, `schuleOno`, `schuleNagamaki`,
`schuleNoDachi`

**Laden** (43–48)

`saecke`, `schluessel`, `weihrauch`, `uhren`, `wachhunde`, `torsymbole`

Nach der Menge fragt der Laden nur bei den ersten dreien; Uhren,
Wachhunde und Tor-Symbole gehen einzeln über den Tisch.

**Badehaus** (49–52)

`badReinigung`, `badMassage`, `badNachtZuZweit`, `badZeremonie`

**Reparaturen** (53–55)

`reparaturWaffe`, `reparaturRuestung`, `reparaturGaleere`

**Beschwörer** (56–59) — die vier Fluchheilungen

`beschwoererFreiSein`, `beschwoererSprechen`, `beschwoererLesen`,
`beschwoererHeilen`

**Einzelne** (60–62)

`pferdPflegen`, `sklave`, `galeere`

**Der Heiler** (63–67)

`heilerHeilen`, `heilerKraeftigen`, `heilerGenesen`,
`heilerVerjuengen`, `heilerAlternLassen`

`heilerKraeftigen` ist zugleich `TEMPSTR` — der Trank, der die
Höchststärke auf 48 hebt.

**Die Taverne** (68–71)

`tavernZimmer`, `tavernZimmerBad`, `tavernZimmerFruehstueck`,
`tavernZimmerWeib`

**Der Sensei** (72–76) — die fünf Fertigkeiten

`senseiAusdauer`, `senseiSchwimmen`, `senseiVerstecken`,
`senseiInfravision`, `senseiZaubern`

> Doppelte Warennamen tragen den Laden als Vorsilbe: TANTO gibt es beim
> Waffenhändler und in der Waffenschule, GALEERE bei den Reparaturen
> und beim Schiffshändler, HEILEN beim Beschwörer und beim Heiler.

### 3.2 `schaeden` — Abnutzung, 32 Plätze

Werte 0–3; bei **3** ist der Gegenstand hin (`abnutzungBis`).

Die ersten 24 Namen sind dieselben wie bei `waren` — die 16 Waffen und
die 8 Rüstungen. **Danach weicht der Block ab:**

| Name | Platz | Bedeutung |
|---|---|---|
| `platz24` | 24 | trägt nichts |
| `pferd` | 25 | Zustand des Pferdes |
| `schiff` | 26 | Schaden am Schiff (`SHPDAM`) |
| `schiffZaehler` | 27 | sein Zähler (`SHPDAMCTR`) |
| `platz28` `platz29` `platz30` `platz31` | 28–31 | tragen nichts |

`schiffZaehler` ist kein Schadenswert und geht höher als 3.

### 3.3 `kenntnisse` — Waffenkenntnis, 20 Plätze

Werte **0–3**, das entspricht 25 % bis 100 % Treffsicherheit.

Die ersten 16 Namen sind die der Klingen aus `waren`. Dazu kommen vier,
die man nicht lernen kann:

`feuerball`, `kanone`, `biss`, `haende`

Drei Waffen teilen sich ihre Kenntnis mit anderen: `SETWPNSHP` schreibt
`WSKILLS+5` nach `WSKILLS+13` und `WSKILLS+12` nach `WSKILLS+14`. Wer
das Katana beherrscht, beherrscht auch das Jin-Katana.

### 3.4 `spruchWirkt` — laufende Zauber, 10 Plätze

Werte 0 aufwärts: wie lange der Spruch noch wirkt.

| Name | Nr. | Wirkung | Kosten an Weisheit |
|---|---|---|---|
| `saimuji` | 0 | Bezaubern | 10 |
| `yukuri` | 1 | Zeit anhalten | rechnet selbst ab |
| `kajiboru` | 2 | Artefakt laden | rechnet selbst ab |
| `kamban` | 3 | Schild | 10 |
| `naosu` | 4 | Heilen | 5 |
| `tsuranuku` | 5 | Durch eine Kachel gehen | rechnet selbst ab |
| `mukeru` | 6 | Gegner umstimmen | 2 |
| `mosha` | 7 | Spiegelbild | 15 |
| `kyofu` | 8 | Furcht | 5 |
| `deguchi` | 9 | Ausgang | 10 |

„Rechnet selbst ab" ist `ICON9DAT`-Wert **255**: `ICON9` prüft
`BMI ICON9A` und überspringt den Abzug, weil der Preis erst feststeht,
wenn klar ist, worauf der Spruch wirkt.

> Diese Zähler überleben im Original **kein** Speichern — sie liegen
> außerhalb des Charakterblocks, auf `$B6`. Der Stundenschlag räumt sie
> ohnehin weg (`SPELLSOFF`). Bei uns stehen sie im Stand; wer sie von
> Hand setzt, verliert sie zur nächsten vollen Stunde.

### 3.5 `artefaktladung` — Ladung der Artefakte, 8 Plätze

Werte 0–5. Bei Tagesanbruch füllt `ARTEFSET` sie auf den Grundwert auf,
der Spruch *Kajiboru* darüber hinaus bis fünf.

| Name | Nr. | Grundladung | Was es tut |
|---|---|---|---|
| `steinVonToshi` | 0 | 5 | Werkzeug unter „Benutzen" |
| `perleVonKi` | 1 | 1 | Werkzeug unter „Benutzen" |
| `floete` | 2 | 10 | Werkzeug unter „Benutzen" |
| `spiegelDerErde` | 3 | 5 | Werkzeug unter „Benutzen" |
| `dreiRaeder` | 4 | 0 | wirkt beim Finden |
| `amulettVonHi` | 5 | 0 | schützt ununterbrochen vor Feuer |
| `ringVonIgaku` | 6 | 0 | schützt ununterbrochen vor Ansteckung im Sumpf |
| `kristallkugel` | 7 | 3 | hat ein eigenes Symbol |

Nur **acht** Plätze, nicht zehn: Spruchbuch (8) und Inschrift (9)
tragen keine Ladung. Sie zählen aber im Bitfeld `artefakte` mit:

| Bit | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|---|
| Artefakt | Stein von Toshi | Perle von Ki | Flöte | Spiegel der Erde | Drei Räder | Amulett von Hi | Ring von Igaku | Kristallkugel | Spruchbuch | Inschrift |

Die Autoren haben die Wirkung in die Namen gelegt: 火 (Hi, Feuer) gegen
das Feuer, 医学 (Igaku, Medizin) gegen die Ansteckung.

---

## 4. Der Kampfteil

Das Feld `kampf` ist **freiwillig**. Fehlt es, stand niemand auf dem
Schirm. Ist es da, muß es vollständig sein — ein halb verstandener
Gegner wäre schlimmer als gar keiner.

```json
"kampf": {
  "imKampf": true,
  "gegner": [
    { "art": 18, "spalte": 130, "zeile": 160, "trefferpunkte": 7,
      "feindlich": true, "richtung": 2, "bild": 0,
      "wartet": 12, "schritte": 3 }
  ]
}
```

| Feld | Werte |
|---|---|
| `imKampf` | `true` / `false` |
| `gegner` | Liste, höchstens 3 werden übernommen (`GEGNER_PLAETZE`) |

Je Gegner:

| Feld | Werte | Bedeutung |
|---|---|---|
| `art` | 0–31 | Platz in der Gegnertabelle |
| `spalte` `zeile` | **ganze** Kacheln | Gegner stehen im ganzen Raster (`SPRORIGIN AND #254`) |
| `trefferpunkte` | 0 aufwärts | was noch übrig ist |
| `feindlich` | `true` / `false` | Bit 6 von `SMTYP`. **In der Stadt immer `false`** — dort wird nicht gekämpft, siehe [Gegnerverhalten.md](Gegnerverhalten.md) |
| `richtung` | 0–3 | Blickrichtung |
| `bild` | `0` oder `1` | Laufbild |
| `wartet` | 0 aufwärts | Rasterdurchläufe bis zum nächsten Job |
| `schritte` | 0 aufwärts | wie viele Schritte es noch geradeaus geht |

---

## 5. Ein vollständiges Beispiel

Ein Held vor den Toren von Akuji, mit Katana und Ashigaru-Rüstung,
etwas Reis und zwei Schlüsseln, unter dem Schild-Zauber:

```json
{
  "fassung": 3,
  "zeit": "2026-12-30T12:00:00.000Z",
  "name": "AKUJI",
  "held": {
    "halbSpalte": 249, "halbZeile": 312,
    "blick": "unten", "bild": 0,
    "str": 12, "bew": 7, "ges": 9, "tre": 15, "wit": 8, "treBruch": 0,
    "maxStr": 12, "maxBew": 7, "maxGes": 9, "maxTre": 15, "maxWit": 8,
    "gold": 300, "alter": 20,
    "minute": 0, "stunde": 14, "tag": 5, "monat": 10, "jahr": 682,
    "waffe": 5, "ruestung": 2,
    "kenntnisse":     { "katana": 3 },
    "waren":          { "katana": 1, "ashigaru": 1, "reis": 12,
                        "schluessel": 2 },
    "schaeden":       { "katana": 2 },
    "erfahrung": 140, "stufe": 1,
    "erfahrungZaehler": 0, "beuteZaehler": 0,
    "hunger": 24, "schlaf": 8, "regeneration": 2,
    "krankheit": 0, "widerstand": 40, "widerstandMax": 40,
    "fluch": 0, "raetsel": 3, "fluchTyp": 255,
    "schiffX": -1, "schiffY": 255, "schiffOrt": 0, "schiffMerker": 0,
    "fremdschiffX": -1, "fremdschiffY": 0, "fremdschiffOrt": 0,
    "pferdX": 0, "pferdY": 0,
    "artefakte": 0,
    "artefaktladung": { "steinVonToshi": 5, "perleVonKi": 1,
                        "floete": 10, "spiegelDerErde": 5,
                        "kristallkugel": 3 },
    "sprueche": 8, "spruch": 3,
    "spruchWirkt":    { "kamban": 40 },
    "bezaubert": false,
    "freiKachel": 255, "freiSchritte": 0,
    "versteckt": false, "infravision": false,
    "berge": 0, "gestalt": 0, "eigenesSchiff": false,
    "staerkeZaehler": 0, "alteMaxStr": 0
  },
  "weltplatz": { "spalte": 249, "zeile": 312 },
  "stadt": null
}
```

---

## 6. Was nicht im Stand steht

Gespeichert wird **nur, was sich nicht wiederherstellen läßt**.
Stadtkarten, Stadtleute, Händler und Rätseltexte werden beim Laden neu
aus den Spieldaten erzeugt; sie tragen keinen Zustand. Das hält den
Stand klein und macht ihn verträglich mit späteren Fassungen der Daten.

Ebenfalls nicht im Stand: wo auf der Weltkarte Gegner stehen (sie
erscheinen neu), die Tageszeitfarben und alles, was aus der Zeit folgt.

---

*Stand: Sitzung 24, Formatfassung 3. Bei Widersprüchen gilt
`Spiel/src/standnamen.ts` und `Spiel/src/spielstand.ts`.*
