// Smoke suite 'pwa-hist' (moved verbatim out of tools/smoke.mjs 2026-12-06, D3). Run: SMOKE_ONLY=pwa-hist node tools/smoke.mjs
import { readIndexHtml } from '../index-html.mjs';
export default async function (H) {
const { fs, os, path, require, chromium, laDate, today, yday, line, focus, data, imported, stub, html, out, only, b } = H;
let fails = 0;
// Full Days history on Firestore in the PWA (2026-11-23, NOTES H5 D), fake Firebase SDK: once gantt/daysMeta says the
// history is seeded, the opening (getWorkspaceData) and past days (getDaysRange) are built from the day docs + the
// cards, never the server: every date filled, server hashes, Urgent + Notes seeds from all days, this device's copy
// caught up with one `up` query; a day with no doc saves straight to the database; not seeded → the server.
if (only('pwa-hist')) {
  const { execFileSync } = await import('child_process');
  const http = await import('http');
  const crypto = await import('crypto');
  const md5 = t => crypto.createHash('md5').update(String(t || ''), 'utf8').digest('hex').slice(0, 16);
  const dist = path.join(os.tmpdir(), 'gantt-pwa-hist-smoke');
  const cfg = { owner: 'juliussimtim@gmail.com', areas: ['kim', 'days', 'ref', 'kv'], apiKey: 'AIzaTEST', authDomain: 'g.firebaseapp.com', projectId: 'g-test', appId: '1:2:web:3' };
  execFileSync('node', ['tools/build-pwa.mjs', dist], { env: { ...process.env, PWA_API_URL: 'https://api.test/exec', PWA_FIREBASE_CONFIG: JSON.stringify(cfg) }, stdio: 'pipe' });
  const dd = JSON.parse(JSON.stringify(data));
  dd.days.forEach(d => { d.th = md5(d.tasks); d.jh = md5(d.journal); d.ph = md5(d.plan); d.hh = md5(d.tho); });
  const addD = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  const old = addD(today, -40), first = addD(today, -60);
  const docs = {};
  dd.days.forEach(d => { docs[d.date] = { date: d.date, tasks: d.tasks || '', journal: d.journal || '', plan: d.plan || '', tho: d.tho || '', tasksAt: 1, journalAt: 1, planAt: 1, thoAt: 1, at: 1, up: 1000 }; });
  docs[today] = Object.assign(docs[today] || { journal: '', plan: '', tho: '', journalAt: 1, planAt: 1, thoAt: 1, at: 1, up: 1000, date: today },
    { tasks: '<div class="check-line" data-level="0"><input type="checkbox"><span class="check-text">From the database</span></div>', tasksAt: 5 });
  docs[old] = { date: old, tasks: '<div class="check-line" data-level="0" data-urg="1"><input type="checkbox"><span class="check-text">Old urgent</span></div>', tasksAt: 1, at: 1, up: 1000 };
  const cards = { r1: { id: 'r1', parentId: '', type: 'item', title: '', content: '<h2>Db card</h2>', expanded: 1, sort: 1, del: '', at: 100, up: 1000 },
    r9: { id: 'r9', parentId: '', type: 'item', title: '', content: '<h2>Gone</h2>', expanded: 1, sort: 2, del: '2026-01-01T00:00:00Z', at: 100, up: 1000 } };
  const FAKE = `if (!window.firebase) window.firebase = (function () {
    const S = window.__fs = { kim: { html: '<div>list</div>', at: 100, base: 0, dev: 'x' }, days: ${JSON.stringify(docs)}, ref: ${JSON.stringify(cards)},
      meta: { seeded: localStorage.getItem('fake.unseeded') ? 0 : 1, first: ${JSON.stringify(first)}, days: ${Object.keys(docs).length} }, gets: [], backups: [],
      kv: localStorage.getItem('fake.nokv') ? {} : { cardCats: { key: 'cardCats', v: JSON.stringify([{ key: 'code', name: 'DbCode', color: '#123456', words: 'x' }]), at: 5 }, refPinned: { key: 'refPinned', v: '["r1"]', at: 5 },
        funData: { key: 'funData', v: JSON.stringify({ v: 1, items: [{ id: 'f1', t: 'Hike', u: 5 }], cats: [] }), at: 5 } } };
    const meta = { fromCache: false, hasPendingWrites: false };
    const snap = (id, d) => ({ id, exists: !!d, data: () => d, metadata: meta });
    const qset = list => ({ docs: list, size: list.length });
    const query = (coll, fl) => ({
      where: (f, op, v) => query(coll, fl.concat([[f, op, v instanceof Date ? v.getTime() : v]])),
      get: o => { S.gets.push(coll + ':' + (o && o.source) + ':' + fl.map(x => x[0]).join(',')); const all = S[coll];
        return Promise.resolve(qset(Object.keys(all).filter(id => fl.every(([f, op, v]) => { const a = all[id][f]; return op === '>' ? a > v : op === '>=' ? a >= v : op === '<=' ? a <= v : a === v; })).map(id => snap(id, all[id])))); },
      onSnapshot: (o, cb) => { const push = () => { if (coll !== 'days') return cb({ docChanges: () => [] });
        // 12/8: a server snapshot of the day window (live copy for syncs), like Firestore's confirmed answers; S.dayPush = another device saved.
        const all = S.days, ids = Object.keys(all).filter(id => fl.every(([f, op, v]) => { const a = all[id][f]; return op === '>=' ? a >= v : op === '<=' ? a <= v : a === v; }));
        cb(Object.assign(qset(ids.map(id => snap(id, all[id]))), { metadata: { fromCache: false } })); };
        if (coll === 'days') S.dayPush = push; setTimeout(push, 0); return () => {}; } });
    const dayDoc = d => ({ get: () => Promise.resolve(snap(d, S.days[d])), set: (rec, o) => { S.days[d] = Object.assign(o && o.merge && S.days[d] || {}, rec, { up: Date.now() }); return Promise.resolve(); } });
    const gantt = { doc: n => n === 'daysMeta' ? { get: () => Promise.resolve(snap(n, S.meta)) } : n === 'refMeta' ? { get: () => Promise.resolve(snap(n, { seeded: 1 })) }
      : n === 'kvMeta' ? { get: () => Promise.resolve(snap(n, S.meta.seeded && S.kv.cardCats ? { seeded: 1 } : null)) }
      : n.indexOf('kv_') === 0 ? { get: () => Promise.resolve(snap(n, S.kv[n.slice(3)])), set: r => { const old = S.kv[n.slice(3)]; if (old && !(r.at > old.at)) return Promise.reject({ code: 'permission-denied' }); S.kv[n.slice(3)] = r; return Promise.resolve(); } }
      : { get: () => Promise.resolve(snap('kim', S.kim)), set: r => { S.kim = r; return Promise.resolve(); }, onSnapshot: () => () => {} } };
    const auth = () => ({ onAuthStateChanged: cb => setTimeout(() => cb({ email: 'juliussimtim@gmail.com' }), 0), signOut: () => {} });
    auth.GoogleAuthProvider = function () { this.setCustomParameters = () => {}; };
    const firestore = () => ({ enablePersistence: () => Promise.resolve(),
      collection: n => n === 'gantt' ? gantt : n === 'ganttDays' ? Object.assign(query('days', []), { doc: dayDoc })
        : n === 'ganttRef' ? Object.assign(query('ref', []), { doc: id => ({ get: () => Promise.resolve(snap(id, S.ref[id])) }) }) : { add: r => { S.backups.push(r); return Promise.resolve(); } } });
    firestore.FieldValue = { serverTimestamp: () => Date.now() };
    return { initializeApp: () => {}, auth, firestore };
  })();`;
  const srv = http.createServer((qq, r) => {
    let f = decodeURIComponent(new URL(qq.url, 'http://x').pathname); if (f.endsWith('/')) f += 'index.html';
    if (f.startsWith('/fb/')) { r.writeHead(200, { 'Content-Type': 'text/javascript' }); return r.end(FAKE); }
    const fp = path.join(dist, f);
    if (!fp.startsWith(dist) || !fs.existsSync(fp)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': f.endsWith('.html') ? 'text/html' : 'text/javascript' }); r.end(fs.readFileSync(fp));
  });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
  const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const errs = [], calls = [];
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, timezoneId: 'America/Los_Angeles', serviceWorkers: 'block' });
  await ctx.route('https://api.test/**', route => {
    const req = JSON.parse(route.request().postData() || '{}'); calls.push(req.fn);
    const r = req.fn === 'getWorkspaceData' ? Object.assign({}, dd, { cardCats: [{ id: 'cc1', name: 'Cat' }] }) : req.fn === 'getSyncState' ? { build: 'smoke', ref: {}, inbox: [], days: {} } : req.fn === 'getFocus' ? focus
      : req.fn === 'getMainCalendarEvents' ? { date: req.a[0], events: [] } : req.fn === 'getDaysRange' ? [{ date: req.a[0], tasks: 'srv', journal: '', plan: '', tho: '' }] : null;
    route.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ ok: true, r }) });
  });
  const pg = await ctx.newPage();
  pg.on('pageerror', e => errs.push('page error: ' + e.message));
  const logs = []; pg.on('console', m => logs.push(m.text().slice(0, 200)));
  // First open on this device, settings not in the database yet (no last opening here either): the server answers.
  await pg.addInitScript(() => { if (!sessionStorage.getItem('kvOn')) localStorage.setItem('fake.nokv', '1'); });
  await pg.goto(base + '#k=smokekey'); await pg.waitForTimeout(3000);
  if (!calls.includes('getWorkspaceData')) errs.push('first open (no device copy, no settings docs) did not ask the server');
  await pg.evaluate(() => { sessionStorage.setItem('kvOn', '1'); localStorage.removeItem('fake.nokv'); localStorage.removeItem('pwa.days.up'); });
  // Next day's open (device copy from yesterday): built from the database.
  await pg.evaluate(() => { const c = JSON.parse(localStorage.getItem('pwa.initial.v1')); c.data.today = '2000-01-01'; localStorage.setItem('pwa.initial.v1', JSON.stringify(c)); });
  calls.length = 0;
  await pg.reload(); await pg.waitForTimeout(3500);
  if (calls.includes('getWorkspaceData')) errs.push('opening went to the server');
  const st = await pg.evaluate(() => JSON.parse(localStorage.getItem('pwa.initial.v1')).data);
  if (!st.days.some(d => /From the database/.test(d.tasks))) errs.push('opening not built from the database (calls ' + calls.join(',') + ')');
  else {
    const want = []; for (let d = addD(today, -7); d <= addD(today, 3); d = addD(d, 1)) want.push(d);
    if (st.days.map(d => d.date).join() !== want.join()) errs.push('opening dates: ' + st.days.map(d => d.date).join());
    const t = st.days.find(d => d.date === today);
    if (!t || !/From the database/.test(t.tasks) || t.th !== md5(t.tasks) || t.jh !== md5(t.journal)) errs.push('today from the db / hashes: ' + JSON.stringify(t).slice(0, 160));
    if (st.today !== today) errs.push('today: ' + st.today);
    if (!st.urgent.some(u => u.date === old && /Old urgent/.test(u.tasks))) errs.push('Urgent misses an old day');
    if (!st.notesSeeds.focus) errs.push('Notes seed (focus) missing');
    if (st.reference.length !== 1 || st.reference[0].id !== 'r1' || st.reference[0].ch !== md5('<h2>Db card</h2>')) errs.push('reference: ' + JSON.stringify(st.reference).slice(0, 160));
    const man = JSON.stringify(st.reference.map(r => ({ id: r.id, parentId: r.parentId, type: r.type, title: r.title, expanded: r.expanded, sort: r.sort })));
    if (st.refManifestHash !== md5(man)) errs.push('manifest hash ≠ server hash');
    if (!Array.isArray(st.cardCats) || st.cardCats[0].name !== 'DbCode') errs.push('card categories not from the database: ' + JSON.stringify(st.cardCats));
    if ((st.refPins || []).join() !== 'r1') errs.push('pins not from the database: ' + JSON.stringify(st.refPins));
  }
  if (!/From the database/.test(await pg.evaluate(t => (document.querySelector('#todayScroll .day-editor[data-date="' + t + '"]') || {}).innerText || '', today))) errs.push('database Today not on screen');
  // This device's copy is caught up with one `up` query (full read only the first time).
  const gets = await pg.evaluate(() => __fs.gets.slice());
  if (!gets.includes('days:server:')) errs.push('first history read was not a full read: ' + gets.join(' '));
  const run = (fn, ...a) => pg.evaluate(([fn, a]) => new Promise((ok, bad) => google.script.run.withSuccessHandler(ok).withFailureHandler(e => bad(e.message))[fn](...a)), [fn, a]);
  await pg.evaluate(() => { __fs.gets.length = 0; });
  await pg.evaluate(() => { const c = JSON.parse(localStorage.getItem('pwa.initial.v1')); c.data.today = '2000-01-01'; localStorage.setItem('pwa.initial.v1', JSON.stringify(c)); });
  await pg.reload(); await pg.waitForTimeout(3000);
  const g2 = await pg.evaluate(() => __fs.gets.slice());
  if (!g2.includes('days:server:up') || g2.includes('days:server:')) errs.push('second opening did not catch up with an `up` query: ' + g2.join(' '));
  // Reference cards too (2026-11-29): full read once per device, then an `up` catch-up + this device's copy.
  if (!g2.includes('ref:server:up') || !g2.includes('ref:cache:') || g2.includes('ref:server:')) errs.push('second opening re-read every card: ' + g2.join(' '));
  // Past days from the database: every date filled (from the first Sheet day), server hashes.
  calls.length = 0;
  const rg = await run('getDaysRange', addD(old, -2), addD(old, 2));
  if (calls.includes('getDaysRange')) errs.push('getDaysRange went to the server');
  if (!Array.isArray(rg) || rg.length !== 5 || rg[2].date !== old || !/Old urgent/.test(rg[2].tasks) || rg[2].th !== md5(rg[2].tasks) || rg[0].tasks !== '' || rg[0].th !== md5('')) errs.push('range: ' + JSON.stringify(rg).slice(0, 200));
  const before = await run('getDaysRange', addD(first, -3), addD(first, 1));
  if (before.length !== 2 || before[0].date !== first) errs.push('range before the first day: ' + JSON.stringify(before.map(d => d.date)));
  // A day with no doc (empty) saves straight into the database.
  const empty = addD(today, 20);
  const sv = await run('saveDay', empty, '<div>new</div>', '', { th: md5(''), jh: md5(''), ct: true, cj: false });
  await pg.waitForTimeout(200);
  if (calls.includes('saveDay') || !sv || sv.th !== md5('<div>new</div>')) errs.push('empty day save: ' + JSON.stringify(sv));
  if (!(await pg.evaluate(d => __fs.days[d] && __fs.days[d].tasks, empty) || '').includes('new')) errs.push('empty day not written to its doc');
  // App settings (H5 F): Fun / pins straight from and to the database, server answer shapes.
  calls.length = 0;
  const fun = await run('getFun');
  if (!fun || fun.items[0].t !== 'Hike') errs.push('getFun not from the database: ' + JSON.stringify(fun));
  const fm = await run('saveFun', { items: [{ id: 'f2', t: 'Swim', u: 9 }], cats: [] });
  if (!fm || fm.items.map(i => i.id).sort().join() !== 'f1,f2' || !/Swim/.test(await pg.evaluate(() => __fs.kv.funData.v))) errs.push('saveFun did not merge into the doc: ' + JSON.stringify(fm));
  const pins = await run('setReferencePin', 'r2', true);
  if ((pins || []).join() !== 'r2,r1' || await pg.evaluate(() => __fs.kv.refPinned.v) !== '["r2","r1"]') errs.push('pin not saved to the doc: ' + JSON.stringify(pins));
  const hd = await run('setCalEventsHide', { cals: [{ id: 'c1', name: 'C' }], words: [' x '] });
  if (!hd || hd.words[0] !== 'x' || !(await pg.evaluate(() => __fs.kv.ceHide && __fs.kv.ceHide.v) || '').includes('c1')) errs.push('hide list not saved: ' + JSON.stringify(hd));
  if (calls.some(c => /Fun|Pin|Hide/.test(c))) errs.push('settings went to the server: ' + calls.join());
  // Not seeded → the server answers both.
  await pg.evaluate(() => { localStorage.setItem('fake.unseeded', '1'); const c = JSON.parse(localStorage.getItem('pwa.initial.v1')); c.data.today = '2000-01-01'; localStorage.setItem('pwa.initial.v1', JSON.stringify(c)); });
  calls.length = 0;
  await pg.reload(); await pg.waitForTimeout(3500);
  if (!calls.includes('getWorkspaceData')) errs.push('not seeded: opening did not go to the server');
  const r2 = await run('getDaysRange', old, old);
  if (!r2.length || r2[0].tasks !== 'srv') errs.push('not seeded: getDaysRange did not go to the server');
  // Editable local-first (H5 G): yesterday's device copy opens at once, re-dated to today, editable; then the sync.
  await pg.evaluate(([y, gone]) => { const c = JSON.parse(localStorage.getItem('pwa.initial.v1')); c.data.today = y; c.data.days = c.data.days.filter(d => d.date !== gone); localStorage.setItem('pwa.initial.v1', JSON.stringify(c)); }, [addD(today, -1), addD(today, 3)]);
  calls.length = 0;
  await pg.reload(); await pg.waitForTimeout(1500);
  if (calls.includes('getWorkspaceData')) errs.push('yesterday\'s copy: opening waited on the server');
  if (!calls.includes('getSyncState')) errs.push('yesterday\'s copy: no sync right after opening: ' + calls.join());
  const lf = await pg.evaluate(([t, f]) => { const ed = document.querySelector('#todayScroll .day-editor[data-date="' + t + '"]'), fu = document.querySelector('#todayScroll .day-editor[data-date="' + f + '"]');
    return { today: !!ed, editable: !!ed && ed.isContentEditable, future: !!fu, redated: window.__PWA__ && window.__PWA__.redated, snap: !!document.getElementById('fwSnap') }; }, [today, addD(today, 3)]);
  if (!lf.today || !lf.editable || !lf.future || !lf.redated || lf.snap) errs.push('yesterday\'s copy not opened editable at once: ' + JSON.stringify(lf));
  // H (2026-11-23): sync from the database. First sync of a session = server; next ones from the docs, same answer shape.
  await pg.evaluate(() => { localStorage.removeItem('fake.unseeded'); });
  await pg.reload(); await pg.waitForTimeout(2500);
  const sreq = await pg.evaluate(t => { const d = window.__fs.days[t]; return { days: {}, ref: {}, refSync: 2, refManifestHash: '', inbox: false }; }, today);
  const dayNow = await pg.evaluate(t => window.__fs.days[t], today);
  sreq.days[today] = { th: md5(dayNow.tasks), jh: md5(dayNow.journal || '') };
  sreq.ref = { r1: md5('<h2>Db card</h2>') };
  calls.length = 0;
  // Return speed (2026-11-26): a due server check no longer blocks; the database answers and the server runs behind it.
  await pg.evaluate(() => { window.__PWA_SYNCDB = 0; });
  const s0 = await run('getSyncState', sreq);
  await pg.waitForTimeout(300);
  const db0 = await pg.evaluate(() => window.__PWA_SYNCDB || 0);
  if (!s0 || !s0.timing || !s0.timing.fromDb || !db0) errs.push('first sync waited on the server: ' + JSON.stringify(s0 && s0.timing) + ' db ' + db0);
  calls.length = 0;
  let sy = await run('getSyncState', sreq);
  if (calls.includes('getSyncState') || !sy || !sy.timing || !sy.timing.fromDb) errs.push('sync not from the database: ' + JSON.stringify(sy).slice(0, 200) + ' ' + calls.join());
  else {
    if (Object.keys(sy.days).length || Object.keys(sy.ref).length) errs.push('unchanged sync not empty: ' + JSON.stringify(sy).slice(0, 200));
    if (!sy.refManifest || sy.refManifest.items.map(x => x.id).join() !== 'r1') errs.push('manifest: ' + JSON.stringify(sy.refManifest));
  }
  // Another device changes today's Today + the card → the next sync brings exactly those.
  await pg.evaluate(t => { const n = Date.now(); Object.assign(window.__fs.days[t], { tasks: '<div>other device</div>', tasksAt: n, up: n });
    Object.assign(window.__fs.ref.r1, { content: '<h2>Edited elsewhere</h2>', at: n, up: n }); if (window.__fs.dayPush) window.__fs.dayPush(); }, today);
  sy = await run('getSyncState', sreq);
  if (!(await pg.evaluate(() => window.__fwSyncLive || 0))) errs.push('sync inside today ± 7 did not use the live window copy');
  const e = sy && sy.days && sy.days[today];
  if (!e || e.tasks !== '<div>other device</div>' || e.th !== md5('<div>other device</div>') || e.journal !== undefined) errs.push('changed day: ' + JSON.stringify(e));
  if (!sy.ref.r1 || sy.ref.r1.content !== '<h2>Edited elsewhere</h2>' || sy.ref.r1.ch !== md5('<h2>Edited elsewhere</h2>')) errs.push('changed card: ' + JSON.stringify(sy.ref));
  const gH = await pg.evaluate(() => window.__fs.gets.slice(-6));
  if (gH.some(x => /^ref:server:$/.test(x))) errs.push('sync re-read every card: ' + gH.join(' | '));
  await ctx.close(); srv.close();
  if (errs.length) { fails += errs.length; console.error('✗ pwa-hist:\n  ' + errs.join('\n  ')); }
  else console.log('✓ pwa-hist: opening + past days from the database (dates, hashes, Urgent, seeds, cards, pins + subjects), `up` catch-up, empty day saves, settings (Fun merge, pins, hide list), server before the seed, yesterday\'s copy opens editable at once, sync from the docs (only changes read, server check never blocks)');
}
return fails;
}
