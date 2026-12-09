// Fast logic tests (2026-12-08, SPARE_USAGE_BACKLOG P12): pure functions pulled out of the app's source by name
// (tools/code-fns.mjs) and run in node — no browser, < 1 s. Use for logic (parsing, dates, merging, queues); keep the
// headless-Chrome smoke suites for screens. Add a test: tools/unit/<area>.test.mjs exporting default (t) => { … }.
//   node tools/unit.mjs            → all tests (check.mjs runs this too)
import fs from 'fs';
import vm from 'vm';
import { fnSource } from './code-fns.mjs';

// load(['vtrack'], {stubs}) → { vtrack } compiled in a fresh context with the given globals.
export function load(names, globals = {}) {
  const ctx = vm.createContext({ console, Math, Date, JSON, Intl, ...globals });
  const src = names.map(n => Array.isArray(n) ? fnSource(n[0], n[1]) : fnSource(n)).join('\n');
  vm.runInContext(src + '\n;globalThis.__out = {' + names.map(n => Array.isArray(n) ? n[0] : n).join(',') + '};', ctx);
  return ctx.__out;
}
let fails = 0, n = 0;
const t = {
  eq(a, b, msg) { n++; const A = JSON.stringify(a), B = JSON.stringify(b); if (A !== B) { fails++; console.error('  ✗ ' + msg + '\n    got  ' + A + '\n    want ' + B); } },
  ok(v, msg) { n++; if (!v) { fails++; console.error('  ✗ ' + msg); } },
  load,
};
if (import.meta.url === 'file://' + process.argv[1]) {
  const t0 = Date.now();
  for (const f of fs.readdirSync('tools/unit').filter(f => f.endsWith('.test.mjs')).sort()) {
    const before = fails;
    try { await (await import('./unit/' + f)).default(t); } catch (e) { fails++; console.error('  ✗ ' + f + ' threw: ' + (e.stack || e).toString().split('\n').slice(0, 3).join(' | ')); }
    if (fails !== before) console.error('✗ unit ' + f);
  }
  if (fails) { console.error(`✗ unit: ${fails} of ${n} checks failed`); process.exit(1); }
  console.log(`✓ unit: ${n} checks in ${Date.now() - t0} ms`);
}
