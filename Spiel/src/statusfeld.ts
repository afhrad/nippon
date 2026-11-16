import { BILD_BREITE, type Charakter } from "./typen";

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
/** Ein Buchstabe je Balken — mehr passt zwischen die Balken nicht. */
export const BALKEN_KUERZEL = ["S", "B", "G", "T", "M"] as const;

const ROT = "#8b3932";
const GRUEN = "#55a049";
const LEER = "#1a2030";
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
      c.fillStyle = farbe;
      c.fillRect(x, y + (SEGMENT_HOEHE - 1 - hoehe), SEGMENT_BREITE, hoehe);
    }
    c.fillStyle = "#6a7a9a";
    c.font = "6px monospace";
    c.fillText(BALKEN_KUERZEL[i]!, x + 1, unten + 1);
  });
}

/** Das Textfeld des Originals, eine aufgerollte Papierrolle. */
export function zeichnePapierrolle(
  c: CanvasRenderingContext2D, zeilen: string[], x: number, y: number,
  breite: number, hoehe: number,
): void {
  // Rollenränder oben und unten
  c.fillStyle = "#6b5431";
  c.fillRect(x, y, breite, 3);
  c.fillRect(x, y + hoehe - 3, breite, 3);
  // Pergament
  c.fillStyle = "#d8c89a";
  c.fillRect(x, y + 3, breite, hoehe - 6);
  // angedeutete Wölbung
  c.fillStyle = "#c4b184";
  c.fillRect(x, y + 3, breite, 1);
  c.fillRect(x, y + hoehe - 4, breite, 1);

  c.font = "8px monospace";
  c.textBaseline = "top";
  c.fillStyle = "#2a2015";
  zeilen.slice(0, Math.floor((hoehe - 8) / 9)).forEach((zeile, i) => {
    c.fillText(zeile.slice(0, Math.floor((breite - 6) / 5)), x + 3, y + 5 + i * 9);
  });
}

export const TEXTFELD_X = 56;
export const TEXTFELD_BREITE = BILD_BREITE - TEXTFELD_X - 4;
