import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { erfahrungsrang, erscheint, stand, type Gegnerart } from "../src/kampf";
import { FLUCHGEGNER, fluchgegner } from "../src/raetsel";
import { STUFENNAMEN } from "../src/status";

test("Jeder Stand kostet 1024 Erfahrungspunkte", () => {
  assert.equal(stand(0), 0);
  assert.equal(stand(1023), 0);
  assert.equal(stand(1024), 1);
  assert.equal(stand(9215), 8);
  assert.equal(stand(9216), 9);
});

test("Beim Shogun ist Schluß — CMP #10 / LDA #9", () => {
  assert.equal(stand(20000), 9);
  assert.equal(stand(65535), 9);
});

test("Es sind zehn Stände, vom Eta zum Shogun", () => {
  assert.equal(STUFENNAMEN.length, 10);
  assert.equal(STUFENNAMEN[0], "ETA");
  assert.equal(STUFENNAMEN[9], "SHOGUN");
});

test("Die Begegnungsrate kennt den Deckel nicht — SETMENEMY", () => {
  // `LEVELCHK` deckelt bei neun, `SETMENEMY` rechnet weiter. Wer über
  // den Shogun hinauskommt, bleibt Shogun, trifft aber mehr Gegner.
  assert.equal(stand(20000), 9);
  assert.equal(erfahrungsrang(20000), 19);
  assert.equal(erfahrungsrang(65535), 63);
});

/** Eine Gegnerart, von der hier nur die Schwelle zählt. */
function art(schwelle: number, nurNachts = false): Gegnerart {
  return { schwelle, nurNachts } as Gegnerart;
}

test("Wer erfahrener ist, trifft häufiger auf Gegner", () => {
  // `SBC MOMTYP / CMP RANDOM`: Der Rang senkt die Schwelle.
  const wurf = () => 100;
  assert.equal(erscheint(art(150), 0, false, wurf), false);
  assert.equal(erscheint(art(150), 60, false, wurf), true);
});

test("Schwelle null heißt immer — BEQ SETMENEMX", () => {
  assert.equal(erscheint(art(0), 0, false, () => 0), true);
});

test("Nachtgegner bleiben am Tag fort", () => {
  assert.equal(erscheint(art(0, true), 99, false, () => 0), false);
  assert.equal(erscheint(art(0, true), 0, true, () => 0), true);
});

test("Der Verfolger richtet sich nach dem Stand", () => {
  // SHP14R0DT: Riesen, Behemoth, Harpie, Tatsu.
  assert.deepEqual([...FLUCHGEGNER], [18, 22, 24, 27]);
  assert.equal(fluchgegner(0), 18);
  assert.equal(fluchgegner(1), 22);
  assert.equal(fluchgegner(2), 24);
  assert.equal(fluchgegner(3), 27);
});

test("Ab dem vierten Stand bleibt es der Tatsu — CPX #4 / LDX #3", () => {
  for (let s = 4; s <= 9; s++) assert.equal(fluchgegner(s), 27);
});

test("Die vier Verfolger sind Gegner, denen man sonst kaum begegnet", () => {
  const k = JSON.parse(readFileSync(
    new URL("../public/daten/kampf.json", import.meta.url), "utf8"));
  const namen = FLUCHGEGNER.map((n) => k.gegner[n].name);
  assert.deepEqual(namen, ["Riesen", "Behemoth", "Harpie", "Tatsu"]);
  // Ihre Schwellen liegen so hoch, daß sie im gewöhnlichen Spiel selten
  // sind — als Fluch erscheinen sie dafür als einzige.
  for (const n of FLUCHGEGNER) assert.ok(k.gegner[n].schwelle >= 200);
});
