/**
 * Die Tore der Weltkarte und die magischen Felder der Städte.
 *
 * Das Original kennt zwei Arten, versetzt zu werden, und beide hängen an
 * `PLAYERC`: `SEARCHEXE` liefert 1 für ein Tor und 5 für ein magisches
 * Feld, und der Verteiler springt nach `TELFIELD` oder `MAGFIELD`.
 *
 * ```asm
 * PLAYERCC  JMP TELFIELD      ; SEARCHEXE = 1, auf der Weltkarte
 * PLAYERCE  JMP MAGFIELD      ; SEARCHEXE = 5, in einer Stadt
 * ```
 *
 * Beide enden auf `JMP TELFAGE`: Jede Versetzung kostet null bis sieben
 * Jahre Lebenszeit, ohne daß das Datum vorrückt (siehe `zeit.ts`).
 *
 * **Die Richtung ist nicht symmetrisch.** Ein Tor führt immer in die
 * Stadt, die `TELFLDDAT` an derselben Stelle nennt; ein magisches Feld
 * führt zu dem Tor, das sein drittes Byte nennt. Achtzehn Städte haben
 * ein solches Feld, aber es gibt nur dreizehn Tore — mehrere Städte
 * teilen sich also einen Ausgang. Tor 1 nimmt UBAMACHI und FUNATABI auf.
 */
import { TORSYMBOL } from "./held";
import type { Charakter, Fundstelle } from "./typen";

/** `TELFLDTXT` */
export const KEIN_TORSYMBOL = ["IHR BESITZT KEIN", "PASSENDES TORSYMBOL"];

/** Was ein Druck auf ein Versetzungsfeld bewirkt. */
export type Versetzung =
  | { art: "nichts"; text: string[] }
  | { art: "inStadt"; stadt: number }
  | { art: "aufKarte"; spalte: number; zeile: number };

/**
 * Steht der Held auf einem Tor? Gibt den Index zurück, sonst −1.
 *
 * `SEARCHEXE` vergleicht die Weltposition mit `GPOSRAM`, dreizehn
 * Einträgen aus `MECHKDTB`.
 */
export function torAn(tore: Fundstelle[], spalte: number, zeile: number): number {
  return tore.findIndex((t) => t.spalte === spalte && t.zeile === zeile);
}

/**
 * `TELFIELD` — durch ein Tor in eine Stadt.
 *
 * ```asm
 * TELFIELD   LDA GATSYMBL
 *            BNE TELFIELDA
 *            ...                ; kein Symbol: nur der Hinweis
 * TELFIELDA  STX FOUNDVAR
 *            DEC GATSYMBL       ; eines verbraucht
 *            LDA #6 / JSR SETVOICE1   ; Klang 6: GATE
 *            ...                      ; acht Takte Toranimation
 *            LDA TELFLDDAT,X
 *            TAX
 * TELFIELDC  JSR CITYLOAD
 * ```
 *
 * Das Symbol wird **vor** der Reise verbraucht, nicht danach.
 */
export function durchsTor(held: Charakter, nr: number,
                          torziele: number[]): Versetzung {
  if ((held.waren[TORSYMBOL] ?? 0) === 0) {
    return { art: "nichts", text: KEIN_TORSYMBOL };
  }
  const ziel = torziele[nr];
  if (ziel === undefined) return { art: "nichts", text: KEIN_TORSYMBOL };
  held.waren[TORSYMBOL] = (held.waren[TORSYMBOL] ?? 0) - 1;
  return { art: "inStadt", stadt: ziel };
}

/**
 * `MAGFIELD` — vom magischen Feld einer Stadt zurück auf die Weltkarte.
 *
 * ```asm
 * MAGFIELD   LDA CMFPOS+2
 *            ASL / ASL / TAX        ; vier Bytes je Eintrag
 * MAGFIELDA  LDA GPOSRAM,X          ; die Position des Tors
 *            STA PLRPOSX,Y
 *            ...
 *            LDA PLRPOSY
 *            SBC #1                 ; ein Feld darüber absetzen
 *            STA PLRPOSY
 * ```
 *
 * Das `SBC #1` ist kein Schönheitsfehler, sondern Notwendigkeit: Setzte
 * es den Helden auf das Tor selbst, stünde er sofort wieder auf einem
 * Versetzungsfeld. Ein Feld darüber ist er frei.
 *
 * Kein Torsymbol nötig — der Rückweg ist umsonst, nur die Jahre kostet er.
 */
export function ausDerStadt(tore: Fundstelle[], index: number): Versetzung {
  const tor = tore[index];
  if (!tor) return { art: "nichts", text: KEIN_TORSYMBOL };
  return { art: "aufKarte", spalte: tor.spalte, zeile: tor.zeile - 1 };
}
