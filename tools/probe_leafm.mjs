/* ============================================================
   tools/probe_leafm.mjs — **「자란 정도」(leafM)가 실제로 0→1 로 도나**
   ------------------------------------------------------------
   박사님 2026-08-25: *"그루값은 «자란 정도에 따라» 달리 값을 책정한다."*
   [growth] 가 낸 값: `leafM = clamp01((T - leafBirth) / P.matSpan)` (plant_grow:2438 등).
   ⚠ 그런데 [growth] 스스로 밝혔다 — **「leafM 이 실제로 0→1 로 도는지 «찍어 보지는 않았다»」**.
   ⇒ ★ 그래서 «눌러서» 본다. 하루씩 밀며 잎마다 찍는다.

   ★ 세 창구를 맞물려 셈한다 — 어느 하나라도 없으면 «비례를 못 만든다»
     leafStats().growthDays   지금 T
     leafStageParams().matSpan 나눌 폭
     leafRows()[].leafBirth    잎마다 태어난 때
   ⚠ 어댑터가 지금 `matured` 하나만 옮기므로(growth_adapter:451) 여기서는 «원본 접근자»를 직접 부른다.

     python tools/serve.py 8972 .
     BYEOT_URL=http://localhost:8972 node tools/probe_leafm.mjs
============================================================ */
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://localhost:8972';
const DAYS = Number(process.env.BYEOT_LEAFM_DAYS || 24);
const wd = setTimeout(() => { console.error('⏱ 자가 제한'); process.exit(2); }, 600000);
wd.unref && wd.unref();

const page = await launch({ width: 390, height: 844, dpr: 1 });
const night = await (await import('./night_hand.mjs')).nightHand(page, { until: DAYS });   /* ★ 12-27 f5 — 밤 물음(#nightPanel)에 답하고, 가려던 데까지 걸었는지 본다 */
await page.goto(`${BASE}/game.html`);
await page.eval('localStorage.clear()', false);
await page.goto(`${BASE}/game.html`);
await page.waitFor('!!window.__rv', 150000, 300);
await sleep(4000);

/* ★ 12-27 f5 — 자라는 그루를 세운다(probe_leafwait 와 같은 길) */
const stand = () => page.eval(`(async()=>{ const st=await import('/src/game/state.js'); const S=window.__S();
  if(!(S.pots||[]).length) st.givePlant(S, window.__io, { slotId:'banjiha-sill:0' });
  const p=S.pots[0]; S.firstPlay.monstera.arrived=true; p.arrivedOnDay=S.day; try { window.__redraw && window.__redraw(); } catch(e){}
  return JSON.stringify({ day:S.day, pot:p.id, slotId:p.slotId }); })()`, true, 60000);
/* 하루 — 대사와 창을 지나 «날이 바뀔 때까지». 밤 물음(#nightPanel)은 night_hand 가 답한다 */
const dayNow = () => page.eval(`window.__S().day`);
const stepDay = async (i) => {
  if (i % 3 === 0) await page.eval(`(async()=>{ const st=await import('/src/game/state.js'); try { st.waterPot(window.__S()); } catch(e) {} })()`, true, 60000);
  const d0 = await dayNow();
  for (let k = 0; k < 40 && (await dayNow()) === d0; k++) {
    await page.eval(`(()=>{ if(document.getElementById('stage').classList.contains('talking')) { document.getElementById('dlgBox').click(); return; }
      const p=[...document.querySelectorAll('.pop.on')].pop(); if(p && p.id==='nightPanel') return;
      const b=p && [...p.querySelectorAll('button')].filter(x=>x.offsetParent && !x.disabled), g=p ? (b.find(x=>x.matches('.go,.primary')) || b[0]) : document.getElementById('next');
      if(g && !g.disabled) g.click(); })()`, false);
    await sleep(350);
  }
  await sleep(900);
};
/* 첫날 [다음 날] 문지기는 «방에 선 시루»를 본다 — 놓지 않으면 하루도 안 간다 */
for (let i = 0; i < 60 && await page.eval(`document.getElementById('stage').classList.contains('talking')`); i++) { await page.eval(`document.getElementById('dlgBox').click()`, false); await sleep(200); }
await page.eval(`(()=>{ const rv=window.__rv, c=document.getElementById('roomCanvas').getBoundingClientRect(), sp=rv.screenPosOf('banjiha-dresser:1');
  window.__drag.begin('beansprout','', {clientX:c.left+c.width*0.9, clientY:c.top+40}); window.__drag.move({clientX:c.left+sp.x, clientY:c.top+sp.y}); window.__drag.end(); })()`, false);
await sleep(1200); await page.eval(`(()=>{ const b=document.getElementById('placeOk'); if(b&&b.offsetParent) b.click(); })()`, false); await sleep(1000);
console.log('■ 판 세우기 —', await stand()); await sleep(1500);

const read = async () => page.eval(`(()=>{ try{
  const io = window.__io;
  const g = io && io.growth;
  if (!g) return JSON.stringify({ err: 'io.growth 가 없다' });
  const st  = g.leafStats  ? g.leafStats()  : null;
  const par = g.leafStageParams ? g.leafStageParams() : null;
  const rows = g.leafState ? g.leafState() : null;
  return JSON.stringify({
    have: { leafStats: !!st, leafStageParams: !!par, leafState: !!rows },
    growthDays: st ? st.growthDays : null,
    leaves: st ? st.leaves : null, varie: st ? st.variegatedLeaves : null,
    matSpan: par ? par.matSpan : null,
    rows: Array.isArray(rows) ? rows.map(r => ({ lb: r.leafBirth, varie: !!r.varie,
                                                 matured: !!r.matured, dropped: !!r.dropped })) : null
  });
} catch(e){ return JSON.stringify({ err: e.message }); } })()`);

const first = JSON.parse(await read());
console.log('■ 창구가 있나 —', JSON.stringify(first.have || first.err));
if (first.err || !first.have || !first.have.leafStageParams) {
  console.log('⛔ `leafStageParams` 가 어댑터에 «안 나와 있다» — 그러면 leafM 을 못 셈한다.');
  console.log('   ⇒ ★ 그것부터 이어야 한다(growth_adapter). 여기서 끝낸다.');
  await page.close(); clearTimeout(wd); process.exit(0);
}
console.log(`   matSpan = ${first.matSpan}`);

const line = (s) => {
  if (s.err) return '  ✘ ' + s.err;
  const M = (lb) => (s.growthDays == null || !s.matSpan) ? null
    : Math.max(0, Math.min(1, (s.growthDays - lb) / s.matSpan));
  const cells = (s.rows || []).map(r => {
    const m = M(r.lb);
    return `lb${r.lb}:${m == null ? '?' : m.toFixed(2)}${r.varie ? 'v' : ''}${r.matured ? 'M' : ''}`;
  });
  return `  T=${String(s.growthDays).padStart(4)} 잎${s.leaves}/무늬${s.varie}  ` + cells.join(' ');
};
console.log('\n■ 하루씩 밀며 — lb{태어난때}:{leafM} (v 무늬 · M 다 자람)');
console.log(line(first));
for (let i = 0; i < DAYS; i++) {
  await stepDay(i);
  const s = JSON.parse(await read());
  if (i % 3 === 2 || i === DAYS - 1) console.log(line(s));
}
console.log('\n⇒ ★ 값이 «0 에서 1 로 곧게 오르면» 비례를 만들 수 있다.');
console.log('   ⚠ 1 에서 멎으면 그 뒤로는 못 가른다 — 「다 자란 뒤」는 leafM 이 다 1 이다.');
const last = JSON.parse(await read()); night.reach(last.growthDays > first.growthDays, `그루가 자랄 때까지(${first.growthDays} → ${last.growthDays})`);   /* ★ 12-27 f5 */
await page.close(); clearTimeout(wd);
