<?php
/**
 * Das Gästebuch von nippon-museum.de — was beide Skripte brauchen.
 *
 * Kein Framework, keine Bibliothek, keine Datenbank. Die Einträge
 * liegen als JSON in einem Verzeichnis neben der Seite, das der
 * Upload nicht berührt (E-031).
 */

declare(strict_types=1);

/** Die Einstellungen liegen daneben und gehören nicht ins Repository. */
$vorlage = __DIR__ . '/einstellungen.php';
if (!is_file($vorlage)) {
    http_response_code(500);
    exit('Das Gästebuch ist noch nicht eingerichtet.');
}
/** @var array $EINST */
$EINST = require $vorlage;

/** Höchstlängen. Was darüber liegt, ist kein Gästebucheintrag. */
const NAME_MAX = 40;
const TEXT_MAX = 2000;
const ORT_MAX = 60;

/** Wie lange ein Formular gültig ist, und wie schnell es frühestens
 *  ausgefüllt sein kann. */
const TICKET_GILT = 7200;     // zwei Stunden
const TICKET_FRUEHESTENS = 4; // Sekunden

/** Wie oft dieselbe Adresse schreiben darf. */
const SPERRE = 600;           // zehn Minuten


/** Wo die Daten liegen. Legt das Verzeichnis an, wenn es fehlt. */
function ablage(string $unter = ''): string
{
    global $EINST;
    $pfad = rtrim($EINST['ablage'], '/') . ($unter ? '/' . $unter : '');
    if (!is_dir($pfad)) {
        mkdir($pfad, 0770, true);
    }
    return $pfad;
}

/**
 * Eine Signatur über beliebige Teile.
 *
 * Sie hält zweierlei zusammen: das Ticket des Formulars, damit
 * niemand die Zeitfalle umgeht, und den Freigabelink, damit niemand
 * ihn errät oder auf einen anderen Eintrag umbiegt. Der `zweck`
 * sorgt dafür, daß das eine nicht als das andere durchgeht.
 */
function signieren(string $zweck, string ...$teile): string
{
    global $EINST;
    $text = $zweck . "\0" . implode("\0", $teile);
    return substr(hash_hmac('sha256', $text, $EINST['geheimnis']), 0, 32);
}

/** Vergleich ohne Zeitverrat. */
function signatur_stimmt(string $erwartet, string $gegeben): bool
{
    return hash_equals($erwartet, $gegeben);
}

/** Die Adresse des Besuchers, gekürzt auf das, was wir brauchen. */
/**
 * Eine Nachricht verschicken — über SMTP, wenn eingerichtet, sonst
 * über `mail()`.
 *
 * `mail()` bleibt als Rückfall, weil es ohne jede Einrichtung
 * funktioniert. Verlassen sollte man sich nicht darauf: Es meldet
 * auch dann Erfolg, wenn die Nachricht nie ankommt. SMTP redet mit
 * dem Mailserver und sagt hinterher, was er geantwortet hat.
 *
 * @return array{0:bool,1:string} ging es, und wenn nicht: warum
 */
function nachricht_senden(string $an, string $betreff, string $rumpf,
                          array $kopf = []): array
{
    global $EINST;
    if (($EINST['smtp_wirt'] ?? '') !== '') {
        require_once __DIR__ . '/smtp.php';
        [$ging, $warum] = smtp_senden($EINST, $an, mime_betreff($betreff),
                                      $rumpf, $kopf);
        return [$ging, $warum];
    }
    $ging = @mail($an, mime_betreff($betreff), $rumpf, array_merge([
        'From' => $EINST['absender'],
        'Content-Type' => 'text/plain; charset=utf-8',
        'Content-Transfer-Encoding' => '8bit',
        'MIME-Version' => '1.0',
        'X-Mailer' => 'Nippon-Gaestebuch',
    ], $kopf), '-f' . $EINST['absender']);
    return [$ging, $ging ? ''
        : 'PHPs mail() hat die Nachricht nicht angenommen. Richten Sie '
        . 'den SMTP-Versand ein — siehe GAESTEBUCH.md.'];
}

/** Einen Betreff so kodieren, daß Umlaute überall ankommen (RFC 2047). */
function mime_betreff(string $roh): string
{
    if (preg_match('/^[\x20-\x7E]*$/', $roh)) return $roh;   // reines ASCII
    if (function_exists('mb_encode_mimeheader')) {
        return mb_encode_mimeheader($roh, 'UTF-8', 'B');
    }
    return '=?UTF-8?B?' . base64_encode($roh) . '?=';
}

function herkunft(): string
{
    $roh = $_SERVER['REMOTE_ADDR'] ?? '';
    return is_string($roh) ? substr($roh, 0, 45) : '';
}

/**
 * Die öffentliche Liste lesen.
 *
 * Sie enthält nur, was auf der Seite stehen darf: Name, Ort, Text,
 * Datum. Die Mailadresse des Schreibers steht hier nicht drin — sie
 * bleibt in der wartenden Datei und wird mit ihr gelöscht.
 */
function oeffentlich_lesen(): array
{
    $pfad = ablage() . '/oeffentlich.json';
    if (!is_file($pfad)) {
        return [];
    }
    $roh = file_get_contents($pfad);
    $liste = json_decode((string)$roh, true);
    return is_array($liste) ? $liste : [];
}

/**
 * Die öffentliche Liste schreiben — unteilbar.
 *
 * Erst in eine Nachbardatei, dann umbenennen: So sieht ein Besucher
 * nie eine halb geschriebene Datei, auch wenn er genau im falschen
 * Augenblick lädt.
 */
function oeffentlich_schreiben(array $liste): bool
{
    $pfad = ablage() . '/oeffentlich.json';
    $neben = $pfad . '.neu';
    $json = json_encode($liste,
        JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($json === false || file_put_contents($neben, $json, LOCK_EX) === false) {
        return false;
    }
    return rename($neben, $pfad);
}


/** Eine Antwort als JSON, und Schluß. */
function antworten(int $code, array $daten): never
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($daten, JSON_UNESCAPED_UNICODE);
    exit;
}

/** Eine Antwort als Seite, für den Betreiber im Browser. */
function seite_zeigen(string $titel, string $text, bool $gut = true): never
{
    header('Content-Type: text/html; charset=utf-8');
    header('Cache-Control: no-store');
    $t = htmlspecialchars($titel, ENT_QUOTES, 'UTF-8');
    $i = htmlspecialchars($text, ENT_QUOTES, 'UTF-8');
    $farbe = $gut ? '#2d7a3e' : '#b03a2e';
    echo <<<HTML
    <!DOCTYPE html>
    <html lang="de"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>$t | Nippon Museum</title>
    <style>
      body { font-family: system-ui, sans-serif; max-width: 34rem;
             margin: 14vh auto; padding: 0 1.4rem; line-height: 1.6;
             color: #333; }
      h1 { color: $farbe; font-size: 1.4rem; }
      a { color: #e42a36; }
    </style></head>
    <body><h1>$t</h1><p>$i</p>
    <p><a href="/gaestebuch.html">Zum Gästebuch</a></p></body></html>
    HTML;
    exit;
}
