/**
 * Prüft die Bewegung gegen die echte Weltkarte.
 *
 *     npm test
 *
 * Läuft unter Node, lädt `public/daten/weltkarte.bin` direkt von der Platte.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import assert from "node:assert/strict";
import test from "node:test";

import { schritt, zeitSchritt } from "../src/bewegung";
import { Bytekarte } from "../src/karte";
import type { Charakter, Weltdaten } from "../src/typen";

const hier = dirname(fileURLToPath(import.meta.url));
const daten = join(hier, "..", "public", "daten");

const beschreibung = JSON.parse(
  readFileSync(join(daten, "welt.json"), "utf8"),
) as Weltdaten;
const felder = new Uint8Array(readFileSync(join(daten, "weltkarte.bin")));
// Welt hat einen privaten Konstruktor für den Browser; hier bauen wir direkt.
const welt = new Bytekarte(
  felder, beschreibung.breite, beschreibung.hoehe,
  beschreibung.kacheln.map((k) => k.name),
);

function held(): Charakter {
  const s = beschreibung.start;
  return {
    spalte: s.spalte, zeile: s.zeile, blick: "unten",
    str: s.str, bew: s.bew, ges: s.ges, tre: s.tre, wit: s.wit,
    gold: s.gold, alter: s.alter,
    minute: 0, stunde: s.stunde, tag: s.tag, monat: s.monat, jahr: s.jahr,
  };
}

test("Die Karte hat die Maße des Originals", () => {
  assert.equal(welt.breite, 320);
  assert.equal(welt.hoehe, 512);
  assert.equal(felder.length, 320 * 512);
});

test("Der Startplatz liegt auf begehbarem Land", () => {
  const h = held();
  assert.equal(welt.kachelname(h.spalte, h.zeile), "Land");
  assert.ok(welt.begehbar(h.spalte, h.zeile));
});

test("Ein Schritt auf freies Feld bewegt die Figur", () => {
  const h = held();
  const vorher = { ...h };
  // nach Westen ist laut Karte Land
  const e = schritt(welt, h, "links");
  assert.ok(e.gegangen);
  assert.equal(h.spalte, vorher.spalte - 1);
  assert.equal(h.zeile, vorher.zeile);
  assert.equal(h.blick, "links");
});

test("Wasser und Berge sind unpassierbar", () => {
  let wasser = 0;
  let berg = 0;
  for (let z = 0; z < welt.hoehe; z++) {
    for (let s = 0; s < welt.breite; s++) {
      const name = welt.kachelname(s, z);
      if (name === "Wasser" && !welt.begehbar(s, z)) wasser++;
      if (name === "Berge" && !welt.begehbar(s, z)) berg++;
    }
  }
  // Rund 99 % der Wasser- und Bergfelder tragen das Sperrbit.
  assert.ok(wasser > 89000, `nur ${wasser} gesperrte Wasserfelder`);
  assert.ok(berg > 14000, `nur ${berg} gesperrte Bergfelder`);
});

test("Ein versperrter Schritt dreht nur die Figur", () => {
  // Ein Feld suchen, das an Wasser grenzt
  let gefunden = false;
  for (let z = 100; z < 200 && !gefunden; z++) {
    for (let s = 100; s < 200 && !gefunden; s++) {
      if (!welt.begehbar(s, z) || welt.begehbar(s + 1, z)) continue;
      const h = { ...held(), spalte: s, zeile: z };
      const e = schritt(welt, h, "rechts");
      assert.equal(e.gegangen, false);
      assert.equal(h.spalte, s, "Figur darf sich nicht bewegen");
      assert.equal(h.blick, "rechts", "Blickrichtung muss sich ändern");
      assert.match(e.meldung, /KEIN DURCHKOMMEN$/);
      gefunden = true;
    }
  }
  assert.ok(gefunden, "kein geeignetes Randfeld gefunden");
});

test("Außerhalb der Karte ist Void und gesperrt", () => {
  assert.equal(welt.begehbar(-1, 0), false);
  assert.equal(welt.begehbar(0, -1), false);
  assert.equal(welt.begehbar(welt.breite, 0), false);
  assert.equal(welt.kachelname(-1, -1), "Void");
});

test("Die Spielzeit läuft wie im Original", () => {
  const h = held();
  h.minute = 59;
  h.stunde = 23;
  h.tag = 31;
  h.monat = 12;
  const jahr = h.jahr;
  const alter = h.alter;
  zeitSchritt(h);
  assert.deepEqual(
    { m: h.minute, s: h.stunde, t: h.tag, mo: h.monat },
    { m: 0, s: 0, t: 1, mo: 1 },
  );
  assert.equal(h.jahr, jahr + 1);
  assert.equal(h.alter, alter + 1, "einmal je Spieljahr altern");
});

test("60 Schritte ergeben eine Spielstunde", () => {
  const h = held();
  const stunde = h.stunde;
  for (let i = 0; i < 60; i++) zeitSchritt(h);
  assert.equal(h.stunde, stunde + 1);
  assert.equal(h.minute, 0);
});
