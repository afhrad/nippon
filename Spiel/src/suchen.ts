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
 * beiden kommen aus den Positionslisten `ARTPOS` und `SPELLPOS`. Die
 * liegen im Original bei $9C00 und $9C28; ihre Quelle ist seit Sitzung 22
 * bekannt (`Editor1b/artefpos`, offene Frage A40), und sie stehen jetzt in
 * `welt.json`.
 */
import type { Charakter, Fundstelle } from "./typen";
import { stehtGerade } from "./halbfeld";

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

/**
 * Eine Position aus `ARTPOS` oder `SPELLPOS`: vier Byte im Original,
 * gezählt in **halben Feldern**. Alle siebzehn Fundorte liegen auf
 * geraden Stellen, also in Kachelmitten — man findet sie nur ausgerichtet.
 */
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
  /** Die Stelle der Figur, in **halben Feldern** (`PLRPOSX`). */
  spalte: number;
  zeile: number;
  /**
   * `RIGHTPOS`: Steht die Figur auf dem Kachelraster? `SEARCHEXE` prüft
   * die Kachel unter ihr nur dann; sonst springt es gleich in die
   * Tabellensuche (`BCS MSEARCH`).
   */
  ausgerichtet: boolean;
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
  // `JSR RIGHTPOS / BCS MSEARCH`: Wer zwischen zwei Feldern steht, hat
  // keine Kachel unter sich — die Listen werden trotzdem befragt.
  if (l.inStadt && l.ausgerichtet) {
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
export const NICHTS = `${"IHR FINDET"} NICHTS`;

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
                         stadt: number | null,
                         orte?: Fundlisten): Suchlage {
  return {
    kachel,
    inStadt: stadt !== null,
    ...(stadt !== null ? { stadt } : {}),
    spalte: held.halbSpalte,
    zeile: held.halbZeile,
    ausgerichtet: stehtGerade(held.halbSpalte, held.halbZeile),
    ...(orte?.artefakte ? { artefakte: orte.artefakte } : {}),
    ...(orte?.sprueche ? { sprueche: orte.sprueche } : {}),
  };
}

export interface Fundlisten {
  artefakte?: readonly Fundort[];
  sprueche?: readonly Fundort[];
}

/** Aus `welt.json` die Listen machen: `null` fällt weg. */
export function fundlisten(artefaktorte: readonly (Fundstelle | null)[],
                           spruchorte: readonly (Fundstelle | null)[]):
    Fundlisten {
  // Der Index muß erhalten bleiben: Er ist die Artefaktnummer. Darum
  // bekommt ein übersprungener Eintrag eine Stelle, die niemand je
  // betritt, statt aus der Liste zu verschwinden.
  const nirgends = { spalte: -1, zeile: -1 };
  return {
    artefakte: artefaktorte.map((p) => p ?? nirgends),
    sprueche: spruchorte.map((p) => p ?? nirgends),
  };
}

/** `DREI RÄDER AUS STEIN` — kein Fund, sondern die Zeituhr. */
export const DREI_RAEDER = 4;
/** `ARTEFAKTS+1` Bit 0 — ohne das Spruchbuch ist das Pergament unlesbar. */
export const SPRUCHBUCH = 8;
/** `FSPELLTXT` Stück 2. */
export const NOCH_NICHT_LESBAR = ["ETWAS,ABER", "IHR KÖNNT ES NOCH",
  "NICHT BENUTZEN"];

export type Fundfolge =
  | { art: "nichts"; text: string[] }
  | { art: "zeituhr"; text: string[] }
  | { art: "artefakt"; nr: number; text: string[] }
  | { art: "spruch"; nr: number; lesbar: boolean; text: string[] };

/**
 * Den Fund eintragen — `ICON17A` und `ICON17B`.
 *
 * Drei Dinge entscheiden sich hier, und alle drei stehen so im Quelltext:
 *
 * **Die drei Räder sind kein Fund.** `CPX #4 / BNE ICON17AC / JMP TIMESET`
 * springt bei Artefakt 4 in die Zeiteinstellung. Man hebt sie nicht auf,
 * man benutzt sie an Ort und Stelle — und mit ihnen allein kommt man an
 * die Tage der sechs Zeitberge heran.
 *
 * **Was man hat, findet man nicht noch einmal** — außer der Inschrift:
 * `BCS` → `CPY #9 / BCC ICON17X` läßt Nummer 9 durch. Eine Inschrift liest
 * man so oft man will.
 *
 * **Ein Pergament ohne Spruchbuch nützt nichts.** `LDA ARTEFAKTS+1 / LSR /
 * BCC ICON17BA` prüft Bit 8 der Artefakte; fehlt es, bekommt man den
 * Spruch nicht in die Liste, sondern nur den Satz, man könne ihn noch
 * nicht benutzen.
 */
export function eintragen(held: Charakter, fund: Fund,
                          artefaktname: (nr: number) => string,
                          spruchname: (nr: number) => string): Fundfolge {
  if (fund.art === "artefakt") {
    if (fund.nr === DREI_RAEDER) {
      return { art: "zeituhr", text: [artefaktname(fund.nr)] };
    }
    const hatte = (held.artefakte & (1 << fund.nr)) !== 0;
    if (hatte && fund.nr < 9) return { art: "nichts", text: [NICHTS] };
    held.artefakte |= 1 << fund.nr;
    return {
      art: "artefakt", nr: fund.nr,
      text: [IHR_FINDET, "EIN ARTEFAKT", artefaktname(fund.nr)],
    };
  }
  if (fund.art === "spruch") {
    const lesbar = (held.artefakte & (1 << SPRUCHBUCH)) !== 0;
    if (!lesbar) {
      return { art: "spruch", nr: fund.nr, lesbar: false,
        text: [IHR_FINDET, ...NOCH_NICHT_LESBAR] };
    }
    if ((held.sprueche & (1 << fund.nr)) !== 0) {
      return { art: "nichts", text: [NICHTS] };
    }
    held.sprueche |= 1 << fund.nr;
    return {
      art: "spruch", nr: fund.nr, lesbar: true,
      text: [IHR_FINDET, "EIN PERGA-", "MENT MIT DEM",
        `SPRUCH ${spruchname(fund.nr)}`.trim()],
    };
  }
  return { art: "nichts", text: [NICHTS] };
}
