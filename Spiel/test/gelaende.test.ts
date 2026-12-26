/**
 * Die Geländewirkungen — `PLKOL0` bis `PLKOL6`.
 *
 * Siehe Dokumentation/Zustaende.md, Abschnitt 5a.
 */
import assert from "node:assert/strict";
import test from "node:test";

import {
  AMULETT_VON_HI, gelaendetakt, gelaendewirkung, RING_VON_IGAKU,
  SOGRICHTUNGEN, SOGSCHRITTE, todeszeilen, wirkungsklasse, WIRKUNGSKLASSEN,
} from "../src/gelaende";
import { AUF_PFERD, AUF_SCHIFF, ZU_FUSS } from "../src/schiff";
import { BIT_UNPASSIERBAR } from "../src/typen";
import { ROLLE_SPALTEN } from "../src/rolle";
import type { Charakter } from "../src/typen";

function held(): Charakter {
  return {
    spalte: 100, zeile: 200, blick: "unten", bild: 0,
    str: 20, bew: 18, ges: 16, tre: 30, wit: 12, treBruch: 0,
    maxStr: 24, maxBew: 24, maxGes: 24, maxTre: 40, maxWit: 24,
    gold: 300, alter: 18,
    minute: 0, stunde: 12, tag: 1, monat: 1, jahr: 682,
    waffe: 0, ruestung: 0,
    kenntnisse: new Array<number>(20).fill(0),
    waren: new Array<number>(77).fill(0),
    schaeden: new Array<number>(32).fill(0),
    erfahrung: 0, stufe: 0, erfahrungZaehler: 0, beuteZaehler: 0,
    hunger: 10, schlaf: 10, krankheit: 0,
    widerstand: 20, widerstandMax: 20, fluch: 0, fluchTyp: 255,
    schiffX: 255, schiffY: 255, schiffOrt: 0, schiffMerker: 0,
    fremdschiffX: -1, fremdschiffY: 0, fremdschiffOrt: 0,
    artefakte: 0,
    gestalt: 0, eigenesSchiff: false,
    pferdX: 255, pferdY: 255,
    staerkeZaehler: 0, alteMaxStr: 0,
  };
}

const GESPERRT = BIT_UNPASSIERBAR;
const nie = () => 255;        // RANDOM so hoch, dass nichts zufällig greift
const immer = () => 0;        // RANDOM 0: die Viertelchance greift

test("Nur sechs Gelaendearten wirken ueberhaupt", () => {
  assert.equal(WIRKUNGSKLASSEN.size, 15, "15 Kacheln, aber nur 7 Klassen");
  const wirksam = [...WIRKUNGSKLASSEN.keys()].sort((a, b) => a - b);
  assert.deepEqual(wirksam,
    [0, 6, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 62]);
  // Alles andere ist folgenlos — Wiese, Wald, Berg, Weg, Stadt ...
  for (const k of [1, 2, 3, 7, 30, 43, 55, 61, 63]) {
    assert.equal(wirkungsklasse(k), 0, `Kachel ${k}`);
  }
});

test("Im Wasser schwimmt man und verliert Kraft", () => {
  const h = held();
  const folge = gelaendetakt(h, 0, true, 255, false);
  assert.deepEqual(folge, { tod: null, sog: null, text: [] });
  assert.equal(h.str, 18, "-2 Staerke");
  assert.equal(h.ges, 14, "-2 Gesundheit");
  assert.equal(h.tre, 29, "-1 Trefferpunkt");
});

test("Geschwommen wird nur zu Fuss und nur ganz im Wasser", () => {
  // `LDA SHAPE / BNE PLKOL0X`
  for (const gestalt of [AUF_SCHIFF, AUF_PFERD]) {
    const h = held();
    h.gestalt = gestalt;
    gelaendetakt(h, 0, true, 255, false);
    assert.equal(h.str, 20, `Gestalt ${gestalt} bleibt verschont`);
  }
  // `LDA PLRRAM1 / AND PLRRAM2 / AND #64`: beide Haelften gesperrt
  const halb = held();
  halb.gestalt = ZU_FUSS;
  gelaendetakt(halb, 0, false, 255, false);
  assert.equal(halb.str, 20, "halb am Ufer kostet nichts");
});

test("Der Sumpf steckt jedes vierte Mal an", () => {
  const h = held();
  assert.deepEqual(gelaendetakt(h, 6, false, 64, false).text, [],
    "RANDOM 64 liegt schon ausserhalb (BCS)");
  assert.equal(h.widerstand, 20);

  gelaendetakt(h, 6, false, 63, false);
  assert.equal(h.widerstand, 15, "-5 Widerstandskraft");
});

test("Unter zehn kommt die Warnung, unter null die Krankheit", () => {
  const h = held();
  h.widerstand = 12;
  assert.deepEqual(gelaendetakt(h, 6, false, 0, false).text,
    ["IHR KÖNNTET ERKRANKEN"]);
  assert.equal(h.widerstand, 7);

  const k = held();
  k.widerstand = 3;
  assert.deepEqual(gelaendetakt(k, 6, false, 0, false).text,
    ["IHR SEID KRANK"]);
  assert.equal(k.widerstand, 0);
  assert.equal(k.krankheit, 1);
});

test("Wer krank ist, wird im Sumpf nicht kraenker", () => {
  const h = held();
  h.krankheit = 1;
  h.widerstand = 20;
  gelaendetakt(h, 6, false, 0, false);
  assert.equal(h.widerstand, 20, "SICKPTR ungleich null: sofort zurueck");
});

test("Der Ring von Igaku schuetzt vor dem Sumpf", () => {
  const h = held();
  h.artefakte = 1 << RING_VON_IGAKU;
  gelaendetakt(h, 6, false, 0, false);
  assert.equal(h.widerstand, 20);
  assert.equal(h.krankheit, 0);
});

test("Feuer kostet immer drei und drei", () => {
  for (const k of [18, 19, 20, 21, 22, 23, 24, 25, 26]) {
    const h = held();
    gelaendetakt(h, k, false, 255, false);
    assert.equal(h.tre, 27, `Kachel ${k}: -3 Trefferpunkte`);
    assert.equal(h.ges, 13, `Kachel ${k}: -3 Gesundheit`);
  }
});

test("Das Amulett von Hi schuetzt vor dem Feuer", () => {
  const h = held();
  h.artefakte = 1 << AMULETT_VON_HI;
  gelaendetakt(h, 18, false, 255, false);
  assert.equal(h.tre, 30);
  assert.equal(h.ges, 16);
});

test("Im Feuer stirbt man vor Entkraeftung, nicht im Kampf", () => {
  // `CALCABI CPX #3 / LDA #3 / JMP GAMEEND` — GAMENDTXT Stueck 3.
  const h = held();
  h.tre = 2;
  assert.equal(gelaendetakt(h, 18, false, 255, false).tod, "entkraeftung");
  assert.equal(h.tre, 0, "unter null wird nicht gezaehlt");
  assert.ok(todeszeilen("entkraeftung")[1]?.includes("ENTKRÄFTUNG"));
});

test("Genau drei Trefferpunkte ueberlebt man noch", () => {
  const h = held();
  h.tre = 3;
  assert.equal(gelaendetakt(h, 18, false, 255, false).tod, null,
    "BCS CALCAMIB: null ist kein Unterlauf");
  assert.equal(h.tre, 0);
});

test("Das Nichts toetet ohne Umschweife", () => {
  const h = held();
  const folge = gelaendetakt(h, 62, false, 255, false);
  assert.equal(folge.tod, "nichts");
  assert.equal(h.tre, 30, "kein Schaden, einfach vorbei");
  assert.ok(todeszeilen("nichts")[0]?.includes("NICHTS"));
});

test("Drei Stroemungen, keine nach Sueden", () => {
  assert.equal(SOGRICHTUNGEN.get(3), "oben");    // Kachel 15
  assert.equal(SOGRICHTUNGEN.get(4), "links");   // Kachel 16
  assert.equal(SOGRICHTUNGEN.get(5), "rechts");  // Kachel 17
  assert.equal(SOGRICHTUNGEN.size, 3, "SOGFLG kennt nur 0, 2 und 3");

  const h = held();
  assert.equal(gelaendetakt(h, 15, false, 255, false).sog, "oben");
  assert.equal(gelaendetakt(h, 16, false, 255, false).sog, "links");
  assert.equal(gelaendetakt(h, 17, false, 255, false).sog, "rechts");
});

test("Eine laufende Stroemung wird nicht erneuert", () => {
  // `LDX SOGCTR / BEQ PLKOL4A / BPL PLKOL4X`
  const h = held();
  assert.equal(gelaendetakt(h, 15, false, 255, true).sog, null);
  assert.equal(SOGSCHRITTE, 2);
});

test("Die Stroemung packt auch das Schiff, das Schwimmen nicht", () => {
  const h = held();
  h.gestalt = AUF_SCHIFF;
  const folge = gelaendetakt(h, 16, true, 255, false);
  assert.equal(folge.sog, "links", "der Sog wirkt vor PLKOL0");
  assert.equal(h.str, 20, "PLKOL0 prueft SHAPE und gibt auf");
});

test("Zwei verschiedene Feuerfelder kosten doppelt", () => {
  // `PLPCMPIN` wertet beide Kacheln aus, und nur bei Gleichheit einmal.
  const zwei = held();
  gelaendewirkung(zwei, 18, 22, nie, false);
  assert.equal(zwei.tre, 24, "zweimal -3");
  assert.equal(zwei.ges, 10);

  const eins = held();
  gelaendewirkung(eins, 18, 18, nie, false);
  assert.equal(eins.tre, 27, "gleiche Kachel: einmal -3");
  assert.equal(eins.ges, 13);
});

test("Das Sperrbit stoert die Kachelnummer nicht", () => {
  const h = held();
  gelaendewirkung(h, 18 | GESPERRT, 18 | GESPERRT, nie, false);
  assert.equal(h.tre, 27, "Feuer wirkt auch mit gesetztem Bit 6");

  // Wasser wirkt nur, wenn beide Haelften gesperrt sind.
  const nass = held();
  gelaendewirkung(nass, 0 | GESPERRT, 0 | GESPERRT, nie, false);
  assert.equal(nass.str, 18);

  const ufer = held();
  gelaendewirkung(ufer, 0 | GESPERRT, 0, nie, false);
  assert.equal(ufer.str, 20, "eine Haelfte frei: kein Schwimmen");
});

test("Zwei verschiedene Suempfe wuerfeln zweimal", () => {
  const h = held();
  gelaendewirkung(h, 6, 6 | GESPERRT, immer, false);
  assert.equal(h.widerstand, 10, "zweimal -5");
});

test("Die Todesmeldungen passen in die Rolle", () => {
  for (const art of ["entkraeftung", "nichts"] as const) {
    for (const z of todeszeilen(art)) {
      assert.ok(z.length <= ROLLE_SPALTEN, `"${z}" ist ${z.length} Zeichen`);
    }
  }
  // Die Autoren haben die Umbrueche ausgemessen: "IHR SEID IM NICHTS" passt
  // in eine Zeile, "IHR SEID VOR ENTKRAEFTUNG" nicht — darum steht vor dem
  // einen Grund ein Steuerbyte 1 und vor dem anderen keines.
  assert.deepEqual(todeszeilen("nichts")[0], "IHR SEID IM NICHTS");
  assert.deepEqual(todeszeilen("entkraeftung").slice(0, 2),
    ["IHR SEID", "VOR ENTKRÄFTUNG"]);
  assert.equal("VERSUCHT ES ERNEUT...".length, ROLLE_SPALTEN,
    "genau die Breite der Rolle");
});
