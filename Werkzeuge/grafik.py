#!/usr/bin/env python3
"""Zeichnet Zeichensätze und Sprites des Originals als PNG.

    python3 grafik.py zeichensatz "Referenzen/C64/Editor1b/zs 1"   ziel.png
    python3 grafik.py sprites      "Referenzen/C64/Editor1b/icons" ziel.png

Beides liegt im C64-Standardformat vor:
    Zeichen  8 × 8 Punkte, 8 Bytes je Zeichen
    Sprite  24 × 21 Punkte, 63 Bytes + 1 Byte Rest, also 64 Bytes

Mehrfarbige Sprites werden als Vorschau einfarbig gezeichnet.
Nur Lesezugriff.
"""
import struct
import sys
import zlib

VORDERGRUND = (220, 220, 220)
HINTERGRUND = (20, 20, 40)
RASTER = (60, 60, 90)


def schreibe_png(pfad, breite, hoehe, pixel):
    def block(typ, inhalt):
        c = typ + inhalt
        return struct.pack(">I", len(inhalt)) + c + struct.pack(">I", zlib.crc32(c))

    with open(pfad, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n"
                + block(b"IHDR", struct.pack(">IIBBBBB", breite, hoehe, 8, 2, 0, 0, 0))
                + block(b"IDAT", zlib.compress(bytes(pixel)))
                + block(b"IEND", b""))


def leinwand(breite, hoehe, farbe=HINTERGRUND):
    return [[farbe] * breite for _ in range(hoehe)]


def als_png(pfad, bild, zoom=2):
    hoehe, breite = len(bild), len(bild[0])
    roh = bytearray()
    for y in range(hoehe * zoom):
        roh.append(0)
        for x in range(breite * zoom):
            roh += bytes(bild[y // zoom][x // zoom])
    schreibe_png(pfad, breite * zoom, hoehe * zoom, roh)
    return breite * zoom, hoehe * zoom


def ohne_ladeadresse(daten):
    return daten[2:]


def zeichensatz(datei, ziel, spalten=32):
    d = ohne_ladeadresse(open(datei, "rb").read())
    anzahl = len(d) // 8
    zeilen = (anzahl + spalten - 1) // spalten
    bild = leinwand(spalten * 9 + 1, zeilen * 9 + 1, RASTER)
    for n in range(anzahl):
        sx, sy = (n % spalten) * 9 + 1, (n // spalten) * 9 + 1
        for y in range(8):
            byte = d[n * 8 + y]
            for x in range(8):
                bild[sy + y][sx + x] = VORDERGRUND if byte >> (7 - x) & 1 else HINTERGRUND
    return als_png(ziel, bild, 3), anzahl


def sprites(datei, ziel, spalten=8):
    d = ohne_ladeadresse(open(datei, "rb").read())
    anzahl = len(d) // 64
    zeilen = (anzahl + spalten - 1) // spalten
    bild = leinwand(spalten * 25 + 1, zeilen * 22 + 1, RASTER)
    for n in range(anzahl):
        sx, sy = (n % spalten) * 25 + 1, (n // spalten) * 22 + 1
        for y in range(21):
            for b in range(3):
                byte = d[n * 64 + y * 3 + b]
                for x in range(8):
                    an = byte >> (7 - x) & 1
                    bild[sy + y][sx + b * 8 + x] = VORDERGRUND if an else HINTERGRUND
    return als_png(ziel, bild, 2), anzahl


if __name__ == "__main__":
    if len(sys.argv) != 4 or sys.argv[1] not in ("zeichensatz", "sprites"):
        sys.exit(__doc__)
    art, quelle, ziel = sys.argv[1:4]
    (b, h), n = (zeichensatz if art == "zeichensatz" else sprites)(quelle, ziel)
    print(f"{ziel} geschrieben ({b}×{h}, {n} Elemente)")
