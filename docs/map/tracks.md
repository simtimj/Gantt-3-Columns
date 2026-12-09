# Tracks (= Keep In Mind, KIM) — `where tracks`

- **What**: lists (title + task lines with levels) in the task log's Tracks tab and the Notes column's Tracks pane. One contenteditable `.kim-editor` inside `#kimScroll`; saved as cell HTML (Firestore area `kim`).
- **Code**: `src/tracks/` (12 small files, 2–10 KB; they generate Index_CardsKim.html — edit src, run `node tools/parts.mjs`; hook + quick-check do it too) (03-paint-groups = paintGroups = per-list boxes / ＋ / count overlay; chip cells `KC_CHIPS`; tapped-task box `.kim-tcell`); Index_Cards.html (titles, folds `toggleTitleFold`, counts `data-tlv`); CSS at the end of Index_LateCssBatch.html (latest rules win, `#kimScroll#kimScroll…` to beat older `!important`).
- **Render-only marks** (never saved, stripped by cardCleanHtml): `data-kchiphid`, `data-render-kd` (Completed header), `data-kdhid`, `data-tlon/tlv/tlok`, overlays `.kg-*` and `.kim-tcell`.
- **State (12/8 21:40)**: closed lists = cells below (newest first, hold = color `data-tbc`); each list a tinted `.kg-box`, border only on the list with the caret (`.kg-on`, set in fwKimCellPaint); title band; count ▾ / ▸.
- **Tests**: smoke main ("Keep In Mind section", chip block ~l.132–230), calendar (`cp-kimv` level indents).
- **Gotchas**: positioned overlays paint over text → keep tints faint; boxes need `paintGroups` rerun after layout changes (`kimRepaintGroups`); the half view and full calendar hide `.kg-box` with stronger selectors (`#calPanel .cp-kimv`, `#journalPane[data-ctab=focus]`); Julius's choices changed 4× on 12/8 — read the newest notes section first.
