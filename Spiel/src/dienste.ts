/**
 * Was die Händler bewirken, die nichts verkaufen, das man tragen kann.
 *
 * Waffen- und Rüstungshändler (Typ 0 und 1) legen nur einen Eintrag in
 * `WAREN` an; alles Weitere tut `ICON4`, siehe ausruestung.ts. Die übrigen
 * vierzehn Typen wirken dagegen unmittelbar auf den Charakter, jeder mit
 * einer eigenen Routine `SHOP3` bis `SHOP15` in ICONS.asm.
 *
 * Der Aufbau ist bei allen derselbe: `SHOPDEAL` läßt wählen, `SHOPDEAL1`
 * kassiert und trägt den Besitz ein, und erst danach läuft die Wirkung.
 * Wer das Gold nicht hat, kommt also gar nicht so weit — darum steht hier
 * nirgends eine Preisprüfung.
 */
import type { Charakter } from "./typen";
import { AUSDAUER, SCHIFF, STAERKETRANK, ZAUBERKUNDE } from "./held";

/** Die Ladentypen, soweit sie hier eine Wirkung haben. */
export const WAFFENSCHULE = 3;
export const BADEHAUS = 5;
export const REPARATUR = 6;
export const BESCHWOERER = 8;
export const PFERDE = 9;
export const SCHIFFE = 11;
export const HEILER = 12;
export const TAVERNE = 13;
export const SENSEI = 15;

/** `STEEDSTAT`, `SHPDAM` und `SHPDAMCTR` liegen hinter den 25 Warenschäden. */
export const PFERD_SCHADEN = 25;
export const SCHIFF_SCHADEN = 26;
export const SCHIFF_ZAEHLER = 27;
/** Womit `SHOP11` und `SHOP6EX` den Schiffszähler beginnen lassen. */
export const SCHIFF_ZAEHLER_START = 10;

/** Höchste Waffenkenntnis; `SHOP3` lehnt ab Erreichen ab (`CMP #3 / BCS`). */
export const KENNTNIS_HOECHST = 3;
/** `SHOP12R1` hebt die Höchststärke auf diesen Wert, für 12 Zähler. */
export const TRANK_STAERKE = 48;
export const TRANK_DAUER = 12;
/** `SHOP12R3` und `R4`: nicht unter 20 verjüngen, nicht ab 71 altern. */
export const ALTER_JUENGSTES = 20;
export const ALTER_HOECHSTES = 71;
export const ALTER_SCHRITT = 10;

/**
 * Die Erfahrungsmeldung, wie `SHOP5IN` sie setzt: erst `ICON2TXT` Teil 0
 * mit einem Zeilenwechsel, dann die Zahl, dann Teil 1. Die Zahl steht
 * also **am Anfang der zweiten Zeile**, nicht hinter „IHR ERHALTET“:
 *
 * ```
 * IHR ERHALTET
 * 250 ERFAHRUNGSPUNKTE
 * ```
 *
 * Taverne und Badehaus sind die beiden Läden, die Erfahrung geben, und
 * beide gehen durch diese Routine.
 */
export function erfahrungsmeldung(punkte: number): string[] {
  return ["IHR ERHALTET", `${punkte} ERFAHRUNGSPUNKTE`];
}

/**
 * Das Ergebnis eines Dienstes: was dem Spieler zu sagen ist. `text` sind
 * die Zeilen für die Schriftrolle, `zahl` eine anzuhängende Zahl (das
 * Original setzt sie mit `BYTEASC` hinter den Text).
 */
export interface Dienstfolge {
  text?: string[];
  zahl?: number;
  /** Trifft zu, wenn der Dienst abgelehnt wurde und kein Gold fließen darf. */
  abgelehnt?: boolean;
}

// --- Die Zeiten ---------------------------------------------------------

/**
 * `LEHRZEIT` (ICONS.asm 3432): Jede Stunde bei einem Lehrer kostet **zwei
 * Jahre**, und Monat, Tag und Stunde werden danach neu gewürfelt — man
 * kommt aus der Lehre heraus und weiß nicht, wann man ist.
 *
 * Die Masken sind die des Originals: `AND #7` für den Monat und `AND #15`
 * für Tag und Stunde. Beide sind zu klein für den Wertebereich, den sie
 * füllen sollen — es gibt zwölf Monate und mehr als sechzehn Tage. Wer die
 * Lehre verläßt, landet also nie im Winter und nie in der zweiten
 * Monatshälfte. Wir übernehmen das, weil es das Verhalten des Originals ist.
 */
export function lehrzeit(held: Charakter, zufall: () => number): void {
  held.jahr += 2;
  held.monat = (zufall() & 7) + 1;
  held.tag = (zufall() & 15) + 1;
  held.stunde = zufall() & 15;
}

// --- Die einzelnen Läden ------------------------------------------------

/**
 * Typ 3, die Waffenschule. `SHOP3` prüft **vor** dem Kassieren, ob die
 * Kenntnis schon bei 3 steht, und weist dann mit `SHOP3TXT` ab. Sonst
 * steigt sie um eins, und wenn es die getragene Waffe ist, wird die
 * Anzeige unter der Figur neu geschrieben.
 *
 * Die Liste der Schule führt dreizehn Waffen, nicht sechzehn: die drei
 * magischen lehrt niemand. Sie erben ihre Kenntnis ohnehin (ausruestung.ts).
 */
export function waffenschule(held: Charakter, angebot: number): Dienstfolge {
  held.kenntnisse[angebot] = (held.kenntnisse[angebot] ?? 0) + 1;
  return {};
}

/**
 * Was ein Laden **vor** dem Kassieren prüft. Nur die Waffenschule und die
 * Schiffsreparatur tun das; beide kehren im Original zur Liste zurück,
 * ohne Gold zu nehmen.
 *
 * Bei der Schule steht die Ablehnung wörtlich in `SHOP3TXT`, mit dem Namen
 * der Waffe als vierter Zeile — ein seltener Fall, in dem das Spiel den
 * Spieler siezt und dabei höflich bleibt.
 */
export function dienstAblehnung(held: Charakter, typ: number, angebot: number,
                                name: string): string[] | null {
  if (typ === WAFFENSCHULE
      && (held.kenntnisse[angebot] ?? 0) >= KENNTNIS_HOECHST) {
    return ["VERZEIHT, HERR,", "ABER IHR BE-", "HERRSCHT BEREITS",
            `EUER ${name}`];
  }
  if (typ === REPARATUR && angebot === 2 && ohneSchiff(held)) {
    return ["IHR HABT KEIN SCHIFF"];
  }
  return null;
}

/**
 * Typ 5, das Badehaus. `SHOP5DATA` gibt Widerstandskraft, `SHOP5DATB`
 * Erfahrung. Die beiden teuren Angebote — eine Nacht zu zweit und die
 * Zeremonie — bringen beides.
 */
export const BAD_WIDERSTAND = [10, 20, 20, 100];
export const BAD_ERFAHRUNG = [0, 0, 50, 70];

export function badehaus(held: Charakter, angebot: number): Dienstfolge {
  staerken(held, BAD_WIDERSTAND[angebot] ?? 0);
  const erfahrung = BAD_ERFAHRUNG[angebot] ?? 0;
  if (erfahrung === 0) return {};
  held.erfahrung += erfahrung;
  return { text: erfahrungsmeldung(erfahrung) };
}

/**
 * `SHOP5B` und `SHOP13R1` rechnen gleich: aufaddieren, aber nie über
 * `RESISTPTR`. Beim Startcharakter steht die Obergrenze auf 40.
 */
function staerken(held: Charakter, umWieviel: number): void {
  held.widerstand = Math.min(held.widerstand + umWieviel, held.widerstandMax);
}

/**
 * Typ 6, die Reparatur. Drei Angebote, und das dritte verlangt ein Schiff.
 * `DAMAGECTR` wird auf null gesetzt — das Stück ist wieder wie neu.
 */
export function reparatur(held: Charakter, angebot: number): Dienstfolge {
  if (angebot === 0) { held.schaeden[held.waffe] = 0; return {}; }
  if (angebot === 1) { held.schaeden[16 + held.ruestung] = 0; return {}; }
  held.schaeden[SCHIFF_SCHADEN] = 0;
  held.schaeden[SCHIFF_ZAEHLER] = SCHIFF_ZAEHLER_START;
  return {};
}

/**
 * Hat die Figur **kein** Schiff? `SHOP6EX` prüft das mit `LDA SHIPPOS /
 * BMI`: Bit 7 der Spalte. Der Startcharakter beginnt mit 255, und erst
 * `SHOP11` schreibt dort einen Liegeplatz hin.
 *
 * Der **Warenplatz** `SHIP` taugt dafür nicht, obwohl er naheliegt:
 * `SHOPDEAL1` zählt ihn beim Kauf hoch, aber `SHOP11` setzt ihn sofort
 * wieder auf null. Ein Schiff ist kein Vorrat im Gepäck, sondern ein
 * Ding, das an einer Stelle der Welt liegt.
 */
/** Was der Schiffskauf von der Stadt braucht. */
export interface Hafen {
  nr: number;
  schiffplatz: readonly [number, number];
}

export function ohneSchiff(held: Charakter): boolean {
  return (held.schiffX & 128) !== 0;
}

/**
 * Typ 11, der Schiffshändler — `SHOP11`.
 *
 * Der Kauf legt das Schiff an den Hafenplatz der Stadt (`CSHIPPOS`),
 * vermerkt die Stadt und setzt den Merker auf 255 („liegt in einer
 * Stadt“). Der Schaden beginnt bei null, sein Zähler bei zehn — dieselben
 * Werte, die die Reparatur wiederherstellt.
 *
 * **Noch nicht umgesetzt:** `SHOP11` zeichnet außerdem die Schiffskachel
 * (`CSHIPCHR`, 30) an den Liegeplatz der Stadtkarte, damit man sein Schiff
 * dort liegen sieht. Das gehört zur Schiffsfahrt, die noch aussteht.
 */
export function schiffskauf(held: Charakter, stadtNr: number,
                            platz: readonly [number, number]): Dienstfolge {
  held.waren[SCHIFF] = 0;
  held.schiffX = platz[0];
  held.schiffY = platz[1];
  held.schiffOrt = stadtNr;
  held.schiffMerker = 255;
  held.schaeden[SCHIFF_SCHADEN] = 0;
  held.schaeden[SCHIFF_ZAEHLER] = SCHIFF_ZAEHLER_START;
  return {};
}

/**
 * Typ 8, der Beschwörer. Er löst genau die vier Flüche, die das Rätsel
 * verhängt (`SHOP14E`), und er tut es mit denselben vier Routinen —
 * `SHOP8DAT` und `SHOP14DAT` zeigen auf dieselben Adressen. Der einzige
 * Unterschied: Er löscht das Bit vorher.
 *
 * Nur zwei der vier brauchen überhaupt eine Nachbehandlung. Der Fluch des
 * Verfolgers hinterläßt `CURSETYP`, den `MAPLOADA` als `FIXENEMY` liest;
 * der Fluch der Schrift hat einen unleserlichen Zeichensatz geladen, den
 * `CURSELOAD` zurückholt. Die beiden anderen wirken allein über das Bit.
 */
export function beschwoerer(held: Charakter, angebot: number): Dienstfolge {
  held.fluch &= ~(1 << angebot) & 0b1111;
  if (angebot === 0) held.fluchTyp = 255;
  return {};
}

/** Typ 9, der Pferdehändler: `STEEDSTAT = 0`, das Pferd ist wieder gesund. */
export function pferdepflege(held: Charakter): Dienstfolge {
  held.schaeden[PFERD_SCHADEN] = 0;
  return {};
}

/**
 * Typ 12, der Heiler — fünf Angebote, fünf Routinen `SHOP12R0` bis `R4`.
 *
 * Das erste scheitert an einem Fluch: Bit 3 verhindert jede Heilung, auch
 * die über die Zeit (`HITREST`) und das nächtliche Auffüllen der Weisheit
 * (`SUNSET`). Wer verflucht ist, kann sich nicht freikaufen; er muß erst
 * zum Beschwörer.
 */
export function heiler(held: Charakter, angebot: number): Dienstfolge {
  switch (angebot) {
    case 0: return heilen(held);
    case 1: return kraeftigen(held);
    case 2: held.krankheit = 0; return heilen(held);
    case 3: return altern(held, -ALTER_SCHRITT);
    case 4: return altern(held, +ALTER_SCHRITT);
    default: return {};
  }
}

function heilen(held: Charakter): Dienstfolge {
  if ((held.fluch & 0b1000) !== 0) return { text: ["IHR SEID", "VERFLUCHT"] };
  held.ges = held.maxGes;
  held.str = held.maxStr;
  held.tre = held.maxTre;
  return {};
}

/**
 * `SHOP12R1`, der Stärketrank. Im Original ist der Zähler der Warenplatz
 * selbst: `DEC TEMPSTR / BNE` bricht ab, wenn nach dem Kauf mehr als einer
 * dasteht — also wenn schon ein Trank läuft. Man kann die Wirkung nicht
 * stapeln. `PLRTSTR` zählt stündlich herunter und holt die alte
 * Höchststärke zurück.
 */
function kraeftigen(held: Charakter): Dienstfolge {
  if (held.staerkeZaehler > 0) return {};
  held.alteMaxStr = held.maxStr;
  held.maxStr = TRANK_STAERKE;
  held.str = TRANK_STAERKE;
  held.staerkeZaehler = TRANK_DAUER;
  return {};
}

/**
 * `SHOP12R3` und `R4`. Verjüngen geht nie unter zwanzig, Altern nie von
 * einundsiebzig aufwärts — mit achtzig ist das Spiel zu Ende (`PLRAGE`).
 * Beide zeigen danach dasselbe an: „ALTER :" und die Zahl.
 */
function altern(held: Charakter, umWieviel: number): Dienstfolge {
  if (umWieviel < 0) {
    held.alter = held.alter >= ALTER_JUENGSTES
      ? Math.max(ALTER_JUENGSTES, held.alter + umWieviel) : held.alter;
  } else if (held.alter < ALTER_HOECHSTES) {
    held.alter += umWieviel;
  }
  return { text: ["ALTER  :"], zahl: held.alter };
}

/**
 * Typ 13, die Taverne. Vier Zimmer, und **jedes** schließt mit einer Nacht:
 * `SHOP13` setzt die Position auf den Tavernenplatz, ruft `ICON18A` —
 * dieselbe Routine wie das Schlafen-Symbol — und füllt die Trefferpunkte
 * ganz auf. Das ist der eigentliche Zweck des Hauses; die Zusätze sind
 * Beiwerk.
 *
 * Bis auf das letzte. „ZIMMER+WEIB" bringt 250 Erfahrungspunkte, die
 * höchste Einzelgabe im Spiel — und in der Hälfte der Fälle Krankheit und
 * den Verlust der ganzen Widerstandskraft.
 */
export const TAVERNE_ERFAHRUNG = 250;

export function taverne(held: Charakter, angebot: number,
                        zufall: () => number): Dienstfolge {
  let folge: Dienstfolge = {};
  if (angebot === 1) {
    staerken(held, 10);
  } else if (angebot === 2) {
    held.hunger = 24;
    folge = { text: ["MAMPF ... (GULP) !"] };
  } else if (angebot === 3) {
    if ((zufall() & 0x80) !== 0) {
      held.widerstand = 0;
      held.krankheit = 1;
      folge = { text: ["IHR SEID", "KRANK"] };
    }
    held.erfahrung += TAVERNE_ERFAHRUNG;
    folge = { text: [...(folge.text ?? []),
                     ...erfahrungsmeldung(TAVERNE_ERFAHRUNG)] };
  }
  // `SHOP13` schläft erst und füllt dann die Trefferpunkte ganz auf —
  // in dieser Reihenfolge, sonst gingen die drei Punkte des Schlafs
  // zuerst verloren.
  schlafen(held);
  held.tre = held.maxTre;
  return folge;
}

/**
 * `ASLEEP` (NIPPON.asm 1903). Die Routine hinter dem Schlafen-Symbol, die
 * `SHOP13` für jedes Tavernenzimmer aufruft:
 *
 * - **Sechs Stunden** vergehen (`NMENUANZ = 6`, und die Schleife zählt je
 *   Durchlauf `INC STUNDE` und ruft `CLOCKEXE`).
 * - `SLEEPCTR` auf **24** — oder auf **48**, wenn man beim Sensei Ausdauer
 *   gelernt hat: `LDX ENDURANCE / BEQ / ASL` verdoppelt den Wert. Das ist
 *   die ganze Wirkung dieser Fertigkeit, und sie ist die einzige der fünf,
 *   die kein Befehlssymbol freischaltet.
 * - Drei Trefferpunkte zurück — aber nur, wenn man weder hungrig noch
 *   krank ist. Wer sich hungrig schlafen legt, erholt sich nicht.
 *
 * Die Taverne setzt die Trefferpunkte danach ohnehin auf das Maximum; die
 * drei Punkte gelten also nur fürs Schlafen im Freien.
 */
export const SCHLAF_STUNDEN = 6;
export const SCHLAF_ZAEHLER = 24;
export const SCHLAF_HEILUNG = 3;

/**
 * `ICON18 LDA SLEEPCTR / BMI ICON18A / CMP #8 / BCC ICON18A`: Schlafen
 * geht erst, wenn der Zähler unter acht steht. Auf Vorrat schläft niemand.
 */
export const SCHLAF_SCHWELLE = 8;

export function darfSchlafen(held: Charakter): boolean {
  return held.schlaf < SCHLAF_SCHWELLE;
}

/** `STATTXT` Stück 2, von `ICON18` über `STATPRINT` ausgegeben. */
export const NICHT_MUEDE = "IHR SEID NICHT MÜDE";
/** `SLEEPTXT`, die drei Stücke von `ASLEEPPR`. */
export const SCHLAEFT_EIN = "IHR SCHLAFT EIN";
export const WACHT_AUF = "IHR WACHT AUF";
/**
 * `ASLEEP LDA WATCHDOG / BEQ ASLEEPF`: Wer einen Wachhund hat, bekommt
 * diesen Satz dazu — und das Original spielt den Schlaf dann in einem
 * Zehntel der Zeit ab (`LDA #4` statt `LDA #40` als Wartezähler je
 * Stunde). Das ist reine Darstellung; am Ergebnis ändert der Hund nichts.
 */
export const HUND_WACHT = "ABER EUER HUND WACHT";

export function schlafen(held: Charakter): void {
  for (let i = 0; i < SCHLAF_STUNDEN; i++) stundeWeiter(held);
  held.schlaf = (held.waren[AUSDAUER] ?? 0) > 0
    ? SCHLAF_ZAEHLER * 2 : SCHLAF_ZAEHLER;
  // `LDA HUNGERCTR / BMI ASLEEPH`: Nur ein **negativer** Zähler verhindert
  // die Erholung. Bei null ist man hungrig, aber noch nicht geschwächt.
  if (held.hunger >= 0 && held.krankheit === 0) {
    held.tre = Math.min(held.tre + SCHLAF_HEILUNG, held.maxTre);
  }
}

/**
 * Eine Stunde weiter, mit Kalender. Dieselbe Rechnung wie `zeitSchritt` in
 * bewegung.ts, nur ohne die Minuten — `ASLEEP` zählt in `INC STUNDE`.
 */
function stundeWeiter(held: Charakter): void {
  staerketrankAblaufen(held);
  if (++held.stunde < 24) return;
  held.stunde = 0;
  if (++held.tag <= 31) return;
  held.tag = 1;
  if (++held.monat <= 12) return;
  held.monat = 1;
  held.jahr++;
  held.alter++;
}

/**
 * Typ 15, der Sensei. Er lehrt fünf Fertigkeiten, und anders als die
 * Waffenschule kann man jede nur einmal lernen — der Warenplatz ist der
 * Beleg. Jede kostet zwei Jahre Lehrzeit.
 *
 * Die letzte, das Zaubern, tut noch etwas: `SHOP15` vergleicht den
 * gekauften Platz mit `MSENSEI` und füllt dann den Weisheitsbalken. Das ist
 * der Augenblick, in dem der fünfte Balken überhaupt erst sichtbar wird,
 * denn vorher steht die Weisheit beim Startcharakter auf null.
 */
export function sensei(held: Charakter, warenplatz: number): Dienstfolge {
  if (warenplatz === ZAUBERKUNDE) held.wit = held.maxWit;
  return {};
}

/**
 * Die Klammer um alles: Was ein Laden nach dem Kauf tut. `warenplatz` ist
 * der Platz in `WAREN`, `angebot` die laufende Nummer innerhalb des Ladens
 * — das Original unterscheidet beides als `GEKAUFT` und `TALKMEN`, und nur
 * der Sensei braucht wirklich beides.
 */
export function dienstleistung(held: Charakter, typ: number, angebot: number,
                               warenplatz: number,
                               zufall: () => number,
                               stadt?: Hafen): Dienstfolge {
  switch (typ) {
    case SCHIFFE:
      return stadt ? schiffskauf(held, stadt.nr, stadt.schiffplatz) : {};
    case WAFFENSCHULE: {
      const folge = waffenschule(held, angebot);
      lehrzeit(held, zufall);
      return folge;
    }
    case BADEHAUS: return badehaus(held, angebot);
    case REPARATUR: return reparatur(held, angebot);
    case BESCHWOERER: return beschwoerer(held, angebot);
    case PFERDE: return pferdepflege(held);
    case HEILER: return heiler(held, angebot);
    case TAVERNE: return taverne(held, angebot, zufall);
    case SENSEI: {
      lehrzeit(held, zufall);
      return sensei(held, warenplatz);
    }
    default: return {};
  }
}

/**
 * `PLRTSTR` (PROCS.asm 3333): Stündlich. Läuft der Stärketrank ab, kehrt
 * die alte Höchststärke zurück — die aktuelle Stärke bleibt, wo sie ist,
 * und wird beim nächsten Auffüllen gekappt.
 */
export function staerketrankAblaufen(held: Charakter): boolean {
  if (held.staerkeZaehler === 0) return false;
  held.staerkeZaehler -= 1;
  if (held.staerkeZaehler > 0) return false;
  held.maxStr = held.alteMaxStr;
  held.str = Math.min(held.str, held.maxStr);
  held.waren[STAERKETRANK] = 0;
  return true;
}
