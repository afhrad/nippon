# Gespräche und Tonfall

Rekonstruiert aus `SourceA/ICONS.asm` (`ICON3`, `TALKAKT`), `TEXTE.asm` und
`LABEL.asm`, abgeglichen mit `Referenzen/Daten/towns.xml`.

Der letzte Regelblock des Spiels. Mit ihm liegt das Regelwerk vollständig vor.

Stand: Sitzung 8, 2026-11-16

---

## 1. Ablauf eines Gesprächs ✅

Das Symbol „Sprechen" ist nur in Städten verfügbar. Dort steht in jeder Stadt
Platz für **16 feste Personen** (`FIXP…`-Tabellen im Stadtdatenblock).

1. Der Spieler wählt einen **Tonfall** aus sieben Möglichkeiten.
2. Das Spiel prüft, ob die Person auf diesen Tonfall **anspricht**.
3. Spricht sie an, erscheint ihr Haupttext.
4. Danach folgt eine Liste von **Zusatzfragen**, deren Anzahl vom gewählten
   Tonfall abhängt.
5. Bei Händlern führt die Auswahl in den Laden.

## 2. Die sieben Tonfälle ✅

Aus `QUESTTXT` in `TEXTE.asm`, mit der Bezeichnung aus `towns.xml` und der
Häufigkeit über alle 558 Personen mit Gesprächsdaten:

| Nr. | Tonfall | In `towns.xml` | Personen, die darauf ansprechen |
|---|---|---|---|
| 0 | UNTERTÄNIG | untertänig | 45 |
| 1 | FROMM | fromm | 134 |
| 2 | NORMAL | normal | **501** |
| 3 | FREUNDLICH | freundlich | 382 |
| 4 | GOLD BIETEND | bestechen | 332 |
| 5 | ÜBERLEGEN | überlegen | 71 |
| 6 | BEDROHEND | bedrohen | **19** |

**„Normal" funktioniert fast immer** — bei 501 von 558 Personen. „Bedrohend"
dagegen nur bei 19, also bei rund 3 %. Die ungewöhnlichen Tonfälle sind kein
beliebiger Ersatz, sondern Schlüssel für wenige, besondere Personen.

### Bestechen kostet Geld ✅

Der Tonfall „Gold bietend" ist der einzige, der etwas kostet:

```
10 Gold je Gesprächsversuch
Reicht das Gold nicht, kommt das Gespräch nicht zustande.
```

---

## 3. Der falsche Tonfall ist endgültig ⚠️ ✅

Das ist die härteste Regel des Gesprächssystems.

`FIXPTLKDT` führt je Person eine Bitmaske der angenommenen Tonfälle (Bits 0–6).
Ist Bit 7 gesetzt, spricht die Person überhaupt nicht mehr.

```
Tonfall wird angenommen   →  Gespräch beginnt
Tonfall wird abgelehnt    →  Bit 7 wird gesetzt
                             Die Person spricht NIE WIEDER mit dem Spieler.
```

Ein einziger falscher Ton verschließt die Person **dauerhaft** — samt ihrer
Texte, ihrer Hinweise und, falls sie ein Rätsel stellt oder handelt, auch
dieser Möglichkeit.

Da die Rätselantworten aus Gesprächen stammen
([Raetselsystem.md](Raetselsystem.md)), kann ein unbedachtes „Bedrohend" einen
Fortschrittsweg unwiderruflich schließen. Das Handbuch warnt davor nicht.

🟡 Im Quelltext steht diese Zeile unter `IFZ CHEATMODE` — in der Cheat-Fassung
des Spiels ist sie also ausgeschaltet. Das ist ein deutlicher Hinweis darauf, wie
hart die Regel in der Praxis war (vgl. Frage A13).

---

## 4. Wie viele Fragen man stellen darf ✅

Die Zahl der Zusatzfragen hängt vom Tonfall ab. Je Person gibt es **bis zu drei**
unterschiedliche Werte, abgelegt in `FIXPAANZ1`, `FIXPAANZ2` und `FIXPAANZ3`.
Der Code zählt die gesetzten Tonfall-Bits unterhalb des gewählten und greift
damit den passenden Eintrag ab.

Das deckt sich exakt mit `towns.xml`, wo `answertype` **nie mehr als drei**
Einträge hat:

| Angenommene Tonfälle je Person | Anzahl Personen |
|---|---|
| 1 | 52 |
| 2 | 86 |
| 3 | 420 |

| Zusatzfragen | Häufigkeit |
|---|---|
| 0 | 14 |
| 1 | 468 |
| **2** | **942** |
| 3 | 60 |

Beispiel aus `towns.xml` für Wushi-san in Akuji:

```
answertype = bestechen:2, freundlich:2, normal:2
```

Bei allen drei angenommenen Tonfällen gibt es je zwei Zusatzfragen.

### Saimuji hebt das aus den Angeln ✅

Wirkt die Hypnose (`SPELLCTR`), nimmt der Code statt des tonfallabhängigen
Wertes das **Maximum aller drei Einträge**:

```
Fragenanzahl = max(FIXPAANZ1, FIXPAANZ2, FIXPAANZ3)
```

Der Spruch liefert also immer das bestmögliche Ergebnis, unabhängig vom Tonfall.
Das bestätigt die Spruchbeschreibung wörtlich: „Sie wird dann alle ihre
Geheimnisse verraten." Für Personen, die nur auf einen seltenen Tonfall
ansprechen, ist Saimuji damit der sichere Weg — und zugleich die Versicherung
gegen den dauerhaften Gesprächsabbruch.

---

## 5. Die Personendaten einer Stadt ✅

Jede Stadt führt 16 Personen. Je Person gibt es:

| Feld | Bedeutung |
|---|---|
| `FIXPXPOS` / `FIXPYPOS` | Position in der Stadt |
| `FIXPTYP` | Gestalt; **Bit 7 gesetzt = Händler** |
| `FIXPMART` | Bewegung und Geländebindung |
| `FIXPTLKDT` | angenommene Tonfälle, Bit 7 = verschlossen |
| `FIXPNAME` | Name, 14 Zeichen |
| `FIXPTXTL/H` | Zeiger auf den Haupttext |
| `FIXPQSTL/H` | Zeiger auf die Fragenliste |
| `FIXPANSL/H` | Zeiger auf die Antwortliste |
| `FIXPAANZ1-3` | Fragenanzahl je Tonfall (untere 3 Bit) |
| `FIXPSHOP` | Händlertyp (untere 4 Bit), Rätselnummer (obere 4 Bit) |

Bemerkenswert ist die **Doppelnutzung der oberen Nibbles**: `FIXPSHOP` trägt oben
die Rätselnummer, `FIXPAANZ3` oben den Warenlisten-Versatz des Händlers
([Handel.md](Handel.md)). Auf einem Rechner mit 64 KB war kein Byte übrig.

### Händler

Bei Personen mit gesetztem Bit 7 in `FIXPTYP` entfällt die Fragenauswahl. Es
gibt genau eine Option, und sie öffnet den Laden. Das Gespräch ist bei ihnen nur
die Eintrittstür.

---

## 6. Noch eine Bestätigung der Webdaten ✅

Zwei Strukturmerkmale aus `towns.xml` decken sich exakt mit dem Quelltext:

- **Nie mehr als drei Tonfälle je Person** — genau die drei Tabellen
  `FIXPAANZ1-3`.
- **Fragenanzahl 0 bis 3** — passt in die unteren 3 Bit.

Nach den Händlerdaten ([Handel.md](Handel.md)) ist das die zweite harte
Bestätigung, dass die Aufbereitung der Webseite strukturtreu ist. Die bisher
gefundenen Abweichungen (eine Stadt, ein Spruch, ein Rätsel) betrafen jedes Mal
nur **fehlende einzelne Einträge**, nie falsche Strukturen.

---

## 7. Was das für die Neuimplementierung bedeutet

Die Gesprächsmechanik ist rekonstruiert, die Fragen A12 und A29 sind beantwortet.
**Der Tonfall wirkt ausschließlich auf Gespräche, nicht auf Preise** — mit der
einen Ausnahme, dass Bestechen 10 Gold kostet.

Drei Punkte sind beim Nachbau wesentlich:

1. **Der falsche Ton verschließt die Person für immer.** Das ist die härteste
   Einzelregel des Spiels und sollte übernommen werden — aber es ist zugleich
   der stärkste Kandidat für eine bewusst diskutierte Milderung
   ([Projektziele.md](Projektziele.md): Bedienung darf modernisiert werden,
   Regeln nicht). Ich würde sie **beibehalten** und stattdessen das Risiko
   deutlicher sichtbar machen.
2. **„Normal" ist fast immer richtig.** Die seltenen Tonfälle sind
   Spezialschlüssel. Wer sie gleich häufig verteilt, zerstört ihre Bedeutung.
3. **Saimuji ist die Versicherung gegen Punkt 1.** Diese Verbindung zwischen
   Magie und Gesprächen gehört zum Entwurf und darf nicht verlorengehen.

---

## Das Regelwerk ist vollständig

Mit diesem Dokument sind alle Spielregeln von *Nippon* aus dem Original
rekonstruiert:

| Bereich | Dokument |
|---|---|
| Karten, Städte, Dateiformate | [Datenformate.md](Datenformate.md) |
| Steuerung und Befehle | [Bedienung.md](Bedienung.md) |
| Werte, Kampf, Waffen, Gegner | [Kampfsystem.md](Kampfsystem.md) |
| Magie, Zeit, Alterung | [Magiesystem.md](Magiesystem.md) |
| Handel und Wirtschaft | [Handel.md](Handel.md) |
| Hunger, Schlaf, Krankheit, Flüche | [Zustaende.md](Zustaende.md) |
| Rätsel und Fortschritt | [Raetselsystem.md](Raetselsystem.md) |
| Begegnungen und Gegnerverhalten | [Gegnerverhalten.md](Gegnerverhalten.md) |
| Gespräche und Tonfall | dieses Dokument |

Was noch fehlt, sind **Inhalte** (Texte, Quests, Geschichte) und die
**Darstellungsformate** (Zeichensätze, Sprites, Musik) — nicht die Regeln.
