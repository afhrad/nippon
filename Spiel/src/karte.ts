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
  setzeByte(spalte: number, zeile: number, wert: number): void;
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

  /**
   * Ein Feld überschreiben — `STA (ZPA),Y`.
   *
   * Das Original schreibt in die Kartendaten im Arbeitsspeicher, und was
   * dort steht, ist weg, sobald der Block neu geladen wird. Ein
   * gehobener Goldbeutel bleibt deshalb nur gehoben, solange man in der
   * Gegend bleibt — Speichersparsamkeit von 1986, kein Entwurf. Wir
   * schreiben in dieselbe Karte, die aber nicht nachlädt; bei uns bleibt
   * es also wirklich weg, solange die Stadt offen ist.
   */
  setzeByte(spalte: number, zeile: number, wert: number): void {
    if (spalte < 0 || zeile < 0 || spalte >= this.breite
        || zeile >= this.hoehe) {
      return;
    }
    this.felder[zeile * this.breite + spalte] = wert & 255;
  }

  /** Liegt das Feld außerhalb? Für Städte: dann verlässt man sie. */
  draussenAn(spalte: number, zeile: number): boolean {
    return spalte < 0 || zeile < 0 || spalte >= this.breite || zeile >= this.hoehe;
  }
}
