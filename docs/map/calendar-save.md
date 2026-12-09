# Calendar saves + pickup — `where calendar-save`

- **Path**: UI edit → shim `fnRun` → Cloud Function `cal` (functions/cal-core.mjs: Google Calendar API + Firestore copy `ganttCal/<yyyy-MM>`) → fallback Apps Script (Code.gs) if the function fails. Offline: queued (`calQ*` in tools/pwa/shim.js.txt, ops done/create/move/delete/title), overlaid on screen, flushed online in order.
- **Pickup**: `calPullTick` every minute pulls outside edits into the copy.
- **Timing**: Speed Log `calSave` rows (`sendSaveMs`: tok / fn / net / find / gup / copy); S3 (12/8) = only touched months, parallel Google update + copy lookup. Re-measure on/after 12/13 (S5).
- **Tests**: functions-test.mjs, smoke pwa-cal, pwa-d2 (function-down drill: every op has a fallback), calcache. check.mjs: every FN_NAMES op needs a Code.gs function.
- **Gotchas**: queued ops must be in NAMES or they're not routed; set `fromDb` so the queue replay doesn't call calSyncNow.
