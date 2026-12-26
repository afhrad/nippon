/**
 * Die Browser-Seite des Klangs: Sie weiß nur, welcher Klang anzumelden ist,
 * und reicht ihn an das Worklet weiter — genau wie `SETVOICE1` im Original
 * nichts weiter tut, als eine Nummer zu hinterlegen.
 */
import type { Klangbefehl } from "./klangwerk-worklet";
import werkPfad from "./klangwerk-worklet.ts?worker&url";
import { AUF_PFERD, AUF_SCHIFF, ZU_FUSS, schrittklang } from "./klaenge";

export class Klang {
  private ctx: AudioContext | null = null;
  private knoten: AudioWorkletNode | null = null;
  private gestalt = ZU_FUSS;
  an = true;

  /** Erst nach einer Eingabe des Spielers — vorher läßt der Browser nicht. */
  async starten(): Promise<void> {
    if (this.ctx) {
      if (this.ctx.state === "suspended") await this.ctx.resume();
      return;
    }
    this.ctx = new AudioContext();
    await this.ctx.audioWorklet.addModule(werkPfad);
    this.knoten = new AudioWorkletNode(this.ctx, "klangwerk", {
      numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [1],
    });
    this.knoten.connect(this.ctx.destination);
    this.sende({ art: "gestalt", wert: this.gestalt });
    // Ein frisch erzeugter Kontext ruht, bis eine **echte** Eingabe des
    // Spielers ihn freigibt. Weil `starten` nur aus dem Tastenereignis
    // heraus gerufen wird, ist das hier der Augenblick dafür.
    await this.ctx.resume();
  }

  private sende(befehl: Klangbefehl): void {
    this.knoten?.port.postMessage(befehl);
  }

  /** `SETVOICE1` / `SETVOICE2`. */
  melde(klang: number, zweiteStimme = false): void {
    if (!this.an) return;
    this.sende({ art: "melde", klang, stimme: zweiteStimme ? 1 : 0 });
  }

  /** `SHAPE`: entscheidet über den Schrittklang und über das Meer. */
  setzeGestalt(wert: number): void {
    if (this.gestalt === wert) return;
    this.gestalt = wert;
    this.sende({ art: "gestalt", wert });
  }

  /**
   * `MAPMOVEC`: `LDA SHAPE / LSR / ADC #7`. Zu Fuß Klang 7 (Schritte), zu
   * Pferd Klang 8 (Flügel). Auf dem Schiff schweigt der Schritt — dort
   * rauscht das Meer.
   */
  schritt(): void {
    const klang = schrittklang(this.gestalt);
    if (klang !== null) this.melde(klang);
  }

  /** Abschalten, ohne den Baustein anzuhalten. */
  schalten(an: boolean): void {
    this.an = an;
    if (!an) void this.ctx?.suspend();
    else void this.ctx?.resume();
  }
}

export { AUF_PFERD, AUF_SCHIFF, ZU_FUSS };
