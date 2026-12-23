/** Maße und Begriffe des Originals. Siehe Dokumentation/Datenformate.md. */

/** Bildschirm des C64: 320 × 200 Punkte. */
export const BILD_BREITE = 320;
export const BILD_HOEHE = 200;

/** Ein Kartenfeld ist ein 2 × 2-Zeichenblock, also 16 × 16 Punkte. */
export const KACHEL = 16;

/** Das Kartenfenster füllt die oberen 8 Felderzeilen: 20 × 8 Felder. */
export const FENSTER_SPALTEN = 20;
export const FENSTER_ZEILEN = 8;
export const FENSTER_HOEHE = FENSTER_ZEILEN * KACHEL; // 128

/** Statusbereich darunter, darunter die Symbolleiste. */
export const STATUS_HOEHE = 46;
export const STATUS_OBEN = FENSTER_HOEHE;
export const LEISTE_OBEN = STATUS_OBEN + STATUS_HOEHE;

/** Die Figur steht fest in der Mitte des Fensters (ATTACKSPA 18 / ATTACKZEI 6). */
export const FIGUR_SPALTE = 9;
export const FIGUR_ZEILE = 3;

/** Obere Bits eines Kartenbytes, siehe Gegnerverhalten.md. */
export const BIT_UNPASSIERBAR = 0b0100_0000;
export const BIT_VERDECKEND = 0b1000_0000;
export const KACHEL_MASKE = 0b0011_1111;

export type Richtung = "oben" | "unten" | "links" | "rechts";

export interface Weltdaten {
  breite: number;
  hoehe: number;
  kachelPunkte: number;
  kacheln: { nr: number; name: string }[];
  symbole: string[];
  figurfarben: [number, number, number][];
  /** Die zwölf Monatsnamen — die Tierkreiszeichen, Index 0 = erster Monat. */
  monatsnamen: string[];
  start: {
    spalte: number; zeile: number;
    str: number; bew: number; ges: number; tre: number; wit: number;
    gold: number; alter: number;
    stunde: number; tag: number; monat: number; jahr: number;
    waffe: number; ruestung: number;
  };
}

export interface Charakter {
  spalte: number;
  zeile: number;
  blick: Richtung;
  /** Laufanimation: 0 oder 1 (siehe animation.ts). */
  bild: 0 | 1;
  /** Aktuelle Werte; `tre` ist die angezeigte Zahl, `treBruch` ein Anteil in 1/256. */
  str: number; bew: number; ges: number; tre: number; wit: number;
  treBruch: number;
  /** Persönliche Höchstwerte; am Anfang niedrig, durch Rätsel steigerbar. */
  maxStr: number; maxBew: number; maxGes: number; maxWit: number;
  gold: number; alter: number;
  minute: number; stunde: number; tag: number; monat: number; jahr: number;
  /** Ausrüstung: Waffe 0–19, Rüstung 0–8. */
  waffe: number; ruestung: number;
  /** Waffenkenntnis je Waffe, 0–3 (entspricht 25 % bis 100 %). */
  kenntnisse: number[];
  /** Abnutzungszähler je Platz in WAREN. */
  schaeden: number[];
  erfahrung: number; stufe: number;
  /** Während eines Kampfes gesammelt, erst beim Beenden gutgeschrieben. */
  erfahrungZaehler: number; beuteZaehler: number;
}
