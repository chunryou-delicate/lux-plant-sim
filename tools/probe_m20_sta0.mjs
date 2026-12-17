/* tools/probe_m20_sta0.mjs — m20(비판 10 B/b110 · 총괄 12-17 21:37 ①) 체력 0 손가락 (core · 고정 복사본에서만 · 세이브는 읽기만 · 진짜 마우스)
   판 SAVE(기본 보통 판 Day 25 아침 · 가방에 시루 1 · 시루 8 퀘 · 체력 left 0 으로 세운 것 runs/minor/staged_d25_sta0.json)
   ㉠ 체력 0 — 아래 상태 줄 «오늘은 여기까지 …» · 손가락은 가방 시루 놓기(«가방…» · 시루 칸)를 짚지 않는다
   ㉡ 사는 손가락(씨앗 주문 · 체력 안 듦 · D93 ⑤)은 그대로 서고 — 따라 누르면 — 손가락이 [다음 날] «오늘은 여기까지 — 하루를 넘기세요» · 화면 안
      줄은 하나 또는 둘(둘이면 «—» 뒤에서만 꺾임 · 낱말 안 꺾임 0) · 가는 길에 돌봄(몬스테라 물 · 말풍선) 손가락 0
   ㉢ [다음 날] 한 번 누름 먹음(날이 가거나 밥상 창)
   예외 0 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9479', OUT = process.env.OUT || null;
const W = Number(process.env.W || 390), H = Number(process.env.H || 844);
const SAVE = process.env.SAVE || 'C:/Users/pc/byeot-core-keep/runs/minor/staged_d25_sta0.json';
const SAY = '오늘은 여기까지 — 하루를 넘기세요';
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d !== '' ? '  → ' + d : ''}`); if (!c) bad++; return c; };
const exc = [];
const page = await launch({ width: W, height: H, dpr: 2 });
page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0]); });
await page.send('Runtime.enable');
const J = async (js) => JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify(await (${js})); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true));
const shot = async (n) => { if (OUT) { await page.shot(`${OUT}/${W}_${n}.png`); console.log(`  사진 ${W}_${n}.png`); } };
const mouse = (type, x, y, buttons) => page.send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', buttons, clickCount: 1 });
const tap = async (x, y, after = 900) => { await mouse('mouseMoved', x, y, 0); await mouse('mousePressed', x, y, 1); await sleep(70); await mouse('mouseReleased', x, y, 0); await sleep(after); };
const center = (sel) => J(`(()=>{ const e=document.querySelector(${JSON.stringify(sel)}); if(!e || !e.offsetParent) return null; const r=e.getBoundingClientRect(); return { x:r.left+r.width/2, y:r.top+r.height/2 }; })()`);
const boot = async () => { await page.waitFor('window.__byeotBooted === true', 300000, 500); await page.waitFor('!!window.__rv', 240000, 500); await sleep(3500); };
const quiet = async () => { for (let k = 0; k < 4; k++) {
  for (let i = 0; i < 80; i++) { const t = await J(`document.getElementById('stage').classList.contains('talking')`); if (t !== true) break; await J(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`); await sleep(350); }
  await J(`(()=>{ const e=document.getElementById('event'); if (e && e.classList.contains('on')) e.click(); const c=document.getElementById('coachClose'); if (c && c.offsetParent) c.click(); return 1; })()`); await sleep(700); } };
const finger = () => J(`(()=>{ const h=document.getElementById('hint'), t=document.querySelector('.hintTarget'), L=window.__hintLast||{}, sa=h && h.querySelector('.say');
  let lines=null, r=null, brk=[]; if (sa && h.classList.contains('on')) { const tn=sa.firstChild; if (tn && tn.nodeType===3) { let prev=null; for (let i=0;i<tn.length;i++) { const rg2=document.createRange(); rg2.setStart(tn,i); rg2.setEnd(tn,i+1); const q2=[...rg2.getClientRects()].find(q=>q.width>0); if (!q2) continue; const tp=Math.round(q2.top); if (prev!=null && tp>prev+2) brk.push(tn.data.slice(Math.max(0,i-2),i)+'|'+tn.data.slice(i,i+2)); prev=tp; } } const rg=document.createRange(); rg.selectNodeContents(sa); lines=new Set([...rg.getClientRects()].filter(q=>q.width>0).map(q=>Math.round(q.top))).size; const q=sa.getBoundingClientRect(); r=[Math.round(q.left),Math.round(q.right)]; }
  return { brk, on: !!(h && h.classList.contains('on')), id: L.id, say: sa ? sa.textContent : null, target: t ? (t.id || t.className) : null, lines, r, iw: innerWidth,
    sta: (document.getElementById('staText')||{}).textContent || null, left: window.__S().stamina.left, day: window.__S().day, pop: (document.querySelector('.pop.on')||{}).id || null }; })()`);
await page.goto(`${BASE}/data/balance/homes.json`);
await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(fs.readFileSync(SAVE, 'utf8'))}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
await page.goto(`${BASE}/game.html`); await boot(); await quiet(); await sleep(2500);
let f = null; for (let t = 0; t < 12; t++) { f = await finger(); if (f.on) break; await quiet(); await sleep(800); }
const bagish = f.on && (/가방/.test(f.say || '') || /cropThumb|tabBag|openBag/.test(String(f.id)));
ok(f.left === 0 && /오늘은 여기까지/.test(f.sta || '') && !bagish, '㉠ 체력 0 — 상태 줄 «오늘은 여기까지» · 손가락이 가방 놓기를 안 짚음', JSON.stringify(f));
const path = [];
for (let k = 0; k < 6 && f.on && f.id !== 'next' && !bagish; k++) {
  path.push(`${f.id}:${f.say}`);
  if (!/resow|buyGo|navShop|tabShop|shopRow|data-buy|ghost/.test(String(f.id) + ' ' + String(f.target))) break;   /* 사는 손가락만 따라 누른다 */
  const c = await J(`(()=>{ const e=document.querySelector('.hintTarget'); if(!e) return null; const r=e.getBoundingClientRect(); return { x:r.left+r.width/2, y:r.top+r.height/2 }; })()`);
  if (!c) break; await tap(c.x, c.y, 1500); await quiet(); await sleep(1500); f = await finger();
}
console.log('  따라 누른 사는 손가락: ' + (path.join(' → ') || '없음'));
const careHit = path.filter(x => /waterPot|mark|harvest|water/.test(x));
ok(f.on && f.id === 'next' && (f.say || '').replace(/\u00a0/g, ' ') === SAY && (f.lines === 1 || (f.lines === 2 && f.brk.length === 1 && /— ?\|/.test(f.brk[0]))) && f.r && f.r[0] >= 0 && f.r[1] <= f.iw && careHit.length === 0,
   `㉡ 손가락 [다음 날] «${SAY}» · 한 줄(둘이면 «—» 뒤) · 화면 안 · 돌봄 손가락 0`, JSON.stringify({ id: f.id, say: f.say, lines: f.lines, brk: f.brk, r: f.r, careHit }));
await shot('sta0');
const n = await center('#next'); const d0 = f.day; if (n) await tap(n.x, n.y, 2500);
const f2 = await finger();
ok(f2.day !== d0 || !!f2.pop, '㉢ [다음 날] 한 번 누름 먹음(날이 가거나 밥상 창)', JSON.stringify({ d0, day: f2.day, pop: f2.pop }));
ok(exc.length === 0, '예외 0', JSON.stringify(exc.slice(0, 3)));
console.log(bad ? `⛔ ${bad}개 FAIL` : '✓ 다 통과');
await page.close(); process.exit(bad ? 1 : 0);
