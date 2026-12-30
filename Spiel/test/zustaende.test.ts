/**
 * Die Zähler des Stundenschlags — `CLOCKE0` und was daran hängt.
 *
 * Bis Sitzung 32 lief davon nur die Hälfte, und darum wurde der Spieler
 * nie müde: `zeitSchritt` rief zwei der sechs Routinen.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { halbfeld } from "../src/halbfeld";

import {
  HUNGRIG, MUEDE, REGENERATION_TAKT, SCHLAF_SPERRE, SCHLAF_STUNDEN,
  SCHLAF_ZAEHLER, hunger, krankheit, muedigkeit, regeneration, schlafen,
  schlafstunde, stunde, TAKTE_JE_STUNDE, TAKTE_MIT_HUND,
} from "../src/zustaende";
import { schlafbild, SONDER_SCHLAEFT, SONDER_SCHLAEFT_AN_BORD }
  from "../src/animation";
import { pferdAbsetzen, PFERD_ZUSTAND } from "../src/pferd";
import { tavernenbett } from "../src/dienste";
import { AUF_PFERD, AUF_SCHIFF, ZU_FUSS } from "../src/schiff";
import { held } from "./helfer";

test("Muedigkeit warnt bei -1 und bricht bei -6 zusammen", () => {
  // `CMP #255` und `CMP #250` sind exakte Vergleiche, keine Bereiche.
  const h = held({ schlaf: 1 });
  assert.deepEqual(muedigkeit(h).meldungen, [], "bei 0 noch nichts");
  assert.equal(h.schlaf, 0);
  assert.deepEqual(muedigkeit(h).meldungen, [MUEDE]);
  assert.equal(h.schlaf, -1);
  for (let i = 0; i < 4; i++) {
    assert.equal(muedigkeit(h).einschlafen, false);
  }
  assert.equal(h.schlaf, -5);
  const folge = muedigkeit(h);
  assert.equal(folge.einschlafen, true, "bei -6: JSR ASLEEP");
  assert.deepEqual(folge.meldungen, [], "ohne Worte");
  // Danach ist Ruhe: Die Schwellen sind durch.
  assert.equal(muedigkeit(h).einschlafen, false);
});

test("Der Schlaf sperrt sich selbst gegen den naechsten Zusammenbruch", () => {
  // `LDA #245 / STA SLEEPCTR` — sechs Stunden kommen von -11 auf -17 und
  // treffen weder -1 noch -6.
  const h = held({ schlaf: -6, regeneration: 9 });
  const folge = schlafen(h, () => 0);
  assert.equal(folge.einschlafen, false, "kein Schlaf im Schlaf");
  assert.equal(h.schlaf, SCHLAF_ZAEHLER);
  assert.equal(SCHLAF_SPERRE + SCHLAF_STUNDEN, -5, "nie auf -1 oder -6");
});

test("Hunger meldet sich bei null und zehrt darunter", () => {
  const h = held({ hunger: 2, tre: 10 });
  assert.deepEqual(hunger(h).meldungen, []);
  assert.deepEqual(hunger(h).meldungen, [HUNGRIG], "beim Uebergang auf 0");
  assert.equal(h.hunger, 0);
  hunger(h);
  assert.equal(h.hunger, -1, "noch kein Schaden");
  assert.equal(h.tre, 10);
  hunger(h);
  assert.equal(h.tre, 9, "jede Stunde einen Trefferpunkt");
  assert.equal(h.hunger, -1, "tiefer faellt der Zaehler nicht");
});

test("Wer verhungert, stirbt vor Entkraeftung", () => {
  // `CALCABI` mit X=3 und Unterlauf: `LDA #3 / JMP GAMEEND`.
  const h = held({ hunger: -1, tre: 1 });
  assert.equal(hunger(h).tot, false, "der letzte Punkt zaehlt noch");
  assert.equal(h.tre, 0);
  assert.equal(hunger(h).tot, true);
});

test("Krankheit kostet Gesundheit nach ihrer Staerke und drei Punkte", () => {
  // `LDA SICKPTR` steht noch in A, wenn das erste `CALCABI` laeuft.
  const h = held({ krankheit: 2, ges: 10, tre: 10 });
  assert.equal(krankheit(h).tot, false);
  assert.equal(h.ges, 8, "um die Staerke der Krankheit");
  assert.equal(h.tre, 7);
  const gesund = held({ krankheit: 0, ges: 10, tre: 10 });
  krankheit(gesund);
  assert.equal(gesund.ges, 10);
});

test("Die Erholung kommt alle drei Stunden", () => {
  const h = held({ regeneration: REGENERATION_TAKT, tre: 1, str: 1,
    ges: 1, bew: 1, hunger: 10, krankheit: 0 });
  regeneration(h);                      // 2 -> 1
  regeneration(h);                      // 1 -> 0
  assert.equal(h.tre, 1, "noch nichts");
  regeneration(h);                      // 0 -> unter null: jetzt
  assert.deepEqual([h.str, h.bew, h.ges, h.tre], [2, 2, 2, 2]);
  assert.equal(h.regeneration, REGENERATION_TAKT);
});

test("Hunger, Krankheit und der Fluch halten die Erholung auf", () => {
  for (const abweichend of [{ hunger: -1 }, { krankheit: 1 }, { fluch: 8 }]) {
    const h = held({ regeneration: 0, tre: 1, ...abweichend });
    regeneration(h);
    assert.equal(h.tre, 1, JSON.stringify(abweichend));
    assert.equal(h.regeneration, 0, "nicht einmal der Zaehler laeuft");
  }
});

test("Eine volle Stunde arbeitet CLOCKE0 der Reihe nach ab", () => {
  // `HITREST` steht hinter `PLRHUNGER` und fragt dessen Zaehler: Wer in
  // dieser Stunde hungrig wird, erholt sich nicht mehr.
  const h = held({ hunger: 0, regeneration: 0, tre: 5, stunde: 10 });
  stunde(h, () => 0);
  assert.equal(h.hunger, -1);
  assert.equal(h.tre, 5, "keine Erholung in derselben Stunde");
  assert.equal(h.stunde, 11);
});

test("Der Wachhund kuerzt die Nacht auf ein Zehntel", () => {
  // `LDA #4` statt `LDA #40` als Wartezaehler je Stunde.
  assert.equal(TAKTE_JE_STUNDE / TAKTE_MIT_HUND, 10);
  assert.ok(schlafstunde(false) > 2500 && schlafstunde(false) < 2800,
    "rund 2,7 Sekunden je Stunde");
  assert.ok(Math.abs(schlafstunde(true) * 10 - schlafstunde(false)) < 1e-6);
});

test("An Bord schlaeft man anders, auf dem Pferd gar nicht", () => {
  assert.equal(schlafbild(ZU_FUSS), SONDER_SCHLAEFT);
  assert.equal(schlafbild(AUF_SCHIFF), SONDER_SCHLAEFT_AN_BORD);
  assert.equal(schlafbild(AUF_PFERD), SONDER_SCHLAEFT,
    "nach dem Absteigen ist man zu Fuss");

  // `SEC / JSR LSTEEDIN`: Wer im Flug einschlaeft, dessen Pferd lahmt.
  const h = held({ gestalt: AUF_PFERD,
    halbSpalte: halbfeld(42), halbZeile: halbfeld(17) });
  const zeilen = pferdAbsetzen(h);
  assert.equal(h.gestalt, ZU_FUSS);
  assert.deepEqual([h.pferdX, h.pferdY], [42, 17], "es bleibt, wo es steht");
  assert.equal(h.schaeden[PFERD_ZUSTAND], 1);
  assert.deepEqual(zeilen, ["DAS PFERD IST LAHM"]);
});

test("Der Tavernenplatz geht unveraendert in die Stelle", () => {
  // `CTAVPOS` zählt in halben Feldern, und die Figur seit Sitzung 33
  // auch: Der Wert wird nicht mehr halbiert. Sieben der neun Betten
  // liegen auf einer ungeraden Stelle — man wacht zwischen zwei Feldern
  // auf, und halbiert käme man neben das Bett.
  assert.deepEqual(tavernenbett([17, 10]), { spalte: 17, zeile: 10 });
  assert.deepEqual(tavernenbett([89, 38]), { spalte: 89, zeile: 38 });
  assert.equal(tavernenbett([255, 255]), null, "Stadt ohne Taverne");
});
