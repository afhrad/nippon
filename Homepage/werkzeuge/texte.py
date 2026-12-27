# -*- coding: utf-8 -*-
"""Legt die Seitentexte als einzelne Markdown-Dateien heraus.

Die Texte kamen ursprünglich aus dem Grav-System und lagen gesammelt
in `quelle/seiten/inhalt.json` — einer Datei, in der sich schlecht
schreiben läßt. Dieses Werkzeug schreibt jeden Text in eine eigene
Datei unter `quelle/texte/`, wo er von Hand gepflegt werden kann.

Der Bau nimmt von da an die Datei. Fehlt eine, greift er auf
`inhalt.json` zurück; eine **leere** Datei ist dagegen eine
Entscheidung und läßt die Seite ohne Text.

    python3 -I Homepage/werkzeuge/texte.py          # nur was fehlt
    python3 -I Homepage/werkzeuge/texte.py --alle   # auch Vorhandenes

`--alle` überschreibt eigene Änderungen und ist nur gedacht, wenn die
Originaltexte neu eingelesen wurden.
"""
import json
import os
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
QUELLE = os.path.join(os.path.dirname(HIER), "quelle")
TEXTE = os.path.join(QUELLE, "texte")

KOPF = """<!--
Dieser Text steht auf der Seite »{titel}«, gleich unter der
Überschrift. Es ist gewöhnliches Markdown: Absätze, # Überschriften,
*kursiv*, **fett**, [Verweise](ziel.html), ![Bilder](bild.png),
- Listen, | Tabellen |.

Alles Weitere auf der Seite — Karten, Tabellen, Listen — wird aus den
Spieldaten erzeugt und steht nicht hier. Die Datei darf leer sein;
dann hat die Seite keinen einleitenden Text.
{platzhalter}-->
"""

#: Was auf welcher Art von Seite erzeugt wird und per Platzhalter an
#: eine beliebige Stelle gesetzt werden kann.
PLATZHALTER = {
    "staedte": ("stadtplan", "der Stadtplan mit den Bewohnern darauf"),
    "personen": ("umgebung", "der Ausschnitt der Stadtkarte"),
    "haendler": ("bilder", "die Bilder aus den Spieldaten"),
    "sprueche": ("bilder", "die Bilder aus den Spieldaten"),
    "raetsel": ("bilder", "die Bilder aus den Spieldaten"),
    "teleporter": ("bilder", "die Bilder aus den Spieldaten"),
    "galerie": ("bilder", "alle Bilder aus bilder/galerie/"),
    "start": ("kacheln", "die Kacheln mit den Bereichen der Seite"),
    "karte": ("karte", "die große, zoombare Weltkarte"),
    "spielen": ("spiel", "das Spielfenster"),
}

HINWEIS = """
Platzhalter, die der Bau ersetzt — sie dürfen an jeder Stelle und
auch gar nicht stehen:

  {{{{{name}}}}}   {was}

Ein eigenes Bild bindet ![Unterschrift](datei.png) ein; die Datei
gehört nach Homepage/quelle/bilder/eigene/.
"""


def schreibe(pfad, titel, text, alle):
    """Eine Textdatei anlegen, Vorhandenes nur auf Wunsch ersetzen."""
    ganz = os.path.join(TEXTE, pfad)
    if os.path.exists(ganz) and not alle:
        return False
    # Welcher Platzhalter auf diese Seite gehört, sagt ihr Ordner —
    # oder, bei den Hauptseiten, ihr Name.
    teil = pfad.split("/")[0].removesuffix(".md")
    name_was = PLATZHALTER.get(teil)
    hinweis = (HINWEIS.format(name=name_was[0], was=name_was[1])
               if name_was else "")
    os.makedirs(os.path.dirname(ganz) or ".", exist_ok=True)
    with open(ganz, "w", encoding="utf-8") as f:
        f.write(KOPF.format(titel=titel, platzhalter=hinweis))
        if name_was:
            f.write("\n{{" + name_was[0] + "}}\n")
        if text.strip():
            f.write("\n" + text.strip() + "\n")
    return True


def main():
    alle = "--alle" in sys.argv
    roh = json.load(open(os.path.join(QUELLE, "seiten", "inhalt.json"),
                         encoding="utf-8"))
    neu = hatte = 0

    for seite in roh.get("seiten", []):
        if schreibe(f"{seite['kennung']}.md", seite["titel"],
                    seite.get("text", ""), alle):
            neu += 1
        else:
            hatte += 1
        for unter in seite.get("unterseiten", []):
            if schreibe(f"{seite['kennung']}/{unter['kennung']}.md",
                        unter["titel"], unter.get("text", ""), alle):
                neu += 1
            else:
                hatte += 1

    for sammlung in roh.get("sammlungen", []):
        kennung = sammlung["kennung"]
        if schreibe(f"{kennung}.md", sammlung["titel"],
                    sammlung.get("text", ""), alle):
            neu += 1
        else:
            hatte += 1
        for eintrag in sammlung.get("eintraege", []):
            if schreibe(f"{kennung}/{eintrag['kennung']}.md",
                        eintrag["titel"], eintrag.get("text", ""), alle):
                neu += 1
            else:
                hatte += 1

    # Die Spielseite hat keinen Eintrag in den Grav-Daten.
    if schreibe("spielen.md", "Spielen", "", alle):
        neu += 1
    else:
        hatte += 1

    print(f"{neu} Dateien angelegt, {hatte} vorhandene gelassen")
    print(f"in {TEXTE}")


if __name__ == "__main__":
    main()
