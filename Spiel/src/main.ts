import { Anzeige, bildLaden } from "./bild";
import { schritt } from "./bewegung";
import { Welt } from "./welt";
import type { Charakter, Richtung } from "./typen";

const SCHRITT_MS = 140;

const TASTEN: Record<string, Richtung> = {
  ArrowUp: "oben", ArrowDown: "unten", ArrowLeft: "links", ArrowRight: "rechts",
  w: "oben", s: "unten", a: "links", d: "rechts",
};

async function start(): Promise<void> {
  const leinwand = document.querySelector<HTMLCanvasElement>("#bild");
  if (!leinwand) throw new Error("Zeichenfläche fehlt");

  const [welt, kacheln, figur, symbole] = await Promise.all([
    Welt.laden(),
    bildLaden("daten/kacheln.png"),
    bildLaden("daten/figur.png"),
    bildLaden("daten/symbole.png"),
  ]);
  const anzeige = new Anzeige(leinwand, kacheln, figur, symbole);

  const s = welt.daten.start;
  const held: Charakter = {
    spalte: s.spalte, zeile: s.zeile, blick: "unten",
    str: s.str, bew: s.bew, ges: s.ges, tre: s.tre, wit: s.wit,
    gold: s.gold, alter: s.alter,
    minute: 0, stunde: s.stunde, tag: s.tag, monat: s.monat, jahr: s.jahr,
  };

  let gewaehlt = 1;                       // „Gehen"
  let meldung = `IHR BETRETET ${welt.kachelname(held.spalte, held.zeile).toUpperCase()}`;
  const gedrueckt = new Set<Richtung>();
  let letzterSchritt = 0;

  addEventListener("keydown", (e) => {
    const r = TASTEN[e.key];
    if (r) { gedrueckt.add(r); e.preventDefault(); return; }
    if (e.key >= "1" && e.key <= "9") {
      gewaehlt = Number(e.key) - 1;
      meldung = welt.daten.symbole[gewaehlt]?.toUpperCase() ?? "";
    }
  });
  addEventListener("keyup", (e) => {
    const r = TASTEN[e.key];
    if (r) gedrueckt.delete(r);
  });
  leinwand.addEventListener("pointerdown", (e) => {
    const nr = anzeige.symbolAnPunkt(e.clientX, e.clientY);
    if (nr >= 0) {
      gewaehlt = nr;
      meldung = welt.daten.symbole[nr]?.toUpperCase() ?? "";
    }
  });

  function bild(jetzt: number): void {
    const richtung = [...gedrueckt].at(-1);
    if (richtung && jetzt - letzterSchritt >= SCHRITT_MS) {
      letzterSchritt = jetzt;
      meldung = schritt(welt, held, richtung).meldung;
    }
    anzeige.zeichne(welt, held, gewaehlt, meldung);
    requestAnimationFrame(bild);
  }
  requestAnimationFrame(bild);
}

start().catch((fehler: unknown) => {
  document.body.textContent = `Fehler beim Start: ${String(fehler)}`;
});
