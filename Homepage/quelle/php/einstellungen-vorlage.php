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

    'geheimnis' => 'HIER-EIN-LANGES-ZUFAELLIGES-GEHEIMNIS-EINTRAGEN',
];
