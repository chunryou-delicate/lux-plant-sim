/* tools/probe_l1b_text.mjs — L1-② plan 글 셋(core 12-15 · 총괄 13:47 차례 · plan 3d152518 docs/handoff/plan-unbuilt-ledger-20261215.md §7 · 값 0) · 사람 손
   판(세이브 읽기만 · 손질은 이 자의 메모리 안에서만) · 넓이 W(기본 «390,360» — 판마다 두 넓이)
     B 원룸 Day 445(ready_d445 · 500만) — 7-1 8C5
       ㉮ [내 집 마련] → [계약한다] → 진로 카드 [육종을 시작한다] → 배너 «📒 무늬 육종을 시작했습니다 / 기록장은 [상점]에 있습니다» · «맨 위» 0
          · [상점]을 열면 «📒 기록장 · 품종 0»이 보인다(참인 조건)
       ㉰ 배너 밑 줄이 한 줄(배너가 서 있는 동안 0.3초마다 잼 · 대사 중 · 놀이 중 가른 수)
     P 반지하 Day 91(human_g_d91 · 시루 다 놓임 · 가방에 검은 모종포트 1) — 7-2 ㉠ · ㉯ · ㉳
       ㉠ [가방] 안내에 화분 줄(글 그대로) · «시루 칸» 줄은 시루 · 재배판 · 이삿짐 칸이 있을 때만
       ㉯ 화분 칸 진짜 탭 → 자리 화면(확인 바) 없이 배너 «🪴 빈 화분을 놓았습니다» · 화분 재고 −1
       ㉳ 화분 줄 줄 수(넓이마다) · 칸 격자와 안 겹침
     Q 원룸(moved_8aa170ce · 이삿짐 시루 · 재배판 · 화분 1) — 7-2 ㉱ · ㉲ · ㉳
       ㉱ 시루 줄 + 화분 줄 두 줄(이삿짐 칸도 시루 줄을 세운다 · 글 그대로) · ㉲ 재배판 칸이 있으면 시루 줄이 «시루 · 재배판 칸을 …» · ㉳ 화분 줄 줄 수 ≤ 시루 줄 줄 수 + 1
     F 반지하 Day 0(8b2c_banjiha · 몬스테라 안 옴) · 손질: 화분 재고 +1(메모리 안 · 사람은 Day 2~ 에 사는 길) — 7-2 ㉰
       ㉡ 안내가 막힘 줄(글 그대로) · «시루 칸» 0(시루 칸이 없으면) · 화분 칸 탭 → 배너 «아직 몬스테라를 심을 수 없습니다 / 콩나물을 돌리면 몬스테라가 하나 옵니다 — …» (막힘 줄과 같은 말)
     K 투룸 돌봄 첫날(tworoom_care_first · 맡은 칼라테아가 가방) — 7-3 8C7 · 8P5
       ㉮ 칼라테아 [자세히] 끝 문단 «… <b>너무 어두워도</b> 멈춥니다 — 자라는 빛은 7일 평균 2~8이고, 그 안이면 잎이 펴집니다.» · «너무 어두우면 느립니다» 0
          · 수가 놓기 배너(가방 칸 탭 → [확인]) «자라는 빛은 7일 평균 2~8입니다»와 같다
       ㉲ 그 문단 줄 수 ≤ 3 · «2~8» 이 꺾임에 안 갈림
   예외 0 · J 단언엔 !탈 · 빨강 먼저: 작업 전 판(모은 판 fm206) */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9451', OUT = process.env.OUT || null;
const SAVE_R = process.env.SAVE_R || 'C:/Users/pc/byeot-core-keep/critic8/ready_d445.json';
const SAVE_M = process.env.SAVE_M || 'C:/Users/pc/byeot-core-keep/u2e/moved_8aa170ce.json';
const SAVE_P = process.env.SAVE_P || 'C:/Users/pc/byeot-core-keep/f2/human_g_d91.json';
const SAVE_F = process.env.SAVE_F || 'C:/Users/pc/byeot-core-keep/runs/f2r1/old/8b2c_banjiha.json';
const SAVE_C = process.env.SAVE_C || 'C:/Users/pc/byeot-core-keep/critic8/tworoom_care_first.json';
const ONLY = (process.env.ONLY || 'BPQFK').toUpperCase();
const WS = (process.env.W || '390,360').split(',').map(Number).filter(Boolean);
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d ? '  → ' + d : ''}`); if (!c) bad++; return c; };
for (const f of [SAVE_R, SAVE_M, SAVE_P, SAVE_F, SAVE_C]) if (!fs.existsSync(f)) { ok(false, '세이브 없음', f); process.exit(1); }
const exc = [];
let page = null, W = 390;
const J = async (js) => JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify(await (${js})); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true, 120000));
const boot = async (raw, tag, w) => {
  if (page) { try { await page.close(); } catch (e) { console.log('  (탭 닫기 탈)', e.message); } }
  W = w; page = await launch({ width: w, height: 844, dpr: 2 });
  page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0].slice(0, 200)); });
  await page.send('Runtime.enable');
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__byeotSkipDayAnim=true;` });
  console.log(`  · boot ${tag} ${w} ${new Date().toTimeString().slice(0, 8)}`);
  await page.goto(`${BASE}/data/balance/homes.json`);
  await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(raw)}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
  await page.goto(`${BASE}/game.html`); await page.waitFor('window.__byeotBooted === true', 300000, 500); await page.waitFor('!!window.__rv', 240000, 500); await sleep(4000);
};
const mev = (type, x, y, buttons) => page.send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', buttons, clickCount: 1 });
const tapAt = async (x, y) => { await mev('mouseMoved', x, y, 0); await mev('mousePressed', x, y, 1); await sleep(60); await mev('mouseReleased', x, y, 0); };
/* 진짜 탭 — 맨 위 요소가 그 단추이고 자리가 멎은 뒤에만 */
const tapFind = async (findJs) => {
  const at = () => J(`(()=>{ const b=(${findJs}); if (!b) return null; b.scrollIntoView({ block: 'center' }); const q=b.getBoundingClientRect(); const x=q.left+q.width/2, y=q.top+q.height/2; const t=document.elementFromPoint(x,y);
    return { x, y, hit: !!(t && (t===b || b.contains(t))), dis: !!b.disabled, text: (b.textContent||'').trim().replace(/\\s+/g,' ').slice(0,30) }; })()`);
  let r = null;
  for (let k = 0; k < 15; k++) { const a = await at(); await sleep(300); const b = await at(); r = b; if (!a || !b || b.탈) continue; if (b.hit && !b.dis && b.y > 10 && b.y < 834 && Math.abs(a.y - b.y) < 2) break; }
  if (r && r.hit && !r.dis) await tapAt(r.x, r.y);
  return r;
};
const talk = async (max = 160) => { for (let i = 0; i < max; i++) { const t = await J(`document.getElementById('stage').classList.contains('talking')`); if (t !== true) return i;
  await page.eval(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`, false); await sleep(200); } return max; };
const bannerOff = async () => { for (let i = 0; i < 20; i++) { const on = await J(`document.getElementById('event').classList.contains('on')`); if (on !== true) return; await J(`(()=>{ document.getElementById('event').click(); return 1; })()`); await sleep(350); } };
const shut = async () => { for (let i = 0; i < 8; i++) { const r = await J(`(()=>{ const p=document.querySelector('.pop.on'); if(!p) return 'none'; if (p.id==='evPanel') { const b=p.querySelector('button'); if (b) { b.click(); return 'ev'; } }
    if (p.id==='monthPanel') { const c=document.getElementById('monthClose'); if (c) { c.click(); return 'month'; } }
    if (p.id==='questPanel') { const g=document.getElementById('questGo'); if (g) { g.click(); return 'quest'; } }
    const x=p.querySelector('.close,[data-close],button.ghost,button.no,button.cancel'); if(x){ x.click(); return p.id; } return 'stuck:' + p.id; })()`); if (r === 'none' || /^stuck/.test(r)) return r; await sleep(350); } return 'many'; };
const quiet = async () => { await talk(); await bannerOff(); await shut(); await talk(); };
/* 줄 수 — 글 덩이의 줄 상자 윗변을 3px 안에서 묶어 센다(굵은 글 · 그림 글자가 한 줄에 여러 상자) */
const LINES_FN = `const linesOf=(node, a, b)=>{ const r=document.createRange(); if (a == null) r.selectNodeContents(node); else { r.setStart(node, a); r.setEnd(node, b); }
  const tops=[...r.getClientRects()].filter(q=>q.width>0.5&&q.height>0.5).map(q=>q.top).sort((x,y)=>x-y); let n=0, last=-1e9; for (const t of tops) { if (t-last>3) { n++; last=t; } } return n; };`;
/* 배너 지켜보기 — 서 있는 동안 0.3초마다 글 · 밑 줄 줄 수 · 대사 중 여부 */
const watchBanners = () => J(`(()=>{ ${LINES_FN} const e=document.getElementById('event'); window.__l1bBan=[];
  const take=()=>{ if (!e.classList.contains('on')) return; const t=(e.innerText||'').replace(/\\s+/g,' ').trim(); if (!t) return;
    const subs=[...e.querySelectorAll('i')].map(i=>({ t:(i.textContent||'').trim(), lines: linesOf(i) })); window.__l1bBan.push({ t, subs, talk: document.getElementById('stage').classList.contains('talking') }); };
  new MutationObserver(take).observe(e, { childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:['class'] }); window.__l1bTick=setInterval(take, 300); return 1; })()`);
const BAG = `(()=>{ const g=document.getElementById('bagGrid'); if (!g) return null; const o={};
  for (const c of g.querySelectorAll('.bagslot')) { const th=c.querySelector('img.thumb[id]'); const k=c.getAttribute('data-place') || (th && th.id) || (c.getAttribute('data-crop') ? 'crop:' + c.getAttribute('data-crop') : null) || (c.getAttribute('title') || '?');
    const q=c.querySelector('.qty'); const n=q ? parseInt((q.textContent||'').replace(/[^0-9]/g,''),10) : 1; o[k]=(o[k]||0)+(Number.isFinite(n)?n:1); }
  for (const id of ['cropThumb','musunThumb']) { const t=document.getElementById(id); const c=t && t.closest('.bagslot'); if (c && g.contains(c)) { const q=c.querySelector('.qty'); o[id]=q ? parseInt((q.textContent||'').replace(/[^0-9]/g,''),10) : 1; } }
  return o; })()`;
/* 가방 안내 — .baghelp 줄마다 글 · 줄 수 · 칸(.bagslot)과 겹침
   ★ 12-15 core — 안내 줄은 #bagGrid 안에 그려진다(§drawBag html += bagHelpHTML) ⇒ 격자 상자와 견주면 늘 «겹침»(l1bfix 빨강 = 자 탓) · 칸마다 견준다 */
const HELP = `(()=>{ ${LINES_FN} const cells=[...document.querySelectorAll('#bagGrid .bagslot')].filter(c=>c.offsetParent).map(c=>c.getBoundingClientRect());
  return [...document.querySelectorAll('.baghelp')].filter(x=>x.offsetParent).map(x=>{ const q=x.getBoundingClientRect();
    const over = cells.some(c => q.bottom > c.top + 0.5 && q.top < c.bottom - 0.5 && q.right > c.left + 0.5 && q.left < c.right - 0.5);
    return { t:(x.textContent||'').replace(/\\s+/g,' ').trim(), lines: linesOf(x), over, w: Math.round(q.width) }; }); })()`;
const openBag = async () => { await J(`(()=>{ window.__byeotSheet.open('bag'); return 1; })()`); await sleep(1500); };
const closeSheet = async () => { await J(`(()=>{ try { window.__byeotSheet.close(); } catch (e) { void e; } return 1; })()`); await sleep(1200); };
const shot = async (n) => { if (OUT) await page.shot(`${OUT}/${W}_${n}.png`); };
const stockPot = `(()=>{ const S=window.__S(); const st=(S.shop&&S.shop.stock)||{}; return Object.entries(st).filter(([k,v])=>/^pot/.test(k)).reduce((a,[k,v])=>a+(v||0),0); })()`;
const raw = (f) => fs.readFileSync(f, 'utf8');
/* 손질: 화분 재고 +1(메모리 안 · F 판만) */
const withPot = (text) => { const W0 = JSON.parse(text); const str = typeof W0.state === 'string'; const S = str ? JSON.parse(W0.state) : W0.state;
  S.shop = S.shop || {}; S.shop.stock = S.shop.stock || {}; S.shop.stock.pot = (S.shop.stock.pot || 0) + 1; W0.state = str ? JSON.stringify(S) : S; return JSON.stringify(W0); };

const POT_LINE = '화분 칸을 끌거나 누르면 방에 빈 화분이 섭니다 — 끌면 손가락이 놓은 자리에, 누르면 게임이 빈 자리를 골라 놓습니다 · 씨앗은 놓은 화분의 🌱 을 눌러 심습니다';
const POT_BLOCK = '화분 칸은 몬스테라가 온 뒤에 놓을 수 있습니다 — 콩나물을 돌리면 몬스테라가 하나 옵니다';
const TAIL = ' · i 를 누르면 자세히';
const strip = (t) => t.endsWith(TAIL) ? t.slice(0, -TAIL.length) : t;
const isSiru = (t) => /^(시루|시루 · 재배판) 칸을 끌거나 누르면/.test(t);

for (const w of WS) {
  /* ═══ B — 7-1 육종 시작 배너 ═══ */
  if (ONLY.includes('B')) {
    await boot(raw(SAVE_R), 'B', w); await quiet();
    await watchBanners();
    await J(`(()=>{ window.__byeotSheet.open('quest'); return 1; })()`); await sleep(900);
    await J(`(()=>{ const b=document.querySelector('[data-act="homeAsk"]'); if (b) b.click(); return !!b; })()`); await sleep(900);
    await J(`(()=>{ const b=document.getElementById('homeGo'); if (b) b.click(); return !!b; })()`); await sleep(1500);
    await talk(200); await sleep(800);
    await J(`(()=>{ const b=document.getElementById('homeNext'); if (b && b.offsetParent) b.click(); return 1; })()`); await sleep(1500);
    await talk(); await sleep(600);
    const ce = await J(`(()=>({ on: document.getElementById('chapterEnd').classList.contains('on'), cards: [...document.querySelectorAll('#jobCards [data-job]')].map(b=>b.dataset.job) }))()`);
    ok(!ce.탈 && ce.on && ce.cards.includes('breed'), `[B ${w}] 진로 카드에 [육종을 시작한다]`, JSON.stringify(ce));
    const n0 = await J(`window.__l1bBan.length`);
    await J(`(()=>{ const b=document.querySelector('#jobCards [data-job="breed"]'); if (b) b.click(); return !!b; })()`);
    let st = null;
    for (let i = 0; i < 40; i++) { await sleep(2000); st = await J(`(()=>({ rv: !!window.__rv, room: window.__rv && window.__rv.roomId, job: (window.__S().story.job||{}).id }))()`); if (st.rv && st.room === 'tworoom') break; }
    /* 대사를 넘기며 배너가 설 때까지(대사 뒤 4초 늦춤 넉넉히) */
    let got = null;
    for (let i = 0; i < 40 && !got; i++) { await talk(1); await sleep(500);
      const L = await J(`window.__l1bBan.slice(${n0})`); got = Array.isArray(L) && L.some(x => /무늬 육종을 시작했습니다/.test(x.t)) ? L : null; }
    for (let i = 0; i < 12; i++) { await sleep(300); }   /* 선 뒤 3.6초 더 잼(대사 닫힘 · 놀이 중 넓이) */
    await shot('l1b_breed_banner');
    await talk();
    const L = (await J(`window.__l1bBan.slice(${n0})`)) || [];
    const mine = (Array.isArray(L) ? L : []).filter(x => /무늬 육종을 시작했습니다/.test(x.t));
    const subs = mine.flatMap(x => x.subs.filter(s => /기록장/.test(s.t)).map(s => ({ ...s, talk: x.talk })));
    console.log(`  B ${w}`, JSON.stringify({ st, n: mine.length, first: mine[0] && mine[0].t, subs: subs.slice(0, 3), lines: [...new Set(subs.map(s => s.lines + (s.talk ? '대사' : '놀이')))] }));
    ok(st && st.room === 'tworoom' && st.job === 'breed', `[B ${w}] 투룸 · 진로 breed`, JSON.stringify(st));
    ok(mine.length > 0 && subs.length > 0 && subs.every(s => s.t === '기록장은 [상점]에 있습니다'), `㉮ [B ${w}] 배너 «📒 무늬 육종을 시작했습니다 / 기록장은 [상점]에 있습니다»`, JSON.stringify(subs.slice(0, 2)));
    ok(!(Array.isArray(L) ? L : []).some(x => /맨 위/.test(x.t)), `㉮ [B ${w}] 그 뒤 배너에 «맨 위» 0`, JSON.stringify((Array.isArray(L) ? L : []).filter(x => /맨 위/.test(x.t)).map(x => x.t).slice(0, 2)));
    ok(subs.length > 0 && subs.every(s => s.lines === 1), `㉰ [B ${w}] 밑 줄 한 줄(잰 ${subs.length}번 · 대사 중 ${subs.filter(s => s.talk).length} · 놀이 중 ${subs.filter(s => !s.talk).length})`, JSON.stringify(subs.map(s => s.lines)));
    await quiet();
    await J(`(()=>{ window.__byeotSheet.open('shop'); return 1; })()`); await sleep(1300);
    const bd = await J(`(()=>{ const b=document.getElementById('orderBoard'); if(!b) return null; return { shown: b.style.display !== 'none' && !!b.offsetParent, head: ((b.querySelector('h4')||{}).textContent||'').trim() }; })()`);
    ok(bd && !bd.탈 && bd.shown && /기록장 · 품종 0/.test(bd.head), `㉮ [B ${w}] 참인 조건 — [상점] 안에 «📒 기록장 · 품종 0»`, JSON.stringify(bd));
    await shot('l1b_breed_shop');
    await closeSheet();
  }

  /* ═══ P — 7-2 화분만 든 가방(human_g_d91) ═══ */
  if (ONLY.includes('P')) {
    await boot(raw(SAVE_P), 'P', w); await quiet();
    await openBag();
    const bag = await J(BAG), help = await J(HELP), pot0 = await J(stockPot);
    await shot('l1b_bag_pot');
    console.log(`  P ${w}`, JSON.stringify({ bag, help, pot0 }));
    const siruCells = !!(bag && (bag.cropThumb || bag.musunThumb || Object.keys(bag).some(k => /^box:/.test(k))));
    const potH = (help || []).filter(h => strip(h.t) === POT_LINE);
    ok(Array.isArray(help) && potH.length === 1, `㉠ [P ${w}] 가방 안내에 화분 줄 하나(글 그대로)`, JSON.stringify((help || []).map(h => h.t.slice(0, 40))));
    ok(Array.isArray(help) && help.some(h => isSiru(h.t)) === siruCells, `㉠ [P ${w}] «시루 칸» 줄은 시루 · 재배판 · 이삿짐 칸이 있을 때만(칸 ${siruCells ? '있음' : '없음'})`, JSON.stringify((help || []).map(h => h.t.slice(0, 30))));
    ok(potH.length === 1 && !potH[0].over, `㉳ [P ${w}] 화분 줄 ${potH[0] ? potH[0].lines : '?'}줄 · 칸 격자와 안 겹침`, JSON.stringify(potH[0] || null));
    await watchBanners();
    const n0 = await J(`window.__l1bBan.length`);
    const tp = await tapFind(`document.querySelector('#bagGrid .bagslot[data-place^="monsteraSeed:pot"]')`);
    await sleep(2500);
    const after = await J(`(()=>{ const c=document.getElementById('placeConfirm'); return { confirm: !!(c && (c.classList.contains('on') || (c.offsetParent && getComputedStyle(c).display!=='none'))), confirming: document.getElementById('stage').classList.contains('confirming') }; })()`);
    const ban = await J(`window.__l1bBan.slice(${n0}).map(x=>x.t)`), pot1 = await J(stockPot);
    await shot('l1b_bag_pot_tap');
    console.log(`  P ${w} 탭`, JSON.stringify({ tp, after, ban: (ban || []).slice(0, 3), pot0, pot1 }));
    ok(tp && tp.hit, `㉯ [P ${w}] 화분 칸 진짜 탭`, JSON.stringify(tp));
    ok(Array.isArray(ban) && ban.some(t => /🪴 빈 화분을 놓았습니다/.test(t)) && !ban.some(t => /놓을까요|\[확인\] 을 누르면/.test(t)) && !after.confirm && !after.confirming,
       `㉯ [P ${w}] 자리 화면 없이 «🪴 빈 화분을 놓았습니다»`, JSON.stringify({ after, ban: (ban || []).slice(0, 2) }));
    ok(pot1 === pot0 - 1, `㉯ [P ${w}] 화분 재고 ${pot0} → ${pot1}`);
    await closeSheet();
  }

  /* ═══ Q — 7-2 시루 남음 + 화분(moved_8aa170ce) ═══ */
  if (ONLY.includes('Q')) {
    await boot(raw(SAVE_M), 'Q', w); await quiet();
    await openBag();
    const bag = await J(BAG), help = await J(HELP);
    await shot('l1b_bag_siru_pot');
    console.log(`  Q ${w}`, JSON.stringify({ bag, help }));
    const siruH = (help || []).filter(h => isSiru(h.t)), potH = (help || []).filter(h => strip(h.t) === POT_LINE);
    ok(Array.isArray(help) && siruH.length === 1 && potH.length === 1, `㉱ [Q ${w}] 시루 줄 + 화분 줄 두 줄`, JSON.stringify((help || []).map(h => h.t.slice(0, 30))));
    if (bag && bag.musunThumb) ok(siruH[0] && /^시루 · 재배판 칸을/.test(siruH[0].t), `㉲ [Q ${w}] 재배판 칸(×${bag.musunThumb})이 있으면 «시루 · 재배판 칸을 …»`, siruH[0] && siruH[0].t.slice(0, 30));
    else console.log(`  (Q ${w} 재배판 칸 없음 — ㉲ 안 잼)`);
    ok(siruH.length === 1 && potH.length === 1 && potH[0].lines <= siruH[0].lines + 1 && !potH[0].over && !siruH[0].over,
       `㉳ [Q ${w}] 화분 줄 ${potH[0] ? potH[0].lines : '?'}줄 ≤ 시루 줄 ${siruH[0] ? siruH[0].lines : '?'}줄 + 1 · 칸 격자와 안 겹침`, JSON.stringify({ s: siruH[0] && siruH[0].lines, p: potH[0] && potH[0].lines }));
    await closeSheet();
  }

  /* ═══ F — 7-2 첫 플레이 막힘(8b2c_banjiha + 화분 1 · 메모리 안) ═══ */
  if (ONLY.includes('F')) {
    await boot(withPot(raw(SAVE_F)), 'F', w); await quiet();
    const fp = await J(`(()=>{ const f=window.__S().firstPlay||{}; return { en: !!f.enabled, arrived: !!(f.monstera && f.monstera.arrived), day: window.__S().day }; })()`);
    await openBag();
    const bag = await J(BAG), help = await J(HELP);
    await shot('l1b_bag_blocked');
    console.log(`  F ${w}`, JSON.stringify({ fp, bag, help }));
    ok(fp && fp.en && !fp.arrived, `[F ${w}] 판 — 첫 플레이 · 몬스테라 안 옴`, JSON.stringify(fp));
    const siruCells = !!(bag && (bag.cropThumb || bag.musunThumb || Object.keys(bag).some(k => /^box:/.test(k))));
    ok(Array.isArray(help) && help.filter(h => strip(h.t) === POT_BLOCK).length === 1 && !help.some(h => strip(h.t) === POT_LINE), `㉡ [F ${w}] 막힘 줄(글 그대로) · 화분 줄 0`, JSON.stringify((help || []).map(h => h.t.slice(0, 40))));
    ok(Array.isArray(help) && help.some(h => isSiru(h.t)) === siruCells, `㉡ [F ${w}] «시루 칸» 줄은 시루 칸이 있을 때만(칸 ${siruCells ? '있음' : '없음'})`);
    await watchBanners();
    const n0 = await J(`window.__l1bBan.length`);
    const tp = await tapFind(`document.querySelector('#bagGrid .bagslot[data-place^="monsteraSeed:pot"]')`);
    await sleep(2000);
    const ban = await J(`window.__l1bBan.slice(${n0}).map(x=>x.t)`);
    console.log(`  F ${w} 탭`, JSON.stringify({ tp, ban: (ban || []).slice(0, 3) }));
    ok(tp && tp.hit && Array.isArray(ban) && ban.some(t => /아직 몬스테라를 심을 수 없습니다/.test(t) && /콩나물을 돌리면 몬스테라가 하나 옵니다/.test(t)), `㉰ [F ${w}] 화분 칸 탭 → 막힘 배너(막힘 줄과 같은 말)`, JSON.stringify((ban || []).slice(0, 2)));
    await closeSheet();
  }

  /* ═══ K — 7-3 칼라테아 [자세히](tworoom_care_first) ═══ */
  if (ONLY.includes('K')) {
    await boot(raw(SAVE_C), 'K', w); await quiet();
    await openBag();
    const id = await J(`(()=>{ const c=[...document.querySelectorAll('#pageBag .bagslot[data-place^="species:"]')].find(e=>/칼라테아/.test((e.getAttribute('title')||'') + (e.textContent||''))); return c ? c.dataset.place.slice('species:'.length) : null; })()`);
    await closeSheet();
    const opened = await J(`window.__detailOpen('species', { id: ${JSON.stringify(id)} })`); await sleep(1200);
    const d = await J(`(()=>{ ${LINES_FN} const ps=[...document.querySelectorAll('#dBody p')]; const p=ps.find(x=>/해를 조금 덜 좋아합니다/.test(x.textContent||''));
      if (!p) return { p: null, n: ps.length };
      const t=(p.textContent||'').replace(/\\s+/g,' ').trim(); let num=null;
      const w=document.createTreeWalker(p, NodeFilter.SHOW_TEXT); let nd; while ((nd=w.nextNode())) { const k=nd.data.search(/\\d+(\\.\\d+)?~\\d+(\\.\\d+)?/); if (k>=0) { const m=nd.data.slice(k).match(/^\\d+(\\.\\d+)?~\\d+(\\.\\d+)?/)[0]; num={ m, lines: linesOf(nd, k, k+m.length) }; break; } }
      p.scrollIntoView({ block: 'center' }); return { t, lines: linesOf(p), num, bold: [...p.querySelectorAll('b')].map(b=>b.textContent) }; })()`);
    await shot('l1b_calathea_detail');
    await J(`(()=>{ const c=document.getElementById('dClose'); if (c) c.click(); return 1; })()`); await sleep(800);
    console.log(`  K ${w}`, JSON.stringify({ id, opened, d }));
    const WANT = /^해를 조금 덜 좋아합니다\. 너무 밝으면 잎을 말고 멈추고, 너무 어두워도 멈춥니다 — 자라는 빛은 7일 평균 (\d+(?:\.\d+)?~\d+(?:\.\d+)?)이고, 그 안이면 잎이 펴집니다\.$/;
    const mm = d && d.t ? d.t.match(WANT) : null;
    ok(!!id && opened === true && !!mm && d.bold.includes('너무 어두워도'), `㉮ [K ${w}] 칼라테아 [자세히] 새 글(«너무 어두워도» 굵게)`, d && d.t);
    ok(!!d && !!d.t && !/너무 어두우면 느립니다/.test(d.t), `㉮ [K ${w}] «너무 어두우면 느립니다» 0`);
    ok(!!d && d.lines <= 3 && d.num && d.num.lines === 1, `㉲ [K ${w}] 문단 ${d && d.lines}줄 ≤ 3 · «${d && d.num && d.num.m}» 한 줄에`, JSON.stringify(d && d.num));
    /* 놓기 배너 수와 같은가(가방 칸 탭 → [확인]) */
    await openBag(); await watchBanners();
    const n0 = await J(`window.__l1bBan.length`);
    await tapFind(`[...document.querySelectorAll('#pageBag .bagslot[data-place^="species:"]')].find(e=>/칼라테아/.test((e.getAttribute('title')||'') + (e.textContent||'')))`); await sleep(2500);
    const cf = await J(`(()=>{ const b=document.getElementById('placeOk'); const on=document.getElementById('stage').classList.contains('confirming'); if (on && b && b.offsetParent) { b.click(); return true; } return false; })()`);
    if (cf === true) await sleep(2500);
    const ban = await J(`window.__l1bBan.slice(${n0}).map(x=>x.t)`);
    const bn = (ban || []).map(t => (t.match(/자라는 빛은 7일 평균 (\d+(?:\.\d+)?~\d+(?:\.\d+)?)입니다/) || [])[1]).find(Boolean);
    console.log(`  K ${w} 놓기`, JSON.stringify({ cf, ban: (ban || []).slice(0, 2), bn }));
    ok(!!mm && !!bn && mm[1] === bn, `㉮ [K ${w}] [자세히] 수 «${mm && mm[1]}» = 놓기 배너 수 «${bn}»`);
  }
}
ok(exc.length === 0, `처리 안 된 예외 0(${exc.length})`, exc.slice(0, 3).join(' / '));
try { await page.close(); } catch (e) { void e; }
console.log(`[끝] ${bad === 0 ? 'PASS' : 'FAIL ' + bad}`);
process.exit(bad === 0 ? 0 : 1);
