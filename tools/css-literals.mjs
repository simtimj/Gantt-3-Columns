// CSS literal counter (2026-12-09, SPARE_USAGE_BACKLOG D14 design tokens). Lists literal values repeated across the
// page's <style> blocks (colors, radii, gaps, font sizes) with counts and the parts they sit in, so tokens are picked
// from data. Walks the parts in page order (a <style> may open in one part and close in the next).
//   node tools/css-literals.mjs                 → top repeated literals per kind
//   node tools/css-literals.mjs --kind color    → one kind (color | radius | space | font)
//   node tools/css-literals.mjs --value '#4a90d9' → every line using that literal
//   node tools/css-literals.mjs --guard        → token guard (check.mjs runs it): fails on a literal a --g-* token covers
import fs from 'fs';
import path from 'path';
import { INDEX_PARTS } from './index-html.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const only = arg('--kind'), find = arg('--value'), top = +arg('--top', 25);
const files = ['Index', ...INDEX_PARTS, 'WeekdayIcons'].map(n => n + '.html').filter(f => fs.existsSync(f));

// Collect CSS text per file, tracking an open <style> across file boundaries.
const css = []; // { file, line, text }
let open = false;
const main = import.meta.url === 'file://' + path.resolve(process.argv[1] || '');
for (const f of files) {
  const lines = fs.readFileSync(f, 'utf8').split('\n');
  lines.forEach((l, i) => {
    let rest = l, text = '';
    while (rest.length) {
      if (open === 'style') { const c = rest.search(/<\/style>/i); if (c < 0) { text += rest; rest = ''; } else { text += rest.slice(0, c); rest = rest.slice(c + 8); open = false; } }
      else if (open === 'script') { const c = rest.search(/<\/script>/i); if (c < 0) rest = ''; else { rest = rest.slice(c + 9); open = false; } } // '<style' inside JS strings is not CSS
      else { const o = rest.search(/<(style|script)(\s[^>]*)?>/i); if (o < 0) rest = ''; else { open = /^<style/i.test(rest.slice(o)) ? 'style' : 'script'; rest = rest.slice(o).replace(/^<\w+[^>]*>/, ''); } }
    }
    if (text.trim()) css.push({ file: f, line: i + 1, text });
  });
}

const KINDS = {
  color: { props: /^(color|background(-color)?|border(-(top|right|bottom|left))?(-color)?|outline(-color)?|fill|stroke|box-shadow|caret-color|accent-color|--[\w-]+)$/,
    re: /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/g },
  radius: { props: /^border(-(top|bottom)-(left|right))?-radius$/, re: /^.*$/ },
  space: { props: /^(gap|row-gap|column-gap|padding(-(top|right|bottom|left))?|margin(-(top|right|bottom|left))?)$/, re: /^.*$/ },
  font: { props: /^font-size$/, re: /^.*$/ },
};
const counts = {}; for (const k in KINDS) counts[k] = new Map();
const decl = /([\w-]+)\s*:\s*([^;{}]+?)\s*(?=;|}|$)/g;
for (const { file, line, text } of css) {
  for (const m of text.matchAll(decl)) {
    const prop = m[1].toLowerCase(), val = m[2].replace(/\s*!important\s*$/, '').trim();
    if (/^var\(/.test(val) && !/,/.test(val)) continue;
    for (const [k, { props, re }] of Object.entries(KINDS)) {
      if (!props.test(prop)) continue;
      if (k === 'color' ? false : /--/.test(prop)) continue;
      const hits = k === 'color' ? (val.match(re) || []).map(s => s.replace(/\s+/g, '').toLowerCase()) : [val];
      for (const h of hits) {
        if (find && h !== find.toLowerCase().replace(/\s+/g, '')) continue;
        if (find) console.log(`${file}:${line}  ${prop}: ${val}`);
        const e = counts[k].get(h) || { n: 0, files: new Set(), props: new Set() };
        e.n++; e.files.add(file.replace(/^Index_?|\.html$/g, '') || 'Index'); e.props.add(prop); counts[k].set(h, e);
      }
    }
  }
}
// D14 token guard (2026-12-09): the --g-* tokens (Index_Css.html top) replaced these literals; new CSS must use the
// token, so the old "same value typed 70 times" drift can't come back. Odd values (5px radius, 15px text…) stay allowed.
// Fix a hit by using the token named in the message; a deliberately different look = a different value or a new token.
export function tokenGuard() {
  const RAD = { '3px': 'radius-xs', '4px': 'radius-sm', '6px': 'radius', '8px': 'radius-lg', '10px': 'radius-xl', '999px': 'pill' };
  const GAP = { '2px': 'gap-1', '4px': 'gap-2', '6px': 'gap-3', '8px': 'gap-4', '12px': 'gap-5' };
  const FS = { '10px': 'fs-xs', '11px': 'fs-sm', '12px': 'fs', '13px': 'fs-md', '14px': 'fs-lg', '16px': 'fs-xl' };
  const PAL = { '#1a73e8': 'blue', '#8ab4f8': 'blue-dk', '#202124': 'grey-900', '#3c4043': 'grey-800', '#5f6368': 'grey-700', '#9aa0a6': 'grey-500',
    '#dadce0': 'grey-300', '#f1f3f4': 'grey-100', '#ea4335': 'red', '#c5221f': 'red-dk', '#888': 'text-dim / line-dim' };
  const URG = { '#e5484d': 'urg-1', '#f0b000': 'urg-2', '#3b82f6': 'urg-3', '#8a8f98': 'urg-0' };
  const hits = [];
  for (const { file, line, text } of css) for (const m of text.matchAll(decl)) {
    const prop = m[1].toLowerCase(), val = m[2].replace(/\s*!important\s*$/, '').trim();
    if (prop.startsWith('--g-')) continue; // the token definitions themselves
    let t = null;
    if (/^border(-(top|bottom)-(left|right))?-radius$/.test(prop)) t = RAD[val];
    else if (/^(row-|column-)?gap$/.test(prop)) t = GAP[val];
    else if (prop === 'font-size') t = FS[val];
    else if (KINDS.color.props.test(prop)) {
      const hx = (val.match(/#[0-9a-fA-F]{3,8}\b/g) || []).map(h => h.toLowerCase());
      const p = hx.find(h => PAL[h]); if (p && prop !== "--accent") t = PAL[p]; // --accent = the Options accent default, kept literal
      const u = hx.find(h => URG[h]); if (!t && u && /^--(urg|ce-u)$/.test(prop)) t = URG[u];
    }
    if (t) hits.push(`${file}:${line}  ${prop}: ${val}  → var(--g-${t.split(' / ')[0]})`);
  }
  if (hits.length) console.error('✗ CSS literal where a design token exists (D14; tokens at the top of Index_Css.html — generated parts: edit src/):\n  ' + hits.slice(0, 15).join('\n  ') + (hits.length > 15 ? `\n  … ${hits.length - 15} more` : ''));
  else console.log('✓ CSS design tokens: no covered literal typed by hand');
  return hits.length;
}
if (main && process.argv.includes('--guard')) process.exit(tokenGuard() ? 1 : 0);

if (main && !find) for (const k of Object.keys(KINDS)) {
  if (only && k !== only) continue;
  const rows = [...counts[k]].filter(([, e]) => e.n > 1).sort((a, b) => b[1].n - a[1].n).slice(0, top);
  console.log(`\n## ${k} (${counts[k].size} distinct, top ${rows.length} repeated)`);
  for (const [v, e] of rows) console.log(String(e.n).padStart(4) + '  ' + v.padEnd(28) + ' ' + [...e.files].slice(0, 6).join(',') + (e.files.size > 6 ? ` +${e.files.size - 6}` : '') + '  [' + [...e.props].slice(0, 3).join(',') + ']');
}
