"""Ein PNG einlesen — nur so viel, wie die Autoren-Screenshots brauchen.

Die Bilder in `Referenzen/Händler/` liegen als PNG der Farbart 2 vor
(RGB, acht Bit je Kanal). Damit der Export ohne fremde Bibliotheken
auskommt, steht hier der kleine Entpacker dafür. Mehr kann er nicht,
und mehr soll er auch nicht können.
"""

import struct
import zlib


def lies_rgb(pfad):
    """(breite, hoehe, zeilen) — jede Zeile eine Liste von (r, g, b)."""
    daten = open(pfad, "rb").read()
    if daten[:8] != b"\x89PNG\r\n\x1a\n":
        raise ValueError(f"{pfad} ist kein PNG")

    pos, roh = 8, b""
    breite = hoehe = farbart = None
    while pos < len(daten):
        laenge, kenn = struct.unpack(">I4s", daten[pos:pos + 8])
        inhalt = daten[pos + 8:pos + 8 + laenge]
        if kenn == b"IHDR":
            breite, hoehe, tiefe, farbart = struct.unpack(">IIBB", inhalt[:10])
            if (tiefe, farbart) != (8, 2):
                raise ValueError(f"{pfad}: Bittiefe {tiefe}, Farbart {farbart} "
                                 "— erwartet wird 8/2")
        elif kenn == b"IDAT":
            roh += inhalt
        elif kenn == b"IEND":
            break
        pos += laenge + 12

    kanaele = 3
    strom = zlib.decompress(roh)
    zeilen, oben = [], bytearray(breite * kanaele)
    p = 0
    for _ in range(hoehe):
        filter_ = strom[p]
        p += 1
        z = bytearray(strom[p:p + breite * kanaele])
        p += breite * kanaele
        if filter_:
            for x in range(len(z)):
                links = z[x - kanaele] if x >= kanaele else 0
                drueber = oben[x]
                schraeg = oben[x - kanaele] if x >= kanaele else 0
                if filter_ == 1:
                    z[x] = (z[x] + links) & 255
                elif filter_ == 2:
                    z[x] = (z[x] + drueber) & 255
                elif filter_ == 3:
                    z[x] = (z[x] + (links + drueber) // 2) & 255
                elif filter_ == 4:
                    schaetzung = links + drueber - schraeg
                    al, ad, asch = (abs(schaetzung - links), abs(schaetzung - drueber),
                                    abs(schaetzung - schraeg))
                    nah = links if al <= ad and al <= asch else drueber if ad <= asch else schraeg
                    z[x] = (z[x] + nah) & 255
                else:
                    raise ValueError(f"{pfad}: unbekannter Zeilenfilter {filter_}")
        zeilen.append([tuple(z[x * 3:x * 3 + 3]) for x in range(breite)])
        oben = z
    return breite, hoehe, zeilen
