# Projektziele

## Das Vorhaben in einem Satz

*Nippon* (C64, 1986–1988) wird als Webanwendung neu geschrieben: inhaltlich
vollständig und dem Original treu, technisch und in der Bedienung auf heutigem Stand.

## Leitlinie

> Ein Spieler von damals soll sein Spiel wiedererkennen.
> Ein Spieler von heute soll es spielen können, ohne es erklärt zu bekommen.

Wo diese beiden Ziele kollidieren, hat **Wiedererkennbarkeit beim Spielinhalt**
Vorrang und **Zugänglichkeit bei der Bedienung**.

## Was unverändert bleibt

Diese Dinge machen das Spiel aus. Sie werden übernommen, auch wenn sie
eigenwillig sind:

- **Die Spielwelt.** Geografie, Städte, Wege — die Karte bleibt die Karte.
- **Die Geschichte und ihre Texte.** Quests, Dialoge, Rätsel, Artefakte. Die
  Originaltexte werden übernommen, nicht neu formuliert.
- **Die Spielregeln.** Charakterwerte, Kampfberechnung, Magie, Handel, Wirtschaft.
  Formeln werden aus dem Assembler übernommen, nicht neu erfunden oder „ausbalanciert".
- **Der Schwierigkeitsgrad** und damit das Spielgefühl.
- **Die Gestaltung.** Grafik, Farbwelt und Musik bleiben als Vorlage erkennbar.

## Was modernisiert werden darf

- **Die Steuerung.** Das Original bedient sich mit Joystick und Tastatur in einer
  Zeit ohne Maus. Zeitgemäß: Maus, Tastatur, Gamepad, sinnvolle Mehrfachbelegung.
- **Die Benutzerführung.** Menüs, Inventar, Statusanzeigen dürfen übersichtlicher
  werden, ohne Informationen hinzuzufügen oder wegzunehmen.
- **Das Laden.** Ladezeiten und Diskettenwechsel entfallen vollständig. Die Welt
  ist nahtlos.
- **Speicherstände.** Mehrere Spielstände, jederzeit, im Browser.
- **Die Darstellung.** Freie Fenstergröße, saubere Skalierung, flüssige Bewegung.
  Die Bildgestaltung bleibt, die technischen Grenzen von 1986 nicht.
- **Komfort,** sofern er die Schwierigkeit nicht verändert: Karte, Questübersicht,
  Protokoll des Geschehens.

## Was ausdrücklich nicht Ziel ist

- Kein Remake mit neuer Grafik, das das Original nur noch zitiert.
- Keine neuen Spielinhalte, Gebiete oder Figuren — jedenfalls nicht, bevor das
  Original vollständig läuft.
- Keine Mehrspielerfunktion, keine Online-Dienste, keine Konten.
- Keine Nachbildung der C64-Hardware. Was wie ein Hardware-Zwang aussieht
  (Sprite-Grenzen, Farbbeschränkungen, Zeichensatz), wird übernommen, wenn es das
  Spiel prägt, und fallengelassen, wenn es nur Einschränkung war.

## Rechtliches ✅

Das Spiel erschien 1988 bei **Markt & Technik**. **Markt & Technik hat sämtliche
Rechte an Nippon an die Autoren zurückgegeben.** Die Rechte liegen damit bei
**Thorsten Sommermann und Rüdiger Hoppe**, die das Spiel gemeinsam entwickelt haben.
(Auskunft TS, Sitzung 1.)

Das Projekt steht rechtlich also auf sicherem Boden. Zwei Punkte bleiben praktisch
zu beachten:

- Die Rechte liegen bei **beiden** Autoren. Entscheidungen über eine
  Veröffentlichung betreffen daher auch Rüdiger Hoppe.
- Es werden **keine Commodore-ROMs** benötigt, weil nicht emuliert wird
  ([E-001](Entscheidungen.md)). Damit entfällt die einzige Rechtsfrage, die nicht
  die Autoren selbst betrifft.

## Grobe Reihenfolge

1. **Analyse** — Welt, Regeln, Datenformate verstehen und dokumentieren (läuft).
2. **Daten herauslösen** — Karten, Städte, Texte, Grafik, Musik in moderne Formate.
3. **Gerüst** — Technische Entscheidungen treffen, Projekt aufsetzen.
4. **Spielkern** — Welt, Bewegung, Darstellung.
5. **Spielregeln** — Kampf, Charakterentwicklung, Handel, Magie.
6. **Inhalt** — Städte, Figuren, Quests, Geschichte.
7. **Feinschliff** — Bedienung, Ton, Speicherstände.

Die Punkte 1 und 2 bestimmen den Erfolg des Projekts. Sie werden nicht abgekürzt.
