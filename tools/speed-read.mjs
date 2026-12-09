// A2 (2026-12-08, SPARE_USAGE_BACKLOG): one-command read of the Speed Log splits added on 12/8.
// Usage: save a Sheets range answer (Speed Log!A1:F) as JSON, then
//   node tools/speed-read.mjs speed.json [--since "12/8/2026 20:30"]
// Prints, per kind: n, p50, p95 of the total, then the medians of each split:
//   load: init.days / init.ref / init.rest / screen / fb.start / fb.sdk / fb.auth / fb.ready (B2b: app side ready)
//   imports + sync: rpcMs, applyMs, ap.d / ap.r / ap.i (+ how often Reference / manifest came along)
//   calSave: tok / fn / net / find / gup / copy
import fs from 'node:fs';

const file = process.argv[2];
if (!file) { console.error('usage: node tools/speed-read.mjs speed.json [--since "M/D/YYYY H:MM"]'); process.exit(1); }
const sinceArg = process.argv.indexOf('--since') > 0 ? process.argv[process.argv.indexOf('--since') + 1] : '';
let raw = JSON.parse(fs.readFileSync(file, 'utf8'));
if (Array.isArray(raw) && raw[0] && raw[0].text) raw = JSON.parse(raw[0].text); // connector "persisted output" wrapper
const rows = (raw.values || raw).filter(r => Array.isArray(r) && r[1] && r[0] !== 'When');
const when = s => { const m = String(s).match(/(\d+)\/(\d+)\/(\d+)\s+(\d+):(\d+)/); return m ? Date.UTC(+m[3], +m[1] - 1, +m[2], +m[4], +m[5]) : 0; };
const since = sinceArg ? when(sinceArg) : 0;
const pct = (a, p) => { const v = a.filter(x => typeof x === 'number' && isFinite(x)).sort((x, y) => x - y); return v.length ? v[Math.min(v.length - 1, Math.floor(p * (v.length - 1) + 0.5))] : null; };
const J = s => { try { return JSON.parse(s || '{}'); } catch (e) { return {}; } };
const by = {};
for (const r of rows) {
  if (since && when(r[0]) < since) continue;
  (by[r[1]] = by[r[1]] || []).push({ when: r[0], total: Number(r[2]), steps: J(r[3]), c: J(r[4]) });
}
const line = (label, vals) => { const p = pct(vals, 0.5); if (p == null) return; console.log('   ' + label.padEnd(12) + ' p50 ' + String(Math.round(p)).padStart(6) + '   p95 ' + String(Math.round(pct(vals, 0.95))).padStart(6) + '   n ' + vals.filter(x => typeof x === 'number').length); };
for (const k of Object.keys(by).sort()) {
  const a = by[k];
  console.log('\n' + k + ' — ' + a.length + ' rows (' + a[0].when + ' → ' + a[a.length - 1].when + ')');
  line('total', a.map(x => x.total));
  if (k === 'load') {
    line('screen', a.map(x => x.c.screen));
    ['days', 'ref', 'rest'].forEach(s => line('init.' + s, a.map(x => x.c.init && x.c.init[s])));
    ['draft', 'scratch', 'urgent', 'inbox', 'cats', 'cal'].forEach(s => line('rest.' + s, a.map(x => x.c.init && x.c.init.rs && x.c.init.rs[s])));
    ['start', 'sdk', 'auth', 'ready'].forEach(s => line('fb.' + s, a.map(x => x.c.fb && x.c.fb[s])));
  }
  if (k === 'imports' || k === 'sync') {
    line('rpcMs', a.map(x => x.c.rpcMs)); line('applyMs', a.map(x => x.c.applyMs));
    ['d', 'r', 'i'].forEach(s => line('ap.' + s, a.map(x => x.c.ap && x.c.ap[s])));
    const withAp = a.filter(x => x.c.ap);
    if (withAp.length) console.log('   with ap: ' + withAp.length + ' · Reference changed in ' + withAp.filter(x => x.c.ap.nr).length + ' · manifest in ' + withAp.filter(x => x.c.ap.man).length + ' · days changed in ' + withAp.filter(x => x.c.ap.nd).length);
    const srv = a.filter(x => x.steps && Object.keys(x.steps).length && !x.steps.fromDb).length;
    console.log('   answered by Apps Script (server steps): ' + srv + ' of ' + a.length);
    const why = {}; a.forEach(x => { const w = x.c.why; if (w) Object.keys(w).filter(k => k !== 'at' && w[k]).forEach(k => { why[k] = (why[k] || 0) + 1; }); });
    if (Object.keys(why).length) console.log('   why the database didn\'t answer: ' + JSON.stringify(why));
  }
  if (k === 'calSave') ['tok', 'fn', 'net', 'find', 'gup', 'copy'].forEach(s => line(s, a.map(x => x.steps && x.steps[s])));
}
