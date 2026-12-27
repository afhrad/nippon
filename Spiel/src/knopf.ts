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
  /**
   * Der einundvierzigste Eintrag in `CPOSRAM` - `MECHKDTB DAT 41,...`.
   * Es gibt nur vierzig Staedte; der letzte Ort ist keine, sondern der
   * Schaedel, und `CITYLOAD` schickt ihn weiter:
   *
   * ```asm
   * CITYLOAD   STX CITYNR
   *            CPX #40
   *            BCC CITYLOADF
   *            JMP ENDLOAD
   * ```
   */
  | { art: "schaedel" }
  | { art: "schiff" }
  | { art: "pferd" }
  /** `SEARCHEXE` = 1: ein Tor der Weltkarte, `PLAYERCC`. */
  | { art: "tor"; nr: number }
  /** `SEARCHEXE` = 5: das magische Feld einer Stadt, `PLAYERCE`. */
  | { art: "magfeld"; index: number }
  | { art: "symbol"; nr: number };

export function knopfdruck(
  aufWeltkarte: boolean,
  stadtHier: Stadtdaten | undefined,
  gewaehltesSymbol: number,
  aufSchiffskachel = false,
  aufPferdekachel = false,
  /** Auf welchem Tor der Weltkarte die Figur steht, sonst −1. */
  torNr = -1,
  /** Der Index aus `CMFPOS+2`, wenn sie in der Stadt auf dem Feld steht. */
  magfeld: number | null = null,
  /** Ob sie auf dem Schaedel steht - dem einundvierzigsten Ort. */
  aufSchaedel = false,
): Knopfdruck {
  if (aufSchiffskachel) return { art: "schiff" };
  // `SEARCHEXE` liefert 7 für das Pferd, und `PLAYERC` springt damit
  // nach `ENTERSTED`, bevor das Symbol überhaupt gelesen wird.
  if (aufPferdekachel) return { art: "pferd" };
  // Der Schaedel steht in derselben Liste wie die Staedte, nur hinter
  // ihnen - darum wird er hier geprueft und nicht anderswo.
  if (aufWeltkarte && aufSchaedel) return { art: "schaedel" };
  if (aufWeltkarte && stadtHier) {
    return { art: "stadt", stadt: stadtHier };
  }
  // Die Stadt geht vor dem Tor: `SEARCHEXE` durchsucht `CPOSRAM` vor
  // `GPOSRAM`, und auf demselben Feld liegt ohnehin nie beides.
  if (aufWeltkarte && torNr >= 0) return { art: "tor", nr: torNr };
  if (!aufWeltkarte && magfeld !== null) {
    return { art: "magfeld", index: magfeld };
  }
  return { art: "symbol", nr: gewaehltesSymbol };
}
