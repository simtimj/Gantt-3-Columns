# Sync, open, return — `where sync`

- **Open**: PWA paints from the device copy (IndexedDB), then live Firestore listeners (days window, ref, inbox, kim, kv). Firebase starts after first frames (B2, 3 s cap). Load rows: `init` {days, ref, rest}, `fb` {start, sdk, auth, user}.
- **Return**: one `fwResume` queue (jobs 350 ms apart, skip if < 60 s old); imports only when `fwImportsDue` (≥ 5 min).
- **Fallback**: no signed-in user / database timeout → Apps Script sync; rows log `why` (days / ref / inbox / timeout / off / nouser).
- **Code**: Index_Sync.html (apply, Reference attach keeps order), tools/pwa/shim.js.txt (live copy, `forSync`, RUN table), Index_Main.html (load rows), Store.gs (server, `Store.*` only — check.mjs blocks direct Sheet calls).
- **Tests**: smoke pwa, pwa-fb, pwa-days, pwa-ref, resume; store-test, sync-test.
- **Open issue (12/8)**: desktop (w 885) syncs via Apps Script every ~70 s → likely not signed in.
