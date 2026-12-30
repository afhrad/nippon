/**
 * Spielstände: als JSON im `localStorage` des Browsers.
 *
 * Das Original speicherte auf Diskette — ein Spielstand je Diskettenseite,
 * mit dem Namen des Charakters darauf. Im Browser tritt der `localStorage`
 * an diese Stelle. Er gehört dem einzelnen Besucher und der einzelnen
 * Herkunft (Protokoll, Rechnername, Port), also hat jeder Spieler auf einer
 * gehosteten Seite von selbst seine eigenen Stände, ohne daß ein Server
 * etwas davon wüßte oder speicherte.
 *
 * Gespeichert wird **nur**, was sich nicht wiederherstellen läßt: der
 * Charakter, wo er steht, in welcher Stadt — und seit E-037 die Wesen,
 * die gerade auf dem Schirm stehen, mitsamt ihren Trefferpunkten, denn
 * ein Kampf soll ein Neuladen überstehen. Stadtkarten und Stadtleute
 * werden beim Laden neu erzeugt; sie stehen in den Spieldaten und tragen
 * keinen Zustand. Das hält den Stand klein und lesbar, und es macht ihn
 * verträglich mit späteren Fassungen der Daten.
 *
 * Alle Zugriffe sind gegen Ausnahmen gesichert. `localStorage` wirft im
 * privaten Modus mancher Browser, bei `file://` und wenn der Platz voll
 * ist. Ein fehlgeschlagenes Speichern ist eine Meldung wert, aber kein
 * Grund, das Spiel anzuhalten.
 */
import type { Charakter } from "./typen";
import type { Gegner } from "./kampf";
import {
  ARTEFAKTSCHLUESSEL, benennen, entnennen, KENNTNISNAMEN,
  SCHADENSNAMEN, SPRUCHSCHLUESSEL, WARENNAMEN,
} from "./standnamen";

/**
 * Die Fassung des Formats. Steigt, wenn sich der Aufbau so ändert, daß
 * alte Stände nicht mehr passen; `lesen` weist dann ab, statt ein halb
 * verstandenes Spiel aufzubauen.
 *
 * **3** seit Sitzung 24: Die fünf Zahlenreihen des Charakters stehen
 * jetzt als benannte Objekte in der Datei (siehe standnamen.ts). Die
 * Fassungen 1 und 2 werden nicht mehr gelesen — die Umrechnung von
 * ganzen auf halbe Felder, die Fassung 1 brauchte, ist damit auch
 * entfallen.
 */
export const FASSUNG = 3;

/** Wie viele Plätze es gibt. Das Original hatte eine Diskettenseite. */
export const PLAETZE = 5;

/**
 * Die Einträge des Menüs hinter Symbol 7 — `ICON7TXT` in TEXTE.asm.
 *
 * Das Original hat drei: speichern, verlassen, Pause. Bei uns kommt
 * **SPIEL LADEN** hinzu, weil das Laden im Browser nichts kostet
 * (E-021).
 *
 * **SPIEL VERLASSEN** stand zwischenzeitlich nicht hier: `QGAMEEXE`
 * endet auf `JMP 64738`, einen Kaltstart, und ein Hauptmenü, in das
 * man hätte zurückkehren können, gab es noch nicht. Seit es eines
 * gibt und das Spiel ein Neuladen der Seite übersteht, ist der
 * Eintrag der einzige Weg zu einem neuen Spiel (E-029).
 *
 * Die sechs Cheat-Einträge, die `ICON7` nach dreimal richtig
 * geratener Symbolfolge zeigt, sind bei uns das Testmenü auf Taste C.
 */
export const ICON7_MENUE = [
  "SPIEL SPEICHERN", "SPIEL LADEN", "PAUSE", "SPIEL VERLASSEN",
] as const;

/** Die Rückfrage vor dem Verlassen — wie `MAINMTXT` bei „NEUES SPIEL". */
export const WIRKLICH_VERLASSEN = "WOLLT IHR WIRKLICH ?";

/**
 * Was auf der Rolle steht, wenn das Spiel von selbst weitermacht.
 *
 * Das Original kennt den Satz nicht — es gab dort nichts, was den
 * laufenden Stand hätte unterbrechen können.
 */
export const WEITER = "WEITER WIE ZUVOR.";

/** `MAINMTXT` — das Hauptmenü nach `WARMSTART`. */
export const WILLKOMMEN = "WILLKOMMEN IN NIPPON";
export const HAUPTMENUE = ["ALTES SPIEL", "NEUES SPIEL"] as const;

/**
 * Mokuteki, die Zielstadt — `CMP #38 ; MOKUTEKI` in `SAVEGAME`. Dort und
 * im Kampf verweigert das Original das Speichern.
 */
export const MOKUTEKI = 38;

const SCHLUESSEL = "nippon.stand";

export interface Spielstand {
  fassung: number;
  /** Wann gespeichert wurde, als ISO-Zeichenkette. */
  zeit: string;
  /** Frei wählbar; leer heißt „ohne Namen". */
  name: string;
  held: Charakter;
  /** Wo der Held auf der Weltkarte steht, während er in einer Stadt ist. */
  weltplatz: { spalte: number; zeile: number };
  /** Stadtnummer, oder `null` für die Weltkarte. */
  stadt: number | null;
  /**
   * Die Wesen auf dem Schirm und ob gerade gekämpft wird (E-037).
   *
   * Das Feld ist **freiwillig**: Fehlt es, stand niemand da — so sehen
   * alle Stände aus, die vor dieser Änderung entstanden sind. Darum
   * bleibt auch die Fassungsnummer, wo sie war.
   */
  kampf?: { imKampf: boolean; gegner: Gegner[] };
}

/** Was ein Platz über sich verrät, ohne ihn zu laden. */
export interface Platzschau {
  nr: number;
  belegt: boolean;
  name: string;
  zeit: string;
  /** Wo der Held steht: Stadtname oder „WELT". */
  ort: string;
  /** Kurzbeschreibung in voller Länge — nicht auf die Fensterbreite gekürzt. */
  zeile: string;
}

function schluessel(platz: number): string {
  return `${SCHLUESSEL}.${platz}`;
}

/**
 * Welche Felder des Charakters benannt in der Datei stehen, und unter
 * welchen Namen. Siehe standnamen.ts.
 */
const BENANNTE: ReadonlyArray<readonly [string, readonly string[]]> = [
  ["waren", WARENNAMEN],
  ["schaeden", SCHADENSNAMEN],
  ["kenntnisse", KENNTNISNAMEN],
  ["spruchWirkt", SPRUCHSCHLUESSEL],
  ["artefaktladung", ARTEFAKTSCHLUESSEL],
];

/**
 * Der Stand, **wie er in der Datei steht**: wie `Spielstand`, nur daß
 * die fünf Zahlenreihen des Charakters benannte Objekte sind.
 *
 * Nach außen hin ist das der einzige Unterschied; das Spiel selbst
 * rechnet weiter mit Reihen, weil es sie über ihren Platz anspricht —
 * `held.waren[held.waffe]` und so fort.
 */
export type Dateistand = Omit<Spielstand, "held"> & {
  held: Omit<Charakter, "waren" | "schaeden" | "kenntnisse"
                      | "spruchWirkt" | "artefaktladung">
      & Record<string, unknown>;
};

/** Einen Stand in das Dateiformat bringen. */
export function inFormat(stand: Spielstand): Dateistand {
  const held: Record<string, unknown> = { ...stand.held };
  for (const [feld, namen] of BENANNTE) {
    held[feld] = benennen(stand.held[feld as "waren"], namen);
  }
  return { ...stand, held } as Dateistand;
}

/**
 * Aus dem Dateiformat zurück — oder `null`, wenn es keines ist.
 *
 * Hier endet jeder Weg, auf dem Fremddaten ins Spiel kommen: der
 * Browserspeicher, der laufende Stand und eine Datei vom Rechner.
 */
export function ausFormat(x: unknown): Spielstand | null {
  if (!istStand(x)) return null;
  const held: Record<string, unknown> = { ...x.held };
  for (const [feld, namen] of BENANNTE) {
    // `istStand` hat jedes dieser Felder schon geprüft.
    held[feld] = entnennen(x.held[feld], namen)!;
  }
  return { ...x, held: held as unknown as Charakter };
}

/**
 * Ein gelesener Stand ist Fremddaten: Er kann aus einer älteren Fassung
 * stammen, von Hand geändert oder halb geschrieben worden sein. Darum
 * wird geprüft, bevor etwas davon ins Spiel gelangt.
 */
function istStand(x: unknown): x is Dateistand {
  if (typeof x !== "object" || x === null) return false;
  const o = x as Record<string, unknown>;
  if (o["fassung"] !== FASSUNG) return false;
  if (typeof o["zeit"] !== "string" || typeof o["name"] !== "string") return false;
  const held = o["held"];
  if (typeof held !== "object" || held === null) return false;
  const h = held as Record<string, unknown>;
  // Stellvertretend für den ganzen Charakter: Was fehlt, fiele hier auf.
  for (const feld of ["halbSpalte", "halbZeile", "str", "tre", "gold",
                      "gestalt", "jahr"]) {
    if (typeof h[feld] !== "number") return false;
  }
  // Die fünf benannten Felder: `entnennen` weist einen unbekannten
  // Namen ab, damit ein Tippfehler auffällt statt stillschweigend
  // verlorenzugehen.
  for (const [feld, namen] of BENANNTE) {
    if (entnennen(h[feld], namen) === null) return false;
  }
  const w = o["weltplatz"];
  if (typeof w !== "object" || w === null) return false;
  const wp = w as Record<string, unknown>;
  if (typeof wp["spalte"] !== "number" || typeof wp["zeile"] !== "number") return false;
  const stadt = o["stadt"];
  if (stadt !== null && typeof stadt !== "number") return false;
  return istKampf(o["kampf"]);
}

/**
 * Der freiwillige Kampfteil eines Standes.
 *
 * Fehlt er, ist alles in Ordnung — dann stand niemand da. Ist er da,
 * muß er vollständig sein: Eine Datei von außen ist nichts, dem man
 * trauen müßte, und ein halb verstandener Gegner wäre schlimmer als
 * gar keiner.
 */
function istKampf(x: unknown): boolean {
  if (x === undefined) return true;
  if (typeof x !== "object" || x === null) return false;
  const k = x as Record<string, unknown>;
  if (typeof k["imKampf"] !== "boolean") return false;
  const gegner = k["gegner"];
  if (!Array.isArray(gegner)) return false;
  return gegner.every((g: unknown) => {
    if (typeof g !== "object" || g === null) return false;
    const e = g as Record<string, unknown>;
    for (const feld of ["art", "spalte", "zeile", "trefferpunkte",
                        "richtung", "bild", "wartet"]) {
      if (typeof e[feld] !== "number") return false;
    }
    return typeof e["feindlich"] === "boolean";
  });
}

/**
 * Einen Spielstand aus Text lesen — für Dateien vom Rechner.
 *
 * Die Prüfung ist dieselbe wie beim Browserspeicher: `istStand` läßt nur
 * durch, was wie ein Stand dieser Fassung aussieht. Alles andere gibt
 * `null`, und der Aufrufer sagt es dem Spieler. Eine Datei von außen ist
 * nichts, dem man trauen müßte.
 */
export function ausText(roh: string): Spielstand | null {
  try {
    return ausFormat(JSON.parse(roh));
  } catch {
    return null;
  }
}

/** Den Stand eines Platzes lesen, oder `null`. */
export function lesen(platz: number): Spielstand | null {
  try {
    const roh = localStorage.getItem(schluessel(platz));
    if (!roh) return null;
    return ausFormat(JSON.parse(roh));
  } catch {
    return null;
  }
}

/**
 * Speichern. Gibt zurück, ob es gelang — der Platz kann voll sein.
 *
 * Der Charakter wird über JSON kopiert, damit der Stand nicht an dem
 * Objekt hängt, mit dem das Spiel weiterläuft.
 */
export function schreiben(platz: number, stand: Omit<Spielstand, "fassung" | "zeit">):
    Spielstand | null {
  const voll: Spielstand = {
    fassung: FASSUNG,
    zeit: new Date().toISOString(),
    ...structuredClone(stand),
  };
  try {
    localStorage.setItem(schluessel(platz),
                         JSON.stringify(inFormat(voll)));
    return voll;
  } catch {
    return null;
  }
}

export function loeschen(platz: number): void {
  try {
    localStorage.removeItem(schluessel(platz));
  } catch {
    // Dann war auch nichts zu löschen.
  }
}

/**
 * Warum gerade nicht gespeichert werden darf, oder `null` — `SAVEGAME` in
 * NIPPON.asm:
 *
 * ```
 * SAVEGAME  LDA ATTACKFLG
 *           BNE SAVEGAMEF      ; im Kampf nicht
 *           LDA MAPFLG
 *           BEQ SAVEGAMEA
 *           LDA CITYNR
 *           CMP #38 ; MOKUTEKI ; und in der Zielstadt nicht
 * ```
 *
 * Das Original meldet beide Fälle gleich, mit `NTEXTTXT` („DAS IST NICHT
 * MÖGLICH"). Wir setzen den Grund in die zweite Zeile: Wer ihn nicht kennt,
 * hält die Verweigerung für einen Fehler des Spiels.
 *
 * Zwei Zeilen, weil die Schriftrolle einundzwanzig Zeichen je Zeile faßt —
 * ein längerer Satz bricht dort nicht um, sondern fällt hinten ab.
 *
 * Das **Laden** ist nicht gesperrt. Es ist der Ausweg, nicht die Falle.
 */
export function speichersperre(imKampf: boolean, stadt: number | null): string[] | null {
  if (imKampf) return ["DAS IST NICHT MÖGLICH", "IM KAMPF."];
  if (stadt === MOKUTEKI) return ["DAS IST NICHT MÖGLICH", "IN MOKUTEKI."];
  return null;
}

/** Datum und Uhrzeit kurz, wie sie in die Liste passen. */
export function zeitkurz(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const zwei = (n: number) => String(n).padStart(2, "0");
  // Elf Zeichen: Mehr gibt die Zeile der Liste nicht her, und die Uhrzeit
  // ist wichtiger als der zweite Punkt — man speichert mehrmals am Tag.
  return `${zwei(d.getDate())}.${zwei(d.getMonth() + 1)} ${zwei(d.getHours())}:${zwei(d.getMinutes())}`;
}

/**
 * Alle Plätze überfliegen, für die Liste im Fenster.
 *
 * `stadtname` übersetzt eine Stadtnummer in ihren Namen; fehlt sie, steht
 * dort die Nummer. So bleibt dieses Modul frei von den Spieldaten.
 */
export function schau(stadtname?: (nr: number) => string | undefined): Platzschau[] {
  const aus: Platzschau[] = [];
  for (let nr = 0; nr < PLAETZE; nr++) {
    const s = lesen(nr);
    if (!s) {
      aus.push({ nr, belegt: false, name: "", zeit: "", ort: "", zeile: "— LEER —" });
      continue;
    }
    const wo = s.stadt === null
      ? "WELT"
      : (stadtname?.(s.stadt) ?? `STADT ${s.stadt}`);
    aus.push({
      nr, belegt: true, name: s.name, zeit: s.zeit, ort: wo,
      zeile: `${s.held.gold} GOLD  ${wo}  ${zeitkurz(s.zeit)}`,
    });
  }
  return aus;
}

/**
 * Den gelesenen Stand in den laufenden Charakter übertragen.
 *
 * Es wird in das **vorhandene** Objekt geschrieben, nicht ersetzt: Überall
 * im Spiel liegen Verweise auf den Helden, und ein Austausch ließe sie ins
 * Leere zeigen. Felder, die der Stand nicht kennt, bleiben stehen — so
 * überlebt ein alter Stand das Hinzukommen neuer Charakterwerte.
 */
export function uebertragen(ziel: Charakter, quelle: Charakter): void {
  for (const [k, v] of Object.entries(quelle)) {
    if (!(k in ziel)) continue;
    const alt = (ziel as unknown as Record<string, unknown>)[k];
    if (Array.isArray(alt) && Array.isArray(v)) {
      alt.length = 0;
      alt.push(...(v as unknown[]));
      continue;
    }
    if (typeof alt === typeof v) {
      (ziel as unknown as Record<string, unknown>)[k] = v;
    }
  }
}

/**
 * Wozu das Fenster offen ist. Im Original sind das zwei verschiedene Orte:
 * `ICON7` speichert, geladen wird im Hauptmenü beim Start (`OLDGAME`). Der
 * Zweck bleibt deshalb getrennt, auch wenn beides dieselbe Liste zeigt —
 * sonst müßte Enter aus der Belegung des Platzes erraten, was gemeint ist,
 * und ein Fehlgriff überschriebe einen Stand.
 */
export type Standzweck = "speichern" | "laden";

/** Was `main.ts` nach einem Tastendruck im Standfenster tun soll. */
export type Standwirkung =
  | { art: "nichts" }
  | { art: "schliessen" }
  | { art: "speichern"; platz: number; name: string }
  | { art: "laden"; platz: number }
  | { art: "loeschen"; platz: number }
  | { art: "meldung"; text: string }
  /** Den Spielstand als JSON-Datei herunterladen. */
  | { art: "ausgeben" }
  /** Eine JSON-Datei vom Rechner einlesen. */
  | { art: "einlesen" };

/**
 * Das Fenster zum Speichern und Laden.
 *
 * Es hält nur, welcher Platz gewählt ist und ob gerade ein Name getippt
 * wird; alles Weitere führt `main.ts` aus. Dieselbe Trennung wie beim
 * Testmenü: Die Spielschleife bleibt frei von Menülogik, und beides ist
 * einzeln prüfbar.
 */
/**
 * Ein Dateiname aus Stand und Zeitpunkt: `nippon-toshiro-20261226-1438.json`.
 *
 * Doppelpunkte und Leerzeichen haben in Dateinamen nichts verloren, und
 * die Umlaute des Spiels auch nicht — darum bleibt nur, was sicher ist.
 */
export function dateiname(name: string, zeit: Date): string {
  const z = (n: number) => String(n).padStart(2, "0");
  const stempel = `${zeit.getFullYear()}${z(zeit.getMonth() + 1)}`
    + `${z(zeit.getDate())}-${z(zeit.getHours())}${z(zeit.getMinutes())}`;
  const rein = name.toLowerCase().replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `nippon-${rein ? `${rein}-` : ""}${stempel}.json`;
}

export class Standmenue {
  offen = false;
  zweck: Standzweck = "speichern";
  gewaehlt = 0;
  /** Während ein Name getippt wird, steht er hier; sonst `null`. */
  name: string | null = null;
  /** Ob das Löschen des gewählten Platzes bestätigt werden will. */
  fragtLoeschen = false;

  /** Höchstens so lang, daß der Name in die Liste paßt. */
  static readonly NAMENSLAENGE = 16;

  /**
   * Unter den fünf Plätzen steht ein sechster Eintrag: die Datei. Beim
   * Speichern führt er hinaus, beim Laden herein. Das Original kannte
   * ihn nicht — es hatte die Diskette. Wer sein Spiel aus dem
   * Browserspeicher herausbekommen oder wieder hineinbringen will,
   * braucht heute einen eigenen Weg.
   */
  private get eintraege(): number { return PLAETZE + 1; }

  /** Steht der Zeiger auf der Dateizeile? */
  get aufDatei(): boolean { return this.gewaehlt === PLAETZE; }

  oeffnen(zweck: Standzweck): void {
    this.offen = true;
    this.zweck = zweck;
    this.name = null;
    this.fragtLoeschen = false;
  }

  schliessen(): void {
    this.offen = false;
    this.name = null;
    this.fragtLoeschen = false;
  }

  taste(key: string): Standwirkung {
    if (!this.offen) return { art: "nichts" };

    if (this.name !== null) return this.namenstaste(key);

    if (this.fragtLoeschen) {
      if (key === "j" || key === "J" || key === "Enter") {
        this.fragtLoeschen = false;
        return { art: "loeschen", platz: this.gewaehlt };
      }
      this.fragtLoeschen = false;
      return { art: "nichts" };
    }

    switch (key) {
      case "w": case "ArrowUp":
        this.gewaehlt = (this.gewaehlt + this.eintraege - 1) % this.eintraege;
        return { art: "nichts" };
      case "s": case "ArrowDown":
        this.gewaehlt = (this.gewaehlt + 1) % this.eintraege;
        return { art: "nichts" };
      case "Enter": case " ":
        if (this.aufDatei) {
          return this.zweck === "speichern"
            ? { art: "ausgeben" } : { art: "einlesen" };
        }
        if (this.zweck === "speichern") return this.nameBeginnen();
        return lesen(this.gewaehlt) === null
          ? { art: "meldung", text: "DER PLATZ IST LEER." }
          : { art: "laden", platz: this.gewaehlt };
      case "Backspace": case "Delete": case "x": case "X":
        if (this.aufDatei || lesen(this.gewaehlt) === null) {
          return { art: "nichts" };
        }
        this.fragtLoeschen = true;
        return { art: "nichts" };
      case "Escape":
        this.schliessen();
        return { art: "schliessen" };
      default:
        return { art: "nichts" };
    }
  }

  /** Den Namen des Platzes übernehmen, wenn er schon einen hat. */
  private nameBeginnen(): Standwirkung {
    this.name = lesen(this.gewaehlt)?.name ?? "";
    return { art: "nichts" };
  }

  private namenstaste(key: string): Standwirkung {
    const n = this.name ?? "";
    if (key === "Escape") {
      this.name = null;
      return { art: "nichts" };
    }
    if (key === "Backspace") {
      this.name = n.slice(0, -1);
      return { art: "nichts" };
    }
    if (key === "Enter") {
      // Der Name reist in der Wirkung mit. Ihn hier zu löschen und den
      // Aufrufer nachlesen zu lassen, ginge schief: Er wäre schon fort.
      const name = n.trim();
      this.name = null;
      return { art: "speichern", platz: this.gewaehlt, name };
    }
    // Nur Zeichen, die der Zeichensatz des Originals kennt.
    if (key.length === 1 && n.length < Standmenue.NAMENSLAENGE) {
      this.name = n + key.toUpperCase();
    }
    return { art: "nichts" };
  }

  /** Die Zeilen des Fensters. */
  zeilen(stadtname?: (nr: number) => string | undefined): string[] {
    // Sechsunddreißig Zeichen sind der ganze Platz (fenster.ts), und die
    // Namen der Städte sind lang — KITA-NO-MACHI allein hat dreizehn.
    // Darum feste Felder: Zeiger, Nummer, Name, Ort, Datum.
    const NAMENSFELD = 10;
    const ORTSFELD = 10;
    const liste = schau(stadtname);
    const aus = liste.map((p) => {
      const zeiger = p.nr === this.gewaehlt ? ">" : " ";
      if (!p.belegt) return `${zeiger}${p.nr + 1} — LEER —`;
      const titel = (p.name || "OHNE NAMEN").padEnd(NAMENSFELD).slice(0, NAMENSFELD);
      const wo = p.ort.padEnd(ORTSFELD).slice(0, ORTSFELD);
      const wann = zeitkurz(p.zeit);
      return `${zeiger}${p.nr + 1} ${titel} ${wo} ${wann}`;
    });
    aus.push(`${this.aufDatei ? ">" : " "}  ${this.zweck === "speichern"
      ? "ALS DATEI SICHERN" : "AUS DATEI LADEN"}`);
    if (this.name !== null) {
      aus.push("");
      aus.push(`NAME: ${this.name}<`);
      aus.push("ENTER SPEICHERT — ESC BRICHT AB");
      return aus;
    }
    if (this.fragtLoeschen) {
      aus.push("");
      aus.push(`PLATZ ${this.gewaehlt + 1} WIRKLICH LÖSCHEN? J/N`);
      return aus;
    }
    return aus;
  }

  /** Die Titelzeile: Sie sagt, wozu das Fenster offen ist. */
  titel(): string {
    return this.zweck === "speichern" ? "SPIEL SPEICHERN" : "SPIEL LADEN";
  }

  /** Die Fußzeile mit der Tastenhilfe. */
  fuss(): string {
    if (this.name !== null) return "";
    if (this.fragtLoeschen) return "";
    if (this.aufDatei) {
      return this.zweck === "speichern"
        ? "W/S WÄHLT  ENTER LÄDT HERUNTER"
        : "W/S WÄHLT  ENTER ÖFFNET EINE DATEI";
    }
    const tat = this.zweck === "speichern" ? "ENTER SPEICHERT" : "ENTER LÄDT";
    return `W/S WÄHLT  ${tat}  X LÖSCHT`;
  }
}

/* ------------------------------------------------- Die Fortsetzung */

/**
 * Wo der laufende Augenblick liegt — ein eigener Eintrag, kein Platz.
 *
 * Das Spiel steckt auf der Museumsseite in einem `iframe`. Lädt der
 * Besucher die Seite neu, lädt das Spiel mit, und alles Ungesicherte
 * wäre fort: Das Original konnte das nicht passieren, weil eine
 * Diskette nicht von selbst vergißt.
 *
 * Darum schreibt das Spiel laufend mit, wo es gerade steht, und
 * nimmt den Faden beim nächsten Start von selbst wieder auf. Das ist
 * **kein Spielstand**: Die fünf Plätze bleiben dem Spieler
 * vorbehalten, dieser Eintrag gehört dem Programm.
 */
const LAUFEND = "nippon.laufend";

/**
 * Den Augenblick festhalten.
 *
 * Anders als `schreiben` fragt das hier nicht nach `speichersperre`.
 * Die Sperre hält den Spieler davon ab, im Kampf oder in Mokuteki zu
 * **sichern** — sie soll ihm nicht den Fortschritt nehmen, wenn der
 * Browser neu lädt. Weil immer nur der neueste Augenblick dasteht
 * und nie ein älterer, läßt sich damit auch nichts zurückspulen.
 */
export function laufendSchreiben(
    stand: Omit<Spielstand, "fassung" | "zeit">): void {
  const voll: Spielstand = {
    fassung: FASSUNG,
    zeit: new Date().toISOString(),
    ...structuredClone(stand),
  };
  try {
    localStorage.setItem(LAUFEND, JSON.stringify(inFormat(voll)));
  } catch {
    // Kein Platz, kein privater Modus, kein Drama: dann eben nicht.
  }
}

/** Den festgehaltenen Augenblick lesen, oder `null`. */
export function laufendLesen(): Spielstand | null {
  try {
    const roh = localStorage.getItem(LAUFEND);
    if (!roh) return null;
    return ausFormat(JSON.parse(roh));
  } catch {
    return null;
  }
}

/**
 * Den Augenblick vergessen.
 *
 * Nötig beim Tod und beim neuen Spiel: Bliebe er stehen, käme der
 * Gestorbene beim nächsten Laden der Seite wieder zum Leben, und das
 * Hauptmenü hätte nichts mehr zu sagen.
 */
export function laufendLoeschen(): void {
  try {
    localStorage.removeItem(LAUFEND);
  } catch {
    // Dann war auch nichts zu löschen.
  }
}
