import type { Richtung } from "./typen";

/**
 * Der Kampfplatz — was im Kampf an die Stelle des Scrollens tritt.
 *
 * Das Handbuch beschreibt es so: Im Kampf löst sich die Figur aus der
 * Bildmitte und läuft frei über eine Fläche von der Größe des
 * Aktionsbereichs; das Bild scrollt nicht mehr. Im Quelltext steht
 * genau das, und zwar an einer einzigen Verzweigung:
 *
 * ```asm
 * MAPMOVE2  JSR PLSPRANI
 *           LDA ATTACKFLG
 *           BEQ MAPMOVE2A    ; kein Kampf: die Karte scrollen
 *           JMP ATTCKMOVE    ; Kampf: statt dessen das Sprite bewegen
 * ```
 *
 * `ATTCKMOVE` rührt die Karte nicht an, sondern zählt die
 * Sprite-Koordinaten `V1+3` und `V1+4` hoch und herunter — vier kurze
 * Routinen, je eine Richtung:
 *
 * ```asm
 * ATTMOV1   DEC V1+4     ; nach oben
 * ATTMOV2   INC V1+4     ; nach unten
 * ATTMOV3   DEC V1+3     ; nach links  (mit dem X-Hi-Bit in V1+1)
 * ATTMOV4   INC V1+3     ; nach rechts
 * ```
 */

/**
 * Wo die Figur auf dem Kampfplatz steht, **in halben Feldern**.
 *
 * `ATTACKZEI` liegt auf $70, `ATTACKSPA` gleich dahinter auf $71 — und
 * das ist kein Zufall: `SMAPCTRIN` greift beide mit demselben
 * indizierten Zugriff ab, `LDA ATTACKZEI,Y` mit Y = Richtung >> 1.
 */
export interface Kampfplatz {
  /** `ATTACKSPA`, 0 bis 36. */
  spalte: number;
  /** `ATTACKZEI`, 0 bis 11. */
  zeile: number;
}

/**
 * Die Ruhelage — `SETPLRSPR`:
 *
 * ```asm
 * SETPLRSPR LDA #0
 *           STA ATTACKFLG
 *           LDA #18
 *           STA ATTACKSPA
 *           LDA #6
 *           STA ATTACKZEI
 * ```
 *
 * Achtzehn halbe Spalten sind neun ganze, sechs halbe Zeilen sind drei:
 * genau `FIGUR_SPALTE` und `FIGUR_ZEILE`, der Platz, auf dem die Figur
 * auch außerhalb des Kampfes steht.
 */
export const RUHE_SPALTE = 18;
export const RUHE_ZEILE = 6;

/**
 * Wie weit die Figur kommt — `PLPOSCDAT` in PROCS.asm:
 *
 * ```asm
 * PLPOSCMP  BCS PLPCMPIN
 *           LDA ATTACKFLG
 *           BEQ PLPOSCMPA    ; kein Kampf: die gewöhnliche Prüfung
 *           LDA PLRDIR
 *           TAY
 *           LSR
 *           TAX
 *           LDA ATTACKZEI,X
 *           CMP PLPOSCDAT,Y
 *           BEQ PLPOSCMPX    ; am Rand: der Schritt fällt aus
 *
 * PLPOSCDAT DAT 0,11,0,36
 * ```
 *
 * Die Reihenfolge ist die der Richtungen: oben 0, unten 11, links 0,
 * rechts 36. Der Kampfplatz ist also 37 mal 12 halbe Felder groß, in
 * ganzen gerechnet 18,5 mal 6 — fast genau das Kartenfenster, das 20
 * mal 6,5 Kacheln zeigt. Das deckt sich mit dem Handbuch: „eine Fläche
 * von der Größe des Aktionsbereichs".
 */
export const GRENZE_OBEN = 0;
export const GRENZE_UNTEN = 11;
export const GRENZE_LINKS = 0;
export const GRENZE_RECHTS = 36;

/** Ein Schritt auf dem Kampfplatz, oder `null`, wenn der Rand im Weg ist. */
export function kampfschritt(platz: Kampfplatz, richtung: Richtung):
    Kampfplatz | null {
  switch (richtung) {
    case "oben":
      return platz.zeile === GRENZE_OBEN
        ? null : { ...platz, zeile: platz.zeile - 1 };
    case "unten":
      return platz.zeile === GRENZE_UNTEN
        ? null : { ...platz, zeile: platz.zeile + 1 };
    case "links":
      return platz.spalte === GRENZE_LINKS
        ? null : { ...platz, spalte: platz.spalte - 1 };
    case "rechts":
      return platz.spalte === GRENZE_RECHTS
        ? null : { ...platz, spalte: platz.spalte + 1 };
  }
}

/** Die Ruhelage, frisch. */
export function ruhelage(): Kampfplatz {
  return { spalte: RUHE_SPALTE, zeile: RUHE_ZEILE };
}

/** Steht die Figur schon wieder in der Ruhelage? */
export function inRuhe(platz: Kampfplatz): boolean {
  return platz.spalte === RUHE_SPALTE && platz.zeile === RUHE_ZEILE;
}

/**
 * Der nächste Schritt des Rückwegs — `ATTCKEND`.
 *
 * ```asm
 * ATTCKEND   LDA #1
 *            STA CNTRLFLG      ; von hier an steuert der Rechner
 *            ...
 * ATTCKENDA  LDX #1
 *            LDA ATTACKZEI
 *            CMP #6
 *            BEQ ATTCKENDB     ; Zeile stimmt: jetzt die Spalte
 *            BCC ATTENDEXE     ; darüber: nach unten
 * ATTCKENDC  INX
 *            JMP ATTENDEXE     ; darunter: nach oben
 *
 * ATTCKENDB  LDX #3
 *            LDA ATTACKSPA
 *            CMP #18
 *            BEQ ATTCKENDX     ; angekommen
 *            BCC ATTENDEXE     ; links davon: nach rechts
 *            BCS ATTCKENDC     ; rechts davon: nach links
 * ```
 *
 * Erst die Zeile, dann die Spalte, und der Spieler sieht dabei zu:
 * `CNTRLFLG` nimmt ihm die Steuerung ab, bis die Figur wieder in der
 * Mitte steht. `MAPMOVEC` fragt dasselbe Flag ab und läßt den
 * Schrittklang aus — der Rückweg ist stumm.
 */
export function rueckweg(platz: Kampfplatz): Richtung | null {
  if (platz.zeile < RUHE_ZEILE) return "unten";
  if (platz.zeile > RUHE_ZEILE) return "oben";
  if (platz.spalte < RUHE_SPALTE) return "rechts";
  if (platz.spalte > RUHE_SPALTE) return "links";
  return null;
}
