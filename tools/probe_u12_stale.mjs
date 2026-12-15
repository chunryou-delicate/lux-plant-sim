/* tools/probe_u12_stale.mjs — U12 이사 뒤 낡은 글 넷(core 12-15 · plan-to-core-u-next2 §3 · plan-to-core-critic8 §8 «한 셈») · 390 · 사람 손
   판 R: 비판 8판 ready 세이브(SAVE_R · Day 445 · 원룸 · 현금 5,063,924 · 곳간 채소 있음 · 읽기만)
     ㉰③ 원룸 [중고 거래] 카드 끝 문단 = «잎이 3장이 되면 열린다.»(이사 자금 까닭 0 · 3 = MARKET_MIN_LEAVES)
     ㉱② [나] 창 월세 = «200,000원 / 달»(원룸 월세 · 지금 두 값이 같아 수는 같다 — plan ㉯ 는 수로는 못 가른다)
     → [할 일] [내 집 마련하기] → [계약한다] → 엔딩 → [다음] → 진로 화면 [방 둘러보기](probe_critic8_a 와 같은 손)
     ㉮① 계약 뒤 남는 돈 < 월세(8판 A_071 꼴): [상점] 채소 팔기 밑글(#pantryHint) «월세가 먼저» 0 ·
          판매 창을 열고 [＋]로 이레치 밥상 몫을 넘겨 팔면(#pantryQuote «… 까지 팝니다 — ») 끝말이 «다음 수확 전에 밥상이 빌 수 있습니다.»(«월세가 먼저» 0)
     ㉮② [나] 창 사는 곳 «원룸»(몸은 아직 원룸) · 월세 «없습니다 (내 집)»(가계부 월세 줄과 같은 글)
   판 T: 투룸 가게 첫날(SAVE_T · 이삿짐 21 · 읽기만)
     ㉰④ 이삿짐 카드(콩나물 시루 · 무순 재배판) 몸 첫 문장 «살던 방에서 자라던 채로 싸 온 짐이다.» · «반지하에서» 0
     ㉰③ 투룸 [중고 거래] 카드 끝 문단도 짧은 글
   판 A: 반지하(SAVE_A · Day 100 · 읽기만)
     ㉲ [중고 거래] 카드 «우연이 아니다 — … 이사 자금에 닿는 값» 그대로 · [나] 월세 «200,000원 / 달» 그대로
   예외 0 · J 단언엔 !탈 · 작업 전 판(fm202)에서 ㉰③ · ㉰④ · ㉮① · ㉮② 가 빨강이어야 자가 잰다 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9451', OUT = process.env.OUT || null;
const SAVE_R = process.env.SAVE_R || 'C:/Users/pc/byeot-core-keep/critic8/ready_d445.json';
const SAVE_T = process.env.SAVE_T || 'C:/Users/pc/byeot-core-keep/critic8/tworoom_shop_first.json';
const SAVE_A = process.env.SAVE_A || 'C:/Users/pc/byeot-core-keep/critic6/saveA_d100.json';
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d ? '  → ' + d : ''}`); if (!c) bad++; };
for (const f of [SAVE_R, SAVE_T, SAVE_A]) if (!fs.existsSync(f)) { ok(false, '세이브 없음', f); process.exit(1); }
const MARKET_SHORT = '잎이 3장이 되면 열린다.', MARKET_LONG = '잎이 3장이 되면 열린다. 우연이 아니다 — 그때 무늬 잎이 둘이 되고, 비로소 이사 자금에 닿는 값이 된다.';
const BOX_HEAD = '살던 방에서 자라던 채로 싸 온 짐이다.';
const exc = [];
let page = null;
const J = async (js) => JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify(await (${js})); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true, 120000));
const dlg = async () => { for (let i = 0; i < 160; i++) { const t = await J(`document.getElementById('stage').classList.contains('talking')`); if (t !== true) break; await page.eval(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`, false); await sleep(250); } };
const bannerOff = async () => { for (let i = 0; i < 20; i++) { const on = await J(`document.getElementById('event').classList.contains('on')`); if (on !== true) return; await J(`(()=>{ document.getElementById('event').click(); return 1; })()`); await sleep(400); } };
/* 판마다 새 크롬(probe_critic8_i 11-04 꼴 — 한 크롬에서 세이브를 다시 열면 렌더러가 붓는다) */
const boot = async (file) => {
  if (page) { try { await page.close(); } catch (e) { console.log('  (탭 닫기 탈)', e.message); } }
  page = await launch({ width: 390, height: 844, dpr: 2 });
  page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0].slice(0, 200)); });
  await page.send('Runtime.enable');
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__byeotSkipDayAnim=true;` });
  console.log(`  · boot ${file.split('/').pop()} ${new Date().toTimeString().slice(0, 8)}`);
  await page.goto(`${BASE}/data/balance/homes.json`);
  await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(fs.readFileSync(file, 'utf8'))}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
  await page.goto(`${BASE}/game.html`); await page.waitFor('window.__byeotBooted === true', 300000, 500); await page.waitFor('!!window.__rv', 240000, 500); await sleep(3500);
  await dlg(); await bannerOff(); await sleep(800);
};
/* 상세 카드 — 몸 문단 · [나] 창 줄(.row span · b) */
const card = async (kind) => J(`(async()=>{ window.__detailOpen(${JSON.stringify(kind)}); await new Promise(r=>setTimeout(r,700));
  const b = document.getElementById('dBody'); const ps = [...b.querySelectorAll('p')].map(p => (p.textContent||'').trim());
  const rows = Object.fromEntries([...b.querySelectorAll('.row')].map(r => [((r.querySelector('span')||{}).textContent||'').trim(), ((r.querySelector('b')||{}).textContent||'').trim()]));
  const title = (document.getElementById('dTitle').textContent||'').trim();
  return { title, ps, rows, text: (b.textContent||'') }; })()`);
const closeDetail = async () => { await J(`(()=>{ const x=document.getElementById('dClose'); if (x && x.offsetParent) x.click(); return 1; })()`); await sleep(500); };
const marketLast = m => (m && Array.isArray(m.ps)) ? m.ps.filter(p => p.startsWith('잎이 ')).pop() || null : null;

/* ═══ 판 R — 원룸 · 계약 전 → 계약 뒤 ═══ */
await boot(SAVE_R);
const r0 = await J(`(()=>{ const ts=window.__S().tutorial; return { day: window.__S().day, cash: ts.cashWon, movedOut: !!ts.movedOut, homeOwned: !!ts.homeOwned }; })()`);
console.log('  R 판', JSON.stringify(r0));
const mR = await card('market'); await closeDetail();
if (OUT) await page.shot(`${OUT}/390_u12_R_market.png`);
ok(!mR.탈 && r0.movedOut === true && marketLast(mR) === MARKET_SHORT && !mR.text.includes('이사 자금에 닿는'),
   `㉰③ 원룸 [중고 거래] 카드 끝 문단 «${MARKET_SHORT}»(이사 자금 까닭 0)`, JSON.stringify({ last: marketLast(mR), title: mR.title }));
const meR = await card('me'); await closeDetail();
ok(!meR.탈 && meR.rows && meR.rows['월세'] === '200,000원 / 달' && meR.rows['사는 곳'] === '원룸',
   '㉱② 원룸 [나] 창 사는 곳 «원룸» · 월세 «200,000원 / 달»(지금 사는 방 월세)', JSON.stringify(meR.rows));
/* 계약 — probe_critic8_a 와 같은 손 */
await J(`(()=>{ window.__byeotSheet.open('quest'); return 1; })()`); await sleep(1500);
const a1 = await J(`(()=>{ const b=document.querySelector('[data-act="homeAsk"]'); if (b) b.click(); return !!b; })()`); await sleep(1200);
const a2 = await J(`(()=>{ const b=document.getElementById('homeGo'); if (b) b.click(); return !!b; })()`); await sleep(1500);
await dlg(); await sleep(800);
await J(`(()=>{ const b=document.getElementById('homeNext'); if (b && b.offsetParent) b.click(); return 1; })()`); await sleep(2500); await dlg();
const a3 = await J(`(()=>{ const b=document.getElementById('chapterLook'); if (b && b.offsetParent) { b.click(); return true; } return false; })()`); await sleep(2000); await dlg(); await bannerOff();
const r1 = await J(`(()=>{ const S0=window.__S(), ts=S0.tutorial; return { day: S0.day, cash: ts.cashWon, movedOut: !!ts.movedOut, homeOwned: !!ts.homeOwned, done: !!(S0.story && S0.story.ending && Number.isInteger(S0.story.ending.doneOnDay)),
  chapter: document.getElementById('chapterEnd').classList.contains('on') }; })()`);
console.log('  R 계약 뒤', JSON.stringify({ a1, a2, a3, r1 }));
ok(!r1.탈 && a1 && a2 && a3 && r1.done === true && r1.homeOwned === false && r1.chapter === false && r1.cash < 200000,
   '판 — 계약 → 엔딩 → [방 둘러보기] · 산 판(doneOnDay) · 몸은 원룸(homeOwned 아님) · 남는 돈 < 월세', JSON.stringify(r1));
/* ㉮① 상점 채소 팔기 밑글 · 판매 창 */
await J(`(()=>{ window.__byeotSheet.open('shop'); return 1; })()`); await sleep(1500);
const h1 = await J(`(()=>{ const h=document.getElementById('pantryHint'), b=document.getElementById('sellPantry'); return { hint: h ? (h.textContent||'').trim() : null, dis: b ? b.disabled : null }; })()`);
if (OUT) await page.shot(`${OUT}/390_u12_R_shop.png`);
await J(`(()=>{ const b=document.getElementById('sellPantry'); if (b && !b.disabled) b.click(); return 1; })()`); await sleep(900);
let q1 = null;
for (let i = 0; i < 40; i++) {
  q1 = await J(`(()=>{ const q=document.getElementById('pantryQuote'), p=document.getElementById('pantryPlus'), pn=document.getElementById('pantryPanel'); return { quote: q ? (q.textContent||'').trim() : null, plusDis: p ? p.disabled : null, open: pn ? pn.classList.contains('on') : null }; })()`);
  if (!q1 || q1.탈 || !q1.open || q1.plusDis || /까지 팝니다/.test(q1.quote || '')) break;
  await J(`(()=>{ document.getElementById('pantryPlus').click(); return 1; })()`); await sleep(250);
}
if (OUT) await page.shot(`${OUT}/390_u12_R_pantry.png`);
console.log('  ㉮① 채소 팔기', JSON.stringify({ h1, q1 }));
ok(!h1.탈 && typeof h1.hint === 'string' && h1.hint.length > 0 && !h1.hint.includes('월세가 먼저'),
   '㉮① 계약 뒤(남는 돈 < 월세) [상점] 채소 팔기 밑글에 «월세가 먼저» 0', JSON.stringify(h1));
ok(!q1.탈 && q1.open === true && /까지 팝니다 — /.test(q1.quote || '') && !q1.quote.includes('월세가 먼저') && q1.quote.endsWith('다음 수확 전에 밥상이 빌 수 있습니다.'),
   '㉮① 판매 창 — 이레치 몫을 넘겨 팔 때 끝말 «다음 수확 전에 밥상이 빌 수 있습니다.»(«월세가 먼저» 0)', JSON.stringify(q1));
await J(`(()=>{ const c=document.getElementById('pantryCancel'); if (c) c.click(); window.__byeotSheet.close(); return 1; })()`); await sleep(800);
const meR2 = await card('me'); await closeDetail();
if (OUT) { await J(`(()=>{ window.__detailOpen('me'); return 1; })()`); await sleep(700); await page.shot(`${OUT}/390_u12_R_me_after.png`); await closeDetail(); }
ok(!meR2.탈 && meR2.rows && meR2.rows['사는 곳'] === '원룸' && meR2.rows['월세'] === '없습니다 (내 집)',
   '㉮② 계약 뒤 진로 전 [나] 창 사는 곳 «원룸» · 월세 «없습니다 (내 집)»', JSON.stringify(meR2.rows));

/* ═══ 판 T — 투룸 이삿짐 ═══ */
await boot(SAVE_T);
const t0 = await J(`(()=>{ const ts=window.__S().tutorial; return { day: window.__S().day, movedOut: !!ts.movedOut, homeOwned: !!ts.homeOwned }; })()`);
const bB = await card('cropBox'); await closeDetail();
const bM = await card('musunBox'); await closeDetail();
if (OUT) { await J(`(()=>{ window.__detailOpen('cropBox'); return 1; })()`); await sleep(700); await page.shot(`${OUT}/390_u12_T_box.png`); await closeDetail(); }
console.log('  T 이삿짐', JSON.stringify({ t0, b: bB.ps && bB.ps[0], m: bM.ps && bM.ps[0] }));
ok(!bB.탈 && !bM.탈 && t0.homeOwned === true && [bB, bM].every(x => Array.isArray(x.ps) && x.ps[0] && x.ps[0].startsWith(BOX_HEAD) && !x.text.includes('반지하에서')),
   `㉰④ 투룸 이삿짐 카드(콩나물 시루 · 무순 재배판) 몸 «${BOX_HEAD}» · «반지하에서» 0`, JSON.stringify({ b: bB.ps && bB.ps[0], m: bM.ps && bM.ps[0] }));
const mT = await card('market'); await closeDetail();
ok(!mT.탈 && marketLast(mT) === MARKET_SHORT && !mT.text.includes('이사 자금에 닿는'), `㉰③ 투룸 [중고 거래] 카드 끝 문단 «${MARKET_SHORT}»`, JSON.stringify({ last: marketLast(mT) }));

/* ═══ 판 A — 반지하는 그대로 ═══ */
await boot(SAVE_A);
const mA = await card('market'); await closeDetail();
const meA = await card('me'); await closeDetail();
if (OUT) { await J(`(()=>{ window.__detailOpen('market'); return 1; })()`); await sleep(700); await page.shot(`${OUT}/390_u12_A_market.png`); await closeDetail(); }
ok(!mA.탈 && !meA.탈 && marketLast(mA) === MARKET_LONG && meA.rows && meA.rows['월세'] === '200,000원 / 달' && meA.rows['사는 곳'] === '반지하',
   '㉲ 반지하 [중고 거래] 카드 «우연이 아니다 — … 이사 자금에 닿는 값» 그대로 · [나] 사는 곳 «반지하» · 월세 «200,000원 / 달»', JSON.stringify({ last: marketLast(mA), rows: meA.rows }));

ok(exc.length === 0, '처리 안 된 예외 0', exc.slice(0, 3).join(' / '));
try { await page.close(); } catch (e) { console.log('  (탭 닫기 탈)', e.message); }
console.log(bad ? `probe_u12_stale: 빨강 ${bad}` : 'probe_u12_stale: 다 통과');
process.exit(bad ? 1 : 0);
