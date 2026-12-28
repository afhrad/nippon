<?php
/**
 * Der Klick aus der Mail: einen Eintrag freigeben oder verwerfen.
 *
 * Der Link trägt eine Signatur über Kennung **und** Absicht. Ohne
 * das Geheimnis des Servers läßt er sich nicht erraten, und ein
 * Freigabelink läßt sich nicht in einen Verwerfenlink umbiegen oder
 * auf einen anderen Eintrag richten (E-031).
 */

declare(strict_types=1);
require __DIR__ . '/gaestebuch-kern.php';

$kennung = (string)($_GET['kennung'] ?? '');
$tun = (string)($_GET['tun'] ?? '');
$marke = (string)($_GET['marke'] ?? '');

// Die Kennung kommt aus `bin2hex`: sechzehn Zeichen, nichts sonst.
// Das wird geprüft, bevor sie einen Dateinamen bildet.
if (!preg_match('/^[0-9a-f]{16}$/', $kennung)
    || !in_array($tun, ['ja', 'nein'], true)
    || !signatur_stimmt(signieren('freigabe:' . $tun, $kennung), $marke)) {
    seite_zeigen('Der Link stimmt nicht',
        'Dieser Freigabelink ist ungültig. Vielleicht wurde er beim '
        . 'Kopieren abgeschnitten.', false);
}

$datei = ablage('wartend') . '/' . $kennung . '.json';
if (!is_file($datei)) {
    seite_zeigen('Schon erledigt',
        'Zu diesem Link gibt es nichts mehr zu tun — der Eintrag wurde '
        . 'bereits freigegeben oder verworfen.');
}

$eintrag = json_decode((string)file_get_contents($datei), true);
if (!is_array($eintrag)) {
    seite_zeigen('Unlesbar',
        'Die Datei zu diesem Eintrag ließ sich nicht lesen.', false);
}

if ($tun === 'nein') {
    unlink($datei);
    seite_zeigen('Verworfen',
        'Der Eintrag von „' . (string)($eintrag['name'] ?? '?')
        . '" wurde gelöscht.');
}

// Freigeben: nur das Öffentliche übernehmen. Mailadresse und
// Herkunft bleiben zurück und verschwinden mit der wartenden Datei.
$liste = oeffentlich_lesen();
foreach ($liste as $vorhanden) {
    if (($vorhanden['kennung'] ?? '') === $kennung) {
        unlink($datei);
        seite_zeigen('Steht schon da',
            'Dieser Eintrag ist bereits im Gästebuch.');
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
    seite_zeigen('Nicht geschrieben',
        'Die Liste ließ sich nicht speichern. Stimmen die Rechte am '
        . 'Datenverzeichnis?', false);
}

unlink($datei);
seite_zeigen('Freigegeben',
    'Der Eintrag von „' . (string)($eintrag['name'] ?? '?')
    . '" steht jetzt im Gästebuch.');
