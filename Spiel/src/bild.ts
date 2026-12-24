import {
  BILD_BREITE, BILD_HOEHE, FENSTER_HOEHE, FENSTER_SPALTEN, FENSTER_ZEILEN,
  BALKEN_UNTEN, FIGUR_SPALTE, FIGUR_X, FIGUR_ZEILE, KACHEL, LEISTE_HOEHE,
  LEISTE_OBEN, STATUS_HOEHE, STATUS_OBEN, type Charakter,
} from "./typen";
import { schattenwurf } from "./schatten";
import { lage, lageNr, SCHWIMM_LAGE } from "./animation";
import { zeichneBalken } from "./statusfeld";
import { kleineZiffern, Statuszeichner, ZEICHEN } from "./statuszeichen";
import { dreierfenster, verfuegbare, type Symbollage } from "./symbole";
import type { Karte } from "./karte";
import type { Person, Staedte } from "./stadt";
import type { Gegner, Kampfdaten } from "./kampf";

const SPRITE_BREITE = 24;
const SPRITE_HOEHE = 21;
/** Abstand zweier Drehphasen der Schriftrolle — das `LTIMER 1` des Originals. */
const ROLLE_MS = 70;
/**
 * Um so viele Punkte sitzen die Rüstungssprites höher als die Vorlagenzeile 15.
 *
 * Am Originalfoto ausgemessen: Die oberste Spritezeile (das Haar) gehört auf
 * Punkt **118**, die Augenzeile auf **123**, die Schultern auf **129** — bei
 * uns lagen sie auf 120, 125 und 131. Das **Gesicht** dagegen stimmt: Die
 * Zeichen 91/92 füllen 122–127, genau wie im Foto. Weil die Haare zwei
 * Punkte zu tief lagen, überdeckten sie das Gesicht und ließen den ganzen
 * Kopf zu tief wirken.
 */
const FIGUR_HOCH = 2;

/** Breite eines Symbols in der Leiste — 24 × 21 auf 16 × 14 verkleinert. */
const LEISTE_SYMBOL = 16;

/**
 * Die drei Kästen unten in der Schriftrolle, aus der Bildschirmvorlage:
 * Innenraum in Spalte und Breite (in Zeichen). Das mittlere ist drei Zeichen
 * weit und nimmt ein ganzes Sprite auf, die äußeren nur zwei.
 */
const ICONFENSTER: [number, number][] = [[15, 2], [19, 3], [24, 2]];
/**
 * Lage der Symbolsprites darin, am Original ausgemessen
 * (`Referenzen/Bilder/Nippon_akuji.png`): Der Innenraum zwischen den
 * Rahmenlinien reicht von Punkt 171 bis 189, die **Oberkante des Sprites**
 * liegt bei 173. Das Sprite ragt unten über den Kasten hinaus, dort ist es
 * aber leer — die Symbolgrafik selbst endet spätestens bei Zeile 18.
 */
const ICON_INNEN_OBEN = 171;
const ICON_INNEN_HOEHE = 19;
const ICON_OBEN = 173;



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
  /** Was gerade verfügbar ist — entscheidet über die Symbole (ICONCHK). */
  lage: Symbollage;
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
  /** Zustand der Rollendrehung — siehe `dreheRolle`. */
  private letzteMeldung = "";
  private drehungen = 0;
  private letzteDrehung = 0;
  /** Die Symbole, die zuletzt in der Leiste standen (für Mausklicks). */
  private sichtbar: number[] = [];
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
    private readonly status: Statuszeichner,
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

    // Erst die Leiste, dann der Statusbereich: Die Statusfigur ragt mit dem
    // Haar zwei Punkte in den Streifen darüber hinein (im Original in die
    // leeren Vorlagenzeilen 13/14), und Sprites liegen dort über allem.
    this.zeichneSymbolleiste(s.gewaehlt, s.lage);
    this.zeichneStatus(s);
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
   * Der Statusbereich — **Zeichengrafik aus der Vorlage des Originals**
   * (`VRAM3`, $A400), nicht mehr gemalt. Daraus kommen Schriftrolle,
   * Iconkasten sowie Kopf, Hände und Füße der Statusfigur; die Sprites aus
   * `armors` tragen nur die Rüstung darüber.
   */
  private zeichneStatus(s: Szene): void {
    const c = this.ctx;
    this.dreheRolle(s.meldung);
    c.fillStyle = "#000";
    c.fillRect(0, STATUS_OBEN, BILD_BREITE, STATUS_HOEHE);
    this.status.zeichneVorlage(c, STATUS_OBEN);

    // Vier Zeilen Meldung, die fünfte trägt Zeit, Datum und Gold. Unten in
    // der Rolle sitzt im Original der Iconkasten — dort ist kein Platz dafür.
    const d = this.status.daten;
    const zeilen = s.meldung ? umbrechen(s.meldung, d.textSpalten) : [];
    while (zeilen.length < d.textZeilen - 1) zeilen.push("");
    zeilen.length = d.textZeilen - 1;
    zeilen.push(`${z(s.held.stunde)}:${z(s.held.minute)} ${s.held.tag}.`
      + `${s.held.monat}.${s.held.jahr} ${s.held.gold}G`);
    this.status.zeichneText(c, zeilen, STATUS_OBEN);

    // Die Rüstungssprites sitzen über dem Zeichenkörper: der Kopf steht in
    // Vorlagenspalte 35/36, die Figur ist 24 breit und beginnt daher bei 276.
    const gruppe = s.held.ruestung >= 8 ? 4 : (s.held.ruestung & 3);
    c.drawImage(this.ausruestung, gruppe * 24, 0, 24, this.ausruestung.height,
      FIGUR_X, STATUS_OBEN - FIGUR_HOCH, 24, this.ausruestung.height);

    // Balken links; ihre Beschriftung STR/BEW/GES/TRE steht in der Vorlage.
    zeichneBalken(c, s.held, s.magieGelernt ?? false, 0, BALKEN_UNTEN);

    this.zeichneIconfenster(s.gewaehlt, s.lage);

    // Waffenkenntnis unten rechts, in den kleinen Ziffern des Originals.
    const kenntnis = s.held.waffe >= 16 ? 3 : (s.held.kenntnisse[s.held.waffe] ?? 0);
    this.status.schreibe(c, kleineZiffern(`${(kenntnis + 1) * 25}%`),
      36, 23, this.status.farbeBei(23, 36), STATUS_OBEN);

  }

  /**
   * Die Schriftrolle dreht sich, wenn Text erscheint.
   *
   * Im Original dreht `NPRINT23` sie um **eine Phase je ausgegebener Zeile**
   * und `LTIMER 1` bremst dazwischen. Wir geben den Text auf einmal aus und
   * holen die Drehungen nach: eine je Zeile, im Abstand von ROLLE_MS.
   */
  private dreheRolle(meldung: string): void {
    if (meldung !== this.letzteMeldung) {
      this.letzteMeldung = meldung;
      this.drehungen = meldung
        ? umbrechen(meldung, this.status.daten.textSpalten).length
        : 0;
    }
    if (this.drehungen <= 0) return;
    const jetzt = performance.now();
    if (jetzt - this.letzteDrehung < ROLLE_MS) return;
    this.letzteDrehung = jetzt;
    this.drehungen--;
    this.status.setzePhase(this.status.drehphase + 1);
  }

  /**
   * Die Symbolleiste im leeren Streifen zwischen Karte und Schriftrolle:
   * alle **gerade verfügbaren** Symbole nebeneinander (E-009), verkleinert.
   *
   * Welche verfügbar sind, entscheidet `ICONCHK` — siehe symbole.ts. Das
   * Original zeigt immer nur drei auf einmal; wir zeigen alle, aber keines,
   * das dort gesperrt wäre.
   */
  private zeichneSymbolleiste(gewaehlt: number, lage: Symbollage): void {
    const c = this.ctx;
    this.sichtbar = verfuegbare(lage);
    const anzahl = this.sichtbar.length;
    c.fillStyle = "#000";
    c.fillRect(0, LEISTE_OBEN, BILD_BREITE, LEISTE_HOEHE);
    if (anzahl === 0) return;

    // Feste Größe, mittig: die Leiste wird nicht breiter, wenn im Lauf des
    // Spiels Symbole hinzukommen, und nicht lückig, wenn es wenige sind.
    const breite = Math.min(LEISTE_SYMBOL, BILD_BREITE / anzahl);
    const hoehe = Math.round(SPRITE_HOEHE * breite / SPRITE_BREITE);
    const oben = LEISTE_OBEN + Math.floor((LEISTE_HOEHE - hoehe) / 2);
    const links = Math.floor((BILD_BREITE - anzahl * breite) / 2);
    this.sichtbar.forEach((nr, i) => {
      const x = links + i * breite;
      if (nr - 1 === gewaehlt) {
        c.fillStyle = "#3a4a6a";
        c.fillRect(x, LEISTE_OBEN, breite, LEISTE_HOEHE);
      }
      // Nicht abblenden: Jedes Symbol trägt seine Farbe aus ICONDAT.
      c.drawImage(this.symbole, (nr - 1) * SPRITE_BREITE, 0,
        SPRITE_BREITE, SPRITE_HOEHE, x, oben, breite, hoehe);
    });
  }

  /**
   * Die drei Kästen unten in der Schriftrolle — so wie im Original.
   *
   * In der Mitte steht das **gewählte** Symbol, links und rechts das
   * vorhergehende und das nächste **verfügbare** (`NEXTICON` überspringt die
   * gesperrten). Die Fenster der Vorlage sind verschieden breit: das mittlere
   * ist drei Zeichen weit und nimmt ein ganzes Sprite auf, die äußeren sind
   * zwei Zeichen weit, dort wird das Symbol beschnitten — im Original, weil
   * es gerade hereingleitet.
   */
  private zeichneIconfenster(gewaehlt: number, lage: Symbollage): void {
    const c = this.ctx;
    const drei = dreierfenster(gewaehlt + 1, lage);
    drei.forEach((nr, k) => {
      const [spalte, zeichen] = ICONFENSTER[k]!;
      const breite = zeichen * ZEICHEN;
      const x = spalte * ZEICHEN;
      // Auf den Innenraum beschneiden. Die Symbole gleiten im Original
      // seitlich durch die Fenster und verschwinden hinter der Rolle; mit
      // dem Beschnitt ist das später nur noch eine Verschiebung von `x`.
      c.save();
      c.beginPath();
      c.rect(x, ICON_INNEN_OBEN, breite, ICON_INNEN_HOEHE);
      c.clip();
      // Das Sprite ist 24 breit; in den schmalen äußeren Fenstern wird es
      // links und rechts beschnitten, deshalb mittig ansetzen.
      c.drawImage(this.symbole, (nr - 1) * SPRITE_BREITE, 0,
        SPRITE_BREITE, SPRITE_HOEHE,
        x - (SPRITE_BREITE - breite) / 2, ICON_OBEN,
        SPRITE_BREITE, SPRITE_HOEHE);
      c.restore();
    });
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

  /** Bildpunkt in der Leiste → Nummer des Symbols (0-basiert), oder -1. */
  symbolAnPunkt(klientX: number, klientY: number): number {
    const r = this.leinwand.getBoundingClientRect();
    const x = (klientX - r.left) / this.zoom;
    const y = (klientY - r.top) / this.zoom;
    if (y < LEISTE_OBEN || y >= LEISTE_OBEN + LEISTE_HOEHE) return -1;
    const anzahl = this.sichtbar.length;
    if (anzahl === 0) return -1;
    const breite = Math.min(LEISTE_SYMBOL, BILD_BREITE / anzahl);
    const i = Math.floor(
      (x - Math.floor((BILD_BREITE - anzahl * breite) / 2)) / breite);
    const nr = this.sichtbar[i];
    return nr === undefined ? -1 : nr - 1;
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
