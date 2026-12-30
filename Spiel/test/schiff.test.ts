import { test } from "node:test";
import assert from "node:assert/strict";
import { feld, halbfeld } from "../src/halbfeld";

import { neuerHeld } from "../src/held";
import {
  AUF_SCHIFF, aussteigen, befahrbar, BEFAHRBAR_STADT, BEFAHRBAR_WELT,
  einsteigen, KarteMitSchiff, meinSchiff, ohneSchiff, SCHIFF_SCHADEN,
  SCHIFF_SCHADEN_ABLAGE, SCHIFF_ZAEHLER, SCHIFF_ZAEHLER_ABLAGE,
  SCHIFFSKACHEL_STADT, SCHIFFSKACHEL_WELT, schiffAblegen, schiffsstoss,
  KEIN_SCHIFF, offenesWasser, SCHIFF_IST, SCHIFF_ZAEHLER_START,
  SCHIFFSZUSTAENDE, schiffspruefung, STADT_JEDES_SCHIFF, stossFreigeben,
  wasserInDerNaehe, ZU_FUSS,
} from "../src/schiff";
import { reparatur } from "../src/dienste";
import { ROLLE_SPALTEN } from "../src/rolle";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Bytekarte } from "../src/karte";
import { schritt } from "../src/bewegung";
import { START } from "./startwerte";
import { BIT_UNPASSIERBAR } from "../src/typen";

const held = () => neuerHeld(START);

// --- Die befahrbaren Kacheln ------------------------------------------

test("Das Schiff faehrt auf Wasser und unter Bruecken hindurch", () => {
  for (const k of [0, 15, 16, 17]) {
    assert.ok(befahrbar(k, false), `Wasser ${k}`);
  }
  assert.ok(befahrbar(9, false), "Brücke w");
  assert.ok(befahrbar(10, false), "Brücke s");
  assert.ok(befahrbar(62, false), "VOID");
});

test("Das Schiff laeuft an, was am Wasser liegt", () => {
  // Das ist der eigentliche Sinn der Liste: Städte, Burgen, Schlösser,
  // der Schrein, der Einsiedler und das Dorf sind vom Wasser aus zu
  // erreichen. Wald, Berg und Wiese nicht.
  for (const k of [47, 48, 51, 52, 53, 56, 57, 58, 59]) {
    assert.ok(befahrbar(k, false), `anlaufbar: ${k}`);
  }
  for (const k of [1, 2, 3, 20, 25, 30, 44]) {
    assert.ok(!befahrbar(k, false), `nicht befahrbar: ${k}`);
  }
  assert.equal(BEFAHRBAR_WELT.size, 16, "PPCMPBDTA hat 16 Einträge");
});

test("In der Stadt faehrt das Schiff nur auf Wasser", () => {
  assert.deepEqual([...BEFAHRBAR_STADT].sort((a, b) => a - b), [0, 62]);
  assert.ok(befahrbar(0, true));
  assert.ok(!befahrbar(57, true), "keine Stadt in der Stadt");
});

// --- MYSHIPCHK und MYSHIPSET -------------------------------------------

test("Der Startcharakter hat kein Schiff", () => {
  const h = held();
  assert.ok(ohneSchiff(h));
  assert.ok(!meinSchiff(h, { spalte: 255, zeile: 255, stadt: null }));
});

test("MYSHIPCHK erkennt das eigene Schiff in der Stadt", () => {
  const h = held();
  schiffAblegen(h, { spalte: 20, zeile: 55, stadt: 4 });
  assert.ok(!ohneSchiff(h));
  assert.ok(meinSchiff(h, { spalte: 20, zeile: 55, stadt: 4 }));
  // Richtige Stelle, falsche Stadt.
  assert.ok(!meinSchiff(h, { spalte: 20, zeile: 55, stadt: 5 }));
  // Richtige Stadt, falsche Stelle.
  assert.ok(!meinSchiff(h, { spalte: 21, zeile: 55, stadt: 4 }));
  // In der Welt gilt es nicht: der Merker steht auf 255.
  assert.ok(!meinSchiff(h, { spalte: 20, zeile: 55, stadt: null }));
});

test("MYSHIPCHK erkennt das eigene Schiff in der Welt", () => {
  const h = held();
  schiffAblegen(h, { spalte: 100, zeile: 200, stadt: null });
  assert.equal(h.schiffMerker, 0);
  assert.ok(meinSchiff(h, { spalte: 100, zeile: 200, stadt: null }));
  assert.ok(!meinSchiff(h, { spalte: 100, zeile: 200, stadt: 4 }));
});

test("In Stadt 38 gehoert jedes Schiff dem Spieler", () => {
  // `MYSHPCITY` prüft `CMP #38 / BEQ MYSHPCHKY` noch vor allem anderen —
  // selbst ohne eigenes Schiff.
  const h = held();
  assert.ok(ohneSchiff(h));
  assert.ok(meinSchiff(h, { spalte: 1, zeile: 1, stadt: STADT_JEDES_SCHIFF }));
});

// --- Ein- und Aussteigen ------------------------------------------------

test("Das eigene Schiff legt ab und liegt nicht mehr an seiner Stelle", () => {
  const h = held();
  schiffAblegen(h, { spalte: 20, zeile: 55, stadt: 4 });
  const folge = einsteigen(h, { spalte: 20, zeile: 55, stadt: 4 });
  assert.ok(folge.gelungen);
  assert.deepEqual(folge.text, ["IHR BETRETET", "EUER SCHIFF"]);
  assert.equal(h.gestalt, AUF_SCHIFF);
  assert.ok(h.eigenesSchiff);
  assert.ok(ohneSchiff(h), "es liegt nirgends mehr, es fährt");
});

test("Ein fremdes Schiff legt den eigenen Schadensstand beiseite", () => {
  // ENTERSHIP rettet SHPDAM/SHPDAMCTR nach SHPSTATPF und fährt das fremde
  // Schiff mit frischen Werten.
  const h = held();
  schiffAblegen(h, { spalte: 10, zeile: 10, stadt: 4 });
  h.schaeden[SCHIFF_SCHADEN] = 3;
  h.schaeden[SCHIFF_ZAEHLER] = 5;

  const folge = einsteigen(h, { spalte: 99, zeile: 99, stadt: 4 });
  assert.deepEqual(folge.text, ["IHR BETRETET", "EIN SCHIFF"]);
  assert.ok(!h.eigenesSchiff);
  assert.equal(h.schaeden[SCHIFF_SCHADEN_ABLAGE], 3);
  assert.equal(h.schaeden[SCHIFF_ZAEHLER_ABLAGE], 5);
  assert.equal(h.schaeden[SCHIFF_SCHADEN], 0);
  assert.equal(h.schaeden[SCHIFF_ZAEHLER], 10);
  // Das eigene Schiff bleibt liegen, wo es lag.
  assert.equal(h.schiffX, 10);
  assert.equal(h.schiffY, 10);
});

test("Aussteigen geht nur, wo ein Mensch stehen kann", () => {
  const h = held();
  schiffAblegen(h, { spalte: 20, zeile: 55, stadt: 4 });
  einsteigen(h, { spalte: 20, zeile: 55, stadt: 4 });

  const nein = aussteigen(h, { spalte: 30, zeile: 30, stadt: 4 }, false);
  assert.ok(!nein.gelungen);
  assert.deepEqual(nein.text,
                   ["IHR KÖNNT EUER SCHIFF", "HIER NICHT VERLASSEN"]);
  assert.equal(h.gestalt, AUF_SCHIFF, "man bleibt an Bord");

  const ja = aussteigen(h, { spalte: 30, zeile: 30, stadt: 4 }, true);
  assert.ok(ja.gelungen);
  assert.deepEqual(ja.text, ["IHR VERLASST DAS", "SCHIFF"]);
  assert.equal(h.gestalt, ZU_FUSS);
  // MYSHIPSET: das Schiff liegt jetzt an der neuen Stelle.
  assert.equal(h.schiffX, 30);
  assert.equal(h.schiffY, 30);
  assert.equal(h.schiffOrt, 4);
});

test("Nach einem fremden Schiff kehrt der eigene Stand zurueck", () => {
  const h = held();
  schiffAblegen(h, { spalte: 10, zeile: 10, stadt: 4 });
  h.schaeden[SCHIFF_SCHADEN] = 3;
  h.schaeden[SCHIFF_ZAEHLER] = 5;
  einsteigen(h, { spalte: 99, zeile: 99, stadt: 4 });
  aussteigen(h, { spalte: 50, zeile: 50, stadt: 4 }, true);

  assert.equal(h.schaeden[SCHIFF_SCHADEN], 3, "der eigene Stand ist zurück");
  assert.equal(h.schaeden[SCHIFF_ZAEHLER], 5);
  assert.equal(h.schiffX, 10, "das eigene Schiff blieb, wo es lag");
});

// --- Der Stoss gegen Land -----------------------------------------------

test("Ein Stoss je Schritt, nicht mehr", () => {
  const h = held();
  h.schaeden[SCHIFF_ZAEHLER] = 10;
  schiffsstoss(h);
  assert.equal(h.schaeden[SCHIFF_ZAEHLER], 9);
  // Bit 7 sperrt weitere Stösse, bis der Schritt es freigibt.
  schiffsstoss(h);
  schiffsstoss(h);
  assert.equal(h.schaeden[SCHIFF_ZAEHLER], 9, "nur einmal");
  stossFreigeben(h);
  schiffsstoss(h);
  assert.equal(h.schaeden[SCHIFF_ZAEHLER], 8);
});

// --- Die Karte mit dem Schiff darauf ------------------------------------

function wasserkarte(): Bytekarte {
  // 8 × 8 Wasser, mit einer gesperrten Wiese bei 4/4.
  const f = new Uint8Array(64).fill(0);
  f[4 * 8 + 4] = 1 | BIT_UNPASSIERBAR;
  return new Bytekarte(f, 8, 8, ["Wasser", "Wiese"]);
}

test("Das Schiff erscheint auf der Karte und ist begehbar", () => {
  const h = held();
  schiffAblegen(h, { spalte: 2, zeile: 3, stadt: null });
  const k = new KarteMitSchiff(wasserkarte(), h, null);

  assert.equal(k.kachelAn(2, 3), SCHIFFSKACHEL_WELT);
  assert.equal(k.kachelname(2, 3), "Schiff");
  // `LDA #MSHIPCHR` schreibt die nackte Nummer, ohne Sperrbit: Man darf
  // auf sein Schiff treten, obwohl ringsum Wasser liegt.
  assert.ok(k.begehbar(2, 3), "auf das Schiff darf man");
  assert.equal(k.kachelAn(1, 3), 0, "daneben ist Wasser");
  assert.equal(k.breite, 8);
});

test("Das fahrende Schiff liegt nirgends", () => {
  const h = held();
  schiffAblegen(h, { spalte: 2, zeile: 3, stadt: null });
  einsteigen(h, { spalte: 2, zeile: 3, stadt: null });
  const k = new KarteMitSchiff(wasserkarte(), h, null);
  assert.equal(k.kachelAn(2, 3), 0, "Wasser, nicht Schiff");
});

test("Das Stadtschiff erscheint nur in seiner Stadt", () => {
  const h = held();
  schiffAblegen(h, { spalte: 2, zeile: 3, stadt: 4 });
  assert.equal(new KarteMitSchiff(wasserkarte(), h, 4).kachelAn(2, 3),
               SCHIFFSKACHEL_STADT);
  assert.equal(new KarteMitSchiff(wasserkarte(), h, 5).kachelAn(2, 3), 0);
  assert.equal(new KarteMitSchiff(wasserkarte(), h, null).kachelAn(2, 3), 0);
});

// --- Die Fahrt ----------------------------------------------------------

test("Zu Fuss kommt man nicht ins Wasser, mit dem Schiff schon", () => {
  const k = wasserkarte();
  const h = held();
  h.halbSpalte = halbfeld(2); h.halbZeile = halbfeld(2);
  // Wasser ist in dieser Probe frei begehbar, darum die Wiese als Sperre:
  // zu Fuss hält sie auf.
  h.halbSpalte = halbfeld(3); h.halbZeile = halbfeld(4);
  assert.ok(!schritt(k, h, "rechts").gegangen, "die Wiese sperrt");

  h.gestalt = AUF_SCHIFF;
  h.schaeden[SCHIFF_ZAEHLER] = 10;
  const stoss = schritt(k, h, "rechts");
  assert.ok(!stoss.gegangen, "die Wiese ist auch nicht befahrbar");
  assert.equal(h.schaeden[SCHIFF_ZAEHLER], 9, "und das Schiff stösst an");

  const frei = schritt(k, h, "oben");
  assert.ok(frei.gegangen, "auf Wasser fährt es");
  assert.equal(feld(h.halbZeile), 3);
});

test("Ein Schiff jenseits von Spalte 127 bleibt sichtbar", () => {
  // Im Original steht in dem Byte die Blockspalte, die nie über 4
  // hinausgeht, und Bit 7 heißt dort „kein Schiff". Bei uns steht die
  // wirkliche Spalte, und unsere Weltkarte ist 320 breit: Ein Schiff
  // bei Spalte 149 hätte Bit 7 gesetzt und wäre verschwunden.
  const h = held();
  schiffAblegen(h, { spalte: 149, zeile: 93, stadt: null });
  assert.ok(!ohneSchiff(h), "Spalte 149 ist ein Schiff, kein Nichts");
  assert.ok(meinSchiff(h, { spalte: 149, zeile: 93, stadt: null }));
  const f = new Uint8Array(200 * 100).fill(0);
  const k = new KarteMitSchiff(
    new Bytekarte(f, 200, 100, ["Wasser"]), h, null);
  assert.equal(k.kachelAn(149, 93), SCHIFFSKACHEL_WELT);
});

/**
 * Das Schiff des Testmenüs gehört aufs Wasser — stünde es im Binnenland,
 * käme man zwar an Bord, aber keinen Schritt weit.
 */
test("Das nächste offene Wasser wird ringweise gesucht", () => {
  // Eine kleine Landschaft: Wasser (0) nur in der oberen Reihe.
  const feld = (_sp: number, z: number) => (z === 0 ? 0 : 20);
  assert.deepEqual(wasserInDerNaehe(feld, 5, 3), { spalte: 5, zeile: 0 });
  assert.deepEqual(wasserInDerNaehe(feld, 5, 0), { spalte: 5, zeile: 0 },
    "steht man schon im Wasser, bleibt es dabei");
});

test("Im Kranz entscheidet die wirkliche Entfernung, nicht die Ecke", () => {
  // Wasser an zwei Stellen desselben Kranzes: schräg und gerade.
  const nass = new Set(["7,5", "5,3"]);
  const feld = (sp: number, z: number) => (nass.has(`${sp},${z}`) ? 0 : 20);
  // Von 5/5 aus liegen beide im zweiten Kranz: 7/5 ist zwei Felder
  // gerade (4), 5/3 ebenso (4) — hier gewinnt die zuerst gefundene Zeile.
  const gefunden = wasserInDerNaehe(feld, 5, 5);
  assert.ok(gefunden && (gefunden.zeile === 3 || gefunden.spalte === 7));

  // Eine Ecke darf nicht vor einer Seite kommen.
  const nurEcke = new Set(["7,7", "5,7"]);
  const feld2 = (sp: number, z: number) => (nurEcke.has(`${sp},${z}`) ? 0 : 20);
  assert.deepEqual(wasserInDerNaehe(feld2, 5, 5), { spalte: 5, zeile: 7 },
    "die Seite liegt näher als die Ecke");
});

test("Burgen und Städte zählen nicht als Wasser", () => {
  // `BEFAHRBAR_WELT` enthält sie, weil man sie anlaufen kann — zum
  // Abstellen taugen sie nicht.
  for (const k of [47, 48, 51, 52, 53, 56, 57, 58, 59, 9, 10, 62]) {
    assert.equal(offenesWasser(k), false, `Kachel ${k}`);
    assert.equal(befahrbar(k, false), true, `Kachel ${k} ist aber befahrbar`);
  }
  for (const k of [0, 15, 16, 17]) assert.equal(offenesWasser(k), true);
});

test("Mitten im Binnenland findet sich nichts", () => {
  const feld = () => 20;
  assert.equal(wasserInDerNaehe(feld, 100, 100, 5), null);
});

test("Auf der wirklichen Weltkarte liegt Wasser in Reichweite", () => {
  const hier = dirname(fileURLToPath(import.meta.url));
  const daten = join(hier, "..", "public", "daten");
  const b = JSON.parse(readFileSync(join(daten, "welt.json"), "utf8"));
  const welt = new Bytekarte(
    new Uint8Array(readFileSync(join(daten, "weltkarte.bin"))),
    b.breite, b.hoehe, b.kacheln.map((k: { name: string }) => k.name),
  );
  // Der Startplatz des Spiels, 121/135: Nippon ist eine Inselkette, weit
  // ist es nirgends bis zur Küste.
  const gefunden = wasserInDerNaehe(
    (sp, z) => welt.kachelAn(sp, z), 121, 135);
  assert.ok(gefunden, "kein Wasser in Reichweite des Startplatzes");
  assert.equal(offenesWasser(welt.kachelAn(gefunden.spalte, gefunden.zeile)),
               true);
});

/**
 * `SHIPCHK` — der Schiffsschaden hat doch eine Folge.
 *
 * Bis Sitzung 22 stand in Frage A39, `SHPDAMCTR` werde nirgends gelesen.
 * Das war falsch: `PLAYER` ruft `SHIPCHK`, und dort steht alles.
 */
test("Elf Stoesse kosten eine Stufe", () => {
  const h = held();
  h.gestalt = AUF_SCHIFF;
  h.eigenesSchiff = true;
  h.schaeden[SCHIFF_ZAEHLER] = SCHIFF_ZAEHLER_START;
  h.schaeden[SCHIFF_SCHADEN] = 0;

  for (let i = 0; i < 10; i++) {
    schiffsstoss(h);
    stossFreigeben(h);                      // `MAPMOVECA` je Schritt
    assert.deepEqual(schiffspruefung(h).text, [], `nach Stoss ${i + 1}`);
  }
  assert.equal(h.schaeden[SCHIFF_ZAEHLER], 0, "zehn Stoesse: der Zaehler ist auf null");

  schiffsstoss(h);
  stossFreigeben(h);
  const folge = schiffspruefung(h);
  assert.deepEqual(folge.text, ["DAS SCHIFF IST", "ABGENUTZT"]);
  assert.equal(folge.stufe, 1);
  assert.equal(folge.gesunken, false);
  assert.equal(h.schaeden[SCHIFF_ZAEHLER], SCHIFF_ZAEHLER_START,
    "und der Zaehler faengt von vorn an");
});

test("Je Schritt zaehlt nur ein Stoss", () => {
  // `BIT SHPDAM / BMI PLPCMPBX` sperrt, bis `MAPMOVECA` wieder freigibt.
  const h = held();
  h.schaeden[SCHIFF_ZAEHLER] = SCHIFF_ZAEHLER_START;
  schiffsstoss(h);
  schiffsstoss(h);
  schiffsstoss(h);
  assert.equal(h.schaeden[SCHIFF_ZAEHLER], SCHIFF_ZAEHLER_START - 1);
});

test("Drei Stufen, dann sinkt es", () => {
  const h = held();
  h.gestalt = AUF_SCHIFF;
  h.eigenesSchiff = true;
  h.schiffX = 50; h.schiffY = 60;
  h.schaeden[SCHIFF_ZAEHLER] = SCHIFF_ZAEHLER_START;
  h.schaeden[SCHIFF_SCHADEN] = 0;

  const stufen: string[] = [];
  for (let i = 0; i < 33; i++) {
    schiffsstoss(h);
    stossFreigeben(h);
    const f = schiffspruefung(h);
    if (f.text.length > 0) stufen.push(f.text[1] ?? "");
  }
  assert.deepEqual(stufen, ["ABGENUTZT", "BESCHÄDIGT", "ZERSTÖRT"]);
  assert.equal(h.gestalt, ZU_FUSS, "man steht im Wasser");
  assert.ok(ohneSchiff(h), "und hat kein Schiff mehr");
  assert.equal(h.eigenesSchiff, false);
  assert.equal(h.schaeden[SCHIFF_SCHADEN], 0,
    "mit dem Schiff geht sein Schadensstand");
});

test("Die Reparatur macht das Schiff wieder ganz", () => {
  const h = held();
  h.schaeden[SCHIFF_SCHADEN] = 2;
  h.schaeden[SCHIFF_ZAEHLER] = 1;
  reparatur(h, 2);                          // `SHOP6EX`
  assert.equal(h.schaeden[SCHIFF_SCHADEN], 0);
  assert.equal(h.schaeden[SCHIFF_ZAEHLER], SCHIFF_ZAEHLER_START);
  // Und sie wirkt wirklich: Danach braucht es wieder elf Stoesse.
  h.gestalt = AUF_SCHIFF;
  for (let i = 0; i < 10; i++) { schiffsstoss(h); stossFreigeben(h); }
  assert.deepEqual(schiffspruefung(h).text, []);
});

test("Die Schiffsmeldungen passen in die Rolle", () => {
  for (const z of [SCHIFF_IST, KEIN_SCHIFF, ...SCHIFFSZUSTAENDE]) {
    assert.ok(z.length <= ROLLE_SPALTEN, `"${z}" ist ${z.length} Zeichen`);
  }
});
