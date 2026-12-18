// Smoke suite 'pwa-days' (moved verbatim out of tools/smoke.mjs 2026-12-06, D3). Run: SMOKE_ONLY=pwa-days node tools/smoke.mjs
import { readIndexHtml } from '../index-html.mjs';
export default async function (H) {
const { fs, os, path, require, chromium, laDate, today, yday, line, focus, data, imported, stub, html, out, only, b } = H;
let fails = 0;
// Days on the database (2026-11-22, NOTES H4): Today saves to the day doc with the server's hashes, an edit still on
// its way isn't undone by an older server copy, another device's save triggers a sync, an older edit is refused and
// backed up, and offline the days near today stay editable.
if (only('pwa-days')) {
  const { execFileSync } = await import('child_process');
  const http = await import('http');
  const crypto = await import('crypto');
  const md5 = t => crypto.createHash('md5').update(String(t || ''), 'utf8').digest('hex').slice(0, 16);
  const dist = path.join(os.tmpdir(), 'gantt-pwa-days-smoke');
  const cfg = { owner: 'juliussimtim@gmail.com', areas: ['kim', 'days'], apiKey: 'AIzaTEST', authDomain: 'g.firebaseapp.com', projectId: 'g-test', appId: '1:2:web:3' };
  execFileSync('node', ['tools/build-pwa.mjs', dist], { env: { ...process.env, PWA_API_URL: 'https://api.test/exec', PWA_FIREBASE_CONFIG: JSON.stringify(cfg) }, stdio: 'pipe' });
  const dd = JSON.parse(JSON.stringify(data));
  dd.days.forEach(d => { d.th = md5(d.tasks); d.jh = md5(d.journal); d.ph = md5(d.plan); d.hh = md5(d.tho); });
  const td = dd.days.find(d => d.date === today);
  const seed = { date: today, at: 100, tasks: td.tasks, tasksAt: 100, journal: td.journal || '', journalAt: 100, dev: 'x' };
  const FAKE = `if (!window.firebase) window.firebase = (function () {
    const S = window.__fs = { kim: { html: '<div>list</div>', at: 100, base: 0, dev: 'x' }, days: { [${JSON.stringify(today)}]: window.__seedDay || ${JSON.stringify(seed)} },
      backups: [], qcb: null, hold: false, sets: 0 };
    const meta = { fromCache: false, hasPendingWrites: false };
    S.push = () => S.qcb && S.qcb({ docs: Object.keys(S.days).map(d => ({ id: d, data: () => S.days[d], metadata: meta })) });
    const kimDoc = { get: () => Promise.resolve({ exists: true, data: () => S.kim, metadata: meta }), set: r => { S.kim = r; return Promise.resolve(); },
      onSnapshot: () => () => {} };
    const dayDoc = d => ({
      get: () => Promise.resolve({ exists: !!S.days[d], data: () => S.days[d] }),
      set: (rec, o) => {
        S.sets++;
        const cur = S.days[d] || {};
        for (const f of ['tasks', 'journal', 'plan', 'tho']) if (f in rec && !(rec[f + 'At'] > (cur[f + 'At'] || 0))) return Promise.reject({ code: 'permission-denied' });
        if (S.hold) return new Promise(() => {});
        S.last = { keys: Object.keys(rec), prevTasks: cur.tasks };
        S.days[d] = Object.assign(o && o.merge ? cur : {}, rec, { up: Date.now() });
        setTimeout(S.push, 10);
        return Promise.resolve();
      }
    });
    const q = { where: () => q, onSnapshot: (o, cb) => { S.qcb = cb; setTimeout(S.push, 0); return () => {}; } };
    const auth = () => ({ onAuthStateChanged: cb => setTimeout(() => cb({ email: 'juliussimtim@gmail.com' }), 0), signOut: () => {} });
    auth.GoogleAuthProvider = function () { this.setCustomParameters = () => {}; };
    const firestore = () => ({ enablePersistence: () => Promise.resolve(), disableNetwork: () => { S.kicks = (S.kicks || 0) + 1; return Promise.resolve(); }, enableNetwork: () => Promise.resolve(),
      collection: n => n === 'gantt' ? { doc: () => kimDoc } : n === 'ganttDays' ? { doc: dayDoc, where: q.where } : { add: r => { S.backups.push(r); return Promise.resolve(); } } });
    firestore.FieldValue = { serverTimestamp: () => 'SERVER_TS' };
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
  let syncAnswer = { build: 'smoke', ref: {}, inbox: [], days: {} };
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, timezoneId: 'America/Los_Angeles', serviceWorkers: 'block' });
  await ctx.route('https://api.test/**', route => {
    const req = JSON.parse(route.request().postData() || '{}'); calls.push(req.fn);
    const r = req.fn === 'getWorkspaceData' ? dd : req.fn === 'runImports' || req.fn === 'getSyncState' ? syncAnswer : req.fn === 'getFocus' ? focus
      : req.fn === 'getMainCalendarEvents' ? { date: req.a[0], events: [] } : null;
    route.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ ok: true, r }) });
  });
  const pg = await ctx.newPage(); await H.fastClock(pg);
  pg.on('pageerror', e => errs.push('page error: ' + e.message));
  await pg.goto(base + '#k=smokekey'); await H.settle(pg, 3000);
  const ED = `#todayScroll .day-editor[data-date="${today}"]`;
  const type = t => pg.evaluate(([sel, t]) => { const ed = document.querySelector(sel); ed.insertAdjacentHTML('beforeend', '<div>' + t + '</div>'); ed.dispatchEvent(new Event('input', { bubbles: true })); }, [ED, t]);
  const shown = () => pg.evaluate(sel => (document.querySelector(sel) || {}).textContent || '', ED);
  if (!await pg.evaluate(sel => !!document.querySelector(sel), ED)) errs.push('no Today editor for ' + today);
  // Edit → day doc (Today only, server-matching base hash), never the server.
  await type('Typed today'); await H.settle(pg, 1800);
  const d1 = await pg.evaluate(t => { const x = __fs.days[t]; return { tasks: x.tasks, at: x.tasksAt, base: x.tasksBase, last: __fs.last }; }, today);
  if (!/Typed today/.test(d1.tasks || '') || !(d1.at > 100)) errs.push('Today not saved to the day doc: ' + JSON.stringify(d1).slice(0, 160));
  if (d1.base !== md5(d1.last.prevTasks)) errs.push('base hash ≠ server hash of the copy it replaced: ' + d1.base);
  if (d1.last.keys.includes('journal')) errs.push('a Today-only save also wrote Notes');
  if (calls.includes('saveDay')) errs.push('saveDay went to the server');
  // Second save builds on the first (hash from the doc copy = what the app holds).
  await type('Second line'); await H.settle(pg, 1800);
  if (!/Second line/.test(await pg.evaluate(t => __fs.days[t].tasks, today))) errs.push('second save did not reach the doc (hash mismatch?)');
  // S2 (12/8): Send to a day (appendTasksToDay) goes to the day doc, not the server; same line HTML as Code.gs.
  { const d3 = laDate(3); await pg.evaluate(d => { __fs.days[d] = { date: d, at: 100, tasks: '<div>Old line</div>', tasksAt: 100, journal: '', journalAt: 100, dev: 'x' }; }, d3);
    const ok = await pg.evaluate(t => new Promise(r => google.script.run.withSuccessHandler(r).withFailureHandler(e => r('ERR ' + (e.message || e))).appendTasksToDay(t, [{ level: 0, html: 'Sent here', meta: { urg: '2', dur: 15 } }, { level: 1, html: 'Sent sub' }])), d3);
    await H.settle(pg, 400);
    const tk = await pg.evaluate(t => __fs.days[t].tasks, d3);
    if (!tk.startsWith('<div>Old line</div>')) errs.push('appendTasksToDay lost the day\'s lines');
    if (ok !== true) errs.push('appendTasksToDay answer: ' + ok);
    if (calls.includes('appendTasksToDay')) errs.push('appendTasksToDay went to the server');
    if (!tk.includes('<div class="check-line" data-level="0" data-urg="2" data-dur="15"><input type="checkbox"><span class="check-text">Sent here</span></div>') ||
      !tk.includes('<div class="check-line" data-level="1" style="margin-left: 24px;"><input type="checkbox"><span class="check-text">Sent sub</span></div>')) errs.push('appendTasksToDay lines not in the day doc: ' + tk.slice(-200)); }
  // Device copy follows saves (2026-11-28): the next open starts from the saved version, so its first save isn't a conflict.
  await H.settle(pg, 1800);
  const cp = await pg.evaluate(t => { const c = JSON.parse(localStorage.getItem('pwa.initial.v1') || 'null'); const d = c && c.data.days.find(x => x.date === t); return d ? { tasks: d.tasks, th: d.th, srv: __fs.days[t].tasks } : null; }, today);
  if (!cp || !/Second line/.test(cp.tasks || '') || cp.th !== md5(cp.srv) || cp.tasks !== cp.srv) errs.push('device copy did not follow the save: ' + JSON.stringify(cp && { th: cp.th, srvH: md5(cp.srv), same: cp.tasks === cp.srv }));
  // An edit still on its way: an older server copy in a sync answer must not undo it.
  await pg.evaluate(() => { __fs.hold = true; });
  await type('Pending line'); await H.settle(pg, 1500);
  syncAnswer = { build: 'smoke', ref: {}, inbox: [], days: { [today]: { tasks: '<div>older server copy</div>', th: 'zzzz', jh: md5(td.journal) } } };
  await pg.evaluate(() => window.fwSync(false)); await H.settle(pg, 1200);
  const keep = await shown();
  if (!/Pending line/.test(keep) || /older server copy/.test(keep)) errs.push('pending edit undone by an older server copy: ' + keep.slice(-80));
  if (!(await pg.evaluate(() => localStorage.getItem('pwa.days.unconfirmed') || '')).includes('Pending line')) errs.push('pending edit not kept in localStorage');
  syncAnswer = { build: 'smoke', ref: {}, inbox: [], days: {} };
  await pg.evaluate(() => { __fs.hold = false; });
  // Another device saves Notes → a sync runs.
  const before = calls.filter(c => c === 'getSyncState').length;
  await pg.evaluate(t => { const x = __fs.days[t]; x.journal = '<div>From the tablet</div>'; x.journalAt = Date.now() + 5000; x.dev = 'pc'; __fs.push(); }, today);
  await H.settle(pg, 800);
  if (calls.filter(c => c === 'getSyncState').length <= before) errs.push('live sync: other device\'s save did not start a sync');
  // Live timer (12/17): another device starts a timer → it shows here from the same snapshot, no pull / refresh.
  await pg.evaluate(t => { const x = __fs.days[t]; x.tmr = { 'pc-live1': JSON.stringify({ op: 'pc-live1', date: t, at: Date.now() - 6e4, act: 'start', blk: 'sw-live', name: 'From the phone', dev: 'pc' }) }; __fs.push(); }, today);
  await H.settle(pg, 500);
  const lt = await pg.evaluate(() => window.fwTimer ? window.fwTimer.events().filter(e => e.op === 'pc-live1').length : -1);
  if (lt !== 1) errs.push('live timer: another device\'s start not merged (' + lt + ')');
  // Laptop wake (12/18): 'fw-wake' drops and reopens the database link so the live listeners come back at once.
  const kicks = await pg.evaluate(async () => { window.dispatchEvent(new CustomEvent('fw-wake')); await new Promise(r => setTimeout(r, 50)); return __fs.kicks || 0; });
  if (kicks !== 1) errs.push('wake: database link not reconnected (' + kicks + ')');
  // Newest wins: the doc has a newer Today than this edit → refused, copy goes to ganttBackup.
  await pg.evaluate(t => { __fs.days[t].tasksAt = Date.now() + 9e8; }, today);
  syncAnswer = { build: 'smoke', ref: {}, inbox: [], days: {} };
  await pg.evaluate(t => { const x = __fs.days[t]; x.tasks = x.tasks; }, today);
  await type('Too old'); await H.settle(pg, 1800);
  const bk = await pg.evaluate(() => __fs.backups.filter(b => b.area === 'days').map(b => b.field + ':' + b.reason));
  if (!bk.some(b => /^tasks:older edit lost/.test(b))) errs.push('refused edit not backed up: ' + JSON.stringify(bk));
  // Offline: Today (within ± 7 days) and Keep In Mind stay editable; Reference stays read-only.
  await ctx.setOffline(true); await H.settle(pg, 300);
  const off = await pg.evaluate(sel => {
    const ev = () => new InputEvent('beforeinput', { inputType: 'insertText', data: 'x', bubbles: true, cancelable: true });
    const other = [...document.querySelectorAll('[contenteditable="true"]')].find(e => !e.closest('#kimScroll,#todayScroll,#journalScroll,.plan-pad,.thought-pad,#scratchPad'));
    return { today: document.querySelector(sel).dispatchEvent(ev()), other: other ? other.dispatchEvent(ev()) : null, bar: (document.getElementById('pwaOffline') || {}).textContent };
  }, ED);
  if (!off.today) errs.push('offline: Today was blocked');
  if (off.other !== false) errs.push('offline: other editors not read-only');
  if (!/today ± 7 days save/.test(off.bar || '')) errs.push('offline banner text: ' + off.bar);
  await ctx.close();
  // Open → first-save conflict (2026-11-30, Speed Log E): the device copy is older than the other device's last save,
  // and something saves the day right after opening (no typing), while the catch-up sync is still on its way.
  // The save must wait for that sync, so it goes out on top of the latest version: `ok`, not `conflict`.
  {
    const copyDays = dd.days.map(d => Object.assign({}, d));
    const copy = { at: Date.now() - 600000, data: Object.assign({}, dd, { days: copyDays }) };
    delete copy.data.timing;
    const ctx2 = await b.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, timezoneId: 'America/Los_Angeles', serviceWorkers: 'block' });
    await ctx2.addInitScript(([c, sd]) => { try { localStorage.setItem('pwa.key', 'smokekey'); localStorage.setItem('pwa.initial.v1', c); } catch (e) {} window.__seedDay = sd; },
      [JSON.stringify(copy), { ...seed, tasks: seed.tasks + '<div>From the PC</div>', tasksAt: 200 }]);
    const pcH = md5(seed.tasks + '<div>From the PC</div>');
    await ctx2.route('https://api.test/**', async route => {
      const req = JSON.parse(route.request().postData() || '{}');
      if (req.fn === 'getSyncState' || req.fn === 'runImports') await new Promise(ok => setTimeout(ok, 1500)); // slow catch-up
      const r = req.fn === 'getWorkspaceData' ? dd : req.fn === 'runImports' || req.fn === 'getSyncState'
        ? { build: 'smoke', ref: {}, inbox: [], days: { [today]: { tasks: seed.tasks + '<div>From the PC</div>', th: pcH, jh: md5(td.journal) } } }
        : req.fn === 'getFocus' ? focus : req.fn === 'getMainCalendarEvents' ? { date: req.a[0], events: [] } : null;
      route.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ ok: true, r }) });
    });
    const p2 = await ctx2.newPage(); await H.fastClock(p2);
    p2.on('pageerror', e => errs.push('open-save page error: ' + e.message));
    await p2.goto(base);
    await p2.waitForSelector(ED, { timeout: 8000, state: 'attached' }).catch(() => errs.push('open-save: no Today editor'));
    const fromCopy = await p2.evaluate(() => !!(window.__PWA__ && window.__PWA__.fromCache));
    if (!fromCopy) errs.push('open-save: page did not open from the device copy');
    // Automatic change (no typing) right after opening.
    await p2.evaluate(sel => { const ed = document.querySelector(sel); ed.insertAdjacentHTML('beforeend', '<div>Auto line</div>'); saveEditorOwner(ed); }, ED);
    await H.settle(p2, 5000);
    const r2 = await p2.evaluate(([t, sel]) => ({ samples: fwSaveSamples.filter(x => x.kind === 'day').map(x => x.status + (x.held ? '(held)' : '')),
      doc: __fs.days[t].tasks, screen: document.querySelector(sel).textContent }), [today, ED]);
    if (!r2.samples.length || r2.samples[0].startsWith('conflict')) errs.push('open-save: first day save after open = ' + JSON.stringify(r2.samples));
    if (!/From the PC/.test(r2.doc) || !/Auto line/.test(r2.doc)) errs.push('open-save: saved day lost a side: ' + r2.doc.slice(-120));
    if (!/From the PC/.test(r2.screen) || !/Auto line/.test(r2.screen)) errs.push('open-save: screen lost a side');
    await ctx2.close();
  }
  srv.close();
  if (errs.length) { fails += errs.length; console.error('✗ pwa-days:\n  ' + errs.join('\n  ')); }
  else console.log('✓ pwa-days: Today saves to the day doc (server hashes), pending edits survive a sync, live sync + live timer + wake reconnect, newest-wins backup, offline days, first save after open waits for the catch-up (ok, not conflict)');
}
return fails;
}
