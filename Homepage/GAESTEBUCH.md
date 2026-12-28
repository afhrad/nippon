# Das Gästebuch einrichten

Einmalig, auf dem Webserver. Danach läuft es von allein.

Es verschickt **keine Mail**. Einträge sammeln sich auf dem Server,
und wenn Sie hineinsehen, steht da, was wartet. Warum das so ist,
steht in [E-034](../Dokumentation/Entscheidungen.md).

## Was wohin gehört

```
htdocs/                        ← das wird hochgeladen
  gaestebuch.html              Seite      (aus bauen.py)
  gaestebuch.php               Annahme
  wartend.php                  Ihre Verwaltung
  gaestebuch-kern.php          Gemeinsames
  einstellungen.php            ← VON HAND, einmal, nie hochladen
  .htaccess                    sperrt Kern und Daten

gaestebuch-daten/              ← NEBEN htdocs, nicht darin!
  wartend/<kennung>.json       was auf Ihre Entscheidung wartet
  oeffentlich.json             was auf der Seite steht
  spuren/                      die Zeitsperre je Adresse
```

**Der wichtigste Punkt:** `gaestebuch-daten/` liegt **außerhalb** des
Verzeichnisses, das hochgeladen wird. Läge es darin, würde der
nächste Upload die Einträge überschreiben — und aus dem Netz wäre es
auch erreichbar.

## Die vier Schritte

**1. Zwei Zufallsfolgen erzeugen.** Die eine wird Ihr Zugang, die
andere unterschreibt die Formular-Tickets:

```bash
php -r "echo bin2hex(random_bytes(16)), PHP_EOL;"   # schluessel
php -r "echo bin2hex(random_bytes(32)), PHP_EOL;"   # geheimnis
```

**2. `einstellungen.php` anlegen.** `einstellungen-vorlage.php` ist
schon auf dem Server — kopieren, umbenennen, drei Felder ausfüllen:

| Feld | was hinein muß |
|---|---|
| `ablage` | der Pfad zu `gaestebuch-daten`, **außerhalb** von `htdocs` |
| `schluessel` | die kurze Folge aus Schritt 1 |
| `geheimnis` | die lange Folge aus Schritt 1 |

**3. Rechte setzen.**

```bash
chmod 600 einstellungen.php
mkdir -p ../gaestebuch-daten && chmod 770 ../gaestebuch-daten
```

**4. Die Verwaltung als Lesezeichen anlegen.**

```
https://nippon-museum.de/wartend.php?schluessel=IHR-SCHLÜSSEL
```

**Das ist Ihr Zugang zum Gästebuch.** Dort steht, was wartet, und
dort entscheiden Sie. Ohne den richtigen Schlüssel antwortet die
Seite mit 404, als gäbe es sie nicht.

Geht etwas nicht, sagt `gaestebuch.php` im Browser, was fehlt: Eine
leere Liste `[]` heißt, alles ist eingerichtet.

## Wie es läuft

1. Jemand schreibt einen Eintrag
2. Die fünf Filter prüfen ihn
3. Übersteht er sie, landet er in `wartend/` — **nicht** auf der Seite
4. Beim nächsten Blick in Ihr Lesezeichen steht er da
5. **Freigeben** macht ihn sichtbar, **Verwerfen** löscht ihn

Ein Eintrag erscheint nie, ohne daß Sie ihn gesehen haben. Da nichts
drängt und nichts benachrichtigt, kann er ein paar Tage warten —
dem Gästebuch macht das nichts.

## Was Sie wissen sollten

**Die Mailadresse des Schreibers** wandert nie auf die Seite. Sie
steht in der wartenden Datei, Sie sehen sie in der Verwaltung, und
sie verschwindet mit Ihrer Entscheidung. Wollen Sie jemandem
antworten, schreiben Sie von Hand aus Ihrem Mailprogramm.

**Die IP-Adresse** wird in der wartenden Datei vermerkt, für den
Fall, daß jemand hartnäckig stört. Auch sie verschwindet mit der
Entscheidung.

**Beides zusammen heißt:** Sobald Sie entschieden haben, ist von dem
Besucher nichts mehr gespeichert als das, was er öffentlich
schreiben wollte.

**Einen Eintrag nachträglich entfernen** geht von Hand: in
`oeffentlich.json` den Block löschen. Es ist eine gewöhnliche
JSON-Datei.

**Ein Backup** ist einfach: `oeffentlich.json` sichern, mehr braucht
es nicht.

**Zum Schlüssel in der Adreßzeile:** Das ist kein
Hochsicherheitsschloß — er steht damit auch in den
Serverprotokollen. Für ein Gästebuch reicht es. Wer ihn nicht kennt,
sieht eine 404. Soll er einmal gewechselt werden: neue Folge
erzeugen, in `einstellungen.php` eintragen, Lesezeichen erneuern.

## Wenn etwas nicht geht

| Was zu sehen ist | woran es liegt |
|---|---|
| „noch nicht eingerichtet" | `einstellungen.php` fehlt |
| 404 trotz Schlüssel | er stimmt nicht mit `einstellungen.php` überein |
| „Nicht eingerichtet" auf `wartend.php` | der `schluessel` fehlt oder ist zu kurz |
| „Der Eintrag ließ sich nicht ablegen" | Rechte am Datenverzeichnis |
| „Die Liste ließ sich nicht speichern" | Rechte am Datenverzeichnis |

## Beim Umstieg von der Mailfassung

Lag auf dem Server schon die ältere Fassung mit Mailversand, dann
liegen dort noch `freigabe.php` und vielleicht `smtp.php`. **Beide
von Hand löschen** — `freigabe.php` ist ein zweiter Weg ins
Gästebuch, den niemand mehr im Blick hat. In `einstellungen.php`
können `adresse`, `empfaenger`, `absender` und alle `smtp_*` weg;
sie werden nicht mehr gelesen.
