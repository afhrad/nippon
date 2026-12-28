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
| `schluessel` | noch so eine Zufallsfolge, für die Übersicht (Schritt 5) |

**3. Rechte setzen.** Die Einstellungen soll niemand lesen können,
das Datenverzeichnis muß PHP beschreiben dürfen:

```bash
chmod 600 einstellungen.php
mkdir -p ../gaestebuch-daten && chmod 770 ../gaestebuch-daten
```

**4. Nachsehen, ob es geht.** `https://nippon-museum.de/gaestebuch.php`
muß `[]` zeigen — eine leere Liste. Kommt statt dessen „Das Gästebuch
ist noch nicht eingerichtet", fehlt die Datei aus Schritt 2.

**5. Die Übersicht als Lesezeichen.** Rufen Sie einmal auf:

```
https://nippon-museum.de/wartend.php?schluessel=IHR-SCHLÜSSEL
```

Diese Seite zeigt, was auf eine Entscheidung wartet, und läßt von
dort freigeben oder verwerfen. **Legen Sie sie als Lesezeichen an.**
Sie ist der Weg, der auch dann funktioniert, wenn keine Mail ankommt
— und das kommt öfter vor, als einem lieb ist.

Ohne den richtigen Schlüssel antwortet die Seite mit 404, als gäbe
es sie nicht. Das ist kein Hochsicherheitsschloß: Der Schlüssel steht
in der Adreßzeile und damit in den Serverprotokollen. Für diesen
Zweck reicht es.

## Wie es dann läuft

1. Jemand schreibt einen Eintrag
2. Die fünf Filter prüfen ihn (E-031)
3. Übersteht er sie, landet er in `wartend/` — **nicht** auf der Seite
4. Sie bekommen eine Mail mit dem Eintrag und zwei Links — **oder**
   Sie sehen ihn in der Übersicht `wartend.php`
5. **Freigeben** verschiebt ihn in `oeffentlich.json` und er steht da
6. **Verwerfen** löscht ihn

Beide Wege führen zum selben Ziel. Die Mail ist bequemer, die
Übersicht ist verläßlicher.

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
| Keine Mail | siehe den eigenen Abschnitt unten |
| „Die Liste ließ sich nicht speichern" | Rechte am Datenverzeichnis |
| Der Link aus der Mail sagt „stimmt nicht" | das Geheimnis wurde seither geändert |

## Wenn keine Mail ankommt

Das ist der häufigste Ärger mit PHP-Mail, und es hat eine
unangenehme Eigenschaft: **PHPs `mail()` meldet auch dann Erfolg,
wenn die Mail nie ankommt.** Die Funktion sagt nur, daß der Server
sie entgegengenommen hat — was danach geschieht, erfährt sie nicht.
Ein Fehlervermerk erscheint deshalb nur bei harten Fehlern.

**Zuerst die Entwarnung:** Der Eintrag ist nicht verloren. Er liegt
in `wartend/` und steht in der Übersicht. Öffnen Sie
`wartend.php?schluessel=…` — ist er dort, hat das Gästebuch alles
richtig gemacht und nur die Benachrichtigung fehlt.

Dann der Reihe nach:

**1. Im Spam-Ordner nachsehen.** Eine Mail, die ein Server an sich
selbst schickt, landet dort erstaunlich oft.

**2. Den Absender prüfen.** `absender` muß eine Adresse **dieser
Domain** sein, also etwas wie `gaestebuch@nippon-museum.de`. Eine
fremde Adresse — eine GMX- oder Gmail-Adresse etwa — lassen die
meisten Empfänger durchfallen, weil der Server nicht berechtigt ist,
in deren Namen zu schreiben (SPF).

**3. Die Mailprobe schicken.** In der Übersicht gibt es dafür einen
Link. Sagt sie „Der Server hat die Mail nicht angenommen", ist
`mail()` bei Ihrem Hoster gesperrt. Sagt sie, die Mail sei übergeben
worden, und es kommt trotzdem nichts an, liegt es am Weg dahinter.

**4. Beim Hoster nachsehen.** Manche Tarife schalten `mail()` ab
oder verlangen, daß über SMTP mit Anmeldung verschickt wird.

Hilft nichts davon, dann stellen Sie auf SMTP um — oder verzichten
auf die Mail. Die Übersicht als Lesezeichen genügt vollkommen.

## Der Versand über SMTP

`mail()` wirft die Nachricht über den Zaun und sieht nicht hin.
Beim Versand über SMTP redet das Gästebuch selbst mit dem
Mailserver und sagt hinterher, was er geantwortet hat. Scheitert
es, steht in der Übersicht, woran — mitsamt dem Gespräch.

Vier Zeilen in `einstellungen.php`:

```php
'smtp_wirt'     => 'smtp.hosteurope.de',
'smtp_tor'      => 587,
'smtp_nutzer'   => 'gaestebuch@nippon-museum.de',
'smtp_kennwort' => '…',
```

Dann in der Übersicht die **Mailprobe** schicken. Sie zeigt das
ganze Gespräch mit dem Server.

**Port 587** spricht erst offen und schaltet mit STARTTLS um,
**465** ist von der ersten Zeile an verschlüsselt. Beides geht;
unverschlüsselt verschickt das Gästebuch nichts, auch dann nicht,
wenn der Server es anböte.

### Zum Kennwort

Es steht im Klartext in `einstellungen.php` — anders kann sich ein
Programm nicht anmelden. Darum:

- `chmod 600`, damit nur Ihr Benutzerkonto sie lesen kann
- Sie steht in `.gitignore` und wird nie hochgeladen
- Die `.htaccess` sperrt sie zusätzlich
- Nehmen Sie ein **eigenes Postfach** fürs Gästebuch, nicht Ihr
  persönliches. Kommt die Datei doch einmal jemandem in die Hände,
  ist nur dieses eine Postfach betroffen

Im Mitschnitt der Mailprobe erscheinen weder Kennwort noch
Benutzername — dort steht `***`.

### Microsoft 365

Hier ist Vorsicht geboten: **Microsoft schaltet die Anmeldung mit
Kennwort gerade ab.** Angekündigt ist, daß sie bei bestehenden
Mandanten Ende Dezember 2026 standardmäßig aus ist; die endgültige
Abschaltung soll 2027 folgen. Wo es heute noch geht, geht es
vielleicht nicht mehr lange.

Trifft es Sie, meldet die Mailprobe einen dieser Fehler, und das
Gästebuch sagt dazu, was er bedeutet:

| Fehler | was er heißt |
|---|---|
| `5.7.30` | Die Anmeldung mit Kennwort ist abgeschaltet — nötig wäre OAuth |
| `5.7.139` | SMTP ist für diesen Mandanten oder dieses Postfach gesperrt; ein Administrator kann es im Exchange-Admin-Center einschalten |
| `535` | Benutzername oder Kennwort falsch — bei Microsoft ist der Benutzername die **volle** Mailadresse |

**Der ruhigere Weg ist der SMTP-Server Ihres Hosters**, also
`smtp.hosteurope.de` statt `smtp.office365.com`. Der verlangt kein
OAuth und wird nicht abgeschaltet. Die Mail kommt dann von Ihrer
Domain, was ohnehin besser durch die Spamfilter geht.

Soll es trotzdem Microsoft sein, führt mittelfristig nur OAuth
dorthin. Das braucht eine App-Registrierung in Azure und einen
Token, der sich selbst erneuert — deutlich mehr als diese paar
Zeilen. Sagen Sie Bescheid, wenn es soweit ist.

### Wenn die Verbindung gar nicht zustande kommt

Meldet die Probe »Keine Verbindung«, sperrt Ihr Webhoster
wahrscheinlich ausgehende Verbindungen auf diesen Port. Das machen
manche, um Spam aus gekaperten Konten zu verhindern. Fragen Sie dort
nach, welcher Weg hinaus offen ist.
