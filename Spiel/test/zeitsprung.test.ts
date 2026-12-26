import test from "node:test";
import assert from "node:assert/strict";
import { held } from "./helfer";
import {
  erreichbareJahre, geburtsjahr, HOECHSTES_ALTER, SO_SEI_ES, zeitSprung,
} from "../src/zeit";
import { todeszeilen } from "../src/gelaende";

/** Die sechs Daten aus `ICON6BDAT`, zurückgerechnet. */
const BERGE = [
  { jahr: 560, monat: 12, tag: 24 }, { jahr: 777, monat: 7, tag: 7 },
  { jahr: 635, monat: 4, tag: 8 }, { jahr: 538, monat: 5, tag: 25 },
  { jahr: 512, monat: 1, tag: 1 }, { jahr: 682, monat: 12, tag: 31 },
];

test("Das Geburtsjahr ist JAHR minus AGE", () => {
  assert.equal(geburtsjahr(held({ jahr: 682, alter: 20 })), 662);
});

test("Ein Sprung rechnet das Alter neu, nicht das Geburtsjahr", () => {
  const h = held({ jahr: 682, alter: 20 });
  const f = zeitSprung(h, 700, 6, 15);
  assert.equal(f.gesprungen, true);
  assert.equal(h.alter, 38, "achtzehn Jahre weiter, achtzehn Jahre aelter");
  assert.equal(geburtsjahr(h), 662, "und geboren bleibt man, wann man wurde");
  assert.deepEqual([h.jahr, h.monat, h.tag], [700, 6, 15]);
  assert.deepEqual(f.text, [SO_SEI_ES]);
});

test("Rueckwaerts wird man juenger", () => {
  const h = held({ jahr: 682, alter: 20 });
  zeitSprung(h, 670, 1, 1);
  assert.equal(h.alter, 8);
});

test("Vor die eigene Geburt zu reisen endet das Spiel", () => {
  const h = held({ jahr: 682, alter: 20 });     // geboren 662
  const f = zeitSprung(h, 661, 1, 1);
  assert.equal(f.gesprungen, false);
  assert.equal(f.tod, "zeit");
  assert.equal(h.jahr, 682, "und das Datum bleibt, wo es war");
});

test("Genau ins Geburtsjahr geht noch", () => {
  const h = held({ jahr: 682, alter: 20 });
  assert.equal(zeitSprung(h, 662, 1, 1).gesprungen, true);
  assert.equal(h.alter, 0);
});

test("Achtzig ist die Grenze, in TIMESET wie in PLRAGE", () => {
  const h = held({ jahr: 682, alter: 20 });     // geboren 662
  assert.equal(zeitSprung(h, 662 + HOECHSTES_ALTER - 1, 1, 1).gesprungen, true,
    "neunundsiebzig");
  const h2 = held({ jahr: 682, alter: 20 });
  assert.equal(zeitSprung(h2, 662 + HOECHSTES_ALTER, 1, 1).tod, "zeit",
    "achtzig");
});

test("Der Tod im Laufe der Zeit ist GAMEEND 5", () => {
  assert.deepEqual(todeszeilen("zeit"),
    ["IHR SEID IM LAUFE", "DER ZEIT", "VERSTORBEN.",
     "VERSUCHT ES ERNEUT..."]);
});

test("Der Tod an Altersschwaeche steht darunter", () => {
  assert.deepEqual(todeszeilen("alter"),
    ["IHR SEID", "AN ALTERSSCHWÄCHE", "VERSTORBEN.",
     "VERSUCHT ES ERNEUT..."]);
});

// --- Was das fuer die sechs Zeitberge heisst ---

test("Vom Startcharakter aus ist nur ein einziger Berg erreichbar", () => {
  const h = held({ jahr: 682, alter: 20 });
  const [von, bis] = erreichbareJahre(h);
  assert.deepEqual([von, bis], [662, 741]);

  const drin = BERGE.filter((b) => b.jahr >= von && b.jahr <= bis);
  assert.equal(drin.length, 1, "nur Dungeon of Fire");
  assert.equal(drin[0]?.jahr, 682);
});

test("Wer altert, oeffnet sich die Vergangenheit", () => {
  // `TELFAGE`: jedes Zeittor altert um null bis sieben Jahre, ohne dass
  // das Datum vorrueckt. Das schiebt das Geburtsjahr zurueck.
  const h = held({ jahr: 682, alter: 79 });
  const [von, bis] = erreichbareJahre(h);
  assert.deepEqual([von, bis], [603, 682]);
  assert.ok(BERGE.some((b) => b.jahr >= von && b.jahr <= bis && b.jahr === 635),
    "Dungeon of Light ruecht in Reichweite");
});

test("Alle sechs Berge sind erreichbar - aber nur in einer Kette", () => {
  // Rueckwaerts: erst altern (Zeittore, `TELFAGE`), dann springen. Jedes
  // Jahr Alter schiebt das Geburtsjahr um eines zurueck.
  const h = held({ jahr: 682, alter: 20 });
  assert.equal(zeitSprung(h, 682, 12, 31).gesprungen, true, "Fire liegt da");

  for (const ziel of [635, 560, 538, 512]) {
    while (erreichbareJahre(h)[0] > ziel) {
      assert.ok(h.alter < HOECHSTES_ALTER - 1, `kommt nicht bis ${ziel}`);
      h.alter++;                                // ein Zeittor nach dem andern
    }
    const berg = BERGE.find((b) => b.jahr === ziel)!;
    assert.equal(zeitSprung(h, berg.jahr, berg.monat, berg.tag).gesprungen,
      true, `Jahr ${ziel}`);
  }
  assert.equal(h.jahr, 512, "ganz hinten angekommen");
});

test("Vorwaerts geht es in Spruengen von neunundfuenfzig Jahren", () => {
  // `SHOP12R3` verjuengt um zehn Jahre, nie unter zwanzig. Wer ganz
  // verjuengt springt, gewinnt je Zyklus 79 - 20 = 59 Jahre. Mehr nicht:
  // Das ist der Preis dafuer, dass das Geburtsjahr stehenbleibt.
  const h = held({ jahr: 512, alter: 20 });
  let zyklen = 0;
  while (h.jahr < 777) {
    const [, bis] = erreichbareJahre(h);
    assert.equal(zeitSprung(h, Math.min(bis, 777), 7, 7).gesprungen, true);
    h.alter = 20;                               // der Jungbrunnen
    zyklen++;
    assert.ok(zyklen < 20, "es muss ein Ende haben");
  }
  assert.equal(h.jahr, 777, "Dungeon of Rocks");
  assert.equal(zyklen, 5, "fuenf Gaenge zum Jungbrunnen");
});

test("Die sechs Berge liegen in sechs verschiedenen Jahren", () => {
  assert.equal(new Set(BERGE.map((b) => b.jahr)).size, 6);
});
