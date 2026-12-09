// D11 (2026-12-08, SPARE_USAGE_BACKLOG): remember which smoke suites passed for the exact code on disk, so quick-check
// doesn't re-run a suite that already passed on the same files this session (e.g. a SMOKE_ONLY run just before).
// Key = hash of every tracked + untracked file except docs / README / notes. Cache file is local only (gitignored).
import { execSync } from 'child_process';
import crypto from 'crypto';
import fs from 'fs';

const FILE = '.smoke-cache.json';
export function codeHash() {
  const list = execSync('git ls-files -co --exclude-standard', { encoding: 'utf8' }).split('\n')
    .filter(f => f && !/^(docs\/|README\.md$|CLAUDE\.md$|watch\/)/.test(f) && fs.existsSync(f) && fs.statSync(f).isFile()).sort();
  const h = crypto.createHash('sha1');
  for (const f of list) { h.update(f + '\0'); h.update(fs.readFileSync(f)); }
  return h.digest('hex');
}
const read = () => { try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) { return {}; } };
// Suites that passed (all viewports) on this code.
export function passed(hash) { const c = read(); return c.hash === hash ? new Set(c.ok || []) : new Set(); }
export function markPassed(hash, suites) {
  const c = read(), ok = new Set(c.hash === hash ? c.ok || [] : []);
  suites.forEach(s => ok.add(s));
  fs.writeFileSync(FILE, JSON.stringify({ hash, ok: [...ok], at: new Date().toISOString() }));
}
