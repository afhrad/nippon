<?php
/**
 * Die Einstellungen des Gästebuchs.
 *
 * Diese Datei kopieren als `einstellungen.php` und ausfüllen. Sie
 * steht in `.gitignore`, wird nie hochgeladen und ist von der
 * `.htaccess` gesperrt — denn sie trägt zwei Geheimnisse.
 *
 *     chmod 600 einstellungen.php
 *
 * Wie alles zusammenhängt, steht in Homepage/GAESTEBUCH.md.
 */
declare(strict_types=1);

return [
    // Wo die Einträge liegen. **Außerhalb** des Verzeichnisses, das
    // hochgeladen wird — sonst überschreibt der nächste Upload sie,
    // und aus dem Netz wären sie auch erreichbar.
    'ablage' => __DIR__ . '/../gaestebuch-daten',

    // Der Schlüssel für `wartend.php`, wo die Einträge verwaltet
    // werden. Diese Adresse ist Ihr Zugang zum Gästebuch — legen Sie
    // sie als Lesezeichen an:
    //
    //     https://nippon-museum.de/wartend.php?schluessel=...
    //
    // Mindestens 16 Zeichen. So erzeugt:
    //     php -r "echo bin2hex(random_bytes(16)), PHP_EOL;"
    'schluessel' => '',

    // Unterschreibt die Formular-Tickets, mit denen zu schnelles
    // Absenden erkannt wird. Nie weitergeben.
    //     php -r "echo bin2hex(random_bytes(32)), PHP_EOL;"
    'geheimnis' => '',
];
