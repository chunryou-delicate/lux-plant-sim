/* tools/probe_fence_order.mjs — 비판 9 MAJOR ② 울타리 진단 N 꼴(상점 [시루 주문] 0.25초 셋 안 열림 · 0.15초 셋 열림)(core 12-15 · 총괄 17:58 · 고정 복사본만 · 390 · 사람 손)
   판: 반지하 Day 0(8b2c_banjiha · 덮개가 선 첫 판 · 세이브 읽기만)
   손: 덮개 밖 [나](#meChip)를 진짜 마우스로 세 번 — S 2.2초 간격 · F 0.25초 간격(판을 새로 띄워 따로)
   잼: 누름마다 창(.pop.on)이 열렸나 · 누름 사이 hintAt 부름(window.__hintLast setter 로 다 적음 · 부른 자리 · 짚는 것 · 말)
   ㉮ S 세 번째 안에 열린다(총괄 «2초 간격 세 번째에 풀림») · ㉯ F 세 번째 안에 열린다(지금도 됨 · 견줌)
   ㉰ (PRE=1) 먼저 한 번 + 0.25초 셋 — 끝에 창이 열린 채(A4 ① · 작업 전 fence6 은 끝에 닫힘)
   예외 0 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9451', OUT = process.env.OUT || null;
const SAVE = process.env.SAVE || 'C:/Users/pc/byeot-core-keep/runs/f2r1/old/8b2c_banjiha.json';
const GAP_S = Number(process.env.GAP_S || 2200), GAP_F = Number(process.env.GAP_F || 250);
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d ? '  → ' + d : ''}`); if (!c) bad++; return c; };
const exc = [];
let page = null;
const J = async (js) => JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify(await (${js})); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true, 120000));
const raw = fs.readFileSync(SAVE, 'utf8');
const boot = async (tag) => {
  if (page) { try { await page.close(); } catch (e) { void e; } }
  page = await launch({ width: Number(process.env.W || 390), height: 844, dpr: 2 });
  page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0].slice(0, 200)); });
  await page.send('Runtime.enable');
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__byeotSkipDayAnim=true;` });
  console.log(`  · boot ${tag} ${new Date().toTimeString().slice(0, 8)}`);
  await page.goto(`${BASE}/data/balance/homes.json`);
  await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(raw)}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
  await page.goto(`${BASE}/game.html`); await page.waitFor('window.__byeotBooted === true', 300000, 500); await page.waitFor('!!window.__rv', 240000, 500); await sleep(4000);
};
const talk = async (max = 160) => { for (let i = 0; i < max; i++) { const t = await J(`document.getElementById('stage').classList.contains('talking')`); if (t !== true) return i;
  await page.eval(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`, false); await sleep(200); } return max; };
const mev = (type, x, y, buttons) => page.send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', buttons, clickCount: 1 });
const tapAt = async (x, y) => { await mev('mouseMoved', x, y, 0); await mev('mousePressed', x, y, 1); await sleep(60); await mev('mouseReleased', x, y, 0); };
const HOOK = `(()=>{ if (window.__hintLog) return 1; window.__hintLog = []; let v0 = window.__hintLast;
  Object.defineProperty(window, '__hintLast', { configurable: true, get(){ return v0; }, set(v){ v0 = v; window.__hintLog.push({ t: Math.round(performance.now()), id: v && v.id, say: v && v.say, at: v && v.자리 }); } });
  window.__downLog = []; document.addEventListener('pointerdown', e => { if (e.isTrusted) window.__downLog.push({ t: Math.round(performance.now()), tgt: (e.target && (e.target.id || e.target.className || e.target.tagName)) || null }); }, false);
  return 1; })()`;
const STATE = `(()=>{ const d=document.getElementById('hintDim'), h=document.getElementById('hint'), pop=document.querySelector('.pop.on, #detail.on'), m=document.getElementById('meChip').getBoundingClientRect();
  return { dim: !!(d && d.classList.contains('on')), hole: d ? d.dataset.hole || null : null, hint: h ? (h.innerText||'').replace(/\\s+/g,' ').trim().slice(0,50) : null, hintOn: !!(h && h.classList.contains('on')),
    last: window.__hintLast ? { id: window.__hintLast.id, say: window.__hintLast.say } : null, pop: pop ? pop.id : null, me: { x: m.left + m.width/2, y: m.top + m.height/2, w: m.width }, day: (window.__S && window.__S().day) }; })()`;
const closePop = async () => { for (let i = 0; i < 6; i++) { const r = await J(`(()=>{ const p=document.querySelector('.pop.on, #detail.on'); if(!p) return 'none'; const x=p.querySelector('.close,[data-close],button.ghost,button.no,button.cancel,button'); if(x){ x.click(); return p.id; } return 'stuck:'+p.id; })()`); if (r === 'none' || /^stuck/.test(r)) return r; await sleep(400); } return 'many'; };

const SHOP = `(()=>{ const b=document.getElementById('navShop').getBoundingClientRect(); const sh=document.getElementById('sheet'); const pg=document.getElementById('pageShop');
  return { x: b.left + b.width/2, y: b.top + b.height/2, open: !!(sh && sh.classList.contains('open')), shop: !!(pg && pg.classList.contains('on')) }; })()`;
const ORDER = `(()=>{ const bs=[...document.querySelectorAll('#shopList [data-buy]')]; const b=bs.find(x => { const r=x.closest('li, .row, .shopRow, div'); return r && /시루/.test(r.textContent) && !/재배판/.test(r.textContent); }) || null;
  if (!b) return { none: bs.length }; b.scrollIntoView({ block: 'center' }); const q=b.getBoundingClientRect(); const t=document.elementFromPoint(q.left+q.width/2, q.top+q.height/2);
  return { x: q.left+q.width/2, y: q.top+q.height/2, buy: b.getAttribute('data-buy'), top: t ? (t.id || t.className || t.tagName) : null, hit: !!(t && (t===b || b.contains(t))) }; })()`;
const run = async (tag, gap) => {
  await boot(tag); await talk(); await sleep(1500); await talk();
  await J(HOOK);
  const s0 = await J(STATE);
  console.log(`  [${tag}] 앞`, JSON.stringify(s0));
  /* 상점 열기 — 울타리 밖이라 빠르게 몇 번(사람이 하듯) */
  let sh = null;
  for (let i = 0; i < 6; i++) { sh = await J(SHOP); if (sh.open && sh.shop) break; await tapAt(sh.x, sh.y); await sleep(150); }
  await sleep(1500); sh = await J(SHOP);
  const o = await J(ORDER);
  await sleep(600);
  const o2 = await J(ORDER);
  console.log(`  [${tag}] 상점`, JSON.stringify(sh), '주문 단추', JSON.stringify(o2));
  await J(`(()=>{ window.__hintLog.length = 0; window.__downLog.length = 0; return 1; })()`);
  const s1 = await J(STATE);
  console.log(`  [${tag}] 누르기 앞`, JSON.stringify(s1));
  const taps = []; let opened = null;
  /* PRE=1 — 비판 9 N 판 손 그대로: 먼저 한 번 누르고 1.8초 쉰 뒤 몰아 셋 */
  if (process.env.PRE) { await tapAt(o2.x, o2.y); await sleep(1800); const p0 = await J(STATE); taps.push({ i: 0, pop: p0.pop, last: p0.last }); if (p0.pop) opened = 0; }
  for (let i = 1; i <= 3; i++) {
    const t0 = await J(`Math.round(performance.now())`);
    await tapAt(o2.x, o2.y);
    await sleep(Math.max(0, gap - 60));
    const a = await J(STATE);
    taps.push({ i, t0, pop: a.pop, last: a.last });
    if (a.pop && opened == null) opened = i;
    if (!process.env.PRE && a.pop) break;
  }
  await sleep(1200);
  const fin = await J(STATE);
  if (opened == null && fin.pop) opened = 'late';
  taps.push({ i: 'fin', pop: fin.pop });
  const log = await J(`window.__hintLog.slice()`), downs = await J(`window.__downLog.slice()`);
  console.log(`  [${tag}] 누름`, JSON.stringify(taps), '끝', JSON.stringify({ pop: fin.pop, dim: fin.dim, hole: fin.hole, last: fin.last }));
  console.log(`  [${tag}] 밑까지 간 누름(울타리를 지난 것)`, JSON.stringify(downs));
  const ch = []; let prev = null;
  for (const e of log) { const k = `${e.id}|${e.say}`; if (k !== prev) { ch.push(e); prev = k; } }
  console.log(`  [${tag}] hintAt 부름 ${log.length}번 · 짚는 것 바뀜 ${ch.length}번`);
  for (const e of ch.slice(0, 40)) console.log(`     t=${e.t} id=${e.id} say=${(e.say || '').slice(0, 40)} ← ${String(e.at || '').slice(0, 160)}`);
  if (OUT) await page.shot(`${OUT}/390_fence_${tag}.png`);
  return { tag, opened, fin: fin.pop, seq: taps.map(x => x.pop ? '열림' : '닫힘').join('·'), nCalls: log.length, nChange: ch.length };
};
const A = await run('N250', Number(process.env.GAP_A || 250));
ok(A.opened != null, `㉮ 상점 [시루 주문] 0.25초 간격 셋 — 주문 창 열림`, JSON.stringify(A));
const B = await run('N150', Number(process.env.GAP_B || 150));
ok(B.opened != null, `㉯ 상점 [시루 주문] 0.15초 간격 셋 — 주문 창 열림(견줌)`, JSON.stringify(B));
if (process.env.PRE) for (const R of [A, B]) ok(!!R.fin, `㉰ [${R.tag}] 먼저 한 번 + 몰아 셋 — 끝에 창이 열린 채(되뒤집힘 0 · A4 ①)`, JSON.stringify({ seq: R.seq, fin: R.fin }));
ok(exc.length === 0, `처리 안 된 예외 0(${exc.length})`, exc.slice(0, 3).join(' / '));
try { await page.close(); } catch (e) { void e; }
console.log(`probe_fence_order: ${bad ? '빨강 ' + bad : '다 통과'}`);
process.exit(bad ? 1 : 0);
