/**
 * Die Positionsrechnung in halben Feldern — `PLRPOSX`, `RIGHTPOS`,
 * `PLPOSIT`. Belege in Dokumentation/Datenformate.md, „Die Figur geht in
 * halben Feldern".
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import {
  beruehrteFelder, feld, halbfeld, HALBER_VERSATZ, punktversatz, stehtGerade,
} from "../src/halbfeld";
import { KACHEL } from "../src/typen";

const daten = join(dirname(fileURLToPath(import.meta.url)), "..", "public",
  "daten");
const welt = JSON.parse(readFileSync(join(daten, "welt.json"), "utf8")) as {
  start: { spalte: number; zeile: number };
  tore: { spalte: number; zeile: number }[];
  zeitberge: ({ spalte: number; zeile: number } | null)[];
};

test("Eine halbe Kachel ist die Haelfte einer ganzen", () => {
  // `RAMPOS LDA B / LSR`: Der Kachelzugriff halbiert.
  assert.equal(feld(0), 0);
  assert.equal(feld(1), 0, "die halbe Stelle gehoert noch zur linken Kachel");
  assert.equal(feld(2), 1);
  assert.equal(feld(249), 124, "Akuji: der linke Turm");
  assert.equal(halbfeld(124), 248);
  assert.equal(feld(halbfeld(37)), 37, "hin und zurueck");
});

test("RIGHTPOS verlangt, dass beide Koordinaten gerade sind", () => {
  // ```
  // RIGHTPOS  ... LSR / PHP / ASL ... PLP / BCS RIGHTPOSX
  // ```
  assert.ok(stehtGerade(10, 20));
  assert.ok(!stehtGerade(11, 20), "Spalte halb");
  assert.ok(!stehtGerade(10, 21), "Zeile halb");
  assert.ok(!stehtGerade(11, 21), "beides halb");
});

test("Der Startcharakter steht diagonal zwischen vier Feldern", () => {
  // Der stärkste Beleg: 243 und 271 sind beide ungerade.
  assert.deepEqual([welt.start.spalte, welt.start.zeile], [243, 271]);
  assert.ok(!stehtGerade(welt.start.spalte, welt.start.zeile));
});

test("Ein Schritt beruehrt zwei Halbfelder nebeneinander", () => {
  // `PLPOSDATX DAT 0,0,255,2,0` und `PLPOSDATS DAT 1,1,0,0,1`:
  // Die Figur belegt zwei mal zwei Halbfelder, vor ihr liegen also zwei.
  // Steht sie ausgerichtet, fallen beide auf dieselbe Kachel.
  const [a, b] = beruehrteFelder(20, 40, "rechts");
  assert.deepEqual([a.spalte, a.zeile], [11, 20]);
  assert.deepEqual([b.spalte, b.zeile], [11, 20], "dieselbe Kachel");

  // Eine halbe Zeile tiefer sind es zwei verschiedene.
  const [c, d] = beruehrteFelder(20, 41, "rechts");
  assert.deepEqual([c.spalte, c.zeile], [11, 20]);
  assert.deepEqual([d.spalte, d.zeile], [11, 21], "die Kachel darunter");
});

test("Unter der Figur liegen ihre beiden Ecken", () => {
  // Der fuenfte Eintrag: `(0,0)` und `(+1,+1)`.
  const [a, b] = beruehrteFelder(20, 40, "unterMir");
  assert.deepEqual([a.spalte, a.zeile], [10, 20]);
  assert.deepEqual([b.spalte, b.zeile], [10, 20]);

  const [c, d] = beruehrteFelder(21, 41, "unterMir");
  assert.deepEqual([c.spalte, c.zeile], [10, 20]);
  assert.deepEqual([d.spalte, d.zeile], [11, 21], "schraeg versetzt");
});

test("Die halbe Stellung verschiebt das Bild um acht Punkte", () => {
  // `SETEPOSIN`: `LDA MAPCX128 / LSR / LDA #0 / BCC .. / SBC #8`
  assert.equal(punktversatz(10), 0);
  assert.equal(punktversatz(11), -HALBER_VERSATZ);
  assert.equal(HALBER_VERSATZ * 2, KACHEL, "zwei halbe sind eine ganze");
});

test("Jedes Zeittor und jeder Zeitberg steht auf einer halben Stelle", () => {
  for (const t of welt.tore) {
    assert.ok(!stehtGerade(t.spalte, t.zeile), `Tor ${t.spalte}/${t.zeile}`);
  }
  for (const b of welt.zeitberge) {
    assert.ok(b && !stehtGerade(b.spalte, b.zeile));
  }
});
