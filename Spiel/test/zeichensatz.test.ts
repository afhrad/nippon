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

test("Jeder Zeichensatz hat einen eigenen Bilderstreifen", () => {
  // ZSANI aendert nur den Zeichensatz, nie die Farbtabelle ZS1FARBDT: eine
  // Wasserkachel bleibt blau, gleichgueltig welches Einzelbild darin steht.
  // Die Einzelbilder muessen daher in den Farben ihrer ZIELKACHEL vorliegen.
  // Weil Gelaende und Stadt sich die Bilder 0-5 teilen, sie aber verschieden
  // faerben, braucht jede Seite ihren eigenen Streifen.
  const daten1 = join(hier, "..", "public", "daten");
  const welt = readFileSync(join(daten1, "animationsbilder-welt.png"));
  const stadt = readFileSync(join(daten1, "animationsbilder-stadt.png"));
  assert.notDeepEqual(welt, stadt, "die beiden Streifen sind nicht derselbe");

  // Beide Seiten animieren ein Feuer, mit **denselben** Einzelbildern —
  // aber unter verschiedenen Kachelnummern und aus verschiedenen
  // Zeichensaetzen. Darum braucht jeder seinen eigenen Streifen.
  const farbenVon = (datei: string) => (JSON.parse(
    readFileSync(join(daten1, datei), "utf8"),
  ) as { zeichenfarben: number[] }).zeichenfarben;
  const landfarben = farbenVon("welt.json");
  const stadtfarben = farbenVon("staedte.json");

  const feuerLand = daten.gelaende.find((p) => p.kachel === 18);
  const feuerStadt = daten.stadt.find((p) => p.kachel === 33);
  assert.ok(feuerLand && feuerStadt, "beide Seiten animieren ein Feuer");
  assert.equal(feuerLand.erstesBild, feuerStadt.erstesBild,
    "und zwar mit denselben Einzelbildern");
  assert.notEqual(feuerLand.kachel, feuerStadt.kachel,
    "aber an verschiedenen Plaetzen im Zeichensatz");
  // Seit E-023 tragen beide dasselbe Rot: Das Stadtfeuer war schon immer
  // rot, nur der Herd im Gelaende stand auf Orange.
  assert.equal(landfarben[18 * 4], stadtfarben[33 * 4],
    "und seit E-023 dieselbe Farbe");
  assert.equal(landfarben[18 * 4], 2);
});

test("Die Einzelbilder tragen die Farbe ihrer Zielkachel", () => {
  // Gegenprobe zum Fehler aus Sitzung 20: zuerst nahm export.py die Farben
  // der Vorratsstelle statt der Zielkachel, wodurch die Farbe bei jedem
  // Bildwechsel umsprang. Hier wird geprueft, dass die Zuordnung eindeutig
  // ist - nur dann gibt es ueberhaupt eine Farbe je Bild.
  for (const plaetze of [daten.gelaende, daten.stadt]) {
    const ziel = new Map<number, number>();
    for (const p of plaetze) {
      if (p.erstesBild === null) continue;
      for (let b = p.erstesBild; b < p.erstesBild + (p.bilder ?? 1); b++) {
        const schon = ziel.get(b);
        assert.ok(schon === undefined || schon === p.kachel,
          `Bild ${b} gehoerte zu Kachel ${schon} und ${p.kachel} zugleich`);
        ziel.set(b, p.kachel);
      }
    }
  }
});

test("Die Schriftrolle hat vier Drehphasen zu sechzehn Zeichen", () => {
  // NPRINT23 kopiert bei jedem Zeilenvorschub 128 Byte nach ZSRAM2+512.
  // Das sind 16 Zeichen zu 8 Byte, beginnend bei Zeichen 64.
  const rolle = (daten as unknown as {
    schriftrolle?: { phasen: number; zeichen: number; erstesZeichen: number };
  }).schriftrolle;
  assert.ok(rolle, "animation.json nennt die Schriftrolle");
  assert.equal(rolle.phasen, 4, "NPCTR zählt zyklisch 0–3");
  assert.equal(rolle.zeichen, 16, "128 Byte zu 8 Byte je Zeichen");
  assert.equal(rolle.zeichen * 8, 128);
  // ZSRAM2+512: 512 / 8 = Zeichen 64.
  assert.equal(rolle.erstesZeichen, 512 / 8);

  const png = readFileSync(join(hier, "..", "public", "daten", "schriftrolle.png"));
  assert.equal(png.readUInt32BE(16), rolle.zeichen * 8, "16 Zeichen breit");
  assert.equal(png.readUInt32BE(20), rolle.phasen * 8, "4 Phasen hoch");
});

// --- Tag und Nacht -------------------------------------------------------
//
// `LIGHT1` (PROCS.asm) vertauscht die beiden Nibbles jedes der 256
// Farbbytes; `LIGHTCHK` ruft es um 22 Uhr und um 4 Uhr auf, derselbe Aufruf
// schaltet also hin und zurück. Auf der Diskette steht die Tagfarbe unten,
// die der Nacht oben.

/** Sektoren je Spur einer D64 — für den Sprung zu Spur 35, Sektor 6. */
const SEKTOREN_JE_SPUR = [
  ...Array<number>(17).fill(21), ...Array<number>(7).fill(19),
  ...Array<number>(6).fill(18), ...Array<number>(5).fill(17),
];

/** Die 256 Farbbytes einer Datendiskette, wie `ZSLOAD` sie holt. */
function farbbytes(diskette: string): Buffer {
  const d = readFileSync(join(hier, "..", "..", "Referenzen", "C64", diskette));
  const vorher = SEKTOREN_JE_SPUR.slice(0, 34).reduce((a, b) => a + b, 0);
  const ab = (vorher + 6) * 256;
  return d.subarray(ab, ab + 256);
}

/** Die Zahlen, die export.py in die JSON-Dateien geschrieben hat. */
function farbtabellen(datei: string): { tag: number[]; nacht: number[] } {
  const j = JSON.parse(
    readFileSync(join(hier, "..", "public", "daten", datei), "utf8"),
  ) as { zeichenfarben: number[]; nachtfarben: number[] };
  return { tag: j.zeichenfarben, nacht: j.nachtfarben };
}

/**
 * Kachel 18 ist der Feuerherd mitten im Vulkan; auf der Diskette trägt er
 * Farbe 8 (orange), die acht Lavakacheln ringsum Farbe 2 (rot). Wir
 * zeichnen ihn im Lavarot — die einzige Farbabweichung vom Original, siehe
 * E-023 und `feuerrot()` in Werkzeuge/export.py.
 */
const FEUERHERD = 18;
const LAVA = 19;

test("Der Feuerherd trägt das Rot der Lava, und nur er", () => {
  const roh = farbbytes("NIPPON1B.D64");
  const { tag, nacht } = farbtabellen("welt.json");
  assert.equal(roh[FEUERHERD * 4]! & 15, 8, "auf der Diskette orange");
  assert.equal(roh[LAVA * 4]! & 15, 2, "die Lava ist rot");
  for (let v = 0; v < 4; v++) {
    assert.equal(tag[FEUERHERD * 4 + v], 2, `Viertel ${v} am Tag`);
    assert.equal(nacht[FEUERHERD * 4 + v], 2, `Viertel ${v} bei Nacht`);
  }
  // In der Stadt ist 18 ein Teppich und bleibt unberührt.
  const stadt = farbtabellen("staedte.json");
  const stadtroh = farbbytes("NIPPON2A.D64");
  assert.equal(stadt.tag[FEUERHERD * 4], stadtroh[FEUERHERD * 4]! & 15);
});

for (const [name, datei, diskette] of [
  ["Gelände", "welt.json", "NIPPON1B.D64"],
  ["Stadt", "staedte.json", "NIPPON2A.D64"],
] as const) {
  test(`${name}: jede Kachelfarbe trägt Tag und Nacht in je einem Nibble`, () => {
    const roh = farbbytes(diskette);
    const { tag, nacht } = farbtabellen(datei);
    assert.equal(tag.length, 256, "256 Zeichen");
    assert.equal(nacht.length, 256, "und 256 Nachtfarben");
    for (let i = 0; i < 256; i++) {
      // Der Feuerherd ist die einzige Farbe, die wir ändern (E-023); im
      // Stadtzeichensatz ist dieselbe Nummer ein Teppich und bleibt.
      if (name === "Gelände" && i >= FEUERHERD * 4 && i < (FEUERHERD + 1) * 4) {
        continue;
      }
      const b = roh[i]!;
      assert.equal(tag[i], b & 15, `Tagfarbe von Zeichen ${i}`);
      assert.equal(nacht[i], b >> 4, `Nachtfarbe von Zeichen ${i}`);
    }
  });

  test(`${name}: nachts wird das meiste dunkelblau`, () => {
    // Farbe 6 ist das Dunkelblau der C64-Palette. Es ist nachts die bei
    // weitem häufigste Zeichenfarbe — daran hängt der ganze Eindruck.
    const { tag, nacht } = farbtabellen(datei);
    const wie = (f: number[], c: number) => f.filter((x) => x === c).length;
    assert.ok(wie(nacht, 6) > 150, `nur ${wie(nacht, 6)} Zeichen dunkelblau`);
    assert.ok(wie(nacht, 6) > wie(tag, 6) * 10, "tagsüber kaum dunkelblau");
    assert.notDeepEqual(nacht, tag, "Tag und Nacht sind nicht dieselbe Tabelle");
  });
}

test("Die Kachelstreifen bringen Tag und Nacht mit", () => {
  // Zwei Zeilen übereinander: oben der Tag, unten die Nacht. Darum weiß
  // `AnimierterZeichensatz`, woher er jede seiner beiden Lagen schöpft,
  // ohne daß ihm die Höhe gesagt werden müßte.
  const daten1 = join(hier, "..", "public", "daten");
  for (const datei of ["kacheln.png", "stadtkacheln.png",
    "animationsbilder-welt.png", "animationsbilder-stadt.png"]) {
    const d = readFileSync(join(daten1, datei));
    // IHDR steht gleich hinter der 8-Byte-Signatur: Breite, dann Höhe.
    const hoehe = d.readUInt32BE(20);
    assert.equal(hoehe, 2 * KACHELKANTE, `${datei} hat zwei Kachelzeilen`);
  }
});
