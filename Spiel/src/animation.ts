import type { Richtung } from "./typen";

/**
 * Sprite-Zeiger und Laufanimation, nach `PLSPRANI` (Spielfigur) und
 * `MEJOB3A` (Gegner und Stadtleute) in NIPPON.asm.
 *
 * Der Zeiger eines Sprites ist aufgebaut als
 *
 * ```
 * Gestalt × 8  +  Richtung × 2  +  Bild
 *   Bit 3–7        Bit 1–2        Bit 0
 * ```
 *
 * Jede Gestalt hat also vier Richtungen zu je **zwei Bildern**. Im Stehen
 * zeigt das Original das erste Bild; **beim Laufen wechselt es** — bei der
 * Spielfigur alle vier Durchläufe (`PLANICTR`), bei Gegnern jeden zweiten
 * Schritt ihres Zählers.
 */

export const LAGEN_JE_GESTALT = 8;
export const BILDER_JE_RICHTUNG = 2;

/** Richtungsnummern aus `MAPMOVDAT`: `DAT 128,00,129,1 ; OB,UN,LI,RE`. */
export const RICHTUNG_NR: Record<Richtung, number> = {
  oben: 0, unten: 1, links: 2, rechts: 3,
};

/** Sprite 251 — die Figur schwimmt (`SWIMSHP`). */
export const SCHWIMM_LAGE = 251;

export interface Lauf {
  /** Welches der beiden Bilder gerade gilt. */
  bild: 0 | 1;
}

/** Zeiger auf die Sprite-Lage einer Gestalt. */
export function lage(gestalt: number, richtung: Richtung, bild: number): number {
  return gestalt * LAGEN_JE_GESTALT + RICHTUNG_NR[richtung] * BILDER_JE_RICHTUNG
    + (bild & 1);
}

/** Dasselbe für eine bereits als Zahl vorliegende Richtung (0–3). */
export function lageNr(gestalt: number, richtungNr: number, bild: number): number {
  return gestalt * LAGEN_JE_GESTALT + (richtungNr & 3) * BILDER_JE_RICHTUNG
    + (bild & 1);
}

/** Einen Schritt weiter: das Bild wechselt (`EOR #1` im Original). */
export function schrittAnimieren(lauf: Lauf): void {
  lauf.bild = lauf.bild ? 0 : 1;
}

/** Stehenbleiben: zurück auf das Grundbild. */
export function stehen(lauf: Lauf): void {
  lauf.bild = 0;
}
