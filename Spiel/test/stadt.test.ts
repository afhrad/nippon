/** Prüft Stadtdaten und Gesprächsmechanik gegen die Originaldaten. */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import assert from "node:assert/strict";
import test from "node:test";

import { Bytekarte } from "../src/karte";
import { ansprechen, angenommeneToene, inReichweite, BESTECHUNG, TONFAELLE } from "../src/gespraech";
import type { Person } from "../src/stadt";
import { neuerHeld } from "../src/held";
import { startBei } from "./startwerte";
import type { Charakter } from "../src/typen";

const hier = dirname(fileURLToPath(import.meta.url));
const daten = join(hier, "..", "public", "daten");

interface Beschreibung {
  kante: number;
  kacheln: { nr: number; name: string }[];
  staedte: {
    nr: number; name: string; region: string;
    startSpalte: number; startZeile: number;
    weltSpalte?: number; weltZeile?: number;
    wechselkachel: number | null;
    fuellkachel: number;
    personen: Person[];
  }[];
  wechselzeichen: number;
  tore: { x: number; y: number }[];
  artfarben: number[][];
}

const b = JSON.parse(readFileSync(join(daten, "staedte.json"), "utf8")) as Beschreibung;
const karten = new Uint8Array(readFileSync(join(daten, "stadtkarten.bin")));
const namen = b.kacheln.map((k) => k.name);

function karteVon(nr: number): Bytekarte {
  const k = b.kante;
  return new Bytekarte(karten.subarray(nr * k * k, (nr + 1) * k * k), k, k, namen, 63);
}

function held(): Charakter {
  return neuerHeld(startBei(0, 0));
}

test("Es gibt 40 Städte mit Karten", () => {
  assert.equal(b.staedte.length, 40);
  assert.equal(b.kante, 64);
  assert.equal(karten.length, 40 * 64 * 64);
});

test("Jede Stadt hat Namen, Region und eine Weltposition", () => {
  for (const s of b.staedte) {
    assert.ok(s.name.length > 2, `Stadt ${s.nr} ohne Namen`);
    assert.ok(s.region.length > 2, `${s.name} ohne Region`);
    // In halben Feldern: die Weltkarte ist 320 × 512 Kacheln breit.
    assert.ok(s.weltSpalte !== undefined && s.weltSpalte < 640,
      `${s.name} Spalte`);
    assert.ok(s.weltZeile !== undefined && s.weltZeile < 1024,
      `${s.name} Zeile`);
  }
});

test("Akuji liegt zwischen seinen beiden Tuermen", () => {
  const akuji = b.staedte[0]!;
  assert.equal(akuji.name, "AKUJI");
  assert.equal(akuji.region, "BAUMALLEE");
  // `CPOSRAM` in halben Feldern: 249 ist **ungerade**. Links davon liegt
  // Kachel 57 „Stadt l", rechts 58 „Stadt r" — der Eingang sitzt genau
  // dazwischen, wie der Autor es erinnert (siehe Datenformate.md).
  assert.deepEqual([akuji.weltSpalte, akuji.weltZeile], [249, 312]);
  assert.equal(akuji.weltSpalte! % 2, 1, "eine halbe Stelle");
});

test("Zweikachelige Orte stehen ungerade, einkachelige gerade", () => {
  // Das Muster ist lückenlos: Städte, Burgen und Schlösser sind zwei
  // Kacheln breit und sitzen auf einer ungeraden Halbspalte; Dörfer,
  // Schreine und der Einsiedler haben eine Kachel und sitzen gerade.
  const ungerade = b.staedte.filter((s) => s.weltSpalte! % 2 === 1).length;
  assert.equal(ungerade, 19, "neunzehn zweikachelige Orte");
  assert.equal(b.staedte.length - ungerade, 21);
});

test("Keine zwei Städte liegen auf demselben Feld", () => {
  const plaetze = new Set(b.staedte.map((s) => `${s.weltSpalte},${s.weltZeile}`));
  assert.equal(plaetze.size, b.staedte.length);
});

test("Der Startplatz in jeder Stadt ist begehbar", () => {
  for (const s of b.staedte) {
    const k = karteVon(s.nr);
    const sp = s.startSpalte >> 1;
    const ze = s.startZeile >> 1;
    assert.ok(sp < 64 && ze < 64, `${s.name}: Startfeld außerhalb`);
    assert.ok(k.begehbar(sp, ze), `${s.name}: Startfeld gesperrt`);
  }
});

test("Wände und Säulen sperren, Böden nicht", () => {
  const k = karteVon(0);
  let wand = 0, boden = 0;
  for (let z = 0; z < 64; z++) {
    for (let s = 0; s < 64; s++) {
      const n = k.kachelname(s, z);
      if ((n === "Wand" || n === "Säule") && !k.begehbar(s, z)) wand++;
      if (n === "Steinfliesen" && k.begehbar(s, z)) boden++;
    }
  }
  assert.ok(wand > 50, `nur ${wand} gesperrte Wandfelder`);
  assert.ok(boden > 500, `nur ${boden} freie Bodenfelder`);
});

test("Aus der Stadt hinaus ist frei — so verlässt man sie", () => {
  const k = karteVon(0);
  assert.ok(k.draussenAn(-1, 10));
  assert.ok(k.draussenAn(64, 10));
  assert.ok(k.begehbar(-1, 10), "außerhalb darf nicht sperren");
});

test("Die Texte tragen die Zeilenumbrüche und Sonderzeichen des Originals", () => {
  // XOR 79 nach PRSTRING; Steuerzeichen 1 ist der Umbruch, Zeichen 30 das ß.
  const alle = b.staedte.flatMap((s) => s.personen).map((p) => p.text);
  assert.ok(alle.some((x) => x.includes("\n")), "Umbrüche müssen erhalten sein");
  const ganz = alle.join(" ");
  for (const z of ["ß", "Ä", "Ö", "Ü"]) {
    assert.ok(ganz.includes(z), `${z} muss vorkommen`);
  }
  assert.ok(!ganz.includes("<"), "kein Zeichen darf unentschlüsselt bleiben");

  // Die gespeicherten Zeilen dürfen länger als 21 Zeichen sein: NPRINT bricht
  // bei Spalte 21 selbsttätig um (CPX #21). Die Umbrüche im Text kommen
  // zusätzlich dazu. Beides zusammen ergibt die Darstellung des Originals.
  const lang = alle.flatMap((x) => x.split("\n")).filter((z) => z.length > 21);
  assert.ok(lang.length > 0, "auf den Selbstumbruch wird gebaut");
});

test("565 Personen, alle mit Namen und gültiger Gestalt", () => {
  const alle = b.staedte.flatMap((s) => s.personen);
  assert.equal(alle.length, 565);
  for (const p of alle) {
    assert.ok(p.name.length > 0);
    assert.ok(p.gestalt >= 0 && p.gestalt < 16, `${p.name}: Gestalt ${p.gestalt}`);
    assert.ok(p.art >= 0 && p.art < 32);
    assert.ok(p.spalte < 128 && p.zeile < 128, `${p.name}: Position`);
  }
});

test("Niemand nimmt mehr als drei Tonfälle an", () => {
  // Entspricht den drei Tabellen FIXPAANZ1-3, siehe Gespraeche.md
  for (const p of b.staedte.flatMap((s) => s.personen)) {
    const anzahl = TONFAELLE.filter((_, i) => p.toene >> i & 1).length;
    assert.ok(anzahl <= 3, `${p.name} nimmt ${anzahl} Tonfälle an`);
  }
});

test("Der richtige Ton bringt den Text", () => {
  const p: Person = {
    name: "WUSHI-SAN", spalte: 8, zeile: 10, haendler: true, laden: 3,
    raetsel: 5, beweglich: false, toene: 0b0010100, gestalt: 12, art: 12, text: "WOLLT IHR TRAINIEREN ?",
    kachel: null, fragen: [], antworten: [], fragenzahl: [1, 1, 1],
    warenzahl: 0, warenversatz: 0, ohneBild: false,
  };
  const h = held();
  const a = ansprechen(p, h, 2);          // NORMAL
  assert.equal(a.art, "text");
  assert.equal(a.text, "WOLLT IHR TRAINIEREN ?");
  assert.equal(p.verschlossen, undefined);
});

test("Der falsche Ton verschließt die Person für immer", () => {
  const p: Person = {
    name: "KASUMAJI", spalte: 1, zeile: 1, haendler: false, laden: 0, raetsel: 0, beweglich: false,
    toene: 0b0001110, gestalt: 14, art: 30, text: "ES IST BALD ZEIT ZU ESSEN.",
    kachel: null, fragen: [], antworten: [], fragenzahl: [1, 1, 1],
    warenzahl: 0, warenversatz: 0, ohneBild: false,
  };
  const h = held();
  const erst = ansprechen(p, h, 6);       // BEDROHEND, nicht angenommen
  assert.equal(erst.art, "abgewiesen");
  assert.equal(p.verschlossen, true);

  const danach = ansprechen(p, h, 2);     // jetzt hilft auch NORMAL nicht mehr
  assert.equal(danach.art, "verschlossen");
});

test("Bestechen kostet zehn Gold, auch bei Erfolg", () => {
  const p: Person = {
    name: "HAENDLER", spalte: 0, zeile: 0, haendler: true, laden: 2, raetsel: 0, beweglich: false,
    toene: 0b0010100, gestalt: 15, art: 15, text: "FRISCHER REIS !",
    kachel: null, fragen: [], antworten: [], fragenzahl: [1, 1, 1],
    warenzahl: 0, warenversatz: 0, ohneBild: false,
  };
  const h = held();
  const vorher = h.gold;
  const a = ansprechen(p, h, 4);          // GOLD BIETEND
  assert.equal(a.art, "text");
  assert.equal(h.gold, vorher - BESTECHUNG);
});

test("Ohne Gold kommt kein Gespräch zustande", () => {
  const p: Person = {
    name: "HAENDLER", spalte: 0, zeile: 0, haendler: true, laden: 2, raetsel: 0, beweglich: false,
    toene: 0b0010000, gestalt: 15, art: 15, text: "...",
    kachel: null, fragen: [], antworten: [], fragenzahl: [1, 1, 1],
    warenzahl: 0, warenversatz: 0, ohneBild: false,
  };
  const h = held();
  h.gold = 5;
  const a = ansprechen(p, h, 4);
  assert.equal(a.art, "kein-gold");
  assert.equal(h.gold, 5, "Gold darf nicht abgezogen werden");
  assert.equal(p.verschlossen, undefined, "Person darf nicht verschlossen werden");
});

test("Gesprochen wird nur mit Nachbarn", () => {
  const p: Person = {
    name: "X", spalte: 10, zeile: 10, haendler: false, laden: 0, raetsel: 0, beweglich: false,
    toene: 0b0000100, gestalt: 0, art: 0, text: "",
    kachel: null, fragen: [], antworten: [], fragenzahl: [1, 1, 1],
    warenzahl: 0, warenversatz: 0, ohneBild: false,
  };
  assert.ok(inReichweite(p, 10, 11));
  assert.ok(inReichweite(p, 9, 9));
  assert.ok(!inReichweite(p, 10, 12));
});

test("Angenommene Tonfälle lassen sich benennen", () => {
  const p: Person = {
    name: "X", spalte: 0, zeile: 0, haendler: false, laden: 0, raetsel: 0, beweglich: false,
    toene: 0b0011100, gestalt: 0, art: 0, text: "",
    kachel: null, fragen: [], antworten: [], fragenzahl: [1, 1, 1],
    warenzahl: 0, warenversatz: 0, ohneBild: false,
  };
  assert.deepEqual(angenommeneToene(p), ["NORMAL", "FREUNDLICH", "GOLD BIETEND"]);
});

test("Die 13 Teleporter stehen wie in citypos", () => {
  assert.equal(b.tore.length, 13);
  assert.deepEqual(b.tore[0], { x: 135, y: 392 });
});

// --- Wechselzeichen und Füllzeichen ---------------------------------------
//
// Jede Stadt darf eine Kachel des Geländezeichensatzes über die Kachel 61
// ihres eigenen Satzes legen (`CLANDCHR`, CDATRAM+$24), und sie nennt eine
// Kachel für alles jenseits ihrer 64 × 64 Felder (`CFILLCHR`, CDATRAM+$23).

test("Das Wechselzeichen ist die Kachel 61", () => {
  // ZSDATCOPY schreibt 32 Byte nach TEXTRAM+2464. Der Zeichensatz beginnt
  // bei TEXTRAM+512, also (2464 - 512) / 8 = Zeichen 244 = Kachel 61.
  assert.equal((2464 - 512) / 8 / 4, 61);
  assert.equal(b.wechselzeichen, 61);
});

test("Dreiundzwanzig Staedte tragen die Landschaft ihrer Gegend", () => {
  const mit = b.staedte.filter((s) => s.wechselkachel !== null);
  assert.equal(mit.length, 23, "so viele haben ein Wechselzeichen");
  for (const s of mit) {
    assert.ok(s.wechselkachel! >= 0 && s.wechselkachel! < 64,
      `${s.name}: Kachelnummer ${s.wechselkachel}`);
  }
  // Und jede von ihnen benutzt die Kachel 61 auch wirklich in ihrer Karte.
  const kante = b.kante;
  for (const s of mit) {
    const ab = s.nr * kante * kante;
    let wieoft = 0;
    for (let i = ab; i < ab + kante * kante; i++) {
      if ((karten[i]! & 63) === 61) wieoft++;
    }
    assert.ok(wieoft > 0, `${s.name} hat keine Kachel 61 in der Karte`);
  }
});

test("Das Sperrbit der Kachel 61 ist das der Gelaendekachel", () => {
  // Der Grund, warum das Wechselzeichen keine eigene Kollisionsbehandlung
  // braucht: Die Karteneditoren haben die Bits beim Zeichnen mitgesetzt.
  // Berge sperren, Huegel, Sumpf, Palme und Winterland nicht.
  const welt = new Uint8Array(readFileSync(join(daten, "weltkarte.bin")));
  const kante = b.kante;

  /** Welche Bits eine Kachel in einem Feld ueberwiegend traegt. */
  const haeufigste = (felder: Uint8Array, kachel: number, maske: number) => {
    const zaehler = new Map<number, number>();
    for (const f of felder) {
      if ((f & 63) !== kachel) continue;
      zaehler.set(f & maske, (zaehler.get(f & maske) ?? 0) + 1);
    }
    let beste = 0, meiste = 0;
    for (const [bits, n] of zaehler) if (n > meiste) { meiste = n; beste = bits; }
    return meiste === 0 ? null : beste;
  };

  // YUGURE ist die eine Ausnahme: Dort verdecken die Winterberge nicht,
  // und zwar uneinheitlich (21 Felder ohne, 14 mit). Das sieht nach
  // Nachlaessigkeit beim Kartenzeichnen aus, nicht nach Absicht - das
  // SPERRBIT stimmt auch dort. Siehe Datenformate.md.
  for (const s of b.staedte) {
    if (s.wechselkachel === null) continue;
    const ab = s.nr * kante * kante;
    const feld = karten.subarray(ab, ab + kante * kante);
    for (const [maske, was] of [[64, "Sperrbit"], [128, "Verdeckungsbit"]] as const) {
      const inStadt = haeufigste(feld, 61, maske);
      const imLand = haeufigste(welt, s.wechselkachel, maske);
      if (inStadt === null || imLand === null) continue;
      if (maske === 128 && s.name === "YUGURE") {
        assert.notEqual(inStadt, imLand, "YUGURE war die bekannte Ausnahme");
        continue;
      }
      assert.equal(inStadt, imLand,
        `${s.name}: ${was} der Kachel 61 ist ${inStadt}, im Gelaende ${imLand}`);
    }
  }
});

test("Jede Stadt nennt ein Fuellzeichen", () => {
  // CFILLCHR. Die Stadtkarte rollt nicht um; am Rand fuellt diese Kachel.
  for (const s of b.staedte) {
    assert.ok(s.fuellkachel >= 0 && s.fuellkachel < 64,
      `${s.name}: ${s.fuellkachel}`);
  }
  // Wo das Fuellzeichen die 61 ist, sieht man draussen die Landschaft der
  // Stadt - und genau diese Staedte haben auch ein Wechselzeichen.
  for (const s of b.staedte) {
    if (s.fuellkachel !== 61) continue;
    assert.notEqual(s.wechselkachel, null,
      `${s.name} fuellt mit 61, hat aber kein Wechselzeichen`);
  }
  const mit61 = b.staedte.filter((s) => s.fuellkachel === 61);
  assert.equal(mit61.length, 8, "acht Staedte fuellen mit ihrer Landschaft");
});

// --- Die Farben der Stadtleute ------------------------------------------

test("Die Artfarben stammen von der Stadtdiskette, nicht aus dem Binary", () => {
  // `ECOL` liegt bei `EDATRAM+$A0`. Im Spiel-Binary steht dort nur ein
  // veralteter Abzug; `WSPRLOAD` überschreibt ihn zur Laufzeit mit Spur 34,
  // Sektor 13 der Diskette, die `CITYLOAD` gerade einlegen ließ.
  const C64 = [
    [0, 0, 0], [255, 255, 255], [136, 57, 50], [103, 182, 189],
    [139, 63, 150], [85, 160, 73], [64, 49, 141], [191, 206, 114],
    [139, 84, 41], [87, 66, 0], [184, 105, 98], [80, 80, 80],
    [120, 120, 120], [148, 224, 137], [120, 105, 196], [159, 159, 159],
  ];
  // So steht es auf NIPPON2A und 2B, Spur 34/13, Feld 5.
  const stadtdiskette = [12, 11, 9, 5, 8, 14, 11, 2, 0, 9, 1, 4, 11, 6, 9, 3,
                         15, 6, 8, 2, 8, 5, 11, 0, 0, 9, 11, 3, 1, 11, 9, 7];
  assert.equal(b.artfarben.length, 32);
  for (let i = 0; i < 32; i++) {
    assert.deepEqual(b.artfarben[i], C64[stadtdiskette[i]!],
      `Art ${i} traegt C64-Farbe ${stadtdiskette[i]}`);
  }
  // Der alte Abzug sagte für Art 2 die Farbe 14 statt 9 — die Probe darauf,
  // daß wir nicht wieder ins Binary greifen.
  assert.notDeepEqual(b.artfarben[2], C64[14]);
});
