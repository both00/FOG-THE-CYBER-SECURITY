'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const PORT = Number(process.env.PORT || 3000);
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');
const DB_FILE = path.join(DATA_DIR, 'store.json');
const SESSION_DAYS = 30;
const isProduction = process.env.NODE_ENV === 'production';
const databaseUrl = process.env.DATABASE_URL;
let pool = null;
let dbReady = Promise.resolve();

if (databaseUrl) {
  const { Pool } = require('pg');
  pool = new Pool({ connectionString: databaseUrl, ssl: process.env.DATABASE_SSL === 'disable' ? false : { rejectUnauthorized: false }, max: 5, idleTimeoutMillis: 30000, connectionTimeoutMillis: 10000 });
  dbReady = pool.query(`
    CREATE TABLE IF NOT EXISTS learners (
      id UUID PRIMARY KEY, username VARCHAR(20) NOT NULL, email VARCHAR(254) NOT NULL,
      password_salt TEXT NOT NULL, password_hash TEXT NOT NULL,
      xp INTEGER NOT NULL DEFAULT 0, joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE UNIQUE INDEX IF NOT EXISTS learners_username_lower ON learners (LOWER(username));
    CREATE UNIQUE INDEX IF NOT EXISTS learners_email_lower ON learners (LOWER(email));
    CREATE TABLE IF NOT EXISTS lesson_progress (
      user_id UUID NOT NULL REFERENCES learners(id) ON DELETE CASCADE,
      lesson_id VARCHAR(80) NOT NULL, completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (user_id, lesson_id)
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY, user_id UUID NOT NULL REFERENCES learners(id) ON DELETE CASCADE,
      expires_at TIMESTAMPTZ NOT NULL
    );
    CREATE INDEX IF NOT EXISTS sessions_expiry_idx ON sessions(expires_at);
  `);
} else {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, JSON.stringify({ users: [], sessions: {} }, null, 2));
}

const localRead = () => { try { return JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch { return { users: [], sessions: {} }; } };
const localWrite = db => fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
const hash = value => crypto.createHash('sha256').update(value).digest('hex');
const hashPassword = (password, salt = crypto.randomBytes(16).toString('hex')) => new Promise((resolve, reject) => crypto.scrypt(password, salt, 64, (e, key) => e ? reject(e) : resolve({ salt, hash: key.toString('hex') })));
const safeEqual = (a, b) => { const x = Buffer.from(a || '', 'hex'), y = Buffer.from(b || '', 'hex'); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const tokenFrom = req => { const part = (req.headers.cookie || '').split(';').map(v => v.trim()).find(v => v.startsWith('fog_session=')); return part ? decodeURIComponent(part.slice(12)) : ''; };
const cookie = token => `fog_session=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_DAYS * 86400}${isProduction ? '; Secure' : ''}`;
const clearCookie = `fog_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${isProduction ? '; Secure' : ''}`;
const publicUser = (u, completed = []) => ({ id: u.id, username: u.username, email: u.email, xp: Number(u.xp || 0), level: Math.floor(Number(u.xp || 0) / 100) + 1, completed, joinedAt: u.joined_at || u.joinedAt });
const mime = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.webp':'image/webp', '.ico':'image/x-icon' };
const attempts = new Map();
function rateLimit(req, res) {
  const key = `${req.socket.remoteAddress}:${req.url}`; const now = Date.now();
  const entry = attempts.get(key) || { count: 0, start: now };
  if (now - entry.start > 15 * 60 * 1000) { entry.count = 0; entry.start = now; }
  entry.count++; attempts.set(key, entry);
  if (entry.count > 25) { send(res, 429, { error: 'Too many attempts. Please wait 15 minutes and try again.' }); return true; }
  return false;
}
function send(res, status, data, headers = {}) { res.writeHead(status, { 'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store', ...headers }); res.end(JSON.stringify(data)); }
function readBody(req) { return new Promise((resolve, reject) => { let raw=''; req.on('data', c => { raw += c; if (raw.length > 1_000_000) { reject(new Error('Request too large')); req.destroy(); } }); req.on('end', () => { try { resolve(JSON.parse(raw || '{}')); } catch { reject(new Error('Invalid JSON')); } }); req.on('error', reject); }); }
async function findUserBySession(req) {
  const token = tokenFrom(req); if (!token) return null;
  if (pool) {
    const result = await pool.query(`SELECT l.*, COALESCE(json_agg(p.lesson_id) FILTER (WHERE p.lesson_id IS NOT NULL), '[]'::json) AS completed FROM sessions s JOIN learners l ON l.id=s.user_id LEFT JOIN lesson_progress p ON p.user_id=l.id WHERE s.token_hash=$1 AND s.expires_at>NOW() GROUP BY l.id`, [hash(token)]);
    return result.rows[0] || null;
  }
  const db = localRead(), session = db.sessions[hash(token)];
  if (!session || session.expires < Date.now()) return null;
  const user = db.users.find(u => u.id === session.userId); return user ? { ...user, completed: user.completed || [] } : null;
}
async function createSession(userId) {
  const token = crypto.randomBytes(32).toString('base64url'); const expires = new Date(Date.now() + SESSION_DAYS * 86400000);
  if (pool) await pool.query('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES($1,$2,$3)', [hash(token), userId, expires]);
  else { const db = localRead(); db.sessions[hash(token)] = { userId, expires: +expires }; localWrite(db); }
  return token;
}
async function getCompleted(user) {
  if (Array.isArray(user.completed)) return user.completed;
  if (pool) { const r = await pool.query('SELECT lesson_id FROM lesson_progress WHERE user_id=$1 ORDER BY completed_at', [user.id]); return r.rows.map(x => x.lesson_id); }
  return [];
}
async function api(req, res, url) {
  await dbReady;
  if (req.method === 'GET' && url.pathname === '/api/health') return send(res, 200, { ok: true, database: pool ? 'postgresql' : 'local-file' });
  if (req.method === 'GET' && url.pathname === '/api/me') { const user = await findUserBySession(req); return send(res, 200, { user: user ? publicUser(user, await getCompleted(user)) : null }); }
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed.' });
  if (['/api/register','/api/login'].includes(url.pathname) && rateLimit(req,res)) return;
  const input = await readBody(req);
  if (url.pathname === '/api/register') {
    const username = String(input.username || '').trim(); const email = String(input.email || '').trim().toLowerCase(); const password = String(input.password || '');
    if (!/^[a-zA-Z0-9_-]{3,20}$/.test(username)) return send(res,400,{error:'Username must be 3–20 characters and use only letters, numbers, _ or -.'});
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return send(res,400,{error:'Enter a valid email address.'});
    if (password.length < 10) return send(res,400,{error:'Use a password with at least 10 characters.'});
    const cred = await hashPassword(password); const id = crypto.randomUUID();
    try {
      let user;
      if (pool) { const r = await pool.query('INSERT INTO learners(id,username,email,password_salt,password_hash) VALUES($1,$2,$3,$4,$5) RETURNING *',[id,username,email,cred.salt,cred.hash]); user=r.rows[0]; }
      else { const db=localRead(); if(db.users.some(u=>u.email.toLowerCase()===email||u.username.toLowerCase()===username.toLowerCase())) return send(res,409,{error:'That email or username is already registered.'}); user={id,username,email,salt:cred.salt,hash:cred.hash,xp:0,completed:[],joinedAt:new Date().toISOString()}; db.users.push(user); localWrite(db); }
      const token=await createSession(id); return send(res,201,{user:publicUser(user,[])},{'Set-Cookie':cookie(token)});
    } catch(e) { if (e.code==='23505') return send(res,409,{error:'That email or username is already registered.'}); throw e; }
  }
  if (url.pathname === '/api/login') {
    const identity=String(input.identity||'').trim().toLowerCase(), password=String(input.password||''); let user;
    if(pool) { const r=await pool.query('SELECT * FROM learners WHERE LOWER(email)=$1 OR LOWER(username)=$1 LIMIT 1',[identity]); user=r.rows[0]; }
    else user=localRead().users.find(u=>u.email.toLowerCase()===identity||u.username.toLowerCase()===identity);
    if(!user) return send(res,401,{error:'Incorrect username/email or password.'});
    const checked=await hashPassword(password,user.password_salt||user.salt); if(!safeEqual(checked.hash,user.password_hash||user.hash)) return send(res,401,{error:'Incorrect username/email or password.'});
    const token=await createSession(user.id); const completed=await getCompleted(user); return send(res,200,{user:publicUser(user,completed)},{'Set-Cookie':cookie(token)});
  }
  if (url.pathname === '/api/logout') {
    const token=tokenFrom(req); if(token) { if(pool) await pool.query('DELETE FROM sessions WHERE token_hash=$1',[hash(token)]); else {const db=localRead();delete db.sessions[hash(token)];localWrite(db);} }
    return send(res,200,{ok:true},{'Set-Cookie':clearCookie});
  }
  if (url.pathname === '/api/progress') {
    const user=await findUserBySession(req); if(!user) return send(res,401,{error:'Please log in to save progress.'});
    const lessonId=String(input.lessonId||''); if(!/^[a-z0-9-]{2,80}$/.test(lessonId)) return send(res,400,{error:'Invalid lesson.'});
    if(pool) { const r=await pool.query('INSERT INTO lesson_progress(user_id,lesson_id) VALUES($1,$2) ON CONFLICT DO NOTHING RETURNING lesson_id',[user.id,lessonId]); if(r.rowCount) await pool.query('UPDATE learners SET xp=xp+25 WHERE id=$1',[user.id]); }
    else {const db=localRead(),u=db.users.find(x=>x.id===user.id);u.completed||=[];if(!u.completed.includes(lessonId)){u.completed.push(lessonId);u.xp=(u.xp||0)+25;}localWrite(db);}
    const updated=await findUserBySession(req); return send(res,200,{user:publicUser(updated,await getCompleted(updated))});
  }
  return send(res,404,{error:'API endpoint not found.'});
}

const server=http.createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff'); res.setHeader('Referrer-Policy','strict-origin-when-cross-origin'); res.setHeader('X-Frame-Options','DENY'); res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');
  const url=new URL(req.url,`http://${req.headers.host||'localhost'}`);
  try {
    if(url.pathname.startsWith('/api/')) return await api(req,res,url);
    if(req.method!=='GET'&&req.method!=='HEAD') return send(res,405,{error:'Method not allowed.'});
    let pathname=decodeURIComponent(url.pathname); if(pathname==='/') pathname='/index.html';
    const file=path.resolve(ROOT,'.'+pathname); if(!file.startsWith(ROOT+path.sep)) return send(res,403,{error:'Forbidden'});
    fs.readFile(file,(err,data)=>{if(err){res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});return res.end('Not found');}res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':path.extname(file)==='.html'?'no-cache':'public, max-age=3600'});if(req.method==='HEAD')return res.end();res.end(data);});
  } catch(e) { console.error('Request failed:',e); if(!res.headersSent) send(res,500,{error:'Server error. Please try again.'}); }
});
server.listen(PORT,()=>console.log(`FOG THE CYBER running on port ${PORT} (${pool?'PostgreSQL':'local JSON storage'})`));
process.on('SIGTERM',async()=>{server.close();if(pool)await pool.end();process.exit(0);});
