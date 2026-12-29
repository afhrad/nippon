# Handel, Wirtschaft und Dienstleistungen

Rekonstruiert aus `SourceA/ICONS.asm` und `PROCS.asm`. Die Preise standen
zuerst aus `Referenzen/Daten/haendler.xml` hier; seit Sitzung 20 kommen sie
**aus den Disketten selbst** (siehe Abschnitt 3a), und beide Quellen stimmen
bei allen 77 Waren überein.
Ergänzt [Kampfsystem.md](Kampfsystem.md) und [Magiesystem.md](Magiesystem.md).

Stand: Sitzung 4, 2026-11-16 — Datenherkunft, Blockaufbau und die
Händlersortimente nachgetragen in Sitzung 20, 2026-12-24

---

## 1. Grundlagen ✅

- **Gold** ist ein 16-Bit-Wert, Höchstbetrag **65.535**. Darüber wird gekappt.
- Der Besitz steht in `WAREN`, einem Feld mit einem Zähler je Ware.
- Es gibt **16 Händlertypen**. Jeder Händler lädt beim Betreten einen eigenen
  256-Byte-Block von der Stadtdiskette, der **seine Preise enthält**.

**Preise sind also Daten, keine Formel.** Es gibt kein Feilschen und keine
Angebot-und-Nachfrage-Rechnung: Jeder Händler hat feste Preise, die bei ihm
hinterlegt sind. Das vereinfacht die Umsetzung erheblich.

### Gegenprüfung der Webseitendaten ✅

Die Warenzahlen aus `haendler.xml` stimmen **exakt** mit der Tabelle `EQUIPLIST`
im Spiel-Binary überein — 16 Waffen, 8 Rüstungen, 6 Nahrungsmittel, 13
Waffenschulen, 6 Ladenwaren und so fort. Das ist die erste belastbare Bestätigung,
dass die aufbereiteten Daten der Webseite verlässlich sind (vgl. Frage C1).

---

## 2. Die 16 Händlertypen ✅

Die Spalte „Index" gibt die Position in `WAREN`.

| Nr. | Händler | Index | Waren | In Städten |
|---|---|---|---|---|
| 0 | Waffenhändler | 0–15 | 16 | 23 |
| 1 | Rüstungen | 16–23 | 8 | 11 |
| 2 | Nahrung | 24–29 | 6 | 16 |
| 3 | Waffenschule | 30–42 | 13 | 10 |
| 4 | Laden | 43–48 | 6 | 22 |
| 5 | Badehaus | 49–52 | 4 | 16 |
| 6 | Reparaturen | 53–55 | 3 | 6 |
| 7 | *(Getränke)* | — | — | leitet auf Sklavenhändler |
| 8 | Beschwörer | 56–59 | 4 | 8 |
| 9 | Pferdehändler | 60 | 1 | 6 |
| 10 | Sklavenhändler | 61 | 1 | 7 |
| 11 | Schiffe | 62 | 1 | 5 |
| 12 | Der Heiler | 63–67 | 5 | 14 |
| 13 | Die Taverne | 68–71 | 4 | 9 |
| 14 | Rätsel | — | — | — |
| 15 | Der Sensei | 72–76 | 5 | 5 |

---

## 3. Preise ✅

### Waffen und Rüstungen

| Waffe | Preis | | Rüstung | Preis |
|---|---|---|---|---|
| Tanto | 200 | | Bauernkluft | 100 |
| Kama | 350 | | Mönchsrobe | 550 |
| Shuriken | 400 | | Ashigaru | 1.000 |
| Bo-Stab | 650 | | Samurai | 2.000 |
| Nunchaku | 700 | | Stahl-Rüstung | 3.700 |
| Katana | 2.000 | | Robe Buddhas | 4.500 |
| Han-Kyu | 3.200 | | Ashigaru-Maho | 6.000 |
| Sasumata | 3.400 | | Meister-Samurai | 8.000 |
| Yari | 3.450 | | | |
| Dai-Kyu | 4.000 | | | |
| Ono | 4.500 | | | |
| Nagamaki | 5.000 | | | |
| No-Dachi | 5.500 | | | |
| Jin-Katana | 6.000 | | | |
| Jin-No-Dachi | 7.000 | | | |
| Jin-Shuriken | 8.000 | | | |

Die drei „Jin"-Waffen sind die im Kampfsystem als `+Katana`, `+No-Dachi` und
`+Shuriken` geführten Spitzenwaffen.

### Übrige Waren und Dienste

| Händler | Angebot |
|---|---|
| **Nahrung** | Reis 1 · Fische 5 · Bambussprossen 10 · Soja-Bohnen 20 · Früchte 30 · Honigwaben 100 |
| **Waffenschule** | Tanto 100 · Kama 100 · Shuriken 150 · Bo-Stab 200 · Nunchaku 200 · Katana 300 · Han-Kyu 500 · Sasumata 1.000 · Yari 2.000 · Dai-Kyu 2.500 · Ono 4.000 · Nagamaki 4.500 · No-Dachi 7.000 |
| **Laden** | Säcke 10 · Schlüssel 10 · Weihrauch 10 · Uhren 100 · Wachhunde 700 · Tor-Symbole 300 |
| **Badehaus** | Reinigung 10 · Massage 20 · Nacht zu zweit 100 · Zeremonie 120 |
| **Reparaturen** | Waffe 100 · Rüstung 200 · Galeere 300 |
| **Beschwörer** | frei sein 200 · sprechen 100 · lesen 300 · heilen 250 |
| **Pferdehändler** | Pferd pflegen 250 |
| **Sklavenhändler** | Sklave 100 |
| **Schiffe** | Galeere 1.500 |
| **Der Heiler** | heilen 200 · kräftigen 300 · genesen 350 · verjüngen 100 · altern lassen 100 |
| **Die Taverne** | Zimmer 50 · Zimmer+Bad 60 · Zimmer+Frühstück 60 · Zimmer+Weib 200 |
| **Der Sensei** | Ausdauer 1.000 · Schwimmen 2.000 · Verstecken 2.500 · Infravision 4.000 · Zaubern 5.000 |

---

## 3a. Woher die Preise wirklich kommen ✅

*Sitzung 20.* `SHOPLOAD` in `ICONS.asm` lädt beim Betreten eines Ladens drei
Blöcke ab **600 + Ladentyp × 3** von der Stadtdiskette nach `SHOPRAM`
($C000). Damit liegen alle 16 Läden in den Blöcken 600 bis 647, hinter den
20 Städten der Diskette (je 30 Blöcke, also 0 bis 599).

Die 768 Byte eines Ladens sind so aufgeteilt:

| Versatz | Inhalt |
|---|---|
| $000–$23F | das Händlerbild |
| $240–$24F | die Überschrift, etwa „WAFFEN" (endet am Byte mit Bit 7) |
| $250–$26F | **`SHOPPRICE`** — 16 Preise zu je zwei Byte, niederwertiges zuerst |
| $280–… | drei Texte: Kauf, Abschied, „ohne Gold" |

Gegengeprüft an Ladentyp 0: die 16 Werte sind 200, 350, 400, 650, 700, 2000,
3200, 3400, 3450, 4000, 4500, 5000, 5500, 6000, 7000, 8000 — Zahl für Zahl
die Tabelle aus Abschnitt 3.

**Die Warennamen stehen dort nicht.** Sie kommen aus `EQUIPTEXT` ($7610), und
das ist auf keiner Spieldiskette im Klartext zu finden; eine Suche über alle
256 Schlüssel und beide Kodierungen auf allen vier Disketten blieb ohne
Treffer. Sie stammen darum aus `Referenzen/C64/Editor1a/trade.seq_d`, der
Arbeitsdatei der Autoren — einer Datei mit 833 Feldern: 16 Läden zu je vier
Texten, dann 16 × 16 Waren zu je Name, Preis und einer Null.

Daß beide zusammengehören, prüft `export.py` bei jedem Lauf: **jeder der 77
Preise** aus `trade.seq_d` muß dem Wort im Diskettenblock gleichen, und jede
der 16 Überschriften dem Namen in der Datei. Siehe
[E-016](Entscheidungen.md).

---

## 3b. Kein Händler führt die ganze Liste ✅

Das war bis Sitzung 20 übersehen. `SHOPDEAL` liest **zwei** Werte aus den
Personendaten:

```
FIXPSHOP  oberes Nibble →  wie viele Waren dieser Händler führt
FIXPAANZ3 oberes Nibble →  ab welcher Stelle seiner Typliste
```

Ein Waffenhändler verkauft also nicht alle sechzehn Klingen, sondern einen
**Ausschnitt**. In Akuji etwa:

| Händler | ab | Stück | also |
|---|---|---|---|
| SLAI-ER-SAN | 0 | 5 | Tanto bis Nunchaku |
| HIKKI-HAKKI | 0 | 10 | bis Dai-Kyu |
| BUKI-SAN | 4 | 4 | Nunchaku bis Han-Kyu |
| ANIWOJI | 7 | 6 | Sasumata bis Nagamaki |

Über alle 187 Händler reicht der Versatz von 0 bis 14 und die Warenzahl von 1
bis 15. Damit ist der Fortschritt im Spiel auch eine Frage der Reise: Die
guten Waffen gibt es nicht überall, und wer die teuren sucht, muß die Händler
finden, die sie führen.

### Von Waffen und Rüstungen nur je ein Stück ✅

`SHOP0` (Ladentyp 0 und 1) prüft vor dem Kauf, ob `WAREN` an dieser Stelle
schon besetzt ist, und weist sonst ab. Außerdem zählt es die Summe aller
Waffen und vergleicht sie mit `SLAVE` — das ist die Tragfähigkeit aus
Abschnitt 5. Bei allen übrigen Läden fragt `NINPUT` nach einer Menge.

---

## 3c. Das Händlerbild ✅

*Sitzung 20.* Beim Betreten eines Ladens verschwindet die Karte, und das
obere Bildfenster zeigt den Händler. Das ist **keine gezeichnete Grafik**,
sondern Zeichengrafik mit einem Kniff.

`SHOPPICON` (ICONS.asm) tut dreierlei:

1. Es kopiert die 64 Farbbytes bei $200 des Händlerblocks nach
   `ZS2FARBDT+192` — die Farbtabelle des Statuszeichensatzes, **eine Farbe
   je Zeichen**.
2. Es kopiert die 512 Byte am Blockanfang nach `ZSRAM2+$0600`, also auf die
   **Zeichen 192 bis 255** des Statuszeichensatzes. Das sind 64 Zeichen zu
   je 8 × 8 Punkten.
3. Es setzt die Überschrift in Zeile 13 und färbt mit `SHOPPIC2` den ganzen
   Bildschirm neu ein: jede Position bekommt die Farbe ihres Zeichens.

**Wo die Zeichen stehen, steht schon fest.** Die Bildschirmvorlage `VRAM3`
($A400) trägt in den Zeilen 0 bis 12 ein Ladeninneres: ein Dach aus den
Zeichen 128–139, Säulen links und rechts, ein Bogen mit Troddeln. Und
mittendrin, in **Zeile 4 bis 11, Spalte 16 bis 23**, ein 8 × 8 großes Feld
mit genau den Zeichen 192 bis 255 — zeilenweise aufsteigend.

Das Händlerbild ist also 64 × 64 Punkte groß, und der Laden wechselt es,
indem er nur den Zeichensatz tauscht. Die Kulisse bleibt für alle sechzehn
Läden dieselbe.

| Zeichen | was |
|---|---|
| 128–139 | Dachziegel, Farbe 5 (grün) |
| 140–164, 170–187 | Säulen und Bogen, Farbe 15 (hellgrau) |
| 165–169, 188 | Troddeln am Bogen, Farbe 14 (hellblau) |
| 192–255 | das Händlerbild, Farbe je Zeichen aus dem Block |

Die Farben der **Kulisse** stehen in keiner überlieferten Quelle: `$0700`
liegt unterhalb der Ladeadresse des Hauptprogramms, und kein auffindbarer
Code füllt die unteren 192 Einträge. Sie sind darum aus den
Autoren-Screenshots abgelesen — mit einem Verfahren, das sich selbst
beweist, siehe [E-017](Entscheidungen.md).

Alle sechzehn Bilder lassen sich so aus den Disketten holen, auch die der
beiden Nicht-Läden: Typ 7 zeigt eine Symbolreihe, Typ 14 den **Buddha** —
dieselbe Gestalt, unter deren Namen 16 der 18 Rätselsteller auftreten.

### Die Überschriftzeile ✅

Unter dem Bild, in **Zeile 13** der Vorlage, steht der Name des Ladens.
`SHOPPIC1` füllt die Zeile zuerst über die ganze Breite mit dem Zeichen 32,
einem vollen Block; dann schreibt `SHOPPICON` die sechzehn Zeichen aus
$240 des Händlerblocks ab **Spalte 12** darüber.

Daß dabei dunkle Schrift auf hellem Grund erscheint, liegt am Zeichensatz:
Die Buchstaben 0 bis 31 sind in ZSRAM2 **invertiert** gezeichnet, also
voller Block mit ausgespartem Buchstaben. Das Spiel braucht so keine zweite
Farbe je Position.

Die Farbe des Balkens ist dieselbe wie die der Schriftrolle (9, Holzbraun),
belegt an `Referenzen/Bilder/nipendurance1.PNG` — siehe
[D11](Offene-Fragen.md).

### Was in der Kopfzeile des Menüs steht ✅

Nicht der Name des Ladens — der steht ja schon über der Rolle. `DEALHEAD`
setzt stattdessen den **Goldstand** als Kopfzeile: es wandelt `GOLD` (zwei
Byte) in fünf Ziffern und schreibt sie über die ersten fünf Zeichen von

```
GOLDTXT  DAT '      GOLDST]CK' 197      ; sechs Leerzeichen, dann der Text
```

Heraus kommt „  656 GOLDSTÜCKE", wie im Screenshot beim Sensei zu sehen.
Der Spieler hat den Betrag also beim Aussuchen immer vor Augen, und nach
jedem Kauf steht die neue Zahl da.

---

## 4. Die eigentliche Währung ist Lebenszeit ✅

Das ist der wichtigste Befund dieser Sitzung.

Jede Schulung — bei der Waffenschule **und** beim Sensei — ruft `LEHRZEIT` auf:

```
JAHR = JAHR + 2
Monat, Tag und Stunde werden zufällig neu gesetzt
Die Jahresroutine läuft zweimal  →  AGE = AGE + 2
```

**Jede einzelne Schulung kostet zwei Lebensjahre.** Bei einem Tod mit 80 Jahren
([Magiesystem.md](Magiesystem.md)) ergibt das eine harte Obergrenze: Über das
ganze Spiel sind nur **rund 30 Schulungen** möglich.

Damit ist Gold nicht der eigentliche Engpass. Man kann sich Waffen kaufen,
aber nicht die Zeit, sie alle zu beherrschen. Der Spieler muss sich früh
entscheiden, worin er gut werden will — und jede Entscheidung ist endgültig.

Diese Kopplung von Lernen, Altern und Sterben halte ich für den elegantesten
Mechanismus des ganzen Spiels. Sie sollte unverändert übernommen werden.

---

## 4a. Wer nach einer Menge fragt ✅

**Sitzung 20, aus `Referenzen/Bilder/nipnumbers.PNG` und dem Quelltext.**

Das Foto zeigt den Nahrungshändler mit zwei Zeilen in der Schriftrolle:

```
PLATZ FÜR 16 RATIONEN
WIEVIEL : 00006
```

Der Blick in `SHOPEXE` zeigt, daß das die Ausnahme ist: Vor dem Sprung in
den jeweiligen Laden setzt es `KAUFANZ` auf **1**. Nur zwei der sechzehn
Läden rufen danach überhaupt `NINPUT` auf.

| Laden | Menge? | Höchstwert | Zeile vor den Ziffern |
|---|---|---|---|
| 2 Nahrung (`SHOP2`) | ja | freier Platz | `WIEVIEL :` (`HUNGERTXT` 2) |
| 4 Laden (`SHOP4`) | nur die ersten drei Waren | 99 | `STÜCK` (`HUNGERTXT` 5) |
| alle übrigen | nein, genau ein Stück | — | — |

Im Laden entscheidet `SHOP4DAT DAT 1,1,1,0,0,0,1`: Säcke, Schlüssel und
Weihrauch kauft man in Mengen, Uhren, Wachhunde und Tor-Symbole einzeln.

### Der Platz für Nahrung ✅

Beim Nahrungshändler ist die Grenze nicht das Gold, sondern der Platz. So
rechnet `SHOP2`:

```
Platz = (Sack vorhanden ? 50 : 20) − Summe(WAREN[24..28])
```

Damit ist ein weiteres Stück der Tragfähigkeit belegt (siehe Abschnitt 5
für Waffen und Rüstungen): Ein **Sack** für 10 Gold hebt den Vorrat von 20
auf 50 Rationen.

⚠️ `SHOP2B` zählt dabei nur **fünf** der sechs Nahrungsarten — die
Schleife läuft von `FOOD+4` abwärts, die **Honigwaben** auf Platz 29
bleiben außen vor. `ICON12` bietet beim Essen alle sechs an
(`ICON12DAT DAT 1,2,4,6,8,12`). Wer also Honigwaben hortet, umgeht die
Platzgrenze. Das ist im ausgelieferten Programm so und bleibt so.

---

## 5. Tragfähigkeit: wofür Sklaven da sind ✅

Beim Kauf von Waffen und Rüstungen prüft `SHOP0`:

```
Höchstzahl mitführbarer Waffen   = 1 + Anzahl Sklaven
Höchstzahl mitführbarer Rüstungen = 1 + Anzahl Sklaven
```

**Sitzung 21, Wortlaut nachgetragen.** `SHOP0B` zählt die Summe und
vergleicht sie dreistufig:

```
TAX / BEQ SHOP0C        ; gar nichts getragen       -> erlaubt
CPX SLAVE / BCC SHOP0C  ; weniger als Sklaven       -> erlaubt
BNE SHOP0PR0            ; mehr als Sklaven          -> abgelehnt
                        ; Gleichstand faellt durch  -> erlaubt
```

Der Gleichstand fällt also durch und ist erlaubt — daher das „1 +" oben.
Waffen und Rüstungen zählen **getrennt**: `SHOP0` summiert `WAREN[0..15]`,
`SHOP1` dieselbe Routine über `WAREN[16..23]`.

Abgelehnt wird mit `SHOP0TXT`, und dessen zwei Stücke sagen genau, woran es
liegt:

| | |
|---|---|
| Stück 0 | „SOVIEL KÖNNT IHR / **ALLEIN** NICHT TRAGEN" |
| Stück 1 | „IHR TRAGT BEREITS / EIN SOLCHES TEIL." |

Das „allein" ist kein Füllwort, sondern der Hinweis auf den Sklavenhändler.

**Damit ist Frage A14 beantwortet.** Der Hinweis im Handbuch, man solle sich
umsehen, „wer Ihrer Spielfigur beim Tragen helfen kann", meint den
**Sklavenhändler**. Jeder Sklave erlaubt eine zusätzliche Waffe und eine
zusätzliche Rüstung.

Frisch gekaufte Ausrüstung hat `DAMAGECTR = 0`, ist also unbeschädigt.
Bereits besessene Waren werden abgelehnt — jede Ware nur einmal.

### Der Preis dafür: Lohn ✅

Monatlich läuft `LOHN`:

```
Kosten = Anzahl Sklaven × 20 Gold
```

**Kann man nicht zahlen, geht ein Sklave — und nimmt die gerade getragene Waffe
und Rüstung mit.** Der Spieler steht dann mit bloßen Händen und ohne Rüstung da.

Das ist eine bemerkenswert harte Regel: Wer sich Träger leistet, geht ein
laufendes Risiko ein. Ein Meister-Samurai für 8.000 Gold kann durch eine
versäumte Lohnzahlung von 20 Gold verloren gehen.

---

## 6. Besondere Dienstleistungen ✅

### Der Heiler

| Dienst | Preis | Wirkung |
|---|---|---|
| heilen | 200 | STR, GES und TRE zurück auf das jeweilige Maximum. **Scheitert bei Fluch** (`CURSES` Bit 3). |
| kräftigen | 300 | Setzt STR **und MAXSTR auf 48**, befristet auf 12 Einheiten. Der alte Höchstwert wird in `OLDSTR` gesichert. |
| genesen | 350 | Hebt Krankheit auf (`SICKPTR = 0`) und heilt anschließend wie „heilen". |
| verjüngen | 100 | `AGE − 10`, aber nie unter **20 Jahre**. |
| altern lassen | 100 | `AGE + 10`, solange das Alter **unter 71** liegt. |

**„Verjüngen" ist mit 100 Gold der mächtigste Dienst des Spiels:** Er erkauft zehn
Lebensjahre, also fünf weitere Schulungen, zum Preis einer Portion Honigwaben. Das
wirkt wie eine Unwucht — 🟡 zu prüfen, ob ihn eine Bedingung begrenzt, die ich
übersehen habe (Frage A27).

❓ Warum man für „altern lassen" bezahlen würde, ist offen (Frage A28). Vermutlich
verlangt eine Aufgabe oder eine Figur ein bestimmtes Alter.

⚠️ **Sitzung 21: Das Altern kann tödlich sein.** `SHOP12R4` prüft `CMP #71 /
BCS`, also das Alter **vor** der Erhöhung. Wer mit 70 Jahren bezahlt, steht
danach bei 80 — und `PLRAGE` beendet das Spiel bei genau 80. Das Angebot
führt an dieser einen Stelle in den Tod, und zwar für 100 Gold. Ein zweiter
Grund, nach A28 zu fragen.

Alle fünf Angebote führt kein Händler zugleich: Der Heiler in Akuji etwa
bietet nur „heilen" und „kräftigen" an. Was jeder einzelne führt, steht in
`FIXPAANZ` (Abschnitt 3b).

### Die Waffenschule ✅

*Sitzung 21.* Dreizehn Waffen stehen auf der Liste — die drei magischen
lehrt niemand, sie erben ihre Kenntnis von den gewöhnlichen
([Bedienung.md](Bedienung.md)). Jede Lehrstunde hebt `WSKILLS` um eins, und
wenn es die getragene Waffe ist, schreibt `PRSKILL` die Prozentzahl unter
der Figur neu.

Bei Kenntnis 3 ist Schluß, und `SHOP3` prüft das **vor** dem Kassieren:

> VERZEIHT, HERR, / ABER IHR BE- / HERRSCHT BEREITS / EUER ⟨Waffe⟩

Eine der wenigen Stellen, an denen ein Händler das Geld zurückweist, das
man ihm anbietet.

### Was eine Lehrstunde wirklich kostet ✅

Nicht das Gold. `LEHRZEIT` addiert **zwei Jahre** auf `JAHR` und würfelt
Monat, Tag und Stunde neu. Wer aus der Lehre tritt, weiß nicht, wann er ist.

Die Masken dabei sind `AND #7` für den Monat und `AND #15` für Tag und
Stunde — beide zu klein für ihren Wertebereich. Aus einer Lehre tritt man
deshalb **nie im Winter** (nur Monat 1 bis 8 von 12) und **nie in der
zweiten Monatshälfte**. Ob das Absicht war, läßt sich nicht sagen; wir
übernehmen es, weil es das Verhalten des Originals ist.

Bei vier Schulungen bis zur Meisterschaft und fünf Fertigkeiten beim Sensei
summiert sich das auf achtzehn Jahre — bei einem Höchstalter von achtzig und
einem Start mit zwanzig. Die Lehrzeit ist die eigentliche Währung des
Spiels, nicht das Gold.

### Die Reparatur ✅

Drei Angebote, und alle setzen nur `DAMAGECTR` auf null: Waffe, Rüstung
oder Schiff. Repariert wird immer das **getragene** Stück, nicht ein
gewähltes. Ohne Schiff weist der Händler ab: „IHR HABT KEIN SCHIFF".

#### Der Schiffsschaden ist echt, und das Schiff kann sinken ✅

> **Berichtigung.** Bis Sitzung 22 stand hier, der Zähler werde nie
> gelesen und die Reparatur sei wirkungslos. Das war falsch. Ich hatte
> nach `LDA SHPDAMCTR` gesucht und `SHIPCHK` übersehen, obwohl es genau
> damit anfängt. Die Lehre: Ein Negativbefund — „es gibt keine Stelle" —
> ist nur so gut wie die Suche, und eine Suche über **beide** Namen
> (`SHPDAM` **und** `SHPDAMCTR`) hätte es sofort gezeigt.

`PLPCMPB` zählt bei jedem Stoß gegen Land `SHPDAMCTR` herunter, höchstens
einmal je Schritt. Ausgewertet wird er in `SHIPCHK`, das `PLAYER` bei
jedem Durchlauf ruft:

```
SHIPCHK  LDA SHPDAMCTR
         BPL SHIPCHKX        ; noch nicht negativ: nichts
         LDA #10
         STA SHPDAMCTR       ; Zähler zurück auf zehn
         INC SHPDAM          ; eine Stufe schlechter
         LDA SHPDAM
         AND #127
         CMP #3
         BCC SHIPCHKA        ; unter drei: nur melden
SHIPCHKB LDA #WASSER+64      ; ab drei: es sinkt
         JSR LSHIPIN
         LDA #255
         STA SHIPPOS         ; und ist fort
         LDA #0
         STA SHPDAM
         LDA #3
SHIPCHKA CLC
         ADC #12             ; NTEXTTXT 12 bis 15
         ...
         LDX SHPDAMTXT       ; "DAS SCHIFF IST"
```

Elf Stöße kosten eine Stufe, drei Stufen das Schiff — **33 Stöße**, wenn
man es darauf anlegt. Der Spieler hört es jedes Mal:

| Stufe | Meldung |
|---|---|
| 0 | DAS SCHIFF IST INTAKT |
| 1 | DAS SCHIFF IST ABGENUTZT |
| 2 | DAS SCHIFF IST BESCHÄDIGT |
| 3 | DAS SCHIFF IST ZERSTÖRT — es sinkt |

Es sind dieselben vier Wörter wie für Waffe und Rüstung (`NTEXTTXT` 12
bis 15); das Schiff teilt sich mit ihnen die Zustandsskala, nur hat es
drei Stufen statt sieben.

**Der Untergang ist der härteste Zufall des Spiels.** `LSHIPIN` schreibt
`WASSER+64` unter die Figur — Wasser **mit** Sperrbit. Man steht zu Fuß
im tiefen Meer und schwimmt (`PLKOL0`, [Zustaende.md](Zustaende.md)
Abschnitt 5a): alle zehn Spielminuten −2 STR, −2 GES, −1 TRE, bis Land
kommt oder „IHR SEID VOR ENTKRÄFTUNG VERSTORBEN". Weit draußen ist das
ein Todesurteil mit Aufschub.

Daher auch die sonst rätselhafte Prüfung `CMP #WASSER+64 / BEQ LSHIPXX`
in `LEAVESHIP`: Beim Schiffbruch soll nicht „IHR VERLASST DAS SCHIFF"
erscheinen, sondern „DAS SCHIFF IST ZERSTÖRT". Der Zweig ist kein toter
Code, er gehört hierher.

Und damit wirkt die **Reparatur für 300 Gold** vollständig: `SHOP6EX`
setzt `SHPDAM` auf null und `SHPDAMCTR` auf zehn, das Schiff ist wieder
wie neu. Der Kauf (`SHOP11`) tut dasselbe.

### Der Beschwörer ✅

Er löst die vier Flüche, die das Rätsel verhängt — und zwar mit **denselben
vier Routinen**: `SHOP8DAT` und `SHOP14DAT` zeigen auf dieselben Adressen.
Der Unterschied ist eine Zeile: Der Beschwörer löscht das Bit in `CURSES`
vorher, das Rätsel setzt es.

| Angebot | Bit | Was der Fluch nimmt |
|---|---|---|
| FREI SEIN | 0 | `CURSETYP` setzt einen festen Verfolger auf die Karte (`MAPLOADA` liest ihn als `FIXENEMY`) |
| SPRECHEN | 1 | Niemand antwortet mehr außer dem Magiehändler (`ICON3`) |
| LESEN | 2 | Ein unleserlicher Zeichensatz wird geladen (`CURSELOAD`) |
| HEILEN | 3 | Keine Regeneration (`HITREST`), keine Weisheit bei Nacht (`SUNSET`), und der Heiler wirkt nicht |

Der vierte ist der härteste: Wer ihn trägt, kann sich nicht beim Heiler
freikaufen, sondern muß erst hierher. Das Spiel sagt es ihm auch — der
Heiler antwortet dann „IHR SEID VERFLUCHT".

### Der Pferdehändler ✅

Ein Angebot, eine Zeile: `STEEDSTAT = 0`. Das Reittier ist wieder gesund.

### Die Taverne ✅

Vier Zimmer, und **jedes** schließt mit einer Nacht: `SHOP13` setzt die
Position auf den Tavernenplatz, ruft dieselbe Routine wie das
Schlafen-Symbol und füllt die Trefferpunkte ganz auf. Das ist der Zweck des
Hauses; die Zusätze sind Beiwerk.

| Zimmer | Preis | Zusätzlich |
|---|---|---|
| ZIMMER | 50 | — |
| ZIMMER+BAD | 60 | Widerstandskraft +10 |
| ZIMMER+FRÜHST. | 60 | `HUNGERCTR = 24`, mit der schönsten Meldung des Spiels: „MAMPF ... (GULP) !" |
| ZIMMER+WEIB | 200 | **250 Erfahrungspunkte** — und in der Hälfte der Fälle Krankheit und der Verlust der ganzen Widerstandskraft |

Die 250 sind die höchste Einzelgabe an Erfahrung im Spiel, mehr als die
Zeremonie im Badehaus mit 70. Der Preis dafür steht in `SHOP13R3`: `LDA
RANDOM / BPL` — Bit 7 entscheidet, und bei gesetztem Bit werden `SICKPTR`
auf 1 und `RESISTCTR` auf 0 gesetzt. Man zahlt mit einer Krankheit, die
fortan an Gesundheit und Trefferpunkten zehrt, bis man sie beim Heiler
auskuriert.

**Wo man aufwacht, steht im Stadtkopf.** `SHOP13` rechnet

```
LDA CTAVPOS   / SEC / SBC ATTACKSPA / STA MAPCX128
LDA CTAVPOS+1 / SEC / SBC ATTACKZEI / STA MAPCY128
```

`ATTACKSPA` = 18 und `ATTACKZEI` = 6 sind der feste Abstand zwischen der
linken oberen Ecke des Ausschnitts und der Figur, die immer in der Mitte
steht — der Abzug setzt sie also genau auf `CTAVPOS`. Dieselbe Rechnung
rückwärts steht in `PLRHITB` (`LDA MAPCX128 / CLC / ADC ATTACKSPA / LSR`),
was zugleich die Einheit bestätigt: **halbe Kacheln**, siehe
[Datenformate.md](Datenformate.md#die-vier-besonderen-stellen-einer-stadt-zählen-verschieden-).

In den Spieldaten liegt das Feld als `tavernenplatz`; **neun der vierzig
Städte** haben eine Taverne (Tokoro Chian, Kokuso-Do, Namazaki, Ubamachi,
Yamabito, Kami-No-Mura, Atsamui, Atatakami, Kokoro-Hi), bei den übrigen
steht 255.

Seit Sitzung 32 wird auch im Spiel versetzt: `tavernenbett` in
`dienste.ts` rechnet die halben Kacheln um, und `taverne()` setzt den
Helden dorthin, **bevor** es schläft — in dieser Reihenfolge, wie
`SHOP13`.

### Das Badehaus

Stellt die Krankheitsresistenz `RESISTCTR` wieder her, gedeckelt durch `RESISTPTR`:

| Dienst | Resistenz | Erfahrung |
|---|---|---|
| Reinigung | +10 | — |
| Massage | +20 | — |
| Nacht zu zweit | +20 | **+50** |
| Zeremonie | +100 | **+70** |

Die beiden teureren Dienste geben zusätzlich Erfahrungspunkte — eine der wenigen
Möglichkeiten, ohne Kampf aufzusteigen.

### Der Sensei

Verkauft die fünf Fähigkeiten, die jeweils ein **Befehlssymbol freischalten**:

| Fähigkeit | Preis | Schaltet frei |
|---|---|---|
| Ausdauer | 1.000 | verlängert die Schlafwirkung |
| Schwimmen | 2.000 | Symbol 10 |
| Verstecken | 2.500 | Symbol 19 |
| Infravision | 4.000 | Symbol 13 |
| Zaubern | 5.000 | Symbol 9 — und füllt `WIT` sofort auf |

**Sitzung 21, Frage A33 beantwortet.** Das Auffüllen steht in `SHOP15`:
Nach dem Kauf vergleicht es den belegten Warenplatz mit `MSENSEI`, dem
letzten der 77, und setzt dann `MOMWIT` auf `MAXWIT`. Es setzt also **nicht
`MAXWIT` selbst** — die Obergrenze der Weisheit kommt von anderswoher und
steht beim Startcharakter auf null. Erst wer sie erhöht hat, sieht hier
einen Unterschied.

Damit schließt sich der Kreis zu den sieben im Handbuch nicht beschriebenen
Symbolen: **Vier davon muss man beim Sensei kaufen.** Deshalb standen sie nicht im
Handbuch — der Spieler sollte sie selbst entdecken.

Jede dieser Fähigkeiten kostet zusätzlich **zwei Lebensjahre**.

---

### Der Schiffshändler ✅ ⚠️

**Sitzung 21, beim Durchspielen aufgefallen.** `SHOP11` tut weit mehr, als
den Warenplatz zu füllen — und hebt ihn sogar wieder auf:

```
LDA #0 / STA SHIP              ; den Warenplatz 62 wieder auf null
STA SHPDAM                     ; Schaden 0
LDA #10 / STA SHPDAMCTR        ; Schadenszähler 10
LDX CSHIPPOS / LDY CSHIPPOS+1  ; der Hafenplatz dieser Stadt
STX SHIPPOS / STY SHIPPOS+1
LDA CITYNR / STA SHIPPOS+2     ; in welcher Stadt es liegt
LDA #255  / STA SHIPPOS+3
JSR CTRTORAM
LDA #CSHIPCHR / STA (ZPA),Y    ; die Schiffskachel auf die Stadtkarte
```

**Ein Schiff ist kein Vorrat im Gepäck, sondern ein Ding, das an einer
Stelle der Welt liegt.** Darum wird der Warenplatz, den `SHOPDEAL1` eben
hochgezählt hat, sofort wieder genullt, und an seine Stelle tritt
`SHIPPOS`: Spalte, Zeile, Stadt, Merker. Der Startcharakter beginnt mit
`255/255/0/0`, und **Bit 7 der Spalte heißt „kein Schiff"** — danach
fragt `SHOP6EX` mit `LDA SHIPPOS / BMI`, bevor es eine Galeere repariert.

Dasselbe Byte zeichnet die Schiffskachel (`CSHIPCHR`, 30) an den
Liegeplatz, so daß man sein Schiff im Hafen liegen sieht.

Der Liegeplatz steht in den Stadtdaten unter `CSHIPPOS` (`CDATRAM+$28`).
Nur Städte mit Hafen haben einen; die übrigen führen 255/255. In
Watashibune, der Schiffsstadt, ist es 20/55.

⚠️ **Keine Stadt führt zugleich einen Schiffshändler und eine
Galeeren-Reparatur.** Wer sein Schiff flicken lassen will, muß reisen —
Reparaturen mit Galeere gibt es nur in Ukosa und Samusa-toshi.

### `OWNSHIP` ist kein Besitzmerkmal ✅

Der Name führt in die Irre. `ENTERSHIP` und `LEAVESHIP` zeigen, wofür das
Byte wirklich da ist:

```
ENTERSHIP  JSR MYSHIPCHK / STA OWNSHIP   ; ist das MEIN Schiff?
           BNE ESHIPA                    ; ja: nichts weiter
           LDX SHPDAM / LDY SHPDAMCTR    ; nein: eigenen Zustand retten
           STX SHPSTATPF / STY SHPSTATPF+1
           LDX #0 / LDY #10              ; und frische Werte fürs fremde
```

Es merkt sich, **ob man gerade auf dem eigenen Schiff fährt**. Daraus
folgt, daß es fremde Schiffe gibt, die man besteigen kann: Ihr Schaden
wird getrennt geführt, der eigene so lange in `SHPSTATPF` beiseitegelegt.
Beim Aussteigen holt `LEAVESHIP` ihn zurück — oder legt, wenn es das
eigene Schiff war, dessen neue Position mit `MYSHIPSET` fest.

Die Schiffsfahrt ist noch nicht umgesetzt; der Befund gehört vermerkt,
bevor sie es wird.

### Die Erfahrungsmeldung ✅

Zwei Läden geben Erfahrung — das Badehaus für die beiden teuren Angebote
und die Taverne für das vierte Zimmer —, und beide gehen durch `SHOP5IN`:

```
LDA #0 / JSR ICON2PR      ; „IHR ERHALTET“ und ein Zeilenwechsel
... die Punkte addieren ...
JSR BYTEASC               ; die Zahl
LDA #1 / JSR ICON2PR      ; „ ERFAHRUNGSPUNKTE“
```

Die Zahl steht also **am Anfang der zweiten Zeile**, nicht hinter „IHR
ERHALTET":

```
IHR ERHALTET
250 ERFAHRUNGSPUNKTE
```

### Woran die Zauberkunde wirklich hängt ✅

`SHOP15` schaltet nichts frei. Den Zugang bewacht allein der **Warenplatz
76** (`MSENSEI`), den `SHOPDEAL1` beim Kauf füllt, und zwar an zwei
Stellen zugleich:

- `ICONCHKK` — `LDA MSENSEI / BEQ … / JSR ICONON` blendet das
  Befehlssymbol **Zaubern** ein.
- `ABALKEN` — `LDA MSENSEI / BNE ABALKENC` entscheidet, ob das Statusfeld
  **vier oder fünf** Balken zeichnet. Der fünfte ist die Weisheit.

Was `SHOP15` darüber hinaus tut, ist bescheiden: `MOMWIT = MAXWIT`, also
auffüllen. Und `MAXWIT` steht beim Start auf null und wächst in keiner
Routine des Spiels — außer in `SHOP14D`, der **Rätselbelohnung** (auf 12,
24, 36, 47).

⚠️ Wer die 5.000 Gold und die zwei Lebensjahre vor dem ersten Rätsel
ausgibt, bekommt das Symbol und einen Balken, der auf null steht.

### `BALKENFLG` ist ein Merkzettel, kein Schalter ✅

Fünf Routinen setzen Bits in `BALKENFLG`: der Heiler (HLH+STR+HTP), der
Stärketrank (STR), die Taverne (HTP), die Rätselbelohnung (das Bit der
gesteigerten Fähigkeit) und die Zauberkunde (WIT). `ABALKEN` liest es,
zeichnet die so bezeichneten Balken neu und löscht es.

Es sagt also nicht, *welche* Balken es gibt, sondern welche sich *gerade
geändert haben* — eine Sparmaßnahme des Originals, das nicht jedes Bild
neu aufbaut. Für die Neuimplementierung ohne Belang.

---

## 7. Was das für die Neuimplementierung bedeutet

**Die Wirtschaft ist vollständig rekonstruiert.** Frage A5 ist beantwortet.

- Preise sind **Daten je Händler**, keine Formel. Sie liegen auf den Stadtdisketten
  und zusätzlich vollständig in `haendler.xml`.
- Es gibt **kein Feilschen** beim Kauf. Der Gesprächstonfall wirkt auf Gespräche,
  nicht auf Preise. 🟡 Zu bestätigen (Frage A29).
- **Lebenszeit ist die knappe Ressource**, nicht Gold. Das ist die zentrale
  Designentscheidung des Spiels und darf beim Ausbalancieren nicht angetastet
  werden.
- Die **Tragfähigkeit über Sklaven** verbindet Wirtschaft, Ausrüstung und ein
  laufendes Risiko miteinander.

Offen: A27 (Unwucht beim Verjüngen), A28 (Sinn des Alterns), A29 (Tonfall und
Preis) sowie die Wirkung der Dienste von Taverne, Beschwörer und Pferdehändler.
