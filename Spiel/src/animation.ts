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

/**
 * **Die vier Sondersprites der Spielfigur**, in der Reihenfolge, in der
 * sie in `div spr` und im Speicher stehen: `SWIMSHP` 251, `MEDISHP` 252,
 * `SLEEPSHP1` 253, `SLEEPSHP2` 254 ($FEC0 bis $FFBF).
 *
 * Sie treten an die Stelle des Laufbildes, **auch an die Stelle von
 * Schiff und Pferd**: `ASLEEP` und `ICON6` schreiben den Spritezeiger
 * geradeheraus, ohne nach der Gestalt zu fragen.
 */
export const SONDER_SCHWIMMT = 0;
export const SONDER_MEDITIERT = 1;
export const SONDER_SCHLAEFT = 2;
export const SONDER_SCHLAEFT_AN_BORD = 3;

/**
 * Welches Schlafbild gilt — `ASLEEP` entscheidet nach `SHAPE`:
 *
 * ```
 * ASLEEPG  LDA SHAPE / CMP #1 / BEQ ASLEEPC    ; Schiff  -> SLEEPSHP2
 *          CMP #2 / BNE ASLEEPD                ; zu Fuss -> SLEEPSHP1
 *          JSR LSTEEDIN                        ; Pferd: absteigen,
 * ASLEEPD  LDA #SLEEPSHP1                      ; dann wie zu Fuss
 * ```
 *
 * Wer reitet, steigt also vorher ab; nur an Bord schläft man anders.
 */
export function schlafbild(gestalt: number): number {
  return gestalt === 1 ? SONDER_SCHLAEFT_AN_BORD : SONDER_SCHLAEFT;
}

/**
 * **In der Stadt sehen vier Gestalten anders aus.**
 *
 * Die 16 Gestalten liegen im Original von $D000 bis $EFFF, vier Dateien zu
 * je vier Gestalten. Die dritte davon wird nachgeladen: `WSPRLOAD` holt acht
 * Blöcke von Spur 34, Sektor 13 nach `WSPRRAM` — und $E000 ist Spriteblock
 * 128, also Gestalt 8.
 *
 * Weil `CITYLOAD` vorher die Diskette wechseln läßt (`DISKWAIT` mit 5 für die
 * Städte 0–19, 6 für 20–39), ist es in der Stadt ein anderer Block: Auf
 * NIPPON1B steht dort Byte für Byte `enemy 3` (Wani, Dargon …), auf NIPPON2A
 * und 2B `enemy 3a` — Philosoph, Wache, Geisha. Dieselben zehn Blöcke tragen
 * auch die Gegnerwerte, weshalb die Arten 8–11 und 24–27 in der Stadt
 * durchweg andere Werte haben.
 *
 * Im erzeugten Bild liegt die Stadtfassung als Gestalt 16 bis 19.
 */
export const STADTGESTALT_AB = 8;
export const STADTGESTALT_BIS = 11;
export const STADTGESTALT_VERSATZ = 16;

/** Welche Gestalt zu zeichnen ist — in der Stadt die nachgeladene Fassung. */
export function gestaltFuerOrt(gestalt: number, inStadt: boolean): number {
  if (!inStadt) return gestalt;
  if (gestalt < STADTGESTALT_AB || gestalt > STADTGESTALT_BIS) return gestalt;
  return STADTGESTALT_VERSATZ + (gestalt - STADTGESTALT_AB);
}

export interface Lauf {
  /** Welches der beiden Bilder gerade gilt. */
  bild: 0 | 1;
}

/** Zeiger auf die Sprite-Lage einer Gestalt. */
export function lage(gestalt: number, richtung: Richtung, bild: number): number {
  return gestalt * LAGEN_JE_GESTALT + RICHTUNG_NR[richtung] * BILDER_JE_RICHTUNG
    + (bild & 1);
}

/**
 * Dasselbe für eine bereits als Zahl vorliegende Richtung (0–3).
 *
 * `inStadt` wählt den nachgeladenen Spriteblock — siehe `gestaltFuerOrt`.
 */
export function lageNr(gestalt: number, richtungNr: number, bild: number,
                       inStadt = false): number {
  return gestaltFuerOrt(gestalt, inStadt) * LAGEN_JE_GESTALT
    + (richtungNr & 3) * BILDER_JE_RICHTUNG + (bild & 1);
}

/** Einen Schritt weiter: das Bild wechselt (`EOR #1` im Original). */
export function schrittAnimieren(lauf: Lauf): void {
  lauf.bild = lauf.bild ? 0 : 1;
}

/** Stehenbleiben: zurück auf das Grundbild. */
export function stehen(lauf: Lauf): void {
  lauf.bild = 0;
}
