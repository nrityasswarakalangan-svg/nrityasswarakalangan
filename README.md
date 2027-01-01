# Nrityasswara Kalangan – website (React + PHP, for GoDaddy / any PHP hosting)

| Folder | What it is |
|---|---|
| `public_html/` | **The finished website.** Upload this to your hosting (see HOSTING-GODADDY.md). React pages (built) + PHP API (`api/`) + photos (`media/`) |
| `client/` | React source code (customer site + admin panel) |
| `scripts/`, `dev/` | build helper and local test router |
| `server/` | the earlier Node.js/Express version (not needed for PHP hosting; kept for reference) |

## Build after changing the React code
```
npm run install:all       # once
npm run build:php         # builds client/ and copies it into public_html/ (api/, media/, .htaccess are not touched)
```

## PHP API (public_html/api)
Public: `GET /api/classes`, `/api/classes/:id`, `/api/events`, `/api/gallery`, `/api/site-media`, `POST /api/contact`
Admin (login cookie): everything under `/api/admin/` – login, logout, me, stats, classes, events, gallery, contacts

Settings are in `public_html/api/config.php`. Data is stored as JSON files in `api/storage/` (no database needed).
Requires PHP 7.4+ (8.1+ recommended).

C:\xampp\php\php.exe -S localhost:8000 -t public_html dev/router.php
npm run build:php

