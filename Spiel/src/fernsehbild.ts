/**
 * Das Fernsehbild — wie Nippon 1988 aussah (E-039).
 *
 * Gespielt wurde an Fernsehern, nicht an scharfen Bildschirmen. Drei
 * Dinge machen den Unterschied aus:
 *
 * 1. **Waagerechter Schmier.** Das FBAS-Signal überträgt die Farbe mit
 *    weit geringerer Bandbreite als die Helligkeit; Farben laufen
 *    seitlich ineinander, die Zeilen bleiben scharf. Daher kommt der
 *    C64-Kniff, aus zwei abwechselnden Farbspalten eine dritte
 *    Mischfarbe zu machen.
 * 2. **Zeilenlücken.** Zweihundert Bildzeilen auf einem gröberen
 *    Raster — dazwischen bleibt es dunkel.
 * 3. **Strahlen.** Helle Flächen leuchten in dunkle hinein.
 *
 * Der Schmier ist **anisotrop**: nur waagerecht. CSS `blur()` kann das
 * nicht, es ist immer rund; ein SVG-Filter kann es
 * (`feGaussianBlur stdDeviation="x 0"`). Darum liegt der Filter als
 * Inline-SVG in der Seite, und dieses Modul stellt ihn ein.
 *
 * Hier steht nur die Rechnung und das Anfassen von drei Attributen;
 * gezeichnet wird nichts. Alles hängt am Zoomfaktor, denn ein
 * Spielpunkt ist `zoom` Bildschirmpunkte breit.
 *
 * **Taste F**, jederzeit im Spiel. Es ist keine Entwicklungshilfe,
 * sondern eine Frage des Geschmacks: Der eine will das Bild von 1988,
 * der andere das scharfe. Darum sitzt der Schalter nicht im Testmenü
 * und die Wahl überlebt das Neuladen.
 */

/**
 * Wie weit die Farbe seitlich verläuft, in **Spielpunkten**.
 *
 * Gut ein halber Punkt: Das reicht, damit zwei benachbarte Farbspalten
 * ineinanderlaufen, und läßt einzelne Buchstaben noch lesbar.
 */
export const SCHMIER = 0.55;

/**
 * Wie weit das Strahlen reicht, in Spielpunkten — und wie hell es ist.
 *
 * Deutlich weiter als der Schmier, dafür schwach: Eine helle Fläche
 * soll ihre Umgebung aufhellen, nicht auslaufen.
 */
export const STRAHLEN = 2.2;
export const STRAHLSTAERKE = 0.4;

/** Wie dunkel eine Zeilenlücke ist, 0 bis 1. */
export const ZEILENTIEFE = 0.26;

/**
 * Ab dieser Vergrößerung gibt es Zeilen.
 *
 * Darunter wäre jede zweite Bildschirmzeile dunkel — das nimmt dem Bild
 * die Hälfte seines Lichts und macht es unleserlich, statt es alt
 * aussehen zu lassen.
 */
export const ZEILEN_AB_ZOOM = 3;

/** Der waagerechte Schmier in Bildschirmpunkten. */
export function schmierweite(zoom: number): number {
  return SCHMIER * zoom;
}

/** Das Strahlen in Bildschirmpunkten. */
export function strahlweite(zoom: number): number {
  return STRAHLEN * zoom;
}

/**
 * Die Zeilenteilung in Bildschirmpunkten: genau eine Lücke je
 * Spielzeile. Jede andere Teilung ergäbe Schwebungen, und das Bild
 * flimmerte beim Rollen.
 */
export function zeilenteilung(zoom: number): number {
  return zoom;
}

/** Ob bei dieser Vergrößerung Zeilen gezeichnet werden. */
export function zeigtZeilen(zoom: number): boolean {
  return zoom >= ZEILEN_AB_ZOOM;
}

/**
 * Den Filter ein- oder ausschalten und auf die Vergrößerung einstellen.
 *
 * Fehlt eines der Elemente — etwa in einem Test ohne Seite —, geschieht
 * nichts. Das Spiel läuft auch ohne Fernsehbild.
 */
export function roehreSetzen(an: boolean, zoom: number): void {
  if (typeof document === "undefined") return;
  const wurzel = document.documentElement;
  wurzel.classList.toggle("roehre", an);
  wurzel.style.setProperty("--zeilenteilung", `${zeilenteilung(zoom)}px`);
  wurzel.style.setProperty("--zeilentiefe",
    String(zeigtZeilen(zoom) ? ZEILENTIEFE : 0));
  const schmier = document.getElementById("roehre-schmier");
  schmier?.setAttribute("stdDeviation", `${schmierweite(zoom)} 0`);
  const strahlen = document.getElementById("roehre-strahlen");
  strahlen?.setAttribute("stdDeviation", String(strahlweite(zoom)));
  // Auch die Staerke wird von hier gesetzt, nicht im HTML gelassen:
  // Sonst staende derselbe Wert an zwei Stellen, und einer davon
  // waere eines Tages der falsche.
  const staerke = document.getElementById("roehre-staerke");
  staerke?.setAttribute("slope", String(STRAHLSTAERKE));
}

/**
 * Wo die Wahl liegt — neben dem Spielstand, nicht darin.
 *
 * Das Fernsehbild gehört zum Gerät, nicht zum Charakter: Wer einen
 * alten Stand lädt, will nicht dessen Bildschirmeinstellung dazu.
 */
const SCHLUESSEL = "nippon.fernsehbild";

/**
 * Die gemerkte Wahl. Alles, was nicht ausdrücklich „an" sagt, heißt
 * aus — auch ein kaputter Eintrag und ein Browser, der den Speicher
 * verweigert (privates Fenster, `file://`).
 */
export function fernsehbildLesen(): boolean {
  try {
    return globalThis.localStorage?.getItem(SCHLUESSEL) === "an";
  } catch {
    return false;
  }
}

/** Die Wahl merken. Geht es nicht, gilt sie eben nur diesmal. */
export function fernsehbildSchreiben(an: boolean): void {
  try {
    globalThis.localStorage?.setItem(SCHLUESSEL, an ? "an" : "aus");
  } catch {
    // Kein Grund, das Spiel anzuhalten.
  }
}
