/* Watch quick-add route (2026-12-08, NOTES "Watch quick-add route" → watch step). The watch can't do the Firebase
   sign-in, so it gets its own key, allowed to do exactly three things: add by voice (aiCommand, yellow by default),
   undo what it just added (≤ 2 min), and (12/19) read / drive the timer (timer-core.mjs); nothing else.
   Pairing: the app (owner, signed in) asks for a 6-digit code (10 min, 5 tries) → the watch sends the code → it gets a
   long random key once. Only SHA-256 hashes are stored (gantt/watchPair, gantt/watchKeys). Unpair = remove its hash. */
import crypto from 'crypto';

const sha = s => crypto.createHash('sha256').update(String(s)).digest('hex');
const PAIR = 'gantt/watchPair', KEYS = 'gantt/watchKeys', OPS = 'ganttWatchOps/';
const PAIR_MS = 10 * 60000, TRIES = 5, UNDO_MS = 2 * 60000, MAX_KEYS = 5;

export function makeWatch(db, env = {}) {
  const now = () => (env.now ? env.now() : Date.now());
  const rand = n => (env.rand ? env.rand(n) : crypto.randomBytes(n));
  async function keys() { const d = await db.doc(KEYS).get(); const v = d.exists ? d.data().list : null; return Array.isArray(v) ? v : []; }
  return {
    // Owner: a fresh code (replaces an older one).
    async watchPairStart() {
      const code = String(parseInt(rand(4).toString('hex'), 16) % 1000000).padStart(6, '0');
      await db.doc(PAIR).set({ h: sha(code), exp: now() + PAIR_MS, tries: 0 });
      return { code, minutes: PAIR_MS / 60000 };
    },
    // Watch (no sign-in): code → key, once.
    async watchPair(req) {
      const code = String((req && req.code) || '').replace(/\D/g, ''), name = String((req && req.name) || 'Watch').slice(0, 40);
      const ref = db.doc(PAIR), d = await ref.get(), p = d.exists ? d.data() : null;
      if (!p || !p.h || now() > Number(p.exp)) throw new Error('No pairing code waiting — make a new one in Gaunt (Voice add → Pair a watch)');
      if (Number(p.tries) >= TRIES) throw new Error('Too many tries — make a new code in Gaunt');
      if (code.length !== 6 || sha(code) !== p.h) { await ref.set(Object.assign({}, p, { tries: Number(p.tries || 0) + 1 })); throw new Error('Wrong code'); }
      await ref.set({ h: '', exp: 0, tries: 0 }); // used up
      const key = rand(24).toString('hex'), list = (await keys()).slice(-(MAX_KEYS - 1));
      list.push({ h: sha(key), name, at: now(), last: 0 });
      await db.doc(KEYS).set({ list });
      return { key, name };
    },
    // Is this a paired watch? Returns its entry (and stamps last use) or null.
    async check(key) {
      if (!key || String(key).length < 20) return null;
      const h = sha(key), list = await keys(), k = list.find(x => x.h === h);
      if (!k) return null;
      k.last = now(); await db.doc(KEYS).set({ list }).catch(() => {});
      return k;
    },
    // Owner: paired watches (no hashes out) / unpair one or all.
    async watchList() { return (await keys()).map((k, i) => ({ i, name: k.name, at: k.at, last: k.last })); },
    async watchUnpair(i) {
      const list = await keys(), out = i == null || i === 'all' ? [] : list.filter((k, j) => j !== Number(i));
      await db.doc(KEYS).set({ list: out });
      return { left: out.length };
    },
    // Remember what a watch command made, so Undo (same key, ≤ 2 min) can remove exactly those.
    async remember(id, keyH, created) {
      if (!id) return;
      await db.doc(OPS + id).set({ k: keyH, at: now(), ev: (created || []).map(e => ({ eventId: e.eventId, startMs: e.startMs, calId: e.calId })) });
    },
    async undoList(id, keyH) {
      const d = await db.doc(OPS + String(id || '').replace(/[^\w-]/g, '')).get(), o = d.exists ? d.data() : null;
      if (!o || o.k !== keyH) throw new Error('Nothing to undo');
      if (now() - Number(o.at) > UNDO_MS) throw new Error('Too late to undo — remove it in Gaunt');
      await db.doc(OPS + id).set(Object.assign({}, o, { ev: [], undone: now() }));
      return o.ev || [];
    },
    sha
  };
}
