// Request clock (2026-12-08, SPARE_USAGE_BACKLOG P1): how long "Julius asks → pushed" takes, to measure dev speed.
//   node tools/clock.mjs start "Tracks arrow count"   → at the start of a request (first read)
//   node tools/clock.mjs                              → minutes so far (quick-check prints this too)
//   node tools/clock.mjs stop                         → after the push: one row in docs/state/timing.md
// Clock file .dev-clock.json is local (gitignored). Rows: date · request · minutes · commits · files changed.
import fs from 'fs';
import { execSync } from 'child_process';
const F = '.dev-clock.json', OUT = 'docs/state/timing.md';
const [cmd, ...rest] = process.argv.slice(2);
const read = () => { try { return JSON.parse(fs.readFileSync(F, 'utf8')); } catch (e) { return null; } };
const sh = c => { try { return execSync(c, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch (e) { return ''; } };
export function elapsed() { const c = read(); return c ? { what: c.what, min: Math.round((Date.now() - c.t) / 6000) / 10, head: c.head } : null; }
if (import.meta.url === 'file://' + process.argv[1]) {
  if (cmd === 'start') {
    fs.writeFileSync(F, JSON.stringify({ t: Date.now(), what: rest.join(' ') || '(request)', head: sh('git rev-parse HEAD') }));
    console.log('⏱ started: ' + (rest.join(' ') || '(request)'));
  } else if (cmd === 'stop') {
    const e = elapsed(); if (!e) { console.log('no clock running'); process.exit(0); }
    const commits = e.head ? sh(`git rev-list --count ${e.head}..HEAD`) : '?';
    const filesN = e.head ? sh(`git diff --name-only ${e.head} HEAD`).split('\n').filter(Boolean).length : '?';
    if (!fs.existsSync(OUT)) fs.writeFileSync(OUT, '# Request timing (P1): one row per request, `node tools/clock.mjs stop`\n\n| Date | Request | Min | Commits | Files |\n|---|---|---|---|---|\n');
    const d = new Date().toLocaleString('sv-SE', { timeZone: 'America/Los_Angeles' }).slice(0, 16);
    fs.appendFileSync(OUT, `| ${d} | ${e.what.replace(/\|/g, '/')} | ${e.min} | ${commits} | ${filesN} |\n`);
    fs.unlinkSync(F); console.log(`⏱ ${e.what}: ${e.min} min, ${commits} commit(s), ${filesN} file(s) → ${OUT}`);
  } else { const e = elapsed(); console.log(e ? `⏱ ${e.what}: ${e.min} min so far` : 'no clock running'); }
}
