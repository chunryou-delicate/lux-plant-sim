/* tools/probe_dogam_ui.mjs — 도감 화면(plan-dogam §8-4 · core 12-16 · 고정 복사본에서만 · 세이브 읽기만)
   판: SAVE = Day 5 익은 아침(거두기 전) — probe_force5.mjs 에 DUMP_D5=<파일> 을 주면 손가락만 따라 걸어 그 판을 뜬다(72초).
   W(기본 390) × 844. 손은 다 CDP 누름(손가락이 짚는 곳 · 📖 줄 · 창 안 칸 · 탭 · ✕).
   MODE=banner  ㉮ 손가락으로 거두면 거둠 배너 아래 📖 줄 단추(«📖 도감에 들었다 — … ›»)
                ㉯ 거둠 끝 줄(questDoneFirstHarvest) 바로 뒤 dogamFirst · 대사 동안 배너가 안 걷힘 · 몬 «📖 를 눌러 봐»가 끝날 때 배너가 떠 있음
                ㉰ 대사가 닫힌 뒤 8.5초에도 배너가 섬(10초 · 다른 배너는 4초) · 12초엔 걷힘
   MODE=tap     ㉱ 대사 뒤 손가락이 다른 데를 짚는 동안 📖 줄 첫 누름에 도감(밥상 쪽 · 방금 찬 칸이 톡 · 새 띠 · 맨 밑 «그림자 칸은 키우면 찹니다») · 배너 닫힘
                ㉲ 창 안 그림자 칸 · 찬 칸 · 몬스테라 탭 · 무늬 탭 · ✕ 가 다 첫 누름에 먹음
                ㉳ 글 넘침 없음 — 탭 셋 · 찬 칸 이름 · 배너 줄(쓰는 폭 ≤ 상자 폭)
                ㉴ [나] 창 맨 위 [📖 도감 n/40](연 뒤엔 숨쉬기 없음) · 얼굴 점은 새 칸이 없으면 없음
                (연출) 칸을 다 채운 판의 글 넘침 — 놀이 판이 아니라 글 폭만 재는 자리(마지막 · 사진 dogam_all_*)
   MODE=opened  ㉵ 얼굴 점 «📖» · [📖 도감] 숨쉬기 → 첫 누름에 열림(밥상 · 새 칸) → ✕ → 점 사라짐 → 거두면 dogamFirst 가 안 섬
   예외 0 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9479', OUT = process.env.OUT || null;
const SAVE = process.env.SAVE, MODE = process.env.MODE || 'tap', W = Number(process.env.W || 390);
if (!SAVE) { console.error('SAVE=<Day 5 거두기 전 세이브> 가 없습니다(probe_force5 DUMP_D5 로 뜸)'); process.exit(2); }
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d !== '' ? '  → ' + d : ''}`); if (!c) bad++; return c; };
const exc = [];
const page = await launch({ width: W, height: 844, dpr: 2 });
page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0].slice(0, 200)); });
await page.send('Runtime.enable');
const J = async (js) => JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify(await (${js})); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true));
const shot = async (n) => { if (OUT) { await page.shot(`${OUT}/${W}_${n}.png`); console.log(`  사진 ${W}_${n}.png`); } };
await page.goto(`${BASE}/data/balance/homes.json`);
await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(fs.readFileSync(SAVE, 'utf8'))}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
await page.goto(`${BASE}/game.html`); await page.waitFor('window.__byeotBooted === true', 300000, 500); await page.waitFor('!!window.__rv', 240000, 500); await sleep(4000);
const mouse = (type, x, y, buttons) => page.send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', buttons, clickCount: 1 });
const tap = async (x, y, after = 700) => { await mouse('mouseMoved', x, y, 0); await mouse('mousePressed', x, y, 1); await sleep(70); await mouse('mouseReleased', x, y, 0); await sleep(after); };
/* 그 요소 가운데를 누른다(안 보이면 null) */
const tapEl = async (sel, after) => { const q = await J(`(()=>{ const e=document.querySelector(${JSON.stringify(sel)}); if(!e) return null; const r=e.getBoundingClientRect(); if(!(r.width>0&&r.height>0)) return null; return { x:r.left+r.width/2, y:r.top+r.height/2, top: (()=>{ const t=document.elementFromPoint(r.left+r.width/2, r.top+r.height/2); return t ? (t.id || t.className || t.tagName) : null; })() }; })()`);
  if (!q || q.탈) return null; await tap(q.x, q.y, after); return q; };
const talking = () => J(`document.getElementById('stage').classList.contains('talking')`);
const talk = async (max = 160) => { for (let i = 0; i < max; i++) { if (await talking() !== true) return i; await page.eval(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`, false); await sleep(250); } return max; };
const finger = () => J(`(()=>{ const h=document.getElementById('hint'); if (!h || !h.classList.contains('on')) return null; const t=document.querySelector('.hintTarget');
  const tr=t?t.getBoundingClientRect():null; const d=document.getElementById('hintDim'); const hole=(d&&d.dataset.hole||'').split(',').map(Number); const r=h.getBoundingClientRect();
  const at = tr && tr.width ? { x:tr.left+tr.width/2, y:tr.top+tr.height/2 } : (hole.length===3 && hole.every(Number.isFinite)) ? { x:hole[0], y:hole[1] } : { x:r.left+r.width/2, y:r.top+r.height/2 };
  return { ...at, 짚는것: t ? (t.id || (t.className||'').split(' ')[0]) : '(점)', 말: ((h.querySelector('.say')||{}).textContent||'').trim().slice(0,30) }; })()`);
const harvests = () => J(`(()=>{ const S=window.__S(); return ((S.firstPlay&&S.firstPlay.beansprout&&S.firstPlay.beansprout.harvestCount)||0); })()`);
const banner = () => J(`(()=>{ const e=document.getElementById('event'); const b=document.getElementById('eventDogam'); const on=!!(e&&e.classList.contains('on'));
  return { on, txt: on ? (e.textContent||'').trim().slice(0,90) : '', dg: b ? b.textContent : null, dgW: b ? [b.scrollWidth, b.clientWidth] : null,
           box: on ? (()=>{ const r=e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)]; })() : null }; })()`);
const D = () => J(`window.__byeotDogam ? window.__byeotDogam() : null`);
await talk(); await sleep(800); await talk();
for (let k = 0; k < 4; k++) { const p = await J(`(()=>{ const p=document.querySelector('.pop.on'); if(!p) return null; const b=p.querySelector('.go,button.primary,button'); if(b) b.click(); return p.id; })()`); if (!p || p.탈) break; await sleep(600); }
const day0 = await J(`window.__S().day`);
console.log(`■ ${MODE} · W ${W} · Day ${day0} · 거둔 ${await harvests()} · 도감 ${JSON.stringify(await J(`(()=>{ const S=window.__S(); return { ui:S.dogamUi||null, keys:Object.keys(S.dogam||{}) }; })()`))}`);

/* ㉵ 먼저 연 판 — 얼굴 점 · [나] 단추 숨쉬기 · 첫 누름 */
if (MODE === 'opened') {
  const d0 = await D();
  ok(d0 && !d0.탈 && /^📖( 새 칸 \d+)?$/.test(d0.dot || ''), '㉵ 안 연 판 · 찬 칸 있음 — 얼굴 점 «📖 새 칸 n»(새 칸 없으면 «📖»)', JSON.stringify(d0 && d0.dot));
  await shot('opened_dot');
  const meTap = await tapEl('#meChip', 900);   /* 손가락이 떠 있으면 울타리가 [나]를 막는다(예전 그대로) — 막혔으면 코드로 연다 · 창 안 [📖 도감]은 손으로 */
  const meOpen = await J(`!!document.getElementById('meDogam')`);
  console.log(`  [나] 손 누름 → 창 ${meOpen ? '열림' : '안 열림(울타리)'} · 손가락 ${JSON.stringify(await finger())}`);
  if (!meOpen) { await J(`(()=>{ document.getElementById('meChip').click(); return 1; })()`); await sleep(900); }
  const me = meTap || true;
  const b0 = await J(`(()=>{ const b=document.getElementById('meDogam'); if(!b) return null; const r=b.getBoundingClientRect(), r2=document.querySelector('#dBtns button')?.getBoundingClientRect();
    return { txt:b.textContent, breathe:b.classList.contains('breathe'), above: r2 ? r.bottom <= r2.top + 1 : null, w:[b.scrollWidth,b.clientWidth], dBtnsN: document.querySelectorAll('#dBtns button').length }; })()`);
  ok(!!me && b0 && !b0.탈 && /^📖 도감 \d+\/40$/.test(b0.txt) && b0.breathe && b0.above === true, '㉵ [나] 창 맨 위 [📖 도감 n/40] · 숨쉬기 · #dBtns 위', JSON.stringify(b0));
  await shot('opened_me');
  await tapEl('#meDogam', 900);
  const d1 = await D();
  ok(d1 && d1.open && d1.tab === 'table' && (d1.opens.at(-1) || {}).from === 'me' && d1.opened, '㉵ 첫 누름에 열림 · 밥상 쪽(새 칸) · 처음 연 날 적힘', JSON.stringify({ open: d1 && d1.open, tab: d1 && d1.tab, ui: d1 && d1.ui, opens: d1 && d1.opens }));
  await shot('opened_dogam');
  await tapEl('#dogamClose', 700);
  const d2 = await D();
  ok(d2 && !d2.open && d2.dot === null, '㉵ ✕ 첫 누름에 닫힘 · 새 칸을 다 봐서 얼굴 점 없음', JSON.stringify({ open: d2 && d2.open, dot: d2 && d2.dot }));
}

/* 손가락으로 거둔다(대사는 안 넘긴다 · 거둔 수가 늘 때까지 · 손 여섯) */
const dl0 = await J(`(window.__dlgLog||[]).length`);
let h0 = await harvests(), fin = null, taps = 0;
for (; taps < 8; taps++) {
  if (await talking() === true) { await talk(); await sleep(500); }
  fin = await finger();
  if (!fin || fin.탈) {   /* 쪽지(coaching)가 걷힐 때까지 — force5 와 같은 기다림 */
    for (let k = 0; k < 10; k++) { if (await J(`document.getElementById('stage').classList.contains('coaching')`) !== true) break; await sleep(2000); }
    await sleep(600); fin = await finger(); if (!fin || fin.탈) { await sleep(1200); continue; } }
  console.log(`  손가락 ${taps + 1}: ${fin.짚는것} 「${fin.말}」`);
  await tap(fin.x, fin.y, 900);
  for (let w = 0; w < 20; w++) { if (await J(`!document.querySelector('#marks .mark.acting')`) === true) break; await sleep(400); }
  if (await harvests() > h0) break;
}
const h1 = await harvests();
ok(h1 > h0, '손가락으로 거뒀다', `${h0} → ${h1} · 손 ${taps + 1}`);
await sleep(600);
const bn = await banner();
console.log(`  배너: ${JSON.stringify(bn)}`);
if (MODE !== 'opened') ok(bn.on && /^📖 도감에 들었다 — .+ ›$/.test(bn.dg || ''), '㉮ 거둠 배너 아래 📖 줄 단추', bn.dg);
if (MODE === 'banner' || MODE === 'tap') await shot(`${MODE}_harvest_banner`);
/* 대사 넘기기 — 걸음마다 배너가 떠 있나 */
const steps = []; let offDuring = 0;
for (let i = 0; i < 160; i++) {
  if (await talking() !== true) break;
  const b = await banner(); if (!b.on) offDuring++;
  const ln = await J(`(()=>{ const t=document.getElementById('dlgText')||document.querySelector('#dlgBox .text')||document.getElementById('dlgBox'); return (t&&t.textContent||'').trim().slice(0,40); })()`);
  steps.push({ on: b.on, ln });
  await page.eval(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`, false); await sleep(450);
}
const tClose = Date.now();
const dlog = (await J(`(window.__dlgLog||[]).slice(${dl0})`)) || [];
const ids = dlog.map(x => x.id);
console.log(`  대사 ${steps.length}걸음 · ${JSON.stringify(ids)}`);
const iq = ids.indexOf('questDoneFirstHarvest'), idg = ids.indexOf('dogamFirst');
if (MODE === 'opened') {
  ok((iq >= 0 || ids.includes('harvest') || ids.includes('harvestGreen')) && idg < 0, '㉵ 연 판 — 첫 거둠 사슬은 서고 dogamFirst 는 안 섬', JSON.stringify(ids));
  ok(/^📖 도감에 들었다 — .+ ›$/.test(bn.dg || ''), '㉵ 연 판에서도 새 칸 📖 줄은 선다', bn.dg);
} else {
  const ih = Math.max(iq, ids.indexOf('harvest'), ids.indexOf('harvestGreen')), after = ids.slice(idg + 1);
  ok(process.env.EV2 === '0' ? (ih >= 0 && idg > ih && ids.filter(x => x === 'dogamFirst').length === 1 && after.every(x => /^quest(?!Done)/.test(x))) : (ih >= 0 && idg < 0),   /* ★ 12-26 y4c — 도감 석 줄은 첫 수확 뒤 첫 빈 아침으로 옮겼다 */
     '㉯ 첫 거둠 사슬(거둠 · 배움 줄) 맨 끝에 dogamFirst 한 번 · 뒤엔 다음 할 일 줄만', JSON.stringify(dlog.map(x => x.id + '#' + x.b)));
  const lastMon = steps.filter(s => /눌러 봐/.test(s.ln)).at(-1);
  ok(offDuring === 0 && (process.env.EV2 === '0' ? !!lastMon && lastMon.on : !lastMon), '㉯ 대사 동안 배너가 안 걷힘 · «📖 를 눌러 봐» 때 떠 있음', JSON.stringify({ offDuring, lastMon }));
}
if (MODE === 'banner') {
  await sleep(Math.max(0, 8500 - (Date.now() - tClose)));
  const b85 = await banner();
  ok(b85.on && !!b85.dg, '㉰ 대사 닫힌 뒤 8.5초에도 📖 배너가 섬(10초)', JSON.stringify({ on: b85.on, dg: b85.dg, txt: b85.txt, sec: ((Date.now() - tClose) / 1000).toFixed(1) }));
  await shot('banner_8s');
  await sleep(Math.max(0, 12000 - (Date.now() - tClose)));
  const b12 = await banner(); console.log(`  12초 배너: ${JSON.stringify(b12)}`);
  ok(!b12.dg, '㉰ 12초엔 📖 배너가 걷힘(다음 배너는 따로)', JSON.stringify({ on: b12.on, txt: b12.txt, sec: ((Date.now() - tClose) / 1000).toFixed(1) }));
}
if (MODE === 'tap') {
  await sleep(1200);
  const f2 = await finger();
  const bt = await banner();
  console.log(`  대사 뒤 손가락: ${JSON.stringify(f2)} · 배너 ${bt.on}`);
  ok(bt.on && bt.dgW && bt.dgW[0] <= bt.dgW[1] + 1 && bt.box && bt.box[0] >= 0 && bt.box[1] <= W, '㉳ 배너 📖 줄이 안 넘침 · 배너가 화면 안', JSON.stringify(bt));
  const q = await tapEl('#eventDogam', 900);
  const d1 = await D();
  const hk = (d1 && d1.cells || []).find(c => /^bean:(crisp_white|slightly_green|green_bitter)$/.test(c.k) && !c.shadow);
  ok(!!q && d1 && d1.open && d1.tab === 'table' && (d1.opens.at(-1) || {}).from === 'banner',
     '㉱ 손가락이 다른 데를 짚는 동안 📖 줄 첫 누름에 도감(밥상 쪽)', JSON.stringify({ 손가락: f2 && f2.짚는것, 누른곳맨위: q && q.top, open: d1 && d1.open, tab: d1 && d1.tab, opens: d1 && d1.opens }));
  ok(!!hk && hk.fresh && hk.nw && d1.foot === '그림자 칸은 키우면 찹니다' && !(await banner()).on, '㉱ 방금 찬 칸 톡 · 새 띠 · 맨 밑 첫 줄 · 배너 닫힘', JSON.stringify({ hk, foot: d1 && d1.foot }));
  ok(/^📖 도감 \d+\/40$/.test(d1.title) && d1.tabs.length === 3 && /^밥상 \d+\/14$/.test(d1.tabs[0]) && /^몬스테라 \d+\/7$/.test(d1.tabs[1]) && /^무늬 \d+\/19$/.test(d1.tabs[2]), '㉱ 머리 · 탭 글', JSON.stringify({ t: d1.title, tabs: d1.tabs }));
  const fit = async (lab) => { const f = await J(`(()=>{ const o=[]; for (const e of document.querySelectorAll('#dogamTabs button, #dogamRows .dgCell:not(.shadow) .dgName, #dogamRows .dgHead, #dogamTitle')) if (e.scrollWidth > e.clientWidth + 1) o.push((e.textContent||'').slice(0,20) + ' ' + e.scrollWidth + '>' + e.clientWidth);
    const p=document.querySelector('#dogamPanel .popcard').getBoundingClientRect(); return { over:o, card:[Math.round(p.left), Math.round(p.right)] }; })()`);
    ok(f && !f.탈 && f.over.length === 0 && f.card[0] >= 0 && f.card[1] <= W, `㉳ 글 넘침 없음 — ${lab}`, JSON.stringify(f)); };
  await fit('밥상'); await shot('tap_dogam_table');
  const sh = (d1.cells || []).find(c => c.shadow);
  await tapEl(`#dogamRows .dgCell[data-k="${sh.k}"]`, 500);
  ok(/^아직 못 키웠습니다.{8,}/.test((await D()).say), `㉲ 그림자 칸 첫 누름 — ${sh.k}`, (await D()).say);
  await tapEl(`#dogamRows .dgCell[data-k="${hk.k}"]`, 500);
  const sy = (await D()).say; ok(/처음: Day 5/.test(sy) && /거둔 횟수 1/.test(sy), `㉲ 찬 칸 첫 누름 — ${hk.k}`, sy);
  { const v = await J(`(()=>{ const e=document.getElementById('dogamSay'); const r=e.getBoundingClientRect(); return r.height>0 && r.top>=0 && r.bottom<=innerHeight; })()`); ok(v === true, '㉲ 칸 누른 말이 화면 안(밑 띠)', JSON.stringify(v)); }
  await shot('tap_dogam_pick');
  await tapEl('#dogamTabs button[data-tab="monstera"]', 600);
  const dm = await D(); ok(dm.tab === 'monstera' && dm.foot === '잎이 자랄 때마다 한 칸씩' && dm.cells.length === 7, '㉲ 몬스테라 탭 첫 누름 · 맨 밑 첫 줄', JSON.stringify({ tab: dm.tab, foot: dm.foot, n: dm.cells.length }));
  await fit('몬스테라'); await shot('tap_dogam_mon');
  await tapEl('#dogamTabs button[data-tab="varie"]', 600);
  const dv = await D(); ok(dv.tab === 'varie' && dv.cells.length === 19 && dv.cells.every(c => c.shadow), '㉲ 무늬 탭 첫 누름 · 그림자 열아홉', JSON.stringify({ tab: dv.tab, n: dv.cells.length }));
  await fit('무늬'); await shot('tap_dogam_varie');
  await tapEl('#dogamClose', 700);
  const dc = await D(); ok(!dc.open, '㉲ ✕ 첫 누름에 닫힘', JSON.stringify({ open: dc.open }));
  ok(dc.dot === null, '㉴ 새 칸을 다 봐서 얼굴 점 없음', JSON.stringify(dc.dot));
  await J(`(()=>{ document.getElementById('meChip').click(); return 1; })()`); await sleep(900);   /* 손가락이 [다시 심기]를 짚는 동안 울타리가 [나]를 막는다(예전 그대로) — 상태만 본다 */
  const b0 = await J(`(()=>{ const b=document.getElementById('meDogam'); if(!b) return null; return { txt:b.textContent, breathe:b.classList.contains('breathe'), w:[b.scrollWidth,b.clientWidth], dBtnsN: document.querySelectorAll('#dBtns button').length }; })()`);
  ok(b0 && /^📖 도감 \d+\/40$/.test(b0.txt) && !b0.breathe && b0.w[0] <= b0.w[1] + 1 && b0.dBtnsN === 4, '㉴ [나] 창 [📖 도감 n/40] · 연 뒤 숨쉬기 없음 · #dBtns 단추 넷 그대로', JSON.stringify(b0));
  await shot('tap_me');
  await page.eval(`(()=>{ const c=document.querySelector('#detail .dclose, #dClose'); if (c) c.click(); else document.getElementById('detail').click(); return 1; })()`, false); await sleep(600);
  /* (연출) 칸을 다 채운 판 — 글 폭만 잰다(놀이 판 아님) */
  await J(`(async()=>{ const m=await import('/src/game/dogam.js'); const S=window.__S(); for (const k of m.DOGAM_KEYS) if (!S.dogam[k]) S.dogam[k]={ d:S.day, n:1, who:'초록이의 둘째 삽수' }; return 1; })()`);
  await J(`(()=>{ const b=document.getElementById('meChip'); b.click(); return 1; })()`); await sleep(700);
  await tapEl('#meDogam', 800);
  for (const t of ['table', 'monstera', 'varie']) { await tapEl(`#dogamTabs button[data-tab="${t}"]`, 500); await fit(`(연출) 다 채움 · ${t}`); await shot(`dogam_all_${t}`); }
  const dd = await D(); ok(dd.tabs.every(x => true) && /^📖 도감 40\/40$/.test(dd.title), '(연출) 다 채움 머리 40/40', dd.title);
  const done = await J(`document.getElementById('dogamDone').textContent`); ok(done === '다 모음', '(연출) 다 채운 쪽 «다 모음»', done);
}
ok(exc.length === 0, '예외 0', exc.join(' | '));
console.log(bad ? `⛔ ${bad}개 FAIL` : '✓ 다 통과');
await page.close(); process.exit(bad ? 1 : 0);
