# Hunger, Müdigkeit, Krankheit und Flüche

Rekonstruiert aus `SourceA/PROCS.asm`, `ICONS.asm` und `NIPPON.asm`.
Ergänzt [Kampfsystem.md](Kampfsystem.md), [Magiesystem.md](Magiesystem.md) und
[Handel.md](Handel.md).

Stand: Sitzung 5, 2026-11-16

---

## Überblick

Vier Zustände können den Charakter beeinträchtigen. Sie werden **stündlich**
geprüft und greifen unterschiedlich tief ein:

| Zustand | Zähler | Schaden je Stunde | Blockiert Heilung |
|---|---|---|---|
| Hunger | `HUNGERCTR` | **1 TRE** | ja |
| Müdigkeit | `SLEEPCTR` | kein Schaden, aber Zusammenbruch | ja |
| Krankheit | `SICKPTR` | **1 GES + 3 TRE** | ja |
| Fluch (Bit 3) | `CURSES` | kein Schaden | ja |

Jeder dieser Zustände schaltet die natürliche Heilung ab
([Magiesystem.md](Magiesystem.md), Abschnitt 5). Wer gleichzeitig hungert und
krank ist, verliert **4 Trefferpunkte je Stunde** und regeneriert nichts.

---

## 1. Hunger ✅

`HUNGERCTR` zählt stündlich herunter und gibt die verbleibenden Stunden bis zum
Hunger an.

```
Stündlich:  HUNGERCTR − 1
Bei 0:      Meldung „IHR SEID HUNGRIG"
Danach:     jede Stunde  TRE − 1
```

Nach der Warnung bleibt noch **eine Stunde Schonfrist**, dann beginnt der
Schaden. Bei höchstens 48 Trefferpunkten dauert das Verhungern also bis zu
48 Stunden.

### Nährwert der Lebensmittel ✅

Beim Essen gilt: `HUNGERCTR += Nährwert × Anzahl Rationen`, gedeckelt durch
`ENDUPTR`. Ist die Deckelung erreicht, meldet das Spiel Sättigung.

| Nahrung | Preis | Stunden je Ration | Stunden je Goldstück |
|---|---|---|---|
| Portionen Reis | 1 | 1 | **1,00** |
| Fische | 5 | 2 | 0,40 |
| Bambussprossen | 10 | 4 | 0,40 |
| Soja-Bohnen | 20 | 6 | 0,30 |
| Früchte | 30 | 8 | 0,27 |
| Honigwaben | 100 | 12 | 0,12 |

**Reis ist mit Abstand das wirtschaftlichste Essen.** Die teuren Lebensmittel
kauft man nicht wegen des Nährwerts, sondern wegen der Begrenzung auf 20
Rationen (Handbuch): Wer lange unterwegs ist, braucht Nährwert je Ration, nicht
je Goldstück. Mit 20 Honigwaben kommt man 240 Stunden weit, mit 20 Portionen Reis
nur 20.

Beginnt man zu essen, während man bereits hungert, wird der Zähler zuerst auf 0
gesetzt — **der angesammelte Hunger verfällt also nicht zugunsten des Spielers.**

---

## 2. Müdigkeit ✅

```
Stündlich:  SLEEPCTR − 1
Bei −1:     Meldung „IHR SEID MÜDE"
Bei −6:     Zusammenbruch, erzwungener Schlaf
```

**Nach der Warnung bleiben genau 6 Stunden.** Das beziffert die vage Angabe
„einige NIPPON-Stunden" aus dem Handbuch.

Schlafen ist nur möglich, wenn `SLEEPCTR < 8` ist — man kann also nicht auf
Vorrat schlafen, sondern frühestens 8 Stunden vor dem Bedarf.

Ein Schlaf dauert **6 Spielstunden**. Danach:

```
SLEEPCTR = 24      (ohne Ausdauer)
SLEEPCTR = 48      (mit Ausdauer)
```

**Sitzung 21, nachgetragen und umgesetzt.** Zwei Dinge kommen hinzu:

- Der Schlaf bringt **drei Trefferpunkte** zurück (`CALCHTP` mit 3) — aber
  nur, wenn man weder hungrig noch krank ist. `ASLEEP` prüft beides. Wer
  sich hungrig schlafen legt, erholt sich nicht.
- **Die Taverne ruft dieselbe Routine.** `SHOP13` setzt die Position auf
  den Tavernenplatz, springt nach `ICON18A` — das ist nur ein `JMP ASLEEP`
  — und füllt anschließend die Trefferpunkte ganz auf. Jedes Zimmer kostet
  also sechs Spielstunden, und die drei Punkte des Schlafs gehen in der
  vollen Heilung unter. Siehe [Handel.md](Handel.md), Abschnitt 6.

Damit ist die Fertigkeit **Ausdauer** auch erklärt: Sie ist die einzige der
fünf Sensei-Fertigkeiten, die kein Befehlssymbol freischaltet. Ihr ganzer
Nutzen sind diese 24 zusätzlichen Stunden Wachheit je Schlaf — bei 1.000
Gold und zwei Lebensjahren.

### Der Wachhund ✅

Beim Schlafen läuft je Spielstunde eine Warteschleife:

```
ohne Wachhund:  40 Durchläufe je Stunde
mit Wachhund:    4 Durchläufe je Stunde
```

**Mit Wachhund vergeht der Schlaf zehnmal schneller** — und damit sinkt die Zeit,
in der die Figur wehrlos ist, um 90 %. Das erklärt den hohen Preis von 700 Gold
und macht den Hund zu einer der lohnendsten Anschaffungen des Spiels.

---

## 3. Krankheit ✅

```
Stündlich, solange SICKPTR gesetzt:   GES − 1  und  TRE − 3
```

Krankheit ist mit Abstand der gefährlichste Zustand: Sie zehrt nicht nur an den
Trefferpunkten, sondern senkt dauerhaft die Gesundheit — und damit über
`MAXHTP = (GES + STR) / 2` auch die Obergrenze der Trefferpunkte.

### Ansteckung ✅

**Sitzung 21: Die Routine heißt `PLKOL1`** und ist damit eine der sieben
Geländewirkungen aus Frage A36 — die Ansteckungsquelle ist also kein Gegner,
sondern eine **Kachel**. Welche, sagt `ZSKOLDAT`; das bleibt offen. `PLKOL1`
warnt übrigens vorher: Sinkt der Puffer unter 10, erscheint „IHR KÖNNTET
ERKRANKEN" (`ICN5R2TXT`), und dieselbe Zeile steht im Statusbericht.

Bei Berührung einer Ansteckungsquelle:

```
Immun, wenn Artefakt-Bit 6 vorhanden
Sonst mit 25 % Wahrscheinlichkeit:  RESISTCTR − 5
Fällt RESISTCTR unter 0:            RESISTCTR = 0, Krankheit bricht aus
```

`RESISTCTR` ist also ein Puffer, der etwa **jede zwanzigste Begegnung** um 5
sinkt. Aufgefüllt wird er nur gegen Bezahlung, gedeckelt durch `RESISTPTR`:

| Quelle | Resistenz |
|---|---|
| Badehaus: Reinigung | +10 |
| Badehaus: Massage | +20 |
| Badehaus: Nacht zu zweit | +20 |
| Badehaus: Zeremonie | +100 |
| Taverne: Zimmer + Bad | +10 |

**Heilung** gibt es nur beim Heiler („genesen", 350 Gold) — oder beim Beschwörer
(„heilen", 250 Gold), wenn ein Fluch die Ursache ist.

### Die Wette in der Taverne ✅

„Zimmer + Weib" für 200 Gold hat eine Sonderrolle:

```
50 % Wahrscheinlichkeit:  RESISTCTR = 0  und  Krankheit bricht sofort aus
In jedem Fall:            + 250 Erfahrungspunkte
```

250 Erfahrungspunkte sind ein Viertel einer Charakterstufe — die mit Abstand
größte Einzelportion Erfahrung außerhalb des Kampfes. Dafür steht eine
Münzwurf-Chance auf eine Krankheit, die wiederum 350 Gold zu heilen kostet. Eine
bewusst gesetzte Risikoentscheidung.

---

## 4. Die vier Flüche ✅

Flüche fängt man sich bei **falsch beantworteten Rätseln** ein. Das Spiel wählt
zufällig einen noch freien der vier Flüche. Sind bereits alle vier aktiv,
passiert nichts weiter.

Die vier Dienste des **Beschwörers** entsprechen genau den vier Flüchen — die
Namen der Dienste sagen, welchen sie aufheben:

| Bit | Fluch | Wirkung | Heilung | Preis |
|---|---|---|---|---|
| 0 | **Verfolger** | Ein fester Gegner jagt den Spieler über die Weltkarte. | „frei sein" | 200 |
| 1 | **Stummheit** | Gespräche sind unmöglich. | „sprechen" | 100 |
| 2 | **Unlesbare Schrift** | Ein entstellter Zeichensatz wird geladen. | „lesen" | 300 |
| 3 | **Siechtum** | Keine Magie-Regeneration, keine natürliche Heilung, der Heiler versagt. | „heilen" | 250 |

### Der Verfolger ✅

Beim Fluch wird `CURSETYP` je nach Charakterstufe gesetzt:

| Stufe | 0 | 1 | 2 | ab 3 |
|---|---|---|---|---|
| Gegner | **Riese** (18) | **Behemoth** (22) | **Harpie** (24) | **Tatsu** (27) |

Beim Laden der Karte wird dieser Gegner fest eingesetzt. **Je weiter der Spieler
ist, desto schlimmer der Verfolger** — ab Stufe 3 ist es Tatsu, der stärkste
Gegner des Spiels ([Kampfsystem.md](Kampfsystem.md)).

### Zwei durchdachte Details

**Die Stummheit sperrt nicht ihre eigene Heilung.** Der Code macht genau eine
Ausnahme: Mit dem Beschwörer (Händlertyp 8) darf man auch als Stummer sprechen.
Ohne diese Ausnahme wäre der Fluch nicht heilbar — eine Sackgasse, die bewusst
vermieden wurde.

**Die unlesbare Schrift ist japanisch.** Der Zettel der Autoren nennt den
Zeichensatz auf Spur 34, Sektor 9 „ZS lower jap." und den auf Sektor 8
„ZS lower nrm." — der Fluch ersetzt also die lateinische Schrift durch eine
japanische, er entstellt sie nicht. `CURSELOAD` schaltet zwischen beiden um:
Händler 14 belegt mit dem Fluch und lädt 34/9, Händler 8 löst ihn und lädt 34/8
zurück.

**Berichtigung (Sitzung 20):** Hier stand, der Fluch wirke „bis zum Spielende"
und werde „sogar beim Abspann geladen". Das stimmt nicht. `GAMEENDIN` lädt
**34/8**, also den *normalen* Zeichensatz:

```asm
GAMEENDIN       LDA CURSES
                AND #4
                BEQ GAMEENDB
                LDA #34
                LDY #8        ; ZS lower nrm.
```

Das Spielende **hebt den Fluch auf**. Und weil das erst nach der Textausgabe
geschieht, aber vor `WAITSTICK`, steht die Schlußnachricht bereits im
Bildschirmspeicher, wenn der Zeichensatz getauscht wird: Der verfluchte Spieler
sieht zuerst unverständliche Zeichen und kann sie im nächsten Augenblick lesen.
Beim Laden von Stadt und Karte wirkt der Fluch dagegen wirklich — dort lädt
`CITYLOAD` und `MAPLOADB` den japanischen Satz.

---

## 5. Verschleiß von Ausrüstungsgegenständen ✅

Unabhängig von der Abnutzung im Kampf verschleißen drei Gegenstände von selbst.
Alle mit derselben Wahrscheinlichkeit von **16/256, also 1/16 je Prüfung**:

| Gegenstand | Prüfung | Folge |
|---|---|---|
| **Sack** | täglich | Geht der **letzte** Sack verloren, ist **der gesamte Nahrungsvorrat weg**. |
| **Uhr** | täglich | Die Uhr ist dahin, Symbol 15 fällt aus. |
| **Wachhund** | monatlich und jährlich | Der Hund läuft weg, Schlafen wird wieder gefährlich. |

Ein Sack kostet 10 Gold, der Verlust kann 2.000 Gold Honigwaben vernichten. Wer
reist, sollte Säcke im Dutzend kaufen — eine stille Lehre, die das Spiel nirgends
ausspricht.

---

## 5a. Schaden durch das Gelände 🟡

Das Handbuch nennt einen Mechanismus, der bisher nirgends erfasst war:

> „... es gibt Situationen, in denen das weitere Vordringen viel Kraft kostet.
> Mit jedem Schritt wird dann eine bestimmte ‚Menge' Stärke verbraucht. ... Oft
> geht ein Verlust an Stärke einher mit einer gesundheitlichen Verschlechterung."

Und weiter, zu Sumpf- und Lavafeldern: sie seien „zwar begehbar, aber
körperlichen Schaden verursachend, der schnell zum Tode führen kann."

**Im Quelltext gefunden** (Sitzung 19): Das Gelände wirkt nicht über die
Stundenprüfung, sondern **positionsabhängig**. `MAIN` ruft alle zehn Durchläufe
`PLPOSCMP` auf; dort ordnet `PLPOSC1` jeder Kachel über die untere Hälfte von
`ZSKOLDAT` eine **Wirkungsklasse 0–7** zu und springt über `PLPOSDAT` in eine von
sieben Routinen:

```
PLPOSDAT  DAT PLPOSC1X,PLKOL0,PLKOL1,PLKOL2,PLKOL3,PLKOL4,PLKOL5,PLKOL6
```

Klasse 0 tut nichts, die Klassen 1 bis 7 führen nach `PLKOL0` bis `PLKOL6`.

**Entschlüsselt ist bisher nur `PLKOL0`** — und das ist genau der im Handbuch
beschriebene Kraftverbrauch. Er greift **nur zu Fuß** (`SHAPE = 0`) und nur, wenn
**beide Kachelhälften** Bit 6 tragen (das Bit „unpassierbar" aus
[Gegnerverhalten.md](Gegnerverhalten.md)):

| Wert | Änderung je Prüfung |
|---|---|
| Stärke (`CALCABI` Index 0) | **−2** |
| Gesundheit (Index 2) | **−2** |
| Trefferpunkte (Index 3) | **−1** |

Damit ist auch die Beobachtung des Handbuchs belegt, Stärkeverlust gehe „oft mit
einer gesundheitlichen Verschlechterung einher" — es sind dieselben drei Zeilen
Code. Der Abzug auf die Trefferpunkte setzt über `CALCABI` zugleich
`HITIRQFLG`, und das ist das **Aufflackern der Figur**, das das Handbuch als
Treffermeldung beschreibt. Verletzung durch Gelände und Verletzung durch einen
Gegner sehen für den Spieler also absichtlich gleich aus.

🟡 **Offen:** Welche Kachel welche Klasse trägt (`ZSKOLDAT`) und was `PLKOL1` bis
`PLKOL6` tun. Ein erster Blick auf `PLKOL1` zeigt eine Wahrscheinlichkeitsprüfung
gegen `RESISTCTR`, abgeschaltet durch Artefakt-Bit 6 und durch eine bestehende
Krankheit — das sieht nach **Ansteckung durch Gelände** aus. Siehe Frage A36 in
[Offene-Fragen.md](Offene-Fragen.md).

---

## 6. Der Startcharakter ✅

Die Anfangswerte stehen in `Referenzen/C64/Editor1a/chardat.beginner` — einer
Werteliste des Charaktereditors, die byteweise dem Charakterblock `CHDT`
entspricht (ab Offset 1).

| Wert | Start |
|---|---|
| Ort | Stadt 0, Position 243 / 271 |
| Zeit | **14:00 Uhr, 5. Tag im Monat des Hundes, Jahr 682** |
| Alter | **20 Jahre** |
| Waffe | Nr. 19 — bloße Hände |
| Rüstung | Nr. 8 — keine |
| Gold | **300** |
| STR / BEW / GES / TRE | **8 / 5 / 9 / 8** |
| WIT | **0** |
| Maximalwerte | **gleich den Startwerten** |
| Waffenkenntnisse | alle 0 |
| Sprüche | keine |
| `HUNGERCTR` | 24 Stunden |
| `SLEEPCTR` | 8 Stunden |
| `RESISTPTR` / `RESISTCTR` | 40 / 40 |

**Damit ist Frage A31 beantwortet** — und zwei Dinge werden erst dadurch
verständlich:

**Die Maximalwerte starten niedrig, nicht bei 48.** Ein neuer Charakter hat
Höchstwerte von 8, 5, 9 und 8. Die Obergrenze von 48 aus
[Kampfsystem.md](Kampfsystem.md) ist das absolute Limit, nicht der Startwert.
Dazwischen liegt das ganze Spiel. Gesteigert werden die Maxima durch **Rätsel** —
die Webseite nennt als Belohnungen genau Stärke, Geschick, Magie und Gesundheit.

Die Formel `MAXHTP = (GES + STR) / 2` geht auf: (9 + 8) / 2 = 8 ✅

**`MAXWIT` ist am Anfang 0.** Magie ist für einen neuen Charakter also
**vollständig gesperrt**. Erst wenn man beim Sensei „Zaubern" für 5.000 Gold
kauft, wird sie überhaupt möglich — und anschließend muss man den Magiewert
durch Rätsel aufbauen. Das macht Magie zum echten Spätspiel-Zweig und erklärt,
warum das Handbuch darüber schweigt.

Zum Vergleich enthalten die anderen Charakterdateien Testfiguren: `chardat.strong`
hat alle Werte auf 48, alle Sprüche, alle Rätsel gelöst und 65.535 Gold —
offensichtlich ein Entwicklertestcharakter.

---

## 7. Was das für die Neuimplementierung bedeutet

**Die Zustandsmechanik ist vollständig rekonstruiert.** Die Fragen A6 und A26 sind
beantwortet.

Was mir an diesem Teil auffällt: Die vier Zustände sind nicht nur Zeitdruck,
sondern bilden ein **Netz aus Folgekosten**. Krankheit senkt die Gesundheit,
Gesundheit begrenzt die Trefferpunkte, fehlende Trefferpunkte verhindern Kämpfe,
fehlende Kämpfe verhindern Erfahrung. Und jeder der vier Zustände schaltet
zugleich die Erholung ab, die ihn beheben würde.

Drei Dinge sollten unverändert übernommen werden:

1. **Die Versorgung ist Teil des Spiels, nicht Beiwerk.** Säcke, Reis, Wachhund
   und Badehaus sind nicht Komfort, sondern Voraussetzung.
2. **Der Wachhund als Zehnfach-Beschleuniger des Schlafs** ist die unauffälligste
   und zugleich stärkste Kaufentscheidung des Spiels.
3. **Die Ausnahme bei der Stummheit.** Sie zeigt, dass die Flüche bewusst immer
   heilbar bleiben sollten. Beim Nachbau darf keine Sackgasse entstehen.

Offen bleibt der genaue Wert von `ENDUPTR` und `RESISTPTR` zu Spielbeginn sowie
die Startwerte eines neuen Charakters (Frage A31).
