/* tools/probe_q39_fence.mjs — Q39(박사님 12-16 12:50 · 총괄 12:54) 첫 수확 뒤 기다리는 날 [다음 날] 손가락은 울타리 없이 (core · 고정 복사본에서만 · 세이브는 읽기만 · 진짜 마우스)
   MODE=wait  판 SAVE(기본 보통 판 Day 7 아침 · 첫 수확 Day 5 뒤 · 시루 자라는 중 · 세팅 끝 전) —
              ㉠ 손가락이 [다음 날]을 짚는다(말 «자라는 중 …») · 덮개(#hintDim.on) 없음
              ㉡ 덮개 밖 [나](#meChip)를 한 번 누르면 바로 열린다 · 막힌 줄(«… 누르면 눌립니다») 없음
              ㉢ [나]를 닫으면 손가락이 다시 [다음 날]에 선다(손가락은 그대로)
              ㉣ [다음 날]도 한 번에 먹는다(날이 가거나 밥상 창이 뜬다)
   MODE=day0  판 SAVE(기본 반지하 Day 0 8b2c_banjiha · 가르치는 날) — ㉤ 덮개가 서 있고 [나] 한 번 누름은 막힌다(예전 그대로)
   예외 0 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9479', OUT = process.env.OUT || null;
const MODE = process.env.MODE || 'wait', W = Number(process.env.W || 390), H = Number(process.env.H || 844);
const SAVE = process.env.SAVE || (MODE === 'day0' ? 'C:/Users/pc/byeot-core-keep/runs/f2r1/old/8b2c_banjiha.json' : 'C:/Users/pc/byeot-core-keep/runs/pace/normal_d7_390.json');
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d !== '' ? '  → ' + d : ''}`); if (!c) bad++; return c; };
const exc = [];
const page = await launch({ width: W, height: H, dpr: 2 });
page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0]); });
await page.send('Runtime.enable');
const J = async (js) => JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify(await (${js})); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true));
const shot = async (n) => { if (OUT) { await page.shot(`${OUT}/${W}_${n}.png`); console.log(`  사진 ${W}_${n}.png`); } };
const mouse = (type, x, y, buttons) => page.send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', buttons, clickCount: 1 });
const tap = async (x, y, after = 900) => { await mouse('mouseMoved', x, y, 0); await mouse('mousePressed', x, y, 1); await sleep(70); await mouse('mouseReleased', x, y, 0); await sleep(after); };
const center = (sel) => J(`(()=>{ const e=document.querySelector(${JSON.stringify(sel)}); if(!e || !e.offsetParent) return null; const r=e.getBoundingClientRect(); return { x:r.left+r.width/2, y:r.top+r.height/2 }; })()`);
const boot = async () => { await page.waitFor('window.__byeotBooted === true', 300000, 500); await page.waitFor('!!window.__rv', 240000, 500); await sleep(3500); };
const dlg = async () => { for (let i = 0; i < 160; i++) { const t = await J(`document.getElementById('stage').classList.contains('talking')`); if (t !== true) break; await J(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`); await sleep(350); } };
const bannerOff = async () => { for (let i = 0; i < 20; i++) { const on = await J(`document.getElementById('event').classList.contains('on')`); if (on !== true) return; await J(`(()=>{ document.getElementById('event').click(); return 1; })()`); await sleep(400); } };
const finger = () => J(`(()=>{ const h=document.getElementById('hint'), d=document.getElementById('hintDim'), t=document.querySelector('.hintTarget'); const L=window.__hintLast||{};
  return { on: !!(h && h.classList.contains('on')), id: L.id, say: (h && h.querySelector('.say') || {}).textContent || null, target: t ? (t.id || t.className) : null, dim: !!(d && d.classList.contains('on')), day: window.__S().day, detail: document.getElementById('detail').classList.contains('on'), pop: (document.querySelector('.pop.on')||{}).id || null }; })()`);
const waitFinger = async (id, ms = 15000) => { let f = null; for (let t = 0; t < ms; t += 500) { f = await finger(); if (f.on && f.id === id) return f; await sleep(500); } return f; };
await page.goto(`${BASE}/data/balance/homes.json`);
await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(fs.readFileSync(SAVE, 'utf8'))}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
await page.goto(`${BASE}/game.html`); await boot(); await dlg(); await bannerOff(); await sleep(1500);
const me = await center('#meChip');
if (MODE === 'wait') {
  const f0 = await waitFinger('next');
  ok(f0.on && f0.id === 'next' && /자라는 중|하루를 넘기/.test(f0.say || '') && f0.dim === false, '㉠ 첫 수확 뒤 기다리는 날 — 손가락 [다음 날] · 덮개 없음', JSON.stringify(f0));
  await shot('wait_finger');
  await tap(me.x, me.y);
  const f1 = await finger();
  ok(f1.detail === true && !/누르면 (풀|눌)립니다/.test(f1.say || ''), '㉡ 덮개 밖 [나] 한 번 누름에 열림 · 막힌 줄 없음', JSON.stringify(f1));
  await shot('wait_me');
  const x = await center('#dClose'); if (x) await tap(x.x, x.y, 1500);
  const f2 = await waitFinger('next', 6000);
  ok(f2.detail === false && f2.on && f2.id === 'next' && f2.dim === false, '㉢ [나]를 닫으면 손가락이 다시 [다음 날] · 덮개 없음', JSON.stringify(f2));
  const n = await center('#next'); const d0 = f2.day; if (n) await tap(n.x, n.y, 2500);
  const f3 = await finger();
  ok(f3.day !== d0 || !!f3.pop, '㉣ [다음 날] 한 번 누름 먹음(날이 가거나 밥상 창)', JSON.stringify({ d0, f3 }));
} else {
  await sleep(2000);
  const f0 = await finger();
  ok(f0.on && f0.dim === true, '㉤ Day 0 가르치는 날 — 손가락 · 덮개 섬(예전 그대로)', JSON.stringify(f0));
  await tap(me.x, me.y);
  const f1 = await finger();
  ok(f1.detail === false && /누르면 (풀|눌)립니다/.test(f1.say || ''), '㉤ 덮개 밖 [나] 첫 누름은 막힘 · 막힌 줄 뜸(예전 그대로)', JSON.stringify(f1));
  await shot('day0_block');
}
ok(exc.length === 0, '예외 0', JSON.stringify(exc.slice(0, 3)));
console.log(bad ? `⛔ ${bad}개 FAIL` : '✓ 다 통과');
await page.close(); process.exit(bad ? 1 : 0);
