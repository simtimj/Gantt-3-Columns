# All day box (full calendar, left column) — `where all-day-box`

- **What**: per-day list of all-day tasks + Scheduled group (timed events from picked calendars) with ↻ (whole-app refresh `fwAppRefresh`), Today button, quick add (＋, 🎤 mic, ramble → AI).
- **Code**: Index_CalFull.html (`fadRender`, `fadCalOn` / `fadCalsMenu` calendars picker = kv `fadCals`, `fadDeleteUndo`, mic `micStart` / `micEnd` / `micMany`); drag in Index_CalPlan.html (`adDropHalf`); CSS Index_LateCssCal.html + end of LateCssBatch.
- **Data**: events from the FullCalendar instance (device copy of ganttCal months); stand-ins `schCopy` / `sched` tags mark timed copies of all-day tasks; `cp-fatm` = outside timed events.
- **Tests**: smoke calendar (Today button, `.cp-fatm`, Scheduled count, delete Undo).
- **Gotchas**: `cardOf` in tests must skip box rows (`.cp-fadb`); Delete all is hide-now + 10 s Undo via fwUndo, real delete after.
