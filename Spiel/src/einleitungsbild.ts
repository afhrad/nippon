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
  AUF_SCHIFF, FENSTER_BREITE, HELD_VERSATZ,
  type Einleitungsdaten, type Einleitungsstand,
} from "./einleitung";
import { BILD_BREITE, BILD_HOEHE } from "./typen";

/** Ein Sprite ist 24 × 21 Punkte. */
const SPRITE_BREITE = 24;
const SPRITE_HOEHE = 21;

/** Ein Zeichen ist acht Punkte im Quadrat. */
const ZEICHEN = 8;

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

  /** Ein Zeichen in einer Farbe, aus dem Vorrat oder neu gezeichnet. */
  private zeichen(nr: number, farbe: number): HTMLCanvasElement {
    const schluessel = `${nr}/${farbe}`;
    const da = this.fertig.get(schluessel);
    if (da) return da;
    const k = document.createElement("canvas");
    k.width = ZEICHEN;
    k.height = ZEICHEN;
    const g = k.getContext("2d")!;
    const [r = 255, gr = 255, b = 255] = this.palette[farbe & 15] ?? [];
    g.fillStyle = `rgb(${r},${gr},${b})`;
    for (let y = 0; y < ZEICHEN; y++) {
      const muster = this.daten.zeichensatz[nr * ZEICHEN + y] ?? 0;
      for (let x = 0; x < ZEICHEN; x++) {
        if (muster & (0x80 >> x)) g.fillRect(x, y, 1, 1);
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
    const { spalten, zeilen, karte, farben } = this.daten;
    for (let z = 0; z < zeilen; z++) {
      for (let x = 0; x < FENSTER_BREITE; x++) {
        const sp = stand.mapspalte + x;
        if (sp < 0 || sp >= spalten) continue;
        const i = z * spalten + sp;
        const nr = karte[i] ?? 0;
        if (nr === 0) continue;                   // leer bleibt schwarz
        c.drawImage(this.zeichen(nr, farben[i] ?? 1), x * ZEICHEN, z * ZEICHEN);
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
    // `PLRPOSX` zählt rückwärts über 128 hinaus, wenn die Figur nach
    // links läuft — 246 ist also −10, nicht 246.
    const posx = stand.posx > 128 ? stand.posx - 256 : stand.posx;
    const x = (HELD_VERSATZ + posx) * ZEICHEN - 4;
    // Sie steht **auf** der Straße, nicht darin: Die unterste Zeile des
    // Panoramas ist das Pflaster, ihre Füße stehen auf dessen Oberkante.
    const y = (this.daten.zeilen - 2) * ZEICHEN - SPRITE_HOEHE;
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
