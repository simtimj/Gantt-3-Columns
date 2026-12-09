// Dead-CSS finder (2026-12-09, SPARE_USAGE_BACKLOG D20). Loads the css-snap page (tools/css-page.mjs) in dark + light,
// desktop + phone, in the css-snap states (main / Tracks sample / full calendar day + week) plus an "explore" pass that
// clicks through tabs, buttons, menus and an event card, and records which CSS rules Chrome ever matched (CDP
// CSS.startRuleUsageTracking) and which selectors of each rule ever matched an element (querySelectorAll, with
// :hover / :focus / ::before … stripped).
//   node tools/css-coverage.mjs [--out /tmp/css-coverage.json] [--reuse]   (~4 min; --reuse = re-report the last tour)
// Report: every static rule (found in a source file) that never applied, grouped by file, with a verdict:
//   dead   = no selector ever matched AND a class / id / data-attr it names appears nowhere outside CSS (nothing can make it match)
//   unseen = never matched, but every name it uses is set somewhere (JS toggle, state the tour can't reach) → keep
//   part   = rule applied, but some selectors in its list never matched and name something nothing sets → trim the list
// Rules inside @media print / offline / hover-only blocks the views can't reach show as unseen, never dead, unless a name is missing.
import fs from 'fs';
import path from 'path';
import { SRC_PARTS, srcFiles } from './parts.mjs';

const oi = process.argv.indexOf('--out'), outFile = oi > 0 ? process.argv[oi + 1] : '/tmp/css-coverage.json';
const reuse = process.argv.includes('--reuse');
const { b, VIEWS, STATES, openPage, readIndexHtml } = reuse ? await import('./index-html.mjs') : await import('./css-page.mjs'); // --reuse: no browser

// ---- CSS text → rules (selector start offset, end offset, selector list, at-rule context) ----
function parseRules(t) {
  const rules = []; let i = 0;
  const skipWs = () => { for (;;) { while (i < t.length && /\s/.test(t[i])) i++; if (t.startsWith('/*', i)) { const e = t.indexOf('*/', i + 2); i = e < 0 ? t.length : e + 2; } else break; } };
  const block = (end) => { // i is just past '{'; returns index past matching '}'
    let d = 1;
    while (i < t.length && d) { const c = t[i];
      if (t.startsWith('/*', i)) { const e = t.indexOf('*/', i + 2); i = e < 0 ? t.length : e + 2; continue; }
      if (c === '"' || c === "'") { i++; while (i < t.length && t[i] !== c) { if (t[i] === '\\') i++; i++; } i++; continue; }
      if (c === '{') d++; else if (c === '}') d--; i++; }
    return i;
  };
  const list = (ctx, stop) => {
    for (;;) { skipWs(); if (i >= t.length || t[i] === '}') { if (t[i] === '}') i++; return; }
      const s = i; let p = i;
      while (p < t.length && t[p] !== '{' && t[p] !== ';' && t[p] !== '}') { if (t[p] === '"' || t[p] === "'") { const q = t[p]; p++; while (p < t.length && t[p] !== q) { if (t[p] === '\\') p++; p++; } } p++; }
      const pre = t.slice(s, p).trim();
      if (t[p] === ';') { i = p + 1; continue; } // @import / @charset
      if (t[p] !== '{') { i = p + 1; continue; }
      i = p + 1;
      if (/^@(media|supports|layer|container)\b/i.test(pre)) { list(ctx.concat(pre)); continue; }
      const e = block();
      if (pre.startsWith('@')) continue; // @keyframes / @font-face / @page: kept as a whole
      rules.push({ start: s, end: e, sel: splitSel(pre), ctx });
    }
  };
  list([]);
  return rules;
}
function splitSel(s) { const out = []; let d = 0, q = '', cur = '';
  for (const c of s) { if (q) { cur += c; if (c === q) q = ''; continue; } if (c === '"' || c === "'") { q = c; cur += c; continue; }
    if (c === '(' || c === '[') d++; if (c === ')' || c === ']') d--; if (c === ',' && !d) { out.push(cur.trim()); cur = ''; continue; } cur += c; }
  if (cur.trim()) out.push(cur.trim()); return out; }

// Selector → what querySelectorAll can test now (dynamic pseudo-classes / pseudo-elements dropped).
const strip = s => s.replace(/::?(before|after|placeholder|selection|marker|first-line|first-letter|backdrop|file-selector-button|-webkit-[\w-]+|-moz-[\w-]+)(\([^)]*\))?/g, '')
  .replace(/:(hover|focus|focus-visible|focus-within|active|visited|link|target|autofill|-webkit-autofill)\b/g, '').trim() || '*';

// Names a selector depends on: .class, #id, [data-x] / [attr] (attribute names other than common HTML ones).
const HTML_ATTRS = new Set(['type', 'href', 'title', 'disabled', 'checked', 'open', 'hidden', 'contenteditable', 'aria-expanded', 'aria-hidden', 'aria-pressed', 'aria-selected', 'aria-label', 'role', 'style', 'class', 'id', 'draggable', 'readonly', 'placeholder', 'value', 'name', 'selected', 'multiple', 'src', 'alt', 'for', 'tabindex', 'lang', 'dir', 'inputmode', 'spellcheck']);
function names(sel) {
  const n = [];
  // names inside :is() / :where() / :not() / :has() are alternatives or negations, not required → left out
  let noStr = sel.replace(/"[^"]*"|'[^']*'/g, '""'); for (let k = 0; k < 5; k++) noStr = noStr.replace(/:(is|where|not|has|matches|-webkit-any)\([^()]*\)/g, '');
  for (const m of noStr.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)) n.push(m[1]);
  for (const m of noStr.matchAll(/#(-?[_a-zA-Z][\w-]*)/g)) n.push(m[1]);
  for (const m of noStr.matchAll(/\[\s*([\w-]+)/g)) if (!HTML_ATTRS.has(m[1])) n.push(m[1]);
  return [...new Set(n)];
}

// Everything that isn't CSS: page markup + scripts (style blocks removed), server code, PWA shim, watch / tracker pages.
const page = readIndexHtml().replace(/<style[^>]*>[\s\S]*?<\/style>/g, ' ');
const extra = ['WeekdayIcons.html', 'Drafts.html', ...fs.readdirSync('.').filter(f => /\.(gs|js)$/.test(f)), ...walk('tools/pwa'), ...walk('watch'), ...walk('tracker'), ...walk('functions', /node_modules/)]
  .filter(f => /\.(gs|js|mjs|html|txt)$/.test(f) && fs.existsSync(f)).map(f => fs.readFileSync(f, 'utf8').replace(/<style[^>]*>[\s\S]*?<\/style>/g, ' '));
function walk(d, skip) { if (!fs.existsSync(d)) return []; return fs.readdirSync(d, { withFileTypes: true }).flatMap(e => { const p = path.join(d, e.name); if (skip && skip.test(p)) return []; return e.isDirectory() ? walk(p, skip) : [p]; }); }
const code = [page, ...extra].join('\n'); // comments stay in: stripping them across HTML + JS ate real markup (a '/*' in a script ran on), so a name only in a comment counts as set
const present = new Map();
const isSet = nm => { if (present.has(nm)) return present.get(nm);
  // whole word, or built from a prefix ('cp-tm-' + x, `kim-${k}`): a prefix string ending in '-' / '_' that the name starts with
  let ok = new RegExp('(^|[^\\w-])' + nm.replace(/[-]/g, '\\-') + '(?![\\w-])').test(code);
  if (!ok && /^fc-/.test(nm)) ok = true; // FullCalendar's own classes (library code, not in the repo)
  // prefix cut at each '-' / '_' and before trailing digits ('u' + n, 'dow-' + d); a 1–2 letter prefix only before digits
  if (!ok) { const cuts = [...nm.matchAll(/[-_]/g)].map(m => m.index + 1); const dg = nm.search(/\d+$/); if (dg > 0) cuts.push(dg);
    for (const k of [...new Set(cuts)].sort((x, y) => y - x)) { const pre = nm.slice(0, k); if (pre.length < 3 && k !== dg) continue;
      if (new RegExp("[\\s'\"`]" + pre.replace(/-/g, '\\-') + "(['\"`]\\s*\\+|\\$\\{)").test(code)) { ok = true; break; } } }
  if (!ok && nm.startsWith('data-')) ok = new RegExp('dataset\\.' + nm.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase()) + '\\b').test(code);
  present.set(nm, ok); return ok; };

// Source files that hold CSS (generated parts → their src files, the rest as they are).
const gen = new Map(SRC_PARTS.map(([p, d]) => [p, d]));
const cssFiles = fs.readdirSync('.').filter(f => /^Index.*\.html$|^WeekdayIcons\.html$/.test(f)).flatMap(f => gen.has(f) ? srcFiles(gen.get(f)) : [f]);
const srcText = new Map(cssFiles.map(f => [f, fs.readFileSync(f, 'utf8')]));
const locate = raw => { for (const [f, t] of srcText) { const k = t.indexOf(raw); if (k >= 0) return { file: f, line: t.slice(0, k).split('\n').length, dup: t.indexOf(raw, k + 1) >= 0 }; } return null; };

// ---- run ----
const sheetRules = new Map(); // sheetKey → { text, rules, used:Set(start), selHit:Set(ruleIdx|selIdx) }
const keyOf = t => t.length + ':' + t.slice(0, 120);
async function track(theme, view, act, label) {
  let cdp; const ids = new Map();
  const { ctx, pg } = await openPage(theme, view, { before: async p => { cdp = await p.context().newCDPSession(p); cdp.on('CSS.styleSheetAdded', e => ids.set(e.header.styleSheetId, e.header)); await cdp.send('DOM.enable'); await cdp.send('CSS.enable'); await cdp.send('CSS.startRuleUsageTracking'); } });
  const texts = new Map(); // styleSheetId → entry
  const entryFor = async id => { if (texts.has(id)) return texts.get(id); const h = ids.get(id); let en = null;
    if (h && h.isInline && h.length > 0 && /gantt-css-snap/.test(h.sourceURL)) { const { text } = await cdp.send('CSS.getStyleSheetText', { styleSheetId: id }); const k = keyOf(text);
      if (!sheetRules.has(k)) sheetRules.set(k, { text, rules: parseRules(text), used: new Set(), selHit: new Set() }); en = sheetRules.get(k); }
    texts.set(id, en); return en; };
  const probe = async () => { // per-selector: which selectors match something right now
    for (const id of ids.keys()) { const en = await entryFor(id); if (!en) continue;
      const tests = []; en.rules.forEach((r, ri) => r.sel.forEach((s, si) => { if (!en.selHit.has(ri + '|' + si)) tests.push([ri + '|' + si, strip(s)]); }));
      const hit = await pg.evaluate(ts => ts.filter(([, s]) => { try { return !!document.querySelector(s); } catch (e) { return true; } }).map(([k]) => k), tests).catch(() => []);
      hit.forEach(k => en.selHit.add(k)); } };
  try { await act(pg, probe); await pg.waitForTimeout(800); await probe(); } catch (e) { console.log('  (' + label + ': ' + String(e.message).split('\n')[0] + ')'); }
  const { ruleUsage } = await cdp.send('CSS.stopRuleUsageTracking');
  for (const u of ruleUsage) { if (!u.used) continue; const en = await entryFor(u.styleSheetId); if (!en) continue;
    const r = en.rules.find(r => u.startOffset >= r.start && u.startOffset < r.end); if (r) en.used.add(r.start); }
  await ctx.close();
}

// Explore: click every visible tab / button / summary in turn (reloading nothing; stub data only), probing every few clicks.
const explore = scope => async (pg, probe) => {
  if (scope === 'full') await pg.evaluate(() => { try { window.fwCalendar.openFull(true); } catch (e) {} });
  await pg.waitForTimeout(800); await probe();
  const sels = ['[data-bl-tab]', '[data-ctab]', '[data-tm]', '[data-sw]', '[data-plan-act]', 'summary', '[aria-expanded]', '.fc-event', 'button', '[role=tab]', '[role=button]'];
  const seen = new Set();
  for (let round = 0; round < 3; round++) {
    const n = await pg.evaluate(sels => { let k = 0; document.querySelectorAll(sels.join(',')).forEach(el => { if (!el.dataset.cov) el.dataset.cov = 'c' + (window.__covN = (window.__covN || 0) + 1); k++; }); return k; }, sels);
    const list = await pg.evaluate(() => [...document.querySelectorAll('[data-cov]')].filter(el => { const r = el.getBoundingClientRect(); return r.width && r.height; }).map(el => el.dataset.cov));
    let clicks = 0;
    for (const c of list) { if (seen.has(c)) continue; seen.add(c);
      await pg.evaluate(c => { const el = document.querySelector('[data-cov="' + c + '"]'); if (el && el.isConnected && !/del|remove|clear|reset|logout|sign/i.test((el.textContent || '') + Object.keys(el.dataset).join(' '))) try { el.click(); } catch (e) {} }, c).catch(() => {});
      await pg.waitForTimeout(60); if (++clicks % 15 === 0) await probe();
      if (!pg.url().includes('gantt-css-snap')) return; }
    await probe(); if (!clicks) break;
  }
  // long-press / context menu on a task card and a calendar event
  for (const s of ['.check-line .check-text', '.fc-event']) await pg.evaluate(s => { const el = document.querySelector(s); if (el) el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })); }, s).catch(() => {});
  await pg.waitForTimeout(400); await probe();
};

// --reuse: report again from the last run's raw data (after changing the grep rules), no browser tour.
const rawFile = outFile.replace(/\.json$/, '') + '-raw.json';
if (reuse) for (const [k, v] of JSON.parse(fs.readFileSync(rawFile, 'utf8'))) sheetRules.set(k, { ...v, used: new Set(v.used), selHit: new Set(v.selHit) });
const t0 = Date.now();
if (!reuse) for (const theme of ['dark', 'light']) for (const [vn, view] of VIEWS) {
  for (const [sn, act] of Object.entries(STATES)) await track(theme, view, act, theme + '-' + vn + '-' + sn);
  for (const sc of ['main', 'full']) await track(theme, view, explore(sc), theme + '-' + vn + '-explore-' + sc);
  console.log('· ' + theme + ' ' + vn + ' done (' + Math.round((Date.now() - t0) / 1000) + ' s)');
}
if (!reuse) await b.close();
if (!reuse) fs.writeFileSync(rawFile, JSON.stringify([...sheetRules].map(([k, v]) => [k, { ...v, used: [...v.used], selHit: [...v.selHit] }])));

// ---- report ----
const report = []; let unmapped = 0;
for (const en of sheetRules.values()) en.rules.forEach((r, ri) => {
  const raw = en.text.slice(r.start, r.end), used = en.used.has(r.start);
  const sels = r.sel.map((s, si) => ({ s, hit: en.selHit.has(ri + '|' + si), missing: names(s).filter(n => !isSet(n)) }));
  const anyHit = used || sels.some(x => x.hit);
  let verdict = null;
  if (!anyHit) verdict = sels.every(x => x.missing.length) ? 'dead' : 'unseen';
  else if (sels.some(x => !x.hit && x.missing.length) && sels.length > 1) verdict = 'part';
  if (!verdict) return;
  const loc = locate(raw); if (!loc) { unmapped++; return; }
  report.push({ verdict, ...loc, bytes: raw.length, ctx: r.ctx, raw, deadSel: sels.filter(x => !x.hit && x.missing.length).map(x => x.s + '  [' + x.missing.join(' ') + ']') });
});
fs.writeFileSync(outFile, JSON.stringify(report, null, 1));
const sum = v => { const r = report.filter(x => x.verdict === v); return r.length + ' rules, ' + (r.reduce((a, x) => a + x.bytes, 0) / 1024).toFixed(1) + ' KB'; };
const total = [...sheetRules.values()].reduce((a, en) => a + en.rules.length, 0);
console.log(`✓ ${total} rules in ${sheetRules.size} style blocks · dead ${sum('dead')} · part ${sum('part')} · unseen ${sum('unseen')} · (${unmapped} not in a source file)`);
const byFile = {}; for (const x of report.filter(x => x.verdict === 'dead')) byFile[x.file] = (byFile[x.file] || 0) + x.bytes;
console.log('dead by file: ' + Object.entries(byFile).sort((a, b) => b[1] - a[1]).map(([f, n]) => f + ' ' + (n / 1024).toFixed(1) + ' KB').join(' · '));
console.log('→ ' + outFile);
