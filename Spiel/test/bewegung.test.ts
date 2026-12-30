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
import { feld, halbfeld } from "../src/halbfeld";

import { schritt, zeitSchritt } from "../src/bewegung";
import { Bytekarte } from "../src/karte";
import { neuerHeld } from "../src/held";
import { fliegbar, VOID } from "../src/pferd";
import { AUF_PFERD } from "../src/schiff";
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
  return neuerHeld(beschreibung.start);
}

test("Die Karte hat die Maße des Originals", () => {
  assert.equal(welt.breite, 320);
  assert.equal(welt.hoehe, 512);
  assert.equal(felder.length, 320 * 512);
});

test("Der Startplatz liegt auf begehbarem Land", () => {
  const h = held();
  assert.equal(welt.kachelname(feld(h.halbSpalte), feld(h.halbZeile)),
    "Land");
  assert.ok(welt.begehbar(feld(h.halbSpalte), feld(h.halbZeile)));
});

test("Ein Schritt trägt ein halbes Feld weit", () => {
  // `SETMAPCTR` zählt `MAPCX128` je Schritt um **eins**, und das ist eine
  // halbe Kachel — acht Bildpunkte von sechzehn (siehe halbfeld.ts).
  const h = held();
  const vorher = { ...h };
  // nach Westen ist laut Karte Land
  const e = schritt(welt, h, "links");
  assert.ok(e.gegangen);
  assert.equal(h.halbSpalte, vorher.halbSpalte - 1);
  assert.equal(h.halbZeile, vorher.halbZeile);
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
      const h = { ...held(), halbSpalte: halbfeld(s), halbZeile: halbfeld(z) };
      const e = schritt(welt, h, "rechts");
      assert.equal(e.gegangen, false);
      assert.equal(h.halbSpalte, halbfeld(s), "Figur darf sich nicht bewegen");
      assert.equal(h.blick, "rechts", "Blickrichtung muss sich ändern");
      gefunden = true;
    }
  }
  assert.ok(gefunden, "kein geeignetes Randfeld gefunden");
});

test("Außerhalb der Karte ist Void und gesperrt", () => {
  assert.equal(welt.begehbar(-1, 0), false);
  assert.equal(welt.begehbar(0, -1), false);
  assert.equal(welt.begehbar(welt.breite, 0), false);
  assert.equal(welt.kachelname(-1, -1), "VOID");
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

test("Mokuteki steht noch nicht auf der Weltkarte", () => {
  // Stadt 38 liegt auf Feld 314/502, aber dort ist bis zum Spielende nichts:
  // Erst wenn ENDFLG gesetzt ist, wechselt EBLCKCHK drei Kartenbloecke aus und
  // laesst Bruecke, Feuerweg und Einsiedelei erscheinen (Originalanalyse 5b).
  assert.equal(welt.kachelname(314, 502), "VOID");
  // Auch die Bruecke bricht vorher im Nichts ab: Feld 303 ist die letzte.
  assert.equal(welt.kachelname(303, 509), "Brücke w");
  assert.equal(welt.kachelname(304, 509), "VOID");
  // Der Ort, an dem gebetet wird, steht dagegen von Anfang an da. Welche
  // Kachel das ist, sagt ICON6C nicht — es prueft nur die Position.
  assert.equal(welt.kachelname(292, 507), "Schule");
});

test("Das Spiel beginnt am 5. Tag im Monat des Hundes, Jahr 682", () => {
  const h = held();
  // Im Original stehen TAG=4 und MONAT=10 auf Spur 18/17, weil beide ab null
  // zaehlen; Symbol 15 rechnet das beim Anzeigen heraus (LDX TAG / INX).
  assert.deepEqual(
    { t: h.tag, mo: h.monat, j: h.jahr, s: h.stunde, alter: h.alter },
    { t: 5, mo: 11, j: 682, s: 14, alter: 20 },
  );
  assert.equal(beschreibung.monatsnamen[h.monat - 1]?.trim(), "HUNDE");
});

test("Die zwoelf Monate sind die Tierkreiszeichen", () => {
  // `ICN15BTXT` fuehrt sie im Plural, jeden mit seiner eigenen Einrueckung.
  assert.equal(beschreibung.monatsnamen.length, 12);
  assert.deepEqual(beschreibung.monatsnamen, [
    " RATTEN", " OCHSEN", "  TIGER", "  HASEN", " DRACHEN", "SCHLANGEN",
    " PFERDE", " ZIEGEN", "  AFFEN", "  HÄHNE", "  HUNDE", " KEILER",
  ]);
  // Die sechs Zeitberge nennen Monat 12, 7, 4, 5, 1 und 12 (ICON6BDAT);
  // die Autorentabelle nennt dazu Keiler, Pferd, Hase, Drache, Ratte, Keiler.
  const berge: [number, string][] = [
    [12, "KEILER"], [7, "PFERDE"], [4, "HASEN"],
    [5, "DRACHEN"], [1, "RATTEN"], [12, "KEILER"],
  ];
  for (const [monat, tier] of berge) {
    assert.equal(beschreibung.monatsnamen[monat - 1]?.trim(), tier,
      `Monat ${monat} ist der Monat des Tieres ${tier}`);
  }
});

test("60 Schritte ergeben eine Spielstunde", () => {
  const h = held();
  const stunde = h.stunde;
  for (let i = 0; i < 60; i++) zeitSchritt(h);
  assert.equal(h.stunde, stunde + 1);
  assert.equal(h.minute, 0);
});

test("Im Flug trägt das Pferd über jedes Gelände", () => {
  // `PLPOSCMPC`, der Zweig mit dem Kommentar „STUTE": Nur `VOID` hält auf.
  const h = held();
  h.gestalt = AUF_PFERD;
  let geflogen = 0;
  for (const richtung of ["oben", "unten", "links", "rechts"] as const) {
    const vorher = { spalte: h.halbSpalte, zeile: h.halbZeile };
    if (schritt(welt, h, richtung).gegangen) geflogen++;
    h.halbSpalte = vorher.spalte;
    h.halbZeile = vorher.zeile;
  }
  assert.equal(geflogen, 4);
});

test("Wo der Fußgänger steht, fliegt der Reiter weiter", () => {
  // Ein Feld suchen, das zu Fuß versperrt ist.
  let gefunden = false;
  for (let s = 100; s < 200 && !gefunden; s++) {
    for (let z = 100; z < 200; z++) {
      if (welt.begehbar(s, z) || welt.kachelAn(s, z) === VOID) continue;
      const zuFuss = held();
      zuFuss.halbSpalte = halbfeld(s); zuFuss.halbZeile = halbfeld(z - 1);
      // Das Nachbarfeld muß zu Fuß erreichbar sein, sonst prüfen wir nichts.
      if (!welt.begehbar(s, z - 1)) continue;
      assert.equal(schritt(welt, zuFuss, "unten").gegangen, false);

      const reiter = held();
      reiter.gestalt = AUF_PFERD;
      reiter.halbSpalte = halbfeld(s); reiter.halbZeile = halbfeld(z - 1);
      assert.equal(schritt(welt, reiter, "unten").gegangen, true);
      gefunden = true;
      break;
    }
  }
  assert.ok(gefunden, "kein versperrtes Feld gefunden");
});

test("Der leere Rand hält auch das Pferd auf", () => {
  assert.equal(fliegbar(VOID), false);
  for (let k = 0; k < 64; k++) {
    if (k !== VOID) assert.equal(fliegbar(k), true, `Kachel ${k}`);
  }
});
