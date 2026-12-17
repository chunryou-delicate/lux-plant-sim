/* tools/probe_bagcell_finger.mjs — 열린 가방에서 «가방을 열어 보세요»(총괄 12-17 22:36 ① · Plan 22:37 ②) (core · 고정 복사본에서만 · 세이브는 읽기만)
   판 SAVE(기본 보통 Day 25 · 가방에 시루 1 · 손가락 «가방을 열어 보세요») —
   ㉠ [가방]을 열면 손가락이 시루 칸(cropThumb) «끌거나 눌러서 방 안 어두운 자리에»
   ㉡ 사람이 가방을 맨 아래로 굴리면 2초 뒤에도 굴린 자리 그대로(되돌림 0) · 손가락이 [가방] 레일(«가방을 열어 보세요»)을 안 짚음
   ㉢ 가방을 닫고 다시 열면 손가락이 다시 시루 칸(칸이 화면 밖이면 한 번 굴려 보임)
   예외 0 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9479', OUT = process.env.OUT || null;
const W = Number(process.env.W || 390), H = Number(process.env.H || 844);
const SAVE = process.env.SAVE || 'C:/Users/pc/byeot-core-keep/runs/pace/normal_d25_390.json';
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
const FINGER = `(()=>{ const t=document.querySelector('.hintTarget'); const h=document.getElementById('hint'); const c=document.getElementById('cropThumb'); const cr=c && c.getBoundingClientRect();
  return { id: t ? (t.id || t.className) : null, say: h && h.classList.contains('on') && h.querySelector('.say') ? h.querySelector('.say').textContent.trim() : null, last: (window.__hintLast || {}).id || null, cellIn: !!(cr && cr.height>0 && cr.top>=0 && cr.bottom<=innerHeight) }; })()`;
const SC = `(()=>{ let e=document.getElementById('cropThumb'); while (e && e!==document.body) { const cs=getComputedStyle(e); if (/(auto|scroll)/.test(cs.overflowY) && e.scrollHeight>e.clientHeight+4) return e; e=e.parentElement; } return null; })()`;
await page.goto(`${BASE}/data/balance/homes.json`);
await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(fs.readFileSync(SAVE, 'utf8'))}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
await page.goto(`${BASE}/game.html`); await boot(); await quiet(); await sleep(1500);
const f0 = await J(FINGER); console.log('  열기 전 ' + JSON.stringify(f0));
await J(`(()=>{ document.getElementById('openBag').click(); return 1; })()`); await sleep(2000);
const f1 = await J(FINGER); console.log('  연 뒤 ' + JSON.stringify(f1));
ok(f1.id === 'cropThumb' && f1.say === '끌거나 눌러서 방 안 어두운 자리에', '㉠ [가방]을 열면 손가락이 시루 칸', JSON.stringify(f1));
const s0 = await J(`(()=>{ const s=${SC}; if(!s) return null; s.scrollTop = s.scrollHeight; return { top: s.scrollTop, max: s.scrollHeight - s.clientHeight }; })()`);
await sleep(2200);
const s1 = await J(`(()=>{ const s=${SC.replace("document.getElementById('cropThumb')", "document.getElementById('cropThumb')")}; return s ? { top: s.scrollTop, max: s.scrollHeight - s.clientHeight } : null; })()`);
const f2 = await J(FINGER); console.log(`  굴림 ${JSON.stringify(s0)} → 2초 뒤 ${JSON.stringify(s1)} · 손가락 ${JSON.stringify(f2)}`);
ok(s0 && s1 && Math.abs(s1.top - s0.top) < 30, '㉡ 사람이 굴린 가방이 2초 뒤에도 그대로(되돌림 0)', JSON.stringify({ s0, s1 }));
ok(f2.id !== 'openBag' && f2.say !== '가방을 열어 보세요', '㉡ 굴린 가방에서 손가락이 [가방] 레일 «가방을 열어 보세요»를 안 짚음', JSON.stringify(f2));
await shot('scrolled');
await J(`(()=>{ try { window.__byeotSheet.close(); } catch(e) {} return 1; })()`); await sleep(1200);
await J(`(()=>{ document.getElementById('openBag').click(); return 1; })()`); await sleep(2200);
const f3 = await J(FINGER); console.log('  닫고 다시 연 뒤 ' + JSON.stringify(f3));
ok(f3.id === 'cropThumb' && f3.cellIn, '㉢ 다시 열면 손가락이 다시 시루 칸(화면 안)', JSON.stringify(f3));
await shot('reopen');
ok(exc.length === 0, '예외 0', JSON.stringify(exc.slice(0, 3)));
console.log(bad ? `⛔ ${bad}개 FAIL` : '✓ 다 통과');
await page.close(); process.exit(bad ? 1 : 0);
