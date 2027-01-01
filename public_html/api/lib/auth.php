<?php
// Admin login: one password (config.php) -> signed, HttpOnly cookie that lasts 8 hours.

const ADMIN_COOKIE = 'admin_session';
const SESSION_SECONDS = 28800;

function b64u_encode($s) { return rtrim(strtr(base64_encode($s), '+/', '-_'), '='); }
function b64u_decode($s) { return base64_decode(strtr($s, '-_', '+/')); }

function auth_secret() {
    $s = (string)cfg('session_secret', '');
    if ($s === '') $s = hash('sha256', 'nrityasswara|' . (string)cfg('admin_password', ''));
    return $s;
}

function token_make() {
    $body = b64u_encode(json_encode(['role' => 'admin', 'exp' => time() + SESSION_SECONDS]));
    return $body . '.' . b64u_encode(hash_hmac('sha256', $body, auth_secret(), true));
}

function token_valid($token) {
    if (!is_string($token) || strpos($token, '.') === false) return false;
    list($body, $sig) = explode('.', $token, 2);
    $expected = b64u_encode(hash_hmac('sha256', $body, auth_secret(), true));
    if (!hash_equals($expected, $sig)) return false;
    $p = json_decode((string)b64u_decode($body), true);
    return is_array($p) && isset($p['exp']) && $p['exp'] > time();
}

function password_ok($input) {
    $expected = (string)cfg('admin_password', '');
    if ($expected === '' || !is_string($input)) return false;
    return hash_equals(hash('sha256', $expected), hash('sha256', $input)); // constant-time
}

function set_session_cookie() {
    setcookie(ADMIN_COOKIE, token_make(), [
        'expires' => time() + SESSION_SECONDS,
        'path' => '/',
        'secure' => is_https(),
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
}

function clear_session_cookie() {
    setcookie(ADMIN_COOKIE, '', [
        'expires' => time() - 3600,
        'path' => '/',
        'secure' => is_https(),
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
}

function admin_enabled() { return (string)cfg('admin_password', '') !== ''; }

function require_admin() {
    if (!admin_enabled()) {
        fail('Admin panel is disabled. Set admin_password in api/config.php.', 503);
    }
    $token = isset($_COOKIE[ADMIN_COOKIE]) ? $_COOKIE[ADMIN_COOKIE] : '';
    if (!token_valid($token)) fail('Please log in.', 401);
}
