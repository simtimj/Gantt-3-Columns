// Function table shared by where.mjs and the unit tests (2026-12-08, P10 / P12): every function in the indexed code
// files with its brace-matched line range.
import fs from 'fs';
import { codeFiles, FN, KW } from './gen-index.mjs';
const rd = f => fs.readFileSync(f, 'utf8');
export const files = codeFiles();
export const L = Object.fromEntries(files.map(f => [f, rd(f).split('\n')]));
export const fnName = l => { const m = l.match(FN); if (!m) return null; const n = m[1] || m[2] || m[3] || m[4]; return n && !KW.has(n) ? n : null; };
// End of a function: brace depth from its first line back to 0 (strings / comments skipped roughly); one-liners end
// on their own line; capped at 400 lines.
export function endOf(ls, s) {
  let d = 0, open = false;
  for (let k = s - 1; k < Math.min(ls.length, s + 399); k++) {
    const l = ls[k].replace(/\/\/.*$/, '').replace(/'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`/g, '');
    for (const c of l) { if (c === '{') { d++; open = true; } else if (c === '}') d--; }
    if (open && d <= 0) return k + 1;
    if (!open && k > s - 1 && /;\s*$/.test(ls[k - 1] || '') ) return k;
  }
  return Math.min(ls.length, s + 399);
}
// Function table with ranges: start → (next function start − 1), capped at 250 lines.
export const FNS = [];
for (const f of files) {
  const starts = [];
  L[f].forEach((l, k) => { const n = fnName(l); if (n) starts.push([n, k + 1]); });
  starts.forEach(([n, s]) => FNS.push({ n, f, s, e: endOf(L[f], s) }));
}
// Source text of a function (first definition, or the one in a file whose path contains `inFile`).
export function fnSource(name, inFile) {
  const x = FNS.find(f => f.n === name && (!inFile || f.f.includes(inFile)));
  if (!x) throw new Error('no function ' + name + (inFile ? ' in ' + inFile : ''));
  return L[x.f].slice(x.s - 1, x.e).join('\n');
}
