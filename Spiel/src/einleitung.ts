/**
 * Die Einleitung — `EINLEITUNG.asm`.
 *
 * Sie ist kein Vorspanntext, sondern eine **spielbare Szene**. Der Held
 * läuft durch eine nächtliche Hafenstadt nach rechts, besteigt am Kai
 * ein Schiff, fährt über das Meer und landet an einem Felsen, in dem ein
 * Tor steht: der Übergang nach Nippon.
 *
 * Die Szene hat einen eigenen Zeichensatz und ein eigenes Panorama von
 * 240 Spalten — gebaut aus sechs Bildschirmen, die im Entwicklerordner
 * einzeln liegen (`pic 0` … `pic 5`).
 *
 * Es gibt sie **zweimal**. `EINIT` entscheidet am Startwert von
 * `MAPSPALTE`, welche gemeint ist:
 *
 * ```asm
 * EINIT      LDA MAPSPALTE
 *            CMP #ANFPOS      ; 50: der Anfang des Spiels
 *            BNE EINITA
 *            LDA #0           ; ANFANG
 *            STA PLRPOSX
 *            ...
 * EINITA     LDA #10          ; ENDE
 *            STA PLRPOSX
 *            LDA #3
 *            JSR MCSETIN
 *            ...
 *            LDA #199
 *            STA V1+5         ; XP  SCHIFF
 * ```
 *
 * Am Anfang steht der Held allein ganz links; am Ende (ab Spalte 200)
 * liegt zusätzlich ein Schiff im Bild. Die Rückkehr erzählt dieselbe
 * Strecke rückwärts.
 */

/** `SCREENEND` — so weit reicht die Szene. */
export const SCREENEND = 200;
/** `ANFPOS` — hier beginnt die Einleitung am Spielanfang. */
export const ANFPOS = 50;
/** `ENDEPOS` — und hier die am Spielende. */
export const ENDEPOS = 200;
/** `SPOS` — wo das Schiff zuerst liegt. */
export const SPOS = 221;

/** Wie breit das Bild ist, in Zeichen — `EMOVE` scrollt darüber. */
export const FENSTER_BREITE = 40;

/**
 * Wo der Held im Bild steht, in Zeichen. `POSCHK` rechnet die wirkliche
 * Spalte so aus:
 *
 * ```asm
 * POSCHK     LDX PLRDIR
 *            LDA MAPSPALTE
 *            CLC
 *            ADC #18
 *            CLC
 *            ADC PLRPOSX
 *            STA B
 * ```
 */
export const HELD_VERSATZ = 18;

/** Was an einer Spalte geschieht — `POSCHKDTB`. */
export type Marke = "mannAn" | "schiffAn" | "spriteWechsel";

export interface Einleitungsdaten {
  spalten: number;
  zeilen: number;
  screenende: number;
  anfang: number;
  ende: number;
  schiffplatz: number;
  marken: { spalte: number; was: Marke }[];
  karte: number[];
  farben: number[];
  zeichensatz: number[];
}

/** Zu Fuß oder auf dem Schiff — `SHAPE`. */
export const ZU_FUSS = 0;
export const AUF_SCHIFF = 1;

export interface Einleitungsstand {
  /** `MAPSPALTE` — wie weit das Panorama gescrollt ist. */
  mapspalte: number;
  /** `PLRPOSX` — wo der Held im Bild steht. */
  posx: number;
  /** `SHAPE` — zu Fuß oder auf dem Schiff. */
  gestalt: number;
  /** `SHIPPOS` — wo das Schiff gerade liegt. */
  schiffplatz: number;
  /** `PLRDIR` — wohin er blickt: 0 oben, 1 unten, 2 links, 3 rechts. */
  blick: number;
  /** Ist die Szene vorbei? */
  fertig: boolean;
}

/**
 * Der Anfang einer Szene — `EINIT`.
 *
 * Am Spielanfang steht der Held ganz links und blickt nach rechts; am
 * Spielende steht er zehn Zeichen weiter innen und blickt nach links,
 * zurück aufs Meer.
 */
export function beginn(rueckkehr = false): Einleitungsstand {
  return rueckkehr
    ? {
        mapspalte: ENDEPOS, posx: 10, gestalt: ZU_FUSS,
        schiffplatz: SPOS, blick: 2, fertig: false,
      }
    : {
        mapspalte: ANFPOS, posx: 0, gestalt: ZU_FUSS,
        // **Beim ersten Mal liegt das Schiff am Kai**, nicht am Felsen.
        //
        // `EINITB` setzt `SHIPPOS` auf `SPOS` (221), und das ist die
        // Spalte drüben am Felsen. Für die Rückkehr stimmt das: Wer aus
        // Nippon kommt, hat das Schiff ja dort gelassen — `MANON` merkt
        // sich mit `LDA B / STA SHIPPOS` genau die Stelle, an der man
        // von Bord ging.
        //
        // Für den Hinweg kann es nicht stimmen, denn `SHIPON` läßt
        // keinen Schritt zu, wo kein Schiff liegt (`CMP SHIPPOS / SEC`),
        // und der Held käme nie über das Wasser. Die beiden anderen
        // Marken, 109 und 110, sind der Kai — dort muß es zu Beginn
        // liegen. Vermerkt als offene Frage A39.
        schiffplatz: KAI, blick: 3, fertig: false,
      };
}

/** Der Kai, wo das Schiff zu Beginn liegt — die Marke bei 110. */
export const KAI = 110;

/**
 * Die wirkliche Spalte, auf der der Held steht — `POSCHK`, Zwischenwert
 * `B`.
 */
export function spalteVon(stand: Einleitungsstand): number {
  return stand.mapspalte + HELD_VERSATZ + stand.posx;
}

/**
 * Die Spalte, auf die er **zugeht** — `POSCHK`, Zwischenwert `A`.
 *
 * ```asm
 *            ADC PCHKADCDT,X
 *            STA A
 * PCHKADCDT  DAT 0,0,255,1
 * ```
 *
 * Nach links also eins zurück (255 ist −1), nach rechts eins vor; nach
 * oben und unten gar nichts, denn die Szene kennt nur zwei Richtungen.
 */
export function zielspalteVon(stand: Einleitungsstand): number {
  const versatz = [0, 0, -1, 1][stand.blick] ?? 0;
  return (spalteVon(stand) + versatz) & 255;
}

/**
 * Was an der Zielspalte geschieht, oder `null` — `POSCHK` sucht die
 * Spalte in `POSCHKDTA` und ruft den zugehörigen Eintrag aus
 * `POSCHKDTB`.
 */
export function markeAn(
  daten: Einleitungsdaten, spalte: number,
): Marke | null {
  return daten.marken.find((m) => m.spalte === spalte)?.was ?? null;
}

/**
 * Das Schiff besteigen — `SHIPON`.
 *
 * Es geht nur zu Fuß (`LDA SHAPE / BEQ SHIPONA`) und nur dort, wo das
 * Schiff gerade liegt (`CMP SHIPPOS`). Sonst bleibt der Schritt stehen —
 * das `SEC` ist die Sperre.
 */
export function schiffBesteigen(stand: Einleitungsstand): boolean {
  if (stand.gestalt !== ZU_FUSS) return true;        // `CLC`: einfach weiter
  if (zielspalteVon(stand) !== stand.schiffplatz) return false;
  stand.gestalt = AUF_SCHIFF;
  return true;
}

/**
 * Von Bord gehen — `MANON`.
 *
 * Das Schiff bleibt liegen, wo man es verläßt: `LDA B / STA SHIPPOS`
 * merkt sich die Spalte, auf der man steht.
 */
export function anLandGehen(stand: Einleitungsstand): boolean {
  if (stand.gestalt === ZU_FUSS) return true;
  stand.gestalt = ZU_FUSS;
  stand.schiffplatz = spalteVon(stand);
  return true;
}

/**
 * Ein Schritt — `EMOVE` und `SPRMOV` zusammengefaßt.
 *
 * Der feine Punkt: Ob der Held läuft oder das Bild scrollt, hängt davon
 * ab, wo er steht. Steht er am Rand (`PLRPOSX` ist 0, oder die Karte ist
 * am Anschlag), scrollt das Panorama; sonst wandert er darin.
 *
 * ```asm
 * EMOVE      JSR POSCHK
 *            BCS EMOVEX       ; gesperrt: nichts geschieht
 *            LDX PLRDIR
 *            LDA PLRPOSX
 *            BNE EMOVEAC      ; nicht am Rand: die Figur laeuft
 *            CPX #3
 *            BCC EMOVEAA
 *            LDA MAPSPALTE
 *            CMP #SCREENEND
 *            BCC EMOVEA       ; noch Platz: die Karte scrollt
 * EMOVEAC    JMP SPRMOV
 * ```
 *
 * Gibt zurück, ob sich etwas bewegt hat.
 */
export function schritt(
  daten: Einleitungsdaten, stand: Einleitungsstand, nachRechts: boolean,
): boolean {
  stand.blick = nachRechts ? 3 : 2;

  // `POSCHK`: Erst fragen, ob die Zielspalte etwas auslöst.
  const marke = markeAn(daten, zielspalteVon(stand));
  if (marke === "schiffAn" && !schiffBesteigen(stand)) return false;
  if (marke === "mannAn") anLandGehen(stand);

  // `EMOVE`: Am Rand scrollt die Karte, sonst läuft die Figur.
  const amRand = stand.posx === 0;
  if (amRand) {
    if (nachRechts) {
      if (stand.mapspalte < daten.screenende) { stand.mapspalte++; return true; }
    } else if (stand.mapspalte > 0) { stand.mapspalte--; return true; }
  }

  // `SPRMOV`: Die Figur läuft, zwischen 15 und 246.
  if (nachRechts) {
    if (stand.posx === 15) return false;
    stand.posx++;
  } else {
    if (stand.posx === 246) return false;
    stand.posx--;
  }
  return true;
}

/**
 * Ist die Szene vorbei? — `EMAINA`.
 *
 * ```asm
 * EMAINA     LDA PLRPOSX
 *            CMP #246
 *            BNE EMAIN
 *            LDA #0
 *            STA V1          ; Sprites aus
 *            RTS
 * ```
 */
export function vorbei(stand: Einleitungsstand): boolean {
  return stand.posx === 246 || amZiel(stand);
}

/** Die Spalte, an der der Felsen mit dem Tor steht. */
export const FELSEN = 233;

/**
 * Am Felsen angekommen — dort geht es nach Nippon hinüber.
 *
 * Im Original endet die Szene bei `PLRPOSX` gleich 246, also zehn
 * Zeichen **links** aus dem Bild heraus (246 ist −10 im Byte):
 *
 * ```asm
 * EMAINA     LDA PLRPOSX
 *            CMP #246
 *            BNE EMAIN
 * ```
 *
 * Das ist das Ende der **Rückkehr**, die ja nach links läuft. Für den
 * Hinweg braucht es das Gegenstück, und das ist das rechte Ende der
 * Strecke: `MAPSPALTE` steht dann auf `SCREENEND`, die Figur auf ihrem
 * äußersten Platz.
 */
export function amZiel(stand: Einleitungsstand): boolean {
  return spalteVon(stand) >= FELSEN;
}
