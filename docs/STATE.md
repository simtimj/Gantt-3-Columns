# Current state (one screen; updated 2026-12-06 in maintenance)

Gaunt = PWA on GitHub Pages (main app) over Firestore + Cloud Function `cal`; Apps Script /dev = emergency backup + fallback, imports, Sheet mirror. Old long STATE → `docs/notes/2026-12.md` "STATE.md before the D4 diet".

**Sessions don't edit this file.** Append one line to `docs/state/log.md` instead (no merge conflicts). This file changes only in maintenance batches.

## Focus
1. Main calendar UI fixes, friction-first ("Gaunt friction: …" → New Tasks, batches, daily-slowdown first).
2. Then the timer (Toggl-style, main calendar). Watch quick-add parked behind calendar.

## Untested (🧪, newest first — phone test → ✅ or friction line)
1. Timer: rename while running, lane On/Off, editable rows (12/6)
2. Speed batch: Reference offline, Backlog send / Done clear on the function, ~1-min calendar pickup — needs functions deploy (12/6)
3. Timer tab in the task log + ▶ Start in the event card + Tracks thread lines (12/6)
4. Stopwatch v1 + Focus pad follows the calendar day (12/6)
5. Tracks chips grid, counts, hold = color; parallel calendar saves (12/6)
6. Title counts plain 3/7; event card half-screen side tab (12/5)
7. Focus / Thinking + Buy tabs in the task log (12/5)
8. Tracks lists as chips, tidy, ↑ column (12/5)
9. Desktop event text like Google Calendar (12/3, Mac look)
10. Non-blocking saves (`evSaving`) + calSave Speed Log rows (12/3)

Older 🧪 (≤ 12/2) count as working unless reported (`docs/README_ARCHIVE.md`).

## Next 3
- A. Calendar friction batch (whatever's in New Tasks → Calendar UI).
- B. Functions deploy + phone test of the 12/6 speed batch; then S5 (re-read Speed Log after a week).
- C. Timer step C: tap an Ember line → name / time + its row.

## Where things are
- Find anything: `docs/INDEX.md` (generated: functions, CSS blocks, smoke suites, words, notes sections). Plan: `docs/OPTIMIZATION_PLAN.md`. Rules: `docs/RULES.md`.
- Pre-push `node tools/quick-check.mjs`; cloud sessions use /usr/bin/google-chrome; never `npm install --no-save`.
