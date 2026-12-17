/* tools/probe_texts_d4.mjs — ④ 글 · 꺾임(총괄 12-17 21:37 · Plan 21:39 · 22:37) 화면에 세울 수 있는 셋 (core · 고정 복사본에서만 · 세이브는 읽기만)
   ㉠ 가방 가계부 빈 줄(#ledgerBackHint) «월세를 처음 내는 날부터 여기서 장부를 다시 볼 수 있습니다» · 한 줄      (SAVE · 기본 보통 Day 14)
   ㉡ 도감 무늬 쪽 첫눈(#dogamFoot) «새 무늬마다 한 칸 · 오래 모으는 쪽» · 한 줄 · 다시 열면 안 섬           (SAVE)
   ㉢ [나] 일기 빈 줄(#dNote) «하루를 넘기면 그날 일이 여기에 적힙니다» · 한 줄                           (SAVE2 · 기본 일기 없는 옛 Day 0 판)
   예외 0 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9479', OUT = process.env.OUT || null;
const W = Number(process.env.W || 390), H = Number(process.env.H || 844);
const SAVE = process.env.SAVE || 'C:/Users/pc/byeot-core-keep/runs/pace/normal_d14_390.json';
const SAVE2 = process.env.SAVE2 || 'C:/Users/pc/byeot-core-keep/runs/f2r1/old/8b2c_banjiha.json';
const T_LEDGER = '월세를 처음 내는 날부터 여기서 장부를 다시 볼 수 있습니다', T_VAR = '새 무늬마다 한 칸 · 오래 모으는 쪽', T_DIARY = '하루를 넘기면 그날 일이 여기에 적힙니다';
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
const LINES = (sel) => `(()=>{ const el=document.querySelector(${JSON.stringify(sel)}); if(!el) return null; const tops=new Set(); const w=document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
  while ((n=w.nextNode())) for (let i=0;i<n.length;i++) { const rg=document.createRange(); rg.setStart(n,i); rg.setEnd(n,i+1); const q=[...rg.getClientRects()].find(q=>q.width>0); if(q) tops.add(Math.round(q.top)); }
  const r=el.getBoundingClientRect(); return { t:el.textContent.trim(), lines:tops.size, vis: !!el.offsetParent && r.height>0, r:[Math.round(r.left),Math.round(r.right)] }; })()`;
const load = async (save) => {
  await page.goto(`${BASE}/data/balance/homes.json`);
  await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(fs.readFileSync(save, 'utf8'))}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
  await page.goto(`${BASE}/game.html`); await boot(); await quiet(); await sleep(1200);
};
await load(SAVE);
/* ㉣ 레벨업 배너 — game.html drawLevelUps 와 같은 꼴(NBSP) · 대조로 예전 꼴(빈칸)도 같이 잰다 */
const BAN = async (title) => {
  await J(`(()=>{ const e=document.getElementById('event'); if (e && e.classList.contains('on')) e.click(); return 1; })()`); await sleep(700);
  await J(`window.__byeotBannerTest(${JSON.stringify([{ title, sub: '할 일 — 콩나물 시루를 8개까지 늘리세요' }])})`); await sleep(900);
  await J(`(()=>{ for (const a of document.getAnimations()) { try { a.finish(); } catch (e) { void e; } } return 1; })()`);
  return J(`(()=>{ const bb=document.querySelector('#event b'); if(!bb) return null; const tn=bb.firstChild; const out={ t:tn.data, brk:[] }; let prev=null, pc='';
    for (let i=0;i<tn.length;i++) { const rg=document.createRange(); rg.setStart(tn,i); rg.setEnd(tn,i+1); const q=[...rg.getClientRects()].find(q=>q.width>0); if(!q) { pc=tn.data[i]; continue; } const tp=Math.round(q.top+q.height/2);
      if (prev!=null && tp>prev+8) out.brk.push(pc+'|'+tn.data[i]); prev=tp; pc=tn.data[i]; } out.lines=out.brk.length+1; return out; })()`);
};
for (const n of [6, 18]) {
  const old = await BAN(`✨ 체력이 늘었습니다 — 하루 ${n}번`), nu = await BAN(`✨ 체력이 늘었습니다 — 하루\u00a0${n}번`);
  console.log(`  배너 ${n}: 예전 꼴 ${JSON.stringify(old && { lines: old.lines, brk: old.brk })} · 새 꼴 ${JSON.stringify(nu && { lines: nu.lines, brk: nu.brk })}`);
  ok(nu && !nu.brk.some(x => /^루\|/.test(x) || /^\u00a0\|/.test(x) || /\|\u00a0/.test(x)), `㉣ 레벨업 배너(하루 ${n}번) — «하루 / ${n}번»으로 안 꺾임`, JSON.stringify(nu));
  if (n === 6) await shot('levelup');
}
await J(`(()=>{ const e=document.getElementById('event'); if (e && e.classList.contains('on')) e.click(); return 1; })()`); await sleep(700);
/* ㉠ 가계부 빈 줄 */
await J(`(()=>{ document.getElementById('openBag').click(); return 1; })()`); await sleep(1500);
await J(`(()=>{ const c=document.getElementById('ledgerBackHint'); if (c) c.scrollIntoView({ block:'center' }); return !!c; })()`); await sleep(900);
const L = await J(LINES('#ledgerBackHint'));
console.log('  가계부 ' + JSON.stringify(L));
ok(L && L.vis && L.t === T_LEDGER && L.lines === 1, '㉠ 가방 가계부 빈 줄 글 · 한 줄', JSON.stringify(L));
await shot('ledger');
await J(`(()=>{ try { window.__byeotSheet.close(); } catch(e) {} return 1; })()`); await sleep(900);
/* ㉡ 도감 무늬 첫눈 */
const ui0 = await J(`window.__byeotDogam().ui`);
await J(`window.__detailOpen('me')`); await sleep(1000);
await J(`(()=>{ const b=document.getElementById('meDogam'); if (b) b.click(); return !!b; })()`); await sleep(1500);
await J(`(()=>{ const b=[...document.getElementById('dogamTabs').children].find(x=>/무늬/.test(x.textContent)); if (b) b.click(); return !!b; })()`); await sleep(1200);
const V = await J(LINES('#dogamFoot')); const dg = await J(`window.__byeotDogam()`);
console.log(`  도감 ui 앞 ${JSON.stringify(ui0)} · 뒤 ${JSON.stringify(dg.ui)} · 탭 ${dg.tab} · 발 ${JSON.stringify(V)}`);
ok(dg.tab === 'varie' && V && V.vis && V.t === T_VAR && V.lines === 1 && dg.ui && dg.ui.v === 1, '㉡ 도감 무늬 쪽 첫눈 글 · 한 줄 · U.v=1', JSON.stringify({ tab: dg.tab, V, v: dg.ui && dg.ui.v }));
await shot('dogam_varie');
await J(`(()=>{ const b=[...document.getElementById('dogamTabs').children].find(x=>/밥상/.test(x.textContent)); if (b) b.click(); return 1; })()`); await sleep(600);
await J(`(()=>{ const b=[...document.getElementById('dogamTabs').children].find(x=>/무늬/.test(x.textContent)); if (b) b.click(); return 1; })()`); await sleep(600);
const V2 = await J(`document.getElementById('dogamFoot').textContent`);
console.log(`  같은 창에서 무늬 다시: 발 «${V2}»`);
await sleep(2500);
await page.goto(`${BASE}/game.html`); await boot(); await quiet(); await sleep(1200);
await J(`window.__detailOpen('me')`); await sleep(1000);
await J(`(()=>{ const b=document.getElementById('meDogam'); if (b) b.click(); return !!b; })()`); await sleep(1500);
await J(`(()=>{ const b=[...document.getElementById('dogamTabs').children].find(x=>/무늬/.test(x.textContent)); if (b) b.click(); return !!b; })()`); await sleep(1200);
const dg2 = await J(`window.__byeotDogam()`);
console.log(`  다시 불러온 뒤: ui ${JSON.stringify(dg2.ui)} · 탭 ${dg2.tab} · 발 «${dg2.foot}»`);
ok(dg2.tab === 'varie' && dg2.foot !== T_VAR && dg2.ui && dg2.ui.v === 1, '㉡′ 다시 불러온 뒤 무늬 쪽 첫눈 줄 안 섬 · U.v 저장됨', JSON.stringify({ foot: dg2.foot, ui: dg2.ui }));
/* ㉢ 일기 빈 줄 — 일기 없는 판 */
await load(SAVE2);
const dn = await J(`window.__byeotDiary().log.length`);
await J(`window.__detailOpen('me')`); await sleep(1200);
const D = await J(LINES('#dNote'));
console.log(`  일기 쪽 ${dn} · 아래 줄 ${JSON.stringify(D)}`);
ok(dn === 0 && D && D.vis && D.t === T_DIARY && D.lines === 1, '㉢ [나] 일기 빈 줄 글 · 한 줄', JSON.stringify({ dn, D }));
await shot('diary_empty');
ok(exc.length === 0, '예외 0', JSON.stringify(exc.slice(0, 3)));
console.log(bad ? `⛔ ${bad}개 FAIL` : '✓ 다 통과');
await page.close(); process.exit(bad ? 1 : 0);
