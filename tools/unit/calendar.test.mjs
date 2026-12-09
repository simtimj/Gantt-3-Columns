// Calendar helpers: event list items (comma split) and event colors.
export default t => {
  const { evItems } = t.load(['evItems']);
  t.eq(evItems('eggs,  milk , ,bread'), ['eggs', 'milk', 'bread'], 'evItems: trims, drops empties');
  t.eq(evItems(''), [], 'evItems: empty title');
  const doc = theme => ({ documentElement: { getAttribute: () => theme } });
  const dark = t.load(['softColor'], { document: doc('dark') }).softColor, light = t.load(['softColor'], { document: doc('light') }).softColor;
  t.eq(dark('nope'), { bg: 'nope', fg: '#fff' }, 'softColor: non-hex passes through');
  const d = dark('#d50000'), l = light('#d50000');
  t.ok(/^#[0-9a-f]{6}$/.test(d.bg) && d.fg === '#fff', 'softColor: hex in, hex out, white text');
  t.ok(parseInt(d.bg.slice(1), 16) < parseInt(l.bg.slice(1), 16), 'softColor: dark mode fill darker than light');
  t.ok(light('#f6bf26').lum < 0.8, 'softColor: bright yellow darkened (lum ' + light('#f6bf26').lum.toFixed(2) + ')');
};
