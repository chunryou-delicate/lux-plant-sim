/* tools/probe_guide_m6.mjs — 비판 10 m6(총괄 12-16) 도움말(?) 안내판이 좁은 화면에서 서나(core · 고정 복사본만 · 세이브 읽기만)
   판: SAVE(기본 humanQ_g_d11 · 할 일 띠가 선 판) · W(기본 390) × 844 · [?](#guideOpen)를 코드로 연다
   ㉮ 여러 줄 말풍선(가운데 다섯 줄)의 줄마다 네 모서리가 말풍선 둥근 바탕 안(첫 글자 «방» · «어»가 밖으로 안 나감 · B b76)
   ㉯ 제목 · 부제가 할 일 띠(#questChip)와 겹치면 그 밑에 안 비치는 바탕(알파 ≥ .85)이 있다(A help1 · B b80)
   ㉰ 말풍선 위를 테두리(.ghole) 선이 지나가지 않는다 — 겹치는 테두리는 말풍선보다 아래 층(날짜 · 돈 윗부분 잘림 · B b76)
   ㉱ «나» 줄 글 = «나 — 상태 · 일기 · 의견 보내기»(plan §3 (나) 7e2e6ced)
   ㉲ 말풍선이 다 화면 안 · 서로 안 겹침
   예외 0 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9451', OUT = process.env.OUT || null;
const SAVE = process.env.SAVE || 'C:/Users/pc/byeot-core-keep/runs/f2r1/c6d/humanQ_g_d11.json';
const W = Number(process.env.W || 390);
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d ? '  → ' + d : ''}`); if (!c) bad++; return c; };
const exc = [];
const page = await launch({ width: W, height: 844, dpr: 2 });
page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0].slice(0, 200)); });
await page.send('Runtime.enable');
await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__byeotSkipDayAnim=true;` });
const J = async (js) => JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify(await (${js})); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true, 120000));
await page.goto(`${BASE}/data/balance/homes.json`);
await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(fs.readFileSync(SAVE, 'utf8'))}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
await page.goto(`${BASE}/game.html`); await page.waitFor('window.__byeotBooted === true', 300000, 500); await page.waitFor('!!window.__rv', 240000, 500); await sleep(4000);
const talk = async (max = 160) => { for (let i = 0; i < max; i++) { const t = await J(`document.getElementById('stage').classList.contains('talking')`); if (t !== true) return i;
  await page.eval(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`, false); await sleep(200); } return max; };
await talk(); await sleep(1200); await talk();
for (let k = 0; k < 4; k++) { const p = await J(`(()=>{ const p=document.querySelector('.pop.on'); if(!p) return null; const b=p.querySelector('.go,button.primary,button'); if(b) b.click(); return p.id; })()`); if (!p) break; await sleep(700); await talk(); }
await sleep(1500);
await page.eval(`(()=>{ const b=document.getElementById('guideOpen'); if(b) b.click(); return 1; })()`, false);
await sleep(1200);
const R = await J(`(()=>{
  const gv = document.getElementById('guide'); if (!gv || !gv.classList.contains('on')) return { 탈: '도움말 안 열림' };
  const box = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const zi = e => { const z = getComputedStyle(e).zIndex; return z === 'auto' ? 0 : Number(z); };
  const alphaOf = c => { const m = /rgba?\\(([^)]+)\\)/.exec(c || ''); if (!m) return 0; const v = m[1].split(',').map(Number); return v.length > 3 ? v[3] : 1; };
  const tips = [...gv.querySelectorAll('.gtip')], holes = [...gv.querySelectorAll('.ghole')];
  /* ㉮ 줄 모서리가 둥근 바탕 안인가 */
  const inRR = (x, y, b, R) => { R = Math.min(R, b.w / 2, b.h / 2);
    const cx = x < b.l + R ? b.l + R : x > b.r - R ? b.r - R : x, cy = y < b.t + R ? b.t + R : y > b.b - R ? b.b - R : y;
    return Math.hypot(x - cx, y - cy) <= R + 0.5; };
  const outLines = [];
  for (const t of tips) { const b = box(t), R = parseFloat(getComputedStyle(t).borderTopLeftRadius) || 0;
    const rg = document.createRange(); rg.selectNodeContents(t);
    for (const q of [...rg.getClientRects()].filter(q => q.width > 1)) {
      const cs = [[q.left + 1, q.top + 2], [q.left + 1, q.bottom - 2], [q.right - 1, q.top + 2], [q.right - 1, q.bottom - 2]];
      if (!cs.every(([x, y]) => inRR(x, y, b, R))) outLines.push({ tip: (t.innerText || '').slice(0, 12), line: Math.round(q.top - b.t), l: Math.round(q.left - b.l), R: Math.round(R) }); } }
  /* ㉯ 제목 · 부제와 할 일 띠 */
  const q = [document.getElementById('questChip'), document.getElementById('quest')].find(e => e && e.getBoundingClientRect().width > 0); const qb = q ? box(q) : null;   /* 할 일 띠 = #questChip(오른쪽 위) · 옛 #quest */
  const heads = ['gtitle', 'gsub'].map(c => gv.querySelector('.' + c)).filter(Boolean).map(e => {
    const b = box(e); let a = 0, n = e; while (n && n !== gv) { a = Math.max(a, alphaOf(getComputedStyle(n).backgroundColor)); n = n.parentElement; }
    const hit = qb && b.l < qb.r && qb.l < b.r && b.t < qb.b && qb.t < b.b;
    return { c: e.className, hit: !!hit, back: Math.round(a * 100) / 100, box: [Math.round(b.l), Math.round(b.t), Math.round(b.r), Math.round(b.b)] }; });
  /* ㉰ 테두리 선이 말풍선 위를 지나가나(테두리가 말풍선보다 위 층일 때만) */
  const crossed = [];
  for (const t of tips) { const tb = box(t);
    for (const h of holes) { const hb = box(h);
      const ov = hb.l < tb.r && tb.l < hb.r && hb.t < tb.b && tb.t < hb.b; if (!ov) continue;
      const edgeIn = (hb.t > tb.t && hb.t < tb.b) || (hb.b > tb.t && hb.b < tb.b) || (hb.l > tb.l && hb.l < tb.r) || (hb.r > tb.l && hb.r < tb.r);
      if (!edgeIn) continue;
      const above = zi(h) > zi(t) || (zi(h) === zi(t) && !!(t.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_FOLLOWING));
      if (above) crossed.push({ tip: (t.innerText || '').slice(0, 12), hole: [Math.round(hb.l), Math.round(hb.t), Math.round(hb.w), Math.round(hb.h)] }); } }
  /* ㉲ 화면 밖 · 서로 겹침 */
  const tb = tips.map(t => ({ s: (t.innerText || '').replace(/\\s+/g, ' ').slice(0, 14), b: box(t) }));
  const off = tb.filter(x => x.b.l < 0 || x.b.t < 0 || x.b.r > innerWidth || x.b.b > innerHeight).map(x => x.s);
  const over = []; for (let i = 0; i < tb.length; i++) for (let j = i + 1; j < tb.length; j++) { const a = tb[i].b, c = tb[j].b; if (a.l < c.r - 1 && c.l < a.r - 1 && a.t < c.b - 1 && c.t < a.b - 1) over.push([tb[i].s, tb[j].s]); }
  const me = tips.map(t => (t.innerText || '').trim()).find(s => /^나 — /.test(s)) || null;
  return { tips: tips.length, holes: holes.length, outLines, heads, quest: qb ? [Math.round(qb.l), Math.round(qb.t), Math.round(qb.r), Math.round(qb.b)] : null, crossed, off, over, me };
})()`);
console.log(`판 ${W}×844 · 말풍선 ${R.tips} · 테두리 ${R.holes} · 할 일 띠 ${JSON.stringify(R.quest)}`);
if (OUT) await page.shot(`${OUT}/${W}_guide.png`);
ok(!R.탈 && R.outLines.length === 0, `㉮ 말풍선 줄마다 네 모서리가 둥근 바탕 안(${W})`, JSON.stringify(R.탈 || R.outLines.slice(0, 6)));
ok(!R.탈 && R.heads.length === 2 && R.heads.every(h => !h.hit || h.back >= 0.85), `㉯ 제목 · 부제가 할 일 띠와 겹치면 안 비치는 바탕이 있다(${W})`, JSON.stringify(R.heads));
ok(!R.탈 && R.crossed.length === 0, `㉰ 말풍선 위를 테두리 선이 안 지나간다(${W})`, JSON.stringify((R.crossed || []).slice(0, 6)));
ok(!R.탈 && R.me === '나 — 상태 · 일기 · 의견 보내기', `㉱ «나» 줄 글(plan §3 (나))`, JSON.stringify(R.me));
ok(!R.탈 && R.off.length === 0 && R.over.length === 0, `㉲ 말풍선이 다 화면 안 · 서로 안 겹침(${W})`, JSON.stringify({ off: R.off, over: R.over }));
ok(exc.length === 0, `처리 안 된 예외 0(${exc.length})`, exc.slice(0, 3).join(' / '));
try { await page.close(); } catch (e) { void e; }
console.log(`probe_guide_m6: ${bad ? '빨강 ' + bad : '다 통과'}`);
process.exit(bad ? 1 : 0);
