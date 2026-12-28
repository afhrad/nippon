<?php
/**
 * Die Einstellungen des Gästebuchs.
 *
 * **Diese Datei gehört nicht ins Repository.** Sie trägt ein
 * Geheimnis und eine Mailadresse. Zum Einrichten:
 *
 *   1. Als `einstellungen.php` neben die anderen PHP-Dateien legen
 *   2. Ein Geheimnis eintragen, zum Beispiel aus:
 *        php -r "echo bin2hex(random_bytes(32)), PHP_EOL;"
 *   3. Die Adressen eintragen
 *   4. Die Datei auf 0600 setzen, das Datenverzeichnis auf 0770
 */

return [
    // Woher die Links in der Mail kommen — ohne Schrägstrich am Ende.
    'adresse' => 'https://nippon-museum.de',

    // Wo die Einträge liegen. **Außerhalb dessen, was hochgeladen
    // wird**, sonst überschreibt der nächste Upload sie. Bei einem
    // Paket, dessen Webwurzel `htdocs/` ist, liegt es daneben.
    'ablage' => __DIR__ . '/../gaestebuch-daten',

    // Wer die Freigabemail bekommt.
    'empfaenger' => 'hier@eintragen.example',

    // Als wer sie verschickt wird. Muß zur Domain gehören, sonst
    // hält der empfangende Server sie für Spam.
    'absender' => 'gaestebuch@nippon-museum.de',

    // Das Geheimnis für die Signaturen. Lang, zufällig, nie teilen.
    // Wird es geändert, verfallen alle offenen Freigabelinks.
    // Der Schlüssel für `wartend.php`, die Übersicht der Einträge,
    // die auf eine Entscheidung warten. Mindestens 16 Zeichen.
    // Dieselbe Zeile wie beim Geheimnis erzeugt ihn:
    //     php -r "echo bin2hex(random_bytes(16)), PHP_EOL;"
    'schluessel' => '',

    // --- Wie die Mail verschickt wird ----------------------------

    //

    // Bleibt `smtp_wirt` leer, nimmt das Gästebuch PHPs mail().

    // Das kostet keine Einrichtung, ist aber unzuverlässig: Es

    // meldet auch dann Erfolg, wenn die Mail nie ankommt.

    //

    // Mit einem Eintrag hier redet das Gästebuch selbst mit dem

    // Mailserver und sagt hinterher, was er geantwortet hat.

    //

    // Beim eigenen Hoster, etwa Host Europe:

    //     'smtp_wirt' => 'smtp.hosteurope.de', 'smtp_tor' => 587

    //

    // Bei Microsoft 365: 'smtp.office365.com', Port 587 — aber

    // Microsoft schaltet die Anmeldung mit Kennwort gerade ab

    // (Fehler 5.7.30). Wo es noch geht, geht es vielleicht nicht

    // mehr lange; der SMTP-Server des Hosters ist der ruhigere Weg.

    'smtp_wirt' => '',

    'smtp_tor' => 587,          // 587 mit STARTTLS, 465 verschlüsselt

    'smtp_nutzer' => '',        // meist die volle Mailadresse

    'smtp_kennwort' => '',      // darum gehört diese Datei auf 0600


    'geheimnis' => 'HIER-EIN-LANGES-ZUFAELLIGES-GEHEIMNIS-EINTRAGEN',
];
