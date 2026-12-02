// Auth + static server for English Grammar Challenge.
// Zero dependencies: node:http for routing, node:sqlite for the local user
// database, node:crypto for password hashing (scrypt) and session tokens.
//
// Routes:
//   GET  /healthz                 liveness (no auth)
//   POST /api/register            {username, password} -> creates account + session
//   POST /api/login               {username, password} -> session cookie
//   POST /api/logout              clears session
//   GET  /api/me                  {username, role} | 401
//   GET  /api/signup-open         {open} — public, drives the login page
//   GET  /api/profile             {profile|null}       | 401
//   PUT  /api/profile             body = profile JSON  | 401
//   DELETE /api/profile           clears stored profile | 401
//   GET  /api/admin/settings      {signupOpen}          | 403 (admin only)
//   POST /api/admin/settings      {signupOpen: bool}    | 403
//   GET  /api/admin/users         list users            | 403 (admin only)
//   POST /api/admin/users         {username,password,role?} create | 403
//   POST /api/admin/users/:id/role     {role} promote/demote       | 403
//   POST /api/admin/users/:id/password {password} reset + sign-out | 403
//   DELETE /api/admin/users/:id   delete user (+profile/sessions)  | 403
//   GET  *                        static dist/ when signed in; login page otherwise
//
// Roles: the first account ever created is 'admin' (existing databases are
// migrated by promoting the oldest user), everyone else starts as 'user'.
import { createServer } from 'node:http';
import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const PORT = Number(process.env.PORT || 8090);
const DB_PATH = process.env.DB_PATH || join(ROOT, 'data', 'english.db');
const SESSION_DAYS = 30;
const COOKIE = '***';
const MAX_BODY = 2 * 1024 * 1024; // profiles are small JSON; cap to be safe

// ---------------------------------------------------------------- database
mkdirSync(DB_PATH.slice(0, DB_PATH.lastIndexOf('/')), { recursive: true });
const db = new DatabaseSync(DB_PATH);
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    pass_hash TEXT NOT NULL,
    created_at TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user',
    last_seen INTEGER
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS profiles (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    json TEXT NOT NULL,
    updated_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

// Migration for databases created before roles existed: add the missing
// columns, then make the first (oldest) user the administrator.
const userCols = db.prepare('SELECT name FROM pragma_table_info(\'users\')').all().map((c) => c.name);
if (!userCols.includes('role')) db.exec(`ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'user'`);
if (!userCols.includes('last_seen')) db.exec(`ALTER TABLE users ADD COLUMN last_seen INTEGER`);
if (!db.prepare(`SELECT 1 FROM users WHERE role = 'admin' LIMIT 1`).get()) {
  const first = db.prepare('SELECT id FROM users ORDER BY id LIMIT 1').get();
  if (first) db.prepare(`UPDATE users SET role = 'admin' WHERE id = ?`).run(first.id);
}

// ------------------------------------------------------------ settings
function getSetting(key, fallback) {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
  return row ? row.value : fallback;
}
function setSetting(key, value) {
  db.prepare(`INSERT INTO settings (key, value) VALUES (?, ?)
              ON CONFLICT(key) DO UPDATE SET value = excluded.value`)
    .run(key, value);
}
// Admins can close self-service signup; a database with no accounts must
// always allow the very first one through, otherwise nobody could get in.
function signupsOpen() {
  if (!db.prepare('SELECT id FROM users LIMIT 1').get()) return true;
  return getSetting('signup_open', '1') !== '0';
}

// ------------------------------------------------------------ passwords
function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}
function verifyPassword(password, stored) {
  const [salt, hash] = String(stored).split(':');
  if (!salt || !hash) return false;
  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, 'hex');
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}

// ------------------------------------------------------------ sessions
function newSession(userId) {
  const token = randomBytes(32).toString('hex');
  const now = Date.now();
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(now);
  db.prepare('INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)')
    .run(sha256(token), userId, now, now + SESSION_DAYS * 86400_000);
  return token;
}
function sha256(s) {
  return createHash('sha256').update(s).digest('hex');
}
function sessionCookie(token, maxAgeDays = SESSION_DAYS) {
  const attrs = ['HttpOnly', 'SameSite=Lax', 'Path=/', `Max-Age=${maxAgeDays * 86400}`];
  if (process.env.COOKIE_SECURE === '1') attrs.push('Secure');
  return `${COOKIE}=${token}; ${attrs.join('; ')}`;
}
function parseCookies(header) {
  const out = {};
  for (const part of String(header || '').split(';')) {
    const i = part.indexOf('=');
    if (i > -1) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}
function currentUser(req) {
  const token = parseCookies(req.headers.cookie)[COOKIE];
  if (!token) return null;
  const row = db.prepare(
    `SELECT s.user_id, s.expires_at, u.username, u.role FROM sessions s
     JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?`,
  ).get(sha256(token));
  if (!row || row.expires_at < Date.now()) return null;
  return { id: row.user_id, username: row.username, role: row.role, token };
}

// ---------------------------------------------------------- rate limiting
const attempts = new Map(); // ip -> { count, windowStart }
function rateLimited(ip) {
  const now = Date.now();
  const rec = attempts.get(ip);
  if (!rec || now - rec.windowStart > 60_000) {
    attempts.set(ip, { count: 1, windowStart: now });
    return false;
  }
  rec.count += 1;
  return rec.count > 20;
}

// ------------------------------------------------------------- helpers
function send(res, status, body, headers = {}) {
  const data = typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': typeof body === 'object' && !Buffer.isBuffer(body) ? 'application/json; charset=utf-8' : 'text/html; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Cache-Control': 'no-store',
    ...headers,
  });
  res.end(data);
}
function readJson(req) {
  return new Promise((resolvePromise, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) { reject(new Error('body too large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      try { resolvePromise(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); }
      catch { reject(new Error('invalid JSON')); }
    });
    req.on('error', reject);
  });
}
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};

// ------------------------------------------------------------ login page
const LOGIN_PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>Sign in - English Grammar Challenge</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body { margin:0; font:15px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; background:#f5f7fa; color:#1c2333;
         display:flex; align-items:center; justify-content:center; min-height:100vh; padding:24px; }
  .card { background:#fff; border:1px solid #dfe5ee; border-radius:12px; padding:28px; width:100%; max-width:380px;
          box-shadow:0 10px 30px rgba(28,35,51,.08); }
  .logo { display:inline-flex; align-items:center; justify-content:center; width:40px; height:40px; border-radius:10px;
          background:#2f6fed; color:#fff; font-weight:700; margin-bottom:12px; }
  h1 { margin:0 0 4px; font-size:20px; }
  p.sub { margin:0 0 18px; color:#5a6478; font-size:14px; }
  label { display:block; font-weight:600; font-size:13px; margin:12px 0 4px; }
  input { width:100%; padding:9px 11px; border:1px solid #c6cfdd; border-radius:8px; font:inherit; }
  input:focus { outline:2px solid #2f6fed; outline-offset:1px; }
  button { margin-top:18px; width:100%; padding:10px; border:0; border-radius:8px; background:#2f6fed; color:#fff;
           font:inherit; font-weight:600; cursor:pointer; }
  button:hover { background:#2458c0; }
  .switch { margin-top:14px; font-size:13px; color:#5a6478; text-align:center; }
  .switch a { color:#2f6fed; cursor:pointer; text-decoration:underline; }
  .error { display:none; margin-top:12px; padding:8px 10px; border-radius:8px; background:#fdecec; color:#9c1c1c; font-size:13px; }
  .error.show { display:block; }
</style>
</head>
<body>
<form class="card" id="f" autocomplete="on">
  <div class="logo">EG</div>
  <h1>English Grammar Challenge</h1>
  <p class="sub" id="sub">Sign in to continue.</p>
  <label for="u">Username</label>
  <input id="u" name="username" autocomplete="username" maxlength="32" required/>
  <label for="p">Password</label>
  <input id="p" name="password" type="password" autocomplete="current-password" maxlength="128" required/>
  <div class="error" id="e" role="alert"></div>
  <button id="b" type="submit">Sign in</button>
  <div class="switch" id="s">No account yet? <a id="t" role="button" tabindex="0">Create one</a></div>
</form>
<script>
  let mode = 'login';
  const f = document.getElementById('f'), e = document.getElementById('e'), b = document.getElementById('b');
  const sub = document.getElementById('sub'), t = document.getElementById('t'), s = document.getElementById('s');
  function setMode(m) {
    mode = m;
    sub.textContent = m === 'login' ? 'Sign in to continue.' : 'Create an account (min. 8-character password).';
    b.textContent = m === 'login' ? 'Sign in' : 'Create account';
    t.textContent = m === 'login' ? 'Create one' : 'Sign in instead';
    document.getElementById('p').autocomplete = m === 'login' ? 'current-password' : 'new-password';
    e.classList.remove('show');
  }
  t.addEventListener('click', () => setMode(mode === 'login' ? 'register' : 'login'));
  t.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); t.click(); } });
  fetch('/api/signup-open').then((r) => r.json())
    .then((d) => { if (d && d.open === false) s.style.display = 'none'; })
    .catch(() => {});
  f.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    e.classList.remove('show');
    b.disabled = true;
    try {
      const res = await fetch('/api/' + mode, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          username: document.getElementById('u').value.trim(),
          password: document.getElementById('p').value,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) { location.href = '/'; return; }
      e.textContent = data.error || 'Something went wrong.';
      e.classList.add('show');
    } catch {
      e.textContent = 'Network error.';
      e.classList.add('show');
    } finally {
      b.disabled = false;
    }
  });
</script>
</body>
</html>`;

// --------------------------------------------------------------- server
const server = createServer(async (req, res) => {
  const url = new URL(req.url || '/', 'http://localhost');
  const path = url.pathname;
  const method = req.method || 'GET';
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '?').toString().split(',')[0].trim();
  const user = currentUser(req);

  if (path === '/healthz' && method === 'GET') { send(res, 200, 'ok', { 'Content-Type': 'text/plain' }); return; }
  if (path === '/api/signup-open' && method === 'GET') { send(res, 200, { open: signupsOpen() }); return; }

  // ------------------------------------------------ auth endpoints
  if (path === '/api/register' && method === 'POST') {
    if (rateLimited(ip)) { send(res, 429, { error: 'Too many attempts, try again in a minute.' }); return; }
    if (!signupsOpen()) { send(res, 403, { error: 'New signups are disabled — ask an administrator for an account.' }); return; }
    let body;
    try { body = await readJson(req); } catch { send(res, 400, { error: 'Invalid JSON.' }); return; }
    const username = String(body.username || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (!/^[a-z0-9_.-]{3,32}$/.test(username)) { send(res, 400, { error: 'Username must be 3-32 chars: letters, digits, _ . -' }); return; }
    if (password.length < 8 || password.length > 128) { send(res, 400, { error: 'Password must be 8-128 characters.' }); return; }
    if (db.prepare('SELECT id FROM users WHERE username = ?').get(username)) { send(res, 409, { error: 'That username is taken.' }); return; }
    const isFirstUser = !db.prepare('SELECT id FROM users LIMIT 1').get();
    const role = isFirstUser ? 'admin' : 'user';
    const info = db.prepare('INSERT INTO users (username, pass_hash, created_at, role, last_seen) VALUES (?, ?, ?, ?, ?)')
      .run(username, hashPassword(password), new Date().toISOString(), role, Date.now());
    const token = newSession(Number(info.lastInsertRowid));
    send(res, 200, { username, role }, { 'Set-Cookie': sessionCookie(token) });
    return;
  }
  if (path === '/api/login' && method === 'POST') {
    if (rateLimited(ip)) { send(res, 429, { error: 'Too many attempts, try again in a minute.' }); return; }
    let body;
    try { body = await readJson(req); } catch { send(res, 400, { error: 'Invalid JSON.' }); return; }
    const username = String(body.username || '').trim().toLowerCase();
    const row = db.prepare('SELECT id, pass_hash FROM users WHERE username = ?').get(username);
    if (!row || !verifyPassword(String(body.password || ''), row.pass_hash)) {
      send(res, 401, { error: 'Wrong username or password.' });
      return;
    }
    const token = newSession(row.id);
    db.prepare('UPDATE users SET last_seen = ? WHERE id = ?').run(Date.now(), row.id);
    send(res, 200, { username }, { 'Set-Cookie': sessionCookie(token) });
    return;
  }
  if (path === '/api/logout' && method === 'POST') {
    if (user) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(sha256(user.token));
    send(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie('', 0) });
    return;
  }
  if (path === '/api/me' && method === 'GET') {
    if (!user) { send(res, 401, { error: 'Not signed in.' }); return; }
    db.prepare('UPDATE users SET last_seen = ? WHERE id = ?').run(Date.now(), user.id);
    send(res, 200, { username: user.username, role: user.role });
    return;
  }
  if (path === '/api/profile') {
    if (!user) { send(res, 401, { error: 'Not signed in.' }); return; }
    if (method === 'GET') {
      const row = db.prepare('SELECT json FROM profiles WHERE user_id = ?').get(user.id);
      send(res, 200, { profile: row ? JSON.parse(row.json) : null });
      return;
    }
    if (method === 'PUT') {
      let body;
      try { body = await readJson(req); } catch { send(res, 400, { error: 'Invalid JSON.' }); return; }
      if (typeof body !== 'object' || body === null || Array.isArray(body)) { send(res, 400, { error: 'Profile must be an object.' }); return; }
      db.prepare(`INSERT INTO profiles (user_id, json, updated_at) VALUES (?, ?, ?)
                  ON CONFLICT(user_id) DO UPDATE SET json = excluded.json, updated_at = excluded.updated_at`)
        .run(user.id, JSON.stringify(body), Date.now());
      send(res, 200, { ok: true });
      return;
    }
    if (method === 'DELETE') {
      db.prepare('DELETE FROM profiles WHERE user_id = ?').run(user.id);
      send(res, 200, { ok: true });
      return;
    }
  }
  // ------------------------------------------------ admin endpoints
  if (path === '/api/admin/settings') {
    if (!user) { send(res, 401, { error: 'Not signed in.' }); return; }
    if (user.role !== 'admin') { send(res, 403, { error: 'Admin only.' }); return; }
    if (method === 'GET') { send(res, 200, { signupOpen: signupsOpen() }); return; }
    if (method === 'POST') {
      let body;
      try { body = await readJson(req); } catch { send(res, 400, { error: 'Invalid JSON.' }); return; }
      if (typeof body.signupOpen !== 'boolean') { send(res, 400, { error: 'signupOpen must be true or false.' }); return; }
      setSetting('signup_open', body.signupOpen ? '1' : '0');
      send(res, 200, { ok: true, signupOpen: body.signupOpen });
      return;
    }
    send(res, 405, { error: 'Method not allowed.' });
    return;
  }
  if (path === '/api/admin/users' || path.startsWith('/api/admin/users/')) {
    if (!user) { send(res, 401, { error: 'Not signed in.' }); return; }
    if (user.role !== 'admin') { send(res, 403, { error: 'Admin only.' }); return; }

    const m = path.match(/^\/api\/admin\/users\/(\d+)(?:\/(role|password))?$/);
    const targetId = m ? Number(m[1]) : null;
    const action = m?.[2] || '';
    if (targetId !== null && !db.prepare('SELECT id FROM users WHERE id = ?').get(targetId)) {
      send(res, 404, { error: 'No such user.' }); return;
    }

    if (path === '/api/admin/users' && method === 'GET') {
      send(res, 200, { users: db.prepare('SELECT id, username, role, created_at, last_seen FROM users ORDER BY id').all() });
      return;
    }
    if (path === '/api/admin/users' && method === 'POST') {
      let body;
      try { body = await readJson(req); } catch { send(res, 400, { error: 'Invalid JSON.' }); return; }
      const username = String(body.username || '').trim().toLowerCase();
      const password = String(body.password || '');
      const role = body.role === 'admin' ? 'admin' : 'user';
      if (!/^[a-z0-9_.-]{3,32}$/.test(username)) { send(res, 400, { error: 'Username must be 3-32 chars: letters, digits, _ . -' }); return; }
      if (password.length < 8 || password.length > 128) { send(res, 400, { error: 'Password must be 8-128 characters.' }); return; }
      if (db.prepare('SELECT id FROM users WHERE username = ?').get(username)) { send(res, 409, { error: 'That username is taken.' }); return; }
      const info = db.prepare('INSERT INTO users (username, pass_hash, created_at, role, last_seen) VALUES (?, ?, ?, ?, ?)')
        .run(username, hashPassword(password), new Date().toISOString(), role, null);
      send(res, 200, { id: Number(info.lastInsertRowid), username, role });
      return;
    }
    if (m && action === 'role' && method === 'POST') {
      let body;
      try { body = await readJson(req); } catch { send(res, 400, { error: 'Invalid JSON.' }); return; }
      const role = body.role === 'admin' ? 'admin' : 'user';
      if (targetId === user.id && role !== 'admin') { send(res, 400, { error: "You can't remove your own admin role." }); return; }
      db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, targetId);
      db.prepare('DELETE FROM sessions WHERE user_id = ?').run(targetId); // sign out so the change takes effect now
      send(res, 200, { ok: true, role });
      return;
    }
    if (m && action === 'password' && method === 'POST') {
      let body;
      try { body = await readJson(req); } catch { send(res, 400, { error: 'Invalid JSON.' }); return; }
      const password = String(body.password || '');
      if (password.length < 8 || password.length > 128) { send(res, 400, { error: 'Password must be 8-128 characters.' }); return; }
      db.prepare('UPDATE users SET pass_hash = ? WHERE id = ?').run(hashPassword(password), targetId);
      db.prepare('DELETE FROM sessions WHERE user_id = ?').run(targetId);
      send(res, 200, { ok: true });
      return;
    }
    if (m && !action && method === 'DELETE') {
      if (targetId === user.id) { send(res, 400, { error: "You can't delete your own account." }); return; }
      db.prepare('DELETE FROM users WHERE id = ?').run(targetId); // profiles/sessions cascade via FKs
      send(res, 200, { ok: true });
      return;
    }
    send(res, 405, { error: 'Method not allowed.' });
    return;
  }
  if (path.startsWith('/api/')) { send(res, 404, { error: 'Not found.' }); return; }

  // ------------------------------------------------ static site (gated)
  if (method !== 'GET' && method !== 'HEAD') { send(res, 405, { error: 'Method not allowed.' }); return; }
  if (!user) { send(res, 200, LOGIN_PAGE); return; }

  let filePath = join(DIST, normalize(path) === '/' ? 'index.html' : normalize(path));
  if (!filePath.startsWith(DIST + sep) && filePath !== DIST) { send(res, 403, 'Forbidden'); return; }
  if (!existsSync(filePath) || !statSync(filePath).isFile()) {
    // hash router: unknown paths serve the app shell
    filePath = join(DIST, 'index.html');
  }
  if (!existsSync(filePath)) { send(res, 500, 'Frontend not built. Run: pnpm build'); return; }
  const ext = extname(filePath);
  const headers = {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=31536000, immutable',
  };
  if (method === 'HEAD') { send(res, 200, '', headers); return; }
  res.writeHead(200, headers);
  res.end(readFileSync(filePath));
});

if (!existsSync(join(DIST, 'index.html'))) {
  console.error(`[server] no built frontend at ${join(DIST, 'index.html')} - run "pnpm build" first (or build the Docker image).`);
}
server.listen(PORT, () => {
  console.log(`[server] English Grammar Challenge on http://0.0.0.0:${PORT} (db: ${DB_PATH})`);
});
