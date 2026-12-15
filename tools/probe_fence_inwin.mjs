/* tools/probe_fence_inwin.mjs — 비판 10 MAJOR ①(총괄 12-16 07:44) «사람이 연 창 안의 누름»이 울타리에 먹히나(core · 고정 복사본만 · 사람 손 · 세이브 읽기만)
   판: SAVE(기본 반지하 Day 0 8b2c_banjiha) + DAYS(기본 1 · 코드로 [다음 날]) — 세팅 전이라 덮개가 선 판 · 없으면 빨강 «못 잼»(Day 11 하네스 판은 세팅 끝이라 덮개 없음) · W(기본 390) × 844
   손: [나](#meChip)를 진짜 마우스로 창이 열릴 때까지 누른다(덮개 밖이면 세 번째 · 울타리 뜻대로 · 셈만 적고 ㉲ 로 «예전대로»를 본다)
       → 1.2초 쉼(지킴이가 손가락을 다시 고르는 틈 · 사람이 창을 읽는 틈) → 창 안 단추 하나를 «한 번» 누른다
   잼: 그 한 번 뒤 창 상태 · 그 누름 때 덮개가 켜져 있었나 · 누가 막았나(defaultPrevented)
   ㉮ [나] ✕ 한 번에 닫힘
   ㉯ [나] 단추 넷 한 번에 듣는다 — 일기(꺼져 있으면 적고 건너뜀) · 몬이는 누구? · 의견 보내기 · 업적
   ㉰ 일기 · 업적 · 의견 창 ✕ 한 번에 닫힘 · 의견 [닫기] 한 번에 닫힘 · 몬이 창(같은 #detail · 식물 자세히와 같은 그릇) ✕ 한 번에 닫힘
   ㉱ 다른 창 — 할 일 · 도움말은 코드로 연 뒤 창 안 ✕ 한 번에 닫히나 · 시트(방 탭) 안 탭 한 번은 셈만 적는다(울타리가 시트를 막는 것은 11-02 C1 뜻)
   ㉲ 창이 닫힌 뒤 덮개 밖 [나] 첫 누름은 여전히 막힌다(울타리 예전대로 · 처음과 끝 두 번)
   예외 0 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9451', OUT = process.env.OUT || null;
const SAVE = process.env.SAVE || 'C:/Users/pc/byeot-core-keep/runs/f2r1/old/8b2c_banjiha.json';
const DAYS = Number(process.env.DAYS ?? 1);   /* 코드로 [다음 날]을 몇 번 — Day 0 은 일기가 비어 [일기]가 꺼져 있다 · 세팅 전이라 덮개가 선다 */
const W = Number(process.env.W || 390);
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d ? '  → ' + d : ''}`); if (!c) bad++; return c; };
const exc = [];
const t00 = Date.now();
const page = await launch({ width: W, height: 844, dpr: 2 });
page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0].slice(0, 200)); });
await page.send('Runtime.enable');
await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__byeotSkipDayAnim=true;` });
const J = async (js) => JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify(await (${js})); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true, 120000));
const raw = fs.readFileSync(SAVE, 'utf8');
await page.goto(`${BASE}/data/balance/homes.json`);
await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(raw)}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
await page.goto(`${BASE}/game.html`); await page.waitFor('window.__byeotBooted === true', 300000, 500); await page.waitFor('!!window.__rv', 240000, 500); await sleep(4000);
const talk = async (max = 160) => { for (let i = 0; i < max; i++) { const t = await J(`document.getElementById('stage').classList.contains('talking')`); if (t !== true) return i;
  await page.eval(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`, false); await sleep(200); } return max; };
const mev = (type, x, y, buttons) => page.send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', buttons, clickCount: 1 });
const tapAt = async (x, y) => { await mev('mouseMoved', x, y, 0); await mev('mousePressed', x, y, 1); await sleep(60); await mev('mouseReleased', x, y, 0); };
const HOOK = `(()=>{ if (window.__fenceIn) return 1; window.__fenceIn = [];
  window.addEventListener('pointerdown', e => { if (!e.isTrusted) return; const t = e.target, d = document.getElementById('hintDim');
    const rec = { tgt: t ? (t.id || String(t.className || '') || t.tagName) : null, dim: !!(d && d.classList.contains('on')) };
    setTimeout(() => { rec.prevented = e.defaultPrevented; window.__fenceIn.push(rec); }, 0); }, true);
  return 1; })()`;
const STATE = `(()=>{ const d=document.getElementById('hintDim'), on = id => { const e=document.getElementById(id); return !!(e && e.classList.contains('on')); };
  const pop = document.querySelector('.pop.on'), sh = document.getElementById('sheet'), dt = document.getElementById('dTitle');
  return { dim: !!(d && d.classList.contains('on')), last: window.__hintLast ? { id: window.__hintLast.id, say: window.__hintLast.say } : null,
    detail: on('detail'), dTitle: dt ? (dt.firstChild && dt.firstChild.nodeType === 3 ? dt.firstChild.textContent : dt.textContent).trim().slice(0, 12) : null,
    pop: pop ? pop.id : null, guide: on('guide'), sheet: !!(sh && sh.classList.contains('open')), talking: document.getElementById('stage').classList.contains('talking'),
    day: (window.__S && window.__S().day) }; })()`;
const center = (sel) => J(`(()=>{ const e=document.querySelector(${JSON.stringify(sel)}); if(!e) return null; const r=e.getBoundingClientRect(); if(!(r.width>0&&r.height>0)) return null;
  const x=r.left+r.width/2, y=r.top+r.height/2, h=document.elementFromPoint(x,y);
  return { x, y, off: !!e.disabled, txt: (e.textContent||'').replace(/\\s+/g,' ').trim().slice(0,20), hit: !!(h && (h===e || e.contains(h))) }; })()`);
const tapOnce = async (sel, settle = 550) => {
  const c = await center(sel);
  if (!c) return { sel, miss: true };
  await J(`(()=>{ window.__fenceIn.length = 0; return 1; })()`);
  const before = await J(STATE);
  await tapAt(c.x, c.y); await sleep(settle);
  const st = await J(STATE), log = await J(`window.__fenceIn.slice()`);
  return { sel, c, before: { dim: before.dim, last: before.last && before.last.id }, st, log, blocked: log.some(x => x.prevented) };
};
const openMe = async () => {
  for (let i = 1; i <= 6; i++) {
    const c = await center('#meChip'); if (!c) return { n: null, why: 'meChip 없음' };
    await tapAt(c.x, c.y); await sleep(450);
    const st = await J(STATE);
    if (st.detail && st.dTitle === '나') { await sleep(1200); return { n: i, st: await J(STATE) }; }
  }
  return { n: null, why: '여섯 번에 안 열림', st: await J(STATE) };
};
const brief = r => JSON.stringify(r.miss ? { sel: r.sel, miss: true } : { dimAt: r.before.dim, finger: r.before.last, blocked: r.blocked, hit: r.c.hit, after: { detail: r.st.detail, dTitle: r.st.dTitle, pop: r.st.pop, guide: r.st.guide } });

await talk(); await sleep(1200); await talk();
for (let k = 0; k < 4; k++) {   /* 아침 사건 카드(.pop)가 떠 있으면 코드로 걷는다(이 자의 몫이 아님) */
  const p = await J(`(()=>{ const p=document.querySelector('.pop.on'); if(!p) return null; const b=p.querySelector('.go,button.primary,button'); if(b) b.click(); return p.id; })()`);
  if (!p) break; console.log(`  · 아침 창 걷음 ${p}`); await sleep(700); await talk();
}
const morning = async () => { for (let k = 0; k < 4; k++) {   /* 아침 사건 카드(.pop)가 떠 있으면 코드로 걷는다(이 자의 몫이 아님) */
  const p = await J(`(()=>{ const p=document.querySelector('.pop.on'); if(!p) return null; const b=p.querySelector('.go,button.primary,button'); if(b) b.click(); return p.id; })()`);
  if (!p) break; console.log(`  · 아침 창 걷음 ${p}`); await sleep(700); await talk(); } };
if (DAYS > 0) {   /* 첫 판은 시루가 놓여야 [다음 날]이 선다(§next 첫 판 문) — 코드 놓기 손잡이로 가장 어두운 자리에 콩나물 시루 하나(손가락은 그대로 덮개를 세운다) */
  const r = await J(`(async()=>{ const S=window.__S(); if ((S.siru||[]).some(x=>x && x.placed)) return { had: true };
    const tries = []; for (const id of ['banjiha-dresser:1','banjiha-dresser:0','banjiha-desk:0']) { const q = window.__byeotCommitPlace('beansprout', id); tries.push([id, q && q.ok, q && q.why]); if (q && q.ok) break; }
    await new Promise(res=>setTimeout(res, 800));
    return { tries, placed: (window.__S().siru||[]).filter(x=>x && x.placed).length }; })()`);
  console.log(`  · 코드 시루 놓기 ${JSON.stringify(r)}`);
  await talk(); await sleep(800); await talk();
}
for (let d = 0; d < DAYS; d++) {
  const d0 = await J(`window.__S().day`);
  await page.eval(`document.getElementById('next').click()`, false);
  let d1 = d0;
  for (let k = 0; k < 60 && d1 === d0; k++) { await sleep(500); await talk();
    const p = await J(`(()=>{ const p=document.querySelector('.pop.on'); if(!p) return null; const b=p.querySelector('.go,button.primary'); if(b) b.click(); return p.id + ':' + (b ? (b.textContent||'').trim().slice(0,12) : '-'); })()`);
    if (p) console.log(`  · 다음 날 창 ${p}`);
    d1 = await J(`window.__S().day`); }
  console.log(`  · 코드 [다음 날] Day ${d0} → ${d1}`);
  await sleep(1500); await talk(); await sleep(1000); await talk(); await morning();
}
await sleep(1500);
await J(HOOK);
const s0 = await J(STATE);
console.log(`판 ${W}×844 · ${((Date.now() - t00) / 1000).toFixed(1)}초 · 앞 ${JSON.stringify(s0)}`);
ok(s0.dim === true, `판에 덮개가 섰다(손가락 ${s0.last && s0.last.id}) — 없으면 못 잼`, JSON.stringify({ dim: s0.dim, last: s0.last, pop: s0.pop }));
const opens = [];
const res = {};
/* ㉮ [나] ✕ */
{ const o = await openMe(); opens.push(o.n); console.log(`  [나] 열림 ${o.n}번째 · 창 열린 뒤 덮개 ${o.st && o.st.dim} · 손가락 ${o.st && o.st.last && o.st.last.id}`);
  if (OUT) await page.shot(`${OUT}/${W}_inwin_me.png`);
  const r = res.meX = await tapOnce('#dClose'); ok(!r.miss && !r.st.detail, `㉮ [나] ✕ 한 번에 닫힘(${W})`, brief(r)); }
/* ㉯ · ㉰ 일기 */
{ const o = await openMe(); opens.push(o.n);
  const c = await center('#dBtns button:nth-of-type(1)');
  if (c && c.off) { console.log(`  ㉯ [일기] 꺼짐(아직 쓴 날 없음) — 건너뜀 · ${c.txt}`); await tapOnce('#dClose'); }
  else { const r = res.meDiary = await tapOnce('#dBtns button:nth-of-type(1)'); ok(!r.miss && r.st.pop === 'diaryPanel', `㉯ [나] [일기] 한 번에 일기 창(${W})`, brief(r));
    if (r.st.pop === 'diaryPanel') { await sleep(900); const x = res.diaryX = await tapOnce('#diaryClose'); ok(!x.miss && !x.st.pop, `㉰ 일기 창 ✕ 한 번에 닫힘(${W})`, brief(x)); }
    else if (r.st.detail) await page.eval(`document.getElementById('dClose').click()`, false); } }
/* ㉯ · ㉰ 몬이는 누구? */
{ const o = await openMe(); opens.push(o.n);
  const r = res.meMoni = await tapOnce('#dBtns button:nth-of-type(2)'); ok(!r.miss && r.st.detail && r.st.dTitle === '몬이', `㉯ [나] [몬이는 누구?] 한 번에 몬이 창(${W})`, brief(r));
  if (r.st.detail) { await sleep(900); const x = res.moniX = await tapOnce('#dClose'); ok(!x.miss && !x.st.detail, `㉰ 몬이 창(#detail · 식물 자세히와 같은 그릇) ✕ 한 번에 닫힘(${W})`, brief(x)); } }
/* ㉯ · ㉰ 의견 보내기 — ✕ 와 [닫기] 둘 */
for (const closeSel of ['#fbClose', '#fbDone']) {
  const o = await openMe(); opens.push(o.n);
  const r = await tapOnce('#dBtns button:nth-of-type(3)'); ok(!r.miss && r.st.pop === 'feedbackPanel', `㉯ [나] [의견 보내기] 한 번에 의견 창(${W} · 닫기 ${closeSel})`, brief(r));
  if (r.st.pop === 'feedbackPanel') { await sleep(900); if (OUT && closeSel === '#fbClose') await page.shot(`${OUT}/${W}_inwin_fb.png`);
    const x = await tapOnce(closeSel); ok(!x.miss && !x.st.pop, `㉰ 의견 창 ${closeSel === '#fbClose' ? '✕' : '[닫기]'} 한 번에 닫힘(${W})`, brief(x)); }
  else if (r.st.detail) await page.eval(`document.getElementById('dClose').click()`, false);
}
/* ㉯ · ㉰ 업적 */
{ const o = await openMe(); opens.push(o.n);
  const r = res.meRec = await tapOnce('#dBtns button:nth-of-type(4)'); ok(!r.miss && r.st.pop === 'recordsPanel', `㉯ [나] [업적] 한 번에 업적 창(${W})`, brief(r));
  if (r.st.pop === 'recordsPanel') { await sleep(900); const x = await tapOnce('#recordsClose'); ok(!x.miss && !x.st.pop, `㉰ 업적 창 ✕ 한 번에 닫힘(${W})`, brief(x)); }
  else if (r.st.detail) await page.eval(`document.getElementById('dClose').click()`, false); }
/* ㉲ 끝 — 창이 다 닫힌 뒤 덮개 밖 [나] 첫 누름은 여전히 막힌다 */
{ await sleep(1200); const s = await J(STATE); const o = await openMe(); opens.push(o.n);
  ok(!s.dim || (o.n != null && o.n > 1), `㉲ 창이 닫힌 뒤 덮개 밖 [나] 첫 누름은 여전히 막힌다(울타리 예전대로)`, JSON.stringify({ dim: s.dim, opens }));
  await page.eval(`document.getElementById('dClose').click()`, false); await sleep(600); }
ok(s0.dim !== true || (opens[0] != null && opens[0] > 1), `㉲ 처음 덮개 밖 [나] 첫 누름은 막힌다(울타리 예전대로)`, JSON.stringify({ opens }));
/* ㉱ 다른 창 */
{ await J(`window.__byeotQuestShow && window.__byeotQuestShow()`); await sleep(1200);
  const s = await J(STATE);
  if (s.pop !== 'questPanel') console.log(`  ㉱ 할 일 창이 안 열림 — 못 잼 ${JSON.stringify(s)}`);
  else { const x = await tapOnce('#questClose'); ok(!x.miss && !x.st.pop, `㉱ 할 일 창 ✕ 한 번에 닫힘(${W})`, brief(x)); } }
{ await page.eval(`(()=>{ const b=document.getElementById('guideOpen'); if(b) b.click(); return 1; })()`, false); await sleep(1200);
  const s = await J(STATE);
  if (!s.guide) console.log(`  ㉱ 도움말이 안 열림 — 못 잼 ${JSON.stringify(s)}`);
  else { const x = await tapOnce('#guideClose'); ok(!x.miss && !x.st.guide, `㉱ 도움말 ✕ 한 번에 닫힘(${W})`, brief(x)); } }
{ await page.eval(`(()=>{ const b=document.getElementById('navRoom'); if(b) b.click(); return 1; })()`, false); await sleep(1400);
  const s = await J(STATE);
  if (!s.sheet) console.log(`  ㉱ 시트(방)가 안 열림 — 못 잼 ${JSON.stringify(s)}`);
  else { const x = await tapOnce('#tabBag'); const sel = await J(`(()=>{ const t=document.getElementById('tabBag'); return t ? t.getAttribute('aria-selected') : null; })()`);
    console.log(`  ㉱ (셈) 시트 방 탭 → [가방] 탭 한 번: 막힘 ${x.blocked} · 덮개 ${x.before && x.before.dim} · 손가락 ${x.before && x.before.last} · 가방 탭 선택 ${sel}`); } }
ok(exc.length === 0, `처리 안 된 예외 0(${exc.length})`, exc.slice(0, 3).join(' / '));
console.log(`  · 걸린 시간 ${((Date.now() - t00) / 1000).toFixed(1)}초`);
try { await page.close(); } catch (e) { void e; }
console.log(`probe_fence_inwin: ${bad ? '빨강 ' + bad : '다 통과'}`);
process.exit(bad ? 1 : 0);
