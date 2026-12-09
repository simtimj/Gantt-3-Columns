// Offline calendar queue (PWA shim C1 / C1b): which edits may wait for a connection, and what they answer at once.
export default async t => {
  const store = {}, ls = { get: k => store[k], set: (k, v) => { store[k] = v; }, del: k => { delete store[k]; } };
  const win = { dispatchEvent() {} }; win.window = win;
  const g = { ls, window: win, Event: class { constructor(n) { this.type = n; } }, fromDb: {}, Promise,
    CALQ: 'pwa.calQueue', CALQ_OK: { setCalendarEventDone: 1, calPanelCreateEvent: 1, calPanelMoveEvent: 1, calPanelDeleteEvent: 1, setCalendarEventTitle: 1 } };
  const { calQ, calQSet, calQCan, calQPut } = t.load(['calQ', 'calQSet', 'calQCan', 'calQPut'], g);
  t.ok(calQCan('setCalendarEventDone', ['main', 'e1', '', true]), 'tick can wait');
  t.ok(calQCan('calPanelCreateEvent', [{ opId: 'o1', allDay: true, start: '2026-12-09' }]), 'new all-day task can wait');
  t.ok(!calQCan('calPanelCreateEvent', [{ opId: 'o1', allDay: false, start: '2026-12-09T10:00' }]), 'new timed event needs a connection');
  t.ok(!calQCan('calPanelMoveEvent', [{ eventId: 'e1', start: 'x', scope: 'all' }]), 'moving a whole series needs a connection');
  t.ok(!calQCan('calPanelDeleteEvent', [{ eventId: 'q-123' }]), 'deleting a still-queued new task is not queued again');
  t.ok(!calQCan('calRecurringEdit', []), 'other ops never queue');
  const r = await calQPut('setCalendarEventDone', ['main', 'e1', '', true]);
  t.eq([r.done, r.color, r.queued], [true, '8', true], 'tick answers done + Graphite at once');
  t.eq(calQ().map(x => x.n), ['setCalendarEventDone'], 'queued in order');
  t.ok(g.fromDb.setCalendarEventDone === 1, 'queued op marked answered locally (no re-copy ask)');
  calQSet([]); t.eq(calQ(), [], 'empty queue clears storage');
};
