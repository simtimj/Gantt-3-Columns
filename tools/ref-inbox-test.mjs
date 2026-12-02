// Ref Inbox (2026-12-01): rows in the "Ref Inbox" tab are appended to Reference cards by ID or exact title.
// No Google access: Code.gs + Store.gs in a vm with a Sheet-only fake (the database backend off).
import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
const source = fs.readFileSync('Code.gs', 'utf8') + '\n' + fs.readFileSync('Store.gs', 'utf8').replace(/const FIREBASE_PROJECT_ = '[^']*';/, "const FIREBASE_PROJECT_ = '';");

function fixture() {
  const backups = [];
  function sheet(name, rows) { return { name, rows,
    getLastRow() { return this.rows.length; },
    getLastColumn() { return Math.max(...this.rows.map(r => r.length)); },
    getDataRange() { return this.getRange(1, 1, this.rows.length, this.getLastColumn()); },
    getRange(r, c, h = 1, w = 1) {
      const get = () => Array.from({ length: h }, (_, i) => Array.from({ length: w }, (_, j) => this.rows[r - 1 + i]?.[c - 1 + j] ?? ''));
      return { getValues: get, getDisplayValues: () => get().map(x => x.map(String)), getValue: () => get()[0][0],
        setValues: v => v.forEach((row, i) => row.forEach((x, j) => { this.rows[r - 1 + i] ||= []; this.rows[r - 1 + i][c - 1 + j] = x; })),
        setValue: x => { this.rows[r - 1] ||= []; this.rows[r - 1][c - 1] = x; } };
    } }; }
  const inbox = sheet('Ref Inbox', [['Date', 'Card (ID or exact title)', 'HTML to add', 'Status']]);
  const ref = sheet('Reference', [['ID', 'ParentID', 'Type', 'Title', 'Content', 'Expanded', 'Sort'],
    ['c-buy', '', 'item', 'Buy', '<div>Milk</div>', true, 0],
    ['c-a', '', 'item', 'Twin', '<div>A</div>', true, 1],
    ['c-b', '', 'item', 'Twin', '<div>B</div>', true, 2]]);
  const sheets = new Map([['Ref Inbox', inbox], ['Reference', ref]]);
  const ss = { getSheetByName: n => sheets.get(n) || null, getName: () => 'test' };
  const cache = new Map(), props = {};
  const ctx = vm.createContext({ console, SpreadsheetApp: { getActiveSpreadsheet: () => ss },
    CacheService: { getScriptCache: () => ({ get: k => cache.get(k) ?? null, put: (k, v) => cache.set(k, v), getAll: ks => Object.fromEntries(ks.filter(k => cache.has(k)).map(k => [k, cache.get(k)])), putAll: o => Object.entries(o).forEach(([k, v]) => cache.set(k, v)) }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, waitLock: () => true, releaseLock() {} }) },
    PropertiesService: { getScriptProperties: () => ({ setProperty: (k, v) => props[k] = v, getProperty: k => props[k] ?? null, getProperties: () => ({ ...props }) }) } });
  vm.runInContext(source, ctx);
  ctx.cellHash_ = s => crypto.createHash('sha256').update(String(s)).digest('hex').slice(0, 16);
  ctx.getOrCreateSheet_ = n => ss.getSheetByName(n);
  ctx.storeBackend_ = () => 'sheet';
  ctx.todayString_ = () => '2026-12-01';
  ctx.backupCell_ = (...a) => backups.push(a);
  ctx.speedPart_ = (t, k, fn) => fn();
  return { ctx, inbox, ref, backups, cache };
}

let f = fixture();
f.inbox.rows.push(['2026-12-01', 'Buy', '<div class="check-line">Hose clamp</div>', '']);
f.inbox.rows.push(['2026-12-01', 'c-b', '<div onclick="x()">Only B</div><script>bad()</script>', '']);
f.inbox.rows.push(['2026-12-01', 'Twin', '<div>?</div>', '']);
f.inbox.rows.push(['2026-12-01', 'Nope', '<div>?</div>', '']);
f.inbox.rows.push(['2026-12-01', 'Buy', '<script>only()</script>', '']);
f.inbox.rows.push(['2026-12-01', 'Buy', '<div>old</div>', 'applied 2026-11-30']);
assert.equal(f.ctx.applyRefInbox_(), 2, 'two rows applied');
assert.equal(f.ref.rows[1][4], '<div>Milk</div><div class="check-line">Hose clamp</div>', 'appended by exact title');
assert.equal(f.ref.rows[3][4], '<div>B</div><div>Only B</div>', 'appended by ID, handler + script stripped');
assert.equal(f.ref.rows[2][4], '<div>A</div>', 'the other twin untouched');
assert.deepEqual(f.inbox.rows.slice(1).map(r => r[3].split(':')[0].split(' ')[0]), ['applied', 'applied', 'error', 'error', 'error', 'applied']);
assert.match(f.inbox.rows[3][3], /2 cards titled/);
assert.match(f.inbox.rows[5][3], /nothing to add/);
assert.equal(f.inbox.rows[6][3], 'applied 2026-11-30', 'done rows left alone');
assert.equal(f.backups.length, 2, 'old content backed up before each append');
assert.equal(f.ctx.applyRefInbox_(), 0, 'second run: nothing new');
assert.equal(f.ref.rows[1][4].match(/Hose clamp/g).length, 1, 'never appended twice');
// Through the imports gate: unchanged tab → skipped; a new row → applied.
f = fixture();
const run = () => f.ctx.importGate_(null, 'refInbox', 'Ref Inbox', null, () => f.ctx.applyRefInbox_());
f.inbox.rows.push(['2026-12-01', 'Buy', '<div>Gloves</div>', '']);
run(); assert.match(f.ref.rows[1][4], /Gloves/);
run(); run(); assert.equal(f.ref.rows[1][4].match(/Gloves/g).length, 1);
f.inbox.rows.push(['2026-12-01', 'Buy', '<div>Tape</div>', '']);
run(); assert.match(f.ref.rows[1][4], /Tape/);
// No tab → nothing.
f = fixture(); f.inbox.rows.length = 1; assert.equal(f.ctx.applyRefInbox_(), 0);
console.log('✓ Ref Inbox: append by ID / exact title, strip scripts + handlers, errors for missing / ambiguous / empty, backups, never twice, gate skip + new rows');
