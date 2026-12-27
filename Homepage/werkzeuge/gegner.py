#!/usr/bin/env python3
"""Sammelt die 32 Gegner für das Bestiarium der Webseite.

    python3 Homepage/werkzeuge/gegner.py

Schreibt `quelle/seiten/gegner.json` und legt die Bilder unter
`quelle/bilder/gegner/` ab, damit der Bau nicht von `Referenzen/`
abhängt — so wie die Spieldaten unter `Spiel/public/daten/`.

Drei Quellen kommen zusammen:

- `Spiel/public/daten/kampf.json` — die Werte, aus den Disketten
  erzeugt. Darin stehen **zwei** Tabellen gleicher Länge: `gegner`
  für draußen und `stadtgegner` für die Städte. An derselben Stelle
  steht draußen ein Drache und in der Stadt eine Geisha.
- `Referenzen/Daten/monster.xml` — was die Stadtgegner sagen. Eine
  spätere Aufbereitung für die Webseite, kein Original.
- `Referenzen/landsprites/` und `townsprites/` — ihre Bilder, nach
  der Gegnernummer benannt. Dem Land fehlt die 10: der Schatten hat
  kein Bild.
"""

import json
import os
import re
import shutil
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(os.path.dirname(HIER))
QUELLE = os.path.join(WURZEL, "Homepage", "quelle")


#: Woran eine Art gebunden sein kann. Die Zahl meint **draußen**
#: eine Kachel des Land- und **in der Stadt** eine des
#: Stadtzeichensatzes — dieselbe Zahl, zwei Bedeutungen.
GELAENDE_LAND = {
    0: "auf Wasser", 4: "auf Schnee", 18: "auf Feuer",
    35: "im Wald", 62: "in der Leere",
}
#: Kachel 62 und 63 sind für jedes Wesen gesperrt: `SECHRCHK`
#: bricht bei `(Kachel AND 63) >= 62` mit 1 ab, und 1 heißt dort
#: „nicht erlaubt". Wer **an** 62 gebunden ist, darf also nirgends
#: stehen — siehe Gegnerverhalten.md.
GESPERRT_AB = 62

GELAENDE_STADT = {
    0: "auf Wasser", 4: "auf einem Teppich",
    18: "auf einem Teppich", 35: "auf einem freien Platz",
    62: "in der Leere",
}


def nackt(text):
    return re.sub(r"[^a-z0-9]", "", str(text).lower())


def sprueche():
    """Was die Stadtgegner sagen, nach ihrer Nummer.

    Die Zuordnung läuft über den Bildnamen (`09philosophfront1.gif`),
    nicht über den Namen: der weicht an einigen Stellen von den
    Spieldaten ab (dort „Philosophen", hier „Philosoph").
    """
    pfad = os.path.join(WURZEL, "Referenzen", "Daten", "monster.xml")
    aus = {}
    try:
        with open(pfad, encoding="iso-8859-15") as f:
            roh = f.read()
    except OSError:
        return aus
    for rumpf in re.findall(r"<monster\b(.*?)</monster>", roh, re.S):
        bild = re.search(r'src="[^"]*?(\d+)[a-z]+front', rumpf, re.I)
        text = re.search(r'<text name="([^"]*)"', rumpf)
        if not bild or not text:
            continue
        satz = text.group(1).strip()
        # „...“ heißt: dieses Wesen sagt nichts.
        if satz and satz != "...":
            aus[int(bild.group(1))] = satz
    return aus


def bilder():
    """Die Sprites nach `quelle/bilder/gegner/`, als `land-7.gif`."""
    ziel = os.path.join(QUELLE, "bilder", "gegner")
    os.makedirs(ziel, exist_ok=True)
    gefunden = {}
    for ordner, marke in (("landsprites", "land"),
                          ("townsprites", "stadt")):
        weg = os.path.join(WURZEL, "Referenzen", ordner)
        if not os.path.isdir(weg):
            continue
        for name in os.listdir(weg):
            treffer = re.match(r"(\d+)[A-Za-z]+[Ff]ront", name)
            if not treffer or not name.lower().endswith(".gif"):
                continue
            nr = int(treffer.group(1))
            datei = f"{marke}-{nr}.gif"
            shutil.copy(os.path.join(weg, name),
                        os.path.join(ziel, datei))
            gefunden.setdefault(nr, {})[marke] = datei
    return gefunden


def sammeln():
    with open(os.path.join(WURZEL, "Spiel", "public", "daten",
                           "kampf.json"), encoding="utf-8") as f:
        kampf = json.load(f)

    waffen = {w["nr"]: w for w in kampf.get("waffen", [])}
    satz = sprueche()
    bild = bilder()

    aus = []
    for draussen, drinnen in zip(kampf["gegner"], kampf["stadtgegner"]):
        nr = draussen["nr"]
        # Der Name der Seite folgt dem Wesen draußen; wo die beiden
        # verschieden heißen, steht der Stadtname daneben.
        eintrag = {
            "nr": nr,
            "name": draussen["name"],
            "kennung": nackt(draussen["name"]) or f"gegner{nr}",
            "stadtname": (drinnen["name"]
                          if drinnen["name"] != draussen["name"] else None),
            "spruch": satz.get(nr),
            "bildLand": bild.get(nr, {}).get("land"),
            "bildStadt": bild.get(nr, {}).get("stadt"),
            "draussen": werte(draussen, waffen),
            "drinnen": werte(drinnen, waffen, drinnen=True),
            "gleich": alles_gleich(draussen, drinnen),
        }
        aus.append(eintrag)

    # Zwei Behemoth, zwei Kopf: die Kennung muß eindeutig bleiben.
    gesehen = {}
    for e in aus:
        k = e["kennung"]
        if k in gesehen:
            e["kennung"] = f"{k}-{e['nr']}"
        gesehen[k] = True
    return aus


def werte(g, waffen, drinnen=False):
    waffe = waffen.get(g.get("waffe"))
    kachel = g.get("geländeKachel")
    tabelle = GELAENDE_STADT if drinnen else GELAENDE_LAND
    return {
        "trefferpunkte": g["trefferpunkte"],
        "treffer": g["treffer"],
        "abwehr": g["abwehr"],
        "schaden": g["schaden"],
        "erfahrung": g["erfahrung"],
        "tempo": g["tempo"],
        "waffe": waffe["name"] if waffe else None,
        "farbe": "#%02x%02x%02x" % tuple(g["farbe"]),
        "nurNachts": g["nurNachts"],
        "immerFeindlich": g["immerFeindlich"],
        "gelaendeKachel": kachel,
        "gelaende": tabelle.get(kachel) if kachel is not None else None,
        "erscheintNie": kachel is not None and kachel >= GESPERRT_AB,
        "kaempft": g["kaempft"],
        "schwelle": g.get("schwelle", 0),
        "gestalt": g["gestalt"],
    }


def alles_gleich(a, b):
    if not all(a[f] == b[f] for f in a if f != "nr"):
        return False
    # Gleiche Werte sind noch nicht gleiche Bedeutung: die
    # Geländezahl meint drinnen eine andere Kachel als draußen.
    k = a.get("geländeKachel")
    return k is None or GELAENDE_LAND.get(k) == GELAENDE_STADT.get(k)


def main():
    eintraege = sammeln()
    ziel = os.path.join(QUELLE, "seiten", "gegner.json")
    os.makedirs(os.path.dirname(ziel), exist_ok=True)
    with open(ziel, "w", encoding="utf-8") as f:
        json.dump(eintraege, f, ensure_ascii=False, indent=1)
    mit_spruch = sum(1 for e in eintraege if e["spruch"])
    ohne_land = [e["name"] for e in eintraege if not e["bildLand"]]
    print(f"{len(eintraege)} Gegner nach {ziel}")
    print(f"  {mit_spruch} mit Spruch, "
          f"{sum(1 for e in eintraege if e['gleich'])} drinnen wie draußen")
    if ohne_land:
        print(f"  ohne Landbild: {', '.join(ohne_land)}")


if __name__ == "__main__":
    sys.exit(main())
