#!/usr/bin/env python3
"""Zeichnet die Umgebungsausschnitte der Homepage neu — Frage D13.

    python3 Homepage/werkzeuge/umgebung.py              # prüfen
    python3 Homepage/werkzeuge/umgebung.py --schreiben   # Bilder erzeugen
    python3 Homepage/werkzeuge/umgebung.py --schreiben abiruchan akuji

Zwei Sorten kleiner Karten liegen auf der Seite:

* `bilder/persons/person-<kennung>.png` — 7 × 7 Felder der Stadtkarte,
  mit der Person in der Mitte.
* `bilder/towns/townsurr-<kennung>.png` — 9 × 9 Felder der Weltkarte,
  mit der Stadt in der Mitte.

Beide stammten aus dem alten Grav der Museumsseite und standen damit in
derselben Farbnäherung von 1991 wie die Stadtpläne und die Weltkarte
(siehe `stadtplan.py` und `karte.py`). Hier entstehen sie neu: die
Personenausschnitte aus dem fertigen Stadtplan, die Stadtausschnitte aus
der Weltkarte und den Geländekacheln.

**Die Ausfransung bleibt.** Der ausgefranste Rand ist Gestaltung, kein
Befund aus dem Spiel — und er ist zu schade, um ihn beim Neuzeichnen zu
verlieren. Es gibt je Größe **vier** solcher Ränder; sie liegen als
Graustufenbilder unter `ausfransung/`, aus den alten Dateien
herausgelöst. Welches Bild welchen Rand bekommt, bleibt wie es war:
`maskenwahl` erkennt den Rand der vorhandenen Datei wieder. Nur wo es
keine gibt, wird einer über die Kennung gestreut.

**Die Stelle sagen die Spieldaten.** Der Kopf der Personenseite führt
zwar eine `position`, aber sie ist eine spätere Abschrift und an
siebzehn Stellen falsch — elf davon in Fujokawa, wo schon die alten
Pläne die Figuren vertauscht hatten (D12). Maßgeblich ist, was in
`staedte.json` steht.

Liest `Spiel/public/daten/`, `Homepage/quelle/seiten/inhalt.json` und die
fertigen Stadtpläne; schreibt nach `Homepage/quelle/bilder/persons/` und
`.../towns/`.
"""

import hashlib
import json
import os
import re
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(os.path.dirname(HIER))
sys.path.insert(0, HIER)
import png                                                   # noqa: E402
import karte                                                 # noqa: E402

DATEN = os.path.join(WURZEL, "Spiel", "public", "daten")
QUELLE = os.path.join(WURZEL, "Homepage", "quelle")
PERSONS = os.path.join(QUELLE, "bilder", "persons")
TOWNS = os.path.join(QUELLE, "bilder", "towns")
MASKEN = os.path.join(HIER, "ausfransung")

#: Ein Feld ist 16 × 16 Punkte, eine Stadtkarte 64 × 64 Felder.
FELD, STADTKANTE = 16, 64
#: So viele Felder zeigt ein Ausschnitt — ungerade, damit die Person
#: oder die Stadt genau in der Mitte steht.
PERSONENFELDER, STADTFELDER = 7, 9


def nackt(text):
    """Nur Buchstaben und Ziffern, klein — zum Vergleichen von Namen."""
    return re.sub(r"[^a-z0-9]", "", text.lower())


# ------------------------------------------------------------ Ausfransung

def maskensatz(kante):
    """Die vier ausgefransten Ränder dieser Größe, als Deckkraftlisten.

    Sie liegen nebeneinander in `ausfransung/<kante>.png`, als Graustufen
    in einem gewöhnlichen RGB-Bild: hell heißt deckend, schwarz heißt
    durchsichtig.
    """
    breite, hoehe, pixel = png.lies(os.path.join(MASKEN, f"{kante}.png"))
    if hoehe != kante:
        sys.exit(f"ausfransung/{kante}.png: {hoehe} Punkte hoch statt {kante}")
    satz = []
    for i in range(breite // kante):
        maske = bytearray(kante * kante)
        for y in range(kante):
            for x in range(kante):
                maske[y * kante + x] = pixel[(y * breite + i * kante + x) * 3]
        satz.append(bytes(maske))
    return satz


def zuschnitt(maske, kante, breite, hoehe):
    """Die Maske auf ein kleineres Bild beschnitten — ab der linken oberen
    Ecke, wie es die alten Dateien halten.

    Ein Ausschnitt am Rand der Karte ist schmaler oder niedriger als die
    übrigen. Die alte Fassung hat den Rand dann einfach mit abgeschnitten;
    alle neun kleineren Dateien erwiesen sich als Ausschnitt einer der
    vier Masken ab (0, 0).
    """
    if (breite, hoehe) == (kante, kante):
        return maske
    return b"".join(maske[y * kante:y * kante + breite] for y in range(hoehe))


def maskenwahl(satz, kante, pfad, kennung):
    """Welcher der vier Ränder zu diesem Bild gehört.

    Gibt es die Datei schon, wird ihr Rand wiedererkannt — so bleibt die
    Zuordnung über alle Läufe dieselbe, auch nachdem die alten Dateien
    überschrieben sind. Erst wenn es nichts wiederzuerkennen gibt, fällt
    die Wahl über die Kennung; das streut gleichmäßig und ist stabil.
    """
    try:
        breite, hoehe, pixel, deck = png.lies(pfad, mit_alpha=True)
    except (OSError, ValueError, IndexError):
        deck = None
    if deck is not None:
        for i, maske in enumerate(satz):
            if bytes(deck) == zuschnitt(maske, kante, breite, hoehe):
                return i
    return hashlib.md5(kennung.encode("utf-8")).digest()[0] % len(satz)


# ---------------------------------------------------------- Die Ausschnitte

def grenzen(mitte, felder, kante):
    """(anfang, ende) des Ausschnitts — am Kartenrand verschoben.

    Die alte Fassung war hier uneinheitlich: Sie schob den Ausschnitt am
    **linken und oberen** Rand nach innen, schnitt ihn am **rechten und
    unteren** aber ab. Neun Bilder waren darum kleiner als die übrigen
    und hatten an einer Seite einen geraden statt eines ausgefransten
    Randes, während dreizehn andere am Rand lagen und trotzdem die volle
    Größe trugen.

    Hier wird überall geschoben. Jeder Ausschnitt ist dann gleich groß,
    jede Ausfransung vollständig, und es geht nichts verloren; die Person
    steht am Kartenrand nur nicht mehr genau in der Mitte, höchstens um
    `felder // 2` verrückt.
    """
    anfang = min(max(0, mitte - felder // 2), max(0, kante - felder))
    return anfang, min(kante, anfang + felder)


def ausschneiden(bild, bildbreite, sp0, ze0, spalten, zeilen):
    """Ein Rechteck aus einem fertigen Bild, in Feldern gerechnet."""
    breite = spalten * FELD
    aus = bytearray(breite * zeilen * FELD * 3)
    for y in range(zeilen * FELD):
        a = ((ze0 * FELD + y) * bildbreite + sp0 * FELD) * 3
        aus[y * breite * 3:(y + 1) * breite * 3] = bild[a:a + breite * 3]
    return bytes(aus)


def aus_kacheln(karte_bytes, kacheln, sp0, ze0, spalten, zeilen):
    """Ein Rechteck der Weltkarte, Kachel für Kachel gezeichnet."""
    breite = spalten * FELD
    aus = bytearray(breite * zeilen * FELD * 3)
    for fz in range(zeilen):
        for fs in range(spalten):
            ws, wz = sp0 + fs, ze0 + fz
            nr = karte_bytes[wz * karte.SPALTEN + ws] & 63
            quelle = kacheln[nr]
            for y in range(FELD):
                a = y * FELD * 3
                z = ((fz * FELD + y) * breite + fs * FELD) * 3
                aus[z:z + FELD * 3] = quelle[a:a + FELD * 3]
    return bytes(aus)


# -------------------------------------------------------------- Die Stellen

def stadtplaetze(staedte):
    """Je Stadtkennung die Personen aus den Spieldaten, nach Namen.

    Die Stellen stehen dort in **halben** Feldern (Datenformate.md).
    """
    aus = {}
    for stadt in staedte["staedte"]:
        nach_namen = {}
        belegt = set()
        for person in stadt["personen"]:
            if person.get("spalte") is None:
                continue
            stelle = (person["spalte"] // 2, person["zeile"] // 2)
            nach_namen.setdefault(nackt(person["name"]), []).append(stelle)
            belegt.add(stelle)
        aus[nackt(stadt["name"])] = (nach_namen, belegt)
    return aus


def stelle(kopf, plaetze):
    """Wo eine Person steht — und woher die Angabe kommt.

    Drei Wege, in dieser Reihenfolge:

    1. Die Spieldaten kennen den Namen in dieser Stadt. Das ist die
       Wahrheit, auch wenn der Seitenkopf etwas anderes sagt.
    2. Sie kennen ihn nicht, aber auf der Stelle aus dem Seitenkopf steht
       jemand. Dann ist nur die Schreibweise des Namens anders
       („Carsten-jes" gegen „KARSTEN-JES").
    3. Weder noch — dann bleibt der Seitenkopf, mit Hinweis.
    """
    ort = nackt(kopf.get("town", ""))
    if ort not in plaetze:
        return None, "Stadt unbekannt"
    nach_namen, belegt = plaetze[ort]
    kopfstelle = None
    if kopf.get("position-x1") and kopf.get("position-y1"):
        kopfstelle = (int(kopf["position-x1"]) // FELD,
                      int(kopf["position-y1"]) // FELD)

    treffer = nach_namen.get(nackt(kopf.get("name", "")))
    if treffer:
        if len(treffer) > 1 and kopfstelle:
            # Zwei Gleichnamige in einer Stadt: die nähere nehmen.
            treffer = sorted(treffer, key=lambda s: abs(s[0] - kopfstelle[0])
                             + abs(s[1] - kopfstelle[1]))
        gewaehlt = treffer[0]
        if kopfstelle and gewaehlt != kopfstelle:
            return gewaehlt, f"Seitenkopf sagt {kopfstelle}"
        return gewaehlt, None
    if kopfstelle and kopfstelle in belegt:
        return kopfstelle, None
    if kopfstelle:
        return kopfstelle, "in den Spieldaten nicht gefunden"
    return None, "keine Stelle"


# ------------------------------------------------------------------- Lauf

def personen(inhalt, staedte, nur, schreiben):
    """Die Ausschnitte der Stadtkarten, einer je Person."""
    plaetze = stadtplaetze(staedte)
    satz = maskensatz(PERSONENFELDER * FELD)
    kante = PERSONENFELDER * FELD
    plaene = {}
    getan, hinweise, fehlend = 0, [], []
    sammlung = [s for s in inhalt["sammlungen"]
                if s.get("kennung") == "personen"]
    for eintrag in (sammlung[0]["eintraege"] if sammlung else []):
        kopf = eintrag["kopf"]
        datei = kopf.get("surrounding")
        if not datei:
            continue
        kennung = eintrag["kennung"]
        if nur and kennung not in nur:
            continue
        wo, hinweis = stelle(kopf, plaetze)
        if hinweis:
            hinweise.append((kennung, kopf.get("town", ""), hinweis))
        if wo is None:
            fehlend.append(kennung)
            continue
        ort = nackt(kopf.get("town", ""))
        if ort not in plaene:
            pfad = os.path.join(TOWNS, f"town-{ort}.png")
            if not os.path.exists(pfad):
                fehlend.append(kennung)
                continue
            plaene[ort] = png.lies(pfad)
        breite, hoehe, pixel = plaene[ort]
        sp0, sp1 = grenzen(wo[0], PERSONENFELDER, STADTKANTE)
        ze0, ze1 = grenzen(wo[1], PERSONENFELDER, STADTKANTE)
        if not schreiben:
            getan += 1
            continue
        bild = ausschneiden(pixel, breite, sp0, ze0, sp1 - sp0, ze1 - ze0)
        ziel = os.path.join(PERSONS, datei)
        i = maskenwahl(satz, kante, ziel, kennung)
        maske = zuschnitt(satz[i], kante,
                          (sp1 - sp0) * FELD, (ze1 - ze0) * FELD)
        png.schreibe(ziel, (sp1 - sp0) * FELD, (ze1 - ze0) * FELD, bild,
                     stufe=9, alpha=maske)
        getan += 1
    return getan, hinweise, fehlend


def staedteausschnitte(staedte, nur, schreiben):
    """Die Ausschnitte der Weltkarte, einer je Stadt."""
    satz = maskensatz(STADTFELDER * FELD)
    kante = STADTFELDER * FELD
    welt = karte.weltkarte()
    kacheln = karte.gelaendekacheln()
    getan = 0
    for stadt in staedte["staedte"]:
        kennung = nackt(stadt["name"])
        if nur and kennung not in nur:
            continue
        # Auch die Stadt steht in halben Feldern. Ein Bildausschnitt
        # rastert aber auf ganze Kacheln, und er soll das Stadtzeichen
        # zeigen: Auf einer ungeraden Halbzeile wird darum die untere
        # Kachel zur Mitte genommen, denn dort steht das Bauwerk. Das
        # betrifft allein Kokoro-Hi, das einzige der vierzig
        # Stadtzeichen auf halber Zeile. Die Marken der Karte rechnen
        # anders — sie sitzen auf der Stelle, auf der der Spieler steht,
        # und dürfen auf der Kachelgrenze liegen (`stelle` in
        # `marker.py`).
        mitte = (stadt["weltSpalte"] // 2, (stadt["weltZeile"] + 1) // 2)
        sp0, sp1 = grenzen(mitte[0], STADTFELDER, karte.SPALTEN)
        ze0, ze1 = grenzen(mitte[1], STADTFELDER, karte.ZEILEN)
        if not schreiben:
            getan += 1
            continue
        bild = aus_kacheln(welt, kacheln, sp0, ze0, sp1 - sp0, ze1 - ze0)
        ziel = os.path.join(TOWNS, f"townsurr-{kennung}.png")
        i = maskenwahl(satz, kante, ziel, kennung)
        maske = zuschnitt(satz[i], kante,
                          (sp1 - sp0) * FELD, (ze1 - ze0) * FELD)
        png.schreibe(ziel, (sp1 - sp0) * FELD, (ze1 - ze0) * FELD, bild,
                     stufe=9, alpha=maske)
        getan += 1
    return getan


def main():
    schreiben = "--schreiben" in sys.argv
    nur = {a.lower() for a in sys.argv[1:] if not a.startswith("--")}
    with open(os.path.join(DATEN, "staedte.json"), encoding="utf-8") as f:
        staedte = json.load(f)
    with open(os.path.join(QUELLE, "seiten", "inhalt.json"),
              encoding="utf-8") as f:
        inhalt = json.load(f)

    n, hinweise, fehlend = personen(inhalt, staedte, nur, schreiben)
    print(f"{n} Personenausschnitte")
    if hinweise:
        print(f"  {len(hinweise)} Stellen weichen vom Seitenkopf ab "
              f"— die Spieldaten gelten:")
        for kennung, ort, was in sorted(hinweise):
            print(f"    {kennung:20s} {ort:16s} {was}")
    for kennung in fehlend:
        print(f"    ⚠️  {kennung}: übersprungen")

    m = staedteausschnitte(staedte, nur, schreiben)
    print(f"{m} Stadtausschnitte")
    if not schreiben:
        print("\nNichts geschrieben — mit --schreiben werden die Bilder "
              "erzeugt.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
