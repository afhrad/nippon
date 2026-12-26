/**
 * Spielstand und Fenster.
 *
 * `localStorage` gibt es unter Node nicht, also wird er hier nachgebaut —
 * mitsamt der Möglichkeit, daß er überläuft. Genau das soll der Code ja
 * aushalten, ohne das Spiel anzuhalten.
 */
import assert from "node:assert/strict";
import test from "node:test";

import {
  FASSUNG, ICON7_MENUE, MOKUTEKI, PLAETZE, Standmenue, lesen, loeschen,
  schau, schreiben, speichersperre,
  uebertragen, zeitkurz,
} from "../src/spielstand";
import { TEXTSPALTEN, fensterzeilen, umbrechen } from "../src/fenster";
import { ROLLE_SPALTEN } from "../src/rolle";
import type { Charakter } from "../src/typen";

/** Ein `localStorage`, der sich merkt, was man ihm gibt. */
class Speicher {
  private daten = new Map<string, string>();
  /** Ab hier wirft er, wie ein voller Browserspeicher. */
  grenze = Infinity;
  getItem(k: string): string | null {
    return this.daten.get(k) ?? null;
  }
  setItem(k: string, v: string): void {
    if (this.daten.size >= this.grenze && !this.daten.has(k)) {
      throw new Error("QuotaExceededError");
    }
    this.daten.set(k, v);
  }
  removeItem(k: string): void {
    this.daten.delete(k);
  }
  clear(): void {
    this.daten.clear();
  }
}

const speicher = new Speicher();
(globalThis as unknown as Record<string, unknown>)["localStorage"] = speicher;

function held(): Charakter {
  return {
    spalte: 100, zeile: 200, blick: "unten", bild: 0,
    str: 20, bew: 18, ges: 16, tre: 30, wit: 12, treBruch: 0,
    maxStr: 24, maxBew: 24, maxGes: 24, maxTre: 40, maxWit: 24,
    gold: 1234, alter: 18,
    minute: 0, stunde: 12, tag: 1, monat: 1, jahr: 682,
    waffe: 3, ruestung: 2,
    kenntnisse: new Array<number>(20).fill(0),
    waren: new Array<number>(77).fill(0),
    schaeden: new Array<number>(77).fill(0),
    erfahrung: 500, stufe: 2, erfahrungZaehler: 0, beuteZaehler: 0,
    hunger: 40, schlaf: 60, krankheit: 0,
    widerstand: 10, widerstandMax: 10, fluch: 0, fluchTyp: 255,
    schiffX: 255, schiffY: 255, schiffOrt: 0, schiffMerker: 0,
    fremdschiffX: -1, fremdschiffY: 0, fremdschiffOrt: 0,
    pferdX: 255, pferdY: 255,
    artefakte: 0,
    gestalt: 0, eigenesSchiff: false,
    staerkeZaehler: 0, alteMaxStr: 0,
  };
}

test("Ein Stand geht durch JSON und kommt gleich zurueck", () => {
  speicher.clear();
  const h = held();
  h.waren[5] = 7;
  const geschrieben = schreiben(0, { name: "AKUJI", held: h,
    weltplatz: { spalte: 100, zeile: 200 }, stadt: null });
  assert.ok(geschrieben, "das Schreiben gelang");
  assert.equal(geschrieben.fassung, FASSUNG);

  const zurueck = lesen(0);
  assert.ok(zurueck, "der Platz ist belegt");
  assert.equal(zurueck.name, "AKUJI");
  assert.equal(zurueck.held.gold, 1234);
  assert.equal(zurueck.held.waren[5], 7);
  assert.equal(zurueck.stadt, null);
});

test("Der Stand haengt nicht am laufenden Charakter", () => {
  speicher.clear();
  const h = held();
  schreiben(1, { name: "X", held: h, weltplatz: { spalte: 1, zeile: 2 }, stadt: 3 });
  // Nach dem Speichern weiterspielen darf den Stand nicht verändern.
  h.gold = 9;
  h.waren[5] = 99;
  const zurueck = lesen(1);
  assert.equal(zurueck?.held.gold, 1234);
  assert.equal(zurueck?.held.waren[5], 0);
});

test("Ein beschaedigter oder veralteter Stand wird abgewiesen", () => {
  speicher.clear();
  speicher.setItem("nippon.stand.0", "{kein json");
  assert.equal(lesen(0), null, "Bruchstueck");
  speicher.setItem("nippon.stand.0", JSON.stringify({ fassung: 999, held: {} }));
  assert.equal(lesen(0), null, "falsche Fassung");
  speicher.setItem("nippon.stand.0",
    JSON.stringify({ fassung: FASSUNG, zeit: "", name: "", held: { spalte: 1 },
      weltplatz: { spalte: 0, zeile: 0 }, stadt: null }));
  assert.equal(lesen(0), null, "halber Charakter");
});

test("Ein voller Speicher haelt das Spiel nicht an", () => {
  speicher.clear();
  speicher.grenze = 0;
  const ergebnis = schreiben(0, { name: "A", held: held(),
    weltplatz: { spalte: 0, zeile: 0 }, stadt: null });
  assert.equal(ergebnis, null, "es meldet den Fehlschlag, statt zu werfen");
  speicher.grenze = Infinity;
});

test("Die Uebersicht zeigt belegte und leere Plaetze", () => {
  speicher.clear();
  schreiben(2, { name: "HANZO", held: held(),
    weltplatz: { spalte: 0, zeile: 0 }, stadt: 7 });
  const liste = schau((nr) => (nr === 7 ? "KYOTO" : undefined));
  assert.equal(liste.length, PLAETZE);
  assert.equal(liste[0]?.belegt, false);
  assert.match(liste[0]?.zeile ?? "", /LEER/);
  assert.equal(liste[2]?.belegt, true);
  assert.equal(liste[2]?.name, "HANZO");
  assert.match(liste[2]?.zeile ?? "", /1234 GOLD/);
  assert.match(liste[2]?.zeile ?? "", /KYOTO/, "die Stadt steht mit Namen da");
});

test("Loeschen macht den Platz wieder frei", () => {
  speicher.clear();
  schreiben(3, { name: "A", held: held(), weltplatz: { spalte: 0, zeile: 0 }, stadt: null });
  assert.ok(lesen(3));
  loeschen(3);
  assert.equal(lesen(3), null);
});

test("Geladen wird in den vorhandenen Helden hinein", () => {
  // Ueberall im Spiel liegen Verweise auf den Helden. Wuerde man ihn
  // austauschen, zeigten sie ins Leere.
  const laufend = held();
  const alteWaren = laufend.waren;
  const gespeichert = held();
  gespeichert.gold = 42;
  gespeichert.waren[9] = 3;
  gespeichert.spalte = 55;
  uebertragen(laufend, gespeichert);
  assert.equal(laufend.gold, 42);
  assert.equal(laufend.spalte, 55);
  assert.equal(laufend.waren[9], 3);
  assert.equal(laufend.waren, alteWaren, "dasselbe Feld, neu gefuellt");
});

test("Ein alter Stand ohne neue Felder laesst sie stehen", () => {
  const laufend = held();
  laufend.widerstand = 7;
  const alt = held() as unknown as Record<string, unknown>;
  delete alt["widerstand"];
  uebertragen(laufend, alt as unknown as Charakter);
  assert.equal(laufend.widerstand, 7, "was der Stand nicht kennt, bleibt");
});

test("Das Standmenue waehlt, speichert und loescht", () => {
  speicher.clear();
  const m = new Standmenue();
  m.oeffnen("speichern");
  assert.equal(m.gewaehlt, 0);
  m.taste("s");
  assert.equal(m.gewaehlt, 1);
  m.taste("w");
  m.taste("w");
  assert.equal(m.gewaehlt, PLAETZE - 1, "ueber den Rand hinaus laeuft es um");
  m.gewaehlt = 0;

  // Enter fragt nach dem Namen.
  assert.deepEqual(m.taste("Enter"), { art: "nichts" });
  assert.equal(m.name, "");
  m.taste("a");
  m.taste("b");
  assert.equal(m.name, "AB", "Namen stehen in Grossbuchstaben");
  m.taste("Backspace");
  assert.equal(m.name, "A");
  // Der Name muß in der Wirkung mitreisen: Beim Enter wird er im Menü
  // gelöscht, und ein Aufrufer, der ihn danach abholen wollte, fände
  // nichts mehr vor.
  assert.deepEqual(m.taste("Enter"), { art: "speichern", platz: 0, name: "A" });
  assert.equal(m.name, null, "die Eingabe ist beendet");

  // Auch auf einem belegten Platz speichert Enter — es ueberschreibt, und
  // der vorhandene Name steht schon in der Eingabe.
  schreiben(0, { name: "A", held: held(), weltplatz: { spalte: 0, zeile: 0 }, stadt: null });
  assert.deepEqual(m.taste("Enter"), { art: "nichts" });
  assert.equal(m.name, "A", "der Name des Platzes steht zum Aendern bereit");
  m.taste("Escape");

  // Loeschen will bestaetigt werden.
  m.taste("x");
  assert.equal(m.fragtLoeschen, true);
  assert.match(m.zeilen().join("\n"), /LÖSCHEN\? J\/N/);
  assert.deepEqual(m.taste("j"), { art: "loeschen", platz: 0 });
});

test("Zum Laden geoeffnet laedt Enter und ueberschreibt nichts", () => {
  speicher.clear();
  const m = new Standmenue();
  m.oeffnen("laden");
  // Der leere Platz sagt es, statt stillschweigend das Speichern zu beginnen.
  assert.deepEqual(m.taste("Enter"), { art: "meldung", text: "DER PLATZ IST LEER." });
  assert.equal(m.name, null, "nichts wird getippt");

  schreiben(1, { name: "B", held: held(), weltplatz: { spalte: 0, zeile: 0 }, stadt: null });
  m.gewaehlt = 1;
  assert.deepEqual(m.taste("Enter"), { art: "laden", platz: 1 });
  assert.match(m.titel(), /LADEN/);
  assert.match(m.fuss(), /ENTER LÄDT/);
});

test("Der Zweck steht im Titel und in der Fusszeile", () => {
  speicher.clear();
  const m = new Standmenue();
  m.oeffnen("speichern");
  assert.equal(m.titel(), "SPIEL SPEICHERN");
  assert.match(m.fuss(), /ENTER SPEICHERT/);
  m.oeffnen("laden");
  assert.equal(m.titel(), "SPIEL LADEN");
});

test("Auf einem leeren Platz loescht X nichts", () => {
  speicher.clear();
  const m = new Standmenue();
  m.oeffnen("speichern");
  assert.deepEqual(m.taste("x"), { art: "nichts" });
  assert.equal(m.fragtLoeschen, false);
});

test("Die Zeilen des Standfensters passen ins Fenster", () => {
  speicher.clear();
  schreiben(0, { name: "EIN SEHR LANGER NAME", held: held(),
    weltplatz: { spalte: 0, zeile: 0 }, stadt: 12 });
  const m = new Standmenue();
  m.oeffnen("speichern");
  for (const z of m.zeilen((nr) => `STADT MIT LANGEM NAMEN ${nr}`)) {
    assert.ok(z.length <= TEXTSPALTEN,
      `"${z}" ist ${z.length} Zeichen, erlaubt sind ${TEXTSPALTEN}`);
  }
  assert.ok(fensterzeilen({ titel: "T", zeilen: m.zeilen(), fuss: m.fuss() }) <= 13,
    "dreizehn Zeilen passen ins Kartenfenster");
  // Titel und Fusszeile stehen in derselben Breite wie die Liste.
  for (const zweck of ["speichern", "laden"] as const) {
    m.oeffnen(zweck);
    assert.ok(m.fuss().length <= TEXTSPALTEN,
      `"${m.fuss()}" ist ${m.fuss().length} Zeichen`);
    assert.ok(m.titel().length <= TEXTSPALTEN);
  }
});

test("Gespeichert wird nicht im Kampf und nicht in Mokuteki", () => {
  assert.equal(speichersperre(false, null), null, "auf der Weltkarte geht es");
  assert.equal(speichersperre(false, 12), null, "in einer gewoehnlichen Stadt auch");
  assert.match(String(speichersperre(true, null)), /IM KAMPF/);
  assert.match(String(speichersperre(false, MOKUTEKI)), /MOKUTEKI/);
  // Im Kampf in Mokuteki: Der Kampf wird zuerst geprueft, wie im Original.
  assert.match(String(speichersperre(true, MOKUTEKI)), /IM KAMPF/);
  assert.equal(MOKUTEKI, 38, "CMP #38 ; MOKUTEKI in SAVEGAME");
  // Die Rolle bricht nicht um: Was zu lang ist, faellt hinten ab.
  for (const fall of [speichersperre(true, null), speichersperre(false, MOKUTEKI)]) {
    for (const z of fall ?? []) {
      assert.ok(z.length <= ROLLE_SPALTEN,
        `"${z}" ist ${z.length} Zeichen, die Rolle fasst ${ROLLE_SPALTEN}`);
    }
  }
});

test("Das Programm-Menue traegt die Eintraege des Originals", () => {
  // `ICON7TXT`: SPIEL SPEICHERN, SPIEL VERLASSEN, PAUSE — das Verlassen ist
  // durch das Laden ersetzt (E-021).
  assert.deepEqual([...ICON7_MENUE], ["SPIEL SPEICHERN", "SPIEL LADEN", "PAUSE"]);
  for (const e of ICON7_MENUE) {
    assert.ok(e.length <= ROLLE_SPALTEN, `"${e}" passt nicht in die Rolle`);
  }
});

test("Der Zeiger steht beim gewaehlten Platz", () => {
  speicher.clear();
  const m = new Standmenue();
  m.oeffnen("laden");
  m.gewaehlt = 2;
  const zeilen = m.zeilen();
  assert.ok(zeilen[2]?.startsWith(">"), "der dritte Platz ist gewaehlt");
  assert.ok(zeilen[0]?.startsWith(" "), "die anderen nicht");
});

test("Umbrechen haelt die Breite ein, auch bei einem Wort ohne Luecke", () => {
  const lang = "A".repeat(TEXTSPALTEN * 2 + 5);
  for (const z of umbrechen(`KURZ ${lang} ENDE`)) {
    assert.ok(z.length <= TEXTSPALTEN, `"${z.slice(0, 12)}…" ist zu lang`);
  }
  assert.deepEqual(umbrechen("EINS ZWEI DREI", 9), ["EINS ZWEI", "DREI"]);
});

test("Die Zeitangabe bleibt kurz, und Unsinn ergibt nichts", () => {
  assert.match(zeitkurz("2026-12-26T09:05:00"), /^26\.12 \d\d:05$/);
  assert.equal(zeitkurz("2026-12-26T09:05:00").length, 11, "elf Zeichen, nicht mehr");
  assert.equal(zeitkurz("keine zeit"), "");
});
