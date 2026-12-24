import { type Charakter } from "./typen";

/**
 * Der Statusbereich, nachgebaut nach `ABALKEN` und `SETBALKEN` in NIPPON.asm.
 *
 * Das Original zeigt die Werte **nicht als Zahlen, sondern als senkrechte
 * Balken** am linken Rand: je ein Zeichen breit, sieben hoch, jedes Zeichen
 * acht Einheiten. Das unterste Segment ist rot, die darüber grün
 * (Farbwerte 2 und 5 in `SETBALKEN`).
 *
 * Der Magiebalken erscheint erst, wenn man beim Sensei das Zaubern gelernt hat
 * (`MSENSEI` in `ABALKEN`) — vorher sind es nur vier Balken.
 */

/** Spalten der Balken aus SETBALKDT: 0, 1, 2, 3 und 5. */
export const BALKEN_SPALTEN = [0, 1, 2, 3, 5] as const;
export const BALKEN_HOECHSTWERT = 48;
export const BALKEN_SEGMENTE = 6;
export const SEGMENT_EINHEITEN = 8;

export const BALKEN_NAMEN = ["STR", "BEW", "GES", "TRE", "MAG"] as const;
/**
 * Die Beschriftung STR/BEW/GES/TRE steht senkrecht in der Bildschirmvorlage
 * des Originals (Zeichen 120–126, Vorlagenzeilen 21–23) und wird daher mit
 * ihr gezeichnet, nicht hier. Für den fünften Balken, die Magie, hat der
 * Zeichensatz keine Buchstaben — sie fehlt im Original offenbar.
 */

const ROT = "#8b3932";
const GRUEN = "#55a049";
/** Leere Segmente zeichnet das Original gar nicht — dort bleibt der
 *  schwarze Hintergrund stehen. */
const LEER = "";
const SEGMENT_HOEHE = 6;
const SEGMENT_BREITE = 6;
const BALKEN_ABSTAND = 8;

/**
 * Füllstand eines Balkens in Segmenten: ganze Segmente und ein Rest.
 * Entspricht der Schleife in `SETBALKEN` (je Zeichen acht Einheiten).
 */
export function balkenSegmente(wert: number): { voll: number; rest: number } {
  const begrenzt = Math.max(0, Math.min(BALKEN_HOECHSTWERT, wert));
  return {
    voll: Math.floor(begrenzt / SEGMENT_EINHEITEN),
    rest: begrenzt % SEGMENT_EINHEITEN,
  };
}

/** Welche Werte werden angezeigt? Magie erst nach dem Sensei-Kauf. */
export function sichtbareBalken(held: Charakter, magieGelernt: boolean): number[] {
  const werte = [held.str, held.bew, held.ges, held.tre, held.wit];
  return magieGelernt ? werte : werte.slice(0, 4);
}

export function zeichneBalken(
  c: CanvasRenderingContext2D, held: Charakter, magieGelernt: boolean,
  x0: number, unten: number,
): void {
  const werte = sichtbareBalken(held, magieGelernt);
  werte.forEach((wert, i) => {
    const x = x0 + BALKEN_SPALTEN[i]! * BALKEN_ABSTAND;
    const { voll, rest } = balkenSegmente(wert);
    for (let s = 0; s < BALKEN_SEGMENTE; s++) {
      const y = unten - (s + 1) * SEGMENT_HOEHE;
      let farbe = LEER;
      let hoehe = SEGMENT_HOEHE - 1;
      if (s < voll) {
        farbe = s === 0 ? ROT : GRUEN;
      } else if (s === voll && rest > 0) {
        farbe = s === 0 ? ROT : GRUEN;
        hoehe = Math.max(1, Math.round((SEGMENT_HOEHE - 1) * rest / SEGMENT_EINHEITEN));
      }
      if (!farbe) continue;
      c.fillStyle = farbe;
      c.fillRect(x, y + (SEGMENT_HOEHE - 1 - hoehe), SEGMENT_BREITE, hoehe);
    }
  });
}
