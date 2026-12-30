import type { Opferstatue } from "./statue";
import { Bytekarte } from "./karte";

export interface Person {
  name: string;
  /** Feldkoordinaten in der Stadt (bereits aus halben Feldern umgerechnet). */
  spalte: number;
  zeile: number;
  haendler: boolean;
  laden: number;
  /**
   * Was dieser Händler führt: `FIXPSHOP` oben die Zahl der Waren,
   * `FIXPAANZ3` oben die Stelle, ab der sie in der Liste seines Typs
   * stehen. Kein Händler bietet die ganze Liste an.
   */
  warenzahl: number;
  warenversatz: number;
  /** `FIXPAANZ2` Bit 7: dieser Händler zeigt kein Bild. */
  ohneBild: boolean;
  raetsel: number;
  /** Bitmaske der angenommenen Tonfälle, Bits 0–6. */
  toene: number;
  gestalt: number;
  art: number;
  /** Bewegt sich die Person? FIXPMART Bit 7. */
  beweglich: boolean;
  /**
   * Blickrichtung 0–3, Laufbild 0/1, Rasterdurchläufe bis zum nächsten
   * Job und Wegvorrat — dieselben Felder wie bei einem Gegner, denn das
   * Original führt beide über `SMDAT` und `MESETJOB` (siehe `wandern`).
   */
  richtung?: number;
  bild?: 0 | 1;
  wartet?: number;
  schritte?: number;
  text: string;
  /** FIXPMART Bit 6: an eine einzige Kachelart gebunden, sonst `null`. */
  kachel: number | null;
  /**
   * Die Stichwortfragen aus `FIXPQST` und ihre Antworten aus `FIXPANS`.
   * Bei Händlern ist die eine Frage die Ladenoption und Antwort 1 der
   * Abschied (`ICON3FC`).
   */
  fragen: string[];
  antworten: string[];
  /** Fragenzahl je Rang des Tonfalls — `FIXPAANZ1` bis `3`, untere 3 Bit. */
  fragenzahl: [number, number, number];
  /** Wurde die Person durch einen falschen Ton verschlossen? */
  verschlossen?: boolean;
}

export interface Stadtdaten {
  nr: number;
  name: string;
  region: string;
  startSpalte: number;
  startZeile: number;
  weltSpalte?: number;
  weltZeile?: number;
  /**
   * `CLANDCHR`: die Geländekachel, die in dieser Stadt die Kachel 61
   * ersetzt — die Landschaft ringsum. `null`, wenn die Stadt keine hat;
   * dann bleibt die Kachel das, was sie im Zeichensatz ist: ein Tisch.
   */
  wechselkachel: number | null;
  /**
   * `CFIXTYP` mit gelöschtem Bit 7: die **einzige** Gegnerart, die in
   * dieser Stadt erscheint. `SETENEMY` prüft `LDA FIXENEMY / BPL
   * SETENEMYA` und würfelt dann gar nicht erst. Sechs Städte haben so
   * einen festen Gegner — nachzuschlagen in der **Stadttabelle**, nicht
   * in der der Weltkarte.
   */
  festerGegner: number | null;
  /**
   * Die Bits 5 und 6 von `CFIXTYP`, wenn Bit 7 steht — `SETCENEMY`:
   *
   * | Wert | `SETCENEMY` | Was erscheint |
   * |---|---|---|
   * | 0 | `ORA #8` | nur menschliche Gestalten (Bit 3 gesetzt) |
   * | 1 | `AND #$F7` | nur Ungeheuer (Bit 3 gelöscht) |
   * | 2 | `LDA RANDOM` | alle 32 Arten |
   * | 3 | `SEC` | gar nichts |
   */
  gegnerwahl: number | null;
  /**
   * `CTYPSPD`: wie viele Durchläufe ein frei gewordener Gegnerplatz
   * ruht. `MAPLOADR1` legt es nach `SETJOBSPD`, und `SETETIMER` holt es
   * im Stadtzweig ab. Einunddreißig Städte tragen hier eine 1 —
   * Teijnashi als einzige 100.
   */
  nachruecken: number;
  /**
   * `CFILLCHR`: was jenseits der 64 × 64 Felder zu sehen ist. Die
   * Stadtkarte rollt **nicht** um, anders als die Weltkarte; am Rand
   * füllt diese Kachel den Blick (`MAPOUTFLG` in PROCS.asm).
   */
  fuellkachel: number;
  /** `CSHIPPOS`: wo ein gekauftes Schiff anlegt. 255 = kein Hafen. */
  schiffplatz: [number, number];
  /** `CTAVPOS`: wo man nach der Nacht aufwacht. 255 = keine Taverne. */
  tavernenplatz: [number, number];
  /**
   * `CMFPOS` — das magische Feld dieser Stadt, oder `null`.
   *
   * Drei Bytes: Spalte, Zeile und der Index ins `GPOSRAM`, also durch
   * welches Tor der Weltkarte man wieder herauskommt. Achtzehn der
   * Städte haben eines; die Rückwege bilden ein Netz, kein Paar — Tor 1
   * nimmt sowohl UBAMACHI als auch FUNATABI auf.
   */
  magischesFeld: [number, number, number] | null;
  /** `CBUDDAT` — die Opferstatue, an der sich ein Durchgang öffnet. */
  opferstatue: Opferstatue | null;
  personen: Person[];
}

interface Beschreibung {
  kante: number;
  /** Welche Kachel des Stadtzeichensatzes das Wechselzeichen ist: 61. */
  wechselzeichen: number;
  kacheln: { nr: number; name: string }[];
  /**
   * Der einundvierzigste Ort aus `CPOSRAM` - `MECHKDTB DAT 41,...`.
   * Es gibt nur vierzig Staedte; der letzte Eintrag ist keine, sondern
   * der Schaedel, aus dem man am Ende des Spiels heraustritt. Er liegt
   * in einem der Bloecke, die das Meditieren einwechselt, und ist
   * vorher gar nicht da.
   */
  schaedel: { weltSpalte: number; weltZeile: number } | null;
  staedte: Stadtdaten[];
  tore: { x: number; y: number }[];
  lagenJeGestalt: number;
  artfarben: [number, number, number][];
}

/** Alle 40 Städte mit Karten, Personen und Texten. */
export class Staedte {
  private readonly kachelnamen: string[];

  private constructor(
    private readonly beschreibung: Beschreibung,
    private readonly karten: Uint8Array,
  ) {
    this.kachelnamen = beschreibung.kacheln.map((k) => k.name);
  }

  static async laden(): Promise<Staedte> {
    const [beschreibung, karten] = await Promise.all([
      fetch("daten/staedte.json").then((a) => a.json() as Promise<Beschreibung>),
      fetch("daten/stadtkarten.bin").then((a) => a.arrayBuffer()),
    ]);
    return new Staedte(beschreibung, new Uint8Array(karten));
  }

  get kante(): number { return this.beschreibung.kante; }
  /** Wie viele Kacheln der Stadtzeichensatz hat: 64. */
  get kachelzahl(): number { return this.beschreibung.kacheln.length; }
  get wechselzeichen(): number { return this.beschreibung.wechselzeichen; }
  get lagenJeGestalt(): number { return this.beschreibung.lagenJeGestalt; }
  get alle(): readonly Stadtdaten[] { return this.beschreibung.staedte; }

  /** Wo der Schaedel liegt, sobald der Weg offen ist. */
  get schaedel(): { weltSpalte: number; weltZeile: number } | null {
    return this.beschreibung.schaedel;
  }

  /** Steht die Figur darauf? `CITYLOAD` prueft dafuer `CPX #40`. */
  aufSchaedel(spalte: number, zeile: number): boolean {
    const s = this.beschreibung.schaedel;
    return s !== null && s.weltSpalte === spalte && s.weltZeile === zeile;
  }

  /**
   * Die nächstgelegene Stadt — für die Flöte (`ICON16R2`).
   *
   * Das Original rechnet in `KRAMX`/`KRAMY` die Abstände zu allen
   * Stadtplätzen aus `CPOSRAM` aus und legt die Richtung in `KRAMP` ab.
   * Wir brauchen nur die eine nächste und nehmen das Quadrat des
   * Abstands, weil die Wurzel an der Reihenfolge nichts ändert.
   */
  naechsteStadt(spalte: number, zeile: number): Stadtdaten | undefined {
    let beste: Stadtdaten | undefined;
    let weite = Infinity;
    for (const s of this.alle) {
      if (s.weltSpalte === undefined || s.weltZeile === undefined) continue;
      const ds = s.weltSpalte - spalte;
      const dz = s.weltZeile - zeile;
      const d = ds * ds + dz * dz;
      if (d < weite) { weite = d; beste = s; }
    }
    return beste;
  }

  farbeFuer(art: number): string {
    const f = this.beschreibung.artfarben[art] ?? [255, 255, 255];
    return `rgb(${f[0]},${f[1]},${f[2]})`;
  }

  /** Steht die Figur auf dem Zugang zu einer Stadt? */
  stadtAn(spalte: number, zeile: number): Stadtdaten | undefined {
    return this.beschreibung.staedte.find(
      (s) => s.weltSpalte === spalte && s.weltZeile === zeile,
    );
  }

  karteVon(nr: number): Bytekarte {
    const kante = this.kante;
    const anfang = nr * kante * kante;
    // Außerhalb steht das Füllzeichen der Stadt (CFILLCHR), nicht gesperrt:
    // Wer hinausläuft, verläßt die Stadt (siehe `draussenAn`).
    const stadt = this.beschreibung.staedte[nr];
    return new Bytekarte(
      this.karten.subarray(anfang, anfang + kante * kante),
      kante, kante, this.kachelnamen,
      stadt?.fuellkachel ?? 63,
    );
  }

  /** Personen einer Stadt in Feldkoordinaten. */
  personenVon(nr: number): Person[] {
    const stadt = this.beschreibung.staedte[nr];
    if (!stadt) return [];
    return stadt.personen.map((p) => ({
      ...p,
      spalte: p.spalte >> 1,    // die Daten stehen in halben Feldern
      zeile: p.zeile >> 1,
      // `FIXPERS4C` setzt `SMSTPCTR` auf null: Die Figur würfelt gleich
      // beim ersten Job eine Richtung. Das `wartet` staffelt nur den
      // Aufbruch um höchstens acht Rasterdurchläufe, damit nicht alle
      // im selben Augenblick losgehen.
      richtung: 1, bild: 0 as const, wartet: 1 + (p.spalte & 7),
      schritte: 0,
    }));
  }
}
