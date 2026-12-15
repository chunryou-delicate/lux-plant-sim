/* tools/probe_l1_false_text.mjs — L1-① 거짓 글 묶음(core 12-15 · 총괄 13:47 · plan d8b83cb0 장부 · 글 plan-to-core-critic7 §6 · §7 ① · §9 · 8C12 셈) · 390 · 사람 손
   판(세이브 읽기만 · 손질은 이 자의 메모리 안에서만)
     T 투룸 가게 첫날(tworoom_shop_first) — 7P2
       ㉮ [상점] [몬스테라 내놓기] 진짜 탭 → #sellHint «… (위 중고 거래 칸에서 내릴 수 있습니다)» · «아래에서» 0 · 참인 조건: 중고 거래 칸(#marketBox)이 그 줄보다 위
       ㉯ 연락 날을 내일로(d100a · u2_deal_finger 와 같은 손) [다음 날] → «연락이 왔습니다. 위 중고 거래 칸에서 거래하세요»
     R 원룸 Day 445(ready_d445 · 곳간에 콩나물 · 무순 판) — 7P5
       ㉰ [상점] [보유 채소 팔기] 진짜 탭 → 팔기 창 «남는 채소부터, 먼저 거둔 것부터 나갑니다» · «한 판 = 시루 · 재배판 하나를 한 번 거둔 몫 · 무게는 판마다 다릅니다» · 창 안 · 겹침 0
       ㉱ [그만두기] → [가방] 콩나물 칸 진짜 탭 → «한 판 = 시루 하나를 …» · (무순 칸이 있으면) 무순 칸 → «한 판 = 재배판 하나를 …»
     O 원룸 S Day 97(saveS_d97 · critic8_e ㉱ 와 같은 손질: 작물을 다 이삿짐으로) — 8C12
       ㉲ [가방] 이삿짐 콩나물 칸을 방으로 터치 끌기(받는 자리를 끌며 찾음) → 배너 «… · 가방에 이삿짐 N개 남음» N = 콩나물 + 무순 이삿짐 − 1(가방 칸 ×수로 셈)
           (12-15 core — 배너는 끌어 놓기 길(§place opt.potId → §boxPlacedBanner)에만 선다 · 칸 누르기 → [확인] 길은 이 배너가 없다(작업 전부터 · 총괄에 알림))
     M 이사 다음 날 원룸(moved_8aa170ce) — 7P3 ①
       (12-15 core 바꿈 — 첫 판 moved_8aa170ce 는 이삿짐 칸뿐이라 판이 안 섬) 원룸 S Day 97(saveS_d97) · 손질: 작물 용기를 안 놓인 빈 용기로(메모리 안)
       ㉳ M1 시루 · 재배판 둘 다 → 문 말 «시루 · 재배판을 놓으세요» · ㉴ 가방 손가락 시루 칸 «시루를 놓고 …»
       ㉴ M2 재배판만 → 가방 손가락 재배판 칸 «재배판을 놓고 씨앗을 심으세요 — 처음처럼» · 문 말 «재배판을 놓으세요»
   예외 0 · J 단언엔 !탈 · 빨강 먼저: 작업 전 판(U12 판 fm203) */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9451', OUT = process.env.OUT || null;
const SAVE_T = process.env.SAVE_T || 'C:/Users/pc/byeot-core-keep/critic8/tworoom_shop_first.json';
const SAVE_R = process.env.SAVE_R || 'C:/Users/pc/byeot-core-keep/critic8/ready_d445.json';
const SAVE_O = process.env.SAVE_O || 'C:/Users/pc/byeot-core-keep/critic6/saveS_d97.json';
const SAVE_M = process.env.SAVE_M || 'C:/Users/pc/byeot-core-keep/u2e/moved_8aa170ce.json';
const ONLY = (process.env.ONLY || 'TROM').toUpperCase();
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d ? '  → ' + d : ''}`); if (!c) bad++; return c; };
for (const f of [SAVE_T, SAVE_R, SAVE_O, SAVE_M]) if (!fs.existsSync(f)) { ok(false, '세이브 없음', f); process.exit(1); }
const exc = [];
let page = null;
const J = async (js) => JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify(await (${js})); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true, 120000));
const boot = async (raw, tag) => {
  if (page) { try { await page.close(); } catch (e) { console.log('  (탭 닫기 탈)', e.message); } }
  page = await launch({ width: 390, height: 844, dpr: 2 });
  page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0].slice(0, 200)); });
  await page.send('Runtime.enable');
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__byeotSkipDayAnim=true;` });
  console.log(`  · boot ${tag} ${new Date().toTimeString().slice(0, 8)}`);
  await page.goto(`${BASE}/data/balance/homes.json`);
  await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(raw)}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
  await page.goto(`${BASE}/game.html`); await page.waitFor('window.__byeotBooted === true', 300000, 500); await page.waitFor('!!window.__rv', 240000, 500); await sleep(4000);
};
const mev = (type, x, y, buttons) => page.send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', buttons, clickCount: 1 });
const tapAt = async (x, y) => { await mev('mouseMoved', x, y, 0); await mev('mousePressed', x, y, 1); await sleep(60); await mev('mouseReleased', x, y, 0); };
/* 진짜 탭 — 맨 위 요소가 그 단추이고 자리가 멎은 뒤에만 */
const tapFind = async (findJs) => {
  const at = () => J(`(()=>{ const b=(${findJs}); if (!b) return null; b.scrollIntoView({ block: 'center' }); const q=b.getBoundingClientRect(); const x=q.left+q.width/2, y=q.top+q.height/2; const t=document.elementFromPoint(x,y);
    return { x, y, hit: !!(t && (t===b || b.contains(t))), dis: !!b.disabled, text: (b.textContent||'').trim().replace(/\\s+/g,' ').slice(0,30) }; })()`);
  let r = null;
  for (let k = 0; k < 15; k++) { const a = await at(); await sleep(300); const b = await at(); r = b; if (!a || !b || b.탈) continue; if (b.hit && !b.dis && b.y > 10 && b.y < 834 && Math.abs(a.y - b.y) < 2) break; }
  if (r && r.hit && !r.dis) await tapAt(r.x, r.y);
  return r;
};
const talk = async (max = 160) => { for (let i = 0; i < max; i++) { const t = await J(`document.getElementById('stage').classList.contains('talking')`); if (t !== true) return i;
  await page.eval(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`, false); await sleep(200); } return max; };
const bannerOff = async () => { for (let i = 0; i < 20; i++) { const on = await J(`document.getElementById('event').classList.contains('on')`); if (on !== true) return; await J(`(()=>{ document.getElementById('event').click(); return 1; })()`); await sleep(350); } };
const shut = async () => { for (let i = 0; i < 8; i++) { const r = await J(`(()=>{ const p=document.querySelector('.pop.on'); if(!p) return 'none'; if (p.id==='evPanel') { const b=p.querySelector('button'); if (b) { b.click(); return 'ev'; } }
    if (p.id==='monthPanel') { const c=document.getElementById('monthClose'); if (c) { c.click(); return 'month'; } }
    if (p.id==='questPanel') { const g=document.getElementById('questGo'); if (g) { g.click(); return 'quest'; } }
    const x=p.querySelector('.close,[data-close],button.ghost,button.no,button.cancel'); if(x){ x.click(); return p.id; } return 'stuck:' + p.id; })()`); if (r === 'none' || /^stuck/.test(r)) return r; await sleep(350); } return 'many'; };
const quiet = async () => { await talk(); await bannerOff(); await shut(); await talk(); };
const HINT = `(()=>{ const h=document.getElementById('hint'); const on=!!(h && h.classList.contains('on') && getComputedStyle(h).display!=='none'); const t=document.querySelector('.hintTarget');
  const s=h && h.querySelector('.say'); return { on, say: on ? ((s && s.textContent) || h.textContent || '').replace(/\\s+/g,' ').trim().slice(0,50) : '', target: on && t ? (t.id || t.getAttribute('data-place') || String(t.className).slice(0,30)) : null }; })()`;
/* 가방 칸 ×수 — data-place 마다(시루 · 재배판 칸은 id) */
const BAG = `(()=>{ const g=document.getElementById('bagGrid'); if (!g) return null; const o={};
  for (const c of g.querySelectorAll('.bagslot')) { const th=c.querySelector('img.thumb[id]'); const k=c.getAttribute('data-place') || (th && th.id) || (c.getAttribute('data-crop') ? 'crop:' + c.getAttribute('data-crop') : null) || (c.getAttribute('data-potbag') ? 'pot' : null) || (c.getAttribute('data-furnbag') != null ? 'furn' : null) || (c.title || '?');
    const q=c.querySelector('.qty'); const n=q ? parseInt((q.textContent||'').replace(/[^0-9]/g,''),10) : 1; o[k]=(o[k]||0)+(Number.isFinite(n)?n:1); }
  for (const id of ['cropThumb','musunThumb']) { const t=document.getElementById(id); const c=t && t.closest('.bagslot'); if (c && g.contains(c)) { const q=c.querySelector('.qty'); o[id]=q ? parseInt((q.textContent||'').replace(/[^0-9]/g,''),10) : 1; } }
  return o; })()`;
const openBag = async () => { await J(`(()=>{ window.__byeotSheet.open('bag'); return 1; })()`); await sleep(1300); };
const closeSheet = async () => { await J(`(()=>{ window.__byeotSheet.close(); return 1; })()`); await sleep(1200); try { await J(`(()=>{ window.__byeotHint && window.__byeotHint(); return 1; })()`); } catch (e) { void e; } await sleep(900); };
/* 사람 손 터치 끌기 — 가방 칸에서 방으로 · 받는 자리(window.__drag.best.ok)를 끌며 찾고 거기서 뗀다(probe_bagdrag_commit 손 그대로) */
const dragBoxTo = async (sel) => {
  try { await page.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 }); } catch (e) { void e; }
  const at0 = () => J(`(()=>{ const e=document.querySelector(${JSON.stringify(sel)}); if (!e) return null; e.scrollIntoView({block:'center'}); const r=e.getBoundingClientRect(); return { x: Math.round(r.left+r.width/2), y: Math.round(r.top+r.height/2) }; })()`);
  await at0(); await sleep(400); const c = await at0();
  if (!c || c.탈) return { ok: false, why: '칸 없음' };
  const P = { radiusX: 12, radiusY: 12, force: 1, id: 1 }, tch = (type, x, y) => page.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ ...P, x, y }] });
  await tch('touchStart', c.x, c.y); await sleep(110);
  /* 원룸은 방바닥에 시루를 못 놓는다(state §ONEROOM_FLOOR_KO) — 놓인 가구 윗면 점(게임 §topGridSpot 과 같은 셈 · __rv.worldToScreen)을 먼저 지난다 */
  const furn = await J(`(()=>{ const rv=window.__rv, cv=document.getElementById('roomCanvas'); if (!rv || !cv || typeof rv.worldToScreen!=='function') return []; const c=cv.getBoundingClientRect(), out=[];
    for (const f of ((rv.furniture && rv.furniture()) || [])) { if (!f || !f.size || !(f.size.h > 0.15)) continue; const r=(f.rot||0)*Math.PI/180, cs=Math.cos(r), sn=Math.sin(r);
      for (const a of [0, -0.25, 0.25]) for (const b of [0, -0.25, 0.25]) { const lx=a*f.size.w, lz=b*f.size.d; let p=null; try { p=rv.worldToScreen(f.x+lx*cs+lz*sn, (f.y||0)+f.size.h+0.004, f.z-lx*sn+lz*cs); } catch (e) { p=null; }
        if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) { const x=Math.round(c.left+p.x), y=Math.round(c.top+p.y); if (x > 8 && x < 382 && y > 60 && y < 800) out.push({ x, y }); } } }
    return out; })()`);
  const room = await J(`(()=>{ try { return window.__S().home.room; } catch (e) { return null; } })()`);
  const grid = []; for (const fy of [0.59, 0.5, 0.66, 0.42, 0.72, 0.36]) for (const x of [195, 140, 250, 90, 300]) grid.push({ x, y: Math.round(844 * fy) });
  const cand = [...(Array.isArray(furn) ? furn : []), ...grid];
  let at = { x: c.x, y: c.y }, got = null, seen = null;
  scan: for (const t of cand) {   /* 이름표 — 찾으면 고리를 빠진다 */
    for (let i = 1; i <= 6; i++) { await tch('touchMove', Math.round(at.x + (t.x - at.x) * i / 6), Math.round(at.y + (t.y - at.y) * i / 6)); await sleep(45); }
    at = t; await sleep(160);
    seen = await J(`(()=>{ const d=window.__drag||{}; return { on: !!d.on, what: d.what||null, ok: !!(d.best && d.best.ok), top: !!(d.best && d.best.onUid != null), lab: ((document.getElementById('dropLabel')||{}).textContent||'').trim().slice(0,40) }; })()`);
    if (seen && seen.ok && (seen.top || room !== 'oneroom')) { got = { ...t, ...seen }; break scan; }
    if (seen && !seen.on) break scan;
  }
  await tch('touchEnd'); await sleep(1500);
  return { ok: !!got, from: c, at: got, last: seen, room, furnPts: Array.isArray(furn) ? furn.length : furn };
};
const confirmIfBar = async () => { for (let i = 0; i < 10; i++) { const r = await J(`(()=>{ const c=document.getElementById('placeConfirm'); const on=!!(c && (c.classList.contains('on') || (c.offsetParent && getComputedStyle(c).display!=='none'))); return on; })()`); if (r === true) { await tapFind(`document.getElementById('placeOk')`); await sleep(1500); return true; } await sleep(300); } return false; };
const OLD_DOOR = '이제 식물과 시루를 놓으세요';

/* ═══ T — 7P2 ═══ */
if (ONLY.includes('T')) {
  await boot(fs.readFileSync(SAVE_T, 'utf8'), 'T'); await quiet();
  await J(`(()=>{ window.__byeotSheet.open('shop'); return 1; })()`); await sleep(1300);
  const t1 = await tapFind(`document.getElementById('sellPlant')`); await sleep(900);
  if (await J(`!!(document.getElementById('varieAsk')||{classList:{contains:()=>false}}).classList.contains('on')`) === true) { await tapFind(`document.getElementById('varieAskGo')`); await sleep(1200); }
  await talk();
  await J(`(()=>{ window.__byeotSheet.open('shop'); return 1; })()`); await sleep(1300);
  const SH = `(()=>{ const h=document.getElementById('sellHint'), m=document.getElementById('marketBox'); const hr=h && h.getBoundingClientRect(), mr=m && m.getBoundingClientRect();
    return { text: h ? (h.textContent||'').trim() : null, mShown: !!(m && m.offsetParent), mTop: mr ? Math.round(mr.top) : null, hTop: hr ? Math.round(hr.top) : null }; })()`;
  const s1 = await J(SH);
  if (OUT) await page.shot(`${OUT}/390_l1_7p2_listed.png`);
  console.log('  [내놓은 뒤]', JSON.stringify({ t1, s1 }));
  ok(!s1.탈 && /\(위 중고 거래 칸에서 내릴 수 있습니다\)$/.test(s1.text || '') && !/아래에서/.test(s1.text || '') && s1.mShown && s1.mTop < s1.hTop,
     '㉮ 7P2 내놓은 뒤 «(위 중고 거래 칸에서 내릴 수 있습니다)» · «아래에서» 0 · 중고 거래 칸이 그 줄 위', JSON.stringify(s1));
  await J(`(()=>{ const S=window.__S(); for (const l of (S.shop.listings||[])) if (l.kind==='pot') l.contactOnDay = S.day + 1; return 1; })()`);
  await J(`(()=>{ window.__byeotSheet.close(); return 1; })()`); await sleep(600);
  await page.eval(`(()=>{ const b=document.getElementById('next'); b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); b.click(); return 1; })()`, false);
  await sleep(1500); await page.eval(`(()=>{ const g=document.getElementById('mealGo'); if (g && g.offsetParent) g.click(); return 1; })()`, false);
  await sleep(3000); await quiet(); await sleep(1500); await quiet();
  await J(`(()=>{ window.__byeotSheet.open('shop'); return 1; })()`); await sleep(1300);
  const s2 = await J(SH), st = await J(`(()=>{ const S=window.__S(); return (S.shop.listings||[]).filter(l=>l.kind==='pot').map(l=>l.status); })()`);
  if (OUT) await page.shot(`${OUT}/390_l1_7p2_contacted.png`);
  console.log('  [연락 뒤]', JSON.stringify({ s2, st }));
  ok(!s2.탈 && /연락이 왔습니다\. 위 중고 거래 칸에서 거래하세요$/.test(s2.text || '') && !/아래에서/.test(s2.text || '') && s2.mShown && s2.mTop < s2.hTop, '㉯ 7P2 연락 온 뒤 «연락이 왔습니다. 위 중고 거래 칸에서 거래하세요» · 중고 거래 칸이 위', JSON.stringify({ s2, st }));
}

/* ═══ R — 7P5 ═══ */
if (ONLY.includes('R')) {
  await boot(fs.readFileSync(SAVE_R, 'utf8'), 'R'); await quiet();
  const PP = `(()=>{ const p=document.getElementById('pantryPanel'); const on=!!(p && p.classList.contains('on')); const card=p && p.querySelector('.popcard'); const cr=card && card.getBoundingClientRect();
    const subs=[...(card ? card.querySelectorAll('.psub') : [])].map(e=>{ const r=e.getBoundingClientRect(); return { id: e.id || '', t: (e.textContent||'').trim(), in: !!cr && r.left>=cr.left-0.5 && r.right<=cr.right+0.5 && r.top>=cr.top-0.5 && r.bottom<=cr.bottom+0.5, sw: e.scrollWidth, cw: e.clientWidth }; });
    return { on, title: on ? (document.getElementById('pantryTitle').textContent||'') : '', subs }; })()`;
  await J(`(()=>{ window.__byeotSheet.open('shop'); return 1; })()`); await sleep(1300);
  const t1 = await tapFind(`document.getElementById('sellPantry')`); await sleep(1200);
  const p1 = await J(PP);
  if (OUT) await page.shot(`${OUT}/390_l1_7p5_mixed.png`);
  console.log('  [섞인 팔기 창]', JSON.stringify({ t1, p1 }));
  const fit = p => !p.탈 && p.on && p.subs.length >= 2 && p.subs.every(x => x.in && x.sw <= x.cw + 1);
  ok(fit(p1) && p1.subs[0].t === '남는 채소부터, 먼저 거둔 것부터 나갑니다' && p1.subs[1].t === '한 판 = 시루 · 재배판 하나를 한 번 거둔 몫 · 무게는 판마다 다릅니다',
     '㉰ 7P5 [보유 채소 팔기] 창 «남는 채소부터, 먼저 거둔 것부터 나갑니다» · «한 판 = 시루 · 재배판 …» · 창 안', JSON.stringify(p1.subs || p1));
  await tapFind(`document.getElementById('pantryCancel')`); await sleep(900);
  await openBag();
  const bag = await J(BAG);
  const kinds = Object.keys(bag || {}).filter(k => /^crop:/.test(k)).map(k => k.slice(5));
  const got = {};
  for (const kind of kinds) {
    await openBag();
    const tk = await tapFind(`document.querySelector('#bagGrid .bagslot.crop[data-crop="${kind}"]')`); await sleep(1300);
    got[kind] = { tk, p: await J(PP) };
    if (OUT) await page.shot(`${OUT}/390_l1_7p5_${kind}.png`);
    await tapFind(`document.getElementById('pantryCancel')`); await sleep(900);
  }
  console.log('  [갈래 팔기 창]', JSON.stringify({ bag, got }));
  const want = { beansprout: '한 판 = 시루 하나를 한 번 거둔 몫 · 무게는 판마다 다릅니다', musun: '한 판 = 재배판 하나를 한 번 거둔 몫 · 무게는 판마다 다릅니다' };
  ok(kinds.includes('beansprout') && kinds.every(k => got[k] && fit(got[k].p) && got[k].p.subs[1].t === want[k] && got[k].p.subs[0].t === '남는 채소부터, 먼저 거둔 것부터 나갑니다'),
     `㉱ 7P5 가방 채소 칸으로 연 창 — 콩나물 «한 판 = 시루 …»${kinds.includes('musun') ? ' · 무순 «한 판 = 재배판 …»' : ''}`, JSON.stringify(Object.fromEntries(kinds.map(k => [k, got[k] && (got[k].p.subs || got[k].p)]))));
}

/* ═══ O — 8C12 ═══ */
if (ONLY.includes('O')) {
  const w = JSON.parse(fs.readFileSync(SAVE_O, 'utf8')); const st = w.state; const fp = st.firstPlay; const day = st.day;
  for (const pp of [...fp.beansprout.pots, ...Object.values(fp.crops || {}).flatMap(v => (v && v.pots) || [])])
    Object.assign(pp, { slotId: null, at: null, moveBox: true, sown: true, harvested: false, ageDays: 1, startedOnDay: day - 1, idleSinceDay: day - 1 });
  await boot(JSON.stringify(w), 'O'); await quiet();
  await openBag();
  const b0 = await J(BAG);
  const B = (b0 && b0['box:beansprout']) || 0, M = (b0 && b0['box:musun']) || 0;
  await J(`(()=>{ const e=document.getElementById('event'); window.__l1Ban=[]; const take=()=>{ const t=(e.innerText||'').replace(/\\s+/g,' ').trim(); if (t && e.classList.contains('on') && window.__l1Ban[window.__l1Ban.length-1]!==t) window.__l1Ban.push(t); };
    new MutationObserver(take).observe(e, { childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:['class'] }); window.__l1Tick=setInterval(take, 200); return 1; })()`);
  const tb = await dragBoxTo('#bagGrid .bagslot[data-place="box:beansprout"]');   /* ★ 12-15 core — 끌어 놓기(위 머리말 ㉲) */
  const conf = await confirmIfBar();   /* 끌기 길은 확인 바가 안 선다(선다면 [확인]) */
  let evs = [];
  for (let i = 0; i < 25; i++) { await talk(1); const e = await J(`window.__l1Ban.slice()`); if (Array.isArray(e)) evs = e; if (evs.some(x => /가방에 이삿짐|자라던|놓았습니다/.test(x))) break; await sleep(400); }
  await openBag();
  const b1 = await J(BAG);
  if (OUT) await page.shot(`${OUT}/390_l1_8c12.png`);
  const left1 = ((b1 && b1['box:beansprout']) || 0) + ((b1 && b1['box:musun']) || 0);
  console.log('  [이삿짐 하나 놓음]', JSON.stringify({ B, M, tb, conf, evs, b0, b1, left1 }));
  const ev = evs.find(x => /이삿짐|자라던|놓았습니다/.test(x)) || '';
  const m = ev.match(/가방에 이삿짐 (\d+)개 남음/);
  ok(B > 0 && M > 0 && !!tb && tb.ok && left1 === B + M - 1 && !!m && Number(m[1]) === B + M - 1,
     `㉲ 8C12 콩나물 이삿짐 하나를 놓은 배너 «가방에 이삿짐 N개 남음» N = 콩나물 ${B} + 무순 ${M} − 1 = ${B + M - 1}(가방 칸 셈 ${left1})`, JSON.stringify({ ev, B, M, left1 }));
}

/* ═══ M — 7P3 ① ═══
   ★ 12-15 core — 첫 판(moved_8aa170ce)은 가방이 이삿짐 칸뿐(시루 · 재배판 칸 0)이라 7P3 ① 이 안 섰다(l1fix 빨강 둘 = 판 탓) ⇒
     원룸 S Day 97(saveS_d97 · O 판과 같은 세이브)에서 작물 용기를 «안 놓인 빈 용기»로(메모리 안 손질 · 사람은 [가방으로] · 상점 주문으로 가는 길)
       M1 시루 · 재배판 둘 다 빈 용기 — 문 말 «시루 · 재배판을 놓으세요»(예전 «시루를 놓으세요») · 가방 손가락은 시루 칸 «시루를 놓고 …»
       M2 재배판만 빈 용기(시루는 세이브 그대로) — 가방 손가락이 재배판 칸 «재배판을 놓고 씨앗을 심으세요 — 처음처럼» · 문 말 «재배판을 놓으세요» */
const spareSave = (kinds) => { const w = JSON.parse(fs.readFileSync(SAVE_O, 'utf8')); const st = w.state; const fp = st.firstPlay;
  const sites = { beansprout: [fp.beansprout], musun: Object.values(fp.crops || {}).filter(v => v && v.kind === 'musun') };
  for (const k of kinds) for (const site of sites[k] || []) for (const pp of (site && site.pots) || [])
    Object.assign(pp, { slotId: null, at: null, moveBox: false, sown: false, harvested: false, ageDays: 0, startedOnDay: null, idleSinceDay: st.day });
  return JSON.stringify(w); };
for (const [tag, kinds] of [['M1', ['beansprout', 'musun']], ['M2', ['musun']]]) {
  if (!ONLY.includes('M')) break;
  await boot(spareSave(kinds), tag); await quiet();
  await openBag(); const bag = await J(BAG); await sleep(800); const hOpen = await J(HINT);
  if (OUT) await page.shot(`${OUT}/390_l1_7p3_${tag}_bag.png`);
  await closeSheet(); const hDoor = await J(HINT);
  if (OUT) await page.shot(`${OUT}/390_l1_7p3_${tag}_door.png`);
  console.log(`  [${tag}]`, JSON.stringify({ bag, hOpen, hDoor }));
  /* ★ 12-15 core(l1red2) — M1 에서 재배판 칸에 #musunThumb id 가 안 잡혀(BAG 키 «musun»만) 맞는 판도 빨강 ⇒ 칸 data-place(«beansprout» · «musun»)로도 센다 */
  const s = !!bag && (bag.cropThumb > 0 || bag.beansprout > 0), t = !!bag && (bag.musunThumb > 0 || bag.musun > 0), box = bag && Object.keys(bag).some(k => /^box:/.test(k));
  if (tag === 'M1') {
    ok(s && t && !box && !hOpen.탈 && hOpen.target === 'cropThumb' && hOpen.say === '시루를 놓고 씨앗을 심으세요 — 처음처럼', `㉴ 7P3 ① [M1] 시루 · 재배판 빈 용기 — 가방 손가락 시루 칸 «시루를 놓고 …»`, JSON.stringify({ hOpen, bag }));
    ok(s && t && !hDoor.탈 && hDoor.say === '시루 · 재배판을 놓으세요', `㉳ 7P3 ① [M1] 문 말 «${hDoor.say}» = «시루 · 재배판을 놓으세요»(«${OLD_DOOR}» · «시루를 놓으세요» 아님)`, JSON.stringify(hDoor));
  } else {
    ok(!s && t && !box && !hOpen.탈 && hOpen.target === 'musunThumb' && hOpen.say === '재배판을 놓고 씨앗을 심으세요 — 처음처럼', `㉴ 7P3 ① [M2] 재배판만 — 가방 손가락 재배판 칸 «재배판을 놓고 씨앗을 심으세요 — 처음처럼»`, JSON.stringify({ hOpen, bag }));
    ok(!s && t && !hDoor.탈 && hDoor.say === '재배판을 놓으세요', `㉴ 7P3 ① [M2] 문 말 «${hDoor.say}» = «재배판을 놓으세요»`, JSON.stringify(hDoor));
  }
}

ok(exc.length === 0, '처리 안 된 예외 0', exc.slice(0, 3).join(' / '));
try { await page.close(); } catch (e) { console.log('  (탭 닫기 탈)', e.message); }
console.log(bad ? `probe_l1_false_text: 빨강 ${bad}` : 'probe_l1_false_text: 다 통과');
process.exit(bad ? 1 : 0);
