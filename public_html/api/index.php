<?php
// Front controller: .htaccess sends every /api/... request here.
error_reporting(E_ALL);
ini_set('display_errors', '0');   // never show PHP errors to visitors
ini_set('log_errors', '1');

require __DIR__ . '/lib/helpers.php';
require __DIR__ . '/lib/auth.php';
require __DIR__ . '/lib/mailer.php';
require __DIR__ . '/routes/public.php';
require __DIR__ . '/routes/admin.php';

set_exception_handler(function ($e) {
    error_log('API error: ' . $e->getMessage());
    if (!headers_sent()) send_json(['error' => 'Server error.'], 500);
});

$method = isset($_SERVER['REQUEST_METHOD']) ? strtoupper($_SERVER['REQUEST_METHOD']) : 'GET';
$path = (string)parse_url(isset($_SERVER['REQUEST_URI']) ? $_SERVER['REQUEST_URI'] : '/', PHP_URL_PATH);
$i = strpos($path, '/api');
$route = $i === false ? $path : substr($path, $i + 4);                // "/classes/abc"
$parts = array_values(array_filter(explode('/', trim($route, '/')), 'strlen'));
$parts = array_map('rawurldecode', $parts);

if (count($parts) === 0) fail('Not found', 404);

if ($parts[0] === 'admin') {
    handle_admin($method, array_slice($parts, 1));
} else {
    handle_public($method, $parts);
}

fail('Not found', 404);   // nothing matched
