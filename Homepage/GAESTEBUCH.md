# Das Gästebuch einrichten

Einmalig, auf dem Webserver. Danach läuft es von allein; `bauen.py`
und der Upload kümmern sich um den Rest.

Warum es so gebaut ist, steht in
[E-031](../Dokumentation/Entscheidungen.md).

## Was wohin gehört

```
htdocs/                        ← das wird hochgeladen
  gaestebuch.html              Seite      (aus bauen.py)
  gaestebuch.php               Annahme    (aus quelle/php/)
  freigabe.php                 Freigabe   (aus quelle/php/)
  gaestebuch-kern.php          Gemeinsames
  einstellungen.php            ← VON HAND, einmal, nie hochladen
  .htaccess                    sperrt Kern und Daten

gaestebuch-daten/              ← NEBEN htdocs, nicht darin!
  wartend/<kennung>.json       was auf Freigabe wartet
  oeffentlich.json             was auf der Seite steht
  spuren/                      die Zeitsperre je Adresse
```

**Der wichtigste Punkt:** `gaestebuch-daten/` liegt **außerhalb** des
Verzeichnisses, das hochgeladen wird. Läge es darin, würde der
nächste Upload die Einträge überschreiben — und aus dem Netz wäre es
auch erreichbar.

## Die vier Schritte

**1. Ein Geheimnis erzeugen.** Es signiert die Freigabelinks:

```bash
php -r "echo bin2hex(random_bytes(32)), PHP_EOL;"
```

**2. `einstellungen.php` anlegen.** `einstellungen-vorlage.php` ist
schon auf dem Server — kopieren, umbenennen, ausfüllen:

| Feld | was hinein muß |
|---|---|
| `adresse` | `https://nippon-museum.de`, ohne Schrägstrich am Ende |
| `ablage` | der Pfad zu `gaestebuch-daten`, **außerhalb** von `htdocs` |
| `empfaenger` | wohin die Freigabemail geht |
| `absender` | eine Adresse **dieser Domain**, sonst hält der empfangende Server sie für Spam |
| `geheimnis` | was aus Schritt 1 kam |

**3. Rechte setzen.** Die Einstellungen soll niemand lesen können,
das Datenverzeichnis muß PHP beschreiben dürfen:

```bash
chmod 600 einstellungen.php
mkdir -p ../gaestebuch-daten && chmod 770 ../gaestebuch-daten
```

**4. Nachsehen, ob es geht.** `https://nippon-museum.de/gaestebuch.php`
muß `[]` zeigen — eine leere Liste. Kommt statt dessen „Das Gästebuch
ist noch nicht eingerichtet", fehlt die Datei aus Schritt 2.

## Wie es dann läuft

1. Jemand schreibt einen Eintrag
2. Die fünf Filter prüfen ihn (E-031)
3. Übersteht er sie, landet er in `wartend/` — **nicht** auf der Seite
4. Sie bekommen eine Mail mit dem Eintrag und zwei Links
5. **Freigeben** verschiebt ihn in `oeffentlich.json` und er steht da
6. **Verwerfen** löscht ihn

Ein Eintrag erscheint also nie, ohne daß Sie ihn gesehen haben.

## Was Sie wissen sollten

**Die Mailadresse des Schreibers** wandert nie auf die Seite. Sie
steht in der wartenden Datei und verschwindet mit ihr — in
`oeffentlich.json` gibt es das Feld gar nicht.

**Die IP-Adresse** wird in der wartenden Datei vermerkt, für den
Fall, daß jemand hartnäckig stört. Auch sie verschwindet mit der
Freigabe oder dem Verwerfen.

**Beides zusammen heißt:** Sobald Sie entschieden haben, ist von dem
Besucher nichts mehr gespeichert als das, was er öffentlich schreiben
wollte. Ein Absatz dazu gehört trotzdem auf die Datenschutzseite —
das ist keine Rechtsberatung, nur der naheliegende Hinweis.

**Einen Eintrag nachträglich entfernen** geht von Hand: in
`oeffentlich.json` den Block löschen. Es ist eine gewöhnliche
JSON-Datei.

**Ein Backup** ist einfach: `gaestebuch-daten/oeffentlich.json`
sichern, mehr braucht es nicht.

## Wenn etwas nicht geht

| Was zu sehen ist | woran es liegt |
|---|---|
| „noch nicht eingerichtet" | `einstellungen.php` fehlt |
| „Der Eintrag ließ sich nicht ablegen" | Rechte am Datenverzeichnis |
| Keine Mail | `absender` gehört nicht zur Domain, oder der Hoster sperrt `mail()` |
| „Die Liste ließ sich nicht speichern" | Rechte am Datenverzeichnis |
| Der Link aus der Mail sagt „stimmt nicht" | das Geheimnis wurde seither geändert |
