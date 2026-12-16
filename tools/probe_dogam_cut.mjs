/* tools/probe_dogam_cut.mjs — 도감 삽수 잎(plan-dogam §4 «삽수 잎» «누구» · core 12-16 · 고정 복사본에서만 · 세이브 읽기만)
   판: SAVE(기본 critic8/ready_d445 · 원룸 · 흙에 뿌리 굳은 무늬 삽수 cut_01) · W(기본 390) · CUT(기본 cut_01) · NICK(모그루 별명 · 긴 이름 꺾임 볼 때).
       [다음 날]을 DAYS 번까지 누르며 삽수 새 잎을 기다린다.
   UNFURL=1(기본) ㉠ 처음 본 꼴 → 칸은 아직 안 참 · 펼침 줄(S.unfurl)에 삽수 id · 방에 💠 «{모그루}의 {k}째 삽수 · n번째 잎 펼치기»
                 ㉡ 💠 첫 누름 → 칸이 참(pot = 삽수 id · no = n) · 배너 «✨ n번째 잎 — {등급}»(화분 잎 배너 꼴) / 아래 «{누구}» · «처음 보는 꼴입니다» + 카드
                    + 📖 줄(배너 가운데 · 넘침 없음 · 360 놀이 중 배너 201px) · «누구»는 띄어쓰기에서만 꺾임 · 카메라는 안 돌림
                 ㉢ 📖 줄 → 무늬 쪽 · 칸 누르면 «{누구} · n번째 잎 · Day d»
   UNFURL=0      ㉣ 펼치기를 껐으면 잎이 난 날 같은 배너가 바로(📖 줄) · 칸이 그날 참
   ⚠ 삽수 잎은 흙에 자리 잡은 삽수(established)가 빛 든 날 20일(CUTTING_LEAF_DAYS)마다 한 장 — 원룸 창턱은 달력 35~40일에 한 장이라(Growth 12-16)
     ready_d445 cut_01(leafDays 1) 그대로는 22일에 0장이다. humanQ 1 하네스 걸음은 cut_02 가 Day 182 · 215 · 254 에 잎을 냈다(곧 잘려 새 삽수가 됨).
     그래서 불러오기 전 세이브 글에서 CUT 의 leafDays 만 CUTTING_LEAF_DAYS − 1(잎 하루 전)로 둔다(파일은 안 고침) — 잎이 난 뒤는 다 게임 손이다
   예외 0 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
import { CUTTING_LEAF_DAYS } from '../src/game/propagation.js';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9479', OUT = process.env.OUT || null;
const SAVE = process.env.SAVE || 'C:/Users/pc/byeot-core-keep/critic8/ready_d445.json', CUT = process.env.CUT || 'cut_01', NICK = process.env.NICK || '';
const saveText = (() => { const j = JSON.parse(fs.readFileSync(SAVE, 'utf8')); const st = j.state || j;
  const c = (st.cuttings || []).find(x => x && x.id === CUT); if (!c) throw new Error(`세이브에 ${CUT} 없음`);
  if (c.status === 'established') c.leafDays = CUTTING_LEAF_DAYS - 1;
  if (NICK) { const m = (st.pots || []).find(p => p && p.id === c.motherPotId); if (m) m.nick = NICK; }
  return JSON.stringify(j); })();
const W = Number(process.env.W || 390), DAYS = Number(process.env.DAYS || 40), UNF = process.env.UNFURL !== '0';
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d !== '' ? '  → ' + d : ''}`); if (!c) bad++; return c; };
const exc = [];
const page = await launch({ width: W, height: 844, dpr: 2 });
page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0].slice(0, 200)); });
await page.send('Runtime.enable');
await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__byeotSkipDayAnim=true;` });
const J = async (js) => JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify(await (${js})); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true));
const shot = async (n) => { if (OUT) { await page.shot(`${OUT}/${W}_${n}.png`); console.log(`  사진 ${W}_${n}.png`); } };
await page.goto(`${BASE}/data/balance/homes.json`);
await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(saveText)}); localStorage.setItem('byeot.guideSeen','1'); ${UNF ? '' : "localStorage.setItem('byeot.unfurl','0');"} return 1; })()`, false);
await page.goto(`${BASE}/game.html`); await page.waitFor('window.__byeotBooted === true', 300000, 500); await page.waitFor('!!window.__rv', 240000, 500); await sleep(4000);
const mouse = (type, x, y, buttons) => page.send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', buttons, clickCount: 1 });
const tap = async (x, y, after = 700) => { await mouse('mouseMoved', x, y, 0); await mouse('mousePressed', x, y, 1); await sleep(70); await mouse('mouseReleased', x, y, 0); await sleep(after); };
const tapEl = async (sel, after) => { const q = await J(`(()=>{ const e=document.querySelector(${JSON.stringify(sel)}); if(!e) return null; e.scrollIntoView({ block: 'center' }); const r=e.getBoundingClientRect(); if(!(r.width>0&&r.height>0)) return null; return { x:r.left+r.width/2, y:r.top+r.height/2 }; })()`);
  if (!q || q.탈) return null; await tap(q.x, q.y, after); return q; };
const talk = async (max = 200) => { for (let i = 0; i < max; i++) { const t = await J(`document.getElementById('stage').classList.contains('talking')`); if (t !== true) return i;
  await page.eval(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`, false); await sleep(200); } return max; };
const pops = async () => { for (let k = 0; k < 5; k++) { const p = await J(`(()=>{ const ev=document.getElementById('evPanel'); if (ev && ev.classList.contains('on')) { const a=document.getElementById('evA'); if (a) a.click(); return 'evPanel'; }
  const p=document.querySelector('.pop.on'); if(!p) return null; const b=p.querySelector('.go,button.primary,button'); if(b) b.click(); return p.id; })()`); if (!p || p.탈) break; await sleep(500); await talk(); } };
await talk(); await sleep(800); await talk(); await pops();
const book0 = await J(`(()=>{ const S=window.__S(); return { day:S.day, cards:Object.keys(S.dogam||{}).filter(k=>k.startsWith('card_')), cuts:(S.cuttings||[]).map(c=>({ id:c.id, lg:c.leafGrade, slot:c.slotId })) }; })()`);
console.log(`■ UNFURL=${UNF ? 1 : 0} · W ${W} · ${JSON.stringify(book0)}`);
const lg0 = (await J(`(window.__dogamLog||[]).length`)) || 0;
const BN_JS = `(()=>{ const e=document.getElementById('event'); const bt=document.getElementById('eventDogam'); const b=bt ? bt.closest('b') : (e && e.querySelector('b'));
  const brk=(el)=>{ const out=[]; if(!el) return out; const tw=document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while((n=tw.nextNode())){ const t=n.textContent; let pt=null; for(let i=0;i<t.length;i++){ const r=document.createRange(); r.setStart(n,i); r.setEnd(n,i+1); const q=r.getClientRects()[0]; if(!q) continue; if(pt!=null && q.top>pt+4) out.push(t.slice(Math.max(0,i-3),i)+'|'+t.slice(i,i+3)); pt=q.top; } } return out; };
  const title = b ? [...b.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim() : '';
  const iEl = b && b.querySelector('i'), kp = b && b.querySelector('i .bKeep');
  const R = b && b.getBoundingClientRect(), Q = bt && bt.getBoundingClientRect();
  return { on: !!(e&&e.classList.contains('on')), txt: e ? (e.textContent||'').trim().slice(0,120) : '', dg: bt ? bt.textContent : null, img: !!(b && b.querySelector('img.bcard')),
    title, sub: iEl ? iEl.textContent : null, who: kp ? kp.textContent : null, whoBrk: brk(kp),
    btn: (R && Q) ? { bl: Math.round(R.left), br: Math.round(R.right), l: Math.round(Q.left), r: Math.round(Q.right), off: Math.round((Q.left+Q.right)/2 - (R.left+R.right)/2) } : null }; })()`;
const bnOk = (x) => !!(x && x.on && /^✨ \d+번째 잎 — (산반|하프문|풀문)$/.test(x.title) && /의 .+ 삽수$/.test(x.who || '') && /처음 보는 꼴입니다$/.test(x.sub || '')
  && x.img && /^📖 도감에 들었다 — .+ ›$/.test(x.dg || '') && x.btn && x.btn.l >= x.btn.bl && x.btn.r <= x.btn.br && Math.abs(x.btn.off) <= 2
  && (x.whoBrk || []).every(k => / \|/.test(k)));
let hit = null, more = [], d = 0, bannerAt = null;
for (; d < DAYS && !hit; d++) {
  await page.eval(`(()=>{ const b=document.getElementById('next'); if (b && !b.disabled) b.click(); return 1; })()`, false);
  await sleep(1800); await talk(); await pops(); await sleep(300);
  const L = (await J(`(window.__dogamLog||[]).slice(${lg0})`)) || [];
  more = (await J(`(()=>{ const S=window.__S(); return (S.cuttings||[]).map(c=>({ id:c.id, n:(c.leafGrade||[]).length })); })()`));
  hit = L.find(x => /^cutting/.test(x.how) || (x.how === 'leaf' && /^card_/.test(x.key) && !UNF)) || null;
  if (hit && !UNF) bannerAt = await J(BN_JS);
}
const S1 = await J(`(()=>{ const S=window.__S(); return { day:S.day, unfurl:(S.unfurl||[]).map(u=>({ potId:u.potId, leafNo:u.leafNo, card:u.card, title:u.title })), dogamLog:(window.__dogamLog||[]).slice(${lg0}), cuts:(S.cuttings||[]).map(c=>({ id:c.id, lg:c.leafGrade })) }; })()`);
console.log(`  ${d}일 걸음 · ${JSON.stringify(S1).slice(0, 700)}`);
if (!ok(!!hit, `삽수 새 꼴이 ${DAYS}일 안에 났다`, JSON.stringify(hit))) { ok(exc.length === 0, '예외 0', exc.join(' | ')); await page.close(); process.exit(1); }
const card = hit.key;
if (UNF) {
  const u = S1.unfurl.find(x => x.card === card);
  const cell0 = await J(`(()=>{ const S=window.__S(); return S.dogam && S.dogam[${JSON.stringify(card)}] || null; })()`);
  const mk = await J(`(()=>{ const m=[...document.querySelectorAll('#marks .mark')].find(x=>/^💠/.test(x.getAttribute('aria-label')||'')); if(!m) return null; const r=m.getBoundingClientRect(); return { ko:m.getAttribute('aria-label'), x:r.left+r.width/2, y:r.top+r.height/2, w:r.width }; })()`);
  ok(!!u && /^cut_/.test(u.potId) && !cell0 && mk && /^💠 .+의 .+ 삽수 · \d+번째 잎 펼치기$/.test(mk.ko), '㉠ 처음 본 꼴 → 칸은 아직 · 펼침 줄에 삽수 · 💠 «{모그루}의 {k}째 삽수 · n번째 잎 펼치기»', JSON.stringify({ u, cell0, mk }));
  await shot('cut_mark');
  const cam0 = await J(`(()=>{ const rv=window.__rv; try { return rv && rv.camState ? rv.camState() : null; } catch(e) { return null; } })()`);
  if (mk) await tap(mk.x, mk.y, 1200);
  const cell1 = await J(`(()=>{ const S=window.__S(); return S.dogam && S.dogam[${JSON.stringify(card)}] || null; })()`);
  const bn = await J(BN_JS);
  ok(cell1 && cell1.pot === u.potId && cell1.no === u.leafNo && /의 .+ 삽수$/.test(cell1.who || '') && bnOk(bn),
     '㉡ 💠 첫 누름 → 칸 참(삽수 id · n번째) · 배너 «✨ n번째 잎 — {등급}» / «{누구}»(띄어쓰기에서만 꺾임) / «처음 보는 꼴입니다» + 카드 + 📖 줄(배너 가운데 · 안 넘침)', JSON.stringify({ cell1, bn }));
  const dot = await J(`document.getElementById('meChip').getAttribute('data-dg')`);
  ok(dot === '📖 새 칸 1', '㉡ 칸이 차자마자 얼굴 점 «📖 새 칸 1»', JSON.stringify(dot));
  await shot('cut_banner');
  await tapEl('#eventDogam', 900);
  const dv = await J(`window.__byeotDogam()`);
  ok(dv.open && dv.tab === 'varie', '㉢ 📖 줄 → 무늬 쪽', JSON.stringify({ open: dv.open, tab: dv.tab }));
  await tapEl(`#dogamRows .dgCell[data-k="${card}"]`, 600);
  const say = (await J(`window.__byeotDogam()`)).say;
  ok(new RegExp(`의 .+ 삽수 · ${u.leafNo}번째[ \u00a0]잎 · Day[ \u00a0]${S1.day}`).test(say), '㉢ 칸 누르면 «{누구} · n번째 잎 · Day d»', say);
  { const brk = await J(`(()=>{ const box=document.querySelector('#dogamSay .dgPick'); if(!box) return null; const out=[]; const tw=document.createTreeWalker(box, NodeFilter.SHOW_TEXT); let n; while((n=tw.nextNode())){ const t=n.textContent; let prevTop=null; for(let i=0;i<t.length;i++){ const r=document.createRange(); r.setStart(n,i); r.setEnd(n,i+1); const q=r.getClientRects()[0]; if(!q) continue; if(prevTop!=null && q.top>prevTop+4) out.push(t.slice(Math.max(0,i-3),i)+'|'+t.slice(i,i+3)); prevTop=q.top; } } return out; })()`);
    const bad = (brk || []).filter(x => !/ \|/.test(x));
    ok(Array.isArray(brk) && bad.length === 0, '㉢ 칸 말은 띄어쓰기에서만 꺾임(«n번째 잎» · «Day n» 안 쪼갬)', JSON.stringify(brk)); }
  await shot('cut_dogam');
  void cam0;
} else {
  const cell = await J(`(()=>{ const S=window.__S(); return S.dogam && S.dogam[${JSON.stringify(card)}] || null; })()`);
  ok(cell && /^cut_/.test(cell.pot || '') && Number.isInteger(cell.no) && bnOk(bannerAt),
     '㉣ 펼치기 끔 → 잎 난 날 배너 바로(«✨ n번째 잎 — 등급» / «누구» / «처음 보는 꼴입니다» · 📖 줄 가운데) · 칸이 그날 참', JSON.stringify({ cell, bannerAt }));
  await shot('cut_off_banner');
}
ok(exc.length === 0, '예외 0', exc.join(' | '));
console.log(bad ? `⛔ ${bad}개 FAIL` : '✓ 다 통과');
await page.close(); process.exit(bad ? 1 : 0);
