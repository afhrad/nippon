/**
 * Symbol 5 „Status" — `ICON5` aus ICONS.asm.
 *
 * Das Symbol fragt zuerst, worum es geht: `ICON5TXT` trägt die Kopfzeile
 * „ FRAGEN ZU " und vier Einträge — GOLD, STATUS, GESUNDHEIT, WERKZEUG.
 * Je nach Wahl springt `ICON5JMP` in eine von vier Routinen (`ICON5DAT`).
 *
 * Die Antworten stehen in der Schriftrolle, einundzwanzig Zeichen je
 * Zeile. Das Original schreibt zeichenweise und bricht hart um, sobald
 * `NPSPALTE` 21 erreicht (`NPRINTC`) — mitten im Wort. Wir brechen an
 * Wortgrenzen um; es ist dieselbe Breite und derselbe Inhalt, nur ohne
 * den zerrissenen Wortrest. Siehe E-022.
 */
import { ROLLE_SPALTEN } from "./rolle";
import { umbrechen } from "./fenster";
import { OHNE_RUESTUNG, OHNE_WAFFE, RUESTUNG_PLATZ0 } from "./ausruestung";
import { SKLAVEN } from "./held";
import type { Charakter } from "./typen";

/** Die Kopfzeile des Menüs — `ICON5TXT` Stück 1. */
export const ICON5_KOPF = " FRAGEN ZU ";

/** Die vier Einträge — `ICON5TXT` Stücke 2 bis 5. */
export const ICON5_MENUE = ["GOLD", "STATUS", "GESUNDHEIT", "WERKZEUG"] as const;

/**
 * Die zehn Stände — `LEVELTXT` in TEXTE.asm. Der Index ist `LEVEL`, bei
 * uns `held.stufe`: 0 ist der Ausgestoßene, 9 der Shogun.
 */
export const STUFENNAMEN = [
  "ETA", "AKINDO", "ARTISAN", "GAKUSHO", "RONIN",
  "SAMURAI", "GOKENIN", "HATAMOTO", "DAIMYO", "SHOGUN",
] as const;

/**
 * Die vier Zustände eines Ausrüstungsstücks — `NTEXTTXT` Stücke 12 bis 15.
 * `ICON5R1` holt sie mit `DAMAGECTR,X` plus 12.
 */
export const ZUSTANDSNAMEN = [
  "INTAKT", "ABGENUTZT", "BESCHÄDIGT", "ZERSTÖRT",
] as const;

/**
 * Wenn nichts angelegt ist.
 *
 * **Abweichung vom Original, bewußt.** `ICON5R1` liest `DAMAGECTR,X` ohne
 * zu prüfen, ob `MOMWEAPON` überhaupt eine Waffe benennt. Mit bloßer Hand
 * steht dort 19, und `DAMAGECTR+19` ist der Schaden der vierten Rüstung;
 * ohne Rüstung steht in `MOMARMOR` die 9, und `DAMAGECTR+16+9` fällt auf
 * `STEEDSTAT`, den Zustand des Pferdes. Das Original zeigt dort also einen
 * fremden Wert. Wir sagen statt dessen, daß nichts angelegt ist.
 */
export const NICHTS_ANGELEGT = "KEINE";

/** `ICON5R0`: der Goldbestand. */
export function goldzeilen(held: Charakter): string[] {
  // `ICON5TXT` Stück 0, dann die Zahl (`BYTEASC` mit CLC, also ohne
  // führende Nullen), dann `NTEXTTXT` Stück 11.
  return ["IHR BESITZT JETZT", `${held.gold} GOLDSTÜCKE`];
}

/** Der Zustand eines Stücks, oder `NICHTS_ANGELEGT`. */
function zustand(held: Charakter, stueck: number, ruestung: boolean): string {
  if (ruestung ? stueck >= OHNE_RUESTUNG : stueck >= OHNE_WAFFE) {
    return NICHTS_ANGELEGT;
  }
  const platz = ruestung ? RUESTUNG_PLATZ0 + stueck : stueck;
  const n = held.schaeden[platz] ?? 0;
  return ZUSTANDSNAMEN[Math.min(n, ZUSTANDSNAMEN.length - 1)] ?? ZUSTANDSNAMEN[0];
}

/**
 * `ICON5R1`: Alter, Stand, Sklaven, Waffe, Rüstung.
 *
 * Die Zeile mit den Sklaven erscheint nur, wenn welche da sind — `LDA
 * SLAVE / BEQ ICON5R1A`. Der **Name** der Waffe steht nicht dabei, nur ihr
 * Zustand: Das Stück selbst sieht man an der Ausrüstungsfigur rechts.
 */
export function statuszeilen(held: Charakter): string[] {
  const zeilen = [
    `ALTER  : ${held.alter}`,
    `STAND  : ${STUFENNAMEN[Math.min(held.stufe, STUFENNAMEN.length - 1)]}`,
  ];
  const sklaven = held.waren[SKLAVEN] ?? 0;
  if (sklaven > 0) zeilen.push(`SKLAVEN: ${sklaven}`);
  zeilen.push(`WAFFE  : ${zustand(held, held.waffe, false)}`);
  zeilen.push(`RÜSTUNG: ${zustand(held, held.ruestung, true)}`);
  return zeilen;
}

/**
 * `ICON5R2`: die Gesundheit.
 *
 * Fünf Prüfungen in fester Reihenfolge, jede mit `STATPRINT` als „IHR SEID
 * …". `ICON5R2PR` hängt vor jede weitere Meldung ein „ UND" (`ICN5R2TXT`
 * Stück 0), gezählt wird mit `FOUNDVAR`.
 *
 * Zwei Feinheiten des Originals:
 *
 * - **Die Krankheit beendet die Prüfung** (`JMP STATPRINT` statt `JSR`).
 *   Wer krank ist, erfährt nichts mehr über seinen Widerstand.
 * - **„EUCH GEHT ES GUT" kommt nur, wenn gar nichts anlag** — `ICON5R2E`
 *   prüft `FOUNDVAR` und schweigt, wenn schon etwas gemeldet wurde.
 */
export function gesundheitszeilen(held: Charakter): string[] {
  const teile: string[] = [];
  // `LDA HUNGERCTR / BMI … / BNE …`: gemeldet wird bei 0 und darunter.
  if (held.hunger <= 0) teile.push("IHR SEID HUNGRIG");
  // `LDA SLEEPCTR / BPL`: erst unter null ist man müde.
  if (held.schlaf < 0) teile.push("IHR SEID MÜDE");
  if (held.fluch !== 0) teile.push("IHR SEID VERFLUCHT");
  if (held.krankheit !== 0) {
    teile.push("IHR SEID KRANK");
    return umbrechen(teile.join(" UND "), ROLLE_SPALTEN);
  }
  if (held.widerstand < WIDERSTANDSWARNUNG) {
    teile.push("IHR KÖNNTET ERKRANKEN");
  } else if (teile.length === 0) {
    return ["EUCH GEHT ES GUT"];
  }
  return umbrechen(teile.join(" UND "), ROLLE_SPALTEN);
}

/** `CMP #10` in `ICON5R2D`: darunter droht die Krankheit. */
export const WIDERSTANDSWARNUNG = 10;

/** Die sechs Werkzeuge — `TOOLS` ist `WAREN+43`, `NLIST` zeigt sechs. */
export const WERKZEUG_VON = 43;
export const WERKZEUG_ZAHL = 6;

export interface Werkzeugliste {
  eintraege: string[];
  zahlen: number[];
}

/**
 * `ICON5R3`: was man an Werkzeug bei sich trägt.
 *
 * `NLIST` ist derselbe Einsprung wie `NMENU` (beide `PR+$2A`), nur mit
 * anderen Flags: `%10011100` heißt Kopfzeile zeigen (Bit 7), eine Zahl je
 * Eintrag (Bit 4), „KNOPF ZUM VERLASSEN" als Schlußzeile (Bit 3) und —
 * Bit 2 — **nur zeigen, was man besitzt**: `NMGETSTR3` liest `NMENUWPTR`
 * und überspringt jeden Platz, auf dem eine Null steht.
 *
 * `namen` kommt aus den Ladendaten (Laden 4, Plätze 43 bis 48), damit
 * dieses Modul ohne die Spieldaten auskommt.
 */
export function werkzeugliste(held: Charakter,
                              namen: (platz: number) => string | undefined):
    Werkzeugliste {
  const eintraege: string[] = [];
  const zahlen: number[] = [];
  for (let i = 0; i < WERKZEUG_ZAHL; i++) {
    const platz = WERKZEUG_VON + i;
    const wieviel = held.waren[platz] ?? 0;
    if (wieviel === 0) continue;
    eintraege.push(namen(platz) ?? `PLATZ ${platz}`);
    zahlen.push(wieviel);
  }
  return { eintraege, zahlen };
}

/** Wenn man gar kein Werkzeug hat. Das Original zeigt dann eine leere Liste. */
export const KEIN_WERKZEUG = ["IHR TRAGT KEINERLEI", "WERKZEUG BEI EUCH."];
