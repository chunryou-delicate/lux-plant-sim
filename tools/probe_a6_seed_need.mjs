/* tools/probe_a6_seed_need.mjs — A6 ㉡ 씨앗 권장 수(seedTomorrowOf want)에 가방 빈 시루 · 내일까지 오는 시루를 넣는다(core 12-16 · plan 45c35fa1 §2 · 고정 복사본만)
   판: 반지하 Day 0(8b2c_banjiha · 첫 시루가 가방에 · 놓인 시루 0 · 세이브 읽기만)
   손: 게임 모듈 shop.js 의 orderItem 그대로(같은 주소 = 같은 모듈 · 돈이 실제로 나감)로 시루 3개 주문
   ㉮ 놓인 시루 0 · 가방 시루 1 → want 1 · «씨앗은 모자라지 않습니다»(have 1)
   ㉯ 오늘 시킨 시루(daysLeft 2)는 안 센다 — want 그대로
   ㉰ 같은 판을 «내일» 로 셈하면(S.day + 1 로 그 셈만 · 곧 되돌림) 시킨 3개가 더해진다 — 주문 앞뒤 차 = 3
   예외 0 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9451';
const SAVE = process.env.SAVE || 'C:/Users/pc/byeot-core-keep/runs/f2r1/old/8b2c_banjiha.json';
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d ? '  → ' + d : ''}`); if (!c) bad++; return c; };
const exc = [];
const page = await launch({ width: 390, height: 844, dpr: 2 });
page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0].slice(0, 200)); });
const J = async (js) => JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify(await (${js})); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true, 120000));
await page.send('Runtime.enable');
await page.goto(`${BASE}/data/balance/homes.json`);
await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(fs.readFileSync(SAVE, 'utf8'))}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
await page.goto(`${BASE}/game.html`); await page.waitFor('window.__byeotBooted === true', 300000, 500); await page.waitFor('!!window.__rv', 240000, 500); await sleep(3000);
const T = (shift) => J(`(()=>{ const S=window.__S(); const d0=S.day; try { S.day = d0 + ${shift}; return window.__byeotSeedTomorrow('beansprout'); } finally { S.day = d0; } })()`);
const t0 = await T(0), n0 = await J(`window.__byeotBuyNeed('bean_seed')`), m0 = await T(1);
console.log('  앞', JSON.stringify({ day: await J('window.__S().day'), t0, m0, need: n0 }));
ok(!t0.탈 && t0.rows === 0 && t0.want === 1, '㉮ 놓인 시루 0 · 가방 시루 1 → want 1', JSON.stringify(t0));
ok(!t0.탈 && t0.have >= t0.want, '㉮ 처음 봉지로 «씨앗은 모자라지 않습니다»(have ≥ want)', JSON.stringify({ want: t0.want, have: t0.have }));
const o = await J(`(async()=>{ const sh = await import('/src/game/shop.js'); const r = sh.orderItem(window.__S(), 'siru', 3); return { arrives: r.arrivesOnDay, day: window.__S().day, qty: r.qty }; })()`);
console.log('  주문', JSON.stringify(o));
const t1 = await T(0), m1 = await T(1);
ok(!o.탈 && !t1.탈 && t1.want === t0.want && o.arrives - o.day === 2, '㉯ 오늘 시킨 시루(daysLeft 2)는 안 센다 — want 그대로', JSON.stringify({ before: t0.want, after: t1.want, daysLeft: o.arrives - o.day }));
ok(!m1.탈 && m1.want - m0.want === 3, '㉰ «내일»로 셈하면 시킨 3개가 더해진다(주문 앞뒤 차 = 3)', JSON.stringify({ before: m0.want, after: m1.want }));
ok(exc.length === 0, `처리 안 된 예외 0(${exc.length})`, exc.slice(0, 3).join(' / '));
try { await page.close(); } catch (e) { void e; }
console.log(`probe_a6_seed_need: ${bad ? '빨강 ' + bad : '다 통과'}`);
process.exit(bad ? 1 : 0);
