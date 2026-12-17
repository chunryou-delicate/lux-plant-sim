/* tools/probe_orbit_center.mjs — 시야 돌림 중심(박사님 12-17 21:48 «시야돌림 기준이 좀 이상한데. 한쪽으로 치우쳐져 있어.» · 총괄 ①) (core · 고정 복사본에서만 · 세이브는 읽기만)
   대사 뜬 채(카메라 연출이 말하는 쪽으로 겨눈 점을 옮긴 채) 진짜 마우스로 끌기 N번 → 대사 닫기
   ㉠ 끌 때마다(놓고 2초 뒤) 겨눈 점이 방 보기 가운데(부팅 때 frameRoom 점)와 1cm 안 · 바닥 한가운데 (0,0,0) 화면 x 가 캔버스 가운데 ±6px 안(homeFrame 없는 판)
   ㉡ 대사 닫고 2초 뒤 겨눈 점 1cm 안
   ㉢ 끌기가 실제로 돌렸다(방위가 바뀜) · 대사 카메라가 실제로 겨눈 점을 옮겼다(작업 전 빨강의 까닭이 선 것)
   예외 0 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9479', OUT = process.env.OUT || null;
const W = Number(process.env.W || 390), H = Number(process.env.H || 844), DPR = Number(process.env.DPR || 2), N = Number(process.env.N || 4);
const SAVE = process.env.SAVE || 'C:/Users/pc/byeot-core-keep/runs/pace/normal_d14_390.json';
const DRAG = Number(process.env.DRAG || Math.min(262, Math.round(W * 0.6)));
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d !== '' ? '  → ' + d : ''}`); if (!c) bad++; return c; };
const exc = [];
const page = await launch({ width: W, height: H, dpr: DPR });
page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0]); });
await page.send('Runtime.enable');
const J = async (js) => JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify(await (${js})); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true));
const shot = async (n) => { if (OUT) { await page.shot(`${OUT}/${W}_${n}.png`); console.log(`  사진 ${W}_${n}.png`); } };
const boot = async () => { await page.waitFor('window.__byeotBooted === true', 300000, 500); await page.waitFor('!!window.__rv', 240000, 500); await sleep(3500); };
const talking = () => J(`document.getElementById('stage').classList.contains('talking')`);
const closeTalk = async () => { for (let i = 0; i < 80; i++) { if ((await talking()) !== true) return; await J(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`); await sleep(350); } };
const quiet = async () => { for (let k = 0; k < 3; k++) { await closeTalk();
  await J(`(()=>{ const e=document.getElementById('event'); if (e && e.classList.contains('on')) e.click(); const c=document.getElementById('coachClose'); if (c && c.offsetParent) c.click(); return 1; })()`); await sleep(600); } };
const camWait = async () => { for (let i = 0; i < 40; i++) { const b = await J(`!!(window.__rv && window.__rv.camBusy && window.__rv.camBusy())`); if (b !== true) return; await sleep(250); } };
const READ = `(()=>{ const c=window.__rv.camera(); const r=document.getElementById('roomCanvas').getBoundingClientRect(); const f=window.__rv.worldToScreen(0,0,0);
  return { t:c.target, az:+c.az.toFixed(3), hf:!!c.homeFrame, cw:r.width, fx: f ? +f.x.toFixed(1) : null, cs: window.__v2 && window.__v2.cam ? window.__v2.cam.stats() : null }; })()`;
const d3 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const fmt = (t) => `(${t.x.toFixed(3)}, ${t.y.toFixed(3)}, ${t.z.toFixed(3)})`;
async function drag(dx) {
  const r = await J(`(()=>{ const r=document.getElementById('roomCanvas').getBoundingClientRect(); return { l:r.left, t:r.top, w:r.width, h:r.height }; })()`);
  const x0 = r.l + r.w / 2 - dx / 2, y0 = r.t + r.h * 0.32;
  await page.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x0, y: y0, button: 'none' });
  await page.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: x0, y: y0, button: 'left', buttons: 1, clickCount: 1 });
  const steps = 14;
  for (let i = 1; i <= steps; i++) { await page.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x0 + dx * i / steps, y: y0, button: 'left', buttons: 1 }); await sleep(30); }
  await page.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x0 + dx, y: y0, button: 'left', buttons: 0, clickCount: 1 });
}
await page.goto(`${BASE}/data/balance/homes.json`);
await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(fs.readFileSync(SAVE, 'utf8'))}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
await page.goto(`${BASE}/game.html`); await boot(); await quiet(); await camWait(); await sleep(1500);
const r0 = await J(READ);
console.log(`  부팅 겨눈 점 ${fmt(r0.t)} · homeFrame ${r0.hf} · 캔버스 폭 ${r0.cw} · 바닥 가운데 x ${r0.fx}`);
const t0 = r0.t;
if ((process.env.MODE || 'talk') === 'furn') {
  /* MODE=furn — 화분 받는 가구로 다가간 채(focusFurniture · focused 없음) 끌면 그 가구를 겨눈 채 돈다(방 가운데로 안 감) · 놓으면(focusSlot(null)) 방 가운데로 */
  const pick = await J(`(()=>{ const ids=new Set(window.__rv.furniture().map(f=>f.uid)); const sl=(window.__rv.slots()||[]).map(s=>String(s.slotId||s.id||'')).filter(x=>x.includes(':'));
    for (const x of sl) { const u=x.split(':')[0]; if (ids.has(u)) { try { window.__rv.focusFurniture(u); return u; } catch(e) {} } } return null; })()`);
  await camWait(); await sleep(1200);
  const rF = await J(READ);
  console.log(`  가구 ${pick} 다가감: 겨눈 점 ${fmt(rF.t)} (방 가운데에서 ${(d3(rF.t, t0) * 100).toFixed(1)}cm)`);
  ok(!!pick && d3(rF.t, t0) > 0.05, '㉣ 가구 다가가기가 겨눈 점을 그 가구로 옮겼다', String(pick));
  await drag(Math.round(DRAG / 2)); await sleep(2000);
  const rD = await J(READ);
  console.log(`  끈 뒤 2초: az ${rD.az} · 겨눈 점 ${fmt(rD.t)} (가구 점에서 ${(d3(rD.t, rF.t) * 100).toFixed(1)}cm)`);
  ok(rD.az !== rF.az && d3(rD.t, rF.t) <= 0.01, '㉣ 가구 다가간 채 끌면 그 가구를 겨눈 채(1cm 안) · 방위는 바뀜', `${(d3(rD.t, rF.t) * 100).toFixed(1)}cm`);
  await shot('furn');
  await J(`(()=>{ window.__rv.focusSlot(null); return 1; })()`); await camWait(); await sleep(1500);
  await drag(Math.round(DRAG / 2)); await sleep(2000);
  const rB = await J(READ);
  ok(d3(rB.t, t0) <= 0.01, '㉣ 방 보기로 돌아온 뒤 끌면 방 가운데(1cm 안)', `${(d3(rB.t, t0) * 100).toFixed(1)}cm`);
  ok(exc.length === 0, '예외 0', JSON.stringify(exc.slice(0, 3)));
  console.log(bad ? `⛔ ${bad}개 FAIL` : '✓ 다 통과');
  await page.close(); process.exit(bad ? 1 : 0);
}
const op = await J(`window.__dlgOpen(['chatCrop2'])`);
for (let i = 0; i < 20 && (await talking()) !== true; i++) await sleep(300);
await sleep(2200);
const rT = await J(READ);
console.log(`  대사 열림 ${JSON.stringify(op)} · 말하는 중 ${await talking()} · 겨눈 점 ${fmt(rT.t)} (가운데에서 ${(d3(rT.t, t0) * 100).toFixed(1)}cm) · talkIn ${rT.cs && rT.cs.talkIn}`);
ok(d3(rT.t, t0) > 0.02, '㉢ 대사 카메라가 겨눈 점을 옮겼다(이 판에서 재는 까닭이 선다)', `${(d3(rT.t, t0) * 100).toFixed(1)}cm`);
const rows = [];
for (let k = 0; k < N; k++) {
  await drag(DRAG); await sleep(2000);
  const r = await J(READ); rows.push(r);
  console.log(`  끌기 ${k + 1}: az ${r.az} · 겨눈 점 ${fmt(r.t)} (${(d3(r.t, t0) * 100).toFixed(1)}cm) · 바닥 가운데 x ${r.fx} / 가운데 ${(r.cw / 2).toFixed(1)} · 말하는 중 ${await talking()}`);
  await shot(`drag${k + 1}`);
}
ok(new Set(rows.map(r => r.az)).size === N && rows[0].az !== rT.az, '㉢ 끌 때마다 방위가 바뀌었다(진짜 끌기)', JSON.stringify(rows.map(r => r.az)));
ok(rows.every(r => d3(r.t, t0) <= 0.01), '㉠ 끌 때마다(놓고 2초) 겨눈 점이 방 보기 가운데 1cm 안', JSON.stringify(rows.map(r => +(d3(r.t, t0) * 100).toFixed(1))));
if (!r0.hf) ok(rows.every(r => r.fx != null && Math.abs(r.fx - r.cw / 2) <= 6), '㉠ 바닥 한가운데 x 가 캔버스 가운데 ±6px 안(네 방위)', JSON.stringify(rows.map(r => r.fx != null ? +(r.fx - r.cw / 2).toFixed(1) : null)));
await closeTalk(); await sleep(2000);
const rE = await J(READ);
console.log(`  대사 닫고 2초: 겨눈 점 ${fmt(rE.t)} (${(d3(rE.t, t0) * 100).toFixed(1)}cm) · 연출 ${JSON.stringify(rE.cs && { talkIn: rE.cs.talkIn, talkOut: rE.cs.talkOut, lost: rE.cs.lost })}`);
ok(d3(rE.t, t0) <= 0.01, '㉡ 대사 닫고 2초 뒤 겨눈 점이 방 보기 가운데 1cm 안', `${(d3(rE.t, t0) * 100).toFixed(1)}cm`);
await shot('end');
ok(exc.length === 0, '예외 0', JSON.stringify(exc.slice(0, 3)));
console.log(bad ? `⛔ ${bad}개 FAIL` : '✓ 다 통과');
await page.close(); process.exit(bad ? 1 : 0);
