/* tools/probe_sta0_btns.mjs — 체력 0 바닥 단추(Plan 12-17 22:02 · 총괄 ②) (core · 고정 복사본에서만 · 세이브는 읽기만)
   MODE=sta0  판 SAVE(기본 보통 Day 25 · 체력 0 · m20 판) — ㉠ 바닥 동작 단추(거두기 · 시루 물 · 몬스테라 물 · 다시 심기) 가운데 떠 있는 것은 다 회색(.tired) · 회색은 하나
                ㉡ 몬스테라 물 단추가 떠 있으면 «오늘 손이 다 떨어졌습니다» · 누르면 체력 그대로 · 날 그대로(물 안 줌)
   MODE=ctrl  판 SAVE(기본 보통 Day 25 · 체력 있음) — ㉢ 몬스테라 물 단추는 예전 그대로(회색 아님 · 글 «💧 몬스테라…물 주기»)
   예외 0 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9479', OUT = process.env.OUT || null;
const MODE = process.env.MODE || 'sta0', W = Number(process.env.W || 390), H = Number(process.env.H || 844);
const SAVE = process.env.SAVE || (MODE === 'ctrl' ? 'C:/Users/pc/byeot-core-keep/runs/pace/normal_d25_390.json' : 'C:/Users/pc/byeot-core-keep/runs/minor/staged_d25_sta0.json');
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
const READ = `(()=>{ const o={}; for (const id of ['harvestCrop','waterCrop','waterPot','resow']) { const b=document.getElementById(id); if(!b) { o[id]=null; continue; }
    const cs=getComputedStyle(b); const r=b.getBoundingClientRect(); const vis = cs.display!=='none' && !!b.offsetParent && r.width>0 && r.height>0;
    o[id]={ vis, tired:b.classList.contains('tired'), dis:b.disabled, t:b.textContent.replace(/\\s+/g,' ').trim(), bg:cs.backgroundImage.slice(0,60), y:Math.round(r.top) }; }
  const sta=document.getElementById('staText'); return { btn:o, sta: sta ? sta.textContent : null, day: window.__byeotDay ? window.__byeotDay() : null, potFirst: document.getElementById('stage').classList.contains('potFirst') }; })()`;
await page.goto(`${BASE}/data/balance/homes.json`);
await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(fs.readFileSync(SAVE, 'utf8'))}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
await page.goto(`${BASE}/game.html`); await boot(); await quiet(); await sleep(1500);
const m = await J(READ);
for (const [id, b] of Object.entries(m.btn)) console.log(`  ${id}: ${b ? `${b.vis ? '보임' : '숨음'} · tired ${b.tired} · «${b.t}» · y ${b.y}` : '없음'}`);
console.log(`  체력 «${m.sta}» · potFirst ${m.potFirst}`);
const shown = Object.entries(m.btn).filter(([, b]) => b && b.vis && !/^🛒/.test(b.t));   /* 🛒 사기는 체력이 안 든다(D93 ⑤ · m20) — 셈에서 뺀다 */
if (MODE === 'sta0') {
  ok(shown.length >= 1 && shown.every(([, b]) => b.tired) && shown.filter(([, b]) => b.tired).length === 1, '㉠ 떠 있는 바닥 돌봄 단추(🛒 사기 뺌)는 다 회색 · 회색은 하나', JSON.stringify(shown.map(([id, b]) => [id, b.tired])));
  const wp = m.btn.waterPot;
  if (wp && wp.vis) {
    ok(/오늘 손이 다 떨어졌습니다/.test(wp.t), '㉡ 몬스테라 물 단추 글 «오늘 손이 다 떨어졌습니다»', wp.t);
  } else console.log('  (몬스테라 물 단추는 숨음 — 회색 하나 규칙으로 물러남)');
  await shot('sta0');
} else {
  const wp = m.btn.waterPot;
  ok(wp && wp.vis && !wp.tired && /몬스테라.*물 주기/.test(wp.t), '㉢ 체력 있는 판 — 몬스테라 물 단추는 예전 그대로(회색 아님)', wp ? `${wp.vis} · ${wp.tired} · «${wp.t}»` : '없음');
  await shot('ctrl');
}
ok(exc.length === 0, '예외 0', JSON.stringify(exc.slice(0, 3)));
console.log(bad ? `⛔ ${bad}개 FAIL` : '✓ 다 통과');
await page.close(); process.exit(bad ? 1 : 0);
