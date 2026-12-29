import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  ALLE_FLUECHE, antworten, geloest, naechsteStufe, STUFEN, verfluchen,
} from "../src/raetsel";
import { held } from "./helfer";
import { STAERKETRANK } from "../src/held";
import type { Raetsel } from "../src/raetsel";

const daten = join(import.meta.dirname, "..", "public", "daten");
const raetsel = (): Raetsel[] =>
  (JSON.parse(readFileSync(join(daten, "welt.json"), "utf8")) as
    { raetsel: Raetsel[] }).raetsel;

/** Das Rätselsystem — `SHOP14`. */

test("es sind sechzehn Rätsel, je vier Antworten, je eine richtig", () => {
  const r = raetsel();
  assert.equal(r.length, 16);
  for (const x of r) {
    assert.equal(x.antworten.length, 4, `Rätsel ${x.nr}`);
    assert.ok(x.richtig >= 0 && x.richtig < 4, `Rätsel ${x.nr}`);
    assert.ok(x.frage.length > 20, `Rätsel ${x.nr}`);
  }
});

test("die belohnten Werte sind Plätze in MOMABIL", () => {
  // 0 Stärke, 1 Geschick, 2 Gesundheit, 4 Weisheit. Die 3 (Trefferpunkte)
  // kommt nicht vor: Sie wächst über Erfahrung, nicht über Rätsel.
  const werte = new Set(raetsel().map((x) => x.wert));
  assert.deepEqual([...werte].sort(), [0, 1, 2, 4]);
});

test("die Staffel ist 12, 24, 36, 47", () => {
  assert.deepEqual(STUFEN, [12, 24, 36, 47]);
  assert.equal(naechsteStufe(8), 12);
  assert.equal(naechsteStufe(12), 24);
  assert.equal(naechsteStufe(23), 24);
  assert.equal(naechsteStufe(24), 36);
  assert.equal(naechsteStufe(36), 47);
  // Darüber bleibt es bei 47 — mehr als vier Rätsel je Wert bringen nichts.
  assert.equal(naechsteStufe(47), 47);
  assert.equal(naechsteStufe(99), 47);
});

test("eine richtige Antwort hebt Höchstwert und aktuellen Wert", () => {
  const r = raetsel()[0]!;            // Ochi-na, Stärke
  const h = held({ str: 3, maxStr: 8 });
  const s = antworten(h, r, r.richtig);
  assert.equal(s.art, "richtig");
  assert.equal(h.maxStr, 12);
  // `STA MAXABIL,X` **und** `STA MOMABIL,X`: man geht geheilt hinaus.
  assert.equal(h.str, 12);
  assert.ok(geloest(h, r.nr));
});

test("ein gelöstes Rätsel wird nicht noch einmal gestellt", () => {
  const r = raetsel()[0]!;
  const h = held();
  h.raetsel = 1 << r.nr;
  assert.equal(antworten(h, r, r.richtig).art, "schonGeloest");
});

test("alle sechzehn Bits passen in RIDDLES", () => {
  const h = held();
  for (const r of raetsel()) h.raetsel |= 1 << r.nr;
  assert.equal(h.raetsel, 0xFFFF);
});

test("eine falsche Antwort löst das Rätsel nicht", () => {
  const r = raetsel()[0]!;
  const h = held({ maxStr: 8 });
  const falsch = (r.richtig + 1) % 4;
  const s = antworten(h, r, falsch);
  assert.equal(s.art, "falsch");
  assert.equal(h.maxStr, 8, "nichts gewonnen");
  assert.equal(geloest(h, r.nr), false, "und nichts gemerkt");
});

test("weggehen bleibt folgenlos", () => {
  const r = raetsel()[0]!;
  const h = held({ maxStr: 8 });
  const s = antworten(h, r, null);
  assert.equal(s.art, "feige");
  assert.equal(h.maxStr, 8);
  assert.equal(geloest(h, r.nr), false);
});

test("SHOP14E würfelt, bis ein freier Fluch fällt", () => {
  // `AND CURSES / BNE SHOP14EA` — ein schon getragener Fluch wird
  // verworfen und neu gewürfelt.
  const h = held();
  h.fluch = 0b0111;                   // drei getragen, nur Bit 3 ist frei
  const wuerfe = [1, 0, 2, 1, 3];
  let i = 0;
  const nr = verfluchen(h, () => wuerfe[i++] ?? 0);
  assert.equal(nr, 3, "die ersten vier Würfe sind belegt");
  assert.equal(h.fluch, ALLE_FLUECHE);
});

test("ein Würfel, der nie etwas Freies trifft, blockiert nicht", () => {
  // Das Original dreht hier ewig; `RANDOM` liefert aber nie dieselbe
  // Zahl. Wir brechen nach hundert Versuchen ab, statt den Bildschirm
  // festzuhalten.
  const h = held();
  h.fluch = 0b0010;
  assert.equal(verfluchen(h, () => 1), -1);
  assert.equal(h.fluch, 0b0010, "und nichts dazugekommen");
});

test("wer alle vier Flüche trägt, bekommt keinen fünften", () => {
  // `AND #15 / CMP #15 / BEQ SHOP14I` — sonst drehte sich die Schleife ewig.
  const h = held();
  h.fluch = ALLE_FLUECHE;
  assert.equal(verfluchen(h, () => 0), -1);
  assert.equal(h.fluch, ALLE_FLUECHE);
});

test("vier Rätsel auf denselben Wert führen bis 47", () => {
  const r = raetsel().filter((x) => x.wert === 0);
  assert.ok(r.length >= 4, "es gibt genug Stärke-Rätsel");
  const h = held({ str: 8, maxStr: 8 });
  const erreicht: number[] = [];
  for (const x of r.slice(0, 4)) {
    antworten(h, x, x.richtig);
    erreicht.push(h.maxStr);
  }
  assert.deepEqual(erreicht, STUFEN);
});

/**
 * E-038 — ein Stärke-Rätsel beendet einen laufenden Stärketrank.
 *
 * Im Original prüft `SHOP14` dafür `CPX #STR`, vergleicht also einen
 * Index mit einer Bitmaske und trifft das Geschick (A34, vom Autor als
 * Verwechslung bestätigt). Wir prüfen auf Stärke.
 */
test("ein Stärke-Rätsel beendet den Stärketrank, bevor es anhebt", () => {
  const r = raetsel()[0]!;              // Ochi-na, Stärke
  assert.equal(r.wert, 0, "das Rätsel muß eines auf Stärke sein");
  // So sieht ein Held unter dem Trank aus: beides auf 48, der alte
  // Höchstwert liegt in `alteMaxStr`.
  const h = held({ str: 48, maxStr: 48, alteMaxStr: 20,
                   staerkeZaehler: 7 });
  h.waren[STAERKETRANK] = 7;
  const s = antworten(h, r, r.richtig);
  assert.equal(s.art, "richtig");
  assert.equal(h.staerkeZaehler, 0, "der Trank ist beendet");
  assert.equal(h.waren[STAERKETRANK], 0);
  // Ohne das Beenden stünde `maxStr` auf 48, die Staffel gäbe 47 —
  // und zwölf Stunden später wäre wieder die 20 da. So geht es vom
  // alten Wert 20 auf die nächste Stufe 24.
  assert.equal(h.maxStr, 24);
  assert.equal(h.str, 24);
});

test("ein anderes Rätsel läßt den Stärketrank laufen", () => {
  const r = raetsel()[1]!;              // Takedo, Geschick
  assert.equal(r.wert, 1);
  const h = held({ str: 48, maxStr: 48, alteMaxStr: 20,
                   staerkeZaehler: 7, bew: 10, maxBew: 10 });
  h.waren[STAERKETRANK] = 7;
  antworten(h, r, r.richtig);
  assert.equal(h.staerkeZaehler, 7, "der Trank geht das Rätsel nichts an");
  assert.equal(h.maxStr, 48, "und die Stärke bleibt, wo sie ist");
  assert.equal(h.maxBew, 12, "das Geschick steigt wie gewohnt");
});

test("ohne laufenden Trank ändert sich am Stärke-Rätsel nichts", () => {
  const r = raetsel()[0]!;
  const h = held({ str: 3, maxStr: 8, alteMaxStr: 99, staerkeZaehler: 0 });
  antworten(h, r, r.richtig);
  assert.equal(h.maxStr, 12, "alteMaxStr darf nicht hineinfunken");
  assert.equal(h.str, 12);
});
