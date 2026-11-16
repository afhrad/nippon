import type { Stadtdaten } from "./stadt";

/**
 * Was geschieht beim Knopfdruck?
 *
 * Das Original prüft **zuerst den Ort** und erst danach das Symbol
 * (`PLAYERC` in NIPPON.asm):
 *
 * ```
 * PLAYERC   JSR SEARCHEXE
 *           BMI PLAYERCA      ; nichts gefunden → Symbolmenü
 *           BEQ PLAYERCB      ; Stadt → CITYLOAD
 *           CMP #1 ...        ; Tor → TELFIELD, usw.
 * PLAYERCA  JMP ICONMAIN
 * ```
 *
 * Steht die Figur also auf einer Stadt, öffnet der Knopf die Stadt — ganz
 * gleich, welches Symbol gerade gewählt ist.
 */
export type Knopfdruck =
  | { art: "stadt"; stadt: Stadtdaten }
  | { art: "symbol"; nr: number };

export function knopfdruck(
  aufWeltkarte: boolean,
  stadtHier: Stadtdaten | undefined,
  gewaehltesSymbol: number,
): Knopfdruck {
  if (aufWeltkarte && stadtHier) {
    return { art: "stadt", stadt: stadtHier };
  }
  return { art: "symbol", nr: gewaehltesSymbol };
}
