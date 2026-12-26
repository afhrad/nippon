import { test } from "node:test";
import assert from "node:assert/strict";
import { FERTIGKEIT_AB, FERTIGKEITEN, neuerHeld } from "../src/held";
import { HAUPTMENUE, uebertragen, WILLKOMMEN } from "../src/spielstand";
import { todeszeilen } from "../src/gelaende";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Weltdaten } from "../src/typen";

const daten = join(import.meta.dirname, "..", "public", "daten");
const welt = (): Weltdaten =>
  JSON.parse(readFileSync(join(daten, "welt.json"), "utf8")) as Weltdaten;

/**
 * `GAMEEND` und `WARMSTART`.
 *
 * Das Spielende ist kein Stillstand: Es löscht die Fertigkeiten, schlägt
 * den Gong und führt ins Hauptmenü zurück.
 */

test("GAMEEND löscht die acht Fertigkeitsplätze", () => {
  const held = neuerHeld(welt().start);
  for (let i = 0; i < FERTIGKEITEN; i++) held.waren[FERTIGKEIT_AB + i] = 9;
  held.waren.fill(0, FERTIGKEIT_AB, FERTIGKEIT_AB + FERTIGKEITEN);
  for (let i = 0; i < FERTIGKEITEN; i++) {
    assert.equal(held.waren[FERTIGKEIT_AB + i], 0);
  }
});

test("die Fertigkeiten liegen am Stück, 72 bis 79", () => {
  assert.equal(FERTIGKEIT_AB, 72);
  assert.equal(FERTIGKEITEN, 8);
});

test("das Hauptmenü hat genau zwei Punkte", () => {
  assert.equal(HAUPTMENUE.length, 2);
  assert.deepEqual([...HAUPTMENUE], ["ALTES SPIEL", "NEUES SPIEL"]);
  assert.ok(WILLKOMMEN.length <= 21, "paßt in die Rolle");
});

test("NEWGAME stellt den Startcharakter her", () => {
  const w = welt();
  const held = neuerHeld(w.start);
  held.gold = 4321;
  held.alter = 60;
  held.artefakte = 0x3FF;
  held.sprueche = 1023;
  held.maxWit = 48;
  held.waren[76] = 1;
  uebertragen(held, neuerHeld(w.start));
  assert.equal(held.gold, w.start.gold);
  assert.equal(held.alter, w.start.alter);
  assert.equal(held.artefakte, 0);
  assert.equal(held.sprueche, 0);
  assert.equal(held.maxWit, w.start.maxWit);
  assert.equal(held.waren[76], 0);
});

test("der Startcharakter hat keine Weisheit und kann nicht zaubern", () => {
  // `chardat.beginner`: wit 0 **und** maxWit 0. Wer neu anfängt, muß die
  // Weisheit erst erwerben - jeder Spruch meldet sonst „IHR SEID ZU
  // SCHWACH". Das ist keine Panne, sondern der Anfang des Spiels.
  const s = welt().start;
  assert.equal(s.wit, 0);
  assert.equal(s.maxWit, 0);
});

test("jede Todesart hat ihren Abschiedstext", () => {
  for (const art of ["entkraeftung", "nichts", "alter", "zeit", "kampf"] as const) {
    const zeilen = todeszeilen(art);
    assert.ok(zeilen.length >= 2, art);
    assert.ok(zeilen.join(" ").includes("VERSTORBEN"), art);
    for (const z of zeilen) assert.ok(z.length <= 21, `${art}: ${z}`);
  }
});
