/**
 * Was die vierzehn Händler bewirken, die nichts Tragbares verkaufen.
 * Belege: `SHOP3` bis `SHOP15` in ICONS.asm, die Zustandszähler in
 * PROCS.asm und der Startcharakter in `Editor1a/chardat.beginner`.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { AUSDAUER, neuerHeld, SCHIFF, ZAUBERKUNDE } from "../src/held";
import { START } from "./startwerte";
import {
  ALTER_HOECHSTES, ALTER_JUENGSTES, BADEHAUS, BAD_ERFAHRUNG, BAD_WIDERSTAND,
  BESCHWOERER, dienstAblehnung, dienstleistung, HEILER, KENNTNIS_HOECHST,
  lehrzeit, PFERDE, PFERD_SCHADEN, REPARATUR, SCHIFFE, SCHIFF_SCHADEN,
  SCHIFF_ZAEHLER, SENSEI, TAVERNE, TAVERNE_ERFAHRUNG, TRANK_DAUER,
  TRANK_STAERKE, WAFFENSCHULE,
} from "../src/dienste";
import {
  SCHLAF_HEILUNG, SCHLAF_STUNDEN, SCHLAF_ZAEHLER, schlafen,
  staerketrankAblaufen,
} from "../src/zustaende";
import { ohneSchiff } from "../src/schiff";

const hier = dirname(fileURLToPath(import.meta.url));
const laeden = (JSON.parse(readFileSync(
  join(hier, "..", "public", "daten", "haendler.json"), "utf8"),
) as { laeden: { typ: number; waren: { name: string }[] }[] }).laeden;

const held = (): ReturnType<typeof neuerHeld> => neuerHeld(START);
/** Zufallsquelle mit fester Folge, damit nichts gewürfelt wird. */
const folge = (...w: number[]): (() => number) => {
  let i = 0;
  return () => w[i++ % w.length] ?? 0;
};

test("Der Startcharakter bringt die Zustandswerte aus chardat.beginner mit", () => {
  const h = held();
  assert.equal(h.hunger, 24);          // HUNGERCTR
  assert.equal(h.schlaf, 8);           // SLEEPCTR
  assert.equal(h.krankheit, 0);        // SICKPTR
  assert.equal(h.widerstand, 40);      // RESISTCTR
  assert.equal(h.widerstandMax, 40);   // RESISTPTR
  assert.equal(h.fluch, 0);            // CURSES
  assert.equal(h.fluchTyp, 255);       // CURSETYP: kein Verfolger
  assert.equal(h.maxTre, 8);           // MAXHTP
});

// --- Die Waffenschule ---------------------------------------------------

test("Die Schule lehrt dreizehn Waffen, nicht die drei magischen", () => {
  const schule = laeden.find((l) => l.typ === WAFFENSCHULE);
  assert.equal(schule?.waren.length, 13);
  assert.equal(schule?.waren[0]?.name, "TANTO");
  assert.equal(schule?.waren[12]?.name, "NO-DACHI");
});

test("Jede Lehrstunde hebt die Kenntnis um eins", () => {
  const h = held();
  for (let i = 1; i <= KENNTNIS_HOECHST; i++) {
    dienstleistung(h, WAFFENSCHULE, 5, 5, folge(0));
    assert.equal(h.kenntnisse[5], i);
  }
});

test("Wer eine Waffe ganz beherrscht, wird abgewiesen — ohne Gold zu zahlen", () => {
  const h = held();
  h.kenntnisse[5] = KENNTNIS_HOECHST;
  const text = dienstAblehnung(h, WAFFENSCHULE, 5, "KATANA");
  assert.deepEqual(text, ["VERZEIHT, HERR,", "ABER IHR BE-",
                          "HERRSCHT BEREITS", "EUER KATANA"]);
  assert.equal(dienstAblehnung(h, WAFFENSCHULE, 4, "NUNCHAKU"), null);
});

test("Lehrzeit kostet zwei Jahre und wirft den Kalender durcheinander", () => {
  const h = held();
  const jahr = h.jahr;
  lehrzeit(h, folge(255));
  assert.equal(h.jahr, jahr + 2);
  // Die Masken des Originals: AND #7 für den Monat, AND #15 für Tag und
  // Stunde. Sie sind zu klein für ihren Wertebereich — aus der Lehre tritt
  // man nie im Winter und nie in der zweiten Monatshälfte.
  assert.ok(h.monat >= 1 && h.monat <= 8);
  assert.ok(h.tag >= 1 && h.tag <= 16);
  assert.ok(h.stunde <= 15);
});

// --- Das Badehaus -------------------------------------------------------

test("Das Badehaus stärkt, aber nie über die eigene Obergrenze", () => {
  const h = held();
  h.widerstand = 0;
  dienstleistung(h, BADEHAUS, 0, 0, folge(0));
  assert.equal(h.widerstand, BAD_WIDERSTAND[0]);        // 10
  dienstleistung(h, BADEHAUS, 3, 0, folge(0));          // +100
  assert.equal(h.widerstand, h.widerstandMax);          // gekappt bei 40
});

test("Nur die beiden teuren Bäder bringen Erfahrung", () => {
  assert.deepEqual(BAD_ERFAHRUNG, [0, 0, 50, 70]);
  const h = held();
  const folgeA = dienstleistung(h, BADEHAUS, 1, 0, folge(0));
  assert.equal(h.erfahrung, 0);
  assert.equal(folgeA.text, undefined);
  const folgeB = dienstleistung(h, BADEHAUS, 3, 0, folge(0));
  assert.equal(h.erfahrung, 70);
  // SHOP5IN setzt die Zahl an den Anfang der zweiten Zeile.
  assert.deepEqual(folgeB.text, ["IHR ERHALTET", "70 ERFAHRUNGSPUNKTE"]);
});

// --- Reparatur und Pflege ----------------------------------------------

test("Reparatur setzt den Abnutzungszähler des getragenen Stücks zurück", () => {
  const h = held();
  h.waffe = 5; h.ruestung = 2;
  h.schaeden[5] = 7; h.schaeden[16 + 2] = 9;
  dienstleistung(h, REPARATUR, 0, 0, folge(0));
  assert.equal(h.schaeden[5], 0);
  assert.equal(h.schaeden[18], 9);        // die Rüstung blieb unberührt
  dienstleistung(h, REPARATUR, 1, 0, folge(0));
  assert.equal(h.schaeden[18], 0);
});

test("Ohne Schiff gibt es keine Schiffsreparatur", () => {
  const h = held();
  // Der Startcharakter hat SHIPPOS = 255/255/0/0, Bit 7 gesetzt; daraus
  // wird beim Laden NIRGENDS, weil unsere Spalten bis 319 gehen.
  assert.ok(ohneSchiff(h), "kein Schiff am Anfang");
  assert.deepEqual(dienstAblehnung(h, REPARATUR, 2, "GALEERE"),
                   ["IHR HABT KEIN SCHIFF"]);
  // Der **Warenplatz** entscheidet nicht — SHOP11 setzt ihn sogar
  // ausdrücklich wieder auf null. Allein SHIPPOS zählt.
  h.waren[SCHIFF] = 1;
  assert.deepEqual(dienstAblehnung(h, REPARATUR, 2, "GALEERE"),
                   ["IHR HABT KEIN SCHIFF"]);

  dienstleistung(h, SCHIFFE, 0, 0, folge(0), { nr: 4, schiffplatz: [20, 55] });
  assert.equal(h.waren[SCHIFF], 0, "SHOP11 nullt den Warenplatz");
  assert.equal(h.schiffX, 20);
  assert.equal(h.schiffY, 55);
  assert.equal(h.schiffOrt, 4);
  assert.equal(h.schiffMerker, 255);
  assert.equal(h.schaeden[SCHIFF_ZAEHLER], 10);

  h.schaeden[SCHIFF_SCHADEN] = 5;
  h.schaeden[SCHIFF_ZAEHLER] = 2;
  assert.equal(dienstAblehnung(h, REPARATUR, 2, "GALEERE"), null);
  dienstleistung(h, REPARATUR, 2, 0, folge(0));
  assert.equal(h.schaeden[SCHIFF_SCHADEN], 0);
  assert.equal(h.schaeden[SCHIFF_ZAEHLER], 10, "wieder wie neu");
});

test("Ohne Hafen verkauft der Schiffshaendler nichts Gueltiges", () => {
  // Nur Watashibune hat einen CSHIPPOS. Ohne Stadt läuft SHOP11 leer,
  // statt ein Schiff ins Nirgendwo zu legen.
  const h = held();
  dienstleistung(h, SCHIFFE, 0, 0, folge(0));
  assert.ok(ohneSchiff(h), "kein Liegeplatz, kein Schiff");
});

test("Der Pferdehändler pflegt das Reittier gesund", () => {
  const h = held();
  h.schaeden[PFERD_SCHADEN] = 4;
  dienstleistung(h, PFERDE, 0, 0, folge(0));
  assert.equal(h.schaeden[PFERD_SCHADEN], 0);
});

// --- Der Beschwörer -----------------------------------------------------

test("Der Beschwörer löst genau den Fluch, den man bezahlt", () => {
  const h = held();
  h.fluch = 0b1111;
  dienstleistung(h, BESCHWOERER, 1, 0, folge(0));   // SPRECHEN
  assert.equal(h.fluch, 0b1101);
  dienstleistung(h, BESCHWOERER, 3, 0, folge(0));   // HEILEN
  assert.equal(h.fluch, 0b0101);
});

test("Das erste Angebot nimmt zugleich den Verfolger weg", () => {
  const h = held();
  h.fluch = 0b0001; h.fluchTyp = 24;
  dienstleistung(h, BESCHWOERER, 0, 0, folge(0));
  assert.equal(h.fluch, 0);
  assert.equal(h.fluchTyp, 255);
});

test("Der Beschwörer hat vier Angebote — einen je Fluchbit", () => {
  assert.equal(laeden.find((l) => l.typ === BESCHWOERER)?.waren.length, 4);
});

// --- Der Heiler ---------------------------------------------------------

test("Der Heiler füllt Gesundheit, Stärke und Trefferpunkte", () => {
  const h = held();
  h.ges = 1; h.str = 2; h.tre = 3;
  dienstleistung(h, HEILER, 0, 0, folge(0));
  assert.equal(h.ges, h.maxGes);
  assert.equal(h.str, h.maxStr);
  assert.equal(h.tre, h.maxTre);
});

test("Gegen den Fluch der Heilung kommt auch der Heiler nicht an", () => {
  const h = held();
  h.fluch = 0b1000; h.ges = 1;
  const folgeA = dienstleistung(h, HEILER, 0, 0, folge(0));
  assert.equal(h.ges, 1);
  assert.deepEqual(folgeA.text, ["IHR SEID", "VERFLUCHT"]);
});

test("Genesen heilt die Krankheit und dann den Körper", () => {
  const h = held();
  h.krankheit = 1; h.ges = 1;
  dienstleistung(h, HEILER, 2, 0, folge(0));
  assert.equal(h.krankheit, 0);
  assert.equal(h.ges, h.maxGes);
});

test("Der Stärketrank hebt die Höchststärke auf 48 und läuft nach 12 ab", () => {
  const h = held();
  const alt = h.maxStr;
  dienstleistung(h, HEILER, 1, 0, folge(0));
  assert.equal(h.maxStr, TRANK_STAERKE);
  assert.equal(h.str, TRANK_STAERKE);
  for (let i = 1; i < TRANK_DAUER; i++) {
    assert.equal(staerketrankAblaufen(h), false);
    assert.equal(h.maxStr, TRANK_STAERKE);
  }
  assert.equal(staerketrankAblaufen(h), true);
  assert.equal(h.maxStr, alt);
  assert.equal(h.str, alt);             // die Stärke wird mitgekappt
});

test("Zwei Tränke stapeln sich nicht", () => {
  const h = held();
  dienstleistung(h, HEILER, 1, 0, folge(0));
  staerketrankAblaufen(h);              // Zähler steht auf 11
  dienstleistung(h, HEILER, 1, 0, folge(0));
  assert.equal(h.staerkeZaehler, TRANK_DAUER - 1);
  assert.equal(h.alteMaxStr, START.maxStr);   // nicht mit 48 überschrieben
});

test("Verjüngen geht nie unter zwanzig, Altern nie ab einundsiebzig", () => {
  const h = held();
  h.alter = 25;
  const a = dienstleistung(h, HEILER, 3, 0, folge(0));
  assert.equal(h.alter, ALTER_JUENGSTES);     // 25 − 10 wäre 15
  assert.deepEqual(a.text, ["ALTER  :"]);
  assert.equal(a.zahl, ALTER_JUENGSTES);
  h.alter = 45;
  dienstleistung(h, HEILER, 3, 0, folge(0));
  assert.equal(h.alter, 35);
  h.alter = ALTER_HOECHSTES;
  dienstleistung(h, HEILER, 4, 0, folge(0));
  assert.equal(h.alter, ALTER_HOECHSTES);     // 71 + 10 wäre 81, also tot
  h.alter = 60;
  dienstleistung(h, HEILER, 4, 0, folge(0));
  assert.equal(h.alter, 70);
});

// --- Die Taverne --------------------------------------------------------

test("Jedes Zimmer füllt die Trefferpunkte und läßt ausschlafen", () => {
  for (const angebot of [0, 1, 2, 3]) {
    const h = held();
    h.tre = 1; h.schlaf = 0;
    dienstleistung(h, TAVERNE, angebot, 0, folge(0));
    assert.equal(h.tre, h.maxTre, `Angebot ${angebot}`);
    assert.equal(h.schlaf, SCHLAF_ZAEHLER, `Angebot ${angebot}`);
  }
});

test("Eine Nacht in der Taverne dauert sechs Stunden", () => {
  const h = held();
  const stunde = h.stunde;
  dienstleistung(h, TAVERNE, 0, 0, folge(0));
  assert.equal(h.stunde, (stunde + SCHLAF_STUNDEN) % 24);
});

test("Der Schlaf rechnet über Mitternacht hinweg", () => {
  const h = held();
  h.stunde = 22; h.tag = 31; h.monat = 12;
  const jahr = h.jahr, alter = h.alter;
  schlafen(h);
  assert.equal(h.stunde, 4);
  assert.equal(h.tag, 1);
  assert.equal(h.monat, 1);
  assert.equal(h.jahr, jahr + 1);
  assert.equal(h.alter, alter + 1, "der Jahreswechsel läßt altern");
});

test("Ausdauer verdoppelt, wie lange man wach bleibt", () => {
  const ohne = held();
  schlafen(ohne);
  assert.equal(ohne.schlaf, SCHLAF_ZAEHLER);
  const mit = held();
  mit.waren[AUSDAUER] = 1;
  schlafen(mit);
  assert.equal(mit.schlaf, SCHLAF_ZAEHLER * 2);
});

test("Wer hungrig oder krank schläft, erholt sich nicht", () => {
  // `regeneration` hoch setzen, damit `HITREST` nicht dazwischenkommt:
  // Hier geht es allein um die drei Punkte von `ASLEEP`.
  const satt = held();
  satt.tre = 1; satt.regeneration = 9;
  schlafen(satt, () => 0);
  assert.equal(satt.tre, 1 + SCHLAF_HEILUNG);

  // `LDA HUNGERCTR / BMI ASLEEPH` steht **hinter** der Schleife, und die
  // Schleife senkt den Zaehler. Wer mit leerem Vorrat einschlaeft, hat
  // beim Aufwachen -1 und bekommt nichts zurueck - fuer die drei Punkte
  // braucht es sechs Stunden Vorrat.
  const knapp = held();
  knapp.tre = 1; knapp.hunger = 6; knapp.regeneration = 9;
  schlafen(knapp, () => 0);
  assert.equal(knapp.hunger, 0);
  assert.equal(knapp.tre, 1 + SCHLAF_HEILUNG, "genau noch geschafft");

  const leer = held();
  leer.tre = 7; leer.hunger = 0; leer.regeneration = 9;
  schlafen(leer, () => 0);
  // Fuenf der sechs Stunden zehren, die erste bringt den Zaehler nur auf -1.
  assert.equal(leer.tre, 2, "kein Zurueck mehr");

  // Hungrig und krank kostet der Schlaf sogar: sechs volle Stunden mit
  // allem, was `CLOCKE0` austeilt. Mit einem Trefferpunkt im Rücken ist
  // das der Tod.
  const hungrig = held();
  hungrig.tre = 1; hungrig.hunger = -1; hungrig.regeneration = 9;
  assert.equal(schlafen(hungrig, () => 0).tot, true);

  const krank = held();
  krank.tre = 1; krank.krankheit = 1; krank.regeneration = 9;
  assert.equal(schlafen(krank, () => 0).tot, true);
});

test("Die stille Erholung wirkt auch im Schlaf", () => {
  // `HITREST` alle drei Stunden, und sechs Stunden Schlaf sind zwei
  // Durchgänge: zwei Punkte auf jeden Wert, dazu die drei von `ASLEEP`.
  const h = held();
  h.tre = 1; h.str = 1; h.regeneration = 2;
  schlafen(h, () => 0);
  assert.equal(h.tre, 1 + 2 + SCHLAF_HEILUNG);
  assert.equal(h.str, 3);
});

test("Das Bad stärkt um zehn, das Frühstück macht satt", () => {
  const h = held();
  h.widerstand = 0; h.hunger = 0;
  dienstleistung(h, TAVERNE, 1, 0, folge(0));
  assert.equal(h.widerstand, 10);
  const f = dienstleistung(h, TAVERNE, 2, 0, folge(0));
  // `SHOP13R2` setzt 24 und schläft dann sechs Stunden: `SHOP13` ruft
  // `ICON18A` erst danach, und der Schlaf verbraucht seinen Teil.
  assert.equal(h.hunger, 24 - SCHLAF_STUNDEN);
  assert.deepEqual(f.text, ["MAMPF ... (GULP) !"]);
});

test("Jedes Zimmer bringt einen ins Bett der Stadt", () => {
  // `SHOP13` setzt den Ausschnitt auf `CTAVPOS`, bevor es `ICON18A` ruft.
  const h = held();
  h.halbSpalte = 3; h.halbZeile = 4;
  dienstleistung(h, TAVERNE, 0, 0, folge(0),
    { nr: 3, schiffplatz: [255, 255], tavernenplatz: [17, 10] });
  // `CTAVPOS` zählt in halben Feldern, und die Figur seit Sitzung 33
  // auch: Der Wert geht unverändert durch. Sieben der neun Betten liegen
  // auf einer ungeraden Stelle — dieses auch.
  assert.deepEqual([h.halbSpalte, h.halbZeile], [17, 10]);

  // Neun Städte haben eine Taverne; in den anderen steht 255, und dann
  // bleibt man liegen, wo man ist.
  const o = held();
  o.halbSpalte = 3; o.halbZeile = 4;
  dienstleistung(o, TAVERNE, 0, 0, folge(0),
    { nr: 5, schiffplatz: [255, 255], tavernenplatz: [255, 255] });
  assert.deepEqual([o.halbSpalte, o.halbZeile], [3, 4]);
});

test("Das vierte Zimmer: 250 Erfahrung, in der Hälfte der Fälle Krankheit", () => {
  // `SHOP13R3` prüft `LDA RANDOM / BPL` — Bit 7 entscheidet.
  const gesund = held();
  dienstleistung(gesund, TAVERNE, 3, 0, folge(0x7f));
  assert.equal(gesund.krankheit, 0);
  assert.equal(gesund.erfahrung, TAVERNE_ERFAHRUNG);

  const krank = held();
  krank.widerstand = 40;
  const f = dienstleistung(krank, TAVERNE, 3, 0, folge(0x80));
  assert.equal(krank.krankheit, 1);
  assert.equal(krank.widerstand, 0);
  assert.equal(krank.erfahrung, TAVERNE_ERFAHRUNG);
  assert.deepEqual(f.text, ["IHR SEID", "KRANK",
                           "IHR ERHALTET", "250 ERFAHRUNGSPUNKTE"]);
});

// --- Der Sensei ---------------------------------------------------------

test("Der Sensei lehrt fünf Fertigkeiten, jede für zwei Jahre", () => {
  const sensei = laeden.find((l) => l.typ === SENSEI);
  assert.equal(sensei?.waren.length, 5);
  assert.equal(sensei?.waren[4]?.name, "ZAUBERN");
  const h = held();
  const jahr = h.jahr;
  dienstleistung(h, SENSEI, 0, ZAUBERKUNDE - 4, folge(0));
  assert.equal(h.jahr, jahr + 2);
});

test("Erst das Zaubern füllt den Weisheitsbalken", () => {
  const h = held();
  h.maxWit = 10; h.wit = 0;
  dienstleistung(h, SENSEI, 0, ZAUBERKUNDE - 4, folge(0));
  assert.equal(h.wit, 0);
  dienstleistung(h, SENSEI, 4, ZAUBERKUNDE, folge(0));
  assert.equal(h.wit, 10);
});

// --- Die Läden ohne eigene Wirkung -------------------------------------

test("Sklaven- und Schiffshändler führen je ein Stück", () => {
  assert.equal(laeden.find((l) => l.typ === 10)?.waren.length, 1);
  assert.equal(laeden.find((l) => l.typ === SCHIFFE)?.waren.length, 1);
});
