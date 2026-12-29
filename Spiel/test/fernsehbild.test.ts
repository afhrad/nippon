import test from "node:test";
import assert from "node:assert/strict";
import {
  SCHMIER, STRAHLEN, ZEILEN_AB_ZOOM, ZEILENTIEFE, fernsehbildLesen,
  fernsehbildSchreiben, roehreSetzen, schmierweite, strahlweite,
  zeigtZeilen, zeilenteilung,
} from "../src/fernsehbild";

/** Das Fernsehbild — E-039. Hier steht die Rechnung, nicht das Bild. */

test("Schmier und Strahlen wachsen mit der Vergroesserung", () => {
  // Ein Spielpunkt ist `zoom` Bildschirmpunkte breit, also muss alles
  // mitwachsen - sonst verschwindet der Effekt beim Vergroessern.
  assert.equal(schmierweite(1), SCHMIER);
  assert.equal(schmierweite(4), SCHMIER * 4);
  assert.equal(strahlweite(3), STRAHLEN * 3);
  assert.ok(strahlweite(3) > schmierweite(3),
            "das Strahlen reicht weiter als der Schmier");
});

test("Der Schmier bleibt unter einem ganzen Spielpunkt", () => {
  // Darueber liefe die Farbe ueber zwei Spalten hinweg, und einzelne
  // Buchstaben waeren nicht mehr zu lesen.
  assert.ok(SCHMIER < 1 && SCHMIER > 0.3, `${SCHMIER}`);
});

test("Eine Zeilenluecke je Spielzeile, keine andere Teilung", () => {
  // Jede andere Teilung ergaebe Schwebungen: Beim Rollen wanderten
  // dunkle Baender durchs Bild.
  for (const zoom of [1, 2, 3, 4, 5, 8]) {
    assert.equal(zeilenteilung(zoom), zoom);
  }
});

test("Unter dreifacher Vergroesserung gibt es keine Zeilen", () => {
  // Bei zweifacher waere jede zweite Bildschirmzeile dunkel - das
  // nimmt dem Bild die Haelfte seines Lichts.
  assert.equal(zeigtZeilen(1), false);
  assert.equal(zeigtZeilen(2), false);
  assert.equal(zeigtZeilen(ZEILEN_AB_ZOOM), true);
  assert.equal(zeigtZeilen(6), true);
});

test("Die Zeilen bleiben ein Schleier, keine Wand", () => {
  assert.ok(ZEILENTIEFE > 0 && ZEILENTIEFE < 0.5, `${ZEILENTIEFE}`);
});

test("Ohne Seite tut roehreSetzen nichts und wirft nicht", () => {
  // Die Tests laufen in node, ohne `document`. Das Spiel soll auch
  // dort nicht stolpern, wo es keinen Bildschirm gibt.
  assert.equal(typeof document, "undefined");
  roehreSetzen(true, 3);
  roehreSetzen(false, 1);
});

test("Die Wahl wird gemerkt — und alles Unklare heißt aus", () => {
  // Eine Attrappe: node hat keinen `localStorage`.
  const laden = new Map<string, string>();
  (globalThis as Record<string, unknown>)["localStorage"] = {
    getItem: (k: string) => laden.get(k) ?? null,
    setItem: (k: string, v: string) => { laden.set(k, v); },
  };
  try {
    assert.equal(fernsehbildLesen(), false, "ohne Eintrag: aus");
    fernsehbildSchreiben(true);
    assert.equal(fernsehbildLesen(), true);
    fernsehbildSchreiben(false);
    assert.equal(fernsehbildLesen(), false);
    // Was nicht „an" sagt, heißt aus — auch Unsinn aus fremder Hand.
    laden.set("nippon.fernsehbild", "vielleicht");
    assert.equal(fernsehbildLesen(), false);
  } finally {
    delete (globalThis as Record<string, unknown>)["localStorage"];
  }
});

test("Ein Speicher, der sich verweigert, haelt das Spiel nicht auf", () => {
  (globalThis as Record<string, unknown>)["localStorage"] = {
    getItem: () => { throw new Error("privates Fenster"); },
    setItem: () => { throw new Error("privates Fenster"); },
  };
  try {
    assert.equal(fernsehbildLesen(), false);
    fernsehbildSchreiben(true);          // wirft nicht
  } finally {
    delete (globalThis as Record<string, unknown>)["localStorage"];
  }
});
