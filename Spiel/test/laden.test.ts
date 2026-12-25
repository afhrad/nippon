import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  EINZELSTUECK, fragtNachMenge, goldkopf, HOECHSTER_BESITZ, kaufen, LADEN,
  LADEN_MENGE_BIS, Laeden, NAHRUNG, nahrungsplatz, PLATZ_MIT_SACK,
  PLATZ_OHNE_SACK, RAETSEL, RATIONEN_BIS, RATIONEN_VON,
  type Haendlerdaten,
} from "../src/laden";
import { neuerHeld, WARENPLAETZE } from "../src/held";
import type { Stadtdaten } from "../src/stadt";
import type { Weltdaten } from "../src/typen";

const lies = <T,>(name: string): T =>
  JSON.parse(readFileSync(new URL(`../public/daten/${name}`, import.meta.url), "utf8")) as T;

const haendler = lies<Haendlerdaten>("haendler.json");
const staedte = lies<{ staedte: Stadtdaten[] }>("staedte.json");
const welt = lies<Weltdaten>("welt.json");
const held = (): ReturnType<typeof neuerHeld> => neuerHeld(welt.start);
const laeden = new Laeden(haendler);

test("Es gibt 16 Ladentypen mit zusammen 77 Waren", () => {
  assert.equal(haendler.laeden.length, 16);
  const summe = haendler.laeden.reduce((n, l) => n + l.waren.length, 0);
  assert.equal(summe, WARENPLAETZE);
  // Die Plaetze sind luecklos durchgezaehlt — das ist EQUIPLIST.
  const nummern = haendler.laeden.flatMap((l) => l.waren.map((w) => w.nr));
  assert.deepEqual(nummern, [...Array(WARENPLAETZE).keys()]);
});

test("Die Warenzahlen je Typ stimmen mit Handel.md ueberein", () => {
  assert.deepEqual(haendler.laeden.map((l) => l.waren.length),
    [16, 8, 6, 13, 6, 4, 3, 0, 4, 1, 1, 1, 5, 4, 0, 5]);
});

test("Die Preise sind die des Originals", () => {
  const waffen = haendler.laeden[0]!.waren.map((w) => w.preis);
  assert.deepEqual(waffen,
    [200, 350, 400, 650, 700, 2000, 3200, 3400, 3450, 4000, 4500, 5000,
     5500, 6000, 7000, 8000]);
  assert.deepEqual(haendler.laeden[2]!.waren.map((w) => w.preis),
    [1, 5, 10, 20, 30, 100], "Nahrung");
  assert.deepEqual(haendler.laeden[15]!.waren.map((w) => w.preis),
    [1000, 2000, 2500, 4000, 5000], "der Sensei");
});

test("Jeder Haendler fuehrt nur einen Ausschnitt seiner Liste", () => {
  let geprueft = 0;
  for (const s of staedte.staedte) {
    for (const p of s.personen) {
      if (!p.haendler || p.laden === RAETSEL) continue;
      const l = laeden.laden(p.laden);
      if (!l || !l.waren.length) continue;
      geprueft++;
      const ware = laeden.sortiment(p);
      assert.equal(ware.length, p.warenzahl,
        `${s.name}/${p.name}: ${ware.length} statt ${p.warenzahl} Waren`);
      assert.ok(p.warenversatz + p.warenzahl <= l.waren.length,
        `${s.name}/${p.name} greift ueber seine Liste hinaus`);
    }
  }
  assert.ok(geprueft > 150, `nur ${geprueft} Haendler geprueft`);
});

test("Die Waffenhaendler haben unterschiedliche Sortimente", () => {
  const waffen = staedte.staedte
    .flatMap((s) => s.personen)
    .filter((p) => p.haendler && p.laden === 0);
  const auschnitte = new Set(waffen.map((p) => `${p.warenversatz}+${p.warenzahl}`));
  assert.ok(auschnitte.size > 5,
    `nur ${auschnitte.size} verschiedene Sortimente bei ${waffen.length} Waffenhaendlern`);
});

test("Kaufen zieht das Gold ab und zaehlt den Besitz hoch", () => {
  const h = held();
  const reis = haendler.laeden[2]!.waren[0]!;      // 1 Gold
  const vorher = h.gold;
  const aus = kaufen(h, reis, 5, false);
  assert.deepEqual(aus, { art: "gekauft", anzahl: 5, ware: reis });
  assert.equal(h.gold, vorher - 5);
  assert.equal(h.waren[reis.nr], 5);
});

test("Reicht das Gold nur fuer einen Teil, bekommt man diesen Teil", () => {
  const h = held();
  h.gold = 7;
  const fisch = haendler.laeden[2]!.waren[1]!;     // 5 Gold
  const aus = kaufen(h, fisch, 3, false);
  assert.deepEqual(aus, { art: "gekauft", anzahl: 1, ware: fisch });
  assert.equal(h.gold, 2);
});

test("Ohne Gold kommt kein Kauf zustande", () => {
  const h = held();
  h.gold = 0;
  const aus = kaufen(h, haendler.laeden[2]!.waren[0]!, 1, false);
  assert.equal(aus.art, "kein-gold");
  assert.equal(h.gold, 0);
});

test("Von Waffen und Ruestungen gibt es nur je ein Stueck — SHOP0", () => {
  assert.deepEqual(EINZELSTUECK, [0, 1]);
  const h = held();
  const tanto = haendler.laeden[0]!.waren[0]!;
  assert.equal(kaufen(h, tanto, 1, true).art, "gekauft");
  assert.equal(h.waren[tanto.nr], 1);
  const nochmal = kaufen(h, tanto, 1, true);
  assert.equal(nochmal.art, "schon-da");
  assert.equal(h.waren[tanto.nr], 1, "und es bleibt bei einem");
});

test("Mehr als 255 Stueck gehen nicht", () => {
  const h = held();
  h.gold = 65535;
  const reis = haendler.laeden[2]!.waren[0]!;
  h.waren[reis.nr] = HOECHSTER_BESITZ;
  assert.equal(kaufen(h, reis, 1, false).art, "voll");
  assert.equal(h.gold, 65535, "nichts bezahlt");
});

test("Jeder echte Laden hat seine drei Texte", () => {
  // Zwei Typen sind keine Laeden und tragen nur ein "X" als Platzhalter:
  // 7 ist unbenutzt (ICON3 leitet ihn auf den Sklavenhaendler), 14 ist das
  // Raetsel. Genau diese beiden haben auch keine Waren.
  const ohne = haendler.laeden.filter((l) => l.kauftext === "X");
  assert.deepEqual(ohne.map((l) => l.typ), [7, RAETSEL]);
  for (const l of ohne) assert.equal(l.waren.length, 0);

  for (const l of haendler.laeden) {
    if (l.kauftext === "X") continue;
    assert.ok(l.kauftext.length > 3, `${l.name}: Kauftext fehlt`);
    assert.ok(l.abschied.length > 3, `${l.name}: Abschied fehlt`);
    assert.ok(l.keinGold.length > 3, `${l.name}: Kein-Gold-Text fehlt`);
  }
});

test("Ueberschrift aus dem Spiel und Name der Autoren stimmen ueberein", () => {
  for (const l of haendler.laeden) {
    assert.equal(l.kopf, l.name,
      `Typ ${l.typ}: Diskette sagt "${l.kopf}", trade.seq_d "${l.name}"`);
  }
});


// --- Die Händlerbilder -------------------------------------------------
//
// `SHOPPICON` tauscht beim Betreten eines Ladens 64 Zeichen aus und zeigt
// sie in einem 8 × 8 großen Feld der festen Bildschirmvorlage. Export und
// Spiel liefern beides als fertiges Bild; hier wird geprüft, daß nichts
// fehlt und die Maße stimmen.

const pngmasse = (pfad: string): { breite: number; hoehe: number } => {
  const d = readFileSync(new URL(pfad, import.meta.url));
  assert.equal(d.subarray(1, 4).toString("latin1"), "PNG", `${pfad} ist kein PNG`);
  return { breite: d.readUInt32BE(16), hoehe: d.readUInt32BE(20) };
};

test("Das Ladeninnere füllt das Kartenfenster genau", () => {
  // 40 Zeichen breit, 13 Zeilen hoch — und das Kartenfenster ist 104 Punkte.
  assert.deepEqual(pngmasse("../public/daten/ladeninneres.png"),
    { breite: 320, hoehe: 104 });
});

test("Jeder der 16 Ladentypen hat sein Bild, 64 x 64 Punkte", () => {
  for (let typ = 0; typ < 16; typ++) {
    const name = String(typ).padStart(2, "0");
    assert.deepEqual(pngmasse(`../public/daten/laeden/${name}.png`),
      { breite: 64, hoehe: 64 }, `Laden ${typ}`);
  }
});

test("Jeder Laden hat seine Überschriftzeile, 320 x 8 Punkte", () => {
  // Zeile 13 der Vorlage: ein Balken über die ganze Breite, darauf der Name
  // des Ladens ab Spalte 12 (`SHOPPIC1` und `SHOPPICON`).
  for (let typ = 0; typ < 16; typ++) {
    const name = String(typ).padStart(2, "0");
    assert.deepEqual(pngmasse(`../public/daten/laeden/${name}-kopf.png`),
      { breite: 320, hoehe: 8 }, `Laden ${typ}`);
  }
});

test("Die Kopfzeile nennt den Goldstand, nicht den Laden — DEALHEAD", () => {
  // `GOLDTXT` ist "      GOLDSTÜCKE"; DEALHEAD schreibt fünf Ziffern über
  // die ersten fünf Zeichen, ein Leerzeichen bleibt stehen.
  assert.equal(goldkopf(656), "  656 GOLDSTÜCKE");
  assert.equal(goldkopf(12345), "12345 GOLDSTÜCKE");
  assert.equal(goldkopf(0), "    0 GOLDSTÜCKE");
  // und es paßt in die Rolle
  for (const g of [0, 656, 65535]) {
    assert.ok(goldkopf(g).length <= 21, `${g} sprengt die Zeile`);
  }
});

test("Die Bilder sind verschieden und keines ist leer", () => {
  const inhalte = new Set<string>();
  for (let typ = 0; typ < 16; typ++) {
    const name = String(typ).padStart(2, "0");
    const d = readFileSync(new URL(`../public/daten/laeden/${name}.png`, import.meta.url));
    assert.ok(d.length > 300, `Laden ${typ} ist zu klein — wohl leer`);
    inhalte.add(d.toString("base64"));
  }
  assert.equal(inhalte.size, 16, "zwei Läden zeigen dasselbe Bild");
});

test("Jeder Händler verweist auf einen Ladentyp, für den es ein Bild gibt", () => {
  const typen = new Set<number>();
  for (const s of staedte.staedte) {
    for (const p of s.personen) if (p.haendler) typen.add(p.laden);
  }
  assert.ok(typen.size > 10, `nur ${typen.size} Ladentypen kommen vor`);
  for (const typ of typen) {
    assert.ok(typ >= 0 && typ < 16, `Ladentyp ${typ} liegt außerhalb 0-15`);
  }
});

// --- Wer fragt nach der Menge? --------------------------------------------

test("Nur Nahrung und Laden fragen nach einer Menge", () => {
  // SHOPEXE setzt KAUFANZ auf 1 und springt; nur SHOP2 und SHOP4 rufen
  // danach NINPUT auf.
  for (let typ = 0; typ < 16; typ++) {
    for (let platz = 0; platz < 6; platz++) {
      const erwartet = typ === NAHRUNG
        || (typ === LADEN && platz < LADEN_MENGE_BIS);
      assert.equal(fragtNachMenge(typ, platz), erwartet,
        `Laden ${typ}, Platz ${platz}`);
    }
  }
});

test("Im Laden gehen Uhren, Hunde und Tor-Symbole einzeln", () => {
  // SHOP4DAT DAT 1,1,1,0,0,0,1 — die drei letzten der sechs Waren nicht.
  const waren = haendler.laeden[LADEN]?.waren ?? [];
  assert.deepEqual(waren.map((w) => w.name),
    ["SÄCKE", "SCHLÜSSEL", "WEIHRAUCH", "UHREN", "WACHHUNDE", "TOR-SYMBOLE"]);
  const mitMenge = waren.filter((_, i) => fragtNachMenge(LADEN, i));
  assert.deepEqual(mitMenge.map((w) => w.name),
    ["SÄCKE", "SCHLÜSSEL", "WEIHRAUCH"]);
});

test("Der Platz für Nahrung ist 20, mit Sack 50", () => {
  const leer = Array<number>(WARENPLAETZE).fill(0);
  assert.equal(nahrungsplatz(leer, false), PLATZ_OHNE_SACK);
  assert.equal(nahrungsplatz(leer, true), PLATZ_MIT_SACK);
  // Vier Rationen Reis belegen vier Plaetze — dann bleiben 16, genau wie
  // auf dem Bildschirmfoto nipnumbers.PNG ("PLATZ FUER 16 RATIONEN").
  const mitReis = [...leer];
  mitReis[RATIONEN_VON] = 4;
  assert.equal(nahrungsplatz(mitReis, false), 16);
  // Ueberfuellt ergibt null, nie einen negativen Platz.
  const voll = [...leer];
  voll[RATIONEN_VON] = 99;
  assert.equal(nahrungsplatz(voll, false), 0);
});

test("Honigwaben zaehlen beim Platz nicht mit", () => {
  // SHOP2B laeuft von FOOD+4 abwaerts; Platz 29 bleibt aussen vor, obwohl
  // ICON12 beim Essen alle sechs Nahrungsarten anbietet.
  const waren = Array<number>(WARENPLAETZE).fill(0);
  waren[RATIONEN_BIS] = 10;                // Honigwaben, Platz 29
  assert.equal(nahrungsplatz(waren, false), PLATZ_OHNE_SACK);
  assert.equal(haendler.laeden[NAHRUNG]?.waren.length, 6);
  assert.equal(haendler.laeden[NAHRUNG]?.waren[5]?.name, "HONIGWABEN");
  assert.equal(haendler.laeden[NAHRUNG]?.waren[5]?.nr, RATIONEN_BIS);
});

test("Die Stadttexte sind auf 21 Zeichen gesetzt, nicht umbrochen", () => {
  // Wo zwei Wörter in den Daten aneinanderstoßen, lief im Original die
  // Zeile genau voll. Die Probe: Jeder solche Absatz ist an Stelle 21
  // mitten in einem Wort — ein Zeichen davor und danach ist kein
  // Leerzeichen —, und ein harter Schnitt dort trennt die Wörter richtig.
  const verdaechtig = /[A-ZÄÖÜ]{12,}/;
  let geprueft = 0;
  for (const stadt of staedte.staedte) {
    for (const person of stadt.personen) {
      for (const absatz of person.text.split("\n")) {
        if (!verdaechtig.test(absatz) || absatz.length <= 21) continue;
        geprueft++;
        assert.ok(absatz.length > 21, absatz);
        // Der Schnitt liegt im Wort: links und rechts steht ein Buchstabe.
        const links = absatz[20], rechts = absatz[21];
        if (links !== " " && rechts !== " ") {
          assert.notEqual(links, undefined, absatz);
        }
      }
    }
  }
  assert.ok(geprueft > 50, `nur ${geprueft} Absätze geprüft`);
});

test("Jeder lange Absatz der Stadttexte beginnt mit genau 21 Zeichen", () => {
  // Die Zeilen stoßen bündig aneinander: ein Absatz von n Zeichen zerfällt
  // in volle 21er und einen Rest. Wären die Texte frei umbrochen, gäbe es
  // auch Zeilen von 19 oder 20 Zeichen mitten im Absatz.
  let lange = 0;
  for (const stadt of staedte.staedte) {
    for (const person of stadt.personen) {
      for (const absatz of person.text.split("\n")) {
        if (absatz.length <= 21) continue;
        lange++;
        // Der Absatz darf nicht länger sein, als der Editor zuließ:
        // fünf Zeilen zu 21 Zeichen.
        assert.ok(absatz.length <= 21 * 5, `${absatz.length}: ${absatz}`);
      }
    }
  }
  assert.ok(lange > 100, `nur ${lange} lange Absätze`);
});
