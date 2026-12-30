/**
 * Prüft die fliegenden Waffen — `WEAPONON`, `ATTACKCHK` und `SETSHOT`.
 *
 * Die Zahlen stammen aus `kampf.json`, also aus `SHOTDAT` ($7580) des
 * Originals. Siehe Kampfsystem.md Abschnitt 2a und E-035.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import assert from "node:assert/strict";
import { feld, halbfeld } from "../src/halbfeld";
import test from "node:test";

import {
  abfeuern, beruehrt, geschossfeld, geschosseTakten, geschossForm, geschossJob,
  geschosspunkt, HIEB_TAKTE, JOB_STEHT, KANONE, SPEER,
} from "../src/geschoss";
import { Gegnerwelt, dreheZu } from "../src/gegnerwelt";
import { type Kampfdaten, type Zufall } from "../src/kampf";
import { Bytekarte } from "../src/karte";
import { neuerHeld } from "../src/held";
import { startBei } from "./startwerte";
import { KACHEL } from "../src/typen";
import type { Charakter } from "../src/typen";

const hier = dirname(fileURLToPath(import.meta.url));
const daten = JSON.parse(
  readFileSync(join(hier, "..", "public", "daten", "kampf.json"), "utf8"),
) as Kampfdaten;

const SHURIKEN = 2, KATANA = 5, HAN_KYU = 6, FEUERBALL = 16;

function wiese(): Bytekarte {
  return new Bytekarte(new Uint8Array(200 * 200).fill(2), 200, 200,
    ["Wasser", "Berge", "Land"]);
}

function held(): Charakter {
  return neuerHeld(startBei(halbfeld(100), halbfeld(100)));
}

function folge(...werte: number[]): Zufall {
  let i = 0;
  return () => werte[i++ % werte.length]!;
}

/** Immer im Bild — für Flugversuche ohne Fensterrand. */
const ueberall = () => true;


// ---------------------------------------------------------------- Formen

test("Die Waffen tragen die Angaben aus SHOTDAT", () => {
  assert.equal(daten.waffen[SHURIKEN]!.form, 240);
  assert.equal(daten.waffen[SHURIKEN]!.richtungsart, "keine");
  assert.equal(daten.waffen[KATANA]!.form, 216);
  assert.equal(daten.waffen[KATANA]!.richtungsart, "einfach");
  assert.equal(daten.waffen[HAN_KYU]!.richtungsart, "doppelt");
  assert.equal(daten.waffen[SPEER]!.richtungsart, "halb",
    "der Speer ist der Sonderfall aus WEAPONON");
});

test("Was rund ist, sieht aus jeder Richtung gleich aus", () => {
  const w = daten.waffen[SHURIKEN]!;
  const formen = [0, 1, 2, 3].map((r) => geschossForm(w, r));
  assert.deepEqual(formen, [240, 240, 240, 240]);
});

test("Eine Nahkampfwaffe hat vier Lagen, eine je Richtung", () => {
  const w = daten.waffen[KATANA]!;
  assert.deepEqual([0, 1, 2, 3].map((r) => geschossForm(w, r)),
    [216, 217, 218, 219]);
});

test("Die Bogen zählen in Zweierschritten — ASL in WEAPONON", () => {
  const w = daten.waffen[HAN_KYU]!;
  assert.deepEqual([0, 1, 2, 3].map((r) => geschossForm(w, r)),
    [232, 234, 236, 238]);
});

test("Der Speer hat nur zwei Lagen — AND #2", () => {
  const w = daten.waffen[SPEER]!;
  const formen = [0, 1, 2, 3].map((r) => geschossForm(w, r));
  assert.deepEqual(formen, [246, 246, 248, 248],
    "senkrecht wie waagerecht je ein Bild");
});

test("Keine Form fällt aus dem Bildstreifen", () => {
  for (const w of daten.waffen) {
    for (const r of [0, 1, 2, 3]) {
      const f = geschossForm(w, r);
      assert.ok(f >= 216 && f <= 250,
        `${w.name} Richtung ${r} ergibt Sprite ${f}`);
    }
  }
});


// ------------------------------------------------------------------ Jobs

test("Eine Nahkampfwaffe bleibt stehen — MEJOB6 ist nur ein RTS", () => {
  assert.equal(geschossJob(daten.waffen[KATANA]!, 3), JOB_STEHT);
});

test("Eine Fernwaffe fliegt in die Blickrichtung", () => {
  assert.equal(geschossJob(daten.waffen[SHURIKEN]!, 3), 3);
  assert.equal(geschossJob(daten.waffen[FEUERBALL]!, 0), 0);
});

test("Der Speer fliegt, obwohl er wie Nahkampf aussieht", () => {
  const w = daten.waffen[SPEER]!;
  assert.equal(w.richtungsart, "halb");
  assert.equal(geschossJob(w, 1), 1, "CMP #8 ;SPEER nennt ihn eigens");
});

test("Genau sieben der zwanzig Waffen fliegen", () => {
  const fliegend = daten.waffen.filter(
    (w) => geschossJob(w, 0) !== JOB_STEHT);
  assert.equal(fliegend.length, 7);
  assert.deepEqual(fliegend.map((w) => w.name).sort(),
    ["Dai-Kyu", "Feuerball", "Han-Kyu", "Jin-Shuriken", "Kanone",
     "Shuriken", "Yari"]);
});


// ------------------------------------------------------------------- Flug

test("Ein Geschoß entsteht auf dem Feld vor dem Schützen", () => {
  const g = abfeuern(daten.waffen[SHURIKEN]!, halbfeld(10), halbfeld(10), 0);
  assert.deepEqual([g.spalte, g.zeile], [10, 9], "Richtung 0 ist oben");
  const r = abfeuern(daten.waffen[SHURIKEN]!, halbfeld(10), halbfeld(10), 3);
  assert.deepEqual([r.spalte, r.zeile], [11, 10], "Richtung 3 ist rechts");
});

test("Das Sprite haengt am Schuetzen, nicht am Kachelraster", () => {
  // `WEAPONON` übernimmt die Spritekoordinate des Schützen und zieht
  // sechzehn Punkte ab — das sind zwei halbe Felder.
  const gerade = abfeuern(daten.waffen[SHURIKEN]!, 20, 20, 3);
  assert.deepEqual([gerade.halbSpalte, gerade.halbZeile], [22, 20]);
  assert.deepEqual(geschosspunkt(gerade), [22 * 8, 20 * 8]);
  // Wer zwischen zwei Feldern steht, wirft trotzdem von sich selbst aus:
  // acht Punkte weiter als der Nachbar auf dem ganzen Feld.
  const halb = abfeuern(daten.waffen[SHURIKEN]!, 21, 20, 3);
  assert.deepEqual([halb.halbSpalte, halb.halbZeile], [23, 20]);
  assert.equal(geschosspunkt(halb)[0] - geschosspunkt(gerade)[0], 8);
  // Die Kachel für die Trefferprüfung bleibt davon unberührt: `PLRHITB`
  // rechnet sie mit `LSR` herunter, und beide stehen auf Kachel 10.
  assert.equal(halb.spalte, gerade.spalte);
});

test("Acht Takte bringen ein Geschoß ein Feld weiter", () => {
  let g = [abfeuern(daten.waffen[SHURIKEN]!, halbfeld(10), halbfeld(10), 3)];
  assert.deepEqual(geschossfeld(g[0]!), [11, 10]);
  for (let i = 0; i < KACHEL; i++) g = geschosseTakten(g, ueberall);
  assert.deepEqual(geschossfeld(g[0]!), [12, 10],
    "eine Kachel sind sechzehn Bildpunkte");
});

test("Ein stehender Hieb rührt sich nicht und vergeht nach PLRHITCTR", () => {
  let g = [abfeuern(daten.waffen[KATANA]!, halbfeld(10), halbfeld(10), 1)];
  for (let i = 0; i < HIEB_TAKTE - 1; i++) {
    g = geschosseTakten(g, ueberall);
    assert.equal(g.length, 1, `nach ${i + 1} Takten noch da`);
    assert.deepEqual(geschossfeld(g[0]!), [10, 11], "und immer am selben Ort");
  }
  g = geschosseTakten(g, ueberall);
  assert.equal(g.length, 0, "dann ist er verbraucht");
});

test("Ein fliegendes Geschoß vergeht erst am Rand, nicht nach der Zeit", () => {
  let g = [abfeuern(daten.waffen[FEUERBALL]!, halbfeld(10), halbfeld(10), 3)];
  for (let i = 0; i < HIEB_TAKTE * 3; i++) g = geschosseTakten(g, ueberall);
  assert.equal(g.length, 1, "PLRHITCHD läßt die Fernwaffe weiterfliegen");
  // Jetzt das Fenster zumachen: SPRMOVE setzt am Rand das Übertragsbit,
  // und MEJOB3 nimmt das Sprite mit SPRITEOFF vom Platz.
  g = geschosseTakten(g, () => false);
  assert.equal(g.length, 0);
});

test("Der gezeichnete Ort wandert in Bildpunkten, nicht in Feldern", () => {
  let g = [abfeuern(daten.waffen[SHURIKEN]!, halbfeld(10), halbfeld(10), 2)];
  const [x0] = geschosspunkt(g[0]!);
  g = geschosseTakten(g, ueberall);
  const [x1] = geschosspunkt(g[0]!);
  assert.equal(x0 - x1, 1, "ein Bildpunkt je Takt, nach links");
});


// -------------------------------------------------- Angriff und Schuß

/** Eine Welt mit einem Gegner an der gegebenen Stelle. */
function mitGegner(art: number, spalte: number, zeile: number,
                   zufall: Zufall): Gegnerwelt {
  const w = new Gegnerwelt(daten, zufall);
  w.gegner.push({
    art, spalte, zeile, trefferpunkte: 50, feindlich: true,
    richtung: 0, bild: 0, wartet: 1, schritte: 0,
  });
  return w;
}

/** Die Drachen führen den Feuerball, also eine Fernwaffe. */
const DRACHE = daten.gegner.findIndex((g) => g.name === "Drachen");
/** Ein Bushi schlägt mit dem Katana und kann gar nicht schießen. */
const BUSHI = daten.gegner.findIndex((g) => g.name === "Bushi");

test("Diagonal greift niemand an — die Lücke in ATTACKCHK", () => {
  const h = held();
  for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const w = mitGegner(BUSHI, feld(h.halbSpalte) + dx!, feld(h.halbZeile) + dy!, folge(1));
    const zug = w.ziehen(wiese(), h, false);
    assert.equal(zug.nah.length, 0, `schräg (${dx},${dy}) schlägt niemand zu`);
    assert.equal(zug.fern.length, 0, `schräg (${dx},${dy}) schießt auch keiner`);
  }
});

test("Im Kreuz daneben wird zugeschlagen", () => {
  const h = held();
  for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    const w = mitGegner(BUSHI, feld(h.halbSpalte) + dx!, feld(h.halbZeile) + dy!, folge(1));
    assert.equal(w.ziehen(wiese(), h, false).nah.length, 1,
      `(${dx},${dy}) ist eine Kachel daneben`);
  }
});

test("Wer nur ein Katana hat, schießt nicht", () => {
  const h = held();
  const w = mitGegner(BUSHI, feld(h.halbSpalte) + 4, feld(h.halbZeile), folge(1));
  const zug = w.ziehen(wiese(), h, false);
  assert.equal(zug.fern.length, 0, "SETSHOT prüft Bit 7 von SHOTCOL");
});

test("Ein Drache schießt über die ganze Zeile", () => {
  const h = held();
  // Seit Sitzung 23 wird `wartet` nicht mehr gewürfelt, sondern aus dem
  // Tempo gerechnet: Die erste Zahl fragt gleich `darfSchiessen`.
  const w = mitGegner(DRACHE, feld(h.halbSpalte) + 5, feld(h.halbZeile), folge(0));
  const zug = w.ziehen(wiese(), h, false);
  assert.equal(zug.fern.length, 1);
  assert.equal(zug.fern[0]!.richtung, 2, "der Spieler steht links von ihm");
});

test("Auch mit Fernwaffe entscheidet ein Münzwurf", () => {
  const h = held();
  // Bit 7 gesetzt: `LDA RANDOM / BMI ATTCKCHKX` bricht ab.
  const w = mitGegner(DRACHE, feld(h.halbSpalte), feld(h.halbZeile) + 6, folge(128));
  assert.equal(w.ziehen(wiese(), h, false).fern.length, 0);
});

test("TURNENEMY dreht den Gegner zum Ziel", () => {
  assert.equal(dreheZu({ spalte: 5, zeile: 5 }, { spalte: 5, zeile: 1 }), 0);
  assert.equal(dreheZu({ spalte: 5, zeile: 5 }, { spalte: 5, zeile: 9 }), 1);
  assert.equal(dreheZu({ spalte: 5, zeile: 5 }, { spalte: 1, zeile: 5 }), 2);
  assert.equal(dreheZu({ spalte: 5, zeile: 5 }, { spalte: 9, zeile: 5 }), 3);
});

test("Zu Schiff und zu Pferd gilt die Kanone", () => {
  assert.equal(KANONE, 17);
  assert.equal(daten.waffen[KANONE]!.name, "Kanone");
  assert.ok(daten.waffen[KANONE]!.fernwaffe);
  assert.equal(daten.waffen[KANONE]!.nutztAb, false,
    "sie gehört zum Fahrzeug, nicht zur Ausrüstung");
});

test("Ein Hieb wird genau einmal gerechnet — SMFIXPERS+4 Bit 6", () => {
  const g = abfeuern(daten.waffen[KATANA]!, halbfeld(10), halbfeld(10), 1);
  assert.equal(g.hatBeruehrt, false, "frisch angelegt hat er noch nichts beruehrt");
  // `PLRHITCHC LDA SMFIXPERS+4 / ORA #64` — gesetzt wird das Bit bei der
  // Beruehrung, nicht erst beim Treffer: Auch der Fehlschlag ist verbraucht.
  beruehrt(g, false);
  assert.equal(g.hatBeruehrt, true);
  assert.ok(g.lebt > 0, "die Nahkampfwaffe bleibt liegen (`BMI PLRHITCHE` faellt aus)");
  // Die Fernwaffe dagegen geht sofort vom Platz.
  const f = abfeuern(daten.waffen[SHURIKEN]!, halbfeld(10), halbfeld(10), 1);
  beruehrt(f, true);
  assert.equal(f.lebt, 0);
});

test("Ein Hieb dauert 835 Millisekunden, nicht eine halbe Sekunde", () => {
  // `PLRHIT LDA #25 / STA PLRHITCTR`, und `PLRHITCHD` wartet je Durchlauf
  // einen CIA-Zeitgeber mit $8080 ab.
  const TAKTE = 25, ZEITGEBER = 0x8080, C64_HZ = 985248;
  const ms = TAKTE * ZEITGEBER / C64_HZ * 1000;
  assert.ok(ms > 830 && ms < 840, `${ms.toFixed(0)} ms`);
  // Unser Takt sind zehn Millisekunden.
  assert.equal(HIEB_TAKTE, Math.round(ms / 10));
});
