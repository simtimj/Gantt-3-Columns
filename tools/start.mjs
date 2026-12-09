// Session start in one call (2026-12-08, SPARE_USAGE_BACKLOG P3): STATE.md, last log lines, top open backlog items,
// git state, last CI / deploy runs. Also turns on the commit hook (.githooks/pre-commit: INDEX + checks).
//   node tools/start.mjs
import fs from 'fs';
import { execSync } from 'child_process';
const sh = (c, ms = 15000) => { try { return execSync(c, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: ms }).trim(); } catch (e) { return ''; } };
const rd = f => { try { return fs.readFileSync(f, 'utf8'); } catch (e) { return ''; } };
if (sh('git config core.hooksPath') !== '.githooks') sh('git config core.hooksPath .githooks');
const out = [];
// Test setup (2026-12-09, dev speed B): esbuild for the PWA build (gitignored, so a fresh clone lacks it) and the
// FullCalendar copy the calendar smoke / css-snap use (installed aside: the repo has no package.json, so npm install
// here would prune the committed Playwright); the browser is found by the smoke harness itself.
const setup = [];
if (!fs.existsSync('node_modules/esbuild')) setup.push(sh('d="${TMPDIR:-/tmp}/gaunt-esb" && npm install --silent --no-audit --no-fund --prefix "$d" esbuild@0.25.12 >/dev/null 2>&1 && mkdir -p node_modules && cp -r "$d/node_modules/esbuild" "$d/node_modules/@esbuild" node_modules/ && echo ok', 120000) ? 'esbuild installed' : '⚠ esbuild install failed (PWA page not minified in tests)');
{ const fc = (process.env.FC_DIR || (process.env.TMPDIR || '/tmp') + '/fc-smoke/node_modules') + '/fullcalendar';
  if (!fs.existsSync(fc)) setup.push(sh('npm install --silent --no-audit --no-fund --prefix ' + JSON.stringify(fc.replace(/\/node_modules\/fullcalendar$/, '')) + ' fullcalendar@6.1.15 @fullcalendar/luxon3@6.1.15 luxon@3.4.4 >/dev/null 2>&1 && echo ok', 120000) ? 'FullCalendar installed' : '⚠ FullCalendar install failed (calendar suite installs it on first run)'); }
out.push(rd('docs/STATE.md').split('\n## Where things are')[0].trim());
out.push('', '## Last log lines (docs/state/log.md)', ...rd('docs/state/log.md').trim().split('\n').slice(-5));
// Backlog: open items, P group first.
const bl = rd('docs/SPARE_USAGE_BACKLOG.md').split('\n'); let grp = '';
const open = [];
for (const l of bl) { const g = l.match(/^## (\w)\./); if (g) grp = g[1]; const m = l.match(/^\| ([A-Z]\d+) \| (.+?) \|/);
  if (m && grp && /\| open[^|]*\|\s*$/.test(l)) open.push([grp, m[1], m[2].replace(/`/g, '').slice(0, 90)]); }
const order = ['P', 'A', 'B', 'C', 'D', 'E'];
open.sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]));
out.push('', `## Spare-usage backlog: ${open.length} open (top 5)`, ...open.slice(0, 5).map(([, id, t]) => `- ${id}: ${t}`));
if (setup.length) out.push('', '## Test setup', ...setup.map(x => '- ' + x));
out.push('', '## Git', sh('git status --short | head -10') || '(clean)', sh('git log --oneline -3'));
const runs = sh('gh run list -L 4 --json workflowName,conclusion,status,displayTitle --jq ".[] | \\"\\(.workflowName): \\(.conclusion // .status) — \\(.displayTitle[0:50])\\""');
if (runs) out.push('', '## Last runs', runs);
if (new Date().toLocaleString('en-US', { timeZone: 'America/Los_Angeles', weekday: 'short' }) === 'Mon') out.push('', '## Monday: weekly health check → docs/map/health.md (~2 min)');
out.push('', '## Tools', '- where: `node tools/where.mjs <word>` · `--callers <fn>` · `--fn <name>`',
  '- clock: `node tools/clock.mjs start "<request>"` → … → `node tools/clock.mjs stop` after the push',
  '- checks: `node tools/quick-check.mjs` before push (commit hook keeps INDEX fresh)');
console.log(out.join('\n'));
