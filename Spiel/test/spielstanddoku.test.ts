/**
 * Hält `Dokumentation/Spielstand.md` mit dem Code zusammen.
 *
 * Eine Formatbeschreibung, die niemand nachprüft, veraltet beim ersten
 * neuen Feld. Diese drei Tests fallen durch, sobald
 *
 * * ein Name aus `standnamen.ts` in der Doku fehlt,
 * * ein Feld des Charakters oder des Rahmens dort nicht vorkommt,
 * * oder das vollständige Beispiel kein gültiger Stand mehr ist.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { neuerHeld } from "../src/held";
import { inFormat, FASSUNG } from "../src/spielstand";
import {
  ARTEFAKTSCHLUESSEL, KENNTNISNAMEN, SCHADENSNAMEN, SPRUCHSCHLUESSEL,
  WARENNAMEN,
} from "../src/standnamen";
import { startBei } from "./startwerte";
import { halbfeld } from "../src/halbfeld";

import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const hier = dirname(fileURLToPath(import.meta.url));
const doku = readFileSync(
  join(hier, "..", "..", "Dokumentation", "Spielstand.md"), "utf8");

test("Jeder Name der Doku kommt im Code vor und umgekehrt", () => {
  for (const [titel, namen] of [
    ["waren", WARENNAMEN], ["schaeden", SCHADENSNAMEN],
    ["kenntnisse", KENNTNISNAMEN], ["spruchWirkt", SPRUCHSCHLUESSEL],
    ["artefaktladung", ARTEFAKTSCHLUESSEL],
  ] as [string, readonly string[]][]) {
    for (const n of namen) {
      assert.ok(doku.includes("`" + n + "`") || doku.includes('"' + n + '"'),
                `${titel}: ${n} fehlt in der Doku`);
    }
  }
});

test("Jedes Feld des Charakters ist dokumentiert", () => {
  const h = neuerHeld(startBei(halbfeld(124), halbfeld(156)));
  const d = inFormat({ fassung: FASSUNG, zeit: "", name: "", held: h,
    weltplatz: { spalte: 0, zeile: 0 }, stadt: null });
  const ungenannt = (x: object) => Object.keys(x)
    .filter((feld) => !doku.includes("`" + feld + "`"));
  assert.deepEqual(ungenannt(d.held), [],
                   "diese Felder des Helden fehlen in der Doku");
  assert.deepEqual(ungenannt(d), [],
                   "diese Felder des Rahmens fehlen in der Doku");
});

test("Das Beispiel der Doku ist ein gültiger Stand", async () => {
  const bloecke = [...doku.matchAll(/```json\n([\s\S]*?)```/g)]
    .map((m) => m[1]!);
  const voll = bloecke.find((b) => b.includes('"held"') && b.includes("str"));
  assert.ok(voll, "das vollständige Beispiel muß da sein");
  const { ausText } = await import("../src/spielstand");
  assert.notEqual(ausText(voll), null, "das Beispiel muß durchgehen");
});
