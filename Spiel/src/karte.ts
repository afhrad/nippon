import { BIT_UNPASSIERBAR, BIT_VERDECKEND, KACHEL_MASKE } from "./typen";

/** Gemeinsame Sicht auf Welt- und Stadtkarte. */
export interface Karte {
  readonly breite: number;
  readonly hoehe: number;
  byteAn(spalte: number, zeile: number): number;
  kachelAn(spalte: number, zeile: number): number;
  begehbar(spalte: number, zeile: number): boolean;
  verdeckend(spalte: number, zeile: number): boolean;
  kachelname(spalte: number, zeile: number): string;
}

/** Eine Karte aus einem Byte-Feld, ein Byte je Kartenfeld. */
export class Bytekarte implements Karte {
  constructor(
    protected readonly felder: Uint8Array,
    readonly breite: number,
    readonly hoehe: number,
    protected readonly namen: readonly string[],
    /** Außerhalb der Karte: Kachel und ob gesperrt. */
    protected readonly draussen = 62 | BIT_UNPASSIERBAR,
  ) {}

  byteAn(spalte: number, zeile: number): number {
    if (spalte < 0 || zeile < 0 || spalte >= this.breite || zeile >= this.hoehe) {
      return this.draussen;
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
    return this.namen[this.kachelAn(spalte, zeile)] ?? "?";
  }

  /** Liegt das Feld außerhalb? Für Städte: dann verlässt man sie. */
  draussenAn(spalte: number, zeile: number): boolean {
    return spalte < 0 || zeile < 0 || spalte >= this.breite || zeile >= this.hoehe;
  }
}
