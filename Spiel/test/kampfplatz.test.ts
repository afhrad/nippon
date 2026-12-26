import test from "node:test";
import assert from "node:assert/strict";
import {
  GRENZE_LINKS, GRENZE_OBEN, GRENZE_RECHTS, GRENZE_UNTEN, inRuhe,
  kampfschritt, rueckweg, ruhelage, RUHE_SPALTE, RUHE_ZEILE,
} from "../src/kampfplatz";
import { FIGUR_SPALTE, FIGUR_ZEILE } from "../src/typen";

test("Die Ruhelage ist der gewöhnliche Platz der Figur", () => {
  // `SETPLRSPR`: ATTACKSPA = 18, ATTACKZEI = 6 — in halben Feldern.
  assert.equal(RUHE_SPALTE, 18);
  assert.equal(RUHE_ZEILE, 6);
  // Halbiert sind das genau FIGUR_SPALTE und FIGUR_ZEILE.
  assert.equal(RUHE_SPALTE >> 1, FIGUR_SPALTE);
  assert.equal(RUHE_ZEILE >> 1, FIGUR_ZEILE);
  assert.ok(inRuhe(ruhelage()));
});

test("Die Grenzen stehen in PLPOSCDAT: 0, 11, 0, 36", () => {
  assert.deepEqual(
    [GRENZE_OBEN, GRENZE_UNTEN, GRENZE_LINKS, GRENZE_RECHTS],
    [0, 11, 0, 36]);
});

test("Der Kampfplatz ist so groß wie das Kartenfenster", () => {
  // 37 mal 12 halbe Felder sind 18,5 mal 6 ganze. Das Fenster zeigt
  // 20 mal 6,5 Kacheln — die Fläche paßt also hinein.
  const spalten = (GRENZE_RECHTS - GRENZE_LINKS + 1) / 2;
  const zeilen = (GRENZE_UNTEN - GRENZE_OBEN + 1) / 2;
  assert.equal(spalten, 18.5);
  assert.equal(zeilen, 6);
});

test("Am Rand fällt der Schritt aus", () => {
  assert.equal(kampfschritt({ spalte: 18, zeile: 0 }, "oben"), null);
  assert.equal(kampfschritt({ spalte: 18, zeile: 11 }, "unten"), null);
  assert.equal(kampfschritt({ spalte: 0, zeile: 6 }, "links"), null);
  assert.equal(kampfschritt({ spalte: 36, zeile: 6 }, "rechts"), null);
});

test("Innerhalb geht es Schritt für Schritt", () => {
  assert.deepEqual(kampfschritt({ spalte: 18, zeile: 6 }, "oben"),
    { spalte: 18, zeile: 5 });
  assert.deepEqual(kampfschritt({ spalte: 18, zeile: 6 }, "rechts"),
    { spalte: 19, zeile: 6 });
});

test("Die ganze Fläche ist erreichbar", () => {
  let platz = ruhelage();
  // Bis in die linke obere Ecke.
  for (let i = 0; i < 40; i++) platz = kampfschritt(platz, "links") ?? platz;
  for (let i = 0; i < 20; i++) platz = kampfschritt(platz, "oben") ?? platz;
  assert.deepEqual(platz, { spalte: 0, zeile: 0 });
  // Und in die rechte untere.
  for (let i = 0; i < 40; i++) platz = kampfschritt(platz, "rechts") ?? platz;
  for (let i = 0; i < 20; i++) platz = kampfschritt(platz, "unten") ?? platz;
  assert.deepEqual(platz, { spalte: 36, zeile: 11 });
});

test("Der Rückweg nimmt erst die Zeile, dann die Spalte — ATTCKEND", () => {
  // `LDA ATTACKZEI / CMP #6 / BEQ ATTCKENDB`: Erst wenn die Zeile paßt,
  // kümmert sich die Routine um die Spalte.
  assert.equal(rueckweg({ spalte: 0, zeile: 0 }), "unten");
  assert.equal(rueckweg({ spalte: 36, zeile: 11 }), "oben");
  assert.equal(rueckweg({ spalte: 0, zeile: 6 }), "rechts");
  assert.equal(rueckweg({ spalte: 36, zeile: 6 }), "links");
  assert.equal(rueckweg(ruhelage()), null);
});

test("Der Rückweg führt von überall in die Mitte", () => {
  for (let sp = 0; sp <= 36; sp += 4) {
    for (let ze = 0; ze <= 11; ze++) {
      let platz = { spalte: sp, zeile: ze };
      let schritte = 0;
      for (; schritte < 64; schritte++) {
        const wohin = rueckweg(platz);
        if (!wohin) break;
        platz = kampfschritt(platz, wohin) ?? platz;
      }
      assert.ok(inRuhe(platz), `von ${sp}/${ze} nicht angekommen`);
      assert.ok(schritte < 64, `von ${sp}/${ze} zu viele Schritte`);
    }
  }
});
