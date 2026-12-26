/**
 * Der Klang als AudioWorklet: hier läuft dasselbe wie im C64.
 *
 * Der Prozessor fährt den Baustein Takt für Takt mit 985 248 Hz und ruft
 * alle 19 656 Takte `bild()` — genau wie der Rasterinterrupt, der `SOUND`
 * einmal je Bild aufruft. Aus den Takten werden Abtastwerte in der Rate,
 * die der Browser vorgibt.
 */
import { Klangwerk } from "./klaenge";
import { TAKTE_JE_BILD, TAKT_PAL } from "./sid";

declare const sampleRate: number;
declare const registerProcessor: (name: string, k: unknown) => void;
declare abstract class AudioWorkletProcessor {
  readonly port: MessagePort;
  constructor();
}

export interface Klangbefehl {
  art: "melde" | "gestalt" | "laedt";
  klang?: number;
  stimme?: number;
  wert?: number;
}

class Klangprozessor extends AudioWorkletProcessor {
  private readonly werk = new Klangwerk();
  private readonly takteJeAbtastwert = TAKT_PAL / sampleRate;
  private bruchteil = 0;
  private bisBild = 0;

  constructor() {
    super();
    this.port.onmessage = (e: MessageEvent<Klangbefehl>) => {
      const b = e.data;
      if (b.art === "melde" && b.klang !== undefined) {
        this.werk.melde(b.klang, b.stimme === 1);
      } else if (b.art === "gestalt" && b.wert !== undefined) {
        this.werk.gestalt = b.wert;
      } else if (b.art === "laedt") {
        this.werk.laedt = b.wert === 1;
      }
    };
  }

  process(_eingang: unknown, ausgang: Float32Array[][]): boolean {
    const spur = ausgang[0]?.[0];
    if (!spur) return true;
    for (let i = 0; i < spur.length; i++) {
      this.bruchteil += this.takteJeAbtastwert;
      const takte = Math.floor(this.bruchteil);
      this.bruchteil -= takte;
      for (let t = 0; t < takte; t++) {
        if (this.bisBild <= 0) {
          // `bild()` meldet, was es selbst an Takten verbraucht hat.
          this.bisBild += TAKTE_JE_BILD - this.werk.bild();
        }
        this.werk.sid.takt();
        this.bisBild -= 1;
      }
      spur[i] = this.werk.sid.abtastwert();
    }
    return true;
  }
}

registerProcessor("klangwerk", Klangprozessor);
