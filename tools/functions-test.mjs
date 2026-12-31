// Cloud Function calendar edits (functions/cal-core.mjs, NOTES I): fake Calendar API + fake Firestore. No Google access.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as core from '../functions/cal-core.mjs';

// Constants match the Apps Script side.
const code = fs.readFileSync('Code.gs', 'utf8');
assert.ok(code.includes("'" + core.MAIN + "'") && code.includes("'" + core.EVENTS_CAL + "'"), 'calendar ids = Code.gs EVENT_CALENDARS');
assert.ok(code.includes("const URG_EVENT_COLOR_ = { '1': '11', '2': '5', '3': '9' };"), 'urgency colors = Code.gs');
Object.entries(core.COLORS).forEach(([k, v]) => assert.ok(new RegExp("'" + k + "': '" + v + "'").test(code), 'color ' + k));
assert.ok(code.includes("const CAL_ORD_TAG = 'fwOrd'") && code.includes("const CAL_SCHED_TAG = 'fwSched'") && code.includes("const CAL_TID_TAG = 'fwTid', CAL_TT_TAG = 'fwTt';"), 'tag names');

// Time zone: wall time ↔ ms, across DST.
assert.equal(core.isoLocal(core.wallMs(2026, 11, 24, 9, 30)), '2026-11-24T09:30:00-08:00');
assert.equal(core.isoLocal(core.wallMs(2026, 7, 4, 18, 0)), '2026-07-04T18:00:00-07:00');
assert.equal(core.ymd(core.dayMs('2026-03-08')), '2026-03-08'); // DST starts
assert.equal(core.dayMs('2026-11-01'), Date.parse('2026-11-01T07:00:00Z')); // DST ends that day: midnight is still PDT
assert.equal(core.plainDesc('<p>Hi&amp;bye</p><br><a href="https://x.y">link</a>'), 'Hi&bye\n\nlink https://x.y');

// ---- fakes
function fakeCal() {
  const S = { items: {}, n: 0, calls: [] };
  const key = (c, id) => c + '/' + id;
  const st = i => core.startOf(i);
  const events = {
    async list(q) {
      S.calls.push('list');
      if (q.privateExtendedProperty) { const [k, v] = q.privateExtendedProperty.split('='); return { data: { items: Object.values(S.items).filter(i => i.cal === q.calendarId && ((i.extendedProperties || {}).private || {})[k] === v).map(i => JSON.parse(JSON.stringify(i))) } }; }
      const lo = Date.parse(q.timeMin), hi = Date.parse(q.timeMax);
      if (q.updatedMin) S.calls.push('pull:' + q.calendarId);
      if (S.deny && S.deny.includes(q.calendarId)) throw Object.assign(new Error('Not Found'), { code: 404 });
      return { data: { items: Object.values(S.items).filter(i => i.cal === q.calendarId && (q.iCalUID === undefined || i.iCalUID === q.iCalUID) && st(i) >= lo && st(i) < hi &&
        (!q.updatedMin || Date.parse(i.updated || 0) >= Date.parse(q.updatedMin)) && (q.showDeleted || i.status !== 'cancelled')).map(i => JSON.parse(JSON.stringify(i))) } };
    },
    async get(q) { return { data: JSON.parse(JSON.stringify(S.items[key(q.calendarId, q.eventId)])) }; },
    async insert(q) {
      S.calls.push('insert');
      const id = 'e' + (++S.n), it = Object.assign({}, q.requestBody, { id, iCalUID: id + '@google.com', cal: q.calendarId, htmlLink: 'https://cal/' + id, status: 'confirmed' });
      S.items[key(q.calendarId, id)] = it; return { data: JSON.parse(JSON.stringify(it)) };
    },
    async patch(q) {
      S.calls.push('patch');
      if (S.refusePatch) throw Object.assign(new Error('Invalid start time.'), { code: 400 });
      const it = S.items[key(q.calendarId, q.eventId)], b = q.requestBody;
      if (!it) throw Object.assign(new Error('Not Found'), { code: 404 });
      // Google patch semantics: objects merge recursively (other tags kept), null removes, arrays / values replace.
      const merge = (dst, src) => { Object.keys(src).forEach(k => { const v = src[k];
        if (v === null) delete dst[k]; else if (typeof v === 'object' && !Array.isArray(v)) dst[k] = merge(Object.assign({}, dst[k]), v); else dst[k] = v; }); return dst; };
      merge(it, b);
      return { data: JSON.parse(JSON.stringify(it)) };
    },
    async update(q) {
      S.calls.push('update');
      if (S.refuseUpdate) throw Object.assign(new Error('Invalid start time.'), { code: 400 });
      const it = Object.assign({}, q.requestBody, { cal: q.calendarId }); S.items[key(q.calendarId, q.eventId)] = it;
      return { data: JSON.parse(JSON.stringify(it)) };
    },
    async delete(q) { S.calls.push('delete'); delete S.items[key(q.calendarId, q.eventId)]; return { data: {} }; }
  };
  return { S, api: { events } };
}
function fakeDb(docs) {
  const D = docs || {};
  const cmp = { '==': (a, b) => a === b, '>=': (a, b) => a >= b, '<': (a, b) => a < b };
  const coll = (c, fs) => ({ where: (f, op, v) => coll(c, fs.concat([[f, op, v]])),
    get: async () => ({ docs: Object.keys(D).filter(k => k.startsWith(c + '/') && k.split('/').length === 2 && fs.every(([f, op, v]) => D[k][f] !== undefined && cmp[op](D[k][f], v)))
      .map(k => ({ id: k.split('/')[1], data: () => JSON.parse(JSON.stringify(D[k])) })) }) });
  // A real read takes a network trip: the 1–2 ms waits let parallel saves interleave like they do live.
  const doc = p => ({ get: async () => { await new Promise(r => setTimeout(r, 1)); const v = D[p] && JSON.stringify(D[p]); return { exists: !!v, data: () => JSON.parse(v) }; },
    set: async (v, o) => { await new Promise(r => setTimeout(r, 2)); D[p] = o && o.merge ? deep(D[p], v) : v; } });
  // set(…, {merge: true}) merges maps one level down, like Firestore (timer events = map field tmr.<op>).
  const plain = x => x && typeof x === 'object' && !Array.isArray(x);
  const deep = (a, b) => { const o = Object.assign({}, a); Object.keys(b).forEach(k => { o[k] = plain(o[k]) && plain(b[k]) ? Object.assign({}, o[k], b[k]) : b[k]; }); return o; };
  // Transactions run one at a time (same end result as Firestore's retry on a race).
  let txq = Promise.resolve();
  const runTransaction = f => { const r = txq.then(async () => { const w = []; const out = await f({ get: ref => ref.get(), set: (ref, v, o) => w.push([ref, v, o]) }); for (const [ref, v, o] of w) await ref.set(v, o); return out; }); txq = r.catch(() => {}); return r; };
  return { D, collection: c => coll(c, []), doc, runTransaction };
}
const month = '2026-11';
function setup(extraEv) {
  const { S, api } = fakeCal();
  const db = fakeDb({ 'ganttCal/meta': { v: 1, months: JSON.stringify([month, '2026-12']), cals: JSON.stringify([{ id: core.MAIN, name: 'Julius', color: '#039be5' }]), main: core.MAIN, at: 1 },
    ['ganttCal/' + month]: { ev: JSON.stringify(extraEv || []) }, 'ganttCal/2026-12': { ev: '[]' } });
  return { S, api, db, cal: core.makeCal(api, db) };
}
const copyEv = (db, m) => JSON.parse(db.D['ganttCal/' + (m || month)].ev);

// ---- create: reminders off, all-day order tag, copy updated, opId = no second event
{
  const { S, db, cal } = setup();
  const r = await cal.OPS.calPanelCreateEvent({ title: '  Dentist  ', allDay: false, start: '2026-11-24T09:00', end: '2026-11-24T10:30', opId: 'op1' });
  assert.equal(r.title, 'Dentist'); assert.equal(r.start, '2026-11-24T09:00:00-08:00'); assert.equal(r.end, '2026-11-24T10:30:00-08:00');
  assert.equal(r.cal, 'Julius'); assert.equal(r.color, core.UNASSIGNED); assert.equal(r.editable, true); assert.ok(r.copyAt);
  const it = Object.values(S.items)[0];
  assert.deepEqual(it.reminders, { useDefault: false, overrides: [] });
  assert.equal(copyEv(db).length, 1); assert.equal(copyEv(db)[0].id, r.id); assert.equal(db.D['ganttCal/meta'].at, r.copyAt);
  const again = await cal.OPS.calPanelCreateEvent({ title: 'Dentist', allDay: false, start: '2026-11-24T09:00', end: '2026-11-24T10:30', opId: 'op1' });
  assert.equal(again.repeat, true); assert.equal(again.eventId, r.eventId); assert.equal(S.calls.filter(c => c === 'insert').length, 1);
  const ad = await cal.OPS.calPanelCreateEvent({ title: 'Trip', allDay: true, start: '2026-11-29', end: '2026-12-02', ord: 7 });
  assert.equal(ad.ord, 7); assert.equal(ad.allDay, true); assert.equal(ad.end, '2026-12-02');
  assert.equal(copyEv(db).filter(e => e.title === 'Trip').length, 1);
  const lk = await cal.OPS.calPanelCreateEvent({ title: 'Linked', allDay: false, start: '2026-11-25T09:00', end: '2026-11-25T10:00', tid: 't-12$3' });
  assert.equal(lk.tid, 't-123'); assert.equal(lk.tt, 'Linked'); assert.equal(Object.values(S.items).at(-1).extendedProperties.private.fwTid, 't-123'); assert.equal(copyEv(db, '2026-12').filter(e => e.title === 'Trip').length, 1, 'spans both months');
  await assert.rejects(cal.OPS.calPanelCreateEvent({ title: '', allDay: true, start: '2026-11-29', end: '2026-11-30' }), /Title is empty/);
  await assert.rejects(cal.OPS.calPanelCreateEvent({ title: 'x', calId: 'other@cal' , allDay: true, start: '2026-11-29', end: '2026-11-30' }), e => e.fallback === true);
}
// ---- create many (Tracks ↑ taps batched, 2026-12-11): every event made, ONE copy write per month, bad one reported, opId repeat
{
  const { S, db, cal } = setup();
  let tx = 0; const rt = db.runTransaction; db.runTransaction = f => { tx++; return rt(f); };
  const reqs = ['A', 'B', '', 'C'].map((t, k) => ({ title: t, allDay: true, start: '2026-11-2' + (4 + k), end: '2026-11-2' + (5 + k), opId: 'm' + k, tid: 'tid' + k }));
  const r = await cal.OPS.calPanelCreateMany(reqs);
  assert.equal(r.ok, false); assert.equal(r.results.length, 4); assert.ok(r.copyAt);
  assert.deepEqual(r.results.map(x => x.ok), [true, true, false, true]); assert.match(r.results[2].e, /Title is empty/);
  assert.deepEqual(r.results.filter(x => x.ok).map(x => x.r.title), ['A', 'B', 'C']); assert.equal(r.results[3].r.tid, 'tid3');
  assert.equal(copyEv(db).length, 3); assert.equal(tx, 1, 'one month-doc write for the batch');
  const again = await cal.OPS.calPanelCreateMany([reqs[0], { title: 'D', allDay: true, start: '2026-11-29', end: '2026-11-30', opId: 'm9' }]);
  assert.equal(again.results[0].r.repeat, true); assert.equal(S.calls.filter(c => c === 'insert').length, 4); assert.equal(copyEv(db).length, 4);
  await assert.rejects(cal.OPS.calPanelCreateMany([{ title: 'x', calId: 'other@cal', allDay: true, start: '2026-11-29', end: '2026-11-30' }]), e => e.fallback === true);
}
// ---- move: all-day → timed tags Scheduled, back to all-day drops it + bottom order; saved meta carried; done refused
{
  const { S, db, cal } = setup();
  const a = await cal.OPS.calPanelCreateEvent({ title: 'Walk', allDay: true, start: '2026-11-24', end: '2026-11-25' });
  // the copy carries saved meta (urgency from the hold menu, due, minutes)
  const ce = copyEv(db); Object.assign(ce.find(e => e.id === a.id), { urg: '2', due: '2026-11-30', dur: '30', cat: 'code' }); db.D['ganttCal/' + month].ev = JSON.stringify(ce);
  const t = await cal.OPS.calPanelMoveEvent({ eventId: a.eventId, startMs: a.startMs, allDay: false, start: '2026-11-24T14:00', end: '2026-11-24T14:30' });
  assert.equal(t.sched, true); assert.equal(t.start, '2026-11-24T14:00:00-08:00'); assert.equal(t.urg, '2'); assert.equal(t.due, '2026-11-30'); assert.equal(t.relink, true);
  assert.deepEqual(copyEv(db).map(e => e.id), [t.id], 'old spot gone, new spot in');
  const back = await cal.OPS.calPanelMoveEvent({ eventId: t.eventId, startMs: t.startMs, allDay: true, start: '2026-11-25', end: '2026-11-26' });
  assert.equal(back.sched, false); assert.ok(back.ord > 0);
  const it = Object.values(S.items)[0];
  assert.equal(it.extendedProperties.private.fwSched, undefined, 'Scheduled tag really removed');
  await cal.OPS.setCalendarEventDone(core.MAIN, back.eventId, back.startMs, true);
  await assert.rejects(cal.OPS.calPanelMoveEvent({ eventId: back.eventId, startMs: back.startMs, allDay: true, start: '2026-11-27', end: '2026-11-28' }), /Done events stay/);
  // 12/8: Google's "Invalid start time." on the full update → times patched instead; patch refused too → Apps Script.
  const m = await cal.OPS.calPanelCreateEvent({ title: 'Midnight', allDay: false, start: '2026-11-25T00:00', end: '2026-11-25T01:00' });
  S.refuseUpdate = true;
  const mv = await cal.OPS.calPanelMoveEvent({ eventId: m.eventId, startMs: m.startMs, allDay: false, start: '2026-11-24T23:30', end: '2026-11-25T00:30' });
  assert.equal(mv.start, '2026-11-24T23:30:00-08:00', 'patched after the refused update');
  S.refusePatch = true;
  await assert.rejects(cal.OPS.calPanelMoveEvent({ eventId: mv.eventId, startMs: mv.startMs, allDay: false, start: '2026-11-24T23:00', end: '2026-11-25T00:00' }), e => e.fallback === true);
  S.refuseUpdate = S.refusePatch = false;
}
// ---- done / not done: color kept in fwPrev; color-urgency follows; no tag (older save) → Apps Script
{
  const { S, db, cal } = setup();
  const a = await cal.OPS.calPanelCreateEvent({ title: 'Task', allDay: true, start: '2026-11-24', end: '2026-11-25' });
  Object.values(S.items)[0].colorId = '11';
  // S3 (12/8): a tick reads / writes only the event's month, not every month in the copy.
  const reads = {}, doc0 = db.doc; db.doc = p => { const r = doc0(p); const g = r.get; r.get = () => { reads[p] = (reads[p] || 0) + 1; return g(); }; return r; };
  let d = await cal.OPS.setCalendarEventDone(core.MAIN, a.eventId, a.startMs, true);
  db.doc = doc0; assert.equal(reads['ganttCal/2026-12'] || 0, 0, 'tick touched another month');
  assert.deepEqual([d.done, d.color], [true, '8']); assert.equal(Object.values(S.items)[0].extendedProperties.private.fwPrev, '11');
  assert.equal(copyEv(db)[0].done, true);
  d = await cal.OPS.setCalendarEventDone(core.MAIN, a.eventId, a.startMs, false);
  assert.equal(d.color, '11'); assert.equal(Object.values(S.items)[0].extendedProperties.private.fwPrev, undefined);
  const c = copyEv(db)[0]; assert.equal(c.urg, '1'); assert.equal(c.uc, 1);
  delete Object.values(S.items)[0].extendedProperties.private.fwPrev; Object.values(S.items)[0].colorId = '8';
  await assert.rejects(cal.OPS.setCalendarEventDone(core.MAIN, a.eventId, a.startMs, false), e => e.fallback === true);
  // default color: done then not done clears the color
  const b = await cal.OPS.calPanelCreateEvent({ title: 'Plain', allDay: true, start: '2026-11-26', end: '2026-11-27' });
  await cal.OPS.setCalendarEventDone(core.MAIN, b.eventId, b.startMs, true);
  d = await cal.OPS.setCalendarEventDone(core.MAIN, b.eventId, b.startMs, false); assert.equal(d.color, '');
}
// ---- several at once (2026-12-06): parallel adds and ticks all land in the copy (month doc edits are transactions)
{
  const { db, cal } = setup();
  const made = await Promise.all([1, 2, 3, 4, 5].map(i => cal.OPS.calPanelCreateEvent({ title: 'Batch ' + i, allDay: true, start: '2026-11-2' + i, end: '2026-11-2' + (i + 1) })));
  assert.equal(copyEv(db).length, 5, 'all 5 parallel adds in the copy');
  await Promise.all(made.slice(0, 4).map(a => cal.OPS.setCalendarEventDone(core.MAIN, a.eventId, a.startMs, true)));
  assert.equal(copyEv(db).filter(e => e.done).length, 4, 'all 4 parallel ticks in the copy');
}
console.log('✓ functions: parallel adds + ticks all kept in the copy');
// ---- update, title, duplicate (done copy starts in its old color), delete (gone = ok)
{
  const { S, db, cal } = setup();
  const a = await cal.OPS.calPanelCreateEvent({ title: 'Call', allDay: false, start: '2026-11-24T09:00', end: '2026-11-24T09:30' });
  const u = await cal.OPS.calPanelUpdateEvent({ eventId: a.eventId, startMs: a.startMs, title: 'Call Mom', allDay: false, start: '2026-11-24T10:00', end: '2026-11-24T10:30' });
  assert.equal(u.title, 'Call Mom'); assert.equal(u.start, '2026-11-24T10:00:00-08:00'); assert.deepEqual(copyEv(db).map(e => e.title), ['Call Mom']);
  const t = await cal.OPS.setCalendarEventTitle(core.MAIN, u.eventId, u.startMs, ' Call Dad ');
  assert.equal(t.title, 'Call Dad'); assert.deepEqual(copyEv(db).map(e => e.title), ['Call Dad']);
  Object.values(S.items)[0].colorId = '9';
  await cal.OPS.setCalendarEventDone(core.MAIN, u.eventId, u.startMs, true);
  const dup = await cal.OPS.calPanelDuplicateEvent({ eventId: u.eventId, startMs: u.startMs });
  assert.equal(dup.colorId, '9'); assert.notEqual(dup.eventId, u.eventId); assert.equal(copyEv(db).length, 2);
  assert.deepEqual(await cal.OPS.calPanelDeleteEvent({ eventId: dup.eventId, startMs: dup.startMs }).then(r => Object.keys(r).sort()), ['copyAt', 'ok']);
  assert.equal(copyEv(db).length, 1);
  assert.deepEqual(await cal.OPS.calPanelDeleteEvent({ eventId: dup.eventId, startMs: dup.startMs }), { ok: true, gone: true });
}
// ---- repeating: one day = that instance, all = the series shifted; copy left to the server's re-copy
{
  const { S, db, cal } = setup();
  const t0 = core.wallMs(2026, 11, 24, 9, 0);
  S.items['juliussimtim@gmail.com/m1'] = { id: 'm1', iCalUID: 'r1@google.com', cal: core.MAIN, summary: 'Standup', start: { dateTime: new Date(core.wallMs(2026, 11, 2, 9, 0)).toISOString(), timeZone: core.TZ }, end: { dateTime: new Date(core.wallMs(2026, 11, 2, 9, 15)).toISOString(), timeZone: core.TZ } };
  S.items['juliussimtim@gmail.com/m1_i'] = { id: 'm1_i', iCalUID: 'r1@google.com', recurringEventId: 'm1', cal: core.MAIN, summary: 'Standup', start: { dateTime: new Date(t0).toISOString() }, end: { dateTime: new Date(t0 + 15 * 60000).toISOString() } };
  let r = await cal.OPS.calPanelMoveEvent({ eventId: 'r1@google.com', startMs: t0, allDay: false, start: '2026-11-24T10:00', end: '2026-11-24T10:15', scope: 'one' });
  assert.deepEqual(r, { eventId: 'r1@google.com', refetch: true }); assert.equal(Date.parse(S.items['juliussimtim@gmail.com/m1_i'].start.dateTime), core.wallMs(2026, 11, 24, 10, 0));
  const t1 = core.wallMs(2026, 11, 24, 10, 0);
  r = await cal.OPS.calPanelMoveEvent({ eventId: 'r1@google.com', startMs: t1, allDay: false, start: '2026-11-24T11:00', end: '2026-11-24T11:15', scope: 'all' });
  assert.equal(Date.parse(S.items['juliussimtim@gmail.com/m1'].start.dateTime), core.wallMs(2026, 11, 2, 10, 0), 'series shifted by one hour');
  assert.equal(db.D['ganttCal/meta'].at, 1, 'repeating edits leave the copy to the server');
}
console.log('✓ functions: calendar edits on Cloud Functions (constants = Apps Script, LA time + DST, create + opId, move tags + meta, done / not done via fwPrev, update / title / duplicate / delete, repeating one / all, copy kept in step, fallbacks)');

// ---- J: add all-day task, all-day order, linked rename, color (copy patched; urgency follows on main)
{
  const { S, db, cal } = setup();
  const t = await cal.OPS.addAllDayTask('2026-11-24', '  Buy  milk ');
  assert.equal(t.date, '2026-11-24'); assert.ok(t.id.endsWith('@google.com')); assert.ok(t.copyAt);
  const it0 = Object.values(S.items)[0]; assert.equal(it0.summary, 'Buy milk'); assert.equal(it0.end.date, '2026-11-25'); assert.deepEqual(it0.reminders.overrides, []);
  await assert.rejects(cal.OPS.addAllDayTask('nope', 'x'), /Invalid calendar date/);
  const a = await cal.OPS.calPanelCreateEvent({ title: 'A', allDay: true, start: '2026-11-25', end: '2026-11-26' });
  const b = await cal.OPS.calPanelCreateEvent({ title: 'B', allDay: true, start: '2026-11-25', end: '2026-11-26', tid: 'tk1' });
  const o = await cal.OPS.calPanelSetOrder([{ eventId: a.eventId, startMs: a.startMs, ord: 2 }, { eventId: b.eventId, startMs: b.startMs, ord: 1 }, { eventId: 'gone@google.com', startMs: a.startMs, ord: 3 }]);
  assert.deepEqual([o.ok, o.failed], [false, ['gone@google.com']]); assert.ok(o.copyAt);
  assert.deepEqual(copyEv(db).filter(e => e.title === 'A' || e.title === 'B').map(e => e.title + e.ord), ['A2', 'B1']);
  // Subtasks (2026-12-14): par sets fwPar (copy too), '' removes it, no par leaves it alone; a move keeps it.
  await cal.OPS.calPanelSetOrder([{ eventId: b.eventId, startMs: b.startMs, ord: 1, par: a.eventId }]);
  const parOf = () => (Object.values(S.items).find(i => i.summary === 'B').extendedProperties.private || {}).fwPar;
  assert.equal(parOf(), a.eventId); assert.equal(copyEv(db).find(e => e.id === b.id).par, a.eventId);
  await cal.OPS.calPanelSetOrder([{ eventId: b.eventId, startMs: b.startMs, ord: 1 }]); assert.equal(parOf(), a.eventId, 'no par = kept');
  const mvb = await cal.OPS.calPanelMoveEvent({ eventId: b.eventId, startMs: b.startMs, allDay: true, start: '2026-11-27', end: '2026-11-28', scope: 'one' });
  assert.equal(mvb.par, a.eventId, 'move keeps the parent link');
  await cal.OPS.calPanelSetOrder([{ eventId: b.eventId, startMs: mvb.startMs, ord: 1, par: '' }]); assert.ok(!parOf(), "par '' removes it");
  await cal.OPS.calPanelMoveEvent({ eventId: b.eventId, startMs: mvb.startMs, allDay: true, start: '2026-11-25', end: '2026-11-26', scope: 'one' });
  const rl = await cal.OPS.calRetitleLinked([{ eventId: b.eventId, startMs: b.startMs, title: 'B renamed' }]);
  assert.equal(rl.ok, true); const bi = Object.values(S.items).find(i => i.summary === 'B renamed');
  assert.equal(bi.extendedProperties.private.fwTt, 'B renamed'); assert.equal(bi.extendedProperties.private.fwTid, 'tk1', 'other tags kept');
  assert.equal(copyEv(db).find(e => e.id === b.id).tt, 'B renamed');
  // color on main: urgency follows (explicit, not uc); clearing the color clears it; metaSync for Apps Script
  let c = await cal.OPS.calPanelSetColor({ eventId: a.eventId, startMs: a.startMs, colorId: '11' });
  assert.equal(c.colorId, '11'); assert.deepEqual(c.metaSync, { eventId: a.eventId, startMs: a.startMs, recurring: false, colorId: '11' });
  let ce = copyEv(db).find(e => e.id === a.id); assert.deepEqual([ce.colorId, ce.urg, ce.uc], ['11', '1', undefined]);
  c = await cal.OPS.calPanelSetColor({ eventId: a.eventId, startMs: a.startMs, colorId: '' });
  ce = copyEv(db).find(e => e.id === a.id); assert.deepEqual([ce.colorId, ce.urg, ce.color], ['', undefined, core.UNASSIGNED]);
  assert.equal(Object.values(S.items).find(i => i.summary === 'A').colorId, undefined);
  await assert.rejects(cal.OPS.calPanelSetColor({ eventId: a.eventId, startMs: a.startMs, colorId: '8' }), /Mark done/);
  // done event: stays Graphite, the new color is saved for "not done"
  await cal.OPS.setCalendarEventDone(core.MAIN, a.eventId, a.startMs, true);
  await cal.OPS.calPanelSetColor({ eventId: a.eventId, startMs: a.startMs, colorId: '9' });
  const ai = Object.values(S.items).find(i => i.summary === 'A'); assert.equal(ai.colorId, '8'); assert.equal(ai.extendedProperties.private.fwPrev, '9');
  assert.equal((await cal.OPS.setCalendarEventDone(core.MAIN, a.eventId, a.startMs, false)).color, '9');
}
console.log('✓ functions J: add all-day task, all-day order, linked rename, color (urgency follows, done keeps Graphite)');

// ---- M: hold-menu fields in gantt/calMeta (transaction-free fake), urgency recolors, color updates the doc
{
  const { S, db, cal } = setup();
  const a = await cal.OPS.calPanelCreateEvent({ title: 'Essay', allDay: true, start: '2026-11-25', end: '2026-11-26' });
  // not seeded yet → Apps Script does it
  await assert.rejects(cal.OPS.setCalendarEventMeta(a.eventId, a.startMs, false, { urg: '1' }), e => e.fallback === true);
  const old = Date.now() - 90 * 864e5;
  db.D['gantt/calMeta'] = { v: JSON.stringify({ 'calMeta:stale@google.com': { s: old, urg: '2' } }), at: 1 };
  let r = await cal.OPS.setCalendarEventMeta(a.eventId, a.startMs, false, { urg: '1', due: '2026-11-30', dur: '45', cat: 'code', junk: 'x' });
  assert.deepEqual(Object.keys(r).filter(k => k !== 'copyAt').sort(), ['cat', 'due', 'dur', 'urg']); assert.ok(r.copyAt);
  let m = JSON.parse(db.D['gantt/calMeta'].v);
  assert.deepEqual(m['calMeta:' + a.eventId], { s: a.startMs, urg: '1', due: '2026-11-30', dur: '45', cat: 'code' });
  assert.equal(m['calMeta:stale@google.com'], undefined, 'older than 60 days dropped');
  const evA = () => Object.values(S.items).find(i => i.summary === 'Essay');
  assert.equal(evA().colorId, '11', 'urgency 1 → Tomato');
  let ce = copyEv(db).find(e => e.id === a.id); assert.deepEqual([ce.urg, ce.due, ce.dur, ce.cat, ce.uc, ce.colorId], ['1', '2026-11-30', '45', 'code', undefined, '11']);
  // same urgency, new due → no color call
  const n0 = S.calls.length; await cal.OPS.setCalendarEventMeta(a.eventId, a.startMs, false, { urg: '1', due: '2026-12-01' });
  assert.equal(S.calls.slice(n0).filter(c => c === 'update' || c === 'patch').length, 0);
  // done event: urgency change keeps Graphite, saves the color for "not done"
  await cal.OPS.setCalendarEventDone(core.MAIN, a.eventId, a.startMs, true);
  await cal.OPS.setCalendarEventMeta(a.eventId, a.startMs, false, { urg: '3' });
  assert.equal(evA().colorId, '8'); assert.equal(evA().extendedProperties.private.fwPrev, '9');
  await cal.OPS.setCalendarEventDone(core.MAIN, a.eventId, a.startMs, false); assert.equal(evA().colorId, '9');
  // cleared → entry removed, color cleared, copy has no urgency
  await cal.OPS.setCalendarEventMeta(a.eventId, a.startMs, false, {});
  m = JSON.parse(db.D['gantt/calMeta'].v); assert.equal(m['calMeta:' + a.eventId], undefined); assert.equal(evA().colorId, undefined);
  ce = copyEv(db).find(e => e.id === a.id); assert.equal(ce.urg, undefined);
  // repeating: key per occurrence
  const rs = Date.now() + 864e5;
  await cal.OPS.setCalendarEventMeta('r9@google.com', rs, true, { cat: 'home' }, 'other@cal');
  assert.deepEqual(JSON.parse(db.D['gantt/calMeta'].v)['calMeta:r9@google.com:' + rs], { s: rs, cat: 'home' });
  // color on main now updates the doc itself (no background call)
  const c = await cal.OPS.calPanelSetColor({ eventId: a.eventId, startMs: a.startMs, colorId: '5' });
  assert.equal(c.metaSync, undefined); assert.equal(JSON.parse(db.D['gantt/calMeta'].v)['calMeta:' + a.eventId].urg, '2');
}
console.log('✓ functions M: hold-menu fields on the database (save, prune, urgency recolor, done keeps Graphite, clear, repeating key, color updates it, not seeded → Apps Script)');

// ---- P: Schedule / Move to date (Plan rows + links follow), Backlog place / drop / bulk / complete
{
  const { S, db, cal } = setup();
  // not on the database yet → Apps Script
  await assert.rejects(cal.OPS.planSchedule({ ref: 'tid:t1', title: 'Essay', date: '2026-11-25' }), e => e.fallback === true);
  db.D['gantt/planMeta'] = { seeded: 1 };
  await assert.rejects(cal.OPS.planSchedule({ ref: 'tid:t1', title: 'Essay', date: '2026-11-25' }), e => e.fallback === true, 'links doc missing');
  db.D['gantt/planLinks'] = { v: '{}', at: 1 };
  db.D['ganttPlan/p1'] = { id: 'p1', group: 'big', ref: 'tid:t1', title: 'Essay', event: '', rank: 1, del: 0, at: 5 };
  db.D['ganttPlan/p2'] = { id: 'p2', group: 'next', ref: 'tid:t1', title: 'Essay', event: '', rank: 1, del: 1, at: 5 };
  await assert.rejects(cal.OPS.planSchedule({ ref: 'card:x', date: '2026-11-25' }), /Only Gantt tasks/);
  await assert.rejects(cal.OPS.planSchedule({ ref: 'tid:t1' }), /Pick a date/);
  let r = await cal.OPS.planSchedule({ ref: 'tid:t1', title: ' Essay ', date: '2026-11-25' });
  const e1 = Object.values(S.items)[0];
  assert.deepEqual([e1.summary, e1.start.date, e1.end.date, e1.extendedProperties.private.ganttTid], ['Essay', '2026-11-25', '2026-11-26', 't1']);
  assert.deepEqual(e1.reminders, { useDefault: false, overrides: [] });
  assert.equal(r.event, e1.iCalUID + '@' + core.dayMs('2026-11-25')); assert.equal(r.moved, false); assert.ok(r.copyAt);
  assert.equal(db.D['ganttPlan/p1'].event, r.event); assert.equal(db.D['ganttPlan/p1'].dev, 'fn'); assert.ok(db.D['ganttPlan/p1'].at > 5);
  assert.equal(db.D['ganttPlan/p2'].event, '', 'removed row left alone');
  assert.equal(JSON.parse(db.D['gantt/planLinks'].v).t1, r.event);
  assert.equal(copyEv(db).filter(e => e.title === 'Essay').length, 1);
  // again → the same event moves (no second one); a slot makes it timed
  r = await cal.OPS.planSchedule({ ref: 'tid:t1', title: 'Essay', start: '2026-11-27T14:00', end: '2026-11-27T15:00', allDay: false });
  assert.equal(r.moved, true); assert.equal(Object.keys(S.items).length, 1); assert.equal(Object.values(S.items)[0].start.date, undefined);
  assert.equal(db.D['ganttPlan/p1'].event, e1.iCalUID + '@' + core.wallMs(2026, 11, 27, 14, 0));
  assert.deepEqual(copyEv(db).filter(e => e.title === 'Essay').map(e => e.start), ['2026-11-27T14:00:00-08:00'], 'old spot gone');
  // link lost (no row, empty links doc) → its tagged event is found, not a second one
  db.D['ganttPlan/p1'].event = ''; db.D['gantt/planLinks'].v = '{}';
  r = await cal.OPS.planSchedule({ ref: 'tid:t1', title: 'Essay', date: '2026-11-28' });
  assert.equal(r.moved, true); assert.equal(Object.keys(S.items).length, 1);
  assert.equal(Object.values(S.items)[0].start.dateTime, new Date(core.wallMs(2026, 11, 28, 14, 0)).toISOString(), 'timed keeps its clock time');
  // Move to date: all-day keeps its length; rows pointing at it follow; across DST the clock time stays
  const t = await cal.OPS.calPanelCreateEvent({ title: 'Trip', allDay: true, start: '2026-11-24', end: '2026-11-26' });
  db.D['ganttPlan/p3'] = { id: 'p3', group: 'next', ref: 'cal:x', title: 'Trip', event: t.eventId + '@' + t.startMs, rank: 2, del: 0, at: 1 };
  r = await cal.OPS.planMoveEvent({ eventId: t.eventId, startMs: t.startMs, date: '2026-12-03' });
  const ti = Object.values(S.items).find(i => i.summary === 'Trip');
  assert.deepEqual([ti.start.date, ti.end.date], ['2026-12-03', '2026-12-05']);
  assert.equal(db.D['ganttPlan/p3'].event, r.event); assert.equal(r.event, t.eventId + '@' + core.dayMs('2026-12-03')); assert.equal(r.relink, undefined);
  assert.deepEqual(copyEv(db, '2026-12').filter(e => e.title === 'Trip').length, 1); assert.equal(copyEv(db).filter(e => e.title === 'Trip').length, 0);
  const d = await cal.OPS.calPanelCreateEvent({ title: 'Call', allDay: false, start: '2026-10-30T09:00', end: '2026-10-30T09:30' });
  await cal.OPS.planMoveEvent({ eventId: d.eventId, startMs: d.startMs, date: '2026-11-02' });
  assert.equal(Object.values(S.items).find(i => i.summary === 'Call').start.dateTime, new Date(core.wallMs(2026, 11, 2, 9, 0)).toISOString());
  // a calendar-panel move of a main event relinks here now (no background Apps Script call)
  const mv = await cal.OPS.calPanelMoveEvent({ eventId: t.eventId, startMs: core.dayMs('2026-12-03'), allDay: true, start: '2026-12-07', end: '2026-12-08' });
  assert.equal(mv.relink, undefined); assert.equal(db.D['ganttPlan/p3'].event, t.eventId + '@' + core.dayMs('2026-12-07'));
}
{
  const { S, db, cal } = setup();
  const mk = async (title, day, color) => { const x = await cal.OPS.calPanelCreateEvent({ title, allDay: true, start: day, end: core.addDays(day, 1) }); if (color) Object.values(S.items).find(i => i.summary === title).colorId = color; return x; };
  const a = await mk('Old A', '2026-11-20', '11'), b = await mk('Old B', '2026-11-21', '3'), c = await mk('Old C', '2026-11-21'), z = await mk('Old Z', '2026-11-19');
  const row = (x, day, colorId) => ({ id: x.eventId + '|' + day, date: day, title: x.title, colorId: colorId || '', urg: '' });
  const items = [row(a, '2026-11-20', '11'), row(b, '2026-11-21', '3'), row(c, '2026-11-21'), row(z, '2026-11-19')];
  // no published list → Apps Script; stale list → Apps Script
  await assert.rejects(cal.OPS.calBacklogPlace({ id: items[0].id, allDay: true, start: '2026-11-25', end: '2026-11-26' }), e => e.fallback === true);
  db.D['gantt/calBacklog'] = { items: JSON.stringify(items), at: Date.now() - 30 * 60000 };
  await assert.rejects(cal.OPS.calBacklogPlace({ id: items[0].id, allDay: true, start: '2026-11-25', end: '2026-11-26' }), e => e.fallback === true);
  db.D['gantt/calBacklog'].at = Date.now();
  await assert.rejects(cal.OPS.calBacklogPlace({ id: 'nope|2026-11-01', allDay: true, start: '2026-11-25', end: '2026-11-26' }), e => e.fallback === true, 'not listed → Apps Script answers');
  // place on a day: moved, color kept, bottom order, op left for Apps Script, row off the list, copy moved
  let r = await cal.OPS.calBacklogPlace({ id: items[0].id, allDay: true, start: '2026-11-25', end: '2026-11-26', ord: 42 });
  const ea = Object.values(S.items).find(i => i.summary === 'Old A');
  assert.deepEqual([ea.start.date, ea.colorId, ea.extendedProperties.private.fwOrd], ['2026-11-25', '11', '42']); assert.ok(r.copyAt);
  const ops = () => Object.keys(db.D).filter(k => k.startsWith('ganttBacklogOps/')).map(k => db.D[k]);
  assert.deepEqual(ops().map(o => [o.id, o.v]), [[items[0].id, '2026-11-25']]);
  assert.equal(JSON.parse(db.D['gantt/calBacklog'].items).length, 3); assert.ok(db.D['gantt/calBacklog'].fnAt);
  assert.deepEqual(copyEv(db).filter(e => e.title === 'Old A').map(e => e.start), ['2026-11-25']);
  // double tap after the list was republished stale-free → already
  db.D['gantt/calBacklog'].items = JSON.stringify(items);
  assert.equal((await cal.OPS.calBacklogPlace({ id: items[0].id, allDay: true, start: '2026-11-26', end: '2026-11-27' })).already, '2026-11-25');
  // bulk: B (old Grape) to a time, C to a day; Grape not kept
  r = await cal.OPS.calBacklogPlaceMany([{ id: items[1].id, allDay: false, start: '2026-11-25T10:00', end: '2026-11-25T10:30' }, { id: items[2].id, allDay: true, start: '2026-11-25', end: '2026-11-26' }]);
  assert.deepEqual([r.ok, r.done.length, r.failed.length], [true, 2, 0]);
  assert.deepEqual([r.events[items[1].id].title, r.events[items[2].id].start, r.events[items[2].id].allDay], ['Old B', '2026-11-25', true]); // shapes for the app (2026-12-02)
  const eb = Object.values(S.items).find(i => i.summary === 'Old B');
  assert.equal(eb.colorId, undefined); assert.equal(eb.start.dateTime, new Date(core.wallMs(2026, 11, 25, 10, 0)).toISOString());
  assert.equal(ops().find(o => o.id === items[1].id).v, '2026-11-25');
  // event deleted meanwhile → a fresh one
  delete S.items[core.MAIN + '/' + c.eventId.replace('@google.com', '')];
  for (const k of Object.keys(db.D)) if (k.startsWith('ganttBacklogOps/')) delete db.D[k];
  db.D['gantt/calBacklog'].items = JSON.stringify(items);
  r = await cal.OPS.calBacklogPlace({ id: items[2].id, allDay: true, start: '2026-11-29', end: '2026-11-30' });
  assert.ok(r.event && r.event.title === 'Old C'); assert.equal(Object.values(S.items).filter(i => i.summary === 'Old C').length, 1);
  // complete · archive: marked done in place, Done Log row waits in the op; ✕ drop deletes the event
  for (const k of Object.keys(db.D)) if (k.startsWith('ganttBacklogOps/')) delete db.D[k];
  r = await cal.OPS.calBacklogComplete({ id: items[3].id, mode: 'archive', day: '2026-11-23' });
  const ez = Object.values(S.items).find(i => i.summary === '[x] Old Z');
  assert.deepEqual([ez.colorId, ez.start.date], ['8', '2026-11-19']); assert.deepEqual([r.mode, r.day], ['archive', '2026-11-23']);
  assert.deepEqual(ops().map(o => [o.v, o.logDay, o.logTitle]), [['done', '2026-11-23', 'Old Z']]);
  assert.equal(copyEv(db).find(e => e.eventId === z.eventId).done, true);
  for (const k of Object.keys(db.D)) if (k.startsWith('ganttBacklogOps/')) delete db.D[k];
  db.D['gantt/calBacklog'].items = JSON.stringify(items); // republished by Apps Script
  await cal.OPS.calBacklogPlace({ id: items[3].id, drop: true });
  assert.equal(Object.values(S.items).filter(i => /Old Z/.test(i.summary)).length, 0); assert.equal(ops()[0].v, 'dropped');
  assert.equal(copyEv(db).filter(e => e.eventId === z.eventId).length, 0);
  for (const k of Object.keys(db.D)) if (k.startsWith('ganttBacklogOps/')) delete db.D[k];
  r = await cal.OPS.calBacklogComplete({ id: items[0].id, mode: 'delete' });
  assert.deepEqual([r.mode, ops()[0].v, ops()[0].logDay], ['delete', 'deleted', undefined]);
}
// ---- Send to Backlog + Done ▸ Archive / Delete on the function (2026-12-06, speed)
{
  const { S, db, cal } = setup();
  const mk = async (title, day, color) => { const x = await cal.OPS.calPanelCreateEvent({ title, allDay: true, start: day, end: core.addDays(day, 1) }); if (color) Object.values(S.items).find(i => i.summary === title).colorId = color; return x; };
  const a = await mk('Send me', '2026-11-20', '5');
  const req = { eventId: a.eventId, startMs: a.startMs, calId: core.MAIN };
  // old Apps Script (no opsV) → Apps Script does the send
  db.D['gantt/calBacklog'] = { items: '[]', at: Date.now() };
  await assert.rejects(cal.OPS.calBacklogSend(req), e => e.fallback === true);
  db.D['gantt/calBacklog'].opsV = 2;
  const r = await cal.OPS.calBacklogSend(req);
  assert.deepEqual([r.ok, r.item.date, r.item.title, r.item.colorId, r.item.urg], [true, '2026-11-20', 'Send me', '5', '2']);
  assert.equal(Object.values(S.items).filter(i => i.summary === 'Send me').length, 0, 'event off the calendar');
  const op = Object.keys(db.D).filter(k => k.startsWith('ganttBacklogOps/')).map(k => db.D[k])[0];
  assert.deepEqual(JSON.parse(op.add).slice(0, 5), [r.item.id, '2026-11-20', 'Send me', '5', '2']); assert.equal(op.v, undefined);
  assert.deepEqual(JSON.parse(db.D['gantt/calBacklog'].items).map(x => x.id), [r.item.id], 'on the open list at once');
  assert.equal(copyEv(db).filter(e => e.title === 'Send me').length, 0, 'out of the copy');
  // placing it back before Apps Script applied the add: the op keeps `add` and gets v
  await cal.OPS.calBacklogPlace({ id: r.item.id, allDay: true, start: '2026-11-25', end: '2026-11-26' });
  const op2 = db.D[Object.keys(db.D).find(k => k.startsWith('ganttBacklogOps/'))];
  assert.ok(op2.add && op2.v === '2026-11-25', 'add kept, v added');
  // timed / repeating refused
  const t = await cal.OPS.calPanelCreateEvent({ title: 'Timed', allDay: false, start: '2026-11-20T10:00', end: '2026-11-20T11:00' });
  await assert.rejects(cal.OPS.calBacklogSend({ eventId: t.eventId, startMs: t.startMs }), /all-day/);

  // Done ▸ Delete: only Graphite, non-repeating
  const d1 = await mk('[x] Done one', '2026-11-22', '8'), d2 = await mk('Open one', '2026-11-22'), d3 = await mk('[x] Done two', '2026-11-22', '8');
  const it = x => ({ eventId: x.eventId, startMs: x.startMs, calId: core.MAIN });
  let c = await cal.OPS.calClearDone({ date: '2026-11-22', mode: 'delete', items: [it(d1), it(d2)] });
  assert.deepEqual([c.deleted, c.skipped], [1, 1]);
  assert.ok(!Object.values(S.items).some(i => i.summary === '[x] Done one') && Object.values(S.items).some(i => i.summary === 'Open one'));
  assert.equal(copyEv(db).filter(e => e.title === '[x] Done one').length, 0); assert.ok(c.copyAt);
  // Done ▸ Archive: archive event made (Graphite, all day), entry + marker written, original deleted only after the re-read
  const d4 = await mk('[x] Walk Bo', '2026-11-22', '8');
  Object.values(S.items).find(i => i.summary === '[x] Walk Bo').location = 'Park';
  c = await cal.OPS.calClearDone({ date: '2026-11-22', mode: 'archive', items: [it(d3), it(d4)] });
  assert.deepEqual([c.archived, c.deleted, c.errors.length], [2, 2, 0]);
  const arc = Object.values(S.items).find(i => i.summary === core.ARCHIVE_PREFIX + '2026-11-22');
  assert.ok(arc && arc.colorId === '8' && arc.start.date === '2026-11-22');
  assert.ok(arc.description.includes('[x] Done two\n    all day · ⟦id ' + d3.eventId + '@' + d3.startMs + '⟧'));
  assert.ok(arc.description.includes('[x] Walk Bo\n    all day · Park · ⟦id '));
  assert.ok(!Object.values(S.items).some(i => /Done two|Walk Bo/.test(i.summary) && i !== arc));
  assert.equal(copyEv(db).filter(e => e.title === core.ARCHIVE_PREFIX + '2026-11-22').length, 1, 'archive event in the copy');
  // a second archive pass appends to the same list event
  const d5 = await mk('[x] Late one', '2026-11-22', '8');
  c = await cal.OPS.calClearDone({ date: '2026-11-22', mode: 'archive', items: [it(d5)] });
  assert.equal(Object.values(S.items).filter(i => i.summary === core.ARCHIVE_PREFIX + '2026-11-22').length, 1);
  assert.ok(arc.description.includes('Walk Bo') && arc.description.includes('Late one'));
  assert.equal(copyEv(db).filter(e => e.title === core.ARCHIVE_PREFIX + '2026-11-22').length, 1, 'still one copy entry');
  // Restore from 🗄 Archived (S1, 2026-12-06): back on its day as Graphite, out of the list; last one deletes the list
  const mWalk = arc.description.match(/\[x\] Walk Bo\n    all day · Park · (⟦id [^⟧]+⟧)/);
  let rs = await cal.OPS.calRestoreArchived({ date: '2026-11-22', marker: mWalk[1] });
  assert.ok(rs.ok && !rs.listGone && rs.copyAt);
  const back = Object.values(S.items).find(i => i.summary === 'Walk Bo');
  assert.ok(back && back.colorId === '8' && back.start.date === '2026-11-22' && back.location === 'Park', 'restored as done, all day, place kept');
  assert.ok(!arc.description.includes('Walk Bo') && arc.description.includes('Late one'), 'entry out of the list');
  assert.equal(copyEv(db).filter(e => e.title === 'Walk Bo').length, 1, 'restored event in the copy');
  await assert.rejects(cal.OPS.calRestoreArchived({ date: '2026-11-22', marker: mWalk[1] }), /already restored/);
  // timed entry (written by hand like calClearDone's format): end time + notes come back
  arc.description += '\n[x] Dentist\n    9:30–10:15 AM · Main St · ⟦id t1@google.com@' + core.wallMs(2026, 11, 22, 9, 30) + '⟧\n    bring card';
  rs = await cal.OPS.calRestoreArchived({ date: '2026-11-22', marker: '⟦id t1@google.com@' + core.wallMs(2026, 11, 22, 9, 30) + '⟧' });
  const dn = Object.values(S.items).find(i => i.summary === 'Dentist');
  assert.equal(Date.parse(dn.end.dateTime) - Date.parse(dn.start.dateTime), 45 * 60000, 'timed: 45 min'); assert.equal(dn.description, 'bring card');
  for (const m of arc.description.match(/⟦id [^⟧]+⟧/g)) rs = await cal.OPS.calRestoreArchived({ date: '2026-11-22', marker: m });
  assert.ok(rs.listGone && !Object.values(S.items).some(i => i.summary === core.ARCHIVE_PREFIX + '2026-11-22'), 'last restore deletes the list');
  assert.equal(copyEv(db).filter(e => e.title === core.ARCHIVE_PREFIX + '2026-11-22').length, 0, 'list out of the copy');
  await assert.rejects(cal.OPS.calRestoreArchived({ date: '2026-11-22', marker: 'nope' }), /Bad marker/);
  assert.equal(core.hm(core.wallMs(2026, 11, 22, 14, 5), true), '2:05 PM'); assert.equal(core.hm(core.wallMs(2026, 11, 22, 0, 30), false), '12:30');
  // Code.gs constants match
  assert.ok(code.includes("const ARCHIVE_PREFIX = '" + core.ARCHIVE_PREFIX + "';"), 'archive prefix = Code.gs');
}
console.log('✓ functions: Send to Backlog (add op, list, copy, opsV gate), Done ▸ Delete / Archive (verified, appended, copy), restore from 🗄 Archived');
// ---- faster pickup: changes made outside Gaunt reach the copy (2026-12-06)
{
  const TTP = 'ttp@group.calendar.google.com', now = core.wallMs(2026, 11, 22, 9, 0), upd = new Date(now - 30000).toISOString();
  const { S, db, cal } = setup([
    { id: 'old1@google.com|' + core.wallMs(2026, 11, 22, 10, 0), eventId: 'old1@google.com', startMs: core.wallMs(2026, 11, 22, 10, 0), calId: TTP, title: 'Walk Rex', allDay: false, start: '2026-11-22T10:00:00-08:00', end: '2026-11-22T10:30:00-08:00', editable: false, due: '2026-11-30' },
    { id: 'gone@google.com|' + core.wallMs(2026, 11, 22, 12, 0), eventId: 'gone@google.com', startMs: core.wallMs(2026, 11, 22, 12, 0), calId: TTP, title: 'Walk Bo', allDay: false, start: '2026-11-22T12:00:00-08:00', end: '2026-11-22T12:30:00-08:00', editable: false }]);
  Object.assign(db.D['ganttCal/meta'], { from: '2026-11-01', to: '2027-01-01', cals: JSON.stringify([{ id: core.MAIN, name: 'Julius' }, { id: TTP, name: 'Time To Pet' }, { id: 'nope@x', name: 'Hidden' }]) });
  S.deny = ['nope@x'];
  const tEv = (id, h, title, extra) => Object.assign({ id, iCalUID: id + '@google.com', cal: TTP, summary: title, status: 'confirmed', updated: upd,
    start: { dateTime: new Date(core.wallMs(2026, 11, 22, h, 0)).toISOString() }, end: { dateTime: new Date(core.wallMs(2026, 11, 22, h, 30)).toISOString() } }, extra || {});
  // quiet minute: no month reads, state stamped
  let r = await cal.pull(now);
  assert.equal(r.changed, 0); assert.equal(db.D['gantt/calPull'].at, now); assert.ok(/nope@x/.test(db.D['gantt/calPull'].skip));
  S.items[TTP + '/old1'] = tEv('old1', 11, 'Walk Rex (moved)');
  S.items[TTP + '/new1'] = tEv('new1', 15, 'Walk Luna');
  S.items[TTP + '/gone'] = tEv('gone', 12, 'Walk Bo', { status: 'cancelled' });
  S.items[TTP + '/stale'] = tEv('stale', 16, 'Old edit', { updated: new Date(now - 3600000).toISOString() });
  r = await cal.pull(now + 60000);
  const ev = copyEv(db).filter(e => e.calId === TTP).map(e => e.title + '@' + e.start.slice(11, 16) + (e.editable ? '' : ' ro') + (e.due ? ' due' : ''));
  assert.deepEqual(ev.sort(), ['Walk Luna@15:00 ro', 'Walk Rex (moved)@11:00 ro'], 'moved (no old spot left), new in, cancelled out, old edits not re-read');
  assert.ok(r.copyAt && db.D['ganttCal/' + month].fnAt === r.copyAt);
  // hold-menu fields stay when the event didn't move
  S.items[TTP + '/old1'].summary = 'Walk Rex!'; S.items[TTP + '/old1'].updated = new Date(now + 90000).toISOString();
  db.D['ganttCal/' + month].ev = JSON.stringify(copyEv(db).map(e => e.title === 'Walk Rex (moved)' ? Object.assign(e, { due: '2026-11-30' }) : e));
  await cal.pull(now + 120000);
  assert.equal(copyEv(db).find(e => e.title === 'Walk Rex!').due, '2026-11-30');
}
console.log('✓ functions pull: outside edits into the copy (moved, new, cancelled, read-only kept, hold-menu fields kept, unreadable calendar skipped, quiet minute cheap)');
console.log('✓ functions P: Schedule (create, again = move, slot, lost link finds the tagged event), Move to date (length / clock time kept), rows + links follow, Backlog place / bulk / fresh / done / drop / delete');

// ---- Gaunt AI (functions/ai-core.mjs, 2026-11-29): fast path, AI path (fake Groq), validation, no duplicates, stats, cap
{
  const ai = await import('../functions/ai-core.mjs');
  const T = '2026-11-29'; // a Sunday
  const now = core.wallMs(2026, 11, 29, 21, 30);
  const fp = s => { const r = ai.fastParse(s, T); return r && r.events.map(e => e.title + '@' + e.date); };
  assert.deepEqual(fp('CE tomorrow. Check Rodrigo text.'), ['Check Rodrigo text@2026-11-30']);
  assert.deepEqual(fp('CE today. Wash face.'), ['Wash face@2026-11-29']);
  assert.deepEqual(fp('CE Friday. Clean garage.'), ['Clean garage@2026-12-04']);
  assert.deepEqual(fp('ce sunday: wash car'), ['Wash car@2026-11-29'], 'named day = today counts');
  assert.deepEqual(fp('Add clean bathroom today.'), ['Clean bathroom@2026-11-29']);
  assert.deepEqual(fp('CE wash face'), ['Wash face@2026-11-29']);
  assert.deepEqual(fp('CE tomorrow call Bo'), ['Call Bo@2026-11-30']);
  for (const s of ['CE make coffee and wash face', 'CE tomorrow at 2 PM. Call Andrew.', 'Add a dentist appointment next Tuesday at 3 PM for one hour.',
    'Tomorrow, add clean garage, buy groceries, and check email.', 'CE today. Gym 5pm', 'CE today', 'add groceries', 'CE tomorrow. Red: pay rent'])
    assert.equal(ai.fastParse(s, T), null, 'goes to AI: ' + s);
  assert.ok(ai.userMsg('x', now).includes('Mon 2026-11-30 (tomorrow)') && !/21:30/.test(ai.userMsg('x', now)), 'dates, no clock');

  // validate: all-day, timed + minutes, timed default length, overnight, color, bad date / time → clarify
  let v = ai.validate({ action: 'create', question: '', events: [
    { title: 'dentist', date: '2026-12-01', start: '15:00', end: '', minutes: 60, color: 'none' },
    { title: 'Call Andrew', date: '2026-11-30', start: '14:00', end: '', minutes: 0, color: 'red' },
    { title: 'Party', date: '2026-11-29', start: '22:00', end: '01:00', minutes: 0, color: 'none' },
    { title: 'Groceries', date: '2026-11-30', start: '', end: '', minutes: 0, color: 'blue' }] }, T);
  assert.deepEqual(v.reqs.map(q => [q.title, q.allDay, q.start, q.end, q.colorId]), [
    ['Dentist', false, '2026-12-01T15:00', '2026-12-01T16:00', ''], ['Call Andrew', false, '2026-11-30T14:00', '2026-11-30T15:00', '11'],
    ['Party', false, '2026-11-29T22:00', '2026-11-30T01:00', ''], ['Groceries', true, '2026-11-30', '2026-12-01', '9']]);
  assert.ok(ai.validate({ action: 'create', question: '', events: [{ title: 'x', date: '2026-02-30', start: '', end: '', minutes: 0, color: 'none' }] }, T).clarify);
  assert.ok(ai.validate({ action: 'create', question: '', events: [{ title: 'x', date: '2026-11-30', start: '25:00', end: '', minutes: 0, color: 'none' }] }, T).clarify);
  assert.ok(ai.validate({ action: 'create', question: '', events: [{ title: 'x', date: '2031-01-01', start: '', end: '', minutes: 0, color: 'none' }] }, T).clarify);
  assert.equal(ai.validate({ action: 'clarify', question: 'Which day?', events: [] }, T).clarify, 'Which day?');
  assert.equal(ai.describe(v.reqs[1], T), 'tomorrow 2pm–3pm'); assert.equal(ai.describe(v.reqs[0], T), 'Tue 12/1 3pm–4pm'); assert.equal(ai.describe(v.reqs[3], T), 'tomorrow, all day');

  // runner: fake Groq
  const { S, db, cal } = setup();
  let groqCalls = 0, lastBody = null, answer = null;
  const fakeFetch = async (url, o) => {
    groqCalls++; lastBody = JSON.parse(o.body);
    if (answer === 'boom') return { ok: false, status: 500, json: async () => ({ error: { message: 'down' } }) };
    return { ok: true, status: 200, json: async () => ({ usage: { prompt_tokens: 400, completion_tokens: 80 }, choices: [{ message: { content: JSON.stringify(answer) } }] }) };
  };
  const run = ai.makeAi(cal.OPS, db, { fetch: fakeFetch, key: 'k', now: () => now });
  // fast path: no AI call
  let r = await run.aiCommand({ text: 'CE tomorrow. Check Rodrigo text.', id: 'c1' });
  assert.equal(groqCalls, 0); assert.equal(r.path, 'fast'); assert.equal(r.created.length, 1); assert.equal(r.reply, '✓ Check Rodrigo text — tomorrow, all day');
  assert.equal(Object.values(S.items)[0].start.date, '2026-11-30'); assert.ok(r.copyAt);
  // same id again (double tap / retry) = no second event, no stats
  r = await run.aiCommand({ text: 'CE tomorrow. Check Rodrigo text.', id: 'c1' });
  assert.equal(r.repeat, true); assert.equal(Object.keys(S.items).length, 1);
  // AI path: two events, one timed with color
  answer = { action: 'create', question: '', events: [{ title: 'Make coffee', date: T, start: '', end: '', minutes: 0, color: 'none' },
    { title: 'Call Andrew', date: '2026-11-30', start: '14:00', end: '', minutes: 0, color: 'red' }] };
  r = await run.aiCommand({ text: 'make coffee, and tomorrow 2pm red call Andrew', id: 'c2' });
  assert.equal(groqCalls, 1); assert.equal(r.path, 'ai'); assert.equal(r.created.length, 2); assert.equal(r.tokens.in, 400);
  assert.equal(lastBody.model, ai.DEFAULTS.model); assert.equal(lastBody.reasoning_effort, 'low'); assert.equal(lastBody.response_format.json_schema.strict, true);
  assert.equal(Object.values(S.items).find(i => i.summary === 'Call Andrew').colorId, '11');
  // retry of c2 after a lost answer: same reading reused, no AI call, no new events
  r = await run.aiCommand({ text: 'make coffee, and tomorrow 2pm red call Andrew', id: 'c2' });
  assert.equal(groqCalls, 1); assert.equal(Object.keys(S.items).length, 3);
  // clarify: nothing created
  answer = { action: 'clarify', question: 'Which day is the dentist?', events: [] };
  r = await run.aiCommand({ text: 'dentist sometime', id: 'c3' });
  assert.equal(r.clarify, true); assert.equal(r.reply, 'Which day is the dentist?'); assert.equal(Object.keys(S.items).length, 3);
  // AI down: one retry, then a clear error; counted as a failure
  answer = 'boom'; groqCalls = 0;
  await assert.rejects(run.aiCommand({ text: 'something odd', id: 'c4' }), /AI error: down/); assert.equal(groqCalls, 2);
  // partial success: a bad calendar keeps the others
  const bad = { calPanelCreateEvent: async q => { if (q.title === 'B') throw new Error('nope'); return cal.OPS.calPanelCreateEvent(q); } };
  answer = { action: 'create', question: '', events: ['A', 'B', 'C'].map(t => ({ title: t, date: T, start: '', end: '', minutes: 0, color: 'none' })) };
  r = await ai.makeAi(bad, db, { fetch: fakeFetch, key: 'k', now: () => now }).aiCommand({ text: 'a, b and c', id: 'c5' });
  assert.deepEqual([r.created.length, r.failed.length], [2, 1]); assert.ok(/✗ B — nope/.test(r.reply));
  // stats
  const st = await run.aiStats();
  assert.equal(st.month, '2026-11'); assert.equal(st.fast, 1); assert.ok(st.ai >= 3); assert.equal(st.fails, 1); assert.ok(st.usd > 0 && st.usd < 0.001); assert.ok(st.totP50 != null);
  // daily cap (config doc) — fast path still works
  db.D['gantt/aiCfg'] = { dailyCap: 1 };
  const capped = ai.makeAi(cal.OPS, db, { fetch: fakeFetch, key: 'k', now: () => now });
  await assert.rejects(capped.aiCommand({ text: 'something new', id: 'c6' }), /Daily AI limit/);
  assert.equal((await capped.aiCommand({ text: 'CE today. Wash face', id: 'c7' })).path, 'fast');
  // model from the config doc
  db.D['gantt/aiCfg'] = { model: 'openai/gpt-oss-20b' };
  answer = { action: 'create', question: '', events: [{ title: 'Z', date: T, start: '', end: '', minutes: 0, color: 'none' }] };
  await ai.makeAi(cal.OPS, db, { fetch: fakeFetch, key: 'k', now: () => now }).aiCommand({ text: 'zz thing', id: 'c8' });
  assert.equal(lastBody.model, 'openai/gpt-oss-20b');
  // 12/8: day = default day in the prompt (not today only); defColor fills events with no color, keeps a named one.
  answer = { action: 'create', question: '', events: [{ title: 'Y1', date: '2026-12-02', start: '', end: '', minutes: 0, color: 'none' }, { title: 'Y2', date: '2026-12-02', start: '', end: '', minutes: 0, color: 'blue' }] };
  db.D['gantt/aiCfg'] = {};
  await ai.makeAi(cal.OPS, db, { fetch: fakeFetch, key: 'k', now: () => now }).aiCommand({ text: 'y one and y two', id: 'c9', day: '2026-12-02', defColor: 'yellow' });
  assert.ok(/No date given = \w+ 2026-12-02/.test(lastBody.messages[1].content), 'day not in the prompt');
  const items = Object.values(S.items);
  assert.equal(items.find(i => i.summary === 'Y1').colorId, '5'); assert.equal(items.find(i => i.summary === 'Y2').colorId, '9');
  assert.ok(!/No date given/.test(ai.userMsg('x', now)) && !/No date given/.test(ai.userMsg('x', now, T)));
}
console.log('✓ functions AI: fast path, AI path, validation, color, no duplicates on retry, clarify, AI down, partial success, stats, daily cap, model from config');
{ // fast path never guesses past a second part or a date word
  const ai = await import('../functions/ai-core.mjs');
  for (const s of ['CE in two days. Oil change', 'CE Dec 3. Renew registration', 'CE dentist: 3pm', 'CE weekend trip', 'CE today. Call Bo! Then gym'])
    assert.equal(ai.fastParse(s, '2026-11-29'), null, 'goes to AI: ' + s);
  assert.equal(ai.fastParse('CE tomorrow. Email landlord about the leak', '2026-11-29').events[0].title, 'Email landlord about the leak');
}

// ---- Watch route (12/8): pairing code → key once, wrong code / expiry / tries, check, undo window, unpair
{
  const { makeWatch } = await import('../functions/watch-core.mjs');
  let t = 1e12; const db = fakeDb({});
  const w = makeWatch(db, { now: () => t });
  await assert.rejects(w.watchPair({ code: '123456' }), /No pairing code/);
  const { code } = await w.watchPairStart();
  assert.match(code, /^\d{6}$/);
  assert.ok(!JSON.stringify(db.D).includes(code), 'code stored in clear');
  await assert.rejects(w.watchPair({ code: code === '000000' ? '111111' : '000000' }), /Wrong code/);
  const { key } = await w.watchPair({ code, name: 'Galaxy' });
  assert.ok(key.length >= 40 && !JSON.stringify(db.D).includes(key), 'key stored in clear');
  await assert.rejects(w.watchPair({ code }), /No pairing code/); // used up
  const k = await w.check(key); assert.equal(k.name, 'Galaxy'); assert.equal(await w.check('x'.repeat(48)), null);
  await w.remember('w1', k.h, [{ eventId: 'e@google.com', startMs: 5, calId: 'c' }]);
  await assert.rejects(w.undoList('w1', 'other'), /Nothing to undo/);
  assert.deepEqual(await w.undoList('w1', k.h), [{ eventId: 'e@google.com', startMs: 5, calId: 'c' }]);
  assert.deepEqual(await w.undoList('w1', k.h), []); // once
  await w.remember('w2', k.h, []); t += 3 * 60000; await assert.rejects(w.undoList('w2', k.h), /Too late/);
  // tries + expiry
  const c2 = (await w.watchPairStart()).code, bad = c2 === '000000' ? '111111' : '000000';
  for (let i = 0; i < 5; i++) await assert.rejects(w.watchPair({ code: bad }), /Wrong code/);
  await assert.rejects(w.watchPair({ code: c2 }), /Too many tries/);
  const c3 = (await w.watchPairStart()).code; t += 11 * 60000; await assert.rejects(w.watchPair({ code: c3 }), /No pairing code/);
  assert.equal((await w.watchList()).length, 1); await w.watchUnpair('all'); assert.equal(await w.check(key), null);
}
console.log('✓ functions watch: pair code → key once (hashes only), wrong / expired / 5 tries, check, undo own add within 2 min, unpair');

// ---- Watch timer remote (12/19): summary + every op writes the phone's records (functions/timer-core.mjs)
{
  const tc = await import('../functions/timer-core.mjs'), core = await import('../functions/cal-core.mjs');
  let t = core.wallMs(2026, 12, 19, 8, 0);
  const db = fakeDb({ 'ganttCal/2026-12': { ev: JSON.stringify([
    { eventId: 'r1@google.com', startMs: core.wallMs(2026, 12, 19, 9, 0), end: core.isoLocal(core.wallMs(2026, 12, 19, 9, 45)), calId: 'c', cal: 'Repeat Tasks', title: '[] coffee, [] yoga', recurring: true, allDay: false },
    { eventId: 'r2@google.com', startMs: core.wallMs(2026, 12, 19, 10, 0), end: '', calId: 'c', cal: 'Julius', title: 'a, b', recurring: true, allDay: false },
    { eventId: 'r3@google.com', startMs: core.wallMs(2026, 12, 21, 9, 0), end: '', calId: 'c', cal: 'Repeat Tasks', title: 'x, y', recurring: true, allDay: false }]) } });
  const w = tc.makeWatchTimer(db, { now: () => t }), step = ms => { t += ms; };
  const nb = x => x.next.filter(b => !b.later), names = b => b.items.map(i => i.n + ':' + i.s).join(' ');
  let s = await w.watchTimer();
  assert.equal(s.run, null); assert.equal(nb(s).length, 0);
  assert.deepEqual(s.routines.map(r => r.n), ['[] coffee, [] yoga'], 'only today\'s Repeat… comma events');
  assert.deepEqual(s.today.map(e => e.n), [], '12/28: only the event section: those timed events are on other calendars');
  { const M = core.MAIN, d = t => tc.todayEvents([{ id: 't1', title: 'sleep', allDay: false, startMs: t + 3600e3, end: '', calId: 'sleep@group' },
    { id: 't2', title: 'call', allDay: false, startMs: t + 7200e3, end: '', calId: M }, { id: 't3', title: 'sched', allDay: false, startMs: t + 1800e3, end: '', calId: 'x@group', sched: true },
    { id: 'a2', title: 'B', allDay: true, start: '2026-12-19', end: '2026-12-20' }, { id: 'a1', title: 'A', allDay: true, start: '2026-12-18', end: '2026-12-20', ord: 1 },
    { id: 'x', title: 'done', allDay: true, start: '2026-12-19', end: '2026-12-20', done: true }, { id: 'b', title: 'bday', allDay: true, start: '2026-12-19', end: '2026-12-20', life: true },
    { id: 'y', title: 'tomorrow', allDay: true, start: '2026-12-20', end: '2026-12-21' }], t, null).map(e => e.n);
    assert.deepEqual(d(t), ['A', 'B', 'sched', 'call'], 'Ordered → Unordered → Scheduled (app-scheduled + main calendar); no sleep / done / birthdays / other days');
    assert.deepEqual(tc.todayEvents([{ id: 't1', title: 'sleep', allDay: false, startMs: t + 3600e3, calId: 'sleep@group' }, { id: 't2', title: 'call', allDay: false, startMs: t + 7200e3, calId: M }], t, ['sleep@group']).map(e => e.n), ['sleep'], 'picked Scheduled calendars (kv fadCals) replace the main-only default'); }
  s = await w.watchTimerDo({ do: 'say', text: 'shake, meds, stretch' }); step(1000);
  assert.equal(s.run, null); assert.equal(nb(s).length, 1); assert.equal(names(nb(s)[0]), 'shake:0 meds:0 stretch:0');
  const ev0 = Object.values(db.D['ganttDays/2026-12-19'].tmr).map(x => JSON.parse(x));
  assert.ok(ev0.every(e => e.date === '2026-12-19' && e.dev === 'watch' && e.act === 'fix' && e.blk.startsWith('sw-')), 'records shaped like the phone\'s');
  s = await w.watchTimerDo({ do: 'go', bid: nb(s)[0].bid }); step(60000);
  assert.equal(s.run.n, 'shake'); assert.equal(s.run.bn, 'shake, meds, stretch'); assert.equal(nb(s).length, 0, 'started = out of Up next');
  s = await w.watchTimerDo({ do: 'next' }); step(1000);
  assert.equal(names(s.run), 'shake:1 meds:3 stretch:0'); assert.equal(s.run.n, 'meds');
  s = await w.watchTimerDo({ do: 'say', text: 'email Bo' }); step(1000);
  assert.equal(names(s.run), 'shake:1 meds:3 stretch:0 email Bo:0'); assert.equal(s.run.bn, 'shake, meds, stretch, email Bo');
  s = await w.watchTimerDo({ do: 'item', id: s.run.items[1].id, v: 2 }); step(1000); // skip the running part → next starts
  assert.equal(names(s.run), 'shake:1 meds:2 stretch:3 email Bo:0');
  s = await w.watchTimerDo({ do: 'later', id: s.run.items[3].id }); step(1000);
  assert.equal(names(s.run), 'shake:1 meds:2 stretch:3 email Bo:2'); assert.equal(nb(s).length, 1); assert.equal(names(nb(s)[0]), 'email Bo:0');
  s = await w.watchTimerDo({ do: 'say', text: 'call mom', to: 'next' }); step(1000);
  assert.equal(nb(s).length, 2, 'to: next = new Up next block while running');
  s = await w.watchTimerDo({ do: 'later', id: s.run.items[2].id }); step(1000); // running part → skipped, next open starts, carried to first Up next block
  assert.equal(names(s.run), 'shake:1 meds:2 stretch:2 email Bo:2 :3', '12/21: nothing open left → the block keeps running on a blank part'); assert.equal(names(nb(s)[0]), 'call mom:0 stretch:0', 'said adds go on top of Up next');
  assert.deepEqual(await w.watchTimerDo({ do: 'next' }).then(x => names(x.run)), names(s.run), '✓ on the blank part with nothing waiting = no change');
  s = await w.watchTimerDo({ do: 'say', text: 'tidy, sweep' }); step(1000);
  assert.equal(names(s.run), 'shake:1 meds:2 stretch:2 email Bo:2 tidy:3 sweep:0', 'said text names the blank part');
  s = await w.watchTimerDo({ do: 'next' }); step(1000); s = await w.watchTimerDo({ do: 'next' }); step(1000);
  assert.equal(names(s.run), 'shake:1 meds:2 stretch:2 email Bo:2 tidy:1 sweep:1 :3');
  s = await w.watchTimerDo({ do: 'stop' }); step(1000);
  assert.equal(s.run, null, '■ ends it');
  { const ev = Object.values(db.D['ganttDays/2026-12-19'].tmr).map(x => JSON.parse(x)); assert.ok(ev.some(e => e.item === 'swdel' && e.blk === ev.filter(q => q.act === 'start').pop().blk), '■ drops the blank part'); }
  s = await w.watchTimerDo({ do: 'drop', bid: nb(s)[1].bid }); step(1000);
  assert.deepEqual(nb(s).map(b => b.n), ['call mom']);
  s = await w.watchTimerDo({ do: 'del', id: nb(s)[0].items[1].id }); step(1000);
  assert.equal(names(nb(s)[0]), 'call mom:0');
  // routine: loaded with the Auto Up next tag, first open part starts, end = the event's end; never offered again
  s = await w.watchTimerDo({ do: 'routine', tag: s.routines[0].tag }); step(1000);
  assert.equal(names(s.run), 'coffee:3 yoga:0'); assert.equal(s.run.end, core.wallMs(2026, 12, 19, 9, 45)); assert.equal(s.routines.length, 0);
  const tags = Object.values(db.D['ganttDays/2026-12-19'].tmr).map(x => JSON.parse(x)).filter(e => e.item === 'swbsrc').map(e => e.name);
  assert.deepEqual(tags, ['r1@google.com@' + core.wallMs(2026, 12, 19, 9, 0)]);
  s = await w.watchTimerDo({ do: 'stop' }); step(1000);
  assert.equal(s.run, null);
  // plain timer (started on the phone) + said parts → becomes a block; one word = its name
  db.D['ganttDays/2026-12-19'].tmr.tp = JSON.stringify({ op: 'tp', date: '2026-12-19', at: t, act: 'start', blk: 'sw-plain', item: '', name: '', value: null, dev: 'd' }); step(1000);
  s = await w.watchTimerDo({ do: 'say', text: 'laundry' }); step(1000);
  assert.equal(s.run.n, 'laundry'); assert.equal(s.run.bid, '');
  s = await w.watchTimerDo({ do: 'say', text: 'fold, iron' }); step(1000);
  assert.equal(s.run.bn, 'laundry, fold, iron'); assert.equal(names(s.run), 'laundry:3 fold:0 iron:0');
  s = await w.watchTimerDo({ do: 'say', text: 'dishes', start: true }); step(1000);
  assert.equal(s.run.n, 'laundry', 'running: start flag ignored, appended'); assert.equal(s.run.items.length, 4);
  await w.watchTimerDo({ do: 'stop' }); s = await w.watchTimerDo({ do: 'say', text: 'read', start: true });
  assert.equal(s.run.n, 'read'); assert.ok(s.run.ms >= 0 && s.run.since >= t && s.run.since < t + 10);
  await assert.rejects(w.watchTimerDo({ do: 'nope' }), /Unknown/);
  { // 12/23: a block that ends leaves its unfinished parts in Later (swdone 2, name 'stop'); a lone task doesn't
    const D = {}, w2 = tc.makeWatchTimer(fakeDb(D), { now: () => t }); let q = await w2.watchTimerDo({ do: 'say', text: 'one, two, three', start: true }); step(1000);
    const left = async () => { const evs = Object.values(D['ganttDays/2026-12-19'].tmr).map(x => JSON.parse(x)); return [...new Set(evs.filter(e => e.item === 'swdone' && e.value === 2 && e.name === 'stop').map(e => evs.find(x => x.blk === e.blk && x.item === 'swname').name))].sort().join(); };
    q = await w2.watchTimerDo({ do: 'next' }); step(1000); assert.equal(await left(), '', 'nothing moves while it runs');
    q = await w2.watchTimerDo({ do: 'stop' }); step(1000); assert.equal(q.run, null); assert.equal(await left(), 'three,two');
    q = await w2.watchTimerDo({ do: 'say', text: 'solo', start: true }); step(1000); await w2.watchTimerDo({ do: 'stop' }); step(1000); assert.equal(await left(), 'three,two', 'a lone task is a plain timer');
    q = await w2.watchTimerDo({ do: 'say', text: 'four, five', start: true }); step(1000); q = await w2.watchTimerDo({ do: 'say', text: 'six', to: 'next' }); step(1000);
    await w2.watchTimerDo({ do: 'go', bid: nb(q)[0].bid }); assert.equal(await left(), 'five,four,three,two', 'another block taking over');
  }
  { // 12/24: Later rows (↷ parts, the phone's Later list) show in next too; ▶ starts one, ＋ adds it to the running block, ✕ clears it
    const D = {}, w3 = tc.makeWatchTimer(fakeDb(D), { now: () => t }); let q = await w3.watchTimerDo({ do: 'say', text: 'a1, a2, a3', start: true }); step(1000);
    q = await w3.watchTimerDo({ do: 'item', id: q.run.items[1].id, v: 2 }); step(1000); q = await w3.watchTimerDo({ do: 'item', id: q.run.items[2].id, v: 2 }); step(1000);
    const L = x => x.next.filter(b => b.later).map(b => b.n).join('|');
    assert.equal(L(q), 'a2|a3', 'skipped parts = Later rows (same block: block order)'); assert.ok(q.next.find(b => b.later).task && !q.next.find(b => b.later).bid);
    q = await w3.watchTimerDo({ do: 'lgo', id: q.next.find(b => b.n === 'a2').lid, to: 'add' }); step(1000);
    assert.equal(names(q.run), 'a1:3 a2:2 a3:2 a2:0', '＋ = added to the running block'); assert.equal(L(q), 'a3');
    q = await w3.watchTimerDo({ do: 'lx', id: q.next[0].lid }); step(1000); assert.equal(L(q), '', '✕ clears it');
    q = await w3.watchTimerDo({ do: 'item', id: q.run.items[0].id, v: 2 }); step(1000); assert.equal(L(q), 'a1');
    q = await w3.watchTimerDo({ do: 'lgo', id: q.next[0].lid }); step(1000);
    assert.equal(q.run.n, 'a1'); assert.equal(q.run.items.length, 1, '▶ = a new one-task timer'); assert.equal(L(q).split('|').includes('a1'), false);
    await assert.rejects(w3.watchTimerDo({ do: 'lgo', id: 'nope' }), /Not in Later/);
    { const w4 = tc.makeWatchTimer(fakeDb({}), { now: () => t }); const b = await w4.watchTimerDo({ do: 'blank' }); assert.ok(b.run && b.run.n === '' && b.run.bid === '', '12/31: empty send = a blank timer');
      assert.equal((await w4.watchTimerDo({ do: 'blank' })).run.id, b.run.id, 'blank while running = no change'); }
    q = await w3.watchTimerDo({ do: 'say', text: 'mail, gym', start: true, to: 'new' }); step(1000);
    assert.equal(names(q.run), 'mail:3 gym:0', '12/28 to: new = its own timer while another runs');
  }
}
console.log('✓ functions watch timer: summary, say (Up next / append / plain → block), go, next, skip, later, drop, del, routine tag + end, stop, Later rows (lgo / lx), today\'s events, blank start');

