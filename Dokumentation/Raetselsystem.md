# Das Rätselsystem

Rekonstruiert aus `SourceA/ICONS.asm` (`SHOP14`), abgeglichen mit
`Referenzen/Daten/raetsel.xml`.

**Das Rätselsystem ist der zentrale Fortschrittsmechanismus des Spiels.** Es ist
der einzige Weg, die Maximalwerte des Charakters zu steigern — und damit die
Voraussetzung für alles andere.

Stand: Sitzung 6, 2026-11-16

---

## 1. Ablauf ✅

Rätselsteller sind besondere Figuren in Städten (Händlertyp 14). Jeder stellt
genau **ein** Rätsel.

1. Die Rätselnummer steht in den oberen 4 Bit von `FIXPSHOP` der Figur, also
   **0 bis 15**.
2. Gelöste Rätsel sind in `RIDDLES` vermerkt, einer **2-Byte-Bitmaske für
   16 Rätsel**. Ein bereits gelöstes Rätsel wird nicht erneut gestellt.
3. Die Rätseldaten werden von **Spur 34** der Stadtdiskette geladen.
4. Der Rätseltext erscheint, danach ein Menü mit **vier Antworten**.
5. Genau **eine Antwort ist richtig** (`SHOPRAM[Index] ≠ 0`).

Man kann die Antwort verweigern und ohne Folgen gehen. Man kann sich den Text
auch erneut anzeigen lassen. **Eine falsche Antwort ist dagegen endgültig.**

---

## 2. Bei richtiger Antwort: der Wertesprung ✅

Das Rätsel bestimmt über `SHOPRAM+4`, **welche Fähigkeit** steigt. Die Steigerung
ist kein Zuwachs, sondern ein Sprung auf die **nächste feste Stufe**:

```
unter 12  →  12
unter 24  →  24
unter 36  →  36
sonst     →  47
```

Gesetzt werden **Maximalwert und aktueller Wert gleichzeitig**.

Für einen Startcharakter mit STR 8 ([Zustaende.md](Zustaende.md)) ergibt das die
Laufbahn:

```
8  →  12  →  24  →  36  →  47
```

Also **vier Rätsel je Fähigkeit**. Das deckt sich exakt mit den 16 Rätseln:
**4 Fähigkeiten × 4 Stufen**.

### Welche Fähigkeiten gesteigert werden ✅

| Fähigkeit | Intern | Rätsel |
|---|---|---|
| Stärke | `STR` | 4 |
| Geschick | `DEX` | 4 |
| Gesundheit | `HLH` | 4 |
| Magie | `WIT` | 4 |

**Trefferpunkte werden nicht direkt gesteigert.** Sie ergeben sich über
`MAXHTP = (GES + STR) / 2` ([Kampfsystem.md](Kampfsystem.md)). Wer beide auf 47
bringt, erhält 47 Trefferpunkte.

### Warum das alles trägt

Ohne Rätsel bleibt ein Charakter auf 8 / 5 / 9 / 8 stehen. Mit allen 16 Rätseln
erreicht er 47 / 47 / 47 / 47. Das ist fast der sechsfache Wert — und es gibt
**keinen anderen Weg dorthin**. Erfahrungspunkte bringen nur Stufen, die wiederum
nur gesellschaftlichen Stand und Gegnerstärke beeinflussen.

Besonders greift das bei der Magie: `MAXWIT` startet bei **0**. Selbst nach dem
Sensei-Kauf „Zaubern" für 5.000 Gold bleibt der Vorrat leer, bis das erste
Magie-Rätsel gelöst ist.

---

## 3. Bei falscher Antwort: ein Fluch ✅

```
Sind bereits alle vier Flüche aktiv  →  nichts geschieht
Sonst: ein zufälliger noch freier Fluch wird gesetzt
```

Die vier Flüche und ihre Heilung stehen in [Zustaende.md](Zustaende.md). Die
Kosten einer falschen Antwort liegen also zwischen 100 und 300 Gold beim
Beschwörer — **und das Rätsel bleibt ungelöst.**

Da jedes Rätsel nur einmal gestellt wird, kostet eine falsche Antwort
dauerhaft eine Fähigkeitsstufe. Das Spiel kennt hier keine zweite Chance.

---

## 4. Die 16 Rätsel ✅

Aus `raetsel.xml`. Die Webseite führt **15** Rätsel auf — ein Rätsel der
Kategorie Gesundheit fehlt dort (Frage C6).

**Nachgeprüft beim Bau der Rätselseiten:** Die Grav-Daten der alten
Homepage führen sehr wohl **sechzehn**, und die Städte decken sich
vollständig mit `welt.json`. Auch die **richtige Antwort stimmt bei
allen sechzehn** überein — Grav markiert sie mit `correct: yes`,
`welt.json` über den Index `richtig`. Die Lücke lag also in
`raetsel.xml`, nicht in der Webseite.

Der `wert` eines Rätsels ist die Fähigkeit, die es hebt: **0 Stärke,
1 Geschick, 2 Gesundheit, 4 Magie**. Das deckt sich mit `abilityref`
aus den Grav-Daten, Rätsel für Rätsel.

| Stadt | Fähigkeit | Richtige Antwort |
|---|---|---|
| Takedo | Geschick | Subarashii |
| Ukosa | Gesundheit | bei Tokoro-chian |
| Hayagake-do | Magie | Hachiman (Kriegsgott) |
| Fujokawa | Geschick | **zehn Sprüche** |
| Hayashi-tori | Gesundheit | Tempel von Ochi-na |
| Yamabito | Gesundheit | Yusodaki |
| Ubamachi | Stärke | Kriege von Shatun |
| Teijnashi | Stärke | Tama-shita |
| Arfni-do | Geschick | Yodako |
| Hi-do | Magie | eine Siedlung nahebei |
| Kokoro-kazan | Magie | der Fährmann starb |
| Nikkoyoku | Stärke | Zauberkraft |
| Taiyo-hoka | Stärke | Kawa |
| Minami-kado | Magie | **6 Stunden** |
| Mokuteki | Geschick | 22 Jahre |

Die Rätsel fragen durchweg **Wissen über die Spielwelt** ab: Orte, Personen,
Geschichte, Zahlenverhältnisse. Man kann sie nicht erraten, sondern muss die Welt
erkundet und mit den Leuten gesprochen haben. Damit ist der
Fortschrittsmechanismus unmittelbar an das Erkunden gekoppelt — nicht an Kämpfe
und nicht an Gold.

### Zwei Rätsel bestätigen unsere Analyse ✅

Zwei Antworten sind unabhängige Gegenproben zu Befunden früherer Sitzungen:

- **Fujokawa:** „zehn Sprüche" bestätigt, dass das Spiel **zehn** Zaubersprüche
  kennt. Die Angabe von elf in `spells.xml` ist ein Fehler der Webseite.
  **Damit ist Frage A23 beantwortet.**
- **Minami-kado:** „Wie lang sind die Nächte von Nippon?" → **6 Stunden**. Genau
  das ergab die Analyse von `LIGHTCHK`: Nacht von 22:00 bis 04:00
  ([Magiesystem.md](Magiesystem.md)).

Das ist eine erfreuliche Bestätigung: Die aus dem Assembler gewonnenen Zahlen
stimmen mit dem überein, was das Spiel selbst als Wissen abfragt.

---

## 5. Der Fehler in `SHOP14` ✅

Beim Lösen eines Rätsels prüft `SHOP14`, ob gerade ein befristeter Stärkebonus
des Heilers („kräftigen", siehe [Handel.md](Handel.md)) aktiv ist. Ist das der
Fall, wird er zuerst zurückgenommen, damit er beim Ablaufen nicht den neuen
Maximalwert überschreibt.

Der Vergleich dafür lautet:

```
LDX SHOPRAM+4      ; Index der Fähigkeit, 0 = STR
CPX #STR           ; STR ist als Konstante 1 definiert
BNE ...            ; also wird gegen Index 1 = DEX geprüft
```

`SHOPRAM+4` ist ein **Index** (0–4), `STR` dagegen eine **Bitmaske** mit dem Wert
1. Der Code prüft damit auf Geschick statt auf Stärke.

✅ **Es ist eine Verwechslung von Index und Bitmaske.** Thorsten Sommermann
hat es am 29.12.2026 bestätigt: „ich denke, es war eine verwechslung, anders
ergäbe es keinen Sinn." Damit ist A34 beantwortet.

### Was der Fehler anrichtet

Der Sonderfall sollte einen laufenden Stärketrank beenden, **bevor** ein
Stärke-Rätsel den Höchstwert anhebt — sonst überschreibt der ablaufende Trank
die frisch erspielte Stufe. Weil er auf Geschick prüft, greift er genau
verkehrt herum:

| Rätsel | Gemeint | Was geschieht |
|---|---|---|
| Stärke, Trank läuft | Trank beenden, dann anheben | Der Trank läuft weiter. `MAXSTR` steht wegen des Tranks auf 48, die Staffel springt deshalb gleich auf **47** — und beim Ablaufen holt `PLRTSTR` den alten Wert aus `OLDSTR` zurück. **Die erspielte Stufe ist weg.** |
| Geschick, Trank läuft | nichts | Der Stärketrank wird vorzeitig beendet; der Spieler verliert die restlichen Stunden. |

Der Schaden ist also doppelt: Das Stärke-Rätsel verpufft, und das
Geschick-Rätsel kostet den Trank.

### Was bei uns davon ankommt

Wir bilden den Sonderfall **gar nicht** nach — `raetsel.ts` kennt
`staerkeZaehler` nicht. Für den Stärkefall kommt dasselbe heraus wie im
Original (auch bei uns steht `maxStr` während des Tranks auf 48, die Staffel
gibt 47, und `staerketrankAblaufen` setzt `maxStr` auf `alteMaxStr` zurück).
Beim Geschick-Rätsel weichen wir ab: Bei uns bleibt ein laufender Trank
bestehen.

### Was wir daraus gemacht haben

**Wir beheben den Fehler** ([E-038](Entscheidungen.md#e-038--der-stärketrank-wird-vor-dem-rätsel-beendet)).
`raetsel.ts` beendet einen laufenden Stärketrank, wenn ein **Stärke**-Rätsel
gelöst wird, und nur dann: Der alte Höchstwert kehrt zurück, und erst darauf
setzt die Staffel ihre nächste Stufe. Ein Rätsel auf eine andere Fähigkeit
läßt den Trank laufen.

[E-002](Entscheidungen.md) — das Original ist die Wahrheit, auch wo es sich
irrt — steht dem nicht entgegen: Die **Absicht** ist im Quelltext selbst
niedergeschrieben, der Sonderfall steht da und soll den Spieler schützen. Nur
die Prüfung daneben. Was das Original tatsächlich tut, bleibt hier
beschrieben; wir wissen es nicht weniger, weil wir es anders machen.

---

## 6. Was das für die Neuimplementierung bedeutet

Das Rätselsystem ist vollständig rekonstruiert, Frage A32 ist beantwortet.

Die Struktur des Spiels lässt sich jetzt in einem Satz sagen:

> **Erkunden liefert Wissen, Wissen löst Rätsel, Rätsel heben die Maximalwerte,
> und Lebenszeit begrenzt, wie viel man davon in Können umsetzen kann.**

Gold und Erfahrung sind dabei Nebengrößen. Das sollte beim Nachbau erkennbar
bleiben:

1. **Die vier Stufen 12 / 24 / 36 / 47 sind feste Sprünge**, keine Zuwächse. Wer
   sie durch gleichmäßiges Steigern ersetzt, nimmt den Rätseln ihr Gewicht.
2. **Eine falsche Antwort ist unwiderruflich** und kostet eine Stufe für immer.
   Diese Härte gehört zum Spiel.
3. **Rätsel setzen Erkundung voraus.** Die Antworten stehen nicht im Handbuch,
   sondern in der Welt.

Offen: C6 (das fehlende 16. Rätsel) und A34 (die auffällige Codestelle).

## Der Zugang: meditieren, nicht sprechen ✅

Das Rätsel bekommt man **nicht** durch Ansprechen der Buddhastatue. `ICON6`
(Meditieren) prüft in der Stadt, wer danebensteht:

```asm
ICON6      DEC INCENSE          ; das Weihrauchstäbchen brennt in jedem Fall
           LDA MAPFLG
           BEQ ICON6B           ; auf der Weltkarte: die Zeitberge
           JSR NEARSPR
           TXA
           BNE ICON6A
           JMP ICON6PR
ICON6A     STA TALKSPR
           LDA SMTYP,X
           AND #31
           CMP #BUDDHA          ; BUDDHA EQU 24
           BEQ ICON6AA
ICON6AB    LDA #0
           JMP ICON6PR
ICON6AA    JMP ICON3IN          ; ins Gespräch
```

Von `ICON3IN` läuft es über den gewohnten Weg: Tonfall, Fragenmenü,
`SHOPEXE` → `SHOP14`. Das Symbol „Meditieren" erscheint nur, solange
Weihrauch im Gepäck ist — ohne Weihrauch ist die Statue unerreichbar.

**Das Spiel sagt es selbst.** Der Stadttext von HAYAGAKE-DO lautet:
„MEDITIERT AUCH VOR DEM BUDDHA UND ZÜNDET EIN WEIHRAUCHSTÄBCHEN AN. DANN
WIRD ER ANTWORTEN." Die Dialoge der Städte sind keine Zierde, sondern
Anleitung — ein Hinweis darauf, wie dicht Text und Mechanik hier
verzahnt sind.

Im Browser nachgespielt (Sitzung 22): HAYAGAKE-DO, Statue auf 20/20.
Meditieren → „IHR SPRECHT MIT BUDDHA" → „ICH WERDE EUCH ETWAS FRAGEN.
WOLLT IHR ZUHÖREN ?" → „ES IST EIN RÄTSEL:" → die Frage nach dem „Pferd
der Götter" → vier Antworten → HACHIMAN → „ICH SEGNE EUCH, TOSHIRO !" →
**„EURE WEISHEIT STEHT NUN AUF 12."** Die erste Stufe der Staffel
(12/24/36/47) sitzt.

## Das Opfer an der Statue — `ICON17D` ✅

Neben den sechzehn Rätseln gibt es einen zweiten Weg, an dem eine
Buddhastatue steht: das Opfer. Wer in einer Stadt auf der Kachel
`KLBUDDHA` (20) **sucht** (nicht meditiert), bekommt „IHR FINDET EINE
STATUE". Was dann folgt, hängt daran, ob er auf dem einen Platz steht,
den `CBUDDAT` nennt.

### `CBUDDAT` — sieben Bytes je Stadt

`CBUDDAT EQU CDATRAM+$1C`, in vierundzwanzig der sechsunddreißig Städte
belegt:

| Byte | Bedeutung |
|---|---|
| +0, +1 | Platz der Statue, in **halben Feldern** wie alle Stadtkoordinaten |
| +2, +3 | wo `STATUEEXE` schreibt, in ganzen Feldern |
| +4 | Bit 7 gesetzt: waagerecht (Schritt 1), sonst senkrecht (Schritt 64). Die unteren sieben Bits sind die Anzahl minus eins |
| +5 | die Kachel, die dort erscheint |
| +6 | der Warenindex, den die Statue verlangt |

### Der Ablauf

```asm
ICON17D   LDA #5 / JSR ICON17PR    ; "EINE STATUE"
          JSR WAITBUTTN
          JSR MAPPOS
          LDA PLRPOSX / CMP CBUDDAT / BNE ICON17DX
          LDA PLRPOSY / CMP CBUDDAT+1 / BEQ ICON17DA
ICON17DX  LDA #2                   ; ". ABER IHR ENTDECKT NICHTS ..."
```

Steht der Held richtig, erwacht sie: „DIE STATUE ERWACHT UND SPRICHT:
GIB MIR DEINE <Ware>", darunter „KNOPF ZUM GEBEN." Die Prüfung, ob er
die Ware überhaupt hat, kommt **erst nach dem Knopfdruck** — die Statue
nennt ihren Wunsch auch dem, der ihn nicht erfüllen kann, und wirft ihm
danach „WOLLT IHR MICH BETRÜGEN ?" vor.

Beim Opfern (`ICON17DB`) zieht `DEC WAREN,X` ein Stück ab. Liegt der
Index unter 16, ist es eine Waffe; trägt der Held gerade diese, setzt
`LDA #19 / STA MOMWEAPON` ihn auf „keine Waffe". Zwischen 16 und 23
dasselbe für die Rüstung (`SBC #16`, dann `LDA #9 / STA MOMARMOR`). Ab
24 bleibt die Ausrüstung unberührt.

### Was das Opfer bewirkt

```asm
STATUEEXE LDX CBUDDAT+2 / LDY CBUDDAT+3
          JSR CTRTORAM
          LDX #1
          LDA CBUDDAT+4 / BMI STATEXEA
          LDX #64
```

`STATUEEXE` schreibt `anzahl` mal dieselbe Kachel in die Stadtkarte —
meist eine begehbare, wo vorher eine Mauer stand. **Das Opfer öffnet
einen Durchgang.** Die Stadtkarte ist 64 Kacheln breit, darum ist 64 der
Schritt nach unten und 1 der nach rechts.

`SETSTATUE` ruft das bei jedem Bildschirmaufbau erneut, solange
`STATUEFLG` steht. Beim Betreten einer Stadt löscht `MAPLOADD` die
Fahne: **Das Opfer gilt nur für diesen Besuch.** Wer die Stadt verläßt
und wiederkommt, muß erneut geben.

### Was daran reizvoll ist

Jede Statuenkachel sieht gleich aus, und eine Stadt kann mehrere tragen
— AKUJI etwa hat zwei, auf 15/1 und 42/20, aber nur an der ersten hängt
etwas. Das Original verrät nicht, an welcher; man muß sie abgehen und
suchen.

Im Browser bestätigt (Sitzung 22, von Thorsten Sommermann selbst
durchgespielt): AKUJI, Suchen auf 15/1, die Statue verlangt eine KAMA.
Logik und Daten sind zusätzlich durch dreizehn Tests gegen die
Diskettenwerte abgesichert.

## Der Hain um die Schule — man sieht, wie weit man ist ✅

Für jeden gefundenen Zeitberg wächst am Ort der Meditation ein Baum. Das
Original schreibt die Kachel in den Kartenblock, sobald der geladen wird — der
gleiche Kunstgriff wie bei `EBLCKCHK` und den Endblöcken:

```asm
STONESET   LDA NTRACK
           AND #127
           CMP #33
           BNE STONESETX
           LDA NSECTOR
           AND #127
           CMP #6
           BNE STONESETX
           LDA MOUNTAINS
           BEQ STONESETX
           LDY #5
STONESETA  LSR                 ; Bit fuer Bit durch MOUNTAINS
           BCC STONESETB
           PHA
           STY YREG
           LDX STNSETDTA,Y
           LDA STNSETDTB,Y
           LDY #1              ; SHIPCHKDT+1 = Kachel 7, ein Baum
           JSR SHIPCHKB
           PLA
           LDY YREG
STONESETB  DEY
           BPL STONESETA

STNSETDTA  DAT 4,2,2,4,6,6
STNSETDTB  DAT 9,10,12,13,12,10
```

Spur 33, Sektor 6 ist Block 638 — Spalten 288–303, Zeilen 496–511. Die sechs
Stellen liegen darin als Sechseck **um die Schule bei 292/507**, also genau um
den Ort, an dem meditiert wird:

```
        292/505
   290/506    294/506
        292/507   <- die Schule
   290/508    294/508
        292/509
```

Das ist eine stille, schöne Lösung: Der Spieler bekommt keine Liste und keinen
Zähler, sondern **sieht** an den Bäumen, wie weit er ist. Steht der Kreis
vollständig, öffnet das Meditieren den Weg nach Mokuteki.

