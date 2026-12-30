import type { Charakter } from "./typen";
import { waffenkenntnis } from "./ausruestung";

/** Zufallsquelle: liefert 0–255, wie `RANDOM` im Original. */
export type Zufall = () => number;

export interface Waffe {
  nr: number; name: string; schaden: number; treffer: number;
  fernwaffe: boolean; nutztAb: boolean;
  /**
   * `SHOTSND EQU SHOTDAT+80` — der Klang dieser Waffe.
   *
   * Die vier Werte decken sich mit den Namen: Tanto, Kama und Katana
   * klingen (1), der Shuriken zischt (2), der Han-Kyu schnellt (3), und
   * was stumpf ist, schlägt (0).
   */
  klang: number;
  /**
   * `SHOTSHAPE EQU SHOTDAT` — die Grundform des Waffensprites.
   *
   * Die Nummern laufen von 216 bis 250; die Sprites stehen in
   * `geschosse.png`. Welche der vier Lagen eine Richtung nimmt, sagt
   * `richtungsart`.
   */
  form: number;
  /** Die unteren vier Bits von `SHOTCOL`, als RGB. */
  farbe: readonly [number, number, number] | number[];
  /**
   * Wie die Richtung den Versatz zur Grundform bestimmt — aus Bit 6 und
   * Bit 7 von `SHOTCOL`, siehe `geschossForm`.
   *
   * `keine` ist rund und sieht aus jeder Richtung gleich aus (Shuriken,
   * Feuerball, Kanone), `einfach` hat vier Lagen, `doppelt` vier mit
   * Abstand zwei (die Bogen), `halb` nur zwei (der Speer).
   */
  richtungsart: "keine" | "einfach" | "doppelt" | "halb";
}
export interface Ruestung { nr: number; name: string; abwehr: number }
export interface Gegnerart {
  nr: number; name: string; trefferpunkte: number; waffe: number;
  treffer: number; abwehr: number; erfahrung: number; schaden: number;
  farbe: [number, number, number];
  /**
   * `ESPD AND 7` — wie viele Rasterdurchläufe auf einen Schritt des
   * Wesens gehen. `MOVENEMY` zählt `SMSPDCTR` je Interrupt herunter und
   * rührt den Job erst an, wenn er durch null geht.
   */
  tempo: number;
  /**
   * `ESPD >> 4` — wie lange ein Hieb dauert, gezählt in Jobtakten.
   *
   * Dieselbe Tabelle trägt **zwei** Zahlen. Die unteren drei Bits sind
   * das Tempo, die oberen vier die Dauer des Angriffs:
   *
   * ```asm
   * SETHIT          JSR TURNENEMY
   *                 JSR WEAPONON
   *                 BCC ATTCKCHKX
   *                 LDA SMSPD,X
   *                 LSR
   *                 LSR
   *                 LSR
   *                 LSR          ; die oberen vier Bits
   *                 ORA #128     ; nur im Nahkampf
   * SETHITX         PHA
   * ```
   *
   * Der Wert landet in `SMBITCTR`, und `MEJOB5` zählt ihn ab. Das
   * `ORA #128` im Nahkampf verdoppelt die Wartezeit: Erst läuft der
   * Zähler von 128+n auf 127 herunter (`BMI` hält ihn solange fest),
   * dann wird die Waffe abgeräumt und der Zähler auf n zurückgesetzt.
   * Eine Fernwaffe spart diesen ersten Teil, weil `SMCOL+4` mit Bit 7
   * nach `MEJOB5B` abbiegt und das Geschoss weiterfliegen lässt.
   *
   * Darum schlägt der Drache (14) viel langsamer zu als der Ninja (3).
   */
  angriffsdauer: number;
  nurNachts: boolean; immerFeindlich: boolean;
  /** An welches Gelände die Art gebunden ist, oder `null` für überall. */
  geländeKachel: number | null;
  /** Ob der Platz überhaupt kämpft — in Städten sind acht genullt. */
  kaempft: boolean;
  gestalt: number; schwelle: number;
}
export interface Kampfdaten {
  waffen: Waffe[]; ruestungen: Ruestung[]; gegner: Gegnerart[];
  /**
   * Dieselben 32 Plätze, aber mit den Werten, die in Städten gelten: Acht
   * davon sind genullt und kämpfen nicht (siehe Kampfsystem.md, Abschnitt 8a).
   */
  stadtgegner: Gegnerart[];
  /**
   * `MTEXTLIST`: der eine Satz, den eine durchziehende Gestalt sagt, je
   * Gestaltart. Siehe Dokumentation/Gespraeche.md, Abschnitt 1.
   */
  zufallssprueche: string[];
  handWaffe: number; ohneRuestung: number;
  sofortTodAb: number; abnutzungAb: number; abnutzungBis: number;
}

/** Ein Gegner auf dem Bildschirm. Höchstens drei gleichzeitig, wie im Original. */
export interface Gegner {
  art: number;
  spalte: number;
  zeile: number;
  trefferpunkte: number;
  feindlich: boolean;
  /** Blickrichtung 0–3 und Laufbild 0/1. */
  richtung: number;
  bild: 0 | 1;
  /**
   * Wie viele Rasterdurchläufe bis zum nächsten Job — `SMBITCTR` mal
   * `SMSPDCTR`, zusammengefasst.
   *
   * Im Original zählt `MOVENEMY` zwei Zähler ineinander: `SMSPDCTR`
   * teilt den Interrupt auf das Tempo des Wesens herunter, und
   * `SMBITCTR` zählt die Takte des laufenden Jobs. Wir führen nur das
   * Produkt, weil ein Zug bei uns in einem Stück geschieht.
   */
  wartet: number;
  /**
   * `SMSTPCTR` — wie viele Schritte das Wesen noch geradeaus geht,
   * bevor es eine neue Richtung würfelt.
   *
   * ```asm
   *                 DEC SMSTPCTR,X
   *                 BPL MESJOBA       ; noch Schritte uebrig: Richtung behalten
   *                 ...
   *                 LDA RANDOM
   *                 AND #15
   *                 ADC #1
   *                 STA SMSTPCTR,X    ; sonst: 1 bis 16 neue Schritte
   * ```
   *
   * Betrifft nur friedliche Wesen — bei feindlichen überschreibt
   * `SETATTACK` die gewürfelte Richtung ohnehin.
   */
  schritte: number;
}

export const GEGNER_PLAETZE = 3;

/**
 * Der Zufallsgenerator des Originals (`GHRANDOM` in NIPPON.asm).
 *
 * Er zieht mit einer Bitmaske und **kappt** nach oben: Alles über dem
 * Höchstwert wird auf den Höchstwert gesetzt. Dadurch ist der Höchstwert
 * deutlich wahrscheinlicher als jeder andere Wert. Das ist keine
 * Gleichverteilung und prägt die Balance — siehe Dokumentation/Kampfsystem.md.
 */
export function ghZufall(hoechst: number, mindest: number, zufall: Zufall): number {
  let maske = 255;
  let a = hoechst & 255;
  for (let i = 8; i > 0; i--) {
    const uebertrag = (a & 128) !== 0;
    a = (a << 1) & 255;
    if (uebertrag) break;
    maske >>= 1;
  }
  let wert = zufall() & maske;
  if (wert >= hoechst) wert = hoechst;
  if (wert < mindest) wert = mindest;
  return wert;
}

/**
 * Angriffswert des Spielers mit der getragenen Waffe — `GETWPNP`.
 *
 * Die Waffenkenntnis ist kein Zuschlag, sondern ein **Faktor**: `GETWPNPA`
 * addiert `SHOTHIT[waffe]` so oft, wie der Zähler es zuläßt, und der steht
 * auf `MOMSKILL`, läuft aber bis einschließlich −1. Bei Kenntnis 0 wird
 * einmal addiert, bei Kenntnis 3 viermal. Wer übt, trifft also bis zu
 * viermal so oft — darum lohnt der Sensei.
 */
export function angriffswert(held: Charakter, daten: Kampfdaten,
                             waffennr = held.waffe): number {
  const waffe = daten.waffen[waffennr];
  if (!waffe) return 0;
  const basis = waffe.fernwaffe ? held.bew : held.str;
  // ```asm
  // GETWPNPB        LDX #3
  //                 CPY #16
  //                 BCS GETWPNPA      ; Waffe ab 16: immer vierfach
  //                 LDX MOMSKILL
  // ```
  // Die vier Waffen ab Nummer 16 — Feuerball, Kanone, Biß und Hände —
  // kennt niemand und übt niemand; sie zählen darum fest vierfach.
  const mal = waffennr >= OHNE_KENNTNIS ? 4 : waffenkenntnis(held) + 1;
  return (basis + waffe.treffer * mal) & 255;
}

/** `CPY #16` — ab dieser Nummer gibt es keine Waffenkenntnis mehr. */
export const OHNE_KENNTNIS = 16;

/** Abwehrwert des Spielers: Beweglichkeit plus Rüstung. */
export function abwehrwert(held: Charakter, daten: Kampfdaten): number {
  return (held.bew + (daten.ruestungen[held.ruestung]?.abwehr ?? 0)) & 255;
}

/**
 * Was ein Hieb hinterläßt.
 *
 * **Das Original schreibt beim Kämpfen keinen einzigen Satz.** In
 * TEXTE.asm gibt es keine Trefferzeile, kein „daneben", kein „getroffen":
 * `GETDAMAGE` zieht die Trefferpunkte ab und schaltet bei Tod das Sprite
 * aus (`SPRITEOFF`), `CALCDAM` setzt `BALKENFLG` und läßt den Balken neu
 * zeichnen. Man **sieht** den Kampf und **hört** ihn — den Waffenklang aus
 * `SHOTSND` —, man liest ihn nicht.
 *
 * Darum trägt ein Hieb hier einen Klang und keine Meldung. Nur Anfang und
 * Ende des Kampfes haben Text, und der steht in `ICON1TXT` und `ICON2TXT`.
 */
export interface Hieb {
  getroffen: boolean;
  schaden: number;
  getoetet: boolean;
  /** Der Klang aus `SHOTSND`, oder `null`, wenn nichts zu hören ist. */
  klang: number | null;
}

/** Der Spieler schlägt zu. */
export function spielerSchlaegt(
  held: Charakter, gegner: Gegner, daten: Kampfdaten, zufall: Zufall,
  // Zu Schiff und zu Pferd schlägt nicht die getragene Waffe zu,
  // sondern die Kanone — `PLRHITB LDX #17`.
  waffennr = held.waffe,
): Hieb {
  const art = daten.gegner[gegner.art]!;
  const waffe = daten.waffen[waffennr]!;

  const wert = angriffswert(held, daten, waffennr);
  const angriff = ghZufall(wert, wert >> 1, zufall);
  const abwehr = ghZufall(art.abwehr, 0, zufall);

  if (abwehr >= angriff) {
    waffeNutztAb(held, daten, zufall);
    // Auch der Fehlschlag ist zu hören: `WEAPONON` und der Klang laufen
    // in `PLRHIT`, ehe feststeht, ob getroffen wurde.
    return { getroffen: false, schaden: 0, getoetet: false, klang: waffe.klang };
  }

  const schaden = (held.str >> 4) + waffe.schaden;
  let getoetet = false;
  if (zufall() >= daten.sofortTodAb) {
    getoetet = true;                       // kritischer Treffer, rund 4 %
  } else {
    gegner.trefferpunkte -= schaden;
    getoetet = gegner.trefferpunkte <= 0;
  }
  if (getoetet) {
    held.erfahrungZaehler += art.erfahrung;
    held.beuteZaehler += zufall() & 63;
  }
  return { getroffen: true, schaden, getoetet, klang: waffe.klang };
}

/** Ein Gegner schlägt zu. */
export function gegnerSchlaegt(
  gegner: Gegner, held: Charakter, daten: Kampfdaten, zufall: Zufall,
  schildAktiv = false,
): Hieb {
  const art = daten.gegner[gegner.art]!;
  if (schildAktiv) {
    // `SPELL4`: Der Schild fängt den Hieb ab, ehe er gerechnet wird.
    return { getroffen: false, schaden: 0, getoetet: false, klang: null };
  }

  const angriff = ghZufall(art.treffer, 0, zufall);
  const wert = abwehrwert(held, daten);
  const abwehr = ghZufall(wert, wert >> 1, zufall);

  // Sonderregeln, wenn der Spieler das Opfer ist (GETHITB in NIPPON.asm)
  const wurf = zufall() & 15;
  let getroffen: boolean;
  if (wurf === 0) getroffen = false;
  else if (wurf === 15) getroffen = true;
  else getroffen = abwehr < angriff;

  if (!getroffen) {
    ruestungNutztAb(held, daten, zufall);
    return { getroffen: false, schaden: 0, getoetet: false,
      klang: waffenklang(art, daten) };
  }

  const tot = schadenAmSpieler(held, art.schaden);
  ruestungNutztAb(held, daten, zufall);
  return { getroffen: true, schaden: art.schaden, getoetet: tot,
    klang: waffenklang(art, daten) };
}

/**
 * Womit ein Gegner klingt — `SETHIT` holt `SHOTSND` über `SMWEAPON AND 31`.
 *
 * Die Gegnerwaffe steht in denselben zwanzig Plätzen wie die des Spielers;
 * ein Tiger „führt" also eine Waffe, und sie bestimmt, wie sein Angriff
 * klingt.
 */
function waffenklang(art: Gegnerart, daten: Kampfdaten): number | null {
  return daten.waffen[art.waffe]?.klang ?? null;
}

/**
 * Schaden am Spieler. Seine Trefferpunkte sind 16 Bit:
 * `tre` ist die angezeigte Zahl, `treBruch` ein Anteil in 1/256.
 * Abgezogen wird der doppelte Schadenswert (CALCDAM in NIPPON.asm).
 */
export function schadenAmSpieler(held: Charakter, schaden: number): boolean {
  const gesamt = held.tre * 256 + held.treBruch - schaden * 2;
  if (gesamt < 0) {
    held.tre = 0;
    held.treBruch = 0;
    return true;
  }
  held.tre = gesamt >> 8;
  held.treBruch = gesamt & 255;
  return false;
}

/** Abnutzung: 1/256 je Prüfung, nach dem dritten Schaden ist der Gegenstand hin. */
function abnutzen(
  held: Charakter, platz: number, daten: Kampfdaten, zufall: Zufall,
): boolean {
  if (zufall() < daten.abnutzungAb) return false;
  held.schaeden[platz] = (held.schaeden[platz] ?? 0) + 1;
  return held.schaeden[platz]! >= daten.abnutzungBis;
}

function waffeNutztAb(held: Charakter, daten: Kampfdaten, zufall: Zufall): void {
  if (!daten.waffen[held.waffe]?.nutztAb) return;
  if (abnutzen(held, held.waffe, daten, zufall)) held.waffe = daten.handWaffe;
}

function ruestungNutztAb(held: Charakter, daten: Kampfdaten, zufall: Zufall): void {
  if (held.ruestung >= daten.ohneRuestung) return;
  if (abnutzen(held, 16 + held.ruestung, daten, zufall)) held.ruestung = daten.ohneRuestung;
}

/** `ICON1TXT` und `ICON2TXT` — die einzigen beiden Kampftexte. */
export const IHR_KAEMPFT_MIT = "IHR KÄMPFT MIT";
/** `NTEXTTXT` Stück 19. Mit dem Kopf darüber ergibt es einen Satz. */
export const NIEMANDEM = " NIEMANDEM";
export const IHR_ERHALTET = "IHR ERHALTET";
/** `NTEXTTXT` Stück 11 — dasselbe, das auch der Händler benutzt. */
export const GOLDSTUECKE = " GOLDSTÜCKE";
export const ERFAHRUNGSPUNKTE = " ERFAHRUNGSPUNKTE";

/**
 * Kampf beenden: Erst jetzt gibt es Erfahrung und Beute (ICON2 in ICONS.asm).
 * Wer wegläuft, bekommt nichts.
 *
 * Das Gold gibt es **nur zu Fuß**: `LDA SHAPE / BNE ICON2C` überspringt
 * die Beute, wer reitet oder segelt. Die Erfahrung bleibt in jedem Fall.
 */
export function kampfBeenden(held: Charakter, zuFuss = true):
    { erfahrung: number; gold: number } {
  const erfahrung = held.erfahrungZaehler;
  const gold = zuFuss ? held.beuteZaehler : 0;
  held.erfahrung = Math.min(65535, held.erfahrung + erfahrung);
  held.gold = Math.min(65535, held.gold + gold);
  held.erfahrungZaehler = 0;
  held.beuteZaehler = 0;
  held.stufe = stand(held.erfahrung);
  return { erfahrung, gold };
}

/** Höchste Trefferpunkte: (Gesundheit + Stärke) / 2 (SETHTP in NIPPON.asm). */
export function maxTrefferpunkte(held: Charakter): number {
  return (held.ges >> 1) + (held.str >> 1);
}

/**
 * Soll an dieser Stelle ein Gegner erscheinen?
 * Die Schwelle sinkt mit der Charakterstufe — die Welt wird gefährlicher,
 * je weiter man ist (SETMENEMY in NIPPON.asm).
 */
export function erscheint(
  art: Gegnerart, erfahrungsrang: number, nacht: boolean, zufall: Zufall,
): boolean {
  if (art.nurNachts && !nacht) return false;
  if (art.schwelle === 0) return true;
  return (art.schwelle - erfahrungsrang) < zufall();
}

/**
 * Der gesellschaftliche Stand — `LEVELCHK` in NIPPON.asm.
 *
 * ```asm
 * LEVELCHK  LDA EXPCTR+1
 *           LSR
 *           LSR
 *           CMP #10
 *           BCC LEVELCHKB
 *           LDA #9
 * LEVELCHKB STA LEVEL
 * ```
 *
 * Das obere Byte der Erfahrung durch vier, gedeckelt bei neun: Jeder
 * Stand kostet 1024 Punkte, und beim Shogun ist Schluß.
 */
export function stand(erfahrung: number): number {
  return Math.min(9, erfahrung >> 10);
}

/**
 * Derselbe Wert, aber **ohne Deckel** — `SETMENEMY`.
 *
 * ```asm
 * SETMENEMY LDA EXPCTR+1
 *           LSR
 *           LSR
 *           STA MOMTYP
 *           ...
 *           SBC MOMTYP
 *           CMP RANDOM
 * ```
 *
 * Für die Begegnungsrate rechnet das Original dieselbe Division, läßt
 * den Deckel aber weg. Wer über die 9216 Punkte des Shogun hinauskommt,
 * trifft weiter häufiger auf Gegner, obwohl sein Titel sich nicht mehr
 * ändert. Der Stand ist eben nur der Titel; die Welt richtet sich nach
 * der Erfahrung selbst.
 */
export function erfahrungsrang(erfahrung: number): number {
  return erfahrung >> 10;
}
