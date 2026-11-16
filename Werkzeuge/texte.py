#!/usr/bin/env python3
"""Löst die Spieltexte aus einer detokenisierten Assembler-Datei heraus.

    python3 texte.py Referenzen/C64/SourceA/TEXTE.asm
    python3 texte.py Referenzen/C64/SourceA/TEXTE.asm --roh

Zeichenketten enden dadurch, dass beim letzten Zeichen Bit 7 gesetzt ist;
im Quelltext steht dieses Zeichen als Zahl hinter dem Text. Umlaute sind
über PETSCII-Sonderzeichen abgebildet.
Siehe Dokumentation/Datenformate.md.
"""
import re
import sys

# PETSCII-Sonderzeichen des Spiels → Unicode
SONDER = {"@": "Ä", "[": "Ö", "]": "Ü", "^": "ß"}

# Steuerzeichen aus LABEL.asm
STEUER = {0: "⟦Bildschirm löschen⟧", 1: "\n", 2: "⟦unten⟧", 3: "⟦oben⟧"}


def umlaute(s):
    return "".join(SONDER.get(c, c) for c in s)


def zerlege_dat(rest):
    """Zerlegt den Operanden einer DAT-Zeile in Texte und Zahlen."""
    teile = []
    for stueck in re.findall(r"'([^']*)'|(-?\d+)|\$([0-9A-Fa-f]+)", rest):
        text, zahl, hexzahl = stueck
        if text:
            teile.append(("t", text))
        elif zahl:
            teile.append(("z", int(zahl)))
        elif hexzahl:
            teile.append(("z", int(hexzahl, 16)))
    return teile


def extrahiere(pfad, roh=False):
    ausgabe = []
    label = None
    puffer = ""
    for zeile in open(pfad, encoding="latin1"):
        zeile = zeile.rstrip("\n")
        if not zeile or zeile.lstrip().startswith(";"):
            continue
        m = re.match(r"^(\S*)\s+(\w{3})\s*(.*)$", zeile)
        if not m:
            continue
        lab, befehl, rest = m.groups()
        if befehl != "DAT":
            continue
        if lab:
            label = lab
        # Zeiger-Tabellen überspringen: nur Bezeichner, keine Texte oder Zahlen
        if not re.search(r"'|\d", rest):
            continue

        for art, wert in zerlege_dat(rest):
            if art == "t":
                puffer += wert
            else:
                if wert >= 128:          # letztes Zeichen, Bit 7 gesetzt
                    puffer += chr(wert & 127)
                    ausgabe.append((label, umlaute(puffer) if not roh else puffer))
                    puffer = ""
                    label = None
                elif wert in STEUER:
                    puffer += STEUER[wert]
                else:
                    puffer += f"⟦{wert}⟧"
    if puffer:
        ausgabe.append((label, umlaute(puffer) if not roh else puffer))
    return ausgabe


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    roh = "--roh" in sys.argv
    eintraege = extrahiere(sys.argv[1], roh)
    letztes = None
    for label, text in eintraege:
        if label and label != letztes:
            print(f"\n[{label}]")
            letztes = label
        print("  " + text.replace("\n", "\n  "))
    print(f"\n{len(eintraege)} Zeichenketten", file=sys.stderr)
