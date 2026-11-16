# Handel, Wirtschaft und Dienstleistungen

Rekonstruiert aus `SourceA/ICONS.asm` und `PROCS.asm`, Preise aus
`Referenzen/Daten/haendler.xml`.
Ergänzt [Kampfsystem.md](Kampfsystem.md) und [Magiesystem.md](Magiesystem.md).

Stand: Sitzung 4, 2026-11-16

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

## 5. Tragfähigkeit: wofür Sklaven da sind ✅

Beim Kauf von Waffen und Rüstungen prüft `SHOP0`:

```
Höchstzahl mitführbarer Waffen   = 1 + Anzahl Sklaven
Höchstzahl mitführbarer Rüstungen = 1 + Anzahl Sklaven
```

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
| altern lassen | 100 | `AGE + 10`, nur bis **70 Jahre**. |

**„Verjüngen" ist mit 100 Gold der mächtigste Dienst des Spiels:** Er erkauft zehn
Lebensjahre, also fünf weitere Schulungen, zum Preis einer Portion Honigwaben. Das
wirkt wie eine Unwucht — 🟡 zu prüfen, ob ihn eine Bedingung begrenzt, die ich
übersehen habe (Frage A27).

❓ Warum man für „altern lassen" bezahlen würde, ist offen (Frage A28). Vermutlich
verlangt eine Aufgabe oder eine Figur ein bestimmtes Alter.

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

Damit schließt sich der Kreis zu den sieben im Handbuch nicht beschriebenen
Symbolen: **Vier davon muss man beim Sensei kaufen.** Deshalb standen sie nicht im
Handbuch — der Spieler sollte sie selbst entdecken.

Jede dieser Fähigkeiten kostet zusätzlich **zwei Lebensjahre**.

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
