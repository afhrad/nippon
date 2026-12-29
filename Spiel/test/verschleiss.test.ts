import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { VERSCHLEISS_AB, hundPruefen, sackPruefen } from "../src/zustaende";
import { BAUM, HAIN, hainSetzen, ORT_DER_MEDITATION } from "../src/ende";
import { SACK, WACHHUND } from "../src/held";
import { RATIONEN_VON } from "../src/laden";
import type { Charakter } from "../src/typen";

function held(): Charakter {
  const waren = new Array(64).fill(0) as number[];
  waren[SACK] = 1;
  waren[WACHHUND] = 1;
  for (let i = RATIONEN_VON; i < RATIONEN_VON + 6; i++) waren[i] = 5;
  return { waren } as unknown as Charakter;
}

const trifft = (): number => 255;    // >= 240
const trifftNicht = (): number => 0;

test("Die Schwelle steht bei 240 - CMP #240", () => {
  assert.equal(VERSCHLEISS_AB, 240);
});

test("Meist passiert nichts", () => {
  const h = held();
  assert.equal(sackPruefen(h, trifftNicht), false);
  assert.equal(hundPruefen(h, trifftNicht), false);
  assert.equal(h.waren[SACK], 1);
  assert.equal(h.waren[WACHHUND], 1);
});

test("Reisst der Sack, verdirbt alle Nahrung", () => {
  const h = held();
  assert.equal(sackPruefen(h, trifft), true);
  assert.equal(h.waren[SACK], 0);
  // `LDX #5 / STA FOOD,X`: sechs Plaetze, alle leer.
  for (let i = RATIONEN_VON; i < RATIONEN_VON + 6; i++) {
    assert.equal(h.waren[i], 0, `Platz ${i}`);
  }
});

test("Wer zwei Saecke hat, verliert nur einen", () => {
  const h = held();
  h.waren[SACK] = 2;
  assert.equal(sackPruefen(h, trifft), false, "noch nicht der letzte");
  assert.equal(h.waren[SACK], 1);
  // Und die Nahrung ist noch da - `DEC SACK / BNE SACKCHKB`.
  assert.equal(h.waren[RATIONEN_VON], 5);
});

test("Ohne Sack ist nichts zu verlieren", () => {
  const h = held();
  h.waren[SACK] = 0;
  assert.equal(sackPruefen(h, trifft), false);
  assert.equal(h.waren[RATIONEN_VON], 5, "die Nahrung bleibt");
});

test("Der Hund laeuft irgendwann weg", () => {
  const h = held();
  assert.equal(hundPruefen(h, trifft), true);
  assert.equal(h.waren[WACHHUND], 0);
  // Und wer keinen hat, verliert auch keinen.
  assert.equal(hundPruefen(h, trifft), false);
});

test("Der Hain hat sechs Stellen um die Schule", () => {
  assert.equal(HAIN.length, 6);
  for (const ort of HAIN) {
    const dx = Math.abs(ort.spalte - ORT_DER_MEDITATION.spalte);
    const dy = Math.abs(ort.zeile - ORT_DER_MEDITATION.zeile);
    assert.ok(dx <= 2 && dy <= 2, `${ort.spalte}/${ort.zeile} liegt nah`);
    assert.ok(dx > 0 || dy > 0, "aber nicht auf der Schule selbst");
  }
});

test("Je gefundenem Berg ein Baum", () => {
  const welt = JSON.parse(readFileSync(
    new URL("../public/daten/welt.json", import.meta.url), "utf-8"),
  ) as { breite: number; kacheln: { name: string }[] };
  assert.equal(welt.kacheln[BAUM]?.name, "Baum", "Kachel 7 ist ein Baum");

  const karte = new Uint8Array(readFileSync(
    new URL("../public/daten/weltkarte.bin", import.meta.url)));
  // Ohne Berge waechst nichts.
  assert.equal(hainSetzen(karte, welt.breite, 0), 0);
  // Mit allen sechs steht der Kreis.
  assert.equal(hainSetzen(karte, welt.breite, 63), 6);
  for (const ort of HAIN) {
    assert.equal(karte[ort.zeile * welt.breite + ort.spalte]! & 63, BAUM);
  }
});

test("Ein einzelner Berg setzt genau einen Baum", () => {
  const welt = JSON.parse(readFileSync(
    new URL("../public/daten/welt.json", import.meta.url), "utf-8"),
  ) as { breite: number };
  const karte = new Uint8Array(readFileSync(
    new URL("../public/daten/weltkarte.bin", import.meta.url)));
  assert.equal(hainSetzen(karte, welt.breite, 1), 1);
  let baeume = 0;
  for (const ort of HAIN) {
    if ((karte[ort.zeile * welt.breite + ort.spalte]! & 63) === BAUM) baeume++;
  }
  assert.equal(baeume, 1);
});
