/**
 * Die kleine Umgebungskarte in der Seitenleiste einer Stadtseite.
 *
 * Dieselbe Kachelpyramide wie die große Karte, nur auf die Stadt
 * gezoomt. Gerechnet wird auch hier in Feldern (siehe `karte.js`):
 * Die Welt ist 320 Felder breit und 512 hoch, und `CRS_FELD` läßt die
 * Zeile nach unten zählen, damit Leaflet dieselben Kacheln findet,
 * die auf der Platte liegen.
 *
 * Der Behälter trägt die Kachel als `data-spalte` und `data-zeile` —
 * damit findet die große Karte die Stelle wieder — und die genaue Lage
 * als `data-x` und `data-y`. Die beiden rechnen die **halben Schritte**
 * mit, in denen die Figur geht: Ein zweikacheliges Zeichen steht auf
 * einer ungeraden Halbspalte, und die Marke landet dann auf der Mitte
 * des Bauwerks statt auf einer seiner Hälften.
 */
(function () {
  const behaelter = document.getElementById("umgebung");
  if (!behaelter || typeof L === "undefined") return;

  const SPALTEN = 320;
  const ZEILEN = 512;
  const HOECHSTER_ZOOM = 4;

  const spalte = Number(behaelter.dataset.spalte);
  const zeile = Number(behaelter.dataset.zeile);
  if (!Number.isFinite(spalte) || !Number.isFinite(zeile)) return;
  const x = Number(behaelter.dataset.x);
  const y = Number(behaelter.dataset.y);
  const stelle = [Number.isFinite(y) ? y : zeile + 0.5,
                  Number.isFinite(x) ? x : spalte + 0.5];

  const CRS_FELD = L.Util.extend({}, L.CRS.Simple, {
    transformation: new L.Transformation(1, 0, 1, 0),
  });

  const karte = L.map(behaelter, {
    crs: CRS_FELD,
    minZoom: 2,
    maxZoom: HOECHSTER_ZOOM,
    zoomControl: false,
    attributionControl: false,
    // Eine Karte in der Seitenleiste soll nicht die Seite festhalten,
    // wenn man an ihr vorbeiscrollt.
    scrollWheelZoom: false,
    dragging: true,
    inertia: false,
  });

  const grenzen = L.latLngBounds([0, 0], [ZEILEN, SPALTEN]);
  const pfad = behaelter.dataset.pfad || "../bilder/karte";

  L.tileLayer(pfad + "/{z}/{x}/{y}.png", {
    minZoom: 2,
    maxZoom: HOECHSTER_ZOOM,
    tileSize: 256,
    noWrap: true,
    bounds: grenzen,
  }).addTo(karte);

  karte.setMaxBounds(grenzen.pad(0.05));
  // Auf die Stadtmitte, in voller Auflösung: ein Feld ist dann sechzehn
  // Punkte breit, man erkennt die Küste und die Wege.
  karte.setView(stelle, HOECHSTER_ZOOM);

  L.circleMarker(stelle, {
    radius: 8,
    color: "#7a1018",
    weight: 2,
    fillColor: "#e42a36",
    fillOpacity: 0.95,
  }).addTo(karte).bindTooltip(behaelter.dataset.name || "Hier", {
    direction: "right",
    offset: [8, 0],
    permanent: true,
  });

  // Ein Klick führt auf die große Karte — und zwar auf dieselbe
  // Stelle, nicht auf deren Anfangsansicht. Das Feld steht in der
  // Adresse; die große Karte sucht sich den Marker dazu selbst.
  const gross = (behaelter.dataset.gross || "../karte.html")
                + `?feld=${spalte},${zeile}`;
  L.control.attribution({
    prefix: `<a href="${gross}">Ganze Karte</a>`,
  }).addTo(karte);
})();
