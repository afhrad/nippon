import {
  BILD_BREITE, BILD_HOEHE, FENSTER_HOEHE, FENSTER_SPALTEN, FENSTER_ZEILEN,
  FIGUR_SPALTE, FIGUR_ZEILE, KACHEL, LEISTE_OBEN, STATUS_HOEHE, STATUS_OBEN,
  type Charakter,
} from "./typen";
import { schattenwurf } from "./schatten";
import { lage, lageNr, SCHWIMM_LAGE } from "./animation";
import {
  ANSICHT_BREITE, TEXTFELD_BREITE, TEXTFELD_X, zeichneBalken,
  zeichneBeschriftung, zeichnePapierrolle,
} from "./statusfeld";
import type { Karte } from "./karte";
import type { Person, Staedte } from "./stadt";
import type { Gegner, Kampfdaten } from "./kampf";

const SPRITE_BREITE = 24;
const SPRITE_HOEHE = 21;



export interface Szene {
  karte: Karte;
  /** Der Kachelstreifen — ein Bild oder die belebte Flaeche aus zeichensatz.ts. */
  kacheln: CanvasImageSource;
  held: Charakter;
  personen: readonly Person[];
  gegner: readonly Gegner[];
  /** Farbe der Spielfigur, abhängig von der Rüstung (ARMCOLDTB). */
  figurfarbe: string;
  /** Schatten abgeschaltet, etwa zu Pferd oder zu Schiff (SHADEFL). */
  ohneSchatten?: boolean;
  /** Magiebalken erst nach dem Sensei-Kauf (MSENSEI). */
  magieGelernt?: boolean;
  /** Die Figur steht im Wasser und schwimmt. */
  schwimmt?: boolean;
  gewaehlt: number;
  meldung: string;
  /** Mehrzeilige Einblendung über dem Bild, etwa ein Gespräch. */
  einblendung?: { titel: string; zeilen: string[] };
}

export async function bildLaden(pfad: string): Promise<HTMLImageElement> {
  const bild = new Image();
  bild.src = pfad;
  await bild.decode();
  return bild;
}

export class Anzeige {
  private readonly ctx: CanvasRenderingContext2D;
  private zoom = 1;
  /** Zwischenbilder der eingefärbten Gestalten. */
  private readonly eingefaerbt = new Map<string, HTMLCanvasElement>();

  constructor(
    private readonly leinwand: HTMLCanvasElement,
    private readonly figur: HTMLImageElement,
    private readonly figurEigen: HTMLImageElement,
    private readonly symbole: HTMLImageElement,
    private readonly gestalten: HTMLImageElement,
    private readonly gestaltenEigen: HTMLImageElement,
    private readonly ausruestung: HTMLImageElement,
    private readonly staedte: Staedte,
    private readonly kampf: Kampfdaten,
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
    this.zoom = Math.max(1, Math.min(
      Math.floor(innerWidth / BILD_BREITE),
      Math.floor((innerHeight - 40) / BILD_HOEHE),
    ));
    this.leinwand.style.width = `${BILD_BREITE * this.zoom}px`;
    this.leinwand.style.height = `${BILD_HOEHE * this.zoom}px`;
    this.ctx.imageSmoothingEnabled = false;
  }

  zeichne(s: Szene): void {
    const c = this.ctx;
    c.imageSmoothingEnabled = false;
    c.fillStyle = "#000";
    c.fillRect(0, 0, BILD_BREITE, BILD_HOEHE);

    const verdeckt = schattenwurf(
      s.karte, s.held.spalte, s.held.zeile, s.ohneSchatten,
    );
    // Das Kartenfenster ist 6½ Kacheln hoch: die unterste Reihe und alles,
    // was darauf steht, wird an der Unterkante beschnitten.
    c.save();
    c.beginPath();
    c.rect(0, 0, BILD_BREITE, FENSTER_HOEHE);
    c.clip();
    this.zeichneKarte(s, verdeckt);
    this.zeichnePersonen(s, verdeckt);
    this.zeichneGegner(s, verdeckt);
    this.zeichneFigur(s.held, s.figurfarbe, s.schwimmt ?? false);
    c.restore();

    this.zeichneStatus(s);
    this.zeichneSymbolleiste(s.gewaehlt);
    if (s.einblendung) this.zeichneEinblendung(s.einblendung);
  }

  private zeichneKarte(s: Szene, verdeckt: readonly boolean[]): void {
    const links = s.held.spalte - FIGUR_SPALTE;
    const oben = s.held.zeile - FIGUR_ZEILE;
    for (let y = 0; y < FENSTER_ZEILEN; y++) {
      for (let x = 0; x < FENSTER_SPALTEN; x++) {
        if (verdeckt[y * FENSTER_SPALTEN + x]) continue;   // im Schatten
        const nr = s.karte.kachelAn(links + x, oben + y);
        this.ctx.drawImage(
          s.kacheln, nr * KACHEL, 0, KACHEL, KACHEL,
          x * KACHEL, y * KACHEL, KACHEL, KACHEL,
        );
      }
    }
  }

  private zeichnePersonen(s: Szene, verdeckt: readonly boolean[]): void {
    const links = s.held.spalte - FIGUR_SPALTE;
    const oben = s.held.zeile - FIGUR_ZEILE;
    for (const p of s.personen) {
      const x = p.spalte - links;
      const y = p.zeile - oben;
      if (x < 0 || y < 0 || x >= FENSTER_SPALTEN || y >= FENSTER_ZEILEN) continue;
      if (verdeckt[y * FENSTER_SPALTEN + x]) continue;
      const bild = this.gestaltMitFarbe(
        lageNr(p.gestalt, p.richtung ?? 1, p.bild ?? 0),
        this.staedte.farbeFuer(p.art),
      );
      this.ctx.drawImage(bild, x * KACHEL - 4, y * KACHEL - 3);
      if (p.verschlossen) {
        this.ctx.fillStyle = "rgba(0,0,0,.45)";
        this.ctx.fillRect(x * KACHEL - 4, y * KACHEL - 3, SPRITE_BREITE, SPRITE_HOEHE);
      }
    }
  }

  private zeichneGegner(s: Szene, verdeckt: readonly boolean[]): void {
    const links = s.held.spalte - FIGUR_SPALTE;
    const oben = s.held.zeile - FIGUR_ZEILE;
    for (const g of s.gegner) {
      const x = g.spalte - links;
      const y = g.zeile - oben;
      if (x < 0 || y < 0 || x >= FENSTER_SPALTEN || y >= FENSTER_ZEILEN) continue;
      if (verdeckt[y * FENSTER_SPALTEN + x]) continue;
      const art = this.kampf.gegner[g.art];
      if (!art) continue;
      const f = art.farbe;
      const bild = this.gestaltMitFarbe(
        lageNr(art.gestalt, g.richtung, g.bild),
        `rgb(${f[0]},${f[1]},${f[2]})`,
      );
      this.ctx.drawImage(bild, x * KACHEL - 4, y * KACHEL - 3);
      if (g.feindlich) {
        this.ctx.fillStyle = "#e05050";
        this.ctx.fillRect(x * KACHEL + 6, y * KACHEL - 6, 4, 3);
      }
    }
  }

  /**
   * Multicolor-Sprite zusammensetzen.
   *
   * Die festen Anteile ($D025 und $D026) sind schon eingefärbt; die Maske der
   * eigenen Farbe wird mit dem Wert aus `ECOL` beziehungsweise `ARMCOLDTB`
   * getönt. Siehe Dokumentation/Datenformate.md.
   */
  private spriteMitFarbe(
    blatt: HTMLImageElement, maske: HTMLImageElement, lage: number, farbe: string,
  ): HTMLCanvasElement {
    const schluessel = `${blatt.src}|${lage}|${farbe}`;
    const fertig = this.eingefaerbt.get(schluessel);
    if (fertig) return fertig;

    const flaeche = document.createElement("canvas");
    flaeche.width = SPRITE_BREITE;
    flaeche.height = SPRITE_HOEHE;
    const c = flaeche.getContext("2d");
    if (c) {
      c.imageSmoothingEnabled = false;
      c.drawImage(maske, lage * SPRITE_BREITE, 0, SPRITE_BREITE, SPRITE_HOEHE,
        0, 0, SPRITE_BREITE, SPRITE_HOEHE);
      c.globalCompositeOperation = "source-in";
      c.fillStyle = farbe;
      c.fillRect(0, 0, SPRITE_BREITE, SPRITE_HOEHE);
      c.globalCompositeOperation = "source-over";
      c.drawImage(blatt, lage * SPRITE_BREITE, 0, SPRITE_BREITE, SPRITE_HOEHE,
        0, 0, SPRITE_BREITE, SPRITE_HOEHE);
    }
    this.eingefaerbt.set(schluessel, flaeche);
    return flaeche;
  }

  private gestaltMitFarbe(lage: number, farbe: string): HTMLCanvasElement {
    return this.spriteMitFarbe(this.gestalten, this.gestaltenEigen, lage, farbe);
  }

  private zeichneFigur(held: Charakter, farbe: string, schwimmt: boolean): void {
    // Im Wasser zeigt das Original ein eigenes Sprite (SWIMSHP).
    const nr = schwimmt ? SCHWIMM_LAGE % 8 : lage(0, held.blick, held.bild);
    const bild = this.spriteMitFarbe(this.figur, this.figurEigen, nr, farbe);
    this.ctx.drawImage(bild, FIGUR_SPALTE * KACHEL - 4, FIGUR_ZEILE * KACHEL - 3);
  }

  /**
   * Statusbereich nach dem Vorbild des Originals: links die senkrechten
   * Balken der Charakterwerte, rechts das Textfeld als Papierrolle.
   */
  private zeichneStatus(s: Szene): void {
    const c = this.ctx;
    c.fillStyle = "#0c1018";
    c.fillRect(0, STATUS_OBEN, BILD_BREITE, STATUS_HOEHE);

    const anzahl = (s.magieGelernt ?? false) ? 5 : 4;
    zeichneBalken(c, s.held, s.magieGelernt ?? false, 4, STATUS_OBEN + 22);
    zeichneBeschriftung(c, anzahl, 4, STATUS_OBEN + 24);

    // Ausrüstungsansicht rechts: (Rüstung & 3), ohne Rüstung die fünfte Gruppe
    const gruppe = s.held.ruestung >= 8 ? 4 : (s.held.ruestung & 3);
    c.drawImage(this.ausruestung, gruppe * 24, 0, 24, this.ausruestung.height,
      BILD_BREITE - ANSICHT_BREITE, LEISTE_OBEN - this.ausruestung.height,
      24, this.ausruestung.height);

    const zeilen = s.meldung ? umbrechen(s.meldung, 52) : [];
    zeichnePapierrolle(c, zeilen, TEXTFELD_X, STATUS_OBEN + 2,
      TEXTFELD_BREITE, STATUS_HOEHE - 14);

    // Zeile mit Zeit, Gold und getragener Waffe
    c.font = "7px monospace";
    c.textBaseline = "top";
    c.fillStyle = "#8a93ad";
    const waffe = (this.kampf.waffen[s.held.waffe]?.name ?? "?").toUpperCase();
    const ruestung = (this.kampf.ruestungen[s.held.ruestung]?.name ?? "?").toUpperCase();
    c.fillText(
      `${z(s.held.stunde)}:${z(s.held.minute)}  ${s.held.tag}.${s.held.monat}.`
      + ` ${s.held.jahr}   ${s.held.gold} GOLD   ${waffe} / ${ruestung}`,
      TEXTFELD_X, STATUS_OBEN + STATUS_HOEHE - 9);

    // Waffenkenntnis in Prozent, wie im Original unten rechts
    const kenntnis = s.held.waffe >= 16 ? 3 : (s.held.kenntnisse[s.held.waffe] ?? 0);
    c.fillStyle = "#c8d0e4";
    c.fillText(`W:${(kenntnis + 1) * 25}%`, BILD_BREITE - ANSICHT_BREITE - 32,
      STATUS_OBEN + STATUS_HOEHE - 9);
  }

  /** Alle 20 Symbole gleichzeitig (E-009). */
  private zeichneSymbolleiste(gewaehlt: number): void {
    const c = this.ctx;
    const oben = LEISTE_OBEN + 1;
    const breite = BILD_BREITE / 20;
    for (let i = 0; i < 20; i++) {
      const x = Math.floor(i * breite);
      if (i === gewaehlt) {
        c.fillStyle = "#3a4a6a";
        c.fillRect(x, oben - 1, Math.ceil(breite), SPRITE_HOEHE + 2);
      }
      c.globalAlpha = i === gewaehlt ? 1 : 0.6;
      c.drawImage(this.symbole, i * SPRITE_BREITE, 0, SPRITE_BREITE, SPRITE_HOEHE,
        x + Math.floor((breite - SPRITE_BREITE) / 2), oben, SPRITE_BREITE, SPRITE_HOEHE);
      c.globalAlpha = 1;
    }
  }

  private zeichneEinblendung(e: { titel: string; zeilen: string[] }): void {
    const c = this.ctx;
    const hoehe = Math.min(FENSTER_HOEHE - 8, 16 + e.zeilen.length * 10);
    const oben = Math.floor((FENSTER_HOEHE - hoehe) / 2);
    c.fillStyle = "rgba(8,10,20,.92)";
    c.fillRect(8, oben, BILD_BREITE - 16, hoehe);
    c.strokeStyle = "#5a6a9a";
    c.lineWidth = 1;
    c.strokeRect(8.5, oben + 0.5, BILD_BREITE - 17, hoehe - 1);

    c.font = "8px monospace";
    c.textBaseline = "top";
    c.fillStyle = "#ffd98a";
    c.fillText(e.titel.slice(0, 44), 14, oben + 4);
    c.fillStyle = "#e4e4f4";
    e.zeilen.forEach((zeile, i) => {
      if (oben + 15 + i * 10 < oben + hoehe - 6) {
        c.fillText(zeile.slice(0, 44), 14, oben + 15 + i * 10);
      }
    });
  }

  /** Bildpunkt im Fenster → Nummer des Symbols, oder -1. */
  symbolAnPunkt(klientX: number, klientY: number): number {
    const r = this.leinwand.getBoundingClientRect();
    const x = (klientX - r.left) / this.zoom;
    const y = (klientY - r.top) / this.zoom;
    if (y < LEISTE_OBEN) return -1;
    const nr = Math.floor(x / (BILD_BREITE / 20));
    return nr >= 0 && nr < 20 ? nr : -1;
  }
}

function z(n: number): string {
  return String(n).padStart(2, "0");
}

/** Bricht einen Text auf eine Breite von `spalten` Zeichen um. */
export function umbrechen(text: string, spalten = 44): string[] {
  const zeilen: string[] = [];
  let aktuell = "";
  for (const wort of text.split(/\s+/)) {
    if (!wort) continue;
    if ((aktuell + " " + wort).trim().length > spalten) {
      if (aktuell) zeilen.push(aktuell);
      aktuell = wort;
    } else {
      aktuell = (aktuell + " " + wort).trim();
    }
  }
  if (aktuell) zeilen.push(aktuell);
  return zeilen;
}
