/**
 * Der Startcharakter für die Tests — aus denselben Spieldaten, die das Spiel
 * lädt. Vorher stand er in mehreren Testdateien abgeschrieben; seit der
 * Startcharakter aus `Editor1a/chardat.beginner` ausgelesen wird
 * (Sitzung 21), gibt es keinen Grund mehr dafür.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import type { Weltdaten } from "../src/typen";

const hier = dirname(fileURLToPath(import.meta.url));

export const START: Weltdaten["start"] = (
  JSON.parse(readFileSync(
    join(hier, "..", "public", "daten", "welt.json"), "utf8"),
  ) as Weltdaten
).start;

/** Derselbe Startcharakter, aber an einem anderen Ort. */
/** Ein Startplatz, in **halben** Feldern — wie `chardat.beginner` ihn führt. */
export function startBei(spalte: number, zeile: number): Weltdaten["start"] {
  return { ...START, spalte, zeile };
}
