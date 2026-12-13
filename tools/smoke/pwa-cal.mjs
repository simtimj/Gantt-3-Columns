// Smoke suite 'pwa-cal' (moved verbatim out of tools/smoke.mjs 2026-12-06, D3). Run: SMOKE_ONLY=pwa-cal node tools/smoke.mjs
import { readIndexHtml } from '../index-html.mjs';
export default async function (H) {
const { fs, os, path, require, chromium, laDate, today, yday, line, focus, data, imported, stub, html, out, only, b } = H;
let fails = 0;
// Calendar copy (H5 B2, 2026-11-23): calendar reads from the server's month docs in the database (server shapes),
// server path when outside the window / copy stale / refused / right after an edit (which asks the server to re-copy).
if (only('pwa-cal')) {
  const { execFileSync } = await import('child_process');
  const http = await import('http');
  const dist = path.join(os.tmpdir(), 'gantt-pwa-cal-smoke');
  const cfg = { owner: 'juliussimtim@gmail.com', areas: ['cal'], apiKey: 'AIzaTEST', authDomain: 'g.firebaseapp.com', projectId: 'g-test', appId: '1:2:web:3' };
  execFileSync('node', ['tools/build-pwa.mjs', dist], { env: { ...process.env, PWA_API_URL: 'https://api.test/exec', PWA_FIREBASE_CONFIG: JSON.stringify(cfg) }, stdio: 'pipe' });
  const m0 = today.slice(0, 7), addD = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  const nextM = m => addD(m + '-28', 7).slice(0, 7), m1 = nextM(m0);
  const evs = [
    { id: 'a@g|1', eventId: 'a@g', startMs: 1, calId: 'main', cal: 'Main', title: 'Dentist', allDay: false, start: today + 'T09:00:00-08:00', end: today + 'T10:30:00-08:00', color: '#de583d', colorId: '11', done: false, editable: true, recurring: false, urg: '1', uc: 1 },
    { id: 'b@g|2', eventId: 'b@g', startMs: Date.parse(today + 'T08:00:00Z'), calId: 'other', cal: 'Other', title: 'Trip', allDay: true, start: today, end: addD(today, 2), color: '#7577c4', colorId: '9', done: false, editable: false, recurring: false, urg: '3', uc: 1 },
    { id: 'c@g|3', eventId: 'c@g', startMs: 3, calId: 'main', cal: 'Main', title: 'Later', allDay: false, start: addD(today, 3) + 'T13:00:00-08:00', end: addD(today, 3) + 'T14:00:00-08:00', color: '#8a8f98', colorId: '', done: false, editable: true, recurring: true, due: '2026-12-01' }];
  const FAKE = `if (!window.firebase) window.firebase = (function () {
    const S = window.__fs = { cb: null, err: null, refuse: !!localStorage.getItem('fake.refuse'),
      docs: { meta: { v: 1, from: ${JSON.stringify(m0 + '-01')}, to: ${JSON.stringify(nextM(m1) + '-01')}, months: ${JSON.stringify(JSON.stringify([m0, m1]))},
        cals: '[{"id":"main","name":"Main","color":"#fff"}]', failed: '[]', main: 'main', tz: 'America/Los_Angeles', at: Date.now() - Number(localStorage.getItem('fake.age') || 0) },
        ${JSON.stringify(m0)}: { ev: ${JSON.stringify(JSON.stringify(evs))} }, ${JSON.stringify(m1)}: { ev: ${JSON.stringify(JSON.stringify(evs))} } } };
    const snap = (id, d) => ({ id, exists: !!d, data: () => d });
    S.push = (id, d) => { S.docs[id] = Object.assign(S.docs[id] || {}, d); S.cb && S.cb({ docChanges: () => [{ type: 'modified', doc: snap(id, S.docs[id]) }] }); };
    const calColl = { onSnapshot: (cb, bad) => { S.cb = cb; setTimeout(() => S.refuse ? bad({ code: 'permission-denied' }) : cb({ docChanges: () => Object.keys(S.docs).map(id => ({ type: 'added', doc: snap(id, S.docs[id]) })) }), 0); return () => {}; } };
    const auth = () => ({ onAuthStateChanged: cb => setTimeout(() => cb({ email: 'juliussimtim@gmail.com' }), 0), signOut: () => {} });
    auth.GoogleAuthProvider = function () { this.setCustomParameters = () => {}; };
    const none = { doc: () => ({ get: () => Promise.resolve(snap('', null)), onSnapshot: () => () => {} }), where: () => ({ onSnapshot: () => () => {} }), add: () => Promise.resolve() };
    const firestore = () => ({ enablePersistence: () => Promise.resolve(), collection: n => n === 'ganttCal' ? calColl : none });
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
  const errs = [], calls = []; let syncAt = 0;
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, timezoneId: 'America/Los_Angeles', serviceWorkers: 'block' });
  await ctx.route('https://api.test/**', route => {
    const req = JSON.parse(route.request().postData() || '{}'); calls.push(req.fn);
    if (req.fn === 'calSyncNow') syncAt = Date.now() + 60000;
    const r = req.fn === 'getWorkspaceData' ? data : req.fn === 'getSyncState' ? { build: 'smoke', ref: {}, inbox: [], days: {} } : req.fn === 'getFocus' ? focus
      : req.fn === 'getMainCalendarEvents' ? { date: req.a[0], events: [], srv: 1 } : req.fn === 'getCalendarRange' ? { events: [], calendars: [], failed: [], via: 'api' }
      : req.fn === 'calSyncNow' ? { months: 2, written: 1, at: syncAt } : req.fn === 'calPanelCreateEvent' ? { id: 'n' } : null;
    route.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ ok: true, r }) });
  });
  const pg = await ctx.newPage(); await H.fastClock(pg);
  pg.on('pageerror', e => errs.push('page error: ' + e.message + (process.env.SMOKE_STACK ? ' ' + e.stack : '')));
  await pg.goto(base + '#k=smokekey'); await H.settle(pg, 3000);
  const run = (fn, ...a) => pg.evaluate(([fn, a]) => new Promise((ok, bad) => google.script.run.withSuccessHandler(ok).withFailureHandler(e => bad(e.message))[fn](...a)), [fn, a]);
  calls.length = 0;
  const rg = await run('getCalendarRange', today, addD(today, 7));
  if (calls.includes('getCalendarRange') || !rg || rg.via !== 'db') errs.push('range not from the copy: ' + JSON.stringify(rg).slice(0, 160) + ' calls ' + calls.join());
  else {
    if (rg.events.map(e => e.title).join() !== 'Dentist,Trip,Later') errs.push('range events: ' + rg.events.map(e => e.title).join());
    if (rg.events.some(e => 'uc' in e)) errs.push('uc flag leaked into the answer');
    if (rg.calendars[0].name !== 'Main') errs.push('calendars: ' + JSON.stringify(rg.calendars));
  }
  const one = await run('getCalendarRange', addD(today, 3), addD(today, 4));
  if (!one || one.events.map(e => e.title).join() !== 'Later') errs.push('one-day range overlap: ' + JSON.stringify(one && one.events.map(e => e.title)));
  const main = await run('getMainCalendarEvents', today);
  if (calls.includes('getMainCalendarEvents') || !main || main.srv) errs.push('main list not from the copy: ' + JSON.stringify(main).slice(0, 160));
  else {
    const [a, d] = main.events;
    if (!a || a.title !== 'Trip' || !a.allDay || a.ro !== true || a.urg || a.time !== 'All day') errs.push('main all-day row: ' + JSON.stringify(a));
    if (!d || d.title !== 'Dentist' || d.time !== '9:00 AM–10:30 AM' || d.urg !== '1' || d.id !== 'a@g' || d.hex !== '#de583d' || d.ro !== false || d.start !== Date.parse(today + 'T09:00:00-08:00')) errs.push('main timed row: ' + JSON.stringify(d));
    if (a && a.end - a.start < 47 * 3600000) errs.push('all-day end: ' + (a.end - a.start));
  }
  // Outside the window → server.
  calls.length = 0;
  await run('getCalendarRange', addD(m0 + '-01', -10), addD(m0 + '-01', -3));
  if (!calls.includes('getCalendarRange')) errs.push('outside the window did not go to the server');
  // An edit → re-copy asked for, server answers until the copy catches up.
  calls.length = 0;
  await run('calPanelCreateEvent', { title: 'x' }); await H.settle(pg, 300);
  if (!calls.includes('calSyncNow')) errs.push('edit did not ask for a re-copy: ' + calls.join());
  calls.length = 0;
  await run('getMainCalendarEvents', today);
  if (!calls.includes('getMainCalendarEvents')) errs.push('right after an edit the copy was used');
  // A copy that finished after the edit but isn't the re-copy it asked for (read before it) must not count.
  await pg.evaluate(at => __fs.push('meta', { at: at - 1000 }), syncAt);
  calls.length = 0;
  await run('getMainCalendarEvents', today);
  if (!calls.includes('getMainCalendarEvents')) errs.push('an older copy (read before the edit) was taken as caught up');
  await pg.evaluate(at => __fs.push('meta', { at: at }), syncAt);
  calls.length = 0;
  await run('getMainCalendarEvents', today);
  if (calls.includes('getMainCalendarEvents')) errs.push('copy not used again after it caught up');
  // C1 (12/8): offline, a tick and a new all-day task queue (no server call), answer at once and show in the copy; back
  // online they go out in order and the queue empties.
  { await ctx.setOffline(true); await H.settle(pg, 200); calls.length = 0;
    const d1 = await run('setCalendarEventDone', 'main', 'a@g', 1, true).catch(e => 'ERR ' + e);
    const c1 = await run('calPanelCreateEvent', { opId: 'oq1', allDay: true, start: today, end: addD(today, 1), title: 'Walk Q', ord: 5 }).catch(e => 'ERR ' + e);
    if (!d1 || !d1.queued || d1.done !== true || !c1 || !c1.queued) errs.push('offline queue answers: ' + JSON.stringify([d1, c1]));
    if (calls.length) errs.push('offline queue: server called: ' + calls.join());
    const q = await pg.evaluate(() => window.fwCalQueue.list().map(x => x.n).join());
    if (q !== 'setCalendarEventDone,calPanelCreateEvent') errs.push('offline queue order: ' + q);
    const og = await run('getCalendarRange', today, addD(today, 7));
    const den = og && og.events.find(e => e.title === 'Dentist'), wq = og && og.events.find(e => e.title === 'Walk Q');
    if (!den || !den.done || den.colorId !== '8') errs.push('offline queue: tick not shown on the copy: ' + JSON.stringify(den));
    if (!wq || !wq.allDay || wq.start !== today || wq.editable !== false) errs.push('offline queue: new task not shown on the copy: ' + JSON.stringify(wq));
    // C1b: a move (one occurrence), a rename and a delete queue too and show on the copy; a whole-series move doesn't queue.
    const mvr = await run('calPanelMoveEvent', { eventId: 'c@g', startMs: 3, calId: 'main', scope: 'one', allDay: false, start: addD(today, 3) + 'T15:00', end: addD(today, 3) + 'T16:00' }).catch(e => 'ERR ' + e);
    await run('setCalendarEventTitle', 'main', 'c@g', 3, 'Later renamed').catch(() => {});
    await run('calPanelDeleteEvent', { eventId: 'b@g', startMs: Date.parse(today + 'T08:00:00Z'), calId: 'other', scope: 'one' }).catch(() => {});
    if (!mvr || !mvr.queued || !mvr.refetch) errs.push('offline move answer: ' + JSON.stringify(mvr));
    if (await pg.evaluate(() => window.fwCalQueue.list().length) !== 5) errs.push('offline queue length after move / rename / delete: ' + await pg.evaluate(() => window.fwCalQueue.list().map(x => x.n).join()));
    const og2 = await run('getCalendarRange', today, addD(today, 7));
    const lt = og2 && og2.events.find(e => e.eventId === 'c@g');
    if (!lt || lt.start !== addD(today, 3) + 'T15:00:00' || lt.title !== 'Later renamed') errs.push('offline move / rename not on the copy: ' + JSON.stringify(lt));
    if (og2 && og2.events.some(e => e.eventId === 'b@g')) errs.push('offline delete still on the copy');
    if (!(await pg.evaluate(() => { try { return !window.fwCalQueue.list().some(x => x.a && x.a[0] && x.a[0].scope === 'all'); } catch (e) { return false; } }))) errs.push('a whole-series move was queued');
    await ctx.setOffline(false); await H.settle(pg, 3500);
    const sent = calls.filter(c => /^(setCalendarEventDone|calPanelCreateEvent|calPanelMoveEvent|setCalendarEventTitle|calPanelDeleteEvent)$/.test(c)).join();
    if (sent !== 'setCalendarEventDone,calPanelCreateEvent,calPanelMoveEvent,setCalendarEventTitle,calPanelDeleteEvent') errs.push('back online: queue sent ' + sent + ' (calls ' + calls.join() + ')');
    if (await pg.evaluate(() => window.fwCalQueue.list().length)) errs.push('back online: queue not empty');
    await pg.evaluate(at => __fs.push('meta', { at: at + 120000 }), syncAt); }
  // Old copy (trigger stopped) → server; refused (rules not published) → server.
  for (const [k, v, why] of [['fake.age', String(30 * 60000), 'stale copy'], ['fake.refuse', '1', 'refused']]) {
    await pg.evaluate(([k, v]) => { localStorage.setItem(k, v); }, [k, v]);
    await pg.reload(); await H.settle(pg, 2500);
    calls.length = 0;
    await run('getCalendarRange', today, addD(today, 7));
    if (!calls.includes('getCalendarRange')) errs.push(why + ': did not go to the server');
    await pg.evaluate(k => localStorage.removeItem(k), k);
  }
  // No flicker on open (2026-12-01 21:36): with the PWA home calendar on, the page is covered from the first paint until
  // the full calendar is up (or 8 s), then shown on it.
  { await pg.evaluate(() => localStorage.setItem('fw.homeCalTest', '1'));
    await pg.reload({ waitUntil: 'domcontentloaded' });
    const c0 = await pg.evaluate(() => [document.documentElement.classList.contains('fw-bootcal'), getComputedStyle(document.body).visibility]);
    if (!c0[0] || c0[1] !== 'hidden') errs.push('open cover: not covered at first paint (' + c0 + ')');
    // 12/13 (faster open): one view from the first line, calendar libraries + font asked for by the shim.
    const c1 = await pg.evaluate(() => [document.documentElement.classList.contains('fw-oneview'), document.querySelectorAll('link[rel=preload][href*="fullcalendar@"]').length, !!document.getElementById('cpFont')]);
    if (!c1[0] || !c1[1] || !c1[2]) errs.push('open cover: one view / early library + font links missing (' + c1 + ')');
    // 12/12: nothing may show through the cover (the 📅 panel's own visibility:visible did: slide-in, dock, full).
    const leak = () => [...document.querySelectorAll('body *')].filter(e => getComputedStyle(e).visibility !== 'hidden').slice(0, 3).map(e => e.id || e.className || e.tagName).join(', ');
    let gone = false, leaked = ''; for (let i = 0; i < 125 && !gone; i++) { await H.settle(pg, 100); const g = await pg.evaluate(l => [!document.documentElement.classList.contains('fw-bootcal'), document.documentElement.classList.contains('fw-bootcal') ? eval('(' + l + ')')() : ''], leak.toString()); gone = g[0]; if (g[1] && !leaked) leaked = g[1]; }
    if (leaked) errs.push('open cover: shows through the cover: ' + leaked);
    if (!gone) errs.push('open cover: still covered after 12.5 s');
    else { const f = await pg.evaluate(() => [getComputedStyle(document.body).visibility, !!(window.fwCalendar && window.fwCalendar.isFull()), !!(window.fwCalendar && window.fwCalendar.api())]);
      if (f[0] === 'hidden') errs.push('open cover: page still hidden');
      if (!f[1] && f[2]) errs.push('open cover: revealed before the full calendar was up'); } // no calendar library here (offline CDN) = the 10 s fallback, which is fine
    await pg.evaluate(() => localStorage.removeItem('fw.homeCalTest')); }
  await ctx.close(); srv.close();
  if (errs.length) { fails += errs.length; console.error('✗ pwa-cal:\n  ' + errs.join('\n  ')); }
  else console.log('✓ pwa-cal: calendar from the database copy (range + main list in server shapes), server outside the window / after an edit until re-copied / stale / refused');
}
return fails;
}
