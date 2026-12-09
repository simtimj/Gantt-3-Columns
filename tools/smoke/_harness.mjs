// Smoke harness (split out of tools/smoke.mjs 2026-12-06, D3). Shared fixtures + one browser for every suite in
// tools/smoke/<suite>.mjs. Original header: Smoke test (2026-11-04): loads Index.html in headless Chromium with a stubbed google.script.run and
// sample data, then reports page errors. Run: node tools/smoke.mjs [--shot out.png]. Needs playwright
// (preinstalled in Claude cloud sessions). Writes the built page to /tmp, never into the repo.
import fs from 'fs';
import os from 'os';
import path from 'path';
import { createRequire } from 'module';
import { readIndexHtml } from '../index-html.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
// Pacific dates, like Code.gs (2026-11-21: UTC dates broke the phone calendar checks every evening after 4 pm PT).
const laDate = ms => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date(ms));
const today = laDate(Date.now());
const yday = laDate(Date.now() - 864e5);
const line = (t, a = '') => `<div class="check-line" data-level="0"${a}><input type="checkbox"><span class="check-text">${t}</span></div>`;
// Keep In Mind (2026-11-05): old-shape data (Task cards with why + subtasks) that must convert to a free nested list.
const focus = { v: 1, cats: [{ id: 'c1', name: 'Crabbing prep', col: false, projects: [
  { id: 'p1', title: 'Gear', why: 'Before Friday', col: false, tasks: [{ id: 'm-a', t: 'Gloves', d: 0 }, { id: 'm-b', t: 'Bait', d: 1 }] }] }] };
const data = {
  today, inbox: [], cardCats: [], notesSeeds: {}, urgent: [], refPins: [],
  days: [{ date: yday, plan: '',
    // Keep In Mind (2026-11-13): yesterday's per-day section seeds the shared list (styles stripped).
    journal: '<div data-nsec="focus" contenteditable="false">Keep In Mind</div><div><b><u>Trip</u></b></div>' +
      '<div class="check-line" data-level="1" style="margin-left: 24px;"><input type="checkbox"><span class="check-text">Pack <span style="color: rgb(255, 255, 255);">rods</span></span></div>', tasks: line('Renew license', ' data-urg="2"') }, { date: today, journal: '',
    tasks: line('Pay rent', ' data-urg="1"') + line('Walk dog') +
      // Urgent checkmarks (2026-11-04): a finished urgent task (yellow) and one with a subtask.
      '<div class="check-line done" data-level="0" data-urg="2"><input type="checkbox" checked><span class="check-text">Paid bill</span></div>' +
      line('Book trip', ' data-urg="3"') + '<div class="check-line" data-level="1" data-urg="3" style="margin-left: 24px;"><input type="checkbox"><span class="check-text">Pick dates</span></div>' +
      // History modes (2026-11-04): a Morning section with a 50-item Claude group.
      '<div><br></div><div><br></div><div><br></div>' + '<div data-tsec="morning" contenteditable="false">Morning</div><div data-cgrp="Gantt"><b><u>Gantt</u></b></div>' +
      Array.from({ length: 50 }, (_, i) => '<div class="check-line done" data-level="0" data-cid="s-' + i + '" data-dt="09:' + String(i % 60).padStart(2, '0') + '"><input type="checkbox" checked><span class="check-text"><b>*Item ' + i + ' with a fairly long title that has to wrap</b>: details</span></div>').join('') +
      // IT study entry (StudyLog.gs): folded title + its own detail lines.
      '<div class="check-line done" data-level="0" data-study="' + today + ':morning" data-tl="1" data-fold="1" data-at="11:17" data-dt="11:17">' +
      '<input type="checkbox" checked><span class="check-text"><b>IT study</b>: 20 min · 2 answered · 1 ✓ · 0 partial · 1 ✗ · DNS</span></div>' +
      '<div data-level="1" data-study-of="' + today + ':morning" style="margin-left: 24px;">✓ <b>DNS</b>: What is DNS?</div>' +
      '<div data-level="1" data-study-of="' + today + ':morning" style="margin-left: 24px;">✗ <b>NAT</b>: What is NAT?</div>' +
      line('After study'),
    plan: '<div data-title="1" data-tl="1"><b>Next Block</b></div>' + line('Email') }],
  reference: [{ id: 'r1', parentId: '', type: 'item', title: '', content: '<h2>Sample card</h2><p>text</p>', expanded: true, sort: 1 }],
};
// Fast start (2026-11-05): the page loads without imports, then the first sync returns the changed cells to merge in
// (speed plan E 2026-11-23: getSyncState with inbox:true; the imports themselves run on the server's timed trigger).
data.timing = { fast: true, total: 1, steps: {} };
const imported = { build: 'smoke', ref: {}, inbox: [], days: { [today]: { th: 'h-imported', jh: '',
  tasks: data.days[1].tasks + '<div class="check-line" data-level="0" data-at="09:30"><input type="checkbox"><span class="check-text">From import</span></div>' } } };
const stub = `<script>window.google={script:{run:new Proxy({},{get(t,k){let ok=null;const p=new Proxy({},{get(_,m){
  if(m==='withSuccessHandler')return f=>{ok=f;return p;}; if(m==='withFailureHandler'||m==='withUserObject')return()=>p;
  return(...a)=>{(window.__calls=window.__calls||[]).push([m,a]);const ans=(m,a)=>(m==='getWorkspaceData'?${JSON.stringify(data)}:m==='runImports'||m==='getSyncState'?${JSON.stringify(imported)}:m==='getFocus'?${JSON.stringify(focus)}:m==='getKim'?{html:'',h:'k0',fresh:true}:m==='saveKim'?{h:'k1'}:m==='getMainCalendarEvents'?{date:a[0],events:[{id:'e1',calId:'c',start:0,title:'Sample event',allDay:true,done:false}]}:null);return setTimeout(()=>ok&&ok(m==='batchCalls'?a[0].map(c=>({ok:true,r:ans(c[0],c[1])})):ans(m,a)),m==='getWorkspaceData'?(+localStorage.getItem('smokeWsd')||10):10);};}});return p[k];}})}};</script>`;
let html = readIndexHtml()
  .replace("<?!= HtmlService.createHtmlOutputFromFile('WeekdayIcons').getContent() ?>", fs.readFileSync('WeekdayIcons.html', 'utf8'))
  .replace("<?!= HtmlService.createHtmlOutputFromFile('Drafts').getContent() ?>", fs.readFileSync('Drafts.html', 'utf8'))
  // Instant screen (2026-11-21): like the live doGet, the page comes without data and asks getWorkspaceData itself.
  .replace('<?!= initialData ?>', 'null').replace(/<\?= appUrl \?>/g, '#').replace('<?= build ?>', 'smoke')
  .replace('<head>', '<head>' + stub);
const out = path.join(os.tmpdir(), 'gantt-smoke.html');
fs.writeFileSync(out, html);
// SMOKE_ONLY=main,calendar,… runs just those suites (2026-11-08; names = files in tools/smoke/); unset = everything.
const only = part => !process.env.SMOKE_ONLY || process.env.SMOKE_ONLY.split(',').includes(part);
// Browser (2026-12-09, dev speed B): SMOKE_CHROME, else Playwright's own, else any Chromium already on the machine
// (cloud sessions ship a different build than the committed Playwright expects — that used to need SMOKE_CHROME by hand).
function findChrome() {
  const roots = [process.env.PLAYWRIGHT_BROWSERS_PATH, '/opt/pw-browsers', path.join(os.homedir(), '.cache', 'ms-playwright')].filter(Boolean);
  const found = [];
  for (const r of roots) { let ds = []; try { ds = fs.readdirSync(r); } catch (e) { continue; }
    for (const d of ds.filter(x => /^chromium-\d+$/.test(x))) for (const sub of ['chrome-linux64/chrome', 'chrome-linux/chrome', 'chrome-mac/Chromium.app/Contents/MacOS/Chromium', 'chrome-win/chrome.exe']) {
      const f = path.join(r, d, sub); if (fs.existsSync(f)) found.push([Number(d.split('-')[1]), f]); } }
  return found.sort((a, z) => z[0] - a[0]).map(x => x[1])[0] || '';
}
async function launch() {
  if (process.env.SMOKE_CHROME) return chromium.launch({ executablePath: process.env.SMOKE_CHROME });
  try { return await chromium.launch(); } catch (e) { const f = findChrome(); if (!f) throw e; return chromium.launch({ executablePath: f }); }
}
const b = await launch();
export { fs, os, path, require, chromium, readIndexHtml, laDate, today, yday, line, focus, data, imported, stub, html, out, only, b };
// D10 (2026-12-08): SMOKE_VIEW=desktop|phone runs one viewport (iterating / CI split); unset = both.
export const view = l => process.env.SMOKE_VIEW ? l.filter(([n]) => n === process.env.SMOKE_VIEW) : l;
