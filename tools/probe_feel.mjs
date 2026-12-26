/* tools/probe_feel.mjs — core 12-26 f2 손맛 셋(팔기 · 할 일 완료 · 심기 끝) · 진짜 터치 · 저장 판은 읽기만(고친 것은 메모리 속 사본)
   재는 것: 손짓 하나에 그 소리 하나 · 띠로롱 자리에 덧대지 않음 · 소지금이 앞 값 → 끝 값으로 올라가 끝 값에 선다 · 시루가 눌렸다 제 크기로 돌아온다 ·
           ✓ 는 칩이 보일 때 한 번 · 배너 수는 그대로 · ?feel=0 이면 예전 그대로 · 예외 0
   PART = sell,sow,chime,deal,off,calm (쉼표) · W · H · OUT · BYEOT_URL */
import fs from 'node:fs';
const { launch, sleep } = await import('./test_cdp.mjs');
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9479', OUT = process.env.OUT || null, W = Number(process.env.W || 360), H = Number(process.env.H || 800);
const PART = (process.env.PART || 'sell,sow,chime,deal,off,calm').split(',');
const DIR = process.env.SAVES || 'C:/Users/pc/byeot-core-keep';
const S25 = `${DIR}/runs/pace/normal_d25_390.json`, S7 = `${DIR}/runs/pace/normal_d7_390.json`, S445 = process.env.LATE || `${DIR}/critic8/tworoom_shop_first.json`;
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m, d) => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d === undefined ? '' : '  → ' + JSON.stringify(d)}`); if (!c) bad++; return c; };
const page = await launch({ width: W, height: H, dpr: 2, mobile: true });
const exc = []; page.on((m, p) => { if (m === 'Runtime.exceptionThrown') exc.push(String((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text).split('\n')[0]); });
await page.send('Runtime.enable'); await page.send('Page.enable'); await page.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
const J = async js => { const r = JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify((await (${js})) ?? null); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true, 120000)); if (r && r.탈) { console.log('  ⚠ 자의 탈', r.탈, js.slice(0, 90)); bad++; } return r; };
const shot = async k => { if (OUT) await page.shot(`${OUT}/${W}_${k}.png`); };
const tapXY = async (x, y) => { await page.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await sleep(50); await page.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
const spot = sel => J(`(()=>{ const b=document.querySelector(${JSON.stringify(sel)}); if(!b||!b.offsetParent) return null; b.scrollIntoView({block:'center'}); const q=b.getBoundingClientRect(), x=q.left+q.width/2, y=q.top+q.height/2, t=document.elementFromPoint(x,y); return { x, y, hit: !!(t&&b.contains(t)), dis: !!b.disabled, top: t ? (t.id||t.className||t.tagName) : null, ko: b.textContent.trim().slice(0,40) }; })()`);
const tapSel = async (sel, n = 25, soft = false) => { let r = null; for (let i = 0; i < n; i++) { const a = await spot(sel); await sleep(160); r = await spot(sel); if (a && r && r.hit && !r.dis && Math.abs(a.y - r.y) < 2) { await tapXY(r.x, r.y); return r; } await sleep(140); } if (!soft) ok(false, `누를 자리 없음 ${sel}`, r); return null; };
const talking = () => J(`document.getElementById('stage').classList.contains('talking')`);
const talk = async () => { let n = 0; for (let i = 0; i < 90; i++) { if (!(await talking())) { await sleep(260); if (!(await talking())) break; } await J(`(()=>{ document.getElementById('dlgBox').click(); return 1; })()`); n++; await sleep(90); } return n; };
const quiet = async () => { for (let k = 0; k < 6; k++) { await talk(); const r = await J(`(()=>{ const c=document.getElementById('coachClose'), g=document.getElementById('stage').classList.contains('coaching'); if (g&&c) { c.click(); return 'coach'; }
  const p=document.querySelector('.pop.on'); if(p){ const x=p.querySelector('#evPanel button,.close,[data-close],button.ghost,button.no,button.cancel,button'); if(x){ x.click(); return p.id; } } const e=document.getElementById('event'); if(e.classList.contains('on')){ e.click(); return 'banner'; } return ''; })()`); if (!r) break; await sleep(420); } };
const SPY = `(async()=>{ const { sfx } = await import('/src/game/sfx.js'); window.__sc=[]; for (const n of ['chime','thud','coin','stamp','soil']) { const f=sfx[n]; if(!f) continue; sfx[n]=o=>{ const r=f(o); window.__sc.push({ t:Math.round(performance.now()), n, r }); return r; }; }
  window.__cash=[]; const m=document.getElementById('resFood'); new MutationObserver(()=>window.__cash.push([Math.round(performance.now()), m.textContent])).observe(m,{childList:true,characterData:true,subtree:true});
  window.__chip=[]; const c=document.getElementById('questChip'); new MutationObserver(()=>{ const s=getComputedStyle(c); window.__chip.push({ t:Math.round(performance.now()), cls:c.className, done:c.dataset.done||'', vis:s.visibility+'/'+s.opacity, talk:document.getElementById('stage').classList.contains('talking') }); }).observe(c,{attributes:true,attributeFilter:['class','data-done']});
  window.__bn=0; const e=document.getElementById('event'); new MutationObserver(()=>{ window.__bn++; }).observe(e,{childList:true});
  window.__pot=null; const box=k=>{ try { const b=window.__rv.plantBox(k); return b?+(b.box.max[1]-b.box.min[1]).toFixed(4):null; } catch { return null; } };
  const f=()=>{ if(window.__pot) for(const k of window.__pot.keys){ const p=window.__rv.plants().find(q=>q.potId===k); if(p) (window.__pot.log[k] ||= []).push([Math.round(performance.now()), box(p.key)]); } requestAnimationFrame(f); }; requestAnimationFrame(f); return Object.keys(sfx).length; })()`;
const open = async (o, q = '') => {
  o.savedAtMs = Date.now(); o.savedAt = new Date().toISOString();
  await page.goto(`${BASE}/data/balance/homes.json`);
  await page.eval(`(async()=>{ await new Promise(r=>{ const q=indexedDB.deleteDatabase('byeot'); q.onsuccess=q.onerror=q.onblocked=()=>r(1); }); localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(JSON.stringify(o))}); localStorage.setItem('byeot.guide.seen','1'); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, true);
  await page.goto(`${BASE}/game.html${q}`); await page.waitFor('window.__byeotBooted === true && !!window.__bootInfo && window.__bootInfo().settled === true && !!window.__rv', 240000, 200); await sleep(1500);
  await quiet(); await J(SPY); await sleep(300); };
const clear = () => J(`(()=>{ window.__sc.length=0; window.__cash.length=0; window.__chip.length=0; window.__bn=0; return 1; })()`);
const snd = async () => { const a = await J(`window.__sc`); const n = {}; for (const x of a) if (x.r) n[x.n] = (n[x.n] || 0) + 1; return { n, a }; };
const cashNow = () => J(`window.__S().tutorial.cashWon`), won = t => Number(String(t).replace(/[^0-9-]/g, ''));
const until = async (js, ms = 30000, gap = 120) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await J(js)) return true; await sleep(gap); } return false; };
/* 소지금 — 앞 값에서 끝 값까지 줄지 않고 올라가 끝 값에 선다 · 0.5초쯤 */
const roll = async (from, m) => { await sleep(1100); const L = await J(`window.__cash`), to = await cashNow(), v = L.map(x => won(x[1])); const txt = await J(`document.getElementById('resFood').textContent`);
  const i = v.indexOf(from), up = v.slice(Math.max(0, i)), mono = up.every((x, k) => !k || x >= up[k - 1]), mid = new Set(up.filter(x => x > from && x < to)).size, ms = i >= 0 ? L[L.length - 1][0] - L[i][0] : 0;
  ok(won(txt) === to && to > from, `${m} — 끝 값에 선다`, { 앞: from, 끝: to, 글: txt }); return { mono, mid, ms, 첫: v[0], n: v.length }; };
const d25 = () => { const o = JSON.parse(fs.readFileSync(S25, 'utf8')), s = o.state, P = s.firstPlay.beansprout.pots, ripe = P.find(p => p.ageDays === 5);
  for (const id of ['crop_01_01', 'crop_01_02', 'crop_01_04']) { const p = P.find(x => x.id === id); Object.assign(p, { startedOnDay: ripe.startedOnDay, ageDays: ripe.ageDays, dliHist: JSON.parse(JSON.stringify(ripe.dliHist || [])) }); }
  Object.assign(P.find(x => x.id === 'crop_01_05'), { sown: false, startedOnDay: null, ageDays: 0, dliHist: [], harvested: false, harvestCount: 0 });
  s.shop.stock.bean_seed = 8; Object.assign(s.stamina, { left: 20, max: 20 });
  const L = s.firstPlay.food.pantryLots; s.firstPlay.food.pantryLots = [...L, ...L.slice(1), ...L.slice(1)].map(x => ({ ...x }));
  s.stamina.questsTaken.push('siru8'); s.stamina.questsOpenedOn.sell_surplus = s.day; s.tutorial.sellNoAsk = true; return o; };
const stampRow = async () => { const c = await J(`window.__chip`), go = c.filter((x, i) => /\bgo\b/.test(x.cls) && !(i && /\bgo\b/.test(c[i - 1].cls))); return { go, last: c[c.length - 1] }; };

if (PART.includes('sell')) { console.log('── 팔기(채소 두 길) · 할 일 완료'); await open(d25()); await shot('sell_0');
  let c0 = await cashNow(); await clear(); const b = await tapSel('#sellSurplusBtn'); await sleep(170); await shot('sell_1_roll'); const a = await roll(c0, '남는 채소 팔기'); let s = await snd();
  ok(a.mono && a.mid >= 4 && a.ms >= 350 && a.ms <= 950, '소지금이 0.5초쯤 올라간다(줄지 않음)', a); ok(s.n.coin === 1 && !s.n.thud, '동전 소리 한 번', { 단추: b && b.ko, ...s.n }); await shot('sell_2_done');
  const bn = await J(`(document.getElementById('event').innerText||'').replace(/\\s+/g,' ').slice(0,80)`); console.log('  배너', bn);
  const lines = await talk(); const seen = await until(`document.getElementById('questChip').classList.contains('go')`, 25000, 40); await sleep(60); await shot('quest_1_stamp'); await sleep(260); await shot('quest_2_stamp'); await sleep(1300); await shot('quest_3_next');
  const q = await stampRow(); s = await snd(); ok(seen && q.go.length === 1 && s.n.stamp === 1, '✓ 도장 한 번 · 도장 소리 한 번', { 대사: lines, go: q.go, ...s.n });
  ok(q.go.every(x => /^visible/.test(x.vis) && Number(x.vis.split('/')[1]) >= 0.95 && !x.talk), '칩이 보이고 대사가 없을 때 찍힌다', q.go); ok(q.last && !/qdone|go/.test(q.last.cls) && !q.last.done, '도장이 걷히고 다음 글로 바뀐다', { ...q.last, 글: await J(`document.getElementById('questChipText').textContent`) });
  const st = s.a.find(x => x.n === 'stamp'); ok(!!st && Math.abs(st.t - q.go[0].t) < 120, '소리와 도장이 같은 때', { 소리: st && st.t, 도장: q.go[0] && q.go[0].t });
  await quiet(); await clear(); c0 = await cashNow(); await tapSel('#navShop'); await sleep(500); await tapSel('#sellPantry'); await sleep(500); await clear(); await tapSel('#pantryGo'); await sleep(170); await shot('sell_3_shop'); const a2 = await roll(c0, '상점에서 보유 채소 팔기'); s = await snd();
  ok(a2.mono && a2.mid >= 4, '소지금이 올라간다', a2); ok(s.n.coin === 1 && !s.n.thud && !s.n.stamp, '동전 소리 한 번 · 도장 없음', s.n); await sleep(400); }

if (PART.includes('sow')) { console.log('── 심기 끝(세 길)'); await open(d25()); const K = await J(`window.__rv.plants().map(p=>[p.potId,p.key])`); console.log('  시루', JSON.stringify(K));
  const watch = ids => J(`(()=>{ window.__pot={ keys:${JSON.stringify(ids)}, log:{} }; return 1; })()`), pressed = async () => { const L = await J(`window.__pot.log`), r = {}; for (const [k, a] of Object.entries(L)) { const v = a.map(x => x[1]).filter(x => x > 0), e = v[v.length - 1], tail = a.filter(x => x[0] > a[a.length - 1][0] - 1600).map(x => x[1]); r[k] = { 끝: e, 가장낮음: Math.min(...tail), 비: +(Math.min(...tail) / e).toFixed(3) }; } return r; };
  const heard = async (m, ids) => { const got = await until(`window.__sc.some(x=>x.n==='soil')`, 40000, 30); await sleep(90); await shot('sow_' + m); await sleep(1300); const s = await snd(), p = await pressed(); ok(got && s.n.soil === 1 && !s.n.thud, `${m} — 흙 소리 한 번`, s.n);
    ok(ids.every(k => p[k] && p[k].비 < 0.95 && p[k].비 > 0.8), `${m} — 심은 시루가 눌렸다 돌아온다`, p); return s; };
  await tapSel('#navPlants'); await sleep(600); await clear(); await watch(['crop_01_05']); await tapSel('#siruList button[data-act="plant"]'); await heard('첫심기', ['crop_01_05']); await quiet();
  await J(`(()=>{ window.__byeotSheet.close(); return 1; })()`); await sleep(500); await clear(); await tapSel('#harvestCrop'); await until(`window.__S().firstPlay.beansprout.pots.filter(p=>p.harvested).length>=4`, 40000); await sleep(600); let s = await snd(); console.log('  거둔 뒤 소리', JSON.stringify(s.n)); await quiet(); await sleep(400);
  const n0 = await J(`window.__S().firstPlay.beansprout.pots.filter(p=>p.harvested).map(p=>p.id)`); await tapSel('#navPlants'); await sleep(600); const one = await J(`(document.querySelector('#siruList button[data-act="sow"]')||{dataset:{}}).dataset.siru`); await clear(); await watch([one]); await tapSel('#siruList button[data-act="sow"]'); await heard('다시심기', [one]); await quiet();
  await J(`(()=>{ window.__byeotSheet.close(); return 1; })()`); await sleep(500); const rest = n0.filter(x => x !== one); await clear(); await watch(rest); await tapSel('#resow'); s = await heard('묶음', rest); const k = await J(`(document.getElementById('event').innerText||'').replace(/\\s+/g,' ').slice(0,60)`); console.log('  배너', k, '· 시루', rest.length); }

if (PART.includes('chime')) { console.log('── 체력 +1 띠로롱과 겹치는 할 일(첫 수확)'); const o = JSON.parse(fs.readFileSync(S7, 'utf8')), s = o.state, p = s.firstPlay.beansprout.pots[0]; const h5 = JSON.parse(fs.readFileSync(S25, 'utf8')).state.firstPlay.beansprout.pots.find(x => x.ageDays === 5);
  Object.assign(p, { startedOnDay: s.day - 5, ageDays: 5, dliHist: h5.dliHist, harvestCount: 0 }); s.firstPlay.beansprout.harvestCount = 0; s.stamina.questsTaken = s.stamina.questsTaken.filter(x => x !== 'first_harvest'); s.stamina.max = 5; s.stamina.left = 5;
  await open(o); await clear(); await tapSel('#navPlants'); await sleep(600); await tapSel('#siruList button[data-act="harvest"]'); await until(`window.__S().stamina.questsTaken.includes('first_harvest')`, 40000); await sleep(500); let r = await snd(); console.log('  그 순간', JSON.stringify(r.n)); ok(r.n.chime === 1 && !r.n.stamp, '끝난 그 순간엔 띠로롱 하나뿐', r.n);
  await J(`(()=>{ window.__byeotSheet.close(); return 1; })()`); await talk(); const seen = await until(`document.getElementById('questChip').classList.contains('go')`, 30000, 40); await sleep(260); await shot('chime_stamp'); await sleep(1300); const q = await stampRow(); r = await snd(); const c = r.a.find(x => x.n === 'chime'), t = r.a.find(x => x.n === 'stamp');
  ok(seen && q.go.length === 1 && r.n.stamp === 1 && r.n.chime === 1, '칩이 보일 때 ✓ 한 번 · 도장 소리 한 번', r.n); ok(!!(c && t) && t.t - c.t > 700, '띠로롱과 떨어져 난다', { ms: c && t ? t.t - c.t : null }); }

if (PART.includes('deal')) { console.log('── 몬스테라 거래 · 구근 · 새 종 · 가구'); const o = JSON.parse(fs.readFileSync(S445, 'utf8')); await open(o); let c0;
  await tapSel('#navShop'); await sleep(700); await tapSel('#sellPlant'); await sleep(700); await tapSel('#varieAskGo'); await sleep(900); await quiet();
  await J(`(()=>{ window.dispatchEvent(new Event('pagehide')); return 1; })()`); const o2 = JSON.parse(await page.eval(`localStorage.getItem('byeot/save/1')`)), l = o2.state.shop.listings[0]; Object.assign(l, { status: 'contacted', contactedOnDay: o2.state.day, contactOnDay: o2.state.day }); console.log('  매물', l.listingId, l.won); await open(o2); await tapSel('#navShop'); await sleep(700);
  if (await J(`!!document.querySelector('#marketList [data-deal]')`)) { await tapSel('#marketList [data-deal]'); await sleep(600); c0 = await cashNow(); await clear(); await tapSel('#varieAskGo'); await sleep(170); await shot('deal_1'); const a = await roll(c0, '몬스테라 거래'); const s = await snd(); ok(s.n.coin === 1 && !s.n.thud, '동전 소리 한 번', s.n); ok(a.mono && a.mid >= 4, '소지금이 올라간다', a); } else ok(false, '거래 단추 없음');
  await quiet(); await J(`(()=>{ window.__byeotSheet.close(); return 1; })()`); await sleep(500); await clear(); c0 = await cashNow(); await J(`(()=>{ const S=window.__S(); S.species ||= {pots:[],corms:[]}; (S.species.corms ||= []).push({ id:'cm_probe', seed:7, origin:'probe', motherKind:null, foundDay:S.day }); window.__byeotCormSell({ id:'cm_probe' }); return 1; })()`); await roll(c0, '구근'); let s = await snd(); ok(s.n.coin === 1 && !s.n.thud, '구근 — 동전 한 번 · 턱 없음', s.n);
  const sp = await J(`((window.__S().species||{}).pots||[]).filter(p=>!p.care).map(p=>p.id)`); if (sp.length) { await quiet(); await clear(); c0 = await cashNow(); await J(`(()=>{ window.__byeotSpeciesSell(${JSON.stringify(sp[0])}); return 1; })()`); await sleep(500); if (await J(`document.getElementById('varieAsk').classList.contains('on')`)) await tapSel('#varieAskGo'); if (await cashNow() > c0) { await roll(c0, '새 종'); s = await snd(); ok(s.n.coin === 1 && !s.n.thud, '새 종 — 동전 한 번 · 턱 없음', s.n); } else console.log('  새 종은 아직 못 판다', await J(`(document.getElementById('event').innerText||'').slice(0,60)`)); } else console.log('  새 종 없음(이 판)');
  await quiet(); await sleep(400); const F = await J(`(window.__rv.furniture()||[]).map(f=>f.uid)`); let sold = 0, clearN = 0;
  /* 판 뒤 방을 다시 짓는 동안 고른 표시가 풀릴 수 있다 ⇒ 풀리면 다시 고른다(세 번까지) · 첫 누름 = 되묻기, 둘째 = 판다 */
  for (const uid of F) { if (sold > 1) break; for (let k = 0; k < 3; k++) { await J(`(()=>{ const f=window.__rv.furniture().find(x=>x.uid===${JSON.stringify(uid)}); if(!f) return 0; window.__furn.clear(); window.__furn.select({ ...f, name:f.preset }, 180, 400); return 1; })()`); await sleep(400);
      const v = await J(`(()=>{ const b=document.getElementById('furnSell'); return b&&b.offsetParent&&!b.disabled ? b.textContent : null; })()`); if (!v || /치우기/.test(v)) break; c0 = await cashNow(); await clear(); if (!(await tapSel('#furnSell', 6, true))) continue; await sleep(500); if (!(await tapSel('#furnSell', 6, true))) continue; await sleep(1300);
      if (await cashNow() > c0) { s = await snd(); ok(s.n.coin === 1 && !s.n.thud, `가구 ${uid} 팔기 — 동전 한 번 · 턱 없음`, s.n); sold++; break; } } await quiet(); await sleep(900); }
  ok(sold > 0, '가구를 하나는 팔아 봤다', sold); }

if (PART.includes('off')) { console.log('── ?feel=0 — 예전 그대로'); await open(d25(), '?feel=0'); let c0 = await cashNow(); await clear(); await tapSel('#sellSurplusBtn'); await sleep(1200); const L = await J(`window.__cash`); let s = await snd(); await talk(); await sleep(7500); const q = await J(`window.__chip`); s = await snd();
  ok(!s.n.coin && !s.n.stamp && !s.n.soil, '새 소리 0', s.n); ok(new Set(L.map(x => x[1])).size === 1, '소지금은 한 번에 바뀐다', L); ok(!q.some(x => /qdone/.test(x.cls)), '도장 없음', q.length); await clear();
  await J(`(()=>{ const S=window.__S(); S.species ||= {pots:[],corms:[]}; (S.species.corms ||= []).push({ id:'cm_probe', seed:7, origin:'probe', motherKind:null, foundDay:S.day }); window.__byeotCormSell({ id:'cm_probe' }); return 1; })()`); await sleep(300); s = await snd(); ok(s.n.thud === 1 && !s.n.coin, '구근은 예전 «턱»', s.n); }

if (PART.includes('calm')) { console.log('── 움직임 줄이기 · 연출 끈 판'); await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await open(d25()); await clear(); await tapSel('#sellSurplusBtn'); await sleep(900); let L = await J(`window.__cash`), s = await snd(); ok(s.n.coin === 1 && new Set(L.map(x => x[1])).size === 1, '움직임 줄이기 — 소리는 나고 숫자는 바로', { ...s.n, L });
  await talk(); const seen = await until(`document.getElementById('questChip').classList.contains('go')`, 25000, 40); ok(seen && (await J(`getComputedStyle(document.getElementById('questChip'),'::after').animationName`)) === 'none', '✓ 는 움직임 없이 선다'); await shot('calm_stamp');
  await page.send('Emulation.setEmulatedMedia', { features: [] }); await open(d25(), '?fast=1'); await clear(); await tapSel('#sellSurplusBtn'); await sleep(900); L = await J(`window.__cash`); ok(new Set(L.map(x => x[1])).size === 1, '연출 끈 판(?fast=1) — 숫자는 바로 끝 값', L); }

ok(exc.length === 0, '처리 안 된 예외 0', exc.slice(0, 3));
console.log(bad ? `probe_feel: 빨강 ${bad}` : 'probe_feel: 다 초록'); await page.close?.(); process.exit(bad ? 1 : 0);
