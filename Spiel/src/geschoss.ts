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
 * Wie lange ein stehender Hieb liegenbleibt — `PLRHIT LDA #25`.
 *
 * Fünfundzwanzig Durchläufe zu zwanzig Millisekunden, also eine halbe
 * Sekunde. Bei unserem feineren Takt sind das fünfzig Schritte.
 */
export const HIEB_TAKTE = 50;

/** Die vier Richtungen als Versatz — `MENPDATA`/`MENPDATB`. */
const VERSATZ: readonly (readonly [number, number])[] = [
  [0, -1], [0, 1], [-1, 0], [1, 0],
];

export interface Geschoss {
  /** Die Waffennummer: sie bestimmt Form, Farbe und Schaden. */
  waffe: number;
  /** Das Feld, von dem aus geschossen wurde. */
  spalte: number;
  zeile: number;
  /** 0 oben, 1 unten, 2 links, 3 rechts — wie `PLRDIR`. */
  richtung: number;
  /** `SMJOBPTR`: 0 bis 3 fliegt, 6 steht. */
  job: number;
  /** Wie weit es seit dem Abschuß gekommen ist, in Bildpunkten. */
  punkte: number;
  /** Takte, bis ein stehender Hieb vergeht (`PLRHITCTR`). */
  lebt: number;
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
 * Es entsteht auf dem Feld **vor** dem Schützen, nicht auf seinem
 * eigenen: `PLRHIT` rechnet `MAPCX128 + ATTACKSPA`, und `ATTACKSPA`
 * zeigt schon in die Blickrichtung.
 */
export function abfeuern(
  waffe: Waffe, spalte: number, zeile: number, richtung: number,
  schuetze: number | null = null,
): Geschoss {
  const [dx, dy] = VERSATZ[richtung] ?? VERSATZ[0]!;
  return {
    waffe: waffe.nr,
    spalte: spalte + dx,
    zeile: zeile + dy,
    richtung,
    job: geschossJob(waffe, richtung),
    punkte: 0,
    lebt: HIEB_TAKTE,
    schuetze,
  };
}

/** Das Feld, auf dem ein Geschoß gerade liegt. */
export function geschossfeld(g: Geschoss): [number, number] {
  if (g.job === JOB_STEHT) return [g.spalte, g.zeile];
  const [dx, dy] = VERSATZ[g.richtung] ?? VERSATZ[0]!;
  const felder = Math.round(g.punkte / KACHEL);
  return [g.spalte + dx * felder, g.zeile + dy * felder];
}

/** Wo es zu zeichnen ist, in Bildpunkten vom Startfeld aus. */
export function geschosspunkt(g: Geschoss): [number, number] {
  if (g.job === JOB_STEHT) return [g.spalte * KACHEL, g.zeile * KACHEL];
  const [dx, dy] = VERSATZ[g.richtung] ?? VERSATZ[0]!;
  return [g.spalte * KACHEL + dx * g.punkte,
          g.zeile * KACHEL + dy * g.punkte];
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
