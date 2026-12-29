/**
 * Admin- und Testmenü, Taste `C`.
 *
 * Gehört **nicht** zum Original — es ist eine Entwicklungshilfe. Um eine
 * Stelle der Welt zu prüfen, soll man nicht erst dorthin laufen müssen, und
 * um eine Kachel zu betrachten, nicht erst einen Weg dahin suchen.
 *
 * Das Menü hält seinen Zustand selbst und verarbeitet die Tasten; `main.ts`
 * fragt die Schalter ab und führt aus, was `taste()` zurückgibt. Diese
 * Trennung hält die Spielschleife frei von Menülogik und macht beides
 * einzeln prüfbar.
 *
 * Der **Startplatz** überlebt das Neuladen der Seite: Er liegt im
 * `localStorage`, nicht im Spielstand, denn er ist eine Eigenschaft der
 * Testsitzung und nicht des Charakters.
 */

/** Wo das Spiel nach einem Neuladen beginnen soll. */
export interface Startplatz {
  spalte: number;
  zeile: number;
  /** Stadtnummer, oder `null` für die Weltkarte. */
  stadt: number | null;
}

/** Ob die Uhr über Tag und Nacht entscheidet, oder was erzwungen ist. */
export type Zeitlage = "uhr" | "tag" | "nacht";

/** Die laufende Zifferneingabe beim Setzen einer Position. */
export interface Eingabe {
  feld: "spalte" | "zeile" | "gold" | "sklaven";
  text: string;
  /** Die schon bestätigte Spalte, während die Zeile getippt wird. */
  spalte: number;
}

/** Was `main.ts` nach einem Tastendruck tun soll. */
export type Wirkung =
  | { art: "nichts" }
  | { art: "springen"; spalte: number; zeile: number }
  | { art: "startMerken" }
  | { art: "startVergessen" }
  | { art: "zeit"; lage: Zeitlage }
  | { art: "meldung"; text: string }
  | { art: "gold"; betrag: number }
  | { art: "sklaven"; anzahl: number }
  | { art: "schiffHierher" }
  | { art: "magieGeben" }
  | { art: "sterben" }
  | { art: "torsymbole" }
  | { art: "vorraete" }
  | { art: "kachel" }
  | { art: "landkarte" }
  | { art: "erfahrung" }
  | { art: "jinwaffe" }
  | { art: "zumEnde" }
  | { art: "fernsehbild" }

const SCHLUESSEL = "nippon.startplatz";

/**
 * Der gemerkte Startplatz, oder `null`.
 *
 * `localStorage` kann werfen — im privaten Modus mancher Browser, oder wenn
 * die Seite von `file://` kommt. Ein fehlender Startplatz ist kein Fehler,
 * also wird jede Störung still zu „nichts gemerkt".
 */
export function startplatzLesen(): Startplatz | null {
  try {
    const roh = localStorage.getItem(SCHLUESSEL);
    if (!roh) return null;
    const p: unknown = JSON.parse(roh);
    if (typeof p !== "object" || p === null) return null;
    const o = p as Record<string, unknown>;
    if (typeof o["spalte"] !== "number" || typeof o["zeile"] !== "number") return null;
    const stadt = typeof o["stadt"] === "number" ? o["stadt"] : null;
    return { spalte: o["spalte"], zeile: o["zeile"], stadt };
  } catch {
    return null;
  }
}

export function startplatzSchreiben(p: Startplatz): boolean {
  try {
    localStorage.setItem(SCHLUESSEL, JSON.stringify(p));
    return true;
  } catch {
    return false;
  }
}

export function startplatzVergessen(): void {
  try {
    localStorage.removeItem(SCHLUESSEL);
  } catch {
    // Dann war auch nichts zu vergessen.
  }
}

/** Höchste sinnvolle Koordinate — die Weltkarte ist 256 × 256 Kacheln. */
const GRENZE = 9999;
/** Das Gold des Originals ist ein 16-Bit-Wert (`GOLD`, zwei Byte). */
const GOLD_GRENZE = 65535;
/**
 * Sklaven sind ein Warenplatz wie jeder andere, also ein Byte. Mehr als
 * eine Handvoll ergibt im Spiel keinen Sinn — jeder kostet monatlich 20
 * Gold Lohn —, aber zum Proben der Tragfähigkeit ist die Zahl das
 * bequemste Stellrad, das es gibt.
 */
const SKLAVEN_GRENZE = 255;

/** Was `istFreischalter` von einem Tastenereignis braucht. */
export interface Freischalttaste {
  readonly code?: string;
  readonly key?: string;
  readonly altKey?: boolean;
  readonly ctrlKey?: boolean;
  readonly metaKey?: boolean;
}

/**
 * Ob diese Taste das Testmenue auf- oder zumacht.
 *
 *     Mac:     Wahltaste (Option) + #
 *     Windows: Strg + #
 *
 * Das Menue gehoert nicht zum Spiel. Wer Nippon auf einer Webseite
 * spielt, soll es nicht finden. Frueher stand dafuer `cheat=1` in der
 * Adresse - nur steht eine Adresse in der Verlaufsliste, wird
 * weitergereicht und bleibt im Gedaechtnis, wer sie einmal gesehen
 * hat. Ein Tastengriff hinterlaesst nichts (E-036).
 *
 * Dieser Griff ist der einzige Weg hinein: Die Taste C, die das Menue
 * frueher oeffnete, tut nichts mehr. Ein blosser Buchstabe ist kein
 * Versteck.
 *
 * Geprueft wird `code`, nicht `key`: Die Wahltaste veraendert das
 * Zeichen - auf deutschem Mac-Layout wird aus `#` ein `'` -, die Lage
 * der Taste aber nicht. `Backslash` ist auf deutscher Tastatur die
 * Raute rechts neben dem Ae; auf amerikanischer liegt sie ueber der
 * Drei, darum gilt `Digit3` ebenso. `key === "#"` faengt die Faelle,
 * in denen das Zeichen doch unveraendert durchkommt.
 *
 * Die Befehlstaste schliesst aus: Cmd-# gehoert dem Browser.
 */
export function istFreischalter(e: Freischalttaste): boolean {
  if (e.metaKey) return false;
  if (!e.altKey && !e.ctrlKey) return false;
  return e.code === "Backslash" || e.code === "Digit3" || e.key === "#";
}

export class Admin {
  /** Zu, bis `istFreischalter` kommt. */
  offen = false;
  /**
   * Ob das Menue in dieser Sitzung schon einmal offen war.
   *
   * Daran haengt nur das Fenster nach innen (`globalThis.nippon`):
   * Wer messen will, soll das Menue dafuer nicht offen halten muessen.
   */
  benutzt = false;
  /** Aus: durch Wände, Personen und Gegner hindurch. */
  kollisionen = true;
  /** Aus: der Schattenwurf des Originals entfällt, alles ist sichtbar. */
  schattierung = true;
  /**
   * Aus: Gegner laufen und leben weiter, greifen aber nicht an - weder
   * sie den Helden noch er sie. Zum Durchqueren der Karte, ohne alle
   * paar Schritte in einen Kampf zu geraten.
   */
  angriffe = true;
  /**
   * An: das Bild sieht aus wie an einem Fernseher von 1988 (E-039).
   * Aus, solange niemand es einschaltet - zum Entwickeln ist das
   * scharfe Bild besser.
   */
  fernsehbild = false;
  zeit: Zeitlage = "uhr";
  eingabe: Eingabe | null = null;

  /** Ob das Menü gerade Tasten an sich zieht. */
  get faengtTasten(): boolean {
    return this.offen;
  }

  /** Nachts? `null` heißt: die Uhr soll entscheiden. */
  nachtErzwungen(): boolean | null {
    return this.zeit === "uhr" ? null : this.zeit === "nacht";
  }

  /**
   * Das Menue auf- oder zumachen; liefert, ob es jetzt offen ist.
   *
   * Beim Zumachen verfaellt eine halbfertige Eingabe: Wer mitten in
   * einer Zahl aufhoert, soll beim naechsten Mal nicht auf ihrem Rest
   * weitertippen.
   */
  umschalten(): boolean {
    this.offen = !this.offen;
    this.eingabe = null;
    if (this.offen) this.benutzt = true;
    return this.offen;
  }

  /**
   * Eine Taste verarbeiten.
   *
   * Liefert `null`, wenn die Taste das Menü nichts angeht — dann soll
   * `main.ts` sie wie gewohnt behandeln.
   */
  taste(key: string): Wirkung | null {
    // Zu heisst zu: Solange das Menue nicht offen ist, geht es keine
    // Taste etwas an - auch nicht C, das es frueher aufmachte.
    if (!this.offen) return null;
    if (this.eingabe) return this.eingabetaste(key);

    switch (key) {
      case "1":
        this.kollisionen = !this.kollisionen;
        return { art: "nichts" };
      case "2":
        this.schattierung = !this.schattierung;
        return { art: "nichts" };
      case "a":
      case "A":
        this.angriffe = !this.angriffe;
        return { art: "nichts" };
      case "3":
        this.zeit = this.zeit === "uhr" ? "tag" : this.zeit === "tag" ? "nacht" : "uhr";
        return { art: "zeit", lage: this.zeit };
      case "4":
        this.eingabe = { feld: "spalte", text: "", spalte: 0 };
        return { art: "nichts" };
      case "5":
        return { art: "startMerken" };
      case "6":
        return { art: "startVergessen" };
      case "7":
        this.eingabe = { feld: "gold", text: "", spalte: 0 };
        return { art: "nichts" };
      case "8":
        this.eingabe = { feld: "sklaven", text: "", spalte: 0 };
        return { art: "nichts" };
      case "0":
        return { art: "schiffHierher" };
      case "9":
        return { art: "magieGeben" };
      case "j":
      case "J":
        // Zum Ansehen des Flackerns: ohne eine der drei Jin-Waffen ist
        // `MEQUIPFLG` nie gesetzt.
        return { art: "jinwaffe" };
      case "e":
      case "E":
        // Tausend Punkte Erfahrung: genau ein Stand. Zum Durchsehen der
        // zehn Titel wäre sonst viel Kämpfen nötig.
        return { art: "erfahrung" };
      case "z":
      case "Z":
        // Alles, was das Ende verlangt: die Inschrift, die sechs
        // Zeitberge, alle sechzehn Rätsel, und die Stelle, an der
        // meditiert werden muß. Den Weg dorthin zu spielen dauert im
        // Original sieben Stunden.
        return { art: "zumEnde" };
      case "l":
      case "L":
        // `ICON17C` setzt voraus, daß man in einer Stadt auf der
        // Kartenkachel steht. Zum Ansehen ist das ein weiter Weg.
        return { art: "landkarte" };
      case "f":
      case "F":
        // Das Fernsehbild: waagerechter Schmier, Zeilenluecken,
        // Strahlen. Siehe fernsehbild.ts und E-039.
        this.fernsehbild = !this.fernsehbild;
        return { art: "fernsehbild" };
      case "k":
      case "K":
        // Welche Kachel liegt unter der Figur? Beim Suchen und bei den
        // Geländewirkungen hängt alles daran, und von außen sieht man
        // der Figur nicht an, worauf sie steht.
        return { art: "kachel" };
      case "v":
      case "V":
        // Der Startcharakter hat nichts zu essen, und wer hungert, stirbt
        // nach wenigen Minuten „VOR ENTKRÄFTUNG". Ohne diesen Punkt reicht
        // keine Probe bis zum ersten Händler.
        return { art: "vorraete" };
      case "g":
      case "G":
        // Ohne Torsymbole bleiben die dreizehn Tore der Weltkarte zu,
        // und ohne sie ist die Zeitkette nicht zu begehen.
        return { art: "torsymbole" };
      case "t":
      case "T":
        // Der Tod ist seit `GAMEEND` kein Stillstand mehr, sondern führt
        // ins Hauptmenü. Ohne diesen Punkt müßte man sich dafür jedesmal
        // erschlagen lassen.
        return { art: "sterben" };
      case "Escape":
        this.offen = false;
        this.eingabe = null;
        return { art: "nichts" };
      default:
        return { art: "nichts" };   // im Menü schluckt alles andere
    }
  }

  /** Tasten während der Zifferneingabe. */
  private eingabetaste(key: string): Wirkung {
    const e = this.eingabe;
    if (!e) return { art: "nichts" };

    if (key === "Escape") {
      this.eingabe = null;
      return { art: "nichts" };
    }
    if (key === "Backspace") {
      e.text = e.text.slice(0, -1);
      return { art: "nichts" };
    }
    const stellen = e.feld === "gold" ? 5 : e.feld === "sklaven" ? 3 : 4;
    if (key >= "0" && key <= "9") {
      if (e.text.length < stellen) e.text += key;
      return { art: "nichts" };
    }
    if (key !== "Enter") return { art: "nichts" };

    const grenze = e.feld === "gold" ? GOLD_GRENZE
      : e.feld === "sklaven" ? SKLAVEN_GRENZE : GRENZE;
    const wert = e.text === "" ? -1 : Number(e.text);
    if (wert < 0 || wert > grenze) {
      this.eingabe = null;
      return { art: "meldung", text: "KEINE ZAHL." };
    }
    if (e.feld === "gold") {
      this.eingabe = null;
      this.offen = false;
      return { art: "gold", betrag: wert };
    }
    if (e.feld === "sklaven") {
      this.eingabe = null;
      this.offen = false;
      return { art: "sklaven", anzahl: wert };
    }
    if (e.feld === "spalte") {
      this.eingabe = { feld: "zeile", text: "", spalte: wert };
      return { art: "nichts" };
    }
    this.eingabe = null;
    this.offen = false;
    return { art: "springen", spalte: e.spalte, zeile: wert };
  }

  /**
   * Die Zeilen der Einblendung.
   *
   * `platz` ist der gemerkte Startplatz, damit das Menü zeigt, was beim
   * nächsten Neuladen geschieht. Die Statuszeile mit Uhrzeit und Gold —
   * im Original nie sichtbar — steht in der Fußzeile des Fensters.
   */
  zeilen(hier: Startplatz, platz: Startplatz | null,
         sklaven: number): string[] {
    if (this.eingabe) {
      const e = this.eingabe;
      if (e.feld === "gold") {
        return [
          "GOLD SETZEN",
          "",
          `GOLD:    ${e.text}<`,
          "",
          `HÖCHSTENS ${GOLD_GRENZE} — IM ORIGINAL`,
          "SIND ES ZWEI BYTE",
          "",
          "ZIFFERN, ENTER — ESC BRICHT AB",
        ];
      }
      if (e.feld === "sklaven") {
        return [
          "SKLAVEN SETZEN",
          "",
          `SKLAVEN: ${e.text}<`,
          "",
          "JEDER ERLAUBT EINE WAFFE UND",
          "EINE RÜSTUNG MEHR — UND KOSTET",
          "MONATLICH 20 GOLD LOHN",
          "",
          "ZIFFERN, ENTER — ESC BRICHT AB",
        ];
      }
      return [
        "POSITION SETZEN",
        "",
        e.feld === "spalte"
          ? `SPALTE:  ${e.text}<`
          : `SPALTE:  ${e.spalte}`,
        e.feld === "zeile" ? `ZEILE:   ${e.text}<` : "ZEILE:",
        "",
        "ZIFFERN, ENTER — ESC BRICHT AB",
      ];
    }
    const an = (b: boolean) => (b ? "AN " : "AUS");
    const zeit = this.zeit === "uhr" ? "NACH DER UHR" : this.zeit === "tag" ? "TAG" : "NACHT";
    const wo = hier.stadt === null ? "WELT" : `STADT ${hier.stadt}`;
    const gemerkt = platz === null
      ? "NICHTS GEMERKT"
      : `${platz.stadt === null ? "WELT" : `STADT ${platz.stadt}`} ${platz.spalte}/${platz.zeile}`;
    // Das Fenster faßt sechsunddreißig Zeichen je Zeile (fenster.ts) und
    // dreizehn Zeilen. Darum teilen sich mehrere Punkte eine Zeile.
    return [
      `1 KOLLISIONEN   ${an(this.kollisionen)}`,
      `2 SCHATTIERUNG  ${an(this.schattierung)}`,
      `A ANGRIFFE      ${an(this.angriffe)}`,
      `3 TAG/NACHT     ${zeit}`,
      `4 POSITION SETZEN  (${wo} ${hier.spalte}/${hier.zeile})`,
      "5 START MERKEN   6 VERGESSEN",
      `   ${gemerkt}`,
      `7 GOLD   8 SKLAVEN (${sklaven})   0 FAHRZEUGE`,
      "9 ALLE SPRÜCHE UND ARTEFAKTE",
      "T STERBEN",
      "G ZEHN TORSYMBOLE",
      "V VORRÄTE UND WERKZEUG",
      "K KACHEL UNTER MIR",
      `F FERNSEHBILD   ${an(this.fernsehbild)}`,
      "L LANDKARTE",
      "E TAUSEND ERFAHRUNG",
      "J MAGISCHE WAFFE",
      "Z ANS ENDE DES SPIELS",
    ];
  }
}
