#!/usr/bin/env python3
"""Überführt die Originaldaten in Formate, die das Spiel im Browser laden kann.

    python3 Werkzeuge/export.py

Erzeugt unter Spiel/public/daten/:
    weltkarte.bin   320 × 512 Bytes, ein Byte je Feld (Kachel + Flags)
    kacheln.png     64 Kacheln à 16 × 16 Punkte, nebeneinander
    figur.png       8 Spielfigur-Sprites à 24 × 21 Punkte
    sondersprites.png  Schwimmen, Meditieren, Schlafen, Schlafen an Bord
    welt.json       Kennzahlen und Kacheltabelle

Liest ausschließlich aus Referenzen/ und schreibt nur nach Spiel/public/daten/.
"""
import json
import os
import struct
import sys
import zlib

WURZEL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF = os.path.join(WURZEL, "Referenzen", "C64")
ZIEL = os.path.join(WURZEL, "Spiel", "public", "daten")

WELT_SPALTEN, WELT_ZEILEN = 320, 512
KACHEL_PUNKTE = 16

# Farben nach SHOWMAP.C (R. Hoppe, 1991), als RGB
BGI = [(0, 0, 0), (0, 0, 168), (0, 168, 0), (0, 168, 168), (168, 0, 0),
       (168, 0, 168), (168, 84, 0), (168, 168, 168), (84, 84, 84),
       (84, 84, 255), (84, 255, 84), (84, 255, 255), (255, 84, 84),
       (255, 84, 255), (255, 255, 84), (255, 255, 255)]
SCHWARZ, BLAU, GRUEN, CYAN, ROT, MAGENTA, BRAUN, HELLGRAU = 0, 1, 2, 3, 4, 5, 6, 7
DUNKELGRAU, HELLBLAU, HELLGRUEN, HELLROT, GELB, WEISS = 8, 9, 10, 12, 14, 15

# Namen nach der Kacheltabelle der Autoren
# (Referenzen/Technische Doku/Land Zeichensatz.TIF, Sitzung 19).
# Vier Namen waren vorher geraten und falsch: 15, 54, 55, 63.
# Kachel 55 ist das Reittier (STEEDCHR EQU 55), kein Geländemerkmal.
KACHELN = [
    ("Wasser", BLAU), ("Berge", BRAUN), ("Land", HELLGRUEN), ("Hügel", DUNKELGRAU),
    ("Winterland", WEISS), ("Winterberge", HELLGRAU), ("Sumpf", CYAN), ("Baum", GRUEN),
    ("Palme", GRUEN), ("Brücke w", CYAN), ("Brücke s", CYAN),
    ("Fuji lo", ROT), ("Fuji ro", ROT), ("Fuji lu", ROT), ("Fuji ru", ROT),
    ("Wasser o", BLAU), ("Wasser l", BLAU), ("Wasser r", BLAU),
    ("Feuer", HELLROT), ("Feuer o", HELLROT), ("Feuer u", HELLROT),
    ("Feuer l", HELLROT), ("Feuer r", HELLROT), ("Feuer lo", HELLROT),
    ("Feuer ro", HELLROT), ("Feuer lu", HELLROT), ("Feuer ru", HELLROT),
    ("Wald u", GRUEN), ("Wald lo", GRUEN), ("Wald ro", GRUEN), ("Wald lu", GRUEN),
    ("Wald ru", GRUEN), ("Wald o", GRUEN), ("Wald li", GRUEN), ("Wald re", GRUEN),
    ("Wald", GRUEN), ("Palme b", GRUEN),
    ("Pass s", BRAUN), ("Pass w", BRAUN), ("Pass ro", BRAUN), ("Pass lo", BRAUN),
    ("Pass lu", BRAUN), ("Pass ru", BRAUN), ("Schiff", ROT), ("Schädel", ROT),
    ("Burg lo", MAGENTA), ("Burg ro", MAGENTA), ("Burg lu", MAGENTA),
    ("Burg ru", MAGENTA), ("Fuji l", ROT), ("Fuji r", ROT),
    ("Schloß l", MAGENTA), ("Schloß r", MAGENTA), ("Schrein", MAGENTA),
    ("Schule", MAGENTA), ("Pferd", MAGENTA), ("Einsiedler", MAGENTA),
    ("Stadt l", MAGENTA), ("Stadt r", MAGENTA), ("Dorf", MAGENTA),
    ("Zeittor l", GELB), ("Zeittor r", GELB), ("VOID", SCHWARZ), ("BLANK", SCHWARZ),
]
HINTERGRUND = {BLAU: (0, 0, 80), SCHWARZ: (0, 0, 0)}
STANDARD_HINTERGRUND = (0, 48, 0)


def png(pfad, breite, hoehe, zeilen_rgba):
    def block(typ, inhalt):
        c = typ + inhalt
        return struct.pack(">I", len(inhalt)) + c + struct.pack(">I", zlib.crc32(c))

    roh = bytearray()
    for zeile in zeilen_rgba:
        roh.append(0)
        for px in zeile:
            roh += bytes(px)
    with open(pfad, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n"
                + block(b"IHDR", struct.pack(">IIBBBBB", breite, hoehe, 8, 6, 0, 0, 0))
                + block(b"IDAT", zlib.compress(bytes(roh), 9))
                + block(b"IEND", b""))


def lies(pfad):
    with open(pfad, "rb") as f:
        return f.read()[2:]          # zwei Bytes C64-Ladeadresse


# Die Weltkarte belegt 640 Blöcke ab Spur 1, Sektor 0 der Kartendiskette.
WELT_BLOECKE = 640
WELT_BLOCKKANTE = 16                     # jeder Block trägt 16 × 16 Kacheln
WELT_BLOCKSPALTEN = WELT_SPALTEN // WELT_BLOCKKANTE      # 20 nebeneinander


def weltkarte():
    """Die Welt ist 320 Felder breit und 512 hoch — gelesen von der Diskette.

    Die 640 Kartenblöcke liegen ab Spur 1, Sektor 0 fortlaufend auf
    `NIPPON1B`. Jeder Block trägt ein Feld von **16 × 16 Kacheln**; 20 Blöcke
    stehen nebeneinander, 32 untereinander. Der Blockindex ist zugleich der
    laufende Sektorindex (Frage B23, Sitzung 20).

    Bis Sitzung 20 kam die Karte aus `Referenzen/C64/Maps/1..4`, den Dateien
    des Karteneditors. Die sind byte-identisch — das prüft `vergleiche()` —,
    aber die Spieldiskette ist die Quelle, die zählt (E-002).

    Die Spielerposition läuft über `PLRPOSX`/`PLRPOSY` in **halben Feldern**,
    also 0–639 und 0–1023; `GETMAP` teilt durch 32 und erhält den Block.
    """
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from d64 import off

    d = open(os.path.join(REF, "NIPPON1B.D64"), "rb").read()
    karte = bytearray(WELT_SPALTEN * WELT_ZEILEN)
    for n in range(WELT_BLOECKE):
        spur, sektor = 1, n
        while sektor >= SPT[spur - 1]:
            sektor -= SPT[spur - 1]
            spur += 1
        blk = d[off(spur, sektor):off(spur, sektor) + 256]
        bs, bz = n % WELT_BLOCKSPALTEN, n // WELT_BLOCKSPALTEN
        for z in range(WELT_BLOCKKANTE):
            i = (bz * WELT_BLOCKKANTE + z) * WELT_SPALTEN + bs * WELT_BLOCKKANTE
            karte[i:i + WELT_BLOCKKANTE] = blk[z * WELT_BLOCKKANTE:
                                               (z + 1) * WELT_BLOCKKANTE]
    return bytes(karte), WELT_SPALTEN, WELT_ZEILEN


def weltkarte_aus_editordateien():
    """Dieselbe Karte, wie der Karteneditor sie ablegt — zum Gegenprüfen."""
    d = b"".join(lies(os.path.join(REF, "Maps", str(n))) for n in "1234")
    if len(d) != WELT_SPALTEN * WELT_ZEILEN:
        sys.exit(f"Weltkarte: {len(d)} Bytes statt {WELT_SPALTEN * WELT_ZEILEN}")
    return d


# Zeichensatz und Farbtabelle liegen auf jeder Datendiskette ab
# Spur 35, Sektor 6 (ZSLOAD in NIPPON.asm): 256 Bytes Farben je Zeichen,
# 256 Bytes Animationsdaten, dann 2048 Bytes Zeichensatz.
ZS_SPUR, ZS_SEKTOR, ZS_SEKTOREN = 35, 6, 10
SPT = [21] * 17 + [19] * 7 + [18] * 6 + [17] * 5


# Der zweite geladene Block liegt im C64 ab $0300. Darin stehen hinter den
# Animationsdaten zwei Tabellen zu je 64 Bytes, eine je Gelaendekachel:
#   $0370 ZSKOLDAT  -- die Wirkungsklasse (siehe Zustaende.md, 5a)
#   $03B0 ZSCASTDAT -- was es kostet, hindurchzugehen (Magiesystem.md)
ZS_ZWEITER_BLOCK = 256
ZSKOLDAT = ZS_ZWEITER_BLOCK + 0x70
ZSCASTDAT = ZS_ZWEITER_BLOCK + 0xB0


def zs_tabelle(image, versatz):
    """Eine der beiden 64-Byte-Tabellen, frisch von der genannten Diskette.

    Nicht aus `zs_block` heraus: Das laeuft fuer Land **und** Stadt, und
    die beiden Tabellen gelten nur fuer das Gelaende.
    """
    d = open(os.path.join(REF, image), "rb").read()
    roh = b""
    for i in range(ZS_SEKTOREN):
        pos = (sum(SPT[:ZS_SPUR - 1]) + ZS_SEKTOR + i) * 256
        roh += d[pos:pos + 256]
    return list(roh[versatz:versatz + 64])


def zs_block(image):
    """Farbtabelle und Zeichensatz von einer Datendiskette.

    Jedes der 256 Farbbytes traegt **zwei** Farben: unten die des Tages,
    oben die der Nacht. `LIGHT1` (PROCS.asm) vertauscht die beiden Nibbles
    jedes Bytes; derselbe Aufruf schaltet also hin und zurueck, und
    `LIGHTCHK` ruft ihn um 22 Uhr und um 4 Uhr auf.

    Auf der Diskette steht die Tagfarbe immer unten. Das sichert
    `ZSDATCOPY` (NIPPON.asm): beim Zeichensatzwechsel dreht es ueber
    `LIGHTCEXE` die alte Tabelle erst auf Tag zurueck und loescht
    `LIGHTFLG`, ehe die frisch geladene einzieht. Steht die Sonne noch
    unten, faerbt `LIGHTCHK` sie beim naechsten Durchgang wieder ein.
    """
    d = open(os.path.join(REF, image), "rb").read()
    roh = b""
    for i in range(ZS_SEKTOREN):
        pos = (sum(SPT[:ZS_SPUR - 1]) + ZS_SEKTOR + i) * 256
        roh += d[pos:pos + 256]
    # Der Hintergrund ist schwarz ($D021 = 0), der Zeichenmodus hires
    # (ZSMCFLG = 0 in INIT).
    tag = [b & 15 for b in roh[:256]]
    nacht = [b >> 4 for b in roh[:256]]
    if image == LANDDISKETTE:
        tag, nacht = feuerrot(tag), feuerrot(nacht)
    return tag, nacht, roh[512:512 + 2048]


# Die neun Feuerkacheln bilden einen Vulkan: Kachel 18 ist der Herd in der
# Mitte und flackert (`schleife`, zwei Bilder), die acht ringsum scrollen in
# ihre Himmelsrichtung -- das ist die fliessende Lava.
#
# Auf der Diskette traegt der Herd Farbe 8 (orange, Byte $88), die Lava
# Farbe 2 (rot, $22). **Wir zeichnen beide rot.** Das ist die einzige
# Stelle, an der wir eine Originalfarbe aendern, und sie geht auf eine
# Anweisung von Thorsten Sommermann zurueck (Sitzung 22, E-023): das
# gesprenkelte Orange laesst den Herd im Browser wie ein Loch in der Lava
# aussehen statt wie ihr heissester Punkt.
# Nur der **Gelaende**zeichensatz. In der Stadt ist Kachel 18 ein Teppich
# und 19 eine Vase -- dort haette dieselbe Zuweisung nichts zu suchen.
LANDDISKETTE = "NIPPON1B.D64"
FEUERHERD = 18
LAVA = 19


def feuerrot(farben):
    """Dem Feuerherd die Farbe der Lava geben (E-023)."""
    farben = list(farben)
    for viertel in range(4):
        farben[FEUERHERD * 4 + viertel] = farben[LAVA * 4 + viertel]
    return farben


def kachelbild_echt(image):
    """64 Kacheln aus Zeichensatz und Farbtabelle der Originaldiskette.

    Zwei Zeilen uebereinander: oben der Tag, unten die Nacht. Der
    Zeichensatz ist in beiden derselbe, denn `LIGHT1` ruehrt allein die
    Farbtabelle an und laesst die Zeichen unberuehrt.
    """
    tagfarben, nachtfarben, zs = zs_block(image)
    breite, hoehe = 64 * KACHEL_PUNKTE, 2 * KACHEL_PUNKTE
    zeilen = [[(0, 0, 0, 255)] * breite for _ in range(hoehe)]
    for lage, farben in enumerate((tagfarben, nachtfarben)):
        for nr in range(64):
            for viertel in range(4):        # 0 lo, 1 ro, 2 lu, 3 ru
                zeichen = nr * 4 + viertel
                vorn = C64[farben[zeichen]] + (255,)
                ox = nr * KACHEL_PUNKTE + (viertel & 1) * 8
                oy = lage * KACHEL_PUNKTE + (viertel >> 1) * 8
                for y in range(8):
                    byte = zs[zeichen * 8 + y]
                    for x in range(8):
                        if byte >> (7 - x) & 1:
                            zeilen[oy + y][ox + x] = vorn
    return zeilen, breite, hoehe, (tagfarben, nachtfarben)


def kachelbild():
    """Baut aus dem Zeichensatz die 64 Kacheln à 2 × 2 Zeichen."""
    zs = lies(os.path.join(REF, "Editor1b", "zs 1"))
    breite, hoehe = 64 * KACHEL_PUNKTE, KACHEL_PUNKTE
    zeilen = [[(0, 0, 0, 0)] * breite for _ in range(hoehe)]
    for nr in range(64):
        vorn = BGI[KACHELN[nr][1]] + (255,)
        hinten = HINTERGRUND.get(KACHELN[nr][1], STANDARD_HINTERGRUND) + (255,)
        for viertel in range(4):            # 0 lo, 1 ro, 2 lu, 3 ru
            zeichen = nr * 4 + viertel
            ox = nr * KACHEL_PUNKTE + (viertel & 1) * 8
            oy = (viertel >> 1) * 8
            for y in range(8):
                byte = zs[zeichen * 8 + y]
                for x in range(8):
                    an = byte >> (7 - x) & 1
                    zeilen[oy + y][ox + x] = vorn if an else hinten
    return zeilen, breite, hoehe


# Multicolor-Sprites: zwei Bit je Punkt, dafür doppelte Breite.
#   00 durchsichtig · 01 = $D025 · 10 = eigene Farbe · 11 = $D026
# Auf der Karte gilt MCA = 10 (hellrot) und MCB = 0 (schwarz),
# gesetzt in INIT (NIPPON.asm). Alle acht Sprites sind multicolor
# (V+28 = 255 im Rasterinterrupt).
SPRITE_MCA = 10
SPRITE_MCB = 0


# `PONSCRDTB DAT 0,SHIPCOL,STEEDCOL` — SHIPCOL 9 ist braun, STEEDCOL 1 weiss.
SCHIFFSFARBE = 9
PFERDEFARBE = 1


def spritebild(datei, einfarbig=False, farbe=(255, 255, 255, 255),
               festfarbe=None):
    """Liefert zwei Ebenen: feste Farben und die Maske der eigenen Farbe.

    Mit `festfarbe` — eine C64-Farbnummer je acht Sprites — wandert die
    sonst eigene Ebene in die feste: Schiff und Pferd tragen nicht die
    Farbe des Spielers, sondern ihre eigene aus `PONSCRDTB`.
    """
    d = lies(os.path.join(REF, "Editor1b", datei))
    anzahl = len(d) // 64
    breite, hoehe = anzahl * 24, 21
    fest = [[(0, 0, 0, 0)] * breite for _ in range(hoehe)]
    eigen = [[(0, 0, 0, 0)] * breite for _ in range(hoehe)]
    mca = BGI_ZU_RGB(SPRITE_MCA)
    mcb = BGI_ZU_RGB(SPRITE_MCB)

    for n in range(anzahl):
        for y in range(21):
            wort = (d[n * 64 + y * 3] << 16 | d[n * 64 + y * 3 + 1] << 8
                    | d[n * 64 + y * 3 + 2])
            if einfarbig:
                for x in range(24):
                    if wort >> (23 - x) & 1:
                        fest[y][n * 24 + x] = farbe
                continue
            for paar in range(12):
                wert = wort >> (22 - paar * 2) & 3
                if wert == 0:
                    continue
                if wert == 2 and festfarbe is not None:
                    ziel = fest
                    f = BGI_ZU_RGB(festfarbe[min(n // 8, len(festfarbe) - 1)])
                else:
                    ziel, f = (eigen, farbe) if wert == 2 else (
                        fest, mca if wert == 1 else mcb)
                for h in range(2):
                    ziel[y][n * 24 + paar * 2 + h] = f
    return fest, eigen, breite, hoehe, anzahl


def BGI_ZU_RGB(nr):
    return C64[nr] + (255,)


STADT_KANTE = 64

# Die 16 Gestalten liegen als Sprites in enemy 1 bis enemy 4,
# je Gestalt 8 Lagen (vier Richtungen à zwei Bildern).
# Die 16 Gestalten liegen als vier Dateien zu je 32 Sprites im Speicher, von
# $D000 bis $EFFF — Spriteblock 64 bis 191, wie `MESETJOBK` sie errechnet:
# `MOMTYP AND #15`, mal acht, plus 64. Jede Datei deckt vier Gestalten ab.
#
# **Die dritte Datei wird nachgeladen.** `WSPRLOAD` holt von Spur 34,
# Sektor 13 zwei Blöcke Gegnerwerte nach `EDATRAM` und acht Blöcke Sprites
# nach `WSPRRAM` ($E000) — und $E000 ist Block 128, also Gestalt 8. Weil
# `CITYLOAD` vorher die Diskette wechseln läßt (`DISKWAIT` mit 5 oder 6),
# kommt in der Stadt etwas anderes als auf der Weltkarte: Auf NIPPON1B
# steht dort Byte für Byte `enemy 3`, auf NIPPON2A und 2B `enemy 3a`.
#
# Die Stadtfassung der Gestalten 8 bis 11 hängen wir als Gestalt 16 bis 19
# hinten an, damit ein einziges Bild beide Fälle trägt.
GESTALT_DATEIEN = ["enemy 1", "enemy 2", "enemy 3", "enemy 4", "enemy 3a"]
LAGEN_JE_GESTALT = 8
#: Erste Gestalt des nachgeladenen Blocks ($E000 = Spriteblock 128).
STADTBLOCK_AB = 8
#: Wie viele Gestalten der Block trägt (32 Sprites zu 8 Lagen).
STADTBLOCK_ZAHL = 4
#: Wo die Stadtfassung im erzeugten Bild beginnt.
STADTGESTALT_AB = 16

# Standardfarben des C64
C64 = [(0, 0, 0), (255, 255, 255), (136, 57, 50), (103, 182, 189),
       (139, 63, 150), (85, 160, 73), (64, 49, 141), (191, 206, 114),
       (139, 84, 41), (87, 66, 0), (184, 105, 98), (80, 80, 80),
       (120, 120, 120), (148, 224, 137), (120, 105, 196), (159, 159, 159)]

# Kacheltabelle der Städte nach SHOWCITY.C (R. Hoppe, 1991)
STADT_KACHELN = [
    ("Wasser", BLAU), ("Land", GRUEN), ("Steinfliesen", DUNKELGRAU),
    ("Boden grün", HELLGRUEN), ("Teppich 1", ROT), ("Teppich 2", HELLBLAU),
    ("Holzboden", BRAUN), ("Kachelboden", CYAN), ("Wand", WEISS), ("Mauer", GELB),
    ("Säule", HELLGRAU), ("Shoji-Wand w", HELLROT), ("Shoji-Wand s", HELLROT),
    ("Shoji-Tür w", HELLROT), ("Shoji-Tür s", HELLROT), ("Baum", GRUEN),
    ("Busch", GRUEN), ("Lampe", GELB), ("Teppich 3", HELLROT), ("Vase", HELLROT),
    ("Buddha klein", HELLBLAU), ("Buddha ol", GELB), ("Buddha or", GELB),
    ("Buddha ul", GELB), ("Buddha ur", GELB), ("Schriftrolle", BRAUN),
    ("Waffe", HELLGRAU), ("Rüstung", HELLGRAU), ("Drogen", HELLBLAU),
    ("Magisches Feld", MAGENTA), ("Schiff", BRAUN), ("Gold", GELB),
    ("Opferschale", GELB), ("Feuer", ROT),
    ("Schild links", CYAN), ("Schild rechts", CYAN), ("Schild", CYAN),
] + [(f"Buchstabe {c}", CYAN) for c in "ABCDEFGHIJKLMNOPRSTUVWYZ"] + [
    ("Tisch", CYAN), ("Void", SCHWARZ), ("Leer", SCHWARZ),
]

SYMBOLNAMEN = [
    "Angreifen", "Gehen", "Sprechen", "Ausrüstung", "Status", "Meditieren",
    "Programm", "Spruch wählen", "Zaubern", "Schwimmen", "Teleport", "Essen",
    "Infravision", "Gold sammeln", "Zeit", "Benutzen", "Suchen", "Schlafen",
    "Verstecken", "Öffnen",
]


def kachelbild_aus(zeichensatz, tabelle):
    """Baut aus einem Zeichensatz 64 Kacheln à 2 × 2 Zeichen."""
    zs = lies(os.path.join(REF, "Editor1b", zeichensatz))
    breite, hoehe = 64 * KACHEL_PUNKTE, KACHEL_PUNKTE
    zeilen = [[(0, 0, 0, 0)] * breite for _ in range(hoehe)]
    for nr in range(64):
        vorn = BGI[tabelle[nr][1]] + (255,)
        hinten = HINTERGRUND.get(tabelle[nr][1], STANDARD_HINTERGRUND) + (255,)
        for viertel in range(4):            # 0 lo, 1 ro, 2 lu, 3 ru
            zeichen = nr * 4 + viertel
            ox = nr * KACHEL_PUNKTE + (viertel & 1) * 8
            oy = (viertel >> 1) * 8
            for y in range(8):
                byte = zs[zeichen * 8 + y]
                for x in range(8):
                    an = byte >> (7 - x) & 1
                    zeilen[oy + y][ox + x] = vorn if an else hinten
    return zeilen, breite, hoehe


def gestaltbild():
    """160 Sprite-Lagen: enemy 1 bis 4, dann enemy 3a als Gestalt 16 bis 19.

    Siehe `GESTALT_DATEIEN`: Die letzten 32 Lagen sind die Stadtfassung der
    Gestalten 8 bis 11, die `WSPRLOAD` in der Stadt nach $E000 lädt.
    """
    roh = b"".join(lies(os.path.join(REF, "Editor1b", f)) for f in GESTALT_DATEIEN)
    anzahl = len(roh) // 64
    breite, hoehe = anzahl * 24, 21
    fest = [[(0, 0, 0, 0)] * breite for _ in range(hoehe)]
    eigen = [[(0, 0, 0, 0)] * breite for _ in range(hoehe)]
    mca, mcb = BGI_ZU_RGB(SPRITE_MCA), BGI_ZU_RGB(SPRITE_MCB)
    for n in range(anzahl):
        for y in range(21):
            wort = (roh[n * 64 + y * 3] << 16 | roh[n * 64 + y * 3 + 1] << 8
                    | roh[n * 64 + y * 3 + 2])
            for paar in range(12):
                wert = wort >> (22 - paar * 2) & 3
                if wert == 0:
                    continue
                ziel, f = (eigen, (255, 255, 255, 255)) if wert == 2 else (
                    fest, mca if wert == 1 else mcb)
                for h in range(2):
                    ziel[y][n * 24 + paar * 2 + h] = f
    return fest, eigen, breite, hoehe, anzahl


# Die Geschosse: `shots` hält die Sprites 216 bis 247, `shots 2` die drei
# letzten, 248 bis 250. Welche Nummer eine Waffe nimmt, sagt `SHOTSHAPE`;
# Biß und Hände greifen mit 250 auf das letzte Sprite aus `shots 2` zu.
GESCHOSS_DATEIEN = ["shots", "shots 2"]
GESCHOSS_ERSTES = 216


def geschossbild():
    """Die 35 Waffensprites, in zwei Ebenen wie die Gestalten.

    Die eigene Ebene trägt später die Farbe aus `SHOTCOL`, die festen
    Anteile sind schon eingefärbt.
    """
    roh = b"".join(lies(os.path.join(REF, "Editor1b", f))
                   for f in GESCHOSS_DATEIEN)
    anzahl = len(roh) // 64
    breite, hoehe = anzahl * 24, 21
    fest = [[(0, 0, 0, 0)] * breite for _ in range(hoehe)]
    eigen = [[(0, 0, 0, 0)] * breite for _ in range(hoehe)]
    mca, mcb = BGI_ZU_RGB(SPRITE_MCA), BGI_ZU_RGB(SPRITE_MCB)
    for n in range(anzahl):
        for y in range(21):
            wort = (roh[n * 64 + y * 3] << 16 | roh[n * 64 + y * 3 + 1] << 8
                    | roh[n * 64 + y * 3 + 2])
            for paar in range(12):
                wert = wort >> (22 - paar * 2) & 3
                if wert == 0:
                    continue
                ziel, f = (eigen, (255, 255, 255, 255)) if wert == 2 else (
                    fest, mca if wert == 1 else mcb)
                for h in range(2):
                    ziel[y][n * 24 + paar * 2 + h] = f
    return fest, eigen, breite, hoehe, anzahl


WAFFEN = ["Tanto", "Kama", "Shuriken", "Bo-Stab", "Nunchaku", "Katana", "Han-Kyu",
          "Sasumata", "Yari", "Dai-Kyu", "Ono", "Nagamaki", "No-Dachi",
          "Jin-Katana", "Jin-No-Dachi", "Jin-Shuriken",
          "Feuerball", "Kanone", "Biß", "Hände"]   # 18/19 nach der Autorentabelle:
# 18 = Biß, 19 = Claw. Nr. 19 ist zugleich die Waffe des Spielers, wenn seine
# eigene zerbricht (WPNDAM: LDA #19) — also Hände beim Menschen, Klaue beim Tier.

RUESTUNGEN = ["Bauernkluft", "Mönchsrobe", "Ashigaru", "Samurai", "Stahl-Rüstung",
              "Robe Buddhas", "Ashigaru-Maho", "Meister-Samurai", "keine"]

# PARMOR aus NIPPON.asm
PARMOR = [30, 50, 70, 95, 120, 145, 170, 207, 0]


# Erscheinungsschwellen je Art & 15 (SETMENDAT in NIPPON.asm)
SETMENDAT = [0, 0, 200, 160, 100, 100, 220, 230, 240, 245, 245, 250, 128, 100, 0, 0]


def spielbinary():
    """Die Spieldatei A der Bootdiskette, ohne Ladeadresse, mit ihrer Basis."""
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from d64 import directory, read_chain

    d = open(os.path.join(REF, "NIPPON1A (V2).D64"), "rb").read()
    _, _, _, dateien = directory(d)
    eintrag = next(f for f in dateien if f["name"] == "A")
    inhalt = read_chain(d, eintrag["t"], eintrag["s"])
    return inhalt[2:], inhalt[0] | inhalt[1] << 8


def entpacke_namen(roh):
    """Die Namensliste aus ENAMERAM, wie GETSTRING und PRSTRING sie lesen.

    Verschlüsselung und Zeichensatz stehen in texte.py; siehe
    Dokumentation/Datenformate.md.
    """
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from texte import zerlege_ketten

    return zerlege_ketten(roh)


def gegnerblock(diskette="NIPPON1B.D64"):
    """Die 8 Gegnerfelder, wie WSPRLOAD sie von Spur 34, Sektor 13 nach EDATRAM holt.

    Wichtig: Im Spiel-Binary steht bei $7C00 nur ein **veralteter** Abzug dieser
    Tabelle — das, was beim Speichern der Datei zufällig im Speicher lag. Die
    gültigen Werte kommen zur Laufzeit von der Diskette (Sitzung 19, Frage A38).
    """
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from d64 import off

    d = open(os.path.join(REF, diskette), "rb").read()
    blk = d[off(34, 13):off(34, 13) + 512]
    felder = ["waffe", "treffer", "abwehr", "erfahrung",
              "schaden", "farbe", "tempo", "wesen"]
    daten = {n: list(blk[i * 32:(i + 1) * 32]) for i, n in enumerate(felder)}
    # ENAMERAM ($7D00) bis ENAMEDAT ($7DE0): die Namen, XOR 79 verschlüsselt.
    daten["namen"] = entpacke_namen(blk[0x100:0x1E0])
    return daten


def zufallssprueche():
    """Die 32 Sprüche des durchziehenden Volkes, einer je Gestaltart.

    `MTEXTLIST` ($7900) ist nicht nachgeladen, sondern steht fest im
    Programmabbild — in der Datei `A` der Hauptdiskette, die ab $0800
    geladen wird. `ICON3BA` greift mit der Gestaltart darauf zu:

        ICON3BA  TAY
                 LDA #0
                 STA SPELLCTR
                 LDA CURSES
                 AND #2          ; stumm? dann kein Wort
                 BNE ICON3AE
                 LDA SMTYP,Y
                 AND #31         ; die Gestaltart ist der Index
                 LDX #MTEXTLIST<
                 LDY #MTEXTLIST>
                 JMP GUPSTRING

    Daß die Liste zur **Stadt**tabelle gehört und nicht zur Weltkarte,
    sagen die Sprüche selbst: Nummer 24 ist in der Stadt der Buddha und
    schweigt, 25 der Shugenja („ICH WERDE EUCH ETWAS VORZAUBERN"), 26
    die Wache („ZEIGT EURE PAPIERE"), 27 die Frau („BESUCHT MICH DOCH
    HEUTE ABEND"). Auf der Weltkarte heißen dieselben Nummern Harpie,
    See-Wurm, Wolke und Tatsu.
    """
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from d64 import read_chain
    from texte import zerlege_ketten

    d = open(os.path.join(REF, "NIPPON1A (V2).D64"), "rb").read()
    datei = read_chain(d, 16, 5, limit=300)       # die Programmdatei `A`
    lade = datei[0] | datei[1] << 8               # $0800
    bild = datei[2:]
    block = bild[0x7900 - lade:0x7C00 - lade]
    ketten = zerlege_ketten(block)
    assert len(ketten) >= 32, len(ketten)
    return [k.strip() for k in ketten[:32]]


def kampfdaten():
    """Waffen- und Rüstungswerte aus dem Binary, Gegnerwerte von der Kartendiskette."""
    rumpf, basis = spielbinary()
    hole = lambda adr, n: list(rumpf[adr - basis:adr - basis + n])

    schaden = hole(0x7580 + 40, 20)       # SHOTDAM
    treffer = hole(0x7580 + 60, 20)       # SHOTHIT
    art = hole(0x7580 + 20, 20)           # SHOTCOL, Bit 7 = Fernwaffe
    # SHOTSHAPE EQU SHOTDAT: die Sprite-Nummer des Geschosses. Wie sie
    # sich auf die vier Richtungen verteilt, entscheiden Bit 6 und Bit 7
    # von SHOTCOL -- siehe `WEAPONON` und E-035.
    form = hole(0x7580 + 0, 20)
    # SHOTSND EQU SHOTDAT+80: je Waffe ein Klang. Der Kampf des Originals
    # schreibt keine Meldungen -- man hoert ihn und sieht den Balken sinken.
    klang = hole(0x7580 + 80, 20)
    hpts = hole(0x7540, 32)               # EHPTS, steht fest im Programm
    felder = gegnerblock()                # EDATRAM, von der Kartendiskette
    stadt = gegnerblock("NIPPON2A.D64")   # dieselbe Tabelle der Stadtdiskette

    def gegner(f, i):
        return {
            "nr": i, "name": f["namen"][i].title(),
            "trefferpunkte": hpts[i],
            "waffe": f["waffe"][i] & 31,
            "treffer": f["treffer"][i],
            "abwehr": f["abwehr"][i],
            "erfahrung": f["erfahrung"][i],
            "schaden": f["schaden"][i],
            "farbe": list(C64[f["farbe"][i] & 15]),
            "tempo": f["tempo"][i] & 7,
            "angriffsdauer": f["tempo"][i] >> 4,
            "nurNachts": bool(f["farbe"][i] & 64),
            "immerFeindlich": bool(f["farbe"][i] & 32),
            "geländeKachel": f["wesen"][i] & 63 if f["wesen"][i] & 64 else None,
            "kaempft": any(f[k][i] for k in ("treffer", "abwehr", "schaden")),
            "gestalt": i & 15,
            "schwelle": SETMENDAT[i & 15],
        }

    return {
        "waffen": [{
            "nr": i, "name": WAFFEN[i],
            "schaden": schaden[i], "treffer": treffer[i],
            "fernwaffe": bool(art[i] & 128),
            "klang": klang[i],
            "nutztAb": i < 16,
            # Das fliegende (oder stehende) Waffensprite: Grundform,
            # Farbe und wie die Richtung den Versatz bestimmt.
            "form": form[i],
            "farbe": list(C64[art[i] & 15]),
            "richtungsart": (
                "keine" if not art[i] & 64 else
                "halb" if i == 8 else            # der Speer: nur zwei Bilder
                "doppelt" if art[i] & 128 else   # die Bogen: Versatz mal zwei
                "einfach"),
        } for i in range(20)],
        "ruestungen": [{"nr": i, "name": RUESTUNGEN[i], "abwehr": PARMOR[i]}
                       for i in range(9)],
        "gegner": [gegner(felder, i) for i in range(32)],
        "stadtgegner": [gegner(stadt, i) for i in range(32)],
        # MTEXTLIST: der Standardsatz je Gestaltart, für Sprite 1-3.
        "zufallssprueche": zufallssprueche(),
        "handWaffe": 19,
        "ohneRuestung": 8,
        "sofortTodAb": 245,
        "abnutzungAb": 255,
        "abnutzungBis": 3,
    }


# Die Ausrüstungsansicht im Statusfeld besteht aus fünf Sprites aus
# `armors`, je Rüstungsgruppe ein Satz (SETASHP in PROCS.asm). Die Farben
# stehen in ARMCOLDTA, fünf je Gruppe.
ARMCOLDTA = [11, 8, 15, 0, 12,
             9, 9, 8, 9, 9,
             11, 12, 6, 2, 9,
             11, 12, 3, 11, 11,
             11, 10, 10, 1, 10]
PORTRAET_TEILE = 5
PORTRAET_GRUPPEN = 5


# Wo die fünf Teile stehen, sagt das Original selbst — siehe E-019.
# `INIT` kopiert sechs Seiten von $C200 nach $0200; dort liegen die drei
# VIC-Schattensätze V1 ($0400), V2 ($0423) und V3 ($0446), die `IRQB` in den
# VIC schreibt. V2 ist der Satz des Statusfelds. `spritesatz()` unten liest
# ihn aus der Programmdatei.
#
# Bis Sitzung 20 waren diese Werte am Bildschirmfoto gemessen und einer
# davon geschätzt (Frage D10). Die Messung lag beim Oberkörper um einen und
# bei der Figurhöhe um vier Punkte daneben, weil die Fotos senkrecht nicht
# ganzzahlig skaliert sind.
V2_ADRESSE = 0xC423              # der Schattensatz des Statusfelds in `A`
SPRITE_X0 = 24                   # linke Bildkante in Spritekoordinaten
SPRITE_Y0 = 54                   # obere Bildkante — siehe spritesatz()
PORTRAET_SPRITES = (0, 4, 5, 6, 7)   # SETARMSHP belegt diese fünf
PORTRAET_HOEHE = 48


def spritesatz(adresse=V2_ADRESSE):
    """Ein VIC-Schattensatz aus der Programmdatei: X, Y, Farbe und Gestalt.

    Der Aufbau ergibt sich aus `IRQB` in INTERRUPTS.asm, das den Satz in den
    VIC schreibt:

        +0       $D015  Sprite-Enable
        +1       $D010  neuntes X-Bit je Sprite
        +2       $D01B  Vorrang gegenüber dem Hintergrund
        +3..+10  $D000..$D007  X und Y der Sprites 0 bis 3
        +11..+18 $D008..$D00F  X und Y der Sprites 4 bis 7
        +19..+26 $D027..$D02E  Farbe je Sprite
        +27..+34 Zeigerwerte, die in BLOCKPTR3 landen: die Gestalt

    Zurück kommt eine Liste von acht Einträgen mit **Bildpunkten**.

    Die Umrechnung ist nicht die lehrbuchübliche. Waagerecht ja: `IRQB` setzt
    $D016 auf %00001000, also CSEL = 1 und 40 Spalten, und dann liegt die
    linke Bildkante auf Spritekoordinate 24.

    Senkrecht steht in $D011 aber %00010111 — **RSEL = 0 und YSCROLL = 7**.
    Das Spiel zeigt 24 Zeichenzeilen und schiebt den Inhalt um vier
    Rasterzeilen nach unten, gegenüber den drei des Normalfalls. Die
    Spritekoordinate zählt davon unbeirrt weiter, der Bildinhalt nicht: Der
    Abstand ist **54** statt 50.

    Gegengeprüft an zwei Stellen, die unabhängig voneinander feststehen: Das
    Haar der Figur (Sprite 0, Y = 172) muß über dem Gesicht der Vorlage
    liegen und ihre Beine (Sprite 7) dort enden, wo die Füße der Vorlage
    beginnen — beides trifft bei 172 − 54 = 118 auf den Punkt. Und die
    Symbolkästen aus V3 (Y = 227) sitzen dann auf 173, wie am Foto gemessen.
    """
    rumpf, lade = hauptprogramm()
    d = rumpf[adresse - lade: adresse - lade + 0x23]
    satz = []
    for s in range(8):
        x = d[3 + 2 * s] if s < 4 else d[11 + 2 * (s - 4)]
        y = d[4 + 2 * s] if s < 4 else d[12 + 2 * (s - 4)]
        satz.append({
            "x": x + 256 * (d[1] >> s & 1) - SPRITE_X0,
            "y": y - SPRITE_Y0,
            "farbe": d[19 + s],
            "gestalt": d[27 + s],
            "an": bool(d[0] >> s & 1),
        })
    return satz


def portraetversatz():
    """Die Höhen der fünf Rüstungsteile, bezogen auf den Kopf (Sprite 0)."""
    satz = spritesatz()
    oben = satz[PORTRAET_SPRITES[0]]["y"]
    return tuple(satz[s]["y"] - oben for s in PORTRAET_SPRITES)


def portraetbild():
    """Fünf Ausrüstungsansichten, jede aus fünf übereinander gelegten Sprites.

    ⚠️ Diese Sprites sind **hires**, nicht Multicolor. `Datenverteilung
    PseudoVICS.TIF` sagt es für den Displaybereich ausdrücklich:
    „8 Sprites (1,5,6,7,8=hires/2,3,4=multi)“ — und `SETASHP` belegt für die
    Rüstung genau die Sprites 0 und 4–7, also die hires-Plätze. Multicolor
    sind nur 1 und 2, die die Waffe tragen (`SETWSHP`).

    Jedes Byte trägt also **acht** Punkte, nicht vier Doppelpunkte; ein Sprite
    ist 24 Punkte breit. Bis Sitzung 20 las dieses Werkzeug die Daten als
    Multicolor, wodurch die Figur in Einzelpunkte zerfiel.
    """
    d = lies(os.path.join(REF, "Editor1b", "armors"))
    versatz = portraetversatz()
    breite, hoehe = PORTRAET_GRUPPEN * 24, PORTRAET_HOEHE
    zeilen = [[(0, 0, 0, 0)] * breite for _ in range(hoehe)]
    for gruppe in range(PORTRAET_GRUPPEN):
        # **Rückwärts.** `SETARMSHP` legt die fünf Teile auf die Sprites
        # 0, 4, 5, 6, 7, und auf dem C64 verdeckt das Sprite mit der
        # *kleineren* Nummer das mit der größeren. Teil 3 (Sprite 6) liegt
        # also vor Teil 4 (Sprite 7). Malten wir vorwärts, schnitten die
        # Beine in den weißen Lendenschurz.
        for teil in reversed(range(PORTRAET_TEILE)):
            n = gruppe * PORTRAET_TEILE + teil
            farbe = C64[ARMCOLDTA[n]] + (255,)
            oy = versatz[teil]
            for y in range(21):
                if oy + y >= hoehe:
                    break
                wort = (d[n * 64 + y * 3] << 16 | d[n * 64 + y * 3 + 1] << 8
                        | d[n * 64 + y * 3 + 2])
                for x in range(24):
                    if wort >> (23 - x) & 1:
                        zeilen[oy + y][gruppe * 24 + x] = farbe
    return zeilen, breite, hoehe


# Die Waffe an der Statusfigur — `SETWPNSHP` in PROCS.asm.
#
# Sie liegt auf den Sprites 1 und 2, und `IRQB` setzt $D01C auf %00000110:
# diese beiden sind **Multicolor**. Ein Byte trägt also vier Doppelpunkte,
# jeder zwei Punkte breit. Die Bitpaare bedeuten:
#
#     00  durchsichtig
#     01  $D025, von IRQB fest auf 9 gesetzt (braun) — Griffe und Schäfte
#     10  die Spritefarbe aus WPNCOLDT
#     11  $D026, von IRQB fest auf 12 gesetzt (mittelgrau)
#
# Die Gestalten 25 bis 40 stehen in der Programmdatei ab $8640, gleich hinter
# den 25 Rüstungsgestalten ab $8000 (BLOCKPTR3 = $A7F8, VIC-Bank 2). Die Datei
# `Editor1b/weapons` ist damit byte-identisch, ebenso `Editor1b/armors` mit
# dem Block davor — beides geprüft.
WPNSHPDT = [25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 30, 37, 27]
WPNCOLDT = [1, 7, 1, 137, 1, 1, 3, 131, 140, 163, 12, 140, 193, 1, 193, 1]
WPNXPSDT = [40, 30, 42, 59, 45, 39, 62, 59, 59, 59, 26, 59, 38, 39, 38, 42]
WPNYPSDT = [191, 198, 187, 178, 195, 192, 197, 178, 178, 176, 199, 178, 193, 192, 193, 187]
# Sieben Waffen bringen ein **zweites** Sprite mit: die Stangenwaffen setzen
# ihren Schaft fort, die Ketten ihre Klinge. Bit 7 von WPNCOLDT sagt, daß es
# eines gibt, die Bits 5 und 6 welches.
WPNSHPDTB = [38, 39, 40]
WPNCOLDTB = [9, 3, 1]
WPNXPSDTB = [59, 59, 60]
WPNYPSDTB = [199, 197, 205]
WAFFEN_GESTALT0 = 25             # die erste Gestalt in `weapons`
SPR_MULTI1, SPR_MULTI2 = 9, 12   # $D025 und $D026, in IRQB fest gesetzt
WAFFEN_BREITE, WAFFEN_HOEHE = 24, 21


def waffensprite(zeilen, feld, gestalt, farbe, d):
    """Ein Multicolor-Sprite in das Streifenbild malen."""
    ab = (gestalt - WAFFEN_GESTALT0) * 64
    for y in range(WAFFEN_HOEHE):
        for i in range(12):
            paar = d[ab + y * 3 + i // 4] >> ((3 - i % 4) * 2) & 3
            if not paar:
                continue
            f = C64[(SPR_MULTI1, farbe, SPR_MULTI2)[paar - 1]] + (255,)
            for k in (0, 1):
                zeilen[y][feld * WAFFEN_BREITE + i * 2 + k] = f


def waffenbild():
    """Die 16 Waffen und die drei Fortsetzungsstücke als ein Streifen.

    Felder 0 bis 15 sind die Waffen in der Reihenfolge von WAREN, Felder 16
    bis 18 die Fortsetzungsstücke. Jedes Feld ist ein Sprite: 24 x 21.
    """
    d = lies(os.path.join(REF, "Editor1b", "weapons"))
    felder = len(WPNSHPDT) + len(WPNSHPDTB)
    breite = felder * WAFFEN_BREITE
    zeilen = [[(0, 0, 0, 0)] * breite for _ in range(WAFFEN_HOEHE)]
    for w, gestalt in enumerate(WPNSHPDT):
        waffensprite(zeilen, w, gestalt, WPNCOLDT[w] & 15, d)
    for i, gestalt in enumerate(WPNSHPDTB):
        waffensprite(zeilen, len(WPNSHPDT) + i, gestalt, WPNCOLDTB[i], d)
    return zeilen, breite, WAFFEN_HOEHE


# --- Der Startcharakter ---------------------------------------------------
#
# `Editor1a/chardat.beginner` ist die Ausgabe des Charaktereditors und
# beschreibt den Block `CHDT` ab Offset 0 Byte für Byte: Zahlen in
# PETSCII-Text, durch CR getrennt. Die Namen der Felder stehen in LABEL.asm
# 503-571, zweibytige in der üblichen Reihenfolge lo, hi.
#
# Früher standen diese Werte hier von Hand abgeschrieben. Seit Sitzung 21
# liest das Werkzeug sie selbst, denn der Händlerteil braucht auch die
# Zustandszähler, die bisher niemand gebraucht hatte.
CHDT_FELDER = {
    "ort": (1, 1), "spalteRoh": (2, 2), "zeileRoh": (4, 2),
    "minute": (6, 1), "stunde": (7, 1), "tag": (8, 1), "monat": (9, 1),
    "jahr": (0x0A, 2), "waffe": (0x0D, 1), "ruestung": (0x0E, 1),
    "schlaf": (0x15, 1), "regeneration": (0x16, 1),
    "hunger": (0x17, 1), "krankheit": (0x19, 1),
    "widerstandMax": (0x1A, 1), "widerstand": (0x1B, 1), "alter": (0x1C, 1),
    "fluchTyp": (0x1D, 1),
    # SHIPPOS, vier Byte: Spalte, Zeile, Stadt, Kennzeichen. Bit 7 der
    # ersten Stelle heißt „kein Schiff“ — danach fragt `SHOP6EX` mit `BMI`.
    "schiffX": (0x20, 1), "schiffY": (0x21, 1),
    "schiffOrt": (0x22, 1), "schiffMerker": (0x23, 1),
    # PLNEPOS, „plane position“ — dieselbe Form, vier Byte weiter, und
    # `SHIPCHK` liest beide mit derselben Schleife (Y=0 Schiff, Y=4
    # Pferd). Der Name der Autoren verrät, was das Tier wirklich ist.
    "pferdX": (0x24, 1), "pferdY": (0x26, 1),
    "str": (0x30, 1), "bew": (0x31, 1), "ges": (0x32, 1), "tre": (0x33, 1),
    "wit": (0x34, 1),
    "maxStr": (0x35, 1), "maxBew": (0x36, 1), "maxGes": (0x37, 1),
    "maxTre": (0x38, 1), "maxWit": (0x39, 1),
    "gold": (0x40, 2), "fluch": (0x44, 1),
}


def startcharakter():
    quelle = os.path.join(WURZEL, "Referenzen", "C64", "Editor1a",
                          "chardat.beginner")
    with open(quelle, "rb") as f:
        w = [int(t) for t in f.read().decode("latin1").split("\r") if t.strip()]
    c = {n: (w[o] if laenge == 1 else w[o] + 256 * w[o + 1])
         for n, (o, laenge) in CHDT_FELDER.items()}
    # Die Position zählt in **halben** Kacheln, und das Spiel seit Sitzung
    # 33 auch (halbfeld.ts). Der Startcharakter steht auf 243/271 — beide
    # ungerade, also diagonal zwischen vier Feldern.
    c["spalte"] = c.pop("spalteRoh")
    c["zeile"] = c.pop("zeileRoh")
    # TAG und MONAT zählen im Original ab null, im restlichen Spielcode ab
    # eins (Sitzung 20).
    c["tag"] += 1
    c["monat"] += 1
    return c


def waffenlage():
    """Wo jede Waffe im Bild steht — Spritekoordinaten in Bildpunkte."""
    lage = []
    for w in range(len(WPNSHPDT)):
        eintrag = {"feld": w,
                   "x": WPNXPSDT[w] + 256 - SPRITE_X0,
                   "y": WPNYPSDT[w] - SPRITE_Y0}
        if WPNCOLDT[w] & 128:
            i = (WPNCOLDT[w] & 127) >> 5
            eintrag["weiter"] = {"feld": len(WPNSHPDT) + i,
                                 "x": WPNXPSDTB[i] + 256 - SPRITE_X0,
                                 "y": WPNYPSDTB[i] - SPRITE_Y0}
        lage.append(eintrag)
    return lage


def gegnerfarben():
    """`ECOL` der **Stadtdiskette**: eine Farbe je Art (0–31).

    Diese Tabelle färbt die Leute in den Städten (`SETENEMYF`:
    `LDA ECOL,Y / STA SMCOL,X` mit `Y = FIXPTYP AND 31`).

    Bis Sitzung 22 stand hier der Abzug bei $7C00 im Spiel-Binary. Der ist
    **veraltet** — es ist nur, was beim Speichern der Datei zufällig im
    Speicher lag, und `WSPRLOAD` überschreibt ihn zur Laufzeit vom
    Diskettenblock 34/13. Die beiden Stände gehen weit auseinander: Art 2
    etwa ist dort 14 (hellblau) statt 9 (braun). Alle Stadtleute trugen
    deshalb falsche Farben.

    Und weil `CITYLOAD` die Diskette wechseln läßt, ist es nicht derselbe
    Block wie auf der Weltkarte: Die Arten 8–11 und 24–27 tragen auf der
    Stadtdiskette andere Werte — andere Farbe, Waffe, Abwehr, alles.
    """
    return [f & 15 for f in gegnerblock("NIPPON2A.D64")["farbe"]]


def dat_bytes(zahlen):
    """Bildet die Ablage des Assemblers nach: < 256 ein Byte, sonst zwei."""
    aus = bytearray()
    for z in zahlen:
        if z < 256:
            aus.append(z)
        else:
            aus += bytes((z & 255, z >> 8))
    return aus


def editorgruppen(datei, marken):
    """Die `DAT`-Tabellen einer Editordatei, nach Marken getrennt.

    Die Datei ist Assembler-Quelltext; jede Position belegt vier Bytes
    (X und Y als 16-Bit-Werte, in halben Feldern).
    """
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from detok import detok

    text = detok(open(os.path.join(REF, "Editor1b", datei), "rb").read())
    gruppen, aktuell = {}, None
    for zeile in text.splitlines():
        teile = zeile.split()
        if not teile or zeile.lstrip().startswith(";"):
            continue
        if teile[0] in marken:
            aktuell = teile[0]
            gruppen[aktuell] = bytearray()
            teile = teile[1:]
        if aktuell and teile and teile[0] == "DAT":
            gruppen[aktuell] += dat_bytes(int(t) for t in teile[1].split(","))
    return gruppen


def paare(roh, anzahl):
    return [{"x": roh[i * 4] | roh[i * 4 + 1] << 8,
             "y": roh[i * 4 + 2] | roh[i * 4 + 3] << 8}
            for i in range(anzahl)]


def ortspositionen():
    """Stadt- und Torpositionen aus `Editor1b/citypos`."""
    g = editorgruppen("citypos", ("CP", "GP", "DP"))
    return paare(g.get("CP", b""), 41), paare(g.get("GP", b""), 13)


# MOMABIL 0..4: STR, DEX, HLH, HTP, WIT. Die Namen der Autorenseite
# zeigen auf drei davon -- "Magie" ist die Weisheit, Index 4.
RAETSELWERTE = {"St\u00e4rke": 0, "Geschick": 1, "Gesundheit": 2, "Magie": 4}


def raetsel():
    """Die sechzehn R\u00e4tsel aus `Referenzen/Daten/raetsel.xml`.

    Das Spiel l\u00e4dt sie mit `SHOPLDIN` von Spur 34 der Stadtdiskette nach
    `SHOPRAM`; in dem Format sind sie auf den uns vorliegenden Disketten
    aber nicht zu finden. Zwei der Texte stehen im Klartext in der
    Arbeitsdatei auf `EDITOR1A`, Spur 15 -- beide stimmen mit der XML
    w\u00f6rtlich \u00fcberein, Zeilenumbr\u00fcche eingerechnet. Darum gilt die XML
    hier als Quelle, auch wenn sie sonst nur Aufbereitung ist.
    """
    import re
    pfad = os.path.join(WURZEL, "Referenzen", "Daten", "raetsel.xml")
    roh = open(pfad, encoding="iso-8859-15").read()
    bloecke = re.findall(
        r'<riddle town="([^"]*)" ability="([^"]*)">(.*?)</riddle>', roh, re.S)
    liste = []
    for nr, (stadt, wert, inhalt) in enumerate(bloecke):
        text = re.search(r"<text>(.*?)</text>", inhalt, re.S).group(1)
        antworten = re.findall(
            r'<answer name="([^"]*)"( correct="yes")?/>', inhalt)
        richtig = [i for i, (_, c) in enumerate(antworten) if c]
        liste.append({
            "nr": nr,
            "stadt": stadt,
            "wert": RAETSELWERTE[wert],
            "frage": " ".join(text.split()).upper(),
            "antworten": [a.upper() for a, _ in antworten],
            "richtig": richtig[0] if richtig else -1,
        })
    return liste


def fundorte():
    """`ARTPOS`, `SPELLPOS` und `DPOSRAM` -- wo `SEARCHEXE` etwas findet.

    Die drei Tabellen stehen im **Editor**, nicht auf einer Spieldiskette:
    `Editor1b/artefpos` assembliert nach $1400, das Spiel laedt sie
    spaeter nach $9C00. Darum waren sie unter den Spieldateien nicht zu
    finden (offene Frage A40).

    Ein Eintrag, dessen hohes Y-Byte Bit 7 traegt, ist **keiner**:

    ```asm
    MECHKB  LDY #3
            LDA (ZPA),Y
            BMI MECHKD        ; ueberspringen
    ```

    Drei der zehn Artefakte sind so markiert. Ihre Bytes sehen nicht nach
    gesetzten Platzhaltern aus, sondern nach Resten -- der Editor hat dort
    nie eine Position eingetragen. Sie kommen als `null` heraus.
    """
    def kacheln(liste):
        # In **halben** Feldern, wie `MECHKC` sie gegen `PLRPOSX` hält.
        # Artefakte und Sprüche stehen durchweg gerade, die sechs
        # Zeitberge durchweg ungerade: Sie liegen zwischen „Fuji l" und
        # „Fuji r" (siehe Datenformate.md).
        return [None if p["y"] & 0x8000 else
                {"spalte": p["x"], "zeile": p["y"]}
                for p in liste]

    a = editorgruppen("artefpos", ("ARTPOS", "SPELLPOS"))
    c = editorgruppen("citypos", ("CP", "GP", "DP"))
    return (kacheln(paare(a.get("ARTPOS", b""), 10)),
            kacheln(paare(a.get("SPELLPOS", b""), 10)),
            kacheln(paare(c.get("DP", b""), 6)))


# --- Zeichensatzanimation (INTERRUPTS.asm, Abschnitt "16/16 ZEICHENSATZANIMATION")
#
# `ZSANI` arbeitet 16 Plätze ab, einen je Interrupt. Jeder Platz nennt eine
# Kachel und eine Bitmaske `ANIART`; die sechs Bits wählen die Unterroutinen
# ZSANI1, 2, 4, 5, 6 und 7, und mehrere dürfen zugleich gesetzt sein.
ANI_ARTEN = ["schleife", "pendel", "unten", "links", "oben", "rechts"]

# Der Vorrat an Einzelbildern liegt bei ZSRAMANI ($9F00) im Hauptprogramm
# und reicht bis SCROLLRAM ($A200): 768 Byte = 24 Kacheln à 32 Byte.
ANI_ADRESSE, ANI_BILDER = 0x9F00, 24


def animationsdaten(diskette):
    """Die 16 Animationsplätze einer Datendiskette (Spur 35, Sektor 7).

    `ZSLOAD` holt zehn Blöcke ab 35/6 nach `TEXTRAM`; `ZSDATCPY` verteilt sie:
    256 Byte Farben, dann **256 Byte Animationsdaten**, dann 2048 Byte
    Zeichensatz. Die sieben Felder stehen als sieben Spalten zu je 16 Bytes
    (`AUFCHR`, `VONCHR`, `ANZAHL`, `SPEED`, `ANIART`, und zwei Zähler).

    Ein gesetztes Bit 7 in `AUFCHR` beendet die Liste (`BMI ZSANIAA`).
    """
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from d64 import off

    d = open(os.path.join(REF, diskette), "rb").read()
    b = d[off(ZS_SPUR, ZS_SEKTOR + 1):off(ZS_SPUR, ZS_SEKTOR + 1) + 256]
    auf, von, anzahl, speed, art = b[0:16], b[16:32], b[32:48], b[48:64], b[64:80]

    plaetze = []
    for i in range(16):
        if auf[i] & 128:                      # Bit 7 beendet die Liste
            break
        plaetze.append({
            "kachel": auf[i] & 63,
            "takt": speed[i],
            "arten": [n for k, n in enumerate(ANI_ARTEN) if art[i] >> k & 1],
            # Nur Schleife und Pendel benutzen einen Bildvorrat.
            "erstesBild": (von[i] & 63) if anzahl[i] else None,
            "bilder": anzahl[i] or None,
        })
    return plaetze


def animationsbilder():
    """Die 24 Einzelbilder aus dem Hauptprogramm, als Kacheln à 32 Byte.

    Sie werden **nicht** von Diskette nachgeladen — im Quelltext steht kein
    einziger Ladebefehl für `ZSRAMANI`. Der Vorrat kommt mit der Datei `A`
    der Hauptdiskette, die ab $0800 über 51.200 Byte lädt und $9F00
    einschließt. Deshalb teilen sich Gelände und Stadt denselben Vorrat.
    """
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from d64 import directory, read_chain

    d = open(os.path.join(REF, "NIPPON1A (V2).D64"), "rb").read()
    datei = next(f for f in directory(d)[3] if f["name"] == "A")
    roh = read_chain(d, datei["t"], datei["s"])
    lade = roh[0] | roh[1] << 8
    ab = ANI_ADRESSE - lade
    return roh[2 + ab:2 + ab + ANI_BILDER * 32]


def animationsbild(bilder, farbpaar, plaetze):
    """Die 24 Bilder nebeneinander als Punktzeilen, wie `kachelbild_echt`.

    Die Farbe nimmt jedes Bild von **seiner Zielkachel**, nicht von seiner
    Stelle im Vorrat. `ZSANI` ändert nur den Zeichensatz; die Farbtabelle
    `ZS1FARBDT` rührt es nicht an. Eine Wasserkachel bleibt also blau,
    gleichgültig welches Einzelbild gerade darin steht.

    Darum braucht jeder Zeichensatz seinen eigenen Streifen: Gelände und
    Stadt teilen sich zwar die Bilder 0–5, färben sie aber verschieden
    (Feuer im Gelände 8 = orange, in der Stadt 2 = rot).

    Und darum hat auch dieser Streifen zwei Zeilen wie das Kachelbild: die
    Zielkachel wechselt nachts ihre Farbe, also wechselt sie das Einzelbild
    mit. Oben der Tag, unten die Nacht.
    """
    # Welches Bild gehoert zu welcher Zielkachel?
    ziel = {}
    for p in plaetze:
        if p["erstesBild"] is None:
            continue
        for b in range(p["erstesBild"], p["erstesBild"] + p["bilder"]):
            ziel[b] = p["kachel"]

    breite, hoehe = ANI_BILDER * KACHEL_PUNKTE, 2 * KACHEL_PUNKTE
    zeilen = [[(0, 0, 0, 0)] * breite for _ in range(hoehe)]
    for lage, farben in enumerate(farbpaar):
        for nr in range(ANI_BILDER):
            kachel = ziel.get(nr)
            for viertel in range(4):          # 0 lo, 1 ro, 2 lu, 3 ru
                ox = nr * KACHEL_PUNKTE + (viertel & 1) * 8
                oy = lage * KACHEL_PUNKTE + (viertel >> 1) * 8
                # Bilder, die dieser Zeichensatz nie zeigt, bleiben weiss.
                f = 1 if kachel is None else farben[kachel * 4 + viertel]
                vorn = C64[f] + (255,)
                for y in range(8):
                    byte = bilder[nr * 32 + viertel * 8 + y]
                    for x in range(8):
                        if byte >> (7 - x) & 1:
                            zeilen[oy + y][ox + x] = vorn
    return zeilen, breite, hoehe


# Die Schriftrolle im Statusfeld dreht sich, wenn Text erscheint.
# Vier Phasen zu je 16 Zeichen liegen bei SCROLLRAM; `NPRINT23` kopiert bei
# jedem Zeilenvorschub eine davon nach ZSRAM2+512, also auf die Zeichen 64-79.
SCROLLRAM_ADRESSE = 0xA200
ROLLE_PHASEN = 4
ROLLE_ZEICHEN = 16          # Zeichen 64-79: Papierrolle und Rand
ROLLE_ERSTES = 64


def rollenphasen():
    """Die vier Drehphasen der Schriftrolle, je 16 Zeichen zu 8 Byte.

    `NPRINT2` schiebt die vier Textzeilen und ruft dann `NPRINT23`, das die
    nächste Phase in den Zeichensatz kopiert; `NPCTR` zählt zyklisch 0-3,
    die Richtung hängt an `NPFLG` (Text läuft hoch oder herunter). Ein
    `LTIMER 1` bremst danach, sonst sähe man die Drehung nicht.

    Die Daten liegen wie der Animationsvorrat im Hauptprogramm, nicht auf
    einer Datendiskette — `SCROLLRAM` schließt unmittelbar an `ZSRAMANI` an.
    """
    from d64 import directory, read_chain
    d = open(os.path.join(REF, "NIPPON1A (V2).D64"), "rb").read()
    datei = next(f for f in directory(d)[3] if f["name"] == "A")
    roh = read_chain(d, datei["t"], datei["s"])
    lade = roh[0] | roh[1] << 8
    ab = 2 + SCROLLRAM_ADRESSE - lade
    return roh[ab:ab + ROLLE_PHASEN * ROLLE_ZEICHEN * 8]


def rollenbild(daten, farbe):
    """Die vier Phasen als Punktzeilen: 16 Zeichen breit, 4 Phasen hoch."""
    breite, hoehe = ROLLE_ZEICHEN * 8, ROLLE_PHASEN * 8
    vorn = C64[farbe] + (255,)
    zeilen = [[(0, 0, 0, 0)] * breite for _ in range(hoehe)]
    for phase in range(ROLLE_PHASEN):
        for z in range(ROLLE_ZEICHEN):
            for y in range(8):
                byte = daten[phase * 128 + z * 8 + y]
                for x in range(8):
                    if byte >> (7 - x) & 1:
                        zeilen[phase * 8 + y][z * 8 + x] = vorn
    return zeilen, breite, hoehe


# Das Statusfeld des Originals ist **Zeichengrafik**, keine gezeichnete
# Flaeche: eine Bildschirmvorlage bei VRAM3, ein eigener Zeichensatz bei
# ZSRAM2 und ein Farbwert je Position bei Farbram1. Siehe Bedienung.md.
VRAM3_ADRESSE = 0xA400          # Bildschirmvorlage, 40 x 25 Zeichen
ZSRAM2_ADRESSE = 0xA800         # Statusbereich-Zeichensatz
FARBRAM_ADRESSE = 0x9400        # eine Farbe je Zeichenposition
STATUS_ZEICHEN = 128            # so viele Zeichen traegt der Satz
STATUS_ZEILE0 = 15              # ab hier beginnt das Statusfeld
STATUS_ZEILEN = 10              # Zeile 15-24, also Bildzeile 120-199
# Textfenster: UPOS 650 und DPOS 810 sind Zeile 16 und 20, Spalte 10.
TEXT_ZEILE0, TEXT_ZEILEN = 16, 5
TEXT_SPALTE0, TEXT_SPALTEN = 10, 21


def hauptprogramm():
    """Die Datei `A` der Hauptdiskette, ab ihrer Ladeadresse."""
    from d64 import directory, read_chain
    d = open(os.path.join(REF, "NIPPON1A (V2).D64"), "rb").read()
    datei = next(f for f in directory(d)[3] if f["name"] == "A")
    roh = read_chain(d, datei["t"], datei["s"])
    return roh[2:], roh[0] | roh[1] << 8


def statusvorlage():
    """Bildschirmvorlage und Farben des Statusfelds, Zeile 15 bis 24."""
    rumpf, lade = hauptprogramm()
    vram = rumpf[VRAM3_ADRESSE - lade:][:1000]
    farb = rumpf[FARBRAM_ADRESSE - lade:][:1000]
    ab = STATUS_ZEILE0 * 40
    bis = ab + STATUS_ZEILEN * 40
    return list(vram[ab:bis]), [b & 15 for b in farb[ab:bis]]


def statuszeichensatz():
    """Die 128 Zeichen des Statusbereichs (ZSRAM2), je 8 Byte."""
    rumpf, lade = hauptprogramm()
    return rumpf[ZSRAM2_ADRESSE - lade:][:STATUS_ZEICHEN * 8]


def zeichenbild(satz, anzahl):
    """Einen Zeichensatz als weiße Maske nebeneinander — die Farbe setzt
    das Spiel je Position aus der Farbtabelle."""
    breite, hoehe = anzahl * 8, 8
    zeilen = [[(0, 0, 0, 0)] * breite for _ in range(hoehe)]
    for n in range(anzahl):
        for y in range(8):
            byte = satz[n * 8 + y]
            for x in range(8):
                if byte >> (7 - x) & 1:
                    zeilen[y][n * 8 + x] = (255, 255, 255, 255)
    return zeilen, breite, hoehe


# Die zwanzig Befehlssymbole tragen je eine eigene Farbe. Im Original steht
# sie in `ICONDAT` ($0462, ein Byte je Symbol): die unteren vier Bit sind die
# Farbe, Bit 7 sperrt das Symbol (`ICONOFF` setzt es, `ICONON` löscht es mit
# AND #15 und behält dabei die Farbe). Die **Startwerte** stehen nicht im
# Programm — sie liegen erst zur Laufzeit im RAM bei $0462, und keine Datei
# der Spieldisketten lädt dorthin.
#
# Sie stehen aber in den Symbolbildern der Autoren: `Referenzen/sprites/`
# enthält die zwanzig Symbole einzeln als GIF, und jedes trägt seine Farbe
# als **Paletteneintrag 0**. Gegengeprüft an den Originalbildschirmfotos in
# `Referenzen/Bilder/` — bei sechs von sieben dort ablesbaren Symbolen genau
# dieselbe Farbe, beim siebten eine Graustufe daneben.
SPRITE_GIFS = os.path.join(REF, "..", "sprites")


def gif_farbe(pfad):
    """Paletteneintrag 0 eines GIF — die Farbe, in der das Symbol gezeichnet ist."""
    with open(pfad, "rb") as f:
        kopf = f.read(16)
    if kopf[:3] != b"GIF" or not kopf[10] & 0x80:
        raise ValueError(f"{pfad}: kein GIF mit globaler Farbtabelle")
    return tuple(kopf[13:16])


def symbolfarben():
    """Die C64-Farbnummer jedes der zwanzig Symbole, aus den GIFs der Autoren."""
    namen = sorted(n for n in os.listdir(SPRITE_GIFS) if n.endswith(".gif"))
    if len(namen) != 20:
        raise ValueError(f"{len(namen)} Symbol-GIFs statt 20")
    farben = []
    for n in namen:
        rgb = gif_farbe(os.path.join(SPRITE_GIFS, n))
        # Die GIFs benutzen eine andere C64-Palettenfassung als wir; die
        # Zuordnung ist trotzdem eindeutig (zehn Farben, keine zwei fallen
        # auf dieselbe zusammen).
        farben.append(min(range(16),
                          key=lambda i: sum((a - b) ** 2
                                            for a, b in zip(C64[i], rgb))))
    return farben


def symbolbild():
    """Die zwanzig Symbole nebeneinander, jedes in seiner eigenen Farbe."""
    d = lies(os.path.join(REF, "Editor1b", "icons"))
    anzahl = min(20, len(d) // 64)
    farben = symbolfarben()
    breite, hoehe = anzahl * 24, 21
    zeilen = [[(0, 0, 0, 0)] * breite for _ in range(hoehe)]
    for n in range(anzahl):
        farbe = C64[farben[n]] + (255,)
        for y in range(21):
            wort = (d[n * 64 + y * 3] << 16 | d[n * 64 + y * 3 + 1] << 8
                    | d[n * 64 + y * 3 + 2])
            for x in range(24):
                if wort >> (23 - x) & 1:
                    zeilen[y][n * 24 + x] = farbe
    return zeilen, breite, hoehe, farben


# Kachel 61 des Stadtzeichensatzes ist nach dem Blatt der Autoren ein
# „Tisch (Wechselz.)". Das zweite Wort ist der eigentliche Zweck: Hat eine
# Stadt ein Wechselzeichen (`CLANDCHR`, CDATRAM+$24), so schiebt `ZSDATCOPY`
# beim Laden die benannte **Geländekachel** darüber — Muster, Farben und
# Kollisionsbyte. Bit 7 gesetzt heißt: kein Wechselzeichen, die Kachel bleibt
# ein Tisch. Siehe Datenformate.md.
WECHSELZEICHEN = 61


def staedte():
    """Liest alle 40 Städte von den beiden Stadtdisketten."""
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import stadttexte

    alle, karten = [], bytearray()
    for disk, versatz in (("NIPPON2A", 0), ("NIPPON2B", 20)):
        d = open(os.path.join(REF, f"{disk}.D64"), "rb").read()
        for n in range(20):
            s = stadttexte.lies_stadt(d, n)
            karten += s["karte"]
            alle.append({
                "nr": versatz + n,
                "name": s["name"],
                "region": s["region"],
                "startSpalte": s["startSpalte"],
                "startZeile": s["startZeile"],
                # CLANDCHR: Geländekachel, die Kachel 61 ersetzt — oder None.
                "wechselkachel": (None if s["landkachel"] & 128
                                  else s["landkachel"] & 63),
                # CFIXTYP: steht Bit 7 nicht, erscheint in dieser Stadt
                # ausschliesslich diese Gegnerart (`SETENEMY`: `LDA FIXENEMY /
                # BPL SETENEMYA`). Sonst entscheiden die Bits 5 und 6, aus
                # welcher Haelfte der 32 Arten gewuerfelt wird (`SETCENEMY`).
                "festerGegner": (s["festerGegner"] & 31
                                 if s["festerGegner"] < 128 else None),
                "gegnerwahl": (s["festerGegner"] & 0b01100000) >> 5
                              if s["festerGegner"] >= 128 else None,
                # CTYPSPD: wie viele Durchlaeufe ein frei gewordener
                # Gegnerplatz ruht (`SETETIMER` im Stadtzweig).
                "nachruecken": s["nachruecken"],
                # CFILLCHR: was außerhalb der 64 × 64 Felder zu sehen ist.
                "fuellkachel": s["fuellkachel"],
                # CSHIPPOS: wo ein beim Schiffshändler gekauftes Schiff
                # anlegt (`SHOP11`). CTAVPOS: wo man nach einer Nacht in
                # der Taverne aufwacht (`SHOP13`).
                "schiffplatz": s["schiffplatz"],
                "tavernenplatz": s["tavernenplatz"],
                "magischesFeld": s["magischesFeld"],
            "opferstatue": s["opferstatue"],
                "personen": [{
                    "name": p["name"],
                    "spalte": p["spalte"], "zeile": p["zeile"],
                    "haendler": p["haendler"],
                    "laden": p["laden"],
                    "raetsel": p["raetsel"],
                    # FIXPSHOP oben: wie viele Waren dieser Händler führt.
                    # FIXPAANZ3 oben: ab welcher Stelle seiner Typliste.
                    # Jeder Händler bietet nur einen Ausschnitt an (SHOPDEAL).
                    "warenzahl": p["warenzahl"],
                    "warenversatz": p["warenversatz"],
                    "ohneBild": p["ohneBild"],
                    "toene": p["toene"],
                    "gestalt": p["typ"] & 15,
                    "beweglich": p["beweglich"],
                    "art": p["typ"] & 31,
                    # FIXPMART Bit 6: an eine einzige Kachelart gebunden.
                    "kachel": p["kachel"] if p["kachelgebunden"] else None,
                    "text": p["haupttext"],
                    # FIXPQST / FIXPANS: die Stichwortfragen und ihre
                    # Antworten. Bei Händlern ist die eine "Frage" die
                    # Ladenoption, Antwort 1 der Abschied (ICON3FC).
                    "fragen": p["fragen"],
                    "antworten": p["antworten"],
                    "fragenzahl": p["fragenzahl"],
                } for p in s["personen"]],
            })
    return alle, bytes(karten)


# --- Händler -----------------------------------------------------------
#
# Zwei Quellen, die einander bestätigen:
#
# * Die **Preise** stehen im ausgelieferten Spiel. `SHOPLOAD` in ICONS.asm
#   lädt drei Blöcke ab `600 + Ladentyp * 3` von der Stadtdiskette nach
#   `SHOPRAM` ($C000). Darin liegt bei $240 die Überschrift, bei $250 das
#   Preisfeld (`SHOPPRICE`, 16 Werte zu zwei Byte) und ab $280 die drei
#   Texte des Händlers.
# * Die **Warennamen** stehen dort nicht — sie kommen aus `EQUIPTEXT`, das
#   auf keiner Spieldiskette im Klartext zu finden ist. Sie stammen darum aus
#   `Referenzen/C64/Editor1a/trade.seq_d`, der Arbeitsdatei der Autoren.
#
# Daß beides zusammengehört, zeigt die Datei selbst: ihre Überschriften,
# Texte und Preise kehren Zeichen für Zeichen in den Diskettenblöcken
# wieder. `haendler()` prüft das bei jedem Lauf.

HAENDLERBLOCK = 600
HAENDLERBLOECKE = 3
WAREN_JE_HAENDLER = 16
PREISE_VERSATZ = 0x250
UEBERSCHRIFT_VERSATZ = 0x240


# --- Das Händlerbild ---------------------------------------------------
#
# `SHOPPICON` in ICONS.asm baut kein gezeichnetes Bild auf, sondern tauscht
# **Zeichen**: die 512 Byte am Anfang des Händlerblocks werden nach
# ZSRAM2+$0600 kopiert, also auf die Zeichen 192 bis 255 des
# Statuszeichensatzes. Wo diese Zeichen stehen, sagt die feste
# Bildschirmvorlage VRAM3 — ein 8 x 8 großes Feld in Zeile 4 bis 11,
# Spalte 16 bis 23. Rundherum steht in derselben Vorlage ein Ladeninneres
# aus den Zeichen 128 bis 191: Dach, Säulen, ein Bogen mit Troddeln.
#
# Die Farbe nimmt `SHOPPIC2` je **Zeichen** aus ZS2FARBDT ($0700); die
# oberen 64 Einträge kommen aus dem Händlerblock ($200), die unteren
# stehen nirgends im überlieferten Quelltext. Sie sind darum aus den drei
# pixelgenauen Autoren-Screenshots abgelesen — siehe Entscheidungen.md,
# E-017, und die Prüfung in `pruefe_kulissenfarben()`.
KULISSE_ZEILEN = 13             # Zeile 0 bis 12 der Vorlage
BILD_ZEILE, BILD_SPALTE = 4, 16  # dort sitzt das 8 x 8 große Händlerfeld
KULISSENFARBE = {n: 5 for n in range(128, 140)}          # Dach, grün
KULISSENFARBE.update({n: 15 for n in range(140, 165)})   # Säulen und Bogen
KULISSENFARBE.update({n: 14 for n in range(165, 170)})   # Troddeln, hellblau
KULISSENFARBE.update({n: 15 for n in range(170, 188)})   # Bogen rechts
KULISSENFARBE[188] = 14                                  # Troddel unten
# Die drei Screenshots, deren Raster sich Punkt für Punkt mit den
# Originaldaten deckt (100 % Übereinstimmung) — nur sie taugen als Beleg.
GENAUE_BILDER = (("waffen", 0, 4, 3), ("ruestungen", 1, 3, 2),
                 ("nahrung", 2, 2, 2))
# Die Überschriftzeile (Zeile 13 der Vorlage): `SHOPPIC1` füllt sie mit dem
# Zeichen 32 — einem vollen Block —, dann schreibt `SHOPPICON` den Namen des
# Ladens ab Spalte 12 darüber. Die Buchstaben 0 bis 31 sind im
# Statuszeichensatz **invertiert** gezeichnet, also voller Block mit
# ausgespartem Buchstaben; so erscheint dunkle Schrift auf hellem Grund.
# Die Farbe ist in `nipendurance1.PNG` dieselbe wie die der Schriftrolle.
KOPF_ZEILE = 13
KOPF_SPALTE = 12
KOPF_FARBE = 9                   # wie die Schriftrolle (Holz)


def statuszeichensatz256():
    """Alle 256 Zeichen von ZSRAM2 — die Kulisse nutzt 128 bis 191."""
    rumpf, lade = hauptprogramm()
    return rumpf[ZSRAM2_ADRESSE - lade:][:256 * 8]


def kulissenbild():
    """Das feste Ladeninnere, 320 x 104 Punkte, fertig eingefärbt."""
    rumpf, lade = hauptprogramm()
    vram = rumpf[VRAM3_ADRESSE - lade:][:1000]
    satz = statuszeichensatz256()
    breite, hoehe = 320, KULISSE_ZEILEN * 8
    zeilen = [[(0, 0, 0, 0)] * breite for _ in range(hoehe)]
    for zz in range(KULISSE_ZEILEN):
        for zs in range(40):
            n = vram[zz * 40 + zs]
            if n not in KULISSENFARBE:
                continue
            r, g, b = C64[KULISSENFARBE[n]]
            for y in range(8):
                for x in range(8):
                    if satz[n * 8 + y] >> (7 - x) & 1:
                        zeilen[zz * 8 + y][zs * 8 + x] = (r, g, b, 255)
    return zeilen, breite, hoehe


def haendlerbild(roh):
    """Die 64 getauschten Zeichen eines Ladens als 64 x 64 Punkte."""
    zeilen = [[(0, 0, 0, 0)] * 64 for _ in range(64)]
    for n in range(64):
        zy, zx = divmod(n, 8)
        r, g, b = C64[roh[0x200 + n] & 15]
        for y in range(8):
            for x in range(8):
                if roh[n * 8 + y] >> (7 - x) & 1:
                    zeilen[zy * 8 + y][zx * 8 + x] = (r, g, b, 255)
    return zeilen


def haendlerkopf(roh):
    """Die Überschriftzeile eines Ladens: 320 x 8 Punkte, heller Balken."""
    satz = statuszeichensatz256()
    r, g, b = C64[KOPF_FARBE]
    zeilen = [[(r, g, b, 255)] * 320 for _ in range(8)]   # Zeichen 32: voll
    for i in range(16):
        zeichen = (roh[UEBERSCHRIFT_VERSATZ + i] ^ 38 ^ 105)
        for y in range(8):
            muster = satz[(zeichen & 63) * 8 + y]
            for x in range(8):
                if not (muster >> (7 - x) & 1):
                    zeilen[y][(KOPF_SPALTE + i) * 8 + x] = (0, 0, 0, 0)
        if zeichen & 128:
            break
    return zeilen


def pruefe_kulissenfarben():
    """Belegt die Kulissenfarben an den Autoren-Screenshots.

    Aus jedem der drei pixelgenauen Bilder wird die Palette gewonnen, indem
    die abgelesene Farbe jedes Bildzeichens (192-255) gegen `SHOPICCOL` aus
    dem Diskettenblock gehalten wird. Stimmt diese Zuordnung, dann sind auch
    die damit abgelesenen Kulissenfarben belegt. Weicht etwas ab, bricht der
    Export ab."""
    import collections
    import stadttexte
    from pngleser import lies_rgb

    rumpf, lade = hauptprogramm()
    vram = rumpf[VRAM3_ADRESSE - lade:][:1000]
    zs2 = statuszeichensatz256()
    disk = lies_roh("NIPPON2A.D64")
    gefunden = collections.defaultdict(collections.Counter)

    for name, typ, x0, y0 in GENAUE_BILDER:
        roh = b"".join(stadttexte.lies_block(disk, HAENDLERBLOCK + typ * HAENDLERBLOECKE + i)
                       for i in range(HAENDLERBLOECKE))
        satz = bytearray(zs2)
        satz[192 * 8:256 * 8] = roh[:512]
        pfad = os.path.join(WURZEL, "Referenzen", "Händler", f"{name}.png")
        breite, hoehe, bild = lies_rgb(pfad)
        kachelfarbe, paar = {}, collections.defaultdict(collections.Counter)
        for zz in range(KULISSE_ZEILEN):
            for zs in range(40):
                n = vram[zz * 40 + zs]
                zaehler = collections.Counter()
                for y in range(8):
                    for x in range(8):
                        if not (satz[n * 8 + y] >> (7 - x) & 1):
                            continue
                        py, px = y0 + (zz * 8 + y) * 2, x0 + (zs * 8 + x) * 2
                        if 0 <= py < hoehe and 0 <= px < breite and bild[py][px] != (0, 0, 0):
                            zaehler[bild[py][px]] += 1
                if not zaehler:
                    continue
                kachelfarbe[n] = zaehler.most_common(1)[0][0]
                if n >= 192:
                    paar[kachelfarbe[n]][roh[0x200 + n - 192] & 15] += 1

        for rgb, c in paar.items():
            if len(c) > 1:
                raise SystemExit(f"{name}.png: Farbe {rgb} meint mal {sorted(c)} — "
                                 "das Raster stimmt nicht")
        palette = {rgb: c.most_common(1)[0][0] for rgb, c in paar.items()}
        for n, rgb in kachelfarbe.items():
            if n < 192 and rgb in palette:
                gefunden[n][palette[rgb]] += 1

    for n, c in sorted(gefunden.items()):
        if len(c) > 1:
            raise SystemExit(f"Kulissenzeichen {n} erscheint in {dict(c)} — uneinig")
        if KULISSENFARBE.get(n) != c.most_common(1)[0][0]:
            raise SystemExit(f"Kulissenzeichen {n}: Tabelle sagt "
                             f"{KULISSENFARBE.get(n)}, die Bilder sagen "
                             f"{c.most_common(1)[0][0]}")
    return len(gefunden)


def haendler():
    import stadttexte
    from texte import entschluessle, umlaute

    quelle = os.path.join(WURZEL, "Referenzen", "C64", "Editor1a", "trade.seq_d")
    felder = [f.strip() for f in
              open(quelle, "rb").read().decode("latin1").split("\r")]
    disk = lies_roh("NIPPON2A.D64")

    laeden, versatz = [], 0
    for typ in range(16):
        roh = b"".join(stadttexte.lies_block(disk, HAENDLERBLOCK + typ * HAENDLERBLOECKE + i)
                       for i in range(HAENDLERBLOECKE))
        preise = [roh[PREISE_VERSATZ + i * 2] | roh[PREISE_VERSATZ + i * 2 + 1] << 8
                  for i in range(WAREN_JE_HAENDLER)]
        # Auch die Überschrift endet am Byte mit gesetztem Bit 7.
        kopf = entschluessle(roh[UEBERSCHRIFT_VERSATZ:PREISE_VERSATZ], True).strip()

        # Die drei Texte ab $280, jeder endet am Byte mit gesetztem Bit 7.
        texte, pos = [], 0x280
        for _ in range(3):
            ende = pos
            while ende < len(roh) and not roh[ende] & 128:
                ende += 1
            texte.append(entschluessle(roh[pos:ende + 1]).strip())
            pos = ende + 1

        waren = []
        for i in range(WAREN_JE_HAENDLER):
            f = 64 + (typ * WAREN_JE_HAENDLER + i) * 3
            name = umlaute(felder[f])
            if name == "0" or not name:
                continue
            if felder[f + 2] != "0":
                raise SystemExit(f"Händler {typ}, Ware {i}: drittes Feld "
                                 f"ist {felder[f + 2]!r}, erwartet war 0")
            preis = int(felder[f + 1])
            if preis != preise[i]:
                raise SystemExit(
                    f"Händler {typ}, Ware {i}: trade.seq_d sagt {preis}, "
                    f"die Diskette {preise[i]}")
            waren.append({"nr": versatz + len(waren), "name": name, "preis": preis})
        versatz += len(waren)

        laeden.append({
            "typ": typ,
            "name": umlaute(felder[typ * 4]),
            "kopf": kopf,                      # Überschrift aus dem Spiel
            "kauftext": texte[0].replace("⟦Bildschirm löschen⟧", "").strip(),
            "abschied": texte[1].replace("⟦Bildschirm löschen⟧", "").strip(),
            "keinGold": texte[2].replace("⟦Bildschirm löschen⟧", "").strip(),
            "waren": waren,
        })
    return laeden


def lies_roh(name):
    with open(os.path.join(WURZEL, "Referenzen", "C64", name), "rb") as f:
        return f.read()


if __name__ == "__main__":
    os.makedirs(ZIEL, exist_ok=True)

    karte, kb, kh = weltkarte()
    with open(os.path.join(ZIEL, "weltkarte.bin"), "wb") as f:
        f.write(karte)
    print(f"weltkarte.bin   {kb} × {kh} Felder")

    zeilen, b, h, landfarben = kachelbild_echt("NIPPON1B.D64")
    landTag, landNacht = landfarben
    png(os.path.join(ZIEL, "kacheln.png"), b, h, zeilen)
    print(f"kacheln.png     {b} × {h}  (Kartendiskette, oben Tag, unten Nacht)")

    fest, eigen, b, h, anzahl = spritebild("man spr")
    png(os.path.join(ZIEL, "figur.png"), b, h, fest)
    png(os.path.join(ZIEL, "figur-eigen.png"), b, h, eigen)
    print(f"figur.png       {b} × {h}  ({anzahl} Sprites, multicolor)")

    # Die beiden anderen Gestalten der Spielfigur: `PONSCRDTA DAT FMS,FSS,
    # FHS` nennt die Sprite-Basen 192, 200 und 208 — Mann, Schiff, Pferd,
    # je acht Lagen. Die beiden letzten liegen in einer Datei beisammen.
    # Ihre Farbe steht in `PONSCRDTB DAT 0,SHIPCOL,STEEDCOL`: Das Schiff
    # ist braun (9), das Pferd weiss (1); beide haben also keine eigene
    # Ebene wie der Mann, dessen 0 heisst „Farbe des Spielers".
    fest, eigen, b, h, anzahl = spritebild(
        "ship_steed", festfarbe=(SCHIFFSFARBE, PFERDEFARBE))
    png(os.path.join(ZIEL, "fahrzeuge.png"), b, h, fest)
    print(f"fahrzeuge.png   {b} × {h}  ({anzahl} Sprites: 8 Schiff, 8 Pferd)")

    # Die vier Sondersprites der Spielfigur: `SWIMSHP` 251, `MEDISHP` 252,
    # `SLEEPSHP1` 253, `SLEEPSHP2` 254. Im Original liegen sie am oberen
    # Ende des Speichers von $FEC0 bis $FFBF; `div spr` traegt dieselben
    # vier Bloecke in derselben Reihenfolge. Sie tragen wie der Mann die
    # Farbe des Spielers, brauchen also beide Ebenen.
    fest, eigen, b, h, anzahl = spritebild("div spr")
    png(os.path.join(ZIEL, "sondersprites.png"), b, h, fest)
    png(os.path.join(ZIEL, "sondersprites-eigen.png"), b, h, eigen)
    print(f"sondersprites.png {b} × {h}  ({anzahl}: schwimmen, "
          f"meditieren, schlafen, schlafen auf dem Schiff)")

    zeilen, b, h, symbfarben = symbolbild()
    png(os.path.join(ZIEL, "symbole.png"), b, h, zeilen)
    print(f"symbole.png     {b} × {h}  (20 Symbole, je eigene Farbe aus ICONDAT)")

    fest, eigen, b, h, anzahl = gestaltbild()
    png(os.path.join(ZIEL, "gestalten.png"), b, h, fest)
    png(os.path.join(ZIEL, "gestalten-eigen.png"), b, h, eigen)
    print(f"gestalten.png   {b} × {h}  ({anzahl} Lagen, multicolor; "
          f"{anzahl - STADTGESTALT_AB * LAGEN_JE_GESTALT} davon Stadtfassung)")

    fest, eigen, b, h, anzahl = geschossbild()
    png(os.path.join(ZIEL, "geschosse.png"), b, h, fest)
    png(os.path.join(ZIEL, "geschosse-eigen.png"), b, h, eigen)
    print(f"geschosse.png   {b} × {h}  ({anzahl} Waffensprites, "
          f"Nummern {GESCHOSS_ERSTES} bis {GESCHOSS_ERSTES + anzahl - 1})")

    zeilen, b, h, stadtfarben = kachelbild_echt("NIPPON2A.D64")
    stadtTag, stadtNacht = stadtfarben
    png(os.path.join(ZIEL, "stadtkacheln.png"), b, h, zeilen)
    print(f"stadtkacheln.png {b} × {h}  (Stadtdiskette, oben Tag, unten Nacht)")

    bilder = animationsbilder()
    gelaendeplaetze = animationsdaten("NIPPON1B.D64")
    stadtplaetze = animationsdaten("NIPPON2A.D64")

    # Je Zeichensatz ein Streifen, weil die Farbe von der Zielkachel kommt.
    for name, farben, plaetze in (("welt", landfarben, gelaendeplaetze),
                                  ("stadt", stadtfarben, stadtplaetze)):
        zeilen, b, h = animationsbild(bilder, farben, plaetze)
        png(os.path.join(ZIEL, f"animationsbilder-{name}.png"), b, h, zeilen)
        print(f"animationsbilder-{name}.png {b} × {h}  "
              f"({ANI_BILDER} Einzelbilder, Zielkachelfarben, Tag und Nacht)")

    satz = statuszeichensatz()
    zeilen, b, h = zeichenbild(satz, STATUS_ZEICHEN)
    png(os.path.join(ZIEL, "statuszeichen.png"), b, h, zeilen)
    print(f"statuszeichen.png {b} × {h}  ({STATUS_ZEICHEN} Zeichen, weiße Maske)")

    vorlage, farben = statusvorlage()
    with open(os.path.join(ZIEL, "statusfeld.json"), "w", encoding="utf-8") as f:
        json.dump({
            "zeile0": STATUS_ZEILE0, "zeilen": STATUS_ZEILEN, "spalten": 40,
            "zeichen": STATUS_ZEICHEN,
            "textZeile0": TEXT_ZEILE0, "textZeilen": TEXT_ZEILEN,
            "textSpalte0": TEXT_SPALTE0, "textSpalten": TEXT_SPALTEN,
            "vorlage": vorlage,
            "farben": farben,
            "palette": [list(C64[i]) for i in range(16)],
        }, f, ensure_ascii=False, separators=(",", ":"))
    print(f"statusfeld.json  Vorlage {STATUS_ZEILEN} × 40 ab Zeile {STATUS_ZEILE0}")

    rolle = rollenphasen()
    zeilen, b, h = rollenbild(rolle, 9)          # 9 = braun, Holzfarbe
    png(os.path.join(ZIEL, "schriftrolle.png"), b, h, zeilen)
    print(f"schriftrolle.png {b} × {h}  ({ROLLE_PHASEN} Drehphasen "
          f"zu {ROLLE_ZEICHEN} Zeichen)")

    with open(os.path.join(ZIEL, "animation.json"), "w", encoding="utf-8") as f:
        json.dump({
            "bilder": ANI_BILDER,
            "kachelPunkte": KACHEL_PUNKTE,
            # Ein Platz je Interrupt, 16 Plaetze - ein Umlauf dauert 16 Bilder.
            "plaetzeJeUmlauf": 16,
            "gelaende": gelaendeplaetze,
            "stadt": stadtplaetze,
            # Die Schriftrolle dreht sich bei jedem Zeilenvorschub um eine
            # Phase weiter (NPRINT23); NPCTR zaehlt zyklisch 0-3.
            "schriftrolle": {
                "phasen": ROLLE_PHASEN,
                "zeichen": ROLLE_ZEICHEN,
                "erstesZeichen": ROLLE_ERSTES,
            },
        }, f, ensure_ascii=False, indent=1)
    print("animation.json")

    orte, tore = ortspositionen()
    artefaktorte, spruchorte, zeitberge = fundorte()
    liste, karten = staedte()
    for i, stadt in enumerate(liste):
        if i < len(orte):
            # CPOSRAM in halben Feldern: Städte, Burgen und Schlösser
            # stehen ungerade, also zwischen ihren beiden Kacheln.
            stadt["weltSpalte"] = orte[i]["x"]
            stadt["weltZeile"] = orte[i]["y"]
    # `MECHKDTB DAT 41,13,6,10,10`: CPOSRAM hat einundvierzig Eintraege,
    # aber es gibt nur vierzig Staedte. Der letzte ist keine; er ist der
    # Schaedel, und wer ihn betritt, beendet das Spiel:
    #
    #     CITYLOAD   STX CITYNR
    #                CPX #40
    #                BCC CITYLOADF
    #                JMP ENDLOAD
    #
    # Er erscheint erst, wenn das Meditieren die drei Kartenbloecke
    # ausgewechselt hat -- vorher ist dort VOID.
    schaedel = ({"weltSpalte": orte[40]["x"],
                 "weltZeile": orte[40]["y"]}
                if len(orte) > 40 else None)
    with open(os.path.join(ZIEL, "stadtkarten.bin"), "wb") as f:
        f.write(karten)
    print(f"stadtkarten.bin {len(liste)} Städte à {STADT_KANTE}×{STADT_KANTE}")

    with open(os.path.join(ZIEL, "staedte.json"), "w", encoding="utf-8") as f:
        json.dump({
            "kante": STADT_KANTE,
            "wechselzeichen": WECHSELZEICHEN,
            "kacheln": [{"nr": i, "name": n} for i, (n, _) in enumerate(STADT_KACHELN)],
            "schaedel": schaedel,
            "staedte": liste,
            "tore": tore,
            "zeichenfarben": stadtTag,
            "nachtfarben": stadtNacht,
            "lagenJeGestalt": LAGEN_JE_GESTALT,
            "bilderJeRichtung": 2,
            "artfarben": [list(C64[f]) for f in gegnerfarben()],
            # `WSPRLOAD` lädt in der Stadt `enemy 3a` nach $E000: Die
            # Gestalten 8 bis 11 sehen dort anders aus. Im Bild liegen sie
            # als Gestalt 16 bis 19.
            "stadtgestaltAb": STADTBLOCK_AB,
            "stadtgestaltZahl": STADTBLOCK_ZAHL,
            "stadtgestaltVersatz": STADTGESTALT_AB,
        }, f, ensure_ascii=False, indent=1)
    print(f"staedte.json    {sum(len(s['personen']) for s in liste)} Personen")

    zeilen, b, h = portraetbild()
    png(os.path.join(ZIEL, "ausruestung.png"), b, h, zeilen)
    print(f"ausruestung.png {b} × {h}  (5 Ansichten, Versatz {portraetversatz()})")

    zeilen, b, h = waffenbild()
    png(os.path.join(ZIEL, "waffen.png"), b, h, zeilen)
    print(f"waffen.png      {b} × {h}  (16 Waffen + 3 Fortsetzungen)")

    with open(os.path.join(ZIEL, "kampf.json"), "w", encoding="utf-8") as f:
        json.dump(kampfdaten(), f, ensure_ascii=False, indent=1)
    print("kampf.json      20 Waffen, 9 Rüstungen, 32 Gegner")

    with open(os.path.join(ZIEL, "welt.json"), "w", encoding="utf-8") as f:
        json.dump({
            "breite": kb, "hoehe": kh,
            "kachelPunkte": KACHEL_PUNKTE,
            "kacheln": [{"nr": i, "name": n} for i, (n, _) in enumerate(KACHELN)],
            "zeichenfarben": landTag,
            "nachtfarben": landNacht,
            "hintergrund": [0, 0, 0],
            "bitUnpassierbar": 64,
            "bitVerdeckend": 128,
            # ZSKOLDAT: welche Wirkung das Feld auf den Wanderer hat.
            "wirkungsklassen": zs_tabelle(LANDDISKETTE, ZSKOLDAT),
            # ZSCASTDAT: was `TSURANUKU` kostet, um hier hindurchzugehen.
            # 255 bedeutet "niemals" -- CALCABI schlaegt dabei immer fehl.
            "durchdringung": zs_tabelle(LANDDISKETTE, ZSCASTDAT),
            # ARTPOS, SPELLPOS und DPOSRAM -- die Orte, an denen `SEARCHEXE`
            # etwas findet. Sie stehen im Editor, nicht auf einer Spieldiskette.
            "artefaktorte": artefaktorte,
            "spruchorte": spruchorte,
            "zeitberge": zeitberge,
            # GPOSRAM: die dreizehn Tore der Weltkarte. Wer mit einem
            # Torsymbol darauf drueckt, landet in der Stadt, die
            # TELFLDDAT an derselben Stelle nennt -- und altert dabei
            # null bis sieben Jahre (TELFAGE).
            # Alle dreizehn stehen auf einer ungeraden Halbspalte.
            "tore": [{"spalte": t["x"], "zeile": t["y"]}
                     for t in tore],
            # TELFLDDAT aus NIPPON.asm: wohin jedes Tor fuehrt.
            "torziele": [34, 19, 0, 33, 25, 18, 29, 14, 31, 11, 36, 32, 21],
            # Die sechzehn Raetsel -- der einzige Weg, die Hoechstwerte
            # des Charakters zu steigern (SHOP14).
            "raetsel": raetsel(),
            "symbole": SYMBOLNAMEN,
            # ARMCOLDTB aus PROCS.asm: Farbe der Spielfigur je Rüstung
            "figurfarben": [list(C64[f]) for f in (11, 9, 2, 12, 11, 9, 2, 12, 10)],
            # Rüstung → Ansichtsgruppe: (Rüstung & 3), ohne Rüstung die fünfte
            "ansichtBreite": 24,
            "ansichtHoehe": PORTRAET_HOEHE,
            # Wo die Ausrüstungsfigur steht und wo ihre Waffe liegt — beides
            # aus dem Schattensatz V2 der Programmdatei, siehe E-019.
            "figurX": spritesatz()[PORTRAET_SPRITES[0]]["x"],
            "figurY": spritesatz()[PORTRAET_SPRITES[0]]["y"],
            "waffenlage": waffenlage(),
            # Startwerte aus Editor1a/chardat.beginner, siehe Zustaende.md
            "start": startcharakter(),
            # Die zwoelf Monate sind die Tierkreiszeichen. `ICN15BTXT` in
            # TEXTE.asm fuehrt sie im **Plural** und mit je ein bis zwei
            # Leerzeichen davor — das ist die von Hand gesetzte Zentrierung
            # der Zeile, die `ICON15` hinter "     " schreibt. Sie gehoert
            # zum Eintrag und bleibt deshalb erhalten.
            "monatsnamen": [" RATTEN", " OCHSEN", "  TIGER", "  HASEN",
                            " DRACHEN", "SCHLANGEN", " PFERDE", " ZIEGEN",
                            "  AFFEN", "  HÄHNE", "  HUNDE", " KEILER"],
        }, f, ensure_ascii=False, indent=1)
    print("welt.json")

    laeden = haendler()
    with open(os.path.join(ZIEL, "haendler.json"), "w", encoding="utf-8") as f:
        json.dump({"laeden": laeden}, f, ensure_ascii=False, indent=1)
    print(f"haendler.json   16 Laeden, "
          f"{sum(len(l['waren']) for l in laeden)} Waren")

    # Die Händlerbilder: erst die Farbtabelle an den Autoren-Screenshots
    # prüfen, dann die feste Kulisse und je Laden das 64 x 64 große Bild.
    geprueft = pruefe_kulissenfarben()
    zeilen, b, h = kulissenbild()
    png(os.path.join(ZIEL, "ladeninneres.png"), b, h, zeilen)
    print(f"ladeninneres.png {b} × {h}  ({geprueft} Kulissenzeichen "
          "an den Autorenbildern belegt)")

    import stadttexte as _st
    disk = lies_roh("NIPPON2A.D64")
    os.makedirs(os.path.join(ZIEL, "laeden"), exist_ok=True)
    gemalt = 0
    for typ in range(16):
        roh = b"".join(_st.lies_block(disk, HAENDLERBLOCK + typ * HAENDLERBLOECKE + i)
                       for i in range(HAENDLERBLOECKE))
        png(os.path.join(ZIEL, "laeden", f"{typ:02d}.png"), 64, 64, haendlerbild(roh))
        png(os.path.join(ZIEL, "laeden", f"{typ:02d}-kopf.png"), 320, 8,
            haendlerkopf(roh))
        gemalt += 1
    print(f"laeden/*.png     {gemalt} Händlerbilder, je 64 × 64, "
          f"Bildfeld Zeile {BILD_ZEILE} Spalte {BILD_SPALTE}")
