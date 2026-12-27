#!/usr/bin/env python3
"""Holt den Lösungsweg aus `Referenzen/Daten/loesung.xml`.

    python3 Homepage/werkzeuge/loesung.py

Die Datei ist die einzige aus jenem Ordner, die es nie auf die alte
Seite geschafft hat. Sie beschreibt einen vollständigen Weg durch das
Spiel in sechsundsechzig Schritten, geschrieben von den Autoren
selbst — sie haben ihn nach eigener Angabe nachgespielt und dafür
sieben Stunden gebraucht.

Der Aufbau ist schlicht: ein Vorwort aus Absätzen und einer Liste,
dann je Schritt ein `<h3>` mit der Nummer und darunter eine Liste
von Anweisungen.

Was hier **nicht** geschieht: Verweise setzen und Antworten
verdecken. Das macht `bauen.py`, weil es dafür die Namen der
vorhandenen Seiten braucht.
"""

import html as H
import json
import os
import re
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(os.path.dirname(HIER))
XML = os.path.join(WURZEL, "Referenzen", "Daten", "loesung.xml")
ZIEL = os.path.join(WURZEL, "Homepage", "quelle", "seiten", "loesung.json")


def text(roh):
    """Aus einem Stück XML wird lesbarer Text."""
    t = re.sub(r"<[^>]+>", " ", roh)
    return re.sub(r"\s+", " ", H.unescape(t)).strip()


def listen(roh):
    """Alle `<li>` eines Stücks, der Reihe nach."""
    return [text(m) for m in re.findall(r"<li>(.*?)</li>", roh, re.S)
            if text(m)]


def main():
    if not os.path.exists(XML):
        sys.exit(f"{XML} fehlt.")
    s = open(XML, encoding="iso-8859-15").read()

    erster = s.index("<h3")
    vorn, hinten = s[:erster], s[erster:]

    # Das Vorwort: die Absätze in `<pfl>` und die Liste dazwischen.
    absaetze = [text(m) for m in re.findall(r"<pfl>(.*?)</pfl>", vorn, re.S)]
    absaetze = [a for a in absaetze if a]
    hinweise = listen(vorn)

    # Die Schritte. Jedes `<h3>` trägt nur seine Nummer.
    schritte = []
    stuecke = re.split(r"<h3[^>]*>(.*?)</h3>", hinten, flags=re.S)[1:]
    for nummer, rumpf in zip(stuecke[::2], stuecke[1::2]):
        anweisungen = listen(rumpf)
        if not anweisungen:
            continue
        schritte.append({"nr": text(nummer), "anweisungen": anweisungen})

    daten = {
        "titel": "Der Lösungsweg",
        "absaetze": absaetze,
        "hinweise": hinweise,
        "schritte": schritte,
    }
    os.makedirs(os.path.dirname(ZIEL), exist_ok=True)
    with open(ZIEL, "w", encoding="utf-8") as f:
        json.dump(daten, f, ensure_ascii=False, indent=1)

    anw = sum(len(x["anweisungen"]) for x in schritte)
    print(f"{len(schritte)} Schritte mit {anw} Anweisungen, "
          f"{len(absaetze)} Absätze und {len(hinweise)} Hinweise "
          f"im Vorwort")
    antworten = sum(1 for x in schritte for a in x["anweisungen"]
                    if re.search(r"Antwort\s*:", a, re.I))
    print(f"  {antworten} Anweisungen nennen eine Rätselantwort")


if __name__ == "__main__":
    sys.exit(main())
