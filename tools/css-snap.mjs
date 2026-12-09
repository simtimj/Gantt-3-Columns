// CSS no-visual-change check (2026-12-09, SPARE_USAGE_BACKLOG D14 design tokens). Loads the smoke page (same build +
// stub data as tools/smoke) in dark + light, desktop + phone, in a few views (main + docked calendar, Tracks tab, full
// calendar day + week, Tracks sample in the full calendar's task log; states in tools/css-page.mjs), with a fixed clock, and saves every element's computed style (+ ::before / ::after) and a screenshot.
// Compare two runs: same computed values = no visual change (the screenshots are for a human look).
//   node tools/css-snap.mjs /tmp/before          → snapshot the current code
//   node tools/css-snap.mjs /tmp/after --cmp /tmp/before → snapshot + list every computed difference (exit 1 if any)
// --g-* tokens are skipped (new custom properties); every other custom property is compared by its resolved value.
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

const dir = process.argv[2]; if (!dir) { console.error('usage: node tools/css-snap.mjs <outDir> [--cmp <beforeDir>]'); process.exit(2); }
const ci = process.argv.indexOf('--cmp'), cmp = ci > 0 ? process.argv[ci + 1] : null;
const ni = process.argv.indexOf('--noise'), noise = ni > 0 ? process.argv[ni + 1] : null; // a 2nd 'before' run: props that differ between the two runs are timing noise, ignored
fs.mkdirSync(dir, { recursive: true });
const { b, VIEWS, STATES, openPage } = await import('./css-page.mjs'); // shared with tools/css-coverage.mjs

function dump() {
  const skip = n => n.startsWith('--g-');
  const out = [], table = new Map();
  const ser = cs => { const ns = []; for (let i = 0; i < cs.length; i++) if (!skip(cs[i])) ns.push(cs[i]); return ns.sort().map(n => n + ':' + cs.getPropertyValue(n).replace(/;/g, '%3B') + ';').join(''); };
  const idx = s => { if (!table.has(s)) table.set(s, table.size); return table.get(s); };
  const key = el => { const p = []; for (let e = el; e && e.nodeType === 1 && p.length < 4; e = e.parentElement) p.unshift(e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.classList.length ? '.' + [...e.classList].slice(0, 2).join('.') : '')); return p.join('>'); };
  for (const el of document.querySelectorAll('*')) {
    if (el.matches('script,style,head,head *')) continue;
    const row = [key(el), idx(ser(getComputedStyle(el)))];
    for (const ps of ['::before', '::after']) { const c = getComputedStyle(el, ps); if (c.content && c.content !== 'none' && c.content !== 'normal') row.push(ps, idx(ser(c))); }
    out.push(row);
  }
  return { els: out, table: [...table.keys()] };
}

// G (2026-12-09, dev speed): views run CSS_SNAP_JOBS at a time (default 4; most of a view is fixed waits, not CPU).
const results = {}, jobs = [];
for (const theme of ['dark', 'light']) for (const [vn, view] of VIEWS) for (const [sn, act] of Object.entries(STATES)) jobs.push({ name: `${theme}-${vn}-${sn}`, theme, view, act });
const order = jobs.map(j => j.name);
async function snap({ name, theme, view, act }) {
  const { ctx, pg } = await openPage(theme, view);
  await act(pg); await pg.waitForTimeout(1500);
  await pg.evaluate(() => { const s = document.createElement('style'); s.textContent = '*,*::before,*::after{caret-color:transparent!important}'; s.id = 'snapNoCaret'; document.head.appendChild(s); document.activeElement && document.activeElement.blur && document.activeElement.blur(); });
  await pg.waitForTimeout(200);
  const d = await pg.evaluate(dump);
  await pg.screenshot({ path: path.join(dir, name + '.png') });
  fs.writeFileSync(path.join(dir, name + '.json.gz'), zlib.gzipSync(JSON.stringify(d)));
  results[name] = d.els.length;
  await ctx.close();
}
const N = Math.max(1, Number(process.env.CSS_SNAP_JOBS) || 4); let next = 0;
await Promise.all(Array.from({ length: N }, async () => { while (next < jobs.length) await snap(jobs[next++]); }));
await b.close();
console.log('✓ snapshots in ' + dir + ': ' + order.map(k => k + ' ' + results[k]).join(' · '));

if (cmp) {
  let bad = 0;
  const parse = s => Object.fromEntries(s.split(';').filter(Boolean).map(x => { const i = x.indexOf(':'); return [x.slice(0, i), x.slice(i + 1)]; }));
  // Known timing noise (JS sizes these after the data arrives): day / journal editor min-height.
  const NOISY = (k, p) => /editor/.test(k) && /^min-(height|block-size)$/.test(p);
  const load = (d, name) => JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(d, name + '.json.gz'))));
  for (const name of order) {
    const A = load(cmp, name), B = load(dir, name), mask = new Set();
    if (noise) { const N = load(noise, name); if (N.els.length === A.els.length) N.els.forEach((n, i) => { const a = A.els[i]; for (let j = 1; j < a.length && j < n.length; j += 2) { const pa = parse(A.table[a[j]]), pn = parse(N.table[n[j]]); for (const p in pa) if (pa[p] !== pn[p]) mask.add(i + '|' + j + '|' + p); } }); }
    if (A.els.length !== B.els.length) { console.log(`✗ ${name}: element count ${A.els.length} → ${B.els.length}`); bad++; continue; }
    let diffs = 0;
    for (let i = 0; i < A.els.length; i++) {
      const a = A.els[i], c = B.els[i];
      if (a[0] !== c[0] || a.length !== c.length) { if (diffs++ < 5) console.log(`✗ ${name}: element ${i} differs (${a[0]} vs ${c[0]})`); continue; }
      for (let j = 1; j < a.length; j += 2) {
        const sa = A.table[a[j]], sb = B.table[c[j]];
        if (sa === sb) continue;
        const pa = parse(sa), pb = parse(sb);
        const props = [...new Set([...Object.keys(pa), ...Object.keys(pb)])].filter(p => pa[p] !== pb[p] && !NOISY(a[0], p) && !mask.has(i + '|' + j + '|' + p));
        if (!props.length) continue;
        if (diffs++ < 8) console.log(`✗ ${name}: ${a[0]}${j > 1 ? ' ' + a[j - 1] : ''} — ` + props.slice(0, 4).map(p => `${p}: ${pa[p]} → ${pb[p]}`).join(' | '));
      }
    }
    if (diffs) { bad++; console.log(`  ${name}: ${diffs} differing element(s)`); }
  }
  console.log(bad ? `✗ ${bad} view(s) differ` : '✓ computed styles identical in every view (' + order.length + ')');
  process.exit(bad ? 1 : 0);
}
