#!/usr/bin/env python3
"""Zeichnet den Kartenausschnitt des Spielendes, vorher und nachher.

    python3 schlusskarte.py <zielordner>

Erzeugt dort `schlusskarte-vorher.png` und `schlusskarte-nachher.png`.

Hintergrund: Sobald `ENDFLG` gesetzt ist, tauscht `EBLCKCHK` drei Blöcke der
Weltkarte aus — Spur 31/1, 32/4 und 33/7 gegen Spur 34, Sektor 10, 11 und 12.
Erst dadurch entstehen Brücke, Feuerweg, Mokuteki und der Schädel.
Siehe Dokumentation/Originalanalyse.md, Abschnitt 5b.

Nur Lesezugriff auf die Originaldaten.
"""
import os
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)

from d64 import off                                      # noqa: E402
from karte import BGI, schreibe_png                      # noqa: E402
# Die Kacheltabelle aus export.py — sie ist gegen die Autorentabelle
# berichtigt, während karte.py noch die Namen von SHOWMAP.C (1991) trägt.
from export import KACHELN                               # noqa: E402

REF = os.path.join(HIER, "..", "Referenzen", "C64")

# Die drei Umleitungen aus EBLCKCHK (ETRACK/ESECTOR → CHGSECTOR).
UMLEITUNG = [((31, 1), (34, 10)), ((32, 4), (34, 11)), ((33, 7), (34, 12))]

# Der Ausschnitt, der das Finale zeigt.
SPALTE0, SPALTE1 = 288, 320
ZEILE0, ZEILE1 = 476, 512


def blockindex(spur, sektor):
    """Der laufende Blockindex eines Sektors, gezählt ab Spur 1, Sektor 0."""
    from d64 import SPT
    return sum(SPT[:spur - 1]) + sektor


def weltkarte():
    """Die Weltkarte als 320×512 Bytes, gelesen von der Kartendiskette.

    Die 640 Kartenblöcke liegen ab Spur 1, Sektor 0 fortlaufend auf der
    Diskette. Jeder Block trägt ein Feld von **16×16 Kacheln**; 20 Blöcke
    stehen nebeneinander, 32 untereinander (Frage B23, Sitzung 20).
    """
    d = open(os.path.join(REF, "NIPPON1B.D64"), "rb").read()
    karte = bytearray(320 * 512)
    for n in range(640):
        spur, sektor = 1, n
        while sektor >= (spt := [21] * 17 + [19] * 7 + [18] * 6 + [17] * 5)[spur - 1]:
            sektor -= spt[spur - 1]
            spur += 1
        blk = d[off(spur, sektor):off(spur, sektor) + 256]
        bs, bz = n % 20, n // 20
        for z in range(16):
            i = (bz * 16 + z) * 320 + bs * 16
            karte[i:i + 16] = blk[z * 16:(z + 1) * 16]
    return karte


def mit_ende(karte):
    """Dieselbe Karte, wie sie nach gesetztem `ENDFLG` aussieht."""
    d = open(os.path.join(REF, "NIPPON1B.D64"), "rb").read()
    aus = bytearray(karte)
    for alt, neu in UMLEITUNG:
        n = blockindex(*alt)
        blk = d[off(*neu):off(*neu) + 256]
        bs, bz = n % 20, n // 20
        for z in range(16):
            i = (bz * 16 + z) * 320 + bs * 16
            aus[i:i + 16] = blk[z * 16:(z + 1) * 16]
    return aus


def zeichne(karte, ziel, zoom=12):
    """Den Ausschnitt als PNG, ein Quadrat je Kachel."""
    breite = (SPALTE1 - SPALTE0) * zoom
    hoehe = (ZEILE1 - ZEILE0) * zoom
    pixel = bytearray()
    for y in range(hoehe):
        pixel.append(0)                       # PNG-Filterbyte je Zeile
        for x in range(breite):
            kachel = karte[(ZEILE0 + y // zoom) * 320 + SPALTE0 + x // zoom] & 63
            pixel += bytes(BGI[KACHELN[kachel][1]])
    schreibe_png(ziel, breite, hoehe, pixel)
    return breite, hoehe


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    ordner = sys.argv[1]
    os.makedirs(ordner, exist_ok=True)

    vorher = weltkarte()
    nachher = mit_ende(vorher)
    assert vorher != nachher, "EBLCKCHK hat nichts geändert"

    for name, karte in (("vorher", vorher), ("nachher", nachher)):
        ziel = os.path.join(ordner, f"schlusskarte-{name}.png")
        b, h = zeichne(karte, ziel)
        print(f"{os.path.basename(ziel)}  {b} × {h}")

    geaendert = sum(1 for a, b in zip(vorher, nachher) if a != b)
    print(f"{geaendert} von {len(vorher)} Feldern unterscheiden sich "
          f"(drei Blöcke à 256 Felder).")
