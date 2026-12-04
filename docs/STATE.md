# Current state (read this first; updated 2026-12-02)

App name: **Gaunt** (Julius 2026-11-29: back from "Cairn", which voice heard as "Karen"; no further rename planned). Name shows in title, manifest, toolbar wordmark, setup page. Repo + Sheet names stay.

Short and current. History and build details live in `docs/NOTES.md` (1,300 lines: `grep -n "^## "`, open one section, never read whole).

## How the app runs
- **PWA = the main app** (GitHub Pages, installed on Julius's phone). Apps Script /dev page still works and is the fallback path.
- **Data**: Firestore for every area (`STORE_DB_AREAS_` in Store.gs = `areas` in tools/pwa/firebase-config.json: cal, days, focus, inbox, kim, kv, plan, ref, timer). The Sheet is the backup copy, filled by the 5-min Apps Script trigger `storeMirror`.
- **Calendar**: reads come from the Firestore calendar copy (`ganttCal`, refreshed by the trigger); edits go to the Cloud Function `cal` (functions/), Apps Script as fallback.
- **Still on Apps Script**: imports (5-min `importsTick`), calendar copy, Cal Backlog sweep, Sheet mirror, auto archive (`archiveTick_`, every 15 min when on), hold-menu metadata writes.
- **PWA build**: `tools/build-pwa.mjs` → minified page + big scripts as `js/<hash>.js` (precached, code cache). Shim `tools/pwa/shim.js.txt` routes each call to Firestore / Function / Apps Script.

## Focus (Gaunt rules)
- **Main calendar view = default focus (Julius 2026-11-30)**: unless he says otherwise, build and polish for the main calendar view first; it's his landing page where he'll spend most time.
- Active focus: **PWA upgrade** (Calendar, Timer/Blocks parked).
- Waiting on Julius's phone test: event titles fill the card, calendar tidy, Google-style checkboxes, side-by-side overlaps, code cache, auto archive (README 🧪 2026-11-24 / 25).
- Captured for later (New Tasks, Can be later): Fun tab thumbnails + episode tracking.
- **Task log done 2026-11-26** (full calendar bottom-left box; Calendar parked → Julius asked directly): tabs KIM (real editable Keep In Mind) · Prev · BL n, only ▾ minimizes, tighter margins; instant Keep In Mind + Backlog from device copies. 🧪 README. NOTES "Task log tabs".
- **Backlog batch done 2026-11-25** (Julius overrode the one-focus rule for one session, "do it anyway, all of it"): Send to Backlog, subtask fold, multi-select, Keep In Mind tab in the full calendar, Blocks Quick Add, Unaccounted time view. All 🧪 in README. NOTES → "Backlog batch 2026-11-25".
- Dropped by Julius 2026-11-25: Soon / Later drag lanes (Ordered / Unordered replaced them). Already built before: quick-add on the empty all-day strip, small calendar drag / resize, pop-out panel (📅 = full screen), Blocks child timers + Break.

- **Done group clear 2026-11-29** (Calendar parked → Julius said "go ahead and do it"): full calendar All day box, tap Done · n → Hide / Archive all / Delete all. Code.gs `calClearDone` + shared `archiveIntoDay_`. 🧪 README. NOTES "Done group clear". Next for it: restore from the 🗄 Archived row.

## Gaunt AI (2026-11-29, 🧪, NOTES "Gaunt AI")
- Sparkle-button chat panel in the PWA → Cloud Function → Groq gpt-oss-120b (fast no-AI path for simple "CE …"). Key in (secret `GROQ_API`), benchmarked (120B 30/30). Waiting on: phone test.
- Calendar 11/30 midday (🧪): zoom fills the view on size change (`zoomFit`, NOTES "Calendar zoom always fills"); back-to-back `eventMinHeight: 22` + `cp-next` link line (NOTES "Back-to-back never covers").
- Rounded hour tiles (2026-11-30, 🧪): main + big calendar, no hour lines, labels right. NOTES "Rounded hour tiles".
- ✦ tab in the task log (2026-11-30, 🧪): KIM · Prev · BL · ✦; the real AI panel docks into the box (`fwAiDock` / `fwAiUndock` in ai.js, `aiTabEnsure` / `cp-aitab` in Index_Calendar). NOTES "AI task log tab".

## Next (in order)
**12/3 21:00 (🧪)**: desktop trackpad wheel in 3D on day 1 → `fullStep(-1)` (same as the phone, `full3Back`; smoke 'trackpad 3D'); `softColor` darker (dark k .16, light .08 toward black, +.12 when lum > .55), fg always white; toggleDone paints Graphite on the tap (`paint` in toggleDone).
**12/3 21:30 (🧪)**: non-blocking saves: `evSaving` (per eventId) replaces `moveBusy` for ticks, timed moves and drag-to-all-day (other moveBusy users unchanged: plan drops, fill gaps, forms); `eventAllow` only refuses the event being saved; tick success updates the device copy (`cx._c0` keeps the old color) instead of `refetchFresh`; `settleSoon` = one re-read 4 s after the last save + Speed Log kind `calSave` (avg / n / max). Settle waits for a safe moment (no card open / press / drag). Tick calls `unselEv` (the picked-up overlay `.fc-event-selected::after` ate the next tap; now pointer-events:none too). Desktop text 14.5 / 13 incl. `.cp-fai`; Tracks tab lit rule scoped to its own tab; Tracks icon 17 px. Edges (21:52): `#calPanel.cp-full` padding 1 px; rail = 1 px ::before on the fixed body section td (docked only; body::before rail off); label padding-left 3; Day col-events margin-right 3. Next: read calSave rows; plan drops + all-day reorder could get the same treatment.
**12/3 20:30 (🧪)**: desktop event text like Google Calendar web (Julius on Mac: too small). Index_LateCss last block, `@media (hover:hover) and (pointer:fine) and (min-width:900px)`: titles 13.5 px fixed, time 12.5, short-card floors 11.5–12 (20:45: 12 px "still too small"), text top-left on every card (short-card centering is phone-only). Phone untouched. Needs: Mac look.
**TOP (Julius 12/3)**: watch quick-add — trigger on the watch like Gemini, speak an event (+ priority, track) → calendar / Gaunt. Accessibility first. New session; plan the route before code.
**12/3 08:46 (🧪)**: Keep In Mind shown as **Tracks** 🛤️ (labels only: Index.html tab/placeholder/pin, task log tab, Plan source, status msgs, drag ghost; LateCss header). Internals (kim*, `Keep In Mind` Sheet tab, Store.kim) unchanged. Half-view Tracks shares the flat header rules; group boxes opacity 0 (display:none or editor background-image:none break the title-row count layout — smoke 'title count wrapped'), titled checkbox sections still boxed (`:is(#calPanel .cp-kimv, #journalPane[data-ctab="focus"])`). NEXT JOB (plan first): per-track Ordered / Unordered / Recurring sections; title border color now has no visible effect (boxes hidden): decide reuse (title text color?).
**12/3 00:23–00:25 (🧪)**: Fun on break (`c.b` YYYY-MM-DD on the category, `brk()` in initFun, Index_Search; smoke main). Event card: `.cp-equick` one row (Today / Tomorrow / Done), quick All day button removed, Plan row hidden in full, sheet 8 px side insets. Task log tabs fixed 24 px, z-index above `cp-fadgrip` (the grip covered the top of the tab row: the "BL hard to tap / Prev → BL minimizes" cause). BL switch redraws the list.
**12/2 23:18–23:21 (🧪)**: Prev anchor = later of today / full-calendar day on screen (`prevAnchor`, re-loads on datesSet when Prev is open); empty days = `cp-prevnone` line. Task log KIM / Backlog / All day box headers restyled like Prev (LateCss last block "Task log + All day box restyle").
**12/2 23:09 (🧪)**: Prev day header = `○n ✓n` (`cp-prevc`, prevRender; LateCss after `.cp-prevg`). Needs: phone look.
**12/2 late night (🧪)**: timed cards = checkbox inline at the title start (`cp-chkin`, Index_Calendar eventContent; LateCss "Text under the checkbox"), title wraps under it. Needs: phone look.
**12/2 night (🧪)**: backlog → All day faster (`blSendReqs`: one batched redraw + box drawn same frame; answer's `events` → `placeReal`, no re-read; function `calBacklogPlaceMany` first row alone then 4 in parallel, take-out + copy together). Left boxes same width / 2 px insets (LateCss "Left boxes, same width"). NOTES "Faster backlog send".
**12/2 afternoon (🧪)**: full-screen Day left | right line drags again (`--blw: var(--fl-w)`, flGrip / `fw.calFullLw`, double-tap = half; wider grip on touch). Was locked at half since 11-15.
**12/2 late morning (🧪)**: event card = bottom sheet on the phone (`bsheetOn` / `sheetSync`, `.cp-bsheet`, drag top strip down to close); Google-style date / time rows in the card + forms (`dtHtml` / `dtPaint`, time list `tpShow` / `tpPick`, `.cp-dtr` / `.cp-tpop`). NOTES "Bottom sheet + date rows". Needs: phone test.
**12/2 morning (🧪)**: KIM item cards (tap Completed = fold, hold = menu; hold task = Delete / Archive / Edit / Send; 🗄 Archive section), ＋ per KIM title; calendar fast delete + Undo, event hold ÷ 2, faster edge scroll while dragging. NOTES "KIM item cards + calendar speed". Captured to New Tasks (next sessions): Focus 'Goals for today' section.
**12/1 night batch (🧪)**: imports skip unchanged Done Log / New Tasks + To Confirm every 6 h (`importGate_` / `importEvery_`); KIM hold ➜ = hour menu; Ref Inbox tab → Reference cards (`applyRefInbox_`, live-tested on the Buy card). Re-check: Speed Log imports rows mostly < 1 s. Imports every 5 min with w 983 come from the old /dev desktop tab (D).
**Prev Not done / ✓ Done 12/1 night (🧪)**: ticked tasks stay in Prev under their day's ✓ Done. NOTES "Prev: Not done / ✓ Done". Needs: phone test.
**✕ / Esc = Home + restore archived 12/1 evening (🧪)**: full calendar slide right from Day + ✕ / Esc → half view (`goHalf`, 12/1 20:54); 🗄 Archived row → ↩ per task restores it (Code.gs `calRestoreArchived`). NOTES "Close = Home + archive restore". Needs: phone test (restore needs the Apps Script push to be live).
**Send to day + 10 s Undo 12/1 (🧪)**: task log tap (BL / Prev text) or KIM ➜ → all-day on the day on screen; Undo for sends, ✕, Done/Delete, Prev tick, KIM delete / tick (`undoStart`, `fwUndo`, `sendDay` in Index_Calendar; KIM part in Index_Cards initKim). NOTES "Send to day + Undo". Needs: phone test.
**Darker event fills, dark mode 12/1 (🧪)**: outline look undone; `softColor` (Index_Calendar) mixes the fill 10 % toward #161616 (was 20, "too dark") when dark (`k`). Tune `k` if still too bright / too dull.
**Double-tap to create 11/30 night (🧪)**: empty-spot tap needs a 2nd tap on the same slot within 400 ms (`emptyDbl` / `emptyOneSlot` in Index_Calendar, dateClick + select). Smoke 'double-tap'. Needs: phone test.
**Full-screen 3D drag + width line 11/30 night (🧪)**: `cp-full3` (Index_Calendar `fullWkSync`, CSS in Index_LateCss after the half/half lock): task log left with its own width `fw.calFull3Lw` / `--fl3-w` (default 30%, grip drags only in 3D), all-day strip on the grid, drag between days = FullCalendar's own. Smoke 'full 3D'. Needs: phone test. Not done: dragging past the 3 shown days (edge auto-scroll).
**Full calendar polish 11/30 night (🧪, New Tasks row 38)**: square-bracket back-to-back link, rail on full-screen timeline left edge, ~4 px gap between left boxes, Prev = last 7 days grouped. NOTES "Full calendar polish". Needs: phone look.
**Full calendar is home + Day ⇄ 3D slide 12/1 (🧪)**: PWA opens on the full calendar; left boxes slide left = 3D, slide right = 3D → Day → half view (12/1 20:54); tap in 3D = focus in place (card on the left boxes). `fullStep` / `focusSet` / `homeCal` in Index_Calendar. NOTES "Idea: full calendar as home". Needs: phone test.
**Faster inserts 11/30 night (🧪, Julius: top priority)**: form closes + event shows on Save, quick add / drops skip the re-read, Function create steps in parallel. NOTES "Faster inserts". Needs: phone feel test (+ functions deploy via functions.yaml).
Shipped 11/30 midday, all 🧪 (README): open-save hold (E), calendar zoom always fills (full screen / resize), back-to-back events never cover (short one → side by side + link line), full-screen All day input row always shown (no + tap; stays for the next one). Evening (🧪): **Follow now** ◎ on the main + full calendar (keeps the now line in view, on by default, hand scroll pauses 2 min; NOTES "Follow now"). Captured to New Tasks (Can be later): main calendar mic button + ramble parsing.
Shipped 11/27–28, all 🧪 (README): return sync doesn't wait on the server; Update ready waits for saves + reloads at activation (Speed Log `updTapMs`); card subject words box grows; calendar smaller event text, compact New event pop-up closes on outside tap, time line drops weekday then am/pm when tight; Keep In Mind tighter; held-event redraw fix (NOTES "Held-event redraw").
- A. Phone check: everything 🧪 above + Gaunt name on the installed app, task log tabs, faster Keep In Mind (🧪 11/25–26).
- B. ~~Speed Log~~ read 11/28 (NOTES "Speed Log read 2026-11-28"): update first byte fixed, returns fast. New lead E.
- C. ~~CI calendar flake~~ fixed 11/28; 0 drag retries in the 3 CI runs since. New one-off 11/28 (8a95bf0, passed on rerun): calendar desktop `resize: width not restored after reload (679 → 880)`; first time seen. Hardened 11/29: the width also saves on `lostpointercapture`. Also fixed 11/29: swipe starting on an event now changes the day (🧪); divider grip re-placed when the view box changes (CI one-off 'grip not on the line'). Fixed 11/30: CI 'calendar phone: half view swipe right at 300,60 did not go back (200)' (2 runs in a row): test-only — the fixed point sat 5 px above the all-day row, so a few px of layout shift put the touch on an all-day event (day swipe, correct). The check now swipes from the search line's measured middle; 5/5 local runs clean (was ~1 in 6).
- H. ~~Clock-dependent calendar tests~~ fixed 12/1: the calendar suite's browser clock is pinned to today 8 pm Pacific (`pg.clock.install`, still ticks); 'follow now' + 'popup covers the event' pass at 7:23 am, desktop + phone.
- D. Julius: close the old /dev desktop tab (still syncing hourly).
- F. ~~Reference catch-up timing~~ read 11/30: imports rpcMs unchanged (1.1–2.4 s); no more work (NOTES "Speed Log read (2026-11-30").
- G. UI tweaks 11/29 (🧪 README): History dark gray, Fun header on top + no ↕, full-calendar date in the All day header, ★ Keep In Mind tab, squarer buttons. Name back to Gaunt. Late 11/29 (Calendar parked → Julius "do it anyway"): Google-style hour cells (hour lines only + gutter tick), main calendar all-day line 3 px with a wider drag spot.
- E. ~~First save after open = `conflict`~~ fixed 11/30 (🧪): day saves held until the catch-up sync on open from the device copy / return > 60 s (`fwCatchUpStart` / `fwCatchingUp` / `fwCatchUpDone` in Index_Sync; samples now carry `held` ms). Re-check: next Speed Log open rows' first day save = `ok` (held > 0). NOTES "Open save hold".

## Index_Main split (done 2026-11-25)
- Main script = 8 parts (Index_Main, _Editors, _Sync, _Reference, _Search, _NextSteps, _CalEvents, _RefOptions; 55–88 KB each). Load-order rule in CODE_MAP.md.

## Bloat cleanup (done 2026-11-25)
- Dead UI code gone (phone-tested OK; instant screen, old Calendar / Inbox panels, unused functions, dead CSS; ~43 KB). Details NOTES "Bloat cleanup". Store sheet-mode bodies kept (they are the fallback).

## Working rules that changed recently
- PWA-first: new features PWA only; /dev = emergency backup; Apps Script fallback stays (Julius 2026-11-25).
- Pre-push: `node tools/quick-check.mjs` (only the suites the changed files touch). CI runs the full suite on every push to main.
- Cloud sessions: no Playwright browser → quick-check uses /usr/bin/google-chrome. Never `npm install --no-save` here (prunes the committed node_modules; restore with `git checkout -- node_modules`).

- README is the lean feature list now; old 🧪 notes live in docs/README_ARCHIVE.md.
