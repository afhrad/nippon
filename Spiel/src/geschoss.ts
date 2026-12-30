/**
 * Die Waffen, die durch die Luft gehen — `WEAPONON` und `MEJOB0` bis
 * `MEJOB3` aus `NIPPON.asm`.
 *
 * Im Original ist der Kampf keine Rechnung, sondern ein Gegenstand auf
 * dem Bildschirm: Jeder Hieb legt ein Sprite auf Platz 4 an, und dieses
 * Sprite trifft, wen es berührt. Nah- und Fernkampf benutzen **dieselbe**
 * Mechanik; der einzige Unterschied ist ein Job:
 *
 * ```asm
 * MEJOB6          RTS
 * ```
 *
 * Job 6 tut nichts — das Sprite bleibt vor der Figur stehen. Das ist der
 * Schlag. Die Jobs 0 bis 3 bewegen es, und das ist der Schuß. Welche
 * Waffe welchen Job bekommt, entscheidet `WEAPONON`:
 *
 * ```asm
 *                 CMP #8            ;SPEER
 *                 BEQ WEAPONOND     ; der Speer behält die Richtung
 *                 BIT IB
 *                 BMI WEAPONOND     ; Bit 7 von SHOTCOL: Fernwaffe
 *                 LDA #6
 *                 STA SHOTJOB       ; sonst: stehenbleiben
 * ```
 *
 * Siehe [Kampfsystem.md](../../Dokumentation/Kampfsystem.md) Abschnitt 2a
 * und [E-035](../../Dokumentation/Entscheidungen.md).
 */

import { KACHEL, type Richtung } from "./typen";
import type { Waffe } from "./kampf";

/** `MEJOB6` — der Job, der nichts tut: die Waffe bleibt stehen. */
export const JOB_STEHT = 6;

/**
 * Die erste Sprite-Nummer in `geschosse.png`.
 *
 * `shots` hält die Sprites 216 bis 247, `shots 2` die drei letzten.
 * `SHOTSHAPE` nennt absolute Nummern; im Bildstreifen zählen wir ab
 * null, darum dieser Abzug.
 */
export const GESCHOSS_ERSTES = 216;

/**
 * Wie weit ein Geschoß je Durchlauf fliegt.
 *
 * `MEJOB3 LDA #2 / JSR SPRMOVE` bewegt das Sprite um zwei Bildpunkte,
 * fünfzigmal in der Sekunde. Eine Kachel ist sechzehn Punkte breit, also
 * gut sechs Kacheln je Sekunde. Wir takten doppelt so fein und nehmen
 * darum die Hälfte je Schritt — dieselbe Geschwindigkeit.
 */
export const PUNKTE_JE_TAKT = 1;

/**
 * Wie lange ein Hieb dauert — `PLRHIT LDA #25 / STA PLRHITCTR`.
 *
 * Fünfundzwanzig Durchläufe der Hauptschleife, und jeder davon wartet
 * eine volle Zeitgeberrunde:
 *
 * ```asm
 * PLRHITCHD       LDA PLRHITCTR
 *                 BEQ PLRHITCHX
 *                 LDA #128
 *                 SEC
 *                 JSR MAINTIMER     ; CIA1-Timer auf $8080 setzen
 *                 CLC
 *                 JSR MAINTIMER     ; und auf den Unterlauf warten
 *                 DEC PLRHITCTR
 * ```
 *
 * `MAINTIMER` schreibt den Wert in **beide** Timerbytes, der Zähler
 * steht also auf $8080 = 32896 Takten. Bei 985248 Hz sind das 33,4
 * Millisekunden je Durchlauf und **835 Millisekunden** für den ganzen
 * Hieb — nicht die halbe Sekunde, die hier bis Sitzung 136 stand.
 *
 * Diese Zahl ist mehr als die Lebensdauer eines Sprites: Solange
 * `PLRHITCTR` läuft, kommt `PLAYER` gar nicht erst bis zum Joystick
 * (siehe `HIEB_SPERRE` in main.ts).
 */
export const HIEB_TAKTE = 83;

/** Die vier Richtungen als Versatz — `MENPDATA`/`MENPDATB`. */
const VERSATZ: readonly (readonly [number, number])[] = [
  [0, -1], [0, 1], [-1, 0], [1, 0],
];

export interface Geschoss {
  /** Die Waffennummer: sie bestimmt Form, Farbe und Schaden. */
  waffe: number;
  /**
   * Das **Feld** für die Trefferprüfung — `SMXPOS+4` und `SMYPOS+4`.
   * Ganze Kacheln: `PLRHITB` rechnet die Stelle des Schützen mit `LSR`
   * herunter, und `WEAPONON0` zählt davon eine Kachel weiter.
   */
  spalte: number;
  zeile: number;
  /**
   * Die **Sprite-Stelle** in halben Feldern — davon unabhängig.
   *
   * ```asm
   * WEAPONON0       LDA V1+3,Y
   *                 STA V1+11,Y
   *                 LDA V1+4,Y
   *                 SEC
   *                 SBC #16
   *                 STA V1+12,Y
   * ```
   *
   * `WEAPONON` übernimmt die Spritekoordinate des **Schützen** und zieht
   * genau sechzehn Punkte ab. Das Geschoß hängt damit punktgenau an dem,
   * der es geworfen hat, und nicht am Kachelraster — wer zwischen zwei
   * Feldern steht, wirft trotzdem von sich selbst aus.
   */
  halbSpalte: number;
  halbZeile: number;
  /** 0 oben, 1 unten, 2 links, 3 rechts — wie `PLRDIR`. */
  richtung: number;
  /** `SMJOBPTR`: 0 bis 3 fliegt, 6 steht. */
  job: number;
  /** Wie weit es seit dem Abschuß gekommen ist, in Bildpunkten. */
  punkte: number;
  /** Takte, bis ein stehender Hieb vergeht (`PLRHITCTR`). */
  lebt: number;
  /**
   * Ob die Waffe schon jemanden berührt hat — `SMFIXPERS+4`, Bit 6.
   *
   * ```asm
   * PLRHITCHK       BIT SMFIXPERS+4
   *                 BMI PLRHITCHD     ; Bit 7: gar keine Waffe da
   *                 BVS PLRHITCHD     ; Bit 6: hat schon berührt
   * ...
   * PLRHITCHC       LDY AKTSPRITE
   *                 LDA SMFIXPERS+4
   *                 ORA #64           ; und ab jetzt nie wieder
   *                 STA SMFIXPERS+4
   * ```
   *
   * **Ein Hieb wird genau einmal gerechnet.** Das Bit wird bei der
   * Berührung gesetzt, nicht erst beim Treffer: Auch der Fehlschlag ist
   * verbraucht. Der stehende Hieb bleibt danach noch liegen, aber er
   * richtet nichts mehr aus.
   */
  hatBeruehrt: boolean;
  /** Wer geschossen hat. `null` ist der Spieler. */
  schuetze: number | null;
}

/**
 * Welchen Job eine Waffe bekommt — fliegen oder stehenbleiben.
 *
 * `richtungsart` kommt aus `SHOTCOL`: Bit 6 sagt, ob die Form von der
 * Richtung abhängt, Bit 7 ist die Fernwaffe. Der Speer (Nummer 8) wird
 * in `WEAPONON` eigens genannt und fliegt, obwohl er wie eine
 * Nahkampfwaffe aussieht.
 */
export function geschossJob(waffe: Waffe, richtung: number): number {
  return waffe.fernwaffe || waffe.nr === SPEER ? richtung : JOB_STEHT;
}

/** `CMP #8 ;SPEER` — die einzige Waffe, die `WEAPONON` beim Namen nennt. */
export const SPEER = 8;

/** `PLRHITB LDX #17` — wer reitet oder segelt, schießt mit der Kanone. */
export const KANONE = 17;

/** Die Blickrichtung als Nummer, wie `PLRDIR` sie führt. */
export const RICHTUNGSNR: Record<Richtung, number> = {
  oben: 0, unten: 1, links: 2, rechts: 3,
};

/**
 * Die Sprite-Nummer eines Geschosses.
 *
 * ```asm
 *                 LDA #0
 *                 BIT IB
 *                 BVC WEAPONONC     ; Bit 6 aus: ein Bild für alle Richtungen
 *                 LDA SHOTJOB
 *                 CPY #8
 *                 BNE WEAPONONE
 *                 AND #2            ; der Speer: nur zwei Bilder
 *                 JMP WEAPONONC
 * WEAPONONE       BIT IB
 *                 BPL WEAPONONC
 *                 ASL               ; die Bogen: Versatz mal zwei
 * WEAPONONC       CLC
 *                 ADC SHOTSHAPE,Y
 * ```
 *
 * Wichtig ist die Reihenfolge: Die Form wird noch mit der **Richtung**
 * gerechnet. Erst danach setzt `WEAPONON` den Job auf 6.
 */
export function geschossForm(waffe: Waffe, richtung: number): number {
  switch (waffe.richtungsart) {
    case "keine":    return waffe.form;
    case "halb":     return waffe.form + (richtung & 2);
    case "doppelt":  return waffe.form + richtung * 2;
    default:         return waffe.form + richtung;
  }
}

/**
 * Ein Geschoß anlegen — `WEAPONON`.
 *
 * Es entsteht **vor** dem Schützen, nicht auf dessen eigener Stelle. Die
 * Stelle des Schützen kommt in halben Feldern herein, denn so führt das
 * Original sie: `PLRHIT` rechnet `MAPCX128 + ATTACKSPA`. Daraus werden
 * zwei verschiedene Dinge, wie im Original auch:
 *
 * * die **Kachel** für die Trefferprüfung — `LSR`, dann eine Kachel
 *   weiter (`PLRHITB` und `WEAPONON0`);
 * * die **Sprite-Stelle** — zwei halbe Felder weiter, also die sechzehn
 *   Punkte, die `WEAPONON` von der Koordinate des Schützen abzieht.
 */
export function abfeuern(
  waffe: Waffe, halbSpalte: number, halbZeile: number, richtung: number,
  schuetze: number | null = null,
): Geschoss {
  const [dx, dy] = VERSATZ[richtung] ?? VERSATZ[0]!;
  return {
    waffe: waffe.nr,
    spalte: (halbSpalte >> 1) + dx,
    zeile: (halbZeile >> 1) + dy,
    halbSpalte: halbSpalte + 2 * dx,
    halbZeile: halbZeile + 2 * dy,
    richtung,
    job: geschossJob(waffe, richtung),
    punkte: 0,
    lebt: HIEB_TAKTE,
    hatBeruehrt: false,
    schuetze,
  };
}

/**
 * Die Waffe hat jemanden berührt — `PLRHITCHC` und `KOLL1EXE`.
 *
 * Beide Routinen tun dasselbe: Sie setzen Bit 6 und schalten danach die
 * **Fernwaffe** vom Platz, die Nahkampfwaffe aber nicht.
 *
 * ```asm
 *                 LDA SMCOL+4
 *                 BMI PLRHITCHE     ; Bit 7 von SHOTCOL: Fernwaffe → weg
 * ```
 */
export function beruehrt(g: Geschoss, fernwaffe: boolean): void {
  g.hatBeruehrt = true;
  if (fernwaffe) g.lebt = 0;
}

/** Das Feld, auf dem ein Geschoß gerade liegt. */
export function geschossfeld(g: Geschoss): [number, number] {
  if (g.job === JOB_STEHT) return [g.spalte, g.zeile];
  const [dx, dy] = VERSATZ[g.richtung] ?? VERSATZ[0]!;
  const felder = Math.round(g.punkte / KACHEL);
  return [g.spalte + dx * felder, g.zeile + dy * felder];
}

/**
 * Wo es zu zeichnen ist, in Bildpunkten der Weltstelle.
 *
 * Ein halbes Feld ist ein halbe Kachel, also acht Punkte — darum wird
 * die Sprite-Stelle mit acht genommen und nicht mit sechzehn.
 */
export function geschosspunkt(g: Geschoss): [number, number] {
  const px = g.halbSpalte * (KACHEL / 2);
  const py = g.halbZeile * (KACHEL / 2);
  if (g.job === JOB_STEHT) return [px, py];
  const [dx, dy] = VERSATZ[g.richtung] ?? VERSATZ[0]!;
  return [px + dx * g.punkte, py + dy * g.punkte];
}

/**
 * Ein Takt für alle Geschosse: fliegen lassen und vergehen lassen.
 *
 * Gibt zurück, welche noch da sind. Zwei Dinge beenden ein Geschoß, und
 * sie gelten nicht für dieselben Waffen:
 *
 * ```asm
 *                 DEC PLRHITCTR
 *                 BNE PLRHITCHX
 *                 LDA SMCOL+4
 *                 BMI PLRHITCHX     ; Fernwaffe: bleibt, fliegt weiter
 * PLRHITCHE       LDX #4
 *                 JSR SPRITEOFF     ; Nahkampfwaffe: weg
 * ```
 *
 * Ein **stehender Hieb** vergeht nach `PLRHITCTR` Takten. Ein
 * **fliegendes Geschoß** läuft weiter, bis es trifft oder aus dem Bild
 * fliegt — dort nimmt `MEJOB3` es mit `SPRITEOFF` vom Platz.
 */
export function geschosseTakten(
  geschosse: Geschoss[], sichtbar: (spalte: number, zeile: number) => boolean,
): Geschoss[] {
  const bleiben: Geschoss[] = [];
  for (const g of geschosse) {
    if (g.job === JOB_STEHT) {
      if (--g.lebt > 0) bleiben.push(g);
      continue;
    }
    g.punkte += PUNKTE_JE_TAKT;
    const [s, z] = geschossfeld(g);
    if (sichtbar(s, z)) bleiben.push(g);
  }
  return bleiben;
}
