import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  balkenzeichen, BALKEN_GRUEN, BALKEN_HOECHSTWERT, BALKEN_ROT,
  BALKEN_SPALTEN, BALKEN_ZEICHEN, BALKEN_ZEICHEN0, sichtbareBalken,
} from "../src/statusfeld";
import { SACK, SCHLUESSEL, UHR, WEIHRAUCH, neuerHeld } from "../src/held";
import { verfuegbar } from "../src/symbole";
import { zeitzeilen } from "../src/zeit";
import { ROLLE_SPALTEN, ROLLE_ZEILEN } from "../src/rolle";
import type { Haendlerdaten } from "../src/laden";
import type { Weltdaten } from "../src/typen";

const lies = <T,>(name: string): T =>
  JSON.parse(readFileSync(new URL(`../public/daten/${name}`, import.meta.url), "utf8")) as T;

const welt = lies<Weltdaten>("welt.json");
const haendler = lies<Haendlerdaten>("haendler.json");
const feld = lies<{ vorlage: number[]; farben: number[]; zeile0: number }>(
  "statusfeld.json");
const held = (): ReturnType<typeof neuerHeld> => neuerHeld(welt.start);
const zeichenBei = (zeile: number, spalte: number): number =>
  feld.vorlage[(zeile - feld.zeile0) * 40 + spalte] ?? -1;

// --- Die Balken ------------------------------------------------------------

test("Ein Balken ist sieben Zeichen hoch und faßt 48 Einheiten", () => {
  // `SETBALKEN` laeuft LDX #6 bis DEX/BPL, also sieben Durchgaenge, und
  // kappt den Wert bei 48 (CMP #48 / BCC).
  assert.equal(BALKEN_ZEICHEN, 7);
  assert.equal(BALKEN_HOECHSTWERT, 48);
  assert.equal(balkenzeichen(0).length, BALKEN_ZEICHEN);
});

test("Die Balkenzeichen fuellen sich von unten auf", () => {
  // BALKENCHR ist 99: 99 leer, 99+n n Punkte hoch, 107 voll.
  assert.deepEqual(balkenzeichen(0), Array<number>(7).fill(BALKEN_ZEICHEN0));
  assert.deepEqual(balkenzeichen(3),
    [102, 99, 99, 99, 99, 99, 99]);
  assert.deepEqual(balkenzeichen(8),
    [107, 99, 99, 99, 99, 99, 99]);
  assert.deepEqual(balkenzeichen(20),
    [107, 107, 103, 99, 99, 99, 99]);
  // 48 fuellt sechs Zeichen ganz; das siebte bleibt leer.
  assert.deepEqual(balkenzeichen(48),
    [107, 107, 107, 107, 107, 107, 99]);
  // Darueber hinaus wird gekappt, nicht uebergelaufen.
  assert.deepEqual(balkenzeichen(200), balkenzeichen(48));
  assert.deepEqual(balkenzeichen(-5), balkenzeichen(0));
});

test("Die Balken stehen in den Spalten 0, 1, 2, 3 und 5", () => {
  // SETBALKDT DAT 0,1,2,3,5 — Spalte 4 bleibt frei.
  assert.deepEqual([...BALKEN_SPALTEN], [0, 1, 2, 3, 5]);
});

test("Das unterste Zeichen ist rot, die darueber gruen", () => {
  // In SETBALKEN steht B erst auf 2, nach dem ersten Zeichen auf 5.
  assert.equal(BALKEN_ROT, 2);
  assert.equal(BALKEN_GRUEN, 5);
});

test("Der Magiebalken erscheint erst nach dem Sensei", () => {
  const h = held();
  assert.equal(h.wit, 0);
  assert.equal(sichtbareBalken(h, false).length, 4);
  assert.equal(sichtbareBalken(h, true).length, 5);
  assert.deepEqual(sichtbareBalken(h, false), [h.str, h.bew, h.ges, h.tre]);
});

test("Die Beschriftung STR BEW GES TRE steht in der Vorlage", () => {
  // Zeichen 120-126 sind S T R B G E W; Zeile 21 bis 23, Spalte 0 bis 3.
  const S = 120, T = 121, R = 122, B = 123, G = 124, E = 125, W = 126;
  assert.deepEqual([21, 22, 23].map((z) => zeichenBei(z, 0)), [S, T, R]);
  assert.deepEqual([21, 22, 23].map((z) => zeichenBei(z, 1)), [B, E, W]);
  assert.deepEqual([21, 22, 23].map((z) => zeichenBei(z, 2)), [G, E, S]);
  assert.deepEqual([21, 22, 23].map((z) => zeichenBei(z, 3)), [T, R, E]);
  // Fuer den fuenften Balken in Spalte 5 ist keine Beschriftung gesetzt.
  assert.deepEqual([21, 22, 23].map((z) => zeichenBei(z, 5)), [36, 36, 36]);
});

// --- Die Waffenkenntnis ----------------------------------------------------

test("Das W und das Prozentzeichen stehen fest in der Vorlage", () => {
  // Zeile 23: Spalte 34 ist das W (127), 35 der Doppelpunkt (118),
  // 36 bis 38 bleiben fuer die Zahl frei, 39 ist das Prozentzeichen (119).
  assert.equal(zeichenBei(23, 34), 127);
  assert.equal(zeichenBei(23, 35), 118);
  assert.deepEqual([36, 37, 38].map((s) => zeichenBei(23, s)), [36, 36, 36]);
  assert.equal(zeichenBei(23, 39), 119);
});

// --- Die Zeitanzeige, Symbol 15 -------------------------------------------

test("Symbol 15 schreibt fuenf Zeilen Kalender", () => {
  const zeilen = zeitzeilen(
    { stunde: 16, tag: 8, monat: 1, jahr: 1681 }, welt.monatsnamen);
  assert.deepEqual(zeilen, [
    "    DIE STUNDE 16.",
    "    DER MONAT DER",
    "      RATTEN",
    "HAT 8  TAGE GESEHEN",
    "    IM JAHRE 1681",
  ]);
  assert.equal(zeilen.length, ROLLE_ZEILEN);
  for (const z of zeilen) assert.ok(z.length <= ROLLE_SPALTEN, z);
});

test("Die Zeitanzeige zeigt keine fuehrenden Nullen", () => {
  // ICON15 ruft BYTEASC mit geloeschtem Carry: der Zeiger rueckt ueber die
  // fuehrenden Nullen hinweg, ohne NPSPALTE mitzuziehen.
  const zeilen = zeitzeilen(
    { stunde: 0, tag: 1, monat: 12, jahr: 682 }, welt.monatsnamen);
  assert.equal(zeilen[0], "    DIE STUNDE 0.");
  assert.equal(zeilen[2], "      KEILER");
  assert.equal(zeilen[4], "    IM JAHRE 682");
});

test("Der laengste Monat paßt noch in die Rolle", () => {
  for (let m = 1; m <= 12; m++) {
    const zeilen = zeitzeilen(
      { stunde: 23, tag: 28, monat: m, jahr: 1681 }, welt.monatsnamen);
    for (const z of zeilen) assert.ok(z.length <= ROLLE_SPALTEN, `${m}: ${z}`);
  }
});

// --- Besitz schaltet Symbole frei -----------------------------------------

test("Weihrauch, Uhr und Schluessel sind Warenplaetze", () => {
  // LABEL.asm: SACK 43, KEY 44, INCENSE 45, UHR 46 — alle WAREN+n.
  assert.deepEqual([SACK, SCHLUESSEL, WEIHRAUCH, UHR], [43, 44, 45, 46]);
  const namen = haendler.laeden.flatMap((l) => l.waren)
    .filter((w) => [SACK, SCHLUESSEL, WEIHRAUCH, UHR].includes(w.nr))
    .map((w) => w.name);
  assert.deepEqual(namen, ["SÄCKE", "SCHLÜSSEL", "WEIHRAUCH", "UHREN"]);
});

test("Ohne Uhr keine Zeitanzeige", () => {
  assert.equal(verfuegbar(15, { inStadt: false }), false);
  assert.equal(verfuegbar(15, { inStadt: false, uhr: true }), true);
  assert.equal(verfuegbar(6, { inStadt: true }), false);
  assert.equal(verfuegbar(6, { inStadt: true, weihrauch: true }), true);
  // Oeffnen braucht beides: einen Schluessel und eine Stadt.
  assert.equal(verfuegbar(20, { inStadt: false, schluessel: true }), false);
  assert.equal(verfuegbar(20, { inStadt: true, schluessel: true }), true);
});
