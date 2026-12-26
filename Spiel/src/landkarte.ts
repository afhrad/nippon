/**
 * `ICON17C` — die Landkarte, die man in einer Stadt findet.
 *
 * Sie zeigt keine Stadt, sondern die **Weltkarte**: den 64 × 64 Kacheln
 * großen Block, in dem der Held gerade steht. Das Original schaltet dazu
 * in den Mehrfarben-Bitmapmodus und baut das Bild Kachel für Kachel aus
 * `MAPRAM` auf:
 *
 * ```asm
 * I17CEXLD  LDA MAPRAM
 *           AND #63
 *           TAX
 *           LDA ZSKOLDAT,X    ; die Farbe dieser Kachel
 *           ASL / ROL D       ; die oberen zwei Bits ins Bitmapbyte
 *           ASL / ROL D
 *           INC I17CEXLD+1
 * ```
 *
 * Vier Kacheln füllen ein Byte — zwei Bit je Kachel, mehr hat der
 * Mehrfarbenmodus nicht. Jedes Byte wird zweimal geschrieben
 * (`STA (ZPA),Y / INY / STA (ZPA),Y`), die Karte also waagerecht
 * verdoppelt. Danach wartet `WAITBUTTN`, und `MAPONSCR` holt das
 * Spielbild zurück.
 *
 * Zwei Bit heißt vier Farben für sechzig Geländearten. Wir haben keine
 * solche Beschränkung und nehmen die Durchschnittsfarbe der Kachel aus
 * dem Kachelstreifen — dieselbe Fläche, nur feiner aufgelöst.
 */

/** `MAPRAM` faßt 4096 Bytes: `CITYLDIN` lädt 16 Sektoren à 256. */
export const BLOCK_KANTE = 64;

export interface Blocklage {
  /** Linke obere Ecke des Blocks in Weltkoordinaten. */
  spalte: number;
  zeile: number;
  /** Wo der Held darin steht, 0 bis 63. */
  helSpalte: number;
  helZeile: number;
}

/**
 * Welcher Kartenblock gilt gerade?
 *
 * Das Original hat immer nur einen Block im Speicher; welcher, entscheidet
 * sich beim Nachladen an der Blockgrenze. Wir rechnen ihn aus der
 * Heldenposition aus, was aufs selbe hinausläuft.
 */
export function blockLage(spalte: number, zeile: number): Blocklage {
  const s = Math.floor(spalte / BLOCK_KANTE) * BLOCK_KANTE;
  const z = Math.floor(zeile / BLOCK_KANTE) * BLOCK_KANTE;
  return { spalte: s, zeile: z, helSpalte: spalte - s, helZeile: zeile - z };
}

/**
 * Die kennzeichnende Farbe jeder Kachel aus dem Kachelstreifen.
 *
 * Gemittelt sieht eine C64-Kachel matt aus: Sie besteht meist aus
 * wenigen hellen Punkten auf schwarzem Grund, und der Durchschnitt zieht
 * alles ins Dunkle. Das Original hatte dieses Problem nicht — es wählte
 * je Kachel **eine** von vier Farben und bekam kräftige Flächen. Wir
 * nehmen darum die häufigste Farbe, die nicht der Hintergrund ist: So
 * wird der Wald grün und das Wasser blau, wie es sich gehört.
 *
 * Der Streifen liegt waagerecht: Kachel `n` beginnt bei `n * punkte`.
 */
export function kachelfarben(bild: ImageData, punkte: number,
    anzahl: number): string[] {
  const farben: string[] = [];
  for (let k = 0; k < anzahl; k++) {
    const zaehler = new Map<string, number>();
    for (let y = 0; y < punkte; y++) {
      for (let x = 0; x < punkte; x++) {
        const i = ((y * bild.width) + k * punkte + x) * 4;
        if ((bild.data[i + 3] ?? 0) < 128) continue;
        const r = bild.data[i] ?? 0;
        const g = bild.data[i + 1] ?? 0;
        const b = bild.data[i + 2] ?? 0;
        // Reines Schwarz ist bei C64-Kacheln der Grund, keine Aussage.
        if (r < 24 && g < 24 && b < 24) continue;
        const f = `rgb(${r},${g},${b})`;
        zaehler.set(f, (zaehler.get(f) ?? 0) + 1);
      }
    }
    let beste = "rgb(0,0,0)";
    let oft = 0;
    for (const [f, n] of zaehler) if (n > oft) { oft = n; beste = f; }
    farben.push(beste);
  }
  return farben;
}
