import { erfahrungsrang, erscheint, GEGNER_PLAETZE, type Gegner, type Gegnerart, type Kampfdaten, type Zufall } from "./kampf";
import { SPEER } from "./geschoss";

/** Ein Gegner, der schießt, und wohin — `SETSHOT` samt `TURNENEMY`. */
export interface Schuss {
  gegner: Gegner;
  /** 0 oben, 1 unten, 2 links, 3 rechts. */
  richtung: number;
}

/** Was ein Zug der Gegner hervorbringt. */
export interface Zugfolge {
  /** Wer in Reichweite steht und zuschlägt — `SETHIT`. */
  nah: Gegner[];
  /** Wer aus der Ferne schießt — `SETSHOT`. */
  fern: Schuss[];
}

/** Was die Zauber am Gegnerzug ändern. */
export interface Kampflage {
  /** `FEARFLG` — *Kyofu*: nicht angreifen, sondern fliehen. */
  furcht?: boolean;
  /** `MIRRORFLG` — *Mosha*: der Punkt, auf den sie statt dessen zulaufen. */
  spiegel?: { spalte: number; zeile: number } | null;
}
import { schrittAnimieren } from "./animation";
import type { Karte } from "./karte";
import { feld } from "./halbfeld";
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
 * Wie viele Jobtakte ein Schritt um ein ganzes Feld kostet.
 *
 * `MESETJOBH` setzt `SMBITCTR` auf 7, und `MEJOB0` bis `MEJOB3` rücken
 * das Sprite je Takt um zwei Punkte weiter:
 *
 * ```asm
 * MEJOB0          LDY #0
 *                 DAT $2C       ; BIT ueberspringt das naechste LDY
 * MEJOB1          LDY #1
 *                 DAT $2C
 * MEJOB2          LDY #2
 *                 DAT $2C
 * MEJOB3          LDY #3
 *                 LDA #2        ; zwei Punkte
 *                 JSR SPRMOVE
 *                 BCC MEJOB3A
 * ...
 * MEJOB3A         DEC SMBITCTR,X
 *                 BMI MEJOB4B   ; durch: Job zu Ende
 * ```
 *
 * Von 7 herunter bis unter null sind das acht Takte zu zwei Punkten,
 * also sechzehn Punkte — **ein ganzes Feld je Job**.
 */
export const SCHRITTE_JE_FELD = 8;

/**
 * Wie viele Jobtakte ein Wesen ruht, das nirgends hin kann.
 *
 * `MESETJOBF` setzt `SMSTPCTR` auf 4, `MESETJOBH` setzt `SMBITCTR` auf
 * 7, und `MEJOB4` zählt beides ineinander ab: sieben Takte, dann
 * viermal zwanzig, mit einem Bildwechsel dazwischen.
 *
 * ```asm
 * MEJOB4          DEC SMBITCTR,X
 *                 BNE MEJOB4X
 *                 ...
 * MEJOB4A         DEC SMSTPCTR,X
 * MEJOB4B         BMI STOPJOB
 *                 LDA #20
 *                 STA SMBITCTR,X
 * ```
 */
export const RUHE_TAKTE = 7 + 4 * 20;

/**
 * Wie viele Richtungen ein Wesen je Job durchprobiert — `JOBDIRCTR`.
 *
 * ```asm
 * MESJEXEA        LDA #4
 *                 STA JOBDIRCTR
 * ...
 * MESETJOBE       ...
 *                 INC MOMJOB
 *                 LDA MOMJOB
 *                 AND #3
 *                 STA MOMJOB
 *                 DEC JOBDIRCTR
 *                 BNE MESETJOBC   ; noch einmal, eine Richtung weiter
 * ;
 *                 LDA #4
 *                 STA MOMJOB      ; alle vier versperrt: ruhen
 * ```
 */
export const RICHTUNGSVERSUCHE = 4;

/**
 * Was ein wanderndes Wesen mitbringen muß — Gegner wie Stadtfigur.
 *
 * Das Original führt beide über **dieselbe** Struktur `SMDAT` und
 * dieselbe Routine `MESETJOB`. Eine Stadtfigur bekommt ihre Felder in
 * `FIXPERS4C`, und das ruft am Ende genau die Routine, die auch einen
 * Gegner einrichtet:
 *
 * ```asm
 * FIXPERS4C       ...
 *                 TYA
 *                 STA SMFIXPERS,X
 *                 LDA FIXPMART,Y
 *                 STA MOMMART
 *                 ...
 *                 LDA FIXPTYP,Y
 *                 AND #31
 *                 STA MOMTYP
 *                 JSR SETEPOSIN
 *                 JSR SETENEMYF     ; und hier kommt ESPD ins Spiel
 *                 LDA #0
 *                 STA SMSTPCTR,X    ; gleich beim ersten Job wuerfeln
 * ```
 *
 * `SETENEMYF` holt `LDA ESPD,Y / STA SMSPD,X` — mit `MOMTYP`, also
 * `FIXPTYP AND 31`, als Index. Eine Stadtfigur trägt damit das Tempo
 * **ihrer Gestalt** aus derselben Tabelle wie die Gegner, nur aus der
 * Fassung der Stadtdiskette (`WSPRLOAD` lädt sie bei jedem Ortswechsel
 * neu). Das beantwortet Frage A43.
 */
export interface Wandernd {
  spalte: number;
  zeile: number;
  /** Blickrichtung 0–3, zugleich die Jobnummer (`SMJOBPTR AND 7`). */
  richtung: number;
  bild: 0 | 1;
  /** Rasterdurchläufe bis zum nächsten Job. */
  wartet: number;
  /** Wegvorrat in Feldern — `SMSTPCTR`. */
  schritte: number;
}

/**
 * Einen Bewegungsjob ausführen — `MESETJOBC` bis `MESETJOBF`.
 *
 * `vorgabe` ist die erzwungene Richtung (ein feindliches Wesen läuft zum
 * Spieler, ein verängstigtes von ihm fort); `null` heißt: nach dem
 * Wegvorrat gehen und sonst würfeln. `frei` sagt, ob ein Feld betreten
 * werden darf.
 *
 * Setzt `wartet` auf die Dauer des gesetzten Jobs und liefert, ob ein
 * Schritt zustande kam.
 */
export function wandern(
  w: Wandernd, tempo: number, zufall: Zufall,
  vorgabe: readonly [number, number] | null,
  frei: (spalte: number, zeile: number) => boolean,
): boolean {
  // Ein Bewegungsjob kostet acht Takte, einen je `tempo` Durchläufe.
  w.wartet = SCHRITTE_JE_FELD * tempo;
  if (vorgabe) {
    w.richtung = richtungAus(vorgabe);
  } else if (--w.schritte < 0) {
    // `DEC SMSTPCTR / BPL MESJOBA`: Wer noch Schritte vor sich hat,
    // behält die Richtung. Erst danach wird neu gewürfelt — und zwar
    // eine Strecke von einem bis sechzehn Feldern.
    w.schritte = (zufall() & 15) + 1;
    w.richtung = zufall() & 3;
  }
  // `MESETJOBE`: Ist das Feld versperrt, wird die nächste Richtung
  // probiert, bis zu viermal. Danach ruht das Wesen eine ganze Weile.
  for (let versuch = 0; versuch < RICHTUNGSVERSUCHE; versuch++) {
    const [dx, dy] = RICHTUNGEN[w.richtung & 3] ?? RICHTUNGEN[0]!;
    const x = w.spalte + dx;
    const y = w.zeile + dy;
    if (frei(x, y)) {
      w.spalte = x;
      w.zeile = y;
      schrittAnimieren(w);
      return true;
    }
    w.richtung = (w.richtung + 1) & 3;
  }
  w.wartet = RUHE_TAKTE * tempo;
  w.schritte = 0;
  return false;
}

/**
 * Verwaltet die höchstens drei Gegner auf dem Bildschirm:
 * Erscheinen, Umherziehen und Angreifen.
 */
/**
 * Die unterste Kachelnummer, die fuer Gegner gesperrt ist: VOID (62)
 * und BLANK (63). `SECHRCHK` prueft das als allererstes, noch vor dem
 * Sperrbit, vor dem Fliegen und vor der Gegnerart:
 *
 * ```asm
 * SECHRCHK   STA IC
 *            AND #63
 *            CMP #62
 *            BCC SECHRCHKA   ; kleiner: weiter pruefen
 * SECHRCHKE  LDA #1          ; sonst: gesperrt
 *            RTS
 * ```
 *
 * Das ist keine Doppelung des Sperrbits. In der Weltkarte tragen von
 * 2392 VOID-Feldern nur 214 das Bit; die uebrigen stehen dem Spieler
 * offen - die Bruecke am Ende fuehrt ja ins Nichts hinaus. Gegner
 * haelt allein diese Pruefung heraus.
 */
export const GEGNER_GESPERRT_AB = 62;

/**
 * Darf ein Gegner auf dieses Feld? `SECHRCHK`, auf seinen ersten
 * Schritt eingedampft.
 *
 * Es wird an beiden Stellen gebraucht, an denen das Original es auch
 * ruft: beim Setzen (`SETEPOS`, `JSR SECHRCHK / BNE SETEPOSX`) und bei
 * jedem Schritt (`MESETJOBD`, `JSR SECHRCHK / BEQ MESETJOBG`).
 */
export function gegnerfeld(karte: Karte, spalte: number, zeile: number): boolean {
  if ((karte.byteAn(spalte, zeile) & 63) >= GEGNER_GESPERRT_AB) return false;
  return karte.begehbar(spalte, zeile);
}

/**
 * Was an diesem Ort gilt — `MAPLOADR1` legt es beim Betreten fest.
 *
 * Die Weltkarte und die Städte sind zwei verschiedene Welten, und das
 * Original trennt sie mit einem einzigen Byte, `MAPFLG`. Draußen
 * entscheidet eine Schwellentabelle, drinnen zwei Felder der Stadtdaten.
 */
export interface Ortsregeln {
  /** `MAPFLG`: 1 in der Stadt, 0 draußen. */
  stadt: boolean;
  /**
   * `CFIXTYP` mit gelöschtem Bit 7 — die einzige Art, die hier
   * erscheint. Draußen übernimmt diese Rolle `CURSETYP`, der erste Fluch.
   */
  festerGegner: number | null;
  /** Die Bits 5 und 6 von `CFIXTYP` — siehe `SETCENEMY`. */
  gegnerwahl: number | null;
  /** `CTYPSPD` — wie viele Durchläufe ein leerer Platz ruht. */
  nachruecken: number;
}

/** Draußen: `MAPLOADA` setzt `MAPFLG` auf null und `SETJOBSPD` auf 5. */
export const WELTKARTE: Ortsregeln = {
  stadt: false, festerGegner: null, gegnerwahl: null, nachruecken: 5,
};

/**
 * Welche der 32 Arten in dieser Stadt gezogen werden darf — `SETCENEMY`.
 *
 * ```asm
 * GETETYP         LDA MAPFLG
 *                 BEQ SETMENEMY     ; draußen: die Schwellentabelle
 * ;
 * SETCENEMY       LDA FIXENEMY
 *                 AND #%01100000    ; nur die Bits 5 und 6
 *                 BNE SETCENA
 *                 LDA RANDOM
 *                 ORA #8            ; Bit 3 setzen
 *                 CLC
 *                 RTS
 * SETCENA         CMP #32
 *                 BNE SETCENB
 *                 LDA RANDOM
 *                 AND #$F7          ; Bit 3 loeschen
 *                 CLC
 *                 RTS
 * SETCENB         CMP #64
 *                 BNE SETCENC
 *                 LDA RANDOM        ; alles erlaubt
 *                 CLC
 *                 RTS
 * SETCENC         SEC               ; gar nichts
 *                 RTS
 * ```
 *
 * **Bit 3 der Gegnernummer trennt Menschen von Ungeheuern.** Die Arten
 * 8–15 und 24–31 sind in der Stadttabelle genau die menschlichen
 * Gestalten, die übrigen sechzehn die Ungeheuer. Zwei Befehle wählen
 * damit eine Hälfte der Tabelle, ohne jede Liste.
 *
 * **Jeder Zweig endet mit `CLC`** — in der Stadt gibt es keine
 * Begegnungsschwelle. Was die Begegnungen dort bremst, ist allein
 * `CTYPSPD`.
 *
 * Liefert `null`, wenn hier überhaupt nichts erscheinen darf.
 */
export function stadtart(wahl: number, zufall: Zufall): number | null {
  const wurf = zufall();
  if (wahl === 0) return (wurf | 8) & 31;
  if (wahl === 1) return (wurf & 0xF7) & 31;
  if (wahl === 2) return wurf & 31;
  return null;
}

/**
 * `SETETIMER` auf der Weltkarte — wie lange ein frei gewordener Platz
 * leer bleibt, gezählt in Interrupt-Durchläufen.
 *
 * ```asm
 * SETETIMER  LDA MAPFLG
 *            BEQ SETETIMA      ; Weltkarte?
 *            LDA #1            ; in der Stadt: sofort wieder
 *            STA SMBITCTR,X
 *            LDA SETJOBSPD
 *            STA SMSTPCTR,X
 *            RTS
 * SETETIMA   LDA RANDOM
 *            AND #3
 *            ADC #1            ; SMBITCTR: 1 bis 4
 *            STA SMBITCTR,X
 *            LDA RANDOM
 *            STA SMSTPCTR,X    ; SMSTPCTR: 0 bis 255
 *            RTS
 * ```
 *
 * `SETENEMY` zählt beide verschachtelt herunter:
 *
 * ```asm
 * SETENEMY  DEC SMSTPCTR,X
 *           BNE SETENEMYX     ; noch nicht durch
 *           DEC SMBITCTR,X
 *           BNE SETENEMYX
 * ```
 *
 * **Eine Null kostet am meisten.** `DEC` auf einem Zähler, der schon
 * null ist, macht daraus 255 — der Durchlauf beginnt von vorn. Ein
 * `SMSTPCTR` von 0 wartet also nicht gar nicht, sondern volle 256
 * Schritte, und jede weitere Runde `SMBITCTR` kostet ebenso 256.
 *
 * Das ergibt 1 bis 1024 Schritte, im Mittel gut 500.
 */
export function wartezeit(zufall: Zufall, regeln: Ortsregeln = WELTKARTE): number {
  // In der Stadt ist es viel einfacher: `SMBITCTR` auf eins, `SMSTPCTR`
  // auf `CTYPSPD`. Einunddreißig Städte tragen dort eine 1, und dann
  // wird jeden dritten Durchlauf neu gewürfelt.
  if (regeln.stadt) return Math.max(1, regeln.nachruecken);
  const bit = (zufall() & 3) + 1;
  const stp = zufall() & 255;
  return (stp === 0 ? 256 : stp) + (bit - 1) * 256;
}

export class Gegnerwelt {
  readonly gegner: Gegner[] = [];

  /**
   * Die Zähler der Plätze, die gerade leer sind.
   *
   * Das Original hält drei Sprites für Wesen bereit (`SETSPRPTR` läuft
   * 3 → 2 → 1 → 3), und **jeder trägt seinen eigenen Zähler**. Erst
   * wenn der durch null geht, darf dort etwas Neues erscheinen. Gesetzt
   * wird er, sobald der Platz frei wird — in `SPRITEOFF`, wenn ein
   * Wesen aus dem Bild läuft, und in `ESTOP`, wenn alle abgeräumt
   * werden.
   *
   * Ohne diese Wartezeit füllt sich der Bildschirm sofort wieder auf,
   * und die harmlosen Arten — Fledermaus, Spinne, Mönch, Bauer — haben
   * Schwelle 0 und erscheinen **immer**. Dann steht nach jedem zweiten
   * Schritt ein neues Wesen da.
   *
   * Zahl der Zähler plus Zahl der Wesen ist stets `GEGNER_PLAETZE`.
   */
  private readonly wartet: number[] = [];
  /**
   * `null`: die Uhr des Helden entscheidet über Tag und Nacht. Sonst ist es
   * erzwungen — das Testmenü setzt es, damit man nicht bis 22 Uhr laufen
   * muß, um die Nachtgegner zu sehen.
   */
  nachtErzwungen: boolean | null = null;
  /**
   * Was an diesem Ort gilt. `MAPLOADR1` setzt es beim Betreten, und
   * gleich danach räumt `ESTOP` alles ab — darum hängt `setzeOrt` beides
   * zusammen.
   */
  private regeln: Ortsregeln = WELTKARTE;

  /** Den Ort wechseln: neue Regeln, und alles Dagewesene geht fort. */
  setzeOrt(regeln: Ortsregeln): void {
    this.regeln = regeln;
    this.leeren();
  }

  /**
   * Die Gegnerwerte, die hier gelten.
   *
   * `WSPRLOAD` lädt bei jedem Ortswechsel zwei Blöcke nach `EDATRAM`,
   * und in der Stadt kommen sie von der Stadtdiskette. Acht der 32
   * Plätze sind dort genullt: Jene Gestalten erscheinen, kämpfen aber
   * nicht.
   */
  private arten(): Gegnerart[] {
    return this.regeln.stadt ? this.daten.stadtgegner : this.daten.gegner;
  }

  /** Ob gerade Nacht ist — erzwungen oder nach der Uhr. */
  istNachtJetzt(held: Charakter): boolean {
    return this.nachtErzwungen ?? istNacht(held.stunde);
  }

  constructor(private readonly daten: Kampfdaten,
              private readonly zufall: Zufall) {
    // Die Plätze stehen bereit, aber ohne Wartezeit: Die setzt
    // `leeren`, und das ruft das Spiel an jedem Einstieg in die Welt —
    // beim neuen Spiel, beim Laden und beim Verlassen einer Stadt,
    // genau dort, wo das Original `ESTOP` ruft.
    for (let i = 0; i < GEGNER_PLAETZE; i++) this.wartet.push(0);
  }

  /**
   * `ESTOP`: alles abräumen, und jeder Platz bekommt seine Wartezeit.
   */
  leeren(): void {
    this.gegner.length = 0;
    this.wartet.length = 0;
    for (let i = 0; i < GEGNER_PLAETZE; i++) {
      this.wartet.push(wartezeit(this.zufall, this.regeln));
    }
  }

  /**
   * Die Wesen, wie sie in einen Spielstand gehören (E-037).
   *
   * Abschriften, keine Verweise: Was gespeichert wird, soll sich nicht
   * mehr ändern, wenn das Spiel weiterläuft.
   */
  alsStand(): Gegner[] {
    return this.gegner.map((g) => ({ ...g }));
  }

  /**
   * Die Wesen eines Spielstandes wieder hinstellen.
   *
   * Mehr als `GEGNER_PLAETZE` nimmt das Spiel nicht an - ein Stand von
   * außen koennte beliebig viele mitbringen. Fuer jedes Wesen faellt
   * ein Wartezaehler weg, damit die Rechnung des Originals aufgeht:
   * Zahl der Zaehler plus Zahl der Wesen ist stets `GEGNER_PLAETZE`.
   */
  ausStand(gegner: readonly Gegner[]): void {
    this.leeren();
    for (const g of gegner.slice(0, GEGNER_PLAETZE)) {
      // Ein Stand kann von Hand geändert worden sein: Fehlt `schritte`
      // oder `wartet`, wird es ergänzt, statt mit `NaN` weiterzurechnen.
      // Das ist harmlos — das Wesen zieht dann einmal zu früh los.
      this.gegner.push({
        ...g, bild: g.bild === 1 ? 1 : 0,
        wartet: Number.isFinite(g.wartet) ? g.wartet : 1,
        schritte: Number.isFinite(g.schritte) ? g.schritte : 0,
      });
      this.wartet.pop();
    }
  }

  /**
   * Die Zähler der leeren Plätze weiterlaufen lassen.
   *
   * `dekremente` sagt, wie viele Durchläufe des Originals auf einen
   * unserer Züge gehen. Das Original zählt im Rasterinterrupt, fünfzig
   * Mal je Sekunde, und reicht sie reihum an die drei Plätze weiter —
   * jeder kommt also gut sechzehn Mal je Sekunde an die Reihe.
   */
  takt(dekremente: number): void {
    for (let i = 0; i < this.wartet.length; i++) {
      this.wartet[i] = (this.wartet[i] ?? 0) - dekremente;
    }
  }

  /** Ein Versuch, einen Gegner erscheinen zu lassen. */
  erscheinenLassen(karte: Karte, held: Charakter): Gegner | undefined {
    if (this.gegner.length >= GEGNER_PLAETZE) return undefined;
    // Ein Platz ist nur frei, wenn seine Wartezeit abgelaufen ist.
    const bereit = this.wartet.findIndex((w) => w <= 0);
    if (bereit < 0) return undefined;

    // ```asm
    // SETENEMY  LDA FIXENEMY
    //           BPL SETENEMYA   ; steht einer fest, dann der - ohne Wurf
    //           JSR GETETYP
    // SETENEMYJ BCS SETENEMYC
    // SETENEMYA AND #31
    // ```
    //
    // Der erste Fluch des Rätsels hinterläßt in `CURSETYP` eine
    // Gegnernummer, die `MAPLOADA` nach `FIXENEMY` legt. Von da an wird
    // nicht mehr gewürfelt: Jeder Gegner, der erscheint, ist *dieser*.
    // Darum trifft der Fluch so hart — nicht weil der Verfolger stark
    // ist, sondern weil er der einzige ist.
    // Draußen trägt `FIXENEMY` den Verfolger des ersten Fluchs
    // (`CURSETYP`), drinnen `CFIXTYP` aus den Stadtdaten. **Der Fluch
    // wirkt in der Stadt nicht** — `MAPLOADR1` überschreibt `FIXENEMY`
    // bei jedem Ortswechsel, und `CITYLDIN` legt die Stadtzahl hinein.
    const fest = this.regeln.stadt ? this.regeln.festerGegner
      : (held.fluchTyp < 128 ? held.fluchTyp & 31 : null);
    const arten = this.arten();
    let art: Gegnerart | undefined;
    if (fest !== null) {
      art = arten[fest & 31];
    } else if (this.regeln.stadt) {
      // `SETCENEMY`: kein Wurf gegen eine Schwelle, nur die Frage,
      // aus welcher Hälfte der Tabelle gezogen werden darf.
      const nr = stadtart(this.regeln.gegnerwahl ?? 0, this.zufall);
      if (nr === null) return undefined;
      art = arten[nr];
      // `SETENEMYA` prüft `ECOL` Bit 6 gegen `LIGHTFLG` — das gilt
      // drinnen wie draußen, nur die Schwelle entfällt.
      if (art?.nurNachts && !this.istNachtJetzt(held)) return undefined;
    } else {
      art = arten[this.zufall() & 31];
      // Nicht `held.stufe`: `SETMENEMY` rechnet ohne den Deckel bei neun.
      if (art && !erscheint(art, erfahrungsrang(held.erfahrung),
          this.istNachtJetzt(held), this.zufall)) return undefined;
    }
    if (!art) return undefined;

    const platz = this.freierPlatz(karte, held);
    if (!platz) return undefined;
    // Erst jetzt ist der Platz wirklich verbraucht. Ein Wurf, der an
    // der Schwelle scheitert, kostet ihn nicht — `SETENEMYC` setzt
    // die Zähler dann auf eins, und beim nächsten Durchlauf wird
    // wieder gewürfelt.
    this.wartet.splice(bereit, 1);

    const gegner: Gegner = {
      art: art.nr,
      spalte: platz[0],
      zeile: platz[1],
      trefferpunkte: art.trefferpunkte,
      // **In der Stadt greift niemand an.** `SETENEMYD` überspringt
      // das Angriffsbit, sobald `MAPFLG` gesetzt ist:
      //
      // ```asm
      // SETENEMYD  LDA MAPFLG
      //            BNE SETENEMYF   ; Stadt: Bit 6 gar nicht erst setzen
      //            LDA MOMCOL      ;ANGRIFF
      //            AND #%00100000
      //            BNE SETENEMYE
      //            LDA RANDOM
      //            AND #3
      //            BNE SETENEMYF
      // SETENEMYE  LDA MOMTYP
      //            ORA #64
      // ```
      //
      // Ohne Bit 6 kommt es nie zum Hieb: `MESETJOBC` prüft es mit
      // `BIT MOMTYP / BVC MESETJOBD` und überspringt dann `SETATTACK`.
      // Draußen wird nur ein Viertel feindselig, sofern die Art es nicht
      // immer ist.
      feindlich: !this.regeln.stadt
                 && (art.immerFeindlich || (this.zufall() & 3) === 0),
      richtung: this.zufall() & 3, bild: 0,
      // `SETENEMYF`: `LDA #4 / STA SMSTPCTR,X`, und `SETEPOS` würfelt
      // den ersten Job. Bis er läuft, vergeht ein Bewegungsjob.
      wartet: SCHRITTE_JE_FELD * Math.max(1, art.tempo),
      schritte: 4,
    };
    this.gegner.push(gegner);
    return gegner;
  }

  /** Ein freies Feld am Rand des Fensters, nicht direkt neben der Figur. */
  /**
   * **Niemand erscheint mitten im Bild.** `SETEPOS` würfelt eine der
   * vier Kanten und setzt die Gestalt dorthin — sie läuft herein,
   * statt aus dem Nichts neben dem Spieler aufzutauchen:
   *
   * ```asm
   * SETEPOS   JSR SPRORIGIN
   *           LDA RANDOM
   *           AND #3           ; eine der vier Kanten
   *           STA MOMJOB       ; und zugleich die Laufrichtung
   *           ASL
   *           TAY
   *           LDA SEPOSDAT,Y   ; DAT SETEPOS1,SETEPOS2,SETEPOS3,SETEPOS4
   * ```
   *
   * `SETEPOS1` setzt `SPRZEILE` auf 10 (unten), `SETEPOS2` auf 0
   * (oben), `SETEPOS3` setzt `SPRSPALTE` auf 21 (rechts), `SETEPOS4`
   * auf 0 (links). Die Stelle entlang der Kante kommt aus
   * `RANDOMIZE`, das mit `LDX`=Grenze und `LDY`=Maske einen Wert
   * unter der Grenze liefert: 0–20 längs, 0–9 quer.
   *
   * Daß die Gestalt zugleich ihren Job erbt (`STA MOMJOB`), ist kein
   * Zufall: Job 0–3 sind die vier Laufrichtungen, und die Kante
   * bestimmt, in welche sie hereinkommt.
   */
  private freierPlatz(karte: Karte, held: Charakter): [number, number] | undefined {
    const [hs, hz] = heldenfeld(held);
    const links = hs - FIGUR_SPALTE;
    const oben = hz - FIGUR_ZEILE;
    for (let versuch = 0; versuch < 12; versuch++) {
      let x: number;
      let y: number;
      switch (this.zufall() & 3) {
        case 0:  // SETEPOS1: untere Kante
          y = oben + FENSTER_ZEILEN - 1;
          x = links + (this.zufall() % FENSTER_SPALTEN);
          break;
        case 1:  // SETEPOS2: obere Kante
          y = oben;
          x = links + (this.zufall() % FENSTER_SPALTEN);
          break;
        case 2:  // SETEPOS3: rechte Kante
          x = links + FENSTER_SPALTEN - 1;
          y = oben + (this.zufall() % FENSTER_ZEILEN);
          break;
        default:  // SETEPOS4: linke Kante
          x = links;
          y = oben + (this.zufall() % FENSTER_ZEILEN);
          break;
      }
      if (Math.abs(x - hs) <= 2 && Math.abs(y - hz) <= 2) continue;
      // `SETEPOS`: `JSR SECHRCHK / BNE SETEPOSX` - kein Platz im Nichts.
      if (!gegnerfeld(karte, x, y)) continue;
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
    const [hs, hz] = heldenfeld(held);
    const links = hs - FIGUR_SPALTE;
    const oben = hz - FIGUR_ZEILE;
    for (let i = this.gegner.length - 1; i >= 0; i--) {
      const g = this.gegner[i]!;
      if (g.spalte < links - 2 || g.spalte > links + FENSTER_SPALTEN + 1
        || g.zeile < oben - 2 || g.zeile > oben + FENSTER_ZEILEN + 1) {
        this.gegner.splice(i, 1);
        // `SPRITEOFF` ruft `SETETIMER`: der Platz ruht erst einmal.
        this.wartet.push(wartezeit(this.zufall, this.regeln));
      }
    }
  }

  /**
   * Einen Zug aller Gegner ausführen. Liefert die Gegner, die den Spieler
   * erreicht haben. Versteckt sich der Spieler, greift niemand an.
   */
  /**
   * Ein Zug der Gegner — `SETATTACK` in NIPPON.asm, und damit die
   * Antwort auf die offene Frage A35.
   *
   * Zwei Zauber greifen genau hier ein, und beide tun es mit **einem
   * Byte**:
   *
   * ```asm
   * SETATTACK  LDA JOBDIRCTR
   *            CMP #4
   *            BCC SETATTB
   *            LDA FEARFLG
   *            BNE SETATTA        ; Furcht: gar nicht erst prüfen
   *            LDA MIRRORFLG
   *            JSR SPRBITPOS      ; wo steht das Ziel?
   *            ...
   * SETATTD    ...
   *            EOR FEARFLG        ; Furcht kehrt die Richtung um
   *            STA MOMJOB
   * ```
   *
   * `MIRRORFLG` ist der **Sprite-Index des Ziels** — sonst 0, der
   * Spieler, nach *Mosha* aber 4, das Spiegelbild. Ein einziges Byte
   * lenkt damit alle Gegner auf einen anderen Punkt um.
   *
   * `FEARFLG` wirkt zweimal: Es überspringt die Angriffsprüfung, und das
   * `EOR` am Ende dreht die Bewegungsrichtung. Ein verängstigter Gegner
   * schlägt nicht zu, er läuft fort.
   */
  ziehen(karte: Karte, held: Charakter, versteckt: boolean,
         lage: Kampflage = {}, interrupts = 1): Zugfolge {
    const nah: Gegner[] = [];
    const fern: Schuss[] = [];
    // `MIRRORFLG`: worauf die Gegner zulaufen. Die Gegner rechnen in ganzen
    // Kacheln, die Figur steht womöglich dazwischen (siehe `heldenfeld`).
    const [hs, hz] = heldenfeld(held);
    const ziel_ = lage.spiegel ?? { spalte: hs, zeile: hz };
    for (const g of this.gegner) {
      g.wartet -= interrupts;
      if (g.wartet > 0) continue;
      const art_ = this.daten.gegner[g.art];
      // `MOVENEMY`: `LDA SMSPD,X / AND #7 / STA SMSPDCTR,X`. Eine Null
      // wäre ein Zähler, der nie durch null geht - sie kommt in keiner
      // der beiden Tabellen vor, aber verlassen wollen wir uns nicht darauf.
      const tempo = Math.max(1, art_?.tempo ?? 4);
      const dauer = art_?.angriffsdauer ?? 0;

      const jagt = g.feindlich && !versteckt && !lage.furcht;
      if (jagt) {
        const art = this.angriffsart(g, ziel_);
        if (art === "nah") {
          // `SETHIT` mit `ORA #128`: erst läuft der Zähler von 128+n
          // auf 127, dann noch einmal von n auf null.
          g.wartet = (2 * dauer + 1) * tempo;
          g.schritte = 0;
          // Ein Spiegelbild fängt den Hieb ab: Der Gegner schlägt zu,
          // aber nicht nach dem Spieler.
          if (!lage.spiegel) nah.push(g);
          continue;
        }
        if (art === "fern") {
          // `SETSHOT` lässt das `ORA #128` weg, und `MEJOB5` biegt bei
          // gesetztem Bit 7 in `SMCOL+4` gleich nach `MEJOB5B` ab: Das
          // Geschoss fliegt weiter, der Schütze ist nur halb so lange
          // gebunden.
          g.wartet = Math.max(1, dauer * tempo);
          g.schritte = 0;
          const richtung = dreheZu(g, ziel_);
          g.richtung = richtung;
          if (!lage.spiegel) fern.push({ gegner: g, richtung });
          continue;
        }
      }
      const vorgabe = jagt
        ? this.zumSpieler(g, ziel_)
        : lage.furcht && g.feindlich
          ? this.vomSpieler(g, held)
          : null;
      // `KOLLIS2`: In der Stadt setzt eine Berührung Bit 5 in `SMTYP`,
      // und `MOVENEMY` läßt die Figur dann stehen. Draußen käme hier
      // statt dessen der Hieb (`KOLL1EXE` mit `GETHIT`).
      if (this.regeln.stadt && beruehrtFigur(g.spalte, g.zeile, held)) {
        continue;
      }
      // `MESETJOBD`: `JSR SECHRCHK / BEQ MESETJOBG` - und auch nicht
      // hineinlaufen; wer es versucht, bleibt stehen (`MESETJOBE`).
      wandern(g, tempo, this.zufall, vorgabe, (x, y) =>
        gegnerfeld(karte, x, y)
        && !(x === feld(held.halbSpalte) && y === feld(held.halbZeile))
        && !this.gegner.some((a) => a !== g && a.spalte === x && a.zeile === y));
    }
    return { nah, fern };
  }

  /**
   * Was ein Gegner tut, wenn er den Spieler sieht — `ATTACKCHK`.
   *
   * ```asm
   * ATTACKCHK       LDA #1
   *                 STA SHOTJOB
   *                 LDA ISATTPOSY
   *                 BNE ATTCKCHKA
   *                 LDA ISATTPOSX
   *                 CMP #255          ; eine Kachel links
   *                 BEQ SETHIT
   *                 CMP #1            ; eine Kachel rechts
   *                 BEQ SETHIT
   *                 JMP SETSHOT       ; weiter weg: schießen
   * ;
   * ATTCKCHKA       DEC SHOTJOB
   *                 LDA ISATTPOSX
   *                 BNE ATTCKCHKX     ; schräg: gar nichts
   * ```
   *
   * **Diagonal greift niemand an.** Das ist nicht eigens programmiert,
   * sondern fällt aus der Prüfung: Steht der Spieler weder in derselben
   * Zeile noch in derselben Spalte, laufen beide Zweige ins Leere. Wer
   * sich schräg hält, ist sicher.
   */
  private angriffsart(g: Gegner, ziel: { spalte: number; zeile: number }):
      "nah" | "fern" | null {
    const dx = ziel.spalte - g.spalte;
    const dy = ziel.zeile - g.zeile;
    if (dy !== 0 && dx !== 0) return null;
    if (dx === 0 && dy === 0) return null;
    if (Math.abs(dx) === 1 || Math.abs(dy) === 1) return "nah";
    return this.darfSchiessen(g) ? "fern" : null;
  }

  /**
   * Ob ein Schuß zustande kommt — `SETSHOT`.
   *
   * ```asm
   * SETSHOT         LDA RANDOM
   *                 BMI ATTCKCHKX     ; in der Hälfte der Fälle: nichts
   *                 LDA SMWEAPON,X
   *                 AND #31
   *                 CMP #8
   *                 BEQ SETSHOTB      ; der Speer darf
   *                 TAY
   *                 LDA SHOTCOL,Y
   *                 BPL ATTCKCHKX     ; keine Fernwaffe: nichts
   * ```
   *
   * Ein Gegner mit Nahkampfwaffe kann also **überhaupt nicht** auf
   * Entfernung angreifen, und wer eine Fernwaffe führt, entscheidet je
   * Zug mit eins zu zwei.
   */
  private darfSchiessen(g: Gegner): boolean {
    if (this.zufall() & 128) return false;
    const art = this.daten.gegner[g.art];
    if (!art) return false;
    const waffe = this.daten.waffen[art.waffe];
    return !!waffe && (waffe.fernwaffe || waffe.nr === SPEER);
  }

  /** `EOR FEARFLG` auf `MOMJOB`: dieselbe Rechnung, andere Richtung. */
  private vomSpieler(g: Gegner, held: Charakter): readonly [number, number] {
    const [hs, hz] = heldenfeld(held);
    const [dx, dy] = this.zumSpieler(g, { spalte: hs, zeile: hz });
    return [-dx, -dy] as const;
  }

  private zumSpieler(g: Gegner, held: { spalte: number; zeile: number }):
      readonly [number, number] {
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

/**
 * Wohin ein Gegner sich zum Schuß dreht — `TURNENEMY`.
 *
 * ```asm
 * TURNENEMY       LDY SHOTJOB        ; 0 senkrecht, 1 waagerecht
 *                 ASL SHOTJOB        ; also 0 oder 2
 *                 LDA ISATTPOSY,Y
 *                 BMI TURNENA
 *                 INC SHOTJOB        ; nach unten oder nach rechts
 * ```
 *
 * Aus zwei Bits wird die Richtung: senkrecht gibt 0 oder 1, waagerecht
 * 2 oder 3 — genau die Zählung, die auch `richtungAus` benutzt.
 */
export function dreheZu(g: { spalte: number; zeile: number },
                        ziel: { spalte: number; zeile: number }): number {
  if (ziel.zeile !== g.zeile) return ziel.zeile < g.zeile ? 0 : 1;
  return ziel.spalte < g.spalte ? 2 : 3;
}

/** Das Feld, auf das die Figur in ihrer Blickrichtung schlägt. */
export function zielfeld(held: Charakter): [number, number] {
  const v: Record<Richtung, [number, number]> = {
    oben: [0, -1], unten: [0, 1], links: [-1, 0], rechts: [1, 0],
  };
  const [dx, dy] = v[held.blick];
  // `PLRHITB` rechnet `(MAPCX128 + ATTACKSPA) >> 1`: Das Geschoß fliegt im
  // Kachelraster. Steht die Figur zwischen zwei Kacheln, schlägt sie von
  // der linken aus — `LSR` rundet ab.
  const [hs, hz] = heldenfeld(held);
  return [hs + dx, hz + dy];
}

/**
 * Die Figur als **ganze Kachel** — für alles, was im Kachelraster sitzt.
 *
 * Gegner und Stadtleute stehen auf geraden Halbstellen: `SPRORIGIN` rundet
 * den Sprite-Ursprung mit `AND #254` ab, und `FIXPERS` rechnet seine
 * Versätze mit `ASL`, also in geraden Schritten. Die Figur selbst darf
 * dazwischenstehen; dann gleicht `SETEPOSIN` die Darstellung um acht
 * Punkte aus (siehe halbfeld.ts).
 */
export function heldenfeld(held: Charakter): [number, number] {
  return [feld(held.halbSpalte), feld(held.halbZeile)];
}

/**
 * Ob eine Figur den Spieler berührt — die Sprite-Kollision des VIC.
 *
 * In der Stadt bleibt eine berührte Figur **stehen**, statt daß
 * gekämpft wird. `KOLLISION` verzweigt dafür nach `MAPFLG`:
 *
 * ```asm
 * KOLLISION  LDA SPRKOLFLG
 *            BEQ KOLLIS1X
 *            LDA SPRKOLVAR
 *            STA A
 *            LDX MAPFLG
 *            BNE KOLLIS2      ; Stadt
 * KOLLIS1    ...              ; draußen: JSR KOLL1EXE -> JSR GETHIT
 * KOLLIS2    ...
 *            ORA #%00100000   ; Bit 5 setzen
 *            DAT $2C
 * KOLLIS2B   AND #%11011111   ; oder löschen
 *            STA SMTYP,X
 * ```
 *
 * Draußen schlägt `KOLL1EXE` mit `GETHIT` zu; drinnen wird nur Bit 5
 * von `SMTYP` gesetzt — und `MOVENEMY` überspringt eine solche Figur:
 * `LDA SMTYP,X / AND #%00100000 / BNE MOVENEMYB`.
 *
 * Ein Sprite ist 16 Punkte breit. Die Figur steht im ganzen Raster, der
 * Spieler in **halben** Feldern; die Sprites überlappen also auch dann,
 * wenn er nur halb auf dem Nachbarfeld steht.
 */
export function beruehrtFigur(spalte: number, zeile: number,
                              held: Charakter): boolean {
  return Math.abs(spalte * 2 - held.halbSpalte) < 2
      && Math.abs(zeile * 2 - held.halbZeile) < 2;
}
