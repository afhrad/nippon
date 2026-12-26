/**
 * Waffe und Rüstung anlegen, ablegen und tragen — `ICON4`, `SHOP0` und
 * `SHOP1` aus ICONS.asm, `SETWPNSHP` und `SETARMSHP` aus PROCS.asm.
 *
 * Der Kauf und das Anlegen sind im Original **zwei Schritte**. Wer beim
 * Waffenhändler eine Klinge kauft, besitzt sie — in der Hand hat er sie
 * deshalb noch nicht. Erst Symbol 4 setzt `MOMWEAPON`, und erst dann
 * zeichnet `SETWPNSHP` sie an die Figur und `PRSKILL` die Kenntnis darunter.
 * Dasselbe gilt für die Rüstung.
 *
 * Besitz und Ausrüstung sind darum zwei verschiedene Dinge:
 *
 * | | |
 * |---|---|
 * | Besitz | `WAREN[0..15]` Waffen, `WAREN[16..23]` Rüstungen; 0 oder 1 |
 * | Angelegt | `MOMWEAPON` (0–15 oder 19) und `MOMARMOR` (0–7 oder 8/9) |
 */
import type { Charakter } from "./typen";

/** `WAREN+0` bis `WAREN+15`: die sechzehn Waffen. */
export const WAFFEN_PLATZ0 = 0;
export const WAFFEN_ZAHL = 16;
/** `WAREN+16` bis `WAREN+23`: die acht Rüstungen (`ICON4D` schreibt `WAREN+16,X`). */
export const RUESTUNG_PLATZ0 = 16;
export const RUESTUNG_ZAHL = 8;

/**
 * Was „nichts angelegt" heißt, hängt davon ab, wie es dazu kam:
 *
 * - **19** setzt `ICON4C` beim Ablegen und `WPNDAM`, wenn die Waffe im
 *   Kampf zerbricht. Oberhalb von 16 zeichnet `SETWPNSHP` keine Waffe.
 * - **9** setzt `ICON4D` beim Ablegen der Rüstung, **8** `ARMDAM`, wenn sie
 *   zerstört wird. `SETARMSHP` kappt alles ab 8 auf 8 und nimmt die
 *   fünfte Ansicht, den bloßen Lendenschurz.
 */
export const OHNE_WAFFE = 19;
export const RUESTUNG_ZERSTOERT = 8;
export const OHNE_RUESTUNG = 9;

/** Ab hier zeichnet `SETWPNSHP` keine Waffe mehr (`CMP #16 / BCS`). */
export const WAFFE_UNSICHTBAR_AB = 16;

/**
 * Die drei Waffen 13, 14 und 15 teilen sich ihre Kenntnis mit anderen:
 * `SETWPNSHP` schreibt `WSKILLS+5` nach `WSKILLS+13`, `WSKILLS+12` nach
 * `WSKILLS+14` und `WSKILLS+2` nach `WSKILLS+15`. Sie sind die magischen
 * Fassungen von Katana, No-Dachi und Shuriken — die Waffentabelle in
 * Kampfsystem.md führt sie unabhängig davon als „+Katana", „+No-Dachi" und
 * „+Shuriken". Dieselbe Gestalt (`WPNSHPDT` nennt für beide dieselbe
 * Nummer), dieselbe Übung.
 */
export const KENNTNIS_GETEILT: ReadonlyMap<number, number> =
  new Map([[13, 5], [14, 12], [15, 2]]);

/** Diese drei lassen `MEQUIPFLG` setzen: ihre Farbe blinkt im Interrupt. */
export const MAGISCH_VON = 13;
export const MAGISCH_BIS = 15;


/** Wo die Kenntnis einer Waffe wirklich steht. */
export function kenntnisplatz(waffe: number): number {
  return KENNTNIS_GETEILT.get(waffe) ?? waffe;
}

/**
 * Die Kenntnis mit der angelegten Waffe — `MOMSKILL`, 0 bis 3.
 * Ohne Waffe steht sie auf 3: die bloße Hand beherrscht man ganz.
 */
export function waffenkenntnis(held: Charakter): number {
  if (held.waffe >= WAFFE_UNSICHTBAR_AB) return 3;
  return held.kenntnisse[kenntnisplatz(held.waffe)] ?? 0;
}

/**
 * Trägt die Figur gerade eine magische Waffe? — `SETWSHPX` in PROCS.asm:
 *
 * ```asm
 * SETWSHPX  LDA MOMWEAPON
 *           CMP #16
 *           BCS SETWSHPA    ; 16 und darüber: nein
 *           CMP #13
 *           BCC SETWSHPA    ; unter 13: auch nicht
 *           LDA #1
 *           DAT $2C
 * SETWSHPA  LDA #0
 *           STA MEQUIPFLG
 * ```
 *
 * `MEQUIPIRQ` zählt daraufhin die Sprite-Farbe bei jedem
 * Rasterinterrupt weiter; der Quelltext überschreibt die Routine mit
 * „MAGISCHE WAFFE FLAKERN".
 *
 * ```asm
 * MEQUIPIRQ LDA MEQUIPFLG
 *           BEQ MEQUIPIA
 *           INC V2+19+1
 *           INC V2+19+2
 * ```
 */
export function magischeWaffe(waffe: number): boolean {
  return waffe >= MAGISCH_VON && waffe <= MAGISCH_BIS;
}

/** Welche Ansicht der Figur gilt — `SETARMSHP`: `(MOMARMOR & 3) * 5`, ab 8 die fünfte. */
export function figurgruppe(ruestung: number): number {
  return ruestung >= RUESTUNG_ZERSTOERT ? 4 : (ruestung & 3);
}

/** Welche Waffen der Held besitzt, als Platznummern. */
export function besesseneWaffen(held: Charakter): number[] {
  const liste: number[] = [];
  for (let i = 0; i < WAFFEN_ZAHL; i++) {
    if ((held.waren[WAFFEN_PLATZ0 + i] ?? 0) > 0) liste.push(i);
  }
  return liste;
}

/** Welche Rüstungen der Held besitzt, als Platznummern 0–7. */
export function besesseneRuestungen(held: Charakter): number[] {
  const liste: number[] = [];
  for (let i = 0; i < RUESTUNG_ZAHL; i++) {
    if ((held.waren[RUESTUNG_PLATZ0 + i] ?? 0) > 0) liste.push(i);
  }
  return liste;
}

/**
 * Wieviel schon getragen wird — `SHOP0B` zählt `WAREN` über die Länge der
 * Ladenliste auf. Für Waffen sind das die Plätze 0–15, für Rüstungen 16–23.
 */
export function getragen(held: Charakter, ruestung: boolean): number {
  const ab = ruestung ? RUESTUNG_PLATZ0 : WAFFEN_PLATZ0;
  const zahl = ruestung ? RUESTUNG_ZAHL : WAFFEN_ZAHL;
  let summe = 0;
  for (let i = ab; i < ab + zahl; i++) summe += held.waren[i] ?? 0;
  return summe;
}

/**
 * Darf noch eines dazu? `SHOP0` vergleicht die Summe mit `SLAVE`:
 *
 * ```
 * TAX / BEQ SHOP0C        ; gar nichts getragen -> ja
 * CPX SLAVE / BCC SHOP0C  ; weniger als Sklaven -> ja
 * BNE SHOP0PR0            ; mehr als Sklaven    -> nein
 * ```
 *
 * Was durchfällt, ist der Gleichstand — auch der ist erlaubt. Ohne Sklaven
 * trägt man also **eine** Waffe und **eine** Rüstung, mit jedem Sklaven eine
 * mehr. Sklaven sind das Tragwerk des Spiels, nicht bloß Beiwerk.
 */
export function darfNochTragen(getragen: number, sklaven: number): boolean {
  return getragen <= sklaven;
}

/**
 * Anlegen — `ICON4A`: `STA MOMWEAPON,Y` mit Y = 0 für die Waffe und Y = 1
 * für die Rüstung, weil `MOMARMOR` unmittelbar hinter `MOMWEAPON` liegt.
 * Angelegt werden kann nur, was man besitzt.
 */
export function waffeAnlegen(held: Charakter, waffe: number): boolean {
  if (waffe < 0 || waffe >= WAFFEN_ZAHL) return false;
  if ((held.waren[WAFFEN_PLATZ0 + waffe] ?? 0) === 0) return false;
  held.waffe = waffe;
  return true;
}

export function ruestungAnlegen(held: Charakter, ruestung: number): boolean {
  if (ruestung < 0 || ruestung >= RUESTUNG_ZAHL) return false;
  if ((held.waren[RUESTUNG_PLATZ0 + ruestung] ?? 0) === 0) return false;
  held.ruestung = ruestung;
  return true;
}

/**
 * Ablegen — und das heißt **wegwerfen**. `ICON4C` setzt `WAREN,X` auf 0,
 * bevor es `MOMWEAPON` auf 19 stellt: Das Stück ist danach weg, nicht im
 * Gepäck. Darum fragt das Original vorher nach.
 *
 * Zurück kommt der Platz, der geräumt wurde, oder `null`, wenn nichts
 * angelegt war (`CPX #16 / BCS ICON4CX`).
 */
export function waffeAblegen(held: Charakter): number | null {
  if (held.waffe >= WAFFE_UNSICHTBAR_AB) return null;
  const platz = held.waffe;
  held.waren[WAFFEN_PLATZ0 + platz] = 0;
  held.schaeden[platz] = 0;
  held.waffe = OHNE_WAFFE;
  return platz;
}

export function ruestungAblegen(held: Charakter): number | null {
  if (held.ruestung >= RUESTUNG_ZERSTOERT) return null;
  const platz = held.ruestung;
  held.waren[RUESTUNG_PLATZ0 + platz] = 0;
  held.schaeden[RUESTUNG_PLATZ0 + platz] = 0;
  held.ruestung = OHNE_RUESTUNG;
  return platz;
}

/**
 * Die vier Menüpunkte — `ICON4TXT` in TEXTE.asm. Das abschließende Byte
 * 206 ist das 'N' mit gesetztem Bit 7, das Zeichen `]` steht für Ü.
 */
export const ICON4_MENUE = [
  "WAFFE WECHSELN", "RÜSTUNG WECHSELN", "WAFFE ABLEGEN", "RÜSTUNG ABLEGEN",
] as const;

/**
 * Die Rückfrage vor dem Ablegen — `NTEXTTXT` Stück 20, im Original von
 * `WOLLEN` gestellt. `ICON4C` selbst zeigt nur Stück 1 („KNOPF DRÜCKEN"):
 * Es erwartet den Joystickknopf, den unsere Bedienung nicht hat.
 */
export const WIRKLICH = "WOLLT IHR WIRKLICH ?";

/**
 * Wenn die Liste leer bliebe. Das Original zeigt dann ein leeres Menü —
 * `NMENU` überspringt mit Bit 2 alles, was man nicht besitzt. Wir sagen es
 * statt dessen, sonst stünde die Rolle stumm da.
 */
export const NICHTS_DABEI = ["DAVON HABT IHR", "NICHTS BEI EUCH."];
export const NICHTS_ANGELEGT = ["IHR TRAGT", "NICHTS DERGLEICHEN."];

