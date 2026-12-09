// Quick pre-push check (2026-11-25, NOTES "Dev speed"): runs only what the changed files can break.
//   node tools/quick-check.mjs            → changes vs origin/main (committed + uncommitted)
//   node tools/quick-check.mjs --full     → everything (same as CI)
// The full suite runs in CI on every push to main (reference-checks.yaml), so a miss here still gets caught.
import { execSync } from 'child_process';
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

run('node tools/check.mjs');
if (gs || unknown) run('node tools/store-test.mjs');
// draft-test pulls saveDay / sync helpers out of Index_Sync + Drafts (2026-11-30: a new helper broke it, only CI caught it).
if (gs || unknown || files.some(f => /^(Index_Sync\.html|Drafts\.html|tools\/draft-test\.mjs)$/.test(f))) run('node tools/draft-test.mjs');
// D11 (2026-12-08): suites that already passed on exactly this code (tools/smoke-cache.mjs) are skipped; --full ignores the cache.
let done = new Set();
if (!full) try { const c = await import('./smoke-cache.mjs'); done = c.passed(c.codeHash()); } catch (e) {}
const ALL = (fs.readFileSync('tools/smoke.mjs', 'utf8').match(/const SUITES = \[([^\]]*)\]/) || ['', ''])[1].split(',').map(x => x.trim().replace(/'/g, '')).filter(Boolean);
const want = unknown ? ALL : [...suites];
const todo = want.filter(s => !done.has(s));
if (want.length && todo.length < want.length) console.log('Already passed on this exact code: ' + want.filter(s => done.has(s)).join(', '));
if (todo.length) { if (unknown && todo.length === ALL.length) { console.log('Full smoke (' + (full ? '--full' : 'unmapped file changed') + ')'); run('node tools/smoke.mjs'); } else run('node tools/smoke.mjs', { SMOKE_ONLY: todo.join(',') }); }
else if (want.length) console.log('All needed suites already passed on this code.');
else console.log('Docs only: no smoke needed.');
console.log('✓ quick-check passed (' + files.length + ' files)');
try { const e = (await import('./clock.mjs')).elapsed(); if (e) console.log('⏱ ' + e.what + ': ' + e.min + ' min so far'); } catch (e) {}
