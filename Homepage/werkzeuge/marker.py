#!/usr/bin/env python3
"""Sammelt alles, was auf der Karte angezeigt wird, als eine JSON-Datei.

    python3 Homepage/werkzeuge/marker.py [ziel.json]

Die alte Webseite zog diese Punkte aus den YAML-Köpfen der Grav-Seiten,
wo sie als `lat`/`long` in Bildpunkten standen (`lat: -8042` für
Mokuteki, also Zeile 8042 ÷ 16 = 502). Das war eine Abschrift, und
Abschriften veralten. Hier kommen sie aus denselben Dateien, aus denen
auch das Spiel sie liest, und zwar in **Feldern** — genau so, wie die
Karte sie zeigt.

Nur Lesezugriff auf `Spiel/public/daten/`.
"""

import json
import re
import os
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(os.path.dirname(HIER))
DATEN = os.path.join(WURZEL, "Spiel", "public", "daten")


def lies(name):
    with open(os.path.join(DATEN, name), encoding="utf-8") as f:
        return json.load(f)


def kennung(name):
    """Aus „ULTI-TORI" wird „ultitori", wie die Stadtseite heißt.

    Der Bindestrich muß weg: die Seiten tragen den Namen aus den
    Grav-Daten, und der kennt nur Buchstaben und Ziffern. Mit
    Bindestrich zeigten 23 der 40 Stadtmarker ins Leere.
    """
    return re.sub(r"[^a-z0-9]", "", name.lower())


def sammeln():
    staedte = lies("staedte.json")
    welt = lies("welt.json")

    orte = []
    for nr, s in enumerate(staedte["staedte"]):
        if s.get("weltSpalte") is None:
            continue
        orte.append({
            "art": "stadt",
            "nr": nr,
            "name": s["name"],
            "kennung": kennung(s["name"]),
            "region": s.get("region", ""),
            "spalte": s["weltSpalte"],
            "zeile": s["weltZeile"],
        })

    # `GPOSRAM`, dreizehn Tore — die Teleporter der Weltkarte.
    ziele = welt.get("torziele", [])
    for nr, t in enumerate(welt.get("tore", [])):
        ziel = ziele[nr] if nr < len(ziele) else None
        orte.append({
            "art": "tor",
            "nr": nr,
            "name": f"Tor {nr + 1}",
            "spalte": t["spalte"],
            "zeile": t["zeile"],
            **({"ziel": ziel} if ziel else {}),
        })

    # Die sechs Zeitberge und die Fundorte von Artefakten und Sprüchen.
    for schluessel, art, titel in (
        ("zeitberge", "zeitberg", "Zeitberg"),
        ("artefaktorte", "artefakt", "Artefakt"),
        ("spruchorte", "spruch", "Spruch"),
    ):
        for nr, o in enumerate(welt.get(schluessel, [])):
            spalte = o.get("spalte") if isinstance(o, dict) else None
            if spalte is None:
                continue
            orte.append({
                "art": art,
                "nr": nr,
                "name": o.get("name") or f"{titel} {nr + 1}",
                "spalte": spalte,
                "zeile": o["zeile"],
            })

    # Der Schädel am Ende — er liegt erst da, wenn der Weg offen ist,
    # aber auf einer Karte zum Nachschlagen darf er stehen.
    if staedte.get("schaedel"):
        orte.append({
            "art": "schaedel",
            "nr": 0,
            "name": "Der Schädel",
            "spalte": staedte["schaedel"]["weltSpalte"],
            "zeile": staedte["schaedel"]["weltZeile"],
        })

    # Wo das Spiel beginnt.
    start = welt.get("start")
    if start:
        orte.append({
            "art": "start",
            "nr": 0,
            "name": "Hier beginnt es",
            "spalte": start["spalte"],
            "zeile": start["zeile"],
        })
    return orte


def main():
    ziel = sys.argv[1] if len(sys.argv) > 1 else os.path.join(
        WURZEL, "Homepage", "quelle", "bilder", "karte", "marker.json")
    orte = sammeln()
    os.makedirs(os.path.dirname(ziel), exist_ok=True)
    with open(ziel, "w", encoding="utf-8") as f:
        json.dump(orte, f, ensure_ascii=False, indent=1)
    from collections import Counter
    for art, n in sorted(Counter(o["art"] for o in orte).items()):
        print(f"  {art}: {n}")
    print(f"{len(orte)} Marker nach {ziel}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
