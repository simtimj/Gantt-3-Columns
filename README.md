# Gaunt (formerly Gantt, Gantt 3 Columns, Focus Workspace; briefly Cairn)

Search aliases: Gantt, Gaunt, Gantt 3 Columns, Focus Workspace. Repo and Sheet keep their old names for now (rename step 2, later).

Google Apps Script web app: a three-column daily workspace — **Today / Tasks**, **Notes** and **Reference** — saved to a Google Sheet. Built mostly from a phone; every push to `main` runs `clasp push`. The /dev link uses that pushed code; the workflow does not update a versioned /exec deployment.

Last updated: 2026-12-08

Data organization: [current owners, IDs and a reversible pilot plan](docs/archive/EFFICIENCY_DATA_MAP.md). Operating guide: [efficiency handoff and resume steps](docs/EFFICIENCY_HANDOFF.md).

**Claude session cost (Nov 21, implemented):** `CLAUDE.md` trimmed 17.4k → 3.3k characters (loaded every session); non-code rules moved verbatim to `docs/RULES.md`, NOTES index dropped (grep instead). New rule: one feature = one session. Also: `docs/archive/CODE_MAP.md` (area → grep word for `Index.html` / `Code.gs`); `To Confirm Open` sheet tab (live filter of open rows, so checks don't read the whole tab); smoke tests now run in Pacific time (the phone calendar checks failed every evening after 4 pm PT).

> Older 🧪 notes moved to [docs/archive/README_ARCHIVE.md](docs/archive/README_ARCHIVE.md): 2026-10-26 → 11-15 + the 11-10 efficiency checkpoint (2026-11-25), and 11-16 → 12-02 (2026-12-06, older than 3 days). Treat them as working unless Julius reports a problem.

## Status key

- ✅ **Working** — in use and confirmed
- 🧪 **To be confirmed** — shipped, waiting for Julius to try it
- 🔧 **To be improved** — works, but has known tweaks wanted
- 📋 **To do** — wanted, not built yet
- 💤 **Shelved** — built, parked for now (code kept)

---

## ✅ Working

- **Bloat cleanup** (confirmed 2026-11-25): removed code for things already gone from the screen (instant-screen picture, old Reference-side Calendar and Inbox panels, unused functions, dead CSS), ~43 KB less page code. Nothing on screen changed.
- **Move to today / tomorrow** (confirmed 2026-11-23): tap an event (docked or big calendar) → **Move to today** (when it isn't today) and **Move to tomorrow** (when it isn't tomorrow). Same start time and length, all-day stays all-day, saved to Google Calendar; done events stay put; repeating = that day only.
- **📅 Calendar: add / edit / delete events (phase 2)** (confirmed 2026-11-08): in the 📅 Calendar panel, **+ New** (or drag on the grid; on the phone hold, then drag) opens a small form: title, All day, start / end. **Save** puts it on your **main calendar** with reminders off. Tap an event → **Edit** (title, times, all-day on / off; the same event is changed, never copied) or **Delete** (asks first). Save is blocked while saving and a retry can't make a second copy; if a save fails the form stays open with your text and a **Retry save** button. **Repeating events and the Events calendar are read-only** (edit those in Google Calendar). Moving / resizing by drag is phase 3.
- **📅 Calendar panel (phase 1)** (confirmed 2026-11-08): a **📅 Calendar** button in the top header (next to ☾) slides a calendar in from the right (on the phone it leaves a thin strip of the page peeking out on the left; tap the strip to close). It shows your Google Calendar (main + Events calendars) in **Day** / **Week** views with **‹ › Today**, timed and all-day events in their own colors (the same softer colors Julius's Google Calendar app shows, matched from a screenshot: Tomato red, Tangerine orange, Banana yellow, Blueberry blue, Graphite grey…; dark or white text picked for readability; 🧪 2026-11-10), Graphite (done) ones grey and struck through, in Google Calendar's font (Google Sans Flex, medium-weight titles, bigger event text on the phone), always in Pacific time. Tap an event for its time, calendar and an **Open in Google Calendar** link. Loading / no events / error + **Retry** messages, ↻ reloads. **✕ Close**, Esc or tapping outside goes back to the Gantt exactly as it was. Nothing is written to the calendar yet. Later phases (editing, daily planning, timer, review) are planned in `docs/NOTES.md` → "Calendar panel (FullCalendar)".

**Layout**
- Three columns: Today / Tasks, Notes, Reference. Columns are resizable (drag the divider), with **Fit** and **Reset sizes** buttons.
- **Cols** menu: show/hide columns, single-pane focus view, and **Split** (two panes stacked, on desktop or Mobile mode; a repeated pane is a read-only mirror).
- Mobile mode with phone-friendly sizes; toolbars stay clear of the phone camera/notch.
- Save status ("Ready") sits on the same line as the buttons without changing toolbar height.
- **Jump to today**: tap the TODAY / TASKS header text (top-bar Today button removed 2026-10-29).
- **↻ Refresh** reloads the whole app at its /exec URL (picks up new deploys and data).
- No double-tap zoom on buttons, menus or the toolbar. Menus/panels close on outside tap or Escape.

**Options panel** (Options button — was "Scale"; the one place for settings)
- Workspace scale (50–200%).
- Padding left/right and top/bottom as separate sliders (0–300%).
- Text font and size.

**Today / Tasks and Notes**
- One row per day; loads 7 days back and 3 ahead, then more weeks as you scroll (lazy week loading). **Today** button jumps to today.
- Rich text editor: `[]` + Space = checkbox, Tab / Shift+Tab = indent/outdent (subtasks), code blocks with ```.
- Right-click / long-press formatting menu: bold, underline, strike, indent, outdent, checkbox, subtask, horizontal rule.
- Each day saves automatically to the sheet.
- Notes **+ Template** inserts the Reference cell titled "Journal Template" into the selected Notes day.

**Next Steps** (active short-term queue)
- Hold a checkbox (or right-click it) → pick 0 red (Urgent) / 1 yellow (Soon) / 2 blue (Can be later) / none, and optionally a due date. (Urgency reads 0 / 1 / 2 since 2026-11-08.)
- Urgent panel at the top of Reference lists every urgent task from every day, grouped 1/2/3, with its subtasks underneath. Tap a task to jump to it in Today. Panel is collapsible.

**Reference**
- Cells with a title line and body; collapse/expand each, or all at once with the **−/+** in Reference Options (top-bar Ref button removed 2026-11-04).
- **+ Cell**, search box, drag handle to reorder (in Original order).
- Sort: Original order, Title A–Z, Last modified.
- Delete asks to confirm; deleted cells go to the **Archive** (restore any time, children come back with them).

## 🧪 To be confirmed (2026-12-06)

- **Tracks caret fixes** (2026-12-08 07:37, 🧪): tapping in Tracks puts the cursor where you tap (no "pick first" tap there); the cursor no longer jumps to the start of a line on every click (the Completed section re-moved the last open line of a list each time); ticking a checkbox doesn't move the cursor next to the box.
- 🧪 **Tracks categories as cells** (2026-12-08 21:40): each list sits in a lightly tinted box with more space between lists; only the list you're in gets a border (in its color if it has one); titles get a full-width band; the count shows ▾ open / ▸ closed and fills its row.
- 🧪 **Tracks cells back** (2026-12-08 21:23): closed lists show as cells below the lists again (the 10:13 "fold in place" undone); top list area stays borderless, bold titles and wider indents kept.
- 🧪 **Tracks back to simple** (2026-12-08): titles are plain text like the task lines (no bold / underline / gray / separator line); blue number on the left and the 3/7 count box stay. No more cells grid — every list shows in place and the title's −/+ folds it; subtask folds, indents and the Completed section unchanged. ＋ Track stays under the lists. (Replaces the cells / chips entries below.)
- **Tracks cells + title fixes + Focus past ticks + drag fix** (2026-12-08, 🧪): every Tracks list keeps its cell; closed = gray, open = lit blue with its number (tap a lit cell = close it); cells no longer take the hold color. Enter right after a title on the phone no longer makes a second copy of the title (which also made a second Completed group) or leaves the cursor behind the checkbox: the copy becomes a task line with the cursor in its text; old saved copies of a title are removed. Focus tab: checkboxes in the earlier days tick the real line in that day's Focus pad (saved there). Calendar: when Google refuses a drag with "Invalid start time", the move retries as a plain time change, then through Apps Script.
- **Tracks friction batch** (2026-12-07, 🧪): **＋ Track** cell at the end of the chip grid (new open list, caret in the title); category titles a bit bigger and bold; chip grid sits at the **bottom** of the box with a divider above it; chips and task log tabs are rounded squares with less margin; colored chips get an even border (no thicker left edge); chips go 2 columns when the box is narrow (no words cut mid-word), max 3; title header spaced out (number · title · count · ＋, bigger ＋); subtask ▾ / ▸ full strength and bigger; task log box lighter gray in dark mode (all tabs). Fixes: Enter at the end of a title starts its first task (it used to copy the title, so the title showed up again on the next line); right-click on a line you're typing in (blinking cursor) opens the browser's own menu (spelling fixes, copy / paste), every editable cell.
- **History column removed** (2026-12-06, 🧪; New Tasks row 48): the leftmost HISTORY / LOG column is gone (title, detail buttons, Timer slot); the screen is Notes + the calendar (half view = one half each). The Done Log → History auto import (Claude groups) is off; the Done Log tab still gets its rows. Day data still saves underneath, so Send to day, Prev and day sync keep working.
- **Focus tab shows earlier days** (2026-12-06, 🧪): in the task log's Focus tab, the day's Focus / Thinking pad stays on top and editable; under it, the 7 days before it, newest first, each day's Focus as a read-only copy (like Prev). Tap a day header to fold it; empty days show one dim line.
- **⚡ Speed: Send to Backlog + Done ▸ Archive / Delete on the Cloud Function** (2026-12-06): both now run on the fast function (~0.3–0.6 s) instead of Apps Script; the calendar copy updates at once. Apps Script still does them if the function can't (fallback). Restore from 🗄 Archived and "send tasks to a day" stay on Apps Script (rare).
- **⚡ Speed: Restore from 🗄 Archived on the Cloud Function** (2026-12-06, 🧪): ↩ on an archived task now runs on the fast function (~0.4 s, was ~1.5 s on Apps Script); same result (back on its day / time as done, out of the list; the list goes when empty). Apps Script still does it if the function isn't deployed yet. Needs: functions deploy.
- **⚡ Speed: faster Google Calendar pickup** (2026-12-06): edits made outside Gaunt (Google Calendar app, Time To Pet) show in about a minute (was up to 5), and right away when you open or return to the app. Calendars the function account can't read still come through the 5-min copy.
- **⚡ Reference cards editable offline** (2026-12-06): card text typed offline is kept on the phone and sent when back online. If the card changed on another device meanwhile, the other device's text stays and yours goes to the Backup tab. Moving / opening / adding / deleting cards still needs a connection. Offline bar now says "… + Reference text …".
- **⏱ Timer tab in the task log** (2026-12-06): Focus · Tracks · Prev · BL · Buy · **Timer** (stopwatch icon). Toggl-style vertical list of stopwatch entries: top = name box + ▶ (or ■ + name + time while one runs), then entries newest first grouped by day (Today / Yesterday / date, day total): name · start–end · duration, ▶ on a finished entry starts it again as a new entry.
- **Tracks thread lines centered** (2026-12-06 13:40, 🧪): subtask lines sit under the middle of the parent checkbox; a subtask that has its own subtasks keeps its line (its ▾ no longer replaces it).
- **Fix: Gboard voice typing stopping early** (2026-12-06 15:20, 🧪): the Focus / Thinking pad (and other editors without sections) was rewriting itself every 180 ms even when idle, which reset the phone keyboard's dictation. Now it stays still unless you type.
- **↑ Promote to Ordered** (2026-12-07, 🧪): in the full calendar's All day box, every Unordered task has a ↑ (same look as Prev / Focus ↑). Tap = moves it to the bottom of Ordered (first if Ordered is empty); taps keep appending in tap order; the Ordered order is untouched. Same order tag as dragging it there (no new storage).
- **Event list view** (2026-12-08, 🧪): hold a calendar event whose title has commas → **☰ List (one item per line)**: the calendar card shows each comma item on its own line, and the event card lists them under the title. Repeating events: set once, every repeat follows. **☰ One line** puts it back. Display only: the Google Calendar title keeps its commas. Synced across devices.
- **Timer blocks from comma lists** (2026-12-07, 🧪): ▶ in the event card on a title with commas ("Dishes, laundry, vacuum") starts a timer block: one item per comma, listed one per line in the Timer tab under the block title + total. Items run one at a time: the first starts, ✓ (Timer tab or the ⏱ control) marks it done and starts the next. Item names are typed in place; Enter on an item adds one right after it, + at the end adds one; an empty new item disappears. ▶ on an item starts it out of order. On the calendar lane a block's boxes stack in one column (done = green edge). No commas = a plain timer as before.
- **Timer edit card** (2026-12-07, 🧪; Toggl Track style): tap a Timer tab row or a timer box on the calendar's left lane → one card: name, duration (big, m:ss / h:mm:ss; also takes `25`, `1h 30m`, `45m`), Start, End, Date · 🗑 Delete · Cancel · Save. Start changes keep the end; end changes keep the start (earlier than start = past midnight); a typed duration moves the end (running entry: moves the start, end = now); a new date moves the whole entry. Replaces edit in place and the lane tap chip. Hold → 🗑 Delete unchanged.
- **Timer: lane boxes + edit in place** (2026-12-06 14:45, 🧪): timer entries on the calendar's left lane are now narrow boxes from start to end (name + time inside), overlapping ones side by side. Timer tab: tap the name → rename right there; tap the start or end time → change just that one (Enter / tap away saves, Esc cancels); hold a row = delete (Undo). The old all-fields editor is gone. Tapping a lane box opens the Timer tab with that row highlighted.
- **Timer: tap a lane line** (2026-12-06 14:20, 🧪): tap a timer line on the calendar's left lane → a small chip with name · start–end · time, and the Timer tab opens on that entry with its editor open (no keyboard). Overlapping entries sit side by side in the lane (it widens 5 px per extra column).
- **Timer: hold → 🗑 Delete** (2026-12-06 22:00, 🧪; was hold = deleted at once, 13:30): hold a Timer tab row, or a timer line on the calendar's left lane, ~½ s → a 🗑 Delete button pops up by it; tap it → deleted (10 s Undo). A tap anywhere else closes it.
- **Timer: tiny entries on the lane** (2026-12-06 22:15, 🧪): very short entries are at least a small tappable box (no label; tap = name · time chip), set beside neighbours instead of on top.
- **Timer: rename while running, lasting lane, one-line history** (2026-12-06 13:30, 🧪): the running name (Timer tab top box and the calendar ■ box) is editable, saved ~0.5 s after typing. Finished entries stay on the calendar's left lane as a bar with name · time (no longer just a faint line). Timer tab: "Calendar lane · On/Off" toggle (per device). History rows = one line (name · start–end · time).
- **Edit / delete a timer entry** (2026-12-06): Timer tab, tap a row → name, Start, End (End earlier than Start = past midnight; running entry: end = now) · Delete (10 s Undo) · Cancel · Save. Edits show on the Ember line too.
- **▶ Start now in the event card** (2026-12-06): orange ▶ first in the card's quick row starts the stopwatch named after the event title (shows on the Ember line and in the Timer tab).
- **Task log tabs smaller** (2026-12-06): 24 → 21 px, smaller icons, 4 px side margin, 3 px gaps.
- **Tracks thread lines + deeper indent** (2026-12-06): subtasks indent 9 px per level (was 6 / +7); Reddit-style thin vertical lines under each parent's checkbox, the nearest parent's line brighter blue, so nesting depth reads at a glance.
- **⏱ Stopwatch on the main calendar** (Toggl-style): ⏱ at the bottom left of the timeline → type what you're doing → ▶ (or Enter) starts a stopwatch counting up; the button becomes ■ + name + time, ■ stops it. Shown as the **Ember line**: a thin lane on the left of the day column (events shift right), a 3 px bar growing down from the start time, a pulsing warm tip, name + elapsed beside it; finished entries stay as a dim line. Saved as block-timer events (Timer Log / day docs), so it syncs across devices; starting it pauses a running Blocks timer and the other way round.
- **Focus follows the calendar day**: switching the half view's calendar to another day (‹ › / swipe) docks that day's Focus / Thinking pad in the bottom-left box (also feeds the full view's Focus tab). Only the Focus pad moves; Dailies / History stay on their day. A day whose week isn't loaded keeps the current pad.

## 🧪 To be confirmed (2026-12-05)
- **Focus tab tidy**: "What do I want to do today" becomes an underlined Title Case title line; tighter task spacing (like Tracks); hold a task's checkbox = + Subtask / ← Outdent / Indent → on top of the menu. Every ↑ (Focus, Prev, new on BL rows) is 18 × 18 with its right edge 3 px from the box.
- 🧪 **⬇ Export my data** (2026-12-08): ⚙ Options (by the calendar search line) → **⬇ Export my data** saves a backup file of what this device holds (days, Reference, Tracks, Focus, timer, queued edits, settings) — never the app key. A safety copy; changes nothing.
- 🧪 **Calendar works offline** (2026-12-08): with no signal, ticking done / not done, adding an all-day task (quick add, 🎤), dragging an event to a new time / day, renaming and deleting (one occurrence) save on the phone at once and show on the calendar; they're sent in order when you're back online (or next time the app opens). Whole repeating series and full edits in the event card still need a connection.
- 🧪 **↻ = refresh the whole app** (2026-12-08): the ↻ by the date in the full calendar's All day header now refreshes everything — saves go out first, a waiting app update is taken, then the app reloads (was: events only).
- 🧪 **Delete all finished → Undo** (2026-12-08): in the All day box's Done menu, 🗑 Delete all now removes them at once with a 10 s **Undo** (no "can't be undone" dialog); the delete is only sent after.
- 🧪 **⌚ Watch quick-add app** (2026-12-08): a small Wear OS app, "Gaunt Add". Open it (assign it to the watch's double-press) → it listens → what you say is added by Gaunt AI (yellow unless you say an urgency) → **Added ✓** + buzz, **Undo** for 5 s, **🎤 Again**. No signal: the words wait and go next time. Setup once: in Gaunt, Voice add → **⌚ Pair a watch** → type the 6-digit code on the watch. Install: GitHub → Actions → "Build watch app" → download **gaunt-watch-apk** → `adb install -r app-debug.apk` over the watch's Wireless debugging.
- 🧪 **Untracked time in the Timer tab** (2026-12-08): today's stretches of 15 min or more with no timer entry show as dim **🕳 Untracked** rows in time order. Tap **+**, name it (a calendar event in that time is offered as the name), ✓ → an entry fills exactly that stretch. A running timer keeps going.
- 🧪 **Voice add** (2026-12-08): long-press the Gaunt app icon → **Voice add**, or hold the ＋ button, or tick "Start here when the app opens" (for a side-key double press). It listens at once and shows your words big. Pause, and Gaunt AI adds it: times and dates it hears, yellow unless you say an urgency. Add "… track Career" at the end to also put it under that Track. Shows **Added ✓** with a short buzz; **Undo** for 5 s; **🎤 Again** for the next one.
- 🧪 **🎤 Ramble → several tasks** (2026-12-08): in the quick-add row, saying several things ("call Bo and wash the car, then laundry") sends it to Gaunt AI, which makes one task each (undated = the day on screen). One task still saves straight away.
- 🧪 **Timer groups (Toggl-style)** (2026-12-08): in the Timer tab, entries with the same name on the same day collapse into one row with a count (×n) and the total; tap it to see the single entries, tap again to close. ▶ starts it again.
- 🧪 **🎤 Say a task** (2026-12-08): 🎤 in the full calendar's quick-add row (All day box): tap, speak (words show in the box), tap again → saved as an all-day task on the day shown. Stops by itself after a pause and saves what it heard. Hidden where the browser has no speech support.
- 🧪 **Scheduled: pick calendars + one day per trackpad swipe** (2026-12-08): tap **Scheduled · n ⚙** in the All day box to tick which calendars' timed events show there (default: main calendar only, so Sleep / nap and the like stay out); synced across devices. On desktop, one trackpad swipe moves exactly one day (the coasting after you lift your fingers no longer jumps 2–3 days).
- 🧪 **Tracks: tapped-task cell, bold titles** (2026-12-08): no boxes at all until you tap a task — then a blue box shows around that task and its subtasks (gone when you leave Tracks). Titles are bold and a bit bigger (a long one ends in … so its count stays on the row); indents 12 px a level (thread lines follow).
- 🧪 **Outside timed events in the All day box + Today button** (2026-12-08): timed events made outside Gaunt (AI, Google Calendar) now also show in the full calendar's All day box under **Scheduled** with their time (tap = card, tick = done). **Today** button right of ↻ in the All day header jumps back to today.
- 🧪 **3D: drag past the 3 days** (2026-12-08): in the full 3D view, drag an event and hold it at the left / right edge of the days (blue glow) → the view flips a day back / ahead (again every ~0.65 s while held); keep dragging and drop it on the new days.
- 🧪 **Prev: Upcoming days + drag between days** (2026-12-08): Prev tab now has Upcoming (today, then the next 6 days, "+ 7 more days" up to 8 weeks, "Fewer") above Earlier (the last 7 days); hold a task and drop it on another day in the list → it moves there. While dragging, holding near the list's top / bottom edge scrolls it. Tab count = unfinished earlier tasks only.
- 🧪 **↻ beside the date** (2026-12-08): reload button right of the date in the full calendar's All day header.
- 🧪 **Focus: Goals for Today** (2026-12-08): today's and later Focus pads get an underlined "Goals for Today" title on top once (stays deleted if removed; an empty pad also gets an empty task under it); task lines in the Focus tab ~half the gap (19 px pitch).
- **Focus / Thinking tab in the task log** (full calendar bottom-left box, left of Tracks, ring + dot icon): the day's Focus / Thinking pad, editable and saving as usual. Each open task gets an ↑ in a narrow right column: tap = all-day on the day on screen (linked, 10 s Undo), hold = pick an hour.
- **Tracks ↑ column** (2026-12-05, 🧪): in the full calendar's Tracks tab, every open task line gets its own ↑ in a narrow right column (like the Focus tab), instead of one ↑ on the line you're typing in. Tap = all-day on the day on screen (linked, 10 s Undo); hold = pick an hour. Title lines and ticked lines get none.
- **Tracks tidy + All day header** (2026-12-05 night, 🧪): numbers only on top-level categories; the count pill (e.g. 2/7) now minimizes an open list even right after typing in it; indents 6 px, then +7 per level; checkbox-to-text gap 4 px; no line above the first shown list; a line always under the task log tabs; subtask ▾ / ▸ bigger; counts and numbers are never underlined. All day box header = the date only, bigger (no "All day n", no +; the input row is always there).
- **Full calendar: no bottom-right buttons, now line always shown** (2026-12-05 night, 🧪): the ◎ ◉ − + row is gone (pinch still zooms). Follow-now is always on: opening or coming back to the app scrolls the now line into view; scrolling by hand still pauses it for 2 min. The quick-add button sits at the bottom right and is a rounded square.
- **Chip titles never cut off + edge bounce** (2026-12-06 09:40, 🧪): Tracks chip titles wrap onto more lines instead of "…". Any pane scroller (Tracks included): scrolling or pulling past the top or bottom gives a small stretch (max 9 px) that springs back, so you know it isn't frozen.
- **Tracks chips: 3-column grid, counts, hold = color** (2026-12-06, 🧪): chips sit in 3 equal columns on any screen (phone or tablet) and grow downward instead of sideways. Each chip shows its list's done/total (e.g. 2/5, green when all done) right after the title text, on the same line (12/6 13:10; was its own column, too tall). Hold a chip = color picker (same swatches / color wheel as the title's 🎨; saved, syncs); the chip gets a colored edge + soft fill. Tap still opens the list.
- **Several calendar saves at once kept** (2026-12-06, 🧪): adding several events or ticking several done in a row no longer loses some of them. The calendar copy's month lists are now edited as Firestore transactions (two saves landing together used to overwrite each other, so the next re-read showed a tick / event as not saved); month edits also run side by side (faster).
- **Tracks: chips at the bottom, numbered lists** (2026-12-05 night, 🧪): chips sit under the open lists, so an opened list appears above them. Open lists show a small blue number (1, 2, 3…) in their order. The count pill (e.g. 0/1) and ＋ look like buttons. Subtask indents are small (4 px, +6 per level).
- **Tracks lists as chips** (2026-12-05): every Tracks list (a title + its lines) that isn't open shows as a small chip above the lists, newest first, several per row. Tap a chip = the list opens (several can be open); the − on an open list's title = back to a chip. The 🎯 Focus block always stays open. Open / closed is per device. On first load all existing lists start as chips; new lists start open.
- **Backspace deletes an emptied Focus task** (2026-12-05): in the Focus / Thinking pad (half calendar, task log tab, Today), erase a task's text, then Backspace at the start removes the line and checkbox; caret goes to the line above. Same as Tracks.
- **Buy tab in the task log** (2026-12-05, rightmost after BL, cart icon): the real **Buy** Reference card (the one the Ref Inbox import writes to), viewable and editable right there; edits save through the card as usual and it goes back to Reference when you switch tabs or close the full calendar. Shows even if the card is collapsed. No ↑ send-to-day per line (buy items aren't events).
- **Task log ▾ removed**: the bottom-left box is always open in the full calendar (no minimize).
- **Tracks checkbox hold → 📌 Today**: hold an open task's checkbox in Tracks = its menu with 📌 Today first (today's all-day row, line stays linked, 10 s Undo). No Big Three / Waiting list in the Tracks menu. Holding a task's text (even the one you're typing in) = the task menu (Indent, 🎨 Urgency / subject, Edit text…).
- **Tracks indent on the phone**: hold a task's text → → Indent / ← Outdent (its subtasks move with it). Tab / Shift+Tab on a keyboard.
- **Title counts (all sections)**: plain 3/7, no box, at the text size; folded = + 3/7; green when all done. Tracks rows: title · count · ＋; checkboxes 15 px; subtask folds = a bare ▾ / ▸; a title you clear to rename no longer squashes to a thin line.
- **Task log tabs**: ✦ tab gone, plain Prev / BL labels (no counts), Tracks tab = drawn vertical train-tracks icon; one aligned row, the open tab filled blue.
- **Full calendar timeline in a cell**: same border / 10 px radius as the left boxes, 2 px aligned top / right / bottom.
- **Event card**: long titles show in full (title field grows). Phone / touch: a compact side tab from the left, half the screen wide, as tall as its content, swipe left to close; quick row = Today · Tmrw · ✓ · color dot (opens a grid); repeating events show ↻ by the title; ✦ and the zoom buttons hide while it's open.

## 🧪 To be confirmed (2026-12-03)
- **Prev ↑ button** (12/4): every open task in the task log's Prev tab has a small ↑ at the line's end; one tap sends it all-day to the day on screen (10 s Undo). The 2-tap cell send and hold-drag still work.
- **Trackpad back in 3D** (desktop): in the full-screen 3-day view, a sideways scroll left on day 1 (or the hour labels) steps back like the phone slide; elsewhere it changes days.
- **Event colors a bit darker, text always white**: fills ~8 % darker in light mode / 16 % in dark (bright yellow / orange 12 % more) so the white text reads better.
- **Instant grey on tick**: ticking an event box turns it Graphite right away (was waiting for the save + re-read).
- **Desktop event text 14.5 px** (timeline + full-screen All day box; Prev / Tracks / Backlog unchanged).
- **Task log tabs**: opening Tracks no longer leaves Prev lit; bigger Tracks icon, same button size.
- **Backspace deletes an emptied Tracks card**: clear a card's text, Backspace once more at the start → the card goes and the caret jumps to the end of the card above.
- **Tracks titles on the phone**: the fold pill (− 9/10 ✓) is smaller and sits at the row's right end, so the title keeps the width; the ＋ sits between the title and the pill, never on the count.
- **Plan drops don't lock the calendar**: dropping a Plan row on the calendar only locks that row (and its event) while it saves; everything else stays usable. All-day reorder was already instant.
- **Tracks tighter**: side margins cut to 1–2 px, the ＋ gap 20 px, the send button narrower; folded (+) titles keep their text beside the checkbox instead of dropping under it.
- **Tracks send button points up** (↑, was ➜), also in the hold menu.
- **Event checkbox hold → Tomorrow**: hold an event's checkbox, tap **→ Tomorrow** (top of the menu); moves it to tomorrow at the same time, no lock on the rest of the calendar.
- **Subject color collapsed**: the hold menu shows one line "Subject: <pick> ▸"; tap it to open the colors, picking one folds it again.
- **Tracks indent smaller** (🧪 12/4): first-level lines under a title sit 6 px in, then 12 px per level (was 14 / 24; Tracks only, both calendars; other editors unchanged).
- **Hour numbers tighter** (🧪 12/4): less empty space left and right of 9 am, 10 am… (label column 22 → 19 px, both calendars).
- **Tracks titles underlined** (🧪 12/4): every track title (Weekend, Keep In Mind…) has an underline, both calendars + Focus pane.
- **Tighter calendar edges**: half calendar hour labels closer to the left, one clean full-height line on their left (the old rounded rail scrolled away / broke at the top); full screen: left boxes 3 px from the edge, timeline events run to 3 px from the right.
- **Saves never block the calendar**: ticking or moving an event no longer locks every other event until the server answers (only that one event waits); ticks no longer re-read every day on screen, one quiet re-read runs 4 s after the last save (never under an open card, a press or a drag). A tick also drops the picked-up state so the next tap on the box always lands. Average save time goes to the Speed Log (kind calSave).
- **Bigger desktop event text** (Mac / any mouse + trackpad screen 900 px+): calendar event titles a fixed 13.5 px (was shrinking to ~9 px), time 12.5 px, short events no smaller than 11.5–12 px; text always top-left in the card (short cards were centered). Phone unchanged.

## 🔧 To be improved

- Padding: Reference may need its own padding settings later, separate from Today/Notes.

## 📋 To do




- **App cleanup** (wanted 2026-11-08): hide what isn't used, better grouping and sorting of the many panels / tabs (Cal Events: checked 2026-12-01 — the docked calendar already replaced its list in that column; only its header row remains as the calendar's toolbar, so nothing to hide.)
- **Task → calendar pipeline** (wanted 2026-11-08): how Lead Tasks, urgent items and scheduled tasks flow into the calendar and back, without duplicates.

- **Big Three / Biggest Return + living project containers** (planned 2026-11-08; first piece = ★ Big Three strip, see 🧪): one card per project (why, next moves, flat checklist, notes & decisions), a rotating Big Three that links to projects (separate from urgency), and a calendar day with an Unscheduled list on top of the timeline plus an end-of-day review. Design and open questions: `docs/NOTES.md` → "Planning model".

- **📅 Calendar phase 3b–5** (Julius 2026-11-08): touch drag / resize (3b) (Big Three / Stretch / Next Up / Backlog) → timer hand-off → review. Plan in `docs/NOTES.md` → "Calendar panel (FullCalendar)"; one phase at a time, each checked before the next.

- **Pages over time** (Julius 2026-11-07): totals across days, e.g. pages this week / month, maybe per book.
- **✨ New things: suggestions** (Julius 2026-11-07): ideas for new things to try, to think through next (e.g. per-type goals, "try something from the oldest chip" nudge).
- **History checkbox hold** (2026-11-04, moot: History column removed 12/6): holding a History checkbox didn't work on Julius's phone; not reproduced yet (which day unknown).
- **Recurring blocks** (2026-11-04): a section at the bottom holding reusable blocks, so he can mark one as next, e.g. the usual morning block of stretch and coffee.
- **Uniform look** (2026-11-04): come up with a way to make the separate sections look and work the same.
- **Corner resize**: hold where a column line meets a section line and drag, like resizing a desktop window. On hold (2026-11-04): try the new resize pills first. Open question: how it picks the section; the drag direction could decide it (Julius, 2026-11-03).
- **Center Up / Center Down (2026-11-01, Julius: spec saved; phases 1–2 done)**: hourly Weather built (Open-Meteo, to confirm); Center Down contents still to decide. **Make sure you do**: repeating marker ↻ built for daily starters (other repeat rules still to work out). Spec: `docs/NOTES.md` → "Center Up / Down + planning pause".
- **Auto-reshuffle, Motion/Reclaim-style (Julius, 2026-10-28)**: ✅ step 1 task fields (duration above) · step 2 `Code.gs` reads today's calendar and finds free gaps, skipping the Chill and Repeat Tasks calendars · step 3 scheduler sorts by deadline + priority and puts each task in the first gap it fits · step 4 **Reshuffle** button that reruns it (auto-run later). Keep a manual mode too: set the parameters together with Claude in conversation. Target: Fri Nov 6.
- **Calendar column, like Google Calendar** (Julius, 2026-10-28): a full calendar view as its own column (or swipe in from the right / a button that swaps it in for Reference), so while scheduling with Claude he can see the day at a glance on phone, tablet and computer. Details to settle: day vs 3-day vs week view, read-only first or drag tasks onto it.
- **Hold anywhere on a card to move it (2026-10-27)**: hold and grab a card (not just its checkbox) to drag it; a plain tap on the card still goes into the text for editing, selecting, highlighting
- **Idea: built-in time tracking → plan vs actual (2026-10-27)** (step 1 = Block timer MVP, 2026-11-05): own timekeeping in the app (Toggl-style); send it to Claude to compare the plan with what actually happened, for a more detailed look at habits and pitfalls (could feed the nightly wrap-up)
- **Mirrored tasks (Today ↔ Reference)**: send a carry-over to Today but keep it tracked in its Reference area (e.g. CDCR under State / IT Associate); one linked task in both places, so checking it off in Today also checks it in Reference. Approach to work out (shared task id, show it in both, one source of truth)

- Hide the "created by a Google Apps Script user" banner — only if the Exercise Tracker's wrapper experiment works out (it's shelved there for being slow).

---

## 💤 Shelved

- **Blocks → today's calendar** (2026-11-04, Julius picked): an arrow on a block sends it to today's calendar as **one event per block**, named after the block, with its tasks in the description. Skip a block that's already on the calendar. **Shelved 2026-12-01**: Blocks has been hidden since 11/12 (the Timer slot took its place), so there's nowhere for the arrow; revisit with the Timer / Blocks work.
- **Speed: instant screen** (confirmed 2026-11-21 → removed 2026-11-25, bloat cleanup): the read-only "Syncing… · saved N min ago" picture of the last screen. The installed app already opens straight from the data saved on the phone, so the picture only helped the /dev backup page and cost a page copy after every sync. The early data request stays.
- **Cal Events 4-box view** (2026-11-05 → removed 2026-11-11, Julius: "not gonna work right now"). Replaced by the 🕒 day view.
- **Notes split + Review (hidden 2026-10-31, "for now"):** Notes column has two halves with a drag bar (double-tap = half and half), like Today and Reference. Top = Plan (the Notes cell: Suggested Day + Schedule). Bottom = live **Review** of the day shown in Today: Done n/m, what got focus (done tasks by Morning / Nap gap / Afternoon / Evening), what's at risk (open red/yellow tasks; on a past day everything still open = Slipped) and tomorrow's top 3 (open tasks, red → yellow → blue). Updates as you tick or edit; tap a line to jump to the task. Not saved anywhere.

- **Morning / Afternoon / Evening day sections — removed 2026-10-29** (Julius): the section lines, boxes, + Blocks, done-log placement into the current block and the Options toggle are gone; saved section lines were stripped from every Today cell once (old copies in the Backup tab). Old notes:
  - **Done log in the right block** (2026-10-29): Claude's done lines land in the Morning / Afternoon / Evening block that has already started (2–3:45 pm counts as Morning), never a later one; today's misplaced lines were moved back once.
  - **Blocks in every Today cell**: + Blocks button removed; Morning / Afternoon / Evening are added to every Today cell from today on. There's always an empty line above Morning, gaps between blocks, and an empty line under Evening (outside the box), so nothing's locked in.
  - **+ Blocks button (2026-10-29)**: tap inside any Today day (e.g. tomorrow's empty cell), then press **+ Blocks** in the Today header → that day gets Morning / Afternoon / Evening like today does, with the cursor ready under Morning. Future days keep their gaps and typing lines after that.
  - **Day sections** (2026-10-27): today's Today cell always has Morning / Afternoon / Evening separators (added if missing; existing tasks start under Morning). Each folds with − / + like a title line and covers everything down to the next section. Options toggle to turn off.
  - **Day section boxes** (2026-10-27): each section is its own rounded box like the Suggested Day — Morning bright yellow outline, Afternoon orange, Evening sunset purple, each with a soft matching fill and a colored header line (softer in dark mode). Tell Claude if a shade is off.
  - **Day section spacing** (2026-10-27): the Morning / Afternoon / Evening boxes sit inside the cell with a small margin on both sides (no longer running into the cell edges), and there is always an empty line between sections — a clear gap between the boxes, and room to put something between them. Deleting that line brings it back.
  - **Day section look + typing line** (2026-10-27): every section (Morning / Afternoon / Evening) always ends with an empty line inside it, so there's room at the bottom to tap in and type right away; when you type on it, a new empty line appears below. Afternoon (orange) and Evening (purple) outlines are lighter, and the boxes have no fill — just the cell's own color.
  - **Day section times** (2026-10-27): each section line shows its time frame — Morning 8:30 am – 2 pm, Afternoon 3:45 – 6:30 pm (after the nap), Evening 6:30 – 9:30 pm. Display only; tell Claude to change them.
  - **Day section colors** (2026-10-27): Morning outline + header line now a light, bright midday-sun yellow; Afternoon a brighter, true orange (both brighter in dark mode too). Evening purple unchanged.
- ~~**Calendar panel in Reference**~~ (back 2026-10-29 with checkboxes, see To be confirmed) (built 2026-10-26, removed 2026-10-28 at Julius's request; `CAL_PANEL_ON` in Index.html, server `getCalendarEvents()` kept): between Urgent and Inbox, collapsible. **Today** first (times, what's on now highlighted, past dimmed), then the next 3 days as upcoming. Reads your main calendar and Events straight from Google Calendar, so anything Claude adds (and the dog-walk block later) shows up. ↻ reloads; also refreshes when you come back to the app after 5+ min. Tap an event to open it in Google Calendar.
- **Hidden third column by swipe** (built 2026-10-27, paused same day — broke 2-column mode; `PEEK_ENABLED` in Index.html): with only two columns showing, the third sits just off-screen — swipe (or trackpad-scroll) past the edge to reach it. Starts on the right; pull past the left edge instead and it moves to the left side (remembered). Works from anywhere on the screen

- **Focus** button (hid the top toolbar; Show toolbar brought it back) — button hidden 2026-10-26, code kept. To restore, un-comment the Focus button in `Index.html` and put back `initFocusMode()`'s saved state.

## Keyboard shortcuts (removed from the screen, kept here)

- Right-click or long-press = formatting menu (Shift+right-click = browser menu)
- Enter = new line · ⌘/Ctrl+Enter = new cell
- `[]` + Space = checkbox · Tab / Shift+Tab = indent / outdent
- ⌘/Ctrl+B / U = bold / underline · ⌘/Ctrl+Shift+X = strike task
- ``` + Enter = code block; ``` + Enter on its last line = exit

## Files

- `tracker/` — Time Tracker (separate app, `?app=tracker`): `Core.html` logic, `App.html` UI, `Server.gs` sync to its own sheet, `README.md` handoff. Tests: `tools/tracker-test.mjs` + the tracker part of `tools/smoke.mjs`.
- `Timer.gs` — Block timer: appends timer taps to the Timer Log tab (skips duplicates) and reads them back.
- `Code.gs` — server: serves the page, sets up the sheets, loads/saves days and Reference cells, archive, urgent days, inbox.
- `inbox.js` — Inbox items Claude adds (`CLAUDE_INBOX`).
- `donelog.js` — work done through Claude (`CLAUDE_DONE`), merged into each day's Today cell.
- `Index.html` — the whole client UI (styles + script).
- `appsscript.json` — Apps Script manifest.
- `tools/check.mjs` — syntax check of everything clasp pushes; the deploy runs it first and stops on an error. `tools/smoke.mjs` — loads the page headless with sample data (desktop + phone) and reports page errors. `.mjs` so clasp never pushes them.





- (+ Block / + Task / Activate buttons removed 2026-11-05) 🧪 **Next Block activation (2026-11-04):** Select a `Next Block` or `Next Block 2` title, press **Activate**, confirm retaining nested subtasks (Cancel safely aborts activation), then optionally enter a time range. Blank time produces `Block`; a supplied range produces `Block 9:00–10:30`. Cancelling the time prompt leaves the placeholder unchanged. Clearing subtasks is deferred to avoid accidental deletion during the experimental release.



