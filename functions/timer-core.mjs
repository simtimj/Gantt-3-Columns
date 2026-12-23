/* Watch timer remote (2026-12-19, Julius: "use the timer portion of this app… connect it to my watch… select tasks or
   blocks… quickly start… append to an existing task… mostly through mic"; NOTES "Watch timer remote").
   The timer is an event log (ganttDays/<date>.tmr.<op>, src/pwa-shim/06-block-timer). This file is a server copy of
   the few PWA rules the watch needs (Index_ExtrasTimer entries / blocks / blkNext / itemSet / itemSkipNext / swAppend /
   blkQueue / Auto Up next), so the watch reads one small summary and writes the same records the phone would.
   Keep the two in step: tools/functions-test.mjs "functions watch timer" covers each op. */
import { ymd, dayMs } from './cal-core.mjs';

const DAY = 864e5, KEEP_DAYS = 14, NAME_MAX = 1000, ACTS = { start: 1, pause: 1, finish: 1, istart: 1, istop: 1, fix: 1, est: 1 };
const isSw = id => String(id || '').startsWith('sw-');
const num = e => e && Number(e.value) > 0 ? Number(e.value) : null;
const clean = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();

// ---- PWA rules (same names as Index_ExtrasTimer) ----
export const boxed = t => /^\s*\[\s*[xX✓✔]?\s*\]/.test(String(t || ''));
export function blkParts(title) {
  const s = clean(title);
  const pcs = boxed(s) ? s.split(/(?=\[\s*[xX✓✔]?\s*\])/).map(t => t.replace(/[\s,]+$/, '')) : s.split(',');
  return pcs.map(t => { t = t.trim(); const m = t.match(/^\[\s*([xX✓✔]?)\s*\]\s*/); return { n: m ? t.slice(m[0].length).trim() : t, done: !!(m && m[1]) }; }).filter(p => p.n);
}
export const blkSplit = t => blkParts(t).map(p => p.n);
export function joinC(a, b) { a = String(a || '').replace(/\s+$/, ''); b = clean(b); if (!b) return a; return !a.trim() ? b : /,$/.test(a) ? a + ' ' + b : a + ', ' + b; }

// Entries (stopwatch runs) + the newest fix per item, from the raw events. Same rule as the PWA: any start stops the running one.
export function entries(events, now) {
  const all = events.slice().sort((a, b) => a.at - b.at || (a.op < b.op ? -1 : 1)), E = {}, F = {};
  let cur = null;
  const close = t => { if (cur) { const x = E[cur]; if (x.open != null) { x.segs.push([x.open, t]); x.open = null; } cur = null; } };
  all.forEach(e => {
    const sw = isSw(e.blk);
    if (e.act === 'fix') { if (sw && /^sw/.test(e.item || '')) (F[e.blk] || (F[e.blk] = {}))[e.item] = e; return; }
    if (e.act === 'start' || e.act === 'istart') {
      if (cur && cur !== e.blk) close(e.at);
      if (sw && e.act === 'start') { const x = E[e.blk] || (E[e.blk] = { id: e.blk, name: e.name || '', segs: [], open: null }); if (x.open == null) x.open = e.at; cur = e.blk; }
    } else if ((e.act === 'pause' || e.act === 'finish') && sw && cur === e.blk) close(e.at);
  });
  const runId = cur;
  if (runId) E[runId].segs.push([E[runId].open, now]);
  const list = Object.values(E).filter(x => x.segs.length).map(x => {
    const f = F[x.id] || {}, run = x.id === runId;
    if (f.swdel && Number(f.swdel.value) === 1) return null;
    let segs = x.segs; const a = num(f.swa), b = run ? null : num(f.swb);
    if (a != null || b != null) { const A = a != null ? a : segs[0][0], B = run ? now : b != null ? b : segs[segs.length - 1][1]; if (B > A) segs = [[A, B]]; }
    const nm = (f.swname && f.swname.name) || x.name || '';
    return { id: x.id, name: nm === '(no name)' ? '' : nm, segs, run, ms: segs.reduce((n, [p, q]) => n + Math.max(0, q - p), 0),
      blk: f.swblk ? String(f.swblk.name || '') : '', done: !!(f.swdone && Number(f.swdone.value) >= 1) };
  }).filter(Boolean);
  return { list, F };
}
export function blocks(list, F) {
  const byId = {}, B = {}; list.forEach(x => byId[x.id] = x);
  Object.keys(F).forEach(id => { const f = F[id]; if (f.swbname) B[id] = { id, name: f.swbname.name || '', at: f.swbname.at, top: f.swbtop ? Number(f.swbtop.value) || 0 : 0,
    task: !!(f.swbtask && Number(f.swbtask.value) === 1), src: f.swbsrc ? String(f.swbsrc.name || '') : '', items: [] }; });
  Object.keys(F).forEach(id => {
    const f = F[id]; if (!f.swblk || (f.swdel && Number(f.swdel.value) === 1)) return;
    const b = B[f.swblk.name]; if (!b) return; const x = byId[id] || null;
    b.items.push({ id, name: (f.swname && f.swname.name) || (x ? x.name : '') || '', pos: Number(f.swblk.value) || 0,
      done: !!(f.swdone && Number(f.swdone.value) >= 1), skip: !!(f.swdone && Number(f.swdone.value) === 2), skx: !!(f.swskx && Number(f.swskx.value) === 1), x });
  });
  return Object.values(B).filter(b => b.items.length).map(b => {
    b.items.sort((p, q) => p.pos - q.pos || (p.id < q.id ? -1 : 1));
    b.run = b.items.some(i => i.x && i.x.run);
    return b;
  });
}
/* 12/23 (PWA fwSwLeft): a block that ended leaves its unfinished named parts in Later, marked name 'stop'. A lone task = a plain timer. */
export function leftRecs(b) {
  const its = b ? b.items.filter(i => clean(i.name)) : []; if (its.length < 2) return [];
  return its.filter(i => !i.done).flatMap(i => [{ act: 'fix', id: i.id, item: 'swdone', name: 'stop', value: 2 }].concat(i.skx ? [{ act: 'fix', id: i.id, item: 'swskx', value: 0 }] : []));
}
export const blkQueued = b => !b.items.some(i => i.x) && b.items.some(i => !i.done);
const qOrder = (p, q) => (q.top || 0) - (p.top || 0) || (p.at || 0) - (q.at || 0);

/* Today's repeating comma-list events that Auto Up next would load (default rule: calendars named "Repeat…", starting
   today or within 12 h) and no block carries yet. The phone's per-series Auto choices are device-local, so the watch
   uses the default; a tag (eventId@startMs) the phone already loaded or dropped is never offered again. */
export function routines(cal, tags, now) {
  const day0 = dayMs(ymd(now)), until = now + 12 * 3600e3, seen = new Set();
  return (cal || []).filter(x => x && x.recurring && !x.done && x.eventId && !x.allDay && /repeat/i.test(String(x.cal || '')) &&
    Number(x.startMs) >= day0 - 6e4 && Number(x.startMs) <= until && blkSplit(x.title).length > 1)
    .sort((p, q) => p.startMs - q.startMs)
    .map(x => ({ tag: x.eventId + '@' + Number(x.startMs), n: clean(x.title), at: Number(x.startMs), end: Date.parse(x.end) || 0 }))
    .filter(r => !tags.has(r.tag) && !seen.has(r.tag) && seen.add(r.tag));
}

// The watch's whole view: the running entry (+ its block) and Up next. s per part: 0 open · 1 done · 2 skipped · 3 running.
export function summary(events, now, cal) {
  const { list, F } = entries(events, now), bl = blocks(list, F), run = list.find(x => x.run) || null;
  const st = i => i.x && i.x.run ? 3 : i.skip ? 2 : i.done ? 1 : 0;
  const parts = b => b.items.map(i => ({ id: i.id, n: i.name, s: st(i) }));
  const tags = new Set(Object.keys(F).filter(id => F[id].swbsrc).map(id => String(F[id].swbsrc.name || '')));
  let r = null;
  if (run) {
    const b = run.blk && bl.find(x => x.id === run.blk), seg = run.segs[run.segs.length - 1];
    r = { id: run.id, n: run.name, ms: run.ms, since: seg ? seg[0] : now, bid: b ? b.id : '', bn: b ? b.name : '', items: b ? parts(b) : [], end: 0 };
    const src = b && b.src, ev = src && (cal || []).find(x => x.eventId + '@' + Number(x.startMs) === src);
    if (ev) r.end = Date.parse(ev.end) || 0; // block loaded from a calendar event: buzz at the event's end
  }
  const next = bl.filter(blkQueued).sort(qOrder).slice(0, 30).map(b => ({ bid: b.id, n: b.name, task: b.task, items: parts(b) }));
  return { now, run: r, next, routines: routines(cal, tags, now).slice(0, 10) };
}

/* ---- ops: the records one watch tap writes (same as the phone's swRec list). Each op returns [records] ---- */
export function makeOps(rid) {
  const name = (id, n) => ({ act: 'fix', id, item: 'swname', name: String(n).slice(0, 120) });
  const doneRec = (id, p) => p && p.done ? [{ act: 'fix', id, item: 'swdone', value: 1 }] : [];
  function queue(title, src, top) { // blkQueue → [recs, ids]
    const t = clean(title), ps = blkParts(t); if (!ps.length) return [[], []];
    const bid = rid('sw-k'), recs = [{ act: 'fix', id: bid, item: 'swbname', name: t.slice(0, NAME_MAX) }], ids = [];
    if (top) recs.push({ act: 'fix', id: bid, item: 'swbtop', value: top });
    if (src) recs.push({ act: 'fix', id: bid, item: 'swbsrc', name: String(src) });
    ps.forEach((p, i) => { const id = rid('sw-'); ids.push({ id, n: p.n, done: p.done }); recs.push({ act: 'fix', id, item: 'swblk', name: bid, value: i + 1 }, name(id, p.n), ...doneRec(id, p)); });
    return [recs, ids];
  }
  function next(b, val) { // blkNext
    const cur = b.items.find(i => i.x && i.x.run), recs = [];
    if (cur) recs.push({ act: 'fix', id: cur.id, item: 'swdone', value: val === 2 ? 2 : 1 }, { act: 'finish', id: cur.id });
    const k = cur ? b.items.indexOf(cur) : -1, open = i => !i.done && i !== cur;
    const nx = b.items.slice(k + 1).find(open) || b.items.slice(0, Math.max(0, k)).find(open) || null;
    // 12/21: the last ✓ keeps the block running on a blank part (PWA blkNext); ✓ on that blank part only moves on to a waiting one.
    if (cur && blank(cur)) { if (!nx) return []; recs.splice(0, 1, { act: 'fix', id: cur.id, item: 'swdel', value: 1 }); }
    if (nx) recs.push({ act: 'start', id: nx.id, name: nx.name || '' });
    else if (cur) { const id = rid('sw-'); recs.push({ act: 'fix', id, item: 'swblk', name: b.id, value: b.items[b.items.length - 1].pos + 1 }, { act: 'start', id, name: '' }); }
    return recs;
  }
  const blank = it => !!it && !String(it.name || '').trim();
  const go = it => (it.done ? [{ act: 'fix', id: it.id, item: 'swdone', value: 0 }] : []).concat([{ act: 'start', id: it.id, name: it.name || '' }]);
  return {
    // ▶ on an Up next block: its first open part starts.
    go(S, q) { const b = S.blk(q.bid), it = b && b.items.find(i => !i.done); if (!it) throw new Error('Nothing left in that block'); return go(it); },
    // ▶ on one part.
    start(S, q) { const it = S.item(q.id); if (!it) throw new Error('Not found — pull to refresh'); return go(it); },
    stop(S) { const run = S.run(); return run ? [{ act: 'finish', id: run.id }].concat(run.blk && blank(run) ? [{ act: 'fix', id: run.id, item: 'swdel', value: 1 }] : []) : []; },
    // ✓ the running part: done, the next open part of its block starts (a plain timer just stops, done).
    next(S) {
      const run = S.run(); if (!run) return [];
      const b = run.blk && S.blk(run.blk);
      return b ? next(b, 1) : [{ act: 'fix', id: run.id, item: 'swdone', value: 1 }, { act: 'finish', id: run.id }];
    },
    // ○ on a part: v 1 done · 2 skip · 0 open (itemSet). The running part goes on to the next one.
    item(S, q) {
      const it = S.item(q.id), b = it && S.blk(it.bid), v = Number(q.v) || 0; if (!it) throw new Error('Not found — pull to refresh');
      const skx = v === 2 && it.skx ? [{ act: 'fix', id: it.id, item: 'swskx', value: 0 }] : [];
      if (it.x && it.x.run) return (v ? next(b, v) : []).concat(skx);
      return [{ act: 'fix', id: it.id, item: 'swdone', value: v }].concat(skx);
    },
    // ✕ → Next block (itemSkipNext): skipped here, added to the first other Up next block (else a new one).
    later(S, q) {
      const it = S.item(q.id), b = it && S.blk(it.bid); if (!it) throw new Error('Not found — pull to refresh');
      const recs = it.x && it.x.run ? next(b, 2).concat([{ act: 'fix', id: it.id, item: 'swskx', value: 1 }])
        : [{ act: 'fix', id: it.id, item: 'swdone', value: 2 }, { act: 'fix', id: it.id, item: 'swskx', value: 1 }];
      const to = S.queued().find(x => x.id !== b.id);
      if (to) { const end = to.items.length ? to.items[to.items.length - 1].pos : 0, id = rid('sw-'); recs.push({ act: 'fix', id, item: 'swblk', name: to.id, value: end + 1 }, name(id, it.name || '')); }
      else recs.push(...queue(it.name || '')[0]);
      return recs;
    },
    // 🗑 one part (itemDrop); running → stopped first.
    del(S, q) { const it = S.item(q.id); if (!it) return []; return (it.x && it.x.run ? [{ act: 'finish', id: it.id }] : []).concat([{ act: 'fix', id: it.id, item: 'swdel', value: 1 }]); },
    // 🗑 a whole Up next block (blkDrop).
    drop(S, q) { const b = S.blk(q.bid); return b ? b.items.map(i => ({ act: 'fix', id: i.id, item: 'swdel', value: 1 })) : []; },
    /* 🎤 said text. Running → added to the running block (swAppend: commas = several parts, the block title grows; a plain
       timer becomes a block). Nothing running → a new Up next block (commas = parts), or `start` → it starts now. */
    say(S, q) {
      const text = clean(q.text); if (!text) throw new Error('Nothing heard');
      const run = S.run();
      if (run && q.to !== 'next') {
        const names = blkSplit(text), b = run.blk && S.blk(run.blk);
        if (b) {
          let pos = b.items.length ? b.items[b.items.length - 1].pos : 0; const recs = [], ns = names.slice();
          if (blank(run) && ns.length) recs.push(name(run.id, ns.shift())); // 12/21: the blank "What's next?" part becomes the said task
          ns.forEach(n => { const id = rid('sw-'); pos += 1; recs.push({ act: 'fix', id, item: 'swblk', name: b.id, value: pos }, name(id, n)); });
          recs.push({ act: 'fix', id: b.id, item: 'swbname', name: joinC(b.name, text).slice(0, NAME_MAX) });
          return recs;
        }
        const all = joinC(run.name, text), ps = blkParts(all);
        if (ps.length < 2) return [{ act: 'fix', id: run.id, item: 'swname', name: (ps[0] ? ps[0].n : all).slice(0, NAME_MAX) }];
        const bid = rid('sw-k'), recs = [{ act: 'fix', id: bid, item: 'swbname', name: all.slice(0, NAME_MAX) }, { act: 'fix', id: run.id, item: 'swblk', name: bid, value: 1 }, name(run.id, ps[0].n)];
        ps.slice(1).forEach((p, i) => { const id = rid('sw-'); recs.push({ act: 'fix', id, item: 'swblk', name: bid, value: i + 2 }, name(id, p.n), ...doneRec(id, p)); });
        return recs;
      }
      const [recs, ids] = queue(text, '', q.start ? 0 : S.now);
      const first = ids.find(i => !i.done);
      if (q.start && first) recs.push({ act: 'start', id: first.id, name: first.n.slice(0, 120) });
      return recs;
    },
    // ▶ on a routine (today's repeating event): loaded as a block tagged like Auto Up next, first open part starts.
    routine(S, q) {
      const r = S.routines.find(x => x.tag === q.tag); if (!r) throw new Error('Already loaded — pull to refresh');
      const [recs, ids] = queue(r.n, r.tag), first = ids.find(i => !i.done);
      if (q.start !== false && first) recs.push({ act: 'start', id: first.id, name: first.n.slice(0, 120) });
      return recs;
    }
  };
}

/* Reads / writes against Firestore. db = firebase-admin Firestore (or the test fake). */
export function makeWatchTimer(db, env = {}) {
  const now = () => (env.now ? env.now() : Date.now());
  const rid = p => p + now().toString(36) + Math.random().toString(36).slice(2, 7);
  async function events() {
    const since = ymd(now() - KEEP_DAYS * DAY), out = [];
    const qs = await db.collection('ganttDays').where('date', '>=', since).get();
    qs.docs.forEach(s => { const d = s.data() || {};
      Object.keys(d.tmr || {}).forEach(k => { try { const e = JSON.parse(d.tmr[k]); if (e && e.op && ACTS[e.act] && Number(e.at) > 0) out.push(e); } catch (x) {} }); });
    return out;
  }
  async function calToday() {
    const t = now(), mos = [...new Set([ymd(t).slice(0, 7), ymd(t + 12 * 3600e3).slice(0, 7)])], out = [];
    for (const mo of mos) {
      const d = await db.doc('ganttCal/' + mo).get();
      if (d.exists) { try { const v = JSON.parse(d.data().ev || '[]'); if (Array.isArray(v)) out.push(...v); } catch (e) {} }
    }
    return out;
  }
  async function save(recs) {
    const t0 = now(), date = ymd(t0), tmr = {};
    recs.forEach((r, n) => {
      if (!r || !isSw(r.id)) return;
      const op = rid('tw'), v = r.value === undefined || r.value === null || r.value === '' ? null : Number(r.value);
      tmr[op] = JSON.stringify({ op, date, at: t0 + n, act: r.act, blk: String(r.id).slice(0, 40), item: String(r.item || '').slice(0, 40), name: String(r.name == null ? '' : r.name).slice(0, NAME_MAX), value: v, dev: 'watch' });
    });
    if (Object.keys(tmr).length) await db.doc('ganttDays/' + date).set({ date, tmr }, { merge: true });
    return Object.keys(tmr).length;
  }
  function view(evs, cal, t) {
    const { list, F } = entries(evs, t), bl = blocks(list, F), S = { now: t };
    S.run = () => list.find(x => x.run) || null;
    S.blk = id => bl.find(b => b.id === id) || null;
    S.item = id => { for (const b of bl) { const i = b.items.find(x => x.id === id); if (i) return Object.assign({ bid: b.id }, i); } return null; };
    S.queued = () => bl.filter(blkQueued).sort(qOrder);
    S.routines = routines(cal, new Set(Object.keys(F).filter(id => F[id].swbsrc).map(id => String(F[id].swbsrc.name || ''))), t);
    return S;
  }
  const OPS = makeOps(rid);
  return {
    async watchTimer() { const [evs, cal] = await Promise.all([events(), calToday()]); return summary(evs, now(), cal); },
    async watchTimerDo(q) {
      q = q || {}; const op = OPS[q.do]; if (!op) throw new Error('Unknown timer action');
      const [evs, cal] = await Promise.all([events(), calToday()]);
      const S = view(evs, cal, now()), was = (S.run() || {}).blk;
      await save(op(S, q));
      let after = await events();
      if (was) { // the running block ended (■ or another start): its unfinished parts go to Later
        const S2 = view(after, cal, now());
        if ((S2.run() || {}).blk !== was && await save(leftRecs(S2.blk(was)))) after = await events();
      }
      return summary(after, now(), cal);
    }
  };
}
