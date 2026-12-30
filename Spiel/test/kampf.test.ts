/** Prüft das Kampfsystem gegen die Werte des Originals. */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import assert from "node:assert/strict";
import { halbfeld } from "../src/halbfeld";
import test from "node:test";

import {
  abwehrwert, angriffswert, gegnerSchlaegt, ghZufall, kampfBeenden,
  maxTrefferpunkte, schadenAmSpieler, spielerSchlaegt, erscheint,
  type Gegner, type Kampfdaten, type Zufall,
} from "../src/kampf";
import { istNacht } from "../src/gegnerwelt";
import { KAMBAN, MUKERU, zaubern } from "../src/zauber";
import { neuerHeld } from "../src/held";
import { startBei } from "./startwerte";
import type { Charakter } from "../src/typen";

const hier = dirname(fileURLToPath(import.meta.url));
const daten = JSON.parse(
  readFileSync(join(hier, "..", "public", "daten", "kampf.json"), "utf8"),
) as Kampfdaten;

function held(abweichend: Partial<Charakter> = {}): Charakter {
  return { ...neuerHeld(startBei(0, 0)), ...abweichend };
}

/** Zufallsquelle mit vorgegebener Folge, damit Tests nicht würfeln. */
function folge(...werte: number[]): Zufall {
  let i = 0;
  return () => werte[i++ % werte.length]!;
}

function gegner(art: number): Gegner {
  const a = daten.gegner[art]!;
  return {
    art, spalte: 1, zeile: 0, trefferpunkte: a.trefferpunkte,
    feindlich: true, richtung: 1, bild: 0, wartet: 1, schritte: 0,
  };
}

// --- Tabellen ---------------------------------------------------------

test("Die Waffentabelle entspricht dem Original", () => {
  assert.equal(daten.waffen.length, 20);
  const katana = daten.waffen[5]!;
  assert.deepEqual(
    [katana.name, katana.schaden, katana.treffer, katana.fernwaffe],
    ["Katana", 6, 25, false],
  );
  const haende = daten.waffen[19]!;
  assert.deepEqual([haende.name, haende.schaden, haende.treffer], ["Hände", 1, 0]);
  assert.equal(daten.waffen[9]!.fernwaffe, true, "Dai-Kyu ist eine Fernwaffe");
  assert.equal(haende.nutztAb, false, "Waffen ab Nr. 16 nutzen sich nicht ab");
});

test("Die Rüstungstabelle entspricht PARMOR", () => {
  assert.deepEqual(daten.ruestungen.map((r) => r.abwehr),
    [30, 50, 70, 95, 120, 145, 170, 207, 0]);
});

test("Tatsu ist der stärkste Gegner", () => {
  const tatsu = daten.gegner[27]!;
  assert.deepEqual(
    [tatsu.trefferpunkte, tatsu.treffer, tatsu.erfahrung, tatsu.schwelle],
    [60, 255, 85, 250],
  );
  for (const g of daten.gegner) {
    assert.ok(g.trefferpunkte <= tatsu.trefferpunkte);
    assert.ok(g.treffer <= tatsu.treffer);
  }
});

test("Die Gegnernamen stammen aus den Spieldaten", () => {
  // ENAMERAM auf Spur 34/13, XOR 79, Bit 7 schließt den Namen ab.
  const n = daten.gegner.map((g) => g.name);
  assert.equal(n[0], "Fledermaus");
  assert.equal(n[15], "Händler", "Ä kommt aus dem Zeichensatz des Spiels");
  assert.equal(n[20], "Rokuro Kubi", "nicht einfach 'Kopf'");
  assert.equal(n[29], "Mörder", "Ö kommt aus dem Zeichensatz des Spiels");
  assert.equal(new Set(n).size, 31, "nur Behemoth (6 und 22) kommt doppelt vor");
});

test("In Städten kämpfen acht der 32 Plätze nicht", () => {
  const friedlich = daten.stadtgegner.filter((g) => !g.kaempft).map((g) => g.name);
  assert.deepEqual(friedlich, [
    "Etwas", "Philosophen", "Wache", "Geisha",
    "Buddha", "Shugenja", "Wache", "Frau",
  ]);
  // Die übrigen 24 tragen dieselben Kampfwerte wie draußen.
  for (const g of daten.stadtgegner) {
    if (g.kaempft) {
      const land = daten.gegner[g.nr]!;
      assert.equal(g.treffer, land.treffer, `Treffer von ${g.name}`);
      assert.equal(g.schaden, land.schaden, `Schaden von ${g.name}`);
    }
  }
});

// --- GHRANDOM ---------------------------------------------------------

test("GHRANDOM maskiert zuerst, dann wird gekappt", () => {
  // Höchstwert 30 ergibt die Maske 31. Erst danach wird begrenzt.
  assert.equal(ghZufall(30, 15, folge(255)), 30, "255 & 31 = 31 → auf 30 gekappt");
  assert.equal(ghZufall(30, 15, folge(200)), 15, "200 & 31 = 8 → auf 15 angehoben");
  assert.equal(ghZufall(30, 15, folge(20)), 20, "dazwischen bleibt der Wert");
  assert.equal(ghZufall(30, 0, folge(200)), 8, "ohne Mindestwert bleibt die 8");
});

test("GHRANDOM verteilt nicht gleichmäßig — der Höchstwert ist häufiger", () => {
  // Maske für 30 ist 31, also sind 31 Werte möglich; 30 und 31 fallen beide auf 30.
  const zaehler = new Map<number, number>();
  for (let r = 0; r < 256; r++) {
    const w = ghZufall(30, 0, folge(r));
    zaehler.set(w, (zaehler.get(w) ?? 0) + 1);
  }
  const amHoechsten = zaehler.get(30)!;
  const mitte = zaehler.get(15)!;
  assert.ok(amHoechsten > mitte,
    `Höchstwert ${amHoechsten}× gegen Mitte ${mitte}× — die Verzerrung fehlt`);
});

test("GHRANDOM mit Höchstwert 0 liefert immer 0", () => {
  assert.equal(ghZufall(0, 0, folge(255)), 0);
});

// --- Werte ------------------------------------------------------------

test("Angriffswert: Grundwert plus Waffe mal Kenntnis", () => {
  const h = held();
  h.waffe = 5;                       // Katana, Treffer 25
  h.kenntnisse[5] = 0;
  assert.equal(angriffswert(h, daten), 8 + 25 * 1);
  h.kenntnisse[5] = 3;               // volle Kenntnis
  assert.equal(angriffswert(h, daten), 8 + 25 * 4);
});

test("Fernwaffen nutzen Beweglichkeit statt Stärke", () => {
  const h = held();
  h.str = 40; h.bew = 10;
  h.waffe = 9;                       // Dai-Kyu, Fernwaffe, Treffer 34
  assert.equal(angriffswert(h, daten), 10 + 34 * 1);
});

test("Abwehrwert: Beweglichkeit plus Rüstung", () => {
  const h = held();
  h.ruestung = 3;                    // Samurai, 95
  assert.equal(abwehrwert(h, daten), 5 + 95);
});

test("Trefferpunkte folgen aus Gesundheit und Stärke", () => {
  const h = held();
  assert.equal(maxTrefferpunkte(h), (9 >> 1) + (8 >> 1));
  h.ges = 47; h.str = 47;
  assert.equal(maxTrefferpunkte(h), 46);
});

// --- Schaden ----------------------------------------------------------

test("Spielerschaden: Stärke durch 16 plus Waffenschaden", () => {
  const h = held();
  h.str = 48; h.waffe = 5;           // Katana 6
  const g = gegner(2);               // Oger, 18 TP
  // hoher Angriff, niedrige Abwehr, kein Soforttod, keine Abnutzung
  const hieb = spielerSchlaegt(h, g, daten, folge(255, 0, 0, 0));
  assert.ok(hieb.getroffen);
  assert.equal(hieb.schaden, 3 + 6);
  assert.equal(g.trefferpunkte, 18 - 9);
});

test("Rund vier Prozent der Treffer töten sofort", () => {
  const h = held();
  h.str = 8; h.waffe = 19;           // bloße Hände, Schaden 1
  const g = gegner(27);              // Tatsu, 60 TP
  const hieb = spielerSchlaegt(h, g, daten, folge(255, 0, 250, 7));
  assert.equal(hieb.getoetet, true, "Soforttod ab Zufallswert 245");
});

test("Gegnerschaden trifft die 16-Bit-Trefferpunkte", () => {
  const h = held();
  h.tre = 10; h.treBruch = 0;
  // Fledermaus: Schaden 172 → 344/256 ≈ 1,34 Trefferpunkte
  const tot = schadenAmSpieler(h, 172);
  assert.equal(tot, false);
  assert.equal(h.tre, 8);
  assert.equal(h.treBruch, 168);
});

test("Unter null Trefferpunkten ist der Charakter tot", () => {
  const h = held();
  h.tre = 0; h.treBruch = 100;
  assert.equal(schadenAmSpieler(h, 200), true);
  assert.equal(h.tre, 0);
});

test("Der Schild macht unverwundbar", () => {
  const h = held();
  h.tre = 10;
  const hieb = gegnerSchlaegt(gegner(27), h, daten, folge(255, 0, 15), true);
  assert.equal(hieb.getroffen, false);
  assert.equal(h.tre, 10);
});

test("Einer von sechzehn Schlägen trifft immer, einer geht immer daneben", () => {
  const h1 = held();
  h1.ruestung = 7;                   // beste Rüstung
  // Angriff 0, Abwehr hoch — nur der Sonderwurf 15 kann treffen
  const treffer = gegnerSchlaegt(gegner(0), h1, daten, folge(0, 255, 15, 0));
  assert.equal(treffer.getroffen, true, "Wurf 15 trifft immer");

  const h2 = held();
  h2.ruestung = 8;                   // keine Rüstung
  const daneben = gegnerSchlaegt(gegner(27), h2, daten, folge(255, 0, 16, 0));
  assert.equal(daneben.getroffen, false, "Wurf 0 geht immer daneben");
});

// --- Erfahrung und Beute ---------------------------------------------

test("Erfahrung und Beute gibt es erst beim Beenden des Kampfes", () => {
  const h = held();
  h.str = 48; h.waffe = 5;
  const g = gegner(15);              // Händler, 5 TP, 10 Erfahrung
  spielerSchlaegt(h, g, daten, folge(255, 0, 0, 7));
  assert.ok(h.erfahrungZaehler > 0, "Zähler muss laufen");
  assert.equal(h.erfahrung, 0, "aber noch nichts gutgeschrieben");
  assert.equal(h.gold, 300);

  const lohn = kampfBeenden(h);
  assert.equal(lohn.erfahrung, 10);
  assert.equal(h.erfahrung, 10);
  assert.equal(h.gold, 300 + lohn.gold);
  assert.equal(h.erfahrungZaehler, 0);
});

test("Je 1024 Erfahrungspunkte eine Stufe, höchstens neun", () => {
  const h = held();
  h.erfahrung = 1023;
  kampfBeenden(h);
  assert.equal(h.stufe, 0);
  h.erfahrung = 2048;
  kampfBeenden(h);
  assert.equal(h.stufe, 2);
  h.erfahrung = 60000;
  kampfBeenden(h);
  assert.equal(h.stufe, 9, "bei neun ist Schluss");
});

// --- Abnutzung --------------------------------------------------------

test("Nach dem dritten Schaden ist die Waffe hin", () => {
  const h = held();
  h.waffe = 5;                       // Katana
  const g = gegner(27);              // Tatsu, hohe Abwehr
  // Angriff niedrig, Abwehr hoch → Fehlschlag; letzter Wurf 255 → Abnutzung
  for (let i = 0; i < 3; i++) {
    spielerSchlaegt(h, g, daten, folge(0, 255, 255));
  }
  assert.equal(h.waffe, 19, "zerstörte Waffe wird durch die Hände ersetzt");
});

test("Bloße Hände nutzen sich nicht ab", () => {
  const h = held();
  h.waffe = 19;
  for (let i = 0; i < 10; i++) spielerSchlaegt(h, gegner(27), daten, folge(0, 255, 255));
  assert.equal(h.waffe, 19);
  assert.equal(h.schaeden[19], 0);
});

// --- Begegnungen ------------------------------------------------------

test("Harmlose Wesen erscheinen immer, Drachen selten", () => {
  const fledermaus = daten.gegner[0]!;
  const tatsu = daten.gegner[27]!;
  assert.equal(fledermaus.schwelle, 0);
  assert.equal(erscheint(fledermaus, 0, false, folge(0)), true);
  assert.equal(erscheint(tatsu, 0, true, folge(100)), false, "100 < 250 → nicht");
  assert.equal(erscheint(tatsu, 0, true, folge(255)), true, "255 > 250 → doch");
});

test("Mit der Stufe steigt die Begegnungsrate", () => {
  const tatsu = daten.gegner[27]!;
  let niedrig = 0, hoch = 0;
  for (let r = 0; r < 256; r++) {
    if (erscheint(tatsu, 0, true, folge(r))) niedrig++;
    if (erscheint(tatsu, 9, true, folge(r))) hoch++;
  }
  assert.ok(hoch > niedrig, `Stufe 9: ${hoch}, Stufe 0: ${niedrig}`);
});

test("Nachtgegner erscheinen tagsüber nicht", () => {
  // Nur fünf Arten tragen das Nachtbit: Schatten, Ninja, Vampir,
  // Fliegende Augen, Mörder (ECOL Bit 6 auf der Kartendiskette).
  const schatten = daten.gegner[10]!;
  assert.equal(schatten.name, "Schatten");
  assert.equal(schatten.nurNachts, true);
  assert.equal(erscheint(schatten, 0, false, folge(255)), false);
  assert.equal(erscheint(schatten, 0, true, folge(255)), true);
});

test("Nacht ist von 22 bis 4 Uhr", () => {
  assert.equal(istNacht(21), false);
  assert.equal(istNacht(22), true);
  assert.equal(istNacht(3), true);
  assert.equal(istNacht(4), false);
});

// --- Der Kampf ist textlos, aber nicht stumm (Sitzung 22) ---

import {
  ERFAHRUNGSPUNKTE, GOLDSTUECKE, IHR_ERHALTET, IHR_KAEMPFT_MIT, NIEMANDEM,
} from "../src/kampf";
import { todeszeilen } from "../src/gelaende";

test("Jeder Hieb traegt einen Klang und keine Meldung", () => {
  const h = held({ waffe: 5, str: 60, ges: 40 });     // Katana
  const g = { art: 0, spalte: 1, zeile: 0, trefferpunkte: 99,
    feindlich: true, bild: 0 as 0 | 1, richtung: 0, wartet: 0, schritte: 0 };
  const hieb = spielerSchlaegt(h, g, daten, () => 100);
  assert.equal(typeof hieb.klang, "number", "SHOTSND");
  assert.ok(!("meldung" in hieb), "das Original schreibt beim Kaempfen nichts");
});

test("Die Waffenklaenge decken sich mit den Namen", () => {
  const klang = (nr: number) => daten.waffen[nr]?.klang;
  assert.equal(klang(0), 1, "Tanto klingt");
  assert.equal(klang(2), 2, "Shuriken zischt");
  assert.equal(klang(3), 0, "der Bo-Stab schlaegt");
  assert.equal(klang(6), 3, "der Han-Kyu schnellt");
});

test("Das Gold gibt es nur zu Fuss - LDA SHAPE BNE ICON2C", () => {
  const h = held({ gold: 100 });
  h.erfahrungZaehler = 30;
  h.beuteZaehler = 40;
  const beritten = kampfBeenden(h, false);
  assert.equal(beritten.gold, 0, "wer reitet, pluendert nicht");
  assert.equal(beritten.erfahrung, 30, "die Erfahrung bleibt");
  assert.equal(h.gold, 100);

  const h2 = held({ gold: 100 });
  h2.erfahrungZaehler = 30;
  h2.beuteZaehler = 40;
  assert.equal(kampfBeenden(h2, true).gold, 40);
  assert.equal(h2.gold, 140);
});

test("Wer gegen niemanden kaempft, bekommt einen ganzen Satz", () => {
  assert.equal(`${IHR_KAEMPFT_MIT}${NIEMANDEM}`, "IHR KÄMPFT MIT NIEMANDEM");
});

test("Der Lohn steht in drei Zeilen", () => {
  const zeilen = [IHR_ERHALTET, `40${GOLDSTUECKE}`, `30${ERFAHRUNGSPUNKTE}`];
  assert.deepEqual(zeilen,
    ["IHR ERHALTET", "40 GOLDSTÜCKE", "30 ERFAHRUNGSPUNKTE"]);
  for (const z of zeilen) assert.ok(z.length <= 21, `"${z}"`);
});

test("Der Tod im Kampf ist GAMEEND 2", () => {
  assert.deepEqual(todeszeilen("kampf"),
    ["IHR SEID IM KAMPF", "VERSTORBEN.", "VERSUCHT ES ERNEUT..."]);
});

test("Der Schild faengt den Hieb ab, ehe er gerechnet wird", () => {
  const h = held({ tre: 20 });
  const g = { art: 0, spalte: 1, zeile: 0, trefferpunkte: 99,
    feindlich: true, bild: 0 as 0 | 1, richtung: 0, wartet: 0, schritte: 0 };
  const hieb = gegnerSchlaegt(g, h, daten, () => 255, true);
  assert.equal(hieb.getroffen, false);
  assert.equal(hieb.klang, null, "und er ist nicht zu hoeren");
  assert.equal(h.tre, 20);
});

// --- Die vier Kampfsprueche, SETATTACK (A35) ---

import { Gegnerwelt } from "../src/gegnerwelt";

/** Eine Welt mit festen Gegnern an bekannten Stellen. */
function welt(orte: [number, number][], wuerfel: Zufall = () => 0): Gegnerwelt {
  const w = new Gegnerwelt(daten, wuerfel);
  for (const [spalte, zeile] of orte) {
    w.gegner.push({ art: 0, spalte, zeile, trefferpunkte: 20,
      feindlich: true, bild: 0, richtung: 0, wartet: 1, schritte: 0 });
  }
  return w;
}

/** Freies Land ringsum, damit die Bewegung nicht an Felsen scheitert. */
const FREI = {
  breite: 64, hoehe: 64,
  byteAn: () => 1, kachelAn: () => 1, begehbar: () => true,
  verdeckend: () => false, kachelname: () => "Land",
  setzeByte: () => {}, istDraussen: () => true,
};

test("Ohne Zauber laeuft der Gegner auf den Spieler zu", () => {
  const h = held({ halbSpalte: halbfeld(10), halbZeile: halbfeld(10) });
  const w = welt([[14, 10]]);
  w.ziehen(FREI as never, h, false);
  assert.equal(w.gegner[0]?.spalte, 13, "einen Schritt naeher");
});

test("Kyofu dreht ihn um - EOR FEARFLG auf MOMJOB", () => {
  const h = held({ halbSpalte: halbfeld(10), halbZeile: halbfeld(10) });
  const w = welt([[14, 10]]);
  w.ziehen(FREI as never, h, false, { furcht: true });
  assert.equal(w.gegner[0]?.spalte, 15, "einen Schritt fort");
});

test("Ein veraengstigter Gegner schlaegt nicht zu", () => {
  const h = held({ halbSpalte: halbfeld(10), halbZeile: halbfeld(10) });
  const w = welt([[11, 10]]);                 // direkt daneben
  assert.equal(w.ziehen(FREI as never, h, false).nah.length, 1, "sonst schon");

  const w2 = welt([[11, 10]]);
  assert.equal(w2.ziehen(FREI as never, h, false, { furcht: true }).nah.length, 0);
});

test("Mosha zieht sie zum Trugbild - MIRRORFLG ist der Sprite-Index", () => {
  const h = held({ halbSpalte: halbfeld(10), halbZeile: halbfeld(10) });
  const w = welt([[14, 10]]);
  w.ziehen(FREI as never, h, false, { spiegel: { spalte: 20, zeile: 10 } });
  assert.equal(w.gegner[0]?.spalte, 15, "vom Spieler weg, zum Trugbild hin");
});

test("Wer am Trugbild steht, trifft den Spieler nicht", () => {
  const h = held({ halbSpalte: halbfeld(10), halbZeile: halbfeld(10) });
  const w = welt([[11, 10]]);
  const zug = w.ziehen(FREI as never, h, false,
    { spiegel: { spalte: 11, zeile: 11 } });
  assert.equal(zug.nah.length, 0, "der Hieb geht ins Trugbild");
});

test("Mukeru kippt die Gesinnung - SMTYP EOR 64", () => {
  const h = held({ sprueche: 0xFFFF, wit: 200, maxWit: 200, spruch: MUKERU });
  const folge = zaubern(h, {
    inStadt: false, stadtNr: null, imKampf: false,
    kachelVoraus: 1, durchdringung: new Array(64).fill(5),
  });
  assert.equal(folge.gelungen, true);
  assert.equal(folge.wirkung, "gegnerWenden");
  // Das Kippen selbst macht main.ts; hier zaehlt, dass der Spruch es sagt.
});

test("Mukeru geht nicht im Kampf - LDA ATTACKFLG ORA MAPFLG", () => {
  const mit = (ab: Partial<Charakter> = {}) =>
    held({ sprueche: 0xFFFF, wit: 200, maxWit: 200, spruch: MUKERU, ...ab });
  const lage = { inStadt: false, stadtNr: null,
    kachelVoraus: 1, durchdringung: new Array(64).fill(5) };
  assert.equal(zaubern(mit(), { ...lage, imKampf: true }).gelungen, false);
  assert.equal(zaubern(mit(),
    { ...lage, inStadt: true, imKampf: false }).gelungen, false);
});

test("Kamban haelt bis zur vollen Stunde", () => {
  const h = held({ sprueche: 0xFFFF, wit: 200, maxWit: 200, minute: 40,
    spruch: KAMBAN });
  zaubern(h, { inStadt: false, stadtNr: null, imKampf: true,
    kachelVoraus: 1, durchdringung: new Array(64).fill(5) });
  assert.equal(h.spruchWirkt[KAMBAN], 1);
  assert.equal(h.minute, 0, "SPELL3X setzt die Minute zurueck");
});


// ------------------------------------------- Waffen ohne Kenntnis

test("Waffen ab Nummer 16 zaehlen vierfach, ohne jede Kenntnis", () => {
  // ```asm
  // GETWPNPB        LDX #3
  //                 CPY #16
  //                 BCS GETWPNPA      ; vier Durchlaeufe, fest
  //                 LDX MOMSKILL
  // ```
  // Wer zu Pferd oder an Bord kaempft, fuehrt die Kanone (`PLRHITB LDX
  // #17`) und traegt trotzdem seine eigene Waffe. Entscheidend ist die
  // gefuehrte: `GETWPNP` holt sie aus `SMWEAPON`, nicht aus `MOMWEAPON`.
  const h = held({ str: 8, bew: 5, waffe: 0,
                   kenntnisse: new Array<number>(20).fill(0) });
  const kanone = daten.waffen[17]!;
  assert.equal(kanone.name, "Kanone");
  // Die Kanone ist eine Fernwaffe: Grundwert ist die Beweglichkeit.
  assert.equal(angriffswert(h, daten, 17), 5 + kanone.treffer * 4);
  // Der getragene Tanto zaehlt dagegen nach Kenntnis, hier also einfach.
  const tanto = daten.waffen[0]!;
  assert.equal(angriffswert(h, daten, 0), 8 + tanto.treffer);
});

test("Mit dem Tanto braucht der Startcharakter viele Hiebe", () => {
  // Gegenprobe zur Schwierigkeit: Ein Hieb wird genau einmal gerechnet,
  // und damit ist der Tanto eine Anfaengerwaffe und bleibt es.
  let wurf = 0;
  const zufall: Zufall = () => {
    // Eine feste Folge, die reihum alle Werte durchlaeuft.
    wurf = (wurf * 37 + 11) & 255;
    return wurf;
  };
  const h = held({ str: 8, bew: 5, waffe: 0,
                   kenntnisse: new Array<number>(20).fill(0) });
  for (const [nr, hoechstens] of [[0, 20], [11, 2000]] as const) {
    const art = daten.gegner[nr]!;
    const g: Gegner = { art: nr, trefferpunkte: art.trefferpunkte,
      spalte: 0, zeile: 0, richtung: 0, bild: 0, feindlich: true, wartet: 0, schritte: 0 };
    let hiebe = 0;
    while (g.trefferpunkte > 0 && hiebe < 100000) {
      hiebe += 1;
      if (spielerSchlaegt(h, g, daten, zufall, 0).getoetet) break;
    }
    assert.ok(hiebe > 1, `${art.name} faellt nicht mit einem Hieb`);
    assert.ok(hiebe < hoechstens, `${art.name} faellt ueberhaupt: ${hiebe}`);
  }
});
