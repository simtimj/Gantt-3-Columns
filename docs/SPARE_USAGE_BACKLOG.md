# Spare-usage backlog — speed + resilience (standing list)

**How to use**: when usage is about to reset, say **"spare-usage backlog"** (or "do the backlog, keep it rolling").
Claude takes items top-down by **Status = open**, one at a time: build → tests → push → mark done here with the date
and one result line. No questions mid-run (CLAUDE.md "Unattended runs"). Add new ideas at the bottom of their group.

Each item: **Goal** (measurable) · **Risk** · **Done when**. Numbers come from the Speed Log (New Gantt Sheet tab
"Speed Log"; read with the Sheets connector) and CI run times. Plan + history: `docs/OPTIMIZATION_PLAN.md`,
`docs/EFFICIENCY_HANDOFF.md`.

**Order**: P (dev pipeline) → A → B → C → D → E. (Tracks number / count gap: done 2026-12-08 22:11.)

Status words: **open** · **done YYYY-MM-DD** · **parked** (why) · **needs Julius** (what he does).

## P. Dev pipeline FIRST (Julius 2026-12-08: "when I say let's do optimizations… those will be the first ones")

Goal: "I ask → Claude finds the code → changes → checks → pushes" with less reading and waiting. Do top-down, one per session, then A–E.
Measured 12/8: gen-index 0.5 s, check 0.35 s (not the bottleneck). Big reads: INDEX.md 150 KB, smoke calendar.mjs 320 KB / main.mjs 132 KB,
notes 2026-11 273 KB / 2026-12 115 KB, README 43 KB (edited every feature commit), README_ARCHIVE 214 KB, Code.gs 215 KB; calendar suite ~6.5 min.

| ID | Item | Gain (estimate) | Effort · risk | Status |
|---|---|---|---|---|
| P1 | Measure first: log per-request time (first read → push) + reads count in docs/state/log.md lines for a week | real baseline for everything below | tiny · none | done 2026-12-08: tools/clock.mjs start / stop → docs/state/timing.md; quick-check prints minutes so far |
| P2 | `node tools/where.mjs <word>`: Julius's word / function / CSS / feature → file:line ranges + smoke tests + notes sections, ~20 lines out | finding code: several 150 KB greps → 1 call | small · none | done 2026-12-08: tools/where.mjs (words + @feature + functions with brace-matched ranges + CSS + text + smoke + notes newest first), 0.4 s |
| P3 | `node tools/start.mjs`: session start in one call — STATE.md, last 5 log lines, top 3 open backlog items, git status, CI result of last push | 4–6 reads → 1 at every session start | tiny · none | done 2026-12-08: tools/start.mjs (~1 s; also sets core.hooksPath) |
| P4 | Feature tags `// @feature tracks` (CSS `/* @feature */`) on every block; gen-index groups by feature; check.mjs warns on untagged new blocks | one feature = one exact list across all files; no missed CSS | medium (tagging pass) · low | done 2026-12-08 (lighter): FEATURES table in gen-index (13 features → terms); INDEX "Features" section; where.mjs <feature> = every function using a term (outermost ranges) + CSS / smoke / notes; `@feature <name>` comments optional for blocks that never say their terms |
| P5 | Feature cards docs/map/<feature>.md, 1–2 KB: what it does, entry points, data keys, tests, gotchas, latest notes (generated skeleton + hand lines); Words table links them | new session learns a feature in one small read | medium · low | done 2026-12-08: docs/map/ cards for tracks, all-day-box, calendar-save, sync, timer, ai-voice (~1 KB each, no line numbers); where.mjs prints the card path |
| P6 | Split smoke calendar.mjs (320 KB) and main.mjs (132 KB) into per-feature files (calendar/tracks, calendar/full, main/ref…); quick-check runs only the feature files a change touches | smaller test reads; calendar check ~6.5 min → ~1–2 min for most changes | medium · low–med (shared setup → _harness) | done 2026-12-08: quick-check desktop ∥ phone (main 141 → 71 s); calendar / main suites edited as src/smoke-calendar (20 files) / src/smoke-main (10) via parts.mjs. Independent run-time split skipped (one page with sequential state; 2 local CPUs already busy) |
| P7 | Docs cleanup: move stale CODE_MAP, NEXT_SESSION, REQUEST_REVIEW, NOTES stub, SPEED_MEASUREMENTS, EFFICIENCY_DATA_MAP, README_ARCHIVE into docs/archive/ (links kept) | docs greps stop hitting ~250 KB of old text | tiny · none | done 2026-12-08: 7 old docs → docs/archive/ (NOTES.md stub kept: referenced from code comments) |
| P8 | README slim: one line per feature grouped by area; dated 🧪 sections folded in; old detail → archive | 43 KB → ~10 KB; cheaper edit every commit | small · none | done 2026-12-08: README 43 → 25 KB (110 long lines cut at ~170 chars + …; full text in docs/archive/README_DETAIL.md) |
| P9 | Notes by feature: gen-index tags each notes section with its feature; where.mjs lists them; keep monthly files but cap a section ~15 lines | one feature's history in one call | small · none | done 2026-12-08: where.mjs lists notes sections that mention the word / its terms, newest first (no tags needed) |
| P10 | Call graph in where.mjs: "called by / calls" per function (static, by name) | safe edits without hand-reading callers | small · low | done 2026-12-08: where.mjs --callers <fn> (callers by enclosing function + the known functions it calls) |
| P11 | Pre-commit hook: gen-index + check run automatically (12/8 CI failed once on a stale INDEX) | no failed pushes from forgotten steps | tiny · none | done 2026-12-08: .githooks/pre-commit (gen-index + git add INDEX + check.mjs), enabled by start.mjs |
| P12 | Fast node unit tests for logic (sync, queue, dates, parsing); Chrome smoke only for screens; one Chrome reused per run | logic changes checked in seconds | medium · low | done 2026-12-08: tools/unit.mjs (vm + fnSource), 25 checks in ~10 ms, run by check.mjs; add tests in tools/unit/*.test.mjs |
| P13 | Real modules (E7): source as 10–30 KB JS / CSS files per feature, joined by the build; ends byte-split rules; Code.gs by area (D12) | biggest long-term gain | large · high — confirm with Julius, one area per session | done 2026-12-08: tools/parts.mjs; 16 generated files (14 client parts, PWA shim, Code.gs) from src/<feature>/ (~150 files, 2–21 KB), byte-identical output |

## A. Measure first (cheap, guides everything else)

| ID | Item | Goal | Risk | Status |
|---|---|---|---|---|
| A1 | Read the Speed Log: `ap` split on imports / sync rows (days / Reference / inbox ms), calSave `tok` / `fn` / `net` / `find` / `gup` / `copy` | know which part of the post-open freeze (2.3 s phone, 5–8 s desktop) and of calSave (2.5–3.7 s) is slow | none | done 2026-12-08 23:00: 78 rows 19:38–22:31 — imports total p50 1.6 s (rpc 4.5 s, 38/44 via Apps Script); applyMs p95 3.1 s = days apply (ap.d p95 2.3 s, only the 5 rows where days changed, desktop Apps Script path); load screen p50 0.8 s, fb.start p50 1.8 s (→ B2b); resume 13 ms; no calSave rows yet |
| A2 | Speed summary tool | one command per check instead of hand math | none | done 2026-12-08: `node tools/speed-read.mjs speed.json [--since "12/8/2026 20:30"]` (save the Sheets answer as JSON first): p50 / p95 per kind + init / fb / ap / calSave splits + why syncs went to Apps Script |
| A3 | Weekly health line: function `?check=2` + Backup tab size + Firestore usage → one line in docs/state/log.md on Mondays | catch silent breakage (copy stale, fallbacks rising) | none | done 2026-12-08: docs/map/health.md routine (Speed Log + mirror rows + Backup tab + CI), start.mjs reminds on Mondays |

| A4 | Why syncs go to Apps Script: 12/7–12/8 rows show most logged sync / imports answers came from Apps Script (3.6–16 s). Rows now carry `why` {days / ref / inbox missing, timeout, off} — fix the cause it shows | most syncs from the database | low | done 2026-12-08 23:00: cause = desktop (w 885) not signed in (fb.user false, why.nouser on all 17 syncs). Fix = sign in on desktop (Julius); the ☁ sign-in button already shows when signed out |

## B. App speed (user-felt)

| ID | Item | Goal | Risk | Status |
|---|---|---|---|---|
| B1 | Fix whatever A1 shows in the post-open apply (likely Reference manifest / day reconcile): chunk it over idle frames | no main-thread block > 200 ms after open | med (sync order) | narrowed (12/8 read): the 2.3 s days apply was only on the not-signed-in desktop (Apps Script path) when days changed; re-check after desktop sign-in |
| B2 | Start the Firebase SDK load right after first paint (idle callback) instead of `load` + 200 ms | database answers (Tracks, sync, calendar copy) ~0.5 s sooner after open | low–med (paint competition) | done 2026-12-08: rows showed start 1.9 s, SDK +55 ms, sign-in +75 ms → boot now at DOMContentLoaded + 2 frames (≤ 3 s cap); compare `fb.start` / `screen` in new rows |
| B2b | Firebase SDK + init + sign-in start at once (parallel with the page); only listeners / sign-in button wait for page ready | fb.start 1.8 s → ~0.1 s; database ready when the page is | low | done 2026-12-08 23:05 (Speed Log `fb.ready` = app side ready; re-read after a day of use) |
| B3 | Lazy Reference: build only expanded / visible cards; collapsed ones on first open | open `dom` / `ready` (1.2–2.8 s) down; Reference sync cheaper | med (search, drag, pins touch all cards) | not needed (12/8 read): init.ref p50 24 ms / p95 40 ms — Reference already draws fast |
| B4 | Defer hidden panes' init (Search, Fun, New things, weather, Day Review) to first use | `ready` −20 % | med | measuring 2026-12-08: init.rest (p50 0.4 s) now split per step (`init.rs`: draft / scratch / urgent / inbox / cats / cal); defer whatever the next read shows |
| B5 | calSave: skip the event lookup call (`find`) — keep Google's event id in the copy, use events.get / patch by id | −1 call (~150–300 ms) per tick / move | low | shelved 2026-12-09: Speed Log (17 calSave rows, 12/7–12/9) has no function-path rows (no `tok` / `find`) — every logged save went through Apps Script, and ticks / renames are instant since E1. Revisit only if moves feel slow on a signed-in device |
| B6 | Function cold start: compare `fn` ms at 6–7 am vs midday; if cold starts show, `minInstances: 1` on `cal` (~$2–4 / month) or widen calWarm hours | no 1–3 s first save of the day | low (cost) | needs Julius (cost OK?) |
| B7 | Calendar copy month docs → smaller (strip unused fields: link, desc beyond 200 chars) | fewer KB per listener update | low | parked 2026-12-08: desc + link are used (event card notes, "Open in Google Calendar", archive lists in desc); trimming would lose them for a few KB |
| B9 | Returns: imports part of the sync at most every 5 min (was after 1 min away) | fewer server calls on window switches | low | done 2026-12-08 |
| B8 | Speed Log: fewer Apps Script calls (batch rows in localStorage, send every 10 min / on hide) | less background server time | low | done 2026-12-08: sync / imports rows queue on the device (fw.speedQ) → one logSpeedMany call every 10 min / on hide / at 10 rows (desktop sent one every ~70 s); load / resume / save rows still go at once |

## C. Resilience (never lose anything, keep working when parts fail)

| ID | Item | Goal | Risk | Status |
|---|---|---|---|---|
| C1 | Offline calendar edits: queue ticks / moves / adds while offline, replay in order online (same opIds) | calendar usable on the dog walk with no signal | med–high | v1 done 2026-12-08: ticks + new all-day tasks queue (shim `pwa.calQueue`, overlay on the copy, replay in order online); C1b done same night: moves (one occurrence), renames, deletes; card edits (calPanelUpdateEvent) + series still online-only |
| C2 | Function down drill: smoke that forces every calendar op to fail on the function → Apps Script fallback works for each | proof every op has a working fallback | low | done 2026-12-08: smoke pwa-d2 drill (all 20 ops, refused + down → Apps Script) + check.mjs fails if an op has no Code.gs function |
| C3 | Firestore down drill: smoke with the database refusing → app opens from device copy, edits queue, banner says so | proof of the offline story | low | done 2026-12-08: pwa-fb drill — database refuses every read / write / listener → Tracks opens (device copy, server answer) and an edit is saved through the server |
| C4 | Backup tab watch: Monday review line counts new Backup rows (lost "newest wins" edits) | catch silent conflicts | none | done 2026-12-08: in the Monday health check (Backup tab row count + newest rows) |
| C5 | Watch app offline queue for several items (now: one pending text) | no lost voice adds | low | done 2026-12-08: queue of waiting adds (oldest first), sent one by one on open; kept through a re-pair |
| C6 | Daily Firestore → Sheet mirror check: compare doc counts / hashes, log mismatches | the Sheet stays a true backup | low | done 2026-12-08 (light): storeMirror writes a Speed Log `mirror` row (failing areas) at most hourly; the Monday check reads it |
| C8 | One-tap backup file of the device copy (⚙ Options → ⬇ Export my data) | a copy in hand if the cloud loses something | low | done 2026-12-08 (no app key / sign-in in it) |
| C7 | Undo for "Delete all finished" in the All day box (archive is restorable; delete isn't) | no permanent mistakes from one tap | low | done 2026-12-08: Delete all = hidden at once + 10 s Undo, sent after (no dialog) |

## D. Dev speed (faster, cheaper sessions)

| ID | Item | Goal | Risk | Status |
|---|---|---|---|---|
| D9 | CI smoke in parallel jobs (calendar / main + rest / PWA suites) | CI 12–13 min → ~5 min | low | done 2026-12-08: 4 parallel jobs (calendar desktop / phone split); check.mjs fails if a suite isn't in the matrix |
| D10 | `SMOKE_VIEW=desktop\|phone` to run one viewport while iterating (full run before push) | calendar suite 6.5 → ~3 min while iterating | low | done 2026-12-08: `SMOKE_VIEW=desktop` (H.view in calendar / main / tracker) |
| D11 | quick-check: skip suites already green for the same file hashes this session (cache by content hash) | no re-running unchanged suites | low | done 2026-12-08: tools/smoke-cache.mjs (suites passed on the exact code are skipped; --full ignores) |
| D12 | Split Code.gs by area (Apps Script shares one global scope; tests that read Code.gs must read all .gs) | smaller greps | med (tests load Code.gs by name) | done 2026-12-08 via P13: Code.gs generated from src/server/ (tests still read Code.gs) |
| D13 | Index_LateCssBatch split (and move the "last block" rule to its new last part; CLAUDE.md edit needs Julius or a session that can edit it) | smaller greps | low | done 2026-12-08 via P13: Index_LateCssBatch is generated from src/css-late-batch/ (13 files); the "last block" = its last file. CLAUDE.md line still needs Julius |
| D15 | Flake: calendar phone "full 3D: tapping an event did not focus it" (12/8 quick-check, passed on rerun) — find the timing race | no reruns | low | done 2026-12-08: the edge test's drop → settle re-read redrew under the tap; the focus test now waits for the re-read |
| D16 | Background redraw closing a just-opened event card (3D focus smoke still flaky after D15; test now retries once and prints "needed a second tap") — find what redraws under an open card | no lost taps | med | done 2026-12-09: not a redraw — the test's tap point could sit under the sticky day header (event scrolled partly under it; depends on the time of day), so it hit the header link and left 3D. Test now picks a point elementFromPoint confirms is on the event (`pickEv`); retry kept as a counted safety net |
| D17 | Flake: calendar desktop "resize: width not restored after reload (679 → 880, saved 679, style -)" (seen 11/28, 12/8): saved value is there, but after reload the panel has no inline width — find what resets / rebuilds #calPanel after the restore | no reruns | low | guarded 2026-12-08: open() re-applies the stored width when the panel has none (fwCalWidthApply, Index_Calendar). Cause not found (no code clears it); watch CI |
| D18 | Fresh-session test setup: smoke harness finds an installed Chromium itself (no SMOKE_CHROME); start.mjs installs esbuild + FullCalendar aside (no package.json → npm install in the repo prunes the committed Playwright) | no setup fixes before the first test | low | done 2026-12-09 |
| D19 | `quick-check --visual`: computed-style compare vs origin/main for CSS refactors (tools/css-snap.mjs in a worktree of the base) | safe CSS cleanup | low | done 2026-12-09 |
| D20 | Dead CSS: Chrome rule-usage coverage across views → delete rules that never apply, in batches, each proven by `--visual` | smaller CSS, fewer override fights | low–med | done 2026-12-09: tools/css-coverage.mjs; 50 rules (~5 KB) whose names nothing sets → gone, identical in all views. ~140 KB more never matched on the tour but every name is set by JS somewhere → kept (list: `node tools/css-coverage.mjs`, verdict unseen); notes "D20 dead CSS" |
| D21 | Tracks CSS untangle: the `#kimScroll#kimScroll…!important` stacks → one block on the `--g-*` tokens, proven by `--visual` | faster Tracks fixes | med | done 2026-12-09: one block at the end of src/css-late-batch/13, `--g-trk-*` tokens, 8 overridden rules elsewhere dropped; identical in 20 views (new full-calendar Tracks view); notes "D21 Tracks CSS" |
| D14 | Design tokens (OPTIMIZATION_PLAN D5): sizes / colors as CSS vars per component, no new override blocks | fewer `!important` stacks | med (visual) | done 2026-12-09: ~1,000 literals → `--g-*` tokens (Index_Css.html top), computed styles identical in 16 views (tools/css-snap.mjs), check.mjs token guard; notes "D14 design tokens" |
| D22 | `--visual` keeps its base snapshots per (base commit + snapshot tools) in <tmp>/gaunt-visual-cache; the base worktree runs this checkout's css-snap / css-page | re-run ~8 → ~1.7 min | low | done 2026-12-09 |
| D23 | css-snap runs its views 4 at a time (`CSS_SNAP_JOBS`); pages cut non-local hosts (weather, fonts, sign-in) | one pass ~3 min → ~1.1 min | low | done 2026-12-09: identical 20 / 20 run to run |
| D24 | quick-check smoke as one job pool (`QC_JOBS`, default 3): each view of calendar / main / tracker + the other suites in 2 groups; `QC_SERIAL=1` = old way | full smoke ~8 → ~4.8 min (calendar phone 246 s is now the floor) | low | done 2026-12-09 |

## E. Far end (latency + file size; queued 2026-12-08, Julius: "willing to optimize this very far… can wait")

Estimates, not measured. Before each: read the Speed Log for the current number; after: re-measure and write the result.

| ID | Item | Now | Possible | Risk | Status |
|---|---|---|---|---|---|
| E1 | Calendar edits always local-first: every tick / move / add / title goes through the C1 queue (shown at once, sent in the background, retried), not only offline | save felt 2.5–3.7 s | ~0 ms felt; send still ~1–2 s behind | med (conflicts, error display) | part done 2026-12-08 23:15: ticks + renames local-first online (queue answers at once, sent right behind; refusal → status line). Moves / creates / deletes still wait (callers use the answer). Note: queued ticks log no calSave time, so S5 reads moves |
| E2 | Code split the PWA page: Full calendar, editors, Search, Ref options, Fun load on first use (esbuild chunks, cached by the service worker) | 1.14 MB page | ~400–500 KB first load | med (load order, globals) | measured 2026-12-09, not built (waiting on Julius): bytes are already precached + code-cached by the service worker; the lazy candidates run ~13 ms (calendar part) + ~11 ms (Ref options) of JS at 4× CPU (tools/startup-profile.mjs) → saving ≈ 25–50 ms throttled, ~10–20 ms on the phone, for medium risk. Bigger startup costs: Cards (~55 ms) + Cards panes (~51 ms) + Firebase SDK (~145 ms) |
| E3 | Firestore persistent local cache (persistentLocalCache) + a startup read of today/meta only | database answers ~0.5–2 s after open | ~100 ms from local cache | low–med | already on: compat Firestore enablePersistence({synchronizeTabs}) since H3; B2b (12/8) starts the SDK + sign-in in parallel with the page |
| E4 | Google Calendar push (events.watch → Cloud Function → Firestore copy) instead of the 1-min pull | outside edits ~1 min | ~5–10 s | med (channel renewal every ~7 days) | open |
| E5 | Apps Script out of the hot path: Speed Log rows, imports, remaining syncs via Firestore / Functions only (Apps Script = fallback) | some syncs 3.6–16 s via Apps Script | all < 1 s | med | open (after A4 / desktop sign-in) |
| E6 | Main-thread budget: no task > 50 ms after open (chunk Reference build, virtualize long lists) | blocks up to 200 ms+ | < 50 ms | med | after B4 data (with B1) |
| E7 | Source as real JS / CSS modules (one feature per file, 10–30 KB) joined by the build, replacing byte-split HTML parts | parts 60–130 KB, Code.gs 215 KB | 10–30 KB files, no byte-split rules | high (big rewrite; one area per session) | moved → P13 |
| E8 | Fast node unit tests for logic (sync, queue, parsing, dates); headless Chrome only for UI | local check ~1–6 min per change | logic changes in seconds | low | moved → P12 |
| E9 | Measure dev time: log per-task time (first read → push) in docs/state/log.md for a week | unknown | a real number to improve | none | moved → P1 |

## Done log (newest first)
- 2026-12-08 night: C1 + C1b offline calendar, C2 fallback drill, C5 watch queue, C7 delete Undo, C8 export, B2 earlier database start, B9 fewer return imports, D9 parallel CI, D10 SMOKE_VIEW, D11 smoke cache, A2 speed reader, D15 / D16 flake fixes; measuring: ap / why / fb / init / calSave splits. Open next: A1 + A4 (read rows), D17, B1 / B3 / B5 after A1.
- 2026-12-08: S2 / S3 / D2 Cards+Extras+Css split / live-window sync / Reference keep-order / timing splits (see EFFICIENCY_HANDOFF "Evening speed batch").
