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
  // ✂ while running (12/15)
  const { runSplit } = t.load(['blkSplit', 'runSplit'], {});
  t.eq(runSplit('A, b , c', null), { keep: ['A'], next: ['b', 'c'] }, '✂ plain entry: first part stays');
  t.eq(runSplit('A', null).next, [], '✂ plain entry without a comma: nothing to move');
  t.eq(runSplit('A, B, A, C', [['a'], ['B2', 'B']]), { keep: ['A', 'B'], next: ['A', 'C'] }, '✂ running block: only parts that are no item yet (renamed items count)');
};
