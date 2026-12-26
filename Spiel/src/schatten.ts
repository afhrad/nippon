import type { Karte } from "./karte";
import { FENSTER_SPALTEN, FENSTER_ZEILEN, FIGUR_SPALTE, FIGUR_ZEILE } from "./typen";

/**
 * Der Schattenwurf des Originals.
 *
 * Hohes Gelände — Berge, Winterberge, Wald, in Städten Mauern und Wände —
 * trägt Bit 7 im Kartenbyte und verdeckt, was dahinter liegt.
 *
 * Das Original zeichnet die Karte **vom Spieler nach außen** (`GETPRPTR` und
 * `NEXTPRPTR` in PROCS.asm): erst die Zeile des Spielers, dann aufwärts bis zum
 * oberen Rand, dann abwärts. Innerhalb einer Zeile geht es von der Spalte des
 * Spielers nach rechts und nach links. Trifft das Zeichnen auf ein bereits
 * beschattetes Feld, bricht es ab (`MPEXERGTI`).
 *
 * Ein verdeckendes Feld wirft seinen Schatten über alles dahinter
 * (`SHADERGT` / `SHADELFT`):
 *
 * | Lage zum Spieler | Schatten |
 * |---|---|
 * | in derselben Spalte | ein Streifen in dieser Spalte nach außen |
 * | in derselben Zeile | ein Streifen in dieser Zeile nach außen |
 * | sonst | der ganze Viertelbereich dahinter |
 *
 * Das Feld selbst bleibt sichtbar, weil es nach dem Schatten gezeichnet wird.
 *
 * Zu Pferd oder zu Schiff ist der Schatten abgeschaltet (`SHADEFL`) — man
 * sieht dann über die Hindernisse hinweg.
 */
export function schattenwurf(
  karte: Karte,
  spielerSpalte: number,
  spielerZeile: number,
  abgeschaltet = false,
  /**
   * Wo die Figur **im Fenster** steht. Gewöhnlich ist das die Mitte, im
   * Kampf aber nicht: Dort steht die Karte still und die Figur läuft, und
   * `SHADERGT` rechnet entsprechend gegen `ATTACKSPA` und `ATTACKZEI`
   * statt gegen feste Werte —
   *
   * ```asm
   *            CPY ATTACKSPA
   * SHADERGTA  CPX ATTACKZEI
   * ```
   *
   * Der Schatten geht also von der Stelle aus, an der die Figur gerade
   * wirklich steht, nicht von der Bildmitte.
   */
  quelle: { spalte: number; zeile: number }
    = { spalte: FIGUR_SPALTE, zeile: FIGUR_ZEILE },
): boolean[] {
  const verdeckt = new Array<boolean>(FENSTER_SPALTEN * FENSTER_ZEILEN).fill(false);
  if (abgeschaltet) return verdeckt;

  const links = spielerSpalte - FIGUR_SPALTE;
  const oben = spielerZeile - FIGUR_ZEILE;
  const { spalte: qs, zeile: qz } = quelle;
  const zeigt = (x: number, y: number): number => y * FENSTER_SPALTEN + x;

  /** Reihenfolge der Zeilen: von der Spielerzeile nach außen. */
  const zeilen: { y: number; phase: -1 | 1 }[] = [];
  for (let y = qz; y >= 0; y--) zeilen.push({ y, phase: -1 });
  for (let y = qz + 1; y < FENSTER_ZEILEN; y++) zeilen.push({ y, phase: 1 });

  const beschatten = (
    x: number, y: number, richtung: -1 | 1, phase: -1 | 1,
  ): void => {
    const inSpielerspalte = x === qs;
    const inSpielerzeile = y === qz;

    if (inSpielerspalte && inSpielerzeile) return;      // direkt unter der Figur

    if (inSpielerspalte) {
      for (let zy = y; zy >= 0 && zy < FENSTER_ZEILEN; zy += phase) {
        verdeckt[zeigt(x, zy)] = true;
      }
    } else if (inSpielerzeile) {
      for (let zx = x; zx >= 0 && zx < FENSTER_SPALTEN; zx += richtung) {
        verdeckt[zeigt(zx, y)] = true;
      }
    } else {
      for (let zy = y; zy >= 0 && zy < FENSTER_ZEILEN; zy += phase) {
        for (let zx = x; zx >= 0 && zx < FENSTER_SPALTEN; zx += richtung) {
          verdeckt[zeigt(zx, zy)] = true;
        }
      }
    }
    verdeckt[zeigt(x, y)] = false;                      // das Feld selbst bleibt
  };

  for (const { y, phase } of zeilen) {
    for (const richtung of [1, -1] as const) {
      for (let x = qs; x >= 0 && x < FENSTER_SPALTEN; x += richtung) {
        if (verdeckt[zeigt(x, y)]) break;               // Zeichnen bricht ab
        if (karte.verdeckend(links + x, oben + y)) {
          beschatten(x, y, richtung, phase);
        }
      }
    }
  }
  return verdeckt;
}
