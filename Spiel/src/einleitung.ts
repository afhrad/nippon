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
  /** Die Heimfahrt am Ende des Spiels, nicht der Aufbruch. */
  rueckkehr: boolean;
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
        // **Der Schluß**: Man tritt aus dem Schädel und fährt heim.
        // Hier liegt das Schiff am Felsen, wo man es gelassen hat —
        // `MANON` merkt sich mit `LDA B / STA SHIPPOS` jede Stelle, an
        // der man von Bord geht.
        mapspalte: ENDEPOS, posx: 10, gestalt: ZU_FUSS,
        schiffplatz: SPOS, blick: 2, fertig: false, rueckkehr: true,
      }
    : {
        // **Der Anfang**: nur die Stadt. Kein Schiff liegt am Kai, und
        // darum kommt man nicht über das Wasser — `SHIPON` sperrt jeden
        // Schritt dorthin, wo keines liegt (`CMP SHIPPOS / SEC`). Der
        // Weg führt nach links, zu den Statuen.
        mapspalte: ANFPOS, posx: 0, gestalt: ZU_FUSS,
        schiffplatz: KEIN_SCHIFF, blick: 3, fertig: false, rueckkehr: false,
      };
}

/**
 * Kein Schiff weit und breit. Jede Spalte, die es nicht gibt, tut es —
 * `SHIPON` vergleicht nur auf Gleichheit.
 */
export const KEIN_SCHIFF = -1;

/**
 * Der Durchgang zwischen den beiden Statuen: **der Eingang zur Welt**.
 *
 * Daß er dort liegt, verrät `EMAINA`:
 *
 * ```asm
 * EMAINA     LDA PLRPOSX
 *            CMP #246
 *            BNE EMAIN
 *            LDA #0
 *            STA V1          ; Sprites aus
 *            RTS
 * ```
 *
 * 246 ist −10 im Byte. Weiter links als `MAPSPALTE` gleich null geht
 * es nicht, und `POSCHK` rechnet `MAPSPALTE + 18 + PLRPOSX` — ganz
 * links steht der Held also auf Spalte 8. Dort, zwischen den beiden
 * Statuen, hört die Szene auf und das Spiel fängt an.
 */
export const STATUEN = 8;

/**
 * Die wirkliche Spalte, auf der der Held steht — `POSCHK`, Zwischenwert
 * `B`.
 */
export function spalteVon(stand: Einleitungsstand): number {
  return stand.mapspalte + HELD_VERSATZ + posxVon(stand);
}

/**
 * `PLRPOSX` als Zahl mit Vorzeichen. Es ist ein Byte und zählt beim
 * Schritt nach links über null hinaus zurück: 246 ist −10, nicht 246.
 * Darauf beruht `EMAINA`, das genau diesen Wert abfragt.
 */
export function posxVon(stand: Einleitungsstand): number {
  return stand.posx > 128 ? stand.posx - 256 : stand.posx;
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

  // `SPRMOV`: Die Figur läuft — aber nur bis zu ihren beiden Anschlägen.
  //
  // ```asm
  // SPRMOVRGT  LDA PLRPOSX
  //            CMP #15
  //            BNE SPMOVRGTA
  //            RTS              ; rechts ist bei 15 Schluss
  // SPRMOVLFT  LDA PLRPOSX
  //            CMP #246
  //            BNE SPMOVLFTA
  //            RTS              ; und links bei 246
  // ```
  //
  // **`PLRPOSX` ist ein Byte.** Nach links zählt es über null hinaus
  // zurück: 255, 254, … bis 246, und das ist −10. Rechnete man statt
  // dessen mit Vorzeichen weiter, träfe der Vergleich mit 246 nie zu
  // und die Figur liefe links aus dem Bild heraus.
  if (nachRechts) {
    if (stand.posx === RECHTS_ANSCHLAG) return false;
    stand.posx = (stand.posx + 1) & 255;
  } else {
    if (stand.posx === LINKS_ANSCHLAG) return false;
    stand.posx = (stand.posx - 1) & 255;
  }
  return true;
}

/** `SPRMOVRGT`: weiter nach rechts als fünfzehn geht die Figur nicht. */
export const RECHTS_ANSCHLAG = 15;

/**
 * `SPRMOVLFT`: und nach links nicht weiter als 246, also zehn Zeichen
 * über den linken Rand hinaus. Dort stehen die Statuen.
 */
export const LINKS_ANSCHLAG = 246;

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
/**
 * Steht der Held am Übergang? Dann bringt ihn der Knopf hinüber.
 *
 * Am Anfang ist das der Durchgang zwischen den Statuen. Bei der
 * Rückkehr ist es der Kai: Wer aus dem Schädel kommt und heimfährt,
 * legt dort an und steht wieder in seiner eigenen Zeit.
 */
export function amUebergang(stand: Einleitungsstand): boolean {
  return stand.rueckkehr
    ? stand.gestalt === ZU_FUSS && spalteVon(stand) <= KAI
    : spalteVon(stand) <= STATUEN;
}

/** Der Kai mit dem Anleger — die Marken bei 109 und 110. */
export const KAI = 110;

/**
 * Was die Schriftrolle sagt, wenn man zwischen den Statuen hindurch
 * ist. Der Satz steht in TEXTE.asm, aus zwei Stücken zusammengesetzt:
 *
 * ```asm
 * MAINMTXT   DAT 'WILLKOMMEN IN NIPPO' 206
 *            DAT 'ALTES SPIE' 204
 *            DAT 'NEUES SPIE' 204
 *            DAT 'DIE' 1 'WELT VON NIPPON' 129
 *
 * NTEXTTXT   ...
 *            DAT 0 'IHR BETRETET' 160
 * ```
 *
 * Dasselbe Paar meldet auch jede Region, die man betritt — darum steht
 * „IHR BETRETET" für sich und bekommt seine Fortsetzung erst beim
 * Ausgeben. Die 1 in der Mitte ist ein Zeilenumbruch, und die Rolle
 * faßt 21 Zeichen je Zeile.
 */
export const ANKUNFT = "IHR BETRETET DIE WELT VON NIPPON";
