# Gaunt optimization plan — app speed + development speed (2026-12-06)

Julius asked (12/6 13:00–13:20): fastest form for the app, then "how do we organize so AI development doesn't take as
long", "index things so Claude doesn't search long", "apply what the best apps do", and "plan it properly: all the
concerns, pros and cons, and safety guides for the cons". This file is that plan. Decisions go to the **Decisions** table
at the bottom; build history stays in NOTES.

Status words: **done** (shipped + tested) · **proposed** · **picked** (Julius chose) · **parked**.

---

## 1. Where the app is today (measured, Speed Log 12/2–12/6)

| Action | Now | Notes |
|---|---|---|
| Open (from device copy) | ~0.8–0.9 s to usable | PWA on GitHub Pages; no server wait |
| Return to the app | 1–40 ms | `resume` rows |
| Tick / drag / add event | on screen at once; confirm 1.2–1.3 s in background | `calSave` rows |
| Day / Tracks / Focus typing | instant, saves in background, offline OK | device queue + Firestore |
| Reference typing | instant; **offline since 12/6** | queued, newest-wins backup |
| Outside calendar edits (Time To Pet, Google app) | **~1 min since 12/6** (was ≤ 5) | `calPullTick` + pull on open |
| Imports / mirror (Apps Script) | 0.6–2 s, background only | never blocks the screen |

**Conclusion:** the app already runs local-first — the format the 12/6 chat called "fastest practical". A native app
would gain little (smoother animations, faster cold start, deeper watch access) for a big rebuild. **Parked** until
watch quick-add needs it.

## 2. Remaining app-speed work

| # | Item | Gain | Effort | Risk |
|---|---|---|---|---|
| S1 | ~~Restore from 🗄 Archived on the Cloud Function~~ **done 12/6** (🧪, needs functions deploy) | rare action, ~1.5 s → ~0.4 s | 1 h | low |
| S2 | ~~"Send tasks to a day" (`appendTasksToDay`) through the days queue~~ **done 12/8** (🧪) | works offline, instant | 1–2 h | med (day conflicts) |
| S3 | ~~Calendar `calSave` confirm: one write instead of write + re-read~~ **done 12/8** (🧪): copy lookups + writes only in the event's month; Speed Log showed 2.5-3.7 s | background ~1.2 s → ~0.5 s | 2 h | med |
| S4 | ~~Split the PWA page by view (calendar first, rest after)~~ **parked 12/8**: open is 0.5-1.2 s from the device copy; the calendar is on screen at open, so deferring saves little (11/24 "Lighter PWA page"); esbuild minifySyntax measured 12/8 = only -2 % (gzip 419.5 -> 415.9 KB), not worth the risk | open ~0.8 → ~0.5 s | 3–5 h | med |
| S5 | Re-read Speed Log + Firestore usage after a week | proof, not speed | 15 min | none |

**Cons and safeguards (app speed)**

| Con / risk | Safeguard (already in place → ✓, or to add) |
|---|---|
| Sync bugs lose or duplicate edits | ✓ base-hash checks, newest-wins + **Backup tab** for the losing copy; ✓ big-shrink / open-task-removed backups; add: weekly Backup-tab glance in the Monday review |
| Two devices edit the same thing | ✓ conflicts never overwrite silently; ✓ first save after open waits for catch-up |
| Phone storage wiped ("clear site data") | ✓ only unsent edits at risk; ✓ Drafts recovery; keep offline windows short (bar shows "Offline") |
| Deploy order (function vs Apps Script) | ✓ capability flags (`opsV`, `seeded`) — new paths refuse until the other side is ready |
| Cloud Function down / quota | ✓ every calendar write falls back to Apps Script; AI has a daily cap |
| Firestore free tier (50k reads/day) | ✓ listeners + incremental reads; ✓ quiet-minute pull = no month reads; S5 checks usage |
| Hidden cost creep | Firebase budget alert at $1 (proposed, Julius clicks once) |
| Faster ≠ correct | ✓ CI runs the full suite on every push; every speed change logs before/after in EFFICIENCY_HANDOFF |

## 3. Development speed (the bigger lever now)

Why sessions are slow today (measured 12/6):

| Cost | Size | Effect |
|---|---|---|
| `tools/smoke.mjs` | 548 KB, one file | local full run > 10 min (timed out 12/6); hard to find a suite |
| `docs/NOTES.md` | 372 KB, 218 sections | every "what did we decide" costs searches |
| `Index_Calendar.html` | 341 KB | most UI work lands here; grep returns too much |
| `Index_LateCss.html` | 245 KB | "last block" overrides stack; order-sensitive |
| `Index_Cards.html` / `Code.gs` | 225 / 218 KB | same |
| `STATE.md` Next list | ~40 dated 🧪 entries | re-read every session, mostly untested items |
| Parallel sessions | 12/6: STATE.md merge conflict | lost minutes per push |

What well-run codebases do, applied here:

| # | Practice | For Gaunt | Effort |
|---|---|---|---|
| D1 | **Generated index** | `tools/gen-index.mjs` writes `docs/INDEX.md`: every function / CSS block / smoke suite → file + line, plus a **words table** (Tracks, task log, Buy tab, stopwatch, Ember line…) → where. `check.mjs` fails if it's stale, so it can't drift | 2–3 h |
| D2 | **Small modules, one per feature** | split Index_Calendar → core · event card · task log tabs · backlog · stopwatch · full view; LateCss → one CSS part per feature, same cascade order | 4–6 h, over 2–3 sessions |
| D3 | **Fast focused tests** | smoke.mjs → `tools/smoke/<suite>.mjs` + shared harness; quick-check picks suites by file (already mapped) | 3–4 h |
| D4 | **Short state, archived history** | STATE.md ≤ one phone screen: focus, untested (top 10), next 3. Older 🧪 → README_ARCHIVE as "working unless reported" (same rule as 11/25). NOTES split by month (`docs/notes/2026-11.md`), INDEX links them | 1–2 h |
| D5 | **Design tokens instead of overrides** | sizes / colors / gaps as CSS variables per component; no new "last block" rules | base done 2026-12-09 (D14: `--g-*` tokens + check.mjs guard); padding / odd values still literal |
| D6 | **Conflict-free state** | each session appends one line to `docs/state/log.md` (newest at bottom = no shared edit point); STATE.md only changes in maintenance | 15 min |
| D7 | **Request format** | "Gaunt friction: [view] · [what] · [expected]", batches of 5–10, "keep it rolling" | none (habit) |
| D8 | **Phone-test pass** | one 10-min pass through the 🧪 list → ✅ or friction lines; shrinks D4 for good | 10 min, Julius |

**Cons and safeguards (development)**

| Con / risk | Safeguard |
|---|---|
| Splitting files breaks the page (script load order, CSS cascade) | **move-only commits** (no logic change in the same commit); joined page must be **byte-identical** before/after (the 11/21 split did this); full smoke + desktop/phone screenshots compared |
| Split clashes with ongoing calendar UI work | do D2 in a quiet window, one file per session, rebase first; announce in STATE "splitting X — no edits there today" |
| Index goes stale | generated, never hand-written; `check.mjs` fails on a stale index |
| Archived history hides a needed decision | archive, never delete; INDEX words table links the NOTES section; grep still finds it |
| Test split loses coverage | suite count and assertion count compared before/after; CI runs all suites, not just the mapped ones |
| Churn costs usage now | do D1 + D4 + D6 first (cheap, pay back every session); D2 / D3 only if sessions still feel slow |
| Over-engineering a personal app | each item must cut session time or bugs; skip anything that doesn't (re-check after D1 + D4) |

## 4. Proposed order

| Step | What | Why first |
|---|---|---|
| 1 | D8 phone-test pass (Julius) + D4 state diet | cheapest, shrinks every future session |
| 2 | D1 generated index + D6 append-only log | stops the searching; stops push conflicts |
| 3 | S5 measure, S1 | proof the 12/6 batch worked; tiny |
| 4 | D3 test split | faster checks on every change |
| 5 | D2 + D5 file split (Calendar, LateCss) | biggest effort; only after the calendar UI batch settles |
| 6 | S2–S4 | only if the Speed Log shows a real wait |

## 5. Decisions

| Date | Decision | By |
|---|---|---|
| 2026-12-06 | Native app parked; local-first PWA is the target form | Julius (after measurements) |
| 2026-12-06 | Speed batch: Reference offline + Send to Backlog / Done clear on the function + 1-min calendar pickup | Julius |
| 2026-12-06 | Next maintenance batch (next spare-usage session, behind calendar UI friction): D4 state diet + D1 index + D6 log, then D3 test split, then D2 Calendar / LateCss split (move-only, byte-identical) | Julius |
| 2026-12-06 | 🧪 items older than 3 days count as working unless reported → archive them in D4 | Julius |
| 2026-12-08 | Optimization run (Julius: "everything on the list, keep rolling" until 9 pm): S3 + S2 done; S4 parked with numbers; D2 continued: Index_Cards, Index_Extras, Index_Css byte-split into 4 parts each (joined page + PWA build byte-identical) | Claude |
| 2026-12-10 | Dev speed A–C (Julius: "do all those"). A: INDEX words + `drag` feature for gestures (hold-drag, hold menus, indent, fold, hold time). B: calendar smoke split into 2 shards per view **tried and reverted** — measured shards 98–133 s vs 212–245 s whole, but shard 2 fails alone (needs earlier state: Tracks loaded, 3D view / coast-guard timing) and 4 jobs on the 2-CPU cloud box made a timing check flake. The suite is ~207 s of fixed sleeps (585 `w()` / `waitForTimeout`); the real fix is wait-for-condition instead of sleeps, a bigger rewrite, not done. C: Code.gs was already split (src/server ×21, P13 12/8); renamed the 19 generic `NN-part` src files across areas to what they hold (generated files byte-identical) | Claude |
| 2026-12-10 | Faster checks: fixed sleeps → `settle` (Julius: optimization-only session). `_harness.mjs` `settle(N)` waits until nothing in the page (timeouts, rAF, idle callbacks, CSS animations, DOM / scroll) is due inside the old N ms, never longer than N; in the calendar suite it first fast-forwards the fake clock (`pg.clock.runFor`). Before → after (s): calendar desktop 216 → 126, calendar phone 247 → 152, main desktop 68 → 54, main phone 70 → 54. Fixed sleeps kept where the app reads timestamps (trackpad / phone 3D gestures, slide-back coast guard, timer taps); real-time waits (`settleIdle`) for the 3a plan block + backlog checks (they miss ticks under the fast-forward). `SETTLE_OFF=1` = old sleeps, `SETTLE_MODE=idle` = no fast-forward, `SETTLE_LOG=1` = what kept sleeps busy. Assertions unchanged; each view passed twice | Claude (Julius's plan) |
| 2026-12-10 | Faster checks, round 2 (Julius: "do all of those"). B: the two fast-forward misses explained — after `runFor(N)` the idle wait still counted timers due in the next N ms (double window); now only overdue timers count. The 3a plan check also rode a leftover 400 ms `renderPlan` timer (Today's untick has no repaint of its own — app gap, not fixed here; fixed 200 ms wait keeps the old order). Press-and-hold waits are fixed (gesture timing), except two FullCalendar touch-select holds. All-day order drags wait for 'Saving' (CI flake). C: `settle` (idle only, no fake clock — the app clock clashes with these pages) in tracker, drafts, snap, pwa ×7, resume, calcache; settle now also tracks fetch / XHR / IndexedDB transactions and falls back to the old sleep when a page is mid-navigation. Before → after (s): calendar desktop 126 → 97, calendar phone 152 → 124, other 12 suites (sequential) 199 → 177; full local quick-check smoke 257 → 207. Each view / suite passed twice | Claude (Julius's plan) |
| 2026-12-10 | Faster checks, round 3 (Julius: "let's fix those"). A: plan rows repaint on ticks made elsewhere (app fix; the 3a check passes on its own). B: `fastClock(pg)` (fake clock installed BEFORE settle wraps it — the other order loops; that was round 2's stack overflow) in main + all 12 other suites; after a fast-forward, timers ≤ 50 ms (stub replies) still count. Test robustness: main's Reference-sync check waits for a background sync to finish; calendar 'Move me' gets one re-read retry. Before → after (s, local): main 54/54 → 31/32, drafts 31 → 13, the 12 other suites 177 → ~75, full quick-check smoke 207 → 147. C: calendar phone profiled — settle ≈ 22 s, fixed gesture waits ≈ 19 s, the rest is real page work; CI install step only ~22 s/job. Nothing cheap left; calendar-phone (~115 s in CI) stays the slowest job. Watch: one 3-jobs-on-2-CPUs quick-check run failed the desktop drag checks (order / failed move), not seen again | Claude (Julius's plan) |
| 2026-12-06 | **Done (14:00–)**: D4 state diet, D6 session log, D1 generated INDEX + stale check, D3 smoke split per suite, D2 Calendar ×7 / LateCss ×5 byte-split (joined page byte-identical; check.mjs parses the joined page). D5 / S-items still open | Claude (Julius's batch) |
