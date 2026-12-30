import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ausDerStadt, durchsTor, KEIN_TORSYMBOL, torAn } from "../src/versetzen";
import { HOECHSTES_TELALTER, telfage } from "../src/zeit";
import { TORSYMBOL } from "../src/held";
import { held } from "./helfer";
import type { Weltdaten } from "../src/typen";

const daten = join(import.meta.dirname, "..", "public", "daten");
const welt = (): Weltdaten =>
  JSON.parse(readFileSync(join(daten, "welt.json"), "utf8")) as Weltdaten;

/**
 * Die Zeitkette: Tore, magische Felder und die Jahre, die beides kostet.
 */

test("GPOSRAM hat dreizehn Tore, TELFLDDAT dreizehn Ziele", () => {
  const w = welt();
  assert.equal(w.tore.length, 13);
  assert.equal(w.torziele.length, 13);
  for (const t of w.tore) {
    // In halben Feldern, und alle dreizehn stehen ungerade.
    assert.ok(t.spalte >= 0 && t.spalte < 640, `Spalte ${t.spalte}`);
    assert.ok(t.zeile >= 0 && t.zeile < 1024, `Zeile ${t.zeile}`);
    assert.equal(t.spalte % 2, 1, `Tor auf ${t.spalte}`);
  }
});

test("jedes Torziel ist eine Stadt, die es gibt", () => {
  const w = welt();
  const st = JSON.parse(readFileSync(join(daten, "staedte.json"), "utf8")) as
    { staedte: { nr: number }[] };
  const nummern = new Set(st.staedte.map((s) => s.nr));
  for (const z of w.torziele) assert.ok(nummern.has(z), `Stadt ${z} fehlt`);
});

test("ein Tor ohne Torsymbol bleibt zu", () => {
  const h = held();
  h.waren[TORSYMBOL] = 0;
  const was = durchsTor(h, 0, welt().torziele);
  assert.equal(was.art, "nichts");
  assert.deepEqual(was.art === "nichts" ? was.text : [], KEIN_TORSYMBOL);
});

test("das Tor verbraucht ein Symbol und führt in seine Stadt", () => {
  const h = held();
  h.waren[TORSYMBOL] = 3;
  const was = durchsTor(h, 2, welt().torziele);
  // TELFLDDAT[2] = 0, also AKUJI.
  assert.deepEqual(was, { art: "inStadt", stadt: 0 });
  assert.equal(h.waren[TORSYMBOL], 2, "eines ist fort");
});

test("torAn findet nur das genaue Feld", () => {
  const tore = welt().tore;
  const t = tore[0]!;
  assert.equal(torAn(tore, t.spalte, t.zeile), 0);
  assert.equal(torAn(tore, t.spalte + 1, t.zeile), -1);
});

test("MAGFIELD setzt ein Feld über dem Tor ab", () => {
  const tore = welt().tore;
  const was = ausDerStadt(tore, 3);
  assert.equal(was.art, "aufKarte");
  if (was.art !== "aufKarte") return;
  assert.equal(was.spalte, tore[3]!.spalte);
  // `SBC #1`: sonst stünde man sofort wieder auf dem Tor.
  assert.equal(was.zeile, tore[3]!.zeile - 1);
});

test("achtzehn Städte haben ein magisches Feld, alle zeigen auf ein Tor", () => {
  const st = JSON.parse(readFileSync(join(daten, "staedte.json"), "utf8")) as
    { staedte: { nr: number; magischesFeld: number[] | null }[] };
  const mit = st.staedte.filter((s) => s.magischesFeld !== null);
  assert.equal(mit.length, 18);
  for (const s of mit) {
    const f = s.magischesFeld!;
    assert.ok(f[2]! >= 0 && f[2]! < 13, `Stadt ${s.nr}: Tor ${f[2]}`);
  }
});

test("TELFAGE altert null bis sieben Jahre", () => {
  const gesehen = new Set<number>();
  for (let w = 0; w < 64; w++) {
    const h = held({ alter: 30 });
    const folge = telfage(h, () => w);
    assert.equal(folge.jahre, w & 7);
    assert.equal(h.alter, 30 + (w & 7));
    assert.equal(folge.tod, false);
    gesehen.add(folge.jahre);
  }
  assert.equal(gesehen.size, 8, "alle acht Werte kommen vor");
});

test("TELFAGE tötet ab achtzig", () => {
  const h = held({ alter: HOECHSTES_TELALTER - 3 });
  const folge = telfage(h, () => 7);
  assert.equal(h.alter, HOECHSTES_TELALTER + 4);
  assert.equal(folge.tod, true);
});

test("das Datum rückt beim Versetzen nicht vor", () => {
  const h = held({ alter: 30, jahr: 662, monat: 5, tag: 12 });
  telfage(h, () => 6);
  assert.equal(h.jahr, 662);
  assert.equal(h.monat, 5);
  assert.equal(h.tag, 12);
  assert.equal(h.alter, 36, "nur das Alter wächst");
});
