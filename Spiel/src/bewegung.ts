import type { Charakter, Richtung } from "./typen";
import { staerketrankAblaufen } from "./dienste";
import type { Karte } from "./karte";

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
 */
export function schritt(
  welt: Karte, held: Charakter, richtung: Richtung, ohneKollision = false,
): Schrittergebnis {
  held.blick = richtung;
  const [dx, dy] = VERSATZ[richtung];
  const spalte = held.spalte + dx;
  const zeile = held.zeile + dy;

  if (!ohneKollision && !welt.begehbar(spalte, zeile)) {
    return {
      gegangen: false,
      meldung: `${welt.kachelname(spalte, zeile).toUpperCase()} — KEIN DURCHKOMMEN`,
    };
  }

  held.spalte = spalte;
  held.zeile = zeile;
  zeitSchritt(held);
  return { gegangen: true, meldung: welt.kachelname(spalte, zeile).toUpperCase() };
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
