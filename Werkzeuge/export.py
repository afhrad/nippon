#!/usr/bin/env python3
"""Überführt die Originaldaten in Formate, die das Spiel im Browser laden kann.

    python3 Werkzeuge/export.py

Erzeugt unter Spiel/public/daten/:
    weltkarte.bin   320 × 512 Bytes, ein Byte je Feld (Kachel + Flags)
    kacheln.png     64 Kacheln à 16 × 16 Punkte, nebeneinander
    figur.png       8 Spielfigur-Sprites à 24 × 21 Punkte
    welt.json       Kennzahlen und Kacheltabelle

Liest ausschließlich aus Referenzen/ und schreibt nur nach Spiel/public/daten/.
"""
import json
import os
import struct
import sys
import zlib

WURZEL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF = os.path.join(WURZEL, "Referenzen", "C64")
ZIEL = os.path.join(WURZEL, "Spiel", "public", "daten")

WELT_SPALTEN, WELT_ZEILEN = 320, 512
KACHEL_PUNKTE = 16

# Farben nach SHOWMAP.C (R. Hoppe, 1991), als RGB
BGI = [(0, 0, 0), (0, 0, 168), (0, 168, 0), (0, 168, 168), (168, 0, 0),
       (168, 0, 168), (168, 84, 0), (168, 168, 168), (84, 84, 84),
       (84, 84, 255), (84, 255, 84), (84, 255, 255), (255, 84, 84),
       (255, 84, 255), (255, 255, 84), (255, 255, 255)]
SCHWARZ, BLAU, GRUEN, CYAN, ROT, MAGENTA, BRAUN, HELLGRAU = 0, 1, 2, 3, 4, 5, 6, 7
DUNKELGRAU, HELLBLAU, HELLGRUEN, HELLROT, GELB, WEISS = 8, 9, 10, 12, 14, 15

KACHELN = [
    ("Wasser", BLAU), ("Berge", BRAUN), ("Land", HELLGRUEN), ("Hügel", DUNKELGRAU),
    ("Winterland", WEISS), ("Winterberge", HELLGRAU), ("Sumpf", CYAN), ("Baum", GRUEN),
    ("Palme", GRUEN), ("Brücke w", CYAN), ("Brücke s", CYAN),
    ("Fuji lo", ROT), ("Fuji ro", ROT), ("Fuji lu", ROT), ("Fuji ru", ROT),
    ("Wasser u", BLAU), ("Wasser l", BLAU), ("Wasser r", BLAU),
    ("Feuer", HELLROT), ("Feuer o", HELLROT), ("Feuer u", HELLROT),
    ("Feuer l", HELLROT), ("Feuer r", HELLROT), ("Feuer lo", HELLROT),
    ("Feuer ro", HELLROT), ("Feuer lu", HELLROT), ("Feuer ru", HELLROT),
    ("Wald u", GRUEN), ("Wald lo", GRUEN), ("Wald ro", GRUEN), ("Wald lu", GRUEN),
    ("Wald ru", GRUEN), ("Wald o", GRUEN), ("Wald li", GRUEN), ("Wald re", GRUEN),
    ("Wald", GRUEN), ("Palme b", GRUEN),
    ("Pass s", BRAUN), ("Pass w", BRAUN), ("Pass ro", BRAUN), ("Pass lo", BRAUN),
    ("Pass lu", BRAUN), ("Pass ru", BRAUN), ("Schiff", ROT), ("Schädel", ROT),
    ("Burg lo", MAGENTA), ("Burg ro", MAGENTA), ("Burg lu", MAGENTA),
    ("Burg ru", MAGENTA), ("Fuji", ROT), ("Fuji", ROT),
    ("Castle l", MAGENTA), ("Castle r", MAGENTA), ("Schrein", MAGENTA),
    ("Tempel", MAGENTA), ("Höhle", MAGENTA), ("Einsiedelei", MAGENTA),
    ("Stadt l", MAGENTA), ("Stadt r", MAGENTA), ("Dorf", MAGENTA),
    ("Zeittor l", GELB), ("Zeittor r", GELB), ("Void", SCHWARZ), ("Schatten", SCHWARZ),
]
HINTERGRUND = {BLAU: (0, 0, 80), SCHWARZ: (0, 0, 0)}
STANDARD_HINTERGRUND = (0, 48, 0)


def png(pfad, breite, hoehe, zeilen_rgba):
    def block(typ, inhalt):
        c = typ + inhalt
        return struct.pack(">I", len(inhalt)) + c + struct.pack(">I", zlib.crc32(c))

    roh = bytearray()
    for zeile in zeilen_rgba:
        roh.append(0)
        for px in zeile:
            roh += bytes(px)
    with open(pfad, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n"
                + block(b"IHDR", struct.pack(">IIBBBBB", breite, hoehe, 8, 6, 0, 0, 0))
                + block(b"IDAT", zlib.compress(bytes(roh), 9))
                + block(b"IEND", b""))


def lies(pfad):
    with open(pfad, "rb") as f:
        return f.read()[2:]          # zwei Bytes C64-Ladeadresse


def weltkarte():
    """Die Welt ist 320 Felder breit und 512 hoch, zeilenweise abgelegt.

    Das Vorschauprogramm SHOWMAP.C dreht beim Zeichnen um 90°, weil 512
    Zeilen nicht auf einen 640 × 480-Bildschirm passen. Das ist eine
    Eigenart jenes Programms, nicht des Spiels: Die Spielerposition läuft
    über `PLRPOSX` (Spalte, 0–319) und `PLRPOSY` (Zeile, 0–511).
    """
    d = b"".join(lies(os.path.join(REF, "Maps", str(n))) for n in "1234")
    if len(d) != WELT_SPALTEN * WELT_ZEILEN:
        sys.exit(f"Weltkarte: {len(d)} Bytes statt {WELT_SPALTEN * WELT_ZEILEN}")
    return d, WELT_SPALTEN, WELT_ZEILEN


def kachelbild():
    """Baut aus dem Zeichensatz die 64 Kacheln à 2 × 2 Zeichen."""
    zs = lies(os.path.join(REF, "Editor1b", "zs 1"))
    breite, hoehe = 64 * KACHEL_PUNKTE, KACHEL_PUNKTE
    zeilen = [[(0, 0, 0, 0)] * breite for _ in range(hoehe)]
    for nr in range(64):
        vorn = BGI[KACHELN[nr][1]] + (255,)
        hinten = HINTERGRUND.get(KACHELN[nr][1], STANDARD_HINTERGRUND) + (255,)
        for viertel in range(4):            # 0 lo, 1 ro, 2 lu, 3 ru
            zeichen = nr * 4 + viertel
            ox = nr * KACHEL_PUNKTE + (viertel & 1) * 8
            oy = (viertel >> 1) * 8
            for y in range(8):
                byte = zs[zeichen * 8 + y]
                for x in range(8):
                    an = byte >> (7 - x) & 1
                    zeilen[oy + y][ox + x] = vorn if an else hinten
    return zeilen, breite, hoehe


def spritebild(datei, farbe=(255, 255, 255, 255)):
    d = lies(os.path.join(REF, "Editor1b", datei))
    anzahl = len(d) // 64
    breite, hoehe = anzahl * 24, 21
    zeilen = [[(0, 0, 0, 0)] * breite for _ in range(hoehe)]
    for n in range(anzahl):
        for y in range(21):
            for b in range(3):
                byte = d[n * 64 + y * 3 + b]
                for x in range(8):
                    if byte >> (7 - x) & 1:
                        zeilen[y][n * 24 + b * 8 + x] = farbe
    return zeilen, breite, hoehe, anzahl


SYMBOLNAMEN = [
    "Angreifen", "Gehen", "Sprechen", "Ausrüstung", "Status", "Meditieren",
    "Programm", "Spruch wählen", "Zaubern", "Schwimmen", "Teleport", "Essen",
    "Infravision", "Gold sammeln", "Zeit", "Benutzen", "Suchen", "Schlafen",
    "Verstecken", "Öffnen",
]


if __name__ == "__main__":
    os.makedirs(ZIEL, exist_ok=True)

    karte, kb, kh = weltkarte()
    with open(os.path.join(ZIEL, "weltkarte.bin"), "wb") as f:
        f.write(karte)
    print(f"weltkarte.bin   {kb} × {kh} Felder")

    zeilen, b, h = kachelbild()
    png(os.path.join(ZIEL, "kacheln.png"), b, h, zeilen)
    print(f"kacheln.png     {b} × {h}")

    zeilen, b, h, anzahl = spritebild("man spr")
    png(os.path.join(ZIEL, "figur.png"), b, h, zeilen)
    print(f"figur.png       {b} × {h}  ({anzahl} Sprites)")

    zeilen, b, h, anzahl = spritebild("icons", (190, 190, 210, 255))
    png(os.path.join(ZIEL, "symbole.png"), b, h, zeilen)
    print(f"symbole.png     {b} × {h}  ({anzahl} Symbole)")

    with open(os.path.join(ZIEL, "welt.json"), "w", encoding="utf-8") as f:
        json.dump({
            "breite": kb, "hoehe": kh,
            "kachelPunkte": KACHEL_PUNKTE,
            "kacheln": [{"nr": i, "name": n} for i, (n, _) in enumerate(KACHELN)],
            "bitUnpassierbar": 64,
            "bitVerdeckend": 128,
            "symbole": SYMBOLNAMEN,
            # Startwerte aus Editor1a/chardat.beginner, siehe Zustaende.md
            "start": {"spalte": 121, "zeile": 135,
                      "str": 8, "bew": 5, "ges": 9, "tre": 8, "wit": 0,
                      "gold": 300, "alter": 20,
                      "stunde": 14, "tag": 4, "monat": 10, "jahr": 682},
        }, f, ensure_ascii=False, indent=1)
    print("welt.json")
