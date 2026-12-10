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
// Settle (2026-12-10, dev speed: fixed sleeps → wait-for-condition). A fixed sleep of N ms really means "let
// everything the page would do in the next N ms happen". settleInit (an init script, added AFTER pg.clock.install so it
// wraps the clock's timers) tracks the page's pending setTimeout / requestAnimationFrame callbacks, running CSS
// animations, idle callbacks, fetch / XHR, IndexedDB transactions, DOM mutations and scrolls; __settle(N) resolves as soon as nothing is due inside the N ms window and the
// DOM has been quiet for a moment, and never later than N ms (the old sleep = the timeout, so it is never slower).
// Intervals are background loops (sync, timers, clocks) and don't count. Keep fixed sleeps where the app reads the
// clock itself between inputs (gesture speed, double-tap gaps, coast guards, press-and-hold between touchStart / mouse.down
// and the release): those are timestamps, not timers.
// SETTLE_OFF=1 = the old fixed sleeps (to compare). SETTLE_LOG=1 prints, per run, the sleeps that ran to their full length and what kept them busy.
export const settleInit = off => {
  if (window.__settle) return;
  if (off) { window.__settle = ms => new Promise(r => setTimeout(r, ms)); return; } // SETTLE_OFF=1: the old fixed sleeps (A/B)
  const st = window.setTimeout, ct = window.clearTimeout, raf = window.requestAnimationFrame, caf = window.cancelAnimationFrame;
  const now = () => performance.now(), T = new Map(), R = new Map(); let last = 0;
  const mySt = function (fn, d, ...a) { let id; const due = now() + (+d || 0), src = String(fn).slice(0, 80);
    id = st.call(window, function () { T.delete(id); return typeof fn === 'function' ? fn.apply(this, arguments) : (0, eval)(String(fn)); }, d, ...a);
    T.set(id, [due, src]); return id; };
  window.setTimeout = mySt;
  window.clearTimeout = id => { T.delete(id); return ct.call(window, id); };
  window.requestAnimationFrame = fn => { let id; id = raf.call(window, ts => { R.delete(id); fn(ts); }); R.set(id, String(fn).slice(0, 80)); return id; };
  window.cancelAnimationFrame = id => { R.delete(id); return caf.call(window, id); };
  const I = new Map(), ric = window.requestIdleCallback, cic = window.cancelIdleCallback; // idle callbacks are pending work too
  if (ric) { window.requestIdleCallback = (fn, o) => { let id; id = ric.call(window, dl => { I.delete(id); return fn(dl); }, o); I.set(id, String(fn).slice(0, 80)); return id; };
    window.cancelIdleCallback = id => { I.delete(id); return cic.call(window, id); }; }
  // Requests and IndexedDB transactions in flight are pending work too (PWA suites: Firestore stand-ins, device copies).
  let net = 0, idb = 0; const end1 = (k) => { let d = false; return () => { if (d) return; d = true; if (k === 'n') net--; else idb--; last = now(); }; };
  if (window.fetch) { const of = window.fetch; window.fetch = function (...a) { net++; const f = end1('n'); try { const p = of.apply(this, a); p.then(f, f); return p; } catch (e) { f(); throw e; } }; }
  if (window.XMLHttpRequest) { const os = XMLHttpRequest.prototype.send; XMLHttpRequest.prototype.send = function (...a) { net++; const f = end1('n'); this.addEventListener('loadend', f, { once: true }); try { return os.apply(this, a); } catch (e) { f(); throw e; } }; }
  if (window.IDBDatabase) { const ot = IDBDatabase.prototype.transaction; IDBDatabase.prototype.transaction = function (...a) { const tx = ot.apply(this, a); idb++; const f = end1('i');
      tx.addEventListener('complete', f, { once: true }); tx.addEventListener('abort', f, { once: true }); return tx; }; }
  if (window.indexedDB) { const oo = indexedDB.open.bind(indexedDB); try { indexedDB.open = (...a) => { const r = oo(...a); idb++; const f = end1('i');
      r.addEventListener('success', f, { once: true }); r.addEventListener('error', f, { once: true }); r.addEventListener('blocked', f, { once: true }); return r; }; } catch (e) {} }
  const touch = () => { last = now(); };
  addEventListener('scroll', touch, true);
  const mo = new MutationObserver(touch);
  const go = () => mo.observe(document, { subtree: true, childList: true, attributes: true, characterData: true });
  if (document.documentElement) go(); else document.addEventListener('DOMContentLoaded', go);
  window.__settlePending = () => [...[...T.values()].map(([d, s]) => Math.round(d - now()) + ' ' + s), ...[...R.values()].map(s => 'raf ' + s)];
  // Clock mode: fast-forward the page's fake clock (pg.clock.install) through the window, so the app's own timers
  // (flash lines, debounces, coast guards) fire at once, then a real idle wait for what the timers started (replies, rendering, CSS) — only overdue or very short (≤ 50 ms: replies) timers count then.
  window.__settleIdle = ms => idle(ms); // real-time idle only, for paths that don't follow the fake clock
  window.__settle = async ms => { if (window.__runFor && ms >= 100) { await window.__runFor(ms); return idle(ms, Math.min(ms, 50)); } return idle(ms); };
  const idle = (ms, horizon = ms) => new Promise(res => {
    const t0 = now(), end = t0 + ms, tEnd = t0 + horizon;
    if (window.setTimeout !== mySt) return st.call(window, () => res(false), ms); // tracker replaced: plain sleep
    const busy = n => { const why = [];
      for (const [due, src] of T.values()) if (due <= tEnd) why.push('timeout ' + src);
      for (const src of R.values()) why.push('raf ' + src);
      for (const src of I.values()) why.push('idlecb ' + src);
      if (net > 0) why.push('net ' + net); if (idb > 0) why.push('idb ' + idb);
      for (const a of document.getAnimations()) if (a.playState === 'running') { const c = a.effect && a.effect.getComputedTiming(); if (c && isFinite(c.endTime)) why.push('anim ' + (a.animationName || a.transitionProperty || '')); }
      if (n - last < 50) why.push('dom/scroll');
      return why; };
    const tick = () => { const n = now(), why = busy(n);
      if (!why.length && n - t0 >= 30) { if (window.__settleLog) console.log('settle-ok ' + ms + ' ' + Math.round(n - t0)); return res(true); }
      if (n >= end) { if (window.__settleLog) console.log('settle-full ' + ms + ' ' + why.slice(0, 3).join(' | ')); return res(false); }
      st.call(window, tick, Math.max(0, Math.min(10, end - n))); };
    st.call(window, tick, 0);
  });
};
// Node side: await addSettle(pg) after pg.clock.install; then settle(pg, N) instead of pg.waitForTimeout(N).
// SETTLE_MODE=idle: real-time idle wait only (no fast-forward).
export const addSettle = async pg => { await pg.addInitScript(settleInit, !!process.env.SETTLE_OFF);
  if (!process.env.SETTLE_OFF && process.env.SETTLE_MODE !== 'idle') await pg.exposeFunction('__runFor', ms => pg.clock.runFor(ms)); };
const logged = new WeakSet(), stats = { ok: 0, full: 0, saved: 0, why: {} };
export const settleLog = () => { if (!process.env.SETTLE_LOG) return; const top = Object.entries(stats.why).sort((a, z) => z[1] - a[1]).slice(0, 25);
  console.log(`settle: ${stats.ok} idle early, ${stats.full} full length, ~${Math.round(stats.saved / 1000)} s saved`); for (const [k, v] of top) console.log('  ' + v + ' ms  ' + k); };
const watch = pg => { if (!process.env.SETTLE_LOG || logged.has(pg)) return; logged.add(pg);
  pg.addInitScript(() => { window.__settleLog = 1; }); pg.evaluate(() => { window.__settleLog = 1; }).catch(() => {});
  pg.on('console', m => { const t = m.text(), a = t.match(/^settle-(ok|full) (\d+) (.*)$/); if (!a) return;
    if (process.env.SETTLE_LOG === '2') console.log('  ' + t.slice(0, 160)); if (a[1] === 'ok') { stats.ok++; stats.saved += +a[2] - +a[3]; } else { stats.full++; const k = a[3].replace(/\s+/g, ' ').slice(0, 140); stats.why[k] = (stats.why[k] || 0) + +a[2]; } }); };
export const settle = async (pg, ms) => { watch(pg); const t0 = Date.now();
  // A page mid-navigation / closing can't evaluate: fall back to the rest of the old sleep.
  try { await pg.evaluate(m => window.__settle ? window.__settle(m) : new Promise(r => setTimeout(r, m)), ms); }
  catch (e) { const left = ms - (Date.now() - t0); if (left > 0 && !pg.isClosed()) await pg.waitForTimeout(left); } };
// Context-wide (suites with several pages): await settleCtx(ctx) right after b.newContext(...) = real-time idle waits.
// fastClock(pg) right after ctx.newPage() (before goto) instead = fake clock (ticking) + fast-forward, like the calendar.
// Order matters: the clock goes in first, then settle wraps the clock's timers (the other way round they loop).
const fastCtx = new WeakSet();
export const settleCtx = ctx => ctx.addInitScript(settleInit, !!process.env.SETTLE_OFF);
export const fastClock = async pg => { const ctx = pg.context();
  if (process.env.SETTLE_OFF || process.env.SETTLE_MODE === 'idle') { if (!fastCtx.has(ctx)) { fastCtx.add(ctx); await settleCtx(ctx); } return; }
  if (!fastCtx.has(ctx)) { fastCtx.add(ctx); await pg.clock.install({ time: new Date() }); await ctx.addInitScript(settleInit, false); }
  await pg.exposeFunction('__runFor', ms => pg.clock.runFor(ms)); };
