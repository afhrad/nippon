/**
 * Zeichensatzanimation wie im Original.
 *
 * Das Spiel bewegt keine Felder der Karte, sondern verändert den Zeichensatz
 * selbst: Eine Wasserkachel bleibt dieselbe Kachelnummer, nur die Bits
 * dahinter wandern. Die Vorlage ist `ZSANI` in `INTERRUPTS.asm`, Abschnitt
 * „16/16 ZEICHENSATZANIMATION" — siehe Dokumentation/Datenformate.md.
 *
 * `ZSANI` führt **16 Plätze** und arbeitet je Interrupt genau einen ab. Das
 * ist hier genauso: `takt()` rückt um einen Platz weiter.
 */

export interface Animationsplatz {
  /** Welche Kachel bewegt wird (0–63). */
  kachel: number;
  /** `SPEED`: erst nach so vielen Zügen geschieht etwas. */
  takt: number;
  /** `ANIART` als Namen — mehrere dürfen zugleich wirken. */
  arten: readonly string[];
  /** Erstes Einzelbild im Vorrat, oder `null` beim Schieben. */
  erstesBild: number | null;
  /** Wie viele Einzelbilder, oder `null` beim Schieben. */
  bilder: number | null;
}

export interface Animationsdaten {
  bilder: number;
  kachelPunkte: number;
  plaetzeJeUmlauf: number;
  gelaende: Animationsplatz[];
  stadt: Animationsplatz[];
}

/** Der laufende Zustand eines Platzes. */
export interface Platzzustand {
  /** `SPEEDCTR`, zählt bis null herunter. */
  taktZaehler: number;
  /** `ANZAHLCTR`: das Einzelbild, das als nächstes an die Reihe kommt. */
  bild: number;
  /** Bit 7 von `ANIART`: die Richtung beim Pendeln. */
  rueckwaerts: boolean;
  /** Versatz beim Schieben, jeweils 0–15 Punkte. */
  dx: number;
  dy: number;
}

export const KACHELKANTE = 16;

export function neuerZustand(platz: Animationsplatz): Platzzustand {
  return { taktZaehler: platz.takt, bild: 0, rueckwaerts: false, dx: 0, dy: 0 };
}

export interface Zugergebnis {
  /** Ob der Takt um war und etwas geschehen ist. */
  gezogen: boolean;
  /** Das Einzelbild, das jetzt zu zeigen ist, oder `null` beim Schieben. */
  bild: number | null;
}

/**
 * Ein Zug für einen Platz, genau wie `ZSANIB`.
 *
 * Zuerst läuft der Taktzähler herunter (`DEC SPEEDCTR,X`); erst bei null
 * geschieht etwas, dann wird er aus `SPEED` neu gesetzt.
 *
 * Wichtig für die Reihenfolge: `ZSANI1` und `ZSANI2` **kopieren zuerst** das
 * Bild, auf das `ANZAHLCTR` zeigt, und zählen erst danach weiter. Das erste
 * gezeigte Bild ist also `VONCHR` selbst.
 */
export function zug(z: Platzzustand, platz: Animationsplatz): Zugergebnis {
  if (--z.taktZaehler > 0) return { gezogen: false, bild: null };
  z.taktZaehler = platz.takt;

  const zuZeigen = bildNummer(z, platz);
  for (const art of platz.arten) {
    switch (art) {
      case "schleife": schleife(z, platz); break;
      case "pendel": pendel(z, platz); break;
      // Das Muster wandert; die Kachel rollt zyklisch über 16 Punkte.
      case "oben": z.dy = (z.dy + 1) % KACHELKANTE; break;
      case "unten": z.dy = (z.dy + KACHELKANTE - 1) % KACHELKANTE; break;
      case "links": z.dx = (z.dx + 1) % KACHELKANTE; break;
      case "rechts": z.dx = (z.dx + KACHELKANTE - 1) % KACHELKANTE; break;
    }
  }
  return { gezogen: true, bild: zuZeigen };
}

/** `ZSANI1`: der Reihe nach, dann wieder von vorn. */
function schleife(z: Platzzustand, platz: Animationsplatz): void {
  const anzahl = platz.bilder ?? 1;
  z.bild += 1;
  if (z.bild >= anzahl) z.bild = 0;
}

/**
 * `ZSANI2`: hin und zurück.
 *
 * Am oberen Ende zählt das Original zweimal zurück (`DEC` `DEC`), am unteren
 * setzt es auf 1 — dadurch wird das Bild an der Umkehr nicht doppelt gezeigt.
 */
function pendel(z: Platzzustand, platz: Animationsplatz): void {
  const anzahl = platz.bilder ?? 1;
  if (!z.rueckwaerts) {
    z.bild += 1;
    if (z.bild >= anzahl) {
      z.bild -= 2;
      z.rueckwaerts = true;
    }
  } else {
    z.bild -= 1;
    if (z.bild < 0) {
      z.bild = 1;
      z.rueckwaerts = false;
    }
  }
}

/** Welches Einzelbild ein Platz gerade zeigt, oder `null` beim Schieben. */
export function bildNummer(z: Platzzustand, platz: Animationsplatz): number | null {
  return platz.erstesBild === null ? null : platz.erstesBild + z.bild;
}

/**
 * Hält einen Kachelstreifen, in dem die bewegten Kacheln fortlaufend
 * erneuert werden. `flaeche` wird an derselben Stelle gezeichnet wie sonst
 * das unveränderte `kacheln.png`.
 */
export class AnimierterZeichensatz {
  readonly flaeche: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly zustaende: Platzzustand[];
  private zeiger = 0;

  constructor(
    private readonly vorlage: CanvasImageSource,
    private readonly einzelbilder: CanvasImageSource,
    private readonly plaetze: readonly Animationsplatz[],
    breite: number,
    hoehe: number,
  ) {
    this.flaeche = document.createElement("canvas");
    this.flaeche.width = breite;
    this.flaeche.height = hoehe;
    const ctx = this.flaeche.getContext("2d");
    if (!ctx) throw new Error("Kein 2D-Kontext für den Zeichensatz");
    this.ctx = ctx;
    this.ctx.drawImage(vorlage, 0, 0);
    this.zustaende = plaetze.map(neuerZustand);
  }

  /** Ein Interrupt: der nächste der 16 Plätze ist an der Reihe. */
  takt(): void {
    const platz = this.plaetze[this.zeiger];
    const zustand = this.zustaende[this.zeiger];
    if (platz && zustand) {
      const ergebnis = zug(zustand, platz);
      if (ergebnis.gezogen) this.male(platz, zustand, ergebnis.bild);
    }
    // Das Original läuft immer über alle 16 Plätze, auch die leeren.
    this.zeiger = (this.zeiger + 1) % 16;
  }

  private male(platz: Animationsplatz, z: Platzzustand, bild: number | null): void {
    const k = KACHELKANTE;
    const x0 = platz.kachel * k;

    this.ctx.clearRect(x0, 0, k, k);
    if (bild !== null) {
      // Schleife und Pendel holen ein fertiges Bild aus dem Vorrat.
      this.ctx.drawImage(this.einzelbilder, bild * k, 0, k, k, x0, 0, k, k);
      return;
    }
    // Schieben: dieselbe Kachel, zyklisch um dx/dy versetzt.
    this.ctx.save();
    this.ctx.beginPath();
    this.ctx.rect(x0, 0, k, k);
    this.ctx.clip();
    for (const vx of [-z.dx, k - z.dx]) {
      for (const vy of [-z.dy, k - z.dy]) {
        this.ctx.drawImage(this.vorlage, x0, 0, k, k, x0 + vx, vy, k, k);
      }
    }
    this.ctx.restore();
  }
}
