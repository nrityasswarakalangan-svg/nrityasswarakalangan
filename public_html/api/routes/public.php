<?php
// Public API (no login): classes, events, gallery, site media, contact form.

function first_existing($relBase, $exts) {
    foreach ($exts as $ext) {
        if (is_file(media_dir() . '/' . $relBase . '.' . $ext)) return base_path() . '/media/' . $relBase . '.' . $ext;
    }
    return null;
}

function handle_public($method, $p) {
    $a = isset($p[0]) ? $p[0] : '';
    $n = count($p);

    if ($method === 'GET' && $a === 'health' && $n === 1) {
        send_json(['ok' => true]);
    }

    if ($method === 'GET' && $a === 'site-media' && $n === 1) {
        send_json([
            'video' => first_existing('video/background', ['mp4', 'webm']),
            'logo'  => first_existing('images/logo', ['png', 'svg', 'webp', 'jpg', 'jpeg']),
            'guru'  => first_existing('images/guru', ['jpg', 'jpeg', 'png', 'webp']),
        ]);
    }

    if ($a === 'classes' && $method === 'GET') {
        $list = array_values(read_json(data_file('classes'), []));
        if ($n === 1) send_json($list);
        if ($n === 2) {
            foreach ($list as $c) {
                if (isset($c['id']) && $c['id'] === $p[1]) send_json($c);
            }
            fail('Class not found.', 404);
        }
    }

    if ($method === 'GET' && $a === 'events' && $n === 1) {
        $now = time();
        $all = array_values(read_json(data_file('events'), []));
        $upcoming = array_values(array_filter($all, function ($e) use ($now) { return end_of_day(isset($e['until']) ? $e['until'] : '') >= $now; }));
        $previous = array_values(array_filter($all, function ($e) use ($now) { return end_of_day(isset($e['until']) ? $e['until'] : '') < $now; }));
        usort($upcoming, function ($x, $y) { return end_of_day($x['until']) <=> end_of_day($y['until']); });
        usort($previous, function ($x, $y) { return end_of_day($y['until']) <=> end_of_day($x['until']); });
        send_json(['upcoming' => $upcoming, 'previous' => $previous]);
    }

    if ($method === 'GET' && $a === 'gallery' && $n === 1) {
        send_json(list_gallery());
    }

    if ($method === 'POST' && $a === 'contact' && $n === 1) {
        handle_contact();
    }
}

function handle_contact() {
    if (!rate_allow('contact', 5, 900)) {
        fail('Too many messages. Please try again in a few minutes.', 429);
    }
    $b = read_body_json();

    // Honeypot: real visitors never fill this hidden field
    if (clean(isset($b['website']) ? $b['website'] : '') !== '') send_json(['ok' => true]);

    $name    = clean(isset($b['name']) ? $b['name'] : '');
    $email   = clean(isset($b['email']) ? $b['email'] : '');
    $phone   = clean(isset($b['phone']) ? $b['phone'] : '');
    $message = clean(isset($b['message']) ? $b['message'] : '');

    if ($name === '' || $email === '' || $message === '') fail('Name, email and message are required.');
    if (str_len($name) > 100) fail('Name is too long.');
    if (strlen($email) > 254 || !preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/', $email)) fail('Please enter a valid email address.');
    if ($phone !== '' && !preg_match('/^\+?[\d\s\-()]{7,20}$/', $phone)) fail('Please enter a valid phone number.');
    if (str_len($message) < 5 || str_len($message) > 2000) fail('Message must be between 5 and 2000 characters.');

    $entry = [
        'id' => new_id(),
        'name' => $name,
        'email' => $email,
        'phone' => $phone,
        'message' => $message,
        'receivedAt' => now_iso(),
        'read' => false,
        'emailStatus' => 'pending',
    ];

    $saved = with_lock(function () use ($entry) {
        $list = read_json(data_file('contacts'), []);
        $list[] = $entry;
        return write_json(data_file('contacts'), $list);
    });
    if (!$saved) fail('Could not save your message. Please try again.', 500);

    // Answer the visitor now; the email is sent afterwards
    respond_then_continue(['ok' => true], 201);

    $status = send_enquiry_mail($entry);
    with_lock(function () use ($entry, $status) {
        $list = read_json(data_file('contacts'), []);
        foreach ($list as $i => $c) {
            if (isset($c['id']) && $c['id'] === $entry['id']) { $list[$i]['emailStatus'] = $status; break; }
        }
        write_json(data_file('contacts'), $list);
    });
    exit;
}
