/** Prüft die Klangautomaten gegen `INTERRUPTS.asm`. */
import assert from "node:assert/strict";
import test from "node:test";

import {
  FLUEGEL, GATE, GONG, HIEB, KEY, Klangwerk, KLANGNAMEN, SCHRITTE, SHOTSND,
  SNDDAT, SNDPRIOR, AUF_SCHIFF, FLOETE, ZU_FUSS,
} from "../src/klaenge";
import {
  RAUSCHEN, SYNC, Sid, DREIECK, GATE as GATEBIT, TAKT_PAL,
} from "../src/sid";

/** Ein Bild nach dem anderen, und was dabei im Schattenregister steht. */
function lauf(w: Klangwerk, bilder: number): Uint8Array[] {
  const aus: Uint8Array[] = [];
  for (let i = 0; i < bilder; i++) {
    w.bild();
    aus.push(Uint8Array.from(w.schatten(0)));
  }
  return aus;
}

test("Es sind vierzehn Klaenge mit je acht Bytes", () => {
  assert.equal(SNDDAT.length, 14);
  assert.equal(KLANGNAMEN.length, 14);
  assert.equal(SNDPRIOR.length, 14);
  for (const z of SNDDAT) assert.equal(z.length, 8);
});

test("Kein Klang nutzt die Synchronisation", () => {
  // Wo Sync im Spiel liefe, muesste die Nachbildung eine Stimme an die
  // andere koppeln. `SNDDAT` zeigt: nirgends.
  for (const [i, z] of SNDDAT.entries()) {
    assert.equal(z[4]! & SYNC, 0, `${KLANGNAMEN[i]} ohne Sync`);
  }
});

test("Der Schritt ist Rauschen auf Frequenz 0600", () => {
  const z = SNDDAT[SCHRITTE]!;
  assert.equal(z[0], 0);
  assert.equal(z[1], 6, "Frequenz hoch = 6");
  assert.equal(z[4]! & RAUSCHEN, RAUSCHEN);
  assert.equal(z[4]! & GATEBIT, GATEBIT);
  assert.equal(z[7], 4, "vier Bilder je Stufe");
});

test("Der Schritt klingt zweimal, mit Pause dazwischen", () => {
  // `SND7`: drei Stufen zu je vier Bildern — Ton, Pause, Ton.
  const w = new Klangwerk();
  w.melde(SCHRITTE);
  const bilder = lauf(w, 14);
  const gate = bilder.map((b) => b[4]! & 1);
  assert.deepEqual(gate.slice(0, 4), [1, 1, 1, 1], "erster Ton");
  assert.deepEqual(gate.slice(4, 8), [0, 0, 0, 0], "Pause");
  assert.equal(bilder[8]![1], 5, "zweiter Ton eine Stufe tiefer");
  assert.deepEqual(gate.slice(8, 12), [1, 1, 1, 1], "zweiter Ton");
  assert.equal(w.laufend(), 255, "nach zwoelf Bildern ist Ruhe");
});

test("Zu Pferd schlaegt es mit den Fluegeln, aufwaerts", () => {
  const w = new Klangwerk();
  w.melde(FLUEGEL);
  const bilder = lauf(w, 24);
  // `SND8`: elf Stufen zu je zwei Bildern, die Frequenz steigt um $0100.
  assert.equal(bilder[0]![1], 15, "Anfang bei $0F00");
  const hoehen = bilder.map((b) => b[1]!);
  assert.ok(hoehen[20]! > hoehen[2]!, "die Tonhoehe steigt");
  assert.equal(SNDDAT[FLUEGEL]![4]! & RAUSCHEN, RAUSCHEN, "auch Rauschen");
});

test("Das Tor geht in den Schluessel ueber", () => {
  // `SND6BON`: `LDA #10 / STA STYP,X` — GATE endet als KEY.
  const w = new Klangwerk();
  w.melde(GATE);
  for (let i = 0; i < 200 && w.laufend() === GATE; i++) w.bild();
  assert.equal(w.laufend(), KEY, "aus dem Tor wird der Schluessel");
});

test("Der Gong nimmt sich die zweite Stimme", () => {
  const w = new Klangwerk();
  w.melde(GONG);
  w.bild();
  assert.equal(w.laufend(1), 127, "Stimme 2 klingt mit, ohne Automaten");
  assert.equal(w.schatten(1)[1], 0x08, "mit eigener Frequenz aus SND9DAT");
  for (let i = 0; i < 60; i++) w.bild();
  assert.equal(w.laufend(0), 255, "nach fuenfzig Bildern beide still");
  assert.equal(w.laufend(1), 255);
});

test("Die Floete spielt zehn Toene abwaerts", () => {
  const w = new Klangwerk();
  w.melde(FLOETE);
  const hoehen: number[] = [];
  for (let i = 0; i < 200 && w.laufend() === FLOETE; i++) {
    w.bild();
    const h = w.schatten(0)[1]!;
    if (hoehen.at(-1) !== h) hoehen.push(h);
  }
  assert.equal(hoehen[0], 39, "erster Ton $27DF");
  assert.ok(hoehen.includes(19), "letzter Ton $13EF");
  assert.ok(hoehen.indexOf(19) > hoehen.indexOf(39), "und er kommt spaeter");
  assert.equal(w.laufend(), 255, "danach ist die Melodie aus");
});

test("Die Rangfolge entscheidet, wer wen verdraengt", () => {
  const w = new Klangwerk();
  w.melde(SCHRITTE);                 // Rang 1
  w.melde(HIEB);                     // Rang 0 — zu schwach
  assert.equal(w.laufend(), SCHRITTE);
  w.melde(GATE);                     // Rang 2 — setzt sich durch
  assert.equal(w.laufend(), GATE);
});

test("Jede Waffe hat ihren Klang", () => {
  assert.equal(SHOTSND.length, 20);
  assert.equal(SHOTSND[5], 1, "Katana klingt");
  assert.equal(SHOTSND[2], 2, "Shuriken zischt");
  assert.equal(SHOTSND[9], 3, "Dai-Kyu schiesst");
  assert.equal(SHOTSND[17], 11, "die Kanone kracht");
  assert.equal(SHOTSND[19], 0, "blosse Haende schlagen");
});

// --- Das Meer -----------------------------------------------------------

test("Die dritte Stimme rauscht von Anfang an, aber stumm", () => {
  const w = new Klangwerk();
  w.bild();
  assert.equal(w.sid.stimmen[2]!.steuerung, 0x81, "Rauschen, Gate offen");
  assert.ok(w.sid.dritteStumm, "zu Fuss hoert man sie nicht");
});

test("Auf dem Schiff wird das Meer hoerbar und wogt", () => {
  const w = new Klangwerk();
  w.gestalt = AUF_SCHIFF;
  w.bild();
  assert.ok(!w.sid.dritteStumm, "Bit 7 von $D418 faellt");
  const hoehen = new Set<number>();
  for (let i = 0; i < 400; i++) {
    w.bild();
    for (let t = 0; t < 19656; t++) w.sid.takt();
    hoehen.add(w.sid.stimmen[2]!.frequenz >> 8);
  }
  assert.ok(hoehen.size > 1, "die Frequenz wandert");
  for (const h of hoehen) {
    assert.ok(h >= 0x20 && h <= 0x2f, `$${h.toString(16)} liegt im Band 20-2F`);
  }
  w.gestalt = ZU_FUSS;
  w.bild();
  assert.ok(w.sid.dritteStumm, "an Land schweigt es wieder");
});

// --- Der Baustein -------------------------------------------------------

test("Das Rauschen laeuft als Schieberegister, nicht als Zufall", () => {
  const a = new Sid(), b = new Sid();
  for (const s of [a, b]) { s.schreibe(1, 6); s.schreibe(4, RAUSCHEN | 1); }
  const folgeA: number[] = [], folgeB: number[] = [];
  for (let i = 0; i < 5000; i++) {
    a.takt(); b.takt();
    if (i % 97 === 0) { folgeA.push(a.ausgang()); folgeB.push(b.ausgang()); }
  }
  assert.deepEqual(folgeA, folgeB, "zweimal derselbe Lauf");
  assert.ok(new Set(folgeA).size > 10, "aber kein stehender Wert");
});

test("Die Huellkurve steigt und faellt", () => {
  const s = new Sid();
  s.schreibe(1, 20);
  s.schreibe(5, 0x44);          // Anstieg 4, Abfall 4
  s.schreibe(6, 0x00);          // kein Halten, Ausklang 0
  s.schreibe(4, DREIECK | 1);   // Gate auf
  let hoch = 0;
  for (let i = 0; i < 400000; i++) {
    s.takt();
    hoch = Math.max(hoch, s.stimmen[0]!.huellkurve);
  }
  assert.equal(hoch, 255, "der Anstieg erreicht die Spitze");
  s.schreibe(4, DREIECK);       // Gate zu
  for (let i = 0; i < 400000; i++) s.takt();
  assert.equal(s.stimmen[0]!.huellkurve, 0, "und faellt danach auf null");
});

test("Der Abtastwert mittelt ueber die Takte, er greift nicht heraus", () => {
  // Der Baustein gibt mit knapp einer Million Werten je Sekunde aus. Wer
  // daraus jeden zweiundzwanzigsten herausgreift, faltet alles oberhalb von
  // 22 kHz zurueck in den hoerbaren Bereich; beim Rauschen wird der Klang
  // hoerbar zu hell. An `Referenzen/Sounds/schiff.mp3` gemessen lag der
  // Spektralschwerpunkt ohne Mittelung bei 6513 Hz statt 3918; mit
  // Mittelung bei 3386, und das bei einer Aufnahme, der die MP3-Pressung
  // alles oberhalb von 12 kHz genommen hat.
  const w = new Klangwerk();
  w.gestalt = AUF_SCHIFF;
  w.bild();
  for (let i = 0; i < 20000; i++) w.sid.takt();   // Huellkurve hochfahren
  w.sid.abtastwert();

  // Der Abtastwert ist genau das arithmetische Mittel der Momentanwerte.
  for (let runde = 0; runde < 50; runde++) {
    let summe = 0;
    const TAKTE = 22;
    for (let t = 0; t < TAKTE; t++) {
      w.sid.takt();
      summe += w.sid.ausgang();
    }
    assert.ok(Math.abs(w.sid.abtastwert() - summe / TAKTE) < 1e-12,
      "der Abtastwert ist das Mittel der Takte, nicht der letzte von ihnen");
  }

  // Und das glaettet die Kanten. Das Rauschen des Bausteins wechselt
  // langsamer als wir abtasten — beim Meer nur alle paar tausend Takte —,
  // darum steht zwischen den Kanten ein fester Wert und Mitteln aendert
  // dort nichts. Entscheidend ist der Sprung selbst: Herausgegriffen faellt
  // er in voller Hoehe zwischen zwei Abtastwerte und traegt Obertoene bis
  // weit ueber die halbe Abtastrate hinaus, gemittelt wird er zur Rampe.
  const groessterSprung = (reihe: number[]): number => {
    let m = 0;
    for (let i = 1; i < reihe.length; i++) m = Math.max(m, Math.abs(reihe[i]! - reihe[i - 1]!));
    return m;
  };
  const gemittelt: number[] = [];
  const gegriffen: number[] = [];
  for (let i = 0; i < 4000; i++) {
    for (let t = 0; t < 22; t++) w.sid.takt();
    gegriffen.push(w.sid.ausgang());
    gemittelt.push(w.sid.abtastwert());
  }
  assert.ok(groessterSprung(gemittelt) > 0, "die gemittelte Reihe traegt Signal");
  assert.ok(groessterSprung(gemittelt) < groessterSprung(gegriffen),
    `der groesste Sprung muss gemittelt kleiner sein: `
    + `${groessterSprung(gemittelt).toFixed(5)} gegen `
    + `${groessterSprung(gegriffen).toFixed(5)}`);
});

test("Ohne Meldung bleibt es still, und der Gong trifft seinen Ton", () => {
  // Gegen `Referenzen/Sounds/gong.mp3` gemessen: 130,1 Hz in der Aufnahme
  // wie in unserer Nachbildung. `SNDDAT` nennt $08B4 = 2228 Schritte, und
  // 2228 * 985248 / 2^24 sind 130,8 Hz.
  const SCHRITT_HZ = TAKT_PAL / 16777216;
  const gong = SNDDAT[GONG]!;
  const frequenz = (gong[1]! << 8) + gong[0]!;
  assert.equal(frequenz, 0x08b4);
  assert.ok(Math.abs(frequenz * SCHRITT_HZ - 130.8) < 0.1,
    "der Gong steht auf 130,8 Hz");

  // Ohne Meldung ruehrt sich nichts: im Browser gegengemessen, Spitze 0.
  const w = new Klangwerk();
  let spitze = 0;
  for (let i = 0; i < 20000; i++) {
    w.sid.takt();
    spitze = Math.max(spitze, Math.abs(w.sid.abtastwert()));
  }
  assert.equal(spitze, 0, "zu Fuss und ohne Meldung ist es still");
});
