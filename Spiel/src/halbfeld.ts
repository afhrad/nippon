/**
 * **Die Figur geht in halben Feldern** — `PLRPOSX`, `MAPCX128`, `RAMPOS`.
 *
 * Das Raster der Positionen ist doppelt so fein wie das der Kacheln. Eine
 * Kachel ist 16 Punkte breit, ein Schritt acht; die Figur steht also die
 * halbe Zeit genau zwischen zwei Feldern. Belege und Paritätstabelle in
 * Dokumentation/Datenformate.md, „Die Figur geht in halben Feldern".
 *
 * Drei Stellen des Originals tragen das:
 *
 * ```
 * SETMAPCTR  INC MAPCX128        ; ein Schritt, ein Zähler
 * RAMPOS     LDA B / LSR         ; und für die Kachel: halbieren
 * RIGHTPOS   ... LSR / PHP ...   ; stehst du gerade?
 * ```
 *
 * Hier stehen die Umrechnungen und die Tabellen aus `PLPOSIT`. Wer eine
 * Kachel braucht, nimmt `feld`; wer eine Kachelmitte als Halbstelle
 * braucht, `halbfeld`.
 */
import type { Richtung } from "./typen";

/** `RAMPOS LDA B / LSR`: von der Halbstelle auf die Kachel. */
export function feld(halb: number): number {
  return halb >> 1;
}

/** Die Mitte einer Kachel als Halbstelle — die Umkehrung von `feld`. */
export function halbfeld(kachel: number): number {
  return kachel * 2;
}

/**
 * `RIGHTPOS` — steht die Figur auf dem Kachelraster?
 *
 * ```
 * RIGHTPOS  LDA MAPCX128 / CLC / ADC ATTACKSPA
 *           LSR / PHP / ASL / TAY
 *           LDA MAPCY128 / CLC / ADC ATTACKZEI
 *           LSR / PHP / ASL
 *           PLP / BCS RIGHTPOSX
 * ```
 *
 * Beide Koordinaten müssen gerade sein. Fünf Stellen fragen danach:
 * `ICON14` (Schatz heben), `SEARCHEXE` und `CSEARCH` (suchen), `SPELL5`
 * (Mauern durchschreiten) und `LEAVESHIP`. Wer dazwischensteht, hat
 * keine Kachel unter sich, und `ICON14` antwortet „HIER IST NICHTS".
 */
export function stehtGerade(halbSpalte: number, halbZeile: number): boolean {
  return (halbSpalte & 1) === 0 && (halbZeile & 1) === 0;
}

/** Wie weit ein Schritt trägt: eine halbe Kachel. */
export const SCHRITTWEITE = 1;

/**
 * `MAPMOVDAT DAT 128,00,129,1` — die Reihenfolge, in der das Original
 * seine Richtungen führt: oben, unten, links, rechts.
 */
export const RICHTUNGEN: readonly Richtung[] =
  ["oben", "unten", "links", "rechts"];

/**
 * **Welche zwei Halbfelder ein Schritt berührt** — `PLPOSIT` mit
 * `PLPOSDATX/Y` für das erste und `PLPOSDATS/Z` für das zweite.
 *
 * ```
 * PLPOSDATX  DAT 0,0,255,2,0      ; 255 ist -1
 * PLPOSDATY  DAT 255,2,0,0,0
 * PLPOSDATS  DAT 1,1,0,0,1
 * PLPOSDATZ  DAT 0,0,1,1,1
 * ```
 *
 * Die Figur belegt **2 × 2 Halbfelder**, also genau eine Kachel. Vor ihr
 * liegen deshalb zwei Halbfelder nebeneinander, und `PLPOSCMP` fragt
 * beide: Ist eines gesperrt, bleibt sie stehen. Nach `RAMPOS` sind das
 * ein oder zwei Kacheln — steht sie gerade, dieselbe zweimal.
 *
 * Der fünfte Eintrag ist kein Schritt, sondern die Figur selbst: `(0,0)`
 * und `(+1,+1)`, ihre eigenen beiden Ecken. Daher `UNTER_MIR`.
 */
export interface Halbstelle {
  spalte: number;
  zeile: number;
}

const ERSTES: Record<Richtung | "unterMir", Halbstelle> = {
  oben:    { spalte: 0,  zeile: -1 },
  unten:   { spalte: 0,  zeile: 2 },
  links:   { spalte: -1, zeile: 0 },
  rechts:  { spalte: 2,  zeile: 0 },
  unterMir: { spalte: 0, zeile: 0 },
};

const ZWEITES: Record<Richtung | "unterMir", Halbstelle> = {
  oben:    { spalte: 1, zeile: 0 },
  unten:   { spalte: 1, zeile: 0 },
  links:   { spalte: 0, zeile: 1 },
  rechts:  { spalte: 0, zeile: 1 },
  unterMir: { spalte: 1, zeile: 1 },
};

/** Die beiden Kacheln, die ein Schritt in diese Richtung berührt. */
export function beruehrteFelder(
  halbSpalte: number, halbZeile: number, richtung: Richtung | "unterMir",
): readonly [Halbstelle, Halbstelle] {
  const a = ERSTES[richtung];
  const b = ZWEITES[richtung];
  const erste = {
    spalte: feld(halbSpalte + a.spalte), zeile: feld(halbZeile + a.zeile),
  };
  return [erste, {
    spalte: feld(halbSpalte + a.spalte + b.spalte),
    zeile: feld(halbZeile + a.zeile + b.zeile),
  }];
}

/**
 * `SETEPOSIN` gleicht die halbe Stellung mit acht Punkten aus:
 *
 * ```
 * LDA MAPCX128 / LSR
 * LDA #0
 * BCC SETEPOSC
 * SBC #8                ; Halbstellung: acht Punkte nach links
 * SETEPOSC ADC SEPOSDTXL,Y
 * ```
 *
 * Die Sprites der Gegner und Stadtleute sitzen im **ganzen** Kachelraster
 * (`SPRORIGIN` rundet mit `AND #254` ab); steht die Figur dazwischen, wird
 * alles um acht Punkte verschoben. Dasselbe gilt für die Karte, die
 * ohnehin in Achtpunktschritten scrollt (`SCROLLFL = 7`).
 */
export const HALBER_VERSATZ = 8;

export function punktversatz(halb: number): number {
  return (halb & 1) === 0 ? 0 : -HALBER_VERSATZ;
}
