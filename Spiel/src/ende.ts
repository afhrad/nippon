/**
 * Das Ende des Spiels — `ICON6C` und `ENDLOAD`.
 *
 * Nippon kennt kein Ungeheuer, das man erschlägt. Es endet, wie es
 * angefangen hat: zwischen zwei Statuen. Wer alles gelöst hat, tritt
 * durch den Schädel am anderen Ufer und kehrt heim.
 *
 * Der Weg dorthin hat zwei Tore. Das erste ist eine Meditation an einer
 * ganz bestimmten Stelle, das zweite die Schlußkarte selbst.
 */
import type { Charakter } from "./typen";
import { istNacht } from "./gegnerwelt";

/**
 * Das Artefakt, ohne das man den Weg nicht findet: **die Inschrift**.
 *
 * ```asm
 * ICON6CA    LDA ARTEFAKTS+1
 *            AND #%00000010
 *            BEQ ICON6CX
 * ```
 *
 * `ARTEFAKTS` ist zwei Byte breit, das zweite Bit des oberen steht
 * also für das zehnte Artefakt — in `ARTEFLIST` ist das
 * „EINE INSCHRIFT".
 */
export const INSCHRIFT = 9;

/** Sechs Zeitberge, und alle müssen geweiht sein — `MOUNTAINS AND 63`. */
export const ALLE_BERGE = 63;

/** Sechzehn Rätsel, zwei Byte — `RIDDLES AND RIDDLES+1 CMP #255`. */
export const ALLE_RAETSEL = 0xFFFF;

/**
 * Wo meditiert werden muß — `I6CEXEDAT`.
 *
 * ```asm
 *            JSR MAPPOS
 *            LDX #3
 * ICON6CB    LDA PLRPOSX,X
 *            CMP I6CEXEDAT,X
 *            BNE ICON6CX
 *            DEX
 *            BPL ICON6CB
 *
 * I6CEXEDAT  DAT 584,1014
 * ```
 *
 * Die beiden Zahlen sind **nicht** Spalte und Zeile in Kacheln.
 * `PLRPOSX` und `PLRPOSY` sind je zwei Byte breit, und `MAPPOS`
 * rechnet sie in **halben Feldern** aus:
 *
 * ```asm
 * MAPPOSA    LDA #32
 *            LDY MAPSPALTE
 *            JSR MULT8BIT
 *            ORA MAPCX32
 *            CLC
 *            ADC ATTACKSPA      ; und das zaehlt in halben Feldern
 *            STA PLRPOSX
 * ```
 *
 * Also 584 geteilt durch zwei ist Spalte 292, und 1014 geteilt durch
 * zwei ist Zeile 507 — beides knapp innerhalb der 320 × 512 Kacheln
 * der Weltkarte. Dort steht, mitten in Hügeln, eine **Schule**.
 */
export const ORT_DER_MEDITATION = { spalte: 292, zeile: 507 };

/** Ein Feld sind zwei Schritte: `ATTACKSPA` zählt in halben Feldern. */
export const HALBE_FELDER = 2;

/**
 * Die drei Kartenbloecke, die das Meditieren einwechselt.
 *
 * **Es wird keine neue Karte geladen.** `ICON6CEXE` setzt `ENDFLG` und
 * ruft dann `GETMAP` - dieselbe Weltkarte wie zuvor. Den Unterschied
 * macht `EBLCKCHK`, das im Kartenlader sitzt und die Spur-und-Sektor-
 * Angabe umbiegt, sobald `ENDFLG` steht:
 *
 * ```asm
 * EBLCKCHK   LDA ENDFLG
 *            BEQ EBLCKCHKX      ; nicht gesetzt: nichts aendern
 *            LDX #2
 *            LDA NTRACK
 * EBLCKCHKA  CMP ETRACK,X       ; ist es einer der drei Bloecke?
 *            BEQ EBLCKCHKB
 *            DEX
 *            BPL EBLCKCHKA
 *            RTS
 * EBLCKCHKB  LDA NSECTOR
 *            CMP ESECTOR,X
 *            BNE EBLCKCHKX
 *            LDA #34
 *            STA NTRACK         ; dann stattdessen Spur 34
 *            LDA CHGSECTOR,X
 *            STA NSECTOR
 *
 * ETRACK     DAT 31,32,33
 * ESECTOR    DAT 1,4,7
 * CHGSECTOR  DAT 10,11,12
 * ```
 *
 * Die drei Bloecke liegen uebereinander in der rechten unteren Ecke,
 * Spalten 304-319, Zeilen 464-511. Vorher ist dort nur Wasser und
 * VOID, also kein Durchkommen. Nachher fuehrt eine **Bruecke** herein,
 * ein Pfad aus **Feuer** nach Norden, vorbei an **Mokuteki**, durch
 * ein Tal zwischen Bergen bis zu einer Insel mit einem **Schaedel**.
 *
 * Der Endtext ist damit woertlich zu nehmen: "VOR EUREM GEISTIGEN AUGE
 * ERSCHEINT EINE BRUECKE, DIE SICH WIE EIN WEITER BOGEN IN DAS NICHTS
 * ERSTRECKT."
 */
export interface Endblock {
  spalte: number;
  zeile: number;
  kacheln: number[];
}

export interface Endbloecke {
  kante: number;
  bloecke: Endblock[];
}

/**
 * Die Bloecke in die Weltkarte setzen - was `EBLCKCHK` beim Nachladen
 * nach und nach tut, hier auf einen Schlag.
 */
export function wegFreimachen(
  karte: Uint8Array, breite: number, daten: Endbloecke,
): void {
  for (const b of daten.bloecke) {
    for (let z = 0; z < daten.kante; z++) {
      for (let x = 0; x < daten.kante; x++) {
        karte[(b.zeile + z) * breite + b.spalte + x] =
          b.kacheln[z * daten.kante + x] ?? 0;
      }
    }
  }
}

/**
 * Der Hain um die Schule — `STONESET`.
 *
 * Für jeden gefundenen Zeitberg wächst neben dem Ort der Meditation ein
 * Baum. Das Original schreibt die Kachel in den Block, sobald er geladen
 * wird, genau wie `EBLCKCHK` es mit den Endblöcken tut:
 *
 * ```asm
 * STONESET   LDA NTRACK
 *            AND #127
 *            CMP #33
 *            BNE STONESETX
 *            LDA NSECTOR
 *            AND #127
 *            CMP #6
 *            BNE STONESETX
 *            LDA MOUNTAINS
 *            BEQ STONESETX
 *            LDY #5
 * STONESETA  LSR                 ; Bit fuer Bit durch MOUNTAINS
 *            BCC STONESETB
 *            PHA
 *            STY YREG
 *            LDX STNSETDTA,Y
 *            LDA STNSETDTB,Y
 *            LDY #1              ; SHIPCHKDT+1 ist Kachel 7: ein Baum
 *            JSR SHIPCHKB
 *            PLA
 *            LDY YREG
 * STONESETB  DEY
 *            BPL STONESETA
 *
 * STNSETDTA  DAT 4,2,2,4,6,6
 * STNSETDTB  DAT 9,10,12,13,12,10
 * ```
 *
 * Spur 33, Sektor 6 ist Block 638, also Spalten 288–303 und Zeilen
 * 496–511. Die sechs Stellen liegen darin als Sechseck um die Schule:
 *
 * ```
 *         292/505
 *    290/506   294/506
 *         292/507   <- die Schule, wo meditiert wird
 *    290/508   294/508
 *         292/509
 * ```
 *
 * Wer dorthin kommt, sieht also an den Bäumen, wie weit er ist. Steht
 * der Kreis vollständig, öffnet das Meditieren den Weg.
 */
export const HAIN: readonly { spalte: number; zeile: number }[] = [
  { spalte: 292, zeile: 505 },
  { spalte: 290, zeile: 506 },
  { spalte: 290, zeile: 508 },
  { spalte: 292, zeile: 509 },
  { spalte: 294, zeile: 508 },
  { spalte: 294, zeile: 506 },
];

/** `SHIPCHKDT DAT MSHIPCHR,7,...` mit `LDY #1`: ein Baum. */
export const BAUM = 7;

/**
 * Die Bäume setzen, einen je gefundenem Zeitberg.
 *
 * `LDY #5 / LSR / BCC` geht die Bits von `MOUNTAINS` von unten nach
 * oben durch, und `STNSETDTA,Y` zählt dabei rückwärts — Bit 0 gehört
 * also dem letzten Eintrag der Tabelle.
 */
export function hainSetzen(
  karte: Uint8Array, breite: number, berge: number,
): number {
  let gesetzt = 0;
  for (let i = 0; i < HAIN.length; i++) {
    if ((berge & (1 << i)) === 0) continue;
    const ort = HAIN[HAIN.length - 1 - i]!;
    karte[ort.zeile * breite + ort.spalte] = BAUM;
    gesetzt++;
  }
  return gesetzt;
}

/** Wo Mokuteki liegt, wenn der Weg offen ist. */
export const MOKUTEKI = { spalte: 314, zeile: 502 };

/** Und der Schaedel, aus dem man am Ende tritt. */
export const SCHAEDEL = { spalte: 315, zeile: 482 };

/** Die Nummer, ab der eine "Stadt" nicht mehr eine ist - `CPX #40`. */
export const SCHLUSSKARTE = 40;

/**
 * Reicht es, um die Schlußkarte zu öffnen? — `ICON6C`.
 *
 * Drei Dinge müssen zusammenkommen: die Inschrift im Gepäck, alle
 * sechs Zeitberge geweiht, und man muß an der richtigen Stelle sitzen.
 */
export function meditationOeffnet(
  held: Charakter, spalte: number, zeile: number,
): boolean {
  if ((held.artefakte & (1 << INSCHRIFT)) === 0) return false;
  if ((held.berge & ALLE_BERGE) !== ALLE_BERGE) return false;
  return spalte === ORT_DER_MEDITATION.spalte
    && zeile === ORT_DER_MEDITATION.zeile;
}

/** Wie das Spiel ausgeht, wenn man die Schlußkarte betritt. */
export type Ausgang = "zuFrueh" | "nichtGeloest" | "gewonnen";

/**
 * Was am anderen Ufer geschieht — `ENDLOAD`.
 *
 * ```asm
 * ENDLOAD    LDA LIGHTFLG
 *            BNE ENDLOADA
 *            JMP ICONMAIN          ; bei Tag: gar nichts
 * ENDLOADA   JSR RESTLOAD
 *            LDA RIDDLES
 *            AND RIDDLES+1
 *            CMP #255
 *            BNE ENDLOADX          ; nicht alles geloest
 *            ...
 *            LDA #2
 *            JSR ENDPR             ; durch die Hoehle
 *            LDA #200
 *            JSR EINLEIT           ; die Heimfahrt
 *            LDA #0
 *            JSR ENDPR             ; der Kreis schliesst sich
 *            JMP GAMEENDIN
 *
 * ENDLOADX   LDA #3
 *            JMP ENDPR             ; der Wille, aber nicht die Faehigkeit
 * ```
 *
 * Zwei Bedingungen, und beide sind leicht zu übersehen. Es muß
 * **Nacht** sein — `LIGHTFLG` setzt `LIGHTCHK` nur zwischen 22 und 4
 * Uhr —, und **alle sechzehn Rätsel** müssen gelöst sein.
 */
export function ausgang(held: Charakter): Ausgang {
  if (!istNacht(held.stunde)) return "zuFrueh";
  if ((held.raetsel & ALLE_RAETSEL) !== ALLE_RAETSEL) return "nichtGeloest";
  return "gewonnen";
}

/**
 * Die vier Abschnitte aus `ENDTXT`, zeilenweise wie im Original — die
 * Rolle faßt 21 Zeichen, und die Autoren haben die Umbrüche von Hand
 * gesetzt, mitsamt den führenden Leerzeichen, die den Text mittig
 * stellen.
 *
 * Die Reihenfolge, in der sie erscheinen, ist nicht ihre Reihenfolge
 * im Speicher: erst 2, dann die Heimfahrt, dann 0.
 */
export const ENDTEXTE: readonly (readonly string[])[] = [
  [
    "     DER KREIS",
    "   SCHLIESST SICH.",
    " DIE STATUEN ZIEHEN",
    "EUCH IN EINE WELT,",
    "DIE IHR SCHON KENNT.",
  ],
  [
    " VOR EUREM GEISTIGEN",
    " AUGE ERSCHEINT EINE",
    "BRÜCKE, DIE SICH WIE",
    " EIN WEITER BOGEN IN",
    "DAS NICHTS ERSTRECKT",
  ],
  [
    "IHR DURCHQUERT DIE",
    "HÖHLE IM INNERN DES",
    "SCHÄDELS UND ERREICHT",
    "DAS ANDERE UFER",
  ],
  [
    "IHR HABT DEN WILLEN,",
    "ABER NOCH NICHT DIE",
    "FÄHIGKEITEN",
  ],
];

/** `JSR ENDPR` mit 0 — der Schlußsatz. */
export const KREIS = 0;
/** Mit 1 — was die Meditation zeigt. */
export const BRUECKE = 1;
/** Mit 2 — die Ankunft am anderen Ufer. */
export const UFER = 2;
/** Mit 3 — der Trost für den, der zu früh kommt. */
export const ZU_FRUEH = 3;

/**
 * Was die Rolle sagt, wenn die Meditation den Weg geöffnet hat.
 * Im Original zeigt `ICON6CEXE` statt dessen gleich die neue Karte; bei
 * uns braucht es einen Satz, denn die Schlußkarte liegt woanders.
 */
export const AM_ANDEREN_UFER = ["DER WEG STEHT OFFEN"];

/**
 * `ENDLOAD` prüft `LIGHTFLG` und tut bei Tag schlicht nichts
 * (`JMP ICONMAIN`). Ein Wort dazu ist freundlicher als Schweigen.
 */
export const NUR_BEI_NACHT = ["ES IST ZU HELL"];
