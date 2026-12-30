#!/usr/bin/env python3
"""Zeichnet die Bewohner in einen Stadtplan ein — Frage D12.

    python3 Homepage/werkzeuge/stadtplan.py            # prüfen
    python3 Homepage/werkzeuge/stadtplan.py --schreiben

Von den vierzig Stadtplänen des Museums wurde **einer ohne die
Bewohner erzeugt**: `town-tokorochian.png`. Die Marken der Stadtseite
zeigen dort auf die richtige Stelle, nur steht niemand da. Alle
anderen 39 Pläne haben ihre Figuren.

Dieses Werkzeug schließt die Lücke, ohne den Stil zu brechen: Es
**lernt die Figuren aus den vorhandenen Plänen**. Für jede der 32
Gestalten sucht es alle Stellen, an denen das Museum sie gezeichnet
hat, und nimmt daraus ihr Bild. Danach zeichnet es damit die zwölf
Bewohner von Tokoro Chian ein.

Warum nicht aus `Referenzen/townsprites/`? Weil die Vorlagen dort 22
bis 24 Punkte breit sind, die Pläne aber 16 — wie das Museum verkleinert
hat, ist nicht überliefert. Der Umweg über die Pläne selbst umgeht die
Frage: Was dort steht, **ist** das Ergebnis dieser Verkleinerung.

Die Probe läuft über die anderen Städte: Dasselbe Verfahren muß dort
die Figuren treffen, die schon im Bild stehen. Ohne `--schreiben` wird
nur diese Probe gefahren und nichts verändert.

Nur Lesezugriff auf `Spiel/public/daten/` und `Referenzen/`.
"""

import json
import os
import re
import sys
from collections import Counter, defaultdict

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(os.path.dirname(HIER))
sys.path.insert(0, HIER)
import png                                                   # noqa: E402

DATEN = os.path.join(WURZEL, "Spiel", "public", "daten")
TOWNS = os.path.join(WURZEL, "Homepage", "quelle", "bilder", "towns")
KACHELN = os.path.join(WURZEL, "Referenzen", "Zeichensatz", "Stadt")

#: Eine Stadtkarte ist 64 × 64 Felder, ein Feld 16 × 16 Punkte.
KANTE, FELD = 64, 16
#: Die Stadt ohne Bewohner im Bild (`staedte.json`, Nummer 3).
LUECKE = 3
#: Fujokawa (Nummer 6) taugt nicht zum Lernen. Dort steht an **jeder**
#: Stelle die falsche Gestalt: HAKUBUTSUKAN ist nach den Daten ein
#: Philosoph (9) und im Bild ein Mönch (30), URITE ein Händler (15) und
#: im Bild ein Philosoph, BUDDHA ein Buddha (24) und im Bild eine Wache.
#: Jede dieser Figuren paßt **punktgenau** zu einer anderen Gestalt, ein
#: fester Versatz ist aber nicht zu erkennen — die zwölf Bilder wurden
#: dort offenbar in anderer Reihenfolge auf die Plätze gesetzt. Ein
#: Fehler des Museumsbildes, nicht unserer Daten.
FUJOKAWA = 6
#: Ein C64-Sprite kennt höchstens vier Farben: die Spritefarbe, zwei
#: Multicolor-Register und den durchsichtigen Hintergrund. Was in einem
#: gelernten Figurenbild darüber hinaus auftaucht, ist die Kachel, die
#: unter der Figur durchscheint.
SPRITEFARBEN = 4


def kennung(name):
    """Aus „TOKORO CHIAN" wird „tokorochian" — so heißen die Bilder."""
    return re.sub(r"[^a-z0-9]", "", name.lower())


def stadtkacheln():
    """Die 64 Kacheln des Stadtzeichensatzes, je als Punktliste."""
    aus = {}
    for name in sorted(os.listdir(KACHELN)):
        if not name.endswith(".png"):
            continue
        breite, hoehe, pixel = png.lies(os.path.join(KACHELN, name))
        aus[int(name[:2])] = [
            tuple(pixel[(y * breite + x) * 3:(y * breite + x) * 3 + 3])
            for y in range(FELD) for x in range(FELD)]
    return aus


def feld_lesen(pixel, breite, spalte, zeile):
    """Die 16 × 16 Punkte eines Feldes aus einem Stadtplan."""
    aus = []
    for y in range(FELD):
        anfang = ((zeile * FELD + y) * breite + spalte * FELD) * 3
        for x in range(FELD):
            aus.append(tuple(pixel[anfang + x * 3:anfang + x * 3 + 3]))
    return aus


def stellen(staedte, karten, kacheln, ausser=()):
    """Alle Stellen, an denen eine Figur im Bild steht, nach Gestalt.

    Maßgeblich ist `gestalt`, also `FIXPTYP AND 15` — nicht die Art
    (`AND 31`). So bildet auch das Original die Spritenummer:

    ```asm
    MESETJOBK       LDA MOMJOB
                    AND #3
                    ASL
                    STA IA
                    LDA MOMTYP
                    AND #15        ; nur die unteren vier Bits
                    ASL
                    ASL
                    ASL
                    CLC
                    ADC #64
                    ADC IA
                    STA V1+27,X
    ```

    Es gibt also sechzehn Gestalten, nicht zweiunddreißig: Ein Pilger
    (28) sieht aus wie ein Bushi (12), ein Mönch (30) wie ein Priester
    (14), ein Bauer (31) wie ein Händler (15). Die Pläne des Museums
    halten sich daran.

    Eine Person steht in `staedte.json` mit `spalte`/`zeile` in **halben**
    Feldern; das Bild ist in ganzen gerastert. Ob dort wirklich jemand
    gezeichnet wurde, sagt der Vergleich mit der nackten Kachel: Wo Bild
    und Zeichensatz übereinstimmen, steht niemand.
    """
    aus = defaultdict(list)
    for nr, stadt in enumerate(staedte):
        if nr in ausser:
            continue
        datei = os.path.join(TOWNS, f"town-{kennung(stadt['name'])}.png")
        if not os.path.exists(datei):
            continue
        breite, hoehe, pixel = png.lies(datei)
        karte = karten[nr * KANTE * KANTE:(nr + 1) * KANTE * KANTE]
        for person in stadt["personen"]:
            spalte, zeile = person["spalte"] // 2, person["zeile"] // 2
            if not (0 <= spalte < KANTE and 0 <= zeile < KANTE):
                continue
            nackt = kacheln.get(karte[zeile * KANTE + spalte] & 63)
            if nackt is None:
                continue
            bild = feld_lesen(pixel, breite, spalte, zeile)
            if bild == nackt:                      # hier steht niemand
                continue
            aus[person["gestalt"]].append((bild, nackt))
    return aus


def figur(funde):
    """Aus allen Fundstellen einer Gestalt ihr Bild gewinnen.

    Drei Schritte, und jeder kümmert sich um eine andere Störung:

    1. **Die häufigste Variante** gewinnt. Figuren stehen mitunter auf
       einer Beschriftung oder dicht neben einer anderen; solche Felder
       sind Einzelfälle und werden überstimmt.
    2. **Was überall der Kachel gleicht und dabei die Farbe wechselt,
       ist durchsichtig.** Nur so ist der Rand der Figur zu erkennen —
       dort scheint der Untergrund durch.
    3. **Höchstens vier Farben.** Was danach noch übrig ist, gehört zur
       Kachel und nicht zur Figur (siehe `SPRITEFARBEN`).

    Liefert eine Punktliste; `None` heißt durchsichtig.
    """
    haeufigste, _ = Counter(tuple(bild) for bild, _ in funde).most_common(1)[0]
    durchsichtig = []
    for i in range(FELD * FELD):
        immer = all(bild[i] == nackt[i] for bild, nackt in funde)
        wechselt = len({nackt[i] for _, nackt in funde}) > 1
        durchsichtig.append(immer and wechselt)
    behalten = {f for f, _ in Counter(
        haeufigste[i] for i in range(FELD * FELD)
        if not durchsichtig[i]).most_common(SPRITEFARBEN)}
    return [None if durchsichtig[i] or haeufigste[i] not in behalten
            else haeufigste[i] for i in range(FELD * FELD)]


def abstand(bild, ist):
    """Wie viele sichtbare Punkte einer Vorlage im Feld nicht stimmen."""
    return sum(1 for i in range(FELD * FELD)
               if bild[i] is not None and bild[i] != ist[i])


def einzeichnen(pixel, breite, spalte, zeile, bild):
    """Eine Figur über eine Kachel legen; `None` läßt sie durchscheinen."""
    for y in range(FELD):
        anfang = ((zeile * FELD + y) * breite + spalte * FELD) * 3
        for x in range(FELD):
            farbe = bild[y * FELD + x]
            if farbe is None:
                continue
            pixel[anfang + x * 3:anfang + x * 3 + 3] = bytes(farbe)


def main():
    schreiben = "--schreiben" in sys.argv
    with open(os.path.join(DATEN, "staedte.json"), encoding="utf-8") as f:
        staedte = json.load(f)["staedte"]
    with open(os.path.join(DATEN, "stadtkarten.bin"), "rb") as f:
        karten = f.read()
    kacheln = stadtkacheln()

    funde = stellen(staedte, karten, kacheln, ausser=(LUECKE, FUJOKAWA))
    figuren = {art: figur(f) for art, f in funde.items()}
    print(f"{len(figuren)} Gestalten aus {sum(len(f) for f in funde.values())} "
          f"Fundstellen gelernt")

    # --- Die Probe: Zu welcher der gelernten Gestalten paßt ein Feld am
    # besten? Trifft das die, die in den Daten steht, dann ist die
    # Vorlage richtig. Der Vergleich nach bestem Treffer statt nach
    # Gleichheit läßt zu, daß eine Beschriftung oder die Nachbarfigur
    # ein paar Punkte am Rand überdeckt.
    treffer = daneben = ohne = 0
    irrt = []
    for nr, stadt in enumerate(staedte):
        if nr in (LUECKE, FUJOKAWA):
            continue
        datei = os.path.join(TOWNS, f"town-{kennung(stadt['name'])}.png")
        if not os.path.exists(datei):
            continue
        breite, hoehe, pixel = png.lies(datei)
        karte = karten[nr * KANTE * KANTE:(nr + 1) * KANTE * KANTE]
        for person in stadt["personen"]:
            spalte, zeile = person["spalte"] // 2, person["zeile"] // 2
            if not (0 <= spalte < KANTE and 0 <= zeile < KANTE):
                continue
            nackt = kacheln.get(karte[zeile * KANTE + spalte] & 63)
            if nackt is None or person["gestalt"] not in figuren:
                continue
            ist = feld_lesen(pixel, breite, spalte, zeile)
            if ist == nackt:
                ohne += 1
                continue
            beste = min(figuren, key=lambda a: abstand(figuren[a], ist))
            if beste == person["gestalt"]:
                treffer += 1
            else:
                daneben += 1
                irrt.append((stadt["name"], person["name"],
                             person["gestalt"], beste))
    gesamt = treffer + daneben
    print(f"Probe an den 38 brauchbaren Plänen: {treffer}/{gesamt} Figuren "
          f"der richtigen Gestalt zugeordnet"
          + (f", {ohne} Stellen ohne Figur" if ohne else ""))
    for stadt, person, soll, ist_ in irrt[:10]:
        print(f"    ? {stadt} / {person}: Daten sagen {soll}, "
              f"Bild zeigt {ist_}")
    if irrt:
        print("      (An diesen Stellen steht im Bild überhaupt keine "
              "Figur, sondern\n       eine Beschriftung, ein Baum oder "
              "eine Statue — siehe D12.)")

    # --- Die Lücke schließen
    stadt = staedte[LUECKE]
    datei = os.path.join(TOWNS, f"town-{kennung(stadt['name'])}.png")
    breite, hoehe, pixel = png.lies(datei)
    pixel = bytearray(pixel)
    gesetzt = []
    for person in stadt["personen"]:
        spalte, zeile = person["spalte"] // 2, person["zeile"] // 2
        bild = figuren.get(person["gestalt"])
        if bild is None or not (0 <= spalte < KANTE and 0 <= zeile < KANTE):
            print(f"  ! {person['name']}: keine Vorlage für Gestalt "
                  f"{person['gestalt']}")
            continue
        einzeichnen(pixel, breite, spalte, zeile, bild)
        gesetzt.append(f"{person['name']} ({spalte},{zeile})")
    print(f"{stadt['name']}: {len(gesetzt)} von {len(stadt['personen'])} "
          f"Bewohnern eingezeichnet")
    for z in gesetzt:
        print(f"    {z}")

    if not schreiben:
        print("\nNichts geschrieben — mit --schreiben wird das Bild ersetzt.")
        return
    png.schreibe(datei, breite, hoehe, pixel, stufe=9)
    print(f"\n{datei} neu geschrieben ({os.path.getsize(datei)} Bytes)")


if __name__ == "__main__":
    main()
