/**
 * Die Klangroutinen aus `INTERRUPTS.asm`, Abschnitt `;--- SOUNDROUTINEN`.
 *
 * Vierzehn kleine Zustandsautomaten, je einer für einen Klang, die einmal
 * je Bild einen Schritt tun. Sie schreiben nicht in den SID, sondern in das
 * Schattenregister `SSID`; `SOUNDCOPY` überträgt es am Ende jedes Bildes.
 *
 * Alles hier ist Zeile für Zeile übersetzt — auch die Eigenheiten: daß
 * `SNDCTR` dasselbe Byte ist wie `SSID+7`, daß `SND6` am Ende in `SND10`
 * übergeht, daß `SND9` die zweite Stimme an sich reißt.
 *
 * Siehe Dokumentation/Klaenge.md.
 */
import { Sid } from "./sid";

export const HIEB = 0, KLING = 1, SHURIKEN = 2, PFEIL = 3, KLIMPERN = 4;
export const CAST = 5, GATE = 6, SCHRITTE = 7, FLUEGEL = 8, GONG = 9;
export const KEY = 10, EXPLOSION = 11, VERSETZEN = 12, FLOETE = 13;
// Klang 12 heißt hier VERSETZEN und nicht nach einem der beiden Labels, die
// ihn auslösen. `TELFIELDC` gibt ihn, wenn der Teleport angekommen ist,
// `MAGFIELDC`, wenn das magische Feld den Spieler weggetragen hat: beides
// ist dasselbe Ereignis. Der Mitschnitt `Referenzen/Sounds/teleport.mp3`
// trägt diesen Klang, `magicgate.mp3` dagegen Klang 6 — das Tor, das sich
// in `TELFIELDA` öffnet.

export const KLANGNAMEN = [
  "HIEB", "KLING", "SHURIKEN", "PFEIL", "KLIMPERN", "CAST", "GATE",
  "SCHRITTE", "FLUEGEL", "GONG", "KEY", "EXPLOSION", "VERSETZEN", "FLOETE",
] as const;

/** `SNDDAT`: sieben SID-Register je Klang, dann die Anfangsdauer. */
export const SNDDAT: readonly (readonly number[])[] = [
  [0, 0, 0, 0, 129, 0x28, 0x08, 20],      // HIEB
  [100, 0, 0, 0, 21, 0x08, 0x08, 20],     // KLING
  [0, 38, 0, 0, 0x11, 0x00, 0xf0, 1],     // SHURIKEN
  [0, 37, 0, 0, 0x81, 0x0b, 0x09, 1],     // PFEIL
  [0, 0, 0, 0, 0x11, 0x05, 0x45, 5],      // KLIMPERN
  [0, 0, 0, 0, 0x10, 0x04, 0xc4, 3],      // CAST
  [0, 4, 10, 1, 0x41, 0xd0, 0xf0, 2],     // GATE
  [0, 6, 0, 0, 0x81, 0x01, 0x04, 4],      // SCHRITTE
  [0, 15, 0, 0, 0x81, 0xa0, 0xf8, 2],     // FLUEGEL
  [0xb4, 0x08, 0, 0, 0x11, 0x0a, 0, 50],  // GONG
  [0, 44, 0, 0, 0x81, 0x03, 0x00, 2],     // KEY
  [144, 1, 0, 0, 0x81, 0x08, 0x4a, 10],   // EXPLOSION
  [0, 0x4e, 0, 0, 0x21, 0x88, 0x8c, 1],   // VERSETZEN (Ankunft)
  [0, 0, 0, 0, 0x10, 0x64, 0xd6, 5],      // FLOETE
];

/** `SNDPRIOR`: wer wen verdrängen darf. */
export const SNDPRIOR = [0, 0, 0, 0, 2, 2, 2, 1, 1, 1, 2, 1, 2, 1];

/** `SND4DAT`: die elf Tonhöhen des Klimperns. */
const SND4DAT = [17167, 21629, 25721, 34334, 19269, 22915, 28871, 32487,
                 38539, 43258, 45830];

/** `SND9DAT`: womit der Gong die zweite Stimme belegt. */
const SND9DAT = [0x98, 0x08, 0, 0, 0x11, 0x0a, 0, 50];

/** `SND13DAT`: die Melodie der Flöte — Frequenz, Tondauer, Pausendauer. */
const SND13DAT = [
  [223, 39, 6, 6], [223, 39, 6, 9], [134, 35, 3, 3], [165, 31, 3, 3],
  [223, 29, 3, 3], [156, 26, 3, 3], [181, 23, 3, 3], [239, 19, 6, 6],
  [239, 19, 6, 6], [239, 19, 6, 6], [0, 0, 0, 255],
];

/** `SHOTSND` bei `$75D0`: welcher Klang zu welcher Waffe gehört. */
export const SHOTSND = [1, 1, 2, 0, 0, 1, 3, 0, 3, 3, 1, 1, 1, 1, 1, 2, 3,
                        11, 0, 0];

/** `SHAPE`: zu Fuß, auf dem Schiff, zu Pferd. */
export const ZU_FUSS = 0, AUF_SCHIFF = 1, AUF_PFERD = 2;

/**
 * Was die Schleife in `SND4C` an Rechenzeit verbraucht, geschätzt: Sie liest
 * `RANDOM` neu, bis ein anderer Wert kommt, und `RANDOM` ist der Ausgang der
 * dritten Stimme — der ändert sich nur, wenn der Baustein weiterläuft. Im
 * Original vergehen dabei die Zyklen der Schleife; hier müssen wir sie von
 * Hand vergehen lassen, sonst stünde sie still.
 */
const SND4C_ZYKLEN = 25;

/**
 * `MAPMOVEC` rechnet die Gestalt in den Klang um: `LDA SHAPE / LSR / ADC #7`.
 * Aus 0 (zu Fuß) wird 7, aus 2 (zu Pferd) wird 8. Für das Schiff — Gestalt
 * 1 — ergäbe die Rechnung ebenfalls 7, doch dort kommt sie nie an: das
 * Schiff bewegt sich über `SHIPEXE`, nicht über `MAPMOVEC`.
 */
export function schrittklang(gestalt: number): number | null {
  if (gestalt === AUF_SCHIFF) return null;
  return SCHRITTE + (gestalt >> 1);
}

export class Klangwerk {
  readonly sid = new Sid();

  /** `STYP`: welcher Klang auf welcher Stimme läuft. 255 = keiner. */
  private readonly styp = [255, 255];
  /** `SSID`, acht Bytes je Stimme. Das achte **ist** `SNDCTR`. */
  private readonly ssid = [new Uint8Array(8), new Uint8Array(8)];
  private readonly sctr1 = [0, 0];
  private readonly sctr2 = [0, 0];
  /** `VOL`: die Gesamtlautstärke, die nur `CAST` anrührt. */
  private vol = 15;
  /** `IA`, die Zwischenablage, die sich `SND7` und `SND10` teilen. */
  private ia = 0;

  /** `SHAPE` — entscheidet, ob das Meer zu hören ist. */
  gestalt = ZU_FUSS;
  /** `INITFLG`: beim Laden schweigt alles. */
  laedt = false;

  private shpSndCtr = 1;
  private shpSndDat = 7;
  /** Takte, die ein Bild über den Interrupt hinaus verbraucht hat. */
  private verbraucht = 0;

  constructor() {
    this.ssid[0]![7] = 255;
    this.ssid[1]![7] = 255;
    // `SIDINIT`: Stimme 3 rauscht von der ersten Sekunde an, nur
    // stummgeschaltet. Erst auf dem Schiff hört man sie.
    this.sid.schreibe(14 + 5, 0x11);
    this.sid.schreibe(14 + 6, 0x11);
    this.sid.schreibe(14 + 4, 0x81);
    // `SOUNDCOPY` setzt in jedem Bild Bit 7 von SID+24, solange die Gestalt
    // nicht das Schiff ist. Hier wird derselbe Stand schon vor dem ersten
    // Bild hergestellt, sonst rauschte das Meer eine Fünfzigstelsekunde
    // lang durch die Stube.
    this.sid.schreibe(24, 128 | this.vol);
  }

  /**
   * `MAPMOVEC`: `LDA SHAPE / LSR / ADC #7`. Jeder wirkliche Schritt gibt
   * einen Laut — zu Fuß Klang 7 (`SCHRITTE`), zu Pferd Klang 8
   * (`FLUEGEL`). Auf dem Schiff schweigt er: dort rauscht das Meer.
   */
  schritt(): void {
    const klang = schrittklang(this.gestalt);
    if (klang !== null) this.melde(klang);
  }

  /** `RANDOM EQU SID+27`: der Ausgang der dritten Stimme, obere acht Bit. */
  private random(): number {
    return this.sid.stimmen[2]!.welle(this.sid.stimmen[1]!) >> 4;
  }

  /** `SETVOICE1` und `SETVOICE2`. */
  melde(klang: number, zweiteStimme = false): void {
    const v = zweiteStimme ? 1 : 0;
    const neu = SNDPRIOR[klang] ?? 0;
    const laufend = this.styp[v]!;
    if (laufend < 0x80) {
      if ((SNDPRIOR[laufend] ?? 0) >= neu) return;   // `BCS SETVOICEX`
      this.ssid[v]![7] = 255;
    }
    this.styp[v] = klang;
  }

  /** `SOUND`: ein Bild. Liefert die dabei verbrauchten Taktzyklen. */
  bild(): number {
    this.verbraucht = 0;
    for (const v of [0, 1]) {
      const typ = this.styp[v]!;
      if (typ >= 0x80 || typ === 127) continue;
      this.soundexe(v);
    }
    this.shipsnd();
    this.soundcopy();
    return this.verbraucht;
  }

  /** `SOUNDEXE`: den Automaten einen Schritt weiterschalten. */
  private soundexe(v: number): void {
    const y = v === 0 ? 0 : 7;
    const s = this.ssid[v]!;
    s[7] = (s[7]! - 1) & 0xff;                      // `DEC SNDCTR,X`
    const n = s[7]! >= 0x80;                        // Flag N
    const z = s[7] === 0;                           // Flag Z
    this.automat(this.styp[v]!, v, y, n, z);
  }

  private automat(typ: number, v: number, y: number, n: boolean,
                  z: boolean): void {
    switch (typ) {
      case HIEB: return this.snd0(v, y, n, z);
      case KLING: return this.snd1(v, y, n, z);
      case SHURIKEN: return this.snd2(v, y, n, z);
      case PFEIL: return this.snd3(v, y, n, z);
      case KLIMPERN: return this.snd4(v, y, n, z);
      case CAST: return this.snd5(v, y, n, z);
      case GATE: return this.snd6(v, y, n, z);
      case SCHRITTE: return this.snd7(v, y, n, z);
      case FLUEGEL: return this.snd8(v, y, n, z);
      case GONG: return this.snd9(v, y, n, z);
      case KEY: return this.snd10(v, y, n, z);
      case EXPLOSION: return this.snd11(v, y, n, z);
      case VERSETZEN: return this.snd12(v, y, n, z);
      case FLOETE: return this.snd13(v, y, n, z);
    }
  }

  /** `SNDSET`: die Grundeinstellung des Klangs in das Schattenregister. */
  private sndset(v: number): void {
    const quelle = SNDDAT[this.styp[v]!];
    if (!quelle) return;
    for (let i = 0; i < 8; i++) this.ssid[v]![i] = quelle[i]!;
  }

  /** `SNDOFF`: Gate zu, Stimme frei. Schreibt **direkt** in den SID, weil
   * `SOUNDCOPY` eine abgemeldete Stimme nicht mehr überträgt. */
  private sndoff(v: number, y: number): void {
    this.sid.schreibe(4 + y, this.ssid[v]![4]! & 254);
    this.styp[v] = 255;
    this.ssid[v]![7] = 255;
  }

  // --- Die vierzehn Automaten ------------------------------------------

  private snd0(v: number, y: number, n: boolean, z: boolean): void {
    if (n) {
      this.sndset(v);
      this.ssid[v]![1] = ((this.random() & 7) + 8) & 0xff;
      return;
    }
    if (z) this.sndoff(v, y);
  }

  private snd1(v: number, y: number, n: boolean, z: boolean): void {
    if (n) {
      this.sndset(v);
      this.ssid[v]![1] = ((this.random() & 15) + 16) & 0xff;
      return;
    }
    if (z) this.sndoff(v, y);
  }

  private snd2(v: number, y: number, n: boolean, z: boolean): void {
    const s = this.ssid[v]!;
    if (n) {
      this.sctr1[v] = 7;
      this.sndset(v);
      // `SND2ON` fällt nach `SND2A` durch.
    } else if (!z) return;
    this.sctr1[v] = (this.sctr1[v]! - 1) & 0xff;
    if (this.sctr1[v] === 0) return this.sndoff(v, y);
    s[7] = 1;
    s[1] = (s[1]! + 4) & 0xff;
  }

  private snd3(v: number, y: number, n: boolean, z: boolean): void {
    const s = this.ssid[v]!;
    if (n) return this.sndset(v);
    if (!z) return;
    s[7] = (s[7]! + 1) & 0xff;
    s[1] = (s[1]! - 1) & 0xff;
    if (s[1]! < 12) this.sndoff(v, y);
  }

  private snd4(v: number, y: number, n: boolean, z: boolean): void {
    const s = this.ssid[v]!;
    if (n) {
      this.sndset(v);
      this.sctr1[v] = 8;
      // `SND4ON` fällt nach `SND4A` durch.
    } else if (!z) return;
    this.sctr1[v] = (this.sctr1[v]! - 1) & 0xff;
    if (this.sctr1[v] === 0) return this.sndoff(v, y);
    s[7] = 5;
    let wert = 0;
    for (let versuch = 0; versuch < 100; versuch++) {
      wert = this.random() & 15;
      if (wert >= 11) wert >>= 1;
      if (wert !== this.sctr2[v]) break;
      for (let t = 0; t < SND4C_ZYKLEN; t++) this.sid.takt();
      this.verbraucht += SND4C_ZYKLEN;
    }
    this.sctr2[v] = wert;
    const ton = SND4DAT[wert] ?? 0;
    s[0] = ton & 0xff;
    s[1] = (ton >> 8) & 0xff;
  }

  private snd5(v: number, y: number, n: boolean, z: boolean): void {
    const s = this.ssid[v]!;
    if (n) {
      this.sndset(v);
      this.vol = 0;
      this.sctr1[v] = 0;
      this.sctr2[v] = 1;
      // `SND5ON` fällt nach `SND5A` durch.
    } else if (!z) return;
    s[7] = (s[7]! + 1) & 0xff;
    if (this.sctr2[v] !== 0) {
      this.sctr1[v] = (this.sctr1[v]! + 1) & 0xff;
      if (this.sctr1[v]! < 6) {
        this.ia = ((this.sctr1[v]! << 2) + 50) & 0xff;
        s[1] = (this.random() & 15) ^ this.ia;
        s[4] = 0x11;
        return;
      }
      this.sctr1[v] = 0;
      s[4] = 0x10;
      this.vol = (this.vol + 1) & 0xff;
      if (this.vol < 16) return;
      // `SND5BON`
      this.sid.schreibe(4 + y, 0);
      this.sctr2[v] = 0;
      s[1] = 43;
      s[4] = 0x81;
      s[5] = 0x09;
      s[6] = 0x09;
      this.vol = (this.vol - 1) & 0xff;
    }
    // `SND5BA`
    s[1] = (s[1]! - 1) & 0xff;
    if (s[1]! < 10) this.sndoff(v, y);
  }

  private snd6(v: number, y: number, n: boolean, z: boolean): void {
    const s = this.ssid[v]!;
    if (n) {
      this.sndset(v);
      this.sctr1[v] = 20;
      // `SND6ON` fällt nach `SND6A` durch.
    } else if (!z) return;
    s[7] = 5;
    this.sctr1[v] = (this.sctr1[v]! - 1) & 0xff;
    if (this.sctr1[v] !== 0) {
      s[0] = s[0]! ^ 32;
      return;
    }
    // `SND6BON`: das Tor fällt ins Schloß — der Klang geht in KEY über.
    this.sndoff(v, y);
    this.sid.schreibe(4 + y, 0);
    this.styp[v] = KEY;
    s[7] = 255;
  }

  private snd7(v: number, y: number, n: boolean, z: boolean): void {
    if (n) {
      this.sndset(v);
      this.sctr1[v] = 3;
      return;
    }
    if (!z) return;
    this.sctr1[v] = (this.sctr1[v]! - 1) & 0xff;
    if (this.sctr1[v] === 0) return this.sndoff(v, y);
    this.ia = 5;
    this.snd7bin(v, y, 4);
  }

  /** `SND7BIN`: den `KEY` und die `SCHRITTE` teilen sich dieses Stück. */
  private snd7bin(v: number, y: number, dauer: number): void {
    const s = this.ssid[v]!;
    s[7] = dauer;
    if (this.sctr1[v] === 2) {
      this.sid.schreibe(4 + y, 0);
      s[4] = 0;
      return;
    }
    s[1] = this.ia;
    s[4] = 0x81;
  }

  private snd8(v: number, y: number, n: boolean, z: boolean): void {
    const s = this.ssid[v]!;
    if (n) {
      this.sndset(v);
      this.sctr1[v] = 11;
      return;
    }
    if (!z) return;
    if (this.sctr1[v]! >= 0x80) return this.sndoff(v, y);
    s[7] = 2;
    this.sctr1[v] = (this.sctr1[v]! - 1) & 0xff;
    if (this.sctr1[v] === 0) {
      s[7] = 30;
      this.sid.schreibe(4 + y, 0x80);
      s[4] = 0x80;
      return;
    }
    s[7] = 2;
    s[1] = (s[1]! + 1) & 0xff;
  }

  private snd9(v: number, y: number, n: boolean, z: boolean): void {
    if (n) {
      this.sndset(v);
      // Der Gong reißt die zweite Stimme an sich und legt dort einen
      // eigenen Satz ab; 127 heißt „klingt mit, hat aber keinen Automaten".
      for (let i = 0; i < 8; i++) this.ssid[1]![i] = SND9DAT[i]!;
      this.styp[1] = 127;
      return;
    }
    if (!z) return;
    // Nach fünfzig Bildern verstummen beide Stimmen zugleich.
    this.sndoff(v, y);
    this.sid.schreibe(4 + 7, 0);
    this.styp[1] = 255;
    this.ssid[1]![7] = 255;
  }

  private snd10(v: number, y: number, n: boolean, z: boolean): void {
    if (n) {
      this.sndset(v);
      this.sctr1[v] = 3;
      return;
    }
    if (!z) return;
    this.sctr1[v] = (this.sctr1[v]! - 1) & 0xff;
    if (this.sctr1[v] === 0) return this.sndoff(v, y);
    this.ia = 30;
    this.snd7bin(v, y, 2);
  }

  private snd11(v: number, y: number, n: boolean, z: boolean): void {
    if (n) return this.sndset(v);
    if (z) this.sndoff(v, y);
  }

  private snd12(v: number, y: number, n: boolean, z: boolean): void {
    const s = this.ssid[v]!;
    if (n) {
      this.sndset(v);
      this.sctr1[v] = 0;
      return;
    }
    if (!z) return;
    s[7] = (s[7]! + 1) & 0xff;
    this.sctr1[v] = (this.sctr1[v]! + 1) & 0xff;
    if (this.sctr1[v] === 0) return this.sndoff(v, y);
    if (this.sctr1[v] === 64) s[4] = (s[4]! - 1) & 0xff;
    // `LSR`, dann fünfmal `ASL / ROL IA`: die unteren Bits wandern in die
    // Frequenz, die oberen in den Zählerstand.
    const carry = this.sctr1[v]! & 1;
    let a = this.sctr1[v]! >> 1;
    let ia = 0;
    for (let i = 0; i < 5; i++) {
      ia = ((ia << 1) | ((a >> 7) & 1)) & 0xff;
      a = (a << 1) & 0xff;
    }
    s[0] = a;
    let hoch = (ia + (carry ? 0x51 : 0x4e) + carry) & 0xff;
    // `ADC #$4E / BNE SND12C`: wird das null, addiert der Code noch einmal.
    if (carry === 0 && hoch === 0) hoch = (hoch + 0x51) & 0xff;
    s[1] = hoch;
  }

  private snd13(v: number, y: number, n: boolean, z: boolean): void {
    const s = this.ssid[v]!;
    if (n) {
      this.sndset(v);
      this.sctr2[v] = 255;
      // `SND13ON` fällt nach `SND13A` durch.
    } else if (!z) return;
    if ((s[4]! & 1) !== 0) {           // `LSR / BCS SND13C`: Ton läuft
      s[4] = (s[4]! - 1) & 0xff;       // Gate zu — die Pause
      s[7] = this.sctr1[v]!;
      return;
    }
    this.sctr2[v] = (this.sctr2[v]! + 1) & 0xff;
    const ton = SND13DAT[this.sctr2[v]!];
    if (!ton) return this.sndoff(v, y);
    s[0] = ton[0]!;
    s[1] = ton[1]!;
    s[7] = ton[2]!;
    if (ton[3]! >= 0x80) return this.sndoff(v, y);
    this.sctr1[v] = ton[3]!;
    s[4] = (s[4]! + 1) & 0xff;         // Gate auf
  }

  // --- Das Meer und die Übertragung ------------------------------------

  /** `SHIPSND`: ein Zufallslauf, der die dritte Stimme wogen läßt. */
  private shipsnd(): void {
    this.shpSndCtr = (this.shpSndCtr - 1) & 0xff;
    if (this.shpSndCtr !== 0) return;
    this.shpSndCtr = 10;
    if ((this.random() & 15) >= this.shpSndDat) this.shpSndDat += 1;
    else this.shpSndDat -= 1;
    this.shpSndDat &= 0xff;
    this.sid.schreibe(15, (this.shpSndDat + 32) & 0xff);
  }

  /** `SOUNDCOPY`: Schattenregister in den SID, und die Lautstärke. */
  private soundcopy(): void {
    // Bit 7 schaltet die dritte Stimme stumm — außer auf dem Schiff.
    const stumm = this.laedt || this.gestalt !== AUF_SCHIFF ? 128 : 0;
    this.sid.schreibe(24, stumm | this.vol);
    for (const v of [0, 1]) {
      if (this.styp[v]! >= 0x80) continue;
      const y = v === 0 ? 0 : 7;
      for (let i = 0; i < 7; i++) this.sid.schreibe(y + i, this.ssid[v]![i]!);
    }
  }

  // --- Für die Prüfung --------------------------------------------------

  /** Welcher Klang auf einer Stimme läuft, 255 wenn keiner. */
  laufend(stimme = 0): number { return this.styp[stimme]!; }
  /** Das Schattenregister, wie es gerade aussieht. */
  schatten(stimme = 0): Uint8Array { return this.ssid[stimme]!; }
  lautstaerke(): number { return this.vol; }
}
