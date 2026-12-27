import type { Charakter, Richtung } from "./typen";
import { staerketrankAblaufen } from "./dienste";
import { SACK, WACHHUND } from "./held";
import { RATIONEN_VON } from "./laden";
import type { Karte } from "./karte";
import { AUF_PFERD, AUF_SCHIFF, befahrbar, schiffsstoss, stossFreigeben }
  from "./schiff";
import { fliegbar } from "./pferd";
import { spruecheAus } from "./zauber";
import { ladungenAuffuellen } from "./artefakte";

/** Welches Feld in welcher Richtung liegt — `PLPOSIT` über `PLRDIR`. */
export const VERSATZ: Record<Richtung, readonly [number, number]> = {
  oben: [0, -1], unten: [0, 1], links: [-1, 0], rechts: [1, 0],
};

export interface Schrittergebnis {
  gegangen: boolean;
}

/**
 * Ein Schritt in die angegebene Richtung.
 *
 * Verändert `held` und liefert, ob der Schritt möglich war. Die Blickrichtung
 * ändert sich auch dann, wenn der Weg versperrt ist — wie im Original, wo man
 * sich erst dreht und dann geht.
 *
 * `ohneKollision` gehört dem Testmenü (siehe admin.ts) und läßt durch alles
 * hindurch; im Spiel selbst ist es immer falsch.
 *
 * **Auf Schiff und Pferd gelten andere Prüfungen.** `PLPOSCMPB` fragt dann
 * nicht das Sperrbit der Kachel ab, sondern eine eigene Liste befahrbarer
 * Kacheln (siehe schiff.ts). Wer dagegenfährt, kommt nicht durch und
 * stößt das Schiff an.
 */
/**
 * `FREECHK` — läßt der Spruch *Tsuranuku* hier hindurch?
 *
 * ```
 * FREECHK   AND #63
 *           TAX
 *           CPX FREECHR        ; die freigegebene Kachelart?
 *           BNE FREECHKB
 *           LDY FREECTR
 *           BEQ FREECHKB
 *           DEC FREECTR        ; ein Schritt verbraucht
 *           CLC                ; und durch
 * FREECHKB  LDY #255
 *           STY FREECHR        ; sonst erlischt die Freigabe
 * ```
 *
 * Freigegeben wird eine **Kachelart**, nicht ein Feld: Wer sich durch den
 * Berg zaubert, kommt vier Schritte weit durch Berge. Betritt er etwas
 * anderes, erlischt der Spruch auf der Stelle — auch wenn noch Schritte
 * übrig wären. Derselbe Mechanismus trägt das Schwimmen (`ICON10` setzt
 * `FREECHR = WASSER` mit 255 Schritten).
 */
export function freigegeben(held: Charakter, kachel: number): boolean {
  const art = kachel & 63;
  if (art === held.freiKachel && held.freiSchritte > 0) {
    held.freiSchritte--;
    return true;
  }
  held.freiKachel = 255;
  return false;
}

export function schritt(
  welt: Karte, held: Charakter, richtung: Richtung, ohneKollision = false,
  inStadt = false,
): Schrittergebnis {
  held.blick = richtung;
  const [dx, dy] = VERSATZ[richtung];
  const spalte = held.spalte + dx;
  const zeile = held.zeile + dy;

  // Ein versperrter Weg bleibt **stumm**: Das Original schreibt beim Gehen
  // nichts in die Schriftrolle. Nur das Schiff gibt einen Laut, wenn es
  // anstößt.
  if (!ohneKollision) {
    if (held.gestalt === AUF_SCHIFF) {
      if (!befahrbar(welt.kachelAn(spalte, zeile), inStadt)) {
        schiffsstoss(held);
        return { gegangen: false };
      }
    } else if (held.gestalt === AUF_PFERD) {
      // `PLPOSCMPC`: Im Flug hält einzig der leere Rand auf.
      if (!fliegbar(welt.kachelAn(spalte, zeile))) {
        return { gegangen: false };
      }
    } else if (!welt.begehbar(spalte, zeile)
               && !freigegeben(held, welt.kachelAn(spalte, zeile))) {
      return { gegangen: false };
    }
  }

  held.spalte = spalte;
  held.zeile = zeile;
  // `MAPMOVECA` gibt den Stoß mit jedem Schritt wieder frei.
  stossFreigeben(held);
  return { gegangen: true };
}

/**
 * Eine Spielminute weiter, mit Kalender.
 *
 * ⚠️ **Bis Sitzung 22 rief `schritt` das hier selbst** — eine Minute je
 * Schritt. Das Original macht es anders: `MINUTE` wird in `NMIROUT`
 * hochgezählt, also **in Echtzeit**, und `CLOCK` rechnet daraus nur
 * Stunden, Tage und Monate. Wer stehenbleibt, altert trotzdem.
 *
 * `NMIDAT` lädt Timer A von CIA 2 mit `$EF42` (61250) und Timer B mit 8,
 * wobei B die Unterläufe von A zählt: 61250 × 8 Takte sind bei 985248 Hz
 * rund 0,497 Sekunden. Siehe `SPIELMINUTE_MS` in main.ts.
 */
/**
 * `LIGHTCHK` → `SUNSET` — der Tagesanbruch um vier Uhr morgens.
 *
 * ```
 * LIGHTCHK  LDA STUNDE
 *           CMP #22 / BCS LIGHTCHKA     ; ab 22 Uhr Nacht
 *           CMP #4  / BCS LIGHTCHKB     ; 4 bis 21 Uhr Tag
 * LIGHTCHKB ...
 *           JSR SUNSET
 * ```
 *
 * ```
 * SUNSET    LDA CURSES / AND #8
 *           BNE SUNSETX                 ; ein Fluch nimmt den Morgen
 *           LDA MAXWIT / STA MOMWIT     ; die Weisheit ist wieder voll
 *           ...
 *           JSR ARTEFSET                ; und die Artefakte geladen
 * ```
 *
 * Die Routine heißt `SUNSET` und läuft bei Sonnen**aufgang** — ein
 * Überbleibsel aus der Entwicklung, das die Autoren stehenließen.
 */
export const TAGESANBRUCH_STUNDE = 4;
/** `CURSES` Bit 3: Wen dieser Fluch trifft, dem bringt der Morgen nichts. */
export const FLUCH_OHNE_MORGEN = 8;

export function tagesanbruch(held: Charakter): void {
  if (held.stunde !== TAGESANBRUCH_STUNDE) return;
  if ((held.fluch & FLUCH_OHNE_MORGEN) !== 0) return;
  held.wit = held.maxWit;
  ladungenAuffuellen(held);
}

export function zeitSchritt(held: Charakter): void {
  if (++held.minute < 60) return;
  held.minute = 0;
  // Zum vollen Stundenschlag laufen die Zähler ab, die das Original in
  // `CLOCKEXE` abarbeitet. Bisher sind der Stärketrank des Heilers und
  // das Ende der Spruchwirkungen dabei; Hunger, Schlaf und Krankheit
  // folgen mit den Zuständen.
  staerketrankAblaufen(held);
  // `CLOCKE0` ruft `SPELLSOFF` als letztes seiner sechs Aufgaben: Keine
  // Spruchwirkung übersteht den Stundenschlag.
  spruecheAus(held);
  if (++held.stunde < 24) {
    tagesanbruch(held);
    return;
  }
  held.stunde = 0;
  if (++held.tag <= 31) { sackPruefen(held); return; }
  held.tag = 1;
  sackPruefen(held);
  if (++held.monat <= 12) { hundPruefen(held); return; }
  held.monat = 1;
  hundPruefen(held);
  held.jahr++;
  held.alter++;                     // Alterung einmal je Spieljahr
}

/**
 * Die Schwelle, ab der Sack und Hund dahin sind — `CMP #240`.
 *
 * Beide prüfen dasselbe Zufallsbyte gegen 240, es trifft also in einem
 * von sechzehn Fällen.
 */
export const VERSCHLEISS_AB = 240;

/**
 * `SACKCHK`, jeden Tag — `CLOCKE1 JSR SACKCHK ;TAG`.
 *
 * ```asm
 * SACKCHK    LDA RANDOM
 *            CMP #240
 *            BCC SACKCHKX
 *            LDA SACK
 *            BEQ SACKCHKX
 *            DEC SACK
 *            BNE SACKCHKB
 *            LDX #5
 *            LDA #0
 * SACKCHKA   STA FOOD,X       ; und alles Essen ist hin
 *            DEX
 *            BPL SACKCHKA
 * ```
 *
 * Der Sack reißt also nicht einfach: **mit ihm verdirbt die ganze
 * Nahrung**, alle sechs Plätze von `FOOD` an. Wer ohne Sack reist, kann
 * nichts verlieren — `LDA SACK / BEQ` springt dann gleich hinaus.
 */
export function sackPruefen(
  held: Charakter, zufall: () => number = () => Math.floor(Math.random() * 256),
): boolean {
  if (zufall() < VERSCHLEISS_AB) return false;
  if ((held.waren[SACK] ?? 0) === 0) return false;
  held.waren[SACK] = (held.waren[SACK] ?? 0) - 1;
  if ((held.waren[SACK] ?? 0) > 0) return false;
  // `LDX #5 ... STA FOOD,X`: sechs Plätze, und alle werden geleert.
  for (let i = RATIONEN_VON; i < RATIONEN_VON + 6; i++) held.waren[i] = 0;
  return true;
}

/**
 * `DOGCHK`, jeden Monat — `CLOCKE2 JSR DOGCHK ;MONAT`.
 *
 * ```asm
 * DOGCHK     LDA RANDOM
 *            CMP #240
 *            BCC DOGCHKX
 *            LDA WATCHDOG
 *            BEQ DOGCHKX
 *            DEC WATCHDOG
 * ```
 *
 * Der Wachhund bleibt nicht ewig. Er hält im Schnitt sechzehn Monate,
 * dann ist er fort — und mit ihm der ruhige Schlaf (`ASLEEP`).
 */
export function hundPruefen(
  held: Charakter, zufall: () => number = () => Math.floor(Math.random() * 256),
): boolean {
  if (zufall() < VERSCHLEISS_AB) return false;
  if ((held.waren[WACHHUND] ?? 0) === 0) return false;
  held.waren[WACHHUND] = (held.waren[WACHHUND] ?? 0) - 1;
  return true;
}
