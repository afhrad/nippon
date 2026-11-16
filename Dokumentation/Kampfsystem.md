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

Das entspricht `EDAM / 128` angezeigten Trefferpunkten. Ein Wert von 172
(Fledermaus) sind also rund **1,34 Trefferpunkte**.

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
| 18 | Klaue | 6 | 15 | |
| 19 | **Hände** | 1 | 0 | |

Fernwaffen nutzen **Beweglichkeit statt Stärke** als Grundwert. Nr. 16–19 sind
Sonderwaffen: feste Kenntnis 3, keine Abnutzung, nicht beim Händler erhältlich.

Bloße Hände haben Trefferwert 0 — der Angriffswert besteht dann nur aus der Stärke.
Das deckt sich mit der Aussage des Handbuchs, jede Waffe sei besser als die Hände.

---

## 8. Die 32 Gegnerarten ✅

Werte aus `EHPTS` (`$7540`) und `EDATRAM` (`$7C00`) im Spiel-Binary. Die Namen
stammen aus den Dateinamen in `Referenzen/landsprites/` und `townsprites/` und sind
damit **🟡 nicht quelltextbelegt**.

| Nr. | Gegner | TP | Waffe | Treffer | Abwehr | Erf. | Schaden |
|---|---|---|---|---|---|---|---|
| 0 | Fledermaus | 6 | Klaue | 20 | 10 | 35 | 172 |
| 1 | Spinne | 8 | Klaue | 40 | 15 | 25 | 11 |
| 2 | Oger | 18 | Bo-Stab | 80 | 35 | 15 | 41 |
| 3 | Viper | 10 | Klaue | 30 | 20 | 25 | 5 |
| 4 | Kopf | 20 | Tanto | 60 | 45 | 20 | 40 |
| 5 | Uba | 10 | Nunchaku | 50 | 25 | 20 | 14 |
| 6 | Behemoth | 25 | Katana | 70 | 30 | 30 | 7 |
| 7 | Magman | 35 | Feuerball | 120 | 15 | 40 | 34 |
| 8 | Tengu | 35 | Shuriken | 100 | 40 | 35 | 143 |
| 9 | Wani | 30 | Hände | 80 | 80 | 25 | 46 |
| 10 | (unbenannt) | 40 | Kama | 100 | 100 | 60 | 96 |
| 11 | Dargon | 50 | Feuerball | 150 | 50 | 50 | 130 |
| 12 | Bushi | 15 | Katana | 80 | 30 | 30 | 11 |
| 13 | Ninja | 15 | Shuriken | 40 | 25 | 25 | 38 |
| 14 | Priester | 10 | Bo-Stab | 70 | 20 | 20 | 9 |
| 15 | Händler | 5 | Tanto | 50 | 20 | 20 | 3 |
| 16 | Vampir | 8 | Klaue | 20 | 10 | 35 | 207 |
| 17 | Weiße Spinne | 10 | Klaue | 40 | 15 | 25 | 6 |
| 18 | Riese | 20 | Ono | 50 | 35 | 15 | 8 |
| 19 | Schlange | 12 | Klaue | 30 | 20 | 25 | 2 |
| 20 | Kopf | 20 | Tanto | 60 | 45 | 20 | 8 |
| 21 | Shikome | 12 | Shuriken | 50 | 25 | 20 | 5 |
| 22 | Behemoth | 25 | Katana | 70 | 30 | 30 | 7 |
| 23 | Fliegende Augen | 45 | Hände | 120 | 50 | 40 | 64 |
| 24 | Harpie | 40 | Yari | 80 | 30 | 30 | 138 |
| 25 | Seeschlange | 35 | Hände | 80 | 80 | 25 | 5 |
| 26 | Wolke | 50 | Katana | 100 | 70 | 50 | 64 |
| 27 | **Tatsu** | **60** | Feuerball | **180** | 70 | **70** | 130 |
| 28 | Pilger | 15 | Sasumata | 60 | 25 | 25 | 1 |
| 29 | Mörder | 10 | Tanto | 40 | 45 | 35 | 107 |
| 30 | Mönch | 12 | Hände | 100 | 60 | 60 | 9 |
| 31 | Bauer | 8 | Nunchaku | 40 | 20 | 20 | 7 |

**Tatsu (Nr. 27)** ist in jeder Hinsicht der stärkste Gegner — vermutlich der Drache.

Die Waffennummern enthalten in den oberen Bits Zusatzmerkmale; der Code wertet nur
`& 31` aus.

Auffällig und 🟡 noch nicht verstanden: Die Schadenswerte folgen keiner erkennbaren
Ordnung. Eine Fledermaus (172 ≈ 1,34 TP) richtet mehr Schaden an als ein Drache
(130 ≈ 1,02 TP). Mögliche Erklärung: Gegner mit Fernwaffen verursachen ihren
eigentlichen Schaden über das Geschoss, nicht über den Nahkampfwert. Zu prüfen
(Frage A19).

In `Referenzen/landsprites/` fehlt die Nummer 10 — der zugehörige Gegner hat mit
Abwehr 100 und 60 Erfahrungspunkten durchaus Gewicht (Frage A20).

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

Offen bleiben die Fragen A19 und A20 sowie der Schaden durch Geschosse.
