// Smoke suite 'calendar' (moved verbatim out of tools/smoke.mjs 2026-12-06, D3). Run: SMOKE_ONLY=calendar node tools/smoke.mjs
import { readIndexHtml } from '../index-html.mjs';
export default async function (H) {
const { fs, os, path, require, chromium, laDate, today, yday, line, focus, data, imported, stub, html, out, only, b } = H;
let fails = 0;
// 📅 Calendar panel, phase 1 (2026-11-08): read-only FullCalendar slide-out. FullCalendar + luxon come from jsDelivr in
// the app; here they're served from a local npm copy (FC_DIR, or installed once into the temp dir) so the test runs
// offline. The device is set to New York on purpose: times must still show in America/Los_Angeles.
{
  const { execSync } = await import('child_process');
  let fcDir = process.env.FC_DIR || path.join(os.tmpdir(), 'fc-smoke', 'node_modules');
  const need = ['fullcalendar/index.global.min.js', '@fullcalendar/luxon3/index.global.min.js', 'luxon/build/global/luxon.min.js'];
  if (!need.every(f => fs.existsSync(path.join(fcDir, f)))) {
    try {
      const d = path.join(os.tmpdir(), 'fc-smoke'); fs.mkdirSync(d, { recursive: true });
      execSync('npm i --silent --no-audit --no-fund --prefix "' + d + '" fullcalendar@6.1.15 @fullcalendar/luxon3@6.1.15 luxon@3.4.4', { stdio: 'ignore' });
      fcDir = path.join(d, 'node_modules');
    } catch (e) { /* falls through to the skip below */ }
  }
  if (!need.every(f => fs.existsSync(path.join(fcDir, f)))) console.log('… calendar panel: skipped (FullCalendar not installable offline)');
  else {
    // Fake main + Events calendars in the page (phase 2): events are seeded per day the first time a range asks for
    // it, then create / update / delete change them like Code.gs does (opId guard, repeating + Events read-only).
    // Switches: __calFail (reads fail), __calEmpty (reads return nothing), __calFailWrite (writes fail),
    // __calLoseReply (write succeeds on the "server" but the reply is lost, like a dropped connection).
    const calStub = `<script>window.__calls=[];window.__cal={ev:{},seeded:{},ops:{},n:0};
    window.__calSrv=function(m,a){if(m==='getFocus')return window.__focus;if(!window.luxon)return undefined;const S=window.__cal,L=luxon.DateTime,Z='America/Los_Angeles',iso=x=>L.fromISO(x,{zone:Z}).toISO({suppressMilliseconds:true});
      const put=e=>{e.id=e.eventId+'|'+e.startMs;S.ev[e.eventId]=e;return e;},ms=(x,ad)=>L.fromISO(x,{zone:Z}).toMillis();
      if(m==='getCalendarRange'){
        for(let d=a[0];d<a[1];d=L.fromISO(d).plus({days:1}).toISODate()){ if(S.seeded[d])continue; S.seeded[d]=1;
          const t=(h,mi)=>iso(d+'T'+h+':'+mi),nx=L.fromISO(d).plus({days:1}).toISODate();
          put({eventId:'a-'+d,title:'All-day A',allDay:true,start:d,end:nx,startMs:ms(d),color:'#3f51b5',colorId:'9',cal:'Main',calId:'main',editable:true});
          put({eventId:'b-'+d,title:'Dentist',allDay:false,start:t('09','00'),end:t('10','00'),startMs:ms(t('09','00')),color:'#d50000',colorId:'11',cal:'Main',calId:'main',location:'Main St',desc:'Bring the insurance card\\nhttps://example.com/form',editable:true});
          put({eventId:'c-'+d,title:'Old chore',allDay:false,start:t('13','00'),end:t('13','30'),startMs:ms(t('13','00')),color:'#616161',colorId:'8',done:true,cal:'Main',calId:'main',editable:true});
          put({eventId:'r-'+d,title:'Standup',allDay:false,start:t('15','00'),end:t('15','15'),startMs:ms(t('15','00')),color:'#039be5',colorId:'',cal:'Main',calId:'main',recurring:true,editable:false});
          // Back-to-back pair (2026-11-21, job N), two days out so today's checks don't change: Meditate 11:50 pm – 1 am
          // (crosses midnight) then Sleep 1 – 7:45 am, same color like Julius's real pair.
          if(d===L.now().setZone(Z).plus({days:2}).toISODate()){
          put({eventId:'mz-'+d,title:'Meditate',allDay:false,start:t('23','50'),end:iso(nx+'T01:00'),startMs:ms(t('23','50')),color:'#8e24aa',colorId:'3',cal:'Main',calId:'main',editable:true});
          put({eventId:'sl-'+nx,title:'Sleep',allDay:false,start:iso(nx+'T01:00'),end:iso(nx+'T07:45'),startMs:ms(nx+'T01:00'),color:'#8e24aa',colorId:'3',cal:'Main',calId:'main',editable:true});
          // A real overlap (Walk 3 – 4 am, inside Sleep) and a 10-minute event touching Sleep's end (Pills 7:45 – 7:55).
          put({eventId:'wk-'+nx,title:'Walk',allDay:false,start:iso(nx+'T03:00'),end:iso(nx+'T04:00'),startMs:ms(nx+'T03:00'),color:'#33b679',colorId:'2',cal:'Main',calId:'main',editable:true});
          put({eventId:'pl-'+nx,title:'Pills',allDay:false,start:iso(nx+'T07:45'),end:iso(nx+'T07:55'),startMs:ms(nx+'T07:45'),color:'#f6bf26',colorId:'5',cal:'Main',calId:'main',editable:true});
          put({eventId:'br-'+nx,title:'Breakfast',allDay:false,start:iso(nx+'T07:55'),end:iso(nx+'T08:30'),startMs:ms(nx+'T07:55'),color:'#f4511e',colorId:'6',cal:'Main',calId:'main',editable:true});
          // A chain of three 10-minute blocks (2026-12-14, Julius: "2 to 2:10, 2:10 to 2:20, 2:20 to 2:30… each linked").
          [['Chain A','11:00','11:10','#039be5'],['Chain B','11:10','11:20','#33b679'],['Chain C','11:20','11:30','#d50000']].forEach(([n,a,b,c],i)=>put({eventId:'ch'+i+'-'+nx,title:n,allDay:false,start:iso(nx+'T'+a),end:iso(nx+'T'+b),startMs:ms(nx+'T'+a),color:c,colorId:'',cal:'Main',calId:'main',editable:true}));}
          put({eventId:'g-'+d,title:'Gig',allDay:false,start:t('19','00'),end:t('21','00'),startMs:ms(t('19','00')),color:'#33b679',colorId:'',cal:'Events',calId:'events',editable:false});}
        return {start:a[0],end:a[1],events:window.__calEmpty?[]:Object.values(S.ev).concat(window.__calManyAllDay&&(window.__mDay=window.fwCalendar.api().view.activeStart.toISOString().slice(0,10))?Array.from({length:30},(_,i)=>({id:'m'+i+'|x',eventId:'m'+i,title:'Many '+i,allDay:true,start:window.__mDay,end:L.fromISO(window.__mDay).plus({days:1}).toISODate(),startMs:ms(window.__mDay),color:'#3f51b5',colorId:(window.__mDone||{})['m'+i]??i%5===4?'8':'9',done:(window.__mDone||{})['m'+i]??i%5===4,urg:['1','2','3',''][i%4]||undefined,cat:i%2?'code':'',cal:'Main',calId:'main',editable:true})):[]).filter(e=>e.start.slice(0,10)<a[1]&&(e.allDay?e.end:e.end.slice(0,10))>=a[0]).map(e=>Object.assign({},e)),failed:[]};}
      const r=a[0]||{},shape=e=>{e.title=r.title;e.allDay=!!r.allDay;e.start=r.allDay?r.start:iso(r.start);e.end=r.allDay?r.end:iso(r.end);e.startMs=ms(e.start);return e;};
      if(m==='calPanelCreateEvent'){ if(S.ops[r.opId])return Object.assign({repeat:true},S.ev[S.ops[r.opId]]);
        const e=put(shape({eventId:'n'+(++S.n),color:'#039be5',colorId:'',cal:'Main',calId:'main',editable:true,reminders:0}));if(r.allDay)e.ord=r.ord||Date.now();if(r.tid){e.tid=r.tid;e.tt=e.title;}S.ops[r.opId]=e.eventId;return e;}
      if(m==='calPanelCreateMany'){const rs=(a[0]||[]).map(q=>{try{return {ok:true,r:window.__calSrv('calPanelCreateEvent',[q])};}catch(e){return {ok:false,e:String(e.message||e)};}});return {ok:rs.every(x=>x.ok),results:rs};}
      if(m==='calRetitleLinked'){(a[0]||[]).forEach(x=>{const e=S.ev[x.eventId];if(e){e.title=x.title;e.tt=x.title;}});return {ok:true,failed:[]};}
      if(m==='calPanelSetOrder'){(a[0]||[]).forEach(x=>{if(S.ev[x.eventId]){S.ev[x.eventId].ord=x.ord;if(typeof x.par==='string')S.ev[x.eventId].par=x.par;}});return {ok:true,failed:[]};}
      if(m==='calPanelUpdateEvent'){const e=S.ev[r.eventId];if(!e)throw new Error('Event not found');if(e.recurring||!e.editable)throw new Error('Repeating events are read-only here');delete S.ev[r.eventId];return put(shape(e));}
      // Phase 3b: move / resize in place (same id); Graphite (done) is locked; plan links follow the new start.
      const relink=e=>{const link=e.eventId+'@'+e.startMs;(S.plan||[]).forEach(x=>{if(String(x.event).split('@')[0]===e.eventId)x.event=link;});if(e.tag){S.planEv=S.planEv||{};S.planEv['tid:'+e.tag]=link;}return link;};
      if(m==='calPanelMoveEvent'){const e=S.ev[r.eventId];if(!e)throw new Error('Event not found');if(e.recurring||!e.editable)throw new Error('read-only');if(e.colorId==='8')throw new Error('Done events stay where they are');
        delete S.ev[r.eventId];if(!r.allDay&&e.allDay)e.sched=true;if(r.allDay)delete e.sched;e.allDay=!!r.allDay;e.start=r.allDay?r.start:iso(r.start);e.end=r.allDay?r.end:iso(r.end);e.startMs=ms(e.start);put(e);relink(e);return Object.assign({},e);}
      if(m==='calPanelDeleteEvent'){const e=S.ev[r.eventId];if(e&&(e.recurring||!e.editable))throw new Error('read-only');delete S.ev[r.eventId];return {ok:true};}
      // Done ▸ Archive / Delete (2026-11-29): Graphite tasks leave; archive adds the day's "✅ Completed Tasks — " event.
      if(m==='calClearDone'){let n=0;const gone=[];(r.items||[]).forEach(x=>{const e=S.ev[x.eventId];if(e&&e.colorId==='8'&&!e.recurring&&e.editable){delete S.ev[x.eventId];gone.push(e);n++;}});
        if(r.mode==='archive'&&n){const id='arc-'+r.date;if(!S.ev[id])put({eventId:id,title:'✅ Completed Tasks — '+r.date,allDay:true,start:r.date,end:L.fromISO(r.date).plus({days:1}).toISODate(),startMs:ms(r.date),color:'#616161',colorId:'8',done:true,cal:'Main',calId:'main',editable:true,desc:''});
          const A=S.ev[id];A.desc=(A.desc?A.desc+'\\n':'')+gone.map(e=>'[x] '+e.title+'\\n    all day · ⟦id '+e.eventId+'@'+e.startMs+'⟧').join('\\n');}
        return {ok:true,mode:r.mode,archived:r.mode==='archive'?n:0,deleted:n,skipped:0,errors:[]};}
      // Restore one archived task (2026-12-01): same entry format as Code.gs calRestoreArchived.
      if(m==='calRestoreArchived'){const A=S.ev['arc-'+r.date];if(!A)throw new Error('Archive not found');const ls=String(A.desc||'').split('\\n');
        const at=ls.findIndex((l,i)=>/^\\[x\\] /.test(l)&&(ls[i+1]||'').indexOf(r.marker)>=0);if(at<0)throw new Error('Not in the archive');let en=at+2;while(en<ls.length&&!/^\\[x\\] /.test(ls[en]))en++;
        const e=put({eventId:'rs'+(++S.n),title:ls[at].slice(4),allDay:true,start:r.date,end:L.fromISO(r.date).plus({days:1}).toISODate(),startMs:ms(r.date),color:'#616161',colorId:'8',done:true,cal:'Main',calId:'main',editable:true});
        const rest=ls.slice(0,at).concat(ls.slice(en)).join('\\n').trim();if(rest)A.desc=rest;else delete S.ev[A.eventId];return {ok:true,eventId:e.eventId,listGone:!rest};}
      // Phase 3a plan (same rules as Code.gs: one row per ref, Big / Stretch ≤ 3 per day, Schedule = one all-day event per task).
      S.plan=S.plan||[];const P=S.plan,MAX={big:3,stretch:3,next:500,backlog:500},DATED={stretch:1};
      const evInfo=link=>{const mm=String(link||'').match(/^(.+)@([0-9]+)$/);if(!mm)return null;const e=S.ev[mm[1]];if(!e)return {eventId:mm[1],startMs:+mm[2],gone:true};
        return {eventId:e.eventId,startMs:e.startMs,title:e.title,done:e.colorId==='8',date:e.start.slice(0,10),allDay:e.allDay,recurring:!!e.recurring,time:e.allDay?'':L.fromISO(e.start).setZone(Z).toFormat('h:mm a')};};
      const getPlan=d=>({date:d,cal:'main',items:P.filter(x=>!DATED[x.group]||x.date===d).map(x=>Object.assign({},x,{ev:x.event?evInfo(x.event):null})).sort((a,b)=>a.rank-b.rank)});
      if(m==='getPlan')return getPlan(a[0]);
      if(m==='planSave'){const d=r.date,inG=(g,ex)=>P.filter(x=>x.group===g&&(!DATED[g]||x.date===d)&&x!==ex);
        if(r.type==='upsert'){const it=r.item,g=it.group;let x=P.find(y=>y.ref===it.ref&&(!DATED[y.group]||y.date===d));
          if(inG(g,x).length>=MAX[g])throw new Error('full');if(!x){x={id:'p'+(++S.n),ref:it.ref};P.push(x);}const mv=x.group!==g;x.group=g;x.date=DATED[g]?d:'';x.title=it.title||x.title;
          if(it.event)x.event=it.event;if(mv||!x.rank)x.rank=inG(g,x).reduce((mx,y)=>Math.max(mx,y.rank),0)+1;}
        else if(r.type==='moveup'){const dn=P.findIndex(y=>y.id===r.doneId&&y.group==='big');if(dn>=0)P.splice(dn,1);const up=P.find(y=>y.id===r.upId&&y.group==='next');if(!up)throw new Error('gone');up.group='big';up.date='';up.rank=inG('big',up).reduce((mx,y)=>Math.max(mx,y.rank),0)+1;}
        else if(r.type==='remove'){const i=P.findIndex(y=>y.id===r.id);if(i>=0)P.splice(i,1);}
        else if(r.type==='order'){r.ids.forEach((id,i)=>{const x=P.find(y=>y.id===id);if(x)x.rank=i+1;});}
        else if(r.type==='target'){P.find(y=>y.id===r.id).target=r.target;}
        return getPlan(d);}
      if(m==='planSchedule'){const known=(P.find(x=>x.ref===r.ref&&x.event)||{}).event||S.planEv&&S.planEv[r.ref];let e=known&&S.ev[known.split('@')[0]];
        const nx=L.fromISO(r.date).plus({days:1}).toISODate();
        const sl=r.start&&r.end,ad=sl?!!r.allDay:true,st=sl?(ad?r.start:iso(r.start)):r.date,en=sl?(ad?r.end:iso(r.end)):nx;if(sl&&(!r.title||en<=st))throw new Error('bad slot');
        if(e){e.allDay=ad;e.start=st;e.end=en;e.startMs=ms(st);put(e);}else e=put({eventId:'s'+(++S.n),title:r.title,allDay:ad,start:st,end:en,startMs:ms(st),color:'#039be5',colorId:'',cal:'Main',calId:'main',editable:true,reminders:0,tag:r.ref.slice(4)});
        const link=e.eventId+'@'+e.startMs;S.planEv=S.planEv||{};S.planEv[r.ref]=link;P.filter(x=>x.ref===r.ref).forEach(x=>x.event=link);return {event:link};}
      if(m==='planMoveEvent'){const e=S.ev[r.eventId];if(!e||e.recurring)throw new Error('read-only');const sh=L.fromISO(r.date).diff(L.fromISO(e.start.slice(0,10)),'days').days;
        const mv=x=>e.allDay?L.fromISO(x).plus({days:sh}).toISODate():L.fromISO(x).setZone(Z).plus({days:sh}).toISO({suppressMilliseconds:true});e.start=mv(e.start);e.end=mv(e.end);e.startMs=ms(e.start);put(e);
        const link=e.eventId+'@'+e.startMs;P.forEach(x=>{if(String(x.event).split('@')[0]===e.eventId)x.event=link;});return {event:link};}
      if(m==='setCalendarEventMeta'){const e=Object.values(S.ev).find(x=>x.eventId===a[0]);if(!e)throw new Error('Event not found');['urg','due','dur','cat'].forEach(k=>{if(a[3]&&a[3][k])e[k]=a[3][k];else delete e[k];});if(a[3]&&a[3].urg&&e.colorId!=='8')e.colorId={1:'11',2:'5',3:'9'}[a[3].urg];return null;}
      // Google-style popup (2026-11-14): color + duplicate.
      if(m==='calPanelSetColor'){const e=S.ev[r.eventId];if(!e)throw new Error('Event not found');if(!e.editable)throw new Error('read-only');if(e.colorId==='8'){e.prev=r.colorId;}else{e.colorId=r.colorId;e.color=r.colorId?'#e6ba57':'#8a8f98';}return {colorId:r.colorId};}
      if(m==='calPanelDuplicateEvent'){const e=S.ev[r.eventId];if(!e)throw new Error('Event not found');const c=Object.assign({},e,{eventId:'d'+(++S.n),done:false});if(c.colorId==='8')c.colorId=e.prev||'';return Object.assign({},put(c));}
      if(m==='setCalendarEventDone'){if(/^m\d+$/.test(a[1])){(window.__mDone=window.__mDone||{})[a[1]]=!!a[3];return {done:!!a[3]};}const e=S.ev[a[1]];if(!e)throw new Error('Event not found');if(a[3]){e.prev=e.colorId;e.colorId='8';e.done=true;}else{e.colorId=e.prev||'';e.done=false;}return {done:!!a[3]};}
      return undefined;};
    window.google={script:{run:new Proxy({},{get(t,k){let ok=null,bad=null;const p=new Proxy({},{get(_,m){
      if(m==='withSuccessHandler')return f=>{ok=f;return p;}; if(m==='withFailureHandler')return f=>{bad=f;return p;}; if(m==='withUserObject')return()=>p;
      return(...a)=>{window.__calls.push([m,a]);return setTimeout(()=>{
        if(m==='getCalendarRange'&&window.__calFail){bad&&bad(new Error('Calendar service timed out'));return;}
        if((/^calPanel/.test(m)||m==='planSchedule')&&window.__calFailWrite){bad&&bad(new Error('Service invoked too many times'));return;}
        let res;try{res=window.__calSrv(m,a);}catch(e){bad&&bad(e);return;}
        if(/^calPanel/.test(m)&&window.__calLoseReply){window.__calLoseReply=0;bad&&bad(new Error('NetworkError: connection lost'));return;}
        if(res!==undefined){ok&&ok(res);return;}
        ok&&ok(m==='runImports'||m==='getSyncState'?{build:'smoke',ref:{},inbox:[],days:{}}:m==='getMainCalendarEvents'?{date:a[0],events:[]}:null);},15);};}});return p[k];}})}};</script>`;
    // Phase 3a: an Undated Tasks card (plus the Keep In Mind items from `focus`) so + Add has every source.
    const calData = JSON.parse(JSON.stringify(data));
    calData.reference.push({ id: 'r-und', parentId: '', type: 'item', title: 'Undated Tasks', content: '<h2>Undated Tasks</h2>' + line('Fix bike'), expanded: true, sort: 2 });
    const cHtml = readIndexHtml()
      .replace("<?!= HtmlService.createHtmlOutputFromFile('WeekdayIcons').getContent() ?>", fs.readFileSync('WeekdayIcons.html', 'utf8'))
      .replace("<?!= HtmlService.createHtmlOutputFromFile('Drafts').getContent() ?>", fs.readFileSync('Drafts.html', 'utf8'))
      .replace('<?!= initialData ?>', JSON.stringify(calData)).replace(/<\?= appUrl \?>/g, '#').replace('<?= build ?>', 'smoke')
      .replace('<head>', '<head>' + calStub.replace('<script>', '<script>window.__focus=' + JSON.stringify(focus) + ';'));
    const cOut = path.join(os.tmpdir(), 'gantt-cal-smoke.html');
    fs.writeFileSync(cOut, cHtml);
    const libs = { 'luxon@3.4.4/build/global/luxon.min.js': 'luxon/build/global/luxon.min.js',
      'fullcalendar@6.1.15/index.global.min.js': 'fullcalendar/index.global.min.js',
      '@fullcalendar/luxon3@6.1.15/index.global.min.js': '@fullcalendar/luxon3/index.global.min.js' };
    for (const [name, view] of H.view(only('calendar') ? [['desktop', { width: 1300, height: 900 }], ['phone', { width: 412, height: 915, isMobile: true, hasTouch: true }]] : [])) {
      const ctx = await b.newContext({ viewport: { width: view.width, height: view.height }, isMobile: view.isMobile, hasTouch: view.hasTouch, timezoneId: 'America/New_York' });
      await ctx.route('https://cdn.jsdelivr.net/npm/**', r => {
        const k = Object.keys(libs).find(x => r.request().url().endsWith(x));
        return k ? r.fulfill({ path: path.join(fcDir, libs[k]), contentType: 'application/javascript' }) : r.abort();
      });
      const pg = await ctx.newPage();
      const errs = [];
      pg.on('pageerror', e => errs.push(e.message));
      // Fixed time of day (2026-12-01): the fake events sit at set hours and follow-now / popups scroll to the now line,
      // so the real clock made 'follow now' + 'popup covers the event' fail after midnight / in the morning. Today 8 pm
      // Pacific (CI was green 3 pm – 11:40 pm), clock still ticks.
      { const la = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date()), off = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', timeZoneName: 'shortOffset' }).formatToParts(new Date()).find(x => x.type === 'timeZoneName').value.replace('GMT', '') || '+0';
        const [, sg, hh] = off.match(/([+-])(\d+)/); await pg.clock.install({ time: new Date(la + 'T20:00:00' + sg + hh.padStart(2, '0') + ':00') }); }
      await pg.addInitScript(() => { try { if (!sessionStorage.getItem('smoke.tabSeeded')) { sessionStorage.setItem('smoke.tabSeeded', '1'); localStorage.setItem('fw.centerTab', 'notes'); } } catch (e) {} }); // last tab ≠ Keep In Mind
      await pg.addInitScript(src => { window.__aiSrc = src; }, fs.readFileSync('tools/pwa/ai.js.txt', 'utf8')); // run only by the ✦ tab check
      await H.addSettle(pg); // after clock.install: wraps the clock's timers (_harness.mjs)
      const settle = ms => H.settle(pg, ms); // fixed sleep → returns once the page is idle for that window
      await pg.goto('file://' + cOut);
      await settle(5000); // let the app's own start-up (imports, live refresh) settle before snapshotting
      // Opening view (2026-11-26, Julius): Keep In Mind tab on the left half, docked calendar on the right half.
      { const ov = await pg.evaluate(() => { const out = [], ws = document.getElementById('workspace'), W = ws.getBoundingClientRect();
          const j = document.getElementById('journalPane'), c = document.getElementById('calPane');
          if (j.dataset.ctab !== 'focus') out.push('left tab is ' + j.dataset.ctab + ', not Keep In Mind');
          if (ws.classList.contains('ws-halves')) { const jr = j.getBoundingClientRect(), cr = c.getBoundingClientRect();
            if (Math.abs(jr.left - W.left) > 3) out.push('tabs column not on the left half: ' + Math.round(jr.left));
            if (Math.abs(cr.right - W.right) > 3) out.push('calendar not on the right half: ' + Math.round(cr.right) + ' / ' + Math.round(W.right)); }
          else out.push('half view not on at opening');
          if (!document.querySelector('#calPane .cp-docked, #calPane #calPanel.cp-docked, #calPanel.cp-docked')) out.push('calendar not docked at opening');
          return out; });
        errs.push(...ov.map(x => 'opening: ' + x)); }
      // CAL_SHOT=dir (2026-11-13): screenshot the docked calendar (app slid to the calendar half) for a look.
      if (process.env.CAL_SHOT) { await pg.evaluate(() => { const w = document.getElementById('workspace'); w.scrollLeft = w.scrollWidth; }); await settle(600);
        await pg.screenshot({ path: path.join(process.env.CAL_SHOT, 'cal-' + name + '.png') });
        const cp = await pg.$('#calPane'); if (cp) await cp.screenshot({ path: path.join(process.env.CAL_SHOT, 'calpane-' + name + '.png') });
        // Midnight shot (2026-11-21, job N): the Meditate → Sleep back-to-back pair.
        if (cp) { await pg.evaluate(() => { try { const a = window.fwCalendar.api(); a.changeView('timeGridDay'); a.gotoDate(luxon.DateTime.now().setZone('America/Los_Angeles').plus({days: 3}).toISODate()); a.scrollToTime('00:00'); } catch (e) {} }); await settle(800); await settle(400);
          await cp.screenshot({ path: path.join(process.env.CAL_SHOT, 'calpane-night-' + name + '.png') });
          for (let z = 0; z < 4; z++) { await pg.evaluate(() => { const b = document.querySelector('#calPane .fc-cpZoomIn-button'); if (b) b.click(); }); await settle(150); }
          await settle(300); await pg.evaluate(() => { try { window.fwCalendar.api().scrollToTime('00:00'); } catch (e) {} }); await settle(400);
          await cp.screenshot({ path: path.join(process.env.CAL_SHOT, 'calpane-nightzoom-' + name + '.png') });
          for (let z = 0; z < 4; z++) { await pg.evaluate(() => { const b = document.querySelector('#calPane .fc-cpZoomOut-button'); if (b) b.click(); }); await settle(150); }
          await pg.evaluate(() => { try { const a = window.fwCalendar.api(); a.today(); a.scrollToTime('08:00'); } catch (e) {} }); await settle(300);
          // Full calendar shot (12/5): left boxes + timeline cell.
          await pg.evaluate(() => { try { window.fwCalendar.openFull(); } catch (e) {} }); await settle(900);
          await pg.screenshot({ path: path.join(process.env.CAL_SHOT, 'full-' + name + '.png') });
          { const bl = await pg.$('#calPanel .cp-bl'); await pg.evaluate(() => { const p = document.getElementById('calPanel'); if (p.classList.contains('cp-blmin')) { const m = p.querySelector('[data-bl-min]'); if (m) m.click(); } const k = p.querySelector('[data-bl-tab="kim"]'); if (k) k.click(); }); await settle(400);
            if (bl) await bl.screenshot({ path: path.join(process.env.CAL_SHOT, 'tasklog-' + name + '.png') });
            await pg.evaluate(() => { const p = document.getElementById('calPanel'), b = p.querySelector('.cp-blh > b'); if (b) b.click(); if (!p.classList.contains('cp-blmin')) { const m = p.querySelector('[data-bl-min]'); if (m) m.click(); } }); await settle(200); }
          await pg.evaluate(() => { try { const e = [...document.querySelectorAll('#calPanel .fc-timegrid-event')][0]; if (e) e.click(); } catch (x) {} }); await settle(700);
          await pg.screenshot({ path: path.join(process.env.CAL_SHOT, 'fullcard-' + name + '.png') });
          await pg.evaluate(() => { try { document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true})); document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true})); } catch (e) {} }); await settle(400); } }
      // Back-to-back layout (2026-11-21, job N, Julius): touching events stack with a small gap (no inset / offset),
      // a real overlap is Google-style (inset, opaque), a 10-minute event is tall enough for its text and never covers the next.
      { const bb = await pg.evaluate(async () => { const out = [], a = window.fwCalendar.api(), wait = ms => new Promise(r => setTimeout(r, ms));
          a.changeView('timeGridDay'); a.gotoDate(luxon.DateTime.now().setZone('America/Los_Angeles').plus({days: 3}).toISODate()); a.scrollToTime('00:00');
          let el = t => [...document.querySelectorAll('#calPanel .fc-timegrid-event')].find(x => x.textContent.includes(t));
          for (let i = 0; i < 60 && !(el('Meditate') && el('Sleep') && el('Walk') && el('Pills') && el('Chain C')); i++) await wait(50);
          await window.__settle(150);
          // 12/12 (Julius): timed-card title centered on its 17 px box
          [...document.querySelectorAll('#calPanel .fc-timegrid-event .cp-chkin')].map(v => { const c = v.querySelector('.cp-chk'), t = v.querySelector('.cp-ev-t'); if (!c || !t || !t.firstChild) return null; const n = document.createTreeWalker(t, NodeFilter.SHOW_TEXT).nextNode(); if (!n) return null; const r = document.createRange(); r.setStart(n, 0); r.setEnd(n, 1); const f = r.getClientRects()[0], cr = c.getBoundingClientRect(); return [t.textContent.slice(0,8), Math.round((cr.top + cr.height/2 - f.top - f.height/2)*10)/10]; }).forEach(x => { if (x && Math.abs(x[1]) > 1.5) out.push('timeline box off its title line by ' + x[1] + ' px (' + x[0] + ')'); });
          const M = el('Meditate'), S = el('Sleep'), W = el('Walk'), P = el('Pills'), B = el('Breakfast');
          if (!M || !S || !W || !P || !B) out.push('back-to-back events not drawn');
          else { const r = x => x.getBoundingClientRect(), gap = r(S).top - r(M).bottom, ins = x => x.parentElement.getAttribute('style'), off = x => r(x).left > r(S).left + 2;
            if (gap < 1.5 || gap > 4) out.push('touching events gap ' + gap.toFixed(1) + ' px (want a small gap)');
            if (Math.abs(r(S).left - r(M).left) > 1) out.push('touching events offset like an overlap'); // right edge may differ: Sleep shares its time with Walk (side by side since 2026-11-25)
            if (r(W).left < r(S).right - 1) out.push('overlapping events not side by side (Walk over Sleep)');
            if (!off(W)) out.push('overlap not Google-style (offset over Sleep)');
            if (!/color\(srgb [\d.]+ [\d.]+ [\d.]+\)$|^rgb\(/.test(getComputedStyle(W).backgroundColor)) out.push('overlapping event not solid: ' + getComputedStyle(W).backgroundColor);
            if (!/^rgb\(|color\(srgb [\d.]+ [\d.]+ [\d.]+\)$/.test(getComputedStyle(S).backgroundColor)) out.push('plain event not solid (Google style, 2026-11-21): ' + getComputedStyle(S).backgroundColor);
            if (r(P).height < 16) out.push('10-minute event too short for its text: ' + r(P).height.toFixed(1));
            // 2026-11-30 (Julius): a short event never covers the one right after it — beside it if needed — and the
            // later one is marked "right after" (cp-next: link line), not as a real overlap.
            const hx = (x, y) => r(x).left < r(y).right - 1 && r(y).left < r(x).right - 1, vy = (x, y) => r(x).bottom > r(y).top + 1 && r(y).bottom > r(x).top + 1;
            if (hx(P, B) && vy(P, B)) out.push('short event covers the next one (Pills over Breakfast): ' + [r(P).top, r(P).bottom, r(B).top].map(Math.round).join('/'));
            if (off(P)) out.push('short event got offset: ' + ins(P));
            if (off(B) && !B.parentElement.classList.contains('cp-next')) out.push('right-after event offset without the cp-next mark');
            if (B.parentElement.classList.contains('cp-next') && getComputedStyle(B, '::after').content === 'none') out.push('right-after event has no link line');
            if (W.parentElement.classList.contains('cp-next')) out.push('cp-next on a real overlap (Walk)');
            // 2026-12-14: every back-to-back pair is linked (stacked too); 2026-12-19: each link is a diagonal oval with a full black border, above the card before it.
            const nx = x => x && x.parentElement.classList.contains('cp-next');
            if (!nx(S)) out.push('stacked back-to-back (Meditate → Sleep) has no link');
            for (const t of ['Chain B', 'Chain C']) { const c = el(t); if (!c) { out.push(t + ' not drawn'); continue; }
              if (!nx(c)) out.push(t + ': back-to-back chain step has no link');
              else { const a = getComputedStyle(c, '::after'); if (a.transform === 'none' || parseFloat(a.borderTopWidth) < 1 || parseFloat(a.borderLeftWidth) < 1 || a.borderTopColor !== 'rgb(0, 0, 0)') out.push(t + ': link not a diagonal oval with a full black border (2026-12-19)');
                const pv = el(t === 'Chain B' ? 'Chain A' : 'Chain B'); if (pv && +getComputedStyle(c.parentElement).zIndex <= +getComputedStyle(pv.parentElement).zIndex) out.push(t + ': linked card not above the one before it (oval hidden)'); } }
            if (nx(el('Chain A'))) out.push('Chain A linked with nothing before it');
            // Zoomed out, a short event covering the next one keeps a page-colored edge (2026-11-21 12:48, Julius: "they merge into one").
            if (!/rgb/.test(getComputedStyle(P).boxShadow || '')) out.push('short event has no edge ring: ' + getComputedStyle(P).boxShadow); }
          a.today(); a.scrollToTime('08:00'); await window.__settle(300); return out; });
        if (bb.length) errs.push(...bb); }
      // Gap labels (2026-11-21, Julius): today's stub = Dentist 9–10, Old chore 1–1:30, Standup 3–3:15, Gig 7–9 pm →
      // "3 h", "1 h 30 m", "3 h 45 m" between them; nothing before the first / after the last; click-through; no loop.
      { const gl = await pg.evaluate(async () => { const out = [], a = window.fwCalendar.api(), wait = ms => new Promise(r => setTimeout(r, ms));
          a.changeView('timeGridDay'); a.today(); a.scrollToTime('08:00');
          const labs = () => [...document.querySelectorAll('#calPanel .cp-gap')].map(g => g.textContent);
          for (let i = 0; i < 60 && !labs().includes('3 h 45 m'); i++) await wait(50);
          const L = labs();
          ['3 h', '1 h 30 m', '3 h 45 m'].forEach(t => { if (!L.includes(t)) out.push('gap label missing: ' + t + ' (have ' + L.join(' | ') + ')'); });
          if (L.length !== 3) out.push('gap labels: want 3 today, got ' + L.length + ': ' + L.join(' | '));
          const g = [...document.querySelectorAll('#calPanel .cp-gap')].find(x => x.textContent === '3 h 45 m');
          if (g && getComputedStyle(g).pointerEvents !== 'none') out.push('gap label catches clicks');
          if (g && g.classList.contains('cp-gap-x')) out.push('3 h 45 m gap label hidden at default zoom');
          // Top-right of the gap, fully inside it (2026-11-21 12:37, Julius: "align it to the top right", was cut off).
          if (g && !g.classList.contains('cp-gap-x')) { const gr = g.getBoundingClientRect(), tr = g.firstChild.getBoundingClientRect();
            if (tr.top - gr.top > 6 || gr.right - tr.right > 8) out.push('gap label not top-right');
            if (tr.top < gr.top - 0.5 || tr.bottom > gr.bottom + 0.5 || tr.left < gr.left - 0.5 || tr.right > gr.right + 0.5) out.push('gap label cut off'); }
          const n0 = document.querySelectorAll('#calPanel .cp-gap').length; await window.__settle(400);
          const fresh = [...document.querySelectorAll('#calPanel .cp-gap')]; if (fresh.length !== n0 || !fresh.includes(g)) out.push('gap labels keep redrawing');
          return out; });
        if (gl.length) errs.push(...gl); }
      const res = await pg.evaluate(async (phone) => {
        const out = [], wait = ms => new Promise(r => setTimeout(r, ms));
        const until = async (f, ms = 4000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (f()) return true; await wait(50); } return false; };
        const panel = document.getElementById('calPanel'), tb = document.getElementById('toolbar');
        const btn = tb.querySelector('[data-cal-open]');
        if (!btn) return ['no Calendar button in the top header'];
        const before = [...tb.querySelectorAll('button,a')].map(x => x.textContent.trim()).join('|');
        const ws = [...document.querySelectorAll('#todayScroll .day-editor, #todayScroll .plan-editor')].map(x => x.innerHTML).join('');
        const visible = () => { const r = panel.getBoundingClientRect(); return getComputedStyle(panel).visibility === 'visible' && r.left >= -1 && r.right <= innerWidth + 1; };
        const evText = () => [...panel.querySelectorAll('.fc-event')].map(x => x.textContent).join(' / ');
        for (let i = 0; i < 3; i++) {
          window.fwCalendar.open(); // the old pop-out (📅 now opens full screen, tested below)
          if (!await until(() => visible() && panel.querySelector('.fc-timegrid-event'))) { out.push('open #' + (i + 1) + ': panel or events not shown (' + (panel.querySelector('[data-cal-state]').textContent || 'no state') + ')'); break; }
          if (i === 0) {
            const timed = [...panel.querySelectorAll('.fc-timegrid-event')].find(x => /Dentist/.test(x.textContent));
            if (!timed) out.push('timed event missing: ' + evText());
            else {
              if (!/(^|[^\d:])9(:00)?(\s?am| – 10(:00)?\s?am)/i.test(timed.textContent)) out.push('timed event not at 9:00 Los Angeles time: ' + timed.textContent);
              // Dark mode = solid fill, 20 % darker (2026-12-01, outline look undone); light = Google's exact color.
              if (document.documentElement.getAttribute('data-theme') === 'dark') {
                const ts = getComputedStyle(timed);
                if (ts.backgroundColor !== 'rgb(182, 4, 4)') out.push('dark: timed event not solid, 16 % darker (2026-12-03): ' + ts.backgroundColor);
                if (ts.outlineStyle === 'solid' && !timed.classList.contains('cp-focused')) out.push('dark: timed event still outlined (2026-12-01)');
              } else if (getComputedStyle(timed).backgroundColor !== 'rgb(196, 0, 0)') out.push('timed event not solid, 8 % darker than Google (2026-12-03): ' + getComputedStyle(timed).backgroundColor);
              // Title fills the card (2026-11-25): --cp-tl = whole lines that fit above the time; the title stays inside the card.
              await until(() => timed.querySelector('.cp-ev-t').style.getPropertyValue('--cp-tl'), 1500);
              const ft = timed.querySelector('.cp-ev-t'), fm = timed.querySelector('.cp-ev-m'), fn = Number(ft.style.getPropertyValue('--cp-tl'));
              const flh = parseFloat(getComputedStyle(ft).lineHeight), fr = timed.getBoundingClientRect();
              const fRoom = timed.clientHeight - (fm.offsetTop > ft.offsetTop ? fm.offsetHeight : 0);
              if (!fm.querySelector('.cp-ap')) out.push('time line: am / pm is not marked optional (2026-11-28)');
              if (fm.scrollWidth > fm.clientWidth + 1 && !timed.classList.contains('cp-tight1')) out.push('time line overflows but nothing was dropped');
              if (!(fn >= 1) || (fn > 1 && fn * flh > fRoom) || (fRoom - fn * flh) >= flh + 6) out.push('title lines do not fill the card: ' + JSON.stringify({ fn, flh, fRoom }));
              if (fm.getBoundingClientRect().bottom > fr.bottom + 1) out.push('time spills out of the card');
            }
            const allDay = [...panel.querySelectorAll('.fc-daygrid-event')].find(x => /All-day A/.test(x.textContent));
            if (!allDay) out.push('all-day event not in the all-day row');
            else {
              const col = panel.querySelector('.fc-timegrid-col:not(.fc-timegrid-axis)').getBoundingClientRect().width;
              if (allDay.getBoundingClientRect().width > col * 1.3) out.push('one-day all-day event spans more than its day');
            }
            if (!panel.querySelector('.cp-done')) out.push('done (Graphite) event not marked');
            if (!panel.querySelector('.fc-timeGridDay-button') || !panel.querySelector('.fc-timeGridWeek-button') || !panel.querySelector('.fc-today-button') || !panel.querySelector('.fc-prev-button') || !panel.querySelector('.fc-next-button')) out.push('Day / Week / Today / prev / next missing');
            // Google look (2026-11-08): the week title is only the month, so compare the view's first day.
            const viewDay = () => window.fwCalendar.api().view.activeStart.toISOString();
            const title = viewDay();
            // Cache (2026-11-08): the week before / after came with the first read, so stepping a day or a week is
            // drawn at once from the cache with no new server call.
            if (!phone) panel.querySelector('.fc-timeGridDay-button').click();
            const nCalls = window.__calls.filter(c => c[0] === 'getCalendarRange').length;
            for (const k of ['next', 'next', 'prev', 'prev', 'prev']) {
              panel.querySelector('.fc-' + k + '-button').click(); await wait(0);
              if (!/Dentist/.test(evText())) { out.push('stepping ' + k + ': events not drawn at once from the cache'); break; }
            }
            // Crossing into another week may warm the week beyond it in the background (one call), never block on it.
            if (window.__calls.filter(c => c[0] === 'getCalendarRange').length > nCalls + 1) out.push('stepping days nearby asked the server again: ' + JSON.stringify(window.__calls.filter(c => c[0] === 'getCalendarRange').map(c => c[1])));
            panel.querySelector('.fc-today-button').click();
            if (!phone) panel.querySelector('.fc-timeGridWeek-button').click();
            await wait(50);
            panel.querySelector('.fc-next-button').click(); await window.__settle(150);
            if (viewDay() === title) out.push('next did not move');
            panel.querySelector('.fc-today-button').click(); await window.__settle(150);
            if (viewDay() !== title) out.push('Today did not come back');
            panel.querySelector('.fc-timeGridWeek-button').click(); await window.__settle(200);
            if (panel.querySelectorAll('.fc-col-header-cell').length !== 7) out.push('week view is not 7 days');
            panel.querySelector('.fc-timeGridDay-button').click(); await window.__settle(200);
            if (panel.querySelectorAll('.fc-col-header-cell').length !== 1) out.push('day view is not 1 day');
            // 3 / 4-day views (2026-11-21, Julius): one button cycles Day → 3D → 4D → Wk → Day; 3D starts on the day shown;
            // ‹ › moves one day; holding the button opens a picker; the view is remembered.
            {
              const api = window.fwCalendar.api(), vb = panel.querySelector('.fc-cpView-button'), st = () => api.view.currentStart.toISOString().slice(0, 10);
              const cols = () => panel.querySelectorAll('.fc-col-header-cell').length;
              if (!vb || !vb.getClientRects().length) out.push('3/4-day: no view button shown');
              else {
                api.next(); await window.__settle(150); const shown = st();
                const seq = []; for (let i = 0; i < 3; i++) { vb.click(); await window.__settle(200); seq.push(api.view.type + ':' + cols()); }
                if (seq.join(',') !== 'timeGrid3:3,timeGridWeek:7,timeGridDay:1') out.push('3/4-day: cycle went ' + seq.join(',')); // 4D removed 2026-11-24
                vb.click(); await window.__settle(200);
                if (st() !== shown) out.push('3/4-day: 3D did not start on the day shown (' + st() + ' vs ' + shown + ')');
                const s0 = st(); panel.querySelector('.fc-next-button').click(); await window.__settle(150);
                const dd = (Date.parse(st()) - Date.parse(s0)) / 864e5; if (dd !== 1) out.push('3/4-day: › moved ' + dd + ' days');
                if (localStorage.getItem('fw.calView') !== 'timeGrid3') out.push('3/4-day: view not remembered');
                vb.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })); await wait(50);
                // 3D header is one line "Mon 23" (2026-11-24)
                const hc = panel.querySelector('.fc-timeGrid3-view .fc-col-header-cell-cushion');
                if (!hc || getComputedStyle(hc).flexDirection !== 'row' || !/^[A-Z][a-z]{2}\s*\d{1,2}$/.test(hc.textContent.trim())) out.push('3D header not one line: ' + (hc && hc.textContent));
                if (panel.querySelector('.cp-vpick [data-cpv="timeGrid4"]')) out.push('4D still in the picker');
                const pk = panel.querySelector('.cp-vpick [data-cpv="timeGridWeek"]');
                if (!pk) out.push('3/4-day: no picker on hold');
                else { pk.click(); await window.__settle(200); if (api.view.type !== 'timeGridWeek') out.push('3/4-day: picker did not switch'); }
                api.changeView('timeGridDay'); panel.querySelector('.fc-today-button').click(); await window.__settle(200);
              }
            }
            await until(() => panel.querySelector('.fc-timegrid-event'));
            // Tap an event → detail card; read-only (no edit controls).
            panel.querySelector('.fc-timegrid-event').click(); await wait(phone ? 300 : 80); // phone: let the sheet finish sliding up
            const det = panel.querySelector('[data-cal-detail]');
            if (det.hidden) out.push('tapping an event shows no detail');
            else {
              // Popup card beside / under the event (2026-11-11), inside the panel, with a visible border.
              const dr = det.getBoundingClientRect(), br = det.parentElement.getBoundingClientRect(), er = panel.querySelector('.fc-timegrid-event').getBoundingClientRect();
              if (phone) {
                // Phone = bottom sheet (2026-12-02, Julius: "like Toggl Track"): full width, on the bottom edge, top border.
                if (!det.classList.contains('cp-bsheet') || det.classList.contains('cp-pop')) out.push('phone detail is not a side tab');
                // Side tab (12/5): on the left edge, ≤ 72 % wide (event visible on the right), 8 px from the top, as tall as its content.
                if (Math.abs(dr.left) > 1 || dr.width > Math.max(200, Math.min(innerWidth * 0.5, 340)) + 1 || Math.abs(dr.top - 8) > 2) out.push('side tab not on the left edge / wider than half the screen: ' + JSON.stringify([dr.left, dr.top, dr.width, innerWidth].map(Math.round)));
                if (dr.bottom > innerHeight - 7) out.push('side tab runs off the bottom');
                if (document.documentElement.classList.contains('cal-card-open') !== true) out.push('cal-card-open not set while the card is open');
                { const cf = det.querySelector('.cp-ecfold'); if (cf) { const vis = [...cf.querySelectorAll('button[data-c]')].filter(b => b.offsetWidth).length;
                    if (vis) out.push('colors not folded into one dot (' + vis + ' shown)');
                    cf.querySelector('.cp-ectog').click(); await new Promise(r => setTimeout(r, 60));
                    if (cf.querySelectorAll('button[data-c]').length !== [...cf.querySelectorAll('button[data-c]')].filter(b => b.offsetWidth).length) out.push('color dot did not open the grid');
                    cf.querySelector('.cp-ectog').click(); } }
              } else {
                if (!det.classList.contains('cp-pop')) out.push('detail is not a popup');
                if (dr.left < br.left - 1 || dr.right > br.right + 1 || dr.top < br.top - 1 || dr.bottom > br.bottom + 1) out.push('popup outside the panel');
                if (dr.left < er.right - 1 && dr.right > er.left + 1 && dr.top < er.bottom - 1 && dr.bottom > er.top + 1) out.push('popup covers the event');
              }
              { const cs = getComputedStyle(det); if (Math.max(...['Top', 'Right', 'Bottom', 'Left'].map(k => parseFloat(cs['border' + k + 'Width']) || 0)) < 1) out.push('popup has no border'); }
              // Google-style date / time rows (2026-12-02): "Wed, Dec 2, 2026" + time button; the time list keeps the length.
              const qf = det.querySelector('[data-cal-qform]');
              if (qf) {
                const dl = qf.querySelector('[data-dl=sd]'), tb = qf.querySelector('[data-tp=st]'), sw = qf.querySelector('.cp-sw input[name=allDay]');
                if (!dl || !/^[A-Z][a-z]{2}, [A-Z][a-z]{2} \d{1,2}(, \d{4})?$/.test(dl.textContent)) out.push('date row not "Wed, Dec 2": ' + (dl && dl.textContent));
                // 12/16 compact card: date + start – end on one line (same day = no end date), All day switch shown.
                if (qf.querySelector('.cp-dtq') && qf.elements.sd.value === qf.elements.ed.value && (!qf.classList.contains('cp-dt1') || qf.querySelector('.cp-dted').offsetWidth)) out.push('compact card shows the end date on a one-day event');
                if (sw && !sw.closest('.cp-sw').offsetWidth) out.push('All day switch hidden in the card');
                if (!sw) out.push('no All day switch');
                if (tb && !qf.classList.contains('allday')) {
                  if (!/^\d{1,2}:\d{2} [AP]M$/.test(tb.textContent)) out.push('time button text: ' + tb.textContent);
                  const toM = v => +v.slice(0, 2) * 60 + +v.slice(3, 5), len0 = toM(qf.elements.et.value) - toM(qf.elements.st.value);
                  tb.click(); await wait(50);
                  const pop = det.querySelector('.cp-tpop');
                  if (!pop || pop.children.length < 10) out.push('time list did not open');
                  else {
                    if (pop.getBoundingClientRect().height > 230) out.push('time list too tall');
                    const pick = [...pop.querySelectorAll('[data-tv]')].find(b => b.dataset.tv !== qf.elements.st.value && b.dataset.tv >= '01:00' && b.dataset.tv <= '20:00');
                    pick.click(); await wait(30);
                    if (det.querySelector('.cp-tpop')) out.push('time list stayed open after a pick');
                    if (qf.elements.st.value !== pick.dataset.tv) out.push('start time not set from the list');
                    if (qf.elements.sd.value === qf.elements.ed.value && toM(qf.elements.et.value) - toM(qf.elements.st.value) !== len0) out.push('picking a start did not keep the length');
                    if (!qf.classList.contains('dirty')) out.push('time pick did not show Save');
                    det.querySelector('[data-cal-qcancel]').click(); await wait(50);
                  }
                }
              }
            }
            const close = panel.querySelector('[data-cal-close]').getBoundingClientRect();
            if (close.top < 0 || close.right > innerWidth + 1 || close.height < 30) out.push('close button not reachable ' + JSON.stringify([innerWidth, Math.round(close.right), Math.round(close.height), [...panel.querySelectorAll('.fc-header-toolbar .fc-button')].map(b => b.className.match(/fc-(\w+)-button/)[1] + ':' + Math.round(b.getBoundingClientRect().width))]));
            if (phone && Math.abs(panel.getBoundingClientRect().width - (innerWidth - 28)) > 2) out.push('phone panel should leave a 28px left peek');
            if (document.documentElement.scrollWidth > innerWidth + 1) out.push('page scrolls sideways with the panel open');
          }
          if (i === 1) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
          else if (i === 2) document.getElementById('calPanelBackdrop').click();
          else panel.querySelector('[data-cal-close]').click();
          await window.__settle(320);
          // 2026-11-13: closed = back in the right column (docked Day view), not floating over the app.
          if (document.body.classList.contains('cal-open') || !(getComputedStyle(panel).visibility === 'hidden' || panel.closest('#calPane'))) out.push('close #' + (i + 1) + ' did not close the panel');
        }
        if (document.querySelectorAll('#calPanel').length !== 1 || document.querySelectorAll('#calPanel .fc-view-harness').length !== 1 || document.querySelectorAll('#calPanel .fc-header-toolbar').length !== 1) out.push('duplicate panels or calendars after reopening');
        // Error → Retry
        // Cache (2026-11-08): reopening while Google fails still shows the cached days (no error, no blank); a fresh
        // read (↻) that fails shows the error + Retry.
        window.__calFail = 1; window.fwCalendar.open();
        if (!await until(() => visible() && panel.querySelector('.fc-timegrid-event'), 1500)) out.push('reopen with Google failing: cached events not shown');
        panel.querySelector('[data-cal-refresh]').click();
        if (!await until(() => /Couldn.t load events/.test(panel.querySelector('[data-cal-state]').textContent))) out.push('no error state when loading fails');
        window.__calFail = 0; const r = panel.querySelector('[data-cal-retry]');
        if (!r) out.push('no Retry button'); else { r.click(); if (!await until(() => panel.querySelector('[data-cal-state]').hidden && panel.querySelector('.fc-timegrid-event'))) out.push('Retry did not reload events'); }
        // Empty
        window.__calEmpty = 1; panel.querySelector('[data-cal-refresh]').click();
        if (!await until(() => /No events/.test(panel.querySelector('[data-cal-state]').textContent))) out.push('no empty state');
        window.__calEmpty = 0;
        // Divider drag (2026-11-21, Julius: "resize at will"): with a short all-day list, dragging the line down grows
        // the all-day area and up shrinks it; double-tap goes back to auto.
        panel.querySelector('[data-cal-refresh]').click();
        if (!await until(() => panel.querySelector('.fc-timegrid-event') && panel.querySelector('.cp-adgrip.on'))) out.push('divider: grip not shown');
        else { const g = panel.querySelector('.cp-adgrip'), sc = () => panel.querySelector('.fc-daygrid-body').closest('.fc-scroller'), h0 = sc().clientHeight;
          const pe = (t, y) => g.dispatchEvent(new PointerEvent(t, {bubbles: true, cancelable: true, clientX: 10, clientY: y, pointerId: 7, pointerType: 'touch'}));
          const y = g.getBoundingClientRect().top + 9; pe('pointerdown', y); pe('pointermove', y + 60); pe('pointermove', y + 120); pe('pointerup', y + 120); await window.__settle(120);
          const h1 = sc().clientHeight; if (h1 < h0 + 80) out.push('divider: drag down did not grow the all-day area (' + h0 + ' → ' + h1 + ')');
          const y2 = g.getBoundingClientRect().top + 9; pe('pointerdown', y2); pe('pointermove', y2 - 50); pe('pointermove', y2 - 100); pe('pointerup', y2 - 100); await window.__settle(120);
          if (sc().clientHeight > h1 - 70) out.push('divider: drag up did not shrink it (' + h1 + ' → ' + sc().clientHeight + ')');
          const y3 = g.getBoundingClientRect().top + 9; pe('pointerdown', y3); pe('pointerup', y3); await wait(80); pe('pointerdown', y3); pe('pointerup', y3); await window.__settle(120);
          if (panel.classList.contains('cp-adset') || localStorage.getItem('fw.calAllDayMax')) out.push('divider: double-tap did not reset to auto'); }
        // All-day cap (2026-11-10): a long all-day list stops at half the calendar height, scrolls, shows the grip.
        window.__calManyAllDay = 1; panel.querySelector('[data-cal-refresh]').click();
        if (!await until(() => panel.querySelectorAll('.fc-daygrid-event').length > 20 && panel.querySelector('.cp-adgrip.on'))) out.push('all-day cap: grip not shown for a long all-day list');
        else {
          const sc = panel.querySelector('.fc-daygrid-body').closest('.fc-scroller'), H = panel.querySelector('.fc-view-harness').clientHeight;
          if (sc.clientHeight > H * 0.5 + 2) out.push('all-day cap: list taller than half the calendar (' + sc.clientHeight + ' of ' + H + ')');
          if (sc.scrollHeight <= sc.clientHeight) out.push('all-day cap: capped list does not scroll');
          if (panel.querySelector('.fc-timegrid-body').getBoundingClientRect().height < 40) out.push('all-day cap: timeline squeezed out');
          // Checkboxes + urgency groups (2026-11-11): every card has one; labels top → bottom Urgent, Next, Later, Not set, Done.
          if (panel.querySelector('.fc-event:not(.fc-event-mirror) .cp-ev') && [...panel.querySelectorAll('.fc-event .cp-ev')].some(e => !e.querySelector('.cp-chk'))) out.push('checkbox: an event card has no checkbox');
          if (!panel.querySelector('.fc-daygrid-event .cp-chk-cat')) out.push('checkbox: subject color missing on a code event');
          await wait(60);
          const day = [...panel.querySelectorAll('.fc-daygrid-body .fc-daygrid-day-events')].find(d => d.querySelectorAll('[data-cpgl]').length);
          const labs = day ? [...day.querySelectorAll('[data-cpgl]')].sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top).map(h => h.dataset.cpgl).join(',') : '';
          if (labs !== 'Urgent,Next,Later,Not set,Done') out.push('urgency groups: got "' + labs + '"');
          if (day) { const ev = [...day.querySelectorAll('.fc-daygrid-event')].map(e => e.getBoundingClientRect()).sort((a, b) => a.top - b.top);
            if (ev.some((r, i) => i && r.top < ev[i - 1].bottom - 1)) out.push('urgency groups: labels make events overlap'); }
          // Tap = done; hold = the Gantt hold menu, shown above the panel.
          const ev0 = () => [...panel.querySelectorAll('.fc-daygrid-event')].find(x => /Many 0$/.test(x.textContent.trim()));
          const n0 = window.__calls.filter(c => c[0] === 'setCalendarEventDone').length;
          if (!ev0()) out.push('checkbox: Many 0 not drawn');
          else {
            ev0().querySelector('.cp-chk').click();
            if (!ev0() || !ev0().classList.contains('cp-done')) out.push('checkbox: tap did not mark it done at once');
            if (!await until(() => window.__calls.filter(c => c[0] === 'setCalendarEventDone').length > n0)) out.push('checkbox: tap did not save done');
            await window.__settle(300); await until(() => ev0());
            if (!ev0()) { out.push('checkbox: Many 0 gone after the tap: ' + [...panel.querySelectorAll('.fc-daygrid-event')].map(x => x.textContent.trim()).slice(0, 4).join('|') + ' state=' + panel.querySelector('[data-cal-state]').textContent); } else {
            const chk = ev0().querySelector('.cp-chk'), r = chk.getBoundingClientRect(), o = {bubbles: true, cancelable: true, clientX: r.left + 5, clientY: r.top + 5, pointerId: 1, pointerType: 'mouse', button: 0};
            chk.dispatchEvent(new PointerEvent('pointerdown', o)); await window.__settle(600);
            const pk = document.querySelector('.urg-picker');
            if (!pk) out.push('checkbox: hold did not open the menu');
            else { const pr = pk.getBoundingClientRect(), top = document.elementFromPoint(pr.left + pr.width / 2, pr.top + pr.height / 2);
              if (!top || !pk.contains(top)) out.push('checkbox: hold menu is under the calendar panel'); }
            chk.dispatchEvent(new PointerEvent('pointerup', o)); document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape'}));
          } }
          window.__calls = window.__calls.filter(c => c[0] !== 'setCalendarEventDone'); window.__mDone = {};
        }
        { // Stopwatch (2026-12-06): ⏱ → name → ▶ = ember line in the left lane of today's column; ■ stops it.
          const api = window.fwCalendar.api(), v0 = api.view.type; api.changeView('timeGridDay', new Date());
          await until(() => panel.querySelector('.fc-view-harness > .cp-sw'));
          const sw = () => panel.querySelector('.fc-view-harness > .cp-sw');
          if (!sw()) out.push('stopwatch: no ⏱ control on the timeline');
          else {
            sw().querySelector('[data-sw="open"]').click(); await until(() => sw().dataset.mode === 'edit');
            const inp = sw().querySelector('.cp-sw-in');
            if (!inp) out.push('stopwatch: ⏱ did not open the input');
            else {
              inp.value = 'Set up fireplace'; inp.dispatchEvent(new Event('input', {bubbles: true}));
              // 12/29: ▶ and its draw in the same millisecond (clock held still) must show the box at once, not at the next 1 s tick.
              { const dn = Date.now, t = dn(); Date.now = () => t; try { sw().querySelector('[data-sw="go"]').click(); } finally { Date.now = dn; }
                if (!panel.querySelector('.cp-swl-bar.on .cp-swl-tip')) out.push('stopwatch: box not drawn at once after ▶'); }
              if (!await until(() => sw().dataset.mode === 'run' && (sw().querySelector('.cp-sw-name') || {}).value === 'Set up fireplace')) out.push('stopwatch: ▶ did not start it: ' + sw().textContent);
              const ev = window.fwTimer.events().filter(e => e.blk.startsWith('sw-'));
              if (!ev.some(e => e.act === 'start' && e.name === 'Set up fireplace')) out.push('stopwatch: no start event saved');
              if (!await until(() => panel.querySelector('.cp-swl-bar.on .cp-swl-tip'))) out.push('stopwatch: no ember line / tip');
              else {
                const lab = panel.querySelector('.cp-swl-lab');
                if (!lab || !/Set up fireplace\s+\d+:\d\d/.test(lab.textContent)) out.push('stopwatch: label missing name + time: ' + (lab && lab.textContent));
                // 12/11: only events overlapping a timer entry move right (by the lane width); the rest keep the full column
                const col = panel.querySelector('.cp-swl').closest('td.fc-timegrid-col'), ce = col.querySelector('.fc-timegrid-col-events');
                if (ce && parseFloat(getComputedStyle(ce).marginLeft) > 1) out.push('stopwatch: whole column still shifted for the lane');
                const bar = panel.querySelector('.cp-swl-bar.on'), br = bar && bar.getBoundingClientRect();
                if (br && br.width < 100) out.push('stopwatch: lane box not wider (' + Math.round(br.width) + ' px, want 104)');
                col.querySelectorAll('.fc-timegrid-event-harness').forEach(ev => { const r = ev.getBoundingClientRect(), ov = br && r.top < br.bottom - 1 && r.bottom > br.top + 1, pushed = ev.classList.contains('cp-swl-push');
                  if (ov && !pushed) out.push('stopwatch: event over a timer entry not moved right');
                  if (ov && pushed && r.left < br.right - 1) out.push('stopwatch: pushed event still under the timer box');
                  if (pushed && (r.width < 8 || r.right > col.getBoundingClientRect().right + 1)) out.push('stopwatch: pushed event squeezed out of its column (12/16): ' + Math.round(r.width) + ' px');
                  if (!ov && pushed && !panel.querySelector('.cp-swl-bar:not(.on)')) out.push('stopwatch: event with no timer entry beside it moved right'); });
              }
              { // 12/6 13:16: rename while it runs (typed in the box, saved ~0.5 s later)
                const rn = sw().querySelector('input.cp-sw-name');
                if (!rn) out.push('stopwatch: running name not editable');
                else { rn.focus(); rn.value = 'Light the fireplace'; rn.dispatchEvent(new Event('input', {bubbles: true}));
                  if (!await until(() => window.fwTimer.events().some(e => e.act === 'fix' && e.item === 'swname' && e.name === 'Light the fireplace'))) out.push('stopwatch: rename while running not saved');
                  rn.blur();
                  if (!await until(() => /Light the fireplace/.test((panel.querySelector('.cp-swl-lab') || {}).textContent || ''))) out.push('stopwatch: rename not on the ember label'); } }
              { // 12/14: no time readout beside ■; ＋ above ■ → type → Enter = appended to the running timer
                if (sw().querySelector('.cp-sw-t')) out.push('stopwatch: running time readout still beside ■');
                const at = sw().querySelector('.cp-sw-add [data-sw="addt"]');
                if (!at) out.push('stopwatch: no ＋ append button above ■');
                else { at.click(); await until(() => sw().querySelector('.cp-sw-ain')); const ai = sw().querySelector('.cp-sw-ain');
                  if (!ai) out.push('stopwatch: ＋ did not open the append input');
                  else { const ap0 = window.fwSwAppend, got = []; window.fwSwAppend = t => { got.push(t); return 1; }; // stubbed: later checks want a plain entry
                    ai.value = 'Kindling'; ai.dispatchEvent(new Event('input', {bubbles: true}));
                    ai.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true}));
                    window.fwSwAppend = ap0;
                    if (got.join() !== 'Kindling') out.push('stopwatch: ＋ append did not reach fwSwAppend: ' + got.join());
                    if (!await until(() => sw().querySelector('.cp-sw-add [data-sw="addt"]'))) out.push('stopwatch: append row did not close after Enter'); } } }
              { // 12/11: tap the RUNNING lane box → details card (● Running, ■ Stop) → Stop ends the entry
                const rb = panel.querySelector('.cp-swl-bar.on[data-id]');
                if (!rb) out.push('stopwatch: no running lane box to tap');
                else { const r = rb.getBoundingClientRect(), o = {bubbles: true, cancelable: true, clientX: r.left + 1, clientY: r.top + 2, pointerId: 1, isPrimary: true};
                  rb.dispatchEvent(new PointerEvent('pointerdown', o)); await wait(60); rb.dispatchEvent(new PointerEvent('pointerup', o)); rb.dispatchEvent(new MouseEvent('click', o));
                  await until(() => document.querySelector('.tm-cardwrap .tm-card.run')); const c = document.querySelector('.tm-cardwrap .tm-card.run');
                  if (!c || !c.querySelector('.tm-c-run') || !c.querySelector('[data-tc="stop"]')) { out.push('details card: running entry tap did not open a running card with ■ Stop'); sw().querySelector('[data-sw="stop"]').click(); }
                  else c.querySelector('[data-tc="stop"]').click(); } }
              if (!await until(() => sw().dataset.mode === 'idle')) out.push('stopwatch: ■ did not stop it');
              if (document.querySelector('.tm-cardwrap')) out.push('details card: still open after ■ Stop');
              if (!window.fwTimer.events().some(e => e.blk.startsWith('sw-') && e.act === 'finish')) out.push('stopwatch: no finish event');
              if (!await until(() => panel.querySelector('.cp-swl-bar') && !panel.querySelector('.cp-swl-bar.on'))) out.push('stopwatch: finished entry not a dim line');
              else if (!/Light the fireplace\s+\d+:\d\d/.test((panel.querySelector('.cp-swl-lab.done') || {}).textContent || '')) out.push('stopwatch: finished entry lost its name / time label');
              { // 12/6 22:00: hold a lane line = 🗑 Delete button (was: deleted at once); tap it → gone, Undo brings it back
                const bar = panel.querySelector('.cp-swl-bar.done[data-id]');
                if (!bar) out.push('stopwatch: lane line has no id for hold');
                else { const id = bar.dataset.id, r = bar.getBoundingClientRect(), o = {bubbles: true, cancelable: true, clientX: r.left + 1, clientY: r.top + 2, pointerId: 1, isPrimary: true};
                  bar.dispatchEvent(new PointerEvent('pointerdown', o)); await window.__settle(600); bar.dispatchEvent(new PointerEvent('pointerup', o)); await window.__settle(100);
                  const db = document.querySelector('.cp-tm-holdm [data-tm-del="' + id + '"]');
                  if (!panel.querySelector('.cp-swl-bar[data-id="' + id + '"]')) out.push('stopwatch: hold deleted the lane line with no button');
                  if (!db) out.push('stopwatch: hold did not show the 🗑 Delete button');
                  else db.click();
                  if (!await until(() => !panel.querySelector('.cp-swl-bar[data-id="' + id + '"]'))) out.push('stopwatch: 🗑 Delete did not delete the lane line');
                  else if (document.querySelector('.cp-tm-holdm')) out.push('stopwatch: Delete menu stayed open');
                  else if (window.fwUndo && window.fwUndo.undo) { window.fwUndo.undo();
                    if (!await until(() => panel.querySelector('.cp-swl-bar[data-id="' + id + '"]'))) out.push('stopwatch: Undo did not bring the lane line back'); } } }
              { // 12/7: tap a lane box = the Toggl-style edit card (was: name / time chip + Timer tab, 12/6 C)
                const bar = panel.querySelector('.cp-swl-bar.done[data-id]');
                if (bar) { const id = bar.dataset.id, r = bar.getBoundingClientRect(), o = {bubbles: true, cancelable: true, clientX: r.left + 1, clientY: r.top + 2, pointerId: 1, isPrimary: true};
                  bar.dispatchEvent(new PointerEvent('pointerdown', o)); await wait(60); bar.dispatchEvent(new PointerEvent('pointerup', o)); bar.dispatchEvent(new MouseEvent('click', o));
                  const cd = () => document.querySelector('.tm-cardwrap .tm-card');
                  if (!await until(() => cd() && /Light the fireplace/.test((cd().querySelector('.tm-c-name') || {}).value || ''))) out.push('stopwatch: tap a lane box did not open the edit card');
                  else { const c = cd();
                    ['.tm-c-a', '.tm-c-b', '.tm-c-date', '.tm-c-d', '[data-tc="save"]', '[data-tc="cancel"]', '[data-tc="del"]', '[data-tc="cont"]'].forEach(q => { if (!c.querySelector(q)) out.push('edit card: missing ' + q); });
                    if (!/^\d+:\d\d$/.test(c.querySelector('.tm-c-d').value)) out.push('edit card: duration not m:ss (' + c.querySelector('.tm-c-d').value + ')');
                    if (document.activeElement && c.contains(document.activeElement)) out.push('stopwatch: lane tap focused a box (keyboard)');
                    if (c.getBoundingClientRect().width > 290) out.push('edit card not compact (' + Math.round(c.getBoundingClientRect().width) + ' px)');
                    c.querySelector('[data-tc="cancel"]').click();
                    if (!await until(() => !document.querySelector('.tm-cardwrap'))) out.push('edit card: Cancel did not close it'); }
                  if (bar.getBoundingClientRect().width < 30) out.push('stopwatch: lane entry not a box (' + bar.getBoundingClientRect().width + ' px)');
                  if (!panel.querySelector('.cp-swl-bar[data-id="' + id + '"]')) out.push('stopwatch: lane tap deleted the entry'); } }
              { // 12/6 13:59: overlapping entries sit side by side in the lane
                const T = window.fwTimer, bar = panel.querySelector('.cp-swl-bar.done[data-id]');
                if (bar && T.swEdit) { const id1 = bar.dataset.id;
                  T.swStart('Overlap check'); await window.__settle(300); T.swStop(); await window.__settle(100);
                  const id2 = T.events().filter(e => e.blk.startsWith('sw-') && e.blk !== id1 && e.act === 'start').map(e => e.blk).pop();
                  const s1 = T.events().filter(e => e.blk === id1 && e.act === 'start').map(e => e.at)[0];
                  if (id2 && s1) { T.swEdit(id2, {a: s1 - 6e4, b: s1 + 30 * 6e4}); window.fwSwPaint();
                    const L = i => parseFloat((panel.querySelector('.cp-swl-bar[data-id="' + i + '"]') || {style: {}}).style.left);
                    if (!await until(() => L(id1) !== L(id2) && !isNaN(L(id1)) && !isNaN(L(id2)))) out.push('stopwatch: overlapping entries not side by side');
                    T.swDel(id2);
                    // 12/6 22:05: a 30 s entry = a tappable box (≥ 14 px), no label; beside the entry it touches, not on top
                    T.swStart('Tiny check'); await window.__settle(300); T.swStop(); await window.__settle(100);
                    const id3 = T.events().filter(e => e.blk.startsWith('sw-') && e.blk !== id1 && e.blk !== id2 && e.act === 'start').map(e => e.blk).pop();
                    if (id3) { T.swEdit(id3, {a: s1 - 4e4, b: s1 - 1e4}); window.fwSwPaint();
                      const b3 = () => panel.querySelector('.cp-swl-bar[data-id="' + id3 + '"]');
                      if (!await until(() => b3() && b3().classList.contains('sm'))) out.push('stopwatch: 30 s entry not drawn as a small box');
                      else { const h3 = b3().getBoundingClientRect().height;
                        if (h3 < 13) out.push('stopwatch: 30 s entry too thin to tap (' + h3 + ' px)');
                        if (getComputedStyle(b3().querySelector('.cp-swl-lab')).display !== 'none') out.push('stopwatch: 30 s entry shows a label');
                        if (L(id3) === L(id1)) out.push('stopwatch: tiny box drawn on top of the next entry'); }
                      T.swDel(id3); } } } }
            }
          }
          // Focus follows the calendar day (2026-12-06): next day on the calendar → that day's Focus pad docked.
          if (document.body.classList.contains('one-day') && window.focusDock) {
            const bs = document.getElementById('blocksScroll');
            api.next(); await window.__settle(200);
            const day = panel.querySelector('td.fc-timegrid-col[data-date]')?.dataset.date, p = bs && bs.querySelector(':scope > .thought-pad');
            if (day && document.querySelector('#todayScroll .day-row[data-date="' + day + '"]') && (!p || p.dataset.date !== day)) out.push('focus: calendar next day did not dock its Focus pad (' + (p && p.dataset.date) + ' vs ' + day + ')');
            api.prev(); await window.__settle(200);
          }
          api.changeView(v0); await window.__settle(200);
        }
        window.__calManyAllDay = 0; panel.querySelector('[data-cal-refresh]').click();
        if (!await until(() => panel.querySelectorAll('.fc-daygrid-event').length < 10)) out.push('all-day cap: short list did not come back'); // grip always shown since 2026-11-14 (Julius)
        panel.querySelector('[data-cal-close]').click(); await window.__settle(320);
        // Workspace + header unchanged; Options still opens; only reads went to the server.
        if ([...document.querySelectorAll('#todayScroll .day-editor, #todayScroll .plan-editor')].map(x => x.innerHTML).join('') !== ws) out.push('Gantt workspace changed while the calendar was open');
        if ([...tb.querySelectorAll('button,a')].map(x => x.textContent.trim()).join('|') !== before) out.push('header buttons changed');
        tb.querySelector('[data-layout="scale"]').click(); await window.__settle(100);
        if (document.getElementById('typeSettings').classList.contains('hidden')) out.push('Options button stopped working');
        // Card subjects words box shows all its text (2026-11-27): full-width textarea, tall enough for the long default list.
        { const grp = document.querySelector('#typeSettings .ts-cats'); const wasOpen = grp && grp.classList.contains('open');
          if (grp && !wasOpen) document.getElementById('cardCatToggle').click(); await window.__settle(150);
          const ta = [...document.querySelectorAll('#cardCatList textarea.ts-cat-words')].sort((a, b) => b.value.length - a.value.length)[0];
          if (!ta) out.push('subject words box is not a textarea');
          else { const row = ta.closest('.ts-cat').getBoundingClientRect(), r = ta.getBoundingClientRect();
            if (r.width < row.width * 0.9 || ta.scrollHeight > ta.clientHeight + 4) out.push('subject words box cut off: ' + JSON.stringify([Math.round(r.width), Math.round(row.width), ta.scrollHeight, ta.clientHeight])); }
          if (grp && !wasOpen) document.getElementById('cardCatToggle').click(); }
        document.getElementById('closeTypeSettings').click();
        const writes = window.__calls.filter(c => /Calendar/i.test(c[0]) && c[0] !== 'getCalendarRange' && c[0] !== 'getMainCalendarEvents' && c[0] !== 'getCalendarPicker').map(c => c[0]);
        if (writes.length) out.push('calendar write calls: ' + writes.join(', '));
        if (!window.__calls.some(c => c[0] === 'getCalendarRange')) out.push('getCalendarRange never called');
        return out;
      }, !!view.isMobile);
      errs.push(...res);
      // End time always visible on timed events, even one-line / narrow ones (2026-11-21, Julius).
      { const hid = await pg.evaluate(() => [...document.querySelectorAll('#calPanel .fc-timegrid-event:not(.fc-event-mirror) .cp-tend')].filter(e => getComputedStyle(e).display === 'none').map(e => e.closest('.fc-event').textContent.slice(0, 30)));
        if (hid.length) errs.push('end time hidden on: ' + hid.join(' | ')); }
      // Title first (2026-11-30 night, Julius): every timed card with room shows part of its title, never just the time.
      { const bare = await pg.evaluate(() => [...document.querySelectorAll('#calPanel .fc-timegrid-event:not(.fc-event-mirror) .cp-evc')].filter(c => { const t = c.querySelector('.cp-ev-t'), r = c.getBoundingClientRect();
          return t && t.textContent.trim() && r.width > 50 && r.height > 8 && t.getBoundingClientRect().width < 12; }).map(c => c.textContent.slice(0, 30)));
        if (bare.length) errs.push('title squeezed out (time only) on: ' + bare.join(' | ')); }
      // Event card border = event color; a real tap outside the open card only closes it on touch (no focus →
      // no phone keyboard), while a mouse click still lands (2026-11-21, Julius).
      {
        const r0 = await pg.evaluate(async () => { const p = document.getElementById('calPanel'); if (!document.body.classList.contains('cal-open')) window.fwCalendar.open();
          for (let i = 0; i < 80 && !p.querySelector('.fc-timegrid-event .cp-ev'); i++) await new Promise(r => setTimeout(r, 50));
          await new Promise(r => setTimeout(r, 400));
          const ev = p.querySelector('.fc-timegrid-event:not(.fc-event-mirror)'); if (!ev) return { err: 'no event' };
          ev.click(); await new Promise(r => setTimeout(r, 120));
          const det = p.querySelector('[data-cal-detail]'); if (det.hidden) return { err: 'card did not open' };
          const evc = det.style.getPropertyValue('--evc'), bc = getComputedStyle(det).borderTopColor;
          const ta = document.createElement('textarea'); ta.id = '__tapTa'; ta.style.cssText = 'position:fixed;left:0;bottom:0;width:60px;height:40px;z-index:99999';
          document.body.appendChild(ta); const r = ta.getBoundingClientRect();
          return { evc, bc, x: r.left + 20, y: r.top + 20 }; });
        if (r0.err) errs.push('card tap-outside: ' + r0.err);
        else {
          if (!r0.evc || /154, 160, 166/.test(r0.bc)) errs.push('card border not the event color (' + r0.evc + ' / ' + r0.bc + ')');
          if (view.hasTouch) await pg.touchscreen.tap(r0.x, r0.y); else await pg.mouse.click(r0.x, r0.y);
          await settle(300);
          const r1 = await pg.evaluate(() => { const ta = document.getElementById('__tapTa'), f = document.activeElement === ta; ta.remove(); return { hidden: document.querySelector('#calPanel [data-cal-detail]').hidden, focused: f }; });
          if (!r1.hidden) errs.push('card tap-outside: card stayed open');
          if (view.hasTouch && r1.focused) errs.push('card tap-outside: touch tap also focused the field (keyboard would open)');
          if (!view.hasTouch && !r1.focused) errs.push('card click-outside: mouse click no longer reaches the field');
        }
      }
      // Real input on an event checkbox (2026-11-11 bug: element.click() passed, a real tap didn't toggle).
      {
        await pg.evaluate(async () => { const p = document.getElementById('calPanel'); if (!document.body.classList.contains('cal-open')) window.fwCalendar.open();
          for (let i = 0; i < 80 && !(p.querySelector('.fc-timegrid-event .cp-chk') && p.getBoundingClientRect().right <= innerWidth + 1); i++) await new Promise(r => setTimeout(r, 50));
          await new Promise(r => setTimeout(r, 400)); });
        const box = await pg.evaluate(() => { const ev = document.querySelector('#calPanel .fc-timegrid-event:not(.cp-done):not(.fc-event-mirror)'); if (!ev) return null;
          ev.setAttribute('data-realtap', '1'); window.__rtId = (ev.querySelector('.cp-ev') || {}).dataset?.ceId; ev.scrollIntoView({block: 'center'}); const r = ev.querySelector('.cp-chk').getBoundingClientRect(), hx = r.left + r.width / 2, hy = r.top + r.height / 2, hit = document.elementFromPoint(hx, hy); return { x: hx, y: hy, id: (ev.querySelector('.cp-ev') || {}).dataset?.ceId, hit: hit ? hit.tagName + '.' + String(hit.className).slice(0, 40) + (hit.parentElement ? ' < ' + String(hit.parentElement.className).slice(0, 40) : '') : 'none' }; });
        if (!box) errs.push('real tap: no timed event with a checkbox');
        else {
          const n0 = await pg.evaluate(() => window.__calls.filter(c => c[0] === 'setCalendarEventDone').length);
          if (view.hasTouch) await pg.touchscreen.tap(box.x, box.y); else await pg.mouse.click(box.x, box.y);
          await settle(700);
          const r = await pg.evaluate(n0 => ({ n: window.__calls.filter(c => c[0] === 'setCalendarEventDone').length - n0, det: !document.querySelector('#calPanel [data-cal-detail]').hidden }), n0);
          if (r.n !== 1) errs.push('real ' + (view.hasTouch ? 'tap' : 'click') + ' on a checkbox did not mark the event done (' + r.n + ' saves' + (r.det ? ', opened the details instead' : '') + '; hit ' + box.hit + ')');
          // Tap again = undo (and leaves the fixture as it was for the next phases).
          await settle(500);
          const b2 = await pg.evaluate(() => { const ev = document.querySelector('#calPanel .fc-timegrid-event[data-realtap].cp-done .cp-chk') || [...document.querySelectorAll('#calPanel .fc-timegrid-event.cp-done')].find(e => e.querySelector('.cp-ev')?.dataset.ceId === window.__rtId)?.querySelector('.cp-chk'); if (!ev) return null; ev.scrollIntoView({block: 'center'}); const r = ev.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
          if (!b2) errs.push('real tap: done event not drawn as done');
          else { if (view.hasTouch) await pg.touchscreen.tap(b2.x, b2.y); else await pg.mouse.click(b2.x, b2.y); await settle(900);
            const u = await pg.evaluate(() => ({ n: window.__calls.filter(c => c[0] === 'setCalendarEventDone' && c[1][3] === false).length, left: [...document.querySelectorAll('#calPanel .fc-timegrid-event.cp-done')].filter(e => e.querySelector('.cp-ev')?.dataset.ceId === window.__rtId).length }));
            if (u.n !== 1 || u.left) errs.push('real tap: second tap did not undo done (' + JSON.stringify(u) + ')'); }
          await pg.evaluate(async () => { window.__calls = window.__calls.filter(c => c[0] !== 'setCalendarEventDone'); document.querySelector('#calPanel [data-cal-close]')?.click(); await new Promise(r => setTimeout(r, 400)); });
        }
      }
      // Empty spot needs a double-tap / double-click to open New event (2026-11-30 night, Julius).
      {
        const pt = await pg.evaluate(() => { const l = document.querySelector('#calPanel .fc-timegrid-slot-lane[data-time="05:00:00"]'); if (!l) return null; l.scrollIntoView({block: 'center'});
          const r = l.getBoundingClientRect(), cols = [...document.querySelectorAll('#calPanel td.fc-timegrid-col[data-date]')].map(c => c.getBoundingClientRect()); const c = cols[cols.length - 1];
          return { x: (c ? c.left : r.left) + (c ? c.width : r.width) * 0.6, y: r.top + r.height / 2 }; });
        if (!pt) errs.push('double-tap: no 5:00 slot');
        else {
          const formOpen = () => pg.evaluate(() => { const f = document.querySelector('#calPanel [data-cal-form]'); return !!(f && !f.hidden && f.getBoundingClientRect().height); });
          if (view.hasTouch) await pg.touchscreen.tap(pt.x, pt.y); else await pg.mouse.click(pt.x, pt.y);
          await settle(600);
          if (await formOpen()) errs.push('double-tap: a single ' + (view.hasTouch ? 'tap' : 'click') + ' on empty space opened New event');
          await settle(200);
          if (view.hasTouch) { await pg.touchscreen.tap(pt.x, pt.y); await settle(120); await pg.touchscreen.tap(pt.x, pt.y); } else await pg.mouse.dblclick(pt.x, pt.y);
          await settle(600);
          if (!(await formOpen())) errs.push('double-tap: two quick ' + (view.hasTouch ? 'taps' : 'clicks') + ' on empty space did not open New event');
          await pg.keyboard.press('Escape'); await settle(300);
        }
      }
      // Phase 2 (2026-11-08): create / edit / delete on the main calendar, duplicates, failures, read-only repeats.
      const res2 = await pg.evaluate(async () => {
        const out = [], wait = ms => new Promise(r => setTimeout(r, ms));
        const until = async (f, ms = 4000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (f()) return true; await wait(40); } return false; };
        const panel = document.getElementById('calPanel'), det = panel.querySelector('[data-cal-detail]'), S = window.__cal;
        const calls = m => window.__calls.filter(c => c[0] === m);
        const evEl = t => [...panel.querySelectorAll('.fc-event')].find(x => x.textContent.includes(t));
        const byTitle = t => Object.values(S.ev).filter(e => e.title === t);
        const form = () => det.querySelector('[data-cal-form]');
        const set = (n, v) => { const el = form().elements[n]; if (el.type === 'checkbox') el.checked = v; else el.value = v; el.dispatchEvent(new Event('change', { bubbles: true })); };
        window.fwCalendar.open();
        await until(() => panel.querySelector('.fc-timegrid-event'));
        const api = window.fwCalendar.api();
        api.changeView('timeGridDay'); await window.__settle(200);
        const day = api.formatIso(api.getDate()).slice(0, 10);
        // Validation: empty title → message, no server call.
        window.fwCalendar.newEvent(); await wait(60);
        if (!form()) return ['+ New opened no form'];
        if (document.activeElement !== form().elements.title) out.push('title box not focused on + New');
        form().querySelector('[data-cal-save]').click(); await wait(60);
        if (!/title/i.test(det.querySelector('[data-cal-ferr]').textContent) || calls('calPanelCreateEvent').length) out.push('empty title was not blocked');
        // Create a timed event; double tap Save → one request, one event.
        set('title', 'Test lunch'); set('sd', day); set('ed', day); set('st', '11:00'); set('et', '12:00');
        const save = form().querySelector('[data-cal-save]'); save.click(); save.click();
        // Faster inserts (2026-11-30): the form closes and a stand-in shows at once; wait for the real (server) event.
        form()?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        if (!det.hidden) out.push('form did not close at once on save');
        if (!await until(() => byTitle('Test lunch').length && evEl('Test lunch') && !api.getEvents().some(e => /^fqtmp-/.test(e.id)))) out.push('created event not shown after save');
        if (calls('calPanelCreateEvent').length !== 1 || byTitle('Test lunch').length !== 1) out.push('double tap made ' + calls('calPanelCreateEvent').length + ' requests / ' + byTitle('Test lunch').length + ' events');
        if (!det.hidden) out.push('form stayed open after a good save');
        if (!/(^|[^\d:])11(:00)?\s?am/i.test((evEl('Test lunch') || {}).textContent || '')) out.push('created event not at 11:00');
        // Lost reply: the server made it, the app saw an error → Retry save with the same opId → still one event.
        window.__calLoseReply = 1;
        window.fwCalendar.newEvent(); await wait(60);
        set('title', 'Lost reply'); set('sd', day); set('ed', day); set('st', '16:00'); set('et', '17:00');
        form().querySelector('[data-cal-save]').click();
        if (!await until(() => /Not saved/.test(det.querySelector('[data-cal-ferr]')?.textContent || ''))) out.push('no save-failure message');
        if (!form() || form().elements.title.value !== 'Lost reply') out.push('failed save lost the typed text');
        const rb = form() && form().querySelector('[data-cal-save]');
        if (!rb || rb.disabled || !/Retry/.test(rb.textContent)) out.push('no Retry save button after failure');
        else { rb.click(); await until(() => det.hidden); }
        await until(() => evEl('Lost reply') && !api.getEvents().some(e => /^fqtmp-/.test(e.id)));
        if (byTitle('Lost reply').length !== 1) out.push('retry after a lost reply made ' + byTitle('Lost reply').length + ' events');
        // Plain failure → message, nothing created, then success.
        window.__calFailWrite = 1;
        window.fwCalendar.newEvent(); await wait(60);
        set('title', 'Fails first'); set('sd', day); set('ed', day); set('st', '18:00'); set('et', '18:30');
        form().querySelector('[data-cal-save]').click();
        await until(() => /Not saved/.test(det.querySelector('[data-cal-ferr]')?.textContent || ''));
        if (byTitle('Fails first').length) out.push('failed save still created an event');
        window.__calFailWrite = 0; form().querySelector('[data-cal-save]').click();
        await until(() => det.hidden && evEl('Fails first') && byTitle('Fails first').length && !api.getEvents().some(e => /^fqtmp-/.test(e.id))); // stand-in replaced by the real one
        if (byTitle('Fails first').length !== 1) out.push('save after failure: ' + byTitle('Fails first').length + ' events');
        // Edit right in the card (2026-11-15 13:08, Julius): no second window; same event id, new title + time
        // (end keeps the length), the card stays open on the saved event; ✎ just focuses the title.
        const id0 = byTitle('Test lunch')[0].eventId;
        const nCreate = calls('calPanelCreateEvent').length;
        evEl('Test lunch').click(); await wait(60);
        const qf = () => det.querySelector('[data-cal-qform]');
        if (!det.querySelector('[data-cal-edit]') || !qf()) out.push('no in-card edit on a main-calendar event');
        else {
          det.querySelector('.cp-etop [data-cal-edit]').click(); await wait(60);
          if (det.querySelector('[data-cal-form]')) out.push('✎ still opened a second edit window');
          if (document.activeElement !== qf().elements.title) out.push('✎ did not focus the title');
          if (qf().elements.title.value !== 'Test lunch' || qf().elements.st.value !== '11:00') out.push('card fields not prefilled');
          if (getComputedStyle(qf().querySelector('.cp-qsave')).display !== 'none') out.push('Save shows before any change');
          const q = (n, v) => { const el = qf().elements[n]; el.dispatchEvent(new FocusEvent('focusin', { bubbles: true })); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
          q('title', 'Lunch moved'); q('st', '12:00');
          if (qf().elements.et.value !== '13:00') out.push('moving the start did not keep the length: end ' + qf().elements.et.value);
          if (getComputedStyle(qf().querySelector('.cp-qsave')).display === 'none') out.push('no Save after a change');
          qf().querySelector('[data-cal-qsave]').click();
          await until(() => byTitle('Lunch moved').length && !det.hidden && qf() && qf().elements.title.value === 'Lunch moved');
          const e = byTitle('Lunch moved')[0];
          if (!e || e.eventId !== id0) out.push('in-card edit changed the event id (or lost it)');
          else if (!/T12:00/.test(e.start)) out.push('in-card edit did not move the start to 12:00: ' + e.start);
          if (det.hidden || !qf()) out.push('card did not stay open after saving');
          if (calls('calPanelCreateEvent').length !== nCreate || calls('calPanelUpdateEvent').length !== 1) out.push('in-card edit did not update in place (create calls ' + (calls('calPanelCreateEvent').length - nCreate) + ', updates ' + calls('calPanelUpdateEvent').length + ')');
          det.querySelector('[data-cal-detail-close]').click(); await wait(60);
        }
        // Delete (12/2 fast delete): a one-off event leaves at once, no confirm; Undo brings it back with no request;
        // a second delete sends one request when the Undo window closes.
        evEl('Lunch moved').click(); await wait(60);
        det.querySelector('[data-cal-del]').click(); await wait(80);
        if (det.querySelector('[data-cal-del-yes]')) out.push('one-off delete still asks to confirm');
        if (evEl('Lunch moved')) out.push('deleted event not gone at once');
        if (calls('calPanelDeleteEvent').length) out.push('delete sent before the Undo window closed');
        window.fwUndo.undo(); await until(() => evEl('Lunch moved'));
        if (!evEl('Lunch moved') || calls('calPanelDeleteEvent').length) out.push('Undo did not bring the event back');
        evEl('Lunch moved').click(); await wait(60);
        det.querySelector('[data-cal-del]').click(); await wait(60);
        window.fwUndo.flush();
        await until(() => det.hidden && !evEl('Lunch moved') && calls('calPanelDeleteEvent').length && !byTitle('Lunch moved').length);
        if (byTitle('Lunch moved').length || evEl('Lunch moved')) out.push('deleted event still there');
        if (calls('calPanelDeleteEvent').length !== 1) out.push('delete sent ' + calls('calPanelDeleteEvent').length + ' requests');
        // Google-style popup (2026-11-14, Julius): notes shown; one-tap All day ⇄ timed keeps the card open and comes
        // back to the old time; color swatch saves; ⋮ → Duplicate makes a copy.
        {
          evEl('Dentist').click(); await wait(60);
          if (!/insurance card/.test(det.textContent) || !det.querySelector('.cp-desc a')) out.push('popup: notes / link not shown');
          if (!det.querySelector('.cp-etop [data-cal-edit]') || !det.querySelector('.cp-etop [data-cal-del]')) out.push('popup: no edit / delete icons on top');
          // 2026-12-03 (Julius): the one-tap All day button is gone (the card's All day switch does it); quick buttons = one row.
          if (det.querySelector('[data-cal-act="allday"]')) out.push('popup: one-tap All day button still shown');
          { const q = det.querySelector('.cp-equick'); if (q) { const k = [...q.children].map(b => b.getBoundingClientRect()), b0 = k[0]; if (k.some(r => r.top >= b0.bottom - 1)) out.push('popup: quick buttons wrap to 2 rows'); } } // a child starting below the first one's bottom = a 2nd row (12/5: the color dot is shorter than the buttons)
          const sw = det.querySelector('[data-cal-act="color"][data-c="5"]');
          if (!sw) out.push('popup: no color swatches');
          else {
            sw.click();
            await until(() => calls('calPanelSetColor').length && !det.hidden && det.querySelector('[data-cal-act="color"][data-c="5"].on'), 3000);
            if (!calls('calPanelSetColor').length) out.push('popup: color not saved');
            else if (det.hidden) out.push('popup: card closed after a color change');
          }
          const nD = byTitle('Dentist').length;
          det.querySelector('[data-cal-act="more"]').click(); await wait(40);
          const dup = det.querySelector('[data-cal-act="dup"]');
          if (!dup) out.push('popup: no Duplicate in ⋮');
          else { dup.click(); await until(() => byTitle('Dentist').length > nD, 3000); if (byTitle('Dentist').length !== nD + 1) out.push('popup: Duplicate made ' + (byTitle('Dentist').length - nD)); }
          await window.__settle(200);
          if (!det.hidden) det.querySelector('[data-cal-detail-close]').click();
          await wait(40);
        }
        // Move to today / tomorrow (2026-11-23, Julius): same time and length, all-day stays all-day; each button only
        // when the event isn't already on that day; none on a done event.
        {
          const Lx = luxon.DateTime, Z = 'America/Los_Angeles', api = window.fwCalendar.api();
          const td = Lx.now().setZone(Z).toISODate(), tm = Lx.fromISO(td).plus({days: 1}).toISODate(), z = s => Lx.fromISO(s, {zone: Z});
          const vd = api.view.activeStart.toISOString().slice(0, 10), vz = Lx.fromISO(vd).toISODate();
          if (vz !== td) out.push('move: docked view is not on today (' + vd + ')');
          else {
            const iso = s => z(s).toISO({suppressMilliseconds: true});
            S.ev.mv1 = {id: 'mv1|' + z(td + 'T14:00').toMillis(), eventId: 'mv1', title: 'Move me', allDay: false, start: iso(td + 'T14:00'), end: iso(td + 'T14:45'), startMs: z(td + 'T14:00').toMillis(), color: '#039be5', colorId: '', cal: 'Main', calId: 'main', editable: true};
            S.ev.mv2 = {id: 'mv2|' + z(td).toMillis(), eventId: 'mv2', title: 'Move day', allDay: true, start: td, end: tm, startMs: z(td).toMillis(), color: '#039be5', colorId: '', cal: 'Main', calId: 'main', editable: true};
            api.refetchEvents();
            await until(() => evEl('Move me') && evEl('Move day'), 3000);
            const btn = k => det.querySelector('[data-cal-act="' + k + '"]');
            evEl('Old chore') && evEl('Old chore').click(); await wait(60);
            if (!det.hidden && (btn('mvtoday') || btn('mvtomorrow'))) out.push('move: a done event shows move buttons');
            if (!det.hidden) det.querySelector('[data-cal-detail-close]').click(); await wait(40);
            await until(() => evEl('Move me'), 3000); // a background re-read can redraw the events (flake 12/10)
            if (!evEl('Move me')) { api.refetchEvents(); await until(() => evEl('Move me') && evEl('Move day'), 3000); } // one re-read retry: an older read in flight can land last (under load)
            if (!evEl('Move me')) { out.push('move: Move me not shown'); return out; }
            evEl('Move me').click(); await wait(60);
            if (btn('mvtoday')) out.push('move: today\'s event shows Move to today');
            if (!btn('mvtomorrow')) out.push('move: no Move to tomorrow on a today event');
            else {
              btn('mvtomorrow').click();
              await until(() => String(S.ev.mv1.start).startsWith(tm), 3000);
              const e = S.ev.mv1;
              if (!String(e.start).startsWith(tm + 'T14:00') || !String(e.end).startsWith(tm + 'T14:45') || e.allDay) out.push('move: tomorrow did not keep 2:00–2:45 ' + e.start + ' ' + e.end);
            }
            await window.__settle(200); if (!det.hidden) det.querySelector('[data-cal-detail-close]').click(); await wait(40);
            evEl('Move day').click(); await wait(60);
            if (!btn('mvtomorrow')) out.push('move: no Move to tomorrow on an all-day event');
            else {
              btn('mvtomorrow').click();
              await until(() => S.ev.mv2.start === tm, 3000);
              if (S.ev.mv2.start !== tm || S.ev.mv2.end !== Lx.fromISO(tm).plus({days: 1}).toISODate() || !S.ev.mv2.allDay) out.push('move: all-day tomorrow wrong ' + JSON.stringify([S.ev.mv2.start, S.ev.mv2.end, S.ev.mv2.allDay]));
            }
            await window.__settle(200); if (!det.hidden) det.querySelector('[data-cal-detail-close]').click(); await wait(40);
            // Back: on tomorrow's view, the moved event offers Move to today (and not tomorrow).
            api.next(); await until(() => evEl('Move me'), 3000);
            if (!evEl('Move me')) out.push('move: moved event not on tomorrow');
            else {
              evEl('Move me').click(); await wait(60);
              if (btn('mvtomorrow')) out.push('move: tomorrow\'s event shows Move to tomorrow');
              if (!btn('mvtoday')) out.push('move: no Move to today on a tomorrow event');
              else {
                btn('mvtoday').click();
                await until(() => String(S.ev.mv1.start).startsWith(td), 3000);
                if (!String(S.ev.mv1.start).startsWith(td + 'T14:00') || !String(S.ev.mv1.end).startsWith(td + 'T14:45')) out.push('move: today did not keep 2:00–2:45 ' + S.ev.mv1.start);
              }
              await window.__settle(200); if (!det.hidden) det.querySelector('[data-cal-detail-close]').click(); await wait(40);
            }
            delete S.ev.mv1; delete S.ev.mv2;
            api.today(); api.refetchEvents(); await window.__settle(300);
          }
        }
        // Read-only: a repeating event and an Events-calendar event have no Edit / Delete.
        for (const t of ['Standup', 'Gig']) {
          const el = evEl(t); if (!el) { out.push(t + ' not shown'); continue; }
          el.click(); await wait(60);
          if (det.querySelector('[data-cal-edit],[data-cal-del]')) out.push(t + ' is editable but should be read-only');
          if (!/read-only/.test(det.textContent)) out.push(t + ' has no read-only note');
          det.querySelector('[data-cal-detail-close]').click(); await wait(40);
        }
        if (calls('calPanelUpdateEvent').some(c => /^[rg]-/.test(c[1][0].eventId))) out.push('a read-only event was sent for update');
        // Esc closes the form, not the panel.
        window.fwCalendar.newEvent(); await wait(60);
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await wait(60);
        if (!det.hidden || !document.body.classList.contains('cal-open')) out.push('Esc on the form did not just close the form');
        // Typing in the form never reaches the workspace's own key shortcuts.
        window.fwCalendar.newEvent(); await wait(60);
        let leaked = 0; const spy = () => leaked++; document.addEventListener('keydown', spy);
        form().elements.title.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));
        document.removeEventListener('keydown', spy);
        if (leaked) out.push('typing in the form reached the workspace key handlers');
        det.querySelector('[data-cal-detail-close]').click();
        if (Object.values(S.ev).some(e => e.reminders)) out.push('new event has reminders on');
        panel.querySelector('[data-cal-close]').click(); await window.__settle(320);
        return out;
      });
      errs.push(...res2.map(x => 'phase 2: ' + x));
      // Phase 3a (2026-11-08): daily plan — link (never copy) Urgent / Undated / Keep In Mind / events, limits,
      // rank, target, done sync both ways, Schedule = one all-day event, Move to date keeps the id, remove.
      const res3 = await pg.evaluate(async () => {
        const out = [], wait = ms => new Promise(r => setTimeout(r, ms));
        const until = async (f, ms = 4000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (f()) return true; await wait(40); } return false; };
        const panel = document.getElementById('calPanel'), det = panel.querySelector('[data-cal-detail]'), S = window.__cal;
        const calls = m => window.__calls.filter(c => c[0] === m);
        const planRow = t => [...panel.querySelectorAll('.cp-pi')].find(x => x.querySelector('.cp-ptt').textContent.includes(t));
        const groupOf = t => { const r = planRow(t); return r && r.closest('[data-plan-group]').dataset.planGroup; };
        const rows = () => S.plan || [];
        const pick = async (text, g) => {
          det.querySelector('[data-plan-act=addgroup][data-g=' + g + ']').click();
          const b = [...det.querySelectorAll('[data-plan-act=pick]')].find(x => x.querySelector('span').textContent === text);
          if (!b) { out.push('+ Add list has no "' + text + '"'); return; }
          b.click(); await until(() => planRow(text)); await wait(60);
        };
        window.fwCalendar.open();
        // Plan is hidden until the toolbar's Plan button opens it (2026-11-08).
        await until(() => panel.querySelector('.fc-cpPlan-button'));
        if (!panel.querySelector('.cp-plan.folded')) out.push('plan not hidden by default');
        panel.querySelector('.fc-cpPlan-button').click(); await wait(60);
        if (!await until(() => panel.querySelector('[data-plan-group=big]'))) return ['plan section never loaded: ' + panel.querySelector('[data-plan-body]').textContent];
        const api = window.fwCalendar.api(); api.changeView('timeGridDay'); api.today(); await window.__settle(300);
        const day = api.formatIso(api.getDate()).slice(0, 10);
        await until(() => calls('getPlan').some(c => c[1][0] === day));
        if (!/Pick up to 3/.test(panel.querySelector('[data-plan-group=big]').textContent)) out.push('empty Big Three has no hint');
        if (panel.querySelector('[data-plan-group=stretch]')) out.push('Stretch is tabled but still shown');
        // + Add lists every source.
        panel.querySelector('[data-plan-act=add]').click(); await wait(80);
        const listText = det.textContent;
        for (const [src, t] of [['Next Steps', 'Pay rent'], ['Undated Tasks', 'Fix bike'], ['Tracks', 'Gloves'], ['Events this day', 'Dentist']])
          if (!listText.includes(src) || !listText.includes(t)) out.push('+ Add misses ' + src + ' / ' + t);
        if (/Bait/.test(listText)) out.push('+ Add lists a finished Keep In Mind item');
        const todayLine = () => [...document.querySelectorAll('#todayScroll .day-editor .check-line')].find(l => l.textContent.trim() === 'Pay rent');
        const nLines = document.querySelectorAll('#todayScroll .day-editor .check-line').length;
        await pick('Pay rent', 'big');
        await pick('Fix bike', 'big');
        await pick('Gloves', 'next');
        await pick('Dentist', 'next');
        det.querySelector('[data-cal-detail-close]').click(); await wait(60);
        const tid = todayLine() && todayLine().dataset.tid;
        if (!tid || !/^m-/.test(tid)) out.push('planned Gantt line got no task id');
        if (document.querySelectorAll('#todayScroll .day-editor .check-line').length !== nLines) out.push('planning copied a line into Today');
        const r1 = rows().find(x => x.ref === 'tid:' + tid);
        if (!r1 || r1.group !== 'big' || r1.date) out.push('Plan row for Pay rent wrong (Big Three is standing, no date): ' + JSON.stringify(r1));
        if (!rows().some(x => x.ref === 'tid:m-a' && x.group === 'next' && !x.date)) out.push('Keep In Mind item not linked by its id in Next Up');
        if (!rows().some(x => /^cal:b-/.test(x.ref) && x.group === 'next')) out.push('event not linked as cal: ref in the Waiting list');
        if (groupOf('Pay rent') !== 'big' || groupOf('Gloves') !== 'next' || groupOf('Dentist') !== 'next') out.push('plan groups drawn wrong');
        // Adding the same task again moves it, never a second row.
        panel.querySelector('[data-plan-act=add]').click(); await wait(60);
        await pick('Gloves', 'backlog');
        det.querySelector('[data-cal-detail-close]').click(); await wait(60);
        if (rows().filter(x => x.ref === 'tid:m-a').length !== 1 || rows().find(x => x.ref === 'tid:m-a').group !== 'backlog') out.push('re-adding made a duplicate or did not move');
        // Big Three holds 3: a 4th is refused without a server call.
        panel.querySelector('[data-plan-act=add]').click(); await wait(60);
        await pick('Book trip', 'big');
        const nSave = calls('planSave').length;
        det.querySelector('[data-plan-act=addgroup][data-g=big]').click();
        const ev4 = [...det.querySelectorAll('[data-plan-act=pick]')].find(x => /Old chore|Standup|All-day A/.test(x.textContent));
        if (ev4) { ev4.click(); await window.__settle(100); }
        det.querySelector('[data-cal-detail-close]').click(); await wait(60);
        if (calls('planSave').length !== nSave || rows().filter(x => x.group === 'big').length !== 3) out.push('Big Three took a 4th item');
        if (!/full/.test(panel.querySelector('[data-plan-body]').textContent)) out.push('no "full" message for a 4th Big Three item');
        // Rank: ▼ on #1 swaps it with #2.
        planRow('Pay rent').querySelector('[data-plan-act=down]').click();
        await until(() => calls('planSave').some(c => c[1][0].type === 'order'));
        await window.__settle(100);
        const order = [...panel.querySelectorAll('[data-plan-group=big] .cp-ptt')].map(x => x.textContent);
        if (!/Fix bike/.test(order[0]) || !/Pay rent/.test(order[1])) out.push('reorder did not swap: ' + order.join(' | '));
        // Target on a Big Three item.
        planRow('Fix bike').querySelector('[data-plan-act=target]').click(); await wait(60);
        det.querySelector('[data-plan-target-in]').value = 'tires pumped';
        det.querySelector('[data-plan-act=tsave]').click();
        await until(() => /🎯 tires pumped/.test(planRow('Fix bike')?.textContent || ''));
        if (!/🎯 tires pumped/.test(planRow('Fix bike')?.textContent || '')) out.push('target not saved / shown');
        // Done from the plan ticks the real Gantt line (and back).
        const cb = planRow('Pay rent').querySelector('[data-plan-done]');
        cb.click(); await window.__settle(200);
        if (!todayLine() || !todayLine().querySelector('input').checked) out.push('plan tick did not tick the Today line');
        todayLine().querySelector('input').click(); await window.__settle(500);
        if (planRow('Pay rent').querySelector('[data-plan-done]').checked) out.push('unticking in Today did not untick the plan row');
        // A Keep In Mind item ticks its item.
        panel.querySelector('[data-plan-act=bkfold]').click(); await wait(60);
        const kb = planRow('Gloves')?.querySelector('[data-plan-done]');
        if (!kb) out.push('Backlog did not open'); else { kb.click(); await window.__settle(150); if (!(window.focusFindItem('m-a') || {}).d) out.push('plan tick did not finish the Keep In Mind item'); }
        // Schedule… a Gantt task → one all-day event, again → moved (same event).
        planRow('Fix bike').querySelector('[data-plan-act=more]').click(); await wait(60);
        det.querySelector('[data-plan-date]').value = day; det.querySelector('[data-plan-act=sched]').click();
        await until(() => det.hidden && /📅/.test(planRow('Fix bike')?.textContent || ''));
        const sch = Object.values(S.ev).filter(e => e.title === 'Fix bike');
        if (sch.length !== 1 || !sch[0].allDay || sch[0].start !== day || !sch[0].tag) out.push('Schedule did not make one tagged all-day event: ' + JSON.stringify(sch));
        const later = luxon.DateTime.fromISO(day).plus({ days: 2 }).toISODate();
        planRow('Fix bike').querySelector('[data-plan-act=more]').click(); await wait(60);
        det.querySelector('[data-plan-date]').value = later; det.querySelector('[data-plan-act=sched]').click();
        await until(() => det.hidden); await window.__settle(200);
        const sch2 = Object.values(S.ev).filter(e => e.title === 'Fix bike');
        if (sch2.length !== 1 || sch2[0].eventId !== sch[0].eventId || sch2[0].start !== later) out.push('rescheduling made a second event or did not move it');
        // Tick an event in the plan → Graphite; Move to date keeps its id.
        const dRow = planRow('Dentist'), did = rows().find(x => /^cal:b-/.test(x.ref)).ref.slice(4);
        dRow.querySelector('[data-plan-done]').click();
        await until(() => calls('setCalendarEventDone').length);
        await window.__settle(150);
        if (S.ev[did].colorId !== '8') out.push('ticking an event in the plan did not make it Graphite');
        planRow('Dentist').querySelector('[data-plan-act=more]').click(); await wait(60);
        det.querySelector('[data-plan-date]').value = later; det.querySelector('[data-plan-act=move]').click();
        await until(() => det.hidden); await window.__settle(200);
        if (!S.ev[did] || S.ev[did].start.slice(0, 10) !== later || !/09:00/.test(S.ev[did].start)) out.push('Move to date lost the event, its id or its time: ' + JSON.stringify(S.ev[did]));
        // Remove from plan → row gone, task untouched.
        planRow('Fix bike').querySelector('[data-plan-act=more]').click(); await wait(60);
        det.querySelector('[data-plan-act=remove]').click(); await until(() => !planRow('Fix bike'));
        if (rows().some(x => x.ref === 'tid:' + (backlogCell()?.querySelector('.check-line')?.dataset.tid || 'x'))) out.push('remove left the row');
        if (!backlogCell() || !/Fix bike/.test(backlogCell().textContent)) out.push('remove touched the task itself');
        // Fold persists; nothing on the calendar was created besides the Schedule event.
        panel.querySelector('[data-plan-act=fold]').click(); await wait(60);
        if (!panel.querySelector('.cp-plan.folded') || panel.querySelector('.cp-pi')) out.push('plan did not fold');
        panel.querySelector('[data-plan-act=fold]').click(); await wait(60);
        if (calls('calPanelCreateEvent').length > 5) out.push('planning created calendar events through the event form');
        panel.querySelector('[data-cal-close]').click(); await window.__settle(320);
        return out;
      });
      errs.push(...res3.map(x => 'phase 3a: ' + x));
      // Phase 3b (2026-11-08): real gestures — mouse on desktop, touch (hold 400 ms, then drag) on the phone.
      // Move in place (same id), resize, timed ↔ all-day, Graphite / repeating / Events locked, failed save snaps
      // back, plan rows dropped on the timeline (task length or 30 min; one event per task, moved on a second drop).
      {
        const out = [], phone = !!view.isMobile, cdp = phone ? await ctx.newCDPSession(pg) : null;
        const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(p => ({ x: Math.round(p.x), y: Math.round(p.y) })) });
        const gesture = async (a, b, hold = phone ? 600 : 0) => {
          const steps = 14;
          if (phone) {
            await touch('touchStart', [a]); await pg.waitForTimeout(hold);
            for (let i = 1; i <= steps; i++) { await touch('touchMove', [{ x: a.x + (b.x - a.x) * i / steps, y: a.y + (b.y - a.y) * i / steps }]); await pg.waitForTimeout(25); }
            await pg.waitForTimeout(80); await touch('touchEnd', []);
          } else {
            await pg.mouse.move(a.x, a.y); await pg.mouse.down(); await pg.waitForTimeout(hold || 30);
            for (let i = 1; i <= steps; i++) { await pg.mouse.move(a.x + (b.x - a.x) * i / steps, a.y + (b.y - a.y) * i / steps); await pg.waitForTimeout(20); }
            await pg.waitForTimeout(60); await pg.mouse.up();
          }
          await settle(400);
        };
        const ev = (k) => pg.evaluate(k => { const e = window.__cal.ev[k]; return e ? Object.assign({}, e) : null; }, k);
        const calls = m => pg.evaluate(m => window.__calls.filter(c => c[0] === m).length, m);
        const waitIdle = () => pg.waitForFunction(() => !/Saving/.test(document.querySelector('#calPanel [data-cal-state]').textContent), null, { timeout: 4000 }).catch(() => {});
        // Point helpers (viewport coordinates). Slots / events are scrolled into the middle first.
        const slotPt = (d, t) => pg.evaluate(([d, t]) => {
          const lane = document.querySelector('#calPanel .fc-timegrid-slot-lane[data-time="' + t + ':00"]'), col = document.querySelector('#calPanel .fc-timegrid-col[data-date="' + d + '"]');
          if (!lane || !col) return null;
          const l = lane.getBoundingClientRect(), c = col.getBoundingClientRect(); return { x: c.left + c.width / 2, y: l.top + 4 };
        }, [d, t]);
        const allDayPt = d => pg.evaluate(d => { const c = document.querySelector('#calPanel .fc-daygrid-body .fc-daygrid-day[data-date="' + d + '"]'); if (!c) return null; const r = c.getBoundingClientRect(); return { x: r.left + r.width * 0.6, y: r.top + r.height / 2 }; }, d);
        const evPt = (title, where = 'top') => pg.evaluate(([t, w]) => {
          const el = [...document.querySelectorAll('#calPanel .fc-event:not(.fc-event-mirror)')].find(x => x.textContent.includes(t)); if (!el) return null;
          if (w === 'middle') { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
          if (w === 'resizer') { const z = el.querySelector('.fc-event-resizer-end'); if (!z) return null; const r = z.getBoundingClientRect(); return r.height ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; }
          const r = el.getBoundingClientRect(); return { x: r.left + Math.min(30, r.width / 2), y: r.top + Math.min(8, r.height / 3), drag: el.classList.contains('fc-event-draggable') };
        }, [title, where]);
        // Scroll the timeline so time t sits in the middle (all positions are read after this, never mid-scroll).
        const center = t => pg.evaluate(t => { const lane = document.querySelector('#calPanel .fc-timegrid-slot-lane[data-time="' + t + ':00"]'); if (!lane) return; const sc = lane.closest('.fc-scroller'), r = sc.getBoundingClientRect(); sc.scrollTop += lane.getBoundingClientRect().top - r.top - r.height / 2; }, t).then(() => settle(120));
        const setup = await pg.evaluate(async () => {
          const wait = ms => new Promise(r => setTimeout(r, ms));
          window.fwCalendar.open(); await window.__settle(400);
          const api = window.fwCalendar.api(); api.changeView('timeGridDay'); api.today(); api.incrementDate({ days: 5 });
          for (let i = 0; i < 60 && !document.querySelector('#calPanel .fc-timegrid-event'); i++) await wait(50);
          await window.__settle(300);
          // Fold the plan so the timeline has room for the event tests (it's unfolded again for the plan-row drops).
          const plan = document.querySelector('#calPanel .cp-plan'); if (plan && !plan.classList.contains('folded')) document.querySelector('#calPanel [data-plan-act=fold]').click();
          await window.__settle(200); api.updateSize(); await window.__settle(100);
          return api.formatIso(api.getDate()).slice(0, 10);
        });
        const day = setup;
        // Locked: done (Graphite), repeating, Events calendar are not draggable; editable ones are.
        for (const [t, want] of [['Dentist', true], ['Old chore', false], ['Standup', false], ['Gig', false], ['All-day A', true]]) {
          const p = await evPt(t); if (!p) { out.push(t + ' not on the calendar'); continue; }
          if (p.drag !== want) out.push(t + (want ? ' is not draggable' : ' is draggable but should be locked'));
        }
        // Move: Dentist 9:00 → 10:30, same id, 1 hour kept.
        await center('10:00');
        let a = await evPt('Dentist'), b = await slotPt(day, '10:30');
        if (a && b) {
          await gesture(a, { x: b.x, y: b.y + 2 }); await waitIdle(); await settle(200);
          const e = await ev('b-' + day);
          if (!e || !/T10:30/.test(e.start) || !/T11:30/.test(e.end) || e.allDay) out.push('drag did not move Dentist to 10:30–11:30 in place: ' + JSON.stringify(e && [e.start, e.end]));
          if (await calls('calPanelCreateEvent') > 5 || await calls('calPanelDeleteEvent') > 1) out.push('a move created or deleted events');
        } else out.push('could not find Dentist or the 10:30 slot');
        // Resize: bottom edge 11:30 → 12:30 (touch: hold first to select the event, then drag the handle). (These two holds stay on settle: FullCalendar's touch select passes 4/4 that way and failed 2/2 with a fixed 600 ms, 12/10.)
        await center('11:00');
        if (phone) { const p = await evPt('Dentist', 'middle'); await touch('touchStart', [p]); await settle(600);
          await touch('touchEnd', [p]); await settle(300); await pg.evaluate(() => { const d = document.querySelector('#calPanel [data-cal-detail]'); if (!d.hidden) d.querySelector('[data-cal-detail-close]').click();
            // 2026-11-13: a hold now also opens the hold menu (🗑 Delete); check it, then shut it the way a tap outside would.
            const m = document.querySelector('.urg-picker'), del = m && m.querySelector('.urg-del'); if (del) del.click();
            // 12/2 fast delete: no confirm; the event leaves with a 10 s Undo, which brings it back here.
            const toast = document.querySelector('[data-bl-undo]'); window.__holdMenuDel = !!(del && toast && !toast.hidden && /Deleted/.test(toast.textContent)); if (window.fwUndo && window.fwUndo.current()) window.fwUndo.undo(); const m2 = document.querySelector('.urg-picker'); if (m2) m2.remove(); }); await settle(100);
          await waitIdle(); await settle(300);
          // Hold again to select it for the resize (the Undo redraw cleared the selection).
          { const p2 = await evPt('Dentist', 'middle'); await touch('touchStart', [p2]); await settle(600); await touch('touchEnd', [p2]); await settle(300);
            await pg.evaluate(() => { const d = document.querySelector('#calPanel [data-cal-detail]'); if (!d.hidden) d.querySelector('[data-cal-detail-close]').click(); document.querySelectorAll('.urg-picker').forEach(m => m.remove()); }); await settle(100); }
          if (!(await pg.evaluate(() => window.__holdMenuDel))) out.push('hold on Dentist → 🗑 Delete did not delete it with Undo'); }
        else { const p = await evPt('Dentist'); await pg.mouse.move(p.x, p.y + 10); await settle(150); }
        const rz = await evPt('Dentist', 'resizer'), s1 = await slotPt(day, '11:30'), s2 = await slotPt(day, '12:00');
        if (!rz || !s1) out.push('no resize handle on Dentist');
        else {
          await gesture(rz, { x: rz.x, y: rz.y + 2 * (s2.y - s1.y) }, phone ? 60 : 0); await waitIdle(); await settle(200);
          const e = await ev('b-' + day);
          if (!e || !/T10:30/.test(e.start) || !/T12:30/.test(e.end)) out.push('resize did not end Dentist at 12:30: ' + JSON.stringify(e && [e.start, e.end]));
        }
        // Fill gaps (2026-11-24): next day (fresh seed). ⇕ → tap 8:30, tap 14:00 → Dentist (9–10) stretches to the done
        // Old chore's 1:00 start; done / repeating / Events calendar untouched; no new-event form; Undo puts 10:00 back.
        {
          const day2 = await pg.evaluate(async () => { const api = window.fwCalendar.api(); api.incrementDate({ days: 1 }); await new Promise(r => setTimeout(r, 400)); window.__fwFillMain = 'main'; return api.formatIso(api.getDate()).slice(0, 10); });
          await waitIdle(); await settle(200);
          const nCreate = await calls('calPanelCreateEvent'), f0 = await pg.evaluate(() => window.__fwFill || 0);
          const btnOk = await pg.evaluate(() => { const b = document.querySelector('#calPanel .fc-cpFill-button'); if (!b) return false; b.click(); return b.classList.contains('cp-on'); });
          if (!btnOk) out.push('fill gaps: no ⇕ button in the header, or it did not turn on');
          await center('09:00'); let p1 = await slotPt(day2, '08:30'); if (p1) await pg.mouse.click(p1.x, p1.y + 2); await settle(150);
          await center('13:30'); let p2 = await slotPt(day2, '14:00'); if (p2) await pg.mouse.click(p2.x, p2.y + 2);
          await pg.waitForFunction(f0 => (window.__fwFill || 0) > f0, f0, { timeout: 4000 }).catch(() => out.push('fill gaps: taps did not run a fill'));
          await waitIdle(); await settle(200);
          const d = await ev('b-' + day2), c = await ev('c-' + day2), r2 = await ev('r-' + day2), g = await ev('g-' + day2);
          if (!d || !/T09:00/.test(d.start) || !/T13:00/.test(d.end)) out.push('fill gaps: Dentist not 9:00–1:00 ' + JSON.stringify(d && [d.start, d.end]));
          if (!c || !/T13:30/.test(c.end) || !r2 || !/T15:15/.test(r2.end) || !g || !/T21:00/.test(g.end)) out.push('fill gaps: touched a done / repeating / other-calendar event');
          if (await calls('calPanelCreateEvent') !== nCreate) out.push('fill gaps: a tap opened / made a new event');
          const f1 = await pg.evaluate(() => { document.querySelector('[data-fill-bar] [data-fill-b]').click(); return window.__fwFill || 0; });
          await pg.waitForFunction(f1 => (window.__fwFill || 0) > f1, f1, { timeout: 4000 }).catch(() => out.push('fill gaps: Undo did not run'));
          await waitIdle(); const d2 = await ev('b-' + day2);
          if (!d2 || !/T10:00/.test(d2.end)) out.push('fill gaps: Undo did not put Dentist back to 10:00 ' + JSON.stringify(d2 && d2.end));
          if (await pg.evaluate(() => window.fwCalendar.fill.active())) out.push('fill gaps: still picking after the fill');
          await pg.evaluate(async () => { delete window.__fwFillMain; const b = document.querySelector('[data-fill-bar]'); if (b) b.hidden = true; window.fwCalendar.api().incrementDate({ days: -1 }); await new Promise(r => setTimeout(r, 400)); });
          await waitIdle(); await settle(200);
        }
        // Redraw under a held finger (2026-11-28): a background re-read landing during the hold (before any drag copy)
        // used to redraw the events and swap the held one out, so the pickup failed (the CI phone 'needed its retry').
        if (phone) {
          await center('11:00'); const p = await evPt('Dentist', 'middle');
          if (p) {
            await pg.evaluate(() => { const el = [...document.querySelectorAll('#calPanel .fc-event')].find(x => x.textContent.includes('Dentist')); if (el) el.dataset.smokeHeld = '1'; });
            await touch('touchStart', [p]); await pg.waitForTimeout(150);
            const held = await pg.evaluate(() => { const n0 = window.__fwRedrawHeld || 0; window.__smokeRan = window.__fwRedrawRan || 0; window.fwCalendar.redraw(); return { blocked: (window.__fwRedrawHeld || 0) > n0, same: !!document.querySelector('#calPanel .fc-event[data-smoke-held]') }; });
            await touch('touchEnd', []); await settle(150);
            await pg.evaluate(() => { const d = document.querySelector('#calPanel [data-cal-detail]'); if (d && !d.hidden) d.querySelector('[data-cal-detail-close]').click(); document.querySelectorAll('.urg-picker').forEach(m => m.remove()); });
            // The held-back redraw runs once the finger is up (retry every 1.5 s): let it finish before the next step.
            await pg.waitForFunction(() => (window.__fwRedrawRan || 0) > window.__smokeRan, null, { timeout: 5000 }).catch(() => out.push('the held-back redraw never ran after the finger lifted'));
            await waitIdle(); await settle(400);
            await pg.evaluate(() => { const d = document.querySelector('#calPanel [data-cal-detail]'); if (d && !d.hidden) d.querySelector('[data-cal-detail-close]').click(); document.querySelectorAll('.urg-picker').forEach(m => m.remove()); });
            if (!held.blocked || !held.same) out.push('a redraw ran under a finger held on an event: ' + JSON.stringify(held));
          } else out.push('could not find Dentist for the held-redraw check');
        }
        // Timed → all-day row.
        // The 2.6 s ✓ flash line above the calendar hides on its own timer; mid-drag that shifts the rows 32 px (settle,
        // 2026-12-10: the old fixed sleeps happened to outlast it). Let it clear first.
        await pg.waitForFunction(() => document.querySelector('#calPanel [data-cal-state]').hidden, null, { timeout: 8000 }).catch(() => {});
        await center('11:00');
        a = await evPt('Dentist'); b = await allDayPt(day);
        if (a && b) { await gesture(a, b); await waitIdle(); await settle(200);
          let e = await ev('b-' + day);
          // CI-only flake (2026-11-25, failed 2 of ~10 CI runs, never locally): the drag sometimes lands short of the
          // all-day row on the CI runner. One retry from fresh positions; a real break still fails twice.
          if (!e || !e.allDay || e.start !== day) {
            console.log('  ↻ calendar 3b: timed → all-day needed its retry (' + JSON.stringify(e && [e.allDay, e.start]) + ')'); // grep CI logs for "needed its retry"
            await center('11:00'); await settle(300);
            const a2 = await evPt('Dentist'), b2 = await allDayPt(day);
            if (a2 && b2) { await gesture(a2, b2); await waitIdle(); await settle(300); e = await ev('b-' + day); }
          }
          if (!e || !e.allDay || e.start !== day) out.push('timed → all-day failed: ' + JSON.stringify(e && [e.allDay, e.start, e.end])); }
        // All-day → 9:00 slot (gets 15 min).
        await center('09:00');
        a = await evPt('All-day A'); b = await slotPt(day, '09:00');
        if (a && b) { await gesture(a, { x: b.x, y: b.y + 2 }); await waitIdle(); await settle(200);
          const e = await ev('a-' + day); if (!e || e.allDay || !/T09:00/.test(e.start) || !/T09:15/.test(e.end)) out.push('all-day → 9:00–9:15 timed failed: ' + JSON.stringify(e && [e.allDay, e.start, e.end])); }
        // Done (Graphite) can't be dragged: nothing sent, nothing changed.
        const nMove = await calls('calPanelMoveEvent'), chore0 = await ev('c-' + day);
        await center('14:30');
        a = await evPt('Old chore'); b = await slotPt(day, '16:00');
        if (a && b) { await gesture(a, b); await settle(200);
          const e = await ev('c-' + day); if (await calls('calPanelMoveEvent') !== nMove || !e || e.start !== chore0.start) out.push('a done (Graphite) event moved'); }
        // Failed save: the event snaps back and a message shows.
        // A long touch on the locked event above can open its details instead of dragging it.
        // Close that overlay before targeting the next event, and prove a write was attempted.
        await pg.evaluate(() => { const detail=document.querySelector('#calPanel [data-cal-detail]');if(!detail.hidden)detail.querySelector('[data-cal-detail-close]').click(); });
        await settle(100);
        await pg.evaluate(() => { window.__calFailWrite = 1; });
        await center('10:00');
        a = await evPt('All-day A'); b = await slotPt(day, '11:00');
        if (a && b) { const attempts=await calls('calPanelMoveEvent');await gesture(a, { x: b.x, y: b.y + 2 });
          if(await calls('calPanelMoveEvent')===attempts)out.push('failed-move gesture sent no write');
          await pg.waitForFunction(() => /put it back/.test(document.querySelector('#calPanel [data-cal-state]').textContent), null, { timeout: 4000 }).catch(() => out.push('no "put it back" message after a failed move'));
          const e = await ev('a-' + day); if (!/T09:00/.test(e.start)) out.push('failed move changed the event');
          const shown = await pg.evaluate(() => { const el = [...document.querySelectorAll('#calPanel .fc-timegrid-event:not(.fc-event-mirror)')].find(x => /All-day A/.test(x.textContent)); return el ? el.textContent : ''; });
          if (!/(^|[^\d:])9(:00)?(\s?am|\s?–\s?9:15)/i.test(shown)) out.push('failed move did not snap back on screen: ' + shown); } // 9am or the full 9 – 9:15am range (2026-12-03: no re-read after a save now, so the card can keep its 2-line form)
        await pg.evaluate(() => { window.__calFailWrite = 0; });
        await settle(5300);
        // Plan rows → timeline: unfold, add a Gantt task to Big Three, drop it on 14:00 → one 30-min event; then onto
        // the all-day row → the same event, now all-day.
        const added = await pg.evaluate(async () => {
          const wait = ms => new Promise(r => setTimeout(r, ms)), panel = document.getElementById('calPanel'), det = panel.querySelector('[data-cal-detail]');
          if (panel.querySelector('.cp-plan.folded')) panel.querySelector('[data-plan-act=fold]').click();
          await window.__settle(300); panel.querySelector('[data-plan-act=add]').click(); await window.__settle(100);
          det.querySelector('[data-plan-act=addgroup][data-g=big]').click();
          const b = [...det.querySelectorAll('[data-plan-act=pick]')].find(x => x.querySelector('span').textContent === 'Book trip'); if (!b) return 'no Book trip in + Add';
          b.click(); for (let i = 0; i < 60 && !document.querySelector('#calPanel .cp-pi[data-plan-drag]'); i++) await wait(50);
          det.querySelector('[data-cal-detail-close]').click(); await window.__settle(100); window.fwCalendar.api().updateSize(); await window.__settle(150);
          return [...panel.querySelectorAll('.cp-pi[data-plan-drag]')].some(x => /Book trip/.test(x.textContent)) ? '' : 'Book trip row is not draggable';
        });
        if (added) out.push(added);
        else {
          const rowPt = () => pg.evaluate(() => { const row = [...document.querySelectorAll('#calPanel .cp-pi[data-plan-drag]')].find(x => /Book trip/.test(x.textContent)), el = row && row.querySelector('.cp-ptt'); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.left + Math.min(40, r.width / 2), y: r.top + r.height / 2 }; });
          const before = await calls('planSchedule');
          a = await rowPt(); await center('14:00'); b = await slotPt(day, '14:00'); a = await rowPt();
          if (!a || !b) out.push('plan row or 14:00 slot not reachable');
          else {
            await gesture(a, { x: b.x, y: b.y + 2 }); await waitIdle(); await settle(300);
            const made = await pg.evaluate(() => Object.values(window.__cal.ev).filter(e => e.title === 'Book trip'));
            if (await calls('planSchedule') !== before + 1) out.push('dropping a plan row sent ' + (await calls('planSchedule') - before) + ' schedule calls');
            if (made.length !== 1 || made[0].allDay || !/T14:00/.test(made[0].start) || !/T14:30/.test(made[0].end) || made[0].reminders) out.push('plan drop did not make one 14:00–14:30 event (reminders off): ' + JSON.stringify(made.map(e => [e.start, e.end])));
            const id0 = made[0] && made[0].eventId;
            a = await rowPt(); b = await allDayPt(day);
            if (a && b) { await gesture(a, b); await waitIdle(); await settle(300);
              const m2 = await pg.evaluate(() => Object.values(window.__cal.ev).filter(e => e.title === 'Book trip'));
              if (m2.length !== 1 || m2[0].eventId !== id0 || !m2[0].allDay) out.push('second drop made a duplicate or did not move it to all-day: ' + JSON.stringify(m2.map(e => [e.eventId, e.allDay, e.start])));
              const link = await pg.evaluate(() => (window.__cal.plan.find(x => /Book trip/.test(x.title) && x.event) || {}).event || '');
              if (!m2[0] || link !== m2[0].eventId + '@' + m2[0].startMs) out.push('plan row link not updated after the move: ' + link); }
            // A failed drop says so and creates nothing.
            await pg.evaluate(() => { window.__calFailWrite = 1; });
            const n0 = await pg.evaluate(() => Object.keys(window.__cal.ev).length);
            await center('16:00'); a = await rowPt(); b = await slotPt(day, '16:00');
            if (a && b) { await gesture(a, { x: b.x, y: b.y + 2 });
              await pg.waitForFunction(() => /nothing changed/.test(document.querySelector('#calPanel [data-cal-state]').textContent), null, { timeout: 4000 }).catch(() => out.push('no message after a failed plan drop'));
              if (await pg.evaluate(() => Object.keys(window.__cal.ev).length) !== n0) out.push('failed plan drop changed events'); }
            await pg.evaluate(() => { window.__calFailWrite = 0; });
          }
        }
        if (await pg.evaluate(() => document.querySelectorAll('#calPanel .fc-event-mirror').length)) out.push('a drag mirror was left behind');
        await pg.evaluate(() => document.querySelector('#calPanel [data-cal-close]').click()); await settle(320);
        errs.push(...out.map(x => 'phase 3b: ' + x));
      }
      const shot = process.argv.indexOf('--shot');
      // Big Three strip (2026-11-08): standing list at the top of Today; hold-menu add, ★ on a card, bubble-up confirm.
      const res4 = await pg.evaluate(async () => {
        const out = [], wait = ms => new Promise(r => setTimeout(r, ms));
        const until = async (f, ms = 4000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (f()) return true; await wait(50); } return false; };
        const S = window.__cal, strip = document.getElementById('b3Strip'), rows = () => (S.plan || []);
        if (!window.fwBig) return ['no Big Three strip API'];
        window.fwBig.load();
        if (!await until(() => !strip.hidden)) return ['strip never showed'];
        const big = rows().filter(x => x.group === 'big');
        if (strip.querySelectorAll('.b3-r').length !== big.length) out.push('strip rows ' + strip.querySelectorAll('.b3-r').length + ' ≠ Big Three rows ' + big.length);
        if (strip.closest('#todayPane') == null || strip.nextElementSibling.id !== 'todayScroll') out.push('strip not at the top of Today');
        // Clear the Big Three, then add through the hold menu (right-click a task's checkbox).
        for (const x of big) { window.fwBig.remove(x.ref); await until(() => !rows().some(y => y.id === x.id)); await wait(30); }
        const line = [...document.querySelectorAll('#todayScroll .day-editor .check-line')].find(l => l.textContent.trim() === 'Walk dog');
        if (!line) return out.concat('no Walk dog line');
        line.querySelector('input').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 50, clientY: 50 }));
        await wait(80);
        const b3 = [...document.querySelectorAll('.urg-picker .urg-b3row button')].find(b => /Big Three/.test(b.textContent));
        if (!b3) return out.concat('hold menu has no ★ Big Three');
        b3.click();
        if (!await until(() => line.dataset.tid && rows().some(x => x.ref === 'tid:' + line.dataset.tid && x.group === 'big' && !x.date))) out.push('hold menu did not add a standing Big Three row');
        await until(() => [...strip.querySelectorAll('.b3-t')].some(t => t.textContent === 'Walk dog'));
        if (document.querySelectorAll('#todayScroll .check-line').length && [...document.querySelectorAll('#todayScroll .check-line')].filter(l => l.textContent.trim() === 'Walk dog').length !== 1) out.push('adding copied the task');
        // ★ on a Reference card → project row.
        const card = [...document.querySelectorAll('#referenceTree .ref-cell-wrapper')].find(w => /Undated Tasks/.test(w.textContent));
        card.querySelector(':scope > [data-b3]').click();
        if (!await until(() => rows().some(x => x.ref === 'card:r-und' && x.group === 'big'))) out.push('★ on a card did not add a project');
        await until(() => strip.textContent.includes('📁'));
        // Waiting list + bubble up: tick Walk dog in the strip → "Move up" → ✓ moves the waiting item into the slot.
        const wl = rows().filter(x => x.group === 'next').sort((a, b) => a.rank - b.rank)[0];
        if (!wl) out.push('no waiting item to move up');
        const cb = [...strip.querySelectorAll('.b3-r')].find(r => /Walk dog/.test(r.textContent))?.querySelector('[data-b3-done]');
        if (!cb) return out.concat('strip task has no checkbox');
        cb.click();
        if (!line.querySelector('input').checked) out.push('strip tick did not tick the real task');
        if (wl) {
          if (!await until(() => strip.querySelector('.b3-up'))) out.push('no move-up suggestion after finishing a Big Three task');
          else {
            strip.querySelector('[data-b3-act=up]').click();
            if (!await until(() => rows().some(x => x.id === wl.id && x.group === 'big') && !rows().some(x => x.ref === 'tid:' + line.dataset.tid))) out.push('move up did not swap: ' + JSON.stringify(rows()));
          }
        }
        if (strip.getBoundingClientRect().height > 140) out.push('strip too tall: ' + strip.getBoundingClientRect().height);
        return out;
      });
      errs.push(...res4.map(x => 'Big Three strip: ' + x));
      // Resizable calendar (2026-11-08): drag the left edge → narrower, saved, restored after reload (desktop + phone).
      {
        await pg.evaluate(() => window.fwCalendar.open()); await settle(400);
        const g = await pg.evaluate(() => { const r = document.querySelector('#calPanel [data-cal-resize]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: document.getElementById('calPanel').getBoundingClientRect().width }; });
        await pg.mouse.move(g.x, g.y); await pg.mouse.down(); await pg.mouse.move(g.x + 200, g.y, { steps: 6 }); await pg.mouse.up();
        const w1 = await pg.evaluate(() => document.getElementById('calPanel').getBoundingClientRect().width);
        if (Math.abs(w1 - Math.max(280, g.w - 200)) > 12) errs.push('resize: drag did not narrow the calendar (' + g.w + ' → ' + w1 + ')');
        // 2026-12-01 (flake 11/28, 679 → 880): wait for the save itself before reloading, then poll the width after
        // reopening (the open slide / first layout can still be settling at a fixed 400 ms) instead of one fixed read.
        const savedW = await pg.waitForFunction(() => Number(localStorage.getItem('fw.calWidth')) || 0, null, { timeout: 2000 }).then(h => h.jsonValue()).catch(() => 0);
        if (!savedW) errs.push('resize: width not saved after the drag (' + w1 + ')');
        else if (Math.abs(savedW - w1) > 3) errs.push('resize: saved width ' + savedW + ' ≠ shown ' + w1);
        await pg.reload(); await settle(2500);
        await pg.evaluate(() => window.fwCalendar.open());
        const w2 = await pg.waitForFunction(w => { const x = document.getElementById('calPanel').getBoundingClientRect().width; return Math.abs(x - w) <= 3 ? x : 0; }, w1, { timeout: 3000 })
          .then(h => h.jsonValue()).catch(() => pg.evaluate(() => document.getElementById('calPanel').getBoundingClientRect().width));
        if (Math.abs(w2 - w1) > 3) errs.push('resize: width not restored after reload (' + w1 + ' → ' + w2 + ', saved ' + savedW + ', style ' + await pg.evaluate(() => document.getElementById('calPanel').style.width || '-') + ', stored now ' + await pg.evaluate(() => localStorage.getItem('fw.calWidth')) + ', panels ' + await pg.evaluate(() => document.querySelectorAll('#calPanel').length) + ')'); // D17 diag
      }
      // Hold to quick add (2026-11-22, Julius): hold on empty space in a half-calendar all-day cell → blank row in that
      // cell; type + Enter = all-day task on that day; a quick tap still opens New event (touch) / no row.
      {
        await pg.evaluate(async () => { const cal = window.fwCalendar.api(); cal.changeView('timeGridDay', '2026-11-20'); await new Promise(r => setTimeout(r, 400)); });
        const c = await pg.evaluate(() => { const d = document.querySelector('#calPanel .fc-timegrid .fc-daygrid-day[data-date="2026-11-20"]'); if (!d) return null;
          const b = d.getBoundingClientRect(); return { x: b.x + b.width - 30, y: b.bottom - 4 }; });
        if (!c) errs.push('hold add: all-day cell not found');
        else {
          if (name === 'phone') {
            const cdp = await pg.context().newCDPSession(pg);
            await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: c.x, y: c.y }] }); await pg.waitForTimeout(900);
            await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
          } else { await pg.mouse.move(c.x, c.y); await pg.mouse.down(); await pg.waitForTimeout(900); await pg.mouse.up(); }
          await settle(300);
          const st = await pg.evaluate(() => ({ row: !!document.querySelector('#calPanel .cp-adqa[data-adqa="2026-11-20"] input'), form: !!document.querySelector('#calPanel [data-cal-form]:not([hidden])') && !document.querySelector('#calPanel .cp-detail[hidden]') }));
          if (!st.row) errs.push('hold add: no blank row after a hold');
          else {
            await pg.keyboard.type('Held task'); await pg.keyboard.press('Enter'); await settle(900);
            const ok = await pg.evaluate(() => Object.values(window.__cal.ev).some(e => e.title === 'Held task' && e.allDay && String(e.start).slice(0, 10) === '2026-11-20'));
            if (!ok) errs.push('hold add: Enter did not make the all-day task');
            const still = await pg.evaluate(() => { const i = document.querySelector('#calPanel .cp-adqa input'); return !!i && i.value === ''; });
            if (!still) errs.push('hold add: blank row not ready for the next one');
            await pg.keyboard.press('Escape'); await settle(150);
            if (await pg.evaluate(() => !!document.querySelector('#calPanel .cp-adqa'))) errs.push('hold add: Esc did not close the row');
          }
          // Tap to quick add (2026-11-23, Julius): a plain tap / click on the empty all-day cell opens the same row (no form).
          await settle(800);
          const c2 = await pg.evaluate(() => { const d = document.querySelector('#calPanel .fc-timegrid .fc-daygrid-day[data-date="2026-11-20"]'); const b = d.getBoundingClientRect(); return { x: b.x + b.width - 30, y: b.bottom - 4 }; });
          if (name === 'phone') { const cdp = await pg.context().newCDPSession(pg);
            await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: c2.x, y: c2.y }] }); await pg.waitForTimeout(60);
            await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await settle(120); // double-tap (2026-11-30 night)
            await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: c2.x, y: c2.y }] }); await pg.waitForTimeout(60);
            await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
          } else { await pg.mouse.dblclick(c2.x, c2.y); }
          await settle(400);
          const tp = await pg.evaluate(() => ({ row: !!document.querySelector('#calPanel .cp-adqa[data-adqa="2026-11-20"] input'), focus: !!(document.activeElement && document.activeElement.closest && document.activeElement.closest('.cp-adqa')), form: !!document.querySelector('#calPanel [data-cal-form]') && !document.querySelector('#calPanel .cp-detail[hidden]') }));
          if (!tp.row) errs.push('tap add: no blank row after a tap');
          else {
            if (tp.form) errs.push('tap add: New event form opened too');
            if (!tp.focus) errs.push('tap add: row not focused');
            await pg.keyboard.type('Tapped task'); await pg.keyboard.press('Enter'); await settle(900);
            const ok = await pg.evaluate(() => Object.values(window.__cal.ev).some(e => e.title === 'Tapped task' && e.allDay && String(e.start).slice(0, 10) === '2026-11-20'));
            if (!ok) errs.push('tap add: Enter did not make the all-day task');
            await pg.keyboard.press('Escape'); await settle(150);
          }
        }
        await pg.evaluate(() => window.fwCalendar.api().today());
      }
      // Real tap on a timer box (2026-12-22, Julius: "doesn't open"): on touch the tap's own click landed on the new card's
      // backdrop and closed it. Synthetic events (04) can't show that, so this one is a real touch / click.
      for (const [what, title] of [['entry', 'Tap timer'], ['block', 'Tap one, Tap two']]) {
        const box = await pg.evaluate(async ([what, title]) => {
          const T = window.fwTimer, seen = new Set(T.events().map(e => e.blk));
          if (what === 'block') window.fwSwBlock(title); else T.swStart(title);
          const id = (T.events().find(e => e.act === 'start' && !seen.has(e.blk)) || {}).blk; if (!id) return null;
          T.swEdit(id, { a: Date.now() - 30 * 6e4 });
          const bar = () => [...document.querySelectorAll('#calPanel .cp-swl-bar.on')].find(b => b.textContent.includes(title));
          for (let i = 0; i < 60 && !bar(); i++) await new Promise(r => setTimeout(r, 50));
          if (!bar()) return { id }; bar().scrollIntoView({ block: 'center' }); await window.__settle(300);
          const r = bar().getBoundingClientRect(); return { id, bid: bar().dataset.bid || '', x: r.left + r.width / 2, y: r.top + r.height / 2 };
        }, [what, title]);
        if (!box || box.x == null) errs.push('timer tap: no box for the ' + what);
        else {
          if (view.hasTouch) await pg.touchscreen.tap(box.x, box.y); else await pg.mouse.click(box.x, box.y);
          await settle(400);
          if (!await pg.evaluate(w => !!document.querySelector(w === 'block' ? '.tm-cardwrap .tm-bcard' : '.tm-cardwrap .tm-card'), what)) errs.push('timer tap: ' + what + ' card did not stay open');
          else { // the next tap on the backdrop still closes it
            // 12/30: the screen behind a timer card isn't dimmed; a running block's Start field survives the 1 s tick (it was redrawn every second)
            const bg = await pg.evaluate(() => getComputedStyle(document.querySelector('.tm-card-bg')).backgroundColor); if (bg !== 'rgba(0, 0, 0, 0)') errs.push('timer card: background is dimmed (' + bg + ')');
            if (what === 'block') {
              await pg.evaluate(() => { const i = window.__bt = document.querySelector('.tm-bcard [data-bt="a"]'); i.focus(); }); await settle(2300);
              if (!await pg.evaluate(() => window.__bt.isConnected && document.activeElement === window.__bt)) errs.push('timer block card: Start field was redrawn while in use');
              else {
                const r = await pg.evaluate(async () => { const T = window.fwTimer, n0 = T.events().length, i = window.__bt, [h, m] = i.value.split(':').map(Number), t = (h * 60 + m + 1435) % 1440;
                  i.value = String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); const v = i.value; i.dispatchEvent(new Event('change', { bubbles: true })); await window.__settle(1200);
                  const keep = i.isConnected && i.value === v; i.blur(); await window.__settle(1200); const j = document.querySelector('.tm-bcard [data-bt="a"]');
                  return { n: T.events().slice(n0).filter(e => e.item === 'swa').length, keep, after: j && j.value === v }; });
                if (r.n !== 1 || !r.keep || !r.after) errs.push('timer block card: Start change while running ' + JSON.stringify(r));
              }
            }
            const vp = pg.viewportSize(), q = { x: vp.width / 2, y: vp.height - 6 };
            if (view.hasTouch) await pg.touchscreen.tap(q.x, q.y); else await pg.mouse.click(q.x, q.y);
            await settle(300);
            if (await pg.evaluate(() => !!document.querySelector('.tm-cardwrap'))) errs.push('timer tap: backdrop tap did not close the ' + what + ' card');
            if (what === 'block') { // 12/30: tapping the running task's name box = type there, no card
              const t = await pg.evaluate(() => { const i = [...document.querySelectorAll('#calPanel :is(.cp-tmdv,.cp-tmrv) .cp-tm-it.run .cp-tm-iin')].find(n => n.offsetWidth); if (!i) return null; i.scrollIntoView({ block: 'nearest' }); const r = i.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
              if (!t) errs.push('timer: no name box for the running task');
              else { if (view.hasTouch) await pg.touchscreen.tap(t.x, t.y); else await pg.mouse.click(t.x, t.y); await settle(300);
                await pg.keyboard.type('zz'); await settle(1300);
                const o = await pg.evaluate(() => { const a = document.activeElement; return { card: !!document.querySelector('.tm-cardwrap'), box: a.matches('.cp-tm-iin'), v: a.value || '' }; });
                if (o.card || !o.box || !o.v.includes('zz')) errs.push('timer: tap on the task name did not just type ' + JSON.stringify(o)); }
            }
          }
        }
        await pg.evaluate(async ([id, bid]) => { document.querySelectorAll('.tm-cardwrap [data-tc="cancel"]').forEach(b => b.click()); if (id) { const T = window.fwTimer; T.swStop(); if (bid) window.fwSwDropBlock(bid); T.swDel(id); } await window.__settle(1100); }, [box && box.id, box && box.bid]);
      }
      // Linked tasks (2026-11-23, Julius): a task line dropped on the calendar = an event linked by data-tid; the line
      // stays; drop again = another occurrence; badge counts done; renaming either side renames the other.
      if (name === 'desktop') {
        const lk = await pg.evaluate(async () => { window.__lkSrc = null;
          const wait = ms => new Promise(r => setTimeout(r, ms)), out = [];
          const cal = window.fwCalendar.api(); cal.changeView('timeGridDay', '2026-11-20'); await window.__settle(600);
          document.querySelector('[data-ctab="focus"]')?.click(); await window.__settle(600);
          const kimEd = document.querySelector('#kimScroll .kim-editor');
          if (!kimEd) return ['no Keep In Mind editor'];
          { // Tracks indent (12/12: 21 px a level, 17 px checkbox)
            kimEd.insertAdjacentHTML('beforeend', '<div class="check-line" data-level="2" data-smk-th><input type="checkbox"><span class="check-text">Thread sub</span></div>');
            const th = kimEd.querySelector('[data-smk-th]'), cs = getComputedStyle(th), bf = getComputedStyle(th.querySelector('.check-text'), '::before'); // 12/6 13:40: check lines draw them on .check-text
            // 12/9 21:27 (Julius): thread lines removed, indent 15 px a level (level 2 = 30), checkbox 13 px
            if (parseFloat(cs.marginLeft) !== 36) out.push('Tracks level 2 indent is ' + cs.marginLeft + ' (want 36px = 2 × 18, Prev match 12/16)');
            if (bf.content !== 'none' && /gradient/.test(bf.backgroundImage)) out.push('Tracks thread lines still drawn');
            { const lbf = getComputedStyle(th, '::before'); if (/gradient/.test(lbf.backgroundImage)) out.push('Tracks line ::before still draws thread lines'); }
            { const cb = th.querySelector('input').getBoundingClientRect(); if (Math.round(cb.width) !== 17) out.push('Tracks checkbox is ' + Math.round(cb.width) + ' px (want 17)'); }
            { // 12/9 21:36: box centered on the first text line (task + subtask, short + wrapped)
              kimEd.insertAdjacentHTML('beforeend', '<div class="check-line" data-level="0" data-smk-al><input type="checkbox"><span class="check-text">Align task</span></div><div class="check-line" data-level="1" data-smk-al><input type="checkbox"><span class="check-text">Align sub ' + 'long words '.repeat(30) + '</span></div>');
              kimEd.querySelectorAll('[data-smk-al]').forEach(l => { const cb = l.querySelector('input').getBoundingClientRect(), t = l.querySelector('.check-text'), r = document.createRange();
                r.setStart(t.firstChild, 0); r.setEnd(t.firstChild, 1); const f = r.getClientRects()[0], tc = f.top + f.height / 2, cc = cb.top + cb.height / 2;
                if (Math.abs(tc - cc) > 1.5) out.push('Tracks box off its text line by ' + Math.round((cc - tc) * 10) / 10 + ' px (level ' + l.dataset.level + ', ' + getComputedStyle(l).display + ' ' + getComputedStyle(l).lineHeight + '/' + getComputedStyle(t).lineHeight + ')'); });
              kimEd.querySelectorAll('[data-smk-al]').forEach(l => l.remove()); }
            { // 12/9 22:23: no title band; white titles (dark). Subtask fold: right end until 12/13 (PR 90 moved it left of the box)
              kimEd.insertAdjacentHTML('beforeend', '<div class="check-line" data-level="0" data-tlsub="1" data-tlon="o" data-smk-fd><input type="checkbox"><span class="check-text">Fold task</span></div>');
              const fl = kimEd.querySelector('[data-smk-fd]'), fb = getComputedStyle(fl, '::before');
              if (fb.order === '99') out.push('Tracks subtask fold still at the right end (want left, PR 90)');
              const tl = kimEd.querySelector('[data-tl="1"]');
              if (tl) { const bg = getComputedStyle(tl).backgroundColor; if (!/rgba\(0, 0, 0, 0\)|transparent/.test(bg)) out.push('Tracks title band still shaded: ' + bg); }
              fl.remove(); }
            th.remove(); }
          kimEd.insertAdjacentHTML('beforeend', '<div class="check-line" data-level="0"><input type="checkbox"><span class="check-text">Wax board</span></div>');
          const src = [...kimEd.querySelectorAll('.check-line')].find(l => l.textContent.trim() === 'Wax board');
          if (!src) return ['no source line'];
          const ed = src.closest('.kim-editor'), name0 = src.textContent.trim();
          const lane = document.querySelector('#calPanel .fc-timegrid-slot-lane[data-time="11:00:00"]'), col = document.querySelector('#calPanel .fc-timegrid-col[data-date="2026-11-20"]');
          if (!lane || !col) return ['no lane / column'];
          const sc = lane.closest('.fc-scroller'); sc.scrollTop += lane.getBoundingClientRect().top - sc.getBoundingClientRect().top - 60; await window.__settle(150);
          const lr = lane.getBoundingClientRect(), cr = col.getBoundingClientRect();
          const t = window.fwCalTaskTarget(cr.left + cr.width / 2, lr.top + 2);
          if (!t || t.allDay || t.time !== '11:00' || t.date !== '2026-11-20') out.push('timed target ' + JSON.stringify(t));
          window.fwCalTaskDrop(src, ed, t); await window.__settle(900);
          const tid = src.dataset.tid, mine = () => Object.values(window.__cal.ev).filter(e => e.tid && e.tid === tid);
          if (!tid || mine().length !== 1 || mine()[0].allDay || mine()[0].title !== name0) out.push('timed drop made ' + JSON.stringify(mine()));
          else { const e = mine()[0], mins = (Date.parse(e.end) - Date.parse(e.start)) / 60000; if (mins !== 30) out.push('timed length ' + mins); }
          const ad = document.querySelector('#calPanel .fc-timegrid .fc-daygrid-day[data-date="2026-11-20"]'), ar = ad.getBoundingClientRect();
          const t2 = window.fwCalTaskTarget(ar.right - 20, ar.bottom - 4);
          if (!t2 || !t2.allDay || t2.date !== '2026-11-20') out.push('all-day target ' + JSON.stringify(t2));
          window.fwCalTaskDrop(src, ed, t2); await window.__settle(900);
          if (mine().length !== 2 || !mine().some(e => e.allDay)) out.push('second drop: ' + mine().length);
          if (src.dataset.tid !== tid || !src.isConnected || src.textContent.trim() !== name0) out.push('source line changed by the drop');
          // Batched ↑ (2026-12-11): the first drop goes at once (alone), the next ones within 1 s = ONE calPanelCreateMany.
          { await window.__settle(1100); const n1 = window.__calls.filter(c => c[0] === 'calPanelCreateEvent').length, nm = window.__calls.filter(c => c[0] === 'calPanelCreateMany').length;
            kimEd.insertAdjacentHTML('beforeend', ['one', 'two', 'three'].map(x => '<div class="check-line" data-level="0"><input type="checkbox"><span class="check-text">Batch ' + x + '</span></div>').join(''));
            const bl = [...kimEd.querySelectorAll('.check-line')].filter(l => /^Batch (one|two|three)$/.test(l.textContent.trim()));
            bl.forEach(l => window.fwCalTaskDrop(l, ed, t2));
            const first = window.__calls.filter(c => c[0] === 'calPanelCreateEvent').length - n1; await window.__settle(1600);
            const made = Object.values(window.__cal.ev).filter(e => /^Batch (one|two|three)$/.test(e.title));
            const many = window.__calls.filter(c => c[0] === 'calPanelCreateMany').slice(nm), singles = window.__calls.filter(c => c[0] === 'calPanelCreateEvent').length - n1;
            if (first !== 1 || singles !== 1 || many.length !== 1 || (many[0][1][0] || []).length !== 2 || made.length !== 3)
              out.push('batched drops: ' + JSON.stringify({ first, singles, many: many.length, made: made.length }));
            // Undo after the save landed = the new event is deleted.
            const ones = () => Object.values(window.__cal.ev).filter(e => e.title === 'Batch one').length, n4 = ones();
            const d4 = window.fwCalTaskDrop(bl[0], ed, t2); await window.__settle(1400);
            const n5 = ones(); window.fwCalTaskUndo(d4); await window.__settle(600);
            if (n5 !== n4 + 1 || ones() !== n4) out.push('undo after save: ' + JSON.stringify({ before: n4, made: n5, after: ones() }));
            bl.forEach(l => l.remove()); }
          window.fwLinkRefresh(); await window.__settle(300);
          const css = (document.getElementById('fwLinkCss') || {}).textContent || '';
          if (!css.includes('"' + tid + '"') || !/0\/2/.test(css)) out.push('badge: ' + css.slice(0, 160));
          // Renamed on the calendar → the line follows, and the other occurrence too.
          const e0 = mine().find(e => !e.allDay); e0.title = name0 + ' warm';
          window.fwCalendar.refresh(); await window.__settle(1500);
          if (src.textContent.trim() !== name0 + ' warm') out.push('calendar rename did not reach the line: ' + src.textContent.trim());
          if (!mine().every(e => e.title === name0 + ' warm')) out.push('other occurrence not renamed: ' + mine().map(e => e.title).join(' | '));
          // Renamed on the line → open events follow.
          src.querySelector('.check-text').textContent = name0 + ' (pair)';
          window.fwLinkRefresh(); await window.__settle(600);
          if (!mine().every(e => e.title === name0 + ' (pair)' && e.tt === name0 + ' (pair)')) out.push('line rename did not reach events: ' + mine().map(e => e.title).join(' | '));
          // Badge also counts the database copy (days not loaded here); never the same event twice.
          window.fwCalCopyLinked = () => [{id: 'lk-copy-1', tid, title: 'x', allDay: true, start: '2027-01-05', end: '2027-01-06', startMs: Date.parse('2027-01-05T08:00:00Z'), done: true},
            Object.assign({}, mine()[0])];
          window.fwLinkRefresh(); await window.__settle(300);
          let css2 = (document.getElementById('fwLinkCss') || {}).textContent || '';
          if (!/1\/3 ✓/.test(css2)) out.push('copy badge: ' + css2.slice(0, 200));
          delete window.fwCalCopyLinked; window.fwLinkRefresh(); await window.__settle(300);
          // Tap the badge (just after the text) → the calendar goes to the occurrence's day.
          cal.gotoDate('2026-11-05'); await window.__settle(400); window.__fwLinkJumped = null;
          const tx = src.querySelector('.check-text'), rg = document.createRange(); rg.selectNodeContents(tx);
          const lr2 = [...rg.getClientRects()].pop(), bx = lr2.right + 12, by = lr2.top + lr2.height / 2;
          tx.dispatchEvent(new MouseEvent('click', {bubbles: true, cancelable: true, clientX: bx, clientY: by}));
          await window.__settle(700);
          const at = cal.view.currentStart, atDay = at.getFullYear() + '-' + String(at.getMonth() + 1).padStart(2, '0') + '-' + String(at.getDate()).padStart(2, '0');
          if (!window.__fwLinkJumped || window.__fwLinkJumped.tid !== tid || atDay !== '2026-11-20' || !window.fwCalendar.isFull()) out.push('badge tap (full ' + window.fwCalendar.isFull() + '): ' + JSON.stringify(window.__fwLinkJumped) + ' view ' + atDay);
          // A tap in the middle of the text is a normal tap (no jump).
          window.__fwLinkJumped = null;
          tx.dispatchEvent(new MouseEvent('click', {bubbles: true, cancelable: true, clientX: lr2.left + 4, clientY: by}));
          await window.__settle(200);
          if (window.__fwLinkJumped) out.push('text tap jumped');
          window.__lkSrc = {tid, name: name0 + ' (pair)'};
          return out;
        });
        lk.forEach(x => errs.push('linked: ' + x));
        // Real gesture: hold the line, drag it onto 2 pm.
        const pts = await pg.evaluate(async () => {
          const w = ms => new Promise(r => setTimeout(r, ms)), ws = document.getElementById('workspace');
          window.fwCalendar.close(); await window.__settle(900); if (window.fwCeRedraw) window.fwCeRedraw(); await window.__settle(500); ws.scrollLeft = ws.scrollWidth; await window.__settle(500); // docked: middle + calendar
          window.fwCalendar.api().changeView('timeGridDay', '2026-11-20'); await window.__settle(500);
          window.__probe = {docked: window.fwCalendar.isDocked()};
          const src = [...document.querySelectorAll('#kimScroll .check-line')].find(l => l.dataset.tid === (window.__lkSrc || {}).tid);
          const lane = document.querySelector('#calPanel .fc-timegrid-slot-lane[data-time="14:00:00"]'), col = document.querySelector('#calPanel .fc-timegrid-col[data-date="2026-11-20"]');
          if (!src || !lane || !col) return null;
          const sc = lane.closest('.fc-scroller'); sc.scrollTop += lane.getBoundingClientRect().top - sc.getBoundingClientRect().top - sc.clientHeight / 2;
          // 12/13: in Tracks the checkbox is the drag handle (text hold = native select / copy).
          const s = src.querySelector(':scope > input[type=checkbox]').getBoundingClientRect(), l = lane.getBoundingClientRect(), c = col.getBoundingClientRect();
          return { sx: s.left + s.width / 2, sy: s.top + s.height / 2, tx: c.left + c.width / 2, ty: l.top + 3, vis: s.width > 0 && s.top >= 0 && s.bottom <= innerHeight && s.left >= 0 && s.right <= innerWidth && !!document.elementFromPoint(s.left + s.width / 2, s.top + s.height / 2) };
        });
        if (!pts || !pts.vis) errs.push('linked drag: source line not on screen (' + JSON.stringify(pts) + ') ' + JSON.stringify(await pg.evaluate(() => window.__probe)));
        else {
          const before = await pg.evaluate(() => Object.values(window.__cal.ev).filter(e => e.tid === (window.__lkSrc || {}).tid).length);
          await pg.mouse.move(pts.sx, pts.sy); await pg.mouse.down(); await pg.waitForTimeout(800);
          const hd = await pg.evaluate(({sx, sy}) => { const el = document.elementFromPoint(sx, sy); return 'ready ' + !!document.querySelector('.tc-holdready') + ' at ' + (el && [el, el.parentElement, el.parentElement && el.parentElement.parentElement].map(x => x && (x.tagName + '#' + x.id + '.' + x.className)).join(' < ')) + ' txt ' + (el && el.textContent.slice(0, 40)) + ' holdMs ' + window.fwHoldMs(); }, pts);
          for (let i = 1; i <= 12; i++) { await pg.mouse.move(pts.sx + (pts.tx - pts.sx) * i / 12, pts.sy + (pts.ty - pts.sy) * i / 12); await pg.waitForTimeout(30); }
          const lbl = await pg.evaluate(({tx, ty}) => { const d = document.querySelector('.tc-drop.tc-drop-cal'); const el = document.elementFromPoint(tx, ty);
            return d ? d.dataset.lbl : 'none · dragging ' + document.body.classList.contains('tc-dragging') + ' · ghost ' + !!document.querySelector('.tc-ghost') + ' · at ' + (el && (el.className || el.tagName)); }, pts);
          await pg.mouse.up(); await settle(1000);
          const r = await pg.evaluate(() => { const l = Object.values(window.__cal.ev).filter(e => e.tid === (window.__lkSrc || {}).tid);
            return { n: l.length, two: l.some(e => !e.allDay && /T14:00/.test(e.start)), kept: [...document.querySelectorAll('.check-line')].some(x => x.dataset.tid === (window.__lkSrc || {}).tid && x.closest('.kim-editor,.ref-cell')) }; });
          if (!/2:00/.test(lbl)) errs.push('linked drag: label while over 2 pm was ' + JSON.stringify(lbl) + ' · ' + hd);
          if (r.n !== before + 1 || !r.two) errs.push('linked drag: ' + JSON.stringify(r) + ' (before ' + before + ')');
          if (!r.kept) errs.push('linked drag: the line left its cell');
        }
        // Tracks hold the checkbox + drag sideways = indent, Keep-style (12/10; checkbox since 12/13): caret in the line still drags; the line stays put.
        {
          const sp = await pg.evaluate(async () => {
            const w = ms => new Promise(r => setTimeout(r, ms));
            const a = [...document.querySelectorAll('#kimScroll .kim-editor > .check-line')].find(l => l.offsetParent && (l.textContent || '').trim() && !l.matches('[data-tl]') && (Number(l.dataset.level) || 0) < 6);
            if (!a) return null;
            const ln = a.cloneNode(true); ln.removeAttribute('data-tid'); ln.removeAttribute('data-kopen'); (ln.querySelector('.check-text') || ln).textContent = 'side test'; a.after(ln); await window.__settle(300);
            ln.setAttribute('data-sidetest', '');
            const t = ln.querySelector('.check-text') || ln, rg = document.createRange(); rg.selectNodeContents(t); rg.collapse(false);
            try { ln.parentElement.focus({preventScroll: true}); } catch (e) {} const sel = getSelection(); sel.removeAllRanges(); sel.addRange(rg); await w(80);
            const r = ln.querySelector(':scope > input[type=checkbox]').getBoundingClientRect(); // 12/13: drag from the checkbox
            return { x: r.left + r.width / 2, y: r.top + r.height / 2, lv: Number(ln.dataset.level) || 0, prevTxt: (ln.previousElementSibling.textContent || '').trim() };
          });
          if (!sp) errs.push('Tracks sideways drag: no Tracks task line on screen');
          else {
            await pg.mouse.move(sp.x, sp.y); await pg.mouse.down(); await pg.waitForTimeout(800);
            for (let i = 1; i <= 8; i++) { await pg.mouse.move(sp.x + 5 * i, sp.y + (i % 2 ? 3 : -3)); await pg.waitForTimeout(30); }
            await pg.mouse.up(); await settle(500);
            const r = await pg.evaluate(() => { const l = document.querySelector('[data-sidetest]'); if (!l) return null; l.removeAttribute('data-sidetest');
              const out = { lv: Number(l.dataset.level) || 0, prevTxt: ((l.previousElementSibling || {}).textContent || '').trim() }; l.remove(); return out; });
            if (!r || r.lv !== sp.lv + 1) errs.push('Tracks sideways drag: level ' + sp.lv + ' → ' + JSON.stringify(r && r.lv) + ' (want +1)');
            else if (r.prevTxt !== sp.prevTxt) errs.push('Tracks sideways drag: the line moved (now under ' + JSON.stringify(r.prevTxt) + ')');
          }
        }
        await pg.evaluate(() => window.fwCalendar.api().today());
      }
      // Half calendar times + full calendar labels (2026-11-26, Julius): tall cards show the whole start–end time (not cut,
      // running under the checkbox); full screen hour / :15 / :30 labels all end at the same right edge.
      {
        const tl = await pg.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), out = [];
          window.fwCalendar.close(); await window.__settle(800); const a = window.fwCalendar.api(); a.changeView('timeGridDay'); a.today(); a.scrollToTime('08:00'); await window.__settle(500);
          const evs = [...document.querySelectorAll('#calPanel.cp-docked .fc-timegrid-event:not(.fc-event-mirror)')].filter(e => e.getBoundingClientRect().height >= 40);
          if (!evs.length) out.push('no tall docked event to check');
          evs.forEach(e => { const m = e.querySelector('.cp-ev-m'), c = e.querySelector('.cp-chk'), n = (e.querySelector('.cp-ev-t') || {}).textContent;
            if (!m) return; const mr = m.getBoundingClientRect(), er = e.getBoundingClientRect();
            if (m.scrollWidth > m.clientWidth + 1 || mr.right > er.right + 1 || mr.bottom > er.bottom + 1) out.push('docked time cut on ' + n + ': ' + m.textContent);
            if (c && mr.left > c.getBoundingClientRect().left + 1) out.push('docked time not under the checkbox on ' + n); });
          const btn = document.querySelector('#toolbar [data-cal-open]') /* hidden since 12/9 (toolbar = ↻ only); the click still runs its code */; if (!btn) return out.concat('no 📅 button');
          btn.click(); await window.__settle(900); if (!window.fwCalendar.isFull()) return out.concat('full did not open');
          const p = window.fwCalendar.api(); p.changeView('timeGridDay'); p.scrollToTime('06:00'); await window.__settle(400);
          // Full screen top-left list (2026-11-30): the checkbox stays inside its card; 17 px like Tracks (12/12, Julius; was about the text's size).
          [...document.querySelectorAll('#calPanel.cp-full .cp-fai')].forEach(f => { const c = f.querySelector('.cp-chk'), t = f.querySelector('.cp-ev-t'); if (!c || !t) return;
            const cr = c.getBoundingClientRect(), fr = f.getBoundingClientRect(), px = parseFloat(getComputedStyle(t).fontSize);
            if (cr.bottom > fr.bottom + .5 || cr.top < fr.top - .5) out.push('top-left checkbox cut off in ' + t.textContent);
            if (Math.round(cr.height) !== 17) out.push('top-left checkbox ' + cr.height + 'px (want 17, the Tracks size, 12/12; was ≈ text size)'); });
          const halfOn = () => !!document.querySelector('#calPanel.cp-full .fc-timegrid-slot-label.cp-half'); let zin = 0; // zoom in only until :30 labels show, then undo exactly that (zoom is saved per device)
          while (!halfOn() && zin < 6) { const z = document.querySelector('#calPanel .fc-cpZoomIn-button'); if (!z) break; z.click(); zin++; await window.__settle(150); }
          await window.__settle(300);
          const sl = [...document.querySelectorAll('#calPanel.cp-full .fc-timegrid-slot-label .cp-sl')].filter(x => { const r = x.getBoundingClientRect(); return r.height && r.top > 0 && r.bottom < innerHeight; });
          const rights = sl.map(x => Math.round(x.getBoundingClientRect().right));
          if (sl.length < 3) out.push('full: too few labels to compare (' + sl.length + ')');
          else if (Math.max(...rights) - Math.min(...rights) > 1) out.push('full: labels not lined up on the right: ' + [...new Set(rights)].join(','));
          if (!sl.some(x => x.closest('.cp-half'))) out.push('full: no :15 / :30 labels after zooming in');
          for (let i = 0; i < zin; i++) { const z = document.querySelector('#calPanel .fc-cpZoomOut-button'); if (z) z.click(); await window.__settle(150); }
          await window.__settle(400); window.fwCalendar.close(); await window.__settle(700); return out; });
        errs.push(...tl.map(x => 'times / labels: ' + x));
      }
      // Full screen always fills (2026-11-30, Julius: from a zoom that filled the smaller view, full screen left empty
      // space under the timeline until he zoomed out). Zoomed out to the fill level, then the view gets taller: the zoom
      // must follow (no empty space) without changing his saved zoom.
      {
        const gapJs = () => { const t = document.querySelector('#calPanel .fc-timegrid-slots table'), sc = t && t.closest('.fc-scroller'); return sc ? Math.round(sc.clientHeight - t.getBoundingClientRect().height) : null; };
        const saved = await pg.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), z = localStorage.getItem('fw.calZoom');
          const btn = document.querySelector('#toolbar [data-cal-open]') /* hidden since 12/9 (toolbar = ↻ only); the click still runs its code */; if (!btn) return { err: 'no 📅 button' };
          btn.click(); await window.__settle(1200); if (!window.fwCalendar.isFull()) return { err: 'full did not open' };
          window.fwCalendar.api().changeView('timeGridDay'); await window.__settle(300);
          const tb = document.querySelector('#calPanel .fc-timegrid-body'); // ctrl + wheel down = zoom out to the fill level
          for (let i = 0; i < 25; i++) { tb.dispatchEvent(new WheelEvent('wheel', { deltaY: 100, ctrlKey: true, bubbles: true, cancelable: true, clientY: 200 })); await wait(30); }
          await window.__settle(500); return { z, z1: localStorage.getItem('fw.calZoom') }; });
        if (saved.err) errs.push('zoom fill: ' + saved.err);
        else {
          const vs = pg.viewportSize();
          await pg.setViewportSize({ width: vs.width, height: vs.height + 300 }); await settle(900);
          const g = await pg.evaluate(gapJs), z2 = await pg.evaluate(() => localStorage.getItem('fw.calZoom'));
          if (g > 2) errs.push('zoom fill: taller full screen left ' + g + ' px empty under the timeline');
          if (z2 !== saved.z1) errs.push('zoom fill: the fill-up changed the saved zoom (' + saved.z1 + ' → ' + z2 + ')');
          await pg.setViewportSize(vs); await settle(400);
        }
        await pg.evaluate(async z => { window.fwCalendar.close(); await new Promise(r => setTimeout(r, 900)); if (z != null) localStorage.setItem('fw.calZoom', z); }, saved.z == null ? null : saved.z);
      }
      // Follow now (12/5 21:33): no ◎ / ◉ / − / + row in full screen; always on (a saved off is ignored); now line in view
      // on open; a hand scroll pauses it; returning to the app clears the pause and brings the line back.
      {
        const f = await pg.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), out = [], was = localStorage.getItem('fw.calFollow');
          const btn = document.querySelector('#toolbar [data-cal-open]') /* hidden since 12/9 (toolbar = ↻ only); the click still runs its code */; if (!btn) return ['no 📅 button'];
          btn.click(); await window.__settle(1000); const cal = window.fwCalendar.api(); cal.changeView('timeGridDay'); cal.today(); await window.__settle(500);
          if (document.querySelector('#calPanel .cp-fnav')) out.push('bottom-right button row still there');
          const sc = () => document.querySelector('#calPanel .fc-timegrid .fc-scroller-liquid-absolute') || document.querySelector('#calPanel .fc-timegrid-body').closest('.fc-scroller');
          const inView = () => { const l = document.querySelector('#calPanel .fc-timegrid-now-indicator-line'), s = sc(); if (!l || !s) return null; const y = l.getBoundingClientRect().top - s.getBoundingClientRect().top; return y >= 0 && y <= s.clientHeight; };
          document.dispatchEvent(new Event('visibilitychange')); await window.__settle(900);
          if (inView() === false) out.push('now line not in view on open');
          const s = sc(), far = s.scrollTop > s.scrollHeight / 2 ? 0 : s.scrollHeight;
          s.dispatchEvent(new WheelEvent('wheel', { deltaY: 50, bubbles: true })); s.scrollTop = far; await window.__settle(300);
          if (inView() === false) { // only when the day is taller than the view (zoom); otherwise nothing can go off screen
            await window.__settle(1500); if (inView() !== false) out.push('hand scroll did not pause it');
            document.dispatchEvent(new Event('visibilitychange')); await window.__settle(1200);
            if (inView() === false) out.push('return to the app did not bring the now line back'); }
          window.fwCalendar.close(); await window.__settle(700);
          if (was == null) localStorage.removeItem('fw.calFollow'); else localStorage.setItem('fw.calFollow', was);
          return out; });
        errs.push(...f.map(x => 'follow now: ' + x));
      }
      // 📅 button = the newer full-screen calendar, phone too (2026-11-24, Julius: "do the most recent one").
      {
        const b = await pg.evaluate(async (name) => { const wait = ms => new Promise(r => setTimeout(r, ms)); window.fwCalendar.close(); await window.__settle(700);
          const btn = document.querySelector('#toolbar [data-cal-open]') /* hidden since 12/9 (toolbar = ↻ only); the click still runs its code */; if (!btn) return 'no 📅 button';
          btn.click(); await window.__settle(900); const ok = window.fwCalendar.isFull() && document.body.classList.contains('cal-full');
          if (name === 'phone') return ok ? 'shot' : 'not full';
          window.fwCalendar.close(); await window.__settle(700); return ok ? '' : 'not full'; }, name);
        if (b === 'shot') { await pg.screenshot({ path: (process.env.SHOT_DIR || '/tmp') + '/cal-full-phone.png' }); await pg.evaluate(async () => { window.fwCalendar.close(); await new Promise(r => setTimeout(r, 700)); }); }
        else if (b) errs.push('📅 button: ' + b);
      }
      // 3-day swipe like Google (2026-11-24, Julius): the days follow the finger; release = as many days as dragged,
      // a short quick flick = one day; a vertical scroll never pans.
      if (name === 'phone') {
        const w = await pg.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)); window.fwCalendar.close(); await window.__settle(700); document.getElementById('workspace').scrollLeft = 0; await window.__settle(300);
          window.fwCalendar.open(); await window.__settle(700); const api = window.fwCalendar.api(); api.changeView('timeGrid3', '2026-11-20'); await window.__settle(500);
          const c = document.querySelector('#calPanel td.fc-timegrid-col[data-date]'), r = c && c.getBoundingClientRect(), b = document.querySelector('#calPanel .fc-timegrid-body').getBoundingClientRect();
          return r ? { w: r.width, x: r.left + r.width * 2.5, y: b.top + 120 } : null; });
        if (!w) errs.push('3D swipe: no column');
        else {
          const cdp = await pg.context().newCDPSession(pg), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
          const st = () => pg.evaluate(() => window.fwCalendar.api().view.currentStart.toISOString().slice(0, 10));
          const drag = async (dx, dy, steps, gap) => { await T('touchStart', w.x, w.y); for (let i = 1; i <= steps; i++) { await T('touchMove', w.x + dx * i / steps, w.y + dy * i / steps); await pg.waitForTimeout(gap); } await T('touchEnd'); await settle(500); };
          let s0 = await st();
          await T('touchStart', w.x, w.y); for (let i = 1; i <= 8; i++) { await T('touchMove', w.x - w.w * 0.9 * i / 8, w.y); await pg.waitForTimeout(30); }
          const mid = await pg.evaluate(() => (document.querySelector('#calPanel td.fc-timegrid-col[data-date]').style.transform || ''));
          await T('touchEnd'); await settle(500);
          if (!/translateX\(-/.test(mid)) errs.push('3D swipe: days did not follow the finger (' + mid + ')');
          let d = (Date.parse(await st()) - Date.parse(s0)) / 864e5; if (d !== 1) errs.push('3D swipe: ~1 column moved ' + d + ' days');
          s0 = await st(); await drag(w.w * 1.7, 0, 10, 30);
          d = (Date.parse(await st()) - Date.parse(s0)) / 864e5; if (d !== -2) errs.push('3D swipe: ~2 columns right moved ' + d + ' days');
          s0 = await st(); await drag(-55, 0, 3, 16);
          d = (Date.parse(await st()) - Date.parse(s0)) / 864e5; if (d !== 1) errs.push('3D swipe: quick flick moved ' + d + ' days');
          s0 = await st(); await drag(25, -200, 10, 20);
          d = (Date.parse(await st()) - Date.parse(s0)) / 864e5; if (d !== 0) errs.push('3D swipe: vertical scroll moved ' + d + ' days');
          const left = await pg.evaluate(() => [...document.querySelectorAll('#calPanel td.fc-timegrid-col[data-date], #calPanel th.fc-col-header-cell')].some(el => el.style.transform || el.style.clipPath));
          if (left) errs.push('3D swipe: transforms left behind');
        }
        await pg.evaluate(async () => { const api = window.fwCalendar.api(); api.changeView('timeGridDay'); api.today(); window.fwCalendar.close(); await new Promise(r => setTimeout(r, 600)); try { localStorage.removeItem('fw.calView'); } catch (e) {} });
      }
      // Half view (2026-11-13, Julius): computer = each column half the screen; opens on History + middle,
      // scrolled right = middle + calendar.
      {
        const hv = await pg.evaluate(async () => {
          const wait = ms => new Promise(r => setTimeout(r, ms)), out = [];
          const ws = document.getElementById('workspace');
          if (!ws.classList.contains('ws-halves')) return ['half view not on'];
          ws.scrollLeft = 0; await window.__settle(200);
          const r = id => document.getElementById(id).getBoundingClientRect(), W = ws.getBoundingClientRect();
          // 2026-12-06: History column removed → the middle column + the calendar fill the screen, one half each, no slide.
          if (r('todayPane').width) out.push('History column still showing');
          if (ws.scrollWidth > ws.clientWidth + 2) out.push('app still slides sideways: ' + ws.scrollWidth + ' / ' + ws.clientWidth);
          const j2 = r('journalPane'), c2 = r('calPane');
          if (Math.abs(j2.left - W.left) > 3 || Math.abs(j2.width - W.width / 2) > 3) out.push('middle not the left half: ' + j2.left + '-' + j2.right);
          if (Math.abs(c2.right - W.right) > 3 || Math.abs(c2.width - W.width / 2) > 3) out.push('calendar not the right half: ' + c2.left + '-' + c2.right);
          ws.scrollLeft = 0; await window.__settle(200);
          // Options → Columns (this device): 3 columns turns it off, Half view back on.
          const sel = document.getElementById('halvesMode');
          sel.value = '0'; sel.dispatchEvent(new Event('change')); await window.__settle(150);
          if (ws.classList.contains('ws-halves')) out.push('Options "3 columns" did not turn it off');
          sel.value = '1'; sel.dispatchEvent(new Event('change')); await window.__settle(150);
          if (!ws.classList.contains('ws-halves')) out.push('Options "Half view" did not turn it back on');
          return out;
        });
        errs.push(...hv.map(x => 'half view: ' + x));
        // Phone swipe (2026-11-13, Julius: "sliding right doesn't work"): a real finger swipe moves between the halves,
        // starting on History, the middle column and (going back) the calendar.
        if (name === 'phone') {
          const cdp = await pg.context().newCDPSession(pg);
          await pg.evaluate(() => window.fwCalendar.close()); await settle(900);
          const T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
          const swipe = async (x, y, dx) => { await T('touchStart', x, y); for (let i = 1; i <= 12; i++) { await T('touchMove', x + dx * i / 12, y); await pg.waitForTimeout(16); } await T('touchEnd'); await settle(700); // 2026-11-29: then wait for the slide to settle (slow CI: 'did not go back (200)' mid-slide)
            let a = -1, b = await pg.evaluate(() => document.getElementById('workspace').scrollLeft); for (let i = 0; i < 12 && a !== b; i++) { await settle(120); a = b; b = await pg.evaluate(() => document.getElementById('workspace').scrollLeft); } return b; };
          // (2026-12-06) The swipe-left-to-the-calendar checks went with the History column: the calendar is always in view.
          // 2026-11-13: a sideways swipe ON the docked calendar changes its day (the app stays); sliding back starts
          // from the search line above it (or anywhere left of the calendar).
          {
            await pg.evaluate(() => { const ws = document.getElementById('workspace'); ws.scrollLeft = ws.scrollWidth; }); await settle(150);
            const d0 = await pg.evaluate(() => window.fwCalendar.api().view.currentStart.toISOString());
            const sl0 = await pg.evaluate(() => document.getElementById('workspace').scrollLeft);
            const cx = await pg.evaluate(() => { const r = document.getElementById('calMount').getBoundingClientRect(); return Math.round(r.left + r.width * .3); });
            const sl = await swipe(cx, 450, 160);
            const d1 = await pg.evaluate(() => window.fwCalendar.api().view.currentStart.toISOString());
            if (d1 === d0) errs.push('half view: swipe on the calendar did not change the day');
            if (Math.abs(sl - sl0) > 2) errs.push('half view: swipe on the calendar slid the app (' + sl0 + ' → ' + sl + ')');
            await pg.evaluate(() => window.fwCalendar.api().today()); await settle(200);
          }
          // Empty grid (2026-11-15, Julius): a quick tap opens New event, a hold doesn't (no fight with scrolling).
          {
            await pg.evaluate(() => { const ws = document.getElementById('workspace'); ws.scrollLeft = ws.scrollWidth; window.fwCalendar.api().today(); window.fwCalendar.api().scrollToTime('05:00:00'); const d = document.querySelector('#calPanel [data-cal-detail]'); d.hidden = true; }); await settle(500);
            const pt = await pg.evaluate(() => { const c = document.querySelector('#calPanel .fc-timegrid-col[data-date] .fc-timegrid-col-frame'), r = c.getBoundingClientRect(), sl = [...document.querySelectorAll('#calPanel .fc-timegrid-slot-lane[data-time="05:30:00"],#calPanel .fc-timegrid-slot-lane[data-time="05:00:00"]')][0].getBoundingClientRect(); return { x: r.x + r.width * 0.85, y: sl.y + sl.height / 2 }; });
            const formOpen = () => pg.evaluate(() => { const d = document.querySelector('#calPanel [data-cal-detail]'); return !d.hidden && !!d.querySelector('[data-cal-form]'); });
            await T('touchStart', pt.x, pt.y); await pg.waitForTimeout(900); await T('touchEnd'); await settle(500);
            if (await formOpen()) errs.push('empty grid: holding opened New event');
            await T('touchStart', pt.x, pt.y); await pg.waitForTimeout(60); await T('touchEnd'); await settle(500);
            if (await formOpen()) errs.push('empty grid: a single tap opened New event (needs a double-tap, 2026-11-30 night)');
            await settle(300);
            await T('touchStart', pt.x, pt.y); await pg.waitForTimeout(60); await T('touchEnd'); await settle(120);
            await T('touchStart', pt.x, pt.y); await pg.waitForTimeout(60); await T('touchEnd'); await settle(500);
            if (!(await formOpen())) errs.push('empty grid: a double-tap did not open New event');
            // Compact form + tap outside closes it (2026-11-28, Julius).
            if (await formOpen()) {
              const fm = await pg.evaluate(() => { const d = document.querySelector('#calPanel [data-cal-detail]'), r = d.getBoundingClientRect(), t = d.querySelector('input[name=title]').getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), th: Math.round(t.height) }; });
              const sheet = await pg.evaluate(() => document.querySelector('#calPanel [data-cal-detail]').classList.contains('cp-bsheet'));
              if (sheet ? fm.th > 40 : (fm.w > 345 || fm.th > 34)) errs.push('new event form not compact: ' + JSON.stringify(fm));
              const hdr = await pg.evaluate(() => { const r = document.getElementById('journalPane').getBoundingClientRect(); return { x: Math.round(r.x + r.width / 2), y: Math.round(r.bottom - 60) }; }); // History gone (12/6): tap low in the middle column, under the sheet
              await T('touchStart', hdr.x, hdr.y); await pg.waitForTimeout(60); await T('touchEnd'); await settle(300);
              if (await formOpen()) { await pg.mouse.click(hdr.x, hdr.y); await settle(300); }
              if (await formOpen()) errs.push('new event form: a tap outside did not close it');
            }
            await pg.evaluate(() => { const c = document.querySelector('#calPanel [data-cal-detail] [data-cal-detail-close]'); if (c) c.click(); else document.querySelector('#calPanel [data-cal-detail]').hidden = true; }); await settle(400);
          }
          // Scroll ≠ pick up (2026-11-14, Julius): a finger that starts on an event and moves right away is a scroll
          // (nothing picked up, even if it then rests past the hold time); holding still first still picks it up.
          {
            await pg.evaluate(() => { const ws = document.getElementById('workspace'); ws.scrollLeft = ws.scrollWidth; window.fwCalendar.api().today(); window.__fwScrollNotDrag = 0; }); await settle(400);
            const ev = await pg.evaluate(() => { const e = [...document.querySelectorAll('#calPanel .fc-timegrid-event')].find(x => /Dentist/.test(x.textContent)); if (!e) return null; e.scrollIntoView({block: 'center'}); const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + Math.min(14, r.height / 2) }; });
            if (!ev) errs.push('scroll vs drag: Dentist event not found');
            else {
              await settle(200);
              let picked = false;
              await T('touchStart', ev.x, ev.y);
              for (let i = 1; i <= 6; i++) { await T('touchMove', ev.x, ev.y - 12 * i); await pg.waitForTimeout(20); }
              await settle(900);
              for (let i = 1; i <= 4; i++) { await T('touchMove', ev.x, ev.y - 72 - 10 * i); await pg.waitForTimeout(20); picked = picked || await pg.evaluate(() => !!document.querySelector('.fc-event-mirror,.fc-event-dragging')); }
              await T('touchEnd'); await settle(600);
              if (picked) errs.push('scroll vs drag: scrolling from an event picked it up');
              if (!(await pg.evaluate(() => window.__fwScrollNotDrag))) errs.push('scroll vs drag: the early move was not treated as a scroll');
            }
          }
          // Dragged out and let go (2026-11-16, Julius: "it floats, even after I let go"): no floating copy stays behind.
          {
            const ev = await pg.evaluate(() => { const e = [...document.querySelectorAll('#calPanel .fc-timegrid-event')].find(x => /Dentist/.test(x.textContent)); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + Math.min(14, r.height / 2) }; });
            if (ev) {
              await T('touchStart', ev.x, ev.y); await pg.waitForTimeout(800);
              let picked = false;
              for (let i = 1; i <= 8; i++) { await T('touchMove', ev.x - 4 * i, ev.y - (ev.y - 8) * i / 8); await pg.waitForTimeout(30); picked = picked || await pg.evaluate(() => !!document.querySelector('.fc-event-dragging')); }
              await T('touchEnd'); await settle(1400);
              const left = await pg.evaluate(() => [...document.querySelectorAll('.fc-event-dragging')].filter(el => el.style.position === 'fixed').length);
              if (!picked) errs.push('drag out: holding the event did not pick it up');
              if (left) errs.push('drag out: ' + left + ' floating copy stayed after letting go');
              // A stuck copy from any other path is swept too.
              await pg.evaluate(() => { const m = document.createElement('div'); m.className = 'fc-event fc-event-dragging'; m.style.cssText = 'position:fixed;pointer-events:none;top:10px;left:10px'; document.querySelector('#calPanel .fc').appendChild(m); });
              await T('touchStart', 20, 300); await T('touchEnd'); await settle(1300);
              if (await pg.evaluate(() => !!document.querySelector('.fc-event-dragging'))) errs.push('drag out: stuck copy was not swept');
              await pg.evaluate(() => window.fwCalendar.api().refetchEvents()); await settle(500);
            }
          }
          // 2026-11-30: the search line point is measured (its middle). The fixed 300,60 sat 5 px above the calendar's
          // all-day row; when the layout moved a few px (CI fonts, compact All day header) the touch landed on an
          // all-day event, which (rightly) changed the day instead of sliding the app: CI 'did not go back (200)'.
          await pg.evaluate(() => { const ws = document.getElementById('workspace'); ws.scrollLeft = ws.scrollWidth; }); await settle(150);
          const sp = await pg.evaluate(() => { const h = document.querySelector('#centerDownScroll > .ce-head'), r = h && h.getBoundingClientRect(); return r && r.height ? [Math.round(r.x + r.width * .45), Math.round(r.y + r.height / 2)] : null; });
          if (!sp) errs.push('half view: no search line above the calendar to swipe back from');
          for (const [x, y] of [sp || [300, 50], [100, 450]]) {
            await pg.evaluate(() => { const ws = document.getElementById('workspace'); ws.scrollLeft = ws.scrollWidth; }); await settle(100);
            const sl = await swipe(x, y, 260);
            if (sl > 50) errs.push('half view: swipe right at ' + x + ',' + y + ' did not go back (' + sl + ') ' + JSON.stringify(await pg.evaluate(([x, y]) => { const ws = document.getElementById('workspace'), el = document.elementFromPoint(x, y); return { max: ws.scrollWidth - ws.clientWidth, at: el && (el.id || el.className || el.tagName), drag: !!document.querySelector('.fc-event-dragging,.fc-event-mirror'), body: document.body.className.slice(0, 80) }; }, [x, y])));
          }
          // (Moved after the swipe-back checks 2026-11-29: it ran before them and CI then failed 'did not go back (200)'.)
          {
            await pg.evaluate(() => { const ws = document.getElementById('workspace'); ws.scrollLeft = ws.scrollWidth; }); await settle(300);
            // 2026-11-29: a swipe that STARTS ON AN EVENT changes the day too ("Scroll ≠ pick up"'s made-up touchcancel
            // used to end it). Before: it depended on whether a test event happened to sit under (300, 450).
            {
              const ep = await pg.evaluate(() => { const m = document.getElementById('calMount').getBoundingClientRect(); const el = [...document.querySelectorAll('#calMount .fc-timegrid-event')].find(x => { const r = x.getBoundingClientRect(); return r.height > 20 && r.top > m.top + 40 && r.bottom < m.bottom - 10 && r.left > m.left + 10 && x.matches('.fc-event-draggable'); }); if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.left + Math.min(40, r.width / 2)), y: Math.round(r.top + r.height / 2), d: window.fwCalendar.api().view.currentStart.toISOString() }; });
              if (ep) { await swipe(ep.x, ep.y, 140); const d2 = await pg.evaluate(() => window.fwCalendar.api().view.currentStart.toISOString()); if (d2 === ep.d) errs.push('half view: a swipe starting on an event did not change the day'); await pg.evaluate(() => window.fwCalendar.api().today()); await settle(200); }
              else errs.push('half view: no event on the docked calendar to swipe from');
            }
          }
        }
      }
      // (2026-12-06) Wheel-slide-to-the-calendar check removed with the History column: the calendar is always in view.
      // Full-screen calendar (2026-11-14, Julius): at the half-screen calendar, one more slide left → big calendar
      // full screen; starts in Day, remembers Day / Week; backlog beside it with full task names; ✕ / Esc / slide back.
      {
        const prep = async () => { await pg.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); window.fwCalendar.close(); await window.__settle(900); if (window.fwCeRedraw) window.fwCeRedraw(); await window.__settle(500); const ws = document.getElementById('workspace'); ws.scrollLeft = ws.scrollWidth; await window.__settle(400); }); };
        const st = () => pg.evaluate(() => { const p = document.getElementById('calPanel'), bl = p.querySelector('.cp-bl'), t = p.querySelector('.cp-bl .cp-blt');
          return { full: document.body.classList.contains('cal-full'), w: Math.round(p.getBoundingClientRect().width), vw: innerWidth, view: window.fwCalendar.api().view.type,
            bl: !!bl && !bl.hidden && !!bl.closest('#calPanel') && bl.getBoundingClientRect().width > 100, wrap: t ? getComputedStyle(t).whiteSpace : 'normal', docked: window.fwCalendar.isDocked() }; });
        await pg.evaluate(() => { localStorage.removeItem('fw.calFullView'); localStorage.removeItem('fw.calFullBl'); });
        await prep();
        // Day colors are full screen only (half-screen tried + reverted 2026-11-15, Julius: "too much").
        // 2026-11-21 (Julius): no tint on the timeline; the sky gradient runs down the hour-label strip instead.
        { const sun = await pg.evaluate(() => { const c = document.querySelector('#calPanel.cp-docked .fc-timegrid-col[data-date]'), l = document.querySelector('#calPanel.cp-docked .fc-timegrid-slot-label[data-time]'); return c && l ? { col: getComputedStyle(c).backgroundImage, lab: getComputedStyle(l).backgroundImage, mk: !!document.querySelector('#calPanel.cp-docked .cp-sunmk') } : null; });
          if (!sun) errs.push('docked calendar: no column / hour label');
          else { if (/gradient/.test(sun.col)) errs.push('docked calendar: timeline still tinted');
            if (!/gradient/.test(sun.lab)) errs.push('docked calendar: hour labels have no sky gradient');
            if (!sun.mk) errs.push('docked calendar: no sunrise / sunset line'); } }
        // Docked divider (2026-11-22, Julius: maintenance batch): the line between the all-day list and the timeline
        // can be grabbed (nothing on top of it) and dragged in the half-screen calendar too.
        { const r = await pg.evaluate(async () => { const w = ms => new Promise(res => setTimeout(res, ms)); const p = document.querySelector('#calPanel.cp-docked'); if (!p) return 'no docked calendar';
            const g = p.querySelector('.cp-adgrip.on'); if (!g) return 'grip not shown'; const b = g.getBoundingClientRect(); const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
            const hit = document.elementFromPoint(cx, cy); if (hit !== g) return 'grip covered by ' + (hit ? hit.tagName + '.' + hit.className : 'nothing') + ' at ' + Math.round(cy);
            const sc = () => p.querySelector('.fc-daygrid-body').closest('.fc-scroller'); const line = sc().getBoundingClientRect().bottom; if (Math.abs(line - cy) > 6) return 'grip not on the line (' + Math.round(cy) + ' vs ' + Math.round(line) + ')';
            const h0 = sc().clientHeight, pe = (t, y) => g.dispatchEvent(new PointerEvent(t, {bubbles: true, cancelable: true, clientX: cx, clientY: y, pointerId: 9, pointerType: 'touch'}));
            pe('pointerdown', cy); pe('pointermove', cy + 40); pe('pointermove', cy + 80); pe('pointerup', cy + 80); await window.__settle(150);
            const h1 = sc().clientHeight; window.fwCalendar && localStorage.removeItem('fw.calAllDayMax'); p.classList.remove('cp-adset');
            return h1 >= h0 + 50 ? '' : 'drag did not grow the all-day area (' + h0 + ' → ' + h1 + ')'; });
          if (r) errs.push(name + ' docked divider: ' + r); }
        // Full time range on a card cut off by midnight (2026-11-15 12:54, Julius): "Sat 10 PM – 7:45 AM", not "12 AM".
        { const r = await pg.evaluate(async () => { const api = window.fwCalendar.api(), d0 = api.view.currentStart.toISOString().slice(0, 10);
            const y = new Date(api.view.currentStart.getTime() - 864e5).toISOString().slice(0, 10);
            const ev = api.addEvent({ id: 'smk-x', title: 'Chill X', start: y + 'T22:00:00', end: d0 + 'T07:45:00' });
            await new Promise(r => setTimeout(r, 300));
            const c = [...document.querySelectorAll('#calPanel .fc-timegrid-event')].find(x => /Chill X/.test(x.textContent));
            const t = c ? c.querySelector('.cp-ev-m').textContent : 'no card'; ev.remove(); return t; });
          if (!/^\w{3} 10\s?PM – 7:45\s?AM$/i.test(r.replace(/ /g, ' '))) errs.push('cut-off card time range: ' + JSON.stringify(r)); }
        // Tap outside the event card closes it (2026-11-14, Julius), e.g. on the column left of the calendar.
        {
          const ev = await pg.evaluate(() => { const e = [...document.querySelectorAll('#calPanel .fc-timegrid-event')].find(x => /Dentist/.test(x.textContent)); if (!e) return null; e.scrollIntoView({block: 'center'}); const r = e.getBoundingClientRect(); return { x: r.x + r.width * 0.7, y: r.y + r.height / 2 }; });
          if (!ev) errs.push('card close: Dentist not found');
          else {
            await settle(200); await pg.mouse.click(ev.x, ev.y); await settle(400);
            if (await pg.evaluate(() => document.querySelector('#calPanel [data-cal-detail]').hidden)) errs.push('card close: tapping the event did not open its card');
            // Half calendar (2026-11-15 13:25, Julius): the card may be wider than its column, stays on screen and on top.
            { const r = await pg.evaluate(() => { const d = document.querySelector('#calPanel [data-cal-detail]'), b = d.getBoundingClientRect(), col = document.getElementById('calPanel').getBoundingClientRect();
                const top = document.elementFromPoint(b.left + b.width / 2, b.top + 12);
                return { w: Math.round(b.width), col: Math.round(col.width), vw: innerWidth, vh: innerHeight, l: b.left, r: b.right, t: b.top, bt: b.bottom, onTop: !!top && d.contains(top) }; });
              if (r.w < Math.max(200, Math.min(r.vw * 0.5, 340)) - 1) errs.push('half calendar card: not using the room — side tab half the screen (12/5) (' + r.w + ' wide, column ' + r.col + ', screen ' + r.vw + ')');
              if (r.l < 0 || r.r > r.vw + 1 || r.t < 0 || r.bt > r.vh + 1) errs.push('half calendar card: off screen ' + JSON.stringify(r));
              if (!r.onTop) errs.push('half calendar card: covered by something'); }
            // All-day row (2026-11-15 13:21, Julius): clear line under it, no empty cell left of it. 2026-11-22 (Julius,
            // maintenance batch): in the half calendar it's one 1px line, still visible; 3px since 2026-11-29 (Julius: thicker, easier to drag).
            { const r = await pg.evaluate(() => { const td = [...document.querySelectorAll('#calPanel .fc-scrollgrid-section-body > td')].find(x => x.querySelector('.fc-daygrid-body')), ax = document.querySelector('#calPanel .fc-daygrid-body .fc-timegrid-axis');
                return td ? { bw: getComputedStyle(td).borderBottomWidth, bc: getComputedStyle(td).borderBottomColor, ax: ax ? Math.round(ax.getBoundingClientRect().width) : -1 } : null; });
              if (!r) errs.push('all-day row: not found');
              else { if (r.bw !== '3px' || /, 0\)$/.test(r.bc)) errs.push('all-day row: line under it is ' + r.bw + ' ' + r.bc);
                if (r.ax > 1) errs.push('all-day row: empty cell left of it is still ' + r.ax + 'px wide'); } }
            // Rounded hour tiles (2026-11-30, Julius): each hour lane is a rounded tile one hour tall, no horizontal
            // lines (they cut the sunrise / sunset stripe), hour numbers right-aligned against the timeline.
            { const r = await pg.evaluate(() => {
                const lanes = [...document.querySelectorAll('#calPanel td.fc-timegrid-slot-lane[data-time]')], hr = lanes.find(l => /:00:00$/.test(l.dataset.time)), nx = hr && lanes[lanes.indexOf(hr) + 1];
                const lab = document.querySelector('#calPanel td.fc-timegrid-slot-label[data-time$=":00:00"]');
                if (!hr || !lab) return null;
                const b = getComputedStyle(hr, '::before'), h1 = lanes.find((l, i) => i > lanes.indexOf(hr) && /:00:00$/.test(l.dataset.time));
                return { rad: b.borderTopLeftRadius, bg: b.backgroundColor, h: parseFloat(b.height), hour: h1 ? h1.getBoundingClientRect().top - hr.getBoundingClientRect().top : 0,
                  lines: [hr, nx, lab].filter(Boolean).map(x => getComputedStyle(x).borderTopWidth + '/' + getComputedStyle(x).borderBottomWidth).join(' '),
                  tick: getComputedStyle(lab, '::after').content, align: getComputedStyle(lab).textAlign }; });
              if (!r) errs.push('hour tiles: no hour lane / label');
              else {
                if (r.rad !== '6px' || /, 0\)$|transparent/.test(r.bg)) errs.push('hour tiles: hour lane is not a rounded tile ' + JSON.stringify(r));
                if (r.hour && Math.abs(r.h - (r.hour - 2)) > 1.5) errs.push('hour tiles: tile height ' + r.h + ' vs hour ' + r.hour);
                if (/[1-9]/.test(r.lines)) errs.push('hour tiles: horizontal lines left ' + r.lines);
                if (r.tick !== 'none' && r.tick !== 'normal') errs.push('hour tiles: gutter tick still drawn');
                if (r.align !== 'right') errs.push('hour tiles: hour numbers not right-aligned (' + r.align + ')'); } }
            // Left line (2026-12-03 21:52, Julius: "one clean line, all the way up"): 1 px on the fixed body cell (not the scrolling
            // body), full height of the timeline section, left of the hour numbers.
            { const r = await pg.evaluate(() => { const td = document.querySelector('#calPanel.cp-docked .fc-scrollgrid-section-body:not(:has(.fc-daygrid-body)) > td'); if (!td) return null;
                const c = getComputedStyle(td, '::before'), tr = td.getBoundingClientRect(), lab = document.querySelector('#calPanel td.fc-timegrid-slot-label .fc-timegrid-slot-label-cushion .cp-sl');
                return { w: c.borderLeftWidth, top: c.top, bottom: c.bottom, left: tr.left, lab: lab ? lab.getBoundingClientRect().left : 0 }; });
              if (r && (r.w !== '1px' || r.top !== '0px' || r.bottom !== '0px' || (r.lab && r.left + 2 > r.lab))) errs.push('main calendar: left line not one full-height 1 px line left of the hour numbers ' + JSON.stringify(r)); }
            const jp = await pg.evaluate(() => { const r = document.getElementById('journalPane').getBoundingClientRect(), c = document.querySelector('#calPanel [data-cal-detail]').getBoundingClientRect();
              const x = Math.max(r.left + 20, 20); // workspace shell: aim beside the card, not on it
              if (x < c.left - 2 || x > c.right + 2) return { x, y: r.top + r.height / 2 };
              return { x, y: c.bottom + 12 < r.bottom - 4 ? c.bottom + 12 : Math.max(r.top + 4, c.top - 12) }; });
            await pg.mouse.click(jp.x, jp.y); await settle(300);
            if (!(await pg.evaluate(() => document.querySelector('#calPanel [data-cal-detail]').hidden))) errs.push('card close: tapping outside (middle column) did not close the card');
          }
          await pg.evaluate(() => { const ws = document.getElementById('workspace'); ws.scrollLeft = ws.scrollWidth; }); await settle(400);
        }
        const slideIn = async () => {
          if (name === 'phone') {
            const cdp = await pg.context().newCDPSession(pg);
            const T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
            await T('touchStart', 100, 120); for (let i = 1; i <= 10; i++) { await T('touchMove', 100 - 15 * i, 120); await pg.waitForTimeout(16); } await T('touchEnd');
          } else { await pg.mouse.move(view.width * 0.25, view.height / 2); for (let i = 0; i < 5; i++) { await pg.mouse.wheel(60, 0); await pg.waitForTimeout(16); } }
          await settle(700);
        };
        await slideIn();
        let a = await st();
        // ↻ ✕ top right, no 3rd toolbar row; backlog ▾ minimizes it so all-day grows (2026-11-14, Julius).
        if (a.full) { const fb = await pg.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), p = document.getElementById('calPanel'), out = [];
          const b = p.querySelector('.cp-fbtns'), br = b.getBoundingClientRect(), pr = p.getBoundingClientRect();
          if (br.width < 40 || br.top - pr.top > 8 || pr.right - br.right > 8) out.push('↻ ✕ not at the top right');
          const tb = p.querySelector('#calMount .fc-header-toolbar'), rowsOf = () => { const ys = [...tb.querySelectorAll('.fc-button,.fc-toolbar-title')].filter(x => x.offsetParent).map(x => { const r = x.getBoundingClientRect(); return r.top + r.height / 2; }).sort((m, n) => m - n); let n = 0, last = -99; ys.forEach(y => { if (y - last > 14) n++; last = y; }); return { size: n }; }, tops = rowsOf();
          if (tops.size > 2) out.push('toolbar still has ' + tops.size + ' rows');
          { const pl = p.querySelector('.cp-plan'), was = pl.classList.contains('folded'); pl.classList.add('folded'); await window.__settle(150);
            const t2 = rowsOf();
            if (t2.size > 2) out.push('Plan folded: toolbar has ' + t2.size + ' rows');
            const cb = p.querySelector('.cp-fbtns').getBoundingClientRect(), hit = [...tb.querySelectorAll('.fc-button')].filter(x => x.offsetParent).some(x => { const r = x.getBoundingClientRect(); return r.right > cb.left && r.left < cb.right && r.bottom > cb.top && r.top < cb.bottom; });
            if (hit) out.push('Plan folded: a toolbar button sits under ↻ ✕ ' + JSON.stringify([...tb.children].map(c => { const r = c.getBoundingClientRect(); return [c.className, Math.round(r.left), Math.round(r.top), Math.round(r.width), getComputedStyle(c).marginRight]; })) + ' btns ' + JSON.stringify([Math.round(cb.left), Math.round(cb.top), Math.round(cb.bottom)]));
            if (!was) pl.classList.remove('folded'); await window.__settle(100); }
          const tb3 = p.querySelector('.fc-cpBacklog-button'); if (tb3 && tb3.offsetParent) out.push('BL button still shown');
          // ▾ removed 12/5 (Julius: "don't need it"): the task log opens by default, no ▾ shown; the minimized state stays reachable for the checks below.
          if (p.classList.contains('cp-blmin')) out.push('task log minimized by default');
          { const mb = p.querySelector('[data-bl-min]'); if (mb && mb.offsetParent) out.push('▾ minimize button still shown'); }
          p.classList.add('cp-blmin'); await window.__settle(150);
          const f = p.querySelector('.cp-fad'), h0 = f.getBoundingClientRect().height, bl = p.querySelector('.cp-bl').getBoundingClientRect();
          if (bl.top < f.getBoundingClientRect().bottom || bl.height > 60) out.push('minimized backlog is not a bar under all-day');
          { // Prev tab (2026-11-26): switches, opens the box, shaded; tapping it again minimizes; Backlog tab goes back.
            { const kt = p.querySelector('[data-bl-tab="kim"]'); kt.click(); await window.__settle(120); // the real Keep In Mind moves in, editable
              const sc = document.getElementById('kimScroll'), ed = sc && sc.querySelector('.kim-editor');
              if (!sc || !sc.closest('.cp-kimv') || !ed || ed.getAttribute('contenteditable') !== 'true' || !sc.offsetParent) out.push('KIM tab: the real Keep In Mind is not in the task log');
              if (p.classList.contains('cp-blmin')) out.push('KIM tab tap minimized');
              // Tracks friction batch (12/7): chip row (with ＋ Track) at the bottom of the box; task log box lighter gray in dark.
              { const row = sc && sc.querySelector('.kim-chips'), v = sc && sc.closest('.cp-kimv');
                if (!row || !row.dataset.sig) { /* Tracks not loaded in this page (no getKim answer): chip layout never ran */ }
                else if (row.hidden || !row.querySelector('.kim-chip-add')) out.push('Tracks tab: no chip row with ＋ Track');
                else if (v && v.scrollHeight <= v.clientHeight + 1 && Math.abs(row.getBoundingClientRect().bottom - v.getBoundingClientRect().bottom) > 12) out.push('Tracks tab: chips not at the bottom (' + Math.round(row.getBoundingClientRect().bottom) + ' / ' + Math.round(v.getBoundingClientRect().bottom) + ')');
                const bg = getComputedStyle(p.querySelector('.cp-bl')).backgroundColor; if (document.documentElement.dataset.theme !== 'light' && bg !== 'rgb(42, 43, 46)') out.push('task log not the lighter gray: ' + bg); } }
            { // Focus / Thinking tab (12/5, Julius): the docked pad moves in, editable; ↑ per open task in a narrow right column; goes home on switch.
              const ft = p.querySelector('[data-bl-tab="focus"]');
              if (!ft || !ft.offsetParent) out.push('no Focus tab');
              else { const pad0 = document.querySelector('#blocksScroll > .thought-pad') || document.querySelector('.thought-pad');
                ft.click(); await window.__settle(150);
                if (!p.classList.contains('cp-focustab') || p.classList.contains('cp-blmin')) out.push('Focus tab did not open');
                const pad = p.querySelector('.cp-focv > .thought-pad');
                if (pad0 && (!pad || pad !== pad0 || !pad.offsetParent || pad.getAttribute('contenteditable') !== 'true')) out.push('Focus tab: the real Focus / Thinking pad is not in the task log');
                { // Earlier days under the pad, like Prev (12/6, Julius): 7 read-only day blocks, newest first, no ids, boxes disabled.
                  const fp = p.querySelector('.cp-focv > .cp-focprev'), days = fp ? fp.querySelectorAll(':scope > .cp-focday') : [];
                  if (!fp || (pad && fp.previousElementSibling !== pad)) out.push('Focus tab: no earlier-days list under the pad');
                  else if (days.length !== 7) out.push('Focus tab: earlier days ' + days.length + ' ≠ 7');
                  if (fp && fp.querySelector('[contenteditable="true"],[data-tid],input:not([disabled]):not([type=checkbox][data-foc-ix])')) out.push('Focus tab: an earlier day is editable / linked');
                  // 12/8: a box in an earlier day ticks the real line in that day's pad (saved there).
                  if (pad && pad.dataset.date) { const y = luxon.DateTime.fromISO(pad.dataset.date).minus({days: 1}).toISODate();
                    const src = document.querySelector('#todayScroll .day-row[data-date="' + y + '"] > .thought-pad');
                    if (src) { const keep = src.innerHTML; src.innerHTML = '<div class="check-line" data-level="0"><input type="checkbox"><span class="check-text">Old focus task</span></div>';
                      p.querySelector('[data-bl-tab="kim"]').click(); await w(80); ft.click(); await window.__settle(200);
                      const cb = fp.querySelector('.cp-focold input[type=checkbox]'), n0 = window.__calls.length;
                      if (cb) { const r = cb.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); // 12/9: a real tap must land on the box
                        if (getComputedStyle(cb).pointerEvents === 'none' || (hit && hit !== cb && hit.closest('.cp-focold'))) out.push('Focus tab: earlier day box not tappable (' + (hit ? hit.tagName + '.' + hit.className : 'none') + ')'); }
                      { const hd = p.querySelector('.cp-focv > .cp-focnow'); if (!hd || hd.nextElementSibling !== pad || !hd.textContent.trim()) out.push('Focus tab: no day header above the pad'); }
                      if (!cb) out.push('Focus tab: earlier day box missing'); else { cb.click(); await window.__settle(2600);
                        if (!src.querySelector('input').checked || !window.__calls.slice(n0).some(c => c[0] === 'saveThoughtPad')) out.push('Focus tab: ticking an earlier day did not tick / save that day');
                        const cb2 = p.querySelector('.cp-focold input[type=checkbox]'); if (!cb2 || !cb2.checked) out.push('Focus tab: earlier day copy not shown ticked'); }
                      src.innerHTML = keep; p.querySelector('[data-bl-tab="kim"]').click(); await w(80); ft.click(); await window.__settle(200); } }
                  const fh = fp && fp.querySelector('[data-foc-fold]');
                  if (fh) { const k = fh.dataset.focFold; fh.click(); await w(60); const nh = fp.querySelector('[data-foc-fold="' + k + '"]');
                    if (!nh || !nh.closest('.cp-focday').classList.contains('cp-fold')) out.push('Focus tab: day header did not fold');
                    else { nh.click(); await w(60); } } }
                if (pad) { const was = pad.innerHTML;
                  pad.insertAdjacentHTML('beforeend', '<div class="check-line" data-level="0" data-smoke-foc><input type="checkbox"><span class="check-text">Smoke focus task</span></div><div class="check-line" data-level="0" data-smoke-foc><input type="checkbox" checked><span class="check-text">Done one</span></div>');
                  await window.__settle(400);
                  const ln = pad.querySelector('[data-smoke-foc]'), gos = [...p.querySelectorAll('.cp-focv .cp-focgo')];
                  if (gos.length < 1) out.push('Focus tab: no ↑ for an open task');
                  else { const g = gos[gos.length - 1].getBoundingClientRect(), lr = ln.getBoundingClientRect(), v = p.querySelector('.cp-focv').getBoundingClientRect();
                    if (Math.round(g.width) !== 18) out.push('Focus ↑ not 18 px wide: ' + Math.round(g.width));
                    if (v.right - g.right > 4) out.push('Focus ↑ not at the right edge (' + Math.round(v.right - g.right) + ')');
                    window.__focGap = Math.round(v.right - g.right);
                    if (Math.abs((g.top + g.height / 2) - (lr.top + Math.min(lr.height, 20) / 2)) > 6) out.push('Focus ↑ not on its line');
                    if (gos.length !== [...pad.querySelectorAll('.check-line')].filter(l => { const b = l.querySelector(':scope > input'); return b && !b.checked && (l.textContent || '').trim(); }).length) out.push('Focus ↑ count ≠ open tasks');
                    const real = window.fwCalTaskDrop; let got = null; window.fwCalTaskDrop = (l, src, tg) => { got = {l, tg}; return true; };
                    gos[0].click(); await w(60);
                    const job = window.fwUndo && window.fwUndo.current();
                    if (!job || job.kind !== 'send') out.push('Focus ↑: no send with Undo');
                    if (window.fwUndo) window.fwUndo.flush(); await w(60);
                    window.fwCalTaskDrop = real;
                    if (job && (!got || got.l !== ln || !got.tg.allDay)) out.push('Focus ↑: line not sent all-day: ' + JSON.stringify(got && got.tg)); }
                  { // checkbox hold menu: + Subtask / Indent → / ← Outdent (12/5 15:08)
                    const cb = ln.querySelector('input'); if (typeof showUrgencyPicker !== 'function') out.push('no showUrgencyPicker');
                    else { const r = cb.getBoundingClientRect(); showUrgencyPicker(cb, r.left, r.bottom); await w(60);
                      const ib = document.querySelector('[data-foc-struct] [data-foc-struct="in"]');
                      if (!ib || !document.querySelector('[data-foc-struct] [data-foc-struct="sub"]')) out.push('Focus checkbox hold: no + Subtask / Indent');
                      else { ib.click(); await w(80); if (ln.dataset.level !== '1') out.push('Focus Indent → did not indent (level ' + ln.dataset.level + ')');
                        showUrgencyPicker(cb, r.left, r.bottom); await w(60); const sb = document.querySelector('[data-foc-struct] [data-foc-struct="sub"]'), n0 = pad.querySelectorAll('.check-line').length;
                        if (sb) { sb.click(); await w(80); const nx = ln.nextElementSibling; if (pad.querySelectorAll('.check-line').length !== n0 + 1 || !nx || nx.dataset.level !== '2') out.push('Focus + Subtask did not add a level-2 line under it'); else nx.setAttribute('data-smoke-foc', ''); }
                        if (typeof hideUrgencyPicker === 'function') hideUrgencyPicker(); } } }
                  { // the goal line becomes an underlined Title Case title
                    pad.insertAdjacentHTML('afterbegin', '<div data-smoke-foc>what do i want to do today?</div>'); p.querySelector('[data-bl-tab="kim"]').click(); await w(80); ft.click(); await window.__settle(200);
                    const gl = pad.querySelector('[data-smoke-foc]'); if (!gl || gl.dataset.tl !== '1' || gl.textContent.trim() !== 'What Do I Want to Do Today?') out.push('Focus goal line not a Title Case title: ' + (gl && gl.outerHTML));
                    else if (!/underline/.test(getComputedStyle(gl).textDecorationLine)) out.push('Focus goal title not underlined'); }
                  { // No "Goals for Today" (12/24): an empty pad stays a blank, tappable space; the old auto title goes, what's under it stays; [] + Space still makes a task. 19 px line pitch
                    const keep = pad.innerHTML, d = pad.dataset.date, T = '<div data-tl="1" data-foc-goals="1">Goals for Today</div>', E = '<div class="check-line" data-level="0"><input type="checkbox"><span class="check-text"><br></span></div>';
                    const reopen = async h => { pad.innerHTML = h; p.querySelector('[data-bl-tab="kim"]').click(); await w(80); ft.click(); await window.__settle(200); };
                    const caret = () => { pad.focus(); const rg = document.createRange(); rg.selectNodeContents(pad); rg.collapse(false); getSelection().removeAllRanges(); getSelection().addRange(rg); };
                    if (d && d >= luxon.DateTime.now().setZone('America/Los_Angeles').toISODate()) {
                      await reopen('');
                      if (pad.innerHTML) out.push('Focus: empty pad got content: ' + pad.innerHTML.slice(0, 120));
                      if (pad.getBoundingClientRect().height < 50) out.push('Focus: empty pad too small to tap (' + Math.round(pad.getBoundingClientRect().height) + ' px)');
                      if (getComputedStyle(pad, '::before').content !== 'none') out.push('Focus: empty pad still shows a placeholder');
                      caret(); document.execCommand('insertText', false, '[]'); document.execCommand('insertText', false, ' '); await w(60); document.execCommand('insertText', false, 'Typed task'); await w(60);
                      { const l = pad.querySelector('.check-line'); if (!l || !l.querySelector('input[type=checkbox]') || l.textContent.trim() !== 'Typed task') out.push('Focus: [] + Space in the empty pad made no task: ' + pad.innerHTML.slice(0, 200)); }
                      await reopen(T + E); if (pad.innerHTML) out.push('Focus: old Goals for Today + empty box did not become blank: ' + pad.innerHTML.slice(0, 120));
                      await reopen(T + E.replace('<br>', 'Keep me') + '<div>Plain note</div>');
                      if (/Goals for Today/.test(pad.textContent) || !/Keep me/.test(pad.textContent) || !/Plain note/.test(pad.textContent)) out.push('Focus: old title not removed / text under it lost: ' + pad.innerHTML.slice(0, 200));
                      pad.innerHTML = keep; }
                    pad.insertAdjacentHTML('beforeend', '<div class="check-line" data-level="0" data-smoke-foc data-pitch><input type="checkbox"><span class="check-text">Pitch one</span></div><div class="check-line" data-level="0" data-smoke-foc data-pitch><input type="checkbox"><span class="check-text">Pitch two</span></div>');
                    await w(40); const [l1, l2] = pad.querySelectorAll('[data-pitch]'), pt = Math.round(l2.getBoundingClientRect().top - l1.getBoundingClientRect().top);
                    if (pt > 19) out.push('Focus line pitch ' + pt + ' px > 19');
                    // An empty line = a full line, not a 6 px sliver (12/27)
                    pad.insertAdjacentHTML('beforeend', '<div data-smoke-foc data-blank><br></div>'); const bh = pad.querySelector('[data-blank]').getBoundingClientRect().height;
                    if (bh < 18 || bh > 22) out.push('Focus empty line is ' + bh + ' px, not a full line'); }
                  { // Backspace on an emptied Focus task deletes the line (12/5 16:40, Julius), keydown + Android beforeinput
                    for (const kind of ['keydown', 'beforeinput']) {
                      pad.insertAdjacentHTML('beforeend', '<div class="check-line" data-level="0" data-smoke-foc data-bs-keep><input type="checkbox"><span class="check-text">BS keep</span></div><div class="check-line" data-level="0" data-smoke-foc data-bs-empty><input type="checkbox"><span class="check-text"></span></div>');
                      await w(40); const tx = pad.querySelector('[data-bs-empty] .check-text'); pad.focus();
                      const rg = document.createRange(); rg.selectNodeContents(tx); rg.collapse(true); getSelection().removeAllRanges(); getSelection().addRange(rg);
                      tx.dispatchEvent(kind === 'keydown' ? new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true, cancelable: true }) : new InputEvent('beforeinput', { inputType: 'deleteContentBackward', bubbles: true, cancelable: true }));
                      await w(40);
                      if (pad.querySelector('[data-bs-empty]')) out.push('Focus backspace (' + kind + ') did not delete the empty task');
                      const keep = pad.querySelector('[data-bs-keep]'); if (!keep) out.push('Focus backspace (' + kind + ') deleted the line above');
                      else { const a = getSelection().anchorNode; if (!a || !keep.contains(a)) out.push('Focus backspace (' + kind + '): caret not on the line above'); keep.remove(); } } }
                  pad.querySelectorAll('[data-smoke-foc]').forEach(x => x.remove()); if (pad.innerHTML !== was) pad.innerHTML = was; }
                p.querySelector('[data-bl-tab="kim"]').click(); await window.__settle(120);
                if (pad0 && pad0.closest('#calPanel')) out.push('Focus pad did not go back to its dock'); } }
            { // Buy tab (12/5, Julius): the real Buy Reference card's editor moves in, edits save through the card, goes home on switch.
              const bt = p.querySelector('[data-bl-tab="buy"]');
              if (!bt || !bt.offsetParent) out.push('no Buy tab');
              else { bt.click(); await window.__settle(100);
                if (!p.classList.contains('cp-buytab')) out.push('Buy tab did not open');
                if (!/Buy/.test(p.querySelector('.cp-buyv').textContent || '')) out.push('Buy tab: no message without a Buy card');
                const item = { id: 'smoke-buy', parentId: '', type: 'item', title: '', content: '<h2>🛒 Buy</h2><div class="check-line" data-level="0"><input type="checkbox"><span class="check-text">Milk</span></div>', expanded: false, sort: 99 };
                state.reference.push(item); const wrap = createReferenceCell(item), ed0 = wrap.querySelector(':scope > .ref-cell');
                p.querySelector('[data-bl-tab="kim"]').click(); await w(60); bt.click(); await window.__settle(120);
                const ed = p.querySelector('.cp-buyv .cp-buyhost > .ref-cell');
                if (!ed || ed !== ed0 || !ed.offsetParent || ed.getAttribute('contenteditable') !== 'true') out.push('Buy tab: the real Buy card editor is not in the task log (collapsed card)');
                else { ed.querySelector('.check-text').textContent = 'Milk and eggs'; ed.dispatchEvent(new Event('input', { bubbles: true })); await w(30);
                  if (!/Milk and eggs/.test(item.content || '')) out.push('Buy tab: an edit did not save to the card');
                  clearTimeout(item._timer); item._timer = 0;
                  if (p.querySelector('.cp-buyv').getBoundingClientRect().height < 40) out.push('Buy list box too small'); }
                p.querySelector('[data-bl-tab="kim"]').click(); await w(80);
                if (wrap.querySelector(':scope > .ref-cell') !== ed0 || ed0.closest('#calPanel')) out.push('Buy card editor did not go back to its Reference card');
                wrap.remove(); state.reference.splice(state.reference.indexOf(item), 1); } }
            { // One main view (12/9, Julius): 🌴 Fun · 🔴 Urgent · 📁 Ref move the old view's real boxes in; they go home on switch.
              const homes = { fun: ['funScroll'], urg: ['urgTabScroll'], ref: ['referenceScroll'] };
              const before = {}; Object.values(homes).flat().forEach(id => { const el = document.getElementById(id); before[id] = el && el.parentNode; });
              for (const k of ['fun', 'urg', 'ref']) {
                const tb = p.querySelector('[data-bl-tab="' + k + '"]');
                if (!tb) { out.push('no ' + k + ' tab in the task log'); continue; }
                tb.click(); await window.__settle(150);
                if (!p.classList.contains('cp-mvtab') || p.dataset.mvtab !== k) out.push(k + ' tab did not open');
                for (const id of homes[k]) { const el = document.getElementById(id);
                  if (!el || el.parentNode !== p.querySelector('.cp-mvv')) out.push(k + ' tab: #' + id + ' not moved in');
                  else if (!el.offsetParent || el.getBoundingClientRect().height < 10) out.push(k + ' tab: #' + id + ' not shown'); }
                if (k === 'urg') { const up = document.getElementById('urgentPanel'); if (!up || !up.closest('.cp-mvv')) out.push('urg tab: #urgentPanel not in the task log'); }
                if (k === 'ref') {
                  const item = { id: 'smoke-mvref', parentId: '', type: 'item', title: '', content: '<h2>Smoke ref card</h2><div class="check-line" data-level="0"><input type="checkbox"><span class="check-text">Deep zebra line</span></div>', expanded: true, sort: 98 };
                  state.reference.push(item); const wrap = createReferenceCell(item); filterReference(); await w(30);
                  if (!wrap.classList.contains('ref-collapsed')) out.push('ref tab: card not collapsed');
                  const ed = wrap.querySelector(':scope > .ref-cell');
                  ed.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); await w(30);
                  if (wrap.classList.contains('ref-collapsed') || !wrap.classList.contains('cp-refopen')) out.push('ref tab: tap did not open the card');
                  if (item.expanded !== true) out.push('ref tab: opening changed the saved state');
                  wrap.classList.remove('cp-refopen'); filterReference();
                  const s = document.getElementById('refSearch'); s.value = 'zebra'; s.dispatchEvent(new Event('input', { bubbles: true })); await w(30);
                  if (wrap.classList.contains('hidden') || wrap.classList.contains('ref-collapsed')) out.push('ref tab: search did not find a collapsed card line');
                  s.value = ''; s.dispatchEvent(new Event('input', { bubbles: true })); await w(30);
                  p.querySelector('[data-bl-tab="kim"]').click(); await w(80);
                  if (wrap.classList.contains('ref-collapsed')) out.push('ref tab: saved open state not back after leaving');
                  wrap.remove(); state.reference.splice(state.reference.indexOf(item), 1); }
              }
              { // 12/9 21:06 (Julius): clicking a tab must not change the tab bar's height
                const bar = p.querySelector('.cp-blh'), hs = {};
                for (const tb of [...bar.querySelectorAll('[data-bl-tab]')]) { tb.click(); await w(60); hs[tb.dataset.blTab] = Math.round(bar.getBoundingClientRect().height * 10) / 10; }
                p.querySelector('[data-bl-tab="bl"], .cp-blh > b') && (p.querySelector('[data-bl-tab="bl"]') || p.querySelector('.cp-blh > b')).click(); await w(60); hs.bl = Math.round(bar.getBoundingClientRect().height * 10) / 10;
                if (new Set(Object.values(hs)).size > 1) out.push('tab bar height changes with the tab: ' + JSON.stringify(hs)); }
              p.querySelector('[data-bl-tab="kim"]').click(); await window.__settle(120);
              Object.keys(before).forEach(id => { const el = document.getElementById(id); if (el && el.parentNode !== before[id]) out.push('#' + id + ' did not go back home'); });
              { const up = document.getElementById('urgentPanel'); if (up && up.closest('#calPanel .cp-mvv')) out.push('#urgentPanel stayed in the task log'); }
              { const bar = p.querySelector('.cp-blh'); // tab bar: one line, scrolls sideways when narrow
                if (bar) { const cs = getComputedStyle(bar); if (cs.overflowX !== 'auto' || cs.flexWrap !== 'nowrap') out.push('task log tab bar does not scroll sideways (' + cs.overflowX + ', ' + cs.flexWrap + ')');
                  const tops = [...bar.querySelectorAll('[data-bl-tab]')].filter(b => b.offsetParent).map(b => Math.round(b.getBoundingClientRect().top));
                  if (new Set(tops).size > 1) out.push('task log tabs wrap onto two lines'); } }
            }
            { // One main view (12/9): with fw-oneview (set by homeCal on the PWA) Esc / ✕ / 📅 toggle don't leave the full calendar.
              const de = document.documentElement; de.classList.add('fw-oneview');
              document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await window.__settle(300);
              if (!window.fwCalendar.isFull()) out.push('one view: Esc left the main view');
              window.fwCalendar.toggle(); await window.__settle(300);
              if (!window.fwCalendar.isFull()) out.push('one view: 📅 toggle left the main view');
              const x = p.querySelector('[data-cal-close]'); if (x && x.offsetParent) out.push('one view: ✕ still shown');
              de.classList.remove('fw-oneview'); if (!window.fwCalendar.isFull()) window.fwCalendar.openFull(true); await window.__settle(300);
            }
            { // Timer tab (12/6, Julius): stopwatch entries as a vertical list; name + ▶ starts, ■ stops, row ▶ starts again.
              const tt = p.querySelector('[data-bl-tab="tmr"]');
              if (!tt || !tt.offsetParent) out.push('no Timer tab');
              else if (window.fwTimer && window.fwTimer.swStart) { tt.click(); await window.__settle(150);
                const v = p.querySelector('.cp-tmrv');
                if (!p.classList.contains('cp-tmrtab') || !v || !v.offsetParent) out.push('Timer tab did not open');
                else if (window.fwFadTimer && p.querySelector('.cp-body.bl-open') && (() => { // 12/14: ⏱ tap grows the task log up; All day keeps a strip; again = back
                  const fa = p.querySelector('.cp-fad'), g = p.querySelector('.cp-fadgrip'), hA = fa && fa.getBoundingClientRect().height;
                  const bad = !window.fwFadTimer.on() ? 'not grown' : !(hA >= 100) ? 'All day strip gone (' + Math.round(hA) + 'px)' : !g || !g.offsetParent ? 'line not draggable' : '';
                  if (bad) out.push('Timer tab grow: ' + bad);
                  tt.click(); const back = !window.fwFadTimer.on(); tt.click(); if (!back) out.push('Timer tab grow: second tap did not go back');
                  window.fwFadTimer(false); return false; })()) {}
                else { if (window.fwTimer.replay().cur) { window.fwTimer.swStop && window.fwTimer.swStop(); await window.__settle(1100); }
                  if (window.fwTmRoll) window.fwTmRoll(false); // the checks below read the full list (rolled-up test after ■)
                  if (window.fwTmDock) { // 12/18 Julius: while a timer runs, the running box + block parts + ＋ Next block sit under the calendar (.cp-tmdock)
                    window.fwTmDock(true); try { localStorage.removeItem('fw.tmDockH'); } catch (e) {}
                    const i0 = v.querySelector('.cp-tm-in'); i0.value = 'Smk dock, Smk d1, Smk d2'; i0.dispatchEvent(new Event('input', { bubbles: true })); v.querySelector('[data-tm="go"]').click(); await window.__settle(1200);
                    const dk = p.querySelector('.cp-tmdock'), dv = dk && dk.querySelector('.cp-tmdv'), mount = p.querySelector('#calMount'), dRun = window.fwTimer.replay().cur, dBid = dv && dv.querySelector('.cp-tm-topb') && dv.querySelector('.cp-tm-topb').dataset.bid;
                    if (!dk || dk.hidden || !dv || !dv.querySelector('.cp-tm-topb .cp-tm-bnm')) out.push('timer dock: running block not under the calendar');
                    else {
                    { // 12/24 Julius: the day's timer total at the top left of the calendar header
                      const api = window.fwCalendar.api(), day0 = api.getDate(), q = () => p.querySelector('#calMount > .cp-tmtot'), h = q(), td = v.querySelector('[data-tmday]');
                      const sec = t => String(t || '').split(':').reduce((n, x) => n * 60 + +x, 0);
                      if (!h || !h.offsetParent || !/^Timer: \d+:\d\d(:\d\d)?$/.test(h.textContent) || !h.classList.contains('on')) out.push('timer total: not in the calendar header (' + (h && h.textContent) + ')');
                      else { const r = h.getBoundingClientRect(), m = mount.getBoundingClientRect(), hit = [...mount.querySelectorAll('.fc-header-toolbar .fc-button')].filter(b => b.offsetParent && b.getBoundingClientRect().width).find(b => { const c = b.getBoundingClientRect(); return c.left < r.right - .5 && c.right > r.left && c.top < r.bottom && c.bottom > r.top; });
                        if (r.left - m.left > 12 || r.top - m.top > 6) out.push('timer total: not at the top left'); if (hit) out.push('timer total: runs into ' + hit.className);
                        if (td && Math.abs(sec(td.textContent) - sec(h.querySelector('b').textContent)) > 1) out.push('timer total: ' + h.textContent + ' but Today says ' + td.textContent);
                        const nx = new Date(+day0 + 2 * 864e5); api.gotoDate(nx); window.fwSwPaint(); if (api.view.type === 'timeGridDay' && q()) out.push('timer total: shown on a day with no timers'); api.gotoDate(day0); window.fwSwPaint(); await window.__settle(300); if (!q()) out.push('timer total: gone after coming back to today'); }
                    }
                      if (v.querySelector('.cp-tm-rn')) out.push('timer dock: running box still drawn in the Timer tab too');
                      if (!v.querySelector('.cp-tm-nbin')) out.push('timer dock: no ＋ Next block box in the Timer tab (12/22: load blocks in the bigger area)');
                      if (!dv.querySelector('.cp-tm-nbin')) out.push('timer dock: no ＋ Next block box');
                      const mr = mount.getBoundingClientRect(), dr = dk.getBoundingClientRect();
                      if (dr.top < mr.bottom - 1 || Math.abs(dr.left - mr.left) > 4) out.push('timer dock: not under the calendar (' + [mr.left, mr.bottom, dr.left, dr.top].map(Math.round) + ')');
                      if (dv.scrollHeight > dv.clientHeight + 2) out.push('timer dock: not all in view by default (' + dv.scrollHeight + ' > ' + dv.clientHeight + ')');
                      const h0 = dk.offsetHeight, ni = dv.querySelector('.cp-tm-topb .cp-tm-gst'); // 12/22: an empty task line, not a + button
                      if (!ni) out.push('timer dock: no empty task line in the running block');
                      else { ni.focus(); ni.value = 'Smk d3'; ni.dispatchEvent(new Event('input', { bubbles: true })); ni.blur(); await window.__settle(900);
                        if (!(dk.offsetHeight > h0)) out.push('timer dock: did not grow when a part was added (' + h0 + ' → ' + dk.offsetHeight + ')');
                        if (dv.scrollHeight > dv.clientHeight + 2) out.push('timer dock: added part not in view'); }
                      const g = dk.querySelector('.cp-tmdgrip'), gr = g.getBoundingClientRect(), y = gr.top + gr.height / 2, x = gr.left + gr.width / 2;
                      const pe = (t, yy) => g.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: x, clientY: yy, pointerId: 7, button: 0 }));
                      const h1 = dk.offsetHeight; pe('pointerdown', y); pe('pointermove', y - 60); pe('pointerup', y - 60); await window.__settle(1100);
                      if (Math.abs(dk.offsetHeight - (h1 + 60)) > 3) out.push('timer dock: dragging the top line did not resize (' + h1 + ' → ' + dk.offsetHeight + ')');
                      { // 12/18 19:07: the ⏱ bar's ＋ (append to the running timer) sits in the dock's bottom-left row; the floating bar hides
                        const sw = p.querySelector('.fc-view-harness > .cp-sw'); if (sw && sw.offsetParent) out.push('timer dock: floating ⏱ bar still shown');
                        const ft = dk.querySelector('.cp-tmdfoot'); // 12/23 Julius: the Add to timer box left the bottom row (the empty task line took its look)
                        if (ft && ft.querySelector('[data-df="add"]')) out.push('timer dock: Add to timer still in the bottom row');
                        const gl = dv.querySelector('.cp-tm-topb .cp-tm-new'); if (!gl || getComputedStyle(gl).borderTopStyle !== 'solid') out.push('timer dock: empty task line has no box');
                        const oc = dv.querySelector('.cp-tm-topb .cp-tm-it.wait:not(.cp-tm-new) .cp-tm-ck'), gc = gl && gl.querySelector('.cp-tm-ck'); if (oc && gc && (getComputedStyle(oc).fontSize !== getComputedStyle(gc).fontSize || oc.textContent !== gc.textContent || Math.abs(oc.getBoundingClientRect().left - oc.closest('.cp-tm-it').getBoundingClientRect().left - gc.getBoundingClientRect().left + gl.getBoundingClientRect().left) > 1)) out.push('timer dock: ○ of the empty line does not match the circles above it'); }
                      dv.querySelector('[data-tm="stop"]').click(); await window.__settle(1200);
                      if (!dk.hidden) out.push('timer dock: still shown after ■');
                      if (!v.querySelector('.cp-tm-in') || !v.querySelector('.cp-tm-nbin')) out.push('timer dock: idle box not back in the Timer tab'); }
                    if (window.fwTimer.replay().cur) { window.fwTimer.swStop(); await window.__settle(1100); }
                    if (dBid) window.fwSwDropBlock(dBid); if (dRun) window.fwTimer.swDel(dRun); await window.__settle(1100); // later checks count today's lane boxes
                    window.fwTmDock(false); // the older checks below read the running box in the Timer tab
                  }
                  { // 12/16: the event menu's Start timer on a calendar card (.cp-ev has no data-ce-title) must use the event's title.
                    const cb = [...document.querySelectorAll('#calPanel .fc-event .cp-ev .cp-chk')].find(c => c.closest('.fc-event').dataset.lkEv);
                    const fe = cb && cb.closest('.fc-event'), want = fe && window.fwCalendar.api().getEventById(fe.dataset.lkEv).title;
                    if (cb && typeof showUrgencyPicker === 'function') { showUrgencyPicker(cb, 100, 100); const go = document.querySelector('.urg-picker .urg-act-go');
                      if (!go) out.push('event menu: no Start timer'); else { go.click(); await window.__settle(400); const r = window.fwSwRunning && window.fwSwRunning();
                        if (!r || (r.name || '').trim() !== String(want).trim()) out.push('event menu Start timer did not start "' + want + '": ' + (r && r.name)); }
                      document.querySelectorAll('.urg-picker').forEach(m => m.remove()); if (window.fwTimer.replay().cur) { window.fwTimer.swStop && window.fwTimer.swStop(); await window.__settle(1100); } } }
                  { // 12/24: the event card's ▶ reads ＋▶ while a timer runs and adds the event to it (same block); no ＋⏱ beside All day.
                    const T = window.fwTimer, w = () => window.__settle(1100), det = document.querySelector('#calPanel .cp-detail');
                    const open = async () => { const c = [...document.querySelectorAll('#calPanel .fc-event .cp-ev .cp-chk')].find(c => c.closest('.fc-event').dataset.lkEv), fe = c && c.closest('.fc-event'); if (!fe) return '';
                      const t = window.fwCalendar.api().getEventById(fe.dataset.lkEv).title; fe.click(); await window.__settle(400); return t; };
                    const go = () => det.querySelector('[data-cal-act="swgo"]'), shut = () => { const x = det.querySelector('[data-cal-detail-close]'); if (x) x.click(); };
                    await open(); if (!go() || go().textContent !== '▶') out.push('event card: idle button not ▶: ' + (go() && go().textContent));
                    if (det.querySelector('.cp-eqswadd')) out.push('event card: ＋⏱ still beside All day'); shut(); await window.__settle(400);
                    T.swStart('Smk card0'); await w(); const id0 = T.replay().cur, t1 = await open();
                    if (!go() || go().textContent !== '＋▶') out.push('event card: running button not ＋▶: ' + (go() && go().textContent));
                    else { const k = [...det.querySelector('.cp-equick').children].map(b => b.getBoundingClientRect()); if (k.some(r => r.top >= k[0].bottom - 1)) out.push('event card: ＋▶ wraps the quick row');
                      go().click(); await w(); const tb = [...document.querySelectorAll('#calPanel .cp-tm-topb')].find(b => /^Smk card0/.test((b.querySelector('.cp-tm-bnm') || {}).value || '')), nm = tb && tb.querySelector('.cp-tm-bnm').value;
                      if (T.replay().cur !== id0) out.push('event card ＋▶: running timer was replaced');
                      if (nm !== 'Smk card0, ' + t1) out.push('event card ＋▶: not added to the running timer: ' + nm);
                      if (tb) window.fwSwDropBlock(tb.dataset.bid); }
                    shut(); if (T.replay().cur) T.swStop(); await w(); T.swDel(id0); await w(); }
                  { // 12/31: ⏱ Log on a past timed event (card + hold menu) = a finished timer entry, same title and time; running timer keeps going.
                    const T = window.fwTimer, w = () => window.__settle(700), api = window.fwCalendar.api(), det = document.querySelector('#calPanel .cp-detail'), H = 36e5;
                    const base = Math.floor((Date.now() - 3 * H) / 6e4) * 6e4, mk = (id, title, a, b, allDay) => api.addEvent({id, title, start: new Date(a), end: new Date(b), allDay: !!allDay, extendedProps: {eventId: id, startMs: a, start: allDay ? new Date(a).toISOString().slice(0, 10) : new Date(a).toISOString(), end: allDay ? new Date(b).toISOString().slice(0, 10) : new Date(b).toISOString(), allDay: !!allDay, calId: 'main', cal: 'Main', editable: true, color: '#5398cf'}});
                    const evs = [mk('smkLogP', 'Smk walk, park', base, base + H), mk('smkLogF', 'Smk later', Date.now() + H, Date.now() + 2 * H), mk('smkLogA', 'Smk all day', base, base + 24 * H, true)];
                    await w(); const el = id => { const c = document.querySelector('#calPanel .cp-ev[data-ce-id="' + id + '"]'); return c && (c.closest('.fc-event') || c); };
                    const log = () => det.querySelector('[data-cal-act="swlog"]'), fx = (id, k) => T.events().filter(e => e.blk === id && e.act === 'fix' && e.item === k).pop();
                    const mine = () => T.events().filter(e => e.act === 'start' && e.name === 'Smk walk, park').map(e => e.blk);
                    const run = T.swStart('Smk log run'); await w();
                    if (!el('smkLogP')) out.push('log event: past event not drawn');
                    else {
                      for (const id of ['smkLogF', 'smkLogA']) if (el(id)) { el(id).click(); await w(); if (log()) out.push('log event: Log shown on ' + id); det.querySelector('[data-cal-detail-close]').click(); await w(); }
                      el('smkLogP').click(); await w();
                      if (!log()) out.push('log event: no Log in the card');
                      else { if (log().getBoundingClientRect().height > 40) out.push('log event: Log time wraps');
                        log().click(); await w(); const ids = mine(), a = ids[0] && fx(ids[0], 'swa'), b = ids[0] && fx(ids[0], 'swb');
                        if (ids.length !== 1 || !a || !b || a.value !== base || b.value !== base + H) out.push('log event: entry is not the event time: ' + JSON.stringify([ids.length, a && a.value - base, b && b.value - base]));
                        if (T.replay().cur !== run) out.push('log event: the running timer stopped');
                        if (!det.hidden) out.push('log event: card still open');
                        const line = document.querySelector('#calPanel .cp-ev[data-ce-id="smkLogP"]');
                        const menu = async () => { showUrgencyPicker(line.querySelector('.cp-chk') || line, 100, 100); await window.__settle(100); const m = document.querySelector('.urg-picker .urg-act-log'); if (m) m.click(); document.querySelectorAll('.urg-picker').forEach(p => p.remove()); await w(); return !!m; };
                        if (!await menu()) out.push('log event: no Log time in the hold menu');
                        if (mine().length !== 1) out.push('log event: logged twice');
                        ids.forEach(i => T.swDel(i)); await w(); await menu(); if (mine().length !== 2) out.push('log event: hold menu did not log');
                      } }
                    mine().forEach(i => T.swDel(i)); if (T.replay().cur) T.swStop(); T.swDel(run); evs.forEach(e => e.remove()); await window.__settle(1100); }
                  // 12/13 ＋⏱: not running → added to the name box, comma-joined, block preview under it
                  if (window.fwSwAddText) { const i0 = v.querySelector('.cp-tm-in'); if (i0) { i0.value = 'Smoke pv A,'; i0.dispatchEvent(new Event('input', { bubbles: true })); }
                    const r1 = window.fwSwAddText('Smoke pv B'), r2 = window.fwSwAddText('Smoke pv C'); await window.__settle(150);
                    const i1 = v.querySelector('.cp-tm-in'), pv = v.querySelector('.cp-tm-pv');
                    if (!r1 || r1.run || !r2 || r2.n !== 3 || !i1 || i1.value !== 'Smoke pv A, Smoke pv B, Smoke pv C') out.push('add to timer (idle): text not comma-joined: ' + (i1 && i1.value));
                    else if (!pv || pv.hidden || pv.querySelectorAll('.cp-tm-pvi').length !== 3 || !i1.closest('.cp-tm-top').classList.contains('cp-tm-haspv')) out.push('add to timer (idle): no block preview');
                    if (i1){ i1.value = ''; i1.dispatchEvent(new Event('input', { bubbles: true })); await window.__settle(50); if (pv && !pv.hidden) out.push('add to timer (idle): preview stays after clearing'); } }
                  const inp = v.querySelector('.cp-tm-in');
                  if (!inp) out.push('Timer tab: no name box');
                  else { inp.value = 'Smoke timer row'; inp.dispatchEvent(new Event('input', { bubbles: true })); v.querySelector('[data-tm="go"]').click(); await window.__settle(1200);
                    if (!v.querySelector('.cp-tm-top.run') || (v.querySelector('.cp-tm-rn') || {}).value !== 'Smoke timer row') out.push('Timer tab: ▶ did not start a listed entry: ' + v.textContent.slice(0, 80));
                    const st = v.querySelector('[data-tm="stop"]'); if (st) st.click(); await window.__settle(1200);
                    const again = [...v.querySelectorAll('.cp-tm-row')].find(r => /Smoke timer row/.test(r.textContent));
                    if (!again || !again.querySelector('[data-tm="again"]')) out.push('Timer tab: finished entry not a row with ▶');
                    if (!v.querySelector('.cp-tm-day')) out.push('Timer tab: no day header');
                    if (!window.fwTmRoll) out.push('Timer roll-up: no fwTmRoll');
                    else { window.fwTmRoll(true); await window.__settle(1100); // 12/13 05:35: rolled = today's entries in a bottom-half box, ▾ Earlier = past days
                      const tb = v.querySelector('.cp-tm-hist'), rb = v.querySelector('[data-tm="roll"]');
                      if (!tb || ![...tb.querySelectorAll('.cp-tm-row')].some(r => /Smoke timer row/.test(r.textContent))) out.push('Timer roll-up: today\'s entry not below the line while rolled');
                      else if (tb.getBoundingClientRect().height > v.clientHeight * 0.55) out.push('Timer roll-up: today box taller than half the tab (' + Math.round(tb.getBoundingClientRect().height) + ' of ' + v.clientHeight + ')');
                      if (rb && !/Show past days/.test(rb.textContent)) out.push('Timer roll-up: rolled button is not ▾ Earlier');
                      window.fwTmRoll(false); await window.__settle(1100);
                      if (window.fwTmRoll() || !v.querySelector('.cp-tm-hist .cp-tm-day') || !/Hide past days/.test((v.querySelector('[data-tm="roll"]') || {}).textContent || '')) out.push('Timer roll-up: unrolled view wrong (box left or no ▴ Roll up)'); }
                    if (again) { const nm = again.querySelector('.cp-tm-nm'), wh = again.querySelector('.cp-tm-when');
                      if (nm && wh && (wh.getBoundingClientRect().top < nm.getBoundingClientRect().bottom - 2 || Math.abs(wh.getBoundingClientRect().left - nm.getBoundingClientRect().left) > 3)) out.push('Timer tab: times not stacked under the title, left-aligned (12/13 08:07)'); }
                    { const sp = v.querySelector('.cp-tm-split'), hb = v.querySelector('.cp-tm-hist'); // 12/13 08:07: drag the line between active and history
                      if (!sp || !hb) out.push('Timer tab: no divider line / history box');
                      else { const h0 = hb.getBoundingClientRect().height, r = sp.getBoundingClientRect(), y = r.top + r.height / 2, ev = (t, yy) => sp.dispatchEvent(new PointerEvent(t, {bubbles: true, cancelable: true, pointerId: 7, clientX: r.left + 5, clientY: yy, button: 0}));
                        ev('pointerdown', y); ev('pointermove', y - 40); ev('pointerup', y - 40); await window.__settle(100);
                        const h1 = hb.getBoundingClientRect().height; if (!(h1 > h0 + 20)) out.push('Timer tab: dragging the line up did not grow the history (' + Math.round(h0) + ' → ' + Math.round(h1) + ')');
                        try { localStorage.removeItem('fw.tmSplit'); } catch (e) {} v.style.removeProperty('--tm-hist'); } }
                    { // Up next (12/13 12:40): queued comma list at the bottom of the top area; ▶ starts it, ✕ drops it.
                      if (!window.fwSwQueue) out.push('Up next: no fwSwQueue');
                      else { window.fwSwQueue('Smoke q A, Smoke q B'); await window.__settle(1100);
                        const qb = () => [...v.querySelectorAll('.cp-tm-now .cp-tm-qb')].find(b => /Smoke q A, Smoke q B/.test(b.textContent));
                        const q = qb();
                        if (!q || q.querySelectorAll('.cp-tm-it').length !== 2) out.push('Up next: queued block not in the top area with its 2 parts');
                        if ([...v.querySelectorAll('.cp-tm-hist .cp-tm-blk')].some(b => /Smoke q A/.test(b.textContent))) out.push('Up next: queued block also in the history');
                        if (q) { // 12/14: the left ○ = done with no time; ✓ again = open
                          const ck = q.querySelector('.cp-tm-it [data-tm="ick"]'), iid = ck && ck.closest('[data-iid]').dataset.iid;
                          if (!ck) out.push('Up next: no ○ done button on the items');
                          else { ck.click(); await window.__settle(1100);
                            const it = v.querySelector('.cp-tm-it[data-iid="' + iid + '"]');
                            if (!it || !it.classList.contains('done')) out.push('Up next: ○ did not mark the item done');
                            if (window.fwTimer.events().some(e => e.blk === iid && e.act === 'start')) out.push('Up next: ○ recorded time');
                            if (!qb()) out.push('Up next: block left Up next after one item done');
                            const ck2 = it && it.querySelector('[data-tm="ick"]'); if (ck2) { ck2.click(); await window.__settle(1100); }
                            const it2 = v.querySelector('.cp-tm-it[data-iid="' + iid + '"]');
                            if (!it2 || it2.classList.contains('done')) out.push('Up next: ✓ tap did not reopen the item');
                            // 12/17: hold / right-click the ○ = ✓ Done · ↷ Later · 🗑 Delete (12/22, was ✕ → Next block)
                            const ck3 = v.querySelector('.cp-tm-it[data-iid="' + iid + '"] .cp-tm-ck');
                            if (ck3) ck3.dispatchEvent(new MouseEvent('contextmenu', {bubbles: true, cancelable: true, button: 2}));
                            const mb = [...document.querySelectorAll('.cp-tm-ckm [data-tm-ck]')].map(x => x.dataset.tmCk);
                            if (mb.join() !== 'done,skip,rm') out.push('Block item menu: expected done,skip,rm, got ' + (mb.join() || 'no menu'));
                            // 12/20: the skip button reads "Later"; the ○ has a bigger invisible hold target and the row selects no text
                            const lt = document.querySelector('.cp-tm-ckm [data-tm-ck="skip"]');
                            if (!lt || !/Later/.test(lt.textContent)) out.push('Block item menu: Skip not renamed Later');
                            if (ck3) { const pb = getComputedStyle(ck3, '::before'), r3 = ck3.closest('.cp-tm-it');
                              if (pb.content === 'none' || !(parseFloat(pb.left) < 0)) out.push('Timer ○: hold target not widened (::before left ' + pb.left + ')');
                              if (r3 && getComputedStyle(r3).userSelect !== 'none' && getComputedStyle(r3).webkitUserSelect !== 'none') out.push('Timer item row: text still selectable outside the box'); }
                            const rm = document.querySelector('.cp-tm-ckm [data-tm-ck="rm"]');
                            if (rm) { const ttl = () => { const f = window.fwTimer.events().filter(e => e.blk === q.dataset.bid && e.item === 'swbname'); return f.length ? f[f.length - 1].name : ''; }, t0 = ttl();
                              rm.click(); await window.__settle(1100);
                              if (v.querySelector('[data-iid="' + iid + '"]')) out.push('Block item 🗑 Delete: still listed');
                              if (v.querySelectorAll('.cp-tm-qb[data-bid="' + q.dataset.bid + '"] .cp-tm-it').length !== 1) out.push('Block item 🗑 Delete: the other part did not stay');
                              if (/Smoke q A/.test(ttl())) out.push('Block item 🗑 Delete: name still in the block title: ' + ttl());
                              const un = [...document.querySelectorAll('button')].find(x => /^\W*Undo/.test(x.textContent.trim()) && x.offsetParent); if (un) un.click(); await window.__settle(1100);
                              if (!un || !v.querySelector('.cp-tm-it[data-iid="' + iid + '"]') || ttl() !== t0) out.push('Block item 🗑 Delete: Undo did not bring it back (' + (un ? ttl() : 'no Undo button') + ')');
                              // 12/17 03:00: ✕ Skip → listed under Skipped (bottom of the top area); ＋ there (idle) = into the box, gone from the list
                              const ck5 = v.querySelector('.cp-tm-it[data-iid="' + iid + '"] .cp-tm-ck'); if (ck5) ck5.dispatchEvent(new MouseEvent('contextmenu', {bubbles: true, cancelable: true, button: 2}));
                              const sk = document.querySelector('.cp-tm-ckm [data-tm-ck="skip"]'); if (sk) { sk.click(); await window.__settle(1100); }
                              const ski = v.querySelector('.cp-tm-now .cp-tm-sk .cp-tm-ski[data-iid="' + iid + '"]');
                              if (!ski) out.push('Skipped list: ✕ part not listed at the bottom of the top area');
                              else { ski.querySelector('[data-tm="skadd"]').click(); await window.__settle(1100);
                                const box = v.querySelector('.cp-tm-in:not(.cp-tm-rn)');
                                if (!box || !/Smoke q A/.test(box.value)) out.push('Skipped list: ＋ did not put the part in the timer box');
                                if (v.querySelector('.cp-tm-ski[data-iid="' + iid + '"]')) out.push('Skipped list: ＋ did not clear it from the list');
                                if (box) { box.value = ''; box.dispatchEvent(new Event('input', {bubbles: true})); } }
                              const ck6 = v.querySelector('.cp-tm-it[data-iid="' + iid + '"] [data-tm="ick"]'); if (ck6) { ck6.click(); await window.__settle(1100); } } } }
                        if (q) { const bid = q.dataset.bid; (qb() || q).querySelector('[data-tm="qgo"]').click(); await window.__settle(1200);
                          if (qb() || !v.querySelector('.cp-tm-topb') || !/Smoke q A/.test((v.querySelector('.cp-tm-topb') || {}).textContent || '')) out.push('Up next: ▶ did not start the block at the top');
                          const rck = v.querySelector('.cp-tm-topb .cp-tm-it.run .cp-tm-ck'), rid0 = rck && rck.closest('[data-iid]').dataset.iid; // 12/22: 🗑 Delete on the running part = gone, the next open part runs
                          if (rck) rck.dispatchEvent(new MouseEvent('contextmenu', {bubbles: true, cancelable: true, button: 2}));
                          const rrm = document.querySelector('.cp-tm-ckm [data-tm-ck="rm"]'); if (rrm) { rrm.click(); await window.__settle(1100); }
                          const rnw = v.querySelector('.cp-tm-topb .cp-tm-it.run'); if (!rrm || !rnw || rnw.dataset.iid === rid0 || v.querySelector('[data-iid="' + rid0 + '"]')) out.push('Block item 🗑 Delete on the running part: next part not running');
                          window.fwTimer.swStop(); await window.__settle(1100); window.fwSwDropBlock(bid); await window.__settle(1100); }
                        window.fwSwQueue('Smoke q drop'); await window.__settle(1100);
                        const q2 = [...v.querySelectorAll('.cp-tm-qb')].find(b => /Smoke q drop/.test(b.textContent));
                        if (!q2) out.push('Up next: one-item queue not listed');
                        else { q2.querySelector('[data-tm="qx"]').click(); await window.__settle(1100);
                          if ([...v.querySelectorAll('.cp-tm-qb')].some(b => /Smoke q drop/.test(b.textContent))) out.push('Up next: ✕ did not remove it'); } } }
                    { // 12/17: "[x]" on a comma part = done; "[]" / "[ ]" = open (mark dropped); + sits under the open items, above the done ones
                      window.fwSwQueue('[] Smk x1, [x] Smk x2, [ ] Smk x3, [X] Smk x4'); await window.__settle(1100);
                      const qx = [...v.querySelectorAll('.cp-tm-qb')].find(b => /Smk x1/.test(b.textContent));
                      if (!qx) out.push('[x] parts: queued block not listed');
                      else { const its = [...qx.querySelectorAll('.cp-tm-its > *')], nm = e => (e.querySelector('.cp-tm-iin') || {}).value;
                        const sig = its.map(e => e.matches('.cp-tm-badd') ? '+' : nm(e) + (e.classList.contains('done') ? '✓' : '○')).join('|');
                        if (sig !== 'Smk x1○|Smk x3○|+|Smk x2✓|Smk x4✓') out.push('[x] parts / + spot: got ' + sig);
                        window.fwTimer.swRec([...qx.querySelectorAll('.cp-tm-it.done')].map(e => ({act: 'fix', id: e.dataset.iid, item: 'swdone', value: 0}))); await window.__settle(1100); // reopen first (a later phase trips on done leftovers)
                        window.fwSwDropBlock(qx.dataset.bid); await window.__settle(1100); } }
                    { // 12/15 batch: blank title · ✂ while running → items under it · done parts last · Up next above today's blocks · arrow
                      const T = window.fwTimer, w = () => window.__settle(1200), ids = [], qn = () => [...v.querySelectorAll('.cp-tm-now .cp-tm-qb')], nm = b => (b.querySelector('.cp-tm-bn') || {}).textContent;
                      const bids = []; window.fwSwQueue('Smk old A, Smk old B'); await w();
                      v.querySelector('[data-tm="go"]').click(); await w();
                      const rn = v.querySelector('.cp-tm-rn'), cur = T.replay().cur; ids.push(cur);
                      if (!rn || rn.value !== '' || /no name/i.test(v.textContent)) out.push('blank title: shows "' + (rn && rn.value) + '"');
                      else { const long = Array.from({length: 30}, (_, i) => 'Smk long item ' + i).join(', ');
                        rn.focus(); rn.value = 'Smk run 1, ' + long; rn.dispatchEvent(new Event('input', { bubbles: true })); await window.__settle(700);
                        const sb = v.querySelector('.cp-tm-top.run [data-tm="split"]');
                        if (!sb || !sb.offsetParent || sb.classList.contains('cp-dim')) out.push('✂ running: no active button');
                        else { const md = new MouseEvent('mousedown', { bubbles: true, cancelable: true }); sb.dispatchEvent(md); if (!md.defaultPrevented) out.push('✂ running: press takes the focus');
                          sb.click(); await w(); const q = qn();
                          if (T.replay().cur !== cur) out.push('✂ running: the running entry changed');
                          const tb = v.querySelector('.cp-tm-topb'), its = tb ? [...tb.querySelectorAll('.cp-tm-iin:not(.cp-tm-gst)')].map(i => i.value) : [];
                          if (!tb || tb.querySelector('.cp-tm-bnm').value !== 'Smk run 1, ' + long) out.push('✂ running: title lost the list');
                          if (its.length !== 31 || its[0] !== 'Smk run 1' || its[30] !== 'Smk long item 29') out.push('✂ running: items under the timer: ' + its.length + ' ' + its[0]);
                          if (tb && !tb.querySelector('.cp-tm-it.run[data-iid="' + cur + '"]')) out.push('✂ running: the running entry is not the first item');
                          if (q.some(b => /Smk long/.test(nm(b)))) out.push('✂ running: something went to Up next');
                          if (tb) bids.push(tb.dataset.bid);
                          if (!q.some(b => /Smk old A/.test(nm(b)))) out.push('✂ running: older Up next block gone');
                          if (!v.querySelector('.cp-tm-top.run [data-tm="split"]').classList.contains('cp-dim')) out.push('✂ running: still lit with nothing left to split');
                          if (q[0]) { const f = q[0].querySelector('[data-tm="bfold"]'), r = f && f.getBoundingClientRect(), hr = q[0].querySelector('.cp-tm-bh').getBoundingClientRect();
                            if (!r || r.width < 32 || r.height < 30) out.push('block arrow too small: ' + (r && r.width + 'x' + r.height));
                            else { if (hr.right - r.right > 3) out.push('block arrow not at the right end');
                              f.click(); await window.__settle(100); if (qn()[0].querySelector('.cp-tm-it')) out.push('block arrow did not collapse');
                              qn()[0].querySelector('[data-tm="bfold"]').click(); await window.__settle(100); if (!qn()[0].querySelector('.cp-tm-it')) out.push('block arrow did not expand'); }
                            { // 12/23: each block in Later = its own box, clear of the next one
                              const bx = qn().filter(b => !b.classList.contains('cp-tm-qt')); if (bx.some(b => getComputedStyle(b).borderLeftWidth !== '1px')) out.push('Later: a block has no box');
                              bx.slice(1).forEach(b => { const p0 = b.previousElementSibling; if (b.getBoundingClientRect().top - p0.getBoundingClientRect().bottom < 6) out.push('Later: block too close to the one above'); });
                              const qh = v.querySelector('.cp-tm-qh').textContent; if (!/^Later · \d+$/.test(qh)) out.push('Later: heading is ' + qh); } } } }
                      // a running block (12/16): nothing leaves it; new typed parts and items holding commas become items in it.
                      T.swStop(); await w(); T.swStart('Smk b1, Smk b2'); await w(); { const c = T.replay().cur; ids.push(c); }
                      window.fwSwAddText('Smk b3'); await w(); // 12/18: plain entry with commas + an add = one block of all the parts
                      const bt = v.querySelector('.cp-tm-topb .cp-tm-bnm'); if (!bt) out.push('✂ running block: block not on top');
                      else { if (bt.value !== 'Smk b1, Smk b2, Smk b3') out.push('＋ Add to current: box not updated: ' + bt.value);
                        { const l0 = [...v.querySelectorAll('.cp-tm-topb .cp-tm-iin:not(.cp-tm-gst)')].map(i => i.value).join('|'); if (l0 !== 'Smk b1|Smk b2|Smk b3') out.push('＋ Add to current: parts not under the block: ' + l0); }
                        bt.value = 'Smk b1, Smk b2, Smk b3, Smk b4'; bt.dispatchEvent(new Event('input', { bubbles: true })); v.querySelector('.cp-tm-topb [data-tm="split"]').click(); await w();
                        const li = [...v.querySelectorAll('.cp-tm-topb .cp-tm-iin:not(.cp-tm-gst)')].map(i => i.value).join('|'); if (li !== 'Smk b1|Smk b2|Smk b3|Smk b4') out.push('✂ running block: items are ' + li);
                        if (v.querySelector('.cp-tm-topb .cp-tm-bnm').value !== 'Smk b1, Smk b2, Smk b3, Smk b4') out.push('✂ running block: title is ' + v.querySelector('.cp-tm-topb .cp-tm-bnm').value);
                        if (qn().some(b => /Smk b\d/.test(nm(b)))) out.push('✂ running block: something went to Up next');
                        if (!v.querySelector('.cp-tm-topb [data-tm="split"]').classList.contains('cp-dim')) out.push('✂ running block: still lit');
                        window.fwSwAppend('Smk b5'); await w();
                        v.querySelector('.cp-tm-topb [data-tm="bnext"]').click(); await w(); // b1 done → last
                        const st = [...v.querySelectorAll('.cp-tm-topb .cp-tm-it:not(.cp-tm-new)')].map(i => i.classList.contains('done') ? 'd' : 'o').join(''); if (st !== 'ooood') out.push('done part not below the open ones: ' + st);
                        bids.push(v.querySelector('.cp-tm-topb').dataset.bid); }
                      T.swStop(); await w(); // the started block (b2 left) is one of today's: Up next sits above it
                      { const q = v.querySelector('.cp-tm-q'), b = v.querySelector('.cp-tm-blk[data-bid="' + bids[bids.length - 1] + '"]'); if (!q || !b || q.getBoundingClientRect().top >= b.getBoundingClientRect().top) out.push('Up next not above today\'s blocks'); }
                      qn().filter(b => /^Smk /.test(nm(b))).forEach(b => bids.push(b.dataset.bid)); bids.forEach(b => b && window.fwSwDropBlock(b)); ids.forEach(i => i && T.swDel(i)); await w(); }
                    { // 12/18: a title typed in the running box (save still waiting) + ＋ Add to current = both combined, parts under one block
                    const T = window.fwTimer, w = () => window.__settle(1100); T.swStart('Smk rn0'); await w(); const id0 = T.replay().cur;
                    const rn = v.querySelector('.cp-tm-rn'); if (!rn) out.push('＋ typed title: no running box');
                    else { rn.value = 'Smk rn1, Smk rn2'; rn.dispatchEvent(new Event('input', { bubbles: true })); window.fwSwAddText('Smk rn3'); await w();
                      const tb = v.querySelector('.cp-tm-topb'), nmv = tb && tb.querySelector('.cp-tm-bnm').value, li = tb ? [...tb.querySelectorAll('.cp-tm-iin:not(.cp-tm-gst)')].map(i => i.value).join('|') : '';
                      if (nmv !== 'Smk rn1, Smk rn2, Smk rn3' || li !== 'Smk rn1|Smk rn2|Smk rn3') out.push('＋ typed title: not combined: ' + nmv + ' / ' + li);
                      if (tb) window.fwSwDropBlock(tb.dataset.bid); }
                    T.swStop(); await w(); T.swDel(id0); await w(); }
                    { // ＋ Next block (12/14; 12/17 also while idle, "taking a break"): name → Up next block, empty first line focused; left empty = takes the name.
                      if (!v.querySelector('.cp-tm-nbin')) out.push('Next block: box missing while idle (12/17: on a break, load the next block)');
                      { const nb0 = v.querySelector('.cp-tm-nbin'), sp = v.querySelector('[data-tm="nbsplit"]'); // 12/17 04:41: ✂ in the Next block box = one Up next block
                        if (!nb0 || !sp) out.push('Next block: no ✂ beside the box');
                        else { nb0.value = 'Smk nbs A, Smk nbs B, Smk nbs C'; nb0.dispatchEvent(new Event('input', { bubbles: true }));
                          if (sp.classList.contains('cp-dim')) out.push('Next block ✂: still dim with commas');
                          sp.click(); await window.__settle(1200);
                          const qq = [...v.querySelectorAll('.cp-tm-qb')].find(b => /Smk nbs A, Smk nbs B/.test(b.textContent));
                          if (!qq || qq.querySelectorAll('.cp-tm-it').length !== 3) out.push('Next block ✂: no Up next block with 3 parts');
                          if (qq) { window.fwSwDropBlock(qq.dataset.bid); await window.__settle(1100); } } }
                      { const nb1 = v.querySelector('.cp-tm-nbin'), tk = v.querySelector('[data-tm="ntask"]'); // 12/17 05:14: Task = one item in Up next, commas kept
                        if (!nb1 || !tk || !v.querySelector('.cp-tm-nbb[data-tm="nblk"]')) out.push('Next block / task: no Block + Task buttons');
                        else { nb1.value = 'Smk task, one'; nb1.dispatchEvent(new Event('input', { bubbles: true })); tk.click(); await window.__settle(1200);
                          const qt = [...v.querySelectorAll('.cp-tm-qb')].find(b => [...b.querySelectorAll('.cp-tm-iin')].some(t => t.value === 'Smk task, one'));
                          if (!qt || qt.querySelectorAll('.cp-tm-it').length !== 1 || (qt.querySelector('.cp-tm-iin') || {}).value !== 'Smk task, one') out.push('Next task: not one Up next item with the whole text');
                          if (qt && (qt.querySelector('.cp-tm-bh') || !qt.classList.contains('cp-tm-qt') || !qt.querySelector('.cp-tm-it [data-tm="qx"]'))) out.push('Next task: drawn as a block (title bar) instead of one task line with ✕');
                          if (qt) { window.fwSwDropBlock(qt.dataset.bid); await window.__settle(1100); } } }
                      { // 12/21: hold-drag in the timer (mouse = press + move): reorder parts, task onto task = one block, Up next order
                        const D = window.fwTmDrag, w = () => window.__settle(1100), qbs = () => [...v.querySelectorAll('.cp-tm-qb')];
                        const qOf = re => qbs().find(b => [...b.querySelectorAll('.cp-tm-iin')].some(t => re.test(t.value)) || re.test((b.querySelector('.cp-tm-bn') || {}).textContent || ''));
                        const mk = async t => { const nb = v.querySelector('.cp-tm-nbin'); nb.value = t; nb.dispatchEvent(new Event('input', { bubbles: true })); v.querySelector('[data-tm="ntask"]').click(); await w(); };
                        if (!D) out.push('Timer drag: no fwTmDrag');
                        else { window.fwSwQueue('Smk dg A, Smk dg B, Smk dg C'); await w();
                          let b = qOf(/Smk dg A/), sig = () => [...(qOf(/Smk dg A/) || v).querySelectorAll('.cp-tm-it:not(.done) .cp-tm-iin')].map(t => t.value).join('|');
                          if (!b) out.push('Timer drag: queued block not listed');
                          else { b.scrollIntoView({block: 'center'}); const rC = [...b.querySelectorAll('.cp-tm-it')].find(r => r.querySelector('.cp-tm-iin').value === 'Smk dg C'), rA = b.querySelector('.cp-tm-it');
                            const ck = rC.querySelector('.cp-tm-ck'), a = ck.getBoundingClientRect(), t = rA.getBoundingClientRect(), M = (k, el, x, y) => el.dispatchEvent(new MouseEvent(k, {bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0}));
                            M('mousedown', ck, a.left + 3, a.top + 3); M('mousemove', document, a.left + 3, a.top - 6); M('mousemove', document, t.left + 40, t.top + 3);
                            if (!D.on() || !document.querySelector('#calPanel .cp-tm-ghost')) out.push('Timer drag: press + move did not start a drag (no ghost)');
                            M('mouseup', document, t.left + 40, t.top + 3); await w();
                            if (sig() !== 'Smk dg C|Smk dg A|Smk dg B') out.push('Timer drag: C dropped above A, order now ' + sig());
                            if (document.querySelector('#calPanel .cp-tm-ghost, #calPanel .cp-tm-lift')) out.push('Timer drag: ghost / lifted row left behind'); }
                          await mk('Smk dg T1'); await mk('Smk dg T2');
                          const t1 = qOf(/Smk dg T1/), t2 = qOf(/Smk dg T2/);
                          if (!t1 || !t2) out.push('Timer drag: tasks not listed');
                          else { const l = qbs().map(n => n.dataset.bid); // Up next order: T2 to the very top
                            D.drop({kind: 'q', bid: t2.dataset.bid, iid: ''}, {gap: 0, list: l}); await w();
                            if (!/Smk dg T2/.test((qbs()[0] || {}).textContent + [...qbs()[0].querySelectorAll('.cp-tm-iin')].map(t => t.value).join())) out.push('Timer drag: task not moved to the top of Up next');
                            const s1 = D.src(qOf(/Smk dg T1/).querySelector('.cp-tm-it')); // task onto task = one Up next block of both
                            D.drop(s1, {merge: qOf(/Smk dg T2/).dataset.bid}); await w();
                            const m = qOf(/Smk dg T2/), nm = m ? [...m.querySelectorAll('.cp-tm-iin')].map(t => t.value).join('|') : '';
                            if (!m || m.classList.contains('cp-tm-qt') || nm !== 'Smk dg T2|Smk dg T1' || qbs().filter(n => /Smk dg T1/.test([...n.querySelectorAll('.cp-tm-iin')].map(t => t.value).join())).length !== 1) out.push('Timer drag: task onto task did not make one block (' + nm + ')');
                            if (m) { D.drop({kind: 'item', bid: m.dataset.bid, iid: [...m.querySelectorAll('.cp-tm-it')][1].dataset.iid}, {into: (qOf(/Smk dg A/) || {dataset: {}}).dataset.bid, before: ''}); await w(); // a part into the next block, at its end
                              if (sig() !== 'Smk dg C|Smk dg A|Smk dg B|Smk dg T1') out.push('Timer drag: part into another block: ' + sig()); } }
                          { // 12/22: the ＋ Next block box = drop spot: first drop makes an Up next block, the next drop adds to it (like ✂); an event title via fwTmEvDrop
                            const nbx = v.querySelector('.cp-tm-nb'); nbx.scrollIntoView({block: 'center'}); const r = nbx.getBoundingClientRect();
                            if (!window.fwTmEvDrop || !window.fwTmEvDrop(r.left + 20, r.top + r.height / 2, 'Smk ev A')) out.push('Next block spot: event drop not taken');
                            await w(); { const t0 = qOf(/Smk ev A/); if (!t0 || !t0.classList.contains('cp-tm-qt')) out.push('Next block spot: one dropped event is not a task line (12/22: "it creates a task")'); }
                            D.drop({kind: 'text', parts: [{n: 'Smk ev B', done: false}, {n: 'Smk ev C', done: false}]}, {next: true}); await w(); // task + drop = block "A, B, C"
                            const e = qOf(/Smk ev A/), en = e ? [...e.querySelectorAll('.cp-tm-iin')].map(t => t.value).join('|') : '';
                            if (en !== 'Smk ev A|Smk ev B|Smk ev C' || !/Smk ev A, Smk ev B, Smk ev C/.test((e.querySelector('.cp-tm-bn') || {}).textContent || '')) out.push('Next block spot: got ' + en);
                            if (e) { const ei = [...e.querySelectorAll('.cp-tm-it')].map(n => n.dataset.iid); e.querySelector('[data-tm="qgo"]').click(); await w(); window.fwTimer.swStop(); await w(); ei.forEach(id => window.fwTimer.swRec([{act: 'fix', id, item: 'swdel', value: 1}])); await w(); }
                            D.drop({kind: 'text', parts: [{n: 'Smk ev D', done: false}]}, {next: true}); await w();
                            const e2 = qOf(/Smk ev D/); if (!e2 || /Smk ev A/.test(e2.textContent)) out.push('Next block spot: after ▶ the next drop did not start a new block');
                            const e3 = e2;
                            if (typeof window.fwTmEvHover !== 'function') out.push('Next block spot: no fwTmEvHover (All day box drags)');
                            if (e3) window.fwSwDropBlock(e3.dataset.bid); }
                          [/Smk dg A/, /Smk dg T2/].forEach(re => { const n = qOf(re); if (n) window.fwSwDropBlock(n.dataset.bid); }); await w(); } }
                      window.fwTimer.swStart('Smoke nb run'); await window.__settle(1200);
                      const nb = v.querySelector('.cp-tm-nbin');
                      if (!nb) out.push('Next block: no box under the running entry');
                      else { nb.value = 'Smoke nb blk'; nb.dispatchEvent(new Event('input', { bubbles: true })); v.querySelector('[data-tm="nblk"]').click(); await window.__settle(1200);
                        const qb = () => [...v.querySelectorAll('.cp-tm-qb')].find(b => /Smoke nb blk/.test(b.querySelector('.cp-tm-bn') ? b.querySelector('.cp-tm-bn').textContent : ''));
                        const q = qb(), f = q && q.querySelector('.cp-tm-iin');
                        if (!q || q.querySelectorAll('.cp-tm-it').length !== 1 || !f || f.value !== '') out.push('Next block: no Up next block with one empty line');
                        else if (document.activeElement !== f) out.push('Next block: empty line not focused');
                        if (f) { f.blur(); await window.__settle(1200); const f2 = qb() && qb().querySelector('.cp-tm-iin'); if (!f2 || f2.value !== 'Smoke nb blk') out.push('Next block: empty line left empty did not take the name (' + (f2 && f2.value) + ')'); }
                        if (qb()) { window.fwSwDropBlock(qb().dataset.bid); await window.__settle(1100); } }
                      window.fwTimer.swStop(); await window.__settle(1100); }
                    { // Auto Up next (12/13): a repeating comma event on a "Repeat" calendar loads itself once; ✕ sticks; ⚙ has its pills.
                      if (!window.fwSwAuto) out.push('Auto Up next: no fwSwAuto');
                      else { const st = Date.now() + 3600e3, ev = {title: '[]Smoke auto A, []Smoke auto B' /* 12/17: a leading box = split at boxes */, eventId: 'smk-auto', startMs: st, calId: 'smk-rep', cal: 'Jan 1, 2025 Repeat Tasks', recurring: true};
                        const ab = () => [...v.querySelectorAll('.cp-tm-qb')].filter(b => /Smoke auto A, \[\]Smoke auto B/.test(b.textContent));
                        window.fwSwAuto([ev, Object.assign({}, ev, {eventId: 'smk-auto-x', calId: 'smk-other', cal: 'Other'})]); await window.__settle(2000);
                        if (ab().length !== 1) out.push('Auto Up next: expected 1 auto block, got ' + ab().length);
                        else if (/\[\]/.test([...ab()[0].querySelectorAll('.cp-tm-it textarea')].map(i => i.textContent).join('|'))) out.push('Auto Up next: [] mark kept on an item');
                        window.fwSwAuto([ev]); await window.__settle(2000);
                        if (ab().length !== 1) out.push('Auto Up next: loaded twice');
                        { // 12/16 Up next panel: own scroll box + ▴ Hide at its bottom → one ▸ bar → back.
                          const hb = v.querySelector('.cp-tm-q > [data-tm="qhide"]');
                          if (!v.querySelector('.cp-tm-q > .cp-tm-qs .cp-tm-qb') || !hb) out.push('Up next panel: no scroll box / Hide button');
                          else { hb.click(); await window.__settle(150); const bar = v.querySelector('[data-tm="qshow"]');
                            if (!bar || ab().length) out.push('Up next panel: Hide did not fold it to a bar');
                            if (bar) { bar.click(); await window.__settle(150); } if (ab().length !== 1) out.push('Up next panel: Show did not bring it back'); } }
                        const b0 = ab()[0]; if (b0) { b0.querySelector('[data-tm="qx"]').click(); await window.__settle(1100); }
                        window.fwSwAuto([ev]); await window.__settle(2000);
                        if (ab().length) out.push('Auto Up next: came back after ✕');
                        const lead = () => { const c = v.querySelector('[data-tm="set"]'); if (c && !v.querySelector('[data-tm="alead"]')) c.click(); };
                        lead(); await window.__settle(150);
                        if (!v.querySelector('[data-tm="acal"][data-cal="smk-rep"]')) out.push('Auto Up next: no calendar pill in ⚙');
                        if (!v.querySelector('.cp-tm-auto')) out.push('Auto Up next: no status line in ⚙');
                        if (!window.fwCalCached) out.push('Auto Up next: no fwCalCached (reads only the days on screen)');
                        { // 12/16 master switch: Off = nothing loads by itself; On again = loads.
                          const sw = () => v.querySelector('[data-tm="aall"]'); if (!sw()) out.push('Auto Up next: no On / Off switch in ⚙');
                          else { sw().click(); await window.__settle(150); const e2 = Object.assign({}, ev, {eventId: 'smk-auto-off', startMs: st + 60e3});
                            if (window.fwSwAutoAll()) out.push('Auto Up next: switch did not turn it off');
                            if (v.querySelector('[data-tm="alead"]')) out.push('Auto Up next: lead pill shown while off');
                            window.fwSwAuto([e2]); await window.__settle(2000);
                            if (ab().length) out.push('Auto Up next: loaded while switched off');
                            if (sw()) { sw().click(); await window.__settle(150); }
                            if (!window.fwSwAutoAll()) out.push('Auto Up next: switch did not turn it back on'); } }
                        ab().forEach(b => window.fwSwDropBlock(b.dataset.bid)); await window.__settle(1100);
                        const c2 = v.querySelector('[data-tm="set"]'); if (c2 && c2.getAttribute('aria-expanded') === 'true') { c2.click(); await window.__settle(150); } } }
                    { const cog = v.querySelector('[data-tm="set"]'); // 12/13: lane switch lives behind ⚙ (bottom)
                      if (!cog) out.push('Timer tab: no ⚙ settings button'); else if (v.querySelector('[data-tm="lane"]')) out.push('Timer tab: lane switch shown without ⚙');
                      if (cog) { cog.click(); await window.__settle(150); } }
                    { const lb = v.querySelector('[data-tm="lane"]'); // lane toggle hides / shows the calendar lane
                      if (!lb) out.push('Timer tab: no calendar lane toggle');
                      else { lb.click(); await window.__settle(1100); if (p.querySelector('.cp-swl')) out.push('Timer tab: lane Off still shows lines');
                        v.querySelector('[data-tm="lane"]').click(); await window.__settle(1100); } }
                    // Toggl-style groups (12/8): two entries named "Grp T" today = one row ×2 with the total; tap ×2 = the entries.
                    { for (let k = 0; k < 2; k++) { window.fwTimer.swStart('Grp T'); await window.__settle(1100); window.fwTimer.swStop(); await window.__settle(1100); }
                      const g = [...v.querySelectorAll('.cp-tm-grp')].find(r => /Grp T/.test(r.textContent));
                      if (!g) out.push('Timer groups: no group row for 2 same-name entries');
                      else { if ((g.querySelector('.cp-tm-gn') || {}).textContent !== '2') out.push('Timer groups: count not 2');
                        if ([...v.querySelectorAll('.cp-tm-row')].some(r => /Grp T/.test(r.textContent))) out.push('Timer groups: single rows shown while closed');
                        g.querySelector('.cp-tm-gn').click(); await window.__settle(1100);
                        if (v.querySelectorAll('.cp-tm-row.cp-tm-sub').length !== 2) out.push('Timer groups: opening did not show 2 entries');
                        [...v.querySelectorAll('.cp-tm-grp')].find(r => /Grp T/.test(r.textContent)).querySelector('.cp-tm-gn').click(); await window.__settle(1100);
                        if (v.querySelector('.cp-tm-row.cp-tm-sub')) out.push('Timer groups: closing left the entries'); } }
                    // Untracked gaps (12/8): an entry 2 h ago (20 min long) + the one just made = a gap row; + → name → an entry fills it.
                    { const gb = v.querySelector('[data-tm="gaps"]'); if (!gb) out.push('Timer ⚙: no Untracked time switch'); else if (!window.fwTmGaps()) { gb.click(); await window.__settle(150); }
                      if (!window.fwTmGaps()) out.push('Timer ⚙: Untracked switch did not turn it on'); }
                    { const T = window.fwTimer, n0 = Date.now(), gid = T.rid('sw-');
                      T.swRec([{act: 'start', id: gid, name: 'Gap A'}, {act: 'finish', id: gid}, {act: 'fix', id: gid, item: 'swa', value: n0 - 7200e3, name: 'Gap A'}, {act: 'fix', id: gid, item: 'swb', value: n0 - 6000e3, name: 'Gap A'}]);
                      await window.__settle(1100);
                      const gr = v.querySelector('.cp-tm-gap');
                      if (!gr) out.push('Timer gaps: no untracked row');
                      else { gr.querySelector('[data-tm="gap"]').click(); await window.__settle(150);
                        const gi = v.querySelector('.cp-tm-gin'); if (!gi) out.push('Timer gaps: + did not open the name box');
                        else { gi.value = 'Filled gap'; v.querySelector('[data-tm="gapsave"]').click(); await window.__settle(1200);
                          if (!window.__fwGapFills) out.push('Timer gaps: save did not fill');
                          const fr = [...v.querySelectorAll('.cp-tm-row')].find(r => /Filled gap/.test(r.textContent)); if (!fr) out.push('Timer gaps: filled entry not listed'); } }
                      { const g2 = v.querySelector('.cp-tm-gap'); // ✕ hides one untracked row (12/13)
                        if (g2) { const k = g2.dataset.gap; g2.querySelector('[data-tm="gapx"]').click(); await window.__settle(150);
                          if (v.querySelector('.cp-tm-gap[data-gap="' + k + '"]')) out.push('Timer gaps: ✕ did not hide the row'); } } }
                    // 12/7: tap a row → edit card: rename + start 30 min earlier (end stays) → Save; duration typed → end moves; hold a row = delete, Undo.
                    const rowOf = re => [...v.querySelectorAll('.cp-tm-row')].find(r => re.test(r.textContent));
                    const chg = (el, val) => { el.value = val; el.dispatchEvent(new Event('change', {bubbles: true})); };
                    const r0 = rowOf(/Smoke timer row/), cd = () => document.querySelector('.tm-cardwrap .tm-card');
                    if (!r0) out.push('Timer tab: row missing');
                    else { r0.querySelector('.cp-tm-nm').click(); await window.__settle(120);
                      const c = cd();
                      if (!c) out.push('Timer tab: tap a row did not open the edit card');
                      else { c.querySelector('.tm-c-name').value = 'Smoke timer edited';
                        const ta = c.querySelector('.tm-c-a'), [hh, mm] = ta.value.split(':').map(Number), t = (hh * 60 + mm + 1440 - 30) % 1440;
                        const d0 = c.querySelector('.tm-c-d').value, e0 = c.querySelector('.tm-c-b').value;
                        chg(ta, String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'));
                        // 12/17 (Julius): a new start moves the end too, length kept (like Google)
                        if (c.querySelector('.tm-c-d').value !== d0 || c.querySelector('.tm-c-b').value === e0) out.push('edit card: earlier start did not move the end with it (' + d0 + ' → ' + c.querySelector('.tm-c-d').value + ')');
                        chg(c.querySelector('.tm-c-d'), '30:00');
                        const b0 = c.querySelector('.tm-c-b').value; chg(c.querySelector('.tm-c-d'), '45:00');
                        if (c.querySelector('.tm-c-b').value === b0) out.push('edit card: typed duration did not move the end');
                        chg(c.querySelector('.tm-c-d'), '30:00');
                        c.querySelector('[data-tc="save"]').click(); await window.__settle(200);
                        if (document.querySelector('.tm-cardwrap')) out.push('edit card: Save did not close it');
                        const r2 = rowOf(/Smoke timer edited/), d = ((r2 && r2.querySelector('.cp-tm-d')) || {}).textContent || '';
                        if (!r2) out.push('edit card: rename not saved');
                        else if (!/^30:\d\d$/.test(d)) out.push('edit card: times not saved (' + d + ')');
                        if (r2) { r2.querySelector('.cp-tm-nm').click(); await window.__settle(120); const c2 = cd();
                          if (c2) { const ea = c2.querySelector('.tm-c-a'), eb = c2.querySelector('.tm-c-b'); chg(eb, ea.value);
                            if (!c2.querySelector('[data-tc="save"]').disabled && !/after start|day/.test(c2.querySelector('.tm-c-msg').textContent)) out.push('edit card: end = start not flagged');
                            c2.querySelector('[data-tc="cancel"]').click(); await w(80); } }
                            if (r2) { const rr = r2.getBoundingClientRect(), o = {bubbles: true, cancelable: true, clientX: rr.left + 40, clientY: rr.top + 10, pointerId: 2, isPrimary: true};
                              r2.dispatchEvent(new PointerEvent('pointerdown', o)); await window.__settle(600); r2.dispatchEvent(new PointerEvent('pointerup', o)); await window.__settle(200);
                              // 12/6 22:00: hold = 🗑 Delete button; a tap outside closes it (entry stays), tap it → deleted
                              let hb = document.querySelector('.cp-tm-holdm .urg-del');
                              if (!rowOf(/Smoke timer edited/)) out.push('Timer tab: hold deleted the entry with no button');
                              if (!hb) out.push('Timer tab: hold did not show the 🗑 Delete button');
                              else { document.body.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true, clientX: 2, clientY: 2})); await w(50);
                                if (document.querySelector('.cp-tm-holdm') || !rowOf(/Smoke timer edited/)) out.push('Timer tab: a tap outside did not just close the Delete menu');
                                const r4 = rowOf(/Smoke timer edited/); if (r4) { const q = r4.getBoundingClientRect(), o2 = {...o, clientX: q.left + 40, clientY: q.top + 10};
                                  r4.dispatchEvent(new PointerEvent('pointerdown', o2)); await window.__settle(600); r4.dispatchEvent(new PointerEvent('pointerup', o2)); await window.__settle(150); }
                                hb = document.querySelector('.cp-tm-holdm .urg-del'); if (hb) hb.click(); await window.__settle(200); }
                              if (rowOf(/Smoke timer edited/)) out.push('Timer tab: 🗑 Delete did not delete the entry');
                              else if (window.fwUndo && window.fwUndo.undo) { window.fwUndo.undo(); await window.__settle(1100);
                                const r3 = rowOf(/Smoke timer edited/);
                                if (!r3) out.push('Timer tab: Undo did not bring the entry back');
                                else { window.fwTimer.swDel(r3.dataset.id); window.fwUndo.flush && window.fwUndo.flush(); } } } } } }
                  { // 12/22: Later blocks + order: a Later row onto another = a Later block (stays in Later); drag = reorder
                    const D = window.fwTmDrag, w = () => window.__settle(1100), id = re => { const n = [...v.querySelectorAll('.cp-tm-ski')].find(r => re.test(r.textContent)); return n ? n.dataset.iid : ''; };
                    const sig = () => [...v.querySelectorAll('.cp-tm-sk .cp-tm-ski, .cp-tm-sk .cp-tm-skgh')].filter(n => /Smk L\d/.test(n.textContent)).map(n => n.matches('.cp-tm-skgh') ? '[' + n.querySelector('.cp-tm-skgn').textContent + ']' : n.querySelector('.cp-tm-skn').textContent).join('|');
                    if (!D || !window.fwSwLater) out.push('Later blocks: no fwTmDrag / fwSwLater');
                    else { window.fwSwLater('Smk L1'); window.fwSwLater('Smk L2'); window.fwSwLater('Smk L3'); await w();
                      D.drop({kind: 'later', iid: id(/Smk L1/), el: null}, {gap: 0, list: [id(/Smk L3/)]}); await w();
                      if (sig() !== 'Smk L1|Smk L3|Smk L2') out.push('Later order: L1 moved to the top, got ' + sig());
                      D.drop({kind: 'later', iid: id(/Smk L2/), el: null}, {lmerge: id(/Smk L1/)}); await w();
                      if (sig() !== '[Smk L1, Smk L2]|Smk L1|Smk L2|Smk L3') out.push('Later block: L2 onto L1, got ' + sig());
                      const r3 = [...v.querySelectorAll('.cp-tm-ski')].find(r => /Smk L3/.test(r.textContent)), r1 = [...v.querySelectorAll('.cp-tm-skg .cp-tm-ski')].find(r => /Smk L1/.test(r.textContent));
                      if (r3 && r1) { r1.closest('.cp-tm-skg').scrollIntoView({block: 'center'}); r1.closest('.cp-tm-sk').scrollTop = 0; await window.__settle(50); const a = r3.querySelector('.cp-tm-ck').getBoundingClientRect(), t = r1.getBoundingClientRect(), M = (k, el, x, y) => el.dispatchEvent(new MouseEvent(k, {bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0}));
                        M('mousedown', r3.querySelector('.cp-tm-ck'), a.left + 2, a.top + 2); M('mousemove', document, a.left + 2, a.top - 8); M('mousemove', document, t.left + 60, t.top + t.height / 2); M('mouseup', document, t.left + 60, t.top + t.height / 2); await w();
                        if (sig() !== '[Smk L1, Smk L2, Smk L3]|Smk L1|Smk L2|Smk L3') { const hit = document.elementFromPoint(t.left + 60, t.top + t.height / 2); out.push('Later block: L3 dragged onto L1 did not join, got ' + sig() + ' (at the drop point: ' + (hit ? hit.className : 'nothing') + ', rows ' + Math.round(a.top) + ' → ' + Math.round(t.top) + ', screen ' + innerHeight + ')'); } }
                      { // 12/22 18:16: a Later task's name is editable, in a Later block and on its own; the list reaches its end
                        const edit = async (re, to) => { const n = [...v.querySelectorAll('.cp-tm-skn')].find(x => re.test(x.value)); if (!n) return out.push('Later edit: no row ' + re);
                          n.focus(); n.value = to; n.dispatchEvent(new Event('input', {bubbles: true})); n.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true, cancelable: true})); await w(); };
                        window.fwSwLater('Smk L4'); await w(); await edit(/^Smk L2$/, 'Smk L2 new'); await edit(/^Smk L4$/, 'Smk L4 new'); await edit(/^Smk L3$/, '');
                        const s2 = sig(); if (!s2.includes('[Smk L1, Smk L2 new, Smk L3]|Smk L1|Smk L2 new|Smk L3') || !/(^|\|)Smk L4 new(\||$)/.test(s2)) out.push('Later edit: got ' + s2);
                        const nw = v.querySelector('.cp-tm-now'), sk = v.querySelector('.cp-tm-sk'), lr = [...v.querySelectorAll('.cp-tm-ski')].pop();
                        if (sk.scrollHeight > sk.clientHeight + 1) out.push('Later list: has its own scroll box again');
                        nw.scrollTop = 1e5; if (lr.getBoundingClientRect().bottom > nw.getBoundingClientRect().bottom + 2) out.push('Later list: last row out of reach'); nw.scrollTop = 0;
                        const x4 = [...v.querySelectorAll('.cp-tm-ski')].find(r => /Smk L4/.test(r.textContent)); if (x4) x4.querySelector('[data-tm="skx"]').click(); await w(); }
                      const g = [...v.querySelectorAll('.cp-tm-skg')].find(n => /Smk L1/.test(n.textContent)); if (g) g.querySelector('[data-tm="skgx"]').click(); await w();
                      if (/Smk L\d/.test((v.querySelector('.cp-tm-sk') || {}).textContent || '')) out.push('Later block: ✕ did not clear the block'); } }
                  { // 12/22 18:52: Up next + Later = one list: anything goes between anything; Up next onto a Later row = one Up next block of both
                    const D = window.fwTmDrag, T = window.fwTimer, w = () => window.__settle(1100), qs = () => v.querySelector('.cp-tm-q > .cp-tm-qs');
                    const U = () => qs() ? [...qs().children].map(n => ({n, id: n.dataset.iid || n.dataset.bid || n.querySelector('.cp-tm-ski').dataset.iid, t: n.matches('.cp-tm-skg') ? '[' + n.querySelector('.cp-tm-skgn').textContent + ']' : n.querySelector('.cp-tm-bn') ? '{' + n.querySelector('.cp-tm-bn').textContent + '}' : n.querySelector('textarea').value})) : [];
                    const my = () => U().filter(u => /Smk M/.test(u.t)), sg = () => my().map(u => u.t).join('|'), of = t => my().find(u => u.t === t), ids = () => U().map(u => u.id);
                    const src = u => D.src(u.n.querySelector('.cp-tm-ck')), is = (want, what) => { if (sg() !== want) out.push('one list: ' + what + ': ' + sg() + ' (want ' + want + ')'); };
                    if (T.replay().cur) { T.swStop(); await w(); }
                    window.fwSwLater('Smk M1'); window.fwSwLater('Smk M2'); window.fwSwQueue('Smk M3'); window.fwSwQueue('Smk M4, Smk M5'); await w();
                    if (v.querySelectorAll('.cp-tm-qh').length !== 1) out.push('one list: ' + v.querySelectorAll('.cp-tm-qh').length + ' headings');
                    is('{Smk M3}|{Smk M4, Smk M5}|Smk M2|Smk M1', 'Up next first, Later under it');
                    D.drop({kind: 'q', bid: of('{Smk M3}').id, iid: ''}, {gap: ids().indexOf(of('Smk M1').id), list: ids()}); await w(); is('{Smk M4, Smk M5}|Smk M2|{Smk M3}|Smk M1', 'Up next entry between Later rows');
                    D.drop(src(of('Smk M1')), {gap: ids().indexOf(of('{Smk M4, Smk M5}').id), list: ids()}); await w(); is('Smk M1|{Smk M4, Smk M5}|Smk M2|{Smk M3}', 'Later row above an Up next block');
                    { const n0 = T.events().length; D.drop(src(of('Smk M1')), {gap: ids().indexOf(of('{Smk M3}').id), list: ids()}); await w(); is('{Smk M4, Smk M5}|Smk M2|Smk M1|{Smk M3}', 'second move'); if (T.events().length - n0 > 2) out.push('one list: a move rewrote the whole list (' + (T.events().length - n0) + ' records)'); }
                    { const a = of('{Smk M3}').n, t = of('Smk M2').n; t.scrollIntoView({block: 'center'}); await window.__settle(50); const r = t.getBoundingClientRect(), d = D.at(r.left + 60, r.top + r.height / 2, {kind: 'q', bid: a.dataset.bid, iid: '', el: a});
                      if (!d || !d.lmerge) out.push('one list: Up next over a Later row gives ' + JSON.stringify(d && Object.keys(d))); else { D.drop({kind: 'q', bid: a.dataset.bid, iid: ''}, d); await w(); is('{Smk M4, Smk M5}|{Smk M2, Smk M3}|Smk M1', 'Up next onto a Later row'); } }
                    { const b = of('{Smk M2, Smk M3}'), l = b ? [...b.n.querySelectorAll('.cp-tm-iin')].map(x => x.value).join('|') : ''; if (l !== 'Smk M2|Smk M3') out.push('one list: merged parts ' + l); }
                    my().forEach(u => u.n.dataset.iid ? T.swRec([{act: 'fix', id: u.id, item: 'swskx', value: 1}]) : window.fwSwDropBlock(u.id)); await w(); if (my().length) out.push('one list: left over ' + sg()); }
                  { // 12/23: a running block that ends (■, or another timer starts) leaves its unfinished tasks in Later; ▶ takes them back
                    const T = window.fwTimer, w = () => window.__settle(1100), lat = re => [...v.querySelectorAll('.cp-tm-ski .cp-tm-skn')].map(n => n.textContent).filter(t => re.test(t)).join('|');
                    if (T.replay().cur) { T.swStop(); await w(); }
                    window.fwSwBlock('Smk U1, Smk U2, Smk U3, Smk U4'); await w(); const tb = v.querySelector('.cp-tm-topb'), bid = tb && tb.dataset.bid;
                    if (!bid) out.push('unfinished → Later: no running block');
                    else { v.querySelector('.cp-tm-topb .cp-tm-it.run [data-tm="bnext"]').click(); await w(); // U1 done, U2 runs
                      const u4 = [...v.querySelectorAll('.cp-tm-topb .cp-tm-it')].find(n => /^Smk U4$/.test((n.querySelector('.cp-tm-iin') || {}).value || '')); T.swRec([{act: 'fix', id: u4.dataset.iid, item: 'swdel', value: 1}]); await w(); // U4 deleted
                      if (lat(/Smk U/)) out.push('unfinished → Later: moved while still running: ' + lat(/Smk U/));
                      v.querySelector('.cp-tm-topb [data-tm="stop"]').click(); await w();
                      if (lat(/Smk U/) !== 'Smk U2|Smk U3') out.push('unfinished → Later: after ■ got ' + lat(/Smk U/));
                      const go = v.querySelector('.cp-tm-blk[data-bid="' + bid + '"] [data-tm="bgo"]'); if (!go) out.push('unfinished → Later: stopped block has no ▶');
                      else { go.click(); await w(); const r = window.fwSwRunning(); if (!r || r.name !== 'Smk U2' || lat(/Smk U/)) out.push('unfinished → Later: ▶ did not take them back: ' + (r && r.name) + ' / ' + lat(/Smk U/)); }
                      T.swStart('Smk Uplain'); await w(); const pid = T.replay().cur;
                      if (lat(/Smk U/) !== 'Smk U2|Smk U3') out.push('unfinished → Later: after another start got ' + lat(/Smk U/));
                      T.swStop(); await w(); if (/Uplain/.test(lat(/Smk U/))) out.push('unfinished → Later: a plain timer went to Later');
                      window.fwSwDropBlock(bid); T.swDel(pid); await w(); } }
                  { // 12/7 timer blocks from comma lists: ▶ on "A, B, C" → a block, first runs; ✓ → next; Enter on an item adds one after; + at the end; lane = one column.
                    if (!window.fwSwBlock) out.push('timer block: no fwSwBlock');
                    else { if (window.fwTimer.replay().cur) { window.fwTimer.swStop(); await window.__settle(300); }
                      const n = window.fwSwBlock('Smoke blk A, Smoke blk B, Smoke blk C'); await window.__settle(1100);
                      const bk = () => [...v.querySelectorAll('.cp-tm-blk')].find(b => /Smoke blk A, Smoke blk B/.test(b.textContent));
                      const its = () => { const l = bk() ? [...bk().querySelectorAll('.cp-tm-it:not(.cp-tm-new)')] : [], d = i => i.classList.contains('done'); return l.filter(d).concat(l.filter(i => !d(i))); }; // run order: done parts are drawn last since 12/15
                      const top = () => (v.querySelector('.cp-tm-topb .cp-tm-it.run .cp-tm-iin') || v.querySelector('.cp-tm-rn') || {}).value;
                      if (n !== 3 || !bk()) out.push('timer block: not made (' + n + ')');
                      else { let I = its();
                        // 12/13: a running block = the top box (its whole text, editable) with its parts listed under it, not repeated below
                        if ((v.querySelector('.cp-tm-topb .cp-tm-bnm') || {}).value !== 'Smoke blk A, Smoke blk B, Smoke blk C') out.push('timer block: top box does not hold the whole text');
                        if (v.querySelector('.cp-tm-top [data-tm="bnext"]')) out.push('timer block: top row still has a ✓ (12/13: dropped for room)');
                        if ([...v.querySelectorAll('.cp-tm-blk')].filter(b => /Smoke blk A, Smoke blk B/.test(b.textContent)).length !== 1) out.push('timer block: running block also drawn in the list');
                        if (!/\d+:\d\d/.test((bk().querySelector('[data-tmb]') || {}).textContent || '')) out.push('timer block: closed line has no total');
                        if (I.length !== 3 || !I[0].classList.contains('run') || !I[1].classList.contains('wait')) out.push('timer block: first item not running / others waiting');
                        // 12/13: parts sit in one CSS-columns box (column-major flow when there's room)
                        { const ci = bk().querySelector('.cp-tm-its'); if (!ci || ci.querySelectorAll(':scope > .cp-tm-it:not(.cp-tm-new)').length !== 3 || getComputedStyle(ci).columnWidth === 'auto') out.push('timer block: parts not in the columns box'); }
                        if (top() !== 'Smoke blk A') out.push('timer block: running name is ' + top());
                        bk().querySelector('.cp-tm-it.run [data-tm="bnext"]').click(); await window.__settle(1100); I = its();
                        if (!I[0].classList.contains('done') || !I[1].classList.contains('run')) out.push('timer block: ✓ did not mark done + start the next');
                        const ib = I[1].querySelector('.cp-tm-iin'); ib.focus(); ib.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true, cancelable: true})); await window.__settle(250); I = its();
                        if (I.length !== 4 || !I[2].classList.contains('wait') || document.activeElement !== I[2].querySelector('.cp-tm-iin')) out.push('timer block: Enter did not add a focused item right after');
                        else { const ni = I[2].querySelector('.cp-tm-iin'); ni.value = 'Smoke blk B2'; ni.blur(); await window.__settle(1100);
                          if (!its().some(i => i.querySelector('.cp-tm-iin').value === 'Smoke blk B2')) out.push('timer block: new item name not saved'); }
                        { // 12/22 17:38 Julius: the running block ends its open tasks with an empty task line; Enter = saved + the next empty line focused; left empty = nothing saved
                          const g = bk().querySelector('.cp-tm-gst'); if (!g) out.push('timer block: no empty task line');
                          else { g.focus(); g.blur(); await window.__settle(900); if (its().length !== 4) out.push('timer block: empty line saved a task');
                            const g2 = bk().querySelector('.cp-tm-gst'); g2.focus(); g2.value = 'Smoke blk G'; g2.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true, cancelable: true})); await window.__settle(1100); I = its();
                            if (I.length !== 5 || !I.some(i => i.querySelector('.cp-tm-iin').value === 'Smoke blk G')) out.push('timer block: typed empty line not saved as a task (' + I.length + ')');
                            else if (!document.activeElement || !document.activeElement.matches('.cp-tm-gst')) out.push('timer block: Enter did not focus the next empty line');
                            if (document.activeElement) document.activeElement.blur();
                            const gi = I.find(i => i.querySelector('.cp-tm-iin').value === 'Smoke blk G'); if (gi) { window.fwTimer.swRec([{act: 'fix', id: gi.dataset.iid, item: 'swdel', value: 1}]); await window.__settle(1100); } } }
                        // 12/12: event checkbox menu → ➕ Add to timer appends to the running block (not started)
                        if (!window.fwSwRunning || !window.fwSwRunning()) out.push('add to timer: fwSwRunning sees no running entry');
                        else { const na = window.fwSwAppend('Smoke add X'); await window.__settle(1100); I = its();
                          if (na !== 1 || I.length !== 5 || I[4].querySelector('.cp-tm-iin').value !== 'Smoke add X' || !I[4].classList.contains('wait')) out.push('add to timer: not appended at the end as waiting (' + na + ', ' + I.length + ')');
                          else { I[4].querySelector('.cp-tm-iin').value = ''; I[4].querySelector('.cp-tm-iin').focus(); document.activeElement.blur(); await window.__settle(1100); } }
                        // 12/11: the block's parts = one lane box; tap → block card with the parts; tap a part → its details card
                        const bars = [...p.querySelectorAll('.cp-swl-bar.blk')];
                        if (bars.length !== 1 || !bars[0].dataset.bid) out.push('timer block: not one lane box (' + bars.length + ')');
                        else { const bb = bars[0], r = bb.getBoundingClientRect(), o = {bubbles: true, cancelable: true, clientX: r.left + 2, clientY: r.top + 3, pointerId: 1, isPrimary: true};
                          bb.dispatchEvent(new PointerEvent('pointerdown', o)); await w(60); bb.dispatchEvent(new PointerEvent('pointerup', o)); bb.dispatchEvent(new MouseEvent('click', o)); await window.__settle(150);
                          const bc = document.querySelector('.tm-cardwrap .tm-bcard');
                          if (!bc || bc.querySelectorAll('.tm-c-part').length !== 4 || !/\d+:\d\d/.test((bc.querySelector('.tm-c-tot') || {}).textContent || '')) out.push('timer block: lane tap did not open the block card with its parts + total');
                          else { // 12/17: block Start = every part shifts (running part keeps ending now); End is "now" while running
                            const ba = bc.querySelector('[data-bt="a"]'), be = bc.querySelector('.tm-c-b'), ev0 = window.fwTimer.events().length;
                            if (!ba || !be || !be.disabled) out.push('timer block card: no Start / End (End = now while running)');
                            else { const [h1, m1] = ba.value.split(':').map(Number), t1 = (h1 * 60 + m1 + 1440 - 10) % 1440;
                              ba.value = String(Math.floor(t1 / 60)).padStart(2, '0') + ':' + String(t1 % 60).padStart(2, '0'); ba.dispatchEvent(new Event('change', {bubbles: true})); await window.__settle(150);
                              const nf = window.fwTimer.events().slice(ev0).filter(e => e.act === 'fix'), na = nf.filter(e => e.item === 'swa').length, nb = nf.filter(e => e.item === 'swb').length;
                              if (na !== 2 || nb !== 1) out.push('timer block card: Start did not shift the parts (swa ' + na + ', swb ' + nb + ')'); }
                            bc.querySelector('.tm-c-part[data-pid]').click(); await window.__settle(150);
                            const ec = document.querySelector('.tm-cardwrap .tm-card:not(.tm-bcard)');
                            if (!ec || !/Smoke blk A/.test((ec.querySelector('.tm-c-name') || {}).value || '')) out.push('timer block: tapping a part did not open its details card');
                            const x = document.querySelector('.tm-cardwrap [data-tc="cancel"]'); if (x) x.click(); await window.__settle(100); } }
                        bk().querySelector('.cp-tm-it.run [data-tm="bnext"]').click(); await window.__settle(1100);
                        if (top() !== 'Smoke blk B2') out.push('timer block: ✓ did not go to the added item (' + top() + ')');
                        { // 12/21 Julius: ✓ on the last open part keeps the block running on a blank "What's next?" part; adding names it
                          const lastRun = () => bk() && bk().querySelector('.cp-tm-it.run [data-tm="bnext"]');
                          for (let g = 0; g < 4 && lastRun(); g++){ lastRun().click(); await window.__settle(1100); }
                          const r = window.fwSwRunning && window.fwSwRunning();
                          if (!r || r.name || !bk() || !bk().querySelector('.cp-tm-it.run')) out.push('timer block: last ✓ ended the block (should keep a blank part running)');
                          else { if (bk().querySelector('.cp-tm-it.run [data-tm="bnext"]')) out.push('timer block: blank part still has a ✓');
                            window.fwSwAppend('Smoke tail'); await window.__settle(1100);
                            const r2 = window.fwSwRunning(); if (!r2 || r2.id !== r.id || r2.name !== 'Smoke tail') out.push('timer block: adding did not name the blank part (' + (r2 && r2.name) + ')');
                            lastRun() && lastRun().click(); await window.__settle(1100); }
                        }
                        const ids = its().map(i => i.dataset.iid); // read while the block is open at the top
                        window.fwTimer.swStop(); await window.__settle(200); window.fwTimer.swRec(ids.map(id => ({act: 'fix', id, item: 'swdel', value: 1}))); await window.__settle(1100);
                        if (bk()) out.push('timer block: still listed after deleting its items'); }
                      { // ✓🎤 just did (12/13): "… for 10 minutes" = a finished entry ending now, 10 min long; a running timer keeps running.
                        const T = window.fwTimer, P = window.fwSwDidParse;
                        if (!window.fwSwDid || !P) out.push('just did: no fwSwDid');
                        else { const p1 = P('I just washed the dishes, that took like 10 minutes'), p2 = P('Wash the ham');
                          if (p1.name !== 'Washed the dishes' || p1.mins !== 10 || p2.name !== 'Wash the ham' || p2.mins !== 0) out.push('just did: parse ' + JSON.stringify([p1, p2]));
                          const run = T.swStart('Smoke did run'), t0 = Date.now(), r1 = window.fwSwDid('Smoke did A for 10 minutes'), r2 = window.fwSwDid('smoke did B');
                          await window.__settle(200);
                          const ev = T.events(), fx = (id, k) => ev.filter(e => e.blk === id && e.act === 'fix' && e.item === k).pop();
                          const a1 = r1 && fx(r1.id, 'swa'), b1 = r1 && fx(r1.id, 'swb');
                          if (!r1 || !a1 || !b1 || Math.abs(b1.value - t0) > 3000 || Math.abs(b1.value - a1.value - 6e5) > 5) out.push('just did: 10 min entry not [now-10m, now]');
                          if (!r2 || r2.name !== 'Smoke did B' || fx(r2.id, 'swa') || !ev.some(e => e.blk === r2.id && e.act === 'finish')) out.push('just did: zero-length entry not finished at now');
                          if (T.replay().cur !== run) out.push('just did: the running timer stopped');
                          T.swStop(); [run, r1 && r1.id, r2 && r2.id].filter(Boolean).forEach(id => T.swDel(id)); await window.__settle(1100); } }
                      { // ✂ (12/13, Julius): comma text in the top box → a queued block in Up next, one item per piece.
                        const sb = v.querySelector('[data-tm="split"]'), ti = v.querySelector('.cp-tm-in:not(.cp-tm-rn)');
                        if (!sb || !ti || !sb.offsetParent) out.push('Timer ✂: no split button by the name box');
                        else { if (!sb.classList.contains('cp-dim')) out.push('Timer ✂: not dim without a comma');
                          ti.value = 'Split A,  split b ,'; ti.dispatchEvent(new Event('input', { bubbles: true }));
                          if (sb.classList.contains('cp-dim')) out.push('Timer ✂: still dim after a comma');
                          sb.click(); await window.__settle(1200); // 12/13 21:05 Julius: ✂ = into Up next (title + its parts), nothing starts
                          const q = [...v.querySelectorAll('.cp-tm-qb')].find(b => /Split A, split b/.test((b.querySelector('.cp-tm-bn') || {}).textContent || ''));
                          if (window.fwTimer.replay().cur) out.push('Timer ✂: something started (should only queue)');
                          if (!q) out.push('Timer ✂: split text not in Up next');
                          else { const parts = [...q.querySelectorAll('.cp-tm-it textarea')].map(x => x.value.trim());
                            if (parts.join('|') !== 'Split A|split b') out.push('Timer ✂: Up next parts wrong: ' + parts.join('|'));
                            if (ti.value || (v.querySelector('.cp-tm-in:not(.cp-tm-rn)') || {}).value) out.push('Timer ✂: name box not cleared');
                            if (v.querySelector('[data-tm="queue"]')) out.push('Timer ✂: separate ⏭ button still shown');
                            window.fwSwDropBlock(q.dataset.bid); await window.__settle(1100); } } } } }
                  if (Math.abs(tt.getBoundingClientRect().height - 26) > 1) out.push('task log tabs not 26 px (12/14, Julius: bigger to tap) (' + tt.getBoundingClientRect().height + ' px)'); }
                p.querySelector('[data-bl-tab="kim"]').click(); await w(80); } }
            const pt = p.querySelector('[data-bl-tab="prev"]');
            if (!pt || !pt.offsetParent) out.push('no Prev tab');
            else { pt.click(); await window.__settle(120);
              if (!p.classList.contains('cp-prevtab') || p.classList.contains('cp-blmin')) out.push('Prev tab did not open');
              else if (!p.querySelector('.cp-prevv').offsetParent) out.push('Prev list not shown');
              else if (getComputedStyle(pt).backgroundColor === 'rgba(0, 0, 0, 0)') out.push('Prev tab not shaded when open');
              { const g = p.querySelector('.cp-bl').getBoundingClientRect().top - p.querySelector('.cp-fad').getBoundingClientRect().bottom; // ~4 px (11/30 night)
                if (g > 11 || g < 5) out.push('gap between all-day box and tabs is ' + Math.round(g) + ' px (want ~8; 4 → 8 on 12/9, Julius)'); }
              pt.click(); await w(80); if (p.classList.contains('cp-blmin')) out.push('tapping the open Prev tab minimized (only ▾ should)');
              { const sc = document.createElement('script'); sc.textContent = window.__aiSrc; document.body.appendChild(sc); // PWA AI panel (2026-11-30)
                const fb = document.getElementById('aiFab'); if (fb) fb.style.display = 'none'; pt.click(); await w(60); }
              { const order = [...p.querySelectorAll('.cp-blh > [data-bl-tab], .cp-blh > b')].map(x => x.dataset.blTab || 'bl').join(' ');
                if (order !== 'focus tmr kim prev bl buy fun urg ref') out.push('tab order is ' + order); // ✦ tab removed 12/5 (Julius); Focus + Buy added 12/5; Timer 12/6, right of Focus 12/15; 🌴 🔴 📁 12/9
                if (!p.querySelector('[data-bl-tab="buy"] svg.cp-buyi')) out.push('Buy tab: no drawn cart icon');
                if (!p.querySelector('[data-bl-tab="focus"] svg.cp-foci')) out.push('Focus tab: no drawn ring icon');
                if (p.querySelector('[data-bl-tab="ai"]')) out.push('✦ AI tab still in the task log');
                { const pv = (p.querySelector('[data-bl-tab="prev"]').innerText || '').trim(); if (pv !== 'Prev') out.push('Prev tab label: ' + pv); }
                if (!p.querySelector('[data-bl-tab="kim"] svg.cp-trk')) out.push('Tracks tab: no drawn tracks icon');
                if ((p.querySelector('.cp-blh > b').innerText || '').trim() !== 'BL') out.push('BL tab label: ' + p.querySelector('.cp-blh > b').innerText); }
              { // Send to day + 10 s Undo (2026-12-01): Prev text tap, Backlog row tap, KIM ➜. Saves are captured, not applied.
                const api = window.fwCalendar.api(), waits = () => api.getEvents().filter(e => /^udwait-/.test(e.id)).length;
                const toast = () => (document.querySelector('[data-bl-undo]:not([hidden])') || {}).textContent || '';
                const srv = window.__calSrv; window.__sendCap = [];
                window.__calSrv = (m, a) => m === 'calPanelMoveEvent' ? (window.__sendCap.push(a[0]), { ok: true }) : srv(m, a);
                const day = window.fwSendToDay.day();
                if (day !== window.fwCalendar.api().view.activeStart.toISOString().slice(0, 10) && api.view.type === 'timeGridDay') out.push('send: day is ' + day);
                pt.click(); await window.__settle(150);
                const ps = p.querySelector('.cp-prevr [data-prev-send]');
                if (!ps) out.push('Prev send: no row');
                else { const id = ps.closest('[data-prev-id]').dataset.prevId, row = () => p.querySelector('[data-prev-id="' + CSS.escape(id) + '"]');
                  // Cells (12/1 23:34): 1st tap picks (border, nothing sent), 2nd tap on it sends.
                  ps.click(); await window.__settle(120);
                  if (!row() || !row().classList.contains('cp-cellon')) out.push('Prev cell: 1st tap did not pick it');
                  if (/Sent to/.test(toast())) out.push('Prev cell: 1st tap already sent it');
                  { const r0 = row(), r1 = [...p.querySelectorAll('.cp-prevr')].find(x => x !== r0); if (r1) { r1.querySelector('.cp-prevt').click(); await w(80);
                      if (r0.classList.contains('cp-cellon') || !r1.classList.contains('cp-cellon')) out.push('Prev cell: picking another did not move the border'); r0.querySelector('.cp-prevt').click(); await w(80); } }
                  ps.click(); await window.__settle(150);
                  if (!/Sent to/.test(toast())) out.push('Prev send: toast ' + JSON.stringify(toast()));
                  if (row()) out.push('Prev send: row still shown'); if (!waits()) out.push('Prev send: no stand-in card');
                  if (row() && row().querySelector('input').checked) out.push('Prev send: text tap ticked it');
                  window.fwUndo.undo(); await window.__settle(150);
                  if (!row()) out.push('Prev send: Undo did not bring the row back'); if (waits()) out.push('Prev send: stand-in stays after Undo');
                  if (window.__sendCap.length) out.push('Prev send: saved despite Undo');
                  row().querySelector('[data-prev-send]').click(); await w(60); row().querySelector('[data-prev-send]').click(); await w(80); window.fwUndo.flush(); await window.__settle(250);
                  const mv = window.__sendCap[0];
                  if (!mv || !mv.allDay || mv.start !== day) out.push('Prev send: move not saved for ' + day + ': ' + JSON.stringify(mv));
                  // Tick = done after the Undo window
                  await window.__settle(1000); const r2 = row(), n0 = window.__calls.filter(c => c[0] === 'setCalendarEventDone').length;
                  if (r2) { const id2 = r2.dataset.prevId; r2.querySelector('input').click(); await window.__settle(150);
                    if (!/Done/.test(toast())) out.push('Prev tick: no Undo toast');
                    // Done rows stay (12/1 night): the row moves under its day's ✓ Done, ticked, instead of leaving.
                    { const rd = p.querySelector('[data-prev-id="' + CSS.escape(id2) + '"]');
                      let g = rd && rd.previousElementSibling; while (g && !g.matches('.cp-prevg, .cp-prevh')) g = g.previousElementSibling;
                      if (!rd || !rd.querySelector('input').checked || !g || g.dataset.prevG !== 'done') out.push('Prev tick: row not under ✓ Done (' + (rd ? (g && g.textContent) : 'gone') + ')'); }
                    window.fwUndo.undo(); await window.__settle(250);
                    { const ro = p.querySelector('[data-prev-id="' + CSS.escape(id2) + '"]');
                      if (!ro || ro.querySelector('input').checked || window.__calls.filter(c => c[0] === 'setCalendarEventDone').length > n0) out.push('Prev tick: Undo did not keep it open'); } } }
                // Subtasks (2026-12-14): nest order; a child sits under its parent in Prev; ↑ on the parent moves both.
                { const ng = window.fwSub.nest([{eventId: 'p'}, {eventId: 'c', par: 'p'}, {eventId: 'q'}, {eventId: 'g', par: 'c'}, {eventId: 'x', par: 'y'}, {eventId: 'l1', par: 'l2'}, {eventId: 'l2', par: 'l1'}], x => x).map(n => n.it.eventId + n.d).join(' ');
                  if (ng !== 'p0 c1 g2 q0 x0 l10 l20') out.push('subtasks: nest order ' + ng);
                  { const deep = window.fwSub.nest(Array.from({length: 7}, (_, i) => ({eventId: 'd' + i, par: i ? 'd' + (i - 1) : ''})).reverse(), x => x).map(n => n.d).join(''); if (deep !== '0123456') out.push('subtasks: 7 levels gave depths ' + deep); }
                  const L = luxon.DateTime, Z = 'America/Los_Angeles', yd = L.now().setZone(Z).minus({days: 2}).toISODate(), S = window.__cal, ms = L.fromISO(yd, {zone: Z}).toMillis();
                  ['sp', 'sc', 'sd'].forEach((k, i) => { const e = {eventId: k + '-' + yd, title: ['Resume', 'Fix up resume', 'Old step'][i], allDay: true, start: yd, end: L.fromISO(yd).plus({days: 1}).toISODate(), startMs: ms, color: '#3f51b5', colorId: i === 2 ? '8' : '9', done: i === 2, cal: 'Main', calId: 'main', editable: true, ord: i + 1};
                    if (i) e.par = 'sp-' + yd; e.id = e.eventId + '|' + ms; S.ev[e.eventId] = e; });
                  window.fwCalendar.refresh(); await window.__settle(600); pt.click(); await w(60); pt.click(); await window.__settle(200);
                  const pr = p.querySelector('[data-prev-id="sp-' + yd + '|' + ms + '"]'), cr = p.querySelector('[data-prev-id="sc-' + yd + '|' + ms + '"]');
                  if (!pr || !cr) out.push('subtasks: Prev rows missing (' + !!pr + ',' + !!cr + ')');
                  else { if (pr.nextElementSibling !== cr || !cr.classList.contains('cp-sub')) out.push('subtasks: child not right under its parent in Prev');
                    if (parseFloat(getComputedStyle(cr).marginLeft) < 10) out.push('subtasks: child not indented');
                    const dr = p.querySelector('[data-prev-id="sd-' + yd + '|' + ms + '"]'); if (!dr || !/Resume ›/.test(dr.textContent)) out.push('subtasks: done child (parent open) has no "Resume ›" hint');
                    const n0 = window.__sendCap.length; pr.querySelector('[data-prev-go]').click(); await window.__settle(150);
                    if (p.querySelector('[data-prev-id="sc-' + yd + '|' + ms + '"]')) out.push('subtasks: child row stays after ↑ on the parent');
                    window.fwUndo.flush(); await window.__settle(300);
                    const mv = window.__sendCap.slice(n0).map(x => x.eventId).join(',');
                    if (mv !== 'sp-' + yd + ',sc-' + yd) out.push('subtasks: ↑ moved ' + mv + ' (want parent then open child)'); }
                  // ↰ Out / set: saved through calPanelSetOrder with par.
                  const n1 = window.__calls.filter(c => c[0] === 'calPanelSetOrder').length; window.fwSub.set('sc-' + yd + '|' + ms, ''); await w(60);
                  const so = window.__calls.filter(c => c[0] === 'calPanelSetOrder').slice(n1)[0];
                  if (!so || !so[1] || !so[1][0] || so[1][0][0].par !== '') out.push('subtasks: ↰ Out not saved with par ""'); }
                { // Today in Prev = the All day box for today, while tomorrow is on screen (12/23, Julius)
                  const L = luxon.DateTime, Z = 'America/Los_Angeles', d0 = L.now().setZone(Z).toISODate(), dn = n => L.fromISO(d0).plus({days: n}).toISODate(), S = window.__cal, ids = [];
                  const mk = (k, title, o) => { const s = o.start || d0, ms = L.fromISO(s, {zone: Z}).toMillis(), e = Object.assign({eventId: k, title, allDay: true, start: s, end: dn(1), startMs: ms, color: '#3f51b5', colorId: '9', done: false, cal: 'Main', calId: 'main', editable: true, ord: 1}, o); e.id = k + '|' + ms; S.ev[k] = e; ids.push(k); };
                  mk('pt-o2', 'PT second', {ord: -1e13 + 2000}); mk('pt-o1', 'PT first', {ord: -1e13 + 1000}); mk('pt-un', 'PT loose', {}); mk('pt-rec', 'PT repeat', {recurring: true});
                  mk('pt-long', 'PT began earlier', {start: dn(-1), end: dn(2)}); mk('pt-dn', 'PT finished', {done: true});
                  mk('pt-sc', 'PT timed', {allDay: false, sched: true, start: d0 + 'T09:00:00', end: d0 + 'T09:30:00'});
                  const was = api.getDate(); api.gotoDate(d0); window.fwCalendar.refresh(); await window.__settle(600);
                  const pts = els => [...els].map(x => x.textContent.trim()).filter(x => /^PT /.test(x));
                  const box = pts(p.querySelectorAll('.cp-fad .cp-fai .cp-ev-t'));
                  api.gotoDate(dn(1)); await window.__settle(400); pt.click(); await window.__settle(300);
                  const sec = () => p.querySelector('[data-prev-sec="today"]'), rowOf = k => [...sec().querySelectorAll('[data-prev-id]')].find(r => r.dataset.prevId.indexOf(k + '|') === 0);
                  const lst = pts(sec().querySelectorAll('.cp-prevr .cp-prevt'));
                  if (box.length !== 7 || lst.join('|') !== box.join('|')) out.push('Prev Today is not the All day box: ' + lst.join('|') + ' vs ' + box.join('|'));
                  else {
                    if ((rowOf('pt-o1').querySelector('.cp-ordn') || {}).textContent !== '1') out.push('Prev Today: Ordered not numbered');
                    if (rowOf('pt-rec').matches('[data-prev-drag]') || !rowOf('pt-sc').matches('[data-prev-drag]')) out.push('Prev Today: wrong rows draggable');
                    if (p.querySelectorAll('.cp-prevv [data-prev-id^="pt-long|"]').length !== 1) out.push('Prev Today: a running task is listed twice');
                    rowOf('pt-un').querySelector('input').click(); await window.__settle(300);
                    if (!rowOf('pt-un').closest('.cp-prevgrp').querySelector('[data-prev-g="done"]')) out.push('Prev Today: tick not under Done');
                    window.fwUndo.undo(); await window.__settle(300);
                    // Real mouse drag: today's row → the All day box with tomorrow on screen; then a timed one → tomorrow in the list.
                    const fb = p.querySelector('.cp-fad [data-fad-body]').getBoundingClientRect(), r = rowOf('pt-o1'); r.scrollIntoView({block: 'nearest'});
                    const b = r.querySelector('.cp-prevt').getBoundingClientRect(), x = fb.left + fb.width / 2, y = fb.top + fb.height / 2;
                    const fire = (ty, X, Y, el) => (el || document).dispatchEvent(new MouseEvent(ty, {clientX: X, clientY: Y, button: 0, bubbles: true, cancelable: true}));
                    window.__sendCap = []; fire('mousedown', b.left + 6, b.top + 5, r.querySelector('.cp-prevt')); fire('mousemove', b.left + 20, b.top + 20); fire('mousemove', x, y); fire('mouseup', x, y); await window.__settle(300);
                    { const m = window.__sendCap; if (m.length !== 1 || m[0].eventId !== 'pt-o1' || !m[0].allDay || m[0].start !== dn(1)) out.push('Prev Today → tomorrow box: ' + JSON.stringify(m)); }
                    await window.__settle(1200); window.__sendCap = []; window.fwPrevDrop.drop(rowOf('pt-sc').dataset.prevId, dn(1)); await window.__settle(300);
                    { const m = window.__sendCap; if (m.length !== 1 || m[0].eventId !== 'pt-sc' || !m[0].allDay || m[0].start !== dn(1)) out.push('Prev Today timed → tomorrow: ' + JSON.stringify(m)); }
                    await window.__settle(1200); }
                  ids.forEach(k => { delete S.ev[k]; }); window.__sendCap = []; api.gotoDate(was); window.fwCalendar.refresh(); await window.__settle(600); }
                // Folds (12/1 23:34): a day header and a Not done label fold their rows; tapping again unfolds.
                { const fh = p.querySelector('.cp-prevh[data-prev-fold]');
                  if (!fh) out.push('Prev fold: no day header');
                  else { const k = fh.dataset.prevFold, dayEl = () => p.querySelector('.cp-prevh[data-prev-fold="' + CSS.escape(k) + '"]').closest('.cp-prevday');
                    fh.click(); await w(80);
                    if (!dayEl().classList.contains('cp-fold') || [...dayEl().querySelectorAll('.cp-prevr')].some(r => r.offsetParent)) out.push('Prev fold: day did not fold');
                    dayEl().querySelector('.cp-prevh').click(); await w(80);
                    if (dayEl().classList.contains('cp-fold')) out.push('Prev fold: day did not unfold');
                    const gl = dayEl().querySelector('.cp-prevg[data-prev-fold]');
                    if (gl) { const gk = gl.dataset.prevFold; gl.click(); await w(80); const g2 = p.querySelector('.cp-prevg[data-prev-fold="' + CSS.escape(gk) + '"]').closest('.cp-prevgrp');
                      if (!g2.classList.contains('cp-fold') || [...g2.querySelectorAll('.cp-prevr')].some(r => r.offsetParent)) out.push('Prev fold: Not done / Done label did not fold');
                      g2.querySelector('.cp-prevg').click(); await w(80); } } }
                // Upcoming + Earlier (12/8): today first in Upcoming, + 7 more days / Fewer, drag a row to another day moves it there.
                { const secs = [...p.querySelectorAll('.cp-prevv > [data-prev-sec]')].map(x => x.dataset.prevSec);
                  if (secs.join() !== 'up,today,past') out.push('Prev sections: ' + secs.join());
                  const t0 = luxon.DateTime.now().setZone('America/Los_Angeles').toISODate(), upDays = () => [...p.querySelectorAll('[data-prev-sec="up"] [data-prev-day], [data-prev-sec="today"] [data-prev-day]')].map(x => x.dataset.prevDay);
                  const pastDays = [...p.querySelectorAll('[data-prev-sec="past"] [data-prev-day]')].map(x => x.dataset.prevDay);
                  // One direction (12/11): newest on top all the way down = Later (furthest first) · Today · Earlier.
                  { const all = [...p.querySelectorAll('.cp-prevv [data-prev-day]')].map(x => x.dataset.prevDay);
                    if (all.some((d, k) => k && d >= all[k - 1])) out.push('Prev: days not newest-first top to bottom: ' + all.join()); }
                  if (upDays()[upDays().length - 1] !== t0 || upDays().length !== 7) out.push('Prev Later + Today days: ' + upDays().join());
                  if (p.querySelectorAll('[data-prev-sec="today"] [data-prev-day]').length !== 1) out.push('Prev: Today section is not one day');
                  if (pastDays.length !== 7 || pastDays.some(d => d >= t0)) out.push('Prev Earlier days: ' + pastDays.join());
                  if (!p.querySelector('[data-prev-sec="today"] .cp-prevtoday')) out.push('Prev: no Today tag');
                  const mb = p.querySelector('[data-prev-more="1"]'); if (!mb) out.push('Prev: no + 7 more days');
                  else { mb.click(); await window.__settle(150); if (upDays().length !== 14) out.push('Prev + 7 more: ' + upDays().length + ' days');
                    const fb = p.querySelector('[data-prev-more="-1"]'); if (!fb) out.push('Prev: no Fewer'); else { fb.click(); await window.__settle(150); if (upDays().length !== 7) out.push('Prev Fewer: ' + upDays().length); } }
                  const r = p.querySelector('.cp-prevr[data-prev-drag]');
                  if (r && window.fwPrevDrop) { const id = r.dataset.prevId, from = r.closest('[data-prev-day]').dataset.prevDay, to = [...upDays()].reverse().find(d => d !== from); // nearest to Today (in view after the jump)
                    const hb = p.querySelector('[data-prev-day="' + to + '"] .cp-prevh').getBoundingClientRect();
                    if (window.fwPrevDrop.at(hb.left + 4, hb.top + hb.height / 2) !== to) out.push('Prev drop target: day under the point not found');
                    window.fwPrevDrop.mark(to); if (!p.querySelector('[data-prev-day="' + to + '"]').classList.contains('cp-prevdrop')) out.push('Prev drag: target day not lit');
                    window.fwPrevDrop.mark(''); if (p.querySelector('.cp-prevdrop')) out.push('Prev drag: lit day not cleared');
                    window.__sendCap = []; window.fwPrevDrop.drop(id, to); await window.__settle(200);
                    const mv = window.__sendCap[0]; if (!mv || !mv.allDay || mv.start !== to) out.push('Prev drag between days: move not saved for ' + to + ': ' + JSON.stringify(mv));
                    await window.__settle(1200); }
                  else if (!r) out.push('Prev: no draggable row for the drag test');
                  { // edge scroll while dragging (12/8, D): mouse drag of a row held at the bottom edge scrolls the list
                    const pv = p.querySelector('.cp-prevv'); p.querySelector('[data-prev-more="1"]') && p.querySelector('[data-prev-more="1"]').click(); await window.__settle(150);
                    const rr = pv.querySelector('.cp-prevr[data-prev-drag]'), vr = pv.getBoundingClientRect();
                    if (window.fwPrevDrop.edge(vr.top + 2) >= 0 || window.fwPrevDrop.edge(vr.bottom - 2) <= 0 || window.fwPrevDrop.edge(vr.top + vr.height / 2) !== 0) out.push('Prev edge speeds wrong');
                    if (rr && pv.scrollHeight > pv.clientHeight + 20) { pv.scrollTop = 0; const b0 = rr.getBoundingClientRect(), x = b0.left + 10;
                      const fire = (type, y, tg) => (tg || document).dispatchEvent(new MouseEvent(type, { clientX: x, clientY: y, button: 0, bubbles: true, cancelable: true }));
                      fire('mousedown', b0.top + 4, rr.querySelector('.cp-prevt')); fire('mousemove', b0.top + 30); fire('mousemove', vr.bottom - 3); await window.__settle(300);
                      const moved = pv.scrollTop; document.dispatchEvent(new MouseEvent('mouseup', { clientX: x, clientY: vr.bottom - 3, bubbles: true })); await window.__settle(100);
                      const after = pv.scrollTop; await window.__settle(150);
                      if (moved < 10) out.push('Prev edge scroll: list did not scroll (' + moved + ')');
                      if (pv.scrollTop !== after) out.push('Prev edge scroll: kept scrolling after release'); pv.scrollTop = 0; }
                    const fb = p.querySelector('[data-prev-more="-1"]'); if (fb) { fb.click(); await window.__settle(150); } } }
                // ↻ right of the date in the All day header (12/8)
                { const fd = p.querySelector('.cp-fadh [data-fad-date]'), rb = p.querySelector('.cp-fadh .cp-fadref[data-app-refresh]');
                  // 12/8: this ↻ = whole-app refresh (fwAppRefresh in the PWA); here (no PWA) it falls back to the events re-read.
                  if (rb) { let hit = 0; const o = window.fwAppRefresh; window.fwAppRefresh = () => { hit++; }; rb.click(); window.fwAppRefresh = o; if (hit !== 1) out.push('All day ↻: not the whole-app refresh'); }
                  if (!rb || !rb.offsetParent) out.push('All day header: no ↻'); else if (fd && fd.textContent && rb.getBoundingClientRect().left < fd.getBoundingClientRect().right - 1) out.push('All day header: ↻ not right of the date');
                  // Today button right of ↻ (12/8): goes to today; timed events (not app-scheduled) listed in Scheduled.
                  const tb = p.querySelector('.cp-fadh [data-fad-today]'), api = window.fwCalendar.api();
                  if (!tb || !tb.offsetParent) out.push('All day header: no Today button');
                  else { if (rb && tb.getBoundingClientRect().left < rb.getBoundingClientRect().right - 1) out.push('All day header: Today not right of ↻');
                    api.incrementDate({ days: 2 }); await window.__settle(150); tb.click(); await window.__settle(250);
                    const td = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date());
                    if (api.view.currentStart.toISOString().slice(0, 10) > td || api.view.currentEnd.toISOString().slice(0, 10) <= td) out.push('Today button: view does not show today'); }
                  window.fwCalendar.fadRender(); await w(50);
                  const vs = api.view.currentStart.toISOString().slice(0, 10), ve = api.view.currentEnd.toISOString().slice(0, 10);
                  const tms = () => api.getEvents().filter(e => { const x = e.extendedProps || {}, d = String(x.start || '').slice(0, 10); return !e.allDay && !x.sched && !x.schCopy && !x.blTmp && !x.fqTmp && d >= vs && d < ve; });
                  const tmN = tms().filter(e => window.fwFadCals.on((e.extendedProps || {}).calId)).length;
                  const rows = () => p.querySelectorAll('.cp-fadb .cp-fatm').length;
                  if (rows() !== tmN) out.push('All day box: timed events listed ' + rows() + ' of ' + tmN);
                  // Scheduled calendars (12/8): pick none → no outside rows; pick every calendar → all; tap the header → menu.
                  { const prev = window.fwFadCals.list(), ids = [...new Set(tms().map(e => (e.extendedProps || {}).calId))];
                    window.fwFadCals.set([]); window.fwCalendar.fadRender(); await w(50);
                    if (rows()) out.push('Scheduled calendars: rows shown with no calendar picked (' + rows() + ')');
                    window.fwFadCals.set(ids); window.fwCalendar.fadRender(); await w(50);
                    if (rows() !== tms().length) out.push('Scheduled calendars: all picked shows ' + rows() + ' of ' + tms().length);
                    const sh = p.querySelector('.cp-fadb [data-fa-sch]:not([data-fa])');
                    if (sh) { sh.click(); await w(80); const mn = document.querySelector('.urg-picker[data-fad-cals]');
                      if (!mn || !mn.querySelector('[data-fad-cal]')) out.push('Scheduled calendars: header tap did not open the menu');
                      if (typeof hideUrgencyPicker === 'function') hideUrgencyPicker(); }
                    if (!window.__calls.some(c => c[0] === 'setFadCals')) out.push('Scheduled calendars: choice not saved (setFadCals)');
                    window.fwFadCals.set(prev); } }
                // Backlog: a plain tap on a row (full screen) = send; Undo puts it back. One test row, list restored after.
                window.__calSrv = (m, a) => m === 'calBacklogSync' ? { items: [{ id: 'bl-tap', title: 'Backlog tap T', date: '2026-11-10', urg: '1', color: '9' }] } : srv(m, a);
                window.fwCalendar.blReload(); await window.__settle(300);
                p.querySelector('.cp-blh > b').click(); await window.__settle(150);
                const br = [...p.querySelectorAll('.cp-bli .cp-blt')].find(x => x.offsetParent);
                if (!br) out.push('Backlog send: no row');
                else { const bid = br.closest('[data-blid]').dataset.blid, has = () => !!p.querySelector('.cp-bli[data-blid="' + CSS.escape(bid) + '"]');
                  br.click(); await window.__settle(120); // 1st tap = pick (12/1 23:34)
                  if (!has() || !br.closest('.cp-bli').classList.contains('cp-cellon') || waits()) out.push('Backlog cell: 1st tap did not just pick it');
                  if (getComputedStyle(br.closest('.cp-bli')).backgroundImage !== 'none' || br.closest('.cp-bli').style.background) out.push('Backlog cell: row still filled in the full calendar');
                  br.click(); await window.__settle(150);
                  if (has() || !/Sent to/.test(toast()) || !waits()) out.push('Backlog send: ' + JSON.stringify({ row: has(), t: toast(), w: waits() }));
                  window.fwUndo.undo(); await window.__settle(150);
                  if (!has() || waits()) out.push('Backlog send: Undo did not put it back');
                  // Fold (12/1 23:34): tap the group header → its rows hide; tap again → back. Urgency font color on the row.
                  { const g = p.querySelector('.cp-blg[data-bl-fold]'); if (!g) out.push('Backlog fold: no group header');
                    else { const k = g.dataset.blFold; g.click(); await window.__settle(100);
                      if (has() || !p.querySelector('.cp-blg[data-bl-fold="' + CSS.escape(k) + '"]').classList.contains('cp-fold')) out.push('Backlog fold: group did not fold');
                      p.querySelector('.cp-blg[data-bl-fold="' + CSS.escape(k) + '"]').click(); await window.__settle(100);
                      if (!has()) out.push('Backlog fold: group did not unfold'); } }
                  { const r = p.querySelector('.cp-bli[data-blid="' + CSS.escape(bid) + '"]'); if (r && r.dataset.urg !== '1') out.push('Backlog: row has no urgency (' + r.dataset.urg + ')'); } }
                window.__calSrv = srv; window.fwCalendar.blReload(); await window.__settle(300);
                // KIM ➜: caret on a task line → ➜ shows; tap → toast + stand-in; flush → linked drop for the day.
                p.querySelector('[data-bl-tab="kim"]').click(); await window.__settle(150);
                const ln = [...document.querySelectorAll('#kimScroll .check-line')].find(l => (l.textContent || '').trim() && l.offsetParent);
                if (!ln) { if (innerWidth > 700) out.push('KIM ➜: no task line in the test list'); } // phone: Keep In Mind isn't loaded by this point
                else { const t = ln.querySelector('.check-text') || ln, rg = document.createRange(); rg.selectNodeContents(t); rg.collapse(false);
                  const sel = getSelection(); sel.removeAllRanges(); sel.addRange(rg); document.dispatchEvent(new Event('selectionchange')); await window.__settle(120);
                  // Tracks ↑ column (12/5 night): one ↑ per open task line, right edge 3 px in, never on title lines.
                  await window.__settle(250);
                  const kgos = [...p.querySelectorAll('.cp-kimgo-col > [data-kim-go]')].filter(b => !b.hidden);
                  const onLn = b => { const r = b.getBoundingClientRect(), lr = ln.getBoundingClientRect(); return r.bottom > lr.top && r.top < lr.bottom; };
                  const go = kgos.find(onLn);
                  { const want = [...document.querySelectorAll('#kimScroll .kim-editor .check-line')].filter(l => !l.matches('[data-tl]') && !l.querySelector(':scope > input').checked && (l.textContent || '').trim() && l.getClientRects().length).length;
                    if (p.querySelectorAll('.cp-kimgo-col > [data-kim-go]').length !== want) out.push('Tracks ↑ column: ' + p.querySelectorAll('.cp-kimgo-col > [data-kim-go]').length + ' buttons for ' + want + ' open lines');
                    const kv = p.querySelector('.cp-kimv').getBoundingClientRect();
                    if (go && Math.abs(kv.right - go.getBoundingClientRect().right - 8) > 2) out.push('Tracks ↑ column: right edge ' + Math.round(kv.right - go.getBoundingClientRect().right) + ' px from the box (want 8, inside the track outline 12/11)'); }
                  if (!go || go.hidden) out.push('KIM ➜: button not shown on the line');
                  else { const gr = go.getBoundingClientRect(), lr = ln.getBoundingClientRect();
                    if (gr.top > lr.bottom || gr.bottom < lr.top) out.push('KIM ➜: button not on its line');
                    const real = window.fwCalTaskDrop; let got = null; window.fwCalTaskDrop = (l, src, tg) => { got = { l, tg }; return true; };
                    go.click(); await window.__settle(150); // 12/11: sent on the tap (no wait for the Undo to run out)
                    if (!/Sent to/.test(toast())) out.push('KIM ➜: toast ' + JSON.stringify(toast()));
                    if (!got || got.l !== ln || !got.tg.allDay || got.tg.date !== day) out.push('KIM ➜: drop not sent at once for ' + day + ': ' + JSON.stringify(got && got.tg));
                    window.fwUndo.flush(); await window.__settle(100);
                    if (waits()) out.push('KIM ➜: a waiting stand-in was added');
                    // Hold ➜ = hour picker (12/1 night): All day + whole hours; an hour → a timed linked drop.
                    { kimGoPlaceAgain: { document.dispatchEvent(new Event('selectionchange')); await w(80); }
                      got = null; const g2 = [...p.querySelectorAll('.cp-kimgo-col > [data-kim-go]')].find(onLn) || go, b2 = g2.getBoundingClientRect(), o = { bubbles: true, clientX: b2.left + 5, clientY: b2.top + 5, pointerId: 7 };
                      g2.dispatchEvent(new PointerEvent('pointerdown', o)); await window.__settle(900); g2.dispatchEvent(new PointerEvent('pointerup', o)); g2.click(); await window.__settle(100);
                      const menu = document.querySelector('[data-kim-hours]'), hb = menu && [...menu.querySelectorAll('button[data-time]')].pop();
                      if (!menu) out.push('KIM ➜ hold: no hour menu');
                      else if (!/^All day/.test(menu.querySelector('button').textContent)) out.push('KIM ➜ hold: first option is ' + menu.querySelector('button').textContent);
                      else if (got) out.push('KIM ➜ hold: the release also sent it');
                      else if (hb) { hb.click(); await window.__settle(120); window.fwUndo.flush(); await window.__settle(100);
                        if (!got || got.tg.allDay || got.tg.time !== hb.dataset.time || got.tg.date !== day) out.push('KIM ➜ hour: ' + JSON.stringify(got && got.tg) + ' want ' + hb.dataset.time); }
                      else { menu.querySelector('button').click(); window.fwUndo.flush(); await window.__settle(100); } }
                    // Hold the Tracks checkbox (12/5) = menu with 📌 Today first → all-day today, no tick.
                    { const cb = ln.querySelector('input[type=checkbox]');
                      if (!cb) out.push('KIM box hold: no checkbox');
                      else { got = null; const was = cb.checked, today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date());
                        if (was) { cb.checked = false; }
                        const r = cb.getBoundingClientRect(), o = { bubbles: true, cancelable: true, clientX: r.left + 3, clientY: r.top + 3, pointerId: 8, isPrimary: true };
                        cb.dispatchEvent(new PointerEvent('pointerdown', o)); await window.__settle(700); cb.dispatchEvent(new PointerEvent('pointerup', o)); cb.click(); await window.__settle(120);
                        if (cb.checked) out.push('KIM box hold: the release ticked it');
                        { const td = document.querySelector('.urg-picker [data-kim-today]');
                          if (!td) out.push('KIM box hold: no 📌 Today in the menu');
                          else if (td.parentElement.firstElementChild !== td) out.push('KIM box hold: 📌 Today not first');
                          else if (/Big Three|Waiting/.test(td.parentElement.textContent)) out.push('KIM box hold: Big Three / Waiting still in the Tracks menu');
                          if (got) out.push('KIM box hold: sent before picking Today');
                          if (td) { td.click(); await window.__settle(120); } }
                        if (!/Sent to/.test(toast())) out.push('KIM box hold: toast ' + JSON.stringify(toast()));
                        window.fwUndo.flush(); await window.__settle(100);
                        if (!got || got.l !== ln || !got.tg.allDay || got.tg.date !== today) out.push('KIM box hold: drop not sent for today ' + today + ': ' + JSON.stringify(got && got.tg));
                        if (typeof hideUrgencyPicker === 'function') hideUrgencyPicker(); } }
                    // ↑ then Undo (2026-12-11): the send already went, so Undo hands it to fwCalTaskUndo (cancel / delete).
                    { const ru = window.fwCalTaskUndo, h = {}; let undone = null; window.fwCalTaskDrop = () => h; window.fwCalTaskUndo = d => { undone = d; };
                      go.click(); await window.__settle(80); window.fwUndo.undo(); await window.__settle(80);
                      window.fwCalTaskUndo = ru; if (undone !== h) out.push('KIM ➜ Undo: the sent drop was not taken back'); }
                    window.fwCalTaskDrop = real; }
                  sel.removeAllRanges(); }
                pt.click(); await w(80);
              }
              p.querySelector('[data-bl-min]').click(); await w(80); if (!p.classList.contains('cp-blmin')) out.push('▾ did not minimize');
              p.querySelector('.cp-blh > b').click(); await w(80);
              if (p.classList.contains('cp-prevtab') || p.classList.contains('cp-kimtab')) out.push('Backlog tab did not switch back');
              { p.classList.remove('cp-blmin'); await w(80); // ↑ on BL rows, same size + right edge as Focus / Prev (12/5 15:07)
                const g = p.querySelector('.cp-bli .cp-blgo'), bb = p.querySelector('.cp-blb');
                if (p.querySelector('.cp-bli') && !g) out.push('BL rows: no ↑');
                if (g && bb) { const r = g.getBoundingClientRect(), gap = Math.round(bb.getBoundingClientRect().right - r.right);
                  if (Math.round(r.width) !== 18 || Math.abs(gap - 3) > 1) out.push('BL ↑ size / right gap: ' + Math.round(r.width) + ' / ' + gap); }
                p.classList.add('cp-blmin'); await w(60); }
              if (document.getElementById('kimScroll').closest('#calPanel')) out.push('Keep In Mind did not go back to its own pane');
              p.classList.add('cp-blmin'); try { localStorage.setItem('fw.calFullBlMin', '1'); } catch (e) {} }
          }
          { const hd = p.querySelector('.cp-blh'), r = hd.getBoundingClientRect(), x = r.right - 30, y = r.top + r.height / 2, t = document.elementFromPoint(x, y);
            if (!t || !hd.contains(t) || t.closest('button')) { if (!hd.contains(t)) out.push('minimized bar: nothing to tap at its right side'); p.querySelector('[data-bl-min]').click(); }
            else t.click(); await window.__settle(200); if (p.classList.contains('cp-blmin')) out.push('tapping the minimized bar did not open the backlog'); }
          { const pf = p.querySelector('.cp-plan:not(.folded) .cp-pfold'); if (pf && pf.offsetParent && pf.getBoundingClientRect().height > 36) out.push('Plan title wraps (' + Math.round(pf.getBoundingClientRect().height) + 'px)');
            const cb = p.querySelector('.cp-fbtns').getBoundingClientRect(); if (pf && pf.offsetParent && pf.getBoundingClientRect().right > cb.left + 1 && pf.getBoundingClientRect().bottom > cb.top && pf.getBoundingClientRect().top < cb.bottom) out.push('Plan title runs under ↻ ✕'); }
          const h1 = f.getBoundingClientRect().height;
          if (h1 > h0 - 40) out.push('opening the backlog did not make room (' + Math.round(h0) + ' → ' + Math.round(h1) + ')');
          if (localStorage.getItem('fw.calFullBlMin') !== '0') out.push('open backlog not remembered');
          p.querySelector('[data-bl-min]').click(); await window.__settle(200);
          window.__shotMin = 1; return out; });
          errs.push(...fb.map(x => 'full screen: ' + x));
          if (process.env.CAL_SHOT) await pg.screenshot({ path: path.join(process.env.CAL_SHOT, 'calfull-' + name + '.png') });
          await pg.evaluate(async () => { document.querySelector('#calPanel [data-bl-min]').click(); localStorage.removeItem('fw.calFullBlMin'); await new Promise(r => setTimeout(r, 200)); }); } // leave it open for the checks below
        if (!a.full) errs.push('full screen: one more slide left at the calendar did not open it');
        else {
          if (Math.abs(a.w - a.vw) > 2) errs.push('full screen: not the whole width (' + a.w + ' / ' + a.vw + ')');
          if (a.view !== 'timeGridDay') errs.push('full screen: did not start in Day view (' + a.view + ')');
          if (!a.bl) errs.push('full screen: backlog not beside the calendar');
          if (a.wrap !== 'normal') errs.push('full screen: backlog names are cut off (' + a.wrap + ')');
          // All-day tasks in the left column (2026-11-14): no all-day strip on the grid; Day = a plain list, Week = by day.
          const fa = await pg.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), p = document.getElementById('calPanel'), out = [];
            await window.__settle(300);
            if (p.querySelector('#calMount .fc-daygrid-body')) out.push('all-day strip still on top of the grid');
            { const t = p.querySelector('.fc-toolbar-title'), want = String(luxon.DateTime.fromJSDate(window.fwCalendar.api().view.currentStart, {zone: 'UTC'}).weekday % 7);
              if (!t || t.dataset.dow !== want) out.push('day title not tagged with its weekday color (' + (t && t.dataset.dow) + ' vs ' + want + ')'); }
            const f = p.querySelector('.cp-fad'), fr = f.getBoundingClientRect(), br = p.querySelector('.cp-bl').getBoundingClientRect();
            if (fr.width < 80) out.push('all-day list not shown');
            if (!/All-day A/.test(f.textContent)) out.push('all-day task missing from the left column');
            if (br.top < fr.bottom) out.push('backlog not below the all-day list');
            { const api = window.fwCalendar.api(), d0 = api.view.currentStart, tmp = api.addEvent({ title: 'Done all-day Z', allDay: true, start: d0, extendedProps: { done: true } }); await window.__settle(400);
              const kids = [...f.querySelectorAll('.cp-fadb > *')], si = kids.findIndex(k => k.hasAttribute('data-fad-done')), zi = kids.findIndex(k => /Done all-day Z/.test(k.textContent)), ai = kids.findIndex(k => /All-day A/.test(k.textContent));
              if (si < 0 || !(ai < si && si < zi)) out.push('all-day list: no Done divider between to-do and done (' + [ai, si, zi] + ')');
              // Tap Done = menu (2026-11-29): Hide / Show finished, 🗄 Archive all, 🗑 Delete all.
              const pick = async re => { f.querySelector('[data-fad-done]').click(); await window.__settle(150); const m = document.querySelector('[data-fad-menu]');
                const b = m && [...m.querySelectorAll('button')].find(x => re.test(x.textContent)); if (b) b.click(); else out.push('Done menu: no button ' + re); await window.__settle(250); return !!m; };
              if (!await pick(/Hide finished/)) out.push('all-day list: tapping Done opened no menu');
              if (/Done all-day Z/.test(f.textContent) || !/Done · 1/.test(f.textContent) || !/All-day A/.test(f.textContent)) out.push('all-day list: Hide finished did not fold them');
              await pick(/Show finished/);
              if (!/Done all-day Z/.test(f.textContent)) out.push('all-day list: Show finished did not show them');
              tmp.remove(); await window.__settle(300); }
            // Archive all: a real (stub) Graphite task on the day leaves the Done group; the day's 🗄 Archived row appears.
            { const api = window.fwCalendar.api(), d0 = api.view.currentStart, day = luxon.DateTime.fromJSDate(d0, {zone: 'UTC'}).toISODate(), S = window.__cal;
              S.ev['dz-' + day] = {eventId: 'dz-' + day, id: 'dz-' + day + '|1', title: 'Finished Y', allDay: true, start: day, end: luxon.DateTime.fromISO(day).plus({days: 1}).toISODate(), startMs: 1, color: '#616161', colorId: '8', done: true, cal: 'Main', calId: 'main', editable: true};
              window.fwCalendar.refresh(); await window.__settle(1200);
              if (!/Finished Y/.test(f.textContent)) out.push('archive: seeded finished task not shown');
              else {
                f.querySelector('[data-fad-done]').click(); await window.__settle(150);
                const m = document.querySelector('[data-fad-menu]'), b = m && [...m.querySelectorAll('button')].find(x => /Archive all/.test(x.textContent));
                if (!b) out.push('Done menu: no Archive all'); else { b.click(); await window.__settle(1200);
                  if (/Finished Y/.test(f.textContent)) out.push('archive: finished task still in the Done group');
                  if (!/🗄 Archived/.test(f.textContent)) out.push('archive: no Archived row for the day');
                  if (S.ev['dz-' + day]) out.push('archive: server did not get the task');
                  // Restore (2026-12-01): tap 🗄 Archived → ↩ Finished Y → back on the day as a finished task, list gone.
                  const ar = f.querySelector('.cp-faarc');
                  if (!ar) out.push('restore: no Archived row to tap'); else { ar.click(); await window.__settle(200);
                    const rb = [...document.querySelectorAll('[data-fad-arcmenu] [data-arc-restore]')].find(x => /Finished Y/.test(x.textContent));
                    if (!rb) out.push('restore: Archived menu has no ↩ Finished Y'); else { rb.click(); await window.__settle(1500);
                      if (!Object.values(S.ev).some(x => x.title === 'Finished Y' && x.colorId === '8')) out.push('restore: server did not get the restore');
                      if (S.ev['arc-' + day]) out.push('restore: empty archive list not removed');
                      if (!/Finished Y/.test(f.textContent)) out.push('restore: task not back in the All day box'); } } }
              }
              delete S.ev['arc-' + day]; Object.keys(S.ev).forEach(k => { if (S.ev[k].title === 'Finished Y') delete S.ev[k]; }); window.fwCalendar.refresh(); await window.__settle(800); }
            // C7 (12/8): Delete all finished = gone at once + Undo (nothing sent); after the Undo time the delete is sent.
            { const api = window.fwCalendar.api(), day = luxon.DateTime.fromJSDate(api.view.currentStart, {zone: 'UTC'}).toISODate(), S = window.__cal, k = 'dd-' + day;
              S.ev[k] = Object.assign({}, {eventId: k, id: k + '|1', title: 'Finished D', allDay: true, start: day, end: luxon.DateTime.fromISO(day).plus({days: 1}).toISODate(), startMs: 1, color: '#616161', colorId: '8', done: true, cal: 'Main', calId: 'main', editable: true});
              window.fwCalendar.refresh(); await window.__settle(1200);
              const del = async () => { f.querySelector('[data-fad-done]').click(); await window.__settle(150); const m = document.querySelector('[data-fad-menu]'), b = m && [...m.querySelectorAll('button')].find(x => /Delete all/.test(x.textContent)); if (b) b.click(); await window.__settle(200); return !!b; };
              if (!/Finished D/.test(f.textContent)) out.push('delete undo: seeded task not shown');
              else if (!await del()) out.push('delete undo: no Delete all');
              else { const sent = () => window.__calls.filter(c => c[0] === 'calClearDone').length, s0 = sent();
                if (/Finished D/.test(f.textContent)) out.push('delete undo: task still shown after Delete all');
                window.fwUndo.undo(); await window.__settle(1200);
                if (!/Finished D/.test(f.textContent) || sent() !== s0) out.push('delete undo: Undo did not bring it back (or the delete was sent)');
                await del(); window.fwUndo.flush(); await window.__settle(1200);
                if (sent() === s0 || S.ev[k]) out.push('delete undo: delete not sent after the Undo time'); }
              delete S.ev[k]; window.fwCalendar.refresh(); await window.__settle(600); }
            // Events group (2026-11-23): a birthday on the Events calendar sits on top, alone, with no checkbox.
            { const api = window.fwCalendar.api(), d0 = api.view.currentStart, bd = api.addEvent({ title: 'Bday Q', allDay: true, start: d0, extendedProps: { allDay: true, life: true, cal: 'Events' } }); await window.__settle(400);
              const kids = [...f.querySelectorAll('.cp-fadb > *')], li = kids.findIndex(k => k.hasAttribute('data-fa-life')), bi = kids.findIndex(k => /Bday Q/.test(k.textContent)), oi = kids.findIndex(k => k.hasAttribute('data-fa-og'));
              if (!(li >= 0 && li < bi && (oi < 0 || bi < oi))) out.push('Events group not on top (' + [li, bi, oi] + ')');
              if (bi >= 0 && kids[bi].querySelector('.cp-chk')) out.push('Events row has a checkbox');
              if (/Bday Q/.test((f.querySelector('[data-fa-og]') || {}).textContent || '') ) out.push('birthday counted in Ordered');
              bd.remove(); await window.__settle(300); }
            window.fwCalendar.api().changeView('timeGridWeek'); await window.__settle(400);
            // Week (2026-11-15, Julius: "too narrow"): full width, left column hidden, all-day strip back on top.
            { const g = p.querySelector('#calMount').getBoundingClientRect(), b = p.querySelector('.cp-body').getBoundingClientRect();
              if (g.width < b.width * 0.9) out.push('week: calendar not full width (' + Math.round(g.width) + ' of ' + Math.round(b.width) + ')');
              if (p.querySelector('.cp-fad').getClientRects().length) out.push('week: left column still shown');
              if (!p.querySelector('#calMount .fc-daygrid-body')) out.push('week: all-day strip not on top'); }
            window.fwCalendar.api().changeView('timeGridDay'); await window.__settle(400);
            if (p.querySelector('#calMount .fc-daygrid-body')) out.push('day after week: all-day strip came back on the grid');
            if (!p.querySelector('.cp-fad').getClientRects().length) out.push('day after week: left column not back');
            return out; });
          errs.push(...fa.map(x => 'full screen: ' + x));
          // Backlog hold menu (2026-11-15, Julius): hold a row, let go without moving → 📌 Send to Today = all-day today.
          {
            await pg.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), srv = window.__calSrv;
              window.__blPlaced = null; window.__calSrvOrig = srv;
              window.__calSrv = (m, a) => m === 'calBacklogSync' ? { items: [{ id: 'bl-1', title: 'Backlog hold B', date: '2026-11-10', urg: '1', color: '11' },
                  { id: 'bl-2', title: 'Backlog bulk C', date: '2026-11-10', urg: '1', color: '9' }, { id: 'bl-3', title: 'Backlog bulk D', date: '2026-11-09', urg: '2', color: '5' }] }
                : m === 'calBacklogPlace' ? (window.__blPlaced = a[0], { ok: true })
                : m === 'calBacklogComplete' ? (window.__blDone = a[0], { ok: true })
                : m === 'calBacklogPlaceMany' ? (window.__blPlaced = a[0][0], window.__blPlacedMany = a[0], { ok: true, done: a[0].map(x => x.id), failed: [],
                    // 2026-12-02: the PWA answer carries the new events; bl-3 has one (fast swap), bl-2 not (old re-read path).
                    events: Object.fromEntries(a[0].filter(x => x.id === 'bl-3').map(x => [x.id, { id: 'blreal-3@google.com|' + Date.parse(x.start + 'T00:00:00-08:00'), eventId: 'blreal-3@google.com', startMs: Date.parse(x.start + 'T00:00:00-08:00'), calId: 'main', cal: 'main',
                      title: 'Backlog bulk D', allDay: true, start: x.start, end: x.end, color: '#f6bf26', colorId: '5', done: false, editable: true, recurring: false, ord: x.ord || 0 }])) }) : srv(m, a);
              window.fwCalendar.blReload(); await window.__settle(300); });
            const r = await pg.evaluate(() => { const e = [...document.querySelectorAll('#calPanel .cp-bli')].find(x => /Backlog hold B/.test(x.textContent)); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x + 30, y: b.y + b.height / 2 }; });
            if (!r) errs.push('backlog menu: test row not shown');
            else {
              if (name === 'phone') {
                const cdp = await pg.context().newCDPSession(pg);
                const T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
                await T('touchStart', r.x, r.y); await pg.waitForTimeout(900); await T('touchEnd');
              } else { await pg.mouse.move(r.x, r.y); await pg.mouse.down(); await pg.waitForTimeout(900); await pg.mouse.up(); }
              await settle(300);
              const btn = await pg.evaluate(() => { const b = [...document.querySelectorAll('[data-bl-menu] button')].find(x => /Send to Today/.test(x.textContent)); if (!b) return null; const q = b.getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2 }; });
              { const dh = await pg.evaluate(async () => { localStorage.setItem('fw.blSort', 'date'); window.fwCalendar.blReload(); await new Promise(r => setTimeout(r, 300));
                  const g = document.querySelector('#calPanel .cp-blg .cp-blgd'); const t = g ? g.textContent + '|' + g.dataset.dow : 'none'; localStorage.removeItem('fw.blSort'); window.fwCalendar.blReload(); await new Promise(r => setTimeout(r, 300)); return t; });
                if (dh !== 'NOV 10 Tue|2') errs.push('backlog date header: ' + dh); }
              if (!btn) errs.push('backlog menu: holding a row did not open the menu');
              else {
                await pg.mouse.click(btn.x, btn.y); await settle(500);
                const res = await pg.evaluate(() => ({ p: window.__blPlaced, left: [...document.querySelectorAll('#calPanel .cp-bli')].some(x => /Backlog hold B/.test(x.textContent)), today: luxon.DateTime.now().setZone('America/Los_Angeles').toISODate() }));
                if (!res.p || !res.p.allDay || res.p.start !== res.today || res.p.id !== 'bl-1') errs.push('backlog menu: Send to Today sent ' + JSON.stringify(res.p));
                if (res.left) errs.push('backlog menu: row still in the backlog after Send to Today');
              }
            }
            // Send to Backlog (2026-11-25, Julius: "hold, click, Backlog"): an open all-day task → hold menu → 📥 Send to Backlog.
            {
              const sb = await pg.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), out = [], api = window.fwCalendar.api(), srv = window.__calSrv;
                window.__calSrv = (m, a) => m === 'calBacklogSend' ? (window.__blSent = a[0], { ok: true, item: { id: 'blsendx|2026-11-25', date: '2026-11-25', title: 'Send BL Z', urg: '2', color: '#f6bf26' } }) : srv(m, a);
                const st = api.view.currentStart, ev = api.addEvent({ title: 'Send BL Z', allDay: true, start: st, extendedProps: { eventId: 'evSendZ', startMs: st.getTime(), calId: 'main', editable: true, urg: '2' } });
                const line = document.createElement('div'); line.className = 'cp-ev'; line.dataset.ceId = 'evSendZ'; line.dataset.ceStart = String(st.getTime());
                line.innerHTML = '<span class="cp-chk"></span>'; document.body.appendChild(line);
                showUrgencyPicker(line.querySelector('.cp-chk'), 40, 40); await window.__settle(100);
                // 12/12 (Julius): plain labels "📥 Backlog" / "🗑 Delete" as big colored buttons; ▶ Start timer replaces 🧱 Copy to Blocks.
                const btns = [...document.querySelectorAll('.urg-picker button')], txt = btns.map(x => x.textContent.trim());
                if (!txt.includes('Delete')) out.push('no plain Delete: ' + txt.join(' | '));
                if (txt.some(t => /Blocks|Google Calendar/.test(t))) out.push('old label left: ' + txt.join(' | '));
                if (window.fwTimer && window.fwTimer.swStart && !txt.includes('Start timer')) out.push('no Start timer: ' + txt.join(' | '));
                const b = btns.find(x => x.textContent.trim() === 'Backlog');
                if (!b) out.push('menu has no Backlog');
                else if (!b.classList.contains('urg-act')) out.push('Backlog is not an action button');
                { const pk = document.querySelector('.urg-picker'), tg = pk.querySelector('.urg-dur-tog'), w = pk.getBoundingClientRect().width;
                  if (!tg) out.push('no single ⏱ time button'); else if ([...pk.querySelectorAll('.urg-dur-pick:not(.urg-dur-tog):not(.urg-watch)')].some(x => x.offsetParent)) out.push('time picks shown before tapping ⏱');
                  // 12/13: +30 px for the always-on ＋⏱ (Add to timer)
                  // 12/14: +35 px for the ↳ (put under another task) button
                  if (w > 325) out.push('event menu not fitted to its contents (' + Math.round(w) + ' px)'); }
                const rows = document.querySelectorAll('.urg-picker .urg-actrow'); if (rows.length !== 1) out.push('action buttons not in one row (' + rows.length + ')');
                else { b.click(); await window.__settle(500);
                  if (!window.__blSent || window.__blSent.eventId !== 'evSendZ') out.push('server not called: ' + JSON.stringify(window.__blSent));
                  if (api.getEvents().some(e => e.title === 'Send BL Z')) out.push('task still on the calendar');
                  if (!window.fwCalendar.canBacklog || window.fwCalendar.canBacklog(line)) out.push('canBacklog true after send'); }
                if (typeof hideUrgencyPicker === 'function') hideUrgencyPicker(); line.remove(); try { ev.remove(); } catch (e) {}
                // A repeating event gets no Send to Backlog.
                const rv = api.addEvent({ title: 'Rep BL', allDay: true, start: st, extendedProps: { eventId: 'evRep', startMs: st.getTime() + 1, calId: 'main', editable: true, recurring: true } });
                const l2 = document.createElement('div'); l2.className = 'cp-ev'; l2.dataset.ceId = 'evRep'; l2.dataset.ceStart = String(st.getTime() + 1);
                if (window.fwCalendar.canBacklog(l2)) out.push('repeating event offered Send to Backlog');
                rv.remove(); window.__calSrv = srv; return out; });
              errs.push(...sb.map(x => 'send to backlog: ' + x));
            }
            // Watch an event (2026-12-13, Julius): crosshair in the event menu → "<title> in 2h" pill under the now line; tap = stop.
            {
              const wt = await pg.evaluate(async () => { const out = [], api = window.fwCalendar.api(), now = Date.now(), at = now + 2 * 3600e3 + 30e3;
                try { localStorage.removeItem('fw.calWatch'); } catch (e) {} window.fwCalWatch.paint();
                const ev = api.addEvent({ title: 'Walk', start: new Date(at), end: new Date(at + 3600e3), extendedProps: { eventId: 'evWatchZ', startMs: at, calId: 'main', editable: true } });
                const line = document.createElement('div'); line.className = 'cp-ev'; line.dataset.ceId = 'evWatchZ'; line.dataset.ceStart = String(at);
                line.innerHTML = '<span class="cp-chk"></span>'; document.body.appendChild(line);
                showUrgencyPicker(line.querySelector('.cp-chk'), 40, 40); await window.__settle(100);
                const b = document.querySelector('.urg-picker .urg-watch');
                if (!b) out.push('no crosshair in the event menu');
                else if (!b.offsetParent) out.push('crosshair hidden behind ⏱');
                else { b.click(); await window.__settle(150);
                  const saved = JSON.parse(localStorage.getItem('fw.calWatch') || 'null');
                  if (!saved || saved.id !== 'evWatchZ') out.push('not saved: ' + JSON.stringify(saved));
                  const nl = document.querySelector('#calPanel .fc-timegrid-now-indicator-line'), pill = document.querySelector('#calPanel .cp-watch');
                  if (nl && !pill) out.push('no countdown under the now line');
                  if (pill && (pill.children.length !== 2 || pill.children[0].textContent !== 'Walk' || !/^in 2h( 1m)?$/.test(pill.children[1].textContent))) out.push('countdown text (title / time lines): ' + pill.textContent);
                  if (pill) { pill.click(); await window.__settle(100);
                    if (localStorage.getItem('fw.calWatch') || document.querySelector('#calPanel .cp-watch')) out.push('tap on the countdown did not stop watching'); } }
                if (typeof hideUrgencyPicker === 'function') hideUrgencyPicker();
                // A started event: no crosshair, and a watch on it clears itself.
                window.fwCalWatch.toggle(line); ev.setStart(new Date(now - 6e4)); ev.setExtendedProp('startMs', now - 6e4); line.dataset.ceStart = String(now - 6e4);
                if (window.fwCalWatch.can(line)) out.push('crosshair offered on a started event');
                window.fwCalWatch.paint(); if (localStorage.getItem('fw.calWatch')) out.push('watch not cleared once the event started');
                line.remove(); try { ev.remove(); } catch (e) {} try { localStorage.removeItem('fw.calWatch'); } catch (e) {} window.fwCalWatch.paint();
                return out; });
              errs.push(...wt.map(x => 'watch: ' + x));
            }
            // Event list view (2026-12-08, Julius): hold menu → ☰ List draws comma items one per line on every repeat of the
            // series (same eventId), saves setEvList, shows them in the event card; ☰ One line puts the commas back.
            {
              const lv = await pg.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), out = [], api = window.fwCalendar.api();
                const st = api.view.currentStart, at = h => new Date(st.getTime() + h * 3600e3), mk = (h, k) => api.addEvent({ title: 'Dishes, laundry,  vacuum', start: at(h), end: at(h + 1), extendedProps: { eventId: 'evListZ', startMs: at(h).getTime(), calId: 'main', editable: true, recurring: true, k } });
                const e1 = mk(10, 1), e2 = mk(16, 2), plain = api.addEvent({ title: 'No commas here', start: at(12), end: at(13), extendedProps: { eventId: 'evListP', startMs: at(12).getTime(), calId: 'main', editable: true } });
                await window.__settle(150);
                const cardOf = id => [...document.querySelectorAll('#calPanel .cp-ev')].filter(v => v.dataset.ceId === id && !v.closest('.cp-fadb')); // calendar cards, not the All day box's Scheduled rows (12/8)
                const line = cardOf('evListZ')[0];
                if (!line) { out.push('test event not drawn'); }
                else {
                  if (window.fwCalendar.canList(cardOf('evListP')[0] || document.createElement('div'))) out.push('List offered on a title without commas');
                  showUrgencyPicker(line.querySelector('.cp-chk'), 40, 40); await window.__settle(100);
                  let b = document.querySelector('.urg-picker [data-cal-list]');
                  if (!b || !/List/.test(b.textContent)) out.push('menu has no ☰ List');
                  else { b.click(); await window.__settle(250);
                    const cards = cardOf('evListZ');
                    if (cards.length !== 2 || !cards.every(c => c.classList.contains('cp-evlist') && c.querySelectorAll('.cp-li').length === 3)) out.push('not listed on both repeats: ' + cards.map(c => c.querySelectorAll('.cp-li').length));
                    if (cards[0] && [...cards[0].querySelectorAll('.cp-li')].map(x => x.textContent).join('|') !== 'Dishes|laundry|vacuum') out.push('items wrong: ' + cards[0].textContent);
                    const sv = window.__calls.filter(c => c[0] === 'setEvList').pop();
                    if (!sv || sv[1][0] !== 'evListZ' || sv[1][1] !== true) out.push('setEvList not saved: ' + JSON.stringify(sv));
                    if (!(JSON.parse(localStorage.getItem('fw.evList') || '[]')).includes('evListZ')) out.push('not kept on the device');
                    if (cardOf('evListP')[0] && cardOf('evListP')[0].classList.contains('cp-evlist')) out.push('plain event listed');
                    const m = cardOf('evListZ')[0].closest('.fc-event'); m.click(); await window.__settle(400);
                    const li = [...document.querySelectorAll('#calPanel [data-cal-detail] .cp-elist .cp-eli')].map(x => x.textContent);
                    if (li.join('|') !== 'Dishes|laundry|vacuum') out.push('event card list: ' + JSON.stringify(li));
                    document.querySelector('#calPanel [data-cal-detail-close]')?.click(); await window.__settle(250);
                    showUrgencyPicker(cardOf('evListZ')[0].querySelector('.cp-chk'), 40, 40); await window.__settle(100);
                    b = document.querySelector('.urg-picker [data-cal-list]');
                    if (!b || !/One line/.test(b.textContent)) out.push('menu has no ☰ One line on a listed event');
                    else { b.click(); await window.__settle(250);
                      if (cardOf('evListZ').some(c => c.classList.contains('cp-evlist'))) out.push('still listed after One line');
                      const s2 = window.__calls.filter(c => c[0] === 'setEvList').pop(); if (!s2 || s2[1][1] !== false) out.push('un-list not saved'); }
                  }
                }
                if (typeof hideUrgencyPicker === 'function') hideUrgencyPicker();
                [e1, e2, plain].forEach(e => { try { e.remove(); } catch (x) {} }); localStorage.removeItem('fw.evList'); return out; });
              errs.push(...lv.map(x => 'list view: ' + x));
            }
            // ✕ on a backlog row removes it — real tap / click (2026-11-21, Julius: "pressing X doesn't get rid of them").
            {
              await pg.evaluate(() => { window.__blPlaced = null; });
              const x = await pg.evaluate(() => { const e = [...document.querySelectorAll('#calPanel .cp-bli, #blCol .cp-bli, #calBlLeft .cp-bli')].find(r => /Backlog bulk D/.test(r.textContent) && r.getBoundingClientRect().width); const b = e && e.querySelector('[data-bl-x]'); if (!b) return null; b.scrollIntoView({block: 'center'}); const q = b.getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2, where: e.parentElement.closest('[id]').id }; });
              if (!x) errs.push('backlog ✕: no ✕ on the test row');
              else {
                if (view.hasTouch) await pg.touchscreen.tap(x.x, x.y); else await pg.mouse.click(x.x, x.y);
                await settle(300);
                // 2026-12-01: ✕ now waits 10 s with Undo — row gone + toast at once, nothing sent yet; Undo puts it back.
                const u = await pg.evaluate(() => ({ p: window.__blPlaced, left: [...document.querySelectorAll('.cp-bli')].some(r => /Backlog bulk D/.test(r.textContent)), t: (document.querySelector('[data-bl-undo]:not([hidden])') || {}).textContent || '' }));
                if (u.p || u.left || !/Removed/.test(u.t)) errs.push('backlog ✕ undo: ' + JSON.stringify(u));
                await pg.evaluate(() => window.fwUndo.undo()); await settle(200);
                if (!await pg.evaluate(() => [...document.querySelectorAll('.cp-bli')].some(r => /Backlog bulk D/.test(r.textContent)))) errs.push('backlog ✕ undo: Undo did not put the row back');
                if (view.hasTouch) await pg.touchscreen.tap(x.x, x.y); else await pg.mouse.click(x.x, x.y);
                await settle(200); await pg.evaluate(() => window.fwUndo.flush()); await settle(400);
                const r2 = await pg.evaluate(() => ({ p: window.__blPlaced, left: [...document.querySelectorAll('.cp-bli')].some(r => /Backlog bulk D/.test(r.textContent)), menu: !!document.querySelector('[data-bl-menu]:not([hidden])') }));
                if (!r2.p || r2.p.id !== 'bl-3' || !r2.p.drop) errs.push('backlog ✕ (' + x.where + '): tap did not remove — sent ' + JSON.stringify(r2.p) + (r2.menu ? ', opened the hold menu' : ''));
                else if (r2.left) errs.push('backlog ✕: row still shown after removing');
              }
            }
            // Mark complete (2026-11-16, Julius): hold → ✓ Done · Archive on a picked day; Undo puts it back; otherwise it saves.
            {
              const hold = async () => { const q = await pg.evaluate(() => { const e = [...document.querySelectorAll('#calPanel .cp-bli')].find(x => /Backlog bulk C/.test(x.textContent)); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x + 30, y: b.y + b.height / 2 }; });
                if (!q) return false;
                if (name === 'phone') { const cdp = await pg.context().newCDPSession(pg); const T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
                  await T('touchStart', q.x, q.y); await pg.waitForTimeout(900); await T('touchEnd'); } // hold = gesture timing: fixed
                else { await pg.mouse.move(q.x, q.y); await pg.mouse.down(); await pg.waitForTimeout(900); await pg.mouse.up(); }
                await settle(300); return true; };
              const pick = (label, day) => pg.evaluate(([label, day]) => { const m = document.querySelector('[data-bl-menu]'); if (!m) return 'no menu';
                const d = m.querySelector('[data-bl-dday]'); if (!d) return 'no date'; if (day) d.value = day;
                const b = [...m.querySelectorAll('button')].find(x => x.textContent.includes(label)); if (!b) return 'no ' + label; b.click(); return ''; }, [label, day]);
              const gone = () => pg.evaluate(() => ![...document.querySelectorAll('#calPanel .cp-bli')].some(x => /Backlog bulk C/.test(x.textContent)));
              if (!await hold()) errs.push('backlog done: row not shown');
              else {
                let e = await pick('Done · Archive', '2026-11-14'); if (e) errs.push('backlog done: ' + e);
                await settle(200);
                const t = await pg.evaluate(() => { const x = document.querySelector('[data-bl-undo]'); return x && !x.hidden ? x.textContent : ''; });
                if (!await gone()) errs.push('backlog done: row still shown');
                if (!/archived \(11\/14\)/.test(t)) errs.push('backlog done: toast ' + JSON.stringify(t));
                await pg.evaluate(() => document.querySelector('[data-bl-undo-b]').click()); await settle(200);
                if (await gone()) errs.push('backlog done: Undo did not put it back');
                if (await pg.evaluate(() => window.__blDone)) errs.push('backlog done: saved despite Undo');
                await hold(); e = await pick('Done · Delete'); if (e) errs.push('backlog done: ' + e);
                await pg.evaluate(() => window.fwUndo.flush()); await settle(300);
                const d = await pg.evaluate(() => window.__blDone), today = await pg.evaluate(() => luxon.DateTime.now().setZone('America/Los_Angeles').toISODate());
                if (!d || d.id !== 'bl-2' || d.mode !== 'delete' || d.day !== today) errs.push('backlog done: sent ' + JSON.stringify(d));
                if (await pg.evaluate(() => { const x = document.querySelector('[data-bl-undo]'); return x && !x.hidden; })) errs.push('backlog done: toast still up after save');
              }
            }
            // Drag a backlog row onto the All day box (2026-11-15, Julius) → all-day task on the day shown.
            {
              const g = await pg.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), cal = window.fwCalendar.api();
                cal.changeView('timeGridDay', '2026-11-18'); window.__blPlaced = null; window.fwCalendar.blReload(); await window.__settle(400);
                const e = [...document.querySelectorAll('#calPanel .cp-bli')].find(x => /Backlog hold B/.test(x.textContent)), f = document.querySelector('#calPanel .cp-fad');
                if (!e || !f || !f.getClientRects().length) return null; const b = e.getBoundingClientRect(), q = f.getBoundingClientRect();
                return { x: b.x + 30, y: b.y + b.height / 2, fx: q.x + q.width / 2, fy: q.y + Math.min(40, q.height / 2) }; });
              if (!g) errs.push('backlog → all day: row or all-day box not shown');
              else {
                if (name === 'phone') {
                  const cdp = await pg.context().newCDPSession(pg);
                  const T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
                  await T('touchStart', g.x, g.y); await pg.waitForTimeout(900);
                  for (let i = 1; i <= 8; i++) { await T('touchMove', g.x + (g.fx - g.x) * i / 8, g.y + (g.fy - g.y) * i / 8); await pg.waitForTimeout(30); }
                  await T('touchEnd');
                } else { await pg.mouse.move(g.x, g.y); await pg.mouse.down(); await pg.mouse.move(g.fx, g.fy, { steps: 10 }); await pg.mouse.up(); }
                await settle(500);
                const p = await pg.evaluate(() => window.__blPlaced);
                if (!p || !p.allDay || p.start !== '2026-11-18' || p.id !== 'bl-1') errs.push('backlog → all day: sent ' + JSON.stringify(p));
                if (await pg.evaluate(() => !!document.querySelector('[data-bl-menu]'))) errs.push('backlog → all day: dragging opened the hold menu');
              }
              await pg.evaluate(() => { document.querySelectorAll('[data-bl-menu]').forEach(m => m.remove()); window.fwCalendar.api().today(); });
            }
            // Bulk select (2026-11-15, Julius): Select → tick two rows → "All day" sends both in one call; ↑ Today sends to today.
            {
              const res = await pg.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), out = [], cal = window.fwCalendar.api();
                cal.changeView('timeGridDay', '2026-11-19'); window.__blPlacedMany = null; window.fwCalendar.blReload(); await window.__settle(400);
                const sel = document.querySelector('#calPanel [data-bl-selmode]'); if (!sel) return ['no Select button'];
                sel.click(); await window.__settle(100);
                const rows = () => [...document.querySelectorAll('#calPanel .cp-bli')];
                const pick = re => { const r = rows().find(x => re.test(x.textContent)); if (r) r.querySelector('.cp-blt').click(); return !!r; };
                if (!pick(/Backlog bulk C/) || !pick(/Backlog bulk D/)) return ['bulk rows not shown'];
                await window.__settle(100);
                const bar = document.querySelector('#calPanel [data-bl-bar]');
                if (!bar || bar.hidden || !bar.getClientRects().length) out.push('bar not shown');
                if (!/2 selected/.test(bar.textContent)) out.push('count: ' + bar.textContent);
                if (rows().filter(x => x.classList.contains('cp-blon')).length !== 2) out.push('ticks not drawn');
                bar.querySelector('[data-bl-go="day"]').click(); await window.__settle(400);
                const m = window.__blPlacedMany || [];
                if (m.length !== 2 || !m.every(x => x.allDay && x.start === '2026-11-19')) out.push('All day sent ' + JSON.stringify(m));
                if (rows().some(x => /Backlog bulk/.test(x.textContent))) out.push('sent rows still in the backlog');
                if (!cal.getEvents().some(e => e.id === 'bltmp-bl-2')) out.push('no stand-in card shown at once');
                if (!window.__fwBlFast) out.push('answer with the new event did not swap the stand-in');
                await window.__settle(600);
                if (cal.getEvents().some(e => e.id === 'bltmp-bl-3')) out.push('stand-in stayed after the real event came back');
                // (the mock server's re-read doesn't know the new event, so only the swap is checked here; functions-test checks the shapes)
                document.querySelector('#calPanel [data-bl-selmode]').click(); await window.__settle(100);
                if (!bar.hidden) out.push('bar stayed after Done');
                cal.today(); return out; });
              errs.push(...res.map(x => 'backlog bulk: ' + x));
            }
            // All day → Scheduled (2026-11-15, Julius): drag an All day box row onto a time = timed 15 min, listed under
            // "Scheduled" in the box; drag that row back onto the all-day part = all-day again.
            {
              const day = '2026-11-20';
              const pt = async () => pg.evaluate(async d => { const w = ms => new Promise(r => setTimeout(r, ms)); const cal = window.fwCalendar.api();
                if (cal.view.type !== 'timeGridDay' || cal.view.currentStart.toISOString().slice(0, 10) !== d) { cal.changeView('timeGridDay', d); await window.__settle(500); }
                const p = document.getElementById('calPanel');
                const row = [...p.querySelectorAll('.cp-fad .cp-fai')].find(x => /All-day A/.test(x.textContent) && !x.classList.contains('cp-fasch'));
                const sch = [...p.querySelectorAll('.cp-fad .cp-fasch')].find(x => /All-day A/.test(x.textContent));
                const lane = p.querySelector('.fc-timegrid-slot-lane[data-time="11:00:00"]'), col = p.querySelector('.fc-timegrid-col[data-date="' + d + '"]');
                if (lane) lane.scrollIntoView({block: 'center'}); await window.__settle(150);
                const c = r => { if (!r) return null; const b = r.getBoundingClientRect(); return { x: b.x + Math.min(30, b.width / 2), y: b.y + b.height / 2 }; };
                const lb = lane && lane.getBoundingClientRect(), cb = col && col.getBoundingClientRect(), fh = p.querySelector('.cp-fadh').getBoundingClientRect();
                return { row: c(row), sch: c(sch), slot: lb && cb ? { x: cb.x + cb.width / 2, y: lb.y + 3 } : null, head: { x: fh.x + fh.width / 2, y: fh.y + fh.height / 2 } }; }, day);
              const drag = async (a, b) => {
                if (name === 'phone') {
                  const cdp = await pg.context().newCDPSession(pg);
                  const T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
                  await T('touchStart', a.x, a.y); await pg.waitForTimeout(900);
                  for (let i = 1; i <= 10; i++) { await T('touchMove', a.x + (b.x - a.x) * i / 10, a.y + (b.y - a.y) * i / 10); await pg.waitForTimeout(30); }
                  await T('touchEnd');
                } else { await pg.mouse.move(a.x, a.y); await pg.mouse.down(); await pg.mouse.move(b.x, b.y, { steps: 12 }); await pg.mouse.up(); }
                await settle(900); };
              let g = await pt();
              if (!g.row || !g.slot) errs.push('scheduled: all-day row or 11:00 slot not found ' + JSON.stringify(g));
              else {
                await drag(g.row, g.slot);
                const e1 = await pg.evaluate(d => { const e = window.__cal.ev['a-' + d]; return e && Object.assign({}, e, { min: luxon.DateTime.fromISO(e.end).diff(luxon.DateTime.fromISO(e.start), 'minutes').minutes }); }, day);
                if (!e1 || e1.allDay || !/T11:00/.test(e1.start) || e1.min !== 15) errs.push('scheduled: drop onto 11:00 gave ' + JSON.stringify(e1 && { allDay: e1.allDay, start: e1.start, end: e1.end }));
                // Measure once the box has settled (the re-read after the drop redraws it; slow machines take longer).
                for (let k = 0, prev = ''; k < 10; k++) { g = await pt(); const cur = JSON.stringify(g); if (g.sch && cur === prev) break; prev = cur; await settle(300); }
                if (!g.sch) errs.push('scheduled: not listed under Scheduled in the All day box');
                else {
                  if (!(await pg.evaluate(() => /Scheduled · \d/.test(document.querySelector('#calPanel .cp-fasg')?.textContent || '')))) errs.push('scheduled: group header missing');
                  await drag(g.sch, g.head);
                  let e2; for (let k = 0; k < 10; k++) { e2 = await pg.evaluate(d => window.__cal.ev['a-' + d], day); if (e2 && e2.allDay && !e2.sched) break; await settle(300); }
                  if (!e2 || !e2.allDay || e2.sched) errs.push('scheduled: dragging back to all day gave ' + JSON.stringify(e2 && { allDay: e2.allDay, sched: e2.sched }));
                }
              }
              await pg.evaluate(() => window.fwCalendar.api().today());
            }
            // Full-screen All day box checkbox (2026-11-24, Julius: "marking a task done in the full calendar's all-day
            // column does nothing"): a real tap (touch on phone) on a row's box = done, saved.
            {
              const day = '2026-11-20';
              const at = await pg.evaluate(async d => { const w = ms => new Promise(r => setTimeout(r, ms)); const cal = window.fwCalendar.api();
                if (cal.view.type !== 'timeGridDay' || cal.view.currentStart.toISOString().slice(0, 10) !== d) { cal.changeView('timeGridDay', d); await window.__settle(600); }
                window.__calls = window.__calls.filter(c => c[0] !== 'setCalendarEventDone');
                const row = [...document.querySelectorAll('#calPanel .cp-fad .cp-fai:not(.cp-fasch):not(.cp-done)')].find(x => /All-day A/.test(x.textContent));
                const b = row && row.querySelector('.cp-chk'); if (!b) return null; b.scrollIntoView({block: 'center'}); await window.__settle(150);
                const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: Math.round(r.width) }; }, day);
              if (!at) errs.push('fad checkbox: open All-day A row not found');
              else if (at.w !== 17) errs.push('fad checkbox is ' + at.w + ' px (want 17, the Tracks size, 12/12)');
              else {
                if (name === 'phone') { const cdp = await pg.context().newCDPSession(pg);
                  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [at] }); await pg.waitForTimeout(120);
                  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
                else await pg.mouse.click(at.x, at.y);
                let ok = false; for (let k = 0; k < 10 && !ok; k++) { ok = await pg.evaluate(() => window.__calls.some(c => c[0] === 'setCalendarEventDone' && c[1][3] === true)); if (!ok) await settle(200); }
                if (!ok) errs.push('fad checkbox: tap did not mark the task done');
                else await pg.evaluate(async () => { const c = window.__calls.find(c => c[0] === 'setCalendarEventDone' && c[1][3] === true); const e = window.__cal.ev[c[1][1]]; if (e) { e.colorId = e.prev || ''; e.done = false; }
                  window.__calls = window.__calls.filter(c => c[0] !== 'setCalendarEventDone'); });
              }
              await pg.evaluate(() => window.fwCalendar.api().today());
            }
            // All-day Ordered / Unordered groups (2026-11-22, Julius): new = Unordered; drag onto the Ordered header =
            // Ordered (numbered); drag above another Ordered row = new order, kept after a re-read; drag down to Unordered = out.
            {
              const D = '2026-11-22';
              const st = () => pg.evaluate(() => { const r = [...document.querySelectorAll('#calPanel .cp-fad .cp-fai:not(.cp-fasch):not(.cp-done)')];
                const t = x => x.querySelector('.cp-ev-t').textContent;
                return { ord: r.filter(x => x.hasAttribute('data-fao')).map(x => x.querySelector('.cp-ordn').textContent + ' ' + t(x)).join('|'), un: r.filter(x => !x.hasAttribute('data-fao')).map(t).join('|') }; });
              await pg.evaluate(async d => { const w = ms => new Promise(r => setTimeout(r, ms)), cal = window.fwCalendar.api(); cal.changeView('timeGridDay', d); await window.__settle(400);
                const b = document.querySelector('#calPanel [data-fad-add]'); b.click(); await window.__settle(100);
                const i = document.querySelector('#calPanel [data-fad-in]');
                for (const t of ['Order one', 'Order two']) { i.value = t; i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await window.__settle(700); }
                document.querySelector('#calPanel [data-fad-x]').click(); await window.__settle(200); }, D);
              let n = await st();
              if (n.ord || !/Order one\|Order two$/.test(n.un)) errs.push('order: new tasks not at the bottom of Unordered: ' + JSON.stringify(n));
              const pos = (title, top) => pg.evaluate(([tt, tp]) => { const el = tt === 'OG' ? document.querySelector('#calPanel [data-fa-og]') : tt === 'UG' ? document.querySelector('#calPanel [data-fa-ug]')
                : [...document.querySelectorAll('#calPanel .cp-fad .cp-fai')].find(r => r.querySelector('.cp-ev-t').textContent === tt);
                if (!el) return null; const b = el.getBoundingClientRect(); return { x: b.x + Math.min(40, b.width / 2), y: tp === 'top' ? b.y + 3 : tp === 'low' ? b.bottom - 2 : b.y + b.height / 2 }; }, [title, top]);
              const drag = async (from, to, mid) => { // mid = optional check run before letting go (12/14 nest line)
                if (!from || !to) { errs.push('order: rows not found'); return; }
                if (name === 'phone') {
                  const cdp = await pg.context().newCDPSession(pg);
                  const T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
                  await T('touchStart', from.x, from.y); await pg.waitForTimeout(900);
                  for (let i = 1; i <= 8; i++) { await T('touchMove', from.x + (to.x - from.x) * i / 8, from.y + (to.y - from.y) * i / 8); await pg.waitForTimeout(30); }
                  if (mid) await mid(); await T('touchEnd');
                } else { await pg.mouse.move(from.x, from.y); await pg.mouse.down(); await pg.mouse.move(to.x, to.y, { steps: 10 }); if (mid) await mid(); await pg.mouse.up(); }
                await settle(600);
                // CI flake 12/10 ('order: above another'): a save still in flight re-renders the rows under the next drag.
                await pg.waitForFunction(() => !/Saving/.test(document.querySelector('#calPanel [data-cal-state]').textContent), null, { timeout: 4000 }).catch(() => {});
              };
              const upTap = t => pg.evaluate(tt => { const r = [...document.querySelectorAll('#calPanel .cp-fad .cp-fai')].find(x => x.querySelector('.cp-ev-t').textContent === tt);
                const b = r && r.querySelector('[data-fa-up]'); if (b) b.click(); return !!b; }, t);
              // 12/22 ↓ = the timer's Later list: one row, a second tap adds nothing, the task stays, no block in the day list; ↑ ↓ clear of the title
              { const r = await pg.evaluate(async () => { const row = () => [...document.querySelectorAll('#calPanel .cp-fad .cp-fai')].find(x => x.querySelector('.cp-ev-t').textContent === 'Order two');
                  const u = row().querySelector('[data-fa-up]'), d = row().querySelector('[data-fa-later]'); if (!u || !d) return 'no ↑ / ↓ pair';
                  const a = u.getBoundingClientRect(), c = d.getBoundingClientRect(), rg = document.createRange(); rg.selectNodeContents(row().querySelector('.cp-ev-t')); const q = [...rg.getClientRects()].pop();
                  if (c.left < a.right || Math.abs(a.top - c.top) > 1) return '↓ not right of ↑'; if (q.bottom > a.top + 2 && a.left - q.right < 4) return '↑ too close to the text: ' + (a.left - q.right);
                  const lit = () => row().querySelector('[data-fa-later]').classList.contains('on'); if (lit()) return '↓ lit before the tap';
                  d.click(); await window.__settle(200); if (!lit()) return '↓ not lit while in Later'; row().querySelector('[data-fa-later]').click(); await window.__settle(200);
                  const tab = document.querySelector('#calPanel [data-bl-tab="tmr"]'), was = document.querySelector('#calPanel [data-bl-tab].on'); if (tab) tab.click(); await window.__settle(1300);
                  const v = document.querySelector('#calPanel .cp-tmrv'), ski = v ? [...v.querySelectorAll('.cp-tm-ski')].filter(n => /Order two/.test(n.textContent)) : [];
                  const o = !row() ? 'the task left the All day box' : ski.length !== 1 ? 'Later rows: ' + ski.length : [...v.querySelectorAll('.cp-tm-blk')].some(n => /Order two/.test(n.textContent)) ? 'also drawn as a block' : '';
                  if (ski[0]) ski[0].querySelector('[data-tm="skx"]').click(); if (was && was !== tab) was.click(); await window.__settle(200); return o || (lit() ? '↓ still lit after ✕ in Later' : ''); });
                if (r) errs.push('order: ↓ Later: ' + r); }
              // 12/7 ↑ promote: empty Ordered → first; then back out by drag (the rest of this test starts from Unordered)
              if (!await upTap('Order two')) errs.push('order: no ↑ on an Unordered row'); await settle(400);
              n = await st(); if (n.ord !== '1 Order two') errs.push('order: ↑ into an empty Ordered gave ' + JSON.stringify(n));
              if (await pg.evaluate(() => !!document.querySelector('#calPanel .cp-fai[data-fao] [data-fa-up]'))) errs.push('order: ↑ shown on an Ordered row');
              await drag(await pos('Order two'), await pos('UG', 'low'));
              n = await st(); if (n.ord) errs.push('order: drag back after ↑ gave ' + JSON.stringify(n));
              await drag(await pos('Order two'), await pos('OG'));
              n = await st(); if (n.ord !== '1 Order two') errs.push('order: into Ordered gave ' + JSON.stringify(n));
              await drag(await pos('Order one'), await pos('Order two', 'top'));
              n = await st(); if (n.ord !== '1 Order one|2 Order two') errs.push('order: above another gave ' + JSON.stringify(n));
              await pg.evaluate(async () => { window.fwCalendar.api().refetchEvents(); await new Promise(r => setTimeout(r, 600)); });
              n = await st(); if (n.ord !== '1 Order one|2 Order two') errs.push('order: not kept after a re-read: ' + JSON.stringify(n));
              await drag(await pos('Order one'), await pos('UG', 'low'));
              n = await st(); if (n.ord !== '1 Order two' || !/Order one$/.test(n.un)) errs.push('order: back to Unordered gave ' + JSON.stringify(n));
              await upTap('Order one'); await settle(400); // ↑ with an Ordered task already there → appended, existing order kept
              n = await st(); if (n.ord !== '1 Order two|2 Order one' || /Order one/.test(n.un)) errs.push('order: ↑ append gave ' + JSON.stringify(n));
              // Nest by hand (2026-12-14 15:43): hold + drag right = under the row above; left = out; hold + let go, then tap = under that one.
              { const parOf = () => pg.evaluate(() => (Object.values(window.__cal.ev).find(e => e.title === 'Order one') || {}).par || '');
                const isSub = () => pg.evaluate(() => { const r = [...document.querySelectorAll('#calPanel .cp-fad .cp-fai')].find(x => x.querySelector('.cp-ev-t').textContent === 'Order one'); return !!r && r.classList.contains('cp-sub'); });
                const pid = await pg.evaluate(() => (Object.values(window.__cal.ev).find(e => e.title === 'Order two') || {}).eventId);
                // 12/14 08:21: while dragged right, a blue landing line shows under Order two, indented past its left edge
                const line = () => pg.evaluate(() => { const l = document.getElementById('cpFaNestLn'), p = [...document.querySelectorAll('#calPanel .cp-fad .cp-fai')].find(x => x.querySelector('.cp-ev-t').textContent === 'Order two');
                  if (!l || l.hidden || !p) return 'none'; const a = l.getBoundingClientRect(), b = p.getBoundingClientRect(); return a.left > b.left + 4 && a.top >= b.bottom - 3 && a.width > 10 ? 'ok' : 'off ' + JSON.stringify([a.left, a.top, b.left, b.bottom]); });
                let f = await pos('Order one'); let ln = ''; await drag(f, { x: f.x + 70, y: f.y }, async () => { ln = await line(); });
                if (ln !== 'ok') errs.push('nest: no landing line under Order two while dragging right (' + ln + ')');
                if (await pg.evaluate(() => { const l = document.getElementById('cpFaNestLn'); return l && !l.hidden; })) errs.push('nest: landing line left after letting go');
                if (await parOf() !== pid || !await isSub()) errs.push('nest: drag right did not put Order one under Order two (' + await parOf() + ')');
                f = await pos('Order one'); await drag(f, { x: f.x - 70 > 2 ? f.x - 70 : 2, y: f.y });
                if (await parOf() || await isSub()) errs.push('nest: drag left did not take it out');
                f = await pos('Order one');
                if (name === 'phone') { const cdp = await pg.context().newCDPSession(pg); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: f.x, y: f.y }] }); await pg.waitForTimeout(900); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
                else { await pg.mouse.move(f.x, f.y); await pg.mouse.down(); await pg.waitForTimeout(900); await pg.mouse.up(); }
                await settle(200);
                if (!await pg.evaluate(() => window.fwSub.picked())) errs.push('nest: hold + let go did not start the pick');
                else { const t = await pos('Order two'); if (name === 'phone') await pg.touchscreen.tap(t.x, t.y); else await pg.mouse.click(t.x, t.y); await settle(400);
                  if (await parOf() !== pid) errs.push('nest: hold, then tap Order two did not put it under'); }
                await pg.evaluate(() => { const e = Object.values(window.__cal.ev).find(x => x.title === 'Order one'); if (e) window.fwSub.set(e.id, ''); }); await settle(300); }
              await pg.evaluate(() => window.fwCalendar.api().today());
            }
            // Quick add in the All day box (2026-11-15, Julius): + → blank row → type → Enter = all-day task on the day shown.
            // 2026-11-30 (Julius): the row is always shown in full screen; Esc / ✕ clear it but it stays.
            {
              await pg.evaluate(async () => { const cal = window.fwCalendar.api(); cal.changeView('timeGridDay', '2026-11-21'); await new Promise(r => setTimeout(r, 400)); });
              if (!(await pg.evaluate(() => { const n = document.querySelector('#calPanel [data-fad-new]'); return n && !n.hidden && !!n.getClientRects().length && !!n.querySelector('[data-fad-in]'); }))) errs.push('quick add: input row not shown before tapping +');
              // 12/5 21:38 (Julius): the header + is gone (the row is always there); header = the date only, no "All day n".
              if (await pg.evaluate(() => { const b = document.querySelector('#calPanel [data-fad-add]'), l = document.querySelector('#calPanel .cp-fadlbl'); return !!(b && b.getClientRects().length) || !!(l && l.getClientRects().length); })) errs.push('quick add: header + or "All day" label still shown');
              const add = await pg.evaluate(() => { const b = document.querySelector('#calPanel [data-fad-in]'); if (!b || !b.getClientRects().length) return null; const q = b.getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2 }; });
              if (!add) errs.push('quick add: input row not shown');
              else {
                await pg.mouse.click(add.x, add.y); await settle(150);
                await pg.keyboard.type('Quick task Q'); await pg.keyboard.press('Enter'); await settle(900);
                const r = await pg.evaluate(() => ({ e: Object.values(window.__cal.ev).find(e => e.title === 'Quick task Q'), open: !document.querySelector('#calPanel [data-fad-new]').hidden, val: document.querySelector('#calPanel [data-fad-in]').value,
                  row: [...document.querySelectorAll('#calPanel .cp-fad .cp-fai')].some(x => /Quick task Q/.test(x.textContent)) }));
                if (!r.e || !r.e.allDay || r.e.start !== '2026-11-21') errs.push('quick add: saved ' + JSON.stringify(r.e));
                if (!r.open || r.val) errs.push('quick add: blank row not ready for the next one');
                if (!r.row) errs.push('quick add: new task not listed in the All day box');
                await pg.keyboard.type('half typed'); await pg.keyboard.press('Escape'); await settle(100);
                const esc = await pg.evaluate(() => ({ shown: !document.querySelector('#calPanel [data-fad-new]').hidden, val: document.querySelector('#calPanel [data-fad-in]').value, full: window.fwCalendar.isFull() }));
                if (!esc.shown) errs.push('quick add: Esc hid the row (should stay shown)');
                if (esc.val) errs.push('quick add: Esc did not clear the row');
                if (!esc.full) errs.push('quick add: Esc on the row closed full screen');
                // Mic (12/8): tap 🎤 → words fill the box as heard → tap again = saved as an all-day task.
                const mr = await pg.evaluate(async () => {
                  const w = ms => new Promise(r => setTimeout(r, ms));
                  window.__fwMicFake = class { start(){ window.__fakeRec = this; } stop(){ setTimeout(() => this.onend && this.onend(), 10); } };
                  const b = document.querySelector('#calPanel [data-fad-mic]'); if (!b) return 'no mic button'; b.hidden = false;
                  b.click(); await w(30); const R = window.__fakeRec; if (!R) return 'did not start listening';
                  if (!b.classList.contains('cp-micon')) return 'no listening look';
                  R.onresult({ results: [[{ transcript: 'Mic task' }], [{ transcript: ' M' }]] }); await w(10);
                  const typed = document.querySelector('#calPanel [data-fad-in]').value; if (typed !== 'Mic task M') return 'box shows "' + typed + '"';
                  b.click(); await window.__settle(900);
                  const e = Object.values(window.__cal.ev).find(x => x.title === 'Mic task M');
                  if (!e) return 'not saved'; if (b.classList.contains('cp-micon')) return 'still listening';
                  // A ramble ("a and b") goes to Gaunt AI with the day shown; one task stays the plain quick add.
                  const sent = []; const old = window.fwAiRun; window.fwAiRun = (fn, a) => { sent.push([fn, a[0]]); return Promise.resolve({ created: [{}, {}], reply: '' }); };
                  b.click(); await w(30); window.__fakeRec.onresult({ results: [[{ transcript: 'call Bo and wash the car' }]] }); b.click(); await window.__settle(200);
                  window.fwAiRun = old;
                  if (sent.length !== 1 || sent[0][0] !== 'aiCommand' || sent[0][1].text !== 'call Bo and wash the car' || !/^\d{4}-\d{2}-\d{2}$/.test(sent[0][1].day)) return 'ramble not sent to the AI: ' + JSON.stringify(sent);
                  if (Object.values(window.__cal.ev).some(x => x.title === 'call Bo and wash the car')) return 'ramble also saved as one task';
                  // 12/18: Chrome's "network" (Google speech unreachable) with nothing heard → no save, not left listening, a real hint (offline speech / other browser), not the bare code.
                  const n0 = Object.keys(window.__cal.ev).length; document.querySelector('#calPanel [data-fad-in]').value = 'pre';
                  b.click(); await w(30); window.__fakeRec.onerror({ error: 'network' }); window.__fakeRec.onend(); await w(50);
                  if (b.classList.contains('cp-micon')) return 'network: still listening';
                  if (Object.keys(window.__cal.ev).length !== n0) return 'network: saved the box text';
                  const fl = [...document.querySelectorAll('body *')].map(x => x.childElementCount ? '' : x.textContent).join('|');
                  if (/Couldn’t listen \(network\)/.test(fl)) return 'network: bare error code shown';
                  if (!/Google speech/.test(fl)) return 'network: no hint shown';
                  document.querySelector('#calPanel [data-fad-in]').value = ''; try { localStorage.removeItem('fw.micLocal'); } catch (e) {}
                  return ''; });
                if (mr) errs.push('quick add mic: ' + mr);
              }
              await pg.evaluate(() => window.fwCalendar.api().today());
            }
            { // Tomorrow row (12/15; 12/17 = [Send n →][Tomorrow ▾] on the left, the chip picks the day): Send n → moves today's open all-day tasks there, groups + order kept, 10 s Undo
              const tr = await pg.evaluate(async () => {
                const bad = [], S = window.__cal.ev, L = luxon.DateTime, Z = 'America/Los_Angeles', t0 = L.now().setZone(Z).toISODate(), t1 = L.fromISO(t0).plus({ days: 1 }).toISODate(), t2 = L.fromISO(t0).plus({ days: 2 }).toISODate(), api = window.fwCalendar.api();
                api.gotoDate(t1); await window.__settle(700); api.today(); await window.__settle(900);
                const keep = JSON.parse(JSON.stringify(S)), bk = Object.keys(S);
                bk.forEach(k => { const e = S[k]; if (e.allDay && (e.start === t0 || e.start === t1)) delete S[k]; });
                const mk = (id, title, day, o) => { const ms = L.fromISO(day, { zone: Z }).toMillis(); S[id] = Object.assign({ eventId: id, id: id + '|' + ms, startMs: ms, title, allDay: true, start: day, end: day === t0 ? t1 : t2, color: '#f6bf26', colorId: '5', urg: '2', cal: 'Main', calId: 'main', editable: true, ord: 1000 }, o); };
                mk('tm-u2', 'TM un two', t0, { ord: 2000 }); mk('tm-o2', 'TM ord two', t0, { ord: -5000 }); mk('tm-o1', 'TM ord one', t0, { ord: -9000 }); mk('tm-u1', 'TM un one', t0, { ord: 1500 });
                mk('tm-k', 'TM kid', t0, { ord: 1600, par: 'tm-o1' }); mk('tm-d', 'TM done', t0, { done: true, colorId: '8' }); mk('tm-x', 'TM already there', t1, { ord: -1e13 + 1000 }); mk('tm-r', 'TM repeat', t0, { recurring: true });
                window.fwCalendar.refresh(); await window.__settle(1500);
                const box = () => document.querySelector('#calPanel .cp-fad'), rows = () => { let g = ''; return [...box().querySelectorAll('[data-fa-og],[data-fa-ug],[data-fad-done],.cp-fai')].map(n => n.matches('[data-fa-og]') ? (g = 'O', '') : n.matches('[data-fa-ug]') ? (g = 'U', '') : n.matches('[data-fad-done]') ? (g = 'D', '') : /^TM /.test(n.querySelector('.cp-ev-t').textContent) ? g + n.dataset.faD + ' ' + n.querySelector('.cp-ev-t').textContent.slice(3) : '').filter(Boolean).join(', '); };
                const r0 = rows(), snd = () => box().querySelector('[data-fad-send]'), tmb = () => box().querySelector('[data-fad-to]'), pick = v => { const i = tmb().querySelector('input'); i.value = v; i.dispatchEvent(new Event('change', { bubbles: true })); };
                if (!/^O0 ord one, O1 kid, O0 ord two, U0 (repeat, U0 )?un one/.test(r0)) bad.push('setup: ' + r0);
                if (!snd() || !tmb()) return 'no buttons: ' + box().textContent.slice(-80);
                if (!/Send 5/.test(snd().textContent)) bad.push('count: ' + snd().textContent);
                const fr = box().getBoundingClientRect(), br = tmb().getBoundingClientRect(), sr = snd().getBoundingClientRect(); if (br.right > fr.right + 1 || br.bottom > fr.bottom + 1 || sr.left < fr.left - 1 || sr.right > br.left + 1) bad.push('buttons outside the box / overlapping'); if (br.left - sr.right > 16 || sr.left - fr.left > 24) bad.push('day chip not beside Send on the left: ' + [fr.left, sr.left, sr.right, br.left].map(Math.round)); if (!/^Tomorrow/.test(tmb().textContent)) bad.push('chip default: ' + tmb().textContent);
                snd().click(); await window.__settle(300);
                if (/ord one|un one|kid/.test(rows())) bad.push('still on today: ' + rows()); if (!snd() || !tmb() || /\d/.test(snd().textContent) || !snd().hasAttribute('aria-disabled')) bad.push('after the send the pair should stay, Send dimmed: ' + (snd() ? snd().outerHTML.slice(0, 120) : 'gone')); if (!/done/.test(rows()) || !/repeat/.test(rows())) bad.push('done / repeating left today: ' + rows());
                window.fwUndo.undo(); await window.__settle(400); if (rows() !== r0) bad.push('Undo: ' + rows()); if (S['tm-o1'].start !== t0) bad.push('Undo: saved anyway');
                pick(t2); await window.__settle(200); { const w = L.fromISO(t2, { zone: Z }).toFormat('ccc M/d'); if (tmb().textContent.indexOf(w) !== 0 || snd().title.indexOf(w) < 0) bad.push('picked day: ' + tmb().textContent + ' / ' + snd().title); }
                pick(t1); await window.__settle(200); if (!/^Tomorrow/.test(tmb().textContent)) bad.push('back to tomorrow: ' + tmb().textContent);
                snd().click(); await window.__settle(200); api.gotoDate(t1); await window.__settle(900);
                const want = 'O0 already there, O0 ord one, O1 kid, O0 ord two, U0 un one, U0 un two', ids = ['tm-o1', 'tm-o2', 'tm-u1', 'tm-u2', 'tm-k'];
                if (L.fromJSDate(api.getDate()).setZone(Z).toISODate() !== t1 && api.getDate().toISOString().slice(0, 10) !== t1) bad.push('Tomorrow opened ' + api.getDate().toISOString()); if (!tmb() || !/^Mon|^Tue|^Wed|^Thu|^Fri|^Sat|^Sun/.test(tmb().textContent) || tmb().textContent.indexOf(L.fromISO(t2, { zone: Z }).toFormat('ccc M/d')) !== 0) bad.push('chip on tomorrow should default to the day after: ' + (tmb() ? tmb().textContent : 'gone'));
                if (rows() !== want) bad.push('tomorrow before the save: ' + rows());
                window.fwUndo.flush(); await window.__settle(2500);
                if (rows() !== want) bad.push('tomorrow after the save: ' + rows());
                if (ids.some(k => !S[k] || S[k].start !== t1) || S['tm-k'].par !== 'tm-o1') bad.push('not saved: ' + JSON.stringify(ids.map(k => S[k] && S[k].start)));
                api.today(); await window.__settle(900); if (/ord|un |kid/.test(rows())) bad.push('back on today: ' + rows());
                { // 12/24: a past day sends to the day after it (Wed → Thu), not to tomorrow
                  const tm1 = L.fromISO(t0).minus({ days: 1 }).toISODate(), ms = L.fromISO(tm1, { zone: Z }).toMillis();
                  S['tm-y'] = { eventId: 'tm-y', id: 'tm-y|' + ms, startMs: ms, title: 'TM yesterday', allDay: true, start: tm1, end: t0, color: '#f6bf26', colorId: '5', urg: '2', cal: 'Main', calId: 'main', editable: true, ord: 1000 };
                  window.fwCalendar.refresh(); await window.__settle(1200); api.gotoDate(tm1); await window.__settle(900);
                  const w = L.fromISO(t0, { zone: Z }).toFormat('ccc M/d');
                  if (!tmb() || tmb().textContent.indexOf(w) !== 0) bad.push('past day chip should say ' + w + ': ' + (tmb() ? tmb().textContent : 'gone'));
                  else if (!snd() || !/Send \d/.test(snd().textContent)) bad.push('past day Send: ' + (snd() ? snd().textContent : 'gone'));
                  else { snd().click(); await window.__settle(300); window.fwUndo.flush(); await window.__settle(2500); if (S['tm-y'].start !== t0) bad.push('past day send saved to ' + S['tm-y'].start); }
                  api.today(); await window.__settle(600);
                }
                Object.keys(S).forEach(k => delete S[k]); Object.assign(S, keep); window.fwCalendar.refresh(); await window.__settle(1200); return bad.join(' · '); });
              if (tr) errs.push('tomorrow row: ' + tr);
            }
            await pg.evaluate(() => { if (window.__calSrvOrig) window.__calSrv = window.__calSrvOrig; });
          }
          // Half / half, and the line between drags (2026-11-14, Julius).
          {
            const g = await pg.evaluate(() => { localStorage.removeItem('fw.calFullLw'); const p = document.getElementById('calPanel'); p.style.removeProperty('--fl-w');
              const b = p.querySelector('.cp-body').getBoundingClientRect(), f = p.querySelector('.cp-fad').getBoundingClientRect(), gr = p.querySelector('.cp-flgrip').getBoundingClientRect();
              return { bw: b.width, bl: b.left, fw: f.width, gx: gr.x + gr.width / 2, gy: gr.y + gr.height / 2 }; });
            { const wd = await pg.evaluate(() => { const p = document.getElementById('calPanel'), f = p.querySelector('.cp-fad'), b = p.querySelector('.cp-body.bl-open .cp-bl');
                if (!b || !b.getClientRects().length) return null; const x = f.getBoundingClientRect(), y = b.getBoundingClientRect(); return [x.left, x.width, y.left, y.width, y.top - x.bottom]; });
              if (wd && (Math.abs(wd[0] - wd[2]) > 1 || Math.abs(wd[1] - wd[3]) > 1 || wd[4] > 9)) errs.push('full screen: left boxes not the same width / tight (' + wd.map(Math.round) + ')'); } // 2026-12-02; gap 4 → 8 px 12/9 (Julius)
            if (Math.abs(g.fw + 4 - g.bw / 2) > 6) errs.push('full screen: left column not half (' + Math.round(g.fw) + ' of ' + Math.round(g.bw) + ')');
            // 2026-12-02 (Julius): the line drags again (was fixed half / half 11-15) and is remembered.
            await pg.mouse.move(g.gx, g.gy); await pg.mouse.down(); await pg.mouse.move(g.bl + g.bw * 0.3, g.gy, { steps: 6 }); await pg.mouse.up(); await settle(300);
            const f2 = await pg.evaluate(() => ({ w: document.querySelector('#calPanel .cp-fad').getBoundingClientRect().width, ls: Number(localStorage.getItem('fw.calFullLw')) }));
            if (Math.abs(f2.w + 4 - g.bw * 0.3) > 8) errs.push('full screen: dragging the line to 30 % did not resize (' + Math.round(f2.w) + ' of ' + Math.round(g.bw) + ')');
            if (Math.abs(f2.ls - 0.3) > 0.03) errs.push('full screen: line position not remembered (' + f2.ls + ')');
            await pg.evaluate(() => { localStorage.removeItem('fw.calFullLw'); document.getElementById('calPanel').style.setProperty('--fl-w', '50%'); }); await settle(200);
          }
          // Trackpad = phone (2026-12-03, Julius on his Mac): in 3D, sideways scroll left on day 1 = back to Day; on day 3 = days move.
          if (name === 'desktop') {
            await pg.evaluate(() => window.fwCalendar.api().changeView('timeGrid3')); await settle(500);
            const tc = await pg.evaluate(() => { const cs = [...document.querySelectorAll('#calMount td.fc-timegrid-col[data-date]')].map(c => c.getBoundingClientRect());
              const sc = document.querySelector('#calMount .fc-timegrid-body').getBoundingClientRect();
              return cs.length < 3 ? null : { d1: cs[0].left + 12, d3: cs[2].left + 12, y: Math.max(sc.top + 80, Math.min(sc.bottom - 40, sc.top + 200)), s0: window.fwCalendar.api().view.activeStart.toISOString() }; });
            if (!tc) errs.push('trackpad 3D: no 3 day columns');
            else {
              await pg.waitForTimeout(800); // past the opening coast guard
              const wh = async x => { await pg.mouse.move(x, tc.y); for (let i = 0; i < 4; i++) { await pg.mouse.wheel(-40, 0); await pg.waitForTimeout(20); } await pg.waitForTimeout(900); };
              await wh(tc.d3);
              const t3 = await pg.evaluate(() => [window.fwCalendar.api().view.type, window.fwCalendar.api().view.activeStart.toISOString()]);
              if (t3[0] !== 'timeGrid3') errs.push('trackpad 3D: scroll left on day 3 left 3D (' + t3[0] + ')');
              else if (t3[1] === tc.s0) errs.push('trackpad 3D: scroll left on day 3 did not change the days');
              // One step per gesture (12/8): a long swipe with momentum (30 events, 16 ms apart) moves exactly one day.
              { const a0 = await pg.evaluate(() => window.fwCalendar.api().view.activeStart.getTime());
                await pg.mouse.move(tc.d3, tc.y); for (let i = 0; i < 30; i++) { await pg.mouse.wheel(40, 0); await pg.waitForTimeout(16); } await pg.waitForTimeout(700);
                const a1 = await pg.evaluate(() => window.fwCalendar.api().view.activeStart.getTime()), days = Math.round((a1 - a0) / 864e5);
                if (days !== 1) errs.push('trackpad 3D: one long swipe moved ' + days + ' days (want 1)');
                for (let i = 0; i < 4; i++) { await pg.mouse.wheel(40, 0); await pg.waitForTimeout(20); } await pg.waitForTimeout(700); // a new gesture after a pause = one more
                const a2 = await pg.evaluate(() => window.fwCalendar.api().view.activeStart.getTime());
                if (Math.round((a2 - a1) / 864e5) !== 1) errs.push('trackpad 3D: second gesture after a pause did not move one day'); }
              await wh(tc.d1);
              const t1 = await pg.evaluate(() => [window.fwCalendar.api().view.type, window.fwCalendar.isFull()]);
              if (t1[0] !== 'timeGridDay' || !t1[1]) errs.push('trackpad 3D: scroll left on day 1 did not go back to Day (' + t1 + ')');
            }
            await pg.evaluate(() => { const c = window.fwCalendar.api(); c.changeView('timeGridDay'); c.today(); }); await settle(400);
          }
          // Day ⇄ 3D slide on the left boxes (2026-11-30 night, Julius): slide left on All day = 3D, slide right = back to Day.
          if (name === 'phone') {
            await pg.evaluate(() => window.fwCalendar.api().changeView('timeGridDay')); await pg.waitForTimeout(300);
            const cdp = await pg.context().newCDPSession(pg);
            const T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
            const sw = async (x0, y, dx) => { await T('touchStart', x0, y); for (let i = 1; i <= 8; i++) { await T('touchMove', x0 + dx * i / 8, y); await pg.waitForTimeout(16); } await T('touchEnd'); await pg.waitForTimeout(500); };
            const fr = await pg.evaluate(() => { const r = document.querySelector('#calPanel .cp-fadb, #calPanel .cp-fad').getBoundingClientRect(); return { x: r.left + r.width * 0.75, y: r.top + Math.min(r.height / 2, 60) }; });
            await sw(fr.x, fr.y, -120);
            const v1 = await pg.evaluate(() => window.fwCalendar.api().view.type);
            if (v1 !== 'timeGrid3') errs.push('full 3D: slide left on All day did not open 3D (' + v1 + ')');
            else {
              // 3D = only the 3 days (12/1 22:21): slide right on the 3rd day = days move, still 3D; on day 1 = back to Day.
              const cx = await pg.evaluate(() => { const cs = [...document.querySelectorAll('#calMount td.fc-timegrid-col[data-date]')].map(c => c.getBoundingClientRect());
                const sc = document.querySelector('#calMount .fc-timegrid-body').getBoundingClientRect(); return { d1: cs[0].left + 12, d3: cs[2].left + 12, y: Math.max(sc.top + 80, Math.min(sc.bottom - 40, sc.top + 200)), s0: window.fwCalendar.api().view.activeStart.toISOString() }; });
              await sw(cx.d3, cx.y, 90); await pg.waitForTimeout(300);
              const v3 = await pg.evaluate(() => [window.fwCalendar.api().view.type, window.fwCalendar.api().view.activeStart.toISOString()]);
              if (v3[0] !== 'timeGrid3') errs.push('full 3D: slide right on day 3 left 3D (' + v3[0] + ')');
              else if (v3[1] === cx.s0) errs.push('full 3D: slide right on day 3 did not change the days');
              await sw(cx.d1, cx.y, 90);
              const v2 = await pg.evaluate(() => [window.fwCalendar.api().view.type, window.fwCalendar.isFull()]);
              if (v2[0] !== 'timeGridDay' || !v2[1]) errs.push('full 3D: slide right on day 1 did not go back to Day (' + v2 + ')');
              else { // Day → half view (2026-12-01 20:54, Julius): calendar column at the right edge, not the far left
                const br = await pg.evaluate(() => { const r = document.querySelector('#calPanel .cp-bl').getBoundingClientRect(); return { x: r.left + 40, y: Math.min(r.top + 50, r.bottom - 8) }; }); // below the tab bar (it swipes itself since 12/9)
                await sw(br.x, br.y, 100); await settle(800);
                const half = () => pg.evaluate(() => { const w = document.getElementById('workspace'), c = document.getElementById('calPane');
                  return [window.fwCalendar.isFull(), Math.round(c.getBoundingClientRect().right - w.getBoundingClientRect().right), w.scrollLeft]; });
                const h = await half();
                if (h[0] || Math.abs(h[1]) > 4) errs.push('full 3D: slide right in Day did not land on the half view (full ' + h[0] + ', calendar edge off by ' + h[1] + ', scroll ' + h[2] + ')');
                await pg.evaluate(() => window.fwCalendar.openFull(true)); await settle(600);
                // ✕ / Esc from the full calendar = the same half view.
                await pg.evaluate(() => { document.getElementById('workspace').scrollLeft = 0; }); await pg.keyboard.press('Escape'); await settle(800);
                const he = await half();
                if (he[0] || Math.abs(he[1]) > 4) errs.push('full calendar: Esc did not land on the half view (full ' + he[0] + ', calendar edge off by ' + he[1] + ')');
                // Quick add button (12/1 22:11): from the half view → full calendar with the All day "New task…" box focused.
                const qa = await pg.evaluate(async () => { window.fwCalendar.quickAdd(); await new Promise(r => setTimeout(r, 400));
                  const a = document.activeElement; return [window.fwCalendar.isFull(), !!(a && a.matches && a.matches('[data-fad-in]'))]; });
                if (!qa[0] || !qa[1]) errs.push('quick add: ' + JSON.stringify({ full: qa[0], focused: qa[1] }));
                await pg.evaluate(() => { const a = document.activeElement; if (a && a.blur) a.blur(); });
                await pg.evaluate(() => window.fwCalendar.openFull(true)); await settle(600);
              }
            }
          }
          // Full-screen 3D (2026-11-30 night, Julius): task log on the left with its own draggable width, all-day strip on
          // the 3 days, all 3 days in view, and an all-day event drags to the next day.
          {
            await pg.evaluate(() => { localStorage.removeItem('fw.calFull3Lw'); window.fwCalendar.api().changeView('timeGrid3'); }); await settle(400);
            const g = await pg.evaluate(() => { const p = document.getElementById('calPanel'), b = p.querySelector('.cp-body'), bl = p.querySelector('.cp-bl'), gr = p.querySelector('.cp-flgrip');
              const br = b.getBoundingClientRect(), m = p.querySelector('#calMount').getBoundingClientRect(), cols = [...p.querySelectorAll('#calMount td.fc-timegrid-col[data-date]')].map(c => c.getBoundingClientRect());
              const gv = gr && getComputedStyle(gr).display !== 'none' ? gr.getBoundingClientRect() : null;
              return { on: p.classList.contains('cp-full3') && !p.classList.contains('cp-fullwk'), blOpen: b.classList.contains('bl-open'), bw: br.width, bl: br.left, blw: bl ? bl.getBoundingClientRect().width : 0,
                fad: getComputedStyle(p.querySelector('.cp-fad')).display, strip: !!p.querySelector('#calMount .fc-daygrid-body'), n: cols.length,
                inView: cols.every(c => c.left >= m.left - 1 && c.right <= m.right + 1), gx: gv ? gv.x + gv.width / 2 : 0, gy: gv ? gv.y + gv.height / 2 : 0 }; });
            if (!g.on) errs.push('full 3D: cp-full3 layout not on');
            if (g.fad !== 'none') errs.push('full 3D: All day box still shown in the left column');
            if (!g.strip) errs.push('full 3D: no all-day strip on the 3 days');
            if (g.n !== 3 || !g.inView) errs.push('full 3D: 3 days not all in view (' + g.n + ', ' + g.inView + ')');
            // 3D = only the 3 days (12/1 22:21): no task log / width line, the days start at the body's left edge.
            { const z = await pg.evaluate(() => { const p = document.getElementById('calPanel'), bl = p.querySelector('.cp-bl'), gr = p.querySelector('.cp-flgrip');
                return { bl: bl ? getComputedStyle(bl).display : 'none', gr: gr ? getComputedStyle(gr).display : 'none', ml: p.querySelector('#calMount').getBoundingClientRect().left - p.querySelector('.cp-body').getBoundingClientRect().left }; });
              if (z.bl !== 'none' || z.gr !== 'none') errs.push('full 3D: task log / width line still shown (' + z.bl + ', ' + z.gr + ')');
              if (z.ml > 14) errs.push('full 3D: calendar does not start at the left edge (' + Math.round(z.ml) + ' px in)'); }
            // All-day event → next day in the strip.
            const d = await pg.evaluate(() => { const api = window.fwCalendar.api(), e = api.getEvents().find(x => x.title === 'All-day A' && x.allDay && (x.extendedProps || {}).editable); if (!e) return null;
              api.gotoDate(e.startStr.slice(0, 10)); return { id: e.id, day: e.startStr.slice(0, 10) }; });
            if (!d) errs.push('full 3D: no editable All-day A to drag');
            else {
              await settle(300);
              const pts = await pg.evaluate(day => { const el = [...document.querySelectorAll('#calPanel #calMount .fc-daygrid-event')].find(x => /All-day A/.test(x.textContent) && x.closest('[data-date="' + day + '"]'));
                const days = [...document.querySelectorAll('#calPanel #calMount .fc-daygrid-day[data-date]')]; const i = days.findIndex(x => x.getAttribute('data-date') === day);
                if (!el || i < 0 || !days[i + 1]) return null; const a = el.getBoundingClientRect(), b = days[i + 1].getBoundingClientRect();
                return { x: a.x + Math.min(20, a.width / 2), y: a.y + a.height / 2, tx: b.x + b.width / 2, ty: a.y + a.height / 2, to: days[i + 1].getAttribute('data-date') }; }, d.day);
              if (!pts) errs.push('full 3D: All-day A or the next day not drawn');
              else {
                await pg.mouse.move(pts.x, pts.y); await pg.mouse.down(); await pg.waitForTimeout(80);
                await pg.mouse.move(pts.x + 15, pts.y, { steps: 3 }); await pg.mouse.move(pts.tx, pts.ty, { steps: 10 }); await pg.waitForTimeout(80); await pg.mouse.up();
                const ok = await pg.evaluate(async to => { for (let i = 0; i < 30; i++) { if (window.fwCalendar.api().getEvents().some(x => x.title === 'All-day A' && x.startStr.slice(0, 10) === to)) return true; await new Promise(r => setTimeout(r, 100)); } return false; }, pts.to);
                if (!ok) errs.push('full 3D: dragging All-day A to the next day did not move it');
              }
            }
            // 3D edge flip (12/8, "C"): a timed event held at the right edge flips the days ahead (glow on), the drag carries on
            // and drops past the 3 days first shown; left edge flips back.
            {
              const e0 = await pg.evaluate(async () => { const api = window.fwCalendar.api(), v0 = api.view.currentStart.valueOf();
                const el = [...document.querySelectorAll('#calPanel #calMount .fc-timegrid-event')].find(n => /Dentist/.test(n.textContent) && n.closest('.fc-timegrid-col[data-date]'));
                if (!el) return null; el.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 150));
                const r = el.getBoundingClientRect(), cols = document.querySelector('#calPanel #calMount .fc-timegrid-cols').getBoundingClientRect();
                return { x: r.left + r.width * 0.7, y: r.top + Math.min(14, r.height / 2), day: el.closest('.fc-timegrid-col[data-date]').getAttribute('data-date'), right: cols.right, mid: cols.left + cols.width / 2, v0 }; });
              if (!e0) errs.push('full 3D edge: no Dentist event drawn');
              else {
                const cdp = name === 'phone' ? await pg.context().newCDPSession(pg) : null;
                const T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
                const go = async (x0, y0, x1, y1, n) => { for (let i = 1; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (cdp) { await T('touchMove', x, y); await pg.waitForTimeout(25); } else await pg.mouse.move(x, y); } };
                if (cdp) { await T('touchStart', e0.x, e0.y); await pg.waitForTimeout(900); } else { await pg.mouse.move(e0.x, e0.y); await pg.mouse.down(); await pg.waitForTimeout(80); }
                await go(e0.x, e0.y, e0.x + 15, e0.y + 4, 3); await go(e0.x + 15, e0.y + 4, e0.right - 12, e0.y + 4, 10);
                await settle(150);
                const glow = await pg.evaluate(() => [document.getElementById('calPanel').classList.contains('cp-edgeR'), window.fwEdgeFlip.side(), JSON.stringify(window.fwEdgeFlip.st())]);
                await settle(1100); await go(e0.right - 12, e0.y + 4, e0.right - 10, e0.y + 6, 2);
                const v1 = await pg.evaluate(() => window.fwCalendar.api().view.currentStart.valueOf());
                await go(e0.right - 10, e0.y + 6, e0.mid, e0.y + 6, 8); await pg.waitForTimeout(80);
                if (cdp) await T('touchEnd'); else await pg.mouse.up();
                await settle(300);
                if (!glow[0] || glow[1] !== 1) errs.push('full 3D edge: no right-edge glow while held (' + glow + ')');
                const days = Math.round((v1 - e0.v0) / 864e5);
                if (days < 1) errs.push('full 3D edge: holding at the right edge did not flip the days (' + days + ')');
                const lim = new Date(Date.parse(e0.day + 'T12:00:00Z') + 3 * 864e5).toISOString().slice(0, 10);
                const moved = await pg.evaluate(async a => { for (let i = 0; i < 30; i++) { const e = window.fwCalendar.api().getEvents().find(x => (x.extendedProps || {}).eventId === 'b-' + a[1] && x.startStr.slice(0, 10) >= a[0]); if (e) return e.startStr.slice(0, 10); await new Promise(r => setTimeout(r, 100)); } return ''; }, [lim, e0.day]);
                if (days >= 1 && !moved) errs.push('full 3D edge: drop after the flip did not land past the first 3 days');
                if (await pg.evaluate(() => /cp-edge[LR]/.test(document.getElementById('calPanel').className))) errs.push('full 3D edge: glow left on after the drop');
              }
            }
            // 3D focus (2026-11-30 night): tap = outline in place, others dim, card on the left boxes; closing ends it.
            // D15 (12/8): the edge test's drop saves, and its quiet re-read (4 s later) redraws the events; tapping during
            // that redraw hit a replaced node (CI + local flake). Wait until the re-read has run.
            { const s0 = await pg.evaluate(() => window.__fwSettle || 0); for (let i = 0; i < 30 && (await pg.evaluate(() => window.__fwSettle || 0)) === s0; i++) await settle(200); await settle(300); }
            {
              // D16 cause (2026-12-09): the tap point could sit under the sticky day header (an event scrolled partly under it —
              // depends on the time of day, i.e. the scroll position), so the click hit the header link and left 3D. Pick a
              // point that elementFromPoint says is on the event itself.
              const pickEv = () => pg.evaluate(() => { for (const n of document.querySelectorAll('#calPanel #calMount .fc-timegrid-event')) { const r = n.getBoundingClientRect(); if (r.height <= 14 || r.bottom <= 0 || r.top >= innerHeight) continue;
                  for (const fy of [0.5, 0.3, 0.7, 0.15, 0.85]) { const x = r.left + r.width / 2, y = r.top + r.height * fy, h = document.elementFromPoint(x, y); if (h && h.closest('.fc-event') === n.closest('.fc-event')) return { x, y }; } } return null; });
              const ep = await pickEv();
              if (ep) {
                const fstate = () => pg.evaluate(() => { const p = document.getElementById('calPanel'), d = p.querySelector('.cp-detail'), b = p.querySelector('.cp-body').getBoundingClientRect();
                  return { on: p.classList.contains('cp-focusing'), n: p.querySelectorAll('.fc-event.cp-focused').length, shown: d && !d.hidden, left: d ? d.getBoundingClientRect().left - b.left : -1 }; });
                await pg.mouse.click(ep.x, ep.y); await settle(400);
                let f = await fstate();
                // D16 (12/8): one retry kept as a safety net, counted so a real regression shows (cause fixed 12/9 via pickEv).
                if (!f.on || f.n < 1 || f.shown === false) { await pg.evaluate(() => { const c = document.querySelector('#calPanel [data-cal-detail-close]'); if (c) c.click(); const d = document.querySelector('#calPanel [data-cal-detail]'); if (d) d.hidden = true; }); await settle(1200);
                  const ep2 = await pickEv();
                  if (ep2) { await pg.mouse.click(ep2.x, ep2.y); await settle(400); f = await fstate(); console.log('… 3D focus: needed a second tap (D16)'); } }
                if (!f.on || f.n < 1) errs.push('full 3D: tapping an event did not focus it (' + f.on + ', ' + f.n + ', view ' + await pg.evaluate(() => window.fwCalendar.api().view.type + (document.getElementById('calPanel').classList.contains('cp-full3') ? ' 3D' : '')) + ') hit ' + await pg.evaluate(a => { const e = document.elementFromPoint(a.x, a.y); return e ? e.tagName + '.' + String(e.className).slice(0, 60) + ' in ' + String((e.closest('[class]') || {}).className || '').slice(0, 40) : 'none'; }, ep));
                if (f.shown === false) errs.push('full 3D: focused event card not shown'); // 12/1 22:21: no left boxes in 3D; the card sits by its event
                await pg.evaluate(() => { const c = document.querySelector('#calPanel [data-cal-detail-close]'); if (c) c.click(); }); await settle(300);
                if (await pg.evaluate(() => document.getElementById('calPanel').classList.contains('cp-focusing'))) errs.push('full 3D: focus not cleared when the card closed');
              }
            }
            await pg.evaluate(() => { localStorage.removeItem('fw.calFull3Lw'); window.fwCalendar.api().today(); }); await settle(200);
          }
          await pg.evaluate(() => window.fwCalendar.api().changeView('timeGridWeek')); await settle(200);
          await pg.keyboard.press('Escape'); await settle(1200);
          a = await st();
          if (a.full) errs.push('full screen: Esc did not close it');
          if (!a.docked || a.view !== 'timeGridDay') errs.push('full screen: closing did not go back to the half-screen Day calendar (' + a.view + ')');
          if (!(await pg.evaluate(() => !!document.querySelector('#calPanel #calMount .fc-daygrid-body')))) errs.push('full screen: all-day strip not back after closing');
          await prep(); await slideIn(); a = await st();
          if (!a.full) errs.push('full screen: did not reopen');
          else if (a.view !== 'timeGridWeek') errs.push('full screen: Week view not remembered (' + a.view + ')');
          // Slide back: a swipe in from the left edge (phone) / sideways wheel over the toolbar (computer).
          if (name === 'phone') {
            const cdp = await pg.context().newCDPSession(pg);
            const T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
            await T('touchStart', 8, 300); for (let i = 1; i <= 10; i++) { await T('touchMove', 8 + 15 * i, 300); await pg.waitForTimeout(16); } await T('touchEnd');
          } else {
            await pg.waitForTimeout(800);
            const h = await pg.evaluate(() => { const r = document.querySelector('#calPanel .fc-header-toolbar').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
            await pg.mouse.move(h.x, h.y); for (let i = 0; i < 5; i++) { await pg.mouse.wheel(-60, 0); await pg.waitForTimeout(16); }
          }
          await settle(1200);
          if ((await st()).full) errs.push('full screen: sliding back did not close it');
        }
        await pg.evaluate(() => { localStorage.removeItem('fw.calFullView'); localStorage.removeItem('fw.calFullBl'); window.fwCalendar.close(); document.getElementById('workspace').scrollLeft = 0; }); await settle(900);
      }
      // Docked calendar (2026-11-13, Julius): with the pop-out closed, the same calendar sits in the right column
      // (Day view); Backlog opens as a column left of it and slides the app left (columns) / the left half (phone).
      {
        const dk = await pg.evaluate(async phone => {
          const wait = ms => new Promise(r => setTimeout(r, ms)), out = [];
          window.fwCalendar.close(); await window.__settle(900);
          if (window.fwCeRedraw) window.fwCeRedraw(); await window.__settle(600);
          const panel = document.getElementById('calPanel');
          if (!panel.closest('#calPane .ce-dock')) return ['calendar not docked in the right column: ' + (panel.parentElement && (panel.parentElement.id || panel.parentElement.className))];
          if (!panel.classList.contains('cp-docked')) out.push('no docked look');
          if (window.fwCalendar.api().view.type !== 'timeGridDay') out.push('docked view is not Day: ' + window.fwCalendar.api().view.type);
          if (document.querySelector('#centerCalendarList .ce-day')) out.push('old mini timeline still drawn');
          const ws = document.getElementById('workspace'), single = ws.classList.contains('view-single') || (phone && !ws.classList.contains('ws-halves')); // half view (phone too): own half column (2026-11-13)
          const btn = panel.querySelector('.fc-cpBacklog-button') || panel.querySelector('[data-bl-toggle]');
          btn.click(); await window.__settle(400);
          const bl = document.querySelector('[data-cal-bl]');
          if (!single) {
            if (!bl.closest('#blCol')) out.push('backlog not in its own column');
            const bc = document.getElementById('blCol').getBoundingClientRect(), cp = document.getElementById('calPane').getBoundingClientRect();
            if (bc.width < 100) out.push('backlog column too narrow: ' + bc.width);
            if (ws.classList.contains('ws-halves') && Math.abs(bc.width - cp.width) > 3) out.push('half view: backlog is not a half-screen column: ' + bc.width + ' vs ' + cp.width);
            if (Math.abs(bc.right - cp.left) > 3) out.push('backlog not just left of the calendar');
            { const f = ws.getBoundingClientRect(), edge = f.right - (parseFloat(getComputedStyle(ws).borderRightWidth) || 0); // workspace shell: frame's inner edge
              if (Math.abs(cp.right - edge) > 3) out.push('calendar column not at the right edge: ' + cp.right + ' / ' + edge); }
            if (ws.scrollLeft < 50) out.push('app did not slide left: ' + ws.scrollLeft);
          } else if (!bl.closest('#calBlLeft') || !document.body.classList.contains('bl-left')) out.push('phone backlog not on the left');
          // Close: everything slides back.
          (panel.querySelector('.fc-cpBacklog-button') || bl.querySelector('[data-bl-close]') || panel.querySelector('[data-bl-toggle]')).click(); await window.__settle(400);
          if (document.body.classList.contains('bl-push') || document.body.classList.contains('bl-left')) out.push('backlog did not close');
          if (!single && ws.scrollLeft > 2) out.push('app did not slide back: ' + ws.scrollLeft);
          // Pop-out takes it back and closing re-docks.
          window.fwCalendar.open(); await window.__settle(350);
          if (panel.closest('#calPane')) out.push('pop-out still inside the column');
          window.fwCalendar.close(); await window.__settle(900);
          if (!panel.closest('#calPane')) out.push('did not go back into the column');
          // ⚙ Day calendar off → on brings the docked calendar back (2026-11-13: Julius couldn't get it back).
          for (let k = 0; k < 2; k++) {
            document.querySelector('[data-ce-opt]').click(); await window.__settle(100);
            document.querySelector('[data-ce-optbox] input[data-ce-day]').click(); await window.__settle(300);
            document.querySelector('[data-ce-opt-done]')?.click(); await window.__settle(300);
          }
          // 📅 Show calendar in list mode brings it back too; one ⚙ (the calendar's own ⚙ is hidden, its picker is in the top ⚙).
          document.querySelector('[data-ce-opt]').click(); await window.__settle(100);
          document.querySelector('[data-ce-optbox] input[data-ce-day]').click(); await window.__settle(300);
          document.querySelector('[data-ce-showcal]').click(); await window.__settle(400);
          if (!panel.closest('#calPane .ce-dock')) out.push('📅 Show calendar did not bring it back');
          const ownGear = panel.querySelector('.fc-cpCals-button'); if (ownGear && ownGear.offsetWidth) out.push("calendar's own ⚙ still shows");
          document.querySelector('[data-ce-opt]').click(); await window.__settle(150);
          // Calendar list (colored checkboxes) only inside the ⚙ box; no "hide calendars" duplicate (2026-11-13 evening).
          // Folded until "▸ Calendars" is tapped (2026-11-24, Julius).
          const slot0 = document.querySelector('[data-ce-calslot]');
          if (!slot0 || !slot0.hidden) out.push('⚙ calendars list not folded at first');
          document.querySelector('[data-ce-calsfold]')?.click(); await window.__settle(150);
          const slot = document.querySelector('[data-ce-calslot]');
          if (!slot || slot.hidden || !slot.querySelector('.cp-cbody')) out.push('⚙ box has no calendar list');
          if (document.querySelector('[data-ce-hcal]')) out.push('old hide-calendars list still in ⚙');
          document.querySelector('[data-ce-opt-done]')?.click(); await window.__settle(300);
          if (!panel.querySelector('[data-cal-cals] .cp-cbody')) out.push('calendar list did not go back to the calendar when ⚙ closed');
          // One header row while docked: ◉ · date · 🔍 · ⚙ · BL · ↻ on the search line, calendar toolbar hidden.
          const hd = document.querySelector('#centerDownScroll .ce-head');
          const vis = sel => { const el = hd.querySelector(sel); return el && el.offsetWidth > 0 && el; };
          if (!vis('[data-ce-today]') || !vis('[data-ce-bl]') || !vis('[data-cal-refresh]') || vis('[data-ce-search]') || !vis('[data-ce-opt]')) out.push('search line: needs ◉ / BL / ↻ / ⚙, no search box (2026-11-24)');
          if (hd.querySelector('[data-ce-bln]').offsetWidth) out.push('BL shows a count');
          if (!/\d/.test(hd.querySelector('[data-ce-title]').textContent)) out.push('no date on the search line');
          const tops = ['[data-ce-today]', '[data-ce-opt]', '[data-ce-bl]'].map(x => Math.round(hd.querySelector(x).getBoundingClientRect().top));
          if (Math.max(...tops) - Math.min(...tops) > 4) out.push('header not on one row: ' + tops);
          const ftb = panel.querySelector('.fc-header-toolbar'); if (ftb && ftb.offsetHeight) out.push('calendar toolbar row still shows');
          vis('[data-ce-bl]').click(); await window.__settle(300);
          if (!document.body.classList.contains('bl-push') && !document.body.classList.contains('bl-left')) out.push('BL on the search line did not open the backlog');
          vis('[data-ce-bl]').click(); await window.__settle(300);
          if (!panel.closest('#calPane .ce-dock') || panel.offsetHeight < 100) out.push('⚙ Day calendar off → on: calendar did not come back (' + (panel.parentElement && (panel.parentElement.id || panel.parentElement.className)) + ', h ' + panel.offsetHeight + ')');
          return out;
        }, name === 'phone');
        errs.push(...dk.map(x => 'docked calendar: ' + x));
      }

      // Links in text (2026-12-27, docs/notes "Clickable links"): an address in an event title opens on a tap; an event
      // that is only an address opens its card, with the link in it; the card's title box shows ↗ while typing.
      { await pg.evaluate(async () => { window.__opened = []; window.__click0 = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function(){ window.__opened.push(this.href); };
          document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true}));
          const d = luxon.DateTime.now().setZone('America/Los_Angeles').plus({days: 5}).toISODate(), mk = (id, t, h) => __calSrv('calPanelCreateEvent', [{opId: id, title: t, allDay: false, start: d + 'T' + h + ':00', end: d + 'T' + (+h + 2) + ':00'}]);
          mk('lk-1', 'Call bank.com/help now', '10'); mk('lk-2', 'https://only.example.com/a', '13');
          const a = window.fwCalendar.api(); a.changeView('timeGridDay'); a.gotoDate(d); await window.__settle(600); window.fwCalendar.refresh(); await window.__settle(900); a.scrollToTime('09:30'); });
        await settle(1500);
        const ev = async words => pg.evaluate(words => { const e = [...document.querySelectorAll('#calPanel .fc-timegrid-event')].find(x => x.textContent.includes(words)); if (!e) return null;
          const w = document.createTreeWalker(e, 4); for (let n; (n = w.nextNode());) { const i = n.data.indexOf(words); if (i < 0) continue; const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + words.length); const b = r.getClientRects()[0]; return {x: b.x + b.width / 2, y: b.y + b.height / 2}; } return null; }, words);
        const press = async p => { if (view.hasTouch) await pg.touchscreen.tap(p.x, p.y); else await pg.mouse.click(p.x, p.y); await settle(900); };
        const opened = () => pg.evaluate(() => window.__opened.splice(0).join(' ')), card = () => pg.evaluate(() => { const t = document.querySelector('#calPanel .cp-etin, .cp-etin'); return t && t.offsetParent ? t.value : ''; });
        const shotL = async n => { if (process.env.LKSHOT) await pg.screenshot({ path: process.env.LKSHOT + '-' + n + '-' + name + '.png' }); };
        await shotL('ev');
        let p = await ev('bank.com/help'); if (!p) errs.push('links: event not on screen');
        else { await press(p); const o = await opened(), c = await card(); if (o !== 'https://bank.com/help') errs.push('links: address in an event did not open: ' + o); if (c) errs.push('links: the event card opened too'); }
        p = await ev('only.example'); if (!p) errs.push('links: address-only event not on screen');
        else { await press(p); const o = await opened(), c = await card(); if (o || !/only\.example/.test(c)) errs.push('links: address-only event should open its card: ' + o + ' / ' + c);
          await shotL('card');
          const href = await pg.evaluate(() => (document.querySelector('.cp-tlink a') || {}).href); if (href !== 'https://only.example.com/a') errs.push('links: no link row in the event card');
          await pg.evaluate(() => document.querySelector('.cp-etin').focus()); await settle(200);
          const q = await pg.evaluate(() => { const b = document.querySelector('.fw-lk-pill button'); if (!b) return null; const r = b.getBoundingClientRect(); return {x: r.x + 10, y: r.y + r.height / 2}; });
          if (!q) errs.push('links: no ↗ button at the title box'); else { await press(q); if (await opened() !== 'https://only.example.com/a' || !(await card())) errs.push('links: ↗ button dead or it closed the card'); } }
        await pg.evaluate(() => { HTMLAnchorElement.prototype.click = window.__click0; const x = document.querySelector('[data-cal-detail-close]'); if (x) x.click(); const a = window.fwCalendar.api(); a.today(); }); await settle(400); }

      if (shot > 0) { await pg.evaluate(() => document.querySelector('#toolbar [data-cal-open]').click()); await settle(900); await pg.screenshot({ path: process.argv[shot + 1].replace(/(\.png)?$/, '-calendar-' + name + '.png') }); }
      if (errs.length) { fails += errs.length; console.error('✗ calendar ' + name + ':\n  ' + errs.join('\n  ')); }
      else console.log('✓ calendar ' + name + ': view (1) + create / edit / delete (2) + daily plan, schedule, move, done sync (3a) + drag / resize / plan drops (3b)');
      H.settleLog && H.settleLog();
      await ctx.close();
    }
  }
}
return fails;
}
