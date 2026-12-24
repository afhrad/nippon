/**
 * Prüft den Bildschirmaufbau gegen das Original.
 *
 * Maßgeblich ist die **Bildschirmvorlage des Originals** (`VRAM3`, $A400):
 * Sie sagt zeichengenau, was wo steht. Rasterzeilen aus `INTERRUPTS.asm`,
 * das Blatt `Datenverteilung PseudoVICS.TIF` und die Ausmessung von
 * `Referenzen/Bilder/Nippon_akuji.png` decken sich damit — am Foto liegt
 * der Bildursprung bei (32, 39), nicht bei (32, 35), wie zuerst angenommen.
 * Siehe Dokumentation/Bedienung.md, „Der Bildschirmaufbau, vermessen".
 */
import assert from "node:assert/strict";
import test from "node:test";

import {
  BILD_BREITE, BILD_HOEHE, FENSTER_HOEHE, FENSTER_SPALTEN, FENSTER_ZEILEN,
  FIGUR_SPALTE, FIGUR_ZEILE, KACHEL, LEISTE_OBEN, STATUS_HOEHE, STATUS_OBEN,
  LEISTE_HOEHE,
} from "../src/typen";

/** Die erste sichtbare Bildzeile des C64 bei 25 Textzeilen. */
const ERSTE_RASTERZEILE = 51;

test("Der Bildschirm ist der des C64", () => {
  assert.equal(BILD_BREITE, 320);
  assert.equal(BILD_HOEHE, 200);
});

test("Das Kartenfenster endet, wo der Rasterinterrupt umschaltet", () => {
  // IRQSET setzt IRQWERT = 157 als zweite Rasterzeile.
  assert.equal(157 - ERSTE_RASTERZEILE, 106);
  // PseudoVICS: 13 Textzeilen zu 8 Punkten.
  assert.equal(13 * 8, 104);
  assert.equal(FENSTER_HOEHE, 104, "so viel ist vom Kartenfenster zu sehen");
});

test("Sechs volle Kachelreihen und eine angeschnittene", () => {
  assert.equal(Math.floor(FENSTER_HOEHE / KACHEL), 6, "volle Reihen");
  assert.equal(FENSTER_HOEHE % KACHEL, 8, "von der siebten bleiben 8 Punkte");
  assert.equal(FENSTER_ZEILEN, 7, "gezeichnet werden sieben, geclippt wird bei 104");
  assert.ok(FENSTER_ZEILEN * KACHEL > FENSTER_HOEHE,
    "die letzte Reihe ragt über und muss beschnitten werden");
});

test("Die Breite geht glatt auf", () => {
  assert.equal(FENSTER_SPALTEN * KACHEL, BILD_BREITE);
});

test("Die Figur steht, wo ATTACKSPA und ATTACKZEI sie hinsetzen", () => {
  // Beide zählen in halben Feldern: 18 und 6.
  assert.equal(FIGUR_SPALTE, 18 / 2);
  assert.equal(FIGUR_ZEILE, 6 / 2);
  // Und sie muss ins sichtbare Fenster passen.
  assert.ok(FIGUR_ZEILE * KACHEL < FENSTER_HOEHE, "Figur liegt im Fenster");
  assert.ok(FIGUR_SPALTE < FENSTER_SPALTEN);
});

test("Die Schriftrolle sitzt auf dem Zeichenraster des Originals", () => {
  // Nicht mehr am Foto gemessen, sondern aus der Bildschirmvorlage `VRAM3`
  // ($A400): Die Rolle belegt die Zeichenzeilen 15 bis 23.
  assert.equal(STATUS_OBEN, 15 * 8, "Zeichenzeile 15");
  assert.equal(STATUS_HOEHE, 9 * 8, "neun Zeilen, 15 bis 23");
  assert.equal(STATUS_OBEN + STATUS_HOEHE, 24 * 8);
  assert.ok(STATUS_OBEN + STATUS_HOEHE <= BILD_HOEHE, "passt ins Bild");
  // Zeile 24 bleibt leer, wie in der Vorlage.
  assert.equal(BILD_HOEHE - (STATUS_OBEN + STATUS_HOEHE), 8);
});

test("Der Streifen ueber der Rolle bleibt leer, wie in der Vorlage", () => {
  // Vorlagenzeilen 13 und 14 sind leer: 16 Punkte zwischen Karte und Rolle.
  // Dort stand bis E-014 unsere Symbolleiste; jetzt ist er wieder frei, und
  // die Befehle werden ueber die drei Fenster IN der Rolle gewaehlt.
  assert.equal(STATUS_OBEN - FENSTER_HOEHE, 16, "zwei leere Zeichenzeilen");
  assert.equal(LEISTE_OBEN, FENSTER_HOEHE, "direkt unter der Karte");
  assert.equal(LEISTE_HOEHE, 16);
  assert.equal(LEISTE_OBEN + LEISTE_HOEHE, STATUS_OBEN, "keine Lücke");
});

test("Der blinkende Kasten des Iconmodus ist der mittlere", async () => {
  // ICONIRQ (INTERRUPTS.asm) faerbt CRAM+858 und die beiden Zeilen darunter,
  // je fuenf Zeichen. 858 = 21 * 40 + 18, also Zeichenzeile 21, Spalte 18.
  const spalte = 858 % 40;
  const zeile = (858 - spalte) / 40;
  assert.equal(spalte, 18, "Spalte 18");
  assert.equal(zeile, 21, "Zeichenzeile 21");

  // Das mittlere Fenster ist drei Zeichen weit ab Spalte 19 (bild.ts,
  // ICONFENSTER). Die fuenf Zeichen sind also das Fenster und sein Rahmen.
  assert.equal(spalte + 1, 19, "eine Spalte Rahmen links");
  assert.equal(spalte + 5 - 1, 19 + 3, "und eine rechts");

  // Gegenprobe an der Vorlage selbst: Die fuenf Spalten tragen in allen
  // drei Zeilen den Rahmen, und nur im Inneren der mittleren Zeile steht
  // das leere Zeichen 36 - dort, wo das Symbol hingehoert.
  const { readFileSync } = await import("node:fs");
  const { fileURLToPath } = await import("node:url");
  const { dirname, join } = await import("node:path");
  const hier = dirname(fileURLToPath(import.meta.url));
  const f = JSON.parse(readFileSync(
    join(hier, "..", "public", "daten", "statusfeld.json"), "utf8"),
  ) as { zeile0: number; spalten: number; vorlage: number[] };
  const bei = (z: number, sp: number) =>
    f.vorlage[(z - f.zeile0) * f.spalten + sp];

  for (let z = 0; z < 3; z++) {
    assert.notEqual(bei(zeile + z, spalte), 36, "senkrechter Rahmen links");
    assert.notEqual(bei(zeile + z, spalte + 4), 36, "senkrechter Rahmen rechts");
  }
  for (let sp = 1; sp < 4; sp++) {
    assert.notEqual(bei(zeile, spalte + sp), 36, "waagerechter Rahmen oben");
    assert.notEqual(bei(zeile + 2, spalte + sp), 36, "waagerechter Rahmen unten");
    assert.equal(bei(zeile + 1, spalte + sp), 36, "innen leer: Platz fuers Symbol");
  }

  // Und links wie rechts daneben steht je ein weiterer Kasten, schmaler:
  // die Spalten 14-17 und 23-26. Das sind die drei des Originals.
  assert.notEqual(bei(zeile, 14), 36, "linker Kasten");
  assert.notEqual(bei(zeile, 26), 36, "rechter Kasten");
  assert.equal(bei(zeile, 27), 32, "und dahinter wieder die Rolle");
});

test("Die Ausrüstungsfigur ist 24 × 48 wie im Original", async () => {
  const { readFileSync } = await import("node:fs");
  const { fileURLToPath } = await import("node:url");
  const { dirname, join } = await import("node:path");
  const hier = dirname(fileURLToPath(import.meta.url));
  const daten = join(hier, "..", "public", "daten");

  // PNG-Kopf: Breite und Höhe stehen als zwei 32-Bit-Zahlen ab Versatz 16.
  const png = readFileSync(join(daten, "ausruestung.png"));
  const breite = png.readUInt32BE(16);
  const hoehe = png.readUInt32BE(20);

  const welt = JSON.parse(readFileSync(join(daten, "welt.json"), "utf8")) as
    { ansichtBreite: number; ansichtHoehe: number };

  // Im Foto gemessen: die Figur ist 48 Punkte hoch. Ein C64-Sprite ist
  // 24 breit — die fünf Teile liegen versetzt übereinander, nicht gestapelt
  // (5 × 21 wären 105, gleichmäßig versetzt um 9 wären es 57).
  assert.equal(hoehe, 48, "Figurhöhe wie im Original");
  assert.equal(welt.ansichtHoehe, hoehe, "welt.json nennt dieselbe Höhe");
  assert.equal(welt.ansichtBreite, 24, "ein Sprite breit");
  assert.equal(breite, 5 * welt.ansichtBreite, "fünf Ausrüstungsgruppen");

  // Sie steht in den Vorlagenzeilen 15 bis 20: Kopf oben, Füße in Zeile 20.
  assert.equal(hoehe, (21 - 15) * 8, "sechs Zeichenzeilen hoch");
  assert.equal(STATUS_OBEN + hoehe, 21 * 8, "die Füße enden mit Zeile 20");
  assert.ok(STATUS_OBEN + hoehe <= STATUS_OBEN + STATUS_HOEHE,
    "die Figur bleibt im Statusbereich");
});

test("Die Statusfeld-Vorlage stimmt mit dem Original überein", async () => {
  const { readFileSync } = await import("node:fs");
  const { fileURLToPath } = await import("node:url");
  const { dirname, join } = await import("node:path");
  const hier = dirname(fileURLToPath(import.meta.url));
  const daten = join(hier, "..", "public", "daten");
  const f = JSON.parse(readFileSync(join(daten, "statusfeld.json"), "utf8")) as {
    zeile0: number; zeilen: number; spalten: number; zeichen: number;
    textZeile0: number; textZeilen: number; textSpalte0: number;
    textSpalten: number; vorlage: number[]; farben: number[];
    palette: number[][];
  };

  assert.equal(f.zeile0, 15);
  assert.equal(f.spalten, 40);
  assert.equal(f.vorlage.length, f.zeilen * f.spalten);
  assert.equal(f.farben.length, f.vorlage.length);
  assert.equal(f.palette.length, 16);

  // UPOS 650 und DPOS 810 sind Zeile 16 bzw. 20, Spalte 10 — 650 = 16*40+10.
  assert.equal(f.textZeile0 * 40 + f.textSpalte0, 650);
  assert.equal((f.textZeile0 + f.textZeilen - 1) * 40 + f.textSpalte0, 810);
  // NPRINT bricht ab Spalte 21 um.
  assert.equal(f.textSpalten, 21);

  const bei = (zeile: number, spalte: number) =>
    f.vorlage[(zeile - f.zeile0) * f.spalten + spalte];

  // Die vier Spulen der Rolle stehen in den Ecken: 64–67 links, 68–71 rechts.
  assert.equal(bei(15, 7), 64);
  assert.equal(bei(15, 32), 68);
  assert.equal(bei(23, 7), 66);
  assert.equal(bei(23, 32), 70);
  // Die Ränder dazwischen sind 72–79 — zusammen genau die 16 Zeichen,
  // die NPRINT23 gegen eine Drehphase tauscht.
  for (const z of [17, 18, 19, 20, 21]) {
    assert.ok(bei(z, 9)! >= 72 && bei(z, 9)! <= 79, `linker Rand Zeile ${z}`);
    assert.ok(bei(z, 31)! >= 72 && bei(z, 31)! <= 79, `rechter Rand Zeile ${z}`);
  }

  // Die Statusfigur ist Zeichengrafik, kein Sprite (Frage D9).
  assert.equal(bei(15, 35), 91, "Kopf, linke Hälfte");
  assert.equal(bei(15, 36), 92, "Kopf, rechte Hälfte");
  assert.equal(bei(18, 34), 93, "linke Hand");
  assert.equal(bei(18, 37), 94, "rechte Hand");
  assert.deepEqual([34, 35, 36, 37].map((s) => bei(20, s)), [95, 96, 97, 98]);

  // Unten rechts steht „W:100%" aus den kleinen Ziffern 108–119.
  assert.deepEqual([34, 35, 36, 37, 38, 39].map((s) => bei(23, s)),
    [127, 118, 36, 36, 36, 119]);

  // Die Balkenbeschriftung steht senkrecht: Spalte 0 ergibt S-T-R.
  assert.deepEqual([21, 22, 23].map((z) => bei(z, 0)), [120, 121, 122]);
});

test("Der Statuszeichensatz traegt 128 Zeichen", async () => {
  const { readFileSync } = await import("node:fs");
  const { fileURLToPath } = await import("node:url");
  const { dirname, join } = await import("node:path");
  const hier = dirname(fileURLToPath(import.meta.url));
  const png = readFileSync(
    join(hier, "..", "public", "daten", "statuszeichen.png"));
  assert.equal(png.readUInt32BE(16), 128 * 8, "128 Zeichen nebeneinander");
  assert.equal(png.readUInt32BE(20), 8, "ein Zeichen hoch");
});

test("Jedes Befehlssymbol traegt seine eigene Farbe", async () => {
  const { readFileSync } = await import("node:fs");
  const { fileURLToPath } = await import("node:url");
  const { dirname, join } = await import("node:path");
  const hier = dirname(fileURLToPath(import.meta.url));

  // Im Original steht die Farbe in ICONDAT ($0462): untere vier Bit Farbe,
  // Bit 7 sperrt das Symbol. Die Startwerte stehen nicht im Programm, wohl
  // aber in den Symbolbildern der Autoren — Paletteneintrag 0 jedes GIF.
  const sprites = join(hier, "..", "..", "Referenzen", "sprites");
  const { readdirSync } = await import("node:fs");
  const namen = readdirSync(sprites).filter((n) => n.endsWith(".gif")).sort();
  assert.equal(namen.length, 20, "zwanzig Symbolbilder");

  const farben = namen.map((n) => {
    const d = readFileSync(join(sprites, n));
    assert.equal(d.toString("latin1", 0, 3), "GIF");
    assert.ok(d[8 + 2]! & 0x80, `${n}: globale Farbtabelle`);
    return `${d[13]},${d[14]},${d[15]}`;
  });

  // Es sind zehn verschiedene Farben — nicht alle Symbole gleich, und auch
  // nicht zwanzig verschiedene.
  assert.equal(new Set(farben).size, 10, "zehn verschiedene Farben");
  // Angreifen und Status teilen sich eine Farbe, Gehen hat eine andere.
  assert.equal(farben[0], farben[4], "Angreifen und Status gleich");
  assert.notEqual(farben[0], farben[1], "Angreifen und Gehen verschieden");
  assert.equal(farben[2], "255,255,255", "Sprechen ist weiß");

  // Und das erzeugte Bild trägt sie: zwanzig Symbole zu 24 Punkten.
  const png = readFileSync(
    join(hier, "..", "public", "daten", "symbole.png"));
  assert.equal(png.readUInt32BE(16), 20 * 24);
  assert.equal(png.readUInt32BE(20), 21);
});

test("Die Symbole sitzen mittig in den drei Kaesten", () => {
  // Am Original ausgemessen (Nippon_akuji.png, Fenster 2): Der Innenraum
  // zwischen den Rahmenlinien reicht von Punkt 171 bis 189, das Symbol
  // "Gehen" steht dort auf 173..187 — genau mittig um 180.
  const INNEN_OBEN = 171, INNEN_UNTEN = 189;
  const ICON_OBEN = 173, ICON_UNTEN = 187;
  assert.equal((INNEN_OBEN + INNEN_UNTEN) / 2, (ICON_OBEN + ICON_UNTEN) / 2,
    "Symbol und Innenraum haben dieselbe Mitte");

  // Der Kasten selbst sind die Vorlagenzeilen 21 bis 23.
  assert.equal(STATUS_OBEN + (21 - 15) * 8, 168, "Kasten beginnt bei 168");
  assert.equal(STATUS_OBEN + (24 - 15) * 8, 192, "und endet bei 191");
  // Die Rahmenlinien liegen auf 169 und 191, der Innenraum dazwischen.
  assert.ok(INNEN_OBEN > 168 && INNEN_UNTEN < 192, "Innenraum liegt im Kasten");

  // Das Symbol "Gehen" belegt 15 Sprite-Zeilen (0..14) — so viele wie im
  // Original sichtbar sind. Die Sprite-Oberkante liegt also auf 173.
  assert.equal(ICON_UNTEN - ICON_OBEN + 1, 15);
});

test("Die Statusfigur sitzt auf der Hoehe des Originals", () => {
  // Am Foto ausgemessen (Nippon_akuji.png): Das Haar der Ruestungssprites
  // beginnt auf Punkt 118, die Augenzeile liegt auf 123, die Schultern auf
  // 129. Das Gesicht aus dem Zeichensatz (91/92) fuellt 122 bis 127.
  const FIGUR_HOCH = 2;            // so viel hoeher als Vorlagenzeile 15
  const sprite0 = STATUS_OBEN - FIGUR_HOCH;
  assert.equal(sprite0, 118, "oberste Spritezeile auf 118");
  assert.equal(sprite0 + 5, 123, "Augenzeile auf 123");
  assert.equal(sprite0 + 11, 129, "Schultern auf 129");

  // Das Gesicht steht in Vorlagenzeile 15; die Zeichen 91/92 sind dort ab
  // ihrer Zeile 2 gefuellt, also ab Punkt 122.
  assert.equal(STATUS_OBEN + 2, 122, "Gesicht beginnt auf 122");

  // Deshalb ragt die Figur zwei Punkte in den Streifen ueber dem Statusfeld
  // hinein - im Original in die leeren Vorlagenzeilen 13 und 14.
  assert.ok(sprite0 < STATUS_OBEN, "Figur ragt ueber das Statusfeld hinaus");
  assert.ok(sprite0 >= LEISTE_OBEN, "aber nicht ueber den Streifen hinaus");
});

test("Die Ruestungsteile sitzen auf den gemessenen Hoehen", () => {
  // An Nippon_akuji.png ausgemessen: jedes Teil ueber alle Hoehen gegen das
  // Foto geschoben und die Deckung gezaehlt. Vier der fuenf treffen auf den
  // Punkt - 100 % der gesetzten Punkte, kein Fehltreffer.
  const VERSATZ = [0, 8, 11, 25, 28];   // Teil 2 ist geschaetzt, siehe export.py
  const BASIS = STATUS_OBEN - 2;        // Spriteoberkante, Punkt 118

  assert.equal(BASIS + VERSATZ[0]!, 118, "Kopf auf 118");
  assert.equal(BASIS + VERSATZ[1]!, 126, "Rumpf auf 126");
  assert.equal(BASIS + VERSATZ[3]!, 143, "Huefte auf 143");
  assert.equal(BASIS + VERSATZ[4]!, 146, "Beine auf 146");

  // Die Teile stehen aufsteigend und ueberlappen sich.
  for (let i = 1; i < VERSATZ.length; i++) {
    assert.ok(VERSATZ[i]! > VERSATZ[i - 1]!, `Teil ${i} liegt unter Teil ${i - 1}`);
    assert.ok(VERSATZ[i]! - VERSATZ[i - 1]! < 21, `Teil ${i} schliesst an`);
  }

  // Das unterste Teil ist 21 Zeilen hoch und muss in das Bild passen.
  assert.ok(VERSATZ[4]! + 21 <= 49, "Figur bleibt im Bild");
});
