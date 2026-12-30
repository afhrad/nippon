/**
 * Namen für die Zahlenfelder des Spielstands.
 *
 * Im Spiel sind `waren`, `schaeden`, `kenntnisse`, `spruchWirkt` und
 * `artefaktladung` schlichte Zahlenreihen, über ihren Platz
 * angesprochen — so hält es auch das Original, wo `WAREN` ein Block von
 * 77 Bytes ist. Im **Spielstand** taugt das nicht: Dort steht dann
 *
 * ```json
 * "waren": [0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,1,0, … ]
 * ```
 *
 * und wer von Hand etwas ändern will, muß die Plätze abzählen. Darum
 * werden diese fünf Felder beim Speichern in **benannte** Objekte
 * übersetzt und beim Laden zurück:
 *
 * ```json
 * "waren": { "katana": 1, "ashigaru": 1, "reis": 12 }
 * ```
 *
 * Was null ist, fehlt. Das hält den Stand kurz und sagt zugleich mehr
 * als die lange Reihe: Was dasteht, hat man.
 *
 * Die Namen stehen **hier im Quelltext**, nicht in den Spieldaten. Ein
 * Stand soll sich auch dann noch lesen lassen, wenn `haendler.json` neu
 * erzeugt wurde; und die Daten kommen ohnehin unverändert von den
 * Originaldisketten.
 */

/**
 * Die 77 Plätze von `WAREN`, in der Reihenfolge der Ladentypen.
 *
 * Die Namen folgen `haendler.json`, aus den Diskettenblöcken ab 600
 * erzeugt (siehe Handel.md). Doppelte Warennamen — TANTO gibt es beim
 * Waffenhändler und in der Waffenschule, GALEERE bei den Reparaturen
 * und beim Schiffshändler, HEILEN beim Beschwörer und beim Heiler —
 * tragen den Laden als Vorsilbe.
 */
export const WARENNAMEN = [
  // 0–15 Waffenhändler (`SHOP0`), je Stück nur eines (`EINZELSTUECK`)
  "tanto", "kama", "shuriken", "boStab", "nunchaku", "katana",
  "hanKyu", "sasumata", "yari", "daiKyu", "ono", "nagamaki",
  "noDachi", "jinKatana", "jinNoDachi", "jinShuriken",
  // 16–23 Rüstungshändler (`SHOP1`)
  "bauernkluft", "moenchsrobe", "ashigaru", "samurai",
  "stahlruestung", "robeBuddhas", "ashigaruMaho", "meisterSamurai",
  // 24–29 Nahrung (`SHOP2`). `FOOD` ist `WAREN+24`; die Honigwaben auf
  // Platz 29 zählt `SHOP2B` beim Platzbedarf nicht mit.
  "reis", "fische", "bambussprossen", "sojabohnen", "fruechte",
  "honigwaben",
  // 30–42 Waffenschule (`SHOP3`) — eine Lehrstunde je Waffe
  "schuleTanto", "schuleKama", "schuleShuriken", "schuleBoStab",
  "schuleNunchaku", "schuleKatana", "schuleHanKyu", "schuleSasumata",
  "schuleYari", "schuleDaiKyu", "schuleOno", "schuleNagamaki",
  "schuleNoDachi",
  // 43–48 Laden (`SHOP4`); nach der Menge fragt er nur bei den ersten drei
  "saecke", "schluessel", "weihrauch", "uhren", "wachhunde",
  "torsymbole",
  // 49–52 Badehaus (`SHOP5`)
  "badReinigung", "badMassage", "badNachtZuZweit", "badZeremonie",
  // 53–55 Reparaturen (`SHOP6`)
  "reparaturWaffe", "reparaturRuestung", "reparaturGaleere",
  // 56–59 Beschwörer (`SHOP8`)
  "beschwoererFreiSein", "beschwoererSprechen", "beschwoererLesen",
  "beschwoererHeilen",
  // 60 Pferdehändler (`SHOP9`), 61 Sklavenhändler (`SHOP10`),
  // 62 Schiffshändler (`SHOP11`)
  "pferdPflegen", "sklave", "galeere",
  // 63–67 Der Heiler (`SHOP12`)
  "heilerHeilen", "heilerKraeftigen", "heilerGenesen",
  "heilerVerjuengen", "heilerAlternLassen",
  // 68–71 Die Taverne (`SHOP13`)
  "tavernZimmer", "tavernZimmerBad", "tavernZimmerFruehstueck",
  "tavernZimmerWeib",
  // 72–76 Der Sensei (`SHOP15`)
  "senseiAusdauer", "senseiSchwimmen", "senseiVerstecken",
  "senseiInfravision", "senseiZaubern",
] as const;

/**
 * Die 20 Plätze der Waffenkenntnis — `kampf.json`, Feld `waffen`.
 *
 * Die ersten 16 sind dieselben Klingen wie in `WARENNAMEN`; die vier
 * letzten kann man nicht kaufen und nicht lernen (`OHNE_KENNTNIS`):
 * Feuerball und Kanone gehören Gegnern, Biß und Hände hat jeder.
 */
export const KENNTNISNAMEN = [
  ...WARENNAMEN.slice(0, 16),
  "feuerball", "kanone", "biss", "haende",
] as const;

/**
 * Die 32 Plätze der Abnutzung.
 *
 * Die ersten 24 stehen für dieselben Gegenstände wie in `WARENNAMEN` —
 * `abnutzen` zählt bei der Waffennummer hoch, `ruestungAblegen` bei
 * `RUESTUNG_PLATZ0 + platz`. Danach weicht der Block ab: Dort liegen
 * drei Zähler, die mit Waren nichts zu tun haben (`dienste.ts`), und
 * fünf Plätze, die nichts tragen.
 */
export const SCHADENSNAMEN = [
  ...WARENNAMEN.slice(0, 24),
  "platz24",
  "pferd",        // PFERD_SCHADEN
  "schiff",       // SCHIFF_SCHADEN
  "schiffZaehler", // SCHIFF_ZAEHLER
  "platz28", "platz29", "platz30", "platz31",
] as const;

/** Die zehn Sprüche — `SPELLIST`, klein geschrieben. */
export const SPRUCHSCHLUESSEL = [
  "saimuji", "yukuri", "kajiboru", "kamban", "naosu",
  "tsuranuku", "mukeru", "mosha", "kyofu", "deguchi",
] as const;

/**
 * Die acht Ladungsplätze — `ARTEFCTR`.
 *
 * Nur acht, nicht zehn: Spruchbuch und Inschrift tragen keine Ladung.
 * Die Plätze 4 bis 6 bleiben ohnehin leer (`ARTEFSTDT` 0) — die drei
 * Räder wirken beim Finden, Amulett und Ring ununterbrochen.
 */
export const ARTEFAKTSCHLUESSEL = [
  "steinVonToshi", "perleVonKi", "floete", "spiegelDerErde",
  "dreiRaeder", "amulettVonHi", "ringVonIgaku", "kristallkugel",
] as const;

/** Ein Zahlenfeld als benanntes Objekt — was null ist, fehlt. */
export function benennen(werte: readonly number[],
                         namen: readonly string[]): Record<string, number> {
  const aus: Record<string, number> = {};
  namen.forEach((name, i) => {
    const wert = werte[i] ?? 0;
    if (wert !== 0) aus[name] = wert;
  });
  return aus;
}

/**
 * Zurück in ein Zahlenfeld.
 *
 * Gibt `null`, wenn ein Name unbekannt ist oder ein Wert keine Zahl —
 * ein Stand wird von Hand geändert, und ein Tippfehler soll auffallen
 * statt stillschweigend verlorenzugehen.
 */
export function entnennen(x: unknown,
                          namen: readonly string[]): number[] | null {
  if (typeof x !== "object" || x === null || Array.isArray(x)) return null;
  const aus = new Array<number>(namen.length).fill(0);
  for (const [name, wert] of Object.entries(x as Record<string, unknown>)) {
    const platz = namen.indexOf(name);
    if (platz < 0 || typeof wert !== "number" || !Number.isFinite(wert)) {
      return null;
    }
    aus[platz] = wert;
  }
  return aus;
}
