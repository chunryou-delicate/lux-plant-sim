/* tools/probe_f2_diary.mjs — F2 자취 일기 화면(core 12-15 · plan-ui-fun §F2) · 390 · 사람 손(진짜 탭)
   판 A: 하네스 사람 손 씨앗 g Day 91 세이브(SAVE_A · 일기 Day 0~90 · 반지하 · 게임과 같은 모듈이 적음)
     ㉮ [나] 창 [📔 일기] 단추가 켜져 있고 누르면 일기 창 — 맨 끝 쪽(그 주) 줄 · 머리 «Day {n} · {철}» · 글 = 세이브 줄의 모듈 글 · 단추 · 창이 화면 맨 위
     ㉯ ‹ 앞 주 → 앞 쪽(앞 주 줄 · «n / m») · 다음 주 › 로 돌아옴 · ✕ 로 닫힘 · Esc 로 닫힘
     ㉰ 반지하 판 날씨 줄 0(sky:* 0)
     ㉱ [다음 날] 한 번 → 그날(Day 91) 한 줄 더 · 같은 날 두 줄 0
     ㉲ 다시 켜기(새 탭 · 그 판 localStorage) → 일기 줄 · 그날 칸(d · part) 같음
   판 B: 옛 세이브(SAVE_B · 일기 칸 없음 · 원룸 이사 다음 날)
     ㉳ 빈 일기 — 줄 0 · [📔 일기] 회색 + 단추 아래 한 줄(plan 0d9e6176 F③) · 그날 part · «처음» 미리 채움(거둔 적 있는 판 first:harvest -1)
     ㉴ [다음 날] 두 번 → 연 날(part) 날씨 · 빈 날 줄 0 · 다음 날은 한 줄(원룸 — 날씨 또는 더 높은 줄) · 연 날 앞 날 줄 0
     ㉵ 줄이 선 뒤 [나] 창 — [📔 일기] 켜짐 · 단추 아래 한 줄 사라짐
     ㉶ 쪽 머리 철 = [나] 창 «오늘» 줄 철(§seasonAt · plan 0d9e6176 C — skyFor 철은 반지하에서 여름 고정이라 안 씀)
   화면 글 = plan 0d9e6176 F(제목 «일기» · ‹ 이전 주 · {n} / {m} · 다음 주 › · 알겠습니다)
   예외 0 · 빨강 먼저: 작업 전 판(465d9d63 · 일기 없음) */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9451', OUT = process.env.OUT || null;
const SAVE_A = process.env.SAVE_A || 'C:/Users/pc/byeot-core-keep/f2/human_g_d91.json';
const SAVE_B = process.env.SAVE_B || 'C:/Users/pc/byeot-core-keep/u2e/moved_8aa170ce.json';
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d ? '  → ' + d : ''}`); if (!c) bad++; return c; };
for (const f of [SAVE_A, SAVE_B]) if (!fs.existsSync(f)) { ok(false, '세이브 없음', f); process.exit(1); }
/* 기대 글 — 세이브에 든 줄을 모듈 글로(작업 전 판엔 모듈이 없다 → 탈 → 빨강) */
let DM = null; try { DM = await import('../src/game/diary.js'); } catch (e) { ok(false, '모듈 src/game/diary.js 못 읽음', e.message.split('\n')[0]); }
const stA = JSON.parse(fs.readFileSync(SAVE_A, 'utf8')).state;
const logA = (stA && stA.diary) || [];
const pagesA = DM ? DM.diaryPagesOf(logA) : [];
const exc = [];
let page = null;
const boot = async (saveText) => {
  if (page) { try { await page.close(); } catch (e) { console.log('  (탭 닫기 탈)', e.message); } }
  page = await launch({ width: 390, height: 844, dpr: 2 });
  page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0].slice(0, 200)); });
  await page.send('Runtime.enable');
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__byeotSkipDayAnim=true;` });
  await page.goto(`${BASE}/data/balance/homes.json`);
  await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(saveText)}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
  await page.goto(`${BASE}/game.html`); await page.waitFor('window.__byeotBooted === true', 300000, 500); await page.waitFor('!!window.__rv', 240000, 500); await sleep(4000);
  await quiet();
};
const J = async (js) => JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify(await (${js})); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true, 120000));
const m = (type, x, y, buttons) => page.send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', buttons, clickCount: 1 });
const tapAt = async (x, y) => { await m('mouseMoved', x, y, 0); await m('mousePressed', x, y, 1); await sleep(60); await m('mouseReleased', x, y, 0); };
/* 고르는 글(JS 식 · 요소 하나) → 맨 위인지 보고 진짜 탭 */
const measure = (findJs) => J(`(()=>{ const b=(${findJs}); if (!b) return null; b.scrollIntoView({ block: 'center' }); const q=b.getBoundingClientRect(); const x=q.left+q.width/2, y=q.top+q.height/2; const t=document.elementFromPoint(x,y);
  return { x, y, top: !!(t && (t===b || b.contains(t))), dis: !!b.disabled, text: b.textContent }; })()`);
const tapFind = async (findJs) => { let r = null; for (let k = 0; k < 10; k++) { r = await measure(findJs); if (r && !r.탈 && r.top) break; await sleep(300); } if (r && !r.탈 && r.top && !r.dis) await tapAt(r.x, r.y); return r; };
const talk = async (max = 120) => { for (let i = 0; i < max; i++) { const t = await J(`document.getElementById('stage').classList.contains('talking')`); if (t !== true) return i;
  await page.eval(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`, false); await sleep(180); } return max; };
const bannerOff = async () => { for (let i = 0; i < 20; i++) { const on = await J(`document.getElementById('event').classList.contains('on')`); if (on !== true) return; await J(`(()=>{ document.getElementById('event').click(); return 1; })()`); await sleep(350); } };
const shut = async () => { for (let i = 0; i < 8; i++) { const r = await J(`(()=>{ const p=document.querySelector('.pop.on'); if(!p) return 'none'; if (p.id==='evPanel') { const b=p.querySelector('button'); if (b) { b.click(); return 'ev'; } }
    if (p.id==='monthPanel') { const c=document.getElementById('monthClose'); if (c) { c.click(); return 'month'; } }
    if (p.id==='diaryPanel') { const c=document.getElementById('diaryClose'); if (c) { c.click(); return 'diary'; } }
    if (p.id==='breedNamePanel') { const g=document.getElementById('breedNameGo'); if (g) { g.click(); return 'breedName'; } }
    if (p.id==='questPanel') { const g=document.getElementById('questGo'); if (g) { g.click(); return 'quest'; } }
    const x=p.querySelector('.close,[data-close],button.ghost,button.no,button.cancel'); if(x){ x.click(); return p.id; } return 'stuck:' + p.id; })()`); if (r === 'none' || /^stuck/.test(r)) return r; await sleep(350); } return 'many'; };
const quiet = async () => { await talk(); await bannerOff(); await shut(); await talk(); };
const nextDay = async () => {
  const d0 = await J(`window.__S().day`);
  await page.eval(`(()=>{ const n=document.getElementById('next'); if(n && !n.disabled) n.click(); return 1; })()`, false); await sleep(900);
  if ((await J(`window.__S().day`)) === d0) await page.eval(`(()=>{ const g=document.getElementById('mealGo'); const p=g && g.closest('.pop'); if(g && (!p || p.classList.contains('on'))) g.click(); return 1; })()`, false);
  await sleep(2200); await quiet();
  return { d0, d1: await J(`window.__S().day`) };
};
const DI = `(window.__byeotDiary ? window.__byeotDiary() : null)`;
const ME_BTN = `[...document.querySelectorAll('#dBtns button')].find(b => /📔/.test(b.textContent))`;
const NOTE_KO = '하루를 넘기면 그날 일이 여기에 적힙니다';   /* ★ 12-17 ④ Plan 21:39 ③ */
const NOTE = `(()=>{ const n=document.getElementById('dNote'); if (!n) return null; const r=n.getBoundingClientRect(); const b=[...document.querySelectorAll('#dBtns button')].find(x => /📔/.test(x.textContent)); const q=b ? b.getBoundingClientRect() : null;
  return { text: n.textContent, vis: !!n.offsetParent && r.height > 0, below: !!q && r.top >= q.bottom - 1 }; })()`;
const PANEL_ON = `(()=>{ const p=document.getElementById('diaryPanel'); if (!p) return null; const r=p.querySelector('.popcard').getBoundingClientRect(); const t=document.elementFromPoint(r.left+r.width/2, r.top+30); return { on: p.classList.contains('on'), top: !!(t && p.contains(t)) }; })()`;
const shot = async n => { if (OUT) { try { await page.shot(`${OUT}/${n}.png`); } catch (e) { ok(false, `사진 ${n}`, e.message); } } };
const headOk = (h, d) => new RegExp(`^Day ${d} · (봄|여름|가을|겨울)$`).test(h || '');
const pageCheck = (v, pg, tag) => {
  const want = pg ? pg.rows.map(e => DM.diaryTextOf(e)) : null;
  const heads = (v && v.heads) || [];
  const days = pg ? pg.rows.map(e => e.d).filter((d, i, a) => i === 0 || a[i - 1] !== d) : [];   /* ★ 12-15 F2-b §3 — 머리는 날마다 한 번 */
  ok(!!v && !v.탈 && !!pg && JSON.stringify(v.rows) === JSON.stringify(want) && heads.length === days.length && days.every((d, i) => headOk(heads[i], d)),
     `${tag} — 줄 ${pg ? pg.rows.length : '?'}(Day ${pg ? pg.from : '?'}~${pg ? pg.to : '?'}) · 글 = 모듈 글 · 머리 «Day n · 철»`,
     JSON.stringify({ rows: v && v.rows, heads: heads.slice(0, 3), want: want && want.slice(0, 3) }).slice(0, 400));
};

/* ═══ 판 A ═══ */
await boot(fs.readFileSync(SAVE_A, 'utf8'));
const a0 = await J(DI);
console.log('  [A 실음]', JSON.stringify({ day: await J(`window.__S().day`), log: a0 && a0.log && a0.log.length, work: a0 && a0.work, pages: a0 && a0.pages, wantPages: pagesA.length }));
ok(!!a0 && !a0.탈 && a0.log.length === logA.length && a0.log.length >= 90, `판 — 일기 ${logA.length} 줄을 실었다`, JSON.stringify(a0 && { n: a0.log && a0.log.length }));
await J(`(()=>{ window.__detailOpen('me'); return 1; })()`); await sleep(900);
const meBtn = await measure(ME_BTN);
await shot('390_f2_me_btn');
ok(!!meBtn && !meBtn.탈 && meBtn.top && !meBtn.dis && meBtn.text === '📔 일기', '㉮ [나] 창 [📔 일기] 단추 — 켜짐 · 화면 맨 위', JSON.stringify(meBtn));
await tapFind(ME_BTN); await sleep(700);
const pOn = await J(PANEL_ON), v1 = await J(DI);
await shot('390_f2_diary_open');
const title = await J(`(()=>{ const t=document.getElementById('diaryTitle'), g=document.getElementById('diaryGo'); return { t: t && t.textContent, g: g && g.textContent }; })()`);
ok(!!pOn && pOn.on && pOn.top && v1 && v1.open && title && title.t === '일기' && title.g === '알겠습니다', '㉮ 누르면 일기 창 — 화면 맨 위 · 제목 «일기» · [알겠습니다]', JSON.stringify({ pOn, title }));
pageCheck(v1, pagesA[pagesA.length - 1], '㉮ 맨 끝 쪽');
/* ㉯ 넘기기 · 닫기 */
const which0 = await J(`document.getElementById('diaryWhich').textContent`);
const pr = await tapFind(`document.getElementById('diaryPrev')`); await sleep(500);
const v2 = await J(DI); const which1 = await J(`document.getElementById('diaryWhich').textContent`);
await shot('390_f2_diary_prev');
ok(!!pr && pr.top && !pr.dis && pr.text === '‹ 이전 주' && which0 === `${pagesA.length} / ${pagesA.length}` && which1 === `${pagesA.length - 1} / ${pagesA.length}`, '㉯ ‹ 이전 주 — 쪽 글 «n / m»', JSON.stringify({ pr, which0, which1 }));
pageCheck(v2, pagesA[pagesA.length - 2], '㉯ 앞 쪽');
const nx = await tapFind(`document.getElementById('diaryNext')`); await sleep(500);
const v3 = await J(DI);
ok(!!nx && nx.top && nx.text === '다음 주 ›' && v3 && v3.at === pagesA.length - 1, '㉯ 다음 주 › 로 돌아옴', JSON.stringify({ nx, at: v3 && v3.at }));
const cl = await tapFind(`document.getElementById('diaryClose')`); await sleep(500);
const pOff = await J(PANEL_ON);
ok(!!cl && cl.top && pOff && !pOff.on, '㉯ ✕ 로 닫힘', JSON.stringify({ cl, pOff }));
await J(`(()=>{ window.__detailOpen('me'); return 1; })()`); await sleep(800); await tapFind(ME_BTN); await sleep(600);
const reOn = await J(PANEL_ON);
await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(500);
const escOff = await J(PANEL_ON);
ok(!!reOn && reOn.on && escOff && !escOff.on, '㉯ Esc 로 닫힘', JSON.stringify({ reOn, escOff }));
/* ㉰ 반지하 날씨 줄 0 */
const skyA = (a0 && a0.log || []).filter(e => /^sky:/.test(e.k));
ok(!!a0 && a0.log.length > 0 && skyA.length === 0 && !(stA.tutorial && stA.tutorial.movedOut), '㉰ 반지하 판 날씨 줄 0', JSON.stringify(skyA.slice(0, 3)));
/* ㉱ [다음 날] 한 줄 — 그 앞에 [나] «오늘» 줄을 읽어 둔다(㉶) */
await quiet();
await J(`(()=>{ window.__detailOpen('me'); return 1; })()`); await sleep(800);
const todayA = await J(`(()=>{ const r=[...document.querySelectorAll('#dBody .row')].find(x => x.querySelector('span') && x.querySelector('span').textContent.trim() === '오늘'); return r ? r.querySelector('b').textContent.trim() : null; })()`);
await J(`(()=>{ document.getElementById('dClose') && document.getElementById('dClose').click(); return 1; })()`); await sleep(400); await quiet();
const nd = await nextDay();
const a1 = await J(DI);
const last = a1 && a1.log && a1.log[a1.log.length - 1];
const dup = a1 && a1.log ? a1.log.length - new Set(a1.log.map(e => `${e.d}|${e.k}|${JSON.stringify(e.a)}`)).size : -1;   /* ★ 12-15 F2-b — 한 날 여러 줄(1 · 4 무리 다 적기) · 같은 날 같은 줄 두 번만 0 */
const newRows = a1 && a1.log ? a1.log.slice(logA.length) : [];
console.log('  [A 다음 날]', JSON.stringify({ nd, last, work: a1 && a1.work }));
ok(nd.d1 === nd.d0 + 1 && !!a1 && newRows.length >= 1 && newRows.every(e => e.d === nd.d0 && !!e.t) && dup === 0, `㉱ [다음 날] — Day ${nd.d0} 줄 ${newRows.length} 더(F2-b 1 · 4 무리 다 적기) · 같은 날 같은 줄 두 번 0`, JSON.stringify({ n: a1 && a1.log.length, newRows, dup }));
/* ㉶ 쪽 머리 철 — 방금 적힌 Day 91 줄 머리가 그날 [나] «오늘» 줄과 같은 글 */
await J(`(()=>{ window.__detailOpen('me'); return 1; })()`); await sleep(800); await tapFind(ME_BTN); await sleep(600);
const v4 = await J(DI);
const head91 = v4 && v4.heads ? v4.heads[v4.heads.length - 1] : null;
ok(!!todayA && head91 === todayA, `㉶ 쪽 머리 철 = [나] «오늘» 줄(${todayA})`, JSON.stringify({ todayA, head91 }));
await tapFind(`document.getElementById('diaryGo')`); await sleep(500);
ok(!((await J(PANEL_ON)) || {}).on, '㉯ [알겠습니다] 로 닫힘');
/* ㉲ 다시 켜기 */
await sleep(1500);
const saved = await J(`localStorage.getItem('byeot/save/1')`);
const before = JSON.stringify({ log: a1 && a1.log, d: a1 && a1.work && a1.work.d, part: a1 && a1.work && a1.work.part });
if (typeof saved === 'string' && saved.length > 100) {
  await boot(saved);
  const a2 = await J(DI);
  const after = JSON.stringify({ log: a2 && a2.log, d: a2 && a2.work && a2.work.d, part: a2 && a2.work && a2.work.part });
  ok(!!a2 && !a2.탈 && Array.isArray(a2.log) && a2.log.length === logA.length + 1 && before === after, `㉲ 다시 켜기 뒤 일기 ${logA.length + 1} 줄 · 그날 칸 같음`, `${before.slice(-160)} ≠ ${after.slice(-160)}`);
} else ok(false, '㉲ 다시 켜기 — 세이브 못 읽음', String(saved).slice(0, 80));

/* ═══ 판 B — 옛 세이브 ═══ */
const stB = JSON.parse(fs.readFileSync(SAVE_B, 'utf8')).state;
await boot(fs.readFileSync(SAVE_B, 'utf8'));
const dayB = await J(`window.__S().day`);
const b0 = await J(DI);
await J(`(()=>{ window.__detailOpen('me'); return 1; })()`); await sleep(900);
const meB = await measure(ME_BTN);
const noteB = await J(NOTE);
await shot('390_f2_me_btn_empty');
console.log('  [B 실음]', JSON.stringify({ day: dayB, diaryInSave: stB && ('diary' in stB), b0: b0 && { n: b0.log && b0.log.length, work: b0.work }, meB }));
ok(!!b0 && !b0.탈 && !(stB && stB.diary) && b0.log.length === 0 && b0.work && b0.work.part === 1 && b0.work.d === dayB && b0.work.once['first:harvest'] === -1,
   '㉳ 옛 세이브 — 빈 일기 · 그날 part · «처음» 미리 채움(first:harvest -1)', JSON.stringify(b0 && b0.work));
ok(!!meB && !meB.탈 && meB.dis === true, '㉳ [📔 일기] 회색(줄 0)', JSON.stringify(meB));
ok(!!noteB && !noteB.탈 && noteB.text === NOTE_KO && noteB.vis && noteB.below, '㉳ 회색 단추 아래 한 줄(plan 0d9e6176 F③)', JSON.stringify(noteB));
await J(`(()=>{ document.getElementById('dClose') && document.getElementById('dClose').click(); return 1; })()`); await sleep(400); await quiet();
const nb1 = await nextDay(); const nb2 = await nextDay();
const b2 = await J(DI);
const lB = (b2 && b2.log) || [];
const onLoadDay = lB.filter(e => e.d === dayB), nextFull = lB.filter(e => e.d === dayB + 1), early = lB.filter(e => e.d < dayB);
console.log('  [B 이틀]', JSON.stringify({ nb1, nb2, log: lB }));
ok(nb2.d1 === dayB + 2 && early.length === 0 && onLoadDay.every(e => !/^(sky|quiet):/.test(e.k)) && nextFull.length === 1 && !!nextFull[0].t,
   `㉴ 연 날(Day ${dayB}) 날씨 · 빈 날 줄 0 · 다음 날 한 줄 · 앞 날 줄 0`, JSON.stringify(lB));
/* ㉵ 줄이 선 뒤 — 단추 켜짐 · 한 줄 사라짐 */
await J(`(()=>{ window.__detailOpen('me'); return 1; })()`); await sleep(900);
const meB2 = await measure(ME_BTN), noteB2 = await J(NOTE);
await shot('390_f2_me_btn_after');
ok(lB.length > 0 && !!meB2 && !meB2.탈 && meB2.top && !meB2.dis && !!noteB2 && noteB2.text === '' && !noteB2.vis, '㉵ 줄이 선 뒤 [📔 일기] 켜짐 · 단추 아래 한 줄 사라짐', JSON.stringify({ meB2, noteB2 }));
ok(exc.length === 0, '처리 안 된 예외 0', exc.slice(0, 3).join(' / '));
try { await page.close(); } catch (e) { console.log('  (탭 닫기 탈)', e.message); }
console.log(bad ? `probe_f2_diary: 빨강 ${bad}` : 'probe_f2_diary: 다 통과');
process.exit(bad ? 1 : 0);
