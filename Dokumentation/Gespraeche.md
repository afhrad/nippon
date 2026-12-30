# Gespräche und Tonfall

Rekonstruiert aus `SourceA/ICONS.asm` (`ICON3`, `ICON6`, `TALKAKT`),
`PROCS.asm` (`NMENU`, `NINPUT`), `TEXTE.asm` und `LABEL.asm`, abgeglichen mit
`Referenzen/Daten/towns.xml` und mit den Personendaten der Originaldisketten.

Der letzte Regelblock des Spiels. Mit ihm liegt das Regelwerk vollständig vor.

Stand: Sitzung 8, 2026-11-16 — Ablauf, Datenfelder und Zahlen nachgetragen in
Sitzung 20, 2026-12-24

---

## 1. Wer überhaupt angesprochen werden kann ✅

Jede Stadt führt in ihrem Datenblock **16 feste Personen** (`FIXP…`-Tabellen).
Auf dem Bildschirm sind zugleich höchstens sieben Gestalten unterwegs, und
`ICON3` unterscheidet sie nach ihrer Spritenummer:

| Sprite | Was es ist | Was „Sprechen" bewirkt |
|---|---|---|
| 0 | niemand in Reichweite | „IHR SPRECHT MIT NIEMANDEM." |
| 1–3 | durchziehendes Volk ohne Datensatz | ein **Zufallsspruch** aus `MTEXTLIST`, kein Gespräch |
| 4–7 | eine der 16 festen Personen | das vollständige Gespräch |

Welche der 16 hinter einem Sprite steckt, steht in `SMFIXPERS` (untere 4 Bit).
Ein Gespräch setzt eine **Spritekollision** voraus (`SPRKOLVAR`): man muss
daneben stehen. `NEARSPR` sucht die nächste Gestalt aus.

### Die 32 Sprüche des durchziehenden Volkes ✅

Seit Sitzung 21 liegen sie vor. `MTEXTLIST` ($7900) ist **nicht nachgeladen**,
sondern steht fest im Programmabbild — in der Datei `A` der Hauptdiskette, die
ab $0800 geladen wird. Deshalb war sie in keinem Lader zu finden: Kein einziger
`NLOAD`-Aufruf zeigt auf $7900.

`ICON3BA` greift mit der Gestaltart darauf zu, also mit `SMTYP AND 31` — ein
Satz je Art, 32 Sätze:

```asm
ICON3BA         TAY
                LDA #0
                STA SPELLCTR
                LDA CURSES
                AND #2          ; stumm? dann kein Wort
                BNE ICON3AE
                LDA SMTYP,Y
                AND #31         ; die Gestaltart ist der Index
                LDX #MTEXTLIST<
                LDY #MTEXTLIST>
                JMP GUPSTRING
```

Daß die Liste zur **Stadt**tabelle gehört und nicht zur Weltkarte, sagen die
Sprüche selbst. Die Nummern 24 bis 27 heißen draußen Harpie, See-Wurm, Wolke
und Tatsu — drinnen Buddha, Shugenja, Wache und Frau:

| Nr. | In der Stadt | Der Satz |
|---|---|---|
| 0 | Fledermaus | FLAP-FLAP |
| 2 | Oger | WEG DA ! ICH BIN EIN GROSSER OGER ! |
| 4 | Kopf | WO IST MEIN KÖRPER ? |
| 9 | Philosophen | ES GIBT EINEN SINN DES LEBENS ! |
| 10 | Wache | ZEIGT EURE PAPIERE ! |
| 11 | Geisha | WOLLEN WIR DIE NACHT ZUSAMMEN VERBRINGEN ? |
| 13 | Ninja | SOLL ICH FÜR EUCH JEMANDEN TÖTEN ? |
| 18 | Riesen | RIESEN HABEN RIESIGE MUSKELN !!! |
| 23 | Paar Augen | HABT IHR MEINE KONTAKTLINSEN GESEHEN ? |
| **24** | **Buddha** | **...** |
| 25 | Shugenja | ICH WERDE EUCH ETWAS VORZAUBERN ! |
| 27 | Frau | BESUCHT MICH DOCH HEUTE ABEND ! |
| 28 | Pilger | ICH BIN AUF PILGERFAHRT. |
| 30 | Mönch | MÖGE BUDDHA,DER HERR DICH BESCHÜTZEN ! |
| 31 | Bauern | SPRECHT NICHT MIT MIR ICH BIN NUR BAUER ! |

Daß gerade der Buddha „..." sagt, paßt zum nächsten Abschnitt: Er schweigt,
weil man ihn nicht anspricht, sondern beräuchert. Acht Arten schweigen so —
Spinne, Tengu, Etwas, Vampir, See-Spinne und die übrigen Tiere.

Die vollständige Liste steht in `Spiel/public/daten/kampf.json` unter
`zufallssprueche`, erzeugt von `zufallssprueche()` in `Werkzeuge/export.py`.

### Der Buddha wird nicht angesprochen, sondern beräuchert ✅

Ist die Gestalt der Spritetyp 24 (`BUDDHA`), bricht „Sprechen" sofort ab. Der
Zugang zu den Rätseln läuft stattdessen über das Symbol
**Räucherstäbchen** (`ICON6`): steht in der Stadt ein Buddha daneben, springt
`ICON6` mit `JMP ICON3IN` mitten in die Gesprächsroutine hinein — und von da
an läuft alles wie bei jeder anderen Person.

Das erklärt, warum unter den 18 Personen mit Ladentyp 14 („Rätsel") **16
BUDDHA heißen**. Wer die Rätsel sucht und nur das Sprechsymbol probiert,
findet sie nie.

### Ein Fluch kann das Gespräch verschließen ✅

Ist in `CURSES` Bit 1 gesetzt, spricht niemand mehr mit dem Spieler — mit
genau einer Ausnahme: **Händler mit Ladentyp 8 (Magie)**. Der Fluch lässt sich
also abkaufen, aber nur dort.

---

## 2. Der Ablauf, Schritt für Schritt ✅

1. **Gestalt melden.** `PRTYP` gibt „IHR SPRECHT MIT …" aus. Der Artikel kommt
   aus `ENAMEDAT`: Bits ab 2 wählen zwischen nichts, „ EINEM" und „ EINER",
   darunter steht der Name der Gestalt. „IHR SPRECHT MIT EINER GEISHA."
2. **Name nennen** (`PRNAME`, aus `FIXPNAME`), auf Knopfdruck warten.
3. **Tonfall wählen.** Menü „WIE WIRD GESPROCHEN" mit sieben Einträgen.
   Abbruch ergibt „SAYONARA."
4. **Bezahlen.** Nur beim Tonfall 4: `TALKAKT` zieht 10 Gold ab. Reicht das
   Gold nicht, endet das Gespräch hier.
5. **Prüfen.** Ist in `FIXPTLKDT` das Bit des gewählten Tonfalls gesetzt, geht
   es weiter. Sonst wird Bit 7 gesetzt — die Person ist **für immer**
   verschlossen — und es erscheint „ES/ER/SIE SCHWEIGT", je nach den unteren
   zwei Bit von `ENAMEDAT`.
6. **Haupttext** ausgeben (`FIXPTXTL/H`), auf Knopfdruck warten.
7. **Fragen stellen.** Menü aus `FIXPQSTL/H`. Die Kopfzeile „TEXT NOCHMAL
   SEHEN" ist hier **mitwählbar** und führt zurück zu Schritt 6; der letzte
   Eintrag heißt „NICHTS WÄHLEN".
8. **Antwort** aus `FIXPANSL/H` ausgeben, dann zurück zu Schritt 7. Man darf
   also jede Frage stellen, in beliebiger Reihenfolge, beliebig oft.

Bei **Händlern** entfallen die Schritte 7 und 8: das Fragenmenü hat nur den
einen Eintrag, und er führt in den Laden (`SHOPEXE`). Verlässt man ihn, gibt
die Person ihren Abschiedssatz (`FIXPANS`, Eintrag 1). Das Gespräch ist bei
Händlern nur die Eintrittstür.

Wirkt **Saimuji** (`SPELLCTR`), fällt Schritt 3 bis 5 weg: keine Tonfallwahl,
keine Prüfung, kein Risiko.

## 3. Die sieben Tonfälle ✅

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

## 3a. Der Tonfall paßt zur Person ✅

**Sitzung 21, beim Durchspielen aufgefallen.** Die angenommenen Tonfälle
sind nicht gewürfelt, sie zeichnen die Figur. Die sechs Senseis und
Pferdehändler nebeneinander:

| Person | Stadt | nimmt an |
|---|---|---|
| EN-NO-GYOJA (Zauberkunde) | Teijnashi | untertänig, fromm, freundlich |
| SENSEI (Ausdauer) | Hayagake-do | fromm, normal, freundlich |
| SURUGETA (Verstecken) | Kokuso-do | normal, freundlich, vertraulich |
| YOKUJO (Schwimmen) | Mizu-do | normal, freundlich, vertraulich |
| SENSEI (Infravision) | Arfni-do | normal, freundlich, vertraulich |
| HANAMI (Pferde) | Ochi-na | normal, freundlich, vertraulich |

**Der Asket, der die Zauberkunde lehrt, ist der einzige, der „normal"
zurückweist** — und der einzige, der „untertänig" annimmt. Wer ihn wie
einen Händler anspricht, verliert ihn für das ganze Spiel. Die vier
weltlichen Lehrer und der Pferdehändler dagegen wollen genau das
Umgangssprachliche und weisen Demut ab.

Mit dem richtigen Ton antwortet er: „ICH HALTE EUCH FÜR WÜRDIG, MEINE
FÄHIGKEITEN ZU ERLERNEN. WOLLT IHR MEIN ERBE ÜBERNEHMEN?"

---

## 4. Der falsche Tonfall ist endgültig ⚠️ ✅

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

## 5. Wie viele Fragen man stellen darf ✅

Die Zahl der Zusatzfragen hängt vom Tonfall ab. Je Person gibt es **bis zu drei**
unterschiedliche Werte, abgelegt in `FIXPAANZ1`, `FIXPAANZ2` und `FIXPAANZ3`
(untere 3 Bit).

Entscheidend ist nicht, **welcher** Tonfall gewählt wurde, sondern **der
wievielte angenommene** er ist. `ICON3EA` schiebt die Tonfallmaske Bit für Bit
durch und rückt für jedes gesetzte Bit um eine Tabelle weiter, bis zum
gewählten Bit einschließlich:

```
Rang = Anzahl der angenommenen Tonfälle bis einschließlich des gewählten
Rang 1 → FIXPAANZ1,  Rang 2 → FIXPAANZ2,  Rang 3 → FIXPAANZ3
```

Wer also von „normal, freundlich, Gold bietend" das **freundlich** wählt,
bekommt `FIXPAANZ2`. Dass **nie mehr als drei** Tonfälle angenommen werden,
ist deshalb keine Stilfrage, sondern Pflicht: ein vierter liefe über
`FIXPAANZ3` hinaus in `FIXPSHOP` hinein. Die Daten halten sich daran — unter
565 Personen hat keine vier.

Das deckt sich exakt mit `towns.xml`, wo `answertype` **nie mehr als drei**
Einträge hat:

| Angenommene Tonfälle je Person | Anzahl Personen |
|---|---|
| 1 | 52 |
| 2 | 86 |
| 3 | 420 |

| Zusatzfragen | Häufigkeit (`towns.xml`) | in den Originaldaten |
|---|---|---|
| 0 | 14 | 179 |
| 1 | 468 | 480 |
| **2** | **942** | **960** |
| 3 | 60 | 63 |
| 4 | — | **13** |

⚠️ Hier weicht die Webaufbereitung ab: im Original kommt **auch die Vier vor**
(13 Mal über alle drei Tabellen). Die unteren 3 Bit fassen 0 bis 7, Platz wäre
also für mehr; genutzt wird bis 4.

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

## 6. Die Personendaten einer Stadt ✅

Jede Stadt führt 16 Personen. Je Person gibt es:

| Feld | Bedeutung |
|---|---|
| `FIXPXPOS` / `FIXPYPOS` | Position in der Stadt |
| `FIXPTYP` | Gestalt; **Bit 7 gesetzt = Händler** |
| `FIXPMART` | Bit 7 beweglich, Bit 6 an eine Kachel gebunden, Bits 0–5 diese Kachel |
| `FIXPTLKDT` | angenommene Tonfälle, Bit 7 = verschlossen |
| `FIXPNAME` | Name, 14 Zeichen |
| `FIXPTXTL/H` | Zeiger auf den Haupttext |
| `FIXPQSTL/H` | Zeiger auf die Fragenliste |
| `FIXPANSL/H` | Zeiger auf die Antwortliste |
| `FIXPAANZ1-3` | Fragenanzahl je Rang (untere 3 Bit) |
| `FIXPSHOP` | Ladentyp (untere 4 Bit), je nach Ladentyp Warenzahl oder Rätselnummer (obere 4 Bit) |

Bemerkenswert ist die **Doppelnutzung der oberen Nibbles**. `FIXPAANZ3` trägt
oben den Warenlisten-Versatz des Händlers ([Handel.md](Handel.md)) und
`FIXPAANZ2` in Bit 7 die Angabe „ohne Händlerbild". Das obere Nibble von
`FIXPSHOP` bedeutet sogar **zweierlei**, je nach Ladentyp:

- bei einem Warenladen die **Anzahl der angebotenen Waren** (`SHOPDEAL` nimmt
  sie als Zahl der Menüeinträge),
- bei Ladentyp 14 („Rätsel") die **Rätselnummer** (`SHOP14` vergleicht sie
  mit 8).

Auf einem Rechner mit 64 KB war kein Byte übrig.

### Händler

Bei Personen mit gesetztem Bit 7 in `FIXPTYP` entfällt die Fragenauswahl. Es
gibt genau eine Option, und sie öffnet den Laden. Das Gespräch ist bei ihnen nur
die Eintrittstür.

---

## 7. Was in den Personendaten wirklich steht ✅

Ausgezählt über alle 40 Städte der Disketten NIPPON2A und NIPPON2B,
640 Personenplätze, davon **565 belegt**:

| Merkmal | Feld | Anzahl |
|---|---|---|
| Händler | `FIXPTYP` Bit 7 | 187 |
| beweglich | `FIXPMART` Bit 7 | 199 |
| an eine Kachel gebunden | `FIXPMART` Bit 6 | **358** |
| Händler ohne Bild | `FIXPAANZ2` Bit 7 | 30 |
| von Anfang an verschlossen | `FIXPTLKDT` Bit 7 | **0** |

Dass Bit 7 von `FIXPTLKDT` in **keinem** der 565 Datensätze gesetzt ist,
bestätigt die Deutung aus Abschnitt 4: Es ist kein Entwurfsmerkmal, sondern
eine Narbe, die erst das Spiel schlägt.

### Die Bewegungsfreiheit steht in den Daten

Bit 6 von `FIXPMART` bindet eine Person an eine einzige Kachelart; `SECHRCHKC`
vergleicht dann die Kachel unter ihr mit `FIXPMART & 63`. Die Verteilung
erzählt, wer in einer Stadt wo gehört:

| Kachel | Personen |
|---|---|
| Wasser | **160** |
| Holzboden | 41 |
| Steinfliesen | 36 |
| Boden grün | 29 |
| Land | 26 |
| Kachelboden | 23 |
| Teppich 1 und 2 | 19 |
| Baum | 9 |
| übrige (Tisch, Gold, Mauer, Feuer, Schild, Wand, Leer) | 15 |

Die 160 auf dem Wasser sind Boote und Fischer; die Teppich- und
Holzbodenbindungen halten Personen in ihrem Haus. Ohne Bit 6 gilt die
gewöhnliche Begehbarkeitsprüfung.

### Die Tonfallmasken

Die zwölf häufigsten Masken von `FIXPTLKDT`:

| Maske | Angenommene Tonfälle | Personen |
|---|---|---|
| 28 | normal + freundlich + Gold bietend | **251** |
| 14 | fromm + normal + freundlich | 75 |
| 20 | normal + Gold bietend | 36 |
| 44 | normal + freundlich + überlegen | 22 |
| 22 | fromm + normal + Gold bietend | 17 |
| 12 | normal + freundlich | 16 |
| 52 | normal + Gold bietend + überlegen | 16 |
| 1 | nur untertänig | 16 |
| 13 | untertänig + normal + freundlich | 15 |
| 2 | nur fromm | 13 |
| 36 | normal + überlegen | 13 |
| 6 | fromm + normal | 10 |

### Vier, die überhaupt nicht sprechen ✅

Vier Personen haben die Maske 0 und nehmen damit **keinen einzigen Tonfall**
an. Jeder Versuch verschließt sie sofort, ohne dass je ein Satz fiele:

| Stadt | Name | Gestalt |
|---|---|---|
| KOKUSO-DO | SPIDER | 17 |
| KOKUSO-DO | SPIDER | 17 |
| KOKUSO-DO | SPIDER | 17 |
| HI-DO | SHIRU | 30 |

Spinnen reden nicht. Was man von ihnen will, bekommt man anders.

### `FIXPSHOP` gilt nur für Händler

Bei allen 378 Nicht-Händlern ist das obere Nibble von `FIXPSHOP` **0**. Ein
paar tragen unten noch Werte (4, 7, 9, 11, 14), die der Code nie liest, weil er
bei ihnen gar nicht dorthin kommt — Reste aus der Entwicklung.

---

## 8. Die Fragen sind Stichwörter aus dem Haupttext ✅

Erst beim Auslesen von `FIXPQST` und `FIXPANS` in Sitzung 20 wurde sichtbar,
wie das Gespräch eigentlich gedacht ist. Die Fragen sind **keine Sätze**,
sondern einzelne Wörter — und zwar Wörter, die im Haupttext vorkommen. Taro
der Weise in Akuji sagt:

> NIPPON IST WIRKLICH EIN SCHÖNES LAND: BREITE FLÜSSE, HOHE GEBIRGE UND TIEFE
> MEERE FINDET MAN!

Seine drei Fragen lauten `NIPPON`, `MEERE`, `GEBIRGE`. Man greift ein Wort aus
dem Gesagten auf, und darauf gibt es einen ganzen Absatz zurück. Über alle 40
Städte gemessen sind die Fragen im Mittel **unter 12 Zeichen** lang, die
Antworten über 40.

Bei Händlern steht an der Stelle der Frage nur ein `JA`, und die zweite
Antwort ist der Abschied:

| | Chang-Wen-Poh (Akuji, Reishändler) |
|---|---|
| Haupttext | ICH VERKAUFE FRISCHEN REIS. SEID IHR HUNGRIG, FREMDER ? |
| Frage | JA |
| Antwort 0 | MEIN REIS MACHT EUCH SATT. |
| Antwort 1 | EINEN SCHÖNEN TAG WÜNSCHE ICH EUCH ! |

Antwort 0 führt in den Laden, Antwort 1 kommt beim Verlassen (`ICON3FC`).
Damit ist belegt, was Abschnitt 2 aus dem Code schloss: Bei Händlern ist das
Gespräch nur die Eintrittstür.

---

## 9. Die Texte, die das Gespräch trägt ✅

Alle aus `TEXTE.asm`, alle fest im Programm — nicht in den Stadtdaten:

| Zeiger | Inhalt |
|---|---|
| `PRTYPTXT` | „IHR SPRECHT" / „MIT" / „" / „ EINEM" / „ EINER" |
| `NTEXTTXT` 19 | „ NIEMANDEM" |
| `QHEADTXT` | „WIE WIRD GESPROCHEN" |
| `QUESTTXT` | UNTERTÄNIG, FROMM, NORMAL, FREUNDLICH, GOLD BIETEND, ÜBERLEGEN, BEDROHEND |
| `AHEADTXT` | „TEXT NOCHMAL SEHEN" |
| `NMENUTXT` | „    NICHTS WÄHLEN" / „ KNOPF ZUM VERLASSEN" |
| `NOTALKTXT` | „SAYONARA." / „ES SCHWEIGT" / „ER SCHWEIGT" / „SIE SCHWEIGT" / „SIE SCHWEIGEN" |
| `MTEXTLIST` | die Zufallssprüche des durchziehenden Volkes (geladen nach $7900) |

Die vier Schweigeformen sind ein hübsches Detail: welche erscheint, bestimmen
die unteren zwei Bit von `ENAMEDAT` je Gestalt. Das Spiel weiß von jeder
Gestalt, ob sie ein es, ein er, eine sie oder mehrere ist — und zwar nur, um
ihr Schweigen richtig zu beschreiben.

---

## 9a. Die Texte sind gesetzt, nicht geschrieben ✅ ⚠️

**Sitzung 21, beim Durchspielen aufgefallen.** Der Sensei in Hayagake-do
begrüßt den Spieler mit einem Satz, der in den Daten so aussieht:

```
HIER KÖNNT IHR LERNENEURE AUSDAUER ZU
```

„LERNENEURE" ist kein Tippfehler der Autoren und auch kein Fehler beim
Entschlüsseln. Die Texte sind in einem Editor **auf 21 Zeichen gesetzt** —
genau die Breite des Textfensters —, und `PRSTRING` schreibt sie
zeichenweise hinein. Eine volle Zeile bricht von selbst um; ein
Trennzeichen braucht es dafür nicht, und also steht in den Daten keines.
Zwei Wörter, die auf zwei Zeilen fielen, stoßen darum bündig aneinander.

Die Probe ist eindeutig: **Jeder** lange Absatz beginnt mit genau 21
Zeichen.

| Daten | Zeile 1 (21) | Zeile 2 |
|---|---|---|
| `WOLLT IHR BEI MIR FÜREURE WAFFEN` | `WOLLT IHR BEI MIR FÜR` | `EURE WAFFEN` |
| `ICH VERKAUFE FRISCHENREIS. SEID IHR` | `ICH VERKAUFE FRISCHEN` | `REIS. SEID IHR` |
| `WILLKOMMEN IN TAKEDO,DER BURG BENTENS,` | `WILLKOMMEN IN TAKEDO,` | `DER BURG BENTENS,` |
| `STÖRT MICH NICHT, ICHMEDITIERE !` | `STÖRT MICH NICHT, ICH` | `MEDITIERE !` |

In den vierzig Städten gibt es 111 solcher Stellen, und alle lösen sich so
auf.

**Für die Neuimplementierung heißt das:** Personentexte dürfen nicht an
Wortgrenzen umbrochen werden, sondern müssen hart alle 21 Zeichen
geschnitten werden. Wer sie umbricht, bekommt „LERNENEURE" auf den
Bildschirm — und genau das stand dort, bis dieser Befund die Sache
aufklärte. Die eigenen Meldungen des Spiels („IHR HABT GEKAUFT …") sind
davon nicht betroffen; sie entstehen zur Laufzeit und werden umbrochen.

---

## 10. Noch eine Bestätigung der Webdaten ✅

Zwei Strukturmerkmale aus `towns.xml` decken sich exakt mit dem Quelltext:

- **Nie mehr als drei Tonfälle je Person** — genau die drei Tabellen
  `FIXPAANZ1-3`. Und nun wissen wir auch, warum: ein vierter liefe in das
  nächste Datenfeld hinein (Abschnitt 5).
- **Fragenanzahl 0 bis 3** — passt in die unteren 3 Bit.

Nach den Händlerdaten ([Handel.md](Handel.md)) ist das die zweite harte
Bestätigung, dass die Aufbereitung der Webseite strukturtreu ist. Die bisher
gefundenen Abweichungen (eine Stadt, ein Spruch, ein Rätsel) betrafen jedes Mal
nur **fehlende einzelne Einträge**, nie falsche Strukturen.

Beim Auszählen der Originaldaten in Sitzung 20 kam eine weitere Abweichung
dieser Art hinzu: **die Fragenzahl 4 fehlt in `towns.xml`**, im Original kommt
sie 13 Mal vor. Auch das ist kein Strukturfehler, sondern eine
Vereinfachung — aber beim Nachbau gilt das Original.

---

## 11. Was das für die Neuimplementierung bedeutet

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
