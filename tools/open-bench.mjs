// Cold-open benchmark (2026-12-29, notes "Faster open, round 3"): opens a built PWA on a throttled phone viewport with
// made-up device data (calendar, Tracks, Backlog, days, Reference) and prints when the page is ready (dcl), the full
// calendar is up (full) and the cover lifts (shown), in ms. Compare two builds, same machine, back to back.
//   npm i --prefix /tmp/fc-smoke fullcalendar@6.1.15 @fullcalendar/luxon3@6.1.15 luxon@3.4.4
//   node tools/build-pwa.mjs /tmp/pwa && node tools/open-bench.mjs /tmp/pwa 5 [--log]
// Env: RATE=4 (CPU slowdown) · TIMER=1 (a timer is running) · SHOT=x.png (at the reveal, + x-3s.png) · PROF=x.json (CPU
// profile) · FC_DIR · SMOKE_CHROME. --log = long tasks + every change in the calendar that can delay the reveal.
import fs from 'fs'; import http from 'http'; import path from 'path'; import { createRequire } from 'module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const dist = path.resolve(process.argv[2]), N = +(process.argv[3] || 5), LOG = process.argv.includes('--log'), RATE = +(process.env.RATE || 4);
const FC = (process.env.FC_DIR || '/tmp/fc-smoke/node_modules') + '/';
const lib = u => /luxon@3/.test(u) ? FC + 'luxon/build/global/luxon.min.js' : /@fullcalendar\/luxon3/.test(u) ? FC + '@fullcalendar/luxon3/index.global.min.js' : FC + 'fullcalendar/index.global.min.js';
const la = ms => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date(ms)), today = la(Date.now());
const addD = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const line = (t, l = 0, done) => `<div class="check-line${done ? ' done' : ''}" data-level="${l}"${l ? ' style="margin-left: 24px;"' : ''}><input type="checkbox"${done ? ' checked' : ''}><span class="check-text">${t}</span></div>`;
const evs = []; for (let d = -14; d < 21; d++) { const day = addD(today, d);
  for (let i = 0; i < 14; i++) { const h = 7 + i, p = n => String(n).padStart(2, '0'); evs.push({ id: `e${d}_${i}@g|1`, eventId: `e${d}_${i}@g`, startMs: Date.parse(day + 'T' + p(h) + ':00:00-08:00'), calId: i % 3 ? 'main' : 'rep', cal: i % 3 ? 'Main' : 'Repeat Tasks', title: i % 4 ? 'Event number ' + i : 'Dishes, laundry, trash, mail', allDay: false, start: day + 'T' + p(h) + ':00:00-08:00', end: day + 'T' + p(h) + ':45:00-08:00', color: '#de583d', colorId: '11', done: d < 0, editable: true, recurring: i % 3 === 0, urg: '1' }); }
  for (let i = 0; i < 10; i++) evs.push({ id: `a${d}_${i}@g|1`, eventId: `a${d}_${i}@g`, startMs: Date.parse(day + 'T08:00:00Z'), calId: 'main', cal: 'Main', title: 'All day task ' + i, allDay: true, start: day, end: addD(day, 1), color: '#7577c4', colorId: '9', done: i > 6, editable: true, recurring: false, urg: String(1 + i % 3), ord: i }); }
const days = {}; for (let d = -14; d < 21; d++) days[addD(today, d)] = Date.now() - (process.env.STALE === '0' ? 0 : 3600e3);
let kim = ''; for (let t = 0; t < 14; t++) { kim += `<div data-title="1" data-tl="1"><b>Track ${t}</b></div>`; for (let i = 0; i < 14; i++) kim += line('Track item ' + t + '.' + i + ' with some words in it', i % 3 ? 1 : 0, i % 7 === 6); }
const data = { today, inbox: [], cardCats: [], notesSeeds: {}, urgent: [], refPins: [], timing: { fast: true, total: 1, steps: {} },
  days: Array.from({ length: 11 }, (_, k) => ({ date: addD(today, k - 7), plan: '', journal: line('Note ' + k), tasks: Array.from({ length: 30 }, (_, i) => line('Task ' + k + '.' + i, i % 3 ? 1 : 0, i % 2)).join('') })),
  reference: Array.from({ length: 35 }, (_, i) => ({ id: 'r' + i, parentId: '', type: 'item', title: 'Card ' + i, content: '<h2>Card</h2>' + '<p>Some reference text here</p>'.repeat(30), expanded: i < 5, sort: i })) };
const AUTH = +(process.env.AUTH || 1500);
const OWNER = JSON.parse(fs.readFileSync('tools/pwa/firebase-config.json', 'utf8')).owner;
const FAKE = `if(!window.firebase)window.firebase=(function(){const auth=()=>({onAuthStateChanged:cb=>setTimeout(()=>cb({email:'${OWNER}',getIdToken:()=>Promise.resolve('t')}),${AUTH}),signOut(){}});auth.GoogleAuthProvider=function(){this.setCustomParameters=()=>{}};
const never=()=>new Promise((o,b)=>setTimeout(()=>b(new Error('off')),20000));const q={doc:()=>({get:never,onSnapshot:()=>()=>{},set:never,update:never}),where:()=>q,orderBy:()=>q,limit:()=>q,get:never,onSnapshot:()=>()=>{},add:never};
const firestore=()=>({enablePersistence:()=>Promise.resolve(),collection:()=>q,runTransaction:never,batch:()=>({set(){},update(){},commit:never})});firestore.FieldValue={serverTimestamp:()=>Date.now(),delete:()=>null};firestore.FieldPath={documentId:()=>'id'};return{initializeApp(){},auth,firestore}})();`;
const srv = http.createServer((q, r) => { let f = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (f.endsWith('/')) f += 'index.html';
  if (/^\/fb\/firebase-app/.test(f)) { r.writeHead(200, { 'Content-Type': 'text/javascript' }); return r.end(FAKE); }
  if (/^\/fb\//.test(f)) { r.writeHead(200, { 'Content-Type': 'text/javascript' }); return r.end(''); }
  const fp = path.join(dist, f); if (!fs.existsSync(fp)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream', 'Cache-Control': 'max-age=3600' }); r.end(fs.readFileSync(fp)); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const base = 'http://127.0.0.1:' + srv.address().port + '/';
const SPY = `(()=>{const L=window.__L=[];const O=window.MutationObserver;window.MutationObserver=class extends O{constructor(cb){super((rs,o)=>{if(o.__s)rs.forEach(r=>{const e=r.target.nodeType===1?r.target:r.target.parentElement;const same=r.type==='attributes'&&e&&e.getAttribute(r.attributeName)===r.oldValue;if(!same&&L.length<4000)L.push([Math.round(performance.now()),r.type,r.attributeName||'',(e&&(e.id||String(e.className).slice(0,50)||e.tagName))||'',e&&e.getClientRects().length>0?1:0])});cb(rs,o)});}
observe(t,o){if(t&&t.id==='calPanel'&&o.attributeOldValue&&o.characterData){this.__s=1;window.__full=Math.round(performance.now())}return super.observe(t,o)}};
new PerformanceObserver(l=>l.getEntries().forEach(e=>(window.__LT=window.__LT||[]).push([Math.round(e.startTime),Math.round(e.duration)]))).observe({type:'longtask',buffered:true});})()`;
const b = await chromium.launch({ executablePath: process.env.SMOKE_CHROME || '/opt/pw-browsers/chromium' }); const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2.6, timezoneId: 'America/Los_Angeles', serviceWorkers: 'block' });
await ctx.route(u => !u.href.startsWith(base), rt => { const u = rt.request().url(); if (/jsdelivr/.test(u)) return rt.fulfill({ contentType: 'text/javascript', headers: { 'Cache-Control': 'max-age=99999' }, body: fs.readFileSync(lib(u)) });
  if (/fonts\.googleapis/.test(u)) return rt.fulfill({ contentType: 'text/css', body: '' }); if (/script\.google|cloudfunctions|run\.app/.test(u)) return; return rt.abort(); });
await ctx.addInitScript(SPY);
await ctx.addInitScript(([k, v]) => { if (location.protocol === 'http:' && !localStorage.getItem('seeded')) { for (const x in v) localStorage.setItem(x, v[x]); localStorage.setItem('seeded', '1'); } }, ['', {
  'fw.homeCalTest': '1', 'pwa.key': 'k', 'pwa.initial.v1': JSON.stringify({ at: Date.now(), data }), 'pwa.kim.last': JSON.stringify({ html: kim, h: 'f1', at: Date.now() }),
  'fw.calCache.v2': JSON.stringify({ v: 1, days, events: evs }), 'fw.blCache': JSON.stringify({ items: Array.from({ length: 25 }, (_, i) => ({ id: 'b' + i, title: 'Backlog ' + i, urg: String(1 + i % 3), date: addD(today, -i) })) }) , ...(process.env.LS ? JSON.parse(process.env.LS) : {})}]);
const rows = []; for (let i = 0; i <= N; i++) { const pg = await ctx.newPage(); const c = await ctx.newCDPSession(pg); await c.send('Emulation.setCPUThrottlingRate', { rate: RATE });
  if (LOG) pg.on('pageerror', e => console.log('ERR', e.message));
  const prof = process.env.PROF && i === N; if (prof) { await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 500 }); await c.send('Profiler.start'); }
  await pg.goto(base); await pg.waitForFunction(() => window.__fwShown, null, { timeout: 30000 }).catch(() => {});
  if (prof) fs.writeFileSync(process.env.PROF, JSON.stringify((await c.send('Profiler.stop')).profile));
  const r = await pg.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; return { dcl: Math.round(n.domContentLoadedEventStart), full: window.__full, shown: window.__fwShown, L: window.__L, LT: window.__LT, ev: document.querySelectorAll('#calPanel .fc-event').length, isFull: !!(window.fwCalendar && fwCalendar.isFull()), top: (document.querySelector('#calPanel .fc-scroller-liquid-absolute') || {}).scrollTop }; });
  if (!i && process.env.TIMER) await pg.evaluate(() => { fwTimer.swStart('Bench timer'); const k = 'fw.timer.v1', o = JSON.parse(localStorage.getItem(k)); o.events.forEach(e => e.at -= 5400e3); localStorage.setItem(k, JSON.stringify(o)); });
  if (process.env.SHOT && i === N) { await pg.screenshot({ path: process.env.SHOT }); await pg.waitForTimeout(3000); await pg.screenshot({ path: process.env.SHOT.replace('.png', '-3s.png') }); }
  if (i) rows.push(r); if (LOG && i === N) { console.log(JSON.stringify(r.LT)); const g = {}; r.L.filter(x => x[0] <= r.shown).forEach(x => { const k = Math.floor((x[0]) / 20) * 20 + ' ' + x.slice(1).join(' | '); g[k] = (g[k] || 0) + 1; }); Object.entries(g).forEach(([k, n]) => console.log(n + '× ' + k)); }
  await pg.close(); }
const med = k => rows.map(r => r[k]).sort((a, z) => a - z)[rows.length >> 1];
console.log(path.basename(dist), 'median of', N, '| dcl', med('dcl'), '| full', med('full'), '| shown', med('shown'), '|', rows.map(r => r.shown).join(' '), '| events', rows[0].ev, rows[0].isFull, rows[0].top);
await b.close(); srv.close();
