import { type Charakter } from "./typen";
import { type Statuszeichner, ZEICHEN } from "./statuszeichen";

/**
 * Der Statusbereich, nachgebaut nach `ABALKEN` und `SETBALKEN` in NIPPON.asm.
 *
 * Das Original zeigt die Werte **nicht als Zahlen, sondern als senkrechte
 * Balken** am linken Rand — und es malt sie nicht, es **setzt sie aus
 * Zeichen zusammen** wie alles andere im Statusfeld. `BALKENCHR` ist 99:
 * Zeichen 99 ist leer, 100 bis 107 sind ein bis acht Punkte hoch gefüllt.
 * Ein Balken ist ein Zeichen breit und sieben hoch, also 56 Punkte, bei
 * einem Höchstwert von 48. Das unterste Zeichen bekommt Farbe 2 (rot), alle
 * darüber Farbe 5 (grün) — `SETBALKEN` setzt `B` erst auf 2 und danach auf 5.
 *
 * Der fünfte Balken, die Magie, erscheint erst, wenn man beim Sensei das
 * Zaubern gelernt hat (`MSENSEI` in `ABALKEN`) — vorher sind es nur vier.
 */

/** Spalten der Balken aus `SETBALKDT`: 0, 1, 2, 3 und 5. Spalte 4 bleibt leer. */
export const BALKEN_SPALTEN = [0, 1, 2, 3, 5] as const;
export const BALKEN_HOECHSTWERT = 48;
/** So viele Zeichen hoch ist ein Balken (`LDX #6` … `DEX / BPL`). */
export const BALKEN_ZEICHEN = 7;
export const SEGMENT_EINHEITEN = 8;
/** `BALKENCHR` — 99 ist leer, 99+n ist n Punkte hoch gefüllt. */
export const BALKEN_ZEICHEN0 = 99;
/** Farben aus `SETBALKEN`: das unterste Zeichen rot, die darüber grün. */
export const BALKEN_ROT = 2;
export const BALKEN_GRUEN = 5;

export const BALKEN_NAMEN = ["STR", "BEW", "GES", "TRE", "MAG"] as const;
/**
 * Die Beschriftung STR/BEW/GES/TRE steht senkrecht in der Bildschirmvorlage
 * des Originals (Zeichen 120–126, Vorlagenzeilen 21–23) und wird daher mit
 * ihr gezeichnet, nicht hier. Für den fünften Balken, die Magie, hat der
 * Zeichensatz keine Buchstaben — sie fehlt im Original.
 */

/**
 * Welches Zeichen steht in welcher Reihe? Reihe 0 ist die unterste.
 * Entspricht der Schleife in `SETBALKEN`: je Reihe werden bis zu acht
 * Einheiten abgezogen, der Rest füllt das Zeichen teilweise.
 */
export function balkenzeichen(wert: number): number[] {
  let rest = Math.max(0, Math.min(BALKEN_HOECHSTWERT, wert));
  const reihen: number[] = [];
  for (let i = 0; i < BALKEN_ZEICHEN; i++) {
    const stufe = Math.min(SEGMENT_EINHEITEN, rest);
    rest -= stufe;
    reihen.push(BALKEN_ZEICHEN0 + stufe);
  }
  return reihen;
}

/** Welche Werte werden angezeigt? Magie erst nach dem Sensei-Kauf. */
/**
 * Welche Balken das Statusfeld zeigt. Vier — Stärke, Beweglichkeit,
 * Gesundheit, Trefferpunkte —, und ein fünfter für die Weisheit, sobald
 * man beim Sensei die **Zauberkunde** gekauft hat.
 *
 * `ABALKEN` entscheidet das an `MSENSEI`, dem Warenplatz 76: `LDA MSENSEI
 * / BNE ABALKENC`, und dann `CPY #5` statt `CPY #4`. Es ist derselbe
 * Platz, an dem `ICONCHKK` das Befehlssymbol „Zaubern“ festmacht.
 *
 * Nicht `MAXWIT`: Die Höchstweisheit steht beim Start auf null und wächst
 * allein durch **Rätsel** (`SHOP14`, auf 12, 24, 36, 47). Der Sensei füllt
 * mit `MOMWIT = MAXWIT` nur auf, was die Rätsel erarbeitet haben — wer
 * die 5.000 Gold vor dem ersten Rätsel ausgibt, bekommt einen leeren
 * Balken und ein Symbol ohne Wirkung.
 */
export function sichtbareBalken(held: Charakter, magieGelernt: boolean): number[] {
  const werte = [held.str, held.bew, held.ges, held.tre, held.wit];
  return magieGelernt ? werte : werte.slice(0, 4);
}

/**
 * Die Balken zeichnen. `unten` ist die Punktzeile **unter** dem untersten
 * Zeichen — im Original die Unterkante von Vorlagenzeile 20.
 */
export function zeichneBalken(
  zeichner: Statuszeichner, c: CanvasRenderingContext2D,
  held: Charakter, magieGelernt: boolean, x0: number, unten: number,
): void {
  sichtbareBalken(held, magieGelernt).forEach((wert, i) => {
    const x = x0 + BALKEN_SPALTEN[i]! * ZEICHEN;
    balkenzeichen(wert).forEach((nr, reihe) => {
      zeichner.male(c, nr, reihe === 0 ? BALKEN_ROT : BALKEN_GRUEN,
        x, unten - (reihe + 1) * ZEICHEN);
    });
  });
}
