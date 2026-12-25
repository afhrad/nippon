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

/**
 * Ladentypen, bei denen man von jeder Ware nur **eine** besitzen kann: der
 * Waffenhändler (`SHOP0`) und der Rüstungshändler (`SHOP1`). Beide laufen
 * durch dieselbe Routine, nur mit anderem Anfang und anderer Länge —
 * `SHOP1` setzt `LDA #16 / LDY #8` und springt nach `SHOP0IN`.
 */
export const EINZELSTUECK = [0, 1];
export const WAFFENHAENDLER = 0;
export const RUESTUNGSHAENDLER = 1;
/** Ladentyp 14 ist kein Laden, sondern ein Rätsel (`SHOP14`). */
export const RAETSEL = 14;
/** Höchster Besitz je Ware — `SHOPDL1Y` bricht bei 255 ab. */
export const HOECHSTER_BESITZ = 255;

/**
 * Nach einer **Menge** fragen nur zwei der sechzehn Läden: der
 * Nahrungshändler (`SHOP2`) und der Laden (`SHOP4`). In allen anderen setzt
 * `SHOPEXE` vor dem Sprung `KAUFANZ` auf 1, und es wird genau ein Stück
 * gekauft — auch beim Heiler, beim Sensei und im Badehaus.
 */
export const NAHRUNG = 2;
export const LADEN = 4;

/**
 * `SHOP4DAT DAT 1,1,1,0,0,0,1`: im Laden wird nur bei den ersten drei Waren
 * (Säcke, Schlüssel, Weihrauch) nach der Menge gefragt. Uhren, Wachhunde
 * und Tor-Symbole gehen einzeln über den Tisch.
 */
export const LADEN_MENGE_BIS = 3;
/** `SHOP4` ruft `NINPUT` mit `LDX #99` auf. */
export const LADEN_HOECHSTMENGE = 99;

/**
 * Der Platz für Nahrung — `SHOP2`. Ohne Sack faßt man 20 Rationen, mit Sack
 * 50 (`LDA SACK / BNE` … `LDA #20` gegen `LDA #50`). Davon abgezogen wird,
 * was man schon trägt.
 *
 * Gezählt werden dabei nur **fünf** der sechs Nahrungsarten: `SHOP2B` läuft
 * von `FOOD+4` abwärts, die Honigwaben auf Platz 29 bleiben außen vor,
 * während `ICON12` beim Essen alle sechs anbietet. Das ist im Original so.
 */
export const PLATZ_OHNE_SACK = 20;
export const PLATZ_MIT_SACK = 50;
/** `FOOD` ist `WAREN+24`; `SHOP2B` zählt die Plätze 24 bis 28. */
export const RATIONEN_VON = 24;
export const RATIONEN_BIS = 29;

/** Fragt dieser Laden bei dieser Ware nach einer Menge? */
export function fragtNachMenge(typ: number, platz: number): boolean {
  if (typ === NAHRUNG) return true;
  if (typ === LADEN) return platz < LADEN_MENGE_BIS;
  return false;
}

/** Wie viele Rationen noch hineingehen — der Höchstwert von `NINPUT`. */
export function nahrungsplatz(waren: readonly number[], sack: boolean): number {
  const voll = sack ? PLATZ_MIT_SACK : PLATZ_OHNE_SACK;
  let frei = voll;
  for (let i = RATIONEN_VON; i < RATIONEN_BIS; i++) frei -= waren[i] ?? 0;
  return Math.max(0, frei);
}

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

/**
 * Was der Händler sagt, wenn der Kauf nicht geht — `SHOP0TXT` in TEXTE.asm,
 * zwei Stücke, ausgewählt von `SHOP0PR0` und `SHOP0PR1`. Das „allein" im
 * ersten ist kein Füllwort: Mit Sklaven ginge es.
 */
export const ZUVIEL_ZU_TRAGEN = ["SOVIEL KÖNNT IHR", "ALLEIN NICHT TRAGEN"];
export const TRAEGT_BEREITS = ["IHR TRAGT BEREITS", "EIN SOLCHES TEIL."];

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
