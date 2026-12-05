const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');
const DB_FILE = path.join(DATA_DIR, 'store.json');
fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, JSON.stringify({ users: [], sessions: {} }, null, 2));

function readDB() { try { return JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch { return { users: [], sessions: {} }; } }
function writeDB(db) { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); }
function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  return new Promise((resolve, reject) => crypto.scrypt(password, salt, 64, (err, key) => err ? reject(err) : resolve({ salt, hash: key.toString('hex') })));
}
function safeEqual(a, b) {
  const aa = Buffer.from(a || '', 'hex'), bb = Buffer.from(b || '', 'hex');
  return aa.length === bb.length && crypto.timingSafeEqual(aa, bb);
}
function parseCookies(req) {
  return Object.fromEntries((req.headers.cookie || '').split(';').map(x => x.trim()).filter(Boolean).map(x => {
    const i = x.indexOf('='); return [x.slice(0, i), decodeURIComponent(x.slice(i + 1))];
  }));
}
function send(res, status, data, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(JSON.stringify(data));
}
function body(req) {
  return new Promise((resolve, reject) => {
    let raw = ''; req.on('data', c => { raw += c; if (raw.length > 1e6) req.destroy(); });
    req.on('end', () => { try { resolve(JSON.parse(raw || '{}')); } catch { reject(new Error('Invalid request body')); } });
  });
}
function currentUser(req, db) {
  const token = parseCookies(req).fog_session;
  const session = token && db.sessions[token];
  if (!session || session.expires < Date.now()) return null;
  return db.users.find(u => u.id === session.userId) || null;
}
function publicUser(u) {
  const xp = u.xp || 0;
  return { id: u.id, username: u.username, email: u.email, xp, level: Math.floor(xp / 100) + 1, completed: u.completed || [], joinedAt: u.joinedAt };
}
function sessionCookie(token) {
  return `fog_session=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800`;
}
const mime = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8', '.svg':'image/svg+xml' };

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (req.method === 'GET' && url.pathname.startsWith('/api/')) {
    const db = readDB();
    if (url.pathname === '/api/me') {
      const user = currentUser(req, db);
      return user ? send(res, 200, { user: publicUser(user) }) : send(res, 200, { user: null });
    }
    return send(res, 404, { error: 'Not found' });
  }
  if (req.method === 'POST' && url.pathname.startsWith('/api/')) {
    try {
      const input = await body(req);
      const db = readDB();
      if (url.pathname === '/api/register') {
        const username = String(input.username || '').trim();
        const email = String(input.email || '').trim().toLowerCase();
        const password = String(input.password || '');
        if (username.length < 3 || username.length > 20) return send(res, 400, { error: 'Username must be 3–20 characters.' });
        if (!/^[a-zA-Z0-9_-]+$/.test(username)) return send(res, 400, { error: 'Use only letters, numbers, _ or - in your username.' });
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return send(res, 400, { error: 'Enter a valid email address.' });
        if (password.length < 8) return send(res, 400, { error: 'Password must be at least 8 characters.' });
        if (db.users.some(u => u.email === email || u.username.toLowerCase() === username.toLowerCase())) return send(res, 409, { error: 'That email or username is already registered.' });
        const cred = await hashPassword(password);
        const user = { id: crypto.randomUUID(), username, email, ...cred, xp: 0, completed: [], joinedAt: new Date().toISOString() };
        db.users.push(user);
        const token = crypto.randomBytes(32).toString('hex');
        db.sessions[token] = { userId: user.id, expires: Date.now() + 7 * 86400000 };
        writeDB(db);
        return send(res, 201, { user: publicUser(user) }, { 'Set-Cookie': sessionCookie(token) });
      }
      if (url.pathname === '/api/login') {
        const identity = String(input.identity || '').trim().toLowerCase();
        const user = db.users.find(u => u.email === identity || u.username.toLowerCase() === identity);
        if (!user) return send(res, 401, { error: 'Incorrect username/email or password.' });
        const attempt = await hashPassword(String(input.password || ''), user.salt);
        if (!safeEqual(attempt.hash, user.hash)) return send(res, 401, { error: 'Incorrect username/email or password.' });
        const token = crypto.randomBytes(32).toString('hex');
        db.sessions[token] = { userId: user.id, expires: Date.now() + 7 * 86400000 };
        writeDB(db);
        return send(res, 200, { user: publicUser(user) }, { 'Set-Cookie': sessionCookie(token) });
      }
      if (url.pathname === '/api/logout') {
        const token = parseCookies(req).fog_session;
        if (token) delete db.sessions[token];
        writeDB(db);
        return send(res, 200, { ok: true }, { 'Set-Cookie': 'fog_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0' });
      }
      if (url.pathname === '/api/progress') {
        const user = currentUser(req, db);
        if (!user) return send(res, 401, { error: 'Please log in.' });
        const lessonId = String(input.lessonId || '');
        if (!/^[a-z0-9-]{2,40}$/.test(lessonId)) return send(res, 400, { error: 'Invalid lesson.' });
        user.completed ||= [];
        if (!user.completed.includes(lessonId)) { user.completed.push(lessonId); user.xp = (user.xp || 0) + 25; }
        writeDB(db);
        return send(res, 200, { user: publicUser(user) });
      }
      return send(res, 404, { error: 'Not found' });
    } catch (e) { return send(res, 400, { error: 'Could not process request.' }); }
  }
  let pathname = decodeURIComponent(url.pathname);
  if (pathname === '/') pathname = '/index.html';
  const file = path.normalize(path.join(ROOT, pathname));
  if (!file.startsWith(ROOT + path.sep)) return send(res, 403, { error: 'Forbidden' });
  fs.readFile(file, (err, data) => {
    if (err) return send(res, 404, { error: 'Not found' });
    res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin' });
    res.end(data);
  });
});
server.listen(PORT, () => console.log(`FOG THE CYBER is live at http://localhost:${PORT}`));
