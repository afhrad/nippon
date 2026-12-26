import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  amUebergang, ANFPOS, ANKUNFT, AUF_SCHIFF, beginn, ENDEPOS, KAI,
  KEIN_SCHIFF, LINKS_ANSCHLAG, markeAn, RECHTS_ANSCHLAG, SCREENEND,
  schritt, spalteVon, SPOS, STATUEN, zielspalteVon, ZU_FUSS,
  type Einleitungsdaten,
} from "../src/einleitung";

const daten = JSON.parse(readFileSync(
  new URL("../public/daten/einleitung.json", import.meta.url), "utf-8"),
) as Einleitungsdaten;

test("Das Panorama ist 240 Spalten breit und 14 Zeilen hoch", () => {
  // `COLCOPY` rückt je Zeile um 240 Bytes weiter und zählt 14-mal.
  assert.equal(daten.spalten, 240);
  assert.equal(daten.zeilen, 14);
  assert.equal(daten.karte.length, 240 * 14);
  assert.equal(daten.farben.length, 240 * 14);
});

test("Der Zeichensatz hat 256 Zeichen zu acht Bytes", () => {
  assert.equal(daten.zeichensatz.length, 256 * 8);
});

test("Die Szene beginnt am Spielanfang bei Spalte 50 — EINIT", () => {
  const s = beginn();
  assert.equal(s.mapspalte, ANFPOS);
  assert.equal(s.posx, 0);
  assert.equal(s.gestalt, ZU_FUSS);
  assert.equal(s.blick, 3, "er blickt nach rechts");
});

test("Am Anfang liegt kein Schiff am Kai", () => {
  const s = beginn();
  assert.equal(s.schiffplatz, KEIN_SCHIFF);
});

test("Ohne Schiff kommt man nicht über das Wasser — SHIPON", () => {
  const s = beginn();
  s.mapspalte = KAI - 18 - 1;
  s.posx = 0;
  s.blick = 3;
  assert.equal(zielspalteVon(s), KAI);
  assert.equal(schritt(daten, s, true), false, "der Kai ist das Ende");
  assert.equal(s.gestalt, ZU_FUSS);
});

test("Zwischen den Statuen geht es hinüber — EMAINA", () => {
  // 246 ist −10: ganz links, bei Mapspalte null, steht er auf Spalte 8.
  const s = beginn();
  assert.ok(!amUebergang(s), "mitten in der Stadt noch nicht");
  s.mapspalte = 0;
  s.posx = 246;
  assert.equal(spalteVon(s), STATUEN);
  assert.ok(amUebergang(s), "zwischen den Statuen schon");
});

test("Am Ende kommt man aus dem Schädel und fährt heim", () => {
  const s = beginn(true);
  assert.equal(s.mapspalte, ENDEPOS);
  assert.equal(s.schiffplatz, SPOS, "das Schiff liegt am Felsen");
  assert.equal(s.blick, 2, "der Blick geht zurück nach Westen");
});

test("Die Rückkehr beginnt bei Spalte 200 und zehn Zeichen weiter innen", () => {
  const s = beginn(true);
  assert.equal(s.mapspalte, ENDEPOS);
  assert.equal(s.posx, 10);
});

test("POSCHK rechnet Mapspalte plus achtzehn plus Figurposition", () => {
  const s = beginn();
  assert.equal(spalteVon(s), ANFPOS + 18);
  s.posx = 5;
  assert.equal(spalteVon(s), ANFPOS + 18 + 5);
});

test("Die Zielspalte liegt in Blickrichtung — PCHKADCDT", () => {
  const s = beginn();
  s.blick = 3;
  assert.equal(zielspalteVon(s), spalteVon(s) + 1);
  s.blick = 2;
  assert.equal(zielspalteVon(s), spalteVon(s) - 1);
});

test("Die fünf Marken stehen, wo POSCHKDTA sie nennt", () => {
  assert.equal(markeAn(daten, 109), "mannAn");
  assert.equal(markeAn(daten, 110), "schiffAn");
  assert.equal(markeAn(daten, 221), "schiffAn");
  assert.equal(markeAn(daten, 222), "mannAn");
  assert.equal(markeAn(daten, 160), "spriteWechsel");
  assert.equal(markeAn(daten, 42), null);
});

test("Am linken Rand scrollt das Panorama, nicht die Figur", () => {
  const s = beginn();
  assert.equal(s.posx, 0);
  schritt(daten, s, true);
  assert.equal(s.mapspalte, ANFPOS + 1, "die Karte ist gewandert");
  assert.equal(s.posx, 0, "die Figur steht noch");
});

test("Die Karte hält bei SCREENEND an", () => {
  const s = beginn();
  s.mapspalte = SCREENEND;
  schritt(daten, s, true);
  assert.equal(s.mapspalte, SCREENEND, "weiter geht es nicht");
  assert.equal(s.posx, 1, "statt dessen läuft die Figur");
});

test("Das Schiff besteigt man nur, wo es liegt — SHIPON", () => {
  const s = beginn(true);
  s.schiffplatz = SPOS;
  // Irgendwo unterwegs: Spalte 110 ist eine Schiffsmarke, aber dort
  // liegt das Schiff nicht.
  s.mapspalte = 110 - 18 - 1;
  s.posx = 0;
  s.blick = 3;
  assert.equal(zielspalteVon(s), 110);
  const ging = schritt(daten, s, true);
  assert.equal(ging, false, "ohne Schiff kein Schritt");
  assert.equal(s.gestalt, ZU_FUSS);
});

test("Wo das Schiff liegt, steigt man auf", () => {
  const s = beginn(true);
  s.schiffplatz = 110;
  s.mapspalte = 110 - 18 - 1;
  s.posx = 0;
  s.blick = 3;
  schritt(daten, s, true);
  assert.equal(s.gestalt, AUF_SCHIFF);
});

test("Von Bord gehen läßt das Schiff liegen — MANON", () => {
  const s = beginn(true);
  s.gestalt = AUF_SCHIFF;
  s.mapspalte = 222 - 18 - 1;
  s.posx = 0;
  s.blick = 3;
  schritt(daten, s, true);
  assert.equal(s.gestalt, ZU_FUSS);
  assert.equal(s.schiffplatz, 222 - 1, "dort liegt es nun");
});

test("Die Karte benutzt wirklich den eigenen Zeichensatz", () => {
  // 239 verschiedene Zeichen: Das ist kein Gelände-Kachelsatz mit 64.
  const verschieden = new Set(daten.karte).size;
  assert.ok(verschieden > 200, `nur ${verschieden} verschiedene Zeichen`);
});

test("PLRPOSX ist ein Byte und hält links bei 246 — SPRMOVLFT", () => {
  // Rechnete man mit Vorzeichen weiter, träfe der Vergleich nie zu und
  // die Figur liefe aus dem Bild.
  const s = beginn();
  s.mapspalte = 0;
  s.posx = 0;
  for (let i = 0; i < 40; i++) schritt(daten, s, false);
  assert.equal(s.posx, LINKS_ANSCHLAG, "weiter geht es nicht");
  assert.equal(spalteVon(s), STATUEN, "und das ist zwischen den Statuen");
});

test("Nach rechts hält die Figur bei fünfzehn — SPRMOVRGT", () => {
  // Auf dem Schiff steht keine Marke im Weg: Die Figur läuft bis an
  // ihren rechten Anschlag und bleibt dort.
  const s = beginn(true);
  s.gestalt = AUF_SCHIFF;
  s.mapspalte = SCREENEND;
  s.posx = 0;
  for (let i = 0; i < 40; i++) schritt(daten, s, true);
  assert.equal(s.posx, RECHTS_ANSCHLAG);
});

test("Die Ankunft steht so in TEXTE.asm", () => {
  assert.equal(ANKUNFT, "IHR BETRETET DIE WELT VON NIPPON");
});
