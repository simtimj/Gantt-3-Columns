// Smoke suite 'snap' (moved verbatim out of tools/smoke.mjs 2026-12-06, D3). Run: SMOKE_ONLY=snap node tools/smoke.mjs
import { readIndexHtml } from '../index-html.mjs';
export default async function (H) {
const { fs, os, path, require, chromium, laDate, today, yday, line, focus, data, imported, stub, html, out, only, b } = H;
let fails = 0;
// Early data request (2026-11-21; the saved-screen picture was removed 2026-11-25): the page asks for its data before the
// big script runs and draws from that answer; the Speed Log load row keeps reqMs / dataMs / screen.
for (const [name, view] of (only('snap') ? [['desktop', { width: 1300, height: 900 }]] : [])) {
  const ctx = await b.newContext({ viewport: { width: view.width, height: view.height }, timezoneId: 'America/Los_Angeles' }); await H.settleCtx(ctx);
  const pg = await ctx.newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  try {
    await pg.goto('file://' + out); await H.settle(pg, 3800);
    const r = await pg.evaluate(() => ({ state: window.__FW_SNAP && window.__FW_SNAP.state, pic: !!document.getElementById('fwSnap'),
      live: [...document.querySelectorAll('#todayScroll .day-editor')].some(e => e.textContent.includes('Pay rent')),
      log: ((window.__calls || []).find(c => c[0] === 'logSpeed' && c[1][0] === 'load') || [])[1] }));
    if (r.pic) errs.push('a saved picture still shows');
    if (!r.live) errs.push('live data did not draw');
    const log = r.log && r.log[2];
    if (!log || !(log.screen > 0) || log.screen !== log.liveMs || !(log.reqMs >= 0)) errs.push('Speed Log load row missing reqMs / screen: ' + JSON.stringify(log && { reqMs: log.reqMs, screen: log.screen, liveMs: log.liveMs }));
  } catch (e) { errs.push(e.message); }
  if (errs.length) { fails += errs.length; console.error('✗ snap ' + name + ': ' + errs.join(' | ')); } else console.log('✓ snap ' + name + ': early data request draws the live page, no saved picture, Speed Log load numbers');
  await ctx.close();
}
return fails;
}
