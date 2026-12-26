/**
 * Die kleineren Symbolbefehle — `ICON6`, `ICON10`, `ICON13`, `ICON14`,
 * `ICON19` und `ICON20` aus ICONS.asm.
 *
 * Sie haben gemein, daß sie kurz sind und unmittelbar auf die Welt
 * wirken: ein Beutel Gold aufheben, eine Tür entriegeln, sich ducken.
 * Die Rechnung steht hier, die Bedienung in main.ts.
 */
import type { Charakter, Fundstelle } from "./typen";

/** `GOLDSACK EQU 31` — der Beutel auf der Stadtkarte. */
export const GOLDSACK = 31;
/** `GOLDSWZ EQU 1` — was danach dort liegt: blanker Boden. */
export const GOLDSWZ = 1;
/** `WDOOR EQU 13`, `SDOOR EQU 14` — die beiden Shoji-Türen. */
export const WDOOR = 13;
export const SDOOR = 14;
/** `BUDDHA EQU 24` — der Sprite, zu dem man betet. */
export const BUDDHA = 24;
/** `WASSER` — was eine Tür wird, wenn ein Schiff sie öffnet. */
export const WASSER = 0;
/** Das Sperrbit, das `ICON20` aus der Kachel nimmt. */
export const SPERRBIT = 64;

export const HIER_IST_NICHTS = "HIER IST NICHTS";
export const WERT_DES_SCHATZES = "WERT DES SCHATZES:";
export const VERSTECKT = ["IHR VERSUCHT EUCH", "ZU VERSTECKEN"];
export const NICHT_MOEGLICH = "DAS IST NICHT MÖGLICH";
/** Eigene Zutaten, wo das Original nur den Bildschirm umfärbt. */
export const SCHWIMMT = "IHR SCHWIMMT";
export const INFRA_AN = "INFRAVISION AN";
export const INFRA_AUS = "INFRAVISION AUS";

/**
 * `ICON14` — den Beutel aufheben.
 *
 * ```
 * ICON14A LDA #4 / JSR SETVOICE1     ; Klimpern
 *         LDA #GOLDSWZ
 *         STA (ZPA),Y                ; der Beutel verschwindet
 *         LDA RANDOM
 *         AND #63
 *         ADC #10                    ; 10 bis 73 Goldstücke
 * ```
 *
 * Der Beutel ist **weg**, sobald er gehoben ist: Die Kachel wird
 * überschrieben. Der Betrag steht nicht in den Daten, er wird gewürfelt —
 * derselbe Beutel ist beim zweiten Spieldurchgang anders schwer.
 */
export interface Goldfund {
  gefunden: boolean;
  betrag: number;
  text: string[];
}

export function goldHeben(held: Charakter, kachel: number,
                          wuerfel: () => number): Goldfund {
  if ((kachel & 63) !== GOLDSACK) {
    return { gefunden: false, betrag: 0, text: [HIER_IST_NICHTS] };
  }
  const betrag = (wuerfel() & 63) + 10;
  held.gold += betrag;
  return { gefunden: true, betrag, text: [WERT_DES_SCHATZES, `${betrag}`] };
}

/**
 * `ICON20` — die Shoji-Tür entriegeln.
 *
 * ```
 * ICON20  LDX PLRDIR / JSR PLPOSIT
 *         LDA PLRRAM1 / CMP PLRRAM2  ; beide Hälften dieselbe Kachel?
 *         BNE ICON20X
 *         AND #63
 *         CMP #SDOOR / BEQ ICON20A
 *         CMP #WDOOR / BNE ICON20X
 * ICON20A LDA #10 / JSR SETVOICE1    ; der Schlüssel klirrt
 *         DEC KEY                    ; und ist verbraucht
 *         LDA (ZPA),Y
 *         AND #%10111111             ; nur das Sperrbit fällt
 * ```
 *
 * Die Tür **bleibt stehen**, sie verliert allein ihre Sperre: Man sieht
 * weiter eine Tür und geht künftig hindurch. Nur wer zu Schiff kommt,
 * macht Wasser daraus — eine Dschunke paßt durch keine Shoji.
 *
 * `PLRRAM1 = PLRRAM2` verlangt, daß die Figur gerade vor der Tür steht
 * und nicht halb daneben; auf unserem Kachelraster ist das immer so.
 */
export interface Tuerfolge {
  geoeffnet: boolean;
  /** Was nun an der Stelle stehen soll. */
  neueKachel: number;
  text: string[];
}

export function tuerOeffnen(kachel: number, zuSchiff: boolean): Tuerfolge {
  const art = kachel & 63;
  if (art !== WDOOR && art !== SDOOR) {
    return { geoeffnet: false, neueKachel: kachel, text: [NICHT_MOEGLICH] };
  }
  return {
    geoeffnet: true,
    neueKachel: zuSchiff ? WASSER : (kachel & ~SPERRBIT),
    text: [],
  };
}

/**
 * `ICON19` — sich verstecken.
 *
 * `LDA RANDOM / STA HIDEFLG`: Der Merker bekommt **einen Zufallswert**,
 * und gelesen wird allein sein oberstes Bit (`BIT HIDEFLG / BMI`). Das
 * Verstecken gelingt also in der Hälfte der Fälle — und man erfährt
 * nicht, in welcher man ist. Man duckt sich und hofft.
 *
 * Es hält, solange man den Knopf nicht drückt (`JSR WAITSTICK`); danach
 * wird der Merker gelöscht und die Figur wieder sichtbar.
 */
export function versteckGelingt(wuerfel: () => number): boolean {
  return (wuerfel() & 128) !== 0;
}

/**
 * `ICON10` — schwimmen.
 *
 * Es ist derselbe Mechanismus wie beim Durchdringungsspruch, nur ohne
 * Ende: `FREECHR` auf Wasser, `FREECTR` auf 255. Wer an Land geht,
 * verliert die Freigabe (`FREECHK` löscht sie bei jeder anderen Kachel)
 * und muß zum Weiterschwimmen neu ansetzen.
 */
export const SCHWIMM_SCHRITTE = 255;

export function schwimmen(held: Charakter): void {
  held.freiKachel = WASSER;
  held.freiSchritte = SCHWIMM_SCHRITTE;
}

/**
 * `ICON13` — Infravision.
 *
 * Die Routine färbt alle Sprites schwarz und den Hintergrund rot, wartet
 * auf einen Knopfdruck und stellt alles zurück. Die eigentliche Wirkung
 * liegt woanders: `SPRSHADE` prüft `INFRAFLG` und **überspringt die
 * Verschattung**, solange es gesetzt ist.
 *
 * ```
 * SPRSHADE  LDA INFRAFLG
 *           BEQ SPRSHADEE
 *           LDA #0
 *           STA V1+2        ; kein Sprite ist verdeckt
 *           RTS
 * ```
 *
 * Nachts sieht man ohne sie nur, was nah ist. Mit ihr sieht man alles,
 * was da ist — solange man den Knopf hält.
 */
export const INFRA_DAUER_KNOPF = true;

/**
 * `ICON6` — meditieren, und zwar an einem der sechs **Zeitberge**.
 *
 * Der Befehl kostet immer ein Weihrauchstäbchen (`DEC INCENSE`, als
 * erstes und bedingungslos) und tut dann dreierlei, je nachdem, wo man
 * steht: In der Stadt sucht er einen Buddha in der Nähe und geht ins
 * Gespräch, draußen prüft er erst die Schlußbedingung und dann, ob man
 * auf einem Zeitberg steht (`SEARCHEXE` gibt 2 für `DPOSRAM`).
 *
 * Das Entscheidende ist die Datumsprüfung:
 *
 * ```
 * ICON6BA  STX FOUNDVAR
 *          LDA MOUNTAINS
 *          AND ZWEIERPOT,X
 *          BNE ICON6BXB         ; schon geweiht
 *          TXA / ASL / ASL / TAX
 *          LDY #0
 * ICON6BB  LDA ICON6BDAT,X
 *          CMP TAG,Y            ; Tag, Monat, Jahr lo, Jahr hi
 *          BNE ICON6BXA         ; "ZUR FALSCHEN ZEIT"
 * ```
 *
 * **Ein Zeitberg läßt sich nur an einem einzigen Tag weihen**, und der
 * liegt Jahrhunderte zurück oder voraus — 24.12.560, 7.7.777, 1.1.512.
 * Ohne den Spruch *Yukuri*, der die Zeit vorstellt, und die drei Räder
 * aus Stein, die sie setzen, kommt niemand je an diese Tage heran. Die
 * sechs Berge sind damit kein Suchrätsel, sondern ein Zeiträtsel.
 *
 * Der Kommentar der Autoren über der Tabelle — „MONAT UND TAG MINUS 1" —
 * sagt, daß dort 23/11 steht, wo der 24.12. gemeint ist.
 */
export const ZEITBERG_ZAHL = 6;

/**
 * `ICON6BDAT`, mit Tag und Monat schon zurückgerechnet.
 *
 * Die **Orte** stehen nicht hier, sondern in `welt.json` (aus `DP` in
 * `Editor1b/citypos`); hier stehen nur die Daten, die der Quelltext
 * nennt. Die Namen stammen von der Autorentabelle — der Quelltext kennt
 * die Berge nur als Nummern.
 */
export const ZEITBERGE = [
  { name: "Dungeon of Swamp", tag: 24, monat: 12, jahr: 560 },
  { name: "Dungeon of Rocks", tag: 7, monat: 7, jahr: 777 },
  { name: "Dungeon of Light", tag: 8, monat: 4, jahr: 635 },
  { name: "Dungeon of Wood", tag: 25, monat: 5, jahr: 538 },
  { name: "Dungeon of Ice", tag: 1, monat: 1, jahr: 512 },
  { name: "Dungeon of Fire", tag: 31, monat: 12, jahr: 682 },
] as const;

/** `ICON6TXT`, die vier Stücke. */
export const IHR_BETET = ["IHR BETET ..."];
export const FALSCHE_ZEIT = ["IHR SEID AM RICHTIGEN", "ORT ZUR FALSCHEN ZEIT"];
export const BERG_GEWEIHT = ["IHR WEIHT DEN BERG -", "IM TIEFSTEN SÜDEN BE-",
  "GINNT EIN SPROSS DES", "LEBENSBAUMES WIEDER"];
export const SCHON_GEWEIHT = ["IHR BETET ..."];

export type Meditation = "gebet" | "falscheZeit" | "geweiht" | "schonGeweiht";

export interface Meditationsfolge {
  art: Meditation;
  berg: number | null;
  text: string[];
}

/** Welcher Zeitberg liegt hier? Die Orte kommen aus `DP`. */
export function zeitbergAn(orte: readonly (Fundstelle | null)[],
                           spalte: number, zeile: number): number | null {
  for (let i = 0; i < orte.length; i++) {
    const b = orte[i];
    if (b && b.spalte === spalte && b.zeile === zeile) return i;
  }
  return null;
}

export function meditieren(held: Charakter,
                           orte: readonly (Fundstelle | null)[],
                           spalte: number, zeile: number): Meditationsfolge {
  const nr = zeitbergAn(orte, spalte, zeile);
  if (nr === null) return { art: "gebet", berg: null, text: [...IHR_BETET] };
  if ((held.berge & (1 << nr)) !== 0) {
    return { art: "schonGeweiht", berg: nr, text: [...SCHON_GEWEIHT] };
  }
  const b = ZEITBERGE[nr];
  if (!b || held.tag !== b.tag || held.monat !== b.monat
      || held.jahr !== b.jahr) {
    return { art: "falscheZeit", berg: nr, text: [...FALSCHE_ZEIT] };
  }
  held.berge |= 1 << nr;
  return { art: "geweiht", berg: nr, text: [...BERG_GEWEIHT] };
}
