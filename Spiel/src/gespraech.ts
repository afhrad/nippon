import type { Person } from "./stadt";
import type { Charakter } from "./typen";

/** Die sieben Tonfälle in der Reihenfolge des Originals (QUESTTXT). */
export const TONFAELLE = [
  "UNTERTÄNIG", "FROMM", "NORMAL", "FREUNDLICH",
  "GOLD BIETEND", "ÜBERLEGEN", "BEDROHEND",
] as const;

/** „Gold bietend" kostet 10 Gold je Versuch (TALKAKT in ICONS.asm). */
export const BESTECHUNG = 10;
const TON_GOLD = 4;

export type Ausgang =
  | { art: "text"; text: string }
  | { art: "verschlossen"; text: string }
  | { art: "abgewiesen"; text: string }
  | { art: "kein-gold"; text: string };

/**
 * Jemanden ansprechen.
 *
 * Nimmt die Person den Ton nicht an, wird sie **dauerhaft** verschlossen —
 * so wie im Original, wo Bit 7 von `FIXPTLKDT` gesetzt wird und die Person
 * nie wieder spricht. Siehe Dokumentation/Gespraeche.md.
 */
export function ansprechen(person: Person, held: Charakter, ton: number): Ausgang {
  if (person.verschlossen) {
    return { art: "verschlossen", text: `${person.name} SCHWEIGT.` };
  }
  if (ton === TON_GOLD) {
    if (held.gold < BESTECHUNG) {
      return { art: "kein-gold", text: "IHR HABT NICHT GENUG GOLD." };
    }
    held.gold -= BESTECHUNG;
  }
  if ((person.toene >> ton & 1) === 0) {
    person.verschlossen = true;
    return {
      art: "abgewiesen",
      text: `${person.name} WENDET SICH AB UND SPRICHT NICHT MEHR MIT EUCH.`,
    };
  }
  return { art: "text", text: person.text };
}

/** Welche Tonfälle nimmt die Person an? Nur für Anzeige und Tests. */
export function angenommeneToene(person: Person): string[] {
  return TONFAELLE.filter((_, i) => person.toene >> i & 1);
}

/** Steht die Figur direkt neben der Person? */
export function inReichweite(person: Person, spalte: number, zeile: number): boolean {
  return Math.abs(person.spalte - spalte) <= 1 && Math.abs(person.zeile - zeile) <= 1;
}
