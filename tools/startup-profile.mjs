// Startup JS profile (2026-12-09, E2 check): serves a built PWA folder, opens it 3× on a phone viewport with 4× CPU
// throttle (network outside localhost cut), samples the CPU profiler for 5 s and lists self time per script file.
//   node tools/build-pwa.mjs /tmp/pwa && SMOKE_CHROME=<chrome> node tools/startup-profile.mjs /tmp/pwa
// Optional /tmp/jsmap.json { "js/<hash>.js": "label" } names the hashed files.
import fs from 'fs'; import http from 'http'; import path from 'path';
const { chromium } = await import('playwright');
const dir = process.argv[2];
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(dir, u === '/' ? 'index.html' : u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'application/javascript' : f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(8766);
const b = await chromium.launch({ executablePath: process.env.SMOKE_CHROME });
const tot = {}; let all = 0; const N = 3;
for (let i = 0; i < N; i++) {
  const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, isMobile: true });
  await ctx.route(u => !u.href.startsWith('http://localhost:8766'), r => r.abort());
  const pg = await ctx.newPage(); const c = await ctx.newCDPSession(pg);
  await c.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 200 }); await c.send('Profiler.start');
  await pg.goto('http://localhost:8766/'); await pg.waitForTimeout(5000);
  const { profile } = await c.send('Profiler.stop');
  const self = new Map(); const dt = profile.timeDeltas; const byId = new Map(profile.nodes.map(n => [n.id, n]));
  profile.samples.forEach((s, k) => self.set(s, (self.get(s) || 0) + (dt[k] || 0)));
  for (const [id, us] of self) { const n = byId.get(id); const u = (n.callFrame.url || '(' + n.callFrame.functionName + ')').replace('http://localhost:8766/', ''); tot[u] = (tot[u] || 0) + us / 1000 / N; all += us / 1000 / N; }
  await ctx.close();
}
await b.close(); srv.close();
const map = (() => { try { return JSON.parse(fs.readFileSync('/tmp/jsmap.json', 'utf8')); } catch (e) { return {}; } })();
Object.entries(tot).sort((a, b) => b[1] - a[1]).slice(0, 22).forEach(([u, ms]) => console.log(String(Math.round(ms)).padStart(6) + ' ms  ' + u + '  ' + (map[u] || '')));
console.log('sampled total', Math.round(all), 'ms in 5 s (4x CPU)');
