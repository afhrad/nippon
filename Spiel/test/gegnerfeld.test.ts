import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { GEGNER_GESPERRT_AB, gegnerfeld } from "../src/gegnerwelt";
import { Bytekarte } from "../src/karte";

const welt = JSON.parse(readFileSync(
  new URL("../public/daten/welt.json", import.meta.url), "utf-8"),
) as { breite: number; hoehe: number; kacheln: { name: string }[] };

/** Eine kleine Karte aus lauter gleichen Bytes, mit einem Sonderfeld. */
function karteMit(byte: number): Bytekarte {
  const felder = new Uint8Array(5 * 5).fill(0);   // 0 = begehbar
  felder[2 * 5 + 2] = byte;
  return new Bytekarte(felder, 5, 5, welt.kacheln.map((k) => k.name));
}

test("VOID ist fuer Gegner gesperrt, auch ohne Sperrbit", () => {
  // Byte 62: Kachel VOID, kein Bit 64. In der Weltkarte kommt genau
  // das 1626 mal vor.
  const k = karteMit(62);
  assert.equal(k.begehbar(2, 2), true, "fuer den Spieler offen");
  assert.equal(gegnerfeld(k, 2, 2), false, "fuer Gegner nicht");
});

test("BLANK ebenso - SECHRCHK prueft CMP #62 / BCC", () => {
  const k = karteMit(63);
  assert.equal(gegnerfeld(k, 2, 2), false);
});

test("VOID mit gesetztem Hintergrundbit bleibt gesperrt", () => {
  // Byte 190 = 62 | 128: so steht es 552 mal in der Weltkarte.
  assert.equal(gegnerfeld(karteMit(190), 2, 2), false);
  // Und Byte 254 = 62 | 64 | 128, 214 mal.
  assert.equal(gegnerfeld(karteMit(254), 2, 2), false);
});

test("Gewoehnliches Gelaende bleibt frei", () => {
  const k = karteMit(0);
  assert.equal(gegnerfeld(k, 2, 2), true);
});

test("Das Sperrbit gilt fuer Gegner weiterhin", () => {
  // Kachel 5 mit Bit 64: unpassierbar fuer alle.
  assert.equal(gegnerfeld(karteMit(5 | 64), 2, 2), false);
});

test("Ausserhalb der Karte ist nichts - und draussen ist VOID", () => {
  const k = karteMit(0);
  assert.equal(gegnerfeld(k, -1, 2), false);
  assert.equal(gegnerfeld(k, 2, 99), false);
});

test("Die Grenze steht da, wo der Quelltext sie zieht", () => {
  assert.equal(GEGNER_GESPERRT_AB, 62);
  // 61 ist das rechte Zeittor und noch erlaubt.
  assert.equal(gegnerfeld(karteMit(61), 2, 2), true);
});

test("In der echten Weltkarte ist kein VOID-Feld fuer Gegner offen", () => {
  const roh = readFileSync(
    new URL("../public/daten/weltkarte.bin", import.meta.url));
  const k = new Bytekarte(new Uint8Array(roh), welt.breite, welt.hoehe,
    welt.kacheln.map((n) => n.name));
  let gezaehlt = 0;
  let ohneSperrbit = 0;
  for (let z = 0; z < welt.hoehe; z++) {
    for (let x = 0; x < welt.breite; x++) {
      const byte = roh[z * welt.breite + x]!;
      if ((byte & 63) < 62) continue;
      gezaehlt++;
      if ((byte & 64) === 0) ohneSperrbit++;
      assert.equal(gegnerfeld(k, x, z), false, `offen bei ${x}/${z}`);
    }
  }
  assert.equal(gezaehlt, 2392, "so viele VOID-Felder hat die Welt");
  // Das ist der Punkt: die allermeisten tragen gar kein Sperrbit und
  // waeren ohne SECHRCHK offen gewesen.
  assert.equal(ohneSperrbit, 2178);
});
