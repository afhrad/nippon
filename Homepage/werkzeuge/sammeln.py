#!/usr/bin/env python3
"""Holt alle Inhalte aus dem alten Grav-System ins Quellverzeichnis.

    python3 Homepage/werkzeuge/sammeln.py

Grav legt jede Seite als Markdown-Datei mit einem YAML-Kopf ab, und der
Kopf trägt mehr als nur den Titel: ganze Personenlisten, Händlerwaren
und Rätseltexte stehen dort. Was davon Text ist, kommt hierher; was
Spieldaten sind, holen wir uns lieber aus `Spiel/public/daten/`, weil
das unmittelbar aus den Disketten erzeugt wird und nicht abgeschrieben
ist.

Das Ergebnis liegt unter `Homepage/quelle/` und ist das, woraus
`bauen.py` die Webseite macht. Grav selbst wird danach nicht mehr
gebraucht.

`Homepage-Grav/` wird nur gelesen.
"""

import json
import os
import re
import shutil
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(os.path.dirname(HIER))
GRAV = os.path.join(WURZEL, "Homepage-Grav", "user", "pages")
QUELLE = os.path.join(WURZEL, "Homepage", "quelle")

#: Welche Grav-Ordner welche Seite werden, und wie sie heißen soll.
SEITEN = [
    ("01.home", "homepage.de.md", "start", "Willkommen"),
    ("02.gallery", "default.de.md", "galerie", "Galerie"),
    ("03.story", "blog.de.md", "texte", "Texte"),
    ("04.source", "blog.de.md", "quelltext", "Quelltext"),
    ("05.mappings", "maps.de.md", "karte", "Karten"),
    ("impressum", "default.de.md", "impressum", "Impressum"),
    ("datenschutzerklaerung", "default.de.md", "datenschutz", "Datenschutz"),
]

#: Seiten, die Unterseiten haben, aber keine Sammlung im engeren
#: Sinn sind: die Story-Fassungen und die Quelltextbeispiele.
MIT_UNTERSEITEN = [
    ("03.story", "texte"),
    ("04.source", "quelltext"),
]

#: Sammelseiten mit Unterseiten je Eintrag.
SAMMLUNGEN = [
    ("towns", "towns.de.md", "staedte", "Städte"),
    ("personen", "blog.de.md", "personen", "Personen"),
    ("merchants", "merchants.de.md", "haendler", "Händler"),
    ("spells", "spells.de.md", "sprueche", "Zaubersprüche"),
    ("riddles", "riddles.de.md", "raetsel", "Rätsel"),
    ("teleporters", "teleporters.de.md", "teleporter", "Teleporter"),
    ("sounds", "sounds.de.md", "klaenge", "Klänge"),
]

BILDARTEN = (".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg")
KLANGARTEN = (".mp3", ".ogg", ".wav")


def kopf_und_rumpf(pfad):
    """Den YAML-Kopf vom Markdown trennen.

    Ein eigener kleiner Leser, weil PyYAML nicht überall installiert
    ist und die Köpfe hier einfach gebaut sind: Schlüssel, Listen von
    Abbildungen, und Einrückung. Mehr steht in keinem der Köpfe —
    nachgesehen, nicht vermutet.
    """
    text = open(pfad, encoding="utf-8").read()
    if not text.startswith("---"):
        return {}, text
    ende = text.find("\n---", 3)
    if ende < 0:
        return {}, text
    return lies_yaml(text[3:ende]), text[ende + 4:].lstrip("\n")


def entkleiden(wert):
    """Anführungszeichen weg, wenn welche da sind."""
    wert = wert.strip()
    if len(wert) > 1 and wert[0] in "'\"" and wert[-1] == wert[0]:
        return wert[1:-1]
    return wert


#: Eine Kopfzeile: Einrücktiefe, ob sie ein Listeneintrag beginnt,
#: Schlüssel und Wert. Schlüssel und Wert dürfen leer sein.
_ZEILE = re.compile(r"^(\s*)(-\s*)?(?:([A-Za-z0-9_-]+):\s*(.*))?$")


def lies_yaml(roh):
    """Ein Kopf als Abbildung; was Striche hat, wird eine Liste.

    Die Köpfe hier sind einfach gebaut: Schlüssel mit Wert, Schlüssel
    mit eingerücktem Block darunter, und Listen von Abbildungen. Mehr
    kommt in keinem von ihnen vor — nachgesehen, nicht vermutet.
    """
    zeilen = []
    for zeile in roh.split("\n"):
        if not zeile.strip() or zeile.lstrip().startswith("#"):
            continue
        m = _ZEILE.match(zeile.rstrip())
        if not m:
            continue
        einzug, strich, name, wert = m.groups()
        tiefe = len(einzug)
        if strich:
            # Der Strich selbst rückt den Eintrag ein; ein Schlüssel
            # dahinter gehört schon zu ihm.
            zeilen.append((tiefe, True, None, None))
            if name:
                zeilen.append((tiefe + 2, False, name, wert or ""))
        elif name:
            zeilen.append((tiefe, False, name, wert or ""))
    wert, _ = _block(zeilen, 0, -1)
    return wert if isinstance(wert, dict) else {}


def _block(zeilen, i, aussen):
    """Alles, was tiefer als `aussen` eingerückt ist, ab Zeile `i`.

    Gibt den gelesenen Wert und die erste Zeile zurück, die nicht mehr
    dazugehört.
    """
    if i >= len(zeilen):
        return {}, i
    tiefe = zeilen[i][0]
    if zeilen[i][1]:                      # eine Liste
        aus = []
        while i < len(zeilen) and zeilen[i][0] == tiefe and zeilen[i][1]:
            eintrag, i = _block(zeilen, i + 1, tiefe)
            aus.append(eintrag)
        return aus, i

    aus = {}
    while i < len(zeilen) and zeilen[i][0] > aussen:
        t, strich, name, wert = zeilen[i]
        if t < tiefe or strich:
            break
        if wert:
            aus[name] = entkleiden(wert)
            i += 1
        else:
            aus[name], i = _block(zeilen, i + 1, t)
    return aus, i


def bilder_kopieren(von, nach):
    """Alle Bilder und Klänge eines Ordners, flach.

    Der Zielordner entsteht erst, wenn es wirklich etwas zu kopieren
    gibt — sonst bliebe für jede textliche Seite ein leerer Ordner
    zurück.
    """
    n = 0
    for name in sorted(os.listdir(von)):
        p = os.path.join(von, name)
        if not os.path.isfile(p):
            continue
        if name.lower().endswith(BILDARTEN + KLANGARTEN):
            if n == 0:
                os.makedirs(nach, exist_ok=True)
            shutil.copy2(p, os.path.join(nach, name))
            n += 1
    return n


def eine_seite(ordner, datei, kennung, titel, mit_bildern=True):
    pfad = os.path.join(GRAV, ordner, datei)
    if not os.path.exists(pfad):
        return None
    kopf, rumpf = kopf_und_rumpf(pfad)
    # Die Sammelseiten holen ihre Bilder zentral aus `images/`; nur die
    # einzelnen Seiten haben eigene daneben liegen.
    bilder = (bilder_kopieren(os.path.join(GRAV, ordner),
                              os.path.join(QUELLE, "bilder", kennung))
              if mit_bildern else 0)
    return {
        "kennung": kennung,
        "titel": kopf.get("title", titel),
        "vorlage": kopf.get("template", "default"),
        "kopf": kopf,
        "text": rumpf,
        "bilder": bilder,
    }


def unterseiten(ordner):
    """Die Einzelseiten einer Sammlung, nach Ordnername."""
    wurzel = os.path.join(GRAV, ordner)
    aus = []
    if not os.path.isdir(wurzel):
        return aus
    for name in sorted(os.listdir(wurzel)):
        unter = os.path.join(wurzel, name)
        if not os.path.isdir(unter):
            continue
        md = [f for f in os.listdir(unter) if f.endswith(".md")]
        if not md:
            continue
        kopf, rumpf = kopf_und_rumpf(os.path.join(unter, md[0]))
        aus.append({
            "kennung": kopf.get("slug", name),
            "ordner": name,
            "titel": kopf.get("title", name),
            "kopf": kopf,
            "text": rumpf,
        })
    return aus


def main():
    if not os.path.isdir(GRAV):
        sys.exit(f"{GRAV} gibt es nicht")
    os.makedirs(os.path.join(QUELLE, "seiten"), exist_ok=True)

    inhalt = {"seiten": [], "sammlungen": []}
    for ordner, datei, kennung, titel in SEITEN:
        s = eine_seite(ordner, datei, kennung, titel)
        if s:
            inhalt["seiten"].append(s)
            print(f"  {kennung}: {len(s['text'])} Zeichen, "
                  f"{s['bilder']} Bilder")

    # Die Unterseiten der Textbereiche — Story-Fassungen, Handbuch,
    # Quelltextbeispiele. Sie hängen an ihrer Hauptseite.
    for ordner, kennung in MIT_UNTERSEITEN:
        kinder = unterseiten(ordner)
        if not kinder:
            continue
        bilder = 0
        for k in kinder:
            bilder += bilder_kopieren(
                os.path.join(GRAV, ordner, k["ordner"]),
                os.path.join(QUELLE, "bilder", kennung))
        for seite in inhalt["seiten"]:
            if seite["kennung"] == kennung:
                seite["unterseiten"] = kinder
                break
        print(f"  {kennung}: {len(kinder)} Unterseiten, {bilder} Bilder")

    for ordner, datei, kennung, titel in SAMMLUNGEN:
        s = eine_seite(ordner, datei, kennung, titel, mit_bildern=False)
        kinder = unterseiten(ordner)
        # Die Bilder der Unterseiten liegen in deren Ordnern.
        bilder = 0
        for k in kinder:
            bilder += bilder_kopieren(
                os.path.join(GRAV, ordner, k["ordner"]),
                os.path.join(QUELLE, "bilder", kennung))
        inhalt["sammlungen"].append({
            "kennung": kennung,
            "titel": (s or {}).get("titel", titel),
            "text": (s or {}).get("text", ""),
            "kopf": (s or {}).get("kopf", {}),
            "eintraege": kinder,
        })
        print(f"  {kennung}: {len(kinder)} Einträge, {bilder} Bilder")

    # Die Bilder liegen nicht bei den Seiten, sondern gesammelt unter
    # `pages/images/`. `interactive/` bleibt liegen: das sind die alten,
    # verzerrten Kartenkacheln, und die erzeugt `karte.py` neu.
    geteilt = os.path.join(GRAV, "images")
    if os.path.isdir(geteilt):
        for unter in sorted(os.listdir(geteilt)):
            q = os.path.join(geteilt, unter)
            if not os.path.isdir(q) or unter == "interactive":
                continue
            n = bilder_kopieren(q, os.path.join(QUELLE, "bilder", unter))
            print(f"  Bilder {unter}: {n}")

    # Die Klänge liegen flach im Ordner der Sammelseite.
    klaenge = os.path.join(GRAV, "sounds")
    if os.path.isdir(klaenge):
        n = bilder_kopieren(klaenge, os.path.join(QUELLE, "klaenge"))
        print(f"  Klänge: {n}")

    ziel = os.path.join(QUELLE, "seiten", "inhalt.json")
    with open(ziel, "w", encoding="utf-8") as f:
        json.dump(inhalt, f, ensure_ascii=False, indent=1)
    print(f"\n{ziel}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
