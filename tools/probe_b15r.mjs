/* probe_b15.mjs — core 12-23(총괄 «b15 후보» · 비판 11판 MINOR m4~m14) 고정 복사본에서만 · 세이브 읽기만 · 진짜 마우스
   ONLY=m11,m14,m12,m8,m9,m10,m4,m5,m13,rail,m6,m7 (비우면 전부) · W H · OUT(사진 폴더)
   판마다 새로 켠다(localStorage · IndexedDB 비움) · 빨강 = 비판이 본 고장이 그대로 남음 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9479', OUT = process.env.OUT || null;
const W = Number(process.env.W || 390), H = Number(process.env.H || 844);
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const KW = 'C:/Users/pc/byeot-core-keep/runs';
const SV = { d0: `${KW}/f2r1/old/8b2c_banjiha.json`, d7: `${KW}/pace/normal_d7_390.json`, d14: `${KW}/pace/normal_d14_390.json`, d25: `${KW}/pace/normal_d25_390.json`, d5: `${KW}/dogamui/d5f_390.json` };
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const res = [];
const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d !== '' ? '  → ' + d : ''}`); if (!c) bad++; res.push([!!c, m]); return c; };
const exc = [];
const page = await launch({ width: W, height: H, dpr: 2 });
page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0]); });
await page.send('Runtime.enable');
const J = async (js) => JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify(await (${js})); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true));
const shot = async (n) => { if (OUT) { await page.shot(`${OUT}/${W}_${n}.png`); console.log(`  사진 ${W}_${n}.png`); } };
const mouse = (type, x, y, buttons) => page.send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', buttons, clickCount: 1 });
const tap = async (x, y, after = 1100) => { await mouse('mouseMoved', x, y, 0); await mouse('mousePressed', x, y, 1); await sleep(70); await mouse('mouseReleased', x, y, 0); await sleep(after); };
const center = (sel) => J(`(()=>{ const e=document.querySelector(${JSON.stringify(sel)}); if(!e) return null; const r=e.getBoundingClientRect(); if(!(r.width>0&&r.height>0)) return null; return { x:r.left+r.width/2, y:r.top+r.height/2 }; })()`);
const tapSel = async (sel, after) => { const c = await center(sel); if (!c) return null; await tap(c.x, c.y, after); return c; };
const dlg = async () => { for (let i = 0; i < 160; i++) { const t = await J(`document.getElementById('stage').classList.contains('talking')`); if (t !== true) break; await J(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`); await sleep(140); } };
const bannerOff = async () => { for (let i = 0; i < 12; i++) { const on = await J(`document.getElementById('event').classList.contains('on')`); if (on !== true) return; await J(`(()=>{ document.getElementById('event').click(); return 1; })()`); await sleep(350); } };
const closers = (noEv) => J(`(()=>{ for (const id of ['guideClose','monthGo','mealGo','coachClose']) { const g=document.getElementById(id); if(g && g.offsetParent) g.click(); } const ev=document.getElementById('evPanel'); if (${!noEv} && ev && ev.classList.contains('on')) { const b=document.getElementById('evB').offsetParent?document.getElementById('evB'):document.getElementById('evA'); b.click(); } return 1; })()`);
const calm = async (keepBanner) => { await dlg(); if (!keepBanner) await bannerOff(); await closers(); await dlg(); };
const st = () => J(`(()=>{ const h=document.getElementById('hint'), d=document.getElementById('hintDim'), sh=document.getElementById('sheet'); const t=document.querySelector('.hintTarget'); return { hint:h.classList.contains('on'), say:(h.querySelector('.say')||{}).textContent||'', tgt:t?(t.id||t.dataset.key||t.className):null, dim:d.classList.contains('on'), sheet:sh.classList.contains('open'), tab:((document.querySelector('#sheet > .sheettabs [aria-selected=true]')||{}).id)||null, day:window.__S().day }; })()`);
let first = true;
const load = async (save, mut, coach) => {
  const o = JSON.parse(fs.readFileSync(save, 'utf8')); if (mut) mut(o.state);
  await page.goto(`${BASE}/data/balance/homes.json`);
  await page.eval(`(async()=>{ await new Promise(r=>{ const q=indexedDB.deleteDatabase('byeot'); q.onsuccess=q.onerror=q.onblocked=()=>r(1); }); localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(JSON.stringify(o))}); localStorage.setItem('byeot.guideSeen','1'); ${coach ? `localStorage.setItem('byeot.coach', ${JSON.stringify(JSON.stringify(coach))});` : ''} return 1; })()`, true);
  await page.goto(`${BASE}/game.html`); await page.waitFor('window.__byeotBooted === true', 300000, 500); await page.waitFor('!!window.__rv', 240000, 500); await sleep(first ? 4500 : 3500); first = false; await calm(); await sleep(900);
};
const nextDay = async (keep) => { const d0 = await J(`window.__S().day`); await J(`(()=>{ const b=document.getElementById('next'); if(b && !b.disabled) b.click(); return 1; })()`); for (let i = 0; i < 60; i++) { await sleep(400); await closers(keep); const d = await J(`window.__S().day`); if (d > d0) break; } if (keep) return J(`window.__S().day`); await sleep(2500); await calm(); await sleep(800); return J(`window.__S().day`); };
const lines = (sel) => J(`(()=>{ const e=document.querySelector(${JSON.stringify(sel)}); if(!e) return null; const rg=document.createRange(); rg.selectNodeContents(e); const ys=[...rg.getClientRects()].filter(q=>q.width>1).map(q=>Math.round(q.top)); const u=[]; for (const y of ys) if (!u.some(v=>Math.abs(v-y)<7)) u.push(y); const r=e.getBoundingClientRect(); return { n:u.length, w:Math.round(r.width), l:Math.round(r.left), t:Math.round(r.top), b:Math.round(r.bottom), text:(e.innerText||'').replace(/\\s+/g,' ').trim() }; })()`);
const S1 = {};
S1.m11 = async () => {
  await load(SV.d7);
  for (const [nav, ko] of [['navShop', '상점'], ['openBag', '가방'], ['navPlants', '식물']]) {
    await tapSel('#' + nav, 1200); const a = await st(); if (!a.sheet) { ok(false, `m11 ${ko} — 먼저 열려야 잰다`, JSON.stringify(a)); continue; }
    await sleep(700); const b = await st(); await tapSel('#' + nav, 900); const c = await st();
    ok(a.sheet && !c.sheet, `m11 ㉠ Day 7 [${ko}] 연 뒤 같은 탭 한 번에 닫힘`, JSON.stringify({ 열린뒤: b, 한번뒤: c }));
    if (c.sheet) await J(`(()=>{ window.__byeotSheet.close(); return 1; })()`); await sleep(600);
  }
  /* 주문한 뒤 — 시트가 저절로 닫히나 · 그 뒤 [상점] 첫 누름은 무엇을 하나(비판 a141) */
  await tapSel('#navShop', 1300);
  const row = await J(`(()=>{ const b=[...document.querySelectorAll('#shopList button')].find(b=>/주문/.test(b.textContent||'')&&!b.disabled); if(!b) return null; b.scrollIntoView({block:'center'}); b.click(); return (b.closest('.shopRow')||{}).innerText||1; })()`);
  await sleep(1000); await tapSel('#buyGo', 1500); const o1 = await st(); await shot('m11_after_order');
  console.log('  m11 주문 직후', JSON.stringify({ row: String(row).replace(/\s+/g, ' ').slice(0, 60), o1 }));
  await tapSel('#navShop', 1000); const o2 = await st(); await tapSel('#navShop', 1000); const o3 = await st();
  console.log('  m11 주문 뒤 [상점] 첫 누름 →', JSON.stringify(o2), '둘째 →', JSON.stringify(o3));
  ok(o2.sheet !== o1.sheet && o3.sheet === o1.sheet, 'm11 ㉡ 주문 뒤 [상점] 누름마다 열림 · 닫힘이 한 번씩 바뀐다(막힘 없음)', JSON.stringify([o1.sheet, o2.sheet, o3.sheet]));
  /* 첫 수확 전(울타리 있는 날) — 가방을 연 뒤 손가락이 가방 칸을 짚는 동안 같은 탭으로 닫기 */
  await load(SV.d0); await calm(); await sleep(800);
  for (let i = 0; i < 4; i++) { const s = await st(); if (s.sheet) break; await tapSel('#openBag', 1300); await calm(); }
  await sleep(900); const e1 = await st(); await shot('m11_d0_bagopen'); await tapSel('#openBag', 1000); const e2 = await st();
  ok(e1.sheet && !e2.sheet, 'm11 ㉢ Day 0 가방을 연 채(손가락이 칸을 짚음) [가방] 한 번에 닫힘', JSON.stringify({ 앞: e1, 뒤: e2 }));
  if (e2.sheet) await J(`(()=>{ window.__byeotSheet.close(); return 1; })()`); await sleep(700);
};
S1.m14 = async () => {
  await load(SV.d14, S => { const b = S.firstPlay.beansprout; b.pots = b.pots.slice(0, 1); S.shop.stock.siru = 1; S.shop.orders = []; }); await calm(); await sleep(800); let s = await st(); console.log('  m14 판(시루 하나 · 둘째는 가방)', JSON.stringify(s));
  await J(`window.__dlgOpen(['chatNick'])`); await sleep(500); await dlg(); await sleep(1500); s = await st(); await shot('m14_after_talk');
  ok(s.hint && s.dim && s.tgt && s.tgt !== 'navPlants', 'm14 판 — 권유 뒤 손가락이 [식물] 아닌 곳을 짚고 덮개가 서 있다(이래야 잰다)', JSON.stringify(s));
  await tapSel('#navPlants', 1200); const a = await st(); await shot('m14_plants');
  ok(a.sheet && a.tab === 'tabPlants', 'm14 ㉠ 몬이가 권한 [식물]이 첫 누름에 열림', JSON.stringify({ 앞: s, 뒤: a }));
  if (!a.sheet) { await J(`(()=>{ window.__byeotSheet.open('plants'); return 1; })()`); await sleep(1200); }
  await J(`(()=>{ const b=document.querySelector('#plantList [data-plantzoom]'); if (b) b.scrollIntoView({block:'center'}); return !!b; })()`); await sleep(600);
  const b0 = await st(); await tapSel('#plantList [data-plantzoom]', 1200); const d = await J(`document.getElementById('detail').classList.contains('on')`);
  ok(d === true, 'm14 ㉡ 이어서 [자세히]도 첫 누름에 열림', JSON.stringify({ 앞: b0, detail: d }));
  const pen = await tapSel('.nickPen', 1000); const np = await J(`!!(document.getElementById('nickPanel')&&document.getElementById('nickPanel').classList.contains('on'))`);
  ok(!!pen && np === true, 'm14 ㉢ ✎ 첫 누름에 이름 창', JSON.stringify({ pen: !!pen, np })); await shot('m14_nick');
};
S1.m12 = async () => {
  await load(SV.d0);
  for (let i = 0; i < 24; i++) { await calm(); const s = await st(); if (/내 캐릭터/.test(s.say) && s.hint) break;
    let pt = await center('.hintTarget'); if (!pt) pt = await J(`(()=>{ const d=document.getElementById('hintDim'); const v=(d.dataset.hole||'').split(',').map(Number); return v.length===3&&d.classList.contains('on')?{x:v[0],y:v[1]}:null; })()`); if (pt) await tap(pt.x, pt.y, 1300); else await sleep(900); }
  const hole = () => J(`(()=>{ const v=(document.getElementById('hintDim').dataset.hole||'').split(',').map(Number); return v.length===3?{x:v[0],y:v[1]}:null; })()`);
  await sleep(600); const h1 = await hole(); await tap(h1.x, h1.y, 1500); const s2 = await st(); const h2 = await hole();
  const g = await J(`(()=>{ const c=(window.__rv.characters()||[]).find(c=>c.walkable); const sp=document.getElementById('hintSpot'); const q=sp&&sp.classList.contains('on')?sp.getBoundingClientRect():null; const hd=document.querySelector('#hint .hand').getBoundingClientRect(); return { sel:c&&c.selected, ring:c&&c.ring!=null?c.ring:'(옛 판 — 고리 그대로)', spot:q?{x:Math.round(q.left+q.width/2),y:Math.round(q.top+q.height/2),w:Math.round(q.width)}:null, handBottom:Math.round(hd.bottom) }; })()`);
  await shot('m12_walk2');
  ok(/여기를 눌러 걸어가/.test(s2.say) && !!g.spot && Math.hypot(g.spot.x - h2.x, g.spot.y - h2.y) < 10 && (g.ring === 'dim' || g.ring === false), 'm12 ㉠ «걸어가 보세요» 점에 표적이 서고 발밑 고리는 흐림', JSON.stringify({ say: s2.say, 점: h2, ...g }));
  await tap(h2.x, h2.y, 2600); const s3 = await st(); const g3 = await J(`(()=>{ const sp=document.getElementById('hintSpot'); const c=(window.__rv.characters()||[]).find(c=>c.walkable); return { spot: !!(sp&&sp.classList.contains('on')), ring:c&&c.ring, pos:c&&c.pos }; })()`);
  await shot('m12_walked');
  ok(!/걸어가 보세요/.test(s3.say) && g3.spot === false, 'm12 ㉡ 그 점을 누르면 걷고 표적이 사라진다', JSON.stringify({ say: s3.say, ...g3 }));
};
S1.m8 = async () => {
  await load(SV.d14); await nextDay(true); let got = null;
  for (let i = 0; i < 40; i++) { await sleep(300); await dlg(); await closers(true); const q = await J(`(()=>{ const e=document.getElementById('event'); if(!e.classList.contains('on')||!/왔습니다/.test(e.innerText||'')) return null; const h=document.getElementById('hint'); return { hint:h.classList.contains('on')&&document.querySelector('.hintTarget') ? document.querySelector('.hintTarget').id : null }; })()`); if (q && q.hint) { got = q; break; } if (q) got = q; }
  await sleep(700); const b = await lines('#event b'); const t = await J(`(()=>{ const e=document.querySelector('#event b'); if(!e) return null; const n=[...e.childNodes].find(n=>n.nodeType===3); const rg=document.createRange(); rg.selectNodeContents(n); const ys=[...new Set([...rg.getClientRects()].map(q=>Math.round(q.top/8)))]; const r=e.getBoundingClientRect(), s=document.querySelector('#hint.on .say'), q=s&&s.getBoundingClientRect(); return { titleLines:ys.length, w:Math.round(r.width), h:Math.round(r.height), over:q?!(q.right<=r.left||q.left>=r.right||q.bottom<=r.top||q.top>=r.bottom):false }; })()`);
  await shot('m8_arrive');
  ok(!!got && got.hint === 'openBag' && !!t, 'm8 판 — 도착 배너와 [가방] 손가락이 같이 서 있다(이래야 잰다)', JSON.stringify({ got, st: await st() }));
  ok(!!t && t.titleLines <= 2 && t.w >= 190 && !t.over, 'm8 «주문한 것이 왔습니다» 상자가 가로로 넓다(제목 두 줄까지 · 손가락 글과 안 겹침)', JSON.stringify({ ...t, b }));
};
S1.m9 = async () => {
  await load(SV.d5, S => { const q = S.firstPlay.beansprout.pots[0]; q.startedOnDay = 1; q.idleSinceDay = 1; q.ageDays = 1; q.dliHist = [0]; S.day = 2; }); let s = await st(); console.log('  m9 ㉠ 판', JSON.stringify(s));
  const chip = await J(`(()=>{ const e=document.getElementById('questChipText'); const tw=document.createTreeWalker(e, NodeFilter.SHOW_TEXT); const map=[]; let n; while((n=tw.nextNode())) for(let k=0;k<n.length;k++) map.push([n,k]); const t=e.textContent, i=t.search(/\\d+일[\\s\\u00a0]남음/); if(i<0) return { t, i }; const y=(k)=>{ const [q,o]=map[k]; const r=document.createRange(); r.setStart(q,o); r.setEnd(q,o+1); return Math.round(r.getBoundingClientRect().top); }; const j=t.indexOf('남음',i); return { t, i, lines:new Set(map.map((_,k)=>Math.round(y(k)/6))).size, split: Math.abs(y(i)-y(j))>4 }; })()`);
  await shot('m9_chip'); ok(!!chip && chip.i >= 0 && chip.split === false, `m9 ㉠ ${W} 배너 «N일 남음»이 안 갈라짐`, JSON.stringify(chip));
  await load(SV.d7); await tapSel('#navPlants', 1500); await sleep(700); s = await st(); const L = await lines('#hint .say'); await shot('m9_finger');
  ok(s.sheet && s.hint && L && L.n <= (W >= 390 ? 2 : 3), `m9 ㉡ ${W} [식물]을 연 채 손가락 글이 ${W >= 390 ? '두' : '세'} 줄까지`, JSON.stringify({ s, L }));
  await load(SV.d25, S => { const p = S.firstPlay.beansprout.pots; for (let i = 0; i < 4; i++) { p[i].startedOnDay = 20; p[i].ageDays = 5; p[i].dliHist = [0, 0, 0, 0, 0]; } S.shop.stock.bean_seed = 6; S.stamina.left = 7; });
  await J(`(()=>{ const b=document.getElementById('harvestCrop'); if(b&&!b.disabled) b.click(); return (b||{}).innerText; })()`);
  for (let i = 0; i < 30; i++) { await sleep(700); await calm(); const v = await J(`(()=>{ const b=document.getElementById('resow'); return b&&b.offsetParent&&/다시 심기/.test(b.innerText)?1:0; })()`); if (v) break; }
  await sleep(1200); await calm(); await sleep(600);
  const rs = await J(`(()=>{ const b=document.getElementById('resow'); if(!b||!b.offsetParent) return null; const t=b.querySelector('.btnTail')||b; return { text:b.innerText.replace(/\\s+/g,' '), clip:b.scrollWidth>b.clientWidth+1||t.scrollWidth>t.clientWidth+1, w:b.clientWidth, tail:t.scrollWidth }; })()`);
  await shot('m9_resow'); ok(!!rs && /중 \d+개|체력/.test(rs.text) && rs.clip === false, `m9 ㉢ ${W} 다시 심기 단추 글이 다 보임`, JSON.stringify(rs));
  const ov = await J(`(()=>{ const R=e=>e.getBoundingClientRect(); const vis=e=>e.offsetParent&&getComputedStyle(e).display!=='none'&&R(e).width>1; const bs=[...document.querySelectorAll('#siruBadges .sbadge')].filter(vis); const btn=['waterCrop','harvestCrop','waterPot','resow','sellSurplusBtn','next'].map(i=>document.getElementById(i)).filter(e=>e&&vis(e)); const mk=[...document.querySelectorAll('#marks > *')].filter(vis); const hit=(a,b)=>{ const p=R(a),q=R(b); const w=Math.min(p.right,q.right)-Math.max(p.left,q.left), h=Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top); return w>4&&h>4?Math.round(w)+'x'+Math.round(h):null; }; const out=[]; const all=[...bs,...mk]; for(let i=0;i<all.length;i++){ for(let j=i+1;j<all.length;j++){ const h=hit(all[i],all[j]); if(h) out.push([all[i].textContent,all[j].textContent,h]); } for(const b of btn){ const h=hit(all[i],b); if(h) out.push([all[i].textContent,'#'+b.id,h]); } } return { badges:bs.length, marks:mk.length, btns:btn.map(b=>b.id), out }; })()`);
  ok(!!ov && ov.badges + ov.marks > 0 && ov.out.length === 0, `m9 ㉣ ${W} 시루 표지끼리 · 표지와 바닥 단추가 안 겹침`, JSON.stringify(ov));
};
S1.m10 = async () => {
  await load(SV.d14); await nextDay(); await tapSel('#openBag', 1400); if (!(await st()).sheet) { await J(`(()=>{ window.__byeotSheet.open('bag'); return 1; })()`); await sleep(1200); }
  const cell = await center('#bagGrid .bagslot.draggable, #bagGrid [data-kind].draggable, #bagGrid .draggable'); let b = null, tried = [];
  for (const [fx, fy] of [[0.93, 0.33], [0.85, 0.27], [0.12, 0.5], [0.5, 0.2], [0.3, 0.72]]) {
    const c = await center('#bagGrid .draggable') || cell; if (!c) break; const X = W * fx, Y = H * fy;
    await mouse('mouseMoved', c.x, c.y, 0); await mouse('mousePressed', c.x, c.y, 1); for (let i = 1; i <= 14; i++) { await mouse('mouseMoved', c.x + (X - c.x) * i / 14, c.y + (Y - c.y) * i / 14, 1); await sleep(45); } await sleep(300); await mouse('mouseReleased', X, Y, 0); await sleep(600);
    b = await J(`(()=>{ const e=document.getElementById('event'); if(!e.classList.contains('on')||!/못 놓/.test(e.innerText||'')) return null; const q=e.querySelector('b'); return { text:e.innerText.replace(/\\s+/g,' '), bg:getComputedStyle(q).backgroundImage, cls:q.className }; })()`); tried.push([X | 0, Y | 0, !!b]); if (b) break;
    await J(`(()=>{ const c=document.getElementById('placeCancel'); if(c&&c.offsetParent) c.click(); if(!document.getElementById('sheet').classList.contains('open')) window.__byeotSheet.open('bag'); return 1; })()`); await sleep(1200);
  }
  await shot('m10_fail'); const rgb = b && (b.bg.match(/rgb\((\d+), (\d+), (\d+)/) || []).slice(1).map(Number);
  ok(!!b && !!rgb && rgb[0] > rgb[1] + 25, 'm10 «여기엔 못 놓았습니다» 상자가 실패 색(붉은 쪽)', JSON.stringify({ tried, b }));
};
S1.m4 = async () => {
  await load(SV.d14, S => { S.pots[0].nick = '초록이'; }); await J(`(()=>{ window.__byeotSheet.open('plants'); return 1; })()`); await sleep(1300);
  const q = await J(`(()=>({ list:(document.getElementById('plantList')||{}).innerText||'', head:(document.getElementById('mcLeaves')||{}).innerText||'', boxes:document.querySelectorAll('#plantList script,#plantList img').length }))()`);
  await J(`(()=>{ const e=document.querySelector('#plantList .siruRow'); if(e) e.scrollIntoView({block:'center'}); return 1; })()`); await sleep(500); await shot('m4_list');
  ok(/초록이/.test(q.list), 'm4 ㉠ [식물] 목록 줄에 «초록이»', JSON.stringify(q.list.replace(/\s+/g, ' ').slice(0, 120)));
  ok(/초록이/.test(q.head), 'm4 ㉡ 위 카드 머리줄에 «초록이»', JSON.stringify(q.head));
  /* 이름 칸에 태그가 든 세이브(XSS · p32 와 같은 길) — 화면에 태그로 안 선다 */
  await load(SV.d14, S => { S.pots[0].nick = '<img src=x onerror="window.__xss=1">'; }); await J(`(()=>{ window.__byeotSheet.open('plants'); return 1; })()`); await sleep(1500);
  const x = await J(`({ xss: window.__xss||0, img: document.querySelectorAll('#plantList img, #monCard img[src="x"]').length })`); ok(x.xss === 0 && x.img === 0, 'm4 ㉢ 태그가 든 이름은 글로만 선다', JSON.stringify(x));
};
S1.m5 = async () => {
  await load(SV.d14, S => { const b = S.tutorial.bjEvents; delete b.seen.truck; delete b.choice.truck; b.last = 6; b.cat = { due: null }; S.shop.orders = []; });
  await J(`(()=>{ window.__byeotZoom.open(); return 1; })()`); await sleep(1800); const z0 = await J(`window.__byeotZoom.isOpen()`);
  /* 그날 아침 할 일이 끝났거나 재촉이 서면 카드는 이튿날로 밀린다(events_banjiha §deferBjCard) — 나흘까지 넘겨 본다(확대는 켠 채) */
  let on = false; for (let k = 0; k < 4 && !on; k++) { await nextDay(true); for (let i = 0; i < 16; i++) { await sleep(400); on = await J(`document.getElementById('evPanel').classList.contains('on')`); if (on) break; await dlg(); await closers(true); } if (!on) await J(`(()=>{ if(!window.__byeotZoom.isOpen()) window.__byeotZoom.open(); return 1; })()`); }
  const ev = await J(`window.__byeotEvCard().shown`); const zE = await J(`window.__byeotZoom.isOpen()`); await tapSel('#evA', 1800); await dlg(); await sleep(900);
  const r = await J(`({ zoom: window.__byeotZoom.isOpen(), heat: document.getElementById('stage').classList.contains('heatOn') })`); await shot('m5_light');
  ok(z0 && zE && ev === 'truck', 'm5 판 — 확대 중에 트럭 카드가 섰다(이래야 잰다)', JSON.stringify({ z0, zE, ev }));
  ok(r.zoom === false && r.heat === true, 'm5 [빛 분포를 켜 본다] 뒤 확대가 닫히고 방에 빛 분포', JSON.stringify(r));
};
S1.m13 = async () => {
  await load(SV.d14); const uids = await J(`(()=>{ const f=(window.__rv.furniture&&window.__rv.furniture())||[]; return f.map(x=>[x.uid,x.preset||x.type]); })()`);
  await J(`(()=>{ window.__rv.selectCharacter('jachwi'); return 1; })()`); await sleep(500);
  for (const [uid, kind, ko] of [['banjiha-bed', 'sleep', '눕기'], ['banjiha-chair', 'sit', '앉기']]) {
    await J(`(()=>{ window.__m13=null; Promise.resolve(window.__rv.actAt(${JSON.stringify(uid)}, ${JSON.stringify(kind)}, {})).then(r=>{ window.__m13=r||1; }).catch(e=>{ window.__m13='E '+e.message; }); return 1; })()`);
    for (let i = 0; i < 60; i++) { await sleep(500); if (await J(`!!(window.__rv.restingOn&&window.__rv.restingOn())||window.__m13!=null`)) break; }
    await sleep(1500); await J(`(()=>{ window.__rv.selectCharacter('jachwi'); return 1; })()`); await sleep(500);
    const c = await J(`(()=>{ const c=(window.__rv.characters()||[]).find(c=>c.id==='jachwi'); return { rest: window.__rv.restingOn&&window.__rv.restingOn(), sel:c.selected, ring:c.ring==null?'(옛 판 — 고리 보임)':c.ring, y:c.pos.y, end:window.__m13 }; })()`); await shot('m13_' + kind);
    ok(!!c.rest && c.sel === true && c.ring === false, `m13 ${ko} 동안 발밑 고리 안 보임`, JSON.stringify(c));
    await J(`(()=>{ window.__rv.standUp&&window.__rv.standUp('자'); return 1; })()`); await sleep(1200); const u = await J(`(()=>{ const c=(window.__rv.characters()||[]).find(c=>c.id==='jachwi'); return { sel:c.selected, ring:c.ring }; })()`);
    if (c.ring !== '(옛 판 — 고리 보임)') ok(u.sel === true && u.ring === true, `m13 ${ko} 뒤 일어나면 고른 고리가 돌아온다`, JSON.stringify(u));
  }
  if (JSON.stringify(uids).length < 4) console.log('  가구', JSON.stringify(uids));
};
S1.rail = async () => {
  await load(SV.d25);
  for (const tabq of ['bag', 'shop', 'plants', 'room', 'quest']) {
    await J(`(()=>{ window.__byeotSheet.open('${tabq}'); return 1; })()`); await sleep(1300);
    const o = await J(`(()=>{ const n=document.getElementById('navbar').getBoundingClientRect(); const out=[]; for (const b of document.querySelectorAll('#sheet > .sheettabs button')) { if(!b.offsetParent) continue; const r=b.getBoundingClientRect(); const w=Math.min(r.right,n.right)-Math.max(r.left,n.left), h=Math.min(r.bottom,n.bottom)-Math.max(r.top,n.top); if(w>0&&h>0) out.push(b.textContent.trim()+' '+Math.round(w)+'x'+Math.round(h)); } return { nav:Math.round(n.bottom), sheet:Math.round(document.getElementById('sheet').getBoundingClientRect().top), out }; })()`);
    if (tabq === 'shop') await shot('rail_shop'); ok(o.out.length === 0, `rail ${tabq} — 왼쪽 레일이 시트 탭을 안 가림`, JSON.stringify(o));
  }
};
const D91 = 'C:/Users/pc/byeot-core-keep/f2/human_g_d91.json';
const seed2 = (S) => { const o = JSON.parse(JSON.stringify(S.pots[0])); Object.assign(o, { id: 'pot_02', slotId: 'free:pot_02', at: { x: 0.6, y: 0, z: 0.9, rotY: 0, onUid: null, occIdx: null }, arrivalGrowthDays: 0, daysPlanted: 2, fedDays: 2, arrivedOnDay: S.day - 2, wateredOnDay: S.day - 2, growthId: 'pot_02', growthSeed: 4242, leafGrades: {}, leafGradesSeen: {}, cuts: [], listing: null }); delete o.nick; S.pots.push(o); };
const card = async (id) => { await J(`(()=>{ const x=document.getElementById('dClose'); if(x&&x.offsetParent) x.click(); window.__detailOpen('monstera', { id: '${id}' }); return 1; })()`); await sleep(900); return J(`(()=>{ const b=document.getElementById('dBody'); return { on:document.getElementById('detail').classList.contains('on'), title:(document.getElementById('dTitle')||{}).innerText, body:(b.innerText||'').replace(/\\s+/g,' ').trim(), note:((document.getElementById('dNote')||{}).innerText||'').trim(), btns:[...document.querySelectorAll('#detail button')].filter(b=>b.offsetParent).map(b=>({ ko:(b.innerText||'').replace(/\\s+/g,' ').trim(), off:b.disabled })) }; })()`); };
S1.sell2 = async () => {
  await load(D91, seed2); const c1 = await card('pot_01'); const c2 = await card('pot_02'); await shot('sell2_card');
  const sb = (c) => (c.btns || []).find(b => /내놓/.test(b.ko)); console.log('  첫 화분', JSON.stringify(sb(c1)), c1.note, '· 둘째', JSON.stringify(sb(c2)), c2.note);
  ok(!!sb(c1) && !sb(c1).off, 'sell2 판 — 첫 화분 카드의 [내놓기]는 산다(이래야 잰다)', JSON.stringify(sb(c1)));
  let asked = null; if (sb(c2) && !sb(c2).off) { await J(`(()=>{ const b=[...document.querySelectorAll('#detail button')].find(b=>/내놓기/.test(b.innerText)); b.click(); return 1; })()`); await sleep(900); asked = await J(`({ title:(document.getElementById('varieAskTitle')||{}).innerText, on:document.getElementById('varieAsk').classList.contains('on') })`); await shot('sell2_ask'); }
  ok(!!sb(c2) && sb(c2).off === true && /먼저 온 화분부터/.test(c2.note), 'sell2 둘째 화분 카드의 [내놓기]는 회색 · 까닭(첫 화분이 나가지 않는다)', JSON.stringify({ 둘째: sb(c2), note: c2.note, 눌렀더니: asked }));
};
S1.m7 = async () => {
  await load(SV.d14); let c = await card('pot_01'); await shot('m7_gift'); console.log('  선물', c.body);
  ok(/물 올 때부터 촉촉합니다 · \d+일 뒤에 줄 수 있습니다/.test(c.body) && !/물 준 지/.test(c.body), 'm7 ㉠ 선물 · 물 준 적 없음 → «올 때부터 촉촉합니다»', c.body.slice(0, 260));
  ok(/방에 둔 날 3일/.test(c.body) && !/돌본 날/.test(c.body), 'm7 ㉡ «방에 둔 날»', '');
  ok(/콩나물을 거두던 날 가방에 들어온 화분이다\. 지금 잎이 1장이다\. 밝은 자리라야/.test(c.body), 'm7 ㉢ 소개 줄(온 길 + 잎 수)', c.body.slice(-160));
  const fit = await J(`(()=>[...document.querySelectorAll('#dBody .row')].map(r=>({ t:r.innerText.replace(/\\s+/g,' '), h:Math.round(r.getBoundingClientRect().height) })))()`); console.log('  줄 높이', JSON.stringify(fit));
  await load(D91, seed2); c = await card('pot_02'); await shot('m7_seed'); console.log('  씨앗', c.body);
  ok(/물 심을 때 줬습니다/.test(c.body) && /씨앗부터 키우는 그루다\./.test(c.body) && !/지금 잎이/.test(c.body), 'm7 ㉣ 씨앗 그루 · 첫 화분 아님 → 잎 문장 없음', c.body.slice(-200));
  c = await card('pot_01'); console.log('  첫 화분(물 줌)', c.body); ok(/물 준 지 5일/.test(c.body), 'm7 ㉤ 한 번이라도 줬으면 예전 글', '');
  await J(`(()=>{ const x=document.getElementById('dClose'); if(x) x.click(); window.__byeotSheet.open('plants'); return 1; })()`); await sleep(1200); await J(`(()=>{ const e=document.querySelector('#plantList .siruRow'); e.scrollIntoView({block:'center'}); return 1; })()`); await sleep(500); await shot('m7_list');
  const l = await J(`document.getElementById('plantList').innerText.replace(/\\s+/g,' ')`); ok(/방에 둔 날 83일/.test(l) && !/돌본 날/.test(l), 'm7 ㉥ 목록 줄도 «방에 둔 날»', l.slice(0, 160));
};
S1.m6 = async () => {
  /* 글 폭 · 꼴 — 모든 꼴을 한 주에 담은 일기(글은 node 자가 재고 여기는 사진 · 한 줄인가) */
  await load(SV.d14, S => { S.diary = [{ d: 7, k: 'busy:sow', a: { p: '무순 판', n: 16, c: '무순' } }, { d: 8, k: 'busy:sow', a: { p: '무순 판', n: 16, c: '무순', v: 1 } }, { d: 9, k: 'busy:sow', a: { p: '무순 판', n: 16, c: '무순', v: 2 } }, { d: 10, k: 'busy:sow', a: { p: '무순 판', n: 16, c: '무순', v: 3 } }, { d: 11, k: 'one:sow', a: { p: '무순 판', c: '무순', v: 1 } }, { d: 12, k: 'one:both' }, { d: 13, k: 'one:hand' }]; });
  await J(`(()=>{ document.getElementById('meChip').click(); return 1; })()`); await sleep(900); await J(`(()=>{ const b=[...document.querySelectorAll('#detail button')].find(b=>/일기/.test(b.innerText)); if(b) b.click(); return !!b; })()`); await sleep(900); await shot('m6_diary');
  const r = await J(`(()=>[...document.querySelectorAll('#diaryRows > *')].map(e=>({ t:e.innerText.replace(/\\s+/g,' ').trim(), h:Math.round(e.getBoundingClientRect().height) })))()`); console.log('  일기', JSON.stringify(r));
  const txt = r.map(x => x.t).join(' / '); ok(/자라기 시작했다/.test(txt) && /나눠 심고/.test(txt) && /챙기느라/.test(txt) && /시루와 무순 판에/.test(txt) && /할 일을 조금/.test(txt), 'm6 일기에 새 꼴이 다 선다(다시 불러와도)', '');
};
S1.dot1 = async () => {   /* 아스트라 화면 1 — Day 1 기다리는 날 «📖 새 칸» */
  await load(SV.d5, S => { const q = S.firstPlay.beansprout.pots[0]; q.startedOnDay = 0; q.idleSinceDay = 0; q.ageDays = 1; q.dliHist = [0]; S.day = 1; }, ['walk', 'walkOff']); await calm(); await sleep(900);
  const s0 = await st(); const m = await J(`(()=>{ const e=document.getElementById('meChip'), r=e.getBoundingClientRect(); return { dot:e.classList.contains('dgDot'), x:r.left+r.width/2, b:r.bottom, cy:r.top+r.height/2 }; })()`);
  ok(s0.dim && s0.tgt === 'next' && m.dot, 'dot1 판 — 첫 수확 전 · 손가락 [다음 날] · 덮개 · 새 칸 표지(이래야 잰다)', JSON.stringify({ s0, m }));
  const pn = () => J(`({ dogam:document.getElementById('dogamPanel').classList.contains('on'), detail:document.getElementById('detail').classList.contains('on') })`);
  await tap(m.x, m.b + 8, 1200); const p1 = await pn(); await shot('dot1_open'); ok(p1.dogam && !p1.detail, 'dot1 ㉠ 책 표지 첫 누름에 도감', JSON.stringify(p1));
  await J(`(()=>{ const c=document.getElementById('dogamClose'); if(c&&c.offsetParent) c.click(); return 1; })()`); await sleep(1500); const s1 = await st(); ok(s1.tgt === 'next' && s1.dim && s1.day === s0.day, 'dot1 ㉡ 닫으면 [다음 날] 손가락 그대로 · 날 그대로', JSON.stringify(s1));
  const m2 = await J(`document.getElementById('meChip').classList.contains('dgDot')`); await tapSel('#openBag', 900); const s2 = await st(); ok(!s2.sheet && s2.dim, 'dot1 ㉢ 가방은 예전대로 첫 안내 울타리(넓히지 않음)', JSON.stringify({ 표지남음: m2, s2 }));
};
const gift = async () => { await load(SV.d7, S => { const q = S.firstPlay.beansprout.pots[0]; q.startedOnDay = 2; q.idleSinceDay = 2; q.ageDays = 5; q.dliHist = [0, 0, 0, 0, 0]; S.shop.stock.bean_seed = 2; });
  await J(`(()=>{ const b=document.getElementById('harvestCrop'); if(b&&!b.disabled) b.click(); return 1; })()`); for (let i = 0; i < 40; i++) { await sleep(600); await closers(); const n = await J(`(window.__S().pots||[]).length`); if (n >= 1) break; await dlg(); }
  for (let i = 0; i < 12; i++) { await sleep(500); await dlg(); } await bannerOff(); await closers(); await sleep(1200); return st(); };
S1.gift = async () => {   /* 아스트라 화면 5 — 둘째 수확 뒤 선물 */
  let s = await gift(); await shot('gift_finger'); const live = await J(`({ pots:window.__S().pots.map(p=>[p.id,p.slotId,!!p.at]), marks:[...document.querySelectorAll('#marks .mark')].map(e=>e.getAttribute('aria-label')||e.textContent), log:window.__dlgLog.slice(-4).map(x=>x.id) })`);
  ok(live.pots.length === 1 && !live.pots[0][1] && live.marks.some(x => /심/.test(x)), 'gift 판 — 선물은 가방 · 심을 시루와 씨앗이 있다(이래야 잰다)', JSON.stringify(live));
  ok(/openBag|tabBag/.test(s.tgt || ''), 'gift ㉠ 권유 뒤 손가락이 [가방]', JSON.stringify(s));
  await tapSel('#openBag', 1300); s = await st(); ok(s.sheet && s.tab === 'tabBag', 'gift ㉡ [가방] 첫 누름에 열림', JSON.stringify(s));
  const steps = []; let placed = false; for (let i = 0; i < 14; i++) { await dlg(); const h = await st(); steps.push(h.say); placed = await J(`(()=>{ const p=(window.__S().pots||[])[0]; const st=document.getElementById('stage'); return !!(p&&(p.slotId||p.at))&&!st.classList.contains('confirming'); })()`); if (placed && /심기/.test(h.say)) break; const c = await center('.hintTarget'); if (c) await tap(c.x, c.y, 1500); else await sleep(900); if (!(await J(`document.getElementById('stage').classList.contains('confirming')`))) await bannerOff(); }
  const pot = await J(`(()=>{ const p=window.__S().pots[0]; return { slot:p.slotId }; })()`); await shot('gift_after');
  ok(placed && steps.some(x => /심기/.test(x)), 'gift ㉢ 손가락대로 놓고 나면 원래 차례(씨앗 심기)로 돌아간다', JSON.stringify({ pot, steps }));
};
S1.giftsow = async () => {
  let s = await gift(); const pt = await J(`(()=>{ const e=[...document.querySelectorAll('#marks .mark')].find(e=>/심/.test(e.getAttribute('aria-label')||e.textContent)); if(!e) return null; const r=e.getBoundingClientRect(); return { x:r.left+r.width/2, y:r.top+r.height/2 }; })()`);
  ok(!!pt, 'giftsow 판 — 심기 말풍선', JSON.stringify({ s, pt })); if (!pt) return; await tap(pt.x, pt.y, 1000); let sown = false; for (let i = 0; i < 24; i++) { await sleep(600); sown = await J(`(()=>{ const p=window.__S().firstPlay.beansprout.pots[0]; return !p.harvested; })()`); if (sown) break; }
  ok(sown, 'giftsow ㉠ 심기를 먼저 골라도 첫 누름에 된다(울타리 없음)', JSON.stringify({ sown })); await sleep(1500); await dlg(); await sleep(900); s = await st(); ok(/물/.test(s.say), 'giftsow ㉡ 심은 뒤엔 그 짝(물)이 먼저', JSON.stringify(s)); await shot('giftsow_water');
};
S1.arrive = async () => {   /* Plan §9 — 도착 대사 일곱째 줄 «밥은 콩나물, 이사비를 크게 버는 쪽은 얘야.» 줄 수 · 사진 */
  await load(SV.d7); await J(`window.__dlgOpen(['monsteraArrived'])`); let hit = null;
  for (let i = 0; i < 16; i++) { await sleep(400); const t = await J(`(()=>{ const e=document.getElementById('dlgText'); return e?e.innerText:null; })()`); if (/이사비를/.test(t || '')) { hit = t; break; } await J(`(()=>{ document.getElementById('dlgBox').click(); return 1; })()`); }
  await sleep(900); const L = await lines('#dlgText'); await shot('arrive_line'); ok(!!hit && L && L.n <= 2, `arrive ${W} 도착 대사 새 줄`, JSON.stringify(L)); await dlg();
};
S1.sowmix = async () => {   /* Plan §11 — 새로 놓은 시루 셋 + 거둔 시루 하나 */
  await load(SV.d25, S => { const p = S.firstPlay.beansprout.pots; for (let i = 0; i < 3; i++) Object.assign(p[i], { startedOnDay: null, sown: false, harvested: false, harvestCount: 0, ageDays: 0, dliHist: [], idleSinceDay: S.day }); Object.assign(p[3], { startedOnDay: 20, ageDays: 5, dliHist: [0, 0, 0, 0, 0] }); S.shop.stock.bean_seed = 8; S.stamina.left = 9; });
  await J(`(()=>{ const b=document.getElementById('harvestCrop'); if(b&&!b.disabled) b.click(); return 1; })()`);
  for (let i = 0; i < 30; i++) { await sleep(700); await calm(); if (await J(`(()=>{ const b=document.getElementById('resow'); return !!(b&&b.offsetParent&&/4개/.test(b.innerText)); })()`)) break; }
  await sleep(1200); await calm(); await sleep(600);
  const r = await J(`(()=>{ const b=document.getElementById('resow'); if(!b||!b.offsetParent) return null; const t=b.querySelector('.btnTail')||b; const rg=document.createRange(); rg.selectNodeContents(t); const ys=[]; for (const q of rg.getClientRects()) if (q.width>1 && !ys.some(v=>Math.abs(v-q.top)<5)) ys.push(q.top); const br=b.getBoundingClientRect(), o=[...document.querySelectorAll('#waterPot,#sellSurplusBtn,#waterCrop')].filter(e=>e.offsetParent).map(e=>[e.id,Math.round(e.getBoundingClientRect().top),Math.round(e.getBoundingClientRect().bottom)]); return { text:b.innerText.replace(/\\s+/g,' ').trim(), lines:ys.length, clip:b.scrollWidth>b.clientWidth+1||t.scrollWidth>t.clientWidth+1||b.scrollHeight>b.clientHeight+1, top:Math.round(br.top), bottom:Math.round(br.bottom), o }; })()`);
  await shot('sowmix'); ok(!!r && /4개 · 체력 1 · 새로 놓은 시루는 0 — 물 줄 체력 \d+ 남김/.test(r.text) && r.lines <= 2 && !r.clip && r.o.every(x => x[2] <= r.top + 1 || x[1] >= r.bottom - 1), `sowmix ${W} 섞인 심기 단추 글이 다 보임 · 두 줄까지 · 옆 단추와 안 겹침`, JSON.stringify(r));
};
S1.badgewalk = async () => {
  await load(SV.d5, S => { const q = S.firstPlay.beansprout.pots[0]; q.startedOnDay = 0; q.idleSinceDay = 0; q.ageDays = 2; q.dliHist = [0, 0]; S.day = 2; }); await calm(); await sleep(900);
  const s0 = await st(); const b0 = await J(`(()=>{ const e=document.querySelector('#siruBadges .sbadge'); return e?{ t:e.textContent, vis:getComputedStyle(e).display!=='none' }:null; })()`);
  console.log('  판', JSON.stringify({ s0, b0 }));
  const base = await J(`(()=>{ const p=window.__rv.plants().find(p=>p.potId), q=window.__rv.worldToScreen(p.pos.x,p.pos.y,p.pos.z), c=document.getElementById('roomCanvas').getBoundingClientRect(); return { x:c.left+q.x, y:c.top+q.y }; })()`);
  let worst = 0, sawHide = false, shown = 0, all = 0; const passes = [];
  for (const [dx, dy] of [[-70, -10], [60, 26], [-60, 30], [10, -46]]) {
    const r = await J(`(async()=>{ const el=document.querySelector('#siruBadges .sbadge'); const seq=[]; let last=null, n=0, on=0, dmin=1e9; window.__rv.walkTo('jachwi', ${base.x + dx}, ${base.y + dy}); const t0=performance.now(); await new Promise(res=>{ const f=()=>{ const v=getComputedStyle(el).display!=='none'; n++; if(v) on++; const h=(document.getElementById('hintDim').dataset.hole||'').split(',').map(Number); if(h.length===3) dmin=Math.min(dmin, Math.hypot(h[0]-${base.x}, h[1]-${base.y})); if(v!==last){ seq.push([Math.round(performance.now()-t0), v]); last=v; } if(performance.now()-t0<4200) requestAnimationFrame(f); else res(1); }; requestAnimationFrame(f); }); return { flips:seq.length-1, seq, frames:n, on, dmin:Math.round(dmin), dim:document.getElementById('hintDim').classList.contains('on'), say:(document.querySelector('#hint .say')||{}).textContent, hint:document.getElementById('hint').classList.contains('on') }; })()`);
    passes.push(r); worst = Math.max(worst, r.flips); if (r.seq.some(x => x[1] === false)) sawHide = true; shown += r.on; all += r.frames; await shot('badge_' + passes.length);
  }
  console.log('  지나감', JSON.stringify(passes));
  ok(!!b0 && passes.every(x => x.frames > 30), 'badgewalk 판 — 걷는 동안 프레임이 돈다(이래야 잰다)', JSON.stringify(passes.map(x => x.frames)));
  ok(shown / all > 0.5, 'badgewalk ㉠ Day 2 시루 곁을 지나는 동안에도 표지가 절반 넘게 보임', `${shown}/${all}`);
  ok(worst <= 2, 'badgewalk ㉡ 한 번 지나갈 때 깜빡임 없음(꺼짐 · 켜짐 한 번씩까지)', JSON.stringify(passes.map(x => [x.flips, x.dmin])));
};
S1.rush = async () => {
  /* ㉠ 다 자람 · 걷기 안 배움 */
  await load(SV.d5); await calm(); await sleep(1200); let a = await st(); await shot('rush_d5');
  ok(/거둘 때/.test(a.say) && !a.dim, 'rush ㉠ Day 5 다 자랐으면 손가락이 거두기(걷기 안 배운 판 · 울타리 없음)', JSON.stringify(a));
  const c = await center('.hintTarget'); if (c && /거둘 때/.test(a.say)) { await tap(c.x, c.y, 900); let hv = 0; for (let i = 0; i < 24; i++) { await sleep(600); hv = await J(`window.__S().firstPlay.beansprout.harvestCount||0`); if (hv >= 1) break; } ok(hv >= 1, 'rush ㉡ 그 손가락 한 번에 거둠', JSON.stringify({ hv })); }
  /* ㉢ 심고 물을 아직 못 받음 */
  await load(SV.d5, S => { const q = S.firstPlay.beansprout.pots[0]; Object.assign(q, { startedOnDay: null, ageDays: 0, dliHist: [], idleSinceDay: 0, sown: true }); S.day = 0; }); await calm(); await sleep(1200); a = await st(); await shot('rush_water');
  ok(/물을 주면/.test(a.say) && !a.dim, 'rush ㉢ 심고 물을 못 받았으면 손가락이 물(걷기보다 먼저 · 울타리 없음)', JSON.stringify(a));
  /* ㉣ 기다리기만 하는 날은 걷기 */
  await load(SV.d5, S => { const q = S.firstPlay.beansprout.pots[0]; Object.assign(q, { startedOnDay: 0, ageDays: 2, dliHist: [0, 0], idleSinceDay: 0 }); S.day = 2; }); await calm(); await sleep(1200); a = await st();
  ok(/내 캐릭터를 눌러/.test(a.say) && !a.dim, 'rush ㉣ 기다리기만 하는 날은 걷기 손가락 그대로', JSON.stringify(a));
  /* ㉤ 걷기를 배운 판은 예전 그대로(거두기 · 울타리 있음 = b14) */
  await load(SV.d5, null, ['walk', 'walkOff']); await calm(); await sleep(1200); a = await st();
  ok(/거둘 때/.test(a.say) && a.dim, 'rush ㉤ 걷기를 배운 판의 거두기 손가락은 b14 그대로(덮개 있음)', JSON.stringify(a));
};
S1.short = async () => {
  await load(SV.d25);
  for (const tabq of ['bag', 'shop', 'plants']) {
    await J(`(()=>{ window.__byeotSheet.open('${tabq}'); return 1; })()`); await sleep(1300);
    const o = await J(`(()=>{ const n=document.getElementById('navbar').getBoundingClientRect(), sh=document.getElementById('sheet').getBoundingClientRect(), bd=document.querySelector('#sheet .sheetbody').getBoundingClientRect(); const hit=[...document.querySelectorAll('#sheet > .sheettabs button')].filter(b=>b.offsetParent).filter(b=>{ const r=b.getBoundingClientRect(); return r.left<n.right&&r.right>n.left&&r.top<n.bottom&&r.bottom>n.top; }).map(b=>b.textContent.trim()); const first={ bag:'#bagGrid .bagslot', shop:'#shopList .shopRow', plants:'#plantList .siruRow, #siruList .siru' }['${tabq}']; const f=document.querySelector(first), r=f&&f.getBoundingClientRect(); const tb=[...document.querySelectorAll('#sheet > .sheettabs button')].filter(b=>b.offsetParent).pop().getBoundingClientRect(); return { rail:Math.round(n.bottom), sheetTop:Math.round(sh.top), bodyH:Math.round(bd.height), hit, first:r?[Math.round(r.top),Math.round(r.bottom)]:null, H:innerHeight, lastTabRight:Math.round(tb.right), W:innerWidth }; })()`);
    await shot('short_' + tabq + '_' + H); console.log('  short', tabq, JSON.stringify(o)); ok(o.hit.length === 0, `short ${W}×${H} ${tabq} — 레일이 시트 탭을 안 가림`, JSON.stringify(o));
  }
};
/* ══ 12-25 core b15r — p86~p93 앞뒤 판 ══ */
const canvasTap = async () => J(`(()=>{ const c=document.getElementById('roomCanvas').getBoundingClientRect(); return { l:c.left, t:c.top, w:c.width, h:c.height }; })()`);
const seen = () => J(`JSON.parse(localStorage.getItem('byeot.coach')||'[]')`);
const who = () => J(`(()=>{ const c=(window.__rv.characters()||[]).find(c=>c.walkable); const p=window.__rv.screenPosOf(c.id), r=document.getElementById('roomCanvas').getBoundingClientRect(); return { x:r.left+p.x, y:r.top+p.y, pos:c.pos, walking:c.walking, sel:c.selected }; })()`);
const siruPos = () => J(`(()=>{ const p=window.__S().firstPlay.beansprout.pots.find(p=>p.at||p.slotId); if(!p) return null; const q=window.__rv.screenPosOf(p.slotId||p.id), r=document.getElementById('roomCanvas').getBoundingClientRect(); return q&&{ x:r.left+q.x, y:r.top+q.y, id:p.id }; })()`);
const holeAt = () => J(`(()=>{ const v=(document.getElementById('hintDim').dataset.hole||'').split(',').map(Number); return v.length===3?{x:v[0],y:v[1]}:null; })()`);
const evBox = () => J(`(()=>{ const e=document.getElementById('event'), c=document.getElementById('coach'); const r=x=>{ const q=x.getBoundingClientRect(); return [Math.round(q.left),Math.round(q.top),Math.round(q.right),Math.round(q.bottom)]; }; const on=e.classList.contains('on'), co=c.classList.contains('on'); const a=r(e), b=r(c); const hit=on?(()=>{ const t=e.querySelector('b')||e, q=t.getBoundingClientRect(); const h=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2); return h?(h.closest('#event')?'event':(h.id||h.className||h.tagName)):null; })():null; return { on, coach:co, ev:a, co:b, over: on&&co&&!(a[2]<=b[0]||a[0]>=b[2]||a[3]<=b[1]||a[1]>=b[3]), hit, t:(e.innerText||'').replace(/\\s+/g,' ').slice(0,80) }; })()`);
const toWalk = async () => {   /* 새 판을 손가락대로 «내 캐릭터를 눌러 보세요»까지 */
  for (let i = 0; i < 24; i++) { await calm(); const s = await st(); if (/내 캐릭터/.test(s.say) && s.hint) return true;
    let pt = await center('.hintTarget'); if (!pt) pt = await J(`(()=>{ const d=document.getElementById('hintDim'); const v=(d.dataset.hole||'').split(',').map(Number); return v.length===3&&d.classList.contains('on')?{x:v[0],y:v[1]}:null; })()`); if (pt) await tap(pt.x, pt.y, 1300); else await sleep(900); }
  return false;
};
S1.goal = async () => {
  await load(SV.d0); ok(await toWalk() === true, 'goal 판 — 걷기 손가락까지', ''); await sleep(500);
  const h1 = await holeAt(); await tap(h1.x, h1.y, 1500); const s2 = await st(), h2 = await holeAt(), sp = await siruPos(), me = await who(); await shot('goal_target');
  const d = Math.hypot(h2.x - sp.x, h2.y - sp.y), chip = await J(`(document.getElementById('questChipText')||{}).innerText`);
  const wd = await J(`(()=>{ const r=document.getElementById('roomCanvas').getBoundingClientRect(); const a=window.__rv.floorPointAt(${h2.x},${h2.y}); const p=window.__rv.plants().find(p=>/siru|bean|콩/.test(JSON.stringify(p))); const q=p&&(p.pos||p.at||p); return { a, p:q&&{x:q.x,z:q.z}, d: a&&q&&q.x!=null?Math.hypot(a.x-q.x,a.z-q.z):null }; })()`);
  ok(/여기를 눌러 걸어가/.test(s2.say) && wd && wd.d != null && wd.d <= 1.3, 'goal ㉠ 걷기 표적이 시루 쪽 바닥(시루에서 1.3m 안)', JSON.stringify({ say: s2.say, chip, 표적: h2, 시루: sp, 사람: { x: Math.round(me.x), y: Math.round(me.y) }, px: Math.round(d), wd }));
  await tap(h2.x, h2.y, 700); const w1 = await who(); await sleep(2400); const w2 = await who(), s3 = await st(), sn = await seen(); await shot('goal_walked');
  ok(Math.hypot(w2.pos.x - me.pos.x, w2.pos.z - me.pos.z) > 0.4 && sn.includes('walk'), 'goal ㉡ 그 점을 누르면 걷고 «걷기 배움»', JSON.stringify({ 걷는중: w1.walking, 옮긴거리: +Math.hypot(w2.pos.x - me.pos.x, w2.pos.z - me.pos.z).toFixed(2), sn, say: s3.say }));
  /* 다 — 쪽지가 떠 있는 채 심기 */
  const c0 = await evBox(); console.log('  심기 전', JSON.stringify(c0));
  await tapSel('#resow', 500); let got = null; for (let i = 0; i < 30; i++) { await sleep(200); const b = await evBox(); if (b.on) { got = b; await sleep(600); got = await evBox(); break; } } await shot('goal_sow');
  if (got && !got.coach) { await J(`(()=>{ localStorage.setItem('byeot.coach', JSON.stringify(JSON.parse(localStorage.getItem('byeot.coach')||'[]').filter(x=>x!=='walkOff'))); return 1; })()`); }
  ok(!!got && got.coach, 'note 판 — 쪽지와 심기 알림이 같이 떠 있다(이래야 잰다)', JSON.stringify(got));
  ok(!!got && !got.over && got.hit === 'event', 'note 심기 알림 제목이 쪽지에 안 덮임', JSON.stringify(got));
  for (let i = 0; i < 40; i++) { const b = await evBox(); if (!b.coach || !b.on) break; await sleep(300); } console.log('  쪽지 걷힌 뒤', JSON.stringify(await evBox()));
};
S1.learn = async () => {
  await load(SV.d5, S => { const q = S.firstPlay.beansprout.pots[0]; Object.assign(q, { startedOnDay: null, ageDays: 0, dliHist: [], idleSinceDay: 0, sown: true }); S.day = 0; }); await calm(); await sleep(1200);
  const a = await st(); ok(/물을 주면/.test(a.say), 'learn 판 — 물 손가락(걷기 안 배움)', JSON.stringify({ a, seen: await seen() }));
  const m = await who(); await tap(m.x, m.y, 900); const m2 = await who(); const c = await canvasTap();
  await tap(c.l + c.w * 0.42, c.t + c.h * 0.66, 2600); const m3 = await who(); const sn = await seen(); await shot('learn_walked');
  ok(m2.sel && Math.hypot(m3.pos.x - m.pos.x, m3.pos.z - m.pos.z) > 0.3, 'learn 판 — 고른 채 걸었다', JSON.stringify({ sel: m2.sel, 거리: +Math.hypot(m3.pos.x - m.pos.x, m3.pos.z - m.pos.z).toFixed(2) }));
  ok(sn.includes('walk'), 'learn 물 줄 것이 있을 때 걸어도 «걷기 배움»', JSON.stringify(sn));
  await sleep(1200); const z = await st(); ok(/물을 주면/.test(z.say) || !z.hint, 'learn 그 뒤 손가락은 여전히 물', JSON.stringify(z));
};
S1.evtap = async () => {
  await load(SV.d7, S => { const q = S.firstPlay.beansprout.pots[0]; Object.assign(q, { startedOnDay: null, ageDays: 0, dliHist: [], idleSinceDay: S.day, sown: true, harvested: false }); }, ['walk', 'walkOff']); await calm(); await sleep(1200);
  await J(`window.__byeotBannerTest([{ title:'콩나물을 다시 심었습니다', sub:'시루 1개 · 씨앗 1봉지' }])`); await sleep(900); const a = await st(), e = await evBox(); await shot('evtap_before');
  ok(a.dim && e.on && e.hit === 'event', 'evtap 판 — 울타리 켜진 채 초록 알림', JSON.stringify({ a, e }));
  await tap((e.ev[0] + e.ev[2]) / 2, e.ev[1] + 14, 500); const b = await evBox(), s2 = await st(); await shot('evtap_after');
  ok(!b.on, 'evtap ㉠ 알림을 한 번 누르면 닫힌다', JSON.stringify({ on: b.on, say: s2.say }));
  ok(/물을 주면/.test(s2.say) && s2.dim, 'evtap ㉡ 손가락 · 울타리는 그대로', JSON.stringify(s2));
  await tapSel('#navShop', 700); const s3 = await st(); ok(!s3.sheet, 'evtap ㉢ 다른 곳은 예전대로 막는다', JSON.stringify(s3));
};
S1.bagn = async () => {
  for (const [nm, mut] of [['씨앗 1 · 선물 화분 1', S => { const p = S.pots[0]; p.placedOnce = false; p.at = null; p.slotId = null; S.shop.stock = { bean_seed: 1 }; S.shop.orders = []; }], ['그대로', null]]) {
    await load(SV.d14, mut); await J(`(()=>{ window.__byeotSheet.open('bag'); return 1; })()`); await sleep(1300);
    const o = await J(`(()=>{ const n=(document.getElementById('bagCount').textContent||'').trim(); const cells=[...document.querySelectorAll('#bagGrid .baggrid .bagslot')].map(c=>({ t:c.innerText.replace(/\\s+/g,' ').slice(0,40), n:+((c.querySelector('.qty')||c.querySelector('.cnt')||{}).textContent||'').replace(/\\D/g,'')||(c.querySelector('.qty')?0:1), g:(c.closest('.baggrid').previousElementSibling||{}).textContent })); return { n, cells, stock: window.__S().shop.stock }; })()`);
    await shot('bagn_' + (mut ? 'gift' : 'd14')); const sum = o.cells.filter(c => !/채소|거둔/.test(c.g || '') && !/도착/.test(c.t)).reduce((a, c) => a + c.n, 0);
    ok(+(o.n.replace(/\D/g, '') || 0) === sum && (!mut || sum === 2), `bagn «${nm}» 가방 제목의 개수 = 보이는 칸의 합`, JSON.stringify({ 제목: o.n, 합: sum, 칸: o.cells }));
  }
};
S1.zoomev = async () => {
  await load(SV.d14); await J(`(()=>{ window.__byeotZoom.open(); return 1; })()`); await sleep(1500); await shot('zoom_open');
  const z = await J(`({ zoom:document.getElementById('stage').classList.contains('zoom'), next:(()=>{ const b=document.getElementById('next'), q=b.getBoundingClientRect(), h=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2); return { w:Math.round(q.width), hit:!!(h&&h.closest('#next')), dis:b.disabled }; })() })`);
  ok(z.zoom && z.next.hit, 'zoomev 판 — 확대한 채 [다음 날]이 눌린다', JSON.stringify(z)); const d0 = await J(`window.__S().day`); await tapSel('#next', 600);
  const log = []; let shotDone = 0;
  for (let i = 0; i < 70; i++) { const e = await evBox(); const s = await J(`({ zoom:document.getElementById('stage').classList.contains('zoom'), talk:document.getElementById('stage').classList.contains('talking'), day:window.__S().day, meal:!!(document.getElementById('mealGo')&&document.getElementById('mealGo').offsetParent) })`); const k = JSON.stringify([e.on, e.hit, s.zoom, s.talk, s.day, s.meal]); if (!log.length || log[log.length - 1].k !== k) { log.push({ k, i, t: e.t }); if (e.on && shotDone < 2) { await sleep(500); await shot('zoom_ev' + shotDone++); } } if (s.meal) { await tapSel('#mealGo', 300); } else if (i % 4 === 3) await J(`(()=>{ for (const id of ['guideClose','monthGo']) { const g=document.getElementById(id); if(g && g.offsetParent) g.click(); } return 1; })()`); await sleep(250); }
  for (const l of log) console.log('   ', l.i, l.k, l.t);
  const shown = log.filter(l => JSON.parse(l.k)[0]); ok(shown.length > 0, `zoomev 판 — 날을 넘기고(${d0}→) 알림이 섰다`, '');
  ok(shown.length > 0 && shown.some(l => JSON.parse(l.k)[1] === 'event'), 'zoomev 확대한 채 날을 넘겨도 알림이 보인다(위에 있음)', JSON.stringify(shown.map(l => l.k)));
};
S1.cut2 = async () => {
  await load(D91, seed2); const c1 = await card('pot_01'), c2 = await card('pot_02'); await shot('cut2_card'); const cb = c => (c.btns || []).find(b => /삽수/.test(b.ko));
  ok(!!cb(c1) && !cb(c1).off, 'cut2 판 — 첫 화분의 [삽수 자르기]는 산다', JSON.stringify([cb(c1), c1.note]));
  ok(!!cb(c2) && cb(c2).off === true && /먼저 온 화분부터/.test(c2.note) && /삽수/.test(c2.note), 'cut2 둘째 화분의 [삽수 자르기]는 회색 · 까닭', JSON.stringify([cb(c2), c2.note]));
};
for (const k of Object.keys(S1)) { if (ONLY.length && !ONLY.includes(k)) continue; console.log(`── ${k}`); const t0 = Date.now(); try { await S1[k](); } catch (e) { ok(false, `${k} 자가 던짐`, String(e && e.stack || e).slice(0, 300)); } console.log(`   (${Math.round((Date.now() - t0) / 1000)}초)`); }
ok(exc.length === 0, '예외 0', JSON.stringify(exc.slice(0, 4)));
console.log(bad ? `⛔ ${bad}개 FAIL / ${res.length}` : `✓ 다 통과 ${res.length}`);
await page.close(); process.exit(bad ? 1 : 0);
