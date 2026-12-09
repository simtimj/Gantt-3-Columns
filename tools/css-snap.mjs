// CSS no-visual-change check (2026-12-09, SPARE_USAGE_BACKLOG D14 design tokens). Loads the smoke page (same build +
// stub data as tools/smoke) in dark + light, desktop + phone, in a few views (main + docked calendar, Tracks tab, full
// calendar day + week), with a fixed clock, and saves every element's computed style (+ ::before / ::after) and a screenshot.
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
process.env.SMOKE_ONLY = 'none'; // harness only builds the page + browser
const H = await import('./smoke/_harness.mjs');
const { b, today, data, focus, readIndexHtml } = H;
// Same page + fake calendar server as the calendar smoke suite (calStub lifted from its source file), FullCalendar from
// the local npm copy the suite installs (FC_DIR or /tmp/fc-smoke).
const calSrc = fs.readFileSync('src/smoke-calendar/01-smoke-suite-calendar.js.txt', 'utf8');
const calStub = calSrc.slice(calSrc.indexOf('`', calSrc.indexOf('const calStub = ')) + 1, calSrc.indexOf('`;', calSrc.indexOf('const calStub = ')));
const fcDir = process.env.FC_DIR || '/tmp/fc-smoke/node_modules';
const libs = { 'luxon@3.4.4/build/global/luxon.min.js': 'luxon/build/global/luxon.min.js', 'fullcalendar@6.1.15/index.global.min.js': 'fullcalendar/index.global.min.js', '@fullcalendar/luxon3@6.1.15/index.global.min.js': '@fullcalendar/luxon3/index.global.min.js' };
if (!fs.existsSync(path.join(fcDir, libs['fullcalendar@6.1.15/index.global.min.js']))) { console.error('FullCalendar missing: npm i --prefix /tmp/fc-smoke fullcalendar@6.1.15 @fullcalendar/luxon3@6.1.15 luxon@3.4.4'); process.exit(2); }
const out = path.join(path.dirname(H.out), 'gantt-css-snap.html');
fs.writeFileSync(out, readIndexHtml()
  .replace("<?!= HtmlService.createHtmlOutputFromFile('WeekdayIcons').getContent() ?>", fs.readFileSync('WeekdayIcons.html', 'utf8'))
  .replace("<?!= HtmlService.createHtmlOutputFromFile('Drafts').getContent() ?>", fs.readFileSync('Drafts.html', 'utf8'))
  .replace('<?!= initialData ?>', JSON.stringify(data)).replace(/<\?= appUrl \?>/g, '#').replace('<?= build ?>', 'smoke')
  .replace('<head>', '<head>' + calStub.replace('<script>', '<script>window.__focus=' + JSON.stringify(focus) + ';')));
const FIXED = new Date(today + 'T10:20:00-08:00');

const VIEWS = [['desktop', { width: 1300, height: 900 }], ['phone', { width: 412, height: 915, isMobile: true, hasTouch: true }]];
const STATES = {
  main: async () => {},
  tracks: async pg => { // the TRACKS_SHOT sample (tools/smoke/main.mjs): titles, levels, done lines
    return pg.evaluate(async () => { document.querySelector('[data-ctab="focus"]').click(); const ed = document.querySelector('#kimScroll .kim-editor');
        const L = (t, lv, tl, on) => '<div class="check-line' + (on ? ' done' : '') + '" data-level="' + lv + '"' + (tl ? ' data-tl="1"' : '') + '><input type="checkbox"' + (on ? ' checked' : '') + '><span class="check-text">' + t + '</span></div>';
        ed.insertAdjacentHTML('afterbegin', '<div data-tl="1">Music practice and songs</div>' + L('Scales', 1) + L('Learn the new riff', 1, false, true) + L('Record', 1) + L('Mic check', 2) + L('Levels', 2, false, true) + '<div><br></div>' + L('Career long title line here', 0, true) + L('Resume', 1, false, true) + L('Apply to jobs', 1) + L('Write cover letter', 2) + L('Send it', 3) + '<div><br></div>');
        refreshCards(ed); await new Promise(r => setTimeout(r, 500)); if (window.kimRepaintGroups) window.kimRepaintGroups(); await new Promise(r => setTimeout(r, 200)); }); },
  full: async pg => pg.evaluate(() => { try { window.fwCalendar.openFull(true); } catch (e) {} }),
  week: async pg => pg.evaluate(() => { try { window.fwCalendar.openFull(true); window.fwCalendar.api().changeView('timeGridWeek'); } catch (e) {} }),
};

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

const results = {};
for (const theme of ['dark', 'light']) for (const [vn, view] of VIEWS) for (const [sn, act] of Object.entries(STATES)) {
  const name = `${theme}-${vn}-${sn}`;
  const ctx = await b.newContext({ viewport: { width: view.width, height: view.height }, isMobile: view.isMobile, hasTouch: view.hasTouch, timezoneId: 'America/Los_Angeles', reducedMotion: 'reduce' });
  await ctx.addInitScript(t => { try { localStorage.setItem('fw.theme', t); } catch (e) {} }, theme);
  await ctx.route('https://cdn.jsdelivr.net/npm/**', r => { const k = Object.keys(libs).find(x => r.request().url().endsWith(x)); return k ? r.fulfill({ path: path.join(fcDir, libs[k]), contentType: 'application/javascript' }) : r.abort(); });
  const pg = await ctx.newPage();
  await pg.clock.setFixedTime(FIXED);
  await pg.goto('file://' + out); await pg.waitForTimeout(3500);
  await act(pg); await pg.waitForTimeout(1500);
  await pg.evaluate(() => { const s = document.createElement('style'); s.textContent = '*,*::before,*::after{caret-color:transparent!important}'; s.id = 'snapNoCaret'; document.head.appendChild(s); document.activeElement && document.activeElement.blur && document.activeElement.blur(); });
  await pg.waitForTimeout(200);
  const d = await pg.evaluate(dump);
  await pg.screenshot({ path: path.join(dir, name + '.png') });
  fs.writeFileSync(path.join(dir, name + '.json.gz'), zlib.gzipSync(JSON.stringify(d)));
  results[name] = d.els.length;
  await ctx.close();
}
await b.close();
console.log('✓ snapshots in ' + dir + ': ' + Object.entries(results).map(([k, n]) => k + ' ' + n).join(' · '));

if (cmp) {
  let bad = 0;
  const parse = s => Object.fromEntries(s.split(';').filter(Boolean).map(x => { const i = x.indexOf(':'); return [x.slice(0, i), x.slice(i + 1)]; }));
  // Known timing noise (JS sizes these after the data arrives): day / journal editor min-height.
  const NOISY = (k, p) => /editor/.test(k) && /^min-(height|block-size)$/.test(p);
  const load = (d, name) => JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(d, name + '.json.gz'))));
  for (const name of Object.keys(results)) {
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
  console.log(bad ? `✗ ${bad} view(s) differ` : '✓ computed styles identical in every view (' + Object.keys(results).length + ')');
  process.exit(bad ? 1 : 0);
}
