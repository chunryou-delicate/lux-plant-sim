/* 식물이 자라는 게 화면에서 보이나. 논리(유효 생장일)와 3D 를 같이 잰다. */
import { launch, sleep } from './test_cdp.mjs';

/* ★자가 제한 — 재는 도구가 재는 대상보다 오래 살면 안 된다.
   이게 없어서 측정 하나가 21시간 매달려 있었다. 헤드리스 크롬은 무언가를
   기다리다 영영 안 끝나는 일이 실제로 생긴다. 시간은 환경변수로 늘릴 수 있다. */
const _WATCHDOG_MS = +(process.env.BYEOT_PROBE_TIMEOUT_MS || 300000);
const _wd = setTimeout(() => {
  console.error('⏱ 자가 제한 ' + Math.round(_WATCHDOG_MS / 1000) + '초를 넘겨 멈춥니다 — 재는 중에 멈춘 것입니다.');
  process.exit(2);
}, _WATCHDOG_MS);
/* ★타이머가 프로세스를 붙잡으면 안 된다 — unref 를 빠뜨려서
   재기를 다 끝낸 도구가 제한 시간까지 안 죽고 매달려 있었다(넣자마자 났다). */
_wd.unref && _wd.unref();
process.on('exit', () => clearTimeout(_wd));

const BASE = process.env.BYEOT_URL || 'http://localhost:8971';
const page = await launch({ width: 390, height: 844, dpr: 2, mobile: false });
const night = await (await import('./night_hand.mjs')).nightHand(page, { until: 14 });   /* ★ 12-27 f5 — 밤 물음(#nightPanel)에 답하고, 가려던 데까지 걸었는지 본다 */
await page.goto(`${BASE}/game.html`);
await page.eval(`localStorage.clear()`, false);
await page.goto(`${BASE}/game.html`);
await page.waitFor('!!window.__rv', 120000, 300);
await sleep(6000);
await page.eval(`(()=>{try{document.getElementById('dlgSkip').click()}catch{}})()`, false); await sleep(1000);
await page.eval(`(()=>{try{document.getElementById('guideClose').click()}catch{}})()`, false); await sleep(600);
/* 어두운 자리에 시루 → 4일 → 몬스테라 도착 → 창턱으로 */
await page.eval(`(()=>{ const rv=window.__rv, c=document.getElementById('roomCanvas').getBoundingClientRect();
  const sp=rv.screenPosOf('banjiha-dresser:1');
  window.__drag.begin('beansprout', document.getElementById('cropThumb').src, {clientX:c.left+c.width*0.9, clientY:c.top+40});
  window.__drag.move({clientX:c.left+sp.x, clientY:c.top+sp.y}); window.__drag.end(); })()`, false);
await sleep(1200);
const skip = async () => { for (let i=0;i<12;i++){ const t = await page.eval(`document.getElementById('stage').classList.contains('talking')`);
  if (!t) break; await page.eval(`document.getElementById('dlgBox').click()`, false); await sleep(250);} };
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
for (let i=0;i<4;i++) await stepDay(1);
await skip(); console.log('■ 판 세우기 —', await stand()); await sleep(1500);
await page.eval(`(()=>{ const S=window.__S(); window.__io.light.clearCache();
  const slots=window.__io.light.room.slots;
  window.__setPotSlotForProbe = 1; })()`, false);
/* 창턱으로 옮긴다 — 드롭다운 경로가 제일 확실하다 */
await page.eval(`(()=>{ const s=document.getElementById('slot'); s.value='banjiha-sill:0';
  s.dispatchEvent(new Event('change',{bubbles:true})); })()`, false);
await sleep(1500); await skip();
const snap = async () => page.eval(`(()=>{ const rv=window.__rv, S=window.__S();
  const p = rv.plants()[0];
  let ls=null; try { ls = window.__io.growth.leafStats(); } catch(e) {}
  let gd=null; try { gd = window.__io.growth.growthDays(); } catch(e) {}
  const ph = (S.firstPlay.monstera||{}).growthPhase || null;
  return { day:S.day, growthDays:gd, leaves: ls&&ls.leaves, mature: ls&&ls.matureLeaves,
           phase: ph && ph.phaseId, prog: ph && ph.progress01,
           potY: p ? +p.pos.y.toFixed(3) : null,
           오늘: (document.getElementById('plantToday')||{}).textContent || '' }; })()`);
const rows = [await snap()];
for (let i=0;i<10;i++){ await stepDay(i); rows.push(await snap()); }
for (const r of rows) console.log(JSON.stringify(r));
night.reach(rows[rows.length - 1].growthDays > rows[0].growthDays, `그루가 자랄 때까지(${rows[0].growthDays} → ${rows[rows.length - 1].growthDays})`);   /* ★ 12-27 f5 */
await page.close();
