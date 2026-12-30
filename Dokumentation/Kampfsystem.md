# Kampfsystem und Charakterwerte

Rekonstruiert aus `SourceA/NIPPON.asm`, `ICONS.asm`, `PROCS.asm` und `LABEL.asm`
sowie den Wertetabellen im Spiel-Binary. Alles hier ist **aus dem Quelltext
belegt**, sofern nicht anders gekennzeichnet.

Stand: Sitzung 2, 2026-11-16

---

## 1. Die fünf Charakterwerte ✅

Das Statusfeld zeigt vier Werte, intern sind es **fünf**:

| Intern | Konstante | Anzeige | Bedeutung |
|---|---|---|---|
| `MOMSTR` | `STR` = 1 | STR | Stärke |
| `MOMDEX` | `DEX` = 2 | BEW | Beweglichkeit |
| `MOMHLH` | `HLH` = 4 | GES | Gesundheit |
| `MOMHTP` | `HTP` = 8 | TRE | Trefferpunkte |
| `MOMWIT` | `WIT` = 16 | — | **Magie / Verstand** |

**Damit ist Frage A15 beantwortet:** Es gibt einen fünften, im Statusfeld nicht
angezeigten Wert `WIT`. Die Webseite nennt als Rätselbelohnungen Stärke, Geschick,
Magie und Gesundheit — das sind `STR`, `DEX`, `WIT` und `HLH`.

Jeder Wert existiert doppelt: `MOMABIL` (aktuell) und `MAXABIL` (persönliches
Maximum). Der aktuelle Wert kann durch Krankheit, Flüche oder Erschöpfung unter das
Maximum sinken.

### Grenzen ✅

```
Absolutes Maximum jedes Wertes:  48
Trefferpunkte:  MAXHTP = (MOMHLH >> 1) + (MOMSTR >> 1)
```

Bei 48 Gesundheit und 48 Stärke ergibt das **48 Trefferpunkte** als Höchstwert.

`CALCABI` ist die zentrale Routine für jede Wertänderung. Beim Erhöhen wird bei 48
und beim persönlichen Maximum gekappt, beim Senken bei 0 — mit einer Ausnahme:
**Sinken die Trefferpunkte unter 0, endet das Spiel** (`GAMEEND` Code 3).

### Trefferpunkte sind feiner aufgelöst als angezeigt ✅

Die Trefferpunkte des Spielers sind ein **16-Bit-Wert**: `MOMHTP` ist die angezeigte
ganze Zahl, `MOMHTPCTR` ein Nachkommaanteil in 1/256. Schaden wird verdoppelt vom
16-Bit-Wert abgezogen — ein Schadenswert von 128 entspricht also genau **einem**
Trefferpunkt.

Gegner haben dagegen schlichte 8-Bit-Trefferpunkte ohne Nachkommaanteil. Die beiden
Zahlenwelten sind **nicht vergleichbar** — ein wichtiger Punkt für die Umsetzung.

### Stufe ✅

```
LEVEL = min(EXPCTR >> 10, 9)
```

`EXPCTR` ist ein 16-Bit-Erfahrungszähler. Jede Stufe kostet **1024 Erfahrungspunkte**,
die höchste Stufe **9** ist bei 9216 Punkten erreicht.

---

## 2. Ablauf eines Kampfes ✅

Der Kampf ist **echtzeitbasiert und kollisionsgesteuert**, nicht rundenbasiert.

1. **Symbol „Angreifen"** (`ICON1`) zählt die Gegner auf dem Bildschirm
   (Sprite-Plätze 1–3), markiert sie und setzt `ATTACKFLG`. Ohne Gegner erscheint
   nur eine Meldung. Die Zähler für Beute und Erfahrung werden auf 0 gesetzt.
2. **Feuerknopf** (`PLRHIT`) erzeugt ein Waffen-Sprite auf Platz 4 in Blickrichtung,
   mit einer Lebensdauer von 25 Bildschirmdurchläufen.
   Zu Schiff oder zu Pferd wird statt der Waffe stets die **Kanone** (Nr. 17) benutzt.
3. **`PLRHITCHK`** prüft jeden Durchlauf, ob das Waffen-Sprite einen Gegner berührt.
   Bei Berührung läuft `GETHIT`.
4. Greift ein Gegner an, läuft dieselbe Routine mit vertauschten Rollen.
5. **Symbol „Gehen"** (`ICON2`) beendet den Kampf **und übergibt erst dann Beute und
   Erfahrung.**

Der letzte Punkt ist eine bemerkenswerte Entwurfsentscheidung: Wer den Kampf nicht
ordentlich beendet, bekommt nichts. Zu Schiff oder zu Pferd entfällt die Beute
ganz.

---

## 2a. Schlagen und Schießen sind dasselbe ✅

Nah- und Fernkampf benutzen **dieselbe Mechanik**. Beide erzeugen ein
Waffen-Sprite, das einen Gegner berührt; der einzige Unterschied ist,
**ob dieses Sprite sich bewegt**.

### Der Spieler: `PLRHIT`

Der Feuerknopf legt ein Sprite auf Platz 4 an, eine Kachel vor der
Figur (`MAPCX128 + ATTACKSPA`), mit 25 Durchläufen Lebensdauer
(`PLRHITCTR`). Welche Waffe, entscheidet `SHAPE`:

```asm
                LDA SHAPE
                BNE PLRHITB
                LDX MOMWEAPON     ; zu Fuß: die getragene Waffe
                DAT $2C
PLRHITB         LDX #17           ; zu Schiff oder zu Pferd: die Kanone
                STX SMWEAPON
```

`DAT $2C` ist der alte Kniff: Das Byte beginnt ein `BIT $xxxx` und
schluckt so die folgenden zwei Bytes, wenn von oben durchgelaufen
wird.

### Der Unterschied steckt in `SHOTJOB`

`WEAPONON` gibt dem Sprite einen **Job**. Die Jobs 0 bis 3 bewegen es
in eine der vier Richtungen, Job 6 ist:

```asm
MEJOB6          RTS
```

**Nichts.** Das Sprite bleibt, wo es ist. Genau das ist der
Nahkampf: Die Waffe steht 25 Durchläufe lang vor der Figur und
trifft, wen sie berührt.

Wer welchen Job bekommt, entscheidet eine Zeile in `WEAPONON`:

```asm
                CMP #8            ;SPEER
                BEQ WEAPONOND     ; der Speer behält die Richtung
                BIT IB
                BMI WEAPONOND     ; Bit 7 von SHOTCOL: Fernwaffe
                LDA #6
                STA SHOTJOB       ; sonst: Job 6, also stehenbleiben
```

Fernwaffe ist also, was **Bit 7 in `SHOTCOL`** trägt — plus der
Speer, der als Nummer 8 ausdrücklich genannt wird. Das sind sieben
der zwanzig Waffen: Shuriken, Han-Kyu, Yari, Dai-Kyu, Jin-Shuriken,
Feuerball und Kanone.

### Die Gegner schießen nach denselben Regeln

Ein Gegner trägt in `SMWEAPON` seine eigene Waffe, und `ATTACKCHK`
entscheidet aus der Lage des Spielers, was er tut:

```asm
ATTACKCHK       LDA #1
                STA SHOTJOB
                LDA ISATTPOSY
                BNE ATTCKCHKA
                LDA ISATTPOSX
                CMP #255          ; eine Kachel links
                BEQ SETHIT
                CMP #1            ; eine Kachel rechts
                BEQ SETHIT
                JMP SETSHOT       ; weiter weg: schießen
```

| Lage des Spielers | was der Gegner tut |
|---|---|
| eine Kachel daneben, waagerecht oder senkrecht | `SETHIT` — zuschlagen |
| gleiche Zeile oder Spalte, aber weiter weg | `SETSHOT` — schießen |
| **diagonal** | **gar nichts** |

Die dritte Zeile ist kein Versehen, sondern fällt aus der Prüfung:
Ist `ISATTPOSY` ungleich null, verlangt der zweite Zweig
`ISATTPOSX = 0`, sonst bricht er ab. **Wer schräg zum Gegner steht,
wird nicht angegriffen.**

Und auch wer in der Schußlinie steht, kommt oft davon:

```asm
SETSHOT         LDA RANDOM
                BMI ATTCKCHKX     ; in der Hälfte der Fälle: kein Schuß
                LDA SMWEAPON,X
                AND #31
                CMP #8
                BEQ SETSHOTB      ; Speer darf
                TAY
                LDA SHOTCOL,Y
                BPL ATTCKCHKX     ; keine Fernwaffe: kein Schuß
```

Ein Gegner mit Nahkampfwaffe kann also **überhaupt nicht** auf
Entfernung angreifen. Wer eine Fernwaffe führt, trifft die
Entscheidung je Durchlauf mit **1 : 2**.

### Welcher Gegner schießt

Sieben der zweiunddreißig Arten tragen eine Fernwaffe:

| Gegner | Waffe | Schaden | Treffer |
|---|---|---|---|
| Drachen | Feuerball | 9 | 35 |
| Tatsu | Feuerball | 9 | 35 |
| Magman | Feuerball | 9 | 35 |
| Harpie | Yari (Speer) | 7 | 30 |
| Shikome | Han-Kyu (Kurzbogen) | 6 | 25 |
| Tengu | Shuriken | 3 | 16 |
| Ninja | Shuriken | 3 | 16 |

Der **Drache** schießt also mit demselben Feuerball, den der Spieler
als Zauber wirkt — Waffe Nummer 16, die einzige neben der Kanone,
die sich nicht abnutzt (`nutztAb = false`).

---

## 3. Die Trefferberechnung ✅

Herzstück ist die Routine `GETHIT` mit `SCHLAEGER` (Angreifer) und `OPFER`, wobei
0 jeweils den Spieler bezeichnet.

### Schritt 1 — Angriffswert `B`

**Spieler greift an:**

```
Grundwert = MOMSTR          (Nahkampf)
          = MOMDEX          (Fernwaffe, Bit 7 der Waffenart gesetzt)

Kenntnis  = WSKILLS[Waffe]  (0–3)
          = 3               (Waffen ab Nr. 16)

Angriffswert = Grundwert + SHOTHIT[Waffe] × (Kenntnis + 1)
B = Zufall zwischen  Angriffswert/2  und  Angriffswert
```

**Gegner greift an:**

```
B = Zufall zwischen 0 und EHIT[Gegnerart]
```

Bemerkenswert: Der Spieler würfelt nie unter die Hälfte seines Angriffswertes,
der Gegner kann bis auf 0 fallen. Das ist ein spürbarer, im Handbuch nicht
erwähnter Vorteil für den Spieler.

### Schritt 2 — Abwehrwert `C`

**Spieler verteidigt:**

```
Abwehrwert = MOMDEX + PARMOR[Rüstung]
C = Zufall zwischen  Abwehrwert/2  und  Abwehrwert
```

| Rüstung | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|---|
| `PARMOR` | 30 | 50 | 70 | 95 | 120 | 145 | 170 | 207 | 0 |

Nr. 8 ist „keine Rüstung" (Schurz) mit Wert 0.

**Gegner verteidigt:**

```
C = Zufall zwischen 0 und EAC[Gegnerart]
```

### Schritt 3 — Trifft der Schlag?

```
Treffer, wenn  C < B
```

Also: Der Abwehrwurf muss den Angriffswurf unterbieten.

**Sonderregeln, wenn der Spieler das Opfer ist:**

| Bedingung | Wirkung |
|---|---|
| Zauber Nr. 3 aktiv (`SPELLCTR+3`) | **völlig unverwundbar**, kein Schaden, keine Abnutzung |
| Zufallswert `& 15 == 0` | automatischer Fehlschlag (1 von 16) |
| Zufallswert `& 15 == 15` | automatischer Treffer (1 von 16) |

Für Gegner als Opfer gelten diese Sonderregeln **nicht**.

### Schritt 4 — Schaden

**Spieler trifft einen Gegner:**

```
Schaden = (MOMSTR >> 4) + SHOTDAM[Waffe]
SMHPTS[Gegner] -= Schaden
```

Die Stärke steuert also nur `0` bis `3` bei (bei Stärke 48). Den Löwenanteil macht
die Waffe aus.

**Zusätzlich:** Mit `11/256` Wahrscheinlichkeit (rund **4 %**) stirbt der Gegner
sofort, unabhängig von seinen Trefferpunkten. 🟡 Interpretation: ein kritischer
Treffer.

**Ein Gegner trifft den Spieler:**

```
16-Bit-Trefferpunkte -= EDAM[Gegnerart] × 2
```

Das entspricht `EDAM / 128` angezeigten Trefferpunkten. Eine Fledermaus (30)
kostet also rund **0,23**, ein Tatsu (250) rund **1,95 Trefferpunkte**.

### Schritt 5 — Beim Tod eines Gegners

```
PLREXPCTR += EEXP[Gegnerart]
PLRTRCTR  += Zufall 0…63        (Beute in Gold)
```

Beides wird erst beim Beenden des Kampfes gutgeschrieben.

---

## 4. Der Zufallsgenerator `GHRANDOM` ✅

Eine eigenwillige, aber sparsame Routine. Sie liefert einen Wert zwischen einem
Mindest- und einem Höchstwert:

1. Bestimme die kleinste Bitmaske, die den Höchstwert abdeckt
   (z. B. Höchstwert 30 → Maske 31).
2. `Zufallszahl & Maske`.
3. Liegt das Ergebnis über dem Höchstwert, wird es **auf den Höchstwert gesetzt**.
4. Liegt es unter dem Mindestwert, wird es auf den Mindestwert gesetzt.

**Folge für die Umsetzung:** Die Verteilung ist **nicht gleichmäßig**. Durch das
Kappen in Schritt 3 ist der Höchstwert deutlich wahrscheinlicher als jeder andere
Wert, und bei einem Mindestwert über 0 gilt dasselbe für diesen. Wer das durch eine
saubere Gleichverteilung ersetzt, **verändert die Spielbalance**. Nach
[E-002](Entscheidungen.md) wird das Original nachgebildet.

---

## 5. Abnutzung der Ausrüstung ✅

Bestätigt die Angabe im Handbuch und beziffert sie:

- Geprüft wird nur bei einem **Fehlschlag** (Waffe) bzw. bei jedem Angriff auf den
  Spieler (Rüstung).
- Die Wahrscheinlichkeit beträgt **1/256** je Prüfung (`RANDOM == 255`).
- Jeder Schaden erhöht `DAMAGECTR` für den Gegenstand und erzeugt eine Meldung.
- **Ab dem dritten Schaden** ist der Gegenstand zerstört und verschwindet aus dem
  Bestand.
- Die Waffe wird dann auf Nr. 19 (bloße Hände) gesetzt, die Rüstung auf Nr. 8.
- **Waffen ab Nr. 16 nutzen sich nicht ab** (Feuerball, Kanone, Klaue, Hände).

---

## 6. Waffenkenntnis ✅

`WSKILLS` führt je Waffe einen Wert von **0 bis 3**, angezeigt als 25 %, 50 %, 75 %
und 100 %. Gesteigert wird er bei Waffenlehrern, **höchstens bis 3**. Jede Stufe
kostet Lehrzeit, die den Charakter altern lässt.

Die Kenntnis wirkt als **Faktor auf den Angriffswert** (Kenntnis + 1, also 1 bis 4)
— sie ist damit der mit Abstand wirksamste Hebel im Kampf, stärker als Stärke oder
Waffe.

**Sitzung 21, Herkunft nachgetragen.** Der Faktor ist keine Multiplikation im
Quelltext, sondern eine Schleife: `GETWPNPA` addiert `SHOTHIT[waffe]` und
zählt dabei einen Zähler herunter, der auf `MOMSKILL` steht und bis
einschließlich −1 läuft. Bei Kenntnis 0 wird einmal addiert, bei Kenntnis 3
viermal.

Welche Kenntnis gilt, bestimmt `SETWPNSHP` beim Anlegen:

- Ab Waffe 16 steht `MOMSKILL` fest auf **3**. Die bloße Hand beherrscht man
  ganz — die Anzeige unter der Figur springt dann auf „W: 100%", und `GETWPNP`
  rechnet mit `LDX #3` statt mit `MOMSKILL`. Das nützt wenig, denn Hände haben
  Trefferwert 0: Viermal null bleibt null.
- Die drei magischen Waffen 13, 14 und 15 erben ihre Kenntnis von 5, 12 und 2.
  `SETWPNSHP` kopiert sie bei jedem Anlegen frisch herüber, bevor es die
  Gestalt setzt. Wer das Katana geübt hat, führt auch das +Katana sicher.

---

## 7. Die 20 Waffen ✅

Werte aus `SHOTDAT` im Spiel-Binary, Namen aus `Editor1b/shotdat bas`.

| Nr. | Waffe | Schaden | Treffer | Fernwaffe |
|---|---|---|---|---|
| 0 | Tanto | 2 | 12 | |
| 1 | Kama | 3 | 14 | |
| 2 | Shuriken | 3 | 16 | ✔ |
| 3 | Bo-Stab | 4 | 16 | |
| 4 | Nunchaku | 5 | 20 | |
| 5 | Katana | 6 | 25 | |
| 6 | Han-Kyu | 6 | 25 | ✔ |
| 7 | Sasumata | 7 | 30 | |
| 8 | Yari | 7 | 30 | ✔ |
| 9 | Dai-Kyu | 8 | 34 | ✔ |
| 10 | Ono | 8 | 34 | |
| 11 | Nagamaki | 9 | 38 | |
| 12 | No-Dachi | 10 | 42 | |
| 13 | +Katana | 11 | 47 | |
| 14 | +No-Dachi | 12 | 51 | |
| 15 | +Shuriken | 12 | 51 | ✔ |
| 16 | Feuerball | 9 | 35 | ✔ |
| 17 | Kanone | 8 | 30 | ✔ |
| 18 | Biß | 6 | 15 | |
| 19 | **Hände / Klaue** | 1 | 0 | |

Fernwaffen nutzen **Beweglichkeit statt Stärke** als Grundwert. Nr. 16–19 sind
Sonderwaffen: feste Kenntnis 3, keine Abnutzung, nicht beim Händler erhältlich.

Bloße Hände haben Trefferwert 0 — der Angriffswert besteht dann nur aus der Stärke.
Das deckt sich mit der Aussage des Handbuchs, jede Waffe sei besser als die Hände.

**Nr. 18 und 19 heißen bei den Autoren `Biß` und `Claw`** — wir hatten 18
„Klaue" und 19 „Hände" genannt. Nr. 19 ist beides: Der Quelltext setzt sie ein,
wenn dem Spieler die eigene Waffe zerbricht (`WPNDAM`: `LDA #19 / STA
MOMWEAPON`), und Tiere führen sie als Klaue. ✅

### Preise und Rüstungen aus der Autorentabelle ✅

**Damit ist Frage A9 beantwortet.** `Technische Doku/Waffen, Ruestungen.TIF`
nennt die Preise — und zwar **vier je Waffe**:

| Waffe | SWert | Stand 0 | Stand 1 | Stand 2 | Stand 3 | Dmg |
|---|---|---|---|---|---|---|
| Hände | 0 | 0 | 0 | 0 | 0 | 1 |
| Tanto | 25 | 300 | 325 | 350 | 375 | 2 |
| Kama | 40 | 390 | 430 | 470 | 510 | 3 |
| Shuriken | 40 | 390 | 430 | 470 | 510 | 3 |
| Bo-Stab | 50 | 450 | 500 | 550 | 600 | 4 |
| Nunchaku | 60 | 520 | 580 | 640 | 700 | 5 |
| Katana | 75 | 600 | 675 | 750 | 825 | 6 |
| Han-Kyu | 75 | 600 | 675 | 750 | 825 | 6 |
| Sasumata | 90 | 700 | 790 | 880 | 970 | 7 |
| Yari | 90 | 700 | 790 | 880 | 970 | 7 |
| Dai-Kyu | 100 | 800 | 900 | 1000 | 1100 | 8 |
| Ono | 100 | 800 | 900 | 1000 | 1100 | 8 |
| Kanone | 100 | 800 | 900 | 1000 | 1100 | 8 |
| Nagamaki | 120 | 950 | 1070 | 1190 | 1310 | 9 |
| Fireball | 120 | 950 | 1070 | 1190 | 1310 | 9 |
| No-Dachi | 150 | 1100 | 1250 | 1400 | 1650 | 10 |
| Jin-Katana | 200 | 1300 | 1500 | 1700 | 1900 | 11 |
| Jin-No-Dachi | 255 | 1538 | 1793 | 2048 | 2303 | 12 |
| Jin-Shuriken | 255 | 1538 | 1793 | 2048 | 2303 | 12 |

**Die vier Preisspalten sind die vier gesellschaftlichen Stände.** Das erklärt
die Angabe des Handbuchs, mit höherem Stand werde das Spiel „etwas schwieriger":
Wer aufsteigt, zahlt **mehr** für dieselbe Waffe — bis zu 25 % Aufschlag. Der
Aufstieg ist also nicht nur Belohnung. 🟡 Teilantwort auf Frage A17; welche
Erfahrungsgrenzen die Stände trennen, steht hier nicht.

Die Spalten `Shp` (Sprite-Nummern, z. B. 208–211), `Frb` (Farbe) und die vier
Bits `4567` betreffen die Darstellung der Waffe im Aktionsfeld.

**Die neun Rüstungen** mit ihrem Rüstungswert:

| Rüstung | AC |
|---|---|
| Loin (Schurz) | 0 |
| Kluft | 192 |
| Robe | 384 |
| Ashigaru | 576 |
| Samurai | 768 |
| Stahl | 960 |
| Buddhas Robe | 1152 |
| Mag. Ashigaru | 1344 |
| Master | 1536 |

Eine **exakte arithmetische Reihe in Schritten von 192**. Der Scan zeigt bei
Buddhas Robe „1052"; das ist ein Lesefehler der Vorlage, die Reihe verlangt
1152. 🟡 Gegen das Binary noch nicht geprüft.

Dass „Loin" den Wert 0 trägt, deckt sich mit dem Handbuch: Schurz und Hände
gelten als Rüstung und Waffe, bieten aber nichts.

---

## 8. Die 32 Gegnerarten ✅

**Werte und Namen aus `EDATRAM`, geladen von der Kartendiskette,
Spur 34 / Sektor 13.** Die Namen stehen in den Spieldaten selbst (siehe unten)
und sind damit besser belegt als jede andere Quelle.

| Nr. | Gegner | TP | Waffe | Treffer | Abwehr | Erf. | Schaden | Merkmale |
|---|---|---|---|---|---|---|---|---|
| 0 | Fledermaus | 6 | Biß | 20 | 30 | 10 | 30 |  |
| 1 | Spinne | 8 | Biß | 25 | 25 | 15 | 40 |  |
| 2 | Oger | 18 | Bo-Stab | 80 | 130 | 25 | 80 |  |
| 3 | Viper | 10 | Biß | 60 | 80 | 20 | 50 |  |
| 4 | Kopf | 20 | Tanto | 40 | 60 | 25 | 70 | feindlich |
| 5 | Uba | 10 | Nunchaku | 70 | 70 | 30 | 70 | Winterland |
| 6 | Behemoth | 25 | Katana | 100 | 100 | 40 | 100 | feindlich |
| 7 | Magman | 35 | Feuerball | 150 | 200 | 50 | 140 | feindlich, Feuer |
| 8 | Tengu | 35 | Shuriken | 140 | 120 | 50 | 130 |  |
| 9 | Wani | 30 | Hände | 180 | 120 | 55 | 120 | feindlich, Wasser |
| 10 | Schatten | 40 | Kama | 220 | 200 | 70 | 200 | **Nacht**, feindlich |
| 11 | Drachen | 50 | Feuerball | 240 | 240 | 80 | 220 |  |
| 12 | Bushi | 15 | Katana | 80 | 100 | 30 | 80 |  |
| 13 | Ninja | 15 | Shuriken | 50 | 70 | 20 | 50 | **Nacht**, feindlich |
| 14 | Priester | 10 | Bo-Stab | 40 | 60 | 20 | 50 |  |
| 15 | Händler | 5 | Tanto | 30 | 20 | 10 | 30 |  |
| 16 | Vampir | 8 | Biß | 30 | 40 | 15 | 40 | **Nacht**, feindlich |
| 17 | See Spinne | 10 | Biß | 35 | 40 | 20 | 20 | Wasser |
| 18 | Riesen | 20 | Ono | 100 | 150 | 35 | 100 |  |
| 19 | Schlange | 12 | Biß | 60 | 80 | 25 | 50 |  |
| 20 | Rokuro Kubi | 20 | Tanto | 40 | 60 | 25 | 70 |  |
| 21 | Shikome | 12 | Han-Kyu | 70 | 80 | 30 | 70 | Wald |
| 22 | Behemoth | 25 | Katana | 100 | 100 | 40 | 100 | feindlich |
| 23 | Paar Augen | 45 | Hände | 120 | 150 | 45 | 110 | **Nacht**, feindlich |
| 24 | Harpie | 40 | Yari | 130 | 150 | 60 | 120 |  |
| 25 | See-Wurm | 35 | Hände | 200 | 130 | 65 | 140 | Wasser |
| 26 | Wolke | 50 | Katana | 230 | 220 | 75 | 200 |  |
| 27 | **Tatsu** | 60 | Feuerball | 255 | 255 | 85 | 250 |  |
| 28 | Pilger | 15 | Sasumata | 50 | 75 | 20 | 50 |  |
| 29 | Mörder | 10 | Tanto | 60 | 60 | 15 | 70 | **Nacht**, feindlich |
| 30 | Mönch | 12 | Nunchaku | 40 | 70 | 15 | 30 |  |
| 31 | Bauern | 8 | Nunchaku | 30 | 30 | 5 | 30 |  |

**Tatsu (Nr. 27)** ist in jeder Hinsicht der stärkste Gegner — der Drache des
Spiels, mit Treffer- und Abwehrwert am Anschlag (255).

### Woher die Werte kommen — und woher nicht ✅

**Damit sind die Fragen A38 und A19 beantwortet.**

Bis Sitzung 19 stand hier eine Tabelle mit unstimmigen Zahlen: Eine Fledermaus
richtete mehr Schaden an als ein Drache. Wir hatten sie aus dem **Spiel-Binary**
bei `$7C00` gelesen. Das war die falsche Quelle.

`LABEL.asm` legt `EDATRAM EQU $7C00` fest und teilt den Bereich in acht Felder
zu je 32 Byte:

| Feld | Adresse | Label | Inhalt |
|---|---|---|---|
| 0 | `$7C00` | `EWEAPON` | Waffennummer (Bits 0–4) |
| 1 | `$7C20` | `EHIT` | fertiger Trefferwert |
| 2 | `$7C40` | `EAC` | fertiger Abwehrwert |
| 3 | `$7C60` | `EEXP` | Erfahrung beim Erlegen |
| 4 | `$7C80` | `EDAM` | Schaden |
| 5 | `$7CA0` | `ECOL` | Farbe (Bits 0–3) und Flaggen |
| 6 | `$7CC0` | `ESPD` | Tempo (Bits 0–2) **und** Hiebdauer (Bits 4–7) |
| 7 | `$7CE0` | `EMART` | Geländebindung |

Unsere Spaltenbenennung war also von Anfang an richtig. Falsch war die
**Herkunft**: `WSPRLOAD` lädt diesen Bereich zur Laufzeit von **Spur 34,
Sektor 13** nach (zwei Blöcke, in der Diskettenaufteilung „Wechselsprites —
1 Blk Daten, 1 Blk Namen"). Was im Programmabzug bei `$7C00` steht, ist nur,
was beim Speichern der Datei zufällig im Speicher lag: ein **veralteter Abzug**
aus der Entwicklung.

Die Probe ist eindeutig. Von 160 Werten des Autorenzettels stimmen die von der
Kartendiskette gelesenen in **153 Fällen** überein:

| Spalte | Treffer |
|---|---|
| Waffe | 31/32 |
| Treffer (`HIT`) | 30/32 |
| Abwehr (`AC`) | 30/32 |
| Erfahrung (`XP`) | **32/32** |
| Schaden (`DAM`) | 30/32 |

Die sieben Abweichungen:

| Nr. | Gegner | Spalte | Diskette | Zettel |
|---|---|---|---|---|
| 8 | Tengu | Treffer | 140 | 120 |
| 8 | Tengu | Abwehr | 120 | 140 |
| 17 | Weiße Spinne | Abwehr | 40 | 20 |
| 17 | Weiße Spinne | Schaden | 20 | 40 |
| 30 | Mönch | Waffe | Nunchaku | Claw |
| 30 | Mönch | Treffer | 40 | 100 |
| 30 | Mönch | Schaden | 30 | 60 |

Bei Tengu und der Weißen Spinne sind jeweils **zwei Werte vertauscht** — eher
ein Schreibfehler beim Abtippen des Zettels als eine Änderung. Nur der Mönch
wurde wirklich umgebaut und deutlich abgeschwächt.

**Was das für A19 bedeutet:** Die seltsamen Schadenswerte waren ein
Artefakt der falschen Quelle. Mit den richtigen Daten steigt der Schaden sauber
mit der Gefährlichkeit — Fledermaus 30, Tatsu 250. Die Frage erledigt sich.

### Wie der Schaden ankommt ✅

`CALCDAM` verdoppelt den Schadenswert und zieht ihn **16-bittig** von dem Paar
`MOMHTP:MOMHTPCTR` ab — `MOMHTPCTR` ist das niederwertige Byte. Ein Treffer
kostet also `Schaden / 128` angezeigte Trefferpunkte:

- Fledermaus (30) → 0,23 TP
- Tatsu (250) → 1,95 TP

Das passt zur feineren Auflösung der Trefferpunkte aus Abschnitt 1. Unterläuft
`MOMHTP`, endet das Spiel mit Grund 2.

### Die Flaggen ✅

**`ECOL` (Farbe und Verhalten):**

- Bits 0–3: Farbe des Sprites
- Bit 5: **immer feindselig.** Sonst entscheidet der Zufall mit 1 : 4
  (`SETENEMYD`: `LDA RANDOM / AND #3 / BNE`).
- Bit 6: **nur nachts.** Bei Tag (`LIGHTFLG = 0`) erscheint die Art nicht.

Nur fünf Arten tragen das Nachtbit, und sie passen zusammen: **Schatten,
Ninja, Vampir, Fliegende Augen, Mörder**. Nacht ist von 22 bis 4 Uhr
(`LIGHTCHK`).

**`EMART` (Geländebindung):** Bit 7 ist immer gesetzt, Bit 6 bedeutet „an
Gelände gebunden", die Bits 0–5 geben die **Kachelnummer**:

| Gegner | Kachel | Gelände |
|---|---|---|
| Uba | 4 | Winterland |
| Magman | 18 | Feuer |
| Wani, Weiße Spinne, Seeschlange | 0 | Wasser |
| Shikome | 35 | Wald |

Das deckt sich mit den Angaben des Zettels (`Eisland`, `Lava`, `Wasser`,
`Wald`) und bestätigt die Kachelnummern aus
[Datenformate.md](Datenformate.md). ✅

### Was auf dem Zettel in der Spalte „fnah lath / CL" steht ✅

Die Spalte ist das **`ECOL`-Byte**, in zwei Hälften geschrieben: hohes Nibble
die Flaggen, niederes Nibble die Farbe. „CL" ist `COL` — die Legende des
Zettels sagt es selbst: `EArt/COL : 0-3 = Farbe`.

Die **Farbe** stimmt mit der ausgelieferten Fassung überein (30 von 32). Die
**Flaggen** nicht — sie stimmen stattdessen auf 32 von 32 mit dem veralteten
Abzug im Binary überein. Zwischen Zettel und Auslieferung wurden also die
Flaggen umgebaut, die Farben blieben.

Der veraltete Abzug ist dabei gegenüber der Auslieferung **verschoben**:

| Binary (alt) | Kartendiskette (gültig) | Übereinstimmung |
|---|---|---|
| `$7C00` | `EWEAPON` | 25/32 |
| `$7C80` | `ECOL` (`$7CA0`) | 24/32 |
| `$7CE0` | `EMART` | **32/32** |

Zwischen `EEXP` und `ECOL` ist also später ein Feld **eingeschoben** worden —
`EDAM`. In der alten Fassung gab es keinen eigenen Schadenswert. Das erklärt
rückwirkend den Unsinn, den unsere Tabelle bis Sitzung 19 zeigte: Wir haben
Farb- und Flaggenbytes als Schaden gelesen. Eine Fledermaus mit „Schaden 172"
war in Wahrheit `ECOL = 172` — Flaggen `1010`, Farbe 12 (grau).

---

## 8a. Die Gegner in Städten ✅

Die Stadtdisketten tragen an derselben Stelle (Spur 34 / Sektor 13) eine
**eigene Tabelle**. `NIPPON2A` und `NIPPON2B` sind dabei Byte für Byte
identisch — beide Stadtseiten teilen sich einen Figurensatz.

**Und nicht nur die Werte wechseln, sondern auch die Sprites.** `WSPRLOAD`
holt von derselben Stelle zehn Blöcke: zwei für diese Tabelle, acht für die
Gestalten 8 bis 11 nach `$E000`. Wer in der Stadt die Landsprites zeigt,
macht aus dem Buddha eine Harpie. Einzelheiten in
[Datenformate.md](Datenformate.md), „Vier Gestalten wechseln beim Betreten
der Stadt".

| Nr. | Figur | TP | Waffe | Treffer | Erf. | Schaden | Merkmale |
|---|---|---|---|---|---|---|---|
| 0 | Fledermaus | 6 | Biß | 20 | 10 | 30 |  |
| 1 | Spinne | 8 | Biß | 25 | 15 | 40 |  |
| 2 | Oger | 18 | Bo-Stab | 80 | 25 | 80 |  |
| 3 | Viper | 10 | Biß | 60 | 20 | 50 |  |
| 4 | Kopf | 20 | Tanto | 40 | 25 | 70 | feindlich |
| 5 | Uba | 10 | Nunchaku | 70 | 30 | 70 | Winterland |
| 6 | Behemoth | 25 | Katana | 100 | 40 | 100 | feindlich |
| 7 | Magman | 35 | Feuerball | 150 | 50 | 140 | feindlich, Feuer |
| 8 | **Etwas** | — | — | — | — | — | **Nacht**, VOID |
| 9 | **Philosophen** | — | — | — | — | — |  |
| 10 | **Wache** | — | — | — | — | — |  |
| 11 | **Geisha** | — | — | — | — | — |  |
| 12 | Bushi | 15 | Katana | 80 | 30 | 80 |  |
| 13 | Ninja | 15 | Shuriken | 50 | 20 | 50 | **Nacht**, feindlich |
| 14 | Priester | 10 | Bo-Stab | 40 | 20 | 50 |  |
| 15 | Händler | 5 | Tanto | 30 | 10 | 30 |  |
| 16 | Vampir | 8 | Biß | 30 | 15 | 40 | **Nacht**, feindlich |
| 17 | See Spinne | 10 | Biß | 35 | 20 | 20 | Wasser |
| 18 | Riesen | 20 | Ono | 100 | 35 | 100 |  |
| 19 | Schlange | 12 | Biß | 60 | 25 | 50 |  |
| 20 | Rokuro Kubi | 20 | Tanto | 40 | 25 | 70 |  |
| 21 | Shikome | 12 | Han-Kyu | 70 | 30 | 70 | Wald |
| 22 | Behemoth | 25 | Katana | 100 | 40 | 100 | feindlich |
| 23 | Paar Augen | 45 | Hände | 120 | 45 | 110 | **Nacht**, feindlich |
| 24 | **Buddha** | — | — | — | — | — | **Nacht**, VOID |
| 25 | **Shugenja** | — | — | — | — | — |  |
| 26 | **Wache** | — | — | — | — | — |  |
| 27 | **Frau** | — | — | — | — | — |  |
| 28 | Pilger | 15 | Sasumata | 50 | 20 | 50 |  |
| 29 | Mörder | 10 | Tanto | 60 | 15 | 70 | **Nacht**, feindlich |
| 30 | Mönch | 12 | Hände | 40 | 15 | 30 |  |
| 31 | Bauern | 8 | Nunchaku | 30 | 5 | 30 |  |

### Städte sind **nicht** sicher ✅

Die Stadttabelle ist die Landtabelle mit genau drei Änderungen:

1. **Acht Plätze sind auf Null gesetzt und umbenannt** — Nr. 8, 9, 10, 11 und
   24, 25, 26, 27. Das sind die friedlichen Stadtbewohner: *Etwas,
   Philosophen, Wache, Geisha, Buddha, Shugenja, Wache, Frau.* Sie haben
   keinen Treffer-, Abwehr- und Schadenswert und können nicht kämpfen.
2. **Der Mönch führt eine andere Waffe:** draußen Nunchaku, in der Stadt die
   Klaue (Nr. 19). Hier stimmt die Stadttabelle mit dem Autorenzettel überein
   und die Landtabelle weicht ab.
3. **Das Tempo (`ESPD`) ist in 15 Fällen anders.** Stadtfiguren bewegen sich
   anders als dieselben Wesen im Gelände.

**Alles andere ist gleich.** Treffer, Abwehr, Erfahrung, Schaden, Farbe und
Geländebindung der 24 kämpfenden Plätze stimmen Byte für Byte mit der
Landtabelle überein. Eine Fledermaus in der Stadt ist genauso gefährlich wie
eine im Gebirge, und ein Magman mit 150 Treffer und 140 Schaden kann einem
auch zwischen den Häusern begegnen.

Der Autorenzettel `Spritedaten Stadt.TIF` lässt die Spalten `HIT`, `AC`, `EXP`
und `DAM` **leer**. Das heißt nicht „keine Kampfwerte", sondern „gegenüber der
Landtabelle unverändert" — die Autoren haben nur die Unterschiede
aufgeschrieben. 🟡 Die ausgefüllten Spalten (Tempo, Flaggen, Farbe) bestätigen
das: sie sind genau die, die sich ändern.

### Die Trennung in Menschen und Ungeheuer ✅

Damit wird auch der Stadtkennwert `FIXENEMY` verständlich
([Gegnerverhalten.md](Gegnerverhalten.md)). Er wählt über **Bit 3** der
Typnummer aus — und dieses Bit trennt die beiden Hälften sauber:

| Bit 3 | Plätze | Inhalt |
|---|---|---|
| gelöscht | 0–7, 16–23 | **Ungeheuer und Tiere** — Fledermaus, Spinne, Oger, Viper, Kopf, Uba, Behemoth, Magman, Vampir, See-Spinne, Riesen, Schlange, Rokuro Kubi, Shikome, Behemoth, Paar Augen |
| gesetzt | 8–15, 24–31 | **Menschengestalten** — Etwas, Philosophen, Wache, Geisha, Bushi, Ninja, Priester, Händler, Buddha, Shugenja, Wache, Frau, Pilger, Mörder, Mönch, Bauern |

`SETCENEMY` erzwingt das Bit (`ORA #8`) oder löscht es (`AND #$F7`):

| `FIXENEMY` | Was in der Stadt erscheint |
|---|---|
| 0 | nur **Menschengestalten** |
| 32 | nur **Ungeheuer** |
| 64 | beides |
| 96 | nichts — die Stadt bleibt friedlich |

Jede Stadt wählt damit ihren Charakter: ein stilles Dorf voller Bauern und
Mönche, eine von Ungeziefer heimgesuchte Ruine, oder beides zugleich. Und
selbst in einer reinen „Menschenstadt" laufen Ninja, Mörder und Bushi mit
vollen Kampfwerten herum — nur acht der sechzehn Menschengestalten sind
harmlos.

---

## 8b. Die Namen stammen aus den Spieldaten ✅

Bis Sitzung 19 kamen unsere Gegnernamen aus den Dateinamen in
`Referenzen/landsprites/` und waren als **🟡 nicht quelltextbelegt**
gekennzeichnet. Das ist erledigt: Die Namen stehen in demselben Block wie die
Werte, ab `ENAMERAM` (`$7D00`).

Sie sind verschlüsselt. `PRSTRING` in `PROCS.asm` gibt jedes Byte mit
`EOR #38 / EOR #105` aus — zusammen **XOR 79**. Bit 7 des gespeicherten Bytes
markiert das **letzte Zeichen** eines Namens; `GETSTRING` zählt daran die
Namen ab. Das Ergebnis liegt im Zeichensatz des Spiels, in dem `@` für Ä, `[`
für Ö und `\` für ß steht.

Acht unserer Namen waren falsch:

| Nr. | bisher (geraten) | laut Spieldaten |
|---|---|---|
| 11 | Dargon / Drache | **Drachen** |
| 17 | Weiße Spinne | **See-Spinne** |
| 18 | Riese | **Riesen** |
| 20 | Kopf | **Rokuro Kubi** |
| 23 | Fliegende Augen | **Paar Augen** |
| 25 | Seeschlange | **See-Wurm** |
| 26 | Schwarze Wolke | **Wolke** |
| 31 | Bauer | **Bauern** |

**Rokuro Kubi** ist ein japanischer Yōkai, dessen Kopf sich vom Rumpf löst und
umherschwebt — das erklärt die Kachel, die wir „Kopf" genannt hatten, und
bestätigt sie zugleich für Nr. 4, die wirklich `KOPF` heißt.

Die Mehrzahlformen (*Drachen, Riesen, Bauern, Philosophen*) sind Absicht: Zu
jedem Namen gehört in `ENAMEDAT` (`$7DE0`) ein Byte, dessen Bits 2–7 den
**Artikel** davor auswählen und dessen Bits 0–1 den Text bestimmen, der
erscheint, wenn man das Wesen anzusprechen versucht. Der Name allein ist also
nur ein Teil der Ausgabe.

`Werkzeuge/export.py` entschlüsselt die Namen jetzt bei jedem Lauf, statt sie
aus einer Liste zu nehmen.

---

## 9. Was das für die Neuimplementierung bedeutet

**Das Kampfsystem ist vollständig rekonstruiert.** Alle Formeln und sämtliche
Wertetabellen liegen vor. Fragen A1, A2, A3 und A15 sind damit beantwortet.

Drei Punkte verdienen bei der Umsetzung besondere Aufmerksamkeit:

1. **`GHRANDOM` muss genau nachgebildet werden.** Die Verzerrung zugunsten des
   Höchstwertes ist kein Fehler, sondern prägt die Balance.
2. **Die beiden Trefferpunkt-Welten** (Spieler mit 1/256-Auflösung, Gegner
   ganzzahlig) dürfen nicht vereinheitlicht werden.
3. **Die Waffenkenntnis ist der stärkste Hebel** im System. Wer sie beim
   Ausbalancieren anfasst, verändert das Spiel grundlegend.

Seit Sitzung 19 sind A9, A19, A20 und A38 beantwortet. Offen bleibt der
Schaden durch Geschosse.

## Der Kampf schreibt nichts ✅

**Sitzung 22, beim Anschalten des Kampfes.** In `TEXTE.asm` gibt es keine
einzige Trefferzeile. Kein „daneben", kein „getroffen", kein „der Bushi
fällt". Eine Suche über `TREFFER`, `DANEBEN`, `VERFEHLT` und `GETROFFEN`
findet im ganzen Quelltext nichts.

Was statt dessen geschieht:

```asm
GETDAMA    LDA RANDOM
           CMP #245
           BCS GETDAMB        ; rund vier Prozent: sofort tot
           LDA SMHPTS,Y
           SEC
           SBC A
           STA SMHPTS,Y
           BCC GETDAMB
GETDAMX    RTS
```

Der Gegner verliert Trefferpunkte, und wenn er fällt, schaltet
`SPRITEOFF` sein Sprite aus — **er verschwindet einfach**. Trifft es den
Spieler, setzt `CALCDAM` nur `BALKENFLG`, und der Trefferpunktbalken wird
neu gezeichnet; unter null geht es nach `GAMEEND #2`, „IHR SEID IM KAMPF
VERSTORBEN."

Man **sieht** den Kampf also und **hört** ihn, aber man liest ihn nicht.
Nur Anfang und Ende haben Text, und beide sind kurz: `ICON1TXT` nennt die
Gegner, `ICON2TXT` den Lohn.

### Jede Waffe klingt anders

`SHOTSND EQU SHOTDAT+80` — zwanzig Bytes, eines je Waffe, und sie decken
sich genau mit den Namen:

| Klang | Nr. | Waffen |
|---|---|---|
| `HIEB` | 0 | Bo-Stab, Nunchaku, Sasumata — was stumpf ist |
| `KLING` | 1 | Tanto, Kama, Katana — was schneidet |
| `SHURIKEN` | 2 | Shuriken |
| `PFEIL` | 3 | Han-Kyu |

`SETHIT` holt für den Gegner denselben Wert über `SMWEAPON AND 31`: Auch
ein Tiger „führt" eine Waffe aus derselben Tabelle, und sie bestimmt, wie
sein Angriff klingt.

Das erklärt, warum die Autoren vier Kampfklänge brauchten, wo einer
gereicht hätte. Der Klang **ist** die Rückmeldung.

### Der Beginn: `ICON1`

Der erste Druck auf „Angreifen" macht **alle** Umstehenden feindselig
(`ORA #64`), setzt Erfahrungs- und Beutezähler auf null und nennt die
Gegner beim Namen. `ATTACKFLG` hält danach ihre **Anzahl**, nicht bloß
ein Ja.

Steht keiner da, hängt das Spiel `NTEXTTXT` Stück 19 an seinen eigenen
Kopf — „IHR KÄMPFT MIT" + „ NIEMANDEM" — und spart sich damit einen
eigenen Text. Dieselbe Sparsamkeit wie bei `DOORSTAT` in `TIMESET`.

### Das Ende: `ICON2`, und das Gold nur zu Fuß

Erst beim Verlassen des Kampfes gibt es Lohn. Wer wegläuft, bekommt
nichts — die Zähler sind bis dahin nur Zähler.

Und das Gold gibt es **nur zu Fuß**:

```asm
           LDA SHAPE
           BNE ICON2C         ; zu Pferd oder zu Schiff: kein Gold
           LDA PLRTRCTR
           JSR GOLDZU
```

Wer vom Pferd aus kämpft, plündert nicht. Die Erfahrung bleibt in jedem
Fall. Das ist keine Strafe, sondern eine Beobachtung über das Absteigen:
Man kann nicht gleichzeitig reiten und sich bücken.

## `SETATTACK`: wo die Kampfzauber angreifen ✅

**Sitzung 22, und damit ist A35 ganz beantwortet.** `SETATTACK` entscheidet
für jeden Gegner, ob er zuschlägt oder sich bewegt. Zwei der zehn Sprüche
greifen genau hier ein — und jeder tut es mit **einem einzigen Byte**.

```asm
SETATTACK  LDA JOBDIRCTR
           CMP #4
           BCC SETATTB
           LDA FEARFLG
           BNE SETATTA        ; Furcht: gar nicht erst prüfen
           LDA MIRRORFLG
           JSR SPRBITPOS      ; wo steht das Ziel?
           STX ISATTPOSX
           STY ISATTPOSY
           ...
           JSR ATTACKCHK      ; nah genug? dann zuschlagen
           BCC SETATTA
           RTS
SETATTA    LDA RANDOM
           AND #1
           STA SETATTFLG      ; sonst: Zufallsrichtung
...
SETATTD    ...
           EOR FEARFLG        ; Furcht kehrt die Richtung um
           STA MOMJOB
```

### `MIRRORFLG` ist kein Schalter, sondern ein Zeiger

Das Byte wird an `SPRBITPOS` übergeben und sagt, **welches Sprite das Ziel
ist**. Im Normalfall steht dort 0 — die Spielfigur. Nach *Mosha* steht dort
**4**, und das ist das Trugbild, das `SPELL7` an die Stelle setzt, auf der
die Figur gerade steht. Von da an laufen alle Gegner dorthin.

Eine elegante Lösung: Kein Gegner weiß etwas von einem Zauber, keiner
bekommt ein neues Verhalten. Es wird nur das Ziel umgehängt.

Das Trugbild hält bis zur vollen Stunde (`SPELLSOFF`) — **oder bis zum
eigenen Hieb**:

```asm
PLRHIT     LDX #255
           STX SMFIXPERS+4    ; das Sprite aus
           INX
           STX MIRRORFLG      ; und das Ziel zurück auf die Figur
```

Wer selbst angreift, gibt seine Deckung auf. Der Spruch schützt nur, solange
man sich still verhält.

### `FEARFLG` wirkt zweimal

Erst springt die Prüfung ganz über den Angriff hinweg — ein verängstigter
Gegner schlägt nicht zu. Dann dreht das `EOR FEARFLG` am Ende die
Bewegungsrichtung: Er läuft fort statt heran.

Zwei Wirkungen aus einem Byte, und beide fallen beim Lesen fast nicht auf.

### Die vier Kampfzauber nebeneinander

| Spruch | Was er tut | Wo es steht |
|---|---|---|
| *Kamban* (3) | Schild: fängt den Hieb ab, ehe er gerechnet wird | `SPELL3` |
| *Mukeru* (6) | kippt die Gesinnung der Gegner 1–3 (`EOR #64`) — **nur außerhalb** von Kampf und Stadt | `SPELL6` |
| *Mosha* (7) | Trugbild, auf das die Gegner zulaufen | `SPELL7`, `SETATTACK` |
| *Kyofu* (8) | Furcht: kein Angriff, Flucht | `SPELL8`, `SETATTACK` |

*Mukeru* ist der einzige, den man **nicht** im Kampf wirken kann (`LDA
ATTACKFLG / ORA MAPFLG / BNE SPELL5C`). Das ergibt Sinn: Wer schon
angegriffen hat, kann sich die Freundschaft nicht zurückzaubern.

## Der Kampfplatz ✅

Das Handbuch beschreibt es so: Im Kampf löst sich die Figur aus der
Bildmitte und läuft frei über eine Fläche von der Größe des
Aktionsbereichs; das Bild scrollt nicht mehr. Im Quelltext hängt das an
**einer einzigen Verzweigung**:

```asm
MAPMOVE2  JSR PLSPRANI
          LDA ATTACKFLG
          BEQ MAPMOVE2A    ; kein Kampf: die Karte scrollen
          JMP ATTCKMOVE    ; Kampf: statt dessen das Sprite bewegen
```

`ATTCKMOVE` rührt die Karte nicht an. Es zählt die Sprite-Koordinaten
`V1+3` und `V1+4` hoch und herunter, in vier kurzen Routinen:

```asm
ATTMOV1   DEC V1+4     ; nach oben
ATTMOV2   INC V1+4     ; nach unten
ATTMOV3   DEC V1+3     ; nach links  (mit dem X-Hi-Bit in V1+1)
ATTMOV4   INC V1+3     ; nach rechts
```

### Wo die Figur steht

`ATTACKZEI` liegt auf $70, `ATTACKSPA` gleich dahinter auf $71 — kein
Zufall: `SMAPCTRIN` greift beide mit demselben indizierten Zugriff ab,
`LDA ATTACKZEI,Y` mit Y = Richtung >> 1.

Gezählt wird in **halben Feldern**, wie bei den Personendaten. Die
Ruhelage setzt `SETPLRSPR`:

```asm
SETPLRSPR LDA #0
          STA ATTACKFLG
          LDA #18
          STA ATTACKSPA
          LDA #6
          STA ATTACKZEI
```

Achtzehn halbe Spalten sind neun ganze, sechs halbe Zeilen sind drei —
genau der Platz, auf dem die Figur auch außerhalb des Kampfes steht.

### Warum die Figur drei Punkte neben allen anderen sitzt ✅

`SETPLRSPR` setzt nicht nur die Ruhelage, sondern auch die Spritestelle
selbst — als feste Zahl:

```asm
SETPLRSPR LDA #175
          STA V1+3
          LDA #102
          STA V1+4
```

Alle anderen Sprites holen ihre Stelle dagegen aus zwei Tabellen:

```asm
SEPOSDTY  DAT 19,35,51,67,83,99,115,131,147,163,179
SEPOSDTXL DAT 12,28,44,60,76,92,108,124,140,156,172,188,...
```

`SPRORIGIN` setzt den Ursprung eine Kachel links und zwei über die linke
obere Fensterecke; ein Gegner auf der Kachel der Figur bekommt damit den
Tabelleneintrag 10 beziehungsweise 5, also **(172, 99)**. Die Figur
bekommt **(175, 102)**: drei Punkte weiter rechts und drei tiefer.

Das ist keine Schlamperei, sondern eine Berichtigung. Das Bild der Figur
füllt nur die Spalten 0 bis 17 ihres 24 Punkte breiten Sprites — es
liegt um drei Punkte links aus der Mitte. Die drei Punkte holen das
zurück, und erst damit steht sie mittig auf ihrer Kachel. Die
Gegnerbilder füllen ihr Sprite mittig aus und brauchen nichts.

Man sieht es der Figur **von vorn und von hinten** an, weil diese beiden
Bilder in sich seitengleich sind: Ohne die Berichtigung stehen sie
sichtbar zu weit links. Von der Seite fällt es kaum auf, weil ein
Seitenbild ohnehin unsymmetrisch ist.

⚠️ Waagerecht bleibt eine Unstimmigkeit: Dieselbe Rechnung setzt die
Gegner acht Punkte weiter rechts, als wir sie zeichnen — siehe
[A42](Offene-Fragen.md). Senkrecht trifft sie auf den Punkt.

### Die Waffe hängt am Schützen, nicht am Raster ✅

`WEAPONON` legt das Geschoß an, und es nimmt dafür nicht die Kachel des
Schützen, sondern dessen **Spritekoordinate**:

```asm
WEAPONON0 LDA V1+3,Y
          STA V1+11,Y      ; dieselbe Spalte
          LDA V1+4,Y
          SEC
          SBC #16
          STA V1+12,Y      ; genau sechzehn Punkte darüber
          LDA SMXPOS,X
          STA SMXPOS+4,X
          LDA SMYPOS,X
          SEC
          SBC #1
          AND #63
          STA SMYPOS+4,X   ; und eine Kachel für die Trefferprüfung
```

Das Original führt also **zwei** Stellen nebeneinander: das Sprite, das
punktgenau am Schützen hängt, und `SMXPOS+4`/`SMYPOS+4`, die gerundete
Kachel, mit der getroffen wird. Wer zwischen zwei Feldern steht, wirft
trotzdem von sich selbst aus — das Sprite weiß nichts vom Kachelraster.

### Was den Kampf schwer macht ✅

Zwei Bremsen, beide leicht zu übersehen, und zusammen bestimmen sie den
ganzen Schwierigkeitsgrad.

**Erstens: Ein Hieb wird genau einmal gerechnet.** Das Waffensprite
bleibt nach dem Zuschlagen liegen, aber es trägt ein Merkbit:

```asm
PLRHITCHK       BIT SMFIXPERS+4
                BMI PLRHITCHD     ; Bit 7: gar keine Waffe da
                BVS PLRHITCHD     ; Bit 6: hat schon beruehrt
...
PLRHITCHC       LDY AKTSPRITE
                LDA SMFIXPERS+4
                ORA #64           ; und ab jetzt nie wieder
                STA SMFIXPERS+4
                LDX #0
                JSR GETHIT
```

Gesetzt wird das Bit bei der **Berührung**, nicht erst beim Treffer: Wer
danebenhaut, hat seinen Hieb ebenso verbraucht. Die Fernwaffe geht
danach sofort vom Platz (`LDA SMCOL+4 / BMI PLRHITCHE`), die
Nahkampfwaffe bleibt liegen und richtet nichts mehr aus. `KOLL1EXE` tut
auf der Gegenseite genau dasselbe.

**Zweitens: Wer zuschlägt, steht danach wehrlos da.** Das steht ganz oben
in `PLAYER`, vor allem anderen:

```asm
PLAYER          JSR CLOCK
                JSR LIGHTCHK
                JSR SHIPCHK
                JSR PLRHITCHK
                LDA PLRHITCTR
                BEQ PLAYERE
                JMP KOLLISION     ; und zurueck: kein Joystick, kein Zug
```

Solange `PLRHITCTR` läuft, kommt die Hauptschleife weder zu `JOYSTICK`
noch zu `MAPMOVE` noch zu einem zweiten `PLRHIT`. Wie lange das ist,
sagt `PLRHITCHD`: Es zählt 25 Durchläufe ab und wartet in jedem einen
CIA-Zeitgeber ab, den `MAINTIMER` mit $8080 = 32896 Takten lädt. Bei
985248 Hz sind das 33,4 Millisekunden je Durchlauf und **835
Millisekunden** für den ganzen Hieb.

Die Gegner trifft das nicht: `ENEMY` hängt im Rasterinterrupt und zieht
weiter, und `KOLLISION` wird in derselben Schleife weiter aufgerufen.
Jeder Hieb ist also eine Wette — man kauft einen Angriff mit einer
knappen Sekunde Wehrlosigkeit.

#### Was das in Zahlen heißt

Startcharakter aus `chardat.beginner` (STR 8, BEW 5, TRE 8, keine
Rüstung, keine Waffenkenntnis), gemessen über je 20 000 Kämpfe:

| Gegner | TP | AC | Trefferquote | Hiebe | Dauer |
|---|---|---|---|---|---|
| Fledermaus | 6 | 30 | 47 % | 6 | 5 s |
| Spinne | 8 | 25 | 47 % | 8 | 7 s |
| Viper | 10 | 80 | 12 % | 39 | 33 s |
| Oger | 18 | 130 | 6 % | 128 | 107 s |
| Drachen | 50 | 240 | 6 % | 254 | 212 s |

Und was dieselben Gegner anrichten, während man das versucht:

| Gegner | Trefferquote | TRE je Treffer | Treffer bis zum Tod |
|---|---|---|---|
| Fledermaus | 82 % | 0,23 | 42 |
| Viper | 88 % | 0,39 | 23 |
| Oger | 91 % | 0,63 | 14 |
| Drachen | 93 % | 1,72 | 5 |

Der Tanto ist damit genau das, was er sein soll: Er reicht für
Fledermäuse und Spinnen und für nichts darüber. Wer eine Viper angeht,
braucht eine halbe Minute und steckt in dieser Zeit mehr ein, als er
aushält.

#### Der Zweikampf, beide Uhren zugleich ✅

Die beiden Tabellen oben zählen jede Seite für sich. Erst zusammen mit
dem Takt der Gegner wird daraus ein Ausgang. Der Spieler schlägt alle
0,835 Sekunden, jeder Gegner in seinem eigenen Rhythmus aus `ESPD`
(siehe [Gegnerverhalten.md](Gegnerverhalten.md), Abschnitt 4c);
je 5000 Zweikämpfe bis zum Tod einer Seite:

| Gegner | TP | Hieb des Gegners | Sieg mit Tanto | Sieg mit Katana |
|---|---|---|---|---|
| Fledermaus | 6 | 1,04 s | 100 % | 100 % |
| Spinne | 8 | 1,04 s | 100 % | 100 % |
| Viper | 10 | 1,50 s | 61 % | 99,9 % |
| Ninja | 15 | **0,56 s** | 8 % | 67 % |
| Bushi | 15 | 1,50 s | 12 % | 91 % |
| Oger | 18 | 2,52 s | 9 % | 82 % |
| Behemoth | 25 | 1,52 s | 9 % | 51 % |
| Magman | 35 | 1,68 s | 4 % | 8 % |
| Drachen | 50 | 2,90 s | 4 % | 7 % |

Die wenigen Siege gegen Magman und Drachen sind keine Kämpfe, sondern
Glücksfälle: Sie fallen nach wenigen Sekunden, und das kann nur der
kritische Treffer aus `GETDAMAGE` gewesen sein (`CMP #245`, rund 4 % je
Hieb). Wer sich auf ihn verlässt, verliert in 96 von 100 Fällen.

Bemerkenswert ist der **Ninja**: Er hat weniger Trefferpunkte als ein
Oger und einen viel schlechteren Abwehrwert, ist aber der gefährlichere
Gegner — weil er schneller zuschlägt, als der Spieler es kann.

### Wie weit sie kommt

```asm
PLPOSCMP  BCS PLPCMPIN
          LDA ATTACKFLG
          BEQ PLPOSCMPA    ; kein Kampf: die gewöhnliche Prüfung
          LDA PLRDIR
          TAY
          LSR
          TAX
          LDA ATTACKZEI,X
          CMP PLPOSCDAT,Y
          BEQ PLPOSCMPX    ; am Rand: der Schritt fällt aus

PLPOSCDAT DAT 0,11,0,36
```

Die vier Zahlen sind die Grenzen in der Reihenfolge der Richtungen:
oben 0, unten 11, links 0, rechts 36. Der Kampfplatz mißt also **37 mal
12 halbe Felder**, in ganzen gerechnet 18,5 mal 6 — und das Kartenfenster
zeigt 20 mal 6,5 Kacheln. Die Fläche ist der Aktionsbereich, wie das
Handbuch sagt.

### Die Rückkehr

Ist der Kampf vorbei, geht die Figur von selbst in die Mitte zurück:

```asm
ATTCKEND   LDA #1
           STA CNTRLFLG      ; von hier an steuert der Rechner
           ...
ATTCKENDA  LDX #1
           LDA ATTACKZEI
           CMP #6
           BEQ ATTCKENDB     ; Zeile stimmt: jetzt die Spalte
           BCC ATTENDEXE     ; darüber: nach unten
ATTCKENDC  INX
           JMP ATTENDEXE     ; darunter: nach oben

ATTCKENDB  LDX #3
           LDA ATTACKSPA
           CMP #18
           BEQ ATTCKENDX     ; angekommen
           BCC ATTENDEXE     ; links davon: nach rechts
           BCS ATTCKENDC     ; rechts davon: nach links
```

Erst die Zeile, dann die Spalte, und der Spieler sieht dabei zu —
`CNTRLFLG` nimmt ihm die Steuerung ab. Dasselbe Flag fragt `MAPMOVEC`
ab und überspringt den Schrittklang: Der Rückweg ist stumm.

### Wo die Figur auf der Karte steht

Weil die Karte stillsteht, ist die Heldenposition nicht mehr die Stelle,
an der die Figur zu sehen ist. `PLRHIT` rechnet sie aus:

```asm
LDA MAPCX128
CLC
ADC ATTACKSPA
LSR              ; halbe Felder, also durch zwei
AND #63
STA SMXPOS
```

`MAPCX128` ist die Fensterecke, das `LSR` macht aus halben Feldern ganze.
In der Ruhelage kommt dabei wieder genau die Heldenposition heraus: Ecke
plus neun ist die Mitte. Treffer und Gegnerzüge müssen mit dieser
gerechneten Stelle arbeiten, nicht mit der gespeicherten.

## Der Trefferblitz ✅

In der Schriftrolle steht während des Kampfes nichts — kein „getroffen",
kein „daneben". Daß ein Hieb gesessen hat, **sieht** man: Das getroffene
Sprite wechselt rasch die Farbe, einmal durch die Palette, bis es wieder
bei seiner eigenen ankommt.

```asm
HITIRQ    LDA HITIRQFLG
          BEQ HITIRQX
          LDX #7
          STA IA
HITIRQA   ASL IA              ; Bit für Bit durch die acht Sprites
          BCC HITIRQB
          JSR HITIRQ1
HITIRQB   DEX
          BPL HITIRQA

HITIRQ1   INC V1+19,X         ; eine Farbe weiter
          LDA V1+19,X
          AND #15
          STA IB
          LDA SMCOL,X         ; die eigene Farbe des Sprites
          AND #15
          CMP IB
          BNE HITIRQ1X        ; noch nicht dort: weiterzählen
          LDA ZWEIERPOT,X
          EOR #255
          AND HITIRQFLG
          STA HITIRQFLG       ; angekommen: das Bit löschen
```

Der Blitz endet von selbst, und zwar genau dann, wenn die Farbe einmal
herum ist: sechzehn Rahmen, rund 320 Millisekunden. Dieselbe Technik wie
beim Flackern der magischen Waffe (`MEQUIPIRQ`), nur einmalig statt
immerfort.

`HITIRQFLG` ist eine Bitmaske über die acht Sprites — **Bit 0 ist der
Spieler**, die übrigen sind die Gegner. Gesetzt wird sie an zwei Stellen:

```asm
GETHITYES LDA ZWEIERPOT,Y     ; Y ist OPFER: 0 der Spieler, sonst Gegner
          ORA HITIRQFLG
          STA HITIRQFLG

CALCABI   ...
          CPX #3              ; die Trefferpunkte sinken
          BNE CALCAMI
          LDA #1              ; also blitzt der Spieler
          ORA HITIRQFLG
```

## Was im Kampf **nicht** anders ist

Zwei Dinge gelten weiter, obwohl die Karte stillsteht.

**Das Gelände.** Die Grenzprüfung in `PLPOSCMP` endet nicht mit einem
Sprung zurück, sondern **fällt durch**:

```asm
          LDA ATTACKZEI,X
          CMP PLPOSCDAT,Y
          BEQ PLPOSCMPX    ; am Rand: Schluss
;                          ; sonst faellt es durch zu
PLPOSCMPA LDA PLKOLLFL     ; der gewoehnlichen Pruefung
```

Wer kämpft, geht also so wenig über Berge und Wasser wie sonst.

**Der Schatten.** `SHADERGT` rechnet nicht gegen feste Werte, sondern
gegen den Kampfversatz:

```asm
           CPY ATTACKSPA
SHADERGTA  CPX ATTACKZEI
```

Der Schatten geht demnach von der Stelle aus, an der die Figur gerade
wirklich steht, nicht von der Bildmitte.

## Die Rückkehr: nicht die Figur läuft, die Welt wandert

Das ist der feine Punkt, den man beim ersten Lesen übersieht.
`ATTCKEND` setzt ganz am Anfang `ATTACKFLG` auf null — damit nimmt
`MAPMOVE2` wieder den gewöhnlichen Zweig und **scrollt**. Und genau das
ruft die Rückkehr auf:

```asm
ATTENDEXE  JSR PLAYERB       ; ein Schritt, also ein Scrollvorgang
           LDA SCROLLFL
           BPL ATTENDEXE     ; warten, bis er durch ist
           LDA PLRDIR
           EOR #1            ; die Richtung umdrehen
           STA PLRDIR
           JSR SMAPCTRIN     ; und ATTACKSPA/ZEI gegenläufig zählen
           JMP ATTCKENDA
```

Die Karte wandert in die eine Richtung, der Kampfversatz in die andere.
Unterm Strich bleibt die Figur auf dem Schirm stehen, und die Welt
schiebt sich unter ihr zurecht, bis die Figur rechnerisch wieder in der
Mitte steht. Sie läuft also **nicht** zurück — das Spielfeld kommt zu ihr.
