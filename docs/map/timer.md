# Timer (task log Timer tab) — `where timer`

- **What**: Toggl-style stopwatch list; same-name entries in a day grouped (`.cp-tm-grp` ×n); untracked gaps as dim rows (`todayGaps`, `gapGuess`, `gapFill` names one); edit card.
- **Code**: Index_ExtrasTimer.html (`tmOpen`, gaps), Timer.gs (Timer Log tab, Apps Script side), CSS end of LateCssBatch.
- **Data**: Firestore area `timer`.
- **Tests**: smoke calendar timer checks.
- **Gotchas**: blur the gap name box on save or the redraw is blocked.
