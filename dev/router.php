<?php
// Local testing only (not uploaded to GoDaddy). Imitates the rules in public_html/.htaccess:
//   php -S localhost:8000 -t public_html dev/router.php
$uri = rawurldecode((string)parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));
$root = $_SERVER['DOCUMENT_ROOT'];

if (preg_match('#^/api(/|$)#', $uri)) {            // API -> PHP
    require $root . '/api/index.php';
    return true;
}
if ($uri !== '/' && is_file($root . $uri)) {        // real files (assets, media)
    return false;
}
header('Content-Type: text/html; charset=utf-8');   // everything else -> React app
readfile($root . '/index.html');
return true;
