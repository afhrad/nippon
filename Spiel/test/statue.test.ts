import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  BETRUEGEN, durchgang, ERWACHT, IN_FRIEDEN, KEINE_RUESTUNG, KEINE_WAFFE,
  NICHTS_BESONDERES, opfern, statueAnreden, ZUM_GEBEN, type Opferstatue,
} from "../src/statue";
import { held } from "./helfer";

const AKUJI: Opferstatue = {
  spalte: 30, zeile: 2, zielSpalte: 17, zielZeile: 3,
  waagerecht: true, anzahl: 1, kachel: 3, ware: 1,
};

test("Die Statue erwacht nur auf ihrem eigenen Platz", () => {
  // `CBUDDAT` führt halbe Felder: 30/2 ist die Kachel 15/1.
  assert.equal(statueAnreden(AKUJI, 15, 1).art, "verlangt");
  assert.equal(statueAnreden(AKUJI, 16, 1).art, "nichts");
  assert.equal(statueAnreden(AKUJI, 15, 2).art, "nichts");
});

test("Ohne Statue in der Stadt geschieht nichts", () => {
  assert.equal(statueAnreden(null, 15, 1).art, "nichts");
});

test("Sie nennt die Ware, die sie verlangt", () => {
  const was = statueAnreden(AKUJI, 15, 1);
  assert.deepEqual(was, { art: "verlangt", ware: 1 });
});

test("Wer die Ware nicht hat, will betrügen", () => {
  const h = held();
  h.waren[1] = 0;
  assert.equal(opfern(h, AKUJI).art, "fehlt");
});

test("Das Opfer nimmt genau ein Stück", () => {
  const h = held();
  h.waren[1] = 3;
  assert.equal(opfern(h, AKUJI).art, "angenommen");
  assert.equal(h.waren[1], 2);
});

test("Wer seine getragene Waffe opfert, steht ohne da", () => {
  // `CPX MOMWEAPON / LDA #19 / STA MOMWEAPON`
  const h = held();
  h.waren[1] = 1;
  h.waffe = 1;
  opfern(h, AKUJI);
  assert.equal(h.waffe, KEINE_WAFFE);
});

test("Eine andere Waffe läßt die getragene in Ruhe", () => {
  const h = held();
  h.waren[1] = 1;
  h.waffe = 5;
  opfern(h, AKUJI);
  assert.equal(h.waffe, 5);
});

test("Rüstung zählt ab 16 — `TXA / SBC #16 / CMP MOMARMOR`", () => {
  const h = held();
  const statue = { ...AKUJI, ware: 18 };
  h.waren[18] = 1;
  h.ruestung = 2;
  opfern(h, statue);
  assert.equal(h.ruestung, KEINE_RUESTUNG);
});

test("Ab Platz 24 bleibt die Ausrüstung unberührt", () => {
  const h = held();
  const statue = { ...AKUJI, ware: 25 };
  h.waren[25] = 2;
  h.waffe = 1;
  h.ruestung = 2;
  opfern(h, statue);
  assert.equal(h.waffe, 1);
  assert.equal(h.ruestung, 2);
  assert.equal(h.waren[25], 1);
});

test("Waagerecht setzt STATUEEXE Kachel neben Kachel", () => {
  const felder = durchgang({ ...AKUJI, waagerecht: true, anzahl: 3 });
  assert.deepEqual(felder, [
    { spalte: 17, zeile: 3 }, { spalte: 18, zeile: 3 }, { spalte: 19, zeile: 3 },
  ]);
});

test("Senkrecht zählt der Schritt 64 — eine Zeile abwärts", () => {
  const felder = durchgang({ ...AKUJI, waagerecht: false, anzahl: 3 });
  assert.deepEqual(felder, [
    { spalte: 17, zeile: 3 }, { spalte: 17, zeile: 4 }, { spalte: 17, zeile: 5 },
  ]);
});

test("Die Texte passen in die Rolle", () => {
  for (const z of [...ERWACHT, ZUM_GEBEN, ...NICHTS_BESONDERES,
                   IN_FRIEDEN, ...BETRUEGEN]) {
    assert.ok(z.length <= 21, `${z} ist ${z.length} Zeichen lang`);
  }
});

test("Vierundzwanzig Städte tragen eine Opferstatue", () => {
  const st = JSON.parse(readFileSync(
    new URL("../public/daten/staedte.json", import.meta.url), "utf8"));
  const mit = st.staedte.filter((s: { opferstatue: unknown }) => s.opferstatue);
  assert.equal(mit.length, 24);
  for (const s of mit) {
    const b = s.opferstatue;
    assert.ok(b.anzahl >= 1 && b.anzahl <= 128);
    assert.ok(b.ware >= 0 && b.ware < 64);
    assert.ok(b.zielSpalte < 64 && b.zielZeile < 64);
  }
});
