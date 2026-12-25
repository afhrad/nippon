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
 * gleich, welches Symbol gerade gewählt ist. Dasselbe gilt für ein Schiff:
 * `SEARCHEXE` liefert dafür die 6, und `PLAYERCF` springt nach
 * `ENTERSHIP`. Man wählt kein Symbol, um an Bord zu gehen; man steht auf
 * dem Schiff und drückt.
 *
 * `SEARCHEXE` sieht dabei zuerst auf die Kachel unter der Figur — Schiff
 * oder Pferd — und sucht erst danach in den Positionslisten für Städte,
 * Tore und Magiefelder.
 */
export type Knopfdruck =
  | { art: "stadt"; stadt: Stadtdaten }
  | { art: "schiff" }
  | { art: "pferd" }
  | { art: "symbol"; nr: number };

export function knopfdruck(
  aufWeltkarte: boolean,
  stadtHier: Stadtdaten | undefined,
  gewaehltesSymbol: number,
  aufSchiffskachel = false,
  aufPferdekachel = false,
): Knopfdruck {
  if (aufSchiffskachel) return { art: "schiff" };
  // `SEARCHEXE` liefert 7 für das Pferd, und `PLAYERC` springt damit
  // nach `ENTERSTED`, bevor das Symbol überhaupt gelesen wird.
  if (aufPferdekachel) return { art: "pferd" };
  if (aufWeltkarte && stadtHier) {
    return { art: "stadt", stadt: stadtHier };
  }
  return { art: "symbol", nr: gewaehltesSymbol };
}
