// Syntax check for everything clasp pushes (2026-11-04). Run before every push: node tools/check.mjs
// Parses (never runs) Code.gs, the root .js files and every inline <script> in the .html files.
// .mjs on purpose: clasp only pushes .gs/.js/.html/.json, so this file never reaches Apps Script.
import fs from 'fs';
import { storeGuard } from './store-guard.mjs';
let bad = 0;
const parse = (code, where) => {
  try { new Function(code); }
  catch (e) { bad++; console.error('✗ ' + where + ': ' + e.message); }
};
// tracker/ (2026-11-05): clasp pushes subfolders too, so the Time Tracker files get the same check.
for (const f of [...fs.readdirSync('.'), ...fs.readdirSync('tracker').map(x => 'tracker/' + x)]) {
  if (/\.(gs|js)$/.test(f)) parse(fs.readFileSync(f, 'utf8'), f);
  if (/\.html$/.test(f)) {
    const html = fs.readFileSync(f, 'utf8');
    [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, i) => {
      const line = html.slice(0, m.index).split('\n').length;
      parse(m[1].replace(/<\?!?=?[\s\S]*?\?>/g, 'null'), f + ' <script> #' + (i + 1) + ' (line ' + line + ')');
    });
  }
}
// Split parts (2026-12-06, D2): Index_Calendar / Index_LateCss parts can open a <script> in one file and close it in
// the next, so the per-file pass above skips them. Parse every script of the joined page too.
{
  const { readIndexHtml } = await import('./index-html.mjs');
  const page = readIndexHtml();
  [...page.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].forEach((m, i) => {
    if (/<script[^>]*\bsrc=/.test(m[0].slice(0, 200))) return;
    parse(m[1].replace(/<\?!?=?[\s\S]*?\?>/g, 'null'), 'joined Index page <script> #' + (i + 1));
  });
}
if (bad) { console.error(bad + ' syntax error(s)'); process.exit(1); }
console.log('✓ syntax OK');
// Storage layer (2026-11-21 H2): no new direct Sheet/Properties calls outside Store.gs.
if (storeGuard()) process.exit(1);
// Design tokens (2026-12-09, D14): no hand-typed literal where a --g-* token exists.
if ((await import('./css-literals.mjs')).tokenGuard()) process.exit(1);
console.log('✓ storage layer: no new direct calls');
// Database step (2026-11-22, NOTES H3): the server's Firebase project must be the PWA config's project.
{
  const fsm = await import('fs');
  const cfg = JSON.parse(fsm.readFileSync('tools/pwa/firebase-config.json', 'utf8'));
  const m = fsm.readFileSync('Store.gs', 'utf8').match(/const FIREBASE_PROJECT_ = '([^']*)'/);
  if (!m || m[1] !== String(cfg.projectId || '')) {
    console.error('✗ FIREBASE_PROJECT_ in Store.gs (' + (m && m[1]) + ') ≠ projectId in tools/pwa/firebase-config.json (' + cfg.projectId + ')');
    process.exit(1);
  }
  // H4: the database areas are switched on in both places together.
  const a = fsm.readFileSync('Store.gs', 'utf8').match(/const STORE_DB_AREAS_ = \[([^\]]*)\]/);
  const srv = a ? a[1].split(',').map(x => x.trim().replace(/'/g, '')).filter(Boolean).sort().join(',') : '?';
  const app = (cfg.areas || ['kim']).slice().sort().join(',');
  if (srv !== app) {
    console.error('✗ STORE_DB_AREAS_ in Store.gs (' + srv + ') ≠ areas in tools/pwa/firebase-config.json (' + app + ')');
    process.exit(1);
  }
  console.log('✓ Firebase project: ' + (m[1] || 'off') + ' · areas ' + app);
}
// Generated index (2026-12-06, OPTIMIZATION_PLAN D1): docs/INDEX.md must match the code, so it can't drift.
// The deploy job sets CHECK_NO_INDEX=1 (a stale index never blocks a deploy); quick-check + the CI test run still fail.
if (!process.env.CHECK_NO_INDEX) {
  { const { stale } = await import('./parts.mjs'); const st = stale(); // P13: parts generated from src/ must match
    if (st.length) { console.error('✗ generated part(s) out of date: ' + st.map(([p, d]) => p + ' ← ' + d + '/').join(', ') + ' — edit src/, run node tools/parts.mjs (never edit the part)'); process.exit(1); }
    console.log('✓ generated parts match src/'); }
  { const { execSync } = await import('child_process'); // P12: fast logic tests (< 1 s)
    try { process.stdout.write(execSync('node tools/unit.mjs', { encoding: 'utf8' })); } catch (e) { process.stdout.write((e.stdout || '') + (e.stderr || '')); process.exit(1); } }
  const { indexStale } = await import('./gen-index.mjs');
  if (indexStale()) { console.error('✗ docs/INDEX.md is stale: run node tools/gen-index.mjs and commit it'); process.exit(1); }
  console.log('✓ docs/INDEX.md current');
}
// D9 (2026-12-08): every smoke suite must be in a CI matrix job (reference-checks.yaml), or it would silently never run in CI.
{
  const fs2 = await import('fs');
  const suites = eval((fs2.readFileSync('tools/smoke.mjs', 'utf8').match(/const SUITES = (\[[^\]]*\]);/) || [])[1] || '[]');
  const wf = fs2.readFileSync('.github/workflows/reference-checks.yaml', 'utf8');
  const inCi = new Set([...wf.matchAll(/only:\s*'?([\w,-]+)'?/g)].flatMap(m => m[1].split(',')));
  const missing = suites.filter(s => !inCi.has(s));
  if (missing.length) { console.error('✗ smoke suite(s) not in the CI matrix (reference-checks.yaml): ' + missing.join(', ')); process.exit(1); }
  console.log('✓ CI matrix covers all ' + suites.length + ' smoke suites');
}
// C2 (2026-12-08, SPARE_USAGE_BACKLOG): every calendar op the PWA sends to the Cloud Function must also exist in Apps
// Script (Code.gs), so a function outage / refusal always has a working fallback.
{
  const fs3 = await import('fs');
  const m = fs3.readFileSync('tools/pwa/shim.js.txt', 'utf8').match(/FN_NAMES = \{([\s\S]*?)\};/);
  const names = m ? [...m[1].matchAll(/(\w+): 1/g)].map(x => x[1]) : [];
  const gs = fs3.readdirSync('.').filter(f => f.endsWith('.gs')).map(f => fs3.readFileSync(f, 'utf8')).join('\n');
  const miss = names.filter(n => !new RegExp('function ' + n + '\\s*\\(').test(gs));
  if (!names.length || miss.length) { console.error('✗ function ops with no Apps Script fallback: ' + (miss.join(', ') || 'FN_NAMES not found')); process.exit(1); }
  console.log('✓ all ' + names.length + ' function calendar ops have an Apps Script fallback');
}
