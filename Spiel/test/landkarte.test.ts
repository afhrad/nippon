import test from "node:test";
import assert from "node:assert/strict";
import { STADT_KANTE, kachelfarben } from "../src/landkarte";

test("Eine Stadtkarte faßt 4096 Felder — MAPRAM hält 16 Sektoren", () => {
  assert.equal(STADT_KANTE * STADT_KANTE, 4096);
});

/** Ein Streifen aus zwei 2 × 2-Kacheln. */
function streifen(): ImageData {
  const d = new Uint8ClampedArray(4 * 4 * 2);
  const setz = (x: number, y: number, r: number, g: number,
                b: number, a: number) => {
    const i = (y * 4 + x) * 4;
    d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = a;
  };
  // Kachel 0: drei rote Punkte und ein grüner — Rot gewinnt.
  setz(0, 0, 200, 0, 0, 255); setz(1, 0, 200, 0, 0, 255);
  setz(0, 1, 200, 0, 0, 255); setz(1, 1, 0, 200, 0, 255);
  // Kachel 1: ein blauer Punkt, der Rest schwarzer Grund.
  setz(2, 0, 0, 0, 255, 255);
  setz(3, 0, 0, 0, 0, 255); setz(2, 1, 0, 0, 0, 255); setz(3, 1, 0, 0, 0, 255);
  return { data: d, width: 4, height: 2, colorSpace: "srgb" } as ImageData;
}

test("Die Kachelfarbe ist die häufigste, nicht der Durchschnitt", () => {
  const f = kachelfarben(streifen(), 2, 2);
  assert.equal(f[0], "rgb(200,0,0)");
});

test("Schwarzer Grund zählt nicht mit", () => {
  // Drei schwarze Punkte und ein blauer: Blau kennzeichnet die Kachel.
  assert.equal(kachelfarben(streifen(), 2, 2)[1], "rgb(0,0,255)");
});

test("Eine ganz durchsichtige Kachel wird schwarz", () => {
  const d = new Uint8ClampedArray(4 * 4);
  const leer = { data: d, width: 2, height: 2, colorSpace: "srgb" } as ImageData;
  assert.equal(kachelfarben(leer, 2, 1)[0], "rgb(0,0,0)");
});
