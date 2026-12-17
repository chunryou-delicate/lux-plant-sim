/* tools/probe_monrows.mjs — 몬스테라 자세히 창 «지금 단계» · «상태» 빈 줄(총괄 12-17 22:3x · Plan 22:34) (core · 고정 복사본에서만 · 세이브는 읽기만)
   판 SAVE(기본 보통 Day 14 · 몬스테라 하나)
   ㉠ 세이브를 연 직후(lastTurn 없음) — 창에 «—» · «아직 없음» 빈 줄 0 · «지금 단계» · «상태» 줄 0
   ㉡ [다음 날] 한 번 뒤 — «지금 단계» · «상태» 두 줄이 값과 함께 선다(예전 글 그대로)
   예외 0 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9479', OUT = process.env.OUT || null;
const W = Number(process.env.W || 360), H = Number(process.env.H || 780);
const SAVE = process.env.SAVE || 'C:/Users/pc/byeot-core-keep/runs/pace/normal_d14_390.json';
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d !== '' ? '  → ' + d : ''}`); if (!c) bad++; return c; };
const exc = [];
const page = await launch({ width: W, height: H, dpr: 2 });
page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0]); });
await page.send('Runtime.enable');
const J = async (js) => JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify(await (${js})); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true));
const shot = async (n) => { if (OUT) { await page.shot(`${OUT}/${W}_${n}.png`); console.log(`  사진 ${W}_${n}.png`); } };
const boot = async () => { await page.waitFor('window.__byeotBooted === true', 300000, 500); await page.waitFor('!!window.__rv', 240000, 500); await sleep(3500); };
const quiet = async () => { for (let k = 0; k < 3; k++) {
  for (let i = 0; i < 80; i++) { const t = await J(`document.getElementById('stage').classList.contains('talking')`); if (t !== true) break; await J(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`); await sleep(350); }
  await J(`(()=>{ const e=document.getElementById('event'); if (e && e.classList.contains('on')) e.click(); const c=document.getElementById('coachClose'); if (c && c.offsetParent) c.click(); return 1; })()`); await sleep(600); } };
const ROWS = `(()=>{ return [...document.querySelectorAll('#dBody .row')].map(r=>{ const sp=r.querySelector('span'), b=r.querySelector('b'); return [sp ? sp.textContent.trim() : '', b ? b.textContent.trim() : '']; }); })()`;
const openMon = async () => { await J(`window.__detailOpen('monstera')`); await sleep(1200); };
const closeDet = async () => { await J(`(()=>{ const c=document.querySelector('#detail.on .x, #detail.on [data-close], #dClose'); if (c) c.click(); else document.getElementById('detail').classList.remove('on'); return 1; })()`); await sleep(700); };
await page.goto(`${BASE}/data/balance/homes.json`);
await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(fs.readFileSync(SAVE, 'utf8'))}); localStorage.setItem('byeot.guideSeen','1'); window.__byeotSkipDayAnim = true; return 1; })()`, false);
await page.goto(`${BASE}/game.html`); await boot(); await J(`(()=>{ window.__byeotSkipDayAnim = true; return 1; })()`); await quiet(); await sleep(1200);
const t0 = await J(`!!window.__turn()`);
await openMon();
const r0 = await J(ROWS);
console.log(`  연 직후(lastTurn ${t0}) ` + JSON.stringify(r0));
const empty = (rows) => rows.filter(([k, v]) => v === '—' || v === '아직 없음');
ok(!t0 && empty(r0).length === 0 && !r0.some(([k]) => k === '지금 단계' || k === '상태'), '㉠ 연 직후 — «—» · «아직 없음» 빈 줄 0 · 지금 단계 · 상태 줄 0', JSON.stringify(empty(r0)));
await shot('fresh');
await closeDet();
const d0 = await J(`window.__S().day`);
await J(`(()=>{ const b=document.getElementById('next'); if (b) b.click(); return 1; })()`);
for (let i = 0; i < 60; i++) { await sleep(500); if ((await J(`window.__S().day`)) > d0) break; await J(`(()=>{ const g=document.getElementById('mealGo'); if (g && g.offsetParent) g.click(); return 1; })()`); }
await sleep(1500); await quiet(); await sleep(800);
const d1 = await J(`window.__S().day`), t1 = await J(`!!window.__turn()`);
await openMon();
const r1 = await J(ROWS);
console.log(`  [다음 날] 뒤(Day ${d0}→${d1} · lastTurn ${t1}) ` + JSON.stringify(r1));
const ph = r1.find(([k]) => k === '지금 단계'), st = r1.find(([k]) => k === '상태');
ok(d1 > d0 && t1 && ph && ph[1] && ph[1] !== '—' && st && st[1] && st[1] !== '아직 없음', '㉡ [다음 날] 뒤 — 지금 단계 · 상태 두 줄이 값과 함께', JSON.stringify({ ph, st }));
await shot('after_day');
ok(exc.length === 0, '예외 0', JSON.stringify(exc.slice(0, 3)));
console.log(bad ? `⛔ ${bad}개 FAIL` : '✓ 다 통과');
await page.close(); process.exit(bad ? 1 : 0);
