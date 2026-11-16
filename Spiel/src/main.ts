import { Anzeige, bildLaden, umbrechen, type Szene } from "./bild";
import { schritt } from "./bewegung";
import { ansprechen, inReichweite, TONFAELLE } from "./gespraech";
import { Bytekarte } from "./karte";
import { Staedte, type Person, type Stadtdaten } from "./stadt";
import type { Charakter, Richtung, Weltdaten } from "./typen";

const SCHRITT_MS = 140;

const TASTEN: Record<string, Richtung> = {
  ArrowUp: "oben", ArrowDown: "unten", ArrowLeft: "links", ArrowRight: "rechts",
  w: "oben", s: "unten", a: "links", d: "rechts",
};

type Ort =
  | { art: "welt" }
  | { art: "stadt"; stadt: Stadtdaten; karte: Bytekarte; personen: Person[] };

type Einblendung =
  | { art: "keine" }
  | { art: "tonwahl"; person: Person }
  | { art: "text"; titel: string; zeilen: string[] };

async function start(): Promise<void> {
  const leinwand = document.querySelector<HTMLCanvasElement>("#bild");
  if (!leinwand) throw new Error("Zeichenfläche fehlt");

  const [weltdaten, weltbytes, staedte, kacheln, stadtkacheln, figur, symbole, gestalten] =
    await Promise.all([
      fetch("daten/welt.json").then((a) => a.json() as Promise<Weltdaten>),
      fetch("daten/weltkarte.bin").then((a) => a.arrayBuffer()),
      Staedte.laden(),
      bildLaden("daten/kacheln.png"),
      bildLaden("daten/stadtkacheln.png"),
      bildLaden("daten/figur.png"),
      bildLaden("daten/symbole.png"),
      bildLaden("daten/gestalten.png"),
    ]);

  const weltkarte = new Bytekarte(
    new Uint8Array(weltbytes), weltdaten.breite, weltdaten.hoehe,
    weltdaten.kacheln.map((k) => k.name),
  );
  const anzeige = new Anzeige(leinwand, figur, symbole, gestalten, staedte);

  const s = weltdaten.start;
  const held: Charakter = {
    spalte: s.spalte, zeile: s.zeile, blick: "unten",
    str: s.str, bew: s.bew, ges: s.ges, tre: s.tre, wit: s.wit,
    gold: s.gold, alter: s.alter,
    minute: 0, stunde: s.stunde, tag: s.tag, monat: s.monat, jahr: s.jahr,
  };
  /** Position auf der Weltkarte, solange wir in einer Stadt sind. */
  let weltplatz = { spalte: s.spalte, zeile: s.zeile };

  let ort: Ort = { art: "welt" };

  // Entwicklungshilfe: ?stadt=<nr> startet unmittelbar in einer Stadt.
  const sofort = new URLSearchParams(location.search).get("stadt");
  let einblendung: Einblendung = { art: "keine" };
  let gewaehlt = 1;
  let meldung = "NIPPON";
  const gedrueckt = new Set<Richtung>();
  let letzterSchritt = 0;

  function karte(): Bytekarte {
    return ort.art === "welt" ? weltkarte : ort.karte;
  }
  function personen(): Person[] {
    return ort.art === "stadt" ? ort.personen : [];
  }

  function betreten(stadt: Stadtdaten): void {
    weltplatz = { spalte: held.spalte, zeile: held.zeile };
    ort = {
      art: "stadt", stadt,
      karte: staedte.karteVon(stadt.nr),
      personen: staedte.personenVon(stadt.nr),
    };
    held.spalte = stadt.startSpalte >> 1;
    held.zeile = stadt.startZeile >> 1;
    meldung = `IHR BETRETET ${stadt.name} — ${stadt.region}`;
  }

  function verlassen(): void {
    if (ort.art !== "stadt") return;
    meldung = `IHR VERLASST ${ort.stadt.name}`;
    ort = { art: "welt" };
    held.spalte = weltplatz.spalte;
    held.zeile = weltplatz.zeile;
  }

  /** Symbol 3: Sprechen. Nur in Städten und nur neben jemandem. */
  function sprechen(): void {
    if (ort.art !== "stadt") {
      meldung = "HIER IST NIEMAND.";
      return;
    }
    const gegenueber = ort.personen.find((p) => inReichweite(p, held.spalte, held.zeile));
    if (!gegenueber) {
      meldung = "HIER IST NIEMAND.";
      return;
    }
    einblendung = { art: "tonwahl", person: gegenueber };
  }

  function tonWaehlen(ton: number): void {
    if (einblendung.art !== "tonwahl") return;
    const person = einblendung.person;
    const ausgang = ansprechen(person, held, ton);
    einblendung = {
      art: "text",
      titel: `${person.name} — ${TONFAELLE[ton]}`,
      zeilen: umbrechen(ausgang.text),
    };
    meldung = ausgang.art === "text" ? person.name : ausgang.text.slice(0, 48);
  }

  addEventListener("keydown", (e) => {
    if (einblendung.art === "tonwahl") {
      if (e.key >= "1" && e.key <= "7") { tonWaehlen(Number(e.key) - 1); e.preventDefault(); }
      else if (e.key === "Escape") einblendung = { art: "keine" };
      return;
    }
    if (einblendung.art === "text") {
      einblendung = { art: "keine" };
      e.preventDefault();
      return;
    }
    const r = TASTEN[e.key];
    if (r) { gedrueckt.add(r); e.preventDefault(); return; }
    if (e.key === "Enter" || e.key === " ") { ausloesen(); e.preventDefault(); return; }
    if (e.key >= "1" && e.key <= "9") {
      gewaehlt = Number(e.key) - 1;
      meldung = weltdaten.symbole[gewaehlt]?.toUpperCase() ?? "";
    }
  });
  addEventListener("keyup", (e) => {
    const r = TASTEN[e.key];
    if (r) gedrueckt.delete(r);
  });
  leinwand.addEventListener("pointerdown", (e) => {
    const nr = anzeige.symbolAnPunkt(e.clientX, e.clientY);
    if (nr < 0) { if (einblendung.art === "text") einblendung = { art: "keine" }; return; }
    gewaehlt = nr;
    ausloesen();
  });

  /** Das gewählte Symbol anwenden. */
  function ausloesen(): void {
    if (gewaehlt === 2) { sprechen(); return; }
    if (ort.art === "welt") {
      const hier = staedte.stadtAn(held.spalte, held.zeile);
      if (hier) { betreten(hier); return; }
    }
    meldung = weltdaten.symbole[gewaehlt]?.toUpperCase() ?? "";
  }

  function gehen(richtung: Richtung): void {
    const k = karte();
    if (ort.art === "stadt") {
      const ziel = { oben: [0, -1], unten: [0, 1], links: [-1, 0], rechts: [1, 0] }[richtung];
      if (k.draussenAn(held.spalte + ziel[0]!, held.zeile + ziel[1]!)) {
        verlassen();
        return;
      }
    }
    const belegt = personen().some((p) =>
      p.spalte === held.spalte + (richtung === "links" ? -1 : richtung === "rechts" ? 1 : 0)
      && p.zeile === held.zeile + (richtung === "oben" ? -1 : richtung === "unten" ? 1 : 0));
    if (belegt) {
      held.blick = richtung;
      meldung = "HIER STEHT JEMAND.";
      return;
    }
    meldung = schritt(k, held, richtung).meldung;
    if (ort.art === "welt") {
      const hier = staedte.stadtAn(held.spalte, held.zeile);
      if (hier) meldung = `${hier.name} — KNOPF ZUM BETRETEN`;
    }
  }

  if (sofort !== null) {
    const nr = Number(sofort);
    const stadt = staedte.alle[nr];
    if (stadt) betreten(stadt);
  }

  function bild(jetzt: number): void {
    const richtung = [...gedrueckt].at(-1);
    if (richtung && einblendung.art === "keine" && jetzt - letzterSchritt >= SCHRITT_MS) {
      letzterSchritt = jetzt;
      gehen(richtung);
    }
    const szene: Szene = {
      karte: karte(),
      kacheln: ort.art === "welt" ? kacheln : stadtkacheln,
      held, personen: personen(), gewaehlt, meldung,
    };
    if (einblendung.art === "tonwahl") {
      szene.einblendung = {
        titel: `${einblendung.person.name} ANSPRECHEN`,
        zeilen: TONFAELLE.map((t, i) => `${i + 1}  ${t}${i === 4 ? "  (10 GOLD)" : ""}`),
      };
    } else if (einblendung.art === "text") {
      szene.einblendung = { titel: einblendung.titel, zeilen: einblendung.zeilen };
    }
    anzeige.zeichne(szene);
    requestAnimationFrame(bild);
  }
  requestAnimationFrame(bild);
}

start().catch((fehler: unknown) => {
  document.body.textContent = `Fehler beim Start: ${String(fehler)}`;
});
