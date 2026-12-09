// Shared page setup for the CSS tools (2026-12-09, D20): tools/css-snap.mjs (no-visual-change proof) and
// tools/css-coverage.mjs (dead-rule finder) load the same smoke page (same build + stub data as tools/smoke) in the same
// views and states, so "never applies" and "identical" talk about the same screens.
import fs from 'fs';
import path from 'path';

process.env.SMOKE_ONLY = 'none'; // harness only builds the page + browser
const H = await import('./smoke/_harness.mjs');
export const { b, today, data, focus, readIndexHtml } = H;
// Same page + fake calendar server as the calendar smoke suite (calStub lifted from its source file), FullCalendar from
// the local npm copy the suite installs (FC_DIR or /tmp/fc-smoke).
const calSrc = fs.readFileSync('src/smoke-calendar/01-smoke-suite-calendar.js.txt', 'utf8');
const calStub = calSrc.slice(calSrc.indexOf('`', calSrc.indexOf('const calStub = ')) + 1, calSrc.indexOf('`;', calSrc.indexOf('const calStub = ')));
const fcDir = process.env.FC_DIR || '/tmp/fc-smoke/node_modules';
const libs = { 'luxon@3.4.4/build/global/luxon.min.js': 'luxon/build/global/luxon.min.js', 'fullcalendar@6.1.15/index.global.min.js': 'fullcalendar/index.global.min.js', '@fullcalendar/luxon3@6.1.15/index.global.min.js': '@fullcalendar/luxon3/index.global.min.js' };
if (!fs.existsSync(path.join(fcDir, libs['fullcalendar@6.1.15/index.global.min.js']))) { console.error('FullCalendar missing: npm i --prefix /tmp/fc-smoke fullcalendar@6.1.15 @fullcalendar/luxon3@6.1.15 luxon@3.4.4'); process.exit(2); }
export const pageFile = path.join(path.dirname(H.out), 'gantt-css-snap-' + process.pid + '.html'); // per run: two tools at once don't load each other's page
export const pageHtml = readIndexHtml()
  .replace("<?!= HtmlService.createHtmlOutputFromFile('WeekdayIcons').getContent() ?>", fs.readFileSync('WeekdayIcons.html', 'utf8'))
  .replace("<?!= HtmlService.createHtmlOutputFromFile('Drafts').getContent() ?>", fs.readFileSync('Drafts.html', 'utf8'))
  .replace('<?!= initialData ?>', JSON.stringify(data)).replace(/<\?= appUrl \?>/g, '#').replace('<?= build ?>', 'smoke')
  .replace('<head>', '<head>' + calStub.replace('<script>', '<script>window.__focus=' + JSON.stringify(focus) + ';'));
fs.writeFileSync(pageFile, pageHtml);
export const FIXED = new Date(today + 'T10:20:00-08:00');

export const VIEWS = [['desktop', { width: 1300, height: 900 }], ['phone', { width: 412, height: 915, isMobile: true, hasTouch: true }]];
export const STATES = {
  main: async () => {},
  tracks: async pg => trackSample(pg, () => document.querySelector('[data-ctab="focus"]').click()),
  full: async pg => pg.evaluate(() => { try { window.fwCalendar.openFull(true); } catch (e) {} }),
  week: async pg => pg.evaluate(() => { try { window.fwCalendar.openFull(true); window.fwCalendar.api().changeView('timeGridWeek'); } catch (e) {} }),
  fulltracks: async pg => trackSample(pg, () => { try { window.fwCalendar.openFull(true); } catch (e) {} document.querySelector('[data-bl-tab="kim"]').click(); }, 800), // D21: Tracks in the full calendar's task log (.cp-kimv)
};
// the TRACKS_SHOT sample (tools/smoke/main.mjs): titles, levels, done lines, after `open` shows the Tracks editor
async function trackSample(pg, open, wait = 0) {
    await pg.evaluate(open); if (wait) await pg.waitForTimeout(wait);
    return pg.evaluate(async () => { const ed = document.querySelector('#kimScroll .kim-editor');
        const L = (t, lv, tl, on) => '<div class="check-line' + (on ? ' done' : '') + '" data-level="' + lv + '"' + (tl ? ' data-tl="1"' : '') + '><input type="checkbox"' + (on ? ' checked' : '') + '><span class="check-text">' + t + '</span></div>';
        ed.insertAdjacentHTML('afterbegin', '<div data-tl="1">Music practice and songs</div>' + L('Scales', 1) + L('Learn the new riff', 1, false, true) + L('Record', 1) + L('Mic check', 2) + L('Levels', 2, false, true) + '<div><br></div>' + L('Career long title line here', 0, true) + L('Resume', 1, false, true) + L('Apply to jobs', 1) + L('Write cover letter', 2) + L('Send it', 3) + '<div><br></div>');
        refreshCards(ed); await new Promise(r => setTimeout(r, 500)); if (window.kimRepaintGroups) window.kimRepaintGroups(); await new Promise(r => setTimeout(r, 200)); });
}

// One page in a theme + viewport, clock fixed, CDN libs served from the local copy, ~3.5 s settle.
export async function openPage(theme, view, { before } = {}) {
  const ctx = await b.newContext({ viewport: { width: view.width, height: view.height }, isMobile: view.isMobile, hasTouch: view.hasTouch, timezoneId: 'America/Los_Angeles', reducedMotion: 'reduce' });
  await ctx.addInitScript(t => { try { localStorage.setItem('fw.theme', t); } catch (e) {} }, theme);
  await ctx.route(u => /^https?:/.test(u.href) && !u.href.startsWith('https://cdn.jsdelivr.net/npm/'), r => r.abort()); // weather, fonts, sign-in: never reachable here, fail fast the same way every run
  await ctx.route('https://cdn.jsdelivr.net/npm/**', r => { const k = Object.keys(libs).find(x => r.request().url().endsWith(x)); return k ? r.fulfill({ path: path.join(fcDir, libs[k]), contentType: 'application/javascript' }) : r.abort(); });
  const pg = await ctx.newPage();
  pg.on('dialog', d => d.dismiss().catch(() => {}));
  await pg.clock.setFixedTime(FIXED);
  if (before) await before(pg);
  await pg.goto('file://' + pageFile); await pg.waitForTimeout(3500);
  return { ctx, pg };
}
