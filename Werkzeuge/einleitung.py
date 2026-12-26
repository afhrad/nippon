#!/usr/bin/env python3
"""Erzeugt die Daten der Einleitungsszene aus den Originaldateien.

    python3 Werkzeuge/einleitung.py

Die Einleitung ist kein Vorspanntext, sondern eine **spielbare Szene**:
Der Held läuft durch eine nächtliche Hafenstadt, besteigt ein Schiff,
fährt über das Meer und landet an einem Felsen mit einem Tor — dem
Übergang nach Nippon.

`Referenzen/C64/SourceA/EINLEITUNG.asm` beschreibt die Mechanik, die
Bilddaten liegen in `Referenzen/C64/Editor1b/`:

    pic 0 … pic 5   je ein Bildschirm, 40 Spalten breit
    pic zs          der Zeichensatz dieser Szene, 256 Zeichen

Die sechs Bildschirme stehen **nebeneinander** und ergeben ein Panorama
von 240 Spalten. Daß 240 stimmt, sagt der Quelltext selbst: `COLCOPY`
rückt je Zeile um 240 Bytes weiter.

        LDA COLPTR1+1
        CLC
        ADC #240
        STA COLPTR1+1

Vierzehn Zeilen hoch ist es, denn so oft zählt `COLCOPY`:

    SCRCOPY   LDY #2
              DAT $2C
    COLCOPY   LDY #14

Nur Lesezugriff auf `Referenzen/`.
"""
import json
import os
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(HIER)
QUELLE = os.path.join(WURZEL, "Referenzen", "C64", "Editor1b")
ZIEL = os.path.join(WURZEL, "Spiel", "public", "daten", "einleitung.json")

SPALTEN = 240
ZEILEN = 14
BILDSCHIRM_BREITE = 40

#: `SCREENEND` — so weit reicht die Szene.
SCREENEND = 200
#: `ANFPOS` — hier beginnt die Einleitung am Spielanfang.
ANFPOS = 50
#: `ENDEPOS` — und hier die am Spielende.
ENDEPOS = 200
#: `SPOS` — wo das Schiff zuerst liegt.
SPOS = 221

#: `POSCHKDTA`/`POSCHKDTB` — was an welcher Spalte geschieht.
MARKEN = [
    (109, "mannAn"),
    (110, "schiffAn"),
    (221, "schiffAn"),
    (222, "mannAn"),
    (160, "spriteWechsel"),
]


def lade(name):
    """Eine C64-Datei ohne ihre zwei Byte Ladeadresse."""
    with open(os.path.join(QUELLE, name), "rb") as f:
        return f.read()[2:]


def main():
    zeichensatz = lade("pic zs")
    karte = bytearray(SPALTEN * ZEILEN)
    farben = bytearray(SPALTEN * ZEILEN)
    for nr in range(6):
        d = lade(f"pic {nr}")
        for z in range(ZEILEN):
            links = z * SPALTEN + nr * BILDSCHIRM_BREITE
            karte[links:links + BILDSCHIRM_BREITE] = d[z * 40:z * 40 + 40]
            # Der Farbspeicher beginnt im Bildschirmabzug bei 1024.
            farben[links:links + BILDSCHIRM_BREITE] = \
                d[1024 + z * 40:1024 + z * 40 + 40]

    daten = {
        "spalten": SPALTEN,
        "zeilen": ZEILEN,
        "screenende": SCREENEND,
        "anfang": ANFPOS,
        "ende": ENDEPOS,
        "schiffplatz": SPOS,
        "marken": [{"spalte": s, "was": w} for s, w in MARKEN],
        "karte": list(karte),
        "farben": [b & 15 for b in farben],
        "zeichensatz": list(zeichensatz[:256 * 8]),
    }
    with open(ZIEL, "w", encoding="utf-8") as f:
        json.dump(daten, f, separators=(",", ":"))
    print(f"{ZIEL}: {SPALTEN}×{ZEILEN} Zeichen, "
          f"{len(set(karte))} verschiedene, "
          f"{os.path.getsize(ZIEL) // 1024} KB")
    return 0


if __name__ == "__main__":
    sys.exit(main())
