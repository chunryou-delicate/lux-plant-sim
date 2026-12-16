/* probe_pace.mjs — ★ 12-16 몬스테라 배수 칸(배수 1) · 브라우저에서 한 판씩
   판: SAVE(big_g_d16 · 반지하 Day 16 · 읽기만) 를 세 벌로 넣는다 — 칸 없음(옛 세이브) · 배수 3 · 깨진 값('abc')
     ㉠ 칸 없음 → [다음 날] 한 번: Day +1 · 걸음 1~2 · 저장 글에 칸 없음
     ㉡ 배수 3 → [다음 날] 한 번: 걸음 ≥ 3(밝기 표 × 3 · 정지 밴드면 1 — 그때는 밴드를 찍고 넘어감) · 저장 글 배수 3
        → 새로 열기(새로고침): 배수 3 · 먹인 날 · 잎 수 · 단계 · 유효 생장일이 같다
     ㉢ 깨진 값('abc') → 던지지 않고 선다 · 배수 칸 없음 · 걸음 ≤ 2
     ㉣ 아이콘 줄 셋(32 · 16 · 180) — 링크가 있고 그림이 200 으로 온다 · 매니페스트 줄은 없다
   예외 0 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9451', OUT = process.env.OUT || null;
const SAVE = process.env.SAVE || 'C:/Users/pc/byeot-core-keep/runs/f2r1/d2/big_g/big_g_d16.json';
const W = Number(process.env.W || 390);
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d ? '  → ' + d : ''}`); if (!c) bad++; return c; };
const exc = [];
const t00 = Date.now();
const T16 = fs.readFileSync(SAVE, 'utf8'), D16 = JSON.parse(T16).state.day;
const withPace = (v) => { const j = JSON.parse(T16); if (v === undefined) delete j.state.sim.monsteraPace; else j.state.sim.monsteraPace = v; return JSON.stringify(j); };
const page = await launch({ width: W, height: 844, dpr: 2 });
page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0]); });
await page.send('Runtime.enable');
await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__byeotSkipDayAnim=true;` });
const J = async (js) => JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify(await (${js})); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true, 120000));
const talk = async (max = 160) => { for (let i = 0; i < max; i++) { const t = await J(`document.getElementById('stage').classList.contains('talking')`); if (t !== true) return i;
  await page.eval(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`, false); await sleep(220); } return max; };
const pops = async () => { for (let k = 0; k < 6; k++) { const p = await J(`(()=>{ const p=document.querySelector('.pop.on, #detail.on'); if(!p) return null; const b=p.querySelector('.x, .close, [data-close], button.closeX'); if (b) { b.click(); return p.id||'pop'; } p.classList.remove('on'); return p.id||'pop'; })()`); if (!p) return; await sleep(300); } };
const boot = async (ms = 240000) => { await page.waitFor('window.__byeotBooted === true', ms, 500); await page.waitFor('!!window.__rv', ms, 500); await sleep(3000); };
const LOOK = `(()=>{ const S=window.__S(), g=window.__io && window.__io.growth; let ls=null; try { const t=localStorage.getItem('byeot/save/1'); const j=t?JSON.parse(t):null; ls = j ? { day: j.state.day, has: 'monsteraPace' in j.state.sim, pace: j.state.sim.monsteraPace } : null; } catch (e) { ls = '탈'; }
  let st=null; try { st = g.leafStats(); } catch (e) { st = { 탈: e.message }; } let ph=null; try { ph = g.growthPhase().phaseId; } catch (e) { ph = '탈'; }
  return { day: S.day, has: 'monsteraPace' in S.sim, pace: S.sim.monsteraPace, fed: S.pots.map(p=>p.fedDays), hist: (S.dliHist||[]).length, leaves: st && st.leaves, gd: st && st.growthDays, ph, ls }; })()`;
const nextOnce = async (d0) => { for (let i = 0; i < 3; i++) { const s = await J(LOOK); if (s.day > d0) return s; await talk(); await pops();
  await J(`(()=>{ const n=document.getElementById('next'); if (n && !n.disabled) n.click(); return 1; })()`); await sleep(2500); await talk(); await pops(); await talk(); await sleep(600); } return J(LOOK); };
const openSave = async (txt) => {
  await page.goto(`${BASE}/data/balance/homes.json`);
  await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(txt)}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
  try { await indexedDBClear(); } catch (e) {}
  await page.goto(`${BASE}/game.html`); await boot(); await talk(); await pops(); await talk();
};
const indexedDBClear = () => page.eval(`(async()=>{ try { await new Promise((res)=>{ const r=indexedDB.deleteDatabase('byeot'); r.onsuccess=r.onerror=r.onblocked=()=>res(1); }); } catch(e) {} return 1; })()`, true, 20000);
const sumFed = s => s.fed.reduce((a, x) => a + (x || 0), 0);

console.log(`판 ${W}×844 · SAVE Day ${D16}`);
/* ㉠ 칸 없음 */
await openSave(withPace(undefined));
const a0 = await J(LOOK); const a1 = await nextOnce(a0.day);
console.log(`  · ㉠ 앞 ${JSON.stringify(a0)}\n  · ㉠ 뒤 ${JSON.stringify(a1)}`);
const aStep = sumFed(a1) - sumFed(a0);
ok(!a0.has && a1.day === a0.day + 1 && aStep >= 1 && aStep <= 2 * a0.fed.length && a1.ls && a1.ls.has === false, `㉠ 옛 세이브(칸 없음) — Day ${a0.day} → ${a1.day} · 먹인 날 +${aStep} · 저장 글에 칸 없음`);
/* ㉡ 배수 3 */
await openSave(withPace(3));
const b0 = await J(LOOK); const b1 = await nextOnce(b0.day);
console.log(`  · ㉡ 앞 ${JSON.stringify(b0)}\n  · ㉡ 뒤 ${JSON.stringify(b1)}`);
if (OUT) await page.shot(`${OUT}/${W}_pace3_next.png`);
const bStep = sumFed(b1) - sumFed(b0);
ok(b0.pace === 3 && b1.pace === 3 && b1.ls && b1.ls.pace === 3, `㉡ 배수 3 세이브 — 판 · 저장 글 모두 배수 3`, JSON.stringify({ 앞: b0.pace, 뒤: b1.pace, 글: b1.ls }));
ok(b1.day === b0.day + 1 && bStep >= 3 * b0.fed.length, `㉡ 배수 3 하루 — 먹인 날 +${bStep}(그루 ${b0.fed.length} · 그루마다 ≥ 3) · 칸 없음 판은 +${aStep}`);
await page.goto(`${BASE}/game.html`); await boot(); await talk(); await pops(); await talk();
const b2 = await J(LOOK);
console.log(`  · ㉡ 새로 연 뒤 ${JSON.stringify(b2)}`);
if (OUT) await page.shot(`${OUT}/${W}_pace3_reload.png`);
ok(b2.pace === 3 && b2.day === b1.day && JSON.stringify(b2.fed) === JSON.stringify(b1.fed) && b2.leaves === b1.leaves && b2.ph === b1.ph && b2.gd === b1.gd,
   `㉡ 새로 열어도 같다 — 배수 · Day · 먹인 날 · 잎 ${b2.leaves} · 단계 ${b2.ph} · 유효 생장 ${b2.gd}`);
/* ㉢ 깨진 값 */
await openSave(withPace('abc'));
const c0 = await J(LOOK); const c1 = await nextOnce(c0.day);
console.log(`  · ㉢ 앞 ${JSON.stringify(c0)}\n  · ㉢ 뒤 ${JSON.stringify(c1)}`);
const cStep = sumFed(c1) - sumFed(c0);
ok(!c0.has && c1.day === c0.day + 1 && cStep <= 2 * c0.fed.length && c1.ls && c1.ls.has === false, `㉢ 깨진 배수('abc') — 선다 · 칸 없음 · 먹인 날 +${cStep}`);
/* ㉣ 아이콘 */
const ic = await J(`(async()=>{ const ls=[...document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]')]; const out=[]; for (const l of ls) { let st=0; try { st=(await fetch(l.href)).status; } catch(e) { st='탈'; } out.push([l.rel, l.getAttribute('sizes'), l.getAttribute('href'), st]); } return { out, manifest: !!document.querySelector('link[rel="manifest"]') }; })()`);
console.log(`  · ㉣ ${JSON.stringify(ic)}`);
ok(ic.out && ic.out.length === 3 && ic.out.every(r => r[3] === 200) && ic.out.map(r => r[1]).join() === '32x32,16x16,180x180' && ic.manifest === false, `㉣ 아이콘 줄 셋 200 · 매니페스트 줄 없음`);
ok(exc.length === 0, `예외 0`, exc.slice(0, 4).join(' | '));
console.log(`${bad ? `FAIL ${bad}` : 'PASS'} · ${((Date.now() - t00) / 1000).toFixed(1)}초`);
await page.close();
process.exit(bad ? 1 : 0);
