// Quick pre-push check (2026-11-25, NOTES "Dev speed"): runs only what the changed files can break.
//   node tools/quick-check.mjs            → changes vs origin/main (committed + uncommitted)
//   node tools/quick-check.mjs --full     → everything (same as CI)
//   node tools/quick-check.mjs --visual   → also prove a CSS refactor changes nothing on screen: every element's computed
//     style vs origin/main (VISUAL_BASE=<ref> for another base) in dark + light, desktop + phone (tools/css-snap.mjs, ~8 min)
// The full suite runs in CI on every push to main (reference-checks.yaml), so a miss here still gets caught.
import { execSync, spawn } from 'child_process';
import fs from 'fs';

const sh = c => execSync(c, { encoding: 'utf8' }).trim();
const run = (c, env = {}) => { console.log('▶ ' + c + (env.SMOKE_ONLY ? '  [' + env.SMOKE_ONLY + ']' : '')); execSync(c, { stdio: 'inherit', env: { ...process.env, ...env } }); };
// No Playwright browser downloaded (cloud sessions) → use an installed Chrome.
if (!process.env.SMOKE_CHROME) {
  let pw = ''; try { pw = (await import('playwright')).chromium.executablePath(); } catch (e) {}
  const sys = ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(p => fs.existsSync(p));
  if ((!pw || !fs.existsSync(pw)) && sys) process.env.SMOKE_CHROME = sys;
}

let files = [];
try { files = sh('git diff --name-only origin/main; git diff --name-only; git ls-files --others --exclude-standard').split('\n').filter(Boolean); } catch (e) { files = ['?']; }
files = [...new Set(files)];
const full = process.argv.includes('--full');

// File → smoke suites. Anything not listed (and not docs) → full run.
const PWA = ['pwa', 'pwa-fb', 'pwa-days', 'pwa-hist', 'pwa-ref', 'pwa-cal', 'pwa-d2'];
const MAP = [
  [/^(docs\/|README\.md$|CLAUDE\.md$|\.gitignore$)/, []],
  [/^src\//, []], // P13: src/ feature files → their generated Index part changes too, and that part's row picks the suites
  [/^tools\/(parts|where|start|clock|unit|code-fns|css-snap|css-literals)\.mjs$|^tools\/unit\//, []], // unit tests run inside check.mjs
  [/^tools\/pwa\/ai\.js\.txt$/, [...PWA, 'calendar']], // AI panel also docks in the full calendar's ✦ tab
  [/^tools\/(pwa\/|pwa-api\/|build-pwa\.mjs$)/, PWA],
  [/^Store\.gs$/, ['main', ...PWA]],
  [/^Code\.gs$/, ['main', 'resume', 'calendar']],
  [/^Index_Cal(endar|Card|Plan|Backlog|View|TaskLog|Full)\.html$/, ['calendar', 'calcache', 'pwa-cal']],
  [/^Index_(Main|Editors|Sync|Reference|Search|NextSteps|CalEvents|RefOptions)\.html$/, ['main', 'snap', 'resume', 'calcache']],
  [/^(Index\.html|Index_(Css\w*|LateCss\w*|Cards\w*|Extras\w*|Layout)\.html|WeekdayIcons\.html)$/, ['main', 'pwa']],
  [/^Drafts\.html$/, ['drafts', 'pwa-days']],
  [/^tracker\//, ['tracker']],
  [/^(watch\/|\.github\/workflows\/watch\.yaml$)/, []], // Wear OS app: built by its own workflow
  [/^functions\//, ['pwa-d2']],
  [/^tools\/(quick-check|gen-index|check|smoke-cache)\.mjs$/, []],
  [/^(tools\/ai-bench\.mjs|tools\/functions-test\.mjs|\.github\/workflows\/(functions|ai-bench|deploy)\.yaml)$/, []]
];
const suites = new Set(); let unknown = full;
for (const f of files) {
  // D3 (2026-12-06): a suite file runs just that suite; the shared harness / runner run everything.
  const sm = f.match(/^tools\/smoke\/([\w-]+)\.mjs$/);
  if (sm && sm[1] !== '_harness') { suites.add(sm[1]); continue; }
  const hit = MAP.find(([re]) => re.test(f));
  if (hit) hit[1].forEach(s => suites.add(s)); else unknown = true;
}
const gs = files.some(f => /\.gs$/.test(f));

execSync('node tools/parts.mjs', { stdio: 'ignore' }); execSync('node tools/gen-index.mjs', { stdio: 'ignore' }); // keep INDEX fresh before check (stale INDEX used to stop the run)
run('node tools/check.mjs');
// All node tests every time (12/8: ~4 s for all 18; a B8 change broke save-timing-test, which only CI ran).
{ const tests = fs.readdirSync('tools').filter(f => /-test\.mjs$/.test(f)).sort(); const t0 = Date.now(), bad = [];
  for (const t of tests) { try { execSync('node tools/' + t, { stdio: 'pipe' }); } catch (e) { bad.push(t); process.stdout.write(String(e.stdout || '') + String(e.stderr || '')); } }
  if (bad.length) { console.error('✗ node tests failed: ' + bad.join(', ')); process.exit(1); }
  console.log('✓ node tests: ' + tests.length + ' passed in ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s'); }
// draft-test pulls saveDay / sync helpers out of Index_Sync + Drafts (2026-11-30: a new helper broke it, only CI caught it).

// D11 (2026-12-08): suites that already passed on exactly this code (tools/smoke-cache.mjs) are skipped; --full ignores the cache.
let done = new Set(); let require0 = null; try { require0 = await import('./smoke-cache.mjs'); } catch (e) {}
if (!full) try { const c = await import('./smoke-cache.mjs'); done = c.passed(c.codeHash()); } catch (e) {}
const ALL = (fs.readFileSync('tools/smoke.mjs', 'utf8').match(/const SUITES = \[([^\]]*)\]/) || ['', ''])[1].split(',').map(x => x.trim().replace(/'/g, '')).filter(Boolean);
const want = unknown ? ALL : [...suites];
const todo = want.filter(s => !done.has(s));
if (want.length && todo.length < want.length) console.log('Already passed on this exact code: ' + want.filter(s => done.has(s)).join(', '));
// P6 (2026-12-08): suites with desktop + phone runs (H.view) run both views at the same time in two processes
// (main 141 s → 71 s measured, 2 CPUs); the rest run in one process as before. Set QC_SERIAL=1 to turn it off.
const VIEWS = ['main', 'calendar', 'tracker'];
const runP = (c, env) => new Promise(res => { const p = spawn(c, { shell: true, env: { ...process.env, ...env } }); let o = '';
  p.stdout.on('data', d => o += d); p.stderr.on('data', d => o += d); p.on('close', code => res({ code, o })); });
if (todo.length) {
  const pair = process.env.QC_SERIAL ? [] : todo.filter(s => VIEWS.includes(s)), rest = todo.filter(s => !pair.includes(s));
  if (unknown && todo.length === ALL.length) console.log('Full smoke (' + (full ? '--full' : 'unmapped file changed') + ')');
  for (const s of pair) {
    console.log('▶ node tools/smoke.mjs  [' + s + '] desktop ∥ phone');
    const h0 = (() => { try { return require0.codeHash(); } catch (e) { return ''; } })();
    const r = await Promise.all(['desktop', 'phone'].map(v => runP('node tools/smoke.mjs', { SMOKE_ONLY: s, SMOKE_VIEW: v })));
    r.forEach(x => process.stdout.write(x.o));
    if (r.some(x => x.code)) { console.error('✗ smoke ' + s + ' failed'); process.exit(1); }
    try { if (h0 && require0.codeHash() === h0) require0.markPassed(h0, [s]); } catch (e) {}
  }
  if (rest.length) run('node tools/smoke.mjs', { SMOKE_ONLY: rest.join(',') });
}
else if (want.length) console.log('All needed suites already passed on this code.');
else console.log('Docs only: no smoke needed.');
// --visual (2026-12-09, dev speed E): base snapshot ×2 (2nd = timing-noise mask) in a worktree of the base, then this code.
if (process.argv.includes('--visual')) {
  const os = await import('os'), path = await import('path');
  const base = process.env.VISUAL_BASE || 'origin/main', tmp = os.tmpdir(), wt = path.join(tmp, 'gaunt-visual-base'), snap = path.resolve('tools/css-snap.mjs');
  try { execSync('git worktree remove --force ' + JSON.stringify(wt), { stdio: 'ignore' }); } catch (e) {}
  execSync('git worktree add --detach ' + JSON.stringify(wt) + ' ' + base, { stdio: 'ignore' });
  try {
    console.log('▶ visual: base ' + base + ' (2 runs)');
    for (const d of ['vis-base', 'vis-noise']) execSync('node ' + JSON.stringify(snap) + ' ' + JSON.stringify(path.join(tmp, d)), { cwd: wt, stdio: 'ignore', env: process.env });
    console.log('▶ visual: this code vs base');
    execSync('node tools/css-snap.mjs ' + [path.join(tmp, 'vis-now'), '--cmp', path.join(tmp, 'vis-base'), '--noise', path.join(tmp, 'vis-noise')].map(x => JSON.stringify(x)).join(' '), { stdio: 'inherit' });
  } catch (e) { console.error('✗ visual: computed styles differ from ' + base + ' (screenshots in ' + tmp + '/vis-now and vis-base)'); process.exit(1); }
  finally { try { execSync('git worktree remove --force ' + JSON.stringify(wt), { stdio: 'ignore' }); } catch (e) {} }
}
console.log('✓ quick-check passed (' + files.length + ' files)');
try { const e = (await import('./clock.mjs')).elapsed(); if (e) console.log('⏱ ' + e.what + ': ' + e.min + ' min so far'); } catch (e) {}
