# Gantt efficiency — operating guide and handoff

Updated 2026-11-10. This is the current engineering handoff, not a declaration that the whole efficiency project or actual-device verification is finished. Read the latest `main`, deployment result and confirmation queue before changing code. Keep this guide current when resuming work.

## Speed batch — 2026-12-06 (implemented + tested in functions-test / smoke pwa-ref, not measured live; NOTES "Speed batch 12/6")

Send to Backlog + Done ▸ Archive / Delete moved to the Cloud Function (expected confirm ~1.5 s → ~0.4 s; screen was already optimistic). Outside calendar edits reach the copy within ~1 min (was ≤ 5) via the scheduled `calPullTick` + pull on open / return; quiet minutes do no month reads. Reference card text saves offline (queued, newest-wins backup). Resume: check `gantt/calPull` (skip list, at) and Firestore reads/day after one day; Speed Log `calSave` rows unchanged by this.

## Faster inserts — 2026-11-30 (implemented + smoke-tested, not measured live; NOTES "Faster inserts")

New events show at once (form closes on Save; quick add / drops skip the post-save full re-read); Cloud Function create runs its Firestore steps in parallel and only touches the months the event covers. Expected: event visible ~0 ms after Save (was the full server round trip), server reply a few hundred ms shorter. Resume: Julius phone feel test; a Speed Log row for create time if it still feels slow.

## Speed plan 2 — 2026-11-23 (going fully database; docs/NOTES.md → "H5")

Status: **D implemented 2026-11-23 (untested live)**: opening + past days built from Firestore in the PWA. **C implemented 2026-11-23 (untested live).** **E implemented 2026-11-23 (untested live)**: imports on a 5-min server trigger (`importsTick`), not on open/return; return jobs' reads batched into one `batchCalls`. Next: C. **A implemented 2026-11-23 (untested live)**: main-column day list kept on the device (`fw.ceCache.v1`), painted at once, quiet re-read, dropped with the in-memory copy on any save; PWA service worker keeps pinned jsdelivr calendar libs in cache `libs-v1`. The big calendar already had its device cache (`fw.calCache.v2`). Order A (calendar cache) → E (fewer Apps Script calls) → C (Reference + Archive on Firestore) → D (full Days history) → F (the rest) → B (calendar direct) → G (editable local-first). One per session.

## Speed plan — 2026-11-21 (Julius: "put it away 5 min, come back, the whole thing refreshes")

Status: J, L, M, G implemented (L user-confirmed on the phone 11-21; M, G untested live); K approved by Julius ("do all of this"), not started. One per session.
- Facts: Index.html 1.25 MB + WeekdayIcons.html 190 KB (base64); server ~5 s per full load (Speed Log 11/4); ~12 `visibilitychange` handlers each refresh on return. Return without a reload is already a light sync (`fwSync`), so the "whole refresh" is most likely the phone discarding the tab.
- **J (implemented 11-21, untested live):** Speed Log `load` rows' Client JSON now has `navType`, `start` ('returned' = reload within 2 h of the page being hidden, i.e. discarded; 'fresh'), `awaySec`, `discarded` (Chrome `document.wasDiscarded`), `resumesBefore` (returns without reload since the last load). Limit: closing the tab yourself also sets the hidden time. **Resume step:** after a day of use, read `Speed Log` Client column for kind=load and count start=returned vs fresh.
- **G — split Index.html (implemented 11-21, untested live):** Index.html is a 38 KB shell + 6 parts (Index_Css / Main / Cards / Extras / Calendar / Layout); the joined page was verified byte-identical to the old Index.html, and all smoke suites pass. Code.gs `INDEX_PARTS_` feeds the build hash; tools read via `tools/index-html.mjs`. Parts can't hold scriptlets. No speed change by itself — it makes K (load the calendar part only when needed) and smaller future edits possible. **Resume step:** after the deploy, open /dev and check the page looks and works the same and the "new version" prompt still fires after a push. Original plan: ~6 files on existing seams (CSS, markup, main script, task cards/looks, calendar module, extras) via `<?!= include('X') ?>` like WeekdayIcons. Verify: concatenated output byte-identical to the old Index.html. Also update Code.gs build hash (`createHtmlOutputFromFile('Index')`, ~line 578), the 3 `.replace(` loaders in tools/smoke.mjs, docs/archive/CODE_MAP.md.
- **K — lighter page (implemented 2026-11-24, untested live; NOTES "Lighter PWA page"):** PWA build only: inline JS/CSS minified by esbuild (whitespace + comments; names kept) and small alpha-only weekday icons → built index.html 1,705,641 → ~1,141,000 bytes (−33%). Calendar code not split: the docked calendar is on screen at opening, and FullCalendar / Luxon already load on demand (and from the `libs-v1` cache).
- **L — instant screen (implemented 11-21, user-confirmed 11-21; details docs/NOTES.md → "Instant screen"):** doGet sends the page without data (`INSTANT_SCREEN`), the page paints the IndexedDB snapshot read-only and asks for data itself. **Resume step:** read Speed Log `load` rows: `snap` = shown share, `screen` vs `liveMs`. Original plan: on load, paint the last saved workspace snapshot from localStorage at once (read-only look until fresh data merges), then apply server data. Watch the safe-sync / recovery rules (docs/NOTES.md → "Safe sync") — never let a stale snapshot overwrite newer text.
- **PWA load rows (implemented 2026-11-25, tested 2026-11-26 from live data):** openings from the device copy log `load` (Total 0, Client `source: device`). **Measured 2026-11-26** (5 phone loads): usable in 775–922 ms fresh, ~1.46 s reload, 1.75 s after a discard, vs ~5 s server + ~1.8 s browser on /dev 11/4. `resume` rows 1–88 ms. Reload first byte ~1 s, most likely the update reload waiting on activation; **2026-11-26 implemented**: old-cache delete moved out of activate's waitUntil + `workerStart` / `fetchStart` logged (re-read after the next update reload). Details NOTES "Speed Log check 2026-11-26".
- **L removed 2026-11-25 (implemented, untested live; NOTES "Bloat cleanup"):** the snapshot picture and its saves are gone (it only helped /dev; the PWA opens from its saved data). Kept: doGet without data + the early data request; Speed Log `load` rows keep reqMs / dataMs, `screen` = `liveMs`, `snap` = none / embedded.
- **M — one calm return (implemented 11-21, untested live; details docs/NOTES.md → "One calm return"):** one `fwResume` queue on `visibilitychange` runs 10 jobs in order, 350 ms apart, skipping ones refreshed < 60 s ago (the 2 calendar handlers merged). **Resume step:** read Speed Log `resume` rows (ran / skipped / awaySec / ms) next to the `sync` rows after it; check returns feel calmer on the phone.

## Latest checkpoint — 2026-11-10

- Next diagnostic increment: `schedule.lookup` now nests `schedule.spreadsheet` (getActiveSpreadsheet) and `schedule.sheetLookup` (getSheetByName). The existing optional timer reaches the sheet helper only from the schedule reader. Source calls, creation/header behavior, direct callers and thrown errors are unchanged; no task data, dates, tab names or IDs are emitted. No speed gain claimed. Local/CI and deployment results are recorded below as completed.
- Service-split validation: all local regression suites, syntax and deploy-log checks passed, including exact service-call budgets, missing-tab headers and thrown-error identity. Local browser smoke was attempted but the Playwright browser executable is absent; full browser CI must pass before merge. Actual service latency and device behavior remain unverified.

- PR49 merged as `f185642`; full CI `42852365969` and deployment `42853372687` passed.
- PR50 merged as `195dc0c`; full CI `42855036899` and deployment `42855879781` passed.
- Synthetic counts: daily covered-date formatting 2,192 → 0; warm confirmation identity digests 190 → 0. Live reads, IDs, fallback behavior and locked rereads remain intact. Actual total elapsed gains are unmeasured.
- Next normal daily maintenance measures setup; refreshed deployed-build imports measure confirmation hash/cache overhead. Do not reset lastSetupDate or force production maintenance for a benchmark.
- Phone Reference offline recovery was user-confirmed. Cross-device editing and live Focus backup/restore remain open. Frequent recovery prompts/apparently disappearing text are separately deferred.
- Roughly65% complete is a planning judgment in a60–70% range, not a weighted measure or speed gain. No source ownership migration has occurred.
- [Daily planning requirements](PLANNING_WORKFLOW.md) are separate. Historical backlog implementation/cleanup is deferred. Continue efficiency work.

## Live follow-up — 2026-11-10, 09:13 Pacific

Latest retained log has only three reports from server release87b25ae:

| Report | Page / visibility / width | Server | Interpretation |
| --- | --- | ---: | --- |
| 09:05 import | Old page390a3c4 / visible /1421 |10,085 ms | Deployment intake, Done reconciliation and confirmation reconcile occurred; not steady-state |
| 09:13 load | Matching87b25ae / visible /1317 |1,203 ms | Reported ready2,190 ms, render329 ms; warm setup12 ms, not a daily-coverage measurement |
| 09:13 import | Matching87b25ae / hidden /1317 |5,835 ms | One warm sample; do not combine with visible steady-state baseline |

Warm confirmation: hashes0 ms, cache read5 ms, rows22 ms, source read847 ms, card read128 ms, total1,022 ms. Cold preceding check had hashes267 ms and rows347 ms, but also writes/different page state; this pair is not a controlled time-saving estimate. Zero hash work confirms real reuse without proving total latency improvement.

The warm import still spent2,810 ms in Done, including1,490 ms reading today's cell, and741 ms in task intake. Reference568 ms and schedule.read361 ms remain live reads. These costs vary; do not infer another cache is safe or warranted from one slow call. One successful day save acknowledged in3,137 ms does not establish typical save latency.

Next: gather several matching visible reports on the deployed page, assess confirmation cache overhead/hit behavior and source-read variability, then choose another bounded optimization. No runtime code change in this measurement checkpoint. Do not manufacture maintenance or change historical data. Rough completion estimate stays65%; cross-device/live restore and ownership checks remain open.

## Visible phone follow-up — 2026-11-10, 09:16–09:20 Pacific

All ten reports below match page/server release `a44c4a4`, build `4f3f14ff8b90b7ef`, viewport width411 and visible-at-reporting state. Several reloads occurred, so this is not one uninterrupted five-minute steady-state session. Exact report IDs are distinct.

| Kind | Count | Server median | Browser RPC median | Reported ready median |
| --- | ---: | ---: | ---: | ---: |
| Load |4|1,146.5 ms|not reported|2,632 ms|
| Imports |5|2,882 ms|4,591 ms|not applicable|
| Sync |1|1,108 ms|3,037 ms|not applicable|

Confirmation medians over all five imports: total573 ms, rows65 ms, hash work0 ms, cache read21 ms, source read234 ms, card read130 ms. Four imports reused the confirmation hashes; the first did199 ms of digest work and99 ms cache writes. Done hashes similarly warmed after the first import. Parent/component medians are not additive. Reference save had one successful2,464 ms acknowledgement; no typical save estimate from one sample.

Import schedule.read median210 ms; the only sync spent703 ms there and346 ms in Reference. Source inspection confirms schedule already shares its request-local day snapshot and invalidates after writes/errors. Live date scanning is necessary to see moved/backdated rows; skipping it based only on cached positions could hide corrections. Reference bodies/manifests remain live to detect direct edits/additions/deletions. No additional cache or runtime rewrite is justified by this small sample alone.

The latest retained sample has no matching old visible-phone release for a controlled before/after comparison. Do not compare it causally with the earlier width1421 desktop benchmark or the original mixed-history medians. Warm setup was17–107 ms across these loads; no daily maintenance ran, so PR49's elapsed benefit remains open.

No further user five-minute run is needed immediately. Preserve current freshness behavior; next engineering work should isolate service-read/transport variability before changing read policy. Cross-device recovery, live Focus snapshot/restore and ownership coverage remain open. Frequent recovery prompts and backlog implementation remain deferred. This checkpoint changes documentation only and leaves the rough65% planning estimate unchanged.

## Start here

- Apps Script and Google Sheets remain the architecture. Separate hosting/database migration is conditional future work.
- Julius uses `/dev`: successful main-branch deployment pushes the latest source; an open browser page still needs reloading to receive new client code. `/exec` promotion is separate.
- Read [CLAUDE.md](../CLAUDE.md) for current workflow and [README.md](../README.md) for feature/confirmation status. The [ownership and identity map](archive/EFFICIENCY_DATA_MAP.md) defines module boundaries. Detailed save/recovery/timer notes are in [NOTES.md](NOTES.md).
- Optimize the largest measured source of repeated work. Keep changes small, preserve concurrent work and avoid a rewrite based only on module count.

## Runtime flow

1. `doGet` embeds `getWorkspaceData({fast:true})`: setup check, saved day/Reference data and seeds, without running write-producing imports first. The visible day window reuses that request's existing Days snapshot.
2. After drawing, `runImports` handles deployed-code/Done Log/task/confirmation/study intake and maintenance, then returns deltas. Regular light sync handles schedule moves and changed day/Reference data. These calls can write; do not describe them as read-only benchmarks.
3. Day hashes and Reference body/structure hashes drive changes. Reference manifests cover add/delete/title/parent/order/collapse, not just text. Existing editors are reused; focused, dirty, saving or dragging content is protected. An old response must not overwrite newer local mutations.
4. Read reuse is request-local. After schedule writes or an uncertain mutation, reread. A currently unloaded task is not proof of deletion. Calendar browser caches are derived views, with revalidation and fresh data after writes.

The initial snapshot window reader skips distant Date cells before timezone formatting, with a conservative two-day margin for offsets/DST; text dates still follow existing normalization. A synthetic 1,000-old-row/one-current-row fixture drops this reader’s date-format calls from 1,001 to 1 without extra reads. This is a targeted call count, not elapsed-time evidence.

`readAllDays_` still reads the Days A:D history range for Urgent/Dailies seeds. Historical data has not been migrated or fully paged out of routine loading.

## Owners and identities

- Days date + column identifies Tasks/History, Notes, Plan/Blocks pad and Scratch. The Calendar `Plan` table is a separate planning-placement store.
- Reference card UUID differs from a task's `data-tid`. Keep In Mind/Focus has property-backed item IDs. Copies and plan placements should resolve to the task, not become independent editable duplicates.
- Calendar owns event timing/color; retain calendar, event and occurrence identity when linking/moving. Planned duration is distinct from measured timer effort.
- Embedded `Timer Log` operations and the separate `tracker/` database are different systems. Do not merge them implicitly.
- `New Tasks` is append-oriented intake, not a general update API: its generated ID hashes raw date + title. Due/urgency/subtask edits do not create a new ID. Done Log identity includes details; Type does not. Preserve deduplication/correction boundaries until immutable IDs and revisions are designed.
- Big Three / Biggest Return is a standing list of up to three tasks or Reference projects, with one ranked Waiting list. `big` and `next` are undated; project refs use `card:<Reference UUID>`. Stretch is set aside (legacy rows remain readable). Completing an item suggests the next Waiting item for Julius to confirm; it does not automatically promote it. Urgent work stays separate. Lead Tasks is not implemented. These rules supersede the earlier dated Big Three model.
- Visible urgency is now **0 red / 1 yellow / 2 blue**. HTML `data-urg` remains **1 / 2 / 3**. `Urgency 0-2` marks the new intake scale; the legacy header retains legacy numeric interpretation. Do not mass-convert stored HTML values.
- Existing `Open Tasks` is the implementation work register. Reconcile it rather than inventing another master register. Reference project/task IDs and register IDs have distinct roles.

## Current verified work budgets

These are targeted service-read counts, not percentages of total runtime.

| Path | Change |
| --- | --- |
| Initial day data | Typical three reads to one shared snapshot; distant Date cells skip timezone formatting before visible-window selection |
| Overlapping light-sync day ranges | Two queries to one, invalidated after writes/errors |
| Done Log intake / pending New Tasks intake | One raw read / raw plus display reads |
| Already-applied New Tasks intake | One raw read; skip displayed times only after checking every raw row's ID |
| Warm unchanged Done Log Today lookup | Two reads to one validated date/content row read |
| Warm unchanged confirmation refresh | Three data reads/lookups to two |
| Done Log / confirmation date normalization | Reuse identical Date timestamps only within each fresh source read; locked rereads use a new formatter |
| Unchanged study intake | Two reads to one; changed rows reread under lock before processing |
| Daily setup | Reuse a formatting-version hint tied to tab IDs; manual setup still repairs formatting |

Row hints never cache editable history text. Stale, deleted, invalid or unavailable hints fall back. Missing-date insertion sorts complete rows, including Plan and Scratch; it does not infer or repair old misassignments.

## Saves, recovery and rollback

- Reference saves protect exact requested fields and serialize card saves. Focus uses three-way merging; failures/conflicts retain local work instead of replacing it with empty or stale data. A lock alone does not merge stale snapshots, and external Sheet writers do not participate in script locks.
- Day Tasks/Notes and Reference text have revision-specific browser recovery copies captured before debounce. Reopening offers Review/Restore/export; deleted cards are not automatically recreated. Browser storage can fail or be cleared. This is not cross-device or historical backup and does not extend text recovery to every module.
- Focus property storage stages bounded UTF-8 generation chunks, verifies them, then publishes a head. **After migration, rollback must retain a compatible generation reader or convert verified data first.** An old reader alone can make current data inaccessible. Capacity limits remain.
- Offline Focus extraction and its repeatable storage-writer drill are in [Focus recovery procedure](archive/FOCUS_RECOVERY.md). The extractor verifies the selected generation (or legacy data) and creates a new private JSON file without writing to Google. Passing the synthetic drill does not establish that a live backup exists or that live restoration works.
- The derived confirmation card has a 48,000-character budget. Full instructions stay in To Confirm; oversized cards use deterministic previews and, only if titles still cannot fit, an explicit remaining-count notice with whole check-lines. This prevents a large generated card from retrying an over-limit single-cell write on every import. IDs, source status and locked rereads remain authoritative; actual elapsed-time benefit needs live samples.
- Keep original HTML, IDs and reverse mappings until a structural migration and rollback are verified.

## Measurements and checks

Historical mixed-build server medians: initial data **1.278s**, sync **1.124s**, imports **4.004s**. A small matched page/server session on an earlier build measured **1.145s / 0.925s / 4.331s** (2/4/3 samples). It predates the latest optimizations; no post-change overall speedup is established.

Speed Log separates release/page identity, server work, browser RPC and immediate application. Save acknowledgements piggyback on existing reports; no extra per-save logging RPC. Browser reports carry a page-scoped `reportId` generated once per submission, so analysis can deduplicate an applied report that is transported again. Different measurements get different IDs; save `sampleId` remains separate. Older records lack exact report identity. No extra reporting request is added. Samples are bounded, best-effort, exclude debounce and can be lost on close. Missing telemetry does not prove inactivity. A server-only sample from an old page is not a controlled comparison.

Run `node tools/check.mjs` and `node tools/smoke.mjs`; CI includes save/conflict/recovery, setup, sync, intake and study fixtures plus desktop/phone browser smoke. Browser Google services are mocked. Actual phone, close/reopen and cross-device confirmation remain separate. Every shipped feature gets a To Confirm row; main code pushes auto-log, while manually logged/docs-only work uses `Done-Log: manual` to prevent duplication.

Import substeps in `Steps` now distinguish `done.sourceRead`, `done.rows`, `done.todayCheck`, `done.lock`, `done.reconcile`, and `confirm.check` / `confirm.write` source-read, rows, card-read and render stages plus `confirm.lock` / `confirm.reconcile`. These overlap their parent totals (and confirmation write stages overlap reconciliation); never sum parent and child durations. The same existing report carries them, with no new service reads or logging RPCs. Live post-deployment breakdowns still need to accumulate.

For repeatable offline summaries, use [measurement procedure](archive/SPEED_MEASUREMENTS.md) and `node tools/speed-summary.mjs speed-log.json`. It separates matching release/build and viewport/visibility groups, exact report-ID duplicates, legacy uncertainty and conflicting IDs. Preserve the historical audit baseline rather than replacing it with the retained rolling log.

## Resume order and final deliverable

1. Gather matched page/server timings after a real `/dev` reload; distinguish cold/daily setup, warm loading, imports and save acknowledgements.
2. Profile the remaining slow import/sync steps before selecting another optimization. Preserve backdated appends and retry/correction behavior.
3. Finish actual-device conflict/recovery checks and a rollback drill.
4. Extend the read-only identity pilot to Calendar/Plan/timer links and all relevant owners. No write-owner/schema migration is approved by this inventory alone.
5. Keep the agreed Big Three / Biggest Return planning model separate from urgency and from these infrastructure changes. Broader calendar/timer integration still has its own requirements.

At project completion, give Julius a concise copy-ready Claude handoff linking this guide, the ownership map and the private measurement report. Include measured before/after results, deployed state, unverified behavior, known limits and exact remaining/resume steps. Do not put private task content in this public repository. Keep this guide linked rather than maintaining conflicting copies across assistants.

### November 9: skip unused schedule hashes

`getDaysRange_` accepts an optional request-local Set of dates needing hashes. Omitted means the public/full behavior, an empty Set means text-only internal schedule reads. `getSyncState` selects only client-requested dates while retaining the entire upcoming schedule window; `moveScheduleToNotes_` standalone uses no hashes. Schedule writes/failures still invalidate the snapshot and force a full fresh diff. No source reads or concurrent-edit checks are skipped. Tests cover raw/snapshot parity, fresh direct edits, requested hashes and width metadata once across disjoint row runs. An eight-day fixture reduces 24 unused digests to zero; real elapsed-time gains are unmeasured. `schedule` measures Days lookup/migration, not Google Calendar; `schedule.read` isolates the read portion.

### November 9: post-intake Days snapshot shared by imports

`readScheduleForSync_` now holds the existing bounded union-range logic shared by light sync and `runImports`. `runImportSteps_(timer, req)` reads after all normal intake modules, then returns the snapshot only when schedule migration and both later one-time fixes explicitly make no changes. `fixUrgentBold_` and `removeDaySections_` return false for already-completed fixes and true when their repair path runs; exceptions and unknown results invalidate conservatively. Legacy `runImportSteps_(timer)` retains standalone behavior. Tests exercise early partial intake writes, next-request direct edits, all later write/failure/unknown invalidations and disjoint views. Unchanged imports need one Days-range pass instead of two; no persistent data cache or source cursor.

`done.todayRead` and `done.todayParse` split the existing `done.todayCheck` wall time without another read. They are nested metrics: do not add them to their parent. Recent live Today HTML was only205characters, so parsing is not yet established as its bottleneck; avoid speculative parser rewrites.

### November 9: Inbox property-read batching

`getInbox` reads UserProperties once per response, passing that request-local snapshot to `inboxRead_` for inboxDone / inboxItems / inboxOver. Default single-field callers and all write paths are unchanged. A failed bulk read falls back to three independent reads, so readable fields survive isolated failures. No persistent settings cache. Tests compare exact original results for AI overrides, app entries, dismissed items, missing/corrupt JSON, changed settings between calls and service failures. Normal property reads3→1; no extra logging RPC or source write. The preceding live import group had only3 samples and included Claude UI cleanup releasefbfa55e, so do not claim isolated gains.

`done.hashes` accumulates time inside existing Done Log ID digest calls, nested under `done.rows`; do not add parent and child. The ID inputs and digest algorithm are unchanged. It distinguishes the latest1560ms row-processing outlier from the243ms group median without another RPC or exporting content.

### November 9: exact-input Done Log digest memoization

Live releasef0052f5 showed done.hashes574/814ms within done.rows610/863ms. `doneRowHashes_` memoizes pure digest results, never source rows or applied state. Each request reads/normalizes the complete source first. Blocks contain32 normalized input strings plus their16-hex MD5 prefixes. Reuse requires exact input-array and digest-shape matches; edits/reorders/deletions/appends invalidate affected blocks. Non-ID fields (Done by / Type) remain freshly mapped. Missing/corrupt cache entries, getAll/putAll failures and oversized blocks fall back to existing cellHash_; digest failures still propagate. Only up to32 blocks (1024 rows) are eligible; blocks over18000 input-JSON characters bypass caching, and stored JSON is capped20000 characters (below100KB even at3 UTF-8 bytes per UTF-16 unit). Cache namespace `done-id-hashes:v1:` must change if ID normalization or the digest algorithm changes. Entries expire after600seconds; source Sheet data and properties are untouched.

Nested numeric `done.hashCacheRead` / `done.hashCacheWrite` expose cache overhead; `done.hashes` records actual digest work, including0 on fully warm reads. Do not add them to their parent done.rows. Tests compare real Node MD5 output for Unicode and original normalization:324 cold calls→0 warm, with fresh source reads retained. Covers modified/moved/deleted/backdated rows, fresh mine/type fields, malformed cache entries, eviction, read/write/digest failures, Unicode entry bounds and growth cap. Benchmark is an operation count, not proof of device-time savings; revisit if cache I/O costs exceed saved hashing. Google Cache API contract: https://developers.google.com/apps-script/reference/cache/cache

### November 9: study source bounds and timing

After digest reuse, live Done Log hashing was0ms with40/60ms cache reads and56/88ms total row processing; total imports remained4278/4272ms because study rose to996/1156ms and confirmation source reads varied. `syncStudyLog_(timer)` now gets the initial source row count once (formerly twice), preserving the fresh count/value reread inside the existing lock on a changed signature. Standalone callers without a timer remain valid. Nested numeric study.lookup / bounds / sourceRead / signature / appliedRead and lock/lockedRead/lockedSignature/lockedAppliedRead/displayRead identify remaining costs, with no additional source reads. Do not sum nested steps with the parent study total. Tests preserve unchanged/busy behavior, corrected sessions appended during lock acquisition, last-ID-wins history, acknowledgement exclusion, header-only input, exact read budgets and timing shape.

### November 10: daily date-coverage formatting

A live startup showed5816ms in setup. `ensureDayRange_` now reads the same live Date column, builds an exact timestamp set, and skips timezone formatting when a generated date is already present exactly. Text values keep existing formatDate_ normalization. For timestamp mismatches, normalize the candidate and only existing Date values within a conservative two-day margin, memoizing those conversions for this call. This preserves non-midnight legacy dates, timezone differences, duplicates and DST without a cross-request source cache or row cursor. Append/sort behavior and Plan/extra-column attachment remain unchanged. Tests execute a frozen actual pre-change function against the new one across five script timezones and DST transitions: covered1096-day fixture2192→0 format calls; one missing day≤4. A mismatched-timestamp source retains the normalization fallback; operation-count savings are not yet a measured runtime gain. Manual setup and failed-setup retry rules remain unchanged.

Phone recovery check, Nov10: Julius reported the saved online line remained and the offline line was recovered through the recovery UI, leaving both. This verifies that specific phone test only. More frequent recovery prompts/apparently disappearing text were reported separately and remain unresolved; Julius deferred investigation. Do not mark that symptom fixed or broadly certify all recovery paths.

`setup.dateCoverage` and `setup.lock` split existing cold setup work from lock waiting without extra service calls. A setup spike alone does not prove date formatting caused the whole delay. Manual setup still works without a timer; already-completed daily setup keeps its property-only fast path.


## Confirmation identity digest reuse — 2026-11-10

To Confirm imports showed meaningful row-processing cost after source reads. Reuse the existing bounded exact-input digest helper with a separate confirm cache namespace. Every source row is read and normalized on every check and locked reconcile; only deterministic IDs are reused. Date, defaulted project and change title must match exactly. Instructions, status and row positions remain live. Done Log namespace, digest format and timing stay compatible. Misses, eviction, corrupt entries and cache errors compute normally; no source cursor or content cache. A 190-row fixture changes 190→0 warm digest calls, with identical IDs and source reads. Actual elapsed gain is unmeasured; compare confirm.check.hashes and hashCacheRead/Write after deployment. Keep the frequent recovery-prompt investigation deferred.


## Schedule read breakdown — 2026-11-10

Schedule reads remain a variable live-service cost. Add optional profiling only to the existing schedule reader call: schedule.lookup, bounds, datesRead, dateScan, width, textRead and decode. Text/decode durations accumulate across separated row runs. The outer schedule.read stays the parent total; do not sum nested values into it. Direct/public/initial-snapshot calls retain compatibility without a timer. No extra service calls, row counts, dates, content, hashes or task identifiers are logged. Throws retain their existing semantics, including timed failures and the caller's invalidation/fallback. This is diagnostic work, not a speed gain. Compare matching deployed visible samples before selecting a source cache or changing freshness. Existing phone sample is adequate; no special new user test is required immediately.


## Schedule profiling findings — 2026-11-10, through 11:18 Pacific

PR51 merged as9f3fd1d; full regression/browser CI42872929712 passed and deployment42873771588 succeeded. Numeric stage timings are now arriving. No source-read policy changed.

Keep matched visible width1421 page/server9f3fd1d reports separate from the older open page46e1905 and width411 phone reports. There are14 matched desktop syncs and6 imports.

| Metric | Sync median (14) | Import median (6) |
| --- | ---: | ---: |
| Total server |1,029.5 ms|2,747 ms|
| Browser RPC |2,746.5 ms|4,407 ms|
| Schedule total |564.5 ms|276 ms|
| Sheet lookup |233.5 ms|3 ms|
| Row bounds |86 ms|65 ms|
| Date read |111.5 ms|117.5 ms|
| Date scan |33.5 ms|18.5 ms|
| Column width |1 ms|1 ms|
| Text read |6 ms|5.5 ms|
| Decode/hash |32.5 ms|23 ms|

Nested/component medians are not additive. The older open page still received new server profiling; exclude its mixed-release reports from this matched table. No controlled causal speed comparison is established.

### Interpretation and rejected shortcuts

First Spreadsheet service access and metadata are a stronger target than text processing. Imports perform other Spreadsheet work before this lookup, which may explain their3 ms lookup median; this is an inference, not proof of initialization cost. Moving a call earlier could simply relocate the same delay. Browser round-trip time also remains substantially above server duration, even when responses contain few changes.

Do not skip live date scans based on cached row positions: direct edits, moved/backdated rows and failed writes must remain visible. Do not cache task bodies to address a6 ms text read. The current raw GitHub Index fingerprint differs from the observed HtmlService-derived page hash; substituting a build-time fingerprint is not a behavior-preserving drop-in change. Keep existing fresh-page update detection until equivalence/manual-edit semantics are designed and tested.

### Next bounded experiment

1. The service split is implemented: compare schedule.spreadsheet / schedule.sheetLookup inside schedule.lookup on matching visible deployed reports, with no extra calls. Record timings, not data or IDs.
2. Compare matched light sync versus imports over ordinary use, separating first lookup, bounds and network overhead. Verify any apparent saving changes total request time rather than shifting its attribution.
3. Only if one redundant service operation is demonstrated, remove/reuse it request-locally and compare total latency. Keep current full source freshness and failure fallback. If unavoidable Apps Script access/transport dominates, prepare a separately scoped architecture proposal rather than another content cache.

This checkpoint ships documentation only. Rough completion remains65%; no new speed gain is claimed. No additional device run is requested immediately. Cross-device editing/live Focus restore and identity coverage remain open; recovery-prompt investigation and backlog implementation remain deferred.

## Speed plan C — Reference on Firestore (2026-11-23, implemented + tested in store-test / smoke pwa-ref, not yet tested live)
- PWA Reference saves / add / delete / restore / order / expand skip Apps Script (Firestore docs `ganttRef`). Server reads add one Firestore query per Reference read (unmirrored docs). Details: docs/NOTES.md → H5 C.

## Speed plan D — full Days history on Firestore (2026-11-23, implemented + tested in store-test / smoke pwa-hist, not yet tested live)
- Server: the 5-min mirror seeds every Sheet day with text into `ganttDays` once (`daysSeeded` prop, `gantt/daysMeta`), ~one fetchAll round per 50 days; no page load pays for it.
- PWA: `getWorkspaceData({fast})` (opening when the device copy is from an earlier day) and `getDaysRange` (past / later weeks) skip Apps Script: one Firestore query catches this device's copy up (`up` > last seen), then everything is built locally with the server's answer shape and hashes. Card categories + pins still from the last opening (step F). Expected: opening on a new day and scrolling to past weeks no longer wait ~1–5 s on Apps Script. Details: docs/NOTES.md → H5 D.

## Speed plan F — app settings on Firestore (2026-11-23, implemented + tested in store-test / smoke pwa-hist, not yet tested live)
- PWA: Fun, New things, Cal Events hide list, Reference pins, auto-archive read/save on Firestore docs `gantt/kv_*`; opening takes pins + card subjects from them. Expected: those calls (3 on every open: getFun, getNewThings, getCalEventsHide) no longer wait on Apps Script. Server reads add one Firestore list per run that touches a setting. Focus, Inbox, calendar picks, Plan + Cal Backlog stay on the server. Details: docs/NOTES.md → H5 F.

## Speed plan B2 — calendar copy on Firestore (2026-11-23, implemented + tested in store-test / smoke pwa-cal, not yet tested live)
- Server copies the calendar window into `ganttCal` month docs every 5 min (mirror trigger) and after each app edit (`calSyncNow`, fired in the background by the PWA). PWA `getCalendarRange` / `getMainCalendarEvents` answer from memory (one live listener) instead of ~1–3 s Apps Script + Calendar API calls. Cost: one calendar read per 5 min on the server, writes only for changed months. Details: docs/NOTES.md → H5 B.

## Speed plan G — editable local-first opening (2026-11-23, implemented + tested in smoke pwa-hist, not yet tested live)
- PWA: a new-day open no longer shows the read-only picture and waits on getWorkspaceData; the device's copy (≤ 7 days) is re-dated to today and opened live, then one getSyncState catches up changed days. Expected: time-to-editable on a new day ≈ same-day open. Details: docs/NOTES.md → H5 G.

## Speed plan D2 — Focus, Inbox, Plan + Cal Backlog on Firestore (2026-11-23, implemented + tested in store-test / smoke pwa-d2, not yet tested live)
- PWA: getFocus / saveFocus (3-way merge on the device, rules check the base version), getInbox + add / update / dismiss, getPlan / planSave, calBacklogSync answer from Firestore. batchCalls (calm return) now only sends what the database can't answer. Expected: opening and coming back no longer wait on Apps Script for these panels; Cal Backlog's sweep moved off the request path to the 5-min trigger. Server cost: Focus / Inbox reads are one Firestore call each; plan event info refreshed by the trigger (≤ 60 calendar lookups per run, writes only changes). Details: docs/NOTES.md → D2.

## Speed plan B — timer + Cal Events list on Firestore (2026-11-23, implemented + tested in store-test / smoke pwa-d2, not yet tested live)
- PWA: getTimerEvents / saveTimerEvents use map field `tmr.<op>` in the day docs (no rules change); getCalendarEvents answers from `gantt/calEvents`, published by the server with each calendar copy (5 min + after app edits). Expected: the two remaining after-paint server reads on opening (Timer Log full-tab read, Cal Events CalendarApp read + archive dry run) disappear. Cost: getCalendarEvents (incl. auto archive) now runs on the 5-min trigger. Details: docs/NOTES.md → "B. Timer + Cal Events".

## Speed plan H — sync from Firestore (2026-11-23, implemented + tested in smoke pwa-hist, not yet tested live)
- PWA: `getSyncState` answered from the docs (days via `days.history()` = only docs changed since last look, cards: one full read per session then `up` > last − 10 min, Inbox via one live listener); same diff shape and hashes as `syncDiff_`. Server still answers the first sync of a session and one every 10 min (build check; schedule move is on the 5-min imports trigger). **Firestore read budget**: free tier 50k reads/day; this design reads ~1–3 docs per sync instead of whole collections (the Inbox listener also replaced the D2 full-collection reads). Plan rows moved to a listener 2026-11-24 (no periodic full reads left).
- Maintenance (same session): `confirm-read-test` fixed (blank Firebase project, fake properties complete); calendar start-up guard for the rare missing `#calPanel` (smoke flake).

## I — calendar edits on Cloud Functions (2026-11-24, implemented + tested in functions-test / smoke pwa-d2, off until setup)
- Expected: calendar edits ~1–3 s (Apps Script + CalendarApp) → ~0.2–0.5 s warm (Calendar API from a Cloud Function), shown at once via the copy write; cold starts avoided by a free scheduled ping 6 am–11 pm. Cost: Blaze plan, expected $0 (free tiers), $1 budget alert. Details: docs/NOTES.md → I.
- P (2026-11-24, implemented + tested in functions-test / store-test / smoke pwa-d2, not yet tested live): Schedule… / Move to date… and Backlog place / bulk send / ✕ / ✓ Done now on the function too (same ~1–3 s → ~0.3 s); Plan rows, Schedule links and calendar-panel relinks updated there (no background Apps Script call). Details: docs/NOTES.md → P.

## Quieter background checks (2026-11-24, implemented + tested in smoke / save-timing-test, not yet tested live)
- Idle page (10 min no input) syncs every 5 min instead of 1; Inbox check 3 → 5 min; routine sync Speed Log rows sampled (slow > 4 s always, else one per 30 min). Expected: an untouched open tab goes from ~60 server calls + ~60 log writes an hour to ~12 calls + ~2 writes. Details: NOTES "Quieter background checks".

## Code cache for the PWA scripts (2026-11-25, implemented + tested in smoke pwa*, not yet tested live)
- `tools/build-pwa.mjs` moves every inline script ≥ 10 KB (and the shim) to `js/<sha1-12>.js`, same spot, plain sync `<script src>`; precached by the service worker. Chrome keeps V8 code cache for scripts in the worker's Cache Storage → later opens skip parse/compile of ~850 KB. index.html 1.14 MB → ~340 KB (rest = CSS + small scripts). `PWA_INLINE=1` = old single file. Expected: open-to-usable faster on the phone; measure with the Speed Log load rows.

## Dev speed: quick-check + STATE.md (2026-11-25, implemented + tested locally)
- Pre-push runs only affected smoke suites (a docs change: none; one calendar file: 3 suites instead of 19). Full suite moved to CI on push. Sessions start from the short docs/STATE.md instead of grepping 280 KB of NOTES.

## Dev speed: Index_Main split (2026-11-25, implemented + tested in full smoke, not yet tested live)
Main script split into 8 files of 55–88 KB (CODE_MAP.md), so a session greps / reads a small file instead of a 525 KB one. No behavior change intended; one function moved for load order (NOTES "Index_Main split").


## Non-blocking server sync check (2026-11-26, implemented + tested in smoke pwa-hist, not yet tested live)
- Shim `syncDb`: the 10-min server `getSyncState` (first sync of a session / after a return) no longer replaces the database answer; `srvCheck` fires it in the background (side effects: schedule move, trigger check; answer ignored). Fixes Speed Log lead (b): first day save after a return came back `conflict` because the edit's save (database, fast) beat the server sync (1.2–4 s). Measure: `resume` / `sync` rows `fromDb` after a return, fewer day-save `conflict`.

## Update tap: wait for saves + reload at activation (2026-11-27, implemented, not yet tested live)
- Speed Log 11/27 9:06 update reload: `workerStart` 1000 / `fetchStart` 1001 / first byte 1005 → the whole ~1 s is before the worker answers (cache delete fix of 11/26 didn't change it). Shim update button now reloads on the new worker's `activated` state (controllerchange = 1.5 s fallback). Old page stays visible during the wait.
- Fixed 1.2 s flush pause → poll `fwUnsaved()` every 150 ms (max 10 s). Same row showed a day save `conflict` right after the update: the old page's 2 s save was still in flight at reload.
- New load field `updTapMs` = tap → new page ready-ish. Measure: `frameFirstByte` on the next update reload (want ≪ 1,000) and no day-save conflict after it.

## Device copy follows saves (2026-11-28, implemented + tested in smoke pwa-days, not yet tested live)
- Speed Log 11/28: the first day save after every open came back `conflict` (an extra merge + re-save each open). Cause: the PWA's saved opening copy (`pwa.initial.v1`) was refreshed only 20 s after open, so days saved later were stale on the next open.
- Shim `copyFollow`: each `saveDay` / `getSyncState` answer patches that day's text + hash into the copy (written 1.5 s after the last change); a full refresh that started before a patch keeps it.
- Update reload result (same Speed Log): first byte 56 ms (was ~1,005 ms) → the 11/27 update-tap fix works live.

## Reference cards: catch-up instead of full reads (2026-11-29, implemented + tested in smoke pwa-hist, not yet tested live)
- Found in code while checking the Speed Log open rows (`imports` sync 1.1–2.3 s): every open read the whole `ganttRef` collection from the server twice (opening refresh `refs.cards()` + the first sync's `refCards()`), archived cards included.
- Shim refs `liveCards()`: one full read per device, then `up >` last look − 10 min from the server + the offline copy (full read again if the copy holds fewer docs than last time); one shared memory for opening + sync, one read at a time. Writes (order, restore, archive) still use the full read.
- Smoke pwa-hist: second opening = `ref:server:up` + `ref:cache:`, no full card read (fails on the old code).
- Re-check: next phone open's `imports` row `rpcMs` vs 1.1–2.3 s.
- Same day, 14:05: settings (`kvMeta`) and Reference (`refMeta` + `__probe`) seed checks are remembered on the device (`pwa.kv.seen`, `pwa.ref.seen`), like Inbox's `SEEN`; the server never un-seeds. Up to 3 fewer server round trips per open. pwa-ref's "before the seed" step now models a fresh device.


## Imports skip when nothing changed (2026-12-01 night, implemented + tested in import/sync/confirm/done tests, not yet tested live)
- Speed Log 12/1: the 5-min imports run took 2–8 s (one 27.8 s rpc); the Done Log step alone ~4 s (whole-tab read 0.4 s, rows + id hashes 1 s, today check 0.9 s), To Confirm 1.5 s, New Tasks 0.5 s.
- Code.gs `importGate_`: Done Log and New Tasks compare a cheap signature (last row no. + last 5 rows' shown text + in-code list size + today) with the one saved after the last full pass (CacheService, 30 min) → same = skip. `importEvery_`: To Confirm card sync (feature dropped 11/21) at most every 6 h. Speed Log steps `done.sig` / `done.skip`, `tasks.skip`, `confirm.skip` show it.
- Re-check: next Speed Log imports rows should be well under 1 s most of the time, with a full pass about every 30 min.

## S3: calendar save touches one month (2026-12-08, implemented + tested in functions-test, not yet tested live)
- Speed Log 12/7-12/8: `calSave` 2.5-3.7 s (plan said 1.2-1.3 s on 12/3). On the function a tick did: find (list), Google update, `oldEntry` (every month doc, one after another), `intoCopy` (a transaction on every month doc).
- cal-core: `oldEntry` reads the month of the id's start first, others only on a miss (side by side); what it found is kept per request (`seenOld`), so `intoCopyMany` / `patchCopy` touch only that entry's months + the new entry's months. Tick and move run the copy lookup alongside the Google save.
- functions-test: a tick never reads the other month. Re-check: next Speed Log `calSave` rows vs 2.5-3.7 s (want <= 1.5 s).

## S2: Send to a day on the database (2026-12-08, implemented + tested in smoke pwa-days, not yet tested live)
- "Send to a day that isn't on screen" (Index_NextSteps sendNoteTask -> Code.gs appendTasksToDay) was an Apps Script round trip (~1-2 s, fails offline).
- Shim daysArea `appendTasks`: same line HTML as the server (level, urg / cat / due / dur attrs, margin), appended to the day doc's tasks through `write()` (queued offline, newest wins, big-shrink / open-task backups). Day not known here -> server as before.

## Evening speed batch (2026-12-08, implemented + tested in smoke, not yet tested live)
- Speed Log read (rows 12/7 22:00 – 12/8 13:23): phone opens 0.5-1.0 s to screen, resume <= 34 ms; **imports rows applyMs ~2.3 s on the phone, 5-8 s on desktop** (sync answer applied on the main thread after open); desktop (w 885) syncs often answered by Apps Script (3.6-16 s) instead of the database.
- Syncs inside today +/- 7 answer from the live day listener's last server snapshot (shim `days.forSync`): no full-cache scan of every day doc, no extra reads; outside the window → `history()` as before.
- Reference sync with a manifest: cards already in the wanted order are not re-appended (every card used to be moved on each such sync); parent lookup by Map (was a find per step).
- Measurement added: `ap` {d, r, i ms, nd, nr, man} on sync / imports rows (which part of the apply is slow); calSave rows get `tok` / `fn` / `net` (sign-in token, function work, network). Re-check: next rows.
- calSave rows also get the function's own split for ticks / moves: `find` (event lookup call), `gup` (Google save + copy lookup), `copy` (copy write), averaged (cal-core `_t`, stripped by the shim).

## B2 + B9 (2026-12-08 21:05, implemented + tested in smoke, not yet tested live)
- B2: Firebase start moved from `load` + 200 ms (fb.start ~1.9 s in the 12/8 rows) to DOMContentLoaded + 2 frames (3 s cap). SDK load ~55 ms and sign-in ~75 ms were measured, so the paint cost is small. Re-check: `fb.start` / `fb.auth` and `screen` in load rows.
- B9: returning to the app syncs, but the Inbox / imports part only every 5 min (was after 1 min away; on desktop every window switch made a full imports call).

## D14 design tokens (2026-12-09, implemented + tested in smoke)
- Dev-speed only (no runtime change): repeated CSS literals → `--g-*` tokens (top of Index_Css.html); a look tweak (corners, urgency color, text size) is one token edit instead of a grep across 6 CSS parts + a new override. check.mjs token guard keeps new CSS on the tokens. Notes "D14 design tokens".

## Bulk ↑ batched (2026-12-11, implemented + tested in functions-test / smoke, not yet tested live)
- ↑ saves on the tap (was after the 10 s Undo). Several Tracks / Focus ↑ taps (or drops) within 1 s = one `calPanelCreateMany` call and one month-doc write instead of one call + one queued transaction each (Julius saw ~5 s for a few). Re-check: Julius taps ↑ on 3–4 tasks; a lone ↑ should turn real in ~1–2 s, a burst ~1 s later. Notes 2026-12 "Bulk ↑ batched".

## Faster updates after a change (2026-12-13, implemented + tested in smoke pwa, not yet tested live)
- Pages publish in parallel with the Apps Script push (~35 s sooner); stuck deploy-pages: 3 min timeout → fresh artifact → fresh run. PWA takes a new version by itself at a safe moment (open/return before any tap, or going to the background). Details: docs/notes/2026-12.md "Faster updates after a change".

## Faster open, round 3 (2026-12-29, implemented + tested with tools/open-bench.mjs, not yet tested live)
- Phone Speed Log: page ready ~0.7 s, shown ~2.1 s (median). Removed repeated measuring, a second calendar draw, hidden-view timer painting and reveal-wait resets. Slowed-phone test 2923 → 2377 ms, timer running 3729 → 2826 ms. Details: notes 2026-12 "Faster open, round 3".
