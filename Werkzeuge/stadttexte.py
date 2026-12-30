#!/usr/bin/env python3
"""Liest Stadtdaten und Dialoge direkt von den Stadtdisketten.

    python3 stadttexte.py <NIPPON2A.D64> [Stadtnummer]
    python3 stadttexte.py <NIPPON2A.D64> --alle

Jede Stadt belegt 30 Blöcke:
    0–15  Stadtkarte 64 × 64
    16–17 Personendaten (CDATRAM)
    18–29 Texte (TEXTRAM ab $9000)

Die Texte sind mit **XOR 79** verschlüsselt (PRSTRING in PROCS.asm:
`EOR #38 / EOR #105`). Entschlüsselt wird in texte.py.
Siehe Dokumentation/Datenformate.md. Nur Lesezugriff.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from texte import entschluessle

SPT = [21] * 17 + [19] * 7 + [18] * 6 + [17] * 5
# Zonengrenzen aus GETTSDAT in PROCS.asm
ZONE_START = [598, 490, 357, 0]
ZONE_TRACK = [31, 25, 18, 1]
ZONE_SPT = [17, 18, 19, 21]


BLOECKE_JE_STADT = 30
ZEILENBREITE = 20


def sektor(block):
    for i in range(4):
        if block >= ZONE_START[i]:
            break
    rest = block - ZONE_START[i]
    return ZONE_TRACK[i] + rest // ZONE_SPT[i], rest % ZONE_SPT[i]


def lies_block(d, block):
    t, s = sektor(block)
    pos = (sum(SPT[: t - 1]) + s) * 256
    return d[pos:pos + 256]


def text(bs, bis_ende=True):
    return entschluessle(bs, bis_ende).rstrip()


def liste(txt, zeiger, anzahl):
    """`GETSTRING`: die ersten `anzahl` Zeichenketten ab einem Zeiger.

    Jede endet an dem Byte, dessen Bit 7 gesetzt ist — daran zählt
    `GETSTRING` im Original die Einträge ab.
    """
    if not (0x9000 <= zeiger < 0x9C00) or anzahl <= 0:
        return []
    aus, pos = [], zeiger - 0x9000
    for _ in range(anzahl):
        if pos >= len(txt):
            break
        aus.append(text(txt[pos:]))
        while pos < len(txt) and not txt[pos] & 128:
            pos += 1
        pos += 1
    return aus


def lies_stadt(d, nr):
    basis = nr * BLOECKE_JE_STADT
    karte = b"".join(lies_block(d, basis + i) for i in range(16))
    cdat = lies_block(d, basis + 16) + lies_block(d, basis + 17)
    txt = b"".join(lies_block(d, basis + 18 + i) for i in range(12))

    personen = []
    for i in range(16):
        typ = cdat[0x50 + i]
        roh = cdat[0x80 + i * 14:0x80 + (i + 1) * 14]
        if not any(b & 128 for b in roh):   # kein Endezeichen = freier Platz
            continue
        name = text(roh)
        zeiger = cdat[0x170 + i] << 8 | cdat[0x160 + i]
        haupttext = text(txt[zeiger - 0x9000:]) if 0x9000 <= zeiger < 0x9C00 else ""

        # Fragen und Antworten. Wie viele es sind, sagt die größte der drei
        # Fragenzahlen: mehr kann kein Tonfall je freischalten (ICON3EA).
        # Bei Händlern steht an Stelle der Fragen die eine Ladenoption, und
        # die zweite Antwort ist der Abschied (ICON3FC).
        anzahl = max(cdat[0x1C0 + i] & 7, cdat[0x1D0 + i] & 7, cdat[0x1E0 + i] & 7)
        fragen = anzahl if not typ & 128 else 1
        antworten = anzahl if not typ & 128 else 2
        personen.append(dict(
            nr=i, name=name, typ=typ, haendler=bool(typ & 128),
            spalte=cdat[0x30 + i], zeile=cdat[0x40 + i],
            mart=cdat[0x60 + i], beweglich=bool(cdat[0x60 + i] & 128),
            kachelgebunden=bool(cdat[0x60 + i] & 64), kachel=cdat[0x60 + i] & 63,
            toene=cdat[0x70 + i] & 0x7F,
            verschlossen=bool(cdat[0x70 + i] & 128),
            laden=cdat[0x1F0 + i] & 15, raetsel=cdat[0x1F0 + i] >> 4,
            warenzahl=cdat[0x1F0 + i] >> 4, warenversatz=cdat[0x1E0 + i] >> 4,
            ohneBild=bool(cdat[0x1D0 + i] & 128),
            fragenzahl=[cdat[0x1C0 + i] & 7, cdat[0x1D0 + i] & 7, cdat[0x1E0 + i] & 7],
            fragen=liste(txt, cdat[0x190 + i] << 8 | cdat[0x180 + i], fragen),
            antworten=liste(txt, cdat[0x1B0 + i] << 8 | cdat[0x1A0 + i], antworten),
            haupttext=haupttext))
    return dict(name=text(cdat[0x00:0x0C]), region=text(cdat[0x0C:0x1A]),
                karte=karte, personen=personen,
                startSpalte=cdat[0x1A], startZeile=cdat[0x1B],
                landkachel=cdat[0x24], fuellkachel=cdat[0x23] & 0x3F,
                # CFIXTYP ($25) und CTYPSPD ($26): wer in dieser Stadt
                # erscheint und wie schnell nachgerueckt wird. `MAPLOADR1`
                # legt das erste nach `FIXENEMY`, das zweite nach
                # `SETJOBSPD` (siehe Gegnerverhalten.md, Abschnitt 4c).
                festerGegner=cdat[0x25], nachruecken=cdat[0x26],
                # CSHIPPOS ($28) und CTAVPOS ($2A): wo ein gekauftes Schiff
                # anlegt und wo man nach einer Nacht in der Taverne aufwacht.
                schiffplatz=[cdat[0x28], cdat[0x29]],
                tavernenplatz=[cdat[0x2A], cdat[0x2B]],
                # CBUDDAT ($1C, sieben Bytes): die Opferstatue. `ICON17D` vergleicht
                # die ersten beiden mit der Spielerposition; +2/+3 ist der Fleck der
                # Karte, den `STATUEEXE` überschreibt; +4 sagt Richtung und Länge
                # (Bit 7 gesetzt = waagerecht, sonst senkrecht; die unteren sieben
                # Bits sind die Anzahl minus eins); +5 die Kachel, die dort
                # erscheint; +6 der Warenindex, den die Statue verlangt.
                opferstatue=(None if cdat[0x1C] in (0, 255) else dict(
                    spalte=cdat[0x1C], zeile=cdat[0x1D],
                    zielSpalte=cdat[0x1E], zielZeile=cdat[0x1F],
                    waagerecht=bool(cdat[0x20] & 128),
                    anzahl=(cdat[0x20] & 127) + 1,
                    kachel=cdat[0x21], ware=cdat[0x22])),
                # CMFPOS ($2C, drei Bytes): das magische Feld. X, Y und
                # der Index ins GPOSRAM, also welches Tor der Weltkarte
                # es wieder ausspuckt. Ein X mit Bit 7 heisst: Diese
                # Stadt hat keines (`CSEARCHA LDA CMFPOS / BMI CECHKB`).
                magischesFeld=(None if cdat[0x2C] & 128 else
                               [cdat[0x2C], cdat[0x2D], cdat[0x2E]]))


TONNAMEN = ["untertänig", "fromm", "normal", "freundlich",
            "Gold bietend", "überlegen", "bedrohend"]


def zeige(stadt, nr):
    print(f"\n=== Stadt {nr}: {stadt['name']}  ({stadt['region']})")
    for p in stadt["personen"]:
        toene = ", ".join(TONNAMEN[i] for i in range(7) if p["toene"] >> i & 1)
        rolle = f"Händler {p['laden']}" if p["haendler"] else "Person"
        if p["raetsel"]:
            rolle += f", Rätsel {p['raetsel']}"
        print(f"\n  {p['name']}  [{rolle}]")
        print(f"    Tonfall: {toene or '—'}")
        # Die Texte tragen die Zeilenumbrüche des Originals (Steuerzeichen 1).
        for zeile in p["haupttext"].split("\n"):
            print(f"    {zeile}")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    daten = open(sys.argv[1], "rb").read()
    if "--alle" in sys.argv:
        for n in range(20):
            s = lies_stadt(daten, n)
            if s["name"]:
                zeige(s, n)
    else:
        n = int(sys.argv[2]) if len(sys.argv) > 2 else 0
        zeige(lies_stadt(daten, n), n)
