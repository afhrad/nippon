/**
 * Der Trefferblitz — `HITIRQ` in INTERRUPTS.asm.
 *
 * Im Original gibt es keine Trefferzeile in der Schriftrolle. Daß ein
 * Hieb gesessen hat, **sieht** man: Das getroffene Sprite wechselt rasch
 * die Farbe, einmal durch die ganze Palette, bis es wieder bei seiner
 * eigenen ankommt.
 *
 * ```asm
 * HITIRQ    LDA HITIRQFLG
 *           BEQ HITIRQX
 *           LDX #7
 *           STA IA
 * HITIRQA   ASL IA              ; Bit für Bit durch die acht Sprites
 *           BCC HITIRQB
 *           JSR HITIRQ1
 * HITIRQB   DEX
 *           BPL HITIRQA
 * HITIRQX   RTS
 *
 * HITIRQ1   INC V1+19,X         ; eine Farbe weiter
 *           LDA V1+19,X
 *           AND #15
 *           STA IB
 *           LDA SMCOL,X         ; die eigene Farbe des Sprites
 *           AND #15
 *           CMP IB
 *           BNE HITIRQ1X        ; noch nicht dort: weiterzählen
 *           LDA ZWEIERPOT,X
 *           EOR #255
 *           AND HITIRQFLG
 *           STA HITIRQFLG       ; angekommen: das Bit löschen
 * HITIRQ1X  RTS
 * ```
 *
 * Der Blitz endet also von selbst, und zwar genau dann, wenn die Farbe
 * einmal herum ist — sechzehn Rahmen, rund 320 Millisekunden. Das ist
 * dieselbe Technik wie beim Flackern der magischen Waffe (`MEQUIPIRQ`),
 * nur einmalig statt immerfort.
 *
 * `HITIRQFLG` ist eine Bitmaske über die acht Sprites. Bit 0 ist der
 * Spieler, die übrigen sind die Gegner — gesetzt wird sie an zwei
 * Stellen:
 *
 * ```asm
 * GETHITYES LDA ZWEIERPOT,Y     ; Y ist OPFER: 0 der Spieler, sonst Gegner
 *           ORA HITIRQFLG
 *           STA HITIRQFLG
 *
 * CALCABI   ...
 *           CPX #3              ; die Trefferpunkte sinken
 *           BNE CALCAMI
 *           LDA #1              ; also blitzt der Spieler
 *           ORA HITIRQFLG
 * ```
 */

/** Ein Rahmen — so oft zählt `HITIRQ` die Farbe weiter. */
export const BLITZ_MS = 1000 / 50;

/** Sechzehn Farben, also sechzehn Rahmen bis zurück zur eigenen. */
export const BLITZ_FARBEN = 16;

/** Wie lange ein Blitz dauert: gut ein Drittel einer Sekunde. */
export const BLITZ_DAUER_MS = BLITZ_FARBEN * BLITZ_MS;

/**
 * Wer gerade blitzt und seit wann. Der Schlüssel ist die Spritenummer:
 * 0 für den Spieler, sonst die Nummer des Gegners plus eins — genau die
 * Bitstellen von `HITIRQFLG`.
 */
export class Trefferblitze {
  private readonly seit = new Map<number, number>();

  /** Ein Treffer: Das Sprite fängt an zu blitzen. */
  melde(sprite: number, jetzt: number): void {
    this.seit.set(sprite, jetzt);
  }

  /** Der Spieler wurde getroffen — `LDA #1 / ORA HITIRQFLG`. */
  meldeSpieler(jetzt: number): void {
    this.melde(0, jetzt);
  }

  /** Ein Gegner wurde getroffen; Sprite 0 gehört dem Spieler. */
  meldeGegner(nr: number, jetzt: number): void {
    this.melde(nr + 1, jetzt);
  }

  /**
   * Welche Farbe dieses Sprite gerade trägt, oder `null`, wenn es nicht
   * blitzt. Null heißt: die eigene Farbe, wie immer.
   */
  farbe(sprite: number, jetzt: number): number | null {
    const start = this.seit.get(sprite);
    if (start === undefined) return null;
    const schritt = Math.floor((jetzt - start) / BLITZ_MS);
    if (schritt >= BLITZ_FARBEN) {
      this.seit.delete(sprite);
      return null;
    }
    // `INC V1+19,X`: eine Farbe weiter je Rahmen, von der eigenen aus.
    return (schritt + 1) % BLITZ_FARBEN;
  }

  /** Blitzt überhaupt noch etwas? */
  get leer(): boolean {
    return this.seit.size === 0;
  }

  /** Alles löschen — beim Kampfende und beim Neustart. */
  leeren(): void {
    this.seit.clear();
  }
}
