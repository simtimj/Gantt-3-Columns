// Voice add: "… track X" / "… in the X track" splits the Tracks list name off the end (tools/pwa/ai.js.txt vtrack).
export default t => {
  const { vtrack } = t.load(['vtrack']);
  t.eq(vtrack('buy bait in the crabbing track'), { task: 'buy bait', track: 'crabbing' }, 'vtrack: "in the X track"');
  t.eq(vtrack('call the vet track errands'), { task: 'call the vet', track: 'errands' }, 'vtrack: "track X"');
  t.eq(vtrack('fix the bike, track called garage'), { task: 'fix the bike', track: 'garage' }, 'vtrack: "track called X"');
  t.eq(vtrack('walk Max at 3'), { task: 'walk Max at 3', track: '' }, 'vtrack: no track');
};
