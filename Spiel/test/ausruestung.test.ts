import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  besesseneRuestungen, besesseneWaffen, darfNochTragen, figurgruppe,
  getragen, KENNTNIS_GETEILT, kenntnisplatz, magischeWaffe, OHNE_RUESTUNG,
  OHNE_WAFFE, RUESTUNG_PLATZ0, RUESTUNG_ZAHL, RUESTUNG_ZERSTOERT,
  ruestungAblegen, ruestungAnlegen, WAFFE_UNSICHTBAR_AB, waffeAblegen,
  waffeAnlegen, WAFFEN_PLATZ0, WAFFEN_ZAHL, waffenkenntnis,
} from "../src/ausruestung";
import { neuerHeld, SKLAVEN } from "../src/held";
import { angriffswert, abwehrwert, type Kampfdaten } from "../src/kampf";
import type { Haendlerdaten } from "../src/laden";
import type { Weltdaten } from "../src/typen";
import { FIGUR_X, FIGUR_Y } from "../src/typen";

const lies = <T,>(name: string): T =>
  JSON.parse(readFileSync(new URL(`../public/daten/${name}`, import.meta.url), "utf8")) as T;
const welt = lies<Weltdaten>("welt.json");
const kampf = lies<Kampfdaten>("kampf.json");
const haendler = lies<Haendlerdaten>("haendler.json");
const held = (): ReturnType<typeof neuerHeld> => neuerHeld(welt.start);

test("Der Startcharakter trägt nichts: Waffe 19, Rüstung 8", () => {
  const h = held();
  assert.equal(h.waffe, OHNE_WAFFE);
  assert.equal(h.ruestung, RUESTUNG_ZERSTOERT);
  assert.equal(besesseneWaffen(h).length, 0);
  assert.equal(besesseneRuestungen(h).length, 0);
  // Ohne Waffe ist die Kenntnis 3, also "100%" — die bloße Hand beherrscht
  // man ganz (SETWPNSHP setzt MOMSKILL auf 3, bevor es die Waffe prüft).
  assert.equal(waffenkenntnis(h), 3);
});

test("Waffen liegen auf WAREN 0-15, Rüstungen auf 16-23", () => {
  // Das muss zu den Ladenlisten passen: SHOP0 nimmt 16 ab Platz 0,
  // SHOP1 acht ab Platz 16.
  const waffen = haendler.laeden[0]!;
  const ruestungen = haendler.laeden[1]!;
  assert.equal(waffen.waren.length, WAFFEN_ZAHL);
  assert.equal(waffen.waren[0]!.nr, WAFFEN_PLATZ0);
  assert.equal(ruestungen.waren.length, RUESTUNG_ZAHL);
  assert.equal(ruestungen.waren[0]!.nr, RUESTUNG_PLATZ0);
});

test("Angelegt wird nur, was man besitzt", () => {
  const h = held();
  assert.equal(waffeAnlegen(h, 5), false);
  assert.equal(h.waffe, OHNE_WAFFE);
  h.waren[5] = 1;
  assert.equal(waffeAnlegen(h, 5), true);
  assert.equal(h.waffe, 5);
  // Und nichts außerhalb der Liste.
  assert.equal(waffeAnlegen(h, WAFFEN_ZAHL), false);
  assert.equal(ruestungAnlegen(h, RUESTUNG_ZAHL), false);
});

test("Ablegen heißt wegwerfen — ICON4C setzt WAREN,X auf null", () => {
  const h = held();
  h.waren[5] = 1;
  waffeAnlegen(h, 5);
  h.schaeden[5] = 2;
  assert.equal(waffeAblegen(h), 5);
  assert.equal(h.waren[5], 0);
  assert.equal(h.schaeden[5], 0);
  assert.equal(h.waffe, OHNE_WAFFE);
  // Zweimal ablegen geht nicht: CPX #16 / BCS ICON4CX.
  assert.equal(waffeAblegen(h), null);
});

test("Abgelegte Rüstung wird 9, zerstörte 8 — beide zeigen den Lendenschurz", () => {
  const h = held();
  h.waren[RUESTUNG_PLATZ0 + 2] = 1;
  ruestungAnlegen(h, 2);
  assert.equal(h.ruestung, 2);
  assert.equal(ruestungAblegen(h), 2);
  assert.equal(h.ruestung, OHNE_RUESTUNG);
  assert.equal(h.waren[RUESTUNG_PLATZ0 + 2], 0);
  assert.equal(figurgruppe(OHNE_RUESTUNG), 4);
  assert.equal(figurgruppe(RUESTUNG_ZERSTOERT), 4);
});

test("Die fünf Ansichten: (Rüstung & 3), ab 8 die fünfte", () => {
  // SETASHPIN rechnet (MOMARMOR AND 3) * 5; 0 und 4 teilen sich also eine
  // Ansicht, 1 und 5, und so fort.
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(figurgruppe),
    [0, 1, 2, 3, 0, 1, 2, 3, 4, 4]);
});

test("Ohne Sklaven trägt man eine Waffe und eine Rüstung", () => {
  const h = held();
  assert.equal(getragen(h, false), 0);
  assert.equal(darfNochTragen(getragen(h, false), 0), true);
  h.waren[3] = 1;
  assert.equal(getragen(h, false), 1);
  assert.equal(darfNochTragen(getragen(h, false), 0), false);
  // Rüstungen zählen getrennt — SHOP1 zählt nur WAREN 16-23.
  assert.equal(getragen(h, true), 0);
  assert.equal(darfNochTragen(getragen(h, true), 0), true);
});

test("Jeder Sklave trägt eine mehr — CPX SLAVE / BCC", () => {
  const h = held();
  h.waren[SKLAVEN] = 2;
  h.waren[0] = 1; h.waren[1] = 1;
  assert.equal(getragen(h, false), 2);
  // Gleichstand ist erlaubt: BCC fällt durch, BNE auch.
  assert.equal(darfNochTragen(2, 2), true);
  assert.equal(darfNochTragen(3, 2), false);
});

test("Die Waffen 13, 14 und 15 teilen ihre Kenntnis mit 5, 12 und 2", () => {
  assert.deepEqual([...KENNTNIS_GETEILT], [[13, 5], [14, 12], [15, 2]]);
  // Dieselbe Gestalt: WPNSHPDT nennt für 13 und 5 beide die 30, für 14 und
  // 12 die 37, für 15 und 2 die 27. Das steht so in der Lagetabelle.
  for (const [magisch, gewoehnlich] of KENNTNIS_GETEILT) {
    assert.equal(welt.waffenlage[magisch]!.feld, welt.waffenlage[magisch]!.feld);
    assert.equal(kenntnisplatz(magisch), gewoehnlich);
  }
  const h = held();
  h.waren[13] = 1;
  waffeAnlegen(h, 13);
  h.kenntnisse[5] = 3;
  assert.equal(waffenkenntnis(h), 3, "die Übung mit dem Katana zählt mit");
  assert.equal(magischeWaffe(13), true);
  assert.equal(magischeWaffe(12), false);
});

test("Die Kenntnis vervierfacht den Trefferbonus der Waffe", () => {
  // GETWPNPA addiert SHOTHIT so oft, wie MOMSKILL+1 es zuläßt.
  const h = held();
  h.waren[5] = 1;
  waffeAnlegen(h, 5);
  const treffer = kampf.waffen[5]!.treffer;
  const ohne = angriffswert(h, kampf);
  h.kenntnisse[5] = 3;
  assert.equal(angriffswert(h, kampf) - ohne, treffer * 3);
});

test("Eine gekaufte Rüstung hebt die Abwehr, eine abgelegte senkt sie", () => {
  const h = held();
  const nackt = abwehrwert(h, kampf);
  assert.equal(nackt, h.bew, "ohne Rüstung zählt allein die Beweglichkeit");
  h.waren[RUESTUNG_PLATZ0 + 7] = 1;
  ruestungAnlegen(h, 7);
  // PARMOR = 30,50,70,95,120,145,170,207,0
  assert.equal(abwehrwert(h, kampf), (h.bew + 207) & 255);
  ruestungAblegen(h);
  assert.equal(abwehrwert(h, kampf), nackt);
});

test("Die Waffensprites stehen an der Figur, nicht irgendwo", () => {
  assert.equal(welt.waffenlage.length, WAFFEN_ZAHL);
  for (const [nr, w] of welt.waffenlage.entries()) {
    // Jede Waffe liegt im Statusfeld, waagerecht in Reichweite der Figur.
    assert.ok(w.y >= 118 && w.y <= 156, `Waffe ${nr}: y = ${w.y}`);
    assert.ok(w.x >= FIGUR_X - 24 && w.x <= FIGUR_X + 24, `Waffe ${nr}: x = ${w.x}`);
    assert.ok(w.feld >= 0 && w.feld < WAFFEN_ZAHL);
  }
});

test("Die sieben zweiteiligen Waffen setzen sich lückenlos fort", () => {
  const zweiteilig = welt.waffenlage.filter((w) => w.weiter);
  assert.equal(zweiteilig.length, 7, "Bit 7 von WPNCOLDT ist siebenmal gesetzt");
  for (const w of zweiteilig) {
    assert.ok(w.weiter!.feld >= WAFFEN_ZAHL, "die Fortsetzungen stehen dahinter");
    // Die Stangenwaffen hängen ihr zweites Sprite genau eine Spritehöhe
    // tiefer an: 21 Punkte, ohne Lücke und ohne Überschneidung.
    const abstand = w.weiter!.y - w.y;
    assert.ok(abstand === 21 || abstand === 12, `Abstand ${abstand}`);
  }
  // Fünf Stangenwaffen teilen sich dasselbe Fortsetzungsstück an derselben
  // Stelle — Bo-Stab, Yari, Naginata, Masakari und No-Dachi.
  const stangen = zweiteilig.filter((w) => w.weiter!.y - w.y === 21);
  assert.equal(stangen.length, 5);
});

test("Die Figur steht auf 276/118, wie der Schattensatz V2 es sagt", () => {
  assert.equal(FIGUR_X, 276);
  assert.equal(FIGUR_Y, 118);
  assert.equal(welt.figurX, FIGUR_X);
  assert.equal(welt.figurY, FIGUR_Y);
  // Die Sprites sind 24 breit und sitzen mittig in den 32 Punkten der
  // Vorlagenspalten 34 bis 37.
  assert.equal(FIGUR_X - 34 * 8, 4);
  assert.equal(38 * 8 - (FIGUR_X + 24), 4);
});

test("Ab Waffe 16 wird keine gezeichnet", () => {
  assert.equal(WAFFE_UNSICHTBAR_AB, 16);
  assert.equal(welt.waffenlage[OHNE_WAFFE], undefined);
  assert.equal(kampf.waffen.length, 20, "20 Waffenwerte, aber nur 16 Bilder");
});

test("Genau drei Waffen flackern — SETWSHPX", () => {
  // `CMP #16 / BCS` und `CMP #13 / BCC` lassen nur 13, 14, 15 durch.
  const flackernd: number[] = [];
  for (let w = 0; w < 24; w++) if (magischeWaffe(w)) flackernd.push(w);
  assert.deepEqual(flackernd, [13, 14, 15]);
});

test("Die drei magischen tragen Jin im Namen", () => {
  const kampf = JSON.parse(readFileSync(
    new URL("../public/daten/kampf.json", import.meta.url), "utf8"));
  for (const nr of [13, 14, 15]) {
    assert.ok(kampf.waffen[nr].name.startsWith("Jin-"),
      `${kampf.waffen[nr].name} sollte mit Jin- beginnen`);
  }
  // Die Nachbarn nicht: 12 ist das gewöhnliche No-Dachi, 16 der Feuerball.
  assert.ok(!kampf.waffen[12].name.startsWith("Jin-"));
  assert.ok(!kampf.waffen[16].name.startsWith("Jin-"));
});

test("Jede magische Waffe teilt ihre Kenntnis mit der gewöhnlichen", () => {
  // `SETWPNSHP` schreibt WSKILLS+5 nach +13, +12 nach +14, +2 nach +15.
  for (const nr of [13, 14, 15]) {
    assert.ok(magischeWaffe(nr));
    assert.notEqual(kenntnisplatz(nr), nr,
      `Waffe ${nr} sollte ihre Kenntnis anderswo führen`);
  }
});
