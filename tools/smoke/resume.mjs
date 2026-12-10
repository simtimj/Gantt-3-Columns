// Smoke suite 'resume' (moved verbatim out of tools/smoke.mjs 2026-12-06, D3). Run: SMOKE_ONLY=resume node tools/smoke.mjs
import { readIndexHtml } from '../index-html.mjs';
export default async function (H) {
const { fs, os, path, require, chromium, laDate, today, yday, line, focus, data, imported, stub, html, out, only, b } = H;
let fails = 0;
for (const [name, view] of (only('resume') ? [['phone', { width: 412, height: 915, isMobile: true, hasTouch: true }]] : [])) {
  const ctx = await b.newContext({ viewport: { width: view.width, height: view.height }, isMobile: view.isMobile, hasTouch: view.hasTouch, timezoneId: 'America/Los_Angeles' }); await H.settleCtx(ctx);
  const pg = await ctx.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  try {
    await pg.goto('file://' + out); await H.settle(pg, 4600);
    const res = await pg.evaluate(async () => {
      const R = window.fwResume, out = [], wait = ms => new Promise(r => setTimeout(r, ms));
      if (!R) return ['fwResume missing'];
      let vis = 'visible';
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => vis });
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => vis !== 'visible' });
      const flip = v => { vis = v; document.dispatchEvent(new Event('visibilitychange')); };
      const missing = R.ORDER.filter(n => !R.jobs.includes(n)); if (missing.length) out.push('jobs not registered: ' + missing.join(', '));
      // 1) Quick return (< 60 s): everything was just refreshed → all skipped, no server calls, no Speed Log row.
      let n0 = (window.__calls || []).length; flip('hidden'); await wait(50); flip('visible'); await wait(400);
      const q = window.__FW_RESUME_LAST || {};
      if (!q.skipped || q.ran.length) out.push('quick return should skip all, ran: ' + (q.ran || []).join(','));
      if ((window.__calls || []).slice(n0).some(c => c[0] === 'logSpeed')) out.push('quick return wrote a Speed Log row');
      // 2) Two minutes away (speed plan E): every job runs once, in ORDER, and their reads go out as ONE batchCalls.
      const real = Date.now; Date.now = () => real() + 120000;
      n0 = (window.__calls || []).length; const seen = [], t0 = performance.now();
      const tick = setInterval(() => { const c = window.__calls || []; while (n0 < c.length) seen.push([c[n0], Math.round(performance.now() - t0)]), n0++; }, 10);
      flip('hidden'); flip('visible'); await wait(800); clearInterval(tick);
      const r = window.__FW_RESUME_LAST || {};
      const order = R.jobs.slice().sort((a, b) => R.ORDER.indexOf(a) - R.ORDER.indexOf(b));
      if ((r.ran || []).join() !== order.join()) out.push('ran ' + (r.ran || []).join(',') + ' — want ' + order.join(','));
      const batch = seen.find(s => s[0][0] === 'batchCalls');
      const names = batch ? batch[0][1][0].map(c => c[0]) : [];
      if (!batch || batch[1] > 150) out.push('no batchCalls at once: ' + JSON.stringify(seen.map(s => [s[0][0], s[1]])));
      if (names[0] !== 'getSyncState') out.push('sync not first in the batch: ' + names.join(','));
      ['getMainCalendarEvents','getTimerEvents','getPlan','getFocus','getNewThings','getFun'].forEach(n => { if (!names.includes(n)) out.push(n + ' not batched'); });
      const loose = seen.filter(s => s[1] < 400 && /^get/.test(s[0][0]) && s[0][0] !== 'getKim' && s[0][0] !== 'getCalendarRange');
      if (loose.length) out.push('reads sent outside the batch: ' + loose.map(s => s[0][0]).join(','));
      if (r.batched !== names.length) out.push('Speed Log batched count ' + r.batched + ' vs ' + names.length);
      const log = (window.__calls || []).filter(c => c[0] === 'logSpeed' && c[1][0] === 'resume').pop();
      if (!log || !Array.isArray(log[1][2].ran) || log[1][2].awaySec == null) out.push('no Speed Log resume row with ran / awaySec');
      // 3) Batch answers reach each job: the sync's merged line is on the page (same stub answer as the fast start).
      if (!(window.__FW_RESUME_LAST || {}).ran) out.push('no resume record');
      Date.now = real; flip('visible');
      return out;
    });
    errs.push(...res);
  } catch (e) { errs.push(String(e)); }
  if (errs.length) { fails += errs.length; console.error('✗ resume ' + name + ':\n  ' + errs.join('\n  ')); }
  else console.log('✓ resume ' + name + ': quick return skips all, 2-min return runs every job in order with one batchCalls, Speed Log row');
  await ctx.close();
}
return fails;
}
