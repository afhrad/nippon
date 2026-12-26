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
| 12 | MAGFIELD | `$4E00` | — | `$21` Sägezahn | `$88` | `$8C` | 1 |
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
| 12 MAGFIELD | Teleport angekommen, Magiefeld | NIPPON.asm 2732, 2756; ICONS.asm 1422 |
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
| MAGFIELD | Frequenzrampe über eine Bitschieberei, 64 Stufen, danach Gate zu |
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
