import type { Charakter, Weltdaten } from "./typen";
import { NIRGENDS } from "./schiff";
import { KEIN_SPRUCH, SPRUCHZAHL } from "./zauber";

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
/**
 * `WATCHDOG` — der Wachhund. `ASLEEP` prüft ihn und setzt die Meldung
 * „ABER EUER HUND WACHT" dazu.
 */
export const WACHHUND = 47;
/**
 * `GATSYMBL` (`WAREN+48`) — die Torsymbole.
 *
 * Jeder Durchgang durch ein Tor der Weltkarte verbraucht eines
 * (`TELFIELD ... DEC GATSYMBL`). Wer keines hat, liest „IHR BESITZT
 * KEIN / PASSENDES TORSYMBOL" und bleibt stehen.
 */
export const TORSYMBOL = 48;
/** `SLAVE` — Sklaven tragen mit, sie erhöhen die Tragfähigkeit. */
export const SKLAVEN = 61;
/**
 * `SHIP` und `TEMPSTR` sind ebenfalls nur Warenplätze. `TEMPSTR` ist dabei
 * zugleich der Ablaufzähler des Stärketranks: `SHOP12R1` setzt den Platz
 * nach dem Kauf auf 12, und `PLRTSTR` zählt ihn stündlich herunter. Wir
 * führen den Zähler getrennt in `staerkeZaehler`, damit der Besitz Besitz
 * bleibt.
 */
export const SCHIFF = 62;
export const STAERKETRANK = 64;
/**
 * Die fünf Fertigkeiten des Sensei liegen hintereinander am Ende von
 * `WAREN`. Vier schalten ein Befehlssymbol frei; `ENDURANCE` wirkt
 * stattdessen beim Schlafen, und `MSENSEI` füllt zusätzlich den
 * Weisheitsbalken (`SHOP15`).
 */
export const AUSDAUER = 72;
export const SCHWIMMEN = 73;
export const VERSTECKEN = 74;
export const INFRAVISION = 75;
export const ZAUBERKUNDE = 76;
/**
 * `MOMABIL` — die acht Fertigkeitsplätze am Stück. `GAMEEND` löscht sie
 * mit `LDX #7 / STA MOMABIL,X`: Wer stirbt, verliert, was er gelernt hat.
 */
export const FERTIGKEIT_AB = 72;
export const FERTIGKEITEN = 8;

/**
 * Ein neuer Charakter mit den Startwerten aus `Editor1a/chardat.beginner`.
 * Siehe Dokumentation/Zustaende.md, Abschnitt 6.
 */
export function neuerHeld(start: Weltdaten["start"]): Charakter {
  return {
    // `chardat.beginner` führt die Stelle in halben Feldern: 243/271,
    // beide ungerade. Der Startcharakter steht zwischen vier Feldern.
    halbSpalte: start.spalte, halbZeile: start.zeile,
    blick: "unten", bild: 0,
    str: start.str, bew: start.bew, ges: start.ges, tre: start.tre, wit: start.wit,
    treBruch: 0,
    maxStr: start.maxStr, maxBew: start.maxBew, maxGes: start.maxGes,
    maxTre: start.maxTre, maxWit: start.maxWit,
    gold: start.gold, alter: start.alter, raetsel: 0,
    minute: start.minute, stunde: start.stunde, tag: start.tag,
    monat: start.monat, jahr: start.jahr,
    waffe: start.waffe, ruestung: start.ruestung,
    kenntnisse: Array<number>(20).fill(0),
    waren: Array<number>(WARENPLAETZE).fill(0),
    schaeden: Array<number>(32).fill(0),
    erfahrung: 0, stufe: 0,
    erfahrungZaehler: 0, beuteZaehler: 0,
    hunger: start.hunger, schlaf: start.schlaf,
    regeneration: start.regeneration, krankheit: start.krankheit,
    widerstand: start.widerstand, widerstandMax: start.widerstandMax,
    fluch: start.fluch, fluchTyp: start.fluchTyp,
    staerkeZaehler: 0, alteMaxStr: 0,
    // Bit 7 der Originaldaten heißt „kein Schiff“; im Spiel steht dafür
    // −1, weil unsere Spalten bis 319 gehen (siehe NIRGENDS in schiff.ts).
    schiffX: (start.schiffX & 128) !== 0 ? NIRGENDS : start.schiffX,
    schiffY: start.schiffY,
    schiffOrt: start.schiffOrt, schiffMerker: start.schiffMerker,
    fremdschiffX: NIRGENDS, fremdschiffY: 0, fremdschiffOrt: 0,
    artefakte: 0,
    // `ARTEFSTDT DAT 5,1,10,5,0,0,0,3` — womit der Tag anfängt. Die
    // Plätze 4 bis 6 brauchen keine Ladung: Die drei Räder wirken beim
    // Finden, Amulett und Ring ununterbrochen.
    artefaktladung: [5, 1, 10, 5, 0, 0, 0, 3],
    sprueche: 0,
    spruch: KEIN_SPRUCH,
    spruchWirkt: new Array<number>(SPRUCHZAHL).fill(0),
    bezaubert: false,
    freiKachel: 255,
    freiSchritte: 0,
    versteckt: false,
    infravision: false,
    berge: 0,
    gestalt: 0, eigenesSchiff: false,
    pferdX: start.pferdX, pferdY: start.pferdY,
  };
}
