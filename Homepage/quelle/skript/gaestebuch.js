/**
 * Das Gästebuch im Browser.
 *
 * Die Seite selbst ist statisch. Von hier aus holt sie die
 * freigegebenen Einträge und schickt neue an `gaestebuch.php`
 * (E-031). Geprüft wird alles noch einmal dort — was hier steht,
 * ist Bequemlichkeit, kein Schutz.
 */
(function () {
  "use strict";

  const WOHIN = "gaestebuch.php";
  const liste = document.getElementById("eintraege");
  const formular = document.getElementById("gaestebuchform");
  if (!liste || !formular) return;

  const meldung = document.getElementById("formularmeldung");
  const knopf = formular.querySelector("button[type=submit]");

  /** Ein Datum, wie man es hierzulande schreibt. */
  function datum(iso) {
    const d = new Date(iso);
    if (isNaN(d)) return "";
    return d.toLocaleDateString("de-DE",
      { day: "2-digit", month: "long", year: "numeric" });
  }

  /** Text einsetzen, ohne daß daraus Auszeichnung werden kann. */
  function absaetze(text) {
    const stueck = document.createDocumentFragment();
    for (const zeile of String(text).split(/\n{2,}/)) {
      const p = document.createElement("p");
      p.textContent = zeile;         // niemals innerHTML: das ist fremder Text
      stueck.appendChild(p);
    }
    return stueck;
  }

  /** Die Einträge zeichnen, neueste zuerst. */
  function zeichnen(eintraege) {
    liste.textContent = "";
    if (!eintraege.length) {
      const leer = document.createElement("p");
      leer.className = "nocheinleer";
      leer.textContent = "Noch hat niemand etwas geschrieben. "
        + "Der erste Eintrag wäre Ihrer.";
      liste.appendChild(leer);
      return;
    }
    const zaehler = document.getElementById("eintragszahl");
    if (zaehler) {
      zaehler.textContent = eintraege.length === 1
        ? "Ein Eintrag" : eintraege.length + " Einträge";
    }
    for (const e of eintraege.slice().reverse()) {
      const kasten = document.createElement("article");
      kasten.className = "eintrag";

      const kopf = document.createElement("h3");
      kopf.textContent = e.name || "Ohne Namen";
      if (e.ort) {
        const ort = document.createElement("span");
        ort.className = "ort";
        ort.textContent = e.ort;
        kopf.appendChild(ort);
      }
      kasten.appendChild(kopf);

      const wann = document.createElement("time");
      wann.className = "wann";
      wann.dateTime = e.wann || "";
      wann.textContent = datum(e.wann);
      kasten.appendChild(wann);

      const text = document.createElement("div");
      text.className = "eintragstext";
      text.appendChild(absaetze(e.text || ""));
      kasten.appendChild(text);

      liste.appendChild(kasten);
    }
  }

  /** Die Einträge holen. */
  async function laden() {
    try {
      const antwort = await fetch(WOHIN, { headers: { Accept: "application/json" } });
      if (!antwort.ok) throw new Error("HTTP " + antwort.status);
      zeichnen(await antwort.json());
    } catch (fehler) {
      liste.textContent = "";
      const p = document.createElement("p");
      p.className = "nocheinleer";
      p.textContent = "Die Einträge ließen sich gerade nicht laden.";
      liste.appendChild(p);
    }
  }

  /**
   * Das Ticket für die Zeitfalle holen.
   *
   * Es ist auf dem Server signiert — darum kann es niemand selbst
   * setzen, und die Falle bleibt eine.
   */
  async function ticket() {
    try {
      const antwort = await fetch(WOHIN + "?was=ticket");
      if (!antwort.ok) return;
      const t = await antwort.json();
      formular.elements.zeit.value = t.zeit || "";
      formular.elements.marke.value = t.marke || "";
    } catch (fehler) { /* dann sagt es der Server beim Absenden */ }
  }

  function sagen(text, gut) {
    meldung.textContent = text;
    meldung.className = "formularmeldung " + (gut ? "gut" : "schlecht");
    meldung.hidden = false;
  }

  formular.addEventListener("submit", async function (e) {
    e.preventDefault();
    meldung.hidden = true;
    knopf.disabled = true;
    const vorher = knopf.textContent;
    knopf.textContent = "Wird gesendet …";
    try {
      const antwort = await fetch(WOHIN, {
        method: "POST",
        body: new FormData(formular),
      });
      const ergebnis = await antwort.json().catch(() => ({}));
      if (antwort.ok && ergebnis.gut) {
        formular.reset();
        sagen(ergebnis.hinweis || "Danke!", true);
        await ticket();            // ein frisches für den nächsten Versuch
      } else {
        sagen(ergebnis.fehler || "Das hat nicht geklappt.", false);
      }
    } catch (fehler) {
      sagen("Die Verbindung kam nicht zustande. Bitte später noch einmal.",
            false);
    } finally {
      knopf.disabled = false;
      knopf.textContent = vorher;
    }
  });

  laden();
  ticket();
})();
