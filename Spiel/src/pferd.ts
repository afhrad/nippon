import type { Charakter, Richtung } from "./typen";
import type { Karte } from "./karte";
import { AUF_PFERD, NIRGENDS, ZU_FUSS } from "./schiff";
import { PFERD_SCHADEN } from "./dienste";
import { beruehrteFelder, feld } from "./halbfeld";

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

/**
 * `LDY #96` zählt **Aufrufe von `PLAYERB`**, nicht Felder. Ein Kachelschritt
 * braucht derer acht: Der erste rückt die Position vor und setzt
 * `SCROLLFL = 7`, die sieben folgenden scrollen das Bild Pixelreihe um
 * Pixelreihe herunter, bis `DEC SCROLLFL` unter null fällt und `MAPSWITCH`
 * die Kachelgrenze übernimmt. Solange `SCROLLFL` nicht negativ ist, springt
 * `MAPMOVE` sofort nach `MAPMOVE2` und läßt `DEX / BPL MAPMOVEA` — den
 * Positionswechsel — ganz aus.
 *
 * `STEEDEXE` beginnt immer mit leerem Scrollpuffer, denn `PLAYERC` wird nur
 * über `LDA SCROLLFL / BPL PLAYERB` hinweg erreicht. 96 Aufrufe sind also
 * genau **12 Schritte** — und ein Schritt ist eine **halbe** Kachel. Der
 * Auslauf ist damit sechs Kacheln lang, nicht zwölf.
 */
export const LANDEWEG = 12;

/** `MAPMOVED`: `LDA #7 / STA SCROLLFL` — acht Aufrufe je Schritt. */
export const AUFRUFE_JE_SCHRITT = 8;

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

/**
 * `LSTEEDIN` **mit gesetztem Carry** — der Sturz aus dem Flug.
 *
 * ```
 * LSTEEDIN  PHP
 *           ...                  ; Pferd in die Karte, SHAPE = 0, PLNEPOS
 *           PLP
 *           BCC LSTEEDA          ; Carry frei: alles gut
 *           LDA #1
 *           STA STEEDSTAT        ; Carry gesetzt: das Pferd ist lahm
 *           JMP ESTEEDPR
 * ```
 *
 * `LEAVESTED` läßt das Carry von `STEEDEXE` setzen — darum ist das Pferd
 * nach einer mißglückten Landung lahm. **`ASLEEP` setzt es von Hand**
 * (`SEC / JSR LSTEEDIN`): Wer im Flug einschläft, kommt zwar herunter,
 * aber sein Pferd muß in den Stall.
 *
 * Das Tier bleibt dabei, wo die Figur steht; einen Landelauf gibt es
 * nicht.
 */
export function pferdAbsetzen(held: Charakter): string[] {
  held.gestalt = ZU_FUSS;
  // `LSTEEDB` schreibt die vier Bytes aus `POSTOBLCK` — Blockkoordinaten,
  // also ganze Kacheln. Dort grast das Pferd, und dort steht seine Kachel
  // auf der Karte.
  held.pferdX = feld(held.halbSpalte);
  held.pferdY = feld(held.halbZeile);
  held.schaeden[PFERD_ZUSTAND] = 1;
  return ["DAS PFERD IST LAHM"];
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
 * zwölf Felder weit, und **jedes** davon muß offenes Land sein. Kommt ein
 * Berg, ein Wald, ein Fluß dazwischen, bricht der Lauf ab — dann ist das
 * Tier lahm und muß in den Stall:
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
 *            CLC              ; alle 96 Aufrufe = 12 Kacheln geschafft
 * ```
 *
 * Weil `PLAYERB` den Schritt wirklich ausführt, bleibt die Figur dort
 * stehen, wo der Lauf abriß — die mißlungene Landung versetzt einen also
 * trotzdem.
 *
 * Nur 7,1 % der Weltkarte sind offenes Land. Mit zwölf Feldern gibt es
 * 5520 Felder, von denen aus die Landung in wenigstens einer Richtung
 * glückt (3,4 % der Karte); mit 96 wären es 212 (0,13 %) gewesen. Die
 * Landung bleibt also etwas, das man sucht, aber keine Nadel im Heuhaufen.
 *
 * `CMP PLRRAM2` verlangt obendrein, daß **beide** Kacheln des Zielfeldes
 * byteweise gleich sind. Seit Sitzung 33 prüfen wir das auch: Die Figur
 * belegt zwei mal zwei Halbfelder, und steht sie zwischen zwei Kacheln,
 * muß die Landebahn zwei Kacheln breit sein.
 *
 * ⚠️ **Die 96 sind keine zwölf Kacheln.** `PLAYERB` ruft `MAPMOVE` genau
 * einmal, und das ist ein **Scrolltakt**, also ein Punkt; acht Takte machen
 * einen Schritt von einer halben Kachel. Die 96 Aufrufe sind daher **zwölf
 * halbe Felder**, also sechs Kacheln. Vor Sitzung 33 lasen wir sie als
 * zwölf ganze. Die Zahl `LANDEWEG = 12` bleibt richtig, seit wir in halben
 * Feldern zählen — die Strecke ist aber halb so lang wie gedacht.
 */
export function landen(
  karte: Karte, held: Charakter, richtung: Richtung,
): Landefolge {
  const [dx, dy] = VERSATZ[richtung];
  let weg = 0;
  let gelungen = false;

  while (weg < LANDEWEG) {
    const vorMir = beruehrteFelder(held.halbSpalte, held.halbZeile, richtung);
    const kacheln = vorMir.map((f) => karte.kachelAn(f.spalte, f.zeile));
    if (!kacheln.every(fliegbar)) break;
    held.halbSpalte += dx;
    held.halbZeile += dy;
    weg += 1;
    // `LDA PLRRAM1 / CMP PLRRAM2 / BNE raus`: **beide** Kacheln müssen
    // gleich und offenes Land sein. Steht die Figur ausgerichtet, ist es
    // zweimal dieselbe; steht sie dazwischen, muß die Landebahn zwei
    // Kacheln breit sein.
    if (kacheln[0] !== kacheln[1] || kacheln[0] !== LANDEKACHEL) break;
    if (weg === LANDEWEG) gelungen = true;
  }

  held.gestalt = ZU_FUSS;
  // `LSTEEDB` schreibt die Landestelle zurück nach `PLNEPOS`: Dort
  // grast das Pferd nun, und dort findet man es wieder.
  // `LSTEEDB` schreibt die vier Bytes aus `POSTOBLCK` — Blockkoordinaten,
  // also ganze Kacheln. Dort grast das Pferd, und dort steht seine Kachel
  // auf der Karte.
  held.pferdX = feld(held.halbSpalte);
  held.pferdY = feld(held.halbZeile);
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
