import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

// --- Was `ICON17` mit dem Fund macht (Sitzung 22) ---

import { DREI_RAEDER, eintragen, fundlisten, SPRUCHBUCH } from "../src/suchen";
import { held } from "./helfer";

const NAME = (nr: number) => `ARTEFAKT ${nr}`;
const SPRUCH = (nr: number) => `SPRUCH ${nr}`;

test("Ein gefundenes Artefakt kommt in den Besitz", () => {
  const h = held({ artefakte: 0 });
  const f = eintragen(h, { art: "artefakt", nr: 1 }, NAME, SPRUCH);
  assert.equal(f.art, "artefakt");
  assert.equal(h.artefakte, 2, "Bit 1 steht");
  assert.deepEqual(f.text, ["IHR FINDET", "EIN ARTEFAKT", "ARTEFAKT 1"]);
});

test("Was man hat, findet man nicht noch einmal", () => {
  const h = held({ artefakte: 2 });
  const f = eintragen(h, { art: "artefakt", nr: 1 }, NAME, SPRUCH);
  assert.equal(f.art, "nichts");
  assert.deepEqual(f.text, ["IHR FINDET NICHTS"]);
});

test("Die Inschrift aber schon - CPY 9 BCC laesst sie durch", () => {
  const h = held({ artefakte: 1 << 9 });
  const f = eintragen(h, { art: "artefakt", nr: 9 }, NAME, SPRUCH);
  assert.equal(f.art, "artefakt", "eine Inschrift liest man so oft man will");
});

test("Die drei Raeder hebt man nicht auf", () => {
  const h = held({ artefakte: 0 });
  const f = eintragen(h, { art: "artefakt", nr: DREI_RAEDER }, NAME, SPRUCH);
  assert.equal(f.art, "zeituhr", "ICON17A springt nach TIMESET");
  assert.equal(h.artefakte, 0, "und sie wandern in kein Gepaeck");
});

test("Ohne Spruchbuch bleibt das Pergament unlesbar", () => {
  const h = held({ artefakte: 0, sprueche: 0 });
  const f = eintragen(h, { art: "spruch", nr: 3 }, NAME, SPRUCH);
  assert.equal(f.art, "spruch");
  assert.equal(f.art === "spruch" && f.lesbar, false);
  assert.equal(h.sprueche, 0, "der Spruch kommt nicht in die Liste");
  assert.ok(f.text.includes("NICHT BENUTZEN"));
});

test("Mit Spruchbuch lernt man ihn", () => {
  const h = held({ artefakte: 1 << SPRUCHBUCH, sprueche: 0 });
  const f = eintragen(h, { art: "spruch", nr: 3 }, NAME, SPRUCH);
  assert.equal(f.art === "spruch" && f.lesbar, true);
  assert.equal(h.sprueche, 8, "Bit 3 steht");
  assert.ok(f.text.some((z) => z.includes("SPRUCH 3")));
});

test("Einen Spruch, den man kennt, findet man nicht noch einmal", () => {
  const h = held({ artefakte: 1 << SPRUCHBUCH, sprueche: 8 });
  assert.equal(eintragen(h, { art: "spruch", nr: 3 }, NAME, SPRUCH).art,
    "nichts");
});

test("Ein uebersprungener Ort behaelt seinen Platz in der Liste", () => {
  const l = fundlisten([null, { spalte: 5, zeile: 5 }, null], []);
  assert.equal(l.artefakte?.length, 3, "der Index ist die Artefaktnummer");
  assert.deepEqual(l.artefakte?.[1], { spalte: 5, zeile: 5 });
  assert.equal(l.artefakte?.[0]?.spalte, -1, "und liegt nirgends");
});

test("Die echten Fundorte stehen in welt.json", async () => {
  const welt = JSON.parse(
    await readFile(new URL("../public/daten/welt.json", import.meta.url), "utf8"));
  assert.equal(welt.artefaktorte.length, 10);
  assert.equal(welt.spruchorte.length, 10);
  assert.equal(welt.zeitberge.length, 6);

  // Drei Artefakte traegt MECHKB ueber Bit 7 des vierten Bytes nicht ein.
  const ohne = welt.artefaktorte.filter((p: unknown) => p === null).length;
  assert.equal(ohne, 3, "ARTPOS 0, 2 und 8 liegen nirgends");
  assert.equal(welt.spruchorte.filter((p: unknown) => p === null).length, 0,
    "alle zehn Spruchorte sind gesetzt");

  // DP aus citypos, unverändert: halbe Felder.
  assert.deepEqual(welt.zeitberge[0], { spalte: 271, zeile: 306 });
  assert.deepEqual(welt.zeitberge[5], { spalte: 207, zeile: 1012 });

  // Alle sechs Zeitberge stehen ungerade: Der Fuji ist zwei Kacheln
  // breit, und man steht zwischen „Fuji l" und „Fuji r".
  for (const p of welt.zeitberge) {
    assert.equal(p.spalte % 2, 1, `Zeitberg auf ${p.spalte}`);
  }
  // Artefakte und Sprüche sind einzelne Kacheln und stehen gerade.
  for (const p of [...welt.artefaktorte, ...welt.spruchorte]) {
    if (!p) continue;
    assert.equal(p.spalte % 2, 0, `Fundort auf ${p.spalte}`);
    assert.equal(p.zeile % 2, 0, `Fundort auf ${p.zeile}`);
  }

  // Jeder gesetzte Ort liegt auf der Karte — in halben Feldern.
  for (const p of [...welt.artefaktorte, ...welt.spruchorte, ...welt.zeitberge]) {
    if (!p) continue;
    assert.ok(p.spalte >= 0 && p.spalte < 640, `Spalte ${p.spalte}`);
    assert.ok(p.zeile >= 0 && p.zeile < 1024, `Zeile ${p.zeile}`);
  }
});
