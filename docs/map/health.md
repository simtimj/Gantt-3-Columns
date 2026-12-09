# Weekly health check (A3 / C4, 2026-12-08) — Mondays, ~2 min

`node tools/start.mjs` reminds on Mondays. Read-only; one line in docs/state/log.md at the end
("health: … ✅" or what's off). Sheet = New Gantt Sheet `1D9aR_pJgddDdO5PD66IBlsDIIT_VbFKYfjvwccR08AE`.

1. **Speed Log** (Sheets connector, `Speed Log!A200:F320` → save JSON → `node tools/speed-read.mjs file`):
   - `answered by Apps Script` should be low on signed-in devices; `why` = nouser → that device needs sign-in.
   - any `mirror` rows = the Sheet backup failed for those areas (C6) → open Apps Script log / Store.mirror.
   - calSave p50 (S5) and load `screen` / `fb.ready` vs last week.
2. **Backup tab** (C4): row count vs last week (`get_spreadsheet` fields `sheets.properties.gridProperties.rowCount`) and the
   newest 10 rows (`Backup!A…`): many new "newest wins" / "older edit lost" rows = two devices fighting → tell Julius.
3. **CI / deploys**: `gh run list -L 10` — all green; a red Deploy = /dev not updated.
4. Write the log line; don't fix in the same pass unless it's a one-liner (new session for real fixes).
