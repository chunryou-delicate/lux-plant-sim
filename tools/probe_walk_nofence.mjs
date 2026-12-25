/* probe_walk_nofence.mjs — core 12-18(총괄 A8 B · 성급 360) 걷기 손가락 울타리 (고정 복사본에서만 · 세이브 읽기만 · 진짜 마우스)
   판: 반지하 Day 0(8b2c_banjiha · 가방에 시루 하나 · 아직 안 놓음)
   걸음: 손가락 따라 시루 놓기 → 캐릭터는 안 누르고 [씨앗 심기] · [물 주기](코드 누름) → 진짜 마우스로 [가방] → [다음 날] 둘 → [상점] → 시루 [주문]
   ㉠ 시루를 놓은 뒤 손가락은 걷기(«내 캐릭터를 눌러 보세요») · 덮개(#hintDim.on) 없음
   ㉡ Day 0 [가방] 한 번 누름에 열림 · 막힌 줄(«… 누르면 눌립니다») 없음
   ㉢ Day 2 손가락은 아직 걷기(가르침은 남음) · 덮개 없음
   ㉣ Day 2 [상점] 한 번 누름에 열림 · 막힌 줄 없음 · 그때 손가락(닫는 문)도 덮개 없음
   ㉤ 상점 시루 [주문] 한 번 누름에 사기 창(#buyPanel.on)
   ㉥ 걷기 가르침은 그대로 돈다 — 캐릭터 누름 → «여기를 눌러 걸어가 보세요» → 바닥 누름 → 걸음 → coach walk 배움 → 손가락이 걷기를 떠남
   예외 0 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9479', OUT = process.env.OUT || null;
const W = Number(process.env.W || 360), H = Number(process.env.H || 780);
const SAVE = process.env.SAVE || 'C:/Users/pc/byeot-core-keep/runs/f2r1/old/8b2c_banjiha.json';
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d !== '' ? '  → ' + d : ''}`); if (!c) bad++; return c; };
const exc = [];
const page = await launch({ width: W, height: H, dpr: 2 });
page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0]); });
await page.send('Runtime.enable');
const J = async (js) => JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify(await (${js})); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true));
const shot = async (n) => { if (OUT) { await page.shot(`${OUT}/${W}_${n}.png`); console.log(`  사진 ${W}_${n}.png`); } };
const mouse = (type, x, y, buttons) => page.send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', buttons, clickCount: 1 });
const tap = async (x, y, after = 1200) => { await mouse('mouseMoved', x, y, 0); await mouse('mousePressed', x, y, 1); await sleep(70); await mouse('mouseReleased', x, y, 0); await sleep(after); };
const center = (sel) => J(`(()=>{ const e=document.querySelector(${JSON.stringify(sel)}); if(!e) return null; const r=e.getBoundingClientRect(); if(!(r.width>0&&r.height>0)) return null; return { x:r.left+r.width/2, y:r.top+r.height/2 }; })()`);
const boot = async () => { await page.waitFor('window.__byeotBooted === true', 300000, 500); await page.waitFor('!!window.__rv', 240000, 500); await sleep(3500); };
const dlg = async () => { for (let i = 0; i < 160; i++) { const t = await J(`document.getElementById('stage').classList.contains('talking')`); if (t !== true) break; await J(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`); await sleep(350); } };
const bannerOff = async () => { for (let i = 0; i < 20; i++) { const on = await J(`document.getElementById('event').classList.contains('on')`); if (on !== true) return; await J(`(()=>{ document.getElementById('event').click(); return 1; })()`); await sleep(400); } };
const calm = async () => { await dlg(); await bannerOff(); await J(`(()=>{ const g=document.getElementById('guideClose'); if(g && g.offsetParent) g.click(); const m=document.getElementById('monthGo'); if(m && m.offsetParent) m.click(); return 1; })()`); await sleep(600); };   /* 첫 달 가계부(Day 2 아침)도 [알겠습니다] */
const finger = () => J(`(()=>{ const h=document.getElementById('hint'), d=document.getElementById('hintDim'), t=document.querySelector('.hintTarget'), sh=document.getElementById('sheet'); const L=window.__hintLast||{};
  const tab=[...document.querySelectorAll('#sheet [role="tab"]')].find(x=>x.getAttribute('aria-selected')==='true');
  let walk=null; try { walk=JSON.parse(localStorage.getItem('byeot.coach')||'[]').includes('walk'); } catch(e) { walk=null; }
  return { on: !!(h && h.classList.contains('on')), id: L.id || null, say: (h && h.querySelector('.say') || {}).textContent || null, target: t ? (t.id || t.className) : null,
    dim: !!(d && d.classList.contains('on')), day: window.__S().day, sheet: !!(sh && sh.classList.contains('open')), tab: tab ? tab.id : null,
    buy: !!(document.getElementById('buyPanel')||{classList:{contains:()=>false}}).classList.contains('on'), learned: walk }; })()`);
const WALK = /내 캐릭터를 눌러|눌러 걸어가 보세요/, FENCE = /누르면 (풀|눌)립니다/;
const btnByText = (re) => `[...document.querySelectorAll('button')].find(b=>{ const r=b.getBoundingClientRect(); return r.width>0 && r.height>0 && ${re}.test(b.textContent||''); })`;
const codeClick = (re) => J(`(()=>{ const b=${btnByText(re)}; if(!b) return null; b.click(); return (b.textContent||'').trim().slice(0,30); })()`);
const nextDay = async () => { const d0 = (await finger()).day; await J(`(()=>{ const b=document.getElementById('next'); if(b && !b.disabled) b.click(); return 1; })()`); for (let i = 0; i < 40; i++) { await sleep(500); await calm(); const f = await finger(); if (f.day !== d0) return f.day; } return null; };

await page.goto(`${BASE}/data/balance/homes.json`);
await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(fs.readFileSync(SAVE, 'utf8'))}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
await page.goto(`${BASE}/game.html`); await boot(); await calm(); await sleep(1500);

/* 시루 놓기 — 손가락이 짚는 것을 진짜 마우스로(구멍 안이라 안 막힘) */
let f = null;
for (let i = 0; i < 20; i++) {
  await calm(); f = await finger();
  if (f.on && WALK.test(f.say || '')) break;
  const placed = await J(`(()=>{ const b=window.__S().firstPlay.beansprout; return ((b&&b.pots)||[]).some(p=>p && p.slotId); })()`);
  let pt = f.target ? await center('.hintTarget') : null;
  if (!pt) pt = await J(`(()=>{ const d=document.getElementById('hintDim'); const v=(d&&d.dataset.hole||'').split(',').map(Number); return (d&&d.classList.contains('on')&&v.length===3) ? {x:v[0],y:v[1]} : null; })()`);
  console.log(`  [놓기 ${i}] 놓임 ${placed} · 손가락 ${f.id} «${f.say}»${pt ? ` → 누름 ${Math.round(pt.x)},${Math.round(pt.y)}` : ''}`);
  if (pt) await tap(pt.x, pt.y, 1500); else await sleep(1000);
}
await sleep(1500); f = await finger();
ok(f.on && WALK.test(f.say || '') && f.dim === false, '㉠ 시루를 놓은 뒤 걷기 손가락 · 덮개 없음', JSON.stringify(f));
await shot('d0_walk');

const bag = await center('#openBag');
await tap(bag.x, bag.y);
f = await finger();
ok(f.sheet && f.tab === 'tabBag' && !FENCE.test(f.say || ''), '㉡ Day 0 [가방] 한 번 누름에 열림 · 막힌 줄 없음', JSON.stringify(f));
await shot('d0_bag');
await J(`(()=>{ window.__byeotSheet.close(); return 1; })()`); await sleep(1200);

/* 성급한 사람 — 캐릭터를 안 누르고 심고 물 준다(코드 누름 · 울타리와 상관없는 손) */
const sow = await codeClick('/씨앗 심기/'); console.log('  심기 누름', sow); await sleep(7000); await calm();
const wat = await J(`(()=>{ const b=document.getElementById('waterCrop'); if(!b || b.disabled || !b.offsetParent) return null; b.click(); return (b.textContent||'').trim(); })()`); console.log('  물 누름', wat); await sleep(7000); await calm();
for (let k = 0; k < 2; k++) { await J(`(()=>{ window.__byeotSheet.close(); return 1; })()`); await sleep(600); console.log('  다음 날 →', await nextDay()); }
await J(`(()=>{ window.__byeotSheet.close(); return 1; })()`); await sleep(2500);
f = await finger();
ok(f.day >= 2 && f.on && WALK.test(f.say || '') && f.dim === false, '㉢ Day 2 손가락은 아직 걷기 · 덮개 없음', JSON.stringify(f));
await shot('d2_walk');

const shop = await center('#navShop');
await tap(shop.x, shop.y, 1500);
f = await finger();
ok(f.sheet && f.tab === 'tabShop' && !FENCE.test(f.say || '') && f.dim === false, '㉣ Day 2 [상점] 한 번 누름에 열림 · 막힌 줄 없음 · 덮개 없음', JSON.stringify(f));
await shot('d2_shop');
const siru = await J(`(()=>{ const b=document.querySelector('[data-buy="siru"]'); if(!b) return null; b.scrollIntoView({block:'center'}); return 1; })()`);
await sleep(900);
const sb = siru ? await center('[data-buy="siru"]') : null;
if (sb) await tap(sb.x, sb.y, 1500);
f = await finger();
ok(!!sb && f.buy === true && !FENCE.test(f.say || ''), '㉤ 시루 [주문] 한 번 누름에 사기 창', JSON.stringify({ sb, f }));
await shot('d2_buy');
await J(`(()=>{ const x=document.getElementById('buyCancel')||${btnByText('/닫기|취소/')}; if(x) x.click(); window.__byeotSheet.close(); return 1; })()`); await sleep(1500);

/* 걷기 가르침이 그대로 도나 */
const who = await J(`(()=>{ const c=(window.__rv.characters()||[]).find(x=>x&&x.walkable); if(!c) return null; const p=window.__rv.screenPosOf(c.id); const r=document.getElementById('roomCanvas').getBoundingClientRect(); return p ? {x:r.left+p.x, y:r.top+p.y} : null; })()`);
if (who) await tap(who.x, who.y, 1500);
const f5a = await finger();
const flo = await J(`(()=>{ const r=document.getElementById('roomCanvas').getBoundingClientRect(); return {x:r.left+r.width*0.42, y:r.top+r.height*0.66}; })()`);
await tap(flo.x, flo.y, 5000);
const f5b = await finger();
ok(!!who && /걸어가 보세요/.test(f5a.say || '') && f5b.learned === true && !WALK.test(f5b.say || ''), '㉥ 걷기 가르침 — 캐릭터 → «걸어가 보세요» → 바닥 → 배움 · 손가락이 떠남', JSON.stringify({ who, f5a, f5b }));
await shot('d2_walked');
ok(exc.length === 0, '예외 0', JSON.stringify(exc.slice(0, 3)));
console.log(bad ? `⛔ ${bad}개 FAIL` : '✓ 다 통과');
await page.close(); process.exit(bad ? 1 : 0);
