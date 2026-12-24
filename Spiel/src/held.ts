import type { Charakter, Weltdaten } from "./typen";

/** So viele Plätze hat `WAREN` — die Summe aller 16 Ladenlisten. */
export const WARENPLAETZE = 77;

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
