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

#: Die Namen der Teleporter und Sprüche stehen nicht im Original —
#: sie kommen aus den Daten der alten Webseite, auf deren Seiten die
#: Marker auch verweisen.
INHALT = os.path.join(WURZEL, "Homepage", "quelle", "seiten",
                      "inhalt.json")

#: `ARTEFLIST` in TEXTE.asm, im vierten Fall — „IHR FINDET …". Die
#: Liste steht dort verschlüsselt (EOR 105, EOR 38); entziffert ist
#: sie in `Spiel/src/artefakte.ts`, von wo sie hier übernommen ist.
ARTEFAKTE = [
    "Der Stein von Toshi", "Die Perle von Ki", "Die Flöte",
    "Der Spiegel der Erde", "Drei Räder aus Stein", "Das Amulett von Hi",
    "Der Ring von Igaku", "Die Kristallkugel", "Das Spruchbuch",
    "Eine Inschrift",
]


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


def sammlung(kennung):
    """Eine Sammlung der alten Webseite, für die Namen und Verweise."""
    try:
        with open(INHALT, encoding="utf-8") as f:
            inhalt = json.load(f)
    except (OSError, ValueError):
        return None
    for s in inhalt.get("sammlungen", []):
        if s.get("kennung") == kennung:
            return s
    return None


def feld(halb):
    """Von der Halbspalte auf die Kachel.

    Seit Sitzung 33 führt `welt.json` die Ortstabellen in **halben**
    Feldern, so wie `PLRPOSX` im Original (siehe Datenformate.md, „Die
    Figur geht in halben Feldern"). Die Weltkarte dieser Seiten ist in
    Kacheln gerastert; zweikachelige Orte stehen auf einer ungeraden
    Halbspalte und bekommen hier deshalb ihre linke Kachel.
    """
    return halb // 2


def ortszeile(halb):
    """Von der Halbzeile auf die Kachel, auf der das **Ortszeichen** steht.

    Das Original rundet ab: `RAMPOS` in `PROCS.asm` nimmt die Position
    und schiebt sie mit `LSR` auf die Kachel. Steht die Figur auf einer
    **ungeraden** Halbstelle, also auf der Grenze zweier Kacheln, meldet
    `RIGHTPOS` das mit gesetztem Carry, und `SEARCHEXE` überspringt die
    Kachelprüfung — dort gilt dann überhaupt keine Kachel.

    Für eine Marke auf der Karte braucht es trotzdem eine. Genommen wird
    die **untere**: Im ganzen Datenbestand steht genau ein Ortszeichen
    auf einer ungeraden Halbzeile — **Kokoro-Hi** —, und sein Stadtbild
    liegt auf der unteren der beiden Kacheln. Mit Abrunden zeigte seine
    Marke auf das leere Land darüber. Alle anderen 39 Städte, die 13
    Tore und die 6 Zeitberge stehen gerade; für sie ändert die Regel
    nichts.

    **Nicht** für Spielerpositionen: Der Startpunkt und die Fundstellen
    der Artefakte und Sprüche sind Stellen, auf die man treten muß, und
    dort gilt die Rechnung des Originals — `feld`.
    """
    return (halb + 1) // 2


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
            "spalte": feld(s["weltSpalte"]),
            "zeile": ortszeile(s["weltZeile"]),
        })

    # `GPOSRAM`, dreizehn Tore — die Teleporter der Weltkarte. Jedes
    # führt in genau eine Stadt und jede Stadt hat genau ein Tor,
    # darum läßt sich der Name der alten Webseite eindeutig zuordnen.
    nach_stadt = {}
    tele = sammlung("teleporter")
    if tele:
        for e in tele.get("eintraege", []):
            k = e.get("kopf", {})
            if k.get("town"):
                nach_stadt[kennung(k["town"])] = (e["titel"], e["kennung"])

    stadtname = {o["nr"]: o for o in orte if o["art"] == "stadt"}
    ziele = welt.get("torziele", [])
    for nr, t in enumerate(welt.get("tore", [])):
        ziel = ziele[nr] if nr < len(ziele) else None
        stadt = stadtname.get(ziel)
        name, slug = (nach_stadt.get(kennung(stadt["name"]), (None, None))
                      if stadt else (None, None))
        orte.append({
            "art": "tor",
            "nr": nr,
            "name": name or f"Tor {nr + 1}",
            **({"kennung": slug} if slug else {}),
            "spalte": feld(t["spalte"]),
            # Eine Kachel höher: `GPOSRAM` nennt das magische Feld vor
            # dem Tor, nicht das Tor. `MAGFIELD` in `NIPPON.asm` rechnet
            # beim Rückweg aus der Stadt genauso (`LDA PLRPOSY / SBC #1`),
            # damit der Held nicht sofort wieder versetzt wird. So trifft
            # die Marke bei allen dreizehn die Kachel „Zeittor l".
            "zeile": ortszeile(t["zeile"]) - 1,
            # Wohin es führt — damit die Karte die Linie ziehen kann.
            **({"ziel": ziel,
                "zielName": stadt["name"],
                "zielKennung": stadt["kennung"],
                "zielSpalte": stadt["spalte"],
                "zielZeile": stadt["zeile"]} if stadt else {}),
        })

    # Die Sprüche stehen in `spruchorte` in derselben Reihenfolge wie
    # auf der alten Webseite — geprüft beim Bau der Spruchseiten.
    spruchname = {}
    sp = sammlung("sprueche")
    if sp:
        for i, x in enumerate(sp.get("kopf", {}).get("spells", [])):
            if isinstance(x, dict) and x.get("slug"):
                spruchname[i] = (x.get("name") or x["slug"], x["slug"])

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
            name, slug = None, None
            if art == "artefakt" and nr < len(ARTEFAKTE):
                name = ARTEFAKTE[nr]
            elif art == "spruch":
                name, slug = spruchname.get(nr, (None, None))
            orte.append({
                "art": art,
                "nr": nr,
                "name": o.get("name") or name or f"{titel} {nr + 1}",
                **({"kennung": slug} if slug else {}),
                "spalte": feld(spalte),
                # Zeitberge sind Ortszeichen, Artefakt- und Spruchorte
                # sind Fundstellen — Stellen, auf die man treten muß.
                "zeile": (ortszeile if art == "zeitberg" else feld)(
                    o["zeile"]),
            })

    # Der Schädel am Ende — er liegt erst da, wenn der Weg offen ist,
    # aber auf einer Karte zum Nachschlagen darf er stehen.
    if staedte.get("schaedel"):
        orte.append({
            "art": "schaedel",
            "nr": 0,
            "name": "Der Schädel",
            "spalte": feld(staedte["schaedel"]["weltSpalte"]),
            "zeile": ortszeile(staedte["schaedel"]["weltZeile"]),
        })

    # Wo das Spiel beginnt.
    start = welt.get("start")
    if start:
        orte.append({
            "art": "start",
            "nr": 0,
            "name": "Hier beginnt es",
            "spalte": feld(start["spalte"]),
            "zeile": feld(start["zeile"]),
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
