import { erscheint, GEGNER_PLAETZE, type Gegner, type Kampfdaten, type Zufall } from "./kampf";
import { schrittAnimieren } from "./animation";
import type { Karte } from "./karte";
import type { Charakter, Richtung } from "./typen";
import { FENSTER_SPALTEN, FENSTER_ZEILEN, FIGUR_SPALTE, FIGUR_ZEILE } from "./typen";

/** Nachts ist es von 22 bis 4 Uhr (LIGHTCHK in PROCS.asm). */
export function istNacht(stunde: number): boolean {
  return stunde >= 22 || stunde < 4;
}

const RICHTUNGEN: readonly (readonly [number, number])[] = [
  [0, -1], [0, 1], [-1, 0], [1, 0],
];

/**
 * Verwaltet die höchstens drei Gegner auf dem Bildschirm:
 * Erscheinen, Umherziehen und Angreifen.
 */
export class Gegnerwelt {
  readonly gegner: Gegner[] = [];
  /**
   * `null`: die Uhr des Helden entscheidet über Tag und Nacht. Sonst ist es
   * erzwungen — das Testmenü setzt es, damit man nicht bis 22 Uhr laufen
   * muß, um die Nachtgegner zu sehen.
   */
  nachtErzwungen: boolean | null = null;

  /** Ob gerade Nacht ist — erzwungen oder nach der Uhr. */
  istNachtJetzt(held: Charakter): boolean {
    return this.nachtErzwungen ?? istNacht(held.stunde);
  }

  constructor(private readonly daten: Kampfdaten, private readonly zufall: Zufall) {}

  leeren(): void {
    this.gegner.length = 0;
  }

  /** Ein Versuch, einen Gegner erscheinen zu lassen. */
  erscheinenLassen(karte: Karte, held: Charakter): Gegner | undefined {
    if (this.gegner.length >= GEGNER_PLAETZE) return undefined;

    const art = this.daten.gegner[this.zufall() & 31];
    if (!art) return undefined;
    if (!erscheint(art, held.stufe, this.istNachtJetzt(held), this.zufall)) return undefined;

    const platz = this.freierPlatz(karte, held);
    if (!platz) return undefined;

    const gegner: Gegner = {
      art: art.nr,
      spalte: platz[0],
      zeile: platz[1],
      trefferpunkte: art.trefferpunkte,
      // Nur ein Viertel erscheint feindselig, sofern die Art es nicht immer ist.
      feindlich: art.immerFeindlich || (this.zufall() & 3) === 0,
      richtung: this.zufall() & 3, bild: 0,
      wartet: (this.zufall() & 15) + 1,
    };
    this.gegner.push(gegner);
    return gegner;
  }

  /** Ein freies Feld am Rand des Fensters, nicht direkt neben der Figur. */
  private freierPlatz(karte: Karte, held: Charakter): [number, number] | undefined {
    const links = held.spalte - FIGUR_SPALTE;
    const oben = held.zeile - FIGUR_ZEILE;
    for (let versuch = 0; versuch < 12; versuch++) {
      const x = links + (this.zufall() % FENSTER_SPALTEN);
      const y = oben + (this.zufall() % FENSTER_ZEILEN);
      if (Math.abs(x - held.spalte) <= 2 && Math.abs(y - held.zeile) <= 2) continue;
      if (!karte.begehbar(x, y)) continue;
      if (this.gegner.some((g) => g.spalte === x && g.zeile === y)) continue;
      return [x, y];
    }
    return undefined;
  }

  /** Steht ein Gegner auf diesem Feld? */
  an(spalte: number, zeile: number): Gegner | undefined {
    return this.gegner.find((g) => g.spalte === spalte && g.zeile === zeile);
  }

  entfernen(gegner: Gegner): void {
    const i = this.gegner.indexOf(gegner);
    if (i >= 0) this.gegner.splice(i, 1);
  }

  /** Gegner außerhalb des Fensters verschwinden. */
  aufraeumen(held: Charakter): void {
    const links = held.spalte - FIGUR_SPALTE;
    const oben = held.zeile - FIGUR_ZEILE;
    for (let i = this.gegner.length - 1; i >= 0; i--) {
      const g = this.gegner[i]!;
      if (g.spalte < links - 2 || g.spalte > links + FENSTER_SPALTEN + 1
        || g.zeile < oben - 2 || g.zeile > oben + FENSTER_ZEILEN + 1) {
        this.gegner.splice(i, 1);
      }
    }
  }

  /**
   * Einen Zug aller Gegner ausführen. Liefert die Gegner, die den Spieler
   * erreicht haben. Versteckt sich der Spieler, greift niemand an.
   */
  ziehen(karte: Karte, held: Charakter, versteckt: boolean): Gegner[] {
    const angreifer: Gegner[] = [];
    for (const g of this.gegner) {
      if (--g.wartet > 0) continue;
      g.wartet = (this.zufall() & 15) + 1;

      if (g.feindlich && !versteckt) {
        if (Math.abs(g.spalte - held.spalte) <= 1 && Math.abs(g.zeile - held.zeile) <= 1) {
          angreifer.push(g);
          continue;
        }
      }
      const ziel = g.feindlich && !versteckt
        ? this.zumSpieler(g, held)
        : RICHTUNGEN[this.zufall() & 3]!;
      const x = g.spalte + ziel[0];
      const y = g.zeile + ziel[1];
      g.richtung = richtungAus(ziel);
      if (!karte.begehbar(x, y)) continue;
      if (x === held.spalte && y === held.zeile) continue;
      if (this.gegner.some((a) => a !== g && a.spalte === x && a.zeile === y)) continue;
      g.spalte = x;
      g.zeile = y;
      schrittAnimieren(g);
    }
    return angreifer;
  }

  private zumSpieler(g: Gegner, held: Charakter): readonly [number, number] {
    const dx = Math.sign(held.spalte - g.spalte);
    const dy = Math.sign(held.zeile - g.zeile);
    if (dx !== 0 && (dy === 0 || (this.zufall() & 1) === 0)) return [dx, 0];
    if (dy !== 0) return [0, dy];
    return [dx, 0];
  }
}

/** Bewegungsversatz → Richtungsnummer (0 oben, 1 unten, 2 links, 3 rechts). */
export function richtungAus(versatz: readonly [number, number]): number {
  if (versatz[1] < 0) return 0;
  if (versatz[1] > 0) return 1;
  return versatz[0] < 0 ? 2 : 3;
}

/** Das Feld, auf das die Figur in ihrer Blickrichtung schlägt. */
export function zielfeld(held: Charakter): [number, number] {
  const v: Record<Richtung, [number, number]> = {
    oben: [0, -1], unten: [0, 1], links: [-1, 0], rechts: [1, 0],
  };
  const [dx, dy] = v[held.blick];
  return [held.spalte + dx, held.zeile + dy];
}
