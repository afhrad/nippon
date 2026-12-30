"""PNG lesen und schreiben, ohne fremde Bibliotheken.

Das Projekt kommt ohne PIL aus (E-006 gilt nur für `Referenzen/`, aber
die Abhängigkeitsfreiheit hat sich bewährt). `Werkzeuge/pngleser.py`
kann nur Farbart 2; die Kacheln in `Referenzen/Zeichensatz/` liegen
aber als Palettenbilder vor, darum hier ein Leser, der beides kann.
"""

import struct
import zlib


def _entfiltern(roh, breite, hoehe, kanaele):
    """Die fünf PNG-Zeilenfilter rückgängig machen."""
    schritt = breite * kanaele
    aus = bytearray(hoehe * schritt)
    vorher = bytearray(schritt)
    pos = 0
    for z in range(hoehe):
        filt = roh[pos]
        pos += 1
        zeile = bytearray(roh[pos:pos + schritt])
        pos += schritt
        if filt == 1:                                   # Sub
            for i in range(kanaele, schritt):
                zeile[i] = (zeile[i] + zeile[i - kanaele]) & 255
        elif filt == 2:                                 # Up
            for i in range(schritt):
                zeile[i] = (zeile[i] + vorher[i]) & 255
        elif filt == 3:                                 # Average
            for i in range(schritt):
                links = zeile[i - kanaele] if i >= kanaele else 0
                zeile[i] = (zeile[i] + ((links + vorher[i]) >> 1)) & 255
        elif filt == 4:                                 # Paeth
            for i in range(schritt):
                a = zeile[i - kanaele] if i >= kanaele else 0
                b = vorher[i]
                c = vorher[i - kanaele] if i >= kanaele else 0
                p = a + b - c
                pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
                vor = a if (pa <= pb and pa <= pc) else (b if pb <= pc else c)
                zeile[i] = (zeile[i] + vor) & 255
        elif filt != 0:
            raise ValueError(f"unbekannter Zeilenfilter {filt}")
        aus[z * schritt:(z + 1) * schritt] = zeile
        vorher = zeile
    return aus


def lies(pfad, mit_alpha=False):
    """(breite, hoehe, pixel) — pixel ist ein bytearray aus RGB-Tripeln.

    Mit `mit_alpha` kommt ein viertes Stück dazu: ein Byte Deckkraft je
    Punkt. Gebraucht wird es für die Sprites, deren durchsichtige Punkte
    sonst als Schwarz zurückkämen — und Schwarz ist bei einem
    Multicolor-Sprite eine echte Farbe.
    """
    d = open(pfad, "rb").read()
    if d[:8] != b"\x89PNG\r\n\x1a\n":
        raise ValueError(f"{pfad} ist kein PNG")
    pos, roh, palette, durchsichtig = 8, b"", None, set()
    breite = hoehe = farbart = None
    while pos < len(d):
        laenge, kenn = struct.unpack(">I4s", d[pos:pos + 8])
        inhalt = d[pos + 8:pos + 8 + laenge]
        if kenn == b"IHDR":
            breite, hoehe, tiefe, farbart = struct.unpack(">IIBB", inhalt[:10])
            if tiefe != 8:
                raise ValueError(f"{pfad}: Bittiefe {tiefe}, erwartet 8")
        elif kenn == b"PLTE":
            palette = [tuple(inhalt[i:i + 3]) for i in range(0, len(inhalt), 3)]
        elif kenn == b"tRNS" and farbart == 3:
            durchsichtig = {i for i, a in enumerate(inhalt) if a == 0}
        elif kenn == b"IDAT":
            roh += inhalt
        elif kenn == b"IEND":
            break
        pos += 12 + laenge

    kanaele = {0: 1, 2: 3, 3: 1, 4: 2, 6: 4}[farbart]
    flach = _entfiltern(zlib.decompress(roh), breite, hoehe, kanaele)

    pixel = bytearray(breite * hoehe * 3)
    deckkraft = bytearray(b"\xff") * (breite * hoehe) if mit_alpha else None
    for i in range(breite * hoehe):
        if farbart == 3:
            r, g, b = palette[flach[i]]
        elif farbart == 2:
            r, g, b = flach[i * 3:i * 3 + 3]
        elif farbart == 6:
            r, g, b = flach[i * 4:i * 4 + 3]
            if deckkraft is not None:
                deckkraft[i] = flach[i * 4 + 3]
        elif farbart == 4:
            r = g = b = flach[i * 2]
        else:
            r = g = b = flach[i]
        if farbart == 3 and deckkraft is not None and flach[i] in durchsichtig:
            deckkraft[i] = 0
        pixel[i * 3:i * 3 + 3] = bytes((r, g, b))
    if mit_alpha:
        return breite, hoehe, pixel, deckkraft
    return breite, hoehe, pixel


def schreibe(pfad, breite, hoehe, pixel, stufe=6, alpha=None):
    """Ein PNG ohne Zeilenfilter: RGB, oder RGBA wenn `alpha` dabei ist.

    `alpha` ist ein bytearray mit einem Byte je Punkt. Gebraucht wird es
    für die Randkacheln der Karte: die decken teils Felder ab, die es
    nicht gibt, und dort soll der Seitenhintergrund durchscheinen statt
    eines schwarzen Balkens.
    """
    kanaele = 4 if alpha is not None else 3
    farbart = 6 if alpha is not None else 2
    roh = bytearray()
    for z in range(hoehe):
        roh.append(0)
        if alpha is None:
            roh += pixel[z * breite * 3:(z + 1) * breite * 3]
        else:
            for s in range(breite):
                i = (z * breite + s)
                roh += pixel[i * 3:i * 3 + 3]
                roh.append(alpha[i])

    def block(typ, inhalt):
        c = typ + inhalt
        return struct.pack(">I", len(inhalt)) + c + struct.pack(">I", zlib.crc32(c))

    with open(pfad, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n"
                + block(b"IHDR",
                        struct.pack(">IIBBBBB", breite, hoehe, 8, farbart,
                                    0, 0, 0))
                + block(b"IDAT", zlib.compress(bytes(roh), stufe))
                + block(b"IEND", b""))
    return kanaele
