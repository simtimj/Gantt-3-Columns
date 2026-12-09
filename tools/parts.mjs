// Source parts (2026-12-08, SPARE_USAGE_BACKLOG P13 step 1). Some Index_*.html parts are GENERATED from small
// feature files in src/<feature>/ (joined in file-name order, byte for byte). Edit the src files, never the generated
// part; the commit hook / quick-check run this, check.mjs fails when a part is stale.
//   node tools/parts.mjs           → rewrite the generated parts
//   node tools/parts.mjs --check   → exit 1 if a generated part doesn't match its src files
// Files are .js.txt / .css.txt / .html.txt / .gs.txt so clasp doesn't push them as server scripts (clasp pushes every .js/.html).
// A fragment can start or end inside a <script> / <style> that a neighbour opens or closes (same rule as the parts).
// Add an area: split a part into src/<feature>/NN-name.*.txt (concatenation must equal the part), add a row here.
import fs from 'fs';
import path from 'path';

export const SRC_PARTS = [
  ['Index_CardsKim.html', 'src/tracks'],
  ['Index_Cards.html', 'src/cards'],
  ['Index_LateCssBatch.html', 'src/css-late-batch'], // "last block" CSS = the last file here (latest rules win)
  ['Index_CalFull.html', 'src/cal-full'],
  ['Index_Search.html', 'src/search'],
  ['Index_CalView.html', 'src/cal-view'],
  ['Index_Editors.html', 'src/editors'],
  ['Index_CssDark.html', 'src/css-dark'],
  ['Index_Sync.html', 'src/sync'],
  ['Index_RefOptions.html', 'src/ref-options'],
  ['Index_Reference.html', 'src/reference'],
  ['Index_Main.html', 'src/main'],
  ['Index_NextSteps.html', 'src/next-steps'],
  ['Index_LateCssGcal.html', 'src/css-late-gcal'],
  ['tools/pwa/shim.js.txt', 'src/pwa-shim'],
  ['tools/smoke/calendar.mjs', 'src/smoke-calendar'], // P6: test suites too (they still run as one file)
  ['tools/smoke/main.mjs', 'src/smoke-main'],
  ['Code.gs', 'src/server'], // server (Apps Script): one global scope, so order only matters for top-level consts; tests still read Code.gs // PWA google.script.run → Firestore / Functions shim (build-pwa.mjs)
];

export const srcFiles = dir => fs.readdirSync(dir).filter(f => /\.(js|css|html|gs)\.txt$/.test(f)).sort().map(f => path.posix.join(dir, f));
export const joinSrc = dir => Buffer.concat(srcFiles(dir).map(f => fs.readFileSync(f)));
export const generatedParts = () => SRC_PARTS.map(([p]) => p);
export function stale() {
  return SRC_PARTS.filter(([p, d]) => !fs.existsSync(p) || !fs.readFileSync(p).equals(joinSrc(d))).map(([p, d]) => [p, d]);
}

if (import.meta.url === 'file://' + path.resolve(process.argv[1] || '')) {
  if (process.argv.includes('--check')) {
    const s = stale();
    if (s.length) { console.error('✗ generated part(s) out of date: ' + s.map(([p, d]) => `${p} ← ${d}/`).join(', ') + ' — edit the src files and run node tools/parts.mjs (never edit the part)'); process.exit(1); }
    console.log('✓ generated parts match src/ (' + SRC_PARTS.length + ')');
  } else {
    for (const [p, d] of SRC_PARTS) {
      const b = joinSrc(d);
      if (!fs.existsSync(p) || !fs.readFileSync(p).equals(b)) { fs.writeFileSync(p, b); console.log('✓ wrote ' + p + ' from ' + d + '/'); }
    }
  }
}
