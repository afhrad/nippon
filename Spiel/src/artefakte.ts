/**
 * Die Artefakte in Gebrauch — `ICON16` und `ICON11` aus ICONS.asm.
 *
 * Von den zehn Artefakten sind **vier** Werkzeuge mit einem eigenen
 * Menüeintrag, eines (die Kristallkugel) hat ein eigenes Symbol, zwei
 * wirken ununterbrochen, eines ist ein Schlüssel und zwei sind
 * Rätselteile. Siehe Magiesystem.md, Abschnitt 3.
 */
import type { Charakter } from "./typen";

/** `ARTEFLIST` in TEXTE.asm, im vierten Fall — „IHR FINDET …“. */
export const ARTEFAKTE = [
  "DER STEIN VON TOSHI", "DIE PERLE VON KI", "DIE FLÖTE",
  "DER SPIEGEL DER ERDE", "DREI RÄDER AUS STEIN", "DAS AMULET VON HI",
  "DER RING VON IGAKU", "DIE KRISTALLKUGEL", "DAS SPRUCHBUCH",
  "EINE INSCHRIFT",
] as const;

/** Die Nummern, bei ihrem Namen. */
export const STEIN_VON_TOSHI = 0;
export const PERLE_VON_KI = 1;
export const FLOETE = 2;
export const SPIEGEL_DER_ERDE = 3;
export const DREI_RAEDER = 4;
export const AMULETT_VON_HI = 5;
export const RING_VON_IGAKU = 6;
export const KRISTALLKUGEL = 7;
export const SPRUCHBUCH = 8;
export const INSCHRIFT = 9;

/** `LDA #4 / JSR NMENU`: Nur die ersten vier stehen unter „Benutzen“. */
export const BENUTZBAR = 4;
/** `ARTEFSTDT DAT 5,1,10,5,0,0,0,3` — womit der Tag anfängt. */
export const GRUNDLADUNG = [5, 1, 10, 5, 0, 0, 0, 3] as const;

/** `ICON16TXT` Stück 0 und 1. */
export const WAEHLE_ARTEFAKT = "WÄHLE ARTEFAKT";
export const OHNE_ENERGIE = ["DAS ARTEFAKT IST", "OHNE ENERGIE"];
/** Eigene Zutaten: Das Original zeigt die Wirkung, es sagt sie nicht. */
export const HELLSICHT = "IHR SEHT WEIT";
export const FEINDE_FORT = "DIE FEINDE WEICHEN";
export const TELEPORT_SPALTE = "SPALTE :";
export const TELEPORT_ZEILE = "ZEILE  :";

export function hat(held: Charakter, nr: number): boolean {
  return (held.artefakte & (1 << nr)) !== 0;
}

/** Was unter „Benutzen“ zur Auswahl steht, mit den echten Nummern. */
export function benutzbareListe(held: Charakter): {
  eintraege: string[]; nummern: number[];
} {
  const eintraege: string[] = [];
  const nummern: number[] = [];
  for (let nr = 0; nr < BENUTZBAR; nr++) {
    if (!hat(held, nr)) continue;
    eintraege.push(ARTEFAKTE[nr] ?? "");
    nummern.push(nr);
  }
  return { eintraege, nummern };
}

export type Artefaktwirkung =
  | "hellsicht"      // ICON16R0: SHADEFL = 255
  | "feindeFort"     // ICON16R1: ESTOP
  | "wegweiser"      // ICON16R2: Richtung zur nächsten Stadt
  | "standort";      // ICON16R3: wo man ist

export interface Artefaktfolge {
  gelungen: boolean;
  wirkung?: Artefaktwirkung;
  text: string[];
}

const WIRKUNGEN: Artefaktwirkung[] = ["hellsicht", "feindeFort", "wegweiser",
                                      "standort"];

/**
 * `ICON16` — ein Artefakt gebrauchen.
 *
 * ```
 * ICON16    ... JSR NMENU
 *           TAX
 *           ASL / TAY
 *           LDA ARTEFCTR,X
 *           BEQ ICON16PR     ; "DAS ARTEFAKT IST OHNE ENERGIE"
 *           DEC ARTEFCTR,X
 * ICON16JMP JSR ICON16R0
 * ```
 *
 * Erst wird die Ladung geprüft, **dann** abgezogen, dann gewirkt. Wer
 * kein Guthaben hat, verliert auch nichts.
 */
export function benutzen(held: Charakter, nr: number): Artefaktfolge {
  if (nr < 0 || nr >= BENUTZBAR || !hat(held, nr)) {
    return { gelungen: false, text: [] };
  }
  if ((held.artefaktladung[nr] ?? 0) === 0) {
    return { gelungen: false, text: [...OHNE_ENERGIE] };
  }
  held.artefaktladung[nr] = (held.artefaktladung[nr] ?? 0) - 1;
  return { gelungen: true, wirkung: WIRKUNGEN[nr], text: [] };
}

/**
 * `ARTEFSET` — der Tagesanbruch füllt auf, aber nur bis zum Grundwert.
 * Wer mehr hat (durch *Kajiboru*), behält es.
 */
export function ladungenAuffuellen(held: Charakter): void {
  for (let i = 0; i < GRUNDLADUNG.length; i++) {
    const grund = GRUNDLADUNG[i] ?? 0;
    if ((held.artefaktladung[i] ?? 0) < grund) held.artefaktladung[i] = grund;
  }
}

/**
 * `ICON11` — der Teleport mit der Kristallkugel.
 *
 * Vier Ziffern werden gestellt, und ihre Stellenwerte stehen in
 * `ICON11DTA DAT 1000,100,10,1`: Es ist eine ganz gewöhnliche
 * vierstellige Zahl. Zweimal hintereinander, erst die Spalte, dann die
 * Zeile (`NMENUZEI` zählt von 0 auf 2).
 *
 * Besonders ist der Anfang: `RANDOMIZE` setzt die vier Ziffern auf
 * **Zufallswerte**, ehe man sie stellt. Man fängt also nicht bei 0000
 * an, sondern irgendwo — wer schnell sein will, nimmt, was dasteht.
 *
 * Danach die Grenzen: `CMP #640` und `CMP #1024`. Was darüber liegt,
 * wird auf null gesetzt, nicht abgewiesen — ein Griff daneben wirft
 * einen an den Rand der Welt.
 *
 * ⚠️ **640 und 1024 sind nicht unsere Spalten und Zeilen.** Die Karte ist
 * 320 × 512 Kacheln groß; `PLRPOSX` zählt in **halben** Kacheln, so wie
 * `RIGHTPOS` mit `LSR` prüft, ob die Figur auf dem Raster steht. Die
 * eingegebene Zahl wird also halbiert. Auch `Referenzen/Daten/
 * teleporter.xml` führt die dreizehn Teleportfelder in dieser Zählung —
 * „501,70" wäre sonst außerhalb der Welt.
 */
export const TELEPORT_LADUNG = KRISTALLKUGEL;
/** In halben Kacheln, wie `PLRPOSX` sie führt. */
export const FEIN_BREITE = 640;
export const FEIN_HOEHE = 1024;
export const TELEPORT_STELLEN = 4;

export interface Teleportfolge {
  gelungen: boolean;
  spalte: number;
  zeile: number;
  text: string[];
}

export function teleport(held: Charakter, spalte: number,
                         zeile: number): Teleportfolge {
  if ((held.artefaktladung[KRISTALLKUGEL] ?? 0) === 0) {
    return { gelungen: false, spalte: 0, zeile: 0, text: [...OHNE_ENERGIE] };
  }
  held.artefaktladung[KRISTALLKUGEL] =
    (held.artefaktladung[KRISTALLKUGEL] ?? 0) - 1;
  // `ICON11H`/`ICON11G`: Was über die Welt hinauszeigt, wird null.
  const sp = spalte >= FEIN_BREITE ? 0 : spalte;
  const ze = zeile >= FEIN_HOEHE ? 0 : zeile;
  held.halbSpalte = sp;
  held.halbZeile = ze;
  // Die Halbstellen bleiben erhalten: `ICON11` setzt `PLRPOSX` unmittelbar,
  // ohne zu runden. Wer sich auf eine halbe Stelle zaubert, steht dort.
  return { gelungen: true, spalte: sp, zeile: ze, text: [] };
}
