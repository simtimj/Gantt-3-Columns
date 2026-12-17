// Timer: untracked gaps between today's entries (Index_ExtrasTimer todayGaps; GAP_MIN 15 min).
export default t => {
  const day = '2026-12-08', H = 3600000, base = Date.UTC(2026, 11, 8, 17); // 9:00 PT
  const laParts = ms => ({ date: ms >= base - 9 * H && ms < base + 15 * H ? day : 'other' });
  const { todayGaps } = t.load(['todayGaps'], { laParts, GAP_MIN: 15 * 60000 });
  const e = (a, b, run) => ({ segs: [[base + a * H, b == null ? null : base + b * H]], run });
  t.eq(todayGaps([], base, day), [], 'no entries → no gaps');
  t.eq(todayGaps([e(0, 1), e(1.1, 2)], base + 2 * H, day).length, 0, '6 min gap → not shown, nothing open after a stop at now');
  const g = todayGaps([e(0, 1), e(2, 3)], base + 3.5 * H, day);
  t.eq(g.map(x => [(x.a - base) / H, (x.b - base) / H, !!x.open]), [[1, 2, false], [3, 3.5, true]], 'gap between entries + open gap to now');
  t.eq(todayGaps([e(0, 1), e(2, null, true)], base + 3 * H, day).map(x => !!x.open), [false], 'running timer → no open gap at the end');
  // ✂ while running (12/16): the typed parts that aren't an item of the block yet
  const { runSplit, blkParts } = t.load(['boxed', 'blkParts', 'blkSplit', 'runSplit'], {});
  t.eq(blkParts('a, [x] b, [ ] c,  [X]d , e'), [{n: 'a', done: false}, {n: 'b', done: true}, {n: 'c', done: false}, {n: 'd', done: true}, {n: 'e', done: false}], 'no leading box: commas split, [x] parts = done, [] / [ ] = open (12/17)');
  t.eq(blkParts('[] coffee, meds, [x] yoga, exercise, [ ]stretch'), [{n: 'coffee, meds', done: false}, {n: 'yoga, exercise', done: true}, {n: 'stretch', done: false}], 'leading box: split only at the boxes, commas stay (12/17 07:37)');
  t.eq(blkParts('[] solo, item'), [{n: 'solo, item', done: false}], 'one box = one item');
  t.eq(runSplit('[x] A, [] B', [['a']]), ['B'], '✂: a [x] part matches its item by name');
  t.eq(runSplit('A, B, A, C', [['a'], ['B2', 'B']]), ['A', 'C'], '✂ running block: only parts that are no item yet (renamed items count)');
  t.eq(runSplit('A, b', [['A'], ['B']]), [], '✂ running block: all parts are items → nothing to add');
};
