import test from "node:test";
import assert from "node:assert/strict";
import {
  ICONSPD_LANGSAM, ICONSPD_SCHNELL, punktdauerMs, schneller, SYMBOL_SCHRITT,
  verfuegbar, viererfenster, type Symbollage,
} from "../src/symbole";

/**
 * Eine Lage, in der möglichst viele Symbole verfügbar sind. „Angreifen"
 * (1) und „Sprechen" (3) schließen einander aus — das eine gilt nur
 * draußen, das andere nur in der Stadt —, hier ist die Stadt gewählt.
 */
const alle: Symbollage = {
  inStadt: true, weihrauch: true, artefakteBenutzbar: true,
  teleportArtefakt: true, spruchArtefakt: true, schwimmfaehig: true,
  imWasser: true, infravision: true, uhr: true, verstecken: true,
  schluessel: true, magieGelernt: true,
};

/** Welche Symbole in dieser Lage überhaupt im Umlauf sind. */
function verfuegbare(l: Symbollage): number[] {
  const raus: number[] = [];
  for (let nr = 1; nr <= 20; nr++) if (verfuegbar(nr, l)) raus.push(nr);
  return raus;
}

test("Ein Symbolwechsel geht über 36 Punkte", () => {
  // Die Kästen stehen bei Zeichenspalte 15, 19 und 24; ihre Mitten liegen
  // bei Punkt 128, 164 und 200 — je 36 auseinander.
  assert.equal(SYMBOL_SCHRITT, 36);
  assert.equal((19 * 8 + 12) - (15 * 8 + 8), 36);
  assert.equal((24 * 8 + 8) - (19 * 8 + 12), 36);
});

test("MAINTIMER lädt beide Timerbytes mit demselben Wert", () => {
  // `STA CIA1+4 / STA CIA1+5`: aus 35 wird $2323 = 8995 Takte.
  assert.equal((35 << 8) | 35, 0x2323);
  assert.equal((35 << 8) | 35, 8995);
  const langsam = punktdauerMs(35);
  assert.ok(Math.abs(langsam - 9.13) < 0.05, `${langsam} statt 9,13 ms`);
});

test("Ein Wechsel dauert zwischen 188 und 329 Millisekunden", () => {
  const langsam = punktdauerMs(ICONSPD_LANGSAM) * SYMBOL_SCHRITT;
  const schnell = punktdauerMs(ICONSPD_SCHNELL) * SYMBOL_SCHRITT;
  assert.ok(Math.abs(langsam - 328.7) < 1, `${langsam}`);
  assert.ok(Math.abs(schnell - 187.8) < 1, `${schnell}`);
  assert.ok(schnell < langsam);
});

test("Wer die Taste hält, blättert schneller — bis zur Grenze", () => {
  // `CMP #20 / BCC ICONMAINB / SBC #3`
  let spd = ICONSPD_LANGSAM;
  assert.equal(spd, 35);
  const folge = [spd];
  for (let i = 0; i < 8; i++) { spd = schneller(spd); folge.push(spd); }
  assert.deepEqual(folge, [35, 32, 29, 26, 23, 20, 17, 17, 17]);
  // Unter 20 geht es nicht weiter: 20 - 3 = 17 ist der letzte Schritt.
  assert.equal(schneller(17), 17);
});

test("Beim Gleiten sind vier Symbole im Spiel", () => {
  // `MOVEICON` verschiebt vier Sprites: LDX #6 / DEX / DEX / BPL.
  const liste = verfuegbare(alle);
  const mitte = liste[3]!;
  const i = liste.indexOf(mitte);

  const nach = viererfenster(mitte, 1, alle);
  assert.equal(nach.length, 4);
  // Nach rechts steht das Gewählte an zweiter Stelle: links davon das
  // vorige, rechts davon die beiden nächsten.
  assert.deepEqual([...nach],
    [liste[i - 1], mitte, liste[i + 1], liste[i + 2]]);

  const zurueck = viererfenster(mitte, -1, alle);
  assert.equal(zurueck.length, 4);
  // Nach links rückt es eine Stelle weiter, und vorne kommt eins herein.
  assert.deepEqual([...zurueck],
    [liste[i - 2], liste[i - 1], mitte, liste[i + 1]]);
});

test("Das vierte Symbol kommt von der Seite, in die geblättert wird", () => {
  const liste = verfuegbare(alle);
  const mitte = liste[3]!;
  const i = liste.indexOf(mitte);
  // Nach rechts kommt es von rechts, nach links von links.
  assert.equal(viererfenster(mitte, 1, alle)[3], liste[i + 2]);
  assert.equal(viererfenster(mitte, -1, alle)[0], liste[i - 2]);
});

test("Gesperrte Symbole werden übersprungen — NEXTICON", () => {
  // Ohne Weihrauch fehlt „Meditieren" (6), ohne Schlüssel „Tür öffnen".
  const ohne: Symbollage = { inStadt: true };
  const liste = verfuegbare(ohne);
  assert.ok(!liste.includes(6), "Meditieren sollte fehlen");
  // Das Viererfenster greift nur auf Verfügbares zu.
  for (const nr of viererfenster(liste[1]!, 1, ohne)) {
    assert.ok(liste.includes(nr), `Symbol ${nr} ist gar nicht verfügbar`);
  }
});
