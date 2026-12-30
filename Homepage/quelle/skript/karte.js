/**
 * Die zoombare Weltkarte von Nippon.
 *
 * Die alte Fassung rechnete in Bildpunkten und setzte dafür eine eigene
 * `crs.transformation` samt `crs.scale`, wie gdal2tiles sie ausgibt.
 * Ihre Kachelpyramide reichte bis Zoom 6, das Skript gab aber Zoom 5
 * als Höchstwert an — und weil Zoom 6 die doppelte Kartenbreite
 * abdeckt, stimmte das Seitenverhältnis nicht mehr.
 *
 * Hier wird stattdessen in **Feldern** gerechnet, also in der Einheit,
 * in der die Karte selbst gemacht ist: 320 Felder breit, 512 hoch.
 * `L.CRS.Simple` skaliert mit 2^zoom, eine 256er Kachel deckt also
 * 256 / 2^zoom Felder ab — genau so, wie `Homepage/werkzeuge/karte.py`
 * sie geschnitten hat. Damit ist nichts mehr umzurechnen: Die
 * Koordinate eines Markers ist die Spalte und Zeile, die auch im
 * Spielstand steht.
 */

/** Die Karte in Feldern — `WELT_SPALTEN`, `WELT_ZEILEN` im Export. */
const SPALTEN = 320;
const ZEILEN = 512;

/** Leaflet rechnet [y, x]; bei uns ist y die Zeile und x die Spalte. */
const punkt = (spalte, zeile) => [zeile, spalte];

/**
 * Ein Bezugssystem, in dem die Zeile nach **unten** zählt.
 *
 * `L.CRS.Simple` läßt die y-Achse nach oben laufen, wie es sich für
 * Breitengrade gehört: seine Transformation ist `(1, 0, -1, 0)`, aus
 * Zeile 512 wird also Bildpunkt −512, und Leaflet sucht dann Kacheln
 * mit negativer Nummer. Eine Spielkarte zählt aber von oben, und die
 * Kacheln auf der Platte heißen 0, 1, 2 … Mit `(1, 0, 1, 0)` stimmt
 * beides überein, und eine Markerkoordinate ist dann unmittelbar die
 * Spalte und Zeile aus dem Spielstand.
 */
/** Die feinste Stufe der Kachelpyramide: ein Feld, sechzehn Punkte. */
const HOECHSTER_ZOOM = 4;

const CRS_FELD = L.Util.extend({}, L.CRS.Simple, {
  transformation: new L.Transformation(1, 0, 1, 0),
});

/** Wohin der Name eines Markers verweist, je Art. */
const ORDNER = {
  stadt: "staedte",
  tor: "teleporter",
  spruch: "sprueche",
};

/** Die Marker, nach Art: Farbe, Beschriftung, Ebene. */
const ARTEN = {
  stadt:    { farbe: "#e8c547", rand: "#6b4e00", gross: true,  titel: "Städte" },
  tor:      { farbe: "#7fb3d5", rand: "#1a4a6b", gross: false, titel: "Tore" },
  zeitberg: { farbe: "#c39bd3", rand: "#5b2c6f", gross: false, titel: "Zeitberge" },
  artefakt: { farbe: "#f0a070", rand: "#7e3200", gross: false, titel: "Artefakte" },
  spruch:   { farbe: "#82e0aa", rand: "#145a32", gross: false, titel: "Zaubersprüche" },
  schaedel: { farbe: "#ecf0f1", rand: "#000000", gross: true,  titel: "Der Schädel" },
  start:    { farbe: "#ec7063", rand: "#641e16", gross: true,  titel: "Startpunkt" },
};

export async function karteAufbauen(behaelter, pfad = "bilder/karte",
                                    fassung = "") {
  // Die Kennzahl hängt an der Markerdatei, sonst hält der Browser
  // seine alte fest — mit Kennungen, die es nicht mehr gibt.
  const antwort = await fetch(
    `${pfad}/marker.json${fassung ? `?v=${fassung}` : ""}`);
  const marker = await antwort.json();

  const karte = L.map(behaelter, {
    crs: CRS_FELD,
    minZoom: 0,
    maxZoom: HOECHSTER_ZOOM,
    zoomControl: true,
    attributionControl: true,
    // Ohne Trägheit bleibt das Ziehen auf dem Raster ruhiger.
    inertia: false,
  });

  // Die Grenzen in Feldern. Leaflet zählt y von oben, die Karte auch,
  // darum ist das hier dieselbe Richtung wie im Spiel.
  const grenzen = L.latLngBounds(punkt(0, 0), punkt(SPALTEN, ZEILEN));

  L.tileLayer(`${pfad}/{z}/{x}/{y}.png`, {
    minZoom: 0,
    maxZoom: HOECHSTER_ZOOM,
    // Eine Kachel ist 256 Punkte groß und deckt bei Zoom 0 genau 256
    // Felder ab. Mehr muss Leaflet nicht wissen.
    tileSize: 256,
    noWrap: true,
    bounds: grenzen,
    attribution: "Nippon &copy; 1986–1988 Thorsten Sommermann, Rüdiger Hoppe",
  }).addTo(karte);

  karte.setMaxBounds(grenzen.pad(0.1));

  // Je Art eine Ebene, damit man sie einzeln ab- und anschalten kann.
  const ebenen = {};
  // Und jeden Marker bei seiner Kennung, um ihn später zu finden.
  const kreise = {};
  for (const [art, eigenschaft] of Object.entries(ARTEN)) {
    ebenen[art] = { gruppe: L.layerGroup(), titel: eigenschaft.titel, anzahl: 0 };
  }

  for (const ort of marker) {
    const art = ARTEN[ort.art];
    const ebene = ebenen[ort.art];
    if (!art || !ebene) continue;
    // Der Marker sitzt genau dort, wo der Spieler steht, wenn er den
    // Ort betritt. `x` und `y` kommen aus `marker.py` und rechnen die
    // **halben Schritte** mit: Ein zweikacheliges Zeichen — Stadt,
    // Burg, Zeittor, Fuji — steht auf einer ungeraden Halbspalte, und
    // die Marke landet damit von selbst auf der Mitte des Bauwerks
    // statt auf einer seiner Hälften.
    const stelle = punkt(ort.x ?? ort.spalte + 0.5,
                         ort.y ?? ort.zeile + 0.5);
    const kreis = L.circleMarker(stelle, {
      radius: art.gross ? 7 : 5,
      color: art.rand,
      weight: 2,
      fillColor: art.farbe,
      fillOpacity: 0.95,
    });
    const wo = `${ort.spalte}/${ort.zeile}`;
    const ordner = ORDNER[ort.art];
    const name = (ort.kennung && ordner)
      ? `<a href="${ordner}/${ort.kennung}.html">${ort.name}</a>`
      : ort.name;
    // Ein Tor sagt im Popup auch, wohin es führt.
    const ziel = ort.zielKennung
      ? `<br>führt nach <a href="staedte/${ort.zielKennung}.html">`
        + `${ort.zielName}</a>`
      : "";
    kreis.bindPopup(
      `<strong>${name}</strong><br><span class="koordinate">${wo}</span>`
      + (ort.region ? `<br>${ort.region}` : "") + ziel,
    );
    // Jeder Marker trägt seinen Namen, nicht nur die großen: sonst
    // bliebe ein Spruch oder Artefakt ein namenloser Punkt.
    kreis.bindTooltip(ort.name, {
      direction: "right",
      offset: [art.gross ? 8 : 6, 0],
      className: art.gross ? "" : "klein",
    });
    // Ein Tor und seine Stadt gehören zusammen — die Linie zeigt es.
    // Sie liegt in derselben Ebene und erscheint mit den Toren.
    if (ort.zielSpalte !== undefined) {
      const weg = [stelle,
                   punkt(ort.zielX ?? ort.zielSpalte + 0.5,
                         ort.zielY ?? ort.zielZeile + 0.5)];
      // Zwei Linien übereinander: ein dunkler Saum, damit die helle
      // auch über grüner Wiese und blauem Wasser zu lesen bleibt.
      L.polyline(weg, {
        color: art.rand, weight: 4, opacity: 0.5, interactive: false,
      }).addTo(ebene.gruppe);
      L.polyline(weg, {
        color: art.farbe, weight: 2, opacity: 0.95,
        dashArray: "7 5", interactive: false,
      }).addTo(ebene.gruppe);
    }
    kreis.addTo(ebene.gruppe);
    kreise[`${ort.art}:${ort.nr}`] = kreis;
    ebene.anzahl++;
  }

  // Zu Anfang ist nur der Startpunkt eingeschaltet. Alles auf einmal
  // ergäbe ein Feld aus Punkten, in dem man nichts erkennt; wer mehr
  // sehen will, hakt es rechts oben an.
  const auswahl = {};
  for (const [art, ebene] of Object.entries(ebenen)) {
    if (ebene.anzahl === 0) continue;
    if (art === "start") ebene.gruppe.addTo(karte);
    auswahl[`${ebene.titel} (${ebene.anzahl})`] = ebene.gruppe;
  }
  L.control.layers(null, auswahl, { collapsed: false }).addTo(karte);

  // `?feld=spalte,zeile` führt auf eine bestimmte Stelle — so kommt
  // man aus der kleinen Umgebungskarte einer Seite hierher, ohne die
  // Stelle wiederzusuchen. Liegt dort ein Marker, wird seine Ebene
  // eingeschaltet und sein Popup geöffnet.
  const gesucht = (new URLSearchParams(location.search).get("feld") || "")
    .split(",").map(Number);
  const [zielSpalte, zielZeile] = gesucht;
  const dort = (Number.isFinite(zielSpalte) && Number.isFinite(zielZeile))
    ? marker.find((o) => o.spalte === zielSpalte && o.zeile === zielZeile)
    : null;

  if (dort) {
    const ebene = ebenen[dort.art];
    if (ebene && !karte.hasLayer(ebene.gruppe)) ebene.gruppe.addTo(karte);
    karte.setView(punkt(dort.x ?? dort.spalte + 0.5,
                        dort.y ?? dort.zeile + 0.5), HOECHSTER_ZOOM);
    if (kreise[`${dort.art}:${dort.nr}`]) {
      kreise[`${dort.art}:${dort.nr}`].openPopup();
    }
  } else if (Number.isFinite(zielSpalte) && Number.isFinite(zielZeile)) {
    // Kein Marker da, aber die Stelle gibt es: trotzdem hinfahren.
    karte.setView(punkt(zielSpalte + 0.5, zielZeile + 0.5),
                  HOECHSTER_ZOOM);
  } else {
    // Sonst öffnet die Karte dort, wo das Spiel beginnt, und so nah
    // wie möglich. Fehlt der Startpunkt, zeigt sie die ganze Welt.
    const anfang = marker.find((o) => o.art === "start");
    if (anfang) {
      karte.setView(punkt(anfang.x ?? anfang.spalte + 0.5,
                          anfang.y ?? anfang.zeile + 0.5), HOECHSTER_ZOOM);
    } else {
      karte.fitBounds(grenzen);
    }
  }

  // Unten rechts: wo der Zeiger gerade steht, in Feldern.
  const anzeige = L.control({ position: "bottomright" });
  anzeige.onAdd = () => {
    const d = L.DomUtil.create("div", "feldanzeige");
    d.textContent = "–";
    return d;
  };
  anzeige.addTo(karte);
  karte.on("mousemove", (e) => {
    const s = Math.floor(e.latlng.lng);
    const z = Math.floor(e.latlng.lat);
    const d = document.querySelector(".feldanzeige");
    if (!d) return;
    d.textContent = (s >= 0 && s < SPALTEN && z >= 0 && z < ZEILEN)
      ? `${s}/${z}` : "–";
  });

  return karte;
}
