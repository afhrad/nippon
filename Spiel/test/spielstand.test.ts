/**
 * Spielstand und Fenster.
 *
 * `localStorage` gibt es unter Node nicht, also wird er hier nachgebaut —
 * mitsamt der Möglichkeit, daß er überläuft. Genau das soll der Code ja
 * aushalten, ohne das Spiel anzuhalten.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

import {
  FASSUNG, HAUPTMENUE, ICON7_MENUE, inFormat, MOKUTEKI, PLAETZE, Standmenue,
  WILLKOMMEN, ausText, dateiname,
  lesen, loeschen,
  schau, schreiben, speichersperre,
  uebertragen, zeitkurz,
} from "../src/spielstand";
import { TEXTSPALTEN, fensterzeilen, umbrechen } from "../src/fenster";
import {
  ARTEFAKTSCHLUESSEL, KENNTNISNAMEN, SCHADENSNAMEN, SPRUCHSCHLUESSEL,
  WARENNAMEN,
} from "../src/standnamen";
import { WIRKLICH } from "../src/ausruestung";
import { ROLLE_SPALTEN } from "../src/rolle";
import type { Charakter } from "../src/typen";
import { held } from "./helfer";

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
  gespeichert.halbSpalte = 55;
  uebertragen(laufend, gespeichert);
  assert.equal(laufend.gold, 42);
  assert.equal(laufend.halbSpalte, 55);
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
  // Beim Speichern steht unter den fuenf Plaetzen der Dateipunkt, und
  // der Umlauf fuehrt zuerst dorthin.
  assert.equal(m.gewaehlt, PLAETZE, "ueber den Rand hinaus laeuft es um");
  assert.equal(m.aufDatei, true);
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
  // `ICON7TXT`: SPIEL SPEICHERN, SPIEL VERLASSEN, PAUSE. Das Laden kommt
  // hinzu (E-021); das Verlassen ist seit E-029 wieder dabei, weil es
  // der einzige Weg ins Hauptmenue ist, seit ein Neuladen der Seite das
  // Spiel nicht mehr beendet.
  assert.deepEqual([...ICON7_MENUE],
    ["SPIEL SPEICHERN", "SPIEL LADEN", "PAUSE", "SPIEL VERLASSEN"]);
  for (const e of ICON7_MENUE) {
    assert.ok(e.length <= ROLLE_SPALTEN, `"${e}" passt nicht in die Rolle`);
  }
  // Alle drei Eintraege des Originals stehen darin.
  for (const e of ["SPIEL SPEICHERN", "SPIEL VERLASSEN", "PAUSE"]) {
    assert.ok(ICON7_MENUE.includes(e as never), `"${e}" fehlt`);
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

test("Beim Speichern gibt es einen sechsten Eintrag für die Datei", () => {
  const m = new Standmenue();
  m.oeffnen("speichern");
  assert.equal(m.aufDatei, false);
  // Fünfmal abwärts führt vom ersten Platz auf den Dateipunkt.
  for (let i = 0; i < PLAETZE; i++) m.taste("s");
  assert.equal(m.aufDatei, true);
  assert.equal(m.taste("Enter").art, "ausgeben");
});

test("Noch ein Schritt abwärts führt zurück auf den ersten Platz", () => {
  const m = new Standmenue();
  m.oeffnen("speichern");
  for (let i = 0; i <= PLAETZE; i++) m.taste("s");
  assert.equal(m.gewaehlt, 0);
  assert.equal(m.aufDatei, false);
});

test("Beim Laden führt derselbe Punkt herein statt hinaus", () => {
  const m = new Standmenue();
  m.oeffnen("laden");
  for (let i = 0; i < PLAETZE; i++) m.taste("s");
  assert.equal(m.aufDatei, true);
  assert.equal(m.taste("Enter").art, "einlesen");
  assert.ok(m.zeilen().some((z) => z.includes("AUS DATEI LADEN")));
  assert.ok(m.fuss().includes("ÖFFNET"));
});

test("Auf dem Dateipunkt löscht X nichts", () => {
  const m = new Standmenue();
  m.oeffnen("speichern");
  for (let i = 0; i < PLAETZE; i++) m.taste("s");
  assert.equal(m.taste("x").art, "nichts");
  assert.equal(m.fragtLoeschen, false);
});

test("Die Zeile steht im Fenster und trägt den Zeiger", () => {
  const m = new Standmenue();
  m.oeffnen("speichern");
  assert.ok(m.zeilen().some((z) => z.includes("ALS DATEI SICHERN")));
  for (let i = 0; i < PLAETZE; i++) m.taste("s");
  assert.ok(m.zeilen().some((z) => z.startsWith(">") && z.includes("DATEI")));
  assert.ok(m.fuss().includes("HERUNTER"));
});

test("Der Dateiname trägt Ort und Zeitpunkt", () => {
  const z = new Date(2026, 11, 26, 14, 38);
  assert.equal(dateiname("AKUJI", z), "nippon-akuji-20261226-1438.json");
  assert.equal(dateiname("KITA-NO-MACHI", z),
    "nippon-kita-no-machi-20261226-1438.json");
});

test("Ein leerer Name läßt den Dateinamen trotzdem gelten", () => {
  const z = new Date(2026, 0, 2, 9, 5);
  assert.equal(dateiname("", z), "nippon-20260102-0905.json");
  // Umlaute und Zeichen, die in Dateinamen stören, fallen weg.
  assert.equal(dateiname("ÖDE : STADT", z), "nippon-de-stadt-20260102-0905.json");
});

test("Eine fremde Datei ohne Stand wird abgewiesen", () => {
  assert.equal(ausText("das ist kein JSON"), null);
  assert.equal(ausText("[]"), null);
  assert.equal(ausText('{"fassung":1}'), null);
  // Richtige Form, aber falsche Fassung: auch das geht nicht durch.
  assert.equal(ausText(JSON.stringify({ ...probestand(), fassung: 99 })), null);
});

test("Ein eigener Stand übersteht den Weg durch die Datei", () => {
  const roh = JSON.stringify(probestand(), null, 2);
  const zurueck = ausText(roh);
  assert.ok(zurueck, "der Stand muß wiederkommen");
  assert.equal(zurueck.name, "AKUJI");
  assert.equal(zurueck.held.gold, 300);
  assert.deepEqual(zurueck.weltplatz, { spalte: 124, zeile: 156 });
});

test("Ein Stand ohne Waren fällt durch", () => {
  const kaputt = probestand() as Record<string, unknown>;
  (kaputt["held"] as Record<string, unknown>)["waren"] = "keine";
  assert.equal(ausText(JSON.stringify(kaputt)), null);
});

/**
 * Ein Spielstand, wie ihn die Datei trägt.
 *
 * Seit Fassung 3 sind die fünf Zahlenreihen des Charakters darin
 * **benannte Objekte**; `inFormat` übersetzt sie (standnamen.ts).
 */
function probestand() {
  const h = held();
  h.gold = 300;
  return inFormat({
    fassung: FASSUNG,
    zeit: new Date(2026, 11, 26).toISOString(),
    name: "AKUJI",
    held: h,
    weltplatz: { spalte: 124, zeile: 156 },
    stadt: null,
  });
}

test("Der Rückweg aus einer Stadt ist ihre eigene Weltposition", () => {
  // Der Fehler, den dieser Test festhält: `betreten` setzt den Rückweg
  // auf die Heldenposition. Beim Laden steht der Held schon mitten in
  // der Stadt, also wurde der Rückweg zur Stadtkoordinate — und wer die
  // Stadt verließ, stand irgendwo auf der Weltkarte.
  //
  // `main.ts` nimmt jetzt die Weltposition aus den Stadtdaten. Hier wird
  // nachgerechnet, daß die überhaupt da ist und zum Stand paßt.
  const stadt = { nr: 0, weltSpalte: 124, weltZeile: 156 };
  const stand = { ...probestand(), stadt: stadt.nr };
  stand.held.halbSpalte = 21;
  stand.held.halbZeile = 20;
  const zurueck = ausText(JSON.stringify(stand));
  assert.ok(zurueck);
  // Der Held steht in Stadtkoordinaten — die sind viel kleiner als die
  // Weltkarte und taugen als Rückweg nicht.
  assert.equal(zurueck.held.halbSpalte, 21);
  const rueckweg = { spalte: stadt.weltSpalte, zeile: stadt.weltZeile };
  assert.notDeepEqual(rueckweg,
    { spalte: zurueck.held.halbSpalte, zeile: zurueck.held.halbZeile });
  assert.deepEqual(rueckweg, { spalte: 124, zeile: 156 });
});

test("Jede Stadt kennt ihre Weltposition", () => {
  const st = JSON.parse(readFileSync(
    new URL("../public/daten/staedte.json", import.meta.url), "utf8"));
  for (const s of st.staedte) {
    assert.equal(typeof s.weltSpalte, "number", `${s.name} ohne Weltspalte`);
    assert.equal(typeof s.weltZeile, "number", `${s.name} ohne Weltzeile`);
  }
});

test("Das Hauptmenue hat zwei Punkte, in dieser Reihenfolge", () => {
  // `MAINMTXT DAT 'WILLKOMMEN IN NIPPON' / 'ALTES SPIEL' / 'NEUES SPIEL'`
  assert.equal(WILLKOMMEN, "WILLKOMMEN IN NIPPON");
  assert.deepEqual([...HAUPTMENUE], ["ALTES SPIEL", "NEUES SPIEL"]);
  // Die Reihenfolge entscheidet: `LDA PLANICTR / CMP #1 / BNE OLDGAME`
  // laesst Wahl 0 zum alten Spiel durch, Wahl 1 zum neuen.
  assert.equal(HAUPTMENUE[0], "ALTES SPIEL");
  assert.equal(HAUPTMENUE[1], "NEUES SPIEL");
});

test("Vor dem neuen Spiel wird zurueckgefragt", () => {
  // `LDA #20 / JSR NORMTEXT` - Text 20 der Liste NTEXTTXT.
  assert.equal(WIRKLICH, "WOLLT IHR WIRKLICH ?");
});

/**
 * E-037 — die Wesen auf dem Schirm gehören in den Stand.
 *
 * Vorher war ein Neuladen mitten im Kampf ein kostenloser Fluchtweg:
 * Der Held behielt jeden Treffer, die Gegner waren fort.
 */
function probegegner() {
  return [
    { art: 3, spalte: 120, zeile: 150, trefferpunkte: 7, feindlich: true,
      richtung: 2, bild: 0 as const, wartet: 4, schritte: 0 },
    { art: 11, spalte: 118, zeile: 152, trefferpunkte: 2, feindlich: false,
      richtung: 0, bild: 1 as const, wartet: 1, schritte: 0 },
  ];
}

test("Ein Stand darf Gegner und den Kampf mitführen", () => {
  const stand = { ...probestand(),
                  kampf: { imKampf: true, gegner: probegegner() } };
  const zurueck = ausText(JSON.stringify(stand));
  assert.notEqual(zurueck, null);
  assert.equal(zurueck?.kampf?.imKampf, true);
  assert.equal(zurueck?.kampf?.gegner.length, 2);
  assert.equal(zurueck?.kampf?.gegner[0]?.trefferpunkte, 7);
  assert.equal(zurueck?.kampf?.gegner[1]?.feindlich, false);
});

test("Ein Stand ohne Kampfteil bleibt gueltig", () => {
  // Das Kampffeld ist freiwillig: Fehlt es, stand niemand da.
  const zurueck = ausText(JSON.stringify(probestand()));
  assert.notEqual(zurueck, null, "ein Stand ohne Kampf ist gueltig");
  assert.equal(zurueck?.kampf, undefined);
  assert.equal(probestand().fassung, FASSUNG);
});

test("Ein halb verstandener Gegner laesst den ganzen Stand durchfallen", () => {
  const ohneTreffer = probegegner();
  delete (ohneTreffer[0] as Record<string, unknown>)["trefferpunkte"];
  assert.equal(ausText(JSON.stringify(
    { ...probestand(), kampf: { imKampf: true, gegner: ohneTreffer } })), null);
  // Auch der Rahmen muss stimmen.
  assert.equal(ausText(JSON.stringify(
    { ...probestand(), kampf: { imKampf: true } })), null);
  assert.equal(ausText(JSON.stringify(
    { ...probestand(), kampf: { gegner: [] } })), null);
  assert.equal(ausText(JSON.stringify(
    { ...probestand(), kampf: "ja" })), null);
});

// ------------------------------------------- Die benannten Zahlenfelder

/** Die Plätze, die hier geprüft werden — bei ihrem Namen. */
const KATANA_PLATZ = 5;   // Waffenhändler, sechste Klinge
const REIS_PLATZ = 24;    // `FOOD` ist `WAREN+24`
const SCHIFF_PLATZ = 26;  // `SCHIFF_SCHADEN` in dienste.ts
const KAMBAN_NR = 3;      // der vierte Spruch
const FLOETE_NR = 2;      // das dritte Artefakt

test("Die fünf Zahlenfelder stehen benannt in der Datei", () => {
  const h = held();
  h.waren[KATANA_PLATZ] = 1;
  h.waren[REIS_PLATZ] = 12;
  h.schaeden[KATANA_PLATZ] = 2;
  h.schaeden[SCHIFF_PLATZ] = 1;
  h.kenntnisse[KATANA_PLATZ] = 3;
  h.spruchWirkt[KAMBAN_NR] = 40;
  h.artefaktladung[FLOETE_NR] = 7;
  const datei = inFormat({
    fassung: FASSUNG, zeit: "", name: "", held: h,
    weltplatz: { spalte: 0, zeile: 0 }, stadt: null,
  });
  const d = datei.held;
  // Benannt, und was null ist, fehlt ganz.
  assert.deepEqual(d["waren"], { katana: 1, reis: 12 });
  assert.deepEqual(d["schaeden"], { katana: 2, schiff: 1 });
  assert.deepEqual(d["kenntnisse"], { katana: 3 });
  assert.deepEqual(d["spruchWirkt"], { kamban: 40 });
  // `ARTEFSTDT DAT 5,1,10,5,0,0,0,3` — womit der Tag anfängt; die Flöte
  // steht hier auf 7 statt auf 10, weil der Test sie gesetzt hat. Die
  // Plätze 4 bis 6 sind null und fehlen darum.
  assert.deepEqual(d["artefaktladung"], {
    steinVonToshi: 5, perleVonKi: 1, floete: 7, spiegelDerErde: 5,
    kristallkugel: 3,
  });
});

test("Benannt hin und zurück ergibt dieselben Zahlen", () => {
  const h = held();
  // Jeden Platz jedes Feldes mit einem eigenen Wert belegen, damit eine
  // vertauschte Reihenfolge auffiele.
  h.waren.forEach((_, i) => { h.waren[i] = i + 1; });
  h.schaeden.forEach((_, i) => { h.schaeden[i] = i + 2; });
  h.kenntnisse.forEach((_, i) => { h.kenntnisse[i] = (i % 4); });
  h.spruchWirkt.forEach((_, i) => { h.spruchWirkt[i] = i + 3; });
  h.artefaktladung.forEach((_, i) => { h.artefaktladung[i] = i + 4; });
  const stand = {
    fassung: FASSUNG, zeit: "", name: "", held: h,
    weltplatz: { spalte: 0, zeile: 0 }, stadt: null,
  };
  const zurueck = ausText(JSON.stringify(inFormat(stand)));
  assert.ok(zurueck);
  assert.deepEqual(zurueck.held.waren, h.waren);
  assert.deepEqual(zurueck.held.schaeden, h.schaeden);
  assert.deepEqual(zurueck.held.kenntnisse, h.kenntnisse);
  assert.deepEqual(zurueck.held.spruchWirkt, h.spruchWirkt);
  assert.deepEqual(zurueck.held.artefaktladung, h.artefaktladung);
});

test("Die Namenslisten sind vollzählig und eindeutig", () => {
  const h = held();
  for (const [namen, feld] of [
    [WARENNAMEN, h.waren], [SCHADENSNAMEN, h.schaeden],
    [KENNTNISNAMEN, h.kenntnisse], [SPRUCHSCHLUESSEL, h.spruchWirkt],
    [ARTEFAKTSCHLUESSEL, h.artefaktladung],
  ] as [readonly string[], number[]][]) {
    assert.equal(namen.length, feld.length, "ein Name je Platz");
    assert.equal(new Set(namen).size, namen.length, "keine Dubletten");
    for (const n of namen) assert.match(n, /^[a-zA-Z][a-zA-Z0-9]*$/);
  }
});

test("Ein unbekannter Name läßt den Stand durchfallen", () => {
  // Ein Stand wird von Hand geändert: Ein Tippfehler soll auffallen,
  // statt stillschweigend verlorenzugehen.
  for (const kaputt of [
    { katanaa: 1 },          // vertippt
    { Katana: 1 },           // falsche Schreibung
    { katana: "eins" },      // keine Zahl
    { katana: 1, nixda: 2 }, // einer stimmt, einer nicht
    [1, 2, 3],               // das alte Format
  ]) {
    const d = probestand();
    (d.held as Record<string, unknown>)["waren"] = kaputt;
    assert.equal(ausText(JSON.stringify(d)), null,
                 `${JSON.stringify(kaputt)} muß durchfallen`);
  }
  // Und ein leeres Objekt ist in Ordnung: dann hat man nichts.
  const leer = probestand();
  (leer.held as Record<string, unknown>)["waren"] = {};
  assert.notEqual(ausText(JSON.stringify(leer)), null);
});
