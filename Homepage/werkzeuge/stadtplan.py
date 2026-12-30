#!/usr/bin/env python3
"""Zeichnet die vierzig Stadtpläne der Homepage — Frage D12.

    python3 Homepage/werkzeuge/stadtplan.py              # prüfen
    python3 Homepage/werkzeuge/stadtplan.py --schreiben   # Bilder erzeugen
    python3 Homepage/werkzeuge/stadtplan.py --schreiben akuji takedo

Die Pläne, die von nippon-museum.de stammen, sind an mehreren Stellen
ungenau, und einer fehlt ganz. Dieses Werkzeug zeichnet sie aus den
Spieldaten neu — aus denselben Dateien, aus denen auch das Spiel sein
Bild aufbaut, und mit derselben Rechnung.

**Was dabei anders wird als in den alten Bildern:**

1. **Eine Kachel trägt vier Farben, nicht eine.** Sie besteht aus 2 × 2
   Zeichen, und `ZS1FARBDT` gibt jedem seine eigene Farbe. Ein Baum ist
   oben grün und unten braun. Die alten Pläne (und die PNG-Kacheln unter
   `Referenzen/Zeichensatz/`) gehen auf die grobe Farbtabelle aus
   `SHOWMAP.C` von 1991 zurück: eine Farbe je Kachel.

2. **Eine Figur trägt die Farbe ihrer Art, nicht ihrer Gestalt.** Es gibt
   sechzehn Gestalten, aber zweiunddreißig Arten; `ECOL` färbt jede
   einzeln. Ein Bushi (12) ist grau, ein Pilger (28) weiß — in den alten
   Plänen sehen beide gleich aus.

3. **Tokoro Chian hat überhaupt keine Bewohner im Bild.** Der Plan wurde
   ohne sie erzeugt; die Marken der Stadtseite zeigen ins Leere.

4. **In Fujokawa steht an jeder Stelle die falsche Gestalt.** Die zwölf
   Bilder wurden dort in anderer Reihenfolge auf die Plätze gesetzt:
   HAKUBUTSUKAN ist nach den Daten ein Philosoph und im Bild ein Mönch,
   BUDDHA ein Buddha und im Bild eine Wache.

**Dazu kommt eine zweite Lage je Stadt:** `townpass-<kennung>.png` zeigt,
wo man gehen kann und wo nicht — und hebt die **Durchgänge** hervor, also
die Stellen, an denen eine Mauer durchlässig ist. Siehe `durchgaenge`.

**Und die zehn Einzelkacheln der Opferstatuen** — die Bilder, die die
Stadtseite über die Felder legt, welche ein Opfer öffnet — kommen jetzt
ebenfalls aus diesem Zeichensatz statt aus der Näherung (siehe
`statuenkacheln`, Frage D13).

Liest nur `Spiel/public/daten/`; schreibt nach
`Homepage/quelle/bilder/towns/` und `.../stadtkacheln/`.
"""

import json
import os
import re
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(os.path.dirname(HIER))
sys.path.insert(0, HIER)
import png                                                   # noqa: E402

DATEN = os.path.join(WURZEL, "Spiel", "public", "daten")
TOWNS = os.path.join(WURZEL, "Homepage", "quelle", "bilder", "towns")
#: Dorthin kommen die Einzelkacheln, die ein Opfer erscheinen lässt.
EINZELKACHELN = os.path.join(WURZEL, "Homepage", "quelle", "bilder",
                             "stadtkacheln")

#: Eine Stadtkarte ist 64 × 64 Felder, ein Feld 16 × 16 Punkte.
KANTE, FELD = 64, 16
#: Ein Sprite ist 24 × 21 Punkte groß und sitzt gegenüber seiner Kachel
#: um vier Punkte nach links und drei nach oben versetzt — `SEPOSDTXL`
#: und `SEPOSDTY` gegen die Bildkante gerechnet (E-019, `bild.ts`).
SPRITE_BREITE, SPRITE_HOEHE = 24, 21
SPRITE_X, SPRITE_Y = -4, -3
#: `MOMTYP AND 15` wählt die Gestalt, `lage` dann Richtung und Laufbild.
LAGEN_JE_GESTALT, BILDER_JE_RICHTUNG = 8, 2
#: Richtung 1 ist „unten", also zum Betrachter — so steht eine Figur auf
#: einem Plan am natürlichsten.
RICHTUNG_PLAN, BILD_PLAN = 1, 0
#: In der Stadt lädt `WSPRLOAD` die Gestalten 8–11 neu; im erzeugten Bild
#: liegt diese Fassung als Gestalt 16–19 (`gestaltFuerOrt`).
STADTGESTALT_AB, STADTGESTALT_BIS, STADTGESTALT_VERSATZ = 8, 11, 16
#: Bits 6 und 7 des Kartenbytes.
BIT_SPERRT, BIT_VERDECKT = 64, 128
#: Die Kacheln, die ein Bauwerk sind: Wand, Mauer, Säule, Shoji-Wand
#: waagerecht und senkrecht. Nur in ihnen ist eine Lücke eine Tür.
MAUERWERK = (8, 9, 10, 11, 12)


def kennung(name):
    """Aus „TOKORO CHIAN" wird „tokorochian" — so heißen die Bilder."""
    return re.sub(r"[^a-z0-9]", "", name.lower())


def lade():
    """Die Spieldaten, aus denen ein Plan entsteht."""
    with open(os.path.join(DATEN, "staedte.json"), encoding="utf-8") as f:
        staedte = json.load(f)
    with open(os.path.join(DATEN, "stadtkarten.bin"), "rb") as f:
        karten = f.read()
    return staedte, karten


def kachelsatz(datei, lage=0):
    """Die 64 Kacheln eines Zeichensatzbildes als Punktlisten.

    Das Bild ist 1024 × 32: 64 Kacheln nebeneinander, darunter dieselben
    noch einmal in den **Nachtfarben**. `lage` wählt die Zeile — 0 Tag,
    1 Nacht. Nachts wechselt allein die Farbtabelle, der Zeichensatz
    bleibt (siehe Datenformate.md).
    """
    breite, hoehe, pixel = png.lies(datei)
    aus = []
    for k in range(breite // FELD):
        feld = []
        for y in range(FELD):
            zeile = lage * FELD + y
            anfang = (zeile * breite + k * FELD) * 3
            for x in range(FELD):
                feld.append(tuple(pixel[anfang + x * 3:anfang + x * 3 + 3]))
        aus.append(feld)
    return aus


def spritesatz():
    """Die Sprite-Lagen, jede als (Punkte, Deckkraft).

    Zwei Bilder gehören zusammen: `gestalten.png` trägt die festen Farben
    ($D025 und $D026), `gestalten-eigen.png` die Maske für die Farbe, die
    aus `ECOL` kommt. Das Spiel legt sie übereinander — hier geschieht
    dasselbe in `figur`.
    """
    satz = []
    for name in ("gestalten.png", "gestalten-eigen.png"):
        breite, hoehe, pixel, deck = png.lies(
            os.path.join(DATEN, name), mit_alpha=True)
        lagen = []
        for l in range(breite // SPRITE_BREITE):
            punkte, kraft = [], []
            for y in range(SPRITE_HOEHE):
                anfang = y * breite + l * SPRITE_BREITE
                for x in range(SPRITE_BREITE):
                    punkte.append(tuple(pixel[(anfang + x) * 3:
                                              (anfang + x) * 3 + 3]))
                    kraft.append(deck[anfang + x])
            lagen.append((punkte, kraft))
        satz.append(lagen)
    return satz[0], satz[1]


def figur(gestalt, art, blatt, maske, artfarben):
    """Eine Figur in ihrer Artfarbe, als Punktliste mit `None` für Luft.

    Erst die eigene Maske in der Farbe aus `ECOL`, dann das Blatt mit den
    festen Farben darüber — genau die Reihenfolge aus `spriteMitFarbe`.
    """
    if STADTGESTALT_AB <= gestalt <= STADTGESTALT_BIS:
        gestalt = STADTGESTALT_VERSATZ + gestalt - STADTGESTALT_AB
    l = (gestalt * LAGEN_JE_GESTALT
         + RICHTUNG_PLAN * BILDER_JE_RICHTUNG + BILD_PLAN)
    if l >= len(blatt):
        return None
    oben, oben_kraft = blatt[l]
    unten, unten_kraft = maske[l]
    eigen = tuple(artfarben[art & 31])
    aus = []
    for i in range(SPRITE_BREITE * SPRITE_HOEHE):
        if oben_kraft[i]:
            aus.append(oben[i])
        elif unten_kraft[i]:
            aus.append(eigen)
        else:
            aus.append(None)
    return aus


def durchgaenge(karte):
    """Wo eine Mauer durchlässig ist — die „Geheimtüren".

    Die Sperre steht **je Feld** im Kartenbyte (Bit 6), nicht je Kachel.
    Dieselbe Mauer kann also an einer Stelle sperren und an der nächsten
    nicht. Wo ein offenes Mauerfeld zwischen zwei sperrenden desselben
    Bauwerks liegt, ist es ein Durchgang: Im Bild sieht man eine Wand,
    hindurch kommt man trotzdem.

    53 solcher Stellen gibt es, verteilt auf 19 der 40 Städte.
    """
    def byte(sp, ze):
        if not (0 <= sp < KANTE and 0 <= ze < KANTE):
            return 62 | BIT_VERDECKT
        return karte[ze * KANTE + sp]

    def mauer_sperrt(sp, ze):
        b = byte(sp, ze)
        return b & BIT_SPERRT and (b & 63) in MAUERWERK

    aus = set()
    for ze in range(KANTE):
        for sp in range(KANTE):
            b = byte(sp, ze)
            if (b & 63) not in MAUERWERK or b & BIT_SPERRT:
                continue
            if ((mauer_sperrt(sp - 1, ze) and mauer_sperrt(sp + 1, ze))
                    or (mauer_sperrt(sp, ze - 1) and mauer_sperrt(sp, ze + 1))):
                aus.add((sp, ze))
    return aus


def plan(karte, stadt, stadtkacheln, weltkacheln, blatt, maske, artfarben):
    """Einen Stadtplan zeichnen: 1024 × 1024 Punkte."""
    breite = KANTE * FELD
    pixel = bytearray(breite * breite * 3)

    # --- Der Untergrund. `CLANDCHR` tauscht in jeder Stadt eine Kachel
    # gegen eine aus dem Geländezeichensatz: Kachel 61 ist drinnen ein
    # Tisch, draußen vor dem Tor aber das, was dort wächst.
    tausch = stadt.get("wechselkachel")
    for ze in range(KANTE):
        for sp in range(KANTE):
            nr = karte[ze * KANTE + sp] & 63
            feld = (weltkacheln[tausch] if nr == 61 and tausch is not None
                    else stadtkacheln[nr])
            for y in range(FELD):
                anfang = ((ze * FELD + y) * breite + sp * FELD) * 3
                for x in range(FELD):
                    pixel[anfang + x * 3:anfang + x * 3 + 3] = \
                        bytes(feld[y * FELD + x])

    # --- Die Bewohner. Ihre Stelle steht in halben Feldern.
    gesetzt = 0
    for person in stadt["personen"]:
        sp, ze = person["spalte"] // 2, person["zeile"] // 2
        if not (0 <= sp < KANTE and 0 <= ze < KANTE):
            continue
        bild = figur(person["gestalt"], person["art"], blatt, maske, artfarben)
        if bild is None:
            continue
        for y in range(SPRITE_HOEHE):
            py = ze * FELD + SPRITE_Y + y
            if not 0 <= py < breite:
                continue
            for x in range(SPRITE_BREITE):
                px = sp * FELD + SPRITE_X + x
                farbe = bild[y * SPRITE_BREITE + x]
                if farbe is None or not 0 <= px < breite:
                    continue
                i = (py * breite + px) * 3
                pixel[i:i + 3] = bytes(farbe)
        gesetzt += 1
    return pixel, gesetzt


#: Die Farben der zweiten Lage. Rot sperrt, Gelb verdeckt (man kann hinein,
#: sieht aber nicht hindurch), Grün ist ein Durchgang durch eine Mauer.
LAGENFARBEN = {
    "sperrt": ((200, 40, 40), 85),
    "verdeckt": ((230, 200, 60), 70),
    "durchgang": ((60, 230, 90), 230),
}


def begehbarkeit(karte, tueren):
    """Die zweite Lage: wo man gehen kann, und wo eine Mauer offen ist."""
    breite = KANTE * FELD
    pixel = bytearray(breite * breite * 3)
    deck = bytearray(breite * breite)
    for ze in range(KANTE):
        for sp in range(KANTE):
            b = karte[ze * KANTE + sp]
            if (sp, ze) in tueren:
                art = "durchgang"
            elif b & BIT_SPERRT:
                art = "sperrt"
            elif b & BIT_VERDECKT:
                art = "verdeckt"
            else:
                continue
            farbe, kraft = LAGENFARBEN[art]
            rand = art == "durchgang"
            for y in range(FELD):
                for x in range(FELD):
                    # Ein Durchgang bekommt einen Rahmen statt einer
                    # Füllung, damit die Kachel darunter sichtbar bleibt.
                    if rand and not (x < 2 or y < 2 or x >= FELD - 2
                                     or y >= FELD - 2):
                        continue
                    i = (ze * FELD + y) * breite + sp * FELD + x
                    pixel[i * 3:i * 3 + 3] = bytes(farbe)
                    deck[i] = kraft
    return pixel, deck


def statuenkacheln(staedte, kacheln):
    """Die Kacheln, die ein Opfer an der Opferstatue erscheinen lässt.

    Die Stadtseite legt sie über die Felder, die das Opfer öffnet
    (`bauen.py`, `stadtmarken`). Bisher lagen dort zehn Bilder, deren
    Herkunft sich nicht mehr feststellen ließ; sie standen in derselben
    groben Näherung von 1991 wie die alten Pläne — ein Baum einfarbig
    grün statt grüne Krone auf braunem Stamm. Jetzt entstehen sie aus
    demselben Zeichensatz wie die Pläne (D13).

    Geschrieben wird nur, was wirklich gebraucht wird: die Kacheln, die
    in den Spieldaten als Ziel einer Opferstatue stehen.
    """
    nummern = sorted({stadt["opferstatue"]["kachel"]
                      for stadt in staedte["staedte"]
                      if stadt.get("opferstatue")
                      and stadt["opferstatue"].get("kachel") is not None})
    os.makedirs(EINZELKACHELN, exist_ok=True)
    for nr in nummern:
        pixel = bytearray()
        for punkt in kacheln[nr]:
            pixel += bytes(punkt)
        png.schreibe(os.path.join(EINZELKACHELN, f"{nr}.png"),
                     FELD, FELD, bytes(pixel), stufe=9)
    return nummern


def main():
    schreiben = "--schreiben" in sys.argv
    nur = {a.lower() for a in sys.argv[1:] if not a.startswith("--")}
    staedte, karten = lade()
    stadtkacheln = kachelsatz(os.path.join(DATEN, "stadtkacheln.png"))
    weltkacheln = kachelsatz(os.path.join(DATEN, "kacheln.png"))
    blatt, maske = spritesatz()
    artfarben = staedte["artfarben"]

    print(f"{len(stadtkacheln)} Stadtkacheln, {len(blatt)} Sprite-Lagen, "
          f"{len(artfarben)} Artfarben")
    alle_tueren = 0
    verzeichnis = {}
    for nr, stadt in enumerate(staedte["staedte"]):
        k = kennung(stadt["name"])
        if nur and k not in nur:
            continue
        karte = karten[nr * KANTE * KANTE:(nr + 1) * KANTE * KANTE]
        tueren = durchgaenge(karte)
        alle_tueren += len(tueren)
        verzeichnis[k] = sorted([sp, ze] for sp, ze in tueren)
        hinweis = f", {len(tueren)} Durchgaenge" if tueren else ""
        if not schreiben:
            print(f"  {stadt['name']:16s} {len(stadt['personen']):2d} Bewohner"
                  f"{hinweis}")
            continue
        pixel, gesetzt = plan(karte, stadt, stadtkacheln, weltkacheln,
                              blatt, maske, artfarben)
        datei = os.path.join(TOWNS, f"town-{k}.png")
        png.schreibe(datei, KANTE * FELD, KANTE * FELD, pixel, stufe=9)
        lagenpixel, lagendeck = begehbarkeit(karte, tueren)
        lagendatei = os.path.join(TOWNS, f"townpass-{k}.png")
        png.schreibe(lagendatei, KANTE * FELD, KANTE * FELD, lagenpixel,
                     stufe=9, alpha=lagendeck)
        print(f"  {stadt['name']:16s} {gesetzt:2d} Bewohner{hinweis}"
              f"  {os.path.getsize(datei) // 1024:4d} kB"
              f" + {os.path.getsize(lagendatei) // 1024:3d} kB")
    if schreiben and not nur:
        # `bauen.py` braucht die Zahl, um die Bildunterschrift zu setzen.
        with open(os.path.join(TOWNS, "durchgaenge.json"), "w",
                  encoding="utf-8") as f:
            json.dump(verzeichnis, f, ensure_ascii=False, indent=1,
                      sort_keys=True)
        nummern = statuenkacheln(staedte, stadtkacheln)
        print(f"  {len(nummern)} Einzelkacheln fuer die Opferstatuen: "
              + ", ".join(str(n) for n in nummern))
    print(f"\n{alle_tueren} Durchgaenge insgesamt"
          + ("" if schreiben else
             "\nNichts geschrieben — mit --schreiben werden die Bilder erzeugt."))


if __name__ == "__main__":
    main()
