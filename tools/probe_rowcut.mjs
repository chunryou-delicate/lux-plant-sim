/* tools/probe_rowcut.mjs — core 12-26 f3 : [식물] 탭 줄 단추의 글이 잘리나 · 누르는 자리가 44px 인가 · 줄이 옆으로 넘치나
   시루(다섯 꼴 + 씨앗 없음 · 오는 중) · 무순 재배판 · 몬스테라(이름 긴 그루 포함) · 빈 화분 · 삽수 줄. 저장 판은 읽기만(줄 꼴은 켠 뒤 메모리에서 세운다)
   12-26 f4 — 삽수 줄도 센다 · SAVE=파일 이면 그 저장을 켠 그대로만 잰다(줄 꼴은 안 세운다)
   WS=320,360,390 · PAGES=game.html[,_game_before.html](앞의 것이 재는 판 · 나머지는 견줌만 하고 빨강에 안 센다) · OUT · BYEOT_URL · SAVES */
import fs from 'node:fs';
const { launch, sleep } = await import('./test_cdp.mjs');
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9479', OUT = process.env.OUT || null, DIR = process.env.SAVES || 'C:/Users/pc/byeot-core-keep';
const WS = (process.env.WS || '320,360,390').split(',').map(Number), PAGES = (process.env.PAGES || 'game.html').split(',');
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const exc = [];
const o = JSON.parse(fs.readFileSync(process.env.SAVE || `${DIR}/runs/pace/normal_d25_390.json`, 'utf8'));
/* 줄 꼴 세우기 — 셈은 코어(cropPotList)가 그대로 한다. 여기서는 칸만 채운다 */
const STAGE = seeds => `(()=>{ const S=window.__S(), fp=S.firstPlay, b=fp.beansprout, d=S.day, base=JSON.parse(JSON.stringify(b.pots[0]));
  /* 자리는 방이 아는 칸에서 — 이름과 좌표가 어긋나면 조도 엔진이 던져 그리기가 통째로 멎는다(그러면 옛 줄이 그대로 남아 «초록»처럼 보인다) */
  const sl=(window.__rv.slots()||[]).filter(s=>s&&s.pos), at=(id,x)=>{ const s=sl.find(q=>q.slotId===x); return s?{ slotId:x, at:{ x:s.pos.x,y:s.pos.y,z:s.pos.z,rotY:0,onUid:x.split(':')[0],occIdx:null } }:{ slotId:'free:'+id, at:{ x:0.5,y:0,z:0.5,rotY:0,onUid:null,occIdx:null } }; };
  const mk=(id,x,o)=>({ ...JSON.parse(JSON.stringify(base)), id, ...at(id,x), sown:true, harvested:false, startedOnDay:d-2, ageDays:2, dliHist:[0.1,0.1], ...o });
  const set=(p,hd,slots)=>[ mk(p+'1',slots[0],{ageDays:hd,startedOnDay:d-hd}), mk(p+'2',slots[1],{startedOnDay:null,ageDays:0,dliHist:[],idleSinceDay:d-3}), mk(p+'3',slots[2],{harvested:true,ageDays:hd,quality:'crisp_white'}), mk(p+'4',slots[3],{sown:false,startedOnDay:null,ageDays:0,dliHist:[]}), mk(p+'5',slots[4],{}) ];
  b.pots=set('q_b',b.harvestDays||5,'banjiha-etagere:6,banjiha-dresser:1,free:q_b3,banjiha-sill:1,free:q_b5'.split(','));
  const m={ ...JSON.parse(JSON.stringify(b)), kind:'musun', harvestDays:7 }; m.pots=set('q_m',7,'banjiha-etagere:7,free:q_m2,banjiha-dresser:0,free:q_m4,free:q_m5'.split(',')); for(const p of m.pots) p.quality=null; fp.crops=[m];
  const st=S.shop.stock; st.bean_seed=${seeds}; st.radish_seed=${seeds}; if(!${seeds}) S.shop.orders=[...(S.shop.orders||[]),{ orderId:'q_o', itemId:'radish_seed', qty:1, totalWon:500, orderedOnDay:d, arrivesOnDay:d+2 }];
  const p0=S.pots[0]; if(p0) p0.wateredOnDay=d-30; if(S.pots.length<2&&p0) S.pots.push({ ...JSON.parse(JSON.stringify(p0)), id:'q_pot2', nick:'초록이네집', ...at('q_pot2',''), wateredOnDay:d });
  S.emptyPots=[{ id:'q_e1', itemId:'pot', ...at('q_e1','banjiha-etagere:3') }];
  const L=[], w=console.warn; console.warn=(...a)=>L.push(a.map(x=>(x&&x.message)||String(x)).join(' ')); try { window.__redraw(); } finally { console.warn=w; } return L; })()`;
const WANT = { '씨앗 있음': ['🌱 심기', '💧 물 주기', '🥣 거두기', '🌱 다시 심기', '📍 자리', '🔍 확대', '📋 자세히'], '씨앗 없음': ['🛒 씨앗 주문', '🌱 씨앗 오는 중', '💧 물 주기', '🥣 거두기'] };
/* 단추 하나하나 — 글이 칸에 다 드나(글자 상자를 직접 잰다) · 위아래로 실제로 눌리는 높이 · 줄 밖으로 나가나 */
const MEAS = `(()=>{ const page=document.getElementById('pagePlants'), out=[]; const R=[...page.querySelectorAll('.siru,.siruRow,.cutRow')].filter(r=>r.offsetParent);
  for(const r of R){ r.scrollIntoView({block:'center'}); const q=r.getBoundingClientRect(), nm=(r.querySelector('.siruhead b,.nm')||r).firstChild, name=(r.querySelector('.siruhead b')||{}).textContent||(nm&&nm.textContent)||'';
    const B=[...r.querySelectorAll('button')].map(b=>{ const c=b.getBoundingClientRect(), g=document.createRange(); g.selectNodeContents(b); const t=g.getBoundingClientRect(), s=getComputedStyle(b); const x=c.left+c.width/2; let up=0,dn=0; const hit=y=>{ const e=document.elementFromPoint(x,y); return e===b||b.contains(e); };
      while(up<20&&hit(c.top-up-0.5)) up++; while(dn<20&&hit(c.bottom+dn+0.5)) dn++;
      return { ko:b.textContent.trim(), w:Math.round(c.width*10)/10, text:Math.round(t.width*10)/10, h:Math.round(c.height), 눌림:Math.round(c.height)+up+dn, 글꼴:parseFloat(s.fontSize), 잘림:t.right>c.right-1||t.left<c.left+1||b.scrollWidth>b.clientWidth+1, 밖:c.right>q.right+0.5||c.left<q.left-0.5 }; });
    const over=[...r.querySelectorAll('*')].some(e=>{ if(e.closest('.cells')) return false; const c=e.getBoundingClientRect(); return c.width&&(c.right>q.right+0.5||c.left<q.left-0.5); });
    const head=r.querySelector('.siruhead'); out.push({ 꼴:r.className, 이름:name.trim().slice(0,14), 줄높이:Math.round(q.height), 넘침:over||r.scrollWidth>r.clientWidth+1, 머리줄:head?Math.round(head.getBoundingClientRect().height):null, B }); }
  const sh=document.getElementById('sheet'); return { rows:out, 창넘침:sh.scrollWidth>sh.clientWidth+1, 폭:document.documentElement.scrollWidth>innerWidth+1 }; })()`;
const COVER = `(()=>{ const b=document.querySelector('#siruList button'); if(!b) return '단추 없음'; b.scrollIntoView({block:'center'}); const c=b.getBoundingClientRect(), e=document.elementFromPoint(c.left+c.width/2,c.top+c.height/2); return e===b||b.contains(e)?null:(e?(e.id||e.className||e.tagName):'없음'); })()`;
for (const W of WS) { const page = await launch({ width: W, height: 800, dpr: 2, mobile: true });
  page.on((m, p) => { if (m === 'Runtime.exceptionThrown') exc.push(String((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text).split('\n')[0]); });
  await page.send('Runtime.enable');
  const J = async js => JSON.parse(await page.eval(`JSON.stringify((${js}) ?? null)`));
  for (const pg of PAGES) { const mine = pg === PAGES[0], tag = pg.replace(/\W/g, ''); o.savedAtMs = Date.now();
    await page.goto(`${BASE}/data/balance/homes.json`); await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(JSON.stringify(o))}); localStorage.setItem('byeot.guide.seen','1'); return 1; })()`);
    await page.goto(`${BASE}/${pg}`); await page.waitFor('window.__byeotBooted === true && !!window.__rv', 240000, 200); await sleep(2500);
    for (const st of process.env.SAVE ? ['그대로'] : ['그대로', '씨앗 있음', '씨앗 없음']) { let L = []; if (st !== '그대로') L = await J(STAGE(st === '씨앗 있음' ? 9 : 0));
      await J(`(()=>{ window.__byeotSheet.open('plants'); return 1; })()`); await sleep(900);
      /* 켠 직후에는 덮개 · 울타리가 한동안 누름을 삼킨다 — 단추 한가운데가 진짜 눌릴 때까지 기다리고, 끝내 안 눌리면 무엇이 덮었나를 적고 빨강 */
      let cov = null; for (let i = 0; i < 40; i++) { cov = await J(COVER); if (!cov) break; await sleep(250); } if (cov) { if (mine) bad++; console.log(`${mine ? 'FAIL' : '  앞'}  ${W} ${pg} · ${st} — 단추를 무엇이 덮고 있다`, cov); }
      const r = await J(MEAS);
      const all = r.rows.flatMap(x => x.B.map(b => ({ 줄: x.이름, 꼴: x.꼴, ...b }))), list = all, cutR = all.filter(b => /cutRow/.test(b.꼴));
      /* 세운 꼴이 진짜 그려졌나 — 안 서면 초록이 아니다 */
      const miss = (WANT[st] || []).filter(k => !list.some(b => b.ko === k)), nS = r.rows.filter(x => /^siru( |$)/.test(x.꼴)).length; if (st !== '그대로' && (miss.length || nS !== 10 || L.length)) { bad++; console.log(`FAIL  ${W} ${pg} · ${st} — 줄 꼴이 안 섰다`, JSON.stringify({ 없는단추: miss, 시루줄: nS, 말: L.map(x => x.slice(0, 160)) })); }
      const cut = list.filter(b => b.잘림), low = list.filter(b => b.눌림 < 44), out = list.filter(b => b.밖), small = list.filter(b => b.글꼴 < 11.5), ov = r.rows.filter(x => x.넘침);
      const good = !cut.length && !low.length && !out.length && !small.length && !ov.length && !r.창넘침 && !r.폭 && list.length > 0; if (mine && !good) bad++;
      console.log(`${good ? '  OK' : mine ? 'FAIL' : '  앞'}  ${W} ${pg} · ${st} — 단추 ${list.length} · 글 잘림 ${cut.length} · 눌림 44 아래 ${low.length} · 줄 밖 ${out.length} · 11.5px 아래 ${small.length} · 넘친 줄 ${ov.length}${r.창넘침 || r.폭 ? ' · 창이 옆으로 넘침' : ''}`);
      if (cut.length) console.log('        잘림', cut.map(b => `${b.줄} «${b.ko}» 칸 ${b.w} 글 ${b.text}`).join(' | '));
      if (low.length) console.log('        낮음', [...new Set(low.map(b => `${b.꼴.split(' ')[0]} ${b.ko} ${b.h}/${b.눌림}`))].join(' | '));
      if (ov.length) console.log('        넘침', ov.map(x => x.이름).join(' | '));
      console.log('        줄 높이', r.rows.filter(x => !/cutRow/.test(x.꼴)).map(x => `${x.이름} ${x.줄높이}${x.머리줄 > 20 ? '(이름 두 줄)' : ''}`).join(' · '));
      if (cutR.length) console.log('        삽수 줄', cutR.length, JSON.stringify([...new Set(cutR.map(b => `${b.ko} ${b.h}/${b.눌림}${b.잘림 ? ' 잘림' : ''}`))]));
      /* 사진 — 두 판을 같은 자리에서(손가락 안내는 둘 다 가리고, 안내가 창을 굴리면 다시) · 뒤 둘은 목록의 아래쪽(무순) */
      if (OUT) for (const [k, sel, blk] of [['siru', '#siruBox', 'start'], ['musun', '#siruList .siru:last-child', 'end'], ['plant', '#plantBox', 'start'], ['cut', '#cutBox', 'start']]) { for (let n = 0; n < 6; n++) {
        const y = await J(`(()=>{ if(!document.getElementById('qNoHint')){ const s=document.createElement('style'); s.id='qNoHint'; s.textContent='#hint,#hintSpot{visibility:hidden!important}'; document.head.appendChild(s); } const e=document.querySelector('${sel}'); e.scrollIntoView({block:'${blk}'}); return e.getBoundingClientRect().top; })()`);
        await sleep(120); await page.shot(`${OUT}/${W}_${tag}_${['그대로', '씨앗 있음', '씨앗 없음'].indexOf(st)}_${k}.png`); if (Math.abs(y - await J(`document.querySelector('${sel}').getBoundingClientRect().top`)) < 2) break; } } } }
  await page.close(); }
console.log(`${exc.length ? 'FAIL' : '  OK'}  처리 안 된 예외 ${exc.length}`, exc.slice(0, 3)); if (exc.length) bad++;
console.log(`probe_rowcut: ${bad ? '빨강 ' + bad : '다 초록'}`); process.exit(bad ? 1 : 0);
