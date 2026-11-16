#!/usr/bin/env python3
"""Zeichnet Nippon-Karten als PNG.

Weltkarte:  python3 karte.py welt  <Ordner mit den Dateien 1..4> <ziel.png>
Stadtkarte: python3 karte.py stadt <Stadtdatei>                  <ziel.png>

Die Kachelnamen und Farben stammen aus SHOWMAP.C / SHOWCITY.C
(R. Hoppe, 1991), siehe Dokumentation/Datenformate.md.
Nur Lesezugriff auf die Originaldaten.
"""
import struct
import sys
import zlib

# Borland-BGI-Farben als RGB
BGI = {
    0: (0, 0, 0), 1: (0, 0, 168), 2: (0, 168, 0), 3: (0, 168, 168),
    4: (168, 0, 0), 5: (168, 0, 168), 6: (168, 84, 0), 7: (168, 168, 168),
    8: (84, 84, 84), 9: (84, 84, 255), 10: (84, 255, 84), 11: (84, 255, 255),
    12: (255, 84, 84), 13: (255, 84, 255), 14: (255, 255, 84), 15: (255, 255, 255),
}
SCHWARZ, BLAU, GRUEN, CYAN, ROT, MAGENTA, BRAUN, HELLGRAU = 0, 1, 2, 3, 4, 5, 6, 7
DUNKELGRAU, HELLBLAU, HELLGRUEN, HELLCYAN, HELLROT = 8, 9, 10, 11, 12
HELLMAGENTA, GELB, WEISS = 13, 14, 15

# Kachel 0..63: (Name, Farbe)
LAND = [
    ("Wasser", BLAU), ("Berge", BRAUN), ("Land", HELLGRUEN), ("Huegel", DUNKELGRAU),
    ("Winterland", WEISS), ("Winterberge", HELLGRAU), ("Sumpf", CYAN), ("Baum", GRUEN),
    ("Palme", GRUEN), ("Bruecke w", CYAN), ("Bruecke s", CYAN),
    ("Fuji lo", ROT), ("Fuji ro", ROT), ("Fuji lu", ROT), ("Fuji ru", ROT),
    ("Wasser u", BLAU), ("Wasser l", BLAU), ("Wasser r", BLAU),
    ("Feuer", HELLROT), ("Feuer o", HELLROT), ("Feuer u", HELLROT),
    ("Feuer l", HELLROT), ("Feuer r", HELLROT), ("Feuer lo", HELLROT),
    ("Feuer ro", HELLROT), ("Feuer lu", HELLROT), ("Feuer ru", HELLROT),
    ("Wald u", GRUEN), ("Wald lo", GRUEN), ("Wald ro", GRUEN), ("Wald lu", GRUEN),
    ("Wald ru", GRUEN), ("Wald o", GRUEN), ("Wald li", GRUEN), ("Wald re", GRUEN),
    ("Wald", GRUEN), ("Palme b", GRUEN),
    ("Pass s", SCHWARZ), ("Pass w", SCHWARZ), ("Pass ro", SCHWARZ),
    ("Pass lo", SCHWARZ), ("Pass lu", SCHWARZ), ("Pass ru", SCHWARZ),
    ("Schiff", ROT), ("Schaedel", ROT),
    ("Burg lo", MAGENTA), ("Burg ro", MAGENTA), ("Burg lu", MAGENTA),
    ("Burg ru", MAGENTA), ("Fuji", ROT), ("Fuji", ROT),
    ("Castle l", MAGENTA), ("Castle r", MAGENTA), ("Schrein", MAGENTA),
    ("Temple", MAGENTA), ("Cave", MAGENTA), ("Hermitage", MAGENTA),
    ("Town l", MAGENTA), ("Town r", MAGENTA), ("Village", MAGENTA),
    ("Zeittor l", GELB), ("Zeittor r", GELB), ("Void", SCHWARZ), ("Schatten", SCHWARZ),
]
STADT = [
    ("Wasser", BLAU), ("Land", GRUEN), ("Steinfliesen", DUNKELGRAU),
    ("Boden gruen", HELLGRUEN), ("Teppich 1", ROT), ("Teppich 2", HELLBLAU),
    ("Holzboden", BRAUN), ("Kachelboden", CYAN), ("Wand", WEISS), ("Mauer", GELB),
    ("Saeule", HELLGRAU), ("Shoij-Wand w", HELLROT), ("Shoij-Wand s", HELLROT),
    ("Shoij-Tuer w", HELLROT), ("Shoij-Tuer s", HELLROT), ("Baum", GRUEN),
    ("Busch", GRUEN), ("Lampe", GELB), ("Teppich 3", HELLROT), ("Vase", HELLROT),
    ("Buddha klein", HELLBLAU), ("Buddha ol", GELB), ("Buddha or", GELB),
    ("Buddha ul", GELB), ("Buddha ur", GELB), ("Scroll", BRAUN),
    ("Waffe", HELLGRAU), ("Ruestung", HELLGRAU), ("Drugs", HELLBLAU),
    ("Mag. Feld", MAGENTA), ("Schiff", BRAUN), ("Gold", GELB),
    ("Opferschale", GELB), ("Feuer", ROT),
    ("Space [", CYAN), ("Space ]", CYAN), ("Space =", CYAN),
] + [(c, CYAN) for c in "ABCDEFGHIJKLMNOPRSTUVWYZ"] + [
    ("Tisch", CYAN), ("Void", SCHWARZ), ("Blank", SCHWARZ),
]

WELT_SPALTEN, WELT_ZEILEN = 320, 512
STADT_KANTE = 64


def schreibe_png(pfad, breite, hoehe, pixel):
    def block(typ, inhalt):
        c = typ + inhalt
        return struct.pack(">I", len(inhalt)) + c + struct.pack(">I", zlib.crc32(c))

    kopf = struct.pack(">IIBBBBB", breite, hoehe, 8, 2, 0, 0, 0)
    with open(pfad, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n"
                + block(b"IHDR", kopf)
                + block(b"IDAT", zlib.compress(bytes(pixel)))
                + block(b"IEND", b""))


def ohne_ladeadresse(daten):
    """C64-Dateien beginnen mit zwei Bytes Ladeadresse."""
    return daten[2:] if len(daten) % 256 == 2 else daten


def zeichne_welt(ordner, ziel, zoom=1):
    daten = b""
    for teil in "1234":
        with open(f"{ordner}/{teil}", "rb") as f:
            daten += ohne_ladeadresse(f.read())
    erwartet = WELT_SPALTEN * WELT_ZEILEN
    if len(daten) != erwartet:
        sys.exit(f"Erwartet {erwartet} Bytes, gelesen {len(daten)}")

    # SHOWMAP.C zeichnet gedreht: Bild-X = Zeile (rückwärts), Bild-Y = Spalte.
    breite, hoehe = WELT_ZEILEN * zoom, WELT_SPALTEN * zoom
    pixel = bytearray()
    for y in range(hoehe):
        pixel.append(0)  # PNG-Filterbyte je Zeile
        for x in range(breite):
            zeile = WELT_ZEILEN - x // zoom - 1
            spalte = y // zoom
            kachel = daten[zeile * WELT_SPALTEN + spalte] & 63
            pixel += bytes(BGI[LAND[kachel][1]])
    schreibe_png(ziel, breite, hoehe, pixel)
    return breite, hoehe


def zeichne_stadt(datei, ziel, zoom=4):
    with open(datei, "rb") as f:
        daten = ohne_ladeadresse(f.read())
    erwartet = STADT_KANTE * STADT_KANTE
    if len(daten) < erwartet:
        sys.exit(f"Erwartet {erwartet} Bytes, gelesen {len(daten)}")

    kante = STADT_KANTE * zoom
    pixel = bytearray()
    for y in range(kante):
        pixel.append(0)
        for x in range(kante):
            kachel = daten[(y // zoom) * STADT_KANTE + x // zoom] & 63
            pixel += bytes(BGI[STADT[kachel][1]])
    schreibe_png(ziel, kante, kante, pixel)
    return kante, kante


if __name__ == "__main__":
    if len(sys.argv) != 4 or sys.argv[1] not in ("welt", "stadt"):
        sys.exit(__doc__)
    art, quelle, ziel = sys.argv[1:4]
    b, h = zeichne_welt(quelle, ziel) if art == "welt" else zeichne_stadt(quelle, ziel)
    print(f"{ziel} geschrieben ({b}x{h})")
