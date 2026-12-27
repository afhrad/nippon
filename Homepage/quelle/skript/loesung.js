/** Die Rätselantworten auf der Lösungsseite.
 *
 * Verdeckt sind sie durch den Stil, nicht durch das Skript — wer
 * kein JavaScript hat, sieht sie darum offen daliegen und nicht
 * etwa gar nicht. Das Skript macht nur das Aufdecken bequem.
 */
document.addEventListener("click", (e) => {
  const knopf = e.target.closest(".spoiler");
  if (knopf) knopf.classList.toggle("offen");
});

document.addEventListener("DOMContentLoaded", () => {
  const schalter = document.getElementById("alleAntworten");
  if (!schalter) return;
  const antworten = document.querySelectorAll(".spoiler");
  schalter.textContent = `Alle ${antworten.length} Antworten zeigen`;
  schalter.addEventListener("click", () => {
    const zeigen = schalter.dataset.offen !== "ja";
    antworten.forEach((a) => a.classList.toggle("offen", zeigen));
    schalter.dataset.offen = zeigen ? "ja" : "nein";
    schalter.textContent = zeigen
      ? `Alle ${antworten.length} Antworten verdecken`
      : `Alle ${antworten.length} Antworten zeigen`;
  });
});
