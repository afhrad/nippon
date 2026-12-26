/**
 * Die zehn Zaubersprüche — `ICON8`, `ICON9` und `SPELL0` bis `SPELL9`
 * aus ICONS.asm.
 *
 * Zaubern geht in zwei Schritten, und das ist kein Umweg, sondern Absicht:
 * `ICON8` („Spruch wählen“) legt den Spruch in `MOMSPELL`, `ICON9`
 * („Zaubern“) führt den dort liegenden aus. Wer im Kampf steht, hat den
 * Spruch längst gewählt und braucht nur noch einen Druck.
 *
 * Voraussetzung für beides ist das **Spruchbuch** (Artefakt 8): `ICONCHKB`
 * prüft dessen Bit, ehe es Symbol 7 freigibt, und ohne das Buch verfällt
 * jede gefundene Schriftrolle ungelesen (`ICON17B`).
 */
import type { Charakter } from "./typen";

/** `SPELLIST` in TEXTE.asm, in der Schreibung des Spiels. */
export const SPRUCHNAMEN = [
  "SAIMUJI", "YUKURI", "KAJIBORU", "KAMBAN", "NAOSU",
  "TSURANUKU", "MUKERU", "MOSHA", "KYOFU", "DEGUCHI",
] as const;

export const SPRUCHZAHL = SPRUCHNAMEN.length;

/**
 * `ICON9DAT DAT 10,255,255,10,5,255,2,15,5,10` — was ein Spruch an
 * Weisheit kostet.
 *
 * **255 heißt nicht „sehr teuer“, sondern „rechnet selbst ab“.** `ICON9`
 * prüft `BMI ICON9A` und überspringt den Abzug; die drei Sprüche mit
 * diesem Wert bestimmen ihren Preis erst, wenn sie wissen, worauf sie
 * angewandt werden: *Yukuri* nach Stunden, *Kajiboru* nach Artefakt,
 * *Tsuranuku* nach der Kachel, durch die man will.
 */
export const SPRUCHKOSTEN = [10, 255, 255, 10, 5, 255, 2, 15, 5, 10] as const;
export const ZAHLT_SELBST = 255;

/** Die Nummern, bei ihrem Namen genannt. */
export const SAIMUJI = 0;    // Bezaubern
export const YUKURI = 1;     // Zeit
export const KAJIBORU = 2;   // Artefakt laden
export const KAMBAN = 3;     // Schild
export const NAOSU = 4;      // Heilen
export const TSURANUKU = 5;  // Durchdringen
export const MUKERU = 6;     // Wenden
export const MOSHA = 7;      // Spiegelbild
export const KYOFU = 8;      // Furcht
export const DEGUCHI = 9;    // Hinaus

/** `CALCABI`-Indizes: 0 STR, 1 BEW, 2 GES, 3 TRE, 4 WIT. */
export const WIT = 4;

/**
 * `MOMSPELL` steht auf 255, solange keiner gewählt ist — `ICON9 LDX
 * MOMSPELL / BMI ICON8X` tut dann schlicht nichts.
 */
export const KEIN_SPRUCH = 255;

/** Hat die Figur diesen Spruch? `SPELLS` ist ein Bitfeld über zwei Byte. */
export function kennt(held: Charakter, nr: number): boolean {
  return (held.sprueche & (1 << nr)) !== 0;
}

/** Einen Spruch ins Buch schreiben — `ICON17B`. */
export function lernen(held: Charakter, nr: number): void {
  held.sprueche |= 1 << nr;
}

/** Die Namen der bekannten Sprüche, mit ihren Nummern. */
export function spruchliste(held: Charakter): {
  eintraege: string[]; nummern: number[];
} {
  const eintraege: string[] = [];
  const nummern: number[] = [];
  for (let nr = 0; nr < SPRUCHZAHL; nr++) {
    if (!kennt(held, nr)) continue;
    eintraege.push(SPRUCHNAMEN[nr] ?? "");
    nummern.push(nr);
  }
  return { eintraege, nummern };
}

/** `ICON8TXT` Stück 1 und 2, die den gewählten Namen einrahmen. */
export const SPRUCH_GEWAEHLT = "IHR WÄHLT DEN SPRUCH";
export const SPRUCH_BEREIT = "ER IST BEREIT";
/** `ICON9TXT` — es langt nicht. */
export const ZU_SCHWACH = "IHR SEID ZU SCHWACH";
/** `NTEXTTXT` Stück 0, der Allzweckeinwand. */
export const NICHT_MOEGLICH = "DAS IST NICHT MÖGLICH";
/** Eigene Zutaten, wo das Original schweigt. */
export const NOCH_KEINE = "IHR KENNT KEINEN";
export const KEIN_GEWAEHLT = "WÄHLT ERST EINEN";
export const WIEVIELE_STUNDEN = "STUNDEN :";
export const WELCHES_ARTEFAKT = "WELCHES ARTEFAKT";
export const NOCH_OHNE_KAMPF = "HIER WIRKT NICHTS";
/** `ARTEFLIST`, die ersten vier — die einzigen mit Ladung und Menü. */
export const ARTEFAKTNAMEN = [
  "DER STEIN VON TOSHI", "DIE PERLE VON KI", "DIE FLÖTE",
  "DER SPIEGEL DER ERDE", "DREI RÄDER AUS STEIN", "DAS AMULET VON HI",
  "DER RING VON IGAKU", "DIE KRISTALLKUGEL", "DAS SPRUCHBUCH",
  "EINE INSCHRIFT",
] as const;

/** Wo und wie gezaubert wird — alles, was die Sprüche abfragen. */
export interface Zauberlage {
  /** `MAPFLG`: in einer Stadt? */
  inStadt: boolean;
  /** `CITYNR` — Mokuteki (38) läßt niemanden heraus. */
  stadtNr: number | null;
  /** `ATTACKFLG` */
  imKampf: boolean;
  /** Die Kachel vor der Figur, für `TSURANUKU`. */
  kachelVoraus: number;
  /** `ZSCASTDAT`, 64 Werte. */
  durchdringung: readonly number[];
  /** Für `YUKURI`: wieviele Stunden, 0 bricht ab. */
  stunden?: number;
  /** Für `KAJIBORU`: welches Artefakt, 0 bis 3. */
  artefakt?: number;
  /** Zufall in 0…255, für `NAOSU`. */
  wuerfel?: () => number;
}

export interface Zauberfolge {
  gelungen: boolean;
  text: string[];
  /** Was der Aufrufer noch tun muß, weil es außerhalb liegt. */
  wirkung?: "gespraech" | "verlassen" | "gegnerWenden" | "spiegel";
}

const MISSLUNGEN: Zauberfolge = { gelungen: false, text: [ZU_SCHWACH] };
const UNMOEGLICH: Zauberfolge = { gelungen: false, text: [NICHT_MOEGLICH] };

/** `SPELL2DAT DAT 10,30,4,10` — was das Laden je Artefakt kostet. */
export const LADEKOSTEN = [10, 30, 4, 10] as const;
/** `CMP #5 / BCS SPELL2X`: mehr nimmt kein Artefakt auf. */
export const LADEGRENZE = 5;
/** `FREECTR = 4` — soviele Schritte hält die Durchdringung. */
export const DURCHDRINGUNG_SCHRITTE = 4;
/** `ZSCASTDAT` trägt 255 für alles, wo es niemals hindurchgeht. */
export const NIE_HINDURCH = 255;

/**
 * Den Preis abziehen — `CALCABI` mit X=4 und gesetztem Carry.
 * Gibt zurück, ob es gelangt hat; bei zu wenig bleibt der Wert, wie er war.
 */
export function weisheitZahlen(held: Charakter, preis: number): boolean {
  if (preis > held.wit) return false;
  held.wit -= preis;
  return true;
}

/**
 * `ICON9` — den gewählten Spruch wirken.
 *
 * Die Reihenfolge ist die des Originals: erst der Preis, dann die Wirkung.
 * Wer nicht zahlen kann, hat nichts ausgerichtet und nichts verloren.
 */
export function zaubern(held: Charakter, lage: Zauberlage): Zauberfolge {
  const nr = held.spruch;
  if (nr === KEIN_SPRUCH || !kennt(held, nr)) return UNMOEGLICH;

  const preis = SPRUCHKOSTEN[nr] ?? ZAHLT_SELBST;
  if (preis !== ZAHLT_SELBST && !weisheitZahlen(held, preis)) return MISSLUNGEN;

  switch (nr) {
    case SAIMUJI: {
      // `SPELL0 LDA MAPFLG / BNE SPELL0A / JMP NORMTEXT`: nur in der Stadt,
      // denn draußen gibt es niemanden zu bezaubern.
      if (!lage.inStadt) return UNMOEGLICH;
      held.bezaubert = true;
      held.spruchWirkt[SAIMUJI] = 1;
      return { gelungen: true, text: [], wirkung: "gespraech" };
    }

    case YUKURI: {
      // `SPELL1`: Stunden eingeben, aufaddieren, **dann** dieselbe Zahl an
      // Weisheit zahlen. Eine Stunde kostet einen Punkt.
      const stunden = lage.stunden ?? 0;
      if (stunden === 0) return { gelungen: false, text: [] };
      if (!weisheitZahlen(held, stunden)) return MISSLUNGEN;
      held.stunde += stunden;
      held.spruchWirkt[YUKURI] = 1;
      return { gelungen: true, text: [] };
    }

    case KAJIBORU: {
      // `SPELL2`: Das Menü zeigt nur die ersten vier Artefakte.
      const a = lage.artefakt ?? -1;
      if (a < 0 || a >= LADEKOSTEN.length) return { gelungen: false, text: [] };
      if (!weisheitZahlen(held, LADEKOSTEN[a] ?? 0)) return MISSLUNGEN;
      const stand = held.artefaktladung[a] ?? 0;
      if (stand < LADEGRENZE) held.artefaktladung[a] = stand + 1;
      return { gelungen: true, text: [] };
    }

    case KAMBAN:
      held.spruchWirkt[KAMBAN] = 1;
      held.minute = 0;
      return { gelungen: true, text: [] };

    case NAOSU: {
      // `SPELL4`: viermal `RANDOM AND #7 / ADC #4` auf die Werte 0 bis 3 —
      // Stärke, Beweglichkeit, Gesundheit und Trefferpunkte, jeder um vier
      // bis elf. Die Weisheit heilt sich nicht selbst.
      const w = lage.wuerfel ?? (() => Math.floor(Math.random() * 256));
      const gabe = (): number => (w() & 7) + 4;
      held.str = Math.min(held.maxStr, held.str + gabe());
      held.bew = Math.min(held.maxBew, held.bew + gabe());
      held.ges = Math.min(held.maxGes, held.ges + gabe());
      held.tre = Math.min(held.maxTre, held.tre + gabe());
      return { gelungen: true, text: [] };
    }

    case TSURANUKU: {
      // `SPELL5`: Der Preis steht in `ZSCASTDAT` und hängt davon ab,
      // wodurch man will — Land 5, Fuji 45, Wasser gar nicht.
      const kosten = lage.durchdringung[lage.kachelVoraus & 63] ?? NIE_HINDURCH;
      if (!weisheitZahlen(held, kosten)) return MISSLUNGEN;
      held.freiKachel = lage.kachelVoraus & 63;
      held.freiSchritte = DURCHDRINGUNG_SCHRITTE;
      return { gelungen: true, text: [] };
    }

    case MUKERU:
      // `SPELL6 LDA ATTACKFLG / ORA MAPFLG / BNE SPELL5C`: weder im Kampf
      // noch in der Stadt.
      if (lage.imKampf || lage.inStadt) return UNMOEGLICH;
      return { gelungen: true, text: [], wirkung: "gegnerWenden" };

    case MOSHA:
      // `SPELL7 LDA MAPFLG / BNE SPELL5C`: draußen.
      if (lage.inStadt) return UNMOEGLICH;
      held.spruchWirkt[MOSHA] = 1;
      held.minute = 0;
      return { gelungen: true, text: [], wirkung: "spiegel" };

    case KYOFU:
      held.spruchWirkt[KYOFU] = 1;
      held.minute = 0;
      return { gelungen: true, text: [] };

    case DEGUCHI: {
      // `SPELL9`: nur aus einer Stadt heraus, und Mokuteki (38) hält fest.
      if (!lage.inStadt) return UNMOEGLICH;
      if (lage.stadtNr === MOKUTEKI) return UNMOEGLICH;
      return { gelungen: true, text: [HINAUS], wirkung: "verlassen" };
    }
  }
  return UNMOEGLICH;
}

/** `CMP #38` — die Stadt am Ende läßt niemanden so einfach gehen. */
export const MOKUTEKI = 38;
/** `SPELL9TXT`, vor dem Stadtnamen. */
export const HINAUS = "IHR VERLASST";

/**
 * `SPELLSOFF` — der Stundenschlag räumt auf.
 *
 * `CLOCKE0` ruft es als letztes seiner sechs Aufgaben, gleich hinter
 * Hunger, Schlaf und Krankheit. Alles, was ein Spruch an Zustand
 * hinterläßt, hält also **höchstens bis zur vollen Stunde** — darum
 * setzen *Kamban*, *Mosha* und *Kyofu* `MINUTE` auf null: So haben sie
 * eine ganze Stunde statt eines Restes.
 *
 * Nicht zurückgesetzt wird die Bezauberung: Die löscht `ICON3` selbst,
 * sobald das Gespräch vorbei ist.
 */
export function spruecheAus(held: Charakter): void {
  held.spruchWirkt[KYOFU] = 0;
  held.spruchWirkt[YUKURI] = 0;
  held.spruchWirkt[KAMBAN] = 0;
  held.spruchWirkt[MOSHA] = 0;
}
