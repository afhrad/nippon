/** Prüft Erscheinen, Ziehen und Angreifen der Gegner. */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import assert from "node:assert/strict";
import { feld, halbfeld } from "../src/halbfeld";
import test from "node:test";

import { Gegnerwelt, istNacht, stadtart, wandern, wartezeit, WELTKARTE,
  zielfeld, type Ortsregeln } from "../src/gegnerwelt";
import { GEGNER_PLAETZE, type Kampfdaten, type Zufall } from "../src/kampf";
import {
  FENSTER_SPALTEN, FENSTER_ZEILEN, FIGUR_SPALTE, FIGUR_ZEILE,
} from "../src/typen";
import { Bytekarte } from "../src/karte";
import { neuerHeld } from "../src/held";
import { startBei } from "./startwerte";
import type { Charakter } from "../src/typen";

const hier = dirname(fileURLToPath(import.meta.url));
const daten = JSON.parse(
  readFileSync(join(hier, "..", "public", "daten", "kampf.json"), "utf8"),
) as Kampfdaten;

/** Eine freie Wiese, 200 × 200 Felder. */
function wiese(): Bytekarte {
  return new Bytekarte(new Uint8Array(200 * 200).fill(2), 200, 200, ["Wasser", "Berge", "Land"]);
}

function held(): Charakter {
  return neuerHeld(startBei(halbfeld(100), halbfeld(100)));
}

/** Zufallsquelle mit fester Folge. */
function folge(...werte: number[]): Zufall {
  let i = 0;
  return () => werte[i++ % werte.length]!;
}

test("Es erscheinen höchstens drei Gegner", () => {
  const w = new Gegnerwelt(daten, folge(0, 0, 50, 7, 3, 9));
  const k = wiese();
  const h = held();
  for (let i = 0; i < 20; i++) w.erscheinenLassen(k, h);
  assert.ok(w.gegner.length <= GEGNER_PLAETZE, `${w.gegner.length} Gegner`);
});

test("Ein erschienener Gegner hat die Werte seiner Art", () => {
  // erster Wurf wählt die Art: 0 → Fledermaus (Schwelle 0, erscheint immer)
  const w = new Gegnerwelt(daten, folge(0, 0, 5, 3, 1, 2));
  const g = w.erscheinenLassen(wiese(), held());
  assert.ok(g, "kein Gegner erschienen");
  assert.equal(g.art, 0);
  assert.equal(g.trefferpunkte, daten.gegner[0]!.trefferpunkte);
});

test("Gegner erscheinen nicht direkt neben der Figur", () => {
  const w = new Gegnerwelt(daten, folge(0, 0, 9, 3, 1, 2));
  const h = held();
  const g = w.erscheinenLassen(wiese(), h);
  if (g) {
    const nah = Math.abs(g.spalte - feld(h.halbSpalte)) <= 2 && Math.abs(g.zeile - feld(h.halbZeile)) <= 2;
    assert.equal(nah, false, "Gegner stand zu nah");
  }
});

test("Gegner erscheinen nicht auf unpassierbarem Grund", () => {
  const nurWasser = new Bytekarte(
    new Uint8Array(200 * 200).fill(0 | 64), 200, 200, ["Wasser"],
  );
  const w = new Gegnerwelt(daten, folge(0, 0, 5, 3, 1, 2, 8, 4));
  for (let i = 0; i < 10; i++) w.erscheinenLassen(nurWasser, held());
  assert.equal(w.gegner.length, 0);
});

test("Ein feindseliger Gegner greift an, wenn er daneben steht", () => {
  const w = new Gegnerwelt(daten, folge(1));
  const h = held();
  w.gegner.push({
    art: 2, spalte: feld(h.halbSpalte) + 1, zeile: feld(h.halbZeile),
    trefferpunkte: 18, feindlich: true, richtung: 1, bild: 0, wartet: 1, schritte: 0,
  });
  const zug = w.ziehen(wiese(), h, false);
  assert.equal(zug.nah.length, 1);
});

test("Verstecken verhindert jeden Angriff", () => {
  const w = new Gegnerwelt(daten, folge(1));
  const h = held();
  w.gegner.push({
    art: 27, spalte: feld(h.halbSpalte) + 1, zeile: feld(h.halbZeile),
    trefferpunkte: 60, feindlich: true, richtung: 1, bild: 0, wartet: 1, schritte: 0,
  });
  assert.equal(w.ziehen(wiese(), h, true).nah.length, 0,
    "versteckt darf niemand angreifen");
});

test("Friedliche Gegner greifen nicht an", () => {
  const w = new Gegnerwelt(daten, folge(1, 2));
  const h = held();
  w.gegner.push({
    art: 15, spalte: feld(h.halbSpalte) + 1, zeile: feld(h.halbZeile),
    trefferpunkte: 5, feindlich: false, richtung: 1, bild: 0, wartet: 1, schritte: 0,
  });
  assert.equal(w.ziehen(wiese(), h, false).nah.length, 0);
});

test("Gegner laufen nicht ineinander oder in die Figur", () => {
  const w = new Gegnerwelt(daten, folge(1, 0));
  const h = held();
  w.gegner.push(
    { art: 0, spalte: feld(h.halbSpalte) + 3, zeile: feld(h.halbZeile), trefferpunkte: 6, feindlich: true, richtung: 1, bild: 0, wartet: 1, schritte: 0 },
    { art: 0, spalte: feld(h.halbSpalte) + 4, zeile: feld(h.halbZeile), trefferpunkte: 6, feindlich: true, richtung: 1, bild: 0, wartet: 1, schritte: 0 },
  );
  for (let i = 0; i < 10; i++) w.ziehen(wiese(), h, false);
  const plaetze = new Set(w.gegner.map((g) => `${g.spalte},${g.zeile}`));
  assert.equal(plaetze.size, w.gegner.length, "zwei Gegner auf einem Feld");
  assert.ok(!w.gegner.some((g) => g.spalte === feld(h.halbSpalte) && g.zeile === feld(h.halbZeile)));
});

test("Gegner außerhalb des Fensters verschwinden", () => {
  const w = new Gegnerwelt(daten, folge(1));
  const h = held();
  w.gegner.push({
    art: 0, spalte: feld(h.halbSpalte) + 80, zeile: feld(h.halbZeile), trefferpunkte: 6,
    feindlich: false, richtung: 1, bild: 0, wartet: 9, schritte: 0,
  });
  w.aufraeumen(h);
  assert.equal(w.gegner.length, 0);
});

test("Das Zielfeld liegt in Blickrichtung", () => {
  const h = held();
  h.blick = "oben";
  assert.deepEqual(zielfeld(h), [100, 99]);
  h.blick = "rechts";
  assert.deepEqual(zielfeld(h), [101, 100]);
});

test("Nachts erscheinen andere Wesen als am Tag", () => {
  assert.equal(istNacht(23), true);
  assert.equal(istNacht(12), false);
  const nachtarten = daten.gegner.filter((g) => g.nurNachts).map((g) => g.name);
  assert.deepEqual(nachtarten.sort(), [
    "Mörder", "Ninja", "Paar Augen", "Schatten", "Vampir",
  ], "genau diese fünf tragen ECOL Bit 6");
  assert.ok(!nachtarten.includes("Händler"));
});

test("Ein frei gewordener Platz bleibt erst einmal leer — SETETIMER", () => {
  // Nach `leeren` traegt jeder der drei Plaetze eine Wartezeit aus
  // `SETETIMER`: SMSTPCTR (0–255) und SMBITCTR (1–4) verschachtelt,
  // also im Mittel rund 512 Durchlaeufe. Vorher erscheint nichts,
  // auch wenn die Art immer erscheinen wuerde.
  const w = new Gegnerwelt(daten, folge(0, 0, 5, 3, 1, 2));
  w.leeren();
  const k = wiese();
  const h = held();
  assert.equal(w.erscheinenLassen(k, h), undefined, "zu frueh erschienen");
  // Ein einzelner Zug reicht nicht: Er zaehlt knapp vier Durchlaeufe.
  w.takt(4);
  assert.equal(w.erscheinenLassen(k, h), undefined, "nach einem Zug erschienen");
  // Nach genug Zeit dagegen schon.
  w.takt(2000);
  assert.ok(w.erscheinenLassen(k, h), "nach der Wartezeit kam keiner");
});

test("Die Wartezeit liegt im Bereich, den SETETIMER aufspannt", () => {
  // SMSTPCTR 0–255, SMBITCTR 1–4. Eine Null bei SMSTPCTR ist keine
  // kurze, sondern die laengste Runde: DEC macht daraus 255.
  for (const [bit, stp, erwartet] of
      [[0, 1, 1], [0, 0, 256], [3, 255, 1023], [1, 128, 384],
       [3, 0, 1024]] as const) {
    assert.equal(wartezeit(folge(bit, stp)), erwartet,
      `SMBITCTR ${bit}, SMSTPCTR ${stp}`);
  }
});

test("Mehr Plaetze werden nicht nachgeschoben, als es gibt", () => {
  // Zahl der Wesen plus Zahl der wartenden Plaetze bleibt drei: Ein
  // Wesen, das aus dem Bild laeuft, gibt seinen Platz zurueck.
  const w = new Gegnerwelt(daten, folge(0, 0, 5, 3, 1, 2));
  const k = wiese();
  const h = held();
  for (let i = 0; i < 40; i++) { w.takt(5000); w.erscheinenLassen(k, h); }
  assert.equal(w.gegner.length, GEGNER_PLAETZE);
  // Der Held geht weit fort: alle drei fallen aus dem Fenster.
  h.halbSpalte = halbfeld(180); h.halbZeile = halbfeld(180);
  w.aufraeumen(h);
  assert.equal(w.gegner.length, 0);
  // Und sofort danach erscheint keiner — die Plaetze ruhen wieder.
  assert.equal(w.erscheinenLassen(k, h), undefined, "sofort nachgeschoben");
});

/** E-037 — die Wesen gehen mit in den Spielstand. */
test("alsStand gibt Abschriften, keine Verweise", () => {
  const w = new Gegnerwelt(daten, folge(0, 0, 50, 7, 3, 9));
  w.erscheinenLassen(wiese(), held());
  const stand = w.alsStand();
  assert.equal(stand.length, w.gegner.length);
  const vorher = stand[0]!.trefferpunkte;
  w.gegner[0]!.trefferpunkte = 1;
  assert.equal(stand[0]!.trefferpunkte, vorher,
               "der Stand aendert sich nicht mehr mit");
});

test("ausStand stellt Stellung und Trefferpunkte wieder her", () => {
  const w = new Gegnerwelt(daten, folge(5));
  w.ausStand([
    { art: 3, spalte: 120, zeile: 150, trefferpunkte: 7, feindlich: true,
      richtung: 2, bild: 0, wartet: 4, schritte: 0 },
    { art: 11, spalte: 118, zeile: 152, trefferpunkte: 2, feindlich: false,
      richtung: 0, bild: 1, wartet: 1, schritte: 0 },
  ]);
  assert.equal(w.gegner.length, 2);
  assert.equal(w.gegner[0]?.art, 3);
  assert.equal(w.gegner[0]?.trefferpunkte, 7);
  assert.equal(w.gegner[0]?.feindlich, true);
  assert.equal(w.gegner[1]?.spalte, 118);
  assert.equal(w.gegner[1]?.bild, 1);
});

test("ausStand nimmt nicht mehr Wesen an, als es Plaetze gibt", () => {
  const w = new Gegnerwelt(daten, folge(5));
  const einer = { art: 1, spalte: 10, zeile: 10, trefferpunkte: 3,
                  feindlich: true, richtung: 0, bild: 0 as const, wartet: 1, schritte: 0 };
  w.ausStand(Array.from({ length: 9 }, () => ({ ...einer })));
  assert.equal(w.gegner.length, GEGNER_PLAETZE);
  // Zahl der Wartezaehler plus Zahl der Wesen ist stets GEGNER_PLAETZE:
  // sind alle Plaetze besetzt, darf nichts Neues erscheinen.
  w.takt(255);
  const vorher = w.gegner.length;
  w.erscheinenLassen(wiese(), held());
  assert.equal(w.gegner.length, vorher, "kein vierter Gegner");
});

test("ausStand raeumt ab, was vorher dastand", () => {
  const w = new Gegnerwelt(daten, folge(0, 0, 50, 7, 3, 9));
  w.erscheinenLassen(wiese(), held());
  assert.ok(w.gegner.length > 0);
  w.ausStand([]);
  assert.equal(w.gegner.length, 0);
});


// -------------------------------------------------- Der Takt der Wesen

/** Die Arten, die in den Takttests vorkommen. */
const NR = (name: string) => daten.gegner.findIndex((g) => g.name === name);

/** Ein friedliches Wesen irgendwo auf der Wiese. */
function einWesen(art: number, zufall: Zufall, feindlich = false) {
  const w = new Gegnerwelt(daten, zufall);
  w.gegner.push({
    art, spalte: 50, zeile: 50, trefferpunkte: 10, feindlich,
    richtung: 0, bild: 0, wartet: 1, schritte: 4,
  });
  return w;
}

test("ESPD traegt zwei Zahlen: Tempo unten, Hiebdauer oben", () => {
  // `MOVENEMY` nimmt `AND #7`, `SETHIT` nimmt `LSR` viermal. Die Werte
  // der Kartendiskette, mit denen diese Rechnung steht und faellt.
  const fledermaus = daten.gegner[NR("Fledermaus")]!;
  assert.equal(fledermaus.tempo, 4, "ESPD 100 = $64, untere drei Bits");
  assert.equal(fledermaus.angriffsdauer, 6, "ESPD 100 = $64, obere vier Bits");
  const drache = daten.gegner[NR("Drachen")]!;
  assert.equal(drache.tempo, 5, "ESPD 229 = $E5");
  assert.equal(drache.angriffsdauer, 14);
  // Der Ninja ist der schnellste Angreifer des Spiels, der Riese der
  // langsamste. Beide stehen so in der Tabelle.
  assert.equal(daten.gegner[NR("Ninja")]!.angriffsdauer, 3);
  assert.equal(daten.gegner[NR("Riesen")]!.angriffsdauer, 12);
});

test("Ein Feldwechsel kostet acht Jobtakte, einen je Tempo", () => {
  const art = NR("Fledermaus");             // Tempo 4
  const w = einWesen(art, folge(0));
  const g = w.gegner[0]!;
  const h = held();
  // Der erste Zug nach einem Durchlauf: Das Wesen rueckt ein Feld vor
  // und wartet dann 8 mal 4 Rasterdurchlaeufe.
  w.ziehen(wiese(), h, false, {}, 1);
  assert.equal(g.wartet, 8 * 4, "SCHRITTE_JE_FELD mal tempo");
  // Einunddreissig Durchlaeufe sind zu wenig, der zweiunddreissigste reicht.
  const vorher = { spalte: g.spalte, zeile: g.zeile };
  w.ziehen(wiese(), h, false, {}, 31);
  assert.deepEqual({ spalte: g.spalte, zeile: g.zeile }, vorher, "noch nicht");
  w.ziehen(wiese(), h, false, {}, 1);
  assert.notDeepEqual({ spalte: g.spalte, zeile: g.zeile }, vorher, "jetzt");
});

test("Ein Hieb bindet den Gegner doppelt so lange wie ein Schuss", () => {
  const h = held();
  // Der Drache fuehrt den Feuerball und steht fuenf Felder weit weg:
  // `SETSHOT`, also `SMBITCTR = ESPD >> 4` ohne das `ORA #128`.
  const fern = einWesen(NR("Drachen"), folge(0), true);
  fern.gegner[0]!.spalte = feld(h.halbSpalte) + 5;
  fern.gegner[0]!.zeile = feld(h.halbZeile);
  const schuss = fern.ziehen(wiese(), h, false, {}, 1);
  assert.equal(schuss.fern.length, 1, "er schiesst");
  assert.equal(fern.gegner[0]!.wartet, 14 * 5, "angriffsdauer mal tempo");

  // Derselbe Drache eine Kachel daneben: `SETHIT` mit `ORA #128`.
  const nah = einWesen(NR("Drachen"), folge(0), true);
  nah.gegner[0]!.spalte = feld(h.halbSpalte) + 1;
  nah.gegner[0]!.zeile = feld(h.halbZeile);
  const hieb = nah.ziehen(wiese(), h, false, {}, 1);
  assert.equal(hieb.nah.length, 1, "er schlaegt zu");
  assert.equal(nah.gegner[0]!.wartet, (2 * 14 + 1) * 5,
    "einmal von 128+n auf 127, dann noch einmal von n auf null");
});

test("Wer Schritte vor sich hat, behaelt die Richtung", () => {
  // `DEC SMSTPCTR / BPL MESJOBA`: Solange der Zaehler nicht unter null
  // geht, wird nicht neu gewuerfelt. Die Zufallsquelle liefert hier
  // immer 3 (nach rechts) - wuerde jeder Zug neu wuerfeln, bliebe die
  // Richtung trotzdem gleich, darum zaehlen wir die Schritte.
  const w = einWesen(NR("Fledermaus"), folge(0));
  const g = w.gegner[0]!;
  g.richtung = 3;                 // nach rechts
  g.schritte = 4;
  const h = held();
  const spalte0 = g.spalte;
  for (let i = 0; i < 4; i++) w.ziehen(wiese(), h, false, {}, 32);
  assert.equal(g.spalte, spalte0 + 4, "vier Felder geradeaus nach rechts");
  assert.equal(g.zeile, 50, "und keinen Schritt zur Seite");
  assert.equal(g.schritte, 0, "der Vorrat ist aufgebraucht");
});

test("Ein eingeschlossenes Wesen ruht, statt es weiter zu versuchen", () => {
  // `MESETJOBE` zaehlt `JOBDIRCTR` von vier herunter; sind alle vier
  // Richtungen versperrt, setzt `MESETJOBF` den langen Ruhejob.
  const nurWasser = new Bytekarte(
    new Uint8Array(200 * 200).fill(0 | 64), 200, 200, ["Wasser"],
  );
  const w = einWesen(NR("Fledermaus"), folge(0));
  const g = w.gegner[0]!;
  w.ziehen(nurWasser, held(), false, {}, 1);
  assert.equal(g.spalte, 50, "nirgends hin");
  assert.equal(g.wartet, (7 + 4 * 20) * 4, "RUHE_TAKTE mal tempo");
});

test("Stadtfiguren takten nach derselben ESPD-Tabelle — A43", () => {
  // `FIXPERS4C` ruft `JSR SETENEMYF`, und das holt `LDA ESPD,Y` mit
  // `FIXPTYP AND 31` als Index. Die Tabelle ist die der Stadtdiskette,
  // und die weicht an fuenfzehn Stellen von der Weltkartenfassung ab.
  const stadt = daten.stadtgegner;
  assert.equal(stadt[30]!.tempo, 2, "der Moench ist die flinkste Gestalt");
  assert.equal(stadt[2]!.tempo, 6, "der Oger die traegste");
  assert.equal(stadt[11]!.tempo, 5, "die Geisha dazwischen");
  // Dieselbe Gestalt ist draussen anders unterwegs als drinnen.
  assert.equal(daten.gegner[1]!.tempo, 4, "Spinne auf der Weltkarte");
  assert.equal(stadt[1]!.tempo, 3, "Spinne in der Stadt");
});

test("wandern setzt die Wartezeit aus dem Tempo", () => {
  // Dieselbe Rechnung wie beim Gegner, nur ohne Angriff: Ein Moench
  // braucht acht Takte zu je zwei Durchlaeufen, ein Oger acht zu sechs.
  const frei = () => true;
  const moench = { spalte: 5, zeile: 5, richtung: 3, bild: 0 as const,
                   wartet: 0, schritte: 2 };
  assert.equal(wandern(moench, 2, folge(0), null, frei), true);
  assert.equal(moench.wartet, 16, "8 mal Tempo 2");
  assert.equal(moench.spalte, 6, "und einen Schritt nach rechts");

  const oger = { spalte: 5, zeile: 5, richtung: 3, bild: 0 as const,
                 wartet: 0, schritte: 2 };
  assert.equal(wandern(oger, 6, folge(0), null, frei), true);
  assert.equal(oger.wartet, 48, "8 mal Tempo 6");
});

test("wandern gehorcht einer Vorgabe und meldet, wenn nichts geht", () => {
  const w = { spalte: 5, zeile: 5, richtung: 3, bild: 0 as const,
              wartet: 0, schritte: 9 };
  // `SETATTACK` ueberschreibt MOMJOB: die Vorgabe sticht den Wegvorrat.
  assert.equal(wandern(w, 4, folge(0), [0, -1], () => true), true);
  assert.equal(w.richtung, 0, "nach oben");
  assert.equal(w.zeile, 4);
  // Ringsum zu: vier Versuche, dann der lange Ruhejob.
  assert.equal(wandern(w, 4, folge(0), null, () => false), false);
  assert.equal(w.wartet, (7 + 4 * 20) * 4, "RUHE_TAKTE mal Tempo");
});


// -------------------------------------------------- Gegner in der Stadt

/** Eine gewöhnliche Stadt: nur Menschen, sofortiges Nachrücken. */
const STADT: Ortsregeln = {
  stadt: true, festerGegner: null, gegnerwahl: 0, nachruecken: 1,
};

test("SETCENEMY: Bit 3 trennt Menschen von Ungeheuern", () => {
  // `ORA #8` laesst nur Nummern mit gesetztem Bit 3 durch, `AND #$F7`
  // nur solche ohne. Geprueft ueber alle 256 Wuerfe.
  for (let w = 0; w < 256; w++) {
    const einer = () => w;
    assert.equal((stadtart(0, einer)! & 8) !== 0, true, `Wurf ${w}: Mensch`);
    assert.equal((stadtart(1, einer)! & 8) === 0, true, `Wurf ${w}: Ungeheuer`);
    assert.equal(stadtart(2, einer), w & 31, `Wurf ${w}: alles`);
    assert.equal(stadtart(3, einer), null, `Wurf ${w}: nichts`);
  }
  // Und das sind in der Stadttabelle wirklich die Menschen.
  for (const nr of [9, 11, 24, 25, 27, 30]) {
    assert.equal(nr & 8, 8, `${daten.stadtgegner[nr]!.name} hat Bit 3`);
  }
  for (const nr of [0, 1, 2, 4, 18, 19]) {
    assert.equal(nr & 8, 0, `${daten.stadtgegner[nr]!.name} hat es nicht`);
  }
});

/**
 * In einer Stadt einen Platz freilaufen lassen und besetzen.
 *
 * `SETETIMER` legt dort `SMSTPCTR` auf `CTYPSPD`, und `SETENEMY`
 * verbraucht den Zähler erst beim nächsten Durchlauf — darum der
 * `takt` davor. Danach so lange versuchen, bis die Platzsuche ein
 * freies Feld gefunden hat.
 */
function erscheineInStadt(regeln: Ortsregeln, zufall: Zufall) {
  const w = new Gegnerwelt(daten, zufall);
  w.setzeOrt(regeln);
  const k = wiese();
  const h = held();
  for (let i = 0; i < 40; i++) {
    w.takt(regeln.nachruecken);
    const g = w.erscheinenLassen(k, h);
    if (g) return g;
  }
  return undefined;
}

test("In der Stadt gibt es keine Begegnungsschwelle", () => {
  // Draussen haelt `SETMENDAT` den Drachen (Schwelle 250) vom
  // Anfaenger fern. Drinnen endet jeder Zweig von `SETCENEMY` mit
  // `CLC` - der Wurf 255 bringt also Art 31, ohne jede Pruefung.
  const g = erscheineInStadt({ ...STADT, gegnerwahl: 2 },
    folge(255, 0, 9, 3, 1, 2));
  assert.ok(g, "kein Gegner erschienen");
  assert.equal(g.art, 31, "Wurf 255 AND 31 - die staerkste Art des Spiels");
});

test("Eine Stadt mit festem Gegner bringt nur diesen", () => {
  // Hayagake-Do traegt CFIXTYP 30: `SETENEMY` prueft `BPL SETENEMYA`
  // und wuerfelt gar nicht erst.
  const g = erscheineInStadt({ ...STADT, festerGegner: 30 },
    folge(7, 0, 9, 3, 1, 2));
  assert.ok(g);
  assert.equal(g.art, 30, "der Moench, nicht der Wurf");
  assert.equal(daten.stadtgegner[30]!.name, "Mönch");
});

test("Drei Städte lassen überhaupt nichts erscheinen", () => {
  // Maho-Tori, Yogan-Haikyo und Mokuteki tragen 255: Die Bits 5 und 6
  // ergeben 96, und `SETCENC` antwortet mit `SEC`.
  const w = new Gegnerwelt(daten, folge(0, 0, 9, 3, 1, 2));
  w.setzeOrt({ ...STADT, gegnerwahl: 3 });
  for (let i = 0; i < 20; i++) w.erscheinenLassen(wiese(), held());
  assert.equal(w.gegner.length, 0, "ein sicherer Ort");
});

test("CTYPSPD ist die Nachrückzeit der Stadt", () => {
  // `SETETIMER` im Stadtzweig: `SMBITCTR` auf eins, `SMSTPCTR` auf
  // CTYPSPD. Teijnashi traegt 100, alle anderen hoechstens 4.
  assert.equal(wartezeit(folge(0), STADT), 1, "sofort wieder");
  assert.equal(wartezeit(folge(0), { ...STADT, nachruecken: 100 }), 100,
    "Teijnashi");
  // Draussen bleibt die alte Rechnung: ein bis vier Runden zu 256.
  assert.ok(wartezeit(folge(0, 0), WELTKARTE) >= 256, "die Weltkarte wartet");
});

test("In der Stadt wirkt der Fluch nicht", () => {
  // `MAPLOADR1` ueberschreibt `FIXENEMY` bei jedem Ortswechsel, und
  // `CITYLDIN` legt CFIXTYP hinein - nicht CURSETYP.
  const h = held();
  h.fluchTyp = 11;                       // draussen: nur noch Drachen
  const drinnen = erscheineInStadt({ ...STADT, gegnerwahl: 2 },
    folge(255, 0, 9, 3, 1, 2));
  assert.equal(drinnen?.art, 31, "die Stadt kennt den Fluch nicht");

  const w = new Gegnerwelt(daten, folge(255, 0, 9, 3, 1, 2));
  w.setzeOrt(WELTKARTE);
  const k = wiese();
  let draussen;
  for (let i = 0; i < 40 && !draussen; i++) {
    w.takt(1024);
    draussen = w.erscheinenLassen(k, h);
  }
  assert.equal(draussen?.art, 11, "draussen schon");
});

test("In der Stadt wird nicht gekämpft", () => {
  // `SETENEMYD`: `LDA MAPFLG / BNE SETENEMYF` überspringt das
  // Angriffsbit, und ohne Bit 6 kommt `MESETJOBC` nie zu `SETATTACK`.
  // Draußen wird ein Teil der Gestalten feindlich, drinnen keine —
  // über alle 256 Würfe und alle 32 Arten geprüft.
  for (let w = 0; w < 256; w++) {
    const g = erscheineInStadt(STADT, folge(w, 7, 3, 9, 50));
    if (g) assert.equal(g.feindlich, false, `Wurf ${w}`);
  }
  // Gegenprobe draußen: dort gibt es sie. Eine durchlaufende
  // Pseudofolge, damit der Viertelwurf auch einmal aufgeht.
  let zahl = 1;
  const streuend: Zufall = () => (zahl = (zahl * 37 + 11) & 255);
  let feindlichDraussen = 0;
  const d = new Gegnerwelt(daten, streuend);
  d.setzeOrt(WELTKARTE);
  const kd = wiese();
  const hd = held();
  for (let i = 0; i < 4000; i++) {
    d.takt(WELTKARTE.nachruecken);
    const g = d.erscheinenLassen(kd, hd);
    if (g) {
      if (g.feindlich) feindlichDraussen++;
      d.entfernen(g);
    }
  }
  assert.ok(feindlichDraussen > 0,
            "draußen muss es feindliche Gestalten geben");
});

test("Eine berührte Stadtfigur bleibt stehen", () => {
  // `KOLLIS2` setzt Bit 5 in `SMTYP`, und `MOVENEMY` überspringt eine
  // solche Figur. Draußen käme statt dessen der Hieb (`KOLL1EXE`).
  const k = wiese();
  const h = held();
  // Ein Sprite ist 16 Punkte breit und ein Feld ebenso: Zwei Figuren
  // auf benachbarten **ganzen** Feldern stoßen aneinander, überlappen
  // aber nicht — der VIC meldet dann keine Kollision. Erst der halbe
  // Schritt bringt sie zur Deckung. Figur auf 101/100.
  for (const [hs, hz, steht] of [
    [halbfeld(100), halbfeld(100), false],      // Nachbarfeld, nicht berührt
    [halbfeld(100) + 1, halbfeld(100), true],   // halb hinein: berührt
    [halbfeld(101) + 1, halbfeld(100), true],   // halb von rechts
    [halbfeld(100) + 1, halbfeld(100) + 1, true],   // halb schräg
    [halbfeld(100) + 1, halbfeld(101) + 1, false],  // zu weit nach unten
    [halbfeld(99) + 1, halbfeld(100), false],   // ein Feld zu weit links
  ] as [number, number, boolean][]) {
    const w = new Gegnerwelt(daten, folge(1, 2, 3, 4));
    w.setzeOrt(STADT);
    w.gegner.push({
      art: 9, spalte: 101, zeile: 100, trefferpunkte: 10,
      feindlich: false, richtung: 1, bild: 0, wartet: 1, schritte: 0,
    });
    h.halbSpalte = hs;
    h.halbZeile = hz;
    const vorher = { s: w.gegner[0]!.spalte, z: w.gegner[0]!.zeile };
    for (let i = 0; i < 30; i++) w.ziehen(k, h, false, {}, 4);
    const bewegt = w.gegner[0]!.spalte !== vorher.s
                || w.gegner[0]!.zeile !== vorher.z;
    assert.equal(!bewegt, steht, `Spieler auf ${hs}/${hz}`);
  }
});

test("Gestalten erscheinen nur an den Raendern des Bildes", () => {
  // `SETEPOS` würfelt eine der vier Kanten (`SETEPOS1`–`4`) und setzt die
  // Gestalt dorthin. Niemand taucht mitten im Bild auf.
  let z = 7;
  const w = new Gegnerwelt(daten, () => (z = (z * 37 + 11) & 255));
  const k = wiese();
  const h = held();
  const [hs, hz] = [feld(h.halbSpalte), feld(h.halbZeile)];
  const links = hs - FIGUR_SPALTE;
  const oben = hz - FIGUR_ZEILE;
  let geprueft = 0;
  for (let i = 0; i < 3000; i++) {
    // Ein Platz wird erst wieder frei, wenn seine Wartezeit abgelaufen ist.
    w.takt(64);
    const g = w.erscheinenLassen(k, h);
    if (!g) continue;
    geprueft++;
    const amRand = g.spalte === links
      || g.spalte === links + FENSTER_SPALTEN - 1
      || g.zeile === oben
      || g.zeile === oben + FENSTER_ZEILEN - 1;
    assert.ok(amRand,
      `Gestalt bei ${g.spalte}/${g.zeile} steht nicht am Rand `
      + `(Fenster ${links}..${links + FENSTER_SPALTEN - 1} / `
      + `${oben}..${oben + FENSTER_ZEILEN - 1})`);
    // Den Platz zurückgeben: die Gestalt läuft aus dem Bild (`SPRITEOFF`
    // ruft `SETETIMER`), dann ruht er noch eine Weile.
    g.spalte = links - 9;
    w.aufraeumen(h);
  }
  assert.ok(geprueft > 50, `nur ${geprueft} Gestalten geprüft`);
});

test("Eine an eine Kachelart gebundene Person verlaesst ihr Revier nicht", () => {
  // `SECHRCHKC`: `LDA MOMMART / AND #63 / CMP IC` — gleich heißt begehbar.
  // Eine Karte aus zwei Kachelarten, die Person steht auf Art 3.
  const felder = new Uint8Array(40 * 40).fill(2);
  for (let y = 10; y < 15; y++) for (let x = 10; x < 15; x++) felder[y * 40 + x] = 3;
  const karte = new Bytekarte(felder, 40, 40, ["a", "b", "c", "d"]);
  const person = {
    spalte: 12, zeile: 12, richtung: 1, bild: 0 as const, schritte: 0, wartet: 1,
  };
  let z = 3;
  const zufall = () => (z = (z * 37 + 11) & 255);
  for (let i = 0; i < 2000; i++) {
    wandern(person, 1, zufall, null,
      (x, y) => karte.begehbar(x, y) && karte.kachelAn(x, y) === 3);
  }
  assert.ok(person.spalte >= 10 && person.spalte < 15
         && person.zeile >= 10 && person.zeile < 15,
    `Person bei ${person.spalte}/${person.zeile} hat ihr Revier verlassen`);
  // Gegenprobe: ohne die Bindung läuft sie davon.
  const frei = {
    spalte: 12, zeile: 12, richtung: 1, bild: 0 as const, schritte: 0, wartet: 1,
  };
  z = 3;
  for (let i = 0; i < 2000; i++) {
    wandern(frei, 1, zufall, null, (x, y) => karte.begehbar(x, y));
  }
  assert.ok(frei.spalte < 10 || frei.spalte >= 15
         || frei.zeile < 10 || frei.zeile >= 15,
    "ohne Bindung müßte sie das Revier verlassen haben");
});

test("Jede Gestaltart hat ihren Standardsatz", () => {
  // `MTEXTLIST` ($7900), Index `SMTYP AND 31`.
  assert.equal(daten.zufallssprueche.length, 32);
  for (const [i, s] of daten.zufallssprueche.entries()) {
    assert.ok(s.length > 0, `Gestaltart ${i} ohne Satz`);
  }
  // Die Zuordnung gehört zur Stadttabelle, nicht zur Weltkarte: 24 ist
  // in der Stadt der Buddha und schweigt, 25 der Shugenja.
  assert.equal(daten.stadtgegner[24]?.name.toUpperCase(), "BUDDHA");
  assert.equal(daten.zufallssprueche[24], "...");
  assert.equal(daten.stadtgegner[25]?.name.toUpperCase(), "SHUGENJA");
  assert.match(daten.zufallssprueche[25]!, /VORZAUBERN/);
  assert.match(daten.zufallssprueche[0]!, /FLAP/);        // Fledermaus
  assert.match(daten.zufallssprueche[2]!, /OGER/);        // Oger
  assert.match(daten.zufallssprueche[31]!, /BAUER/);      // Bauern
});
