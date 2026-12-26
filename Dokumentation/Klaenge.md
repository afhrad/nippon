# Die Klänge

Nippon hat **vierzehn Klänge** und ein Dauerrauschen für die Schiffsfahrt.
Alle entstehen zur Laufzeit im SID; es gibt keine Sampledaten. Die Erzeugung
steht vollständig in `INTERRUPTS.asm`, Abschnitt `;--- SOUNDROUTINEN`
(Zeile 672 bis 1136).

## Der Aufbau in drei Schichten ✅

```
SETVOICE1 / SETVOICE2   PROCS.asm 2462   „spiel Klang N"   — wählt die Stimme
      ↓
STYP, SNDCTR, SCTR1…3   Zustand je Stimme
      ↓
SOUND → SOUNDEXE        INTERRUPTS.asm   einmal je Bild (50 Hz)
      ↓  SND0 … SND13   vierzehn kleine Zustandsautomaten
SSID (Schattenregister) → SOUNDCOPY → SID
```

**Nichts schreibt direkt in den SID.** Die Klangroutinen füllen ein
Schattenregister `SSID`, und `SOUNDCOPY` überträgt daraus je sieben Bytes in
die beiden Stimmen. Das ist für uns ein Glücksfall: Wer `SSID` nachbildet,
hat den ganzen Klang.

### Zwei Stimmen, eine Rangfolge

`SETVOICE1` nimmt Stimme 1 (`X = 0`), `SETVOICE2` Stimme 2 (`X = 32`). Ein
laufender Klang wird nur verdrängt, wenn der neue mindestens denselben Rang
hat:

```
SNDPRIOR   DAT 0,0,0,0,2,2,2,1,1,1,2,1,2,1
```

| Rang | Klänge |
|---|---|
| 0 | Hieb, Kling, Shuriken, Pfeil — Kampflärm, immer verdrängbar |
| 1 | Schritte, Flügel, Gong, Explosion, Flöte |
| 2 | Klimpern, Cast, Gate, Key, Magfield |

### Der Takt

`SOUND` hängt im Rasterinterrupt `IRQA` (`INTERRUPTS.asm:209`), der einmal je
Bild läuft: **50,12 Hz auf PAL**. `SNDCTR` zählt diese Bilder herunter; wird er
negativ, ist der nächste Schritt des Automaten fällig. Jede Zeitangabe in den
Klangroutinen ist also in Fünfzigstelsekunden zu lesen.

## Die vierzehn Grundeinstellungen ✅

`SNDDAT` (`INTERRUPTS.asm:1122`), acht Bytes je Klang. Die ersten sieben sind
die SID-Register einer Stimme, das achte landet auf `SNDCTR` — denn
`SNDCTR = PD+31 = SSID+7`, es ist schlicht das achte Byte desselben Blocks.

| Nr | Name | Frequenz | Pulsweite | Steuerung | AD | SR | Dauer |
|---:|---|---|---|---|---|---|---:|
| 0 | HIEB | 0 | — | `$81` Rauschen | `$28` | `$08` | 20 |
| 1 | KLING | 100 | — | `$15` Dreieck + **Ringmod** | `$08` | `$08` | 20 |
| 2 | SHURIKEN | `$2600` | — | `$11` Dreieck | `$00` | `$F0` | 1 |
| 3 | PFEIL | `$2500` | — | `$81` Rauschen | `$0B` | `$09` | 1 |
| 4 | KLIMPERN | 0 | — | `$11` Dreieck | `$05` | `$45` | 5 |
| 5 | CAST | 0 | — | `$10` Dreieck, Gate zu | `$04` | `$C4` | 3 |
| 6 | GATE | `$0400` | `$010A` | `$41` Rechteck | `$D0` | `$F0` | 2 |
| 7 | **SCHRITTE** | `$0600` | — | `$81` Rauschen | `$01` | `$04` | 4 |
| 8 | **FLÜGEL** | `$0F00` | — | `$81` Rauschen | `$A0` | `$F8` | 2 |
| 9 | GONG | `$08B4` | — | `$11` Dreieck | `$0A` | `$00` | 50 |
| 10 | KEY | `$2C00` | — | `$81` Rauschen | `$03` | `$00` | 2 |
| 11 | EXPLOSION | `$0190` | — | `$81` Rauschen | `$08` | `$4A` | 10 |
| 12 | VERSETZEN | `$4E00` | — | `$21` Sägezahn | `$88` | `$8C` | 1 |
| 13 | FLÖTE | 0 | — | `$10` Dreieck, Gate zu | `$64` | `$D6` | 5 |

## Wo welcher Klang ausgelöst wird ✅

| Klang | Anlass | Stelle |
|---|---|---|
| 7 SCHRITTE | **jeder Schritt zu Fuß** | `MAPMOVEC`, NIPPON.asm 244 |
| 8 FLÜGEL | **jeder Schritt zu Pferd** | dieselbe Stelle |
| 0–3, 11 | Waffentreffer, je nach Waffe | `PLRHIT`, `SETHITX` |
| 4 KLIMPERN | Symbol 14 | ICONS.asm 1595 |
| 5 CAST | Zauberspruch | ICONS.asm 1117, 1153, 1190 |
| 6 GATE | Teleporter-Tor betreten | `TELFIELDA`, NIPPON.asm 2711 |
| 9 GONG | Iconmodus an, Symbol ausgelöst, Spielende | ICONS.asm 11, 64; NIPPON.asm 3593 |
| 10 KEY | Tür öffnen (`SDOOR`, `WDOOR`) | ICONS.asm 2427 |
| 11 EXPLOSION | Feuerzeichen, Symbol 16 | NIPPON.asm 3484; ICONS.asm 1701 |
| 12 VERSETZEN | Teleport angekommen, Magiefeld | NIPPON.asm 2732, 2756; ICONS.asm 1422 |
| 13 FLÖTE | Symbol 16, zweite Wirkung | ICONS.asm 1708 |

### Der Schritt verrät die Gestalt

```
MAPMOVEC   LDA CNTRLFLG
           BNE MAPMOVECA      ; unter fremder Kontrolle: still
           LDA SHAPE
           CMP #1
           BEQ MAPMOVECA      ; auf dem Schiff: still (siehe unten)
           LSR
           CLC
           ADC #7
           JSR SETVOICE1
```

`SHAPE` 0 (zu Fuß) → `0 + 7` = **Schritte**. `SHAPE` 2 (Pferd) → `1 + 7` =
**Flügel**. Noch ein Beleg dafür, daß das Pferd fliegt: Es macht
Flügelschläge, keine Hufschläge.

### Die Waffe bestimmt den Klang

`SHOTSND` liegt bei `$75D0` im Spiel-Binary (`SHOTDAT+80`), ein Byte je Waffe:

| Klang | Waffen |
|---|---|
| 0 HIEB | Bo-Stab, Nunchaku, Sasumata, Biß, Hände |
| 1 KLING | Tanto, Kama, Katana, Ono, Nagamaki, No-Dachi, Jin-Katana, Jin-No-Dachi |
| 2 SHURIKEN | Shuriken, Jin-Shuriken |
| 3 PFEIL | Han-Kyu, Yari, Dai-Kyu, Feuerball |
| 11 EXPLOSION | Kanone |

Klingen klirren, Stangen schlagen dumpf — die Zuordnung folgt dem Material.

### Der Gong gehört zur Bedienung ✅

**Sitzung 22.** Klang 9 ist nicht nur ein Spielgeräusch, er ist der Ton der
Oberfläche. `ICONIN` schlägt ihn, sobald der Symbolmodus aufgeht:

```
ICONIN          INC ICONFLG
                LDA #9
                JSR SETVOICE1
```

und `ICONJMPA` ein zweites Mal, kurz bevor das gewählte Symbol anspringt.
**Dazwischen bleibt es still** — Blättern (`NEXTICON`, `MOVEICON`) und
Abbrechen geben keinen Laut. Der Gong rahmt also die Wahl ein: einmal beim
Aufschlagen des Menüs, einmal beim Zuschlagen.

Daß gerade der Gong es ist, paßt: Er ist der einzige **zweistimmige** Klang
des Spiels (`SND9DAT` startet Stimme 2 mit) und damit der volltönendste.

## Die Automaten: was jeder Klang tut ✅

Jede Routine wird mit dem Ergebnis von `DEC SNDCTR,X` im Statusregister
betreten und verzweigt danach: **negativ** = Anfang, **null** = Ende,
sonst ein Zwischenschritt.

| Klang | Verlauf |
|---|---|
| **SCHRITTE** | drei Stufen à 4 Bilder: Ton, Pause (Gate zu), Ton mit Frequenz `$0500`, Ende. Zwei kurze Rauschstöße — der Doppelschritt |
| **FLÜGEL** | elf Stufen à 2 Bilder, die Frequenz steigt je Stufe um `$0100`; dann 30 Bilder Nachklang |
| HIEB / PFEIL | Rauschen, Tonhöhe aus `RANDOM`: kein Schlag klingt wie der vorige |
| KLING | Dreieck mit Ringmodulation, Tonhöhe `RANDOM AND 15 + 16` |
| SHURIKEN | sieben Stufen, Frequenz je `+$0400` — ein Aufwärtszischen |
| KLIMPERN | acht Stufen, Tonhöhe aus elf festen Werten in `SND4DAT`, nie zweimal dieselbe |
| CAST | blendet die **Gesamtlautstärke** `VOL` auf 0 und wieder auf 15, mit Zufallsflattern — das einzige, was den ganzen Klang des Spiels ergreift |
| GATE | 20 Stufen, kippt Bit 5 der Frequenz hin und her; geht danach in **KEY** über |
| GONG | startet zusätzlich **Stimme 2** mit eigenen Werten (`SND9DAT`) — der einzige zweistimmige Klang |
| EXPLOSION | Rauschen, 10 Bilder, dann aus |
| VERSETZEN | Frequenzrampe über eine Bitschieberei, 64 Stufen, danach Gate zu |
| **FLÖTE** | spielt eine **Melodie** aus `SND13DAT`: zehn Töne mit eigener Dauer, abwärts von `$27DF` über `$2386`, `$1FA5`, `$1DDF`, `$1A9C`, `$17B5` nach `$13EF` |

## Das Schiff rauscht ständig ✅

Das Meer ist kein Klang aus der Liste, sondern die dritte Stimme, die
dauerhaft läuft. Beim Programmstart:

```
SIDINIT    ...                ; SID vollständig löschen
           LDA #$11
           STA SID+19         ; Stimme 3: AD
           STA SID+20         ; Stimme 3: SR
           LDA #$81
           STA SID+18         ; Stimme 3: Rauschen, Gate offen
```

Stimme 3 rauscht also von der ersten Sekunde an — nur hört man sie nicht,
weil `SOUNDCOPY` Bit 7 von `$D418` setzt und damit Stimme 3 stummschaltet.
Genau eine Lage hebt das auf:

```
SOUNDCOPY  LDA #128
           LDY INITFLG
           BNE SNDCOPYE
           LDY SHAPE
           CPY #1             ; auf dem Schiff?
           BNE SNDCOPYE
           LDA #0             ; dann Stimme 3 hörbar
SNDCOPYE   ORA VOL
           STA VOLUME
```

Und `SHIPSND` läßt das Rauschen wogen: alle 10 Bilder wandert `SHPSNDDAT`
einen Schritt auf oder ab, gezogen von `RANDOM AND 15`, und landet als
`SHPSNDDAT + 32` in der Frequenz von Stimme 3. Ein langsamer Zufallslauf
zwischen `$2000` und `$2F00` — Wellen.

Deshalb schweigt der Schritt auf dem Schiff: Dort rauscht das Meer.

## Zur Nachbildung im Browser ✅

**Das Filter wird nie benutzt.** In beiden Quellbänden steht kein einziger
Schreibzugriff auf `SID+21`, `+22` oder `+23`; `SIDINIT` löscht sie und
niemand setzt sie je. Das ist die wichtigste Einzelheit für jede
Nachbildung, denn der analoge Filter ist genau der Teil des SID, der von
Chip zu Chip verschieden klingt und den kein Emulator exakt trifft. Ohne ihn
ist der SID **rein digital und damit bitgenau nachbildbar**.

Gebraucht werden dafür nur:

| Baustein | Umfang |
|---|---|
| Phasenakkumulator, 24 Bit, je Stimme | ein paar Zeilen |
| Dreieck, Sägezahn, Rechteck mit Pulsweite | je eine Formel auf den oberen Bits |
| Rauschen: 23-Bit-LFSR, Abgriffe 22 und 17 | ein Schieberegister |
| Ringmodulation (KLING braucht sie) | Vorzeichen aus der Nachbarstimme |
| ADSR mit den 16 festen Raten des SID | eine Tabelle, nichtlineare Abklingkurve |
| Gesamtlautstärke `$D418`, Bit 7 = Stimme 3 aus | ein Byte |

Web Audio allein genügt **nicht**: Sein `OscillatorNode` hat weder das
LFSR-Rauschen des SID noch dessen Ringmodulation, und seine Hüllkurven sind
linear, wo die des SID in festen Stufen nichtlinear abfallen. Man bekäme
etwas Ähnliches, nicht dasselbe. Der Weg zur Deckungsgleichheit führt über
ein **AudioWorklet**, in dem derselbe 50-Hz-Takt läuft wie im Original: Die
Automaten `SND0` bis `SND13` schreiben in ein nachgebildetes `SSID`, dieses
geht in die Registernachbildung, und die erzeugt die Abtastwerte.

### Prüfgrundlage

`Referenzen/Sounds/` enthält sechzehn Mitschnitte, deren Namen genau den
Klängen entsprechen: `schritte`, `kling`, `schlag` (Hieb), `shuriken`,
`pfeil`, `klimpern`, `cast`, `magicgate`, `gong`, `key`, `kanone`
(Explosion), `floete`, `teleport` (Magfield), `schiff`, dazu `kampf` und
`nipponsound`. Es sind Mitschnitte über mehrere Sekunden, also keine
abspielfertigen Einzelklänge — aber eine Meßlatte: Was wir erzeugen, muß
sich darüberlegen lassen.

Sie unmittelbar abzuspielen wäre der kürzere Weg, trüge aber nicht weit. Die
Schritte müssen im Takt der Bewegung kommen, das Meer moduliert endlos und
zufällig, `CAST` greift in die Gesamtlautstärke, `GATE` geht in `KEY` über,
und jeder Hieb hat eine andere Tonhöhe. Mit geschnittenen Dateien bekäme man
ein starres Abspielen; der SID gibt einem das lebendige Original.

---

## 7. Die Umsetzung

Der Klang läuft im Browser in drei Schichten, die den drei Schichten des
Originals entsprechen:

| Datei | Entspricht | Aufgabe |
|---|---|---|
| `Spiel/src/sid.ts` | dem Baustein 6581 | drei Stimmen, Wellenformen, Hüllkurven, Rauschregister |
| `Spiel/src/klaenge.ts` | `SOUNDEXE` und `SND0…SND13` | die vierzehn Automaten, `SSID`, `SOUNDCOPY`, das Meeresrauschen |
| `Spiel/src/klangwerk-worklet.ts` | dem Rasterinterrupt | ruft `bild()` alle 19656 Takte und erzeugt die Abtastwerte |
| `Spiel/src/klang.ts` | — | die Browserseite: AudioContext, Worklet anmelden, Meldungen senden |

Das Filter bleibt außen vor, weil das Original es nie beschreibt
(Abschnitt 5). Damit ist die Nachbildung bitgenau: Es gibt keine Stelle,
an der man raten müßte, wie der Baustein eines bestimmten Exemplars klingt.

### Der Abtastwert ist ein Mittelwert

Der Baustein gibt mit 985248 Werten je Sekunde aus, der Browser nimmt 44100
oder 48000. Wer daraus jeden zweiundzwanzigsten Wert herausgreift, faltet
alles oberhalb von 22 kHz in den hörbaren Bereich zurück. Beim Rauschen —
Schritte, Flügel, Meer, jeder Hieb — ist das deutlich hörbar: Der Klang wird
zu hell und zu scharf. Gemessen am Mitschnitt `schiff.mp3` lag der
Spektralschwerpunkt bei 6513 Hz statt 3918.

`Sid.takt()` summiert deshalb jeden einzelnen Takt auf, und
`Sid.abtastwert()` gibt den Mittelwert über die Takte seit dem letzten
Abtastwert zurück. Das ist keine Glättung aus Bequemlichkeit, sondern die
Bandbegrenzung, die im echten Gerät der Ausgang selbst besorgt. Die
Rechenlast bleibt bei knapp 5 % eines Kerns.

### Was gegen die Mitschnitte geprüft wurde

Mit `Werkzeuge/klangprobe.ts` lassen sich alle vierzehn Klänge als
WAV-Dateien erzeugen und neben die Mitschnitte aus `Referenzen/Sounds/`
legen:

```bash
cd Spiel && npx tsx ../Werkzeuge/klangprobe.ts /tmp/klangprobe
```

| Klang | Prüfung | Ergebnis |
|---|---|---|
| GONG | Grundton gegen `gong.mp3` | **130,1 Hz in beiden**; `SNDDAT` nennt $08B4 = 130,8 Hz |
| FLÖTE | Tonfolge gegen `floete.mp3` | 604 · 538 · 485 · 455 · 405 · 359 · 304 Hz gegen 604 · 538 · 485 · 455 · 408 · 364 · 311 |
| VERSETZEN | Frequenzrampe gegen `teleport.mp3` | über 35 Meßfenster Wert für Wert gleich: 1227 · 1227 · 1206 · 1184 … 1292 |
| GATE | gegen `magicgate.mp3` | beide stehen auf 65 Hz |
| SCHRITTE | Rhythmus gegen `schritte.mp3` | Doppelstoß im Abstand von 160 ms = acht Bilder, in beiden |
| SCHRITTE, Meer | Spektrum bis 12 kHz | Bandverteilung deckungsgleich, Schwerpunkt 13 % tiefer |
| SHURIKEN, CAST, KLIMPERN | Spitzenfrequenz | 754/754, 786/797, 1906/2013 Hz |

Oberhalb von 12 kHz läßt sich nichts prüfen: Die Mitschnitte sind mit
128 kbit/s als MP3 gepreßt und tragen dort **exakt keine Energie** mehr. Der
Vergleich der Schwerpunkte ist deshalb auf das Band darunter beschränkt.

### Zwei Namen, die nicht zusammenpaßten

Der Mitschnitt heißt `teleport.mp3`, der Klang stand im Quelltext aber unter
`MAGFIELD`. Der Grund steht in `TELFIELD` (NIPPON.asm 2701): Beim **Öffnen**
des Tores klingt Klang 6, dann läuft die Zeichensatzanimation, die Stadt wird
geladen, und beim **Ankommen** klingt Klang 12. `MAGFIELDC` gibt denselben
Klang 12, wenn das magische Feld den Spieler weggetragen hat — beides ist
dasselbe Ereignis: das Versetzen. Darum heißt Klang 12 hier `VERSETZEN`, und
beide Mitschnitte sind richtig benannt: `magicgate.mp3` ist das Tor (Klang 6),
`teleport.mp3` die Ankunft (Klang 12).

### Wie der Klang ins Spiel kommt

`main.ts` legt eine `Klang`-Instanz an und ruft `starten()` beim ersten
Tastendruck — ein frisch erzeugter AudioContext ruht, bis eine echte Eingabe
des Spielers ihn freigibt. In jedem Bild wandert `held.gestalt` zum
Klangwerk; sie entscheidet über den Schrittlaut und darüber, ob das Meer zu
hören ist. Jeder wirkliche Schritt ruft `klang.schritt()`, das nach
`MAPMOVEC` rechnet: zu Fuß Klang 7, zu Pferd Klang 8.

Im Browser gegengemessen: fünf Schritte zu Fuß ergaben fünfmal Klang 7, der
Flug zehnmal Klang 8, und ohne Meldung bleibt es still. Dieselbe Rechnung
liefert im Browser dieselben Zahlen wie in Node — der Gong kommt in beiden
auf eine Spitze von 0,6581.
