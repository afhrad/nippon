/**
 * `ICON17C` — die Landkarte, die man in einer Stadt findet.
 *
 * Sie zeigt **die Stadt**, in der man sie findet, nicht die Welt:
 * `ICON17C` nennt zuerst `CITYNAME`, und `I17CEXLD` liest `MAPRAM`.
 * Darin steht in der Stadt die Stadtkarte, denn `CITYLOADC` lädt sie
 * bei `CITYLDIN` dorthin:
 *
 * ```asm
 * CITYLOADC JSR SETLDFLGS
 *           LDA #1
 *           STA MAPFLG        ; wir sind in einer Stadt
 *           ...
 * CITYLDIN  JSR MULT8BIT
 *           ...
 *           LDX #MAPRAM<
 *           LDY #MAPRAM>
 *           LDA #16           ; 16 Sektoren a 256 Byte
 *           JSR NLOAD         ; = 4096 Felder = 64 x 64
 * ```
 *
 * Auch der Standort kommt aus der Stadt: `ICON17C` rechnet ihn aus
 * `CSCANPTR`, dem Zeiger in die Stadtkarte.
 *
 * Das Bild selbst entsteht Kachel für Kachel:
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
 * Zwei Bit heißt vier Farben für vierundsechzig Stadtkacheln. Wir
 * haben keine solche Beschränkung und nehmen die kennzeichnende Farbe
 * der Kachel aus dem Kachelstreifen — dieselbe Fläche, nur feiner
 * aufgelöst.
 */

/**
 * Die Kante der Stadtkarte.
 *
 * `MAPRAM` faßt 4096 Bytes: `CITYLDIN` lädt 16 Sektoren à 256. Eine
 * Stadt ist damit genau 64 × 64 Felder groß — die Landkarte zeigt sie
 * ganz, ohne Ausschnitt und ohne Blockgrenze.
 */
export const STADT_KANTE = 64;

/**
 * Die kennzeichnende Farbe jeder Kachel aus dem Kachelstreifen.
 *
 * Gemittelt sieht eine C64-Kachel matt aus: Sie besteht meist aus
 * wenigen hellen Punkten auf schwarzem Grund, und der Durchschnitt zieht
 * alles ins Dunkle. Das Original hatte dieses Problem nicht — es wählte
 * je Kachel **eine** von vier Farben und bekam kräftige Flächen. Wir
 * nehmen darum die häufigste Farbe, die nicht der Hintergrund ist: So
 * wird das Dach rot und der Weg grau, wie es sich gehört.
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
