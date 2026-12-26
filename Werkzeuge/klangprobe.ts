/**
 * Klangprobe: erzeugt die Klänge des Spiels als WAV-Dateien, damit man sie
 * neben die Mitschnitte in `Referenzen/Sounds/` legen und vergleichen kann.
 *
 *     cd Spiel && npx tsx ../Werkzeuge/klangprobe.ts [Zielverzeichnis]
 *
 * Ohne Angabe schreibt es nach `/tmp/klangprobe`. Die Dateien gehören nicht
 * ins Projekt — sie sind Prüfmaterial, kein Spielinhalt.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { Klangwerk, KLANGNAMEN, AUF_SCHIFF, AUF_PFERD } from "../Spiel/src/klaenge";
import { TAKTE_JE_BILD, TAKT_PAL } from "../Spiel/src/sid";

const RATE = 44100;
const TAKTE_JE_ABTASTWERT = TAKT_PAL / RATE;

/** Läßt das Klangwerk laufen und gibt die Schwingung zurück. */
function erzeuge(
  sekunden: number,
  regie: (werk: Klangwerk, bild: number) => void,
): Float32Array {
  const werk = new Klangwerk();
  const zahl = Math.floor(sekunden * RATE);
  const aus = new Float32Array(zahl);
  let bruch = 0;
  let bisBild = 0;
  let bildnr = 0;
  for (let i = 0; i < zahl; i++) {
    bruch += TAKTE_JE_ABTASTWERT;
    const takte = Math.floor(bruch);
    bruch -= takte;
    for (let t = 0; t < takte; t++) {
      if (bisBild <= 0) {
        regie(werk, bildnr++);
        // `bild` liefert die Takte, die der Interrupt selbst verbraucht hat.
        bisBild += TAKTE_JE_BILD - werk.bild();
      }
      werk.sid.takt();
      bisBild--;
    }
    aus[i] = werk.sid.abtastwert();
  }
  return aus;
}

/** Schreibt die Schwingung als WAV, sechzehn Bit, eine Spur. */
function wav(pfad: string, daten: Float32Array): void {
  const k = Buffer.alloc(44 + daten.length * 2);
  k.write("RIFF", 0);
  k.writeUInt32LE(36 + daten.length * 2, 4);
  k.write("WAVE", 8);
  k.write("fmt ", 12);
  k.writeUInt32LE(16, 16);
  k.writeUInt16LE(1, 20);
  k.writeUInt16LE(1, 22);
  k.writeUInt32LE(RATE, 24);
  k.writeUInt32LE(RATE * 2, 28);
  k.writeUInt16LE(2, 32);
  k.writeUInt16LE(16, 34);
  k.write("data", 36);
  k.writeUInt32LE(daten.length * 2, 40);
  let spitze = 0;
  for (let i = 0; i < daten.length; i++) {
    const v = daten[i]!;
    spitze = Math.max(spitze, Math.abs(v));
    k.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(v * 32767))), 44 + i * 2);
  }
  writeFileSync(pfad, k);
  console.log(`${pfad.split("/").pop()}  ${(daten.length / RATE).toFixed(2)} s`
    + `  Spitze ${spitze.toFixed(3)}`);
}

const ziel = process.argv[2] ?? "/tmp/klangprobe";
mkdirSync(ziel, { recursive: true });

// Jeder der vierzehn Klänge einzeln, einmal angestoßen.
for (let nr = 0; nr < KLANGNAMEN.length; nr++) {
  const name = KLANGNAMEN[nr]!.toLowerCase();
  wav(`${ziel}/${String(nr).padStart(2, "0")}-${name}.wav`,
    erzeuge(3, (w, b) => { if (b === 0) w.melde(nr); }));
}
// Gehen: alle acht Bilder eine Kachel, wie bei gehaltener Taste.
wav(`${ziel}/gehen.wav`, erzeuge(3, (w, b) => {
  if (b % 8 === 0) w.schritt();
}));
wav(`${ziel}/fliegen.wav`, erzeuge(3, (w, b) => {
  w.gestalt = AUF_PFERD;
  if (b % 8 === 0) w.schritt();
}));
// Das Meer braucht keinen Anstoß: Es rauscht, sobald die Gestalt das Schiff ist.
wav(`${ziel}/meer.wav`, erzeuge(8, (w) => { w.gestalt = AUF_SCHIFF; }));
