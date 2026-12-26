/**
 * Die Schriftrolle als Bedienelement — `NMENU` und `NINPUT` aus `PROCS.asm`.
 *
 * Im Original gibt es für das ganze Spiel genau **eine** Menüroutine und
 * genau **eine** Zahleneingabe, und beide spielen in derselben Fläche von
 * fünf Zeilen zu 21 Zeichen. Tonfallmenü, Fragenmenü, Waffenauswahl und
 * Warenliste sind dasselbe Bedienelement mit verschiedenen Flagbytes
 * (siehe Dokumentation/Bedienung.md, Entscheidung E-015).
 *
 * Weil `JSR NMENU` auf dem C64 wartet, bis gewählt ist, geben die Methoden
 * hier Promises zurück: eine Gesprächskette läßt sich damit fast Zeile für
 * Zeile so schreiben wie `ICON3`.
 */

import { umbrechen } from "./fenster";

/** Die Richtungen, die `JOYSTICK` liefert, plus Esc als Zugabe. */
export type Rollentaste = "hoch" | "runter" | "links" | "rechts" | "feuer" | "esc";

/** Fünf Zeilen zu 21 Zeichen (`UPOS` 650 bis `DPOS` 810). */
export const ROLLE_ZEILEN = 5;
export const ROLLE_SPALTEN = 21;
/** Ziffernstellen von `NINPUT`. */
export const ZIFFERN = 5;
/** Spalte, ab der `NMPRNTSTR` die Zahl neben den Eintrag setzt. */
const ZAHL_SPALTE = 16;

/**
 * Die beiden Schlußzeilen aus `NMENUTXT`. Welche gilt, entscheidet Bit 3
 * von `NMENUFLG` (`NMGETSTRA`): Ein Menü, aus dem man etwas wählt, endet
 * mit „NICHTS WÄHLEN", eine Liste zum Ansehen mit „KNOPF ZUM VERLASSEN".
 */
export const NICHTS_WAEHLEN = "    NICHTS WÄHLEN";
export const KNOPF_ZUM_VERLASSEN = " KNOPF ZUM VERLASSEN";

/** Was am Ende eines Menüs herauskommt. */
export type Wahl =
  | { art: "gewaehlt"; nr: number }
  | { art: "kopf" }
  | { art: "abbruch" };

export interface Menuvorlage {
  /** `NMENUHPTR` — die Kopfzeile, Zeile 0 der Liste. */
  kopf?: string;
  /** `NMENUFLG` Bit 6: die Kopfzeile ist mitwählbar (nur beim Fragenmenü). */
  kopfWaehlbar?: boolean;
  eintraege: readonly string[];
  /** `NMENUNPTR` — eine Zahl je Eintrag, rechtsbündig ab Spalte 16. */
  zahlen?: readonly (number | null)[];
  /** Die Schlußzeile; ohne Angabe „NICHTS WÄHLEN" wie `NMENUTXT`. */
  schluss?: string;
  /**
   * `NMENUFLG` ohne das Abbruchbit: Es gibt keinen Weg hinaus.
   *
   * Das Hauptmenü nach `GAMEEND` ist das einzige solche: Man **muß**
   * wählen, ob man lädt oder neu anfängt.
   */
  ohneAbbruch?: boolean;
}

/** Was gerade in der Rolle steht, zum Zeichnen. */
export interface Rollenbild {
  zeilen: string[];
  /** Die umgefärbte Stelle — im Original die 21 Farbbytes von `NMSELON`. */
  hervor?: { zeile: number; spalte: number; laenge: number };
  /** Wartet die Rolle auf einen Knopfdruck? Für den Hinweis unten. */
  wartet: boolean;
}

const LEER: Rollenbild = { zeilen: [], wartet: false };

type Zustand =
  | { art: "leer" }
  | { art: "text"; zeilen: string[]; erste: number; loesen: () => void }
  | { art: "meldung"; zeilen: string[] }
  | {
      art: "menue"; vorlage: Menuvorlage; liste: string[]; zahlen: (number | null)[];
      /** 1, wenn Listenplatz 0 die Kopfzeile ist, sonst 0. */
      versatz: number;
      zeiger: number; erste: number; loesen: (w: Wahl) => void;
    }
  | {
      art: "zahl"; kopf: string; frage: string; stellen: number[];
      stelle: number; hoechst: number; loesen: (n: number | null) => void;
    };

export class Rolle {
  private zustand: Zustand = { art: "leer" };

  /**
   * Hält die Rolle gerade die Tasten fest? Eine **Meldung** tut das nicht:
   * Sie steht nur da, und das Spiel läuft weiter.
   */
  get offen(): boolean {
    return this.zustand.art !== "leer" && this.zustand.art !== "meldung";
  }

  /** Steht überhaupt etwas in der Rolle? Fürs Zeichnen. */
  get beschrieben(): boolean {
    return this.zustand.art !== "leer";
  }

  /**
   * Text zeigen und **nicht** warten — so macht es das Original bei Status
   * und Suchen. `ICON5` und `ICON17` rufen `PRSTRING` und kehren zurück;
   * kein `WAITBUTTN`. Der Text bleibt in der Rolle stehen, bis etwas
   * anderes ihn ersetzt, und jede Taste geht weiter ans Spiel.
   *
   * `WAITBUTTN` steht im Original fast nur bei Händlern und Ausrüstung —
   * dort, wo es gleich mit einem Menü weitergeht und der Text sonst sofort
   * überschrieben würde. Unsere Rolle hat das Warten zu lange überall
   * gemacht.
   *
   * Mehr als fünf Zeilen werden abgeschnitten: Ohne Knopfdruck gibt es
   * kein Blättern. Wer mehr zu sagen hat, nimmt `text()`.
   */
  melde(was: string | string[]): void {
    this.abbrechen();
    const zeilen = typeof was === "string"
      ? (was ? umbrechen(was, ROLLE_SPALTEN) : []) : was;
    this.zustand = { art: "meldung", zeilen };
  }

  /**
   * Was gerade als Meldung dasteht, als eine Zeile. Zum Prüfen, nicht zum
   * Zeichnen — etwa um einen Stadthinweis wieder wegzuräumen, wenn man
   * weitergegangen ist.
   */
  get meldungstext(): string {
    return this.zustand.art === "meldung" ? this.zustand.zeilen.join(" ") : "";
  }

  /**
   * Text zeigen und auf einen Knopfdruck warten — `PRSTRING` + `WAITBUTTN`.
   * Mehr als fünf Zeilen werden seitenweise gezeigt.
   */
  text(zeilen: string[]): Promise<void> {
    this.abbrechen();
    return new Promise((loesen) => {
      this.zustand = { art: "text", zeilen, erste: 0, loesen };
    });
  }

  /** Auswählen lassen — `NMENU`. */
  menue(vorlage: Menuvorlage): Promise<Wahl> {
    this.abbrechen();
    const kopf = vorlage.kopf === undefined ? [] : [vorlage.kopf];
    const versatz = kopf.length;
    // Ohne Abbruch gibt es auch keine Schlußzeile: Das Hauptmenü des
    // Originals hat genau zwei Punkte und keinen Weg daran vorbei.
    const schluss = vorlage.ohneAbbruch ? [] : [vorlage.schluss ?? NICHTS_WAEHLEN];
    const liste = [...kopf, ...vorlage.eintraege, ...schluss];
    const zahlen: (number | null)[] = [...kopf.map(() => null),
      ...vorlage.eintraege.map((_, i) => vorlage.zahlen?.[i] ?? null),
      ...schluss.map(() => null)];
    // Ohne Bit 6 überspringt `NMSELON` die Kopfzeile.
    const zeiger = versatz && !vorlage.kopfWaehlbar ? 1 : 0;
    return new Promise((loesen) => {
      this.zustand = {
        art: "menue", vorlage, liste, zahlen, versatz, zeiger, erste: 0, loesen,
      };
    });
  }

  /**
   * Eine Zahl eingeben lassen — `NINPUT`. Der Höchstwert wird bei **jedem**
   * Tastendruck geprüft: über ihn hinaus läßt sich die Ziffer nicht stellen,
   * statt daß hinterher eine Fehlermeldung käme.
   *
   * Über der Eingabezeile steht eine Kopfzeile, die sagt, worum es geht —
   * beim Nahrungshändler etwa „PLATZ FÜR 16 RATIONEN" über „WIEVIEL :
   * 00006" (`HUNGERTXT` in TEXTE.asm, zu sehen in
   * `Referenzen/Bilder/nipnumbers.PNG`). Die fünf Ziffern behalten ihre
   * führenden Nullen: `NINPUT` stellt Ziffern, es liest keine Zahl.
   */
  zahl(frage: string, hoechst: number, kopf = ""): Promise<number | null> {
    this.abbrechen();
    return new Promise((loesen) => {
      this.zustand = {
        art: "zahl", kopf, frage, stellen: new Array<number>(ZIFFERN).fill(0),
        stelle: ZIFFERN - 1, hoechst, loesen,
      };
    });
  }

  /** Laufende Eingaben verwerfen, etwa beim Verlassen einer Stadt. */
  abbrechen(): void {
    const z = this.zustand;
    this.zustand = { art: "leer" };
    if (z.art === "text") z.loesen();
    else if (z.art === "menue") z.loesen({ art: "abbruch" });
    else if (z.art === "zahl") z.loesen(null);
  }

  /** Eine Taste verarbeiten. Gibt zurück, ob sie verbraucht wurde. */
  taste(t: Rollentaste): boolean {
    const z = this.zustand;
    switch (z.art) {
      case "leer":
      case "meldung":
        return false;
      case "text":
        return this.textTaste(z, t);
      case "menue":
        return this.menueTaste(z, t);
      case "zahl":
        return this.zahlTaste(z, t);
    }
  }

  private textTaste(z: Zustand & { art: "text" }, t: Rollentaste): boolean {
    if (t !== "feuer" && t !== "esc") return true;        // sonst nichts
    const naechste = z.erste + ROLLE_ZEILEN;
    if (t === "feuer" && naechste < z.zeilen.length) {
      z.erste = naechste;
      return true;
    }
    this.zustand = { art: "leer" };
    z.loesen();
    return true;
  }

  private menueTaste(z: Zustand & { art: "menue" }, t: Rollentaste): boolean {
    switch (t) {
      case "hoch":
      case "runter": {
        const schritt = t === "hoch" ? -1 : 1;
        const unten = z.versatz && !z.vorlage.kopfWaehlbar ? 1 : 0;
        const neu = z.zeiger + schritt;
        if (neu < unten || neu >= z.liste.length) return true;   // Anschlag
        z.zeiger = neu;
        if (z.zeiger < z.erste) z.erste = z.zeiger;
        if (z.zeiger >= z.erste + ROLLE_ZEILEN) z.erste = z.zeiger - ROLLE_ZEILEN + 1;
        return true;
      }
      case "links":
      case "rechts":
      case "esc":
        // Aus einem Menü ohne Abbruchbit führt keine Taste hinaus.
        if (z.vorlage.ohneAbbruch) return true;
        this.zustand = { art: "leer" };
        z.loesen({ art: "abbruch" });
        return true;
      case "feuer": {
        const nr = z.zeiger - z.versatz;
        const hinaus = nr >= z.vorlage.eintraege.length;
        if (hinaus && z.vorlage.ohneAbbruch) return true;
        this.zustand = { art: "leer" };
        if (z.versatz && z.zeiger === 0) z.loesen({ art: "kopf" });
        else if (hinaus) z.loesen({ art: "abbruch" });
        else z.loesen({ art: "gewaehlt", nr });
        return true;
      }
    }
  }

  private zahlTaste(z: Zustand & { art: "zahl" }, t: Rollentaste): boolean {
    switch (t) {
      case "hoch": {
        const ziffer = z.stellen[z.stelle] ?? 0;
        if (ziffer >= 9) return true;
        const wert = zahlwert(z.stellen) + stellenwert(z.stelle);
        if (wert > z.hoechst) return true;            // `NINPUTCMP`
        z.stellen[z.stelle] = ziffer + 1;
        return true;
      }
      case "runter": {
        const ziffer = z.stellen[z.stelle] ?? 0;
        if (ziffer <= 0) return true;
        z.stellen[z.stelle] = ziffer - 1;
        return true;
      }
      case "links":
        if (z.stelle > 0) z.stelle--;
        return true;
      case "rechts":
        if (z.stelle < ZIFFERN - 1) z.stelle++;
        return true;
      case "feuer":
        this.zustand = { art: "leer" };
        z.loesen(zahlwert(z.stellen));
        return true;
      case "esc":
        this.zustand = { art: "leer" };
        z.loesen(null);
        return true;
    }
  }

  /** Was in die fünf Zeilen gehört. */
  bild(): Rollenbild {
    const z = this.zustand;
    switch (z.art) {
      case "leer":
        return LEER;
      case "meldung":
        return { zeilen: z.zeilen.slice(0, ROLLE_ZEILEN), wartet: false };
      case "text":
        return {
          zeilen: z.zeilen.slice(z.erste, z.erste + ROLLE_ZEILEN),
          wartet: true,
        };
      case "menue": {
        const zeilen: string[] = [];
        for (let i = 0; i < ROLLE_ZEILEN; i++) {
          const nr = z.erste + i;
          zeilen.push(nr < z.liste.length
            ? mitZahl(z.liste[nr] ?? "", z.zahlen[nr] ?? null) : "");
        }
        return {
          zeilen,
          hervor: { zeile: z.zeiger - z.erste, spalte: 0, laenge: ROLLE_SPALTEN },
          wartet: false,
        };
      }
      case "zahl": {
        const ziffern = z.stellen.join("");
        const links = Math.max(0, Math.min(ROLLE_SPALTEN - ZIFFERN,
          z.frage.length + 1));
        const zeile = (z.frage.slice(0, links) + " ".repeat(
          Math.max(0, links - z.frage.length)) + ziffern).slice(0, ROLLE_SPALTEN);
        return {
          zeilen: [z.kopf.slice(0, ROLLE_SPALTEN), zeile],
          hervor: { zeile: 1, spalte: links + z.stelle, laenge: 1 },
          wartet: false,
        };
      }
    }
  }
}

function stellenwert(stelle: number): number {
  return 10 ** (ZIFFERN - 1 - stelle);
}

function zahlwert(stellen: readonly number[]): number {
  return stellen.reduce((n, z) => n * 10 + z, 0);
}

/** Eintrag links, Zahl rechtsbündig ab Spalte 16 — `NMPRNTSTR`. */
function mitZahl(text: string, zahl: number | null): string {
  const links = text.slice(0, ROLLE_SPALTEN);
  if (zahl === null) return links;
  const rechts = String(zahl);
  const vorne = links.slice(0, ZAHL_SPALTE).padEnd(ZAHL_SPALTE, " ");
  return (vorne + rechts.padStart(ROLLE_SPALTEN - ZAHL_SPALTE, " "))
    .slice(0, ROLLE_SPALTEN);
}
