# Spare-usage backlog — speed + resilience (standing list)

**How to use**: when usage is about to reset, say **"spare-usage backlog"** (or "do the backlog, keep it rolling").
Claude takes items top-down by **Status = open**, one at a time: build → tests → push → mark done here with the date
and one result line. No questions mid-run (CLAUDE.md "Unattended runs"). Add new ideas at the bottom of their group.

Each item: **Goal** (measurable) · **Risk** · **Done when**. Numbers come from the Speed Log (New Gantt Sheet tab
"Speed Log"; read with the Sheets connector) and CI run times. Plan + history: `docs/OPTIMIZATION_PLAN.md`,
`docs/EFFICIENCY_HANDOFF.md`.

**Up next after this list (UI, queued 2026-12-08)**: Tracks number to the right of the line buttons + wider count–＋ gap on title rows (notes 2026-12 "Queued after optimizations").

Status words: **open** · **done YYYY-MM-DD** · **parked** (why) · **needs Julius** (what he does).

## A. Measure first (cheap, guides everything else)

| ID | Item | Goal | Risk | Status |
|---|---|---|---|---|
| A1 | Read the Speed Log: `ap` split on imports / sync rows (days / Reference / inbox ms), calSave `tok` / `fn` / `net` / `find` / `gup` / `copy` | know which part of the post-open freeze (2.3 s phone, 5–8 s desktop) and of calSave (2.5–3.7 s) is slow | none | open (needs a day of rows after 12/8 20:30) |
| A2 | Speed summary tool | one command per check instead of hand math | none | done 2026-12-08: `node tools/speed-read.mjs speed.json [--since "12/8/2026 20:30"]` (save the Sheets answer as JSON first): p50 / p95 per kind + init / fb / ap / calSave splits + why syncs went to Apps Script |
| A3 | Weekly health line: function `?check=2` + Backup tab size + Firestore usage → one line in docs/state/log.md on Mondays | catch silent breakage (copy stale, fallbacks rising) | none | open |

| A4 | Why syncs go to Apps Script: 12/7–12/8 rows show most logged sync / imports answers came from Apps Script (3.6–16 s). Rows now carry `why` {days / ref / inbox missing, timeout, off} — fix the cause it shows | most syncs from the database | low | open — 12/8 20:00–20:28 desktop (w 885) rows: every sync went to Apps Script (4–15 s, about every 70 s on window switches) and none carried `why` → most likely the desktop app isn't signed in to the database (`fb.user` + `why.nouser` now logged). Fix = sign in on desktop (bottom-left Sign in); then cut resume imports to ≥ 5 min |

## B. App speed (user-felt)

| ID | Item | Goal | Risk | Status |
|---|---|---|---|---|
| B1 | Fix whatever A1 shows in the post-open apply (likely Reference manifest / day reconcile): chunk it over idle frames | no main-thread block > 200 ms after open | med (sync order) | open (after A1) |
| B2 | Start the Firebase SDK load right after first paint (idle callback) instead of `load` + 200 ms | database answers (Tracks, sync, calendar copy) ~0.5 s sooner after open | low–med (paint competition) | done 2026-12-08: rows showed start 1.9 s, SDK +55 ms, sign-in +75 ms → boot now at DOMContentLoaded + 2 frames (≤ 3 s cap); compare `fb.start` / `screen` in new rows |
| B3 | Lazy Reference: build only expanded / visible cards; collapsed ones on first open | open `dom` / `ready` (1.2–2.8 s) down; Reference sync cheaper | med (search, drag, pins touch all cards) | open — measuring since 12/8: load rows carry `init` {days, ref, rest ms, refN} |
| B4 | Defer hidden panes' init (Search, Fun, New things, weather, Day Review) to first use | `ready` −20 % | med | open |
| B5 | calSave: skip the event lookup call (`find`) — keep Google's event id in the copy, use events.get / patch by id | −1 call (~150–300 ms) per tick / move | low | open (after A1 shows `find` cost) |
| B6 | Function cold start: compare `fn` ms at 6–7 am vs midday; if cold starts show, `minInstances: 1` on `cal` (~$2–4 / month) or widen calWarm hours | no 1–3 s first save of the day | low (cost) | needs Julius (cost OK?) |
| B7 | Calendar copy month docs → smaller (strip unused fields: link, desc beyond 200 chars) | fewer KB per listener update | low | open |
| B9 | Returns: imports part of the sync at most every 5 min (was after 1 min away) | fewer server calls on window switches | low | done 2026-12-08 |
| B8 | Speed Log: fewer Apps Script calls (batch rows in localStorage, send every 10 min / on hide) | less background server time | low | open |

## C. Resilience (never lose anything, keep working when parts fail)

| ID | Item | Goal | Risk | Status |
|---|---|---|---|---|
| C1 | Offline calendar edits: queue ticks / moves / adds while offline, replay in order online (same opIds) | calendar usable on the dog walk with no signal | med–high | v1 done 2026-12-08: ticks + new all-day tasks queue (shim `pwa.calQueue`, overlay on the copy, replay in order online); C1b done same night: moves (one occurrence), renames, deletes; card edits (calPanelUpdateEvent) + series still online-only |
| C2 | Function down drill: smoke that forces every calendar op to fail on the function → Apps Script fallback works for each | proof every op has a working fallback | low | done 2026-12-08: smoke pwa-d2 drill (all 20 ops, refused + down → Apps Script) + check.mjs fails if an op has no Code.gs function |
| C3 | Firestore down drill: smoke with the database refusing → app opens from device copy, edits queue, banner says so | proof of the offline story | low | open |
| C4 | Backup tab watch: Monday review line counts new Backup rows (lost "newest wins" edits) | catch silent conflicts | none | open |
| C5 | Watch app offline queue for several items (now: one pending text) | no lost voice adds | low | done 2026-12-08: queue of waiting adds (oldest first), sent one by one on open; kept through a re-pair |
| C6 | Daily Firestore → Sheet mirror check: compare doc counts / hashes, log mismatches | the Sheet stays a true backup | low | open |
| C8 | One-tap backup file of the device copy (⚙ Options → ⬇ Export my data) | a copy in hand if the cloud loses something | low | done 2026-12-08 (no app key / sign-in in it) |
| C7 | Undo for "Delete all finished" in the All day box (archive is restorable; delete isn't) | no permanent mistakes from one tap | low | done 2026-12-08: Delete all = hidden at once + 10 s Undo, sent after (no dialog) |

## D. Dev speed (faster, cheaper sessions)

| ID | Item | Goal | Risk | Status |
|---|---|---|---|---|
| D9 | CI smoke in parallel jobs (calendar / main + rest / PWA suites) | CI 12–13 min → ~5 min | low | done 2026-12-08: 4 parallel jobs (calendar desktop / phone split); check.mjs fails if a suite isn't in the matrix |
| D10 | `SMOKE_VIEW=desktop\|phone` to run one viewport while iterating (full run before push) | calendar suite 6.5 → ~3 min while iterating | low | done 2026-12-08: `SMOKE_VIEW=desktop` (H.view in calendar / main / tracker) |
| D11 | quick-check: skip suites already green for the same file hashes this session (cache by content hash) | no re-running unchanged suites | low | done 2026-12-08: tools/smoke-cache.mjs (suites passed on the exact code are skipped; --full ignores) |
| D12 | Split Code.gs by area (Apps Script shares one global scope; tests that read Code.gs must read all .gs) | smaller greps | med (tests load Code.gs by name) | parked 12/8: 15 tests read Code.gs by name + Apps Script file order can't be checked here; INDEX.md line pointers make greps cheap enough |
| D13 | Index_LateCssBatch split (and move the "last block" rule to its new last part; CLAUDE.md edit needs Julius or a session that can edit it) | smaller greps | low | needs Julius (CLAUDE.md) |
| D15 | Flake: calendar phone "full 3D: tapping an event did not focus it" (12/8 quick-check, passed on rerun) — find the timing race | no reruns | low | done 2026-12-08: the edge test's drop → settle re-read redrew under the tap; the focus test now waits for the re-read |
| D16 | Background redraw closing a just-opened event card (3D focus smoke still flaky after D15; test now retries once and prints "needed a second tap") — find what redraws under an open card | no lost taps | med | open |
| D17 | Flake: calendar desktop "resize: width not restored after reload (679 → 880, saved 679, style -)" (seen 11/28, 12/8): saved value is there, but after reload the panel has no inline width — find what resets / rebuilds #calPanel after the restore | no reruns | low | open — failure text now adds the stored value + #calPanel count after reload (12/8) |
| D14 | Design tokens (OPTIMIZATION_PLAN D5): sizes / colors as CSS vars per component, no new override blocks | fewer `!important` stacks | med (visual) | open |
| D18 | `node tools/where.mjs <word>` — one command answers "where is X": Julius's word / function / CSS / feature → file:line ranges + its smoke tests + notes sections (reads INDEX data, prints ~20 lines) | finding code: 150 KB INDEX greps + guesses → one call | none | open |
| D19 | Feature tags: `// @feature tracks` (and `/* @feature */` in CSS) at each block; gen-index groups everything by feature, so one feature = one list of exact ranges across all files | no missed pieces (e.g. Tracks CSS spread over 4 files) | low (comments only; check.mjs warns on untagged new blocks) | open |
| D20 | Feature cards: docs/map/<feature>.md, 1–2 KB each (what it does, entry points, data keys, tests, gotchas, last notes), generated skeleton + hand notes; Words table links to them | new session gets a feature in one small read, not notes history | low | open |
| D21 | Call graph in the index: "called by / calls" per function (static, by name) via where.mjs | safe edits without reading callers by hand | low | open |
| D22 | Notes by feature, not only by month: gen-index tags each notes section with its feature, where.mjs lists them | history for one feature in one call | none | open |

## E. Far end (latency + file size; queued 2026-12-08, Julius: "willing to optimize this very far… can wait")

Estimates, not measured. Before each: read the Speed Log for the current number; after: re-measure and write the result.

| ID | Item | Now | Possible | Risk | Status |
|---|---|---|---|---|---|
| E1 | Calendar edits always local-first: every tick / move / add / title goes through the C1 queue (shown at once, sent in the background, retried), not only offline | save felt 2.5–3.7 s | ~0 ms felt; send still ~1–2 s behind | med (conflicts, error display) | open |
| E2 | Code split the PWA page: Full calendar, editors, Search, Ref options, Fun load on first use (esbuild chunks, cached by the service worker) | 1.14 MB page | ~400–500 KB first load | med (load order, globals) | open |
| E3 | Firestore persistent local cache (persistentLocalCache) + a startup read of today/meta only | database answers ~0.5–2 s after open | ~100 ms from local cache | low–med | open |
| E4 | Google Calendar push (events.watch → Cloud Function → Firestore copy) instead of the 1-min pull | outside edits ~1 min | ~5–10 s | med (channel renewal every ~7 days) | open |
| E5 | Apps Script out of the hot path: Speed Log rows, imports, remaining syncs via Firestore / Functions only (Apps Script = fallback) | some syncs 3.6–16 s via Apps Script | all < 1 s | med | open (after A4 / desktop sign-in) |
| E6 | Main-thread budget: no task > 50 ms after open (chunk Reference build, virtualize long lists) | blocks up to 200 ms+ | < 50 ms | med | open (with B1 / B3) |
| E7 | Source as real JS / CSS modules (one feature per file, 10–30 KB) joined by the build, replacing byte-split HTML parts | parts 60–130 KB, Code.gs 215 KB | 10–30 KB files, no byte-split rules | high (big rewrite; one area per session) | open — confirm with Julius first |
| E8 | Fast node unit tests for logic (sync, queue, parsing, dates); headless Chrome only for UI | local check ~1–6 min per change | logic changes in seconds | low | open |
| E9 | Measure dev time: log per-task time (first read → push) in docs/state/log.md for a week | unknown | a real number to improve | none | open |

## Done log (newest first)
- 2026-12-08 night: C1 + C1b offline calendar, C2 fallback drill, C5 watch queue, C7 delete Undo, C8 export, B2 earlier database start, B9 fewer return imports, D9 parallel CI, D10 SMOKE_VIEW, D11 smoke cache, A2 speed reader, D15 / D16 flake fixes; measuring: ap / why / fb / init / calSave splits. Open next: A1 + A4 (read rows), D17, B1 / B3 / B5 after A1.
- 2026-12-08: S2 / S3 / D2 Cards+Extras+Css split / live-window sync / Reference keep-order / timing splits (see EFFICIENCY_HANDOFF "Evening speed batch").
