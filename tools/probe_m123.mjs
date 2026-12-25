/* probe_m123.mjs — core 12-18(총괄 A8 m1 · m2 · m3) 고정 복사본에서만 · 세이브 읽기만 · 진짜 마우스
   MODE=water  m1 · 반지하 Day 0(8b2c) — 손가락 따라 시루 놓기 → [씨앗 심기] → 초록 [💧 물 주기](#waterCrop)
               ㉠ 물이 든 뒤 2초 안에 할 일 칩이 «놓은 시루에 물을 주세요»를 떠난다(그날 안에 «심고 물 주기» 끝)
   MODE=sow    m2 · 보통 판 Day 14(씨앗 0 · 시루 1 오는 중) → [다음 날] → 온 시루를 놓기(코드 놓기 손잡이 = 끌어 놓는 길)
               ㉡ 식물 시트 그 시루 줄(안 심음)에 초록 [🌱 심기]가 없다 · 씨앗 0 · 안 오는 중이면 «🛒 … 주문» 지름길
               ㉢ 지름길 → 사기 창 → [주문] 뒤 그 줄은 회색 «🌱 … 오는 중»(disabled)
               ㉣ · ㉤ 그 두 단추 글이 W 폭에서 안 잘림(scrollWidth ≤ clientWidth · 총괄 b12 MINOR)
   MODE=dot    m3 · 도감 새 칸이 있는 판(SAVE · 기본 dogamui/d5f_390) — 얼굴 밑 «📖 새 칸 n» 표지를 진짜 마우스로
               ㉣ 표지 누름(덮개가 서 있으면 셋까지)에 도감 창(#dogamPanel.on) · [나] 창은 안 열림
               ㉤ 얼굴 가운데 누름은 예전처럼 [나](#detail.on)
   예외 0 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9479', OUT = process.env.OUT || null;
const MODE = process.env.MODE || 'water', W = Number(process.env.W || 390), H = Number(process.env.H || 844);
const KW = 'C:/Users/pc/byeot-core-keep';
const SAVE = process.env.SAVE || ({ water: `${KW}/runs/f2r1/old/8b2c_banjiha.json`, sow: `${KW}/runs/pace/normal_d14_390.json`, dot: `${KW}/runs/dogamui/d5f_390.json` })[MODE];
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d !== '' ? '  → ' + d : ''}`); if (!c) bad++; return c; };
const exc = [];
const page = await launch({ width: W, height: H, dpr: 2 });
page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0]); });
await page.send('Runtime.enable');
const J = async (js) => JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify(await (${js})); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true));
const shot = async (n) => { if (OUT) { await page.shot(`${OUT}/${MODE}_${W}_${n}.png`); console.log(`  사진 ${MODE}_${W}_${n}.png`); } };
const mouse = (type, x, y, buttons) => page.send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', buttons, clickCount: 1 });
const tap = async (x, y, after = 1200) => { await mouse('mouseMoved', x, y, 0); await mouse('mousePressed', x, y, 1); await sleep(70); await mouse('mouseReleased', x, y, 0); await sleep(after); };
const center = (sel) => J(`(()=>{ const e=document.querySelector(${JSON.stringify(sel)}); if(!e) return null; const r=e.getBoundingClientRect(); if(!(r.width>0&&r.height>0)) return null; return { x:r.left+r.width/2, y:r.top+r.height/2 }; })()`);
const boot = async () => { await page.waitFor('window.__byeotBooted === true', 300000, 500); await page.waitFor('!!window.__rv', 240000, 500); await sleep(3500); };
const dlg = async () => { for (let i = 0; i < 160; i++) { const t = await J(`document.getElementById('stage').classList.contains('talking')`); if (t !== true) break; await J(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`); await sleep(350); } };
const bannerOff = async () => { for (let i = 0; i < 20; i++) { const on = await J(`document.getElementById('event').classList.contains('on')`); if (on !== true) return; await J(`(()=>{ document.getElementById('event').click(); return 1; })()`); await sleep(400); } };
const calm = async () => { await dlg(); await bannerOff(); await J(`(()=>{ const g=document.getElementById('guideClose'); if(g && g.offsetParent) g.click(); const m=document.getElementById('monthGo'); if(m && m.offsetParent) m.click(); const g2=document.getElementById('mealGo'); if(g2 && g2.offsetParent) g2.click(); return 1; })()`); await sleep(600); };   /* 밥상 창 [이대로 다음 날](mealGo)도 */
const chip = () => J(`(()=>{ const t=document.getElementById('questChipText'); return t ? (t.textContent||'').replace(/\\s+/g,' ').trim() : null; })()`);
const nextDay = async () => { const d0 = await J(`window.__S().day`); await J(`(()=>{ const b=document.getElementById('next'); if(b && !b.disabled) b.click(); return 1; })()`); for (let i = 0; i < 40; i++) { await sleep(500); await calm(); const d = await J(`window.__S().day`); if (d !== d0) return d; } return null; };

await page.goto(`${BASE}/data/balance/homes.json`);
await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(fs.readFileSync(SAVE, 'utf8'))}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
await page.goto(`${BASE}/game.html`); await boot(); await calm(); await sleep(1500);

if (MODE === 'water') {
  for (let i = 0; i < 20; i++) {   /* 시루 놓기 — 손가락이 짚는 것을 진짜 마우스로(구멍 안) */
    await calm();
    const placed = await J(`(()=>{ const b=window.__S().firstPlay.beansprout; const st=document.getElementById('stage'); return ((b&&b.pots)||[]).some(p=>p && p.slotId) && !st.classList.contains('confirming') && !st.classList.contains('placing'); })()`);   /* [확인] 단계가 끝나야 놓임 */
    const talking = await J(`document.getElementById('stage').classList.contains('talking')`);
    if (placed && !talking) break;
    let pt = await center('.hintTarget');
    if (!pt) pt = await J(`(()=>{ const d=document.getElementById('hintDim'); const v=(d&&d.dataset.hole||'').split(',').map(Number); return (d&&d.classList.contains('on')&&v.length===3) ? {x:v[0],y:v[1]} : null; })()`);
    console.log(`  [놓기 ${i}] 놓임 ${placed}${pt ? ` → 누름 ${Math.round(pt.x)},${Math.round(pt.y)}` : ''}`);
    if (pt) await tap(pt.x, pt.y, 1500); else await sleep(1000);
  }
  await calm(); await sleep(1500);
  const sow = await J(`(()=>{ const b=[...document.querySelectorAll('button')].find(b=>{ const r=b.getBoundingClientRect(); return r.width>0 && /씨앗 심기/.test(b.textContent||''); }); if(!b) return null; b.click(); return (b.textContent||'').trim(); })()`);
  console.log('  심기 누름', sow); await sleep(8000); await calm(); await sleep(1000);
  console.log('  물 앞 칩', await chip());
  const wat = await J(`(()=>{ const b=document.getElementById('waterCrop'); if(!b || b.disabled || !b.offsetParent) return null; b.click(); return (b.textContent||'').trim(); })()`);
  console.log('  물 누름', wat);
  let wd = null; const t0 = Date.now();
  for (let i = 0; i < 40; i++) { await sleep(300); wd = await J(`(()=>{ const b=window.__S().firstPlay.beansprout; return ((b&&b.pots)||[]).some(p=>p && p.startedOnDay != null); })()`); if (wd) break; }   /* 물 든 시루 = startedOnDay(first_play §needsWater) */
  const tw = Date.now() - t0; await sleep(2000);
  const c1 = await chip();
  const talk = await J(`document.getElementById('stage').classList.contains('talking')`);
  await shot('after_water');
  ok(wd === true && !!c1 && !/물을 주세요/.test(c1), '㉠ 초록 [물 주기] 뒤 2초 안에 할 일 칩이 «물을 주세요»를 떠남', JSON.stringify({ wat, wateredAfterMs: tw, chip: c1, talking: talk }));
  await calm(); console.log('  대사 뒤 칩', await chip());
} else if (MODE === 'sow') {
  console.log('  다음 날 →', await nextDay());
  const r = await J(`(async()=>{ const tries=[]; for (const id of ['banjiha-dresser:1','banjiha-dresser:0','banjiha-dresser:2','banjiha-desk:0','banjiha-desk:1','banjiha-shelf:0','banjiha-shelf:1']) { const q=window.__byeotCommitPlace('beansprout', id); tries.push([id, q && q.ok, q && q.why]); if (q && q.ok) break; } await new Promise(res=>setTimeout(res,800)); const b=window.__S().firstPlay.beansprout; return { tries, pots: ((b&&b.pots)||[]).map(p=>[p.id, p.slotId||null]) }; })()`);
  console.log('  코드 시루 놓기', JSON.stringify(r)); await calm(); await sleep(800); await calm();
  await J(`(()=>{ window.__byeotSheet.open('plants'); return 1; })()`); await sleep(1500);
  const rows = () => J(`(()=>{ return [...document.querySelectorAll('#sheet .siru[data-siru]')].map(e=>({ id:e.dataset.siru, unsown: /아직 안 심었습니다/.test(e.textContent||''), btns:[...e.querySelectorAll('button')].map(b=>({ act:b.dataset.act, dis:!!b.disabled, ko:(b.textContent||'').trim(), clip: b.scrollWidth > b.clientWidth + 1, w: Math.round(b.clientWidth) })) })); })()`);   /* clip — 글이 단추 폭을 넘어 말줄임(총괄 b12 MINOR) */
  const seeds = await J(`(()=>{ const s=window.__S().shop||{}; const inv=s.inventory||s.stock||{}; return { bean: inv.bean_seed, orders:(s.orders||[]).map(o=>o.itemId) }; })()`);
  let rs = await rows();
  const un = (rs || []).filter(x => x.unsown);
  await J(`(()=>{ const e=[...document.querySelectorAll('#sheet .siru[data-siru]')].find(x=>/아직 안 심었습니다/.test(x.textContent||'')); if (e) e.scrollIntoView({block:'center'}); return 1; })()`); await sleep(700);   /* 사진에 그 줄이 보이게 */
  await shot('sheet_before_order');
  const greenPlant = un.some(x => x.btns.some(b => b.act === 'plant' && !b.dis));
  ok(un.length >= 1 && !greenPlant && un.every(x => x.btns.some(b => b.act === 'buyseed' && /주문/.test(b.ko))), '㉡ 안 심은 줄에 초록 [🌱 심기] 없음 · «🛒 … 주문» 지름길(씨앗 0 · 안 오는 중)', JSON.stringify({ seeds, un }));
  const fit = un.length ? await J(`(()=>{ const b=document.querySelector('#sheet .siru[data-siru="${un[0].id}"] button[data-act="buyseed"]'); if (!b) return null; const cs=getComputedStyle(b); const room=b.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight); const cv=document.createElement('canvas').getContext('2d'); cv.font=cs.font; const m={}; for (const t of ['🛒 콩 씨앗 주문 · 500원','🛒 씨앗 주문','🛒 주문','🌱 콩 씨앗이 오는 중','🌱 씨앗 오는 중','🌱 오는 중','🌱 씨앗 없음 — [상점]','🌱 씨앗 없음']) m[t]=Math.round(cv.measureText(t).width); return { room: Math.round(room), w: b.clientWidth, m }; })()`) : null;
  console.log('  글 폭', JSON.stringify(fit));
  ok(un.length >= 1 && un.every(x => x.btns.every(b => !b.clip)), `㉣ ${W} 폭 — 안 심은 줄 단추 글이 안 잘림(주문 지름길)`, JSON.stringify(un.map(x => x.btns)));
  const sc = un.length ? await center(`#sheet .siru[data-siru="${un[0].id}"] button[data-act="buyseed"]`) : null;
  if (sc) { await J(`(()=>{ const b=document.querySelector('#sheet .siru[data-siru="${un[0].id}"] button[data-act="buyseed"]'); b.scrollIntoView({block:'center'}); return 1; })()`); await sleep(700); }
  const sc2 = un.length ? await center(`#sheet .siru[data-siru="${un[0].id}"] button[data-act="buyseed"]`) : null;
  if (sc2) await tap(sc2.x, sc2.y, 1500);
  const bp = await J(`document.getElementById('buyPanel').classList.contains('on')`);
  if (bp) { await J(`(()=>{ document.getElementById('buyGo').click(); return 1; })()`); await sleep(1500); await calm(); }
  await J(`(()=>{ if (!document.getElementById('sheet').classList.contains('open')) window.__byeotSheet.open('plants'); window.__redraw && window.__redraw(); return 1; })()`); await sleep(1500);
  rs = await rows();
  const un2 = (rs || []).filter(x => x.unsown);
  const seeds2 = await J(`(()=>{ const s=window.__S().shop||{}; return (s.orders||[]).map(o=>o.itemId); })()`);
  await J(`(()=>{ const e=[...document.querySelectorAll('#sheet .siru[data-siru]')].find(x=>/아직 안 심었습니다/.test(x.textContent||'')); if (e) e.scrollIntoView({block:'center'}); return 1; })()`); await sleep(700);   /* 사진에 그 줄이 보이게 */
  await shot('sheet_after_order');
  ok(bp === true && un2.length >= 1 && un2.every(x => x.btns.some(b => b.dis && /오는 중/.test(b.ko)) && !x.btns.some(b => b.act === 'plant' && !b.dis)), '㉢ 지름길 → 사기 창 → [주문] 뒤 그 줄은 회색 «🌱 … 오는 중»', JSON.stringify({ bp, orders: seeds2, un2 }));
  ok(un2.length >= 1 && un2.every(x => x.btns.every(b => !b.clip)), `㉤ ${W} 폭 — 주문 뒤 «오는 중» 단추 글이 안 잘림`, JSON.stringify(un2.map(x => x.btns)));
} else {
  const st = () => J(`(()=>{ const m=document.getElementById('meChip'), d=document.getElementById('hintDim'); const r=m.getBoundingClientRect(); return { dot: m.classList.contains('dgDot'), dg: m.getAttribute('data-dg'), rect: { l:r.left, t:r.top, w:r.width, h:r.height, b:r.bottom }, dim: !!(d && d.classList.contains('on')), dogam: document.getElementById('dogamPanel').classList.contains('on'), detail: document.getElementById('detail').classList.contains('on') }; })()`);
  const s0 = await st();
  ok(s0.dot === true, '판에 «📖 새 칸» 표지가 있다 — 없으면 못 잼', JSON.stringify(s0));
  await shot('dot_before');
  const bx = s0.rect.l + s0.rect.w / 2, by = s0.rect.b + 8;
  const hit = await J(`(()=>{ const e=document.elementFromPoint(${bx}, ${by}); return e ? (e.id || e.className || e.tagName) : null; })()`);
  let s1 = null, n = 0;
  for (n = 1; n <= 3; n++) { await tap(bx, by, 1300); s1 = await st(); if (s1.dogam || s1.detail) break; }
  await shot('dot_after');
  ok(s1.dogam === true && s1.detail === false, '㉣ 표지 누름에 도감 창 · [나] 안 열림', JSON.stringify({ hit, taps: n, dim0: s0.dim, s1 }));
  await J(`(()=>{ const c=document.getElementById('dogamClose'); if(c && c.offsetParent) c.click(); const x=document.getElementById('dClose'); if(x && x.offsetParent) x.click(); return 1; })()`); await sleep(1500);
  let s2 = null;
  for (n = 1; n <= 3; n++) { await tap(s0.rect.l + s0.rect.w / 2, s0.rect.t + s0.rect.h / 2, 1300); s2 = await st(); if (s2.dogam || s2.detail) break; }
  ok(s2.detail === true && s2.dogam === false, '㉤ 얼굴 가운데 누름은 예전처럼 [나]', JSON.stringify({ taps: n, s2 }));
  await shot('face_after');
}
ok(exc.length === 0, '예외 0', JSON.stringify(exc.slice(0, 3)));
console.log(bad ? `⛔ ${bad}개 FAIL` : '✓ 다 통과');
await page.close(); process.exit(bad ? 1 : 0);
