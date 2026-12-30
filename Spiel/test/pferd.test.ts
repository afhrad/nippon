import { test } from "node:test";
import assert from "node:assert/strict";

import { neuerHeld } from "../src/held";
import { feld, halbfeld } from "../src/halbfeld";
import {
  aufsteigen, AUFRUFE_JE_SCHRITT, fliegbar, landen, LANDEKACHEL, LANDEWEG,
  pferdLahm,
  PFERD_ZUSTAND, VOID,
} from "../src/pferd";
import { AUF_PFERD, AUF_SCHIFF, KarteMitSchiff, ZU_FUSS }
  from "../src/schiff";
import { pferdepflege } from "../src/dienste";
import { Bytekarte } from "../src/karte";
import { schritt } from "../src/bewegung";
import { START } from "./startwerte";
import { BIT_UNPASSIERBAR } from "../src/typen";

const held = () => neuerHeld(START);

const NAMEN = (() => {
  const n = Array.from({ length: 64 }, (_, i) => `Kachel ${i}`);
  n[LANDEKACHEL] = "Land";
  n[VOID] = "Leere";
  n[1] = "Berge";
  return n;
})();

/** Eine Bahn aus offenem Land, `laenge` Felder breit, Rest Berge. */
function landbahn(laenge: number, breite = LANDEWEG + 20): Bytekarte {
  const f = new Uint8Array(breite * 3).fill(1 | BIT_UNPASSIERBAR);
  for (let x = 0; x < laenge; x++) f[breite + x] = LANDEKACHEL;
  return new Bytekarte(f, breite, 3, NAMEN);
}

// --- Das Fliegen --------------------------------------------------------

test("Im Flug haelt einzig der leere Rand auf", () => {
  // `PLPOSCMPC` prüft nur gegen VOID — Berge, Wasser, Wald: alles egal.
  for (const k of [0, 1, 2, 3, 20, 44, 55, 57]) {
    assert.ok(fliegbar(k), `fliegbar: ${k}`);
  }
  assert.ok(!fliegbar(VOID), "der leere Rand nicht");
});

test("Das Pferd traegt ueber Berge, der Fussgaenger nicht", () => {
  const k = landbahn(0, 6);
  const h = held();
  h.halbSpalte = halbfeld(2); h.halbZeile = halbfeld(1);
  assert.ok(!schritt(k, h, "rechts").gegangen, "zu Fuß sperrt der Berg");
  assert.equal(h.halbSpalte, halbfeld(2));

  h.gestalt = AUF_PFERD;
  assert.ok(schritt(k, h, "rechts").gegangen, "im Flug nicht");
  assert.equal(h.halbSpalte, halbfeld(2) + 1);
});

// --- Aufsitzen ----------------------------------------------------------

test("Aufsitzen geht nur zu Fuss und nicht im Kampf", () => {
  const h = held();
  assert.ok(!aufsteigen(h, true).gelungen, "nicht im Kampf");
  assert.equal(h.gestalt, ZU_FUSS);

  h.gestalt = AUF_SCHIFF;
  assert.ok(!aufsteigen(h, false).gelungen, "nicht vom Schiff aus");

  h.gestalt = ZU_FUSS;
  const folge = aufsteigen(h, false);
  assert.ok(folge.gelungen);
  assert.equal(h.gestalt, AUF_PFERD);
  assert.match(folge.text.join(" "), /STARTRICHTUNG/);
});

test("Ein lahmes Pferd traegt niemanden", () => {
  const h = held();
  assert.ok(!pferdLahm(h), "der Startcharakter hat ein heiles Pferd");
  h.schaeden[PFERD_ZUSTAND] = 1;
  assert.ok(pferdLahm(h));

  const folge = aufsteigen(h, false);
  assert.ok(!folge.gelungen);
  assert.deepEqual(folge.text, ["DAS PFERD IST LAHM"]);
  assert.equal(h.gestalt, ZU_FUSS);

  // `SHOP9` heilt es wieder — verkauft aber kein Pferd.
  pferdepflege(h);
  assert.ok(!pferdLahm(h));
  assert.ok(aufsteigen(h, false).gelungen);
});

// --- Die Landung --------------------------------------------------------

test("Die Landung gelingt nur ueber zwoelf Feldern offenem Land", () => {
  const k = landbahn(LANDEWEG + 2);
  const h = held();
  h.halbSpalte = halbfeld(0); h.halbZeile = halbfeld(1);
  h.gestalt = AUF_PFERD;

  const folge = landen(k, h, "rechts");
  assert.ok(folge.gelungen);
  assert.equal(folge.weg, LANDEWEG);
  assert.deepEqual(folge.text, ["DAS PFERD LANDET"]);
  assert.equal(h.halbSpalte, LANDEWEG, "zwoelf halbe Felder weiter");
  assert.equal(feld(h.halbSpalte), 6, "also sechs Kacheln");
  assert.equal(h.gestalt, ZU_FUSS);
  assert.ok(!pferdLahm(h), "heil geblieben");
});

test("Ein Hindernis im Auslauf macht das Pferd lahm", () => {
  // Drei Kacheln Land, dann Berge. Zwölf halbe Felder sind sechs
  // Kacheln — die Hälfte fehlt also.
  const k = landbahn(3);
  const h = held();
  h.halbSpalte = halbfeld(0); h.halbZeile = halbfeld(1);
  h.gestalt = AUF_PFERD;

  const folge = landen(k, h, "rechts");
  assert.ok(!folge.gelungen);
  assert.ok(folge.weg > 0 && folge.weg < LANDEWEG, `${folge.weg} Schritte`);
  assert.match(folge.text.join(" "), /LAHM/);
  assert.equal(h.gestalt, ZU_FUSS);
  assert.ok(pferdLahm(h));
  // `PLAYERB` ist ein wirklicher Schritt: Die mißlungene Landung
  // versetzt einen trotzdem.
  assert.equal(h.halbSpalte, folge.weg);
});

test("Der leere Rand stoppt den Auslauf sofort", () => {
  const breite = 8;
  const f = new Uint8Array(breite * 3).fill(LANDEKACHEL);
  f[breite + 3] = VOID;
  const k = new Bytekarte(f, breite, 3, NAMEN);
  const h = held();
  h.halbSpalte = halbfeld(1); h.halbZeile = halbfeld(1);
  h.gestalt = AUF_PFERD;

  const folge = landen(k, h, "rechts");
  assert.ok(!folge.gelungen);
  // Von Kachel 1 aus liegt die Leere auf Kachel 3; der Lauf endet, sobald
  // eines der beiden berührten Halbfelder dort hineinreicht.
  assert.ok(h.halbSpalte < halbfeld(3), `steht auf ${h.halbSpalte}`);
  assert.ok(pferdLahm(h));
});

test("Die Landung setzt das Pferd nie ueber zwoelf Felder hinaus", () => {
  const k = landbahn(LANDEWEG + 50);
  const h = held();
  h.halbSpalte = halbfeld(0); h.halbZeile = halbfeld(1);
  h.gestalt = AUF_PFERD;
  const folge = landen(k, h, "rechts");
  assert.equal(folge.weg, LANDEWEG, "`LDY #96` ist die Obergrenze");
  assert.equal(LANDEWEG * AUFRUFE_JE_SCHRITT, 96,
    "zwoelf Kacheln zu acht Aufrufen sind die 96 aus `LDY #96`");
  assert.ok(folge.gelungen);
});

test("Das Pferd steht am Anfang auf offenem Land bei 149/93", () => {
  // `PLNEPOS` im Startcharakter: 149, 0, 93, 0 — und dort liegt
  // wirklich Kachel 2. Die 55 kommt in der ganzen Weltkarte kein
  // einziges Mal vor; `SHIPCHK` zeichnet sie zur Laufzeit ein.
  const h = held();
  assert.equal(h.pferdX, 149);
  assert.equal(h.pferdY, 93);

  const f = new Uint8Array(200 * 100).fill(LANDEKACHEL);
  const k = new KarteMitSchiff(new Bytekarte(f, 200, 100, NAMEN), h, null);
  assert.equal(k.kachelname(149, 93), "Pferd");
  assert.ok(k.begehbar(149, 93), "ohne Sperrbit, wie beim Schiff");

  // Aufgesessen steht es nirgends mehr.
  aufsteigen(h, false);
  assert.ok(h.pferdX < 0);
  assert.equal(k.kachelname(149, 93), "Land");
});

test("Nach der Landung grast das Pferd an der neuen Stelle", () => {
  const k = landbahn(LANDEWEG + 2);
  const h = held();
  h.halbSpalte = halbfeld(0); h.halbZeile = halbfeld(1);
  aufsteigen(h, false);
  assert.ok(h.pferdX < 0, "es fliegt");
  landen(k, h, "rechts");
  // `LSTEEDB` schreibt Blockkoordinaten: ganze Kacheln. Zwölf halbe
  // Felder sind sechs.
  assert.equal(h.pferdX, LANDEWEG / 2, "dort steht es jetzt");
  assert.equal(h.pferdY, 1);
});
