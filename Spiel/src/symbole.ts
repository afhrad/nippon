/**
 * Welche Befehlssymbole gerade verfügbar sind — nach `ICONCHK` in NIPPON.asm.
 *
 * Das Original hält für jedes der zwanzig Symbole ein Byte in `ICONDAT`
 * ($0462): die unteren vier Bit sind die Farbe, **Bit 7 sperrt das Symbol**.
 * `ICONCHK` läuft bei jedem Bildaufbau durch und setzt oder löscht das Bit
 * je nach Spielzustand; `NEXTICON` überspringt beim Blättern die gesperrten.
 *
 * Sieben Symbole rührt `ICONCHK` nie an — sie sind immer verfügbar: Gehen,
 * Ausrüstung, Status, Programm, Essen, Suchen, Schlafen.
 *
 * `MAPFLG` ist 1 in der Stadt und 0 auf der Weltkarte (`CITYLOAD` setzt es,
 * `MAPLOAD` löscht es).
 */

/** Der Spielzustand, soweit er über die Symbole entscheidet. */
export interface Symbollage {
  /** MAPFLG: in einer Stadt statt auf der Weltkarte. */
  inStadt: boolean;
  /** INCENSE: Weihrauch im Gepäck. */
  weihrauch?: boolean;
  /** ARTEFAKTS, unteres Nibble: benutzbare Gegenstände. */
  artefakteBenutzbar?: boolean;
  /** ARTEFAKTS Bit 7: das Teleport-Artefakt. */
  teleportArtefakt?: boolean;
  /** ARTEFAKTS+1 Bit 0: erlaubt das Spruchlernen. */
  spruchArtefakt?: boolean;
  /** SWIM: Schwimmen ist möglich. */
  schwimmfaehig?: boolean;
  /** SHAPE: in fremder Gestalt. */
  gestalt?: boolean;
  /** MOMSTR: steht im Wasser. */
  imWasser?: boolean;
  /** INFRA: Infravision wirkt. */
  infravision?: boolean;
  /** UHR: die Uhr ist vorhanden. */
  uhr?: boolean;
  /** HIDE: Verstecken ist möglich. */
  verstecken?: boolean;
  /** ATTACKFLG: im Angriffsmodus. */
  imKampf?: boolean;
  /** KEY: ein Schlüssel im Gepäck. */
  schluessel?: boolean;
  /** MSENSEI: beim Sensei das Zaubern gelernt. */
  magieGelernt?: boolean;
}

/**
 * Ist Symbol `nr` (1–20) verfügbar? Die Fälle stehen in der Reihenfolge,
 * in der `ICONCHK` sie prüft.
 */
export function verfuegbar(nr: number, l: Symbollage): boolean {
  switch (nr) {
    case 1:  return !l.inStadt;                       // Angreifen: MAPFLG = 0
    case 3:  return l.inStadt;                        // Sprechen: nur Stadt
    case 6:  return !!l.weihrauch;                    // Meditieren: INCENSE
    case 8:  return !!l.spruchArtefakt;               // Spruch lernen
    case 9:  return !!l.magieGelernt;                 // Zaubern: MSENSEI
    case 10: return !l.gestalt && !!l.schwimmfaehig && !!l.imWasser;
    case 11: return !!l.teleportArtefakt && !l.inStadt;
    case 13: return !!l.infravision;                  // INFRA
    case 14: return l.inStadt;                        // Gold sammeln
    case 15: return !!l.uhr;                          // Zeit: UHR
    case 16: return !!l.artefakteBenutzbar;           // Benutzen
    case 19: return !!l.verstecken && !l.gestalt && !l.imKampf;
    case 20: return !!l.schluessel && l.inStadt;      // Öffnen
    // 2 Gehen, 4 Ausrüstung, 5 Status, 7 Programm, 12 Essen, 17 Suchen,
    // 18 Schlafen — von ICONCHK nie angerührt.
    default: return true;
  }
}

/** Die Nummern aller verfügbaren Symbole, aufsteigend. */
export function verfuegbare(l: Symbollage): number[] {
  const n: number[] = [];
  for (let i = 1; i <= 20; i++) if (verfuegbar(i, l)) n.push(i);
  return n;
}

/**
 * Das nächste verfügbare Symbol in einer Richtung, zyklisch — `NEXTICON1`.
 * Gibt es keines, bleibt es bei `von`.
 */
export function naechstes(von: number, richtung: 1 | -1, l: Symbollage): number {
  for (let i = 1; i <= 20; i++) {
    const nr = ((von - 1 + richtung * i + 20 * 20) % 20) + 1;
    if (verfuegbar(nr, l)) return nr;
  }
  return von;
}

/**
 * Die drei Symbole der Kästen unter der Schriftrolle: links das
 * vorhergehende, in der Mitte das **gewählte**, rechts das nächste.
 * Alle drei sind verfügbar, denn das Original blättert nur über solche.
 */
export function dreierfenster(gewaehlt: number, l: Symbollage):
    [number, number, number] {
  return [naechstes(gewaehlt, -1, l), gewaehlt, naechstes(gewaehlt, 1, l)];
}

/**
 * Wie weit ein Symbol beim Blättern wandert — `MOVEICON`.
 *
 * ```asm
 * MOVEICON  LDA MICONDAT,X   ; $DE = DEC abs,X, $FE = INC abs,X
 *           STA MOVEICONB    ; selbstmodifizierend: Richtung
 *           LDA #36
 *           STA A
 * MOVEICONA LDA ICONSPD
 *           SEC
 *           JSR MAINTIMER    ; Timer laden und starten
 *           LDX #6
 * MOVEICONB INC V3+7,X       ; alle vier Sprites um einen Punkt
 *           DEX
 *           DEX
 *           BPL MOVEICONB
 *           CLC
 *           JSR MAINTIMER    ; auf den Ablauf warten
 *           DEC A
 *           BNE MOVEICONA    ; 36 mal
 * ```
 *
 * Sechsunddreißig Punkte, und zwar **einzeln**, mit einer Pause dazwischen.
 * Die Zahl ist kein Zufall: Die drei Kästen stehen bei Zeichenspalte 15, 19
 * und 24, ihre Mitten liegen also bei Punkt 128, 164 und 200 — je 36
 * auseinander.
 */
export const SYMBOL_SCHRITT = 36;

/**
 * Wie lange ein einzelner Punkt dauert, in Millisekunden.
 *
 * `MAINTIMER` schreibt den Wert in **beide** Bytes von Timer A der CIA 1:
 * `STA CIA1+4 / STA CIA1+5`. Aus `ICONSPD` = 35 wird also der Timerwert
 * `$2323` = 8995 Takte, bei 985248 Hz rund 9,1 ms; aus 20 wird `$1414` =
 * 5140 Takte, rund 5,2 ms. Ein Symbolwechsel dauert damit zwischen 329 und
 * 188 Millisekunden.
 */
export function punktdauerMs(iconspd: number): number {
  return ((iconspd << 8) | iconspd) / 985248 * 1000;
}

/**
 * Die Beschleunigung beim Durchblättern — `ICONMAINE` bis `ICONMAIND`.
 *
 * ```asm
 * ICONMAINE LDA #35
 *           STA ICONSPD      ; losgelassen: wieder langsam
 * ...
 *           LDA ICONSPD
 *           CMP #20
 *           BCC ICONMAINB    ; unter 20 bleibt es
 *           SBC #3
 *           STA ICONSPD
 * ICONMAINB CPX ICONDIR
 *           BEQ ICONMAIND
 *           LDA #35          ; Richtungswechsel: auch wieder langsam
 *           STA ICONSPD
 * ```
 *
 * Wer die Taste hält, blättert zunehmend schneller — von 35 in Dreierschritten
 * bis 20. Loslassen oder Richtungswechsel setzt zurück.
 */
export const ICONSPD_LANGSAM = 35;
export const ICONSPD_SCHNELL = 20;
export const ICONSPD_STUFE = 3;

export function schneller(iconspd: number): number {
  return iconspd < ICONSPD_SCHNELL ? iconspd : iconspd - ICONSPD_STUFE;
}

/**
 * Die vier Symbole, die während des Gleitens zu sehen sind.
 *
 * Im Ruhezustand sind es drei; sobald geblättert wird, schiebt sich von
 * der einen Seite ein viertes herein, während auf der anderen eines
 * hinter der Rolle verschwindet. `MOVEICON` verschiebt darum auch vier
 * Sprites (`LDX #6 / DEX / DEX`), nicht drei.
 */
export function viererfenster(gewaehlt: number, richtung: 1 | -1,
    l: Symbollage): [number, number, number, number] {
  const links = naechstes(gewaehlt, -1, l);
  const rechts = naechstes(gewaehlt, 1, l);
  return richtung === 1
    ? [links, gewaehlt, rechts, naechstes(rechts, 1, l)]
    : [naechstes(links, -1, l), links, gewaehlt, rechts];
}
