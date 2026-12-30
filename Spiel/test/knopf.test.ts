/**
 * Prüft, was der Knopfdruck auslöst.
 *
 * Hintergrund: Das Betreten einer Stadt ging nicht, weil zuerst das gewählte
 * Symbol ausgewertet wurde. Voreingestellt ist „Gehen", und das kehrte sofort
 * zurück. Im Original geht der Ort vor (PLAYERC).
 */
import assert from "node:assert/strict";
import test from "node:test";

import { knopfdruck } from "../src/knopf";
import type { Stadtdaten } from "../src/stadt";

const akuji: Stadtdaten = {
  nr: 0, name: "AKUJI", region: "BAUMALLEE",
  startSpalte: 16, startZeile: 64,
  weltSpalte: 124, weltZeile: 156, personen: [],
  wechselkachel: null, festerGegner: null, gegnerwahl: 0, nachruecken: 1, fuellkachel: 1,
  schiffplatz: [255, 255], tavernenplatz: [255, 255], magischesFeld: null,
  opferstatue: null,
};

test("Auf einer Stadt öffnet der Knopf die Stadt", () => {
  const was = knopfdruck(true, akuji, 1);
  assert.deepEqual(was, { art: "stadt", stadt: akuji });
});

test("Der Ort geht vor dem Symbol — auch bei Angreifen oder Sprechen", () => {
  for (const symbol of [0, 1, 2, 7, 19]) {
    const was = knopfdruck(true, akuji, symbol);
    assert.equal(was.art, "stadt", `Symbol ${symbol} darf nicht vorgehen`);
  }
});

test("Ohne Stadt wirkt das gewählte Symbol", () => {
  assert.deepEqual(knopfdruck(true, undefined, 2), { art: "symbol", nr: 2 });
  assert.deepEqual(knopfdruck(true, undefined, 0), { art: "symbol", nr: 0 });
});

test("In einer Stadt wird keine Stadt betreten", () => {
  assert.deepEqual(knopfdruck(false, akuji, 2), { art: "symbol", nr: 2 });
});

test("Das voreingestellte Symbol Gehen verhindert das Betreten nicht", () => {
  // Genau der gemeldete Fehler: gewaehlt = 1 ist die Voreinstellung.
  assert.equal(knopfdruck(true, akuji, 1).art, "stadt");
});
