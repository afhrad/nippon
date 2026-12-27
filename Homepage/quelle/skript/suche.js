/**
 * Das Suchfeld über den Personen.
 *
 * 544 Einträge sind zu viele zum Durchblättern, aber zu wenige, um
 * dafür etwas zu laden: Die Liste steht fertig im HTML, jeder Eintrag
 * trägt seine Suchwörter in `data-suche`, und hier werden nur die
 * ausgeblendet, die nicht passen. Ohne JavaScript bleibt die ganze
 * Liste sichtbar — sie ist dann eben ungefiltert, nicht leer.
 */
(function () {
  const feld = document.getElementById("suche");
  const liste = document.getElementById("liste");
  const nichts = document.getElementById("nichts");
  if (!feld || !liste) return;

  const eintraege = [...liste.children].map((el) => ({
    el,
    wort: el.dataset.suche || el.textContent.toLowerCase(),
  }));

  let wartet = 0;
  const filtern = () => {
    const suche = feld.value.trim().toLowerCase();
    let sichtbar = 0;
    for (const { el, wort } of eintraege) {
      const passt = !suche || wort.includes(suche);
      el.hidden = !passt;
      if (passt) sichtbar++;
    }
    if (nichts) nichts.hidden = sichtbar > 0;
  };

  feld.addEventListener("input", () => {
    // Bei 544 Einträgen lohnt ein kurzes Abwarten, damit das Tippen
    // nicht hakt.
    clearTimeout(wartet);
    wartet = setTimeout(filtern, 80);
  });
  feld.addEventListener("search", filtern);
})();
