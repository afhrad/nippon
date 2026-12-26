/** Prüft Sprite-Zeiger und Laufanimation gegen das Original. */
import assert from "node:assert/strict";
import test from "node:test";

import {
  BILDER_JE_RICHTUNG, gestaltFuerOrt, LAGEN_JE_GESTALT, RICHTUNG_NR, lage,
  lageNr, schrittAnimieren, STADTGESTALT_VERSATZ, stehen,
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

// --- Der nachgeladene Spriteblock ---------------------------------------

test("In der Stadt tragen die Gestalten 8 bis 11 die Fassung von enemy 3a", () => {
  // `WSPRLOAD` lädt acht Blöcke nach WSPRRAM ($E000). Das ist Spriteblock
  // 128, und `MESETJOBK` rechnet `64 + Gestalt * 8`: also Gestalt 8.
  // Vier Gestalten passen in den Block, 8 bis 11.
  for (let g = 0; g < 16; g++) {
    const drinnen = gestaltFuerOrt(g, true);
    const draussen = gestaltFuerOrt(g, false);
    assert.equal(draussen, g, `auf der Karte bleibt Gestalt ${g}`);
    if (g >= 8 && g <= 11) {
      assert.equal(drinnen, STADTGESTALT_VERSATZ + (g - 8),
        `Gestalt ${g} wird in der Stadt ausgetauscht`);
    } else {
      assert.equal(drinnen, g, `Gestalt ${g} bleibt auch in der Stadt`);
    }
  }
});

test("Der Lagenzeiger folgt dem Ort", () => {
  // Gestalt 9, Blick nach links (2), zweites Bild.
  assert.equal(lageNr(9, 2, 1, false), 9 * 8 + 2 * 2 + 1);
  assert.equal(lageNr(9, 2, 1, true), 17 * 8 + 2 * 2 + 1);
  // Ohne Angabe gilt die Weltkarte.
  assert.equal(lageNr(9, 2, 1), lageNr(9, 2, 1, false));
  // Eine Gestalt außerhalb des Blocks ist überall dieselbe.
  assert.equal(lageNr(13, 0, 0, true), lageNr(13, 0, 0, false));
});

test("Das Gestaltenbild traegt 160 Lagen, die letzten 32 fuer die Stadt", async () => {
  const bild = await import("node:fs/promises")
    .then((fs) => fs.readFile("public/daten/gestalten.png"));
  // PNG-Kopf: Breite steht als 32-Bit-Zahl ab Byte 16.
  const breite = bild.readUInt32BE(16);
  assert.equal(breite / 24, 160, "160 Lagen zu je 24 Punkten");
  assert.equal(STADTGESTALT_VERSATZ * 8, 128, "die Stadtfassung beginnt bei 128");
});
