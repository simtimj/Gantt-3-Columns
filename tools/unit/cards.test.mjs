// Tracks / cards counts.
export default t => {
  const { tlFrac } = t.load(['tlFrac']);
  t.eq(tlFrac(3, 7), '3/7', 'tlFrac: done/total');
};
