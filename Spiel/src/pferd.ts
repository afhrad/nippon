import type { Charakter, Richtung } from "./typen";
import type { Karte } from "./karte";
import { AUF_PFERD, NIRGENDS, ZU_FUSS } from "./schiff";
import { PFERD_SCHADEN } from "./dienste";

/**
 * **Das Pferd fliegt.**
 *
 * Das steht nirgends ausgeschrieben, ergibt sich aber aus drei Stellen des
 * Quelltextes, die zusammen keinen anderen Schluß zulassen:
 *
 * - `PLPOSCMPC`, die Kollisionsprüfung für `SHAPE = 2`, läßt **alles**
 *   durch außer `VOID` — Berge, Wasser, Wald, Sumpf, alles.
 * - `ENTERSTED` setzt `SHADEFL = 255`, schaltet also die Schattierung ab:
 *   Wer oben ist, sieht das ganze Land.
 * - Die Texte selbst: „KNOPF DRÜCKEN ZUM LANDEN UND ABSTEIGEN" und
 *   „DAS PFERD LANDET".
 *
 * Das Tier auf der Kachel ist also kein Reitpferd, sondern ein Flugpferd.
 */

/** `STEEDCHR` — das Pferd auf der Weltkarte. */
export const PFERDEKACHEL = 55;

/** `LAND EQU 2` — offenes Land, das einzige, worauf das Pferd landet. */
export const LANDEKACHEL = 2;

/** `VOID` — der leere Rand, das einzige, was den Flug aufhält. */
export const VOID = 62;

/** `LDY #96` — so weit läuft das Pferd aus, bevor es wirklich steht. */
export const LANDEWEG = 96;

/**
 * `STEEDSTAT EQU DAMAGECTR+25` — 0 heil, 1 lahm. Derselbe Platz, den der
 * Stallmeister zurücksetzt (`pferdepflege` in dienste.ts).
 */
export const PFERD_ZUSTAND = PFERD_SCHADEN;

const VERSATZ: Record<Richtung, readonly [number, number]> = {
  oben: [0, -1], unten: [0, 1], links: [-1, 0], rechts: [1, 0],
};

/**
 * `PLPOSCMPC`: Im Flug sperrt einzig der leere Rand. Beide Kacheln, die
 * die Figur berührt, werden geprüft; hier genügt die eine, weil unsere
 * Figur eine Kachel breit geführt wird.
 */
export function fliegbar(kachel: number): boolean {
  return kachel !== VOID;
}

/** `LDA STEEDSTAT / BNE` — ein lahmes Pferd trägt niemanden. */
export function pferdLahm(held: Charakter): boolean {
  return (held.schaeden[PFERD_ZUSTAND] ?? 0) !== 0;
}

export interface Aufsitzfolge {
  gelungen: boolean;
  text: string[];
}

/**
 * `ENTERSTED`. Aufsitzen geht nur zu Fuß und nur, solange das Pferd
 * heil ist; `ATTACKFLG` schließt den Kampf aus.
 *
 * Im Original wartet das Spiel danach mit `WAITSTICK` auf die
 * Startrichtung und steigt sofort wieder ab, wenn statt dessen der Knopf
 * kommt. Wir lassen den Spieler statt dessen einfach losfliegen — die
 * Richtungstaste ist die Richtungswahl, und das Absteigen liegt ohnehin
 * auf dem Symbol „Gehen".
 */
export function aufsteigen(held: Charakter, imKampf: boolean): Aufsitzfolge {
  if (held.gestalt !== ZU_FUSS || imKampf) return { gelungen: false, text: [] };
  if (pferdLahm(held)) {
    return { gelungen: false, text: ["DAS PFERD IST LAHM"] };
  }
  held.gestalt = AUF_PFERD;
  // `LDA #255 / STA PLNEPOS`: Das Pferd steht nirgends mehr — es fliegt.
  held.pferdX = NIRGENDS;
  held.pferdY = NIRGENDS;
  return {
    gelungen: true,
    // Die Rolle faßt 21 Zeichen; das Original setzt dieselben vier
    // Zeilen mit „MIT JOYSTICK DIE".
    text: ["MIT DEN TASTEN DIE", "STARTRICHTUNG WÄHLEN",
           "", "BEFEHL „GEHEN“ ZUM", "LANDEN UND ABSTEIGEN"],
  };
}

export interface Landefolge {
  text: string[];
  /** Wie weit das Pferd ausgelaufen ist, bevor es stand. */
  weg: number;
  /** Ob die Landung glückte — sonst ist das Pferd hinterher lahm. */
  gelungen: boolean;
}

/**
 * `LEAVESTED` mit `STEEDEXE`.
 *
 * Das Pferd landet nicht auf der Stelle: Es läuft in Flugrichtung aus,
 * bis zu 96 Felder weit, und **jedes** davon muß offenes Land sein.
 * Kommt ein Berg, ein Wald, ein Fluß dazwischen, bricht der Lauf ab —
 * dann ist das Tier lahm und muß in den Stall:
 *
 * ```
 * STEEDEXE   LDY #96
 * STEEDEXEA  JSR PLAYERB      ; ein wirklicher Schritt
 *            LDA PLRRAM1
 *            CMP PLRRAM2
 *            BNE STEEDEXEX    ; die beiden Kacheln verschieden → SEC
 *            AND #63
 *            CMP #LAND
 *            BNE STEEDEXEX    ; nicht offenes Land → SEC
 *            DEY
 *            BNE STEEDEXEA
 *            CLC              ; alle 96 geschafft
 * ```
 *
 * Weil `PLAYERB` ein wirklicher Schritt ist, bleibt die Figur dort
 * stehen, wo der Lauf abriß — die mißlungene Landung versetzt einen
 * also trotzdem. Nur 7,1 % der Weltkarte sind offenes Land, und die
 * längste Reihe davon mißt 116 Felder: Die Landung gelingt an sehr
 * wenigen Stellen. Siehe Offene-Fragen.md, A34.
 */
export function landen(
  karte: Karte, held: Charakter, richtung: Richtung,
): Landefolge {
  const [dx, dy] = VERSATZ[richtung];
  let weg = 0;
  let gelungen = false;

  while (weg < LANDEWEG) {
    const spalte = held.spalte + dx;
    const zeile = held.zeile + dy;
    if (!fliegbar(karte.kachelAn(spalte, zeile))) break;
    held.spalte = spalte;
    held.zeile = zeile;
    weg += 1;
    if (karte.kachelAn(spalte, zeile) !== LANDEKACHEL) break;
    if (weg === LANDEWEG) gelungen = true;
  }

  held.gestalt = ZU_FUSS;
  // `LSTEEDB` schreibt die Landestelle zurück nach `PLNEPOS`: Dort
  // grast das Pferd nun, und dort findet man es wieder.
  held.pferdX = held.spalte;
  held.pferdY = held.zeile;
  if (gelungen) {
    held.schaeden[PFERD_ZUSTAND] = 0;
    return { text: ["DAS PFERD LANDET"], weg, gelungen };
  }
  // `LDA #1 / STA STEEDSTAT / JMP ESTEEDPR`
  held.schaeden[PFERD_ZUSTAND] = 1;
  return { text: ["DAS PFERD LANDET", "", "DAS PFERD IST LAHM"], weg,
           gelungen };
}

// Geheilt wird das lahme Pferd beim Stallmeister — `SHOP9` setzt nur
// `STEEDSTAT = 0`. Er verkauft also gar kein Pferd. Deshalb steht der
// Platz beim Startcharakter schon auf null, und man darf jedes Pferd der
// Karte besteigen, ohne je einen Stall betreten zu haben.
// Siehe `pferdepflege` in dienste.ts.
