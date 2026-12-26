/**
 * `ICON17D` — das Opfer an der Statue.
 *
 * Wer in einer Stadt auf der Kachel `KLBUDDHA` (20) sucht, findet „EINE
 * STATUE". Steht er dabei genau auf dem Platz, den `CBUDDAT` nennt,
 * erwacht sie und verlangt eine Ware. Gibt er sie her, öffnet sich
 * irgendwo in der Stadt ein Durchgang.
 *
 * ```asm
 * ICON17D   LDA #5
 *           JSR ICON17PR      ; "EINE STATUE"
 *           JSR WAITBUTTN
 *           JSR MAPPOS
 *           LDA PLRPOSX
 *           CMP CBUDDAT
 *           BNE ICON17DX
 *           LDA PLRPOSY
 *           CMP CBUDDAT+1
 *           BEQ ICON17DA
 * ICON17DX  LDA #2            ; ". ABER IHR ENTDECKT NICHTS ..."
 *           DAT $2C
 * ICON17DXA LDA #4            ; "WOLLT IHR MICH BETRÜGEN ?"
 *           JMP ICON17DPR
 * ```
 *
 * Der Reiz liegt darin, daß **jede Statuenkachel gleich aussieht**. Eine
 * Stadt kann viele tragen; nur an einer einzigen steht etwas dahinter.
 * Das Original verrät nicht, an welcher — man muß sie abgehen.
 */
import type { Charakter } from "./typen";

/** `BUDDHATXT` aus TEXTE.asm, Stück 0 und 1, um den Warennamen gelegt. */
export const ERWACHT = ["DIE STATUE ERWACHT", "UND SPRICHT: GIB MIR", "DEINE"];
export const ZUM_GEBEN = "KNOPF ZUM GEBEN.";
/** Stück 2 — die Statue, an der nichts hängt. */
export const NICHTS_BESONDERES =
  [". ABER", "IHR ENTDECKT NICHTS", "AUSSERGEWÖHNLICHES"];
/** Stück 3 — das Opfer ist angenommen. */
export const IN_FRIEDEN = "DANKE,GEHT IN FRIEDEN";
/** Stück 4 — die verlangte Ware fehlt. */
export const BETRUEGEN = ["WOLLT IHR MICH", "BETRÜGEN ?"];

/**
 * `MOMWEAPON` kennt 19 als „keine Waffe", `MOMARMOR` die 9 als „keine
 * Rüstung". `ICON17DB` setzt sie, wenn gerade das geopfert wird, was der
 * Held am Leibe trägt.
 */
export const KEINE_WAFFE = 19;
export const KEINE_RUESTUNG = 9;
/** `CPX #16` / `CPX #24`: unter 16 Waffen, 16 bis 23 Rüstung, darüber Rest. */
export const RUESTUNG_AB = 16;
export const RUESTUNG_BIS = 24;

/** `CBUDDAT` — die sieben Bytes einer Opferstatue. */
export interface Opferstatue {
  /** `CBUDDAT+0/+1`, in halben Feldern wie alle Stadtkoordinaten. */
  spalte: number;
  zeile: number;
  /** `CBUDDAT+2/+3` — wo `STATUEEXE` schreibt, in ganzen Feldern. */
  zielSpalte: number;
  zielZeile: number;
  /** `CBUDDAT+4` Bit 7: Schrittweite 1 statt 64. */
  waagerecht: boolean;
  /** `(CBUDDAT+4 AND 127) + 1` — so viele Kacheln werden gesetzt. */
  anzahl: number;
  /** `CBUDDAT+5` — die Kachel, die dort erscheint. */
  kachel: number;
  /** `CBUDDAT+6` — der Warenindex, den sie verlangt. */
  ware: number;
}

/**
 * Steht der Held auf dem Platz der Statue?
 *
 * `MAPPOS` rechnet vorher die Bildschirmlage in Kartenkoordinaten um;
 * verglichen wird in **halben Feldern**, so wie `CBUDDAT` sie führt.
 */
export function amPlatz(statue: Opferstatue | null,
    spalte: number, zeile: number): boolean {
  if (!statue) return false;
  return statue.spalte === spalte * 2 && statue.zeile === zeile * 2;
}

export type Opfergang =
  | { art: "nichts" }
  | { art: "verlangt"; ware: number }
  | { art: "fehlt" }
  | { art: "angenommen" };

/**
 * Was die Statue sagt, wenn man sie anspricht.
 *
 * Die Prüfung auf die Ware kommt erst **nach** dem Knopfdruck
 * (`ICON17DB LDX CBUDDAT+6 / LDA WAREN,X / BEQ ICON17DXA`): Die Statue
 * nennt ihren Wunsch auch dem, der ihn nicht erfüllen kann, und wirft ihm
 * erst danach vor, er wolle sie betrügen.
 */
export function statueAnreden(statue: Opferstatue | null,
    spalte: number, zeile: number): Opfergang {
  if (!amPlatz(statue, spalte, zeile)) return { art: "nichts" };
  return { art: "verlangt", ware: statue!.ware };
}

/**
 * Das Opfer darbringen — `ICON17DB`.
 *
 * Nimmt die Ware aus dem Gepäck und legt ab, was der Held gerade trägt,
 * falls er genau das hergibt. Ändert `held` nur im Erfolgsfall.
 */
export function opfern(held: Charakter, statue: Opferstatue): Opfergang {
  const x = statue.ware;
  if ((held.waren[x] ?? 0) === 0) return { art: "fehlt" };
  held.waren[x] = (held.waren[x] ?? 0) - 1;
  if (x >= RUESTUNG_BIS) {
    // Ab 24 liegen Rationen und Kleinkram: nichts weiter zu tun.
  } else if (x >= RUESTUNG_AB) {
    // `TXA / SBC #16 / CMP MOMARMOR` — die Rüstungsnummer zählt ab 16.
    if (x - RUESTUNG_AB === held.ruestung) held.ruestung = KEINE_RUESTUNG;
  } else if (x === held.waffe) {
    held.waffe = KEINE_WAFFE;
  }
  return { art: "angenommen" };
}

/**
 * `STATUEEXE` — der Durchgang, den das Opfer öffnet.
 *
 * ```asm
 * STATUEEXE LDX CBUDDAT+2
 *           LDY CBUDDAT+3
 *           JSR CTRTORAM      ; ZPA auf den Fleck der Karte
 *           LDX #1
 *           LDA CBUDDAT+4
 *           BMI STATEXEA
 *           LDX #64           ; sonst eine Spalte abwärts
 * STATEXEA  AND #127
 *           STX A
 *           TAX
 * ```
 *
 * Die Stadtkarte ist 64 Kacheln breit, darum ist 64 der Schritt nach
 * unten und 1 der nach rechts. Geschrieben wird `anzahl` mal dieselbe
 * Kachel — meist eine begehbare, wo vorher eine Mauer stand.
 *
 * `SETSTATUE` ruft dies bei jedem Bildschirmaufbau erneut, solange
 * `STATUEFLG` steht. Beim Betreten einer Stadt löscht `MAPLOADD` die
 * Fahne: **Das Opfer gilt nur für diesen Besuch.**
 */
export function durchgang(statue: Opferstatue):
    { spalte: number; zeile: number }[] {
  const felder = [];
  for (let i = 0; i < statue.anzahl; i++) {
    felder.push({
      spalte: statue.zielSpalte + (statue.waagerecht ? i : 0),
      zeile: statue.zielZeile + (statue.waagerecht ? 0 : i),
    });
  }
  return felder;
}
