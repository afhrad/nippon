#!/usr/bin/env python3
"""Prüft die gebaute Webseite auf tote Verweise.

    python3 Homepage/werkzeuge/pruefen.py [ordner]

Bei 654 Seiten sieht man einen falschen Bildpfad nicht mehr von Hand.
Geprüft wird, ob jedes `href` und `src` auf eine Datei zeigt, die es
wirklich gibt — Verweise nach außen und Anker bleiben außen vor.
"""

import os
import re
import sys
from collections import Counter
from urllib.parse import unquote, urlparse

VERWEIS = re.compile(r'(?:href|src)="([^"]+)"')


def main():
    wurzel = (sys.argv[1] if len(sys.argv) > 1 else
              os.path.join(os.path.dirname(os.path.dirname(
                  os.path.abspath(__file__))), "dist"))
    if not os.path.isdir(wurzel):
        sys.exit(f"{wurzel} gibt es nicht")

    kaputt = Counter()
    betroffen = {}
    seiten = 0
    geprueft = 0

    for ordner, _, dateien in os.walk(wurzel):
        for name in dateien:
            if not name.endswith(".html"):
                continue
            seiten += 1
            pfad = os.path.join(ordner, name)
            with open(pfad, encoding="utf-8") as f:
                text = f.read()
            for ziel in VERWEIS.findall(text):
                if (ziel.startswith(("http://", "https://", "#", "mailto:",
                                     "data:", "//"))):
                    continue
                teil = urlparse(ziel)
                if not teil.path:
                    continue
                geprueft += 1
                echt = os.path.normpath(
                    os.path.join(ordner, unquote(teil.path)))
                if not os.path.exists(echt):
                    rel = os.path.relpath(echt, wurzel)
                    kaputt[rel] += 1
                    betroffen.setdefault(rel, os.path.relpath(pfad, wurzel))

    print(f"{seiten} Seiten, {geprueft} Verweise geprüft")
    if not kaputt:
        print("alle Ziele vorhanden")
        return 0
    print(f"\n{len(kaputt)} Ziele fehlen ({sum(kaputt.values())} Verweise):")
    for ziel, wie_oft in kaputt.most_common(30):
        print(f"  {wie_oft:4d}×  {ziel}   (z.B. in {betroffen[ziel]})")
    if len(kaputt) > 30:
        print(f"  … und {len(kaputt) - 30} weitere")
    return 1


if __name__ == "__main__":
    sys.exit(main())
