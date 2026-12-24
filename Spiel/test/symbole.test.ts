/**
 * Prüft die Verfügbarkeit der Befehlssymbole gegen `ICONCHK` in NIPPON.asm.
 * Siehe Dokumentation/Bedienung.md, „Wann welches Symbol verfügbar ist".
 */
import assert from "node:assert/strict";
import test from "node:test";

import {
  dreierfenster, naechstes, verfuegbar, verfuegbare, type Symbollage,
} from "../src/symbole";

/** Ein neuer Charakter auf der Weltkarte: alles aus, nichts im Gepäck. */
const START: Symbollage = { inStadt: false };

test("Sieben Symbole ruehrt ICONCHK nie an", () => {
  // Gehen, Ausrüstung, Status, Programm, Essen, Suchen, Schlafen.
  for (const nr of [2, 4, 5, 7, 12, 17, 18]) {
    assert.ok(verfuegbar(nr, START), `${nr} auf der Weltkarte`);
    assert.ok(verfuegbar(nr, { ...START, inStadt: true }), `${nr} in der Stadt`);
  }
});

test("Beim Spielbeginn sind acht Symbole verfuegbar", () => {
  // Angreifen (MAPFLG=0) und die sieben immer verfügbaren.
  assert.deepEqual(verfuegbare(START), [1, 2, 4, 5, 7, 12, 17, 18]);
});

test("Angreifen und Sprechen schliessen einander aus", () => {
  // MAPFLG: Angreifen nur auf der Weltkarte, Sprechen nur in der Stadt.
  assert.ok(verfuegbar(1, START) && !verfuegbar(3, START));
  const stadt = { ...START, inStadt: true };
  assert.ok(!verfuegbar(1, stadt) && verfuegbar(3, stadt));
  // In der Stadt kommen Sprechen und Gold sammeln hinzu, Angreifen faellt weg.
  assert.deepEqual(verfuegbare(stadt), [2, 3, 4, 5, 7, 12, 14, 17, 18]);
});

test("Die uebrigen Symbole haengen je an ihrer Bedingung", () => {
  const prüfe = (nr: number, lage: Partial<Symbollage>) => {
    assert.ok(!verfuegbar(nr, START), `${nr} ist anfangs gesperrt`);
    assert.ok(verfuegbar(nr, { ...START, ...lage }), `${nr} schaltet frei`);
  };
  prüfe(6, { weihrauch: true });                 // INCENSE
  prüfe(8, { spruchArtefakt: true });            // ARTEFAKTS+1 Bit 0
  prüfe(9, { magieGelernt: true });              // MSENSEI
  prüfe(11, { teleportArtefakt: true });         // ARTEFAKTS Bit 7
  prüfe(13, { infravision: true });              // INFRA
  prüfe(15, { uhr: true });                      // UHR
  prüfe(16, { artefakteBenutzbar: true });       // ARTEFAKTS unteres Nibble
  prüfe(19, { verstecken: true });               // HIDE
  prüfe(20, { schluessel: true, inStadt: true });
});

test("Schwimmen braucht Wasser, keine fremde Gestalt und Schwimmfaehigkeit", () => {
  const kann = { ...START, schwimmfaehig: true, imWasser: true };
  assert.ok(verfuegbar(10, kann));
  assert.ok(!verfuegbar(10, { ...kann, gestalt: true }), "nicht in fremder Gestalt");
  assert.ok(!verfuegbar(10, { ...kann, imWasser: false }), "nur im Wasser");
  assert.ok(!verfuegbar(10, { ...kann, schwimmfaehig: false }));
});

test("Verstecken geht nicht in fremder Gestalt und nicht im Kampf", () => {
  const kann = { ...START, verstecken: true };
  assert.ok(verfuegbar(19, kann));
  assert.ok(!verfuegbar(19, { ...kann, gestalt: true }));
  assert.ok(!verfuegbar(19, { ...kann, imKampf: true }));
});

test("Teleport und Oeffnen haengen zusaetzlich am Ort", () => {
  const t = { ...START, teleportArtefakt: true };
  assert.ok(verfuegbar(11, t), "Teleport auf der Weltkarte");
  assert.ok(!verfuegbar(11, { ...t, inStadt: true }), "nicht in der Stadt");
  const k = { ...START, schluessel: true };
  assert.ok(!verfuegbar(20, k), "Öffnen nicht auf der Weltkarte");
  assert.ok(verfuegbar(20, { ...k, inStadt: true }));
});

test("NEXTICON ueberspringt gesperrte Symbole, zyklisch", () => {
  // Beim Start sind 1,2,4,5,7,12,17,18 frei: nach 2 kommt 4, nicht 3.
  assert.equal(naechstes(2, 1, START), 4);
  assert.equal(naechstes(18, 1, START), 1, "hinter dem letzten geht es vorn weiter");
  assert.equal(naechstes(1, -1, START), 18);
  assert.equal(naechstes(4, -1, START), 2);
});

test("Die drei Kaesten zeigen Vorgaenger, Gewaehltes und Nachfolger", () => {
  assert.deepEqual(dreierfenster(4, START), [2, 4, 5]);
  assert.deepEqual(dreierfenster(1, START), [18, 1, 2], "zyklisch");
  // Alle drei sind verfügbar — das Original blättert nur über solche.
  for (const nr of dreierfenster(12, START)) {
    assert.ok(verfuegbar(nr, START), `${nr} ist verfügbar`);
  }
});

test("Blaettern kommt nach einem Umlauf wieder an", () => {
  // So blaettert der Iconmodus (E-014): d und a rufen NEXTICON1 in die eine
  // oder andere Richtung. Nach so vielen Schritten, wie Symbole verfuegbar
  // sind, muss man wieder beim Ausgangssymbol stehen.
  const lage: Symbollage = { inStadt: false };
  const wieviele = verfuegbare(lage).length;
  assert.equal(wieviele, 8, "beim Start sind es acht");

  let nr = 2;                       // Gehen, das Startsymbol
  const gesehen: number[] = [];
  for (let i = 0; i < wieviele; i++) {
    nr = naechstes(nr, 1, lage);
    gesehen.push(nr);
  }
  assert.equal(nr, 2, "nach einem Umlauf wieder am Anfang");
  assert.deepEqual([...new Set(gesehen)].sort((a, b) => a - b),
    verfuegbare(lage), "und jedes verfuegbare Symbol genau einmal gesehen");

  // Rueckwaerts dasselbe.
  for (let i = 0; i < wieviele; i++) nr = naechstes(nr, -1, lage);
  assert.equal(nr, 2, "auch rueckwaerts");
});
