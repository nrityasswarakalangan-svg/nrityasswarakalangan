// Admin login: one password (ADMIN_PASSWORD) -> signed, HttpOnly session cookie.
const crypto = require('crypto');

// Set SESSION_SECRET so logins survive a server restart. Without it a random secret is used each start.
const SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_MS = 8 * 60 * 60 * 1000; // 8 hours
const COOKIE = 'admin_session';

const b64 = (s) => Buffer.from(s).toString('base64url');
const hmac = (body) => crypto.createHmac('sha256', SECRET).update(body).digest('base64url');

function sign(payload) {
  const body = b64(JSON.stringify(payload));
  return `${body}.${hmac(body)}`;
}

function verify(token) {
  if (typeof token !== 'string') return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  const a = Buffer.from(sig);
  const b = Buffer.from(hmac(body));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString());
    return payload.exp > Date.now() ? payload : null;
  } catch (e) {
    return null;
  }
}

function parseCookies(header = '') {
  const out = {};
  header.split(';').forEach((part) => {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  });
  return out;
}

function passwordMatches(input) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || typeof input !== 'string') return false;
  const hash = (s) => crypto.createHash('sha256').update(s).digest();
  return crypto.timingSafeEqual(hash(input), hash(expected)); // constant-time
}

function isHttps(req) {
  return req.secure || req.get('x-forwarded-proto') === 'https';
}

function setSession(req, res) {
  const token = sign({ role: 'admin', exp: Date.now() + SESSION_MS });
  const flags = ['HttpOnly', 'SameSite=Strict', 'Path=/', `Max-Age=${SESSION_MS / 1000}`];
  if (isHttps(req)) flags.push('Secure');
  res.setHeader('Set-Cookie', `${COOKIE}=${token}; ${flags.join('; ')}`);
}

function clearSession(res) {
  res.setHeader('Set-Cookie', `${COOKIE}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`);
}

function requireAdmin(req, res, next) {
  if (!process.env.ADMIN_PASSWORD) {
    return res.status(503).json({ error: 'Admin panel is disabled. Set ADMIN_PASSWORD in server/.env and restart the server.' });
  }
  if (!verify(parseCookies(req.headers.cookie)[COOKIE])) {
    return res.status(401).json({ error: 'Please log in.' });
  }
  next();
}

module.exports = { passwordMatches, setSession, clearSession, requireAdmin };
