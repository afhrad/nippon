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


# --- Texte von den Disketten ------------------------------------------
#
# Auf den Disketten liegen Texte verschlüsselt. `PRSTRING` in PROCS.asm gibt
# jedes Byte mit `EOR #38 / EOR #105` aus — zusammen **XOR 79**. Bit 7 des
# gespeicherten Bytes schließt eine Zeichenkette ab (`GETSTRING` zählt daran
# die Einträge ab). `NPRINT` behandelt Werte unter 4 als Steuerzeichen und
# maskiert alle übrigen mit `AND #63` zum Zeichensatzindex.
#
# Der Zeichensatz (Technische Doku/Zeichensatz.TIF, Abweichung siehe unten):
#   0 = Ä, 1–26 = A–Z, 27 = Ö, 29 = Ü, 30 = ß, 31 = –, 32 = Leerzeichen,
#   33–63 wie ASCII, dabei 59 = §.
#
# Der Zettel führt ß auf 28 und `^` auf 30. Die Spieldaten sagen das
# Gegenteil: 30 kommt 243-mal vor, 28 kein einziges Mal. Es gilt der Befund.
ZEICHENSATZ = {0: "Ä", 27: "Ö", 29: "Ü", 30: "ß", 31: "–", 59: "§"}


def entschluessle(bytes_, bis_ende=False):
    """Entschlüsselt Diskettentext. Mit `bis_ende` endet er beim Bit-7-Zeichen."""
    aus = []
    for b in bytes_:
        a = (b & 127) ^ 79
        if a < 4:
            aus.append(STEUER[a])
        else:
            i = a & 63
            aus.append(ZEICHENSATZ.get(
                i, chr(64 + i) if 1 <= i <= 26 else chr(i)))
        if bis_ende and b & 128:
            break
    return "".join(aus)


def zerlege_ketten(bytes_):
    """Zerlegt einen Block in die einzelnen, mit Bit 7 beendeten Ketten."""
    ketten, anfang = [], 0
    for i, b in enumerate(bytes_):
        if b & 128:
            ketten.append(entschluessle(bytes_[anfang:i + 1]))
            anfang = i + 1
    return ketten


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
