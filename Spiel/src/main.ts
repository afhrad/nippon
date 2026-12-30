import {
  Anzeige, bildLaden, LADEN_TYPEN, umbrechen, type Szene,
} from "./bild";
import {
  ansprechen, BESTECHUNG, FLUCH_STUMM, inReichweite, TONFAELLE,
} from "./gespraech";
import { Bytekarte, type Karte } from "./karte";
import { Staedte, type Person, type Stadtdaten } from "./stadt";
import { FERTIGKEIT_AB, FERTIGKEITEN, neuerHeld, TORSYMBOL }
  from "./held";
import {
  aussteigen, AUF_PFERD, einsteigen, KarteMitSchiff, schiffAblegen,
  SCHIFFSKACHEL_STADT,
  SCHIFFSKACHEL_WELT, schiffspruefung, wasserInDerNaehe, ZU_FUSS,
  type Standort,
} from "./schiff";
import {
  aufsteigen, landen, pferdAbsetzen, PFERDEKACHEL, PFERD_ZUSTAND,
} from "./pferd";
import { AnimierterZeichensatz, type Animationsdaten } from "./zeichensatz";
import { Statuszeichner, type Statusfelddaten } from "./statuszeichen";
import {
  beruehrtFigur, Gegnerwelt, wandern, WELTKARTE, type Wandernd,
} from "./gegnerwelt";
import {
  abfeuern, beruehrt, geschossfeld, geschosseTakten, HIEB_TAKTE, JOB_STEHT,
  KANONE, RICHTUNGSNR, type Geschoss,
} from "./geschoss";
import { knopfdruck } from "./knopf";
import {
  BUDDHA, GOLDSWZ, goldHeben, HIER_IST_NICHTS, IHR_BETET, INFRA_AN, INFRA_AUS,
  meditieren, NICHT_MOEGLICH, SCHWIMMT, schwimmen as schwimmenAnfangen,
  tuerOeffnen, versteckGelingt, VERSTECKT,
} from "./handlungen";
import {
  ARTEFAKTE, benutzbareListe, benutzen, FEIN_BREITE, FEIN_HOEHE, FEINDE_FORT,
  HELLSICHT, teleport, TELEPORT_SPALTE, TELEPORT_ZEILE, WAEHLE_ARTEFAKT,
} from "./artefakte";
import { VERSATZ } from "./bewegung";
import {
  ARTEFAKTNAMEN, KAJIBORU, KAMBAN, KEIN_GEWAEHLT, KEIN_SPRUCH, KYOFU,
  NOCH_KEINE,
  SPRUCH_BEREIT, SPRUCH_GEWAEHLT, SPRUCHNAMEN, spruchliste,
  WELCHES_ARTEFAKT,
  SPRUCHZAHL, WIEVIELE_STUNDEN, YUKURI, zaubern, type Zauberlage,
} from "./zauber";
import {
  ICONSPD_LANGSAM, naechstes, punktdauerMs, schneller, SYMBOL_SCHRITT,
  verfuegbar, type Symbollage,
} from "./symbole";
import { SACK, SCHLUESSEL, SKLAVEN, UHR, WACHHUND, WEIHRAUCH, ZAUBERKUNDE }
  from "./held";
import { dienstAblehnung, dienstleistung } from "./dienste";
import {
  darfSchlafen, HUND_WACHT, NICHT_MUEDE, SCHLAEFT_EIN, schlafgang,
  schlafstunde, WACHT_AUF,
} from "./zustaende";
import {
  DREI_RAEDER_NAME, FRAGE_JAHR, FRAGE_MONAT, FRAGE_TAG, HOECHSTER_TAG,
  HOECHSTES_JAHR, telfage, zeitSprung, zeitzeilen,
} from "./zeit";
import { ausDerStadt, durchsTor, torAn } from "./versetzen";
import {
  ANTWORTKOPF, antworten, fluchgegner, geloest, SCHON_GELOEST, verfluchen,
} from "./raetsel";
import { freigegeben, schritt, zeitSchritt } from "./bewegung";
import { gelaendewirkung, todeszeilen, SOGSCHRITTE, type Todesart }
  from "./gelaende";
import { schrittAnimieren, stehen } from "./animation";
import { STADT_KANTE, kachelfarben } from "./landkarte";
import { schlafbild, SONDER_SCHWIMMT } from "./animation";
import {
  beruehrteFelder, feld, halbfeld, stehtGerade,
} from "./halbfeld";
import type { Toranimation, Uebersicht } from "./bild";
import { Trefferblitze } from "./trefferblitz";
import {
  amUebergang, ANKUNFT, beginn, schritt as einleitungsschritt,
  type Einleitungsdaten,
} from "./einleitung";
import {
  ALLE_BERGE, ALLE_RAETSEL, AM_ANDEREN_UFER, ausgang, BRUECKE, ENDTEXTE,
  INSCHRIFT, KREIS, meditationOeffnet, NUR_BEI_NACHT,
  hainSetzen, ORT_DER_MEDITATION, UFER, wegFreimachen, ZU_FRUEH,
  type Endbloecke,
} from "./ende";
import { Einleitungsbild } from "./einleitungsbild";
import {
  inRuhe, kampfschritt, rueckweg, ruhelage,
  RUHE_SPALTE, RUHE_ZEILE,
} from "./kampfplatz";
import { Klang } from "./klang";
import {
  BETRUEGEN, durchgang, ERWACHT, IN_FRIEDEN, statueAnreden,
  NICHTS_BESONDERES, opfern, ZUM_GEBEN,
} from "./statue";
import { CAST, EXPLOSION, FLOETE, GATE, GONG, KEY, KLIMPERN, VERSETZEN }
  from "./klaenge";
import {
  ICON7_MENUE, lesen as standLesen, loeschen as standLoeschen,
  HAUPTMENUE, schreiben as standSchreiben, speichersperre, Standmenue,
  uebertragen, WILLKOMMEN, ausText, dateiname, inFormat,
  FASSUNG as STANDFASSUNG, type Spielstand,
  laufendSchreiben, laufendLesen, laufendLoeschen, WEITER,
  WIRKLICH_VERLASSEN,
} from "./spielstand";
import {
  gesundheitszeilen, goldzeilen, ICON5_KOPF, ICON5_MENUE, KEIN_WERKZEUG,
  statuszeilen, STUFENNAMEN, werkzeugliste,
} from "./status";
import {
  essen, essensliste, hoechstmenge, IST_SATT, MAMPF, NICHTS_ZU_ESSEN,
  VORRAT, WIEVIEL,
} from "./essen";
import { eintragen, fundlisten, fundzeilen, IHR_FINDET, suchen, suchlage }
  from "./suchen";
import {
  ERFAHRUNGSPUNKTE, gegnerSchlaegt, GOLDSTUECKE, IHR_ERHALTET,
  IHR_KAEMPFT_MIT, kampfBeenden, maxTrefferpunkte, NIEMANDEM,
  spielerSchlaegt, stand as standAus, type Gegner, type Kampfdaten,
} from "./kampf";
import {
  FIGUR_SPALTE, FIGUR_ZEILE, FENSTER_SPALTEN, FENSTER_ZEILEN,
} from "./typen";
import type { Charakter, Richtung, Weltdaten } from "./typen";

/**
 * Der Kampf.
 *
 * In Sitzung 15 auf Wunsch abgeschaltet, in Sitzung 22 wieder an. Zum
 * Abschalten genügt `false`: Dann erscheinen keine Gegner, und Angreifen
 * bleibt wirkungslos.
 */
const KAMPF_AKTIV = true;

/** Weisheit für den Testmenüpunkt 9 — so viel, wie der Balken faßt. */
const BALKEN_WEISHEIT = 48;

const SCHRITT_MS = 140;
/**
 * Ein Rasterdurchlauf, der Takt aller Wesen.
 *
 * `ENEMY` hängt im Scrollfeld-Interrupt (`IRQA` ruft `JSR ENEMY`), und
 * den gibt es genau einmal je Bildrahmen — bei PAL also fünfzigmal je
 * Sekunde. Alles, was ein Wesen tut, zählt in dieser Einheit: das Tempo
 * aus `ESPD`, die Dauer eines Hiebs, die Wartezeit eines leeren Platzes.
 *
 * Bis Sitzung 23 lief statt dessen ein eigener Zugtakt von 220
 * Millisekunden. Der war zu grob, um die Tempi der 32 Arten
 * auseinanderzuhalten, und zu langsam: Ein Gegner wartete im Mittel
 * achteinhalb Züge, also fast zwei Sekunden, während das Original ihn
 * alle 0,3 bis 1,0 Sekunden ein Feld weiterrücken lässt.
 */
const INTERRUPT_MS = 20;
/**
 * Wie viele Zähldurchläufe eines leeren Gegnerplatzes auf einen
 * Rasterdurchlauf gehen.
 *
 * `ENEMY` reicht die Arbeit reihum an die drei Gegnerplätze weiter
 * (`SETSPRPTR` zählt 3 → 2 → 1 → 3), also kommt jeder Platz nur jeden
 * dritten Durchlauf an die Reihe und wird dann einmal heruntergezählt.
 *
 * Eine mittlere Wartezeit von etwa 512 Durchläufen entspricht damit gut
 * einer halben Minute — so lange bleibt ein frei gewordener Platz im
 * Original leer.
 */
const DEKREMENTE_JE_INTERRUPT = 1 / 3;
/**
 * Abstand zwischen zwei Zuegen der Zeichensatzanimation.
 *
 * Das Original ruft `ZSANI` aus zwei Rasterinterrupts, also rund zweimal je
 * Rahmen — bei 50 Hz etwa alle 10 ms ein Platz. Ein Umlauf ueber alle 16
 * Plaetze dauert damit rund 160 ms.
 */
const TAKT_MS = 10;
/**
 * Ab wann ein Knopfdruck im Kampf als „gehalten" gilt.
 *
 * Das Original zählt eine Warteschleife ab, solange der Kampf läuft:
 *
 * ```asm
 *                 LDA #2
 *                 STA PLRX128
 *                 LDA #0
 *                 STA PLRY128
 * PLAYERWT        DEC PLRY128
 *                 BNE PLAYERWTA
 *                 DEC PLRX128
 *                 BEQ PLAYERC       ; durchgehalten: doch das Menü
 * PLAYERWTA       JSR JOYSTICK
 *                 BEQ PLAYERWT
 *                 JMP PLRHIT        ; losgelassen: Hieb
 * ```
 *
 * Antippen schlägt zu, Halten öffnet die Symbole. Die 512 Durchläufe
 * sind auf dem C64 gut dreißig Millisekunden — zu kurz für eine
 * Tastatur, auf der schon ein flüchtiger Anschlag länger dauert. Wir
 * nehmen darum ein Maß, das sich von Hand treffen läßt.
 */
const KNOPF_GEHALTEN_MS = 300;

/**
 * Wie lange eine **Spielminute** dauert.
 *
 * `NMIINIT` lädt Timer A von CIA 2 aus `NMIDAT` mit `$EF42` (61250) und
 * Timer B mit 8, und `CIA2+15 = %01000001` läßt B die Unterläufe von A
 * zählen. 61250 × 8 Takte sind bei 985248 Hz (PAL) rund **0,497 Sekunden**.
 *
 * Jeder dieser NMIs erhöht `MINUTE` — die Uhr läuft also in Echtzeit, nicht
 * pro Schritt. Ein Spieltag dauert damit zwölf Minuten.
 */
const SPIELMINUTE_MS = 61250 * 8 / 985248 * 1000;

/**
 * Die acht Takte der Toranimation und wie lange einer dauert.
 *
 * `LTIMER` mit 1 wartet einen vollen Durchlauf von Timer A der CIA 1,
 * der mit $FFFF geladen ist: 65536 Takte, bei 985248 Hz also 66,5 ms.
 */
/** Wie rasch die Figur nach dem Kampf in die Mitte zurückläuft. */
const RUECKWEG_MS = 40;

const TOR_TAKTE = 8;
const TOR_TAKT_MS = 65536 / 985248 * 1000;

/**
 * `POSCMPCTR` wird in `MAIN` auf 10 gesetzt und in `NMIROUT` in derselben
 * Zeile wie die Uhr heruntergezählt: Das Gelände wirkt alle zehn
 * Spielminuten, auch im Stehen.
 */
const GELAENDE_MINUTEN = 10;

const TASTEN: Record<string, Richtung> = {
  ArrowUp: "oben", ArrowDown: "unten", ArrowLeft: "links", ArrowRight: "rechts",
  w: "oben", s: "unten", a: "links", d: "rechts",
};

type Ort =
  | { art: "welt" }
  | { art: "stadt"; stadt: Stadtdaten; karte: Bytekarte; personen: Person[] };

import {
  Admin, istFreischalter, startplatzLesen, startplatzSchreiben,
  startplatzVergessen, type Startplatz,
} from "./admin";

import { fernsehbildLesen, fernsehbildSchreiben, roehreSetzen }
  from "./fernsehbild";
import { KNOPF_ZUM_VERLASSEN, Rolle, ROLLE_SPALTEN, type Rollentaste }
  from "./rolle";
import {
  EINZELSTUECK, fragtNachMenge, goldkopf, kaufen, LADEN, Laeden,
  LADEN_HOECHSTMENGE, NAHRUNG, nahrungsplatz, RAETSEL, RATIONEN_VON,
  RUESTUNGSHAENDLER, TRAEGT_BEREITS, WAFFENHAENDLER, ZUVIEL_ZU_TRAGEN,
  type Haendlerdaten, type Ware,
} from "./laden";
import {
  besesseneRuestungen, besesseneWaffen, darfNochTragen, getragen,
  ICON4_MENUE, NICHTS_ANGELEGT, NICHTS_DABEI, RUESTUNG_ZAHL,
  ruestungAblegen, ruestungAnlegen, waffeAblegen, waffeAnlegen,
  WAFFEN_ZAHL, WIRKLICH,
} from "./ausruestung";

/**
 * Welche Taste die Rolle bekommt. Hoch/runter blättert, links/rechts bricht
 * ab — genau andersherum als im Iconmodus, wie im Original (E-015).
 */
const ROLLENTASTEN: Record<string, Rollentaste> = {
  ArrowUp: "hoch", ArrowDown: "runter", ArrowLeft: "links", ArrowRight: "rechts",
  w: "hoch", s: "runter", a: "links", d: "rechts",
  Enter: "feuer", " ": "feuer", Escape: "esc",
};

async function start(): Promise<void> {
  const leinwand = document.querySelector<HTMLCanvasElement>("#bild");
  if (!leinwand) throw new Error("Zeichenfläche fehlt");

  const [weltdaten, weltbytes, kampfdaten, animationsdaten, staedte,
    kacheln, stadtkacheln, animationsbilderWelt, animationsbilderStadt,
    figur, figurEigen, sondersprites, sonderspritesEigen,
    symbole, gestalten, gestaltenEigen, fahrzeuge,
    ausruestung, waffenbild, geschossbild, geschossbildEigen,
    statusfelddaten, statuszeichenbild, schriftrollebild, haendlerdaten,
     ladeninneres, einleitungsdaten, endbloecke] =
    await Promise.all([
      fetch("daten/welt.json").then((a) => a.json() as Promise<Weltdaten>),
      fetch("daten/weltkarte.bin").then((a) => a.arrayBuffer()),
      fetch("daten/kampf.json").then((a) => a.json() as Promise<Kampfdaten>),
      fetch("daten/animation.json").then((a) => a.json() as Promise<Animationsdaten>),
      Staedte.laden(),
      bildLaden("daten/kacheln.png"),
      bildLaden("daten/stadtkacheln.png"),
      bildLaden("daten/animationsbilder-welt.png"),
      bildLaden("daten/animationsbilder-stadt.png"),
      bildLaden("daten/figur.png"),
      bildLaden("daten/figur-eigen.png"),
      bildLaden("daten/sondersprites.png"),
      bildLaden("daten/sondersprites-eigen.png"),
      bildLaden("daten/symbole.png"),
      bildLaden("daten/gestalten.png"),
      bildLaden("daten/gestalten-eigen.png"),
      bildLaden("daten/fahrzeuge.png"),
      bildLaden("daten/ausruestung.png"),
      bildLaden("daten/waffen.png"),
      bildLaden("daten/geschosse.png"),
      bildLaden("daten/geschosse-eigen.png"),
      fetch("daten/statusfeld.json").then((a) => a.json() as Promise<Statusfelddaten>),
      bildLaden("daten/statuszeichen.png"),
      bildLaden("daten/schriftrolle.png"),
      fetch("daten/haendler.json").then((a) => a.json() as Promise<Haendlerdaten>),
      bildLaden("daten/ladeninneres.png"),
      fetch("daten/einleitung.json").then((a) =>
        a.json() as Promise<Einleitungsdaten>),
      fetch("daten/endbloecke.json").then((a) =>
        a.json() as Promise<Endbloecke>),
    ]);
  const laeden = new Laeden(haendlerdaten);
  // Je Ladentyp ein Bild — im Original die 64 getauschten Zeichen.
  const [ladenbilder, ladenkoepfe] = await Promise.all([
    Promise.all(Array.from({ length: LADEN_TYPEN }, (_, i) =>
      bildLaden(`daten/laeden/${String(i).padStart(2, "0")}.png`))),
    Promise.all(Array.from({ length: LADEN_TYPEN }, (_, i) =>
      bildLaden(`daten/laeden/${String(i).padStart(2, "0")}-kopf.png`))),
  ]);

  // Die Kacheln der Welt liegen hier offen, damit das Meditieren drei
  // ihrer Bloecke austauschen kann - `EBLCKCHK` tut im Original dasselbe.
  const weltbytesRoh = new Uint8Array(weltbytes);
  // Wie die Welt aussieht, bevor das Meditieren drei ihrer Bloecke
  // auswechselt. `EINLEIT` setzt `ENDFLG` zurueck, also braucht ein
  // neues Spiel auch die alten Bloecke wieder.
  const weltbytesUrzustand = new Uint8Array(weltbytesRoh);

  /**
   * Der Stand des Hains, zuletzt in die Karte geschrieben.
   *
   * Das Original setzt die Bäume jedesmal neu, wenn der Block geladen
   * wird (`STONESET` hängt im Kartenlader). Bei uns liegt die Karte
   * immer im Speicher, darum wird nachgesehen, ob sich `MOUNTAINS`
   * geändert hat.
   */
  let hainStand = -1;
  const weltkarte = new Bytekarte(
    weltbytesRoh, weltdaten.breite, weltdaten.hoehe,
    weltdaten.kacheln.map((k) => k.name),
  );
  // Die Landkarte (`ICON17C`) braucht eine Farbe je Stadtkachel. Das
  // Original nimmt zwei Bit aus `ZSKOLDAT`; wir nehmen die
  // kennzeichnende Farbe des Kachelbildes und bekommen damit dieselbe
  // Flaeche in feinerer Aufloesung.
  const stadtfarben = (() => {
    const h = document.createElement("canvas");
    h.width = stadtkacheln.width; h.height = stadtkacheln.height;
    const hc = h.getContext("2d");
    if (!hc) return Array.from({ length: staedte.kachelzahl },
                               () => "rgb(0,0,0)");
    hc.drawImage(stadtkacheln, 0, 0);
    return kachelfarben(hc.getImageData(0, 0, h.width, h.height),
      weltdaten.kachelPunkte, staedte.kachelzahl);
  })();

  // Die beiden Zeichensaetze animieren sich selbst (siehe zeichensatz.ts).
  // Jeder Zeichensatz hat seinen eigenen Bilderstreifen: ZSANI aendert nur
  // den Zeichensatz, nie die Farbtabelle, also behaelt jede Kachel ihre Farbe.
  const belebt = {
    welt: new AnimierterZeichensatz(kacheln, animationsbilderWelt,
      animationsdaten.gelaende, kacheln.width),
    stadt: new AnimierterZeichensatz(stadtkacheln, animationsbilderStadt,
      animationsdaten.stadt, stadtkacheln.width),
  };

  // Das Statusfeld ist Zeichengrafik aus der Vorlage des Originals.
  const status = new Statuszeichner(statuszeichenbild, schriftrollebild,
    statusfelddaten);

  const anzeige = new Anzeige(leinwand, figur, figurEigen,
    sondersprites, sonderspritesEigen, symbole,
    gestalten, gestaltenEigen, fahrzeuge, ausruestung, waffenbild,
    geschossbild, geschossbildEigen,
    weltdaten.waffenlage,
    ladeninneres, ladenbilder,
    ladenkoepfe, status, staedte, kampfdaten);
  const zufall = () => Math.floor(Math.random() * 256);
  const gegnerwelt = new Gegnerwelt(kampfdaten, zufall);
  // Der Klang. Der Browser läßt ihn erst nach einer Eingabe des
  // Spielers anlaufen, darum startet er beim ersten Tastendruck.
  const klang = new Klang();

  const s = weltdaten.start;
  const held = neuerHeld(s);
  held.tre = maxTrefferpunkte(held);
  /** Position auf der Weltkarte, solange wir in einer Stadt sind. */
  let weltplatz = { spalte: s.spalte, zeile: s.zeile };

  let ort: Ort = { art: "welt" };

  // Entwicklungshilfe: ?stadt=<nr> startet unmittelbar in einer Stadt.
  const sofort = new URLSearchParams(location.search).get("stadt");
  /** Das Testmenü, Wahltaste-#. Siehe admin.ts. */
  const admin = new Admin();
  /**
   * Das Fernsehbild (E-039), Taste F — jederzeit, auch im Testmenü
   * und während die Schriftrolle spricht. Die Wahl überlebt das
   * Neuladen, denn sie gehört zum Gerät, nicht zum Charakter.
   */
  /**
   * Welches Sondersprite die Figur gerade zeigt, solange sie schläft —
   * `SLEEPSHP1` oder `SLEEPSHP2`. Null heißt wach.
   */
  let schlafbildAn: number | null = null;
  let fernsehbild = fernsehbildLesen();
  // Gleich anwenden: Wer es eingeschaltet hatte, soll nach dem
  // Neuladen nicht ins scharfe Bild sehen.
  roehreSetzen(fernsehbild, anzeige.vergroesserung);
  function fernsehbildUmschalten(): void {
    fernsehbild = !fernsehbild;
    fernsehbildSchreiben(fernsehbild);
    // Der Filter hängt an der Vergrößerung, darum beides zusammen —
    // und noch einmal, wenn sich das Fenster ändert.
    roehreSetzen(fernsehbild, anzeige.vergroesserung);
  }
  // Wann diese Fassung gebaut wurde — `JJMMTT.HHMM`, oben rechts.
  // Auf dem Entwicklungsserver sagt die Zahl nichts ueber den Stand
  // des Quelltextes, sondern nur, wann der Server gestartet wurde;
  // darum steht dort etwas anderes.
  const fassungsfeld = document.getElementById("fassung");
  if (fassungsfeld) {
    fassungsfeld.textContent = __GEBAUT__ ? __FASSUNG__ : "Entwicklung";
    fassungsfeld.title = __GEBAUT__
      ? "Gebaut am " + __FASSUNG__.slice(4, 6) + "."
        + __FASSUNG__.slice(2, 4) + ".20" + __FASSUNG__.slice(0, 2)
        + " um " + __FASSUNG__.slice(7, 9) + ":" + __FASSUNG__.slice(9, 11)
      : "Entwicklungsserver — keine gebaute Fassung";
  }
  /** Speichern und Laden, Symbol 7 „Programm". Siehe spielstand.ts. */
  const standmenue = new Standmenue();
  const gemerkt = startplatzLesen();
  const rolle = new Rolle();
  // Die Rolle hält allen Text, den der Bildschirm zeigt — Meldungen,
  // Menüs, Eingaben. Zu Beginn der Name des Spiels.
  rolle.melde("NIPPON");
  let gewaehlt = 1;
  /**
   * Der Iconmodus (`ICONFLG`): Das mittlere Fenster blinkt, a und d
   * blättern, Enter und Leertaste führen aus, Esc bricht ab. Siehe E-014.
   */
  let iconmodus = false;
  /**
   * `SHADEFL = 255` — der Stein von Toshi nimmt den Sichtschatten. Im
   * Original bis zum nächsten Knopfdruck (`JSR WAITSTICK`); bei uns bis
   * zum nächsten Gebrauch, denn wir warten nicht.
   */
  let hellsicht = false;
  /**
   * `MIRRORFLG` — wo das Spiegelbild aus *Mosha* steht.
   *
   * Es hält bis zur vollen Stunde (`SPELLSOFF`) oder bis zum eigenen
   * Hieb: `PLRHIT` setzt `MIRRORFLG` auf null und schaltet das Sprite
   * aus. Wer selbst angreift, gibt seine Deckung auf.
   */
  let spiegelbild: { spalte: number; zeile: number } | null = null;
  /**
   * Die Pause aus dem Programm-Menü (`PAUSEGAME`). Sie hält zusätzlich zur
   * ruhenden Schriftrolle die Zeichensatzanimation an, so wie das Original
   * `ZSANIFLG` setzt und den Interruptzähler stehen läßt.
   */
  let pause = false;
  /** Im Kampf? Entspricht ATTACKFLG im Original. */
  let imKampf = false;
  /**
   * Seit wann der Knopf gedrückt ist, solange der Kampf läuft.
   *
   * `null` heißt: nicht gedrückt, oder außerhalb des Kampfes — dann
   * öffnet der Knopf wie gewohnt sofort die Symbole.
   */
  let knopfSeit: number | null = null;
  /** Stand der Rasteruhr, in Millisekunden (siehe `INTERRUPT_MS`). */
  let seitLetztemInterrupt = 0;
  // Beide Zähler werden beim ersten Bild auf die Uhr gesetzt. Stünden sie
  // auf null, holte die Schleife die ganze Zeit seit dem Laden der Seite in
  // einem Zug nach — bei der Spieluhr wären das Dutzende Minuten auf
  // einmal, und wer im Feuer startet, stürbe im ersten Bild.
  let seitLetztemTakt: number | null = null;
  let seitLetzterMinute = 0;
  /** `POSCMPCTR`. */
  let gelaendezaehler = GELAENDE_MINUTEN;
  /** `SOGFLG` und `SOGCTR` — die Strömung, die das Schiff packt. */
  let sog: { richtung: Richtung; schritte: number } | null = null;
  /** Nach `GAMEEND` ruht alles, bis neu geladen wird. */
  let gestorben = false;
  /**
   * Das Ladefenster steht gerade für `OLDGAME`, also nach dem Tod.
   *
   * `MAINMENUB LDA #3 / JSR DISKWAIT / BCS MAINMENU`: Wer im Hauptmenü
   * „ALTES SPIEL" wählt und dann doch nicht lädt, kommt ins Hauptmenü
   * zurück, nicht ins Spiel. Es gibt keinen Weg an der Wahl vorbei.
   */
  let ladenAusHauptmenue = false;
  /**
   * Gesetzt, sobald ein Stand übernommen wurde. Das Hauptmenü fragt
   * danach: Wer eine Datei auf das Fenster zieht, während „WILLKOMMEN IN
   * NIPPON" steht, soll nicht wieder davor landen.
   */
  let standKam = false;
  /** `ICON17C`: Solange die Landkarte offen ist, liegt sie über allem. */
  let landkarte: Uebersicht | null = null;
  /** Ein Zeittor, das gerade aufgeht — `TELFIELDD`. */
  let toranimation: Toranimation | null = null;
  /**
   * Wo die Figur im Kampf steht — `ATTACKSPA` und `ATTACKZEI`.
   * Außerhalb des Kampfes bleibt sie in der Ruhelage.
   */
  let kampfplatz = ruhelage();
  /** `HITIRQFLG` — wer gerade einen Treffer aufblitzen läßt. */
  const blitze = new Trefferblitze();
  /**
   * Die Waffen, die gerade unterwegs sind — das Sprite auf Platz 4.
   *
   * Ein stehender Hieb liegt hier genauso wie ein fliegender Shuriken;
   * der Unterschied ist allein der Job. Siehe `geschoss.ts` und E-035.
   */
  let geschosse: Geschoss[] = [];
  /**
   * `PLRHITCTR` — wie lange der Hieb die Figur festhält.
   *
   * Das ist die eigentliche Bremse des Kampfes, und sie steht an einer
   * Stelle, die man leicht überliest: ganz oben in `PLAYER`.
   *
   * ```asm
   * PLAYER          JSR CLOCK
   *                 JSR LIGHTCHK
   *                 JSR SHIPCHK
   *                 JSR PLRHITCHK
   *                 LDA PLRHITCTR
   *                 BEQ PLAYERE
   *                 JMP KOLLISION     ; und zurück: kein Joystick, kein Zug
   * ```
   *
   * Solange der Zähler läuft, kommt die Hauptschleife weder zu
   * `JOYSTICK` noch zu `MAPMOVE` noch zu einem zweiten `PLRHIT`. Die
   * Gegner dagegen hängen im Rasterinterrupt (`ENEMY`) und ziehen
   * weiter, und `KOLLISION` schlägt weiter zu. **Wer zuschlägt, steht
   * 835 Millisekunden wehrlos da.**
   *
   * Gezählt wird in Takten zu `TAKT_MS`; `HIEB_TAKTE` ist derselbe
   * Zähler, der auch das Waffensprite trägt.
   */
  let hiebSperre = 0;
  /** `CNTRLFLG` — der Rechner führt die Figur zurück, der Spieler wartet. */
  let kehrtZurueck = false;

  /**
   * Wo die Figur im Kampf **auf der Karte** steht.
   *
   * Außerhalb des Kampfes ist das die Kachel unter der Figur, denn die
   * Figur sitzt fest in der Fenstermitte und die Karte wandert unter ihr
   * durch. Im Kampf ist es umgekehrt: Die Karte steht, und `ATTACKSPA`
   * sagt, wie weit die Figur von der linken Fensterkante entfernt ist.
   * Das Original rechnet es genauso aus, in `PLRHIT`:
   *
   * ```asm
   * LDA MAPCX128
   * CLC
   * ADC ATTACKSPA
   * LSR              ; halbe Felder, also durch zwei
   * AND #63
   * STA SMXPOS
   * ```
   *
   * `MAPCX128` ist die Fensterecke, und das `LSR` macht aus den halben
   * Feldern ganze. In der Ruhelage kommt dabei wieder genau die
   * Heldenposition heraus: Ecke plus neun ist die Mitte.
   */
  /**
   * Wo die Figur im Kampf wirklich steht, in **halben** Feldern.
   *
   * `ATTACKSPA`/`ATTACKZEI` sind ihre Stelle im Fenster, gezählt in
   * halben Feldern; im Stand sind das 18 und 6. Die Weltstelle ist
   * `MAPCX128 + ATTACKSPA`, und weil `MAPCX128` während des Kampfes
   * stillsteht, ist die Abweichung vom Ruheplatz genau der Weg, den die
   * Figur gegangen ist.
   */
  function kampfhalbstelle(
    platz: { spalte: number; zeile: number } = kampfplatz,
  ): { spalte: number; zeile: number } {
    return {
      spalte: held.halbSpalte + (platz.spalte - RUHE_SPALTE),
      zeile: held.halbZeile + (platz.zeile - RUHE_ZEILE),
    };
  }

  function kampfstelleVon(platz: { spalte: number; zeile: number }):
      { spalte: number; zeile: number } {
    const halb = kampfhalbstelle(platz);
    return { spalte: feld(halb.spalte), zeile: feld(halb.zeile) };
  }

  function kampfstelle(): { spalte: number; zeile: number } {
    return inRuhe(kampfplatz)
      ? { spalte: feld(held.halbSpalte), zeile: feld(held.halbZeile) }
      : kampfstelleVon(kampfplatz);
  }

  /** Der Held, wie ihn die Kampfrechnungen sehen: an seiner wirklichen Stelle. */
  function imKampfStehend(): Charakter {
    const wo = kampfstelle();
    return wo.spalte === feld(held.halbSpalte)
        && wo.zeile === feld(held.halbZeile)
      ? held
      : { ...held, halbSpalte: halbfeld(wo.spalte),
          halbZeile: halbfeld(wo.zeile) };
  }
  const gedrueckt = new Set<Richtung>();
  let letzterSchritt = 0;

  /** Die nackte Karte, ohne Schiff darauf. */
  function rohkarte(): Bytekarte {
    return ort.art === "welt" ? weltkarte : ort.karte;
  }

  /**
   * Die Karte, wie der Spieler sie sieht: mit dem eigenen Schiff an der
   * Stelle, wo es liegt — `SHIPCHK` zeichnet es im Original beim Laden
   * jedes Blocks ein.
   */
  function karte(): Karte {
    return new KarteMitSchiff(
      rohkarte(), held, ort.art === "stadt" ? ort.stadt.nr : null);
  }

  /** Wo die Figur steht, in der Form, die MYSHIPCHK braucht. */
  function standort(): Standort {
    return {
      spalte: feld(held.halbSpalte), zeile: feld(held.halbZeile),
      stadt: ort.art === "stadt" ? ort.stadt.nr : null,
    };
  }
  /**
   * `GAMEEND` — das Spiel ist aus.
   *
   * Die Routine räumt gründlicher auf, als man erwartet: Sie löscht die
   * **Fertigkeiten** (`MOMABIL`, acht Bytes), setzt die Gestalt auf null,
   * nimmt jede Durchdringung zurück und schlägt den Gong.
   *
   * ```asm
   * GAMEEND    PHA
   *            JSR ESTOP / JSR LOADSTOP
   *            LDA #255 / STA FREECHR
   *            LDA #0 / STA SHAPE / STA FREECTR
   *            LDX #7
   * GAMEENDC   STA MOMABIL,X
   *            DEX / BPL GAMEENDC
   *            ...
   *            LDA #9 / JSR SETVOICE1      ; der Gong
   *            ...
   * GAMEENDB   JSR WAITSTICK
   * GAMEENDA   ...
   *            JMP WARMSTART
   * ```
   *
   * Danach wartet es auf den Knopf und beginnt von vorn — mit dem
   * Hauptmenü, nicht mit einem neuen Charakter. Wer gespeichert hat,
   * kommt dorthin zurück.
   *
   * Eine Eigenheit zum Schluß: Trägt man den Fluch `CURSES` Bit 2, lädt
   * `GAMEENDIN` erst noch Spur 34, Sektor 8 nach `ZSRAM2` — den
   * **Zeichensatz**. Dieser Fluch vertauscht ihn also (`SHOP14R2` ruft
   * `CURSELOAD`), und zum Spielende wird er zurückgeholt, damit der
   * Abschiedstext lesbar bleibt.
   */
  async function sterben(art: Todesart): Promise<void> {
    gestorben = true;
    // Sonst stünde der Gestorbene beim nächsten Laden der Seite
    // wieder auf den Beinen, kurz vor seinem Ende.
    amSpielen = false;
    laufendLoeschen();
    sog = null;
    imKampf = false;
    gegnerwelt.leeren();
    geschosse = [];
    spiegelbild = null;
    // `LDX #7 / STA MOMABIL,X`: die Fertigkeiten sind fort.
    held.waren.fill(0, FERTIGKEIT_AB, FERTIGKEIT_AB + FERTIGKEITEN);
    held.gestalt = ZU_FUSS;
    held.freiKachel = 255;
    held.freiSchritte = 0;
    klang.setzeGestalt(ZU_FUSS);
    klang.melde(GONG);
    // `WAITSTICK`: Der Abschied steht, bis jemand drückt.
    await rolle.text(todeszeilen(art));
    // `JSR CLRDISPL` in `GAMEEND`, bevor es nach `WARMSTART` geht: der
    // Bildschirm ist leer, wenn das Hauptmenü erscheint.
    karteGeladen = false;
    await hauptmenue();
  }

  /**
   * `WARMSTART` und `MAINMENU` — „WILLKOMMEN IN NIPPON".
   *
   * Zwei Punkte, und der zweite fragt zurück: `LDA #20 / JSR NORMTEXT`
   * ist „WOLLT IHR WIRKLICH ?". Ein neues Spiel löscht den Charakter, und
   * das Original will sichergehen.
   */
  async function hauptmenue(): Promise<void> {
    // Die Schleife darf nie heiß drehen: `menue` ruft zuerst `abbrechen`,
    // und ein Versprechen, das sofort mit „abbruch" zurückkommt, würde
    // sonst den Bildschirm festhalten. Darum wird jeder Durchgang, der
    // nichts gewählt hat, erst einmal vertagt.
    standKam = false;
    amSpielen = false;
    for (let runde = 0; runde < 100; runde++) {
      if (runde > 0) await new Promise((r) => setTimeout(r, 50));
      const wahl = await rolle.menue({
        kopf: WILLKOMMEN, eintraege: [...HAUPTMENUE], ohneAbbruch: true,
      });
      // Eine gezogene Datei hat das Spiel schon in Gang gesetzt.
      if (standKam) return;
      if (wahl.art !== "gewaehlt") continue;
      if (wahl.nr === 0) {
        gestorben = false;
        karteGeladen = true;        // `OLDGAMEB JSR MAPLOAD`
        ladenAusHauptmenue = true;
        standmenue.oeffnen("laden");
        return;
      }
      const sicher = await rolle.menue({
        kopf: WIRKLICH, eintraege: ["JA"], schluss: "    NEIN",
      });
      if (sicher.art !== "gewaehlt") continue;
      await neuAnfangen();
      return;
    }
    // Kommt man hier an, ist etwas grundlegend schief: lieber neu
    // anfangen als mit leerem Bildschirm stehenbleiben.
    await neuAnfangen();
  }

  /**
   * `NEWGAME`: `STA CHDT,X` über den ganzen Charakterblock - und danach
   * `LDA #50 / JSR EINLEIT`.
   *
   * Die Einleitung gehört zum **neuen** Spiel, nicht zum Programmstart.
   * Wer ein altes Spiel lädt, steht sofort dort, wo er aufgehört hat;
   * das Original ruft `EINLEIT` nur in diesem einen Zweig:
   *
   * ```asm
   * NEWGAME    LDA #0
   *            TAX
   * NEWGAMEA   STA CHDT,X
   *            INX
   *            BNE NEWGAMEA
   *            LDA #50
   *            JSR EINLEIT
   * ```
   */
  async function neuAnfangen(): Promise<void> {
    uebertragen(held, neuerHeld(weltdaten.start));
    held.halbSpalte = weltdaten.start.spalte;
    held.halbZeile = weltdaten.start.zeile;
    ort = { art: "welt" };
    weltplatz = { spalte: held.halbSpalte, zeile: held.halbZeile };
    ortsregelnSetzen();
    geschosse = [];
    imKampf = false;
    spiegelbild = null;
    hellsicht = false;
    iconmodus = false;
    gewaehlt = 1;
    klang.setzeGestalt(held.gestalt);
    gestorben = false;
    ladenAusHauptmenue = false;
    // `EINLEIT` loescht das Endflag: `LDA #0 / STA V1 / STA ENDFLG`.
    // Ein neues Spiel macht den Weg nach Mokuteki wieder zu, und die
    // drei Kartenbloecke muessen zurueck in ihren alten Stand.
    held.wegOffen = false;
    weltbytesRoh.set(weltbytesUrzustand);
    hainStand = -1;
    // `LDA #50 / JSR EINLEIT`: der Weg zum Tor zwischen den Statuen.
    await einleitungSpielen();
    karteGeladen = true;
    amSpielen = true;
    // Gleich festhalten: Wer nach der Einleitung neu lädt, soll in
    // Nippon stehen und nicht wieder am Hafen anfangen.
    laufendSichern();
    // Angekommen. Der Satz steht in TEXTE.asm, aus zwei Stücken
    // zusammengesetzt: `NTEXTTXT` hat „IHR BETRETET", `MAINMTXT` die
    // Fortsetzung „DIE WELT VON NIPPON".
    rolle.melde(ANKUNFT);
  }

  function personen(): Person[] {
    return ort.art === "stadt" ? ort.personen : [];
  }

  function betreten(stadt: Stadtdaten): void {
    geschosse = [];
    imKampf = false;
    weltplatz = { spalte: held.halbSpalte, zeile: held.halbZeile };
    ort = {
      art: "stadt", stadt,
      karte: staedte.karteVon(stadt.nr),
      personen: staedte.personenVon(stadt.nr),
    };
    held.halbSpalte = stadt.startSpalte;
    held.halbZeile = stadt.startZeile;
    ortsregelnSetzen();
    wechselzeichenSetzen(stadt);
    rolle.melde(`IHR BETRETET ${stadt.name} — ${stadt.region}`);
  }

  /**
   * Das Wechselzeichen der Stadt — `CLANDCHR`, siehe `ZSDATCOPY`.
   *
   * Jede Stadt darf eine Kachel des **Geländezeichensatzes** über die
   * Kachel 61 ihres eigenen Satzes legen; so steht die Landschaft ringsum
   * in der Stadt selbst. Zweiundzwanzig der vierzig tun das, und die Wahl
   * paßt zur Gegend: die Oase bekommt die Palme, das Sumpfland den Sumpf,
   * die Eisbucht das Winterland.
   *
   * Die Sperrbits brauchen keine Behandlung: Sie stehen in der Stadtkarte
   * und stimmen dort schon mit denen der Geländekachel überein.
   */
  function wechselzeichenSetzen(stadt: Stadtdaten): void {
    const nr = staedte.wechselzeichen;
    if (stadt.wechselkachel === null) belebt.stadt.stelleKachelHer(nr);
    else belebt.stadt.ersetzeKachel(nr, kacheln, stadt.wechselkachel);
  }

  function verlassen(): void {
    if (ort.art !== "stadt") return;
    rolle.melde(`IHR VERLASST ${ort.stadt.name}`);
    ort = { art: "welt" };
    held.halbSpalte = weltplatz.spalte;
    held.halbZeile = weltplatz.zeile;
  }

  /**
   * Symbol 3: Sprechen. Nur in Städten und nur neben jemandem.
   *
   * `NEARSPR` sucht von Sprite 7 abwärts bis 1, die **festen Personen
   * haben also Vorrang** vor dem durchziehenden Volk. Was dann folgt,
   * hängt an der Spritenummer:
   *
   * ```asm
   *                 LDA TALKSPR
   *                 CMP #4
   *                 BCC ICON3BA   ; Sprite 1-3: nur ein Satz
   *                 LDY TALKPERS  ; Sprite 4-7: das volle Gespräch
   * ```
   */
  function sprechen(): void {
    if (ort.art !== "stadt") {
      rolle.melde("HIER IST NIEMAND.");
      return;
    }
    const hier: [number, number] = [feld(held.halbSpalte), feld(held.halbZeile)];
    const gegenueber = ort.personen.find((p) => inReichweite(p, ...hier));
    if (gegenueber) {
      void gespraech(gegenueber);
      return;
    }
    // Sprites 1–3: das durchziehende Volk ohne Datensatz. Es hat kein
    // Gespräch, nur einen Satz — einen je Gestaltart, aus `MTEXTLIST`.
    const gestalt = gegnerwelt.gegner.find(
      (g) => Math.abs(g.spalte - hier[0]) <= 1
          && Math.abs(g.zeile - hier[1]) <= 1);
    if (!gestalt) {
      rolle.melde("HIER IST NIEMAND.");
      return;
    }
    // `ICON3AC`: `LDA SMTYP,X / AND #31 / CMP #BUDDHA / BEQ ICON3AA` —
    // zum Buddha wird nicht gesprochen, sondern gebetet (Symbol 6).
    if ((gestalt.art & 31) === BUDDHA) {
      rolle.melde("IHR SPRECHT MIT NIEMANDEM.");
      return;
    }
    const name = kampfdaten.stadtgegner[gestalt.art & 31]?.name.toUpperCase()
      ?? "ES";
    // `ICON3BA`: `LDA CURSES / AND #2 / BNE ICON3AE` — und `ICON3AE` ist
    // bloß ein `JMP ICON3X`. Wer den Fluch der Stummheit trägt, bekommt
    // den Namen zu sehen und sonst nichts: Das Volk schweigt ihm.
    if ((held.fluch & FLUCH_STUMM) !== 0) {
      rolle.melde(name);
      return;
    }
    const satz = kampfdaten.zufallssprueche[gestalt.art & 31] ?? "...";
    rolle.melde([name, ...stadttext(satz)]);
  }

  /** Text auf die Breite der Rolle umbrechen, Absätze erhalten. */
  function rollentext(text: string): string[] {
    return text.split("\n").flatMap((absatz) =>
      absatz.trim() ? umbrechen(absatz, ROLLE_SPALTEN) : [""]);
  }

  /**
   * Texte aus den Stadtdaten sind **schon gesetzt** und dürfen nicht neu
   * umbrochen werden.
   *
   * Die Autoren haben sie in einem Editor zu je 21 Zeichen getippt, so
   * breit wie das Textfenster, und das Original schreibt sie mit `PRSTRING`
   * zeichenweise hinein: Eine volle Zeile bricht von selbst um, ein
   * Trennzeichen braucht es dafür nicht. Darum steht in den Daten überall
   * dort kein Zeilenwechsel, wo die Zeile ohnehin voll war — und die beiden
   * Wörter stoßen aneinander.
   *
   * Der Sensei in Hayagake-do etwa hat „HIER KÖNNT IHR LERNENEURE
   * AUSDAUER ZU" stehen. Mit einem Umbruch an Wortgrenzen läse man
   * „LERNENEURE"; mit dem harten Schnitt nach 21 Zeichen steht „LERNEN"
   * am Zeilenende und „EURE" am Anfang der nächsten, genau wie 1988.
   *
   * Von 111 solchen Stellen in den vierzig Städten lösen sich alle auf
   * diese Weise auf.
   */
  function stadttext(text: string): string[] {
    return text.split("\n").flatMap((absatz) => {
      if (!absatz.trim()) return [""];
      const zeilen: string[] = [];
      for (let i = 0; i < absatz.length; i += ROLLE_SPALTEN) {
        zeilen.push(absatz.slice(i, i + ROLLE_SPALTEN));
      }
      return zeilen;
    });
  }

  /**
   * Ein Gespräch führen — die Kette aus `ICON3`.
   *
   * Gestalt melden, Name nennen, Tonfall wählen, prüfen, Haupttext, dann das
   * Fragenmenü mit der wählbaren Kopfzeile „TEXT NOCHMAL SEHEN". Weil jeder
   * Schritt im Original auf den Knopf wartet, steht hier ein `await`.
   */
  async function gespraech(person: Person): Promise<void> {
    await rolle.text([`IHR SPRECHT MIT`, person.name]);

    const wahl = await rolle.menue({
      kopf: "WIE WIRD GESPROCHEN",
      eintraege: TONFAELLE.map((ton, i) =>
        i === 4 ? `${ton} ${BESTECHUNG}G` : ton),
    });
    if (wahl.art !== "gewaehlt") {
      rolle.melde("SAYONARA.");
      return;
    }

    const ausgang = ansprechen(person, held, wahl.nr);
    if (ausgang.art !== "text") {
      await rolle.text(stadttext(ausgang.text));
      rolle.melde(ausgang.text.slice(0, ROLLE_SPALTEN * 4));
      return;
    }

    await rolle.text(stadttext(person.text));
    await fragenstellen(person, wahl.nr);
    rolle.melde("SAYONARA.");
  }

  /**
   * Das Fragenmenü. Wie viele Fragen zur Verfügung stehen, hängt davon ab,
   * **der wievielte angenommene** Tonfall der gewählte ist (`ICON3EA`) —
   * nicht davon, welcher es ist.
   */
  async function fragenstellen(person: Person, ton: number): Promise<void> {
    const rang = zaehleBits(person.toene & ((2 << ton) - 1));
    const anzahl = person.haendler
      ? person.fragen.length
      : Math.min(person.fragen.length, person.fragenzahl[rang - 1] ?? 0);
    if (anzahl <= 0) return;

    for (;;) {
      const f = await rolle.menue({
        kopf: "TEXT NOCHMAL SEHEN",
        kopfWaehlbar: true,
        eintraege: person.fragen.slice(0, anzahl),
      });
      if (f.art === "abbruch") {
        // Bei Händlern ist der Abschied die zweite Antwort (`ICON3FC`).
        if (person.haendler && person.antworten[1]) {
          await rolle.text(stadttext(person.antworten[1]));
        }
        return;
      }
      if (f.art === "kopf") {
        await rolle.text(stadttext(person.text));
        continue;
      }
      const antwort = person.antworten[f.nr];
      if (antwort) await rolle.text(stadttext(antwort));
      if (person.haendler) {
        await ladenBetreten(person);
        return;
      }
    }
  }

  /**
   * Welcher Laden gerade offensteht. Solange das gesetzt ist, zeigt das
   * Kartenfenster das Ladeninnere statt der Karte (`SHOPPICON`).
   */
  let ladenOffen: number | undefined;

  /**
   * `SHOP14` — die Buddhastatue stellt ihr Rätsel.
   *
   * Die Rätselnummer steht im oberen Nibble von `FIXPSHOP` der Figur.
   * Ein gelöstes Rätsel wird nicht noch einmal gestellt, eine falsche
   * Antwort ist endgültig und verflucht, und nur das Weggehen bleibt
   * folgenlos — außer dem „FEIGLING !".
   *
   * Den Text kann man sich beliebig oft ansehen: `NMENU` kehrt mit
   * gesetztem Vorzeichen zurück, wenn die Kopfzeile gewählt wurde, und
   * `BMI SHOP14C` springt dann an den Anfang.
   */
  async function raetselStellen(person: Person): Promise<void> {
    const r = weltdaten.raetsel[person.raetsel];
    if (!r) { rolle.melde("HIER GIBT ES NICHTS ZU KAUFEN."); return; }
    if (!person.ohneBild) ladenOffen = person.laden;
    try {
      if (geloest(held, r.nr)) {
        await rolle.text(SCHON_GELOEST);
        return;
      }
      for (;;) {
        await rolle.text(zeilenUmbrechen(r.frage));
        const wahl = await rolle.menue({
          kopf: ANTWORTKOPF, kopfWaehlbar: true, eintraege: r.antworten,
        });
        // `BMI SHOP14C`: die Kopfzeile zeigt die Frage noch einmal.
        if (wahl.art === "kopf") continue;
        const schluss = antworten(held, r,
          wahl.art === "gewaehlt" ? wahl.nr : null);
        await rolle.text(schluss.text);
        if (schluss.art === "richtig") {
          klang.melde(KLIMPERN);
          await rolle.text(lohnzeilen(schluss.wert, schluss.neu));
        } else if (schluss.art === "falsch") {
          const nr = verfluchen(held, zufall);
          // Nur der erste Fluch setzt einen Verfolger, und `CURSETYP`
          // nimmt die **Gegnernummer**, nicht die des Fluchs.
          if (nr === 0) held.fluchTyp = fluchgegner(held.stufe);
          klang.melde(EXPLOSION);
        }
        return;
      }
    } finally {
      ladenOffen = undefined;
    }
  }

  /** Was die Statue schenkt, in Worten. */
  function lohnzeilen(wert: number, neu: number): string[] {
    const namen = ["STÄRKE", "GESCHICK", "GESUNDHEIT", "TREFFER", "WEISHEIT"];
    return [`EURE ${namen[wert] ?? ""}`, `STEHT NUN AUF ${neu}.`];
  }

  /** Eine lange Frage auf die Breite der Rolle brechen. */
  function zeilenUmbrechen(text: string): string[] {
    const zeilen: string[] = [];
    let zeile = "";
    for (const wort of text.split(" ")) {
      if (zeile === "") zeile = wort;
      else if (`${zeile} ${wort}`.length <= 21) zeile += ` ${wort}`;
      else { zeilen.push(zeile); zeile = wort; }
    }
    if (zeile) zeilen.push(zeile);
    return zeilen;
  }

  /**
   * Der Laden — `SHOPEXE`. Die Warenliste steht mit ihren Preisen in der
   * Rolle, die Zahl rechtsbündig ab Spalte 16, wie `NMPRNTSTR` sie setzt.
   * Danach die Menge über die Zahleneingabe; bei Waffen und Rüstungen
   * entfällt sie, weil man von jeder nur eine besitzen kann (`SHOP0`).
   */
  async function ladenBetreten(person: Person): Promise<void> {
    if (person.laden === RAETSEL) { await raetselStellen(person); return; }
    const l = laeden.laden(person.laden);
    if (!l) {
      rolle.melde("HIER GIBT ES NICHTS ZU KAUFEN.");
      return;
    }
    // Das Bild kommt auch dann, wenn nichts zu kaufen ist: `SHOPPICON`
    // läuft vor `SHOPDEAL`. Nur Personen ohne Bild (`FIXPAANZ2` mit Bit 7)
    // bleiben auf der Karte.
    if (!person.ohneBild) ladenOffen = person.laden;
    try {
      await ladenHandeln(l, person);
    } finally {
      ladenOffen = undefined;
    }
  }

  async function ladenHandeln(
    l: NonNullable<ReturnType<typeof laeden.laden>>, person: Person,
  ): Promise<void> {
    const ware = laeden.sortiment(person);
    if (!ware.length) {
      await rolle.text(stadttext(l.abschied));
      return;
    }
    const einzeln = EINZELSTUECK.includes(person.laden);
    // `SHOPDEAL` zählt ab `FIXPAANZ3 >> 4`: der Platz im Sortiment des
    // Händlers ist nicht der Platz in der Ladenliste, und `SHOP4DAT` meint
    // den in der Ladenliste.
    const versatz = person.warenversatz ?? 0;

    for (;;) {
      const wahl = await rolle.menue({
        kopf: goldkopf(held.gold),
        eintraege: ware.map((w) => w.name),
        zahlen: ware.map((w) => w.preis),
      });
      if (wahl.art !== "gewaehlt") {
        await rolle.text(stadttext(l.abschied));
        return;
      }
      const w = ware[wahl.nr];
      if (!w) return;
      if (!await kaufvorgang(l.keinGold, w, einzeln, person.laden,
        versatz + wahl.nr, w.nr)) return;
    }
  }

  /**
   * Ein Kauf. Gibt zurück, ob der Laden offen bleibt.
   *
   * Nach der Menge fragen nur `SHOP2` und `SHOP4` (siehe `fragtNachMenge`).
   * Der Nahrungshändler nennt dabei den freien Platz und begrenzt darauf
   * — „PLATZ FÜR 16 RATIONEN / WIEVIEL : 00006" in
   * `Referenzen/Bilder/nipnumbers.PNG`. Im Laden steht statt dessen nur
   * „STÜCK" vor den Ziffern (`ICON12PR` mit Teil 5), und die Grenze ist 99.
   */
  async function kaufvorgang(keinGold: string, w: Ware, einzeln: boolean,
                             typ: number, platz: number,
                             warenplatz: number): Promise<boolean> {
    let menge = 1;
    // Waffen und Rüstungen prüft `SHOP0` vorher auf die **Tragfähigkeit**:
    // Es zählt zusammen, was man von dieser Art schon mit sich führt, und
    // vergleicht die Summe mit der Zahl der Sklaven. Ohne Sklaven trägt man
    // eine Waffe und eine Rüstung, und das Spiel sagt genau das: „SOVIEL
    // KÖNNT IHR ALLEIN NICHT TRAGEN".
    if (typ === WAFFENHAENDLER || typ === RUESTUNGSHAENDLER) {
      const ruestung = typ === RUESTUNGSHAENDLER;
      if ((held.waren[warenplatz] ?? 0) > 0) {
        await rolle.text(TRAEGT_BEREITS);
        return true;
      }
      if (!darfNochTragen(getragen(held, ruestung), held.waren[SKLAVEN] ?? 0)) {
        await rolle.text(ZUVIEL_ZU_TRAGEN);
        return true;
      }
    }
    // Die Waffenschule prüft **vor** dem Kassieren: Wer eine Waffe schon
    // ganz beherrscht, bekommt sie nicht noch einmal beigebracht, und
    // `SHOP3` kehrt zur Liste zurück, ohne Gold zu nehmen.
    const vorab = dienstAblehnung(held, typ, platz, w.name);
    if (vorab) { await rolle.text(vorab); return true; }
    // `einzeln` (Ladentyp 0 und 1) ist etwas anderes als die Mengenfrage:
    // dort darf man von jeder Ware nur **eine** besitzen. Beide Läden
    // fragen ohnehin nicht nach der Menge.
    if (fragtNachMenge(typ, platz)) {
      const nahrung = typ === NAHRUNG;
      const hoechst = nahrung
        ? nahrungsplatz(held.waren, (held.waren[SACK] ?? 0) > 0)
        : LADEN_HOECHSTMENGE;
      // Ist kein Platz mehr, sagt das Original **nichts**: `SHOP2` ruft
      // `NINPUT` mit Höchstwert 0, jede Eingabe ist dann 0, und `BEQ SHOP2A`
      // führt zurück zur Liste. Die Kopfzeile „PLATZ FÜR 0 RATIONEN" steht
      // dabei und erklärt es von selbst.
      const n = await rolle.zahl(nahrung ? "WIEVIEL :" : "STÜCK", hoechst,
        nahrung ? `PLATZ FÜR ${hoechst} RATIONEN` : "");
      if (n === null || n === 0) return true;
      menge = n;
    }
    const aus = kaufen(held, w, menge, einzeln);
    switch (aus.art) {
      case "gekauft": {
        await rolle.text(rollentext(
          `IHR HABT GEKAUFT: ${aus.anzahl} ${aus.ware.name}`));
        // Erst jetzt wirkt der Laden. Das Original hält die Reihenfolge
        // genauso: `SHOPDEAL1` kassiert und trägt ein, dann läuft die
        // Routine des Ladentyps.
        const folge = dienstleistung(held, typ, platz, warenplatz, zufall,
          ort.art === "stadt" ? ort.stadt : undefined);
        if (folge.text) {
          const zeilen = folge.zahl === undefined
            ? folge.text
            : [...folge.text.slice(0, -1),
               `${folge.text[folge.text.length - 1] ?? ""} ${folge.zahl}`];
          await rolle.text(zeilen);
        }
        return true;
      }
      case "schon-da":
        await rolle.text(TRAEGT_BEREITS);
        return true;
      case "voll":
        await rolle.text(ZUVIEL_ZU_TRAGEN);
        return true;
      case "kein-gold":
        await rolle.text(rollentext(keinGold));
        return true;
    }
  }

  /**
   * Uhrzeit, Datum und Gold für das Testmenü. Im Original steht das nicht
   * ständig auf der Rolle: die Zeit holt Symbol 15, das Gold Symbol 5.
   */
  function stand(): string {
    const z = (n: number): string => String(n).padStart(2, "0");
    return `${z(held.stunde)}:${z(held.minute)}  ${held.tag}.${held.monat}.`
      + `${held.jahr}  ${held.gold} GOLD`;
  }

  /** Wo wir gerade stehen — für das Menü und zum Merken. */
  function hierJetzt(): Startplatz {
    return {
      spalte: held.halbSpalte, zeile: held.halbZeile,
      stadt: ort.art === "stadt" ? ort.stadt.nr : null,
    };
  }

  /**
   * Was das Standfenster angestoßen hat, ausführen.
   *
   * Geladen wird **in** den vorhandenen Helden hinein, nicht als Ersatz:
   * Überall im Spiel liegen Verweise auf ihn, und ein Austausch ließe sie
   * ins Leere zeigen (siehe `uebertragen`).
   */
  function standWirkung(w: ReturnType<Standmenue["taste"]>): void {
    switch (w.art) {
      case "speichern": {
        const stadtNr = ort.art === "stadt" ? ort.stadt.nr : null;
        const platz = ort.art === "stadt"
          ? weltplatz
          : { spalte: held.halbSpalte, zeile: held.halbZeile };
        letzterName = w.name;
        const geschrieben = standSchreiben(w.platz, {
          name: w.name,
          held, weltplatz: platz, stadt: stadtNr,
          ...kampfJetzt(),
        });
        rolle.melde(geschrieben === null
          ? "SPEICHERN GING NICHT."
          : `IN PLATZ ${w.platz + 1} GESPEICHERT.`);
        break;
      }
      case "ausgeben": {
        // Der Browserspeicher gehört dem Browser: Er geht verloren, wenn
        // jemand seine Daten löscht, und reist nicht auf einen anderen
        // Rechner mit. Darum der Weg nach draußen. Das Original hatte
        // dafür die Diskette.
        const stadtNr = ort.art === "stadt" ? ort.stadt.nr : null;
        const platz = ort.art === "stadt"
          ? weltplatz
          : { spalte: held.halbSpalte, zeile: held.halbZeile };
        const jetzt = new Date();
        const stand = {
          fassung: STANDFASSUNG,
          zeit: jetzt.toISOString(),
          // Der Held hat keinen eigenen Namen — das Spiel nennt ihn
          // überall TOSHIRO. Als Standname steht hier der Ort, denn der
          // sagt beim Wiederfinden mehr als ein Datum allein.
          name: ort.art === "stadt" ? ort.stadt.name : "UNTERWEGS",
          held, weltplatz: platz, stadt: stadtNr,
          ...kampfJetzt(),
        };
        // `inFormat` übersetzt die fünf Zahlenreihen des Charakters in
        // benannte Objekte — eine Datei soll man von Hand ändern
        // können, ohne Plätze abzuzählen (standnamen.ts).
        // `inFormat` übersetzt die fünf Zahlenreihen des Charakters in
        // benannte Objekte — eine Datei soll man von Hand ändern
        // können, ohne Plätze abzuzählen (standnamen.ts).
        alsDatei(dateiname(stand.name, jetzt),
                 JSON.stringify(inFormat(stand), null, 2));
        standmenue.schliessen();
        rolle.melde("ALS DATEI GESICHERT.");
        break;
      }
      case "laden": {
        const geladen = standLesen(w.platz);
        if (!geladen) {
          rolle.melde("DER PLATZ IST LEER.");
          break;
        }
        standUebernehmen(geladen);
        break;
      }
      case "einlesen":
        dateiWaehlen();
        break;
      case "loeschen":
        standLoeschen(w.platz);
        rolle.melde(`PLATZ ${w.platz + 1} IST LEER.`);
        break;
      case "meldung":
        rolle.melde(w.text);
        break;
      case "schliessen":
        // `BCS MAINMENU`: aus `OLDGAME` ohne Spielstand geht es zurück.
        if (ladenAusHauptmenue) {
          ladenAusHauptmenue = false;
          void hauptmenue();
        }
        break;
      case "nichts":
        break;
    }
  }

  /** Was das Testmenü angestoßen hat, ausführen. */
  function adminWirkung(w: ReturnType<Admin["taste"]>): void {
    if (!w) return;
    switch (w.art) {
      case "springen":
        held.halbSpalte = w.spalte;
        held.halbZeile = w.zeile;
        gegnerwelt.leeren();
        geschosse = [];
        imKampf = false;
        rolle.melde(`GESETZT AUF ${w.spalte}/${w.zeile}`);
        break;
      case "startMerken": {
        const hier = hierJetzt();
        rolle.melde(startplatzSchreiben(hier)
          ? `START GEMERKT: ${hier.spalte}/${hier.zeile}`
          : "KONNTE NICHT MERKEN.");
        break;
      }
      case "gold":
        held.gold = w.betrag;
        rolle.melde(`GOLD: ${w.betrag}.`);
        break;
      case "magieGeben": {
        // Zum Ausprobieren: alle zehn Sprüche, alle zehn Artefakte und
        // genug Weisheit, um sie zu wirken.
        held.sprueche = (1 << SPRUCHZAHL) - 1;
        held.artefakte = 0x3FF;
        held.waren[ZAUBERKUNDE] = 1;
        // Der Startcharakter hat `wit: 0` **und** `maxWit: 0`
        // (`chardat.beginner`): Er kann nicht zaubern, ehe er Weisheit
        // erwirbt. `wit = maxWit` allein gibt darum nichts — der
        // Höchstwert muß mit, sonst bleibt die Weisheit null und jeder
        // Spruch meldet „IHR SEID ZU SCHWACH". Mehr als der Balken faßt
        // (48) wäre sinnlos: Er deckelt dort.
        held.maxWit = Math.max(held.maxWit, BALKEN_WEISHEIT);
        held.wit = held.maxWit;
        rolle.melde("MAGIE: ALLES DA.");
        return;
      }
      case "zumEnde": {
        // Alles, was `ICON6C` und `ENDLOAD` verlangen.
        held.artefakte |= 1 << INSCHRIFT;
        held.berge = ALLE_BERGE;
        held.raetsel = ALLE_RAETSEL;
        held.stunde = 23;                      // `LIGHTFLG`: es muß Nacht sein
        held.halbSpalte = ORT_DER_MEDITATION.spalte;
        held.halbZeile = ORT_DER_MEDITATION.zeile;
        rolle.melde(["AM ORT DER MEDITATION", "SYMBOL 6 WÄHLEN"]);
        return;
      }
      case "jinwaffe":
        held.waffe = held.waffe === 13 ? 14 : held.waffe === 14 ? 15 : 13;
        rolle.melde([`WAFFE ${held.waffe}`,
          kampfdaten.waffen[held.waffe]?.name.toUpperCase() ?? ""]);
        return;
      case "erfahrung":
        held.erfahrung = Math.min(65535, held.erfahrung + 1024);
        held.stufe = standAus(held.erfahrung);
        rolle.melde([`${held.erfahrung} PUNKTE`,
          `STAND ${STUFENNAMEN[held.stufe] ?? ""}`]);
        return;
      case "landkarte":
        admin.offen = false;
        void landkarteZeigen();
        return;
      case "kachel": {
        const sp = feld(held.halbSpalte);
        const ze = feld(held.halbZeile);
        const k = karte().kachelAn(sp, ze);
        rolle.melde([
          `${held.halbSpalte}/${held.halbZeile}`
            + (stehtGerade(held.halbSpalte, held.halbZeile) ? "" : " HALB"),
          `FELD ${sp}/${ze}  KACHEL ${k}`,
          karte().kachelname(sp, ze)]);
        return;
      }
      case "vorraete":
        held.waren[RATIONEN_VON] = 20;
        // Weihrauch gehört dazu: Ohne ihn fehlt das Symbol „Meditieren",
        // und ohne das kommt man an keine Buddhastatue heran.
        held.waren[WEIHRAUCH] = 20;
        held.waren[UHR] = 1;
        held.waren[SCHLUESSEL] = 1;
        rolle.melde("VORRÄTE SIND DA.");
        return;
      case "torsymbole":
        held.waren[TORSYMBOL] = 10;
        rolle.melde("ZEHN TORSYMBOLE.");
        return;
      case "sterben":
        admin.offen = false;
        void sterben("kampf");
        return;
      case "schiffHierher": {
        // Ohne diesen Punkt müßte man für jede Probe der Schiffsfahrt
        // erst nach Watashibune reisen und 1.500 Gold ausgeben; das
        // Pferd wiederum grast am anderen Ende der Welt, bei 149/93.
        //
        // Das Schiff gehört aufs Wasser: Stünde es neben der Figur im
        // Binnenland, käme man zwar an Bord, aber keinen Schritt weit —
        // `PLPOSCMPB` läßt nur befahrbare Kacheln durch.
        const k = karte();
        const nass = wasserInDerNaehe(
          (sp, z) => k.kachelAn(sp, z),
          feld(held.halbSpalte), feld(held.halbZeile));
        if (nass === null) {
          rolle.melde("HIER IST KEIN WASSER IN DER NÄHE.");
          break;
        }
        schiffAblegen(held, { ...standort(), ...nass });
        // Das Pferd dagegen grast an Land. Das erste begehbare Nachbarfeld
        // tut es; notfalls steht es unter der Figur selbst.
        const nachbar = [[1, 0], [-1, 0], [0, 1], [0, -1]]
          .map(([ds, dz]) => ({ spalte: feld(held.halbSpalte) + ds!,
                                zeile: feld(held.halbZeile) + dz! }))
          .find((f) => k.begehbar(f.spalte, f.zeile))
          ?? { spalte: feld(held.halbSpalte), zeile: feld(held.halbZeile) };
        held.pferdX = nachbar.spalte;
        held.pferdY = nachbar.zeile;
        held.schaeden[PFERD_ZUSTAND] = 0;
        const weg = Math.max(Math.abs(nass.spalte - feld(held.halbSpalte)),
                             Math.abs(nass.zeile - feld(held.halbZeile)));
        rolle.melde(weg === 0
          ? "SCHIFF HIER, PFERD DANEBEN."
          : `SCHIFF ${weg} FELD${weg === 1 ? "" : "ER"} ENTFERNT, PFERD DANEBEN.`);
        break;
      }
      case "sklaven":
        held.waren[SKLAVEN] = w.anzahl;
        rolle.melde(`SKLAVEN: ${w.anzahl}.`);
        break;
      case "startVergessen":
        startplatzVergessen();
        rolle.melde("START VERGESSEN.");
        break;
      case "zeit":
        // Die Uhr mitstellen, damit Anzeige und Zustand zusammenpassen.
        if (w.lage === "tag") held.stunde = 12;
        else if (w.lage === "nacht") held.stunde = 23;
        break;
      case "meldung":
        rolle.melde(w.text);
        break;
      default:
        break;
    }
  }

  // Eine Spielstandsdatei auf das Fenster ziehen lädt sie. Das Original
  // hatte die Diskette im Laufwerk; dies ist die nächstliegende Geste,
  // die ein Browser dafür kennt.
  //
  // `dragover` muß den Vorgabeweg abbestellen, sonst öffnet der Browser
  // die Datei selbst und das Spiel ist fort.
  addEventListener("dragover", (e) => {
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
  });
  addEventListener("drop", (e) => {
    e.preventDefault();
    const datei = e.dataTransfer?.files?.[0];
    if (!datei) return;
    // Alles andere als eine JSON-Datei gar nicht erst lesen: Wer ein Bild
    // fallen läßt, hat sich vergriffen und soll es erfahren.
    if (!datei.name.toLowerCase().endsWith(".json")) {
      rolle.melde(["DAS IST KEINE", "SPIELSTANDSDATEI."]);
      return;
    }
    void dateiEinlesen(datei);
  });

  addEventListener("keydown", (e) => {
    void klang.starten();
    // Der versteckte Griff zum Testmenue geht allem voran, auch dem
    // Standfenster: Option-# auf dem Mac, Strg-# auf Windows (E-036).
    // Er oeffnet und schliesst es; einen anderen Weg hinein gibt es
    // nicht.
    if (istFreischalter(e)) {
      e.preventDefault();
      gedrueckt.clear();
      admin.umschalten();
      return;
    }
    // Das Standfenster geht allem vor: Solange ein Name getippt wird,
    // darf kein Buchstabe als Bewegung durchschlagen.
    if (standmenue.offen) {
      e.preventDefault();
      gedrueckt.clear();
      standWirkung(standmenue.taste(e.key));
      return;
    }
    // Das Fernsehbild geht als nächstes, also vor allem, was Tasten an
    // sich zieht: Es soll jederzeit zu haben sein (E-039). Nur hinter
    // dem Standfenster, denn dort wird ein Name getippt, und ein F
    // gehört dann in den Namen.
    if (e.key === "f" || e.key === "F") {
      e.preventDefault();
      fernsehbildUmschalten();
      return;
    }
    // Dann das Testmenü: solange es offen ist, zieht es alle Tasten an
    // sich, damit ein getipptes "5" keine Spielfunktion auslöst.
    const w = admin.taste(e.key);
    if (w) {
      e.preventDefault();
      gedrueckt.clear();
      adminWirkung(w);
      return;
    }
    // Danach die Schriftrolle: solange sie bedient wird, gehört ihr jede
    // Taste. W/S blättert, A/D bricht ab, Enter oder Leertaste bestätigt.
    if (rolle.offen) {
      e.preventDefault();
      gedrueckt.clear();
      const rt = ROLLENTASTEN[e.key];
      if (rt) rolle.taste(rt);
      return;
    }
    // Der Iconmodus zieht die Tasten an sich, wie `ICONMAINA` im Original:
    // links und rechts blättern, oben und unten brechen ab, der Feuerknopf
    // führt aus. Bei uns kommt Esc als Abbruch dazu (E-014).
    if (iconmodus) {
      e.preventDefault();
      switch (e.key) {
        case "a": case "ArrowLeft":  blaettern(-1); return;
        case "d": case "ArrowRight": blaettern(1); return;
        case "Enter": case " ":
          // Was noch unterwegs ist, kommt erst an: Ausgelöst wird das
          // Symbol, das dann im mittleren Kasten steht.
          gleitenBeenden();
          iconmodus = false;
          ausloesen();
          return;
        case "Escape": case "w": case "s": case "ArrowUp": case "ArrowDown":
          gleitenBeenden();
          iconmodus = false;
          return;
        default: return;      // sonst nichts; der Modus bleibt an
      }
    }
    const r = TASTEN[e.key];
    if (r) { gedrueckt.add(r); e.preventDefault(); return; }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (e.repeat) return;
      // Im Kampf entscheidet erst das Loslassen, siehe `knopfGehalten`.
      if (imKampf && ort.art === "welt") { knopfSeit = performance.now(); return; }
      knopf();
    }
  });
  addEventListener("keyup", (e) => {
    if ((e.key === "Enter" || e.key === " ") && knopfSeit !== null) {
      const gehalten = performance.now() - knopfSeit;
      knopfSeit = null;
      e.preventDefault();
      if (gehalten < KNOPF_GEHALTEN_MS) schlagen();
      else knopf();
      return;
    }
    const r = TASTEN[e.key];
    if (r) gedrueckt.delete(r);
    // `ICONMAINE`: Loslassen setzt den Zeitgeber auf 35 zurück. Wer neu
    // ansetzt, blättert also wieder gemächlich.
    if (e.key === "a" || e.key === "d"
        || e.key === "ArrowLeft" || e.key === "ArrowRight") {
      iconspd = ICONSPD_LANGSAM;
      letzteRichtung = null;
    }
  });
  // Dieselben drei Möglichkeiten mit der Maus: die äußeren Kästen blättern,
  // der mittlere führt aus.
  leinwand.addEventListener("pointerdown", (e) => {
    if (rolle.offen) {
      const zeile = anzeige.rollenzeileAnPunkt(e.clientX, e.clientY);
      if (zeile === null) return;
      // Auf die hervorgehobene Zeile klicken heisst bestätigen, sonst erst
      // dorthin blättern.
      const hervor = rolle.bild().hervor;
      if (!hervor || hervor.zeile === zeile) rolle.taste("feuer");
      else rolle.taste(zeile < hervor.zeile ? "hoch" : "runter");
      return;
    }
    const was = anzeige.kastenAnPunkt(e.clientX, e.clientY);
    if (!was) return;
    if (was === "aus") {
      iconmodus = false;
      ausloesen();
      return;
    }
    if (!iconmodus) knopf();
    if (iconmodus) blaettern(was === "vor" ? 1 : -1);
  });

  /**
   * Was `ICONCHK` prüft. Was wir noch nicht führen — Weihrauch, Artefakte,
   * Uhr, Schlüssel, Verstecken — bleibt vorerst aus; die zugehörigen
   * Symbole sind dann gesperrt, wie beim neuen Charakter.
   */
  function symbollage(): Symbollage {
    return {
      inStadt: ort.art !== "welt",
      magieGelernt: (held.waren[ZAUBERKUNDE] ?? 0) > 0,
      // `ICONCHK` liest drei Stellen aus `ARTEFAKTS`: das untere Nibble
      // für die vier benutzbaren (Symbol 16), Bit 7 für den Teleport
      // (Symbol 11) und Bit 8 für das Spruchbuch (Symbol 8).
      artefakteBenutzbar: (held.artefakte & 0b1111) !== 0,
      teleportArtefakt: (held.artefakte & (1 << 7)) !== 0,
      spruchArtefakt: (held.artefakte & (1 << 8)) !== 0,
      schwimmfaehig: false,
      imWasser: karte().kachelname(
        feld(held.halbSpalte), feld(held.halbZeile)) === "Wasser",
      // Drei Symbole hängen am gekauften Besitz: `INCENSE`, `UHR` und `KEY`
      // sind Plätze in `WAREN` (45, 46 und 44 — LABEL.asm), keine eigenen
      // Flags. Wer keine Uhr hat, kann die Zeit nicht abfragen.
      weihrauch: (held.waren[WEIHRAUCH] ?? 0) > 0,
      uhr: (held.waren[UHR] ?? 0) > 0,
      schluessel: (held.waren[SCHLUESSEL] ?? 0) > 0,
    };
  }

  /**
   * Ein Symbol weiter, in eine Richtung — `NEXTICON`. Gesperrte werden
   * übersprungen. Der Name erscheint in der Rolle: Ohne ihn müßte man die
   * zwanzig Bildchen auswendig können.
   */
  /**
   * Der laufende Symbolwechsel: Richtung, verbleibende Punkte und wann
   * der nächste fällig ist. `null`, solange nichts gleitet.
   */
  let gleiten: { richtung: 1 | -1; rest: number; faellig: number } | null = null;
  /** `ICONSPD` — der Zeitgeber, der beim Halten schneller wird. */
  let iconspd = ICONSPD_LANGSAM;

  function blaettern(richtung: 1 | -1): void {
    // Wer weiterdrückt, während noch eins unterwegs ist, bekommt den
    // laufenden Wechsel sofort zu Ende geführt und den nächsten dazu —
    // so blättert man durch, ohne auf die Bewegung zu warten.
    if (gleiten) gleitenBeenden();
    // `ICONMAINB`: Dieselbe Richtung beschleunigt, ein Wechsel setzt
    // zurück auf 35.
    iconspd = gleiten === null && letzteRichtung === richtung
      ? schneller(iconspd) : ICONSPD_LANGSAM;
    letzteRichtung = richtung;
    gleiten = {
      richtung, rest: SYMBOL_SCHRITT,
      faellig: performance.now() + punktdauerMs(iconspd),
    };
  }

  let letzteRichtung: 1 | -1 | null = null;

  /** Den Wechsel abschließen: Das Symbol steht jetzt wirklich im Kasten. */
  function gleitenBeenden(): void {
    if (!gleiten) return;
    gewaehlt = naechstes(gewaehlt + 1, gleiten.richtung, symbollage()) - 1;
    rolle.melde(weltdaten.symbole[gewaehlt]?.toUpperCase() ?? "");
    gleiten = null;
  }

  /**
   * Einen Punkt weiterschieben, sooft die Zeit dafür reif ist.
   *
   * `MOVEICON` zählt im Original sechsunddreißigmal mit einer Pause von
   * `ICONSPD` dazwischen und hält dabei alles andere an. Hier läuft es im
   * Bildtakt mit, damit Uhr und Gegner weitergehen.
   */
  function gleitenWeiter(jetzt: number): void {
    while (gleiten && jetzt >= gleiten.faellig) {
      gleiten.rest--;
      if (gleiten.rest <= 0) { gleitenBeenden(); return; }
      gleiten.faellig += punktdauerMs(iconspd);
    }
  }

  /**
   * In den Iconmodus — `ICONIN`. Die Routine beginnt mit
   * `LDA #9 / JSR SETVOICE1`: Klang 9 ist der **Gong**, und er schlägt
   * zweimal — beim Öffnen hier und beim Auslösen in `ICONJMPA`.
   */
  /**
   * Der Feuerknopf — `PLAYERC`.
   *
   * ```
   * PLAYERC   JSR SEARCHEXE
   *           BMI PLAYERCA      ; nichts gefunden → Symbolmenü
   *           BEQ PLAYERCB      ; Stadt → CITYLOAD
   *           CMP #1 ...        ; Tor → TELFIELD, usw.
   * PLAYERCA  JMP ICONMAIN
   * ```
   *
   * **Der Ort geht vor dem Symbol.** Wer auf einer Stadt steht, betritt sie
   * mit einem Druck; das Symbolmenü geht gar nicht erst auf, und der Gong
   * bleibt stumm, weil `ICONIN` nie erreicht wird. Dasselbe gilt für
   * Schiff und Pferd.
   */
  function knopf(): void {
    // Im Schlaf gibt es keine Eingabe: `ASLEEP` ist eine Unterroutine und
    // ruft in seiner Schleife nur `JOYSTICK`, nie `PLAYERC`. Weder das
    // Symbolmenü noch ein Hieb ist von dort aus erreichbar.
    if (schlafbildAn !== null) return;
    const magiefeld = ort.art === "stadt" ? ort.stadt.magischesFeld : null;
    const aufFeld = magiefeld !== null
      && held.halbSpalte === magiefeld[0] && held.halbZeile === magiefeld[1];
    const was = knopfdruck(
      ort.art === "welt",
      ort.art === "welt"
        ? staedte.stadtAn(held.halbSpalte, held.halbZeile) : undefined,
      gewaehlt,
      aufSchiffskachel(),
      aufPferdekachel(),
      ort.art === "welt"
        ? torAn(weltdaten.tore, held.halbSpalte, held.halbZeile) : -1,
      aufFeld && magiefeld ? magiefeld[2] : null,
      // Der Schaedel liegt nur dort, wo das Meditieren ihn hingelegt hat.
      ort.art === "welt" && held.wegOffen === true
        && staedte.aufSchaedel(held.halbSpalte, held.halbZeile),
    );
    if (was.art === "schaedel") {
      void durchDenSchaedel();
      return;
    }
    if (was.art === "stadt") {
      betreten(was.stadt);
      return;
    }
    if (was.art === "schiff") { anBordGehen(); return; }
    if (was.art === "pferd") { aufsPferd(); return; }
    if (was.art === "tor") { void torGehen(was.nr); return; }
    if (was.art === "magfeld") { void feldGehen(was.index); return; }
    iconmodusAn();
  }

  /**
   * `TELFIELD` — durch ein Tor der Weltkarte in eine Stadt.
   *
   * Klang 6 (`GATE`) gehört zum Öffnen, Klang 12 (`VERSETZEN`) zur
   * Ankunft. Dazwischen liegen acht Takte, in denen das Tor aufgeht:
   *
   * ```asm
   *           LDA #6
   *           JSR SETVOICE1      ; der Klang des Tors
   *           LDY #8
   * TELFIELDD LDX #7
   * TELFIELDE ASL ZSRAM1+1944,X
   *           LSR ZSRAM1+1968,X
   *           DEX / BPL TELFIELDE
   *           LDA #1 / JSR LTIMER
   *           DEY / BNE TELFIELDD
   *           ...
   *           LDA #12
   *           JSR SETVOICE1      ; und der der Ankunft
   * ```
   *
   * `LTIMER` mit 1 wartet einen vollen Durchlauf von Timer A, der mit
   * $FFFF geladen ist: 65536 Takte, bei 985248 Hz also 66,5 ms. Die
   * ganze Animation dauert damit rund eine halbe Sekunde.
   */
  async function torGehen(nr: number): Promise<void> {
    const was = durchsTor(held, nr, weltdaten.torziele);
    if (was.art === "nichts") {
      rolle.melde(was.text);
      return;
    }
    if (was.art !== "inStadt") return;
    const stadt = staedte.alle[was.stadt];
    if (!stadt) return;
    klang.melde(GATE);
    // Das Tor steht eine Zeile über dem Feld, auf dem der Knopf fiel,
    // und ist zwei Kacheln breit: links der Flügel 60, rechts die 61.
    await torAufgehenLassen(
      feld(held.halbSpalte), feld(held.halbZeile) - 1);
    betreten(stadt);
    klang.melde(VERSETZEN);
    await alternLassen();
  }

  /** Die acht Takte, in denen die Flügel auseinandergehen. */
  async function torAufgehenLassen(spalte: number, zeile: number):
      Promise<void> {
    for (let takt = 1; takt <= TOR_TAKTE; takt++) {
      toranimation = { spalte, zeile, takt };
      await new Promise((f) => setTimeout(f, TOR_TAKT_MS));
    }
    toranimation = null;
  }

  /** `MAGFIELD` — vom magischen Feld einer Stadt zurück auf die Karte. */
  async function feldGehen(index: number): Promise<void> {
    const was = ausDerStadt(weltdaten.tore, index);
    if (was.art === "nichts") {
      rolle.melde(was.text);
      return;
    }
    if (was.art !== "aufKarte") return;
    klang.melde(VERSETZEN);
    ort = { art: "welt" };
    held.halbSpalte = was.spalte;
    held.halbZeile = was.zeile;
    weltplatz = { spalte: was.spalte, zeile: was.zeile };
    gegnerwelt.leeren();
    geschosse = [];
    await alternLassen();
  }

  /**
   * `TELFAGE` — die Jahre, die jede Versetzung kostet.
   *
   * Sie werden stumm abgebucht: Das Original schreibt dazu keinen Satz,
   * man merkt es erst beim nächsten Blick in den Status. Nur wenn es
   * tödlich endet, steht es da.
   */
  async function alternLassen(): Promise<void> {
    const folge = telfage(held, zufall);
    if (folge.tod) await sterben("alter");
  }

  function iconmodusAn(): void {
    iconmodus = true;
    klang.melde(GONG);
    gedrueckt.clear();
    // Steht das zuletzt Gewählte nicht mehr zur Verfügung, weiterrücken.
    if (!verfuegbar(gewaehlt + 1, symbollage())) blaettern(1);
    else rolle.melde(weltdaten.symbole[gewaehlt]?.toUpperCase() ?? "");
  }

  /**
   * Das gewählte Symbol anwenden — `ICONJMPA`.
   *
   * Den Ort hat `knopf()` längst geprüft; hierher kommt nur, wer wirklich
   * ein Symbol gewählt hat.
   */
  function ausloesen(): void {
    // `ICONJMPA` schlägt den Gong ein zweites Mal, bevor es springt.
    klang.melde(GONG);
    switch (gewaehlt) {
      case 0: angreifen(); return;
      // `ICON2B`: Das Symbol „Gehen“ ist zugleich das Absteigen. Wer auf
      // dem Schiff steht und es wählt, geht von Bord.
      case 1:
        if (held.gestalt === AUF_PFERD) { landenUndAbsteigen(); return; }
        if (held.gestalt !== ZU_FUSS) { vonBordGehen(); return; }
        kampfVerlassen(); return;
      case 2: sprechen(); return;
      case 3: void ausruesten(); return;
      case 4: void statusfrage(); return;
      case 7: void spruchWaehlen(); return;
      case 8: void spruchWirken(); return;
      case 5: meditierenAn(); return;
      case 9: schwimmenAn(); return;
      case 10: void teleportieren(); return;
      case 12: infravision(); return;
      case 13: goldSammeln(); return;
      case 15: void artefaktBenutzen(); return;
      case 18: verstecken(); return;
      case 19: tuerAufmachen(); return;
      case 6: void programm(); return;
      case 11: void mahlzeit(); return;
      case 16: void suche(); return;
      case 17: void schlafengehen(); return;
      case 14: rolle.melde(zeitzeilen(held, weltdaten.monatsnamen)); return;
      default:
        rolle.melde(weltdaten.symbole[gewaehlt]?.toUpperCase() ?? "");
    }
  }

  /**
   * Symbol 5 „Status" — `ICON5`. Der Kopf mit dem Fragezeichen.
   *
   * Vier Fragen (`ICON5TXT`), vier Antworten (`ICON5DAT`). Die ersten drei
   * sind Text, die vierte eine Liste: `ICON5R3` ruft `NLIST` — denselben
   * Einsprung wie `NMENU` — mit den sechs Werkzeugplätzen.
   */
  /**
   * Symbol 8 „Spruch wählen" — `ICON8`.
   *
   * Das Menü zeigt die zehn Namen, aber `NMENUWPTR` blendet aus, was man
   * nicht kann: `SPELLS` ist die Maske. Gewählt wird nur gemerkt, nicht
   * gewirkt — dafür ist das nächste Symbol da.
   */
  async function spruchWaehlen(): Promise<void> {
    const liste = spruchliste(held);
    if (liste.eintraege.length === 0) { rolle.melde(NOCH_KEINE); return; }
    const wahl = await rolle.menue({ eintraege: liste.eintraege });
    if (wahl.art !== "gewaehlt") return;
    const nr = liste.nummern[wahl.nr];
    if (nr === undefined) return;
    held.spruch = nr;
    rolle.melde([SPRUCH_GEWAEHLT, SPRUCHNAMEN[nr] ?? "", SPRUCH_BEREIT]);
  }

  /**
   * Symbol 9 „Zaubern" — `ICON9`.
   *
   * Drei Sprüche fragen vorher noch etwas: *Yukuri* nach Stunden,
   * *Kajiboru* nach dem Artefakt. Das Original holt diese Angaben in der
   * Spruchroutine selbst; bei uns liegt die Rechnung in `zauber.ts` und
   * ohne Bedienung da, also werden die Angaben vorher eingesammelt.
   */
  async function spruchWirken(): Promise<void> {
    const nr = held.spruch;
    if (nr === KEIN_SPRUCH) { rolle.melde(KEIN_GEWAEHLT); return; }

    const lage: Zauberlage = {
      inStadt: ort.art === "stadt",
      stadtNr: ort.art === "stadt" ? ort.stadt.nr : null,
      imKampf,
      kachelVoraus: kachelVorDerNase(),
      durchdringung: weltdaten.durchdringung,
    };

    if (nr === YUKURI) {
      const h = await rolle.zahl(WIEVIELE_STUNDEN, Math.min(held.wit, 99));
      if (h === null) return;
      lage.stunden = h;
    }
    if (nr === KAJIBORU) {
      const wahl = await rolle.menue({
        kopf: WELCHES_ARTEFAKT,
        eintraege: ARTEFAKTNAMEN.slice(0, 4).filter((_, i) =>
          (held.artefakte & (1 << i)) !== 0),
      });
      if (wahl.art !== "gewaehlt") return;
      // Die Auswahl zeigt nur Besessenes; zurück auf die echte Nummer.
      const besessen = [0, 1, 2, 3].filter((i) =>
        (held.artefakte & (1 << i)) !== 0);
      lage.artefakt = besessen[wahl.nr];
    }

    const folge = zaubern(held, lage);
    if (folge.text.length) rolle.melde(folge.text);
    if (!folge.gelungen) return;
    klang.melde(CAST);
    switch (folge.wirkung) {
      case "verlassen":
        if (ort.art === "stadt") verlassen();
        return;
      case "gegnerWenden":
        // `SPELL6 LDA SMTYP,X / EOR #64`: Bit 6 ist der Merker, den
        // `ICON1` beim Angreifen setzt — der Spruch **kippt** ihn, bei
        // jedem der drei Plätze. Aus Freund wird Feind und umgekehrt.
        for (const g of gegnerwelt.gegner) g.feindlich = !g.feindlich;
        return;
      case "spiegel":
        // `SPELL7` setzt ein viertes Sprite an die Stelle, auf der die
        // Figur gerade steht, und `MIRRORFLG` auf dessen Index. Von da an
        // laufen die Gegner dorthin statt zu uns.
        spiegelbild = { spalte: held.halbSpalte, zeile: held.halbZeile };
        return;
      default:
        return;
    }
  }

  /**
   * Symbol 14 „Gold sammeln" — `ICON14`.
   *
   * Es sieht auf das Feld, auf dem die Figur **steht**, nicht auf das
   * davor: `RAMPOS` ohne `PLPOSIT`. Man läuft über den Beutel und hebt
   * ihn dann.
   */
  function goldSammeln(): void {
    const k = karte();
    // `ICON14` beginnt mit `JSR RIGHTPOS / BCS ICON14X`: Wer zwischen
    // zwei Feldern steht, hat keine Kachel unter sich, und die Antwort
    // ist „HIER IST NICHTS".
    if (!stehtGerade(held.halbSpalte, held.halbZeile)) {
      rolle.melde(HIER_IST_NICHTS);
      return;
    }
    const sp = feld(held.halbSpalte);
    const ze = feld(held.halbZeile);
    const fund = goldHeben(held, k.kachelAn(sp, ze), zufall);
    if (!fund.gefunden) { rolle.melde(fund.text); return; }
    klang.melde(KLIMPERN);
    // `LDA #GOLDSWZ / STA (ZPA),Y`: Der Beutel ist fort.
    k.setzeByte(sp, ze, GOLDSWZ);
    rolle.melde(fund.text);
  }

  /**
   * Symbol 20 „Öffnen" — `ICON20`. Kostet einen Schlüssel.
   */
  function tuerAufmachen(): void {
    const k = karte();
    const [erste] = beruehrteFelder(
      held.halbSpalte, held.halbZeile, held.blick);
    const sp = erste.spalte;
    const ze = erste.zeile;
    const folge = tuerOeffnen(k.byteAn(sp, ze), held.gestalt !== ZU_FUSS);
    if (!folge.geoeffnet) { rolle.melde(folge.text); return; }
    klang.melde(KEY);
    held.waren[SCHLUESSEL] = Math.max(0, (held.waren[SCHLUESSEL] ?? 0) - 1);
    k.setzeByte(sp, ze, folge.neueKachel);
  }

  /**
   * Symbol 6 „Meditieren" — `ICON6`. Kostet immer ein Stäbchen.
   *
   * Der Buddha-Zweig in der Stadt fehlt noch: `ICON6A` sucht ein Sprite
   * in der Nähe und springt bei `BUDDHA` nach `ICON3IN`, also mitten ins
   * Gespräch. Das gehört zu den Stadtfiguren.
   */
  function meditierenAn(): void {
    // `DEC INCENSE` steht ganz am Anfang: Das Stäbchen brennt, ob es
    // hilft oder nicht.
    held.waren[WEIHRAUCH] = Math.max(0, (held.waren[WEIHRAUCH] ?? 0) - 1);
    if (ort.art === "stadt") {
      // ```asm
      // ICON6A   STA TALKSPR
      //          LDA SMTYP,X
      //          AND #31
      //          CMP #BUDDHA
      //          BEQ ICON6AA
      // ICON6AA  JMP ICON3IN
      // ```
      //
      // **Hier liegt der Zugang zum Rätselsystem.** Wer vor einem Buddha
      // meditiert, kommt ins Gespräch — und nur so. Das normale Sprechen
      // führt bei ihm nicht weiter, und die Statuen sagen es selbst:
      // „MEDITIERT AUCH VOR DEM BUDDHA UND ZÜNDET EIN WEIHRAUCHSTÄBCHEN
      // AN. DANN WIRD ER ANTWORTEN." Der Spieltext ist eine Anleitung.
      const buddha = ort.personen.find((p) =>
        inReichweite(p, feld(held.halbSpalte), feld(held.halbZeile))
        && (p.art & 31) === BUDDHA);
      if (buddha) { void gespraech(buddha); return; }
      rolle.melde(IHR_BETET);
      return;
    }
    // `ICON6C` steht vor allem anderen: Wer die Inschrift hat, alle
    // sechs Zeitberge geweiht hat und an der richtigen Stelle sitzt,
    // dem öffnet sich hier der Weg zur Schlußkarte.
    if (meditationOeffnet(held, held.halbSpalte, held.halbZeile)) {
      void dieBrueckeSehen();
      return;
    }
    const folge = meditieren(held, weltdaten.zeitberge,
      held.halbSpalte, held.halbZeile);
    rolle.melde(folge.text);
  }

  /**
   * `ICON6CEXE` — die Meditation, die alles öffnet.
   *
   * ```asm
   * ICON6CEXE  LDA #1
   *            LDX ENDTXT
   *            LDY ENDTXT+1
   *            JSR GUPSTRING      ; die Bruecke ins Nichts
   *            JSR WAITSTICK
   *            LDA #1
   *            STA ENDFLG
   *            JSR GETMAP
   *            JMP MAPONSCR       ; und eine neue Karte
   * ```
   */
  async function dieBrueckeSehen(): Promise<void> {
    await rolle.text([...(ENDTEXTE[BRUECKE] ?? [])]);
    // `STA ENDFLG / JSR GETMAP`: dieselbe Karte, aber drei ihrer
    // Bloecke kommen jetzt von anderer Stelle. Wo vorher Wasser und
    // VOID waren, liegt nun der Weg nach Mokuteki.
    wegFreimachen(weltbytesRoh, weltdaten.breite, endbloecke);
    held.wegOffen = true;
    klang.melde(GATE);
    rolle.melde(AM_ANDEREN_UFER);
  }

  /**
   * `ENDLOAD` — was am anderen Ufer geschieht.
   *
   * Die Schlußkarte ist im Original eine Stadt mit einer Nummer ab 40
   * (`CITYLOAD / CPX #40 / BCC CITYLOADF / JMP ENDLOAD`). Betreten wird
   * sie durch den Schädel.
   */
  async function durchDenSchaedel(): Promise<void> {
    const wie = ausgang(held);
    if (wie === "zuFrueh") {
      // `LDA LIGHTFLG / BNE ENDLOADA / JMP ICONMAIN`: bei Tag gar nichts.
      rolle.melde(NUR_BEI_NACHT);
      return;
    }
    if (wie === "nichtGeloest") {
      await rolle.text([...(ENDTEXTE[ZU_FRUEH] ?? [])]);
      return;
    }
    // Erst das Ufer, dann die Heimfahrt, dann der Kreis — in dieser
    // Reihenfolge, nicht in der des Speichers.
    await rolle.text([...(ENDTEXTE[UFER] ?? [])]);
    await einleitungSpielen(true);
    await rolle.text([...(ENDTEXTE[KREIS] ?? [])]);
    // `JMP GAMEENDIN` und von dort `WARMSTART`: Das Spiel fängt von
    // vorn an. Wir lassen die Seite neu laden, das ist dasselbe.
    await rolle.text(["EIN NEUES SPIEL", "BEGINNT"]);
    location.reload();
  }

  /** Symbol 10 „Schwimmen" — `ICON10`. */
  function schwimmenAn(): void {
    schwimmenAnfangen(held);
    rolle.melde(SCHWIMMT);
  }

  /**
   * Symbol 19 „Verstecken" — `ICON19`.
   *
   * Es hält, solange der Knopf nicht gedrückt wird; wir lassen es bis
   * zum nächsten Stundenschlag stehen, wo `SPELLSOFF` ohnehin aufräumt.
   */
  function verstecken(): void {
    held.versteckt = versteckGelingt(zufall);
    rolle.melde(VERSTECKT);
  }

  /**
   * Symbol 13 „Infravision" — `ICON13`. Sie hält, solange man sie hält;
   * ein zweiter Druck nimmt sie wieder zurück.
   */
  function infravision(): void {
    held.infravision = !held.infravision;
    rolle.melde(held.infravision ? INFRA_AN : INFRA_AUS);
  }

  /** Symbol 16 „Benutzen" — `ICON16`, die vier tragbaren Artefakte. */
  async function artefaktBenutzen(): Promise<void> {
    const liste = benutzbareListe(held);
    if (liste.eintraege.length === 0) { rolle.melde(NICHTS_DABEI); return; }
    const wahl = await rolle.menue({
      kopf: WAEHLE_ARTEFAKT, eintraege: liste.eintraege,
    });
    if (wahl.art !== "gewaehlt") return;
    const nr = liste.nummern[wahl.nr];
    if (nr === undefined) return;
    const folge = benutzen(held, nr);
    if (!folge.gelungen) { rolle.melde(folge.text); return; }
    switch (folge.wirkung) {
      case "hellsicht":
        // `ICON16R0 LDA #255 / STA SHADEFL`: bis zum nächsten Druck.
        hellsicht = true;
        rolle.melde(HELLSICHT);
        return;
      case "feindeFort":
        klang.melde(EXPLOSION);
        gegnerwelt.leeren();
        geschosse = [];
        rolle.melde(FEINDE_FORT);
        return;
      case "wegweiser": {
        klang.melde(FLOETE);
        const ziel = staedte.naechsteStadt(held.halbSpalte, held.halbZeile);
        rolle.melde(ziel && ziel.weltSpalte !== undefined
            && ziel.weltZeile !== undefined
          ? [ziel.name, richtungswort(ziel.weltSpalte - held.halbSpalte,
                                      ziel.weltZeile - held.halbZeile)]
          : [HIER_IST_NICHTS]);
        return;
      }
      case "standort":
        rolle.melde(ort.art === "stadt"
          ? [ort.stadt.name]
          : [`${held.halbSpalte}`, `${held.halbZeile}`]);
        return;
      default:
        return;
    }
  }

  /** `ICON16R2` rechnet Richtung und Abstand; wir sagen die Richtung. */
  function richtungswort(ds: number, dz: number): string {
    const senkrecht = dz < 0 ? "NORDEN" : "SÜDEN";
    const waagrecht = ds < 0 ? "WESTEN" : "OSTEN";
    if (Math.abs(ds) * 2 < Math.abs(dz)) return `IM ${senkrecht}`;
    if (Math.abs(dz) * 2 < Math.abs(ds)) return `IM ${waagrecht}`;
    return `${senkrecht.slice(0, 4)}-${waagrecht}`;
  }

  /**
   * Symbol 11 „Teleport" — `ICON11`, die Kristallkugel.
   *
   * Zwei vierstellige Zahlen in **halben** Kacheln, so wie `PLRPOSX`
   * zählt. Das Original läßt die Ziffern zufällig anlaufen; bei uns
   * beginnt die Eingabe am jetzigen Ort, was dasselbe leistet: Man muß
   * nicht von null hochstellen.
   */
  async function teleportieren(): Promise<void> {
    const sp = await rolle.zahl(TELEPORT_SPALTE, FEIN_BREITE - 1);
    if (sp === null) return;
    const ze = await rolle.zahl(TELEPORT_ZEILE, FEIN_HOEHE - 1);
    if (ze === null) return;
    const folge = teleport(held, sp, ze);
    if (!folge.gelungen) { rolle.melde(folge.text); return; }
    klang.melde(VERSETZEN);
    rolle.melde([`${folge.spalte}`, `${folge.zeile}`]);
  }

  /** Das Feld, auf das die Figur blickt — `PLPOSIT` mit `PLRDIR`. */
  function kachelVorDerNase(): number {
    const [erste] = beruehrteFelder(
      held.halbSpalte, held.halbZeile, held.blick);
    return karte().kachelAn(erste.spalte, erste.zeile) & 63;
  }

  async function statusfrage(): Promise<void> {
    const wahl = await rolle.menue({
      kopf: ICON5_KOPF, eintraege: [...ICON5_MENUE],
    });
    if (wahl.art !== "gewaehlt") return;
    switch (wahl.nr) {
      case 0: rolle.melde(goldzeilen(held)); return;
      case 1: rolle.melde(statuszeilen(held)); return;
      case 2: rolle.melde(gesundheitszeilen(held)); return;
      default: await werkzeuge(); return;
    }
  }

  /**
   * `ICON5R3`: die Werkzeugliste. Die Namen stehen in den Ladendaten —
   * Laden 4 führt genau die sechs Plätze, die `TOOLS` bezeichnet.
   *
   * Das Original zeigt eine **leere Liste**, wenn man nichts hat; wir
   * sagen es, sonst stünde die Rolle stumm da. Dieselbe Überlegung wie bei
   * `NICHTS_DABEI` in der Ausrüstung.
   */
  async function werkzeuge(): Promise<void> {
    const l = laeden.laden(LADEN);
    const liste = werkzeugliste(held,
      (platz) => l?.waren.find((w) => w.nr === platz)?.name);
    if (liste.eintraege.length === 0) {
      rolle.melde(KEIN_WERKZEUG);
      return;
    }
    await rolle.menue({
      kopf: ICON5_MENUE[3],
      eintraege: liste.eintraege,
      zahlen: liste.zahlen,
      schluss: KNOPF_ZUM_VERLASSEN,
    });
  }

  /**
   * Symbol 12 „Essen" — `ICON12`. Die Schale mit den Stäbchen.
   *
   * Vorrat zeigen, Menge erfragen, Nährwert verrechnen — und danach
   * **zurück ins Menü**: `ICON12B` endet auf `JMP ICON12E`, man ißt also
   * weiter, bis man abbricht oder satt ist.
   */
  async function mahlzeit(): Promise<void> {
    const l = laeden.laden(NAHRUNG);
    for (;;) {
      const liste = essensliste(held,
        (platz) => l?.waren.find((w) => w.nr === platz)?.name);
      if (liste.eintraege.length === 0) {
        rolle.melde(NICHTS_ZU_ESSEN);
        return;
      }
      const wahl = await rolle.menue({
        kopf: VORRAT, eintraege: liste.eintraege, zahlen: liste.zahlen,
      });
      if (wahl.art !== "gewaehlt") return;
      const art = liste.arten[wahl.nr];
      if (art === undefined) return;
      const menge = await rolle.zahl(WIEVIEL, hoechstmenge(held, art));
      // `TXA / BEQ ICON12E`: Null bedeutet nicht Abbruch, sondern zurück
      // in die Liste. Esc dagegen beendet.
      if (menge === null) return;
      if (menge === 0) continue;
      const aus = essen(held, art, menge);
      await rolle.text([aus.satt ? IST_SATT : MAMPF]);
    }
  }

  /**
   * Symbol 17 „Suchen" — `ICON17`. Die Landschaft unter der Lupe.
   *
   * Was `SEARCHEXE` an Städten, Toren, Schiffen und Pferden findet,
   * interessiert das Suchen nicht — dafür ist der Knopf da. Es sieht nur
   * nach Artefakten, Sprüchen, einer Landkarte und einer Statue.
   */
  async function suche(): Promise<void> {
    const fund = suchen(suchlage(held,
      karte().kachelAn(feld(held.halbSpalte), feld(held.halbZeile)),
      ort.art === "stadt" ? ort.stadt.nr : null,
      fundlisten(weltdaten.artefaktorte, weltdaten.spruchorte)));
    if (fund.art === "statue") {
      await statueAnsprechen();
      return;
    }
    if (fund.art === "landkarte") {
      await landkarteZeigen();
      return;
    }
    const folge = eintragen(held, fund,
      (nr) => ARTEFAKTE[nr] ?? "", (nr) => SPRUCHNAMEN[nr] ?? "");
    if (folge.art !== "nichts") klang.melde(KLIMPERN);
    rolle.melde(folge.text);
    if (folge.art === "zeituhr") await raederStellen();
  }

  /**
   * `ICON17C` — die gefundene Landkarte.
   *
   * Sie nennt zuerst die Stadt, in der man sie fand („EINE LANDKARTE
   * VON …"), wartet auf den Knopf und legt dann die Weltkarte über den
   * Bildschirm: den 64 × 64 großen Block, in dem man steht, mit dem
   * eigenen Standort darin. Der nächste Knopfdruck holt das Spiel
   * zurück (`WAITBUTTN / MAPONSCR`).
   */
  async function landkarteZeigen(): Promise<void> {
    // Es gibt sie nur in der Stadt. Die Kachel `MAP` (25) gehört dem
    // Stadtzeichensatz, und `MAPRAM` hält draußen keine Stadtkarte.
    if (ort.art !== "stadt") {
      rolle.melde("HIER IST KEINE LANDKARTE.");
      return;
    }
    const stadt = ort.stadt;
    const karte = ort.karte;
    await rolle.text(fundzeilen({ art: "landkarte" }, undefined, stadt.name));
    // Sie zeigt die Stadt, in der man sie findet: `ICON17C` nennt
    // `CITYNAME`, `I17CEXLD` liest `MAPRAM` — und dort steht seit
    // `CITYLDIN` die Stadtkarte, 16 Sektoren, 64 × 64 Felder.
    const felder = new Uint8Array(STADT_KANTE * STADT_KANTE);
    for (let z = 0; z < STADT_KANTE; z++) {
      for (let x = 0; x < STADT_KANTE; x++) {
        felder[z * STADT_KANTE + x] = karte.kachelAn(x, z);
      }
    }
    landkarte = {
      kacheln: felder, farben: stadtfarben,
      // Der Standort kommt aus `CSCANPTR`, dem Zeiger in die Stadtkarte.
      helSpalte: feld(held.halbSpalte), helZeile: feld(held.halbZeile),
    };
    // `WAITBUTTN`: Die Karte steht, bis jemand drückt.
    await rolle.text([]);
    landkarte = null;
  }

  /**
   * Einen gelesenen Stand ins laufende Spiel übernehmen.
   *
   * Derselbe Weg für alle drei Quellen: ein Platz im Browserspeicher,
   * eine gewählte Datei, eine auf das Fenster gezogene Datei.
   */
  function standUebernehmen(geladen: Spielstand): void {
    uebertragen(held, geladen.held);
    // Der Weg nach Mokuteki steht nicht im Stand, sondern in der
    // Weltkarte: `dieBrueckeSehen` tauscht drei ihrer Blöcke aus.
    // Ohne das hier hätte ein geladener Held zwar `wegOffen`, liefe
    // aber vor derselben Leere wie vorher — das Spiel wäre an dieser
    // Stelle nicht zu Ende zu bringen.
    if (held.wegOffen === true) {
      wegFreimachen(weltbytesRoh, weltdaten.breite, endbloecke);
    } else {
      weltbytesRoh.set(weltbytesUrzustand);
    }
    weltplatz = { ...geladen.weltplatz };
    gegnerwelt.leeren();
    geschosse = [];
    imKampf = false;
    rolle.abbrechen();
    iconmodus = false;
    const stadt = geladen.stadt === null ? undefined : staedte.alle[geladen.stadt];
    if (stadt) {
      // `betreten` ist für den gewöhnlichen Weg gebaut: Der Held steht
      // auf dem Stadteingang, und die Weltkarte merkt sich genau diesen
      // Platz. Beim Laden stimmt beides nicht — der Held steht schon
      // mitten in der Stadt, und wo die Stadt auf der Welt liegt, weiß
      // nur der Stand. Also beides hinterher zurückholen, sonst käme man
      // beim Verlassen irgendwo heraus.
      const sp = geladen.held.halbSpalte;
      const ze = geladen.held.halbZeile;
      betreten(stadt);
      held.halbSpalte = sp;
      held.halbZeile = ze;
      // Wo die Stadt auf der Welt liegt, steht in ihren eigenen Daten.
      // Das ist verläßlicher als der gespeicherte Rückweg und bringt
      // auch Stände zurecht, die ihn falsch mitbekommen haben.
      weltplatz = stadt.weltSpalte !== undefined && stadt.weltZeile !== undefined
        ? { spalte: stadt.weltSpalte, zeile: stadt.weltZeile }
        : { ...geladen.weltplatz };
    } else {
      ort = { art: "welt" };
      ortsregelnSetzen();
      held.halbSpalte = geladen.held.halbSpalte;
      held.halbZeile = geladen.held.halbZeile;
    }
    // Erst jetzt die Wesen (E-037): `betreten` raeumt die Gegnerwelt
    // selbst ab, also muss das Wiederherstellen dahinter stehen.
    if (geladen.kampf) {
      gegnerwelt.ausStand(geladen.kampf.gegner);
      imKampf = geladen.kampf.imKampf && gegnerwelt.gegner.length > 0;
    }
    klang.setzeGestalt(held.gestalt);
    standmenue.schliessen();
    ladenAusHauptmenue = false;
    gestorben = false;
    standKam = true;
    amSpielen = true;
    letzterName = geladen.name;
    rolle.melde(geladen.name === ""
      ? "GELADEN." : `${geladen.name.toUpperCase()} IST GELADEN.`);
  }

  /**
   * Wird gerade gespielt? Nur dann lohnt das Mitschreiben.
   *
   * Im Hauptmenü, in der Einleitung und nach dem Tod gibt es keinen
   * Augenblick, auf den man zurückkehren möchte.
   */
  let amSpielen = false;

  /**
   * Der Name, unter dem zuletzt gespeichert oder geladen wurde.
   *
   * Der Charakter selbst trägt keinen — im Original steht er auf dem
   * Diskettenetikett, bei uns am Spielstand. Damit er ein Neuladen
   * der Seite übersteht, wird er hier mitgeführt.
   */
  let letzterName = "";

  /**
   * Die Wesen auf dem Schirm, wie sie in den Stand gehören (E-037).
   *
   * Steht niemand da, bleibt das Feld weg: Ein Stand ohne Kampf soll
   * aussehen wie die Stände, die es vor dieser Änderung gab.
   */
  function kampfJetzt(): { kampf?: { imKampf: boolean; gegner: Gegner[] } } {
    if (gegnerwelt.gegner.length === 0) return {};
    return { kampf: { imKampf, gegner: gegnerwelt.alsStand() } };
  }

  /** Den laufenden Augenblick festhalten. */
  function laufendSichern(): void {
    if (!amSpielen || gestorben || einleitungLaeuft) return;
    // Derselbe Griff wie beim Speichern von Hand: In der Stadt ist
    // `weltplatz` der Weg zurück, draußen steht der Held selbst dort.
    const platz = ort.art === "stadt"
      ? weltplatz
      : { spalte: held.halbSpalte, zeile: held.halbZeile };
    laufendSchreiben({
      name: letzterName,
      held,
      weltplatz: { ...platz },
      stadt: standort().stadt,
      ...kampfJetzt(),
    });
  }

  /**
   * Eine Datei einlesen und übernehmen — oder sagen, warum nicht.
   *
   * Was von außen kommt, geht durch dieselbe Prüfung wie der
   * Browserspeicher (`ausText` → `istStand`). Eine Datei, die daran
   * scheitert, wird nicht halb übernommen, sondern gar nicht.
   */
  async function dateiEinlesen(datei: File): Promise<void> {
    const geladen = ausText(await datei.text());
    if (!geladen) {
      rolle.melde(["DIESE DATEI IST", "KEIN SPIELSTAND."]);
      return;
    }
    standUebernehmen(geladen);
  }

  /** Den Dateiwähler des Browsers öffnen. */
  function dateiWaehlen(): void {
    const e = document.createElement("input");
    e.type = "file";
    e.accept = "application/json,.json";
    e.addEventListener("change", () => {
      const datei = e.files?.[0];
      if (datei) void dateiEinlesen(datei);
    });
    e.click();
  }

  /** Der Name einer Ware, über alle Läden hinweg — `EQUIPTEXT`. */
  function warenname(nr: number): string {
    for (const l of haendlerdaten.laeden) {
      const w = l.waren?.find((x) => x.nr === nr);
      if (w) return w.name;
    }
    return `WARE ${nr}`;
  }

  /**
   * `ICON17D` — die Statue, die ein Opfer verlangt.
   *
   * Jede Stadt hat viele Buddhakacheln und höchstens eine Statue, hinter
   * der etwas steckt. Steht man woanders, bleibt es bei „IHR ENTDECKT
   * NICHTS AUSSERGEWÖHNLICHES" — das Original sagt nicht, wo zu suchen
   * wäre.
   */
  async function statueAnsprechen(): Promise<void> {
    await rolle.text([IHR_FINDET, "EINE STATUE"]);
    const statue = ort.art === "stadt" ? ort.stadt.opferstatue : null;
    const was = statueAnreden(statue, held.halbSpalte, held.halbZeile);
    if (was.art !== "verlangt") {
      rolle.melde(NICHTS_BESONDERES);
      return;
    }
    // `WAITSTICK` fragt nicht „ja oder nein", sondern wartet: Der Knopf
    // gibt, jede Richtung geht weiter.
    const wahl = await rolle.menue({
      kopf: [...ERWACHT, warenname(was.ware)].join(" "),
      eintraege: [ZUM_GEBEN],
    });
    if (wahl.art !== "gewaehlt") return;
    const folge = opfern(held, statue!);
    if (folge.art === "fehlt") {
      rolle.melde(BETRUEGEN);
      return;
    }
    // `STATUEEXE` schreibt die Kacheln, `STATUEFLG` merkt es sich für
    // diesen Stadtbesuch. Bei uns bleibt die Karte ohnehin stehen, bis
    // die Stadt verlassen wird — damit deckt es sich.
    for (const f of durchgang(statue!)) {
      karte().setzeByte(f.spalte, f.zeile, statue!.kachel);
    }
    klang.melde(KEY);
    rolle.melde(IN_FRIEDEN);
  }

  /**
   * `TIMESET` — die drei Räder aus Stein.
   *
   * Erst der Name und eine Rückfrage (`WAITSTICK` nach `GUPSTRING`), dann
   * Jahr, Monat und Tag, dann `WOLLEN`. Wer nein sagt, bekommt über
   * `DOORSTAT` das alte Datum zurück — bei uns reicht es, nichts zu tun,
   * weil `zeitSprung` erst am Ende schreibt.
   */
  async function raederStellen(): Promise<void> {
    const weiter = await rolle.menue({
      kopf: DREI_RAEDER_NAME, eintraege: ["JA"], schluss: "    NEIN",
    });
    if (weiter.art !== "gewaehlt") return;

    const jahr = await rolle.zahl(FRAGE_JAHR, HOECHSTES_JAHR);
    if (jahr === null) return;
    const monat = await rolle.menue({
      kopf: FRAGE_MONAT,
      eintraege: weltdaten.monatsnamen.map((m) => m.trim()),
    });
    if (monat.art !== "gewaehlt") return;
    // `TIMESETB TAY / BEQ TIMESETD` — eine Null nimmt das Spiel nicht an,
    // es fragt dieselbe Stelle noch einmal. Abbrechen kann man nur mit
    // Escape, und das gibt `null`.
    let tag: number | null = 0;
    while (tag === 0) {
      tag = await rolle.zahl(FRAGE_TAG, HOECHSTER_TAG);
    }
    if (tag === null) return;

    const sicher = await rolle.menue({
      kopf: WIRKLICH, eintraege: ["JA"], schluss: "    NEIN",
    });
    if (sicher.art !== "gewaehlt") return;

    const folge = zeitSprung(held, jahr, monat.nr + 1, tag);
    if (folge.tod !== null) {
      void sterben(folge.tod);
      return;
    }
    klang.melde(VERSETZEN);
    rolle.melde(folge.text);
  }

  /**
   * Symbol 18 „Schlafen" — `ICON18` und `ASLEEP`.
   *
   * Sechs Stunden vergehen; danach steht `SLEEPCTR` auf 24, mit der
   * Fertigkeit Ausdauer auf 48. Drei Trefferpunkte kommen zurück, sofern
   * man weder hungert noch krank ist.
   */
  /**
   * Welches der vier Sondersprites gerade gilt (animation.ts).
   *
   * Der Schlaf geht vor: Wer im Wasser einschläft — was nur im
   * Zusammenbruch vorkommt —, zeigt das Schlafbild, nicht den Schwimmer.
   */
  function sonderbild(): number | undefined {
    if (schlafbildAn !== null) return schlafbildAn;
    if (karte().kachelname(
      feld(held.halbSpalte), feld(held.halbZeile)) === "Wasser") {
      return SONDER_SCHWIMMT;
    }
    return undefined;
  }

  async function schlafengehen(): Promise<void> {
    if (!darfSchlafen(held)) {
      rolle.melde([NICHT_MUEDE]);
      return;
    }
    await schlafVorfuehren();
  }

  /**
   * Der Schlaf, wie das Original ihn zeigt — `ASLEEP`.
   *
   * Sechs Stunden, je Stunde eine Wartezeit und das Schlafsprite statt
   * des Laufbildes. **Der Wachhund kürzt sie auf ein Zehntel** (`LDA #4`
   * statt `LDA #40` als Wartezähler) und sagt dazu seinen Satz. Das ist
   * seine ganze Wirkung hier, und sie ist mehr als Schmuck: In der
   * Schleife steht `JSR JOYSTICK`, und darin `KOLLISION` — wer neben
   * einem Gegner einschläft, wird im Schlaf getroffen. Je kürzer die
   * Nacht, desto weniger Gelegenheit dazu.
   *
   * Wer auf dem Pferd sitzt, steigt ab (`JSR LSTEEDIN`); an Bord bleibt
   * man und bekommt das zweite Schlafsprite.
   */
  async function schlafVorfuehren(): Promise<void> {
    if (schlafbildAn !== null) return;             // schon am Schlafen
    const mitHund = (held.waren[WACHHUND] ?? 0) > 0;
    const zeilen = [SCHLAEFT_EIN];
    if (mitHund) zeilen.push(HUND_WACHT);
    // `CMP #2 / BNE ASLEEPD / SEC / JSR LSTEEDIN`: vom Pferd herunter —
    // und weil das Carry dabei gesetzt ist, lahmt es hinterher.
    if (held.gestalt === AUF_PFERD) zeilen.push(...pferdAbsetzen(held));
    await rolle.text(zeilen);
    schlafbildAn = schlafbild(held.gestalt);
    try {
      const gang = schlafgang(held, zufall);
      let schritt = gang.next();
      while (!schritt.done) {
        await new Promise((f) => setTimeout(f, schlafstunde(mitHund)));
        // Wer im Schlaf erschlagen wird, schläft nicht zu Ende. Im
        // Original kommt `ASLEEP` gar nicht erst so weit: `GETHIT`
        // führt über `CALCDAM` nach `GAMEEND`, und das kehrt nie
        // zurück. Bei uns läuft die Schleife weiter, also prüfen wir
        // es hier.
        if (gestorben) return;
        schritt = gang.next();
      }
      if (schritt.value.tot) { await sterben("entkraeftung"); return; }
    } finally {
      schlafbildAn = null;
    }
    rolle.melde([WACHT_AUF]);
  }

  /**
   * Symbol 7 „Programm" — `ICON7`. Die Diskette.
   *
   * Im Original stehen hier drei Einträge (`ICON7TXT`): Spiel speichern,
   * Spiel verlassen, Pause — und sechs weitere, sobald `CHEATCTR` auf 3
   * steht. Bei uns kommt **Spiel laden** hinzu, weil es im Browser
   * nichts kostet (E-021).
   *
   * **Spiel verlassen** kann keinen Kaltstart auslösen wie `QGAMEEXE`
   * (`JMP 64738`); es führt ins Hauptmenü zurück. Seit das Spiel ein
   * Neuladen der Seite übersteht, ist das der einzige Weg dorthin
   * (E-029).
   */
  async function programm(): Promise<void> {
    const wahl = await rolle.menue({ eintraege: [...ICON7_MENUE] });
    if (wahl.art !== "gewaehlt") return;
    switch (wahl.nr) {
      case 0: {
        // `SAVEGAME` verweigert den Dienst im Kampf und in Mokuteki.
        const warum = speichersperre(imKampf,
          ort.art === "stadt" ? ort.stadt.nr : null);
        if (warum) { await rolle.text(warum); return; }
        standmenue.oeffnen("speichern");
        return;
      }
      case 1:
        standmenue.oeffnen("laden");
        return;
      case 3: {
        // Wie das Original vor „NEUES SPIEL" fragt, bevor ein
        // Charakter verlorengeht.
        const sicher = await rolle.menue({
          kopf: WIRKLICH_VERLASSEN, eintraege: ["JA"], schluss: "    NEIN",
        });
        if (sicher.art !== "gewaehlt") return;
        amSpielen = false;
        laufendLoeschen();
        karteGeladen = false;
        await hauptmenue();
        return;
      }
      default:
        await pausieren();
        return;
    }
  }

  /**
   * `PAUSEGAME`: Gegner aus, Zeichensatzanimation aus, „PAUSE" in die
   * Rolle, warten auf den Knopf. Das Ruhen besorgt `rolle.offen` von
   * selbst, die Animation hält `pause` an.
   */
  async function pausieren(): Promise<void> {
    pause = true;
    try {
      await rolle.text(["", "        PAUSE"]);
    } finally {
      pause = false;
    }
  }

  /**
   * Steht die Figur auf einem Schiff? `SEARCHEXE` sieht dafür auf die
   * Kachel unter ihr und vergleicht sie mit `MSHIPCHR` beziehungsweise
   * `CSHIPCHR`. Wer schon fährt, steht auf keiner.
   */
  function aufSchiffskachel(): boolean {
    if (held.gestalt !== ZU_FUSS) return false;
    const hier = karte().kachelAn(
      feld(held.halbSpalte), feld(held.halbZeile));
    return hier === (ort.art === "stadt"
      ? SCHIFFSKACHEL_STADT : SCHIFFSKACHEL_WELT);
  }

  /** `SEARCHEXE` liefert 7, wenn ein Pferd unter der Figur steht. */
  function aufPferdekachel(): boolean {
    if (held.gestalt !== ZU_FUSS || ort.art !== "welt") return false;
    return karte().kachelAn(
      feld(held.halbSpalte), feld(held.halbZeile)) === PFERDEKACHEL;
  }

  /** `ENTERSTED`. */
  function aufsPferd(): void {
    const folge = aufsteigen(held, imKampf);
    if (folge.text.length > 0) rolle.melde(folge.text);
  }

  /**
   * `LEAVESTED`. Das Pferd landet nicht auf der Stelle, sondern läuft
   * in Flugrichtung aus — und nur über offenem Land bis zum Ende.
   */
  function landenUndAbsteigen(): void {
    const folge = landen(rohkarte(), held, held.blick);
    rolle.melde(folge.text);
  }

  /** `ENTERSHIP`. */
  function anBordGehen(): void {
    const folge = einsteigen(held, standort());
    if (folge.gelungen) rolle.melde(folge.text);
  }

  /**
   * `LEAVESHIP`. Aussteigen geht nur dort, wo auch ein Mensch stehen
   * könnte — `RIGHTPOS`. Auf offenem Wasser bleibt man an Bord.
   */
  /**
   * `PLPOSCMP`, aus `MAIN` alle zehn Spielminuten gerufen.
   *
   * `PLPOSCMPA LDA PLKOLLFL / BEQ PLPOSCMPZ`: Wer die Kollisionen
   * abschaltet, schaltet auch das Gelände ab — beides hängt im Original an
   * derselben Stelle, und bei uns an derselben.
   */
  function gelaendeTakt(): void {
    if (!admin.kollisionen) return;
    const k = karte();
    // `PLRRAM1`/`PLRRAM2`: die beiden Kacheln unter der Figur. Der fünfte
    // Eintrag von `PLPOSDATS`/`PLPOSDATZ` ist `(0,0)` und `(+1,+1)` — die
    // beiden Ecken der Figur, die zwei mal zwei Halbfelder belegt. Steht
    // sie ausgerichtet, ist es zweimal dieselbe Kachel.
    const [eine, andere] = beruehrteFelder(
      held.halbSpalte, held.halbZeile, "unterMir");
    const links = k.byteAn(eine.spalte, eine.zeile);
    const rechts = k.byteAn(andere.spalte, andere.zeile);
    const folge = gelaendewirkung(held, links, rechts,
      () => Math.floor(Math.random() * 256), sog !== null);
    if (folge.sog !== null) {
      sog = { richtung: folge.sog, schritte: SOGSCHRITTE };
    }
    if (folge.tod !== null) {
      sog = null;
      void sterben(folge.tod);
      return;
    }
    if (folge.text.length > 0) rolle.melde(folge.text);
  }

  function vonBordGehen(): void {
    // `RIGHTPOS` prüft die Feinposition, nicht die Kachel — und bei uns
    // steht die Figur immer auf dem Raster. Siehe aussteigen() in schiff.ts.
    const folge = aussteigen(held, standort());
    rolle.melde(folge.text);
  }

  /**
   * Symbol 4: Ausrüsten — `ICON4`.
   *
   * Vier Menüpunkte aus `ICON4TXT`, und `TALKMEN` merkt sich, welcher
   * gewählt wurde. Bei 0 und 1 zeigt das Spiel die Stücke der jeweiligen
   * Ladenliste, aber **nur die, die man besitzt**: `NMENUFLG` bekommt
   * %10000100, und Bit 2 läßt `NMENU` den Warenzeiger `NMENUWPTR` prüfen.
   * Bei 2 und 3 wird abgelegt, und zwar endgültig — `ICON4C` setzt
   * `WAREN,X` auf null, bevor es `MOMWEAPON` auf 19 stellt.
   *
   * Der Kauf legt nichts an. Wer sich beim Waffenhändler eine Klinge holt,
   * muß hierher, sonst kämpft er weiter mit bloßer Hand.
   */
  async function ausruesten(): Promise<void> {
    const wahl = await rolle.menue({ eintraege: [...ICON4_MENUE] });
    if (wahl.art !== "gewaehlt") return;
    switch (wahl.nr) {
      case 0: await wechseln(false); return;
      case 1: await wechseln(true); return;
      default: await ablegen(wahl.nr === 3); return;
    }
  }

  /** Aus dem eigenen Besitz auswählen und anlegen. */
  async function wechseln(ruestung: boolean): Promise<void> {
    const liste = ruestung ? besesseneRuestungen(held) : besesseneWaffen(held);
    const laden = laeden.laden(ruestung ? RUESTUNGSHAENDLER : WAFFENHAENDLER);
    if (!liste.length || !laden) {
      rolle.melde(NICHTS_DABEI);
      return;
    }
    const wahl = await rolle.menue({
      eintraege: liste.map((nr) => laden.waren[nr]?.name ?? "?"),
    });
    if (wahl.art !== "gewaehlt") return;
    const nr = liste[wahl.nr];
    if (nr === undefined) return;
    if (ruestung) ruestungAnlegen(held, nr); else waffeAnlegen(held, nr);
  }

  /** Ablegen heißt wegwerfen, darum die Rückfrage. */
  async function ablegen(ruestung: boolean): Promise<void> {
    const angelegt = ruestung
      ? held.ruestung < RUESTUNG_ZAHL : held.waffe < WAFFEN_ZAHL;
    if (!angelegt) {
      rolle.melde(NICHTS_ANGELEGT);
      return;
    }
    // `ICON4C` fragt mit einem Knopfdruck nach. Den haben wir nicht, also
    // nehmen wir die Frage, die `WOLLEN` im Original für genau solche
    // Rückfragen stellt (`NTEXTTXT` Stück 20).
    const ja = await rolle.menue({
      kopf: WIRKLICH, eintraege: ["JA"], schluss: "    NEIN",
    });
    if (ja.art !== "gewaehlt") return;
    if (ruestung) ruestungAblegen(held); else waffeAblegen(held);
  }

  /**
   * Symbol 1 „Angreifen" — `ICON1`.
   *
   * Der erste Druck eröffnet den Kampf: Er macht **alle** Umstehenden
   * feindselig (`ORA #64`), setzt die beiden Zähler auf null und nennt
   * die Gegner beim Namen. `ATTACKFLG` hält danach ihre Anzahl, nicht
   * bloß ein Ja.
   *
   * Steht keiner da, hängt das Spiel „ NIEMANDEM" an und macht aus
   * seinem eigenen Kopf einen Satz: „IHR KÄMPFT MIT NIEMANDEM."
   *
   * Jeder weitere Druck ist ein Hieb auf das Feld vor der Nase.
   */
  function angreifen(): void {
    if (!KAMPF_AKTIV || ort.art !== "welt") {
      rolle.melde([NICHT_MOEGLICH]);
      return;
    }
    if (!imKampf) {
      const namen = gegnerwelt.gegner.map(
        (g) => kampfwerte().gegner[g.art]?.name.toUpperCase() ?? "");
      if (namen.length === 0) {
        rolle.melde([IHR_KAEMPFT_MIT, NIEMANDEM.trim()]);
        return;
      }
      for (const g of gegnerwelt.gegner) g.feindlich = true;
      imKampf = true;
      held.erfahrungZaehler = 0;
      held.beuteZaehler = 0;
      rolle.melde([IHR_KAEMPFT_MIT, ...namen]);
      return;
    }
    schlagen();
  }

  /**
   * Der Hieb selbst — `PLRHIT`.
   *
   * Er trifft nicht sofort, sondern legt ein Waffen-Sprite an. Ob das
   * stehenbleibt oder fliegt, entscheidet die Waffe; getroffen wird
   * erst, wenn das Sprite einen Gegner berührt (`PLRHITCHK`).
   *
   * ```asm
   *                 LDA SHAPE
   *                 BNE PLRHITB
   *                 LDX MOMWEAPON     ; zu Fuß: die getragene Waffe
   *                 DAT $2C
   * PLRHITB         LDX #17           ; zu Schiff oder zu Pferd: die Kanone
   * ```
   */
  function schlagen(): void {
    // Wer schläft, schlägt nicht zurück — er bekommt es nur ab.
    if (schlafbildAn !== null) return;
    // `LDA PLRHITCTR / BNE` — der zweite Hieb kommt erst, wenn der erste
    // abgelaufen ist.
    if (hiebSperre > 0) return;
    hiebSperre = HIEB_TAKTE;
    const figur = imKampfStehend();
    // `PLRHIT STX MIRRORFLG` mit X=0: der eigene Hieb löst das Trugbild auf.
    spiegelbild = null;
    const nr = held.gestalt === ZU_FUSS ? held.waffe : KANONE;
    const waffe = kampfdaten.waffen[nr];
    if (!waffe) return;
    const richtung = RICHTUNGSNR[figur.blick];
    // `PLRHIT` rechnet `MAPCX128 + ATTACKSPA`: die halbe Stelle. Erst
    // `abfeuern` macht daraus die Kachel für die Trefferprüfung — das
    // Sprite selbst bleibt an der halben Stelle hängen.
    const wo = kampfhalbstelle();
    geschosse.push(abfeuern(waffe, wo.spalte, wo.zeile, richtung));
    klang.melde(waffe.klang);
  }

  /**
   * Ein Takt der fliegenden Waffen — `PLRHITCHK` und `MOVENEMY`.
   *
   * Erst wird geprüft, wen ein Geschoß berührt, dann fliegt es weiter.
   * Diese Reihenfolge hat auch das Original: `PLAYER` ruft `PLRHITCHK`,
   * ehe `MOVENEMY` die Sprites bewegt.
   *
   * ```asm
   * PLRHITCHA       LDX AKTSPRITE
   *                 LDA SMTYP,X
   *                 BMI PLRHITCHB
   *                 LDA #4            ; Sprite 4: die Waffe
   *                 JSR SPRBITPOS
   *                 TXA
   *                 BNE PLRHITCHB     ; nicht dasselbe Feld
   *                 TYA
   *                 BEQ PLRHITCHC     ; Treffer
   * ```
   */
  function geschosstakt(): void {
    if (!KAMPF_AKTIV || geschosse.length === 0) return;
    // In der Stadt gelten die Gegnerwerte der Stadtdiskette (`WSPRLOAD`).
    const werte = kampfwerte();
    for (const g of geschosse) {
      // `BIT SMFIXPERS+4 / BVS PLRHITCHD`: Was einmal berührt hat, wird
      // nicht noch einmal gerechnet. Der stehende Hieb bleibt liegen,
      // aber er richtet nichts mehr aus.
      if (g.hatBeruehrt) continue;
      const [s, z] = geschossfeld(g);
      if (g.schuetze === null) {
        // Eine Waffe des Spielers sucht einen Gegner.
        const ziel = gegnerwelt.an(s, z);
        if (!ziel) continue;
        beruehrt(g, werte.waffen[g.waffe]?.fernwaffe ?? false);
        const hieb = spielerSchlaegt(held, ziel, werte, zufall, g.waffe);
        if (hieb.getroffen) {
          blitze.meldeGegner(gegnerwelt.gegner.indexOf(ziel), performance.now());
        }
        if (hieb.getoetet) gegnerwelt.entfernen(ziel);
        continue;
      }
      // Eine Waffe eines Gegners sucht den Spieler. Wer fliegt, ist
      // außer Reichweite — dieselbe Abweichung wie im Nahkampf (E-025).
      if (held.gestalt === AUF_PFERD) continue;
      const wo = kampfstelle();
      if (s !== wo.spalte || z !== wo.zeile) continue;
      const schuetze = gegnerwelt.gegner[g.schuetze];
      if (!schuetze) { g.lebt = 0; continue; }
      beruehrt(g, werte.waffen[g.waffe]?.fernwaffe ?? false);
      const hieb = gegnerSchlaegt(schuetze, held, werte, zufall,
        (held.spruchWirkt[KAMBAN] ?? 0) > 0);
      if (hieb.getroffen) blitze.meldeSpieler(performance.now());
      // `KOLL1EXE` schaltet die Nahkampfwaffe des Gegners ebenfalls erst
      // am Ende ihrer Zeit ab; verbraucht ist sie aber schon jetzt.
      if (g.job === JOB_STEHT) g.lebt = 0;
      if (hieb.getoetet) { void sterben("kampf"); return; }
    }
    // `SPRITEOFF` nimmt vom Platz, was verbraucht ist — fliegend wie
    // stehend. Was liegenbleibt, lebt seine Takte zu Ende.
    geschosse = geschosse.filter((g) => g.lebt > 0);
    geschosse = geschosseTakten(geschosse, imFenster);
  }

  /**
   * Ob ein Feld noch im Kartenfenster liegt.
   *
   * `MEJOB3` nimmt ein Sprite mit `SPRITEOFF` vom Platz, sobald
   * `SPRMOVE` am Rand das Übertragsbit setzt. Weiter als bis zum Rand
   * fliegt also nichts.
   */
  function imFenster(spalte: number, zeile: number): boolean {
    const figur = kampfstelle();
    const x = spalte - (figur.spalte - FIGUR_SPALTE);
    const y = zeile - (figur.zeile - FIGUR_ZEILE);
    return x >= 0 && y >= 0 && x < FENSTER_SPALTEN && y < FENSTER_ZEILEN;
  }

  /**
   * Symbol 2 „Gehen" beendet den Kampf — `ICON2`.
   *
   * Erst jetzt gibt es Lohn, und das Gold **nur zu Fuß**: `LDA SHAPE /
   * BNE ICON2C` überspringt die Beute, wer reitet oder segelt. Wer vom
   * Pferd aus kämpft, plündert nicht.
   */
  function kampfVerlassen(): void {
    if (!KAMPF_AKTIV || !imKampf) return;
    imKampf = false;
    const zuFuss = held.gestalt === ZU_FUSS;
    const lohn = kampfBeenden(held, zuFuss);
    const zeilen = [IHR_ERHALTET];
    if (zuFuss) zeilen.push(`${lohn.gold}${GOLDSTUECKE}`);
    zeilen.push(`${lohn.erfahrung}${ERFAHRUNGSPUNKTE}`);
    rolle.melde(zeilen);
    void zurueckInDieMitte();
  }

  /**
   * `ATTCKEND` — zurück in die Mitte, aber **die Welt bewegt sich**.
   *
   * Das ist der feine Punkt, den man beim ersten Lesen übersieht. Die
   * Routine setzt ganz am Anfang `ATTACKFLG` auf null:
   *
   * ```asm
   * ATTCKEND   LDA #1
   *            STA CNTRLFLG
   *            ...
   *            STA ATTACKFLG     ; der Kampf ist vorbei
   * ```
   *
   * Damit nimmt `MAPMOVE2` wieder den gewöhnlichen Zweig — es **scrollt**.
   * Und genau das ruft die Rückkehr auf:
   *
   * ```asm
   * ATTENDEXE  JSR PLAYERB       ; ein Schritt, also ein Scrollvorgang
   *            LDA SCROLLFL
   *            BPL ATTENDEXE     ; warten, bis er durch ist
   *            LDA PLRDIR
   *            EOR #1            ; die Richtung umdrehen
   *            STA PLRDIR
   *            JSR SMAPCTRIN     ; und ATTACKSPA/ZEI gegenläufig zählen
   *            JMP ATTCKENDA
   * ```
   *
   * Die Karte wandert in die eine Richtung, der Kampfversatz in die
   * andere — unterm Strich bleibt die Figur auf dem Schirm stehen, und
   * die Welt schiebt sich unter ihr zurecht, bis die Figur rechnerisch
   * wieder in der Mitte steht. Sie läuft also **nicht** zurück.
   *
   * Seit Sitzung 33 zählen beide dasselbe: `held.halbSpalte` und
   * `kampfplatz` laufen in halben Feldern, ein Schritt gilt also eins zu
   * eins. Die vorherige Fassung mußte das noch auseinanderrechnen.
   */
  async function zurueckInDieMitte(): Promise<void> {
    if (inRuhe(kampfplatz)) return;
    kehrtZurueck = true;
    for (let i = 0; i < 80; i++) {
      const wohin = rueckweg(kampfplatz);
      if (!wohin) break;
      const naechster = kampfschritt(kampfplatz, wohin);
      if (!naechster) break;
      // `SMAPCTRIN` zählt gegenläufig: Die Karte wandert um ein halbes
      // Feld, der Kampfversatz um eines zurück. Die Figur bleibt dabei
      // auf ihrem Fleck.
      const [dx, dy] = VERSATZ[wohin];
      held.halbSpalte -= dx;
      held.halbZeile -= dy;
      kampfplatz = naechster;
      await new Promise((f) => setTimeout(f, RUECKWEG_MS));
    }
    kampfplatz = ruhelage();
    kehrtZurueck = false;
  }

  /**
   * Die beweglichen Stadtleute ziehen umher (`FIXPMART` Bit 7).
   *
   * Sie laufen nach **denselben Regeln wie die Gegner** — das Original
   * führt beide über `SMDAT` und `MESETJOB, und `FIXPERS4C` richtet eine
   * Stadtfigur mit `JSR SETENEMYF` ein, also mit `LDA ESPD,Y / STA SMSPD,X`.
   * Der Index ist `FIXPTYP AND 31`, bei uns `person.art`, und die Tabelle
   * ist die der **Stadtdiskette**: `kampfdaten.stadtgegner`. Damit ist
   * Frage A43 beantwortet.
   *
   * Dort steht der Mönch auf Tempo 2 (ein Feld in 0,32 Sekunden), die
   * Geisha auf 5 (0,80 Sekunden) und „Etwas" auf 1 — das sind die
   * schnellsten und langsamsten Gestalten des ganzen Spiels.
   */
  function personenzug(interrupts: number): void {
    if (ort.art !== "stadt") return;
    const karte = ort.karte;
    const leute = ort.personen;
    for (const p of leute) {
      if (!p.beweglich) continue;
      p.wartet = (p.wartet ?? 1) - interrupts;
      if (p.wartet > 0) continue;
      if (p.schritte === undefined) p.schritte = 0;
      if (p.richtung === undefined) p.richtung = 1;
      if (p.bild === undefined) p.bild = 0;
      // `KOLLIS2` läuft über **alle** Sprites, die festen Personen also
      // auch: Wen der Spieler berührt, der bleibt stehen (Bit 5 in
      // `SMTYP`, das `MOVENEMY` abfragt). Gekämpft wird drinnen nicht.
      if (beruehrtFigur(p.spalte, p.zeile, held)) continue;
      const tempo = Math.max(1, kampfdaten.stadtgegner[p.art]?.tempo ?? 4);
      wandern(p as Wandernd, tempo, zufall, null, (x, y) =>
        karte.begehbar(x, y)
        // **Das Revier.** `FIXPMART` Bit 6 bindet eine Person an eine
        // einzige Kachelart, und die unteren sechs Bits sagen, welche.
        // `SECHRCHK` prüft das bei jedem Schritt:
        //
        // ```asm
        // SECHRCHKB  LDA IC
        //            BIT MOMMART
        //            BVS SECHRCHKC   ; Bit 6: an ein Zeichen gebunden
        // ...
        // SECHRCHKC  AND #63   ;AUF ZEICHEN
        //            STA IC
        //            LDA MOMMART
        //            AND #63
        //            CMP IC          ; nur auf diese Kachelart
        // ```
        //
        // Ohne diese Prüfung lief der Wirt aus seiner Schenke und der
        // Gärtner über den Marktplatz: In Akuji kam eine Person nach
        // 2000 Zügen 104 Felder von ihrer Stelle weg.
        && (p.kachel === null || karte.kachelAn(x, y) === p.kachel)
        && !(x === feld(held.halbSpalte) && y === feld(held.halbZeile))
        && !leute.some((a) => a !== p && a.spalte === x && a.zeile === y));
    }
  }

  /**
   * Die Gegnerwerte, die hier gelten — `WSPRLOAD`.
   *
   * Das Original lädt bei jedem Ortswechsel zwei Blöcke nach `EDATRAM`
   * nach, und in der Stadt kommen sie von der Stadtdiskette. Dieselben
   * 32 Plätze, andere Werte: Acht davon sind drinnen genullt, die
   * Gestalten erscheinen also, kämpfen aber nicht.
   */
  function kampfwerte(): Kampfdaten {
    if (ort.art !== "stadt") return kampfdaten;
    return { ...kampfdaten, gegner: kampfdaten.stadtgegner };
  }

  /**
   * Dem Gegnerwesen sagen, wo wir sind — `MAPLOADR1`.
   *
   * Drinnen und draußen gelten verschiedene Regeln dafür, wer erscheint
   * und wie schnell nachgerückt wird; beides steht in den Stadtdaten.
   * `MAPLOADR1` legt `CFIXTYP` nach `FIXENEMY` und `CTYPSPD` nach
   * `SETJOBSPD` und ruft danach `ESTOP` — darum räumt `setzeOrt` gleich
   * mit ab.
   */
  function ortsregelnSetzen(): void {
    gegnerwelt.setzeOrt(ort.art === "stadt" ? {
      stadt: true,
      festerGegner: ort.stadt.festerGegner,
      gegnerwahl: ort.stadt.gegnerwahl,
      nachruecken: ort.stadt.nachruecken,
    } : WELTKARTE);
  }

  /** Ein Zug der Gegner, samt ihrer Angriffe. */
  function gegnerzug(interrupts: number): void {
    if (!KAMPF_AKTIV) return;
    const werte = kampfwerte();
    const zug = gegnerwelt.ziehen(karte(), imKampfStehend(),
      held.versteckt, {
      furcht: (held.spruchWirkt[KYOFU] ?? 0) > 0,
      spiegel: spiegelbild,
    }, interrupts);
    // **Wer fliegt, ist außer Reichweite.** Eine bewußte Abweichung vom
    // Original (E-025): Dort ruft `PLAYER` die Routine `KOLLISION` ohne
    // jede Rücksicht auf `SHAPE`, und `KOLL1EXE` schlägt zu, sobald die
    // Sprites einander berühren. Das paßte dort, weil der Reiter die
    // Gegner gar nicht erst überfliegen konnte — wer über ihnen steht,
    // sollte von ihnen auch nicht getroffen werden.
    const fliegt = held.gestalt === AUF_PFERD;
    // Wer aus der Ferne schießt, legt ein Geschoß an — `SETSHOT` ruft
    // `TURNENEMY` und dann `WEAPONON`, genau wie der Spieler es tut.
    if (!fliegt && admin.angriffe) {
      for (const { gegner, richtung } of zug.fern) {
        const art = werte.gegner[gegner.art];
        const waffe = art && werte.waffen[art.waffe];
        if (!waffe) continue;
        // Gegner stehen im ganzen Kachelraster (`SPRORIGIN AND #254`);
        // `abfeuern` rechnet in halben Feldern.
        geschosse.push(abfeuern(waffe, halbfeld(gegner.spalte),
                                halbfeld(gegner.zeile), richtung,
                                gegnerwelt.gegner.indexOf(gegner)));
        klang.melde(waffe.klang, true);
      }
    }
    // Der Schalter im Testmenue: die Gegner ziehen und leben weiter,
    // nur schlagen sie nicht zu.
    for (const g of fliegt || !admin.angriffe ? [] : zug.nah) {
      const hieb = gegnerSchlaegt(g, held, werte, zufall,
        (held.spruchWirkt[KAMBAN] ?? 0) > 0);
      if (hieb.klang !== null) klang.melde(hieb.klang, true);
      // `CALCABI` mit `CPX #3`: Sinken die Trefferpunkte, blitzt der
      // Spieler — `LDA #1 / ORA HITIRQFLG`, also Bit 0.
      if (hieb.getroffen) blitze.meldeSpieler(performance.now());
      if (hieb.getoetet) {
        // `CALCDAM`: unter null geht es nach `GAMEEND #2`.
        void sterben("kampf");
        return;
      }
    }
    gegnerwelt.aufraeumen(held);
    gegnerwelt.takt(DEKREMENTE_JE_INTERRUPT * interrupts);
    if (!imKampf && gegnerwelt.gegner.length < 3) {
      gegnerwelt.erscheinenLassen(karte(), held);
    }
  }

  function gehen(richtung: Richtung): void {
    const k = karte();
    // **Im Kampf scrollt die Karte nicht.** `MAPMOVE2` verzweigt bei
    // gesetztem `ATTACKFLG` nach `ATTCKMOVE`, und das rührt die Karte
    // nicht an, sondern verschiebt die Sprite-Koordinaten der Figur.
    // Sie läuft also frei über eine Fläche von 37 mal 12 halben Feldern,
    // genau wie es das Handbuch beschreibt.
    if (imKampf) {
      if (kehrtZurueck) return;      // `CNTRLFLG`: der Rechner führt
      held.blick = richtung;
      const naechster = kampfschritt(kampfplatz, richtung);
      if (!naechster) return;        // `PLPOSCDAT`: am Rand ist Schluß
      // **Das Gelände gilt auch im Kampf.** Die Grenzprüfung in
      // `PLPOSCMP` endet nicht mit einem Sprung zurück, sondern **fällt
      // durch** nach `PLPOSCMPA`:
      //
      // ```asm
      //           LDA ATTACKZEI,X
      //           CMP PLPOSCDAT,Y
      //           BEQ PLPOSCMPX    ; am Rand: Schluss
      // ;                          ; sonst faellt es durch zu
      // PLPOSCMPA LDA PLKOLLFL     ; der gewoehnlichen Pruefung
      // ```
      //
      // Wer kämpft, geht also so wenig über Berge und Wasser wie sonst.
      if (admin.kollisionen) {
        const ziel = kampfstelleVon(naechster);
        if (!k.begehbar(ziel.spalte, ziel.zeile)
            && !freigegeben(held, k.kachelAn(ziel.spalte, ziel.zeile))) {
          return;
        }
      }
      kampfplatz = naechster;
      schrittAnimieren(held);
      klang.schritt();
      return;
    }
    if (ort.art === "stadt") {
      const [erste] = beruehrteFelder(
        held.halbSpalte, held.halbZeile, richtung);
      if (rohkarte().draussenAn(erste.spalte, erste.zeile)) {
        verlassen();
        return;
      }
    }
    // **Durch Leute und Wesen geht man hindurch.** `PLPOSCMP`, die
    // Prüfung für jeden Schritt des Spielers, sieht die Sprite-Tabelle
    // überhaupt nicht an: Sie fragt die Kachel (`PLRRAM1`/`PLRRAM2`,
    // Sperrbit), den Spruch *Tsuranuku* (`FREECHK`) und im Kampf die
    // Ränder des Kampfplatzes (`ATTACKZEI`/`PLPOSCDAT`) — mehr nicht.
    //
    // Die einzige Kollisionsprüfung zwischen Sprites, `SEPOSCHK`, ist
    // nicht für den Spieler: Sie läuft `DEY / BNE` von 3 (draußen) oder
    // 7 (in der Stadt) abwärts bis **1** und läßt Sprite 0 — die Figur
    // — immer aus. Sie hält also die Wesen voneinander frei, nicht vom
    // Spieler.
    //
    // Zum Kampf kommt es trotzdem, aber andersherum: Das Wesen läuft
    // auf die Figur zu und greift von sich aus an (`SETATTACK` →
    // `ATTACKCHK`). Der Spieler rennt niemanden um.
    //
    // **Wer fliegt, stößt an nichts.** `PLPOSCMP` hat drei Zweige, und
    // nur zwei davon sehen sich die Kachel überhaupt an:
    //
    // ```asm
    // PLPOSCMPA LDA SHAPE
    //           BNE PLPOSCMPB   ; zu Fuss faellt durch zu PLPCMPIN
    //           ...
    // PLPCMPIN  LDA PLRRAM1     ; <- hier werden die Sprites geprueft
    //           ...
    // PLPCMPBC  DEX             ; das Schiff springt hierher zurueck
    //           BPL PLPCMPBA
    //           BMI PLPCMPIN    ; und damit auch in die Spritepruefung
    //
    // PLPOSCMPC LDA PLRRAM1 ;STUTE
    //           AND #63
    //           CMP #VOID
    //           BNE PLPCMPCB
    // PLPCMPCA  JMP PLKOL6
    // PLPCMPCB  LDA PLRRAM2
    //           AND #63
    //           CMP #VOID
    //           BEQ PLPCMPCA
    //           CLC             ; frei - und zurueck, ohne PLPCMPIN
    //           RTS
    // ```
    //
    // Der Pferdezweig — im Quelltext mit „STUTE" bezeichnet — endet mit
    // `CLC / RTS` und erreicht `PLPCMPIN` nie. Im Flug hält einzig der
    // leere Rand auf; Gegner und Leute fliegt man einfach über.
    const ergebnis = schritt(k, held, richtung, !admin.kollisionen,
                             ort.art === "stadt");
    // `PLAYER` ruft `SHIPCHK` bei jedem Durchlauf; der Zähler ändert sich
    // aber allein beim Stoß, und der kommt nur von hier.
    const schiff = schiffspruefung(held);
    if (schiff.text.length > 0) rolle.melde(schiff.text);
    // Gehen schreibt nichts in die Rolle: Im Original bleibt stehen, was
    // zuletzt dort stand, bis eine Handlung es ersetzt.
    if (ergebnis.gegangen) {
      schrittAnimieren(held);
      // `MAPMOVEC`: jeder wirkliche Schritt gibt einen Laut — zu Fuß
      // Klang 7, zu Pferd Klang 8 (`FLUEGEL`), auf dem Schiff keinen.
      klang.schritt();
    }
    // Der Hinweis auf die Stadt unter den Füßen ist eine Zutat von uns —
    // das Original zeigt hier nichts. Er steht nur, solange man auf der
    // Kachel steht, und räumt sich beim Weitergehen selbst weg.
    if (ort.art === "welt") {
      const hier = staedte.stadtAn(held.halbSpalte, held.halbZeile);
      if (hier) rolle.melde(`${hier.name} — KNOPF ZUM BETRETEN`);
      else if (rolle.meldungstext.endsWith("KNOPF ZUM BETRETEN")) rolle.melde("");
    }
  }

  if (sofort !== null) {
    const nr = Number(sofort);
    const stadt = staedte.alle[nr];
    if (stadt) betreten(stadt);
  }
  // Ein im Testmenü gemerkter Startplatz geht vor: Er überlebt das Neuladen
  // der Seite, damit man dieselbe Stelle wieder und wieder prüfen kann.
  if (gemerkt) {
    if (gemerkt.stadt !== null) {
      const stadt = staedte.alle[gemerkt.stadt];
      if (stadt) betreten(stadt);
    }
    held.halbSpalte = gemerkt.spalte;
    held.halbZeile = gemerkt.zeile;
    weltplatz = { spalte: gemerkt.spalte, zeile: gemerkt.zeile };
    rolle.melde(`TESTSTART ${gemerkt.spalte}/${gemerkt.zeile}`);
  }

  function bild(jetzt: number): void {
    gegnerwelt.nachtErzwungen = admin.nachtErzwungen();
    const nacht = gegnerwelt.istNachtJetzt(held);
    // `STEEDDIR`: Im Flug behält das Pferd seine Richtung bei, auch wenn
    // niemand drückt — losgelassen heißt nicht angehalten. Erst eine
    // andere Taste lenkt es um.
    const gewollt = [...gedrueckt].at(-1);
    const richtung = gewollt
      ?? (held.gestalt === AUF_PFERD ? held.blick : undefined);
    // `amSpielen` ist der Riegel vor dem Hauptmenü und vor der
    // Einleitung: Dort steht `ort` zwar schon auf „welt" und der Held
    // auf seinem Startplatz, gespielt wird aber noch nicht. Ohne den
    // Riegel zögen die Gegner, während man am Hafen entlangläuft — und
    // wer dort angegriffen wird, sieht nicht einmal, von wem.
    const ruht = !amSpielen || rolle.offen || admin.offen
      || standmenue.offen || iconmodus || gestorben;
    // `COMPMOVE`: Solange eine Strömung zieht, bestimmt sie die Richtung.
    // Wer gegensteuert, kommt je Versuch mit halber Wahrscheinlichkeit frei
    // (`LDA RANDOM / BMI COMPMOVEZ`); wer nichts tut, treibt die vollen
    // zwei Schritte.
    // `PLAYER` springt bei laufendem `PLRHITCTR` vor dem Joystick zurück:
    // Nach einem Hieb geht die Figur keinen Schritt, auch nicht mit der
    // Strömung.
    const gelaehmt = hiebSperre > 0;
    // **Wer schläft, geht nicht.** `ASLEEP` ruft in seiner Schleife nur
    // `JSR JOYSTICK` und wertet den Rückgabewert — die Stellung des
    // Knüppels — gar nicht aus:
    //
    // ```asm
    // ASLEEPA         LDA #1
    //                 JSR LTIMER
    //                 JSR JOYSTICK   ; Richtung wird verworfen
    //                 DEC FOUNDVAR
    //                 BNE ASLEEPA
    //                 INC STUNDE
    // ```
    //
    // Der Aufruf steht dort nicht umsonst, nur eben nicht wegen des
    // Joysticks: `JOYSTICK` beginnt mit `JSR KOLLISION / JSR DISPLAY`.
    // Die Wesen ziehen also weiter und berühren den Schlafenden — und
    // **draußen heißt das Schaden**, denn `KOLLISION` verzweigt nur bei
    // `MAPFLG` ≠ 0 in den harmlosen Stadtzweig. Darum bleibt `ruht`
    // hier unberührt und nur der Schritt fällt weg.
    //
    // Auch `COMPMOVE` entfällt: Die Strömung steht in `PLAYER`, und
    // `PLAYER` läuft im Schlaf nicht. Wer im Wasser einschläft, treibt
    // nicht ab.
    const schlaeft = schlafbildAn !== null;
    const getrieben = sog !== null && !ruht && !gelaehmt && !schlaeft
      && jetzt - letzterSchritt >= SCHRITT_MS;
    if (getrieben && sog) {
      letzterSchritt = jetzt;
      if (gewollt !== undefined && Math.random() < 0.5) {
        sog = null;
        gehen(gewollt);
      } else {
        gehen(sog.richtung);
        if (--sog.schritte <= 0) sog = null;
      }
    } else if (richtung && !ruht && !gelaehmt && !schlaeft
               && jetzt - letzterSchritt >= SCHRITT_MS) {
      letzterSchritt = jetzt;
      gehen(richtung);
    }
    // Die Wesen zählen in Rasterdurchläufen, nicht in Rahmen: Wie viele
    // seit dem letzten Mal vergangen sind, rechnen wir aus, statt uns auf
    // die Bildwiederholrate zu verlassen.
    const interrupts = ruht
      ? 0 : Math.floor((jetzt - seitLetztemInterrupt) / INTERRUPT_MS);
    if (interrupts > 0) {
      seitLetztemInterrupt += interrupts * INTERRUPT_MS;
      gegnerzug(interrupts);
      personenzug(interrupts);
    }
    if (!gewollt && held.gestalt !== AUF_PFERD) stehen(held);
    // `SHAPE` wandert zum Klangwerk: Es entscheidet über den Schrittlaut
    // und darüber, ob das Meer zu hören ist.
    klang.setzeGestalt(held.gestalt);
    const szene: Szene = {
      karte: karte(),
      kacheln: (ort.art === "welt" ? belebt.welt : belebt.stadt).flaeche(nacht),
      held, personen: personen(), gegner: gegnerwelt.gegner, gewaehlt,
      geschosse,
      spiegelbild,
      figurfarbe: farbeAus(weltdaten.figurfarben[held.ruestung]),
      // `ENTERSTED` setzt `SHADEFL = 255`: Von oben sieht man alles.
      ohneSchatten: !admin.schattierung || held.gestalt === AUF_PFERD
        || hellsicht || held.infravision,
      magieGelernt: (held.waren[ZAUBERKUNDE] ?? 0) > 0,
      ladenbild: ladenOffen,
      ...(landkarte ? { uebersicht: landkarte } : {}),
      sonderbild: sonderbild(),
      lage: symbollage(),
      iconmodus,
      ...(toranimation ? { toranimation } : {}),
      ...(imKampf || !inRuhe(kampfplatz) ? { kampfplatz } : {}),
      ...(blitze.leer ? {} : { blitze }),
      ...(gleiten ? { gleiten: { richtung: gleiten.richtung,
                                 rest: gleiten.rest } } : {}),
      // `CITYLOAD` wechselt die Diskette: In der Stadt gelten andere
      // Sprites und andere Gegnerwerte (`WSPRLOAD`).
      inStadt: ort.art === "stadt",
    };
    if (standmenue.offen) {
      szene.testfenster = {
        titel: standmenue.titel(),
        zeilen: standmenue.zeilen((nr) => staedte.alle[nr]?.name),
        fuss: standmenue.fuss(),
      };
    } else if (admin.offen) {
      szene.testfenster = {
        titel: admin.eingabe ? "ADMIN" : "ADMIN — ESC SCHLIESST",
        zeilen: admin.zeilen(hierJetzt(), startplatzLesen(),
          held.waren[SKLAVEN] ?? 0),
        fuss: stand(),
      };
    } else if (rolle.beschrieben) {
      // `beschrieben`, nicht `offen`: Eine Meldung hält keine Tasten fest,
      // steht aber sehr wohl in der Rolle.
      szene.rolle = rolle.bild();
    }
    gleitenWeiter(jetzt);
    // Das Original ruft ZSANI aus zwei Rasterinterrupts, also rund zweimal je
    // Rahmen; ein Platz kommt damit etwa alle 160 ms an die Reihe.
    if (seitLetztemTakt === null) {
      seitLetztemTakt = jetzt;
      seitLetzterMinute = jetzt;
    }
    while (jetzt - seitLetztemTakt >= TAKT_MS) {
      seitLetztemTakt += TAKT_MS;
      // `PAUSEGAME` setzt `ZSANIFLG` auf 255 und hält damit die
      // Zeichensatzanimation an: In der Pause steht auch das Wasser.
      if (pause) continue;
      belebt.welt.takt();
      belebt.stadt.takt();
      if (hiebSperre > 0) hiebSperre -= 1;
      geschosstakt();
    }
    // Ein Fenster nach innen, sobald das Testmenue einmal offen war:
    // Damit laesst sich im Browser nachmessen, was der Kampf gerade
    // tut. Ohne den Tastengriff gibt es die Eigenschaft nicht.
    if (admin.benutzt) {
      (globalThis as Record<string, unknown>)["nippon"] = {
        geschosse: () => geschosse.map((g) => ({
          waffe: kampfdaten.waffen[g.waffe]?.name ?? g.waffe,
          feld: geschossfeld(g), job: g.job, lebt: g.lebt,
          vomGegner: g.schuetze !== null,
        })),
        imKampf: () => imKampf,
        symbol: () => ({ nr: gewaehlt, modus: iconmodus }),
        gegner: () => gegnerwelt.gegner.map((g) => ({
          name: kampfwerte().gegner[g.art]?.name, spalte: g.spalte,
          zeile: g.zeile, feindlich: g.feindlich,
        })),
        held: () => ({ spalte: held.halbSpalte, zeile: held.halbZeile,
          blick: held.blick,
          waffe: kampfdaten.waffen[held.waffe]?.name }),
      };
    }
    // `NMIROUT` zählt `MINUTE` hoch und `POSCMPCTR` herunter — beides steht
    // still, solange `ICONFLG` gesetzt ist, also im Symbolmodus.
    while (jetzt - seitLetzterMinute >= SPIELMINUTE_MS) {
      seitLetzterMinute += SPIELMINUTE_MS;
      // Beim Schlafen steht die Uhr der Hauptschleife still: `ASLEEP`
      // ist eine Unterroutine und zählt die sechs Stunden selbst
      // (`INC STUNDE`). Liefe hier weiter mit, verginge die Zeit doppelt.
      if (pause || gestorben || iconmodus || rolle.offen || admin.offen
          || schlafbildAn !== null) {
        continue;
      }
      // Was die Stunde geschlagen hat: Müdigkeit, Hunger, Krankheit und
      // die stille Erholung (`CLOCKE0`, siehe zustaende.ts).
      const folge = zeitSchritt(held);
      if (folge.meldungen.length > 0) rolle.melde(folge.meldungen);
      if (folge.tot) { void sterben("entkraeftung"); break; }
      // `PLRSLEEP` bei −6: `JSR ASLEEP`. Wer nicht von selbst schlafen
      // geht, bricht zusammen — und zwar dort, wo er gerade steht.
      if (folge.einschlafen) void schlafVorfuehren();
      if (--gelaendezaehler > 0) continue;
      gelaendezaehler = GELAENDE_MINUTEN;
      gelaendeTakt();
    }
    // `STONESET`: für jeden gefundenen Zeitberg steht ein Baum im Kreis
    // um die Schule. Das Original schreibt sie beim Laden des Blocks.
    if (held.berge !== hainStand) {
      hainStand = held.berge;
      hainSetzen(weltbytesRoh, weltdaten.breite, held.berge);
    }
    // Waehrend der Heimfahrt zeichnet die Einleitung selbst - die
    // Hauptschleife wuerde ihr sonst ins Bild malen.
    if (!einleitungLaeuft) {
      anzeige.zeichne(karteGeladen ? szene : { ...szene, ohneKarte: true });
    }
    requestAnimationFrame(bild);
  }

  /**
   * Die Einleitung — `EINLEITUNG.asm`, die spielbare Szene vor dem
   * Spiel. Sie läuft in ihrer eigenen kleinen Schleife, denn sie hat
   * eigenen Zeichensatz, eigenes Panorama und eigene Steuerung; das
   * Original lädt sie sogar als eigenes Programm nach.
   *
   * `EMAIN` wartet auf den Joystick und geht sonst nichts an:
   *
   * ```asm
   * EMAIN      JSR WAITSTICK
   *            BEQ EMAIN
   *            STX PLRDIR
   * ```
   */
  /** Haelt die Hauptschleife an, solange eine Szene laeuft. */
  let einleitungLaeuft = false;

  /**
   * Vor der ersten Wahl ist die Karte noch gar nicht da.
   *
   * `MAINMENU` steht im Original gleich hinter dem Kaltstart; geladen
   * wird die Karte erst danach, in `OLDGAMEB`:
   *
   * ```asm
   * OLDGAMEB   JSR MAPLOAD
   *            BCS OLDGAMEB
   * ```
   *
   * Hinter dem Hauptmenue liegt darum kein Gelaende, sondern nichts.
   */
  let karteGeladen = false;

  async function einleitungSpielen(rueckkehr = false): Promise<void> {
    const ctx = leinwand?.getContext("2d");
    if (!ctx) return;
    einleitungLaeuft = true;
    const szenenbild = new Einleitungsbild(
      ctx, einleitungsdaten, statusfelddaten.palette,
      figur, figurEigen, fahrzeuge);
    const stand = beginn(rueckkehr);
    const taste = { links: false, rechts: false };
    const runter = (e: KeyboardEvent): void => {
      if (e.key === "a" || e.key === "ArrowLeft") taste.links = true;
      if (e.key === "d" || e.key === "ArrowRight") taste.rechts = true;
      // Der Knopf am Übergang: zwischen den Statuen geht es hinüber.
      if ((e.key === "Enter" || e.key === " ") && amUebergang(stand)) {
        stand.fertig = true;
      }
      // Wer die Szene kennt, mag sie überspringen.
      if (e.key === "Escape") stand.fertig = true;
    };
    const hoch = (e: KeyboardEvent): void => {
      if (e.key === "a" || e.key === "ArrowLeft") taste.links = false;
      if (e.key === "d" || e.key === "ArrowRight") taste.rechts = false;
    };
    addEventListener("keydown", runter);
    addEventListener("keyup", hoch);
    try {
      while (!stand.fertig) {
        if (taste.rechts || taste.links) {
          const ging = einleitungsschritt(
            einleitungsdaten, stand, taste.rechts);
          if (ging) {
            szenenbild.weiterlaufen();
            klang.schritt();
          }
        }
        szenenbild.zeichne(stand);
        await new Promise((f) => setTimeout(f, SCHRITT_MS));
      }
    } finally {
      einleitungLaeuft = false;
      removeEventListener("keydown", runter);
      removeEventListener("keyup", hoch);
    }
  }

  // **Das Hauptmenü ist das erste, was man sieht.** Im Original steht
  // `MAINMENU` gleich hinter dem Kaltstart, lange vor der Einleitung:
  // die kommt erst, wenn „NEUES SPIEL" gewählt ist (`NEWGAME`), und bei
  // „ALTES SPIEL" gar nicht (`OLDGAME / JSR CHARLOAD`).
  //
  // Die Bildschleife muß dafür schon laufen, sonst wäre die Schriftrolle,
  // in der das Menü steht, gar nicht zu sehen.
  // **Wann mitgeschrieben wird.**
  //
  // `pagehide` ist der verläßliche Griff: Er feuert beim Neuladen,
  // beim Schließen und beim Weggehen, auch dort, wo `beforeunload`
  // übergangen wird. `visibilitychange` fängt den Fall, daß der
  // Besucher die Lasche wechselt und das Mobilgerät die Seite
  // später verwirft, ohne noch einmal zu fragen.
  //
  // Der Takt dazwischen ist der Rückhalt für alles andere: einen
  // Absturz, einen Stromausfall, einen Browser, der das `iframe`
  // ohne Vorwarnung aufgibt. Vier Sekunden kosten nichts — der
  // Stand ist wenige Kilobyte groß — und mehr als vier Sekunden
  // Spiel verliert so niemand.
  // E-039: Der Filter rechnet mit der Vergroesserung, und die aendert
  // sich mit dem Fenster. `Anzeige` passt sich selbst an; wir ziehen
  // das Fernsehbild hinterher.
  addEventListener("resize", () => {
    roehreSetzen(fernsehbild, anzeige.vergroesserung);
  });
  addEventListener("pagehide", laufendSichern);
  addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") laufendSichern();
  });
  setInterval(laufendSichern, 4000);

  requestAnimationFrame(bild);

  // **Den Faden wieder aufnehmen.** Lädt der Besucher die Museumsseite
  // neu, lädt das Spiel im `iframe` mit. Liegt ein Augenblick bereit,
  // geht es dort weiter, statt im Hauptmenü zu landen.
  //
  // **Es sei denn, jemand will das nicht.** Seit der Faden da ist, führt
  // das Neuladen der Seite nicht mehr ins Hauptmenü — gut für den
  // Spieler, hinderlich beim Prüfen. `?neu=1` läßt den Faden fallen
  // und fängt von vorn an; der Spielstand auf seinem Platz bleibt
  // davon unberührt, nur der laufende Augenblick geht verloren.
  const vonVorn = new URLSearchParams(location.search).has("neu");
  if (vonVorn) laufendLoeschen();
  const faden = vonVorn ? null : laufendLesen();
  if (faden) {
    karteGeladen = true;          // wie `OLDGAMEB JSR MAPLOAD`
    standUebernehmen(faden);
    rolle.melde(WEITER);
  } else {
    await hauptmenue();
  }
}

/**
 * Eine Zeichenkette als Datei anbieten.
 *
 * Der Browser kennt dafür keinen geraden Weg: Man baut ein Blob, hängt
 * einen unsichtbaren Verweis in die Seite, klickt ihn an und räumt
 * wieder auf. Umständlich, aber es ist der übliche Griff.
 */
function alsDatei(name: string, inhalt: string): void {
  const url = URL.createObjectURL(
    new Blob([inhalt], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function farbeAus(f: readonly number[] | undefined): string {
  return f ? `rgb(${f[0]},${f[1]},${f[2]})` : "rgb(255,255,255)";
}

start().catch((fehler: unknown) => {
  document.body.textContent = `Fehler beim Start: ${String(fehler)}`;
});

/** Wie viele Bits sind gesetzt? Für den Rang des Tonfalls (`ICON3EA`). */
function zaehleBits(n: number): number {
  let anzahl = 0;
  for (let b = n; b; b >>= 1) anzahl += b & 1;
  return anzahl;
}
