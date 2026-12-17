const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createHash } = require('node:crypto');
const express = require('express');

process.env.SQLITE_FILE = ':memory:';
const db = require('../dist/db').default;
const authRouter = require('../dist/routes/auth').default;

test('restaura apenas sessões válidas e revoga no logout', async () => {
  db.exec(`
    CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT NOT NULL, is_admin INTEGER NOT NULL);
    CREATE TABLE auth_sessions (token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL, expires_at TEXT NOT NULL);
    INSERT INTO users (id, email, is_admin) VALUES (7, 'usuario@exemplo.com', 0);
  `);
  const token = 'a'.repeat(64);
  const hash = createHash('sha256').update(token).digest('hex');
  db.prepare("INSERT INTO auth_sessions (token_hash, user_id, expires_at) VALUES (?, 7, datetime('now', '+1 day'))").run(hash);
  const expiredToken = 'b'.repeat(64);
  const expiredHash = createHash('sha256').update(expiredToken).digest('hex');
  db.prepare("INSERT INTO auth_sessions (token_hash, user_id, expires_at) VALUES (?, 7, datetime('now', '-1 minute'))").run(expiredHash);

  const app = express();
  app.use('/api', authRouter);
  const server = app.listen(0);
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}/api/auth`;

  try {
    const denied = await fetch(`${base}/me`);
    assert.equal(denied.status, 401);
    const expired = await fetch(`${base}/me`, { headers: { Authorization: `Bearer ${expiredToken}` } });
    assert.equal(expired.status, 401);

    const restored = await fetch(`${base}/me`, { headers: { Authorization: `Bearer ${token}` } });
    assert.equal(restored.status, 200);
    assert.deepEqual(await restored.json(), { id: 7, email: 'usuario@exemplo.com', is_admin: false });

    const logout = await fetch(`${base}/logout`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
    assert.equal(logout.status, 204);
    const revoked = await fetch(`${base}/me`, { headers: { Authorization: `Bearer ${token}` } });
    assert.equal(revoked.status, 401);
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    db.close();
  }
});
