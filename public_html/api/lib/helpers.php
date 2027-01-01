<?php
// Small helpers used by every route. Written for PHP 7.4 and newer.

/* ------------------------------ config ------------------------------ */
function config() {
    static $c = null;
    if ($c === null) {
        $file = dirname(__DIR__) . '/config.php';
        if (!is_file($file)) {
            send_json(['error' => 'Server is not configured: api/config.php is missing.'], 500);
        }
        $c = require $file;
        if (!is_array($c)) $c = [];
    }
    return $c;
}

// cfg('mail.smtp.host', 'default')
function cfg($key, $default = null) {
    $v = config();
    foreach (explode('.', $key) as $part) {
        if (!is_array($v) || !array_key_exists($part, $v)) return $default;
        $v = $v[$part];
    }
    return $v;
}

/* ------------------------------ responses ------------------------------ */
function emit_json($data, $status = 200) {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
}

function send_json($data, $status = 200) {
    emit_json($data, $status);
    exit;
}

function fail($message, $status = 400) {
    send_json(['error' => $message], $status);
}

// Answer the visitor right away, then keep running (used to send the email without making them wait).
function respond_then_continue($data, $status = 200) {
    ignore_user_abort(true);
    ob_start();
    emit_json($data, $status);
    header('Content-Length: ' . ob_get_length());
    header('Connection: close');
    ob_end_flush();
    @flush();
    if (function_exists('fastcgi_finish_request')) {
        fastcgi_finish_request();
    } elseif (function_exists('litespeed_finish_request')) {
        litespeed_finish_request();
    }
}

/* ------------------------------ request ------------------------------ */
function read_body_json() {
    $raw = file_get_contents('php://input');
    if ($raw === false || $raw === '') return [];
    if (strlen($raw) > 10240) fail('Request too large.', 413);
    $d = json_decode($raw, true);
    if (!is_array($d)) fail('Invalid JSON.', 400);
    return $d;
}

// "" when the site is at the domain root, "/sub" when it is inside a folder
function base_path() {
    $p = parse_url(isset($_SERVER['REQUEST_URI']) ? $_SERVER['REQUEST_URI'] : '/', PHP_URL_PATH);
    $i = strpos((string)$p, '/api');
    return $i === false ? '' : substr($p, 0, $i);
}

function is_https() {
    if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') return true;
    if ((isset($_SERVER['HTTP_X_FORWARDED_PROTO']) ? $_SERVER['HTTP_X_FORWARDED_PROTO'] : '') === 'https') return true;
    return (isset($_SERVER['SERVER_PORT']) ? $_SERVER['SERVER_PORT'] : '') === '443';
}

/* ------------------------------ text ------------------------------ */
function clean($v) { return is_string($v) ? trim($v) : ''; }
function str_len($s) { return function_exists('mb_strlen') ? mb_strlen($s, 'UTF-8') : strlen($s); }
function str_cut($s, $n) { return function_exists('mb_substr') ? mb_substr($s, 0, $n, 'UTF-8') : substr($s, 0, $n); }
function h($s) { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); }
function now_iso() { return gmdate('Y-m-d\TH:i:s') . '.000Z'; }

function new_id() {
    $d = random_bytes(16);
    $d[6] = chr(ord($d[6]) & 0x0f | 0x40);
    $d[8] = chr(ord($d[8]) & 0x3f | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($d), 4));
}

function slug($s) {
    $s = preg_replace('/[^a-z0-9]+/', '-', strtolower($s));
    $s = substr(trim($s, '-'), 0, 50);
    return $s === '' ? 'item' : $s;
}

function make_id($title, $list) {
    $base = slug($title);
    $id = $base;
    $ids = array_column($list, 'id');
    while (in_array($id, $ids, true)) $id = $base . '-' . bin2hex(random_bytes(2));
    return $id;
}

// Events stay "upcoming" until the end of their day, India time
function end_of_day($iso) {
    $t = strtotime($iso . 'T23:59:59+05:30');
    return $t === false ? 0 : $t;
}

/* ------------------------------ storage ------------------------------ */
function storage_dir() {
    $d = cfg('storage_dir');
    if (!$d) $d = dirname(__DIR__) . '/storage';
    $d = rtrim($d, '/\\');
    if (!is_dir($d)) @mkdir($d, 0755, true);
    return $d;
}

function media_dir() {
    $d = cfg('media_dir');
    if (!$d) $d = dirname(__DIR__, 2) . '/media';
    return rtrim($d, '/\\');
}

function data_file($name) { return storage_dir() . '/' . $name . '.json'; }

function read_json($file, $default) {
    if (!is_file($file)) return $default;
    $raw = @file_get_contents($file);
    if ($raw === false) return $default;
    $d = json_decode($raw, true);
    return $d === null ? $default : $d;
}

// Writes to a temp file first, then renames, so a half-written file can never appear
function write_json($file, $data) {
    $tmp = $file . '.tmp';
    $ok = @file_put_contents($tmp, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), LOCK_EX);
    if ($ok === false) return false;
    return @rename($tmp, $file);
}

// Run $fn while holding an exclusive lock, so two admins/visitors never overwrite each other
function with_lock($fn) {
    $fp = fopen(storage_dir() . '/.lock', 'c');
    if (!$fp) return $fn();
    flock($fp, LOCK_EX);
    try {
        return $fn();
    } finally {
        flock($fp, LOCK_UN);
        fclose($fp);
    }
}

/* ------------------------------ rate limit ------------------------------ */
// Returns true if allowed. Keeps only a short hash of the IP address, never the address itself.
function rate_allow($bucket, $max, $windowSec) {
    $ip = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : '?';
    $key = $bucket . ':' . substr(hash('sha256', $ip), 0, 16);
    return with_lock(function () use ($key, $max, $windowSec) {
        $file = data_file('ratelimit');
        $all = read_json($file, []);
        $now = time();
        foreach ($all as $k => $list) {
            $fresh = array_values(array_filter($list, function ($t) use ($now, $windowSec) { return $now - $t < $windowSec; }));
            if ($fresh) $all[$k] = $fresh; else unset($all[$k]);
        }
        $list = isset($all[$key]) ? $all[$key] : [];
        $allowed = count($list) < $max;
        if ($allowed) { $list[] = $now; $all[$key] = $list; }
        write_json($file, $all);
        return $allowed;
    });
}

/* ------------------------------ gallery ------------------------------ */
const IMG_EXT_RE = '/\.(jpe?g|png|webp|avif|gif)$/i';

function list_gallery() {
    $dir = media_dir() . '/gallery';
    $names = is_dir($dir) ? scandir($dir) : [];
    $names = array_values(array_filter($names, function ($f) { return preg_match(IMG_EXT_RE, $f); }));
    usort($names, 'strnatcasecmp');
    $out = [];
    foreach ($names as $i => $name) {
        $out[] = ['id' => $i + 1, 'name' => $name, 'url' => base_path() . '/media/gallery/' . rawurlencode($name)];
    }
    return $out;
}
