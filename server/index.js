// Express server
//  - Public API:  /api/classes, /api/events, /api/gallery, /api/site-media, /api/contact
//  - Admin API:   /api/admin/...  (login required)
//  - Media:       /media/...      (images + video, with Range support)
//  - Website:     serves the built React app from client/dist
require('dotenv').config({ path: require('path').join(__dirname, '.env') });

const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const { MEDIA_DIR, files, readJson, writeJson, listGallery } = require('./lib/storage');
const { createLimiter } = require('./lib/limiter');
const { sendEnquiryMail } = require('./lib/mailer');
const adminRouter = require('./routes/admin');

const app = express();
const port = process.env.PORT || 4000;

app.disable('x-powered-by');
if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1);

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

/* ---------- Media (images + video) ---------- */
app.use('/media', express.static(MEDIA_DIR, { maxAge: '1h', index: false, dotfiles: 'ignore', fallthrough: false }));

function firstExisting(relBase, exts) {
  for (const ext of exts) {
    if (fs.existsSync(path.join(MEDIA_DIR, `${relBase}.${ext}`))) return `/media/${relBase}.${ext}`;
  }
  return null;
}

/* ---------- Public API ---------- */
app.get('/api/health', (req, res) => res.json({ ok: true }));

app.get('/api/site-media', (req, res) => {
  res.json({
    video: firstExisting('video/background', ['mp4', 'webm']),
    logo: firstExisting('images/logo', ['png', 'svg', 'webp', 'jpg', 'jpeg']),
    guru: firstExisting('images/guru', ['jpg', 'jpeg', 'png', 'webp'])
  });
});

app.get('/api/classes', (req, res) => res.json(readJson(files.classes, [])));

app.get('/api/classes/:id', (req, res) => {
  const found = readJson(files.classes, []).find((c) => c.id === req.params.id);
  if (!found) return res.status(404).json({ error: 'Class not found.' });
  res.json(found);
});

const endOfDay = (iso) => new Date(`${iso}T23:59:59+05:30`).getTime(); // India time

app.get('/api/events', (req, res) => {
  const now = Date.now();
  const all = readJson(files.events, []);
  const upcoming = all.filter((e) => endOfDay(e.until) >= now).sort((a, b) => endOfDay(a.until) - endOfDay(b.until));
  const previous = all.filter((e) => endOfDay(e.until) < now).sort((a, b) => endOfDay(b.until) - endOfDay(a.until));
  res.json({ upcoming, previous });
});

app.get('/api/gallery', (req, res) => res.json(listGallery()));

/* ---------- Enquiry form: save, then email the school ---------- */
const contactLimiter = createLimiter(5, 15 * 60 * 1000); // 5 messages / 15 min / IP
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[\d\s\-()]{7,20}$/;
const clean = (v) => (typeof v === 'string' ? v.trim() : '');

app.post('/api/contact', (req, res) => {
  if (!contactLimiter.hit(req.ip)) {
    return res.status(429).json({ error: 'Too many messages. Please try again in a few minutes.' });
  }
  const body = req.body || {};

  // Honeypot: real users never fill this hidden field
  if (clean(body.website)) return res.json({ ok: true });

  const name = clean(body.name);
  const email = clean(body.email);
  const phone = clean(body.phone);
  const message = clean(body.message);

  if (!name || !email || !message) return res.status(400).json({ error: 'Name, email and message are required.' });
  if (name.length > 100) return res.status(400).json({ error: 'Name is too long.' });
  if (email.length > 254 || !EMAIL_RE.test(email)) return res.status(400).json({ error: 'Please enter a valid email address.' });
  if (phone && !PHONE_RE.test(phone)) return res.status(400).json({ error: 'Please enter a valid phone number.' });
  if (message.length < 5 || message.length > 2000) {
    return res.status(400).json({ error: 'Message must be between 5 and 2000 characters.' });
  }

  const entry = {
    id: crypto.randomUUID(),
    name,
    email,
    phone,
    message,
    receivedAt: new Date().toISOString(),
    read: false,
    emailStatus: 'pending'
  };

  try {
    const list = readJson(files.contacts, []);
    list.push(entry);
    writeJson(files.contacts, list);
  } catch (err) {
    console.error('Could not save contact:', err);
    return res.status(500).json({ error: 'Could not save your message. Please try again.' });
  }
  console.log('New enquiry from', entry.name, `<${entry.email}>`);
  res.status(201).json({ ok: true }); // answer the visitor now; the email is sent in the background

  sendEnquiryMail(entry)
    .then((status) => {
      const list = readJson(files.contacts, []);
      const saved = list.find((c) => c.id === entry.id);
      if (saved) {
        saved.emailStatus = status;
        writeJson(files.contacts, list);
      }
      if (status === 'not-configured') console.log('Email not sent: SMTP is not configured (see server/.env.example).');
    })
    .catch((err) => console.error('Mail step failed:', err));
});

/* ---------- Admin API ---------- */
app.use('/api/admin', adminRouter);

// Unknown /api routes -> JSON 404 (not the React page)
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

/* ---------- React build ---------- */
const clientBuildPath = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientBuildPath)) {
  app.use(express.static(clientBuildPath, { index: false }));
  app.get('*', (req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(clientBuildPath, 'index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res.status(503).send('Client not built yet. Run "npm run build" in the project root, then restart the server.');
  });
}

/* ---------- Errors ---------- */
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON.' });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'File or request is too large.' });
  if (err.status && err.status >= 400 && err.status < 500) return res.status(err.status).send('Not found');
  console.error(err);
  res.status(500).json({ error: 'Server error.' });
});

const server = app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use. Close the other server or start with a different PORT.`);
    process.exit(1);
  }
  throw err;
});
