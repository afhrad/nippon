import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Rolle, ROLLE_SPALTEN, ROLLE_ZEILEN, ZIFFERN } from "../src/rolle";
import type { Stadtdaten } from "../src/stadt";

const staedte = JSON.parse(
  readFileSync(new URL("../public/daten/staedte.json", import.meta.url), "utf8"),
) as { staedte: Stadtdaten[] };

const SIEBEN = ["EINS", "ZWEI", "DREI", "VIER", "FÜNF", "SECHS", "SIEBEN"];

test("Hoch und runter blättert, links bricht ab — wie NMENU", async () => {
  const r = new Rolle();
  const p = r.menue({ eintraege: SIEBEN });
  assert.equal(r.bild().hervor?.zeile, 0);
  r.taste("runter");
  assert.equal(r.bild().hervor?.zeile, 1);
  r.taste("hoch");
  assert.equal(r.bild().hervor?.zeile, 0);
  r.taste("links");
  assert.deepEqual(await p, { art: "abbruch" });
});

test("Der Zeiger bleibt an den Rändern stehen", async () => {
  const r = new Rolle();
  const p = r.menue({ eintraege: SIEBEN });
  for (let i = 0; i < 20; i++) r.taste("hoch");
  assert.equal(r.bild().hervor?.zeile, 0, "oben darüber hinaus");
  for (let i = 0; i < 20; i++) r.taste("runter");
  // Die Liste ist Einträge + Schlusszeile; der Zeiger steht auf der letzten.
  r.taste("feuer");
  assert.deepEqual(await p, { art: "abbruch" }, "die Schlusszeile bricht ab");
});

test("Die Liste rollt, wenn der Zeiger das Fenster verlässt", () => {
  const r = new Rolle();
  void r.menue({ eintraege: SIEBEN });
  assert.equal(r.bild().zeilen[0], "EINS");
  for (let i = 0; i < ROLLE_ZEILEN; i++) r.taste("runter");
  const b = r.bild();
  assert.equal(b.hervor?.zeile, ROLLE_ZEILEN - 1, "der Zeiger bleibt im Fenster");
  assert.equal(b.zeilen[0], "ZWEI", "oben ist eine Zeile hinausgerollt");
  r.abbrechen();
});

test("Ohne Bit 6 ist die Kopfzeile nicht wählbar", async () => {
  const r = new Rolle();
  const p = r.menue({ kopf: "WIE WIRD GESPROCHEN", eintraege: SIEBEN });
  assert.equal(r.bild().zeilen[0], "WIE WIRD GESPROCHEN");
  assert.equal(r.bild().hervor?.zeile, 1, "der Zeiger beginnt unter dem Kopf");
  for (let i = 0; i < 5; i++) r.taste("hoch");
  assert.equal(r.bild().hervor?.zeile, 1, "und kommt nicht hinauf");
  r.taste("feuer");
  assert.deepEqual(await p, { art: "gewaehlt", nr: 0 });
});

test("Mit Bit 6 ist die Kopfzeile wählbar — das Fragenmenü", async () => {
  const r = new Rolle();
  const p = r.menue({
    kopf: "TEXT NOCHMAL SEHEN", kopfWaehlbar: true, eintraege: ["BALD", "ESSEN"],
  });
  assert.equal(r.bild().hervor?.zeile, 0);
  r.taste("feuer");
  assert.deepEqual(await p, { art: "kopf" });
});

test("Die Zahl neben dem Eintrag steht rechtsbündig ab Spalte 16", () => {
  const r = new Rolle();
  void r.menue({ eintraege: ["REIS", "FISCH"], zahlen: [12, 250] });
  const zeile = r.bild().zeilen[0] ?? "";
  assert.equal(zeile.length, ROLLE_SPALTEN);
  assert.ok(zeile.startsWith("REIS"), zeile);
  assert.ok(zeile.endsWith("12"), zeile);
  r.abbrechen();
});

test("NINPUT läßt den Höchstwert nicht überschreiten", async () => {
  const r = new Rolle();
  const p = r.zahl("WIEVIEL", 42);
  // Auf der Einerstelle bis 9, das ist unter 42.
  for (let i = 0; i < 12; i++) r.taste("hoch");
  r.taste("links");                       // Zehnerstelle
  for (let i = 0; i < 12; i++) r.taste("hoch");
  r.taste("feuer");
  assert.equal(await p, 39, "9 Einer, 3 Zehner — die vierte Zehn wäre 49");
});

test("NINPUT hat fünf Stellen und beginnt bei den Einern", async () => {
  const r = new Rolle();
  const p = r.zahl("", 99999);
  assert.equal(r.bild().hervor?.laenge, 1, "eine Ziffer ist hervorgehoben");
  for (let i = 0; i < ZIFFERN; i++) r.taste("links");
  r.taste("hoch");                        // Zehntausenderstelle
  r.taste("feuer");
  assert.equal(await p, 10000);
});

test("Esc verwirft die Zahl", async () => {
  const r = new Rolle();
  const p = r.zahl("", 100);
  r.taste("hoch");
  r.taste("esc");
  assert.equal(await p, null);
});

test("Text wartet auf den Knopf und blättert seitenweise", async () => {
  const r = new Rolle();
  const viele = Array.from({ length: 8 }, (_, i) => `ZEILE ${i}`);
  const p = r.text(viele);
  assert.equal(r.bild().zeilen.length, ROLLE_ZEILEN);
  assert.equal(r.bild().zeilen[0], "ZEILE 0");
  r.taste("feuer");
  assert.equal(r.bild().zeilen[0], "ZEILE 5", "zweite Seite");
  r.taste("feuer");
  await p;
  assert.equal(r.offen, false);
});

test("Jede Person mit Fragen hat auch Antworten", () => {
  let mitFragen = 0;
  for (const s of staedte.staedte) {
    for (const p of s.personen) {
      if (!p.fragen.length) continue;
      mitFragen++;
      assert.ok(p.antworten.length >= p.fragen.length,
        `${s.name}/${p.name}: ${p.fragen.length} Fragen, ${p.antworten.length} Antworten`);
    }
  }
  assert.ok(mitFragen > 400, `nur ${mitFragen} Personen mit Fragen`);
});

test("Die Fragen sind kurze Stichwörter, die Antworten ganze Sätze", () => {
  const fragen: number[] = [];
  const antworten: number[] = [];
  for (const s of staedte.staedte) {
    for (const p of s.personen) {
      for (const f of p.fragen) fragen.push(f.length);
      for (const a of p.antworten) antworten.push(a.length);
    }
  }
  const mittel = (a: number[]): number => a.reduce((x, y) => x + y, 0) / a.length;
  assert.ok(mittel(fragen) < 12, `Fragen im Mittel ${mittel(fragen).toFixed(1)} Zeichen`);
  assert.ok(mittel(antworten) > 40,
    `Antworten im Mittel ${mittel(antworten).toFixed(1)} Zeichen`);
});

test("Händler haben eine Ladenoption und einen Abschied", () => {
  let haendler = 0;
  for (const s of staedte.staedte) {
    for (const p of s.personen) {
      if (!p.haendler) continue;
      haendler++;
      assert.equal(p.fragen.length, 1, `${s.name}/${p.name} hat ${p.fragen.length} Fragen`);
      assert.ok(p.antworten.length <= 2, `${s.name}/${p.name}`);
    }
  }
  assert.equal(haendler, 187, "187 Händler, wie in den Personendaten ausgezählt");
});
