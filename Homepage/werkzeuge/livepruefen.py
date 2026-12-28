#!/usr/bin/env python3
"""Prüft die hochgeladene Seite — kommt wirklich alles an?

`pruefen.py` sieht sich an, was in `dist/` liegt. Das sagt nichts
darüber, was auf dem Webserver angekommen ist. Genau dort lag der
Fehler, der das Spiel auf nippon-museum.de einen Tag lang schwarz
ließ: Die Seite verwies auf eine Datei, die beim Hochladen
zurückgeblieben war.

    python3 Homepage/werkzeuge/livepruefen.py https://nippon-museum.de

Geprüft wird, was eine Seite zum Laufen braucht — Skripte,
Stilvorlagen, das Spiel und seine Dateien —, nicht jedes der
siebzehnhundert Bilder. Dafür ist `pruefen.py` da.
"""
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

#: Die Seiten, die geprüft werden. Mehr braucht es nicht: Was auf
#: ihnen hängt, hängt überall.
SEITEN = [
    ("", "die Startseite"),
    ("spielen.html", "die Spielseite"),
    ("spiel/index.html", "das Spiel selbst"),
    ("karte.html", "die Karte"),
    ("analyse.html", "die Analyse"),
    ("analyse/kampfsystem.html", "ein Analysedokument"),
]

#: Woran eine Seite hängt. Bilder bleiben außen vor — sie sind viele,
#: und ein fehlendes Bild legt nichts lahm.
TRAEGER = re.compile(
    r'(?:src|href)="([^"]+\.(?:js|css|json|webmanifest))(?:\?[^"]*)?"')

#: Die Fassungsnummer, die das Spiel bei jedem Bau mitbekommt.
FASSUNGSNUMMER = re.compile(r'"(\d{6}\.\d{4})"')


def spielfassung(wurzel):
    """Welcher Stand des Spiels liegt oben? Liefert `JJMMTT.HHMM`.

    Die Nummer steht in `assets/index.js`, wohin Vite sie beim Bauen
    schreibt. Sie zu sehen beantwortet die Frage, die man nach jedem
    Hochladen hat: Ist das jetzt der neue Stand?
    """
    code, inhalt = holen(urllib.parse.urljoin(wurzel, "spiel/assets/index.js"))
    if code != 200:
        return None
    treffer = FASSUNGSNUMMER.search(inhalt)
    return treffer.group(1) if treffer else None


def holen(adresse, nur_kopf=False):
    """Eine Adresse abrufen. Liefert (Code, Inhalt oder Fehlertext)."""
    anfrage = urllib.request.Request(
        adresse, method="HEAD" if nur_kopf else "GET",
        # Ein neutraler Name: Der Server soll uns nicht für einen
        # Browser halten und auch nichts über den Nutzer erfahren.
        headers={"User-Agent": "nippon-livepruefen/1",
                 "Cache-Control": "no-cache"})
    try:
        with urllib.request.urlopen(anfrage, timeout=25) as antwort:
            roh = b"" if nur_kopf else antwort.read()
            return antwort.status, roh.decode("utf-8", "replace")
    except urllib.error.HTTPError as f:
        return f.code, ""
    except Exception as f:                      # Netz, Zeit, Name
        return 0, str(f)


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        return 2
    wurzel = sys.argv[1].rstrip("/") + "/"
    fehler = []
    gesehen = set()
    geprueft = 0

    for pfad, was in SEITEN:
        adresse = urllib.parse.urljoin(wurzel, pfad)
        code, inhalt = holen(adresse)
        geprueft += 1
        if code != 200:
            fehler.append(f"{was}: HTTP {code}  {pfad or '/'}")
            print(f"  ✗ {was:24} HTTP {code}")
            continue
        traeger = TRAEGER.findall(inhalt)
        schlecht = 0
        for ziel in traeger:
            if ziel.startswith(("http://", "https://", "//")):
                continue
            volle = urllib.parse.urljoin(adresse, ziel)
            if volle in gesehen:
                continue
            gesehen.add(volle)
            c, _ = holen(volle, nur_kopf=True)
            geprueft += 1
            if c != 200:
                schlecht += 1
                fehler.append(f"{was}: HTTP {c}  {ziel}")
        zeichen = "✓" if not schlecht else "✗"
        print(f"  {zeichen} {was:24} {len(traeger)} Verweise"
              + (f", {schlecht} fehlen" if schlecht else ""))

    stand = spielfassung(wurzel)
    if stand:
        print(f"  · Spielfassung oben: {stand}"
              f"  ({stand[4:6]}.{stand[2:4]}.20{stand[:2]}"
              f" um {stand[7:9]}:{stand[9:11]})")

    print()
    if fehler:
        print(f"  {len(fehler)} Fehler:")
        for f in fehler:
            print(f"    {f}")
        print()
        print("  Fehlt etwas, das lokal da ist, dann ist der Upload")
        print("  unvollständig — nicht der Cache. Noch einmal hochladen,")
        print("  und dabei dist/ vollständig übertragen (auch .htaccess).")
        return 1
    print(f"  {geprueft} Adressen geprüft, alles da")
    return 0


if __name__ == "__main__":
    sys.exit(main())
