// Smoke test runner (2026-11-04; split per suite 2026-12-06, OPTIMIZATION_PLAN D3). Loads Index.html in headless
// Chromium with a stubbed google.script.run and sample data; each suite lives in tools/smoke/<suite>.mjs, shared
// fixtures + the browser in tools/smoke/_harness.mjs. Run: node tools/smoke.mjs [--shot out.png]
//   SMOKE_ONLY=main,calendar node tools/smoke.mjs   → just those suites (only their files are loaded)
// Needs playwright (preinstalled in Claude cloud sessions; SMOKE_CHROME=/usr/bin/google-chrome if no browser download).
// Suite order = the old single-file order. Add a suite: new file in tools/smoke/ + its name here + quick-check MAP.
const SUITES = ['main', 'drafts', 'snap', 'tracker', 'calendar', 'pwa', 'pwa-fb', 'pwa-days', 'pwa-hist', 'pwa-ref', 'pwa-cal', 'pwa-d2', 'resume', 'calcache'];
const want = process.env.SMOKE_ONLY ? process.env.SMOKE_ONLY.split(',') : SUITES;
const bad = want.filter(s => !SUITES.includes(s));
if (bad.length) { console.error('✗ unknown smoke suite(s): ' + bad.join(', ') + ' (have: ' + SUITES.join(', ') + ')'); process.exit(1); }
const H = await import('./smoke/_harness.mjs');
// D11: suites that pass on all viewports are remembered for this exact code (tools/smoke-cache.mjs), so quick-check can skip them.
let cache = null; try { cache = await import('./smoke-cache.mjs'); } catch (e) {}
const hash0 = cache && !process.env.SMOKE_VIEW ? (() => { try { return cache.codeHash(); } catch (e) { return ''; } })() : '';
let fails = 0;
for (const s of SUITES) if (want.includes(s)) {
  const f = await (await import('./smoke/' + s + '.mjs')).default(H);
  fails += f;
  if (!f && hash0) try { if (cache.codeHash() === hash0) cache.markPassed(hash0, [s]); } catch (e) {}
}
await H.b.close();
process.exit(fails ? 1 : 0);
