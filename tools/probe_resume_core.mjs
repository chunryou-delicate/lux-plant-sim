/* probe_resume_core.mjs — core 12-25(총괄 «껐다 켜기» r1~r4 · r1b · r4b) · 세이브는 읽기만 · 진짜 새로고침(pagehide 저장 → 다시 부팅)
   ONLY=intro,gift,card,away,stop,leaf,edge (비우면 전부) · BYEOT_URL · OUT · 빨강 = 껐다 켜면 잃음(n4) 또는 엉뚱한 줄이 되살아남(edge)
   tools 밖에 있어 CDP 손은 TOOLS(돌리는 사본의 tools)에서 읽는다 */
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
const { launch, sleep } = await import(pathToFileURL((process.env.TOOLS || 'C:/Users/pc/byeot-b15m/c1/tools') + '/test_cdp.mjs').href);
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9479', OUT = process.env.OUT || null;
const W = Number(process.env.W || 390), H = Number(process.env.H || 844);
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const KW = 'C:/Users/pc/byeot-core-keep/runs/pace';
const SV = { d7: `${KW}/normal_d7_390.json`, d14: `${KW}/normal_d14_390.json`, d25: `${KW}/normal_d25_390.json` };
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0, n = 0;
const ok = (c, m, d = '') => { n++; console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d !== '' ? '  → ' + d : ''}`); if (!c) bad++; return c; };
const exc = [];
const page = await launch({ width: W, height: H, dpr: 2 });
const night = await (await import('./night_hand.mjs')).nightHand(page);   /* ★ 12-27 f5 — 밤 물음(#nightPanel)에 답하고, 가려던 데까지 걸었는지 본다 */
page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0]); });
await page.send('Runtime.enable');
const J = async (js) => { const r = JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify((await (${js})) ?? null); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true)); if (r && r.탈) console.log('  ⚠ 자의 탈', r.탈, js.slice(0, 90)); return r; };
const shot = async (k) => { if (OUT) { await page.shot(`${OUT}/${W}_${k}.png`); console.log(`  사진 ${W}_${k}.png`); } };
const booted = async () => { await page.waitFor('window.__byeotBooted === true && !!window.__bootInfo && window.__bootInfo().settled === true', 240000, 300); };
/* 덮개가 걷힌 순간부터 배너를 적는다 — 문서가 열리자마자 심는다 */
await page.send('Page.enable');
await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__evSeen=[];window.__cardSeen=0;setInterval(()=>{try{const e=document.getElementById('event');const s=window.__bootInfo&&window.__bootInfo().settled===true;if(e&&e.classList.contains('on')){const t=(e.innerText||'').replace(/\\s+/g,' ').trim();const L=window.__evSeen;if(!L.length||L[L.length-1].t!==t||L[L.length-1].off){L.push({t,s});}}else{const L=window.__evSeen;if(L.length)L[L.length-1].off=1;}}catch(e){}},120);` });
const fresh = async (o) => {
  await page.goto(`${BASE}/data/balance/homes.json`);
  await page.eval(`(async()=>{ await new Promise(r=>{ const q=indexedDB.deleteDatabase('byeot'); q.onsuccess=q.onerror=q.onblocked=()=>r(1); }); localStorage.clear(); ${o ? `localStorage.setItem('byeot/save/1', ${JSON.stringify(JSON.stringify(o))});` : ''} localStorage.setItem('byeot.guide.seen','1'); return 1; })()`, true);
  await page.goto(`${BASE}/game.html`); await booted(); await sleep(900);
};
const read = (f, mut, env) => { const o = JSON.parse(fs.readFileSync(f, 'utf8')); if (mut) mut(o.state, o); o.savedAtMs = Date.now() - ((env && env.agoMs) || 0); o.savedAt = new Date(o.savedAtMs).toISOString(); return o; };
const again = async () => { await page.goto(`${BASE}/game.html?r=${Date.now()}`); await booted(); await sleep(900); };
const talk = () => J(`({ on: document.getElementById('stage').classList.contains('talking'), t: (document.getElementById('dlgText').innerText||'').replace(/\\s+/g,' ').trim() })`);
const click = (id) => J(`(()=>{ const b=document.getElementById('${id}'); if(b) b.click(); return !!b; })()`);
const readAll = async (max = 90) => { const got = []; for (let i = 0; i < max; i++) { const t = await talk(); if (!t.on) { await sleep(250); if (!(await talk()).on) break; continue; } got.push(t.t); await click('dlgBox'); await sleep(90); } return got; };
const linesOf = (id) => J(`import('./src/game/dialogue.js').then(m=>(m.SCRIPTS['${id}']||[]).map(l=>String(l.text).replace(/\\*\\*/g,'').replace(/\\s+/g,' ').trim()))`);
const card = () => J(`(()=>{ const c=window.__byeotEvCard(); return { pending:c.pending, shown:c.shown, card:c.state&&c.state.card, on:document.getElementById('evPanel').classList.contains('on') }; })()`);
const evs = () => J(`window.__evSeen.map(x=>x.t)`);
const closeAny = () => J(`(()=>{ for (const id of ['guideClose','monthGo','mealGo','coachClose']) { const g=document.getElementById(id); if(g && g.offsetParent) g.click(); } return 1; })()`);
const S1 = {};
/* ㉠ 새 판 첫 대사 */
S1.intro = async () => {
  await fresh(null); const L = await linesOf('intro'), a = await talk(); await click('dlgBox'); await sleep(300); const b = await talk();
  ok(a.on && a.t === L[0] && b.t === L[1], '㉠ 판 — 새 판 첫 대사 둘째 줄에 섰다', JSON.stringify([a.t, b.t]));
  await sleep(700); await again(); const c = await talk(); await shot('intro_again');
  ok(c.on && c.t === L[0], '㉠-1 둘째 줄에서 새로고침 → 서막이 첫 줄부터 다시 섬', JSON.stringify(c));
  const g = await readAll(); await sleep(700); await again(); const d = await readAll();
  ok(!d.includes(L[0]) && !d.includes(L[1]), '㉠-2 다 읽고 새로고침 → 서막이 안 섬', JSON.stringify({ 읽은줄: g.length, 다시선것: d }));
  await fresh(null); const e = await talk(); await click('dlgSkip'); await sleep(700); await again(); const f = await readAll();
  ok(e.t === L[0] && !f.includes(L[0]) && !f.includes(L[1]), '㉠-3 [건너뛰기] 뒤 새로고침 → 서막이 안 섬', JSON.stringify(f));
};
/* ㉡ 몬스테라 도착 날 */
S1.gift = async () => {
  await fresh(read(SV.d7, S => { const p = S.firstPlay.beansprout.pots[0]; Object.assign(p, { startedOnDay: 2, idleSinceDay: 2, ageDays: 5, dliHist: [0, 0, 0, 0, 0] }); }));
  await readAll(); await closeAny(); const G = await linesOf('god1'), M = await linesOf('monsteraArrived');
  await J(`(()=>{ const b=document.getElementById('harvestCrop'); if(b&&!b.disabled) b.click(); return (b||{}).innerText; })()`);
  let t = null; for (let i = 0; i < 40; i++) { await sleep(400); t = await talk(); if (t.on && [...G, ...M].includes(t.t)) break; }
  const seq = []; for (let i = 0; i < 2; i++) { seq.push((await talk()).t); await click('dlgBox'); await sleep(300); }
  const at = await talk(); ok(t.on && G.includes(seq[0]), '㉡ 판 — 둘째 거둠에 도착 묶음(god1 → 장면)이 섰다', JSON.stringify({ seq, 지금: at.t }));
  await sleep(700); await again(); const r = await readAll(); await shot('gift_again');
  ok(M.every(x => r.includes(x)), '㉡-1 두 줄 읽고 새로고침 → 선물 장면이 처음부터 끝까지 다시 섬', JSON.stringify({ 장면줄: M.length, 선줄: r.length, 첫: r[0] }));
  await sleep(700); await again(); const r2 = await readAll(); ok(!M.some(x => r2.includes(x)), '㉡-2 다 읽은 뒤 새로고침 → 안 섬', JSON.stringify(r2));
};
/* ㉢ 사건 카드 */
S1.card = async () => {
  await fresh(read(SV.d14, S => { const b = S.tutorial.bjEvents; delete b.seen.truck; delete b.choice.truck; b.last = 6; b.cat = { due: null }; S.shop.orders = []; }));
  let c = null; for (let k = 0; k < 4; k++) { const d0 = await J(`window.__S().day`); await readAll(); await closeAny(); await click('next');
    for (let i = 0; i < 30; i++) { await sleep(400); await closeAny(); await readAll(40); c = await card(); if (c.on) break; if (i > 14 && (await J(`window.__S().day`)) > d0 && !c.pending) break; } if (c.on) break; }
  ok(c.on && !!c.card, '㉢ 판 — 아침에 사건 카드가 섰다', JSON.stringify(c)); const k0 = c.shown;
  await sleep(700); await again(); for (let i = 0; i < 12; i++) { await sleep(500); await readAll(40); c = await card(); if (c.on) break; } await shot('card_again');
  ok(c.on && c.shown === k0 && !!k0, '㉢-1 안 고르고 새로고침 → 같은 카드가 다시 섬', JSON.stringify(c));
  if (!c.on) return;
  await click('evB'); await sleep(900); await readAll(); await sleep(700); await again(); await readAll(); await sleep(4000); c = await card();
  ok(!c.on && !c.pending, '㉢-2 고른 뒤 새로고침 → 안 섬', JSON.stringify(c));
};
/* ㉣ 며칠 만에 */
S1.away = async () => {
  /* 옛 판은 켤 때 밀린 업적 알림(🏅 첫 거둠)이 먼저 서서 반김이 비켜선다 — 한 번 켜 흘려보낸 판의 저장 때만 한 시간 앞으로 */
  await fresh(read(SV.d14)); await readAll(); await sleep(3000); await J(`(()=>{ window.dispatchEvent(new Event('pagehide')); return 1; })()`); const o1 = JSON.parse(await page.eval(`localStorage.getItem('byeot/save/1')`));
  o1.savedAtMs = Date.now() - 3600e3; o1.savedAt = new Date(o1.savedAtMs).toISOString(); await fresh(o1); await sleep(2500); await shot('away'); const t = await talk(); await sleep(5500); const e = await evs();
  ok(e.filter(x => /지금은 Day 14입니다/.test(x)).length === 1, '㉣-1 한 시간 떠난 판 → «지금은 Day 14입니다» 한 번', JSON.stringify({ e, 대사중: t.on }));
  await again(); await sleep(4000); const e2 = await evs(); ok(!e2.some(x => /지금은 Day/.test(x)), '㉣-2 방금 닫은 판 → 안 섬', JSON.stringify(e2));
};
/* ㉤ 멈춘 몬스테라 */
S1.stop = async () => {
  await fresh(read(SV.d14)); await readAll(); const a = await J(`document.getElementById('plantToday').innerText`); ok(a === '', '㉤-1 잘 자라는 판을 켠 직후 → 아래 줄이 빔', JSON.stringify(a));
  await fresh(read(SV.d14, S => { S.dliHist = S.dliHist.map(v => (typeof v === 'number' ? 0.2 : { ...v, dli: 0.2 })); })); await readAll();
  const b = await J(`({ t: document.getElementById('plantToday').innerText, where: (document.getElementById('mcWhere')||{}).innerText })`); await shot('stop');
  /* ★ 12-26 f3 — 왜 빨강이었나: 12-25 w1 이 «자리는 밝은데 7일 평균만 덜 찬» 판의 글을 통째로 바꿨는데 이 자는 옛 글 «자라지 않고 있습니다»를 기다렸다.
       이 판이 바로 그 판이라(자리 그대로 · dliHist 만 0.2) 그 줄을 끝까지 맞춰 본다(옛 글 · 다른 까닭의 글이면 빨강) */
  ok(b.t.trim() === '⏸ 아직은 자라지 않습니다 — 자리는 이제 밝습니다. 그대로 두면 며칠 뒤부터 자랍니다', '㉤-2 빛이 모자라 멈춘 판을 켠 직후 → 까닭 한 줄', JSON.stringify(b));
};
/* ㉥ 새 잎 — 말린 새순이 펴지는 날을 먼저 찾고, 그 전날 판을 다시 켜 첫 [다음 날]을 누른다 */
S1.leaf = async () => {
  const phase = () => J(`(()=>{ const m=window.__S().firstPlay.monstera; return { day: window.__S().day, ph: m.growthPhase&&m.growthPhase.phaseId }; })()`);
  const next = async () => { await J(`(()=>{ const S=window.__S(); if (S.pots[0]) S.pots[0].wateredOnDay = S.day; return 1; })()`);   /* 날마다 물 준 판 — 마르면 새순이 안 펴진다 */ const d0 = (await phase()).day; await readAll(); await closeAny(); await J(`(()=>{ const p=document.getElementById('evPanel'); if(p.classList.contains('on')) document.getElementById('evB').click(); return 1; })()`); await sleep(250); await readAll(); await click('next');
    for (let i = 0; i < 50; i++) { await sleep(300); await closeAny(); if ((await phase()).day > d0) break; } await sleep(900); };
  await fresh(read(SV.d14, S => { S.shop.orders = []; })); let prev = await phase(), keep = null, hit = null; const path = [prev];
  for (let k = 0; k < 12; k++) { await J(`(()=>{ window.dispatchEvent(new Event('pagehide')); return 1; })()`); keep = await page.eval(`localStorage.getItem('byeot/save/1')`); await next(); const p = await phase(); path.push(p); if (/^spear_/.test(prev.ph || '') && /^leaf_/.test(p.ph || '')) { hit = { 앞: prev, 뒤: p }; break; } prev = p; }
  ok(!!hit && !!keep, '㉥ 판 — 말린 새순이 다음 날 펴지는 판을 찾았다', JSON.stringify(path.map(p => `${p.day}:${p.ph}`)));
  if (!hit) return;
  await fresh(JSON.parse(keep)); const p0 = await phase(); await next(); for (let i = 0; i < 10; i++) { await sleep(400); await readAll(40); } await shot('leaf'); const e = await evs(), p1 = await phase(), lg = await J(`(window.__stageLog||[]).map(x=>x.kind)`);
  ok(p0.ph === hit.앞.ph && /^leaf_/.test(p1.ph) && lg.includes('leafOpen') && e.some(x => /새 잎이 펴졌습니다/.test(x)), '㉥-1 다시 켠 뒤 첫 [다음 날] → «새 잎이 펴졌습니다»', JSON.stringify({ p0, p1, lg, e }));
};
/* 깨질 길 — r1 이 엉뚱한 줄을 되살리나(core 반박 · r1b) */
S1.edge = async () => {
  /* ⓐ 엔딩 대사 도중 닫음 → 덮개 → 그날 진로 → 다시 켬 */
  const E = await (async () => { await fresh(read(SV.d25)); await readAll(); return linesOf('endingHome'); })();
  await J(`(()=>{ const S=window.__S(); S.story.ending.doneOnDay=S.day; window.__dlgOpen(['endingHome']); return 1; })()`); await sleep(300); await click('dlgBox'); await sleep(500);
  await again(); const cov = await J(`document.getElementById('chapterEnd').classList.contains('on')`), t0 = await talk();
  ok(cov === true && !t0.on, 'ⓐ 판 — 엔딩 대사 도중 닫고 켜면 덮개만 선다', JSON.stringify({ cov, t0 }));
  await J(`(()=>{ const S=window.__S(); S.story.job={ id:'shop', sinceDay:S.day, openedOn:S.day }; return 1; })()`); await sleep(300); await again();
  const job = await J(`JSON.stringify(window.__S().story.job)`), a = await readAll();
  ok(!!job && job !== 'null' && !E.some(x => a.includes(x)), 'ⓐ 진로를 고른 뒤 다시 켜도 엔딩 줄이 안 되살아남', JSON.stringify({ job, 선줄: a.slice(0, 3), n: a.length }));
  /* ⓑ 이사 되묻기 앞 한마디 */
  await fresh(read(SV.d25)); await readAll(); await J(`window.__dlgOpen(['moveLowCash'])`); await sleep(600); const b0 = await talk(); await again(); const b = await readAll(), ML = await linesOf('moveLowCash');
  ok(b0.on && !ML.some(x => b.includes(x)), 'ⓑ [이사] 앞 한마디(moveLowCash)는 다시 켜도 안 섬', JSON.stringify(b));
  /* ⓒ 차례 — 예전에 한 번 난 되풀이 줄(rentSoon)이 오늘 뒤에 섰다 */
  await fresh(read(SV.d25, S => { const T = S.talk; const drop = ['rentSoon', 'questDoneFiveRadish', 'varieSeen']; T.seen = T.seen.filter(x => !drop.includes(x)); T.recent = ['rentSoon', ...T.recent.filter(x => !drop.includes(x)), 'varieSeen', 'rentSoon']; T.lastDay.varieSeen = S.day; T.lastDay.rentSoon = S.day; }));
  const V = await linesOf('varieSeen'), R = await linesOf('rentSoon'), c = await readAll(), iV = c.indexOf(V[0]), iR = c.indexOf(R[0]);
  ok(iV >= 0 && iR > iV, 'ⓒ 오늘 난 차례(장면 → 월세 예고) 그대로 되살아남', JSON.stringify({ iV, iR, c: c.slice(0, 4) }));
};
const run = ONLY.length ? ONLY : Object.keys(S1);
for (const k of run) { console.log('── ' + k); const t0 = Date.now(); try { await S1[k](); } catch (e) { ok(false, k + ' 자가 멈춤', (e && e.message || '').slice(0, 200)); } console.log(`   (${Math.round((Date.now() - t0) / 1000)}초)`); }
ok(exc.length === 0, '예외 0', JSON.stringify(exc.slice(0, 3)));
console.log(bad ? `⛔ ${bad}개 FAIL / ${n}` : `전부 통과 ${n}`);
await page.close(); process.exit(bad ? 1 : 0);
