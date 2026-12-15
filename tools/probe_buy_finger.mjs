/* tools/probe_buy_finger.mjs — 비판 10 MAJOR ② J2(총괄 12-16 07:44) 주문 창 «손가락 두 개가 반대를 말하나»(core · 고정 복사본만 · 세이브 읽기만)
   판: SAVE(기본 humanQ_g_d29 · 무순 판 없음 · 무 씨앗 0) · W(기본 390) × 844
   손(코드 · 사람 손 아님 — 울타리 아닌 셈을 잰다): 상점을 열고 [새싹 재배판] 1개 주문(모레 옴) → 바깥 손가락을 읽는다
       → 바깥 손가락이 짚은 [무 씨앗] 줄의 주문 창을 연다 → 창 머리 글 · 창 안 손가락 · 기본 개수를 읽는다 → [주문] → 바깥 손가락을 다시 읽는다
   ㉮ (앞 조건) 재배판을 시킨 뒤 바깥 손가락이 [무 씨앗] 주문을 짚는다(비판 A Day 15 r3)
   ㉯ 그 창 안 손가락은 [그만두기 · 닫아도 됩니다]가 아니라 [n개 주문]을 짚는다 · 기본 개수 = n ≥ 1
   ㉰ 창 머리 글이 오는 재배판을 말한다(«재배판 {k}개가 오는 중 — 무 씨앗 {n}개를 사면 됩니다» · plan §3 (가) · 08:15 «사면»)
   ㉱ 무 씨앗을 시킨 뒤 바깥 손가락이 다시 [무 씨앗] 주문을 짚지 않는다(돌고 돌기 0)
   ㉲ (셈 · 같은 자) 콩 씨앗 · 시루 · 화분 · 재배판 주문 창 — 바깥 손가락이 그 줄을 짚는데 창 안 손가락이 [그만두기]면 빨강(반대 0)
   예외 0 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9451', OUT = process.env.OUT || null;
const SAVE = process.env.SAVE || 'C:/Users/pc/byeot-core-keep/runs/f2r1/c6d/humanQ_g_d29.json';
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
await talk(); await sleep(1200); await talk();
for (let k = 0; k < 4; k++) {   /* 아침 창(.pop)은 코드로 걷는다(이 자의 몫이 아님) */
  const p = await J(`(()=>{ const p=document.querySelector('.pop.on'); if(!p) return null; const b=p.querySelector('.go,button.primary,button'); if(b) b.click(); return p.id; })()`);
  if (!p) break; console.log(`  · 아침 창 걷음 ${p}`); await sleep(700); await talk();
}
/* 손가락 지킴이(0.5초)가 다시 고를 틈 */
const FINGER = `(()=>{ const h=document.getElementById('hint'), L=window.__hintLast||{}; const t=document.querySelector('.hintTarget');
  return { on: !!(h && h.classList.contains('on')), id: L.id || null, say: L.say || null, buy: t ? t.getAttribute('data-buy') : null, tgt: t ? (t.id || (t.textContent||'').trim().slice(0,16)) : null }; })()`;
const PANEL = `(()=>{ const p=document.getElementById('buyPanel'); const on=!!(p && p.classList.contains('on')); const t=id=>{ const e=document.getElementById(id); return e ? (e.textContent||'').replace(/\\s+/g,' ').trim() : null; };
  return { on, need: t('buyNeed'), needShown: (()=>{ const e=document.getElementById('buyNeed'); return !!(e && e.style.display !== 'none'); })(), go: t('buyGo'), count: t('buyCount'), enough: p ? p.dataset.enough || '' : '', title: (p && p.querySelector('h3,b,.ptitle')) ? (p.querySelector('h3,b,.ptitle').textContent||'').trim().slice(0,30) : null }; })()`;
const SHOP = `(()=>{ const s=window.__S().shop||{}; return { day: window.__S().day, stock: Object.fromEntries(Object.entries(s.stock||{}).filter(([k,v])=>v)), orders: (s.orders||[]).map(o=>o.itemId+'×'+o.qty+'@'+o.arrivesOnDay) }; })()`;
const openShop = async () => { await J(`(()=>{ window.__byeotSheet.open('shop'); return 1; })()`); await sleep(1400); };
const rowBtn = (id) => `document.querySelector('#shopList [data-buy="${id}"]')`;
const openPanel = async (id) => { const r = await J(`(()=>{ const b=${rowBtn(id)}; if(!b) return 'no-row'; if (b.disabled) return 'off'; b.scrollIntoView({block:'nearest'}); b.click(); return 'ok'; })()`); await sleep(1300); return r; };
const closePanel = async () => { await J(`(()=>{ const b=document.getElementById('buyCancel'); if (b && document.getElementById('buyPanel').classList.contains('on')) b.click(); return 1; })()`); await sleep(1000); };
const order = async () => { await J(`(()=>{ document.getElementById('buyGo').click(); return 1; })()`); await sleep(1300); await talk(); };

const s0 = await J(SHOP);
console.log(`판 ${W}×844 · ${((Date.now() - t00) / 1000).toFixed(1)}초 · 앞 ${JSON.stringify(s0)} · 손가락 ${JSON.stringify(await J(FINGER))}`);
await openShop();
const f0 = await J(FINGER);
console.log(`  · 상점 연 뒤 바깥 손가락 ${JSON.stringify(f0)}`);
/* 재배판 1개 주문(모레 옴) — 비판 A 가 한 그대로 */
const trayOpen = await openPanel('sprout_tray');
const tp = await J(PANEL);
console.log(`  · 재배판 창 ${trayOpen} · ${JSON.stringify(tp)} · 창 안 손가락 ${JSON.stringify(await J(FINGER))}`);
if (tp.on) { await J(`(()=>{ const c=document.getElementById('buyCount'); return 1; })()`); await order(); }
const s1 = await J(SHOP);
await sleep(1200);
const f1 = await J(FINGER);
console.log(`  · 재배판 주문 뒤 ${JSON.stringify(s1)} · 바깥 손가락 ${JSON.stringify(f1)}`);
ok(f1.buy === 'radish_seed' && /주문/.test(f1.say || ''), `㉮ (앞 조건) 재배판을 시킨 뒤 바깥 손가락이 [무 씨앗] 주문을 짚는다`, JSON.stringify(f1));
/* 무 씨앗 창 */
const rOpen = await openPanel('radish_seed');
await sleep(600);
const rp = await J(PANEL), rf = await J(FINGER);
console.log(`  · 무 씨앗 창 ${rOpen} · ${JSON.stringify(rp)} · 창 안 손가락 ${JSON.stringify(rf)}`);
if (OUT) await page.shot(`${OUT}/${W}_buy_radish.png`);
const nOf = (s) => { const m = /(\d+)\s*개/.exec(s || ''); return m ? Number(m[1]) : null; };
ok(rp.on && rf.id !== 'buyCancel' && rf.id === 'buyGo', `㉯ 무 씨앗 창 안 손가락이 [n개 주문]을 짚는다([그만두기] 아님)`, JSON.stringify({ finger: rf, go: rp.go, enough: rp.enough }));
const nGo = nOf(rp.go), nCount = nOf(rp.count);
ok(rp.on && nGo != null && nGo >= 1 && nGo === nCount, `㉯ 기본 개수 n ≥ 1 이고 [n개 주문]과 같다`, JSON.stringify({ go: rp.go, count: rp.count }));
ok(rp.on && /재배판 \d+개가 오는 중 — 무 씨앗 \d+개를 사면 됩니다/.test(rp.need || '') && nOf((rp.need || '').split('—')[1]) === nCount, `㉰ 창 머리 글이 오는 재배판을 말한다(plan §3 (가))`, JSON.stringify(rp.need));
/* 무 씨앗 주문 → 돌고 돌기 0 */
if (rp.on) await order();
await sleep(1200);
const s2 = await J(SHOP), f2 = await J(FINGER);
console.log(`  · 무 씨앗 주문 뒤 ${JSON.stringify(s2)} · 바깥 손가락 ${JSON.stringify(f2)}`);
ok(!(f2.buy === 'radish_seed' && /주문/.test(f2.say || '')), `㉱ 무 씨앗을 시킨 뒤 바깥 손가락이 다시 [무 씨앗] 주문을 안 짚는다(돌고 돌기 0)`, JSON.stringify(f2));
/* ㉲ 다른 창 — 같은 자 */
for (const id of ['bean_seed', 'siru', 'pot', 'sprout_tray', 'radish_seed']) {
  await closePanel();
  const fo = await J(FINGER);
  const r = await openPanel(id);
  if (r !== 'ok') { console.log(`  ㉲ ${id} 줄 ${r} — 건너뜀`); continue; }
  await sleep(500);
  const pp = await J(PANEL), fi = await J(FINGER);
  const outerSays = fo.buy === id && /주문|사러/.test(fo.say || '');
  console.log(`  ㉲ ${id}: 바깥 ${fo.buy || fo.id}«${(fo.say || '').slice(0, 30)}» → 창 안 ${fi.id}«${(fi.say || '').slice(0, 30)}» · 머리 «${pp.needShown ? pp.need : '-'}» · ${pp.go}`);
  ok(!(outerSays && fi.id === 'buyCancel'), `㉲ ${id} 창 — 바깥 손가락이 시킨 주문인데 창 안 손가락이 [그만두기]가 아니다(반대 0)`, JSON.stringify({ outer: fo, inner: fi }));
}
await closePanel();
ok(exc.length === 0, `처리 안 된 예외 0(${exc.length})`, exc.slice(0, 3).join(' / '));
console.log(`  · 걸린 시간 ${((Date.now() - t00) / 1000).toFixed(1)}초`);
try { await page.close(); } catch (e) { void e; }
console.log(`probe_buy_finger: ${bad ? '빨강 ' + bad : '다 통과'}`);
process.exit(bad ? 1 : 0);
