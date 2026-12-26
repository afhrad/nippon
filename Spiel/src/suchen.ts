/**
 * Symbol 17 „Suchen" — `ICON17` aus ICONS.asm.
 *
 * `ICON17` ruft `SEARCHEXE` und sieht sich nur **vier** der Antworten an:
 *
 * ```
 * ICON17          LDA #0
 *                 JSR ICON17PR      ; "IHR FINDET "
 *                 JSR SEARCHEXE
 *                 STX FOUNDVAR
 *                 CMP #3
 *                 BEQ ICON17A       ; Artefakt
 *                 CMP #4
 *                 BEQ ICON17B       ; Zauberspruch
 *                 CMP #8
 *                 BNE ICON17Y
 *                 JMP ICON17C       ; Landkarte
 * ICON17Y         CMP #9
 *                 BNE ICON17X
 *                 JMP ICON17D       ; Statue
 * ICON17X         LDA #1
 *                 JMP ICON17PR      ; "NICHTS"
 * ```
 *
 * Alles andere, was `SEARCHEXE` kennt — Städte, Tore, Schiffe, Pferde —,
 * ergibt beim Suchen „IHR FINDET NICHTS". Das ist kein Versehen: Diese
 * Dinge betritt oder besteigt man mit dem Knopf (`PLAYERC`), man sucht
 * sie nicht.
 *
 * Zwei der vier Funde stehen als **Kachel** unter der Figur und gelten nur
 * in einer Stadt (`CSEARCH`): `MAP` (25) und `KLBUDDHA` (20). Die anderen
 * beiden kommen aus den Positionslisten `ARTPOS` und `SPELLPOS` — die
 * liegen im Original bei $9C00 und $9C28 und sind in unseren Spieldaten
 * noch nicht enthalten. Siehe Offene-Fragen, A40.
 */
import type { Charakter } from "./typen";

/** `MAP EQU 25` — die Landkarte, eine Stadtkachel. */
export const KARTENKACHEL = 25;
/** `KLBUDDHA EQU 20` — die kleine Buddhastatue, ebenfalls in der Stadt. */
export const STATUENKACHEL = 20;

/** Was `ICON17` an Funden kennt. */
export type Fund =
  | { art: "nichts" }
  | { art: "landkarte" }
  | { art: "statue" }
  | { art: "artefakt"; nr: number }
  | { art: "spruch"; nr: number };

/** Eine Position aus `ARTPOS` oder `SPELLPOS`: vier Byte im Original. */
export interface Fundort {
  spalte: number;
  zeile: number;
  /** Nur in der Stadt belegt — `CECHKB` vergleicht `ARTPOS+2` mit `CITYNR`. */
  stadt?: number;
}

export interface Suchlage {
  /** Die Kachelnummer unter der Figur, ohne die oberen Bits. */
  kachel: number;
  /** `MAPFLG`: in einer Stadt? Dann gelten andere Kacheln. */
  inStadt: boolean;
  /** `CITYNR`, wenn in einer Stadt. */
  stadt?: number;
  spalte: number;
  zeile: number;
  /** `ARTPOS` — noch leer, siehe oben. */
  artefakte?: readonly Fundort[];
  /** `SPELLPOS` — ebenso. */
  sprueche?: readonly Fundort[];
}

/** Liegt `was` genau hier? `MECHKC` vergleicht alle vier Byte. */
function hier(was: Fundort, l: Suchlage): boolean {
  if (was.spalte !== l.spalte || was.zeile !== l.zeile) return false;
  if (was.stadt === undefined) return !l.inStadt;
  return l.inStadt && was.stadt === l.stadt;
}

/**
 * Was die Suche zutage fördert.
 *
 * Die Reihenfolge ist die von `SEARCHEXE`: Es prüft die Listen rückwärts,
 * `SPELLPOS` zuerst, dann `ARTPOS` — ein Spruch geht also vor, wenn beides
 * auf demselben Feld läge. Die Kacheln kommen davor, weil `CSEARCH` sie
 * zuerst ansieht und mit `RTS` abbricht.
 */
export function suchen(l: Suchlage): Fund {
  if (l.inStadt) {
    if (l.kachel === KARTENKACHEL) return { art: "landkarte" };
    if (l.kachel === STATUENKACHEL) return { art: "statue" };
  }
  const spruch = l.sprueche?.findIndex((p) => hier(p, l)) ?? -1;
  if (spruch >= 0) return { art: "spruch", nr: spruch };
  const artefakt = l.artefakte?.findIndex((p) => hier(p, l)) ?? -1;
  if (artefakt >= 0) return { art: "artefakt", nr: artefakt };
  return { art: "nichts" };
}

/** `ICON17TXT` Stück 0 — jede Antwort beginnt damit. */
export const IHR_FINDET = "IHR FINDET";

/**
 * Die Zeilen zu einem Fund — `ICON17TXT` Stücke 1 bis 5.
 *
 * `name` liefert den Namen des Artefakts (`ARTEFLIST`) oder des Spruchs
 * (`SPELLIST`); `stadtname` den Ort, auf den die Landkarte lautet.
 */
export function fundzeilen(fund: Fund, name?: string, stadtname?: string):
    string[] {
  switch (fund.art) {
    case "landkarte":
      return [IHR_FINDET, "EINE LANDKARTE", `VON ${stadtname ?? ""}`.trim()];
    case "statue":
      return [IHR_FINDET, "EINE STATUE"];
    case "artefakt":
      return [IHR_FINDET, "EIN ARTEFAKT", name ?? ""].filter((z) => z !== "");
    case "spruch":
      return [IHR_FINDET, "EIN PERGA-", "MENT MIT DEM",
        `SPRUCH ${name ?? ""}`.trim()];
    default:
      return [`${IHR_FINDET} NICHTS`];
  }
}

/** Die Lage aus Heldenstand und Karte zusammensetzen. */
export function suchlage(held: Charakter, kachel: number,
                         stadt: number | null): Suchlage {
  return {
    kachel,
    inStadt: stadt !== null,
    ...(stadt !== null ? { stadt } : {}),
    spalte: held.spalte,
    zeile: held.zeile,
  };
}
