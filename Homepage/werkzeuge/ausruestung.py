#!/usr/bin/env python3
"""Sammelt Waffen und Rüstungen für die Webseite.

    python3 Homepage/werkzeuge/ausruestung.py

Schreibt `quelle/seiten/ausruestung.json` und schneidet die
Waffenbilder aus `waffen.png` nach `quelle/bilder/waffen/`.

Der Streifen hält neunzehn Sprites zu 24 × 21 Punkten. Die ersten
sechzehn sind die Waffen; die drei letzten sind **zweite Hälften**
langer Waffen — ein Bo-Stab paßt nicht in ein Sprite. `waffenlage`
aus `welt.json` sagt, welches Stück wohin gehört: Aus dem
Unterschied der Bildpunkte ergibt sich, wie die beiden Teile
zueinander liegen.

Der schwarze Grund wird durchsichtig.
"""

import json
import os
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(os.path.dirname(HIER))
QUELLE = os.path.join(WURZEL, "Homepage", "quelle")
DATEN = os.path.join(WURZEL, "Spiel", "public", "daten")
sys.path.insert(0, HIER)
import png                                                   # noqa: E402

#: Ein C64-Sprite, wie es im Streifen steht.
SPRITE_BREITE = 24
SPRITE_HOEHE = 21

#: Welche Warennummern Waffen und Rüstungen sind — `ICON17DB`
#: trennt bei 16 und 24 (siehe `Spiel/src/statue.ts`).
WAFFEN_BIS = 16
RUESTUNG_BIS = 24


def lies(name):
    with open(os.path.join(DATEN, name), encoding="utf-8") as f:
        return json.load(f)


def sprite(bild, breite, nr):
    """Ein Sprite aus dem Streifen, als Liste von Zeilen."""
    links = nr * SPRITE_BREITE
    zeilen = []
    for z in range(SPRITE_HOEHE):
        anfang = (z * breite + links) * 3
        zeilen.append(bild[anfang:anfang + SPRITE_BREITE * 3])
    return zeilen


def waffenbilder(waffenlage):
    """Je Waffe ein PNG, der schwarze Grund durchsichtig."""
    breite, _, bild = png.lies(os.path.join(DATEN, "waffen.png"))
    ziel = os.path.join(QUELLE, "bilder", "waffen")
    os.makedirs(ziel, exist_ok=True)

    aus = {}
    for nr, lage in enumerate(waffenlage):
        teile = [(lage["feld"], 0, 0)]
        weiter = lage.get("weiter")
        if weiter:
            # Der Versatz steckt im Unterschied der Bildpunkte, mit
            # denen das Spiel beide Sprites an die Figur setzt.
            teile.append((weiter["feld"],
                          weiter["x"] - lage["x"],
                          weiter["y"] - lage["y"]))

        links = min(dx for _, dx, _ in teile)
        oben = min(dy for _, _, dy in teile)
        rechts = max(dx for _, dx, _ in teile) + SPRITE_BREITE
        unten = max(dy for _, _, dy in teile) + SPRITE_HOEHE
        b, h = rechts - links, unten - oben

        punkte = bytearray(b * h * 3)
        deckung = bytearray(b * h)
        for feld, dx, dy in teile:
            zeilen = sprite(bild, breite, feld)
            for z, zeile in enumerate(zeilen):
                for s in range(SPRITE_BREITE):
                    farbe = zeile[s * 3:s * 3 + 3]
                    if farbe == b"\x00\x00\x00":
                        continue            # der Grund bleibt leer
                    zx, zy = dx - links + s, dy - oben + z
                    i = zy * b + zx
                    punkte[i * 3:i * 3 + 3] = farbe
                    deckung[i] = 255

        datei = f"{nr}.png"
        png.schreibe(os.path.join(ziel, datei), b, h, bytes(punkte),
                     alpha=bytes(deckung))
        aus[nr] = {"datei": datei, "breite": b, "hoehe": h,
                   "zweiteilig": bool(weiter)}
    return aus


def preise():
    """Was Waffen und Rüstungen kosten, nach ihrer Warennummer."""
    aus = {}
    try:
        with open(os.path.join(DATEN, "haendler.json"),
                  encoding="utf-8") as f:
            for laden in json.load(f).get("laeden", []):
                for ware in laden.get("waren") or []:
                    if ware["nr"] < RUESTUNG_BIS:
                        aus.setdefault(ware["nr"], ware.get("preis"))
    except (OSError, ValueError, KeyError):
        pass
    return aus


def sammeln():
    kampf = lies("kampf.json")
    welt = lies("welt.json")
    bild = waffenbilder(welt.get("waffenlage", []))
    geld = preise()

    waffen = []
    for w in kampf["waffen"]:
        b = bild.get(w["nr"], {})
        # Ab 16 stehen die Waffen, die niemand kauft: Feuerball,
        # Kanone, Biß und Hände gehören Gegnern oder dem, der nichts
        # in der Hand hat. Ihre Nummern sind **keine** Warennummern —
        # dort fangen schon die Rüstungen an, und ein Preis von dort
        # wäre der einer Bauernkluft.
        kaeuflich = w["nr"] < WAFFEN_BIS
        waffen.append({
            **w,
            "preis": geld.get(w["nr"]) if kaeuflich else None,
            "kaeuflich": kaeuflich,
            "bild": b.get("datei"),
            "zweiteilig": b.get("zweiteilig", False),
        })

    ruestungen = []
    for r in kampf["ruestungen"]:
        ruestungen.append({
            **r,
            "preis": geld.get(r["nr"] + WAFFEN_BIS),
            "kaeuflich": r["nr"] != kampf.get("ohneRuestung"),
        })

    return {
        "waffen": waffen,
        "ruestungen": ruestungen,
        "handWaffe": kampf.get("handWaffe"),
        "ohneRuestung": kampf.get("ohneRuestung"),
        "abnutzungAb": kampf.get("abnutzungAb"),
        "sofortTodAb": kampf.get("sofortTodAb"),
    }


def main():
    daten = sammeln()
    ziel = os.path.join(QUELLE, "seiten", "ausruestung.json")
    os.makedirs(os.path.dirname(ziel), exist_ok=True)
    with open(ziel, "w", encoding="utf-8") as f:
        json.dump(daten, f, ensure_ascii=False, indent=1)
    mit_bild = sum(1 for w in daten["waffen"] if w["bild"])
    zwei = sum(1 for w in daten["waffen"] if w["zweiteilig"])
    print(f"{len(daten['waffen'])} Waffen, "
          f"{len(daten['ruestungen'])} Rüstungen nach {ziel}")
    print(f"  {mit_bild} Waffenbilder, davon {zwei} aus zwei Sprites")
    print(f"  {sum(1 for w in daten['waffen'] if w['preis'])} Waffen und "
          f"{sum(1 for r in daten['ruestungen'] if r['preis'])} Rüstungen "
          f"mit Preis")


if __name__ == "__main__":
    sys.exit(main())
