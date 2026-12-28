<?php
/**
 * Das Gästebuch nimmt einen Eintrag entgegen — oder weist ihn ab.
 *
 * Drei Wege führen hierher:
 *
 *   GET  ?was=ticket     das Formular holt sich seine Zeitmarke
 *   GET  (ohne alles)    die freigegebenen Einträge als JSON
 *   POST                 ein neuer Eintrag
 *
 * Die Reihenfolge der Prüfungen ist Absicht: erst das Billige, das
 * neun von zehn Bots fängt, dann das Teure (E-031).
 */

declare(strict_types=1);
require __DIR__ . '/gaestebuch-kern.php';

/** Was als Antwort auf die Fachfrage gilt. */
const ANTWORTEN = [
    'c64', 'c 64', 'c-64', 'commodore', 'commodore64', 'commodore 64',
    'commodorec64', 'commodore c64', 'commodore-64', '64er', 'brotkasten',
    'vc64', 'vic64', 'c=64',
];

/** Woran ein Link zu erkennen ist. */
const LINKSPUR = '~(https?://|www\.|\b[\w.-]+\.(?:com|net|org|ru|cn|info|biz|xyz|top|shop|club|online|site)\b|\[url|<a\s)~i';


/** Einen Text säubern: Steuerzeichen weg, Länge begrenzen. */
function sauber(mixed $roh, int $max): string
{
    if (!is_string($roh)) {
        return '';
    }
    $t = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $roh) ?? '';
    $t = preg_replace('/\R{3,}/u', "\n\n", $t) ?? '';   // keine Absatzwüsten
    $t = trim($t);
    return mb_substr($t, 0, $max, 'UTF-8');
}

/** Darf diese Adresse gerade schreiben? */
function zeitsperre_frei(): bool
{
    $spur = ablage('spuren') . '/' . sha1(herkunft()) . '.zeit';
    if (is_file($spur) && (time() - (int)filemtime($spur)) < SPERRE) {
        return false;
    }
    touch($spur);
    return true;
}

/** Alte Spuren wegräumen, damit das Verzeichnis nicht wächst. */
function spuren_aufraeumen(): void
{
    foreach (glob(ablage('spuren') . '/*.zeit') ?: [] as $datei) {
        if (time() - (int)filemtime($datei) > SPERRE * 4) {
            @unlink($datei);
        }
    }
}


// ---------------------------------------------------------------- GET

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'GET') {
    // Das Ticket für die Zeitfalle. Es muß signiert sein: Die Seite
    // ist statisch, einen Zeitstempel könnte sonst jeder selbst
    // setzen und die Falle wäre keine.
    if (($_GET['was'] ?? '') === 'ticket') {
        $jetzt = (string)time();
        antworten(200, [
            'zeit' => $jetzt,
            'marke' => signieren('ticket', $jetzt),
        ]);
    }
    // Sonst: die freigegebenen Einträge.
    header('Cache-Control: no-cache, must-revalidate');
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(oeffentlich_lesen(),
        JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    antworten(405, ['fehler' => 'So nicht.']);
}


// --------------------------------------------------------------- POST

// 1. Der Honeypot. Ein Feld, das im Browser niemand sieht; wer es
//    ausfüllt, hat das Formular nicht angesehen, sondern geparst.
if (sauber($_POST['webseite'] ?? '', 200) !== '') {
    // Freundlich lügen: Ein Bot, der eine Fehlermeldung bekommt,
    // versucht es anders. Einer, der sich für erfolgreich hält,
    // zieht weiter.
    antworten(200, ['gut' => true, 'hinweis' => 'Danke!']);
}

// 2. Die Zeitfalle.
$zeit = sauber($_POST['zeit'] ?? '', 20);
$marke = sauber($_POST['marke'] ?? '', 40);
if ($zeit === '' || !signatur_stimmt(signieren('ticket', $zeit), $marke)) {
    antworten(400, ['fehler' =>
        'Das Formular ist nicht mehr gültig. Bitte neu laden.']);
}
$alter = time() - (int)$zeit;
if ($alter < TICKET_FRUEHESTENS) {
    antworten(429, ['fehler' =>
        'Das ging sehr schnell. Bitte einen Augenblick warten.']);
}
if ($alter > TICKET_GILT) {
    antworten(400, ['fehler' =>
        'Das Formular ist abgelaufen. Bitte die Seite neu laden.']);
}

// 3. Die Fachfrage.
$geraten = mb_strtolower(sauber($_POST['frage'] ?? '', 40), 'UTF-8');
$geraten = str_replace(['.', ','], '', $geraten);
if (!in_array($geraten, ANTWORTEN, true)) {
    antworten(400, ['fehler' =>
        'Die Antwort auf die Frage stimmt nicht. '
        . 'Ein Tipp: Das Spiel erschien 1988 bei Markt & Technik.']);
}

// 4. Die Felder.
$name = sauber($_POST['name'] ?? '', NAME_MAX);
$ort = sauber($_POST['ort'] ?? '', ORT_MAX);
$text = sauber($_POST['text'] ?? '', TEXT_MAX);
$mail = sauber($_POST['mail'] ?? '', 120);

if (mb_strlen($name, 'UTF-8') < 2) {
    antworten(400, ['fehler' => 'Bitte einen Namen angeben.']);
}
if (mb_strlen($text, 'UTF-8') < 5) {
    antworten(400, ['fehler' => 'Der Eintrag ist sehr kurz.']);
}
if ($mail !== '' && !filter_var($mail, FILTER_VALIDATE_EMAIL)) {
    antworten(400, ['fehler' => 'Die Mailadresse sieht nicht richtig aus.']);
}

// 5. Keine Links. Spam gibt es, um Links zu setzen — wo keiner
//    durchkommt, lohnt der Aufwand nicht.
foreach ([$name, $ort, $text] as $feld) {
    if (preg_match(LINKSPUR, $feld)) {
        antworten(400, ['fehler' =>
            'Im Gästebuch sind keine Internetadressen möglich. '
            . 'Bitte den Eintrag ohne Adresse schreiben.']);
    }
}

// 6. Die Zeitsperre je Adresse.
spuren_aufraeumen();
if (!zeitsperre_frei()) {
    antworten(429, ['fehler' =>
        'Von hier kam gerade eben schon ein Eintrag. '
        . 'Bitte in zehn Minuten noch einmal.']);
}


// ------------------------------------------------- ablegen und melden

$kennung = bin2hex(random_bytes(8));
$eintrag = [
    'kennung' => $kennung,
    'name' => $name,
    'ort' => $ort,
    'text' => $text,
    'mail' => $mail,          // bleibt hier; kommt nie auf die Seite
    'wann' => date('c'),
    'woher' => herkunft(),    // für den Fall, daß doch jemand nervt
];

$datei = ablage('wartend') . '/' . $kennung . '.json';
$geschrieben = file_put_contents($datei,
    json_encode($eintrag, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE),
    LOCK_EX);
if ($geschrieben === false) {
    antworten(500, ['fehler' =>
        'Der Eintrag ließ sich nicht ablegen. Bitte später noch einmal.']);
}

// Die Mail an den Betreiber: zwei Links, mehr braucht es nicht.
$ja = $EINST['adresse'] . '/freigabe.php?kennung=' . $kennung
    . '&tun=ja&marke=' . signieren('freigabe:ja', $kennung);
$nein = $EINST['adresse'] . '/freigabe.php?kennung=' . $kennung
    . '&tun=nein&marke=' . signieren('freigabe:nein', $kennung);

// Ein Betreff mit Umlauten muß nach RFC 2047 kodiert werden.
// Roh hinausgeschickt wird er je nach Empfänger verstümmelt — oder
// die Mail wird gleich verworfen, ohne daß jemand etwas merkt.
$betreff = mime_betreff('Gästebuch: ein Eintrag von ' . $name);
$rumpf = "Ein neuer Eintrag wartet auf Freigabe.\n\n"
    . "Name:  $name\n"
    . ($ort !== '' ? "Ort:   $ort\n" : '')
    . ($mail !== '' ? "Mail:  $mail\n" : '')
    . 'Wann:  ' . date('d.m.Y H:i') . "\n"
    . "\n--------------------------------------------\n"
    . $text
    . "\n--------------------------------------------\n\n"
    . "Freigeben:  $ja\n\n"
    . "Verwerfen:  $nein\n";

// Der fünfte Parameter setzt den Envelope-Absender. Ohne ihn
// verschickt PHP im Namen des Webserver-Benutzers, und mancher
// Hoster — IONOS darunter — lehnt das ab.
$gesendet = @mail($EINST['empfaenger'], $betreff, $rumpf, [
    'From' => $EINST['absender'],
    'Reply-To' => $mail !== '' ? $mail : $EINST['absender'],
    'Content-Type' => 'text/plain; charset=utf-8',
    'Content-Transfer-Encoding' => '8bit',
    'MIME-Version' => '1.0',
    'X-Mailer' => 'Nippon-Gaestebuch',
], '-f' . $EINST['absender']);

// Schlägt der Versand fehl, ist der Eintrag trotzdem sicher — er
// liegt in `wartend/`. Aber der Betreiber muß davon erfahren, sonst
// wartet er auf eine Mail, die nie kommt. Darum ein Vermerk neben
// den Einträgen, den `wartend.php` anzeigt.
if (!$gesendet) {
    @file_put_contents(ablage() . '/mailfehler.txt',
        date('d.m.Y H:i') . "  Mail an " . $EINST['empfaenger']
        . " ließ sich nicht abschicken (Eintrag $kennung).\n",
        FILE_APPEND);
}

antworten(200, ['gut' => true, 'hinweis' =>
    'Vielen Dank! Der Eintrag wird noch gelesen und erscheint dann '
    . 'im Gästebuch.']);
