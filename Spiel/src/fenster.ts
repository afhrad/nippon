/**
 * Fenster in der Schrift des Originals.
 *
 * Das Spiel spricht durch die Schriftrolle (E-015), und die faßt fünf
 * Zeilen zu einundzwanzig Zeichen. Für das Testmenü und für das Speichern
 * und Laden reicht das nicht. Bis Sitzung 35 behalf sich das Testmenü mit
 * `8px monospace` — eine Fremdschrift, die beim Vergrößern des Bildes
 * weichgezeichnet wird, während alles andere pixelgenau bleibt.
 *
 * Hier wird statt dessen derselbe Zeichensatz benutzt wie auf der Rolle.
 * Er skaliert mit, weil er aus demselben Bild kommt wie die Kacheln, und
 * er sieht aus wie das Spiel, weil er das Spiel **ist**.
 *
 * Die Schrift des Statusbereichs ist invers: Zeichen 32 ist ein voller
 * Block, die Buchstaben sind Aussparungen darin. Ein Fenster entsteht
 * deshalb von selbst — man malt schwarz, füllt die Fläche mit Zeichen 32
 * und schreibt den Text hinein. Das Papier ist der Hintergrund, die
 * Buchstaben sind die Löcher.
 */
import { BILD_BREITE } from "./typen";
import { alsZeichen, AUSWAHL, PAPIER, Statuszeichner, ZEICHEN } from "./statuszeichen";

/** Zeichen 32 ist das volle Papier — der Grund jedes Fensters. */
export const PAPIERZEICHEN = 32;

/** Wie viele Zeichen nebeneinander ins Bild passen. */
export const BILDSPALTEN = BILD_BREITE / ZEICHEN;

/** Voreinstellung: zwei Spalten Rand links und rechts. */
export const FENSTERSPALTEN = BILDSPALTEN - 2;

/** Der Platz für Text innerhalb des Fensters, je eine Spalte Rand. */
export const TEXTSPALTEN = FENSTERSPALTEN - 2;

export interface Fensterinhalt {
  /** Die Kopfzeile, in der Auswahlfarbe. Leer: kein Kopf. */
  titel?: string;
  zeilen: string[];
  /** Die Fußzeile, ebenfalls hervorgehoben. */
  fuss?: string;
  /** Diese Zeile (gezählt ab der ersten in `zeilen`) wird hervorgehoben. */
  hervor?: number;
}

/** Wie viele Zeilen das Fenster insgesamt hoch ist, Rand eingerechnet. */
export function fensterzeilen(inhalt: Fensterinhalt): number {
  return inhalt.zeilen.length
    + (inhalt.titel === undefined ? 0 : 2)    // Kopf und Leerzeile
    + (inhalt.fuss === undefined ? 0 : 2)
    + 2;                                      // Rand oben und unten
}

/**
 * Einen Text auf die Fensterbreite umbrechen, an Wortgrenzen.
 *
 * Ein Wort, das allein schon zu lang ist, wird hart getrennt — sonst
 * stünde es über den Rand hinaus und das Fenster klaffte auf.
 */
export function umbrechen(text: string, breite = TEXTSPALTEN): string[] {
  const zeilen: string[] = [];
  let laufend = "";
  for (const wort of text.split(/\s+/)) {
    if (wort === "") continue;
    if (laufend === "") {
      laufend = wort;
    } else if (laufend.length + 1 + wort.length <= breite) {
      laufend += ` ${wort}`;
    } else {
      zeilen.push(laufend);
      laufend = wort;
    }
    while (laufend.length > breite) {
      zeilen.push(laufend.slice(0, breite));
      laufend = laufend.slice(breite);
    }
  }
  if (laufend !== "") zeilen.push(laufend);
  return zeilen;
}

/**
 * Das Fenster malen. `oben` ist die obere Kante in Punkten.
 *
 * Gibt zurück, wie hoch es geworden ist, damit der Aufrufer weiß, was er
 * verdeckt hat.
 */
export function zeichneFenster(
  c: CanvasRenderingContext2D,
  zeichner: Statuszeichner,
  inhalt: Fensterinhalt,
  oben: number,
  spalte0 = (BILDSPALTEN - FENSTERSPALTEN) / 2,
  spalten = FENSTERSPALTEN,
): number {
  const text = spalten - 2;
  const alle: { text: string; farbe: number }[] = [];
  alle.push({ text: "", farbe: PAPIER });
  if (inhalt.titel !== undefined) {
    alle.push({ text: ` ${inhalt.titel}`, farbe: AUSWAHL });
    alle.push({ text: "", farbe: PAPIER });
  }
  inhalt.zeilen.forEach((z, i) => {
    alle.push({ text: ` ${z}`, farbe: inhalt.hervor === i ? AUSWAHL : PAPIER });
  });
  if (inhalt.fuss !== undefined) {
    alle.push({ text: "", farbe: PAPIER });
    alle.push({ text: ` ${inhalt.fuss}`, farbe: AUSWAHL });
  }
  alle.push({ text: "", farbe: PAPIER });

  const x = spalte0 * ZEICHEN;
  const hoehe = alle.length * ZEICHEN;
  // Erst schwarz: Die Buchstaben sind Aussparungen im Papier, und durch
  // sie hindurch sähe man sonst die Karte.
  c.save();
  c.fillStyle = "#000";
  c.fillRect(x, oben, spalten * ZEICHEN, hoehe);
  c.restore();

  alle.forEach((zeile, i) => {
    const gekuerzt = zeile.text.slice(0, text + 1).toUpperCase();
    const nummern = alsZeichen(gekuerzt.padEnd(spalten, " "));
    // Die Ränder sind volles Papier, damit das Fenster geschlossen wirkt.
    nummern[spalten - 1] = PAPIERZEICHEN;
    nummern.forEach((nr, sp) => {
      zeichner.male(c, nr, zeile.farbe, x + sp * ZEICHEN, oben + i * ZEICHEN);
    });
  });
  return hoehe;
}
