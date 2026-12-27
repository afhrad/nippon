import test from "node:test";
import assert from "node:assert/strict";
import {
  ALLE_BERGE, ALLE_RAETSEL, ausgang, ENDTEXTE, INSCHRIFT,
  HALBE_FELDER, meditationOeffnet, MOKUTEKI, ORT_DER_MEDITATION,
  SCHAEDEL, SCHLUSSKARTE, wegFreimachen, type Endbloecke,
} from "../src/ende";
import { readFileSync } from "node:fs";

const welt = JSON.parse(readFileSync(
  new URL("../public/daten/welt.json", import.meta.url), "utf-8"),
) as { breite: number; kacheln: { name: string }[] };
const endbloecke = JSON.parse(readFileSync(
  new URL("../public/daten/endbloecke.json", import.meta.url), "utf-8"),
) as Endbloecke;

/** Eine frische Kopie der Weltkarte. */
function neueKarte(): Uint8Array {
  return new Uint8Array(readFileSync(
    new URL("../public/daten/weltkarte.bin", import.meta.url)));
}
import type { Charakter } from "../src/typen";

/** Ein Held, der alles hat. */
function vollendet(): Charakter {
  return {
    artefakte: 1 << INSCHRIFT,
    berge: ALLE_BERGE,
    raetsel: ALLE_RAETSEL,
    stunde: 23,
  } as unknown as Charakter;
}

test("Ohne die Inschrift öffnet keine Meditation — ARTEFAKTS+1 AND 2", () => {
  const h = vollendet();
  h.artefakte = 0;
  assert.equal(meditationOeffnet(h, ORT_DER_MEDITATION.spalte,
    ORT_DER_MEDITATION.zeile), false);
});

test("Ohne alle sechs Zeitberge auch nicht — MOUNTAINS AND 63", () => {
  const h = vollendet();
  h.berge = 31;                      // fünf von sechs
  assert.equal(meditationOeffnet(h, ORT_DER_MEDITATION.spalte,
    ORT_DER_MEDITATION.zeile), false);
});

test("Und nur an der einen Stelle — I6CEXEDAT", () => {
  const h = vollendet();
  const { spalte, zeile } = ORT_DER_MEDITATION;
  assert.equal(meditationOeffnet(h, spalte, zeile), true);
  assert.equal(meditationOeffnet(h, spalte, zeile - 1), false);
  assert.equal(meditationOeffnet(h, spalte - 1, zeile), false);
});

test("Die Stelle steht so im Quelltext, in halben Feldern", () => {
  // `I6CEXEDAT DAT 584,1014`, und MAPPOS rechnet in halben Feldern.
  assert.equal(ORT_DER_MEDITATION.spalte * HALBE_FELDER, 584);
  assert.equal(ORT_DER_MEDITATION.zeile * HALBE_FELDER, 1014);
  // Und beides liegt innerhalb der Weltkarte von 320 × 512.
  assert.ok(ORT_DER_MEDITATION.spalte < 320);
  assert.ok(ORT_DER_MEDITATION.zeile < 512);
});

test("Dort steht eine Schule", () => {
  const karte = neueKarte();
  const k = karte[ORT_DER_MEDITATION.zeile * welt.breite
    + ORT_DER_MEDITATION.spalte]! & 63;
  assert.equal(welt.kacheln[k]?.name, "Schule");
});

test("Am Tag geschieht am anderen Ufer nichts — LIGHTFLG", () => {
  const h = vollendet();
  h.stunde = 12;
  assert.equal(ausgang(h), "zuFrueh");
  h.stunde = 4;
  assert.equal(ausgang(h), "zuFrueh", "ab vier Uhr ist es wieder hell");
  h.stunde = 3;
  assert.equal(ausgang(h), "gewonnen");
  h.stunde = 22;
  assert.equal(ausgang(h), "gewonnen");
});

test("Ohne alle sechzehn Rätsel bleibt es beim Willen", () => {
  const h = vollendet();
  h.raetsel = 0xFFFE;                // eines fehlt
  assert.equal(ausgang(h), "nichtGeloest");
  h.raetsel = ALLE_RAETSEL;
  assert.equal(ausgang(h), "gewonnen");
});

test("Die Schlusskarte beginnt bei vierzig - CPX #40", () => {
  assert.equal(SCHLUSSKARTE, 40);
});

test("Drei Bloecke stehen bereit - ETRACK/ESECTOR/CHGSECTOR", () => {
  assert.equal(endbloecke.bloecke.length, 3);
  assert.equal(endbloecke.kante, 16);
  for (const b of endbloecke.bloecke) {
    assert.equal(b.kacheln.length, 256);
    assert.equal(b.spalte, 304, "alle drei in der rechten Spalte");
  }
  assert.deepEqual(endbloecke.bloecke.map((b) => b.zeile), [464, 480, 496]);
});

test("Vorher ist dort kein Durchkommen", () => {
  const karte = neueKarte();
  const namen = welt.kacheln.map((k) => k.name);
  // Die Stelle, an der nachher die Bruecke liegt.
  const vorher = new Set<string>();
  for (let z = 464; z < 512; z++) {
    for (let x = 304; x < 320; x++) {
      vorher.add(namen[karte[z * welt.breite + x]! & 63] ?? "?");
    }
  }
  assert.ok(!vorher.has("Schädel"), "noch kein Schaedel");
  assert.ok(!vorher.has("Brücke w"), "noch keine Bruecke");
});

test("Das Meditieren legt Bruecke, Feuer und Schaedel frei", () => {
  const karte = neueKarte();
  wegFreimachen(karte, welt.breite, endbloecke);
  const namen = welt.kacheln.map((k) => k.name);
  const nachher = new Set<string>();
  for (let z = 464; z < 512; z++) {
    for (let x = 304; x < 320; x++) {
      nachher.add(namen[karte[z * welt.breite + x]! & 63] ?? "?");
    }
  }
  assert.ok(nachher.has("Schädel"), "der Schaedel ist da");
  assert.ok(nachher.has("Brücke w"), "die Bruecke auch");
  assert.ok(nachher.has("Feuer"), "und der Pfad aus Feuer");
  assert.ok(nachher.has("Einsiedler"), "Mokuteki selbst");
});

test("Mokuteki und der Schaedel liegen, wo sie liegen sollen", () => {
  const karte = neueKarte();
  wegFreimachen(karte, welt.breite, endbloecke);
  const namen = welt.kacheln.map((k) => k.name);
  const an = (p: { spalte: number; zeile: number }): string =>
    namen[karte[p.zeile * welt.breite + p.spalte]! & 63] ?? "?";
  assert.equal(an(MOKUTEKI), "Einsiedler");
  assert.equal(an(SCHAEDEL), "Schädel");
});

test("Ausserhalb der drei Bloecke bleibt die Karte unberuehrt", () => {
  const vorher = neueKarte();
  const nachher = neueKarte();
  wegFreimachen(nachher, welt.breite, endbloecke);
  let anders = 0;
  for (let i = 0; i < vorher.length; i++) {
    if (vorher[i] !== nachher[i]) {
      anders++;
      const z = Math.floor(i / welt.breite);
      const x = i % welt.breite;
      assert.ok(x >= 304 && z >= 464, `ausserhalb geaendert: ${x}/${z}`);
    }
  }
  assert.ok(anders > 0, "es hat sich ja etwas geaendert");
});

test("Die vier Endtexte stehen zeilenweise wie in ENDTXT", () => {
  assert.equal(ENDTEXTE.length, 4);
  assert.ok(ENDTEXTE[0]?.join(" ").includes("DER KREIS"));
  assert.ok(ENDTEXTE[1]?.join(" ").includes("BRÜCKE"));
  assert.ok(ENDTEXTE[2]?.join(" ").includes("SCHÄDELS"));
  assert.ok(ENDTEXTE[3]?.join(" ").includes("WILLEN"));
  // Die Rolle faßt 21 Zeichen je Zeile.
  for (const abschnitt of ENDTEXTE) {
    for (const zeile of abschnitt) {
      assert.ok(zeile.length <= 21, `zu lang: ${zeile}`);
    }
  }
});
