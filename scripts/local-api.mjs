import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { join } from 'node:path';
import { feedbackApi } from '../lib/feedback-api.mjs';

let database;
function openDatabase() {
  if (database) return database;
  const directory = process.env.TUSHEE_LOCAL_DB_DIR ?? '.tushee-local';
  mkdirSync(directory, { recursive: true });
  const sqlite = new DatabaseSync(join(directory, 'feedback.sqlite'));
  sqlite.exec('CREATE TABLE IF NOT EXISTS local_migrations (name TEXT PRIMARY KEY)');
  for (const name of readdirSync('drizzle').filter(name => name.endsWith('.sql')).sort()) {
    if (sqlite.prepare('SELECT 1 FROM local_migrations WHERE name = ?').get(name)) continue;
    sqlite.exec('BEGIN');
    try {
      sqlite.exec(readFileSync('drizzle/' + name, 'utf8'));
      sqlite.prepare('INSERT INTO local_migrations VALUES (?)').run(name);
      sqlite.exec('COMMIT');
    } catch (error) { sqlite.exec('ROLLBACK'); throw error; }
  }
  database = { prepare(sql) {
    const statement = sqlite.prepare(sql);
    const bind = (...args) => ({ all: () => ({ results: statement.all(...args) }), run: () => statement.run(...args) });
    return { ...bind(), bind };
  } };
  return database;
}

export async function localFeedback(req, res) {
  const url = new URL(req.url, 'http://' + req.headers.host);
  if (!url.pathname.startsWith('/api/feedback')) return false;
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 4096) { res.writeHead(413).end(); return true; }
  }
  const reply = await feedbackApi(new Request(url, { method: req.method, headers: req.headers, body: body || undefined }), openDatabase());
  res.writeHead(reply.status, Object.fromEntries(reply.headers));
  res.end(await reply.text());
  return true;
}
