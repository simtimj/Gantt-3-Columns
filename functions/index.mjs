/* Cloud Functions entry (docs/NOTES.md → "I. Server jobs → Firebase Cloud Functions", 2026-11-24).
   cal: POST { fn, a } with the app's Firebase sign-in (Authorization: Bearer <ID token>, owner only) → runs one calendar
   edit from cal-core.mjs as the service account the calendars are shared with. Answers { ok, r } | { fallback } | { ok:false, e }.
   calWarm: a free scheduled ping so `cal` is awake while Julius is likely using the app (no 1–3 s cold start).
   .mjs on purpose: clasp pushes .js files to Apps Script. */
import { onRequest } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { google } from 'googleapis';
import { makeCal, Fallback, MAIN, EVENTS_CAL } from './cal-core.mjs';
import { makeAi } from './ai-core.mjs';
import { makeWatch } from './watch-core.mjs';
import { makeWatchTimer } from './timer-core.mjs';

initializeApp();
const OWNER = 'juliussimtim@gmail.com';
const ORIGINS = ['https://simtimj.github.io'];
const REGION = 'us-west1';
const SA = 'gantt-functions@gantt-2ee94.iam.gserviceaccount.com'; // runtime service account; the calendars are shared with it (NOTES I)

let api = null, aiRun = null, aiOps = null;
// One runner per warm instance (keeps its 60 s config cache); it creates events through this request's calendar ops.
function ai(ops) {
  aiOps = ops;
  if (!aiRun) aiRun = makeAi({ calPanelCreateEvent: q => aiOps.calPanelCreateEvent(q) }, getFirestore());
  return aiRun;
}
function calendar() {
  if (!api) api = google.calendar({ version: 'v3', auth: new google.auth.GoogleAuth({ scopes: ['https://www.googleapis.com/auth/calendar'] }) });
  return api;
}

export const cal = onRequest({ region: REGION, serviceAccount: SA, memory: '256MiB', timeoutSeconds: 30, maxInstances: 3 }, async (req, res) => {
  const origin = req.get('origin') || '';
  if (ORIGINS.includes(origin)) { res.set('Access-Control-Allow-Origin', origin); res.set('Vary', 'Origin'); }
  res.set('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  res.set('Access-Control-Allow-Methods', 'POST');
  if (req.method === 'OPTIONS') return res.status(204).send('');
  if (req.method === 'GET' && req.query.warm) return res.json({ ok: true, warm: true });
  // Health check (deploy workflow): can it reach each calendar and the copy? Yes / no only, never event details.
  if (req.method === 'GET' && req.query.check) {
    const out = {}, api = calendar();
    for (const [k, id] of [['main', MAIN], ['events', EVENTS_CAL]]) {
      try { await api.events.list({ calendarId: id, maxResults: 1, timeMin: new Date().toISOString() }); out[k] = true; } catch (e) { out[k] = 'no (' + (e.code || e.message) + ')'; }
    }
    try { out.copy = (await getFirestore().doc('ganttCal/meta').get()).exists; } catch (e) { out.copy = 'no (' + e.message + ')'; }
    // Which database parts the Apps Script side has written (exists + how old, minutes).
    if (req.query.check === '2') {
      const fdb = getFirestore(), age = d => d.exists ? Math.round((Date.now() - (Number(d.data().at) || 0)) / 60000) : null;
      for (const p of ['gantt/kim', 'ganttCal/meta', 'gantt/calEvents', 'gantt/planMeta', 'gantt/inboxMeta', 'gantt/timerMeta', 'gantt/calBacklog', 'ganttFocus/main', 'gantt/calMeta', 'gantt/planLinks']) {
        try { const d = await fdb.doc(p).get(); out[p] = d.exists ? 'yes, ' + age(d) + ' min' : 'no'; } catch (e) { out[p] = 'err'; }
      }
      for (const c of ['ganttDays', 'ganttRef', 'ganttInbox', 'ganttPlan', 'ganttCal', 'ganttBacklogOps']) {
        try { out[c] = (await fdb.collection(c).count().get()).data().count; } catch (e) { out[c] = 'err'; }
      }
    }
    return res.json(out);
  }
  if (req.method !== 'POST') return res.status(405).json({ ok: false, e: 'POST only' });
  /* Watch (2026-12-08, functions/watch-core.mjs): no Firebase sign-in on the watch — a paired device key (header
     X-Gaunt-Watch) that can only add by voice, undo its own last add and (12/19) drive the timer. Pairing needs a code the owner made. */
  const body0 = typeof req.body === 'string' ? (() => { try { return JSON.parse(req.body || '{}'); } catch (e) { return {}; } })() : req.body || {};
  if (['watchPair', 'watchAdd', 'watchUndo', 'watchTimer', 'watchTimerDo'].includes(body0.fn)) {
    const w = makeWatch(getFirestore());
    try {
      if (body0.fn === 'watchPair') return res.json({ ok: true, r: await w.watchPair(body0) });
      const k = await w.check(req.get('x-gaunt-watch') || body0.key);
      if (!k) return res.status(401).json({ ok: false, e: 'Watch not paired — pair it again in Gaunt' });
      // Timer remote (12/19, functions/timer-core.mjs): read the running block + Up next / one tap or 🎤 on them.
      if (body0.fn === 'watchTimer') return res.json({ ok: true, r: await makeWatchTimer(getFirestore()).watchTimer() });
      if (body0.fn === 'watchTimerDo') return res.json({ ok: true, r: await makeWatchTimer(getFirestore()).watchTimerDo(body0) });
      const ops = makeCal(calendar(), getFirestore()).OPS;
      if (body0.fn === 'watchAdd') {
        const id = 'w' + (String(body0.id || '').replace(/[^\w-]/g, '').slice(0, 40) || Date.now().toString(36));
        const r = await ai(ops).aiCommand({ text: body0.text, id, defColor: 'yellow' });
        await w.remember(id, k.h, r.created);
        return res.json({ ok: true, r: { reply: r.reply, clarify: !!r.clarify, n: (r.created || []).length, id } });
      }
      const ev = await w.undoList(body0.id, k.h); let n = 0;
      for (const e of ev) { try { await ops.calPanelDeleteEvent(e); n++; } catch (x) { console.warn('watch undo: ' + x.message); } }
      return res.json({ ok: true, r: { undone: n } });
    } catch (e) { return res.json({ ok: false, e: e.message || String(e) }); }
  }
  try {
    const tok = String(req.get('authorization') || '').replace(/^Bearer\s+/i, '');
    const who = await getAuth().verifyIdToken(tok);
    if (String(who.email || '').toLowerCase() !== OWNER || !who.email_verified) return res.status(403).json({ ok: false, e: 'Not allowed' });
  } catch (e) { return res.status(401).json({ ok: false, e: 'Sign in again' }); }
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const ops = makeCal(calendar(), getFirestore()).OPS;
  // Gaunt AI (2026-11-29, NOTES "Gaunt AI"): aiCommand / aiStats. Never falls back to Apps Script (it has no AI).
  if (body.fn === 'watchPairStart' || body.fn === 'watchList' || body.fn === 'watchUnpair') {
    try { return res.json({ ok: true, r: await makeWatch(getFirestore())[body.fn](...(Array.isArray(body.a) ? body.a : [])) }); }
    catch (e) { return res.json({ ok: false, e: e.message || String(e) }); }
  }
  if (body.fn === 'aiCommand' || body.fn === 'aiStats') {
    try { return res.json({ ok: true, r: await ai(ops)[body.fn](...(Array.isArray(body.a) ? body.a : [])) }); }
    catch (e) { return res.json({ ok: false, e: e.message || String(e) }); }
  }
  const f = ops[body.fn];
  if (!f) return res.json({ fallback: 'not here: ' + body.fn });
  const t0 = Date.now();
  try {
    const r = await f(...(Array.isArray(body.a) ? body.a : []));
    return res.json({ ok: true, r, ms: Date.now() - t0 });
  } catch (e) {
    if (e instanceof Fallback || e.fallback) return res.json({ fallback: e.message });
    // Calendar API refused (calendar not shared with the service account yet, API off…) → Apps Script does it.
    if (e.code === 403 || e.code === 401 || /insufficient|forbidden|not been used|disabled/i.test(e.message || '')) return res.json({ fallback: 'calendar access: ' + e.message });
    // Google hiccup: Apps Script retries it — except a create, which may already exist (the app retries this one instead).
    // planSchedule too: a retry on the function finds the task's tagged event; Apps Script could make a second one.
    // calRestoreArchived (S1, 12/6) too: the event may already be back, Apps Script would add a second copy.
    if (Number(e.code) >= 500 && !['calPanelCreateEvent', 'calPanelCreateMany', 'planSchedule', 'calRestoreArchived'].includes(body.fn)) return res.json({ fallback: 'calendar error ' + e.code });
    return res.json({ ok: false, e: e.message || String(e) });
  }
});

// Every 5 min, 6 am–11 pm Pacific: wakes `cal` (a GET ?warm=1 to its own URL).
export const calWarm = onSchedule({ region: REGION, schedule: '*/5 6-23 * * *', timeZone: 'America/Los_Angeles', retryCount: 0 }, async () => {
  const url = 'https://' + REGION + '-' + process.env.GCLOUD_PROJECT + '.cloudfunctions.net/cal?warm=1';
  try { await fetch(url); } catch (e) { console.warn('warm ping: ' + e.message); }
});

// Faster calendar pickup (2026-12-06, speed): every minute 6 am–11:59 pm Pacific, changes made outside Gaunt go into
// the calendar copy (cal-core pull: updatedMin list per picked calendar; quiet minute = no month reads).
export const calPullTick = onSchedule({ region: REGION, serviceAccount: SA, schedule: '* 6-23 * * *', timeZone: 'America/Los_Angeles',
  memory: '256MiB', timeoutSeconds: 50, retryCount: 0 }, async () => {
  try { const r = await makeCal(calendar(), getFirestore()).pull(); if (r.skip && r.skip.length) console.warn('pull skipped: ' + r.skip.join('; ')); }
  catch (e) { console.warn('pull: ' + e.message); }
});
