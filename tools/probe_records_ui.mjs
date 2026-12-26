/* tools/probe_records_ui.mjs — C 첫 묶음 업적 화면(core 12-16 · plan-ui-fun §C «화면» · 잴 차례 ㉯ ㉲ · 사람 손 · 고정 복사본만)
   판: SAVE(기본 Day 91 옛 세이브 · 업적 칸 없음 · 읽기만) · W(기본 390) × 844
   ㉮ 옛 세이브 채움 — 칸이 서고(S.records) · 배너 0(«🏅» 배너가 8초 동안 안 섬)
   ㉯ [나] 창 넷째 단추 «🏅 업적 n/16»(n = 찍힌 수) · 셋째는 그대로 «💬 의견 보내기»(A5)
   ㉰ 누르면 업적 창 — 줄 열여섯 · 찍힌 줄 «{이름} · Day n» 또는 «· 날 모름» · 안 찍힌 줄은 «?» 하나(이름 0) · 줄마다 한 줄(안 꺾임 · 안 잘림) · 창이 화면 안
   ㉱ 새로 찍힘 — 안 찍힌 열쇠 하나를 엔진 칸으로 참이 되게 하면 1~3초 안에 배너 «🏅 {이름}» · 아래 줄 · 같은 날 둘째는 배너 0
   ㉲ 다시 불러도(세이브 → 새로 고침) 찍힌 것 그대로 · 수 n+2
   예외 0 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9451', OUT = process.env.OUT || null;
const SAVE = process.env.SAVE || 'C:/Users/pc/byeot-core-keep/f2/human_g_d91.json';
const W = Number(process.env.W || 390);
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d ? '  → ' + d : ''}`); if (!c) bad++; return c; };
const exc = [];
const page = await launch({ width: W, height: 844, dpr: 2 });
page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0].slice(0, 200)); });
const J = async (js) => JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify(await (${js})); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true, 120000));
const mev = (type, x, y, buttons) => page.send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', buttons, clickCount: 1 });
const tapAt = async (x, y) => { await mev('mouseMoved', x, y, 0); await mev('mousePressed', x, y, 1); await sleep(60); await mev('mouseReleased', x, y, 0); };
const centerOf = sel => J(`(()=>{ const e=${sel}; if(!e) return null; e.scrollIntoView({block:'nearest'}); const r=e.getBoundingClientRect(); return r.width>0 ? { x:r.left+r.width/2, y:r.top+r.height/2 } : null; })()`);
const tapEl = async sel => { const c = await centerOf(sel); if (c && !c.탈) await tapAt(c.x, c.y); return c; };
const shot = async name => { if (!OUT) return; const r = await page.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${OUT}/${name}_${W}.png`, Buffer.from(r.data, 'base64')); };
await page.send('Runtime.enable');
await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__byeotSkipDayAnim=true; window.__recBanners=[];
  new MutationObserver(()=>{ try { const e=document.getElementById('event'); if(e && e.classList.contains('on') && /🏅/.test(e.textContent)) { const t=e.textContent; if(window.__recBanners[window.__recBanners.length-1]!==t) window.__recBanners.push(t); } } catch(_){} })
    .observe(document, { subtree:true, childList:true, attributes:true, attributeFilter:['class'] });` });
await page.goto(`${BASE}/data/balance/homes.json`);
await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(fs.readFileSync(SAVE, 'utf8'))}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
const boot = async () => {
  await page.waitFor('window.__byeotBooted === true', 300000, 500); await page.waitFor('!!window.__rv', 240000, 500);
  await page.waitFor(`(()=>{ const s=document.getElementById('stage'); return s.classList.contains('room-ok') && !s.classList.contains('room-loading'); })()`, 120000, 300);
};
const talk = async (max = 160) => { for (let i = 0; i < max; i++) { const t = await J(`document.getElementById('stage').classList.contains('talking')`); if (t !== true) return i;
  await page.eval(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`, false); await sleep(200); } return max; };
await page.goto(`${BASE}/game.html`); await boot();
await sleep(2500); await talk(); await sleep(1500); await talk();
const raw0 = JSON.parse(fs.readFileSync(SAVE, 'utf8'));
const st0 = raw0.state || raw0;
console.log('  세이브 칸 records:', JSON.stringify(st0.records === undefined ? '없음' : st0.records), ' Day', st0.day);
await sleep(8000);
const r0 = await J(`(()=>{ const S=window.__S(); return { rec: S.records, q: S.recordsWork && S.recordsWork.q, ban: window.__recBanners.slice() }; })()`);
const n0 = r0.rec ? Object.keys(r0.rec).length : -1;
ok(!!r0.rec && n0 > 0 && (r0.q || []).length === 0 && r0.ban.length === 0, '㉮ 옛 세이브 채움 — 칸 섬 · 배너 차례 0 · «🏅» 배너 0(8초+)', JSON.stringify(r0).slice(0, 400));
/* [식물] 탭 → [나] */
await tapEl(`document.getElementById('navPlants')`); await sleep(700);
for (let i = 0; i < 4; i++) { if (await J(`document.getElementById('detail').classList.contains('on')`)) break; await tapEl(`document.getElementById('meChip')`); await sleep(1200); }
const me = await J(`(()=>({ on: document.getElementById('detail').classList.contains('on'), bs: [...document.querySelectorAll('#dBtns button')].map(b=>b.textContent) }))()`);
ok(me.on && me.bs[2] === '💬 의견 보내기' && me.bs[3] === `🏅 업적 ${n0}/16`, '㉯ [나] 넷째 단추 «🏅 업적 n/16» · 셋째 «💬 의견 보내기» 그대로', JSON.stringify(me));
/* ★ 12-16 총괄 06:28 — 단추 넷 · 문단이 낱말 가운데서 안 갈리나(글자마다 줄 높이를 재어 한 낱말이 두 줄에 걸치면 갈림) · 넘침 0 */
const wb = await J(`(()=>{ const splitOf = el => { const out = []; if (!el) return ['(없음)'];
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) { const t = n.textContent;
      for (const m of t.matchAll(/\\S+/g)) { const tops = [];
        for (let k = m.index; k < m.index + m[0].length; k++) { const c = t.charCodeAt(k); if (c >= 0xD800 && c <= 0xDFFF) continue;
          const r = document.createRange(); r.setStart(n, k); r.setEnd(n, k + 1); const rc = r.getClientRects()[0]; if (rc && rc.width > 0) tops.push(rc.top); }
        if (tops.length && Math.max(...tops) - Math.min(...tops) > 6) out.push(m[0]); } }
    return out; };
  const bs = [...document.querySelectorAll('#dBtns button')], p = document.querySelector('#dBody > p');
  return { split: [...bs.flatMap(b => splitOf(b)), ...splitOf(p)], over: [...bs, p].filter(e => e && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.slice(0, 14)),
           lines: bs.map(b => Math.round(b.getBoundingClientRect().height)) }; })()`);
ok(!!wb && !wb.탈 && Array.isArray(wb.split) && wb.split.length === 0 && Array.isArray(wb.over) && wb.over.length === 0, `㉯ [나] 단추 넷 · 문단: 낱말 가운데 갈림 0 · 넘침 0(${W})`, JSON.stringify(wb));
await shot('rec_me');
if (me.bs[3]) await tapEl(`[...document.querySelectorAll('#dBtns button')][3]`);
await sleep(800);
const pv = await J(`(()=>{ const p=document.getElementById('recordsPanel'); if(!p) return { none:true }; const c=p.querySelector('.popcard').getBoundingClientRect();
  const rows=[...p.querySelectorAll('#recordsRows .qrow')].map(r=>{ const k=r.querySelector('.qko'); const b=r.getBoundingClientRect();
    return { done: r.classList.contains('done'), t: (k||r).textContent.trim(), h: Math.round(b.height), cut: k ? k.scrollWidth > k.clientWidth + 1 : false, l: Math.round(b.left), r: Math.round(b.right) }; });
  return { on: p.classList.contains('on'), head: document.getElementById('recordsHead').textContent, rows, card: { l: Math.round(c.left), r: Math.round(c.right), t: Math.round(c.top), b: Math.round(c.bottom) }, vw: innerWidth, vh: innerHeight }; })()`);
const rowsOk = pv.rows && pv.rows.length === 16 && pv.rows.every(r => r.done ? /^.+ · (Day \d+|날 모름)$/.test(r.t) : r.t === '?') && pv.rows.filter(r => r.done).length === n0;
ok(pv.on && rowsOk, '㉰ 업적 창 — 줄 16 · 찍힌 줄 «이름 · Day n | 날 모름» · 안 찍힌 줄 «?»', JSON.stringify({ on: pv.on, head: pv.head, rows: pv.rows && pv.rows.map(r => r.t) }).slice(0, 700));
const hs = (pv.rows || []).map(r => r.h);
ok(pv.rows && pv.rows.every(r => !r.cut) && Math.max(...hs) <= Math.min(...hs) + 2 && pv.rows.every(r => r.l >= 0 && r.r <= pv.vw), `㉰ 줄마다 한 줄(안 꺾임 · 안 잘림 · ${W})`, JSON.stringify({ h: [Math.min(...hs), Math.max(...hs)], cut: (pv.rows || []).filter(r => r.cut).map(r => r.t) }));
ok(pv.card && pv.card.l >= 0 && pv.card.r <= pv.vw && pv.card.t >= 0, `㉰ 창이 화면 안(${W})`, JSON.stringify(pv.card));
await shot('rec_panel');
await tapEl(`document.getElementById('recordsGo')`); await sleep(500);
await tapEl(`document.getElementById('dClose')`); await sleep(600);
await page.eval(`(()=>{ document.querySelectorAll('.pop.on').forEach(p=>{ const c=p.querySelector('[id$=Close]'); if(c) c.click(); }); return 1; })()`, false);
/* ㉱ 새로 찍힘 — 안 찍힌 것 가운데 엔진 칸으로 참이 되게 할 수 있는 것 */
const live = await J(`(()=>{ const S=window.__S(); const R=S.records||{};
  const can = [['first:care_return', ()=>{ S.jobCare = S.jobCare || {}; S.jobCare.saved = (S.jobCare.saved||0) + 1; }],
               ['first:delivery', ()=>{ S.jobShop = S.jobShop || {}; S.jobShop.done = (S.jobShop.done||0) + 1; }],
               ['first:breed_name', ()=>{ S.jobBreed = S.jobBreed || {}; (S.jobBreed.varieties = S.jobBreed.varieties || []).push({ slot:'probe', day:S.day, name:'잰것' }); }]];
  const todo = can.filter(([k]) => R[k] == null);
  if (todo.length < 2) return { 탈: '안 찍힌 열쇠가 둘 안 됨 ' + JSON.stringify(Object.keys(R)) };
  window.__recBanners.length = 0; todo[0][1](); window.__recTodo = todo.map(t=>t[0]);
  return { k1: todo[0][0], k2: todo[1][0], day: S.day }; })()`);
let b1 = null;
for (let i = 0; i < 12 && !b1; i++) { await sleep(500); const bb = await J(`window.__recBanners.slice()`); if (bb && bb.length) b1 = bb[0]; }
const want1 = { 'first:care_return': '🏅 첫 돌려줌처음으로 맡은 화분을 돌려줬다.', 'first:delivery': '🏅 첫 납품처음으로 주문을 납품했다.', 'first:breed_name': '🏅 첫 품종처음으로 품종 이름을 지었다.' };
ok(!live.탈 && b1 === want1[live.k1], '㉱ 새로 찍힘 → 1~6초 안에 배너 «🏅 {이름}» + 아래 줄', JSON.stringify({ live, b1 }));
await shot('rec_banner');
await J(`(()=>{ const S=window.__S(); const k=window.__recTodo[1];
  if (k==='first:delivery') { S.jobShop = S.jobShop || {}; S.jobShop.done = (S.jobShop.done||0)+1; }
  if (k==='first:breed_name') { S.jobBreed = S.jobBreed || {}; (S.jobBreed.varieties = S.jobBreed.varieties || []).push({ slot:'probe2', day:S.day, name:'잰것둘' }); }
  return 1; })()`);
await sleep(9000);
const r2 = await J(`(()=>{ const S=window.__S(); return { rec: S.records, q: S.recordsWork.q, shown: S.recordsWork.shown, day: S.day, ban: window.__recBanners.slice() }; })()`);
/* ★ 12-26 y17c — 둘째는 줄에서 기다리거나(다음 날) 떠 있는 배너 아래 한 줄로 붙는다. 따로 서는 🏅 배너는 하루 하나 그대로 */
const own2 = r2.ban.filter(b => !b.startsWith(r2.ban[0])).length, line2 = r2.ban.some(b => b.startsWith(r2.ban[0]) && b.length > r2.ban[0].length && b.slice(r2.ban[0].length).startsWith('🏅'));
ok(r2.rec && r2.rec[live.k2] === r2.day && r2.ban.length >= 1 && own2 === 0 && (r2.q.includes(live.k2) !== line2), '㉱ 같은 날 둘째는 찍히되 따로 서는 배너 0(다음 날 차례거나 떠 있는 배너 아래 한 줄)', JSON.stringify(r2).slice(0, 400));
/* ㉲ 다시 불러도 */
await page.eval(`(()=>{ try { window.__saveNow && window.__saveNow(); } catch(e){} return 1; })()`, false);
await sleep(1500);
await page.goto(`${BASE}/game.html`); await boot(); await sleep(2500); await talk(); await sleep(1500); await talk();
const r3 = await J(`(()=>{ const S=window.__S(); return { n: Object.keys(S.records||{}).length, k1: S.records[${JSON.stringify(live.k1 || '')}], k2: S.records[${JSON.stringify(live.k2 || '')}], day: S.day }; })()`);
ok(r3.n === n0 + 2 && r3.k1 === r2.day && r3.k2 === r2.day, '㉲ 다시 불러도 찍힌 것 그대로 · 수 n+2', JSON.stringify(r3));
ok(exc.length === 0, `처리 안 된 예외 0(${exc.length})`, JSON.stringify(exc.slice(0, 3)));
console.log(bad ? `probe_records_ui: 빨강 ${bad}` : 'probe_records_ui: 다 통과');
process.exit(bad ? 1 : 0);
