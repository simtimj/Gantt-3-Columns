// where (2026-12-08, SPARE_USAGE_BACKLOG P2 + P10): one call answers "where is X" so a session reads only the right
// line ranges instead of grepping the 150 KB docs/INDEX.md and big files.
//   node tools/where.mjs tracks            → Julius's word / feature / function / CSS / text → file:line ranges,
//                                            smoke checks and notes sections (newest first), ~40 lines max
//   node tools/where.mjs --callers paint   → who calls a function (enclosing function + file:line)
//   node tools/where.mjs --fn fadRender    → just that function's range
// Live scan of the sources (same file list as gen-index), so it never goes stale.
import fs from 'fs';
import { WORDS, FEATURES, codeFiles, smokeFiles, noteFiles, FN, KW } from './gen-index.mjs';

const args = process.argv.slice(2);
const flag = f => { const i = args.indexOf(f); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v || ''; };
const callers = flag('--callers'), fnOnly = flag('--fn');
const q = args.join(' ').trim();
if (!q && callers == null && fnOnly == null) {
  console.log('usage: node tools/where.mjs <word> | --callers <fn> | --fn <name>'); process.exit(1);
}
const rd = f => fs.readFileSync(f, 'utf8');
const files = codeFiles();
const L = Object.fromEntries(files.map(f => [f, rd(f).split('\n')]));
const fnName = l => { const m = l.match(FN); if (!m) return null; const n = m[1] || m[2] || m[3] || m[4]; return n && !KW.has(n) ? n : null; };

// End of a function: brace depth from its first line back to 0 (strings / comments skipped roughly); one-liners end
// on their own line; capped at 400 lines.
function endOf(ls, s) {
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
const FNS = [];
for (const f of files) {
  const starts = [];
  L[f].forEach((l, k) => { const n = fnName(l); if (n) starts.push([n, k + 1]); });
  starts.forEach(([n, s]) => FNS.push({ n, f, s, e: endOf(L[f], s) }));
}
const enclosing = (f, line) => { let best = null; for (const x of FNS) if (x.f === f && x.s <= line && (!best || x.s > best.s)) best = x; return best; };
const out = [];
const cap = (arr, n) => arr.length > n ? [...arr.slice(0, n), `  … +${arr.length - n} more`] : arr;

if (fnOnly != null) {
  const hits = FNS.filter(x => x.n === fnOnly);
  console.log(hits.length ? hits.map(x => `${x.n}  ${x.f}:${x.s}-${x.e}`).join('\n') : 'no function ' + fnOnly);
  process.exit(0);
}

if (callers != null) {
  const re = new RegExp('(^|[^\\w$.])' + callers.replace(/[$]/g, '\\$') + '\\s*\\(|\\.' + callers.replace(/[$]/g, '\\$') + '\\s*\\(');
  const defs = FNS.filter(x => x.n === callers);
  out.push(`${callers}: defined ${defs.map(x => x.f + ':' + x.s + '-' + x.e).join(', ') || '(not found)'}`);
  const seen = new Map();
  for (const f of files) L[f].forEach((l, k) => {
    if (!re.test(l) || defs.some(d => d.f === f && d.s === k + 1)) return;
    const enc = enclosing(f, k + 1), key = f + ' ' + (enc ? enc.n : '(top)');
    if (!seen.has(key)) seen.set(key, []); seen.get(key).push(k + 1);
  });
  out.push(`called from ${seen.size} place(s):`, ...cap([...seen].map(([k, ls]) => '  ' + k.replace(' ', ' → ') + ' :' + ls.join(',')), 30));
  // Calls made inside it (names that are known functions).
  const known = new Set(FNS.map(x => x.n));
  const STOP = new Set(['push', 'find', 'finish', 'events', 'filter', 'forEach', 'then', 'catch', 'slice', 'join', 'split', 'replace', 'test', 'match', 'keys', 'values', 'parse', 'stringify', 'remove', 'add', 'get', 'set', 'has', 'delete', 'call', 'apply', 'bind', 'done', 'save', 'load', 'paint', 'open', 'close', 'show', 'hide', 'render', 'update', 'start', 'stop', 'wait', 'next', 'prev']);
  for (const d of defs.slice(0, 2)) {
    const calls = new Set();
    for (let k = d.s; k < d.e; k++) for (const m of L[d.f][k].matchAll(/([\w$]+)\s*\(/g)) if (known.has(m[1]) && m[1] !== callers && m[1].length > 3 && !STOP.has(m[1])) calls.add(m[1]);
    if (calls.size) out.push(`calls (${d.f}:${d.s}): ` + [...calls].slice(0, 25).join(', '));
  }
  console.log(out.join('\n')); process.exit(0);
}

// Terms: the query + Julius's words table + @feature tags.
const ql = q.toLowerCase();
const terms = new Set([q]);
const words = WORDS.filter(([w]) => w.toLowerCase().includes(ql));
words.forEach(([, ts]) => ts.forEach(t => terms.add(t)));
const feats = FEATURES.filter(([n]) => n === ql || n.includes(ql.replace(/\s+/g, '-')));
feats.forEach(([, ts]) => ts.forEach(t => terms.add(t)));
feats.forEach(([n]) => { if (fs.existsSync('docs/map/' + n + '.md')) out.push('card: docs/map/' + n + '.md (read first, ~1 KB)'); });
if (feats.length) out.push('feature: ' + feats.map(([n, ts]) => `${n} → ${ts.join(', ')}`).join(' · '));
if (words.length) out.push('words: ' + words.map(([w, ts]) => `${w} → ${ts.join(', ')}`).join(' · '));

// @feature tags (P4): `@feature name` in a comment marks a block until the next tag in that file.
const tagged = [];
for (const f of files) {
  let cur = null;
  L[f].forEach((l, k) => {
    const m = l.match(/@feature\s+([\w-]+)/); if (!m) return;
    if (cur) cur.e = k; cur = { tag: m[1], f, s: k + 1, e: L[f].length };
    tagged.push(cur);
  });
}
const tagHits = tagged.filter(t => t.tag.toLowerCase() === ql || t.tag.toLowerCase().includes(ql));
if (tagHits.length) {
  out.push('', `@feature blocks (${tagHits.length}):`);
  const by = {}; tagHits.forEach(t => (by[t.f] = by[t.f] || []).push(`${t.s}-${t.e}`));
  out.push(...cap(Object.entries(by).map(([f, r]) => `  ${f}: ${r.join(', ')}`), 20));
}

// Functions whose name matches the query or a word term.
const tl = [...terms].map(t => t.toLowerCase());
const fnHits = FNS.filter(x => tl.some(t => x.n.toLowerCase().includes(t.replace(/\s+/g, ''))));
if (feats.length) { const ft = feats.flatMap(([, ts]) => ts);
  FNS.forEach(x => { if (fnHits.includes(x)) return; for (let k = x.s - 1; k < x.e; k++) if (ft.some(t => L[x.f][k].includes(t))) { fnHits.push(x); break; } }); }
// Nested helpers repeat their parent's lines: keep the outermost range.
for (let i = fnHits.length - 1; i >= 0; i--) { const x = fnHits[i]; if (fnHits.some(y => y !== x && y.f === x.f && y.s < x.s && y.e >= x.e)) fnHits.splice(i, 1); }
if (fnHits.length) { out.push('', `functions (${fnHits.length}):`); out.push(...cap(fnHits.map(x => `  ${x.n}  ${x.f}:${x.s}-${x.e}`), feats.length ? 30 : 15)); }

// CSS block comments matching.
const css = [];
for (const f of files.filter(f => /\.html$/.test(f))) L[f].forEach((l, k) => {
  if (/^\s{0,2}\/\*/.test(l) && tl.some(t => l.toLowerCase().includes(t))) css.push(`  ${f}:${k + 1}  ${l.trim().replace(/^\/\*+\s*/, '').slice(0, 80)}`);
});
if (css.length) { out.push('', `CSS blocks (${css.length}):`); out.push(...cap(css, 12)); }

// Text hits per file (count + first lines), for terms that aren't plain words only.
const text = [];
for (const f of files) {
  const ks = []; L[f].forEach((l, k) => { const ll = l.toLowerCase(); if (tl.some(t => ll.includes(t))) ks.push(k + 1); });
  if (ks.length) text.push([f, ks]);
}
text.sort((a, b) => b[1].length - a[1].length);
if (text.length) { out.push('', `text hits (${text.reduce((n, x) => n + x[1].length, 0)} lines in ${text.length} files):`);
  out.push(...cap(text.map(([f, ks]) => `  ${f} ×${ks.length}: ${ks.slice(0, 8).join(',')}${ks.length > 8 ? ',…' : ''}`), 12)); }

// Smoke checks mentioning it.
const sm = [];
for (const f of smokeFiles()) rd(f).split('\n').forEach((l, k) => { const ll = l.toLowerCase(); if (tl.some(t => ll.includes(t))) sm.push([f, k + 1]); });
if (sm.length) { const by = {}; sm.forEach(([f, k]) => (by[f] = by[f] || []).push(k));
  out.push('', `smoke (${sm.length} lines):`, ...cap(Object.entries(by).map(([f, ks]) => `  ${f}: ${ks.slice(0, 10).join(',')}${ks.length > 10 ? ',…' : ''}`), 8)); }

// Notes sections: heading or body mentions it; newest first (later files, lower in file).
const notes = [];
for (const f of noteFiles()) {
  const ls = rd(f).split('\n'); let h = null;
  ls.forEach((l, k) => {
    if (l.startsWith('## ')) h = { f, k: k + 1, t: l.slice(3), hit: false, tags: '' };
    if (h && !h.hit && tl.some(t => l.toLowerCase().includes(t))) { h.hit = true; notes.push(h); }
  });
}
notes.reverse();
if (notes.length) { out.push('', `notes (${notes.length}, newest first):`); out.push(...cap(notes.map(n => `  ${n.f}:${n.k}  ${n.t.slice(0, 90)}`), 8)); }

if (!out.length) out.push('nothing found for "' + q + '" (try a code name, or add a row to WORDS in tools/gen-index.mjs)');
console.log(out.join('\n'));
