// Everything under /api/admin. Only /login and /logout are public; the rest need the session cookie.
const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const auth = require('../lib/auth');
const { createLimiter } = require('../lib/limiter');
const { isMailConfigured } = require('../lib/mailer');
const { files, readJson, writeJson, GALLERY_DIR, IMG_EXT, listGallery } = require('../lib/storage');

const router = express.Router();
const loginLimiter = createLimiter(10, 15 * 60 * 1000); // 10 tries / 15 min / IP

const clean = (v) => (typeof v === 'string' ? v.trim() : '');
const fail = (res, msg, status = 400) => res.status(status).json({ error: msg });

router.use((req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

/* ---------------- login / logout ---------------- */
router.post('/login', (req, res) => {
  if (!process.env.ADMIN_PASSWORD) {
    return fail(res, 'Admin panel is disabled. Set ADMIN_PASSWORD in server/.env and restart the server.', 503);
  }
  if (!loginLimiter.hit(req.ip)) return fail(res, 'Too many attempts. Try again in 15 minutes.', 429);
  if (!auth.passwordMatches((req.body || {}).password)) return fail(res, 'Wrong password.', 401);
  auth.setSession(req, res);
  res.json({ ok: true });
});

router.post('/logout', (req, res) => {
  auth.clearSession(res);
  res.json({ ok: true });
});

router.use(auth.requireAdmin);

router.get('/me', (req, res) => res.json({ ok: true }));

/* ---------------- helpers ---------------- */
const slug = (s) =>
  s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50) || 'item';

function makeId(title, list) {
  const base = slug(title);
  let id = base;
  while (list.some((x) => x.id === id)) id = `${base}-${crypto.randomBytes(2).toString('hex')}`;
  return id;
}

const endOfDay = (iso) => new Date(`${iso}T23:59:59+05:30`).getTime();

/* ---------------- stats ---------------- */
router.get('/stats', (req, res) => {
  const classes = readJson(files.classes, []);
  const events = readJson(files.events, []);
  const contacts = readJson(files.contacts, []);
  const now = Date.now();
  res.json({
    classes: classes.length,
    events: events.length,
    upcomingEvents: events.filter((e) => endOfDay(e.until) >= now).length,
    photos: listGallery().length,
    enquiries: contacts.length,
    unreadEnquiries: contacts.filter((c) => !c.read).length,
    emailConfigured: isMailConfigured()
  });
});

/* ---------------- classes ---------------- */
function readClass(b) {
  const v = {
    dance: clean(b.dance).slice(0, 40),
    title: clean(b.title),
    level: clean(b.level).slice(0, 40),
    timing: clean(b.timing),
    age: clean(b.age).slice(0, 20)
  };
  if (!v.title) return { error: 'Title is required.' };
  if (v.title.length > 100) return { error: 'Title is too long (max 100).' };
  /*if (!v.timing) return { error: 'Timing is required (for example "Sat–Sun, 9:00–10:30 AM").' };
  if (v.timing.length > 100) return { error: 'Timing is too long (max 100).' };*/
  return { value: v };
}

router.get('/classes', (req, res) => res.json(readJson(files.classes, [])));

router.post('/classes', (req, res) => {
  const { value, error } = readClass(req.body || {});
  if (error) return fail(res, error);
  const list = readJson(files.classes, []);
  const item = { id: makeId(value.title, list), ...value };
  list.push(item);
  writeJson(files.classes, list);
  res.status(201).json(item);
});

router.put('/classes/:id', (req, res) => {
  const { value, error } = readClass(req.body || {});
  if (error) return fail(res, error);
  const list = readJson(files.classes, []);
  const i = list.findIndex((c) => c.id === req.params.id);
  if (i === -1) return fail(res, 'Class not found.', 404);
  list[i] = { id: list[i].id, ...value };
  writeJson(files.classes, list);
  res.json(list[i]);
});

router.delete('/classes/:id', (req, res) => {
  const list = readJson(files.classes, []);
  const next = list.filter((c) => c.id !== req.params.id);
  if (next.length === list.length) return fail(res, 'Class not found.', 404);
  writeJson(files.classes, next);
  res.json({ ok: true });
});

/* ---------------- events ---------------- */
function readEvent(b) {
  const title = clean(b.title);
  const until = clean(b.until);
  const description = clean(b.description);
  let label = clean(b.label);
  if (!title) return { error: 'Title is required.' };
  if (title.length > 120) return { error: 'Title is too long (max 120).' };
  const d = new Date(`${until}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(until) || isNaN(d) || d.toISOString().slice(0, 10) !== until) {
    return { error: 'Please choose a valid date.' };
  }
  if (description.length > 500) return { error: 'Description is too long (max 500).' };
  if (!label) {
    label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  }
  return { value: { title, label: label.slice(0, 40), until, description } };
}

router.get('/events', (req, res) => {
  const now = Date.now();
  const list = readJson(files.events, [])
    .map((e) => ({ ...e, isUpcoming: endOfDay(e.until) >= now }))
    .sort((a, b) => endOfDay(b.until) - endOfDay(a.until));
  res.json(list);
});

router.post('/events', (req, res) => {
  const { value, error } = readEvent(req.body || {});
  if (error) return fail(res, error);
  const list = readJson(files.events, []);
  const item = { id: makeId(value.title, list), ...value };
  list.push(item);
  writeJson(files.events, list);
  res.status(201).json(item);
});

router.put('/events/:id', (req, res) => {
  const { value, error } = readEvent(req.body || {});
  if (error) return fail(res, error);
  const list = readJson(files.events, []);
  const i = list.findIndex((e) => e.id === req.params.id);
  if (i === -1) return fail(res, 'Event not found.', 404);
  list[i] = { id: list[i].id, ...value };
  writeJson(files.events, list);
  res.json(list[i]);
});

router.delete('/events/:id', (req, res) => {
  const list = readJson(files.events, []);
  const next = list.filter((e) => e.id !== req.params.id);
  if (next.length === list.length) return fail(res, 'Event not found.', 404);
  writeJson(files.events, next);
  res.json({ ok: true });
});

/* ---------------- gallery photos ---------------- */
const MIME_EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' };

// The file's first bytes must match its claimed type (stops renamed non-images)
function looksLikeImage(buf, mime) {
  if (!Buffer.isBuffer(buf) || buf.length < 12) return false;
  if (mime === 'image/jpeg') return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (mime === 'image/png') return buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (mime === 'image/gif') return buf.slice(0, 4).toString('latin1') === 'GIF8';
  if (mime === 'image/webp') return buf.slice(0, 4).toString('latin1') === 'RIFF' && buf.slice(8, 12).toString('latin1') === 'WEBP';
  return false;
}

router.get('/gallery', (req, res) => res.json(listGallery()));

// Upload one photo: raw image bytes in the body, original file name in ?name=
router.post('/gallery', express.raw({ type: Object.keys(MIME_EXT), limit: '10mb' }), (req, res) => {
  const mime = (req.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (!MIME_EXT[mime]) return fail(res, 'Only JPG, PNG, WEBP or GIF images are allowed.', 415);
  if (!looksLikeImage(req.body, mime)) return fail(res, 'This file is not a valid image.');

  const original = path.parse(path.basename(clean(String(req.query.name || 'photo')))).name;
  let base = original.replace(/[^A-Za-z0-9._ -]+/g, '-').replace(/^[.\s-]+/, '').slice(0, 60) || 'photo';
  let name = base + MIME_EXT[mime];
  if (fs.existsSync(path.join(GALLERY_DIR, name))) name = `${base}-${Date.now()}${MIME_EXT[mime]}`;

  fs.writeFileSync(path.join(GALLERY_DIR, name), req.body);
  res.status(201).json({ name, url: `/media/gallery/${encodeURIComponent(name)}` });
});

router.delete('/gallery/:name', (req, res) => {
  const name = req.params.name;
  if (name !== path.basename(name) || !IMG_EXT.test(name)) return fail(res, 'Invalid file name.');
  const file = path.join(GALLERY_DIR, name);
  if (!fs.existsSync(file)) return fail(res, 'Photo not found.', 404);
  fs.unlinkSync(file);
  res.json({ ok: true });
});

/* ---------------- enquiries (contact form messages) ---------------- */
router.get('/contacts', (req, res) => {
  const list = readJson(files.contacts, []).sort((a, b) => (a.receivedAt < b.receivedAt ? 1 : -1));
  res.json(list);
});

router.patch('/contacts/:id', (req, res) => {
  const list = readJson(files.contacts, []);
  const item = list.find((c) => c.id === req.params.id);
  if (!item) return fail(res, 'Enquiry not found.', 404);
  item.read = Boolean((req.body || {}).read);
  writeJson(files.contacts, list);
  res.json(item);
});

router.delete('/contacts/:id', (req, res) => {
  const list = readJson(files.contacts, []);
  const next = list.filter((c) => c.id !== req.params.id);
  if (next.length === list.length) return fail(res, 'Enquiry not found.', 404);
  writeJson(files.contacts, next);
  res.json({ ok: true });
});

module.exports = router;
