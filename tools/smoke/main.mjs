// Smoke suite 'main' (moved verbatim out of tools/smoke.mjs 2026-12-06, D3). Run: SMOKE_ONLY=main node tools/smoke.mjs
import { readIndexHtml } from '../index-html.mjs';
export default async function (H) {
const { fs, os, path, require, chromium, laDate, today, yday, line, focus, data, imported, stub, html, out, only, b } = H;
let fails = 0;
for (const [name, view] of H.view(only('main') ? [['desktop', { width: 1300, height: 900 }], ['phone', { width: 412, height: 915, isMobile: true, hasTouch: true }]] : [])) {
  const mainCtx = await b.newContext({ viewport: { width: view.width, height: view.height }, isMobile: view.isMobile, hasTouch: view.hasTouch, timezoneId: 'America/Los_Angeles' }); // Julius's browser clock
  // Calendar libraries off (2026-11-25): with them (CI has internet) Cal Events docks the big calendar instead of the
  // mini timeline these checks test; cloud sessions have no CDN access. Same page everywhere; the dock is the calendar suite's job.
  await mainCtx.route('https://cdn.jsdelivr.net/npm/**', r => r.abort());
  const pg = await mainCtx.newPage();
  const errs = [];
  pg.on('pageerror', e => errs.push(e.message + (process.env.STK ? ' @ ' + (e.stack || '').split('\n').slice(1,4).join(' | ') : '')));
  await H.fastClock(pg); // fake clock (ticking) + settle fast-forward; _harness.mjs
  const settle = ms => H.settle(pg, ms); // fixed sleep → returns once the page is idle for that window
  await pg.goto('file://' + out);
  await settle(2000);
  const shot = process.argv.indexOf('--shot');
  if (shot > 0) await pg.screenshot({ path: process.argv[shot + 1].replace(/(\.png)?$/, '-' + name + '.png') });
  // Fast start: the imported line is merged into the open page (no reload), after the load's own save if needed.
  await settle(2600);
  const merged = await pg.evaluate(() => [...document.querySelectorAll('#todayScroll .day-editor .check-text')].some(x => x.textContent === 'From import')
    && (window.__calls || []).some(c => c[0] === 'getSyncState' && c[1][0] && c[1][0].inbox === true));
  if (!merged) errs.push('Fast start: the first sync (getSyncState + inbox, speed plan E) line did not merge into the page');
  // Hold to drag (2026-11-12): slider sets the hold time; the drag handle never shows, even on a picked card.
  const holdOk = await pg.evaluate(() => {
    const s = document.getElementById('holdMs'); if (!s || window.fwHoldMs() !== 500) return 'hold slider missing or default not 0.5 s';
    s.value = 800; s.dispatchEvent(new Event('input')); if (window.fwHoldMs() !== 800) return 'hold slider did not change the hold time';
    document.getElementById('resetHoldMs').click(); if (window.fwHoldMs() !== 500) return 'hold Reset did not go back to 0.5 s';
    const ln = document.querySelector('#todayScroll .day-editor .check-line'); if (ln && window.tcGripPlace) window.tcGripPlace(ln);
    return document.getElementById('tcGrip').hidden ? '' : 'drag handle still shows';
  });
  if (holdOk) errs.push(holdOk);
  // Drawer edge swipe (2026-11-11, phone): left from the right edge opens Next Steps + Reference; right closes it.
  if (view.hasTouch) {
    const swipe = await pg.evaluate(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      const W = innerWidth, H = innerHeight, y = H / 2, ys = H * .3; // ys: away from the ◀ tab
      async function drag(x0, x1, target){
        const tgt = target || document.elementFromPoint(x0, ys) || document.body;
        const touch = x => new Touch({identifier: 1, target: tgt, clientX: x, clientY: ys});
        tgt.dispatchEvent(new TouchEvent('touchstart', {bubbles:true, cancelable:true, touches:[touch(x0)], changedTouches:[touch(x0)]}));
        for (let i = 1; i <= 6; i++) { const x = x0 + (x1 - x0) * i / 6; tgt.dispatchEvent(new TouchEvent('touchmove', {bubbles:true, cancelable:true, touches:[touch(x)], changedTouches:[touch(x)]})); await wait(16); }
        tgt.dispatchEvent(new TouchEvent('touchend', {bubbles:true, cancelable:true, touches:[], changedTouches:[touch(x1)]}));
        await window.__settle(300);
      }
      const out = [];
      await drag(W - 6, W - 160);
      if (!fwRefDrawer.isOpen()) out.push('edge swipe left did not open the drawer');
      await drag(W - 300, W - 120, document.querySelector('#referenceScroll') || document.getElementById('referencePane'));
      if (fwRefDrawer.isOpen()) out.push('swipe right on the drawer did not close it');
      await drag(W - 6, W - 20);
      if (fwRefDrawer.isOpen()) out.push('a tiny edge drag opened the drawer');
      if (document.getElementById('referencePane').style.transform) out.push('drawer kept an inline transform');
      // Drag the ◀ tab: opens the drawer (2026-11-21: locked size — full width on the phone, no dimming).
      const tab = document.getElementById('rdTab'), pe = (type, x) => tab.dispatchEvent(new PointerEvent(type, {bubbles:true, cancelable:true, pointerId:7, pointerType:'touch', clientX:x, clientY:y, isPrimary:true}));
      pe('pointerdown', W - 10); for (const x of [W - 40, W - 150, W - 250]) { pe('pointermove', x); await wait(16); } pe('pointerup', W - 250); tab.click(); await window.__settle(300);
      const dw = Math.round(document.getElementById('referencePane').getBoundingClientRect().width), fw = Math.round(document.getElementById('workspace').getBoundingClientRect().width);
      if (!fwRefDrawer.isOpen()) out.push('dragging the tab did not open the drawer');
      if (Math.abs(dw - fw) > 2) out.push('phone drawer width ' + dw + ', wanted the full frame ' + fw); // workspace shell: drawer = whole frame
      if (getComputedStyle(document.getElementById('rdBackdrop')).display !== 'none') out.push('page behind the drawer is dimmed');
      fwRefDrawer.close(); await window.__settle(250);
      return out;
    });
    swipe.forEach(m => errs.push('Drawer swipe: ' + m));
  }
  // Reference = right half (2026-11-21, Julius): desktop drawer is exactly half the screen, nothing dimmed.
  if (!view.hasTouch) {
    const half = await pg.evaluate(async () => { fwRefDrawer.open(); await new Promise(r => setTimeout(r, 300));
      const r = document.getElementById('referencePane').getBoundingClientRect(), f = document.getElementById('workspace').getBoundingClientRect(), out = [];
      if (Math.abs(r.width - f.width / 2) > 2 || Math.abs(r.right - f.right) > 2) // workspace shell: right half of the frame out.push('drawer not the right half (' + Math.round(r.left) + '–' + Math.round(r.right) + ')');
      if (getComputedStyle(document.getElementById('rdBackdrop')).display !== 'none') out.push('page behind the drawer is dimmed');
      const el = document.elementFromPoint(innerWidth / 4, innerHeight / 2); if (!el || el.id === 'rdBackdrop') out.push('left half not usable while open');
      fwRefDrawer.close(); await new Promise(r => setTimeout(r, 250)); return out; });
    half.forEach(m => errs.push('Reference half: ' + m));
  }
  // The study entry stays folded: its 2 detail lines are hidden, the next task is not, and they follow it.
  const study = await pg.evaluate(() => {
    const head = document.querySelector('.day-editor [data-study]');
    if (!head) return 'no study entry';
    const kids = [...document.querySelectorAll('.day-editor [data-study-of]')];
    if (kids.length !== 2 || kids.some(k => k.getAttribute('data-tlhid') !== '1')) return 'detail lines not folded';
    if (head.nextElementSibling !== kids[0] || kids[0].nextElementSibling !== kids[1]) return 'detail lines split from their entry';
    const after = [...document.querySelectorAll('.day-editor .check-line')].find(x => /After study/.test(x.textContent));
    if (after && after.hasAttribute('data-tlhid')) return 'fold hides the next task';
    return '';
  });
  if (study) errs.push('IT study entry: ' + study);
  // Section rename preserves priority group names and the existing count controls.
  {
    const renamed = await pg.evaluate(() => {
      const head = document.querySelector('#referencePane .urg-head-row .urg-head');
      return !!head && head.getAttribute('aria-label') === 'Next Steps' &&
        head.querySelector('.next-steps-label')?.textContent === 'Next Steps' &&
        !!head.querySelector('.urg-counts');
    });
    if (!renamed) { fails++; console.error('✗ Next Steps heading/counts missing: ' + name); }
  }
  // Keep In Mind title with every task deleted shows 0/0; Delete section removes title + lines (2026-11-15, Julius).
  {
    const k = await pg.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), out = [];
      document.querySelector('[data-ctab="focus"]').click(); await window.__settle(400);
      const ed = document.querySelector('#kimScroll .kim-editor'); if (!ed) return ['no Keep In Mind editor'];
      const L = (t, lv, tl) => '<div class="check-line" data-level="' + lv + '"' + (tl ? ' data-tl="1"' : '') + '><input type="checkbox"><span class="check-text">' + t + '</span></div>';
      ed.insertAdjacentHTML('beforeend', L('Empty title Q', 0, true));
      refreshCards(ed); await window.__settle(200);
      const t = [...ed.querySelectorAll('.check-line')].find(l => /Empty title Q/.test(l.textContent));
      if (t.dataset.tlcnt !== '0/0 ✓') out.push('empty title count: ' + t.dataset.tlcnt);
      // Count = 0/0 as a small button (12/5 21:24, Julius: "I want that to be a button"; was plain 13:32), ≤ 28 px wide.
      { if (t.dataset.tlv !== '0/0') out.push('count: ' + JSON.stringify(t.dataset.tlv)); if (!(parseFloat(getComputedStyle(t, '::before').borderTopWidth) > 0)) out.push('count not shown as a button');
        const ps = getComputedStyle(t, '::before'), m = document.createElement('span'); m.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;font:' + ps.font + ';padding:' + ps.padding; m.textContent = t.dataset.tlv || ''; document.body.appendChild(m);
        const pw = m.getBoundingClientRect().width; m.remove(); if (pw > 28) out.push('count pill too wide: ' + Math.round(pw) + ' px'); }
      // Titleized checkbox line: the count sits on the title row, not under it (2026-11-16, Julius).
      { const u = [...ed.querySelectorAll('.check-line:not([data-tlon])')].find(l => l.offsetHeight); if (u && t.offsetHeight > u.offsetHeight + 6) out.push('title count wrapped under the title (' + t.offsetHeight + ' vs ' + u.offsetHeight + 'px)'); }
      // Folded title keeps its text beside the checkbox (2026-12-03 23:55, Julius: "+ / − moves the text below the checkbox").
      { ed.insertAdjacentHTML('beforeend', '<div class="check-line" data-level="0" data-tl="1" data-fold="1" data-fold-q="1"><input type="checkbox"><span class="check-text">Folded title with a fairly long name that needs room</span></div>' + L('Fold kid one', 1) + L('Fold kid two', 1));
        refreshCards(ed); // wait for the fold layout (up to 600 ms = the old 200 × 3; it settles on real frames, not the fake clock)
        for (let k = 0; k < 20; k++) { await window.__settleIdle(30); const f = ed.querySelector('[data-fold-q]'), c = f && f.querySelector('input'), x = f && f.querySelector('.check-text'); if (f && f.dataset.tlon === 'c' && x.getBoundingClientRect().top <= c.getBoundingClientRect().bottom - 2) break; }
        const ft = ed.querySelector('[data-fold-q]'), cb = ft && ft.querySelector('input'), tx = ft && ft.querySelector('.check-text');
        if (!ft || ft.dataset.tlon !== 'c') out.push('folded title not folded (' + (ft && ft.dataset.tlon) + ')');
        else if (tx.getBoundingClientRect().top > cb.getBoundingClientRect().bottom - 2) out.push('folded title text dropped under the checkbox');
        [...ed.querySelectorAll('[data-fold-q]')].forEach(x => x.remove()); [...ed.querySelectorAll('.check-line')].filter(l => /Fold kid/.test(l.textContent)).forEach(x => x.remove()); }
      // Backspace on an emptied card deletes it (2026-12-03, Julius): keydown + Android-style beforeinput.
      for (const kind of ['keydown', 'beforeinput']) {
        ed.insertAdjacentHTML('beforeend', L('BS keep', 0) + '<div class="check-line" data-level="0" data-bs-empty="1"><input type="checkbox"><span class="check-text"></span></div>');
        await wait(60); const ln = ed.querySelector('[data-bs-empty]'), tx = ln.querySelector('.check-text');
        ed.focus(); const rg = document.createRange(); rg.selectNodeContents(tx); rg.collapse(true); getSelection().removeAllRanges(); getSelection().addRange(rg);
        tx.dispatchEvent(kind === 'keydown' ? new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true, cancelable: true }) : new InputEvent('beforeinput', { inputType: 'deleteContentBackward', bubbles: true, cancelable: true }));
        await wait(60);
        if (ed.querySelector('[data-bs-empty]')) out.push('backspace (' + kind + ') did not delete the empty card');
        const keep = [...ed.querySelectorAll('.check-line')].find(l => /BS keep/.test(l.textContent));
        if (!keep) out.push('backspace (' + kind + ') deleted the card above');
        else { const a = getSelection().anchorNode; if (!a || !keep.contains(a)) out.push('backspace (' + kind + '): caret not on the card above'); keep.remove(); }
      }
      // Tracks lists as chips (12/5, Julius): a closed list hides and shows as a chip (newest first); tap opens; − minimizes back.
      if (typeof window.fwKimChipLayout !== 'function') out.push('chips: no layout');
      else { document.activeElement && document.activeElement.blur && document.activeElement.blur(); getSelection().removeAllRanges();
        try { localStorage.removeItem('fw.kimChipOpen'); } catch (e) {}
        ed.insertAdjacentHTML('beforeend', '<div data-kc-q><br></div><div class="check-line" data-level="0" data-tl="1" data-tcr="7" data-kc-q="a"><input type="checkbox"><span class="check-text">Chip old</span></div>' + L('Chip old task', 1) +
          '<div data-kc-q><br></div><div class="check-line" data-level="0" data-tl="1" data-tcr="9" data-kc-q="b"><input type="checkbox"><span class="check-text">Chip new</span></div>' + L('Chip new task', 1) + '<div data-kc-q><br></div>');
        window.fwKimChipLayout(); await wait(60);
        const ha = ed.querySelector('[data-kc-q="a"]'), hb = ed.querySelector('[data-kc-q="b"]'), row = document.querySelector('#kimScroll .kim-chips');
        // 12/8 21:23 (Julius): cells at the bottom are back — a closed list hides and shows as a cell; titles stay bold.
        const chipTxt = () => [...row.querySelectorAll('.kim-chip-t')].map(c => c.textContent);
        if (!ha.hasAttribute('data-kchiphid') || !ha.nextElementSibling.hasAttribute('data-kchiphid')) out.push('chips: closed list not hidden');
        const ct = chipTxt(), ia = ct.indexOf('Chip old'), ib = ct.indexOf('Chip new');
        if (ia < 0 || ib < 0 || ib < ia) out.push('chips: not in the tracks\' order ' + JSON.stringify(ct)); // 12/13: was newest first
        // 12/13 17:11: hold a chip + drag it onto another = that track moves there (title + lines); Undo restores.
        { const order = () => [...ed.children].filter(n => n.hasAttribute('data-kc-q') && n.getAttribute('data-tl')).map(n => n.textContent.trim()).join(',');
          const ca = row.querySelector('[data-kc-key="7"]'), cb = row.querySelector('[data-kc-key="9"]'), ra = ca.getBoundingClientRect(), rb = cb.getBoundingClientRect();
          const pe = (t, el, x, y) => el.dispatchEvent(new PointerEvent(t, {bubbles: true, cancelable: true, pointerId: 7, isPrimary: true, button: 0, clientX: x, clientY: y}));
          pe('pointerdown', ca, ra.left + 4, ra.top + 4); await wait(520);
          if (!ca.hasAttribute('data-kc-drag')) out.push('chip drag: hold did not lift the chip');
          pe('pointermove', document, ra.left + 14, ra.top + 10); pe('pointermove', document, rb.right - 3, rb.top + rb.height / 2);
          if (cb.getAttribute('data-kc-drop') !== 'after') out.push('chip drag: no drop mark on the target');
          pe('pointerup', document, rb.right - 3, rb.top + rb.height / 2); await wait(80);
          if (order() !== 'Chip new,Chip old') out.push('chip drag: tracks not reordered (' + order() + ')');
          { const ct2 = chipTxt(); if (ct2.indexOf('Chip new') > ct2.indexOf('Chip old')) out.push('chip drag: chips not reordered ' + JSON.stringify(ct2)); }
          if (!ed.querySelector('[data-kc-q="a"]').nextElementSibling || !/Chip old task/.test(ed.querySelector('[data-kc-q="a"]').nextElementSibling.textContent)) out.push('chip drag: the track lost its lines');
          if (document.querySelector('.kc-pop')) out.push('chip drag: color picker opened on a drag');
          window.fwKimChipMove('7', '9', false); await wait(60); if (order() !== 'Chip old,Chip new') out.push('chip move back: ' + order());
          // the moves made their own gap lines: mark them like the test's own so the cleanup removes them too
          { const a0 = ed.querySelector('[data-kc-q="a"]'); let n = a0 && a0.previousElementSibling; while (n && isEmptyLine(n)) { n.setAttribute('data-kc-q', ''); n = n.previousElementSibling; }
            for (let m = a0; m; m = m.nextElementSibling) { if (isEmptyLine(m)) m.setAttribute('data-kc-q', ''); if (m.getAttribute('data-kc-q') === 'b') { for (let z = m.nextElementSibling; z && (isEmptyLine(z) || /Chip new task/.test(z.textContent)); z = z.nextElementSibling) if (isEmptyLine(z)) z.setAttribute('data-kc-q', ''); break; } } } }
        if (typeof cardCleanHtml === 'function' && /data-kchiphid/.test(cardCleanHtml(ed))) out.push('chips: hidden mark saved');
        // 12/6: each chip shows done/total; the row is a 3-column grid that grows down.
        { const c7 = row.querySelector('[data-kc-key="7"] .kim-chip-c'); if (!c7 || c7.textContent !== '0/1') out.push('chips: no done/total count (' + (c7 && c7.textContent) + ')'); }
        // 12/6: hold a chip = color (data-tbc on the title, saved); the chip shows it.
        if (typeof window.fwKimChipColor !== 'function' || !window.fwKimChipColor('7')) out.push('chips: no color picker');
        else { const sw = document.querySelector('.kc-pop [data-c]'); if (!sw) out.push('chips: picker has no swatches'); else { sw.click(); await window.__settle(300);
          if (!ha.getAttribute('data-tbc') || !row.querySelector('[data-kc-key="7"][data-col]')) out.push('chips: color not on the title / chip'); } }
        document.querySelectorAll('.kc-pop').forEach(p => p.remove());
        // 12/6 09:37: chip titles wrap, never cut with …
        { const t = row.querySelector('.kim-chip-t'), cs = t && getComputedStyle(t); if (!cs || cs.whiteSpace === 'nowrap' || cs.textOverflow === 'ellipsis') out.push('chips: title still cut off'); }
        // 12/6 13:08: the count follows the title text on its last line, not its own column.
        { const c = row.querySelector('.kim-chip-c'), t = c && c.previousElementSibling;
          if (!c || getComputedStyle(c).display !== 'inline') out.push('chips: count not inline after the title');
          else if (t) { const rs = t.getClientRects(), last = rs[rs.length - 1], cr = c.getBoundingClientRect();
            if (last && Math.abs(cr.top + cr.height / 2 - (last.top + last.height / 2)) > 6) out.push('chips: count not on the title’s last line'); } }
        // Edge bounce: a wheel past the top of a scroller nudges it, then it springs back.
        { const sc = document.getElementById('kimScroll'); if (!window.fwEdgeBounce) out.push('edge bounce: missing');
          else if (sc && sc.scrollHeight > sc.clientHeight + 1) { sc.scrollTop = 0; sc.dispatchEvent(new WheelEvent('wheel', {deltaY: -40, bubbles: true}));
            if (!/translateY\(6px\)/.test(sc.style.transform)) out.push('edge bounce: no nudge at top'); await window.__settle(500); if (sc.style.transform) out.push('edge bounce: did not spring back'); } }
        { const cols = getComputedStyle(row).gridTemplateColumns.split(' ').filter(Boolean).length; if (getComputedStyle(row).display !== 'grid' || cols < 1 || cols > 3) out.push('chips: not a ≤ 3-column grid (' + cols + ')'); }
        row.querySelector('[data-kc-key="7"]').click(); await wait(60);
        if (ha.hasAttribute('data-kchiphid') || ha.offsetHeight === 0) out.push('chips: tap did not open the list');
        { const tx = ha.querySelector('.check-text'), cs = getComputedStyle(tx);
          if (parseInt(cs.fontWeight) < 700 || !/underline/.test(cs.textDecorationLine)) out.push('Tracks titles: want bold + underlined (12/13 16:22) (' + cs.fontWeight + ' ' + cs.textDecorationLine + ')');
          { const nr = [...document.querySelectorAll('#kimScroll .kg-num-r')].find(n => n.textContent), ad = [...document.querySelectorAll('#kimScroll .kg-add')]; if (!nr) out.push('Tracks number: not drawn right of the buttons (12/8 22:11)'); else if (!ad.some(x => Math.abs(x.getBoundingClientRect().top - nr.getBoundingClientRect().top) < 12 && nr.getBoundingClientRect().left >= x.getBoundingClientRect().right + 6)) out.push('Tracks number: not ≥ 6 px right of its ＋'); }
          if (getComputedStyle(tx, '::before').display !== 'none') out.push('Tracks number: still before the title text'); }
        // Tracks cells (12/8 12:44): one container, no per-list boxes; caret in a task → one box over it + its subtasks.
        { const sc = document.getElementById('kimScroll');
          // 12/11 23:27 (Julius): a box per list, no tint inside (the plain background).
          if (!sc.querySelector('.kg-box') || [...sc.querySelectorAll('.kg-box')].some(b => b.offsetParent && getComputedStyle(b).backgroundColor !== 'rgba(0, 0, 0, 0)')) out.push('Tracks categories: no box per list, or a tint inside (12/11)');
          // Tap a track title = its outline color pop (12/11 23:27).
          { document.activeElement && document.activeElement.blur && document.activeElement.blur(); getSelection().removeAllRanges();
            const tx = ha.querySelector('.check-text') || ha, r0 = tx.getBoundingClientRect(), o = {bubbles: true, cancelable: true, clientX: r0.left + 3, clientY: r0.top + r0.height / 2};
            tx.dispatchEvent(new PointerEvent('pointerdown', o)); tx.dispatchEvent(new MouseEvent('click', o)); await wait(40);
            if (!document.querySelector('.kc-pop')) out.push('Tracks title tap: no outline color picker (12/11)');
            document.querySelectorAll('.kc-pop').forEach(p => p.remove()); }
          { const tc = ha.querySelector('.check-text'), nb = getComputedStyle(ha, '::before').content; if (!/▾/.test(nb)) out.push('Tracks count: no ▾ open arrow (' + nb + ')'); }
          if (getComputedStyle(ed).backgroundImage !== 'none') out.push('Tracks cells: title boxes still drawn');
          if (parseFloat(getComputedStyle(ed).borderTopWidth) > 0) out.push('Tracks cells: container border shows while nothing is tapped (12/8 19:19: none)');
          const tk = ha.nextElementSibling; ed.focus(); const r = document.createRange(); r.selectNodeContents(ha.querySelector('.check-text')); r.collapse(false);
          getSelection().removeAllRanges(); getSelection().addRange(r); window.fwKimCellPaint();
          const c = sc.querySelector('.kim-tcell'), k = window.__fwKimCell;
          { const on = [...sc.querySelectorAll('.kg-box.kg-on')]; if (on.length !== 1 || on[0]._a !== ha) out.push('Tracks categories: active list has no border (' + on.length + ')');
            // 12/11 (Julius): every track = one outline in its own color (data-tbc given once), not only the active one.
            const vis = [...sc.querySelectorAll('.kg-box')].filter(b => b.offsetParent && b._a && b._a.getAttribute('data-tl') === '1');
            if (vis.some(b => !b.hasAttribute('data-col') || !(parseFloat(getComputedStyle(b).borderTopWidth) > 0) || getComputedStyle(b).borderTopColor === 'rgba(0, 0, 0, 0)')) out.push('Tracks outline: a track has no colored outline (12/11)');
            { const cs = vis.map(b => b._a.getAttribute('data-tbc')); if (new Set(cs).size !== cs.length) out.push('Tracks outline: two tracks share a color (' + cs + ')'); }
            // No per-task card boxes in Tracks (12/11): subject card lines draw no border / ring.
            { const tl = [...ed.querySelectorAll(':scope > .check-line[data-tc]')].find(l => l.offsetParent); if (tl && (parseFloat(getComputedStyle(tl).borderLeftWidth) > 0 || getComputedStyle(tl).boxShadow !== 'none')) out.push('Tracks cells: a task line still has a card border (12/11)'); }
            // Number = a button that moves the track (12/11).
            { const nr = [...sc.querySelectorAll('.kg-num-r')].find(n => n.textContent); if (!nr || getComputedStyle(nr).pointerEvents === 'none' || typeof window.fwKimMoveTrack !== 'function') out.push('Tracks number: not tappable to move the track (12/11)'); }
            // 12/16 (Julius: a border "leaking into" the next track): about a line of space between track outlines.
            {
              const bs = vis.length ? [...sc.querySelectorAll('.kg-box')].filter(b => b.offsetParent).map(b => b.getBoundingClientRect()).sort((p, q) => p.top - q.top) : [];
              for (let i = 1; i < bs.length; i++) if (bs[i].top - bs[i - 1].bottom < 14) { out.push('Tracks gaps: outlines ' + Math.round(bs[i].top - bs[i - 1].bottom) + ' px apart (want ≥ 14)'); break; } } } { const mk = h => { const d = document.createElement('div'); d.innerHTML = h; return d.firstChild; };
              for (const bl of ['<div><br></div>', '<div></div>', '<div>&nbsp;</div>', '<div><span></span><br></div>']) {
                const nodes = [mk('<div><br></div>'), mk('<div data-tl="1">GGX</div>'), mk(bl), mk('<div data-tl="1">MMX</div>'), mk('<div class="check-line" data-level="0"><input type="checkbox"><span class="check-text">mm1</span></div>')];
                ed.append(...nodes); refreshCards(ed); if (window.fwKimChipLayout) window.fwKimChipLayout(); await window.__settle(300);
                const bx = [...sc.querySelectorAll('.kg-box')].filter(b => b.offsetParent && b._a && /GGX|MMX/.test(b._a.textContent)).map(b => b.getBoundingClientRect());
                if (bx.length !== 2 || bx[1].top - bx[0].bottom < 14) out.push('Tracks gaps: blank line ' + bl + ' leaves outlines ' + (bx.length === 2 ? Math.round(bx[1].top - bx[0].bottom) + ' px apart' : bx.length + ' boxes') + ' (want ≥ 14, 12/16 21:04)');
                nodes.forEach(n => n.remove()); }
              // Fold a track = the outlines below follow at once (12/17, Julius: a title looked like it jumped into the track above).
              { const nodes = [mk('<div data-tl="1">FFX</div>'), ...[1, 2, 3].map(i => mk('<div class="check-line" data-level="0"><input type="checkbox"><span class="check-text">ff' + i + '</span></div>')), mk('<div><br></div>'), mk('<div data-tl="1">HHX</div>'), mk('<div class="check-line" data-level="0"><input type="checkbox"><span class="check-text">hh1</span></div>')];
                const mh0 = ed.style.minHeight; ed.style.minHeight = '3000px'; // editor taller than its lines, like a short list on the phone: a fold doesn't resize it
                ed.append(...nodes); refreshCards(ed); await window.__settle(300);
                const fh = nodes[0], hh = nodes[5]; toggleTitleFold(fh, ed); await wait(80);
                const hb = [...sc.querySelectorAll('.kg-box')].find(b => b._a === hh), ht = hh.getBoundingClientRect().top;
                if (!hb || Math.abs(hb.getBoundingClientRect().top - ht) > 12) out.push('Tracks fold: outline below stayed put (' + (hb ? Math.round(hb.getBoundingClientRect().top - ht) + ' px off' : 'no box') + ', 12/17)');
                nodes.forEach(n => n.remove()); ed.style.minHeight = mh0; } }
          if (!c || !c.offsetHeight) out.push('Tracks cells: no box on the tapped task');
          else if (!k || k.first !== ha || k.last !== tk) out.push('Tracks cells: box does not cover the task + its subtasks');
          else { const cr = c.getBoundingClientRect(), tr = tk.getBoundingClientRect(); if (cr.bottom < tr.bottom - 1) out.push('Tracks cells: box ends above the last subtask'); }
          ed.blur(); window.fwKimCellPaint(); if (sc.querySelector('.kim-tcell')) out.push('Tracks cells: box stays after leaving Tracks'); }
        // Drag a track's number = move the whole track (12/12, Julius): a drop line shows while dragging.
        { const nr = [...document.querySelectorAll('#kimScroll .kg-num-r')].find(n => n.textContent);
          if (nr) { const r = nr.getBoundingClientRect(), pe = y => ({bubbles: true, cancelable: true, clientX: r.left + 3, clientY: y, pointerId: 9, pointerType: 'mouse', isPrimary: true});
            nr.dispatchEvent(new PointerEvent('pointerdown', pe(r.top + 4))); document.dispatchEvent(new PointerEvent('pointermove', pe(r.top + 40))); await wait(20);
            if (!document.querySelector('#kimScroll .kg-dropline')) out.push('Tracks drag: no drop line while dragging a number (12/12)');
            document.dispatchEvent(new PointerEvent('pointercancel', pe(r.top + 40))); await wait(20);
            if (document.querySelector('#kimScroll .kg-dropline')) out.push('Tracks drag: drop line stays after the drag'); } }
        // Tab / Shift+Tab in Tracks carry the subtasks (12/11 10:50, Julius).
        { const L = (t, lv) => '<div class="check-line" data-level="' + lv + '" data-tab-q><input type="checkbox"><span class="check-text">' + t + '</span></div>';
          ed.insertAdjacentHTML('beforeend', '<div data-tab-q><br></div>' + L('Tab parent', 1) + L('Tab kid', 2) + L('Tab next', 1));
          const [pa, kid, nx] = [...ed.querySelectorAll('.check-line[data-tab-q]')];
          ed.focus(); const r = document.createRange(); r.selectNodeContents(pa.querySelector('.check-text')); r.collapse(false); getSelection().removeAllRanges(); getSelection().addRange(r);
          ed.dispatchEvent(new KeyboardEvent('keydown', {key: 'Tab', bubbles: true, cancelable: true})); await wait(30);
          if (pa.dataset.level !== '2' || kid.dataset.level !== '3' || nx.dataset.level !== '1') out.push('Tracks Tab: subtasks did not move with the task (' + [pa, kid, nx].map(n => n.dataset.level) + ')');
          ed.dispatchEvent(new KeyboardEvent('keydown', {key: 'Tab', shiftKey: true, bubbles: true, cancelable: true})); await wait(30);
          if (pa.dataset.level !== '1' || kid.dataset.level !== '2') out.push('Tracks Shift+Tab: subtasks did not move back (' + [pa, kid].map(n => n.dataset.level) + ')');
          // A plain (no checkbox) line with deeper lines folds too (12/11 10:51, Julius: "IT section… can't collapse it").
          { pa.insertAdjacentHTML('beforebegin', '<div data-level="1" data-tab-q>IT plain head</div>'); const ph = pa.previousElementSibling; pa.dataset.level = '2'; kid.dataset.level = '3';
            refreshCards(ed); await wait(60); if (!ph.hasAttribute('data-tlsub') || !ph.hasAttribute('data-tlon')) out.push('Tracks: a plain line with subtasks has no fold (12/11)'); }
          ed.querySelectorAll('[data-tab-q]').forEach(n => n.remove()); ed.blur(); }
        // Checkbox menu in Tracks (12/11, Julius): ← Outdent / Indent → on top; urgency buttons 24 px (were 34).
        { const cb = ha.nextElementSibling && ha.nextElementSibling.querySelector(':scope > input[type=checkbox]');
          if (cb && typeof showUrgencyPicker === 'function') { const r = cb.getBoundingClientRect(); showUrgencyPicker(cb, r.left, r.bottom); await wait(60);
            const p = document.querySelector('.urg-picker'), pk = p && p.querySelector('.urg-pick');
            if (!p || !p.querySelector('[data-foc-struct="in"]')) out.push('Tracks checkbox menu: no Indent → (12/11)');
            if (pk && pk.getBoundingClientRect().width > 26) out.push('Tracks checkbox menu: urgency buttons ' + Math.round(pk.getBoundingClientRect().width) + ' px (want ≤ 26)');
            if (typeof hideUrgencyPicker === 'function') hideUrgencyPicker(); } }
        // 12/8: an open list keeps its cell, lit, with its number.
        { const on = row.querySelector('[data-kc-key="7"][data-on]'); if (!on || !on.querySelector('.kim-chip-n')) out.push('chips: open list has no lit cell with a number'); }
        // 12/5 21:24: chips row under the lists; an open list's title shows its number (CSS counter, not saved).
        if (row.previousElementSibling !== ed) out.push('chips: row not below the lists');
        // 12/8 22:11: the open list's number is drawn right of its ＋ (checked above), not before the title.
        refreshCards(ed); await window.__settle(150);
        if (!window.fwKimMinimize(ha) || !ha.hasAttribute('data-kchiphid') || !chipTxt().includes('Chip old') || row.querySelector('[data-kc-key="7"][data-on]')) out.push('chips: − did not minimize back to a chip (' + ha.dataset.tlon + ')');
        // Tracks friction batch (12/7): ＋ Track is the last cell and makes an open title; Enter at a title's end = its first
        // task (no copied title attributes, the old "Weekend shows again" bug); right-click on the line being typed in keeps
        // the browser's menu; chip row has a divider and even edges.
        { const add = row.lastElementChild; if (!add || !add.matches('.kim-chip-add')) out.push('＋ Track: not the last cell');
          else { add.click(); await window.__settle(120); const nt = ed.lastElementChild;
            if (!nt || nt.getAttribute('data-tl') !== '1' || nt.hasAttribute('data-kchiphid') || !nt.getAttribute('data-tcr')) out.push('＋ Track: no open title made');
            else { nt.textContent = 'Smoke track'; const r = document.createRange(); r.selectNodeContents(nt); r.collapse(false); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(r);
              ed.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true, cancelable: true})); await wait(60);
              const nx = nt.nextElementSibling;
              if (!nx || !nx.classList.contains('check-line') || nx.hasAttribute('data-tl') || nx.getAttribute('data-tcr') || nx.dataset.level !== '0') out.push('title Enter: not a fresh task line in line with the title, 12/11 (' + (nx && nx.outerHTML.slice(0, 90)) + ')');
              else { const tx = nx.querySelector('.check-text'); tx.textContent = 'x'; const r2 = document.createRange(); r2.selectNodeContents(tx); r2.collapse(false); sl.removeAllRanges(); sl.addRange(r2); ed.focus();
                tx.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true, button: 2, pointerType: 'mouse'}));
                const ok = tx.dispatchEvent(new MouseEvent('contextmenu', {bubbles: true, cancelable: true, clientX: 20, clientY: 20})); await wait(40);
                if (!ok || !document.getElementById('contextMenu').hidden) out.push('right-click while typing: app menu instead of the browser menu');
                nx.remove(); }
              // 12/8: a copy of the title (the phone's own Enter) → a task line; an old saved copy → removed.
              { const cp = nt.cloneNode(false); cp.innerHTML = '<br>'; nt.after(cp); const old = nt.cloneNode(true); ed.appendChild(old);
                window.fwKimTitleCopies(); await wait(30);
                if (old.isConnected) out.push('title copy: old saved copy not removed');
                const nx2 = nt.nextElementSibling; if (!nx2 || !nx2.classList.contains('check-line') || nx2.hasAttribute('data-tcr')) out.push('title copy: Enter copy not turned into a task');
                else nx2.remove(); }
              // 12/8: a list with 2+ open lines and a Completed section settles: a re-layout moves nothing (it used to move
              // the last open line after itself on every click, dropping the caret to the start).
              { const lines = ['A', 'B'].map(t => { const l = createCheckboxLine(1); l.querySelector('.check-text').textContent = 'Kd ' + t; return l; });
                const dn = createCheckboxLine(1); dn.classList.add('done'); dn.querySelector('input').checked = true; dn.querySelector('.check-text').textContent = 'Kd done';
                nt.after(...lines, dn); window.fwKimDoneLayout(); await wait(20);
                let moves = 0; const mo = new MutationObserver(ms => ms.forEach(m => { if (m.type === 'childList' && [...m.removedNodes].some(n => n.classList && n.classList.contains('check-line'))) moves++; }));
                mo.observe(ed, {childList: true}); window.fwKimDoneLayout(); window.fwKimDoneLayout(); await wait(20); mo.disconnect();
                if (moves) out.push('Completed layout: moved settled lines again (' + moves + ')');
                [...lines, dn].forEach(l => l.remove()); ed.querySelectorAll(':scope > [data-render-kd]').forEach(h => h.remove()); }
              nt.remove(); } } }
        { const cs = getComputedStyle(row); if (!(parseFloat(cs.borderTopWidth) >= 1)) out.push('chips: no divider above the row');
          const c = row.querySelector('.kim-chip:not(.kim-chip-add)'); if (c) { const k = getComputedStyle(c); if (k.boxShadow !== 'none' || k.paddingLeft !== k.paddingRight || parseFloat(k.borderRadius) > 8) out.push('chips: uneven edges / still round (' + k.boxShadow + ' ' + k.paddingLeft + '/' + k.paddingRight + ' r' + k.borderRadius + ')'); } }
        [...ed.querySelectorAll('[data-kc-q="a"],[data-kc-q="b"]')].forEach(h => { const nx = h.nextElementSibling; if (nx) nx.remove(); }); ed.querySelectorAll('[data-kc-q]').forEach(x => x.remove());
        try { localStorage.removeItem('fw.kimChipOpen'); } catch (e) {} window.fwKimChipLayout(); }
      t.insertAdjacentHTML('afterend', L('Under Q', 1)); refreshCards(ed); await window.__settle(200);
      const n0 = ed.querySelectorAll('.check-line').length;
      // Run the same removal the 🗑 Delete section button does.
      const cov = titleCovered(t); captureBeforeEdit(ed); cov.forEach(x => x.remove()); t.remove(); finishEditorEdit(ed);
      if (ed.querySelectorAll('.check-line').length !== n0 - 2) out.push('delete section did not remove title + its line');
      document.querySelector('[data-ctab="notes"]').click(); await window.__settle(200);
      return out; });
    k.forEach(x => errs.push('Keep In Mind section: ' + x));
    // TRACKS_SHOT=dir (12/5): a look at Tracks titles (count pill + ＋).
    if (process.env.TRACKS_SHOT) { await pg.evaluate(async () => { document.querySelector('[data-ctab="focus"]').click(); const ed = document.querySelector('#kimScroll .kim-editor');
        const L = (t, lv, tl, on) => '<div class="check-line' + (on ? ' done' : '') + '" data-level="' + lv + '"' + (tl ? ' data-tl="1"' : '') + '><input type="checkbox"' + (on ? ' checked' : '') + '><span class="check-text">' + t + '</span></div>';
        ed.insertAdjacentHTML('afterbegin', '<div data-tl="1">Music practice and songs</div>' + L('Scales', 1) + L('Learn the new riff', 1, false, true) + L('Record', 1) + L('Mic check', 2) + L('Levels', 2, false, true) + '<div><br></div>' + L('Career long title line here', 0, true) + L('Resume', 1, false, true) + L('Apply to jobs', 1) + L('Write cover letter', 2) + L('Send it', 3) + '<div><br></div>');
        refreshCards(ed); await new Promise(r => setTimeout(r, 500)); if (window.kimRepaintGroups) window.kimRepaintGroups(); await new Promise(r => setTimeout(r, 200)); });
      const el = await pg.$('#kimScroll'); if (el) await el.screenshot({ path: path.join(process.env.TRACKS_SHOT, 'tracks-' + name + '.png') });
      await pg.evaluate(() => { const ed = document.querySelector('#kimScroll .kim-editor'); captureBeforeEdit(ed); for (let i = 0; i < 10; i++) ed.firstElementChild && ed.firstElementChild.remove(); finishEditorEdit(ed); document.querySelector('[data-ctab="notes"]').click(); }); }
  }
  // Nested title lines + per-title folded look (2026-11-15, Julius).
  {
    const k = await pg.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), out = [];
      document.querySelector('[data-ctab="focus"]').click(); await window.__settle(400);
      const ed = document.querySelector('#kimScroll .kim-editor'); if (!ed) return ['no Keep In Mind editor'];
      const L = (t, lv, tl, done) => '<div class="check-line' + (done ? ' done' : '') + '" data-level="' + lv + '"' + (tl ? ' data-tl="1"' : '') + '><input type="checkbox"' + (done ? ' checked' : '') + '><span class="check-text">' + t + '</span></div>';
      ed.insertAdjacentHTML('beforeend', '<div><br></div>' + L('Crab trip', 0, true) + L('Due day of trip', 1, true) + L('Check gear', 2) + L('Pack bait', 2, false, true) + L('Book boat', 1) + '<div><br></div>' + L('After gap', 0, true)); // 12/18: a new track title after the gap (a plain line there stays in the track)
      refreshCards(ed); await window.__settle(200);
      const f = t => [...ed.querySelectorAll('.check-line')].find(l => l.textContent.trim() === t);
      const names = a => a.map(x => x.textContent.trim()).join(',');
      const outer = f('Crab trip'), inner = f('Due day of trip');
      if (names(titleCovered(inner)) !== 'Check gear,Pack bait') out.push('inner covers: ' + names(titleCovered(inner)));
      if (names(titleCovered(outer)) !== 'Due day of trip,Check gear,Pack bait,Book boat') out.push('outer covers: ' + names(titleCovered(outer)));
      toggleTitleFold(inner, ed); refreshTitleLines(ed);
      if (!f('Check gear').hasAttribute('data-tlhid') || f('Book boat').hasAttribute('data-tlhid') || inner.hasAttribute('data-tlhid')) out.push('inner fold hid the wrong lines');
      if (inner.hasAttribute('data-tlsum')) out.push('Hidden look still shows a list');
      toggleTitleFold(outer, ed); refreshTitleLines(ed);
      if (!['Due day of trip', 'Check gear', 'Book boat'].every(t => f(t).hasAttribute('data-tlhid')) || f('After gap').hasAttribute('data-tlhid')) out.push('outer fold hid the wrong lines');
      setTitleMode(outer, ed, 'c'); refreshTitleLines(ed);
      const sum = outer.dataset.tlsum || '';
      if (outer.dataset.tlmode !== 'c' || !/▸ Due day of trip/.test(sum) || !/✓ Pack bait/.test(sum) || !/○ Book boat/.test(sum)) out.push('Compact list: ' + JSON.stringify(sum));
      const saved = cardCleanHtml(ed);
      if (!/data-tlmode="c"[^>]*>[\s\S]{0,80}Crab trip|Crab trip/.test(saved) || !/data-tlmode="c"/.test(saved)) out.push('look not saved with the title');
      if (/data-tlsum/.test(saved)) out.push('render-only list leaked into the saved cell');
      const gaps = [outer.previousElementSibling, f('After gap').previousElementSibling]; // the two blank lines added above
      captureBeforeEdit(ed); [outer, ...titleCovered(outer), f('After gap'), ...gaps].forEach(x => x.remove()); finishEditorEdit(ed);
      document.querySelector('[data-ctab="notes"]').click(); await window.__settle(200);
      return out; });
    k.forEach(x => errs.push('Nested titles: ' + x));
  }
  // Subtask fold on any task + multi-select delete (2026-11-25, Julius).
  {
    const k = await pg.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), out = [];
      document.querySelector('[data-ctab="focus"]').click(); await window.__settle(400);
      const ed = document.querySelector('#kimScroll .kim-editor'); if (!ed) return ['no Keep In Mind editor'];
      const L = (t, lv, tl) => '<div class="check-line" data-level="' + lv + '"' + (tl ? ' data-tl="1"' : '') + '><input type="checkbox"><span class="check-text">' + t + '</span></div>';
      ed.insertAdjacentHTML('beforeend', '<div><br></div>' + L('SF parent', 0) + L('SF kid A', 1) + L('SF kid B', 1) + L('SF next', 0) + '<div><br></div>' + L('MS label', 0, true) + L('MS one', 0) + L('MS two', 0) + L('MS keep', 0));
      refreshCards(ed); await window.__settle(200);
      const f = t => [...ed.querySelectorAll('.check-line')].find(l => l.textContent.trim() === t);
      const p = f('SF parent');
      if (p.dataset.tlsub !== '1' || p.dataset.tlon !== 'o') out.push('parent task has no fold (' + p.dataset.tlsub + '/' + p.dataset.tlon + ')');
      if (f('SF next').hasAttribute('data-tlsub')) out.push('task without subtasks got a fold');
      toggleTitleFold(p, ed); refreshTitleLines(ed);
      if (!f('SF kid A').hasAttribute('data-tlhid') || !f('SF kid B').hasAttribute('data-tlhid') || f('SF next').hasAttribute('data-tlhid')) out.push('subtask fold hid the wrong lines');
      if (p.dataset.tlon !== 'c') out.push('folded parent not shown as +');
      const saved = cardCleanHtml(ed);
      if (/data-tlsub|data-msel/.test(saved)) out.push('render-only fold mark saved');
      if (!/data-fold="1"[^>]*>[\s\S]{0,60}SF parent/.test(saved)) out.push('fold state not saved');
      toggleTitleFold(p, ed); refreshTitleLines(ed);
      // Multi-select: tap a label = its lines (label kept); 🗑 deletes them.
      if (!window.fwMultiSel) out.push('no multi-select');
      else {
        fwMultiSel.start(ed); await wait(50);
        f('MS label').querySelector('.check-text').click(); await wait(50);
        const picked = [...ed.querySelectorAll('[data-msel]')].map(x => x.textContent.trim()).join(',');
        if (picked !== 'MS one,MS two,MS keep') out.push('label picked: ' + picked);
        f('MS keep').querySelector('.check-text').click(); await wait(50);
        const bar = document.querySelector('.msel-bar'); if (!bar) out.push('no select bar');
        else { bar.querySelector('[data-ms-del]').click(); await window.__settle(100); }
        if (f('MS one') || f('MS two')) out.push('picked lines not deleted');
        if (!f('MS label') || !f('MS keep')) out.push('label or unpicked line deleted');
        if (fwMultiSel.active() || document.querySelector('.msel-bar')) out.push('select mode still on after delete');
      }
      captureBeforeEdit(ed); ['SF parent', 'SF kid A', 'SF kid B', 'SF next', 'MS label', 'MS keep'].forEach(t => { const n = f(t); if (n) n.remove(); });
      [...ed.children].slice(-3).forEach(n => { if (!n.textContent.trim() && !n.classList.contains('check-line') && ed.children.length > 1) n.remove(); }); finishEditorEdit(ed);
      document.querySelector('[data-ctab="notes"]').click(); await window.__settle(200);
      return out; });
    k.forEach(x => errs.push('Subtask fold / select: ' + x));
  }
  // Tracks track fold (2026-12-12, Julius: the ▾ took Weekend "out of active"): a track title folds the whole track in place
  // (titles inside it too, down to its blank line); a title inside a track folds just its lines.
  {
    const k = await pg.evaluate(async () => { const out = [];
      document.querySelector('[data-ctab="focus"]').click(); await window.__settle(400);
      const ed = document.querySelector('#kimScroll .kim-editor'); if (!ed) return ['no Tracks editor'];
      const L = (t, lv) => '<div class="check-line" data-level="' + lv + '"><input type="checkbox"><span class="check-text">' + t + '</span></div>';
      ed.insertAdjacentHTML('beforeend', '<div data-tf-q><br></div><div data-tl="1" data-tf-q>TF track</div>' + L('TF a', 0) + '<div data-tl="1" data-tf-q>TF inner</div>' + L('TF b', 1) + '<div data-tf-q><br></div>' + L('TF c', 0) + '<div data-tf-q><br></div><div data-tl="1" data-tf-q>TF next</div>' + L('TF d', 0) + '<div data-tf-q><br></div>');
      refreshCards(ed); await window.__settle(200);
      const f = t => [...ed.children].find(l => l.textContent.trim() === t);
      const cov = foldCovered(f('TF track')).map(n => n.textContent.trim()).filter(Boolean).join(',');
      if (cov !== 'TF a,TF inner,TF b,TF c') out.push('track fold covers: ' + cov); // 12/18: an empty line inside a track stays in it; the one before the next title ends it
      const inner = foldCovered(f('TF inner')).map(n => n.textContent.trim()).join(',');
      if (inner !== 'TF b') out.push('inner title fold covers: ' + inner);
      f('TF a').remove(); f('TF b').remove(); f('TF c').remove(); f('TF d').remove(); ed.querySelectorAll('[data-tf-q]').forEach(n => n.remove());
      refreshCards(ed); document.querySelector('[data-ctab="notes"]').click(); await window.__settle(200);
      return out; });
    k.forEach(x => errs.push('Tracks fold: ' + x));
  }
  // 12/18 (Julius: ☀️ Mobility showed under 🌙 Mobility; "I still want to be able to have an empty line within a block"):
  // a title right after a line gets the break before it; an empty line inside a track (or at its bottom) stays in its box.
  {
    const k = await pg.evaluate(async () => { const out = [];
      document.querySelector('[data-ctab="focus"]').click(); await window.__settle(400);
      const ed = document.querySelector('#kimScroll .kim-editor'); if (!ed || !window.fwKimTitleGaps) return ['no Tracks editor / fwKimTitleGaps'];
      const L = t => '<div class="check-line" data-level="1" data-tg-q><input type="checkbox"><span class="check-text">' + t + '</span></div>';
      ed.insertAdjacentHTML('beforeend', '<div data-tg-q><br></div><div data-tl="1" data-tg-q>TG day</div>' + L('TG d1') + '<div data-tg-q><br></div>' + L('TG d2') + '<div data-tg-q><br></div><div data-tl="1" data-tg-q>TG night ↻</div>' + L('TG n1') + '<div data-tg-q><br></div>');
      const f = t => [...ed.children].find(n => n.textContent.trim() === t), night = f('TG night ↻');
      window.fwKimTitleGaps();
      const pv = night.previousElementSibling;
      if (!pv || pv.textContent.trim() || pv.classList.contains('check-line')) out.push('no empty line before a title that follows a task');
      else pv.setAttribute('data-tg-q', '');
      if (window.fwKimTitleGaps()) out.push('second run changed again');
      const cov = foldCovered(f('TG day')).map(n => n.textContent.trim() || '_').join(',');
      if (cov !== 'TG d1,_,TG d2') out.push('day track covers ' + cov + ' (want TG d1,_,TG d2: inner empty line in, break out)');
      // An empty line at the bottom: two empty lines before the next title, the first stays in the track.
      const d2 = f('TG d2'), bot = document.createElement('div'); bot.innerHTML = '<br>'; bot.setAttribute('data-tg-q', ''); d2.after(bot);
      const cov2 = foldCovered(f('TG day')).map(n => n.textContent.trim() || '_').join(',');
      if (cov2 !== 'TG d1,_,TG d2,_') out.push('bottom empty line not in the track: ' + cov2);
      if (!kimIsBreak(bot.nextElementSibling) || kimIsBreak(bot)) out.push('break is not the empty line right before the next title');
      ed.querySelectorAll('[data-tg-q]').forEach(n => n.remove());
      refreshCards(ed); document.querySelector('[data-ctab="notes"]').click(); await window.__settle(200);
      return out; });
    k.forEach(x => errs.push('Tracks title gap: ' + x));
  }
  // Two tracks never join (2026-12-21, Julius: 🌙 Mobility became part of ☀️ Mobility after a Backspace above it): real keys.
  {
    const setup = html => pg.evaluate(async h => { const ed = document.querySelector('#kimScroll .kim-editor');
      if (ed.offsetParent === null) { document.querySelector('[data-ctab="focus"]').click(); await window.__settle(400); }
      if (!ed.querySelector('[data-jn-old]')) [...ed.children].forEach(n => n.setAttribute('data-jn-old', '')); [...ed.children].forEach(n => { if (!n.hasAttribute('data-jn-old')) n.remove(); });
      localStorage.setItem('fw.kimChipOpen', '["901","902"]'); /* both open, so the folded-lines guard isn't what stops the key */ ed.insertAdjacentHTML('beforeend', h); refreshCards(ed); await window.__settle(100); }, html);
    const task = t => '<div class="check-line" data-level="1"><input type="checkbox"><span class="check-text">' + t + '</span></div>', gap = '<div><br></div>';
    const two = g => gap + '<div data-tl="1" data-tcr="901">JN day</div>' + task('JN d1') + g + '<div data-tl="1" data-tcr="902" data-tbc="#43a047">JN night</div>' + task('JN n1');
    const caret = (i, end) => pg.evaluate(([i, end]) => { const ed = document.querySelector('#kimScroll .kim-editor'), n = [...ed.children].filter(x => !x.hasAttribute('data-jn-old') && !x.hasAttribute('data-render-kd'))[i]; ed.focus();
      const r = document.createRange(); r.selectNodeContents(n.querySelector('.check-text') || n); r.collapse(!end); getSelection().removeAllRanges(); getSelection().addRange(r); }, [i, end]);
    const shape = () => pg.evaluate(async () => { await new Promise(r => setTimeout(r, 80)); const ed = document.querySelector('#kimScroll .kim-editor');
      return [...ed.children].filter(x => !x.hasAttribute('data-jn-old') && !x.hasAttribute('data-render-kd')).map(x => x.textContent.trim() ? (kimIsTrackHead(x) ? '#' : '') + x.textContent.trim() : '_').join('|'); });
    const want = '_|#JN day|JN d1|_|#JN night|JN n1';
    const run = async (name, g, i, end, key, exp) => { await setup(two(g)); await caret(i, end); await pg.keyboard.press(key); const s = await shape(); if (s !== (exp || want)) errs.push('Tracks join, ' + name + ': ' + s); };
    await run('Backspace on the empty line', gap, 3, false, 'Backspace');
    await pg.keyboard.type('x'); { const s = await shape(); if (s !== want.replace('JN d1', 'JN d1x')) errs.push('Tracks join: caret not at the end of the track above: ' + s); }
    await run('Backspace at the title start', gap, 4, false, 'Backspace');
    await run('Delete at the end of the line above', gap, 2, true, 'Delete');
    await run('Delete on the empty line', gap, 3, false, 'Delete');
    await run('Backspace on a spare empty line', gap + gap, 4, false, 'Backspace');
    await run('Backspace at the title, spare line', gap + gap, 5, false, 'Backspace');
    await run('Enter at the title start', gap, 4, false, 'Enter', '_|#JN day|JN d1|_|_|#JN night|JN n1');
    await run('Backspace in the title text', gap, 4, true, 'Backspace', want.replace('night', 'nigh'));
    { await setup(two(gap)); await pg.evaluate(() => { const ed = document.querySelector('#kimScroll .kim-editor'), f = t => [...ed.children].find(n => n.textContent.trim() === t); ed.focus();
        const a = f('JN d1').querySelector('.check-text').firstChild, r = document.createRange(); r.setStart(a, 5); r.setEnd(f('JN night').firstChild, 0); getSelection().removeAllRanges(); getSelection().addRange(r); });
      await pg.keyboard.press('Backspace'); const s = await shape(); if (s !== want) errs.push('Tracks join, empty selection before the title: ' + s); }
    // The saved shape from 12/21: an empty title, then the real one indented → one track again, its color back.
    { await setup(gap + '<div data-tl="1" data-tcr="901">JN day</div>' + task('JN d1') + '<div data-tl="1" data-tcr="902" data-tbc="#43a047"><br><br><br></div><div data-tl="1" data-tcr="903" data-level="1">JN night</div>' + task('JN n1'));
      const r = await pg.evaluate(() => { getSelection().removeAllRanges(); const ch = fwKimTitleGaps(), again = fwKimTitleGaps(), n = [...document.querySelectorAll('#kimScroll .kim-editor > *')].find(x => x.textContent.trim() === 'JN night'); return [ch, again, n.getAttribute('data-tcr'), n.getAttribute('data-tbc')].join(); });
      const s = await shape(); if (s !== want || r !== 'true,false,902,#43a047') errs.push('Tracks join, split title not repaired: ' + s + ' ' + r); }
    await pg.evaluate(async () => { const ed = document.querySelector('#kimScroll .kim-editor'); [...ed.children].forEach(n => { if (n.hasAttribute('data-jn-old')) n.removeAttribute('data-jn-old'); else n.remove(); });
      finishEditorEdit(ed); refreshCards(ed); document.querySelector('[data-ctab="notes"]').click(); await window.__settle(200); });
  }
  // Insert line above / below (2026-11-21, Julius): hold menu → empty line above the first line / below the last one,
  // cursor in it; below a title = right under it, unfolded, at its lines' indent.
  {
    const k = await pg.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), out = [];
      document.querySelector('[data-ctab="focus"]').click(); await window.__settle(400);
      const ed = document.querySelector('#kimScroll .kim-editor'); if (!ed) return ['no Keep In Mind editor'];
      const L = (t, lv, tl) => '<div class="check-line" data-level="' + lv + '"' + (tl ? ' data-tl="1"' : '') + (lv ? ' style="margin-left: ' + 24 * lv + 'px;"' : '') + '><input type="checkbox"><span class="check-text">' + t + '</span></div>';
      ed.insertAdjacentHTML('beforeend', '<div><br></div>' + L('Ins title', 0, true) + L('Ins child', 1));
      refreshCards(ed); await window.__settle(150);
      const f = t => [...ed.querySelectorAll('.check-line')].find(l => l.textContent.trim() === t);
      const menu = async (line, act) => { const tx = line.querySelector('.check-text') || line, r = document.createRange(); r.setStart(tx.firstChild || tx, 0); r.collapse(true);
        const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); ed.focus(); rememberSelection(ed);
        showContextMenu(ed, 50, 50, false); const b = document.querySelector('#contextMenu [data-ctx="' + act + '"]'); if (!b) return false; b.click(); await window.__settle(100); return true; };
      const isBlank = n => n && !n.textContent.trim() && !n.classList.contains('check-line');
      const first = ed.firstElementChild;
      if (!(await menu(first, 'lineAbove'))) out.push('no "Line above" in the hold menu');
      else {
        if (!isBlank(ed.firstElementChild) || ed.firstElementChild.nextElementSibling !== first) out.push('no empty line above the first line');
        const a = getSelection().anchorNode; if (!(a === ed.firstElementChild || ed.firstElementChild.contains(a))) out.push('cursor not in the new top line');
        ed.firstElementChild.remove();
      }
      const kid = f('Ins child'); await menu(kid, 'lineBelow');
      if (!isBlank(kid.nextElementSibling)) out.push('no empty line below the last line'); else kid.nextElementSibling.remove();
      const ti = f('Ins title'); toggleTitleFold(ti, ed); refreshTitleLines(ed);
      await menu(ti, 'lineBelow');
      const nl = ti.nextElementSibling;
      if (!isBlank(nl)) out.push('no empty line under the title');
      else if (nl.dataset.level !== '1') out.push('line under the title not at its lines\' indent: ' + nl.dataset.level);
      if (ti.dataset.fold === '1') out.push('title stayed folded');
      captureBeforeEdit(ed); [ti.previousElementSibling, ti, nl, f('Ins child')].forEach(x => x && x.remove()); finishEditorEdit(ed);
      hideContextMenu(); document.querySelector('[data-ctab="notes"]').click(); await window.__settle(200);
      return out; });
    k.forEach(x => errs.push('Insert line: ' + x));
  }
  // Keep In Mind Completed section (2026-11-24): ticked tasks drop under "Completed · n" at the bottom of their category,
  // the header folds / unfolds, and neither the header nor the fold is saved.
  {
    const k = await pg.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), out = [];
      document.querySelector('[data-ctab="focus"]').click(); await window.__settle(400);
      const ed = document.querySelector('#kimScroll .kim-editor'); if (!ed) return ['no Keep In Mind editor'];
      const L = (t, lv, tl, done) => '<div class="check-line' + (done ? ' done' : '') + '" data-level="' + lv + '"' + (tl ? ' data-tl="1"' : '') + '><input type="checkbox"' + (done ? ' checked' : '') + '><span class="check-text">' + t + '</span></div>';
      ed.insertAdjacentHTML('beforeend', '<div><br></div>' + L('KD cat', 0, true) + L('KD a', 1, false, true) + L('KD a sub', 2) + L('KD b', 1) + L('KD c', 1));
      refreshCards(ed); window.fwKimDoneLayout(); await window.__settle(100);
      const f = t => [...ed.querySelectorAll('.check-line')].find(l => l.querySelector('.check-text').textContent.trim() === t);
      const order = () => { const out2 = []; for (let n = f('KD cat'); n && (n.textContent.trim() || n.matches('.check-line')); n = n.nextElementSibling) out2.push(n.matches('[data-render-kd]') ? 'H' : n.textContent.trim().replace('KD ', '')); return out2.join(','); };
      if (order() !== 'cat,b,c,H,a,a sub') out.push('order after layout: ' + order());
      const h = () => ed.querySelector('[data-render-kd]');
      if (!h() || !/Completed · 1/.test(h().textContent)) out.push('header: ' + (h() && h().textContent));
      const c = f('KD c'); c.classList.add('done'); c.querySelector('input').checked = true; window.fwKimDoneLayout(); await wait(50);
      if (order() !== 'cat,b,H,c,a,a sub' || !/· 2/.test(h().textContent)) out.push('tick: ' + order() + ' ' + h().textContent);
      // 12/2: tap the header = fold / unfold; hold it = the menu (Fold / Delete all).
      const menuPick = async attr => { if (!attr) { h().click(); await wait(60); return true; }
        const r = h().getBoundingClientRect(); if (!window.fwKimHold || !window.fwKimHold(h(), r.left + 5, r.top + 5)) { out.push('Completed hold: not handled'); return false; }
        await wait(60); const m = document.querySelector('[data-kd-menu]'); if (!m) { out.push('Completed hold: no menu'); return false; }
        m.querySelector('[' + attr + ']').click(); await wait(60); return true; };
      await menuPick();
      if (f('KD a').getBoundingClientRect().height || f('KD c').getBoundingClientRect().height) out.push('fold did not hide the completed ones');
      const saved = cardCleanHtml(ed);
      if (/data-render-kd|data-kdhid|Completed ·/.test(saved)) out.push('render-only bits saved');
      await menuPick();
      if (!f('KD a').getBoundingClientRect().height) out.push('unfold did not show them');
      f('KD a').classList.remove('done'); window.fwKimDoneLayout(); await wait(50);
      if (order() !== 'cat,b,a,a sub,H,c') out.push('untick: ' + order());
      // 🗑 Delete all completed → c goes, header goes; Undo (when the calendar's Undo is loaded) brings it back.
      await menuPick('data-kd-delall');
      if (f('KD c') || h()) out.push('Delete all: ' + order());
      if (typeof window.fwUndo === 'function' && window.fwUndo.current && window.fwUndo.current()) { window.fwUndo.undo(); await wait(50); window.fwKimDoneLayout(); await wait(50);
        if (!f('KD c')) out.push('Delete all: Undo did not bring it back'); }
      // 12/2 item cards: hold a task = Delete / Archive menu (Undo for both); ＋ on a title adds a task above Completed.
      {
        // 12/13: task text = native select / copy (no app menu); the actions live in the checkbox hold menu.
        if (window.fwKimHold(f('KD b').querySelector('.check-text'), 5, 5) || !window.fwKimText || !window.fwKimText(f('KD b').querySelector('.check-text'))) out.push('task text still opens an app menu');
        // 12/13 16:22: a touch hold on the text = the phone's own Copy bar (no preventDefault) + the format menu (Bold / Underline…) again.
        { const tx = f('KD b').querySelector('.check-text'), r = tx.getBoundingClientRect(), cm = document.getElementById('contextMenu');
          tx.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true, pointerType: 'touch', clientX: r.left + 5, clientY: r.top + 4}));
          const ev = new MouseEvent('contextmenu', {bubbles: true, cancelable: true, clientX: r.left + 5, clientY: r.top + 4}); tx.dispatchEvent(ev); await wait(60);
          if (ev.defaultPrevented) out.push('touch hold on Tracks text blocked the phone menu');
          if (!cm || cm.hidden || !cm.querySelector('[data-ctx="bold"]')) out.push('touch hold on Tracks text: no format menu');
          if (cm && !cm.hidden && typeof hideContextMenu === 'function') hideContextMenu(); else if (cm) cm.hidden = true; }
        const boxMenu = l => { const r = l.getBoundingClientRect(); showUrgencyPicker(l.querySelector(':scope > input[type=checkbox]'), r.left + 5, r.top + 4); return document.querySelector('.urg-picker'); };
        const holdPick = async (t, attr) => { const l = f(t); getSelection().removeAllRanges(); document.activeElement && document.activeElement.blur && document.activeElement.blur();
          const m = boxMenu(l); await wait(40); if (!m) { out.push('checkbox hold: no menu'); return; }
          const b = m.querySelector('[' + attr + ']'); if (!b) { out.push('item menu missing ' + attr); return; } b.click(); await wait(80); };
        await holdPick('KD b', 'data-kim-del');
        if (f('KD b')) out.push('item Delete: still there');
        if (typeof window.fwUndo === 'function' && window.fwUndo.current && window.fwUndo.current()) { window.fwUndo.undo(); await wait(60); if (!f('KD b')) out.push('item Delete: Undo did not bring it back'); }
        await holdPick('KD b', 'data-kim-arch');
        const ah = ed.querySelector(':scope > [data-karch]');
        if (!ah || ah.nextElementSibling !== f('KD b')) out.push('item Archive: not under 🗄 Archive');
        else if (f('KD b').getBoundingClientRect().height) out.push('Archive section not folded');
        if (!/data-karch/.test(cardCleanHtml(ed))) out.push('Archive section not saved');
        if (window.fwUndo && window.fwUndo.flush) window.fwUndo.flush();
        captureBeforeEdit(ed); [ah.previousElementSibling, ah, f('KD b')].forEach(x => x && isEmptyLine && x.remove()); finishEditorEdit(ed); window.fwKimDoneLayout(); await wait(50);
        window.kimRepaintGroups(); await wait(80);
        const cat = f('KD cat'), cr = cat.getBoundingClientRect();
        const add = [...document.querySelectorAll('#kimScroll .kg-add')].find(x => Math.abs(x.getBoundingClientRect().top + 9 - (cr.top + Math.min(cr.height, 24) / 2)) < 12);
        if (!add) out.push('no ＋ beside the title');
        else { add.click(); await wait(80);
          const nl = [...ed.querySelectorAll('.check-line')].find(l => l.previousElementSibling === f('KD a sub') || false);
          const prev = f('KD cat').nextElementSibling; // 12/9 23:21: ＋ adds at the top of the list
          if (!prev || !prev.matches('.check-line') || (prev.textContent || '').trim()) out.push('＋: new empty task not right under the title (' + order() + ')');
          else { captureBeforeEdit(ed); prev.remove(); finishEditorEdit(ed); } }
      }
      // 12/12 ↻ task (Dailies → Morning stretches): a tap on its ↻ unticks it + its subtasks; hold → ↻ Uncheck all on any parent.
      {
        ed.insertAdjacentHTML('beforeend', '<div><br></div><div data-tl="1">KD daily</div>' + L('↻ KD stretch', 1) + L('KD s1', 2, false, true) + L('KD s2', 2, false, true) + L('KD s3', 2) + L('KD mon', 1) + L('KD m1', 2, false, true));
        refreshCards(ed); window.fwKimDoneLayout(); await wait(60);
        const ticks = ts => ts.map(t => f(t) && f(t).classList.contains('done') ? 1 : 0).join('');
        // 12/13 17:10: a leading ↻ moves to the end of the text and gets a ring; the tap is on that ring.
        if (window.kimRepaintGroups) window.kimRepaintGroups(); await wait(80);
        const st = [...ed.querySelectorAll('.check-line')].find(l => /KD stretch/.test(l.textContent));
        if (!st || !/^KD stretch ?↻$/.test(st.textContent.trim())) out.push('↻ not moved to the end (' + (st && st.textContent.trim()) + ')');
        // 18:47: the ↻ is a render-only round button (span data-krc), saved as plain " ↻".
        if (!st || !st.querySelector('[data-krc]')) out.push('↻: no round button');
        else if (typeof cardCleanHtml === 'function' && (/data-krc/.test(cardCleanHtml(ed)) || !/KD stretch ↻/.test(cardCleanHtml(ed)))) out.push('↻ button saved / text not restored');
        const tr = window.fwKimRecurRect(st) || st.querySelector('.check-text').getBoundingClientRect();
        st.querySelector('.check-text').dispatchEvent(new MouseEvent('click', {bubbles: true, cancelable: true, clientX: tr.left + tr.width / 2, clientY: tr.top + tr.height / 2}));
        await wait(60);
        if (ticks(['KD s1', 'KD s2', 'KD m1']) !== '001') out.push('↻ tap: ticks ' + ticks(['KD s1', 'KD s2', 'KD m1']));
        else if (typeof window.fwUndo === 'function' && window.fwUndo.current && window.fwUndo.current()) { window.fwUndo.undo(); await wait(60); if (ticks(['KD s1', 'KD s2']) !== '11') out.push('↻ tap: Undo did not re-tick'); if (window.fwUndo.flush) window.fwUndo.flush(); }
        const m = f('KD mon'), mr = m.getBoundingClientRect(); getSelection().removeAllRanges();
        { showUrgencyPicker(m.querySelector(':scope > input[type=checkbox]'), mr.left + 5, mr.top + 4); await wait(40); const b = document.querySelector('.urg-picker [data-kim-uncheck]'); if (!b) out.push('no ↻ Uncheck all in the hold menu'); else { b.click(); await wait(60); if (ticks(['KD m1']) !== '0') out.push('↻ Uncheck all left a tick'); } }
        if (window.fwUndo && window.fwUndo.flush) window.fwUndo.flush();
        // 12/13: Backspace at the start of a task's text = drop only its checkbox (→ plain title line, text + indent kept).
        { const bl = f('KD s3'), bt = bl.querySelector('.check-text'); ed.focus(); const r = document.createRange(); r.setStart(bt.firstChild, 0); r.collapse(true); getSelection().removeAllRanges(); getSelection().addRange(r);
          bt.dispatchEvent(new KeyboardEvent('keydown', {key: 'Backspace', bubbles: true, cancelable: true})); await wait(40);
          const h = [...ed.children].find(n => n.textContent.trim() === 'KD s3');
          if (!h || h.querySelector('input') || h.hasAttribute('data-tl') || h.getAttribute('data-level') !== '2') out.push('Backspace at start: not a plain line (' + (h ? h.outerHTML.slice(0, 90) : 'gone') + ')'); }
        // 12/17 (Julius): checkbox hold → ☐ Remove checkbox; a task with subtasks keeps its fold arrow (▾ / ▸) after.
        { const m = f('KD mon'), mr = m.getBoundingClientRect(); getSelection().removeAllRanges();
          showUrgencyPicker(m.querySelector(':scope > input[type=checkbox]'), mr.left + 5, mr.top + 4); await wait(40);
          const b = document.querySelector('.urg-picker [data-kim-unbox]'); if (!b) out.push('no ☐ Remove checkbox in the hold menu');
          else { b.click(); await wait(80); refreshCards(ed); if (window.kimRepaintGroups) window.kimRepaintGroups(); await wait(80);
            const h = [...ed.children].find(n => n.textContent.trim() === 'KD mon');
            const scan = async n => { const r = n.getBoundingClientRect(), xs = [];
              for (let x = r.left + 1; x < r.right; x += 3) { const was = n.dataset.fold === '1', o = {bubbles: true, cancelable: true, clientX: x, clientY: r.top + 8, pointerId: 1, isPrimary: true, button: 0};
                n.dispatchEvent(new PointerEvent('pointerdown', o)); n.dispatchEvent(new PointerEvent('pointerup', o)); n.dispatchEvent(new MouseEvent('click', o)); await wait(20);
                if ((n.dataset.fold === '1') !== was) { xs.push(Math.round(x - r.left)); n.dispatchEvent(new PointerEvent('pointerdown', o)); n.dispatchEvent(new PointerEvent('pointerup', o)); await wait(20); } }
              return xs.length ? xs[0] + '-' + xs[xs.length - 1] + ' of ' + Math.round(r.width) : 'none'; };
            if (!h || h.querySelector('input') || !h.hasAttribute('data-tlsub') || !h.hasAttribute('data-tlon')) out.push('☐ Remove checkbox: no fold arrow kept (' + (h ? h.outerHTML.slice(0, 120) : 'gone') + ')');
            else { const bs = getComputedStyle(h, '::before'); if (!/▾/.test(bs.content) || bs.position !== 'absolute') out.push('☐ Remove checkbox: ▾ not on the left (' + bs.content + ' ' + bs.position + ')');
              const tap = await scan(h); if (!/^(1\d|2\d)-/.test(tap)) out.push('☐ Remove checkbox: arrow tap spot ' + tap);
              // 12/17: hold the ▾ → ▤ Make subtitle = bold + underlined, subtasks still fold under it; again = plain.
              const r = h.getBoundingClientRect(); showTitleModeMenu(h, r.left + 25, r.top + 8); await wait(30);
              const sb = document.querySelector('#tlModeMenu [data-kim-sub]'); if (!sb) out.push('no ▤ Make subtitle when holding the ▾');
              else { sb.click(); await wait(60); refreshCards(ed); const cs = getComputedStyle(h);
                if (!h.hasAttribute('data-ksub') || Number(cs.fontWeight) < 600 || !/underline/.test(cs.textDecorationLine) || !h.hasAttribute('data-tlsub')) out.push('▤ subtitle: ' + h.outerHTML.slice(0, 120) + ' ' + cs.fontWeight);
                if (!/data-ksub/.test(cardCleanHtml(ed))) out.push('▤ subtitle not saved');
                showTitleModeMenu(h, r.left + 25, r.top + 8); await wait(30); const pb = document.querySelector('#tlModeMenu [data-kim-sub]');
                if (!pb || !/Plain/.test(pb.textContent)) out.push('▤ subtitle: no Plain line option'); else { pb.click(); await wait(40); if (h.hasAttribute('data-ksub')) out.push('▤ Plain line: still a subtitle'); } }
              // 12/17 18:18: hold the ▾ → ↻ Add refresh; its tap unticks only the lines under it; ↻ Remove refresh takes it off.
              { const menuBtn = async () => { const r2 = h.getBoundingClientRect(); showTitleModeMenu(h, r2.left + 25, r2.top + 8); await wait(30); return document.querySelector('#tlModeMenu [data-kim-recur]'); };
                const rb = await menuBtn(); if (!rb) out.push('no ↻ Add refresh when holding the ▾');
                else { rb.click(); await wait(60); if (!/↻\s*$/.test(h.textContent)) out.push('↻ Add refresh: no ↻ (' + h.textContent + ')');
                  const m1 = f('KD m1'), m1cb = m1.querySelector('input'); m1.classList.add('done'); m1cb.checked = true;
                  const s1t = f('KD s1') && f('KD s1').classList.contains('done');
                  if (window.kimRepaintGroups) window.kimRepaintGroups(); await wait(80);
                  const q = window.fwKimRecurRect(h); if (!q) out.push('↻ Add refresh: no ↻ button');
                  else { h.dispatchEvent(new MouseEvent('click', {bubbles: true, cancelable: true, clientX: q.left + q.width / 2, clientY: q.top + q.height / 2})); await wait(60);
                    if (m1.classList.contains('done')) out.push('↻ tap on a subgroup: did not untick its line');
                    if (s1t && !f('KD s1').classList.contains('done')) out.push('↻ tap on a subgroup: unticked lines outside it');
                    if (window.fwUndo && window.fwUndo.flush) window.fwUndo.flush(); }
                  const rb2 = await menuBtn(); if (!rb2 || !/Remove/.test(rb2.textContent)) out.push('no ↻ Remove refresh'); else { rb2.click(); await wait(60); if (/↻/.test(h.textContent)) out.push('↻ Remove refresh left a ↻'); } } } } } }
        // 12/17 16:23: removing the checkbox of a level-0 task inside a track must not split the track (no new top-level title).
        { const t = document.createElement('div'); t.setAttribute('data-tl', '1'); t.textContent = 'UB track'; const gp = document.createElement('div'); gp.innerHTML = '<br>'; ed.append(gp, t);
          t.insertAdjacentHTML('afterend', L('UB sit', 0) + L('UB 9090', 1)); const ln = t.nextElementSibling;
          const h = window.fwKimUnbox(ln); if (!h || h.getAttribute('data-tl') === '1') out.push('Remove checkbox at level 0 made a new track title');
          captureBeforeEdit(ed); [gp, t, ...[...ed.children].filter(n => /^UB /.test(n.textContent.trim()))].forEach(n => n.remove()); finishEditorEdit(ed); }
        // 12/16 (Julius): Backspace at the start of a line right under a track title never merges it into the title.
        { const t = document.createElement('div'); t.setAttribute('data-tl', '1'); t.textContent = 'BS track'; const ln = document.createElement('div'); ln.setAttribute('data-tl', '1'); ln.setAttribute('data-level', '1'); ln.textContent = 'BS first';
          const gp = document.createElement('div'); gp.innerHTML = '<br>'; ed.append(gp, t, ln); ed.focus(); const r = document.createRange(); r.setStart(ln.firstChild, 0); r.collapse(true); getSelection().removeAllRanges(); getSelection().addRange(r);
          const kd = new KeyboardEvent('keydown', {key: 'Backspace', bubbles: true, cancelable: true}); ln.dispatchEvent(kd);
          const bi = new InputEvent('beforeinput', {inputType: 'deleteContentBackward', bubbles: true, cancelable: true}); ln.dispatchEvent(bi);
          if (!kd.defaultPrevented || !bi.defaultPrevented || !ln.isConnected || t.textContent !== 'BS track') out.push('Backspace under a track title: not blocked (merges into the title)');
          [gp, t, ln].forEach(n => n.remove()); }
        // Pasted "[ ] ↻ …" with subtasks comes in folded.
        { const tail = document.createElement('div'); tail.innerHTML = '<br>'; ed.appendChild(tail); ed.focus(); const r = document.createRange(); r.setStart(tail, 0); r.collapse(true); getSelection().removeAllRanges(); getSelection().addRange(r);
          const dt = new DataTransfer(); dt.setData('text/plain', '[ ] ↻ KD pa\n    [ ] KD pb\n[ ] KD pc');
          ed.dispatchEvent(new ClipboardEvent('paste', {clipboardData: dt, bubbles: true, cancelable: true})); await wait(60);
          const pa = f('↻ KD pa') || f('KD pa ↻') || f('KD pa↻'); if (!pa) out.push('paste: no ↻ task'); else if (pa.dataset.fold !== '1') out.push('paste: ↻ task not folded');
          if (f('KD pc') && f('KD pc').dataset.fold === '1') out.push('paste: plain task folded');
          captureBeforeEdit(ed); [...ed.children].filter(n => /^(↻ )?KD p[abc]( ?↻)?$/.test(n.textContent.trim()) || n === tail).forEach(n => n.remove()); finishEditorEdit(ed); }
        captureBeforeEdit(ed); [...ed.children].filter(n => /^(↻ )?KD (daily|stretch|s\d|mon|m1)( ?↻)?$/.test(n.textContent.trim())).forEach(n => n.remove()); finishEditorEdit(ed); window.fwKimDoneLayout(); await wait(40);
      }
      // 12/9 always-open line: a list with only completed work gets an empty task line between the title and Completed;
      // not saved while empty, not counted; typed in = a normal task (and no second empty line).
      {
        ed.insertAdjacentHTML('beforeend', '<div><br></div><div data-tl="1">KD weekend</div>' + L('KD w1', 1, false, true) + L('KD w2', 1, false, true));
        refreshCards(ed); window.fwKimDoneLayout(); await wait(80);
        const wt = [...ed.children].find(n => /^KD weekend$/.test(n.textContent.trim()));
        const ph = wt && wt.nextElementSibling;
        if (!ph || !ph.matches('.check-line[data-kopen]') || ph.textContent.trim() || ph.classList.contains('done') || !ph.nextElementSibling || !ph.nextElementSibling.matches('[data-render-kd]')) out.push('always-open: no empty line between title and Completed (' + (ph && ph.outerHTML.slice(0, 80)) + ')');
        else if (ph.getBoundingClientRect().height < 10) out.push('always-open: empty line not visible');
        refreshCards(ed);
        if (/3/.test(wt.getAttribute('data-tlv') || '')) out.push('always-open: counted as a task (' + wt.getAttribute('data-tlv') + ')');
        if (/data-kopen/.test(cardCleanHtml(ed)) || /KD weekend<\/div><div class="check-line" data-level="1"[^>]*><input type="checkbox"><span class="check-text"><br>/.test(cardCleanHtml(ed))) out.push('always-open: empty line saved');
        if (ph) { ph.querySelector('.check-text').textContent = 'KD w3'; window.fwKimDoneLayout(); await wait(80);
          if (ph.hasAttribute('data-kopen') || !/KD w3/.test(cardCleanHtml(ed))) out.push('always-open: typed line not a normal task');
          if (ed.querySelectorAll('[data-kopen]').length) out.push('always-open: extra empty line while an open task exists'); }
        if (window.fwUndo && window.fwUndo.flush) window.fwUndo.flush();
        captureBeforeEdit(ed); { const kill = [wt.previousElementSibling]; for (let n = wt; n && (n.textContent.trim() || n.matches('.check-line')); n = n.nextElementSibling) kill.push(n); kill.forEach(x => x && x.remove()); } finishEditorEdit(ed);
        window.fwKimDoneLayout(); await wait(50);
      }
      // ↻ recurring category: ticks stay in place (no Completed); a tap on the ↻ unticks all.
      ed.insertAdjacentHTML('beforeend', '<div><br></div><div data-tl="1">↻ KD daily</div>' + L('KD r1', 1, false, true) + L('KD r2', 1));
      refreshCards(ed); window.fwKimDoneLayout(); await wait(80);
      if (window.kimRepaintGroups) window.kimRepaintGroups(); await wait(80);
      const rt = [...ed.children].find(n => /KD daily ?↻/.test(n.textContent));
      if (!rt) out.push('recurring title: ↻ not moved to the end');
      if (rt.nextElementSibling !== f('KD r1') || (rt.nextElementSibling && rt.nextElementSibling.matches('[data-render-kd]'))) out.push('recurring: tick moved / got a Completed section');
      { const r = window.fwKimRecurRect(rt) || rt.getBoundingClientRect();
        rt.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 })); await wait(80); }
      if (f('KD r1').classList.contains('done')) out.push('recurring: ↻ tap did not untick');
      if (window.fwUndo && window.fwUndo.flush) window.fwUndo.flush();
      captureBeforeEdit(ed); { const kill = [rt.previousElementSibling]; for (let n = rt; n && (n.textContent.trim() || n.matches('.check-line')); n = n.nextElementSibling) kill.push(n); kill.forEach(x => x && x.remove()); } finishEditorEdit(ed);
      // 🎯 Focus: pinned categories get the label with a topic count; marks never saved.
      ed.insertAdjacentHTML('afterbegin', '<div data-tl="1" data-kpin="1">KD focus A</div>' + L('KD fa', 1) + '<div><br></div><div data-tl="1" data-kpin="2">KD focus B</div><div><br></div>');
      refreshCards(ed); if (window.fwKimFocusLayout) window.fwKimFocusLayout(); await wait(80);
      const fa = [...ed.children].find(n => /KD focus A/.test(n.textContent));
      if (!fa || fa.getAttribute('data-kfocus') !== '🎯 Focus · 2 topics') out.push('Focus label: ' + (fa && fa.getAttribute('data-kfocus')));
      if (/data-kfocus/.test(cardCleanHtml(ed))) out.push('Focus marks saved');
      captureBeforeEdit(ed); [...ed.children].filter(n => /KD focus|KD fa/.test(n.textContent)).forEach(n => { const nx = n.nextElementSibling; n.remove(); if (nx && !nx.textContent.trim() && !nx.matches('.check-line')) nx.remove(); }); finishEditorEdit(ed);
      captureBeforeEdit(ed); const cat = f('KD cat'); if (!cat) { finishEditorEdit(ed); document.querySelector('[data-ctab="notes"]').click(); await window.__settle(200); return out; } const kill = [cat.previousElementSibling]; for (let n = cat; n && (n.textContent.trim() || n.matches('.check-line')); n = n.nextElementSibling) kill.push(n); kill.forEach(x => x && x.remove()); finishEditorEdit(ed);
      try { localStorage.removeItem('fw.kimDoneFold'); } catch (e) {}
      document.querySelector('[data-ctab="notes"]').click(); await window.__settle(200);
      return out; });
    k.forEach(x => errs.push('KIM Completed: ' + x));
  }
  // Checkbox cursor (2026-11-21, Julius; NOTES "F. Checkbox cursor"): every way of making a checkbox leaves the caret in
  // its text (right of the box), so the next letters land inside the task. Real key presses, one case per path.
  {
    await pg.evaluate(async () => { document.querySelector('[data-ctab="focus"]').click(); await new Promise(r => setTimeout(r, 400));
      const ed = () => document.querySelector('#kimScroll .kim-editor');
      window.__cc = {
        add(h){ ed().insertAdjacentHTML('beforeend', h); if (window.refreshCards) refreshCards(ed()); },
        caret(tok, at, onLine){ const e = ed(), el = [...e.children].find(n => n.dataset.cc === tok || (n.textContent || '').includes(tok));
          if (!el) return false; e.focus(); const sel = getSelection(), r = document.createRange();
          if (onLine) { r.setStart(el, 0); r.collapse(true); } else { const tx = el.querySelector('.check-text') || el, w = document.createTreeWalker(tx, NodeFilter.SHOW_TEXT), t = w.nextNode(); if (t) r.setStart(t, Math.min(at, t.data.length)); else r.setStart(tx, 0); r.collapse(true); }
          sel.removeAllRanges(); sel.addRange(r); rememberSelection(e); return true; },
        menu(act){ showContextMenu(ed(), 50, 50, false); const b = document.querySelector('#contextMenu [data-ctx="' + act + '"]'); if (!b) return false; b.click(); return true; },
        line(tok){ return [...ed().querySelectorAll('.check-line')].find(l => (l.textContent || '').includes(tok)); },
        where(tok, want){ const l = this.line(tok); if (!l) return 'no checkbox line holds the typed text';
          const tx = l.querySelector(':scope > .check-text'); if (!tx || !tx.textContent.includes(tok)) return 'typed text landed outside the checkbox text';
          if (want != null && tx.textContent.trim() !== want) return 'text is "' + tx.textContent.trim() + '", wanted "' + want + '"'; return ''; },
        clean(){ const e = ed(); captureBeforeEdit(e); [...e.children].filter(n => n.dataset.cc || /zq|zp/.test(n.textContent || '')).forEach(n => n.remove()); finishEditorEdit(e); }
      }; });
    const L = t => '<div class="check-line" data-level="0"><input type="checkbox"><span class="check-text">' + t + '</span></div>';
    const cases = [
      ['[] + Space on an empty line', '<div data-cc="c1"><br></div>', 'c1', 0, async () => pg.keyboard.type('[] '), 'zq1', 'zq1'],
      ['[] + Space before existing text', '<div data-cc="c2">milk</div>', 'c2', 0, async () => pg.keyboard.type('[] '), 'zq2', 'zq2milk'],
      ['hold menu ☐ Checkbox on an empty line', '<div data-cc="c3"><br></div>', 'c3', 0, async () => pg.evaluate(() => __cc.menu('checkbox')), 'zq3', 'zq3'],
      ['hold menu ☐ Checkbox mid-text (caret stays)', '<div data-cc="c4">abcd</div>', 'c4', 2, async () => pg.evaluate(() => __cc.menu('checkbox')), 'zq4', 'abzq4cd'],
      ['hold menu + Subtask', L('zp5'), 'zp5', 3, async () => pg.evaluate(() => __cc.menu('subtask')), 'zq5', 'zq5'],
      ['Enter after a task', L('zp6'), 'zp6', 3, async () => pg.keyboard.press('Enter'), 'zq6', 'zq6'],
      ['Enter at the start of a task', L('zp7'), 'zp7', 0, async () => pg.keyboard.press('Enter'), 'zq7', 'zq7'],
      ['Next Steps + Task (add line)', L('zp8'), 'zp8', 3, async () => pg.evaluate(() => { const l = __cc.line('zp8'); urgAddLine(l, l.closest('.editor'), 'task', false); }), 'zq8', 'zq8'],
      ['guard: caret put before the box', L('zp9'), 'zp9', -1, null, 'zq9', 'zq9zp9'],
    ];
    for (const [nm, h, tok, at, act, typed, want] of cases) {
      await pg.evaluate(h => __cc.add(h), h);
      const ok = await pg.evaluate(([t, a]) => __cc.caret(t, a, a < 0), [tok, at]);
      if (!ok) { errs.push('Checkbox cursor: ' + nm + ': setup line missing'); continue; }
      if (act) await act();
      await settle(220);
      await pg.keyboard.type(typed);
      await pg.waitForTimeout(60);
      const m = await pg.evaluate(([t, w]) => __cc.where(t, w), [typed, want]);
      if (m) errs.push('Checkbox cursor: ' + nm + ': ' + m);
      if (nm === 'Enter at the start of a task') {
        const order = await pg.evaluate(() => { const a = __cc.line('zq7'), b = __cc.line('zp7'); return a && b && a.compareDocumentPosition(b) & 4 ? '' : 'new task not above the old one'; });
        if (order) errs.push('Checkbox cursor: ' + nm + ': ' + order);
      }
      await pg.evaluate(() => __cc.clean());
    }
    // Letters a keyboard dropped left of the box move into the text.
    const stray = await pg.evaluate(async () => { __cc.add('<div class="check-line" data-level="0"><input type="checkbox"><span class="check-text">zp10</span></div>');
      const l = __cc.line('zp10'), t = document.createTextNode('zq10'); l.insertBefore(t, l.firstChild);
      const r = document.createRange(); r.setStart(t, 4); r.collapse(true); getSelection().removeAllRanges(); getSelection().addRange(r);
      l.closest('.editor').dispatchEvent(new InputEvent('input', {bubbles:true})); await new Promise(res => setTimeout(res, 50));
      const m = __cc.where('zq10', 'zq10zp10'); hideContextMenu(); __cc.clean(); document.querySelector('[data-ctab="notes"]').click(); return m; });
    if (stray) errs.push('Checkbox cursor: stray letters left of the box: ' + stray);
  }
  // Reference archive (2026-11-21, Julius; NOTES "D. Reference archive"): hold / right-click a card (its text or its
  // frame) → 🗄 Archive card → moved to the Archive with no question; Delete is a small 🗑; the menu item is Reference-only.
  {
    const k = await pg.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), out = [];
      fwRefDrawer.open(); await window.__settle(300);
      const add = (id, t) => { state.reference.push({ id, parentId: '', type: 'item', title: '', content: '<h2>' + t + '</h2><p>x</p>', expanded: true, sort: 9 }); renderReference(); };
      add('rArc', 'Arc me'); add('rArc2', 'Arc frame');
      const w = id => document.querySelector('#referenceTree .ref-cell-wrapper[data-id="' + id + '"]');
      if (!w('rArc')) return ['test card did not render'];
      const del = w('rArc').querySelector('[data-del]'); if (!del || del.textContent.trim() !== '🗑') out.push('Delete is not a 🗑 button');
      const ra = () => document.querySelector('#contextMenu [data-ctx="refArchive"]');
      const kimEd = document.querySelector('#kimScroll .kim-editor'); showContextMenu(kimEd, 40, 40, false);
      if (ra() && getComputedStyle(ra()).display !== 'none') out.push('Archive card shows outside Reference'); hideContextMenu();
      const ev = el => { const r = el.getBoundingClientRect(); el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + 5, clientY: r.top + 5 })); };
      const before = (window.__calls || []).filter(c => c[0] === 'deleteReferenceItem').length;
      ev(w('rArc').querySelector('.ref-cell')); await wait(80);
      if (!ra() || getComputedStyle(ra()).display === 'none') out.push('no Archive card in a card\'s hold menu');
      else { ra().click(); await window.__settle(150); if (w('rArc')) out.push('card still shows after Archive'); }
      ev(w('rArc2')); await wait(80);
      if (!ra() || getComputedStyle(ra()).display === 'none') out.push('no Archive card when holding the card frame');
      else { ra().click(); await window.__settle(150); if (w('rArc2')) out.push('card (frame hold) still shows after Archive'); }
      const calls = (window.__calls || []).filter(c => c[0] === 'deleteReferenceItem').slice(before).map(c => c[1][0]);
      if (calls.join() !== 'rArc,rArc2') out.push('archive server calls: ' + calls.join());
      hideContextMenu(); fwRefDrawer.close(); await window.__settle(250);
      return out; });
    k.forEach(x => errs.push('Reference archive: ' + x));
  }
  // Reference → Keep In Mind (2026-11-21, Julius; NOTES "E."): hold a card's title, drag onto Keep In Mind → a copy lands
  // as a title line + its lines (task stays a task, child card = nested title); Reference keeps the card.
  {
    const setup = await pg.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms));
      document.querySelector('[data-ctab="focus"]').click(); await window.__settle(300);
      state.reference.push({ id: 'rk1', parentId: '', type: 'item', title: '', content: '<h2>Drag card</h2><p>rk line</p><div class="check-line" data-level="0"><input type="checkbox"><span class="check-text">rk task</span></div>', expanded: true, sort: 0 });
      state.reference.push({ id: 'rk2', parentId: 'rk1', type: 'item', title: '', content: '<h2>Kid card</h2><p>kid line</p>', expanded: true, sort: 1 });
      renderReference();
      document.getElementById('journalPane').scrollIntoView({ inline: 'start', block: 'nearest' }); await window.__settle(300);
      fwRefDrawer.open(); await window.__settle(350);
      const h = document.querySelector('#referenceTree .ref-cell-wrapper[data-id="rk1"] > .ref-cell > h2');
      if (!h) return { err: 'test card did not render' };
      h.scrollIntoView({ block: 'center' }); await window.__settle(100);
      const hr = h.getBoundingClientRect();
      const ed = document.querySelector('#kimScroll .kim-editor'), last = [...ed.children].filter(c => c.getBoundingClientRect().height > 0).pop();
      return { hx: hr.left + 20, hy: hr.top + hr.height / 2, hold: fwHoldMs() };
    });
    if (setup.err) errs.push('Ref → Keep In Mind: ' + setup.err);
    else {
      const target = () => pg.evaluate(() => { const sc = document.getElementById('kimScroll').getBoundingClientRect(); return { x: Math.max(sc.left, 0) + Math.min(sc.width, innerWidth) / 3, y: sc.top + Math.min(sc.height, innerHeight - sc.top) - 30 }; });
      if (view.hasTouch) {
        await pg.evaluate(async ({ hx, hy, hold }) => { const wait = ms => new Promise(r => setTimeout(r, ms));
          const tgt = document.elementFromPoint(hx, hy), T = (x, y) => new Touch({ identifier: 3, target: tgt, clientX: x, clientY: y });
          tgt.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, cancelable: true, touches: [T(hx, hy)], changedTouches: [T(hx, hy)] }));
          await wait(hold + 120);
          const sc = document.getElementById('kimScroll').getBoundingClientRect(), tx = Math.max(sc.left, 0) + 40, ty = Math.min(sc.bottom, innerHeight) - 30;
          for (let i = 1; i <= 8; i++) { const x = hx + (tx - hx) * i / 8, y = hy + (ty - hy) * i / 8; tgt.dispatchEvent(new TouchEvent('touchmove', { bubbles: true, cancelable: true, touches: [T(x, y)], changedTouches: [T(x, y)] })); await wait(30); }
          tgt.dispatchEvent(new TouchEvent('touchend', { bubbles: true, cancelable: true, touches: [], changedTouches: [T(tx, ty)] })); await window.__settle(200);
        }, setup);
      } else {
        await pg.mouse.move(setup.hx, setup.hy); await pg.mouse.down(); await pg.waitForTimeout(setup.hold + 120);
        await pg.mouse.move(setup.hx - 30, setup.hy, { steps: 3 });
        const t = await target(); await pg.mouse.move(t.x, t.y, { steps: 8 }); await pg.mouse.up(); await settle(200);
      }
      const k = await pg.evaluate(async () => { const out = [], ed = document.querySelector('#kimScroll .kim-editor');
        const all = [...ed.children], ti = all.findIndex(n => n.dataset.tl === '1' && n.textContent.trim() === 'Drag card');
        if (ti < 0) out.push('no "Drag card" title line in Keep In Mind');
        else {
          const want = [['rk line', '1', false], ['rk task', '1', true], ['Kid card', '1', false], ['kid line', '2', false]];
          want.forEach(([t, lv, task], i) => { const n = all[ti + 1 + i];
            if (!n || n.textContent.trim() !== t) out.push('line ' + (i + 1) + ' is "' + (n && n.textContent.trim()) + '", wanted "' + t + '"');
            else { if (n.dataset.level !== lv) out.push('"' + t + '" at level ' + n.dataset.level + ', wanted ' + lv);
              if (task !== n.classList.contains('check-line')) out.push('"' + t + '" ' + (task ? 'lost its checkbox' : 'became a task')); } });
          if (all[ti + 3] && all[ti + 3].dataset.tl !== '1') out.push('child card is not a nested title');
          const bl = n => n && !n.textContent.trim() && !n.querySelector('input'), rm = all.slice(ti, ti + 5);
          if (bl(all[ti - 1])) rm.push(all[ti - 1]); if (bl(all[ti + 5])) rm.push(all[ti + 5]);
          captureBeforeEdit(ed); rm.forEach(n => n.remove()); finishEditorEdit(ed);
        }
        if (!document.querySelector('#referenceTree .ref-cell-wrapper[data-id="rk1"]')) out.push('card left Reference (should be a copy)');
        if (document.querySelector('.rk-ghost')) out.push('drag ghost left behind');
        state.reference = state.reference.filter(x => !/^rk/.test(x.id)); renderReference(); fwRefDrawer.close();
        document.querySelector('[data-ctab="notes"]').click(); await new Promise(r => setTimeout(r, 200));
        return out; });
      k.forEach(x => errs.push('Ref → Keep In Mind: ' + x));
    }
  }
  // Keep In Mind pin (2026-11-21, Julius; NOTES "B."): hold an item → 📌 Pin to top; pinned items stay on top in pin
  // order with their lines; Unpin moves it just below the pinned ones; the pin is saved in the cell.
  {
    const k = await pg.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), out = [];
      document.querySelector('[data-ctab="focus"]').click(); await window.__settle(300);
      const ed = document.querySelector('#kimScroll .kim-editor'); if (!ed) return ['no Keep In Mind editor'];
      const L = (t, lv, tl) => '<div class="check-line" data-level="' + lv + '"' + (tl ? ' data-tl="1"' : '') + (lv ? ' style="margin-left: ' + 24 * lv + 'px;"' : '') + '><input type="checkbox"><span class="check-text">' + t + '</span></div>';
      ed.insertAdjacentHTML('beforeend', '<div><br></div><div data-tl="1"><b>PinA</b></div>' + L('PinA kid', 1) + '<div><br></div>' + L('PinB', 0) + L('PinB sub', 1));
      refreshCards(ed); refreshTitleLines(ed); await window.__settle(100);
      const f = t => [...ed.children].find(l => l.textContent.trim() === t);
      const menu = async (t) => { const n = f(t), tx = n.querySelector('.check-text') || n, r = document.createRange(); r.setStart(tx.firstChild || tx, 0); r.collapse(true);
        const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); ed.focus(); rememberSelection(ed);
        showContextMenu(ed, 50, 50, false); const b = document.querySelector('#contextMenu [data-ctx="kimPin"]'); const label = b && !b.hidden ? b.textContent : '';
        if (b && !b.hidden) b.click(); await wait(80); return label; };
      const top = () => [...ed.children].filter(n => !isEmptyLine(n)).slice(0, 4).map(n => n.textContent.trim()).join('|');
      if (!/Pin to top/.test(await menu('PinB sub'))) out.push('no "Pin to top" in the Keep In Mind hold menu');
      if (!top().startsWith('PinB|PinB sub|')) out.push('pinned task + subtask not on top: ' + top());
      await menu('PinA kid');
      if (top() !== 'PinB|PinB sub|PinA|PinA kid') out.push('second pin not right under the first: ' + top());
      if (!f('PinA').hasAttribute('data-kpin') || !/data-kpin/.test(cardCleanHtml(ed))) out.push('pin not saved in the cell');
      // Pin (2026-11-22): a tappable 📌 beside the item; a title keeps its − / count button.
      await wait(80); const pins = () => [...document.querySelectorAll('#kimScroll .kg-pin')];
      if (pins().length !== 2) out.push('expected 2 📌 pins, got ' + pins().length);
      if (/📌/.test(getComputedStyle(f('PinA'), '::before').content)) out.push('pin still replaces the title count');
      { const pa = f('PinA').getBoundingClientRect(), p = pins().find(x => Math.abs(x.getBoundingClientRect().top + 8 - (pa.top + Math.min(pa.height, 24) / 2)) < 12);
        if (!p) out.push('no 📌 beside the pinned title'); else if (p.getBoundingClientRect().width > 18) out.push('pin button too big'); }
      if (!/Unpin/.test(await menu('PinB'))) out.push('pinned item\'s menu does not say Unpin');
      if (top() !== 'PinA|PinA kid|PinB|PinB sub' || f('PinB').hasAttribute('data-kpin')) out.push('unpin did not move it below the pinned ones: ' + top());
      const ki = [...ed.children]; for (let i = 1; i < ki.length; i++) if (isEmptyLine(ki[i]) && isEmptyLine(ki[i - 1])) { out.push('doubled blank lines after pin moves'); break; }
      // Tap the 📌 = unpin; it drops just below the pinned ones.
      { await menu('PinB'); await wait(80); const pb = f('PinB').getBoundingClientRect(), p = pins().find(x => Math.abs(x.getBoundingClientRect().top - pb.top) < 14);
        if (!p) out.push('no 📌 on PinB to tap'); else { p.click(); await window.__settle(120);
          if (f('PinB').hasAttribute('data-kpin') || top() !== 'PinA|PinA kid|PinB|PinB sub') out.push('tapping 📌 did not unpin below the pinned ones: ' + top()); } }
      const kim = document.querySelector('[data-ctab="focus"]');
      showContextMenu(document.querySelector('#todayScroll .day-editor'), 40, 40, false);
      const kb = document.querySelector('#contextMenu [data-ctx="kimPin"]'); if (kb && !kb.hidden) out.push('Pin shows outside Keep In Mind'); hideContextMenu();
      captureBeforeEdit(ed); ['PinA','PinA kid','PinB','PinB sub'].forEach(t => { const n = f(t); if (n) { const nx = n.nextElementSibling; n.remove(); if (nx && isEmptyLine(nx) && t.endsWith('kid') || t.endsWith('sub')) nx && isEmptyLine(nx) && nx.remove(); } });
      if (ed.firstElementChild && isEmptyLine(ed.firstElementChild)) ed.firstElementChild.remove();
      finishEditorEdit(ed); document.querySelector('[data-ctab="notes"]').click(); await window.__settle(200);
      return out; });
    k.forEach(x => errs.push('Keep In Mind pin: ' + x));
  }
  // Hide the top row (2026-11-21, Julius; NOTES "A."): hold an empty spot of the toolbar → hidden, workspace moves up,
  // a strip shows; tap the strip → back; remembered per device; holding a button does not hide it.
  {
    const k = await pg.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), out = [];
      const bar = document.getElementById('toolbar'), ws = document.getElementById('workspace'), y0 = ws.getBoundingClientRect().top;
      const hold = async (el, ms) => { const r = el.getBoundingClientRect(), o = { bubbles: true, pointerId: 9, pointerType: 'touch', clientX: r.left + 2, clientY: r.top + r.height / 2 };
        el.dispatchEvent(new PointerEvent('pointerdown', o)); await wait(ms); el.dispatchEvent(new PointerEvent('pointerup', o)); await window.__settle(150); };
      await hold(bar.querySelector('button'), fwHoldMs() + 150);
      if (document.body.classList.contains('tb-hidden')) { out.push('holding a button hid the row'); fwToolbarHide.set(false); await window.__settle(150); }
      await hold(bar, 150); if (document.body.classList.contains('tb-hidden')) out.push('a short tap hid the row');
      await hold(bar, fwHoldMs() + 150);
      if (!document.body.classList.contains('tb-hidden') || bar.getClientRects().length) out.push('holding the toolbar did not hide it');
      if (!(ws.getBoundingClientRect().top < y0 - 10)) out.push('workspace did not move up (' + Math.round(y0) + ' → ' + Math.round(ws.getBoundingClientRect().top) + ')');
      if (localStorage.getItem('fw.tbHidden') !== '1') out.push('hidden state not remembered');
      const strip = document.getElementById('tbStrip');
      if (!strip || !strip.getClientRects().length) out.push('no strip to bring it back');
      else { strip.click(); await window.__settle(150); if (document.body.classList.contains('tb-hidden') || !bar.getClientRects().length) out.push('tapping the strip did not bring the row back'); }
      if (localStorage.getItem('fw.tbHidden') !== '0') out.push('shown state not remembered');
      fwToolbarHide.set(false); await window.__settle(150);
      return out; });
    k.forEach(x => errs.push('Hide top row: ' + x));
  }
  // Keep In Mind border color (2026-11-21, Julius; NOTES "G."): hold a title → 🎨 Border color → swatch / color wheel /
  // Reset; saved on the title (data-tbc), the group box + title box use it; not offered on non-title lines.
  {
    const k = await pg.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), out = [];
      document.querySelector('[data-ctab="focus"]').click(); await window.__settle(300);
      const ed = document.querySelector('#kimScroll .kim-editor'); if (!ed) return ['no Keep In Mind editor'];
      // 12/18: a task / plain header with no track title only stands alone above the first track (below one it is in that track).
      ed.insertAdjacentHTML('afterbegin', '<div class="check-line" data-level="0"><input type="checkbox"><span class="check-text">ColLone</span></div><div data-coll-q><br></div><div><b>ColH</b></div><div class="check-line" data-level="0"><input type="checkbox"><span class="check-text">ColH kid</span></div><div data-coll-q><br></div>');
      ed.insertAdjacentHTML('beforeend', '<div><br></div><div data-tl="1">ColT</div><div class="check-line" data-level="1" style="margin-left: 24px;"><input type="checkbox"><span class="check-text">ColT kid</span></div>');
      refreshCards(ed); refreshTitleLines(ed); await window.__settle(150);
      const f = t => [...ed.children].find(l => l.textContent.trim() === t);
      const open = t => { const n = f(t), tx = n.querySelector('.check-text') || n, r = document.createRange(); r.setStart(tx.firstChild || tx, 0); r.collapse(true);
        getSelection().removeAllRanges(); getSelection().addRange(r); ed.focus(); rememberSelection(ed); showContextMenu(ed, 60, 60, false);
        return document.querySelector('#contextMenu [data-ctx="kimColor"]'); };
      let b = open('ColLone'); if (b && !b.hidden) out.push('Border color offered on a task with no title'); hideContextMenu();
      b = open('ColT kid'); if (!b || b.hidden) out.push('no Border color when holding a line inside a title box'); hideContextMenu();
      b = open('ColT');
      if (!b || b.hidden) { out.push('no 🎨 Border color when holding a title'); hideContextMenu(); }
      else {
        b.click(); await window.__settle(100);
        const pop = document.querySelector('.kc-pop'); if (!pop) out.push('no color picker opened');
        else {
          if (!pop.querySelector('input[type=color]')) out.push('no full color picker (wheel)');
          pop.querySelector('[data-c="#fdd835"]').click(); await window.__settle(200);
          if (f('ColT').getAttribute('data-tbc') !== '#fdd835') out.push('yellow not saved on the title');
          if (!/data-tbc="#fdd835"/.test(cardCleanHtml(ed))) out.push('color dropped from the saved cell');
          if (!/fdd835/i.test(decodeURIComponent(ed.style.backgroundImage || ''))) out.push('title box not drawn in the color');
          // 12/8 21:31: title cells are off; the section's group box is its one cell and carries the color.
          const tr = f('ColT').getBoundingClientRect();
          const cov = [...document.querySelectorAll('#kimScroll .kg-box')].filter(x => { const r = x.getBoundingClientRect(); return r.top <= tr.top + 2 && r.bottom >= tr.bottom - 2; });
          if (cov.length !== 1 || !/fdd835/i.test(cov[0].style.getPropertyValue('--kgc'))) out.push('titled section: want one cell in the color (' + cov.length + ')');
          b = open('ColT'); b.click(); await window.__settle(100);
          const inp = document.querySelector('.kc-pop input[type=color]'); inp.value = '#123abc'; inp.dispatchEvent(new Event('input')); inp.dispatchEvent(new Event('change')); await window.__settle(100);
          if (f('ColT').getAttribute('data-tbc') !== '#123abc') out.push('color wheel value not applied');
          document.querySelector('.kc-pop [data-reset]').click(); await window.__settle(100);
          // 12/11: every track has a color; Reset = back to an automatic swatch (the first one no other track uses).
          { const c = f('ColT').getAttribute('data-tbc') || ''; if (c === '#123abc' || (c && !/^#(fdd835|43a047|1e88e5|fb8c00|8e24aa|00acc1|ec407a|e53935)$/i.test(c))) out.push('Reset left the color (' + c + ')'); }
          if (document.querySelector('.kc-pop')) out.push('picker stayed open after Reset');
        }
      }
      // Plain header line (2026-11-21 UI batch: "still not working"): holding its task offers 🎨 and colors the header's group.
      b = open('ColH kid');
      if (!b || b.hidden) out.push('no Border color under a plain header line');
      else { b.click(); await window.__settle(100); const p2 = document.querySelector('.kc-pop');
        if (!p2) out.push('no picker for a header line'); else { p2.querySelector('[data-c="#43a047"]').click(); await window.__settle(200);
          if (f('ColH').getAttribute('data-tbc') !== '#43a047') out.push('header line did not get the color');
          if (![...document.querySelectorAll('#kimScroll .kg-box')].some(x => /43a047/i.test(x.style.getPropertyValue('--kgc')))) out.push('header group box not in the color'); } }
      captureBeforeEdit(ed); ['ColT', 'ColT kid', 'ColLone', 'ColH', 'ColH kid'].forEach(t => { const n = f(t); n && n.remove(); }); ed.querySelectorAll('[data-coll-q]').forEach(n => n.remove());
      while (ed.lastElementChild && isEmptyLine(ed.lastElementChild) && ed.lastElementChild.previousElementSibling && isEmptyLine(ed.lastElementChild.previousElementSibling)) ed.lastElementChild.remove();
      finishEditorEdit(ed); document.querySelector('[data-ctab="notes"]').click(); await window.__settle(200);
      return out; });
    k.forEach(x => errs.push('Keep In Mind color: ' + x));
  }
  // Title cells (2026-11-21, Julius): a title + its lines sit in one box (nested box inside), archive takes the whole box.
  {
    const k = await pg.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), out = [];
      document.querySelector('[data-ctab="focus"]').click(); await window.__settle(400);
      const ed = document.querySelector('#kimScroll .kim-editor'); if (!ed) return ['no Keep In Mind editor'];
      const L = (t, lv, tl) => '<div class="check-line" data-level="' + lv + '"' + (tl ? ' data-tl="1"' : '') + '><input type="checkbox"><span class="check-text">' + t + '</span></div>';
      ed.insertAdjacentHTML('beforeend', '<div><br></div>' + L('Box A', 0, true) + L('Box sub', 1, true) + L('Box x', 2) + L('Box y', 1) + '<div><br></div>');
      refreshCards(ed); await window.__settle(250);
      const f = t => [...ed.querySelectorAll('.check-line')].find(l => l.textContent.trim() === t);
      const bg = ed.style.backgroundImage || '', n = (bg.match(/%3Crect/g) || []).length;
      if (n < 2) out.push('boxes drawn: ' + n);
      if (!f('Box A').hasAttribute('data-tbf') || !f('Box y').hasAttribute('data-tbl')) out.push('box marks missing');
      const saved = cardCleanHtml(ed);
      if (/data-tb[fl]|--tbs/.test(saved)) out.push('render-only box marks leaked into the saved cell');
      const added = [f('Box A').previousElementSibling, f('Box A'), ...titleCovered(f('Box A')), f('Box y').nextElementSibling];
      captureBeforeEdit(ed); added.forEach(x => x.remove()); finishEditorEdit(ed); await window.__settle(200);
      if (/%3Crect/.test(ed.style.backgroundImage || '') && !ed.querySelector('[data-tl="1"]')) out.push('box left behind after delete');
      // Archive a title in Today: its whole box is archived.
      const te = document.querySelector('#todayScroll .day-editor');
      if (te) {
        te.insertAdjacentHTML('beforeend', '<div><br></div>' + L('Arch T', 0, true).replace('data-level', 'data-urg="3" data-level') + L('Arch 1', 0) + '<div><br></div>');
        refreshCards(te); await window.__settle(150);
        const g = t => [...te.querySelectorAll('.check-line')].find(l => l.textContent.trim() === t);
        setArchived(g('Arch T'), te, true);
        if (!g('Arch 1').dataset.arch) out.push('archive missed a line in the box');
        const rm = [g('Arch T').previousElementSibling, g('Arch T'), g('Arch 1'), g('Arch 1').nextElementSibling];
        captureBeforeEdit(te); rm.forEach(x => x.remove()); finishEditorEdit(te);
      }
      document.querySelector('[data-ctab="notes"]').click(); await window.__settle(200);
      return out; });
    k.forEach(x => errs.push('Title cells: ' + x));
  }
  // Urgent tab in the middle column (2026-11-15, Julius): 🔴 shows the red Next Steps group (real rows), others hidden;
  // leaving the tab puts the panel back in Reference.
  {
    const ut = await pg.evaluate(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms)), out = [], vis = el => !!el && el.getClientRects().length > 0;
      const b = document.querySelector('.center-tabs [data-ctab="urgent"]'); if (!b) return ['no 🔴 tab'];
      b.click(); await window.__settle(300);
      const host = document.getElementById('urgTabScroll'), panel = document.getElementById('urgentPanel');
      if (!panel || panel.parentNode !== host) out.push('Next Steps panel not in the tab');
      if (!vis(host)) out.push('tab area not shown');
      const rows = [...host.querySelectorAll('.urg-row')].filter(vis).map(r => r.querySelector('.urg-text')?.textContent.trim());
      if (!rows.includes('Pay rent')) out.push('red task missing: ' + rows.join(' / '));
      if (rows.includes('Paid bill')) out.push('non-red task shown: ' + rows.join(' / '));
      document.querySelector('.center-tabs [data-ctab="notes"]').click(); await window.__settle(300);
      if (document.getElementById('urgentPanel').closest('#urgTabScroll')) out.push('panel not put back after leaving the tab');
      return out;
    });
    ut.forEach(x => errs.push('Urgent tab: ' + x));
  }
  // Urgent checkmarks + two-way sync with the real task (2026-11-04).
  const urg = await pg.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const row = t => [...document.querySelectorAll('#urgentPanel .urg-row')].find(r => r.querySelector('.urg-text')?.textContent.trim() === t);
    const line = t => [...document.querySelectorAll('#todayScroll .day-editor .check-line')].find(l => l.textContent.trim() === t);
    const check = r => { const a = getComputedStyle(r.querySelector('.urg-box'), '::after'); return a.content !== 'none' && parseFloat(a.borderRightWidth) >= 2 && a.borderRightColor !== 'rgba(0, 0, 0, 0)'; };
    const state = t => { const r = row(t), l = line(t); return { row: !!r && r.classList.contains('done'), mark: !!r && check(r), task: !!l && l.querySelector('input').checked }; };
    const out = [];
    const want = (label, t, on) => { const s = state(t); if (s.row !== on || s.mark !== on || s.task !== on) out.push(label + ' ' + JSON.stringify(s)); };
    if (!row('Paid bill') || !row('Pay rent')) return ['rows missing in Urgent'];
    want('done task shows a check:', 'Paid bill', true);
    const pb = getComputedStyle(row('Paid bill').querySelector('.urg-box'));
    if (pb.width !== '13px' || pb.height !== '13px') out.push('box size changed: ' + pb.width + ' × ' + pb.height);
    want('open task has no check:', 'Pay rent', false);
    // Urgent tick = done + archived (2026-11-05); unticking it in Archive brings it back.
    row('Pay rent').querySelector('.urg-box').click(); await window.__settle(400);
    if (!line('Pay rent')?.querySelector('input').checked || !line('Pay rent').dataset.arch) out.push('Urgent tick did not finish + archive Pay rent');
    const levelRow = [...document.querySelectorAll('#urgentPanel .urg-group:not(.urg-arch) .urg-row')].some(r => r.querySelector('.urg-text')?.textContent.trim() === 'Pay rent');
    if (levelRow) out.push('archived task still in its urgency group');
    if (!document.querySelector('#urgentPanel .urg-arch .urg-row')) document.querySelector('#urgentPanel .urg-arch-head')?.click();
    await window.__settle(200);
    row('Pay rent')?.querySelector('.urg-box').click(); await window.__settle(400);
    want('untick in Archive → task open + back in Urgent:', 'Pay rent', false);
    if (line('Pay rent')?.dataset.arch) out.push('untick did not unarchive');
    // A task that lives outside today (Reference card): ticking it in Urgent copies a done line into today's History.
    row('Renew license')?.querySelector('.urg-box').click(); await window.__settle(500);
    const copy = [...document.querySelectorAll('#todayScroll .day-editor .check-line[data-ulogof]')].find(l => /Renew license/.test(l.textContent));
    if (!copy || !copy.classList.contains('done') || !copy.dataset.dt) out.push('Reference urgent task not logged in today’s History');
    if (document.querySelector('#urgentPanel .urg-arch .urg-row') === null) document.querySelector('#urgentPanel .urg-arch-head')?.click();
    await window.__settle(200);
    row('Renew license')?.querySelector('.urg-box').click(); await window.__settle(500);
    if ([...document.querySelectorAll('#todayScroll .day-editor .check-line[data-ulogof]')].some(l => /Renew license/.test(l.textContent))) out.push('untick did not remove the History copy');
    line('Pay rent').querySelector('input').click(); await window.__settle(400);
    want('tick the task → Urgent checked:', 'Pay rent', true);
    line('Pay rent').querySelector('input').click(); await window.__settle(400);
    want('untick the task → Urgent unchecked:', 'Pay rent', false);
    row('Pick dates').querySelector('.urg-box').click(); await window.__settle(400);
    want('subtask tick in Urgent:', 'Pick dates', true);
    if (!row('Book trip') || row('Book trip').classList.contains('done')) out.push('subtask tick changed its parent');
    // Saved: the last save of the day has the subtask checked (so it survives a refresh) and keeps its urgency.
    await window.__settle(2500);
    const saves = (window.__calls || []).filter(c => c[0] === 'saveDay').map(c => String(c[1][1] || ''));
    const last = saves[saves.length - 1] || '';
    const m = last.match(/<div[^>]*data-level="1"[^>]*>(?:(?!<\/div>).)*Pick dates/);
    if (!m || !/data-urg="3"/.test(m[0])) out.push('saved subtask lost its urgency or was not saved');
    if (!/<input[^>]*checked[^>]*>(?:(?!<\/div>).)*Pick dates/.test(last)) out.push('done state not in the saved day');
    return out;
  });
  urg.forEach(x => errs.push('Urgent: ' + x));
  // Urgent add box (2026-11-05): has a checkbox; Enter makes a real row and puts the caret in it; Tab indents it.
  const uadd = await pg.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    window.fwRefDrawer && fwRefDrawer.open(); await window.__settle(250); // 4-panel (2026-11-11): Next Steps is in the drawer
    const form = document.querySelector('#urgentPanel .urg-adder[data-urg="2"]');
    if(!form) return ['no add box'];
    if(!form.querySelector('.urg-box')) return ['add box has no checkbox'];
    const ta = form.querySelector('textarea'); ta.focus(); ta.value = 'Smoke new task';
    ta.dispatchEvent(new Event('input', { bubbles: true }));
    ta.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); await window.__settle(600);
    const a = document.activeElement;
    if(!(a && a.matches && a.matches('#urgentPanel .urg-text') && /Smoke new task/.test(a.textContent))) return ['caret not in the new row (' + (a && a.tagName + '.' + a.className) + ') rows=' + [...document.querySelectorAll('#urgentPanel .urg-text')].map(x => x.textContent + ':' + x.contentEditable).join(',') + ' backlog=' + !!backlogCell()];
    if(!a.parentElement.querySelector('.urg-box')) return ['new row has no checkbox'];
    a.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })); await window.__settle(400);
    const ln = [...backlogCell().querySelectorAll('.check-line')].find(l => /Smoke new task/.test(l.textContent));
    if(!ln || ln.dataset.level !== '1') return ['Tab did not indent (level ' + (ln && ln.dataset.level) + ')'];
    document.activeElement && document.activeElement.blur(); window.fwRefDrawer && fwRefDrawer.close(); await window.__settle(250);
    return [];
  });
  uadd.forEach(x => errs.push('Urgent add: ' + x));
  // Keep In Mind (2026-11-13): one shared list in ⭐, built once from yesterday's lines + the old categories as plain lines.
  const kim = await pg.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms)), out = [];
    document.querySelector('[data-ctab="focus"]')?.click(); await window.__settle(600);
    const ed = document.querySelector('#kimScroll .kim-editor');
    if (!ed || getComputedStyle(document.getElementById('kimScroll')).display === 'none') return ['shared list not shown in ⭐'];
    const txt = ed.textContent.replace(/\s+/g, ' ');
    for (const w of ['Trip', 'Pack rods', 'Crabbing prep', 'Gear', 'Before Friday', 'Gloves', 'Bait']) if (!txt.includes(w)) out.push('missing ' + w + ' in: ' + txt);
    if (txt.indexOf('Trip') > txt.indexOf('Crabbing prep')) out.push('old categories not at the bottom');
    if (ed.querySelector('span[style]')) out.push('font color kept');
    if (document.querySelector('.fx')) out.push('category dashboard still there');
    const g = [...ed.querySelectorAll('.check-line')].find(l => /Gloves/.test(l.textContent));
    if (!g || g.dataset.tid !== 'm-a') out.push('Gloves lost its id');
    if (!(window.__calls || []).some(c => c[0] === 'saveKim' && String(c[1][0]).includes('Gloves'))) out.push('first copy not saved');
    // Same on every day: the list lives outside the day cells.
    if (ed.closest('.day-row')) out.push('list is inside a day');
    // 2026-11-13: each group (header + lines down to the empty line) gets a border; no stacked empty lines.
    await window.__settle(100);
    const boxes = document.querySelectorAll('#kimScroll > .kg-box').length;
    if (boxes < 2) out.push('group borders: ' + boxes);
    const kids = [...ed.children], bl = n => !n.classList.contains('check-line') && !n.textContent.trim();
    if (kids.some((n, i) => i && bl(n) && bl(kids[i - 1]))) out.push('stacked empty lines kept');
    if ((window.__calls || []).filter(c => c[0] === 'saveKim').some(c => /kg-box/.test(String(c[1][0])))) out.push('group border saved into the list');
    document.querySelector('[data-ctab="notes"]')?.click(); await window.__settle(200);
    return out;
  });
  kim.forEach(x => errs.push('Keep In Mind: ' + x));
  // One main view (2026-12-09): ☁️ Weather + 📊 Day Review removed, 📋 Dailies no longer a tab (now a Track): buttons hidden, no weather fetch.
  const gone = await pg.evaluate(() => ['weather', 'review', 'notes'].filter(k => { const b = document.querySelector('.center-tabs [data-ctab="' + k + '"]'); return b && b.offsetParent; }).concat(window.__wxFetches ? ['weather fetched ' + window.__wxFetches] : []));
  if (gone.length) errs.push('Old tabs still shown: ' + gone.join(', '));
  // Time section header lines (2026-11-07): 1px, the section's own color, no line above Aft / Eve.
  const secLines = await pg.evaluate(async () => {
    const ed = document.querySelector('#todayScroll .day-editor[data-date="' + localToday() + '"]');
    ed.insertAdjacentHTML('beforeend','<div><br></div><div data-tsec="afternoon" contenteditable="false">Afternoon</div><div class="check-line done" data-level="0" data-dt="15:00"><input type="checkbox" checked><span class="check-text">Aft task</span></div><div><br></div><div data-tsec="evening" contenteditable="false">Evening</div><div class="check-line done" data-level="0" data-dt="21:00"><input type="checkbox" checked><span class="check-text">Eve task</span></div>');
    refreshTitleLines(ed); await new Promise(r => setTimeout(r, 200));
    const want = { morning: '227, 189, 67', afternoon: '223, 139, 58', evening: '156, 116, 201' }, out = [];
    for (const k of Object.keys(want)) { const h = ed.querySelector(':scope > [data-tsec="' + k + '"]'); if (!h) { out.push('no ' + k); continue; }
      const c = getComputedStyle(h); if (h.dataset.tsf !== 'o') continue;
      if (c.borderBottomWidth !== '1px' || !c.borderBottomColor.includes(want[k])) out.push(k + ' line: ' + c.borderBottomWidth + ' ' + c.borderBottomColor);
      if (k !== 'morning' && c.borderTopWidth !== '0px') out.push(k + ' has a line above: ' + c.borderTopWidth); }
    return out;
  });
  secLines.forEach(x => errs.push('Time section lines: ' + x));
  // Title-line button never wraps (2026-11-07: "+ 2 hidden" showed as "hidd / en").
  const tlWrap = await pg.evaluate(() => { const n = document.querySelector('#todayScroll [data-tlon]'); if (!n) return ''; const c = getComputedStyle(n, '::before'); return c.whiteSpace === 'nowrap' && c.flexShrink === '0' ? '' : c.whiteSpace + ' shrink ' + c.flexShrink; });
  if (tlWrap) errs.push('Title button can wrap: ' + tlWrap);
  // History date line (2026-11-07): year as 26, no weekday icon, count "n ✓" / "n/m ✓" on the date line, not cut off.
  const dl = await pg.evaluate(() => { const row = document.querySelector('#todayScroll .day-row[data-date="' + localToday() + '"]'); if (!row) return ['no today row'];
    const lab = row.querySelector('.day-label'), d = lab.querySelector('.day-dash'), out = [];
    if (/20\d\d/.test(lab.querySelector('.day-date').innerText)) out.push('4-digit year: ' + lab.querySelector('.day-date').innerText);
    if (lab.querySelector('.wd-icon')) out.push('weekday icon still shown');
    if (!d || !/^\d+(\/\d+)? ✓$/.test(d.textContent)) out.push('count: ' + (d && d.textContent));
    else if (d.getBoundingClientRect().right > row.getBoundingClientRect().right + 1) out.push('count cut off');
    return out; });
  dl.forEach(x => errs.push('History date line: ' + x));
  // Count tap cycles Mini → Types → Full (2026-11-11); Big Three strip hidden at the top of History.
  const cyc = await pg.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms)), out = [];
    const d = document.querySelector('#todayScroll .day-row[data-date="' + localToday() + '"] .day-dash');
    if (!d) return ['no count'];
    const prev = document.body.dataset.hist, seen = [];
    for (let i = 0; i < 3; i++) { d.click(); await window.__settle(120); seen.push(document.body.dataset.hist); }
    const start = seen.indexOf('mini');
    const order = start < 0 ? seen : seen.slice(start).concat(seen.slice(0, start));
    if (order.join() !== 'mini,types,full') out.push('cycle: ' + seen.join());
    if (document.body.dataset.hist !== 'types') { while (document.body.dataset.hist !== 'types') { d.click(); await window.__settle(100); } }
    if (document.querySelector('#todayScroll [data-tsec]') && !document.querySelector('#todayScroll [data-tsf="c"]')) out.push('Types left sections open');
    const b3 = document.getElementById('b3Strip');
    if (b3 && getComputedStyle(b3).display !== 'none') out.push('Big Three strip still shows');
    // back to where it was
    if (prev && window.setHistMode) window.setHistMode(prev);
    else { const fs = document.querySelector('#histMode [data-hm="' + (prev || 'full') + '"]'); if (fs) fs.click(); await window.__settle(100); }
    return out; });
  cyc.forEach(x => errs.push('History count cycle: ' + x));
  // (2026-12-06) History column removed: its fold / short-list / group-box / zoom checks went with it.
  // History counts read ✓ instead of "done" (2026-11-07).
  const doneWord = await pg.evaluate(() => [...document.querySelectorAll('#todayScroll [data-tlinfo],#todayScroll [data-tsinfo]')].map(n => n.dataset.tlinfo || n.dataset.tsinfo).filter(t => / done$/.test(t)));
  if (doneWord.length) errs.push('History: still says done: ' + doneWord.slice(0,3).join(' | '));
  // Fun tab: 🎮 shows its own list; typing + Enter adds a line and saves; ticking moves it to Done.
  const fun = await pg.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    document.querySelector('[data-ctab="fun"]')?.click(); await window.__settle(200);
    const box = document.getElementById('funScroll');
    if(!box || getComputedStyle(box).display === 'none') return ['tab not shown'];
    if(getComputedStyle(document.getElementById('journalScroll')).display !== 'none') return ['Notes still shown'];
    const inp = document.getElementById('funInput'); inp.value = 'Play Stardew update';
    inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); await window.__settle(900);
    const item = [...document.querySelectorAll('#funList .fun-item .fun-t')].find(x => x.textContent === 'Play Stardew update');
    if(!item) return ['added line missing'];
    const saved = (window.__calls || []).filter(c => c[0] === 'saveFun').pop();
    if(!saved || !saved[1][0].items.some(i => i.t === 'Play Stardew update')) return ['not saved'];
    item.closest('.fun-item').querySelector('input').click(); await window.__settle(100);
    if(!/Done 1/.test(document.getElementById('funList').textContent)) return ['tick did not move it to Done'];
    // Categories: make "Shows" (prompt stubbed), add an item into it → it sits under the Shows header.
    window.prompt = () => 'Shows';
    { const cs = document.getElementById('funCat'); cs.value = '+'; cs.dispatchEvent(new Event('change')); await wait(50); } // header + Category gone 12/11: picker's + New category…
    if(document.getElementById('funCat').selectedOptions[0].textContent !== 'Shows') return ['new category not picked'];
    inp.value = 'Watch Severance'; inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); await window.__settle(700);
    const sec = [...document.querySelectorAll('#funList .fun-cat[data-cat]')].find(x => x.querySelector('.fun-cat-n').textContent === 'Shows');
    if(!sec || !/Watch Severance/.test(sec.textContent)) return ['item not under Shows'];
    const sv = (window.__calls || []).filter(c => c[0] === 'saveFun').pop();
    if(!sv || !(sv[1][0].cats || []).some(c => c.name === 'Shows')) return ['category not saved'];
    // On break (2026-12-02): ⏸ → "Break since M/D · 0d", saved as c.b; tap the label = off again.
    { const shows = () => [...document.querySelectorAll('#funList .fun-cat[data-cat]')].find(x => x.querySelector('.fun-cat-n').textContent === 'Shows');
      shows().querySelector('.fun-cat-brk').click(); await window.__settle(100);
      const on = shows().querySelector('.fun-brk-on'), sb = (window.__calls || []).filter(c => c[0] === 'saveFun').pop();
      if(!on || !/^⏸ Break since \d{1,2}\/\d{1,2} · 0d$/.test(on.textContent) || !shows().classList.contains('fun-onbreak')) return ['break label: ' + (on && on.textContent)];
      if(!(sb && (sb[1][0].cats || []).some(c => c.name === 'Shows' && /^\d{4}-\d\d-\d\d$/.test(c.b || '')))) return ['break not saved'];
      on.click(); await window.__settle(100);
      if(shows().querySelector('.fun-brk-on') || shows().classList.contains('fun-onbreak')) return ['break did not end']; }
    // 2026-11-06: date reads "NOV 5"; hold the checkbox → Move to menu; hold + drag the text onto a category header.
    const dt = sec.querySelector('.fun-date');
    if(!dt || !/^\d{1,2}\/\d{1,2} (Mon|Tue|Wed|Thu|Fri|Sat|Sun)$/.test(dt.textContent)) return ['date not like 12/9 Fri: ' + (dt && dt.textContent)]; // 2026-12-11
    if(dt.getBoundingClientRect().height > 22) return ['date wraps: ' + dt.getBoundingClientRect().height];
    if(document.getElementById('funHead') || document.querySelector('.fun-newcat')) return ['Fun header still there'];
    const sel = document.getElementById('funCat'); sel.value = ''; sel.dispatchEvent(new Event('change'));
    inp.value = 'Play Hades'; inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); await window.__settle(800); // let the save's re-render land first
    const hades = () => [...document.querySelectorAll('#funList .fun-item')].find(x => /Play Hades/.test(x.textContent));
    const pt = (el, type, x, y) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, pointerId: 1 }));
    let cb = hades().querySelector('input'), r = cb.getBoundingClientRect();
    pt(cb, 'pointerdown', r.left + 3, r.top + 3); await window.__settle(600); pt(cb, 'pointerup', r.left + 3, r.top + 3); cb = hades().querySelector('input'); cb.click(); await wait(50);
    const menu = document.querySelector('.fun-menu');
    if(!menu || !/Shows/.test(menu.textContent) || !/Remove/.test(menu.textContent)) return ['checkbox hold: no Move to menu'];
    if(cb.checked) return ['checkbox hold also ticked it'];
    menu.remove();
    const tx = hades().querySelector('.fun-t'); r = tx.getBoundingClientRect();
    pt(tx, 'pointerdown', r.left + 5, r.top + 5); await window.__settle(650);
    const hh = document.querySelector('#funList .fun-cat[data-cat] .fun-cat-h').getBoundingClientRect();
    pt(document, 'pointermove', hh.left + 20, hh.top + hh.height / 2); await wait(30);
    pt(document, 'pointerup', hh.left + 20, hh.top + hh.height / 2); await window.__settle(100);
    const sec2 = document.querySelector('#funList .fun-cat[data-cat]');
    if(!sec2.querySelector('.fun-item') || !/Play Hades/.test(sec2.querySelector('.fun-item').textContent)) return ['drag onto Shows header did not move it to the top of Shows'];
    // 2026-12-17: ⚙ → Recently added = one flat list, newest first, with category tags; back to By category.
    { document.getElementById('funSortBtn').click(); await wait(20);
      document.querySelector('.fun-menu [data-s="new"]').click(); await window.__settle(50);
      const rows = [...document.querySelectorAll('#funList .fun-recent > .fun-item')].map(x => x.querySelector('.fun-t').textContent);
      if(document.querySelector('#funList .fun-cat') || rows[0] !== 'Play Hades' || rows[1] !== 'Watch Severance') return ['recently added order: ' + rows.join(' | ')];
      { const tg = document.querySelector('#funList .fun-recent .fun-tag');
        if(!tg || tg.textContent !== 'Shows:' || tg.nextElementSibling !== tg.parentElement.querySelector('.fun-t')) return ['no "Shows:" tag left of the text']; }
      document.getElementById('funSortBtn').click(); await wait(20);
      document.querySelector('.fun-menu [data-s="cat"]').click(); await window.__settle(50);
      if(!document.querySelector('#funList .fun-cat[data-cat]')) return ['back to categories failed']; }
    document.querySelector('[data-ctab="notes"]')?.click(); await window.__settle(100);
    return [];
  });
  fun.forEach(x => errs.push('Fun tab: ' + x));
  // New things removed (2026-12-11, Julius: Fun tab minimal): no box, no list, 🌴 still shows Fun.
  const nw = await pg.evaluate(async () => {
    document.querySelector('[data-ctab="fun"]').click(); await window.__settle(200);
    const out = [];
    if(document.getElementById('newScroll') || document.getElementById('newList')) out.push('New things box still there');
    if(getComputedStyle(document.getElementById('funScroll')).display === 'none') out.push('Fun hidden in the 🌴 tab');
    document.querySelector('[data-ctab="notes"]').click();
    return out;
  });
  nw.forEach(x => errs.push('New things tab: ' + x));
  // Done → Dailies match (2026-11-05): a done "Morning stretch 10 min" suggests the "Stretching" daily; Tick ticks it.
  const dm = await pg.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const d = localToday(), jed = document.querySelector('#journalScroll .journal-editor[data-date="' + d + '"]');
    const head = jed && jed.querySelector(':scope > [data-nsec="must"]');
    if(!head) return ['no Dailies section'];
    head.insertAdjacentHTML('afterend','<div class="check-line" data-level="0"><input type="checkbox"><span class="check-text">Stretching</span></div><div class="check-line" data-level="0"><input type="checkbox"><span class="check-text">Read 10 pages</span></div>');
    const ed = document.querySelector('#todayScroll .day-editor[data-date="' + d + '"]');
    ed.insertAdjacentHTML('beforeend','<div class="check-line done" data-level="0"><input type="checkbox" checked><span class="check-text">Morning stretch 10 min</span></div>');
    window.fwDailyMatch.scan(); await wait(50);
    const sh = window.fwDailyMatch.shown.map(m => m.dt).join('|');
    if(sh !== 'Morning · Stretch') return ['matches: ' + sh]; // time words pick the Morning daily over Stretching / Before bed
    // 2026-11-07: ✓ above ✕, a thin column (≤ 34px) so the text keeps the width.
    const yb = document.querySelector('#dailyMatch [data-a="y"]'), nb = document.querySelector('#dailyMatch [data-a="n"]');
    const yr = yb.getBoundingClientRect(), nr = nb.getBoundingClientRect();
    if(!(nr.top >= yr.bottom - 1) || Math.abs(nr.left - yr.left) > 1 || yr.width > 34) return ['buttons not a thin stack: ' + JSON.stringify([yr.left, yr.top, yr.width, nr.left, nr.top])];
    document.querySelector('#dailyMatch [data-a="y"]').click(); await window.__settle(100);
    const cb = [...jed.querySelectorAll('.check-line')].find(l => l.textContent.replace(/\s+/g,' ').trim() === 'Morning · Stretch').querySelector('input');
    if(!cb.checked) return ['Tick did not tick the daily'];
    if(!document.getElementById('dailyMatch').hidden) return ['prompt still shown'];
    // 2026-11-07: Claude's "*" Done Log lines never suggest a daily ("*History easier to read" ≠ Read 10 pages).
    ed.insertAdjacentHTML('beforeend','<div class="check-line done" data-level="0" data-cid="x1"><input type="checkbox" checked><span class="check-text"><b>*History easier to read</b>: no longer stretches Blocks</span></div>');
    window.fwDailyMatch.scan(); await wait(50);
    if(window.fwDailyMatch.shown.length) return ['AI line matched: ' + window.fwDailyMatch.shown.map(m => m.dt).join('|')];
    // Pages counter: type "| +4 · 7" after the reading daily, leave it → total 11/10 and the daily ticks itself.
    const rd = [...jed.querySelectorAll('.check-line')].find(l => /^Read 10 pages/.test(l.textContent.trim()));
    rd.querySelector('.check-text').textContent = 'Read 10 pages | +4 · 7';
    rd.querySelector('.check-text').dispatchEvent(new FocusEvent('focusout', { bubbles: true })); await window.__settle(100);
    const rt = rd.querySelector('.check-text').textContent;
    if(rt !== 'Read 10+ pages: T: 11/10 | +4 · +7') return ['pages total: ' + rt];
    if(!rd.querySelector('input').checked) return ['reading goal did not tick the daily'];
    return [];
  });
  dm.forEach(x => errs.push('Daily match: ' + x));
  // 📋 Dailies → one Track (2026-12-09, one main view): copied once into a "Dailies" track; old Dailies kept; no duplicate.
  const dt = await pg.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    if(typeof window.fwDailiesToTrack !== 'function') return ['no fwDailiesToTrack'];
    const d = localToday(), jed = document.querySelector('#journalScroll .journal-editor[data-date="' + d + '"]');
    const kim = document.querySelector('#kimScroll .kim-editor');
    if(!jed || !kim) return ['no Notes cell / Tracks'];
    const before = jed.innerHTML, kimWas = kim.innerHTML;
    try { localStorage.removeItem('fw.dailiesTrack'); } catch (e) {}
    window.fwDailiesToTrack(); await wait(50);
    const tracks = () => [...kim.querySelectorAll(':scope > [data-tl="1"]')].filter(t => t.textContent.trim() === 'Dailies');
    const out = [];
    if(tracks().length !== 1) out.push('Dailies tracks: ' + tracks().length);
    else { const names = []; for(let n = tracks()[0].nextElementSibling; n && n.matches('.check-line'); n = n.nextElementSibling) names.push(n.textContent.replace(/\s+/g, ' ').trim());
      if(names.length < 3 || !names.some(t => /Morning · Stretch/.test(t)) || !names.some(t => /^Read 10/.test(t))) out.push('track lines: ' + names.join(' | '));
      if(kim.querySelector('[data-tl="1"] ~ .check-line input:checked') && tracks()[0].nextElementSibling.querySelector('input:checked')) out.push('copied line still ticked'); }
    if(jed.innerHTML !== before) out.push('old Dailies changed');
    try { localStorage.removeItem('fw.dailiesTrack'); } catch (e) {}
    window.fwDailiesToTrack(); await wait(50);
    if(tracks().length !== 1) out.push('second copy made a duplicate (' + tracks().length + ')');
    captureBeforeEdit(kim); kim.innerHTML = kimWas; finishEditorEdit(kim);
    return out;
  });
  dt.forEach(x => errs.push('Dailies → Track: ' + x));
  // History detail button: List = one line per item (all 50), hidden lines really hidden; Mini = counts only; back to Full.
  // Cleanup (2026-11-09): the ▤ ≡ – buttons are hidden; tapping a day's date cycles Full → List → Mini.
  const setHM = async hm => { for (let i = 0; i < 3 && await pg.evaluate(() => document.body.dataset.hist) !== hm; i++) { await pg.evaluate(() => document.querySelector('#todayScroll .day-row[data-date="' + localToday() + '"] .day-label .day-date').click()); await settle(250); } };
  const modes = [];
  for (const hm of ['compact', 'mini', 'full']) {
    await setHM(hm);
    modes.push(await pg.evaluate(() => {
      const ed = document.querySelector('#todayScroll .day-editor[data-date="' + localToday() + '"]'), top = ed.closest('.od-top') || ed;
      const leak = [...ed.querySelectorAll(':scope > [data-tlhid]')].filter(x => getComputedStyle(x).display !== 'none').length;
      const wide = [...ed.querySelectorAll('.ts-it')].filter(x => x.getBoundingClientRect().right > top.getBoundingClientRect().right + 1).length;
      return { mode: document.body.dataset.hist, items: ed.querySelectorAll('.ts-it').length, leak, wide };
    }));
  }
  // Short folded lists (2026-11-07): List mode's folded Morning shows the Gantt list in a 3-row box (scrolls), ⤢ opens all.
  await setHM('compact');
  await setHM('full');
  const [list, mini, full] = modes;
  if (list.mode !== 'compact' || list.items < 50 || list.leak || list.wide) errs.push('History List mode: ' + JSON.stringify(list));
  if (mini.mode !== 'mini' || mini.items || mini.leak) errs.push('History Mini mode: ' + JSON.stringify(mini));
  if (full.mode !== 'full' || full.leak) errs.push('History Full mode: ' + JSON.stringify(full));
  // Full time windows (2026-11-05): label "Morn 6–2", never saved; 1 am and 9 pm are Night, 7 pm is Afternoon.
  const win = await pg.evaluate(() => {
    const out = [];
    const h = document.querySelector('#todayScroll .day-editor > [data-tsec="morning"]');
    const lab = h && h.querySelector('.ts-lab');
    if (!lab || lab.textContent !== 'Morn 6–2') out.push('Morning label: ' + (lab ? lab.textContent : 'missing')); // full window only, no a / p (2026-11-07)
    if (typeof tsecOf === 'function') {
      const got = ['00:30', '05:59', '06:00', '13:59', '14:00', '19:30', '20:00'].map(tsecOf).join(',');
      if (got !== 'evening,evening,morning,morning,afternoon,afternoon,evening') out.push('windows: ' + got);
    } else out.push('tsecOf not reachable');
    const saves = (window.__calls || []).filter(c => c[0] === 'saveDay').map(c => String(c[1][1] || ''));
    if (saves.some(x => /ts-lab/.test(x))) out.push('window label leaked into the saved day');
    // No empty lines piled up right above Morning (2026-11-05).
    const prev = h && h.previousElementSibling;
    if (prev && !prev.textContent.trim() && !prev.classList.contains('check-line') && !prev.querySelector('input')) out.push('empty line left above Morning');
    // Header: count stays one piece (its own line when narrow), label one line.
    if (h) { const lh = parseFloat(getComputedStyle(lab).lineHeight) || 14; if (h.getBoundingClientRect().height > lh * 3.2 + 12 && !h.querySelector('.ts-sum')) out.push('Morning header too tall: ' + Math.round(h.getBoundingClientRect().height) + 'px'); }
    return out;
  });
  win.forEach(x => errs.push('Time windows: ' + x));
  // Cal Events (2026-11-05): Cats label; 🕒 day view (2026-11-11).
  const quad = await pg.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const out = [];
    // 2026-11-13 (Julius): search line = Find + ⚙ only (no Cats, no ↻).
    if (document.querySelector('.ce-head [data-ce-sort], .ce-head [data-ce-refresh]')) out.push('Cats / ↻ still on the search line');
    const list = document.getElementById('centerCalendarList');
    // Day timeline on by default (2026-11-11). 2026-11-13: no Events bar / list above it, no "Cal Events" title, no 🕒 —
    // ⚙ sits on the search line and holds the 🕒 day-calendar switch; switching it off brings the events list back.
    const dv = list.querySelector(':scope > .ce-day');
    if (!dv) out.push('timeline not on by default');
    else {
      if (dv.scrollHeight <= dv.clientHeight) out.push('day view does not scroll');
      if (list.querySelector(':scope > .ce-list, :scope > .ce-bar')) out.push('events list / bar still above the calendar');
      const h0 = dv.querySelector('.ce-day-in').offsetHeight;
      list.querySelector('[data-ce-zoom="1"]').click(); await wait(80);
      const h1 = list.querySelector('.ce-day-in').offsetHeight;
      if (!(h1 > h0)) out.push('+ zoom did not grow the timeline: ' + h0 + ' → ' + h1);
      list.querySelector('[data-ce-zoom="-1"]').click(); await wait(80);
      if (list.querySelector('.ce-day-in').offsetHeight >= h1) out.push('− zoom did not shrink the timeline');
    }
    const head0 = document.querySelector('#centerDownScroll .ce-head');
    if (head0.querySelector('strong') && head0.querySelector('strong').offsetWidth) out.push('Cal Events title / 📅 still shows');
    if (head0.textContent.includes('🕒')) out.push('🕒 button still in the header');
    const opt = head0.querySelector('[data-ce-opt]');
    if (!opt) out.push('no ⚙ on the search line');
    else {
      opt.click(); await wait(80);
      const dayCb = list.querySelector('[data-ce-optbox] input[data-ce-day]');
      if (!dayCb || !dayCb.checked) out.push('⚙ has no checked 🕒 Day calendar switch');
      else { dayCb.click(); await window.__settle(100); }
      if (list.querySelector('.ce-day')) out.push('switch off did not hide the day calendar');
      if (!list.querySelector('.ce-event[data-ce-id="e1"]')) out.push('switch off did not bring the events list back');
      if (!list.querySelector('[data-ce-showcal]')) out.push('list mode has no 📅 Show calendar button');
      if (!list.querySelector('[data-ce-sortpick="cat"]')) out.push('⚙ has no list order choice');
      list.querySelector('[data-ce-opt-done]')?.click(); await wait(50);
    }
    // ▾ Events folds the list and back (list mode).
    list.querySelector('[data-ce-fold]').click(); await wait(80);
    if (list.querySelector('.ce-list') && !list.querySelector('.ce-list').hidden) out.push('▾ Events did not fold the list');
    list.querySelector('[data-ce-fold]').click(); await wait(80);
    if (list.querySelector('.ce-list').hidden) out.push('▸ Events did not open the list');
    // ⚙ hide list: a word hides the event from the list; "1 hidden" shows; ✕ brings it back.
    opt.click(); await wait(80);
    const f = list.querySelector('[data-ce-hword-form]');
    if (!f) out.push('⚙ did not open the hide list');
    else {
      f.querySelector('input').value = 'sample'; f.requestSubmit(); await wait(80);
      if (list.querySelector('.ce-list .ce-event[data-ce-id="e1"]')) out.push('hidden word still in the list');
      if (!/1 hidden/.test(list.querySelector('[data-ce-showhid]')?.textContent || '')) out.push('no "1 hidden" count');
      if (!(window.__calls || []).some(c => c[0] === 'setCalEventsHide')) out.push('hide list not saved');
      list.querySelector('[data-ce-hword-x="sample"]').click(); await wait(80);
      if (!list.querySelector('.ce-list .ce-event[data-ce-id="e1"]')) out.push('✕ did not bring the event back');
      list.querySelector('[data-ce-opt-done]').click(); await wait(50);
    }
    list.querySelector('.ce-event[data-ce-id="e1"] .ce-check').click(); await window.__settle(200);
    // Cats list = urgency boxes then subjects (2026-11-06): e1 was ticked above → Done box.
    if (!list.querySelector('.ce-urg-done .ce-event[data-ce-id="e1"]')) out.push('Cats list: done event not in the Done urgency box');
    // Search box on the Cal Events line (2026-11-06): filters as you type, Esc clears, fits the header.
    const sb = document.querySelector('[data-ce-search]'), head = sb.closest('.ce-head');
    const fits = () => [...head.children].every(c => c.getBoundingClientRect().right <= head.getBoundingClientRect().right + 1) && sb.offsetWidth >= 34;
    if (!fits()) out.push('search box does not fit the header: ' + JSON.stringify([Math.round(head.getBoundingClientRect().width), [...head.children].map(c => [c.className, Math.round(c.getBoundingClientRect().width), Math.round(c.getBoundingClientRect().right)])]));
    const typeQ = v => { sb.value = v; sb.dispatchEvent(new Event('input', { bubbles: true })); };
    typeQ('sample'); await wait(50);
    if (!list.querySelector('.ce-event[data-ce-id="e1"]')) out.push('search "sample" hid the event');
    typeQ('aws cleanup'); await wait(50);
    if (list.querySelector('.ce-event') || !/No match/.test(list.textContent)) out.push('search "aws cleanup" did not filter');
    sb.focus(); if (!fits()) out.push('search box overflows while typing');
    sb.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await wait(50);
    if (sb.value || !list.querySelector('.ce-event[data-ce-id="e1"]')) out.push('Esc did not clear the search');
    opt.click(); await wait(80); list.querySelector('[data-ce-optbox] input[data-ce-day]').click(); await window.__settle(100);
    if (!list.querySelector('.ce-day')) out.push('switch on did not bring the day calendar back');
    list.querySelector('[data-ce-opt-done]')?.click(); await wait(50);
    return out;
  });
  quad.forEach(x => errs.push('Cal Events: ' + x));
  // Hold-to-zoom on HISTORY went with the History column (2026-12-06): no label left to hold.
  if (await pg.evaluate(() => !!document.querySelector('.today-jump,#histMode'))) errs.push('History header still built');
  // 2026-11-06: hold the BLOCKS word → Blocks zooms and History keeps its height; hold a top-middle tab icon → that tab, zoomed.
  const zm2 = await pg.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms)), out = [];
    const hold = async (el, fx = .5) => { el.scrollIntoView({ block: 'nearest' }); const r = el.getBoundingClientRect(), x = r.left + Math.min(r.width * fx, Math.max(8, r.width / 2)), y = r.top + r.height / 2, hit = document.elementFromPoint(x, y);
      if (hit !== el && !el.contains(hit)) return 'covered by ' + (hit && hit.className);
      const o = { bubbles: true, clientX: x, clientY: y, button: 0 }; hit.dispatchEvent(new PointerEvent('pointerdown', o)); await window.__settle(1300); hit.dispatchEvent(new PointerEvent('pointerup', o)); return ''; };
    const close = async () => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await window.__settle(900); };
    // 2026-11-12 (later): Focus / Thinking at the bottom of the middle column (#blocksScroll); bottom-left = empty Timer.
    const lab = document.querySelector('#blocksScroll .od-pad-head .od-pad-lab'), top = document.querySelector('#todayScroll .od-on > .od-top');
    if (lab && top) { const h0 = top.getBoundingClientRect().height, c = await hold(lab, .1); /* the word "Focus": the split grip sits mid-label on phone */
      if (c) out.push('FOCUS label ' + c); else if (!document.querySelector('.thought-pad.fw-focus-target')) out.push('Focus / Thinking did not zoom');
      else if (Math.abs(top.getBoundingClientRect().height - h0) > 2) out.push('History changed height behind zoomed Focus');
      await close(); } else out.push('no Focus label in the middle column');
    if (document.querySelector('#todayScroll .od-pad-head .od-pad-lab')) out.push('History Timer label still built'); // removed 2026-12-06
    const tab = document.querySelector('#journalPane button[data-ctab="fun"]'), c2 = await hold(tab); // 📊 removed 12/9 → 🌴
    if (c2) out.push('tab icon ' + c2); else if (!document.querySelector('#journalPane.fw-focus-target') || document.getElementById('journalPane').dataset.ctab !== 'fun') out.push('holding 🌴 did not open Fun zoomed');
    await close(); document.querySelector('#journalPane button[data-ctab="notes"]').click(); await window.__settle(100);
    // Urgent: fold it, hold the numbers → it opens + zooms with its rows, no create menu; + button = create menu.
    window.fwRefDrawer && fwRefDrawer.open(); await window.__settle(250); // 4-panel (2026-11-11): Next Steps + Reference live in the drawer
    const uh = document.querySelector('.urg-head'); uh.click(); await window.__settle(100);
    const c3 = await hold(document.querySelector('.urg-head .urg-counts'));
    const up = document.getElementById('urgentPanel');
    if (c3) out.push('Urgent numbers ' + c3); else if (!up.classList.contains('fw-focus-target') || !up.querySelector('.urg-row')) out.push('holding the Urgent numbers did not zoom a filled Urgent');
    if (document.querySelector('.urg-create-menu')) out.push('holding the numbers still opens the create menu');
    await close();
    const ab = document.querySelector('.urg-head-row .urg-add-btn'); if (!ab) out.push('no + button in the Urgent header'); else { ab.click(); await wait(50); if (!document.querySelector('.urg-create-menu')) out.push('+ did not open the create menu'); document.querySelector('.urg-create-menu')?.remove(); }
    // Reference tab icons: hold 📝 → Scratch Pad, zoomed.
    const c4 = await hold(document.querySelector('#referencePane button[data-rtab="scratch"]'));
    if (c4) out.push('📝 ' + c4); else if (!document.querySelector('#referenceScroll.fw-focus-target') || document.getElementById('referencePane').dataset.rtab !== 'scratch') out.push('holding 📝 did not open Scratch Pad zoomed');
    await close(); document.querySelector('#referencePane button[data-rtab="reference"]').click(); await window.__settle(100);
    if (document.querySelector('.fw-focus-target,.fw-focus-spacer')) out.push('zoom did not close cleanly');
    if (window.fwRefDrawer && !fwRefDrawer.isOpen()) out.push('Esc on a zoom also closed the drawer');
    window.fwRefDrawer && fwRefDrawer.close(); await window.__settle(250);
    return out;
  });
  zm2.forEach(x => errs.push('Zoom: ' + x));

  // Block timer MVP (2026-11-05): ▶ on a task starts it + its block, double tap = one tap, tick stops the task,
  // Break / Pause / Resume / correct / Finish, ids saved with the pad, events sent, time from timestamps (lock-proof).
  const tmr = await pg.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const out = [];
    const pad = document.querySelector('#todayScroll .day-row > .plan-pad[data-date="' + localToday() + '"]'); // Blocks hidden in its row (2026-11-12): timer logic still runs
    if (!pad || !window.fwTimer) return ['no Blocks pad or timer'];
    const layer = () => pad.parentElement.querySelector('.tmr-layer');
    const bar = () => pad.parentElement.querySelector('.tmr-bar');
    const chip = t => [...(layer()?.children || [])].find(c => c._line && c._line.textContent.trim() === t);
    const evs = a => fwTimer.events().filter(e => e.act === a);
    const email = [...pad.querySelectorAll('.check-line')].find(l => l.textContent.trim() === 'Email');
    const title = pad.querySelector('[data-title]');
    if (!chip('Next Block') || !chip('Email')) return ['chips missing: ' + [...(layer()?.children || [])].length];
    const off = Math.abs(chip('Email').getBoundingClientRect().top - email.getBoundingClientRect().top);
    if (getComputedStyle(pad).display !== 'none' && off > 20) out.push('Email chip is ' + off + 'px away from its line');
    // Lock-proof: a block started 3 hours ago (e.g. phone locked since) shows 3h, and the forgotten-timer note appears.
    const old = document.createElement('div'); old.setAttribute('data-title', '1'); old.dataset.tmr = 'b-old'; old.innerHTML = '<b>Old block</b>';
    pad.insertBefore(old, pad.firstChild);
    fwTimer.merge([{ op: 'x-old', date: '2000-01-01', at: Date.now() - 3 * 3600e3, act: 'start', blk: 'b-old' }]);
    fwTimer.checkForgot(); const so = fwTimer.replay();
    if (!so.blocks['b-old'] || so.blocks['b-old'].ms < 3 * 3600e3 - 5000) out.push('3h-old start shows ' + JSON.stringify(so.blocks['b-old']));
    if (!/has been running 3h/.test(document.getElementById('status')?.textContent || '')) out.push('no forgotten-timer note');
    fwTimer.merge([{ op: 'x-old2', date: '2000-01-01', at: Date.now(), act: 'finish', blk: 'b-old' }]); old.remove();
    // ▶ buttons sit inside their own cell border (2026-11-05).
    const inside = ['Next Block', 'Email'].map(n => { const c = chip(n); return c.getBoundingClientRect().right <= c._line.getBoundingClientRect().right + 0.5; });
    if (getComputedStyle(pad).display !== 'none' && inside.includes(false)) out.push('▶ outside its cell: ' + inside);
    const go = c => c.querySelector('button').click();
    go(chip('Email')); go(chip('Email')); await window.__settle(150);
    if (evs('istart').length !== 1) out.push('double tap made ' + evs('istart').length + ' starts');
    let s = fwTimer.replay();
    if (!title.dataset.tmr || !email.dataset.tmr) return out.concat('ids not set on the lines');
    if (s.cur !== title.dataset.tmr || s.blocks[s.cur].child !== email.dataset.tmr) out.push('task start did not start its block: ' + JSON.stringify(s.cur));
    if (!/^Block \d/.test(title.textContent.trim())) out.push('Next Block not renamed on start: ' + title.textContent);
    if (![...pad.querySelectorAll('[data-title]')].some(n => /^Next Block/.test(n.textContent.trim()))) out.push('no fresh Next Block after starting');
    await window.__settle(100);
    // Next Block hint (2026-11-05): its empty task shows the placeholder, and it's never saved.
    const ph = pad.querySelector('[data-blkph] > .check-text');
    if (!ph || !/next block/i.test(getComputedStyle(ph, '::before').content)) out.push('Next Block hint missing');
    if (!bar().classList.contains('on') || !bar().classList.contains('run')) out.push('bar not showing the running block');
    email.querySelector('input').click(); await wait(150);
    s = fwTimer.replay();
    if (!evs('istop').length || s.blocks[title.dataset.tmr].child || !s.blocks[title.dataset.tmr].run) out.push('tick did not stop only the task');
    const tap = a => bar().querySelector('[data-tact="' + a + '"]').click();  // fixed sleeps here on purpose: timer events are timestamped (settle would bunch them)
    tap('break'); await wait(700); s = fwTimer.replay();
    if (s.blocks[title.dataset.tmr].child !== 'break') out.push('Break did not start');
    tap('block'); await wait(700); s = fwTimer.replay();
    if (s.blocks[title.dataset.tmr].run || !s.blocks[title.dataset.tmr].paused || s.cur) out.push('Pause did not pause');
    tap('block'); await wait(700); s = fwTimer.replay();
    if (!s.blocks[title.dataset.tmr].run || s.blocks[title.dataset.tmr].child !== 'break') out.push('Resume did not bring back the block + break');
    // Quick Add while running (2026-11-25): ＋ Add → "QA one, QA two" → two tasks in this block, timer untouched.
    { tap('qadd'); await wait(100);
      const qa = bar().nextElementSibling;
      if (!qa || !qa.classList.contains('tmr-qa')) out.push('Quick Add row did not open');
      else { const runs0 = fwTimer.events().length; qa.querySelector('input').value = 'QA one, QA two'; qa.querySelector('[data-qa="here"]').click(); await wait(150);
        const names = [...pad.querySelectorAll('.check-line')].map(l => l.textContent.trim());
        const i1 = names.indexOf('QA one'), i2 = names.indexOf('QA two'), ie = names.indexOf('Email');
        if (i1 < 0 || i2 !== i1 + 1) out.push('Quick Add lines: ' + names.join('|'));
        else if (ie > i1) out.push('Quick Add went above the block\'s tasks');
        if (fwTimer.events().length !== runs0 || !fwTimer.replay().blocks[title.dataset.tmr].run) out.push('Quick Add touched the timer');
        qa.querySelector('[data-qa="x"]').click(); await wait(50);
        [...pad.querySelectorAll('.check-line')].filter(l => /^QA (one|two)$/.test(l.textContent.trim())).forEach(l => l.remove()); } }
    window.prompt = () => '45m';
    bar().querySelector('[data-tact="fix-blk"]').click(); await wait(100); s = fwTimer.replay();
    if (s.blocks[title.dataset.tmr].ms !== 45 * 60e3 || s.blocks[title.dataset.tmr].raw > 60e3) out.push('correction: ' + JSON.stringify(s.blocks[title.dataset.tmr]));
    tap('finish'); await wait(150); s = fwTimer.replay();
    if (s.cur || !s.blocks[title.dataset.tmr].done) out.push('Finish did not stop the block');
    if (!/Today: 45m tracked/.test(bar().textContent)) out.push('day total: ' + bar().textContent);
    if (email.classList.contains('done') !== true) out.push('Finish changed the task');
    // Title menu (2026-11-05): tapping the block title opens Start / Finish / Rename / Remove; Remove deletes the block.
    const tapAt = el => { const r = el.getBoundingClientRect(), o = { bubbles: true, clientX: r.left + 10, clientY: r.top + 5, button: 0 };
      el.dispatchEvent(new PointerEvent('pointerdown', o)); el.dispatchEvent(new MouseEvent('click', o)); };
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    tapAt(title.querySelector('b') || title);
    const menu = document.querySelector('.tmr-menu');
    const labels = menu ? [...menu.querySelectorAll('button')].map(x => x.textContent).join('|') : '';
    if (!/Start|Resume/.test(labels) || !/Rename/.test(labels) || !/Remove block/.test(labels)) out.push('title menu: ' + (labels || 'missing'));
    window.confirm = () => true;
    menu?.querySelector('[data-m="remove"]')?.click(); await window.__settle(100);
    if (title.isConnected || email.isConnected) out.push('Remove block left the block');
    await window.__settle(2500);
    const calls = window.__calls || [];
    const sentOps = calls.filter(c => c[0] === 'saveTimerEvents').flatMap(c => c[1][0].map(e => e.op));
    const mine = fwTimer.events().filter(e => !/^x-old/.test(e.op)).map(e => e.op);
    if (!mine.every(o => sentOps.includes(o))) out.push('events not all sent to the Timer Log');
    const plans = calls.filter(c => c[0] === 'savePlanPad').map(c => String(c[1][1]));
    if (!plans.some(p => p.includes('data-tmr="' + email.dataset.tmr + '"'))) out.push('task id not saved with the Blocks pad');
    if (plans.length && plans[plans.length - 1].includes('Email')) out.push('removed block still in the last save');
    if (plans.some(p => /tmr-chip|tmr-bar/.test(p))) out.push('timer chips leaked into the saved pad');
    if (plans.some(p => /data-blkph/.test(p))) out.push('Next Block hint marker leaked into the saved pad');
    return out;
  });
  tmr.forEach(x => errs.push('Timer: ' + x));
  // Unaccounted time (2026-11-25): gaps between timer runs (20 min+, 8 am – 10 pm); an answer is an 'est' event, not measured time.
  {
    const g = await pg.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), out = [];
      if (!window.fwGaps) return ['no gaps view'];
      const y = new Date(Date.now() - 864e5), T = (h, m) => new Date(y.getFullYear(), y.getMonth(), y.getDate(), h, m).getTime(), D = y.getFullYear() + '-' + String(y.getMonth() + 1).padStart(2, '0') + '-' + String(y.getDate()).padStart(2, '0');
      fwTimer.merge([{ op: 'g1', date: D, at: T(9, 0), act: 'start', blk: 'b-g', name: 'Gap block' }, { op: 'g2', date: D, at: T(10, 0), act: 'pause', blk: 'b-g', name: 'Gap block' },
        { op: 'g3', date: D, at: T(12, 0), act: 'start', blk: 'b-g', name: 'Gap block' }, { op: 'g4', date: D, at: T(13, 0), act: 'finish', blk: 'b-g', name: 'Gap block' }]);
      const d = fwGaps.data(D), keys = d.gaps.map(x => x.key).join(',');
      if (keys !== '08:00-09:00,10:00-12:00,13:00-22:00') out.push('gaps: ' + keys);
      if (d.measured !== 2 * 3600e3) out.push('measured ' + d.measured);
      if (d.gaps[1] && d.gaps[1].guess !== 'Gap block') out.push('guess: ' + (d.gaps[1] && d.gaps[1].guess));
      const ms0 = fwTimer.replay().blocks['b-g'].ms;
      fwGaps.open(D); await wait(50);
      const row = document.querySelector('.gap-view [data-gi="1"]');
      if (!row) out.push('gaps view has no rows');
      else { row.querySelector('input').value = 'Lunch'; row.querySelector('[data-gap="ok"]').click(); await window.__settle(100);
        const e = fwTimer.events().find(x => x.act === 'est' && x.item === '10:00-12:00');
        if (!e || e.name !== 'Lunch' || e.value !== 2 * 3600e3) out.push('estimate not recorded: ' + JSON.stringify(e));
        if (fwTimer.replay().blocks['b-g'].ms !== ms0) out.push('estimate changed measured time');
        if (!/≈ Lunch/.test(document.querySelector('.gap-view').textContent)) out.push('answered gap not shown'); }
      fwGaps.close();
      return out; });
    g.forEach(x => errs.push('Gaps: ' + x));
  }

  // Thoughts pad (2026-11-12): bottom-left free writing, saves to its own column; Blocks sits in the middle column.
  const tho = await pg.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms)), out = [];
    // 2026-11-12 (later): the same pad is now Focus / Thinking, docked bottom-middle; bottom-left = empty Timer slot.
    const bs = document.getElementById('blocksScroll');
    const tp = bs && bs.querySelector(':scope > .thought-pad[data-date="' + localToday() + '"]');
    if (!tp) return ['no Focus / Thinking pad in the middle column'];
    if (getComputedStyle(tp).display === 'none' || getComputedStyle(bs).display === 'none') out.push('Focus / Thinking hidden');
    // 2026-12-06: History column + its Timer slot removed; the pane stays only as the hidden day-data host.
    if (document.querySelector('#todayScroll .timer-slot')) out.push('Timer slot still built');
    if (getComputedStyle(document.getElementById('todayPane')).display !== 'none') out.push('History column still showing');
    const pp = document.querySelector('#todayScroll .od-on > .plan-pad');
    if (pp && getComputedStyle(pp).display !== 'none') out.push('Blocks still showing');
    { // 12/6: an idle pad stays still (a 180 ms class-rewrite loop broke Gboard voice typing)
      let n = 0; const mo = new MutationObserver(ms => { n += ms.length; }); mo.observe(tp, { subtree: true, attributes: true, childList: true, characterData: true });
      await window.__settle(1000); mo.disconnect(); if (n) out.push('Focus / Thinking pad keeps changing while idle (' + n + ' changes / s)'); }
    tp.focus(); tp.innerHTML = 'free thought, no rules'; tp.dispatchEvent(new Event('input', { bubbles: true }));
    await window.__settle(1500);
    // 2026-11-13: Focus / Thinking is a full editor — tasks get checkboxes + cards, and a tick saves.
    if (!tp.classList.contains('editor')) out.push('Focus / Thinking is not a full editor');
    const saves = (window.__calls || []).filter(c => c[0] === 'saveThoughtPad');
    if (!saves.some(c => String(c[1][1]).includes('free thought'))) out.push('Thoughts did not save');
    if ((window.__calls || []).filter(c => c[0] === 'savePlanPad').some(c => String(c[1][1]).includes('free thought'))) out.push('Thoughts text leaked into Blocks');
    return out;
  });
  tho.forEach(x => errs.push('Thoughts: ' + x));
  if (view.hasTouch) { // 12/16: the keyboard's mic (a short voice bar = the visible area grows back) keeps the cursor; a closed keyboard is let go on the next touch
    await pg.evaluate(() => { const tp = document.querySelector('.thought-pad'); tp.focus(); });
    await pg.setViewportSize({ width: view.width, height: view.height - 350 }); await settle(150);
    await pg.setViewportSize({ width: view.width, height: view.height - 40 }); await settle(150);
    if (!await pg.evaluate(() => document.activeElement && document.activeElement.classList.contains('thought-pad'))) errs.push('Voice typing: the keyboard mic (short voice bar) dropped the Focus pad cursor');
    await pg.touchscreen.tap(5, 5); await settle(100);
    if (await pg.evaluate(() => document.activeElement && document.activeElement.classList.contains('thought-pad'))) errs.push('Voice typing: after the keyboard closed, the next touch did not let the pad go');
    await pg.setViewportSize({ width: view.width, height: view.height }); await settle(150); }
  const before = await pg.evaluate(() => window.fwTimer.events().length);
  await pg.reload(); await settle(800);
  const after = await pg.evaluate(() => window.fwTimer && window.fwTimer.events().length);
  if (after !== before) errs.push('Timer: events lost on reload (' + before + ' → ' + after + ')');
  // Last on purpose: it changes the column widths the earlier checks measure against.
  // No column sliding (2026-11-21 UI batch, Julius: "remove column drag bars, no sliding"). Replaces the 2026-11-06 Tuck
  // drag test: dragging a column line must not change the column widths.
  const tk = [];
  await pg.evaluate(() => { document.activeElement && document.activeElement.blur && document.activeElement.blur(); localStorage.setItem('fw.halves', '0'); dispatchEvent(new Event('resize')); });
  await settle(200);
  const hp = await pg.evaluate(() => { const hs = [...document.querySelectorAll('.column-resizer')].filter(h => h.offsetParent); if (!hs.length) return null; const r = hs[hs.length - 1].getBoundingClientRect(); return [r.left + r.width / 2, r.top + 30, innerWidth]; });
  if (hp) {
    const widths = () => pg.evaluate(() => [...document.querySelectorAll('#workspace > .pane')].map(p => Math.round(p.getBoundingClientRect().width)).join(','));
    const w0 = await widths();
    await pg.mouse.move(hp[0], hp[1]); await pg.mouse.down(); await pg.mouse.move(hp[0] + 60, hp[1], { steps: 3 }); await pg.mouse.move(hp[2] - 1, hp[1], { steps: 4 }); await pg.mouse.up();
    await settle(150);
    const w1 = await widths();
    if (w0 !== w1) tk.push('dragging a column line still resized the columns: ' + w0 + ' → ' + w1);
    const grip = await pg.evaluate(() => [...document.querySelectorAll('.column-resizer,#mobileSplitResizer[data-dir="col"]')].some(h => h.offsetParent && getComputedStyle(h, '::after').display !== 'none'));
    if (grip) tk.push('a column drag grip is still showing');
  }
  tk.forEach(x => errs.push('Columns: ' + x));
  // Reference deltas must preserve editor nodes and defer authoritative removals during local work.
  await settle(1000);
  const refSync = await pg.evaluate(async () => {
    const failures = [], check = (ok,msg) => { if(!ok) failures.push(msg); };
    window.fwRefDrawer && fwRefDrawer.open(); await new Promise(r => setTimeout(r, 250));
    document.querySelector('#referencePane button[data-rtab="reference"]')?.click();
    document.activeElement?.blur?.();
    const item = (id,content) => ({id,parentId:'',type:'item',title:id,sort:id==='a'?1:2,expanded:true,content,ch:'h-'+id});
    state.reference = [item('a','<h2>Parent</h2>'),item('b','<h2>Child</h2>')];
    state.reference.forEach(refBase); state.refManifestHash = 'old'; renderReference();
    const node = id => document.querySelector('#referenceTree .ref-cell-wrapper[data-id="'+id+'"]');
    const a = node('a'), b = node('b');
    const metadata = (id,parentId='',expanded=true) => ({id,parentId,type:'item',title:id,sort:id==='a'?1:2,expanded});
    fwApplyReferenceSync({ref:{a:{content:'<h2>Renamed parent</h2>',ch:'h-new'},c:{content:'<h2>New card</h2>',ch:'h-c'}},
      refManifest:{hash:'added',items:[metadata('a','',false),metadata('b','a'),metadata('c')]}});
    check(node('a')===a && node('b')===b,'existing editor nodes replaced');
    check(node('b')?.parentElement===a.querySelector(':scope > .ref-children'),'remote nesting not applied');
    check(!!node('c') && a.classList.contains('ref-collapsed'),'new card or collapse missing');
    check(a.querySelector('.ref-cell').textContent.includes('Renamed parent'),'remote title/body missing');
    // 12/8: same manifest order again → cards stay where they are (no re-append), still correct.
    { const k0 = window.__fwRefKept || 0, mo = []; const ob = new MutationObserver(l => l.forEach(x => mo.push(...x.removedNodes))); ob.observe(document.getElementById('referenceTree'), {childList: true, subtree: true});
      state.refManifestHash = 'x'; fwApplyReferenceSync({ref:{}, refManifest:{hash:'added2', items:[metadata('a','',false),metadata('b','a'),metadata('c')]}});
      ob.disconnect(); check((window.__fwRefKept || 0) > k0, 'unchanged order still re-appended cards');
      check(!mo.some(n => n.classList && n.classList.contains('ref-cell-wrapper')), 'unchanged order moved a card');
      check(node('b')?.parentElement===a.querySelector(':scope > .ref-children') && !!node('c'), 'unchanged order lost nesting'); }
    // Parent deletion with a surviving, reparented child must not discard the child's DOM node.
    fwApplyReferenceSync({ref:{},refManifest:{hash:'removed',items:[metadata('b')]}});
    check(!node('a') && !node('c') && node('b')===b && b.parentElement.id==='referenceTree','delete/reparent lost a surviving editor');
    const ed = b.querySelector(':scope > .ref-cell'); ed.focus();
    const remove = {ref:{},refManifest:{hash:'empty',items:[]}};
    fwApplyReferenceSync(remove);
    check(node('b')===b && state.refManifestHash==='removed','focused edit was removed or acknowledged');
    ed.blur();
    state.reference[0]._timer = 123;
    fwApplyReferenceSync(remove);
    check(node('b')===b,'pending save was removed');
    state.reference[0]._timer = 0;
    state.reference[0]._refDeleted = true;
    fwApplyReferenceSync(remove);
    check(node('b')===b && fwUnsaved(),'deleted local draft was discarded or reload guard disabled');
    delete state.reference[0]._refDeleted;
    // A response captured before a local mutation must not remove a newly added card.
    // a background sync still in flight makes fwSync() return early (flake 12/10 under load): let it finish first (≤ 3 s)
    for (let k = 0; k < 100 && typeof fwSyncBusy !== 'undefined' && fwSyncBusy; k++) await new Promise(r => setTimeout(r, 30));
    const original = google.script.run; let complete;
    google.script.run = {withSuccessHandler(fn){complete=fn;return this;},withFailureHandler(){return this;},getSyncState(){}};
    try { fwSync(false); fwRefEpoch++; complete(remove); }
    finally { google.script.run = original; }
    check(node('b')===b && state.refManifestHash==='removed','late response overwrote a newer local action');
    fwRefStructureStart(); fwApplyReferenceSync(remove);
    check(node('b')===b,'in-flight structural write was removed'); fwRefStructureEnd();
    fwApplyReferenceSync(remove);
    check(state.reference.length===0 && !node('b') && !!document.querySelector('#referenceTree .empty'),'empty authoritative manifest not applied');
    check(state.refManifestHash==='empty','applied manifest was not acknowledged');
    const context = fwSpeedContext({rpcMs:12,applyMs:3});
    check(context.pageBuild==='smoke' && context.w===innerWidth && context.rpcMs===12,'timing page/build context missing');
    return failures;
  });
  refSync.forEach(x => errs.push('Reference sync: ' + x));
  // Links in text (2026-12-27, Julius: "insert hyperlinks into text, or make it clickable… everywhere"; docs/notes "Clickable links").
  {
    const L = (c, m) => { if (!c) errs.push('Links: ' + m); };
    await pg.evaluate(() => { window.__opened = []; HTMLAnchorElement.prototype.click = function(){ window.__opened.push(this.href); };
      document.querySelectorAll('dialog[open]').forEach(d => d.close());
      const u = (t) => fwLinks.find(t).map(x => x.url).join(' '); window.__u = u;
      if (document.body.classList.contains('rd-open')) fwRefDrawer.close();
      document.querySelector('[data-ctab="focus"]').click(); });
    await settle(500);
    const pure = await pg.evaluate(() => [
      ['see https://a.com/x?y=1, then', 'https://a.com/x?y=1'], ['(www.b.org/p_(q))', 'https://www.b.org/p_(q)'], ['go to site.com/page.', 'https://site.com/page'],
      ['mail me@site.com', ''], ['ASP.NET and e.g. done.now', ''], ['Site.com', 'https://site.com/'], ['a.com b.org', 'https://a.com/ https://b.org/'], ['javascript:alert(1)//a', '']
    ].filter(([t, w]) => __u(t) !== w).map(([t]) => t + ' → ' + __u(t)).concat(fwLinks.clean('javascript:alert(1)') ? ['javascript: allowed'] : []));
    L(!pure.length, 'address rules: ' + pure.join(' | '));
    await pg.evaluate(() => { const e = document.querySelector('#kimScroll .kim-editor'); captureBeforeEdit(e);
      e.insertAdjacentHTML('afterbegin', '<div class="check-line" data-level="0"><input type="checkbox"><span class="check-text">lk1 see example.com/page now</span></div><div class="check-line" data-level="0"><input type="checkbox"><span class="check-text">lk2 read the <b>big</b> manual</span></div>');
      if (window.refreshCards) refreshCards(e); e.closest('.scroll').scrollTop = 0; document.activeElement.blur(); });
    await settle(400);
    const at = (sel, words) => pg.evaluate(([sel, words]) => { const root = [...document.querySelectorAll(sel)].find(n => n.textContent.includes(words) && n.offsetParent); if (!root) return null;
      const w = document.createTreeWalker(root, 4); for (let n; (n = w.nextNode());) { const i = n.data.indexOf(words); if (i < 0) continue; const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + words.length); const b = r.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; } return null; }, [sel, words]);
    const press = async p => { if (view.hasTouch) await pg.touchscreen.tap(p.x, p.y); else await pg.mouse.click(p.x, p.y); await settle(300); };
    const opened = () => pg.evaluate(() => window.__opened.splice(0).join(' '));
    const K = '#kimScroll .kim-editor';
    let p = await at(K, 'example.com/page');
    if (!p) L(false, 'typed address not on screen');
    else {
      const htmlOf = () => pg.evaluate(() => cardCleanHtml(document.querySelector('#kimScroll .kim-editor')));
      const h0 = await htmlOf(); await press(p);
      L(await opened() === 'https://example.com/page', 'tap on a typed address did not open it');
      L(await htmlOf() === h0 && !/<a /.test(h0), 'the saved text changed');
      L(await pg.evaluate(() => document.querySelector('#kimScroll .kim-editor').isContentEditable), 'cell stuck non-editable after a link tap');
      if (view.hasTouch) L(await pg.evaluate(() => !document.activeElement.closest('.kim-editor')), 'link tap opened the keyboard');
      p = await at(K, 'lk1 see'); await press(p); L(!(await opened()), 'tap beside the address opened it');
    }
    // 🔗 Link on picked words, edit, remove, undo.
    const pick = words => pg.evaluate(words => { const e = document.querySelector('#kimScroll .kim-editor'); e.focus(); const l = [...e.querySelectorAll('.check-text')].find(n => n.textContent.includes('lk2')), f = l.textContent.indexOf(words), r = document.createRange();
      const w = document.createTreeWalker(l, 4); let pos = 0, on = false; for (let n; (n = w.nextNode()); pos += n.data.length) { if (!on && f < pos + n.data.length) { r.setStart(n, f - pos); on = true; } if (f + words.length <= pos + n.data.length) { r.setEnd(n, f + words.length - pos); break; } }
      getSelection().removeAllRanges(); getSelection().addRange(r); rememberSelection(e); showContextMenu(e, 60, 60, false); document.querySelector('#contextMenu [data-ctx="link"]').click(); }, words);
    const lk2 = () => pg.evaluate(() => { const l = [...document.querySelectorAll('#kimScroll .kim-editor .check-text')].find(n => n.textContent.includes('lk2')); return l ? l.innerHTML : ''; });
    await pick('big manual'); await settle(200);
    L(await pg.evaluate(() => document.querySelector('.fw-lk-dlg [name=w]')?.value) === 'big manual', 'link box did not take the picked words');
    await pg.keyboard.type('nope'); await pg.keyboard.press('Enter'); L(await pg.evaluate(() => { const e = document.querySelector('.fw-lk-err'); return !!e && !e.hidden; }), 'a bad address was accepted');
    await pg.fill('.fw-lk-dlg [name=u]', 'docs.example.org/m'); await pg.keyboard.press('Enter'); await settle(300);
    let h = await lk2(); L(/lk2 read the <a href="https:\/\/docs\.example\.org\/m"[^>]*><b>big<\/b> manual<\/a>/.test(h), 'link not put on the words: ' + h);
    p = await at(K, 'manual'); if (p) await press(p); L(await opened() === 'https://docs.example.org/m', 'tap on linked words did not open the link');
    L(await pg.evaluate(() => (window.__calls || []).length > 0 && /docs\.example\.org/.test(cardCleanHtml(document.querySelector('#kimScroll .kim-editor')))), 'link not in the saved text');
    await pick('manual'); await settle(200); await pg.fill('.fw-lk-dlg [name=w]', 'manual v2'); await pg.keyboard.press('Enter'); await settle(300);
    h = await lk2(); L(/<a href="https:\/\/docs\.example\.org\/m"[^>]*>manual v2<\/a>/.test(h), 'editing the words failed: ' + h);
    await pick('manual'); await settle(200); await pg.click('.fw-lk-dlg [data-lk=off]'); await settle(300);
    h = await lk2(); L(!/<a /.test(h) && /manual v2/.test(h), 'Remove link failed: ' + h);
    // Paste an address over picked words.
    await pick('manual'); await settle(200); await pg.click('.fw-lk-dlg [data-lk=no]');
    await pg.evaluate(() => { const d = new DataTransfer(); d.setData('text/plain', 'https://p.example.com/z'); document.querySelector('#kimScroll .kim-editor').dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: d })); });
    await settle(300); h = await lk2(); L(/<a href="https:\/\/p\.example\.com\/z"[^>]*>manual<\/a>/.test(h), 'paste over words: ' + h);
    // Enter after a link: the next task is plain.
    await pg.evaluate(() => { const e = document.querySelector('#kimScroll .kim-editor'), l = [...e.querySelectorAll('.check-text')].find(n => n.textContent.includes('lk2')); e.focus(); const r = document.createRange(); r.selectNodeContents(l); r.collapse(false); getSelection().removeAllRanges(); getSelection().addRange(r); });
    await pg.keyboard.press('Enter'); await pg.keyboard.type('lk3'); await settle(300);
    L(await pg.evaluate(() => { const l = [...document.querySelectorAll('#kimScroll .kim-editor .check-text')].find(n => n.textContent.trim() === 'lk3'); return l && !l.querySelector('a'); }), 'text after a link is still a link');
    // Plain text box: ↗ button.
    await pg.evaluate(() => { const t = document.createElement('textarea'); t.id = 'lkT'; t.style.cssText = 'position:fixed;left:20px;top:200px;z-index:99999'; t.value = 'watch www.vid.com/1'; document.body.appendChild(t); t.focus(); });
    await settle(100); const pb = await pg.evaluate(() => { const b = document.querySelector('.fw-lk-pill button'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.x + 9, y: r.y + 9 }; });
    if (pb) await press(pb); L(await opened() === 'https://www.vid.com/1', 'plain text box: ↗ button missing or dead');
    if (process.env.LKSHOT) { await pg.evaluate(() => { document.getElementById('lkT').blur(); document.getElementById('lkT').remove(); }); await pg.screenshot({ path: process.env.LKSHOT + '-' + name + '.png' }); await pick('manual'); await settle(200); await pg.screenshot({ path: process.env.LKSHOT + '-dlg-' + name + '.png' }); await pg.click('.fw-lk-dlg [data-lk=no]'); }
    // Next Steps row: the link goes on the task itself.
    const rowBad = await pg.evaluate(async () => { document.activeElement.blur(); await window.__settle(200); renderUrgent();
      const tx = [...document.querySelectorAll('#urgentPanel .urg-text')].find(x => { const s = dueSource(x); return s && s.text && s.text.textContent.trim(); }); if (!tx) return 'no row';
      const src = dueSource(tx), was = src.text.innerHTML, find = () => [...document.querySelectorAll('#urgentPanel .urg-text')].find(x => x.querySelector('a[href="https://row.example.com/"]'));
      fwLinks.edit(tx, null); const d = document.querySelector('.fw-lk-dlg'); if (!d) return 'no link box'; d.querySelector('[name=u]').value = 'row.example.com'; d.querySelector('form').requestSubmit(); await window.__settle(300);
      const out = !src.text.querySelector('a[href="https://row.example.com/"]') ? 'task has no link: ' + src.text.innerHTML : !find() ? 'row does not show the link' : '';
      src.text.innerHTML = was; finishEditorEdit(src.ed); renderUrgent(); return out; });
    L(!rowBad, 'Next Steps: ' + rowBad);
    await pg.evaluate(() => { document.getElementById('lkT')?.remove(); const e = document.querySelector('#kimScroll .kim-editor'); captureBeforeEdit(e); [...e.children].filter(n => /lk[123]/.test(n.textContent)).forEach(n => n.remove()); finishEditorEdit(e); });
  }
  // Hold an item's text and drag (2026-12-28, Julius: "I should be able to hold a cell to drag it… rearrange… the items within a track"):
  // Tracks + Focus, real touches / mouse. The item keeps its indent, tracks never join, a quick move is not a drag. Last in the suite: its saves let the stub's empty getKim reply clear Tracks.
  {
    const cdp = view.hasTouch ? await mainCtx.newCDPSession(pg) : null;
    const T = (type, x, y) => cdp ? cdp.send('Input.dispatchTouchEvent', { type: { down: 'touchStart', move: 'touchMove', up: 'touchEnd' }[type], touchPoints: type === 'up' ? [] : [{ x, y }] })
      : type === 'down' ? pg.mouse.move(x, y).then(() => pg.mouse.down()) : type === 'move' ? pg.mouse.move(x, y) : pg.mouse.up();
    const keep = await pg.evaluate(async () => { document.querySelector('[data-ctab="focus"]').click(); await window.__settle(400);
      window.__hdF = [...document.querySelectorAll('.thought-editor')].find(e => e.offsetParent && e.isContentEditable); window.__hdK = document.querySelector('#kimScroll .kim-editor');
      window.__hdKeep = [window.__hdK.innerHTML, window.__hdF && window.__hdF.innerHTML]; return !!window.__hdF; });
    if (!keep) errs.push('hold-drag: no Focus pad on screen');
    const task = (t, l) => '<div class="check-line" data-level="' + l + '"' + (l ? ' style="margin-left: 24px;"' : '') + '><input type="checkbox"><span class="check-text">' + t + '</span></div>', gap = '<div><br></div>';
    const kim = '<div data-tl="1">HD one</div>' + task('HD a', 1) + task('HD b', 1) + task('HD c', 1) + gap + '<div data-tl="1">HD two</div>' + task('HD d', 1);
    const drag = async (w, html, from, to, below, ms = 700) => {
      const p = await pg.evaluate(async ([w, html, from, to, below]) => { const ed = w === 'kim' ? window.__hdK : window.__hdF; document.activeElement.blur(); getSelection().removeAllRanges();
        ed.innerHTML = html; refreshCards(ed); await window.__settle(200); ed.firstElementChild.scrollIntoView({ block: 'nearest' }); await window.__settle(100);
        const f = t => [...ed.children].find(n => n.textContent.trim() === t), r = (f(from).querySelector('.check-text') || f(from)).getBoundingClientRect(), q = f(to).getBoundingClientRect();
        return { x: r.left + Math.min(r.width / 2, 20), y: r.top + r.height / 2, ty: below ? q.bottom - 2 : q.top + 2 }; }, [w, html, from, to, below]);
      await T('down', p.x, p.y); await pg.waitForTimeout(ms);
      for (let i = 1; i <= 8; i++) { await T('move', p.x + (i % 3) * 4, p.y + (p.ty - p.y) * i / 8); await pg.waitForTimeout(20); }
      await T('up', p.x, p.ty); await settle(700);
      return pg.evaluate(w => { getSelection().removeAllRanges(); if (typeof hideContextMenu === 'function') hideContextMenu();
        return [...(w === 'kim' ? window.__hdK : window.__hdF).children].filter(n => !n.hasAttribute('data-render-kd')).map(n => n.textContent.trim() ? n.textContent.trim().replace('HD ', '') + (n.dataset.level || 0) : '_').join('|'); }, w); };
    const is = (name, got, want) => { if (got !== want) errs.push('hold-drag, ' + name + ': ' + got + ' (want ' + want + ')'); };
    is('Tracks item up', await drag('kim', kim, 'HD c', 'HD a', false), 'one0|c1|a1|b1|_|two0|d1');
    is('Tracks item onto the next title stays above the break', await drag('kim', kim, 'HD a', 'HD two', false), 'one0|b1|c1|a1|_|two0|d1');
    is('Tracks item above the first title lands under it', await drag('kim', kim, 'HD b', 'HD one', false), 'one0|b1|a1|c1|_|two0|d1');
    is('Tracks quick move', await drag('kim', kim, 'HD c', 'HD a', false, 40), 'one0|a1|b1|c1|_|two0|d1');
    if (keep) { const foc = task('HD f', 0) + task('HD g', 0) + '<div>HD plain</div>';
      is('Focus task up', await drag('foc', foc, 'HD g', 'HD f', false), 'g0|f0|plain0');
      is('Focus line with no checkbox', await drag('foc', foc, 'HD plain', 'HD f', false), 'plain0|f0|g0'); }
    if (cdp) { // held still: the word is picked and the format menu acts on it; on the line with the caret the phone's own hold stays
      const p = await pg.evaluate(async kim => { const ed = window.__hdK; ed.innerHTML = kim; refreshCards(ed); await window.__settle(200); const r = [...ed.children][1].querySelector('.check-text').getBoundingClientRect(); return { x: r.left + 4, y: r.top + r.height / 2 }; }, kim);
      await T('down', p.x, p.y); await pg.waitForTimeout(700); await T('up', p.x, p.y); await pg.waitForTimeout(600);
      const s = await pg.evaluate(() => { const o = String(getSelection()) + ',' + !document.getElementById('contextMenu').hidden; hideContextMenu(); getSelection().removeAllRanges(); return o; });
      is('Tracks text held still', s, 'HD,true'); }
    await pg.evaluate(async () => { document.activeElement.blur(); [window.__hdK, window.__hdF].forEach((ed, i) => { if (!ed) return; ed.innerHTML = window.__hdKeep[i]; finishEditorEdit(ed); refreshCards(ed); });
      document.querySelector('[data-ctab="notes"]').click(); await window.__settle(200); });
  }
  // Copy / cut / paste whole items in Tracks (2026-12-28, Julius: cut left the empty cells, a paste came in as one cell with other margins). Real keys.
  {
    await pg.evaluate(async () => { document.querySelector('[data-ctab="focus"]').click(); await window.__settle(300); });
    const task = (t, l, a = '') => '<div class="check-line" data-level="' + l + '"' + a + (l ? ' style="margin-left: 24px;"' : '') + '><input type="checkbox"><span class="check-text">' + t + '</span></div>', gap = '<div><br></div>';
    const html = '<div data-tl="1" data-tbc="#43a047">CP one</div>' + task('a1', 0, ' data-tid="cp-t1"') + task('a2', 0) + task('a2s', 1) + task('a3', 0) + gap + '<div data-tl="1">CP two</div>' + task('b1', 0) + task('b2', 1) + task('b3', 0);
    const put = () => pg.evaluate(async h => { const ed = window.__cpK = document.querySelector('#kimScroll .kim-editor'); ed.innerHTML = h; refreshCards(ed); await window.__settle(150);
      window.__cpSel = (a, ao, z, zo) => { const p = (t, o) => { const f = [...ed.querySelectorAll('.check-text,[data-tl]')].find(x => x.textContent.trim() === t).firstChild; return [f, o < 0 ? f.length : o]; };
        ed.focus(); const r = document.createRange(); r.setStart(...p(a, ao)); r.setEnd(...p(z, zo)); getSelection().removeAllRanges(); getSelection().addRange(r); }; }, html);
    const sel = (...a) => pg.evaluate(a => window.__cpSel(...a), a), key = k => pg.keyboard.press(k.length === 1 ? 'Control+' + k : k);
    const shape = async () => { await settle(300); return pg.evaluate(() => [...window.__cpK.children].filter(n => !n.hasAttribute('data-render-kd')).map(n => !n.textContent.trim() && !n.querySelector('input') ? '_' : (n.tagName === 'DIV' ? '' : n.tagName + ':') + (n.getAttribute('data-tl') ? '#' : n.querySelector(':scope > input') ? '' : '~') + n.textContent.trim().replace('CP ', '') + (n.dataset.level || 0)).join('|')); };
    const is = async (name, want) => { const got = await shape(); if (got !== want) errs.push('Tracks clipboard, ' + name + ': ' + got + ' (want ' + want + ')'); };
    const A = '#one0|a10|a20|a2s1|a30', B2 = '#two0|b10|b21|b30';
    await put(); await sel('a1', 0, 'a2s', -1); await key('c'); await sel('b3', -1, 'b3', -1); await key('v'); await is('copy 3 items', A + '|_|' + B2 + '|a10|a20|a2s1');
    // Same left edge, height and font as the lines that were there; nothing of the copy's own look is saved.
    { const bad = await pg.evaluate(() => { const L = t => [...window.__cpK.children].filter(n => n.textContent.trim() === t), m = n => { const r = n.getBoundingClientRect(), x = n.querySelector('.check-text'), c = getComputedStyle(x); return [Math.round(r.left), Math.round(r.height), Math.round(x.getBoundingClientRect().left), c.fontSize, c.color, c.fontFamily].join(); };
        return ['a1', 'a2s'].filter(t => m(L(t)[0]) !== m(L(t)[1])).map(t => t + ' ' + m(L(t)[0]) + ' / ' + m(L(t)[1])).join('; ') + (/font-|letter-spacing|white-space/.test(window.__cpK.innerHTML) ? ' font styles saved' : ''); }); if (bad) errs.push('Tracks clipboard, look: ' + bad); }
    await put(); await sel('a1', 0, 'a2s', -1); await key('x'); await is('cut leaves no empty cells', '#one0|a30|_|' + B2);
    await sel('b2', -1, 'b2', -1); await key('v'); await is('paste at a subtask', '#one0|a30|_|#two0|b10|b21|a11|a21|a2s2|b30');
    if (await pg.evaluate(() => window.__cpK.querySelectorAll('[data-tid="cp-t1"]').length) !== 1) errs.push('Tracks clipboard: cut + paste lost the calendar link');
    await key('z'); await key('z'); await is('Undo twice', A + '|_|' + B2);
    await put(); await sel('a2s', 0, 'a2s', -1); await key('x'); await sel('b3', -1, 'b3', -1); await key('v'); await is('cut + paste one item', '#one0|a10|a20|a30|_|' + B2 + '|a2s0');
    await put(); await sel('a1', 0, 'a2s', -1); await key('Backspace'); await is('Backspace over items', '#one0|a30|_|' + B2);
    await put(); await sel('CP one', 0, 'a3', -1); await key('c'); await sel('b1', -1, 'b1', -1); await key('v'); await is('a whole track goes after this one', A + '|_|' + B2 + '|_|' + A);
    await put(); await sel('a2', 0, 'a2', 1); await key('c'); await sel('b1', -1, 'b1', -1); await key('v'); await is('a word stays a word', A + '|_|#two0|b1a0|b21|b30');
    const paste = d => pg.evaluate(d => { const c = new DataTransfer(); Object.entries(d).forEach(([k, v]) => c.setData(k, v)); window.__cpK.dispatchEvent(new ClipboardEvent('paste', { clipboardData: c, bubbles: true, cancelable: true })); }, d);
    await put(); await sel('b3', -1, 'b3', -1); await paste({ 'text/plain': 'p1\n\n- p2\n    - p3\n' }); await is('plain lines', A + '|_|' + B2 + '|p10|p20|p31');
    await put(); await sel('b3', -1, 'b3', -1); await paste({ 'text/plain': 'x', 'text/html': '<div style="font-size:30px;margin:20px"><p>p1</p><p>&nbsp;</p><ul><li>p2<ul><li>p3</li></ul></li></ul></div>' }); await is('web page', A + '|_|' + B2 + '|p10|p20|p31');
    if (await pg.evaluate(() => /font-size|20px/.test(window.__cpK.innerHTML))) errs.push('Tracks clipboard: a web page kept its sizes');
  }
  if (errs.length) { fails += errs.length; console.error('✗ ' + name + ':\n  ' + errs.join('\n  ')); }
  else console.log('✓ ' + name + ': loads with no page errors');
}
return fails;
}
