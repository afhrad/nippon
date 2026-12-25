/**
 * Die Zeitanzeige — Symbol 15, `ICON15` in ICONS.asm.
 *
 * Im Original steht die Zeit **nicht** ständig auf dem Bildschirm. Wer
 * wissen will, wie spät es ist, wählt das Symbol, und der Kalender erscheint
 * in der Schriftrolle. Genau das zeigt der zeitgenössische Bildschirmfoto
 * `Referenzen/Bilder/…-engl2.png`: fünf Zeilen Text, kein Statusband.
 *
 * Der Text setzt sich aus vier Stücken von `ICN15ATXT` und einem Monatsnamen
 * aus `ICN15BTXT` zusammen. Die Zahlen schreibt `BYTEASC` mit **gelöschtem**
 * Carry dazwischen: dann rückt der Zeiger über die führenden Nullen hinweg,
 * ohne `NPSPALTE` mitzuziehen — die Zahl steht also linksbündig und ohne
 * Nullen. (Mit gesetztem Carry, wie bei `BYTEHEAD` für den Goldstand, wird
 * zusätzlich `NPSPALTE` erhöht, und die Zahl steht rechtsbündig in fünf
 * Stellen. Daher dort `padStart(5)`, hier nicht.)
 */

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
