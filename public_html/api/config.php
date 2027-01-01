<?php
// ==========================================================================
//  SETTINGS  –  edit this file in cPanel > File Manager (right-click > Edit)
// ==========================================================================
return [

    // Password for https://your-domain/admin  (the admin panel stays OFF while this is empty)
    'admin_password' => 'MyPassword123',

    // Any long random text (20+ letters/numbers). Keeps admin logins secure.
    'session_secret' => 'sdfs3-sdcs3-hy43g-juhn3',

    // Your website address, used for the "Open in admin" link inside emails. Example: https://nrityasswara.in
    'site_url' => 'www.nrityasswara.com',

    // Where classes, events and enquiries are saved. Default is api/storage (blocked from the web by .htaccess).
    // Safer option: a folder ABOVE public_html, e.g. '/home/YOUR_CPANEL_USER/nrityasswara-data'
    'storage_dir' => __DIR__ . '/storage',

    // Where photos and videos live (public_html/media)
    'media_dir' => dirname(__DIR__) . '/media',

    // ---------------- Email when someone sends an enquiry ----------------
    'mail' => [
        // Who receives the enquiry emails
        'to' => 'info@nrityasswara.com',

        // Sender. MUST be an address on YOUR domain (create it in cPanel > Email Accounts),
        // e.g. no-reply@nrityasswara.in. Gmail/Yahoo addresses will not work here.
        'from' => 'info@nrityasswara.com',
        'from_name' => 'Nrityasswara Website',

        // 'mail' = PHP mail() (works on GoDaddy cPanel hosting, no setup)
        // 'smtp' = send through an SMTP server (see the 'smtp' block below)
        'driver' => 'mail',

        // Only used when driver = 'smtp'. GoDaddy's built-in relay needs no login:
        //   host 'localhost', port 25, secure '', user '' , pass ''
        // For a mailbox on your domain use its details with port 465 and secure 'ssl'.
        'smtp' => [
            'host' => 'localhost',
            'port' => 25,
            'secure' => '',      // '' or 'ssl' or 'tls'
            'user' => '',
            'pass' => '',
        ],

        // true = also email the visitor "we received your message"
        'send_confirmation' => false,
    ],
];
