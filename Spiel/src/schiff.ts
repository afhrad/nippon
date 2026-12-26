/**
 * Die Schiffsfahrt — `ENTERSHIP`, `LEAVESHIP`, `MYSHIPCHK`, `MYSHIPSET`
 * und die Bewegungsprüfung `PLPOSCMPB`.
 *
 * Ein Schiff ist kein Gegenstand im Gepäck, sondern ein Ding, das an einer
 * Stelle der Welt liegt. `SHOP11` schreibt diese Stelle nach `SHIPPOS`
 * (siehe dienste.ts), `SHIPCHK` zeichnet die Schiffskachel beim Laden der
 * Karte wieder ein, und wer darauf tritt und den Knopf drückt, fährt los.
 */
import type { Charakter } from "./typen";
import { BIT_UNPASSIERBAR, KACHEL_MASKE } from "./typen";
import type { Karte } from "./karte";

/** `SHAPE`: worauf die Figur sich bewegt. */
export const ZU_FUSS = 0;
export const AUF_SCHIFF = 1;
export const AUF_PFERD = 2;

/** `MSHIPCHR` und `CSHIPCHR`: die Schiffskachel, je nach Kartensatz. */
export const SCHIFFSKACHEL_WELT = 43;
export const SCHIFFSKACHEL_STADT = 30;
/** `STEEDCHR`, für später. */
export const PFERDEKACHEL_WELT = 55;

/**
 * `PPCMPBDTA` — worauf ein Schiff in der **Welt** fahren darf.
 *
 * Die Liste liest sich zunächst beliebig, ergibt aber mit den Kachelnamen
 * ein klares Bild: Wasser in allen vier Formen, die beiden Brücken, auf
 * deren Höhe man hindurchfährt, das Nichts außerhalb der Karte — und
 * **alles, was man vom Wasser aus anlaufen kann**: Städte, Burgen,
 * Schlösser, der Schrein, der Einsiedler, das Dorf.
 *
 * | Kachel | Name |
 * |---|---|
 * | 0, 15, 16, 17 | Wasser, Wasser o/l/r |
 * | 9, 10 | Brücke w, Brücke s |
 * | 62 | VOID (außerhalb) |
 * | 47, 48 | Burg lu, Burg ru |
 * | 51, 52 | Schloß l, Schloß r |
 * | 53 | Schrein |
 * | 56 | Einsiedler |
 * | 57, 58 | Stadt l, Stadt r |
 * | 59 | Dorf |
 */
export const BEFAHRBAR_WELT: ReadonlySet<number> = new Set([
  0, 15, 16, 17, 9, 10, 62, 47, 48, 51, 52, 53, 56, 57, 58, 59,
]);

/** `PPCMPBDTB` — in der Stadt nur Wasser und das Nichts außerhalb. */
export const BEFAHRBAR_STADT: ReadonlySet<number> = new Set([0, 62]);

/** Darf das Schiff auf diese Kachel? */
export function befahrbar(kachel: number, inStadt: boolean): boolean {
  return (inStadt ? BEFAHRBAR_STADT : BEFAHRBAR_WELT).has(kachel);
}

/**
 * Offenes Wasser — die vier Wasserkacheln, mehr nicht.
 *
 * `BEFAHRBAR_WELT` ist weiter gefaßt: Dort stehen auch Burgen, Städte und
 * Brücken, weil man sie **vom Wasser aus anläuft**. Zum Abstellen eines
 * Schiffes taugen sie nicht — man käme nicht los. Und `VOID` (62) liegt
 * außerhalb der Karte.
 */
export const OFFENES_WASSER: ReadonlySet<number> = new Set([0, 15, 16, 17]);

export function offenesWasser(kachel: number): boolean {
  return OFFENES_WASSER.has(kachel);
}

/**
 * Das nächstgelegene offene Wasser um eine Stelle herum.
 *
 * Für das Testmenü: Ringweise nach außen, zuerst der engste Kranz, darin
 * die Reihenfolge der Himmelsrichtungen. So landet das Schiff an der Küste
 * vor den Füßen und nicht irgendwo im Meer. Findet sich im Umkreis von
 * `weite` Feldern kein Wasser, liefert die Funktion `null` — dann steht man
 * mitten im Binnenland.
 */
export function wasserInDerNaehe(
  kachelAn: (spalte: number, zeile: number) => number,
  spalte: number, zeile: number, weite = 24,
): { spalte: number; zeile: number } | null {
  if (offenesWasser(kachelAn(spalte, zeile))) return { spalte, zeile };
  for (let r = 1; r <= weite; r++) {
    let bestes: { spalte: number; zeile: number } | null = null;
    let kuerzeste = Infinity;
    for (let dz = -r; dz <= r; dz++) {
      for (let ds = -r; ds <= r; ds++) {
        // Nur der äußerste Kranz: alles Innere war schon dran.
        if (Math.max(Math.abs(ds), Math.abs(dz)) !== r) continue;
        if (!offenesWasser(kachelAn(spalte + ds, zeile + dz))) continue;
        // Innerhalb eines Kranzes die wirkliche Entfernung entscheiden
        // lassen, damit nicht die Ecken vor den Seiten kommen.
        const d = ds * ds + dz * dz;
        if (d >= kuerzeste) continue;
        kuerzeste = d;
        bestes = { spalte: spalte + ds, zeile: zeile + dz };
      }
    }
    if (bestes) return bestes;
  }
  return null;
}

/**
 * Kein Schiff abgestellt — es wird gefahren, oder es gibt keines.
 *
 * Im Original ist das Bit 7 der gemerkten Spalte, und `SHOP6EX` fragt
 * mit `BMI` danach. **Das geht bei uns nicht:** Dort steht die
 * Block­spalte, die nie über 4 hinausgeht; bei uns steht die wirkliche
 * Spalte, und unsere Weltkarte ist 320 breit. Ein Schiff bei Spalte 149
 * hätte Bit 7 gesetzt und wäre damit spurlos verschwunden. Wir nehmen
 * deshalb **−1**, was keine Spalte je ist.
 */
export const NIRGENDS = -1;

export function ohneSchiff(held: Charakter): boolean {
  return held.schiffX < 0;
}

/** Wo die Figur gerade ist — was `MYSHIPCHK` und `MYSHIPSET` brauchen. */
export interface Standort {
  spalte: number;
  zeile: number;
  /** Stadtnummer, oder null in der Welt. */
  stadt: number | null;
}

/**
 * `MYSHIPCHK` — liegt an dieser Stelle **mein** Schiff?
 *
 * Das Original vergleicht in der Welt vier Byte (Blockspalte, Spalte im
 * Block, Blockzeile, Zeile im Block), weil seine Karte in Blöcke zerfällt;
 * in der Stadt vergleicht es Spalte, Zeile, Stadtnummer und verlangt, daß
 * `SHIPPOS+3` negativ ist. Unsere Weltkarte liegt in einem Stück, darum
 * genügen hier Spalte und Zeile — und der Merker unterscheidet weiter
 * zwischen „liegt in einer Stadt“ (255) und „liegt in der Welt“ (0).
 *
 * **Stadt 38 ist ein Sonderfall:** `CMP #38 / BEQ MYSHPCHKY` — dort gehört
 * jedes Schiff dem Spieler, ohne jede Prüfung.
 */
export const STADT_JEDES_SCHIFF = 38;

export function meinSchiff(held: Charakter, wo: Standort): boolean {
  if (wo.stadt === STADT_JEDES_SCHIFF) return true;
  if (ohneSchiff(held)) return false;
  if (wo.stadt === null) {
    return held.schiffMerker === 0
      && held.schiffX === wo.spalte && held.schiffY === wo.zeile;
  }
  return held.schiffMerker >= 128
    && held.schiffX === wo.spalte && held.schiffY === wo.zeile
    && held.schiffOrt === wo.stadt;
}

/** `MYSHIPSET` — mein Schiff liegt von nun an hier. */
export function schiffAblegen(held: Charakter, wo: Standort): void {
  held.schiffX = wo.spalte;
  held.schiffY = wo.zeile;
  held.schiffOrt = wo.stadt ?? 0;
  held.schiffMerker = wo.stadt === null ? 0 : 255;
}

/** Was beim Ein- oder Aussteigen zu melden ist. */
export interface Fahrtfolge {
  gelungen: boolean;
  text: string[];
}

/**
 * `ENTERSHIP`. Zwei Dinge geschehen zugleich:
 *
 * 1. Die Figur wechselt die Gestalt und die Kachel unter ihr wird frei —
 *    das Schiff ist ja nicht mehr dort, sondern fährt.
 * 2. `MYSHIPCHK` stellt fest, ob es das eigene Schiff ist, und sein
 *    Rückgabewert ist **zugleich der Textindex**: 0 „EIN SCHIFF“,
 *    1 „EUER SCHIFF“. Dieselbe Null steht in `OWNSHIP`.
 *
 * Ist es ein fremdes Schiff, wird der eigene Schadensstand in `SHPSTATPF`
 * beiseitegelegt und das fremde mit frischen Werten gefahren. Das eigene
 * bleibt liegen, wo es liegt.
 */
export const SCHIFF_SCHADEN = 26;
export const SCHIFF_ZAEHLER = 27;
export const SCHIFF_ZAEHLER_START = 10;
/** `SHPSTATPF`: zwei Plätze, auf denen der eigene Stand wartet. */
export const SCHIFF_SCHADEN_ABLAGE = 28;
export const SCHIFF_ZAEHLER_ABLAGE = 29;

export function einsteigen(held: Charakter, wo: Standort): Fahrtfolge {
  if (held.gestalt !== ZU_FUSS) return { gelungen: false, text: [] };
  const eigenes = meinSchiff(held, wo);
  held.gestalt = AUF_SCHIFF;
  held.eigenesSchiff = eigenes;
  if (eigenes) {
    // Das eigene Schiff fährt ab: es liegt nicht mehr an seiner Stelle.
    held.schiffX = NIRGENDS;
  } else {
    held.schaeden[SCHIFF_SCHADEN_ABLAGE] = held.schaeden[SCHIFF_SCHADEN] ?? 0;
    held.schaeden[SCHIFF_ZAEHLER_ABLAGE] = held.schaeden[SCHIFF_ZAEHLER] ?? 0;
    held.schaeden[SCHIFF_SCHADEN] = 0;
    held.schaeden[SCHIFF_ZAEHLER] = SCHIFF_ZAEHLER_START;
  }
  return {
    gelungen: true,
    text: ["IHR BETRETET", eigenes ? "EUER SCHIFF" : "EIN SCHIFF"],
  };
}

/**
 * `LEAVESHIP`.
 *
 * ⚠️ **Hier lag ein Denkfehler von uns** (bis Sitzung 22): Wir haben
 * geprüft, ob das Feld unter dem Schiff begehbar ist. Das ist es nie —
 * Schiffe stehen im Wasser, und Wasser trägt das Sperrbit. Aussteigen war
 * damit überall unmöglich.
 *
 * Das Original prüft etwas ganz anderes. `RIGHTPOS` sieht gar nicht auf
 * die Kachel, sondern auf die **Feinposition**:
 *
 * ```
 * RIGHTPOS  LDA MAPCX128
 *           CLC
 *           ADC ATTACKSPA
 *           LSR
 *           PHP              ; Carry = Bit 0: steht es halb daneben?
 *           ...
 * ```
 *
 * Es verlangt, daß Schiff und Figur **genau auf dem Kachelraster** stehen,
 * nicht zwischen zwei Feldern. Das Original scrollt pixelweise; wir
 * bewegen uns von Feld zu Feld und sind deshalb immer ausgerichtet. Die
 * Bedingung ist bei uns also stets erfüllt — der Parameter bleibt, damit
 * die Stelle im Code sichtbar ist, an der das Original prüft.
 *
 * Gelingt es, bleibt die Schiffskachel an der Stelle zurück: `MSHIPCHR`
 * in der Welt, `CSHIPCHR` in der Stadt. War es das eigene Schiff, merkt
 * `MYSHIPSET` sich die neue Stelle; war es ein fremdes, kehrt der eigene
 * Schadensstand aus der Ablage zurück.
 */
export function aussteigen(held: Charakter, wo: Standort,
                           ausgerichtet = true): Fahrtfolge {
  if (held.gestalt !== AUF_SCHIFF) return { gelungen: false, text: [] };
  if (!ausgerichtet) {
    return {
      gelungen: false,
      text: ["IHR KÖNNT EUER SCHIFF", "HIER NICHT VERLASSEN"],
    };
  }
  held.gestalt = ZU_FUSS;
  if (held.eigenesSchiff) {
    schiffAblegen(held, wo);
  } else {
    held.schaeden[SCHIFF_SCHADEN] = held.schaeden[SCHIFF_SCHADEN_ABLAGE] ?? 0;
    held.schaeden[SCHIFF_ZAEHLER] = held.schaeden[SCHIFF_ZAEHLER_ABLAGE] ?? 0;
    // `CHRONMAP` schreibt die Schiffskachel auch für ein fremdes Schiff;
    // ohne das stünde man nach dem Aussteigen im gesperrten Wasser.
    held.fremdschiffX = wo.spalte;
    held.fremdschiffY = wo.zeile;
    held.fremdschiffOrt = wo.stadt ?? NIRGENDS;
  }
  held.eigenesSchiff = false;
  return { gelungen: true, text: ["IHR VERLASST DAS", "SCHIFF"] };
}

/**
 * `PLPCMPB` — der Stoß gegen Land.
 *
 * Trifft das Schiff auf eine Kachel, die nicht in der Tabelle steht, ist
 * die Bewegung gesperrt **und** das Schiff nimmt Schaden: `SHPDAMCTR`
 * zählt um eins herunter, und Bit 7 von `SHPDAM` sperrt weitere Stöße,
 * bis der nächste Schritt es in `MAPMOVECA` wieder löscht. Pro Schritt
 * also höchstens ein Schaden.
 *
 * Ausgewertet wird der Zähler in `SHIPCHK` — siehe `schiffspruefung()`.
 */
export function schiffsstoss(held: Charakter): void {
  if (((held.schaeden[SCHIFF_SCHADEN] ?? 0) & 128) !== 0) return;
  held.schaeden[SCHIFF_ZAEHLER] = (held.schaeden[SCHIFF_ZAEHLER] ?? 0) - 1;
  held.schaeden[SCHIFF_SCHADEN] = (held.schaeden[SCHIFF_SCHADEN] ?? 0) | 128;
}

/** `NTEXTTXT` Stücke 12 bis 15, dieselben wie für Waffe und Rüstung. */
export const SCHIFFSZUSTAENDE = ["INTAKT", "ABGENUTZT", "BESCHÄDIGT",
                                 "ZERSTÖRT"] as const;
/** `SHPDAMTXT` Stück 0. */
export const SCHIFF_IST = "DAS SCHIFF IST";
/** `SHPDAMTXT` Stück 1 — `SHOP6EXA`, wenn man gar keines hat. */
export const KEIN_SCHIFF = "IHR HABT KEIN SCHIFF";
/** `CMP #3`: Bei Stufe 3 sinkt es. */
export const SCHIFF_VERLOREN = 3;

export interface Schiffspruefung {
  /** Die neue Stufe, falls eine erreicht wurde. */
  stufe: number | null;
  /** Ist es gesunken? Dann steht man im Wasser. */
  gesunken: boolean;
  text: string[];
}

/**
 * `SHIPCHK` — aus `PLAYER` bei jedem Durchlauf gerufen.
 *
 * ```
 * SHIPCHK  LDA SHPDAMCTR
 *          BPL SHIPCHKX        ; noch nicht negativ: nichts
 *          LDA #10
 *          STA SHPDAMCTR       ; Zähler zurück auf zehn
 *          INC SHPDAM          ; eine Stufe schlechter
 *          LDA SHPDAM
 *          AND #127
 *          CMP #3
 *          BCC SHIPCHKA        ; unter drei: nur melden
 * SHIPCHKB LDA #WASSER+64      ; ab drei: es sinkt
 *          JSR LSHIPIN
 *          LDA #255
 *          STA SHIPPOS         ; und ist fort
 * ```
 *
 * Elf Stöße kosten eine Stufe, drei Stufen das Schiff: **33 Stöße**, wenn
 * man es darauf anlegt. Die Reparatur für 300 Gold (`SHOP6EX`) setzt beides
 * zurück, der Kauf (`SHOP11`) ebenso.
 *
 * Beim Untergang schreibt `LSHIPIN` die Kachel `WASSER+64` unter die Figur
 * — Wasser **mit** Sperrbit. Man steht also zu Fuß im tiefen Wasser und
 * schwimmt (`PLKOL0`, siehe gelaende.ts): Stärke, Gesundheit und
 * Trefferpunkte gehen, bis man Land erreicht oder „VOR ENTKRÄFTUNG"
 * stirbt. Deshalb auch die Prüfung `CMP #WASSER+64 / BEQ LSHIPXX` in
 * `LEAVESHIP`: Beim Schiffbruch soll nicht „IHR VERLASST DAS SCHIFF"
 * erscheinen, sondern „DAS SCHIFF IST ZERSTÖRT".
 */
export function schiffspruefung(held: Charakter): Schiffspruefung {
  const nichts: Schiffspruefung = { stufe: null, gesunken: false, text: [] };
  if ((held.schaeden[SCHIFF_ZAEHLER] ?? 0) >= 0) return nichts;
  held.schaeden[SCHIFF_ZAEHLER] = SCHIFF_ZAEHLER_START;
  const stufe = (((held.schaeden[SCHIFF_SCHADEN] ?? 0) + 1) & 127);
  held.schaeden[SCHIFF_SCHADEN] = stufe;
  if (stufe < SCHIFF_VERLOREN) {
    return {
      stufe, gesunken: false,
      text: [SCHIFF_IST, SCHIFFSZUSTAENDE[stufe] ?? ""],
    };
  }
  // `LDA #0 / STA SHPDAM`: Mit dem Schiff geht auch sein Schadensstand.
  held.schaeden[SCHIFF_SCHADEN] = 0;
  held.gestalt = ZU_FUSS;
  held.schiffX = NIRGENDS;
  held.eigenesSchiff = false;
  return {
    stufe: SCHIFF_VERLOREN, gesunken: true,
    text: [SCHIFF_IST, SCHIFFSZUSTAENDE[SCHIFF_VERLOREN] ?? ""],
  };
}

/** `MAPMOVECA`: jeder Schritt gibt den Stoß wieder frei. */
export function stossFreigeben(held: Charakter): void {
  held.schaeden[SCHIFF_SCHADEN] = (held.schaeden[SCHIFF_SCHADEN] ?? 0) & 127;
}

/**
 * `SHIPCHK` — das Schiff auf der Karte.
 *
 * Das Original schreibt die Schiffskachel beim Laden jedes Kartenblocks
 * neu hinein: `LDA SHIPCHKDT,Y / STA (ZPA),Y`, wobei `SHIPCHKDT` für das
 * Schiff `MSHIPCHR` und für das Pferd `STEEDCHR` enthält. Es schreibt
 * dabei die nackte Kachelnummer **ohne Sperrbit** — darum darf man auf
 * sein Schiff treten, auch wenn ringsum Wasser gesperrt ist.
 *
 * Wir schreiben nicht in die Karte, sondern legen diese Hülle darum. Das
 * kommt auf dasselbe heraus und übersteht jeden Kartenwechsel von selbst.
 */
/**
 * `SHIPCHK` zeichnet Schiff **und** Pferd mit derselben Schleife ein:
 * `LDY #0` für `SHIPPOS`, `LDY #4` für `PLNEPOS`, und `SHIPCHKDT,Y`
 * hält die beiden Kacheln (43 und 55) nebeneinander. Weder das eine
 * noch das andere steht fest in den Kartendaten — die 55 kommt in der
 * ganzen Weltkarte kein einziges Mal vor.
 */
export class KarteMitSchiff implements Karte {
  constructor(
    private readonly darunter: Karte,
    private readonly held: Charakter,
    private readonly stadt: number | null,
  ) {}

  get breite(): number { return this.darunter.breite; }
  get hoehe(): number { return this.darunter.hoehe; }

  /** Geschrieben wird in die echte Karte, nicht auf das Schiff. */
  setzeByte(spalte: number, zeile: number, wert: number): void {
    this.darunter.setzeByte(spalte, zeile, wert);
  }

  private liegtHier(spalte: number, zeile: number): boolean {
    if (ohneSchiff(this.held)) return false;
    if (this.held.gestalt === AUF_SCHIFF) return false;  // es fährt ja
    if (this.held.schiffX !== spalte || this.held.schiffY !== zeile) return false;
    return this.stadt === null
      ? this.held.schiffMerker === 0
      : this.held.schiffMerker >= 128 && this.held.schiffOrt === this.stadt;
  }

  /** Ein fremdes Schiff, das wir irgendwo zurückgelassen haben. */
  private fremdHier(spalte: number, zeile: number): boolean {
    if (this.held.fremdschiffX < 0) return false;
    if (this.held.gestalt === AUF_SCHIFF) return false;
    if (this.held.fremdschiffX !== spalte) return false;
    if (this.held.fremdschiffY !== zeile) return false;
    return this.stadt === null
      ? this.held.fremdschiffOrt === NIRGENDS
      : this.held.fremdschiffOrt === this.stadt;
  }

  /** `PLNEPOS` — wo das Pferd gerade grast; −1 heißt: es fliegt. */
  private pferdHier(spalte: number, zeile: number): boolean {
    if (this.stadt !== null) return false;
    if (this.held.gestalt === AUF_PFERD) return false;
    if (this.held.pferdX < 0) return false;
    return this.held.pferdX === spalte && this.held.pferdY === zeile;
  }

  byteAn(spalte: number, zeile: number): number {
    if (this.liegtHier(spalte, zeile) || this.fremdHier(spalte, zeile)) {
      return this.stadt === null ? SCHIFFSKACHEL_WELT : SCHIFFSKACHEL_STADT;
    }
    // Wie beim Schiff die nackte Nummer, ohne Sperrbit.
    if (this.pferdHier(spalte, zeile)) return PFERDEKACHEL_WELT;
    return this.darunter.byteAn(spalte, zeile);
  }

  kachelAn(spalte: number, zeile: number): number {
    return this.byteAn(spalte, zeile) & KACHEL_MASKE;
  }

  begehbar(spalte: number, zeile: number): boolean {
    return (this.byteAn(spalte, zeile) & BIT_UNPASSIERBAR) === 0;
  }

  verdeckend(spalte: number, zeile: number): boolean {
    if (this.liegtHier(spalte, zeile) || this.fremdHier(spalte, zeile)
        || this.pferdHier(spalte, zeile)) {
      return false;
    }
    return this.darunter.verdeckend(spalte, zeile);
  }

  kachelname(spalte: number, zeile: number): string {
    if (this.liegtHier(spalte, zeile) || this.fremdHier(spalte, zeile)) {
      return "Schiff";
    }
    if (this.pferdHier(spalte, zeile)) return "Pferd";
    return this.darunter.kachelname(spalte, zeile);
  }
}
