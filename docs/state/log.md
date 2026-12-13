# Session log (append-only, newest at the bottom — D6, 2026-12-06)

One line per session: `YYYY-MM-DD HH:MM · what changed · 🧪/✅ · notes section`. Only append; never edit or reorder lines (no shared edit point = no merge conflicts between parallel sessions). STATE.md is rewritten from this log in maintenance batches.

2026-12-06 13:40 · Dev-speed batch D4: STATE.md → one screen, 🧪 ≤ 12/2 archived to README_ARCHIVE as working, NOTES split to docs/notes/YYYY-MM.md · ✅ docs only · notes/2026-12 "Dev-speed batch D1–D6"
2026-12-06 14:05 · D1 generated docs/INDEX.md (tools/gen-index.mjs) + stale check in check.mjs (deploy exempt) · ✅ tooling · notes/2026-12 "Dev-speed batch D1–D6"
2026-12-06 14:20 · Timer: hold a Timer tab row / calendar lane line = delete (Undo); lane labels click-through; Tracks thread lines centered + kept on subtasks with subtasks; Tracks chip count inline (13:10) · 🧪 · notes/2026-12 "Timer tab + event ▶ + thread lines"
2026-12-06 14:30 · D3 smoke.mjs split into tools/smoke/<suite>.mjs + _harness (suites verbatim; runner loads only the asked suites) · ✅ tooling · notes/2026-12 "Dev-speed batch D1–D6"
2026-12-06 14:50 · D2 Index_Calendar → 7 parts, Index_LateCss → 5 parts (byte-identical page + PWA build) · 🧪 check /dev opens · notes/2026-12 "Dev-speed batch D1–D6"
2026-12-06 15:10 · HEADS-UP for other sessions: Index_Calendar.html → Index_Calendar + Cal{Card,Plan,Backlog,View,TaskLog,Full}; Index_LateCss.html → LateCss + LateCss{Cal,Gcal,Layout,Batch}; tools/smoke.mjs → tools/smoke/<suite>.mjs. Rebase conflict on those: drop your copy, re-apply the hunk in the part that holds it (grep docs/INDEX.md; 'last block' CSS = end of Index_LateCssBatch; calendar tests = tools/smoke/calendar.mjs), rerun gen-index · ✅ · notes/2026-12 "Dev-speed batch D1–D6"
2026-12-06 15:40 · S1 restore from 🗄 Archived on the Cloud Function (shim routed, Apps Script fallback) · 🧪 needs functions deploy · notes/2026-12 "S1: Restore from 🗄 Archived"
2026-12-06 15:55 · Functions deployed (6ec9149): S1 restore + the 12/6 speed batch are live on the function; CI full suite green on the D2/D3 split (9740b54) · ✅ · notes/2026-12 "S1: Restore from 🗄 Archived"
2026-12-06 14:25 · Timer C: tap a lane line → name / time chip + Timer tab opens its editor; overlapping entries side by side in the lane · 🧪 · notes/2026-12 "Timer tab + event ▶ + thread lines"
2026-12-06 14:45 · Timer lane entries = boxes start→end; Timer tab edit in place (name / start / end one at a time), lane tap highlights the row · 🧪 · notes/2026-12 "Timer C: lane tap + overlap"
2026-12-06 15:20 · Fix: 180 ms class-rewrite loop on section-less editors (Focus pad) that stopped Gboard dictation · 🧪 phone · notes/2026-12 "Focus dictation stops early"
2026-12-06 16:10 · History column removed (New Tasks row 48): #todayPane hidden day-data host, VIEW_PANES = Notes + calendar, header + Timer slot gone, Done Log → History import off; Focus tab lists the 7 earlier days read-only under the pad · 🧪 · notes/2026-12 "History column removed"
2026-12-06 22:15 · Timer: hold → 🗑 Delete button (no instant delete); durations in words (19m 25s) · 🧪 · notes/2026-12 "Timer: hold → Delete button"
2026-12-06 23:40 · Timer durations back to colon format (m:ss / h:mm:ss) · by request · notes/2026-12 "Timer: hold → Delete button"
2026-12-07 00:40 · Timer edit card (Toggl-style): tap a Timer row / lane box → name · duration · start · end · date, Save / Cancel / 🗑 Delete; replaces edit in place + lane chip · 🧪 · notes/2026-12 "Timer edit card"
2026-12-07 07:30 · Timer edit card compact: fits its content (~280×190), Duration + Date one row, tight padding · 🧪 · notes/2026-12 "Timer edit card"
2026-12-07 07:50 · Timer blocks from comma lists: event card ▶ on "a, b, c" → block, one at a time (✓ = next), Enter adds after, + at end, lane one column · 🧪 · notes/2026-12 "Timer blocks from comma lists"
2026-12-07 08:50 · ↑ promote Unordered → end of Ordered in the full calendar All day box · 🧪 · notes/2026-12 "↑ Promote Unordered → Ordered"
2026-12-07 23:59 · Tracks friction batch (10): ＋ Track cell, chips at the bottom + divider, rounded-square tabs / chips, even chip edges, header spacing, fold arrows visible, lighter task log, title Enter bug, right-click browser menu while typing · 🧪 · notes/2026-12 "Tracks friction batch — main view"
2026-12-07 23:59 · Plan: B (functions deploy + speed batch phone test) parked by request; C (tap an Ember line) confirmed already done via the 12/7 edit card · — · notes/2026-12 "Timer edit card"
2026-12-08 00:30 · Tracks cells gray / open lit + number; title copies from the phone's Enter fixed (+ old copies removed); Focus earlier-day ticks save to that day; drag "Invalid start time" → patch → Apps Script fallback · 🧪 · notes/2026-12 "Tracks cells lit + title copies…"
2026-12-08 08:30 · Tracks caret jumps fixed (Completed layout self-move, pick mode off in Tracks, ticks keep the caret) · 🧪 · notes/2026-12 "Tracks caret jumps"
2026-12-08 08:40 · Focus "Goals for Today" title on top (today + later, once per day) + Focus line pitch 21 → 19 px · 🧪 · notes/2026-12 "Focus Goals for Today"
2026-12-08 09:00 · Prev: Upcoming (today + 6, +7 more / Fewer) above Earlier, drag a task to another day in the list; ↻ right of the date in the All day header · 🧪 · notes/2026-12 "Prev: Upcoming days…"
2026-12-08 09:15 · Prev: list auto-scrolls while dragging a task near its top / bottom edge · 🧪 · notes/2026-12 "Prev: edge scroll while dragging"
2026-12-08 10:40 · 3D: drag an event to the left / right edge and hold → flips a day back / ahead (blue glow), drop on the new days · 🧪 · notes/2026-12 "3D: edge flip while dragging"
2026-12-08 11:10 · Tracks back to simple: plain titles (number + count box kept), cells grid off, lists fold in place with −/+ · 🧪 · notes/2026-12 "Tracks back to simple"
2026-12-08 12:30 · Event list view: hold an event with commas → ☰ List = one item per line (calendar + event card), per series, synced (kv evList) · 🧪 · notes/2026-12 "Event list view — built"
2026-12-08 13:20 · All day box: outside timed events (AI / Google Calendar) listed under Scheduled; Today button right of ↻ · 🧪 · notes/2026-12 "Outside timed events in the All day box + Today button"
2026-12-08 13:45 · Tracks: per-list / title boxes off, one container border, tapped task + subtasks get a blue cell · 🧪 · notes/2026-12 "Tracks: one container + tapped-task cell"
2026-12-08 13:55 · S3: function calendar saves read / write only the event's month(s); tick + move look up the copy alongside the Google save · 🧪 · notes/2026-12 "S3: calendar saves touch one month"
2026-12-08 14:15 · S2: Send to a day (not on screen) writes the day doc in the PWA (instant, works offline) · 🧪 · notes/2026-12 "S2: Send to a day on the database"
2026-12-08 14:45 · D2: Index_Cards byte-split into 4 parts (Tracks = Index_CardsKim), joined page identical; S4 parked with numbers · — · notes/2026-12 "D2: Index_Cards split"
2026-12-08 15:10 · Scheduled group: pick which calendars show (default main only, synced); desktop trackpad swipe = exactly one day · 🧪 · notes/2026-12 "Scheduled calendars + one day per trackpad swipe"
2026-12-08 15:50 · D2: Index_Extras + Index_Css byte-split into 4 parts each (joined page identical) · — · notes/2026-12 "D2: Index_Extras + Index_Css split"
2026-12-08 16:20 · Maintenance: STATE.md refreshed (untested list 12/7–12/8, next 3, parts map) · — · —
2026-12-08 16:55 · Quick add 🎤: tap, speak, tap = all-day task on the day shown · 🧪 · notes/2026-12 "Quick add mic"
2026-12-08 17:15 · Timer tab: same-name entries per day grouped (×n + total, tap to open) · 🧪 · notes/2026-12 "Timer groups, Toggl-style"
2026-12-08 18:05 · Voice add screen (shortcut / hold ＋ / on open; AI, yellow default, track X, Undo) + quick-add ramble → several tasks via AI · 🧪 · notes/2026-12 "Voice add (watch quick-add, phone step) + ramble split"
2026-12-08 18:45 · Timer tab: today's untracked gaps (>= 15 min) as rows; + names one into an entry (calendar event offered) · 🧪 · notes/2026-12 "Timer: untracked gaps"
2026-12-08 19:25 · Watch app (Wear OS, watch/) + function watch route (pair code → key, add, undo) + Pair a watch in Voice add · 🧪 needs install · notes/2026-12 "Watch app"
2026-12-08 19:50 · Maintenance: STATE.md untested list + next refreshed after the evening run · — · —
2026-12-08 20:05 · Speed: in-window syncs from the live day listener; Reference sync keeps card order (no re-append); apply + calSave split timings in the Speed Log · 🧪 · notes/2026-12 "Evening speed batch"
2026-12-08 20:30 · calSave Speed Log rows: function split find / Google save / copy write · — · EFFICIENCY_HANDOFF "Evening speed batch"
2026-12-08 21:00 · docs/SPARE_USAGE_BACKLOG.md (standing speed + resilience list); D9 CI smoke in 4 parallel jobs + matrix guard; D10 SMOKE_VIEW · ✅ tooling · SPARE_USAGE_BACKLOG
2026-12-08 21:40 · Delete all finished → 10 s Undo (no dialog); Firebase start-up marks on Speed Log rows · 🧪 · notes/2026-12 "Spare-usage batch 1"
2026-12-08 22:10 · D11 smoke pass cache: quick-check skips suites already green on the exact code · ✅ tooling · SPARE_USAGE_BACKLOG D11
2026-12-08 22:20 · Watch app: offline queue of several adds, sent one by one on open · 🧪 needs install · SPARE_USAGE_BACKLOG C5
2026-12-08 22:55 · All day ↻ = whole-app refresh (save, update, reload); C2 fallback drill (20 ops) + static check · 🧪 · notes/2026-12 "Whole-app ↻ + function fallback drill"
2026-12-08 23:40 · D15/D16: 3D focus smoke waits for the edge test's re-read, one retry, prints what a failed tap hit · ✅ tooling · SPARE_USAGE_BACKLOG D15/D16
2026-12-09 00:10 · C1 offline calendar: ticks + new all-day tasks queue on the phone, show at once, sent in order online · 🧪 · notes/2026-12 "C1: offline calendar ticks + new tasks"
2026-12-09 00:40 · C1b offline calendar: moves / renames / deletes (one occurrence) queue too · 🧪 · notes/2026-12 "C1: offline calendar ticks + new tasks"
2026-12-09 01:00 · Load rows: `init` split (days / Reference / rest ms) for B3/B4; D12 parked · — · SPARE_USAGE_BACKLOG
2026-12-09 01:30 · A2 tools/speed-read.mjs; sync rows carry `why` the database didn't answer (A4) · ✅ tooling · SPARE_USAGE_BACKLOG A2 / A4
2026-12-09 02:00 · Tracks: no box until a task is tapped, indents 12 px, bold bigger titles · 🧪 · notes/2026-12 "Tracks: no container, wider indents, bold titles"
2026-12-09 05:00 · Speed Log 20:00–20:28: desktop syncs all via Apps Script, no `why` → likely not signed in; rows now log fb.user + why.nouser · — · SPARE_USAGE_BACKLOG A4
2026-12-09 05:10 · B2 database starts after first frames (not load + 200 ms); B9 return imports ≤ every 5 min · 🧪 · EFFICIENCY_HANDOFF "B2 + B9"
2026-12-09 05:30 · C8 ⬇ Export my data (device copy backup file, no key) in ⚙ Options · 🧪 · SPARE_USAGE_BACKLOG C8
- 2026-12-08 · backlog: P group (dev pipeline first, P1–P13), E far-end group, Tracks spacing queued · docs only · SPARE_USAGE_BACKLOG
- 2026-12-08 · Tracks: cells below back, categories as tinted cells (border only on the active one), title band, ▾/▸ count · 🧪 · notes 2026-12 "Tracks categories as cells"
- 2026-12-08 · dev pipeline: where / start / clock tools, commit hook, docs archive, README slim, feature table + cards, parallel views in quick-check (P1–P11; P6 part, P12 parked) · ✅ tools run · SPARE_USAGE_BACKLOG P
- 2026-12-08 · P13 step 1: src/tracks generates Index_CardsKim (tools/parts.mjs; check / hook / where wired); Tracks number right + count gap · 🧪 · notes "P13 step 1"
- 2026-12-08 · P13 step 2: 13 more parts generated from src/ (~120 files, 2–18 KB) · ✅ check · notes "P13 step 2"
- 2026-12-08 · P13 step 3 (shim + Code.gs from src), P12 unit tests (25 checks, 10 ms), P6 smoke suites from src · ✅ check · notes "P12 fast logic tests"
- 2026-12-08 · backlog run: B2b parallel database start, E1 instant ticks/renames, B8 Speed Log batching, C3 drill, D17 guard, C6/A3/C4 health, init.rest split · 🧪 · notes "Backlog run after the dev pipeline"
- 2026-12-08 · fix: B8 broke save-timing-test (CI only) → guarded timers + test covers batching; quick-check now runs all 17 node tests (~3 s) · ✅
- 2026-12-09 · D14 design tokens: ~1,000 CSS literals → --g-* tokens (radius, gap, font size, urgency, Google palette, dim grey); computed styles identical in 16 views (tools/css-snap.mjs); check.mjs token guard + tools/css-literals.mjs · ✅ no visual change · notes "D14 design tokens"
- 2026-12-09 · Tracks always-open line: lists with no open task get an empty task line under the title (render-only until typed) · 🧪 · notes "Tracks always-open line"
- 2026-12-09 · dev speed: D18 test setup self-heals (harness finds Chromium, start.mjs installs esbuild + FullCalendar), D16 flake cause fixed (tap hit the sticky header), D19 quick-check --visual · ✅ · notes "Dev speed B / A / E"
- 2026-12-09 · D20 dead CSS (tools/css-coverage.mjs, 50 rules) + D21 Tracks CSS one block on --g-trk-* tokens; CSS 464.3 → 457.8 KB · ✅ no visual change (20 views) · notes "D20 dead CSS" / "D21 Tracks CSS"
- 2026-12-09 · Focus tab: date header like earlier days, Goals for Today = underlined subtitle, earlier-day checkbox taps fixed (pointer-events) · 🧪 · notes "Focus tab day header + earlier-day ticks"
- 2026-12-09 · B5 / E2 / unseen CSS measured: none worth building now (no function-path calSave rows; lazy parts ≈ 25–50 ms at 4× CPU; 146 KB unseen CSS = no measurable open time); tools/startup-profile.mjs · ✅ docs only · notes "B5 / E2 / unseen-CSS check"
- 2026-12-09 · dev speed F/G/H: --visual base cache (re-run 8 → 1.7 min), css-snap 4 views at a time (3 → 1.1 min), quick-check smoke job pool (full 8 → 4.8 min) · ✅ · notes "Dev speed F / G / H"
- 2026-12-09 · one main view: decisions saved (tabs move into the task log, Weather / Day Review out, Dailies → a Track, old view hidden then deleted) · 📋 planned · notes "One main view"
- 2026-12-09 · one main view built (steps 1–6): task log tab bar swipes; 🌴 Fun / 🔴 Urgent / 📁 Ref move-in tabs; Dailies → one Track; Weather + Day Review off; old toolbar ↻ only; app locked to the main view (?old = old view) · 🧪 · notes "One main view: built" (removal list A–K)
- 2026-12-09 · CLAUDE.md "task log" → "tabs" rename: still blocked (CLAUDE.md is write-denied in cloud sessions); do it by hand · 📋 · notes "One main view: built"
- 2026-12-09 · Tracks: text .84 → .92, subtask fold ▾/▸ at the line's right (left of ↑), title band off, white titles (dark) · 🧪 · notes "One main view: built"
- 2026-12-09 · Tracks ＋ = new task at the top of the list (under the title) · 🧪 · notes "One main view: built"
- 2026-12-10 · Tracks hold + drag sideways = indent / outdent (Keep-style: sideways keeps the line in place; typing line drags too; drop line at the 12 px Tracks indent) · 🧪 · notes "One main view: built"
- 2026-12-10 · dev speed A–C: INDEX gesture words; calendar smoke shards tried + reverted (state deps, 2-CPU flakes; sleeps are the cost); 19 generic src parts renamed (byte-identical) · ✅ · OPTIMIZATION_PLAN §5
- 2026-12-10 · faster checks: smoke fixed sleeps → settle (idle wait + fake-clock fast-forward in calendar); calendar 216/247 → 126/152 s, main 68/70 → 54/54 s (desktop/phone) · ✅ · OPTIMIZATION_PLAN §5
- 2026-12-10 · faster checks round 2: fast-forward window fix, holds fixed, settle in the other 12 suites (+ fetch/IDB tracking); calendar 97/124 s, rest 199 → 177 s; app gap noted: Today untick doesn't repaint the plan row by itself · ✅ · OPTIMIZATION_PLAN §5
- 2026-12-10 · faster checks round 3: plan rows follow outside ticks (app fix 🧪); fast clock in main + 12 suites (main 54 → 31 s, rest 177 → ~75 s); calendar phone profiled (real work left) · 🧪 · OPTIMIZATION_PLAN §5
- 2026-12-11 · Tracks: colored outline per track, no task card borders (one tapped box), plain-task heads → titles (Career number), tap number = move track, checkbox menu Indent + smaller urgency, subtask boxes aligned · 🧪 · notes "Tracks outlines + number moves the track"
- 2026-12-11 · Tracks default outline soft white (was gray), active list whiter · 🧪 · notes "Tracks outlines + number moves the track"
- 2026-12-11 · Tracks: tap title = outline color, no tint inside tracks, new task under a title not indented · 🧪 · notes "Tracks outlines + number moves the track"
- 2026-12-11 · calendar Saved / Added / error messages = floating pill bottom-right (no top strip pushing things down) · 🧪 · notes "Calendar messages float bottom-right"
- 2026-12-11 · Prev: Later · Today · Earlier all newest-on-top, jump to Today, lit drop day while dragging · 🧪 · notes "Prev: one direction + lit drop day"
- 2026-12-11 · Today button white on today / gray otherwise + ±N day cell; timeline label gap; Tracks open tasks whiter, done gray · 🧪 · notes "Today button state + day offset…"
- 2026-12-11 · Focus top day: no box, white Today tag, "Fri, Dec 11" headers; top-left date "Dec 11, 2026 Fri" · 🧪 · notes "Focus top day uniform + date commas"
- 2026-12-11 · Fun tab minimal: New things + Fun header removed, day stamp "12/9 Wed" · 🧪 · notes "Fun tab minimal"
- 2026-12-11 · Timer: Toggl-style details card on tap (running or done; edit title / time / length, ■ Stop / ▶ Continue) + compact Timer tab blocks (small ✓ / ▶, item text = time size, split block underlined) · 🧪 · notes "Timer details card + compact blocks"
- 2026-12-11 · Timer lane: boxes 38 → 52 px, only events overlapping a timer entry move right (rest of the day full width) · 🧪 · notes "Timer lane: wider boxes…"
- 2026-12-11 · Focus: today's Goals for Today same size as earlier days · 🧪 · notes "Focus top day uniform + date commas"
- 2026-12-11 · Timer blocks = one entry: one lane box + one Timer tab line (tap = parts with their own times; block card on the calendar) · 🧪 · notes "Timer blocks = one entry"
- 2026-12-11 · Focus: day headers + Goals for Today at task text size · 🧪 · notes "Focus top day uniform + date commas"
- 2026-12-11 · Tracks: Tab / Shift+Tab carry subtasks; plain lines with subtasks fold · 🧪 · notes "Tracks outlines + number moves the track"
- 2026-12-11 · Timer lane boxes 52 → 104 px ("double that size") · 🧪 · notes "Timer lane: wider boxes…"
- 2026-12-11 · Bulk ↑ from Tracks / Focus: taps in a row = one Undo group, saved as one server call + one database write (calPanelCreateMany) · 🧪 · notes "Bulk ↑ batched"
- 2026-12-11 · ↑ from Tracks / Focus saves on the tap (Undo deletes it), lone tap at once, taps within 1 s batched · 🧪 · notes "Bulk ↑ batched"
- 2026-12-11 · Tracks: one outline per track again (folded lines / untitled sections no longer split it) · 🧪 · notes "Tracks outlines + number moves the track"
- 2026-12-12 · Tracks ↻ tasks: tap ↻ / hold → Uncheck all unticks a routine + subtasks; pasted ↻ groups come folded (Dailies stretches / PT) · 🧪 · notes "Dailies routines: ↻ uncheck all"
- 2026-12-12 · ＋ = mic (tap listen / again save), ➤ send + ✕ pop out beside it only while listening, see-through ＋ and ⏱ same size + lined up, task log tabs clipped inside the box · 🧪 · notes "＋ = mic with a send beside it…"
- 2026-12-12 · Open cover hides the 📅 panel too (it showed through: slide-in → dock → full on open) · 🧪 · notes "Open cover leaked the calendar panel"
- 2026-12-12 · Tracks: title ▾ folds the track in place (no longer sends it to a cell); titles inside a track fold · 🧪 · notes "Tracks ▾ folds in place"
- 2026-12-12 · Tracks: drag a track's number to move the whole track · 🧪 · notes "Drag a track by its number"
- 2026-12-12 · Bigger checkboxes in Tracks (17 px, 21 px indent, press area) + on calendar events (16/18 px) · 🧪 · README
- 2026-12-12 · Event checkboxes 17 px everywhere (short phone cards too) + subject fill 60 % · 🧪 · README
- 2026-12-12 · Big calendar Today / all-day list boxes 17 px (were 1.05em) · 🧪 · README
- 2026-12-12 · One checkbox look for events + Tracks: 1.5 px outline, 80 % subject fill · 🧪 · README
- 2026-12-13 · Event checkbox menu: ▶ Start timer / ➕ Add to timer replace Copy to Blocks; big colored 📥 Backlog + 🗑 Delete · 🧪 · notes "Event checkbox menu buttons"
- 2026-12-13 · ＋ / ⏱ round 2: both 40 px, ⏱ inside the border (＋ moves up to it), mic icon, soft red while listening, no ✕, ➤ slides out left in the same shape · 🧪 · notes "＋ mic / ⏱ round 2"
- 2026-12-13 · Timer block parts in columns (Timer tab + block card, column-major) · 🧪 · README
- 2026-12-13 · Calendar-linked task badge: date only, 📅 dropped · 🧪 · README
- 2026-12-13 · Timeline: event boxes text-sized (1.1em) + centered on the title; right-after link = straight 3 px bar with a border · 🧪 · README
- 2026-12-13 · Event checkbox menu buttons: sized to text, no emojis, one row · 🧪 · notes "Event checkbox menu buttons"
- 2026-12-13 · mic ➤ slide-out faster (.25 → .12 s) · 🧪 · notes "＋ mic / ⏱ round 2"
- 2026-12-13 · Event checkbox menu fitted to its contents + time estimates behind one ⏱ button · 🧪 · notes "Event checkbox menu buttons"
- 2026-12-13 · Timer tab: names wrap, days spaced, ▾ Earlier / ▴ Roll up button (rolled by default), smaller on phone · 🧪 · notes "Timer tab compact"
- 2026-12-13 · Quick add ✂: split comma text into separate all-day tasks · 🧪 · notes "Quick add ✂ split at commas"
- 2026-12-13 · Quick add ✂ always shown (dim until a comma) · 🧪 · notes "Quick add ✂ split at commas"
- 2026-12-13 · Tracks: text hold = native copy/paste; task menu + drag on the checkbox; Backspace at text start = title line · 🧪 · notes "Tracks text = copy, menu on checkbox"
- 2026-12-13 · ✂ moved from the calendar quick add to the Timer box (comma text → a block, one item each) · 🧪 · notes "Quick add ✂ split at commas"
- 2026-12-13 · Timer roll-up: today stays out of ▾ Earlier, sits in a bottom-half box · 🧪 · notes "Timer tab compact"
- 2026-12-13 · Timer ⚙ settings (lane + Untracked switches), Untracked Off by default + ✕ hide, current block always on top · 🧪 · notes "Timer tab compact"
- 2026-12-13 · Timer: running block = top box with the whole comma text + its items under it · 🧪 · notes "Quick add ✂ split at commas"
- 2026-12-13 · Timer top box: smaller text, ■ top left, no ✓ in the top row · 🧪 · notes "Quick add ✂ split at commas"
- 2026-12-13 · Timer roll-up button words: ▾ Show past days (n) / ▴ Hide past days · 🧪 · notes "Timer tab compact"
- 2026-12-13 · Timer: draggable line between active and history, titles full width (times under), top-left aligned, fewer part columns, brighter ✂ · 🧪 · notes "Timer tab compact"
- 2026-12-13 · Tracks: format menu back on text hold, bigger underlined titles, hanging indent + gaps for dense lists; Scheduled ⚙ lists every calendar in a scrolling box · 🧪 · notes "Tracks format menu back + dense lists"
- 2026-12-13 · Quick add: no keyboard after mic / ➤ send, 🎤 ➤ ✕ smaller · 🧪 · README "Mic send keeps the keyboard closed"
- 2026-12-13 · Tracks tighter cells + Tracks Inbox `rename:` rows · 🧪 · notes "Tracks format menu back + dense lists"
- 2026-12-13 · Tracks: fold arrow left, ↻ ringed at the end, drag bottom cells to reorder tracks · 🧪 · notes "Tracks format menu back + dense lists"
- 2026-12-13 · ✓🎤 Just did button (left of ＋): dictate → Timer entry done now, optional "for 10 minutes" · 🧪 · notes "Just did button"
- 2026-12-13 · Watch an event: crosshair in the event menu → countdown pill under the now line · 🧪 · notes "Watch an event countdown"
- 2026-12-13 · Faster PWA open: libs + font early, no docked build first, smarter reveal, font cached · 🧪 · notes "Faster open from the home screen"
- 2026-12-13 · Tracks: subtask ▾ between checkbox and text, ↻ smaller grey round button with a gap · 🧪 · notes "Tracks format menu back + dense lists"
- 2026-12-13 · Faster PWA open round 2: old view not laid out, one calendar build, quick reveal + now-line fix, Next Steps drawn when shown, Speed Log shown · 🧪 · notes "Faster open, round 2"
- 2026-12-13 · Tracks ↻ button smaller/greyer/further, no title underline under it · 🧪 · notes "Tracks format menu back + dense lists"
- 2026-12-13 · Tracks ↻ button: more contrast, rounded square · 🧪 · notes "Tracks format menu back + dense lists"
- 2026-12-13 · Timer Up next: ⏭ queues a comma list (Timer box, event card, event menu), listed above the line until ▶ / ✕; divider grip hidden · 🧪 · notes "Timer tab compact"
- 2026-12-13 · Tracks bottom cells smaller (text, count, padding, narrower cells) · 🧪 · notes "Tracks format menu back + dense lists"
- 2026-12-13 · Faster updates: PWA auto-update at a safe moment, Pages publish in parallel + stuck-publish retries · 🧪 · notes "Faster updates after a change"
- 2026-12-13 · Timer ✂ = into Up next (title + parts listed), ⏭ dropped; divider thin, whiter, square ends · 🧪 · notes "Timer tab compact"
- 2026-12-13 · Watch countdown: subtle gray text instead of the red pill · 🧪 · notes "Watch an event countdown"
