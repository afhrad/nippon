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

**Die Kacheln kommen aus `Spiel/public/daten/kacheln.png`** — aus
demselben Bild, aus dem auch das Spiel zeichnet, mit vier Farben je
Kachel. Bis zur Frage D13 kamen sie aus `Referenzen/Zeichensatz/Land/`,
einer Näherung von 1991 mit einer Farbe je Kachel; die Karte fiel damit
neben den neu gezeichneten Stadtplänen aus dem Rahmen.

Nur Lesezugriff auf `Spiel/public/daten/`.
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
#: Die Geländekacheln, wie `Werkzeuge/export.py` sie aus der Diskette
#: `NIPPON1B` erzeugt: 1024 × 32 Punkte, 64 Kacheln nebeneinander, oben
#: in den Tagfarben, unten in den Nachtfarben (siehe Datenformate.md).
KACHELBILD = os.path.join("Spiel", "public", "daten", "kacheln.png")
#: Die Zeile des Kachelbildes, die hier gilt: 0 Tag, 1 Nacht.
TAG, NACHT = 0, 1
#: Der Schädel — die einzige Kachel, die am Tag schwarz ist. Siehe
#: `gelaendekacheln`.
SCHAEDELKACHEL = 44
#: Kantenlänge einer Leaflet-Kachel.
KACHEL = 256
#: Die volle Auflösung: ein Spielpunkt ist ein Bildpunkt.
#:
#: Zoom 0 zeigt ein Bildpunkt je Feld, also die ganze Karte in 320 × 512
#: Punkten; jede Stufe verdoppelt. Bei Zoom 4 ist ein Feld wieder 16
#: Punkte groß wie im Spiel. Weiter hinaus zu gehen hätte keinen Sinn:
#: es gäbe nichts mehr zu sehen, was nicht schon da wäre.
HOECHSTER_ZOOM = 4


def ausschnitt(pixel, breite, nr, lage):
    """Eine Kachel aus dem Kachelbild, als flacher RGB-Puffer."""
    aus = bytearray(FELD * FELD * 3)
    for y in range(FELD):
        a = ((lage * FELD + y) * breite + nr * FELD) * 3
        aus[y * FELD * 3:(y + 1) * FELD * 3] = pixel[a:a + FELD * 3]
    return bytes(aus)


def gelaendekacheln():
    """Die 64 Geländekacheln als flache RGB-Puffer, nach Nummer.

    Aus `Spiel/public/daten/kacheln.png`, also aus demselben Bild, aus
    dem auch das Spiel zeichnet. Bis dahin kamen sie aus den PNGs unter
    `Referenzen/Zeichensatz/Land/`, die auf die Farbtabelle aus
    `SHOWMAP.C` von 1991 zurückgehen: **eine** Farbe je Kachel. Eine
    Kachel besteht aber aus 2 × 2 Zeichen, und `ZS1FARBDT` gibt jedem
    seine eigene Farbe — ein Baum ist oben grün und unten braun (D13).

    **Eine Ausnahme: der Schädel.** Kachel 44 trägt auf der Landdiskette
    das Farbbyte `$F0` — am Tag Schwarz, nachts Weiß. Im Spiel ist sie
    also tagsüber unsichtbar; sie kommt genau einmal vor, auf der Insel,
    die erst nach dem Meditieren erscheint. Diese Karte zeigt ohnehin,
    was dort am Ende steht, und ein schwarzes Loch mitten auf der Insel
    sähe nach einem Fehler aus. Darum wird allein diese eine Kachel in
    ihrer Nachtfarbe gezeichnet.
    """
    breite, hoehe, pixel = png.lies(os.path.join(WURZEL, KACHELBILD))
    if (breite, hoehe) != (64 * FELD, 2 * FELD):
        sys.exit(f"{KACHELBILD}: {breite}×{hoehe} statt "
                 f"{64 * FELD}×{2 * FELD}")
    return [ausschnitt(pixel, breite, nr,
                       NACHT if nr == SCHAEDELKACHEL else TAG)
            for nr in range(64)]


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


#: Der Bildschirmhintergrund des C64 — schwarz, `$D021` = 0 in `INIT`.
HINTERGRUND = b"\x00\x00\x00"
#: Ab wie vielen Punkten je Feld die Kachel selbst gezeichnet wird.
#:
#: Nur bei voller Auflösung, also sechzehn Punkten. Darunter steht die
#: Kennfarbe des Feldes (siehe `mischfarben`).
#:
#: Bis dahin stand hier 8, und Zoom 3 nahm jeden zweiten Punkt der
#: Kachel. Solange die Kacheln aus der Näherung von 1991 kamen, fiel das
#: nicht auf: Dort füllte die Kachelfarbe die ganze Fläche. Mit den
#: echten Kacheln ist der Grund schwarz, und die Karte sprang zwischen
#: Zoom 2 und 3 von bunt auf fast schwarz. Jetzt kommt der Sprung dort,
#: wo er hingehört — beim letzten Schritt, der das Feld so zeigt, wie es
#: im Spiel aussieht.
SCHARF_AB = 16


def mischfarben(kacheln):
    """Je Kachel ihre Kennfarbe, für die kleinen Zoomstufen.

    **Nicht** der Durchschnitt aller Punkte. Der Bildschirmhintergrund
    des C64 ist schwarz (`$D021` = 0 in `INIT`), und eine Kachel ist
    überwiegend Hintergrund: beim Wasser sind 54 von 256 Punkten die
    schwarzen Wellenlinien, beim Baum 175 die Luft um ihn herum. Mittelt
    man darüber, zieht das Schwarz jede Farbe ins Graue, und die
    Übersichtsstufen werden ein dunkler Brei, in dem Wald, Wiese und
    Lava nicht mehr auseinanderzuhalten sind.

    Genommen wird darum die **häufigste Farbe, die nicht der Hintergrund
    ist** — das, was die Kachel kennzeichnet. Es ist derselbe Gedanke,
    dem `SHOWMAP.C` 1991 folgte, als es jeder Kachel eine Farbe gab; nur
    stammt sie hier aus `ZS1FARBDT` und nicht aus einer Näherung. Ab
    `SCHARF_AB` Punkten je Feld wird die Kachel ohnehin gezeichnet, und
    dort sind dann alle vier Farben zu sehen.
    """
    aus = []
    for p in kacheln:
        zaehler = {}
        for i in range(0, len(p), 3):
            farbe = bytes(p[i:i + 3])
            if farbe != HINTERGRUND:
                zaehler[farbe] = zaehler.get(farbe, 0) + 1
        aus.append(max(zaehler, key=zaehler.get) if zaehler else HINTERGRUND)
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
