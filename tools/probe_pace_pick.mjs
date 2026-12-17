/* tools/probe_pace_pick.mjs — A11 난이도(보통 3배 · 헬 1배) 고르기(총괄 12-16 12:54 · plan-pace-lines §④ · core · 고정 복사본에서만 · 세이브 파일은 읽기만)
   (배수 칸 자체는 probe_pace.mjs · 이 자는 «새 판이 무엇으로 서나 · 고르기 칸»)
   MODE=fresh   ㉠ 저장 없는 첫 부팅 → 묻지 않고 보통(S.sim.monsteraPace 3) · 세이브 글에 monsteraPace 3 · [나] «난이도 보통 · 처음부터 다시 할 때 바꿉니다» 한 줄
   MODE=over    ㉡ 옛 세이브(칸 없음 · SAVE 기본 d5f_390 Day 5) → 1배 그대로 · 세이브 글에 칸 없음 · [나] «난이도 헬 …»(PACE_IN=3 이면 보통 판으로 넣음)
                ㉢ 굶음 덮개 → [처음부터 다시] 위에 고르기 칸(난이도 · 보통 · 헬 + 한 줄씩) · 글 넘침 0
                   기본(총괄 12-16 13:35 ②): 보통 판 → 보통 · 헬을 «고른» 판(KEY=1 → localStorage byeot.pace 1) → 헬 · 고르기 전 옛 판(칸 · 표 없음) → 보통
                ㉣ PICK(normal|hell)을 진짜 눌러 고르고 [처음부터 다시] → 다시 켠 새 판(Day 0)의 배수(보통 3 · 헬 = 칸 없음)
   MODE=chapter ㉤ 장 끝(SAVE critic8 ready_d445 → 내 집 계약 → 진로 화면) [처음부터 다시] 첫 누름 = 되묻기 줄 + 고르기 칸(그림은 숨김) · [다시 누르면 지웁니다] 화면 안
                ㉥ PICK 을 누르고 [다시 누르면 지웁니다] → 새 판 배수
   예외 0 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9479', OUT = process.env.OUT || null;
const MODE = process.env.MODE || 'fresh', W = Number(process.env.W || 390), H = Number(process.env.H || 844);
const PICK = process.env.PICK || 'normal', PACE_IN = process.env.PACE_IN ? Number(process.env.PACE_IN) : null, KEY = process.env.KEY || null;
const SAVE = process.env.SAVE || (MODE === 'chapter' ? 'C:/Users/pc/byeot-core-keep/critic8/ready_d445.json' : 'C:/Users/pc/byeot-core-keep/runs/dogamui/d5f_390.json');
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d !== '' ? '  → ' + d : ''}`); if (!c) bad++; return c; };
const exc = [];
const page = await launch({ width: W, height: H, dpr: 2 });
page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0]); });
await page.send('Runtime.enable');
const J = async (js) => JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify(await (${js})); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true));
const shot = async (n) => { if (OUT) { await page.shot(`${OUT}/${W}_${n}.png`); console.log(`  사진 ${W}_${n}.png`); } };
const mouse = (type, x, y, buttons) => page.send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', buttons, clickCount: 1 });
const tap = async (x, y, after = 700) => { await mouse('mouseMoved', x, y, 0); await mouse('mousePressed', x, y, 1); await sleep(70); await mouse('mouseReleased', x, y, 0); await sleep(after); };
const rectOf = (sel) => J(`(()=>{ const e=document.querySelector(${JSON.stringify(sel)}); if(!e || !e.offsetParent) return null; const r=e.getBoundingClientRect(); return { x:r.left+r.width/2, y:r.top+r.height/2, l:r.left, r:r.right, t:r.top, b:r.bottom }; })()`);
const tapEl = async (sel, after) => { const q = await rectOf(sel); if (!q || q.탈) return null; await tap(q.x, q.y, after); return q; };
const boot = async () => { await page.waitFor('window.__byeotBooted === true', 300000, 500); await page.waitFor('!!window.__rv', 240000, 500); await sleep(3500); };
const dlg = async () => { for (let i = 0; i < 160; i++) { const t = await J(`document.getElementById('stage').classList.contains('talking')`); if (t !== true) break; await J(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`); await sleep(350); } };
const bannerOff = async () => { for (let i = 0; i < 20; i++) { const on = await J(`document.getElementById('event').classList.contains('on')`); if (on !== true) return; await J(`(()=>{ document.getElementById('event').click(); return 1; })()`); await sleep(400); } };
const pace = () => J(`window.__byeotPace()`);
const savedPace = () => J(`(async()=>{ try { await window.__byeotSave.flush(); } catch (e) { void e; } const t = localStorage.getItem('byeot/save/1'); if (!t) return { none: true }; const j = JSON.parse(t); const st = j.state || j; return { day: st.day, has: Object.prototype.hasOwnProperty.call(st.sim || {}, 'monsteraPace'), v: (st.sim || {}).monsteraPace ?? null }; })()`);
const FIT = `(sel)=>{ const e=document.querySelector(sel); if(!e) return null; const rg=document.createRange(); rg.selectNodeContents(e); const tops=new Set([...rg.getClientRects()].filter(q=>q.width>0).map(q=>Math.round(q.top))); const r=e.getBoundingClientRect(); return { txt:(e.textContent||'').trim(), lines:tops.size, l:Math.round(r.left), r:Math.round(r.right), sw:e.scrollWidth, cw:e.clientWidth }; }`;
const meLine = async () => {
  await J(`(()=>{ const c=document.getElementById('meChip'); if(c) c.click(); return 1; })()`); await sleep(1200);
  const v = await J(`(()=>{ const f=${FIT}; return { line: f('#paceSet'), W: innerWidth }; })()`);
  await shot(`${MODE}_me`);
  await J(`(()=>{ const x=document.getElementById('dClose') || document.querySelector('#detail .close'); if(x) x.click(); return !!x; })()`); await sleep(600);
  return v;
};
const askFit = (host) => J(`(()=>{ const a=document.getElementById('paceAsk'); if(!a || a.style.display==='none' || !a.offsetParent) return { shown:false };
  const card=document.querySelector(${JSON.stringify(host)} + ' .card'); const C=card.getBoundingClientRect(); const R=(id)=>{ const e=document.getElementById(id); const q=e.getBoundingClientRect(); return [Math.round(q.left),Math.round(q.top),Math.round(q.right),Math.round(q.bottom)]; };
  const opts=['paceNormal','paceHell'].map(id=>{ const b=document.getElementById(id); return { id, pressed:b.getAttribute('aria-pressed'), t:b.querySelector('b').textContent, say:b.querySelector('span').textContent, r:R(id), sw:b.scrollWidth, cw:b.clientWidth }; });
  return { shown:true, head:a.querySelector('.paHead').textContent, opts, card:[Math.round(C.left),Math.round(C.top),Math.round(C.right),Math.round(C.bottom)], ih: innerHeight, iw: innerWidth }; })()`);
const askOk = (A, want, head = '난이도') => !!(A && A.shown && A.head === head && A.opts[0].t === '보통' && A.opts[0].say === '처음이면 이것. 몬스테라가 알맞게 자랍니다.' && A.opts[1].t === '헬' && A.opts[1].say === '몬스테라 새 잎 하나에 몇 주가 걸립니다.'
  && A.opts.every(o => o.sw <= o.cw + 1 && o.r[0] >= A.card[0] - 1 && o.r[2] <= A.card[2] + 1 && o.r[0] >= 0 && o.r[2] <= A.iw && o.r[3] <= A.ih)
  && (A.opts.find(o => o.pressed === 'true') || {}).id === (want === 3 ? 'paceNormal' : 'paceHell'));
const afterWipe = async () => { await sleep(2500); await boot(); await dlg(); const p = await pace(); const s = await savedPace(); return { p, s }; };
const SAVE_TEXT = MODE === 'fresh' ? null : (() => { const j = JSON.parse(fs.readFileSync(SAVE, 'utf8')); if (PACE_IN != null) { const st = j.state || j; st.sim = { ...(st.sim || {}), monsteraPace: PACE_IN }; } return JSON.stringify(j); })();

await page.goto(`${BASE}/data/balance/homes.json`);
if (MODE === 'fresh') {
  await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
  await page.goto(`${BASE}/game.html`); await boot(); await dlg();
  const p = await pace(), s = await savedPace();
  ok(p.sim === 3 && p.now === 3 && p.boot === 3 && s.has && s.v === 3, '㉠ 저장 없는 첫 부팅 → 보통(3배) · 세이브 글에 monsteraPace 3', JSON.stringify({ p, s }));
  const m = await meLine();
  ok(m.line && m.line.txt === '난이도 보통 · 처음부터 다시 할 때 바꿉니다' && m.line.lines === 1 && m.line.r <= m.W, '㉠ [나] «난이도 보통 · 처음부터 다시 할 때 바꿉니다» 한 줄', JSON.stringify(m));
} else {
  await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(SAVE_TEXT)}); localStorage.setItem('byeot.guideSeen','1'); ${KEY ? `localStorage.setItem('byeot.pace', ${JSON.stringify(KEY)});` : ''} return 1; })()`, false);
  await page.goto(`${BASE}/game.html`); await boot(); await dlg(); await bannerOff();
  const want = PACE_IN === 3 ? 3 : 1, wantDef = want === 3 ? 3 : (KEY === '1' ? 1 : 3);
  const p0 = await pace(), s0 = await savedPace();
  ok(p0.now === want && (want === 1 ? (p0.sim == null && !s0.has) : (p0.sim === 3 && s0.v === 3)), `㉡ ${want === 1 ? '칸 없는 옛 세이브 → 1배 그대로 · 세이브 글에 칸 없음' : '보통 세이브 → 3배 그대로'}`, JSON.stringify({ p0, s0 }));
  if (MODE === 'over') {
    const m = await meLine();
    ok(m.line && m.line.txt === `난이도 ${want === 1 ? '헬' : '보통'} · 처음부터 다시 할 때 바꿉니다` && m.line.lines === 1, `㉡ [나] «난이도 ${want === 1 ? '헬' : '보통'} …» 한 줄`, JSON.stringify(m));
    await J(`(()=>{ const S=window.__S(); if(S.firstPlay){ S.firstPlay.completed=true; S.firstPlay.enabled=false; } S.tutorial.enabled=true; S.tutorial.starved=true; return 1; })()`);
    for (let i = 0; i < 4; i++) { const on = await J(`document.getElementById('gameOver').classList.contains('on')`); if (on) break; await J(`(()=>{ try { document.getElementById('next').click(); } catch(e){} return 1; })()`); await sleep(2500); await dlg(); }
    const A = await askFit('#gameOver');
    const order = await J(`(()=>{ const a=document.getElementById('paceAsk'), g=document.getElementById('gameOverAgain'); return !!(a && g && a.parentNode===g.parentNode && (a.compareDocumentPosition(g) & Node.DOCUMENT_POSITION_FOLLOWING)); })()`);
    ok(askOk(A, wantDef) && order, `㉢ 굶음 덮개 [처음부터 다시] 위 고르기 칸 · 기본 ${wantDef === 1 ? '헬(헬을 고른 판)' : want === 3 ? '보통(보통 판)' : '보통(고르기 전 옛 판)'} · 글 넘침 0`, JSON.stringify({ A, order }));
    await shot('over_ask');
    const q = await tapEl(PICK === 'hell' ? '#paceHell' : '#paceNormal', 500);
    const A2 = await askFit('#gameOver');
    ok(q && A2.shown && (A2.opts.find(o => o.pressed === 'true') || {}).id === (PICK === 'hell' ? 'paceHell' : 'paceNormal') && (await J(`document.getElementById('gameOver').classList.contains('on')`)) === true,
       `㉣ ${PICK === 'hell' ? '[헬]' : '[보통]'} 첫 누름에 골라짐 · 덮개는 그대로`, JSON.stringify(A2.opts));
    await shot('over_pick');
    await tapEl('#gameOverAgain', 300);
  } else {
    await J(`(()=>{ window.__byeotSheet.open('quest'); return 1; })()`); await sleep(1500);
    await J(`(()=>{ const b=document.querySelector('[data-act="homeAsk"]'); if (b) b.click(); return !!b; })()`); await sleep(1200);
    await J(`(()=>{ const b=document.getElementById('homeGo'); if (b) b.click(); return !!b; })()`); await sleep(1500);
    await dlg(); await sleep(800);
    await J(`(()=>{ const b=document.getElementById('homeNext'); if (b && b.offsetParent) b.click(); return 1; })()`); await sleep(2500); await dlg();
    const on = await J(`document.getElementById('chapterEnd').classList.contains('on') && !!document.getElementById('chapterAgain').offsetParent`);
    ok(on === true, '㉤ 장 끝 덮개 · [처음부터 다시] 보임', JSON.stringify(on));
    await tapEl('#chapterAgain', 800);
    const A = await askFit('#chapterEnd');
    const ask = await J(`(()=>{ const a=document.getElementById('chapterEndAsk'), ag=document.getElementById('chapterAgain'), art=document.getElementById('chapterEndArt'); const r=ag.getBoundingClientRect(); return { ask: a.style.display!=='none', askTxt:a.textContent, btn:(ag.textContent||'').trim(), btnIn: r.bottom <= innerHeight && r.top >= 0, artHidden: !art.offsetParent, day: window.__S().day }; })()`);
    ok(askOk(A, wantDef, '다시 할 때 난이도') && ask.ask && ask.btn === '다시 누르면 지웁니다' && ask.btnIn && ask.artHidden, `㉤ 첫 누름 = 되묻기 줄 + 고르기 칸(기본 ${wantDef === 1 ? '헬' : '보통'} · 그림 숨김) · [한 번 더] 화면 안`, JSON.stringify({ A, ask }));
    await shot('chapter_ask');
    await tapEl(PICK === 'hell' ? '#paceHell' : '#paceNormal', 500);
    const A2 = await askFit('#chapterEnd');
    ok(A2.shown && (A2.opts.find(o => o.pressed === 'true') || {}).id === (PICK === 'hell' ? 'paceHell' : 'paceNormal') && (await J(`document.getElementById('chapterAgain').textContent.trim()`)) === '다시 누르면 지웁니다',
       `㉥ ${PICK === 'hell' ? '[헬]' : '[보통]'} 첫 누름에 골라짐 · 단추는 «다시 누르면 지웁니다» 그대로`, JSON.stringify(A2.opts));
    await shot('chapter_pick');
    await tapEl('#chapterAgain', 300);
  }
  const r = await afterWipe(); const wp = PICK === 'hell' ? 1 : 3;
  ok(r.p.boot === wp && r.p.now === wp && (wp === 3 ? (r.p.sim === 3 && r.s.v === 3) : (r.p.sim == null && !r.s.has)) && r.s.day === 0,
     `${MODE === 'over' ? '㉣' : '㉥'} 지운 뒤 새 판(Day 0) = ${wp === 3 ? '보통 · 세이브 글 monsteraPace 3' : '헬 · 세이브 글에 칸 없음'}`, JSON.stringify(r));
  const m2 = await meLine();
  ok(m2.line && m2.line.txt === `난이도 ${wp === 1 ? '헬' : '보통'} · 처음부터 다시 할 때 바꿉니다`, `${MODE === 'over' ? '㉣' : '㉥'} 새 판 [나] 줄`, JSON.stringify(m2.line));
}
ok(exc.length === 0, '예외 0', JSON.stringify(exc.slice(0, 3)));
console.log(bad ? `⛔ ${bad}개 FAIL` : '✓ 다 통과');
await page.close(); process.exit(bad ? 1 : 0);
