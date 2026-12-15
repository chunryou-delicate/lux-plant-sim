/* tools/probe_u2_deal_finger.mjs — U2 나머지 ② 거래 확인 창 손가락 쉼(core 12-15 · plan-to-core-next §1 ② · 총괄 09:21 가름 «늘 noFinger») · 390 · 사람 손
   판: 투룸 가게 첫날(tworoom_shop_first · 모그루 무늬 · 삽수 둘 — 모그루를 팔아도 무늬 원천이 남아 «보통» 거래 창이 서는 판)
   손: [상점] [몬스테라 내놓기] 진짜 탭 → (내놓기 창 [내놓는다]) → 연락 날을 내일로(날 건너뛰기 손질 · d100a 와 같은 손) [다음 날]
       → [상점] [거래하기] 진짜 탭 → 창 1.5초 → [아직] 진짜 탭 → 2.5초
   ㉮ 판 — [거래하기] 첫 탭에 보통 거래 창(경고 꾸밈 data-warn 아님 · 제목 «…에 팝니다. 되돌릴 수 없습니다.»)
   ㉯ 창이 떠 있는 1.5초 동안 #hint 가 한 번도 안 선다(0.25초마다 잼) · 창에 data-nofinger
   ㉰ [아직] 뒤 손가락 차례가 그대로 돈다 — 창을 열기 직전 손가락이 섰으면 닫은 뒤 다시 선다(안 섰으면 안 선 채) · 창 닫힘 · 안 팔림
   예외 0 · 빨강 먼저: 작업 전 판(465d9d63) — 손가락이 [판다]를 짚는다 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9451', OUT = process.env.OUT || null;
const SAVE = process.env.SAVE || 'C:/Users/pc/byeot-core-keep/critic8/tworoom_shop_first.json';
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d ? '  → ' + d : ''}`); if (!c) bad++; return c; };
if (!fs.existsSync(SAVE)) { ok(false, '세이브 없음', SAVE); process.exit(1); }
const exc = [];
const page = await launch({ width: 390, height: 844, dpr: 2 });
page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0].slice(0, 200)); });
await page.send('Runtime.enable');
await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__byeotSkipDayAnim=true;` });
const J = async (js) => JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify(await (${js})); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true, 120000));
await page.goto(`${BASE}/data/balance/homes.json`);
await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(fs.readFileSync(SAVE, 'utf8'))}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
await page.goto(`${BASE}/game.html`); await page.waitFor('window.__byeotBooted === true', 300000, 500); await page.waitFor('!!window.__rv', 240000, 500); await sleep(4000);
const m = (type, x, y, buttons) => page.send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', buttons, clickCount: 1 });
const tapAt = async (x, y) => { await m('mouseMoved', x, y, 0); await m('mousePressed', x, y, 1); await sleep(60); await m('mouseReleased', x, y, 0); };
const tapSel = async (sel) => {
  const measureAt = () => J(`(()=>{ const b=document.querySelector(${JSON.stringify(sel)}); if (!b) return null; b.scrollIntoView({ block: 'center' }); const q=b.getBoundingClientRect(); const x=q.left+q.width/2, y=q.top+q.height/2; const top=document.elementFromPoint(x,y); return { x, y, hit: !!(top && (top===b || b.contains(top))), text: (b.textContent||'').trim().slice(0,40) }; })()`);
  let r = null;
  for (let k = 0; k < 15; k++) { const a = await measureAt(); await sleep(300); const b = await measureAt();
    r = b; if (!a || !b || b.탈) continue; if (b.hit && b.y > 10 && b.y < 834 && Math.abs(a.y - b.y) < 2) break; }
  if (r && r.hit) await tapAt(r.x, r.y);
  return r;
};
const talk = async (max = 120) => { for (let i = 0; i < max; i++) { const t = await J(`document.getElementById('stage').classList.contains('talking')`); if (t !== true) return i;
  await page.eval(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`, false); await sleep(180); } return max; };
const bannerOff = async () => { for (let i = 0; i < 20; i++) { const on = await J(`document.getElementById('event').classList.contains('on')`); if (on !== true) return; await J(`(()=>{ document.getElementById('event').click(); return 1; })()`); await sleep(350); } };
const shut = async () => { for (let i = 0; i < 8; i++) { const r = await J(`(()=>{ const p=document.querySelector('.pop.on'); if(!p) return 'none'; if (p.id==='evPanel') { const b=p.querySelector('button'); if (b) { b.click(); return 'ev'; } }
    if (p.id==='monthPanel') { const c=document.getElementById('monthClose'); if (c) { c.click(); return 'month'; } }
    if (p.id==='breedNamePanel') { const g=document.getElementById('breedNameGo'); if (g) { g.click(); return 'breedName'; } }
    if (p.id==='questPanel') { const g=document.getElementById('questGo'); if (g) { g.click(); return 'quest'; } }
    const x=p.querySelector('.close,[data-close],button.ghost,button.no,button.cancel'); if(x){ x.click(); return p.id; } return 'stuck:' + p.id; })()`); if (r === 'none' || /^stuck/.test(r)) return r; await sleep(350); } return 'many'; };
const quiet = async () => { await talk(); await bannerOff(); await shut(); await talk(); };
const listing = () => J(`(()=>{ const S=window.__S(); const L=(S.shop&&S.shop.listings)||[]; return L.map(l=>({ id:l.listingId, kind:l.kind, won:l.won, status:l.status, contactOnDay:l.contactOnDay })); })()`);
const HINT = `(()=>{ const h=document.getElementById('hint'); const on=!!(h && h.classList.contains('on') && getComputedStyle(h).display!=='none'); const t=document.querySelector('.hintTarget');
  return { on, say: on ? (h.textContent||'').replace(/\\s+/g,' ').trim().slice(0,40) : '', target: on && t ? (t.id || t.className || t.tagName) : null }; })()`;
const ASK = `(()=>{ const a=document.getElementById('varieAsk'); const on=!!(a && a.classList.contains('on')); let seen=false; if (on) { const c=a.querySelector('.popcard').getBoundingClientRect(); const t=document.elementFromPoint(c.left+c.width/2, c.top+20); seen=!!(t && a.contains(t)); }
  return { on, seen, warn: a ? a.dataset.warn || '' : null, nofinger: a ? a.dataset.nofinger || '' : null, title: on ? document.getElementById('varieAskTitle').textContent : '', go: on ? document.getElementById('varieAskGo').textContent : '' }; })()`;

await quiet();
const day0 = await J(`window.__S().day`);
/* 모그루를 내놓는다 */
await page.eval(`(()=>{ window.__byeotSheet.open('shop'); return 1; })()`, false); await sleep(1200);
const t1 = await tapSel('#sellPlant'); await sleep(900);
const a1 = await J(ASK);
if (a1.on) { await tapSel('#varieAskGo'); await sleep(1200); }
await talk();
let L = await listing();
const pl = L.find(l => l.kind === 'pot');
console.log('  [내놓기]', JSON.stringify({ day0, t1, a1, L }));
if (!ok(!!pl, '판 — 모그루가 매물로 올라갔다', JSON.stringify(L))) { await page.close().catch(() => {}); process.exit(1); }
/* 연락 날을 내일로 → [다음 날] */
await J(`(()=>{ const S=window.__S(); for (const l of (S.shop.listings||[])) if (l.kind==='pot') l.contactOnDay = S.day + 1; return 1; })()`);
await page.eval(`(()=>{ window.__byeotSheet.close(); return 1; })()`, false); await sleep(600);
await page.eval(`(()=>{ const b=document.getElementById('next'); b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); b.click(); return 1; })()`, false);
await sleep(1500); await page.eval(`(()=>{ const g=document.getElementById('mealGo'); if (g && g.offsetParent) g.click(); return 1; })()`, false);
await sleep(3000); await quiet(); await sleep(1500); await quiet();
console.log('  [연락 뒤]', JSON.stringify({ day: await J(`window.__S().day`), L: await listing() }));
/* [거래하기] */
await page.eval(`(()=>{ window.__byeotSheet.open('shop'); return 1; })()`, false); await sleep(1500);
const hBefore = await J(HINT);
const pots0 = await J(`(window.__S().pots||[]).length`);
const t2 = await tapSel('#marketList [data-deal]'); await sleep(500);
const a2 = await J(ASK);
const samples = [];
for (let i = 0; i < 6; i++) { samples.push(await J(HINT)); await sleep(250); }
if (OUT) await page.shot(`${OUT}/390_u2_deal_ask.png`);
console.log('  [거래 창]', JSON.stringify({ hBefore, t2, a2, samples: samples.map(s => s.on ? s.say + '@' + s.target : '-') }));
ok(!!t2 && t2.hit && a2.on && a2.seen && a2.warn === '' && /되돌릴 수 없습니다/.test(a2.title), '㉮ [거래하기] 첫 탭에 보통 거래 창(경고 아님)', JSON.stringify({ t2, a2 }));
ok(a2.on && samples.every(s => !s.탈 && !s.on) && a2.nofinger === '1', '㉯ 거래 창이 떠 있는 동안 손가락 0 · data-nofinger', JSON.stringify({ nofinger: a2.nofinger, on: samples.filter(s => s.on).map(s => s.say + '@' + s.target) }));
/* [아직] */
const t3 = await tapSel('#varieAskCancel'); await sleep(2500);
const a3 = await J(ASK), hAfter = await J(HINT), pots1 = await J(`(window.__S().pots||[]).length`);
if (OUT) await page.shot(`${OUT}/390_u2_deal_after.png`);
console.log('  [아직 뒤]', JSON.stringify({ t3, a3: a3.on, hAfter, pots0, pots1 }));
ok(!!t3 && t3.hit && !a3.on && pots1 === pots0 && !hAfter.탈 && hAfter.on === hBefore.on && (!hBefore.on || hAfter.target === hBefore.target),
   `㉰ [아직] 뒤 창 닫힘 · 안 팔림 · 손가락 차례 그대로(앞 ${hBefore.on ? hBefore.say + '@' + hBefore.target : '없음'})`, JSON.stringify({ hBefore, hAfter, pots0, pots1 }));
ok(exc.length === 0, '처리 안 된 예외 0', exc.slice(0, 3).join(' / '));
try { await page.close(); } catch (e) { console.log('  (탭 닫기 탈)', e.message); }
console.log(bad ? `probe_u2_deal_finger: 빨강 ${bad}` : 'probe_u2_deal_finger: 다 통과');
process.exit(bad ? 1 : 0);
