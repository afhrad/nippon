/**
 * Gemeinsame Hilfen für die Tests.
 *
 * Der Startcharakter stand bis Sitzung 22 in vier Testdateien gleichlautend
 * da; jede Erweiterung von `Charakter` verlangte vier gleiche Änderungen.
 * Hier steht er einmal.
 */
import type { Charakter } from "../src/typen";

export function held(abweichend: Partial<Charakter> = {}): Charakter {
  return {
    halbSpalte: 200, halbZeile: 400, blick: "unten", bild: 0,
    str: 20, bew: 18, ges: 16, tre: 30, wit: 12, treBruch: 0,
    maxStr: 24, maxBew: 24, maxGes: 24, maxTre: 40, maxWit: 24,
    gold: 1234, alter: 18,
    minute: 0, stunde: 12, tag: 1, monat: 1, jahr: 682,
    waffe: 3, ruestung: 2,
    kenntnisse: new Array<number>(20).fill(0),
    waren: new Array<number>(77).fill(0),
    schaeden: new Array<number>(32).fill(0),
    erfahrung: 500, stufe: 2, erfahrungZaehler: 0, beuteZaehler: 0,
    hunger: 10, schlaf: 2, regeneration: 2, krankheit: 0,
    widerstand: 10, widerstandMax: 10, fluch: 0, fluchTyp: 255, raetsel: 0,
    schiffX: 255, schiffY: 255, schiffOrt: 0, schiffMerker: 0,
    fremdschiffX: -1, fremdschiffY: 0, fremdschiffOrt: 0,
    pferdX: 255, pferdY: 255,
    artefakte: 0,
    artefaktladung: [5, 1, 10, 5, 0, 0, 0, 3],
    sprueche: 0, spruch: 255,
    spruchWirkt: new Array<number>(10).fill(0),
    bezaubert: false, freiKachel: 255, freiSchritte: 0,
    versteckt: false, infravision: false, berge: 0,
    gestalt: 0, eigenesSchiff: false,
    staerkeZaehler: 0, alteMaxStr: 0,
    ...abweichend,
  };
}
