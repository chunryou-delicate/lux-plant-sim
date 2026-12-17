/* tools/probe_m13_dbtns.mjs — m13(비판 10 A/name2 · B/b149 · 총괄 12-17 21:37 ②) 몬스테라 자세히 창 단추 셋 (core · 고정 복사본에서만 · 세이브는 읽기만)
   MODE=closed  판 SAVE(기본 보통 판 Day 14 · 몬스테라 잎 1 · 내놓기 막힘) —
                ㉠ 가운데 단추 «📮 중고에 내놓기» · 회색(못 누름) · 단추 셋 다 두 줄 안
                ㉡ 단추 아래 한 줄(#dNote) «아직 내놓을 수 없습니다 — 내놓기는 잎 3장부터 · 지금 잎 N장» · 두 줄 안 · 낱말 안 꺾임 0
   MODE=open    판 SAVE(기본 critic8 ready_d445 · 내놓기 열림) — ㉢ 단추 셋 다 세 줄 안 · #dNote 비어 숨음(예전 그대로)
   예외 0 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9479', OUT = process.env.OUT || null;
const MODE = process.env.MODE || 'closed', W = Number(process.env.W || 390), H = Number(process.env.H || 844);
const SAVE = process.env.SAVE || (MODE === 'open' ? 'C:/Users/pc/byeot-core-keep/critic8/ready_d445.json' : 'C:/Users/pc/byeot-core-keep/runs/pace/normal_d14_390.json');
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
const MEASURE = `(()=>{ const lineInfo=(el)=>{ const out={ lines:0, brk:[] }; const w=document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let prev=null, n, tops=new Set(); let pc='';
    while ((n=w.nextNode())) { for (let i=0;i<n.length;i++) { const rg=document.createRange(); rg.setStart(n,i); rg.setEnd(n,i+1); const q=[...rg.getClientRects()].find(q=>q.width>0); if(!q) { pc=n.data[i]; continue; } const tp=Math.round(q.top); tops.add(tp);
      if (prev!=null && tp>prev+2) out.brk.push(pc+'|'+n.data[i]); prev=tp; pc=n.data[i]; } } out.lines=tops.size; return out; };
  const bs=[...document.querySelectorAll('#dBtns button')].map(b=>{ const r=b.getBoundingClientRect(); const li=lineInfo(b); return { t:b.textContent, off:b.disabled, lines:li.lines, brk:li.brk, h:Math.round(r.height), b:Math.round(r.bottom) }; });
  const nt=document.getElementById('dNote'); const li=nt.textContent ? lineInfo(nt) : { lines:0, brk:[] }; const nr=nt.getBoundingClientRect();
  return { open: document.getElementById('detail').classList.contains('on'), title: document.getElementById('dTitle').textContent, bs, note: nt.textContent, noteLines: li.lines, noteBrk: li.brk, noteShown: !!nt.offsetParent && nr.height > 0, ih: innerHeight }; })()`;
await page.goto(`${BASE}/data/balance/homes.json`);
await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(fs.readFileSync(SAVE, 'utf8'))}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
await page.goto(`${BASE}/game.html`); await boot(); await quiet(); await sleep(1500);
await J(`window.__detailOpen('monstera')`); await sleep(1200);
await J(`(()=>{ const b=document.getElementById('dBtns'); if (b) b.scrollIntoView({ block:'end' }); return 1; })()`); await sleep(500);
const m = await J(MEASURE);
console.log('  잰 것 ' + JSON.stringify(m));
const midOk = (b) => b && !b.brk.some(x => !/[ ·—)]\|| \||\|\(/.test(x));   /* 띄어쓰기 · 가운뎃점 · 줄표 · 괄호에서만 꺾임 */
if (MODE === 'closed') {
  const mid = m.bs[1];
  ok(m.open && m.bs.length === 3 && mid && mid.t === '📮 중고에 내놓기' && mid.off === true && m.bs.every(b => b.lines <= 2), '㉠ 가운데 «📮 중고에 내놓기» 회색 · 단추 셋 다 두 줄 안', JSON.stringify(m.bs.map(b => [b.t, b.off, b.lines, b.h])));
  ok(/^아직 내놓을 수 없습니다 — 내놓기는 /.test(m.note) && m.noteShown && m.noteLines >= 1 && m.noteLines <= 2 && m.noteBrk.every(x => /[ ·—]\|| \|/.test(x)), '㉡ 단추 아래 한 줄 #dNote 까닭 · 두 줄 안 · 낱말 안 꺾임 0', JSON.stringify({ note: m.note, lines: m.noteLines, brk: m.noteBrk }));
} else {
  ok(m.open && m.bs.length === 3 && m.bs.every(b => b.lines <= 3) && m.bs.every(midOk) && !m.noteShown, '㉢ 내놓기 열린 판 — 단추 셋 다 세 줄 안 · 낱말 안 꺾임 0 · #dNote 숨음', JSON.stringify({ bs: m.bs.map(b => [b.t, b.lines, b.brk]), note: m.note }));
}
await shot(MODE);
ok(exc.length === 0, '예외 0', JSON.stringify(exc.slice(0, 3)));
console.log(bad ? `⛔ ${bad}개 FAIL` : '✓ 다 통과');
await page.close(); process.exit(bad ? 1 : 0);
