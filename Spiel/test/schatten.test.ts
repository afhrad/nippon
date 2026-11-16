/** Prüft den Schattenwurf gegen das Verhalten des Originals. */
import assert from "node:assert/strict";
import test from "node:test";

import { schattenwurf } from "../src/schatten";
import { Bytekarte } from "../src/karte";
import {
  BIT_UNPASSIERBAR, BIT_VERDECKEND, FENSTER_SPALTEN, FENSTER_ZEILEN,
  FIGUR_SPALTE, FIGUR_ZEILE,
} from "../src/typen";

const BREITE = 60;
const HOEHE = 60;
const SPIELER = { spalte: 30, zeile: 30 };

/** Eine leere Wiese, in die man einzelne verdeckende Felder setzen kann. */
function wiese(verdeckend: [number, number][] = []): Bytekarte {
  const felder = new Uint8Array(BREITE * HOEHE).fill(2);
  for (const [x, y] of verdeckend) {
    felder[y * BREITE + x] = 1 | BIT_VERDECKEND | BIT_UNPASSIERBAR;
  }
  return new Bytekarte(felder, BREITE, HOEHE, ["Wasser", "Berge", "Land"]);
}

/** Fensterkoordinate → Kartenkoordinate. */
function karteAus(x: number, y: number): [number, number] {
  return [SPIELER.spalte - FIGUR_SPALTE + x, SPIELER.zeile - FIGUR_ZEILE + y];
}

function wurf(k: Bytekarte, aus = false): boolean[] {
  return schattenwurf(k, SPIELER.spalte, SPIELER.zeile, aus);
}

const an = (v: readonly boolean[], x: number, y: number): boolean =>
  v[y * FENSTER_SPALTEN + x]!;

test("Ohne hohes Gelände liegt nichts im Schatten", () => {
  const v = wurf(wiese());
  assert.equal(v.some(Boolean), false);
});

test("Zu Pferd ist der Schatten abgeschaltet", () => {
  const berg = karteAus(FIGUR_SPALTE + 2, FIGUR_ZEILE);
  const v = wurf(wiese([berg]), true);
  assert.equal(v.some(Boolean), false);
});

test("Ein Berg in derselben Zeile verdeckt den Rest der Zeile", () => {
  const x = FIGUR_SPALTE + 3;
  const v = wurf(wiese([karteAus(x, FIGUR_ZEILE)]));
  assert.equal(an(v, x, FIGUR_ZEILE), false, "der Berg selbst bleibt sichtbar");
  for (let i = x + 1; i < FENSTER_SPALTEN; i++) {
    assert.ok(an(v, i, FIGUR_ZEILE), `Feld ${i} müsste im Schatten liegen`);
  }
  for (let i = 0; i < x; i++) {
    assert.equal(an(v, i, FIGUR_ZEILE), false, `Feld ${i} liegt davor`);
  }
});

test("Ein Berg verdeckt nicht die Gegenrichtung", () => {
  const v = wurf(wiese([karteAus(FIGUR_SPALTE + 3, FIGUR_ZEILE)]));
  for (let i = 0; i < FIGUR_SPALTE; i++) {
    assert.equal(an(v, i, FIGUR_ZEILE), false, "links darf nichts verdeckt sein");
  }
});

test("Ein Berg in derselben Spalte verdeckt den Streifen dahinter", () => {
  const y = FIGUR_ZEILE + 2;
  const v = wurf(wiese([karteAus(FIGUR_SPALTE, y)]));
  assert.equal(an(v, FIGUR_SPALTE, y), false, "der Berg selbst bleibt sichtbar");
  for (let i = y + 1; i < FENSTER_ZEILEN; i++) {
    assert.ok(an(v, FIGUR_SPALTE, i), `Zeile ${i} müsste verdeckt sein`);
  }
  // Nachbarspalten bleiben frei
  assert.equal(an(v, FIGUR_SPALTE + 1, y + 1), false);
});

test("Schräg stehendes Gelände verdeckt den Viertelbereich dahinter", () => {
  const x = FIGUR_SPALTE + 2;
  const y = FIGUR_ZEILE + 2;
  const v = wurf(wiese([karteAus(x, y)]));
  assert.ok(an(v, x + 1, y + 1), "dahinter muss verdeckt sein");
  assert.ok(an(v, FENSTER_SPALTEN - 1, FENSTER_ZEILEN - 1), "bis zur Ecke");
  assert.equal(an(v, x - 1, y), false, "davor bleibt sichtbar");
  assert.equal(an(v, x, y - 1), false, "seitlich versetzt bleibt sichtbar");
});

test("Das nächste Hindernis gewinnt — dahinter wirft nichts mehr", () => {
  const nah = karteAus(FIGUR_SPALTE + 2, FIGUR_ZEILE);
  const fern = karteAus(FIGUR_SPALTE + 6, FIGUR_ZEILE);
  const v = wurf(wiese([nah, fern]));
  // Das ferne Hindernis liegt selbst im Schatten und bleibt unsichtbar.
  assert.ok(an(v, FIGUR_SPALTE + 6, FIGUR_ZEILE),
    "das verdeckte Hindernis darf nicht sichtbar werden");
});

test("Unter der Figur wirft nichts", () => {
  const v = wurf(wiese([karteAus(FIGUR_SPALTE, FIGUR_ZEILE)]));
  assert.equal(v.some(Boolean), false);
});

test("Eine Mauer links verdeckt nach links, nicht nach rechts", () => {
  const x = FIGUR_SPALTE - 3;
  const v = wurf(wiese([karteAus(x, FIGUR_ZEILE)]));
  for (let i = 0; i < x; i++) assert.ok(an(v, i, FIGUR_ZEILE));
  assert.equal(an(v, FIGUR_SPALTE + 1, FIGUR_ZEILE), false);
});

test("Ein Wald oben verdeckt nach oben", () => {
  const y = FIGUR_ZEILE - 2;
  const v = wurf(wiese([karteAus(FIGUR_SPALTE + 1, y)]));
  assert.ok(an(v, FIGUR_SPALTE + 2, y - 1), "schräg dahinter");
  assert.equal(an(v, FIGUR_SPALTE + 1, FIGUR_ZEILE + 1), false, "unterhalb nicht");
});

test("Die Figur selbst steht nie im Schatten", () => {
  const ringsum: [number, number][] = [];
  for (let dx = -2; dx <= 2; dx++) {
    for (let dy = -2; dy <= 2; dy++) {
      if (dx || dy) ringsum.push(karteAus(FIGUR_SPALTE + dx, FIGUR_ZEILE + dy));
    }
  }
  const v = wurf(wiese(ringsum));
  assert.equal(an(v, FIGUR_SPALTE, FIGUR_ZEILE), false);
});
