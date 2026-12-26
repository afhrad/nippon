/**
 * Das Statusfeld als Zeichengrafik — so wie im Original.
 *
 * Das Original malt den unteren Bildschirmteil nicht, es **setzt ihn aus
 * Zeichen zusammen**: eine Bildschirmvorlage bei `VRAM3` ($A400), ein eigener
 * Zeichensatz bei `ZSRAM2` ($A800) und ein Farbwert je Position bei
 * `Farbram1` ($9400). Kopf, Hände und Füße der Statusfigur sind Zeichen,
 * keine Sprites; die Sprites tragen allein die Rüstung.
 *
 * Die Schriftrolle dreht sich: `NPRINT23` tauscht bei jedem Zeilenvorschub
 * die Zeichen 64–79 gegen eine von vier Phasen aus. Genau das tut
 * `setzePhase` hier — nicht das Bild wird bewegt, sondern der Zeichensatz.
 */

/** Kantenlänge eines Zeichens. */
export const ZEICHEN = 8;
/** Erstes Zeichen der Schriftrolle; 64–79 tauscht die Animation aus. */
export const ROLLE_ERSTES = 64;
export const ROLLE_ZEICHEN = 16;
export const ROLLE_PHASEN = 4;

export interface Statusfelddaten {
  zeile0: number;
  zeilen: number;
  spalten: number;
  zeichen: number;
  textZeile0: number;
  textZeilen: number;
  textSpalte0: number;
  textSpalten: number;
  vorlage: number[];
  farben: number[];
  palette: number[][];
}

/**
 * Text in die Zeichennummern des Originals übersetzen.
 *
 * 1–26 sind A–Z, 0/27/28/29 die Umlaute und das ß, 32–63 liegen wie in
 * ASCII. Das Leerzeichen **auf der Rolle** ist 32 und ein voller Block: die
 * Schrift ist invers, die Buchstaben sind Aussparungen im Papier.
 */
export function zeichenNummer(c: string): number {
  const sonder: Record<string, number> = {
    "Ä": 0, "Ö": 27, "ß": 28, "Ü": 29, "^": 30,
  };
  if (c in sonder) return sonder[c]!;
  // Typografie, die der Zeichensatz von 1986 nicht kennt, auf das
  // nächstliegende Zeichen bringen. Ohne das fiele ein Gedankenstrich
  // stumm weg und die Zeile sähe aus, als fehle etwas.
  const ersatz: Record<string, string> = {
    "—": "-", "–": "-", "„": '"', "“": '"', "”": '"', "’": "'", "‘": "'",
    "…": ".", "_": "-", "·": ".",
  };
  if (c in ersatz) c = ersatz[c]!;
  const gross = c.toUpperCase();
  if (gross >= "A" && gross <= "Z") return gross.charCodeAt(0) - 64;
  const code = c.charCodeAt(0);
  if (code >= 32 && code <= 63) return code;    // Ziffern und Satzzeichen
  return 32;                                     // alles andere: leer
}

export function alsZeichen(text: string): number[] {
  return [...text].map(zeichenNummer);
}

/** Die beiden Hälften des Figurkopfes im Statusbereich-Zeichensatz. */
export const KOPF_LINKS = 91;
export const KOPF_RECHTS = 92;

/** Farbe des Rollenpapiers (C64 8 = orange), Farbe der Spulen (9 = braun). */
export const PAPIER = 8;
export const SPULE = 9;
/** `NMENUCOL` = 9: in dieser Farbe steht der gewählte Eintrag eines Menüs. */
export const AUSWAHL = 9;

/** Die kleinen Ziffern am Fuß der Rolle: 108–117 sind 0–9. */
export const KLEINE_ZIFFER0 = 108;
export const KLEIN_DOPPELPUNKT = 118;
export const KLEIN_PROZENT = 119;

export function kleineZiffern(text: string): number[] {
  return [...text].map((c) => {
    if (c >= "0" && c <= "9") return KLEINE_ZIFFER0 + (c.charCodeAt(0) - 48);
    if (c === ":") return KLEIN_DOPPELPUNKT;
    if (c === "%") return KLEIN_PROZENT;
    return 36;                                   // leer (schwarz)
  });
}

/**
 * Hält den Zeichensatz in allen 16 Farben vor und zeichnet damit das
 * Statusfeld. Die Rollenphase wird im Zeichensatz getauscht, wie im Original.
 */
export class Statuszeichner {
  /** Der Satz in jeder Farbe: eine Reihe je Farbe, 128 Zeichen breit. */
  private readonly tafel: HTMLCanvasElement;
  private readonly tctx: CanvasRenderingContext2D;
  private phase = -1;

  constructor(
    private readonly satz: CanvasImageSource,
    private readonly phasen: CanvasImageSource,
    readonly daten: Statusfelddaten,
  ) {
    this.tafel = document.createElement("canvas");
    this.tafel.width = daten.zeichen * ZEICHEN;
    this.tafel.height = 16 * ZEICHEN;
    const ctx = this.tafel.getContext("2d");
    if (!ctx) throw new Error("kein 2D-Kontext für den Statuszeichensatz");
    this.tctx = ctx;
    this.baueTafel();
    this.setzePhase(0);
  }

  /**
   * Eine Maske in einer Farbe einfärben.
   *
   * Das geschieht auf einer eigenen Hilfsfläche, **nicht** auf der Tafel:
   * `source-in` wirkt auf die ganze Zeichenfläche, nicht nur auf das
   * gefüllte Rechteck. Färbte man die Farbreihen nacheinander auf der Tafel
   * ein, löschte jede Reihe alle vorher gezeichneten, und übrig bliebe die
   * letzte.
   */
  private eingefaerbt(quelle: CanvasImageSource, qx: number, qy: number,
                      breite: number, farbe: number): HTMLCanvasElement {
    const hilfe = document.createElement("canvas");
    hilfe.width = breite;
    hilfe.height = ZEICHEN;
    const h = hilfe.getContext("2d");
    if (!h) throw new Error("kein 2D-Kontext zum Einfärben");
    h.drawImage(quelle, qx, qy, breite, ZEICHEN, 0, 0, breite, ZEICHEN);
    h.globalCompositeOperation = "source-in";
    const [r, g, b] = this.daten.palette[farbe] ?? [255, 255, 255];
    h.fillStyle = `rgb(${r},${g},${b})`;
    h.fillRect(0, 0, breite, ZEICHEN);
    return hilfe;
  }

  /** Den weißen Satz für jede der 16 Farben einmal einfärben. */
  private baueTafel(): void {
    const breite = this.tafel.width;
    for (let farbe = 0; farbe < 16; farbe++) {
      const reihe = this.eingefaerbt(this.satz, 0, 0, breite, farbe);
      this.tctx.clearRect(0, farbe * ZEICHEN, breite, ZEICHEN);
      this.tctx.drawImage(reihe, 0, farbe * ZEICHEN);
    }
  }

  /**
   * Die Zeichen 64–79 gegen eine Drehphase tauschen — das ist `NPRINT23`.
   * Vier Phasen, zyklisch; die Richtung gibt der Aufrufer vor.
   */
  setzePhase(phase: number): void {
    const p = ((phase % ROLLE_PHASEN) + ROLLE_PHASEN) % ROLLE_PHASEN;
    if (p === this.phase) return;
    this.phase = p;
    const x = ROLLE_ERSTES * ZEICHEN;
    const breite = ROLLE_ZEICHEN * ZEICHEN;
    for (let farbe = 0; farbe < 16; farbe++) {
      const reihe = this.eingefaerbt(this.phasen, 0, p * ZEICHEN, breite, farbe);
      this.tctx.clearRect(x, farbe * ZEICHEN, breite, ZEICHEN);
      this.tctx.drawImage(reihe, x, farbe * ZEICHEN);
    }
  }

  get drehphase(): number {
    return this.phase;
  }

  /** Ein einzelnes Zeichen in einer Farbe setzen. */
  male(c: CanvasRenderingContext2D, nr: number, farbe: number,
       x: number, y: number): void {
    if (nr < 0 || nr >= this.daten.zeichen) return;
    c.drawImage(this.tafel, nr * ZEICHEN, (farbe & 15) * ZEICHEN,
      ZEICHEN, ZEICHEN, x, y, ZEICHEN, ZEICHEN);
  }

  /** Eine Zeichenkette ab Spalte/Zeile der Vorlage setzen. */
  schreibe(c: CanvasRenderingContext2D, nummern: number[],
           spalte: number, zeile: number, farbe: number, oben: number): void {
    nummern.forEach((nr, i) => {
      this.male(c, nr, farbe, (spalte + i) * ZEICHEN,
        oben + (zeile - this.daten.zeile0) * ZEICHEN);
    });
  }

  /** Die Farbe, die die Vorlage für eine Stelle vorsieht. */
  farbeBei(zeile: number, spalte: number): number {
    const i = (zeile - this.daten.zeile0) * this.daten.spalten + spalte;
    return this.daten.farben[i] ?? 1;
  }

  /** Das Zeichen, das die Vorlage an einer Stelle hat. 36 ist leer. */
  zeichenBei(zeile: number, spalte: number): number {
    const i = (zeile - this.daten.zeile0) * this.daten.spalten + spalte;
    return this.daten.vorlage[i] ?? 36;
  }

  /**
   * Die ganze Vorlage: Rolle, Iconkasten, Kopf, Hände, Füße.
   *
   * Der Kopf (Zeichen 91/92) steht dabei richtig: am Original gemessen
   * füllt er die Punkte 122–127, und dort liegt er auch im Foto. Zu tief
   * sassen allein die Rüstungssprites — siehe `FIGUR_HOCH` in bild.ts.
   */
  zeichneVorlage(c: CanvasRenderingContext2D, oben: number): void {
    const { zeilen, spalten, vorlage, farben } = this.daten;
    for (let z = 0; z < zeilen; z++) {
      for (let s = 0; s < spalten; s++) {
        const i = z * spalten + s;
        this.male(c, vorlage[i] ?? 36, farben[i] ?? 1,
          s * ZEICHEN, oben + z * ZEICHEN);
      }
    }
  }

  /**
   * Text in das Fenster der Rolle (Zeile 16–20, Spalte 10–30 — `UPOS` 650
   * und `DPOS` 810). Zu lange Zeilen bricht der Aufrufer um.
   *
   * Das Fenster wird erst geleert: Die Schrift ist **invers**, die Buchstaben
   * sind Aussparungen im Papier. Würde man sie über das Papier der Vorlage
   * malen, schiene es durch jede Lücke und der Text bliebe unlesbar.
   */
  zeichneText(c: CanvasRenderingContext2D, zeilen: string[],
              oben: number, farbe = PAPIER,
              hervor?: { zeile: number; spalte: number; laenge: number }): void {
    const d = this.daten;
    const x = d.textSpalte0 * ZEICHEN;
    const y = oben + (d.textZeile0 - d.zeile0) * ZEICHEN;
    c.save();
    c.fillStyle = "#000";
    c.fillRect(x, y, d.textSpalten * ZEICHEN, d.textZeilen * ZEICHEN);
    c.restore();

    for (let i = 0; i < d.textZeilen; i++) {
      const zeile = (zeilen[i] ?? "").slice(0, d.textSpalten).toUpperCase();
      // Auf volle Breite mit Papier auffüllen, sonst klafft die Rolle.
      const nummern = alsZeichen(zeile.padEnd(d.textSpalten, " "));
      this.schreibe(c, nummern, d.textSpalte0, d.textZeile0 + i, farbe, oben);
      // `NMSELON`: die gewählte Stelle bekommt NMENUCOL statt NPCOL.
      if (hervor && hervor.zeile === i) {
        const von = Math.max(0, hervor.spalte);
        const bis = Math.min(d.textSpalten, hervor.spalte + hervor.laenge);
        if (bis > von) {
          this.schreibe(c, nummern.slice(von, bis), d.textSpalte0 + von,
            d.textZeile0 + i, AUSWAHL, oben);
        }
      }
    }
  }
}
