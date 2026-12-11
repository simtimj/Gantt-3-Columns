// Smoke suite 'pwa-d2' (moved verbatim out of tools/smoke.mjs 2026-12-06, D3). Run: SMOKE_ONLY=pwa-d2 node tools/smoke.mjs
import { readIndexHtml } from '../index-html.mjs';
export default async function (H) {
const { fs, os, path, require, chromium, laDate, today, yday, line, focus, data, imported, stub, html, out, only, b } = H;
let fails = 0;
// One calm return (2026-11-21, speed item M; batched 2026-11-23, speed plan E): coming back runs ONE queue — registered
// jobs in order, their reads in one batchCalls, skipping ones refreshed < 60 s ago; Speed Log 'resume' row only when something ran.
// D2 (2026-11-23): Focus (device merge, base check), Inbox (offline too), Plan + Cal Backlog from the database; batched reads split.
if (only('pwa-d2')) {
  const { execFileSync } = await import('child_process');
  const http = await import('http');
  const dist = path.join(os.tmpdir(), 'gantt-pwa-d2-smoke');
  const cfg = { owner: 'juliussimtim@gmail.com', areas: ['focus', 'inbox', 'plan', 'timer', 'cal'], calFn: 'https://fn.test/cal', apiKey: 'AIzaTEST', authDomain: 'g.firebaseapp.com', projectId: 'g-test', appId: '1:2:web:3' };
  execFileSync('node', ['tools/build-pwa.mjs', dist], { env: { ...process.env, PWA_API_URL: 'https://api.test/exec', PWA_FIREBASE_CONFIG: JSON.stringify(cfg) }, stdio: 'pipe' });
  const FAKE = `if (!window.firebase) window.firebase = (function () {
    const now = Date.now();
    const S = window.__fs = { refuseOnce: 0, writes: [], backups: [], subs: {}, touch: n => (S.subs[n] || []).forEach(cb => cb({ docs: all(n) })),
      docs: {
        'ganttFocus/main': { v: JSON.stringify({ v: 1, cats: [{ id: 'c1', name: 'Work', items: [{ id: 'i1', t: 'One' }] }] }), at: 10, base: 0 },
        'gantt/inboxMeta': { seeded: 1 }, 'gantt/planMeta': { seeded: 1, cal: 'main' },
        'ganttInbox/ai1': { id: 'ai1', from: 'claude', title: 'From Claude', details: '', added: '2026-11-20', arch: '', done: 0, gone: 0, ord: 0, at: 1 },
        'ganttInbox/ai2': { id: 'ai2', from: 'claude', title: 'Gone', gone: 1, ord: 1, at: 1 },
        'ganttInbox/a100': { id: 'a100', from: 'app', title: 'Mine', details: 'd', added: '2026-11-21', arch: '', done: 0, gone: 0, ord: 100, at: 1 },
        'ganttPlan/p1': { id: 'p1', date: '', group: 'big', rank: 1, ref: 'tid:aa', title: 'One', target: '', event: 'ev1@100', updated: '', del: 0, at: 1,
          ev: JSON.stringify({ eventId: 'ev1', startMs: 100, title: 'Ev', done: false, date: '2026-11-23', allDay: true, recurring: false, time: '' }) },
        'ganttPlan/p2': { id: 'p2', date: '', group: 'next', rank: 1, ref: 'tid:bb', title: 'Two', target: '', event: '', updated: '', del: 0, at: 1 },
        'ganttPlan/p0': { id: 'p0', date: '', group: 'next', rank: 2, ref: 'tid:zz', title: 'Removed', del: 1, at: 1 },
        'gantt/timerMeta': { seeded: 1, from: '2020-01-01' },
        ['ganttDays/' + ${JSON.stringify(today)}]: { date: ${JSON.stringify(today)}, at: 5, tasks: 'x', tasksAt: 5,
          tmr: { o1: JSON.stringify({ op: 'o1', date: ${JSON.stringify(today)}, at: now - 60000, act: 'start', blk: 'b1', item: '', name: '', value: null, dev: 'pc' }) } },
        'gantt/calEvents': { json: JSON.stringify({ today: ${JSON.stringify(today)}, events: [{ id: 'e1', title: 'Dentist' }], archive: { ready: 0, auto: false } }),
          today: localStorage.getItem('fake.ceDay') || ${JSON.stringify(today)}, at: now },
        'gantt/calBacklog': { items: JSON.stringify([{ id: 'u1', date: '2026-11-01', title: 'Old task', colorId: '11', urg: '0', color: '#f00' }]),
          sweep: JSON.stringify({ swept: 2, at: now }), at: now - Number(localStorage.getItem('fake.blAge') || 0) } } };
    const snap = (id, d) => ({ id, exists: !!d, data: () => d && JSON.parse(JSON.stringify(d)) });
    const refuse = () => Promise.reject(Object.assign(new Error('denied'), { code: 'permission-denied' }));
    function docRef(coll, id) {
      const k = coll + '/' + id;
      return {
        get: () => Promise.resolve(snap(id, S.docs[k])),
        set: (rec, o) => {
          const cur = S.docs[k];
          if (cur && typeof rec.at === 'number' && !(rec.at > cur.at)) return refuse();
          if (coll === 'ganttFocus' && cur && rec.base !== cur.at) return refuse();
          if (coll === 'ganttFocus' && S.refuseOnce) { S.refuseOnce--; S.docs[k] = Object.assign({}, cur, { at: cur.at + 1 }); return refuse(); } // someone saved in between
          const inc = v => v && v.__inc !== undefined;
          const deep = (a, r) => { const out = Object.assign({}, a); Object.keys(r).forEach(f => { const v = r[f];
            out[f] = inc(v) ? (Number(a && a[f]) || 0) + v.__inc : v && typeof v === 'object' && !Array.isArray(v) && a && typeof a[f] === 'object' ? deep(a[f], v) : v; }); return out; };
          if (coll === 'ganttDays' && (!rec.date || rec.date !== id)) return refuse();
          S.docs[k] = o && o.merge && cur ? deep(cur, rec) : deep({}, rec);
          S.writes.push(k);
          (S.subs[coll] || []).forEach(cb => cb({ docs: all(coll) }));
          return Promise.resolve();
        },
        onSnapshot: () => () => {}
      };
    }
    const all = n => Object.keys(S.docs).filter(k => k.startsWith(n + '/')).map(k => snap(k.slice(n.length + 1), S.docs[k]));
    const collRef = n => ({ doc: id => docRef(n, id), add: r => { S.backups.push(r); return Promise.resolve(); },
      get: () => Promise.resolve({ docs: all(n) }),
      where: (f, op, v) => ({ get: () => Promise.resolve({ docs: all(n).filter(x => x.data()[f] >= v) }), onSnapshot: () => () => {} }),
      onSnapshot: (cb) => { if (n === 'ganttCal') setTimeout(() => cb({ docChanges: () => [] }), 0);
        else { (S.subs[n] = S.subs[n] || []).push(cb); setTimeout(() => cb({ docs: all(n) }), 0); } return () => {}; } });
    const auth = () => ({ onAuthStateChanged: cb => setTimeout(() => cb({ email: 'juliussimtim@gmail.com', getIdToken: () => Promise.resolve('idtok') }), 0), signOut: () => {} });
    auth.GoogleAuthProvider = function () { this.setCustomParameters = () => {}; };
    const firestore = () => ({ enablePersistence: () => Promise.resolve(), collection: collRef });
    firestore.FieldValue = { serverTimestamp: () => Date.now(), increment: n => ({ __inc: n }) };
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
  const errs = [], calls = [], batches = [];
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, timezoneId: 'America/Los_Angeles', serviceWorkers: 'block' });
  await ctx.route('https://api.test/**', route => {
    const req = JSON.parse(route.request().postData() || '{}'); calls.push(req.fn);
    if (req.fn === 'batchCalls') batches.push(req.a[0].map(c => c[0]));
    const one = fn => fn === 'getWorkspaceData' ? data : fn === 'getSyncState' ? { build: 'smoke', ref: {}, inbox: [], days: {} } : fn === 'getFocus' ? focus
      : fn === 'getPlan' ? { date: today, cal: 'main', items: [], srv: 1 } : fn === 'calBacklogSync' ? { items: [], sweep: {}, srv: 1 } : fn === 'getInbox' ? [] : fn === 'getMainCalendarEvents' ? { date: today, events: [] }
      : fn === 'getCalendarRange' ? { events: [], calendars: [], failed: [], via: 'api' } : fn === 'getTimerEvents' ? [] : null;
    const r = req.fn === 'batchCalls' ? req.a[0].map(c => ({ ok: true, r: one(c[0]) })) : one(req.fn);
    route.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ ok: true, r }) });
  });
  // Cloud Function (I): fnMode = ok | fallback | error | down
  const fnCalls = []; let fnMode = 'ok';
  await ctx.route('https://fn.test/**', route => {
    const q = route.request();
    if (q.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Authorization, Content-Type' } });
    const req = JSON.parse(q.postData() || '{}'); fnCalls.push(req.fn + ':' + (q.headers().authorization || ''));
    if (fnMode === 'down') return route.abort();
    const body = fnMode === 'fallback' ? { fallback: 'not shared' } : fnMode === 'error' ? { ok: false, e: 'Done events stay where they are' }
      : { ok: true, r: Object.assign({ eventId: 'e1@google.com', startMs: 5, calId: 'main', title: 'Fn' }, req.fn === 'calPanelMoveEvent' ? { relink: true, copyAt: Date.now() }
        : req.fn === 'calPanelSetColor' ? { colorId: '11', metaSync: { eventId: 'e1@google.com', startMs: 5, recurring: false, colorId: '11' }, copyAt: Date.now() } : { copyAt: Date.now() }) };
    route.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(body) });
  });
  const pg = await ctx.newPage(); await H.fastClock(pg);
  pg.on('pageerror', e => errs.push('page error: ' + e.message + (process.env.SMOKE_STACK ? ' ' + e.stack : '')));
  await pg.goto(base + '#k=smokekey'); await H.settle(pg, 3000);
  if (process.env.SMOKE_OPENCALLS) console.log('OPEN CALLS', JSON.stringify(calls), JSON.stringify(batches), JSON.stringify(fnCalls));
  const run = (fn, ...a) => pg.evaluate(([fn, a]) => new Promise((ok, bad) => google.script.run.withSuccessHandler(ok).withFailureHandler(e => bad(e.message))[fn](...a)), [fn, a]);
  const fsd = k => pg.evaluate(k => __fs.docs[k], k);
  // ---- Cal Events list (H5 B): the server's published list when it's today's.
  calls.length = 0;
  const ce = await run('getCalendarEvents');
  if (calls.includes('getCalendarEvents') || !ce || ce.events[0].title !== 'Dentist') errs.push('getCalendarEvents from doc: ' + JSON.stringify(ce) + ' ' + calls.join());
  // ---- Focus
  calls.length = 0;
  const f0 = await run('getFocus');
  if (calls.includes('getFocus') || !f0 || f0.cats[0].name !== 'Work') errs.push('getFocus not from the doc: ' + JSON.stringify(f0) + ' ' + calls.join());
  // Another device added an item since this device's base; this device renames the category → both kept.
  await pg.evaluate(() => { const d = __fs.docs['ganttFocus/main'], v = JSON.parse(d.v); v.cats[0].items.push({ id: 'i2', t: 'Phone add' }); __fs.docs['ganttFocus/main'] = { v: JSON.stringify(v), at: 20, base: 10 }; });
  const mine = JSON.parse(JSON.stringify(f0)); mine.cats[0].name = 'Work (pc)';
  const s1 = await run('saveFocus', mine, { base: f0 });
  const d1 = await fsd('ganttFocus/main'), v1 = JSON.parse(d1.v);
  if (calls.includes('saveFocus')) errs.push('saveFocus went to the server');
  if (v1.cats[0].name !== 'Work (pc)' || v1.cats[0].items.length !== 2) errs.push('Focus merge lost an edit: ' + d1.v);
  if (d1.base !== 20 || !(d1.at > 20)) errs.push('Focus write base/at: ' + JSON.stringify({ at: d1.at, base: d1.base }));
  if (!s1 || JSON.stringify(s1.data) !== d1.v) errs.push('saveFocus answer ≠ saved list');
  // Someone saves between this device's read and write → refused (base) → merged again and saved.
  await pg.evaluate(() => { __fs.refuseOnce = 1; });
  const mine2 = JSON.parse(JSON.stringify(v1)); mine2.cats[0].items.push({ id: 'i3', t: 'Three' });
  await run('saveFocus', mine2, { base: v1 });
  const v2 = JSON.parse((await fsd('ganttFocus/main')).v);
  if (v2.cats[0].items.length !== 3 || calls.includes('saveFocus')) errs.push('refused Focus save not merged again: ' + JSON.stringify(v2) + ' ' + calls.join());
  // Same value on both sides changed differently → newer wins, the loser goes to Backup.
  await pg.evaluate(() => { const d = __fs.docs['ganttFocus/main'], v = JSON.parse(d.v); v.cats[0].items[0].t = 'Phone edit'; __fs.docs['ganttFocus/main'] = { v: JSON.stringify(v), at: d.at + 5, base: d.at }; });
  const mine3 = JSON.parse(JSON.stringify(v2)); mine3.cats[0].items[0].t = 'PC edit';
  await run('saveFocus', mine3, { base: v2 }); await H.settle(pg, 200);
  if (!(await pg.evaluate(() => __fs.backups.some(b => b.area === 'focus')))) errs.push('Focus merge loser not backed up');
  // ---- Inbox
  calls.length = 0;
  let inb = await run('getInbox');
  if (calls.includes('getInbox') || JSON.stringify(inb.map(x => x.id)) !== '["ai1","a100"]') errs.push('getInbox from docs: ' + JSON.stringify(inb) + ' ' + calls.join());
  inb = await run('addInboxItem', 'New one', '');
  if (inb.length !== 3 || inb[2].title !== 'New one' || inb[2].from !== 'app') errs.push('addInboxItem: ' + JSON.stringify(inb));
  inb = await run('updateInboxItem', 'a100', { done: true, title: 'Mine!' });
  if (!inb[1].done || inb[1].title !== 'Mine!' || (await fsd('ganttInbox/a100')).done !== 1) errs.push('updateInboxItem: ' + JSON.stringify(inb[1]));
  inb = await run('dismissInboxItem', 'ai1');
  if (inb.some(x => x.id === 'ai1') || (await fsd('ganttInbox/ai1')).gone !== 1) errs.push('dismissInboxItem');
  if (calls.some(c => /Inbox/.test(c))) errs.push('Inbox calls reached the server: ' + calls.join());
  // ---- Plan
  calls.length = 0;
  let pl = await run('getPlan', today);
  if (calls.includes('getPlan') || !pl || pl.srv) errs.push('getPlan not from docs: ' + JSON.stringify(pl));
  else {
    if (pl.items.map(x => x.title).join() !== 'One,Two' || pl.cal !== 'main') errs.push('getPlan items: ' + JSON.stringify(pl.items.map(x => x.title)));
    if (!pl.items[0].ev || pl.items[0].ev.eventId !== 'ev1' || pl.items[1].ev !== null) errs.push('getPlan ev: ' + JSON.stringify(pl.items.map(x => x.ev)));
  }
  pl = await run('planSave', { date: today, type: 'upsert', item: { group: 'next', ref: 'tid:cc', title: 'Three' } });
  const three = pl && pl.items.find(x => x.title === 'Three');
  if (!three || three.rank !== 2 || calls.includes('planSave')) errs.push('planSave upsert: ' + JSON.stringify(pl));
  pl = await run('planSave', { date: today, type: 'moveup', doneId: 'p1', upId: 'p2' });
  if (JSON.stringify(pl.items.filter(x => x.group === 'big').map(x => x.title)) !== '["Two"]' || (await fsd('ganttPlan/p1')).del !== 1) errs.push('planSave moveup: ' + JSON.stringify(pl.items));
  pl = await run('planSave', { date: today, type: 'order', group: 'next', ids: [three.id] });
  // A change the device refuses (bad group, Big Three full…) goes to the server, which says why.
  calls.length = 0;
  await run('planSave', { date: today, type: 'upsert', item: { group: 'nope', ref: 'tid:dd' } }).catch(() => {});
  if (!calls.includes('planSave') || (await pg.evaluate(() => Object.values(__fs.docs).some(d => d.ref === 'tid:dd')))) errs.push('bad group: not left to the server');
  // A linked event the device knows nothing about → saved on the device, the list (only) from the server.
  calls.length = 0;
  pl = await run('planSave', { date: today, type: 'upsert', item: { group: 'next', ref: 'tid:ee', title: 'Linked', event: 'new@5' } });
  if (calls.includes('planSave') || !calls.includes('getPlan') || !pl.srv) errs.push('unknown event: expected device save + server list: ' + calls.join());
  if (!(await pg.evaluate(() => Object.values(__fs.docs).some(d => d.ref === 'tid:ee')))) errs.push('linked row not saved');
  // ---- Cal Backlog
  calls.length = 0;
  let bl = await run('calBacklogSync');
  if (calls.includes('calBacklogSync') || !bl || bl.items[0].title !== 'Old task' || !bl.sweep || bl.sweep.swept !== 2) errs.push('calBacklogSync from doc: ' + JSON.stringify(bl));
  bl = await run('calBacklogSync');
  if (bl.sweep.swept) errs.push('sweep count shown twice');
  if (calls.includes('calSyncNow')) errs.push('database backlog read asked for a calendar re-copy');
  // The trigger caches the linked event's info on the row.
  await pg.evaluate(() => { const d = Object.values(__fs.docs).find(x => x.ref === 'tid:ee'); d.ev = JSON.stringify({ eventId: 'new', startMs: 5, title: 'L', done: false, date: '2026-11-23', allDay: true, recurring: false, time: '' }); __fs.touch('ganttPlan'); });
  // ---- Block timer (H5 B): read from the day docs, save as one map key per event (merge keeps the others).
  calls.length = 0;
  let te = await run('getTimerEvents', today);
  if (calls.includes('getTimerEvents') || !Array.isArray(te) || te.map(e => e.op).join() !== 'o1') errs.push('getTimerEvents from docs: ' + JSON.stringify(te) + ' ' + calls.join());
  const ts = await run('saveTimerEvents', [{ op: 'o2', act: 'pause', date: today, at: Date.now(), blk: 'b1' }, { op: 'o3', act: 'start', date: '2026-12-30', at: Date.now(), blk: 'b2' }, { op: 'bad', act: 'nope', date: today, at: 1 }]);
  if (!ts || ts.saved.join() !== 'o2,o3' || calls.includes('saveTimerEvents')) errs.push('saveTimerEvents: ' + JSON.stringify(ts));
  const td = await fsd('ganttDays/' + today);
  if (!td.tmr.o1 || !td.tmr.o2 || td.tasks !== 'x' || td.at !== 5) errs.push('timer save changed more than its key: ' + JSON.stringify(td).slice(0, 200));
  const nd = await fsd('ganttDays/2026-12-30');
  if (!nd || nd.at !== 0 || !nd.tmr.o3) errs.push('timer save on a day with no doc: ' + JSON.stringify(nd));
  te = await run('getTimerEvents', today);
  if (te.map(e => e.op).join() !== 'o1,o2,o3') errs.push('timer read after save: ' + te.map(e => e.op).join());
  // ---- Calendar edits on the Cloud Function (I)
  calls.length = 0; fnCalls.length = 0;
  let fr = await run('calPanelCreateEvent', { title: 'x', allDay: true, start: today, end: today, opId: 'o1' });
  if (fr.title !== 'Fn' || 'copyAt' in fr || fnCalls.join() !== 'calPanelCreateEvent:Bearer idtok' || calls.includes('calPanelCreateEvent') || calls.includes('calSyncNow')) errs.push('fn create: ' + JSON.stringify(fr) + ' fn ' + fnCalls.join() + ' srv ' + calls.join());
  fr = await run('calPanelMoveEvent', { eventId: 'e1@google.com', startMs: 5 }); await H.settle(pg, 300);
  if ('relink' in fr || !calls.includes('planRelinkEvent') || calls.includes('calPanelMoveEvent')) errs.push('fn move: relink in the background: ' + calls.join());
  calls.length = 0;
  fr = await run('calPanelSetColor', { eventId: 'e1@google.com', startMs: 5, colorId: '11' }); await H.settle(pg, 300);
  if ('metaSync' in fr || fr.colorId !== '11' || !calls.includes('calMetaUrgFromColor') || calls.includes('calPanelSetColor')) errs.push('fn color: urgency sync in the background: ' + JSON.stringify(fr) + ' ' + calls.join());
  calls.length = 0; fnCalls.length = 0;
  await run('setCalendarEventMeta', 'e1@google.com', 5, false, { urg: '1' }, 'main');
  if (!fnCalls.some(x => /^setCalendarEventMeta:/.test(x)) || calls.includes('setCalendarEventMeta')) errs.push('hold menu not on the function: ' + fnCalls.join() + ' ' + calls.join());
  // P: Schedule / Move to date / Backlog place, bulk, complete go to the function too
  calls.length = 0; fnCalls.length = 0;
  await run('planSchedule', { ref: 'tid:t1', title: 'x', date: today });
  await run('planMoveEvent', { eventId: 'e1@google.com', startMs: 5, date: today });
  await run('calBacklogPlace', { id: 'u1|' + today, drop: true });
  await run('calBacklogPlaceMany', [{ id: 'u1|' + today, allDay: true, start: today, end: today }]);
  await run('calBacklogComplete', { id: 'u1|' + today, mode: 'archive', day: today });
  if (fnCalls.map(x => x.split(':')[0]).join() !== 'planSchedule,planMoveEvent,calBacklogPlace,calBacklogPlaceMany,calBacklogComplete'
    || ['planSchedule', 'planMoveEvent', 'calBacklogPlace', 'calBacklogPlaceMany', 'calBacklogComplete'].some(n => calls.includes(n))) errs.push('P not on the function: ' + fnCalls.join() + ' srv ' + calls.join());
  fnMode = 'fallback'; calls.length = 0;
  await run('calBacklogComplete', { id: 'u1|' + today, mode: 'archive', day: today }).catch(() => {});
  if (!calls.includes('calBacklogComplete')) errs.push('P fallback did not go to Apps Script');
  calls.length = 0;
  // E1 (12/8 23:15): a tick online answers at once from the queue, then goes out behind it (function → refused → Apps Script).
  { const tk = await run('setCalendarEventDone', 'main', 'e1@google.com', 5, true);
    if (!tk || !tk.queued || tk.color !== '8') errs.push('local-first tick: no instant queued answer (' + JSON.stringify(tk) + ')');
    await H.settle(pg, 600);
    if (!calls.includes('setCalendarEventDone')) errs.push('fn fallback (queued tick) did not go to Apps Script');
    const left = await pg.evaluate(() => (window.fwCalQueue && window.fwCalQueue.list().length) || 0); if (left) errs.push('local-first tick: still queued after the send (' + left + ')'); }
  fnMode = 'error'; calls.length = 0;
  const fe = await run('calPanelMoveEvent', { eventId: 'e1@google.com', startMs: 5 }).catch(e => 'ERR ' + e);
  if (!/Done events stay/.test(String(fe)) || calls.includes('calPanelMoveEvent')) errs.push('fn error not shown as is: ' + fe + ' ' + calls.join());
  fnMode = 'down'; calls.length = 0; fnCalls.length = 0;
  const fd = await run('calPanelCreateEvent', { title: 'y', allDay: true, start: today, end: today, opId: 'o2' }).catch(e => 'ERR ' + e);
  if (!/Not sure the event was created/.test(String(fd)) || calls.includes('calPanelCreateEvent') || fnCalls.length !== 2) errs.push('fn create while down: ' + fd + ' fn ' + fnCalls.length + ' srv ' + calls.join());
  calls.length = 0; fnCalls.length = 0; // 2026-12-11: the batched ↑ create retries the function too, never Apps Script
  { const fm = await run('calPanelCreateMany', [{ title: 'y', allDay: true, start: today, end: today, opId: 'o3' }]).catch(e => 'ERR ' + e);
    if (!/Not sure the event was created/.test(String(fm)) || calls.includes('calPanelCreateMany') || fnCalls.length !== 2) errs.push('fn create-many while down: ' + fm + ' fn ' + fnCalls.length + ' srv ' + calls.join()); }
  calls.length = 0;
  await run('calPanelDeleteEvent', { eventId: 'e1@google.com', startMs: 5 });
  if (!calls.includes('calPanelDeleteEvent')) errs.push('fn down: delete did not go to Apps Script');
  // C2 drill (12/8): every function op, refused (fallback) and with the function down → Apps Script gets it (create
  // while down is the one exception: it retries the function, tested above).
  { const shimTxt = fs.readFileSync('tools/pwa/shim.js.txt', 'utf8');
    const fm = shimTxt.match(/FN_NAMES\s*=\s*\{([^}]*)\}/), ops = fm ? [...fm[1].matchAll(/(\w+)\s*:\s*1/g)].map(x => x[1]) : [];
    if (ops.length < 15) errs.push('drill: function op list not found (' + ops.length + ')');
    await pg.evaluate(() => { window.__fwNoLocalFirst = true; }); // the drill checks the direct path
    for (const mode of ['fallback', 'down']) { fnMode = mode;
      for (const op of ops) { if (mode === 'down' && (op === 'calPanelCreateEvent' || op === 'calPanelCreateMany')) continue; // creates retry the function (opIds) calls.length = 0;
        await run(op, { eventId: 'e1@google.com', startMs: 5, id: 'u1|' + today, date: today, title: 'x', allDay: true, start: today, end: today, ref: 'tid:t1' }).catch(() => {});
        if (!calls.includes(op)) errs.push('drill ' + mode + ': ' + op + ' did not reach Apps Script'); } } }
  fnMode = 'ok'; await pg.evaluate(() => { delete window.__fwNoLocalFirst; });
  // ---- Batched reads: the database answers what it can; only the rest goes to the server.
  batches.length = 0; calls.length = 0;
  const bo = await run('batchCalls', [['getFocus', []], ['getInbox', []], ['getSyncState', [{}]], ['getPlan', [today]]]);
  if (!Array.isArray(bo) || bo.length !== 4 || !bo.every(x => x && x.ok)) errs.push('batch answer: ' + JSON.stringify(bo).slice(0, 200));
  else if (!bo[0].r.cats || !Array.isArray(bo[1].r) || bo[2].r.build !== 'smoke' || bo[3].r.srv) errs.push('batch answers mixed up');
  if (JSON.stringify(batches) !== '[["getSyncState"]]') errs.push('batch to the server: ' + JSON.stringify(batches) + ' ' + calls.join());
  // ---- Offline: Focus + Inbox save (queued), Plan read-only; banner says so.
  await ctx.setOffline(true); await pg.evaluate(() => window.dispatchEvent(new Event('offline'))); await H.settle(pg, 200);
  const banner = await pg.evaluate(() => (document.getElementById('pwaOffline') || {}).textContent || '');
  if (!/Focus/.test(banner) || !/Inbox/.test(banner)) errs.push('offline banner: ' + banner);
  calls.length = 0;
  inb = await run('addInboxItem', 'Offline add', '').catch(e => 'ERR ' + e);
  if (!Array.isArray(inb) || !inb.some(x => x.title === 'Offline add')) errs.push('offline Inbox add: ' + JSON.stringify(inb));
  const f3 = await run('getFocus').catch(e => 'ERR ' + e), m4 = JSON.parse(JSON.stringify(f3)); m4.cats[0].name = 'Offline name';
  const s4 = await run('saveFocus', m4, { base: f3 }).catch(e => 'ERR ' + e);
  if (!s4 || !s4.data || JSON.parse((await fsd('ganttFocus/main')).v).cats[0].name !== 'Offline name') errs.push('offline Focus save: ' + JSON.stringify(s4).slice(0, 120));
  await run('planSave', { date: today, type: 'target', id: 'p2', target: 'x' }).catch(() => {});
  if ((await fsd('ganttPlan/p2')).target === 'x' || !calls.includes('planSave')) errs.push('offline Plan edit was saved on the device');
  if (calls.some(c => c !== 'planSave' && c !== 'calSyncNow')) errs.push('offline: other calls tried the server: ' + calls.join());
  await ctx.setOffline(false);
  // ---- Stale backlog doc (trigger stopped) → server; yesterday's Cal Events list → server.
  await pg.evaluate(() => { localStorage.setItem('fake.blAge', String(30 * 60000)); localStorage.setItem('fake.ceDay', '2020-01-01'); });
  await pg.reload(); await H.settle(pg, 2500);
  calls.length = 0;
  bl = await run('calBacklogSync');
  if (!calls.includes('calBacklogSync') || !bl.srv) errs.push('stale backlog doc did not go to the server');
  calls.length = 0;
  await run('getCalendarEvents');
  if (!calls.includes('getCalendarEvents')) errs.push("yesterday's Cal Events list was used");
  await ctx.close(); srv.close();
  if (errs.length) { fails += errs.length; console.error('✗ pwa-d2:\n  ' + errs.join('\n  ')); }
  else console.log('✓ pwa-d2: Focus (device merge, base refusal re-merge, loser backup), Inbox, Plan + Cal Backlog, timer events, Cal Events list from the database; calendar edits on the Cloud Function (fallback, errors, create retry); batch split; offline Focus + Inbox saves, Plan read-only');
}
return fails;
}
