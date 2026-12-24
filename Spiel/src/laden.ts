/**
 * Die Läden — `SHOPEXE`, `SHOPDEAL` und `SHOPDEAL1` aus `ICONS.asm`.
 *
 * Es gibt 16 Ladentypen. Welchen eine Person führt, sagt das untere Nibble
 * von `FIXPSHOP`. Entscheidend ist aber, daß **kein Händler die ganze Liste
 * seines Typs anbietet**: das obere Nibble von `FIXPSHOP` sagt, wie viele
 * Waren er führt, das obere von `FIXPAANZ3`, ab welcher Stelle. Der
 * Waffenhändler in Akuji verkauft die fünf billigsten Klingen, ein anderer
 * die teuren.
 *
 * Preise und Texte stammen aus `haendler.json`, erzeugt aus den
 * Diskettenblöcken ab 600 und aus `Editor1a/trade.seq_d`.
 * Siehe Dokumentation/Handel.md.
 */
import type { Charakter } from "./typen";
import type { Person } from "./stadt";

export interface Ware {
  /** Platz in `WAREN`, dem Besitzfeld — über alle Typen durchgezählt. */
  nr: number;
  name: string;
  preis: number;
}

export interface Ladendaten {
  typ: number;
  name: string;
  /** Die Überschrift, wie sie im Diskettenblock steht ($240). */
  kopf: string;
  kauftext: string;
  abschied: string;
  keinGold: string;
  waren: Ware[];
}

export interface Haendlerdaten {
  laeden: Ladendaten[];
}

/** Ladentypen, bei denen man von jeder Ware nur **eine** besitzen kann. */
export const EINZELSTUECK = [0, 1];
/** Ladentyp 14 ist kein Laden, sondern ein Rätsel (`SHOP14`). */
export const RAETSEL = 14;
/** Höchster Besitz je Ware — `SHOPDL1Y` bricht bei 255 ab. */
export const HOECHSTER_BESITZ = 255;

export class Laeden {
  constructor(private readonly daten: Haendlerdaten) {}

  laden(typ: number): Ladendaten | undefined {
    return this.daten.laeden[typ];
  }

  /**
   * Was diese Person anbietet — `SHOPDEAL` nimmt `EQUIPLIST[typ]` plus den
   * Versatz als Anfang und zählt `FIXPSHOP >> 4` Waren ab.
   */
  sortiment(person: Person): Ware[] {
    const l = this.laden(person.laden);
    if (!l) return [];
    return l.waren.slice(person.warenversatz,
      person.warenversatz + person.warenzahl);
  }
}

export type Kaufausgang =
  | { art: "gekauft"; anzahl: number; ware: Ware }
  | { art: "kein-gold" }
  | { art: "schon-da" }
  | { art: "voll" };

/**
 * Kaufen — `SHOPDEAL1`. Das Gold geht Stück für Stück weg; reicht es
 * mittendrin nicht mehr, behält man, was schon bezahlt ist. Erst wenn
 * **gar nichts** zustande kommt, meldet der Händler „kein Gold".
 */
export function kaufen(held: Charakter, ware: Ware, anzahl: number,
                       einzelstueck: boolean): Kaufausgang {
  const besitz = held.waren[ware.nr] ?? 0;
  if (einzelstueck && besitz > 0) return { art: "schon-da" };
  if (besitz >= HOECHSTER_BESITZ) return { art: "voll" };

  let gekauft = 0;
  while (gekauft < anzahl && held.gold >= ware.preis
         && (held.waren[ware.nr] ?? 0) < HOECHSTER_BESITZ) {
    held.gold -= ware.preis;
    held.waren[ware.nr] = (held.waren[ware.nr] ?? 0) + 1;
    gekauft++;
  }
  if (gekauft === 0) return { art: "kein-gold" };
  return { art: "gekauft", anzahl: gekauft, ware };
}

/**
 * Die Kopfzeile über jeder Warenliste — `DEALHEAD`. Sie nennt nicht den
 * Laden, sondern den Goldstand: fünf Stellen rechtsbündig, dann der Text
 * aus `GOLDTXT` ("      GOLDSTÜCKE", dessen erste fünf Zeichen die Zahl
 * überschreibt).
 */
export function goldkopf(gold: number): string {
  return `${String(gold).padStart(5, " ")} GOLDSTÜCKE`;
}
