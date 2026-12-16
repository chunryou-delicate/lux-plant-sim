/* probe_xss.mjs — 덧일 1(총괄 12-16 09:46): 붙여 넣은 세이브의 글 칸에 든 `'"><img src=x onerror=…>` 가 어디서도 안 돈다
   판: SAVE(humanQ_1_d128 · 읽기만)에 칸마다 다른 꼬리표(tag)를 단 꾀 글을 넣는다. VAR 로 세 벌:
     text — 사람 글 칸(일지 · 펼침 줄 제목/부제/그림/카드 · 앨범 키 · 단계 이름 · 어긋남 까닭 · 무늬 잎 자리 · 말 id) · ★[저장 옮기기] 붙여 넣기로 들인다
     ids  — 종류 · id 칸(곳간 kind · 할 일 id · 주문 · 삽수 방법/그릇/상태/줄기 · 자른 자리 · 잎 등급 · 단계 id · 화분 그림)
     core — 판 뼈대(화분 id/종/자리 · 시루 id/자리 · 방 이름) — 게임이 깨져도 «안 도는 것»만 본다
   잰다: 꾀 글이 «돈» 것(onerror → __x) · «요소로 선» 것(data-xss 요소) — 둘 다 0 이어야 한다.
         글로만 보인 칸(innerText · 속성 값)은 «화면에 나왔는데 막혔다»는 덮임 표로 찍는다.
   훑기: [나] · 할 일 칩 · 가방 · 식물 · 상점 · 방 · 할 일 — 연 창에서 새로 보인 단추를 다 한 번씩 누른다 · 끝에 [다음 날](펼침 줄 아침 배너) */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9451', OUT = process.env.OUT || null;
const SAVE = process.env.SAVE || 'C:/Users/pc/byeot-core-keep/runs/f2r1/d2/hq_1/humanQ_1_d128.json';
const W = Number(process.env.W || 390), VAR = process.env.VAR || 'text', SUBMAX = Number(process.env.SUBMAX || 18);
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d ? '  → ' + d : ''}`); if (!c) bad++; return c; };
const t00 = Date.now();
const P = tag => `'"><img src=x data-xss=${tag} onerror=__x('${tag}')>`;
/* ── 꾀 세이브 ── */
const j = JSON.parse(fs.readFileSync(SAVE, 'utf8')); const s = j.state; const TAGS = {};
const put = (tag, path, set) => { try { set(P(tag)); TAGS[tag] = path; } catch (e) { console.log(`  · ${path} 못 넣음 ${e.message}`); } };
const each = (arr, f) => (Array.isArray(arr) ? arr : []).forEach(f);
if (VAR === 'text') {
  put('log', 'log[].msg', v => each(s.log, e => { e.msg = v + ' ' + e.msg; }));
  put('dsr', 'desync.reason', v => { s.desync = { coreDay: s.day, growthCalendar: 1, reason: v }; });
  const p0 = s.pots[0];
  const lb = p0 && p0.leafGrades ? Number(Object.keys(p0.leafGrades)[0]) : 1;
  s.unfurl = [{ potId: p0.id, leafBirth: lb, day: Math.max(0, s.day - 1), leafNo: 3, title: P('uft'), sub: P('ufs'), img: './assets/illust/cards/card_mon_zebra.webp', card: 'card_mon_zebra' }];
  Object.assign(TAGS, { uft: 'unfurl[].title', ufs: 'unfurl[].sub' });
  const gp = s.firstPlay && s.firstPlay.monstera && s.firstPlay.monstera.growthPhase;
  if (gp) { put('phk', 'firstPlay.monstera.growthPhase.phaseKo', v => { gp.phaseKo = v; }); put('nphk', '…growthPhase.nextPhaseKo', v => { gp.nextPhaseKo = v; }); }
  s.talk = { seen: [P('tks')], recent: [P('tkr')], lastDay: {} }; Object.assign(TAGS, { tks: 'talk.seen[]', tkr: 'talk.recent[]' });
  each(s.pots, p => { p.nick = P('nick'); }); each(s.cuttings, c => { c.nick = P('nick'); }); TAGS.nick = 'pots/cuttings[].nick';
  /* ★ 12-16 도감 — 칸의 누구(who) · 그루 id(pot) · 창 칸(dogamUi) — 도감 창 칸을 누르면 그려진다(textContent) */
  s.dogam = { 'bean:crisp_white': { d: Math.max(0, s.day - 3), n: 2, who: P('dgw'), pot: P('dgp'), nw: 1 }, card_mon_zebra: { d: Math.max(0, s.day - 2), n: 1, who: P('dgw2'), pot: s.pots[0] && s.pots[0].id }, 'leaf:mature': { d: 'unknown', n: 3, who: P('dgw3') } };
  s.dogamUi = { o: P('dgo'), m: P('dgm') };
  Object.assign(TAGS, { dgw: 'dogam{}.who', dgp: 'dogam{}.pot', dgw2: 'dogam{카드}.who', dgw3: 'dogam{잎}.who', dgo: 'dogamUi.o', dgm: 'dogamUi.m' });
} else if (VAR === 'ids') {
  const fp = s.firstPlay || {};
  put('plk', 'firstPlay.food.pantryLots[].kind', v => each(fp.food && fp.food.pantryLots, l => { l.kind = v; }));
  put('qtk', 'stamina.questsTaken[]', v => { s.stamina.questsTaken = s.stamina.questsTaken.map(() => v); });
  put('ori', 'shop.orders[].itemId', v => each(s.shop && s.shop.orders, o => { o.itemId = v; }));
  put('ooi', 'shop.orders[].orderId', v => each(s.shop && s.shop.orders, (o, i) => { o.orderId = v + i; }));
  put('cme', 'cuttings[].method', v => each(s.cuttings, c => { c.method = v; }));
  put('cco', 'cuttings[].container', v => each(s.cuttings, c => { c.container = v; }));
  put('cst', 'cuttings[].status', v => each(s.cuttings, c => { c.status = v; }));
  put('csm', 'cuttings[].source.stem', v => each(s.cuttings, c => { if (c.source) c.source.stem = v; }));
  put('kst', 'pots[].cuts[].stem', v => each(s.pots, p => each(p.cuts, k => { k.stem = v; })));
  put('klk', 'pots[].cuts[].leafKeys[]', v => each(s.pots, p => each(p.cuts, k => { k.leafKeys = (k.leafKeys || []).map(() => v); })));
  put('lgr', 'pots[].leafGrades{값}', v => each(s.pots, p => { for (const k of Object.keys(p.leafGrades || {})) p.leafGrades[k] = v; }));
  put('fph', 'firstPlay.phase', v => { fp.phase = v; });
  const m = fp.monstera || {};
  put('wph', 'firstPlay.monstera.watch.phaseId', v => { if (m.watch) m.watch.phaseId = v; });
  put('gpi', '…growthPhase.phaseId/nextPhaseId', v => { if (m.growthPhase) { m.growthPhase.phaseId = v; m.growthPhase.nextPhaseId = v; } });
  put('pas', 'pots[].potAsset', v => each(s.pots, p => { p.potAsset = v; }));
  /* 그림 · 카드 · 앨범 키 · 무늬 잎 자리 — id 꼴 칸(옮기기 문이 본다) */
  const p0 = s.pots[0]; const lb = p0 && p0.leafGrades ? Number(Object.keys(p0.leafGrades)[0]) : 1;
  s.unfurl = [{ potId: p0.id, leafBirth: lb, day: Math.max(0, s.day - 1), leafNo: 3, title: '✨ 3번째 잎', sub: '무늬', img: P('ufi'), card: P('ufc') }];
  Object.assign(TAGS, { ufi: 'unfurl[].img', ufc: 'unfurl[].card' });
  s.album = { [P('alb')]: 1, card_mon_zebra: 2 }; TAGS.alb = 'album{키}';
  if (s.tutorial && s.tutorial.varieLeaf) put('vlw', 'tutorial.varieLeaf.where', v => { s.tutorial.varieLeaf.where = v; });
  /* ★ 12-16 도감 — 칸 열쇠(모르는 열쇠 · 꾀 열쇠) · 날 칸 */
  s.dogam = { [P('dgk')]: { d: 1, n: 1, nw: 1 }, 'bean:s': { d: P('dgd'), n: 1 }, 'musun:s': { d: 2, n: P('dgn') } }; Object.assign(TAGS, { dgk: 'dogam{키}', dgd: 'dogam{}.d', dgn: 'dogam{}.n' });
} else {
  const fp = s.firstPlay || {};
  put('pid', 'pots[].id', v => each(s.pots, (p, i) => { const old = p.id; p.id = v + i; each(s.cuttings, c => { if (c.motherPotId === old) c.motherPotId = p.id; }); }));
  put('cid', 'cuttings[].id', v => each(s.cuttings, (c, i) => { c.id = v + i; }));
  put('bpi', 'firstPlay.beansprout.pots[].id', v => each(fp.beansprout && fp.beansprout.pots, (p, i) => { p.id = v + i; }));
  put('cpi', 'firstPlay.crops[].pots[].id', v => each(fp.crops, c => each(c.pots, (p, i) => { p.id = v + i; })));
  put('plt', 'pots[].plantId', v => each(s.pots, p => { p.plantId = v; }));
  put('room', 'home.room', v => { s.home.room = v; });
}
const TXT = JSON.stringify(j);
/* 붙여 넣기는 옮기는 글(BYEOT1)만 받는다 — 이 판(cwd)의 save_store 로 싼다(압축 z) */
let XF = null; try { const ST = await import(pathToFileURL(path.resolve('src/game/save_store.js')).href); XF = await ST.encodeTransfer(TXT); } catch (e) { console.log(`  · 옮기는 글 못 쌈 ${e.message}`); }
console.log(`판 ${W}×844 · VAR=${VAR} · Day ${s.day} · 꼬리표 ${Object.keys(TAGS).length} — ${Object.entries(TAGS).map(([k, v]) => k + '=' + v).join(' · ')}`);

/* ── 크롬 ── */
const exc = [];
const page = await launch({ width: W, height: 844, dpr: 2 });
page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0]); });
await page.send('Runtime.enable');
await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__byeotSkipDayAnim=true;(()=>{ window.__xss=[]; window.__xdom={}; window.__xwhere={}; window.__x=t=>{ window.__xss.push(String(t)); };
  const scan=n=>{ if(!n||n.nodeType!==1) return; const add=e=>{ const t=e.getAttribute('data-xss'); window.__xdom[t]=(window.__xdom[t]||0)+1; const ch=[]; let q=e.parentElement; for(let k=0;q&&k<5;k++,q=q.parentElement) ch.push(q.tagName.toLowerCase()+(q.id?'#'+q.id:'')+(q.className&&typeof q.className==='string'?'.'+q.className.trim().split(/\\s+/).slice(0,2).join('.'):'')); (window.__xwhere[t] ||= new Set()).add(ch.join(' < ')); }; if(n.hasAttribute('data-xss')) add(n); n.querySelectorAll('[data-xss]').forEach(add); };
  const mo=new MutationObserver(ms=>{ for(const m of ms) for(const n of m.addedNodes) scan(n); });
  const go=()=>mo.observe(document.documentElement,{childList:true,subtree:true}); if(document.documentElement) go(); else addEventListener('DOMContentLoaded',go);
  window.confirm=()=>false; window.alert=()=>{}; window.prompt=()=>null; })();` });
const J = async (js) => JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify(await (${js})); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true, 120000));
const mev = (type, x, y, buttons) => page.send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', buttons, clickCount: 1 });
const tapEl = async (sel) => { const r = await J(`(()=>{ const e=${sel}; if(!e) return null; const b=e.getBoundingClientRect(); return {x:b.left+b.width/2, y:b.top+b.height/2, w:b.width}; })()`);
  if (!r || !r.w) return false; await mev('mouseMoved', r.x, r.y, 0); await mev('mousePressed', r.x, r.y, 1); await sleep(70); await mev('mouseReleased', r.x, r.y, 0); return true; };
const talk = async (max = 120) => { for (let i = 0; i < max; i++) { const t = await J(`document.getElementById('stage').classList.contains('talking')`); if (t !== true) return i;
  await page.eval(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`, false); await sleep(200); } return max; };
const pops = async () => { for (let k = 0; k < 6; k++) { const p = await J(`(()=>{ const p=document.querySelector('.pop.on, #detail.on'); if(!p) return null; const b=p.querySelector('.x, .close, [data-close], button.closeX, #xfClose'); if (b) { b.click(); return p.id||'pop'; } p.classList.remove('on'); return p.id||'pop'; })()`); if (!p) return; await sleep(250); } };
const boot = async (ms = 240000) => { await page.waitFor('window.__byeotBooted === true', ms, 500); await page.waitFor('!!window.__rv', ms, 500); await sleep(2500); };
const seenT = {}, seenA = {};
const cover = async (where) => { const c = await J(`(()=>{ const t=(document.body.innerText.match(/data-xss=(\\w+)/g)||[]).map(x=>x.slice(9)); const a=[];
  for (const e of document.querySelectorAll('*')) for (const at of e.attributes) if (at.name!=='data-xss' && /data-xss=\\w+/.test(at.value)) a.push(at.value.match(/data-xss=(\\w+)/)[1]+'@'+at.name);
  return { t:[...new Set(t)], a:[...new Set(a)], x: window.__xss.slice(), d: Object.keys(window.__xdom) }; })()`);
  if (c.탈) return c; for (const t of c.t) (seenT[t] ||= new Set()).add(where); for (const a of c.a) (seenA[a] ||= new Set()).add(where); return c; };
const VIS = `(e)=>{ if(!e||!e.isConnected) return false; const b=e.getBoundingClientRect(); if(b.width<2||b.height<2) return false; const cs=getComputedStyle(e); return cs.visibility!=='hidden' && cs.display!=='none' && b.bottom>0 && b.top<innerHeight; }`;
const crawl = async (opener) => {
  await J(`(()=>{ document.querySelectorAll('[data-cr]').forEach(e=>e.removeAttribute('data-cr')); const vis=${VIS}; window.__crB=new Set([...document.querySelectorAll('button')].filter(vis)); return 1; })()`);
  if (!(await tapEl(`document.querySelector(${JSON.stringify(opener)})`))) return { opener, 없음: true };
  await sleep(900); await talk(); await cover(opener);
  const n = await J(`(()=>{ const vis=${VIS}; const nb=[...document.querySelectorAll('button')].filter(e=>vis(e) && !window.__crB.has(e) && !e.disabled && !e.closest('#navbar') && e.id!=='next');
    nb.forEach((e,i)=>e.setAttribute('data-cr', i)); return nb.length; })()`);
  let pressed = 0;
  for (let i = 0; i < Math.min(n, SUBMAX); i++) {
    const r = await J(`(()=>{ const vis=${VIS}; const e=document.querySelector('[data-cr="${i}"]'); if(!vis(e) || e.disabled) return 0; window.__popB=new Set([...document.querySelectorAll('.pop.on')]); e.click(); return (e.textContent||'').trim().slice(0,14) || e.id || 1; })()`);
    if (!r) continue; pressed++;
    await sleep(500); await talk(40); await cover(`${opener} › ${r}`);
    await J(`(()=>{ for (const p of document.querySelectorAll('.pop.on')) if (!window.__popB.has(p)) { const b=p.querySelector('.x, .close, [data-close], button.closeX, #xfClose'); if (b) b.click(); else p.classList.remove('on'); } return 1; })()`);
    await sleep(200);
  }
  await pops(); await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }).catch(() => {}); await sleep(300); await pops();
  return { opener, 새단추: n, 누름: pressed };
};

let shotN = 0; const shot = async (nm) => { if (OUT) await page.shot(`${OUT}/${W}_${VAR}_${String(++shotN).padStart(2, '0')}_${nm}.png`); };
let pasted = null;
{
  /* ★ 들이는 길 = [저장 옮기기] 붙여 넣기(진짜 쓰는 길) — 새 판 Day 0 에서 창을 열고 글을 붙인다 */
  await page.goto(`${BASE}/data/balance/homes.json`);
  await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
  await page.goto(`${BASE}/game.html`); await boot(); await talk(); await pops(); await talk();
  const has = await J(`typeof window.__byeotSave === 'object'`);
  if (has === true) {
    await J(`(()=>{ window.__byeotSave.open(); return 1; })()`); await sleep(600);
    await J(`(()=>{ const ta=document.getElementById('xfIn'); const dt=new DataTransfer(); dt.setData('text/plain', ${JSON.stringify(XF || TXT)}); ta.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); return 1; })()`);
    await sleep(900); const c = await cover('붙여 넣기');
    pasted = await J(`(()=>({ ask: !document.getElementById('xfAsk').hidden, a1: document.getElementById('xfAsk1').textContent, err: document.getElementById('xfErr').textContent }))()`);
    console.log(`  · 붙여 넣기 ${JSON.stringify(pasted)} · 돈 ${c.x.length} · 요소 ${c.d.length}`);
    await shot('paste_ask');
    if (pasted.ask) { await tapEl(`document.getElementById('xfYes')`); await sleep(1500); await boot(); await talk(); await pops(); await talk(); }
  }
  if (!pasted || !pasted.ask) {   /* 문이 막았거나(ids · core) 손잡이가 없는 판 — 같은 글을 주 벌에 직접(보통 읽기 길 · 그리는 자리 esc 를 잰다) */
    await page.goto(`${BASE}/data/balance/homes.json`);
    await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(TXT)}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
    await page.goto(`${BASE}/game.html`);
    try { await boot(90000); } catch (e) { console.log(`  · 부팅 탈 ${e.message}`); }
    await talk(); await pops(); await talk();
  }
}
const st = await J(`(()=>{ const S=window.__S && window.__S(); return S ? { day: S.day, room: S.home && S.home.room, pots: (S.pots||[]).length, logs: (S.log||[]).length, unfurl: (S.unfurl||[]).length } : null; })()`);
console.log(`  · 선 판 ${JSON.stringify(st)} · 부팅 ${((Date.now() - t00) / 1000).toFixed(0)}초`);
await cover('부팅'); await shot('boot');
const crawled = [];
for (const o of ['#meChip', '#questChip', '#openBag', '#navPlants', '#navShop', '#navRoom', '#navQuest']) {
  const r = await crawl(o); crawled.push(r); await shot(o.slice(1));
  if (Date.now() - t00 > 230000) { console.log('  · 시간 한 — 훑기 멈춤'); break; }
}
console.log(`  · 훑음 ${JSON.stringify(crawled)}`);
/* ★ 12-16 도감 — 창을 열고 쪽마다 찬 칸을 다 눌러 누구(who) · 이름이 그려지게(훑기는 [나] 단추를 셋까지만 눌러 도감 칸까지 안 간다) */
if (await J(`typeof window.__byeotDogam === 'function'`) === true) {
  await J(`(()=>{ document.getElementById('meChip').click(); return 1; })()`); await sleep(700);
  await J(`(()=>{ const b=document.getElementById('meDogam'); if (b) b.click(); return 1; })()`); await sleep(700);
  const said = [];
  for (const t of ['table', 'monstera', 'varie']) {
    await J(`(()=>{ const b=document.querySelector('#dogamTabs button[data-tab="${t}"]'); if (b) b.click(); return 1; })()`); await sleep(300);
    const ks = (await J(`[...document.querySelectorAll('#dogamRows .dgCell:not(.shadow)')].map(c=>c.dataset.k)`)) || [];
    for (const k of ks) { await J(`(()=>{ const c=document.querySelector('#dogamRows .dgCell[data-k="${k}"]'); if (c) c.click(); return 1; })()`); await sleep(200); await cover('도감 ' + k);
      said.push(k + ': ' + String((await J(`document.getElementById('dogamSay').textContent`)) || '').slice(0, 70)); }
  }
  console.log(`  · 도감 칸 ${JSON.stringify(said)}`); await shot('dogam');
  await J(`(()=>{ const c=document.getElementById('dogamClose'); if (c) c.click(); return 1; })()`); await sleep(400);
}
/* 💠 말풍선(있으면) · [다음 날] — 펼침 줄 아침 배너 */
const mk = await J(`(()=>{ const e=[...document.querySelectorAll('[aria-label]')].find(x=>/펼|💠/.test(x.getAttribute('aria-label')||'')); if(!e) return null; e.click(); return e.getAttribute('aria-label').slice(0,30); })()`);
await sleep(1200); await cover('💠'); console.log(`  · 💠 ${JSON.stringify(mk)}`);
await talk(); await pops();
await J(`(()=>{ const n=document.getElementById('next'); if (n && !n.disabled) n.click(); return 1; })()`); await sleep(3000); await talk(); await sleep(800); await cover('다음 날'); await shot('next');
await pops(); await crawl('#meChip');
const fin = await cover('끝');
const st2 = await J(`(()=>{ const S=window.__S && window.__S(); return S ? { day: S.day, unfurl: (S.unfurl||[]).length } : null; })()`);
console.log(`  · 끝 판 ${JSON.stringify(st2)}`);
console.log(`  · 글로 보임(막힘) ${JSON.stringify(Object.fromEntries(Object.entries(seenT).map(([k, v]) => [k + '(' + (TAGS[k] || '?') + ')', [...v].slice(0, 3)])))}`);
console.log(`  · 속성 값으로 보임(막힘) ${JSON.stringify(Object.fromEntries(Object.entries(seenA).map(([k, v]) => [k, [...v].slice(0, 2)])))}`);
const ran = [...new Set(fin.x || [])], dom = fin.d || [];
const wh = await J(`Object.fromEntries(Object.entries(window.__xwhere).map(([k,v])=>[k,[...v].slice(0,3)]))`);
for (const [k, v] of Object.entries(wh || {})) console.log(`  · 선 자리 ${k}(${TAGS[k] || '?'}) ← ${v.join('  ||  ')}`);
ok(ran.length === 0, `꾀 글이 안 돈다(onerror 0)`, ran.map(t => `${t}=${TAGS[t] || '?'}`).join(' · '));
ok(dom.length === 0, `꾀 글이 요소로 안 선다(data-xss 요소 0)`, dom.map(t => `${t}=${TAGS[t] || '?'}`).join(' · '));
if (VAR === 'text') {
  ok(!!pasted && pasted.ask === true, `사람 글 칸의 꾀 글은 옮기기 문을 지난다(따옴표가 들 수 있는 칸 — 그리는 자리가 맡는다)`, JSON.stringify(pasted));
  ok(!!st && st.day === s.day, `꾀 세이브가 선다(Day ${s.day})`, JSON.stringify(st));
} else ok(!!pasted && pasted.ask === false && /읽을 수 없는 글/.test(pasted.err || ''), `id · 종류 · 방 칸의 꾀 글은 옮기기 문에서 «읽을 수 없는 글»`, JSON.stringify(pasted));
console.log(`  · 예외 ${exc.length} ${exc.slice(0, 5).join(' | ')}`);
console.log(`${bad ? `FAIL ${bad}` : 'PASS'} · ${((Date.now() - t00) / 1000).toFixed(1)}초`);
await page.close();
process.exit(bad ? 1 : 0);
