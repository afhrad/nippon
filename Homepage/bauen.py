#!/usr/bin/env python3
"""Baut die Webseite von Nippon als statische Seiten.

    python3 Homepage/bauen.py [--ohne-spiel] [--ohne-karte] [ziel]

Die alte Seite lief unter Grav, also unter PHP. Hier wird stattdessen
einmal gebaut, und heraus kommt ein Ordner mit HTML, CSS, Bildern und
dem Spiel — mehr braucht kein Webserver.

Woher die Inhalte kommen:

* `Homepage/quelle/seiten/inhalt.json` — die Texte der alten Seite,
  einmalig mit `werkzeuge/sammeln.py` herausgeholt.
* `Spiel/public/daten/` — alles, was Spieldaten sind. Die Grav-Seiten
  führten dieselben Angaben als Abschrift, aber Abschriften veralten;
  diese Dateien entstehen unmittelbar aus den Disketten.
* `Homepage/quelle/bilder/karte/` — die Kachelpyramide, erzeugt von
  `werkzeuge/karte.py`.
* `Spiel/dist/` — das gebaute Spiel, eingebettet als eigene Seite.

Ohne fremde Bibliotheken: die Vorlagen sind Python-Zeichenketten, und
der Markdown-Wandler kann genau so viel, wie die Texte verlangen.
"""

import html
import functools
import json
import os
import re
import shutil
import subprocess
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(HIER)
QUELLE = os.path.join(HIER, "quelle")
SPIEL = os.path.join(WURZEL, "Spiel")
DATEN = os.path.join(SPIEL, "public", "daten")

def leaflet(tiefe=0):
    """Leaflet einbinden — aus dem eigenen Haus.

    Bis Sitzung 23 kam es von `unpkg.com`. Das hieß: Bei jedem Aufruf
    einer der achtzig Kartenseiten ging die Adresse des Besuchers an
    einen fremden Server, ohne daß es irgendwo stand und ohne daß es
    nötig gewesen wäre. Jetzt liegt es unter `leaflet/` neben der
    Seite; woher es stammt und wie es geprüft wurde, steht in
    `quelle/leaflet/WOHER.md`.
    """
    hoch = "../" * tiefe
    return (f'<link rel="stylesheet" href="{hoch}leaflet/leaflet.css">\n'
            f'<script src="{hoch}leaflet/leaflet.js"></script>\n')

#: Oben im Kopf stehen nur die Hauptbereiche — wie auf der alten
#: Seite, wo das Verzeichnis der Sammlungen in der Leiste rechts
#: steht und nicht in der Kopfzeile.
NAVIGATION = [
    ("index.html", "Willkommen"),
    ("spielen.html", "Spielen"),
    ("galerie.html", "Galerie"),
    ("texte.html", "Texte"),
    ("gaestebuch.html", "Gästebuch"),
    ("karte.html", "Karten"),
]

#: Die Leiste rechts: alles, was das Museum an Listen führt.
LEISTE = [
    ("index.html", "Home"),
    ("staedte.html", "Städte"),
    ("personen.html", "Personen"),
    ("haendler.html", "Händler"),
    ("sprueche.html", "Zauber"),
    ("raetsel.html", "Rätsel"),
    ("gegner.html", "Gegner"),
    ("ausruestung.html", "Ausrüstung"),
    ("karte.html", "Karten"),
    ("teleporter.html", "Teleporter"),
    ("klaenge.html", "Sounds"),
    ("analyse.html", "Analyse"),
    ("gaestebuch.html", "Gästebuch"),
]


def leiste_bauen(aktiv, tiefe=0):
    """Das Verzeichnis rechts, wie es die alte Seite auch hatte."""
    hoch = "../" * tiefe
    eintraege = "".join(
        f'<li><a href="{hoch}{datei}"'
        f'{" class=\'hier\'" if datei == aktiv else ""}>{name}</a></li>'
        for datei, name in LEISTE)
    return f"<h2>Navigation</h2><ul>{eintraege}</ul>"


# ---------------------------------------------------------------- Markdown

def fassung():
    """Eine Kennzahl, die sich mit Stil, Skripten und Markern ändert.

    Ohne sie hält der Browser seine alten Dateien fest, und wer die
    Seite schon einmal besucht hat, sieht eine neue Fassung im alten
    Gewand — mit allem, was dann verrutscht oder ins Leere zeigt. Die
    Zahl ist die letzte Änderung an einer dieser Dateien.
    """
    zeiten = [0]
    for ordner in ("stil", "skript"):
        weg = os.path.join(QUELLE, ordner)
        if not os.path.isdir(weg):
            continue
        for name in os.listdir(weg):
            try:
                zeiten.append(os.path.getmtime(os.path.join(weg, name)))
            except OSError:
                pass
    # Die Marker der Weltkarte gehören dazu: ändert sich eine
    # Kennung, zeigen die Verweise sonst weiter ins Leere.
    try:
        zeiten.append(os.path.getmtime(
            os.path.join(QUELLE, "bilder", "karte", "marker.json")))
    except OSError:
        pass
    return int(max(zeiten))


#: Hier liegen die Seitentexte, einer je Datei, von Hand zu pflegen.
#: `Homepage/werkzeuge/texte.py` legt sie an.
TEXTORDNER = os.path.join(QUELLE, "texte")

#: HTML-Kommentare — in den Textdateien steht oben eine kurze
#: Anleitung, die nicht auf die Seite gehört.
_KOMMENTAR = re.compile(r"<!--.*?-->", re.S)


def seitentext(pfad, rueckfall=""):
    """Der Text einer Seite, aus `quelle/texte/<pfad>.md`.

    Fehlt die Datei, gilt der Text aus den Grav-Daten — so geht
    nichts verloren, wenn eine neue Seite hinzukommt. Eine **leere**
    Datei ist dagegen eine Entscheidung: die Seite bleibt ohne Text.
    """
    ganz = os.path.join(TEXTORDNER, pfad)
    if not os.path.exists(ganz):
        return rueckfall
    with open(ganz, encoding="utf-8") as f:
        return _KOMMENTAR.sub("", f.read()).strip()


#: Platzhalter in einem Seitentext: {{name}}.
_PLATZHALTER = re.compile(r"\{\{\s*([a-z]+)\s*\}\}")


def mit_platzhaltern(text, teile, bilder="", tiefe=0, vorspann=True):
    """Markdown mit eingesetzten Platzhaltern wie `{{karte}}`.

    So bestimmt die Textdatei auch, **wo** auf der Seite die Karte,
    das Spielfenster oder die Kacheln stehen — und ob überhaupt. Der
    Platzhalter steht in seiner eigenen Zeile und wird nach dem
    Wandeln eingesetzt, damit der Wandler ihn nicht als Absatz
    verpackt.
    """
    marken = {}

    def merken(treffer):
        name = treffer.group(1)
        if name not in teile:
            return ""
        marke = f"@@{name}@@"
        marken[marke] = teile[name]
        return marke

    ergebnis = markdown(_PLATZHALTER.sub(merken, text), bilder, tiefe,
                        vorspann=vorspann)
    for marke, stueck in marken.items():
        ergebnis = ergebnis.replace(f"<p>{marke}</p>", stueck)
        ergebnis = ergebnis.replace(marke, stueck)
    return ergebnis


#: Die Befehle des 6502 — alles, was in unserem Assembler vorkommt.
BEFEHLE_6502 = {
    "ADC", "AND", "ASL", "BCC", "BCS", "BEQ", "BIT", "BMI", "BNE", "BPL",
    "BRK", "BVC", "BVS", "CLC", "CLD", "CLI", "CLV", "CMP", "CPX", "CPY",
    "DEC", "DEX", "DEY", "EOR", "INC", "INX", "INY", "JMP", "JSR", "LDA",
    "LDX", "LDY", "LSR", "NOP", "ORA", "PHA", "PHP", "PLA", "PLP", "ROL",
    "ROR", "RTI", "RTS", "SBC", "SEC", "SED", "SEI", "STA", "STX", "STY",
    "TAX", "TAY", "TSX", "TXA", "TXS", "TYA",
}

#: Was der Assembler von 1986 sonst noch kennt.
LENKWORTE = {"DAT", "EQU", "ORG", "BYT", "WOR", "TEX", "DEF", "END"}


def assembler_faerben(zeile):
    """Eine Zeile 6502-Assembler einfärben, ohne Fremdbibliothek.

    Drei Dinge sind zu unterscheiden und reichen zum Lesen: das Label
    am Zeilenanfang, der Befehl, und der Kommentar hinter dem
    Semikolon. Alles andere — Adressen, Werte, Register — bleibt, wie
    es ist; mehr Farbe macht den Quelltext nicht klarer.
    """
    kommentar = ""
    stelle = zeile.find(";")
    if stelle >= 0:
        zeile, kommentar = zeile[:stelle], zeile[stelle:]
    stuecke = []
    for i, wort in enumerate(re.split(r"(\s+)", zeile)):
        if not wort.strip():
            stuecke.append(wort)
            continue
        gross = wort.upper()
        if gross in BEFEHLE_6502:
            stuecke.append(f'<b class="befehl">{html.escape(wort)}</b>')
        elif gross in LENKWORTE:
            stuecke.append(f'<b class="lenkwort">{html.escape(wort)}</b>')
        elif i == 0 and re.match(r"^[A-Za-z_][\w]*$", wort):
            # Nicht `marke`: so heißt die Wortmarke im Seitenkopf,
            # und deren Regel versteckt ihren Text (`text-indent`).
            stuecke.append(
                f'<b class="sprungmarke">{html.escape(wort)}</b>')
        else:
            stuecke.append(html.escape(wort))
    aus = "".join(stuecke)
    if kommentar:
        aus += f'<i class="bemerkung">{html.escape(kommentar)}</i>'
    return aus


def codeblock(zeilen, art):
    """Ein Block in ``` Zäunen. Assembler wird eingefärbt."""
    # Gemeinsame Einrückung weg: In der Doku stehen Blöcke oft
    # eingerückt unter einem Listenpunkt.
    echte = [z for z in zeilen if z.strip()]
    tief = min((len(z) - len(z.lstrip()) for z in echte), default=0)
    zeilen = [z[tief:] if len(z) >= tief else z for z in zeilen]
    while zeilen and not zeilen[0].strip():
        zeilen.pop(0)
    while zeilen and not zeilen[-1].strip():
        zeilen.pop()
    if art == "asm":
        rumpf = "\n".join(assembler_faerben(z) for z in zeilen)
    else:
        rumpf = html.escape("\n".join(zeilen))
    kennung = f' class="sprache-{art}"' if art else ""
    return f'<pre{kennung}><code>{rumpf}</code></pre>'


#: Eine Zeile, die nichts als Bildverweise trägt.
NUR_BILDER = re.compile(r"^\s*(?:!\[[^\]]*\]\([^)]*\)\s*)+$")


def markdown(text, bilder="", tiefe=0, vorspann=False):
    """So viel Markdown, wie in den Texten vorkommt.

    Überschriften, Absätze, Listen (mit Strich und mit Zahl), Links,
    Bilder, fett, kursiv, Tabellen mit | Strichen |, Blockquotes,
    Trennlinien und Codeblöcke in ``` Zäunen.

    `bilder` ist der Ordner, in dem die Bilder dieser Seite liegen:
    Grav schrieb sie als bloßen Dateinamen neben die Seite, bei uns
    liegen sie gesammelt unter `bilder/`.

    Mit `vorspann` bekommt der erste Absatz die Klasse `vorspann` und
    wird größer gesetzt — so läßt sich auch der Anriß einer Seite in
    der Textdatei schreiben.
    """
    aus, liste, absatz, tabelle = [], None, [], []
    listenzeile = ""
    zitat, code, codeart = [], None, ""

    def zitat_schliessen():
        """Ein Blockquote — in der Analyse der Ort für Einschränkungen."""
        nonlocal zitat
        if zitat:
            aus.append("<blockquote>"
                       + markdown("\n".join(zitat), bilder, tiefe)
                       + "</blockquote>")
            zitat = []

    def absatz_schliessen():
        nonlocal absatz
        if absatz:
            aus.append(f"<p>{inline(' '.join(absatz))}</p>")
            absatz = []

    def liste_schliessen():
        """`liste` hält die Art der offenen Liste: `ul` oder `ol`."""
        nonlocal liste
        if liste:
            aus.append(f"</{liste}>")
            liste = None

    def alles_schliessen():
        absatz_schliessen()
        liste_schliessen()
        tabelle_schliessen()
        zitat_schliessen()

    def tabelle_schliessen():
        """Eine Tabelle aus Zeilen der Form | a | b |.

        Die zweite Zeile einer Markdown-Tabelle trennt nur Kopf von
        Rumpf (|---|---|) und wird übersprungen; sie sagt uns aber,
        daß die erste eine Kopfzeile war.
        """
        nonlocal tabelle
        if not tabelle:
            return
        mit_kopf = (len(tabelle) > 1
                    and all(set(z) <= set("-: ") and "-" in z
                            for z in tabelle[1]))
        zeilen = []
        for i, felder in enumerate(tabelle):
            if mit_kopf and i == 1:
                continue
            art = "th" if (mit_kopf and i == 0) else "td"
            zeilen.append("<tr>" + "".join(
                f"<{art}>{inline(f.strip())}</{art}>" for f in felder)
                + "</tr>")
        aus.append("<table>" + "".join(zeilen) + "</table>")
        tabelle = []

    for zeile in text.split("\n"):
        roh = zeile.rstrip()
        # Im Codeblock gilt nichts von alledem — die Zeile steht, wie
        # sie dasteht, Leerzeichen und Doppelkreuze eingeschlossen.
        if code is not None:
            if roh.strip().startswith("```"):
                aus.append(codeblock(code, codeart))
                code, codeart = None, ""
            else:
                code.append(zeile)
            continue
        z = re.match(r"^\s*```\s*([\w+-]*)\s*$", roh)
        if z:
            alles_schliessen()
            code, codeart = [], z.group(1)
            continue
        if not roh.strip():
            alles_schliessen()
            continue
        # Blockquote: sammeln und am Stück wandeln, damit darin
        # Absätze, Listen und Tabellen weiter gelten.
        q = re.match(r"^>\s?(.*)$", roh)
        if q:
            absatz_schliessen()
            liste_schliessen()
            tabelle_schliessen()
            zitat.append(q.group(1))
            continue
        zitat_schliessen()
        if roh.strip().startswith("|") and roh.strip().endswith("|"):
            absatz_schliessen()
            liste_schliessen()
            tabelle.append(roh.strip().strip("|").split("|"))
            continue
        tabelle_schliessen()
        if re.match(r"^\s*(-{3,}|\*{3,}|_{3,})\s*$", roh):
            absatz_schliessen()
            liste_schliessen()
            aus.append("<hr>")
            continue
        k = re.match(r"^(#{1,6})\s+(.*)$", roh)
        if k:
            absatz_schliessen()
            liste_schliessen()
            stufe = min(len(k.group(1)) + 1, 6)  # h1 bleibt dem Titel
            aus.append(f"<h{stufe}>{inline(k.group(2))}</h{stufe}>")
            continue
        p = re.match(r"^\s*[*-]\s+(.*)$", roh)
        n = re.match(r"^\s*\d+[.)]\s+(.*)$", roh)
        if p or n:
            art = "ul" if p else "ol"
            absatz_schliessen()
            if liste != art:
                liste_schliessen()
                aus.append(f"<{art}>")
                liste = art
            listenzeile = (p or n).group(1)
            aus.append(f"<li>{inline(listenzeile)}</li>")
            continue
        # Eine eingerückte Folgezeile gehört zum letzten Listenpunkt.
        #
        # Gerendert wird der Punkt dabei neu, aus dem gesammelten
        # Rohtext. Hängte man nur das gerenderte Stück an, zerfiele
        # alles, was über den Zeilenumbruch reicht: Bei `**fett über
        # zwei Zeilen**` fände keine Hälfte ihr Gegenstück, und die
        # Sternchen blieben im Text stehen.
        if liste and re.match(r"^\s{2,}\S", zeile) and aus[-1].endswith("</li>"):
            listenzeile = f"{listenzeile} {roh.strip()}"
            aus[-1] = f"<li>{inline(listenzeile)}</li>"
            continue
        liste_schliessen()
        # Eine Zeile, auf der nichts als Bilder steht, bildet einen
        # eigenen Absatz.
        #
        # Markdown faßt sonst aufeinanderfolgende Zeilen zu einem
        # Absatz zusammen, und drei Bilder untereinander stünden im
        # Browser nebeneinander. Die Zeilen pauschal umzubrechen wäre
        # der falsche Weg: Fast alle Texte hier sind auf etwa sechzig
        # Zeichen umbrochen, und aus jedem dieser Umbrüche ein <br>
        # zu machen, zerrisse jeden Fließtext.
        #
        # Wer Bilder nebeneinander will, schreibt sie weiter in eine
        # Zeile — diese Regel greift nur über ganze Zeilen.
        if NUR_BILDER.match(roh):
            absatz_schliessen()
            aus.append(f"<p>{inline(roh.strip())}</p>")
            continue
        absatz.append(roh.strip())
    if code is not None:
        aus.append(codeblock(code, codeart))
    alles_schliessen()
    # Der erste Absatz wird zum Anriß der Seite.
    if vorspann:
        for i, stueck in enumerate(aus):
            if stueck.startswith("<p>"):
                aus[i] = '<p class="vorspann">' + stueck[3:]
                break
    ergebnis = "\n".join(aus)
    hoch = "../" * tiefe
    # Erst die Bilder mit alter, absoluter Adresse; was danach noch
    # ohne Pfad dasteht, lag in Grav neben seiner Seite.
    for alt, neu in ALTE_BILDPFADE:
        ergebnis = ergebnis.replace(f'<img src="{alt}', f'<img src="{hoch}{neu}')
    # Was jetzt noch ohne Pfad dasteht, ist ein bloßer Dateiname:
    # erst im Ordner der Seite suchen, dann unter `bilder/eigene/`.
    kurz = bilder[len("bilder/"):] if bilder.startswith("bilder/") else bilder
    ergebnis = re.sub(
        r'<img src="(?!\.\./|/|https?:|bilder/)([^"]+)"',
        lambda m: f'<img src="{hoch}{bildpfad(m.group(1), kurz)}"',
        ergebnis)
    return ergebnis


#: Zeichen, die unmittelbar an Inline-Code stoßen dürfen. Dort
#: fällt dessen Polsterung weg, damit kein Abstand entsteht, den
#: niemand getippt hat.
ENG_DAVOR = "([„»/"
ENG_DANACH = ",.;:!?)]“«/"


def inline(t):
    """Bilder, Links, fett, kursiv, Code — alles andere wird entschärft.

    **Was in Backticks steht, bleibt stehen.** Sonst würde ein
    Beispiel über Markdown — `[…](Kampfsystem.md)` etwa — selbst
    zum Verweis und zeigte damit etwas anderes, als es erklärt.
    Darum wird Code erst beiseitegelegt und zuletzt eingesetzt.
    """
    t = html.escape(t, quote=False)
    beiseite = []

    def merken(treffer):
        beiseite.append(treffer.group(1))
        return f"\x00{len(beiseite) - 1}\x00"

    t = re.sub(r"`([^`]+)`", merken, t)
    # Bilder vor Links, sonst frißt der Linkausdruck das Ausrufezeichen
    # nicht mit. Grav hängte Anweisungen wie `?resize=,210` an den
    # Dateinamen; die fallen hier weg.
    t = re.sub(r"!\[([^\]]*)\]\(([^)?]+)(?:\?[^)]*)?\)",
               lambda m: f'<img src="{m.group(2)}" alt="{m.group(1)}"'
                         f' loading="lazy">', t)
    t = re.sub(r"\[([^\]]+)\]\(([^)]+)\)",
               lambda m: f'<a href="{pfad_umbiegen(m.group(2))}">'
                         f'{m.group(1)}</a>', t)
    t = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"(?<![*\w])\*([^*]+)\*(?!\w)", r"<em>\1</em>", t)
    def code_einsetzen(treffer):
        """Code einsetzen — und die Polsterung dort wegnehmen, wo
        unmittelbar ein Satzzeichen anstößt.

        `code` trägt links und rechts fünf Punkte Luft. Steht
        dahinter ein Komma, sieht das aus wie ein getipptes
        Leerzeichen: »…und `OPFER` , wobei«. In der Quelle steht
        keines; es ist allein die Polsterung.
        """
        stueck = beiseite[int(treffer.group(1))]
        davor = treffer.string[treffer.start() - 1:treffer.start()]
        danach = treffer.string[treffer.end():treffer.end() + 1]
        klassen = []
        if davor and davor in ENG_DAVOR:
            klassen.append("eng-links")
        if danach and danach in ENG_DANACH:
            klassen.append("eng-rechts")
        kennung = f' class="{" ".join(klassen)}"' if klassen else ""
        return f"<code{kennung}>{stueck}</code>"

    return re.sub(r"\x00(\d+)\x00", code_einsetzen, t)


#: Das Handbuch verweist auf die Symbole unter einer Adresse, die es
#: auf der neuen Seite nicht gibt. Dieselben Dateien liegen bei uns
#: in `Referenzen/sprites/` und werden nach `bilder/sprites/` kopiert.
ALTE_BILDPFADE = [
    ("/assets/nipponimages/sprites/", "bilder/sprites/"),
    ("/assets/nipponimages/", "bilder/"),
    ("/images/", "bilder/"),
]

#: Wie die alten Grav-Adressen auf die neuen Dateien zeigen.
UMLEITUNG = {
    "/mappings": "karte.html", "/towns": "staedte.html",
    "/personen": "personen.html", "/spells": "sprueche.html",
    "/merchants": "haendler.html", "/riddles": "raetsel.html",
    "/teleporters": "teleporter.html", "/sounds": "klaenge.html",
    "/gallery": "galerie.html", "/story": "texte.html",
    "/source": "analyse.html", "/home": "index.html",
}


def pfad_umbiegen(ziel):
    """Aus einer Grav-Adresse die Datei machen, die es jetzt gibt."""
    if ziel.startswith(("http://", "https://", "#", "mailto:")):
        return ziel
    sauber = "/" + ziel.strip("/")
    if sauber in UMLEITUNG:
        return UMLEITUNG[sauber]
    for alt, neu in UMLEITUNG.items():
        if sauber.startswith(alt + "/"):
            rest = sauber[len(alt) + 1:]
            return f"{neu[:-5]}/{rest}.html"
    return ziel


# ---------------------------------------------------------------- Vorlagen

#: Die Farbe des Logos — Laschenfarbe auf Android, Leiste auf iOS.
GRUNDFARBE = "#E42A36"


def symbolzeilen(hoch):
    """Das Zeichen der Seite, für jeden Browser und jedes System.

    `werkzeuge/favicon.py` erzeugt die Dateien aus `Logo.svg`. Die
    Reihenfolge ist Absicht: Browser, die SVG können, nehmen die
    erste Zeile und haben das Zeichen damit in jeder Größe scharf;
    die übrigen fallen auf die `.ico` zurück, in der 16, 32 und 48
    Punkte stecken. `apple-touch-icon` holt sich iOS für den
    Startbildschirm, das Manifest ist für Android.
    """
    return "\n".join((
        f'<link rel="icon" href="{hoch}symbole/favicon.svg" '
        f'type="image/svg+xml">',
        f'<link rel="icon" href="{hoch}favicon.ico" sizes="32x32">',
        f'<link rel="apple-touch-icon" href="{hoch}symbole/icon-180.png">',
        f'<link rel="manifest" href="{hoch}symbole/site.webmanifest">',
        f'<meta name="theme-color" content="{GRUNDFARBE}">',
    ))


def seite(titel, inhalt, aktiv="", leiste=None, kopfzusatz="", tiefe=0):
    """Das Grundgerüst jeder Seite.

    `leiste=None` heißt: das übliche Verzeichnis rechts. Ein leerer
    String läßt die Spalte weg — das braucht die Karte, die die ganze
    Breite will.
    """
    hoch = "../" * tiefe
    nav = "\n".join(
        f'        <a href="{hoch}{datei}"'
        f'{" class=\'hier\'" if datei == aktiv else ""}>{name}</a>'
        for datei, name in NAVIGATION)
    if leiste is None:
        leiste = leiste_bauen(aktiv, tiefe)
    rumpf = (f'<div class="zweispaltig"><main>{inhalt}</main>'
             f'<aside class="leiste">{leiste}</aside></div>'
             if leiste else f"<main>{inhalt}</main>")
    return f"""<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(titel)} | Nippon Museum</title>
<link rel="stylesheet" href="{hoch}stil/seite.css?v={fassung()}">
{symbolzeilen(hoch)}
{kopfzusatz}</head>
<body>
<header class="kopf">
  <div class="animation"><div class="hype_container">
    <div id="nippon_hype_container">
      <script type="text/javascript" charset="utf-8"
        src="{hoch}animation/nippon_hype_generated_script.js"></script>
    </div>
  </div></div>
  <div class="mitte">
    <a class="marke" href="{hoch}index.html">Nippon — das C64-Museum</a>
    <nav class="navigation">
{nav}
    </nav>
  </div>
</header>
<div class="inhalt"><div class="mitte">
{rumpf}
</div></div>
<footer class="fuss"><div class="mitte">
  <div>Nippon © 1986–1988 Thorsten Sommermann und Rüdiger Hoppe.
       Alle Rechte liegen bei den Autoren.</div>
  <div><a href="{hoch}impressum.html">Impressum</a> ·
       <a href="{hoch}datenschutz.html">Datenschutz</a></div>
</div></footer>
</body>
</html>
"""


def schreiben(ziel, name, text):
    pfad = os.path.join(ziel, name)
    os.makedirs(os.path.dirname(pfad), exist_ok=True)
    with open(pfad, "w", encoding="utf-8") as f:
        f.write(text)


# ---------------------------------------------------------------- Inhalte

#: Hier liegen Bilder, die nachträglich von Hand dazugekommen sind.
#: Ein Bild, das im Ordner der Seite nicht steht, wird hier gesucht —
#: so genügt in einer Textdatei der bloße Dateiname.
EIGENE_BILDER = "eigene"


def bildpfad(datei, ordner):
    """Wo ein im Text genanntes Bild liegt.

    Gesucht wird erst im Ordner der Seite, dann unter `eigene/`. So
    kann in `texte/staedte/akuji.md` schlicht `![](mein-bild.png)`
    stehen, gleich wo die Datei abgelegt wurde.
    """
    if ordner and bild_da(ordner, datei):
        return f"bilder/{ordner}/{datei}"
    if bild_da(EIGENE_BILDER, datei):
        return f"bilder/{EIGENE_BILDER}/{datei}"
    return f"bilder/{ordner}/{datei}" if ordner else datei


def bild_da(ordner, datei):
    """Gibt es diese Bilddatei im Quellverzeichnis?

    Manche Köpfe nennen Bilder, die schon in Grav fehlten — etwa
    `artifact-*.png` zu den Sprüchen oder die Kartenausschnitte einiger
    Personen. Ein leeres Bildfeld sieht besser aus als ein gebrochenes
    Bild, darum wird vor dem Einbinden nachgesehen.
    """
    if not datei or not ordner:
        return False
    return os.path.isfile(os.path.join(QUELLE, "bilder", ordner, datei))


def lies_json(pfad):
    with open(pfad, encoding="utf-8") as f:
        return json.load(f)


def inhalt_laden():
    pfad = os.path.join(QUELLE, "seiten", "inhalt.json")
    if not os.path.exists(pfad):
        sys.exit("Erst `python3 Homepage/werkzeuge/sammeln.py` laufen lassen.")
    return lies_json(pfad)


def kennung(name):
    return (name.lower().replace(" ", "-").replace("'", "")
            .replace("ä", "ae").replace("ö", "oe").replace("ü", "ue")
            .replace("ß", "ss"))


# ---------------------------------------------------------------- Seiten

def startseite(ziel, inhalt):
    """Die Kacheln, die in Grav als `sections` im Kopf standen.

    Die Symbole sind dieselben SVG wie bisher; sie werden im roten
    Kreis weiß ausgefüllt (`filter: brightness(0) invert(1)`), damit
    aus einer einfarbigen Zeichnung ein weißes Zeichen wird.
    """
    anfang = next((s for s in inhalt["seiten"] if s["kennung"] == "start"), None)
    kacheln = [kachel("spielen.html", "spiel", "Spielen",
                      "Nippon im Browser, aus dem Quelltext neu geschrieben")]
    for schluessel, teil in (anfang or {}).get("kopf", {}).get(
            "sections", {}).items():
        if not isinstance(teil, dict):
            continue
        kacheln.append(kachel(
            pfad_umbiegen(teil.get("url", "#")),
            teil.get("icon", ""),
            teil.get("title", schluessel),
            teil.get("description", "")))

    # Was nach dem Umzug von Grav dazugekommen ist und darum in
    # dessen `sections` nicht stehen kann.
    for adresse, zeichen, titel, satz in ZUSATZKACHELN:
        if os.path.exists(os.path.join(ziel, adresse)):
            kacheln.append(kachel(adresse, zeichen, titel, satz))

    text = '<h1>Willkommen</h1>' + mit_platzhaltern(
        seitentext("start.md"),
        {"kacheln": f'<div class="kacheln">{chr(10).join(kacheln)}</div>'})
    schreiben(ziel, "index.html", seite("Willkommen", text, "index.html",
                                        leiste=""))


#: Welches Symbol zu welchem Bereich gehört. Die Namen sind die der
#: SVG-Dateien aus dem alten Theme. `spiel` ist neu gezeichnet: das
#: Logo des Museums ist selbst ein roter Kreis und verschwände im
#: roten Kreis der Kachel.
SYMBOLE = {}

#: Bereiche, die es in Grav nicht gab. Die Reihenfolge ist die, in
#: der sie unten an die Kacheln der Startseite kommen.
ZUSATZKACHELN = [
    ("gegner.html", "enemies", "Gegner",
     "Zweiunddreißig Wesen, draußen und in den Städten"),
    ("ausruestung.html", "equipment", "Waffen und Rüstungen",
     "Was ein Händler führt, und was es taugt"),
    ("loesung.html", "solution", "Der Lösungsweg",
     "Sechsundsechzig Schritte, von den Autoren nachgespielt"),
    ("analyse.html", "analysis", "Die Analyse",
     "Was im Quelltext von 1986 wirklich steht"),
    ("analyse/namen.html", "names", "Die Namen",
     "Was Städte, Sprüche und Personen auf japanisch heißen"),
    ("gaestebuch.html", "guestbook", "Gästebuch",
     "Erinnerungen, Fragen und Grüße"),
]


def symbolpfad(name):
    """Der Dateiname des Symbols — meist SVG, bei `names` ein PNG.

    Ein Kanji in einen Vektorpfad zu wandeln bräuchte `potrace` oder
    `fontTools`; beides fehlt hier. Bei 42 Punkten Anzeige und 512
    Punkten Vorlage fällt das nicht auf.
    """
    for endung in (".svg", ".png"):
        if os.path.exists(os.path.join(QUELLE, "bilder", "symbole",
                                       name + endung)):
            return name + endung
    return name + ".svg"


def kachel(adresse, zeichen, titel, beschreibung):
    name = SYMBOLE.get(zeichen, zeichen)
    bild = (f'<span class="zeichen">'
            f'<img src="bilder/symbole/{symbolpfad(name)}" alt=""></span>'
            if name else '<span class="zeichen"></span>')
    return (f'<a class="kachel" href="{adresse}">{bild}<span>'
            f'<strong>{html.escape(titel)}</strong>'
            f'{html.escape(beschreibung)}</span></a>')


def kartenseite(ziel):
    kopf = leaflet()
    karte = ('<div id="karte"></div>\n'
             '<script type="module">\n'
             f'  import {{ karteAufbauen }} 'f'from "./skript/karte.js?v={fassung()}";\n'
             f'  karteAufbauen("karte", "bilder/karte", 'f'"{fassung()}");\n'
             '</script>')
    text = '<h1>Die Welt von Nippon</h1>' + mit_platzhaltern(
        seitentext("karte.md"), {"karte": karte})
    schreiben(ziel, "karte.html",
              seite("Karten", text, "karte.html", leiste="", kopfzusatz=kopf))


#: Der Knopf „Von vorn beginnen" lädt den Rahmen mit `?neu=1` neu.
#:
#: Im Rahmen hilft die Taste F5 nicht: Sie lädt die ganze Seite neu,
#: und das Spiel nimmt seinen Faden wieder auf — genau wie gewollt.
#: Wer wirklich von vorn will, braucht den Parameter, und den bekommt
#: nur das `iframe`.
NEUSTARTSKRIPT = """<script>
document.getElementById('vonvorn')?.addEventListener('click', () => {
  const rahmen = document.querySelector('.spielrahmen iframe');
  if (!rahmen) return;
  rahmen.src = 'spiel/index.html?neu=1&t=' + Date.now();
  rahmen.focus();
});
</script>"""


def spielseite(ziel, mit_spiel):
    hinweis = "" if mit_spiel else (
        "<p><strong>Das Spiel ist in dieser Fassung nicht mitgebaut.</strong> "
        "Mit <code>python3 Homepage/bauen.py</code> ohne "
        "<code>--ohne-spiel</code> kommt es dazu.</p>")
    # Der Weg ins Spiel ohne alles. Dort skaliert das Bild auf die
    # volle Fensterhöhe statt auf die achthundert Punkte des Rahmens,
    # und die Tasten gehen unmittelbar an das Spiel.
    #
    # Daneben der Weg zurück an den Anfang. Seit das Spiel ein
    # Neuladen übersteht, führt die Taste F5 nicht mehr ins
    # Hauptmenü — `?neu=1` tut es.
    allein = ('<p class="alleinspielen">'
              '<a href="spiel/index.html">Ohne Drumherum spielen</a>'
              '<span>— volles Fenster, nichts als Nippon</span>'
              '<button type="button" id="vonvorn" class="nebenbei">'
              'Von vorn beginnen</button></p>'
              if mit_spiel else "")
    rahmen = ('<div class="spielrahmen">'
              '<iframe src="spiel/index.html" title="Nippon"'
              ' allow="autoplay"></iframe></div>' + allein
              + NEUSTARTSKRIPT if mit_spiel else "")
    text = '<h1>Nippon spielen</h1>' + mit_platzhaltern(
        seitentext("spielen.md"), {"spiel": rahmen + hinweis})
    schreiben(ziel, "spielen.html",
              seite("Spielen", text, "spielen.html", leiste=""))


#: Die Analysedokumente, in der Reihenfolge, in der sie auf der
#: Übersicht stehen — nach Gruppen, nicht alphabetisch (E-030).
ANALYSE = [
    ("Wie das Spiel funktioniert", [
        ("Bedienung", "Bedienung.md",
         "Die Steuerung des Originals, die zwanzig Befehlssymbole und "
         "die Werte, die einen Charakter ausmachen"),
        ("Kampfsystem", "Kampfsystem.md",
         "Trefferformeln, Waffen- und Gegnertabellen — wer wen wie oft "
         "trifft, und was das kostet"),
        ("Magiesystem", "Magiesystem.md",
         "Die zehn Sprüche, die Artefakte, die Zeit und das Altern"),
        ("Zustände", "Zustaende.md",
         "Hunger, Müdigkeit, Krankheit und Flüche — und womit der Held "
         "anfängt"),
        ("Handel", "Handel.md",
         "Die vierzehn Händler, ihre Preise und Dienste, und die "
         "Lebenszeit als zweite Währung"),
        ("Gegnerverhalten", "Gegnerverhalten.md",
         "Wer wo erscheint, wie oft, und wie er sich dann verhält"),
        ("Gespräche", "Gespraeche.md",
         "Die sieben Tonfälle und was in den Personendaten einer Stadt "
         "steht"),
        ("Rätselsystem", "Raetselsystem.md",
         "Die Rätsel als das, was den Fortschritt wirklich bestimmt"),
        ("Klänge", "Klaenge.md",
         "Die vierzehn Klänge, der SID und das Meeresrauschen"),
    ]),
    ("Was in den Dateien steht", [
        ("Originalanalyse", "Originalanalyse.md",
         "Befunde aus den Disketten, dem Quelltext und dem "
         "Begleitmaterial — das Hauptbuch des Projekts"),
        ("Datenformate", "Datenformate.md",
         "Entschlüsselte Dateiformate und Kacheltabellen, Byte für Byte"),
        ("Die Namen", "Namen.md",
         "Städte, Sprüche, Tore und Personen gegen das Japanische "
         "geprüft — was die Wörter wirklich heißen"),
    ]),
    ("Wie wir dabei vorgehen", [
        ("Projektziele", "Projektziele.md",
         "Was vom Original erhalten bleibt und was modernisiert werden "
         "darf"),
        ("Entscheidungen", "Entscheidungen.md",
         "Jede Festlegung mit ihrer Begründung, von E-001 an "
         "durchnumeriert"),
        ("Offene Fragen", "Offene-Fragen.md",
         "Was wir über das Spiel noch nicht wissen"),
        ("Werkzeuge", "Werkzeuge.md",
         "Die Python-Werkzeuge, mit denen die Originaldaten gelesen "
         "werden"),
    ]),
]


#: Die Marken, mit denen die Analyse ihren eigenen Stand verzeichnet.
#:
#: Sie sind kein Schmuck, sondern das Wichtigste an diesen Texten:
#: Sie sagen, worauf man sich verlassen kann. Darum werden sie
#: beschriftet — und kleiner gesetzt, damit sie die Zeile nicht
#: sprengen.
MARKEN = [
    ("\u2705", "belegt", "am Quelltext belegt"),
    ("\U0001F7E1", "offen", "noch nicht am Quelltext geprüft"),
    ("\u26A0\uFE0F", "achtung", "Einschränkung oder Fallstrick"),
    ("\u26A0", "achtung", "Einschränkung oder Fallstrick"),
    ("\u2753", "unbekannt", "unbekannt"),
    ("\u274C", "nein", "nicht vorhanden"),
]


def marken_setzen(roh):
    """Die Standmarken beschriften. Läuft nach dem Wandeln.

    In den Tabellen sind `?` und `✗` Werte einer Spalte, nicht
    Marken am Satz — beschriftet werden sie trotzdem, denn auch dort
    sagen sie dasselbe.
    """
    for zeichen, art, was in MARKEN:
        roh = roh.replace(zeichen, f'<span class="stand s-{art}" '
                                   f'title="{was}">{zeichen}</span>')
    return roh


def anker(titel):
    """Eine Sprungmarke im Stil von GitHub.

    Die Dokumente verweisen untereinander auf Anker, die GitHub aus
    den Überschriften bildet — `#e-021--speichern-und-laden`. Damit
    diese Verweise auch hier treffen, wird genauso gerechnet:
    kleingeschrieben, Satzzeichen weg, Leerzeichen zu Strichen.
    """
    t = re.sub(r"<[^>]+>", "", titel).lower()
    t = t.replace("ä", "ä").replace(" ", "-")
    t = re.sub(r"[^\w\-]", "", t, flags=re.UNICODE)
    return t


def analyse_verweise(text, bekannt):
    """Verweise zwischen den Dokumenten auf die Seiten umbiegen.

    Was es auf der Seite gibt, wird verlinkt. Was es nicht gibt —
    Quelltext, Referenzen, das Gesprächslog —, verliert den Link und
    bleibt als Text stehen: ein toter Verweis ist schlimmer als
    keiner.

    **Code bleibt unangetastet.** In den Dokumenten stehen auch
    Beispiele *über* Markdown — `![Unterschrift](datei.png)` etwa
    erklärt, wie man ein Bild einbindet. Würde das hier umgebogen,
    erklärte das Beispiel etwas anderes als das, was es zeigt. Also
    werden Codeblöcke und Code in Backticks erst beiseitegelegt.
    """
    beiseite = []

    def merken(treffer):
        beiseite.append(treffer.group(0))
        return f"\x00{len(beiseite) - 1}\x00"

    text = re.sub(r"```.*?```|`[^`\n]*`", merken, text, flags=re.DOTALL)

    def biegen(treffer):
        bild = treffer.group(1)          # das `!` eines Bildverweises
        beschriftung, adresse = treffer.group(2), treffer.group(3)
        if adresse.startswith(("http://", "https://", "#", "mailto:")):
            return treffer.group(0)
        if bild:
            # Die Abbildungen liegen in `Dokumentation/Bilder/` und
            # kommen beim Bauen nach `bilder/analyse/`.
            return f"![{beschriftung}](../bilder/analyse/" \
                   f"{os.path.basename(adresse)})"
        pfad, _, marke = adresse.partition("#")
        datei = os.path.basename(pfad)
        if datei in bekannt:
            neu = bekannt[datei] + (f"#{marke}" if marke else "")
            return f"[{beschriftung}]({neu})"
        if not pfad and marke:
            return treffer.group(0)
        return beschriftung
    text = re.sub(r"(!?)\[([^\]\[]*)\]\(([^)\s]+)\)", biegen, text)
    return re.sub(r"\x00(\d+)\x00", lambda t: beiseite[int(t.group(1))], text)


def inhaltsverzeichnis(rumpf):
    """Die Zwischenüberschriften einer Seite als Sprungliste.

    In die Liste kommt nur die oberste Zwischenebene — `##` in der
    Quelle, was hier `h3` wird, weil `h1` dem Seitentitel gehört. Die
    Dokumente sind bis zu anderthalbtausend Zeilen lang; eine Liste
    aller Überschriften wäre selbst eine Seite. Nebenbei bekommt jede
    Überschrift ihre Sprungmarke.
    """
    punkte = []

    def marke_setzen(treffer):
        stufe, titel = treffer.group(1), treffer.group(2)
        kennung = anker(titel)
        if stufe == "3":
            punkte.append((kennung, re.sub(r"<[^>]+>", "", titel)))
        return f'<h{stufe} id="{kennung}">{titel}</h{stufe}>'

    rumpf = re.sub(r"<h([2-6])>(.*?)</h\1>", marke_setzen, rumpf,
                   flags=re.DOTALL)
    if len(punkte) < 3:
        return rumpf, ""
    eintraege = "".join(f'<li><a href="#{k}">{t}</a></li>' for k, t in punkte)
    return rumpf, (f'<nav class="aufbau" aria-label="Inhalt">'
                   f'<h2>Auf dieser Seite</h2><ul>{eintraege}</ul></nav>')


#: Das Formular des Gästebuchs.
#:
#: Die Felder `webseite`, `zeit` und `marke` sind keine Eingaben,
#: sondern Fallen und Belege: `webseite` ist der Honeypot, `zeit`
#: und `marke` das signierte Ticket gegen zu schnelles Absenden
#: (E-031). Geprüft wird alles in `gaestebuch.php` — was hier steht,
#: hält niemanden auf, der es darauf anlegt.
FORMULAR = """<form id="gaestebuchform" class="gbform" novalidate>
  <h2>Etwas hinterlassen</h2>

  <div class="feldpaar">
    <label>Name
      <input name="name" type="text" maxlength="40" required
             autocomplete="nickname">
    </label>
    <label>Woher <span class="freiwillig">freiwillig</span>
      <input name="ort" type="text" maxlength="60">
    </label>
  </div>

  <label>Mailadresse <span class="freiwillig">freiwillig, erscheint nicht</span>
    <input name="mail" type="email" maxlength="120" autocomplete="email">
  </label>

  <label>Der Eintrag
    <textarea name="text" rows="6" maxlength="2000" required></textarea>
  </label>

  <label class="frage">Auf welchem Computer lief Nippon?
    <input name="frage" type="text" maxlength="40" required
           autocomplete="off" spellcheck="false">
  </label>

  <!-- Für Menschen unsichtbar. Wer hier etwas einträgt, hat das
       Formular nicht gesehen, sondern gelesen. -->
  <div class="nureinbot" aria-hidden="true">
    <label>Webseite
      <input name="webseite" type="text" tabindex="-1" autocomplete="off">
    </label>
  </div>
  <input type="hidden" name="zeit" value="">
  <input type="hidden" name="marke" value="">

  <p class="hinweis">Jeder Eintrag wird gelesen, bevor er erscheint.
     Internetadressen sind nicht möglich.</p>

  <button type="submit">Eintragen</button>
  <p id="formularmeldung" class="formularmeldung" role="status" hidden></p>
</form>"""


def gaestebuchseite(ziel):
    """Das Gästebuch: eine statische Seite, die sich füllen läßt.

    Die Einträge holt sie beim Aufruf von `gaestebuch.php`; neue
    schickt sie dorthin. Die Seite selbst weiß von nichts und wird
    wie jede andere gebaut (E-031).
    """
    text = ('<h1>Gästebuch</h1>'
            + mit_platzhaltern(seitentext("gaestebuch.md"), {
                "formular": FORMULAR,
                "eintraege": ('<h2 id="eintragszahl">Was andere '
                              'geschrieben haben</h2>'
                              '<div id="eintraege" class="eintraege">'
                              '<p class="nocheinleer">Wird geladen …</p>'
                              '</div>'),
            }))
    kopf = f'<script src="skript/gaestebuch.js?v={fassung()}" defer></script>'
    schreiben(ziel, "gaestebuch.html",
              seite("Gästebuch", text, "gaestebuch.html", kopfzusatz=kopf))


def php_kopieren(ziel):
    """Die PHP-Dateien des Gästebuchs neben die Seite legen.

    `einstellungen.php` ist **nicht** dabei: Sie trägt zwei
    Geheimnisse, steht darum nicht im Repository und wird auf dem
    Server einmal von Hand angelegt. Nur ihre Vorlage kommt mit.

    Was in der Quelle nicht mehr steht, wird hier gelöscht. Sonst
    bleibt eine ausgemusterte Datei im Ziel liegen und geht beim
    nächsten Hochladen mit — und eine alte `freigabe.php` wäre ein
    zweiter Weg ins Gästebuch, den niemand mehr im Blick hat.
    """
    von = os.path.join(QUELLE, "php")
    if not os.path.isdir(von):
        return
    sollen = {n for n in os.listdir(von) if n.endswith(".php")}
    sollen.discard("einstellungen.php")      # darf nie mitgehen

    weg = 0
    for name in sorted(os.listdir(ziel)):
        if (name.endswith(".php") and name not in sollen
                and name != "einstellungen.php"):
            os.remove(os.path.join(ziel, name))
            weg += 1

    for name in sorted(sollen):
        shutil.copy2(os.path.join(von, name), os.path.join(ziel, name))
    print(f"  PHP: {len(sollen)} Dateien"
          + (f", {weg} ausgemusterte entfernt" if weg else ""))


def analysebilder(ziel):
    """Die Abbildungen der Dokumentation.

    Eigener Schritt, und zwar **nach** dem Kopieren von `bilder/`:
    Das räumt sein Ziel vorher leer, und ein Unterordner, der schon
    dort läge, ginge dabei verloren.
    """
    von = os.path.join(WURZEL, "Dokumentation", "Bilder")
    if not os.path.isdir(von):
        return
    n = kopieren(von, os.path.join(ziel, "bilder", "analyse"))
    print(f"  Analysebilder: {n} Dateien")


#: Welcher Abschnitt von `Namen.md` auf welche Seiten zeigt:
#: Überschrift → (Sammlung, Ordner, Spalte, Stadt dahinter?).
#:
#: Abschnittsweise, weil die Namensräume sich überschneiden: Die
#: Stadt *Hido* heißt wie eine Person, der Spruch *Kyofu* auch, das
#: Tor *Kodoku* ebenso. Eine Ersetzung über das ganze Dokument legte
#: in der Städtetabelle einen Link auf eine Person.
#:
#: Die Städtetabelle führt die Nummer in der ersten Spalte, darum
#: dort die zweite. »Waffen und Rüstungen« fehlt mit Absicht: dazu
#: gibt es nur eine Sammelseite, und zwanzig gleiche Links darauf
#: helfen niemandem.
NAMENSTEILE = {
    "## Die vierzig Städte": ("staedte", "staedte", 2, False),
    "## Die zehn Zaubersprüche": ("sprueche", "sprueche", 1, False),
    "## Die dreizehn Tore": ("teleporter", "teleporter", 1, False),
    "## Die Gegner": ("gegner", "gegner", 1, False),
    "## Die Personen": ("personen", "personen", 1, True),
}


def namensverzeichnisse(inhalt):
    """Je Sammlung: welcher Name welche Seite hat, und sein Zusatz."""
    verzeichnis = {}
    for sammlung in (inhalt or {}).get("sammlungen", []):
        verzeichnis[sammlung.get("kennung")] = {
            nackt(e.get("kopf", {}).get("name", "") or e.get("titel", "")):
                (e["kennung"], e.get("kopf", {}).get("town", ""))
            for e in sammlung.get("eintraege", [])}
    # Die Gegner stehen nicht in `inhalt.json`, sondern kommen aus
    # den Spieldaten. Jedes Wesen hat dort zwei Namen — draußen heißt
    # es *Drachen*, in der Stadt *Geisha* —, und beide führen auf
    # dieselbe Seite.
    try:
        gegner = {}
        for e in gegnerdaten():
            for wie in (e.get("name"), e.get("stadtname")):
                if wie:
                    gegner[nackt(wie)] = (e["kennung"], "")
        verzeichnis["gegner"] = gegner
    except Exception:
        verzeichnis.setdefault("gegner", {})
    return verzeichnis


def namen_verlinken(roh, verzeichnisse):
    """In `Namen.md` jeden Namen auf seine Seite zeigen lassen.

    Die Links entstehen erst hier und nicht in der Markdown-Datei:
    Dort wären es Verweise auf Seiten, die es nur im gebauten
    Verzeichnis gibt — wer das Dokument im Projekt liest, klickte
    ins Leere.
    """

    def verweis(name, eintraege, ordner):
        gefunden = eintraege.get(nackt(name))
        if not gefunden:
            return None
        return f"[{name}](../{ordner}/{gefunden[0]}.html)", gefunden[1]

    def zelle_setzen(roh_zelle, eintraege, ordner, zusatz):
        inhalt = roh_zelle.strip()
        if not inhalt:
            return None
        # Die Fettschrift kann um die ganze Zelle stehen oder um
        # jeden Namen einzeln: „**A**, **B**".
        fett = "**" in inhalt
        namen = [t.strip().strip("*").strip()
                 for t in inhalt.replace("**", "").split(",")]
        gebaut = [verweis(n, eintraege, ordner) for n in namen if n]
        if not gebaut or not all(gebaut):
            return None
        if len(gebaut) > 1:
            # Stünde hinter jedem von elf Namen noch seine Stadt,
            # bliebe von der Zeile nichts übrig.
            return ", ".join(f"**{g[0]}**" if fett else g[0]
                             for g in gebaut)
        link, ort = gebaut[0]
        if fett:
            link = f"**{link}**"
        return link + (f" *({ort})*" if zusatz and ort else "")

    aus, jetzt = [], None
    for zeile in roh.split("\n"):
        if zeile.startswith("## "):
            jetzt = NAMENSTEILE.get(zeile.strip())
        if jetzt and zeile.startswith("|"):
            sammlung, ordner, spalte, zusatz = jetzt
            zellen = zeile.split("|")
            if (len(zellen) > spalte
                    and not re.fullmatch(r"[\s:-]*", zellen[spalte])):
                gesetzt = zelle_setzen(zellen[spalte],
                                       verzeichnisse.get(sammlung, {}),
                                       ordner, zusatz)
                if gesetzt:
                    zellen[spalte] = f" {gesetzt} "
                    zeile = "|".join(zellen)
        aus.append(zeile)
    return "\n".join(aus)


def analyseseiten(ziel, inhalt=None):
    """Die Dokumente aus `Dokumentation/` als eigener Bereich.

    Gelesen wird unmittelbar aus dem Projekt — es gibt keine zweite
    Fassung, die veralten könnte (E-030).
    """
    quelle = os.path.join(WURZEL, "Dokumentation")
    if not os.path.isdir(quelle):
        print("  Analyse: Dokumentation/ fehlt")
        return
    ordner = os.path.join(ziel, "analyse")
    os.makedirs(ordner, exist_ok=True)

    verzeichnisse = namensverzeichnisse(inhalt)

    bekannt = {}
    for _gruppe, stuecke in ANALYSE:
        for titel, datei, _satz in stuecke:
            bekannt[datei] = os.path.splitext(datei)[0].lower() + ".html"

    gebaut = 0
    for _gruppe, stuecke in ANALYSE:
        for titel, datei, _satz in stuecke:
            pfad = os.path.join(quelle, datei)
            if not os.path.exists(pfad):
                continue
            with open(pfad, encoding="utf-8") as f:
                roh = f.read()
            # Die erste Überschrift wird zum Seitentitel und fällt
            # aus dem Rumpf heraus.
            kopf = re.match(r"^#\s+(.*?)\n", roh)
            ueberschrift = kopf.group(1) if kopf else titel
            if kopf:
                roh = roh[kopf.end():]
            roh = analyse_verweise(roh, bekannt)
            if datei == "Namen.md":
                roh = namen_verlinken(roh, verzeichnisse)
            rumpf = markdown(roh, "bilder/analyse", tiefe=1, vorspann=True)
            rumpf, aufbau = inhaltsverzeichnis(rumpf)
            rumpf, aufbau = marken_setzen(rumpf), marken_setzen(aufbau)
            adresse = bekannt[datei]
            text = (f'<p class="zurueckzur">'
                    f'<a href="../analyse.html">&#8592; Die Analyse</a></p>'
                    f'<h1>{html.escape(ueberschrift)}</h1>'
                    f'{aufbau}<div class="analysetext">{rumpf}</div>')
            schreiben(ziel, os.path.join("analyse", adresse),
                      seite(f"{titel} | Analyse", text, "analyse.html",
                            tiefe=1))
            gebaut += 1

    # Die Übersicht.
    gruppen = []
    for gruppe, stuecke in ANALYSE:
        karten = []
        for titel, datei, satz in stuecke:
            if datei not in bekannt:
                continue
            pfad = os.path.join(quelle, datei)
            if not os.path.exists(pfad):
                continue
            with open(pfad, encoding="utf-8") as f:
                zeilen = sum(1 for _ in f)
            karten.append(
                f'<a class="analysekarte" href="analyse/{bekannt[datei]}">'
                f'<h3>{html.escape(titel)}</h3>'
                f'<p>{html.escape(satz)}</p>'
                f'<span class="umfang">{zeilen} Zeilen</span></a>')
        if karten:
            gruppen.append(f'<h2>{html.escape(gruppe)}</h2>'
                           f'<div class="analysegitter">{"".join(karten)}</div>')
    text = ('<h1>Die Analyse</h1>'
            + mit_platzhaltern(seitentext("analyse.md"),
                               {"dokumente": "".join(gruppen)}))
    schreiben(ziel, "analyse.html",
              seite("Analyse", text, "analyse.html"))
    print(f"  Analyse: {gebaut} Dokumente")


def liste_mit_bildern(eintraege, ordner, bildschluessel, ziel_kennung):
    """Ein Gitter aus Bildkacheln — Name oben, Bild darunter."""
    stuecke = []
    for e in eintraege:
        bild = e["kopf"].get(bildschluessel, "")
        quelle = (f'<img src="bilder/{ordner}/{bild}" alt="" loading="lazy">'
                  if bild_da(ordner, bild) else "")
        stuecke.append(
            f'<a href="{ziel_kennung}/{e["kennung"]}.html">'
            f'{html.escape(e["titel"])}{quelle}</a>')
    return f'<div class="gitter">{chr(10).join(stuecke)}</div>'


def sammlungsseiten(ziel, inhalt, spielorte):
    """Je Sammlung eine Übersicht und je Eintrag eine Unterseite."""
    nach_kennung = {s["kennung"]: s for s in inhalt["sammlungen"]}
    # Welche Stadtseiten es gibt — damit eine Person nur dann auf ihre
    # Stadt verweist, wenn die Seite auch da ist.
    staedte_slugs = {e["kennung"] for e
                     in nach_kennung.get("staedte", {}).get("eintraege", [])}

    # ---- Städte, mit Region und Koordinaten aus den Spieldaten
    staedte = nach_kennung.get("staedte")
    if staedte:
        orte = stadtorte(staedte, spielorte)
        # Welche Person welche Seite hat, Stadt für Stadt — Namen wie
        # „Buddha" oder „Daimyo" gibt es in mehreren Städten.
        seiten = {}
        titel_je_seite = {}
        for e in nach_kennung.get("personen", {}).get("eintraege", []):
            kp = e["kopf"]
            stadt = nackt(kp.get("townslug") or kp.get("town", ""))
            seiten.setdefault(stadt, {})[nackt(kp.get("name", ""))] = \
                e["kennung"]
            titel_je_seite[e["kennung"]] = e["titel"]
        for e in staedte["eintraege"]:
            e["seiten_je_name"] = seiten.get(nackt(e["kennung"]),
                                             seiten.get(nackt(e["titel"]), {}))
            e["namen_je_seite"] = titel_je_seite
        # Gezeigt werden sie in der Folge des Spiels, wie bisher auch:
        # Akuji zuerst, dann Takedo. Die Seiten selbst liegen
        # alphabetisch auf der Platte, darum die eigene Ordnung.
        kaestchen = []
        for e in in_spielfolge(staedte):
            ort = orte.get(e["kennung"])
            # Die Übersicht zeigt die Umgebung, nicht den Stadtplan —
            # so hielt es die alte Seite auch.
            bild = e["kopf"].get("surrounding", "")
            vorschau = (f'<img src="bilder/towns/{bild}" alt="" loading="lazy">'
                        if bild_da("towns", bild) else "")
            unten = []
            if ort and ort.get("region"):
                unten.append(f'<span class="region">{html.escape(ort["region"])}'
                             f'</span>')
            if ort:
                unten.append(f'<span class="koordinate">'
                             f'{ort["spalte"]}/{ort["zeile"]}</span>')
            kaestchen.append(
                f'<a href="staedte/{e["kennung"]}.html">'
                f'{html.escape(e["titel"])}{vorschau}{"".join(unten)}</a>')
        text = (f'<h1>Städte</h1><p class="vorspann">'
                f'Städte waren eigenständige Karten in Nippon. '
                f'{len(staedte["eintraege"])} gibt es; unter jedem Namen steht '
                f'die Gegend und das Feld der Weltkarte, auf dem sie liegt.</p>'
                f'<div class="gitter gitter-weit">'
                f'{chr(10).join(kaestchen)}</div>')
        schreiben(ziel, "staedte.html",
                  seite("Städte", text, "staedte.html"))
        for e in staedte["eintraege"]:
            einzelne_stadt(ziel, e, orte)

    # ---- die Personen bekommen eine eigene Übersicht mit Suche
    leute = nach_kennung.get("personen")
    if leute and leute["eintraege"]:
        personenliste(ziel, leute)
        for e in leute["eintraege"]:
            personenseite(ziel, e, staedte_slugs)

    # ---- die Händler, mit Preisliste und Vorkommen
    haendler = nach_kennung.get("haendler")
    if haendler and haendler["eintraege"]:
        haendlerseiten(ziel, haendler, staedte_slugs)

    # ---- die Zaubersprüche, mit Wirkung und Fundort
    sprueche = nach_kennung.get("sprueche")
    if sprueche and sprueche["eintraege"]:
        spruchseiten(ziel, sprueche)

    # ---- die Rätsel, mit Antworten und Stadt
    raetsel = nach_kennung.get("raetsel")
    if raetsel and raetsel["eintraege"]:
        raetselseiten(ziel, raetsel, orte if staedte else {})


    # ---- das Bestiarium, aus den Kampftabellen
    gegnerseiten(ziel)

    # ---- Waffen und Rüstungen, mit Preis und Leistung
    ausruestungsseite(ziel)

    # ---- der Lösungsweg der Autoren
    loesungsseite(ziel, inhalt)

    # ---- die Teleporter, mit beiden Enden
    tele = nach_kennung.get("teleporter")
    if tele and tele["eintraege"]:
        teleporterseiten(ziel, tele, orte if staedte else {},
                         staedte_slugs)

def liste_mit_bildern(eintraege, ordner, bildschluessel, ziel_kennung):
    """Ein Gitter aus Bildkacheln — Name oben, Bild darunter."""
    stuecke = []
    for e in eintraege:
        bild = e["kopf"].get(bildschluessel, "")
        quelle = (f'<img src="bilder/{ordner}/{bild}" alt="" loading="lazy">'
                  if bild_da(ordner, bild) else "")
        stuecke.append(
            f'<a href="{ziel_kennung}/{e["kennung"]}.html">'
            f'{html.escape(e["titel"])}{quelle}</a>')
    return f'<div class="gitter">{chr(10).join(stuecke)}</div>'


def sammlungsseiten(ziel, inhalt, spielorte):
    """Je Sammlung eine Übersicht und je Eintrag eine Unterseite."""
    nach_kennung = {s["kennung"]: s for s in inhalt["sammlungen"]}
    # Welche Stadtseiten es gibt — damit eine Person nur dann auf ihre
    # Stadt verweist, wenn die Seite auch da ist.
    staedte_slugs = {e["kennung"] for e
                     in nach_kennung.get("staedte", {}).get("eintraege", [])}

    # ---- Städte, mit Region und Koordinaten aus den Spieldaten
    staedte = nach_kennung.get("staedte")
    if staedte:
        orte = stadtorte(staedte, spielorte)
        # Welche Person welche Seite hat, Stadt für Stadt — Namen wie
        # „Buddha" oder „Daimyo" gibt es in mehreren Städten.
        seiten = {}
        titel_je_seite = {}
        for e in nach_kennung.get("personen", {}).get("eintraege", []):
            kp = e["kopf"]
            stadt = nackt(kp.get("townslug") or kp.get("town", ""))
            seiten.setdefault(stadt, {})[nackt(kp.get("name", ""))] = \
                e["kennung"]
            titel_je_seite[e["kennung"]] = e["titel"]
        for e in staedte["eintraege"]:
            e["seiten_je_name"] = seiten.get(nackt(e["kennung"]),
                                             seiten.get(nackt(e["titel"]), {}))
            e["namen_je_seite"] = titel_je_seite
        # Gezeigt werden sie in der Folge des Spiels, wie bisher auch:
        # Akuji zuerst, dann Takedo. Die Seiten selbst liegen
        # alphabetisch auf der Platte, darum die eigene Ordnung.
        kaestchen = []
        for e in in_spielfolge(staedte):
            ort = orte.get(e["kennung"])
            # Die Übersicht zeigt die Umgebung, nicht den Stadtplan —
            # so hielt es die alte Seite auch.
            bild = e["kopf"].get("surrounding", "")
            vorschau = (f'<img src="bilder/towns/{bild}" alt="" loading="lazy">'
                        if bild_da("towns", bild) else "")
            unten = []
            if ort and ort.get("region"):
                unten.append(f'<span class="region">{html.escape(ort["region"])}'
                             f'</span>')
            if ort:
                unten.append(f'<span class="koordinate">'
                             f'{ort["spalte"]}/{ort["zeile"]}</span>')
            kaestchen.append(
                f'<a href="staedte/{e["kennung"]}.html">'
                f'{html.escape(e["titel"])}{vorschau}{"".join(unten)}</a>')
        text = (f'<h1>Städte</h1><p class="vorspann">'
                f'Städte waren eigenständige Karten in Nippon. '
                f'{len(staedte["eintraege"])} gibt es; unter jedem Namen steht '
                f'die Gegend und das Feld der Weltkarte, auf dem sie liegt.</p>'
                f'<div class="gitter gitter-weit">'
                f'{chr(10).join(kaestchen)}</div>')
        schreiben(ziel, "staedte.html",
                  seite("Städte", text, "staedte.html"))
        for e in staedte["eintraege"]:
            einzelne_stadt(ziel, e, orte)

    # ---- die Personen bekommen eine eigene Übersicht mit Suche
    leute = nach_kennung.get("personen")
    if leute and leute["eintraege"]:
        personenliste(ziel, leute)
        for e in leute["eintraege"]:
            personenseite(ziel, e, staedte_slugs)

    # ---- die Händler, mit Preisliste und Vorkommen
    haendler = nach_kennung.get("haendler")
    if haendler and haendler["eintraege"]:
        haendlerseiten(ziel, haendler, staedte_slugs)

    # ---- die Zaubersprüche, mit Wirkung und Fundort
    sprueche = nach_kennung.get("sprueche")
    if sprueche and sprueche["eintraege"]:
        spruchseiten(ziel, sprueche)

    # ---- die Rätsel, mit Antworten und Stadt
    raetsel = nach_kennung.get("raetsel")
    if raetsel and raetsel["eintraege"]:
        raetselseiten(ziel, raetsel, orte if staedte else {})


    # ---- das Bestiarium, aus den Kampftabellen
    gegnerseiten(ziel)

    # ---- Waffen und Rüstungen, mit Preis und Leistung
    ausruestungsseite(ziel)

    # ---- der Lösungsweg der Autoren
    loesungsseite(ziel, inhalt)

    # ---- die Teleporter, mit beiden Enden
    tele = nach_kennung.get("teleporter")
    if tele and tele["eintraege"]:
        teleporterseiten(ziel, tele, orte if staedte else {},
                         staedte_slugs)

    # ---- die übrigen Sammlungen als schlichte Listen
    for kenn, titel, bildordner, bildfeld in ():
        s = nach_kennung.get(kenn)
        if not s or not s["eintraege"]:
            continue
        eintraege = sorted(s["eintraege"], key=lambda x: x["titel"])
        if bildordner:
            liste = liste_mit_bildern(eintraege, bildordner, bildfeld, kenn)
        else:
            liste = ('<ul>' + "".join(
                f'<li><a href="{kenn}/{e["kennung"]}.html">'
                f'{html.escape(e["titel"])}</a></li>'
                for e in eintraege) + '</ul>')
        text = (f'<h1>{titel}</h1>'
                f'<p class="vorspann">{len(eintraege)} Einträge.</p>'
                + markdown(seitentext(f"{kenn}.md", s["text"]),
                           f"bilder/{bildordner}"
                           if bildordner else "") + liste)
        schreiben(ziel, f"{kenn}.html", seite(titel, text, f"{kenn}.html"))
        for e in eintraege:
            einzelseite(ziel, kenn, titel, e, bildordner)


def nackt(text):
    """Nur Buchstaben und Ziffern, klein — zum Vergleichen von Namen.

    „TOKORO CHIAN", „Tokoro-chian" und „tokorochian" meinen dieselbe
    Stadt; die drei Schreibweisen stehen in den Spieldaten, im
    Seitentitel und im Dateinamen.
    """
    return re.sub(r"[^a-z0-9]", "", text.lower())


def stadtorte(staedte, spielorte):
    """Je Stadt ihre Angaben aus den Spieldaten, nach Kennung.

    Zugeordnet wird über den Namen, nicht über die Reihenfolge: die
    Seiten liegen alphabetisch auf der Platte, die Spieldaten stehen
    in der Folge des Spiels. An allen vierzig Städten nachgeprüft,
    daß der entkleidete Name eindeutig trifft.

    Die Angaben zu den Bewohnern kommen aus `staedte.json` selbst, weil
    `marker.json` nur die Lage auf der Weltkarte führt.
    """
    aus_spiel = {nackt(o["name"]): o for o in spielorte
                 if o["art"] == "stadt"}
    try:
        roh = lies_json(os.path.join(DATEN, "staedte.json"))
        for stadt in roh.get("staedte", []):
            eintrag = aus_spiel.get(nackt(stadt["name"]))
            if eintrag is None:
                continue
            eintrag["personen"] = stadt.get("personen", [])
            for feld, *_ in BESONDERE_STELLEN:
                eintrag[feld] = stadt.get(feld)
    except (OSError, ValueError):
        pass
    aus = {}
    for e in staedte["eintraege"]:
        o = (aus_spiel.get(nackt(e["kennung"]))
             or aus_spiel.get(nackt(e["titel"])))
        if not o:
            continue
        aus[e["kennung"]] = {
            "spalte": o["spalte"], "zeile": o["zeile"],
            "region": schoen(o.get("region", "")),
            "name": o["name"],
            "personen": o.get("personen", []),
            **{feld: o.get(feld) for feld, *_ in BESONDERE_STELLEN},
        }
    return aus


def in_spielfolge(sammlung):
    """Die Einträge in der Reihenfolge, die der Grav-Kopf führt.

    Dessen Liste steht in der Folge des Spiels. Was dort fehlt, hängt
    hinten an, damit nichts verlorengeht.
    """
    ordnung = {nackt(t.get("slug") or t.get("name", "")): nr
               for nr, t in enumerate(sammlung["kopf"].get("towns", []))
               if isinstance(t, dict)}
    return sorted(sammlung["eintraege"],
                  key=lambda e: ordnung.get(nackt(e["kennung"]), 999))


#: Wörter, die mitten im Namen klein bleiben.
KLEINSCHREIBUNG = {
    "der", "die", "das", "des", "dem", "den", "ein", "eine", "eines",
    "und", "oder", "von", "vom", "zu", "zum", "zur", "im", "in", "am",
    "an", "auf", "bei", "aus", "mit", "nach", "vor", "ohne",
}


def schoen(text):
    """Aus GROSSBUCHSTABEN wird Anfangsgroßschreibung.

    Die Spieldaten führen alles in Versalien, weil der C64 nur die
    kannte. Auf einer Webseite liest sich „Oase der Ruhe" besser als
    „OASE DER RUHE". Das erste Wort wird immer groß, Artikel und
    Vorwörter dahinter bleiben klein, und Bindestrichnamen bekommen
    hinter dem Strich wieder einen großen Buchstaben.
    """
    def ein_wort(wort, erstes):
        if len(wort) < 2:
            return wort
        klein = wort.lower()
        if not erstes and klein in KLEINSCHREIBUNG:
            return klein
        return "-".join(t[:1].upper() + t[1:].lower()
                        for t in klein.split("-"))

    return " ".join(ein_wort(w, i == 0) for i, w in enumerate(text.split()))


#: Eine Stadtkarte ist 64 × 64 Kacheln groß und wird als Bild von
#: 1024 × 1024 Punkten gezeigt.
STADT_PUNKTE = 1024
#: Wie viele Kacheln eine Kante hat — eine Marke ist genau eine davon
#: breit und hoch, in Prozent gerechnet. Fest in Punkten bemessen
#: paßte sie nur bei einer einzigen Fenstergröße: eine Kachel ist im
#: dargestellten Bild je nach Breite neun bis sechzehn Punkte groß,
#: eine Marke von 22 Punkten ragte darum über die Figur hinaus.
STADT_KACHELN = 64
#: Die Personendaten zählen in halben Kacheln, wie `PLRPOSX` auf der
#: Weltkarte: Spalte 16 meint Kachel 8, also Punkt 128. An 526 von 542
#: Personen gegen die Angaben der alten Seite nachgerechnet; die
#: restlichen 16 wichen nur ab, weil ihr Name in mehreren Städten
#: vorkommt und der Vergleich sie verwechselte.
HALBE_KACHEL = 8
#: Wie breit eine Kachel im Bild ist — der Marker sitzt in ihrer Mitte.
KACHEL_PUNKTE = 16


#: Die besonderen Stellen einer Stadt: Feldname in `staedte.json`,
#: wie die Angabe zu lesen ist, Beschriftung und Farbklasse.
#:
#: Die Einheiten sind verschieden, und das ist keine Vermutung:
#:
#: * **Opferstatue** — `amPlatz` in `statue.ts` vergleicht
#:   `statue.spalte === spalte * 2`, also halbe Kacheln.
#: * **Magisches Feld** — halbe Kacheln. `CSEARCHA` vergleicht es ohne
#:   `LSR` mit `PLRPOSX`; daß alle achtzehn Werte gerade sind, hat die
#:   Einheit bis Sitzung 33 verdeckt.
#: * **Liegeplatz** — ganze Kacheln, und das steht seit Sitzung 33 auch
#:   im Quelltext: `MYSHPCITY` beginnt mit `LDA PLRPOSX / LSR / CMP
#:   SHIPPOS`, halbiert also erst. Alle fünf liegen dann auf
#:   Kachel 30, und das ist `SCHIFFSKACHEL_STADT`: das Schiff ist dort
#:   schon in die Karte gezeichnet.
#: * **Tavernenplatz** — halbe Kacheln. Acht der neun liegen dann auf
#:   Kachel 34 (`34SpaceLeft`, das Bett); als ganze Kacheln gelesen
#:   lägen vier davon außerhalb der 64 × 64 Felder.
BESONDERE_STELLEN = [
    ("opferstatue", "halbe", "Opferstatue", "statue"),
    ("magischesFeld", "halbe", "Magisches Feld", "magie"),
    ("schiffplatz", "ganze", "Liegeplatz für das Schiff", "schiff"),
    ("tavernenplatz", "halbe", "Hier wacht man auf", "taverne"),
]

#: 255 heißt in den Stadtdaten: gibt es nicht.
KEINE_STELLE = 255


def warennamen():
    """Die Namen der Waren, nach ihrer Nummer.

    `CBUDDAT+6` nennt die Ware, die eine Statue verlangt, nur als
    Zahl; die Namen stehen bei den Händlern, die sie führen.
    """
    pfad = os.path.join(WURZEL, "Spiel", "public", "daten",
                        "haendler.json")
    aus = {}
    try:
        with open(pfad, encoding="utf-8") as f:
            for laden in json.load(f).get("laeden", []):
                for ware in laden.get("waren", []) or []:
                    aus.setdefault(ware["nr"], ware["name"])
    except (OSError, ValueError, KeyError):
        pass
    return aus


def durchgangsfelder(statue):
    """`STATUEEXE` — welche Felder das Opfer öffnet, in ganzen Kacheln.

    Die Stadtkarte ist 64 Kacheln breit: Bit 7 von `CBUDDAT+4` wählt
    die Schrittweite 1 nach rechts statt 64 nach unten.
    """
    felder = []
    for i in range(statue.get("anzahl", 0)):
        waagerecht = statue.get("waagerecht")
        felder.append((statue["zielSpalte"] + (i if waagerecht else 0),
                       statue["zielZeile"] + (0 if waagerecht else i)))
    return felder


def stelle_lesen(wert, einheit):
    """Spalte und Zeile einer besonderen Stelle, in halben Kacheln.

    Die Angaben stehen teils als Liste, teils als Abbildung in den
    Daten; gerechnet wird am Ende in halben Kacheln, weil die Marken
    das auch tun.
    """
    if wert is None:
        return None
    if isinstance(wert, dict):
        spalte, zeile = wert.get("spalte"), wert.get("zeile")
    elif len(wert) >= 2:
        spalte, zeile = wert[0], wert[1]
    else:
        return None
    if spalte is None or zeile is None or spalte == KEINE_STELLE:
        return None
    if einheit == "ganze":
        spalte, zeile = spalte * 2, zeile * 2
    return spalte, zeile


def stadtmarken(personen, seiten_je_name, namen_je_seite, stadt=None):
    """Die Figuren einer Stadt als Marken auf ihrem Stadtplan.

    Die Stellen kommen aus den Spieldaten, nicht aus den Grav-Köpfen:
    beide stimmen überein, aber die einen sind aus den Disketten
    erzeugt und die anderen abgeschrieben. Der Name dagegen wird von
    der Personenseite genommen, wo er da ist — „Cha-in-ma-il" ist von
    Hand so geschrieben worden, und aus Versalien ließe sich das nicht
    wiederherstellen.
    """
    marken = []
    for person in personen:
        if person.get("spalte") is None:
            continue
        stelle = kachelflaeche(person["spalte"], person["zeile"])
        kennung = seiten_je_name.get(nackt(person["name"]))
        name = namen_je_seite.get(kennung) or schoen(person["name"])
        # Kein Punkt: die Figur ist im Bild schon zu sehen. Die Marke
        # ist nur die Fläche über ihr, die beim Zeigen den Namen gibt.
        blase = f'<span class="blase">{html.escape(name)}</span>'
        if kennung:
            marken.append(f'<a class="stadtmarke" style="{stelle}"'
                          f' href="../personen/{kennung}.html">{blase}</a>')
        else:
            # Wer keine eigene Seite hat, bekommt trotzdem seinen Namen.
            marken.append(f'<span class="stadtmarke ohneseite"'
                          f' style="{stelle}" tabindex="0">{blase}</span>')

    # Die besonderen Stellen — Statue, magisches Feld, Liegeplatz, Bett.
    waren = warennamen()
    for feld, einheit, beschriftung, klasse in BESONDERE_STELLEN:
        wo = stelle_lesen((stadt or {}).get(feld), einheit)
        if wo is None:
            continue
        text = beschriftung
        statue = (stadt or {}).get("opferstatue") if feld == "opferstatue" \
            else None
        if statue:
            ware = waren.get(statue.get("ware"))
            text = (f"Opferstatue — verlangt {schoen(ware)}"
                    if ware else "Opferstatue")
        # Die besonderen Stellen behalten ihre Raute: anders als eine
        # Figur ist ein magisches Feld im Bild nicht zu erkennen.
        marken.append(
            f'<span class="stadtmarke stelle {klasse}"'
            f' style="{kachelflaeche(wo[0], wo[1])}" tabindex="0">'
            f'<span class="punkt"></span>'
            f'<span class="blase">{html.escape(text)}</span></span>')

        # Was das Opfer öffnet: die Kacheln, die dort erscheinen. Sie
        # stehen nach der Statue im Papier, darum kann das Stilblatt
        # sie allein beim Zeigen auf sie einblenden.
        if statue and bild_da("stadtkacheln", f'{statue["kachel"]}.png'):
            for sp, ze in durchgangsfelder(statue):
                marken.append(
                    f'<span class="durchgang"'
                    f' style="{kachelflaeche(sp * 2, ze * 2)}'
                    f'background-image:url(../bilder/stadtkacheln/'
                    f'{statue["kachel"]}.png)"></span>')
    return marken


def kachelflaeche(spalte, zeile):
    """Die Fläche einer Kachel, in Prozent des Bildes.

    `spalte` und `zeile` zählen in halben Kacheln. Angegeben wird die
    linke obere Ecke und die Größe, damit die Marke die Kachel genau
    deckt — bei jeder Bildbreite.
    """
    schritt = 100 / STADT_KACHELN
    return (f'left:{spalte / 2 * schritt:.4f}%;'
            f'top:{zeile / 2 * schritt:.4f}%;'
            f'width:{schritt:.4f}%;height:{schritt:.4f}%;')


@functools.lru_cache(maxsize=1)
def durchgangsliste():
    """Wo in welcher Stadt eine Mauer durchlässig ist.

    Geschrieben von `werkzeuge/stadtplan.py`, das die Pläne zeichnet.
    Fehlt die Datei, bleibt der Umschalter einfach weg.
    """
    pfad = os.path.join(QUELLE, "bilder", "towns", "durchgaenge.json")
    try:
        with open(pfad, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return {}


def begehbarlage(kennung):
    """Die zweite Bildlage: wo man gehen kann."""
    if not bild_da("towns", f"townpass-{kennung}.png"):
        return ""
    return (f'<img class="begehbarlage" loading="lazy" alt="" '
            f'src="../bilder/towns/townpass-{kennung}.png">')


def begehbarhaken(kennung):
    """Das Kästchen selbst — es muß **vor** dem Bild stehen.

    Der CSS-Geschwisterwähler `~` sieht nur nach vorn, und eingeblendet
    wird die Lage mit `:checked ~ .stadtkarte .begehbarlage`. Das
    Kästchen ist unsichtbar; bedient wird es über das `<label>` unter
    dem Bild. Ganz ohne Skript, damit es auch ohne JavaScript geht.
    """
    if not bild_da("towns", f"townpass-{kennung}.png"):
        return ""
    return (f'<input type="checkbox" id="pass-{kennung}" '
            f'class="begehbarhaken">')


def begehbarschalter(kennung):
    """Der Umschalter unter dem Plan, dazu die Legende."""
    if not bild_da("towns", f"townpass-{kennung}.png"):
        return ""
    tueren = len(durchgangsliste().get(kennung, []))
    hinweis = ("" if not tueren else
               f' In dieser Stadt gibt es '
               + (f'<b>{tueren} Stellen</b>, an denen eine Mauer '
                  f'durchlässig ist' if tueren > 1 else
                  '<b>eine Stelle</b>, an der eine Mauer durchlässig ist')
               + '.')
    return (
        f'<span class="begehbarwahl">'
        f'<label for="pass-{kennung}">Zeigen, wo man gehen kann</label>'
        f'<span class="begehbarlegende">'
        f'<i class="sperrt"></i> gesperrt'
        f'<i class="verdeckt"></i> verdeckt, aber begehbar'
        f'<i class="durchgang"></i> Durchgang'
        f'<br>{hinweis}</span></span>')


def einzelne_stadt(ziel, e, orte):
    k = e["kopf"]
    ort = orte.get(e["kennung"])
    bilder = []
    if bild_da("towns", k.get("map")):
        marken = stadtmarken((ort or {}).get("personen", []),
                             e.get("seiten_je_name", {}),
                             e.get("namen_je_seite", {}), ort)
        # Die Marken sitzen in einem Rahmen, der **nur** das Bild
        # umschließt. Lag die Bildunterschrift mit darin, war der
        # Rahmen 32 Punkte höher als das Bild, und weil die Marken in
        # Prozent davon stehen, rutschten sie nach unten immer weiter
        # ab — in der letzten Zeile um mehr als zwei Kacheln.
        # Der Zusatz nur, wo es auch eine Statue gibt.
        statuenhinweis = (
            '; auf die Opferstatue, um zu sehen, was ihr '
            'Opfer öffnet' if 'class="durchgang"'
            in ''.join(marken) else '')
        bilder.append(
            f'<figure class="stadtplan">'
            f'{begehbarhaken(e["kennung"])}'
            f'<span class="stadtkarte">'
            f'<img src="../bilder/towns/{k["map"]}" alt="">'
            f'{begehbarlage(e["kennung"])}'
            f'{"".join(marken)}</span>'
            f'<figcaption>Der Stadtplan — auf eine Figur zeigen, '
            f'um zu sehen, wer dort steht{statuenhinweis}'
            f'{begehbarschalter(e["kennung"])}'
            f'</figcaption></figure>'
            if marken else
            f'<figure class="stadtplan">'
            f'{begehbarhaken(e["kennung"])}'
            f'<span class="stadtkarte">'
            f'<img src="../bilder/towns/{k["map"]}" alt="">'
            f'{begehbarlage(e["kennung"])}</span>'
            f'<figcaption>Der Stadtplan'
            f'{begehbarschalter(e["kennung"])}</figcaption></figure>')
    personen = k.get("persons") or []
    if isinstance(personen, dict):          # ältere Köpfe
        personen = list(personen.values())
    stuecke = []
    for person in personen:
        if not isinstance(person, dict) or not person.get("name"):
            continue
        name = html.escape(person["name"])
        # `image` ist das Sprite der Figur aus dem Stadtzeichensatz;
        # `personsurround` wäre der Ausschnitt der Karte, auf dem sie
        # steht. Hier zeigt die Figur sich selbst.
        bild = person.get("image", "")
        vorschau = (f'<img class="sprite" src="../bilder/townsprites/{bild}"'
                    f' alt="" loading="lazy">'
                    if bild_da("townsprites", bild) else "")
        beruf = person.get("merchant", "")
        was = (f'<span class="region">{html.escape(beruf)}</span>'
               if beruf else "")
        if person.get("slug"):
            stuecke.append(f'<a href="../personen/{person["slug"]}.html">'
                           f'{name}{vorschau}{was}</a>')
        else:
            stuecke.append(f'<a>{name}{vorschau}{was}</a>')
    leute = (f'<h2>Wer hier lebt</h2>'
             f'<div class="gitter gitter-eng">{"".join(stuecke)}</div>'
             if stuecke else "")
    # Wo die Stadt liegt, zeigt die Umgebungskarte in der Leiste; eine
    # Zeile mit der Koordinate daneben sagte dasselbe noch einmal, und
    # das Umgebungsbild unter dem Plan ein drittes Mal.
    gegend = (ort or {}).get("region") or k.get("region", "")
    text = (f'<h1>{html.escape(e["titel"])}</h1>'
            f'<p class="vorspann">{html.escape(gegend)}</p>'
            + mit_platzhaltern(
                seitentext(f"staedte/{e['kennung']}.md", e["text"]),
                {"stadtplan": "".join(bilder)},
                "bilder/towns", tiefe=1, vorspann=False)
            + leute)

    # Unter der Navigation die Umgebung, wie auf der alten Seite.
    leiste = leiste_bauen("staedte.html", tiefe=1)
    kopfzusatz = ""
    if ort:
        leiste += (f'<h2>Umgebung</h2>'
                   f'<div id="umgebung" class="umgebungskarte"'
                   f' data-spalte="{ort["spalte"]}"'
                   f' data-zeile="{ort["zeile"]}"'
                   f' data-name="{html.escape(e["titel"], quote=True)}">'
                   f'</div>'
                   f'<script src="../skript/umgebung.js?v={fassung()}">'
                   f'</script>')
        kopfzusatz = leaflet(1)
    schreiben(ziel, f"staedte/{e['kennung']}.html",
              seite(e["titel"], text, "staedte.html", leiste=leiste,
                    kopfzusatz=kopfzusatz, tiefe=1))


#: Wie die Tonfälle in den Grav-Köpfen heißen und wie im Spiel.
#: Die Reihenfolge ist die der Bits in `FIXPTLKDT`; sie entscheidet,
#: der wievielte angenommene Tonfall ein gewählter ist, und damit die
#: Zahl der Zusatzfragen (siehe Dokumentation/Gespraeche.md).
TONFAELLE = [
    ("untertänig", "Untertänig"),
    ("fromm", "Fromm"),
    ("normal", "Normal"),
    ("freundlich", "Freundlich"),
    ("bestechen", "Gold bietend"),
    ("überlegen", "Überlegen"),
    ("bedrohen", "Bedrohend"),
]
TONFALLNAMEN = dict(TONFAELLE)
TONFALLRANG = {k: i for i, (k, _) in enumerate(TONFAELLE)}


def toene(angabe):
    """`"bestechen:2, freundlich:2"` → [(Name, Zusatzfragen), …].

    Sortiert nach der Folge der Bits, denn in dieser Folge zählt das
    Spiel die angenommenen Tonfälle ab.
    """
    aus = []
    for stueck in str(angabe or "").split(","):
        stueck = stueck.strip()
        if not stueck:
            continue
        name, _, zahl = stueck.partition(":")
        name = name.strip().lower()
        aus.append((TONFALLRANG.get(name, 99),
                    TONFALLNAMEN.get(name, name.capitalize()),
                    zahl.strip()))
    aus.sort()
    return [(n, z) for _, n, z in aus]


def personenliste(ziel, sammlung):
    """Alle Personen, mit Sprite, Stadt und Gewerbe — und einer Suche.

    544 Namen sind zu viele zum Durchblättern. Das Suchfeld filtert im
    Browser über Name, Stadt und Gewerbe; ohne JavaScript steht die
    vollständige Liste da, nur eben ungefiltert.
    """
    eintraege = sorted(sammlung["eintraege"], key=lambda x: x["titel"])
    stuecke = []
    for e in eintraege:
        k = e["kopf"]
        sprite = (f'<img class="sprite" src="bilder/townsprites/{k["image"]}"'
                  f' alt="" loading="lazy">'
                  if bild_da("townsprites", k.get("image")) else "")
        stadt = k.get("town", "")
        beruf = k.get("merchant", "")
        unten = []
        if stadt:
            unten.append(f'<span class="region">{html.escape(stadt)}</span>')
        if beruf:
            unten.append(f'<span class="koordinate">{html.escape(beruf)}'
                         f'</span>')
        suchwort = html.escape(" ".join(
            (e["titel"], stadt, beruf)).lower(), quote=True)
        stuecke.append(
            f'<a href="personen/{e["kennung"]}.html" data-suche="{suchwort}">'
            f'{html.escape(e["titel"])}{sprite}{"".join(unten)}</a>')

    text = (f'<h1>Personen</h1>'
            f'<p class="vorspann">{len(eintraege)} Figuren leben in den '
            f'vierzig Städten — Händler, Wachen, Mönche, Bettler. Jede hat '
            f'ihren eigenen Wortlaut und ihre eigenen Tonfälle.</p>'
            f'{markdown(seitentext("personen.md", sammlung["text"]))}'
            f'<p><input type="search" id="suche" placeholder="Suchen nach '
            f'Name, Stadt oder Gewerbe …" autocomplete="off"></p>'
            f'<div class="gitter gitter-eng" id="liste">'
            f'{chr(10).join(stuecke)}</div>'
            f'<p id="nichts" hidden>Niemand gefunden.</p>'
            f'<script src="skript/suche.js?v={fassung()}"></script>')
    schreiben(ziel, "personen.html", seite("Personen", text, "personen.html"))


def personenseite(ziel, e, staedte_nach_slug):
    """Eine Person: was sie sagt, wie man sie anspricht, was sie hat."""
    k = e["kopf"]
    teile = []

    # Der Ausschnitt der Stadtkarte, auf dem sie steht. Wo er auf der
    # Seite erscheint, bestimmt `{{umgebung}}` in der Textdatei.
    umgebung = ""
    if bild_da("persons", k.get("surrounding")):
        umgebung = (f'<figure><img src="../bilder/persons/'
                    f'{k["surrounding"]}" alt="">'
                    f'<figcaption>Wo sie zu finden ist</figcaption></figure>')

    # Der Text der Seite steht vorn, denn er trägt `{{umgebung}}` —
    # und der Kartenausschnitt gehört über die Angaben, wie bisher.
    teile.append(mit_platzhaltern(
        seitentext(f"personen/{e['kennung']}.md", e["text"]),
        {"umgebung": umgebung}, "bilder/persons", tiefe=1, vorspann=False))

    # Woher sie kommt und was sie treibt.
    angaben = []
    stadt = k.get("town", "")
    slug = k.get("townslug", "")
    if stadt:
        verweis = (f'<a href="../staedte/{slug}.html">{html.escape(stadt)}</a>'
                   if slug in staedte_nach_slug else html.escape(stadt))
        angaben.append(("Stadt", verweis))
    if k.get("merchant"):
        angaben.append(("Gewerbe", html.escape(k["merchant"])))
    lauf = k.get("move", "")
    if lauf:
        angaben.append(("Bewegung", html.escape(bewegung(lauf))))
    if k.get("position"):
        angaben.append(("Stelle in der Stadt",
                        f'<span class="koordinate">{html.escape(k["position"])}'
                        f'</span>'))
    if angaben:
        teile.append('<table class="angaben">' + "".join(
            f"<tr><th>{a}</th><td>{b}</td></tr>" for a, b in angaben)
            + "</table>")

    # Wie man sie ansprechen darf.
    arten = toene(k.get("answertype"))
    if arten:
        zeilen = "".join(
            f"<tr><td>{html.escape(n)}</td>"
            f"<td>{html.escape(z) if z else '—'}</td></tr>"
            for n, z in arten)
        teile.append(
            '<h2>Wie man sie anspricht</h2>'
            '<p>Nur auf diese Tonfälle geht sie ein. Wer einen anderen '
            'wählt, bekommt bei ihr nie wieder ein Gespräch — die '
            'Ablehnung ist endgültig. Die zweite Spalte sagt, wie viele '
            'Zusatzfragen danach offenstehen.</p>'
            f'<table><tr><th>Tonfall</th><th>Fragen</th></tr>'
            f'{zeilen}</table>')

    # Was sie sagt.
    gespraech = []
    if k.get("maintext"):
        gespraech.append(f'<tr><td>Anrede</td><td>—</td>'
                         f'<td>{html.escape(k["maintext"])}</td></tr>')
    for i in range(1, 5):
        antwort = k.get(f"answer{i}")
        if not antwort:
            continue
        frage = k.get(f"question{i}", "")
        gespraech.append(
            f'<tr><td>Antwort {i}</td><td>{html.escape(frage)}</td>'
            f'<td>{html.escape(antwort)}</td></tr>')
    if gespraech:
        teile.append('<h2>Was sie sagt</h2><table>'
                     '<tr><th>Art</th><th>Auf</th><th>Wortlaut</th></tr>'
                     + "".join(gespraech) + "</table>")

    # Was sie verkauft.
    waren = k.get("items") or []
    if isinstance(waren, dict):
        waren = list(waren.values())
    zeilen = "".join(
        f'<tr><td>{html.escape(str(w.get("name", "")))}</td>'
        f'<td class="zahl">{html.escape(str(w.get("value", "")))}</td></tr>'
        for w in waren if isinstance(w, dict) and w.get("name"))
    if zeilen:
        teile.append(f'<h2>{html.escape(k.get("merchant") or "Waren")}</h2>'
                     f'<table><tr><th>Ware</th><th>Preis</th></tr>'
                     f'{zeilen}</table>')

    # Ein Rätsel?
    if str(k.get("riddle", "")).lower() not in ("", "no", "false"):
        ziel_r = k.get("riddleslug", "")
        teile.append('<h2>Sie stellt ein Rätsel</h2><p>' + (
            f'<a href="../raetsel/{ziel_r}.html">Zur Lösung</a>'
            if ziel_r else "Die Lösung steht bei den Rätseln.") + "</p>")

    teile.append('<p><a href="../personen.html">Zurück zu den Personen</a></p>')

    kopfbild = (f'<img class="sprite gross" src="../bilder/townsprites/'
                f'{k["image"]}" alt="">'
                if bild_da("townsprites", k.get("image")) else "")
    text = (f'<h1>{kopfbild}{html.escape(e["titel"])}</h1>'
            + "".join(teile))
    schreiben(ziel, f"personen/{e['kennung']}.html",
              seite(e["titel"], text, "personen.html", tiefe=1))


#: Die Bewegungsangabe ist entweder ein Wort oder der Dateiname der
#: Kachel, auf der die Person sich aufhalten darf.
def bewegung(angabe):
    if not angabe.endswith(".gif"):
        return angabe
    stamm = angabe[:-4]
    while stamm and stamm[0].isdigit():
        stamm = stamm[1:]
    return f"läuft über {stamm}" if stamm else angabe


def einzelseite(ziel, ordner, sammlungstitel, e, bildordner=""):
    k = e["kopf"]
    bilder = []
    for feld in ("image", "imagesurr", "personsurround", "imagespell"):
        if bild_da(bildordner, k.get(feld)):
            bilder.append(f'<figure><img src="../bilder/{bildordner}/'
                          f'{k[feld]}" alt=""></figure>')
    # Wo sie stehen, bestimmt `{{bilder}}` in der Textdatei.
    angaben = []
    for feld, beschriftung in (("town", "Stadt"), ("region", "Region"),
                               ("name", "Name"), ("answertype", "Tonfall"),
                               ("move", "Verhalten"), ("price", "Preis")):
        if k.get(feld) and isinstance(k[feld], str):
            angaben.append(f"<tr><th>{beschriftung}</th>"
                           f"<td>{html.escape(k[feld])}</td></tr>")
    tabelle = (f'<table class="angaben">{"".join(angaben)}</table>'
               if angaben else "")
    text = (f'<h1>{html.escape(e["titel"])}</h1>'
            + mit_platzhaltern(
                seitentext(f'{ordner}/{e["kennung"]}.md', e["text"]),
                {"bilder": "".join(bilder)},
                f"bilder/{bildordner}" if bildordner else "",
                tiefe=1, vorspann=False)
            + tabelle
            + f'<p><a href="../{ordner}.html">Zurück zu '
              f'{sammlungstitel}</a></p>')
    schreiben(ziel, f"{ordner}/{e['kennung']}.html",
              seite(e["titel"], text, f"{ordner}.html", tiefe=1))


#: Die sechzehn Gestalten reichen für zweiunddreißig Gegner: die
#: zweite Hälfte benutzt sie noch einmal, in anderer Farbe.
GESTALTEN = 16


def gegnerdaten():
    """Die 32 Gegner, wie `werkzeuge/gegner.py` sie abgelegt hat."""
    pfad = os.path.join(QUELLE, "seiten", "gegner.json")
    try:
        with open(pfad, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return []


def balken(wert, hoechst, farbe="var(--rot)"):
    """Ein Wert als Zahl und als Streifen daneben."""
    anteil = max(0, min(100, round(wert * 100 / hoechst))) if hoechst else 0
    return (f'<span class="messwert">{wert}'
            f'<span class="streifen"><span style="width:{anteil}%;'
            f'background:{farbe}"></span></span></span>')


def gegnerwerte(w, hoechst):
    """Die Werte eines Wesens als Tabelle."""
    zeilen = [
        ("Trefferpunkte", balken(w["trefferpunkte"], hoechst["trefferpunkte"])),
        ("Angriff", balken(w["treffer"], hoechst["treffer"])),
        ("Abwehr", balken(w["abwehr"], hoechst["abwehr"])),
        ("Schaden", balken(w["schaden"], hoechst["schaden"])),
        ("Erfahrung dafür", balken(w["erfahrung"], hoechst["erfahrung"])),
        ("Tempo", str(w["tempo"])),
    ]
    if w["waffe"]:
        zeilen.append(("Waffe", html.escape(schoen(w["waffe"]))))
    besonders = []
    if w["nurNachts"]:
        besonders.append("nur nachts")
    if w["immerFeindlich"]:
        besonders.append("greift immer an")
    if not w["kaempft"]:
        besonders.append("kämpft nicht")
    if w.get("erscheintNie"):
        besonders.append("erscheint nie — siehe unten")
    elif w.get("gelaende"):
        besonders.append(f'nur {html.escape(w["gelaende"])}')
    elif w["gelaendeKachel"] is not None:
        besonders.append(f'nur auf Kachel {w["gelaendeKachel"]}')
    if besonders:
        zeilen.append(("Besonderes", ", ".join(besonders)))
    return ('<table class="angaben">'
            + "".join(f"<tr><th>{k}</th><td>{v}</td></tr>" for k, v in zeilen)
            + "</table>")


def ausruestungsdaten():
    """Waffen und Rüstungen, wie `werkzeuge/ausruestung.py` sie ablegt."""
    pfad = os.path.join(QUELLE, "seiten", "ausruestung.json")
    try:
        with open(pfad, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return {}


def gold(wert):
    """Eine Goldsumme mit Punkten: 8000 wird zu 8.000."""
    return f"{wert:,}".replace(",", ".") if wert is not None else "—"


def ausruestungsseite(ziel):
    """Waffen und Rüstungen mit ihren Werten und Preisen."""
    daten = ausruestungsdaten()
    waffen = daten.get("waffen") or []
    ruestungen = daten.get("ruestungen") or []
    if not waffen and not ruestungen:
        return

    kaeuflich = [w for w in waffen if w["kaeuflich"]]
    natur = [w for w in waffen if not w["kaeuflich"]]
    hoechst = {
        "schaden": max((w["schaden"] for w in waffen), default=1),
        "treffer": max((w["treffer"] for w in waffen), default=1),
        "abwehr": max((r["abwehr"] for r in ruestungen), default=1),
    }

    # ---- die Waffen, die ein Händler führt
    zeilen = []
    for w in kaeuflich:
        bild = (f'<span class="rahmen"><img src="bilder/waffen/'
                f'{w["bild"]}" alt="" loading="lazy"></span>'
                if w.get("bild") else '')
        art = []
        if w["fernwaffe"]:
            art.append("Fernwaffe")
        if not w["nutztAb"]:
            art.append("nutzt nicht ab")
        # Was ein Schadenspunkt kostet — daran sieht man, welche
        # Waffe ihr Gold wert ist.
        je = (round(w["preis"] / w["schaden"])
              if w["preis"] and w["schaden"] else None)
        zeilen.append(
            f'<tr><td class="bildzelle">{bild}</td>'
            f'<th>{html.escape(schoen(w["name"]))}</th>'
            f'<td>{balken(w["schaden"], hoechst["schaden"])}</td>'
            f'<td>{balken(w["treffer"], hoechst["treffer"])}</td>'
            f'<td class="zahl">{gold(w["preis"])}</td>'
            f'<td class="zahl">{gold(je)}</td>'
            f'<td>{", ".join(art)}</td></tr>')

    waffentafel = (
        '<table class="tafel waffentafel">'
        '<thead><tr><th></th><th>Waffe</th><th>Schaden</th>'
        '<th>Trefferchance</th><th>Gold</th><th>je Schaden</th>'
        '<th></th></tr></thead>'
        f'<tbody>{"".join(zeilen)}</tbody></table>')

    # ---- was Gegner führen und was bleibt, wenn man nichts hat
    # Ohne Bildspalte: `waffenlage` führt nur die sechzehn Waffen,
    # die man tragen kann — ein Biß hat kein Sprite an der Figur.
    zeilen = []
    for w in natur:
        zeilen.append(
            f'<tr><th>{html.escape(schoen(w["name"]))}</th>'
            f'<td>{balken(w["schaden"], hoechst["schaden"])}</td>'
            f'<td>{balken(w["treffer"], hoechst["treffer"])}</td>'
            f'<td>{"Fernwaffe" if w["fernwaffe"] else ""}</td></tr>')
    naturtafel = (
        '<table class="tafel"><thead><tr><th>Waffe</th>'
        '<th>Schaden</th><th>Trefferchance</th><th></th></tr></thead>'
        f'<tbody>{"".join(zeilen)}</tbody></table>')

    # ---- die Rüstungen
    zeilen = []
    for r in ruestungen:
        je = (round(r["preis"] / r["abwehr"])
              if r.get("preis") and r["abwehr"] else None)
        zeilen.append(
            f'<tr><th>{html.escape(schoen(r["name"]))}</th>'
            f'<td>{balken(r["abwehr"], hoechst["abwehr"])}</td>'
            f'<td class="zahl">{gold(r.get("preis"))}</td>'
            f'<td class="zahl">{gold(je)}</td></tr>')
    ruestungstafel = (
        '<table class="tafel"><thead><tr><th>Rüstung</th><th>Abwehr</th>'
        '<th>Gold</th><th>je Abwehr</th></tr></thead>'
        f'<tbody>{"".join(zeilen)}</tbody></table>')

    teile = {
        "waffen": f'<h2>Was ein Waffenhändler führt</h2>{waffentafel}',
        "natur": (f'<h2>Womit Gegner kämpfen</h2>'
                  f'<p>Diese vier stehen in derselben Tabelle, sind '
                  f'aber nicht zu kaufen: Feuerball und Kanone führen '
                  f'Gegner, Biß und Hände hat, wer nichts in der Hand '
                  f'hält. Sie nutzen sich auch nicht ab.</p>'
                  f'{naturtafel}'),
        "ruestungen": f'<h2>Die Rüstungen</h2>{ruestungstafel}',
    }
    text = (f'<h1>Waffen und Rüstungen</h1>'
            f'<p class="vorspann">Sechzehn Waffen und acht Rüstungen '
            f'sind zu kaufen — von der Tanto für zweihundert Gold bis '
            f'zum Jin-Shuriken für achttausend.</p>'
            + mit_platzhaltern(seitentext("ausruestung.md"), teile,
                               "bilder/waffen", vorspann=False))
    schreiben(ziel, "ausruestung.html",
              seite("Waffen und Rüstungen", text, "ausruestung.html"))


#: Warum ein an die Leere gebundenes Wesen nie auftaucht.
NIE_ERKLAERT = (
    '<p class="hinweis"><strong>Dieses Wesen kann nie erscheinen.</strong> '
    'Es ist an die Kachel 62 gebunden, die Leere. '
    '<code>SECHRCHK</code> im Quelltext sperrt aber jede Kachel '
    'ab 62 für jedes Wesen — die '
    'Prüfung „steht es auf seinem Zeichen?" wird dafür nie erreicht. '
    'Wo in den Städten dennoch ein Buddha steht, ist er eine feste '
    'Person aus den Stadtdaten, kein Gegner.</p>')


def gegnerseiten(ziel):
    """Das Bestiarium: zweiunddreißig Wesen, draußen und in der Stadt."""
    eintraege = gegnerdaten()
    if not eintraege:
        return
    hoechst = {f: max(max(e["draussen"][f], e["drinnen"][f])
                      for e in eintraege)
               for f in ("trefferpunkte", "treffer", "abwehr", "schaden",
                         "erfahrung")}

    kacheln = []
    for e in eintraege:
        # Nur das eigene Bild: der Schatten hat keines, und das der
        # Wache an seiner Stelle zu zeigen wäre eine Verwechslung.
        bild = e["bildLand"]
        abbildung = (f'<img src="bilder/gegner/{bild}" alt=""'
                     f' loading="lazy">' if bild
                     else '<span class="ohnebild"></span>')
        zweitname = (f'<span class="auch">in der Stadt: '
                     f'{html.escape(schoen(e["stadtname"]))}</span>'
                     if e["stadtname"] else '')
        kacheln.append(
            f'<a class="gegnerkachel" href="gegner/{e["kennung"]}.html">'
            f'{abbildung}<strong>{html.escape(schoen(e["name"]))}</strong>'
            f'{zweitname}'
            f'<span class="tp">{e["draussen"]["trefferpunkte"]} '
            f'Trefferpunkte</span></a>')

    text = (f'<h1>Die Gegner</h1>'
            f'<p class="vorspann">Zweiunddreißig Wesen stehen in den '
            f'Tabellen — und jedes davon zweimal: eines draußen in der '
            f'Welt, eines in den Städten.</p>'
            + mit_platzhaltern(
                seitentext("gegner.md"),
                {"liste": f'<div class="gegnergitter">'
                          f'{chr(10).join(kacheln)}</div>'},
                "bilder/gegner", vorspann=False))
    schreiben(ziel, "gegner.html", seite("Die Gegner", text, "gegner.html"))

    for e in eintraege:
        einzelner_gegner(ziel, e, hoechst)


def einzelner_gegner(ziel, e, hoechst):
    name = schoen(e["name"])
    stadtname = schoen(e["stadtname"]) if e["stadtname"] else None

    # Was es sagt, wenn man es in der Stadt anspricht — das gehört
    # zum Stadtteil, nicht an den Anfang der Seite.
    ruf = (f'<blockquote class="ruf">'
           f'{html.escape(schoen(e["spruch"]))}</blockquote>'
           if e["spruch"] else '')
    teile = []
    if e["gleich"]:
        # Ein Wesen, das drinnen wie draußen dasselbe ist.
        bild = e["bildLand"] or e["bildStadt"]
        teile.append(
            f'<div class="gegnerseiten">'
            + (f'<figure><img src="../bilder/gegner/{bild}" alt="">'
               f'<figcaption>So sieht es aus</figcaption></figure>'
               if bild else '')
            + f'<div>{gegnerwerte(e["draussen"], hoechst)}</div></div>'
            + f'<p class="hinweis">In der Welt und in der Stadt '
              f'dasselbe Wesen, mit denselben Werten.</p>' + ruf)
    else:
        # Zwei Wesen an derselben Stelle der Tabelle.
        # „Draußen" wäre richtiger, aber der Torii-Font der
        # Überschriften kennt kein ß und läßt eine Lücke.
        for marke, titel, wname, bild, dazu in (
                ("draussen", "In der Welt", name, e["bildLand"], ""),
                ("drinnen", "In der Stadt", stadtname or name,
                 e["bildStadt"], ruf)):
            teile.append(
                f'<h2>{titel}</h2>'
                f'<div class="gegnerseiten">'
                + (f'<figure><img src="../bilder/gegner/{bild}" alt="">'
                   f'<figcaption>{html.escape(wname)}</figcaption></figure>'
                   if bild else
                   '<figure class="ohnebild"><span>kein Bild</span>'
                   '<figcaption>Von diesem Wesen ist keine Zeichnung '
                   'überliefert</figcaption></figure>')
                + f'<div>{gegnerwerte(e[marke], hoechst)}</div></div>'
                + (NIE_ERKLAERT if e[marke].get("erscheintNie") else '')
                + dazu)

    titel = name if not stadtname else f"{name} und {stadtname}"
    text = (f'<h1>{html.escape(titel)}</h1>'
            + (f'<p class="vorspann">Nummer {e["nr"]} der Gegnertabelle. '
               f'Draußen ein {html.escape(name)}, in der Stadt '
               f'{html.escape(stadtname)}.</p>' if stadtname else
               f'<p class="vorspann">Nummer {e["nr"]} der '
               f'Gegnertabelle.</p>')
            + mit_platzhaltern(
                seitentext(f"gegner/{e['kennung']}.md"),
                {"angaben": "".join(teile)},
                "bilder/gegner", tiefe=1, vorspann=False)
            + '<p><a href="../gegner.html">Zurück zu den Gegnern</a></p>')
    schreiben(ziel, f"gegner/{e['kennung']}.html",
              seite(titel, text, "gegner.html",
                    leiste=leiste_bauen("gegner.html", tiefe=1), tiefe=1))


def halbfeld(spalte, zeile, kachelversatz=0, ortszeichen=False):
    """Von der Halbstelle auf die Kachel.

    Die Ortstabellen in `welt.json` zählen in **halben** Feldern, so wie
    `PLRPOSX`/`PLRPOSY` im Original (Datenformate.md, „Die Figur geht in
    halben Feldern"). Die Umgebungskarte rechnet dagegen in Kacheln.
    Dieselbe Rechnung wie `feld`/`ortszeile` in `werkzeuge/marker.py`:
    Zweikachelige Orte stehen auf einer ungeraden Halbspalte und bekommen
    ihre linke Kachel. Mit `ortszeichen` gilt auf einer ungeraden
    Halbzeile die untere Kachel — dort steht das Bauwerk.
    """
    zeile = (zeile + 1) // 2 if ortszeichen else zeile // 2
    return (spalte // 2, zeile + kachelversatz)


def torstellen():
    """Wo die dreizehn Tore stehen, nach ihrer Zielstadt.

    `welt.json` führt zu jedem Tor seinen Ort und in `torziele` die
    Nummer der Stadt, in die es führt. Jede Zielstadt hat **genau
    ein** Tor, darum ist die Zuordnung eindeutig — die Namen der
    Teleporter stehen dagegen nirgends im Quelltext und kommen aus
    den Daten der alten Webseite.

    **Die Zeile ist um eins zu vermindern.** `GPOSRAM` nennt nicht das
    Tor, sondern das magische Feld davor, auf dem die Versetzung
    auslöst. `MAGFIELD` in `NIPPON.asm` zieht beim Rückweg aus der Stadt
    darum eine halbe Zeile ab (`LDA PLRPOSY / SBC #1`), sonst stünde der
    Held sofort wieder darauf. Dieselbe Rechnung trifft bei allen
    dreizehn Toren die Kachel „Zeittor l"; ohne sie zeigte die Karte auf
    das leere Feld davor.
    """
    try:
        with open(os.path.join(WURZEL, "Spiel", "public", "daten",
                               "welt.json"), encoding="utf-8") as f:
            welt = json.load(f)
        with open(os.path.join(WURZEL, "Spiel", "public", "daten",
                               "staedte.json"), encoding="utf-8") as f:
            staedte = json.load(f)["staedte"]
    except (OSError, ValueError, KeyError):
        return {}
    namen = {s["nr"]: s["name"] for s in staedte}
    aus = {}
    for tor, nr in zip(welt.get("tore", []), welt.get("torziele", [])):
        name = namen.get(nr)
        if name and tor.get("spalte") is not None:
            spalte, zeile = halbfeld(tor["spalte"], tor["zeile"], -1,
                                      ortszeichen=True)
            aus[nackt(name)] = {"spalte": spalte, "zeile": zeile}
    return aus


# ------------------------------------------------- Der Lösungsweg

#: Wie eine Rätselantwort im Text steht: `Antwort:"Takedo"`.
ANTWORT = re.compile(r'((?:Richtige\s+)?Antwort\s*:\s*)"([^"]+)"', re.I)


def loesungsdaten():
    pfad = os.path.join(QUELLE, "seiten", "loesung.json")
    try:
        with open(pfad, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return {}


def loesungsziele(inhalt):
    """Namen, die in der Lösung auf eine Seite verweisen dürfen.

    Städte und Sprüche sind eindeutige Eigennamen. Personen nicht:
    die Lösung spricht von „dem Sensei" und „dem Buddha", und die
    gibt es in vielen Städten. Rätsel tragen den Namen ihrer Stadt
    und wären darum nicht von ihr zu unterscheiden.
    """
    ziele = {}
    for sammlung, ordner in (("staedte", "staedte"),
                             ("sprueche", "sprueche")):
        for eintrag in sammlungsliste(inhalt, sammlung):
            name = eintrag.get("name") or eintrag.get("title")
            kenn = eintrag.get("slug")
            if name and kenn:
                ziele[name.lower()] = (f"{ordner}/{kenn}.html", name)
    return ziele


def sammlungsliste(inhalt, kennung):
    """Die Einträge einer Sammlung, wie sie im Grav-Kopf stehen."""
    for sammlung in inhalt.get("sammlungen", []):
        if sammlung["kennung"] != kennung:
            continue
        kopf = sammlung.get("kopf", {})
        for wert in kopf.values():
            if isinstance(wert, list) and wert and isinstance(wert[0], dict):
                return wert
    return []


def loesungszeile(zeile, ziele):
    """Eine Anweisung: Antworten verdeckt, Namen verlinkt.

    Die Reihenfolge ist wichtig. Eine Antwort lautet „Takedo" —
    ein Verweis auf die Stadt Takedo stünde dann offen da und
    verriete, was er verdecken soll. Darum werden die Antworten
    zuerst herausgenommen und erst nach dem Verlinken wieder
    eingesetzt.
    """
    beiseite = []

    def merken(treffer):
        beiseite.append(treffer.group(2))
        return f"{treffer.group(1)}\x00{len(beiseite) - 1}\x00"

    zeile = ANTWORT.sub(merken, zeile)
    zeile = html.escape(zeile)

    if ziele:
        # Die längsten Namen zuerst, sonst verschluckt „Kokoro-hi“
        # den Namen „Kokoro-kazan“ nicht, aber ein kurzer einen
        # langen.
        muster = re.compile(
            "|".join(re.escape(n) for n in
                     sorted(ziele, key=len, reverse=True)),
            re.I)

        def verlinken(treffer):
            adresse, name = ziele[treffer.group(0).lower()]
            # Die Lösung schreibt mitunter „Yogan-Haikyo“, die Stadt
            # heißt „Yogan-haikyo“ — hier gilt die Schreibweise des
            # Textes, der Verweis stimmt trotzdem.
            return f'<a href="{adresse}">{treffer.group(0)}</a>'

        zeile = muster.sub(verlinken, zeile)

    def zurueck(treffer):
        wort = html.escape(beiseite[int(treffer.group(1))])
        return (f'<button class="spoiler" type="button" '
                f'aria-label="Antwort zeigen">{wort}</button>')

    return re.sub(r"\x00(\d+)\x00", zurueck, zeile)


def loesungsseite(ziel, inhalt):
    """Der Lösungsweg der Autoren, Schritt für Schritt."""
    daten = loesungsdaten()
    if not daten.get("schritte"):
        return
    ziele = loesungsziele(inhalt)

    vorwort = "".join(
        f"<p>{html.escape(a)}</p>" for a in daten.get("absaetze", []))
    if daten.get("hinweise"):
        vorwort += ("<ul class=\"hinweise\">" + "".join(
            f"<li>{loesungszeile(h, ziele)}</li>"
            for h in daten["hinweise"]) + "</ul>")

    schritte = []
    for schritt in daten["schritte"]:
        anweisungen = "".join(
            f"<li>{loesungszeile(a, ziele)}</li>"
            for a in schritt["anweisungen"])
        schritte.append(
            f'<li class="schritt" id="schritt-{html.escape(schritt["nr"])}">'
            f'<ol class="anweisungen">{anweisungen}</ol></li>')

    weg = (f'<div class="loesungsschalter">'
           f'<button type="button" id="alleAntworten">'
           f'Alle Antworten zeigen</button></div>'
           f'<ol class="loesung">{"".join(schritte)}</ol>')

    text = "<h1>Der Lösungsweg</h1>" + mit_platzhaltern(
        seitentext("loesung.md"),
        {"vorwort": vorwort, "weg": weg})
    schreiben(ziel, "loesung.html",
              seite("Der Lösungsweg", text, "loesung.html",
                    kopfzusatz=f'<script defer '
                               f'src="skript/loesung.js?v={fassung()}">'
                               f'</script>'))


def teleporterseiten(ziel, sammlung, orte, staedte_slugs):
    """Die Teleporter, gebaut wie auf der Seite des Museums.

    Die Übersicht zeigt beide Enden untereinander: das Tor und die
    Stadt, in die es führt. Auf der Einzelseite steht das Tor, und in
    der Leiste die Stadt und die Umgebung des Tores.
    """
    nach_kennung = {e["kennung"]: e for e in sammlung["eintraege"]}
    reihe = [x for x in sammlung.get("kopf", {}).get("teleporters", [])
             if isinstance(x, dict) and x.get("slug")]
    genannt = {x["slug"] for x in reihe}
    folge = ([nach_kennung[x["slug"]] for x in reihe
              if x["slug"] in nach_kennung]
             + [e for k, e in sorted(nach_kennung.items())
                if k not in genannt])
    tore = torstellen()

    kacheln = []
    for e in folge:
        k = e["kopf"]
        tor_bild = k.get("imagesurr", "")
        oben = (f'<img src="bilder/misc/{tor_bild}" alt="" loading="lazy">'
                if bild_da("misc", tor_bild) else "")
        slug = k.get("townref", "")
        stadt_bild = f"townsurr-{slug}.png"
        unten = (f'<img src="bilder/towns/{stadt_bild}" alt="" '
                 f'loading="lazy">' if bild_da("towns", stadt_bild) else "")
        stadt = html.escape(k.get("town", ""))
        if slug in staedte_slugs:
            stadt = f'<a href="staedte/{slug}.html">{stadt}</a>'
        kacheln.append(
            f'<div class="telekachel">'
            f'<a href="teleporter/{e["kennung"]}.html">'
            f'<strong>{html.escape(e["titel"])}</strong>{oben}</a>'
            f'<span class="pfeil" aria-hidden="true">&#8595;</span>'
            f'<a href="teleporter/{e["kennung"]}.html">{unten}</a>'
            f'<strong class="ziel">{stadt}</strong>'
            f'</div>')

    text = (f'<h1>Teleporter</h1>'
            f'<p class="vorspann">Dreizehn Tore stehen in der Welt, und '
            f'jedes führt in eine andere Stadt.</p>'
            + mit_platzhaltern(
                seitentext("teleporter.md", sammlung["text"]),
                {"liste": f'<div class="telegitter">'
                          f'{chr(10).join(kacheln)}</div>'},
                "bilder/misc", vorspann=False))
    schreiben(ziel, "teleporter.html",
              seite("Teleporter", text, "teleporter.html"))

    for e in folge:
        einzelner_teleporter(ziel, e, tore, staedte_slugs)


def einzelner_teleporter(ziel, e, tore, staedte_slugs):
    k = e["kopf"]
    bild = k.get("imagesurr", "")
    bilder = (f'<figure><img src="../bilder/misc/{bild}" alt="">'
              f'<figcaption>Das Tor</figcaption></figure>'
              if bild_da("misc", bild) else "")

    slug = k.get("townref", "")
    stadt = html.escape(k.get("town", ""))
    angaben = ""
    if slug in staedte_slugs:
        angaben = (f'<p class="vorspann">Dieses Tor führt nach '
                   f'<a href="../staedte/{slug}.html">{stadt}</a>.</p>')
    elif stadt:
        angaben = f'<p class="vorspann">Dieses Tor führt nach {stadt}.</p>'

    # In der Leiste erst die Stadt, dann der Ort des Tores. Der Ort
    # kommt aus `welt.json`, nicht aus den Angaben der alten Seite:
    # dort zeigen drei der dreizehn auf ein fremdes Tor.
    leiste = leiste_bauen("teleporter.html", tiefe=1)
    kopfzusatz = ""
    stadt_bild = f"townsurr-{slug}.png"
    if bild_da("towns", stadt_bild) and slug in staedte_slugs:
        leiste += (f'<h2>Zur Stadt</h2>'
                   f'<p><a href="../staedte/{slug}.html">'
                   f'<img class="leistenbild" src="../bilder/towns/'
                   f'{stadt_bild}" alt=""></a></p>'
                   f'<p><a href="../staedte/{slug}.html">{stadt}</a></p>')
    tor = tore.get(nackt(k.get("town", "")))
    if tor:
        leiste += (f'<h2>Wo das Tor steht</h2>'
                   f'<div id="umgebung" class="umgebungskarte"'
                   f' data-spalte="{tor["spalte"]}"'
                   f' data-zeile="{tor["zeile"]}"'
                   f' data-name="{html.escape(e["titel"], quote=True)}">'
                   f'</div>'
                   f'<p class="hinweis">Feld {tor["spalte"]}/{tor["zeile"]} '
                   f'auf der <a href="../karte.html">Weltkarte</a>.</p>'
                   f'<script src="../skript/umgebung.js?v={fassung()}">'
                   f'</script>')
        kopfzusatz = leaflet(1)

    titel = f'Teleporter {e["titel"]}'
    text = (f'<h1>{html.escape(titel)}</h1>{angaben}'
            + mit_platzhaltern(
                seitentext(f"teleporter/{e['kennung']}.md", e["text"]),
                {"bilder": bilder},
                "bilder/misc", tiefe=1, vorspann=False)
            + '<p><a href="../teleporter.html">Zurück zu den '
              'Teleportern</a></p>')
    schreiben(ziel, f"teleporter/{e['kennung']}.html",
              seite(titel, text, "teleporter.html", leiste=leiste,
                    kopfzusatz=kopfzusatz, tiefe=1))


#: Welche Fähigkeit ein gelöstes Rätsel hebt. Die Zahl steht als
#: `wert` in `welt.json` und geht über `SHOPRAM+4` in den
#: Wertesprung ein — siehe Raetselsystem.md.
FAEHIGKEITEN = {0: "Stärke", 1: "Geschick", 2: "Gesundheit", 4: "Magie"}


def raetselseiten(ziel, sammlung, orte):
    """Die Rätsel, gebaut wie auf der Seite des Museums.

    Drei je Reihe in der Übersicht, darunter die Fähigkeit, die ein
    gelöstes Rätsel hebt. Auf der Einzelseite die Frage als Zitat,
    die vier Antworten mit der richtigen darunter, und die Stadt auf
    der Karte.
    """
    nach_kennung = {e["kennung"]: e for e in sammlung["eintraege"]}
    reihe = [x for x in sammlung.get("kopf", {}).get("riddles", [])
             if isinstance(x, dict) and x.get("slug")]
    genannt = {x["slug"] for x in reihe}
    folge = ([nach_kennung[x["slug"]] for x in reihe
              if x["slug"] in nach_kennung]
             + [e for k, e in sorted(nach_kennung.items())
                if k not in genannt])

    kacheln = []
    for e in folge:
        bild = e["kopf"].get("townsurrounding", "")
        quelle = (f'<img src="bilder/towns/{bild}" alt="" loading="lazy">'
                  if bild_da("towns", bild) else "")
        koennen = e["kopf"].get("abilityref", "")
        kacheln.append(
            f'<a class="raetselkachel" href="raetsel/{e["kennung"]}.html">'
            f'<strong>{html.escape(e["titel"])}</strong>'
            + (f'<span>{html.escape(koennen)}</span>' if koennen else "")
            + f'{quelle}</a>')

    text = (f'<h1>Rätsel</h1>'
            f'<p class="vorspann">{len(folge)} Rätsel, und jedes gelöste hebt '
            f'eine Fähigkeit auf die nächste Stufe. Es ist der einzige Weg, '
            f'den Charakter zu steigern.</p>'
            + mit_platzhaltern(
                seitentext("raetsel.md", sammlung["text"]),
                {"liste": f'<div class="raetselgitter">'
                          f'{chr(10).join(kacheln)}</div>'},
                "bilder/towns", vorspann=False))
    schreiben(ziel, "raetsel.html", seite("Rätsel", text, "raetsel.html"))

    for e in folge:
        einzelnes_raetsel(ziel, e, orte)


def einzelnes_raetsel(ziel, e, orte):
    k = e["kopf"]
    teile = []

    koennen = k.get("abilityref", "")
    if koennen:
        teile.append(f'<p class="vorspann">Wer es löst, hebt '
                     f'<strong>{html.escape(koennen)}</strong> auf die '
                     f'nächste Stufe.</p>')

    frage = k.get("text", "")
    if isinstance(frage, str) and frage.strip():
        teile.append(f'<h2>Die Frage</h2>'
                     f'<blockquote>{markdown(frage)}</blockquote>')

    # Die Antworten. `correct` steht im Grav-Kopf je Antwort.
    antworten = [a for a in (k.get("texts") or []) if isinstance(a, dict)]
    if antworten:
        zeilen = []
        for a in antworten:
            richtig = str(a.get("correct", "")).lower() == "yes"
            zeilen.append(
                f'<tr class="{"richtig" if richtig else ""}">'
                f'<td>{html.escape(str(a.get("answertext", "")))}</td>'
                f'<td>{"richtig" if richtig else ""}</td></tr>')
        teile.append('<h2>Die Antworten</h2>'
                     '<table class="antworten"><tr><th>Antwort</th>'
                     '<th>&nbsp;</th></tr>' + "".join(zeilen) + '</table>')

    # Die Stadt, in der es gestellt wird.
    stadt_slug = k.get("townslug") or ""
    ort = orte.get(stadt_slug)
    leiste = leiste_bauen("raetsel.html", tiefe=1)
    kopfzusatz = ""
    if ort:
        leiste += (f'<h2>In der Stadt</h2>'
                   f'<p><a href="../staedte/{stadt_slug}.html">'
                   f'{html.escape(k.get("town") or e["titel"])}</a></p>'
                   f'<div id="umgebung" class="umgebungskarte"'
                   f' data-spalte="{ort["spalte"]}"'
                   f' data-zeile="{ort["zeile"]}"'
                   f' data-name="{html.escape(k.get("town") or "", quote=True)}">'
                   f'</div>'
                   f'<script src="../skript/umgebung.js?v={fassung()}">'
                   f'</script>')
        kopfzusatz = leaflet(1)

    titel = f'Rätsel von {e["titel"]}'
    text = (f'<h1>{html.escape(titel)}</h1>'
            + "".join(teile)
            + mit_platzhaltern(
                seitentext(f"raetsel/{e['kennung']}.md", e["text"]),
                {"bilder": ""}, "bilder/towns", tiefe=1, vorspann=False)
            + '<p><a href="../raetsel.html">Zurück zu den Rätseln</a></p>')
    schreiben(ziel, f"raetsel/{e['kennung']}.html",
              seite(titel, text, "raetsel.html", leiste=leiste,
                    kopfzusatz=kopfzusatz, tiefe=1))


def spruchorte():
    """Wo die zehn Schriftrollen in der Welt liegen.

    Die Zuordnung Spruch zu Fundort ist über den **Index** belegt und
    nicht geraten: Die Reihenfolge im Kopf der Grav-Seite ist die des
    Quelltextes (0 Saimuji bis 9 Deguchi), und die Koordinaten, die
    die Autoren auf ihrem Zettel notiert haben, sind genau das
    Doppelte der Werte aus `welt.json` — dieselben Orte in halben
    Feldern. Siehe Magiesystem.md.
    """
    pfad = os.path.join(WURZEL, "Spiel", "public", "daten", "welt.json")
    try:
        with open(pfad, encoding="utf-8") as f:
            roh = json.load(f).get("spruchorte", [])
    except (OSError, ValueError):
        return []
    # Auch sie stehen in halben Feldern; die Umgebungskarte zählt in
    # Kacheln. Ein Fundort ist ein einzelnes Feld, also ohne Versatz.
    aus = []
    for o in roh:
        if not isinstance(o, dict) or o.get("spalte") is None:
            aus.append(o)
            continue
        spalte, zeile = halbfeld(o["spalte"], o["zeile"])
        aus.append({**o, "spalte": spalte, "zeile": zeile})
    return aus


def spruchseiten(ziel, sammlung):
    """Die Zaubersprüche, gebaut wie auf der Seite des Museums.

    Vier je Reihe in der Übersicht, der Name über dem Siegel. Auf der
    Einzelseite das Siegel, die Wirkung als Zitat und — das hatte das
    Museum vor, bekam es aber nicht hin — der Fundort auf der Karte.
    """
    nach_kennung = {e["kennung"]: e for e in sammlung["eintraege"]}
    reihe = [x for x in sammlung.get("kopf", {}).get("spells", [])
             if isinstance(x, dict) and x.get("slug")]
    genannt = {x["slug"] for x in reihe}
    folge = ([nach_kennung[x["slug"]] for x in reihe
              if x["slug"] in nach_kennung]
             + [e for k, e in sorted(nach_kennung.items())
                if k not in genannt])

    # Der wievielte Spruch ist er? Das ist zugleich sein Fundort.
    nummer = {x["slug"]: i for i, x in enumerate(reihe)}
    orte = spruchorte()

    kacheln = []
    for e in folge:
        bild = e["kopf"].get("image", "")
        quelle = (f'<img src="bilder/spells/{bild}" alt="" loading="lazy">'
                  if bild_da("spells", bild) else "")
        kacheln.append(
            f'<a class="spruchkachel" href="sprueche/{e["kennung"]}.html">'
            f'<strong>{html.escape(e["titel"])}</strong>{quelle}</a>')

    text = (f'<h1>Zaubersprüche</h1>'
            f'<p class="vorspann">Zehn Sprüche liegen als Schriftrollen in '
            f'der Welt verstreut; wer sie findet, kann sie fortan '
            f'sprechen.</p>'
            + mit_platzhaltern(
                seitentext("sprueche.md", sammlung["text"]),
                {"liste": f'<div class="spruchgitter">'
                          f'{chr(10).join(kacheln)}</div>'},
                "bilder/spells", vorspann=False))
    schreiben(ziel, "sprueche.html",
              seite("Zaubersprüche", text, "sprueche.html"))

    for e in folge:
        einzelner_spruch(ziel, e, nummer.get(e["kennung"]), orte)


def einzelner_spruch(ziel, e, nr, orte):
    k = e["kopf"]
    bild = k.get("image", "")
    bilder = (f'<figure class="siegel">'
              f'<img src="../bilder/spells/{bild}" alt=""></figure>'
              if bild_da("spells", bild) else "")

    # Die Wirkung, wie sie die Schriftrolle im Spiel ausspricht.
    wirkung = k.get("text", "")
    angaben = (f'<h2>Wirkung</h2><blockquote>{markdown(wirkung)}</blockquote>'
               if isinstance(wirkung, str) and wirkung.strip() else "")

    # Der Fundort in der Seitenleiste, wie bei den Städten.
    leiste = leiste_bauen("sprueche.html", tiefe=1)
    kopfzusatz = ""
    ort = orte[nr] if nr is not None and nr < len(orte) else None
    # Das Bild der Fundstelle liegt unter `misc/`, nicht bei
    # den Siegeln — darum war es bisher übersehen worden.
    fundbild = k.get("imagesurr", "")
    if ort and bild_da("misc", fundbild):
        leiste += (f'<h2>Die Fundstelle</h2>'
                   f'<p><img class="leistenbild" src="../bilder/misc/'
                   f'{fundbild}" alt=""></p>')
    if ort and ort.get("spalte") is not None:
        leiste += (f'<h2>Zu finden</h2>'
                   f'<div id="umgebung" class="umgebungskarte"'
                   f' data-spalte="{ort["spalte"]}"'
                   f' data-zeile="{ort["zeile"]}"'
                   f' data-name="Schriftrolle">'
                   f'</div>'
                   f'<p class="hinweis">Feld {ort["spalte"]}/{ort["zeile"]} '
                   f'auf der <a href="../karte.html">Weltkarte</a>.</p>'
                   f'<script src="../skript/umgebung.js?v={fassung()}">'
                   f'</script>')
        kopfzusatz = leaflet(1)

    text = (f'<h1>{html.escape(e["titel"])}</h1>'
            + mit_platzhaltern(
                seitentext(f"sprueche/{e['kennung']}.md", e["text"]),
                {"bilder": bilder, "angaben": angaben},
                "bilder/spells", tiefe=1, vorspann=False)
            + '<p><a href="../sprueche.html">Zurück zu den '
              'Zaubersprüchen</a></p>')
    schreiben(ziel, f"sprueche/{e['kennung']}.html",
              seite(e["titel"], text, "sprueche.html", leiste=leiste,
                    kopfzusatz=kopfzusatz, tiefe=1))


def haendlerseiten(ziel, sammlung, staedte_slugs):
    """Die Händler, gebaut wie auf der Seite des Museums.

    Die Übersicht ist ein Gitter aus Bild, Name und einem Satz dazu;
    die Reihenfolge steht im Kopf der Seite (`merchants`) und ist die
    des Spiels, nicht das Alphabet.

    Auf der Einzelseite stehen das Bild, die drei Sätze, die der
    Händler sagt, seine Preisliste und — das Nützlichste — wo er in
    Nippon überhaupt zu finden ist.
    """
    nach_kennung = {e["kennung"]: e for e in sammlung["eintraege"]}
    reihe = [m for m in sammlung.get("kopf", {}).get("merchants", [])
             if isinstance(m, dict) and m.get("slug")]

    # Die Übersicht: erst was im Kopf steht, dann etwaiger Rest.
    genannt = {m["slug"] for m in reihe}
    folge = ([nach_kennung[m["slug"]] for m in reihe
              if m["slug"] in nach_kennung]
             + [e for k, e in sorted(nach_kennung.items())
                if k not in genannt])

    beschreibung = {m["slug"]: m.get("description", "") for m in reihe}
    kacheln = []
    for e in folge:
        bild = e["kopf"].get("image", "")
        quelle = (f'<img src="bilder/merchants/{bild}" alt="" loading="lazy">'
                  if bild_da("merchants", bild) else "")
        satz = beschreibung.get(e["kennung"], "")
        kacheln.append(
            f'<a class="haendlerkachel" href="haendler/{e["kennung"]}.html">'
            f'{quelle}<strong>{html.escape(e["titel"])}</strong>'
            + (f'<span>{html.escape(satz)}</span>' if satz else "")
            + '</a>')

    text = (f'<h1>Händler</h1>'
            f'<p class="vorspann">{len(folge)} Händler und Dienste — '
            f'vom Waffenschmied bis zum Badehaus.</p>'
            + mit_platzhaltern(
                seitentext("haendler.md", sammlung["text"]),
                {"liste": f'<div class="haendlergitter">'
                          f'{chr(10).join(kacheln)}</div>'},
                "bilder/merchants", vorspann=False))
    schreiben(ziel, "haendler.html",
              seite("Händler", text, "haendler.html"))

    for e in folge:
        einzelner_haendler(ziel, e, staedte_slugs)


def warenplatz(satz):
    """`<WARE>` im Satz eines Händlers kenntlich machen.

    Das Spiel setzt dort den gekauften Gegenstand ein; ohne
    Hervorhebung liest sich die Stelle wie ein Schreibfehler.
    """
    return re.sub(r"&lt;\s*WARE\s*&gt;", '<em class="platzhalter">die Ware</em>',
                  html.escape(satz), flags=re.I)


#: Was ein Händler sagt: das Feld im Grav-Kopf und wozu es gehört.
HAENDLERSAETZE = [
    ("successtext", "Beim Kauf"),
    ("nomoneytext", "Wenn das Gold nicht reicht"),
    ("aborttext", "Zum Abschied"),
]


def einzelner_haendler(ziel, e, staedte_slugs):
    k = e["kopf"]
    bild = k.get("image", "")
    bilder = (f'<figure><img src="../bilder/merchants/{bild}" alt="">'
              f'</figure>' if bild_da("merchants", bild) else "")

    teile = []

    # Was er sagt. `<WARE>` steht im Original für den Gegenstand.
    saetze = [(was, k[feld]) for feld, was in HAENDLERSAETZE
              if isinstance(k.get(feld), str) and k[feld].strip()]
    if saetze:
        teile.append('<h2>Was er sagt</h2><table class="angaben">'
                     + "".join(
                         f'<tr><th>{was}</th><td>{warenplatz(satz)}</td></tr>'
                         for was, satz in saetze)
                     + '</table>')

    # Die Preisliste.
    waren = [w for w in (k.get("items") or []) if isinstance(w, dict)]
    if waren:
        teile.append('<h2>Preisliste</h2><table><tr><th>Ware</th>'
                     '<th>Preis</th></tr>' + "".join(
                         f'<tr><td>{html.escape(str(w.get("name","")))}</td>'
                         f'<td>{html.escape(str(w.get("value","")))}</td></tr>'
                         for w in waren) + '</table>')

    # Wo er zu finden ist — Person und Stadt, beide verlinkt.
    orte = [r for r in (k.get("refs") or []) if isinstance(r, dict)]
    if orte:
        zeilen = []
        for r in orte:
            wer = html.escape(str(r.get("name", "")))
            if r.get("slug"):
                wer = f'<a href="../personen/{r["slug"]}.html">{wer}</a>'
            wo = html.escape(str(r.get("town", "")))
            if r.get("townref") in staedte_slugs:
                wo = f'<a href="../staedte/{r["townref"]}.html">{wo}</a>'
            zeilen.append(f"<tr><td>{wer}</td><td>{wo}</td></tr>")
        teile.append(f'<h2>Wo er zu finden ist</h2>'
                     f'<p class="vorspann">In {len(orte)} '
                     + ("Städten" if len(orte) != 1 else "Stadt")
                     + '.</p><table><tr><th>Name</th><th>Stadt</th></tr>'
                     + "".join(zeilen) + '</table>')

    text = (f'<h1>{html.escape(e["titel"])}</h1>'
            + mit_platzhaltern(
                seitentext(f"haendler/{e['kennung']}.md", e["text"]),
                {"bilder": bilder, "angaben": "".join(teile)},
                "bilder/merchants", tiefe=1, vorspann=False)
            + '<p><a href="../haendler.html">Zurück zu den Händlern</a></p>')
    schreiben(ziel, f"haendler/{e['kennung']}.html",
              seite(e["titel"], text, "haendler.html", tiefe=1))


def klangseite(ziel, inhalt):
    """Die sechzehn Klänge, zum Anhören."""
    ordner = os.path.join(QUELLE, "klaenge")
    if not os.path.isdir(ordner):
        return
    namen = {
        "gong": "Der Gong", "kampf": "Kampf", "key": "Der Schlüssel",
        "floete": "Die Flöte", "cast": "Zaubern", "kanone": "Kanone",
        "schritt": "Schritte", "schiff": "Das Schiff", "tor": "Das Tor",
        "meer": "Das Meer",
    }
    stuecke = []
    for datei in sorted(os.listdir(ordner)):
        if not datei.lower().endswith((".mp3", ".ogg", ".wav")):
            continue
        stamm = os.path.splitext(datei)[0]
        stuecke.append(
            f'<tr><td>{html.escape(namen.get(stamm, stamm))}</td>'
            f'<td><audio controls preload="none" src="klaenge/{datei}">'
            f'</audio></td></tr>')
    text = (f'<h1>Die Klänge</h1><p class="vorspann">'
            f'Der SID des C64 hatte drei Stimmen, und Nippon nutzte sie '
            f'für vierzehn Klänge. Hier sind sie als Aufnahme; im Spiel '
            f'werden sie heute im Browser neu erzeugt.</p>'
            f'<table><tr><th>Klang</th><th>Anhören</th></tr>'
            f'{chr(10).join(stuecke)}</table>')
    schreiben(ziel, "klaenge.html", seite("Klänge", text, "klaenge.html"))


def galerieseite(ziel, inhalt):
    s = next((x for x in inhalt["seiten"] if x["kennung"] == "galerie"), None)
    ordner = os.path.join(QUELLE, "bilder", "galerie")
    bilder = []
    if os.path.isdir(ordner):
        for datei in sorted(os.listdir(ordner)):
            if datei.lower().endswith((".png", ".jpg", ".jpeg", ".gif")):
                bilder.append(
                    f'<figure><a href="bilder/galerie/{datei}">'
                    f'<img src="bilder/galerie/{datei}" alt="" loading="lazy">'
                    f'</a><figcaption>{html.escape(datei)}</figcaption>'
                    f'</figure>')
    text = (f'<h1>Galerie</h1>'
            + mit_platzhaltern(
                seitentext("galerie.md", (s or {}).get("text", "")),
                {"bilder": "".join(bilder)}, "bilder/galerie",
                vorspann=False))
    schreiben(ziel, "galerie.html", seite("Galerie", text, "galerie.html"))


def einfache_seiten(ziel, inhalt):
    """Texte, Quelltext, Impressum, Datenschutz — nur Markdown.

    Wo eine Seite Unterseiten hat (die Story-Fassungen, das Handbuch),
    bekommt jede ihre eigene Datei und die Hauptseite ein Verzeichnis.
    """
    for s in inhalt["seiten"]:
        # `quelltext` fällt seit Sitzung 23 weg: Was dort stand — wie
        # die Assembler-Quellen wiederhergestellt wurden —, steht
        # heute ausführlicher im Bereich Analyse. Der Text liegt
        # weiter in `texte/quelltext.md`, falls er zurück soll.
        if s["kennung"] in ("start", "galerie", "karte", "quelltext"):
            continue
        kenn = s["kennung"]
        datei = f"{kenn}.html"
        kinder = s.get("unterseiten") or []
        text = f'<h1>{html.escape(s["titel"])}</h1>' + markdown(
            seitentext(f"{kenn}.md", s["text"]), f"bilder/{kenn}")
        if kinder:
            text += ('<h2>Alles darin</h2><ul>' + "".join(
                f'<li><a href="{kenn}/{k["kennung"]}.html">'
                f'{html.escape(k["titel"])}</a></li>' for k in kinder)
                + "</ul>")
        schreiben(ziel, datei, seite(s["titel"], text, datei))

        for k in kinder:
            unter = (f'<h1>{html.escape(k["titel"])}</h1>'
                     + markdown(seitentext(f'{kenn}/{k["kennung"]}.md',
                                           k["text"]),
                                f"bilder/{kenn}", tiefe=1)
                     + f'<p><a href="../{datei}">Zurück zu '
                       f'{html.escape(s["titel"])}</a></p>')
            schreiben(ziel, f'{kenn}/{k["kennung"]}.html',
                      seite(k["titel"], unter, datei, tiefe=1))


# ---------------------------------------------------------------- Bauen

def kopieren(von, nach):
    if not os.path.isdir(von):
        return 0
    if os.path.isdir(nach):
        shutil.rmtree(nach)
    shutil.copytree(von, nach)
    return sum(len(f) for _, _, f in os.walk(nach))


def spiel_bauen(ziel):
    """`npm run bauen` und das Ergebnis nach `spiel/` legen."""
    print("  Das Spiel bauen …")
    lauf = subprocess.run(["npm", "run", "bauen"], cwd=SPIEL,
                          capture_output=True, text=True)
    if lauf.returncode != 0:
        print(lauf.stdout[-1500:], lauf.stderr[-1500:])
        return False
    n = kopieren(os.path.join(SPIEL, "dist"), os.path.join(ziel, "spiel"))
    spielseite_anpassen(os.path.join(ziel, "spiel", "index.html"))
    print(f"  Spiel: {n} Dateien")
    return True


#: Was zu sehen ist, wenn das Spiel nicht lädt.
#:
#: Auf nippon-museum.de verwies `spiel/index.html` eine Zeit lang auf
#: eine Datei, die dort nicht lag — und das Spiel scheiterte **still**:
#: ein schwarzer Kasten, sonst nichts, keine Meldung, kein Hinweis.
#: Das darf nicht wieder vorkommen. Zwei Netze fangen es ab: das
#: `onerror` des Skripts für den Ladefehler, und eine Frist, falls es
#: zwar lädt, aber nicht anläuft.
LADEWACHE = """<style>
#ladefehler {
  display: none; position: fixed; inset: 0; z-index: 20;
  place-content: center; text-align: center; padding: 2rem;
  background: #101018; color: #c9c4bb;
  font-family: system-ui, sans-serif; line-height: 1.6;
}
#ladefehler.zeigen { display: grid; }
#ladefehler b { color: #e8766f; display: block; margin-bottom: .6rem;
                font-size: 1.1rem; }
#ladefehler code { color: #8fa9c4; }
</style>
<div id="ladefehler" role="alert">
  <div>
    <b>Nippon konnte nicht geladen werden.</b>
    Die Datei <code>assets/index.js</code> fehlt oder ist nicht
    vollständig auf dem Server.<br>
    Neu laden hilft hier nicht — es muß neu hochgeladen werden.
  </div>
</div>
<script>
(function () {
  var zeigen = function () {
    document.getElementById('ladefehler').classList.add('zeigen');
  };
  window.addEventListener('error', function (e) {
    if (e.target && e.target.tagName === 'SCRIPT') zeigen();
  }, true);
  // Zweites Netz: geladen, aber nicht angelaufen. Das Spiel setzt
  // die Größe seiner Leinwand; bleibt sie bei den 300 × 150 des
  // Browsers, ist nichts geschehen.
  setTimeout(function () {
    var c = document.getElementById('bild');
    if (!c || (c.width === 300 && c.height === 150)) zeigen();
  }, 12000);
})();
</script>"""

#: Der Rückweg aus dem Spiel, für die Fassung ohne Drumherum.
#:
#: Dezent, aber auffindbar: Wer das Spiel allein aufruft, will es
#: allein sehen — aber nicht in einer Sackgasse landen.
RUECKWEG = """<style>
#zurueck {
  position: fixed; top: .5rem; left: .7rem; z-index: 9;
  color: #556; text-decoration: none; font-size: .8rem;
  font-family: system-ui, sans-serif;
  padding: .2rem .5rem; border-radius: 3px;
  transition: color .15s, background .15s;
}
#zurueck:hover, #zurueck:focus-visible { color: #ccd; background: #22222e; }
@media (prefers-reduced-motion: reduce) { #zurueck { transition: none; } }
</style>
<a id="zurueck" href="../index.html">&#8592; Nippon Museum</a>"""


def spielseite_anpassen(pfad):
    """Was das gebaute Spiel von der Homepage wissen soll.

    `Spiel/index.html` ist die Vorlage für Vite und bleibt
    unberührt: Das Spiel läuft auch allein auf dem
    Entwicklungsserver, und dort gibt es weder `../symbole/` noch
    eine Homepage, auf die ein Rückweg zeigen könnte. Beides kommt
    erst hier dazu, wenn das Gebaute im Unterordner `spiel/` liegt.
    """
    if not os.path.exists(pfad):
        return
    with open(pfad, encoding="utf-8") as f:
        s = f.read()
    if "apple-touch-icon" not in s and "</title>" in s:
        s = s.replace("</title>", "</title>\n" + symbolzeilen("../"), 1)
    if 'id="zurueck"' not in s and "<body>" in s:
        s = s.replace("<body>", "<body>\n" + RUECKWEG, 1)
    if 'id="ladefehler"' not in s and "</body>" in s:
        s = s.replace("</body>", LADEWACHE + "\n</body>", 1)
    # Die Fassungskennung gegen den Browser-Cache. Die Dateien heißen
    # seit jeher gleich — `assets/index.js` —, damit ein Upload nie
    # halb danebengeht; dann muß die Kennung dafür sorgen, daß
    # niemand die alte Fassung behält.
    s = re.sub(r'(src="\./assets/index\.js)"', rf'\1?v={fassung()}"', s)
    with open(pfad, "w", encoding="utf-8") as f:
        f.write(s)


def main():
    argumente = [a for a in sys.argv[1:] if not a.startswith("--")]
    schalter = {a for a in sys.argv[1:] if a.startswith("--")}
    ziel = argumente[0] if argumente else os.path.join(HIER, "dist")

    inhalt = inhalt_laden()
    os.makedirs(ziel, exist_ok=True)

    # Die Kachelpyramide ist erzeugt und nicht eingecheckt — fehlt sie,
    # wird sie jetzt gebaut (knapp eine halbe Minute).
    kacheln = os.path.join(QUELLE, "bilder", "karte")
    if not os.path.isdir(os.path.join(kacheln, "0")):
        print("  Die Kartenkacheln fehlen, ich erzeuge sie …")
        for werkzeug in ("karte.py", "marker.py"):
            lauf = subprocess.run(
                [sys.executable, "-I",
                 os.path.join(HIER, "werkzeuge", werkzeug)],
                capture_output=True, text=True)
            if lauf.returncode != 0:
                sys.exit(lauf.stderr[-2000:])
            print("   ", lauf.stdout.strip().split("\n")[-1])

    markerdatei = os.path.join(kacheln, "marker.json")
    spielorte = lies_json(markerdatei) if os.path.exists(markerdatei) else []

    print(f"Bauen nach {ziel}")
    startseite(ziel, inhalt)
    kartenseite(ziel)
    analyseseiten(ziel, inhalt)
    gaestebuchseite(ziel)
    spielseite(ziel, "--ohne-spiel" not in schalter)
    sammlungsseiten(ziel, inhalt, spielorte)
    klangseite(ziel, inhalt)
    galerieseite(ziel, inhalt)
    einfache_seiten(ziel, inhalt)

    for name in ("stil", "skript", "schriften", "animation", "klaenge",
                 "symbole", "leaflet"):
        n = kopieren(os.path.join(QUELLE, name), os.path.join(ziel, name))
        print(f"  {name}: {n} Dateien")
    if "--ohne-karte" in schalter:
        # Die Kacheln sind der größte Posten; beim schnellen Durchlauf
        # bleiben sie, wie sie liegen.
        print("  Bilder: übersprungen (--ohne-karte)")
    else:
        print(f"  Bilder: {kopieren(os.path.join(QUELLE, 'bilder'), os.path.join(ziel, 'bilder'))} Dateien")
        analysebilder(ziel)

    # Die Apache-Regeln. Sie liegt in der Quelle unter einem Namen
    # ohne Punkt, damit sie niemand übersieht.
    regeln = os.path.join(QUELLE, "htaccess.txt")
    if os.path.exists(regeln):
        shutil.copy2(regeln, os.path.join(ziel, ".htaccess"))
        print("  .htaccess: 1 Datei")

    php_kopieren(ziel)

    wurzelsymbol = os.path.join(QUELLE, "symbole", "favicon.ico")
    if os.path.exists(wurzelsymbol):
        shutil.copy2(wurzelsymbol, os.path.join(ziel, "favicon.ico"))

    if "--ohne-spiel" not in schalter:
        spiel_bauen(ziel)

    seiten = sum(1 for _, _, fs in os.walk(ziel) for f in fs
                 if f.endswith(".html"))
    print(f"\n{seiten} Seiten in {ziel}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
