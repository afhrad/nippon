import type { Charakter, Weltdaten } from "./typen";

/** So viele Plätze hat `WAREN` — die Summe aller 16 Ladenlisten. */
export const WARENPLAETZE = 77;

/**
 * Vier Gegenstände haben im Original einen eigenen Namen, sind aber nur
 * Plätze in `WAREN` (LABEL.asm 579–585). An ihnen hängen Befehlssymbole:
 * ohne Weihrauch kein Meditieren, ohne Uhr keine Zeitanzeige, ohne
 * Schlüssel kein Öffnen. `UHRCHK` läßt eine Uhr gelegentlich kaputtgehen.
 */
export const SACK = 43;
export const SCHLUESSEL = 44;
export const WEIHRAUCH = 45;
export const UHR = 46;
/** `SLAVE` — Sklaven tragen mit, sie erhöhen die Tragfähigkeit. */
export const SKLAVEN = 61;

/**
 * Ein neuer Charakter mit den Startwerten aus `Editor1a/chardat.beginner`.
 * Siehe Dokumentation/Zustaende.md, Abschnitt 6.
 */
export function neuerHeld(start: Weltdaten["start"]): Charakter {
  return {
    spalte: start.spalte, zeile: start.zeile, blick: "unten", bild: 0,
    str: start.str, bew: start.bew, ges: start.ges, tre: start.tre, wit: start.wit,
    treBruch: 0,
    maxStr: start.str, maxBew: start.bew, maxGes: start.ges, maxWit: start.wit,
    gold: start.gold, alter: start.alter,
    minute: 0, stunde: start.stunde, tag: start.tag,
    monat: start.monat, jahr: start.jahr,
    waffe: start.waffe, ruestung: start.ruestung,
    kenntnisse: Array<number>(20).fill(0),
    waren: Array<number>(WARENPLAETZE).fill(0),
    schaeden: Array<number>(32).fill(0),
    erfahrung: 0, stufe: 0,
    erfahrungZaehler: 0, beuteZaehler: 0,
  };
}
