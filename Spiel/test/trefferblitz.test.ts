import test from "node:test";
import assert from "node:assert/strict";
import {
  BLITZ_DAUER_MS, BLITZ_FARBEN, BLITZ_MS, Trefferblitze,
} from "../src/trefferblitz";

test("Ohne Treffer blitzt nichts", () => {
  const b = new Trefferblitze();
  assert.ok(b.leer);
  assert.equal(b.farbe(0, 1000), null);
});

test("Ein Treffer blitzt sechzehn Rahmen lang — HITIRQ1", () => {
  // `INC V1+19,X` zählt die Farbe weiter, bis sie wieder die eigene ist.
  assert.equal(BLITZ_FARBEN, 16);
  assert.ok(Math.abs(BLITZ_MS - 20) < 0.1);
  assert.ok(Math.abs(BLITZ_DAUER_MS - 320) < 1);
});

test("Die Farbe zählt Rahmen für Rahmen weiter", () => {
  const b = new Trefferblitze();
  b.meldeSpieler(0);
  assert.equal(b.farbe(0, 0), 1);
  assert.equal(b.farbe(0, BLITZ_MS), 2);
  assert.equal(b.farbe(0, BLITZ_MS * 5), 6);
});

test("Nach einem vollen Durchlauf hört es von selbst auf", () => {
  const b = new Trefferblitze();
  b.meldeSpieler(0);
  assert.notEqual(b.farbe(0, BLITZ_MS * 15), null);
  assert.equal(b.farbe(0, BLITZ_DAUER_MS), null);
  assert.ok(b.leer, "das Bit sollte gelöscht sein");
});

test("Bit 0 ist der Spieler, die Gegner liegen dahinter", () => {
  // `LDA ZWEIERPOT,Y / ORA HITIRQFLG` mit Y = OPFER.
  const b = new Trefferblitze();
  b.meldeSpieler(0);
  b.meldeGegner(2, 0);
  assert.notEqual(b.farbe(0, 0), null);     // Spieler
  assert.notEqual(b.farbe(3, 0), null);     // Gegner 2 ist Sprite 3
  assert.equal(b.farbe(1, 0), null);        // Gegner 0 blitzt nicht
});

test("Mehrere können gleichzeitig blitzen", () => {
  const b = new Trefferblitze();
  b.meldeSpieler(0);
  b.meldeGegner(0, BLITZ_MS * 4);
  // Der Spieler ist schon weiter als der Gegner.
  assert.equal(b.farbe(0, BLITZ_MS * 6), 7);
  assert.equal(b.farbe(1, BLITZ_MS * 6), 3);
});

test("Leeren löscht alles", () => {
  const b = new Trefferblitze();
  b.meldeSpieler(0);
  b.meldeGegner(1, 0);
  assert.ok(!b.leer);
  b.leeren();
  assert.ok(b.leer);
});
