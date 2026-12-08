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
