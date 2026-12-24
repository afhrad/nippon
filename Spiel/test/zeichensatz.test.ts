/**
 * Prüft die Zeichensatzanimation gegen die Originaldaten.
 *
 *     npm test
 *
 * Die Vorlage ist `ZSANI` in `INTERRUPTS.asm`; die Daten kommen aus
 * `public/daten/animation.json`, erzeugt von `Werkzeuge/export.py`.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import assert from "node:assert/strict";
import test from "node:test";

import {
  neuerZustand, zug, KACHELKANTE,
  type Animationsdaten, type Animationsplatz,
} from "../src/zeichensatz";

const hier = dirname(fileURLToPath(import.meta.url));
const daten = JSON.parse(
  readFileSync(join(hier, "..", "public", "daten", "animation.json"), "utf8"),
) as Animationsdaten;

/** Die Folge der Einzelbilder, die ein Platz nacheinander zeigt. */
function ziehe(platz: Animationsplatz, male: number): number[] {
  const z = neuerZustand(platz);
  const folge: number[] = [];
  for (let i = 0; i < male * platz.takt; i++) {
    const e = zug(z, platz);
    if (e.gezogen) folge.push(e.bild ?? -1);
  }
  return folge;
}

test("Das Wasser läuft in einer Schleife über vier Bilder", () => {
  const wasser = daten.gelaende.find((p) => p.kachel === 0);
  assert.ok(wasser, "Kachel 0 wird animiert");
  assert.deepEqual(wasser.arten, ["schleife"]);
  assert.equal(wasser.bilder, 4);
  // ZSANI1 kopiert erst das Bild, auf das ANZAHLCTR zeigt, und zaehlt dann
  // weiter — das erste gezeigte Bild ist also VONCHR selbst.
  assert.deepEqual(ziehe(wasser, 9), [0, 1, 2, 3, 0, 1, 2, 3, 0]);
});

test("Die Lava fließt in alle acht Richtungen", () => {
  // Kachel 18 ist das Feuer selbst, 19-26 sind seine Raender und Ecken.
  const feuer = daten.gelaende.filter((p) => p.kachel >= 19 && p.kachel <= 26);
  assert.equal(feuer.length, 8, "acht Randkacheln");

  const geraden = feuer.filter((p) => p.arten.length === 1);
  const ecken = feuer.filter((p) => p.arten.length === 2);
  assert.equal(geraden.length, 4, "vier gerade Richtungen");
  assert.equal(ecken.length, 4, "vier Ecken, je zwei Richtungen zugleich");

  assert.deepEqual(
    new Set(geraden.flatMap((p) => p.arten)),
    new Set(["oben", "unten", "links", "rechts"]),
  );
  // Jede Ecke mischt eine senkrechte mit einer waagerechten Richtung.
  for (const e of ecken) {
    const senkrecht = e.arten.filter((a) => a === "oben" || a === "unten");
    const waagerecht = e.arten.filter((a) => a === "links" || a === "rechts");
    assert.equal(senkrecht.length, 1, `${e.kachel}: eine senkrechte`);
    assert.equal(waagerecht.length, 1, `${e.kachel}: eine waagerechte`);
  }
});

test("Geschobene Kacheln rollen zyklisch über 16 Punkte", () => {
  const nachOben = daten.gelaende.find((p) => p.arten.includes("oben")
    && p.erstesBild === null);
  assert.ok(nachOben, "es gibt eine geschobene Kachel");

  const z = neuerZustand(nachOben);
  let zuege = 0;
  for (let i = 0; i < 1000 && (zuege === 0 || z.dy !== 0); i++) {
    const e = zug(z, nachOben);
    if (e.gezogen) {
      zuege++;
      assert.equal(e.bild, null, "Schieben braucht keinen Bildvorrat");
    }
  }
  assert.equal(zuege, KACHELKANTE, "nach 16 Zügen steht das Muster wieder");
});

test("Das Pendel kehrt um, ohne ein Bild doppelt zu zeigen", () => {
  const platz: Animationsplatz = {
    kachel: 0, takt: 1, arten: ["pendel"], erstesBild: 0, bilder: 4,
  };
  // ZSANI2 zieht an der Umkehr zweimal ab und setzt unten auf 1; dadurch
  // steht an keinem Wendepunkt dasselbe Bild zweimal hintereinander.
  const folge = ziehe(platz, 10);
  assert.deepEqual(folge, [0, 1, 2, 3, 2, 1, 0, 1, 2, 3]);
  for (let i = 1; i < folge.length; i++) {
    assert.notEqual(folge[i], folge[i - 1], `Bild ${i} wiederholt sich`);
  }
});

test("Der Takt bremst, wie SPEED es vorgibt", () => {
  const schnell: Animationsplatz = {
    kachel: 0, takt: 1, arten: ["schleife"], erstesBild: 0, bilder: 2,
  };
  const langsam = { ...schnell, takt: 3 };
  const a = neuerZustand(schnell);
  const b = neuerZustand(langsam);
  let wirksamA = 0, wirksamB = 0;
  for (let i = 0; i < 12; i++) {
    if (zug(a, schnell).gezogen) wirksamA++;
    if (zug(b, langsam).gezogen) wirksamB++;
  }
  assert.equal(wirksamA, 12);
  assert.equal(wirksamB, 4, "bei Takt 3 wirkt nur jeder dritte Zug");
});

test("In den Städten flackern Lampe, Magie, Opferschale und Gold", () => {
  const nachName = (nr: number) => daten.stadt.find((p) => p.kachel === nr);
  // Kachelnummern aus der berichtigten Tabelle in export.py.
  assert.ok(nachName(17), "Lampe");
  assert.ok(nachName(29), "Magisches Feld");
  assert.ok(nachName(31), "Gold");
  assert.ok(nachName(32), "Opferschale");
  // Alle vier tauschen Bilder aus, keine schiebt.
  for (const nr of [17, 29, 31, 32]) {
    const p = nachName(nr);
    assert.ok(p && p.erstesBild !== null, `Kachel ${nr} nutzt den Bildvorrat`);
  }
});

test("Alle Einzelbilder liegen im Vorrat", () => {
  for (const [wo, plaetze] of [["Gelände", daten.gelaende],
    ["Stadt", daten.stadt]] as const) {
    for (const p of plaetze) {
      if (p.erstesBild === null) continue;
      const letztes = p.erstesBild + (p.bilder ?? 1) - 1;
      assert.ok(letztes < daten.bilder,
        `${wo}, Kachel ${p.kachel}: Bild ${letztes} von ${daten.bilder}`);
    }
  }
});

test("Kein Platz mischt Bildwechsel mit Schieben", () => {
  // Darauf verlaesst sich das Zeichnen: entweder ein fertiges Bild oder ein
  // Versatz, nie beides.
  for (const p of [...daten.gelaende, ...daten.stadt]) {
    const schiebt = p.arten.some(
      (a) => a === "oben" || a === "unten" || a === "links" || a === "rechts");
    const wechselt = p.erstesBild !== null;
    assert.ok(!(schiebt && wechselt), `Kachel ${p.kachel} täte beides`);
  }
});
