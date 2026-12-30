import type { Charakter, Richtung } from "./typen";
import type { Karte } from "./karte";
import { AUF_PFERD, AUF_SCHIFF, befahrbar, schiffsstoss, stossFreigeben }
  from "./schiff";
import { fliegbar } from "./pferd";
import { STILL, stunde, type Stundenfolge } from "./zustaende";
import { beruehrteFelder } from "./halbfeld";

/**
 * Welche **Halbstelle** in welcher Richtung liegt — `PLPOSIT` über `PLRDIR`.
 *
 * Seit Sitzung 33 ist das eine halbe Kachel, nicht eine ganze: Das Original
 * zählt `MAPCX128` je Schritt um eins weiter, und erst `RAMPOS` halbiert auf
 * die Kachel. Siehe halbfeld.ts.
 */
export const VERSATZ: Record<Richtung, readonly [number, number]> = {
  oben: [0, -1], unten: [0, 1], links: [-1, 0], rechts: [1, 0],
};

export interface Schrittergebnis {
  gegangen: boolean;
}

/**
 * Ein Schritt in die angegebene Richtung.
 *
 * Verändert `held` und liefert, ob der Schritt möglich war. Die Blickrichtung
 * ändert sich auch dann, wenn der Weg versperrt ist — wie im Original, wo man
 * sich erst dreht und dann geht.
 *
 * `ohneKollision` gehört dem Testmenü (siehe admin.ts) und läßt durch alles
 * hindurch; im Spiel selbst ist es immer falsch.
 *
 * **Auf Schiff und Pferd gelten andere Prüfungen.** `PLPOSCMPB` fragt dann
 * nicht das Sperrbit der Kachel ab, sondern eine eigene Liste befahrbarer
 * Kacheln (siehe schiff.ts). Wer dagegenfährt, kommt nicht durch und
 * stößt das Schiff an.
 */
/**
 * `FREECHK` — läßt der Spruch *Tsuranuku* hier hindurch?
 *
 * ```
 * FREECHK   AND #63
 *           TAX
 *           CPX FREECHR        ; die freigegebene Kachelart?
 *           BNE FREECHKB
 *           LDY FREECTR
 *           BEQ FREECHKB
 *           DEC FREECTR        ; ein Schritt verbraucht
 *           CLC                ; und durch
 * FREECHKB  LDY #255
 *           STY FREECHR        ; sonst erlischt die Freigabe
 * ```
 *
 * Freigegeben wird eine **Kachelart**, nicht ein Feld: Wer sich durch den
 * Berg zaubert, kommt vier Schritte weit durch Berge. Betritt er etwas
 * anderes, erlischt der Spruch auf der Stelle — auch wenn noch Schritte
 * übrig wären. Derselbe Mechanismus trägt das Schwimmen (`ICON10` setzt
 * `FREECHR = WASSER` mit 255 Schritten).
 */
export function freigegeben(held: Charakter, kachel: number): boolean {
  const art = kachel & 63;
  if (art === held.freiKachel && held.freiSchritte > 0) {
    held.freiSchritte--;
    return true;
  }
  held.freiKachel = 255;
  return false;
}

export function schritt(
  welt: Karte, held: Charakter, richtung: Richtung, ohneKollision = false,
  inStadt = false,
): Schrittergebnis {
  held.blick = richtung;
  const [dx, dy] = VERSATZ[richtung];
  const halbSpalte = held.halbSpalte + dx;
  const halbZeile = held.halbZeile + dy;

  // **Ein Schritt ist eine halbe Kachel**, und die Figur belegt zwei mal
  // zwei Halbfelder. Vor ihr liegen deshalb zwei Halbfelder nebeneinander,
  // und `PLPOSCMP` fragt beide: Ist eines versperrt, bleibt sie stehen.
  // Steht sie ausgerichtet, ist es zweimal dieselbe Kachel.
  const vorMir = beruehrteFelder(held.halbSpalte, held.halbZeile, richtung);

  // Ein versperrter Weg bleibt **stumm**: Das Original schreibt beim Gehen
  // nichts in die Schriftrolle. Nur das Schiff gibt einen Laut, wenn es
  // anstößt.
  if (!ohneKollision) {
    if (held.gestalt === AUF_SCHIFF) {
      for (const f of vorMir) {
        if (!befahrbar(welt.kachelAn(f.spalte, f.zeile), inStadt)) {
          schiffsstoss(held);
          return { gegangen: false };
        }
      }
    } else if (held.gestalt === AUF_PFERD) {
      // `PLPOSCMPC`: Im Flug hält einzig der leere Rand auf.
      for (const f of vorMir) {
        if (!fliegbar(welt.kachelAn(f.spalte, f.zeile))) {
          return { gegangen: false };
        }
      }
    } else {
      for (const f of vorMir) {
        if (!welt.begehbar(f.spalte, f.zeile)
            && !freigegeben(held, welt.kachelAn(f.spalte, f.zeile))) {
          return { gegangen: false };
        }
      }
    }
  }

  held.halbSpalte = halbSpalte;
  held.halbZeile = halbZeile;
  // `MAPMOVECA` gibt den Stoß mit jedem Schritt wieder frei.
  stossFreigeben(held);
  return { gegangen: true };
}

/**
 * Eine Spielminute weiter, mit Kalender.
 *
 * ⚠️ **Bis Sitzung 22 rief `schritt` das hier selbst** — eine Minute je
 * Schritt. Das Original macht es anders: `MINUTE` wird in `NMIROUT`
 * hochgezählt, also **in Echtzeit**, und `CLOCK` rechnet daraus nur
 * Stunden, Tage und Monate. Wer stehenbleibt, altert trotzdem.
 *
 * `NMIDAT` lädt Timer A von CIA 2 mit `$EF42` (61250) und Timer B mit 8,
 * wobei B die Unterläufe von A zählt: 61250 × 8 Takte sind bei 985248 Hz
 * rund 0,497 Sekunden. Siehe `SPIELMINUTE_MS` in main.ts.
 */
export function zeitSchritt(held: Charakter): Stundenfolge {
  if (++held.minute < 60) return STILL;
  held.minute = 0;
  return stunde(held);
}
