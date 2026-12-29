import test from "node:test";
import assert from "node:assert/strict";
import { Admin, istFreischalter } from "../src/admin";

/**
 * Das Testmenü gehört nicht zum Original — hier wird nur geprüft, daß es
 * sich erwartbar verhält und dem Spiel nicht in die Quere kommt.
 */

const HIER = { spalte: 10, zeile: 20, stadt: null };

test("Der Tastengriff oeffnet und schliesst das Menue", () => {
  const a = new Admin();
  assert.equal(a.offen, false);
  assert.equal(a.taste("x"), null, "geschlossen laesst andere Tasten durch");
  assert.equal(a.taste("c"), null, "auch C macht nichts mehr auf");

  assert.equal(a.umschalten(), true);
  assert.equal(a.offen, true);
  assert.equal(a.benutzt, true);

  assert.equal(a.umschalten(), false);
  assert.equal(a.offen, false);
  assert.equal(a.benutzt, true, "einmal benutzt bleibt benutzt");
});

test("Esc schliesst, C nicht mehr", () => {
  const a = new Admin();
  a.umschalten();
  assert.deepEqual(a.taste("c"), { art: "nichts" }, "wird nur geschluckt");
  assert.equal(a.offen, true, "und schliesst nicht");
  assert.deepEqual(a.taste("Escape"), { art: "nichts" });
  assert.equal(a.offen, false);
});

test("Das offene Menue zieht alle Tasten an sich", () => {
  const a = new Admin();
  a.umschalten();
  // Sonst wuerde "5" das fuenfte Symbol waehlen und "w" losmarschieren.
  assert.notEqual(a.taste("w"), null);
  assert.notEqual(a.taste("Enter"), null);
  assert.notEqual(a.taste("ArrowUp"), null);
});

test("Escape schliesst ebenfalls", () => {
  const a = new Admin();
  a.umschalten();
  a.taste("Escape");
  assert.equal(a.offen, false);
});

test("Kollisionen und Schattierung schalten um", () => {
  const a = new Admin();
  assert.equal(a.kollisionen, true, "im Spiel sind sie an");
  assert.equal(a.schattierung, true);
  a.umschalten();
  a.taste("1");
  assert.equal(a.kollisionen, false);
  a.taste("2");
  assert.equal(a.schattierung, false);
  a.taste("1");
  assert.equal(a.kollisionen, true);
});

test("Tag und Nacht gehen im Kreis und melden sich", () => {
  const a = new Admin();
  a.umschalten();
  assert.equal(a.zeit, "uhr");
  assert.equal(a.nachtErzwungen(), null, "die Uhr entscheidet");

  assert.deepEqual(a.taste("3"), { art: "zeit", lage: "tag" });
  assert.equal(a.nachtErzwungen(), false);

  assert.deepEqual(a.taste("3"), { art: "zeit", lage: "nacht" });
  assert.equal(a.nachtErzwungen(), true);

  assert.deepEqual(a.taste("3"), { art: "zeit", lage: "uhr" });
  assert.equal(a.nachtErzwungen(), null);
});

test("Position setzen nimmt zwei Zahlen und springt", () => {
  const a = new Admin();
  a.umschalten();
  a.taste("4");
  assert.equal(a.eingabe?.feld, "spalte");

  for (const z of "123") a.taste(z);
  assert.equal(a.eingabe?.text, "123");
  assert.deepEqual(a.taste("Enter"), { art: "nichts" });
  assert.equal(a.eingabe?.feld, "zeile", "jetzt die Zeile");
  assert.equal(a.eingabe?.spalte, 123, "die Spalte ist gemerkt");

  for (const z of "45") a.taste(z);
  assert.deepEqual(a.taste("Enter"), { art: "springen", spalte: 123, zeile: 45 });
  assert.equal(a.eingabe, null);
  assert.equal(a.offen, false, "nach dem Sprung ist das Menue zu");
});

test("Backspace loescht, Escape bricht die Eingabe ab", () => {
  const a = new Admin();
  a.umschalten();
  a.taste("4");
  for (const z of "123") a.taste(z);
  a.taste("Backspace");
  assert.equal(a.eingabe?.text, "12");

  a.taste("Escape");
  assert.equal(a.eingabe, null, "Eingabe abgebrochen");
  assert.equal(a.offen, true, "das Menue bleibt aber offen");
});

test("Eine leere Eingabe springt nicht", () => {
  const a = new Admin();
  a.umschalten();
  a.taste("4");
  const w = a.taste("Enter");
  assert.deepEqual(w, { art: "meldung", text: "KEINE ZAHL." });
  assert.equal(a.eingabe, null);
});

test("Die Eingabe nimmt hoechstens vier Ziffern", () => {
  const a = new Admin();
  a.umschalten();
  a.taste("4");
  for (const z of "1234567") a.taste(z);
  assert.equal(a.eingabe?.text, "1234");
});

test("Buchstaben stoeren die Zifferneingabe nicht", () => {
  const a = new Admin();
  a.umschalten();
  a.taste("4");
  a.taste("1");
  a.taste("w");
  a.taste("2");
  assert.equal(a.eingabe?.text, "12");
});

test("Start merken und vergessen melden sich", () => {
  const a = new Admin();
  a.umschalten();
  assert.deepEqual(a.taste("5"), { art: "startMerken" });
  assert.deepEqual(a.taste("6"), { art: "startVergessen" });
});

test("Die Menuezeilen zeigen den Zustand", () => {
  const a = new Admin();
  a.umschalten();
  const aus = a.zeilen(HIER, null, 0).join("\n");
  assert.match(aus, /KOLLISIONEN\s+AN/);
  assert.match(aus, /NACH DER UHR/);
  assert.match(aus, /NICHTS GEMERKT/);
  assert.match(aus, /10\/20/, "die jetzige Stelle steht da");

  a.taste("1");
  a.taste("3");
  const aus2 = a.zeilen(HIER, { spalte: 7, zeile: 8, stadt: 3 }, 0).join("\n");
  assert.match(aus2, /KOLLISIONEN\s+AUS/);
  assert.match(aus2, /TAG/);
  assert.match(aus2, /STADT 3 7\/8/);
});

test("Waehrend der Eingabe zeigen die Zeilen die Eingabe", () => {
  const a = new Admin();
  a.umschalten();
  a.taste("4");
  a.taste("9");
  const aus = a.zeilen(HIER, null, 0).join("\n");
  assert.match(aus, /POSITION SETZEN/);
  assert.match(aus, /SPALTE:\s+9</);
});

test("Das Testmenü setzt die Zahl der Sklaven", () => {
  const a = new Admin();
  a.umschalten();
  a.taste("8");
  assert.match(a.zeilen(HIER, null, 0).join("\n"), /SKLAVEN/);
  a.taste("3");
  const w = a.taste("Enter");
  assert.deepEqual(w, { art: "sklaven", anzahl: 3 });
  assert.equal(a.offen, false, "das Menü schließt sich danach");
});

test("Das Menü zeigt, wie viele Sklaven man hat", () => {
  const a = new Admin();
  a.umschalten();
  assert.match(a.zeilen(HIER, null, 2).join("\n"),
               /8 SKLAVEN \(2\)/);
});

test("Ohne den Tastengriff gibt es kein Testmenue", () => {
  const zu = new Admin();
  assert.equal(zu.taste("c"), null, "C tut nichts");
  assert.equal(zu.taste("C"), null);
  assert.equal(zu.offen, false);
  // Auch sonst zieht es keine Taste an sich.
  assert.equal(zu.taste("1"), null);
  assert.equal(zu.faengtTasten, false);
  assert.equal(zu.benutzt, false, "und das Fenster nach innen bleibt zu");
});

test("Option-# und Strg-# machen das Menue auf", () => {
  // Mac: die Wahltaste macht aus der Raute ein anderes Zeichen, die
  // Lage der Taste bleibt `Backslash`.
  assert.equal(istFreischalter({ code: "Backslash", key: "\u2018",
                                 altKey: true }), true);
  // Windows: Strg laesst das Zeichen stehen.
  assert.equal(istFreischalter({ code: "Backslash", key: "#",
                                 ctrlKey: true }), true);
  // Amerikanische Tastatur: die Raute liegt ueber der Drei.
  assert.equal(istFreischalter({ code: "Digit3", key: "#",
                                 ctrlKey: true }), true);
});

test("Ohne Beitaste oder mit der Befehlstaste tut sich nichts", () => {
  assert.equal(istFreischalter({ code: "Backslash", key: "#" }), false);
  assert.equal(istFreischalter({ code: "Backslash", key: "#",
                                 altKey: true, metaKey: true }), false);
  // Eine andere Taste mit derselben Beitaste geht das Menue nichts an.
  assert.equal(istFreischalter({ code: "KeyC", key: "c", altKey: true }),
               false);
  assert.equal(istFreischalter({ code: "Slash", key: "-", ctrlKey: true }),
               false);
});

test("Beim Zumachen verfaellt eine halbfertige Eingabe", () => {
  const a = new Admin();
  a.umschalten();
  a.taste("4");                       // eine Zahleneingabe beginnen
  assert.notEqual(a.eingabe, null);
  assert.equal(a.umschalten(), false);
  assert.equal(a.offen, false);
  assert.equal(a.eingabe, null, "die halbfertige Eingabe faellt mit");
  assert.equal(a.taste("1"), null, "und zu heisst zu");
});

test("Der Schalter fuer die Angriffe", () => {
  const a = new Admin();
  a.umschalten();
  assert.equal(a.angriffe, true, "zu Anfang greifen sie an");
  a.taste("a");
  assert.equal(a.angriffe, false);
  a.taste("A");
  assert.equal(a.angriffe, true, "und zurueck");
});

test("F schaltet das Fernsehbild um (E-039)", () => {
  const a = new Admin();
  a.umschalten();
  assert.equal(a.fernsehbild, false, "aus, bis jemand es einschaltet");
  assert.deepEqual(a.taste("f"), { art: "fernsehbild" });
  assert.equal(a.fernsehbild, true);
  assert.deepEqual(a.taste("F"), { art: "fernsehbild" });
  assert.equal(a.fernsehbild, false);
  // Und es steht im Menue, mit seinem Stand.
  a.taste("f");
  assert.match(a.zeilen(HIER, null, 0).join("\n"), /F FERNSEHBILD\s+AN/);
});
