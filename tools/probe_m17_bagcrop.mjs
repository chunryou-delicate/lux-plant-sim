/* tools/probe_m17_bagcrop.mjs — m17(비판 10 B/b67 · b144 · 총괄 12-17 21:37 ③) 가방 거둔 채소 칸 이름 · 무게 배지 (core · 고정 복사본에서만 · 세이브는 읽기만)
   판 SAVE(기본 보통 Day 25 · 거둔 채소 있음) — [가방]을 열고 거둔 채소 칸마다
   ㉠ 이름(.nm) 글자 상자와 무게 배지(.gram) 상자가 안 겹친다 · 이름이 한 줄
   ㉡ 배지는 칸 오른쪽 아래(칸 오른쪽 · 아래 끝에서 6px 안) · 칸 안
   예외 0 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9479', OUT = process.env.OUT || null;
const W = Number(process.env.W || 390), H = Number(process.env.H || 844);
const SAVE = process.env.SAVE || 'C:/Users/pc/byeot-core-keep/runs/pace/normal_d25_390.json';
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
await page.goto(`${BASE}/game.html`); await boot(); await quiet(); await sleep(1200);
await J(`(()=>{ document.getElementById('openBag').click(); return 1; })()`); await sleep(1500);
await J(`(()=>{ const c=document.querySelector('#bagGrid .bagslot.crop'); if (c) c.scrollIntoView({ block:'center' }); return !!c; })()`); await sleep(900);
const m = await J(`(()=>{ const ov=(a,b)=>a.right>b.left+0.5 && a.left<b.right-0.5 && a.bottom>b.top+0.5 && a.top<b.bottom-0.5;
  return [...document.querySelectorAll('#bagGrid .bagslot.crop')].map(c=>{ const nm=c.querySelector('.nm'), g=c.querySelector('.gram'); const cr=c.getBoundingClientRect();
    const rg=document.createRange(); rg.selectNodeContents(nm); const tr=[...rg.getClientRects()].filter(q=>q.width>0); const gr=g.getBoundingClientRect();
    const tops=new Set(tr.map(q=>Math.round(q.top)));
    return { nm:nm.textContent, g:g.textContent, lines:tops.size, hit:tr.some(q=>ov(q,gr)), gRight:+(cr.right-gr.right).toFixed(1), gBottom:+(cr.bottom-gr.bottom).toFixed(1), inCell: gr.left>=cr.left && gr.right<=cr.right && gr.top>=cr.top && gr.bottom<=cr.bottom,
      nmBottom:+Math.max(...tr.map(q=>q.bottom)).toFixed(1), gTop:+gr.top.toFixed(1), cellH:+cr.height.toFixed(1) }; }); })()`);
console.log('  칸 ' + JSON.stringify(m));
ok(Array.isArray(m) && m.length >= 1, '거둔 채소 칸이 있다', Array.isArray(m) ? m.length : JSON.stringify(m));
if (Array.isArray(m) && m.length) {
  ok(m.every(c => !c.hit && c.lines === 1), '㉠ 이름 글자와 무게 배지가 안 겹친다 · 이름 한 줄', JSON.stringify(m.map(c => [c.nm, c.g, c.hit, c.lines])));
  ok(m.every(c => c.inCell && c.gRight <= 6 && c.gBottom <= 6), '㉡ 배지는 칸 오른쪽 아래(6px 안) · 칸 안', JSON.stringify(m.map(c => [c.gRight, c.gBottom, c.inCell])));
}
await shot('bag');
ok(exc.length === 0, '예외 0', JSON.stringify(exc.slice(0, 3)));
console.log(bad ? `⛔ ${bad}개 FAIL` : '✓ 다 통과');
await page.close(); process.exit(bad ? 1 : 0);
