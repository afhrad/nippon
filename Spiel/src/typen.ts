import type { Raetsel } from "./raetsel";
/** Maße und Begriffe des Originals. Siehe Dokumentation/Datenformate.md. */

/** Bildschirm des C64: 320 × 200 Punkte. */
export const BILD_BREITE = 320;
export const BILD_HOEHE = 200;

/** Ein Kartenfeld ist ein 2 × 2-Zeichenblock, also 16 × 16 Punkte. */
export const KACHEL = 16;

/**
 * Das Kartenfenster ist **20 Felder breit und 6½ hoch**.
 *
 * Die Breite sind glatte 320 Punkte. Die Höhe nicht: Das Scrollfeld des
 * Originals umfaßt **13 Textzeilen zu 8 Punkten = 104 Punkte**
 * (`Datenverteilung PseudoVICS.TIF`), und der Rasterinterrupt schaltet bei
 * Rasterzeile 157 um, das ist Bildzeile 106. Eine Kachel ist 16 Punkte hoch,
 * also sieht man **sechs volle Reihen und eine angeschnittene**.
 * Siehe Dokumentation/Bedienung.md, „Der Bildschirmaufbau, vermessen“.
 */
export const FENSTER_SPALTEN = 20;
/** So viele Reihen werden gezeichnet; die letzte ragt über und wird beschnitten. */
export const FENSTER_ZEILEN = 7;
/** So viele Punkte davon sind sichtbar. */
export const FENSTER_HOEHE = 104;

/**
 * Darunter der Statusbereich. Die Zahlen stammen jetzt aus der
 * Bildschirmvorlage des Originals (`VRAM3`, $A400) und nicht mehr aus dem
 * Foto: Die Schriftrolle belegt die Zeichenzeilen 15 bis 23, also die
 * Bildpunkte 120 bis 191.
 *
 * Zwischen Karte und Rolle läßt das Original die Zeilen 13 und 14 leer —
 * sechzehn Punkte. Bei uns stand dort eine Weile eine Symbolleiste; seit
 * [E-014] ist der Streifen wieder leer, und die Befehle werden über die
 * drei Fenster **in** der Rolle gewählt, wie im Original. Die beiden
 * Konstanten beschreiben weiterhin den Streifen: Die Statusfigur ragt mit
 * dem Haar zwei Punkte hinein.
 */
export const STATUS_OBEN = 120;
export const STATUS_HOEHE = 72;
export const LEISTE_OBEN = 104;
export const LEISTE_HOEHE = 16;

/**
 * Die Ausrüstungsfigur. Beide Werte stehen im Schattensatz `V2` der
 * Programmdatei (E-019): Sprite 0 hat dort X = 44+256 und Y = 172. Die
 * Spritekoordinate zählt waagerecht ab 24 und senkrecht ab **54** — das
 * Spiel setzt YSCROLL auf 7 und schiebt den Bildinhalt damit vier
 * Rasterzeilen tiefer als im Normalfall (siehe `spritesatz()` im Werkzeug).
 *
 * Die Gegenprobe gegen die Bildschirmvorlage, die unabhängig davon feststeht:
 * Die Sprites sind 24 breit und sitzen mittig in den 32 Punkten der
 * Vorlagenspalten 34–37; das Haar liegt über dem Gesicht (Zeichen 91/92 auf
 * 120–127) und die Sprite-Beine enden auf Punkt 160, wo die Vorlagefüße
 * (95–98) beginnen.
 */
export const FIGUR_X = 276;
export const FIGUR_Y = 118;
/** Die Balken enden über ihrer Beschriftung, die in Vorlagenzeile 21 steht. */
export const BALKEN_UNTEN = STATUS_OBEN + 6 * 8;

/** Die Figur steht fest in der Mitte des Fensters (ATTACKSPA 18 / ATTACKZEI 6). */
export const FIGUR_SPALTE = 9;
export const FIGUR_ZEILE = 3;

/** Obere Bits eines Kartenbytes, siehe Gegnerverhalten.md. */
export const BIT_UNPASSIERBAR = 0b0100_0000;
export const BIT_VERDECKEND = 0b1000_0000;
export const KACHEL_MASKE = 0b0011_1111;

export type Richtung = "oben" | "unten" | "links" | "rechts";

/** Eine Stelle auf der Weltkarte, in ganzen Kacheln. */
export interface Fundstelle {
  spalte: number;
  zeile: number;
}

export interface Weltdaten {
  breite: number;
  hoehe: number;
  kachelPunkte: number;
  kacheln: { nr: number; name: string }[];
  /** `ZSKOLDAT` — die Wirkungsklasse jeder Geländekachel. */
  wirkungsklassen: number[];
  /** `ZSCASTDAT` — was `TSURANUKU` kostet, hier hindurchzugehen. */
  durchdringung: number[];
  /**
   * `ARTPOS`, `SPELLPOS` und `DPOSRAM` — wo `SEARCHEXE` etwas findet.
   * Ein `null` ist ein Eintrag, den `MECHKB` über Bit 7 überspringt.
   */
  artefaktorte: (Fundstelle | null)[];
  spruchorte: (Fundstelle | null)[];
  zeitberge: (Fundstelle | null)[];
  /** `GPOSRAM` — die dreizehn Tore der Weltkarte. */
  tore: Fundstelle[];
  /** `TELFLDDAT` — in welche Stadt jedes Tor führt. */
  torziele: number[];
  /** Die sechzehn Rätsel, `SHOP14`. */
  raetsel: Raetsel[];
  symbole: string[];
  figurfarben: [number, number, number][];
  /**
   * Wo die Waffe an der Statusfigur liegt — `WPNXPSDT` und `WPNYPSDT`, in
   * Bildpunkte umgerechnet. `feld` zeigt in den Streifen `waffen.png`.
   * `weiter` tragen die sieben Waffen, die aus zwei Sprites bestehen.
   */
  waffenlage: Waffenlage[];
  /** Wo die Ausrüstungsfigur steht — Sprite 0 des Schattensatzes V2. */
  figurX: number;
  figurY: number;
  /** Die zwölf Monatsnamen — die Tierkreiszeichen, Index 0 = erster Monat. */
  monatsnamen: string[];
  /**
   * Der Startcharakter, Feld für Feld aus `Editor1a/chardat.beginner`
   * gelesen (siehe Zustaende.md, Abschnitt 6, und export.py).
   */
  start: {
    ort: number; spalte: number; zeile: number;
    str: number; bew: number; ges: number; tre: number; wit: number;
    maxStr: number; maxBew: number; maxGes: number; maxTre: number;
    maxWit: number;
    gold: number; alter: number;
    minute: number; stunde: number; tag: number; monat: number; jahr: number;
    waffe: number; ruestung: number;
    hunger: number; schlaf: number; regeneration: number;
    krankheit: number;
    widerstand: number; widerstandMax: number;
    fluch: number; fluchTyp: number;
    schiffX: number; schiffY: number;
    schiffOrt: number; schiffMerker: number;
    fremdschiffX: number; fremdschiffY: number; fremdschiffOrt: number;
    artefakte: number; artefaktladung: number[];
    sprueche: number; spruch: number;
    pferdX: number; pferdY: number;
  };
}

export interface Waffenlage {
  feld: number;
  x: number;
  y: number;
  weiter?: { feld: number; x: number; y: number };
}

export interface Charakter {
  /**
   * **Halbe Felder, nicht Kacheln** — `PLRPOSX`. Das Raster der Positionen
   * ist doppelt so fein als das der Kacheln: Die Figur steht die halbe Zeit
   * zwischen zwei Feldern. `feld()` aus halbfeld.ts rechnet auf die Kachel
   * herunter, `halbfeld()` zurück.
   */
  halbSpalte: number;
  halbZeile: number;
  blick: Richtung;
  /** Laufanimation: 0 oder 1 (siehe animation.ts). */
  bild: 0 | 1;
  /** Aktuelle Werte; `tre` ist die angezeigte Zahl, `treBruch` ein Anteil in 1/256. */
  str: number; bew: number; ges: number; tre: number; wit: number;
  treBruch: number;
  /**
   * Persönliche Höchstwerte; am Anfang niedrig, durch Rätsel steigerbar.
   * `maxTre` ist `MAXHTP` — bis Sitzung 21 fehlte es hier, weil nichts die
   * Trefferpunkte auffüllte; Heiler und Taverne tun genau das.
   */
  maxStr: number; maxBew: number; maxGes: number; maxTre: number;
  maxWit: number;
  gold: number; alter: number;
  minute: number; stunde: number; tag: number; monat: number; jahr: number;
  /** Ausrüstung: Waffe 0–19, Rüstung 0–8. */
  waffe: number; ruestung: number;
  /** Waffenkenntnis je Waffe, 0–3 (entspricht 25 % bis 100 %). */
  kenntnisse: number[];
  /**
   * Der Besitz: ein Zähler je Platz in `WAREN`, über alle 16 Ladentypen
   * durchgezählt (77 Plätze). Siehe laden.ts.
   */
  waren: number[];
  /** Abnutzungszähler je Platz in WAREN. */
  schaeden: number[];
  erfahrung: number; stufe: number;
  /** Während eines Kampfes gesammelt, erst beim Beenden gutgeschrieben. */
  erfahrungZaehler: number; beuteZaehler: number;

  /**
   * Die Zustandszähler aus `CHDT` (LABEL.asm 520–528). Sie gehören zum
   * Charakter wie die Kraftwerte, wurden aber erst in Sitzung 21 gebraucht:
   * an ihnen hängen Heiler, Badehaus und Taverne.
   */
  /** `HUNGERCTR` — Stunden bis zum Hunger. Unter null wird es schädlich. */
  hunger: number;
  /** `SLEEPCTR` — Stunden bis zur Müdigkeit. */
  schlaf: number;
  /**
   * `HITPTCTR` — Stunden bis zur nächsten stillen Erholung. `HITREST`
   * zählt ihn herunter und setzt ihn bei jedem Durchgang auf 2 zurück,
   * erholt also alle drei Stunden. Siehe zustaende.ts.
   */
  regeneration: number;
  /** `SICKPTR` — 0 gesund, sonst die Schwere der Krankheit. */
  krankheit: number;
  /** `RESISTCTR` / `RESISTPTR` — Widerstandskraft und ihre Obergrenze. */
  widerstand: number; widerstandMax: number;
  /** `CURSES` — vier Flüche als Bits 0–3. */
  fluch: number;
  /**
   * `RIDDLES` — zwei Bytes, ein Bit je gelöstem Rätsel.
   *
   * `SHOP14` prüft `AND RIDDLES,X` und stellt ein gelöstes Rätsel nicht
   * noch einmal. Die sechzehn Bits sind das eigentliche
   * Fortschrittsgedächtnis des Spiels.
   */
  raetsel: number;
  /** `CURSETYP` — welcher Fluch als nächster droht; 255 heißt keiner. */
  fluchTyp: number;
  /**
   * `SHIPPOS`, vier Byte: Spalte, Zeile, Ort, Merker. Bit 7 der Spalte
   * heißt **kein Schiff** — `SHOP6EX` fragt mit `BMI` genau danach, und
   * der Startcharakter beginnt mit 255/255/0/0.
   */
  schiffX: number;
  schiffY: number;
  schiffOrt: number;
  schiffMerker: number;
  /**
   * Wo ein **fremdes** Schiff zuletzt verlassen wurde; −1 heißt: keines.
   *
   * Das Original führt dafür kein Feld: `LEAVESHIP` schreibt die
   * Schiffskachel über `CHRONMAP` einfach in die Kartendaten im RAM, und
   * `MYSHIPSET` wird nur für das eigene gerufen. Beim nächsten Nachladen
   * des Kartenblocks ist ein so versetztes fremdes Schiff wieder weg —
   * eine Folge der Speichersparsamkeit, kein Entwurf. Wir schreiben nicht
   * in die Karte, also merken wir uns die Stelle; das Schiff bleibt damit
   * fremd, aber es verschwindet nicht unter den Füßen.
   */
  fremdschiffX: number;
  fremdschiffY: number;
  fremdschiffOrt: number;
  /** `PLNEPOS` — wo das Pferd steht; ab 128 heißt: es wird geflogen. */
  pferdX: number;
  pferdY: number;
  /**
   * `ARTEFAKTS`, im Original zwei Byte: ein Bit je Artefakt, in der
   * Reihenfolge von `ARTEFLIST`. Zwei davon schützen vor dem Gelände —
   * Bit 5 das **Amulett von Hi** (火, Feuer) vor dem Feuer, Bit 6 der
   * **Ring von Igaku** (医学, Medizin) vor der Ansteckung im Sumpf. Die
   * Autoren haben die Wirkung in die Namen gelegt.
   *
   * Gefunden wird noch keines: `ARTPOS` fehlt uns (Frage A40).
   */
  artefakte: number;
  /**
   * `ENDFLG` - der Weg nach Mokuteki ist frei. Gesetzt wird es nur
   * einmal, von `ICON6CEXE`, nach der Meditation am rechten Ort; von
   * da an wechselt `EBLCKCHK` drei Bloecke der Weltkarte aus.
   */
  wegOffen?: boolean;
  /**
   * `ARTEFCTR` — eine Ladung je Artefakt, acht Plätze. Bei Tagesanbruch
   * füllt `ARTEFSET` sie auf den Grundwert auf, der Spruch *Kajiboru*
   * darüber hinaus bis fünf.
   */
  artefaktladung: number[];
  /** `SPELLS` — welche der zehn Sprüche im Buch stehen, als Bitfeld. */
  sprueche: number;
  /** `MOMSPELL` — der gewählte Spruch, 255 für keinen. */
  spruch: number;
  /**
   * `SPELLCTR` — zehn Plätze, einer je Spruch: wirkt er gerade? Das
   * Original hält sie außerhalb des Charakterblocks ($B6), sie überleben
   * also kein Speichern — und der Stundenschlag räumt sie ohnehin weg
   * (`SPELLSOFF`).
   */
  spruchWirkt: number[];
  /** `CHARMFLG` — das nächste Gespräch läuft bezaubert ab. */
  bezaubert: boolean;
  /** `FREECHR` — durch welche Kachelart man gerade hindurchgehen darf. */
  freiKachel: number;
  /** `FREECTR` — wieviele Schritte die Freigabe noch hält. */
  freiSchritte: number;
  /**
   * `HIDEFLG` — geduckt. Das Original legt dort einen **Zufallswert** ab
   * und liest nur Bit 7; das Verstecken gelingt also in der Hälfte der
   * Fälle, und man erfährt nicht, in welcher man ist.
   */
  versteckt: boolean;
  /** `INFRAFLG` — `SPRSHADE` läßt dann keinen Gegner verdeckt. */
  infravision: boolean;
  /**
   * `MOUNTAINS` — welche der sechs Zeitberge geweiht sind, als Bitfeld.
   * Alle sechs zusammen (`AND 63 = 63`) sind eine der beiden Bedingungen
   * für die Schlußzeremonie; die andere ist die Inschrift.
   */
  berge: number;
  /** `SHAPE`: 0 zu Fuß, 1 auf dem Schiff, 2 auf dem Pferd. */
  gestalt: number;
  /** `OWNSHIP`: fährt man gerade das **eigene** Schiff? */
  eigenesSchiff: boolean;
  /**
   * `TEMPSTR` (Warenplatz 64) und `OLDSTR`: Der Trank des Heilers hebt die
   * Höchststärke auf 48 und merkt sich die alte, bis der Zähler abläuft.
   */
  staerkeZaehler: number; alteMaxStr: number;
}
