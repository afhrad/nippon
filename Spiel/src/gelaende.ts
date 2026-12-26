/**
 * Was das Gelände mit dem Wanderer macht — `PLPOSCMP` und `PLKOL0`–`PLKOL6`.
 *
 * `PLPOSC1` nimmt die Kachel unter der Figur, schlägt in `ZSKOLDAT` ihre
 * Wirkungsklasse nach und springt über `PLPOSDAT` in eine von sieben
 * Routinen:
 *
 * ```
 * PLPOSDAT  DAT PLPOSC1X,PLKOL0,PLKOL1,PLKOL2,PLKOL3,PLKOL4,PLKOL5,PLKOL6
 * ```
 *
 * Klasse 0 tut nichts; **die Nummern sind um eins verschoben** — Klasse 1
 * führt nach `PLKOL0`. Ausführlich in Dokumentation/Zustaende.md, 5a.
 */
import type { Charakter } from "./typen";
import { BIT_UNPASSIERBAR } from "./typen";
import { AUF_SCHIFF, ZU_FUSS } from "./schiff";

/**
 * `ZSKOLDAT` ($0370), ausgelesen aus Spur 35 Sektor 7 der Spieldiskette —
 * derselben Ladung, aus der Farben und Animationen stammen. Ein Byte je
 * Kachel, die untere Hälfte zählt (`AND #15`); Werte ab 8 wirken nicht
 * (`CMP #8 / BCS PLPOSC1X`).
 *
 * Nur sechs Geländearten tragen überhaupt eine Klasse; die übrigen 51
 * Kacheln sind folgenlos.
 */
export const WIRKUNGSKLASSEN: ReadonlyMap<number, number> = new Map([
  [0, 1],                                   // Wasser
  [6, 2],                                   // Sumpf
  [15, 3], [16, 4], [17, 5],                // Wasser o / l / r: Strömungen
  [18, 6], [19, 6], [20, 6], [21, 6],       // Feuer, in neun Formen
  [22, 6], [23, 6], [24, 6], [25, 6], [26, 6],
  [62, 7],                                  // VOID
]);

export function wirkungsklasse(kachel: number): number {
  return WIRKUNGSKLASSEN.get(kachel) ?? 0;
}

/** Die Richtung, in die eine Strömung zieht. Nach Süden zieht keine. */
export type Sogrichtung = "oben" | "links" | "rechts";

/**
 * `SOGFLG` kennt nur drei Werte, und `LDX SOGFLG / INX` ergibt daraus die
 * Zählweise von `JOYSTICK` (1 hoch, 2 runter, 3 links, 4 rechts).
 */
export const SOGRICHTUNGEN: ReadonlyMap<number, Sogrichtung> = new Map([
  [3, "oben"], [4, "links"], [5, "rechts"],
]);

/** `SOGCTR` wird auf 2 gesetzt: zwei erzwungene Schritte. */
export const SOGSCHRITTE = 2;

/** Was ein Takt auf diesem Gelände anrichtet. */
export interface Gelaendefolge {
  /** `GAMEEND` — mit dem Grund aus `GAMENDTXT`. */
  tod: Todesart | null;
  /** Eine neue Strömung, die die Figur packt. */
  sog: Sogrichtung | null;
  /** Was in die Schriftrolle gehört. */
  text: string[];
}

/** Die Stücke von `GAMENDTXT`, die das Gelände auslöst. */
export type Todesart = "entkraeftung" | "nichts" | "alter" | "zeit"
  | "kampf";

/**
 * `GAMENDTXT`: `STATTXT` Stück 0 („IHR SEID ") + Grund + Stück 0.
 *
 * Die Autoren haben die Umbrüche ausgemessen. Vor „VOR ENTKRÄFTUNG" steht
 * ein Steuerbyte 1 — ein Zeilenumbruch —, vor „IM NICHTS" nicht:
 *
 * ```
 * GAMENDTXT  DAT 1 'VERSTORBEN.'
 *            DAT 1 'VERSUCHT ES ERNEUT..' 174
 *            DAT 1 'AN ALTERSSCHW@CH' 197
 *            DAT 'IM KAMP' 198
 *            DAT 1 'VOR ENTKR@FTUN' 199
 *            DAT 'IM NICHT' 211
 * ```
 *
 * „IHR SEID IM NICHTS" sind 18 Zeichen und passen in die 21 der Rolle;
 * „IHR SEID VOR ENTKRÄFTUNG" wären 24 und bekommen deshalb ihre eigene
 * Zeile. Und „VERSUCHT ES ERNEUT..." ist genau 21 Zeichen breit.
 */
export const TODESGRUENDE: Record<Todesart, string[]> = {
  alter: ["AN ALTERSSCHWÄCHE"],          // GAMEEND #1, aus PLRAGE und TELFAGE
  kampf: ["IM KAMPF"],                   // GAMEEND #2, aus CALCDAM
  entkraeftung: ["VOR ENTKRÄFTUNG"],     // GAMEEND #3, aus CALCABI
  nichts: ["IM NICHTS"],                 // GAMEEND #4, aus PLKOL6
  zeit: ["IM LAUFE", "DER ZEIT"],        // GAMEEND #5, aus TIMESET
};

/**
 * Trägt der Grund im Original ein Steuerbyte 1, also einen Umbruch?
 *
 * „IM LAUFE DER ZEIT" ist der einzige Grund, der **in sich** umbricht:
 * `DAT 'IM LAUFE' 1 'DER ZEI' 212` — die erste Hälfte hängt an „IHR
 * SEID", die zweite steht darunter.
 */
const EIGENE_ZEILE: Record<Todesart, boolean> = {
  alter: true,
  kampf: false,
  entkraeftung: true,
  nichts: false,
  zeit: false,
};

export function todeszeilen(art: Todesart): string[] {
  const [erste, ...weitere] = TODESGRUENDE[art];
  const kopf = EIGENE_ZEILE[art]
    ? ["IHR SEID", erste ?? ""]
    : [`IHR SEID ${erste ?? ""}`];
  return [...kopf, ...weitere, "VERSTORBEN.", "VERSUCHT ES ERNEUT..."];
}

/** `ARTEFAKTS` Bit 6 — der **Ring von Igaku**. *Igaku* heißt Medizin. */
export const RING_VON_IGAKU = 6;
/** `ARTEFAKTS` Bit 5 — das **Amulett von Hi**. *Hi* heißt Feuer. */
export const AMULETT_VON_HI = 5;

function hatArtefakt(held: Charakter, nr: number): boolean {
  return (held.artefakte & (1 << nr)) !== 0;
}

/**
 * `CALCABI` mit gesetztem Carry: abziehen, bei null stehenbleiben — und
 * bei den Trefferpunkten unter null nach `GAMEEND #3` springen.
 */
function abziehen(held: Charakter, wert: "str" | "ges" | "tre", um: number):
    boolean {
  const neu = held[wert] - um;
  held[wert] = Math.max(0, neu);
  return wert === "tre" && neu < 0;
}

/**
 * `PLKOL0` — das Schwimmen.
 *
 * Greift nur zu Fuß und nur, wenn **beide** Kachelhälften das Sperrbit
 * tragen: Man muß ganz im Wasser stehen, nicht halb am Ufer.
 */
function schwimmen(held: Charakter, beideGesperrt: boolean): boolean {
  if (held.gestalt !== ZU_FUSS) return false;
  if (!beideGesperrt) return false;
  abziehen(held, "str", 2);
  abziehen(held, "ges", 2);
  return abziehen(held, "tre", 1);
}

/** `PLKOL1` — der Sumpf steckt an. */
function ansteckung(held: Charakter, zufall: number): string[] {
  if (hatArtefakt(held, RING_VON_IGAKU)) return [];
  if (held.krankheit !== 0) return [];          // wer krank ist, wird's nicht mehr
  if (zufall >= 64) return [];                  // 64 von 256: jedes vierte Mal
  held.widerstand -= 5;
  if (held.widerstand < 0) {
    held.widerstand = 0;
    held.krankheit = 1;
    return ["IHR SEID KRANK"];                  // STATPRINT #5
  }
  // `ICN5R2TXT` Stück 1 — dieselbe Warnung zeigt Symbol 5 unter GESUNDHEIT.
  return held.widerstand < 10 ? ["IHR KÖNNTET ERKRANKEN"] : [];
}

/** `PLKOL5` — das Feuer. Kein Zufall, keine Bedingung außer dem Artefakt. */
function feuer(held: Charakter): boolean {
  if (hatArtefakt(held, AMULETT_VON_HI)) return false;
  const tot = abziehen(held, "tre", 3);
  abziehen(held, "ges", 3);
  return tot;
}

/**
 * Ein Takt der Geländewirkung für **eine** Kachel.
 *
 * `zufall` steht für `RANDOM` und bleibt ein Argument, damit die Rechnung
 * prüfbar bleibt.
 */
export function gelaendetakt(
  held: Charakter, kachel: number, beideGesperrt: boolean, zufall: number,
  sogLaeuft: boolean,
): Gelaendefolge {
  const leer: Gelaendefolge = { tod: null, sog: null, text: [] };
  const klasse = wirkungsklasse(kachel);
  if (klasse === 0) return leer;
  if (klasse === 7) return { ...leer, tod: "nichts" };          // PLKOL6
  if (klasse === 2) {                                           // PLKOL1
    return { ...leer, text: ansteckung(held, zufall) };
  }
  if (klasse === 6) {                                           // PLKOL5
    return { ...leer, tod: feuer(held) ? "entkraeftung" : null };
  }
  // Klassen 1, 3, 4, 5: alle enden in `PLKOL0`.
  const sog = SOGRICHTUNGEN.get(klasse) ?? null;
  // `LDX SOGCTR / BEQ / BPL PLKOL4X`: eine laufende Strömung wird nicht
  // erneuert — erst wenn sie ausgelaufen ist, packt die nächste zu.
  const neuerSog = sog !== null && !sogLaeuft ? sog : null;
  return {
    tod: schwimmen(held, beideGesperrt) ? "entkraeftung" : null,
    sog: neuerSog,
    text: [],
  };
}

/**
 * Ein ganzer Takt: `PLPCMPIN` wertet **beide** Kacheln unter der Figur
 * aus, und nur wenn sie gleich sind, einmal.
 *
 * ```
 * PLPCMPIN  LDA PLRRAM1
 *           CMP PLRRAM2
 *           BEQ PLPCMPA       ; gleich? dann genügt einmal
 *           LDX #0
 *           JSR PLPOSC1
 * PLPCMPA   LDA PLRRAM2
 *           LDX #1
 *           JSR PLPOSC1
 * ```
 *
 * Wer zwischen zwei verschiedenen Feuerkacheln steht, nimmt also den
 * doppelten Schaden. Das folgt daraus, daß die Figur zwei Kacheln breit
 * ist — kein Versehen, aber auch keine Absicht, die irgendwo stünde.
 */
export function gelaendewirkung(
  held: Charakter, links: number, rechts: number,
  zufall: () => number, sogLaeuft: boolean,
): Gelaendefolge {
  const beide = ((links & BIT_UNPASSIERBAR) & (rechts & BIT_UNPASSIERBAR)) !== 0;
  const felder = (links === rechts ? [rechts] : [links, rechts]);
  let folge: Gelaendefolge = { tod: null, sog: null, text: [] };
  for (const f of felder) {
    const eins = gelaendetakt(held, f & 63, beide, zufall(),
                              sogLaeuft || folge.sog !== null);
    folge = {
      tod: folge.tod ?? eins.tod,
      sog: folge.sog ?? eins.sog,
      text: [...folge.text, ...eins.text],
    };
  }
  return folge;
}

/** Auf dem Schiff wirkt nur die Strömung — `PLKOL0` prüft `SHAPE`. */
export function nurStroemung(held: Charakter): boolean {
  return held.gestalt === AUF_SCHIFF;
}
