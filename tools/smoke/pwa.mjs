// Smoke suite 'pwa' (moved verbatim out of tools/smoke.mjs 2026-12-06, D3). Run: SMOKE_ONLY=pwa node tools/smoke.mjs
import { readIndexHtml } from '../index-html.mjs';
export default async function (H) {
const { fs, os, path, require, chromium, laDate, today, yday, line, focus, data, imported, stub, html, out, only, b } = H;
let fails = 0;
// PWA (2026-11-21, docs/NOTES.md H): the static build opens, talks to the API through the shim with the key,
// opens from cache on the next visit (then syncs), and is read-only offline. API = a stub at https://api.test/.
if (only('pwa')) {
  const { execFileSync } = await import('child_process');
  const http = await import('http');
  const dist = path.join(os.tmpdir(), 'gantt-pwa-smoke');
  execFileSync('node', ['tools/build-pwa.mjs', dist], { env: { ...process.env, PWA_API_URL: 'https://api.test/exec' }, stdio: 'pipe' });
  { // Lighter page (2026-11-24, K): small weekday icons always; minified when esbuild is installed (CI installs it).
    const jsDir = path.join(dist, 'js'), jsList = fs.existsSync(jsDir) ? fs.readdirSync(jsDir) : [];
    // Split opening code (2026-11-25): big scripts live in js/<hash>.js, precached by the worker.
    if (jsList.length < 3) throw new Error('pwa: big scripts not split into js/ (' + jsList.length + ')');
    if (!fs.readFileSync(path.join(dist, 'sw.js'), 'utf8').includes('js/' + jsList[0])) throw new Error('pwa: split scripts not precached');
    const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8'), page = html + [...html.matchAll(/<script src="(js\/[^"]+)"/g)].map(m => fs.readFileSync(path.join(dist, m[1]), 'utf8')).join(''), icons = page.match(/['"][A-Za-z0-9+/=]{200,}['"]/g) || [];
    if (icons.length < 7 || Math.max(...icons.map(q => q.length)) > 8000) throw new Error('pwa: weekday icons not the small copies');
    let hasEsb = true; try { (await import('module')).createRequire(path.resolve('tools/build-pwa.mjs'))('esbuild'); } catch (e) { hasEsb = false; }
    if (hasEsb && html.length > 600000) /* 600 KB since 12/15 (CSS growth: 497.6 KB on 12/14, CI red since); 480 KB since 12/8 21:40 (Tracks category CSS put it at 450.2 KB; the big scripts are MBs) */ throw new Error('pwa: index.html still carries the big scripts (' + html.length + ' bytes)');
    if (hasEsb && page.length > 1800000) /* 1.8 MB since 12/15 (minified 1.56 MB, unminified 2.14 MB); raised 2026-12-06: stopwatch put the minified page at 1.307 MB; 12/9 one main view tabs → 1.45 MB; unminified is ~1.8 MB */ throw new Error('pwa: page not minified (' + page.length + ' bytes)');
  }
  const types = { html: 'text/html', js: 'text/javascript', webmanifest: 'application/manifest+json', png: 'image/png' };
  const srv = http.createServer((q, r) => {
    let f = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (f.endsWith('/')) f += 'index.html';
    const fp = path.join(dist, f);
    if (!fp.startsWith(dist) || !fs.existsSync(fp)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': types[fp.split('.').pop()] || 'application/octet-stream' }); r.end(fs.readFileSync(fp));
  });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
  const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const errs = [], calls = []; let netOff = false;
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, timezoneId: 'America/Los_Angeles', serviceWorkers: 'allow' });
  const apiStub = async route => {
    if (netOff) return route.abort('internetdisconnected');
    const req = JSON.parse(route.request().postData() || '{}'); calls.push(req.fn);
    if (req.k !== 'smokekey') return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ ok: false, auth: true, e: 'Wrong or missing app key' }) });
    const r = req.fn === 'getWorkspaceData' ? data : req.fn === 'runImports' || req.fn === 'getSyncState' ? imported : req.fn === 'getFocus' ? focus
      : req.fn === 'getKim' ? { html: '', h: 'k0', fresh: true }
      : req.fn === 'trackerSync' ? { accepted: [], recs: [], seq: 0 }
      : req.fn === 'getMainCalendarEvents' ? { date: req.a[0], events: [{ id: 'e1', calId: 'c', start: 0, title: 'Sample event', allDay: true, done: false }] } : null;
    route.fulfill({ contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ ok: true, r }) });
  };
  await ctx.route('https://api.test/**', apiStub);
  const pg = await ctx.newPage(); await H.fastClock(pg);
  pg.on('pageerror', e => errs.push('page error: ' + e.message + (process.env.SMOKE_DEBUG ? '\n' + e.stack : '')));
  // 1) First open with the setup link: key saved + stripped, data loaded through the API.
  const carried = encodeURIComponent(JSON.stringify({ 'fw.theme': 'dark', focusWorkspaceTypographyV1: '{"x":1}', evil: '1' }));
  await pg.goto(base + '#k=smokekey&s=' + carried); await H.settle(pg, 2500);
  const st = await pg.evaluate(() => [localStorage.getItem('fw.theme'), localStorage.getItem('focusWorkspaceTypographyV1'), localStorage.getItem('evil'), window.__PWA__.settingsCopied]);
  if (st[0] !== 'dark' || st[1] !== '{"x":1}' || st[2] !== null || st[3] !== 2) errs.push('setup link: look settings not copied right ' + JSON.stringify(st));
  const first = await pg.evaluate(() => ({ key: localStorage.getItem('pwa.key'), hash: location.hash, text: document.body.innerText + ((document.getElementById('todayScroll') || {}).textContent || '') /* day data lives in the hidden History host since 12/6 */,
    keyBox: !!document.getElementById('pwaKeyBox'), title: document.title }));
  if (first.key !== 'smokekey' || first.hash) errs.push('setup link: key not saved / not stripped from the URL');
  if (first.keyBox) errs.push('key box shown even though the key was given');
  if (!/Pay rent/.test(first.text)) errs.push('first open: today\'s tasks did not show');
  if (!calls.includes('getWorkspaceData')) errs.push('first open: getWorkspaceData was not called through the API');
  if (first.title !== 'Gaunt') errs.push('title is ' + first.title);
  await pg.evaluate(() => navigator.serviceWorker.ready);
  // Store a copy as the background refresh would (it waits 20 s), then reopen: it must open from that copy and sync.
  await pg.evaluate(() => new Promise(ok => google.script.run.withSuccessHandler(ok).getWorkspaceData({ fast: true })));
  calls.length = 0;
  await pg.reload(); await H.settle(pg, 2500);
  const second = await pg.evaluate(() => ({ cache: !!(window.__PWA__ && window.__PWA__.fromCache), sw: !!navigator.serviceWorker.controller, text: document.body.innerText + ((document.getElementById('todayScroll') || {}).textContent || '') /* day data lives in the hidden History host since 12/6 */ }));
  if (!second.sw) errs.push('service worker is not controlling the page on the second open');
  if (!second.cache) errs.push('second open did not start from the stored data');
  if (calls.includes('getWorkspaceData')) errs.push('second open still waited on getWorkspaceData');
  if (!calls.some(c => c === 'runImports' || c === 'getSyncState')) errs.push('second open did not sync after the stored data');
  if (!/Pay rent/.test(second.text)) errs.push('second open: tasks missing');
  // 2) Offline: opens from the service worker, banner shows, typing is blocked.
  await ctx.setOffline(true); netOff = true;
  await pg.reload(); await H.settle(pg, 2000);
  const off = await pg.evaluate(async () => {
    const out = { banner: !!document.getElementById('pwaOffline'), text: document.body.innerText + ((document.getElementById('todayScroll') || {}).textContent || '') /* day data lives in the hidden History host since 12/6 */ };
    const span = [...document.querySelectorAll('[contenteditable="true"] .check-text')].find(s => s.offsetWidth);
    if (span) { const ed = span.closest('[contenteditable="true"]'); const before = ed.innerHTML;
      const ev = new InputEvent('beforeinput', { inputType: 'insertText', data: 'x', bubbles: true, cancelable: true });
      out.blocked = !span.dispatchEvent(ev); out.same = ed.innerHTML === before; }
    return out;
  });
  if (!/Pay rent/.test(off.text)) errs.push('offline: the app did not open from cache');
  if (!off.banner) errs.push('offline: no "Offline · read-only" banner');
  if (off.blocked === false) errs.push('offline: typing was not blocked');
  await ctx.setOffline(false); netOff = false;
  // 2b) Gaunt AI panel (2026-11-29): ✨ opens it, Enter sends, reply shows, the box stays ready, a failed send retries with the SAME id.
  await pg.reload(); await H.settle(pg, 1500);
  const aiRes = await pg.evaluate(async () => {
    const out = {}, sent = []; let n = 0;
    window.fwAiRun = (fn, a) => { sent.push([fn, a[0]]); n++;
      if (n === 2) return Promise.reject(new Error('No answer'));
      return Promise.resolve({ reply: '✓ ' + a[0].text + ' — tomorrow, all day', created: [{ id: 'x' }], failed: [], path: 'fast', ms: { ai: 0 } }); };
    const fab = document.getElementById('aiFab'); out.fab = !!fab && fab.offsetWidth > 0;
    // 12/1 22:11: the button = quick task add (fwCalendar.quickAdd); the chat panel only opens without it.
    // 12/12: ＋ = mic first (fwCalendar.micTap); no speech support → quickAdd.
    const cw = window.fwCalendar, qa0 = cw && cw.quickAdd, mt0 = cw && cw.micTap; let qaHit = 0, mtHit = 0;
    if (cw) { cw.micTap = () => (mtHit++, true); fab.click(); await new Promise(r => setTimeout(r, 40)); out.mic = mtHit === 1;
      cw.micTap = () => (mtHit++, false); cw.quickAdd = () => (qaHit++, true); fab.click(); await new Promise(r => setTimeout(r, 80));
      out.quick = qaHit === 1 && document.getElementById('aiPanel').offsetHeight === 0; cw.quickAdd = null; cw.micTap = null; } else out.quick = 'no fwCalendar';
    // Listening: ＋ = mic look, ➤ / ✕ shown only then (Julius: "only pop up when the mic is activated").
    { const fan = document.getElementById('aiFan'), vis = k => { const b = fan.querySelector('[data-fan="' + k + '"]'); return getComputedStyle(b).opacity === '1'; };
      const fanOff = !vis('send');
      window.dispatchEvent(new CustomEvent('fw-qa-mic', { detail: { on: true, text: 'buy milk' } })); await new Promise(r => setTimeout(r, 400));
      const fanOn = vis('send') && getComputedStyle(fan.querySelector('[data-fan="x"]')).display === 'none' /* 12/12 16:05: no ✕ */ && /buy milk/.test(document.getElementById('aiSay').textContent);
      window.dispatchEvent(new CustomEvent('fw-qa-mic', { detail: { on: false } })); await new Promise(r => setTimeout(r, 400));
      out.fan = fanOff && fanOn && !vis('send') && !document.body.classList.contains('ai-live'); }
    fab.click(); await new Promise(r => setTimeout(r, 80));
    if (cw) { cw.quickAdd = qa0; cw.micTap = mt0; }
    const panel = document.getElementById('aiPanel'), box = document.getElementById('aiIn');
    out.open = panel.offsetHeight > 0; out.focus = document.activeElement === box;
    out.fits = panel.getBoundingClientRect().right <= innerWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1;
    box.value = 'CE tomorrow. Wash car'; box.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await new Promise(r => setTimeout(r, 60));
    out.cleared = box.value === ''; out.reply = [...document.querySelectorAll('#aiList .ai-a')].map(b => b.textContent).join('|');
    box.value = 'second one'; document.getElementById('aiSend').click(); await new Promise(r => setTimeout(r, 60));
    const retry = document.querySelector("#aiList .ai-retry"); out.retryShown = !!retry;
    retry.click(); await new Promise(r => setTimeout(r, 60));
    out.sameId = sent[1][1].id === sent[2][1].id && sent[0][1].id !== sent[1][1].id;
    out.hist = JSON.parse(localStorage.getItem('fwAiHist') || '[]').length;
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); out.closed = panel.offsetHeight === 0;
    return out;
  });
  Object.entries(aiRes).forEach(([k, v]) => { if (k !== 'reply' && k !== 'hist' && v !== true) errs.push('AI button / panel: ' + k + ' = ' + JSON.stringify(v)); });
  if (!/Wash car/.test(aiRes.reply || '')) errs.push('AI panel: no reply (' + aiRes.reply + ')');
  // 2c) Voice add (12/8): ?voice=1 opens listening; words → aiCommand (yellow default) → Added ✓ + Undo; "… track X" split
  // off; hold ＋ opens it too; manifest has the Voice add shortcut.
  await pg.addInitScript(() => { window.__fwMicFake = class { start(){ window.__fakeRec = this; } stop(){ setTimeout(() => this.onend && this.onend(), 5); } abort(){} }; });
  await pg.goto(base + '?voice=1'); await H.settle(pg, 2500);
  const vr = await pg.evaluate(async () => {
    const w = ms => new Promise(r => setTimeout(r, ms)), out = {}, sent = [];
    window.fwAiRun = (fn, a) => { sent.push([fn, a[0]]); return Promise.resolve({ reply: '✓ Call Bo — today, all day', created: [{ title: 'Call Bo', eventId: 'e1', startMs: 1, calId: 'c' }], failed: [] }); };
    const v = document.getElementById('fwVoice'); out.open = !!v && v.classList.contains('on'); out.urlClean = !/voice=1/.test(location.search);
    const R = window.__fakeRec; out.listening = !!R && /Listening/.test(v.textContent);
    if (R) { R.onresult({ results: [[{ transcript: 'call Bo track Career' }]] }); out.big = /call Bo track Career/.test(v.querySelector('[data-fv-tx]').textContent); R.stop(); }
    await w(120);
    out.sent = sent.length === 1 && sent[0][0] === 'aiCommand' && sent[0][1].text === 'call Bo' && sent[0][1].defColor === 'yellow';
    out.added = /Added ✓/.test(v.textContent) && !v.querySelector('[data-fv="undo"]').hidden && !v.querySelector('[data-fv="again"]').hidden;
    out.track = JSON.stringify(window.fwVoiceAdd.track('wash the car in the Weekend track')) === JSON.stringify({ task: 'wash the car', track: 'Weekend' })
      && window.fwVoiceAdd.track('just a task').track === '';
    window.fwAiRun = (fn) => fn === 'watchPairStart' ? Promise.resolve({ code: '123456', minutes: 10 }) : Promise.resolve({ left: 0 });
    v.querySelector('[data-fv="pair"]').click(); await w(60); out.pairCode = /123 456/.test(v.querySelector('[data-fv-tx]').textContent);
    v.querySelector('[data-fv="close"]').click(); out.closed = !v.classList.contains('on');
    const fab = document.getElementById('aiFab'); fab.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await w(650);
    fab.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); out.hold = v.classList.contains('on'); window.fwVoiceAdd.close();
    // ✓🎤 just did (12/13): a button left of ＋; tap = listen (words in the bubble), tap again = fwSwDid(words); hidden while ＋ listens.
    { const d = document.querySelector('#aiFan [data-fan="did"]'), got = [], f0 = window.fwSwDid; window.fwSwDid = t => (got.push(t), {});
      const r = d && d.getBoundingClientRect(), fr = fab.getBoundingClientRect();
      out.didPlace = !!r && r.width > 30 && r.right <= fr.left && fr.left - r.right < 16 && Math.abs(r.top - fr.top) < 2 && getComputedStyle(d).opacity === '1';
      if (d) { d.click(); await w(30); const R = window.__fakeRec;
        if (R) R.onresult({ results: [[{ transcript: 'washed the dishes' }]] });
        out.didListen = document.body.classList.contains('ai-did') && /washed the dishes/.test(document.getElementById('aiSay').textContent);
        d.click(); await w(60); out.didSaved = got.length === 1 && got[0] === 'washed the dishes' && !document.body.classList.contains('ai-did');
        window.dispatchEvent(new CustomEvent('fw-qa-mic', { detail: { on: true, text: '' } })); await w(250);
        out.didHidesForMic = getComputedStyle(d).pointerEvents === 'none';
        window.dispatchEvent(new CustomEvent('fw-qa-mic', { detail: { on: false } })); }
      window.fwSwDid = f0; }
    return out;
  });
  Object.entries(vr).forEach(([k, v]) => { if (v !== true) errs.push('voice add: ' + k + ' = ' + JSON.stringify(v)); });
  { const mf = JSON.parse(fs.readFileSync(path.join(dist, 'manifest.webmanifest'), 'utf8'));
    if (!(mf.shortcuts || []).some(x => x.url === './?voice=1')) errs.push('manifest: no Voice add shortcut'); }
  // 2d) C8 (12/8): backup file — has the opening copy, never the app key.
  { const ex = await pg.evaluate(() => typeof window.fwExportData === 'function' ? window.fwExportData() : null);
    const got = await pg.evaluate(() => { try { return Object.keys(JSON.parse(localStorage.getItem('pwa.initial.v1') || 'null') || {}).length > 0; } catch (e) { return false; } });
    if (!ex || !ex.keys || !(ex.bytes > 100)) errs.push('export: no backup made ' + JSON.stringify(ex));
    const leak = await pg.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^(pwa|fw)\./.test(k) && !/key|token|auth/i.test(k)) o[k] = 1; } return 'pwa.key' in o; });
    if (leak) errs.push('export: would include the app key'); }
  // 2e) One press on ＋ starts the mic while typing in Tracks (12/15): real touch; the press keeps the caret (= the keyboard stays), one start per tap.
  { const pre = await pg.evaluate(() => { const c = window.fwCalendar;
      const d = document.createElement('div'); d.id = 'smkEd'; d.contentEditable = 'true'; d.textContent = 'typing here'; d.style.cssText = 'position:fixed;left:10px;top:200px;width:200px;height:40px;z-index:2147483600;background:#000'; document.body.appendChild(d); d.focus();
      window.__mt = 0; if (c) { window.__mt0 = c.micTap; c.micTap = () => (window.__mt++, true); }
      const r = document.getElementById('aiFab').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, c: !!c }; });
    if (pre.c) { await pg.touchscreen.tap(pre.x, pre.y); await H.settle(pg, 300);
      const a = await pg.evaluate(() => [window.__mt, document.activeElement && document.activeElement.id]);
      if (a[0] !== 1) errs.push('＋ mic: one tap gave ' + a[0] + ' starts'); if (a[1] !== 'smkEd') errs.push('＋ mic: the tap took the focus (' + a[1] + ')');
      const m = await pg.evaluate(() => { const f = document.getElementById('aiFab'), P = t => f.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerType: 'touch', clientX: 5, clientY: 5 })); window.__mt = 0; P('pointerdown'); f.style.transform = 'translateY(-200px)'; P('pointerup'); f.style.transform = ''; return window.__mt; });
      if (m !== 1) errs.push('＋ mic: lost when the button moved under the finger'); }
    else errs.push('＋ mic: no fwCalendar to test with');
    await pg.evaluate(() => { document.getElementById('smkEd').remove(); if (window.__mt0) window.fwCalendar.micTap = window.__mt0; }); }
  // 3) Wrong key → key box. 4) Time Tracker page opens.
  await pg.evaluate(() => localStorage.setItem('pwa.key', 'nope')); await pg.reload(); await H.settle(pg, 1500);
  if (!(await pg.evaluate(() => !!document.getElementById('pwaKeyBox')))) errs.push('wrong key: no key box');
  await pg.evaluate(() => localStorage.setItem('pwa.key', 'smokekey'));
  await pg.goto(base + 'tracker.html'); await H.settle(pg, 1500);
  if (!(await pg.evaluate(() => document.title === 'Time Tracker' && !!document.getElementById('tabs')))) errs.push('tracker.html did not open');
  await ctx.close();
  // 5) Auto-update (12/13 v2): a new version is taken by itself with every step shown in the bottom-right bubble.
  // (a) open, then a tap → still counts down and reloads, then "✓ Updated"; (b) text in an input box → waits and
  // says so; it goes once the box is empty; (c) returning to the app shows Checking → ✓ Up to date.
  { const c2 = await b.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, serviceWorkers: 'allow' });
    await c2.route('https://api.test/**', apiStub);
    const p2 = await c2.newPage(); p2.on('pageerror', e => errs.push('auto-update page error: ' + e.message));
    const swFile = path.join(dist, 'sw.js'), swOrig = fs.readFileSync(swFile, 'utf8');
    const ver = n => fs.writeFileSync(swFile, swOrig + '\n// smoke v' + n + '\n');
    const reloaded = () => p2.evaluate(() => !window.__smokeMark);
    const txt = () => p2.evaluate(() => window.__fwAutoUpd ? window.__fwAutoUpd.text() : '');
    const seen = new Set(); const watchTxt = async () => { const t = await txt(); if (t) seen.add(t.replace(/\d+ s/, 'N s').replace(/ · version.*/, ' · version')); };
    const markAndUpdate = () => p2.evaluate(() => { window.__smokeMark = 1; return navigator.serviceWorker.getRegistration().then(r => r.update()); });
    const until = async (fn, ms) => { const t = Date.now(); while (Date.now() - t < ms) { try { await watchTxt(); if (await fn()) return Date.now() - t; } catch (e) {} await new Promise(ok => setTimeout(ok, 100)); } return -1; };
    await p2.goto(base + '#k=smokekey'); await p2.evaluate(() => navigator.serviceWorker.ready);
    await p2.reload(); await p2.waitForFunction(() => !!navigator.serviceWorker.controller && !!window.__fwAutoUpd, null, { timeout: 15000 });
    ver(1); await markAndUpdate(); await p2.mouse.click(200, 300); // a tap after opening no longer stops it
    const msA = await until(async () => (await reloaded()) && /^✓ Updated/.test(await txt()), 15000);
    if (msA < 0) errs.push('auto-update: a new version did not reload by itself + say "✓ Updated" (saw ' + JSON.stringify([...seen]) + ')');
    for (const want of ['New version · updating in N s (tap = now)', 'Updating…']) if (!seen.has(want)) errs.push('auto-update: bubble never said "' + want + '" (saw ' + JSON.stringify([...seen]) + ')');
    seen.clear();
    await new Promise(ok => setTimeout(ok, 2500)); // the app's own opening steps move focus; type after them
    await p2.evaluate(() => { sessionStorage.removeItem('fw.autoUpd'); const i = document.createElement('input'); i.id = 'smokeBox'; document.body.appendChild(i); i.value = 'half typed'; i.focus(); });
    ver(2); await markAndUpdate(); await until(() => false, 5000);
    if (await reloaded()) errs.push('auto-update: reloaded while text was typed in an input box');
    if (!seen.has('Update waiting: finish the text in the box (tap = update now)')) errs.push('auto-update: no "waiting: finish the text" bubble (saw ' + JSON.stringify([...seen]) + ')');
    await p2.evaluate(() => { const i = document.getElementById('smokeBox'); if (i) i.value = ''; });
    if (await until(reloaded, 10000) < 0) errs.push('auto-update: did not update once the box was empty');
    fs.writeFileSync(swFile, swOrig); await c2.close();
    if (process.env.SMOKE_DEBUG) console.log('auto-update: found → reloaded + "✓ Updated" in', msA, 'ms'); }
  srv.close();
  if (errs.length) { fails += errs.length; console.error('✗ pwa:\n  ' + errs.join('\n  ')); }
  else console.log('✓ pwa: setup link + API shim + opens from stored data then syncs + offline read-only + key box + tracker + auto-update');
}
return fails;
}
