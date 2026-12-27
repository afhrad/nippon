#!/usr/bin/env python3
"""Erzeugt die Kachelpyramide der Weltkarte für Leaflet.

    python3 Homepage/werkzeuge/karte.py [zielordner]

Die alte Fassung der Webseite lud Kacheln, die irgendwann mit gdal2tiles
erzeugt worden waren. Deren Pyramide reichte bis Zoom 6, das Skript gab
aber `mapMaxZoom = 5` an — Zoom 6 deckt mit 10240 × 16384 Punkten die
doppelte Kartenbreite ab, und so stimmte das Seitenverhältnis nicht
mehr. Darum wird hier neu gerechnet, und zwar aus den Originaldaten.

**Die Karte misst 320 × 512 Felder.** Jedes Feld ist im Spiel 16 × 16
Punkte groß, die volle Auflösung also 5120 × 8192 Punkte. Das ist kein
Quadrat, und genau daran scheitern die üblichen Kartenwerkzeuge, die
eine Welt erwarten. Leaflet kommt damit zurecht, wenn man ihm mit
`L.CRS.Simple` sagt, dass es flach rechnen soll, und die Grenzen
ausdrücklich nennt.

Gezählt wird hier in **Feldern**, nicht in Punkten: Dann sind die
Koordinaten der Marker genau die Spalten und Zeilen, die auch im
Spielstand stehen, und es gibt nichts umzurechnen.

Nur Lesezugriff auf `Referenzen/` und `Spiel/public/daten/`.
"""

import json
import os
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(os.path.dirname(HIER))
sys.path.insert(0, HIER)

import png                                                 # noqa: E402

#: Die Weltkarte in Feldern.
SPALTEN, ZEILEN = 320, 512
#: Ein Feld in Punkten — so groß sind die Kacheln des Zeichensatzes.
FELD = 16
#: Kantenlänge einer Leaflet-Kachel.
KACHEL = 256
#: Die volle Auflösung: ein Spielpunkt ist ein Bildpunkt.
#:
#: Zoom 0 zeigt ein Bildpunkt je Feld, also die ganze Karte in 320 × 512
#: Punkten; jede Stufe verdoppelt. Bei Zoom 4 ist ein Feld wieder 16
#: Punkte groß wie im Spiel. Weiter hinaus zu gehen hätte keinen Sinn:
#: es gäbe nichts mehr zu sehen, was nicht schon da wäre.
HOECHSTER_ZOOM = 4


def gelaendekacheln():
    """Die 64 Geländekacheln als flache RGB-Puffer, nach Nummer."""
    ordner = os.path.join(WURZEL, "Referenzen", "Zeichensatz", "Land")
    nach_nr = {}
    for name in os.listdir(ordner):
        if not name.endswith(".png"):
            continue
        nr = int(name[:2])
        b, h, p = png.lies(os.path.join(ordner, name))
        if (b, h) != (FELD, FELD):
            sys.exit(f"{name}: {b}×{h} statt {FELD}×{FELD}")
        nach_nr[nr] = p
    fehlend = [n for n in range(64) if n not in nach_nr]
    if fehlend:
        sys.exit(f"Es fehlen die Kacheln {fehlend}")
    return [nach_nr[n] for n in range(64)]


def weltkarte():
    """Ein Byte je Feld, wie `Spiel/public/daten/weltkarte.bin` es ablegt.

    Mit den Endblöcken darüber. Das Spiel lädt sie erst nach, wenn
    das Meditieren den Weg nach Mokuteki öffnet; bis dahin liegt im
    unteren rechten Eck die Leere. Eine Karte zum Nachschlagen soll
    aber zeigen, was dort am Ende steht — der Schädel ist ja auch
    schon eingezeichnet.
    """
    daten = os.path.join(WURZEL, "Spiel", "public", "daten")
    d = bytearray(open(os.path.join(daten, "weltkarte.bin"), "rb").read())
    if len(d) != SPALTEN * ZEILEN:
        sys.exit(f"weltkarte.bin: {len(d)} Bytes statt {SPALTEN * ZEILEN}")

    try:
        with open(os.path.join(daten, "endbloecke.json"),
                  encoding="utf-8") as f:
            ende = json.load(f)
    except (OSError, ValueError):
        return bytes(d)

    kante = ende.get("kante", 16)
    gesetzt = 0
    for block in ende.get("bloecke", []):
        sp0, ze0 = block["spalte"], block["zeile"]
        kacheln = block["kacheln"]
        if len(kacheln) != kante * kante:
            sys.exit(f"Endblock {sp0}/{ze0}: {len(kacheln)} statt "
                     f"{kante * kante} Kacheln")
        for i, kachel in enumerate(kacheln):
            sp, ze = sp0 + i % kante, ze0 + i // kante
            if 0 <= sp < SPALTEN and 0 <= ze < ZEILEN:
                d[ze * SPALTEN + sp] = kachel
                gesetzt += 1
    print(f"  {len(ende.get('bloecke', []))} Endblöcke, "
          f"{gesetzt} Felder gesetzt")
    return bytes(d)


#: Ab wie vielen Punkten je Feld scharf verkleinert wird.
#:
#: Bei acht und sechzehn Punkten bleibt von der Kachel genug übrig, dass
#: man ihre Zeichnung erkennt; da wird nur jeder zweite Punkt genommen
#: und die harte C64-Kante bleibt. Bei vier und weniger wäre das ein
#: Glücksspiel — welcher Punkt zufällig trifft, entschiede die Farbe des
#: ganzen Feldes. Darum dort der Mittelwert.
SCHARF_AB = 8


def mischfarben(kacheln):
    """Je Kachel ihre Durchschnittsfarbe, für die kleinen Zoomstufen."""
    aus = []
    for p in kacheln:
        n = len(p) // 3
        r = sum(p[0::3]) // n
        g = sum(p[1::3]) // n
        b = sum(p[2::3]) // n
        aus.append(bytes((r, g, b)))
    return aus


def kachel_zeichnen(karte, kacheln, mischung, feldspalte, feldzeile, punkte):
    """(bild, alpha) — ein Kachelbild mit `punkte` Punkten je Feld.

    `alpha` ist nur dann nicht None, wenn die Kachel über den Rand der
    Karte hinausragt; dort bleibt sie durchsichtig.
    """
    aus = bytearray(KACHEL * KACHEL * 3)
    deckung = bytearray(KACHEL * KACHEL)
    felder = KACHEL // punkte          # wie viele Felder die Kachel fasst
    schrittweite = FELD // punkte
    for fz in range(felder):
        wz = feldzeile + fz
        if wz >= ZEILEN:
            break
        for fs in range(felder):
            ws = feldspalte + fs
            if ws >= SPALTEN:
                break
            nr = karte[wz * SPALTEN + ws] & 63
            for z in range(punkte):
                di = (fz * punkte + z) * KACHEL + fs * punkte
                deckung[di:di + punkte] = b"\xff" * punkte
            if punkte < SCHARF_AB:
                farbe = mischung[nr]
                for z in range(punkte):
                    zi = ((fz * punkte + z) * KACHEL + fs * punkte) * 3
                    aus[zi:zi + punkte * 3] = farbe * punkte
                continue
            quelle = kacheln[nr]
            for z in range(punkte):
                qz = z * schrittweite
                zielzeile = (fz * punkte + z) * KACHEL
                for s in range(punkte):
                    qi = (qz * FELD + s * schrittweite) * 3
                    zi = (zielzeile + fs * punkte + s) * 3
                    aus[zi:zi + 3] = quelle[qi:qi + 3]
    # Volle Kacheln brauchen keinen Alphakanal; das spart ein Viertel.
    ganz = all(deckung)
    return aus, (None if ganz else deckung)


def pyramide(ziel):
    """Alle Kacheln von Zoom 0 bis 5 schreiben."""
    karte = weltkarte()
    kacheln = gelaendekacheln()
    mischung = mischfarben(kacheln)
    gesamt = 0
    for zoom in range(HOECHSTER_ZOOM + 1):
        # Zoom 0: ein Punkt je Feld, also 256 Felder in einer Kachel.
        # Jede Stufe verdoppelt die Punkte und halbiert die Felder.
        punkte = 1 << zoom
        felder = KACHEL // punkte
        spalten = -(-SPALTEN // felder)        # aufrunden
        zeilen = -(-ZEILEN // felder)
        for x in range(spalten):
            ordner = os.path.join(ziel, str(zoom), str(x))
            os.makedirs(ordner, exist_ok=True)
            for y in range(zeilen):
                bild, deckung = kachel_zeichnen(
                    karte, kacheln, mischung, x * felder, y * felder, punkte)
                png.schreibe(os.path.join(ordner, f"{y}.png"),
                             KACHEL, KACHEL, bild, alpha=deckung)
                gesamt += 1
        print(f"  Zoom {zoom}: {spalten} × {zeilen} Kacheln, "
              f"{felder} Felder je Kachel, {punkte} Punkte je Feld")
    return gesamt


def hinweise(ziel):
    """Was Leaflet über die Karte wissen muss, als JSON daneben."""
    daten = {
        "spalten": SPALTEN,
        "zeilen": ZEILEN,
        "feld": FELD,
        "kachel": KACHEL,
        "hoechsterZoom": HOECHSTER_ZOOM,
        # Leaflets `CRS.Simple` skaliert mit 2^zoom, eine 256er Kachel
        # deckt also 256 / 2^zoom Welteinheiten ab. Setzt man die
        # Welteinheit gleich dem Feld, stimmt das genau mit der
        # Pyramide hier überein: 256 Felder bei Zoom 0, 16 bei Zoom 4.
        "kachelInFeldernBeiZoomNull": KACHEL,
    }
    with open(os.path.join(ziel, "karte.json"), "w", encoding="utf-8") as f:
        json.dump(daten, f, ensure_ascii=False, indent=1)


def main():
    ziel = sys.argv[1] if len(sys.argv) > 1 else os.path.join(
        WURZEL, "Homepage", "quelle", "bilder", "karte")
    os.makedirs(ziel, exist_ok=True)
    print(f"Weltkarte: {SPALTEN} × {ZEILEN} Felder, "
          f"{SPALTEN * FELD} × {ZEILEN * FELD} Punkte")
    n = pyramide(ziel)
    hinweise(ziel)
    print(f"{n} Kacheln nach {ziel}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
