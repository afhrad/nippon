/**
 * Das Rätselsystem — `SHOP14`.
 *
 * **Der zentrale Fortschrittsmechanismus.** Es ist der einzige Weg, die
 * Höchstwerte des Charakters zu steigern, und damit die Voraussetzung
 * für alles andere: Wer nie ein Rätsel löst, bleibt bei den Werten, mit
 * denen er angefangen hat.
 *
 * Rätselsteller sind Buddhastatuen in sechzehn Städten (Händlertyp 14).
 * Jede stellt genau ein Rätsel, und `RIDDLES` merkt sich mit sechzehn
 * Bits, welche gelöst sind:
 *
 * ```asm
 * SHOP14IN  LDY TALKPERS
 *           LDA FIXPSHOP,Y
 *           LSR / LSR / LSR / LSR   ; die Nummer steht im oberen Nibble
 *           LDX #0
 *           CMP #8
 *           BCC SHOP14A
 *           INX                     ; ab acht ins zweite Byte
 *           AND #7
 * SHOP14A   TAY
 *           LDA ZWEIERPOT,Y
 *           AND RIDDLES,X
 *           BEQ SHOP14B             ; noch offen
 *           ...                     ; sonst: schon gelöst
 * ```
 */
import type { Charakter } from "./typen";
import { STAERKETRANK } from "./held";

/** Index der Stärke in `MOMABIL` — die 0, nicht die Bitmaske `STR`. */
export const STAERKE = 0;

/** `SHOP14TXT`, die vier Antworten der Statue. */
export const SCHON_GELOEST = ["IHR HABT MEIN RÄTSEL", "BEREITS GELÖST,",
  "TOSHIRO !"];
export const GESEGNET = ["ICH SEGNE EUCH,", "TOSHIRO ! DIE",
  "RICHTIGE ANTWORT WAR:"];
export const VERFLUCHT = ["FLUCH ÜBER EUCH !", "DAS WAR FALSCH !!"];
export const FEIGLING = ["FEIGLING !"];

/** `AHEADTXT` — die Kopfzeile über den vier Antworten. */
export const ANTWORTKOPF = "WIE LAUTET DIE ANTWORT ?";

export interface Raetsel {
  nr: number;
  stadt: string;
  /** Index in `MOMABIL`: 0 Stärke, 1 Geschick, 2 Gesundheit, 4 Weisheit. */
  wert: number;
  frage: string;
  antworten: string[];
  richtig: number;
}

/** Ist dieses Rätsel schon gelöst? `AND RIDDLES,X` */
export function geloest(held: Charakter, nr: number): boolean {
  return (held.raetsel & (1 << nr)) !== 0;
}

/**
 * Die Staffelung der Höchstwerte — das Herz des Systems.
 *
 * ```asm
 * SHOP14DA  LDY #12
 *           LDA MAXABIL,X
 *           CMP #12 / BCC SHOP14D
 *           LDY #24
 *           CMP #24 / BCC SHOP14D
 *           LDY #36
 *           CMP #36 / BCC SHOP14D
 *           LDY #47
 * SHOP14D   TYA
 *           STA MAXABIL,X
 *           STA MOMABIL,X
 * ```
 *
 * Nicht „plus soundso viel", sondern **auf die nächste Stufe**: 12, 24,
 * 36, 47. Wer mit 8 anfängt, steht nach einem Rätsel auf 12, nach dem
 * zweiten auf 24. Vier Rätsel je Fähigkeit genügen, mehr bringen nichts.
 *
 * Und der Lohn ist doppelt: `STA MAXABIL,X` **und** `STA MOMABIL,X` —
 * der Höchstwert steigt, und der aktuelle Wert springt gleich mit
 * hinauf. Man geht geheilt aus dem Rätsel.
 *
 * Die 47 ist kein Tippfehler: Der Balken reicht bis 48, die Staffel
 * endet eins darunter.
 */
export const STUFEN = [12, 24, 36, 47];

export function naechsteStufe(jetzt: number): number {
  for (const s of STUFEN) if (jetzt < s) return s;
  return STUFEN[STUFEN.length - 1]!;
}

/** Was aus einer Begegnung mit der Statue wird. */
export type Rateschluss =
  | { art: "schonGeloest"; text: string[] }
  | { art: "feige"; text: string[] }
  | { art: "richtig"; text: string[]; wert: number; neu: number }
  | { art: "falsch"; text: string[] };

/**
 * Die Antwort auswerten — `SHOP14F`.
 *
 * ```asm
 * SHOP14F   TAX
 *           LDA SHOPRAM,X
 *           BEQ SHOP14E      ; FALSCH
 *           LDA #1           ; RICHTIG
 * ```
 *
 * Eine falsche Antwort ist endgültig: Das Rätsel bleibt ungelöst, und
 * die Statue verflucht. Nur das Weggehen (`CMP #4 / BCC SHOP14F`, also
 * die Schlußzeile) bleibt folgenlos — außer dem „FEIGLING !".
 */
export function antworten(held: Charakter, r: Raetsel,
                          gewaehlt: number | null): Rateschluss {
  if (geloest(held, r.nr)) {
    return { art: "schonGeloest", text: SCHON_GELOEST };
  }
  if (gewaehlt === null) return { art: "feige", text: FEIGLING };
  if (gewaehlt !== r.richtig) return { art: "falsch", text: VERFLUCHT };

  const werte: (keyof Charakter)[] = ["maxStr", "maxBew", "maxGes",
    "maxTre", "maxWit"];
  const jetzige: (keyof Charakter)[] = ["str", "bew", "ges", "tre", "wit"];
  const hoch = werte[r.wert];
  const jetzt = jetzige[r.wert];
  if (!hoch || !jetzt) return { art: "falsch", text: VERFLUCHT };

  trankBeenden(held, r.wert);
  const neu = naechsteStufe(held[hoch] as number);
  (held as unknown as Record<string, number>)[hoch] = neu;
  (held as unknown as Record<string, number>)[jetzt] = neu;
  held.raetsel |= 1 << r.nr;
  return {
    art: "richtig",
    text: [...GESEGNET, r.antworten[r.richtig] ?? ""],
    wert: r.wert, neu,
  };
}

/**
 * Einen laufenden Stärketrank beenden, bevor der Höchstwert steigt
 * (E-038).
 *
 * Das Original hat den Sonderfall, trifft aber die falsche Fähigkeit:
 *
 * ```asm
 * LDX SHOPRAM+4      ; Index: 0 = Staerke
 * CPX #STR           ; STR ist eine Bitmaske mit dem Wert 1
 * BNE SHOP14DA       ; also wird gegen Index 1 = Geschick geprueft
 * LDA TEMPSTR
 * BEQ SHOP14DA       ; laeuft gar keiner
 * LDA #0 / STA TEMPSTR
 * LDA OLDSTR / STA MOMSTR / STA MAXSTR
 * ```
 *
 * Index gegen Bitmaske — vom Autor als Verwechslung bestätigt (A34).
 * Ohne die Behebung verpufft ein Stärke-Rätsel vollständig: Während
 * des Tranks steht `MAXSTR` auf 48, die Staffel springt deshalb gleich
 * auf 47, und zwölf Stunden später holt `PLRTSTR` den alten Wert
 * zurück. Das Rätsel ist verbraucht, der Gewinn fort.
 *
 * Wir prüfen darum auf **Stärke**, und nur darauf: Ein Trank, den das
 * Rätsel nichts angeht, läuft weiter.
 */
function trankBeenden(held: Charakter, wert: number): void {
  if (wert !== STAERKE) return;
  if (held.staerkeZaehler === 0) return;
  held.staerkeZaehler = 0;
  held.maxStr = held.alteMaxStr;
  held.str = held.alteMaxStr;
  held.waren[STAERKETRANK] = 0;
}

/**
 * `SHOP14E` — der Fluch für eine falsche Antwort.
 *
 * ```asm
 * SHOP14EA  LDA RANDOM
 *           AND #3
 *           TAX
 *           LDA ZWEIERPOT,X
 *           AND CURSES
 *           BNE SHOP14EA      ; schon getragen? nochmal würfeln
 *           ...
 *           ORA CURSES
 *           STA CURSES
 * ```
 *
 * Es wird so lange gewürfelt, bis ein **noch freier** Fluch fällt. Trägt
 * man schon alle vier (`AND #15 / CMP #15`), geschieht nichts mehr —
 * sonst drehte sich die Schleife ewig.
 */
export const ALLE_FLUECHE = 15;

export function verfluchen(held: Charakter, wuerfel: () => number): number {
  if ((held.fluch & ALLE_FLUECHE) === ALLE_FLUECHE) return -1;
  for (let versuch = 0; versuch < 100; versuch++) {
    const nr = wuerfel() & 3;
    if ((held.fluch & (1 << nr)) !== 0) continue;
    held.fluch |= 1 << nr;
    return nr;
  }
  return -1;
}

/**
 * `SHP14R0DT` — welcher Gegner einen verfolgt, wenn der erste Fluch trifft.
 *
 * ```asm
 * SHOP14R0  LDX LEVEL
 *           CPX #4
 *           BCC SHOP14R0A
 *           LDX #3
 * SHOP14R0A LDA SHP14R0DT,X
 *           STA CURSETYP
 * SHP14R0DT DAT 18,22,24,27
 * ```
 *
 * Riesen, Behemoth, Harpie, Tatsu — vier Gegner mit so hoher Schwelle,
 * daß man ihnen sonst kaum begegnet. Welcher es wird, entscheidet der
 * **Stand**: ETA bekommt die Riesen, AKINDO den Behemoth, ARTISAN die
 * Harpie, und ab GAKUSHO ist es immer der Tatsu.
 *
 * Darin liegt eine stille Ironie des Originals. Der Stand ist sonst nur
 * ein Titel — er bringt keine Vorteile, verbilligt nichts, öffnet keine
 * Tür. Seine einzige Wirkung im ganzen Programm ist diese: **Wer weiter
 * gekommen ist, wird schlimmer bestraft.**
 */
export const FLUCHGEGNER = [18, 22, 24, 27] as const;

/** Der Verfolger zu einem Stand — ab dem vierten bleibt es der Tatsu. */
export function fluchgegner(stand: number): number {
  return FLUCHGEGNER[Math.min(3, Math.max(0, stand))]!;
}
