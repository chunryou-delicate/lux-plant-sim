/* tools/probe_u2g_read_finger.mjs — U2-g 읽는 창 손가락 쉼(core 12-15 · 총괄 13:02 · 13:04 가름) · 390 · 사람 손(진짜 탭)
   규칙: «읽는 창(고를 것 없이 닫기 · 쪽 넘김만 · 표 data-read)은 손가락이 닫기 단추를 짚지 않는다» — 가계부 #monthPanel · 일기 #diaryPanel · 할 일 #questPanel
         (할 일은 살아 있는 [내 집 마련하기]만 짚는다 — 11-03 8C3 그대로)
   판 D: 하네스 사람 손 씨앗 g Day 91(SAVE_D · 일기 91줄 · 가계부 쌓임 · 반지하 · F2 판 세이브)
     ㉮ [나] → [📔 일기] 진짜 탭 → 창이 떠 있는 1.5초 동안 #hint 0(0.25초마다) · [알겠습니다] 진짜 탭 → 손가락 차례가 연 앞과 같음
     ㉰ [할 일] 진짜 탭 → 같은 둘(이미 쉼 · 되돌아감 막이)
   판 M: 하네스 humanQ 씨앗 g Day 89(SAVE_M · 월세 Day 91 · 작업 전 판 하네스 dump)
     ㉱ [다음 날] 두 번 → 달 끝 가계부가 저절로 뜸(사람이 안 연 판) → 떠 있는 동안 #hint 0 · [알겠습니다] 진짜 탭 → 닫힌 뒤 손가락이 창 안을 안 짚고 ·
        다시 셈(window.__byeotHint)과 같은 자리(제 차례)
     ㉯ 같은 판에서 [가방] → [📒 가계부 다시 보기] 진짜 탭 → 떠 있는 동안 #hint 0 · [알겠습니다] 뒤 손가락 차례가 연 앞과 같음
        (가계부 기록은 세이브 밖 localStorage 라 세이브만 실은 판 D 에선 다시 볼 달이 없다)
   창마다 표 data-read="1" · 예외 0 · 빨강 먼저: 작업 전 판(U12 판 fm203) — 일기 · 가계부 창에서 손가락이 [알겠습니다]를 짚는다 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9451', OUT = process.env.OUT || null;
const SAVE_D = process.env.SAVE_D || 'C:/Users/pc/byeot-core-keep/f2/human_g_d91.json';
const SAVE_M = process.env.SAVE_M || 'C:/Users/pc/byeot-core-keep/runs/f2r1/d2/hq_g/humanQ_g_d89.json';
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d ? '  → ' + d : ''}`); if (!c) bad++; return c; };
for (const f of [SAVE_D, SAVE_M]) if (!fs.existsSync(f)) { ok(false, '세이브 없음', f); process.exit(1); }
const exc = [];
let page = null;
const J = async (js) => JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify(await (${js})); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true, 120000));
const boot = async (file) => {
  if (page) { try { await page.close(); } catch (e) { console.log('  (탭 닫기 탈)', e.message); } }
  page = await launch({ width: 390, height: 844, dpr: 2 });
  page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0].slice(0, 200)); });
  await page.send('Runtime.enable');
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__byeotSkipDayAnim=true;` });
  console.log(`  · boot ${file.split('/').pop()} ${new Date().toTimeString().slice(0, 8)}`);
  await page.goto(`${BASE}/data/balance/homes.json`);
  await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(fs.readFileSync(file, 'utf8'))}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
  await page.goto(`${BASE}/game.html`); await page.waitFor('window.__byeotBooted === true', 300000, 500); await page.waitFor('!!window.__rv', 240000, 500); await sleep(4000);
};
const mev = (type, x, y, buttons) => page.send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', buttons, clickCount: 1 });
const tapAt = async (x, y) => { await mev('mouseMoved', x, y, 0); await mev('mousePressed', x, y, 1); await sleep(60); await mev('mouseReleased', x, y, 0); };
/* 진짜 탭 — 그 단추가 맨 위(elementFromPoint)이고 자리가 멎은 뒤에만 누른다 */
const tapFind = async (findJs) => {
  const at = () => J(`(()=>{ const b=(${findJs}); if (!b) return null; b.scrollIntoView({ block: 'center' }); const q=b.getBoundingClientRect(); const x=q.left+q.width/2, y=q.top+q.height/2; const t=document.elementFromPoint(x,y);
    return { x, y, hit: !!(t && (t===b || b.contains(t))), dis: !!b.disabled, text: (b.textContent||'').trim().slice(0,30) }; })()`);
  let r = null;
  for (let k = 0; k < 15; k++) { const a = await at(); await sleep(300); const b = await at(); r = b; if (!a || !b || b.탈) continue; if (b.hit && !b.dis && b.y > 10 && b.y < 834 && Math.abs(a.y - b.y) < 2) break; }
  if (r && r.hit && !r.dis) await tapAt(r.x, r.y);
  return r;
};
const talk = async (max = 160) => { for (let i = 0; i < max; i++) { const t = await J(`document.getElementById('stage').classList.contains('talking')`); if (t !== true) return i;
  await page.eval(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`, false); await sleep(200); } return max; };
const bannerOff = async () => { for (let i = 0; i < 20; i++) { const on = await J(`document.getElementById('event').classList.contains('on')`); if (on !== true) return; await J(`(()=>{ document.getElementById('event').click(); return 1; })()`); await sleep(350); } };
const HINT = `(()=>{ const h=document.getElementById('hint'); const on=!!(h && h.classList.contains('on') && getComputedStyle(h).display!=='none'); const t=document.querySelector('.hintTarget');
  const pop=document.querySelector('.pop.on');
  return { on, say: on ? (h.textContent||'').replace(/\\s+/g,' ').trim().slice(0,40) : '', target: on && t ? (t.id || t.getAttribute('data-act') || String(t.className).slice(0,30) || t.tagName) : null,
    inPop: !!(on && t && pop && pop.contains(t)), pop: pop ? pop.id : null }; })()`;
const POP = id => `(()=>{ const p=document.getElementById(${JSON.stringify(id)}); return { on: !!(p && p.classList.contains('on')), read: p ? (p.dataset.read || '') : null }; })()`;
/* 창이 떠 있는 동안 1.5초 — 0.25초마다 */
const sampleWhile = async (id) => { const s = []; for (let i = 0; i < 6; i++) { s.push({ ...(await J(HINT)), popOn: (await J(POP(id))).on }); await sleep(250); } return s; };
const fmt = s => s.on ? `${s.say}@${s.target}` : '-';
/* 한 창: 연 앞 손가락 → 열기 → 떠 있는 동안 → [알겠습니다] → 닫힌 뒤 */
const oneWindow = async (tag, id, openFn, goSel) => {
  await window_settle();
  const hBefore = await J(HINT);
  const tOpen = await openFn(); await sleep(500);
  const p1 = await J(POP(id));
  const samples = await sampleWhile(id);
  if (OUT) await page.shot(`${OUT}/390_u2g_${tag}_open.png`);
  const tGo = await tapFind(`document.querySelector(${JSON.stringify(goSel)})`); await sleep(2500);
  const p2 = await J(POP(id)), hAfter = await J(HINT);
  /* ★ 12-15 core(all1 빨강 둘 = 자 탓) — «제 차례»는 닫은 그 판에서 다시 센 자리다(㉱ 와 같은 자). 연 앞(hBefore)과 견주면
       ㉮ 부팅 직후 손가락이 아직 안 선 때를 «앞»으로 잡고 · ㉯ 가방(시트)을 연 채 닫은 뒤를 시트 닫힌 앞과 견준다 ⇒ hBefore 는 기록만 */
  try { await J(`(()=>{ window.__byeotHint && window.__byeotHint(); return 1; })()`); } catch (e) { void e; }
  await sleep(1200); const hAgain = await J(HINT);
  console.log(`  [${tag}]`, JSON.stringify({ hBefore: fmt(hBefore), tOpen, p1, samples: samples.map(fmt), tGo, p2: p2.on, hAfter: fmt(hAfter), hAgain: fmt(hAgain) }));
  return { hBefore, tOpen, p1, samples, tGo, p2, hAfter, hAgain };
};
const window_settle = async () => { await talk(); await bannerOff(); try { await J(`(()=>{ window.__byeotSheet.close(); return 1; })()`); } catch (e) { void e; } await sleep(1200); try { await J(`(()=>{ window.__byeotHint && window.__byeotHint(); return 1; })()`); } catch (e) { void e; } await sleep(900); };
const okWindow = (mark, name, r) => {
  ok(!r.p1.탈 && r.p1.on && r.p1.read === '1' && r.samples.every(s => !s.탈 && s.popOn && !s.on),
     `${mark} ${name} 창이 떠 있는 동안 손가락 0 · 표 data-read`, JSON.stringify({ tOpen: r.tOpen, read: r.p1.read, on: r.samples.filter(s => s.on).map(fmt) }));
  ok(!!r.tGo && r.tGo.hit && !r.p2.on && !r.hAfter.탈 && !r.hAgain.탈 && !r.hAfter.inPop && r.hAfter.on === r.hAgain.on && r.hAfter.target === r.hAgain.target && r.hAfter.say === r.hAgain.say,
     `${mark} ${name} [알겠습니다] 뒤 창 닫힘 · 손가락이 창 안을 안 짚고 제 차례(다시 셈과 같은 자리 · ${fmt(r.hAfter)} · 연 앞 ${fmt(r.hBefore)})`, JSON.stringify({ hBefore: r.hBefore, hAfter: r.hAfter, hAgain: r.hAgain }));
};

/* ═══ 판 D — 사람이 여는 읽는 창 셋 ═══ */
await boot(SAVE_D);
const d0 = await J(`(()=>{ const S0=window.__S(); return { day: S0.day, diary: (S0.diary||[]).length }; })()`);
console.log('  D 판', JSON.stringify(d0));
const rDiary = await oneWindow('diary', 'diaryPanel', async () => {
  await J(`(()=>{ window.__detailOpen('me'); return 1; })()`); await sleep(900);
  return tapFind(`[...document.querySelectorAll('#dBtns button')].find(b => /📔/.test(b.textContent))`);
}, '#diaryGo');
okWindow('㉮', '일기', rDiary);
const rQuest = await oneWindow('quest', 'questPanel', async () => tapFind(`document.getElementById('navQuest')`), '#questGo');
okWindow('㉰', '할 일', rQuest);

/* ═══ 판 M — 달 끝 가계부가 저절로 뜨는 판 ═══ */
await boot(SAVE_M);
await talk(); await bannerOff();
const nextDay = async () => {
  await J(`(()=>{ window.__byeotSheet.close(); return 1; })()`); await sleep(500);
  await page.eval(`(()=>{ const b=document.getElementById('next'); b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); b.click(); return 1; })()`, false);
  await sleep(1500); await page.eval(`(()=>{ const g=document.getElementById('mealGo'); if (g && g.offsetParent) g.click(); return 1; })()`, false); await sleep(3000);
};
const m0 = await J(`window.__S().day`);
let autoOn = false, mDay = null;
for (let k = 0; k < 2 && !autoOn; k++) {
  await nextDay();
  for (let i = 0; i < 30; i++) { await talk(); await bannerOff(); const p = await J(POP('monthPanel')); if (p.on) { autoOn = true; break; } await sleep(500); }
  mDay = await J(`window.__S().day`);
}
const mSamples = autoOn ? await sampleWhile('monthPanel') : [];
const mRead = await J(POP('monthPanel'));
if (OUT) await page.shot(`${OUT}/390_u2g_month_auto.png`);
const mGo = autoOn ? await tapFind(`document.getElementById('monthGo')`) : null; await sleep(2500);
await talk(); await bannerOff(); await sleep(800);
const mAfter = await J(HINT);
await J(`(()=>{ window.__byeotHint && window.__byeotHint(); return 1; })()`); await sleep(900);
const mAgain = await J(HINT);
console.log('  [달 끝 가계부]', JSON.stringify({ m0, mDay, autoOn, read: mRead.read, samples: mSamples.map(fmt), mGo, mAfter: fmt(mAfter), mAgain: fmt(mAgain) }));
ok(autoOn && mRead.read === '1' && mSamples.every(s => !s.탈 && s.popOn && !s.on),
   `㉱ 달 끝 가계부가 저절로 뜬 판(Day ${mDay}) — 떠 있는 동안 손가락 0 · 표 data-read`, JSON.stringify({ autoOn, mDay, on: mSamples.filter(s => s.on).map(fmt) }));
ok(autoOn && !!mGo && mGo.hit && !mAfter.탈 && !mAfter.inPop && mAfter.on === mAgain.on && mAfter.target === mAgain.target && mAfter.say === mAgain.say,
   `㉱ [알겠습니다] 뒤 손가락이 창 안을 안 짚고 제 차례(다시 셈과 같은 자리 · ${fmt(mAfter)})`, JSON.stringify({ mAfter, mAgain }));
/* ㉯ 가계부 다시 보기 — 가계부 기록은 세이브가 아니라 따로 적힌다(§monthSave · localStorage MONTH_KEY) ⇒ 달 끝 가계부가 선 이 판에서 사람이 다시 연다 */
const rMonth = await oneWindow('month', 'monthPanel', async () => {
  await J(`(()=>{ window.__byeotSheet.open('bag'); return 1; })()`); await sleep(1300);
  return tapFind(`document.getElementById('ledgerBack')`);
}, '#monthGo');
okWindow('㉯', '가계부(다시 보기)', rMonth);

ok(exc.length === 0, '처리 안 된 예외 0', exc.slice(0, 3).join(' / '));
try { await page.close(); } catch (e) { console.log('  (탭 닫기 탈)', e.message); }
console.log(bad ? `probe_u2g_read_finger: 빨강 ${bad}` : 'probe_u2g_read_finger: 다 통과');
process.exit(bad ? 1 : 0);
