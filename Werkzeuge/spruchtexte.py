#!/usr/bin/env python3
"""Liest die Spruchtexte von der Kartendiskette.

    python3 spruchtexte.py Referenzen/C64/NIPPON1B.D64

Die Diskettenaufteilung der Autoren führt ab Spur 33, Sektor 8 elf Blöcke
„Spelltexte": je ein Block für einen der zehn Zaubersprüche, dazu einer für
Artefakt 9. Der erste Block ist leer — ausgeliefert wurden zehn Texte.

Die Texte sind mit XOR 79 verschlüsselt; entschlüsselt wird in texte.py.
Jeder Block ist ein Bildschirm aus festen 21-Zeichen-Zeilen — so breit, wie
NPRINT umbricht (`CPX #21`). Nur Lesezugriff.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from d64 import off
from texte import entschluessle

SPT = [21] * 17 + [19] * 7 + [18] * 6 + [17] * 5
SPRUECHE = ["Saimuji", "Yukuri", "Kajiboru", "Kamban", "Naosu",
            "Tsuranuku", "Mukeru", "Mosha", "Kyofu", "Deguchi"]
START_SPUR, START_SEKTOR, BLOECKE = 33, 8, 11
BREITE = 21          # NPRINT bricht bei Spalte 21 um


def weiter(t, s):
    """Nächster Sektor, über Spurgrenzen hinweg."""
    s += 1
    if s >= SPT[t - 1]:
        t, s = t + 1, 0
    return t, s


def lies(pfad):
    d = open(pfad, "rb").read()
    t, s = START_SPUR, START_SEKTOR
    aus = []
    for _ in range(BLOECKE):
        aus.append((t, s, d[off(t, s):off(t, s) + 256]))
        t, s = weiter(t, s)
    return aus


def zeilen(block):
    """Der Block als die Zeilen, die das Spiel anzeigt."""
    block = bytes(block).rstrip(b"\x00")      # Polsterung, sonst lauter "O"
    txt = entschluessle(block)
    roh = [txt[i:i + BREITE] for i in range(0, len(txt), BREITE)]
    while roh and not roh[-1].strip():
        roh.pop()
    return [z.rstrip() for z in roh]


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    nr = 0
    for t, s, block in lies(sys.argv[1]):
        z = zeilen(block)
        if not z:
            print(f"\n=== Spur {t}/{s}: leer")
            continue
        name = SPRUECHE[nr] if nr < len(SPRUECHE) else f"Block {nr}"
        print(f"\n=== {name}  (Spur {t}/{s})")
        for zeile in z:
            print(f"    {zeile}")
        nr += 1
