/**
 * Symbol 5 „Status" — die vier Antworten aus `ICON5`.
 *
 * Geprüft wird vor allem, was das Original an Fallunterscheidungen hat:
 * die Sklavenzeile nur mit Sklaven, die Krankheit als Schlußpunkt, das
 * „EUCH GEHT ES GUT" nur, wenn gar nichts anlag, und die Werkzeugliste
 * ohne die Plätze, auf denen nichts liegt.
 */
import assert from "node:assert/strict";
import test from "node:test";

import {
  gesundheitszeilen, goldzeilen, ICON5_MENUE, KEIN_WERKZEUG, NICHTS_ANGELEGT,
  statuszeilen, STUFENNAMEN, WERKZEUG_VON, werkzeugliste, WIDERSTANDSWARNUNG,
  ZUSTANDSNAMEN,
} from "../src/status";
import { ROLLE_SPALTEN, ROLLE_ZEILEN } from "../src/rolle";
import { OHNE_RUESTUNG, OHNE_WAFFE, RUESTUNG_PLATZ0 } from "../src/ausruestung";
import { SKLAVEN } from "../src/held";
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
    hunger: 40, schlaf: 60, krankheit: 0,
    widerstand: 10, widerstandMax: 10, fluch: 0, fluchTyp: 255,
    schiffX: 255, schiffY: 255, schiffOrt: 0, schiffMerker: 0,
    fremdschiffX: -1, fremdschiffY: 0, fremdschiffOrt: 0,
    pferdX: 255, pferdY: 255,
    artefakte: 0,
    gestalt: 0, eigenesSchiff: false,
    staerkeZaehler: 0, alteMaxStr: 0,
  };
}

/** Jede Antwort muß in die Rolle passen: fünf Zeilen zu 21 Zeichen. */
function passtInDieRolle(zeilen: string[], was: string): void {
  assert.ok(zeilen.length <= ROLLE_ZEILEN,
    `${was}: ${zeilen.length} Zeilen, die Rolle hat ${ROLLE_ZEILEN}`);
  for (const z of zeilen) {
    assert.ok(z.length <= ROLLE_SPALTEN,
      `${was}: "${z}" ist ${z.length} Zeichen, erlaubt sind ${ROLLE_SPALTEN}`);
  }
}

test("Das Gold steht ohne fuehrende Nullen da", () => {
  const h = held();
  h.gold = 300;
  assert.deepEqual(goldzeilen(h), ["IHR BESITZT JETZT", "300 GOLDSTÜCKE"]);
  h.gold = 99999;
  passtInDieRolle(goldzeilen(h), "Gold");
});

test("Der Status zeigt Alter, Stand, Waffe und Ruestung", () => {
  const h = held();
  h.alter = 23;
  h.stufe = 4;
  h.waffe = 3;
  h.schaeden[3] = 1;
  h.ruestung = 2;
  h.schaeden[RUESTUNG_PLATZ0 + 2] = 0;
  const z = statuszeilen(h);
  assert.deepEqual(z, [
    "ALTER  : 23",
    "STAND  : RONIN",
    "WAFFE  : ABGENUTZT",
    "RÜSTUNG: INTAKT",
  ]);
  passtInDieRolle(z, "Status");
});

test("Die Sklavenzeile erscheint nur mit Sklaven", () => {
  const h = held();
  assert.ok(!statuszeilen(h).some((z) => z.startsWith("SKLAVEN")),
    "ohne Sklaven keine Zeile — LDA SLAVE / BEQ ICON5R1A");
  h.waren[SKLAVEN] = 3;
  const z = statuszeilen(h);
  assert.ok(z.includes("SKLAVEN: 3"));
  // Mit Sklaven sind es fünf Zeilen: mehr faßt die Rolle nicht.
  passtInDieRolle(z, "Status mit Sklaven");
});

test("Ohne Waffe und ohne Ruestung steht da, dass nichts angelegt ist", () => {
  // Das Original liest hier über die Tabelle hinaus (siehe status.ts).
  const h = held();
  h.waffe = OHNE_WAFFE;
  h.ruestung = OHNE_RUESTUNG;
  const z = statuszeilen(h);
  assert.ok(z.includes(`WAFFE  : ${NICHTS_ANGELEGT}`));
  assert.ok(z.includes(`RÜSTUNG: ${NICHTS_ANGELEGT}`));
});

test("Die zehn Staende stehen in der Reihenfolge von LEVELTXT", () => {
  assert.equal(STUFENNAMEN.length, 10);
  assert.equal(STUFENNAMEN[0], "ETA");
  assert.equal(STUFENNAMEN[9], "SHOGUN");
  const h = held();
  // Über die Tabelle hinaus wird nicht gegriffen.
  h.stufe = 99;
  assert.ok(statuszeilen(h).includes("STAND  : SHOGUN"));
});

test("Die vier Zustaende eines Stuecks stehen in NTEXTTXT 12 bis 15", () => {
  assert.deepEqual([...ZUSTANDSNAMEN],
    ["INTAKT", "ABGENUTZT", "BESCHÄDIGT", "ZERSTÖRT"]);
  const h = held();
  h.waffe = 0;
  for (let n = 0; n < 4; n++) {
    h.schaeden[0] = n;
    assert.ok(statuszeilen(h).includes(`WAFFE  : ${ZUSTANDSNAMEN[n]}`));
  }
  // Ein Zähler über drei bleibt bei „ZERSTÖRT", statt ins Leere zu greifen.
  h.schaeden[0] = 7;
  assert.ok(statuszeilen(h).includes("WAFFE  : ZERSTÖRT"));
});

test("Gesund heisst: EUCH GEHT ES GUT", () => {
  const h = held();
  assert.deepEqual(gesundheitszeilen(h), ["EUCH GEHT ES GUT"]);
});

test("Hunger meldet sich bei null, Muedigkeit erst unter null", () => {
  const h = held();
  h.hunger = 1;
  assert.deepEqual(gesundheitszeilen(h), ["EUCH GEHT ES GUT"]);
  h.hunger = 0;
  assert.deepEqual(gesundheitszeilen(h), ["IHR SEID HUNGRIG"]);
  h.hunger = -5;
  assert.deepEqual(gesundheitszeilen(h), ["IHR SEID HUNGRIG"]);

  const m = held();
  m.schlaf = 0;
  assert.deepEqual(gesundheitszeilen(m), ["EUCH GEHT ES GUT"],
    "LDA SLEEPCTR / BPL: bei null ist man noch nicht müde");
  m.schlaf = -1;
  assert.deepEqual(gesundheitszeilen(m), ["IHR SEID MÜDE"]);
});

test("Mehrere Leiden werden mit UND verbunden und brechen sauber um", () => {
  const h = held();
  h.hunger = 0;
  h.schlaf = -1;
  h.fluch = 0b0001;
  const z = gesundheitszeilen(h);
  const satz = z.join(" ");
  assert.match(satz, /HUNGRIG UND/);
  assert.match(satz, /MÜDE UND/);
  assert.match(satz, /VERFLUCHT/);
  passtInDieRolle(z, "drei Leiden");
});

test("Die Krankheit beendet die Pruefung, der Widerstand kommt nicht mehr", () => {
  const h = held();
  h.krankheit = 2;
  h.widerstand = 0;
  const z = gesundheitszeilen(h);
  assert.deepEqual(z, ["IHR SEID KRANK"]);
  assert.ok(!z.join(" ").includes("ERKRANKEN"),
    "JMP STATPRINT statt JSR: nach der Krankheit wird nicht weitergeprüft");
});

test("Ein schwacher Widerstand warnt, aber nur wenn man nicht schon leidet", () => {
  const h = held();
  h.widerstand = WIDERSTANDSWARNUNG - 1;
  assert.deepEqual(gesundheitszeilen(h), ["IHR KÖNNTET ERKRANKEN"]);
  h.widerstand = WIDERSTANDSWARNUNG;
  assert.deepEqual(gesundheitszeilen(h), ["EUCH GEHT ES GUT"]);

  // Liegt schon etwas an, kommt die Warnung dazu — aber „EUCH GEHT ES GUT"
  // nicht mehr (ICON5R2E prüft FOUNDVAR).
  h.hunger = 0;
  h.widerstand = 0;
  const z = gesundheitszeilen(h);
  assert.match(z.join(" "), /HUNGRIG UND.*ERKRANKEN/);
  h.widerstand = 10;
  assert.deepEqual(gesundheitszeilen(h), ["IHR SEID HUNGRIG"],
    "kein EUCH GEHT ES GUT hinter einer Meldung");
  passtInDieRolle(z, "Hunger und Warnung");
});

test("Alle vier Leiden zusammen passen noch in die Rolle", () => {
  const h = held();
  h.hunger = 0;
  h.schlaf = -1;
  h.fluch = 0b1111;
  h.krankheit = 1;
  passtInDieRolle(gesundheitszeilen(h), "alle Leiden");
});

test("Die Werkzeugliste zeigt nur, was man wirklich traegt", () => {
  const h = held();
  const namen = (p: number) => ["SÄCKE", "SCHLÜSSEL", "WEIHRAUCH", "UHREN",
    "WACHHUNDE", "TOR-SYMBOLE"][p - WERKZEUG_VON];
  assert.deepEqual(werkzeugliste(h, namen), { eintraege: [], zahlen: [] });

  h.waren[WERKZEUG_VON] = 2;        // Säcke
  h.waren[WERKZEUG_VON + 3] = 1;    // Uhren
  const l = werkzeugliste(h, namen);
  assert.deepEqual(l.eintraege, ["SÄCKE", "UHREN"]);
  assert.deepEqual(l.zahlen, [2, 1]);
  // Was jenseits der sechs Plätze liegt, gehört nicht dazu.
  h.waren[WERKZEUG_VON + 6] = 5;
  assert.equal(werkzeugliste(h, namen).eintraege.length, 2);
});

test("Die Menueeintraege und die Ersatzmeldung passen in die Rolle", () => {
  for (const e of ICON5_MENUE) {
    assert.ok(e.length <= ROLLE_SPALTEN, `"${e}" ist zu lang`);
  }
  passtInDieRolle([...KEIN_WERKZEUG], "kein Werkzeug");
});
