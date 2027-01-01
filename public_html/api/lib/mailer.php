<?php
// Sends the "new enquiry" email. Returns 'sent' | 'failed' | 'not-configured'. Never throws.

function mail_configured() {
    $m = cfg('mail', []);
    if (empty($m['to']) || empty($m['from'])) return false;
    if (stripos($m['from'], 'yourdomain.com') !== false) return false; // sender not set up yet
    if ((isset($m['driver']) ? $m['driver'] : 'mail') === 'smtp') return !empty($m['smtp']['host']);
    return true;
}

function header_safe($s) { return trim(preg_replace('/[\r\n]+/', ' ', (string)$s)); }

function mail_send($to, $subject, $text, $html, $replyTo = '') {
    $m = cfg('mail', []);
    $from = header_safe($m['from']);
    $fromName = header_safe(isset($m['from_name']) ? $m['from_name'] : 'Website');
    $replyTo = filter_var($replyTo, FILTER_VALIDATE_EMAIL) ? $replyTo : '';
    $driver = isset($m['driver']) ? $m['driver'] : 'mail';

    if ($driver === 'smtp') return mail_send_smtp($to, $subject, $text, $html, $replyTo, $from, $fromName);

    // PHP mail(): multipart message, UTF-8 safe
    $b = 'bnd_' . bin2hex(random_bytes(8));
    $headers = [
        'From: =?UTF-8?B?' . base64_encode($fromName) . '?= <' . $from . '>',
        'MIME-Version: 1.0',
        'Content-Type: multipart/alternative; boundary="' . $b . '"',
    ];
    if ($replyTo) $headers[] = 'Reply-To: ' . $replyTo;
    $body = "--$b\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($text))
          . "--$b\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($html))
          . "--$b--";
    $subjectEnc = '=?UTF-8?B?' . base64_encode($subject) . '?=';
    $extra = filter_var($from, FILTER_VALIDATE_EMAIL) ? '-f' . $from : '';

    $ok = $extra !== '' ? @mail($to, $subjectEnc, $body, implode("\r\n", $headers), $extra) : false;
    if (!$ok) $ok = @mail($to, $subjectEnc, $body, implode("\r\n", $headers)); // some hosts refuse "-f"
    return (bool)$ok;
}

function mail_send_smtp($to, $subject, $text, $html, $replyTo, $from, $fromName) {
    $dir = __DIR__ . '/phpmailer/src/';
    if (!is_file($dir . 'PHPMailer.php')) { error_log('PHPMailer files are missing in api/lib/phpmailer'); return false; }
    require_once $dir . 'Exception.php';
    require_once $dir . 'PHPMailer.php';
    require_once $dir . 'SMTP.php';

    $s = cfg('mail.smtp', []);
    try {
        $mail = new \PHPMailer\PHPMailer\PHPMailer(true);
        $mail->isSMTP();
        $mail->Host = $s['host'];
        $mail->Port = (int)(isset($s['port']) ? $s['port'] : 25);
        $mail->CharSet = 'UTF-8';
        $mail->Timeout = 10;
        $secure = isset($s['secure']) ? $s['secure'] : '';
        if ($secure === 'ssl' || $secure === 'tls') {
            $mail->SMTPSecure = $secure;
        } else {
            $mail->SMTPSecure = '';
            $mail->SMTPAutoTLS = false;
        }
        if (!empty($s['user'])) {
            $mail->SMTPAuth = true;
            $mail->Username = $s['user'];
            $mail->Password = isset($s['pass']) ? $s['pass'] : '';
        } else {
            $mail->SMTPAuth = false;
        }
        $mail->setFrom($from, $fromName);
        foreach (preg_split('/\s*,\s*/', $to) as $addr) {
            if ($addr !== '') $mail->addAddress($addr);
        }
        if ($replyTo) $mail->addReplyTo($replyTo);
        $mail->isHTML(true);
        $mail->Subject = $subject;
        $mail->Body = $html;
        $mail->AltBody = $text;
        $mail->send();
        return true;
    } catch (\Throwable $e) {
        error_log('Enquiry email failed: ' . $e->getMessage());
        return false;
    }
}

function send_enquiry_mail($entry) {
    if (!mail_configured()) return 'not-configured';

    $link = cfg('site_url') ? rtrim(cfg('site_url'), '/') . '/admin/contacts' : '';
    $text = "New enquiry from the website\n\n"
        . "Name:     {$entry['name']}\n"
        . "Email:    {$entry['email']}\n"
        . "Phone:    " . ($entry['phone'] !== '' ? $entry['phone'] : '-') . "\n"
        . "Received: {$entry['receivedAt']}\n\n"
        . "Message:\n{$entry['message']}\n"
        . ($link ? "\nOpen in admin: $link\n" : '');

    $html = '<h2>New enquiry from the website</h2>'
        . '<table cellpadding="6" style="border-collapse:collapse">'
        . '<tr><td><b>Name</b></td><td>' . h($entry['name']) . '</td></tr>'
        . '<tr><td><b>Email</b></td><td><a href="mailto:' . h($entry['email']) . '">' . h($entry['email']) . '</a></td></tr>'
        . '<tr><td><b>Phone</b></td><td>' . h($entry['phone'] !== '' ? $entry['phone'] : '-') . '</td></tr>'
        . '<tr><td><b>Received</b></td><td>' . h($entry['receivedAt']) . '</td></tr></table>'
        . '<p><b>Message</b></p><p style="white-space:pre-wrap">' . h($entry['message']) . '</p>'
        . ($link ? '<p><a href="' . h($link) . '">Open in admin panel</a></p>' : '');

    $subject = 'New enquiry from ' . str_cut(header_safe($entry['name']), 80);
    if (!mail_send(cfg('mail.to'), $subject, $text, $html, $entry['email'])) return 'failed';

    if (cfg('mail.send_confirmation', false)) {
        $hello = "Hello " . header_safe($entry['name']) . ",\n\nThank you for contacting Nrityasswara Kalangan Schl. of Daance. "
               . "We have received your message and will get back to you soon.\n\nYour message:\n" . $entry['message'] . "\n";
        mail_send($entry['email'], 'We received your enquiry - Nrityasswara Kalangan', $hello, nl2br(h($hello)), '');
    }
    return 'sent';
}
