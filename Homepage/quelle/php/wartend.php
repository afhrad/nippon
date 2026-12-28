<?php
/**
 * Die wartenden Einträge ansehen und entscheiden — ohne Mail.
 *
 * Der Freigabeprozeß hing anfangs ganz an der Mail: Kam sie nicht
 * an, war das Gästebuch unbedienbar und niemand erfuhr davon. Diese
 * Seite ist der zweite Weg. Sie zeigt, was wartet, läßt freigeben
 * und verwerfen, und sagt, ob der Mailversand klemmt.
 *
 * Geschützt durch einen Schlüssel aus `einstellungen.php`, der als
 * Parameter mitkommt. Legen Sie sich die Adresse als Lesezeichen an.
 * Das ist kein Hochsicherheitsschloß — der Schlüssel steht in der
 * Adreßzeile und damit in den Serverprotokollen —, aber es hält
 * jeden fern, der ihn nicht kennt, und mehr soll es nicht.
 */
declare(strict_types=1);
require __DIR__ . '/gaestebuch-kern.php';

header('Content-Type: text/html; charset=utf-8');
header('X-Robots-Tag: noindex, nofollow');

$schluessel = (string)($EINST['schluessel'] ?? '');
if ($schluessel === '' || strlen($schluessel) < 16) {
    seite_zeigen('Nicht eingerichtet',
        'In <code>einstellungen.php</code> fehlt ein <code>schluessel</code> '
        . 'mit mindestens 16 Zeichen.');
}
if (!hash_equals($schluessel, (string)($_GET['schluessel'] ?? ''))) {
    http_response_code(404);
    seite_zeigen('Nicht gefunden', 'Diese Seite gibt es nicht.');
}

$hier = '?schluessel=' . rawurlencode($schluessel);
$h = fn($t) => htmlspecialchars((string)$t, ENT_QUOTES, 'UTF-8');

// --- Eine Entscheidung, direkt von hier aus -------------------------
$meldung = '';
if (isset($_GET['tun'], $_GET['kennung'])) {
    $kennung = (string)$_GET['kennung'];
    if (preg_match('/^[0-9a-f]{16}$/', $kennung)) {
        $marke = signieren('freigabe:' . $_GET['tun'], $kennung);
        $ziel = 'freigabe.php?kennung=' . $kennung
              . '&tun=' . rawurlencode((string)$_GET['tun'])
              . '&marke=' . $marke;
        header('Location: ' . $ziel);
        exit;
    }
}

// --- Klemmt der Mailversand? ---------------------------------------
$fehlerdatei = ablage() . '/mailfehler.txt';
if (isset($_GET['fehler']) && $_GET['fehler'] === 'weg') {
    @unlink($fehlerdatei);
    header('Location: ' . $hier); exit;
}
$fehler = is_file($fehlerdatei) ? trim((string)@file_get_contents($fehlerdatei)) : '';

// --- Eine Mailprobe ------------------------------------------------
if (isset($_GET['probe'])) {
    $betreff = 'Gästebuch: eine Probe';
    $text = "Diese Mail ist eine Probe aus der Übersicht der wartenden\n"
          . "Einträge. Kommt sie an, geht der Versand.\n\n"
          . 'Abgeschickt am ' . date('d.m.Y H:i') . ".\n";

    if (($EINST['smtp_wirt'] ?? '') !== '') {
        // Mit Mitschnitt: Bei SMTP sagt der Server, woran es liegt,
        // und das ist bei der Fehlersuche alles wert.
        require_once __DIR__ . '/smtp.php';
        [$ging, $warum, $log] = smtp_senden($EINST, $EINST['empfaenger'],
            mime_betreff($betreff), $text, [], true);
        $weg = 'SMTP über ' . $h($EINST['smtp_wirt']) . ':'
             . (int)($EINST['smtp_tor'] ?? 587);
    } else {
        [$ging, $warum] = nachricht_senden($EINST['empfaenger'], $betreff, $text);
        $log = [];
        $weg = 'PHPs mail()';
    }

    if ($ging) {
        $meldung = '<p class="gut"><strong>Verschickt</strong> — ' . $weg . '. '
            . ($log
               ? 'Der Mailserver hat die Nachricht angenommen; sie ist unterwegs.'
               : 'Kommt sie nicht an, liegt es am Hoster oder am Spamfilter — '
                 . 'sehen Sie auch im Spam-Ordner nach. Verläßlich ist mail() nicht: '
                 . 'es meldet auch dann Erfolg, wenn nichts ankommt.')
            . '</p>';
    } else {
        $meldung = '<p class="schlecht"><strong>Nicht verschickt</strong> — '
            . $weg . '.<br>' . $h($warum) . '</p>';
    }
    if ($log) {
        $meldung .= '<details><summary>Das Gespräch mit dem Mailserver</summary><pre>'
            . $h(implode("\n", $log)) . '</pre></details>';
    }
}

// --- Was wartet ----------------------------------------------------
$wartend = [];
foreach (glob(ablage() . '/wartend/*.json') ?: [] as $datei) {
    $e = json_decode((string)@file_get_contents($datei), true);
    if (is_array($e)) { $e['kennung'] = basename($datei, '.json'); $wartend[] = $e; }
}
usort($wartend, fn($a, $b) => ($a['wann'] ?? '') <=> ($b['wann'] ?? ''));

$oeffentlich = oeffentlich_lesen();

// --- Anzeigen ------------------------------------------------------
$rumpf = $meldung;

if ($fehler !== '') {
    $rumpf .= '<div class="warnung"><p><strong>Der Mailversand klemmt.</strong> '
        . 'Die Einträge sind sicher — sie stehen unten und lassen sich von '
        . 'hier aus freigeben. Aber die Benachrichtigung kommt nicht durch:</p>'
        . '<pre>' . $h($fehler) . '</pre>'
        . '<p><a href="' . $h($hier) . '&amp;fehler=weg">Vermerk löschen</a></p></div>';
}

$rumpf .= '<p class="zeile"><strong>' . count($wartend) . '</strong> wartend, <strong>'
    . count($oeffentlich) . '</strong> im Gästebuch &nbsp;·&nbsp; '
    . '<a href="' . $h($hier) . '&amp;probe=1">Mailprobe schicken</a></p>';

if (!$wartend) {
    $rumpf .= '<p class="leer">Es wartet nichts.</p>';
}
foreach ($wartend as $e) {
    $k = $h($e['kennung']);
    $rumpf .= '<div class="eintrag">'
        . '<p class="kopf"><strong>' . $h($e['name'] ?? '') . '</strong>'
        . ($e['ort'] ?? '' ? ' <span class="ort">' . $h($e['ort']) . '</span>' : '')
        . ' <span class="wann">' . $h(substr((string)($e['wann'] ?? ''), 0, 16)) . '</span></p>';
    foreach (preg_split('/\n{2,}/', (string)($e['text'] ?? '')) as $absatz) {
        $rumpf .= '<p>' . nl2br($h($absatz)) . '</p>';
    }
    $rumpf .= '<p class="klein">'
        . ($e['mail'] ?? '' ? 'Mail: ' . $h($e['mail']) . ' &nbsp;·&nbsp; ' : '')
        . 'IP: ' . $h($e['ip'] ?? '—') . '</p>'
        . '<p class="knoepfe">'
        . '<a class="ja" href="' . $h($hier) . '&amp;tun=ja&amp;kennung=' . $k . '">Freigeben</a> '
        . '<a class="nein" href="' . $h($hier) . '&amp;tun=nein&amp;kennung=' . $k . '">Verwerfen</a>'
        . '</p></div>';
}

uebersicht_zeigen($rumpf);

/** Die Übersicht ausgeben. Eigene Ausgabe, weil `seite_zeigen` ihren
 *  Text escaped — hier ist er bewußt Auszeichnung, und alles, was von
 *  außen kommt, ist einzeln durch `$h` gegangen. */
function uebersicht_zeigen(string $rumpf): never
{
    echo <<<HTML
    <!DOCTYPE html>
    <html lang="de"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Wartende Einträge | Nippon Museum</title>
    <style>
      body { font-family: system-ui, sans-serif; max-width: 44rem;
             margin: 4vh auto; padding: 0 1.4rem; line-height: 1.6;
             color: #333; }
      h1 { color: #b03a2e; font-size: 1.5rem; }
      a { color: #e42a36; }
      .zeile { color: #666; border-bottom: 1px solid #ddd;
               padding-bottom: .8rem; }
      .leer { color: #888; font-style: italic; margin: 2.5rem 0; }
      .eintrag { border: 1px solid #ddd; border-radius: 4px;
                 padding: .2rem 1.1rem 1rem; margin: 1.3rem 0; }
      .kopf { border-bottom: 1px solid #eee; padding-bottom: .5rem; }
      .ort { color: #666; font-size: .9rem; }
      .wann { color: #999; font-size: .82rem; float: right; }
      .klein { color: #888; font-size: .8rem; }
      .knoepfe a { display: inline-block; padding: .4rem 1.1rem;
                   border-radius: 3px; text-decoration: none;
                   color: #fff; font-size: .9rem; }
      .ja { background: #2d7a3e; }
      .nein { background: #999; }
      .warnung { background: #fdf3f2; border-left: 4px solid #b03a2e;
                 padding: .9rem 1.2rem; margin: 1.4rem 0; }
      .warnung pre { font-size: .8rem; overflow-x: auto; color: #555; }
      .gut { background: #f0f8f2; border-left: 4px solid #2d7a3e;
             padding: .9rem 1.2rem; }
      .schlecht { background: #fdf3f2; border-left: 4px solid #b03a2e;
                  padding: .9rem 1.2rem; }
      details { margin: 1rem 0; }
      summary { cursor: pointer; color: #666; font-size: .9rem; }
      details pre { background: #2b2b2b; color: #ddd; padding: .9rem 1.1rem;
                    border-radius: 4px; font-size: .78rem; overflow-x: auto;
                    line-height: 1.45; }
    </style></head>
    <body><h1>Wartende Einträge</h1>
    $rumpf
    <p style="margin-top:3rem"><a href="/gaestebuch.html">Zum Gästebuch</a></p>
    </body></html>
    HTML;
    exit;
}
