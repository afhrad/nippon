import { BIT_UNPASSIERBAR, BIT_VERDECKEND, KACHEL_MASKE, type Weltdaten } from "./typen";

/** Die Weltkarte: 512 × 320 Felder, ein Byte je Feld. */
export class Welt {
  constructor(
    private readonly felder: Uint8Array,
    readonly breite: number,
    readonly hoehe: number,
    readonly daten: Weltdaten,
  ) {}

  static async laden(): Promise<Welt> {
    const [daten, rohdaten] = await Promise.all([
      fetch("daten/welt.json").then((a) => a.json() as Promise<Weltdaten>),
      fetch("daten/weltkarte.bin").then((a) => a.arrayBuffer()),
    ]);
    const felder = new Uint8Array(rohdaten);
    const erwartet = daten.breite * daten.hoehe;
    if (felder.length !== erwartet) {
      throw new Error(`Weltkarte: ${felder.length} Bytes statt ${erwartet}`);
    }
    return new Welt(felder, daten.breite, daten.hoehe, daten);
  }

  /** Rohbyte eines Feldes. Außerhalb der Karte gilt „Void". */
  byteAn(spalte: number, zeile: number): number {
    if (spalte < 0 || zeile < 0 || spalte >= this.breite || zeile >= this.hoehe) {
      return 62 | BIT_UNPASSIERBAR; // Void
    }
    return this.felder[zeile * this.breite + spalte]!;
  }

  kachelAn(spalte: number, zeile: number): number {
    return this.byteAn(spalte, zeile) & KACHEL_MASKE;
  }

  begehbar(spalte: number, zeile: number): boolean {
    return (this.byteAn(spalte, zeile) & BIT_UNPASSIERBAR) === 0;
  }

  verdeckend(spalte: number, zeile: number): boolean {
    return (this.byteAn(spalte, zeile) & BIT_VERDECKEND) !== 0;
  }

  kachelname(spalte: number, zeile: number): string {
    return this.daten.kacheln[this.kachelAn(spalte, zeile)]?.name ?? "?";
  }
}
