// Tracks Inbox (2026-12-12): rows in the "Tracks Inbox" tab add "[ ] …" lines to the end of a track (or a new track).
// No Google access: Code.gs + Store.gs in a vm with a Sheet-only fake (the database backend off).
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const source = fs.readFileSync('Code.gs', 'utf8') + '\n' + fs.readFileSync('Store.gs', 'utf8').replace(/const FIREBASE_PROJECT_ = '[^']*';/, "const FIREBASE_PROJECT_ = '';");

function fixture(kimHtml) {
  const backups = [];
  function sheet(name, rows) { return { name, rows,
    getLastRow() { return this.rows.length; },
    getLastColumn() { return Math.max(...this.rows.map(r => r.length)); },
    getRange(r, c, h = 1, w = 1) {
      const get = () => Array.from({ length: h }, (_, i) => Array.from({ length: w }, (_, j) => this.rows[r - 1 + i]?.[c - 1 + j] ?? ''));
      return { getValues: get, getDisplayValues: () => get().map(x => x.map(String)), getValue: () => get()[0][0],
        setValues: v => v.forEach((row, i) => row.forEach((x, j) => { this.rows[r - 1 + i] ||= []; this.rows[r - 1 + i][c - 1 + j] = x; })),
        setValue: x => { this.rows[r - 1] ||= []; this.rows[r - 1][c - 1] = x; } };
    } }; }
  const inbox = sheet('Tracks Inbox', [['Date', 'Track', 'Lines', 'Status']]);
  const kim = sheet('Keep In Mind', [['Keep In Mind', 'Saved at (ms)'], [kimHtml, 1]]);
  const sheets = new Map([['Tracks Inbox', inbox], ['Keep In Mind', kim]]);
  const ss = { getSheetByName: n => sheets.get(n) || null, getName: () => 'test' };
  const ctx = vm.createContext({ console, SpreadsheetApp: { getActiveSpreadsheet: () => ss },
    LockService: { getScriptLock: () => ({ tryLock: () => true, waitLock: () => true, releaseLock() {} }) },
    PropertiesService: { getScriptProperties: () => ({ setProperty() {}, getProperty: () => null, getProperties: () => ({}) }) } });
  vm.runInContext(source, ctx);
  ctx.getOrCreateSheet_ = n => ss.getSheetByName(n);
  ctx.storeBackend_ = () => 'sheet';
  ctx.todayString_ = () => '2026-12-12';
  ctx.backupCell_ = (...a) => backups.push(a);
  return { ctx, inbox, kim, backups };
}
const L = (t, lv) => '<div class="check-line" data-level="' + lv + '"><input type="checkbox"><span class="check-text">' + t + '</span></div>';
const start = '<div data-tl="1" data-tcr="1">Work</div>' + L('Email', 0) + '<div><br></div><div data-tl="1" data-tcr="2">Dailies</div>' + L('Water', 0) + L('Walk', 1) + '<div><br></div><div data-tl="1">Twin</div><div><br></div><div data-tl="1">Twin</div>';
const f = fixture(start);
f.inbox.rows.push(['2026-12-12', 'dailies', '[ ] ↻ Morning\n    [ ] Sit\n        [x] Hip <b>\n[ ] ↻ Flat', '']);
f.inbox.rows.push(['2026-12-12', 'Twin', '[ ] a', '']);
f.inbox.rows.push(['2026-12-12', 'Work', 'no boxes here', '']);
f.inbox.rows.push(['2026-12-12', 'New one', '[ ] b', '']);
f.inbox.rows.push(['2026-12-12', 'Work', '[ ] old', 'applied 2026-12-01']);
assert.equal(f.ctx.applyTracksInbox_(), 2, 'two rows applied');
const out = f.kim.rows[1][0];
const i = out.indexOf('Walk'), j = out.indexOf('↻ Morning'), k = out.indexOf('Twin');
assert.ok(i > 0 && j > i && j < k, 'added at the end of Dailies, before its blank line');
assert.match(out, /data-level="0" data-fold="1"><input type="checkbox"><span class="check-text">↻ Morning/, 'base level + ↻ parent folded');
assert.match(out, /class="check-line done" data-level="2" style="margin-left:48px"><input type="checkbox" checked><span class="check-text">Hip &lt;b&gt;/, 'deeper level, ticked, escaped');
assert.match(out, /data-level="0"><input type="checkbox"><span class="check-text">↻ Flat/, '↻ with no subtasks not folded');
assert.match(out, /<div><br><\/div><div data-tl="1" data-tcr="\d+">New one<\/div><div class="check-line" data-level="1"/, 'unknown track = new track at the end');
assert.deepEqual(f.inbox.rows.slice(1).map(r => r[3].split(':')[0].split(' ')[0]), ['applied', 'error', 'error', 'applied', 'applied']);
assert.match(f.inbox.rows[2][3], /2 tracks titled/);
assert.match(f.inbox.rows[3][3], /no "\[ \]/);
assert.equal(f.backups.length, 1, 'old Tracks backed up once');
assert.ok(out.startsWith('<div data-tl="1" data-tcr="1">Work</div>' + L('Email', 0) + '<div><br></div>'), 'other tracks untouched');
assert.equal(f.ctx.applyTracksInbox_(), 0, 'second run: nothing new');
assert.equal(f.kim.rows[1][0].match(/↻ Morning/g).length, 1, 'never added twice');
{ // rename (12/13): only the title text changes; unknown track = error
  const g = fixture('<div data-tl="1" data-tcr="5" data-tlon="o">↻ Long old name</div>' + L('Stretch', 1) + '<div><br></div>');
  g.inbox.rows.push(['2026-12-13', '↻ long old name', 'rename: ↻ 🌙 Mobility & more', '']);
  g.inbox.rows.push(['2026-12-13', 'Nope', 'rename: X', '']);
  assert.equal(g.ctx.applyTracksInbox_(), 1, 'rename applied');
  assert.equal(g.kim.rows[1][0], '<div data-tl="1" data-tcr="5" data-tlon="o">↻ 🌙 Mobility &amp; more</div>' + L('Stretch', 1) + '<div><br></div>', 'title renamed, rest kept');
  assert.match(g.inbox.rows[2][3], /^error: no track titled/);
}
{ // 12/16: rename keeps a ↻; replace: swaps the track's lines (stray sub-titles too), other tracks kept
  const g = fixture('<div data-tl="1" data-tcr="5">Sun ↻</div>' + L('b', 2) + '<div data-tl="1">Stray</div>' + L('a', 2) + '<div><br></div><div data-tl="1">Next</div>' + L('z', 0));
  g.inbox.rows.push(['2026-12-16', 'Sun ↻', 'rename: Sun AM', '']);
  g.inbox.rows.push(['2026-12-16', 'Sun AM ↻', 'replace:\n[ ] Sit\n    [x] Hip', '']);
  g.inbox.rows.push(['2026-12-16', 'Nope', 'replace:\n[ ] x', '']);
  assert.equal(g.ctx.applyTracksInbox_(), 2, 'rename + replace applied');
  assert.equal(g.kim.rows[1][0], '<div data-tl="1" data-tcr="5">Sun AM ↻</div><div class="check-line" data-level="1" style="margin-left:24px"><input type="checkbox"><span class="check-text">Sit</span></div><div class="check-line done" data-level="2" style="margin-left:48px"><input type="checkbox" checked><span class="check-text">Hip</span></div><div><br></div><div data-tl="1">Next</div>' + L('z', 0));
  assert.match(g.inbox.rows[3][3], /^error: no track titled/);
}
console.log('✓ Tracks Inbox: replace:, rename keeps ↻, rename: New title, end of the named track at its level, ↻ parents folded, ticks, escaping, new track, errors, backup, never twice');
