# Current state (one screen; updated 2026-12-08 evening in maintenance)

Gaunt = PWA on GitHub Pages (main app) over Firestore + Cloud Function `cal`; Apps Script /dev = emergency backup + fallback, imports, Sheet mirror. Older STATE → `docs/notes/2026-12.md` "STATE.md before the D4 diet".

**Sessions don't edit this file.** Append one line to `docs/state/log.md` instead (no merge conflicts). This file changes only in maintenance batches.

## Focus
1. Main calendar UI fixes, friction-first ("Gaunt friction: …" → New Tasks, batches, daily-slowdown first). All Calendar UI rows in New Tasks were built by 12/8.
2. Then the timer (Toggl-style, main calendar). Watch quick-add parked behind calendar.

## Untested (🧪, newest first — phone test → ✅ or friction line)
1. Scheduled ⚙: pick calendars (default main only); desktop trackpad swipe = 1 day (12/8)
2. Tracks: one container, tapped task + subtasks boxed (12/8)
3. All day box: outside timed events under Scheduled; Today button right of ↻ (12/8)
4. S3 faster calendar saves (function) · S2 Send to a day in the PWA (12/8)
5. Event list view: ☰ List on comma titles (12/8)
6. Tracks back to simple: plain titles, fold in place (12/8)
7. 3D edge flip while dragging (12/8)
8. Prev: Upcoming days, drag between days, edge scroll; ↻ by the date (12/8)
9. Focus "Goals for Today" + tighter lines; Tracks caret fix (12/8)
10. Timer: edit card, comma-list blocks, ↑ promote Unordered (12/7)

Older 🧪 (≤ 12/7) count as working unless reported (`docs/README_ARCHIVE.md`).

## Next 3
- A. Phone test of the list above → friction lines.
- B. S5: re-read Speed Log on/after 12/13 — `calSave` should drop from 2.5–3.7 s (S3).
- C. Timer next step (focus 2) once friction goes quiet for a week.

## Where things are
- Find anything: `docs/INDEX.md` (generated). Plan: `docs/OPTIMIZATION_PLAN.md`. Rules: `docs/RULES.md`.
- Parts (byte-split, join = Index.html line order): Css ×4 · LateCss ×5 · Main ×8 · Cards ×4 (Tracks = `Index_CardsKim`) · Extras ×4 (timer = `Index_ExtrasTimer`) · Calendar ×7 · Layout.
- Pre-push `node tools/quick-check.mjs`; cloud sessions `SMOKE_CHROME=/usr/bin/google-chrome`; never `npm install --no-save`.
