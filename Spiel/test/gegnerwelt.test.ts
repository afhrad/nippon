/** Prüft Erscheinen, Ziehen und Angreifen der Gegner. */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import assert from "node:assert/strict";
import { feld, halbfeld } from "../src/halbfeld";
import test from "node:test";

import { Gegnerwelt, istNacht, wartezeit, zielfeld }
  from "../src/gegnerwelt";
import { GEGNER_PLAETZE, type Kampfdaten, type Zufall } from "../src/kampf";
import { Bytekarte } from "../src/karte";
import { neuerHeld } from "../src/held";
import { startBei } from "./startwerte";
import type { Charakter } from "../src/typen";

const hier = dirname(fileURLToPath(import.meta.url));
const daten = JSON.parse(
  readFileSync(join(hier, "..", "public", "daten", "kampf.json"), "utf8"),
) as Kampfdaten;

/** Eine freie Wiese, 200 × 200 Felder. */
function wiese(): Bytekarte {
  return new Bytekarte(new Uint8Array(200 * 200).fill(2), 200, 200, ["Wasser", "Berge", "Land"]);
}

function held(): Charakter {
  return neuerHeld(startBei(halbfeld(100), halbfeld(100)));
}

/** Zufallsquelle mit fester Folge. */
function folge(...werte: number[]): Zufall {
  let i = 0;
  return () => werte[i++ % werte.length]!;
}

test("Es erscheinen höchstens drei Gegner", () => {
  const w = new Gegnerwelt(daten, folge(0, 0, 50, 7, 3, 9));
  const k = wiese();
  const h = held();
  for (let i = 0; i < 20; i++) w.erscheinenLassen(k, h);
  assert.ok(w.gegner.length <= GEGNER_PLAETZE, `${w.gegner.length} Gegner`);
});

test("Ein erschienener Gegner hat die Werte seiner Art", () => {
  // erster Wurf wählt die Art: 0 → Fledermaus (Schwelle 0, erscheint immer)
  const w = new Gegnerwelt(daten, folge(0, 0, 5, 3, 1, 2));
  const g = w.erscheinenLassen(wiese(), held());
  assert.ok(g, "kein Gegner erschienen");
  assert.equal(g.art, 0);
  assert.equal(g.trefferpunkte, daten.gegner[0]!.trefferpunkte);
});

test("Gegner erscheinen nicht direkt neben der Figur", () => {
  const w = new Gegnerwelt(daten, folge(0, 0, 9, 3, 1, 2));
  const h = held();
  const g = w.erscheinenLassen(wiese(), h);
  if (g) {
    const nah = Math.abs(g.spalte - feld(h.halbSpalte)) <= 2 && Math.abs(g.zeile - feld(h.halbZeile)) <= 2;
    assert.equal(nah, false, "Gegner stand zu nah");
  }
});

test("Gegner erscheinen nicht auf unpassierbarem Grund", () => {
  const nurWasser = new Bytekarte(
    new Uint8Array(200 * 200).fill(0 | 64), 200, 200, ["Wasser"],
  );
  const w = new Gegnerwelt(daten, folge(0, 0, 5, 3, 1, 2, 8, 4));
  for (let i = 0; i < 10; i++) w.erscheinenLassen(nurWasser, held());
  assert.equal(w.gegner.length, 0);
});

test("Ein feindseliger Gegner greift an, wenn er daneben steht", () => {
  const w = new Gegnerwelt(daten, folge(1));
  const h = held();
  w.gegner.push({
    art: 2, spalte: feld(h.halbSpalte) + 1, zeile: feld(h.halbZeile),
    trefferpunkte: 18, feindlich: true, richtung: 1, bild: 0, wartet: 1,
  });
  const zug = w.ziehen(wiese(), h, false);
  assert.equal(zug.nah.length, 1);
});

test("Verstecken verhindert jeden Angriff", () => {
  const w = new Gegnerwelt(daten, folge(1));
  const h = held();
  w.gegner.push({
    art: 27, spalte: feld(h.halbSpalte) + 1, zeile: feld(h.halbZeile),
    trefferpunkte: 60, feindlich: true, richtung: 1, bild: 0, wartet: 1,
  });
  assert.equal(w.ziehen(wiese(), h, true).nah.length, 0,
    "versteckt darf niemand angreifen");
});

test("Friedliche Gegner greifen nicht an", () => {
  const w = new Gegnerwelt(daten, folge(1, 2));
  const h = held();
  w.gegner.push({
    art: 15, spalte: feld(h.halbSpalte) + 1, zeile: feld(h.halbZeile),
    trefferpunkte: 5, feindlich: false, richtung: 1, bild: 0, wartet: 1,
  });
  assert.equal(w.ziehen(wiese(), h, false).nah.length, 0);
});

test("Gegner laufen nicht ineinander oder in die Figur", () => {
  const w = new Gegnerwelt(daten, folge(1, 0));
  const h = held();
  w.gegner.push(
    { art: 0, spalte: feld(h.halbSpalte) + 3, zeile: feld(h.halbZeile), trefferpunkte: 6, feindlich: true, richtung: 1, bild: 0, wartet: 1 },
    { art: 0, spalte: feld(h.halbSpalte) + 4, zeile: feld(h.halbZeile), trefferpunkte: 6, feindlich: true, richtung: 1, bild: 0, wartet: 1 },
  );
  for (let i = 0; i < 10; i++) w.ziehen(wiese(), h, false);
  const plaetze = new Set(w.gegner.map((g) => `${g.spalte},${g.zeile}`));
  assert.equal(plaetze.size, w.gegner.length, "zwei Gegner auf einem Feld");
  assert.ok(!w.gegner.some((g) => g.spalte === feld(h.halbSpalte) && g.zeile === feld(h.halbZeile)));
});

test("Gegner außerhalb des Fensters verschwinden", () => {
  const w = new Gegnerwelt(daten, folge(1));
  const h = held();
  w.gegner.push({
    art: 0, spalte: feld(h.halbSpalte) + 80, zeile: feld(h.halbZeile), trefferpunkte: 6,
    feindlich: false, richtung: 1, bild: 0, wartet: 9,
  });
  w.aufraeumen(h);
  assert.equal(w.gegner.length, 0);
});

test("Das Zielfeld liegt in Blickrichtung", () => {
  const h = held();
  h.blick = "oben";
  assert.deepEqual(zielfeld(h), [100, 99]);
  h.blick = "rechts";
  assert.deepEqual(zielfeld(h), [101, 100]);
});

test("Nachts erscheinen andere Wesen als am Tag", () => {
  assert.equal(istNacht(23), true);
  assert.equal(istNacht(12), false);
  const nachtarten = daten.gegner.filter((g) => g.nurNachts).map((g) => g.name);
  assert.deepEqual(nachtarten.sort(), [
    "Mörder", "Ninja", "Paar Augen", "Schatten", "Vampir",
  ], "genau diese fünf tragen ECOL Bit 6");
  assert.ok(!nachtarten.includes("Händler"));
});

test("Ein frei gewordener Platz bleibt erst einmal leer — SETETIMER", () => {
  // Nach `leeren` traegt jeder der drei Plaetze eine Wartezeit aus
  // `SETETIMER`: SMSTPCTR (0–255) und SMBITCTR (1–4) verschachtelt,
  // also im Mittel rund 512 Durchlaeufe. Vorher erscheint nichts,
  // auch wenn die Art immer erscheinen wuerde.
  const w = new Gegnerwelt(daten, folge(0, 0, 5, 3, 1, 2));
  w.leeren();
  const k = wiese();
  const h = held();
  assert.equal(w.erscheinenLassen(k, h), undefined, "zu frueh erschienen");
  // Ein einzelner Zug reicht nicht: Er zaehlt knapp vier Durchlaeufe.
  w.takt(4);
  assert.equal(w.erscheinenLassen(k, h), undefined, "nach einem Zug erschienen");
  // Nach genug Zeit dagegen schon.
  w.takt(2000);
  assert.ok(w.erscheinenLassen(k, h), "nach der Wartezeit kam keiner");
});

test("Die Wartezeit liegt im Bereich, den SETETIMER aufspannt", () => {
  // SMSTPCTR 0–255, SMBITCTR 1–4. Eine Null bei SMSTPCTR ist keine
  // kurze, sondern die laengste Runde: DEC macht daraus 255.
  for (const [bit, stp, erwartet] of
      [[0, 1, 1], [0, 0, 256], [3, 255, 1023], [1, 128, 384],
       [3, 0, 1024]] as const) {
    assert.equal(wartezeit(folge(bit, stp)), erwartet,
      `SMBITCTR ${bit}, SMSTPCTR ${stp}`);
  }
});

test("Mehr Plaetze werden nicht nachgeschoben, als es gibt", () => {
  // Zahl der Wesen plus Zahl der wartenden Plaetze bleibt drei: Ein
  // Wesen, das aus dem Bild laeuft, gibt seinen Platz zurueck.
  const w = new Gegnerwelt(daten, folge(0, 0, 5, 3, 1, 2));
  const k = wiese();
  const h = held();
  for (let i = 0; i < 40; i++) { w.takt(5000); w.erscheinenLassen(k, h); }
  assert.equal(w.gegner.length, GEGNER_PLAETZE);
  // Der Held geht weit fort: alle drei fallen aus dem Fenster.
  h.halbSpalte = halbfeld(180); h.halbZeile = halbfeld(180);
  w.aufraeumen(h);
  assert.equal(w.gegner.length, 0);
  // Und sofort danach erscheint keiner — die Plaetze ruhen wieder.
  assert.equal(w.erscheinenLassen(k, h), undefined, "sofort nachgeschoben");
});

/** E-037 — die Wesen gehen mit in den Spielstand. */
test("alsStand gibt Abschriften, keine Verweise", () => {
  const w = new Gegnerwelt(daten, folge(0, 0, 50, 7, 3, 9));
  w.erscheinenLassen(wiese(), held());
  const stand = w.alsStand();
  assert.equal(stand.length, w.gegner.length);
  const vorher = stand[0]!.trefferpunkte;
  w.gegner[0]!.trefferpunkte = 1;
  assert.equal(stand[0]!.trefferpunkte, vorher,
               "der Stand aendert sich nicht mehr mit");
});

test("ausStand stellt Stellung und Trefferpunkte wieder her", () => {
  const w = new Gegnerwelt(daten, folge(5));
  w.ausStand([
    { art: 3, spalte: 120, zeile: 150, trefferpunkte: 7, feindlich: true,
      richtung: 2, bild: 0, wartet: 4 },
    { art: 11, spalte: 118, zeile: 152, trefferpunkte: 2, feindlich: false,
      richtung: 0, bild: 1, wartet: 1 },
  ]);
  assert.equal(w.gegner.length, 2);
  assert.equal(w.gegner[0]?.art, 3);
  assert.equal(w.gegner[0]?.trefferpunkte, 7);
  assert.equal(w.gegner[0]?.feindlich, true);
  assert.equal(w.gegner[1]?.spalte, 118);
  assert.equal(w.gegner[1]?.bild, 1);
});

test("ausStand nimmt nicht mehr Wesen an, als es Plaetze gibt", () => {
  const w = new Gegnerwelt(daten, folge(5));
  const einer = { art: 1, spalte: 10, zeile: 10, trefferpunkte: 3,
                  feindlich: true, richtung: 0, bild: 0 as const, wartet: 1 };
  w.ausStand(Array.from({ length: 9 }, () => ({ ...einer })));
  assert.equal(w.gegner.length, GEGNER_PLAETZE);
  // Zahl der Wartezaehler plus Zahl der Wesen ist stets GEGNER_PLAETZE:
  // sind alle Plaetze besetzt, darf nichts Neues erscheinen.
  w.takt(255);
  const vorher = w.gegner.length;
  w.erscheinenLassen(wiese(), held());
  assert.equal(w.gegner.length, vorher, "kein vierter Gegner");
});

test("ausStand raeumt ab, was vorher dastand", () => {
  const w = new Gegnerwelt(daten, folge(0, 0, 50, 7, 3, 9));
  w.erscheinenLassen(wiese(), held());
  assert.ok(w.gegner.length > 0);
  w.ausStand([]);
  assert.equal(w.gegner.length, 0);
});
