/* tools/probe_a5_feedback.mjs — A5 [의견 보내기](core 12-16 · friend-test §2 A5 · 글 plan 45c35fa1 §3 · 사람 손 · 고정 복사본만)
   판: SAVE(기본 화분 있는 Day 91 판 · 세이브 읽기만) · W(기본 390) × 844 · 그루에 이름 «초록이»를 붙인 채(㉣)
   손: 진짜 마우스로 [식물] 탭 → [나] → 셋째 단추 [💬 의견 보내기] → 적는 칸에 글 → [복사] → [닫기]
   ㉠ [나] 창 셋째 단추가 «💬 의견 보내기»이고 누르면 창이 열린다
   ㉡ [공유]는 navigator.share 가 있을 때만 선다 · [복사]는 늘
   ㉢ 보낼 글 꼴 — 첫 줄 «[볕 의견] 판 …» · «Day N · 방 · 철» · «기기 …×…» · «최근: … → 나» · 끝 줄 «하고 싶은 말: (안 적음)» · 적으면 끝 줄이 바로 바뀜 · 비우면 «(안 적음)»
   ㉣ 붙인 이름이 보낼 글에 0
   ㉤ [복사] → «복사했습니다 — 카톡 창에 붙여 넣어 주세요» · 클립보드 글 = 미리 보기 글 · «보냈습니다» 0
   ㉥ 창을 열고 적고 복사하는 동안 나간 요청 0(data: · blob: 뺌)
   ㉦ 창이 화면 안(좌우 · 아래) · ㉧ [닫기]로 닫힘
   예외 0 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9451', OUT = process.env.OUT || null;
const SAVE = process.env.SAVE || 'C:/Users/pc/byeot-core-keep/f2/human_g_d91.json';
const W = Number(process.env.W || 390), NICKV = '초록이';
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d ? '  → ' + d : ''}`); if (!c) bad++; return c; };
const exc = [], reqs = []; let watchNet = false;
const page = await launch({ width: W, height: 844, dpr: 2 });
page.on((method, p) => {
  if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0].slice(0, 200));
  if (method === 'Network.requestWillBeSent' && watchNet && !/^(data|blob):/.test(p.request.url)) reqs.push(p.request.url.slice(0, 120));
});
const J = async (js) => JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify(await (${js})); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true, 120000));
const mev = (type, x, y, buttons) => page.send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', buttons, clickCount: 1 });
const tapAt = async (x, y) => { await mev('mouseMoved', x, y, 0); await mev('mousePressed', x, y, 1); await sleep(60); await mev('mouseReleased', x, y, 0); };
const centerOf = sel => J(`(()=>{ const e=${sel}; if(!e) return null; e.scrollIntoView({block:'nearest'}); const r=e.getBoundingClientRect(); return r.width>0 ? { x:r.left+r.width/2, y:r.top+r.height/2 } : null; })()`);
const tapEl = async sel => { const c = await centerOf(sel); if (c && !c.탈) await tapAt(c.x, c.y); return c; };
await page.send('Runtime.enable'); await page.send('Network.enable');
await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__byeotSkipDayAnim=true;` });
await page.goto(`${BASE}/data/balance/homes.json`);
await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(fs.readFileSync(SAVE, 'utf8'))}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
await page.goto(`${BASE}/game.html`); await page.waitFor('window.__byeotBooted === true', 300000, 500); await page.waitFor('!!window.__rv', 240000, 500);
await page.waitFor(`(()=>{ const s=document.getElementById('stage'); return s.classList.contains('room-ok') && !s.classList.contains('room-loading'); })()`, 120000, 300);
const talk = async (max = 160) => { for (let i = 0; i < max; i++) { const t = await J(`document.getElementById('stage').classList.contains('talking')`); if (t !== true) return i;
  await page.eval(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`, false); await sleep(200); } return max; };
await sleep(2500); await talk(); await sleep(1500); await talk();
const origin = new URL(BASE).origin;
try { await page.send('Browser.grantPermissions', { origin, permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] }); } catch (e) { console.log('  권한 주기 실패', e.message); }
/* ㉣ 그루에 이름을 붙인다(게임이 이름을 적는 칸 o.nick · nick.js §setNick 과 같은 칸) */
const named = await J(`(()=>{ const S=window.__S(); const p=(S.pots||[])[0]; if(!p) return null; p.nick=${JSON.stringify(NICKV)}; return p.id; })()`);
console.log('  이름 붙인 그루', JSON.stringify(named));
/* 걸음: [식물] 탭 → [나] */
await tapEl(`document.getElementById('navPlants')`); await sleep(700);
/* ★ Day 0 판은 안내 울타리가 [나] 누름을 막는다(A4 — 세 번째 누름에 풀림 · «여기 먼저 · n 번 더» 줄) — 사람처럼 열릴 때까지 네 번까지 누른다(창이 열리면 멈춤 · 열린 채 다시 누르지 않는다) */
let meTaps = 0;
for (; meTaps < 4; meTaps++) { if (await J(`document.getElementById('detail').classList.contains('on')`)) break; await tapEl(`document.getElementById('meChip')`); await sleep(1200); }
console.log('  [나] 누른 수', meTaps, JSON.stringify(await J(`({ detail: document.getElementById('detail').classList.contains('on'), say: ((document.querySelector('#hint .say')||{}).textContent||'').trim() })`)));
const me = await J(`(()=>{ const d=document.getElementById('detail'); const bs=[...document.querySelectorAll('#dBtns button')].map(b=>b.textContent); return { on: d.classList.contains('on'), bs }; })()`);
const has = !!(me.bs && me.bs[2] === '💬 의견 보내기');
ok(me.on && has, '㉠ [나] 창 셋째 단추 «💬 의견 보내기»', JSON.stringify(me));
watchNet = true; reqs.length = 0;
if (has) await tapEl(`[...document.querySelectorAll('#dBtns button')][2]`);
await sleep(700);
const st = () => J(`(()=>{ const p=document.getElementById('feedbackPanel'); if(!p) return { none:true }; const c=p.querySelector('.popcard').getBoundingClientRect(); const sh=document.getElementById('fbShare');
  return { on: p.classList.contains('on'), text: document.getElementById('fbText').textContent, say: document.getElementById('fbSay').textContent,
    share: getComputedStyle(sh).display !== 'none', canShare: typeof navigator.share === 'function', copy: getComputedStyle(document.getElementById('fbCopy')).display !== 'none',
    card: { l: Math.round(c.left), r: Math.round(c.right), t: Math.round(c.top), b: Math.round(c.bottom) }, vw: innerWidth, vh: innerHeight }; })()`);
const a = await st();
ok(!!a.on, '㉠ 누르면 «의견 보내기» 창이 열린다', JSON.stringify({ on: a.on, none: a.none || false }));
if (a.on) {
  ok(a.share === a.canShare && a.copy, '㉡ [공유]는 navigator.share 가 있을 때만 · [복사]는 늘', JSON.stringify({ share: a.share, canShare: a.canShare, copy: a.copy }));
  const L = a.text.split('\n');
  ok(/^\[볕 의견\] 판 \S/.test(L[0]) && /^Day \d+ · \S+ · \S+$/.test(L[1]) && new RegExp(`^기기 \\S+ · \\S+ · ${W}×844$`).test(L[2])
     && L.some(x => /^최근: .*나$/.test(x)) && L[L.length - 1] === '하고 싶은 말: (안 적음)', '㉢ 보낼 글 꼴(판 · Day · 기기 · 최근 … → 나 · 끝 줄 «(안 적음)»)', JSON.stringify(L));
  /* 적는 칸에 글 */
  await tapEl(`document.getElementById('fbMemo')`); await sleep(200);
  await page.send('Input.insertText', { text: '물 주기가 어려워요' }); await sleep(300);
  const b = await st(); const Lb = b.text.split('\n');
  ok(Lb[Lb.length - 1] === '하고 싶은 말: 물 주기가 어려워요', '㉢ 적으면 끝 줄이 바로 바뀐다', JSON.stringify(Lb[Lb.length - 1]));
  ok(!b.text.includes(NICKV) && named != null, '㉣ 붙인 이름이 보낼 글에 0', JSON.stringify({ named, hit: b.text.includes(NICKV) }));
  /* [복사] */
  await tapEl(`document.getElementById('fbCopy')`); await sleep(700);
  const c = await st();
  let clip = null; try { const r = await page.send('Runtime.evaluate', { expression: 'navigator.clipboard.readText()', awaitPromise: true, userGesture: true, returnByValue: true }); clip = r && r.result ? r.result.value : null; } catch (e) { clip = '탈:' + e.message; }
  ok(c.say === '복사했습니다 — 카톡 창에 붙여 넣어 주세요' && clip.replace(/\r\n/g, '\n') === String(c.text).replace(/\r\n/g, '\n') && !/보냈/.test(c.say), '㉤ [복사] → «복사했습니다 — …» · 클립보드 = 미리 보기(윈도 클립보드는 줄끝을 CRLF 로 바꿔 돌려줌 → LF 로 맞춰 견줌) · «보냈습니다» 0', JSON.stringify({ say: c.say, same: clip === c.text, clip: String(clip).slice(0, 60) }));
  /* 비우면 (안 적음) */
  await page.eval(`(()=>{ const m=document.getElementById('fbMemo'); m.value=''; m.dispatchEvent(new Event('input')); return 1; })()`, false); await sleep(200);
  const d = await st(); const Ld = d.text.split('\n');
  ok(Ld[Ld.length - 1] === '하고 싶은 말: (안 적음)', '㉢ 비우면 «(안 적음)»', JSON.stringify(Ld[Ld.length - 1]));
  ok(reqs.length === 0, `㉥ 창을 열고 적고 복사하는 동안 나간 요청 0(${reqs.length})`, reqs.slice(0, 4).join(' · '));
  ok(a.card.l >= 0 && a.card.r <= a.vw && a.card.b <= a.vh && a.card.t >= 0, `㉦ 창이 화면 안(${W})`, JSON.stringify(a.card));
  if (OUT) await page.shot(`${OUT}/${W}_a5_feedback.png`);
  await tapEl(`document.getElementById('fbDone')`); await sleep(500);
  const e = await st();
  ok(!e.on, '㉧ [닫기]로 닫힘', JSON.stringify({ on: e.on }));
}
ok(exc.length === 0, `처리 안 된 예외 0(${exc.length})`, exc.slice(0, 3).join(' / '));
try { await page.close(); } catch (e) { void e; }
console.log(`probe_a5_feedback: ${bad ? '빨강 ' + bad : '다 통과'}`);
process.exit(bad ? 1 : 0);
