# Current state (one screen; updated 2026-12-08 evening in maintenance)

Gaunt = PWA on GitHub Pages (main app) over Firestore + Cloud Function `cal`; Apps Script /dev = emergency backup + fallback, imports, Sheet mirror. Older STATE → `docs/notes/2026-12.md` "STATE.md before the D4 diet".

**Start: `node tools/start.mjs`** (this file + last log lines + top backlog + git + CI in one call; turns on the commit hook). Find code: `node tools/where.mjs <word>`.

**Sessions don't edit this file.** Append one line to `docs/state/log.md` instead (no merge conflicts). This file changes only in maintenance batches.

## Focus
1. Main calendar UI fixes, friction-first ("Gaunt friction: …" → New Tasks, batches, daily-slowdown first). All Calendar UI rows in New Tasks were built by 12/8.
2. Then the timer (Toggl-style, main calendar). Watch quick-add parked behind calendar.

## Untested (🧪, newest first — phone test → ✅ or friction line)
1. ⌚ Watch app "Gaunt Add" + Pair a watch (install from the "Build watch app" run's APK artifact) (12/8)
2. Timer tab: untracked gaps (+ names one), same-name groups ×n (12/8)
3. Voice add screen (long-press app icon → Voice add / hold ＋ / on open; track X; Undo) (12/8)
4. Quick add 🎤 (one task) + ramble → several tasks via AI (12/8)
5. Scheduled ⚙: pick calendars (default main only); desktop trackpad swipe = 1 day (12/8)
6. Tracks: one container, tapped task + subtasks boxed (12/8)
7. All day box: outside timed events under Scheduled; Today button right of ↻ (12/8)
8. S3 faster calendar saves (function) · S2 Send to a day in the PWA (12/8)
9. Event list view; Tracks back to simple; 3D edge flip; Prev Upcoming + drag (12/8)
10. Focus "Goals for Today"; Tracks caret fix; Timer edit card / comma blocks (12/7–12/8)

Older 🧪 (≤ 12/7) count as working unless reported (`docs/archive/README_ARCHIVE.md`).

## Next 3
- A. Phone test of the list above → friction lines.
- B. S5: re-read Speed Log on/after 12/13 — `calSave` should drop from 2.5–3.7 s (S3).
- C. Watch: Tile + complication, "track X" on the watch — after the app is installed and used.

## Where things are
- Find anything: `docs/INDEX.md` (generated). Plan: `docs/OPTIMIZATION_PLAN.md`. Rules: `docs/RULES.md`.
- Parts (byte-split, join = Index.html line order): Css ×4 · LateCss ×5 · Main ×8 · Cards ×4 (Tracks = `Index_CardsKim`) · Extras ×4 (timer = `Index_ExtrasTimer`) · Calendar ×7 · Layout.
- Pre-push `node tools/quick-check.mjs`; cloud sessions `SMOKE_CHROME=/usr/bin/google-chrome`; never `npm install --no-save`.
