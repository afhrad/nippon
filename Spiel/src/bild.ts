import {
  BILD_BREITE, BILD_HOEHE, FENSTER_HOEHE, FENSTER_SPALTEN, FENSTER_ZEILEN,
  FIGUR_SPALTE, FIGUR_ZEILE, KACHEL, type Charakter, type Richtung,
} from "./typen";
import type { Welt } from "./welt";

const SYMBOL_BREITE = 24;
const SYMBOL_HOEHE = 21;

/** Blickrichtung → Sprite in `man spr`. */
const FIGUR_SPRITE: Record<Richtung, number> = {
  unten: 0, oben: 1, links: 2, rechts: 3,
};

export async function bildLaden(pfad: string): Promise<HTMLImageElement> {
  const bild = new Image();
  bild.src = pfad;
  await bild.decode();
  return bild;
}

export class Anzeige {
  private readonly ctx: CanvasRenderingContext2D;
  private zoom = 1;

  constructor(
    private readonly leinwand: HTMLCanvasElement,
    private readonly kacheln: HTMLImageElement,
    private readonly figur: HTMLImageElement,
    private readonly symbole: HTMLImageElement,
  ) {
    const ctx = leinwand.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("Canvas 2D nicht verfügbar");
    this.ctx = ctx;
    leinwand.width = BILD_BREITE;
    leinwand.height = BILD_HOEHE;
    this.anpassen();
    addEventListener("resize", () => this.anpassen());
  }

  /** Ganzzahlige Vergrößerung, keine Glättung (E-008). */
  private anpassen(): void {
    const faktor = Math.max(1, Math.min(
      Math.floor(innerWidth / BILD_BREITE),
      Math.floor((innerHeight - 40) / BILD_HOEHE),
    ));
    this.zoom = faktor;
    this.leinwand.style.width = `${BILD_BREITE * faktor}px`;
    this.leinwand.style.height = `${BILD_HOEHE * faktor}px`;
    this.ctx.imageSmoothingEnabled = false;
  }

  zeichne(welt: Welt, held: Charakter, gewaehlt: number, meldung: string): void {
    const c = this.ctx;
    c.imageSmoothingEnabled = false;
    c.fillStyle = "#000";
    c.fillRect(0, 0, BILD_BREITE, BILD_HOEHE);

    this.zeichneKarte(welt, held);
    this.zeichneFigur(held);
    this.zeichneStatus(held, meldung);
    this.zeichneSymbolleiste(gewaehlt);
  }

  private zeichneKarte(welt: Welt, held: Charakter): void {
    const linkeSpalte = held.spalte - FIGUR_SPALTE;
    const obereZeile = held.zeile - FIGUR_ZEILE;
    for (let y = 0; y < FENSTER_ZEILEN; y++) {
      for (let x = 0; x < FENSTER_SPALTEN; x++) {
        const nr = welt.kachelAn(linkeSpalte + x, obereZeile + y);
        this.ctx.drawImage(
          this.kacheln, nr * KACHEL, 0, KACHEL, KACHEL,
          x * KACHEL, y * KACHEL, KACHEL, KACHEL,
        );
      }
    }
  }

  private zeichneFigur(held: Charakter): void {
    const nr = FIGUR_SPRITE[held.blick];
    // Das Sprite ist 24 × 21 und wird mittig auf das 16 × 16-Feld gesetzt.
    this.ctx.drawImage(
      this.figur, nr * SYMBOL_BREITE, 0, SYMBOL_BREITE, SYMBOL_HOEHE,
      FIGUR_SPALTE * KACHEL - 4, FIGUR_ZEILE * KACHEL - 3, SYMBOL_BREITE, SYMBOL_HOEHE,
    );
  }

  private zeichneStatus(held: Charakter, meldung: string): void {
    const c = this.ctx;
    c.fillStyle = "#101828";
    c.fillRect(0, FENSTER_HOEHE, BILD_BREITE, BILD_HOEHE - FENSTER_HOEHE);

    c.font = "8px monospace";
    c.textBaseline = "top";
    c.fillStyle = "#c8c8d8";
    const werte = `STR ${pad(held.str)}  BEW ${pad(held.bew)}  `
      + `GES ${pad(held.ges)}  TRE ${pad(held.tre)}`;
    c.fillText(werte, 4, FENSTER_HOEHE + 4);

    c.fillStyle = "#9090a8";
    const uhr = `${pad(held.stunde)}:${pad(held.minute)} UHR   `
      + `${held.tag}.${held.monat}. JAHR ${held.jahr}   GOLD ${held.gold}`;
    c.fillText(uhr, 4, FENSTER_HOEHE + 14);

    c.fillStyle = "#1a2438";
    c.fillRect(4, FENSTER_HOEHE + 26, BILD_BREITE - 8, 20);
    c.fillStyle = "#e0e0f0";
    c.fillText(meldung.slice(0, 48), 8, FENSTER_HOEHE + 30);
  }

  /** Alle 20 Symbole gleichzeitig (E-009). */
  private zeichneSymbolleiste(gewaehlt: number): void {
    const c = this.ctx;
    const oben = BILD_HOEHE - SYMBOL_HOEHE - 1;
    const breite = Math.floor(BILD_BREITE / 20);
    for (let i = 0; i < 20; i++) {
      const x = i * breite;
      if (i === gewaehlt) {
        c.fillStyle = "#3a4a6a";
        c.fillRect(x, oben - 1, breite, SYMBOL_HOEHE + 2);
      }
      c.globalAlpha = i === gewaehlt ? 1 : 0.65;
      c.drawImage(
        this.symbole, i * SYMBOL_BREITE, 0, SYMBOL_BREITE, SYMBOL_HOEHE,
        x + Math.floor((breite - SYMBOL_BREITE) / 2), oben, SYMBOL_BREITE, SYMBOL_HOEHE,
      );
      c.globalAlpha = 1;
    }
  }

  /** Bildpunkt im Fenster → Nummer des Symbols, oder -1. */
  symbolAnPunkt(klientX: number, klientY: number): number {
    const r = this.leinwand.getBoundingClientRect();
    const x = (klientX - r.left) / this.zoom;
    const y = (klientY - r.top) / this.zoom;
    if (y < BILD_HOEHE - SYMBOL_HOEHE - 2) return -1;
    const nr = Math.floor(x / (BILD_BREITE / 20));
    return nr >= 0 && nr < 20 ? nr : -1;
  }
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}
