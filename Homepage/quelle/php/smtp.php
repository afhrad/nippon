<?php
/**
 * Ein kleiner SMTP-Versand, ohne Bibliothek.
 *
 * PHPs `mail()` übergibt die Nachricht dem Server und erfährt nie,
 * was daraus wird — es meldet auch dann Erfolg, wenn nichts ankommt.
 * Hier reden wir selbst mit dem Mailserver und hören zu, was er
 * antwortet. Geht etwas schief, steht hinterher da, was er gesagt
 * hat, und nicht bloß »hat nicht geklappt«.
 *
 * Kann STARTTLS (Port 587) und SMTPS (Port 465), AUTH LOGIN und
 * AUTH PLAIN. Mehr braucht keiner der üblichen Anbieter.
 *
 * Das Kennwort steht in `einstellungen.php` und wird **nirgends**
 * protokolliert — auch nicht im Gesprächsmitschnitt, den diese
 * Datei auf Wunsch führt.
 */
declare(strict_types=1);

/** Eine Zeile vom Server holen; mehrzeilige Antworten ganz lesen. */
function smtp_antwort($v, ?array &$log): array
{
    $alles = '';
    while (($zeile = fgets($v, 1024)) !== false) {
        $alles .= $zeile;
        if ($log !== null) $log[] = '< ' . rtrim($zeile);
        // »250-« heißt: es kommt noch mehr. »250 « heißt: fertig.
        if (strlen($zeile) < 4 || $zeile[3] !== '-') break;
    }
    return [(int)substr($alles, 0, 3), trim($alles)];
}

/** Eine Zeile hinschicken. `$geheim` hält das Kennwort aus dem Log. */
function smtp_sagen($v, string $zeile, ?array &$log, bool $geheim = false): void
{
    if ($log !== null) $log[] = '> ' . ($geheim ? '***' : $zeile);
    fwrite($v, $zeile . "\r\n");
}

/**
 * Eine Nachricht verschicken.
 *
 * @return array{0:bool,1:string,2:array} ging es, warum nicht, Mitschnitt
 */
function smtp_senden(array $e, string $an, string $betreff,
                     string $rumpf, array $kopfzeilen = [],
                     bool $mitschnitt = false): array
{
    $log = $mitschnitt ? [] : null;
    $wirt = (string)($e['smtp_wirt'] ?? '');
    $tor  = (int)($e['smtp_tor'] ?? 587);
    $nutzer = (string)($e['smtp_nutzer'] ?? '');
    $kennwort = (string)($e['smtp_kennwort'] ?? '');
    $absender = (string)($e['absender'] ?? $nutzer);

    if ($wirt === '') return [false, 'Kein SMTP-Server eingetragen.', $log ?? []];

    // Port 465 spricht von der ersten Zeile an verschlüsselt,
    // Port 587 fängt offen an und schaltet mit STARTTLS um.
    $direkt = ($tor === 465);
    $ziel = ($direkt ? 'ssl://' : 'tcp://') . $wirt . ':' . $tor;

    $rahmen = stream_context_create(['ssl' => [
        'verify_peer' => true, 'verify_peer_name' => true,
        'SNI_enabled' => true,
    ]]);

    $v = @stream_socket_client($ziel, $nr, $warum, 20,
        STREAM_CLIENT_CONNECT, $rahmen);
    if (!$v) {
        return [false, "Keine Verbindung zu $wirt:$tor — " . ($warum ?: 'Zeit abgelaufen')
            . '. Sperrt der Webhoster ausgehende Verbindungen auf diesen Port?', $log ?? []];
    }
    stream_set_timeout($v, 20);

    $schluss = function (string $text) use ($v, &$log) {
        @smtp_sagen($v, 'QUIT', $log);
        @fclose($v);
        return $text;
    };

    [$code] = smtp_antwort($v, $log);
    if ($code !== 220) return [false, $schluss("Der Server grüßt nicht ($code)."), $log ?? []];

    $wer = $_SERVER['SERVER_NAME'] ?? 'localhost';
    smtp_sagen($v, "EHLO $wer", $log);
    [$code, $koennen] = smtp_antwort($v, $log);
    if ($code !== 250) return [false, $schluss("EHLO abgelehnt ($code)."), $log ?? []];

    if (!$direkt) {
        if (stripos($koennen, 'STARTTLS') === false) {
            return [false, $schluss('Der Server bietet kein STARTTLS an. '
                . 'Unverschlüsselt wird hier nichts verschickt.'), $log ?? []];
        }
        smtp_sagen($v, 'STARTTLS', $log);
        [$code] = smtp_antwort($v, $log);
        if ($code !== 220) return [false, $schluss("STARTTLS abgelehnt ($code)."), $log ?? []];
        if (!@stream_socket_enable_crypto($v, true,
                STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
            return [false, $schluss('Die Verschlüsselung kam nicht zustande.'), $log ?? []];
        }
        // Nach STARTTLS fängt das Gespräch von vorn an.
        smtp_sagen($v, "EHLO $wer", $log);
        [$code, $koennen] = smtp_antwort($v, $log);
        if ($code !== 250) return [false, $schluss("EHLO nach STARTTLS abgelehnt ($code)."), $log ?? []];
    }

    // --- Anmelden ---------------------------------------------------
    if ($nutzer !== '') {
        if (stripos($koennen, 'AUTH') === false) {
            return [false, $schluss('Der Server nimmt keine Anmeldung an.'), $log ?? []];
        }
        if (stripos($koennen, 'LOGIN') !== false) {
            smtp_sagen($v, 'AUTH LOGIN', $log);
            [$code] = smtp_antwort($v, $log);
            if ($code === 334) {
                // Auch der Benutzername bleibt draußen: Der
                // Mitschnitt dient der Fehlersuche, nicht dazu, eine
                // Mailadresse im Browser auszubreiten.
                smtp_sagen($v, base64_encode($nutzer), $log, true);
                [$code] = smtp_antwort($v, $log);
            }
            if ($code === 334) {
                smtp_sagen($v, base64_encode($kennwort), $log, true);
                [$code, $sagt] = smtp_antwort($v, $log);
            }
        } else {
            smtp_sagen($v, 'AUTH PLAIN '
                . base64_encode("\0$nutzer\0$kennwort"), $log, true);
            [$code, $sagt] = smtp_antwort($v, $log);
        }
        if ($code !== 235) {
            return [false, $schluss(smtp_anmeldefehler($code, $sagt ?? '')), $log ?? []];
        }
    }

    // --- Die Nachricht ----------------------------------------------
    smtp_sagen($v, "MAIL FROM:<$absender>", $log);
    [$code, $sagt] = smtp_antwort($v, $log);
    if ($code !== 250) {
        return [false, $schluss("Der Absender <$absender> wurde abgelehnt ($code): "
            . smtp_kurz($sagt) . ' Gehört die Adresse zu diesem Postfach?'), $log ?? []];
    }

    smtp_sagen($v, "RCPT TO:<$an>", $log);
    [$code, $sagt] = smtp_antwort($v, $log);
    if ($code !== 250 && $code !== 251) {
        return [false, $schluss("Der Empfänger <$an> wurde abgelehnt ($code): "
            . smtp_kurz($sagt)), $log ?? []];
    }

    smtp_sagen($v, 'DATA', $log);
    [$code] = smtp_antwort($v, $log);
    if ($code !== 354) return [false, $schluss("DATA abgelehnt ($code)."), $log ?? []];

    $kopf = array_merge([
        'From' => $absender,
        'To' => $an,
        'Subject' => $betreff,
        'Date' => date('r'),
        'MIME-Version' => '1.0',
        'Content-Type' => 'text/plain; charset=utf-8',
        'Content-Transfer-Encoding' => '8bit',
        'Message-ID' => '<' . bin2hex(random_bytes(12)) . '@'
            . (parse_url((string)($e['adresse'] ?? ''), PHP_URL_HOST) ?: 'localhost') . '>',
    ], $kopfzeilen);

    $text = '';
    foreach ($kopf as $name => $wert) {
        // Keine Zeilenumbrüche in Kopfzeilen: sonst schiebt jemand
        // eigene hinein und verschickt Post in fremdem Namen.
        $wert = str_replace(["\r", "\n"], '', (string)$wert);
        $text .= "$name: $wert\r\n";
    }
    $text .= "\r\n";
    // Zeilenenden vereinheitlichen und führende Punkte verdoppeln:
    // ein einzelner Punkt auf einer Zeile beendet sonst die Nachricht.
    $leib = preg_replace("/\r\n|\r|\n/", "\r\n", $rumpf);
    $leib = preg_replace('/^\./m', '..', (string)$leib);
    $text .= $leib . "\r\n.\r\n";

    fwrite($v, $text);
    if ($log !== null) $log[] = '> (die Nachricht, ' . strlen($text) . ' Bytes)';
    [$code, $sagt] = smtp_antwort($v, $log);
    if ($code !== 250) {
        return [false, $schluss("Der Server hat die Nachricht nicht angenommen ($code): "
            . smtp_kurz($sagt)), $log ?? []];
    }

    $schluss('');
    return [true, '', $log ?? []];
}

/** Aus einer Absage des Servers eine brauchbare Erklärung machen. */
function smtp_anmeldefehler(int $code, string $sagt): string
{
    // Microsoft 365 schaltet die Anmeldung mit Kennwort ab. Wer in
    // diesen Fehler läuft, soll nicht raten müssen, woran es liegt.
    if (stripos($sagt, '5.7.30') !== false
        || stripos($sagt, 'Basic authentication is not supported') !== false) {
        return 'Microsoft 365 nimmt dieses Postfach nicht mehr mit Kennwort an '
            . '(5.7.30). Die Anmeldung mit Kennwort wird dort abgeschaltet; '
            . 'nötig wäre OAuth. Einfacher: den SMTP-Server des Hosters '
            . 'eintragen statt Microsoft.';
    }
    if (stripos($sagt, '5.7.139') !== false
        || stripos($sagt, 'SmtpClientAuthentication is disabled') !== false) {
        return 'Microsoft 365 hat die SMTP-Anmeldung für diesen Mandanten oder '
            . 'dieses Postfach abgeschaltet (5.7.139). Ein Administrator kann '
            . 'sie im Exchange-Admin-Center wieder einschalten — oder Sie '
            . 'tragen den SMTP-Server des Hosters ein.';
    }
    if ($code === 535) {
        return 'Benutzername oder Kennwort wurden nicht angenommen (535). '
            . 'Bei Microsoft 365 ist der Benutzername die volle Mailadresse.';
    }
    return "Die Anmeldung schlug fehl ($code): " . smtp_kurz($sagt);
}

/** Die Antwort des Servers auf eine lesbare Länge bringen. */
function smtp_kurz(string $sagt): string
{
    $sagt = preg_replace('/\s+/', ' ', trim($sagt)) ?? '';
    return mb_strlen($sagt) > 180 ? mb_substr($sagt, 0, 180) . ' …' : $sagt;
}
