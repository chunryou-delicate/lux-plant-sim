/* probe_dogam_rec.mjs — ★ 12-16 도감 기록(S.dogam · 화면 없음 · 다음 커밋이 창을 짓는다) · 브라우저에서 한 판
   판: SAVE(big_g_d16 · 반지하 Day 16 · 읽기만)를 배수 3(S.sim.monsteraPace · 모주 단계가 빨리 돈다)으로 넣는다 — 칸 없는 옛 세이브다
     ㉠ 옛 세이브 채움 — 부팅 뒤 S.dogam 이 선다 · 거둔 작물이면 꼴 셋 'unknown' · 내 몬스테라 'unknown' · 채운 칸엔 새 띠(nw)가 없다
     ㉡ [다음 날] 한 번 → 새로 열기: 세이브 글의 dogam = 판의 dogam · 부팅이 단계 · 잎 칸을 새로 찍지 않는다(prime)
     ㉢ 다시 연 뒤 [다음 날]을 이어 눌러 모주 단계가 바뀐 날 — 그 칸이 «그 날»로 찬다(어제 값을 부팅이 적어 둠) · 같은 단계로 이어지는 날은 안 찬다
     ㉣ 거둘 시루가 서면 [거두기] — 그 품질 칸 n 이 는다(옛 세이브 채움 'unknown' 칸이면 n 0 → 1)
   예외 0 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9451', OUT = process.env.OUT || null;
const SAVE = process.env.SAVE || 'C:/Users/pc/byeot-core-keep/runs/f2r1/d2/big_g/big_g_d16.json';
const W = Number(process.env.W || 390), DAYS = Number(process.env.DAYS || 9);
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d ? '  → ' + d : ''}`); if (!c) bad++; return c; };
const exc = [];
const t00 = Date.now();
const T16 = fs.readFileSync(SAVE, 'utf8');
const j0 = JSON.parse(T16); j0.state.sim.monsteraPace = 3; delete j0.state.dogam;
const page = await launch({ width: W, height: 844, dpr: 2 });
page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0]); });
await page.send('Runtime.enable');
await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__byeotSkipDayAnim=true;` });
const J = async (js) => JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify(await (${js})); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true, 120000));
const talk = async (max = 160) => { for (let i = 0; i < max; i++) { const t = await J(`document.getElementById('stage').classList.contains('talking')`); if (t !== true) return i;
  await page.eval(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`, false); await sleep(220); } return max; };
const pops = async () => { for (let k = 0; k < 6; k++) { const p = await J(`(()=>{ const p=document.querySelector('.pop.on, #detail.on'); if(!p) return null; const b=p.querySelector('.x, .close, [data-close], button.closeX'); if (b) { b.click(); return p.id||'pop'; } return null; })()`); if (!p) return; await sleep(400); } };
const boot = async (ms = 240000) => { await page.waitFor('window.__byeotBooted === true', ms, 500); await page.waitFor('!!window.__rv', ms, 500); await sleep(3000); };
const LOOK = `(()=>{ const S=window.__S(), g=window.__io && window.__io.growth; let ph=null; try { ph = g.growthPhase().phaseId; } catch (e) { ph = '탈'; }
  let ls=null; try { const t=localStorage.getItem('byeot/save/1'); const j=t?JSON.parse(t):null; ls = j ? { day: j.state.day, dogam: j.state.dogam === undefined ? '없음' : j.state.dogam } : null; } catch (e) { ls = { 탈: e.message }; }
  const d = window.__dogam ? window.__dogam() : null;
  const hb = document.getElementById('harvestCrop');
  return { day: S.day, ph, d, ls, harvestBtn: !!(hb && hb.offsetParent !== null && !hb.disabled),
           homed: !!(S.firstPlay && S.firstPlay.monstera && S.firstPlay.monstera.guide && S.firstPlay.monstera.guide.moved),
           hc: (JSON.stringify(S.firstPlay || {}).match(/"harvestCount":[0-9]+/g) || []).reduce((a, x) => a + +x.split(':')[1], 0),
           lotQ: (((S.firstPlay && S.firstPlay.food && S.firstPlay.food.pantryLots) || []).map(l => l.kind + ':' + l.meals)) }; })()`;
const nextOnce = async (d0) => { for (let i = 0; i < 3; i++) { const s = await J(LOOK); if (s.day > d0) return s; await talk(); await pops();
  await J(`(()=>{ const n=document.getElementById('next'); if (n && !n.disabled) n.click(); return 1; })()`); await sleep(2500); await talk(); await pops(); await talk(); await sleep(600); } return J(LOOK); };
const indexedDBClear = () => page.eval(`(async()=>{ try { await new Promise((res)=>{ const r=indexedDB.deleteDatabase('byeot'); r.onsuccess=r.onerror=r.onblocked=()=>res(1); }); } catch(e) {} return 1; })()`, true, 20000);
const openSave = async (txt) => {
  await page.goto(`${BASE}/data/balance/homes.json`);
  await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(txt)}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
  try { await indexedDBClear(); } catch (e) {}
  await page.goto(`${BASE}/game.html`); await boot(); await talk(); await pops(); await talk();
};
const reopen = async () => { await page.goto(`${BASE}/game.html`); await boot(); await talk(); await pops(); await talk(); };
const strip = (b) => { const o = {}; for (const k of Object.keys(b || {}).sort()) o[k] = b[k]; return JSON.stringify(o); };
const harvestKnown = j0.state.firstPlay && JSON.stringify(j0.state.firstPlay).match(/"harvestCount":[1-9]/) ? true : false;

console.log(`판 ${W}×844 · SAVE Day ${j0.state.day} · 배수 3 · 칸 없는 옛 세이브 · 거둔 적 ${harvestKnown}`);
/* ㉠ */
await openSave(JSON.stringify(j0));
const a = await J(LOOK);
console.log(`  · ㉠ ${JSON.stringify({ day: a.day, ph: a.ph, homed: a.homed, book: a.d && a.d.book, log: a.d && a.d.log, count: a.d && a.d.count })}`);
const B = (a.d && a.d.book) || {};
ok(!!a.d && !!a.d.book, `㉠ 부팅 뒤 S.dogam 이 섰다(옛 세이브)`, JSON.stringify(a.d));
ok(!harvestKnown || ['bean:s', 'bean:m', 'bean:l'].every(k => B[k] && B[k].d === 'unknown'), `㉠ 거둔 콩나물 → 꼴 셋 unknown`);
ok(!a.homed || (B['mon:home'] && B['mon:home'].d === 'unknown'), `㉠ 내 몬스테라(놓음 ${a.homed}) → unknown`);
const lotKeys = [...new Set(a.lotQ)].map(x => ({ 'beansprout:3': 'bean:crisp_white', 'beansprout:2': 'bean:slightly_green', 'beansprout:1': 'bean:green_bitter', 'musun:3': 'musun:green_crisp', 'musun:2': 'musun:pale_green', 'musun:1': 'musun:leggy_bland' })[x]).filter(Boolean);
ok(lotKeys.length > 0 && lotKeys.every(k => B[k] && B[k].d === 'unknown'), `㉠ 곳간 꾸러미 품질 → unknown ${JSON.stringify(lotKeys)}`, JSON.stringify(a.lotQ));
const filled = Object.entries(B).filter(([, e]) => e.d === 'unknown');
ok(filled.length > 0 && filled.every(([, e]) => !e.nw), `㉠ 채운 칸 ${filled.length} — 새 띠 없음`);
ok(!(a.d.log || []).some(x => x.how === 'phase' || x.how === 'leaf'), `㉠ 부팅이 단계 · 잎 칸을 안 찍음`, JSON.stringify(a.d.log));
/* ㉡ */
const b1 = await nextOnce(a.day);
console.log(`  · ㉡ 하루 뒤 Day ${b1.day} · 단계 ${b1.ph} · log ${JSON.stringify(b1.d && b1.d.log)}`);
ok(b1.ls && b1.ls.dogam !== '없음' && strip(b1.ls.dogam) === strip(b1.d.book), `㉡ 세이브 글의 dogam = 판의 dogam(Day ${b1.day})`, JSON.stringify({ 글: b1.ls && b1.ls.dogam }));
await reopen();
const b2 = await J(LOOK);
ok(b2.day === b1.day && strip(b2.d.book) === strip(b1.d.book), `㉡ 새로 열기 — 같은 Day · 같은 칸(${Object.keys(b2.d.book || {}).length})`, JSON.stringify({ 앞: b1.d.book, 뒤: b2.d.book }));
ok(!(b2.d.log || []).some(x => x.how === 'phase' || x.how === 'leaf'), `㉡ 다시 연 부팅이 단계 · 잎 칸을 안 찍음(prime)`, JSON.stringify(b2.d.log));
/* ㉢ · ㉣ */
const PHASE_CELL = { axis_rising: 'leaf:axis', spear_opening: 'leaf:opening', leaf_young: 'leaf:young', leaf_mid: 'leaf:mid' };
let prev = b2, changes = [], harvests = [];
for (let i = 0; i < DAYS; i++) {
  const s = await nextOnce(prev.day);
  if (s.day <= prev.day) { ok(false, `㉢ 하루가 안 넘어감(Day ${prev.day})`); break; }
  const logToday = (s.d.log || []).filter(x => x.day === s.day);
  console.log(`  · Day ${s.day} · 단계 ${prev.ph} → ${s.ph} · 새 칸 ${JSON.stringify(logToday)}`);
  if (s.ph !== prev.ph) changes.push({ day: s.day, from: prev.ph, to: s.ph, key: PHASE_CELL[s.ph] || null, entry: PHASE_CELL[s.ph] ? s.d.book[PHASE_CELL[s.ph]] : null, logged: logToday.filter(x => x.how === 'phase').map(x => x.key) });
  else if (logToday.some(x => x.how === 'phase')) ok(false, `㉢ 단계가 그대로인데 단계 칸이 찼다(Day ${s.day})`, JSON.stringify(logToday));
  if (s.harvestBtn) {
    const before = JSON.parse(JSON.stringify(s.d.book)), hc0 = s.hc;
    await J(`(()=>{ document.getElementById('harvestCrop').click(); return 1; })()`); await sleep(1500); await talk(); await pops(); await talk();
    const h = await J(LOOK);
    if (h.hc === hc0) { console.log(`  · ㉣ Day ${h.day} [거두기]가 보였지만 거둔 수가 안 늘었다(${hc0}) — 거둠 아님 · 건너뜀`); prev = h; continue; }
    const grew = Object.keys(h.d.book).filter(k => /^(bean|musun):(crisp|slightly|green|pale|leggy)/.test(k) && (!before[k] || (h.d.book[k].n || 0) > (before[k].n || 0)));
    harvests.push({ day: h.day, grew, log: (h.d.log || []).filter(x => x.how === 'harvest') });
    console.log(`  · ㉣ Day ${h.day} 거둠 → 품질 칸 ${JSON.stringify(grew)}`);
    prev = h;
  } else prev = s;
}
if (OUT) await page.shot(`${OUT}/${W}_dogam_rec_end.png`);
console.log(`  · ㉢ 단계 바뀜 ${JSON.stringify(changes)}`);
const counted = changes.filter(c => c.key);
ok(counted.length >= 1, `㉢ ${DAYS}일 안에 칸이 있는 단계 바뀜이 있었다(${counted.length})`);
for (const c of counted) ok(c.entry && (c.entry.d === c.day || (c.logged.length === 0 && c.entry.d !== c.day && c.entry.n >= 1)) && (c.logged.length === 0 || c.logged[0] === c.key),
   `㉢ Day ${c.day} ${c.from} → ${c.to} — ${c.key} 칸 ${c.logged.length ? `그 날(${c.entry && c.entry.d})로 참` : `이미 있음 · n ${c.entry && c.entry.n}`}`, JSON.stringify(c));
console.log(`  · ㉣ 거둠 ${JSON.stringify(harvests)}`);
for (const h of harvests) ok(h.grew.length >= 1, `㉣ Day ${h.day} 거둠 — 품질 칸 ${JSON.stringify(h.grew)}`);
if (!harvests.length) console.log('  · ㉣ 이 판 걸음에 거둘 시루가 안 섬(건너뜀)');
ok(exc.length === 0, `예외 0`, exc.slice(0, 4).join(' | '));
console.log(`${bad ? `FAIL ${bad}` : 'PASS'} · ${((Date.now() - t00) / 1000).toFixed(1)}초`);
await page.close(); process.exit(bad ? 1 : 0);   /* ★ 12-18 core — 끝맺음(b11all253 PASS 뒤 1500초 잘림) */
