/**
 * Symbol 12 „Essen" (`ICON12`), Symbol 17 „Suchen" (`ICON17`) und
 * Symbol 18 „Schlafen" (`ICON18` / `ASLEEP`).
 *
 * Beim Essen steckt die Eigenart in der **Reihenfolge** der Rechnung: Der
 * angesammelte Hunger wird erst auf null gehoben, bevor der Nährwert
 * dazukommt — sonst ließe sich eine lange Hungerstrecke mit einer Ration
 * wegessen.
 */
import assert from "node:assert/strict";
import test from "node:test";

import {
  essen, essensliste, hoechstmenge, HOECHSTMENGE, NAEHRWERTE, NAHRUNG_VON,
  NICHTS_ZU_ESSEN, SATTGRENZE,
} from "../src/essen";
import {
  darfSchlafen, HUND_WACHT, NICHT_MUEDE, SCHLAEFT_EIN, schlafen,
  SCHLAF_SCHWELLE, SCHLAF_STUNDEN, SCHLAF_ZAEHLER, WACHT_AUF,
} from "../src/dienste";
import {
  fundzeilen, KARTENKACHEL, STATUENKACHEL, suchen, suchlage,
} from "../src/suchen";
import { AUSDAUER } from "../src/held";
import { ROLLE_SPALTEN, ROLLE_ZEILEN } from "../src/rolle";
import type { Charakter } from "../src/typen";

function held(): Charakter {
  return {
    spalte: 100, zeile: 200, blick: "unten", bild: 0,
    str: 20, bew: 18, ges: 16, tre: 30, wit: 12, treBruch: 0,
    maxStr: 24, maxBew: 24, maxGes: 24, maxTre: 40, maxWit: 24,
    gold: 1234, alter: 18,
    minute: 0, stunde: 12, tag: 1, monat: 1, jahr: 682,
    waffe: 3, ruestung: 2,
    kenntnisse: new Array<number>(20).fill(0),
    waren: new Array<number>(77).fill(0),
    schaeden: new Array<number>(32).fill(0),
    erfahrung: 500, stufe: 2, erfahrungZaehler: 0, beuteZaehler: 0,
    hunger: 10, schlaf: 2, krankheit: 0,
    widerstand: 10, widerstandMax: 10, fluch: 0, fluchTyp: 255,
    schiffX: 255, schiffY: 255, schiffOrt: 0, schiffMerker: 0,
    fremdschiffX: -1, fremdschiffY: 0, fremdschiffOrt: 0,
    pferdX: 255, pferdY: 255,
    artefakte: 0,
    gestalt: 0, eigenesSchiff: false,
    staerkeZaehler: 0, alteMaxStr: 0,
  };
}

const namen = (p: number) => ["PORTIONEN REIS", "FISCHE", "BAMBUSSPROSSEN",
  "SOJA-BOHNEN", "FRÜCHTE", "HONIGWABEN"][p - NAHRUNG_VON];

test("Der Vorrat zeigt nur, was da ist, mit der Stueckzahl", () => {
  const h = held();
  assert.deepEqual(essensliste(h, namen),
    { eintraege: [], zahlen: [], arten: [] });
  h.waren[NAHRUNG_VON] = 5;          // Reis
  h.waren[NAHRUNG_VON + 4] = 2;      // Früchte
  const l = essensliste(h, namen);
  assert.deepEqual(l.eintraege, ["PORTIONEN REIS", "FRÜCHTE"]);
  assert.deepEqual(l.zahlen, [5, 2]);
  assert.deepEqual(l.arten, [0, 4], "die Art muss mitreisen, die leeren fehlen ja");
});

test("Hoechstens neun auf einmal, und nie mehr als man hat", () => {
  const h = held();
  h.waren[NAHRUNG_VON] = 3;
  assert.equal(hoechstmenge(h, 0), 3);
  h.waren[NAHRUNG_VON] = 40;
  assert.equal(hoechstmenge(h, 0), HOECHSTMENGE);
});

test("Der Naehrwert geht auf den Zaehler, der Vorrat ab", () => {
  const h = held();
  h.hunger = 5;
  h.waren[NAHRUNG_VON + 1] = 4;      // Fische, Nährwert 2
  const aus = essen(h, 1, 3);
  assert.equal(h.waren[NAHRUNG_VON + 1], 1, "drei sind gegessen");
  assert.equal(h.hunger, 5 + 2 * 3);
  assert.equal(aus.satt, false);
  assert.equal(NAEHRWERTE[1], 2);
});

test("Angesammelter Hunger verfaellt nicht zugunsten des Spielers", () => {
  // `LDX HUNGERCTR / BPL ICON12A / LDX #0 / STX HUNGERCTR`: Der negative
  // Zähler wird auf null gehoben, **bevor** der Nährwert dazukommt.
  const h = held();
  h.hunger = -12;
  h.waren[NAHRUNG_VON] = 9;
  essen(h, 0, 2);                    // Reis, Nährwert 1
  assert.equal(h.hunger, 2, "zwei Stunden Vorsprung, nicht minus zehn");
});

test("Ausdauer verdoppelt den Naehrwert, nicht die Grenze", () => {
  const h = held();
  h.hunger = 0;
  h.waren[NAHRUNG_VON + 1] = 9;
  h.waren[AUSDAUER] = 1;
  essen(h, 1, 3);                    // 2 × 3 = 6, verdoppelt 12
  assert.equal(h.hunger, 12);

  const g = held();
  g.hunger = 0;
  g.waren[NAHRUNG_VON + 5] = 9;      // Honigwaben, Nährwert 12
  g.waren[AUSDAUER] = 1;
  const aus = essen(g, 5, 9);
  assert.equal(aus.satt, true);
  assert.equal(g.hunger, SATTGRENZE, "die Grenze bleibt bei 24");
});

test("Ab der Sattgrenze wird gedeckelt und gemeldet", () => {
  const h = held();
  h.hunger = 20;
  h.waren[NAHRUNG_VON + 2] = 9;      // Bambussprossen, Nährwert 4
  const aus = essen(h, 2, 2);        // 20 + 8 = 28 ≥ 24
  assert.equal(aus.satt, true);
  assert.equal(h.hunger, SATTGRENZE);

  const g = held();
  g.hunger = 20;
  g.waren[NAHRUNG_VON] = 9;
  assert.equal(essen(g, 0, 3).satt, false, "23 liegt noch darunter");
  assert.equal(g.hunger, 23);
});

test("Geschlafen wird erst unter acht", () => {
  const h = held();
  h.schlaf = SCHLAF_SCHWELLE;
  assert.equal(darfSchlafen(h), false, "auf Vorrat schlaeft niemand");
  h.schlaf = SCHLAF_SCHWELLE - 1;
  assert.equal(darfSchlafen(h), true);
  h.schlaf = -3;
  assert.equal(darfSchlafen(h), true, "BMI: uebermuede geht erst recht");
});

test("Sechs Stunden Schlaf, danach vierundzwanzig oder achtundvierzig", () => {
  const h = held();
  h.stunde = 20;
  h.tre = 10;
  schlafen(h);
  assert.equal(h.stunde, (20 + SCHLAF_STUNDEN) % 24);
  assert.equal(h.tag, 2, "ueber Mitternacht hinaus");
  assert.equal(h.schlaf, SCHLAF_ZAEHLER);
  assert.equal(h.tre, 13, "drei Trefferpunkte zurueck");

  const g = held();
  g.waren[AUSDAUER] = 1;
  schlafen(g);
  assert.equal(g.schlaf, SCHLAF_ZAEHLER * 2);
});

test("Wer hungert oder krank ist, erholt sich nicht", () => {
  // `LDA HUNGERCTR / BMI ASLEEPH`: nur ein **negativer** Zaehler haelt
  // die Erholung auf. Bei null ist man hungrig, aber noch nicht geschwaecht.
  const h = held();
  h.tre = 10;
  h.hunger = 0;
  schlafen(h);
  assert.equal(h.tre, 13, "bei null wird noch geheilt");

  const g = held();
  g.tre = 10;
  g.hunger = -1;
  schlafen(g);
  assert.equal(g.tre, 10, "darunter nicht mehr");

  const k = held();
  k.tre = 10;
  k.krankheit = 2;
  schlafen(k);
  assert.equal(k.tre, 10);
});

test("Die Erholung geht nicht ueber den Hoechstwert", () => {
  const h = held();
  h.tre = h.maxTre - 1;
  schlafen(h);
  assert.equal(h.tre, h.maxTre);
});

test("Gesucht wird nach Karte und Statue, und nur in der Stadt", () => {
  const h = held();
  assert.deepEqual(suchen(suchlage(h, KARTENKACHEL, 3)), { art: "landkarte" });
  assert.deepEqual(suchen(suchlage(h, STATUENKACHEL, 3)), { art: "statue" });
  // Auf der Weltkarte bedeuten dieselben Nummern andere Kacheln: `CSEARCH`
  // laeuft nur bei MAPFLG ungleich null.
  assert.deepEqual(suchen(suchlage(h, KARTENKACHEL, null)), { art: "nichts" });
  assert.deepEqual(suchen(suchlage(h, 7, 3)), { art: "nichts" });
});

test("Ein Fundort zaehlt nur am genau richtigen Platz", () => {
  const h = held();
  const lage = {
    ...suchlage(h, 7, null),
    artefakte: [{ spalte: 100, zeile: 200 }],
    sprueche: [{ spalte: 50, zeile: 50 }],
  };
  assert.deepEqual(suchen(lage), { art: "artefakt", nr: 0 });
  assert.deepEqual(suchen({ ...lage, spalte: 101 }), { art: "nichts" });
  // In der Stadt muss auch die Stadtnummer stimmen — `CECHKB` vergleicht
  // ARTPOS+2 mit CITYNR.
  const stadt = {
    ...suchlage(h, 7, 3),
    artefakte: [{ spalte: 100, zeile: 200, stadt: 3 }],
  };
  assert.deepEqual(suchen(stadt), { art: "artefakt", nr: 0 });
  assert.deepEqual(suchen({ ...stadt, stadt: 4 }), { art: "nichts" });
});

test("Ein Spruch geht vor einem Artefakt auf demselben Feld", () => {
  // `SEARCHEXE` laeuft die Listen rueckwaerts: SPELLPOS vor ARTPOS.
  const h = held();
  assert.deepEqual(suchen({
    ...suchlage(h, 7, null),
    artefakte: [{ spalte: 100, zeile: 200 }],
    sprueche: [{ spalte: 100, zeile: 200 }],
  }), { art: "spruch", nr: 0 });
});

test("Die Fundmeldungen passen in die Rolle", () => {
  const faelle = [
    fundzeilen({ art: "nichts" }),
    fundzeilen({ art: "landkarte" }, undefined, "KITA-NO-MACHI"),
    fundzeilen({ art: "statue" }),
    fundzeilen({ art: "artefakt", nr: 0 }, "DEN STEIN VON TOSHI"),
    fundzeilen({ art: "spruch", nr: 0 }, "KYOFU"),
  ];
  for (const zeilen of faelle) {
    assert.ok(zeilen.length <= ROLLE_ZEILEN, `${zeilen.length} Zeilen`);
    for (const z of zeilen) {
      assert.ok(z.length <= ROLLE_SPALTEN, `"${z}" ist ${z.length} Zeichen`);
    }
  }
  assert.deepEqual(fundzeilen({ art: "nichts" }), ["IHR FINDET NICHTS"]);
});

test("Auch die Meldungen der drei Symbole passen in die Rolle", () => {
  for (const z of [...NICHTS_ZU_ESSEN, NICHT_MUEDE, SCHLAEFT_EIN, WACHT_AUF,
                   HUND_WACHT]) {
    assert.ok(z.length <= ROLLE_SPALTEN, `"${z}" ist ${z.length} Zeichen`);
  }
});
