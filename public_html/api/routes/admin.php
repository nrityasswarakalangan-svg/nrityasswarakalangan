<?php
// Admin API (login required, except login/logout).

function read_class($b) {
    $v = [
        'dance'  => str_cut(clean(isset($b['dance']) ? $b['dance'] : ''), 40),
        'title'  => clean(isset($b['title']) ? $b['title'] : ''),
        'level'  => str_cut(clean(isset($b['level']) ? $b['level'] : ''), 40),
        'timing' => clean(isset($b['timing']) ? $b['timing'] : ''),
        'age'    => str_cut(clean(isset($b['age']) ? $b['age'] : ''), 20),
    ];
    if ($v['title'] === '') fail('Title is required.');
    if (str_len($v['title']) > 100) fail('Title is too long (max 100).');
    /*if ($v['timing'] === '') fail('Timing is required (for example "Sat–Sun, 9:00–10:30 AM").');
    if (str_len($v['timing']) > 100) fail('Timing is too long (max 100).');*/
    return $v;
}

function read_event($b) {
    $title = clean(isset($b['title']) ? $b['title'] : '');
    $until = clean(isset($b['until']) ? $b['until'] : '');
    $description = clean(isset($b['description']) ? $b['description'] : '');
    $label = clean(isset($b['label']) ? $b['label'] : '');
    if ($title === '') fail('Title is required.');
    if (str_len($title) > 120) fail('Title is too long (max 120).');
    $d = DateTime::createFromFormat('!Y-m-d', $until, new DateTimeZone('UTC'));
    if (!$d || $d->format('Y-m-d') !== $until) fail('Please choose a valid date.');
    if (str_len($description) > 500) fail('Description is too long (max 500).');
    if ($label === '') $label = $d->format('M j, Y');
    return ['title' => $title, 'label' => str_cut($label, 40), 'until' => $until, 'description' => $description];
}

function looks_like_image($buf, $mime) {
    if (strlen($buf) < 12) return false;
    if ($mime === 'image/jpeg') return substr($buf, 0, 3) === "\xFF\xD8\xFF";
    if ($mime === 'image/png')  return substr($buf, 0, 8) === "\x89PNG\r\n\x1a\n";
    if ($mime === 'image/gif')  return substr($buf, 0, 4) === 'GIF8';
    if ($mime === 'image/webp') return substr($buf, 0, 4) === 'RIFF' && substr($buf, 8, 4) === 'WEBP';
    return false;
}

// Replace/delete an item by id inside a JSON list (under a lock). Returns the item or null.
function change_list($file, $id, $fn) {
    return with_lock(function () use ($file, $id, $fn) {
        $list = array_values(read_json($file, []));
        $found = null;
        foreach ($list as $i => $item) {
            if (isset($item['id']) && $item['id'] === $id) { $found = $i; break; }
        }
        if ($found === null) return null;
        $result = $fn($list, $found);   // returns [newList, itemToReturn]
        write_json($file, array_values($result[0]));
        return $result[1];
    });
}

function handle_admin($method, $p) {
    $a = isset($p[0]) ? $p[0] : '';
    $n = count($p);
    $id = isset($p[1]) ? $p[1] : null;

    /* ---------- login / logout (no cookie needed) ---------- */
    if ($method === 'POST' && $a === 'login' && $n === 1) {
        if (!admin_enabled()) fail('Admin panel is disabled. Set admin_password in api/config.php.', 503);
        if (!rate_allow('login', 10, 900)) fail('Too many attempts. Try again in 15 minutes.', 429);
        $b = read_body_json();
        if (!password_ok(isset($b['password']) ? $b['password'] : null)) fail('Wrong password.', 401);
        set_session_cookie();
        send_json(['ok' => true]);
    }
    if ($method === 'POST' && $a === 'logout' && $n === 1) {
        clear_session_cookie();
        send_json(['ok' => true]);
    }

    require_admin();   // everything below needs the login cookie

    if ($method === 'GET' && $a === 'me') send_json(['ok' => true]);

    if ($method === 'GET' && $a === 'stats') {
        $classes = read_json(data_file('classes'), []);
        $events = read_json(data_file('events'), []);
        $contacts = read_json(data_file('contacts'), []);
        $now = time();
        $unread = 0;
        foreach ($contacts as $c) { if (empty($c['read'])) $unread++; }
        $upcoming = 0;
        foreach ($events as $e) { if (end_of_day(isset($e['until']) ? $e['until'] : '') >= $now) $upcoming++; }
        send_json([
            'classes' => count($classes),
            'events' => count($events),
            'upcomingEvents' => $upcoming,
            'photos' => count(list_gallery()),
            'enquiries' => count($contacts),
            'unreadEnquiries' => $unread,
            'emailConfigured' => mail_configured(),
        ]);
    }

    /* ---------- classes ---------- */
    if ($a === 'classes') {
        $file = data_file('classes');
        if ($method === 'GET' && $n === 1) send_json(array_values(read_json($file, [])));
        if ($method === 'POST' && $n === 1) {
            $v = read_class(read_body_json());
            $item = with_lock(function () use ($file, $v) {
                $list = array_values(read_json($file, []));
                $item = ['id' => make_id($v['title'], $list)] + $v;
                $list[] = $item;
                write_json($file, $list);
                return $item;
            });
            send_json($item, 201);
        }
        if ($method === 'PUT' && $n === 2) {
            $v = read_class(read_body_json());
            $item = change_list($file, $id, function ($list, $i) use ($v) {
                $list[$i] = ['id' => $list[$i]['id']] + $v;
                return [$list, $list[$i]];
            });
            if ($item === null) fail('Class not found.', 404);
            send_json($item);
        }
        if ($method === 'DELETE' && $n === 2) {
            $item = change_list($file, $id, function ($list, $i) { unset($list[$i]); return [$list, true]; });
            if ($item === null) fail('Class not found.', 404);
            send_json(['ok' => true]);
        }
    }

    /* ---------- events ---------- */
    if ($a === 'events') {
        $file = data_file('events');
        if ($method === 'GET' && $n === 1) {
            $now = time();
            $list = array_values(read_json($file, []));
            foreach ($list as $i => $e) { $list[$i]['isUpcoming'] = end_of_day(isset($e['until']) ? $e['until'] : '') >= $now; }
            usort($list, function ($x, $y) { return end_of_day($y['until']) <=> end_of_day($x['until']); });
            send_json($list);
        }
        if ($method === 'POST' && $n === 1) {
            $v = read_event(read_body_json());
            $item = with_lock(function () use ($file, $v) {
                $list = array_values(read_json($file, []));
                $item = ['id' => make_id($v['title'], $list)] + $v;
                $list[] = $item;
                write_json($file, $list);
                return $item;
            });
            send_json($item, 201);
        }
        if ($method === 'PUT' && $n === 2) {
            $v = read_event(read_body_json());
            $item = change_list($file, $id, function ($list, $i) use ($v) {
                $list[$i] = ['id' => $list[$i]['id']] + $v;
                return [$list, $list[$i]];
            });
            if ($item === null) fail('Event not found.', 404);
            send_json($item);
        }
        if ($method === 'DELETE' && $n === 2) {
            $item = change_list($file, $id, function ($list, $i) { unset($list[$i]); return [$list, true]; });
            if ($item === null) fail('Event not found.', 404);
            send_json(['ok' => true]);
        }
    }

    /* ---------- gallery photos ---------- */
    if ($a === 'gallery') {
        $dir = media_dir() . '/gallery';
        if ($method === 'GET' && $n === 1) send_json(list_gallery());

        if ($method === 'POST' && $n === 1) {
            $types = ['image/jpeg' => '.jpg', 'image/png' => '.png', 'image/webp' => '.webp', 'image/gif' => '.gif'];
            $ct = isset($_SERVER['CONTENT_TYPE']) ? $_SERVER['CONTENT_TYPE'] : '';
            $mime = strtolower(trim(explode(';', $ct)[0]));
            if (!isset($types[$mime])) fail('Only JPG, PNG, WEBP or GIF images are allowed.', 415);

            $buf = file_get_contents('php://input');
            if ($buf === false || $buf === '') fail('No file received. The file may be larger than the server allows (see post_max_size).', 413);
            if (strlen($buf) > 10 * 1024 * 1024) fail('File or request is too large.', 413);
            if (!looks_like_image($buf, $mime)) fail('This file is not a valid image.');

            $orig = pathinfo(basename(isset($_GET['name']) ? (string)$_GET['name'] : 'photo'), PATHINFO_FILENAME);
            $base = preg_replace('/[^A-Za-z0-9._ -]+/', '-', $orig);
            $base = substr(preg_replace('/^[.\s-]+/', '', $base), 0, 60);
            if ($base === '' || $base === false) $base = 'photo';
            $name = $base . $types[$mime];
            if (!is_dir($dir)) @mkdir($dir, 0755, true);
            if (file_exists($dir . '/' . $name)) $name = $base . '-' . bin2hex(random_bytes(3)) . $types[$mime];

            if (file_put_contents($dir . '/' . $name, $buf) === false) fail('Could not save the photo on the server.', 500);
            @chmod($dir . '/' . $name, 0644);
            send_json(['name' => $name, 'url' => base_path() . '/media/gallery/' . rawurlencode($name)], 201);
        }

        if ($method === 'DELETE' && $n === 2) {
            $name = $id;
            if ($name !== basename($name) || !preg_match(IMG_EXT_RE, $name)) fail('Invalid file name.');
            $file = $dir . '/' . $name;
            if (!is_file($file)) fail('Photo not found.', 404);
            if (!@unlink($file)) fail('Could not delete the photo.', 500);
            send_json(['ok' => true]);
        }
    }

    /* ---------- enquiries ---------- */
    if ($a === 'contacts') {
        $file = data_file('contacts');
        if ($method === 'GET' && $n === 1) {
            $list = array_values(read_json($file, []));
            usort($list, function ($x, $y) { return strcmp(isset($y['receivedAt']) ? $y['receivedAt'] : '', isset($x['receivedAt']) ? $x['receivedAt'] : ''); });
            send_json($list);
        }
        if ($method === 'PATCH' && $n === 2) {
            $b = read_body_json();
            $read = !empty($b['read']);
            $item = change_list($file, $id, function ($list, $i) use ($read) {
                $list[$i]['read'] = $read;
                return [$list, $list[$i]];
            });
            if ($item === null) fail('Enquiry not found.', 404);
            send_json($item);
        }
        if ($method === 'DELETE' && $n === 2) {
            $item = change_list($file, $id, function ($list, $i) { unset($list[$i]); return [$list, true]; });
            if ($item === null) fail('Enquiry not found.', 404);
            send_json(['ok' => true]);
        }
    }
}
