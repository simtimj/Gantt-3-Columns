// Gaunt AI benchmark (2026-11-29, docs/NOTES.md → "Gaunt AI"): ~30 calendar commands through each model, same prompt +
// schema as the app (functions/ai-core.mjs), dry run (nothing is created). Measures AI time (p50 / p95), accuracy
// (dates, times, titles, event count, colors, clarify), JSON validity, retries, tokens and $ per request.
//   GROQ_API_KEY=… node tools/ai-bench.mjs [model …]     (GitHub: Actions → "Gaunt AI benchmark" → Run workflow)
// Latency here is from wherever this runs (GitHub runner), not from the function in us-west1: compare models with it,
// and read the real numbers from 📊 in the app.
import fs from 'node:fs';
import * as ai from '../functions/ai-core.mjs';
import { wallMs } from '../functions/cal-core.mjs';

const models = process.argv.slice(2).length ? process.argv.slice(2) : ['openai/gpt-oss-20b', 'openai/gpt-oss-120b'];
const NOW = wallMs(2026, 11, 29, 21, 30), T = '2026-11-29'; // Sunday evening
const D = { mon: '2026-11-30', tue: '2026-12-01', wed: '2026-12-02', thu: '2026-12-03', fri: '2026-12-04', sat: '2026-12-05', sun2: '2026-12-06' };
// e(keywords, date, start, end, color) — start/end '' = all-day; keywords must all appear in the title (lowercase).
const e = (k, date, start = '', end = '', color = '') => ({ k: k.split(' '), date, start, end, color });
const CASES = [
  ['CE make coffee and wash face', [e('coffee', T), e('wash face', T)]],
  ['Add a dentist appointment next Tuesday at 3 PM for one hour.', [e('dentist', D.tue, '15:00', '16:00')]],
  ['Tomorrow, add clean garage, buy groceries, and check email.', [e('garage', D.mon), e('groceries', D.mon), e('email', D.mon)]],
  ['CE tomorrow at 2 PM. Call Andrew.', [e('call andrew', D.mon, '14:00', '15:00')]],
  ['CE Friday 10am to 11:30am. Haircut', [e('haircut', D.fri, '10:00', '11:30')]],
  ['add gym tonight at 7', [e('gym', T, '19:00', '20:00')]],
  ['Lunch with Sam Wednesday noon for 90 minutes', [e('lunch', D.wed, '12:00', '13:30')]],
  ['CE today. Pay rent, red', [e('rent', T, '', '', '11')]],
  ['tomorrow 9am standup, 9:30am review PRs for 30 min', [e('standup', D.mon, '09:00', '10:00'), e('review', D.mon, '09:30', '10:00')]],
  ['Call mom Saturday', [e('call mom', D.sat)]],
  ['CE next Sunday. Meal prep', [e('meal prep', D.sun2)]],
  ['Add vet appointment for Max on Thursday at 4:15pm', [e('vet', D.thu, '16:15', '17:15')]],
  ['CE tomorrow. Email landlord about the leak', [e('landlord', D.mon)]],
  ['Remind me to water plants today', [e('water plants', T)]],
  ['block 2 to 4pm tomorrow for deep work', [e('deep work', D.mon, '14:00', '16:00')]],
  ['CE Monday. Submit job application, must do', [e('application', D.mon, '', '', '11')]],
  ['Add buy dog food and pick up dry cleaning tomorrow', [e('dog food', D.mon), e('dry cleaning', D.mon)]],
  ['CE dentist', [e('dentist', T)]],
  ['Schedule team sync Tuesday 11:00 for 45 minutes', [e('sync', D.tue, '11:00', '11:45')]],
  ['add something', 'clarify'],
  ['CE Dec 3. Renew car registration', [e('registration', D.thu)]],
  ['tomorrow evening at 6:30 walk with Sam', [e('walk', D.mon, '18:30', '19:30')]],
  ['CE today. Stretch, blue', [e('stretch', T, '', '', '9')]],
  ["Add Sam's birthday on December 12", [e('birthday', '2026-12-12')]],
  ['CE tomorrow 8am. Walk the neighbor dog', [e('dog', D.mon, '08:00', '09:00')]],
  ['Wednesday: laundry, vacuum, take out trash', [e('laundry', D.wed), e('vacuum', D.wed), e('trash', D.wed)]],
  ['add study session from 1pm to 3pm today', [e('study', T, '13:00', '15:00')]],
  ['CE in two days. Oil change', [e('oil change', D.tue)]],
  ['Add yoga class this Saturday 9am for an hour and brunch at 11', [e('yoga', D.sat, '09:00', '10:00'), e('brunch', D.sat, '11:00', '12:00')]],
  ['CE tmrw. Check Rodrigo text', [e('rodrigo', D.mon)]]
];

function grade(v, want) {
  if (want === 'clarify') return v.clarify ? '' : 'expected a question';
  if (v.clarify) return 'asked: ' + v.clarify;
  if (v.error) return v.error;
  const got = v.reqs.map(q => ({ t: q.title.toLowerCase(), date: q.allDay ? q.start : q.start.slice(0, 10), start: q.allDay ? '' : q.start.slice(11), end: q.allDay ? '' : q.end.slice(11), color: q.colorId }));
  if (got.length !== want.length) return want.length + ' events wanted, got ' + got.length + ' (' + got.map(g => g.t).join(' / ') + ')';
  const left = got.slice();
  for (const w of want) {
    const i = left.findIndex(g => w.k.every(k => g.t.includes(k)));
    if (i < 0) return 'title missing "' + w.k.join(' ') + '" (' + got.map(g => g.t).join(' / ') + ')';
    const g = left.splice(i, 1)[0];
    if (g.date !== w.date) return g.t + ': date ' + g.date + ' ≠ ' + w.date;
    if (g.start !== w.start || g.end !== w.end) return g.t + ': time ' + (g.start || 'all-day') + '–' + g.end + ' ≠ ' + (w.start || 'all-day') + '–' + w.end;
    if ((w.color || '') !== (g.color || '')) return g.t + ': color ' + (g.color || 'none') + ' ≠ ' + (w.color || 'none');
  }
  return '';
}
const pct = ai.pct, sleep = ms => new Promise(r => setTimeout(r, ms));
const fastHits = CASES.filter(([c]) => ai.fastParse(c, T)).length;
const summary = [], fails = {};
for (const model of models) {
  const cfg = Object.assign({}, ai.DEFAULTS, { model, timeoutMs: 15000 });
  const ms = [], rows = [];
  let ok = 0, invalid = 0, errors = 0, retries = 0, tin = 0, tout = 0;
  for (const [cmd, want] of CASES) {
    try {
      const r = await ai.interpret(cmd, cfg, { now: NOW });
      ms.push(r.ms); tin += r.usage.in; tout += r.usage.out; retries += r.tries - 1;
      const bad = grade(ai.validate(r.out, T, cfg), want);
      if (!bad) ok++; else rows.push(cmd + ' → ' + bad);
    } catch (x) {
      errors++; if (/JSON/.test(x.message)) invalid++; retries += (x.tries || 1) - 1;
      rows.push(cmd + ' → ERROR ' + x.message);
    }
    await sleep(Number(process.env.BENCH_GAP_MS || 8000)); // free tier: 8,000 tokens / min (~550 per command)
  }
  const n = CASES.length, usd = ai.cost(model, { in: tin, out: tout });
  summary.push({ model, accuracy: ok + '/' + n, p50: pct(ms, 0.5), p95: pct(ms, 0.95), errors, invalidJson: invalid, retries,
    tokIn: Math.round(tin / n), tokOut: Math.round(tout / n), usdPerReq: +(usd / n).toFixed(6), usdPerMonth300: +((usd / n) * 300).toFixed(4) });
  fails[model] = rows;
}
const md = ['## Gaunt AI benchmark (' + CASES.length + ' commands, dry run; ' + fastHits + ' of them the no-AI path would answer)', '',
  '| Model | Correct | p50 | p95 | Errors | Retries | Tokens in/out | $/month (300) |', '|---|---|---|---|---|---|---|---|',
  ...summary.map(s => `| ${s.model} | ${s.accuracy} | ${s.p50} ms | ${s.p95} ms | ${s.errors} | ${s.retries} | ${s.tokIn}/${s.tokOut} | $${s.usdPerMonth300} |`), '',
  ...models.flatMap(m => fails[m].length ? ['**' + m + ' misses**', ...fails[m].map(r => '- ' + r), ''] : [])].join('\n');
console.log(md);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + '\n');
fs.writeFileSync(process.env.BENCH_OUT || 'ai-bench.json', JSON.stringify({ at: new Date().toISOString(), summary, fails }, null, 2));
