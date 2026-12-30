/**
 * Wo ein Sprite auf seiner Kachel sitzt.
 *
 * Ein Sprite ist 24 × 21 Punkte groß, eine Kachel 16 × 16 — das Bild muß
 * also irgendwo in der Kachel ausgerichtet werden. Das Original tut das
 * für die Figur anders als für alle anderen, und zwar aus einem Grund,
 * den man den Bildern ansieht.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  FIGUR_VERSATZ_X, FIGUR_VERSATZ_Y, SPRITE_VERSATZ_X, SPRITE_VERSATZ_Y,
} from "../src/bild";
import { FIGUR_SPALTE, FIGUR_ZEILE } from "../src/typen";

/** `SEPOSDTXL DAT 12,28,44,...` — die Spritespalten, in Sechzehnerschritten. */
const SEPOSDTXL = (i: number) => 12 + 16 * i;
/** `SEPOSDTY DAT 19,35,51,...` — dasselbe senkrecht. */
const SEPOSDTY = (i: number) => 19 + 16 * i;
/** Die Bildkante in Spritekoordinaten (E-019, `spritesatz()`). */
const SPRITE_X0 = 24, SPRITE_Y0 = 54;
/** `SPRORIGIN` setzt den Ursprung eine Kachel links und zwei darüber. */
const URSPRUNG_SPALTE = 1, URSPRUNG_ZEILE = 2;

/** Wo ein Gegner auf Fensterkachel (s, z) sein Sprite bekommt. */
function gegnersprite(s: number, z: number): [number, number] {
  return [SEPOSDTXL(s + URSPRUNG_SPALTE) - SPRITE_X0,
          SEPOSDTY(z + URSPRUNG_ZEILE) - SPRITE_Y0];
}

test("SEPOSDTY trifft unseren senkrechten Versatz auf den Punkt", () => {
  const [, z] = gegnersprite(0, 0);
  assert.equal(z, SPRITE_VERSATZ_Y);
});

test("Waagerecht sagt SEPOSDTXL acht Punkte mehr — offene Frage A42", () => {
  // Senkrecht stimmt die Tabelle mit unserer Zeichnung überein,
  // waagerecht nicht: sie setzt das Sprite acht Punkte weiter rechts.
  // Die Gegnerbilder füllen ihr Sprite mittig aus, also sitzen sie bei
  // uns mittig auf der Kachel und bei der Tabelle halb daneben. Woher
  // die acht Punkte kommen, ist ungeklärt — siehe Offene-Fragen.md.
  const [x] = gegnersprite(0, 0);
  assert.equal(x - SPRITE_VERSATZ_X, 8);
});

test("Die Figur sitzt drei Punkte weiter rechts und tiefer als ein Gegner", () => {
  // `SETPLRSPR LDA #175 / STA V1+3` und `LDA #102 / STA V1+4`.
  const PLR_X = 175, PLR_Y = 102;
  const [gx, gy] = gegnersprite(FIGUR_SPALTE, FIGUR_ZEILE);
  assert.equal(PLR_X - SPRITE_X0 - gx, 3, "drei Punkte nach rechts");
  assert.equal(PLR_Y - SPRITE_Y0 - gy, 3, "drei Punkte nach unten");
  assert.equal(FIGUR_VERSATZ_X - SPRITE_VERSATZ_X, 3);
  assert.equal(FIGUR_VERSATZ_Y - SPRITE_VERSATZ_Y, 3);
});

test("Die drei Punkte rücken das Bild der Figur in die Mitte ihrer Kachel", () => {
  // Das Bild der Figur füllt nur die Spalten 0 bis 17 ihres 24 Punkte
  // breiten Sprites (gemessen in `figur.png`), liegt also drei Punkte
  // links aus der Mitte. Mit dem Versatz steht es mittig auf der Kachel.
  const BILD_LINKS = 0, BILD_RECHTS = 17, KACHEL = 16;
  const mitteBild = FIGUR_VERSATZ_X + (BILD_LINKS + BILD_RECHTS + 1) / 2;
  assert.equal(mitteBild, KACHEL / 2, "Bildmitte gleich Kachelmitte");
  // Ohne den Versatz säße sie dreieinhalb Punkte zu weit links — genau
  // das, was man der Figur von vorn und von hinten ansieht.
  assert.equal(SPRITE_VERSATZ_X + (BILD_LINKS + BILD_RECHTS + 1) / 2,
    KACHEL / 2 - 3);
});
