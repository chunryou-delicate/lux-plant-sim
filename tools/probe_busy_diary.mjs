/* tools/probe_busy_diary.mjs — m14 바쁜 날 일기 줄이 일기 창에 서나(plan-critic10-text §2) (core · 고정 복사본에서만 · 세이브는 읽기만)
   판 SAVE(기본 보통 Day 14) · 어제 · 그제 몫으로 바쁜 줄 셋을 일기에 얹고(판 손질 — 글 · 꺾임만 잰다 · 셈은 test_diary ㉴) [나] → [📔 일기]
   ㉠ 세 줄 글이 diaryTextOf 그대로 창에 선다 · 낱말 안에서 안 꺾인다(«{n}개» 덩이 · «씨앗을» 등)
   예외 0 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9479', OUT = process.env.OUT || null;
const W = Number(process.env.W || 390), H = Number(process.env.H || 844);
const SAVE = process.env.SAVE || 'C:/Users/pc/byeot-core-keep/runs/pace/normal_d14_390.json';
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
await page.goto(`${BASE}/data/balance/homes.json`);
await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(fs.readFileSync(SAVE, 'utf8'))}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
await page.goto(`${BASE}/game.html`); await boot(); await quiet(); await sleep(1000);
const ADD = [{ k: 'busy:place_sow', a: { p: '시루', n: 3 } }, { k: 'busy:place', a: { p: '시루', n: 12 } }, { k: 'busy:sow', a: { p: '무순 판', n: 3 } }];
const want = await J(`(()=>{ const S=window.__S(); const d=S.day; const add=${JSON.stringify(ADD)}; add.forEach((e,i)=>S.diary.push({ d: d-1-(i>1?1:0), k: e.k, a: e.a })); S.diary.sort((x,y)=>x.d-y.d); return window.__byeotDiary().log.filter(e=>e.k.startsWith('busy:')).map(e=>e.t); })()`);
console.log('  얹은 줄 ' + JSON.stringify(want));
await J(`(()=>{ window.__detailOpen('me'); return 1; })()`); await sleep(900);
await J(`(()=>{ const b=[...document.querySelectorAll('#dBtns0 button, #dBtns button')].find(x=>/일기/.test(x.textContent)); if (b) b.click(); return !!b; })()`); await sleep(900);
const rows = await J(`(()=>{ return [...document.querySelectorAll('#diaryRows p')].map(p=>{ const tn=[...p.childNodes].filter(n=>n.nodeType===3).map(n=>n.data).join(''); const lh=parseFloat(getComputedStyle(p).lineHeight)||16; const r=p.getBoundingClientRect();
  const brk=[]; for (const n of p.childNodes) { if (n.nodeType!==3) continue; let prev=null; for (let i=0;i<n.length;i++) { const g=document.createRange(); g.setStart(n,i); g.setEnd(n,i+1); const q=[...g.getClientRects()].find(q=>q.width>0); if(!q) continue; const tp=Math.round(q.top); if (prev!=null && tp>prev+2) brk.push(n.data.slice(Math.max(0,i-3),i)+'|'+n.data.slice(i,i+3)); prev=tp; } }
  return { t: p.textContent.trim(), lines: Math.round(r.height/lh), brk }; }); })()`);
const mine = rows.filter(r => want.some(w => r.t.includes(w)));
console.log('  창 줄 ' + JSON.stringify(mine));
ok(want.length === 3 && want.every(w => rows.some(r => r.t.includes(w))), '㉠ 바쁜 줄 셋이 창에 선다', JSON.stringify(want));
ok(mine.every(r => r.brk.every(b => / \|/.test(b) || /\| /.test(b))), '㉠ 낱말 안에서 안 꺾인다', JSON.stringify(mine.map(r => r.brk)));
await shot('diary_busy');
ok(exc.length === 0, '예외 0', JSON.stringify(exc.slice(0, 3)));
console.log(bad ? `⛔ ${bad}개 FAIL` : '✓ 다 통과');
await page.close(); process.exit(bad ? 1 : 0);
