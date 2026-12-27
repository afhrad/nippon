#!/usr/bin/env python3
"""Erzeugt den Satz Symbole für Browser und Betriebssysteme.

    python3 Homepage/werkzeuge/favicon.py

Quelle ist `quelle/bilder/symbole/Logo.svg` — dasselbe Zeichen, das
die alte Seite als Favicon führte, dort aber nur als PNG in neun
Größen. Aus dem Vektor wird jede Größe scharf, auch die 512 Punkte,
die Android für den Startbildschirm will.

Das Ergebnis liegt eingecheckt unter `quelle/symbole/` und wird beim
Bau in die Wurzel der Seite kopiert. Dieses Werkzeug braucht
**ImageMagick**; der Bau selbst nicht.

Der Kreis des Logos sitzt nicht in der Mitte seines Zeichenbereichs
und füllt ihn nicht aus. Darum wird auf ihn zugeschnitten — das
Zeichen soll randlos sein wie auf der alten Seite.
"""

import os
import re
import struct
import subprocess
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(os.path.dirname(HIER))
QUELLE = os.path.join(WURZEL, "Homepage", "quelle")
LOGO = os.path.join(QUELLE, "bilder", "symbole", "Logo.svg")
ZIEL = os.path.join(QUELLE, "symbole")

#: Die Größen, die ein vollständiger Satz braucht.
#:
#: 16/32/48 für die Lasche und `favicon.ico`, 96 für ältere
#: Android-Browser, 180 für das Apple-Zeichen auf dem
#: Startbildschirm, 192 und 512 für das Web-App-Manifest.
GROESSEN = [16, 32, 48, 96, 144, 180, 192, 512]

#: In die `.ico` kommen die drei kleinen Größen.
ICO_GROESSEN = [16, 32, 48]

#: Wie breit der Kreis im `maskable`-Zeichen sein darf, in Prozent.
#:
#: Android schneidet ein solches Zeichen auf seine eigene Form zu —
#: Kreis, Quadrat, Squircle, je nach Gerät. Ein randloses rundes Bild
#: bekäme dabei durchsichtige Ecken. Darum liegt der Kreis hier
#: kleiner auf einem Grund derselben Farbe: der Grund füllt jede
#: Form, und das N bleibt weit innerhalb der Zone, die kein Gerät
#: beschneidet (die inneren achtzig Prozent).
MASKE_ANTEIL = 78

#: Die Farbe des Kreises, für `theme-color` und das Manifest.
def farbe():
    s = open(LOGO, encoding="utf-8").read()
    m = re.search(r'<circle[^>]*fill="(#[0-9A-Fa-f]{6})"', s)
    return m.group(1) if m else "#E42A36"


def ausschnitt():
    """Der Kreis des Logos, als viewBox — damit nichts Rand bleibt."""
    s = open(LOGO, encoding="utf-8").read()
    m = re.search(r'<circle[^>]*cx="([\d.]+)"[^>]*cy="([\d.]+)"'
                  r'[^>]*r="([\d.]+)"', s)
    if not m:
        return None
    cx, cy, r = (float(x) for x in m.groups())
    return f"{cx - r:g} {cy - r:g} {2 * r:g} {2 * r:g}"


def quelle_randlos(pfad):
    """Das Logo mit einem viewBox, der genau den Kreis umschließt."""
    s = open(LOGO, encoding="utf-8").read()
    neu = ausschnitt()
    if neu:
        s = re.sub(r'viewBox="[^"]*"', f'viewBox="{neu}"', s, count=1)
    # Breite und Höhe müssen mit, sonst rechnet mancher Betrachter
    # noch mit den alten 150 Punkten.
    s = re.sub(r'\swidth="[^"]*"', ' width="512px"', s, count=1)
    s = re.sub(r'\sheight="[^"]*"', ' height="512px"', s, count=1)
    with open(pfad, "w", encoding="utf-8") as f:
        f.write(s)


def ico(pfad, pngs):
    """Eine `.ico` aus fertigen PNG — moderne Browser lesen das.

    Der Kopf zählt die Bilder, dann folgt je Bild ein Eintrag von
    sechzehn Byte und am Ende die Daten am Stück.
    """
    daten = [open(p, "rb").read() for p in pngs]
    kopf = struct.pack("<HHH", 0, 1, len(daten))
    versatz = 6 + 16 * len(daten)
    eintraege, rumpf = b"", b""
    for groesse, d in zip(ICO_GROESSEN, daten):
        eintraege += struct.pack(
            "<BBBBHHII",
            groesse if groesse < 256 else 0,
            groesse if groesse < 256 else 0,
            0, 0, 1, 32, len(d), versatz)
        rumpf += d
        versatz += len(d)
    with open(pfad, "wb") as f:
        f.write(kopf + eintraege + rumpf)


def manifest(pfad, grund):
    """Was Android braucht, um die Seite als App abzulegen."""
    import json
    with open(pfad, "w", encoding="utf-8") as f:
        json.dump({
            "name": "Nippon — das C64-Museum",
            "short_name": "Nippon",
            "icons": [
                {"src": "/symbole/icon-192.png", "sizes": "192x192",
                 "type": "image/png", "purpose": "any"},
                {"src": "/symbole/icon-512.png", "sizes": "512x512",
                 "type": "image/png", "purpose": "any"},
                {"src": "/symbole/icon-maskable.png", "sizes": "512x512",
                 "type": "image/png", "purpose": "maskable"},
            ],
            "theme_color": grund,
            "background_color": "#ffffff",
            "display": "standalone",
            "start_url": "/",
        }, f, ensure_ascii=False, indent=1)


def main():
    if not os.path.exists(LOGO):
        sys.exit(f"{LOGO} fehlt.")
    os.makedirs(ZIEL, exist_ok=True)

    vektor = os.path.join(ZIEL, "favicon.svg")
    quelle_randlos(vektor)

    gemacht = []
    for g in GROESSEN:
        datei = os.path.join(ZIEL, f"icon-{g}.png")
        subprocess.run(
            ["magick", "-background", "none", "-density", "1200",
             vektor, "-resize", f"{g}x{g}", datei],
            check=True)
        gemacht.append(datei)

    # Das Zeichen für Android, auf vollflächigem Grund.
    maske = os.path.join(ZIEL, "icon-maskable.png")
    innen = round(512 * MASKE_ANTEIL / 100)
    subprocess.run(
        ["magick", "-background", "none", "-density", "1200", vektor,
         "-resize", f"{innen}x{innen}", "-gravity", "center",
         "-background", farbe(), "-extent", "512x512", maske],
        check=True)
    gemacht.append(maske)

    ico(os.path.join(ZIEL, "favicon.ico"),
        [os.path.join(ZIEL, f"icon-{g}.png") for g in ICO_GROESSEN])
    manifest(os.path.join(ZIEL, "site.webmanifest"), farbe())

    print(f"{len(gemacht)} PNG (eins davon maskable), favicon.svg, "
          f"favicon.ico und "
          f"site.webmanifest nach {ZIEL}")
    print(f"  Grundfarbe {farbe()}, Ausschnitt {ausschnitt()}")


if __name__ == "__main__":
    sys.exit(main())
