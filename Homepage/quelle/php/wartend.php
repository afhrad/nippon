<?php
/**
 * Das Gästebuch verwalten: ansehen, freigeben, verwerfen.
 *
 * Die einzige Bedienoberfläche. Anfangs lief die Freigabe über
 * Links, die per Mail kamen — bis sich zeigte, daß auf diese Mail
 * kein Verlaß ist ([E-034]). Jetzt steht alles hier: ein Lesezeichen
 * genügt, und beim Hineinsehen steht da, was wartet.
 *
 * Geschützt durch einen Schlüssel aus `einstellungen.php`. Ohne ihn
 * antwortet die Seite mit 404, als gäbe es sie nicht. Das ist kein
 * Hochsicherheitsschloß — der Schlüssel steht in der Adreßzeile und
 * damit in den Serverprotokollen —, aber es hält jeden fern, der ihn
 * nicht kennt, und mehr soll es nicht.
 *
 * Entschieden wird per POST, nie über einen Link. Ein Link, der
 * etwas ändert, wird irgendwann von einem Browser vorgeladen oder
 * von einem Lesezeichendienst angetippt — und gibt dann Einträge
 * frei, die niemand gesehen hat.
 */
declare(strict_types=1);
require __DIR__ . '/gaestebuch-kern.php';

header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');
header('Referrer-Policy: no-referrer');   // der Schlüssel bleibt hier

$schluessel = (string)($EINST['schluessel'] ?? '');
if ($schluessel === '' || strlen($schluessel) < 16) {
    seite_zeigen('Nicht eingerichtet',
        'In einstellungen.php fehlt ein schluessel mit mindestens 16 Zeichen.',
        false);
}

// Der Schlüssel darf aus der Adresse oder aus dem Formular kommen.
$gegeben = (string)($_POST['schluessel'] ?? $_GET['schluessel'] ?? '');
if (!hash_equals($schluessel, $gegeben)) {
    http_response_code(404);
    seite_zeigen('Nicht gefunden', 'Diese Seite gibt es nicht.');
}

$h = fn($t) => htmlspecialchars((string)$t, ENT_QUOTES, 'UTF-8');
$hier = '?schluessel=' . rawurlencode($schluessel);
$meldung = '';

// --- Entscheiden ---------------------------------------------------
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $kennung = (string)($_POST['kennung'] ?? '');
    $tun = (string)($_POST['tun'] ?? '');
    if (!preg_match('/^[0-9a-f]{16}$/', $kennung)) {
        $meldung = '<p class="schlecht">Unbekannter Eintrag.</p>';
    } else {
        [$gut, $text] = entscheiden($kennung, $tun);
        $meldung = '<p class="' . ($gut ? 'gut' : 'schlecht') . '">'
                 . $h($text) . '</p>';
    }
    // Nach einem POST weiterleiten, damit ein Neuladen der Seite die
    // Entscheidung nicht ein zweites Mal auslöst.
    merken_und_weiter($meldung, $hier);
}

if (isset($_GET['sagt'])) {
    $gelesen = gemerktes_holen();
    if ($gelesen !== '') $meldung = $gelesen;
}

/** Freigeben oder verwerfen. @return array{0:bool,1:string} */
function entscheiden(string $kennung, string $tun): array
{
    $datei = ablage() . '/wartend/' . $kennung . '.json';
    if (!is_file($datei)) {
        return [false, 'Dieser Eintrag ist schon erledigt.'];
    }
    $eintrag = json_decode((string)@file_get_contents($datei), true);
    if (!is_array($eintrag)) {
        @unlink($datei);
        return [false, 'Der Eintrag war unlesbar und wurde gelöscht.'];
    }
    $wer = (string)($eintrag['name'] ?? '?');

    if ($tun === 'nein') {
        @unlink($datei);
        return [true, "Der Eintrag von „{$wer}“ wurde gelöscht."];
    }
    if ($tun !== 'ja') {
        return [false, 'Unklar, was geschehen soll.'];
    }

    // Freigeben: nur das Öffentliche übernehmen. Mailadresse und
    // Herkunft bleiben zurück und verschwinden mit der Datei.
    $liste = oeffentlich_lesen();
    foreach ($liste as $vorhanden) {
        if (($vorhanden['kennung'] ?? '') === $kennung) {
            @unlink($datei);
            return [true, 'Dieser Eintrag stand schon im Gästebuch.'];
        }
    }
    $liste[] = [
        'kennung' => $kennung,
        'name' => (string)($eintrag['name'] ?? ''),
        'ort' => (string)($eintrag['ort'] ?? ''),
        'text' => (string)($eintrag['text'] ?? ''),
        'wann' => (string)($eintrag['wann'] ?? date('c')),
    ];
    if (!oeffentlich_schreiben($liste)) {
        return [false, 'Die Liste ließ sich nicht speichern. Stimmen die '
            . 'Rechte am Datenverzeichnis?'];
    }
    @unlink($datei);
    return [true, "Der Eintrag von „{$wer}“ steht jetzt im Gästebuch."];
}

/** Die Meldung über die Weiterleitung hinwegretten. */
function merken_und_weiter(string $meldung, string $hier): never
{
    @file_put_contents(ablage() . '/.meldung', $meldung);
    header('Location: ' . $hier . '&sagt=1');
    exit;
}

function gemerktes_holen(): string
{
    $p = ablage() . '/.meldung';
    if (!is_file($p)) return '';
    $t = (string)@file_get_contents($p);
    @unlink($p);
    return $t;
}

// --- Was da ist ----------------------------------------------------
$wartend = [];
foreach (glob(ablage() . '/wartend/*.json') ?: [] as $datei) {
    $e = json_decode((string)@file_get_contents($datei), true);
    if (is_array($e)) { $e['kennung'] = basename($datei, '.json'); $wartend[] = $e; }
}
usort($wartend, fn($a, $b) => ($a['wann'] ?? '') <=> ($b['wann'] ?? ''));
$oeffentlich = oeffentlich_lesen();

// --- Anzeigen ------------------------------------------------------
$rumpf = $meldung;
$rumpf .= '<p class="zeile"><strong>' . count($wartend) . '</strong> wartet, <strong>'
    . count($oeffentlich) . '</strong> im Gästebuch &nbsp;·&nbsp; '
    . '<a href="/gaestebuch.html">ansehen</a></p>';

if (!$wartend) {
    $rumpf .= '<p class="leer">Es wartet nichts.</p>';
}
foreach ($wartend as $e) {
    $k = $h($e['kennung']);
    $rumpf .= '<div class="eintrag">'
        . '<p class="kopf"><strong>' . $h($e['name'] ?? '') . '</strong>'
        . (($e['ort'] ?? '') !== '' ? ' <span class="ort">' . $h($e['ort']) . '</span>' : '')
        . ' <span class="wann">' . $h(str_replace('T', ' ',
              substr((string)($e['wann'] ?? ''), 0, 16))) . '</span></p>';
    foreach (preg_split('/\n{2,}/', (string)($e['text'] ?? '')) as $absatz) {
        $rumpf .= '<p>' . nl2br($h($absatz)) . '</p>';
    }
    // Mailadresse und Herkunft nur zeigen, wenn es sie gibt — eine
    // Zeile »von —« sagt niemandem etwas.
    $neben = [];
    if (($e['mail'] ?? '') !== '') $neben[] = 'Antwort an ' . $h($e['mail']);
    if (($e['ip'] ?? '') !== '') $neben[] = 'von ' . $h($e['ip']);
    $rumpf .= ($neben
        ? '<p class="klein">' . implode(' &nbsp;·&nbsp; ', $neben) . '</p>' : '')
        . '<form method="post" class="knoepfe">'
        . '<input type="hidden" name="schluessel" value="' . $h($schluessel) . '">'
        . '<input type="hidden" name="kennung" value="' . $k . '">'
        . '<button class="ja" name="tun" value="ja">Freigeben</button> '
        . '<button class="nein" name="tun" value="nein">Verwerfen</button>'
        . '</form></div>';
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
    <meta name="robots" content="noindex, nofollow">
    <title>Gästebuch verwalten | Nippon Museum</title>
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
      .knoepfe button { padding: .45rem 1.2rem; border: 0;
                        border-radius: 3px; color: #fff; font-size: .9rem;
                        cursor: pointer; font-family: inherit; }
      .ja { background: #2d7a3e; }
      .nein { background: #999; }
      .gut { background: #f0f8f2; border-left: 4px solid #2d7a3e;
             padding: .9rem 1.2rem; }
      .schlecht { background: #fdf3f2; border-left: 4px solid #b03a2e;
                  padding: .9rem 1.2rem; }
    </style></head>
    <body><h1>Gästebuch verwalten</h1>
    $rumpf
    </body></html>
    HTML;
    exit;
}
