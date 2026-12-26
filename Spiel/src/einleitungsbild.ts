/**
 * Die Einleitungsszene auf dem Schirm — `ESCRPRINT`, `SCRCOPY` und
 * `SPRMOVE` aus `EINLEITUNG.asm`.
 *
 * Die Szene hat ihren **eigenen Zeichensatz**, einfarbig je Zeichen
 * (Hires, nicht Multicolor): `ZSMCFLG` wird in `EINITB` auf
 * `%00010000` gesetzt, also steht der Mehrfarbenmodus für die
 * Bildschirmzeichen aus.
 *
 * Gezeichnet wird in Zeichen, nicht in Punkten. Das Fenster ist vierzig
 * Zeichen breit, das Panorama zweihundertvierzig.
 */
import {
  AUF_SCHIFF, FENSTER_BREITE, HELD_VERSATZ, posxVon,
  type Einleitungsdaten, type Einleitungsstand,
} from "./einleitung";
import { BILD_BREITE, BILD_HOEHE } from "./typen";

/** Ein Sprite ist 24 × 21 Punkte. */
const SPRITE_BREITE = 24;
const SPRITE_HOEHE = 21;

/** `EINITB`: `LDA #$85` — so hoch steht die Figur zu Fuß. */
const FIGUR_Y = 133;
/** `SHIPONB`: auf dem Schiff sitzt sie sechs Punkte tiefer. */
const SCHIFF_Y = 139;
/** Sprite-Y 50 ist die oberste sichtbare Rasterzeile. */
const RASTER_Y = 50;

/** Ein Zeichen ist acht Punkte im Quadrat. */
const ZEICHEN = 8;

/** `$D021` — die Hintergrundfarbe dieser Szene ist schwarz. */
const HINTERGRUND = 0;

/**
 * Das leere Zeichen. Nicht die Null: die ist in diesem Zeichensatz
 * rundum gesetzt und trägt den Nachthimmel.
 */
const LEER = 32;

/** Die sechzehn Farben des C64. */
export type Palette = readonly (readonly number[])[];

export class Einleitungsbild {
  /** Der Zeichensatz, je Zeichen und Farbe einmal vorgezeichnet. */
  private readonly fertig = new Map<string, HTMLCanvasElement>();

  constructor(
    private readonly ctx: CanvasRenderingContext2D,
    private readonly daten: Einleitungsdaten,
    private readonly palette: Palette,
    /** Die Spielfigur, einfarbige Maske — `FMS`. */
    private readonly figur: HTMLImageElement,
    /** Und ihre eigenen Farben: Haut, Haar, Gewand. */
    private readonly figurEigen: HTMLImageElement,
    /** Schiff und Pferd, je acht Lagen — `FSS` und `FHS`. */
    private readonly fahrzeuge: HTMLImageElement,
  ) {}

  /**
   * Ein Zeichen, aus dem Vorrat oder neu gezeichnet.
   *
   * Die Szene ist **mehrfarbig** — `EINITB` setzt `ZSMCFLG` auf
   * `%00010000`. Im Mehrfarbenmodus stehen je zwei Bit für einen Punkt
   * doppelter Breite, und die vier Werte bedeuten:
   *
   * | Bits | Farbe |
   * |---|---|
   * | 00 | `$D021`, die Hintergrundfarbe |
   * | 01 | `$D022`, das erste gemeinsame Register |
   * | 10 | `$D023`, das zweite |
   * | 11 | die Farbe aus dem Farbspeicher |
   *
   * Der Kniff dabei: Ein Zeichen ist nur dann mehrfarbig, wenn seine
   * Farbe das vierte Bit gesetzt hat, also bei 8 und darüber. Darunter
   * zeichnet der Rechner es ganz gewöhnlich einfarbig. In dieser Szene
   * stehen beide nebeneinander — die Häuser mehrfarbig, die Skyline und
   * die Fensterlichter einfarbig.
   */
  private zeichen(nr: number, farbe: number, mc1: number, mc2: number):
      HTMLCanvasElement {
    const schluessel = `${nr}/${farbe}/${mc1}/${mc2}`;
    const da = this.fertig.get(schluessel);
    if (da) return da;
    const k = document.createElement("canvas");
    k.width = ZEICHEN;
    k.height = ZEICHEN;
    const g = k.getContext("2d")!;
    const male = (n: number, x: number, y: number, breit: number): void => {
      if (n === HINTERGRUND) return;              // bleibt durchsichtig
      const [r = 0, gr = 0, b = 0] = this.palette[n & 15] ?? [];
      g.fillStyle = `rgb(${r},${gr},${b})`;
      g.fillRect(x, y, breit, 1);
    };
    const mehrfarbig = (farbe & 8) !== 0;
    for (let y = 0; y < ZEICHEN; y++) {
      const muster = this.daten.zeichensatz[nr * ZEICHEN + y] ?? 0;
      if (mehrfarbig) {
        for (let p = 0; p < 4; p++) {
          const bits = (muster >> (6 - p * 2)) & 3;
          male([HINTERGRUND, mc1, mc2, farbe & 7][bits]!, p * 2, y, 2);
        }
      } else {
        for (let x = 0; x < ZEICHEN; x++) {
          if (muster & (0x80 >> x)) male(farbe, x, y, 1);
        }
      }
    }
    this.fertig.set(schluessel, k);
    return k;
  }

  /**
   * Die ganze Szene. `SCRCOPY` holt je Aufruf zwei Zeilen und wird
   * achtmal gerufen; hier genügt eine Schleife über alle vierzehn.
   */
  zeichne(stand: Einleitungsstand): void {
    const c = this.ctx;
    // `MCSET` wechselt bei Spalte 160, mitten auf dem Meer, die beiden
    // Multicolor-Register des Bildschirms:
    //
    // ```asm
    // MCSET      LDA PLRDIR
    // MCSETIN    CMP #3
    //            BNE MCSETA
    //            LDA #12
    //            LDY #11
    //            BNE MCSETB
    // MCSETA     LDA #11
    //            LDY #9
    // MCSETB     STA V+34      ; $D022
    //            STY V+35      ; $D023
    // ```
    //
    // Die Fahrt wechselt damit die Farbstimmung. Nachbilden läßt sich
    // das hier nicht: Unser Zeichensatz wird einfarbig gezeichnet, wie
    // `ZSMCFLG` es für diese Szene vorgibt, und hat für die beiden
    // Register gar keine Entsprechung. Den Hintergrund ganz einzufärben
    // wäre etwas anderes und deutlich zu grob.
    c.fillStyle = "#000";
    c.fillRect(0, 0, BILD_BREITE, BILD_HOEHE);
    // `MCSET` setzt die beiden gemeinsamen Register nach der
    // Blickrichtung: hinüber 12 und 11, zurück 11 und 9.
    //
    // ```asm
    // MCSETIN    CMP #3
    //            BNE MCSETA
    //            LDA #12
    //            LDY #11
    //            BNE MCSETB
    // MCSETA     LDA #11
    //            LDY #9
    // MCSETB     STA V+34      ; $D022
    //            STY V+35      ; $D023
    // ```
    const [mc1, mc2] = stand.blick === 3 ? [12, 11] : [11, 9];
    const { spalten, zeilen, karte, farben } = this.daten;
    for (let z = 0; z < zeilen; z++) {
      for (let x = 0; x < FENSTER_BREITE; x++) {
        const sp = stand.mapspalte + x;
        if (sp < 0 || sp >= spalten) continue;
        const i = z * spalten + sp;
        const nr = karte[i] ?? LEER;
        // **Zeichen 0 ist nicht leer, sondern voll** — acht gesetzte
        // Bits, der Nachthimmel. Leer ist die 32, das Leerzeichen.
        if (nr === LEER) continue;
        c.drawImage(this.zeichen(nr, farben[i] ?? 1, mc1, mc2),
          x * ZEICHEN, z * ZEICHEN);
      }
    }
    this.zeichneHeld(stand);
  }

  /**
   * Held und Schiff. Im Original sind das Sprites, die `SPRMOVE`
   * punktweise schiebt; hier genügt die Rechnung aus `POSCHK`:
   * die Figur steht achtzehn Zeichen vom linken Rand, plus `PLRPOSX`.
   */
  private zeichneHeld(stand: Einleitungsstand): void {
    const x = (HELD_VERSATZ + posxVon(stand)) * ZEICHEN - 4;
    // Die Höhe steht im Quelltext, man muß sie nicht schätzen:
    //
    // ```asm
    // EINITB     LDA #$85       ; 133: zu Fuss
    //            STA V1+4
    // SHIPONB    LDA #139       ; auf dem Schiff etwas tiefer
    //            STA V1+4
    // MANONA     LDA #133       ; und wieder herauf
    //            STA V1+4
    // ```
    //
    // Sprite-Koordinaten zählen vom Rand des Rasters, nicht vom Bild:
    // Y gleich 50 ist die oberste sichtbare Zeile.
    const y = (stand.gestalt === AUF_SCHIFF ? SCHIFF_Y : FIGUR_Y) - RASTER_Y;
    // Blick 2 ist links, 3 ist rechts.
    const richtung = stand.blick === 2 ? 2 : 3;
    // `PLRONSCR` setzt auf dem Schiff bloß den Spritezeiger um; das
    // Schiff hat sein eigenes Blatt (`FSS`) mit acht Lagen.
    const amSchiff = stand.gestalt === AUF_SCHIFF;
    const blatt = amSchiff ? this.fahrzeuge : this.figur;
    const lage = richtung * 2 + (this.schrittbild & 1);
    this.ctx.drawImage(blatt, lage * SPRITE_BREITE, 0,
      SPRITE_BREITE, SPRITE_HOEHE, x, y, SPRITE_BREITE, SPRITE_HOEHE);
    // Die Figur trägt ihre eigenen Farben; das Schiff nicht.
    if (!amSchiff) {
      this.ctx.drawImage(this.figurEigen, lage * SPRITE_BREITE, 0,
        SPRITE_BREITE, SPRITE_HOEHE, x, y, SPRITE_BREITE, SPRITE_HOEHE);
    }
  }

  /** Welches der beiden Laufbilder gerade dran ist. */
  private schrittbild = 0;

  /** Einen Schritt weiter — `PLSPRANI` wechselt das Bild. */
  weiterlaufen(): void {
    this.schrittbild ^= 1;
  }
}
