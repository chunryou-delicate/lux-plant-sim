/* tools/probe_fence_slow.mjs — 비판 9 MAJOR ② 울타리 «천천히 누르면 안 풀림» 진단(core 12-15 · 총괄 17:58 · 고정 복사본만 · 390 · 사람 손)
   판: 반지하 Day 0(8b2c_banjiha · 덮개가 선 첫 판 · 세이브 읽기만)
   손: 덮개 밖 [나](#meChip)를 진짜 마우스로 세 번 — S 2.2초 간격 · F 0.25초 간격(판을 새로 띄워 따로)
   잼: 누름마다 창(.pop.on)이 열렸나 · 누름 사이 hintAt 부름(window.__hintLast setter 로 다 적음 · 부른 자리 · 짚는 것 · 말)
   ㉮ S 세 번째 안에 열린다(총괄 «2초 간격 세 번째에 풀림») · ㉯ F 세 번째 안에 열린다(지금도 됨 · 견줌)
   ㉰ (TAPS ≥ 4) 열린 뒤 0.5초 안 같은 자리 다시 누름에도 창이 열린 채(A4 ① · 2초 간격은 «닫기»로 읽는다 — 참고로만 적음)
   ㉱ (덮개 있는 판) 막힌 첫 누름 «여기 먼저 · 두 번 더 누르면 눌립니다»(12-16 plan §3 (다) · 전 «풀립니다») → 둘째 «한 번 더 …» → 셋째에 열리고 줄이 걷힘 · 줄은 한 줄(A4 ② · plan 19cd94c4 §6 ㉮ ㉰)
   W=360 이면 360 폭(옆 말풍선이면 좁은 글)
   예외 0 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9451', OUT = process.env.OUT || null;
const SAVE = process.env.SAVE || 'C:/Users/pc/byeot-core-keep/runs/f2r1/old/8b2c_banjiha.json';
const GAP_S = Number(process.env.GAP_S || 2200), GAP_F = Number(process.env.GAP_F || 250);
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d ? '  → ' + d : ''}`); if (!c) bad++; return c; };
const exc = [];
let page = null;
const J = async (js) => JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify(await (${js})); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true, 120000));
const raw = fs.readFileSync(SAVE, 'utf8');
const boot = async (tag) => {
  if (page) { try { await page.close(); } catch (e) { void e; } }
  page = await launch({ width: Number(process.env.W || 390), height: 844, dpr: 2 });
  page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0].slice(0, 200)); });
  await page.send('Runtime.enable');
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__byeotSkipDayAnim=true;` });
  console.log(`  · boot ${tag} ${new Date().toTimeString().slice(0, 8)}`);
  await page.goto(`${BASE}/data/balance/homes.json`);
  await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(raw)}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
  await page.goto(`${BASE}/game.html`); await page.waitFor('window.__byeotBooted === true', 300000, 500); await page.waitFor('!!window.__rv', 240000, 500); await sleep(4000);
};
const talk = async (max = 160) => { for (let i = 0; i < max; i++) { const t = await J(`document.getElementById('stage').classList.contains('talking')`); if (t !== true) return i;
  await page.eval(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`, false); await sleep(200); } return max; };
const mev = (type, x, y, buttons) => page.send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', buttons, clickCount: 1 });
const tapAt = async (x, y) => { await mev('mouseMoved', x, y, 0); await mev('mousePressed', x, y, 1); await sleep(60); await mev('mouseReleased', x, y, 0); };
const HOOK = `(()=>{ if (window.__hintLog) return 1; window.__hintLog = []; let v0 = window.__hintLast;
  Object.defineProperty(window, '__hintLast', { configurable: true, get(){ return v0; }, set(v){ v0 = v; window.__hintLog.push({ t: Math.round(performance.now()), id: v && v.id, say: v && v.say, at: v && v.자리 }); } });
  window.__downLog = []; document.addEventListener('pointerdown', e => { if (e.isTrusted) window.__downLog.push({ t: Math.round(performance.now()), tgt: (e.target && (e.target.id || e.target.className || e.target.tagName)) || null }); }, false);
  return 1; })()`;
const STATE = `(()=>{ const d=document.getElementById('hintDim'), h=document.getElementById('hint'), pop=document.querySelector('.pop.on, #detail.on'), m=document.getElementById('meChip').getBoundingClientRect();
  return { dim: !!(d && d.classList.contains('on')), hole: d ? d.dataset.hole || null : null, hint: h ? (h.innerText||'').replace(/\\s+/g,' ').trim().slice(0,50) : null, hintOn: !!(h && h.classList.contains('on')),
    say: (h && h.querySelector('.say')) ? h.querySelector('.say').textContent : null, side: !!(h && h.classList.contains('side')),
    sayLines: (()=>{ const s=h&&h.querySelector('.say'); if(!s||!s.firstChild) return 0; const r=document.createRange(); r.selectNodeContents(s); return new Set([...r.getClientRects()].filter(q=>q.width>1).map(q=>Math.round(q.top))).size; })(),
    last: window.__hintLast ? { id: window.__hintLast.id, say: window.__hintLast.say } : null, pop: pop ? pop.id : null, me: { x: m.left + m.width/2, y: m.top + m.height/2, w: m.width }, day: (window.__S && window.__S().day) }; })()`;
const closePop = async () => { for (let i = 0; i < 6; i++) { const r = await J(`(()=>{ const p=document.querySelector('.pop.on, #detail.on'); if(!p) return 'none'; const x=p.querySelector('.close,[data-close],button.ghost,button.no,button.cancel,button'); if(x){ x.click(); return p.id; } return 'stuck:'+p.id; })()`); if (r === 'none' || /^stuck/.test(r)) return r; await sleep(400); } return 'many'; };
const run = async (tag, gap) => {
  await boot(tag); await talk(); await sleep(1500); await talk();
  await J(HOOK);
  const s0 = await J(STATE);
  console.log(`  [${tag}] 앞`, JSON.stringify(s0));
  if (!s0.dim && !process.env.NODIM) return { tag, s0, opened: null, why: '덮개 없음' };   /* NODIM=1 — 덮개 없는 판(세팅 끝 뒤)도 잰다(되뒤집힘 ㉰) */
  await J(`(()=>{ window.__hintLog.length = 0; window.__downLog.length = 0; return 1; })()`);
  const taps = []; let opened = null;
  const N = Number(process.env.TAPS || 3);
  for (let i = 1; i <= N; i++) {
    const s = i === 1 ? s0 : (await J(STATE));   /* [나] 자리는 판 내내 같다 — 빠른 누름(F)에 재는 손이 끼지 않게 첫 값을 쓴다 */
    const t0 = await J(`Math.round(performance.now())`);
    await tapAt(s.me.x, s.me.y); await sleep(Math.min(350, gap));
    const a = await J(STATE);
    taps.push({ i, t0, pop: a.pop, last: a.last, hint: a.hint, say: a.say, side: a.side, lines: a.sayLines, hintOn: a.hintOn });
    if (a.pop && !opened) opened = i;
    if (N === 3 && a.pop) break;
    if (i < N) await sleep(Math.max(0, gap - 410));
  }
  const log = await J(`window.__hintLog.slice()`), downs = await J(`window.__downLog.slice()`);
  console.log(`  [${tag}] 누름`, JSON.stringify(taps));
  console.log(`  [${tag}] 밑까지 간 누름(울타리를 지난 것)`, JSON.stringify(downs));
  /* hintAt 부름 — 짚는 것(id · say)이 바뀐 곳만 · 부른 자리 */
  const ch = []; let prev = null;
  for (const e of log) { const k = `${e.id}|${e.say}`; if (k !== prev) { ch.push(e); prev = k; } }
  console.log(`  [${tag}] hintAt 부름 ${log.length}번 · 짚는 것 바뀜 ${ch.length}번`);
  for (const e of ch.slice(0, 30)) console.log(`     t=${e.t} id=${e.id} say=${(e.say || '').slice(0, 40)} ← ${String(e.at || '').slice(0, 160)}`);
  if (OUT) await page.shot(`${OUT}/390_fence_${tag}.png`);
  if (opened) await closePop();
  return { tag, gap, s0, opened, taps, seq: taps.map(x => x.pop ? '열림' : '닫힘').join('·'), nCalls: log.length, nChange: ch.length };
};
const S = await run('S', GAP_S);
ok(!!S.opened && S.opened <= 3, `㉮ 덮개 밖 [나] ${GAP_S}ms 간격 — 세 번째 안에 열림(총괄 «2초 간격 세 번째에 풀림»)`, JSON.stringify({ opened: S.opened, seq: S.seq, why: S.why || null, change: S.nChange }));
const F = await run('F', GAP_F);
ok(!!F.opened && F.opened <= 3, `㉯ 덮개 밖 [나] ${GAP_F}ms 간격 — 세 번째 안에 열림(견줌)`, JSON.stringify({ opened: F.opened, seq: F.seq, why: F.why || null, change: F.nChange }));
/* ㉰ (TAPS ≥ 4) 연 뒤 같은 자리를 또 누르면 — 창이 열린 채 남는가(비판 9 «일곱 번 다 막힘» · «0.25초 셋 안 열림»의 정체 후보: 창 뒷막이 [나] 자리를 덮어 다음 누름이 닫음) */
if (Number(process.env.TAPS || 3) >= 4) for (const R of [S, F]) {
  /* 창이 열려 있던 누름 a 다음 누름 b — 실제 간격(b.t0 − a.t0)이 0.48초 안이면 창이 남아야(A4 ① 0.5초 · 누름 전 재는 손 20ms 여유) · 그보다 늦으면 «닫기»로 읽는다(참고) */
  const fast = [], slow = [];
  /* 유예는 «창이 열린 때»부터다 — 닫힘에서 열림으로 바뀐 누름(o)부터 잰다(앞 누름부터 재면 셋째 누름 776ms 가 «0.36초»로 잘못 잡힌다 · 01:23 d91b) */
  let openAt = null;
  for (let i = 0; i < (R.taps || []).length; i++) { const b = R.taps[i], a = i ? R.taps[i - 1] : null;
    if (a && a.pop && openAt != null) (b.t0 - openAt < 480 ? fast : slow).push({ i: i + 1, gap: b.t0 - openAt, kept: !!b.pop });
    openAt = b.pop ? ((a && a.pop && openAt != null) ? openAt : b.t0) : null; }
  if (fast.length) ok(fast.every(x => x.kept), `㉰ [${R.tag}] 창이 열린 뒤 0.48초 안 같은 자리 다시 누름에도 창이 열린 채(되뒤집힘 0 · A4 ① 0.5초)`, JSON.stringify({ seq: R.seq, fast }));
  else console.log(`  ㉰ [${R.tag}] 0.48초 안 다시 누름 없음 — 못 잼 · ${R.seq}`);
  if (slow.length) console.log(`  참고 [${R.tag}] 늦은 다시 누름(뒤 누르기는 닫는 길 · 의도) ${JSON.stringify(slow)}`);
}
/* ㉱ A4 ② — 막힌 누름 한 줄(덮개 있는 판만) */
const LINE = n => new RegExp(`^(여기 먼저 · )?${n} 번 더 누르면 눌립니다$`);   /* 12-16 plan §3 (다) «풀립니다 → 눌립니다» */
for (const R of [S, F]) {
  if (!R.s0 || !R.s0.dim || !R.taps) { console.log(`  ㉱ [${R.tag}] 덮개 없는 판 — 건너뜀`); continue; }
  const [a, b, c] = R.taps;
  const full = x => x && (x.side ? /^[두한] 번 더/.test(x.say || '') : /^여기 먼저 · /.test(x.say || ''));
  ok(!!a && !a.pop && LINE('두').test(a.say || '') && full(a) && a.lines === 1, `㉱ [${R.tag}] 막힌 첫 누름 — «여기 먼저 · 두 번 더 누르면 눌립니다» 한 줄(옆 말풍선이면 좁은 글)`, JSON.stringify(a && { say: a.say, side: a.side, lines: a.lines, pop: a.pop }));
  ok(!!b && !b.pop && LINE('한').test(b.say || '') && b.lines === 1, `㉱ [${R.tag}] 둘째 막힘 — «한 번 더» 한 줄`, JSON.stringify(b && { say: b.say, lines: b.lines, pop: b.pop }));
  ok(!!c && !!c.pop && !(c.hintOn && /번 더 누르면/.test(c.say || '')), `㉱ [${R.tag}] 셋째에 열리고 줄이 걷힘`, JSON.stringify(c && { say: c.say, hintOn: c.hintOn, pop: c.pop }));
}
ok(exc.length === 0, `처리 안 된 예외 0(${exc.length})`, exc.slice(0, 3).join(' / '));
try { await page.close(); } catch (e) { void e; }
console.log(`probe_fence_slow: ${bad ? '빨강 ' + bad : '다 통과'}`);
process.exit(bad ? 1 : 0);
