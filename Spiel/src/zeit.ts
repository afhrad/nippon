/**
 * Die Zeitanzeige — Symbol 15, `ICON15` in ICONS.asm.
 *
 * Im Original steht die Zeit **nicht** ständig auf dem Bildschirm. Wer
 * wissen will, wie spät es ist, wählt das Symbol, und der Kalender erscheint
 * in der Schriftrolle: `ICON15` schreibt seine fünf Zeilen durch `PRSTRING`
 * in das Textfenster, nicht in das Statusfeld.
 *
 * Der Text setzt sich aus vier Stücken von `ICN15ATXT` und einem Monatsnamen
 * aus `ICN15BTXT` zusammen. Die Zahlen schreibt `BYTEASC` mit **gelöschtem**
 * Carry dazwischen: dann rückt der Zeiger über die führenden Nullen hinweg,
 * ohne `NPSPALTE` mitzuziehen — die Zahl steht also linksbündig und ohne
 * Nullen. (Mit gesetztem Carry, wie bei `BYTEHEAD` für den Goldstand, wird
 * zusätzlich `NPSPALTE` erhöht, und die Zahl steht rechtsbündig in fünf
 * Stellen. Daher dort `padStart(5)`, hier nicht.)
 */

import type { Charakter } from "./typen";
import type { Todesart } from "./gelaende";

/** Die zwölf Monate zählen im Spiel ab eins, die Tabelle ab null. */
export const MONATE = 12;

export interface Zeitpunkt {
  stunde: number;
  tag: number;
  monat: number;
  jahr: number;
}

/**
 * Die fünf Zeilen, die `ICON15` in die Rolle schreibt.
 *
 * Die Einrückungen stammen Zeichen für Zeichen aus `ICN15ATXT`; die beiden
 * Leerzeichen in „HAT n  TAGE GESEHEN" stehen so im Original.
 */
export function zeitzeilen(z: Zeitpunkt, monatsnamen: readonly string[]): string[] {
  const monat = monatsnamen[(z.monat - 1 + MONATE * 2) % MONATE] ?? "";
  return [
    `    DIE STUNDE ${z.stunde}.`,
    "    DER MONAT DER",
    `     ${monat}`,
    `HAT ${z.tag}  TAGE GESEHEN`,
    `    IM JAHRE ${z.jahr}`,
  ];
}

/**
 * `TIMESET` — die drei Räder aus Stein, Artefakt 4.
 *
 * Man hebt sie nicht auf. `ICON17A` springt bei Artefakt 4 aus dem Suchen
 * heraus (`CPX #4 / JMP TIMESET`), und was folgt, ist der einzige Weg,
 * das Datum zu ändern — und damit der einzige Weg zu den sechs
 * Zeitbergen.
 *
 * ## Der Ablauf
 *
 * Erst der Name, dann eine Rückfrage, dann drei Eingaben in der
 * Reihenfolge **Jahr, Monat, Tag** — `TALKANZ` zählt von 2 auf 0 herunter:
 *
 * ```asm
 * TIMESETIN  LDX #3
 * TIMESTLPA  LDA TAG,X
 *            STA DOORSTAT,X      ; das alte Datum sichern
 *            DEX
 *            BPL TIMESTLPA
 *            LDA #2
 *            STA TALKANZ
 *            LDA JAHR
 *            SEC
 *            SBC AGE
 *            STA TALKSPR         ; das Geburtsjahr
 * ```
 *
 * Das Jahr nimmt vier Stellen (`TIMSETDTA` 9999), der Tag zwei (31), und
 * der Monat wird nicht getippt, sondern mit links und rechts aus den
 * zwölf Tierkreiszeichen gewählt (`TSMONTH`). Eine Null bei Tag oder
 * Monat nimmt das Spiel nicht an: `TIMESETB TAY / BEQ TIMESETD` fragt
 * noch einmal.
 *
 * Sagt man am Ende nein (`WOLLEN`), holt `TIMESTLPB` das alte Datum aus
 * `DOORSTAT` zurück — ein Zwischenspeicher, der sonst Türzustände hält.
 *
 * ## Und dann wird abgerechnet
 *
 * Das Entscheidende steht in den zwölf Zeilen danach:
 *
 * ```asm
 * TIMESETG   LDA JAHR
 *            SEC
 *            SBC TALKSPR         ; neues Jahr minus Geburtsjahr
 *            ...
 *            BCC TIMESETX        ; vor der eigenen Geburt
 *            BNE TIMESETX        ; mehr als 255 Jahre
 *            LDA TALKSPR
 *            CMP #80
 *            BCS TIMESETX        ; achtzig oder älter
 *            STA AGE             ; sonst: so alt ist man jetzt
 * TIMESETX   LDA #5
 *            JMP GAMEEND
 * ```
 *
 * **Das Geburtsjahr bleibt stehen, das Alter rechnet sich neu.** Wer
 * zurückspringt, wird jünger; wer vorspringt, älter. Vor die eigene
 * Geburt oder über die achtzig hinaus zu reisen, endet das Spiel —
 * `GAMEEND #5`, „IHR SEID IM LAUFE DER ZEIT VERSTORBEN."
 *
 * ## Warum das die Zeitberge erreichbar macht
 *
 * Ein Charakter von zwanzig Jahren im Jahr 682 ist 662 geboren und kommt
 * damit nur an die Jahre 662 bis 741 heran. Von den sechs Bergen liegt
 * darin genau einer: Dungeon of Fire, 31.12.682.
 *
 * Die anderen fünf erreicht man nur, indem man **zwischen den Sprüngen
 * sein Alter ändert** — und dafür gibt es im Spiel zwei Mittel:
 *
 * - `TELFAGE`: Jedes Zeittor altert um null bis sieben Jahre, **ohne daß
 *   das Datum vorrückt**. Das schiebt das Geburtsjahr zurück und öffnet
 *   die Vergangenheit.
 * - `SHOP12R3`: Ein Händler verjüngt um zehn Jahre, aber nie unter
 *   zwanzig. Das schiebt das Geburtsjahr vor und öffnet die Zukunft.
 *
 * Damit wird aus einer Rechnung ein Rätsel: Wer nach 538 will, muß erst
 * alt werden, dann springen, dann wieder alt werden, dann wieder
 * springen. Vier Ketten, und jede Kette kostet Lebenszeit.
 */
/** `TIMSETDTA`/`TIMSETDTB` — die Höchstwerte der drei Eingaben. */
export const HOECHSTER_TAG = 31;
export const HOECHSTER_MONAT = 12;
export const HOECHSTES_JAHR = 9999;

/** `AGE` — ab hier ist Schluß, in `PLRAGE` wie in `TIMESET`. */
export const HOECHSTES_ALTER = 80;

/** `TIMSETTXT`, die vier Stücke. */
export const FRAGE_TAG = "TAG  :";
export const FRAGE_MONAT = "MONAT:";
export const FRAGE_JAHR = "JAHR :";
export const SO_SEI_ES = "SO SEI ES";
/**
 * Die Rückfrage vor dem Sprung ist `NORMTXT` Stück 20 — dieselbe, die
 * schon die Ausrüstung stellt. Sie steht dort, nicht noch einmal hier.
 */

/** Der Name aus `ARTEFLIST`, den `TIMESET` zuerst zeigt. */
export const DREI_RAEDER_NAME = "DREI RÄDER AUS STEIN";

export interface Zeitsprung {
  /** Hat der Sprung stattgefunden? */
  gesprungen: boolean;
  /** `GAMEEND #5`, wenn die Rechnung nicht aufgeht. */
  tod: Todesart | null;
  /** Das Alter nach dem Sprung. */
  alter: number;
  text: string[];
}

/**
 * Das Geburtsjahr — `LDA JAHR / SEC / SBC AGE`.
 *
 * Es ist die einzige Größe, die ein Zeitsprung **nicht** ändert, und
 * daran hängt alles Übrige.
 */
export function geburtsjahr(held: Charakter): number {
  return held.jahr - held.alter;
}

/**
 * Welche Jahre erreichbar sind, ohne zu sterben.
 *
 * Nicht im Original — dort rechnet der Spieler selbst, oder er stirbt.
 * Wir brauchen es für die Tests und für das Testmenü.
 */
export function erreichbareJahre(held: Charakter): [number, number] {
  const geburt = geburtsjahr(held);
  return [geburt, geburt + HOECHSTES_ALTER - 1];
}

/**
 * Den Sprung ausführen — `TIMESETG`.
 *
 * Tag und Monat kommen hier **einsbasiert** herein und werden auch so
 * gespeichert. Das Original rechnet an dieser Stelle eins ab
 * (`DEC TAG,X`), weil es intern von null an zählt; wir zählen von eins
 * und haben dafür `ICON6BDAT` einmalig zurückgerechnet. Das Ergebnis ist
 * dasselbe Datum.
 */
export function zeitSprung(held: Charakter, jahr: number, monat: number,
                           tag: number): Zeitsprung {
  const geburt = geburtsjahr(held);
  const neuesAlter = jahr - geburt;
  // `BCC` (vor der Geburt), `BNE` (über 255 Jahre) und `CMP #80 / BCS`
  // laufen alle auf dieselbe Stelle zu.
  if (neuesAlter < 0 || neuesAlter >= HOECHSTES_ALTER) {
    return { gesprungen: false, tod: "zeit", alter: held.alter, text: [] };
  }
  held.jahr = jahr;
  held.monat = monat;
  held.tag = tag;
  held.alter = neuesAlter;
  return { gesprungen: true, tod: null, alter: neuesAlter, text: [SO_SEI_ES] };
}

/**
 * `TELFAGE` — wer sich versetzen läßt, altert.
 *
 * ```asm
 * TELFAGE    LDA RANDOM
 *            AND #7          ; null bis sieben Jahre
 *            CLC
 *            ADC AGE
 *            STA AGE
 *            CMP #80
 *            BCC TELFAGEX
 *            LDA #1
 *            JMP GAMEEND     ; #1: AN ALTERSSCHWÄCHE
 * TELFAGEX   RTS
 * ```
 *
 * **Das Datum rückt dabei nicht vor.** Nur `AGE` wächst — Tag, Monat und
 * Jahr bleiben, wo sie waren. Wer durch ein Tor geht, kommt also im
 * selben Augenblick an und ist doch älter geworden. Genau das macht die
 * Zeitkette möglich: Das Alter ist eine Währung, die man mit den drei
 * Rädern aus Stein (`TIMESET`) wieder in Jahreszahlen tauschen kann.
 *
 * Beide Versetzungsarten rufen es, `TELFIELD` wie `MAGFIELD`.
 */
export const HOECHSTES_TELALTER = 80;
export const TELALTER_SPANNE = 8;

export interface Alterung {
  /** Wieviel Jahre es gekostet hat. */
  jahre: number;
  /** Ab achtzig ist es vorbei. */
  tod: boolean;
}

export function telfage(held: Charakter, wuerfel: () => number): Alterung {
  const jahre = wuerfel() & (TELALTER_SPANNE - 1);
  held.alter += jahre;
  return { jahre, tod: held.alter >= HOECHSTES_TELALTER };
}
