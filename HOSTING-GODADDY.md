# Put the website on GoDaddy (cPanel hosting, one domain)

Everything you upload is inside **public_html/** (already built, nothing to install).
The ready-to-upload file is **public_html-upload.zip**.

## 1. Choose the PHP version
GoDaddy → **My Products → Web Hosting → Manage → cPanel Admin** → **MultiPHP Manager** (or "Select PHP Version")
→ choose your domain → pick **PHP 8.1 or newer** (8.3 is fine) → Apply.

## 2. Upload the site
1. cPanel → **File Manager** → open **public_html**.
2. Click **Settings** (top right) → tick **Show Hidden Files (dotfiles)** → Save. (`.htaccess` is a hidden file and is required.)
3. Delete the placeholder/parking files that GoDaddy put there (for example an old `index.html` or `default.php`).
4. **Upload** `public_html-upload.zip` → right-click it → **Extract** → delete the zip.
5. Check that `.htaccess`, `index.html`, `assets`, `api` and `media` are directly inside `public_html`
   (not inside another folder).

## 3. Edit the settings
File Manager → `public_html/api/config.php` → right-click → **Edit**. Fill in:

| Setting | What to write |
|---|---|
| `admin_password` | the password for `/admin` (admin stays OFF while empty) |
| `session_secret` | any long random text, 20+ letters/numbers |
| `site_url` | `https://your-domain.com` |
| `mail.to` | where enquiry emails go (already your Gmail) |
| `mail.from` | an address **on your own domain**, e.g. `no-reply@your-domain.com` |

GoDaddy requires the sender to be on your own domain (a Gmail address as sender fails). The address needs a mailbox
or forwarder so replies/bounces have somewhere to go. Leave `driver` as `'mail'`. If emails do not arrive, change
`driver` to `'smtp'` (the `smtp` block is already filled in for GoDaddy's built-in relay: host `localhost`, port 25,
no login) and make sure your domain's SPF record includes `secureserver.net`.

## 4. Turn on HTTPS
cPanel → **SSL/TLS Status** (AutoSSL) or GoDaddy → your SSL certificate → make sure your domain has an active certificate.
Then edit `public_html/.htaccess` and remove the `#` in front of the two lines under "force HTTPS".

## 5. Add your logo, guru photo and video (optional)
File Manager → upload into `public_html/media/`:

| File | Path |
|---|---|
| Logo | `media/images/logo.png` |
| Guru photo | `media/images/guru.jpg` |
| Background video | `media/video/background.mp4` |

Gallery photos are uploaded from the admin panel (Gallery page).

## 6. Test
- `https://your-domain.com` → the website
- `https://your-domain.com/api/health` → shows `{"ok":true}`
- `https://your-domain.com/admin` → log in, add a class, check it on the Classes page
- Send a test enquiry from the Contact page → it appears in Admin → Enquiries (the column "Email sent" shows the result)

## 7. Keep your data safe
- Everything the admin changes lives in `api/storage/` (classes, events, enquiries) and `media/gallery/` (photos).
  **Download both folders now and then as a backup** (or use cPanel → Backup).
- Better security (recommended): in File Manager create a folder **next to** public_html, e.g. `/home/YOUR_CPANEL_USER/nrityasswara-data`,
  move everything from `api/storage/` into it, and set `'storage_dir' => '/home/YOUR_CPANEL_USER/nrityasswara-data'` in `config.php`.
  Then your enquiries are not inside the web folder at all.
- Moving your old enquiries: upload your old `server/data/contacts.json` into `api/storage/` (same format).

## 8. Updating the website later
On your computer: `npm run install:all` (once), then `npm run build:php`. Upload **only** `public_html/index.html` and the
`public_html/assets` folder (replace the old ones). **Do not** overwrite `api/config.php`, `api/storage` or `media`.
If you change PHP files in `api/`, upload those files too.

## Troubleshooting
| Problem | Fix |
|---|---|
| Home page works but `/classes` shows "Not found" after refresh | `.htaccess` is missing. Show hidden files and re-upload it. |
| "500 Internal Server Error" | PHP version too old (use 8.1+), or `.htaccess` was edited wrongly. Look at cPanel → **Errors**. |
| `/admin` says admin is disabled | `admin_password` in `api/config.php` is empty or the file was not saved. |
| Enquiry saved but "Email failed" / "Email off" | Set `mail.from` to an address on your domain (not Gmail); see step 3. |
| Photo upload fails | Photo too large: keep photos under ~5 MB, or raise `upload_max_filesize` / `post_max_size` in cPanel → **MultiPHP INI Editor**. |
| Changes do not show | Press `Ctrl + F5`. |

## Test it on your own computer first (optional)
Install **XAMPP** (Apache + PHP) and copy `public_html` into its `htdocs` folder, or with PHP installed run
`npm run dev:php` and open http://localhost:8000.
