// Generated code index (2026-12-06, OPTIMIZATION_PLAN D1). Writes docs/INDEX.md: Julius's words → where in the code,
// files, smoke suites, functions, CSS blocks and notes sections, each with file:line, so a session greps INDEX.md
// instead of searching the big files. Never edit INDEX.md by hand.
//   node tools/gen-index.mjs           → rewrite docs/INDEX.md
//   node tools/gen-index.mjs --check   → exit 1 if docs/INDEX.md is stale (check.mjs calls this)
// Rebase conflict in INDEX.md: take either side, rerun this, git add.
import fs from 'fs';
import path from 'path';

const OUT = 'docs/INDEX.md';

// Julius's words (CLAUDE.md "His words" + feature names) → grep terms that exist in the code. Add a row when a new
// name comes up; the locations are found on every run, so they never drift.
export const WORDS = [
  ['main calendar (docked right-side)', ['calMount', 'eventContent']],
  ['big / full calendar (pop-out, home)', ['cp-full', 'fullStep']],
  ['3D view (full screen)', ['cp-full3', 'fullWkSync']],
  ['event card / bottom sheet', ['cp-bsheet', 'cp-equick']],
  ['task log (full calendar bottom-left box)', ['cp-fadgrip', 'cp-trk']],
  ['Tracks (= Keep In Mind, KIM)', ['kimRepaintGroups', 'cp-kimv', 'kimItemMenu']],
  ['Focus / Thinking pad', ['thought-editor', 'focusDock']],
  ['Prev tab', ['prevRender', 'prevAnchor']],
  ['BL / Backlog', ['blSendReqs', 'calBacklogSend']],
  ['Buy tab', ['buyRender']],
  ['Timer tab / stopwatch', ['cp-tmrtab', 'listPaint', 'Stopwatch']],
  ['Ember line (timer lane)', ['Ember']],
  ['All day box / reorder', ['adPlace', 'cp-adqa']],
  ['Send to day + Undo', ['sendDay', 'undoStart']],
  ['Done group clear / archive', ['calClearDone', 'archiveIntoDay_']],
  ['event colors (softColor)', ['softColor']],
  ['calendar zoom', ['zoomFit']],
  ['urgency cell = Next Steps', ['Index_NextSteps', 'data-urg']],
  ['reference cell / Reference cards', ['refCellAway', 'refArea']],
  ['Gaunt AI (✦ panel)', ['fwAiDock', 'aiTabEnsure']],
  ['calendar pickup (1-min pull)', ['calPullTick', 'pullSoon']],
  ['Speed Log', ['logSpeed', 'calSave']],
  ['open save hold / catch-up sync', ['fwCatchUpStart']],
  ['imports / mirror / auto archive (Apps Script)', ['importsTick', 'storeMirror', 'archiveTick_']],
  ['storage layer (Store.*)', ['Store.sheetFirst', 'STORE_DB_AREAS_']],
  ['PWA shim / build', ['refArea', 'INDEX_PARTS']],
  // 12/10 (dev speed A): gesture words — a session spent ~10 searches finding the shared hold-drag.
  ['hold-drag a task line (move / sideways indent)', ['holdTarget', 'wantLevel', 'tc-ghost']],
  ['hold menus (Tracks item, checkbox, text)', ['fwKimHold', 'showUrgencyPicker', 'showContextMenu']],
  ['indent / outdent', ['changeIndent', 'kimItemIndent']],
  ['fold (title / subtask ▾▸)', ['toggleTitleFold', 'data-tlsub']],
  ['hold time (Options slider)', ['fwHoldMs']],
];


// Features (2026-12-08, SPARE_USAGE_BACKLOG P4): feature → code terms. `where.mjs <feature>` lists every function whose
// body uses a term, plus CSS blocks / smoke / notes; INDEX gets one line per file. A block that never says its feature's
// terms can carry a `@feature <name>` comment instead (where.mjs picks those up too). Add a row for a new feature.
export const FEATURES = [
  ['tracks', ['kim-editor', 'kimScroll', 'kim-chip', 'kim-tcell', 'kg-box', 'fwKimChipLayout', 'fwKimMinimize']],
  ['full-calendar', ['cp-full', 'fullStep', 'openFull', 'fullWkSync']],
  ['all-day-box', ['cp-fad', 'fadRender', 'fadEl', 'adPlace']],
  ['event-card', ['showDetail', 'cp-bsheet', 'cp-equick', 'cp-elist']],
  ['timer', ['cp-tm-', 'cp-tmrtab', 'tmOpen', 'todayGaps', 'Stopwatch']],
  ['task-log', ['cp-trk', 'cp-fadgrip', 'prevRender', 'blSendReqs', 'buyRender']],
  ['reference', ['refArea', 'refCellAway', 'metaById']],
  ['next-steps', ['urg-group', 'Index_NextSteps']],
  ['sync', ['fwSync', 'syncDb', 'fwResume', 'fwCatchUpStart', 'fwImportsDue']],
  ['calendar-save', ['calSave', 'sendSaveMs', 'calQ', 'calPullTick', 'intoCopyMany']],
  ['ai-voice', ['fwAiRun', 'aiCommand', 'micStart', 'fwVoice', 'vsend']],
  ['watch', ['watchPair', 'watchAdd', 'watch-core', 'watchTimer', 'timer-core']],
  ['speed-log', ['logSpeed', '__fwFnMs', 'fwSpeedContext']],
  ['drag', ['holdTarget', 'wantLevel', 'tc-ghost', 'tcGrip', 'tcdrag']],
];

const exists = f => fs.existsSync(f);
const ls = d => exists(d) ? fs.readdirSync(d).sort().map(f => path.posix.join(d, f)) : [];
const rd = f => fs.readFileSync(f, 'utf8');

// Code files that get indexed (WeekdayIcons = icon data, skipped).
// P13: parts generated from src/<feature>/ are indexed as their src files (what a session edits), not the joined part.
import { SRC_PARTS, srcFiles, generatedParts } from './parts.mjs';
const GEN = new Set(generatedParts());
const SRC = SRC_PARTS.flatMap(([, d]) => srcFiles(d));
const SRC_CODE = SRC.filter(f => !f.startsWith('src/smoke-'));
export function codeFiles() {
  return [
    // Root data files (donelog / dayplan / inbox / tasks .js) are written by scheduled runs, not code: skipped.
    ...ls('.').filter(f => /\.gs$/.test(f) || (/^Index.*\.html$|^Drafts\.html$/.test(f))),
    ...ls('functions').filter(f => /\.mjs$/.test(f)),
    ...ls('tools/pwa').filter(f => /\.js\.txt$/.test(f)),
    ...ls('tracker').filter(f => /\.(js|html|gs)$/.test(f)),
  ].map(f => f.replace(/^\.\//, '')).filter(f => !GEN.has(f)).concat(SRC_CODE);
}
export const smokeFiles = () => [...(exists('tools/smoke.mjs') ? ['tools/smoke.mjs'] : []), ...ls('tools/smoke').filter(f => /\.mjs$/.test(f) && !GEN.has(f)), ...SRC.filter(f => f.startsWith('src/smoke-'))];
export const noteFiles = () => ls('docs/notes').filter(f => /\.md$/.test(f));

export const FN = /^\s*(?:async\s+)?function\s+([\w$]+)|^\s*(?:const|let|var)\s+([\w$]+)\s*=\s*(?:async\s*)?(?:function\b|\([^)]*\)\s*=>|[\w$]+\s*=>)|^\s{0,4}([\w$]+)\s*\([^)]*\)\s*\{\s*$|^\s*(?:window|fw)\.([\w$]+)\s*=(?!=)/;
export const KW = new Set(['if', 'for', 'while', 'switch', 'catch', 'function', 'return', 'with']);

export function build() {
  const files = codeFiles();
  const text = Object.fromEntries(files.map(f => [f, rd(f)]));
  const lines = Object.fromEntries(files.map(f => [f, text[f].split('\n')]));
  const o = [];
  o.push('# Code index (generated — do not edit)', '',
    'Made by `node tools/gen-index.mjs`; `tools/check.mjs` fails when it is stale (rerun it, commit). Grep this file, then read only the',
    'range it points at. Rebase conflict here: take either side and rerun the tool. Sections: Words · Features · Files · Smoke suites · Notes · Functions · CSS blocks.', '');

  // Words → where.
  o.push('## Words (Julius\'s names → code)', '', '| Word | Term | Where (file:first line, count) |', '|---|---|---|');
  for (const [word, terms] of WORDS) {
    terms.forEach((t, i) => {
      const hits = [];
      for (const f of files) {
        const L = lines[f]; let first = 0, n = 0;
        for (let k = 0; k < L.length; k++) if (L[k].includes(t)) { n++; if (!first) first = k + 1; }
        if (n) hits.push(`${f}:${first}${n > 1 ? ' ×' + n : ''}`);
      }
      o.push(`| ${i ? '' : word} | \`${t}\` | ${hits.length ? hits.slice(0, 5).join(' · ') + (hits.length > 5 ? ' · +' + (hits.length - 5) : '') : '— (not found)'} |`);
    });
  }
  o.push('');

  // Features → files + functions using their terms (P4).
  o.push('## Features (where.mjs <feature> for full ranges)', '');
  for (const [feat, terms] of FEATURES) {
    const per = [];
    for (const f of files) {
      const L = lines[f]; const fns = new Set(); let cur = null, n = 0;
      L.forEach((l, k) => { const m = l.match(FN); const nm = m && (m[1] || m[2] || m[3] || m[4]); if (nm && !KW.has(nm)) cur = nm;
        if (terms.some(t => l.includes(t)) || /@feature\s+/.test(l) && l.includes('@feature ' + feat)) { n++; if (cur) fns.add(cur); } });
      if (n) per.push(`${f} ×${n}${fns.size ? ': ' + [...fns].slice(0, 8).join(' ') + (fns.size > 8 ? ' +' + (fns.size - 8) : '') : ''}`);
    }
    o.push(`- **${feat}** (${terms.join(', ')})`, ...per.map(x => '  - ' + x));
  }
  o.push('');

  // Files.
  o.push('## Files', '', '| File | KB | Lines |', '|---|---|---|');
  for (const f of [...files, ...smokeFiles()]) {
    const s = rd(f);
    o.push(`| ${f} | ${Math.round(Buffer.byteLength(s) / 1024)} | ${s.split('\n').length} |`);
  }
  o.push('');

  // Smoke suites: only('name') blocks.
  o.push('## Smoke suites', '', 'Run one: `SMOKE_ONLY=name node tools/smoke.mjs` (quick-check picks them by changed file).', '');
  for (const f of smokeFiles()) {
    const L = rd(f).split('\n'); const seen = [];
    L.forEach((l, k) => { for (const m of l.matchAll(/only\('([\w-]+)'\)/g)) if (!seen.some(x => x[0] === m[1])) seen.push([m[1], k + 1]); });
    if (seen.length) o.push(`- ${f}: ` + seen.map(([n, k]) => `${n}:${k}`).join(', '));
  }
  o.push('');

  // Notes sections.
  o.push('## Notes sections (docs/notes)', '');
  for (const f of noteFiles()) {
    o.push(`### ${f}`, '');
    rd(f).split('\n').forEach((l, k) => { if (l.startsWith('## ')) o.push(`- ${k + 1} ${l.slice(3).replace(/\|/g, '/').slice(0, 110)}`); });
    o.push('');
  }

  // Functions per file.
  o.push('## Functions (one per line: name file:line)', '');
  for (const f of files) {
    const names = [];
    lines[f].forEach((l, k) => {
      const m = l.match(FN); if (!m) return;
      const n = m[1] || m[2] || m[3] || m[4];
      if (n && !KW.has(n)) names.push(`${n}:${k + 1}`);
    });
    if (names.length) o.push(`### ${f}`, '', ...names.map(n => '- ' + n.replace(/:(\d+)$/, ' ' + f + ':$1')), '');
  }

  // CSS blocks: top-level comments inside <style> (indent ≤ 2) in the HTML parts.
  o.push('## CSS blocks (line comment)', '');
  for (const f of files.filter(f => /\.html$/.test(f))) {
    // A part can start inside a <style> its previous part opened (D2 split, 2026-12-06).
    const t = text[f], c0 = t.indexOf('</style>'), o0 = t.search(/<style[\s>]/);
    const L = lines[f]; let inStyle = c0 >= 0 && (o0 < 0 || c0 < o0); const blocks = [];
    L.forEach((l, k) => {
      if (/<style[\s>]/.test(l)) inStyle = true;
      if (inStyle && /^\s{0,2}\/\*/.test(l)) blocks.push(`- ${k + 1} ${l.trim().replace(/^\/\*+\s*=*\s*/, '').replace(/\s*=*\s*\*\/\s*$/, '').replace(/\|/g, '/').slice(0, 100)}`);
      if (/<\/style>/.test(l)) inStyle = false;
    });
    if (blocks.length) o.push(`### ${f}`, '', ...blocks, '');
  }
  return o.join('\n').replace(/\n+$/, '\n');
}

export function indexStale() {
  return !exists(OUT) || rd(OUT) !== build();
}

if (import.meta.url === 'file://' + path.resolve(process.argv[1] || '')) {
  if (process.argv.includes('--check')) {
    if (indexStale()) { console.error('✗ docs/INDEX.md is stale: run node tools/gen-index.mjs and commit it'); process.exit(1); }
    console.log('✓ docs/INDEX.md current');
  } else {
    fs.writeFileSync(OUT, build());
    console.log('✓ wrote ' + OUT + ' (' + Math.round(fs.statSync(OUT).size / 1024) + ' KB)');
  }
}
