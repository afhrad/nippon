import test from "node:test";
import assert from "node:assert/strict";
import { feld } from "../src/halbfeld";
import { readFileSync } from "node:fs";
import { ZEITTOR_LINKS, ZEITTOR_RECHTS } from "../src/bild";

const daten = new URL("../public/daten/", import.meta.url);
const welt = JSON.parse(readFileSync(new URL("welt.json", daten), "utf8"));
const karte = new Uint8Array(readFileSync(new URL("weltkarte.bin", daten)));

test("Die beiden Torkacheln heißen so, wie sie heißen", () => {
  assert.equal(welt.kacheln[ZEITTOR_LINKS].name, "Zeittor l");
  assert.equal(welt.kacheln[ZEITTOR_RECHTS].name, "Zeittor r");
});

test("Auf der Weltkarte stehen genau dreizehn Zeittore", () => {
  const stellen: [number, number][] = [];
  for (let i = 0; i < karte.length; i++) {
    if (karte[i] === ZEITTOR_LINKS) stellen.push([i % 320, Math.floor(i / 320)]);
  }
  assert.equal(stellen.length, 13);
  assert.equal(welt.tore.length, 13);
});

test("Jedes Tor ist zwei Kacheln breit: links 60, rechts 61", () => {
  for (let i = 0; i < karte.length; i++) {
    if (karte[i] !== ZEITTOR_LINKS) continue;
    assert.equal(karte[i + 1], ZEITTOR_RECHTS,
      `bei ${i % 320}/${Math.floor(i / 320)} fehlt der rechte Flügel`);
  }
});

test("Das Tor steht eine Zeile über dem Feld, auf dem man es betritt", () => {
  // `TELFIELD` läuft auf Knopfdruck; man steht darunter und geht hindurch.
  for (const t of welt.tore) {
    // Die Torstelle zählt in halben Feldern und ist ungerade: Man steht
    // genau zwischen den beiden Flügeln. `feld` gibt die linke Kachel.
    const sp = feld(t.spalte);
    const ze = feld(t.zeile) - 1;
    assert.equal(karte[ze * 320 + sp], ZEITTOR_LINKS,
      `über ${t.spalte}/${t.zeile} steht kein Zeittor`);
    assert.equal(karte[ze * 320 + sp + 1], ZEITTOR_RECHTS);
  }
});

test("Es gibt so viele Ziele wie Tore — TELFLDDAT", () => {
  // `TELFLDDAT DAT 34,19,0,33,25,18,29,14,31,11,36,32,21`
  assert.equal(welt.torziele.length, 13);
  assert.deepEqual(welt.torziele, [34, 19, 0, 33, 25, 18, 29, 14, 31, 11, 36, 32, 21]);
});

test("LTIMER mit 1 wartet 66,5 Millisekunden", () => {
  // Timer A steht auf $FFFF; ein Durchlauf sind 65536 Takte.
  const ms = 65536 / 985248 * 1000;
  assert.ok(Math.abs(ms - 66.5) < 0.1, `${ms}`);
  // Acht Takte: eine gute halbe Sekunde.
  assert.ok(Math.abs(ms * 8 - 532) < 2, `${ms * 8}`);
});
