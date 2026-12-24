/**
 * Prüft den Bildschirmaufbau gegen das Original.
 *
 * Die Zahlen stammen aus drei Quellen, die sich decken: den Rasterzeilen in
 * `INTERRUPTS.asm`, dem Blatt `Datenverteilung PseudoVICS.TIF` und der
 * Ausmessung von `Referenzen/Bilder/Nippon_akuji.png`.
 * Siehe Dokumentation/Bedienung.md, „Der Bildschirmaufbau, vermessen".
 */
import assert from "node:assert/strict";
import test from "node:test";

import {
  BILD_BREITE, BILD_HOEHE, FENSTER_HOEHE, FENSTER_SPALTEN, FENSTER_ZEILEN,
  FIGUR_SPALTE, FIGUR_ZEILE, KACHEL, LEISTE_OBEN, STATUS_HOEHE, STATUS_OBEN,
} from "../src/typen";

/** Die erste sichtbare Bildzeile des C64 bei 25 Textzeilen. */
const ERSTE_RASTERZEILE = 51;

test("Der Bildschirm ist der des C64", () => {
  assert.equal(BILD_BREITE, 320);
  assert.equal(BILD_HOEHE, 200);
});

test("Das Kartenfenster endet, wo der Rasterinterrupt umschaltet", () => {
  // IRQSET setzt IRQWERT = 157 als zweite Rasterzeile.
  assert.equal(157 - ERSTE_RASTERZEILE, 106);
  // PseudoVICS: 13 Textzeilen zu 8 Punkten.
  assert.equal(13 * 8, 104);
  assert.equal(FENSTER_HOEHE, 104, "so viel ist vom Kartenfenster zu sehen");
});

test("Sechs volle Kachelreihen und eine angeschnittene", () => {
  assert.equal(Math.floor(FENSTER_HOEHE / KACHEL), 6, "volle Reihen");
  assert.equal(FENSTER_HOEHE % KACHEL, 8, "von der siebten bleiben 8 Punkte");
  assert.equal(FENSTER_ZEILEN, 7, "gezeichnet werden sieben, geclippt wird bei 104");
  assert.ok(FENSTER_ZEILEN * KACHEL > FENSTER_HOEHE,
    "die letzte Reihe ragt über und muss beschnitten werden");
});

test("Die Breite geht glatt auf", () => {
  assert.equal(FENSTER_SPALTEN * KACHEL, BILD_BREITE);
});

test("Die Figur steht, wo ATTACKSPA und ATTACKZEI sie hinsetzen", () => {
  // Beide zählen in halben Feldern: 18 und 6.
  assert.equal(FIGUR_SPALTE, 18 / 2);
  assert.equal(FIGUR_ZEILE, 6 / 2);
  // Und sie muss ins sichtbare Fenster passen.
  assert.ok(FIGUR_ZEILE * KACHEL < FENSTER_HOEHE, "Figur liegt im Fenster");
  assert.ok(FIGUR_SPALTE < FENSTER_SPALTEN);
});

test("Statusbereich und Symbolleiste schliessen bündig an", () => {
  // Ausgemessen: Schriftrolle 124..171, Symbole ab 172.
  assert.equal(STATUS_OBEN, 124);
  assert.equal(STATUS_OBEN + STATUS_HOEHE, LEISTE_OBEN, "keine Lücke, kein Überlapp");
  assert.equal(LEISTE_OBEN, 172);
  // Die dritte Rasterzeile ist 221, also Bildzeile 170 — dort schaltet der
  // Iconbereich an; die Symbole selbst beginnen zwei Punkte darunter.
  assert.equal(221 - ERSTE_RASTERZEILE, 170);
  assert.ok(LEISTE_OBEN >= 170 && LEISTE_OBEN < 176);
  assert.ok(LEISTE_OBEN < BILD_HOEHE);
});

test("Zwischen Karte und Schriftrolle bleibt ein schwarzer Streifen", () => {
  // Im Original sind das 20 Punkte — die Karte hört vor dem Textfeld auf.
  assert.equal(STATUS_OBEN - FENSTER_HOEHE, 20);
});

test("Die Ausrüstungsfigur ist 24 × 48 wie im Original", async () => {
  const { readFileSync } = await import("node:fs");
  const { fileURLToPath } = await import("node:url");
  const { dirname, join } = await import("node:path");
  const hier = dirname(fileURLToPath(import.meta.url));
  const daten = join(hier, "..", "public", "daten");

  // PNG-Kopf: Breite und Höhe stehen als zwei 32-Bit-Zahlen ab Versatz 16.
  const png = readFileSync(join(daten, "ausruestung.png"));
  const breite = png.readUInt32BE(16);
  const hoehe = png.readUInt32BE(20);

  const welt = JSON.parse(readFileSync(join(daten, "welt.json"), "utf8")) as
    { ansichtBreite: number; ansichtHoehe: number };

  // Im Foto gemessen: die Figur ist 48 Punkte hoch. Ein C64-Sprite ist
  // 24 breit — die fünf Teile liegen versetzt übereinander, nicht gestapelt
  // (5 × 21 wären 105, gleichmäßig versetzt um 9 wären es 57).
  assert.equal(hoehe, 48, "Figurhöhe wie im Original");
  assert.equal(welt.ansichtHoehe, hoehe, "welt.json nennt dieselbe Höhe");
  assert.equal(welt.ansichtBreite, 24, "ein Sprite breit");
  assert.equal(breite, 5 * welt.ansichtBreite, "fünf Ausrüstungsgruppen");

  // Sie muss zwischen Kartenfenster und Symbolleiste passen.
  assert.ok(LEISTE_OBEN - hoehe >= FENSTER_HOEHE - 12,
    "die Figur ragt höchstens wenig in den schwarzen Streifen");
});
