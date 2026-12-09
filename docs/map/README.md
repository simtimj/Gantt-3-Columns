# Feature cards (P5, 2026-12-08)

One small page per feature: what it is, where it starts, data, tests, gotchas. Ranges are never written here (they drift):
run `node tools/where.mjs <feature>` for current file:line ranges, smoke lines and notes. Features: see `FEATURES` in
tools/gen-index.mjs. Add a gotcha line when a fix teaches one.

tracks · all-day-box · calendar-save · sync · timer · ai-voice

**Generated parts (P13)**: parts listed in `SRC_PARTS` (tools/parts.mjs) are joined from `src/<feature>/*.txt`. Edit the src files; `node tools/parts.mjs` rebuilds the part (byte for byte); check.mjs fails if a part was edited by hand. Now 14 parts: Index_CardsKim ← src/tracks, and Cards, LateCssBatch, CalFull, Search, CalView, Editors, CssDark, Sync, RefOptions, Reference, Main, NextSteps, LateCssGcal ← src/<name>/ (see SRC_PARTS).

**Fast logic tests**: `node tools/unit.mjs` (tools/unit/*.test.mjs, functions loaded by name from the source). Prefer one for any pure logic fix.
