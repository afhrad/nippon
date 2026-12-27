#!/usr/bin/env python3
"""Erzeugt die drei Kartenblöcke, die das Meditieren einwechselt.

    python3 Werkzeuge/endbloecke.py

Das Meditieren am rechten Ort öffnet den Weg nach Mokuteki. Es wechselt
dazu **keine neue Karte ein**, sondern tauscht drei Blöcke der Weltkarte
aus — `EBLCKCHK` in PROCS.asm sitzt im Kartenlader und biegt die
Spur-und-Sektor-Angabe um, sobald `ENDFLG` gesetzt ist:

```asm
EBLCKCHK   LDA ENDFLG
           BEQ EBLCKCHKX      ; nicht gesetzt: nichts aendern
           LDX #2
           LDA NTRACK
EBLCKCHKA  CMP ETRACK,X       ; ist es einer der drei Bloecke?
           BEQ EBLCKCHKB
           DEX
           BPL EBLCKCHKA
           RTS
EBLCKCHKB  LDA NSECTOR
           CMP ESECTOR,X
           BNE EBLCKCHKX
           LDA #34
           STA NTRACK         ; dann stattdessen Spur 34
           LDA CHGSECTOR,X
           STA NSECTOR
EBLCKCHKX  RTS

ETRACK     DAT 31,32,33
ESECTOR    DAT 1,4,7
CHGSECTOR  DAT 10,11,12
```

Die drei liegen übereinander in der rechten unteren Ecke der Karte,
Spalten 304–319, Zeilen 464–511. Vorher ist dort nur Wasser und VOID.
Nachher führt eine Brücke herein, ein Pfad aus Feuer nach Norden, vorbei
an Mokuteki, durch ein Tal zwischen Bergen bis zu einer Insel mit einem
Schädel.

Damit ist auch der Endtext wörtlich zu nehmen: „VOR EUREM GEISTIGEN AUGE
ERSCHEINT EINE BRÜCKE, DIE SICH WIE EIN WEITER BOGEN IN DAS NICHTS
ERSTRECKT."

Nur Lesezugriff auf `Referenzen/`.
"""
import json
import os
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(HIER)
ZIEL = os.path.join(WURZEL, "Spiel", "public", "daten", "endbloecke.json")

#: `ETRACK`/`ESECTOR` — die Blöcke, die ersetzt werden.
ALT = [(31, 1), (32, 4), (33, 7)]
#: `CHGSECTOR` — und wodurch, alle auf Spur 34.
NEU = [(34, 10), (34, 11), (34, 12)]

BLOCKKANTE = 16
BLOCKSPALTEN = 20


def blockindex(spur, sektor, spt):
    """Der laufende Index ab Spur 1, Sektor 0 — so zählt `GETMAP`."""
    return sum(spt[s - 1] for s in range(1, spur)) + sektor


def main():
    sys.path.insert(0, HIER)
    from d64 import off, SPT

    d = open(os.path.join(WURZEL, "Referenzen", "C64", "NIPPON1B.D64"),
             "rb").read()
    bloecke = []
    for (ts, ss), (tn, sn) in zip(ALT, NEU):
        n = blockindex(ts, ss, SPT)
        inhalt = d[off(tn, sn):off(tn, sn) + 256]
        bloecke.append({
            "spalte": (n % BLOCKSPALTEN) * BLOCKKANTE,
            "zeile": (n // BLOCKSPALTEN) * BLOCKKANTE,
            "kacheln": list(inhalt),
        })
        print(f"  Spur {ts}/{ss} (Block {n}) -> Spur {tn}/{sn}: "
              f"Spalten {bloecke[-1]['spalte']}.."
              f"{bloecke[-1]['spalte'] + 15}, "
              f"Zeilen {bloecke[-1]['zeile']}.."
              f"{bloecke[-1]['zeile'] + 15}")

    with open(ZIEL, "w", encoding="utf-8") as f:
        json.dump({"kante": BLOCKKANTE, "bloecke": bloecke}, f,
                  separators=(",", ":"))
    print(f"{ZIEL}: {len(bloecke)} Blöcke")
    return 0


if __name__ == "__main__":
    sys.exit(main())
