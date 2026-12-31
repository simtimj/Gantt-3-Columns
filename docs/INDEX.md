# Code index (generated — do not edit)

Made by `node tools/gen-index.mjs`; `tools/check.mjs` fails when it is stale (rerun it, commit). Grep this file, then read only the
range it points at. Rebase conflict here: take either side and rerun the tool. Sections: Words · Features · Files · Smoke suites · Notes · Functions · CSS blocks.

## Words (Julius's names → code)

| Word | Term | Where (file:first line, count) |
|---|---|---|
| main calendar (docked right-side) | `calMount` | Index_Calendar.html:26 ×2 · Index_ExtrasTimer.html:639 ×4 · Index_LateCssCal.html:29 ×8 · Index_LateCssLayout.html:142 · src/css-late-batch/03-recurring-title.css.txt:53 ×2 · +4 |
|  | `eventContent` | src/cal-view/06-title-fills-the-card.html.txt:111 |
| big / full calendar (pop-out, home) | `cp-full` | Index_LateCss.html:211 · Index_LateCssCal.html:59 ×160 · src/css-late-batch/01-from-index-layout.html.txt:25 ×6 · src/css-late-batch/03-recurring-title.css.txt:46 ×10 · src/css-late-batch/04-app-name.css.txt:18 ×10 · +17 |
|  | `fullStep` | src/cal-full/01-full-screen-calendar.js.txt:60 ×5 · src/cal-view/03-keep-the-device-copy.html.txt:105 |
| 3D view (full screen) | `cp-full3` | Index_LateCssCal.html:165 ×15 · src/css-late-batch/04-app-name.css.txt:56 · src/cal-full/01-full-screen-calendar.js.txt:16 · src/cal-full/02-left-column-calendar-line.js.txt:11 · src/cal-view/03-keep-the-device-copy.html.txt:77 · +3 |
|  | `fullWkSync` | src/cal-full/01-full-screen-calendar.js.txt:8 ×2 · src/cal-view/06-title-fills-the-card.html.txt:166 |
| event card / bottom sheet | `cp-bsheet` | Index_CalCard.html:22 ×6 · src/css-late-batch/05-fun-on-break.css.txt:12 ×2 · src/css-late-batch/06-title-subtasks.css.txt:22 ×9 · src/css-late-batch/07-tracks-sizes.css.txt:10 ×8 · src/css-late-gcal/04-urgency-groups-in-the.css.txt:57 ×5 |
|  | `cp-equick` | Index_CalCard.html:154 ×2 · src/css-late-batch/04-app-name.css.txt:29 · src/css-late-batch/05-fun-on-break.css.txt:9 ×3 · src/css-late-batch/06-title-subtasks.css.txt:54 · src/css-late-batch/07-tracks-sizes.css.txt:17 ×6 · +3 |
| task log (full calendar bottom-left box) | `cp-fadgrip` | Index_LateCssCal.html:68 ×14 · src/css-late-batch/14-one-main-view.css.txt:30 · src/cal-full/01-full-screen-calendar.js.txt:52 ×2 |
|  | `cp-trk` | Index_CalTaskLog.html:17 ×4 · src/css-late-batch/06-title-subtasks.css.txt:67 · src/css-late-batch/10-start-now-in-the.css.txt:8 · src/css-late-batch/14-one-main-view.css.txt:380 |
| Tracks (= Keep In Mind, KIM) | `kimRepaintGroups` | src/tracks/11-new-track-wiring.js.txt:25 · src/css-late-batch/05-fun-on-break.css.txt:73 · src/css-late-batch/06-title-subtasks.css.txt:12 · src/editors/06-remove-the-old-persisted.js.txt:122 |
|  | `cp-kimv` | Index_CalTaskLog.html:58 · Index_LateCss.html:211 · Index_LateCssCal.html:212 ×5 · src/tracks/06-item-menu.js.txt:73 · src/css-late-batch/03-recurring-title.css.txt:18 · +7 |
|  | `kimItemMenu` | — (not found) |
| Focus / Thinking pad | `thought-editor` | Index_CalTaskLog.html:454 · Index_CardsDrag.html:4 ×2 · Index_Extras.html:10 · Index_LateCss.html:168 · src/cards/03-explicit-tag-at-the.js.txt:103 ×2 · +16 |
|  | `focusDock` | Index_CardsPanes.html:399 · src/cal-view/06-title-fills-the-card.html.txt:166 |
| Prev tab | `prevRender` | Index_CalBacklog.html:15 ×2 · Index_CalTaskLog.html:560 ×9 |
|  | `prevAnchor` | — (not found) |
| BL / Backlog | `blSendReqs` | Index_CalBacklog.html:42 ×3 |
|  | `calBacklogSend` | Index_CalBacklog.html:86 ×2 · functions/cal-core.mjs:773 ×2 · src/pwa-shim/02-calendar-copy.js.txt:19 ×2 · src/server/21-send-to-backlog.gs.txt:5 ×3 |
| Buy tab | `buyRender` | Index_CalTaskLog.html:83 ×2 |
| Timer tab / stopwatch | `cp-tmrtab` | Index_CalTaskLog.html:69 ×2 · Index_ExtrasTimer.html:1389 · src/css-late-batch/09-stopwatch-on-the-main.css.txt:28 ×5 · src/css-late-batch/14-one-main-view.css.txt:190 ×2 |
|  | `listPaint` | Index_ExtrasTimer.html:722 ×6 · src/css-late-batch/09-stopwatch-on-the-main.css.txt:26 · src/css-late-batch/14-one-main-view.css.txt:550 |
|  | `Stopwatch` | Index_CalTaskLog.html:85 · Index_ExtrasBlocks.html:516 ×3 · Index_ExtrasTimer.html:2 ×2 · src/css-late-batch/09-stopwatch-on-the-main.css.txt:1 |
| Ember line (timer lane) | `Ember` | Index_ExtrasTimer.html:5 · src/css-late-batch/09-stopwatch-on-the-main.css.txt:1 ×2 |
| All day box / reorder | `adPlace` | Index_CalPlan.html:281 ×3 · Index_Calendar.html:265 ×3 · src/cal-full/03-scheduled-which-calendars.js.txt:89 · src/cal-full/04-today.js.txt:14 ×2 · src/cal-full/06-all-day-tap-quick-add.js.txt:113 |
|  | `cp-adqa` | Index_LateCssCal.html:129 ×2 · src/css-late-batch/14-one-main-view.css.txt:280 · src/cal-full/05-quick-add.js.txt:139 · src/cal-full/06-all-day-tap-quick-add.js.txt:14 |
| Send to day + Undo | `sendDay` | Index_CalBacklog.html:214 ×3 · Index_CalTaskLog.html:235 ×4 |
|  | `undoStart` | Index_CalBacklog.html:173 ×5 · Index_CalCard.html:552 · Index_CalTaskLog.html:257 ×3 · src/cal-full/04-today.js.txt:78 |
| Done group clear / archive | `calClearDone` | functions/cal-core.mjs:809 ×3 · src/cal-full/04-today.js.txt:128 ×4 · src/pwa-shim/02-calendar-copy.js.txt:19 ×2 · src/server/18-clear-the-done-group.gs.txt:8 |
|  | `archiveIntoDay_` | functions/cal-core.mjs:809 · src/server/17-move-to-date-for.gs.txt:161 ×2 · src/server/18-clear-the-done-group.gs.txt:41 |
| event colors (softColor) | `softColor` | Index_CalBacklog.html:58 ×2 · Index_CalCard.html:273 · Index_CalPlan.html:383 · Index_Calendar.html:246 ×2 · src/cal-view/02-sweep-on-app-load.html.txt:90 · +1 |
| calendar zoom | `zoomFit` | src/cal-full/01-full-screen-calendar.js.txt:36 · src/cal-full/02-left-column-calendar-line.js.txt:25 ×2 · src/cal-view/01-zoom-guides.html.txt:27 |
| urgency cell = Next Steps | `Index_NextSteps` | Index.html:387 · src/server/03-save-day-pads.gs.txt:111 |
|  | `data-urg` | Index_CalEvents.html:177 · Index_CalPlan.html:381 ×3 · Index_Css.html:4 · Index_CssMisc.html:117 ×16 · Index_CssRef.html:59 ×5 · +21 |
| reference cell / Reference cards | `refCellAway` | Index_CalTaskLog.html:470 · src/sync/06-structural-lines.js.txt:83 · src/sync/07-newer-app-version-pushed.js.txt:82 · src/reference/03-reference-card-editor-shown.js.txt:3 ×2 |
|  | `refArea` | src/pwa-shim/06-block-timer.js.txt:48 ×2 |
| Gaunt AI (✦ panel) | `fwAiDock` | Index_CalTaskLog.html:72 ×3 · tools/pwa/ai.js.txt:302 |
|  | `aiTabEnsure` | Index_CalTaskLog.html:71 ×2 |
| calendar pickup (1-min pull) | `calPullTick` | functions/index.mjs:128 |
|  | `pullSoon` | src/pwa-shim/02-calendar-copy.js.txt:73 · src/pwa-shim/07-opening-from-the-database.js.txt:103 ×2 |
| Speed Log | `logSpeed` | Store.gs:1325 · src/main/02-narrow-panes-use-sat.js.txt:117 ×4 · src/server/02-speed-plan.gs.txt:101 ×2 |
|  | `calSave` | Index_Calendar.html:172 ×3 · functions/cal-core.mjs:119 · src/pwa-shim/08-offline-calendar-edits.js.txt:95 |
| open save hold / catch-up sync | `fwCatchUpStart` | src/sync/05-runtime-wiring-markers-must.js.txt:76 ×3 |
| imports / mirror / auto archive (Apps Script) | `importsTick` | Store.gs:227 ×2 · src/sync/07-newer-app-version-pushed.js.txt:122 · src/server/01-pwa-api.gs.txt:50 · src/server/02-speed-plan.gs.txt:1 ×6 |
|  | `storeMirror` | Store.gs:14 ×5 |
|  | `archiveTick_` | Store.gs:1331 · src/server/17-move-to-date-for.gs.txt:100 |
| storage layer (Store.*) | `Store.sheetFirst` | Store.gs:217 ×2 · StudyLog.gs:256 ×2 · src/server/02-speed-plan.gs.txt:102 ×2 · src/server/03-save-day-pads.gs.txt:133 · src/server/09-sheet-intake.gs.txt:36 ×3 · +3 |
|  | `STORE_DB_AREAS_` | Store.gs:14 ×3 · src/server/14-raw-range-read.gs.txt:105 |
| PWA shim / build | `refArea` | src/pwa-shim/06-block-timer.js.txt:48 ×2 |
|  | `INDEX_PARTS` | src/server/03-save-day-pads.gs.txt:111 ×2 |
| hold-drag a task line (move / sideways indent) | `holdTarget` | Index_CardsDrag.html:64 ×2 |
|  | `wantLevel` | Index_CardsDrag.html:237 ×3 |
|  | `tc-ghost` | Index_CardsDrag.html:170 ×2 · Index_LateCss.html:170 ×2 |
| hold menus (Tracks item, checkbox, text) | `fwKimHold` | src/tracks/06-item-menu.js.txt:165 · src/editors/08-text-mode-right-click.js.txt:34 ×2 |
|  | `showUrgencyPicker` | src/tracks/06-item-menu.js.txt:66 · src/cards/13-subject-editor-in-options.js.txt:73 · src/cal-view/04-ignore-the-made-up.html.txt:120 ×2 · src/ref-options/03-task-line-plus-the.js.txt:62 · src/ref-options/06-clears-highlight-left-by.js.txt:58 ×2 · +1 |
|  | `showContextMenu` | Index_CardsDrag.html:139 ×2 · src/editors/07-insert-line-above-below.js.txt:158 · src/editors/08-text-mode-right-click.js.txt:47 ×2 |
| indent / outdent | `changeIndent` | src/editors/03-parse-in-an-inert.js.txt:255 ×2 · src/editors/04-title-enter-indent.js.txt:157 · src/editors/07-insert-line-above-below.js.txt:32 · src/ref-options/03-task-line-plus-the.js.txt:58 |
|  | `kimItemIndent` | — (not found) |
| fold (title / subtask ▾▸) | `toggleTitleFold` | src/tracks/08-chips-setup.js.txt:10 · src/cards/11-list-mini-blank-lines.js.txt:154 · src/cards/12-tap-the.js.txt:66 |
|  | `data-tlsub` | Index_LateCss.html:130 · src/tracks/01-load-save.js.txt:178 · src/tracks/03-paint-groups.js.txt:62 ×2 · src/tracks/06-item-menu.js.txt:91 ×3 · src/tracks/09-title-copies.js.txt:6 · +12 |
| hold time (Options slider) | `fwHoldMs` | Index_CalBacklog.html:20 ×4 · Index_CalTaskLog.html:221 ×4 · Index_Calendar.html:70 ×2 · Index_CardsDrag.html:55 ×2 · Index_ExtrasTimer.html:1154 ×2 · +8 |

## Features (where.mjs <feature> for full ranges)

- **tracks** (kim-editor, kimScroll, kim-chip, kim-tcell, kg-box, fwKimChipLayout, fwKimMinimize)
  - Index.html ×1: fwTheme
  - Index_CalTaskLog.html ×7: kimRender kimDetach kimLay kimWatch kimSend
  - Index_CardsDrag.html ×5: editorOf startPoint isKim typing shown
  - Index_CardsPanes.html ×1: end
  - Index_CssRef.html ×11
  - Index_Extras.html ×4: q liveLines add draw
  - Index_ExtrasMisc.html ×1: bar
  - Index_LateCss.html ×5
  - Index_LateCssCal.html ×1
  - Index_LateCssLayout.html ×4
  - Index_Layout.html ×3: kimEd kimShown move
  - tools/pwa/ai.js.txt ×1: vtrackAdd
  - src/tracks/01-load-save.js.txt ×1
  - src/tracks/03-paint-groups.js.txt ×4: boxOf paintGroups kcNumOf
  - src/tracks/05-recurring.js.txt ×1: kimRecurWrap
  - src/tracks/08-chips-setup.js.txt ×3: kcSave
  - src/tracks/10-chips-layout.js.txt ×13: kcLayout kcDropAt fwKimChipMove kcEnd fwKimChipColor fwKimMinimize fwKimChipLayout
  - src/tracks/12-tapped-cell.js.txt ×8: paint soon
  - src/cards/03-explicit-tag-at-the.js.txt ×2: cardEditors refreshCards
  - src/cards/06-title-lines.js.txt ×2: plainBox foldCovered
  - src/cards/10-title-folds.js.txt ×3: plainHead
  - src/cards/11-list-mini-blank-lines.js.txt ×4: kimGuardBreak kimBackspaceCard
  - src/cards/12-tap-the.js.txt ×9: hit __tlFoldAt editorOf
  - src/css-late-batch/01-from-index-layout.html.txt ×1
  - src/css-late-batch/02-history-log-title-left.css.txt ×8
  - src/css-late-batch/03-recurring-title.css.txt ×14
  - src/css-late-batch/04-app-name.css.txt ×4
  - src/css-late-batch/05-fun-on-break.css.txt ×5
  - src/css-late-batch/06-title-subtasks.css.txt ×13
  - src/css-late-batch/07-tracks-sizes.css.txt ×4
  - src/css-late-batch/08-tracks-lists-as-chips.css.txt ×52
  - src/css-late-batch/10-start-now-in-the.css.txt ×15
  - src/css-late-batch/12-promote-in-the-full.css.txt ×30
  - src/css-late-batch/13-tracks-plain-titles.css.txt ×40
  - src/css-late-batch/14-one-main-view.css.txt ×79
  - src/editors/03-parse-in-an-inert.js.txt ×1: handleEditorKey
  - src/editors/04-title-enter-indent.js.txt ×2: titleEnter saveEditorOwner
  - src/editors/07-insert-line-above-below.js.txt ×1: showContextMenu
  - src/editors/10-line-clipboard.html.txt ×2: kim
  - src/sync/03-auto-restore.js.txt ×3: pickMode hitAt
  - src/sync/04-belt-and-braces.js.txt ×1: rootOf
  - src/ref-options/03-task-line-plus-the.js.txt ×2: submit
  - src/ref-options/04-not-in-tracks.js.txt ×2: picked
  - src/ref-options/06-clears-highlight-left-by.js.txt ×1: kimTodayOk
  - src/main/01-script.html.txt ×1: applyTypographySettings
  - src/main/05-prefer-live-loaded-data.js.txt ×1: appendDayRow
  - src/next-steps/01-script.html.txt ×1: ownerKey
  - src/pwa-shim/09-gaunt-ai.js.txt ×1: batch
- **full-calendar** (cp-full, fullStep, openFull, fullWkSync)
  - Index_LateCss.html ×1
  - Index_LateCssCal.html ×160
  - src/css-late-batch/01-from-index-layout.html.txt ×6
  - src/css-late-batch/03-recurring-title.css.txt ×10
  - src/css-late-batch/04-app-name.css.txt ×10
  - src/css-late-batch/05-fun-on-break.css.txt ×9
  - src/css-late-batch/06-title-subtasks.css.txt ×10
  - src/css-late-batch/07-tracks-sizes.css.txt ×14
  - src/css-late-batch/08-tracks-lists-as-chips.css.txt ×1
  - src/css-late-batch/09-stopwatch-on-the-main.css.txt ×5
  - src/css-late-batch/10-start-now-in-the.css.txt ×3
  - src/css-late-batch/12-promote-in-the-full.css.txt ×3
  - src/css-late-batch/14-one-main-view.css.txt ×29
  - src/cal-full/01-full-screen-calendar.js.txt ×12: fullWkSync openFull openNewest fullStep closeOrHome
  - src/cal-full/02-left-column-calendar-line.js.txt ×1: flApply
  - src/cal-full/05-quick-add.js.txt ×1: micTap
  - src/cal-full/09-pure-part.js.txt ×2: quickAdd fwCalendar
  - src/cal-full/10-swipes-holds-inside-the.js.txt ×3: go
  - src/cal-view/03-keep-the-device-copy.html.txt ×2: full3Back swEnd
  - src/cal-view/04-ignore-the-made-up.html.txt ×3: edgeSide fwEdgeFlip evSlowTap
  - src/cal-view/06-title-fills-the-card.html.txt ×4: build
  - src/cal-view/07-scroll-vs-pick-up.html.txt ×1: close
  - src/ref-options/07-long-press-must-not.js.txt ×1: tryFull
  - src/next-steps/02-subject-of-an-urgent.js.txt ×1: urgInTab
  - src/css-late-gcal/02-drag-handle-hidden.css.txt ×1
- **all-day-box** (cp-fad, fadRender, fadEl, adPlace)
  - Index_CalBacklog.html ×1: blSendReqs
  - Index_CalPlan.html ×3: adDropHalf
  - Index_CalTaskLog.html ×1: prevItems
  - Index_Calendar.html ×3: urgRank toFc adPlace
  - Index_ExtrasTimer.html ×1: laterHave
  - Index_LateCssCal.html ×47
  - src/css-late-batch/04-app-name.css.txt ×7
  - src/css-late-batch/08-tracks-lists-as-chips.css.txt ×2
  - src/css-late-batch/12-promote-in-the-full.css.txt ×4
  - src/css-late-batch/13-tracks-plain-titles.css.txt ×2
  - src/css-late-batch/14-one-main-view.css.txt ×19
  - src/cal-full/01-full-screen-calendar.js.txt ×6: openFull fswLeft closeOrHome
  - src/cal-full/02-left-column-calendar-line.js.txt ×1: fadSoon
  - src/cal-full/03-scheduled-which-calendars.js.txt ×16: fadCalsMenu fadRender row isArc
  - src/cal-full/04-today.js.txt ×9: tmrFoot fadFoldToggle hide fadClearDone
  - src/cal-full/05-quick-add.js.txt ×5: micFan fadAddOpen drop qaOpen
  - src/cal-full/06-all-day-tap-quick-add.js.txt ×19: qaRefocus fadOver fadMove fadAdTarget fadRowOf fadStep fadSideways fadEnd +2
  - src/cal-full/08-typing-in-linked-line.js.txt ×2: dayLab
  - src/cal-full/09-pure-part.js.txt ×1: fwCalendar
  - src/cal-view/07-scroll-vs-pick-up.html.txt ×1: tb
- **event-card** (showDetail, cp-bsheet, cp-equick, cp-elist)
  - Index_CalCard.html ×14: sheetSync sheetClose popAt showDetail iconBtn reopenKept cardDone g
  - src/css-late-batch/04-app-name.css.txt ×1
  - src/css-late-batch/05-fun-on-break.css.txt ×5
  - src/css-late-batch/06-title-subtasks.css.txt ×9
  - src/css-late-batch/07-tracks-sizes.css.txt ×14
  - src/css-late-batch/10-start-now-in-the.css.txt ×2
  - src/css-late-batch/13-tracks-plain-titles.css.txt ×3
  - src/css-late-batch/14-one-main-view.css.txt ×3
  - src/cal-full/04-today.js.txt ×2: item
  - src/cal-view/02-sweep-on-app-load.html.txt ×1: evListToggle
  - src/cal-view/04-ignore-the-made-up.html.txt ×1: evSlowTap
  - src/cal-view/06-title-fills-the-card.html.txt ×1: build
  - src/css-late-gcal/04-urgency-groups-in-the.css.txt ×12
- **timer** (cp-tm-, cp-tmrtab, tmOpen, todayGaps, Stopwatch)
  - Index_CalTaskLog.html ×3: fullTab fullTabSet
  - Index_ExtrasBlocks.html ×3: openMenu swStop
  - Index_ExtrasTimer.html ×162: holdMenu autoSetHtml swAddText ctl GHOST iinSave tmSplitWire mv +26
  - src/css-late-batch/09-stopwatch-on-the-main.css.txt ×28
  - src/css-late-batch/10-start-now-in-the.css.txt ×10
  - src/css-late-batch/11-timer-tab-edit-in.css.txt ×41
  - src/css-late-batch/13-tracks-plain-titles.css.txt ×11
  - src/css-late-batch/14-one-main-view.css.txt ×156
- **task-log** (cp-trk, cp-fadgrip, prevRender, blSendReqs, buyRender)
  - Index_CalBacklog.html ×5: prevMove unhide dropBacklog blSendReqs blSendMany
  - Index_CalTaskLog.html ×15: fullTabSet buyRender prevLoad prevSoon prevRender sec set prevSend +1
  - Index_LateCssCal.html ×14
  - src/css-late-batch/06-title-subtasks.css.txt ×1
  - src/css-late-batch/10-start-now-in-the.css.txt ×1
  - src/css-late-batch/14-one-main-view.css.txt ×2
  - src/cal-full/01-full-screen-calendar.js.txt ×2: fswLeft closeOrHome
- **reference** (refArea, refCellAway, metaById)
  - Index_CalTaskLog.html ×1: focBtnLine
  - src/sync/06-structural-lines.js.txt ×1: fwReconcileRef
  - src/sync/07-newer-app-version-pushed.js.txt ×3: fwApplyReferenceSync
  - src/reference/03-reference-card-editor-shown.js.txt ×2: refCellAway saveRefFromDom
  - src/pwa-shim/06-block-timer.js.txt ×2: refArea overCards
- **next-steps** (urg-group, Index_NextSteps)
  - Index.html ×1: got
  - Index_CardsDrag.html ×2: urgTargetAt
  - Index_CssMisc.html ×6
  - Index_CssRef.html ×2
  - src/css-late-batch/01-from-index-layout.html.txt ×2
  - src/css-dark/03-tight-urgent.css.txt ×1
  - src/css-dark/04-fixes.css.txt ×1
  - src/next-steps/03-per-level-counts-in.js.txt ×2: __urgAddOpen addItem
  - src/next-steps/04-urgent-folds-rows.js.txt ×1: urgArchiveGroup
  - src/server/03-save-day-pads.gs.txt ×1: cellHash_
- **sync** (fwSync, syncDb, fwResume, fwCatchUpStart, fwImportsDue)
  - Index_CalEvents.html ×1: lock
  - Index_ExtrasBlocks.html ×1: fwTimer
  - src/tracks/02-undo.js.txt ×1: kText
  - src/cal-full/10-swipes-holds-inside-the.js.txt ×1: fwBig
  - src/search/02-even-columns.js.txt ×1: scratchShow
  - src/search/05-phase.js.txt ×1: fwFocusReload
  - src/search/07-fun-for-later.js.txt ×1: pull
  - src/search/08-hourly-weather.js.txt ×1: check
  - src/sync/05-runtime-wiring-markers-must.js.txt ×5: fwCatchUpStart fwCatchUpDone
  - src/sync/06-structural-lines.js.txt ×1: next
  - src/sync/07-newer-app-version-pushed.js.txt ×10: attach fwSync
  - src/sync/08-live-updates-while-the.js.txt ×6: fwImportsDue fwSyncEvery
  - src/main/02-narrow-panes-use-sat.js.txt ×1: __fwInit
  - src/main/03-one-calm-return.js.txt ×3: fwResume __FW_RESUME_LAST
  - src/pwa-shim/01-gantt-pwa-shim.js.txt ×2: setOffline
  - src/pwa-shim/03-live-sync-another-device.js.txt ×3: write forSync watchDays
  - src/pwa-shim/05-focus-inbox-plan-cal.js.txt ×1: put
  - src/pwa-shim/06-block-timer.js.txt ×5: lost save watchRef queue flush
  - src/pwa-shim/07-opening-from-the-database.js.txt ×3: syncDb
  - src/pwa-shim/09-gaunt-ai.js.txt ×2: dbRun
  - src/pwa-shim/10-google-script-run-fetch.js.txt ×1: __PWA_INITIAL__
  - src/server/01-pwa-api.gs.txt ×1: kb
  - src/server/04-referencemanifest.gs.txt ×2: getReference_ saveReferenceItem
- **calendar-save** (calSave, sendSaveMs, calQ, calPullTick, intoCopyMany)
  - Index_Calendar.html ×6: evHoldMs settleSoon sendSaveMs
  - functions/cal-core.mjs ×9: writable intoCopy intoCopyMany fail marker drop
  - functions/index.mjs ×1: calendar
  - src/pwa-shim/02-calendar-copy.js.txt ×1
  - src/pwa-shim/04-reference-archive.js.txt ×1: okAt
  - src/pwa-shim/08-offline-calendar-edits.js.txt ×23: calQ calQSet calQCan calQPut calQOverlay calQFlush fwCalQueue fnRun
  - src/pwa-shim/09-gaunt-ai.js.txt ×2: batch
- **ai-voice** (fwAiRun, aiCommand, micStart, fwVoice, vsend)
  - functions/ai-core.mjs ×2: push
  - functions/index.mjs ×3: calendar
  - functions/watch-core.mjs ×1
  - tools/pwa/ai.js.txt ×29: run stats fwAiSpark VSR vbuild vopen vlisten vsend +2
  - src/cal-full/05-quick-add.js.txt ×9: micNet micEnd micAi micStart micTap drop
  - src/pwa-shim/09-gaunt-ai.js.txt ×1: fwAiRun
- **watch** (watchPair, watchAdd, watch-core, watchTimer, timer-core)
  - Index_ExtrasTimer.html ×1: fwSwBlankTail
  - functions/index.mjs ×10: calendar
  - functions/timer-core.mjs ×2: view
  - functions/watch-core.mjs ×5: sha keys
  - tools/pwa/ai.js.txt ×2: vsend vpair
- **speed-log** (logSpeed, __fwFnMs, fwSpeedContext)
  - Index_Calendar.html ×2: sendSaveMs
  - Store.gs ×1: storeMirror
  - src/sync/07-newer-app-version-pushed.js.txt ×1: fwSync
  - src/main/02-narrow-panes-use-sat.js.txt ×5: __fwInit fwObserveSave fwSpeedFlush fwSendSpeed fwSpeedContext
  - src/main/03-one-calm-return.js.txt ×2: __FW_RESUME_LAST fwUpdTapInfo
  - src/pwa-shim/02-calendar-copy.js.txt ×1: load
  - src/pwa-shim/08-offline-calendar-edits.js.txt ×1: fnRun
  - src/server/02-speed-plan.gs.txt ×2: logSpeed logSpeedMany
- **drag** (holdTarget, wantLevel, tc-ghost, tcGrip, tcdrag)
  - Index_CardsDrag.html ×14: editorOf tcGripPlace startPoint holdTarget holdStart begin beginCal wantLevel +3
  - Index_LateCss.html ×6
  - src/sync/03-auto-restore.js.txt ×2: pickMode hitAt
  - src/sync/04-belt-and-braces.js.txt ×5: go cardCleanHtml

## Files

| File | KB | Lines |
|---|---|---|
| Drafts.html | 4 | 62 |
| Index.html | 30 | 401 |
| Index_CalBacklog.html | 21 | 256 |
| Index_CalCard.html | 49 | 578 |
| Index_CalEvents.html | 42 | 562 |
| Index_CalPlan.html | 36 | 437 |
| Index_CalTaskLog.html | 66 | 747 |
| Index_Calendar.html | 41 | 514 |
| Index_CardsDrag.html | 31 | 512 |
| Index_CardsPanes.html | 36 | 614 |
| Index_Css.html | 22 | 535 |
| Index_CssMisc.html | 41 | 444 |
| Index_CssRef.html | 38 | 529 |
| Index_Extras.html | 31 | 475 |
| Index_ExtrasBlocks.html | 39 | 571 |
| Index_ExtrasMisc.html | 20 | 294 |
| Index_ExtrasTimer.html | 167 | 1678 |
| Index_LateCss.html | 36 | 317 |
| Index_LateCssCal.html | 49 | 454 |
| Index_LateCssLayout.html | 22 | 218 |
| Index_Layout.html | 19 | 323 |
| Store.gs | 84 | 1611 |
| StudyLog.gs | 18 | 328 |
| Timer.gs | 3 | 57 |
| functions/ai-core.mjs | 18 | 264 |
| functions/cal-core.mjs | 67 | 981 |
| functions/index.mjs | 9 | 133 |
| functions/timer-core.mjs | 22 | 305 |
| functions/watch-core.mjs | 4 | 66 |
| tools/pwa/ai.js.txt | 38 | 468 |
| tools/pwa/sw.js.txt | 3 | 64 |
| tracker/App.html | 67 | 891 |
| tracker/Core.html | 29 | 585 |
| tracker/Server.gs | 4 | 96 |
| src/tracks/01-load-save.js.txt | 14 | 211 |
| src/tracks/02-undo.js.txt | 2 | 34 |
| src/tracks/03-paint-groups.js.txt | 18 | 191 |
| src/tracks/04-completed.js.txt | 9 | 110 |
| src/tracks/05-recurring.js.txt | 7 | 73 |
| src/tracks/06-item-menu.js.txt | 19 | 223 |
| src/tracks/07-focus-pins.js.txt | 4 | 43 |
| src/tracks/08-chips-setup.js.txt | 3 | 30 |
| src/tracks/09-title-copies.js.txt | 4 | 49 |
| src/tracks/10-chips-layout.js.txt | 13 | 135 |
| src/tracks/11-new-track-wiring.js.txt | 4 | 54 |
| src/tracks/12-tapped-cell.js.txt | 3 | 46 |
| src/cards/01-script.html.txt | 8 | 151 |
| src/cards/02-reference-only-padding.js.txt | 8 | 105 |
| src/cards/03-explicit-tag-at-the.js.txt | 9 | 169 |
| src/cards/04-card-edges-add-little.js.txt | 8 | 118 |
| src/cards/05-main-point-in-bold.js.txt | 9 | 102 |
| src/cards/06-title-lines.js.txt | 10 | 156 |
| src/cards/07-adds-whichever-of-morning.js.txt | 8 | 105 |
| src/cards/08-header-line-runs-edge.js.txt | 8 | 123 |
| src/cards/09-done-count-on-the.js.txt | 9 | 136 |
| src/cards/10-title-folds.js.txt | 9 | 123 |
| src/cards/11-list-mini-blank-lines.js.txt | 14 | 183 |
| src/cards/12-tap-the.js.txt | 9 | 117 |
| src/cards/13-subject-editor-in-options.js.txt | 8 | 131 |
| src/css-late-batch/01-from-index-layout.html.txt | 9 | 101 |
| src/css-late-batch/02-history-log-title-left.css.txt | 8 | 91 |
| src/css-late-batch/03-recurring-title.css.txt | 8 | 73 |
| src/css-late-batch/04-app-name.css.txt | 8 | 70 |
| src/css-late-batch/05-fun-on-break.css.txt | 8 | 82 |
| src/css-late-batch/06-title-subtasks.css.txt | 9 | 79 |
| src/css-late-batch/07-tracks-sizes.css.txt | 9 | 67 |
| src/css-late-batch/08-tracks-lists-as-chips.css.txt | 9 | 80 |
| src/css-late-batch/09-stopwatch-on-the-main.css.txt | 7 | 57 |
| src/css-late-batch/10-start-now-in-the.css.txt | 8 | 71 |
| src/css-late-batch/11-timer-tab-edit-in.css.txt | 13 | 138 |
| src/css-late-batch/12-promote-in-the-full.css.txt | 9 | 74 |
| src/css-late-batch/13-tracks-plain-titles.css.txt | 10 | 87 |
| src/css-late-batch/14-one-main-view.css.txt | 78 | 655 |
| src/cal-full/01-full-screen-calendar.js.txt | 10 | 110 |
| src/cal-full/02-left-column-calendar-line.js.txt | 9 | 106 |
| src/cal-full/03-scheduled-which-calendars.js.txt | 14 | 127 |
| src/cal-full/04-today.js.txt | 15 | 162 |
| src/cal-full/05-quick-add.js.txt | 13 | 147 |
| src/cal-full/06-all-day-tap-quick-add.js.txt | 16 | 157 |
| src/cal-full/07-task-calendar-linked.js.txt | 8 | 129 |
| src/cal-full/08-typing-in-linked-line.js.txt | 14 | 193 |
| src/cal-full/09-pure-part.js.txt | 9 | 92 |
| src/cal-full/10-swipes-holds-inside-the.js.txt | 14 | 183 |
| src/search/01-script.html.txt | 9 | 187 |
| src/search/02-even-columns.js.txt | 8 | 147 |
| src/search/03-focus-tracking-dashboard.js.txt | 9 | 145 |
| src/search/04-put-the-host-back.js.txt | 13 | 212 |
| src/search/05-phase.js.txt | 8 | 111 |
| src/search/06-time-of-day-daily.js.txt | 3 | 55 |
| src/search/07-fun-for-later.js.txt | 18 | 218 |
| src/search/08-hourly-weather.js.txt | 10 | 152 |
| src/cal-view/01-zoom-guides.html.txt | 12 | 169 |
| src/cal-view/02-sweep-on-app-load.html.txt | 9 | 97 |
| src/cal-view/03-keep-the-device-copy.html.txt | 9 | 110 |
| src/cal-view/04-ignore-the-made-up.html.txt | 12 | 140 |
| src/cal-view/05-urgency-group-labels-in.html.txt | 13 | 140 |
| src/cal-view/06-title-fills-the-card.html.txt | 20 | 171 |
| src/cal-view/07-scroll-vs-pick-up.html.txt | 8 | 107 |
| src/cal-view/08-double-tap-gate-for.html.txt | 10 | 132 |
| src/editors/01-script.html.txt | 11 | 269 |
| src/editors/02-fresh-editor-may-contain.js.txt | 9 | 185 |
| src/editors/03-parse-in-an-inert.js.txt | 13 | 276 |
| src/editors/04-title-enter-indent.js.txt | 10 | 278 |
| src/editors/05-checkbox-lines.js.txt | 10 | 324 |
| src/editors/06-remove-the-old-persisted.js.txt | 11 | 217 |
| src/editors/07-insert-line-above-below.js.txt | 9 | 195 |
| src/editors/08-text-mode-right-click.js.txt | 5 | 86 |
| src/editors/09-links.html.txt | 19 | 284 |
| src/editors/10-line-clipboard.html.txt | 23 | 320 |
| src/css-dark/01-dark-base.css.txt | 9 | 100 |
| src/css-dark/02-time-sections-in-today.css.txt | 8 | 32 |
| src/css-dark/03-tight-urgent.css.txt | 8 | 95 |
| src/css-dark/04-fixes.css.txt | 9 | 94 |
| src/css-dark/05-daily-rows-fit-the.css.txt | 8 | 65 |
| src/css-dark/06-thoughts-pad.css.txt | 8 | 89 |
| src/css-dark/07-zoomed-cell-on-top.css.txt | 9 | 64 |
| src/css-dark/08-sub-hour-cells.css.txt | 8 | 72 |
| src/css-dark/09-history-readability.css.txt | 6 | 76 |
| src/sync/01-script.html.txt | 12 | 417 |
| src/sync/02-align-the-top-border.js.txt | 9 | 115 |
| src/sync/03-auto-restore.js.txt | 8 | 132 |
| src/sync/04-belt-and-braces.js.txt | 8 | 128 |
| src/sync/05-runtime-wiring-markers-must.js.txt | 8 | 166 |
| src/sync/06-structural-lines.js.txt | 9 | 180 |
| src/sync/07-newer-app-version-pushed.js.txt | 11 | 185 |
| src/sync/08-live-updates-while-the.js.txt | 5 | 73 |
| src/ref-options/01-script.html.txt | 11 | 196 |
| src/ref-options/02-right-under-claude-suggested.js.txt | 8 | 145 |
| src/ref-options/03-task-line-plus-the.js.txt | 9 | 139 |
| src/ref-options/04-not-in-tracks.js.txt | 10 | 159 |
| src/ref-options/05-list-look.js.txt | 9 | 149 |
| src/ref-options/06-clears-highlight-left-by.js.txt | 8 | 160 |
| src/ref-options/07-long-press-must-not.js.txt | 8 | 138 |
| src/ref-options/08-single-column-swipe.js.txt | 7 | 148 |
| src/reference/01-script.html.txt | 10 | 177 |
| src/reference/02-prefer-the-browser-explicit.js.txt | 8 | 214 |
| src/reference/03-reference-card-editor-shown.js.txt | 8 | 197 |
| src/reference/04-collapse-split-mirror.js.txt | 10 | 191 |
| src/reference/05-two-columns-chosen-keep.js.txt | 9 | 160 |
| src/reference/06-columns-menu-view.js.txt | 8 | 134 |
| src/reference/07-column-widths-focus-mode.js.txt | 3 | 59 |
| src/main/01-script.html.txt | 9 | 174 |
| src/main/02-narrow-panes-use-sat.js.txt | 11 | 165 |
| src/main/03-one-calm-return.js.txt | 9 | 129 |
| src/main/04-the-early-script.js.txt | 12 | 220 |
| src/main/05-prefer-live-loaded-data.js.txt | 18 | 357 |
| src/next-steps/01-script.html.txt | 8 | 124 |
| src/next-steps/02-subject-of-an-urgent.js.txt | 9 | 176 |
| src/next-steps/03-per-level-counts-in.js.txt | 9 | 157 |
| src/next-steps/04-urgent-folds-rows.js.txt | 8 | 136 |
| src/next-steps/05-delete-archive.js.txt | 8 | 141 |
| src/next-steps/06-zooming-folded-urgent-showed.js.txt | 10 | 190 |
| src/next-steps/07-reference-cell-as-open.js.txt | 3 | 77 |
| src/css-late-gcal/01-google-calendar-look.css.txt | 8 | 81 |
| src/css-late-gcal/02-drag-handle-hidden.css.txt | 8 | 77 |
| src/css-late-gcal/03-see-through-long-events.css.txt | 8 | 81 |
| src/css-late-gcal/04-urgency-groups-in-the.css.txt | 13 | 129 |
| src/css-late-gcal/05-plan-box-flatter-quieter.css.txt | 9 | 86 |
| src/css-late-gcal/06-weekday-colors.css.txt | 7 | 78 |
| src/pwa-shim/01-gantt-pwa-shim.js.txt | 11 | 153 |
| src/pwa-shim/02-calendar-copy.js.txt | 10 | 135 |
| src/pwa-shim/03-live-sync-another-device.js.txt | 21 | 341 |
| src/pwa-shim/04-reference-archive.js.txt | 15 | 234 |
| src/pwa-shim/05-focus-inbox-plan-cal.js.txt | 22 | 328 |
| src/pwa-shim/06-block-timer.js.txt | 20 | 302 |
| src/pwa-shim/07-opening-from-the-database.js.txt | 8 | 112 |
| src/pwa-shim/08-offline-calendar-edits.js.txt | 9 | 114 |
| src/pwa-shim/09-gaunt-ai.js.txt | 9 | 137 |
| src/pwa-shim/10-google-script-run-fetch.js.txt | 8 | 155 |
| src/pwa-shim/11-c8.js.txt | 8 | 123 |
| src/server/01-pwa-api.gs.txt | 10 | 184 |
| src/server/02-speed-plan.gs.txt | 11 | 218 |
| src/server/03-save-day-pads.gs.txt | 11 | 203 |
| src/server/04-referencemanifest.gs.txt | 10 | 232 |
| src/server/05-archiverows.gs.txt | 10 | 256 |
| src/server/06-claude-items-can-be.gs.txt | 11 | 200 |
| src/server/07-fun-list.gs.txt | 10 | 197 |
| src/server/08-doneitemhtml.gs.txt | 10 | 204 |
| src/server/09-sheet-intake.gs.txt | 18 | 289 |
| src/server/10-syncconfirmcard.gs.txt | 13 | 260 |
| src/server/11-note-html.gs.txt | 11 | 182 |
| src/server/12-calendar-access.gs.txt | 11 | 175 |
| src/server/13-hold-menu-fields-for.gs.txt | 10 | 157 |
| src/server/14-raw-range-read.gs.txt | 10 | 158 |
| src/server/15-calrecurringedit.gs.txt | 11 | 165 |
| src/server/16-plan-events.gs.txt | 10 | 160 |
| src/server/17-move-to-date-for.gs.txt | 11 | 220 |
| src/server/18-clear-the-done-group.gs.txt | 10 | 183 |
| src/server/19-send-task-to-day.gs.txt | 11 | 209 |
| src/server/20-backlog-sync.gs.txt | 11 | 192 |
| src/server/21-send-to-backlog.gs.txt | 4 | 57 |
| tools/smoke.mjs | 2 | 23 |
| tools/smoke/_harness.mjs | 17 | 162 |
| tools/smoke/calcache.mjs | 3 | 34 |
| tools/smoke/drafts.mjs | 7 | 66 |
| tools/smoke/pwa-cal.mjs | 15 | 158 |
| tools/smoke/pwa-d2.mjs | 26 | 280 |
| tools/smoke/pwa-days.mjs | 16 | 180 |
| tools/smoke/pwa-fb.mjs | 10 | 121 |
| tools/smoke/pwa-hist.mjs | 19 | 194 |
| tools/smoke/pwa-ref.mjs | 14 | 156 |
| tools/smoke/pwa.mjs | 21 | 217 |
| tools/smoke/resume.mjs | 4 | 56 |
| tools/smoke/snap.mjs | 2 | 27 |
| tools/smoke/tracker.mjs | 11 | 146 |
| src/smoke-calendar/01-smoke-suite-calendar.js.txt | 15 | 109 |
| src/smoke-calendar/02-phase-an-undated-tasks.js.txt | 17 | 143 |
| src/smoke-calendar/03-dark-mode-solid-fill.js.txt | 14 | 142 |
| src/smoke-calendar/04-error-retry.js.txt | 20 | 178 |
| src/smoke-calendar/05-focus-follows-the-calendar.js.txt | 14 | 138 |
| src/smoke-calendar/06-lost-reply-the-server.js.txt | 14 | 171 |
| src/smoke-calendar/07-phase.js.txt | 14 | 157 |
| src/smoke-calendar/08-scroll-the-timeline-so.js.txt | 14 | 135 |
| src/smoke-calendar/09-plan-rows-timeline-unfold.js.txt | 20 | 206 |
| src/smoke-calendar/10-linked-tasks.js.txt | 21 | 190 |
| src/smoke-calendar/11-full-screen-always-fills.js.txt | 15 | 145 |
| src/smoke-calendar/12-compact-form-tap-outside.js.txt | 14 | 116 |
| src/smoke-calendar/13-half-calendar.js.txt | 119 | 875 |
| src/smoke-calendar/14-cells.js.txt | 23 | 181 |
| src/smoke-calendar/15-kim-caret-on-task.js.txt | 15 | 126 |
| src/smoke-calendar/16-restore.js.txt | 20 | 178 |
| src/smoke-calendar/17-on-backlog-row-removes.js.txt | 14 | 142 |
| src/smoke-calendar/18-full-screen-all-day.js.txt | 28 | 215 |
| src/smoke-calendar/19-full-screen-line-trackpad.js.txt | 17 | 146 |
| src/smoke-calendar/20-focus.js.txt | 17 | 164 |
| src/smoke-main/01-smoke-suite-main.js.txt | 17 | 166 |
| src/smoke-main/02-each-chip-shows-done.js.txt | 25 | 188 |
| src/smoke-main/03-subtask-fold-on-any.js.txt | 39 | 346 |
| src/smoke-main/04-checkbox-cursor.js.txt | 15 | 158 |
| src/smoke-main/05-pin.js.txt | 16 | 163 |
| src/smoke-main/06-urgent-tick-done-archived.js.txt | 12 | 134 |
| src/smoke-main/07-fun-tab-shows-its.js.txt | 14 | 150 |
| src/smoke-main/08-short-folded-lists.js.txt | 14 | 159 |
| src/smoke-main/09-lock-proof-block-started.js.txt | 16 | 178 |
| src/smoke-main/10-same-manifest-order-again.js.txt | 23 | 186 |

## Smoke suites

Run one: `SMOKE_ONLY=name node tools/smoke.mjs` (quick-check picks them by changed file).

- tools/smoke/calcache.mjs: calcache:8
- tools/smoke/drafts.mjs: drafts:7
- tools/smoke/pwa-cal.mjs: pwa-cal:8
- tools/smoke/pwa-d2.mjs: pwa-d2:9
- tools/smoke/pwa-days.mjs: pwa-days:9
- tools/smoke/pwa-fb.mjs: pwa-fb:7
- tools/smoke/pwa-hist.mjs: pwa-hist:10
- tools/smoke/pwa-ref.mjs: pwa-ref:9
- tools/smoke/pwa.mjs: pwa:8
- tools/smoke/resume.mjs: resume:6
- tools/smoke/snap.mjs: snap:8
- tools/smoke/tracker.mjs: tracker:17
- src/smoke-calendar/02-phase-an-undated-tasks.js.txt: calendar:14
- src/smoke-main/01-smoke-suite-main.js.txt: main:6

## Notes sections (docs/notes)

### docs/notes/2026-10.md

- 5 Inbox — REMOVED 2026-10-31 (Julius)
- 17 Done-with-Claude log (2026-10-26, Julius: standing rule)
- 26 Safe sync (2026-10-29, Julius: "bulletproof, never lose anything")
- 33 Schedule cell + calendar checkboxes + empty space (2026-10-29, Julius)
- 42 One-day view + Plan pad (2026-10-29, Julius)
- 51 Urgent panel + view stability (2026-10-26)
- 56 Calendar panel (2026-10-26, Julius)
- 62 Nightly plan + wrap-up (2026-10-26, Julius)
- 69 Note block markup + send button (2026-10-26, Julius)
- 78 Dark text, day colors, Reference header (2026-10-27, Julius)
- 85 Task cards + subjects (2026-10-27, Julius)
- 91 Single-column swipe + split prompt (2026-10-27, Julius)
- 95 Light / dark theme (2026-10-27, Julius)
- 99 Due today group in Notes (2026-10-27, Julius)
- 105 Title lines (2026-10-27, Julius)
- 111 Dark tint, subject chips, checkbox fill (2026-10-27, Julius)
- 122 Day sections (2026-10-27, Julius) — REMOVED 2026-10-29
- 129 Saved looks → defaults (2026-10-27, Julius)
- 134 Row + 2 columns split (2026-10-27, Julius)
- 139 Narrow panes + Urgent made date (2026-10-27, Julius)
- 148 Urgent task fold (2026-10-28, Julius)
- 155 Quiet cards + focus ring (2026-10-28, Julius)
- 159 Side space (2026-10-28, Julius)
- 163 Drag grip (2026-10-28, Julius) — RETIRED 2026-11-12
- 183 Urgent batches (2026-10-30, Julius)
- 189 Reference split (2026-10-31, Julius)
- 195 Time sections in Today (2026-10-31, Julius)
- 201 Done count + short dates (2026-10-31, Julius)
- 208 Weekday icons (2026-10-31, Julius)
- 212 Notes split + Review (2026-10-31, Julius: option A) — HIDDEN 2026-10-31
- 219 Grips + edge-to-edge note cells (2026-10-31, Julius)

### docs/notes/2026-11.md

- 5 Dailies health groups and hydration (Nov 3)
- 12 Nov 3 request follow-through
- 19 Persistent Notes and Calendar Events (2026-11-03, Julius)
- 29 Calendar event hold menu + Keep In Mind tab (2026-11-03, Julius)
- 34 Undated Tasks + tight Urgent (2026-11-01, Julius)
- 39 Tuck strips + pull tabs (2026-11-06, Julius)
- 44 Edge grips (2026-11-01, Julius)
- 49 Even lines (2026-11-02, Julius)
- 54 Task mirrors (2026-11-01, Julius: spec phase 1)
- 64 Center Up / Down + planning pause (2026-11-01, Julius: spec, PENDING — not built)
- 90 + Task in Cal Events (2026-11-04, Julius)
- 96 Drag into Blocks + block borders (2026-11-04, Julius)
- 104 Day Review cells (2026-11-04, Julius)
- 108 History log types (2026-11-04, Julius: option 1)
- 113 Pinned Reference cards (2026-11-04, Julius)
- 118 To Confirm card (2026-11-04, Julius)
- 125 IT study log (2026-11-04, Julius; spec + ChatGPT protocol: docs/IT_STUDY_HISTORY_AUTOMATION.md)
- 134 History detail modes + fold fixes (2026-11-04, Julius via ChatGPT handoff)
- 148 Urgent checkmarks (2026-11-04, Julius via ChatGPT handoff)
- 154 Keep In Mind free list (2026-11-05, Julius)
- 164 Keep In Mind shared list + Focus editor + voice typing (2026-11-13, Julius)
- 171 Half-screen columns (2026-11-13, Julius: "the calendar needs a lot more room")
- 178 Docked calendar + backlog column (2026-11-13, Julius: calendar is now the main focus, timer second)
- 187 Fast start + live updates (2026-11-05, Julius: "like Google Sheets, update only what's needed")
- 196 Block timer MVP (2026-11-05, Julius; design = Reference card "📜 Timer App", Nov 3 decisions)
- 206 Time windows, future-dated done lines, title menu (2026-11-05, Julius)
- 212 Cal Events 4-box view (2026-11-05, Julius) — REMOVED 2026-11-11 (replaced by the 🕒 day view: `ceDayOn` / `ceD
- 224 Urgent tick = log + archive (2026-11-05, Julius)
- 230 Zoom stacking + Cal box buttons (2026-11-05, Julius)
- 235 Time Tracker app (2026-11-05, Julius: separate app)
- 241 Fun for later tab (2026-11-05, Julius)
- 247 New things tab (2026-11-07, Julius)
- 253 Urgent add box = real task (2026-11-05, Julius)
- 257 Day Review levels + Vivaldi → MISC (2026-11-05, Julius)
- 263 Done → Dailies matching (2026-11-05, Julius: first version)
- 270 Calendar panel (FullCalendar) (2026-11-08, Julius: phased plan)
- 322 Workspace text recovery (2026-11-08)
- 331 Workspace save timing (2026-11-08)
- 337 Planning model: Big Three / Biggest Return + living project containers (2026-11-08, Julius: PLANNING ONLY — no
- 429 App cleanup (option C) — INVENTORY + PROPOSALS (2026-11-09, nothing changed yet)
- 457 Calendar picker + repeating edits (2026-11-11, Julius)
- 462 Calendar backlog (2026-11-11, Julius: PROPOSED, not built)
- 480 4-panel layout (2026-11-11, Julius)
- 485 Cal Events Google layout + hide list; 📅 popup; History count cycle (2026-11-11 evening, Julius)
- 510 Thoughts pad + Blocks in the middle column (2026-11-12, Julius)
- 519 Calendar hold-to-delete + Focus title fix (2026-11-13, Julius)
- 526 Compact calendar (2026-11-13, Julius: buttons cut off)
- 531 Auto-restore, one-row calendar toolbar, half-width backlog, soft snap (2026-11-13 afternoon, Julius)
- 541 Stuck drag copy (2026-11-16, Julius: "it floats, even after I let go")
- 547 Google-style event pop-up (2026-11-14, Julius)
- 572 Full-screen calendar (2026-11-14, Julius)
- 580 Scroll ≠ pick up (2026-11-14, Julius: "scrolling ends up picking up a task")
- 584 Full-screen left column: all-day tasks + backlog (2026-11-14, Julius)
- 590 Full screen ↻ ✕ corner + backlog minimize (2026-11-14 evening, Julius)
- 602 Sun colors in full screen (2026-11-14 night, Julius)
- 614 Full screen: one toolbar line (2026-11-15 00:54, Julius)
- 622 Backlog newest first + Date grouping (2026-11-15 01:01, Julius)
- 630 Backlog hold menu + see-through long events (2026-11-15, Julius)
- 639 Backlog mark complete (2026-11-16, Julius)
- 646 Urgent tab in the middle column (2026-11-15 08:46, Julius: "for now just put the urgent stuff")
- 649 Indented subtask cells (2026-11-15 08:48, Julius; reworked 11:43)
- 652 2026-11-15 morning batch (Julius)
- 665 Nested title lines (2026-11-15 10:34, Julius: built 2026-11-15)
- 674 Backlog → All day box (2026-11-15 14:00, Julius: "in the full calendar view, drag from the backlog box to the 
- 679 Backlog bulk select (2026-11-15 14:22, Julius)
- 686 All day → Scheduled (2026-11-15 14:35, Julius)
- 694 All day quick add (2026-11-15 14:46, Julius)
- 698 All day order (2026-11-15 17:20, Julius)
- 706 All-day Ordered / Unordered groups (2026-11-22 16:34, Julius; overrides the Calendar park)
- 714 Hold to add in the half calendar's all-day area (2026-11-22 19:21, Julius)
- 724 Title cells (2026-11-21 11:20, Julius: "when I titleize something, I want it to be in a cell for itself, so I 
- 730 Gap labels (2026-11-21 11:39, Julius: all defaults)
- 736 3/4-day views (2026-11-21 12:11, Julius) — 4D removed 2026-11-24, see "3-day tight"
- 743 Insert line above/below (2026-11-21 12:11, Julius)
- 748 Phone smoke "dragging back to all day" (2026-11-21, Julius: older bug)
- 753 Gap labels top-right + axis room (2026-11-21 12:37, Julius)
- 757 F. Checkbox cursor (2026-11-21 13:12, Julius)
- 762 C. Reference = right half (2026-11-21 13:12, Julius)
- 765 D. Reference archive (2026-11-21 13:12, Julius)
- 768 E. Reference → Keep In Mind drag (2026-11-21 13:12, Julius: defaults)
- 771 B. Keep In Mind pin (2026-11-21 13:12, Julius: defaults)
- 774 A. Hide the top button row (2026-11-21 13:12, Julius: defaults)
- 779 G. Keep In Mind title border color (2026-11-21 13:43, Julius; defaults, no questions asked — he wants speed)
- 787 Instant screen (2026-11-21, Julius: speed item L, plan agreed)
- 798 H. App upgrade — PWA step 1 (2026-11-21 14:05, Julius; Keep In Mind "Next for gantt: App upgrade": PWA first, 
- 812 One calm return (2026-11-21, Julius: speed item M)
- 822 UI batch (2026-11-21 maintenance session, Julius: "compare against the old /dev app; fix what's still off in t
- 832 Workspace shell (2026-11-21, Julius: "cells in one workspace"; redo of the unpushed first attempt on the split
- 843 H2. Storage layer + database plan (2026-11-21 21:15, Julius; continues "H. App upgrade")
- 863 H3. Firestore — Keep In Mind on the database (2026-11-22 07:05, Julius; continues "H2": do A then B)
- 874 H4. Firestore — Days on the database (2026-11-22 14:30, Julius; continues "H3", all recommended picks)
- 882 H5. Speed plan — going fully database (2026-11-23 07:55, Julius; continues "H4", all recommended picks)
- 903 All-day Events group (2026-11-23 17:30, Julius)
- 909 Maintenance batch (2026-11-23 evening, Julius: "keep going")
- 914 D2. Focus, Inbox, Plan + Cal Backlog on Firestore (2026-11-23 21:50, Julius; continues "H5", all recommended p
- 927 B. Timer + Cal Events list on Firestore (2026-11-23 22:55, Julius: "keep it rolling"; last of the opening read
- 934 H. Sync from the database (2026-11-23 23:20, Julius: "keep it rolling")
- 941 D. Plan rows on a listener (2026-11-24 00:05, Julius: "do all of that")
- 945 Read budget for the 5-min trigger (2026-11-24 00:20, after Julius read the Firestore usage tab)
- 949 Linked tasks on the calendar (2026-11-24 00:00, Julius: "drag from Keep In Mind to the Events section and the 
- 959 I. Server jobs → Firebase Cloud Functions (2026-11-24 00:30, Julius; option 3 of "PWA vs full app", all recomm
- 972 3-day tight + Google swipe, 4D removed (2026-11-24 00:32, Julius: "make full use of the space… match Google's 
- 982 Backlog stays put (2026-11-24 08:13, Julius: "get rid of the automation of moving the backlog to the previous 
- 989 Late CSS at the top of body (2026-11-24 08:13, Julius: "initializes with a different style a little bit, and t
- 993 J. More jobs to Cloud Functions (2026-11-24 08:30, Julius: "do everything, move more jobs to functions")
- 999 M. Hold-menu fields on the database (2026-11-24 08:50, Julius: "let's do M")
- 1006 📅 button → full screen; roomier header (2026-11-24 08:52–09:01, Julius)
- 1014 P. Schedule, Move to date + Backlog jobs → Cloud Function (2026-11-24 09:36, Julius: "keep it rolling"; contin
- 1025 Timeline left margin (2026-11-24 09:56, Julius: "reduce empty margin in left side of timeline")
- 1028 Keep In Mind Completed section (2026-11-24 09:57, Julius: "under its category, make a completed section that c
- 1033 Fill gaps (2026-11-24 09:57, Julius; all recommended picks + skip done)
- 1038 Fun rows slimmer (2026-11-24 10:05, Julius: "the date column is taking up too much space… and the x")
- 1041 Unattended batch (2026-11-24 13:31, Julius: "keep it rolling … optimization and UI cleanup")
- 1047 Lighter PWA page (2026-11-24 16:30, Julius picked "A + B": minify + lighter page; speed item K)
- 1053 Recovery prompts + size round 2 (2026-11-24 20:10, Julius: "keep it rolling", A′ + B)
- 1058 Quieter background checks (2026-11-24 22:50, Julius: "keep going with the optimization")
- 1062 Code cache (2026-11-25 01:20, Julius picked "Split opening code" for the PWA focus)
- 1066 Auto archive on the trigger (2026-11-25 07:00)
- 1069 Dev speed (2026-11-25 07:05, Julius: "I might have introduced a lot of bloat"; picked quick wins + /dev retire
- 1074 Index_Main split (2026-11-25 08:00, NEXT_SESSION §2, "keep it rolling")
- 1079 CI-only Cal Events failures (2026-11-25 08:20)
- 1083 Bloat cleanup (2026-11-25 ~09:00, Julius: "do the get rid of bloat, even if it's risky"; keep it rolling)
- 1090 Event titles fill the card + PWA load rows + README trim (2026-11-25 08:45, Julius: "go ahead with everything"
- 1096 Backlog batch 2026-11-25
- 1106 Cairn rename step 1 + phone calendar text + CI flake (2026-11-25 09:20–10:45, Julius: "keep it rolling", then 
- 1111 Prev tab in the full calendar (2026-11-26, Julius: "keep it rolling")
- 1119 Task log tabs + faster Keep In Mind / Backlog (2026-11-26 08:53–09:20, Julius)
- 1129 Speed Log check 2026-11-26 (STATE Next 1, "keep it rolling")
- 1136 Opening view + half calendar times + full calendar labels (2026-11-26 09:44, Julius; Calendar park overridden:
- 1142 Reload first byte (2026-11-26 12:21, "keep it rolling", option B)
- 1147 Non-blocking server sync check (2026-11-26 23:30, "continuous code and optimization", keep it rolling)
- 1153 CI calendar flake check (2026-11-27 02:20, "go ahead" on option C)
- 1157 Speed Log re-check + update tap (2026-11-27 09:10, "keep going")
- 1163 Card subjects words box (2026-11-27 09:12, Julius: "expand area in options card subjects text box… I want to s
- 1168 Calendar tidy-up batch (2026-11-28 10:54, Julius: smaller event text on all calendars; New event pop-up smalle
- 1175 Event time line space saver + tighter Keep In Mind (2026-11-28 11:32, Julius)
- 1182 Held-event redraw = the CI calendar flake (2026-11-28 16:40, option C)
- 1189 Speed Log read (2026-11-28 17:15, rows to 17:03)
- 1195 Device copy follows saves (2026-11-28 18:00, option E, "go ahead")
- 1201 Calendar width save hardening (2026-11-29 01:15)
- 1208 Reference card catch-up (2026-11-29 09:45, "continue with optimization, keep going")
- 1212 Gaunt AI — calendar quick add (2026-11-29, spec from Julius; "do it anyway" over the one-focus rule, "keep it 
- 1225 Done group clear (2026-11-29 23:30, Julius; Calendar park overridden: "go ahead and do it")
- 1232 AI task log tab (2026-11-30 07:47, Julius: "the new AI feature fits into the bottom-left box of the full day c
- 1237 Rounded hour tiles (2026-11-30 09:30, Julius)
- 1243 Speed Log read (2026-11-30 11:35, rows to 10:58, Julius: "continue with whatever is on the log")
- 1249 Open save hold (2026-11-30 11:50, STATE E, Julius: "fix the open → first-save conflict")
- 1254 Calendar zoom always fills (2026-11-30 12:30, Julius: "full screen calendar leaves empty space on the timeline
- 1259 Back-to-back never covers (2026-11-30 12:40, Julius: "2–2:10 then 2:10–2:30 cut into each other… make sure tha
- 1265 Full-screen quick add always shown (2026-11-30 14:38, Julius: "always show the input area when I'm adding even
- 1269 Follow now (2026-11-30 evening, Julius: "keep it rolling"; idea from 2026-11-21 "zoom in to a spot, set it to 
- 1275 Faster inserts (2026-11-30 night, Julius: "when I insert calendar events, is it possible to make it any faster
- 1283 Top-left checkboxes match the text (2026-11-30 night, Julius: "I like the size of the check boxes [in KIM / Pr
- 1287 Idea: full calendar as home + 3-day view (2026-11-30 night, Julius; built 2026-12-01, 🧪)
- 1300 Full calendar polish (2026-11-30 night, Julius, New Tasks row 38; his picks via choice boxes)

### docs/notes/2026-12.md

- 5 Send to day + Undo in the task log (2026-12-01 12:19, Julius: "click on a task [KIM / Prev / Backlog] and send
- 13 Close = Home + archive restore + resize test (2026-12-01 17:00, Julius: "go to the backlog, as autonomous as p
- 18 Prev: Not done / ✓ Done per day (2026-12-01 19:06, Julius: "under each day a category of completed and not com
- 23 Keep it rolling 12/1 night (Julius: "focus on the Gaunt app, the PWA, everything for optimization… go through 
- 28 Leave full = half view (2026-12-01 20:54, Julius: "when I scroll to the left [in the full calendar] I want to 
- 31 No flicker on open (2026-12-01 21:36, Julius: "when I open the app, why is it kind of flickering through multi
- 37 Floating button = quick add (2026-12-01 22:11, Julius: "for the AI button… replace the functionality as a quic
- 41 3D = only the 3 days (2026-12-01 22:21, Julius: "3-day view should completely cover the list on the left… if I
- 47 Task log cells + folds, resize circles (2026-12-01 23:34–35, Julius)
- 53 KIM Completed menu, ↻ recurring, 🎯 Focus (2026-12-01 23:42–44, Julius; picks: Fold / Delete all menu, ↻ title
- 59 KIM item cards + calendar speed (2026-12-02 08:16–08:18, Julius)
- 65 Bottom sheet + date rows (2026-12-02)
- 72 Full-screen slider back (2026-12-02)
- 75 Faster backlog send + left boxes (2026-12-02 night)
- 83 Tracks (renamed from Keep In Mind, 2026-12-03)
- 87 Plan drops non-blocking + calSave read (2026-12-03 23:50, STATE C + D, Julius: "C and D")
- 92 Watch quick-add route (2026-12-04, Julius; plan only, parked behind calendar work)
- 103 Tracks lists as chips — spec (2026-12-05 11:13, Julius) — built 12/5 ~18:30
- 114 Focus / Thinking tab in the task log — spec (2026-12-05 12:53, Julius; BUILT 12/5 14:30, see below)
- 120 Focus / Thinking tab — built (2026-12-05 afternoon, Julius: "keep it rolling")
- 130 Buy tab in the task log — spec (2026-12-05 15:22, Julius) — built 12/5 ~16:10
- 139 Tracks ↑ column (2026-12-05 night, Julius: "↑ send column for Tracks lines (narrow right column like the Focus
- 145 Tracks chips at the bottom + numbers (2026-12-05 21:24, Julius: "cells on the bottom… if I open anything, it'l
- 152 Bottom-right buttons removed + now line always shown (2026-12-05 21:33, Julius: "remove the bottom right calen
- 158 Tracks tidy + All day header (2026-12-05 21:38, Julius)
- 166 Counts never underlined (2026-12-05 21:55, Julius: "don't underline any of those counts")
- 169 Tracks indents 6 / +7 (2026-12-05 22:01, Julius: "way too small now")
- 172 Tracks chips grid + counts + color; parallel calendar saves (2026-12-06 08:03–08:16, Julius)
- 181 Stopwatch in the main calendar — decided 09:46, built ~10:30 (2026-12-06, Julius; "do it anyway" over the fric
- 190 Timer tab + event ▶ + thread lines (2026-12-06 ~11:30, Julius)
- 209 Focus follows the calendar day (2026-12-06 09:51, Julius: "the focus section… bottom left corner of the half c
- 213 Speed batch 12/6 (2026-12-06 13:30, Julius: picked all three remaining non-UI speed gaps; calendar UI / stopwa
- 223 STATE.md before the D4 diet (2026-12-06, archived verbatim; 🧪 items ≤ 12/2 count as working unless reported)
- 326 Dev-speed batch D1–D6 (2026-12-06 13:35, Julius: "spare usage, keep it rolling"; OPTIMIZATION_PLAN Decisions)
- 334 S1: Restore from 🗄 Archived on the Cloud Function (2026-12-06 15:40, "keep it rolling")
- 336 Timer C: lane tap + overlap (2026-12-06, follows "Timer tab + event ▶ + thread lines")
- 344 Focus dictation stops early (2026-12-06 14:28, Julius; Samsung + Gboard)
- 347 History column removed (2026-12-06, Julius; New Tasks row 48)
- 356 Timer: hold → Delete button + durations in words (2026-12-06 22:00, Julius)
- 363 Timer edit card (2026-12-07, Julius: "Toggl Track style", keep it rolling)
- 371 Timer blocks from comma lists (2026-12-07 07:18, Julius; built 07:45, "keep it rolling")
- 379 Event list view: comma titles as a vertical list (2026-12-07 08:24, Julius; BUILT 2026-12-08, see bottom)
- 384 ↑ Promote Unordered → Ordered (2026-12-07 08:38, Julius)
- 388 Tracks friction batch — main view (2026-12-07 22:49, Julius: "keep it rolling", 10 items, dark first, phone + 
- 402 Tracks cells lit + title copies + Focus past ticks + drag "Invalid start time" (2026-12-08 00:01–00:05, Julius
- 409 Tracks caret jumps (2026-12-08 07:37, Julius: "every time I try to click anywhere, I get put to the beginning…
- 415 Focus "Goals for Today" + tighter lines (2026-12-08 08:10, Julius: New Tasks row "Goals for today", "keep it r
- 420 Prev: Upcoming days + drag between days; ↻ by the date (2026-12-08 08:29–08:30, Julius: "do B" = the 12/6 09:4
- 426 Prev: edge scroll while dragging (2026-12-08 09:03, Julius: "D")
- 429 3D: edge flip while dragging (2026-12-08 ~10:30, Julius: next = "C (3D edge auto-scroll)"; 11/30 "Not done: dr
- 433 Tracks back to simple (2026-12-08 10:13, Julius: "forget about the styling of the title… number to the left… o
- 439 Event list view — built (2026-12-08 ~12:30, Julius picked it over the stale STATE "Timer C", which was built 1
- 446 Outside timed events in the All day box + Today button (2026-12-08 12:35–12:40, Julius: "tasks added via AI to
- 452 Tracks: one container + tapped-task cell (2026-12-08 12:44, Julius: "the only cell that should be showing is t
- 458 S3: calendar saves touch one month (2026-12-08 ~13:50, Julius: "everything on the list for the optimizations… 
- 462 S2: Send to a day on the database (2026-12-08 ~14:10, optimization run)
- 465 D2: Index_Cards split (2026-12-08 ~14:40, optimization run)
- 469 Scheduled calendars + one day per trackpad swipe (2026-12-08 13:48, Julius: "when I do one scroll… it's always
- 474 D2: Index_Extras + Index_Css split (2026-12-08 ~15:45, optimization run)
- 478 Quick add mic (2026-12-08 14:32, Julius: "do all of those… keep it rolling" = wrap-up option D; New Tasks row 
- 483 Timer groups, Toggl-style (2026-12-08 ~17:10, wrap-up option C "timer next step", unattended)
- 487 Voice add (watch quick-add, phone step) + ramble split (2026-12-08 ~18:00, Julius: "everything else that you c
- 495 Timer: untracked gaps (2026-12-08 ~18:40, timer next step 2; New Tasks "nightly unaccounted-time view (passive
- 500 Watch app (watch quick-add, watch step) (2026-12-08 ~19:20, unattended run; plan = "Watch quick-add route" 12/
- 508 Evening speed batch (2026-12-08 ~20:00, Julius: "any more optimizations… database and speeds")
- 512 Spare-usage batch 1 (2026-12-08 evening, Julius: "build up something… backlog time… whatever will make it more
- 515 Whole-app ↻ + function fallback drill (2026-12-08 17:25, Julius: "the refresh button… upper left… should be a 
- 519 C1: offline calendar ticks + new tasks (2026-12-08 ~19:00, "keep going… usage")
- 526 Tracks: no container, wider indents, bold titles (2026-12-08 19:19, Julius: "unless it is clicked and activate
- 530 Queued after optimizations: Tracks number + count spacing (2026-12-08 21:13, Julius: "hold those for now until
- 535 Tracks: cells at the bottom back (2026-12-08 21:23, Julius: "I didn't want to get rid of those cells at the bo
- 539 Tracks categories as cells (2026-12-08 21:31–21:40, Julius: "more space between categories… a dividing line… p
- 545 Tracks number right of the buttons + wider count gap (2026-12-08 22:11, queued at 21:13, Julius: "that number 
- 549 P13 step 1: src/ feature files generate Index parts (2026-12-08 ~22:20, Julius: "C and B")
- 555 P13 step 2: every client part ≥ 50 KB comes from src/ (2026-12-08 ~22:35)
- 561 P13 step 3: PWA shim + Code.gs from src/ (2026-12-08 ~22:45, Julius: "do all those optimizations")
- 565 P12 fast logic tests + P6 test files from src/ (2026-12-08 ~23:00)
- 570 Backlog run after the dev pipeline (2026-12-08 23:00, Julius: "do the ones that are not done")
- 578 D14 design tokens (2026-12-09 morning, implemented + tested in smoke; no visual change by design)
- 585 Tracks always-open line (2026-12-09 09:47, Julius; implemented, 🧪)
- 590 Dev speed B / A / E (2026-12-09 10:12, Julius picked B + A + E, then C + D as own sessions)
- 596 D20 dead CSS (2026-12-09 ~11:15, "keep it rolling"; implemented, ✅ no visual change)
- 602 D21 Tracks CSS (2026-12-09 ~11:30; implemented, ✅ no visual change)
- 607 Focus tab day header + earlier-day ticks (2026-12-09, Julius)
- 612 B5 / E2 / unseen-CSS check (2026-12-09 ~12:45, Julius: "All here, keep rolling", E2 plan first)
- 617 Dev speed F / G / H (2026-12-09 ~13:10, Julius: "do all of those"; implemented, ✅)
- 622 One main view: move the old view's tabs in (2026-12-09 13:33, Julius; decided, not built — own session)
- 636 One main view: built (2026-12-09 evening, Claude, unattended) + removal list
- 664 Tracks outlines + number moves the track (2026-12-11, Julius: "get rid of the individual cell showing unless i
- 675 Calendar messages float bottom-right (2026-12-11 08:22, Julius: "when there's a change in the app and it's sav
- 678 Prev: one direction + lit drop day (2026-12-11 16:24, Julius: "keep the sorting the same way… a new day appear
- 683 Today button state + day offset, timeline label gap, Tracks open-task text (2026-12-11 08:31–08:32, Julius; im
- 688 Focus top day uniform + date commas (2026-12-11 08:35, Julius: "make it look like the rest of the previous day
- 693 Fun tab minimal (2026-12-11 08:58, Julius: "that whole first section, including the started category date, jus
- 698 Timer details card + compact blocks (2026-12-11 09:30, Julius: "click on the ones created as calendar events, 
- 704 Timer lane: wider boxes, events move aside only where they overlap (2026-12-11 10:10, Julius: "make the area o
- 710 Timer blocks = one entry (2026-12-11 10:27, Julius: "you're timing… individual sections of the block of work i
- 718 Bulk ↑ batched (2026-12-11)
- 727 Dailies routines: ↻ uncheck all (2026-12-12, Julius: stretching + strengthening under Dailies, day dropdowns, 
- 731 ＋ = mic with a send beside it, ⏱ lined up, tabs clipped (2026-12-12 11:04, Julius: "the tabs… going past the b
- 735 Open cover leaked the calendar panel (2026-12-12, Julius: "when I start up the app, it's still kind of jumping
- 739 Tracks ▾ folds in place (2026-12-12, Julius: "When I collapse the task list on tracks, the very top things suc
- 744 Drag a track by its number (2026-12-12, Julius picked "Whole tracks": "click and drag to reorder where a speci
- 747 Event checkbox menu buttons (2026-12-13, Julius: "delete is just delete… just backlog… bigger buttons… colored
- 751 ＋ mic / ⏱ round 2 (2026-12-12 16:05, Julius: "the timer button… cut off by the border… more uniform… a little 
- 757 Timer tab compact
- 763 Quick add ✂ split at commas (2026-12-13, Julius: "a parse button that divides up all the tasks in commas, beca
- 769 Tracks text = copy, menu on checkbox (2026-12-13, Julius: "lock all that right click or hold click functionali
- 782 Tracks format menu back + dense lists (2026-12-13 16:22, Julius: "I also want to be able to see that menu… to 
- 790 Just did button
- 795 Watch an event countdown (2026-12-13 09:47, Julius: "click that event… a button, like a crosshair, which is ba
- 799 Faster open from the home screen (2026-12-13, Julius: "it takes a while to open… a couple second delay… kind o
- 806 Faster open, round 2 (2026-12-13 10:11, Julius: "do all of that and try to find more things to speed this up… 
- 817 Faster updates after a change (2026-12-13 20:45, Julius: "Is there any way of speeding up the updating process
- 829 Auto Up next (2026-12-13 22:32, Julius: "certain calendar events and certain calendars, the repeating tasks… l
- 837 Short events fit more title (2026-12-13 22:50, Julius: "when the calendar is pretty narrow, small events only 
- 843 Auto Up next, check + fix (2026-12-13 23:38, Julius: "Can you check that? I don't know if it's working properl
- 848 Up next = real blocks (2026-12-14 00:57, Julius: "just show it as a block like in the previous days. So I can 
- 851 ＋⏱ Add to timer (2026-12-13 20:53, Julius: "another button… not right next to [▶]… appends the event name to t
- 858 Subtasks under tasks (2026-12-14 07:52, Julius: "the event section, I should be able to place things like subt
- 866 Back-to-back links on every pair (2026-12-14 07:50, Julius: "some of them aren't working… a small little diago
- 872 Subtasks: nest by hand in the All day box (2026-12-14 15:43, Julius: "nest it using… holding and clicking, or 
- 877 Nest landing line (2026-12-14 08:21, Julius: "an indicator… when I click and hold and drag… a line to indicate
- 882 Done without time (2026-12-14 16:49, Julius: "click on the left of it like a checkbox… to mark it as done with
- 887 Timer tab grows the task log (2026-12-14 17:11, Julius: "if I click the timer tab button, it should make the w
- 891 ＋ Next block (2026-12-14 09:08, Julius: "a spot to add another task to the bottom of the current block. I want
- 896 Timer tab batch, mic, tomorrow row (2026-12-15, New Tasks "Timer tab batch" + "Tracks mic" + "open tomorrow + 
- 907 Keyboard mic in Tracks / every tab (2026-12-16, Julius: "Pressing mic button on phone still doesn't work in tr
- 911 Compact event card, hold / right-click → timer, Auto Up next off (2026-12-16, Julius: "click a calendar event…
- 917 Timer block length + crowded events (2026-12-16, Julius: "previous timer entries… longer than they should be o
- 920 Up next panel + event tap dead zone (2026-12-16 16:05, Julius: "a dividing line between what's up next and wha
- 925 Event menu timer buttons did nothing (2026-12-16 16:57, Julius: "the start timer stuff, when I click the event
- 929 ☀️ Mobility order (2026-12-16)
- 931 ✂ while running → one Up next block (2026-12-16 17:11, Julius: "when I click add, it goes to the inbox properl
- 935 Updates = manual press (2026-12-16 17:43, Julius: "Don't auto-update, just pop up the same as usual, but it ha
- 939 Tracks indents = Prev (2026-12-16 18:08, Julius: "make the indenting of tracks match the same indenting of pre
- 945 Block parts ✓ / ✕ (2026-12-17 00:26, Julius: "a task is incompleted or completed… if I click it, it's just goi
- 953 ✂ while running = expand in place (2026-12-16 16:27, Julius: "When I press scissors on a running timer, it sho
- 957 Block start / end in the block card; Start keeps length (2026-12-17, Julius: "when I click on a time block on 
- 962 [x] parts = done · + under the open parts (2026-12-17 02:40, Julius: "[] check Tyler message, [x] respond to T
- 972 Box split (2026-12-17 07:37, Julius: "at the very beginning of the string, if you see a checkbox, that will be
- 977 Live timer sync (2026-12-17 19:34, Julius: "Put a refresh button in the timer tab… if I start it on the phone 
- 981 ☀️ under 🌙 (2026-12-18, Julius: "day mobility, it's at the bottom under night mobility. That's where the refr
- 984 Event + timer = one block (2026-12-18 08:39, Julius: "If I have a timer running, or if I have text in the inpu
- 990 Wake catch-up + Timer ↻ (2026-12-18 17:47, Julius: "once I turn it on, the site is basically not live… I need 
- 996 Timer under the calendar (2026-12-18 18:39, Julius: "when I have a running timer. Put the running timer inform
- 1004 Desktop mic network (2026-12-18 19:08, Julius: "on desktop … I press the mic button on the bottom right … for 
- 1009 Watch timer remote (2026-12-19 20:51, Julius: "use the timer portion of this app and connect it to my watch… w
- 1020 Timer: Skip → Later, ○ hold target (2026-12-20 17:31, Julius: "when I hold-click the section to the left of a 
- 1024 Timer drag (2026-12-21 17:56, Julius: "in the up next section… and in general for the timer, drag to rearrange
- 1029 Block stays after the last task (2026-12-21 18:36, Julius: "when I add or end the final task of a list, it sho
- 1035 Tracks never join (2026-12-21 22:27 UTC, Julius: "I backspaced a line above it, and now it's become part of th
- 1040 Timer drag 2: the next block spot + calendar events (2026-12-22 01:01, Julius: "drag in tasks to a block to cr
- 1047 ↓ Later on All day tasks (2026-12-22 02:17 UTC, Julius: "in the calendar events… an up arrow to get it into th
- 1050 Timer box tap on the phone (2026-12-22, Julius: "When I click on the timer calendar events… it doesn't open or
- 1054 Later blocks + Later order (2026-12-22 02:42, Julius: "When I drag tasks into each other from the later area i
- 1062 Delete a timer part (2026-12-22 17:43 UTC, Julius: "Remove the Next Block section and add a delete so I can ju
- 1066 Unfinished timer tasks → Later (2026-12-23 02:06 UTC, Julius: "any incomplete tasks, when I have an active tim
- 1071 Later list: edit + scroll (2026-12-23 02:16 UTC, Julius: "I should still be able to edit a timer entry in the 
- 1075 Up next + Later = one list (2026-12-23 02:52 UTC, Julius: "Incorporate the up next section with the later sect
- 1081 Prev Today = the All day box (2026-12-23, Julius: "the today section should have whatever the current state is
- 1087 New task box: bigger 🎤 ➤ ✕ (2026-12-23 08:12, Julius: "make them bigger. Don't make the surrounding input box
- 1090 Everything is "Later"; blocks boxed (2026-12-23 16:12 UTC, Julius: "for the up next and later section, just ca
- 1095 Watch: ＋ append, Stop at the bottom (2026-12-23 16:17 UTC, Julius: "no send button if there's already a timer 
- 1099 Timer total in the calendar header (2026-12-24 16:07 UTC, Julius: "show the total for the day, the total amoun
- 1111 Focus: "Goals for Today" removed (2026-12-24, Julius: "take out the goals for today's section, leave it an emp
- 1116 Event card ▶ = add while a timer runs (2026-12-24 23:44 UTC, Julius: "when there's already a task running, jus
- 1120 Focus text whiter + full empty lines (2026-12-27, Julius: "make that gray font a little bit whiter. It's a lit
- 1124 Clickable links (2026-12-27, Julius: "insert hyperlinks into text, or make it clickable as well. Either of tho
- 1131 Hold an item to drag it in Tracks + Focus (2026-12-28, Julius: "in the tracks section. I should be able to hol
- 1139 Copy / cut / paste items in Tracks + Focus (2026-12-28, Julius: "it keeps the cells when I highlight the whole
- 1150 Later ↷ = drag handle (2026-12-28 21:17, Julius: "Make sure I can hold and drag on the checkbox area, the bubb
- 1156 Faster open, round 3 (2026-12-29, Julius: "it's really just the opening of it in the very beginning"; implemen
- 1163 Faster open, round 4 (2026-12-29, Julius: "What else can we improve on this?" / "Look around for more options.
- 1169 Timer: type in place + Start while running (2026-12-30, Julius: "when I'm trying to type into the input box, i
- 1176 Log time: past event → timer entry (2026-12-31, Julius: "a walking block from 1:45 to 2:45. If I accidentally 

## Functions (one per line: name file:line)

### Drafts.html

- fwDrafts Drafts.html:4
- unique Drafts.html:7
- notify Drafts.html:8
- fail Drafts.html:9
- parse Drafts.html:10
- init Drafts.html:15
- keyFor Drafts.html:22
- put Drafts.html:23
- ack Drafts.html:31
- list Drafts.html:36
- discard Drafts.html:41
- adopt Drafts.html:46
- exportData Drafts.html:52

### Index.html

- deviceType Index.html:21
- saved Index.html:30
- current Index.html:31
- darkStyle Index.html:32
- collect Index.html:38
- apply Index.html:57
- set Index.html:67
- fwTheme Index.html:68
- __FW_INITIAL__ Index.html:362
- __FW_BUILD__ Index.html:363
- __FW_RELEASE__ Index.html:364
- got Index.html:373

### Index_CalBacklog.html

- cellPick Index_CalBacklog.html:4
- dropPrev Index_CalBacklog.html:7
- prevMove Index_CalBacklog.html:11
- unhide Index_CalBacklog.html:16
- extFadDrop Index_CalBacklog.html:21
- start Index_CalBacklog.html:23
- move Index_CalBacklog.html:24
- end Index_CalBacklog.html:25
- fwTaskLogDrop Index_CalBacklog.html:34
- dropBacklog Index_CalBacklog.html:35
- blSendReqs Index_CalBacklog.html:51
- __fwBlPending Index_CalBacklog.html:64
- done Index_CalBacklog.html:65
- doneReal Index_CalBacklog.html:68
- __fwBlFast Index_CalBacklog.html:72
- putBack Index_CalBacklog.html:75
- blSendToday Index_CalBacklog.html:83
- canBacklog Index_CalBacklog.html:87
- lineEvent Index_CalBacklog.html:88
- sendToBacklog Index_CalBacklog.html:89
- drop Index_CalBacklog.html:96
- blSendMany Index_CalBacklog.html:101
- blSelSet Index_CalBacklog.html:109
- blSelBar Index_CalBacklog.html:110
- gEnd Index_CalBacklog.html:131
- blMenu Index_CalBacklog.html:136
- item Index_CalBacklog.html:140
- day Index_CalBacklog.html:147
- undoToast Index_CalBacklog.html:159
- undoHide Index_CalBacklog.html:167
- undoCommit Index_CalBacklog.html:168
- undoStart Index_CalBacklog.html:173
- undoNow Index_CalBacklog.html:178
- fwUndo Index_CalBacklog.html:186
- blPutBack Index_CalBacklog.html:187
- blOut Index_CalBacklog.html:188
- blDone Index_CalBacklog.html:189
- __fwBlPending Index_CalBacklog.html:197
- blRemove Index_CalBacklog.html:204
- sendDay Index_CalBacklog.html:214
- dayLbl Index_CalBacklog.html:219
- waitCard Index_CalBacklog.html:221
- dropCard Index_CalBacklog.html:227
- blTapSend Index_CalBacklog.html:228
- fwSendToDay Index_CalBacklog.html:237
- bhEnd Index_CalBacklog.html:240
- mv Index_CalBacklog.html:247

### Index_CalCard.html

- focusSet Index_CalCard.html:7
- bsheetOn Index_CalCard.html:17
- cardOpenMark Index_CalCard.html:19
- sheetSync Index_CalCard.html:20
- sheetClose Index_CalCard.html:29
- end Index_CalCard.html:45
- popAt Index_CalCard.html:48
- ico Index_CalCard.html:100
- linkify Index_CalCard.html:105
- swRunNow Index_CalCard.html:106
- swGoBtn Index_CalCard.html:107
- logSpan Index_CalCard.html:111
- logEvent Index_CalCard.html:117
- showDetail Index_CalCard.html:122
- iconBtn Index_CalCard.html:127
- calsMainId Index_CalCard.html:185
- cardErr Index_CalCard.html:186
- evElFor Index_CalCard.html:187
- reopenKept Index_CalCard.html:192
- cardRun Index_CalCard.html:200
- cardAllDay Index_CalCard.html:213
- cardEvDay Index_CalCard.html:234
- cardMoveDay Index_CalCard.html:235
- lineToDay Index_CalCard.html:242
- tomorrowLA Index_CalCard.html:251
- moveDayReq Index_CalCard.html:252
- cardColor Index_CalCard.html:267
- cardDone Index_CalCard.html:276
- L Index_CalCard.html:315
- newOp Index_CalCard.html:316
- flash Index_CalCard.html:320
- newFormOpen Index_CalCard.html:325
- outsideCloses Index_CalCard.html:326
- openForm Index_CalCard.html:327
- dtDay Index_CalCard.html:351
- dtMin Index_CalCard.html:352
- dtTime Index_CalCard.html:353
- dtHm Index_CalCard.html:354
- dtLen Index_CalCard.html:355
- dtHtml Index_CalCard.html:359
- dd Index_CalCard.html:361
- tt Index_CalCard.html:362
- row Index_CalCard.html:366
- dtPaint Index_CalCard.html:373
- tpClose Index_CalCard.html:380
- tpShow Index_CalCard.html:381
- g Index_CalCard.html:385
- tpPick Index_CalCard.html:399
- formFromRange Index_CalCard.html:420
- newEvent Index_CalCard.html:427
- etinFit Index_CalCard.html:436
- finePointer Index_CalCard.html:438
- editEvent Index_CalCard.html:439
- readForm Index_CalCard.html:447
- g Index_CalCard.html:448
- errText Index_CalCard.html:460
- save Index_CalCard.html:461
- qsave Index_CalCard.html:497
- qformOf Index_CalCard.html:514
- g Index_CalCard.html:519
- g Index_CalCard.html:528
- fastDelete Index_CalCard.html:545
- back Index_CalCard.html:551
- askDelete Index_CalCard.html:559
- doDelete Index_CalCard.html:567

### Index_CalEvents.html

- ceDayOn Index_CalEvents.html:21
- ceIsHidden Index_CalEvents.html:33
- ceHideSave Index_CalEvents.html:37
- ceHideLoad Index_CalEvents.html:43
- ceOptHtml Index_CalEvents.html:53
- ceDayScroll Index_CalEvents.html:71
- ceDayHtml Index_CalEvents.html:77
- band Index_CalEvents.html:83
- col Index_CalEvents.html:93
- ink Index_CalEvents.html:94
- flush Index_CalEvents.html:97
- ceStep Index_CalEvents.html:122
- ceHourMin Index_CalEvents.html:125
- ceDayRescale Index_CalEvents.html:126
- ceListFolded Index_CalEvents.html:139
- ceSortMode Index_CalEvents.html:140
- ceAddForm Index_CalEvents.html:143
- ceDevRead Index_CalEvents.html:150
- ceDevWrite Index_CalEvents.html:151
- ceDevGet Index_CalEvents.html:160
- ceDevSet Index_CalEvents.html:161
- ceDevDrop Index_CalEvents.html:162
- calRowCat Index_CalEvents.html:169
- calRowAttrs Index_CalEvents.html:174
- saveCalMeta Index_CalEvents.html:180
- ceSearchWords Index_CalEvents.html:199
- fwCeRedraw Index_CalEvents.html:207
- loadCenterCalendar Index_CalEvents.html:208
- draw Index_CalEvents.html:214
- checkbox Index_CalEvents.html:225
- row Index_CalEvents.html:227
- bySubject Index_CalEvents.html:229
- allDayRow Index_CalEvents.html:241
- byUrgency Index_CalEvents.html:244
- timedRow Index_CalEvents.html:248
- addHead Index_CalEvents.html:249
- dist Index_CalEvents.html:401
- end Index_CalEvents.html:418
- done Index_CalEvents.html:446
- clearPick Index_CalEvents.html:476
- put Index_CalEvents.html:502
- lock Index_CalEvents.html:519
- loadCalendar Index_CalEvents.html:533
- migrateInboxToBacklog Index_CalEvents.html:542
- setInbox Index_CalEvents.html:557
- renderInbox Index_CalEvents.html:559

### Index_CalPlan.html

- planFolded Index_CalPlan.html:11
- bkOpen Index_CalPlan.html:12
- fmtDay Index_CalPlan.html:13
- pickPlanDay Index_CalPlan.html:14
- loadPlan Index_CalPlan.html:18
- planView Index_CalPlan.html:29
- planItems Index_CalPlan.html:48
- renderPlan Index_CalPlan.html:49
- planOp Index_CalPlan.html:82
- planById Index_CalPlan.html:95
- planAdd Index_CalPlan.html:96
- planCandidates Index_CalPlan.html:103
- openAdd Index_CalPlan.html:114
- renderCands Index_CalPlan.html:126
- openMore Index_CalPlan.html:140
- sheetErr Index_CalPlan.html:153
- planServer Index_CalPlan.html:154
- wall Index_CalPlan.html:237
- moveFail Index_CalPlan.html:238
- ptOf Index_CalPlan.html:242
- allDayCellAt Index_CalPlan.html:243
- schMove Index_CalPlan.html:249
- evMinutes Index_CalPlan.html:261
- unschedule Index_CalPlan.html:262
- dropSchCopy Index_CalPlan.html:264
- adDropHalf Index_CalPlan.html:269
- dragStopped Index_CalPlan.html:285
- slotReq Index_CalPlan.html:304
- moveEvent Index_CalPlan.html:309
- planDraggable Index_CalPlan.html:332
- planMinutes Index_CalPlan.html:338
- blById Index_CalPlan.html:350
- blLoad Index_CalPlan.html:352
- foldGet Index_CalPlan.html:363
- foldFlip Index_CalPlan.html:364
- blFolded Index_CalPlan.html:365
- blRender Index_CalPlan.html:366
- row Index_CalPlan.html:383
- blToggle Index_CalPlan.html:407
- dropFad Index_CalPlan.html:431

### Index_CalTaskLog.html

- kimTabOn Index_CalTaskLog.html:68
- fullTab Index_CalTaskLog.html:69
- fullTabSet Index_CalTaskLog.html:70
- mvRefFold Index_CalTaskLog.html:100
- mvRender Index_CalTaskLog.html:107
- mvDetach Index_CalTaskLog.html:119
- fade Index_CalTaskLog.html:151
- aiTabEnsure Index_CalTaskLog.html:159
- aiDetach Index_CalTaskLog.html:166
- kimTabSet Index_CalTaskLog.html:167
- kimRender Index_CalTaskLog.html:168
- kimDetach Index_CalTaskLog.html:177
- kimOpenLine Index_CalTaskLog.html:187
- kimLay Index_CalTaskLog.html:194
- kimLaySoon Index_CalTaskLog.html:207
- kimWatch Index_CalTaskLog.html:208
- kimBtnLine Index_CalTaskLog.html:218
- kimHours Index_CalTaskLog.html:226
- kimHourMenu Index_CalTaskLog.html:231
- item Index_CalTaskLog.html:236
- kimSend Index_CalTaskLog.html:242
- sendNow Index_CalTaskLog.html:254
- focDow Index_CalTaskLog.html:282
- focPadOf Index_CalTaskLog.html:283
- focPrevRender Index_CalTaskLog.html:288
- focFmt Index_CalTaskLog.html:292
- focPrevTick Index_CalTaskLog.html:323
- focTabOn Index_CalTaskLog.html:341
- focBs Index_CalTaskLog.html:342
- focFind Index_CalTaskLog.html:343
- focSendHome Index_CalTaskLog.html:350
- focGoalTitle Index_CalTaskLog.html:356
- focGoalLine Index_CalTaskLog.html:375
- focGoalsOff Index_CalTaskLog.html:376
- focRender Index_CalTaskLog.html:383
- focDetach Index_CalTaskLog.html:404
- focWatch Index_CalTaskLog.html:422
- focLaySoon Index_CalTaskLog.html:429
- focOpen Index_CalTaskLog.html:430
- focLay Index_CalTaskLog.html:437
- focSend Index_CalTaskLog.html:448
- focBtnLine Index_CalTaskLog.html:458
- buyTabOn Index_CalTaskLog.html:478
- buyItem Index_CalTaskLog.html:479
- key Index_CalTaskLog.html:481
- buyMsg Index_CalTaskLog.html:484
- buyRender Index_CalTaskLog.html:485
- buyDetach Index_CalTaskLog.html:496
- prevAhead Index_CalTaskLog.html:524
- prevDay Index_CalTaskLog.html:525
- prevFrom Index_CalTaskLog.html:526
- prevTo Index_CalTaskLog.html:527
- prevItems Index_CalTaskLog.html:531
- prevToday Index_CalTaskLog.html:544
- prevCanMove Index_CalTaskLog.html:554
- prevTitle Index_CalTaskLog.html:555
- prevLoad Index_CalTaskLog.html:558
- prevSoon Index_CalTaskLog.html:568
- prevRender Index_CalTaskLog.html:569
- dowOf Index_CalTaskLog.html:583
- row Index_CalTaskLog.html:585
- dayHtml Index_CalTaskLog.html:592
- tdHtml Index_CalTaskLog.html:602
- sec Index_CalTaskLog.html:610
- set Index_CalTaskLog.html:643
- prevSend Index_CalTaskLog.html:652
- unhide Index_CalTaskLog.html:659
- prevMoveAll Index_CalTaskLog.html:664
- go Index_CalTaskLog.html:665
- prevDayAt Index_CalTaskLog.html:671
- prevDropDay Index_CalTaskLog.html:673
- peSpeed Index_CalTaskLog.html:683
- peTick Index_CalTaskLog.html:687
- peStart Index_CalTaskLog.html:689
- peMove Index_CalTaskLog.html:690
- peMark Index_CalTaskLog.html:695
- peEnd Index_CalTaskLog.html:697
- fwPrevDrop Index_CalTaskLog.html:705
- blWidth Index_CalTaskLog.html:707
- blMode Index_CalTaskLog.html:708
- blPlace Index_CalTaskLog.html:720

### Index_Calendar.html

- cpvFix Index_Calendar.html:51
- cpvNext Index_Calendar.html:52
- cpvPick Index_Calendar.html:54
- off Index_Calendar.html:62
- btnOf Index_Calendar.html:68
- stop Index_Calendar.html:71
- maxW Index_Calendar.html:80
- clamp Index_Calendar.html:81
- apply Index_Calendar.html:82
- fit Index_Calendar.html:83
- fwCalWidthApply Index_Calendar.html:89
- move Index_Calendar.html:93
- up Index_Calendar.html:96
- refreshState Index_Calendar.html:111
- lsGet Index_Calendar.html:119
- lsSet Index_Calendar.html:120
- esc Index_Calendar.html:121
- isOpen Index_Calendar.html:122
- setState Index_Calendar.html:124
- loadScript Index_Calendar.html:130
- zoneCache Index_Calendar.html:139
- loadLibs Index_Calendar.html:148
- evHoldMs Index_Calendar.html:159
- saveStart Index_Calendar.html:174
- saveEnd Index_Calendar.html:175
- settleSoon Index_Calendar.html:176
- sendSaveMs Index_Calendar.html:185
- addDays Index_Calendar.html:198
- weekOf Index_Calendar.html:199
- daysIn Index_Calendar.html:200
- todayLA Index_Calendar.html:202
- windowFor Index_Calendar.html:204
- evSpan Index_Calendar.html:206
- overlaps Index_Calendar.html:212
- covered Index_Calendar.html:213
- fresh Index_Calendar.html:214
- cacheApply Index_Calendar.html:215
- cacheGet Index_Calendar.html:227
- fwCalCached Index_Calendar.html:228
- sig Index_Calendar.html:229
- cacheSave Index_Calendar.html:230
- softColor Index_Calendar.html:246
- mix Index_Calendar.html:255
- urgRank Index_Calendar.html:261
- ordKeyOf Index_Calendar.html:266
- isLife Index_Calendar.html:270
- isOrd Index_Calendar.html:271
- ordNum Index_Calendar.html:273
- toFc Index_Calendar.html:274
- dropWhenReal Index_Calendar.html:287
- tick Index_Calendar.html:289
- withPlaced Index_Calendar.html:299
- placeReal Index_Calendar.html:307
- __fwPlaceReal Index_Calendar.html:309
- adCmp Index_Calendar.html:318
- adDayList Index_Calendar.html:320
- adPlace Index_Calendar.html:324
- set Index_Calendar.html:328
- __fwAdOrder Index_Calendar.html:341
- subNest Index_Calendar.html:355
- up Index_Calendar.html:358
- isKid Index_Calendar.html:359
- add Index_Calendar.html:362
- subParTitle Index_Calendar.html:368
- subKids Index_Calendar.html:370
- rawOf Index_Calendar.html:378
- subSet Index_Calendar.html:380
- subPick Index_Calendar.html:394
- subPickEnd Index_Calendar.html:398
- fwSub Index_Calendar.html:411
- addSch Index_Calendar.html:412
- schOrig Index_Calendar.html:420
- canRun Index_Calendar.html:421
- bgRefresh Index_Calendar.html:424
- redrawWhenSafe Index_Calendar.html:436
- refetchFresh Index_Calendar.html:447
- cacheReplace Index_Calendar.html:455
- fetchRange Index_Calendar.html:463
- warmUp Index_Calendar.html:496
- fmtWhen Index_Calendar.html:503

### Index_CardsDrag.html

- editorOf Index_CardsDrag.html:4
- tcGripPlace Index_CardsDrag.html:10
- startPoint Index_CardsDrag.html:11
- isKim Index_CardsDrag.html:42
- ownLine Index_CardsDrag.html:43
- unmark Index_CardsDrag.html:56
- holdCancel Index_CardsDrag.html:57
- holdTarget Index_CardsDrag.html:64
- typing Index_CardsDrag.html:70
- holdStart Index_CardsDrag.html:94
- holdReady Index_CardsDrag.html:106
- pickWord Index_CardsDrag.html:138
- block Index_CardsDrag.html:150
- begin Index_CardsDrag.html:157
- beginCal Index_CardsDrag.html:190
- finishCal Index_CardsDrag.html:216
- wantLevel Index_CardsDrag.html:237
- urgRowSrc Index_CardsDrag.html:247
- urgTargetAt Index_CardsDrag.html:255
- kimKeepTracks Index_CardsDrag.html:287
- targetAt Index_CardsDrag.html:295
- move Index_CardsDrag.html:331
- placeIndicator Index_CardsDrag.html:338
- shown Index_CardsDrag.html:370
- scrollerAt Index_CardsDrag.html:383
- autoScroll Index_CardsDrag.html:392
- finish Index_CardsDrag.html:404
- mode Index_CardsDrag.html:497
- get Index_CardsDrag.html:498
- show Index_CardsDrag.html:499
- apply Index_CardsDrag.html:500

### Index_CardsPanes.html

- all Index_CardsPanes.html:7
- mark Index_CardsPanes.html:8
- tsecNow Index_CardsPanes.html:49
- tsecIsToday Index_CardsPanes.html:50
- tsecOf Index_CardsPanes.html:53
- tsecKey Index_CardsPanes.html:57
- tsecLevel Index_CardsPanes.html:58
- tsecIsTask Index_CardsPanes.html:59
- tsecStampNew Index_CardsPanes.html:61
- tsecTrimTop Index_CardsPanes.html:70
- blank Index_CardsPanes.html:73
- tsecArrange Index_CardsPanes.html:83
- tsecPlaceAi Index_CardsPanes.html:128
- tsecToggled Index_CardsPanes.html:137
- clamp Index_CardsPanes.html:160
- apply Index_CardsPanes.html:161
- load Index_CardsPanes.html:162
- save Index_CardsPanes.html:163
- resetSplitBars Index_CardsPanes.html:165
- barOf Index_CardsPanes.html:169
- alignOne Index_CardsPanes.html:170
- alignSplits Index_CardsPanes.html:183
- alignSplitBars Index_CardsPanes.html:184
- splitBarRestore Index_CardsPanes.html:185
- wire Index_CardsPanes.html:191
- end Index_CardsPanes.html:218
- setDiv Index_CardsPanes.html:261
- apply Index_CardsPanes.html:280
- applyDayLines Index_CardsPanes.html:293
- odDate Index_CardsPanes.html:303
- T Index_CardsPanes.html:304
- setH Index_CardsPanes.html:306
- rowFor Index_CardsPanes.html:313
- insertBlank Index_CardsPanes.html:314
- loadToward Index_CardsPanes.html:328
- odApply Index_CardsPanes.html:344
- odGo Index_CardsPanes.html:367
- odDate Index_CardsPanes.html:370
- blocksDock Index_CardsPanes.html:376
- odApply Index_CardsPanes.html:394
- odGo Index_CardsPanes.html:395
- focusDock Index_CardsPanes.html:399
- step Index_CardsPanes.html:414
- setOn Index_CardsPanes.html:418
- base Index_CardsPanes.html:435
- st Index_CardsPanes.html:442
- padEl Index_CardsPanes.html:443
- clean Index_CardsPanes.html:444
- schedule Index_CardsPanes.html:445
- save Index_CardsPanes.html:450
- merge Index_CardsPanes.html:503
- odPadSave Index_CardsPanes.html:521
- odPadHash Index_CardsPanes.html:523
- odPadTheirs Index_CardsPanes.html:524
- odPadUnsaved Index_CardsPanes.html:525
- odPadFlush Index_CardsPanes.html:526
- base Index_CardsPanes.html:532
- st Index_CardsPanes.html:539
- el Index_CardsPanes.html:540
- clean Index_CardsPanes.html:541
- schedule Index_CardsPanes.html:542
- save Index_CardsPanes.html:547
- merge Index_CardsPanes.html:591
- odThoughtSave Index_CardsPanes.html:604
- odThoughtHash Index_CardsPanes.html:605
- odThoughtTheirs Index_CardsPanes.html:606
- odThoughtUnsaved Index_CardsPanes.html:607
- odThoughtFlush Index_CardsPanes.html:608

### Index_Extras.html

- q Index_Extras.html:9
- ownerOf Index_Extras.html:11
- boxOf Index_Extras.html:12
- isOn Index_Extras.html:13
- setOn Index_Extras.html:14
- newTid Index_Extras.html:18
- copies Index_Extras.html:20
- edit Index_Extras.html:29
- toHistory Index_Extras.html:31
- addHistory Index_Extras.html:41
- todayStr Index_Extras.html:54
- sweepPlans Index_Extras.html:55
- tidToggled Index_Extras.html:60
- reconcile Index_Extras.html:73
- tidAnyOn Index_Extras.html:82
- PRI Index_Extras.html:87
- liveLines Index_Extras.html:88
- fwTasks Index_Extras.html:89
- add Index_Extras.html:92
- tidSet Index_Extras.html:135
- tidRetitle Index_Extras.html:145
- tidPlace Index_Extras.html:152
- later Index_Extras.html:173
- watch Index_Extras.html:174
- blocksPad Index_Extras.html:184
- tidMirror Index_Extras.html:185
- lvl Index_Extras.html:201
- calTaskLine Index_Extras.html:220
- tidMenuRow Index_Extras.html:231
- mk Index_Extras.html:233
- fcTitle Index_Extras.html:245
- title Index_Extras.html:246
- isTitle Index_Extras.html:287
- isBlank Index_Extras.html:288
- groups Index_Extras.html:289
- divInk Index_Extras.html:301
- draw Index_Extras.html:306
- schedule Index_Extras.html:330
- isNext Index_Extras.html:336
- blkPaint Index_Extras.html:337
- todayIso Index_Extras.html:356
- ensureNext Index_Extras.html:357
- boxTitle Index_Extras.html:404
- shown Index_Extras.html:405
- boxes Index_Extras.html:407
- marks Index_Extras.html:418
- draw Index_Extras.html:429
- schedule Index_Extras.html:457
- tboxPaint Index_Extras.html:463
- tboxTitle Index_Extras.html:471

### Index_ExtrasBlocks.html

- run Index_ExtrasBlocks.html:14
- today Index_ExtrasBlocks.html:15
- status Index_ExtrasBlocks.html:16
- rid Index_ExtrasBlocks.html:17
- persist Index_ExtrasBlocks.html:23
- merge Index_ExtrasBlocks.html:30
- replay Index_ExtrasBlocks.html:45
- blk Index_ExtrasBlocks.html:48
- stopChild Index_ExtrasBlocks.html:49
- pause Index_ExtrasBlocks.html:50
- start Index_ExtrasBlocks.html:51
- flush Index_ExtrasBlocks.html:79
- pull Index_ExtrasBlocks.html:96
- isTitle Index_ExtrasBlocks.html:107
- isBlank Index_ExtrasBlocks.html:108
- groups Index_ExtrasBlocks.html:109
- lineName Index_ExtrasBlocks.html:119
- isDone Index_ExtrasBlocks.html:120
- idFor Index_ExtrasBlocks.html:121
- dedupe Index_ExtrasBlocks.html:129
- findLine Index_ExtrasBlocks.html:134
- record Index_ExtrasBlocks.html:143
- leaving Index_ExtrasBlocks.html:150
- cur Index_ExtrasBlocks.html:151
- act Index_ExtrasBlocks.html:155
- act0 Index_ExtrasBlocks.html:156
- parseDur Index_ExtrasBlocks.html:187
- correct Index_ExtrasBlocks.html:197
- fmt Index_ExtrasBlocks.html:212
- attach Index_ExtrasBlocks.html:217
- qaLines Index_ExtrasBlocks.html:267
- qaNext Index_ExtrasBlocks.html:280
- qaOpen Index_ExtrasBlocks.html:281
- go Index_ExtrasBlocks.html:289
- fwTimerQuickAdd Index_ExtrasBlocks.html:302
- hm Index_ExtrasBlocks.html:308
- at Index_ExtrasBlocks.html:309
- gapData Index_ExtrasBlocks.html:310
- gapClose Index_ExtrasBlocks.html:339
- gapOpen Index_ExtrasBlocks.html:340
- save Index_ExtrasBlocks.html:354
- fwGaps Index_ExtrasBlocks.html:367
- paint Index_ExtrasBlocks.html:369
- esc Index_ExtrasBlocks.html:441
- appHidden Index_ExtrasBlocks.html:444
- paintAll Index_ExtrasBlocks.html:445
- checkForgot Index_ExtrasBlocks.html:453
- closeMenu Index_ExtrasBlocks.html:468
- topOf Index_ExtrasBlocks.html:471
- wireTitleMenu Index_ExtrasBlocks.html:472
- openMenu Index_ExtrasBlocks.html:488
- swStart Index_ExtrasBlocks.html:518
- swStop Index_ExtrasBlocks.html:523
- swFix Index_ExtrasBlocks.html:531
- swDone Index_ExtrasBlocks.html:535
- swEdit Index_ExtrasBlocks.html:536
- swDel Index_ExtrasBlocks.html:543
- swRec Index_ExtrasBlocks.html:548
- fwTimer Index_ExtrasBlocks.html:554

### Index_ExtrasMisc.html

- edge Index_ExtrasMisc.html:28
- wire Index_ExtrasMisc.html:33
- shown Index_ExtrasMisc.html:49
- items Index_ExtrasMisc.html:50
- bar Index_ExtrasMisc.html:53
- scan Index_ExtrasMisc.html:63
- tuckScan Index_ExtrasMisc.html:84
- watch Index_ExtrasMisc.html:86
- start Index_ExtrasMisc.html:90
- still Index_ExtrasMisc.html:101
- shownBg Index_ExtrasMisc.html:103
- zoom Index_ExtrasMisc.html:111
- padOf Index_ExtrasMisc.html:122
- repaintSecs Index_ExtrasMisc.html:124
- settle Index_ExtrasMisc.html:127
- close Index_ExtrasMisc.html:128
- open Index_ExtrasMisc.html:136
- resolve Index_ExtrasMisc.html:153
- lines Index_ExtrasMisc.html:190
- lineOf Index_ExtrasMisc.html:191
- isLabel Index_ExtrasMisc.html:192
- paint Index_ExtrasMisc.html:193
- pick Index_ExtrasMisc.html:199
- stop Index_ExtrasMisc.html:208
- del Index_ExtrasMisc.html:214
- start Index_ExtrasMisc.html:226
- fwMultiSel Index_ExtrasMisc.html:251
- host Index_ExtrasMisc.html:261
- atTop Index_ExtrasMisc.html:262
- set Index_ExtrasMisc.html:263
- back Index_ExtrasMisc.html:264
- end Index_ExtrasMisc.html:288
- fwEdgeBounce Index_ExtrasMisc.html:291

### Index_ExtrasTimer.html

- laParts Index_ExtrasTimer.html:11
- esc Index_ExtrasTimer.html:12
- fmt Index_ExtrasTimer.html:14
- renameSoon Index_ExtrasTimer.html:20
- bnameSoon Index_ExtrasTimer.html:23
- renameNow Index_ExtrasTimer.html:24
- holdMenuClose Index_ExtrasTimer.html:31
- holdMenu Index_ExtrasTimer.html:34
- delEntry Index_ExtrasTimer.html:54
- holdWire Index_ExtrasTimer.html:63
- laneTap Index_ExtrasTimer.html:101
- swShow Index_ExtrasTimer.html:104
- swShowSet Index_ExtrasTimer.html:105
- entries Index_ExtrasTimer.html:109
- close Index_ExtrasTimer.html:114
- num Index_ExtrasTimer.html:128
- blocks Index_ExtrasTimer.html:149
- blkOf Index_ExtrasTimer.html:166
- boxed Index_ExtrasTimer.html:173
- blkParts Index_ExtrasTimer.html:174
- blkSplit Index_ExtrasTimer.html:178
- doneRec Index_ExtrasTimer.html:179
- blkStart Index_ExtrasTimer.html:181
- blkNext Index_ExtrasTimer.html:193
- tailBlank Index_ExtrasTimer.html:208
- fwSwBlankTail Index_ExtrasTimer.html:210
- fwSwRunBlk Index_ExtrasTimer.html:216
- fwSwLeft Index_ExtrasTimer.html:217
- canGo Index_ExtrasTimer.html:222
- itemGo Index_ExtrasTimer.html:223
- itemAdd Index_ExtrasTimer.html:227
- itemName Index_ExtrasTimer.html:234
- itemDrop Index_ExtrasTimer.html:235
- itemSet Index_ExtrasTimer.html:240
- titleLess Index_ExtrasTimer.html:246
- itemDel Index_ExtrasTimer.html:248
- ckMenu Index_ExtrasTimer.html:254
- done Index_ExtrasTimer.html:256
- fwSwBlock Index_ExtrasTimer.html:262
- qOrder Index_ExtrasTimer.html:268
- runSplit Index_ExtrasTimer.html:272
- blkKnown Index_ExtrasTimer.html:276
- runSplitRecs Index_ExtrasTimer.html:283
- name Index_ExtrasTimer.html:286
- add Index_ExtrasTimer.html:288
- blkQueued Index_ExtrasTimer.html:305
- blkQueue Index_ExtrasTimer.html:306
- laterParts Index_ExtrasTimer.html:318
- laterHave Index_ExtrasTimer.html:319
- fwSwLaterMark Index_ExtrasTimer.html:322
- fwSwLater Index_ExtrasTimer.html:328
- blkNew Index_ExtrasTimer.html:340
- blkTask Index_ExtrasTimer.html:348
- fwSwNewBlock Index_ExtrasTimer.html:352
- blkQGo Index_ExtrasTimer.html:353
- blkDrop Index_ExtrasTimer.html:354
- fwSwDropBlock Index_ExtrasTimer.html:355
- fwSwQueue Index_ExtrasTimer.html:356
- autoMap Index_ExtrasTimer.html:368
- autoPut Index_ExtrasTimer.html:369
- autoKey Index_ExtrasTimer.html:370
- calShort Index_ExtrasTimer.html:371
- calOn Index_ExtrasTimer.html:372
- calSet Index_ExtrasTimer.html:373
- autoOn Index_ExtrasTimer.html:374
- autoSet Index_ExtrasTimer.html:375
- autoAllSet Index_ExtrasTimer.html:379
- fwSwAutoAll Index_ExtrasTimer.html:380
- autoLead Index_ExtrasTimer.html:381
- autoLeadNext Index_ExtrasTimer.html:382
- autoSetHtml Index_ExtrasTimer.html:383
- autoRun Index_ExtrasTimer.html:392
- x0 Index_ExtrasTimer.html:416
- whenS Index_ExtrasTimer.html:417
- fwSwAuto Index_ExtrasTimer.html:421
- fwSwAutoOn Index_ExtrasTimer.html:422
- fwSwAutoSet Index_ExtrasTimer.html:423
- swRunning Index_ExtrasTimer.html:427
- joinC Index_ExtrasTimer.html:430
- swAppend Index_ExtrasTimer.html:435
- oneToBlk Index_ExtrasTimer.html:456
- fwSwRunning Index_ExtrasTimer.html:464
- fwSwAppend Index_ExtrasTimer.html:465
- swAddText Index_ExtrasTimer.html:470
- fwSwAddText Index_ExtrasTimer.html:482
- pieces Index_ExtrasTimer.html:484
- yAt Index_ExtrasTimer.html:492
- ctl Index_ExtrasTimer.html:501
- addPaint Index_ExtrasTimer.html:528
- addSave Index_ExtrasTimer.html:540
- addMic Index_ExtrasTimer.html:545
- swAlign Index_ExtrasTimer.html:554
- wire Index_ExtrasTimer.html:564
- go Index_ExtrasTimer.html:592
- pushApply Index_ExtrasTimer.html:606
- pushSoon Index_ExtrasTimer.html:630
- dayTot Index_ExtrasTimer.html:636
- headTot Index_ExtrasTimer.html:640
- paint Index_ExtrasTimer.html:651
- hm Index_ExtrasTimer.html:731
- hhmm Index_ExtrasTimer.html:733
- laMs Index_ExtrasTimer.html:734
- durIn Index_ExtrasTimer.html:744
- closeCard Index_ExtrasTimer.html:754
- openCard Index_ExtrasTimer.html:755
- q Index_ExtrasTimer.html:780
- cardB Index_ExtrasTimer.html:801
- cardOk Index_ExtrasTimer.html:802
- cardFill Index_ExtrasTimer.html:803
- set Index_ExtrasTimer.html:805
- cardChange Index_ExtrasTimer.html:814
- cardSave Index_ExtrasTimer.html:829
- cardTick Index_ExtrasTimer.html:841
- closeBlk Index_ExtrasTimer.html:854
- bcardHtml Index_ExtrasTimer.html:855
- bcardKey Index_ExtrasTimer.html:870
- openBlkCard Index_ExtrasTimer.html:871
- bcardTick Index_ExtrasTimer.html:895
- blkSpan Index_ExtrasTimer.html:910
- blkTime Index_ExtrasTimer.html:915
- say Index_ExtrasTimer.html:918
- GHOST Index_ExtrasTimer.html:937
- ghostSave Index_ExtrasTimer.html:939
- iinSave Index_ExtrasTimer.html:942
- tmRoll Index_ExtrasTimer.html:957
- tmRollSet Index_ExtrasTimer.html:958
- tmSyncNow Index_ExtrasTimer.html:967
- end Index_ExtrasTimer.html:970
- tmQHideSet Index_ExtrasTimer.html:979
- tmGaps Index_ExtrasTimer.html:980
- tmGapsSet Index_ExtrasTimer.html:981
- gapX Index_ExtrasTimer.html:982
- gapXAdd Index_ExtrasTimer.html:983
- fwTmGaps Index_ExtrasTimer.html:984
- tmSplitApply Index_ExtrasTimer.html:985
- tmSplitWire Index_ExtrasTimer.html:987
- mv Index_ExtrasTimer.html:993
- up Index_ExtrasTimer.html:995
- fwTmRoll Index_ExtrasTimer.html:1000
- tmGrow Index_ExtrasTimer.html:1003
- todayGaps Index_ExtrasTimer.html:1006
- gapGuess Index_ExtrasTimer.html:1017
- gapFill Index_ExtrasTimer.html:1027
- fwSwLog Index_ExtrasTimer.html:1036
- hm Index_ExtrasTimer.html:1040
- didParse Index_ExtrasTimer.html:1049
- didAdd Index_ExtrasTimer.html:1058
- hm Index_ExtrasTimer.html:1065
- fwSwDidParse Index_ExtrasTimer.html:1070
- fwSwDid Index_ExtrasTimer.html:1071
- pvPaint Index_ExtrasTimer.html:1073
- splitDim Index_ExtrasTimer.html:1080
- FOLDI Index_ExtrasTimer.html:1081
- skList Index_ExtrasTimer.html:1087
- k Index_ExtrasTimer.html:1088
- skGroups Index_ExtrasTimer.html:1094
- qUnits Index_ExtrasTimer.html:1103
- skUnitH Index_ExtrasTimer.html:1108
- row Index_ExtrasTimer.html:1109
- skSave Index_ExtrasTimer.html:1121
- skGroupItems Index_ExtrasTimer.html:1123
- unitFix Index_ExtrasTimer.html:1126
- newUnit Index_ExtrasTimer.html:1127
- unitPut Index_ExtrasTimer.html:1128
- laterApply Index_ExtrasTimer.html:1137
- lgSet Index_ExtrasTimer.html:1140
- dragSrc Index_ExtrasTimer.html:1161
- dragAt Index_ExtrasTimer.html:1171
- R Index_ExtrasTimer.html:1174
- LN Index_ExtrasTimer.html:1175
- uid Index_ExtrasTimer.html:1176
- gapAt Index_ExtrasTimer.html:1177
- dragDrop Index_ExtrasTimer.html:1203
- put Index_ExtrasTimer.html:1212
- dgOff Index_ExtrasTimer.html:1250
- dgEnd Index_ExtrasTimer.html:1251
- dgBegin Index_ExtrasTimer.html:1257
- dgEdge Index_ExtrasTimer.html:1265
- dgMark Index_ExtrasTimer.html:1271
- dgFollow Index_ExtrasTimer.html:1275
- dgDown Index_ExtrasTimer.html:1278
- dgMove Index_ExtrasTimer.html:1281
- evClear Index_ExtrasTimer.html:1302
- evHover Index_ExtrasTimer.html:1303
- fwTmEvHover Index_ExtrasTimer.html:1308
- evFcMove Index_ExtrasTimer.html:1310
- fwTmEvDrop Index_ExtrasTimer.html:1313
- fwTmDrag Index_ExtrasTimer.html:1317
- tmDockSet Index_ExtrasTimer.html:1326
- tmDock Index_ExtrasTimer.html:1329
- tdMax Index_ExtrasTimer.html:1341
- tmDockFit Index_ExtrasTimer.html:1342
- tmDockFoot Index_ExtrasTimer.html:1355
- tmDockFootWire Index_ExtrasTimer.html:1364
- save Index_ExtrasTimer.html:1366
- tmDockGrip Index_ExtrasTimer.html:1375
- mv Index_ExtrasTimer.html:1380
- up Index_ExtrasTimer.html:1381
- fwTmDock Index_ExtrasTimer.html:1387
- listPaint Index_ExtrasTimer.html:1388
- listPaintIn Index_ExtrasTimer.html:1395
- itemsH Index_ExtrasTimer.html:1514
- keep Index_ExtrasTimer.html:1559
- gk Index_ExtrasTimer.html:1569
- rowH Index_ExtrasTimer.html:1571
- gapH Index_ExtrasTimer.html:1582
- gapsBefore Index_ExtrasTimer.html:1585
- drawU Index_ExtrasTimer.html:1586
- fwSwPaint Index_ExtrasTimer.html:1671

### Index_Layout.html

- isOpen Index_Layout.html:18
- set Index_Layout.html:19
- fwRefDrawer Index_Layout.html:26
- endSize Index_Layout.html:42
- drawerW Index_Layout.html:64
- follow Index_Layout.html:65
- unfollow Index_Layout.html:66
- endSwipe Index_Layout.html:89
- mirror Index_Layout.html:104
- hidden Index_Layout.html:121
- set Index_Layout.html:122
- fwToolbarHide Index_Layout.html:127
- holdMs Index_Layout.html:129
- cancel Index_Layout.html:135
- holdMs Index_Layout.html:148
- kimEd Index_Layout.html:149
- kimShown Index_Layout.html:150
- lvSet Index_Layout.html:151
- blank Index_Layout.html:152
- cardLines Index_Layout.html:153
- push Index_Layout.html:159
- lineFrom Index_Layout.html:160
- dropInto Index_Layout.html:182
- gap Index_Layout.html:187
- fwRefToKim Index_Layout.html:202
- clearMarks Index_Layout.html:204
- arm Index_Layout.html:205
- startDrag Index_Layout.html:212
- move Index_Layout.html:225
- finish Index_Layout.html:242
- titleOf Index_Layout.html:261
- set Index_Layout.html:307

### Store.gs

- storeBackend_ Store.gs:39
- storeDbReady_ Store.gs:53
- storeDbWhy_ Store.gs:71
- req_ Store.gs:81
- dec_ Store.gs:92
- enc_ Store.gs:102
- patch Store.gs:115
- patchPaths Store.gs:120
- query Store.gs:125
- patchMany Store.gs:133
- listAll Store.gs:145
- storeChangedSince_ Store.gs:160
- storeLocked_ Store.gs:171
- storeWriteCols_ Store.gs:186
- storeProps_ Store.gs:203
- svc Store.gs:204
- sheetFirst Store.gs:233
- lay_ Store.gs:254
- sheet_ Store.gs:259
- ensureCol_ Store.gs:263
- cols_ Store.gs:267
- all Store.gs:275
- seed_ Store.gs:302
- unmirrored_ Store.gs:334
- mirror Store.gs:341
- range Store.gs:373
- layRange_ Store.gs:419
- get Store.gs:430
- set Store.gs:448
- sheetSet_ Store.gs:465
- peekTasks Store.gs:491
- rec_ Store.gs:515
- row_ Store.gs:519
- docFields_ Store.gs:524
- put_ Store.gs:532
- fromDoc_ Store.gs:542
- seed_ Store.gs:547
- unmirrored_ Store.gs:557
- sheetList_ Store.gs:563
- list Store.gs:568
- get Store.gs:580
- update Store.gs:594
- add Store.gs:604
- addMany Store.gs:612
- setSorts Store.gs:618
- setAllExpanded Store.gs:631
- tree Store.gs:642
- remove Store.gs:653
- peekConfirm Store.gs:659
- mirror Store.gs:667
- sheetList_ Store.gs:704
- list Store.gs:712
- add Store.gs:724
- remove Store.gs:731
- sheet_ Store.gs:747
- sheetList_ Store.gs:759
- row_ Store.gs:773
- seed_ Store.gs:779
- list Store.gs:789
- write Store.gs:796
- remove Store.gs:811
- mirror Store.gs:824
- links_ Store.gs:844
- link Store.gs:853
- setLink Store.gs:857
- fromProps_ Store.gs:874
- all Store.gs:880
- write_ Store.gs:892
- put Store.gs:898
- pruneProps_ Store.gs:907
- mirror Store.gs:912
- get Store.gs:934
- put Store.gs:938
- put Store.gs:957
- docFrom_ Store.gs:964
- seed_ Store.gs:969
- mirror Store.gs:983
- sheet_ Store.gs:1013
- rows Store.gs:1026
- add Store.gs:1031
- publish Store.gs:1047
- rows Store.gs:1061
- ops Store.gs:1066
- append Store.gs:1071
- putDb_ Store.gs:1088
- dbEvents Store.gs:1100
- seed_ Store.gs:1107
- mirror Store.gs:1118
- sheet_ Store.gs:1136
- sheetRead_ Store.gs:1141
- read Store.gs:1147
- write Store.gs:1157
- mirror Store.gs:1165
- docs_ Store.gs:1195
- get Store.gs:1202
- set Store.gs:1214
- seed_ Store.gs:1225
- mirror Store.gs:1239
- sync Store.gs:1258
- events Store.gs:1286
- mirror Store.gs:1296
- storeMirror Store.gs:1316
- firebaseSetup Store.gs:1338
- ss_ Store.gs:1356
- setupWorkspace Store.gs:1359
- ensureSetup_ Store.gs:1385
- ensureDayRange_ Store.gs:1414
- hasDate Store.gs:1444
- getOrCreateSheet_ Store.gs:1509
- findDayRow_ Store.gs:1533
- readDoneToday_ Store.gs:1562
- referenceRowMap_ Store.gs:1579
- readConfirmCard_ Store.gs:1597

### StudyLog.gs

- studyWindow_ StudyLog.gs:38
- studyMinutesBetween_ StudyLog.gs:44
- studyCount_ StudyLog.gs:49
- studyResult_ StudyLog.gs:55
- studyClip_ StudyLog.gs:62
- studySegments_ StudyLog.gs:68
- studyLoggable_ StudyLog.gs:110
- studyGroups_ StudyLog.gs:112
- studyTotals_ StudyLog.gs:123
- studyBlockHtml_ StudyLog.gs:135
- sub StudyLog.gs:152
- studyShortDate_ StudyLog.gs:183
- studyReview_ StudyLog.gs:190
- studyReviewRows_ StudyLog.gs:234
- studyPutBlock_ StudyLog.gs:243
- isOurs StudyLog.gs:245
- syncStudyLog_ StudyLog.gs:255

### Timer.gs

- timerRowToEvent_ Timer.gs:12
- getTimerEvents Timer.gs:23
- saveTimerEvents Timer.gs:39

### functions/ai-core.mjs

- nextWd functions/ai-core.mjs:19
- tidy functions/ai-core.mjs:20
- toMin functions/ai-core.mjs:112
- hhmm functions/ai-core.mjs:113
- tidyQ functions/ai-core.mjs:140
- day functions/ai-core.mjs:144
- time functions/ai-core.mjs:145
- config functions/ai-core.mjs:158
- readStats functions/ai-core.mjs:166
- freshStats functions/ai-core.mjs:167
- push functions/ai-core.mjs:173

### functions/cal-core.mjs

- offsetMin functions/cal-core.mjs:26
- parts functions/cal-core.mjs:39
- apiTimes functions/cal-core.mjs:72
- endOf functions/cal-core.mjs:77
- priv functions/cal-core.mjs:84
- clean functions/cal-core.mjs:85
- find functions/cal-core.mjs:91
- copyMeta functions/cal-core.mjs:106
- list functions/cal-core.mjs:111
- writable functions/cal-core.mjs:113
- monthOfId functions/cal-core.mjs:123
- oldEntry functions/cal-core.mjs:124
- look functions/cal-core.mjs:128
- idMonths functions/cal-core.mjs:135
- panel functions/cal-core.mjs:143
- editMonth functions/cal-core.mjs:166
- intoCopy functions/cal-core.mjs:174
- intoCopyMany functions/cal-core.mjs:176
- hits functions/cal-core.mjs:181
- patchCopy functions/cal-core.mjs:202
- pool functions/cal-core.mjs:222
- metaKey functions/cal-core.mjs:231
- editMeta functions/cal-core.mjs:232
- urgColor functions/cal-core.mjs:244
- withCopy functions/cal-core.mjs:251
- timeRefused functions/cal-core.mjs:255
- recurringEdit functions/cal-core.mjs:256
- recurringEdit0 functions/cal-core.mjs:259
- planOn functions/cal-core.mjs:283
- linkOf functions/cal-core.mjs:284
- linkParts functions/cal-core.mjs:285
- rowsWhere functions/cal-core.mjs:286
- stamp functions/cal-core.mjs:291
- writeRow functions/cal-core.mjs:292
- editMap functions/cal-core.mjs:297
- relink functions/cal-core.mjs:308
- relinkOut functions/cal-core.mjs:320
- shiftTo functions/cal-core.mjs:326
- mv functions/cal-core.mjs:332
- notFound functions/cal-core.mjs:335
- opKey functions/cal-core.mjs:342
- blItems functions/cal-core.mjs:343
- blPending functions/cal-core.mjs:352
- blMark functions/cal-core.mjs:353
- blTakeOut functions/cal-core.mjs:359
- blUid functions/cal-core.mjs:370
- blEvId functions/cal-core.mjs:371
- sameEvent functions/cal-core.mjs:372
- blPlace functions/cal-core.mjs:374
- createOne functions/cal-core.mjs:402
- one functions/cal-core.mjs:441
- fail functions/cal-core.mjs:442
- one functions/cal-core.mjs:732
- fail functions/cal-core.mjs:738
- del functions/cal-core.mjs:829
- marker functions/cal-core.mjs:840
- pull functions/cal-core.mjs:923
- drop functions/cal-core.mjs:956

### functions/index.mjs

- ai functions/index.mjs:25
- calendar functions/index.mjs:30

### functions/timer-core.mjs

- isSw functions/timer-core.mjs:10
- num functions/timer-core.mjs:11
- clean functions/timer-core.mjs:12
- close functions/timer-core.mjs:28
- qOrder functions/timer-core.mjs:74
- lk functions/timer-core.mjs:93
- st functions/timer-core.mjs:123
- parts functions/timer-core.mjs:124
- name functions/timer-core.mjs:140
- doneRec functions/timer-core.mjs:141
- queue functions/timer-core.mjs:142
- next functions/timer-core.mjs:150
- blank functions/timer-core.mjs:161
- go functions/timer-core.mjs:162
- next functions/timer-core.mjs:170
- item functions/timer-core.mjs:176
- later functions/timer-core.mjs:183
- say functions/timer-core.mjs:198
- lgo functions/timer-core.mjs:223
- routine functions/timer-core.mjs:237
- now functions/timer-core.mjs:248
- rid functions/timer-core.mjs:249
- events functions/timer-core.mjs:250
- calToday functions/timer-core.mjs:257
- fadCals functions/timer-core.mjs:265
- save functions/timer-core.mjs:268
- view functions/timer-core.mjs:278

### functions/watch-core.mjs

- sha functions/watch-core.mjs:8
- now functions/watch-core.mjs:13
- rand functions/watch-core.mjs:14
- keys functions/watch-core.mjs:15

### tools/pwa/ai.js.txt

- mount tools/pwa/ai.js.txt:117
- micLoc tools/pwa/ai.js.txt:128
- didStart tools/pwa/ai.js.txt:130
- didEnd tools/pwa/ai.js.txt:144
- didStop tools/pwa/ai.js.txt:152
- fwDidTap tools/pwa/ai.js.txt:153
- fwMicOk tools/pwa/ai.js.txt:154
- fwMicTo tools/pwa/ai.js.txt:155
- el tools/pwa/ai.js.txt:164
- open tools/pwa/ai.js.txt:165
- close tools/pwa/ai.js.txt:169
- fabTap tools/pwa/ai.js.txt:181
- save tools/pwa/ai.js.txt:203
- restore tools/pwa/ai.js.txt:204
- hint tools/pwa/ai.js.txt:209
- bubble tools/pwa/ai.js.txt:210
- remember tools/pwa/ai.js.txt:217
- newId tools/pwa/ai.js.txt:220
- send tools/pwa/ai.js.txt:221
- run tools/pwa/ai.js.txt:229
- fail tools/pwa/ai.js.txt:246
- addRetry tools/pwa/ai.js.txt:252
- refresh tools/pwa/ai.js.txt:257
- stats tools/pwa/ai.js.txt:261
- sec tools/pwa/ai.js.txt:265
- grow tools/pwa/ai.js.txt:277
- stopMic tools/pwa/ai.js.txt:287
- fwAiDock tools/pwa/ai.js.txt:302
- fwAiUndock tools/pwa/ai.js.txt:310
- fwAiSpark tools/pwa/ai.js.txt:317
- VSR tools/pwa/ai.js.txt:326
- vbuild tools/pwa/ai.js.txt:346
- vonGet tools/pwa/ai.js.txt:368
- vonSet tools/pwa/ai.js.txt:369
- vshow tools/pwa/ai.js.txt:370
- vstate tools/pwa/ai.js.txt:371
- vopen tools/pwa/ai.js.txt:376
- vclose tools/pwa/ai.js.txt:377
- vlisten tools/pwa/ai.js.txt:378
- vtrack tools/pwa/ai.js.txt:394
- vtrackAdd tools/pwa/ai.js.txt:399
- norm tools/pwa/ai.js.txt:401
- vsend tools/pwa/ai.js.txt:414
- vpair tools/pwa/ai.js.txt:432
- vundo tools/pwa/ai.js.txt:442
- fwVoiceAdd tools/pwa/ai.js.txt:451

### tools/pwa/sw.js.txt

- setTimeout tools/pwa/sw.js.txt:16
- isPinnedLib tools/pwa/sw.js.txt:28
- net tools/pwa/sw.js.txt:46

### tracker/App.html

- lsGet tracker/App.html:177
- lsSet tracker/App.html:178
- load tracker/App.html:179
- save tracker/App.html:189
- scheduleSync tracker/App.html:197
- sync tracker/App.html:198
- paintSync tracker/App.html:222
- editing tracker/App.html:228
- esc tracker/App.html:234
- now tracker/App.html:235
- minOf tracker/App.html:236
- hm tracker/App.html:237
- cat tracker/App.html:238
- cats tracker/App.html:239
- catColor tracker/App.html:240
- catOptions tracker/App.html:241
- toast tracker/App.html:245
- act tracker/App.html:250
- val tracker/App.html:254
- fromDT tracker/App.html:255
- shortDate tracker/App.html:256
- paintBar tracker/App.html:263
- lastBlock tracker/App.html:281
- paintBanners tracker/App.html:286
- tick tracker/App.html:300
- blockCard tracker/App.html:314
- viewBlocks tracker/App.html:346
- entryRow tracker/App.html:374
- viewCal tracker/App.html:386
- scrollCal tracker/App.html:432
- endDrag tracker/App.html:457
- act tracker/App.html:465
- stack tracker/App.html:474
- viewDay tracker/App.html:477
- kv tracker/App.html:510
- viewMore tracker/App.html:515
- openSheet tracker/App.html:545
- closeSheet tracker/App.html:546
- setErr tracker/App.html:547
- blockOptions tracker/App.html:549
- manualSheet tracker/App.html:555
- itemOptions tracker/App.html:568
- saveManual tracker/App.html:572
- entrySheet tracker/App.html:584
- saveEntry tracker/App.html:599
- stopAtSheet tracker/App.html:609
- blockMenu tracker/App.html:617
- planSheet tracker/App.html:627
- savePlan tracker/App.html:649
- delPlanSheet tracker/App.html:667
- download tracker/App.html:675
- quick tracker/App.html:792
- act tracker/App.html:795
- render tracker/App.html:864
- ttApp tracker/App.html:886

### tracker/Core.html

- uid tracker/Core.html:18
- pad2 tracker/Core.html:21
- dateOf tracker/Core.html:23
- dayStartMs tracker/Core.html:25
- addDays tracker/Core.html:26
- atMinute tracker/Core.html:27
- weekday tracker/Core.html:28
- tzName tracker/Core.html:29
- Store tracker/Core.html:32
- ensureDefaults tracker/Core.html:91
- cfg tracker/Core.html:95
- assign tracker/Core.html:96
- parseItems tracker/Core.html:100
- parseDuration tracker/Core.html:118
- parseClock tracker/Core.html:129
- isBreakTitle tracker/Core.html:138
- addBlock tracker/Core.html:141
- itemsOf tracker/Core.html:151
- addItems tracker/Core.html:155
- moveItem tracker/Core.html:165
- openEntries tracker/Core.html:175
- running tracker/Core.html:176
- closeRunning tracker/Core.html:177
- openSegment tracker/Core.html:184
- normalize tracker/Core.html:189
- startBlock tracker/Core.html:194
- pause tracker/Core.html:205
- stop tracker/Core.html:206
- resumeLast tracker/Core.html:211
- startItem tracker/Core.html:215
- stopItem tracker/Core.html:226
- completeItem tracker/Core.html:234
- uncompleteItem tracker/Core.html:243
- finishBlock tracker/Core.html:244
- reopenBlock tracker/Core.html:250
- deleteBlock tracker/Core.html:251
- stopAt tracker/Core.html:259
- longRunning tracker/Core.html:264
- stagedBlocks tracker/Core.html:271
- currentBlock tracker/Core.html:274
- quickAdd tracker/Core.html:281
- overlaps tracker/Core.html:297
- addManual tracker/Core.html:306
- editEntry tracker/Core.html:324
- dur tracker/Core.html:339
- clip tracker/Core.html:340
- blockTotals tracker/Core.html:341
- classify tracker/Core.html:357
- unionLength tracker/Core.html:366
- daySummary tracker/Core.html:378
- rangeSummary tracker/Core.html:407
- breakSuggestion tracker/Core.html:418
- addPlan tracker/Core.html:440
- addSeries tracker/Core.html:445
- occurrences tracker/Core.html:453
- splitKey tracker/Core.html:471
- editOccurrence tracker/Core.html:473
- deleteOccurrence tracker/Core.html:498
- findOcc tracker/Core.html:506
- startPlanned tracker/Core.html:513
- planVsActual tracker/Core.html:524
- findEntries tracker/Core.html:532
- csvCell tracker/Core.html:547
- iso tracker/Core.html:548
- entriesCsv tracker/Core.html:549
- fmt tracker/Core.html:559
- clock tracker/Core.html:565

### tracker/Server.gs

- trackerPage_ tracker/Server.gs:11
- trackerInclude_ tracker/Server.gs:17
- trackerDb_ tracker/Server.gs:22
- trackerSheet_ tracker/Server.gs:35
- trackerValid_ tracker/Server.gs:44
- trackerSync tracker/Server.gs:53

### src/tracks/01-load-save.js.txt

- clean src/tracks/01-load-save.js.txt:5
- now src/tracks/01-load-save.js.txt:6
- wireBoxes src/tracks/01-load-save.js.txt:7
- schedule src/tracks/01-load-save.js.txt:9
- save src/tracks/01-load-save.js.txt:10
- merge src/tracks/01-load-save.js.txt:26
- lastDayLines src/tracks/01-load-save.js.txt:35
- esc src/tracks/01-load-save.js.txt:56
- catLines src/tracks/01-load-save.js.txt:57
- migrate src/tracks/01-load-save.js.txt:78
- finish src/tracks/01-load-save.js.txt:81
- dailiesLines src/tracks/01-load-save.js.txt:93
- dailiesToTrack src/tracks/01-load-save.js.txt:114
- dailiesSoon src/tracks/01-load-save.js.txt:132
- fwDailiesToTrack src/tracks/01-load-save.js.txt:133
- kimTrackHeads src/tracks/01-load-save.js.txt:136
- lv src/tracks/01-load-save.js.txt:138
- fwKimTrackHeads src/tracks/01-load-save.js.txt:152
- kimTitleGaps src/tracks/01-load-save.js.txt:157
- fwKimTitleGaps src/tracks/01-load-save.js.txt:166
- kimTitleRejoin src/tracks/01-load-save.js.txt:171
- load src/tracks/01-load-save.js.txt:186

### src/tracks/02-undo.js.txt

- kLines src/tracks/02-undo.js.txt:5
- kText src/tracks/02-undo.js.txt:6
- fwKimReload src/tracks/02-undo.js.txt:32

### src/tracks/03-paint-groups.js.txt

- kimTrackNodes src/tracks/03-paint-groups.js.txt:6
- kimMoveTrack src/tracks/03-paint-groups.js.txt:7
- blank src/tracks/03-paint-groups.js.txt:14
- kimMoveMenu src/tracks/03-paint-groups.js.txt:21
- kimTrackDragStart src/tracks/03-paint-groups.js.txt:39
- boxOf src/tracks/03-paint-groups.js.txt:41
- move src/tracks/03-paint-groups.js.txt:42
- up src/tracks/03-paint-groups.js.txt:54
- fwKimMoveTrack src/tracks/03-paint-groups.js.txt:62
- paintGroups src/tracks/03-paint-groups.js.txt:63
- blank src/tracks/03-paint-groups.js.txt:68
- kcNumOf src/tracks/03-paint-groups.js.txt:100
- kimArrLeft src/tracks/03-paint-groups.js.txt:189
- fwKimArrLeft src/tracks/03-paint-groups.js.txt:190

### src/tracks/04-completed.js.txt

- kdFold src/tracks/04-completed.js.txt:7
- kdKey src/tracks/04-completed.js.txt:8
- kdLayout src/tracks/04-completed.js.txt:9
- isHead src/tracks/04-completed.js.txt:11
- blank src/tracks/04-completed.js.txt:12
- isOpenTask src/tracks/04-completed.js.txt:38
- caretIn src/tracks/04-completed.js.txt:39
- fwKimDoneLayout src/tracks/04-completed.js.txt:79
- kdFoldFlip src/tracks/04-completed.js.txt:80
- kdMenu src/tracks/04-completed.js.txt:85
- item src/tracks/04-completed.js.txt:88
- kdDeleteAll src/tracks/04-completed.js.txt:98
- put src/tracks/04-completed.js.txt:106

### src/tracks/05-recurring.js.txt

- kimRecurring src/tracks/05-recurring.js.txt:7
- kimRecurring src/tracks/05-recurring.js.txt:8
- recurGroup src/tracks/05-recurring.js.txt:9
- untickLines src/tracks/05-recurring.js.txt:12
- set src/tracks/05-recurring.js.txt:16
- after src/tracks/05-recurring.js.txt:17
- recurReset src/tracks/05-recurring.js.txt:23
- kimRecurLine src/tracks/05-recurring.js.txt:27
- recurBox src/tracks/05-recurring.js.txt:28
- kimRecurWrap src/tracks/05-recurring.js.txt:31
- kimRecurRect src/tracks/05-recurring.js.txt:46
- fwKimRecurRect src/tracks/05-recurring.js.txt:54
- kimRecurToEnd src/tracks/05-recurring.js.txt:57
- kimUncheckAll src/tracks/05-recurring.js.txt:70
- kimTickedIn src/tracks/05-recurring.js.txt:71
- fwKimUncheckAll src/tracks/05-recurring.js.txt:72

### src/tracks/06-item-menu.js.txt

- kLv src/tracks/06-item-menu.js.txt:7
- kUnit src/tracks/06-item-menu.js.txt:8
- kName src/tracks/06-item-menu.js.txt:9
- kAfterEdit src/tracks/06-item-menu.js.txt:10
- kUndo src/tracks/06-item-menu.js.txt:11
- kTakeOut src/tracks/06-item-menu.js.txt:15
- kimItemDelete src/tracks/06-item-menu.js.txt:20
- kArchHead src/tracks/06-item-menu.js.txt:27
- kimItemArchive src/tracks/06-item-menu.js.txt:28
- fwKimAddTo src/tracks/06-item-menu.js.txt:45
- fwKimBoxItems src/tracks/06-item-menu.js.txt:68
- add src/tracks/06-item-menu.js.txt:70
- inArch src/tracks/06-item-menu.js.txt:79
- fwKimUnbox src/tracks/06-item-menu.js.txt:86
- kimSubtitle src/tracks/06-item-menu.js.txt:108
- fwKimSubtitle src/tracks/06-item-menu.js.txt:116
- kHasKids src/tracks/06-item-menu.js.txt:117
- kimRecurToggle src/tracks/06-item-menu.js.txt:122
- fwKimRecurToggle src/tracks/06-item-menu.js.txt:132
- fwKimFoldItems src/tracks/06-item-menu.js.txt:133
- fwKimText src/tracks/06-item-menu.js.txt:157
- fwKimHold src/tracks/06-item-menu.js.txt:165
- onRecur src/tracks/06-item-menu.js.txt:188

### src/tracks/07-focus-pins.js.txt

- isBlankK src/tracks/07-focus-pins.js.txt:7
- kfGroups src/tracks/07-focus-pins.js.txt:8
- kfLayout src/tracks/07-focus-pins.js.txt:10
- isTaskOnly src/tracks/07-focus-pins.js.txt:38
- kfSoon src/tracks/07-focus-pins.js.txt:40
- fwKimFocusLayout src/tracks/07-focus-pins.js.txt:42

### src/tracks/08-chips-setup.js.txt

- kcOpen src/tracks/08-chips-setup.js.txt:13
- kcSave src/tracks/08-chips-setup.js.txt:14
- kcTitle src/tracks/08-chips-setup.js.txt:17
- kcIsList src/tracks/08-chips-setup.js.txt:18
- kcStamp src/tracks/08-chips-setup.js.txt:20

### src/tracks/09-title-copies.js.txt

- kimTitleCopies src/tracks/09-title-copies.js.txt:7
- fwKimTitleCopies src/tracks/09-title-copies.js.txt:48

### src/tracks/10-chips-layout.js.txt

- kcLayout src/tracks/10-chips-layout.js.txt:1
- kcSoon src/tracks/10-chips-layout.js.txt:59
- kcHoldOff src/tracks/10-chips-layout.js.txt:69
- kcHead src/tracks/10-chips-layout.js.txt:70
- kcDropAt src/tracks/10-chips-layout.js.txt:71
- kcClearMarks src/tracks/10-chips-layout.js.txt:73
- kcMoveChip src/tracks/10-chips-layout.js.txt:74
- fwKimChipMove src/tracks/10-chips-layout.js.txt:81
- kcEnd src/tracks/10-chips-layout.js.txt:97
- fwKimChipColor src/tracks/10-chips-layout.js.txt:108
- fwKimMinimize src/tracks/10-chips-layout.js.txt:126
- fwKimChipLayout src/tracks/10-chips-layout.js.txt:134

### src/tracks/11-new-track-wiring.js.txt

- kimNewTrack src/tracks/11-new-track-wiring.js.txt:3
- fwKimNewTrack src/tracks/11-new-track-wiring.js.txt:17
- kdRun src/tracks/11-new-track-wiring.js.txt:19
- kdSoon src/tracks/11-new-track-wiring.js.txt:21
- fwKimDoneLayout src/tracks/11-new-track-wiring.js.txt:23
- repaint src/tracks/11-new-track-wiring.js.txt:24
- kimRepaintGroups src/tracks/11-new-track-wiring.js.txt:25
- squeezeBlanks src/tracks/11-new-track-wiring.js.txt:36
- kimSave src/tracks/11-new-track-wiring.js.txt:47
- kimUnsaved src/tracks/11-new-track-wiring.js.txt:48
- kimFlush src/tracks/11-new-track-wiring.js.txt:49
- start src/tracks/11-new-track-wiring.js.txt:51

### src/tracks/12-tapped-cell.js.txt

- lvl src/tracks/12-tapped-cell.js.txt:6
- lineAt src/tracks/12-tapped-cell.js.txt:8
- paint src/tracks/12-tapped-cell.js.txt:14
- __fwKimCell src/tracks/12-tapped-cell.js.txt:37
- soon src/tracks/12-tapped-cell.js.txt:39
- fwKimCellPaint src/tracks/12-tapped-cell.js.txt:44

### src/cards/01-script.html.txt

- apply src/cards/01-script.html.txt:5
- apply src/cards/01-script.html.txt:23
- applyTint src/cards/01-script.html.txt:38
- applyDays src/cards/01-script.html.txt:53
- apply src/cards/01-script.html.txt:75
- apply src/cards/01-script.html.txt:94
- lum src/cards/01-script.html.txt:115
- check src/cards/01-script.html.txt:126
- scan src/cards/01-script.html.txt:133
- flush src/cards/01-script.html.txt:139

### src/cards/02-reference-only-padding.js.txt

- set src/cards/02-reference-only-padding.js.txt:4
- cardCatRegex src/cards/02-reference-only-padding.js.txt:56
- cleanCardCats src/cards/02-reference-only-padding.js.txt:61
- setCardCats src/cards/02-reference-only-padding.js.txt:71
- tcLvl src/cards/02-reference-only-padding.js.txt:102
- tcText src/cards/02-reference-only-padding.js.txt:103

### src/cards/03-explicit-tag-at-the.js.txt

- cardCatHits src/cards/03-explicit-tag-at-the.js.txt:6
- cardCatFromName src/cards/03-explicit-tag-at-the.js.txt:25
- cardCatTag src/cards/03-explicit-tag-at-the.js.txt:33
- cardCatEnsure src/cards/03-explicit-tag-at-the.js.txt:45
- cardCatScore src/cards/03-explicit-tag-at-the.js.txt:71
- guessCardCat src/cards/03-explicit-tag-at-the.js.txt:84
- isHeaderLike src/cards/03-explicit-tag-at-the.js.txt:92
- tlFrac src/cards/03-explicit-tag-at-the.js.txt:102
- cardEditors src/cards/03-explicit-tag-at-the.js.txt:103
- setAttr src/cards/03-explicit-tag-at-the.js.txt:104
- refreshCards src/cards/03-explicit-tag-at-the.js.txt:109
- flush src/cards/03-explicit-tag-at-the.js.txt:127

### src/cards/04-card-edges-add-little.js.txt

- refreshAllCards src/cards/04-card-edges-add-little.js.txt:5
- updateDash src/cards/04-card-edges-add-little.js.txt:8
- reviewDate src/cards/04-card-edges-add-little.js.txt:47
- renderReview src/cards/04-card-edges-add-little.js.txt:51
- lvl src/cards/04-card-edges-add-little.js.txt:59
- isDone src/cards/04-card-edges-add-little.js.txt:61
- txt src/cards/04-card-edges-add-little.js.txt:62
- line src/cards/04-card-edges-add-little.js.txt:66
- list src/cards/04-card-edges-add-little.js.txt:67
- byUrg src/cards/04-card-edges-add-little.js.txt:82
- setLevel src/cards/04-card-edges-add-little.js.txt:112
- txt src/cards/04-card-edges-add-little.js.txt:116
- isDone src/cards/04-card-edges-add-little.js.txt:117

### src/cards/05-main-point-in-bold.js.txt

- drLineHtml src/cards/05-main-point-in-bold.js.txt:2
- collect src/cards/05-main-point-in-bold.js.txt:11
- draw src/cards/05-main-point-in-bold.js.txt:27
- pct src/cards/05-main-point-in-bold.js.txt:57
- plural src/cards/05-main-point-in-bold.js.txt:58
- summaryHtml src/cards/05-main-point-in-bold.js.txt:59
- name src/cards/05-main-point-in-bold.js.txt:61
- gDesc src/cards/05-main-point-in-bold.js.txt:71
- renderDayReview src/cards/05-main-point-in-bold.js.txt:88

### src/cards/06-title-lines.js.txt

- flattenLooseLines src/cards/06-title-lines.js.txt:13
- plainBox src/cards/06-title-lines.js.txt:17
- isTitleLine src/cards/06-title-lines.js.txt:53
- isParentTask src/cards/06-title-lines.js.txt:54
- isEmptyLine src/cards/06-title-lines.js.txt:59
- isSecStop src/cards/06-title-lines.js.txt:66
- titleCovered src/cards/06-title-lines.js.txt:67
- lv src/cards/06-title-lines.js.txt:91
- kimIsTrackHead src/cards/06-title-lines.js.txt:109
- kimBlankLine src/cards/06-title-lines.js.txt:110
- kimPlainHead src/cards/06-title-lines.js.txt:113
- kimIsBreak src/cards/06-title-lines.js.txt:114
- foldCovered src/cards/06-title-lines.js.txt:115
- titleCompactSum src/cards/06-title-lines.js.txt:125
- setTitleMode src/cards/06-title-lines.js.txt:137
- ensureDaySections src/cards/06-title-lines.js.txt:147

### src/cards/07-adds-whichever-of-morning.js.txt

- addDaySections src/cards/07-adds-whichever-of-morning.js.txt:3
- mk src/cards/07-adds-whichever-of-morning.js.txt:6
- ensureSecGaps src/cards/07-adds-whichever-of-morning.js.txt:23
- blank src/cards/07-adds-whichever-of-morning.js.txt:26
- paintDaySecs src/cards/07-adds-whichever-of-morning.js.txt:68

### src/cards/08-header-line-runs-edge.js.txt

- titleItemLabel src/cards/08-header-line-runs-edge.js.txt:33
- txt src/cards/08-header-line-runs-edge.js.txt:34
- histItemLabel src/cards/08-header-line-runs-edge.js.txt:46
- histList src/cards/08-header-line-runs-edge.js.txt:50
- HIST_SHUT src/cards/08-header-line-runs-edge.js.txt:61
- histModeButton src/cards/08-header-line-runs-edge.js.txt:65
- histRefresh src/cards/08-header-line-runs-edge.js.txt:69
- histZoom src/cards/08-header-line-runs-edge.js.txt:78
- histZoom src/cards/08-header-line-runs-edge.js.txt:98
- setHistMode src/cards/08-header-line-runs-edge.js.txt:99

### src/cards/09-done-count-on-the.js.txt

- histKey src/cards/09-done-count-on-the.js.txt:13
- histForced src/cards/09-done-count-on-the.js.txt:18
- histIsOpen src/cards/09-done-count-on-the.js.txt:19
- histToggleOpen src/cards/09-done-count-on-the.js.txt:20
- titleSummary src/cards/09-done-count-on-the.js.txt:27
- tsecFolds src/cards/09-done-count-on-the.js.txt:38
- tsecToggleFold src/cards/09-done-count-on-the.js.txt:39
- logTypeOf src/cards/09-done-count-on-the.js.txt:56
- logTypeBuckets src/cards/09-done-count-on-the.js.txt:67
- tsecGroups src/cards/09-done-count-on-the.js.txt:73
- get src/cards/09-done-count-on-the.js.txt:75
- tsecDrawSum src/cards/09-done-count-on-the.js.txt:90
- shutOf src/cards/09-done-count-on-the.js.txt:92
- list src/cards/09-done-count-on-the.js.txt:112
- tsecToggleList src/cards/09-done-count-on-the.js.txt:128

### src/cards/10-title-folds.js.txt

- refreshTsecFolds src/cards/10-title-folds.js.txt:3
- __tlFoldAt src/cards/10-title-folds.js.txt:33
- hxAll src/cards/10-title-folds.js.txt:44
- hxIs src/cards/10-title-folds.js.txt:45
- hxToggle src/cards/10-title-folds.js.txt:46
- hxButton src/cards/10-title-folds.js.txt:53
- histSumBoxes src/cards/10-title-folds.js.txt:58
- __tlFoldAt src/cards/10-title-folds.js.txt:84
- refreshTitleLines src/cards/10-title-folds.js.txt:89
- plainHead src/cards/10-title-folds.js.txt:97

### src/cards/11-list-mini-blank-lines.js.txt

- hiddenEditBlocked src/cards/11-list-mini-blank-lines.js.txt:26
- kimGuardBreak src/cards/11-list-mini-blank-lines.js.txt:62
- stop src/cards/11-list-mini-blank-lines.js.txt:68
- head src/cards/11-list-mini-blank-lines.js.txt:69
- skip src/cards/11-list-mini-blank-lines.js.txt:70
- prev src/cards/11-list-mini-blank-lines.js.txt:71
- none src/cards/11-list-mini-blank-lines.js.txt:72
- drop src/cards/11-list-mini-blank-lines.js.txt:77
- caret src/cards/11-list-mini-blank-lines.js.txt:78
- kimBackspaceCard src/cards/11-list-mini-blank-lines.js.txt:96
- __fwKimBsDel src/cards/11-list-mini-blank-lines.js.txt:136
- titleEditDone src/cards/11-list-mini-blank-lines.js.txt:142
- toggleTitleLine src/cards/11-list-mini-blank-lines.js.txt:148
- toggleTitleFold src/cards/11-list-mini-blank-lines.js.txt:154
- hideTitleModeMenu src/cards/11-list-mini-blank-lines.js.txt:161
- showTitleModeMenu src/cards/11-list-mini-blank-lines.js.txt:162

### src/cards/12-tap-the.js.txt

- hit src/cards/12-tap-the.js.txt:7
- __tlFoldAt src/cards/12-tap-the.js.txt:63
- editorOf src/cards/12-tap-the.js.txt:76
- run src/cards/12-tap-the.js.txt:88
- applyColorMode src/cards/12-tap-the.js.txt:107
- setUrgMark src/cards/12-tap-the.js.txt:112

### src/cards/13-subject-editor-in-options.js.txt

- renderCardCatEditor src/cards/13-subject-editor-in-options.js.txt:2
- plain src/cards/13-subject-editor-in-options.js.txt:8
- fit src/cards/13-subject-editor-in-options.js.txt:16
- upd src/cards/13-subject-editor-in-options.js.txt:18
- setOpen src/cards/13-subject-editor-in-options.js.txt:37
- applyServerCardCats src/cards/13-subject-editor-in-options.js.txt:62
- cardsSyncHeights src/cards/13-subject-editor-in-options.js.txt:69
- addCardSubjectRow src/cards/13-subject-editor-in-options.js.txt:74
- paintHead src/cards/13-subject-editor-in-options.js.txt:104
- fwHoldMs src/cards/13-subject-editor-in-options.js.txt:116
- show src/cards/13-subject-editor-in-options.js.txt:124
- set src/cards/13-subject-editor-in-options.js.txt:125

### src/cal-full/01-full-screen-calendar.js.txt

- canFull src/cal-full/01-full-screen-calendar.js.txt:5
- fullWkSync src/cal-full/01-full-screen-calendar.js.txt:8
- openFull src/cal-full/01-full-screen-calendar.js.txt:21
- openNewest src/cal-full/01-full-screen-calendar.js.txt:40
- fswLeft src/cal-full/01-full-screen-calendar.js.txt:52
- fullVt src/cal-full/01-full-screen-calendar.js.txt:59
- fullStep src/cal-full/01-full-screen-calendar.js.txt:60
- oneView src/cal-full/01-full-screen-calendar.js.txt:69
- goHalf src/cal-full/01-full-screen-calendar.js.txt:74
- go src/cal-full/01-full-screen-calendar.js.txt:76
- closeOrHome src/cal-full/01-full-screen-calendar.js.txt:82

### src/cal-full/02-left-column-calendar-line.js.txt

- flApply src/cal-full/02-left-column-calendar-line.js.txt:7
- move src/cal-full/02-left-column-calendar-line.js.txt:12
- up src/cal-full/02-left-column-calendar-line.js.txt:15
- fadApply src/cal-full/02-left-column-calendar-line.js.txt:32
- fadSoon src/cal-full/02-left-column-calendar-line.js.txt:41
- sunTimes src/cal-full/02-left-column-calendar-line.js.txt:48
- sunStops src/cal-full/02-left-column-calendar-line.js.txt:57
- sunAt src/cal-full/02-left-column-calendar-line.js.txt:63
- sunHsl src/cal-full/02-left-column-calendar-line.js.txt:69
- sunWarm src/cal-full/02-left-column-calendar-line.js.txt:78
- skyStops src/cal-full/02-left-column-calendar-line.js.txt:84
- sunHm src/cal-full/02-left-column-calendar-line.js.txt:88
- sunPaint src/cal-full/02-left-column-calendar-line.js.txt:89
- mOf src/cal-full/02-left-column-calendar-line.js.txt:100
- rgba src/cal-full/02-left-column-calendar-line.js.txt:101

### src/cal-full/03-scheduled-which-calendars.js.txt

- fadMain src/cal-full/03-scheduled-which-calendars.js.txt:8
- fadCalOn src/cal-full/03-scheduled-which-calendars.js.txt:9
- fadCalsLoad src/cal-full/03-scheduled-which-calendars.js.txt:10
- fadCalsSet src/cal-full/03-scheduled-which-calendars.js.txt:15
- fadCalsMenu src/cal-full/03-scheduled-which-calendars.js.txt:19
- fwFadCals src/cal-full/03-scheduled-which-calendars.js.txt:50
- fadRender src/cal-full/03-scheduled-which-calendars.js.txt:51
- row src/cal-full/03-scheduled-which-calendars.js.txt:85
- isArc src/cal-full/03-scheduled-which-calendars.js.txt:94

### src/cal-full/04-today.js.txt

- tmrHidden src/cal-full/04-today.js.txt:27
- tmrList src/cal-full/04-today.js.txt:35
- tmrBase src/cal-full/04-today.js.txt:51
- tmrTo src/cal-full/04-today.js.txt:52
- tmrLbl src/cal-full/04-today.js.txt:53
- tmrFoot src/cal-full/04-today.js.txt:54
- tmrSend src/cal-full/04-today.js.txt:66
- show src/cal-full/04-today.js.txt:75
- end src/cal-full/04-today.js.txt:77
- fin src/cal-full/04-today.js.txt:80
- go src/cal-full/04-today.js.txt:82
- done src/cal-full/04-today.js.txt:83
- start src/cal-full/04-today.js.txt:85
- fadArcList src/cal-full/04-today.js.txt:92
- fadArcMenu src/cal-full/04-today.js.txt:95
- item src/cal-full/04-today.js.txt:100
- fadRestore src/cal-full/04-today.js.txt:106
- fadFoldToggle src/cal-full/04-today.js.txt:113
- fadDoneMenu src/cal-full/04-today.js.txt:114
- item src/cal-full/04-today.js.txt:119
- fadDeleteUndo src/cal-full/04-today.js.txt:132
- hide src/cal-full/04-today.js.txt:135
- fadClearDone src/cal-full/04-today.js.txt:143

### src/cal-full/05-quick-add.js.txt

- micOk src/cal-full/05-quick-add.js.txt:13
- micLocOk src/cal-full/05-quick-add.js.txt:22
- micLoc src/cal-full/05-quick-add.js.txt:23
- micInstall src/cal-full/05-quick-add.js.txt:25
- micNet src/cal-full/05-quick-add.js.txt:26
- micStop src/cal-full/05-quick-add.js.txt:34
- micEnd src/cal-full/05-quick-add.js.txt:35
- micMany src/cal-full/05-quick-add.js.txt:44
- micAi src/cal-full/05-quick-add.js.txt:45
- micStart src/cal-full/05-quick-add.js.txt:56
- micEv src/cal-full/05-quick-add.js.txt:87
- micTap src/cal-full/05-quick-add.js.txt:88
- micFan src/cal-full/05-quick-add.js.txt:95
- fadAddOpen src/cal-full/05-quick-add.js.txt:100
- fadAddClose src/cal-full/05-quick-add.js.txt:105
- fadAddSend src/cal-full/05-quick-add.js.txt:107
- qaSend src/cal-full/05-quick-add.js.txt:112
- drop src/cal-full/05-quick-add.js.txt:119
- qaClose src/cal-full/05-quick-add.js.txt:136
- qaOpen src/cal-full/05-quick-add.js.txt:137

### src/cal-full/06-all-day-tap-quick-add.js.txt

- qaTap src/cal-full/06-all-day-tap-quick-add.js.txt:4
- qaCancel src/cal-full/06-all-day-tap-quick-add.js.txt:17
- qaRefocus src/cal-full/06-all-day-tap-quick-add.js.txt:23
- fadOver src/cal-full/06-all-day-tap-quick-add.js.txt:30
- fadMove src/cal-full/06-all-day-tap-quick-add.js.txt:38
- fadAdTarget src/cal-full/06-all-day-tap-quick-add.js.txt:48
- fadRowOf src/cal-full/06-all-day-tap-quick-add.js.txt:62
- fadRaw src/cal-full/06-all-day-tap-quick-add.js.txt:63
- fadIndentTarget src/cal-full/06-all-day-tap-quick-add.js.txt:64
- fadStep src/cal-full/06-all-day-tap-quick-add.js.txt:74
- fadLine src/cal-full/06-all-day-tap-quick-add.js.txt:76
- fadSideways src/cal-full/06-all-day-tap-quick-add.js.txt:84
- fadSubApply src/cal-full/06-all-day-tap-quick-add.js.txt:98
- fadEnd src/cal-full/06-all-day-tap-quick-add.js.txt:103
- move src/cal-full/06-all-day-tap-quick-add.js.txt:131
- up src/cal-full/06-all-day-tap-quick-add.js.txt:132
- fwFadTimer src/cal-full/06-all-day-tap-quick-add.js.txt:147

### src/cal-full/07-task-calendar-linked.js.txt

- lkWhen src/cal-full/07-task-calendar-linked.js.txt:11
- lkIndex src/cal-full/07-task-calendar-linked.js.txt:21
- lkEnd src/cal-full/07-task-calendar-linked.js.txt:30
- lkNext src/cal-full/07-task-calendar-linked.js.txt:32
- lkPaint src/cal-full/07-task-calendar-linked.js.txt:37
- lkSync src/cal-full/07-task-calendar-linked.js.txt:55
- lkRun src/cal-full/07-task-calendar-linked.js.txt:74
- lkSoon src/cal-full/07-task-calendar-linked.js.txt:75
- fwLinkRefresh src/cal-full/07-task-calendar-linked.js.txt:76
- lkBadgeAt src/cal-full/07-task-calendar-linked.js.txt:79
- lkJump src/cal-full/07-task-calendar-linked.js.txt:98
- __fwLinkJumped src/cal-full/07-task-calendar-linked.js.txt:118
- fwLinkJump src/cal-full/07-task-calendar-linked.js.txt:120

### src/cal-full/08-typing-in-linked-line.js.txt

- fwCalTaskTarget src/cal-full/08-typing-in-linked-line.js.txt:9
- rect src/cal-full/08-typing-in-linked-line.js.txt:13
- dayLab src/cal-full/08-typing-in-linked-line.js.txt:14
- mins src/cal-full/08-typing-in-linked-line.js.txt:28
- fwCalTaskDrop src/cal-full/08-typing-in-linked-line.js.txt:41
- __fwLinkDrops src/cal-full/08-typing-in-linked-line.js.txt:69
- fwCalTaskUndo src/cal-full/08-typing-in-linked-line.js.txt:81
- dropUnmake src/cal-full/08-typing-in-linked-line.js.txt:86
- dropDone src/cal-full/08-typing-in-linked-line.js.txt:100
- dropBad src/cal-full/08-typing-in-linked-line.js.txt:101
- dropOne src/cal-full/08-typing-in-linked-line.js.txt:102
- dropFlush src/cal-full/08-typing-in-linked-line.js.txt:103
- __fwLinkBatches src/cal-full/08-typing-in-linked-line.js.txt:107
- fillMain src/cal-full/08-typing-in-linked-line.js.txt:123
- fillBar src/cal-full/08-typing-in-linked-line.js.txt:124
- fillBtn src/cal-full/08-typing-in-linked-line.js.txt:135
- fillToggle src/cal-full/08-typing-in-linked-line.js.txt:136
- fillStart src/cal-full/08-typing-in-linked-line.js.txt:137
- fillCancel src/cal-full/08-typing-in-linked-line.js.txt:144
- fillLanes src/cal-full/08-typing-in-linked-line.js.txt:146
- fillCols src/cal-full/08-typing-in-linked-line.js.txt:149
- fillAt src/cal-full/08-typing-in-linked-line.js.txt:150
- fillY src/cal-full/08-typing-in-linked-line.js.txt:160
- fillPaint src/cal-full/08-typing-in-linked-line.js.txt:165
- fillTap src/cal-full/08-typing-in-linked-line.js.txt:181

### src/cal-full/09-pure-part.js.txt

- fillPlan src/cal-full/09-pure-part.js.txt:2
- fillApply src/cal-full/09-pure-part.js.txt:18
- next src/cal-full/09-pure-part.js.txt:23
- inGrid src/cal-full/09-pure-part.js.txt:41
- block src/cal-full/09-pure-part.js.txt:42
- quickAdd src/cal-full/09-pure-part.js.txt:54
- fwCalendar src/cal-full/09-pure-part.js.txt:61

### src/cal-full/10-swipes-holds-inside-the.js.txt

- reveal src/cal-full/10-swipes-holds-inside-the.js.txt:20
- done src/cal-full/10-swipes-holds-inside-the.js.txt:28
- poke src/cal-full/10-swipes-holds-inside-the.js.txt:42
- fontsIn src/cal-full/10-swipes-holds-inside-the.js.txt:43
- shows src/cal-full/10-swipes-holds-inside-the.js.txt:44
- go src/cal-full/10-swipes-holds-inside-the.js.txt:52
- today src/cal-full/10-swipes-holds-inside-the.js.txt:69
- esc src/cal-full/10-swipes-holds-inside-the.js.txt:70
- say src/cal-full/10-swipes-holds-inside-the.js.txt:71
- fwCardInfo src/cal-full/10-swipes-holds-inside-the.js.txt:74
- liveLine src/cal-full/10-swipes-holds-inside-the.js.txt:87
- view src/cal-full/10-swipes-holds-inside-the.js.txt:88
- group src/cal-full/10-swipes-holds-inside-the.js.txt:99
- render src/cal-full/10-swipes-holds-inside-the.js.txt:100
- groupOf src/cal-full/10-swipes-holds-inside-the.js.txt:127
- load src/cal-full/10-swipes-holds-inside-the.js.txt:128
- op src/cal-full/10-swipes-holds-inside-the.js.txt:133
- add src/cal-full/10-swipes-holds-inside-the.js.txt:141
- remove src/cal-full/10-swipes-holds-inside-the.js.txt:147
- fwBig src/cal-full/10-swipes-holds-inside-the.js.txt:151

### src/search/01-script.html.txt

- filterReference src/search/01-script.html.txt:5
- refClearDropMarks src/search/01-script.html.txt:71
- refOwnerId src/search/01-script.html.txt:74
- refExpand src/search/01-script.html.txt:77
- initReferenceDragHandle src/search/01-script.html.txt:85
- end src/search/01-script.html.txt:134
- saveOrder src/search/01-script.html.txt:156
- tuckRestorePane src/search/01-script.html.txt:168
- resetColumnSizes src/search/01-script.html.txt:186

### src/search/02-even-columns.js.txt

- fitColumnsToWindow src/search/02-even-columns.js.txt:13
- insertJournalTemplate src/search/02-even-columns.js.txt:26
- set src/search/02-even-columns.js.txt:48
- cur src/search/02-even-columns.js.txt:67
- send src/search/02-even-columns.js.txt:68
- show src/search/02-even-columns.js.txt:93
- scratchShow src/search/02-even-columns.js.txt:115
- set src/search/02-even-columns.js.txt:135

### src/search/03-focus-tracking-dashboard.js.txt

- copy src/search/03-focus-tracking-dashboard.js.txt:8
- valid src/search/03-focus-tracking-dashboard.js.txt:9
- draft src/search/03-focus-tracking-dashboard.js.txt:10
- recovery src/search/03-focus-tracking-dashboard.js.txt:11
- keepDraft src/search/03-focus-tracking-dashboard.js.txt:12
- retainConflict src/search/03-focus-tracking-dashboard.js.txt:16
- uid src/search/03-focus-tracking-dashboard.js.txt:23
- h src/search/03-focus-tracking-dashboard.js.txt:24
- itemKey src/search/03-focus-tracking-dashboard.js.txt:28
- snapshot src/search/03-focus-tracking-dashboard.js.txt:29
- stampChanges src/search/03-focus-tracking-dashboard.js.txt:30
- ago src/search/03-focus-tracking-dashboard.js.txt:37
- save src/search/03-focus-tracking-dashboard.js.txt:38
- send src/search/03-focus-tracking-dashboard.js.txt:45
- find src/search/03-focus-tracking-dashboard.js.txt:73
- itemsOf src/search/03-focus-tracking-dashboard.js.txt:77
- migrate src/search/03-focus-tracking-dashboard.js.txt:78
- findItem src/search/03-focus-tracking-dashboard.js.txt:96
- subtreeEnd src/search/03-focus-tracking-dashboard.js.txt:101
- shift src/search/03-focus-tracking-dashboard.js.txt:103
- html src/search/03-focus-tracking-dashboard.js.txt:109
- render src/search/03-focus-tracking-dashboard.js.txt:132
- renderFocus src/search/03-focus-tracking-dashboard.js.txt:144

### src/search/04-put-the-host-back.js.txt

- ensureFocusHost src/search/04-put-the-host-back.js.txt:2
- fxHue src/search/04-put-the-host-back.js.txt:12
- c src/search/04-put-the-host-back.js.txt:14
- showFxMenu src/search/04-put-the-host-back.js.txt:17
- paint src/search/04-put-the-host-back.js.txt:23
- item src/search/04-put-the-host-back.js.txt:48
- move src/search/04-put-the-host-back.js.txt:58
- showTaskMenu src/search/04-put-the-host-back.js.txt:66
- item src/search/04-put-the-host-back.js.txt:70
- wire src/search/04-put-the-host-back.js.txt:85
- stop src/search/04-put-the-host-back.js.txt:120
- focusNew src/search/04-put-the-host-back.js.txt:208

### src/search/05-phase.js.txt

- tid src/search/05-phase.js.txt:2
- findTask src/search/05-phase.js.txt:3
- focusTask src/search/05-phase.js.txt:4
- readText src/search/05-phase.js.txt:9
- edit src/search/05-phase.js.txt:12
- focusOpenItems src/search/05-phase.js.txt:25
- focusFindItem src/search/05-phase.js.txt:26
- focusTidToggled src/search/05-phase.js.txt:27
- focusReconcile src/search/05-phase.js.txt:33
- load src/search/05-phase.js.txt:39
- fwFocusReload src/search/05-phase.js.txt:60
- pullFocus src/search/05-phase.js.txt:62
- keep src/search/05-phase.js.txt:82
- norm src/search/05-phase.js.txt:89
- words src/search/05-phase.js.txt:90
- stem src/search/05-phase.js.txt:91
- syn src/search/05-phase.js.txt:92
- txt src/search/05-phase.js.txt:93
- isDone src/search/05-phase.js.txt:94
- dailies src/search/05-phase.js.txt:95
- doneLines src/search/05-phase.js.txt:103
- ai src/search/05-phase.js.txt:107

### src/search/06-time-of-day-daily.js.txt

- whenOf src/search/06-time-of-day-daily.js.txt:2
- scan src/search/06-time-of-day-daily.js.txt:5
- soon src/search/06-time-of-day-daily.js.txt:48
- fwDailyMatch src/search/06-time-of-day-daily.js.txt:52

### src/search/07-fun-for-later.js.txt

- h src/search/07-fun-for-later.js.txt:7
- mergeL src/search/07-fun-for-later.js.txt:11
- merge src/search/07-fun-for-later.js.txt:12
- funDate src/search/07-fun-for-later.js.txt:16
- okey src/search/07-fun-for-later.js.txt:18
- fid src/search/07-fun-for-later.js.txt:19
- liveCats src/search/07-fun-for-later.js.txt:20
- fillSel src/search/07-fun-for-later.js.txt:22
- newCat src/search/07-fun-for-later.js.txt:28
- keep src/search/07-fun-for-later.js.txt:35
- save src/search/07-fun-for-later.js.txt:36
- ymd src/search/07-fun-for-later.js.txt:46
- brk src/search/07-fun-for-later.js.txt:47
- sortMenu src/search/07-fun-for-later.js.txt:56
- render src/search/07-fun-for-later.js.txt:72
- tag src/search/07-fun-for-later.js.txt:80
- tint src/search/07-fun-for-later.js.txt:82
- row src/search/07-fun-for-later.js.txt:84
- byId src/search/07-fun-for-later.js.txt:94
- add src/search/07-fun-for-later.js.txt:95
- startDrag src/search/07-fun-for-later.js.txt:122
- clearMarks src/search/07-fun-for-later.js.txt:131
- dragTo src/search/07-fun-for-later.js.txt:132
- drop src/search/07-fun-for-later.js.txt:141
- moveMenu src/search/07-fun-for-later.js.txt:160
- pull src/search/07-fun-for-later.js.txt:213
- fwFun src/search/07-fun-for-later.js.txt:216

### src/search/08-hourly-weather.js.txt

- isWx src/search/08-hourly-weather.js.txt:10
- icon src/search/08-hourly-weather.js.txt:11
- hr src/search/08-hourly-weather.js.txt:13
- load src/search/08-hourly-weather.js.txt:14
- draw src/search/08-hourly-weather.js.txt:28
- mb src/search/08-hourly-weather.js.txt:31
- head src/search/08-hourly-weather.js.txt:32
- dailyHtml src/search/08-hourly-weather.js.txt:33
- hourlyHtml src/search/08-hourly-weather.js.txt:41
- chip src/search/08-hourly-weather.js.txt:61
- check src/search/08-hourly-weather.js.txt:73
- runLayoutAction src/search/08-hourly-weather.js.txt:84
- initLayoutButtons src/search/08-hourly-weather.js.txt:93
- onViewportChange src/search/08-hourly-weather.js.txt:111
- kbKeep src/search/08-hourly-weather.js.txt:131

### src/cal-view/01-zoom-guides.html.txt

- zoomMode src/cal-view/01-zoom-guides.html.txt:4
- zoomOpts src/cal-view/01-zoom-guides.html.txt:5
- applyZoomMode src/cal-view/01-zoom-guides.html.txt:7
- laneCls src/cal-view/01-zoom-guides.html.txt:19
- remeasure src/cal-view/01-zoom-guides.html.txt:21
- zoomSc src/cal-view/01-zoom-guides.html.txt:26
- zoomFit src/cal-view/01-zoom-guides.html.txt:27
- setZoom src/cal-view/01-zoom-guides.html.txt:32
- pd src/cal-view/01-zoom-guides.html.txt:49
- followScroller src/cal-view/01-zoom-guides.html.txt:68
- followPaint src/cal-view/01-zoom-guides.html.txt:69
- followNow src/cal-view/01-zoom-guides.html.txt:76
- followSoon src/cal-view/01-zoom-guides.html.txt:88
- watchEv src/cal-view/01-zoom-guides.html.txt:114
- watchLeft src/cal-view/01-zoom-guides.html.txt:119
- watchSet src/cal-view/01-zoom-guides.html.txt:123
- watchPaint src/cal-view/01-zoom-guides.html.txt:128
- watchSoon src/cal-view/01-zoom-guides.html.txt:151
- fwCalWatch src/cal-view/01-zoom-guides.html.txt:156

### src/cal-view/02-sweep-on-app-load.html.txt

- dropPlan src/cal-view/02-sweep-on-app-load.html.txt:3
- done src/cal-view/02-sweep-on-app-load.html.txt:14
- fail src/cal-view/02-sweep-on-app-load.html.txt:15
- cpCat src/cal-view/02-sweep-on-app-load.html.txt:20
- cpCatColor src/cal-view/02-sweep-on-app-load.html.txt:21
- cpRangeHtml src/cal-view/02-sweep-on-app-load.html.txt:28
- apOf src/cal-view/02-sweep-on-app-load.html.txt:32
- one src/cal-view/02-sweep-on-app-load.html.txt:33
- cpEvAttrs src/cal-view/02-sweep-on-app-load.html.txt:42
- evItems src/cal-view/02-sweep-on-app-load.html.txt:52
- evListed src/cal-view/02-sweep-on-app-load.html.txt:53
- evListHtml src/cal-view/02-sweep-on-app-load.html.txt:54
- evListKeep src/cal-view/02-sweep-on-app-load.html.txt:55
- evListRepaint src/cal-view/02-sweep-on-app-load.html.txt:56
- evListLoad src/cal-view/02-sweep-on-app-load.html.txt:57
- evListToggle src/cal-view/02-sweep-on-app-load.html.txt:65
- cpChk src/cal-view/02-sweep-on-app-load.html.txt:72
- toggleDone src/cal-view/02-sweep-on-app-load.html.txt:79
- keep src/cal-view/02-sweep-on-app-load.html.txt:90
- paint src/cal-view/02-sweep-on-app-load.html.txt:91
- mark src/cal-view/02-sweep-on-app-load.html.txt:93

### src/cal-view/03-keep-the-device-copy.html.txt

- saveMeta src/cal-view/03-keep-the-device-copy.html.txt:11
- askDeleteLine src/cal-view/03-keep-the-device-copy.html.txt:26
- swOk src/cal-view/03-keep-the-device-copy.html.txt:47
- swDay src/cal-view/03-keep-the-device-copy.html.txt:48
- fwCalSwipeDay src/cal-view/03-keep-the-device-copy.html.txt:49
- swDays src/cal-view/03-keep-the-device-copy.html.txt:54
- swPaint src/cal-view/03-keep-the-device-copy.html.txt:55
- swReset src/cal-view/03-keep-the-device-copy.html.txt:66
- full3Back src/cal-view/03-keep-the-device-copy.html.txt:76
- swEnd src/cal-view/03-keep-the-device-copy.html.txt:93

### src/cal-view/04-ignore-the-made-up.html.txt

- __fwScrollNotDrag src/cal-view/04-ignore-the-made-up.html.txt:25
- stuck src/cal-view/04-ignore-the-made-up.html.txt:35
- sweep src/cal-view/04-ignore-the-made-up.html.txt:36
- up src/cal-view/04-ignore-the-made-up.html.txt:40
- fwSweepDragCopies src/cal-view/04-ignore-the-made-up.html.txt:44
- edgeMove src/cal-view/04-ignore-the-made-up.html.txt:50
- edgeSide src/cal-view/04-ignore-the-made-up.html.txt:56
- edgeFlip src/cal-view/04-ignore-the-made-up.html.txt:64
- fwEdgeFlip src/cal-view/04-ignore-the-made-up.html.txt:71
- edgeScroller src/cal-view/04-ignore-the-made-up.html.txt:72
- edgeTick src/cal-view/04-ignore-the-made-up.html.txt:73
- edgeScroll src/cal-view/04-ignore-the-made-up.html.txt:89
- evSlowTap src/cal-view/04-ignore-the-made-up.html.txt:108

### src/cal-view/05-urgency-group-labels-in.html.txt

- cpGroupsSoon src/cal-view/05-urgency-group-labels-in.html.txt:4
- cpEvOf src/cal-view/05-urgency-group-labels-in.html.txt:9
- cpOvl src/cal-view/05-urgency-group-labels-in.html.txt:10
- cpCol src/cal-view/05-urgency-group-labels-in.html.txt:39
- cpLink src/cal-view/05-urgency-group-labels-in.html.txt:40
- cpGroups src/cal-view/05-urgency-group-labels-in.html.txt:53
- cpGapsSoon src/cal-view/05-urgency-group-labels-in.html.txt:69
- gapFmt src/cal-view/05-urgency-group-labels-in.html.txt:70
- cpGaps src/cal-view/05-urgency-group-labels-in.html.txt:71
- gapFit src/cal-view/05-urgency-group-labels-in.html.txt:88
- adScroller src/cal-view/05-urgency-group-labels-in.html.txt:100
- adLayout src/cal-view/05-urgency-group-labels-in.html.txt:104
- move src/cal-view/05-urgency-group-labels-in.html.txt:128
- up src/cal-view/05-urgency-group-labels-in.html.txt:130
- adReset src/cal-view/05-urgency-group-labels-in.html.txt:139

### src/cal-view/06-title-fills-the-card.html.txt

- cpFitWatch src/cal-view/06-title-fills-the-card.html.txt:5
- cpFit src/cal-view/06-title-fills-the-card.html.txt:6
- over src/cal-view/06-title-fills-the-card.html.txt:12
- build src/cal-view/06-title-fills-the-card.html.txt:34

### src/cal-view/07-scroll-vs-pick-up.html.txt

- __fwTapSwallowed src/cal-view/07-scroll-vs-pick-up.html.txt:26
- tb src/cal-view/07-scroll-vs-pick-up.html.txt:33
- start src/cal-view/07-scroll-vs-pick-up.html.txt:62
- open src/cal-view/07-scroll-vs-pick-up.html.txt:69
- close src/cal-view/07-scroll-vs-pick-up.html.txt:80

### src/cal-view/08-double-tap-gate-for.html.txt

- emptyDbl src/cal-view/08-double-tap-gate-for.html.txt:2
- emptyOneSlot src/cal-view/08-double-tap-gate-for.html.txt:6
- unselEv src/cal-view/08-double-tap-gate-for.html.txt:10
- unselSoon src/cal-view/08-double-tap-gate-for.html.txt:11
- scopeHtml src/cal-view/08-double-tap-gate-for.html.txt:13
- askScope src/cal-view/08-double-tap-gate-for.html.txt:15
- calsWritable src/cal-view/08-double-tap-gate-for.html.txt:30
- renderCals src/cal-view/08-double-tap-gate-for.html.txt:32
- loadCals src/cal-view/08-double-tap-gate-for.html.txt:40
- mountCals src/cal-view/08-double-tap-gate-for.html.txt:68
- retry src/cal-view/08-double-tap-gate-for.html.txt:73
- saveDockTop src/cal-view/08-double-tap-gate-for.html.txt:83
- restoreDockTop src/cal-view/08-double-tap-gate-for.html.txt:84
- dockReady src/cal-view/08-double-tap-gate-for.html.txt:85
- noDock src/cal-view/08-double-tap-gate-for.html.txt:89
- prepareDock src/cal-view/08-double-tap-gate-for.html.txt:90
- dockTo src/cal-view/08-double-tap-gate-for.html.txt:96
- dkHead src/cal-view/08-double-tap-gate-for.html.txt:115
- park src/cal-view/08-double-tap-gate-for.html.txt:122
- undock src/cal-view/08-double-tap-gate-for.html.txt:123

### src/editors/01-script.html.txt

- ensureEditorHistory src/editors/01-script.html.txt:8
- captureBeforeEdit src/editors/01-script.html.txt:14
- finishEditorEdit src/editors/01-script.html.txt:24
- restoreEditorSnapshot src/editors/01-script.html.txt:28
- undoEditor src/editors/01-script.html.txt:39
- redoEditor src/editors/01-script.html.txt:45
- wireEditorHistory src/editors/01-script.html.txt:51
- wireEditor src/editors/01-script.html.txt:56
- normalizeEditorTasks src/editors/01-script.html.txt:134
- syncCompletionAppearance src/editors/01-script.html.txt:190
- toggleTaskStrike src/editors/01-script.html.txt:205
- currentCodeBlock src/editors/01-script.html.txt:223
- insertCodeText src/editors/01-script.html.txt:230
- handleCodeEnter src/editors/01-script.html.txt:246

### src/editors/02-fresh-editor-may-contain.js.txt

- handleCodeKey src/editors/02-fresh-editor-may-contain.js.txt:17
- wireCodeBlocks src/editors/02-fresh-editor-may-contain.js.txt:36
- escapeHtml src/editors/02-fresh-editor-may-contain.js.txt:46
- structuredClipboardTextFromRange src/editors/02-fresh-editor-may-contain.js.txt:54
- copyStructuredText src/editors/02-fresh-editor-may-contain.js.txt:95
- removeClipboardCellBackgrounds src/editors/02-fresh-editor-may-contain.js.txt:173
- sanitizeClipboardHtml src/editors/02-fresh-editor-may-contain.js.txt:184

### src/editors/03-parse-in-an-inert.js.txt

- safeUrl src/editors/03-parse-in-an-inert.js.txt:6
- pasteRichClipboard src/editors/03-parse-in-an-inert.js.txt:77
- insertClipboardHtml src/editors/03-parse-in-an-inert.js.txt:108
- inside src/editors/03-parse-in-an-inert.js.txt:111
- meaningful src/editors/03-parse-in-an-inert.js.txt:145
- pasteStructuredText src/editors/03-parse-in-an-inert.js.txt:168
- flushCode src/editors/03-parse-in-an-inert.js.txt:176
- handleEditorKey src/editors/03-parse-in-an-inert.js.txt:202
- lv src/editors/03-parse-in-an-inert.js.txt:250

### src/editors/04-title-enter-indent.js.txt

- titleEnter src/editors/04-title-enter-indent.js.txt:94
- empty src/editors/04-title-enter-indent.js.txt:119
- getCurrentLine src/editors/04-title-enter-indent.js.txt:129
- selectionAtStartOfCheckboxText src/editors/04-title-enter-indent.js.txt:146
- changeIndent src/editors/04-title-enter-indent.js.txt:157
- saveEditorOwner src/editors/04-title-enter-indent.js.txt:187
- autoFormat src/editors/04-title-enter-indent.js.txt:216

### src/editors/05-checkbox-lines.js.txt

- createCheckboxLine src/editors/05-checkbox-lines.js.txt:77
- exitEmptyCheckbox src/editors/05-checkbox-lines.js.txt:104
- insertCheckboxAfter src/editors/05-checkbox-lines.js.txt:147
- checkCharOffset src/editors/05-checkbox-lines.js.txt:195
- checkRangeAt src/editors/05-checkbox-lines.js.txt:201
- placeCaretInsideCheckbox src/editors/05-checkbox-lines.js.txt:216
- setCaret src/editors/05-checkbox-lines.js.txt:222
- fwPlaceCaretInCheck src/editors/05-checkbox-lines.js.txt:238
- lineOf src/editors/05-checkbox-lines.js.txt:243
- editable src/editors/05-checkbox-lines.js.txt:244
- fixCaret src/editors/05-checkbox-lines.js.txt:248
- fixStray src/editors/05-checkbox-lines.js.txt:265
- fwCheckCaretFix src/editors/05-checkbox-lines.js.txt:292
- placeEnd src/editors/05-checkbox-lines.js.txt:294
- wireCheckbox src/editors/05-checkbox-lines.js.txt:319

### src/editors/06-remove-the-old-persisted.js.txt

- kimPinUnit src/editors/06-remove-the-old-persisted.js.txt:54
- kimPinnedBlockEnd src/editors/06-remove-the-old-persisted.js.txt:70
- kimUnpinHead src/editors/06-remove-the-old-persisted.js.txt:80
- kimTogglePin src/editors/06-remove-the-old-persisted.js.txt:81
- kimColorPicker src/editors/06-remove-the-old-persisted.js.txt:105
- apply src/editors/06-remove-the-old-persisted.js.txt:118
- close src/editors/06-remove-the-old-persisted.js.txt:125
- outside src/editors/06-remove-the-old-persisted.js.txt:126
- fwKimColor src/editors/06-remove-the-old-persisted.js.txt:139
- kimColorTarget src/editors/06-remove-the-old-persisted.js.txt:144
- runEditAction src/editors/06-remove-the-old-persisted.js.txt:154

### src/editors/07-insert-line-above-below.js.txt

- editorFromTarget src/editors/07-insert-line-above-below.js.txt:95
- visibleBox src/editors/07-insert-line-above-below.js.txt:108
- positionContextMenu src/editors/07-insert-line-above-below.js.txt:115
- selectionRect src/editors/07-insert-line-above-below.js.txt:143
- showContextMenu src/editors/07-insert-line-above-below.js.txt:158
- hideContextMenu src/editors/07-insert-line-above-below.js.txt:181
- cancelLongPress src/editors/07-insert-line-above-below.js.txt:187
- initContextMenu src/editors/07-insert-line-above-below.js.txt:193

### src/editors/08-text-mode-right-click.js.txt

- expandLabel src/editors/08-text-mode-right-click.js.txt:26

### src/editors/09-links.html.txt

- find src/editors/09-links.html.txt:13
- clean src/editors/09-links.html.txt:25
- short src/editors/09-links.html.txt:35
- open src/editors/09-links.html.txt:36
- fwLinks src/editors/09-links.html.txt:40
- fwLinkHtml src/editors/09-links.html.txt:42
- forget src/editors/09-links.html.txt:51
- scan src/editors/09-links.html.txt:52
- scanIn src/editors/09-links.html.txt:62
- flush src/editors/09-links.html.txt:69
- editable src/editors/09-links.html.txt:82
- inRect src/editors/09-links.html.txt:83
- linkAt src/editors/09-links.html.txt:84
- kill src/editors/09-links.html.txt:108
- small src/editors/09-links.html.txt:109
- spot src/editors/09-links.html.txt:152
- oneLine src/editors/09-links.html.txt:163
- put src/editors/09-links.html.txt:164
- rowSpot src/editors/09-links.html.txt:193
- at src/editors/09-links.html.txt:195
- editLink src/editors/09-links.html.txt:209
- ask src/editors/09-links.html.txt:216
- shut src/editors/09-links.html.txt:224
- back src/editors/09-links.html.txt:225
- save src/editors/09-links.html.txt:227
- rangeIn src/editors/09-links.html.txt:238
- host src/editors/09-links.html.txt:239
- place src/editors/09-links.html.txt:257
- pills src/editors/09-links.html.txt:260

### src/editors/10-line-clipboard.html.txt

- own src/editors/10-line-clipboard.html.txt:12
- kim src/editors/10-line-clipboard.html.txt:13
- task src/editors/10-line-clipboard.html.txt:14
- lv src/editors/10-line-clipboard.html.txt:15
- has src/editors/10-line-clipboard.html.txt:16
- blank src/editors/10-line-clipboard.html.txt:17
- drawn src/editors/10-line-clipboard.html.txt:18
- body src/editors/10-line-clipboard.html.txt:19
- picked src/editors/10-line-clipboard.html.txt:25
- rest src/editors/10-line-clipboard.html.txt:33
- rangeOf src/editors/10-line-clipboard.html.txt:42
- lineOut src/editors/10-line-clipboard.html.txt:46
- plain src/editors/10-line-clipboard.html.txt:61
- remove src/editors/10-line-clipboard.html.txt:64
- caret src/editors/10-line-clipboard.html.txt:73
- shown src/editors/10-line-clipboard.html.txt:79
- settle src/editors/10-line-clipboard.html.txt:80
- removePicked src/editors/10-line-clipboard.html.txt:88
- fwLineCopy src/editors/10-line-clipboard.html.txt:97
- tidy src/editors/10-line-clipboard.html.txt:128
- mk src/editors/10-line-clipboard.html.txt:142
- clean src/editors/10-line-clipboard.html.txt:148
- fromOwn src/editors/10-line-clipboard.html.txt:150
- fromHtml src/editors/10-line-clipboard.html.txt:162
- flush src/editors/10-line-clipboard.html.txt:165
- add src/editors/10-line-clipboard.html.txt:166
- walk src/editors/10-line-clipboard.html.txt:167
- fromText src/editors/10-line-clipboard.html.txt:183
- head src/editors/10-line-clipboard.html.txt:193
- setLv src/editors/10-line-clipboard.html.txt:194
- insert src/editors/10-line-clipboard.html.txt:196
- gap src/editors/10-line-clipboard.html.txt:246
- words src/editors/10-line-clipboard.html.txt:258
- same src/editors/10-line-clipboard.html.txt:274
- pasteAny src/editors/10-line-clipboard.html.txt:275
- fwLinePaste src/editors/10-line-clipboard.html.txt:301

### src/sync/01-script.html.txt

- syncDayHeightsRaw src/sync/01-script.html.txt:5
- syncDayHeights src/sync/01-script.html.txt:14
- visibleDayScroller src/sync/01-script.html.txt:19
- withScrollAnchor src/sync/01-script.html.txt:26
- holdDayView src/sync/01-script.html.txt:54
- mark src/sync/01-script.html.txt:59
- fix src/sync/01-script.html.txt:61
- syncDayHeightStable src/sync/01-script.html.txt:70
- syncDayHeight src/sync/01-script.html.txt:81
- noteDayScroll src/sync/01-script.html.txt:105
- restoreDayScroll src/sync/01-script.html.txt:108
- syncDailyScroll src/sync/01-script.html.txt:117
- updateVisibleDate src/sync/01-script.html.txt:157
- recentUserScroll src/sync/01-script.html.txt:196
- maybeLoadMore src/sync/01-script.html.txt:199
- loadPreviousWeek src/sync/01-script.html.txt:233
- loadNextWeek src/sync/01-script.html.txt:288
- prependDays src/sync/01-script.html.txt:330
- appendDays src/sync/01-script.html.txt:364
- jumpToday src/sync/01-script.html.txt:398

### src/sync/02-align-the-top-border.js.txt

- fwDraftCaptureDay src/sync/02-align-the-top-border.js.txt:19
- fwDraftCaptureRef src/sync/02-align-the-top-border.js.txt:34
- fwDraftPrepareDay src/sync/02-align-the-top-border.js.txt:43
- fwDraftPrepareRef src/sync/02-align-the-top-border.js.txt:47
- fwDraftInit src/sync/02-align-the-top-border.js.txt:51
- update src/sync/02-align-the-top-border.js.txt:56
- capture src/sync/02-align-the-top-border.js.txt:58
- fwDraftPreview src/sync/02-align-the-top-border.js.txt:62
- fwDraftReview src/sync/02-align-the-top-border.js.txt:66
- fwDraftRestore src/sync/02-align-the-top-border.js.txt:83

### src/sync/03-auto-restore.js.txt

- fwDraftSame src/sync/03-auto-restore.js.txt:7
- fwDraftAutoSoon src/sync/03-auto-restore.js.txt:22
- fwDraftAuto src/sync/03-auto-restore.js.txt:23
- scheduleDaySave src/sync/03-auto-restore.js.txt:40
- isCopy src/sync/03-auto-restore.js.txt:57
- update src/sync/03-auto-restore.js.txt:58
- pickMode src/sync/03-auto-restore.js.txt:74
- later src/sync/03-auto-restore.js.txt:101
- hitAt src/sync/03-auto-restore.js.txt:105
- tap src/sync/03-auto-restore.js.txt:119

### src/sync/04-belt-and-braces.js.txt

- rootOf src/sync/04-belt-and-braces.js.txt:4
- unlock src/sync/04-belt-and-braces.js.txt:9
- go src/sync/04-belt-and-braces.js.txt:11
- cardCleanHtml src/sync/04-belt-and-braces.js.txt:90
- saveDay src/sync/04-belt-and-braces.js.txt:109

### src/sync/05-runtime-wiring-markers-must.js.txt

- fwCatchUpStart src/sync/05-runtime-wiring-markers-must.js.txt:76
- fwCatchingUp src/sync/05-runtime-wiring-markers-must.js.txt:77
- fwCatchUpDone src/sync/05-runtime-wiring-markers-must.js.txt:78
- fwSetDayBase src/sync/05-runtime-wiring-markers-must.js.txt:90
- fwDayBase src/sync/05-runtime-wiring-markers-must.js.txt:95
- refBase src/sync/05-runtime-wiring-markers-must.js.txt:99
- fwBlocks src/sync/05-runtime-wiring-markers-must.js.txt:106
- fwSame src/sync/05-runtime-wiring-markers-must.js.txt:121
- fwAlign src/sync/05-runtime-wiring-markers-must.js.txt:127
- fwMerge3 src/sync/05-runtime-wiring-markers-must.js.txt:151

### src/sync/06-structural-lines.js.txt

- fwCaretOffset src/sync/06-structural-lines.js.txt:11
- fwSetCaret src/sync/06-structural-lines.js.txt:19
- replaceEditorHtml src/sync/06-structural-lines.js.txt:30
- dayEditorFor src/sync/06-structural-lines.js.txt:53
- fwReconcileDay src/sync/06-structural-lines.js.txt:59
- fwReconcileRef src/sync/06-structural-lines.js.txt:79
- sendRefItem src/sync/06-structural-lines.js.txt:99
- next src/sync/06-structural-lines.js.txt:107

### src/sync/07-newer-app-version-pushed.js.txt

- fwCheckBuild src/sync/07-newer-app-version-pushed.js.txt:2
- fwUnsaved src/sync/07-newer-app-version-pushed.js.txt:14
- fwFlushAll src/sync/07-newer-app-version-pushed.js.txt:23
- fwGuardReload src/sync/07-newer-app-version-pushed.js.txt:31
- wait src/sync/07-newer-app-version-pushed.js.txt:38
- fwRefStructureStart src/sync/07-newer-app-version-pushed.js.txt:51
- fwRefStructureEnd src/sync/07-newer-app-version-pushed.js.txt:52
- fwApplyReferenceSync src/sync/07-newer-app-version-pushed.js.txt:53
- attach src/sync/07-newer-app-version-pushed.js.txt:106
- fwSync src/sync/07-newer-app-version-pushed.js.txt:126

### src/sync/08-live-updates-while-the.js.txt

- fwImportsDue src/sync/08-live-updates-while-the.js.txt:4
- fwSyncEvery src/sync/08-live-updates-while-the.js.txt:9
- blank src/sync/08-live-updates-while-the.js.txt:54

### src/ref-options/01-script.html.txt

- initRefOptions src/ref-options/01-script.html.txt:4
- close src/ref-options/01-script.html.txt:8
- place src/ref-options/01-script.html.txt:10
- urgWrap src/ref-options/01-script.html.txt:32
- urgOpt src/ref-options/01-script.html.txt:35
- setUrgOpt src/ref-options/01-script.html.txt:36
- showMadeDate src/ref-options/01-script.html.txt:38
- dueStyle src/ref-options/01-script.html.txt:39
- initDueOptions src/ref-options/01-script.html.txt:43
- md src/ref-options/01-script.html.txt:49
- wd src/ref-options/01-script.html.txt:52
- dueText src/ref-options/01-script.html.txt:54
- collectDue src/ref-options/01-script.html.txt:74
- isDone src/ref-options/01-script.html.txt:82
- html src/ref-options/01-script.html.txt:83
- dueNotesOpen src/ref-options/01-script.html.txt:111
- setDueNotesOpen src/ref-options/01-script.html.txt:115
- renderDueBlocks src/ref-options/01-script.html.txt:123
- mk src/ref-options/01-script.html.txt:169

### src/ref-options/02-right-under-claude-suggested.js.txt

- placeDueNotes src/ref-options/02-right-under-claude-suggested.js.txt:2
- dueSource src/ref-options/02-right-under-claude-suggested.js.txt:9
- initDueNotes src/ref-options/02-right-under-claude-suggested.js.txt:14
- inGroup src/ref-options/02-right-under-claude-suggested.js.txt:15
- toggleDueTask src/ref-options/02-right-under-claude-suggested.js.txt:108
- goToTask src/ref-options/02-right-under-claude-suggested.js.txt:117
- urgTarget src/ref-options/02-right-under-claude-suggested.js.txt:130
- urgChanged src/ref-options/02-right-under-claude-suggested.js.txt:139

### src/ref-options/03-task-line-plus-the.js.txt

- urgSubtree src/ref-options/03-task-line-plus-the.js.txt:2
- lvl src/ref-options/03-task-line-plus-the.js.txt:3
- urgAddLine src/ref-options/03-task-line-plus-the.js.txt:11
- moveTaskTree src/ref-options/03-task-line-plus-the.js.txt:32
- urgIndent src/ref-options/03-task-line-plus-the.js.txt:53
- showUrgencyPicker src/ref-options/03-task-line-plus-the.js.txt:62
- metaChanged src/ref-options/03-task-line-plus-the.js.txt:71
- submit src/ref-options/03-task-line-plus-the.js.txt:80
- submit src/ref-options/03-task-line-plus-the.js.txt:90

### src/ref-options/04-not-in-tracks.js.txt

- mk src/ref-options/04-not-in-tracks.js.txt:74
- pick src/ref-options/04-not-in-tracks.js.txt:82
- togText src/ref-options/04-not-in-tracks.js.txt:90
- picked src/ref-options/04-not-in-tracks.js.txt:103

### src/ref-options/05-list-look.js.txt

- mk src/ref-options/05-list-look.js.txt:56
- placeUrgPicker src/ref-options/05-list-look.js.txt:93
- hideUrgCal src/ref-options/05-list-look.js.txt:103
- showUrgCal src/ref-options/05-list-look.js.txt:104
- iso src/ref-options/05-list-look.js.txt:110
- btn src/ref-options/05-list-look.js.txt:111
- draw src/ref-options/05-list-look.js.txt:118

### src/ref-options/06-clears-highlight-left-by.js.txt

- clearPressSelection src/ref-options/06-clears-highlight-left-by.js.txt:2
- urgTextPressEnd src/ref-options/06-clears-highlight-left-by.js.txt:12
- showUrgTextMenu src/ref-options/06-clears-highlight-left-by.js.txt:18
- run src/ref-options/06-clears-highlight-left-by.js.txt:26
- keepFocus src/ref-options/06-clears-highlight-left-by.js.txt:36
- txAt src/ref-options/06-clears-highlight-left-by.js.txt:70
- kimTodayOk src/ref-options/06-clears-highlight-left-by.js.txt:108
- kimTodayHold src/ref-options/06-clears-highlight-left-by.js.txt:112
- fwKimTodayHold src/ref-options/06-clears-highlight-left-by.js.txt:120
- hideUrgencyPicker src/ref-options/06-clears-highlight-left-by.js.txt:121
- initUrgency src/ref-options/06-clears-highlight-left-by.js.txt:125
- endPress src/ref-options/06-clears-highlight-left-by.js.txt:147
- cancel src/ref-options/06-clears-highlight-left-by.js.txt:154

### src/ref-options/07-long-press-must-not.js.txt

- closeAllMenus src/ref-options/07-long-press-must-not.js.txt:25
- initOutsideClickClose src/ref-options/07-long-press-must-not.js.txt:43
- initScrollGuards src/ref-options/07-long-press-must-not.js.txt:51
- mark src/ref-options/07-long-press-must-not.js.txt:52
- initWorkspaceHorizontalSwipe src/ref-options/07-long-press-must-not.js.txt:68
- wsAtEnd src/ref-options/07-long-press-must-not.js.txt:91
- tryFull src/ref-options/07-long-press-must-not.js.txt:92

### src/ref-options/08-single-column-swipe.js.txt

- initSingleSwipe src/ref-options/08-single-column-swipe.js.txt:5
- active src/ref-options/08-single-column-swipe.js.txt:7
- neighbor src/ref-options/08-single-column-swipe.js.txt:8
- seamX src/ref-options/08-single-column-swipe.js.txt:11
- isMid src/ref-options/08-single-column-swipe.js.txt:12
- begin src/ref-options/08-single-column-swipe.js.txt:13
- paint src/ref-options/08-single-column-swipe.js.txt:29
- cleanup src/ref-options/08-single-column-swipe.js.txt:35
- settle src/ref-options/08-single-column-swipe.js.txt:49
- armHold src/ref-options/08-single-column-swipe.js.txt:57
- openMenu src/ref-options/08-single-column-swipe.js.txt:61
- short src/ref-options/08-single-column-swipe.js.txt:66
- item src/ref-options/08-single-column-swipe.js.txt:68
- split src/ref-options/08-single-column-swipe.js.txt:80
- skip src/ref-options/08-single-column-swipe.js.txt:90
- end src/ref-options/08-single-column-swipe.js.txt:115

### src/reference/01-script.html.txt

- stripReferenceMetadata src/reference/01-script.html.txt:8
- referenceModified src/reference/01-script.html.txt:11
- writeReferenceMetadata src/reference/01-script.html.txt:15
- referenceTitle src/reference/01-script.html.txt:18
- sortedReferenceItems src/reference/01-script.html.txt:26
- applyReferenceSort src/reference/01-script.html.txt:40
- initReferenceSort src/reference/01-script.html.txt:48
- normalizeMobileScale src/reference/01-script.html.txt:59
- setMobileScale src/reference/01-script.html.txt:63
- initMobileScale src/reference/01-script.html.txt:72
- normalizePadScale src/reference/01-script.html.txt:83
- setPad src/reference/01-script.html.txt:87
- initPadScale src/reference/01-script.html.txt:98
- normalizeSplitOptions src/reference/01-script.html.txt:122
- isRowLayout src/reference/01-script.html.txt:132
- saveSplitOptions src/reference/01-script.html.txt:136
- tuckFrac src/reference/01-script.html.txt:145
- tuckFrac src/reference/01-script.html.txt:151
- isTriSplit src/reference/01-script.html.txt:155
- triDrag src/reference/01-script.html.txt:156
- move src/reference/01-script.html.txt:165
- up src/reference/01-script.html.txt:173
- isActualMobileDevice src/reference/01-script.html.txt:176

### src/reference/02-prefer-the-browser-explicit.js.txt

- isMobileLayout src/reference/02-prefer-the-browser-explicit.js.txt:9
- isSplitActive src/reference/02-prefer-the-browser-explicit.js.txt:12
- setMobileMode src/reference/02-prefer-the-browser-explicit.js.txt:15
- setSplit src/reference/02-prefer-the-browser-explicit.js.txt:22
- initAppDisplay src/reference/02-prefer-the-browser-explicit.js.txt:31
- move src/reference/02-prefer-the-browser-explicit.js.txt:45
- up src/reference/02-prefer-the-browser-explicit.js.txt:46
- renderReference src/reference/02-prefer-the-browser-explicit.js.txt:50
- build src/reference/02-prefer-the-browser-explicit.js.txt:75
- createReferenceCell src/reference/02-prefer-the-browser-explicit.js.txt:85
- apply src/reference/02-prefer-the-browser-explicit.js.txt:131

### src/reference/03-reference-card-editor-shown.js.txt

- refCellAway src/reference/03-reference-card-editor-shown.js.txt:3
- saveRefFromDom src/reference/03-reference-card-editor-shown.js.txt:7
- ensureReferenceTitle src/reference/03-reference-card-editor-shown.js.txt:42
- addReferenceCell src/reference/03-reference-card-editor-shown.js.txt:64
- closeArchive src/reference/03-reference-card-editor-shown.js.txt:108
- openArchive src/reference/03-reference-card-editor-shown.js.txt:111
- deleteReference src/reference/03-reference-card-editor-shown.js.txt:169

### src/reference/04-collapse-split-mirror.js.txt

- applyReferenceCollapseState src/reference/04-collapse-split-mirror.js.txt:4
- toggleReferenceCollapse src/reference/04-collapse-split-mirror.js.txt:20
- clearSplitMirror src/reference/04-collapse-split-mirror.js.txt:43
- buildSplitMirror src/reference/04-collapse-split-mirror.js.txt:48
- sanitize src/reference/04-collapse-split-mirror.js.txt:52
- updateWorkspaceLayout src/reference/04-collapse-split-mirror.js.txt:85
- move src/reference/04-collapse-split-mirror.js.txt:135
- up src/reference/04-collapse-split-mirror.js.txt:136

### src/reference/05-two-columns-chosen-keep.js.txt

- placePeek src/reference/05-two-columns-chosen-keep.js.txt:33
- getPeekSide src/reference/05-two-columns-chosen-keep.js.txt:84
- movePeekTo src/reference/05-two-columns-chosen-keep.js.txt:87
- initPeekSwipe src/reference/05-two-columns-chosen-keep.js.txt:102
- atLeft src/reference/05-two-columns-chosen-keep.js.txt:104
- atRight src/reference/05-two-columns-chosen-keep.js.txt:105
- active src/reference/05-two-columns-chosen-keep.js.txt:106
- updateColumnsLabel src/reference/05-two-columns-chosen-keep.js.txt:138
- applyWorkspaceView src/reference/05-two-columns-chosen-keep.js.txt:144

### src/reference/06-columns-menu-view.js.txt

- columnsMenuHtml src/reference/06-columns-menu-view.js.txt:6
- paneOptions src/reference/06-columns-menu-view.js.txt:7
- labelSplitFields src/reference/06-columns-menu-view.js.txt:33
- closeColumnsMenus src/reference/06-columns-menu-view.js.txt:40
- initWorkspaceView src/reference/06-columns-menu-view.js.txt:44
- applySplitNow src/reference/06-columns-menu-view.js.txt:87
- initMobileEditing src/reference/06-columns-menu-view.js.txt:119

### src/reference/07-column-widths-focus-mode.js.txt

- applyColumnWidths src/reference/07-column-widths-focus-mode.js.txt:4
- initColumnResizers src/reference/07-column-widths-focus-mode.js.txt:11
- move src/reference/07-column-widths-focus-mode.js.txt:20
- end src/reference/07-column-widths-focus-mode.js.txt:21
- move src/reference/07-column-widths-focus-mode.js.txt:32
- up src/reference/07-column-widths-focus-mode.js.txt:42
- setFocusMode src/reference/07-column-widths-focus-mode.js.txt:51
- initFocusMode src/reference/07-column-widths-focus-mode.js.txt:57

### src/main/01-script.html.txt

- colPaneEl src/main/01-script.html.txt:39
- halvesOn src/main/01-script.html.txt:48
- loadColumnWidths src/main/01-script.html.txt:60
- loadTypographySettings src/main/01-script.html.txt:82
- applyTypographySettings src/main/01-script.html.txt:91
- populateFontSelect src/main/01-script.html.txt:106
- initTypographyControls src/main/01-script.html.txt:112
- saveTypographySettings src/main/01-script.html.txt:123
- resetTypographySettings src/main/01-script.html.txt:127
- toggleTypeSettings src/main/01-script.html.txt:132
- positionTypeSettings src/main/01-script.html.txt:138
- esc src/main/01-script.html.txt:153
- fmtUS src/main/01-script.html.txt:166
- formatDate src/main/01-script.html.txt:167

### src/main/02-narrow-panes-use-sat.js.txt

- formatDateShort src/main/02-narrow-panes-use-sat.js.txt:2
- setStatus src/main/02-narrow-panes-use-sat.js.txt:14
- storedToHtml src/main/02-narrow-panes-use-sat.js.txt:32
- dateObj src/main/02-narrow-panes-use-sat.js.txt:41
- addDays src/main/02-narrow-panes-use-sat.js.txt:44
- mergeDays src/main/02-narrow-panes-use-sat.js.txt:51
- editableFocused src/main/02-narrow-panes-use-sat.js.txt:65
- releaseEditor src/main/02-narrow-panes-use-sat.js.txt:71
- applyWorkspaceData src/main/02-narrow-panes-use-sat.js.txt:81
- __fwInit src/main/02-narrow-panes-use-sat.js.txt:99
- fwObserveSave src/main/02-narrow-panes-use-sat.js.txt:120
- fwSpeedQKeep src/main/02-narrow-panes-use-sat.js.txt:130
- fwSpeedFlush src/main/02-narrow-panes-use-sat.js.txt:131
- fwSpeedFlush src/main/02-narrow-panes-use-sat.js.txt:138
- fwSendSpeed src/main/02-narrow-panes-use-sat.js.txt:139
- fwSpeedContext src/main/02-narrow-panes-use-sat.js.txt:148
- fwStartInfo src/main/02-narrow-panes-use-sat.js.txt:155

### src/main/03-one-calm-return.js.txt

- fwBatchStart src/main/03-one-calm-return.js.txt:11
- rec src/main/03-one-calm-return.js.txt:15
- fwBatchFlush src/main/03-one-calm-return.js.txt:30
- hand src/main/03-one-calm-return.js.txt:34
- fail src/main/03-one-calm-return.js.txt:35
- one src/main/03-one-calm-return.js.txt:36
- fwResume src/main/03-one-calm-return.js.txt:44
- pos src/main/03-one-calm-return.js.txt:48
- add src/main/03-one-calm-return.js.txt:49
- stop src/main/03-one-calm-return.js.txt:50
- start src/main/03-one-calm-return.js.txt:51
- __FW_RESUME_LAST src/main/03-one-calm-return.js.txt:59
- fwSnapInfo src/main/03-one-calm-return.js.txt:99
- fwSpeedLog src/main/03-one-calm-return.js.txt:104
- fwUpdTapInfo src/main/03-one-calm-return.js.txt:107
- loadWorkspace src/main/03-one-calm-return.js.txt:119
- __FW_INITIAL__ src/main/03-one-calm-return.js.txt:121

### src/main/04-the-early-script.js.txt

- useLive src/main/04-the-early-script.js.txt:3
- fallback src/main/04-the-early-script.js.txt:10
- fromEarly src/main/04-the-early-script.js.txt:19
- renderDays src/main/04-the-early-script.js.txt:26
- hydrationDrink src/main/04-the-early-script.js.txt:67
- hydrationText src/main/04-the-early-script.js.txt:73
- hydrationLine src/main/04-the-early-script.js.txt:87
- readingPages src/main/04-the-early-script.js.txt:93
- readingText src/main/04-the-early-script.js.txt:98
- readingLine src/main/04-the-early-script.js.txt:112
- readingTotal src/main/04-the-early-script.js.txt:115
- readingAutoTick src/main/04-the-early-script.js.txt:116
- appendReadingToken src/main/04-the-early-script.js.txt:121
- dailyHealthCat src/main/04-the-early-script.js.txt:132
- arrangeDailyGroups src/main/04-the-early-script.js.txt:133
- dailySortMode src/main/04-the-early-script.js.txt:157
- dailyTimelineGroup src/main/04-the-early-script.js.txt:158
- arrangeDailyTimeline src/main/04-the-early-script.js.txt:159
- applyDailySort src/main/04-the-early-script.js.txt:175
- ensureDailySortButton src/main/04-the-early-script.js.txt:176
- upgradeDailies src/main/04-the-early-script.js.txt:187
- persistentNotesHtml src/main/04-the-early-script.js.txt:219

### src/main/05-prefer-live-loaded-data.js.txt

- dailySectionLines src/main/05-prefer-live-loaded-data.js.txt:45
- appendHydrationToken src/main/05-prefer-live-loaded-data.js.txt:52
- refreshPersistentNotes src/main/05-prefer-live-loaded-data.js.txt:85
- appendDayRow src/main/05-prefer-live-loaded-data.js.txt:106
- blockBlank src/main/05-prefer-live-loaded-data.js.txt:204
- blockIsTitle src/main/05-prefer-live-loaded-data.js.txt:205
- blockLevel src/main/05-prefer-live-loaded-data.js.txt:206
- blockGroup src/main/05-prefer-live-loaded-data.js.txt:207
- blockOwner src/main/05-prefer-live-loaded-data.js.txt:215
- topLine src/main/05-prefer-live-loaded-data.js.txt:248
- isBlockTitle src/main/05-prefer-live-loaded-data.js.txt:253
- endBlockDrag src/main/05-prefer-live-loaded-data.js.txt:284
- rememberSelection src/main/05-prefer-live-loaded-data.js.txt:324
- restoreSelection src/main/05-prefer-live-loaded-data.js.txt:342

### src/next-steps/01-script.html.txt

- urgKey src/next-steps/01-script.html.txt:12
- urgKeyParts src/next-steps/01-script.html.txt:13
- isBacklogItem src/next-steps/01-script.html.txt:18
- backlogItem src/next-steps/01-script.html.txt:19
- backlogCell src/next-steps/01-script.html.txt:20
- isBacklogCell src/next-steps/01-script.html.txt:24
- urgWhere src/next-steps/01-script.html.txt:25
- ownerKey src/next-steps/01-script.html.txt:27
- withBacklog src/next-steps/01-script.html.txt:35
- urgEditor src/next-steps/01-script.html.txt:50
- urgencyCheckbox src/next-steps/01-script.html.txt:59
- initUrgentSource src/next-steps/01-script.html.txt:71
- noteUrgentDay src/next-steps/01-script.html.txt:79
- collectUrgent src/next-steps/01-script.html.txt:87

### src/next-steps/02-subject-of-an-urgent.js.txt

- urgItemCat src/next-steps/02-subject-of-an-urgent.js.txt:3
- lineHtml src/next-steps/02-subject-of-an-urgent.js.txt:13
- lineText src/next-steps/02-subject-of-an-urgent.js.txt:17
- dueLabel src/next-steps/02-subject-of-an-urgent.js.txt:22
- dueLabelStack src/next-steps/02-subject-of-an-urgent.js.txt:26
- durMin src/next-steps/02-subject-of-an-urgent.js.txt:34
- parseDur src/next-steps/02-subject-of-an-urgent.js.txt:36
- durLabel src/next-steps/02-subject-of-an-urgent.js.txt:44
- lineMetaLabel src/next-steps/02-subject-of-an-urgent.js.txt:50
- syncMetaLabel src/next-steps/02-subject-of-an-urgent.js.txt:56
- setDue src/next-steps/02-subject-of-an-urgent.js.txt:61
- setDur src/next-steps/02-subject-of-an-urgent.js.txt:65
- lineMeta src/next-steps/02-subject-of-an-urgent.js.txt:72
- applyLineMeta src/next-steps/02-subject-of-an-urgent.js.txt:81
- localToday src/next-steps/02-subject-of-an-urgent.js.txt:89
- shortDate src/next-steps/02-subject-of-an-urgent.js.txt:93
- refTopHost src/next-steps/02-subject-of-an-urgent.js.txt:98
- fitUrgCounts src/next-steps/02-subject-of-an-urgent.js.txt:102
- urgInTab src/next-steps/02-subject-of-an-urgent.js.txt:116
- urgTabSync src/next-steps/02-subject-of-an-urgent.js.txt:119
- renderUrgent src/next-steps/02-subject-of-an-urgent.js.txt:131

### src/next-steps/03-per-level-counts-in.js.txt

- cnt src/next-steps/03-per-level-counts-in.js.txt:12
- __urgAddOpen src/next-steps/03-per-level-counts-in.js.txt:45
- addItem src/next-steps/03-per-level-counts-in.js.txt:76
- urgBatchOn src/next-steps/03-per-level-counts-in.js.txt:119
- urgCatInfo src/next-steps/03-per-level-counts-in.js.txt:121
- urgBatchFolded src/next-steps/03-per-level-counts-in.js.txt:124
- urgBatches src/next-steps/03-per-level-counts-in.js.txt:125
- pos src/next-steps/03-per-level-counts-in.js.txt:135
- urgBatchHead src/next-steps/03-per-level-counts-in.js.txt:138

### src/next-steps/04-urgent-folds-rows.js.txt

- urgFoldKey src/next-steps/04-urgent-folds-rows.js.txt:14
- urgFolded src/next-steps/04-urgent-folds-rows.js.txt:15
- urgToggleFold src/next-steps/04-urgent-folds-rows.js.txt:22
- urgItemRow src/next-steps/04-urgent-folds-rows.js.txt:31
- urgArchiveGroup src/next-steps/04-urgent-folds-rows.js.txt:107

### src/next-steps/05-delete-archive.js.txt

- deleteTaskLine src/next-steps/05-delete-archive.js.txt:3
- urgDoneLogArchive src/next-steps/05-delete-archive.js.txt:36
- setArchived src/next-steps/05-delete-archive.js.txt:75
- urgFocusMade src/next-steps/05-delete-archive.js.txt:87
- urgAdderRow src/next-steps/05-delete-archive.js.txt:92
- fit src/next-steps/05-delete-archive.js.txt:100

### src/next-steps/06-zooming-folded-urgent-showed.js.txt

- urgEnsureOpen src/next-steps/06-zooming-folded-urgent-showed.js.txt:2
- pmBox src/next-steps/06-zooming-folded-urgent-showed.js.txt:4
- holdForCreate src/next-steps/06-zooming-folded-urgent-showed.js.txt:11
- fire src/next-steps/06-zooming-folded-urgent-showed.js.txt:13
- closeCreateMenu src/next-steps/06-zooming-folded-urgent-showed.js.txt:26
- openCreateMenu src/next-steps/06-zooming-folded-urgent-showed.js.txt:27
- off src/next-steps/06-zooming-folded-urgent-showed.js.txt:55
- splitTitle src/next-steps/06-zooming-folded-urgent-showed.js.txt:60
- addTaskToBacklog src/next-steps/06-zooming-folded-urgent-showed.js.txt:67
- addTaskToDay src/next-steps/06-zooming-folded-urgent-showed.js.txt:74
- addTaskToEditor src/next-steps/06-zooming-folded-urgent-showed.js.txt:79
- maybeOpenSendMenu src/next-steps/06-zooming-folded-urgent-showed.js.txt:107
- closeSendMenu src/next-steps/06-zooming-folded-urgent-showed.js.txt:116
- shortDayLabel src/next-steps/06-zooming-folded-urgent-showed.js.txt:118
- referenceTargets src/next-steps/06-zooming-folded-urgent-showed.js.txt:123
- guessReferenceTarget src/next-steps/06-zooming-folded-urgent-showed.js.txt:134
- openSendMenu src/next-steps/06-zooming-folded-urgent-showed.js.txt:145

### src/next-steps/07-reference-cell-as-open.js.txt

- sendNoteToReference src/next-steps/07-reference-cell-as-open.js.txt:2
- noteTaskTree src/next-steps/07-reference-cell-as-open.js.txt:26
- lvl src/next-steps/07-reference-cell-as-open.js.txt:27
- addTasksToDay src/next-steps/07-reference-cell-as-open.js.txt:35
- sendNoteTask src/next-steps/07-reference-cell-as-open.js.txt:57
- removeLines src/next-steps/07-reference-cell-as-open.js.txt:62

### src/pwa-shim/01-gantt-pwa-shim.js.txt

- __PWA__ src/pwa-shim/01-gantt-pwa-shim.js.txt:18
- fwOldView src/pwa-shim/01-gantt-pwa-shim.js.txt:20
- fwBootDone src/pwa-shim/01-gantt-pwa-shim.js.txt:52
- key src/pwa-shim/01-gantt-pwa-shim.js.txt:71
- setOffline src/pwa-shim/01-gantt-pwa-shim.js.txt:75
- block src/pwa-shim/01-gantt-pwa-shim.js.txt:92
- flash src/pwa-shim/01-gantt-pwa-shim.js.txt:104
- needKey src/pwa-shim/01-gantt-pwa-shim.js.txt:111
- show src/pwa-shim/01-gantt-pwa-shim.js.txt:113

### src/pwa-shim/02-calendar-copy.js.txt

- load src/pwa-shim/02-calendar-copy.js.txt:35
- go src/pwa-shim/02-calendar-copy.js.txt:52
- fwDbKick src/pwa-shim/02-calendar-copy.js.txt:84
- withTimeout src/pwa-shim/02-calendar-copy.js.txt:93
- doc src/pwa-shim/02-calendar-copy.js.txt:96
- shape src/pwa-shim/02-calendar-copy.js.txt:97
- refused src/pwa-shim/02-calendar-copy.js.txt:103
- read src/pwa-shim/02-calendar-copy.js.txt:104
- cacheOnly src/pwa-shim/02-calendar-copy.js.txt:105
- backup src/pwa-shim/02-calendar-copy.js.txt:108
- unconf src/pwa-shim/02-calendar-copy.js.txt:112
- save src/pwa-shim/02-calendar-copy.js.txt:113

### src/pwa-shim/03-live-sync-another-device.js.txt

- watch src/pwa-shim/03-live-sync-another-device.js.txt:3
- signButton src/pwa-shim/03-live-sync-another-device.js.txt:13
- signIn src/pwa-shim/03-live-sync-another-device.js.txt:23
- hash src/pwa-shim/03-live-sync-another-device.js.txt:32
- daysArea src/pwa-shim/03-live-sync-another-device.js.txt:63
- dayDoc src/pwa-shim/03-live-sync-another-device.js.txt:66
- ymd src/pwa-shim/03-live-sync-another-device.js.txt:67
- win src/pwa-shim/03-live-sync-another-device.js.txt:68
- inWin src/pwa-shim/03-live-sync-another-device.js.txt:69
- un src/pwa-shim/03-live-sync-another-device.js.txt:70
- unSet src/pwa-shim/03-live-sync-another-device.js.txt:71
- unPut src/pwa-shim/03-live-sync-another-device.js.txt:72
- unDrop src/pwa-shim/03-live-sync-another-device.js.txt:73
- localCopy src/pwa-shim/03-live-sync-another-device.js.txt:75
- readDoc src/pwa-shim/03-live-sync-another-device.js.txt:83
- cache src/pwa-shim/03-live-sync-another-device.js.txt:84
- current src/pwa-shim/03-live-sync-another-device.js.txt:91
- backup src/pwa-shim/03-live-sync-another-device.js.txt:105
- openTasks src/pwa-shim/03-live-sync-another-device.js.txt:109
- write src/pwa-shim/03-live-sync-another-device.js.txt:111
- col src/pwa-shim/03-live-sync-another-device.js.txt:132
- saveDay src/pwa-shim/03-live-sync-another-device.js.txt:138
- savePad src/pwa-shim/03-live-sync-another-device.js.txt:152
- scratch src/pwa-shim/03-live-sync-another-device.js.txt:163
- metaAttrs src/pwa-shim/03-live-sync-another-device.js.txt:174
- appendTasks src/pwa-shim/03-live-sync-another-device.js.txt:183
- coll src/pwa-shim/03-live-sync-another-device.js.txt:204
- seededMeta src/pwa-shim/03-live-sync-another-device.js.txt:205
- ms src/pwa-shim/03-live-sync-another-device.js.txt:215
- keep src/pwa-shim/03-live-sync-another-device.js.txt:216
- docsOf src/pwa-shim/03-live-sync-another-device.js.txt:222
- history src/pwa-shim/03-live-sync-another-device.js.txt:224
- full src/pwa-shim/03-live-sync-another-device.js.txt:228
- forSync src/pwa-shim/03-live-sync-another-device.js.txt:238
- nextDay src/pwa-shim/03-live-sync-another-device.js.txt:242
- entry src/pwa-shim/03-live-sync-another-device.js.txt:243
- build src/pwa-shim/03-live-sync-another-device.js.txt:249
- range src/pwa-shim/03-live-sync-another-device.js.txt:255
- overlay src/pwa-shim/03-live-sync-another-device.js.txt:264
- liveTimer src/pwa-shim/03-live-sync-another-device.js.txt:287
- watchDays src/pwa-shim/03-live-sync-another-device.js.txt:298
- editable src/pwa-shim/03-live-sync-another-device.js.txt:323

### src/pwa-shim/04-reference-archive.js.txt

- kvArea src/pwa-shim/04-reference-archive.js.txt:11
- kdoc src/pwa-shim/04-reference-archive.js.txt:13
- ready src/pwa-shim/04-reference-archive.js.txt:14
- get src/pwa-shim/04-reference-archive.js.txt:20
- put src/pwa-shim/04-reference-archive.js.txt:21
- json src/pwa-shim/04-reference-archive.js.txt:25
- mergeList src/pwa-shim/04-reference-archive.js.txt:26
- merged src/pwa-shim/04-reference-archive.js.txt:32
- hide src/pwa-shim/04-reference-archive.js.txt:41
- pinsOf src/pwa-shim/04-reference-archive.js.txt:42
- calArea src/pwa-shim/04-reference-archive.js.txt:99
- list src/pwa-shim/04-reference-archive.js.txt:102
- watch src/pwa-shim/04-reference-archive.js.txt:103
- dirty src/pwa-shim/04-reference-archive.js.txt:122
- caught src/pwa-shim/04-reference-archive.js.txt:128
- addDay src/pwa-shim/04-reference-archive.js.txt:129
- pick src/pwa-shim/04-reference-archive.js.txt:131
- clean src/pwa-shim/04-reference-archive.js.txt:147
- midnight src/pwa-shim/04-reference-archive.js.txt:149
- hm src/pwa-shim/04-reference-archive.js.txt:158
- okAt src/pwa-shim/04-reference-archive.js.txt:160
- fwCalCopyLinked src/pwa-shim/04-reference-archive.js.txt:232

### src/pwa-shim/05-focus-inbox-plan-cal.js.txt

- mergeFocus src/pwa-shim/05-focus-inbox-plan-cal.js.txt:11
- same src/pwa-shim/05-focus-inbox-plan-cal.js.txt:13
- object src/pwa-shim/05-focus-inbox-plan-cal.js.txt:14
- stamp src/pwa-shim/05-focus-inbox-plan-cal.js.txt:15
- merge src/pwa-shim/05-focus-inbox-plan-cal.js.txt:16
- records src/pwa-shim/05-focus-inbox-plan-cal.js.txt:30
- uniq src/pwa-shim/05-focus-inbox-plan-cal.js.txt:31
- order src/pwa-shim/05-focus-inbox-plan-cal.js.txt:40
- getDoc src/pwa-shim/05-focus-inbox-plan-cal.js.txt:60
- cache src/pwa-shim/05-focus-inbox-plan-cal.js.txt:61
- getColl src/pwa-shim/05-focus-inbox-plan-cal.js.txt:65
- cache src/pwa-shim/05-focus-inbox-plan-cal.js.txt:66
- localDay src/pwa-shim/05-focus-inbox-plan-cal.js.txt:71
- addBackup src/pwa-shim/05-focus-inbox-plan-cal.js.txt:72
- focusArea src/pwa-shim/05-focus-inbox-plan-cal.js.txt:77
- fdoc src/pwa-shim/05-focus-inbox-plan-cal.js.txt:78
- parse src/pwa-shim/05-focus-inbox-plan-cal.js.txt:79
- same src/pwa-shim/05-focus-inbox-plan-cal.js.txt:80
- reload src/pwa-shim/05-focus-inbox-plan-cal.js.txt:81
- write src/pwa-shim/05-focus-inbox-plan-cal.js.txt:83
- lost src/pwa-shim/05-focus-inbox-plan-cal.js.txt:92
- inboxArea src/pwa-shim/05-focus-inbox-plan-cal.js.txt:119
- coll src/pwa-shim/05-focus-inbox-plan-cal.js.txt:121
- ready src/pwa-shim/05-focus-inbox-plan-cal.js.txt:123
- build src/pwa-shim/05-focus-inbox-plan-cal.js.txt:131
- listen src/pwa-shim/05-focus-inbox-plan-cal.js.txt:142
- items src/pwa-shim/05-focus-inbox-plan-cal.js.txt:154
- put src/pwa-shim/05-focus-inbox-plan-cal.js.txt:155
- one src/pwa-shim/05-focus-inbox-plan-cal.js.txt:165
- planArea src/pwa-shim/05-focus-inbox-plan-cal.js.txt:193
- coll src/pwa-shim/05-focus-inbox-plan-cal.js.txt:196
- meta src/pwa-shim/05-focus-inbox-plan-cal.js.txt:198
- listen src/pwa-shim/05-focus-inbox-plan-cal.js.txt:205
- rows src/pwa-shim/05-focus-inbox-plan-cal.js.txt:215
- parts src/pwa-shim/05-focus-inbox-plan-cal.js.txt:222
- hm src/pwa-shim/05-focus-inbox-plan-cal.js.txt:223
- evInfo src/pwa-shim/05-focus-inbox-plan-cal.js.txt:225
- out src/pwa-shim/05-focus-inbox-plan-cal.js.txt:234
- stamp src/pwa-shim/05-focus-inbox-plan-cal.js.txt:243
- save src/pwa-shim/05-focus-inbox-plan-cal.js.txt:244
- drop src/pwa-shim/05-focus-inbox-plan-cal.js.txt:251
- inGroup src/pwa-shim/05-focus-inbox-plan-cal.js.txt:265
- maxRank src/pwa-shim/05-focus-inbox-plan-cal.js.txt:266
- full src/pwa-shim/05-focus-inbox-plan-cal.js.txt:267
- find src/pwa-shim/05-focus-inbox-plan-cal.js.txt:268

### src/pwa-shim/06-block-timer.js.txt

- timerArea src/pwa-shim/06-block-timer.js.txt:4
- key src/pwa-shim/06-block-timer.js.txt:6
- meta src/pwa-shim/06-block-timer.js.txt:7
- refArea src/pwa-shim/06-block-timer.js.txt:48
- coll src/pwa-shim/06-block-timer.js.txt:50
- rdoc src/pwa-shim/06-block-timer.js.txt:51
- ready src/pwa-shim/06-block-timer.js.txt:52
- one src/pwa-shim/06-block-timer.js.txt:62
- all src/pwa-shim/06-block-timer.js.txt:63
- upOf src/pwa-shim/06-block-timer.js.txt:68
- docsOf src/pwa-shim/06-block-timer.js.txt:69
- keepAll src/pwa-shim/06-block-timer.js.txt:70
- since src/pwa-shim/06-block-timer.js.txt:73
- memList src/pwa-shim/06-block-timer.js.txt:74
- full src/pwa-shim/06-block-timer.js.txt:75
- step src/pwa-shim/06-block-timer.js.txt:78
- liveCards src/pwa-shim/06-block-timer.js.txt:90
- stamp src/pwa-shim/06-block-timer.js.txt:95
- backup src/pwa-shim/06-block-timer.js.txt:96
- lost src/pwa-shim/06-block-timer.js.txt:100
- openTasks src/pwa-shim/06-block-timer.js.txt:104
- card src/pwa-shim/06-block-timer.js.txt:105
- many src/pwa-shim/06-block-timer.js.txt:111
- tree src/pwa-shim/06-block-timer.js.txt:121
- save src/pwa-shim/06-block-timer.js.txt:126
- norm src/pwa-shim/06-block-timer.js.txt:146
- add src/pwa-shim/06-block-timer.js.txt:164
- archive src/pwa-shim/06-block-timer.js.txt:171
- restore src/pwa-shim/06-block-timer.js.txt:181
- watchRef src/pwa-shim/06-block-timer.js.txt:197
- un src/pwa-shim/06-block-timer.js.txt:214
- unSet src/pwa-shim/06-block-timer.js.txt:215
- canQueue src/pwa-shim/06-block-timer.js.txt:216
- queue src/pwa-shim/06-block-timer.js.txt:217
- flushOne src/pwa-shim/06-block-timer.js.txt:226
- flush src/pwa-shim/06-block-timer.js.txt:242
- overCards src/pwa-shim/06-block-timer.js.txt:257

### src/pwa-shim/07-opening-from-the-database.js.txt

- addDays src/pwa-shim/07-opening-from-the-database.js.txt:7
- refShape src/pwa-shim/07-opening-from-the-database.js.txt:9
- refCards src/pwa-shim/07-opening-from-the-database.js.txt:23
- srvCheck src/pwa-shim/07-opening-from-the-database.js.txt:29
- syncDb src/pwa-shim/07-opening-from-the-database.js.txt:34
- __PWA_SYNCDB src/pwa-shim/07-opening-from-the-database.js.txt:66
- opening src/pwa-shim/07-opening-from-the-database.js.txt:70
- pullSoon src/pwa-shim/07-opening-from-the-database.js.txt:103

### src/pwa-shim/08-offline-calendar-edits.js.txt

- calQ src/pwa-shim/08-offline-calendar-edits.js.txt:9
- calQSet src/pwa-shim/08-offline-calendar-edits.js.txt:10
- calQCan src/pwa-shim/08-offline-calendar-edits.js.txt:11
- calQPut src/pwa-shim/08-offline-calendar-edits.js.txt:19
- calQOverlay src/pwa-shim/08-offline-calendar-edits.js.txt:28
- calQOverlay src/pwa-shim/08-offline-calendar-edits.js.txt:29
- calQFlush src/pwa-shim/08-offline-calendar-edits.js.txt:60
- fwCalQueue src/pwa-shim/08-offline-calendar-edits.js.txt:82
- fnRun src/pwa-shim/08-offline-calendar-edits.js.txt:85

### src/pwa-shim/09-gaunt-ai.js.txt

- fwAiRun src/pwa-shim/09-gaunt-ai.js.txt:2
- dbRun src/pwa-shim/09-gaunt-ai.js.txt:21
- kimKeep src/pwa-shim/09-gaunt-ai.js.txt:42
- kimReal src/pwa-shim/09-gaunt-ai.js.txt:43
- kimRun src/pwa-shim/09-gaunt-ai.js.txt:52
- batch src/pwa-shim/09-gaunt-ai.js.txt:68

### src/pwa-shim/10-google-script-run-fetch.js.txt

- call src/pwa-shim/10-google-script-run-fetch.js.txt:2
- runner src/pwa-shim/10-google-script-run-fetch.js.txt:22
- google src/pwa-shim/10-google-script-run-fetch.js.txt:44
- today src/pwa-shim/10-google-script-run-fetch.js.txt:52
- copyFollow src/pwa-shim/10-google-script-run-fetch.js.txt:61
- put src/pwa-shim/10-google-script-run-fetch.js.txt:63
- copyApply src/pwa-shim/10-google-script-run-fetch.js.txt:79
- copyWrite src/pwa-shim/10-google-script-run-fetch.js.txt:85
- __fwCopyWrites src/pwa-shim/10-google-script-run-fetch.js.txt:91
- saveData src/pwa-shim/10-google-script-run-fetch.js.txt:94
- __PWA_INITIAL__ src/pwa-shim/10-google-script-run-fetch.js.txt:103
- __PWA_INITIAL__ src/pwa-shim/10-google-script-run-fetch.js.txt:112
- redate src/pwa-shim/10-google-script-run-fetch.js.txt:125
- ms src/pwa-shim/10-google-script-run-fetch.js.txt:128
- refreshCopy src/pwa-shim/10-google-script-run-fetch.js.txt:139

### src/pwa-shim/11-c8.js.txt

- fwExportData src/pwa-shim/11-c8.js.txt:4
- __fwExported src/pwa-shim/11-c8.js.txt:17
- fwAppRefresh src/pwa-shim/11-c8.js.txt:23
- go src/pwa-shim/11-c8.js.txt:26
- wait src/pwa-shim/11-c8.js.txt:31
- verTxt src/pwa-shim/11-c8.js.txt:49
- say src/pwa-shim/11-c8.js.txt:54
- take src/pwa-shim/11-c8.js.txt:68
- now src/pwa-shim/11-c8.js.txt:72
- step src/pwa-shim/11-c8.js.txt:73
- done src/pwa-shim/11-c8.js.txt:83
- watchInstall src/pwa-shim/11-c8.js.txt:92
- check src/pwa-shim/11-c8.js.txt:103
- __fwAutoUpd src/pwa-shim/11-c8.js.txt:117

### src/server/01-pwa-api.gs.txt

- pwaKey_ src/server/01-pwa-api.gs.txt:43
- apiOut_ src/server/01-pwa-api.gs.txt:51
- apiCall src/server/01-pwa-api.gs.txt:54
- apiPing src/server/01-pwa-api.gs.txt:72
- pwaSetupPage_ src/server/01-pwa-api.gs.txt:74
- doGet src/server/01-pwa-api.gs.txt:95
- kb src/server/01-pwa-api.gs.txt:115
- runImportSteps_ src/server/01-pwa-api.gs.txt:150
- runImports src/server/01-pwa-api.gs.txt:173

### src/server/02-speed-plan.gs.txt

- importsTick src/server/02-speed-plan.gs.txt:5
- importsSetup src/server/02-speed-plan.gs.txt:11
- importsEnsureTrigger_ src/server/02-speed-plan.gs.txt:17
- batchCalls src/server/02-speed-plan.gs.txt:26
- getWorkspaceData src/server/02-speed-plan.gs.txt:35
- kb src/server/02-speed-plan.gs.txt:72
- deployedBuild_ src/server/02-speed-plan.gs.txt:83
- speedTimer_ src/server/02-speed-plan.gs.txt:84
- speedPart_ src/server/02-speed-plan.gs.txt:98
- logSpeed src/server/02-speed-plan.gs.txt:101
- logSpeedMany src/server/02-speed-plan.gs.txt:111
- readAllDays_ src/server/02-speed-plan.gs.txt:128
- getNotesSeeds_ src/server/02-speed-plan.gs.txt:130
- getUrgentDays_ src/server/02-speed-plan.gs.txt:150
- has src/server/02-speed-plan.gs.txt:157
- getDaysRange src/server/02-speed-plan.gs.txt:168
- getDaysRange_ src/server/02-speed-plan.gs.txt:174
- hashesFor src/server/02-speed-plan.gs.txt:177

### src/server/03-save-day-pads.gs.txt

- saveDay src/server/03-save-day-pads.gs.txt:13
- savePlanPad src/server/03-save-day-pads.gs.txt:39
- saveThoughtPad src/server/03-save-day-pads.gs.txt:55
- getScratchPad src/server/03-save-day-pads.gs.txt:70
- saveScratchPad src/server/03-save-day-pads.gs.txt:74
- syncCol_ src/server/03-save-day-pads.gs.txt:87
- openTasks_ src/server/03-save-day-pads.gs.txt:100
- cellHash_ src/server/03-save-day-pads.gs.txt:105
- appBuild_ src/server/03-save-day-pads.gs.txt:114
- backupCell_ src/server/03-save-day-pads.gs.txt:125
- getSyncState src/server/03-save-day-pads.gs.txt:141
- readScheduleForSync_ src/server/03-save-day-pads.gs.txt:158
- syncDiff_ src/server/03-save-day-pads.gs.txt:171

### src/server/04-referencemanifest.gs.txt

- referenceManifest_ src/server/04-referencemanifest.gs.txt:1
- moveScheduleToNotes_ src/server/04-referencemanifest.gs.txt:14
- fixUrgentBold_ src/server/04-referencemanifest.gs.txt:36
- fix src/server/04-referencemanifest.gs.txt:39
- splitSchedule_ src/server/04-referencemanifest.gs.txt:64
- addToScheduleCell_ src/server/04-referencemanifest.gs.txt:84
- getRefPins_ src/server/04-referencemanifest.gs.txt:113
- setReferencePin src/server/04-referencemanifest.gs.txt:117
- getReference_ src/server/04-referencemanifest.gs.txt:130
- saveReferenceItem src/server/04-referencemanifest.gs.txt:141
- normalize src/server/04-referencemanifest.gs.txt:170
- saveReferenceOrder src/server/04-referencemanifest.gs.txt:197
- saveReferenceExpanded src/server/04-referencemanifest.gs.txt:204
- addReferenceItem src/server/04-referencemanifest.gs.txt:210
- deleteReferenceItem src/server/04-referencemanifest.gs.txt:217

### src/server/05-archiverows.gs.txt

- archiveRows_ src/server/05-archiverows.gs.txt:1
- getArchive src/server/05-archiverows.gs.txt:6
- key src/server/05-archiverows.gs.txt:8
- restoreArchivedItem src/server/05-archiverows.gs.txt:24
- todayString_ src/server/05-archiverows.gs.txt:58
- isDate_ src/server/05-archiverows.gs.txt:67
- addDaysToDateString_ src/server/05-archiverows.gs.txt:74
- formatDate_ src/server/05-archiverows.gs.txt:89
- parseDate_ src/server/05-archiverows.gs.txt:124
- inboxRead_ src/server/05-archiverows.gs.txt:145
- inboxWrite_ src/server/05-archiverows.gs.txt:151
- getCardCats_ src/server/05-archiverows.gs.txt:163
- cardCatsMisc_ src/server/05-archiverows.gs.txt:185
- words src/server/05-archiverows.gs.txt:186
- cardCatsLearn_ src/server/05-archiverows.gs.txt:193
- words src/server/05-archiverows.gs.txt:194
- cardCatsHealth_ src/server/05-archiverows.gs.txt:202
- cardCatsBatch2_ src/server/05-archiverows.gs.txt:212
- cardCatsBatch1_ src/server/05-archiverows.gs.txt:225
- saveCardCats src/server/05-archiverows.gs.txt:245

### src/server/06-claude-items-can-be.gs.txt

- focusGenerationText_ src/server/06-claude-items-can-be.gs.txt:9
- fail src/server/06-claude-items-can-be.gs.txt:10
- readFocus_ src/server/06-claude-items-can-be.gs.txt:26
- writeFocus_ src/server/06-claude-items-can-be.gs.txt:35
- focusMirror_ src/server/06-claude-items-can-be.gs.txt:44
- readFocusProps_ src/server/06-claude-items-can-be.gs.txt:55
- getFocus src/server/06-claude-items-can-be.gs.txt:77
- mergeFocus_ src/server/06-claude-items-can-be.gs.txt:86
- same src/server/06-claude-items-can-be.gs.txt:88
- object src/server/06-claude-items-can-be.gs.txt:89
- stamp src/server/06-claude-items-can-be.gs.txt:90
- merge src/server/06-claude-items-can-be.gs.txt:91
- records src/server/06-claude-items-can-be.gs.txt:106
- uniq src/server/06-claude-items-can-be.gs.txt:107
- order src/server/06-claude-items-can-be.gs.txt:116
- saveFocus src/server/06-claude-items-can-be.gs.txt:137
- writeFocusProps_ src/server/06-claude-items-can-be.gs.txt:158

### src/server/07-fun-list.gs.txt

- getFun src/server/07-fun-list.gs.txt:4
- saveFun src/server/07-fun-list.gs.txt:8
- mergeList src/server/07-fun-list.gs.txt:13
- getNewThings src/server/07-fun-list.gs.txt:28
- saveNewThings src/server/07-fun-list.gs.txt:32
- mergeList src/server/07-fun-list.gs.txt:37
- inboxOut_ src/server/07-fun-list.gs.txt:52
- inboxFromDocs_ src/server/07-fun-list.gs.txt:56
- inboxDoc_ src/server/07-fun-list.gs.txt:64
- getInbox src/server/07-fun-list.gs.txt:70
- updateInboxItem src/server/07-fun-list.gs.txt:89
- addInboxItem src/server/07-fun-list.gs.txt:118
- dismissInboxItem src/server/07-fun-list.gs.txt:136
- doneEsc_ src/server/07-fun-list.gs.txt:169
- doneProject_ src/server/07-fun-list.gs.txt:177
- doneItemName_ src/server/07-fun-list.gs.txt:178
- doneCheck_ src/server/07-fun-list.gs.txt:179
- doneHeaderHtml_ src/server/07-fun-list.gs.txt:180
- normLogType_ src/server/07-fun-list.gs.txt:186
- guessLogType_ src/server/07-fun-list.gs.txt:190

### src/server/08-doneitemhtml.gs.txt

- doneItemHtml_ src/server/08-doneitemhtml.gs.txt:1
- doneLineHtml_ src/server/08-doneitemhtml.gs.txt:19
- doneBlocks_ src/server/08-doneitemhtml.gs.txt:26
- doneAttr_ src/server/08-doneitemhtml.gs.txt:37
- doneText_ src/server/08-doneitemhtml.gs.txt:38
- doneUnesc_ src/server/08-doneitemhtml.gs.txt:39
- doneStrip_ src/server/08-doneitemhtml.gs.txt:40
- groupClaudeDone_ src/server/08-doneitemhtml.gs.txt:44
- groupOf src/server/08-doneitemhtml.gs.txt:54
- isBlank src/server/08-doneitemhtml.gs.txt:103
- doneNowHm_ src/server/08-doneitemhtml.gs.txt:126
- doneSecOfHm_ src/server/08-doneitemhtml.gs.txt:127
- doneSecNow_ src/server/08-doneitemhtml.gs.txt:128
- doneTargetDate_ src/server/08-doneitemhtml.gs.txt:134
- doneFutureLines_ src/server/08-doneitemhtml.gs.txt:142
- appendDoneInSection_ src/server/08-doneitemhtml.gs.txt:159
- sectionOf src/server/08-doneitemhtml.gs.txt:161
- stripDaySections_ src/server/08-doneitemhtml.gs.txt:179
- removeDaySections_ src/server/08-doneitemhtml.gs.txt:184

### src/server/09-sheet-intake.gs.txt

- intakeUrg_ src/server/09-sheet-intake.gs.txt:10
- applyDeployedCodeLog_ src/server/09-sheet-intake.gs.txt:26
- text src/server/09-sheet-intake.gs.txt:50
- refInboxClean_ src/server/09-sheet-intake.gs.txt:74
- applyRefInbox_ src/server/09-sheet-intake.gs.txt:82
- tracksEsc_ src/server/09-sheet-intake.gs.txt:124
- tracksText_ src/server/09-sheet-intake.gs.txt:125
- tracksBlocks_ src/server/09-sheet-intake.gs.txt:127
- tracksLinesHtml_ src/server/09-sheet-intake.gs.txt:137
- tracksInboxAdd_ src/server/09-sheet-intake.gs.txt:150
- isHead src/server/09-sheet-intake.gs.txt:156
- trackEnd src/server/09-sheet-intake.gs.txt:157
- applyTracksInbox_ src/server/09-sheet-intake.gs.txt:193
- confirmRows_ src/server/09-sheet-intake.gs.txt:220
- confirmCardHtml_ src/server/09-sheet-intake.gs.txt:239
- short src/server/09-sheet-intake.gs.txt:241
- clip src/server/09-sheet-intake.gs.txt:242
- render src/server/09-sheet-intake.gs.txt:251

### src/server/10-syncconfirmcard.gs.txt

- syncConfirmCard_ src/server/10-syncconfirmcard.gs.txt:1
- confirmCardWork_ src/server/10-syncconfirmcard.gs.txt:14
- intakeDate_ src/server/10-syncconfirmcard.gs.txt:52
- intakeDateFormatter_ src/server/10-syncconfirmcard.gs.txt:58
- intakeTime_ src/server/10-syncconfirmcard.gs.txt:69
- doneRowHashes_ src/server/10-syncconfirmcard.gs.txt:81
- rowIdentityHashes_ src/server/10-syncconfirmcard.gs.txt:85
- sheetDoneRows_ src/server/10-syncconfirmcard.gs.txt:123
- sheetTaskRows_ src/server/10-syncconfirmcard.gs.txt:143
- importGate_ src/server/10-syncconfirmcard.gs.txt:174
- importEvery_ src/server/10-syncconfirmcard.gs.txt:189
- applyClaudeDone_ src/server/10-syncconfirmcard.gs.txt:196

### src/server/11-note-html.gs.txt

- noteInline_ src/server/11-note-html.gs.txt:7
- noteLineHtml_ src/server/11-note-html.gs.txt:15
- noteBlockHtml_ src/server/11-note-html.gs.txt:37
- noteBlockFlatHtml_ src/server/11-note-html.gs.txt:57
- applyClaudeTasks_ src/server/11-note-html.gs.txt:73
- line src/server/11-note-html.gs.txt:97
- applyClaudeNotes_ src/server/11-note-html.gs.txt:126
- revKey src/server/11-note-html.gs.txt:136

### src/server/12-calendar-access.gs.txt

- calAccess_ src/server/12-calendar-access.gs.txt:26
- pickedCalendars_ src/server/12-calendar-access.gs.txt:51
- calWritable_ src/server/12-calendar-access.gs.txt:58
- calRequireWritable_ src/server/12-calendar-access.gs.txt:63
- getCalendarPicker src/server/12-calendar-access.gs.txt:67
- setCalendarPicked src/server/12-calendar-access.gs.txt:74
- getCalEventsHide src/server/12-calendar-access.gs.txt:83
- setCalEventsHide src/server/12-calendar-access.gs.txt:88
- evListOf_ src/server/12-calendar-access.gs.txt:99
- getEvList src/server/12-calendar-access.gs.txt:100
- setEvList src/server/12-calendar-access.gs.txt:101
- getFadCals src/server/12-calendar-access.gs.txt:112
- setFadCals src/server/12-calendar-access.gs.txt:113
- getMainCalendarEvents src/server/12-calendar-access.gs.txt:120
- addAllDayTask src/server/12-calendar-access.gs.txt:163

### src/server/13-hold-menu-fields-for.gs.txt

- calMetaKey_ src/server/13-hold-menu-fields-for.gs.txt:3
- syncCalUrgencyColor_ src/server/13-hold-menu-fields-for.gs.txt:8
- setCalendarEventMeta src/server/13-hold-menu-fields-for.gs.txt:19
- getCalendarEvents src/server/13-hold-menu-fields-for.gs.txt:32
- calPanelSetOrder src/server/13-hold-menu-fields-for.gs.txt:94
- calTidClean_ src/server/13-hold-menu-fields-for.gs.txt:112
- calPanelEventOut_ src/server/13-hold-menu-fields-for.gs.txt:113
- calPanelDesc_ src/server/13-hold-menu-fields-for.gs.txt:139
- getCalendarRange src/server/13-hold-menu-fields-for.gs.txt:147

### src/server/14-raw-range-read.gs.txt

- calPanelRead_ src/server/14-raw-range-read.gs.txt:2
- calPanelAttachMeta_ src/server/14-raw-range-read.gs.txt:21
- calPanelRangeApi_ src/server/14-raw-range-read.gs.txt:34
- calCopyWindow_ src/server/14-raw-range-read.gs.txt:92
- next src/server/14-raw-range-read.gs.txt:94
- calCopyMonths_ src/server/14-raw-range-read.gs.txt:100
- calCopySync_ src/server/14-raw-range-read.gs.txt:104
- calSyncNow src/server/14-raw-range-read.gs.txt:126
- calPanelMain_ src/server/14-raw-range-read.gs.txt:135
- calApiStartMs_ src/server/14-raw-range-read.gs.txt:144
- calApiInstance_ src/server/14-raw-range-read.gs.txt:145
- calApiTimes_ src/server/14-raw-range-read.gs.txt:153
- d src/server/14-raw-range-read.gs.txt:154

### src/server/15-calrecurringedit.gs.txt

- calRecurringEdit_ src/server/15-calrecurringedit.gs.txt:1
- calPanelWhen_ src/server/15-calrecurringedit.gs.txt:22
- calPanelOut_ src/server/15-calrecurringedit.gs.txt:40
- calPanelEditable_ src/server/15-calrecurringedit.gs.txt:46
- calPanelCreateEvent src/server/15-calrecurringedit.gs.txt:52
- calPanelCreateMany src/server/15-calrecurringedit.gs.txt:78
- calPanelUpdateEvent src/server/15-calrecurringedit.gs.txt:82
- calPanelMoveEvent src/server/15-calrecurringedit.gs.txt:93
- calPanelSetColor src/server/15-calrecurringedit.gs.txt:115
- calMetaUrgFromColor src/server/15-calrecurringedit.gs.txt:126
- calPanelDuplicateEvent src/server/15-calrecurringedit.gs.txt:135
- calPanelDeleteEvent src/server/15-calrecurringedit.gs.txt:151

### src/server/16-plan-events.gs.txt

- planEventParts_ src/server/16-plan-events.gs.txt:19
- planEventInfo_ src/server/16-plan-events.gs.txt:24
- getPlan src/server/16-plan-events.gs.txt:35
- planSave src/server/16-plan-events.gs.txt:45
- inGroup src/server/16-plan-events.gs.txt:50
- planSchedule src/server/16-plan-events.gs.txt:95
- planRelink_ src/server/16-plan-events.gs.txt:128
- planRelinkEvent src/server/16-plan-events.gs.txt:137
- planRelinkLocked_ src/server/16-plan-events.gs.txt:141
- planMoveEv_ src/server/16-plan-events.gs.txt:146

### src/server/17-move-to-date-for.gs.txt

- planMoveEvent src/server/17-move-to-date-for.gs.txt:2
- calEventAt_ src/server/17-move-to-date-for.gs.txt:11
- calRetitleLinked src/server/17-move-to-date-for.gs.txt:22
- setCalendarEventTitle src/server/17-move-to-date-for.gs.txt:42
- setCalendarEventDone src/server/17-move-to-date-for.gs.txt:53
- archiveAuto_ src/server/17-move-to-date-for.gs.txt:96
- archiveTick_ src/server/17-move-to-date-for.gs.txt:100
- setArchiveAuto src/server/17-move-to-date-for.gs.txt:108
- archiveName_ src/server/17-move-to-date-for.gs.txt:114
- archiveMarker_ src/server/17-move-to-date-for.gs.txt:116
- archiveIsEligible_ src/server/17-move-to-date-for.gs.txt:118
- archiveCompletedTasks src/server/17-move-to-date-for.gs.txt:129
- archiveIntoDay_ src/server/17-move-to-date-for.gs.txt:174

### src/server/18-clear-the-done-group.gs.txt

- calClearDone src/server/18-clear-the-done-group.gs.txt:8
- calRestoreArchived src/server/18-clear-the-done-group.gs.txt:51
- authorizeCalendar src/server/18-clear-the-done-group.gs.txt:92
- appendTasksToDay src/server/18-clear-the-done-group.gs.txt:99
- taskMetaAttrs_ src/server/18-clear-the-done-group.gs.txt:120
- getDayTasks src/server/18-clear-the-done-group.gs.txt:134
- parseTasks_ src/server/18-clear-the-done-group.gs.txt:140
- attr src/server/18-clear-the-done-group.gs.txt:148
- taskText_ src/server/18-clear-the-done-group.gs.txt:167

### src/server/19-send-task-to-day.gs.txt

- appendTaskToDay src/server/19-send-task-to-day.gs.txt:3
- saveLookSnapshot src/server/19-send-task-to-day.gs.txt:20
- calBacklogRestoreColor_ src/server/19-send-task-to-day.gs.txt:63
- calBacklogEventId_ src/server/19-send-task-to-day.gs.txt:76
- calBacklogSweep_ src/server/19-send-task-to-day.gs.txt:79
- calBacklogIsDone_ src/server/19-send-task-to-day.gs.txt:129
- calBacklogStartDay_ src/server/19-send-task-to-day.gs.txt:134
- calBacklogRoll_ src/server/19-send-task-to-day.gs.txt:141

### src/server/20-backlog-sync.gs.txt

- calBacklogApplyOps_ src/server/20-backlog-sync.gs.txt:4
- calBacklogList_ src/server/20-backlog-sync.gs.txt:26
- calBacklogSync src/server/20-backlog-sync.gs.txt:34
- calBacklogPublishIfDirty_ src/server/20-backlog-sync.gs.txt:45
- calBacklogTick_ src/server/20-backlog-sync.gs.txt:48
- planEvRefresh_ src/server/20-backlog-sync.gs.txt:58
- calBacklogPlace src/server/20-backlog-sync.gs.txt:75
- calBacklogPlace__ src/server/20-backlog-sync.gs.txt:78
- calBacklogPlaceMany src/server/20-backlog-sync.gs.txt:90
- calBacklogPlaceMany__ src/server/20-backlog-sync.gs.txt:93
- calBacklogPlaceIn_ src/server/20-backlog-sync.gs.txt:104
- calBacklogComplete src/server/20-backlog-sync.gs.txt:158
- calBacklogComplete__ src/server/20-backlog-sync.gs.txt:161

### src/server/21-send-to-backlog.gs.txt

- calBacklogSend src/server/21-send-to-backlog.gs.txt:5
- calBacklogSend__ src/server/21-send-to-backlog.gs.txt:8
- getKim src/server/21-send-to-backlog.gs.txt:41
- saveKim src/server/21-send-to-backlog.gs.txt:46

## CSS blocks (line comment)

### Index.html

- 360 Filled in by Apps Script (Code.gs doGet), so the first screen needs no
- 367 Early data request (2026-11-21; the saved-screen picture was removed 2026-11-25 as /dev-only bloat):

### Index_LateCss.html

- 9 Task cards (Julius, 2026-10-27) =====
- 21 A tapped / typed-in subtask gets its own indented cell ring (starts at its checkbox), not the full c
- 29 Side space (Julius, 2026-10-28): one multiplier for the left/right room in cells, section boxes and
- 33 Quiet cards (Julius, 2026-10-28): no card outline at rest — the borders stay transparent so
- 38 Drag grip on the focused card line (Julius, 2026-10-28) — overlay, never part of the cell.
- 45 Day sections (Julius, 2026-10-27): Morning / Afternoon / Evening separators in the Today cell.
- 48 Day section boxes (Julius, 2026-10-27): each section is its own rounded box like the Suggested Day —
- 60 Time frames on the section lines (Julius, 2026-10-27; display only, not saved): his day runs ~8:30 a
- 66 Same short look for the older Morning / Afternoon / Evening title lines (Julius, 2026-11-01). Displa
- 77 Subject color in the checkbox (Julius, 2026-10-27; default): card stays neutral, the subject
- 81 Whole card, subtle (2026-11-03, Julius): same tint at a third of the strength.
- 83 Subtle + border (2026-11-04, Julius): one tint everywhere, a hint of the subject color over the blac
- 87 Subtle + border line (2026-11-03, Julius): same tint, card outline in a brighter subject color.
- 91 Urgent rows become cells in this mode (2026-11-04, Julius).
- 94 Thinner outline in Cal Events, Urgent and History / Log (2026-11-05, Julius: "a little"; was 1.5px —
- 96 Urgent + History / Log styled exactly like Cal Events (2026-11-04, Julius): same section background,
- 107 Subject-only border mode: no subject fill; urgency remains independently marked.
- 109 Keep subject colors readable without the bright outlines/fold controls.
- 142 Urgency stands out (Julius, 2026-10-27): thicker colored border + a dark gap before the subject fill
- 143 Slimmer (Julius, 2026-10-28): same size as any box, 2px urgency border drawn over the subject fill
- 151 Urgency mark (Julius, 2026-10-28: the urgency border around the subject fill looked gaudy).
- 165 Drag the checkbox to move the card; the page doesn't scroll from a checkbox.
- 167 Hold-to-drag ready (2026-10-28): the held card gets a ring; move to drag.
- 174 Task → calendar drop spot (2026-11-23): time line + label, or the all-day cell outlined.
- 179 Subject row in the hold menu
- 181 Never cut off on a phone: scrolls inside instead (2026-10-31, Julius).
- 192 Uniform section lines (2026-11-04, Julius): every section and header line is 2px in --divider.
- 194 Uniform lines, round 2 (2026-11-05, Julius: "match the thickest, all look the same"): the lines the 
- 207 Hold-to-expand labels never select text (2026-11-04, Julius).
- 209 Tracks: less margin (2026-12-03 23:55, Julius: "some are so narrow in their columns for text… conser
- 216 Subject row collapsed (2026-12-03 23:55): one tappable line with the current pick; ▸ opens the choic
- 225 Block borders (2026-11-04, Julius): see the script below.
- 235 Title cells (2026-11-21, Julius): a little room above a title box and below its last line. Render-on
- 241 Block timer MVP (2026-11-05, Julius). Bar + chips are render-only: they live next to the Blocks pad,
- 243 2026-11-12: Blocks pad hidden while the Timer slot is empty, so its bar + chips stay hidden too.
- 280 Minimal time sections (2026-11-07, Julius: lines bled past the box's left edge, too much space). App
- 283 Less room outside the boxes (2026-11-07): the day row's side padding drops to 2px (boxes sit 1px ins
- 286 A little space between Morn / After / Night (2026-11-07): gap + the thin line above After and Night.
- 288 One line: icon, label, then the count as a small green cell like the group buttons (51/53 ✓ −).
- 295 Header lines (2026-11-07, Julius): the line under each time section's title is 1px in the section's 
- 301 Tighter titles (2026-11-07, Julius): less empty space in the Morn / Aft / Eve title rows.
- 308 Space between Morn / Aft / Eve boxes (2026-11-07, Julius: ~50px → a small, comfortable gap). The bla
- 312 Group names (Gantt, Userscripts…): underlined, not bold.

### Index_LateCssCal.html

- 12 Phone peek (2026-11-10, Julius): leave a ~28px strip of the page showing on the left (tap it to clos
- 14 Resizable width (2026-11-08, Julius): drag the left edge; saved per device (fw.calWidth), phone too 
- 30 Calendar backlog (2026-11-11, Julius): phone = bottom half under the calendar; wider = list on the l
- 43 No wasted columns (2026-11-14, Julius): the full name wraps across the whole row; the date and ✕ sit
- 48 2026-11-21 (Julius: "pressing X in the backlog doesn't get rid of them"): the ✕ was ~10 px wide, so 
- 57 Full-screen calendar (2026-11-14, Julius): one more slide left from the half-screen calendar. Same p
- 66 Full screen left column (2026-11-14, Julius): all-day tasks on top (Week = grouped by day), backlog 
- 76 Full screen ↻ ✕ top right (2026-11-14, Julius): pinned to the corner instead of wrapping onto a 3rd 
- 79 Full screen, one toolbar line (2026-11-15, Julius): no ‹ › (swipe changes days), ◉ − + float subtly 
- 107 Plan folded: the toolbar's first row makes room for ↻ ✕ (phone: only the first chunk, so row 2 keeps
- 111 Full screen (2026-11-14 evening, Julius): no BL button — the backlog always sits in the left column 
- 114 Minimize the backlog (2026-11-14, Julius): ▾ on its header folds it to a bar at the bottom, all-day 
- 137 Ordered group (2026-11-22): number badge on each Ordered task, hint on an empty Ordered header.
- 153 Quadrant separators (2026-11-14 night, Julius: "make them white so it's very visible"): solid white 
- 160 Full screen columns always half / half (2026-11-15, Julius): the left / right line can't be dragged,
- 162 Slider back (2026-12-02, Julius: "a slider between the left half and right half so I can experiment"
- 167 Full-screen 3D (2026-11-30 night, Julius: drag between the 3 days, all in view, slider for calendar 
- 177 3D = only the 3 days (2026-12-01 22:21, Julius: "3-day view should completely cover the list on the 
- 181 3D focus (2026-11-30 night): tapped event outlined, the rest dimmed; dark mode first (light ring on 
- 186 2026-11-21 11:42 (Julius): no line between the all-day box and the backlog, just the two boxes; the 
- 191 Sun colors (2026-11-14 night, Julius): full screen + half-screen docked calendar (asked again 2026-1
- 193 2026-11-21 (Julius: "too much going on"): the timeline itself has no tint any more; the day's sky (n
- 196 2026-11-21 later (Julius: "a bit much, more subtle"): the sky is a thin 3 px stripe on the strip's r
- 197 2026-11-21 7:43 am (Julius: "too bright, more subtle, cuts into the 4am text"): 3 px stripe at 55% s
- 201 Gap labels (2026-11-21, Julius; docs/NOTES.md → Gap labels): muted duration centered in the empty sp
- 208 Tight cells (2026-11-14 night, Julius: "squeeze more room out, get rid of empty space and margin, te
- 211 Keep In Mind tab beside Backlog (2026-11-25): full screen only
- 219 Prev tab + tab shading (2026-11-26, Julius: "the tab you're in is shaded darker"). Backlog's tab = t
- 231 ✦ AI tab (2026-11-30): 4th tab after BL, PWA only; the real AI panel fills the box.
- 244 BL label (2026-11-26): the box says "BL n" in full screen, "Backlog n" elsewhere.
- 249 Tighter bottom-left box (2026-11-26, Julius: "reduce the margins"): less inset from the edges, thinn
- 256 Task-log cells + folds (2026-12-01 23:34, Julius): Prev and (full calendar) Backlog rows read as pla
- 265 Prev ↑ send button at the line's end (12/4), same look as the Tracks ↑ but inline + smaller; wider t
- 278 Google-style resize circles (2026-12-01 23:35, Julius: "when I select a calendar event in the timeli
- 293 Prev day header count split (12/2 23:09): small ○ open / ✓ done chips after the date, muted.
- 301 Left boxes, same width + tighter (2026-12-02 21:47, Julius: "shrink the margins a little bit more an
- 320 Full screen top-left list (2026-11-30, Julius: "match the size of the text… the box is getting cut o
- 347 Half-screen all-day strip: the Done group starts with a line across, so to-do and done read as two l
- 355 Phone: narrower backlog and a compact toolbar (wrapping onto 2 rows) so the calendar keeps its room.
- 374 FullCalendar look: follows the app's light / dark theme.
- 388 Phase 2: event form + delete confirm (same bottom sheet as the detail card).
- 406 Phase 3a: daily plan above the timeline.
- 427 Phase 3b: a plan row you can hold and drag onto the timeline (the whole row, since phones snap a tou

### Index_LateCssLayout.html

- 3 2026-11-12: Blocks moved to the bottom of the middle column (#blocksScroll); the split bar
- 31 2026-11-11 (Julius): the blue "Ref" tag was too much — back to the quiet edge tab, just a little wid
- 34 Hidden top row (2026-11-21): the toolbar is gone; a thin strip at the top brings it back.
- 40 Keep In Mind border color picker (2026-11-21)
- 48 Keep In Mind pin (2026-11-21).
- 49 (the 📌 is painted by paintGroups in Index_Cards since 2026-11-22: tap it to unpin)
- 50 Reference → Keep In Mind drag (2026-11-21)
- 55 Keep In Mind "Completed · n" (2026-11-24, Julius): render-only header under each category, tap = fol
- 61 Reference = right half (2026-11-21, Julius; NOTES "C. Reference = right half"): exactly half the scr
- 71 2026-11-11 (Julius): no pull tab on the edge — the Ref button (next to Cols) and the edge swipe open
- 74 Cal Events, Google Calendar layout (2026-11-11, Julius): bar (▾ Events · hidden · ⚙ − +), the list (
- 79 Separator = drag bar (2026-11-11, Julius): the 2px line between the list and the timeline can be dra
- 82 Docked big calendar (2026-11-13, Julius): the 📅 panel itself fills the timeline spot, Day view, sam
- 94 Compact calendar (2026-11-13, Julius: buttons cut off): tighter toolbar, ◉ Today, BL n, close − +, s
- 99 12 AM sits at the very top edge, so its label (centered on the line) was cut off (2026-11-15, Julius
- 101 Docked: narrower time column, no FRI 13 badge (the date is on the header line) (2026-11-13 evening, 
- 108 All-day row (2026-11-15 13:21, Julius: "the line under the all-day tasks is basically invisible, mak
- 112 2026-11-21 10:57 (Julius: "brighter, wider, more obvious, it's hard to see"): full-strength color + 
- 141 the calendar keeps sideways finger swipes for itself (day change), so the app doesn't slide from the
- 144 Backlog column left of Cal Events: the app slides left by its width (2026-11-13, Julius).
- 150 Half view snap points (2026-11-13): History + middle at the left, middle + calendar at the right.
- 154 Phone swipe (2026-11-13, Julius: "sliding right doesn't work"): inner scrollers had overscroll-behav
- 157 History's day editor was pan-y only (vertical), so a sideways swipe there did nothing.
- 184 Only the center handle drags (2026-11-11, Julius): the line itself ignores touches so scrolling past
- 199 − / + live on the timeline itself (2026-11-11, Julius): stuck to its top-right corner, always next t
- 215 Narrow Cal Events column (phone, 3 columns): tighter header so 🔍 still fits.

### tracker/App.html

- 87 calendar
- 118 report
- 128 sheet
