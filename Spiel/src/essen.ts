/**
 * Symbol 12 „Essen" — `ICON12` aus ICONS.asm.
 *
 * Das Symbol zeigt den eigenen Vorrat als Liste (`NMENUFLG %10010100`:
 * Kopfzeile, Stückzahl je Eintrag, nur was man besitzt), fragt nach der
 * Menge und rechnet den Nährwert auf `HUNGERCTR`.
 *
 * Es ist dasselbe Bedienelement wie die Werkzeugliste in `ICON5R3`, nur
 * daß hier gewählt wird und danach eine Zahl kommt.
 */
import { AUSDAUER } from "./held";
import type { Charakter } from "./typen";

/** `FOOD` ist `WAREN+24`; sechs Arten, dieselben wie beim Nahrungshändler. */
export const NAHRUNG_VON = 24;
export const NAHRUNG_ZAHL = 6;

/**
 * `ICON12DAT DAT 1,2,4,6,8,12` — Stunden Sättigung je Ration: Reis,
 * Fisch, Bambussprossen, Soja-Bohnen, Früchte, Honigwaben.
 */
export const NAEHRWERTE = [1, 2, 4, 6, 8, 12] as const;

/**
 * `ENDUPTR`, von `ICON12` auf 24 gesetzt: Weiter als vierundzwanzig
 * Stunden im voraus läßt sich nicht essen. Die Fertigkeit **Ausdauer**
 * verdoppelt nicht diese Grenze, sondern den Nährwert jeder Ration
 * (`LDX ENDURANCE / BEQ / ASL`) — man kommt also schneller an sie heran,
 * nicht weiter darüber hinaus.
 */
export const SATTGRENZE = 24;

/** `LDX FOOD,Y / CPX #10 / BCC / LDX #9`: höchstens neun auf einmal. */
export const HOECHSTMENGE = 9;

/** Die Texte aus `HUNGERTXT` in TEXTE.asm. */
export const VORRAT = "EUER VORRAT";
export const WIEVIEL = "WIEVIEL :";
export const MAMPF = "MAMPF ... (GULP) !";
/** `STATPRINT` mit `STATTXT` Stück 4. */
export const IST_SATT = "IHR SEID SATT";
/**
 * Wenn der Vorrat leer ist. Das Original zeigt eine leere Liste; wir
 * sagen es, wie bei der Ausrüstung und beim Werkzeug (E-022).
 */
export const NICHTS_ZU_ESSEN = ["IHR HABT NICHTS", "ZU ESSEN BEI EUCH."];

export interface Essensliste {
  eintraege: string[];
  zahlen: number[];
  /** Zu jedem Eintrag die Nahrungsart 0–5 — die leeren fehlen ja. */
  arten: number[];
}

/**
 * Was im Vorrat liegt. `namen` kommt aus den Ladendaten (Laden 2, Plätze
 * 24 bis 29), damit dieses Modul ohne die Spieldaten auskommt.
 */
export function essensliste(held: Charakter,
                            namen: (platz: number) => string | undefined):
    Essensliste {
  const liste: Essensliste = { eintraege: [], zahlen: [], arten: [] };
  for (let art = 0; art < NAHRUNG_ZAHL; art++) {
    const wieviel = held.waren[NAHRUNG_VON + art] ?? 0;
    if (wieviel === 0) continue;
    liste.eintraege.push(namen(NAHRUNG_VON + art) ?? `PLATZ ${NAHRUNG_VON + art}`);
    liste.zahlen.push(wieviel);
    liste.arten.push(art);
  }
  return liste;
}

/** Wie viel man von dieser Art auf einmal essen kann. */
export function hoechstmenge(held: Charakter, art: number): number {
  return Math.min(held.waren[NAHRUNG_VON + art] ?? 0, HOECHSTMENGE);
}

export interface Essensausgang {
  /** Ob die Sättigungsgrenze erreicht wurde — dann meldet `ICON12` „SATT". */
  satt: boolean;
}

/**
 * Essen — die Rechnung von `ICON12` ab `MULT8BIT`.
 *
 * Die Reihenfolge ist die des Originals und nicht beliebig:
 *
 * 1. Die Rationen gehen vom Vorrat ab.
 * 2. Nährwert mal Menge.
 * 3. **Ein negativer `HUNGERCTR` wird erst auf null gesetzt** — der
 *    angesammelte Hunger verfällt also nicht zugunsten des Spielers, wer
 *    zwölf Stunden gehungert hat, ißt sie nicht einfach weg.
 * 4. Mit Ausdauer zählt jede Ration doppelt.
 * 5. Summe mit dem Zähler; ab `SATTGRENZE` wird gedeckelt und gemeldet.
 */
export function essen(held: Charakter, art: number, menge: number):
    Essensausgang {
  const platz = NAHRUNG_VON + art;
  held.waren[platz] = (held.waren[platz] ?? 0) - menge;
  let wert = (NAEHRWERTE[art] ?? 0) * menge;
  if (held.hunger < 0) held.hunger = 0;
  if ((held.waren[AUSDAUER] ?? 0) > 0) wert *= 2;
  const summe = wert + held.hunger;
  if (summe >= SATTGRENZE) {
    held.hunger = SATTGRENZE;
    return { satt: true };
  }
  held.hunger = summe;
  return { satt: false };
}
