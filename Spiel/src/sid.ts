/**
 * Der SID (MOS 6581), so weit Nippon ihn benutzt.
 *
 * **Warum das genau geht:** In beiden Quellbänden steht kein einziger
 * Schreibzugriff auf die Filterregister `SID+21` bis `+23` — `SIDINIT`
 * löscht sie, und niemand setzt sie je. Der analoge Filter ist der eine
 * Teil des Bausteins, der von Chip zu Chip verschieden klingt und den
 * keine Nachbildung trifft. Ohne ihn ist der SID rein digital: drei
 * Oszillatoren mit 24-Bit-Akkumulator, vier Wellenformen, eine Hüllkurve
 * mit festen Raten. Das läßt sich Bit für Bit nachrechnen.
 *
 * Siehe Dokumentation/Klaenge.md.
 */

/** Taktfrequenz des C64 in Europa (PAL). */
export const TAKT_PAL = 985248;

/** Ein Bild des Rasterinterrupts — `SOUND` läuft genau einmal je Bild. */
export const TAKTE_JE_BILD = 19656;

/** Steuerregister, Bit für Bit. */
export const GATE = 0x01;
export const SYNC = 0x02;
export const RING = 0x04;
export const TEST = 0x08;
export const DREIECK = 0x10;
export const SAEGEZAHN = 0x20;
export const RECHTECK = 0x40;
export const RAUSCHEN = 0x80;

/**
 * Die sechzehn Raten der Hüllkurve, in Taktzyklen. Der SID zählt einen
 * 15-Bit-Zähler hoch und tut erst beim Überlauf einen Schritt.
 */
const RATE: readonly number[] = [
  9, 32, 63, 95, 149, 220, 267, 313,
  392, 977, 1954, 3126, 3907, 11720, 19532, 31251,
];

/**
 * Abklingen und Ausklingen laufen **nicht** gleichmäßig: Je tiefer die
 * Hüllkurve steht, desto seltener zählt sie weiter. Daher der krumme,
 * typische Abfall des SID.
 */
function teiler(huellkurve: number): number {
  if (huellkurve > 0x5d) return 1;
  if (huellkurve > 0x36) return 2;
  if (huellkurve > 0x1a) return 4;
  if (huellkurve > 0x0e) return 8;
  if (huellkurve > 0x06) return 16;
  if (huellkurve > 0x00) return 30;
  return 0;        // unten angekommen: der Zähler steht
}

const ANSTIEG = 0, ABFALL = 1, AUSKLANG = 2;

class Stimme {
  /** 24-Bit-Phasenakkumulator. */
  akku = 0;
  /** Rauschen: ein 23-Bit-Schieberegister. */
  lfsr = 0x7fffff;
  frequenz = 0;
  pulsweite = 0;
  steuerung = 0;
  anstieg = 0; abfall = 0; halten = 0; ausklang = 0;

  huellkurve = 0;
  zustand = AUSKLANG;
  ratenzaehler = 0;
  teilerzaehler = 0;
  teilerdauer = 1;
  /** Letzter Stand von Akkubit 19 — daran hängt der Takt des Rauschens. */
  private altesBit19 = 0;

  /** Das Gate-Bit schaltet die Hüllkurve, nicht den Ton. */
  setzeSteuerung(wert: number): void {
    const vorher = this.steuerung;
    this.steuerung = wert & 0xff;
    if ((vorher & GATE) === 0 && (this.steuerung & GATE) !== 0) {
      this.zustand = ANSTIEG;
    } else if ((vorher & GATE) !== 0 && (this.steuerung & GATE) === 0) {
      this.zustand = AUSKLANG;
    }
    // `TEST` hält den Akkumulator an; Nippon nutzt es nicht, aber der
    // Baustein tut es, und es kostet zwei Zeilen.
    if ((this.steuerung & TEST) !== 0) {
      this.akku = 0;
      this.lfsr = 0x7fffff;
    }
  }

  taktOszillator(): void {
    if ((this.steuerung & TEST) !== 0) return;
    this.akku = (this.akku + this.frequenz) & 0xffffff;
    const bit19 = (this.akku >>> 19) & 1;
    if (this.altesBit19 === 0 && bit19 === 1) {
      // `bit22 XOR bit17` wird unten nachgeschoben.
      const neu = ((this.lfsr >>> 22) ^ (this.lfsr >>> 17)) & 1;
      this.lfsr = ((this.lfsr << 1) | neu) & 0x7fffff;
    }
    this.altesBit19 = bit19;
  }

  taktHuellkurve(): void {
    this.ratenzaehler += 1;
    const dauer = RATE[this.zustand === ANSTIEG ? this.anstieg
      : this.zustand === ABFALL ? this.abfall : this.ausklang]!;
    if (this.ratenzaehler < dauer) return;
    this.ratenzaehler = 0;

    if (this.zustand === ANSTIEG) {
      // Der Anstieg läuft gleichmäßig, nur er.
      this.huellkurve = (this.huellkurve + 1) & 0xff;
      if (this.huellkurve === 0xff) {
        this.zustand = ABFALL;
        this.teilerdauer = teiler(this.huellkurve);
        this.teilerzaehler = 0;
      }
      return;
    }

    this.teilerzaehler += 1;
    if (this.teilerdauer === 0 || this.teilerzaehler < this.teilerdauer) return;
    this.teilerzaehler = 0;

    if (this.zustand === ABFALL) {
      const ziel = this.halten * 0x11;    // Halteton: das obere Nibble, mal 17
      if (this.huellkurve !== ziel && this.huellkurve > 0) this.huellkurve -= 1;
    } else if (this.huellkurve > 0) {
      this.huellkurve -= 1;
    }
    this.teilerdauer = teiler(this.huellkurve);
  }

  /** Die Wellenform, zwölf Bit. `quelle` ist der Nachbar für die Ringmodulation. */
  welle(quelle: Stimme): number {
    const art = this.steuerung & 0xf0;
    if (art === 0) return 0;
    if ((art & RAUSCHEN) !== 0) {
      const l = this.lfsr;
      return ((((l >>> 22) & 1) << 7 | ((l >>> 20) & 1) << 6
        | ((l >>> 16) & 1) << 5 | ((l >>> 13) & 1) << 4
        | ((l >>> 11) & 1) << 3 | ((l >>> 7) & 1) << 2
        | ((l >>> 4) & 1) << 1 | ((l >>> 2) & 1)) << 4);
    }
    if ((art & RECHTECK) !== 0) {
      return (this.akku >>> 12) >= this.pulsweite ? 0xfff : 0x000;
    }
    if ((art & SAEGEZAHN) !== 0) return (this.akku >>> 12) & 0xfff;
    // Dreieck. Bei Ringmodulation kommt das oberste Bit vom Nachbarn.
    const oben = ((this.steuerung & RING) !== 0 ? (this.akku ^ quelle.akku)
      : this.akku) & 0x800000;
    return ((oben !== 0 ? ~this.akku : this.akku) >>> 11) & 0xfff;
  }
}

export class Sid {
  readonly stimmen = [new Stimme(), new Stimme(), new Stimme()];
  /** `$D418`: unteres Nibble Lautstärke, Bit 7 schaltet Stimme 3 stumm. */
  lautstaerke = 15;
  dritteStumm = false;

  /** Ein Schreibzugriff auf ein SID-Register, genau wie `STA SID,Y`. */
  schreibe(register: number, wert: number): void {
    const w = wert & 0xff;
    if (register === 24) {
      this.lautstaerke = w & 15;
      this.dritteStumm = (w & 0x80) !== 0;
      return;
    }
    const s = this.stimmen[Math.floor(register / 7)];
    if (!s) return;
    switch (register % 7) {
      case 0: s.frequenz = (s.frequenz & 0xff00) | w; break;
      case 1: s.frequenz = (s.frequenz & 0x00ff) | (w << 8); break;
      case 2: s.pulsweite = (s.pulsweite & 0xf00) | w; break;
      case 3: s.pulsweite = (s.pulsweite & 0x0ff) | ((w & 15) << 8); break;
      case 4: s.setzeSteuerung(w); break;
      case 5: s.anstieg = w >> 4; s.abfall = w & 15; break;
      case 6: s.halten = w >> 4; s.ausklang = w & 15; break;
    }
  }

  /** Summe und Zahl der Takte seit dem letzten Abtastwert. */
  private summe = 0;
  private zahl = 0;

  /** Ein Taktzyklus des Bausteins. */
  takt(): void {
    for (const s of this.stimmen) {
      s.taktOszillator();
      s.taktHuellkurve();
    }
    this.summe += this.ausgang();
    this.zahl += 1;
  }

  /**
   * Ein Abtastwert: der **Mittelwert** über alle Takte seit dem letzten.
   *
   * Das ist keine Glättung aus Bequemlichkeit, sondern notwendig. Der
   * Baustein gibt mit knapp einer Million Werten je Sekunde aus; wer daraus
   * jeden zweiundzwanzigsten herausgreift, faltet alles oberhalb von 22 kHz
   * in den hörbaren Bereich zurück. Beim Rauschen — Schritte, Flügel, Meer,
   * jeder Hieb — ist das hörbar: Der Klang wird zu hell und zu scharf.
   * Gemessen an den Mitschnitten lag der Schwerpunkt des Schrittes ohne
   * Mittelung bei 4445 Hz statt 2686.
   */
  abtastwert(): number {
    const v = this.zahl > 0 ? this.summe / this.zahl : 0;
    this.summe = 0;
    this.zahl = 0;
    return v;
  }

  /** Der Ausgang, als Zahl zwischen −1 und 1. */
  ausgang(): number {
    let summe = 0;
    for (let i = 0; i < 3; i++) {
      if (i === 2 && this.dritteStumm) continue;
      const s = this.stimmen[i]!;
      // Die Ringmodulation holt ihr oberstes Bit von der Stimme davor.
      const quelle = this.stimmen[(i + 2) % 3]!;
      summe += (s.welle(quelle) - 0x800) * s.huellkurve;
    }
    return (summe / (3 * 0x800 * 0xff)) * (this.lautstaerke / 15);
  }
}
