import { test } from "node:test";
import assert from "node:assert/strict";
import { feld } from "../src/halbfeld";
import { held } from "./helfer";
import { ROLLE_SPALTEN } from "../src/rolle";
import {
  DEGUCHI, DURCHDRINGUNG_SCHRITTE, KAJIBORU, KAMBAN, kennt, KEIN_SPRUCH,
  KYOFU, LADEGRENZE, lernen, MOKUTEKI, MOSHA, MUKERU, NAOSU, NIE_HINDURCH,
  SAIMUJI, spruchliste, SPRUCHKOSTEN, SPRUCHNAMEN, spruecheAus, TSURANUKU,
  YUKURI, ZAHLT_SELBST, zaubern, type Zauberlage,
} from "../src/zauber";
import { freigegeben } from "../src/bewegung";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const daten = join(dirname(fileURLToPath(import.meta.url)), "..", "public",
  "daten");
const welt = JSON.parse(readFileSync(join(daten, "welt.json"), "utf8")) as {
  durchdringung: number[]; kacheln: { name: string }[];
};

function lage(ab: Partial<Zauberlage> = {}): Zauberlage {
  return {
    inStadt: false, stadtNr: null, imKampf: false, kachelVoraus: 2,
    durchdringung: welt.durchdringung, ...ab,
  };
}

/** Ein Held, der alle zehn Sprüche kann und reichlich Weisheit hat. */
function magier(wit = 200) {
  const h = held({ wit, maxWit: 200 });
  for (let i = 0; i < 10; i++) lernen(h, i);
  return h;
}

test("Die zehn Spruchnamen stehen in der Reihenfolge von SPELLIST", () => {
  assert.equal(SPRUCHNAMEN.length, 10);
  assert.equal(SPRUCHNAMEN[0], "SAIMUJI");
  assert.equal(SPRUCHNAMEN[9], "DEGUCHI");
  for (const n of SPRUCHNAMEN) {
    assert.ok(n.length <= ROLLE_SPALTEN, `"${n}" passt in die Rolle`);
  }
});

test("ICON9DAT: drei Sprueche rechnen selbst ab", () => {
  assert.deepEqual([...SPRUCHKOSTEN], [10, 255, 255, 10, 5, 255, 2, 15, 5, 10]);
  for (const nr of [YUKURI, KAJIBORU, TSURANUKU]) {
    assert.equal(SPRUCHKOSTEN[nr], ZAHLT_SELBST, `Spruch ${nr}`);
  }
});

test("Das Spruchbuch fuehrt nur, was man kann", () => {
  const h = held();
  assert.deepEqual(spruchliste(h).eintraege, [], "am Anfang keiner");
  lernen(h, NAOSU);
  lernen(h, DEGUCHI);
  const l = spruchliste(h);
  assert.deepEqual(l.eintraege, ["NAOSU", "DEGUCHI"]);
  assert.deepEqual(l.nummern, [NAOSU, DEGUCHI]);
  assert.ok(kennt(h, NAOSU) && !kennt(h, SAIMUJI));
});

test("Ohne gewaehlten Spruch geschieht nichts", () => {
  const h = magier();
  h.spruch = KEIN_SPRUCH;
  assert.equal(zaubern(h, lage()).gelungen, false);
  assert.equal(h.wit, 200, "und es kostet auch nichts");
});

test("Einen Spruch, den man nicht kann, wirkt man nicht", () => {
  const h = held({ wit: 200 });
  h.spruch = NAOSU;                       // gewaehlt, aber nicht gelernt
  assert.equal(zaubern(h, lage()).gelungen, false);
  assert.equal(h.wit, 200);
});

test("Wer zu schwach ist, zahlt nichts", () => {
  const h = magier(4);
  h.spruch = KAMBAN;                      // kostet 10
  const f = zaubern(h, lage());
  assert.equal(f.gelungen, false);
  assert.deepEqual(f.text, ["IHR SEID ZU SCHWACH"]);
  assert.equal(h.wit, 4, "die Weisheit bleibt");
});

test("NAOSU heilt vier Werte um vier bis elf", () => {
  const h = magier();
  h.str = 1; h.bew = 1; h.ges = 1; h.tre = 1;
  h.maxStr = 99; h.maxBew = 99; h.maxGes = 99; h.maxTre = 99;
  h.spruch = NAOSU;
  // RANDOM = 0 -> (0 & 7) + 4 = 4
  assert.equal(zaubern(h, lage({ wuerfel: () => 0 })).gelungen, true);
  assert.deepEqual([h.str, h.bew, h.ges, h.tre], [5, 5, 5, 5]);
  assert.equal(h.wit, 195, "fuenf Punkte");

  const g = magier();
  g.str = 1; g.maxStr = 99; g.spruch = NAOSU;
  zaubern(g, lage({ wuerfel: () => 255 }));   // (255 & 7) + 4 = 11
  assert.equal(g.str, 12);
});

test("NAOSU hebt niemanden ueber seinen Hoechstwert", () => {
  const h = magier();
  h.str = 23; h.maxStr = 24;
  h.spruch = NAOSU;
  zaubern(h, lage({ wuerfel: () => 255 }));
  assert.equal(h.str, 24);
});

test("YUKURI kostet eine Weisheit je Stunde", () => {
  const h = magier(50);
  h.spruch = YUKURI;
  h.stunde = 10;
  assert.equal(zaubern(h, lage({ stunden: 6 })).gelungen, true);
  assert.equal(h.stunde, 16);
  assert.equal(h.wit, 44);
});

test("YUKURI mit null Stunden bricht ab", () => {
  const h = magier(50);
  h.spruch = YUKURI;
  assert.equal(zaubern(h, lage({ stunden: 0 })).gelungen, false);
  assert.equal(h.wit, 50);
});

test("KAJIBORU laedt ein Artefakt, aber nur bis fuenf", () => {
  const h = magier();
  h.spruch = KAJIBORU;
  h.artefaktladung[1] = 1;                // Perle von Ki
  assert.equal(zaubern(h, lage({ artefakt: 1 })).gelungen, true);
  assert.equal(h.artefaktladung[1], 2);
  assert.equal(h.wit, 170, "die Perle kostet 30");

  h.artefaktladung[1] = LADEGRENZE;
  const vorher = h.wit;
  zaubern(h, lage({ artefakt: 1 }));
  assert.equal(h.artefaktladung[1], LADEGRENZE, "voll bleibt voll");
  assert.equal(h.wit, vorher - 30, "bezahlt wird trotzdem");
});

test("Die Floete ist das billigste Laden, die Perle das teuerste", () => {
  const h = magier();
  h.spruch = KAJIBORU;
  h.artefaktladung = [0, 0, 0, 0, 0, 0, 0, 0];
  zaubern(h, lage({ artefakt: 2 }));      // Floete
  assert.equal(h.wit, 196);
  zaubern(h, lage({ artefakt: 1 }));      // Perle
  assert.equal(h.wit, 166);
});

test("TSURANUKU: der Preis steht in ZSCASTDAT", () => {
  const h = magier();
  h.spruch = TSURANUKU;
  const berg = welt.kacheln.findIndex((k) => k.name === "Berge");
  assert.equal(welt.durchdringung[berg], 20);
  assert.equal(zaubern(h, lage({ kachelVoraus: berg })).gelungen, true);
  assert.equal(h.wit, 180);
  assert.equal(h.freiKachel, berg);
  assert.equal(h.freiSchritte, DURCHDRINGUNG_SCHRITTE);
});

test("Durch Wasser fuehrt kein Spruch", () => {
  const h = magier();
  h.spruch = TSURANUKU;
  assert.equal(welt.durchdringung[0], NIE_HINDURCH, "Wasser steht auf 255");
  const f = zaubern(h, lage({ kachelVoraus: 0 }));
  assert.equal(f.gelungen, false, "255 ist mehr, als ein Mensch hat");
  assert.equal(h.wit, 200);
});

test("Der Fuji ist das teuerste Hindernis", () => {
  const kosten = welt.durchdringung.filter((k) => k !== NIE_HINDURCH);
  const teuerste = Math.max(...kosten);
  assert.equal(teuerste, 45);
  for (let i = 0; i < 64; i++) {
    if (welt.durchdringung[i] === 45) {
      assert.match(welt.kacheln[i]?.name ?? "", /^Fuji/, `Kachel ${i}`);
    }
  }
});

test("Vier Schritte weit, und nur durch dieselbe Art", () => {
  const h = held();
  h.freiKachel = 1; h.freiSchritte = DURCHDRINGUNG_SCHRITTE;
  for (let i = 0; i < 4; i++) {
    assert.equal(freigegeben(h, 1), true, `Schritt ${i + 1}`);
  }
  assert.equal(freigegeben(h, 1), false, "der fuenfte nicht mehr");
});

test("Ein Schritt auf etwas anderes loescht die Freigabe", () => {
  const h = held();
  h.freiKachel = 1; h.freiSchritte = DURCHDRINGUNG_SCHRITTE;
  assert.equal(freigegeben(h, 3), false, "ein anderes Feld");
  assert.equal(h.freiKachel, 255, "und die Freigabe ist fort");
  assert.equal(freigegeben(h, 1), false, "auch der Berg nicht mehr");
});

test("Das Sperrbit stoert die Freigabe nicht", () => {
  // FREECHK maskiert mit #63, ehe es vergleicht.
  const h = held();
  h.freiKachel = 1; h.freiSchritte = 2;
  assert.equal(freigegeben(h, 1 | 64), true, "gesperrt, aber freigegeben");
});

test("SAIMUJI wirkt nur in der Stadt", () => {
  const h = magier();
  h.spruch = SAIMUJI;
  assert.equal(zaubern(h, lage({ inStadt: false })).gelungen, false);
  const f = zaubern(h, lage({ inStadt: true }));
  assert.equal(f.gelungen, true);
  assert.equal(f.wirkung, "gespraech");
  assert.equal(h.bezaubert, true);
});

test("MUKERU geht weder im Kampf noch in der Stadt", () => {
  const h = magier();
  h.spruch = MUKERU;
  assert.equal(zaubern(h, lage({ imKampf: true })).gelungen, false);
  assert.equal(zaubern(h, lage({ inStadt: true })).gelungen, false);
  assert.equal(zaubern(h, lage()).wirkung, "gegnerWenden");
});

test("DEGUCHI fuehrt aus jeder Stadt - ausser aus Mokuteki", () => {
  const h = magier();
  h.spruch = DEGUCHI;
  assert.equal(zaubern(h, lage({ inStadt: false })).gelungen, false,
    "draussen gibt es nichts zu verlassen");
  assert.equal(zaubern(h, lage({ inStadt: true, stadtNr: MOKUTEKI })).gelungen,
    false, "Mokuteki haelt fest");
  const f = zaubern(h, lage({ inStadt: true, stadtNr: 3 }));
  assert.equal(f.gelungen, true);
  assert.equal(f.wirkung, "verlassen");
});

test("Drei Sprueche setzen die Minute auf null", () => {
  // So haben sie eine ganze Stunde statt eines Restes.
  for (const nr of [KAMBAN, MOSHA, KYOFU]) {
    const h = magier();
    h.spruch = nr;
    h.minute = 59;
    assert.equal(zaubern(h, lage()).gelungen, true, `Spruch ${nr}`);
    assert.equal(h.minute, 0, `Spruch ${nr} setzt die Minute`);
    assert.equal(h.spruchWirkt[nr], 1);
  }
});

test("Der Stundenschlag raeumt die Wirkungen weg", () => {
  const h = magier();
  h.spruchWirkt[KAMBAN] = 1;
  h.spruchWirkt[KYOFU] = 1;
  h.spruchWirkt[MOSHA] = 1;
  h.spruchWirkt[YUKURI] = 1;
  h.spruchWirkt[SAIMUJI] = 1;
  spruecheAus(h);
  assert.deepEqual(h.spruchWirkt.slice(0, 10),
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  // SPELLSOFF ruehrt die Bezauberung nicht an - die loescht ICON3 selbst.
});

test("Die Spruchmeldungen passen in die Rolle", () => {
  for (const z of ["IHR WÄHLT DEN SPRUCH", "ER IST BEREIT",
                   "IHR SEID ZU SCHWACH", "DAS IST NICHT MÖGLICH",
                   "IHR KENNT KEINEN", "WÄHLT ERST EINEN", "HIER WIRKT NICHTS"]) {
    assert.ok(z.length <= ROLLE_SPALTEN, `"${z}" ist ${z.length} Zeichen`);
  }
});

// --- Die übrigen Symbole: ICON6, 10, 11, 13, 14, 16, 19, 20 ---

import {
  goldHeben, GOLDSACK, GOLDSWZ, meditieren, SDOOR, SPERRBIT, schwimmen,
  tuerOeffnen, versteckGelingt, WASSER, WDOOR, ZEITBERGE, zeitbergAn,
} from "../src/handlungen";
import {
  benutzbareListe, benutzen, FEIN_BREITE, GRUNDLADUNG, KRISTALLKUGEL,
  PERLE_VON_KI, STEIN_VON_TOSHI, teleport,
} from "../src/artefakte";
import { tagesanbruch } from "../src/zustaende";

test("Der Goldbeutel traegt zehn bis dreiundsiebzig Stuecke", () => {
  const h = held({ gold: 100 });
  assert.equal(goldHeben(h, GOLDSACK, () => 0).betrag, 10, "RANDOM 0");
  assert.equal(h.gold, 110);
  assert.equal(goldHeben(h, GOLDSACK, () => 255).betrag, 73, "RANDOM 255");
  assert.equal(h.gold, 183);
});

test("Wo kein Beutel liegt, findet man nichts", () => {
  const h = held({ gold: 100 });
  const f = goldHeben(h, 1, () => 128);
  assert.equal(f.gefunden, false);
  assert.deepEqual(f.text, ["HIER IST NICHTS"]);
  assert.equal(h.gold, 100, "und der Beutel kostet auch nichts");
});

test("Der gehobene Beutel wird zu blankem Boden", () => {
  assert.equal(GOLDSWZ, 1, "GOLDSWZ ist die Kachel Land");
});

test("Die Tuer verliert ihre Sperre, nicht ihr Aussehen", () => {
  for (const art of [WDOOR, SDOOR]) {
    const f = tuerOeffnen(art | SPERRBIT, false);
    assert.equal(f.geoeffnet, true, `Kachel ${art}`);
    assert.equal(f.neueKachel, art, "dieselbe Kachel, ohne Sperrbit");
  }
});

test("Wer zu Schiff kommt, macht Wasser aus der Tuer", () => {
  const f = tuerOeffnen(SDOOR | SPERRBIT, true);
  assert.equal(f.neueKachel, WASSER, "eine Dschunke passt durch keine Shoji");
});

test("Was keine Tuer ist, laesst sich nicht oeffnen", () => {
  const f = tuerOeffnen(5 | SPERRBIT, false);
  assert.equal(f.geoeffnet, false);
  assert.deepEqual(f.text, ["DAS IST NICHT MÖGLICH"]);
});

test("Verstecken gelingt in der Haelfte der Faelle", () => {
  assert.equal(versteckGelingt(() => 255), true, "Bit 7 gesetzt");
  assert.equal(versteckGelingt(() => 127), false, "Bit 7 frei");
  // Ueber alle 256 Werte: genau die Haelfte.
  let gelungen = 0;
  for (let i = 0; i < 256; i++) if (versteckGelingt(() => i)) gelungen++;
  assert.equal(gelungen, 128);
});

test("Schwimmen ist Durchdringung ohne Ende", () => {
  const h = held();
  schwimmen(h);
  assert.equal(h.freiKachel, WASSER);
  assert.equal(h.freiSchritte, 255);
});

test("Nur vier Artefakte stehen unter Benutzen", () => {
  const h = held({ artefakte: 0x3FF });       // alle zehn
  assert.equal(benutzbareListe(h).eintraege.length, 4);
  assert.deepEqual(benutzbareListe(h).nummern, [0, 1, 2, 3]);
});

test("Benutzen kostet eine Ladung, und ohne geht es nicht", () => {
  const h = held({ artefakte: 0x3FF });
  h.artefaktladung = [...GRUNDLADUNG];
  const f = benutzen(h, STEIN_VON_TOSHI);
  assert.equal(f.gelungen, true);
  assert.equal(f.wirkung, "hellsicht");
  assert.equal(h.artefaktladung[STEIN_VON_TOSHI], 4, "von fuenf auf vier");

  h.artefaktladung[PERLE_VON_KI] = 0;
  const leer = benutzen(h, PERLE_VON_KI);
  assert.equal(leer.gelungen, false);
  assert.deepEqual(leer.text, ["DAS ARTEFAKT IST", "OHNE ENERGIE"]);
});

test("Der Tagesanbruch fuellt auf, nimmt aber nichts weg", () => {
  const h = held({ wit: 1, maxWit: 24, stunde: 4 });
  h.artefaktladung = [0, 0, 0, 0, 0, 0, 0, 0];
  h.artefaktladung[2] = 99;                   // mit Kajiboru hochgetrieben
  tagesanbruch(h);
  assert.equal(h.wit, 24, "die Weisheit ist voll");
  assert.deepEqual(h.artefaktladung.slice(0, 2), [5, 1]);
  assert.equal(h.artefaktladung[2], 99, "was darueber liegt, bleibt");
});

test("Um drei Uhr ist noch kein Morgen", () => {
  const h = held({ wit: 1, maxWit: 24, stunde: 3 });
  tagesanbruch(h);
  assert.equal(h.wit, 1);
});

test("Ein Fluch nimmt den Morgen", () => {
  const h = held({ wit: 1, maxWit: 24, stunde: 4, fluch: 8 });
  tagesanbruch(h);
  assert.equal(h.wit, 1, "CURSES Bit 3 haelt SUNSET auf");
});

test("Der Teleport zaehlt in halben Kacheln", () => {
  const h = held({ artefakte: 1 << KRISTALLKUGEL });
  h.artefaktladung[KRISTALLKUGEL] = 3;
  const f = teleport(h, 200, 400);
  assert.equal(f.gelungen, true);
  assert.deepEqual([feld(h.halbSpalte), feld(h.halbZeile)], [100, 200]);
  assert.equal(h.artefaktladung[KRISTALLKUGEL], 2);
});

test("Wer ueber den Rand zielt, landet bei null", () => {
  const h = held({ artefakte: 1 << KRISTALLKUGEL });
  h.artefaktladung[KRISTALLKUGEL] = 3;
  teleport(h, FEIN_BREITE, 100);
  assert.equal(feld(h.halbSpalte), 0, "ICON11H setzt auf null, es weist nicht ab");
  assert.equal(feld(h.halbZeile), 50);
});

/** `DP` aus `Editor1b/citypos`, halbiert — wie in welt.json. */
const BERGORTE = [
  { spalte: 271 >> 1, zeile: 306 >> 1 }, { spalte: 43 >> 1, zeile: 458 >> 1 },
  { spalte: 131 >> 1, zeile: 572 >> 1 }, { spalte: 499 >> 1, zeile: 636 >> 1 },
  { spalte: 161 >> 1, zeile: 878 >> 1 }, { spalte: 207 >> 1, zeile: 1012 >> 1 },
];

test("Die sechs Zeitberge liegen, wo die Autorentabelle sagt", () => {
  assert.equal(ZEITBERGE.length, 6);
  assert.equal(zeitbergAn(BERGORTE, 271 >> 1, 306 >> 1), 0, "Dungeon of Swamp");
  assert.equal(zeitbergAn(BERGORTE, 207 >> 1, 1012 >> 1), 5, "Dungeon of Fire");
  assert.equal(zeitbergAn(BERGORTE, 10, 10), null);
});

test("Ein Zeitberg laesst sich nur an seinem Tag weihen", () => {
  const { spalte: sp, zeile: ze } = BERGORTE[0]!;   // 24.12.560

  const falsch = held({ tag: 24, monat: 12, jahr: 1000 });
  assert.equal(meditieren(falsch, BERGORTE, sp, ze).art, "falscheZeit");
  assert.equal(falsch.berge, 0);

  const richtig = held({ tag: 24, monat: 12, jahr: 560 });
  const f = meditieren(richtig, BERGORTE, sp, ze);
  assert.equal(f.art, "geweiht");
  assert.equal(richtig.berge, 1, "Bit 0 steht");
  assert.equal(meditieren(richtig, BERGORTE, sp, ze).art, "schonGeweiht");
});

test("Wo kein Berg ist, betet man nur", () => {
  const f = meditieren(held(), BERGORTE, 5, 5);
  assert.equal(f.art, "gebet");
  assert.deepEqual(f.text, ["IHR BETET ..."]);
});

test("Alle sechs Berge ergeben MOUNTAINS AND 63 = 63", () => {
  let berge = 0;
  for (let i = 0; i < 6; i++) berge |= 1 << i;
  assert.equal(berge & 63, 63, "eine der beiden Schlussbedingungen");
});

test("Die neuen Meldungen passen in die Rolle", () => {
  const alle = ["HIER IST NICHTS", "WERT DES SCHATZES:", "IHR VERSUCHT EUCH",
    "ZU VERSTECKEN", "IHR SCHWIMMT", "INFRAVISION AN", "INFRAVISION AUS",
    "WÄHLE ARTEFAKT", "DAS ARTEFAKT IST", "OHNE ENERGIE", "IHR SEHT WEIT",
    "DIE FEINDE WEICHEN", "IHR BETET ...", "IHR SEID AM RICHTIGEN",
    "ORT ZUR FALSCHEN ZEIT", "IHR WEIHT DEN BERG -", "IM TIEFSTEN SÜDEN BE-",
    "GINNT EIN SPROSS DES", "LEBENSBAUMES WIEDER"];
  for (const z of alle) {
    assert.ok(z.length <= ROLLE_SPALTEN, `"${z}" ist ${z.length} Zeichen`);
  }
});
