import {
  BILD_BREITE, BILD_HOEHE, FENSTER_HOEHE, FENSTER_SPALTEN, FENSTER_ZEILEN,
  BALKEN_UNTEN, FIGUR_SPALTE, FIGUR_X, FIGUR_Y, FIGUR_ZEILE, KACHEL,
  STATUS_HOEHE, STATUS_OBEN, type Charakter, type Waffenlage,
} from "./typen";
import { figurgruppe, magischeWaffe, waffenkenntnis } from "./ausruestung";
import { schattenwurf } from "./schatten";
import { feld, punktversatz } from "./halbfeld";
import { STADT_KANTE } from "./landkarte";
import { lage, lageNr } from "./animation";
import { zeichneBalken } from "./statusfeld";
import { kleineZiffern, Statuszeichner, ZEICHEN } from "./statuszeichen";
import {
  fensterzeilen, zeichneFenster, type Fensterinhalt,
} from "./fenster";
import { ROLLE_ZEILEN, type Rollenbild } from "./rolle";
import { dreierfenster, SYMBOL_SCHRITT, viererfenster, type Symbollage }
  from "./symbole";
import { RUHE_SPALTE, RUHE_ZEILE, type Kampfplatz } from "./kampfplatz";
import type { Trefferblitze } from "./trefferblitz";
import type { Karte } from "./karte";
import type { Person, Staedte } from "./stadt";
import { geschossForm, geschosspunkt, GESCHOSS_ERSTES, type Geschoss } from "./geschoss";
import type { Gegner, Kampfdaten } from "./kampf";

const SPRITE_BREITE = 24;
const SPRITE_HOEHE = 21;

/**
 * Wo ein Sprite gegenüber seiner Kachel sitzt — und warum die Figur
 * anders sitzt als alle anderen.
 *
 * Ein Sprite ist 24 × 21 Punkte groß, eine Kachel 16 × 16. Für die
 * Gegner, die Stadtleute und die Geschosse rechnet das Original die
 * Spritestelle aus zwei Tabellen:
 *
 * ```asm
 * SEPOSDTY        DAT 19,35,51,67,83,99,115,131,147,163,179
 * SEPOSDTXL       DAT 12,28,44,60,76,92,108,124,140,156,172,188,...
 * ```
 *
 * Beide gehen in Sechzehnerschritten, und `SPRORIGIN` setzt den Ursprung
 * zwei halbe Felder links und vier über die linke obere Fensterecke.
 * Daraus steht ein Gegner auf Fensterkachel (s, z) bei der
 * Spritekoordinate (28 + 16s, 51 + 16z). Die Bildkante liegt waagerecht
 * auf 24 und senkrecht auf 54 (E-019, `spritesatz()` im Werkzeug), also
 * sitzt sein Bild bei (16s + 4, 16z − 3).
 *
 * Die Figur steht nicht in dieser Tabelle. `SETPLRSPR` schreibt ihre
 * Spritestelle als feste Zahl:
 *
 * ```asm
 * SETPLRSPR       LDA #175
 *                 STA V1+3
 *                 LDA #102
 *                 STA V1+4
 * ```
 *
 * Sie steht auf Fensterkachel (9, 3) — `ATTACKSPA` 18 und `ATTACKZEI` 6,
 * in halben Feldern. Ein Gegner dort bekäme (172, 99); die Figur bekommt
 * (175, 102). **Sie sitzt drei Punkte weiter rechts und drei tiefer als
 * jedes andere Sprite auf derselben Kachel.**
 *
 * Das ist kein Schönheitsfehler des Originals, sondern seine Berichtigung:
 * Das Bild der Figur füllt nur die Spalten 0 bis 17 ihres 24 Punkte
 * breiten Sprites, liegt also um drei Punkte links aus der Mitte. Die drei
 * Punkte holen das zurück — mit ihnen steht die Figur mittig auf ihrer
 * Kachel. Die Gegnerbilder füllen ihr Sprite dagegen mittig aus und
 * brauchen die Berichtigung nicht.
 */
export const SPRITE_VERSATZ_X = -4;
export const SPRITE_VERSATZ_Y = -3;
export const FIGUR_VERSATZ_X = SPRITE_VERSATZ_X + 3;
export const FIGUR_VERSATZ_Y = SPRITE_VERSATZ_Y + 3;
/** Abstand zweier Drehphasen der Schriftrolle — das `LTIMER 1` des Originals. */
const ROLLE_MS = 70;
/**
 * Das Blinken des mittleren Kastens im Iconmodus — `ICONIRQ` in
 * `INTERRUPTS.asm`. Es färbt dessen fünfzehn Zeichen (`CRAM+858`, drei
 * Zeilen zu fünf) abwechselnd schwarz und `ICONGCOL` = 8, also orange.
 * Der Zähler steht auf 30, und die Routine hängt im Rasterinterrupt `IRQB`,
 * der einmal je Rahmen läuft — bei 50 Hz sind das 600 ms je Halbphase.
 */
const BLINK_MS = 600;
const BLINK_FARBE = 8;
/** Der Rahmen des mittleren Kastens: Spalten 18-22, Zeichenzeilen 21-23. */
const BLINK_SPALTE = 18;
const BLINK_ZEILE = 21;
const BLINK_BREITE = 5;
const BLINK_ZEILEN = 3;

/**
 * Die drei Kästen unten in der Schriftrolle — **in Punkten**, an
 * `Referenzen/Bilder/Nippon_akuji.png` ausgemessen: der linke Innenraum
 * reicht von 116 bis 139, der mittlere von 148 bis 179, der rechte von
 * 188 bis 211.
 *
 * Zweierlei stand hier bis Sitzung 22 falsch. Erstens waren die Fenster
 * in Zeichenspalten angegeben (2, 3, 2), aber die Kästen liegen gar nicht
 * auf Zeichengrenzen: Die Rahmen sind zwar Zeichengrafik, ihr Innenraum
 * beginnt jedoch mitten im Zeichen. Zweitens waren alle drei dadurch ein
 * Zeichen zu schmal — ein Symbolsprite ist 24 Punkte breit und füllt die
 * äußeren Kästen **genau** aus, es wurde also unnötig beschnitten und
 * saß obendrein versetzt.
 *
 * Die Mitten liegen bei 128, 164 und 200, also je 36 Punkte auseinander:
 * genau die Strecke, die `MOVEICON` beim Blättern zurücklegt.
 */
const ICONFENSTER: [number, number][] = [[116, 24], [148, 32], [188, 24]];

/** Die Mitten der drei Kästen: 128, 164, 200 — je 36 Punkte auseinander. */
const KASTENMITTE: readonly number[] =
  ICONFENSTER.map(([innen, breite]) => innen + breite / 2);

/**
 * Ein laufender Symbolwechsel: in welche Richtung, und wie viele der
 * sechsunddreißig Punkte noch zu gehen sind.
 */
/**
 * Die beiden Kacheln des Zeittors. Sie stehen auf der Weltkarte stets
 * nebeneinander, dreizehnmal — einmal je Tor.
 */
export const ZEITTOR_LINKS = 60, ZEITTOR_RECHTS = 61;

/** Ein aufgehendes Zeittor: wo es steht und wie weit es offen ist. */
export interface Toranimation {
  spalte: number;
  zeile: number;
  /** Null bis acht: um so viele Punkte sind die Flügel auseinander. */
  takt: number;
}

export interface Gleiten {
  richtung: 1 | -1;
  /** Verbleibende Punkte, von 36 herunter auf 0. */
  rest: number;
}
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

/** Ein Rahmen: So oft zählt `MEQUIPIRQ` die Farbe weiter. */
const FLACKER_MS = 1000 / 50;

// Das Händlerbild sitzt in der Vorlage auf Zeile 4, Spalte 16 — also
// 64 × 64 Punkte in der Mitte des Ladeninneren.
export const LADEN_BILD_X = 16 * 8;
export const LADEN_BILD_Y = 4 * 8;
export const LADEN_TYPEN = 16;
// Zeile 13 der Vorlage trägt den Namen des Ladens auf einem Balken. Sie
// liegt knapp unter dem Kartenfenster, in dem sonst leeren Streifen
// zwischen Karte und Rolle (E-014).
export const LADEN_KOPF_Y = 13 * 8;

// `PRSKILL`: vier Zeichen ab VRAM3+955, also Zeile 23 ab Spalte 35, in
// Farbe 13. Der Doppelpunkt davon steht schon in der Vorlage, es bleiben
// drei Stellen für die Zahl — 25, 50, 75 oder 100 Prozent.
const SKILL_ZEILE = 23;
const SKILL_SPALTE = 36;
const SKILL_STELLEN = 3;
const SKILL_FARBE = 13;



/** Was `ICON17C` zeigt: ein Kartenblock mit dem eigenen Standort. */
export interface Uebersicht {
  /** 64 × 64 Kachelnummern, zeilenweise. */
  kacheln: Uint8Array | readonly number[];
  /** Eine Farbe je Kachelnummer. */
  farben: readonly string[];
  helSpalte: number;
  helZeile: number;
}

/** Wie groß ein Kachelpunkt auf der Landkarte ist. */
export const UEBERSICHT_PUNKTE = 3;

export interface Szene {
  karte: Karte;
  /** Der Kachelstreifen — ein Bild oder die belebte Flaeche aus zeichensatz.ts. */
  kacheln: CanvasImageSource;
  held: Charakter;
  personen: readonly Person[];
  gegner: readonly Gegner[];
  /** Die Waffen, die gerade in der Luft stehen oder fliegen. */
  geschosse?: readonly Geschoss[];
  /** Farbe der Spielfigur, abhängig von der Rüstung (ARMCOLDTB). */
  figurfarbe: string;
  /** `MIRRORFLG` — wo das Trugbild aus *Mosha* steht, wenn eines steht. */
  spiegelbild?: { spalte: number; zeile: number } | null;
  /** Schatten abgeschaltet, etwa zu Pferd oder zu Schiff (SHADEFL). */
  ohneSchatten?: boolean;
  /**
   * Die Karte ist noch nicht geladen - beim Hauptmenue gleich nach dem
   * Start. Im Original kommt `JSR MAPLOAD` erst in `OLDGAMEB`, also
   * hinter der Wahl; davor liegt hinter der Schriftrolle nichts.
   */
  ohneKarte?: boolean;
  /** Magiebalken erst nach dem Sensei-Kauf (MSENSEI). */
  magieGelernt?: boolean;
  /**
   * Eines der vier Sondersprites statt des Laufbildes — schwimmen,
   * meditieren, schlafen, schlafen an Bord. Siehe animation.ts.
   */
  sonderbild?: number;
  gewaehlt: number;
  /** Iconmodus (ICONFLG): das mittlere Fenster blinkt, a/d blättert. */
  iconmodus?: boolean;
  /** Läuft gerade ein Symbolwechsel, dann wie weit er noch zu gehen hat. */
  gleiten?: Gleiten;
  /** Ein Zeittor, das gerade aufgeht. */
  toranimation?: Toranimation;
  /**
   * Wo die Figur im Kampf steht, in halben Feldern — `ATTACKSPA` und
   * `ATTACKZEI`. Fehlt außerhalb des Kampfes; dann steht sie in der Mitte.
   */
  kampfplatz?: Kampfplatz;
  /** Wer gerade einen Treffer aufblitzen läßt — `HITIRQFLG`. */
  blitze?: Trefferblitze;
  /** Was gerade verfügbar ist — entscheidet über die Symbole (ICONCHK). */
  lage: Symbollage;
  /**
   * Was die Rolle gerade zeigt, wenn sie bedient wird: Gesprächstext, Menü
   * oder Zahleneingabe. Steht hier nichts, zeigt sie die Meldung.
   */
  rolle?: Rollenbild;
  /**
   * Steht der Held in einem Laden, so zeigt das Kartenfenster statt der
   * Karte das Ladeninnere mit dem Bild dieses Händlers (`SHOPPICON`).
   * Der Wert ist der Ladentyp 0 bis 15.
   */
  ladenbild?: number;
  /**
   * `ICON17C` — die gefundene Landkarte. Sie legt sich über das ganze
   * Bild, nicht nur über das Kartenfenster: Das Original schaltet dafür
   * in den Bitmapmodus (`V+17 = %00001111`).
   */
  uebersicht?: Uebersicht;
  /**
   * Steht der Held in einer Stadt? Entscheidet über den Spriteblock, den
   * `WSPRLOAD` dort nachlädt, und über die Gegnerwerte der Stadtdiskette.
   */
  inStadt?: boolean;
  /** Das Testmenü (Taste C) — kein Teil des Spiels, darum ein Fenster. */
  testfenster?: Fensterinhalt;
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
  /** Zwischenbilder der eingefärbten Gestalten. */
  private readonly eingefaerbt = new Map<string, HTMLCanvasElement>();

  constructor(
    private readonly leinwand: HTMLCanvasElement,
    private readonly figur: HTMLImageElement,
    private readonly figurEigen: HTMLImageElement,
    /** Die vier Sondersprites 251–254 — siehe animation.ts. */
    private readonly sondersprites: HTMLImageElement,
    private readonly sonderspritesEigen: HTMLImageElement,
    private readonly symbole: HTMLImageElement,
    private readonly gestalten: HTMLImageElement,
    private readonly gestaltenEigen: HTMLImageElement,
    /** Schiff und Pferd, je acht Lagen — `FSS` und `FHS`. */
    private readonly fahrzeuge: HTMLImageElement,
    private readonly ausruestung: HTMLImageElement,
    private readonly waffenbild: HTMLImageElement,
    /** Die 35 Waffensprites aus `shots` und `shots 2`, Nummer 216 bis 250. */
    private readonly geschossbild: HTMLImageElement,
    private readonly geschossbildEigen: HTMLImageElement,
    private readonly waffenlage: readonly Waffenlage[],
    private readonly ladeninneres: HTMLImageElement,
    private readonly ladenbilder: readonly HTMLImageElement[],
    private readonly ladenkoepfe: readonly HTMLImageElement[],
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

  /**
   * Die ganzzahlige Vergrößerung, wie sie gerade gilt.
   *
   * Das Fernsehbild (E-039) rechnet damit: Ein Spielpunkt ist `zoom`
   * Bildschirmpunkte breit, und Schmier wie Zeilenteilung müssen
   * mitwachsen.
   */
  get vergroesserung(): number {
    return this.zoom;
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

    if (s.uebersicht) { this.zeichneUebersicht(s.uebersicht); return; }

    // Vor der ersten Wahl gibt es noch kein Gelaende; nur Rolle und
    // Statusfeld stehen schon da.
    if (s.ohneKarte) { this.zeichneStatus(s); return; }

    if (s.ladenbild === undefined) {
      // Im Kampf steht die Figur nicht in der Mitte; der Schatten geht
      // von ihrer wirklichen Stelle aus (`SHADERGT` gegen `ATTACKSPA`).
      const verdeckt = schattenwurf(
        s.karte, feld(s.held.halbSpalte), feld(s.held.halbZeile),
        s.ohneSchatten,
        s.kampfplatz
          ? { spalte: s.kampfplatz.spalte >> 1, zeile: s.kampfplatz.zeile >> 1 }
          : undefined,
      );
      // Das Kartenfenster ist 6½ Kacheln hoch: die unterste Reihe und alles,
      // was darauf steht, wird an der Unterkante beschnitten.
      c.save();
      c.beginPath();
      c.rect(0, 0, BILD_BREITE, FENSTER_HOEHE);
      c.clip();
      this.zeichneKarte(s, verdeckt);
      if (s.toranimation) this.zeichneTor(s, s.toranimation);
      this.zeichnePersonen(s, verdeckt);
      this.zeichneGegner(s, verdeckt);
      // Die Waffe liegt auf Sprite 4 und damit über den Wesen.
      this.zeichneGeschosse(s);
      if (s.spiegelbild) {
        this.zeichneFigur(s.held, s.figurfarbe, undefined, s.spiegelbild);
      }
      // Bit 0 von `HITIRQFLG` gehört dem Spieler.
      const eigen = s.blitze?.farbe(0, performance.now());
      this.zeichneFigur(s.held,
        eigen === null || eigen === undefined
          ? s.figurfarbe : this.paletteFarbe(eigen),
        s.sonderbild, undefined, s.kampfplatz);
      c.restore();
    } else {
      this.zeichneLaden(s.ladenbild);
    }

    // Der Streifen zwischen Karte und Rolle bleibt leer, wie in der
    // Bildschirmvorlage (E-014). Nur die Statusfigur ragt mit dem Haar zwei
    // Punkte hinein, und sie wird als Sprite darüber gezeichnet.
    this.zeichneStatus(s);
    if (s.testfenster) this.zeichneTestfenster(s.testfenster);
  }

  /**
   * `ICON17CEX` — die Landkarte der Stadt über das ganze Bild.
   *
   * Das Original malt je Kachel ein Mehrfarbenpixel und verdoppelt es
   * waagerecht. Wir nehmen ein Quadrat von `UEBERSICHT_PUNKTE` Punkten
   * und setzen die Karte mittig, damit die vierundsechzig Kacheln in
   * beiden Richtungen gleich breit stehen.
   */
  private zeichneUebersicht(u: Uebersicht): void {
    const c = this.ctx;
    const p = UEBERSICHT_PUNKTE;
    const links = Math.floor((BILD_BREITE - STADT_KANTE * p) / 2);
    const oben = Math.floor((BILD_HOEHE - STADT_KANTE * p) / 2);
    for (let z = 0; z < STADT_KANTE; z++) {
      for (let x = 0; x < STADT_KANTE; x++) {
        c.fillStyle = u.farben[u.kacheln[z * STADT_KANTE + x] ?? 0] ?? "#000";
        c.fillRect(links + x * p, oben + z * p, p, p);
      }
    }
    // Der eigene Standort. Das Original setzt ihn über `ZSKOLDAT+61` in
    // die Farbtabelle; wir malen ihn als Kreuz, damit er auf jedem
    // Untergrund zu sehen ist.
    const mx = links + u.helSpalte * p + Math.floor(p / 2);
    const my = oben + u.helZeile * p + Math.floor(p / 2);
    c.fillStyle = "#fff";
    c.fillRect(mx - 3, my, 7, 1);
    c.fillRect(mx, my - 3, 1, 7);
  }

  /**
   * Das Ladeninnere. Im Original ist das Zeichengrafik: eine feste
   * Bildschirmvorlage, in deren Mitte ein 8 × 8 großes Feld steht, dessen
   * 64 Zeichen beim Betreten aus dem Händlerblock geladen werden
   * (`SHOPPICON`). Hier sind beide Teile schon eingefärbt als Bild
   * ausgeliefert — die Kulisse einmal, das Motiv je Laden.
   */
  private zeichneLaden(typ: number): void {
    this.ctx.drawImage(this.ladeninneres, 0, 0);
    const motiv = this.ladenbilder[typ];
    if (motiv) this.ctx.drawImage(motiv, LADEN_BILD_X, LADEN_BILD_Y);
    const kopf = this.ladenkoepfe[typ];
    if (kopf) this.ctx.drawImage(kopf, 0, LADEN_KOPF_Y);
  }

  private zeichneKarte(s: Szene, verdeckt: readonly boolean[]): void {
    const { links, oben, vx, vy } = this.fenster(s.held);
    // Steht die Figur auf einer halben Stelle, rückt der ganze Ausschnitt
    // um acht Punkte, und am Rand wird eine Reihe mehr gebraucht.
    const mehrX = vx === 0 ? 0 : 1;
    const mehrY = vy === 0 ? 0 : 1;
    for (let y = 0; y < FENSTER_ZEILEN + mehrY; y++) {
      for (let x = 0; x < FENSTER_SPALTEN + mehrX; x++) {
        if (verdeckt[this.schattenplatz(x, y)]) continue;  // im Schatten
        const nr = s.karte.kachelAn(links + x, oben + y);
        this.ctx.drawImage(
          s.kacheln, nr * KACHEL, 0, KACHEL, KACHEL,
          x * KACHEL + vx, y * KACHEL + vy, KACHEL, KACHEL,
        );
      }
    }
  }

  /**
   * Der Kartenausschnitt: linke obere Kachel und der Achtpunktversatz.
   *
   * Die Figur steht fest in der Mitte des Fensters; bewegt wird die Karte.
   * Weil ein Schritt nur eine **halbe** Kachel weit geht, rückt der
   * Ausschnitt dabei um acht Punkte — genau den Versatz, den `SETEPOSIN`
   * auch den Sprites gibt (siehe halbfeld.ts).
   */
  private fenster(held: Charakter):
      { links: number; oben: number; vx: number; vy: number } {
    return {
      links: feld(held.halbSpalte) - FIGUR_SPALTE,
      oben: feld(held.halbZeile) - FIGUR_ZEILE,
      vx: punktversatz(held.halbSpalte),
      vy: punktversatz(held.halbZeile),
    };
  }

  /**
   * Der Platz im Schattenfeld. Das Feld deckt das Fenster von 20 × 7
   * Kacheln ab; die Reihe, die bei halber Stellung zusätzlich gezeichnet
   * wird, bekommt den Schatten ihres Nachbarn. Sie ragt ohnehin aus dem
   * Bild heraus.
   */
  private schattenplatz(x: number, y: number): number {
    const sx = Math.min(x, FENSTER_SPALTEN - 1);
    const sy = Math.min(y, FENSTER_ZEILEN - 1);
    return sy * FENSTER_SPALTEN + sx;
  }

  /**
   * Das Zeittor, das aufgeht — `TELFIELD` in NIPPON.asm.
   *
   * ```asm
   *           LDY #8
   * TELFIELDD LDX #7
   * TELFIELDE ASL ZSRAM1+1944,X    ; Zeichen 243: Bits nach links
   *           LSR ZSRAM1+1968,X    ; Zeichen 246: Bits nach rechts
   *           DEX
   *           BPL TELFIELDE
   *           LDA #1
   *           JSR LTIMER
   *           DEY
   *           BNE TELFIELDD
   * ```
   *
   * Die Routine rührt nicht die Karte an, sondern den **Zeichensatz**:
   * Zeichen 243 ist das untere rechte Viertel von Kachel 60 („Zeittor
   * l"), Zeichen 246 das untere linke von Kachel 61 („Zeittor r") — die
   * beiden Hälften, die unten in der Mitte aneinanderstoßen. Acht Takte
   * lang schiebt sie deren Bits auseinander, und das Tor steht offen.
   *
   * Auf der Weltkarte stehen genau dreizehn solcher Paare, eines je Tor,
   * und zwar immer eine Zeile **über** dem Feld, auf dem man den Knopf
   * drückt: Man geht von unten hindurch.
   */
  private zeichneTor(s: Szene, t: Toranimation): void {
    const { links, oben, vx, vy } = this.fenster(s.held);
    const x = (t.spalte - links) * KACHEL + vx;
    const y = (t.zeile - oben) * KACHEL + vy;
    const halb = KACHEL / 2;
    // Nur die beiden inneren unteren Viertel bewegen sich. Erst den
    // Grund schwarz setzen, sonst bliebe das Weggeschobene stehen.
    const c = this.ctx;
    c.fillStyle = "#000";
    c.fillRect(x + halb, y + halb, KACHEL, halb);
    const flügel = (kachel: number, viertelX: number, zielX: number,
                    weg: number): void => {
      c.save();
      c.beginPath();
      c.rect(zielX, y + halb, halb, halb);
      c.clip();
      c.drawImage(s.kacheln, kachel * KACHEL + viertelX, halb, halb, halb,
        zielX + weg, y + halb, halb, halb);
      c.restore();
    };
    // `ASL` schiebt nach links, `LSR` nach rechts — je einen Punkt je Takt.
    flügel(ZEITTOR_LINKS, halb, x + halb, -t.takt);
    flügel(ZEITTOR_RECHTS, 0, x + KACHEL, t.takt);
  }

  private zeichnePersonen(s: Szene, verdeckt: readonly boolean[]): void {
    const { links, oben, vx, vy } = this.fenster(s.held);
    for (const p of s.personen) {
      const x = p.spalte - links;
      const y = p.zeile - oben;
      if (x < 0 || y < 0 || x > FENSTER_SPALTEN || y > FENSTER_ZEILEN) continue;
      if (verdeckt[this.schattenplatz(x, y)]) continue;
      const bild = this.gestaltMitFarbe(
        // Stadtleute stehen in der Stadt: immer die nachgeladene Fassung.
        lageNr(p.gestalt, p.richtung ?? 1, p.bild ?? 0, true),
        this.staedte.farbeFuer(p.art),
      );
      this.ctx.drawImage(bild, x * KACHEL + SPRITE_VERSATZ_X + vx,
        y * KACHEL + SPRITE_VERSATZ_Y + vy);
      if (p.verschlossen) {
        this.ctx.fillStyle = "rgba(0,0,0,.45)";
        this.ctx.fillRect(x * KACHEL + SPRITE_VERSATZ_X + vx,
        y * KACHEL + SPRITE_VERSATZ_Y + vy,
          SPRITE_BREITE, SPRITE_HOEHE);
      }
    }
  }

  private zeichneGegner(s: Szene, verdeckt: readonly boolean[]): void {
    const { links, oben, vx, vy } = this.fenster(s.held);
    for (const g of s.gegner) {
      const x = g.spalte - links;
      const y = g.zeile - oben;
      if (x < 0 || y < 0 || x > FENSTER_SPALTEN || y > FENSTER_ZEILEN) continue;
      if (verdeckt[this.schattenplatz(x, y)]) continue;
      // `WSPRLOAD` holt Sprites **und** Gegnerwerte vom selben Block: In
      // der Stadt gilt die Tabelle der Stadtdiskette, nicht die der Karte.
      const inStadt = s.inStadt ?? false;
      const art = (inStadt ? this.kampf.stadtgegner : this.kampf.gegner)[g.art];
      if (!art) continue;
      const f = art.farbe;
      // `HITIRQ1` zählt die Sprite-Farbe weiter, solange der Treffer
      // nachwirkt: Das getroffene Sprite blitzt durch die Palette.
      const blitz = s.blitze?.farbe(s.gegner.indexOf(g) + 1, performance.now());
      const bild = this.gestaltMitFarbe(
        lageNr(art.gestalt, g.richtung, g.bild, inStadt),
        blitz === null || blitz === undefined
          ? `rgb(${f[0]},${f[1]},${f[2]})` : this.paletteFarbe(blitz),
      );
      this.ctx.drawImage(bild, x * KACHEL + SPRITE_VERSATZ_X + vx,
        y * KACHEL + SPRITE_VERSATZ_Y + vy);
      if (g.feindlich) {
        this.ctx.fillStyle = "#e05050";
        this.ctx.fillRect(x * KACHEL + 6 + vx, y * KACHEL - 6 + vy, 4, 3);
      }
    }
  }

  /**
   * Die fliegenden Waffen — das Sprite auf Platz 4.
   *
   * Sie liegen über den Gegnern und unter der Schriftrolle, und sie
   * stehen nicht im Kachelraster: Ein Geschoß wandert zwei Bildpunkte
   * je Durchlauf, also acht Schritte je Feld. Darum wird hier mit
   * Bildpunkten gerechnet, nicht mit Feldern.
   */
  private zeichneGeschosse(s: Szene): void {
    if (!s.geschosse?.length) return;
    // Der Nullpunkt in Bildpunkten. Die Figur steht fest auf
    // `FIGUR_SPALTE`/`FIGUR_ZEILE`, und jedes halbe Feld daneben sind
    // acht Punkte — das gilt auch dann, wenn sie selbst zwischen zwei
    // Feldern steht und die Karte darum acht Punkte verschoben liegt.
    const links = s.held.halbSpalte * (KACHEL / 2) - FIGUR_SPALTE * KACHEL;
    const oben = s.held.halbZeile * (KACHEL / 2) - FIGUR_ZEILE * KACHEL;
    for (const g of s.geschosse) {
      const waffe = this.kampf.waffen[g.waffe];
      if (!waffe) continue;
      const [px, py] = geschosspunkt(g);
      const x = px - links;
      const y = py - oben;
      if (x < -KACHEL || y < -KACHEL
          || x >= FENSTER_SPALTEN * KACHEL || y >= FENSTER_ZEILEN * KACHEL) {
        continue;
      }
      const f = waffe.farbe;
      const bild = this.spriteMitFarbe(
        this.geschossbild, this.geschossbildEigen,
        geschossForm(waffe, g.richtung) - GESCHOSS_ERSTES,
        `rgb(${f[0]},${f[1]},${f[2]})`);
      // `WEAPONON` übernimmt die Spritekoordinate des Schützen. Die
      // eigene Waffe sitzt darum so wie die Figur, die fremde so wie der
      // Gegner, der sie geworfen hat.
      const eigen = g.schuetze === null;
      this.ctx.drawImage(bild,
        x + (eigen ? FIGUR_VERSATZ_X : SPRITE_VERSATZ_X),
        y + (eigen ? FIGUR_VERSATZ_Y : SPRITE_VERSATZ_Y));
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

  /**
   * Die Spielfigur. Sie steht fest in der Bildmitte — es scrollt die
   * Karte, nicht sie.
   *
   * `wo` weicht davon ab: das Spiegelbild aus *Mosha* (`SPELL7` baut
   * dafür ein viertes Sprite mit `SMXPOS+4`). Es steht still, wo es
   * entstanden ist, während die Figur weiterläuft.
   */
  private zeichneFigur(held: Charakter, farbe: string, sonderbild?: number,
                       wo?: { spalte: number; zeile: number },
                       platz?: Kampfplatz): void {
    // Das Spiegelbild bleibt stehen, wo es entstand; sein Abstand zur
    // Figur zählt in halben Feldern, also je acht Punkte.
    const spiegelX = wo ? (wo.spalte - held.halbSpalte) * (KACHEL / 2) : 0;
    const spiegelY = wo ? (wo.zeile - held.halbZeile) * (KACHEL / 2) : 0;
    // Im Kampf steht die Figur nicht mehr fest in der Mitte: `ATTCKMOVE`
    // verschiebt statt der Karte ihre Sprite-Koordinaten. Die Zählung
    // geht in halben Feldern, ein halbes Feld sind also acht Punkte.
    const versatzX = platz ? (platz.spalte - RUHE_SPALTE) * (KACHEL / 2) : 0;
    const versatzY = platz ? (platz.zeile - RUHE_ZEILE) * (KACHEL / 2) : 0;
    const x = FIGUR_SPALTE * KACHEL + FIGUR_VERSATZ_X + versatzX + spiegelX;
    const y = FIGUR_ZEILE * KACHEL + FIGUR_VERSATZ_Y + versatzY + spiegelY;
    // Die vier Sondersprites gehen allem vor — auch dem Schiff: `ASLEEP`
    // und `ICON6` setzen den Spritezeiger, ohne nach der Gestalt zu
    // fragen. Wer an Bord schläft, hat dafür sein eigenes Bild.
    if (sonderbild !== undefined) {
      const bild = this.spriteMitFarbe(
        this.sondersprites, this.sonderspritesEigen, sonderbild, farbe);
      this.ctx.drawImage(bild, x, y);
      return;
    }
    // Auf Schiff oder Pferd tritt eine andere Gestalt an die Stelle der
    // Figur — `PLRONSCR` setzt dafür bloss den Spritezeiger auf eine
    // andere Basis (`PONSCRDTA`). Sie trägt ihre eigene Farbe und braucht
    // darum keine Ebene für die Spielerfarbe.
    if (held.gestalt !== 0) {
      const nr = lage(held.gestalt - 1, held.blick, held.bild);
      this.ctx.drawImage(this.fahrzeuge, nr * 24, 0, 24, 21, x, y, 24, 21);
      return;
    }
    const nr = lage(0, held.blick, held.bild);
    const bild = this.spriteMitFarbe(this.figur, this.figurEigen, nr, farbe);
    this.ctx.drawImage(bild, x, y);
  }

  /**
   * Der Statusbereich — **Zeichengrafik aus der Vorlage des Originals**
   * (`VRAM3`, $A400), nicht mehr gemalt. Daraus kommen Schriftrolle,
   * Iconkasten sowie Kopf, Hände und Füße der Statusfigur; die Sprites aus
   * `armors` tragen nur die Rüstung darüber.
   */
  private zeichneStatus(s: Szene): void {
    const c = this.ctx;
    this.dreheRolle(s.rolle?.zeilen.join("\n") ?? "");
    c.fillStyle = "#000";
    c.fillRect(0, STATUS_OBEN, BILD_BREITE, STATUS_HOEHE);
    this.status.zeichneVorlage(c, STATUS_OBEN);

    // Vier Zeilen Meldung, die fünfte trägt Zeit, Datum und Gold. Unten in
    // der Rolle sitzt im Original der Iconkasten — dort ist kein Platz dafür.
    //
    // Es gibt nur **eine** Textquelle: die Rolle. Bis Sitzung 22 lag
    // daneben noch eine eigene `meldung`, und wer eine Meldung schrieb,
    // während die Rolle etwas hielt, schrieb ins Leere. Uhrzeit, Datum
    // und Gold standen im Original nicht ständig da — sie kommen auf
    // Verlangen (Symbol 15 und 5) und im Testmenü.
    if (s.rolle && s.rolle.zeilen.length) {
      const zeilen = s.rolle.zeilen.slice(0, ROLLE_ZEILEN);
      while (zeilen.length < ROLLE_ZEILEN) zeilen.push("");
      this.status.zeichneText(c, zeilen, STATUS_OBEN, undefined, s.rolle.hervor);
    }

    // Die Rüstungssprites sitzen über dem Zeichenkörper. Wo genau, sagt der
    // Schattensatz V2 der Programmdatei (E-019): Sprite 0 auf Punkt 276/122.
    c.drawImage(this.ausruestung, figurgruppe(s.held.ruestung) * 24, 0,
      24, this.ausruestung.height,
      FIGUR_X, FIGUR_Y, 24, this.ausruestung.height);

    // Darüber die angelegte Waffe — `SETWPNSHP`. Sie liegt auf den Sprites 1
    // und 2 und hat eigene Koordinaten, die nicht an der Figur hängen: eine
    // Stangenwaffe steht aufrecht neben ihr, ein Katana liegt in der Hand.
    this.zeichneWaffe(s.held.waffe);

    // Balken links; ihre Beschriftung STR/BEW/GES/TRE steht in der Vorlage.
    zeichneBalken(this.status, c, s.held, s.magieGelernt ?? false, 0,
      BALKEN_UNTEN);

    this.zeichneIconfenster(s.gewaehlt, s.lage, s.iconmodus ?? false,
      s.gleiten);

    // Waffenkenntnis unten rechts — `PRSKILL` schreibt vier Zeichen ab
    // Vorlagenspalte 35 (Doppelpunkt, dann die Zahl rechtsbündig) in
    // Farbe 13; das 'W' in Spalte 34 und das '%' in Spalte 39 stehen fest
    // in der Vorlage.
    this.status.schreibe(c, kleineZiffern(
      String((waffenkenntnis(s.held) + 1) * 25).padStart(SKILL_STELLEN, " ")),
      SKILL_SPALTE, SKILL_ZEILE, SKILL_FARBE, STATUS_OBEN);

  }

  /**
   * Die angelegte Waffe an der Figur — `SETWPNSHP`.
   *
   * Ab Nummer 16 wird keine gezeichnet: `CMP #16 / BCS SETWSHPX` überspringt
   * alles, und die bloße Hand hat kein Sprite. Sieben Waffen bringen ein
   * zweites Stück mit, das ihren Schaft oder ihre Klinge fortsetzt; es steht
   * in derselben Tabelle und wird hier mitgezeichnet.
   */
  /**
   * Ein Feld von Sprite-Größe, auf dem die magische Waffe eingefärbt
   * wird, bevor sie ins Bild kommt. Einmal angelegt und wiederverwendet.
   */
  private readonly flackerfeld: HTMLCanvasElement = (() => {
    const k = document.createElement("canvas");
    k.width = SPRITE_BREITE;
    k.height = SPRITE_HOEHE;
    return k;
  })();

  private zeichneWaffe(waffe: number): void {
    const w = this.waffenlage[waffe];
    if (!w) return;
    // `MEQUIPIRQ` — im Quelltext überschrieben mit „MAGISCHE WAFFE
    // FLAKERN":
    //
    // ```asm
    // MEQUIPIRQ LDA MEQUIPFLG
    //           BEQ MEQUIPIA
    //           INC V2+19+1     ; die Farben der beiden Waffensprites
    //           INC V2+19+2     ; eins weiter, bei jedem Rasterinterrupt
    // ```
    //
    // `SETWSHPX` setzt `MEQUIPFLG`, wenn `MOMWEAPON` zwischen 13 und 15
    // liegt: Jin-Katana, Jin-No-Dachi und Jin-Shuriken, die drei Waffen
    // mit dem Namenszusatz *Jin*. Sie laufen durch die sechzehn Farben
    // des C64, eine je Rahmen.
    const flackert = magischeWaffe(waffe);
    const male = (feld: number, x: number, y: number): void => {
      if (!flackert) {
        this.ctx.drawImage(this.waffenbild, feld * SPRITE_BREITE, 0,
          SPRITE_BREITE, SPRITE_HOEHE, x, y, SPRITE_BREITE, SPRITE_HOEHE);
        return;
      }
      // Auf dem Hilfsfeld einfärben: erst die Waffe, dann die Farbe
      // darüber, aber nur dort, wo schon etwas steht.
      const g = this.flackerfeld.getContext("2d")!;
      g.clearRect(0, 0, SPRITE_BREITE, SPRITE_HOEHE);
      g.globalCompositeOperation = "source-over";
      g.drawImage(this.waffenbild, feld * SPRITE_BREITE, 0,
        SPRITE_BREITE, SPRITE_HOEHE, 0, 0, SPRITE_BREITE, SPRITE_HOEHE);
      g.globalCompositeOperation = "source-atop";
      g.fillStyle = this.flackerfarbe();
      g.fillRect(0, 0, SPRITE_BREITE, SPRITE_HOEHE);
      g.globalCompositeOperation = "source-over";
      this.ctx.drawImage(this.flackerfeld, x, y);
    };
    male(w.feld, w.x, w.y);
    if (w.weiter) male(w.weiter.feld, w.weiter.x, w.weiter.y);
  }

  /**
   * Welche der sechzehn C64-Farben gerade an der Reihe ist.
   *
   * `INC` zählt bei jedem Rasterinterrupt um eins weiter, also rund
   * fünfzigmal je Sekunde; ein voller Durchlauf dauert damit etwa 320 ms.
   * Schwarz wird übersprungen — es stünde für einen Rahmen als Loch in
   * der Figur.
   */
  /** Eine der sechzehn C64-Farben als CSS-Farbe. */
  private paletteFarbe(n: number): string {
    const [r, g, b] = this.status.daten.palette[n & 15] ?? [255, 255, 255];
    return `rgb(${r},${g},${b})`;
  }

  private flackerfarbe(): string {
    const n = Math.floor(performance.now() / FLACKER_MS) % 15 + 1;
    return this.paletteFarbe(n);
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
   * Die drei Kästen unten in der Schriftrolle — so wie im Original.
   *
   * In der Mitte steht das **gewählte** Symbol, links und rechts das
   * vorhergehende und das nächste **verfügbare** (`NEXTICON` überspringt die
   * gesperrten). Die Fenster der Vorlage sind verschieden breit: das mittlere
   * ist drei Zeichen weit und nimmt ein ganzes Sprite auf, die äußeren sind
   * zwei Zeichen weit, dort wird das Symbol beschnitten — im Original, weil
   * es gerade hereingleitet.
   */
  private zeichneIconfenster(
    gewaehlt: number, lage: Symbollage, iconmodus: boolean,
    gleiten?: Gleiten,
  ): void {
    const c = this.ctx;
    if (iconmodus) this.blinke();
    // Beim Gleiten sind vier Symbole im Spiel: Eines schiebt sich herein,
    // eines verschwindet hinter der Rolle. `MOVEICON` verschiebt darum
    // vier Sprites, nicht drei.
    const reihe = gleiten
      ? viererfenster(gewaehlt + 1, gleiten.richtung, lage)
      : dreierfenster(gewaehlt + 1, lage);
    // Zu Beginn (`rest` = 36) steht noch alles, wo es stand; mit jedem
    // Punkt wandert die ganze Reihe der Blätterrichtung entgegen, bis sie
    // am Ende um ein volles Fenster versetzt ist. Nach rechts blättern
    // heißt also: die Symbole laufen nach links.
    const weg = gleiten
      ? -gleiten.richtung * (SYMBOL_SCHRITT - gleiten.rest)
      : 0;
    // Beim Blättern nach links schiebt sich das neue Symbol von links
    // herein, die Reihe beginnt also ein Fenster weiter außen.
    const erste = gleiten && gleiten.richtung === -1
      ? KASTENMITTE[0]! - SYMBOL_SCHRITT : KASTENMITTE[0]!;

    // **Der Beschnitt sind die drei Kästen, nicht das einzelne Symbol.**
    // Im Original sind die Symbole Sprites, und die Schriftrolle ist
    // Zeichengrafik davor: Ein Symbol ist nur dort zu sehen, wo ein
    // Kasten eine Öffnung läßt, und verschwindet dazwischen hinter der
    // Rolle. Beschnitte man statt dessen jedes Symbol für sich, erschiene
    // das hereinkommende mitten auf der Rolle — es hat ja noch keinen
    // Kasten, in dem es stünde.
    c.save();
    c.beginPath();
    for (const [innen, breite] of ICONFENSTER) {
      c.rect(innen, ICON_INNEN_OBEN, breite, ICON_INNEN_HOEHE);
    }
    c.clip();
    reihe.forEach((nr, i) => {
      // Das Sprite ist 24 Punkte breit und sitzt mittig auf seinem Platz;
      // die Plätze stehen 36 Punkte auseinander.
      const mitte = erste + i * SYMBOL_SCHRITT + weg;
      c.drawImage(this.symbole, (nr - 1) * SPRITE_BREITE, 0,
        SPRITE_BREITE, SPRITE_HOEHE,
        mitte - SPRITE_BREITE / 2, ICON_OBEN,
        SPRITE_BREITE, SPRITE_HOEHE);
    });
    c.restore();
  }

  /**
   * Der mittlere Kasten blinkt, solange der Iconmodus an ist — `ICONIRQ`.
   *
   * Das Original färbt dessen fünfzehn Zeichen um, es malt nichts Neues.
   * Genau das geschieht hier: dieselben Zeichen der Vorlage, nur in
   * `ICONGCOL` statt in ihrer eigenen Farbe. In der dunklen Halbphase
   * stehen sie in Schwarz, sind also unsichtbar.
   */
  private blinke(): void {
    const an = Math.floor(performance.now() / BLINK_MS) % 2 === 0;
    const farbe = an ? BLINK_FARBE : 0;
    for (let z = 0; z < BLINK_ZEILEN; z++) {
      const zeile = BLINK_ZEILE + z;
      for (let sp = 0; sp < BLINK_BREITE; sp++) {
        const spalte = BLINK_SPALTE + sp;
        const nr = this.status.zeichenBei(zeile, spalte);
        const x = spalte * ZEICHEN;
        const y = STATUS_OBEN + (zeile - this.status.daten.zeile0) * ZEICHEN;
        this.ctx.fillStyle = "#000";
        this.ctx.fillRect(x, y, ZEICHEN, ZEICHEN);
        this.status.male(this.ctx, nr, farbe, x, y);
      }
    }
  }

  /**
   * Ein Fenster über dem Bild — Testmenü, Spielstand und was noch kommt.
   *
   * Das ist bewusst **kein** Teil des Originals: Das Spiel selbst spricht
   * durch die Schriftrolle (E-015), aber deren fünf Zeilen zu einundzwanzig
   * Zeichen fassen weder das Testmenü noch eine Liste von Spielständen.
   *
   * Geschrieben wird gleichwohl in der Schrift des Originals (fenster.ts):
   * Sie skaliert mit dem Bild, statt wie eine Fremdschrift beim Vergrößern
   * weichgezeichnet zu werden.
   */
  private zeichneTestfenster(e: Fensterinhalt): void {
    const hoehe = fensterzeilen(e) * ZEICHEN;
    const oben = Math.max(0, Math.floor((FENSTER_HOEHE - hoehe) / 2));
    zeichneFenster(this.ctx, this.status, e, oben);
  }

  /**
   * Auf welche Zeile der Rolle zeigt ein Mausklick? `null` außerhalb.
   *
   * Im Original gibt es keine Maus; das ist die Entsprechung zum Klick auf
   * die Iconkästen (E-015).
   */
  rollenzeileAnPunkt(klientX: number, klientY: number): number | null {
    const d = this.status.daten;
    const r = this.leinwand.getBoundingClientRect();
    const x = (klientX - r.left) / this.zoom;
    const y = (klientY - r.top) / this.zoom;
    const links = d.textSpalte0 * ZEICHEN;
    if (x < links || x >= links + d.textSpalten * ZEICHEN) return null;
    const oben = STATUS_OBEN + (d.textZeile0 - d.zeile0) * ZEICHEN;
    const zeile = Math.floor((y - oben) / ZEICHEN);
    return zeile >= 0 && zeile < d.textZeilen ? zeile : null;
  }

  /**
   * Auf welchen der drei Kästen zeigt ein Mausklick?
   *
   * Links und rechts blättern, die Mitte führt aus — das ist dasselbe, was
   * `ICONMAINA` mit links, rechts und Feuerknopf tut. Außerhalb: `null`.
   */
  kastenAnPunkt(klientX: number, klientY: number): "zurueck" | "vor" | "aus" | null {
    const r = this.leinwand.getBoundingClientRect();
    const x = (klientX - r.left) / this.zoom;
    const y = (klientY - r.top) / this.zoom;
    if (y < ICON_INNEN_OBEN || y >= ICON_INNEN_OBEN + ICON_INNEN_HOEHE) return null;
    const was = ["zurueck", "aus", "vor"] as const;
    for (let k = 0; k < ICONFENSTER.length; k++) {
      const [spalte, zeichen] = ICONFENSTER[k]!;
      if (x >= spalte * ZEICHEN && x < (spalte + zeichen) * ZEICHEN) return was[k]!;
    }
    return null;
  }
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
