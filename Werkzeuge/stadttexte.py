#!/usr/bin/env python3
"""Liest Stadtdaten und Dialoge direkt von den Stadtdisketten.

    python3 stadttexte.py <NIPPON2A.D64> [Stadtnummer]
    python3 stadttexte.py <NIPPON2A.D64> --alle

Jede Stadt belegt 30 Blöcke:
    0–15  Stadtkarte 64 × 64
    16–17 Personendaten (CDATRAM)
    18–29 Texte (TEXTRAM ab $9000)

Die Texte nutzen eine eigene Zeichenkodierung: das Alphabet ist
**rückwärts** abgelegt. Siehe Dokumentation/Datenformate.md.
Nur Lesezugriff.
"""
import sys

SPT = [21] * 17 + [19] * 7 + [18] * 6 + [17] * 5
# Zonengrenzen aus GETTSDAT in PROCS.asm
ZONE_START = [598, 490, 357, 0]
ZONE_TRACK = [31, 25, 18, 1]
ZONE_SPT = [17, 18, 19, 21]

# Zeichentabelle: A–O liegen rückwärts auf $00–$0E, P–Z rückwärts auf $15–$1F
ZEICHEN = {}
for _i, _c in enumerate("ONMLKJIHGFEDCBA"):
    ZEICHEN[_i] = _c
for _i, _c in enumerate("ZYXWVUTSRQP"):
    ZEICHEN[0x15 + _i] = _c
ZEICHEN.update({0x0F: "Ä", 0x11: "ß", 0x12: "Ü", 0x14: "Ö"})
# Ziffern liegen ebenfalls rückwärts: $7F = 0 … $76 = 9
for _i in range(10):
    ZEICHEN[0x7F - _i] = str(_i)
ZEICHEN.update({0x4E: " ", 0x6F: " ", 0x61: ".", 0x62: "-", 0x63: ",",
                0x68: '"', 0x6E: "!", 0x70: "?", 0x74: "§", 0x75: "\n"})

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
    out = ""
    for c in bs:
        v = c & 127
        out += ZEICHEN.get(v, f"<{v:02X}>")
        if bis_ende and c & 128:
            break
    return out.rstrip()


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
        personen.append(dict(
            nr=i, name=name, typ=typ, haendler=bool(typ & 128),
            spalte=cdat[0x30 + i], zeile=cdat[0x40 + i],
            mart=cdat[0x60 + i], beweglich=bool(cdat[0x60 + i] & 128),
            toene=cdat[0x70 + i] & 0x7F,
            verschlossen=bool(cdat[0x70 + i] & 128),
            laden=cdat[0x1F0 + i] & 15, raetsel=cdat[0x1F0 + i] >> 4,
            haupttext=haupttext))
    return dict(name=text(cdat[0x00:0x0C]), region=text(cdat[0x0C:0x1A]),
                karte=karte, personen=personen,
                startSpalte=cdat[0x1A], startZeile=cdat[0x1B],
                landkachel=cdat[0x24], fuellkachel=cdat[0x23] & 0x3F)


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
        for i in range(0, len(p["haupttext"]), ZEILENBREITE * 3):
            print(f"    {p['haupttext'][i:i + ZEILENBREITE * 3]}")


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
