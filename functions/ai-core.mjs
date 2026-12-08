/* Gaunt AI — natural-language Calendar Quick Add (2026-11-29, docs/NOTES.md → "Gaunt AI").
   Flow: command → fastParse (no AI) → else provider (Groq gpt-oss-20b, strict JSON) → validate → registered action
   (createEvents, via cal-core calPanelCreateEvent: opId = no duplicates) → reply built here (no second AI call).
   The AI only interprets; this file validates and runs. API keys stay in the function's environment.
   Config: Firestore doc gantt/aiCfg { provider, model, dailyCap, minutes } overrides DEFAULTS (change the model there,
   no code change). Stats: gantt/aiStats (this month: requests, fast / AI split, tokens, $, last 100 latencies). */
import { ymd, addDays, dayMs } from './cal-core.mjs';

export const DEFAULTS = { provider: 'groq', model: 'openai/gpt-oss-120b', dailyCap: 100, minutes: 60, timeoutMs: 8000 };
// $ per 1M tokens [input, output] (verified 2026-11-28; output includes reasoning tokens).
export const PRICES = { 'openai/gpt-oss-20b': [0.075, 0.30], 'openai/gpt-oss-120b': [0.15, 0.60] };
export const COLOR = { red: '11', yellow: '5', blue: '9' }; // = urgency 0 / 1 / 2 (URG_COLOR)
const WD = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const WD3 = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const weekday = s => new Date(s + 'T12:00:00Z').getUTCDay();
export function today(now) { return ymd(now == null ? Date.now() : now); }
// The next given weekday, today included ("CE Friday" on a Friday = today).
function nextWd(t, wd) { return addDays(t, (wd - weekday(t) + 7) % 7); }
const tidy = s => { s = String(s || '').replace(/\s+/g, ' ').trim().replace(/[.!]+$/, '').trim(); return s ? s[0].toUpperCase() + s.slice(1) : s; };

/* ---- Non-AI fast path: only shapes it can read with certainty, else null (→ AI). */
const DAY_RE = '(today|tonight|tomorrow|tmrw|' + WD.join('|') + ')';
export function fastParse(text, t) {
  const s = String(text || '').replace(/\s+/g, ' ').trim();
  let day = null, title = null, m;
  if ((m = s.match(new RegExp('^ce\\s+' + DAY_RE + '(?:\\s*[.,:;-]\\s*|\\s+)(.+)$', 'i')))) { day = m[1]; title = m[2]; } // CE tomorrow. Call Bo
  else if ((m = s.match(new RegExp('^(?:ce|add)\\s+(.+?)\\s+' + DAY_RE + '\\.?$', 'i')))) { title = m[1]; day = m[2]; } // Add clean bathroom today
  else if ((m = s.match(/^ce\s*[.,:;-]?\s+(.+)$/i))) { title = m[1]; day = 'today'; }                              // CE wash face
  else return null;
  title = tidy(title);
  // Anything that could mean a time, a count, a second event or a date → let the AI read it.
  if (!title || title.length > 120) return null;
  // A '.' / ':' left inside the title means a second part ("In two days. Oil change") → AI too.
  if (/[.:!?,;&+]/.test(title)) return null;
  if (/\d|\b(and|then|also|plus|at|on|in|by|from|until|till|for|next|this|last|every|after|before|noon|midnight|morning|afternoon|evening|tonight|today|tomorrow|tmrw|am|pm|days?|weeks?|months?|weekend|hours?|mins?|minutes?|red|yellow|blue|urgent|jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec|january|february|march|april|june|july|august|september|october|november|december)\b/i.test(title)) return null;
  if (new RegExp('\\b(' + WD.join('|') + ')\\b', 'i').test(title)) return null;
  const d = day.toLowerCase(), date = d === 'today' || d === 'tonight' ? t : d === 'tomorrow' || d === 'tmrw' ? addDays(t, 1) : nextWd(t, WD.indexOf(d));
  return { action: 'create', events: [{ title, date, start: '', end: '', minutes: 0, color: 'none' }] };
}

/* ---- Prompt + schema (short on purpose: fewer tokens = faster + cheaper). */
export const SCHEMA = {
  type: 'object', additionalProperties: false, required: ['action', 'question', 'events'],
  properties: {
    action: { type: 'string', enum: ['create', 'clarify'] },
    question: { type: 'string' },
    events: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['title', 'date', 'start', 'end', 'minutes', 'color'],
      properties: { title: { type: 'string' }, date: { type: 'string' }, start: { type: 'string' }, end: { type: 'string' },
        minutes: { type: 'integer' }, color: { type: 'string', enum: ['none', 'red', 'yellow', 'blue'] } } } }
  }
};
export const SYSTEM = [
  'You turn a calendar command into JSON events. CE = calendar event; "add" = add an event.',
  'Rules: one event per task ("A and B" = 2 events). Title = the task, short, first letter capital, keep his words, drop command words (CE, add, schedule, date and time words).',
  'date = YYYY-MM-DD; no date given = today. "Tuesday" or "next Tuesday" = the first Tuesday after today. "tonight" = today. A date past the list (e.g. "December 12"): work out YYYY-MM-DD yourself, never ask.',
  'start/end = 24h "HH:MM" or "". Only use a time the command says; never invent one. No time = all-day (start "", end "", minutes 0). Time with a length: minutes = length, end "". Time without length: minutes 0. "from 2 to 4" = start + end.',
  'Hours without am/pm: evening / tonight / night = pm; 1-6 = pm; noon = 12:00.',
  'color only if he names urgency: red/urgent/must do, yellow/next/soon, blue/later; else "none".',
  'If the task itself or its date/time is unclear, action "clarify" with a short question and no events. Otherwise action "create", question "".'
].join('\n');
export function userMsg(text, now, day) {
  const t = today(now), days = [];
  for (let i = 0; i < 8; i++) { const d = addDays(t, i); days.push(WD3[weekday(d)] + ' ' + d + (i === 0 ? ' (today)' : i === 1 ? ' (tomorrow)' : '')); }
  // No clock here: the 2026-11-29 benchmark showed the model copying the current time into all-day events.
  // day (12/8): the day on screen when he spoke from the quick add row; "no date given" = that day instead of today.
  const dflt = day && day !== t ? '\nNo date given = ' + WD3[weekday(day)] + ' ' + day + ' (the day he is looking at).' : '';
  return 'Dates: ' + days.join(', ') + dflt + '\nCommand: ' + String(text).slice(0, 600);
}

/* ---- Providers (OpenAI-compatible chat completions). New provider = one entry here. */
export const PROVIDERS = {
  groq: { url: 'https://api.groq.com/openai/v1/chat/completions', keyEnv: 'GROQ_API_KEY',
    extra: m => /gpt-oss/.test(m) ? { reasoning_effort: 'low', include_reasoning: false } : {} }
};
export async function interpret(text, cfg, opts = {}) {
  const now = opts.now == null ? Date.now() : opts.now, fetchFn = opts.fetch || fetch;
  const p = PROVIDERS[cfg.provider];
  if (!p) throw new Error('Unknown AI provider: ' + cfg.provider);
  const key = opts.key || process.env[p.keyEnv];
  if (!key) throw new Error('AI key missing (' + p.keyEnv + ')');
  const body = Object.assign({ model: cfg.model, temperature: 0, max_completion_tokens: 700,
    messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: userMsg(text, now, opts.day) }],
    response_format: { type: 'json_schema', json_schema: { name: 'calendar_command', strict: true, schema: SCHEMA } } }, p.extra(cfg.model));
  let lastErr = null, tries = 0, usage = { in: 0, out: 0 };
  while (tries < 2) {
    tries++;
    const t0 = Date.now(), ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), cfg.timeoutMs || DEFAULTS.timeoutMs);
    try {
      const res = await fetchFn(p.url, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key }, body: JSON.stringify(body) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = (j.error && j.error.message) || ('HTTP ' + res.status);
        lastErr = Object.assign(new Error(res.status === 429 ? 'AI is busy (rate limit) — try again in a moment' : 'AI error: ' + msg), { status: res.status });
        if (res.status >= 500 || res.status === 429) continue; // one retry
        break;
      }
      const u = j.usage || {};
      usage.in += Number(u.prompt_tokens) || 0; usage.out += Number(u.completion_tokens) || 0;
      const txt = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
      let out; try { out = JSON.parse(txt); } catch (e) { lastErr = new Error('AI answer was not valid JSON'); continue; }
      return { out, usage, ms: Date.now() - t0, tries, model: cfg.model };
    } catch (e) {
      lastErr = e.name === 'AbortError' ? new Error('AI took too long') : new Error('AI unreachable: ' + e.message);
    } finally { clearTimeout(timer); }
  }
  throw Object.assign(lastErr || new Error('AI failed'), { usage, tries });
}

/* ---- Validation: AI output → calPanelCreateEvent requests, or a clarify question. Never trusts the model. */
const HM = /^([01]?\d|2[0-3]):([0-5]\d)$/;
const toMin = s => { const m = String(s).match(HM); return m ? +m[1] * 60 + +m[2] : null; };
const hhmm = n => String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
export function validate(out, t, cfg = DEFAULTS) {
  if (!out || typeof out !== 'object') return { error: 'AI answer was empty' };
  if (out.action === 'clarify') return { clarify: tidyQ(out.question) };
  if (out.action !== 'create' || !Array.isArray(out.events) || !out.events.length) return { clarify: tidyQ(out.question) };
  if (out.events.length > 10) return { error: 'More than 10 events in one command — split it up' };
  const reqs = [];
  for (const e of out.events) {
    const title = tidy(e && e.title).slice(0, 120);
    if (!title) return { clarify: 'What should the event be called?' };
    const date = String(e.date || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(dayMs(date)) || ymd(dayMs(date)) !== date) return { clarify: 'Which day is "' + title + '" for?' };
    if (date < addDays(t, -1) || date > addDays(t, 400)) return { clarify: 'Is ' + date + ' the right day for "' + title + '"?' };
    const color = COLOR[e.color] || '';
    const s = String(e.start || '').trim(), en = String(e.end || '').trim();
    if (!s) { reqs.push({ title, allDay: true, start: date, end: addDays(date, 1), colorId: color }); continue; }
    const a = toMin(s);
    if (a == null) return { clarify: 'What time is "' + title + '"?' };
    let b = en ? toMin(en) : null, endDate = date;
    if (en && b == null) return { clarify: 'When does "' + title + '" end?' };
    if (b == null) b = a + (Number(e.minutes) > 0 ? Math.min(Number(e.minutes), 24 * 60) : (cfg.minutes || DEFAULTS.minutes));
    if (b <= a && en) b += 24 * 60; // 10pm–1am
    if (b >= 24 * 60) { endDate = addDays(date, Math.floor(b / (24 * 60))); b %= 24 * 60; }
    reqs.push({ title, allDay: false, start: date + 'T' + hhmm(a), end: endDate + 'T' + hhmm(b), colorId: color });
  }
  return { reqs };
}
function tidyQ(q) { q = String(q || '').trim().slice(0, 200); return q || 'Can you say that a bit more clearly? (what, and which day)'; }

/* ---- Reply text, built locally. */
export function describe(r, t) {
  const day = d => d === t ? 'today' : d === addDays(t, 1) ? 'tomorrow' : WD3[weekday(d)] + ' ' + +d.slice(5, 7) + '/' + +d.slice(8, 10);
  const time = s => { const h = +s.slice(11, 13), m = s.slice(14, 16); return (h % 12 || 12) + (m === '00' ? '' : ':' + m) + (h < 12 ? 'am' : 'pm'); };
  return r.allDay ? day(r.start) + ', all day' : day(r.start.slice(0, 10)) + ' ' + time(r.start) + '–' + time(r.end);
}

export function cost(model, usage) {
  const p = PRICES[model] || [0, 0];
  return (usage.in * p[0] + usage.out * p[1]) / 1e6;
}
export const pct = (arr, q) => { const a = arr.slice().sort((x, y) => x - y); return a.length ? a[Math.min(a.length - 1, Math.floor(q * a.length))] : null; };

/* ---- The command runner. ops = cal-core OPS; db = Firestore (admin or fake). */
export function makeAi(ops, db, env = {}) {
  let cfgCache = null, cfgAt = 0;
  async function config() {
    if (cfgCache && Date.now() - cfgAt < 60000) return cfgCache;
    let o = {};
    try { const d = await db.doc('gantt/aiCfg').get(); if (d.exists) o = d.data() || {}; } catch (e) {}
    cfgCache = Object.assign({}, DEFAULTS, ...['provider', 'model', 'dailyCap', 'minutes', 'timeoutMs'].filter(k => o[k] != null && o[k] !== '').map(k => ({ [k]: o[k] })));
    cfgAt = Date.now();
    return cfgCache;
  }
  async function readStats() { try { const d = await db.doc('gantt/aiStats').get(); return d.exists ? d.data() : {}; } catch (e) { return {}; } }
  function freshStats(s, t) {
    const o = Object.assign({}, s), mo = t.slice(0, 7);
    if (o.month !== mo) Object.assign(o, { month: mo, req: 0, fast: 0, ai: 0, fails: 0, inTok: 0, outTok: 0, usd: 0, aiMs: '[]', calMs: '[]', totMs: '[]' });
    if (o.day !== t) Object.assign(o, { day: t, dayReq: 0 });
    return o;
  }
  const push = (s, k, v) => { let a; try { a = JSON.parse(s[k] || '[]'); } catch (e) { a = []; } a.push(Math.round(v)); s[k] = JSON.stringify(a.slice(-100)); };

  return {
    config,
    // aiCommand({ text, id }) → { reply, created: [panel entries], failed, clarify, path, ms }
    async aiCommand(req) {
      const t0 = Date.now(), r = req || {}, text = String(r.text || '').replace(/\s+/g, ' ').trim().slice(0, 600);
      const id = String(r.id || '').replace(/[^\w-]/g, '').slice(0, 50);
      if (!text) throw new Error('Type a command first');
      const now = env.now ? env.now() : Date.now(), t = today(now);
      /* 12/8: day = default day for undated tasks (the quick add row's day, today … +400); defColor = urgency color for
         events with none named (voice add: yellow, Julius's watch quick-add pick). */
      const day = /^\d{4}-\d{2}-\d{2}$/.test(String(r.day || '')) && String(r.day) >= addDays(t, -1) && String(r.day) <= addDays(t, 400) ? String(r.day) : '';
      const defColor = COLOR[String(r.defColor || '')] || '';
      const [cfg, st0] = await Promise.all([config(), readStats()]);
      const st = freshStats(st0, t);
      // Same command id again (retry / double tap): reuse the first reading, so the same opIds = no second events.
      const opRef = id ? db.doc('ganttAiOps/' + id) : null;
      let prior = null;
      if (opRef) { try { const d = await opRef.get(); if (d.exists) prior = d.data(); } catch (e) {} }
      let parsed = null, path = 'fast', aiInfo = null;
      if (prior && prior.parsed) { parsed = JSON.parse(prior.parsed); path = prior.path || 'repeat'; }
      else {
        parsed = fastParse(text, t);
        if (!parsed) {
          if ((st.dayReq || 0) >= (Number(cfg.dailyCap) || DEFAULTS.dailyCap)) throw new Error('Daily AI limit reached (' + cfg.dailyCap + '). Raise dailyCap in gantt/aiCfg, or use "CE today. …"');
          path = 'ai';
          try { aiInfo = await interpret(text, cfg, { now, fetch: env.fetch, key: env.key, day }); }
          catch (e) {
            st.req++; st.dayReq++; st.fails++; st.ai++;
            if (e.usage) { st.inTok += e.usage.in; st.outTok += e.usage.out; st.usd += cost(cfg.model, e.usage); }
            await db.doc('gantt/aiStats').set(st).catch(() => {});
            throw e;
          }
          parsed = aiInfo.out;
        }
      }
      const v = validate(parsed, t, cfg);
      if (v.reqs && defColor) v.reqs.forEach(q => { if (!q.colorId) q.colorId = defColor; });
      const created = [], failed = [];
      let calMs = 0;
      if (v.reqs) {
        if (opRef && !prior) await opRef.set({ parsed: JSON.stringify(parsed), path, at: Date.now() }).catch(() => {});
        const c0 = Date.now();
        // One at a time: keeps the all-day order (bottom) and the calendar copy writes from racing.
        for (let i = 0; i < v.reqs.length; i++) {
          const q = Object.assign({}, v.reqs[i], { opId: id ? id + '-' + i : '' });
          try { const ev = await ops.calPanelCreateEvent(q); created.push(Object.assign({}, ev, { when: describe(q, t) })); }
          catch (e) { failed.push({ title: q.title, e: e.message || String(e), fallback: !!e.fallback }); }
        }
        calMs = Date.now() - c0;
      }
      if (!prior) {
        st.req++; st.dayReq++;
        if (path === 'fast') st.fast++;
        else {
          st.ai++; st.inTok += aiInfo.usage.in; st.outTok += aiInfo.usage.out; st.usd += cost(cfg.model, aiInfo.usage);
          push(st, 'aiMs', aiInfo.ms);
        }
        if (v.error || (failed.length && !created.length)) st.fails++;
        if (calMs) push(st, 'calMs', calMs);
        push(st, 'totMs', Date.now() - t0);
        st.model = cfg.model;
        await db.doc('gantt/aiStats').set(st).catch(() => {});
      }
      if (v.error) throw new Error(v.error);
      // Reply (local, no second AI call).
      let reply;
      if (v.clarify) reply = v.clarify;
      else {
        const ok = created.map(e => '✓ ' + e.title + ' — ' + e.when);
        const bad = failed.map(f => '✗ ' + f.title + ' — ' + f.e);
        reply = ok.concat(bad).join('\n');
      }
      // Copy time for the app: newest copy write among the created events.
      const copyAt = created.reduce((m, e) => Math.max(m, Number(e.copyAt) || 0), 0) || undefined;
      created.forEach(e => { delete e.copyAt; });
      return { reply, clarify: !!v.clarify, created, failed, path, repeat: !!prior, model: path === 'ai' ? cfg.model : '',
        ms: { total: Date.now() - t0, ai: aiInfo ? aiInfo.ms : 0, cal: calMs }, tokens: aiInfo ? aiInfo.usage : null, copyAt };
    },
    // aiStats() → this month's numbers for the panel.
    async aiStats() {
      const [cfg, s0] = await Promise.all([config(), readStats()]), t = today(env.now ? env.now() : Date.now());
      const s = freshStats(s0, t), arr = k => { try { return JSON.parse(s[k] || '[]'); } catch (e) { return []; } };
      const ai = arr('aiMs'), tot = arr('totMs');
      return { month: s.month, model: cfg.model, provider: cfg.provider, dailyCap: cfg.dailyCap, today: s.dayReq || 0, req: s.req || 0, fast: s.fast || 0, ai: s.ai || 0,
        fails: s.fails || 0, inTok: s.inTok || 0, outTok: s.outTok || 0, usd: Math.round((s.usd || 0) * 10000) / 10000,
        aiP50: pct(ai, 0.5), aiP95: pct(ai, 0.95), totP50: pct(tot, 0.5), totP95: pct(tot, 0.95), calP50: pct(arr('calMs'), 0.5) };
    }
  };
}
