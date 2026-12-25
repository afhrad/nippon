import type { Charakter, Richtung } from "./typen";
import { staerketrankAblaufen } from "./dienste";
import type { Karte } from "./karte";
import { AUF_PFERD, AUF_SCHIFF, befahrbar, schiffsstoss, stossFreigeben }
  from "./schiff";
import { fliegbar } from "./pferd";

const VERSATZ: Record<Richtung, readonly [number, number]> = {
  oben: [0, -1], unten: [0, 1], links: [-1, 0], rechts: [1, 0],
};

export interface Schrittergebnis {
  gegangen: boolean;
  meldung: string;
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
export function schritt(
  welt: Karte, held: Charakter, richtung: Richtung, ohneKollision = false,
  inStadt = false,
): Schrittergebnis {
  held.blick = richtung;
  const [dx, dy] = VERSATZ[richtung];
  const spalte = held.spalte + dx;
  const zeile = held.zeile + dy;
  const name = welt.kachelname(spalte, zeile).toUpperCase();

  if (!ohneKollision) {
    if (held.gestalt === AUF_SCHIFF) {
      if (!befahrbar(welt.kachelAn(spalte, zeile), inStadt)) {
        schiffsstoss(held);
        return { gegangen: false, meldung: `${name} — KEIN DURCHKOMMEN` };
      }
    } else if (held.gestalt === AUF_PFERD) {
      // `PLPOSCMPC`: Im Flug hält einzig der leere Rand auf.
      if (!fliegbar(welt.kachelAn(spalte, zeile))) {
        return { gegangen: false, meldung: `${name} — KEIN DURCHKOMMEN` };
      }
    } else if (!welt.begehbar(spalte, zeile)) {
      return { gegangen: false, meldung: `${name} — KEIN DURCHKOMMEN` };
    }
  }

  held.spalte = spalte;
  held.zeile = zeile;
  // `MAPMOVECA` gibt den Stoß mit jedem Schritt wieder frei.
  stossFreigeben(held);
  zeitSchritt(held);
  return { gegangen: true, meldung: name };
}

/** Eine Spielminute je Schritt; Kalender wie im Original (siehe Magiesystem.md). */
export function zeitSchritt(held: Charakter): void {
  if (++held.minute < 60) return;
  held.minute = 0;
  // Zum vollen Stundenschlag laufen die Zähler ab, die das Original in
  // `CLOCKEXE` abarbeitet. Bisher ist nur der Stärketrank des Heilers
  // dabei; Hunger, Schlaf und Krankheit folgen mit den Zuständen.
  staerketrankAblaufen(held);
  if (++held.stunde < 24) return;
  held.stunde = 0;
  if (++held.tag <= 31) return;
  held.tag = 1;
  if (++held.monat <= 12) return;
  held.monat = 1;
  held.jahr++;
  held.alter++;                     // Alterung einmal je Spieljahr
}
