/** Prüft Sprite-Zeiger und Laufanimation gegen das Original. */
import assert from "node:assert/strict";
import test from "node:test";

import {
  BILDER_JE_RICHTUNG, LAGEN_JE_GESTALT, RICHTUNG_NR, lage, lageNr,
  schrittAnimieren, stehen,
} from "../src/animation";
import { richtungAus } from "../src/gegnerwelt";

test("Jede Gestalt hat vier Richtungen zu je zwei Bildern", () => {
  assert.equal(LAGEN_JE_GESTALT, 8);
  assert.equal(BILDER_JE_RICHTUNG, 2);
});

test("Die Richtungen folgen MAPMOVDAT: oben, unten, links, rechts", () => {
  assert.deepEqual(RICHTUNG_NR, { oben: 0, unten: 1, links: 2, rechts: 3 });
});

test("Der Zeiger ist Gestalt mal acht plus Richtung mal zwei plus Bild", () => {
  assert.equal(lage(0, "oben", 0), 0);
  assert.equal(lage(0, "oben", 1), 1);
  assert.equal(lage(0, "unten", 0), 2);
  assert.equal(lage(0, "links", 0), 4);
  assert.equal(lage(0, "rechts", 1), 7);
  assert.equal(lage(12, "rechts", 1), 12 * 8 + 3 * 2 + 1);
});

test("Die Lagen einer Gestalt überschneiden sich nicht", () => {
  const gesehen = new Set<number>();
  for (const r of ["oben", "unten", "links", "rechts"] as const) {
    for (const b of [0, 1]) {
      const l = lage(5, r, b);
      assert.ok(!gesehen.has(l), `Lage ${l} doppelt`);
      gesehen.add(l);
      assert.ok(l >= 5 * 8 && l < 6 * 8, "Lage liegt außerhalb der Gestalt");
    }
  }
  assert.equal(gesehen.size, 8);
});

test("Ein Schritt schaltet das Bild um, wie EOR #1 im Original", () => {
  const lauf = { bild: 0 as 0 | 1 };
  schrittAnimieren(lauf);
  assert.equal(lauf.bild, 1);
  schrittAnimieren(lauf);
  assert.equal(lauf.bild, 0);
});

test("Stehenbleiben führt auf das Grundbild zurück", () => {
  const lauf = { bild: 1 as 0 | 1 };
  stehen(lauf);
  assert.equal(lauf.bild, 0);
  stehen(lauf);
  assert.equal(lauf.bild, 0, "mehrfaches Stehen ändert nichts");
});

test("Beim Laufen wechseln sich genau zwei Bilder ab", () => {
  const lauf = { bild: 0 as 0 | 1 };
  const folge: number[] = [];
  for (let i = 0; i < 6; i++) {
    schrittAnimieren(lauf);
    folge.push(lauf.bild);
  }
  assert.deepEqual(folge, [1, 0, 1, 0, 1, 0]);
});

test("Der Bewegungsversatz ergibt die richtige Richtungsnummer", () => {
  assert.equal(richtungAus([0, -1]), RICHTUNG_NR.oben);
  assert.equal(richtungAus([0, 1]), RICHTUNG_NR.unten);
  assert.equal(richtungAus([-1, 0]), RICHTUNG_NR.links);
  assert.equal(richtungAus([1, 0]), RICHTUNG_NR.rechts);
});

test("lageNr und lage stimmen überein", () => {
  assert.equal(lageNr(7, RICHTUNG_NR.links, 1), lage(7, "links", 1));
});

test("Die Richtungsnummer wird auf vier begrenzt", () => {
  assert.equal(lageNr(0, 4, 0), lageNr(0, 0, 0), "4 verhält sich wie 0");
  assert.equal(lageNr(0, 0, 2), lageNr(0, 0, 0), "Bild 2 verhält sich wie 0");
});
