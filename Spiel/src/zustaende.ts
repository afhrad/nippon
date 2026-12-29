/**
 * **Was die Stunde schlägt** — `CLOCKE0` aus PROCS.asm 3045.
 *
 * ```
 * CLOCKE0   JSR PLRSLEEP ;STD
 *           JSR PLRHUNGER
 *           JSR PLRTSTR
 *           JSR HITREST
 *           JSR PLRSICK
 *           JMP SPELLSOFF
 * ```
 *
 * Sechs Aufgaben, und die Reihenfolge ist nicht gleichgültig: Erst zehrt
 * der Hunger, dann heilt die Ruhe, dann zehrt die Krankheit. Wer gerade
 * hungrig geworden ist, bekommt in derselben Stunde keine Erholung, denn
 * `HITREST` fragt den Hungerzähler, den `PLRHUNGER` eben gesenkt hat.
 *
 * Hier stehen die vier Zähler, die bis Sitzung 32 fehlten; der
 * Stärketrank (`PLRTSTR`) und das Ende der Sprüche (`SPELLSOFF`) waren
 * schon in bewegung.ts.
 *
 * Alle vier rechnen über `CALCABI`, und das heißt: Ein Abzug auf die
 * Trefferpunkte unter null ist der Tod — `GAMEEND #3`, „VOR
 * ENTKRÄFTUNG". Hunger und Krankheit können also töten.
 */
import type { Charakter } from "./typen";
import { AUSDAUER, SACK, STAERKETRANK, WACHHUND } from "./held";
import { RATIONEN_VON } from "./laden";
import { spruecheAus } from "./zauber";
import { ladungenAuffuellen } from "./artefakte";

/** `STATTXT` Stück 1, aus `PLRSLEEP` über `STATPRINT`. */
export const MUEDE = "IHR SEID MÜDE";
/** `STATTXT` Stück 3, aus `PLRHUNGER`. */
export const HUNGRIG = "IHR SEID HUNGRIG";

/**
 * Was eine Stunde angerichtet hat.
 *
 * `einschlafen` steht für den Sprung `JSR ASLEEP` aus `PLRSLEEP`: Der
 * Zusammenbruch gehört nicht hierher, weil er sechs Stunden vorführt und
 * dafür den Bildschirm braucht.
 */
export interface Stundenfolge {
  meldungen: string[];
  tot: boolean;
  einschlafen: boolean;
}

/**
 * `CALCABI` mit gesetztem Carry: abziehen, bei null stehenbleiben — und
 * bei den Trefferpunkten unter null nach `GAMEEND #3`.
 *
 * Dieselbe Rechnung steht in gelaende.ts für die Geländewirkungen; sie
 * ist dort privat, und beide Male sind es nur vier Zeilen.
 */
function abziehen(held: Charakter, wert: "ges" | "tre", um: number): boolean {
  const neu = held[wert] - um;
  held[wert] = Math.max(0, neu);
  return wert === "tre" && neu < 0;
}

/**
 * `CALCABI` ohne Carry: dazuzählen, gedeckelt auf 48 **und** auf den
 * eigenen Höchstwert.
 */
function dazu(held: Charakter, wert: "str" | "bew" | "ges" | "tre",
              maxWert: "maxStr" | "maxBew" | "maxGes" | "maxTre",
              um: number): void {
  held[wert] = Math.min(held[wert] + um, 48, held[maxWert]);
}

/**
 * `PLRSLEEP` (PROCS.asm 3296).
 *
 * ```
 * PLRSLEEP  DEC SLEEPCTR
 *           BPL PLRSLEEPX      ; noch Vorrat
 *           LDA SLEEPCTR
 *           CMP #255           ; genau -1: die Warnung
 *           BNE PLRSLEEPA
 *           LDA #1
 *           JMP STATPRINT
 * PLRSLEEPA CMP #250           ; -6: der Zusammenbruch
 *           BNE PLRSLEEPX
 *           LDA #50
 *           JSR ASLEEP
 * ```
 *
 * **Nach der Warnung bleiben genau sechs Stunden.** Beide Schwellen sind
 * exakte Vergleiche, keine Bereiche — wer sie überspringt, etwa durch
 * einen Zeitzauber, geht straffrei aus. Das ist im Original so und
 * bleibt hier so.
 */
export function muedigkeit(held: Charakter): Stundenfolge {
  const folge: Stundenfolge = { meldungen: [], tot: false, einschlafen: false };
  held.schlaf--;
  if (held.schlaf >= 0) return folge;
  if (held.schlaf === -1) folge.meldungen.push(MUEDE);
  else if (held.schlaf === -6) folge.einschlafen = true;
  return folge;
}

/**
 * `PLRHUNGER` (PROCS.asm 3309).
 *
 * Solange der Zähler nicht negativ ist, läuft er herunter; beim Übergang
 * auf null kommt die Meldung. Ist er negativ, **kostet jede Stunde einen
 * Trefferpunkt** — `LDA #1 / BNE PLRSICKIN` springt mitten in `PLRSICK`
 * hinein, auf dessen zweite Hälfte.
 *
 * **Tiefer als bis unter null fällt der Zähler nicht:** Ist er negativ,
 * greift `BMI` vor dem `DEC`. Wer hungert, hungert also nicht immer
 * schlimmer, sondern gleichmäßig — eine Stunde, ein Trefferpunkt, bis
 * zum Tod.
 */
export function hunger(held: Charakter): Stundenfolge {
  const folge: Stundenfolge = { meldungen: [], tot: false, einschlafen: false };
  if (held.hunger < 0) {
    folge.tot = abziehen(held, "tre", 1);
    return folge;
  }
  held.hunger--;
  if (held.hunger === 0) folge.meldungen.push(HUNGRIG);
  return folge;
}

/**
 * `PLRSICK` (PROCS.asm 3321).
 *
 * ```
 * PLRSICK  LDA SICKPTR
 *          BEQ PLRSICKX
 *          LDX #2 / SEC / JSR CALCABI   ; A ist noch SICKPTR
 *          LDA #3
 * PLRSICKIN LDX #3 / SEC / JSR CALCABI
 * ```
 *
 * Beim ersten Aufruf steht in A noch der Wert von `SICKPTR` selbst — die
 * **Gesundheit sinkt also um die Stärke der Krankheit**, nicht um eins.
 * Im Spiel steht dort immer 1, weil nur `PLKOL1` und die Taverne
 * anstecken und beide `SICKPTR = 1` setzen; die Rechnung ist trotzdem
 * so nachgebaut, wie sie dasteht.
 *
 * Die Trefferpunkte kosten **drei** je Stunde. Krankheit ist damit der
 * gefährlichste Zustand des Spiels: Sie senkt zugleich die Gesundheit und
 * über `MAXHTP = (GES + STR) / 2` die Obergrenze der Trefferpunkte.
 */
export function krankheit(held: Charakter): Stundenfolge {
  const folge: Stundenfolge = { meldungen: [], tot: false, einschlafen: false };
  if (held.krankheit === 0) return folge;
  abziehen(held, "ges", held.krankheit);
  folge.tot = abziehen(held, "tre", 3);
  return folge;
}

/** `LDA #2 / STA HITPTCTR` — nach der Erholung wieder drei Stunden Pause. */
export const REGENERATION_TAKT = 2;

/**
 * `HITREST` (PROCS.asm 3354) — die stille Erholung.
 *
 * ```
 * HITREST   LDA CURSES / AND #8 / BNE HITRESTX
 *           LDA HUNGERCTR / BMI HITRESTX
 *           LDA SICKPTR / BNE HITRESTX
 *           DEC HITPTCTR / BPL HITRESTX
 *           LDA #2 / STA HITPTCTR
 *           LDX #3
 * HITRESTA  ... JSR CALCABI (A=1, CLC) ... DEX / BPL HITRESTA
 * ```
 *
 * **Alle drei Stunden wächst jeder der vier Werte um eins**, bis zum
 * eigenen Höchstwert. Drei Dinge halten sie auf: der Fluch mit Bit 3,
 * Hunger und Krankheit. Wer hungert oder krank ist, erholt sich nicht —
 * dieselbe Bedingung wie beim Schlaf.
 *
 * Der Startcharakter hat `HITPTCTR = 0`, erholt sich also schon in seiner
 * ersten Stunde.
 */
export const FLUCH_OHNE_ERHOLUNG = 8;

export function regeneration(held: Charakter): void {
  if ((held.fluch & FLUCH_OHNE_ERHOLUNG) !== 0) return;
  if (held.hunger < 0) return;
  if (held.krankheit !== 0) return;
  if (--held.regeneration >= 0) return;
  held.regeneration = REGENERATION_TAKT;
  dazu(held, "tre", "maxTre", 1);
  dazu(held, "ges", "maxGes", 1);
  dazu(held, "bew", "maxBew", 1);
  dazu(held, "str", "maxStr", 1);
}

/** Zwei Folgen zu einer: Meldungen hintereinander, das Schlimmste gewinnt. */
export function zusammen(a: Stundenfolge, b: Stundenfolge): Stundenfolge {
  return {
    meldungen: [...a.meldungen, ...b.meldungen],
    tot: a.tot || b.tot,
    einschlafen: a.einschlafen || b.einschlafen,
  };
}

/**
 * `LIGHTCHK` → `SUNSET` — der Tagesanbruch um vier Uhr morgens.
 *
 * ```
 * LIGHTCHK  LDA STUNDE
 *           CMP #22 / BCS LIGHTCHKA     ; ab 22 Uhr Nacht
 *           CMP #4  / BCS LIGHTCHKB     ; 4 bis 21 Uhr Tag
 * LIGHTCHKB ...
 *           JSR SUNSET
 * ```
 *
 * ```
 * SUNSET    LDA CURSES / AND #8
 *           BNE SUNSETX                 ; ein Fluch nimmt den Morgen
 *           LDA MAXWIT / STA MOMWIT     ; die Weisheit ist wieder voll
 *           ...
 *           JSR ARTEFSET                ; und die Artefakte geladen
 * ```
 *
 * Die Routine heißt `SUNSET` und läuft bei Sonnen**aufgang** — ein
 * Überbleibsel aus der Entwicklung, das die Autoren stehenließen.
 */
export const TAGESANBRUCH_STUNDE = 4;
/** `CURSES` Bit 3: Wen dieser Fluch trifft, dem bringt der Morgen nichts. */
export const FLUCH_OHNE_MORGEN = 8;

export function tagesanbruch(held: Charakter): void {
  if (held.stunde !== TAGESANBRUCH_STUNDE) return;
  if ((held.fluch & FLUCH_OHNE_MORGEN) !== 0) return;
  held.wit = held.maxWit;
  ladungenAuffuellen(held);
}

/**
 * Die Schwelle, ab der Sack und Hund dahin sind — `CMP #240`.
 *
 * Beide prüfen dasselbe Zufallsbyte gegen 240, es trifft also in einem
 * von sechzehn Fällen.
 */
export const VERSCHLEISS_AB = 240;

/**
 * `SACKCHK`, jeden Tag — `CLOCKE1 JSR SACKCHK ;TAG`.
 *
 * ```asm
 * SACKCHK    LDA RANDOM
 *            CMP #240
 *            BCC SACKCHKX
 *            LDA SACK
 *            BEQ SACKCHKX
 *            DEC SACK
 *            BNE SACKCHKB
 *            LDX #5
 *            LDA #0
 * SACKCHKA   STA FOOD,X       ; und alles Essen ist hin
 *            DEX
 *            BPL SACKCHKA
 * ```
 *
 * Der Sack reißt also nicht einfach: **mit ihm verdirbt die ganze
 * Nahrung**, alle sechs Plätze von `FOOD` an. Wer ohne Sack reist, kann
 * nichts verlieren — `LDA SACK / BEQ` springt dann gleich hinaus.
 */
export function sackPruefen(
  held: Charakter, zufall: () => number = () => Math.floor(Math.random() * 256),
): boolean {
  if (zufall() < VERSCHLEISS_AB) return false;
  if ((held.waren[SACK] ?? 0) === 0) return false;
  held.waren[SACK] = (held.waren[SACK] ?? 0) - 1;
  if ((held.waren[SACK] ?? 0) > 0) return false;
  // `LDX #5 ... STA FOOD,X`: sechs Plätze, und alle werden geleert.
  for (let i = RATIONEN_VON; i < RATIONEN_VON + 6; i++) held.waren[i] = 0;
  return true;
}

/**
 * `DOGCHK`, jeden Monat — `CLOCKE2 JSR DOGCHK ;MONAT`.
 *
 * ```asm
 * DOGCHK     LDA RANDOM
 *            CMP #240
 *            BCC DOGCHKX
 *            LDA WATCHDOG
 *            BEQ DOGCHKX
 *            DEC WATCHDOG
 * ```
 *
 * Der Wachhund bleibt nicht ewig. Er hält im Schnitt sechzehn Monate,
 * dann ist er fort — und mit ihm der ruhige Schlaf (`ASLEEP`).
 */
export function hundPruefen(
  held: Charakter, zufall: () => number = () => Math.floor(Math.random() * 256),
): boolean {
  if (zufall() < VERSCHLEISS_AB) return false;
  if ((held.waren[WACHHUND] ?? 0) === 0) return false;
  held.waren[WACHHUND] = (held.waren[WACHHUND] ?? 0) - 1;
  return true;
}

/** Nichts ist geschehen — der häufigste Fall, 59 Minuten von 60. */
export const STILL: Stundenfolge =
  { meldungen: [], tot: false, einschlafen: false };

/**
 * **Eine volle Stunde** — `CLOCKE0` mit allen sechs Aufgaben, und danach
 * der Kalender.

 *
 * Hier kommt alles zusammen, was eine Stunde kostet, und **jeder** Weg
 * führt hierher: der Minutentakt der Hauptschleife ebenso wie die sechs
 * Stunden eines Schlafs. Vorher gab es dafür zwei Rechnungen, und die
 * eine kannte die Hälfte der Zähler nicht.
 *
 * Die Reihenfolge ist die des Originals und nicht gleichgültig: `HITREST`
 * steht hinter `PLRHUNGER` und fragt den Hungerzähler, den dieser eben
 * gesenkt hat. Wer in dieser Stunde hungrig geworden ist, erholt sich
 * also nicht mehr.
 *
 * Was dabei herauskommt, muß der Aufrufer auswerten: Meldungen, der Tod
 * vor Entkräftung und der Zusammenbruch vor Müdigkeit, der sechs Stunden
 * Schlaf vorführt und dafür den Bildschirm braucht.
 */
export function stunde(
  held: Charakter,
  zufall: () => number = () => Math.floor(Math.random() * 256),
): Stundenfolge {
  let folge = muedigkeit(held);                      // PLRSLEEP
  folge = zusammen(folge, hunger(held));             // PLRHUNGER
  staerketrankAblaufen(held);                        // PLRTSTR
  regeneration(held);                                // HITREST
  folge = zusammen(folge, krankheit(held));          // PLRSICK
  // `CLOCKE0` ruft `SPELLSOFF` als letzte seiner sechs Aufgaben: Keine
  // Spruchwirkung übersteht den Stundenschlag.
  spruecheAus(held);
  if (++held.stunde < 24) {
    tagesanbruch(held);
    return folge;
  }
  held.stunde = 0;
  if (++held.tag <= 31) { sackPruefen(held, zufall); return folge; }
  held.tag = 1;
  sackPruefen(held, zufall);
  if (++held.monat <= 12) { hundPruefen(held, zufall); return folge; }
  held.monat = 1;
  hundPruefen(held, zufall);
  held.jahr++;
  held.alter++;                     // Alterung einmal je Spieljahr
  return folge;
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

/**
 * `LDA #245 / STA SLEEPCTR` — **der Schlaf sperrt sich selbst.**
 *
 * 245 ist −11, und die sechs Stunden der Schleife zählen auf −17 herunter,
 * treffen also weder die Warnschwelle −1 noch die Zusammenbruchschwelle −6
 * (beides sind exakte Vergleiche, siehe `muedigkeit`). Ohne diesen Griff
 * löste der Schlaf im Schlaf den nächsten Zusammenbruch aus.
 */
export const SCHLAF_SPERRE = -11;

/**
 * Der Schlaf, Stunde für Stunde — als Generator, damit die Darstellung
 * dazwischenkommen kann.
 *
 * Das Original führt den Schlaf vor: Es wartet je Stunde eine Weile
 * (`LTIMER`), zeigt das Schlafsprite und läßt die Uhr weiterlaufen.
 * Wer nur das Ergebnis will — die Taverne, die Tests —, nimmt
 * `schlafen` unten; wer ihn zeigen will, tritt hier Stunde um Stunde
 * weiter. **Gerechnet wird nur hier**, damit es nicht wieder zwei
 * Rechnungen gibt.
 */
export function* schlafgang(
  held: Charakter,
  zufall: () => number = () => Math.floor(Math.random() * 256),
): Generator<number, Stundenfolge, undefined> {
  held.schlaf = SCHLAF_SPERRE;
  let folge = STILL;
  // `JSR CLOCKEXE` mit X = 0, Y = 1 je Durchlauf: **eine volle Stunde**,
  // mit Hunger, Krankheit, Erholung und dem Ende der Sprüche. Sechs
  // Stunden Schlaf kosten also sechs Stunden Vorrat.
  for (let i = 0; i < SCHLAF_STUNDEN; i++) {
    yield i;
    folge = zusammen(folge, stunde(held, zufall));
  }
  held.schlaf = (held.waren[AUSDAUER] ?? 0) > 0
    ? SCHLAF_ZAEHLER * 2 : SCHLAF_ZAEHLER;
  // `LDA HUNGERCTR / BMI ASLEEPH`: Nur ein **negativer** Zähler verhindert
  // die Erholung. Bei null ist man hungrig, aber noch nicht geschwächt.
  if (held.hunger >= 0 && held.krankheit === 0) {
    held.tre = Math.min(held.tre + SCHLAF_HEILUNG, held.maxTre);
  }
  // Was der Schlaf an Meldungen angesammelt hat, geht den Schläfer nichts
  // an: Er wacht auf und sieht das Ergebnis. Nur der Tod zählt.
  return { meldungen: [], tot: folge.tot, einschlafen: false };
}

/** Derselbe Schlaf, in einem Zug — für die Taverne und die Tests. */
export function schlafen(
  held: Charakter,
  zufall: () => number = () => Math.floor(Math.random() * 256),
): Stundenfolge {
  const gang = schlafgang(held, zufall);
  let schritt = gang.next();
  while (!schritt.done) schritt = gang.next();
  return schritt.value;
}

/**
 * **Wie lange eine Schlafstunde dauert, in Echtzeit.**
 *
 * ```
 * ASLEEPA   LDA #1
 *           JSR LTIMER
 *           JSR JOYSTICK
 *           DEC FOUNDVAR
 *           BNE ASLEEPA
 * ```
 *
 * `LTIMER` mit A = 1 lädt Timer A von CIA 1 mit `$FFFF` und läßt Timer B
 * einen einzigen Unterlauf zählen: 65.536 Takte, bei 985.248 Hz rund
 * **66,5 ms**. `FOUNDVAR` steht auf 40 — oder auf **4**, wenn ein
 * Wachhund dabei ist.
 *
 * Eine Schlafstunde dauert also 2,7 Sekunden, mit Hund 0,27 — während
 * eine wache Spielstunde 60 × `SPIELMINUTE_MS` braucht, also fast eine
 * halbe Minute. Im Schlaf läuft die Zeit elfmal schneller.
 */
export const SCHLAFTAKT_MS = 65536 / 985248 * 1000;
export const TAKTE_JE_STUNDE = 40;
export const TAKTE_MIT_HUND = 4;

export function schlafstunde(mitHund: boolean): number {
  return (mitHund ? TAKTE_MIT_HUND : TAKTE_JE_STUNDE) * SCHLAFTAKT_MS;
}
