/* tools/probe_save_a9.mjs — A9 저장 튼튼히(총괄 12-16 08:4x · plan-dogam-20261216 §0) · 값 0
   판: SAVE(기본 big_g_d16 · 반지하 Day 16 · 읽기만) → [다음 날] 한 번(Day 17 = «지금 판»)
   PART=a 보내기 · 받기 · 바꾸기 · 되돌리기
     ㉮ 첫 진짜 누름 뒤 navigator.storage.persist() 를 한 번 부름
     ㉯ [나] 창 — 🏅 업적 아래 [💾 저장 옮기기] 한 줄 · 그 아래 «저장됨 · 오전 8:41» · 넷째 줄까지 #dBtns 넷 그대로 · 화면 안
     ㉰ 덧 벌(IndexedDB) 글 = 주 벌(localStorage) 글
     ㉱ [글 복사] → plan 낱말(복사했습니다 · 복사가 막혔습니다) · 복사한 글이 지금 판으로 풀림 · 브라우저 압축 왕복 바이트 같음(z · j)
     ㉲ [파일로 받기] → «파일이 안 보이면 [글 복사]를 쓰세요»(받았다고 단정 안 함 · 덧일 2) · 파일 글은 압축 없는 BYEOT1:j
     ㉼ PART=d 압축 못 푸는 브라우저 — 압축 글을 붙이면 #xfSay 노란 두 줄(plan 09:48 ②) · #xfErr 빔 · 지금 판 그대로
     ㉳ 못 읽는 글 · 잘린 글 · 더 새 판 → plan 낱말 · 지금 판 그대로
     ㉴ 붙여 넣기 → 칸에 머리만(«BYEOT1: · Day 16 판») · 바꾸기 확인 두 줄 · [그만두기]면 그대로
     ㉵ [파일 열기] → [바꾸기](진짜 마우스) → Day 16 · 배너 두 줄 · 앞 판 Day 17 한 벌
     ㉶ [↩ 앞 판(Day 17)으로 되돌리기] → 확인 두 줄 → Day 17 · 배너 · 남은 판은 Day 16(맞바꿈)
   PART=b 두 벌 · 지운 판
     ㉷ 주 벌이 깨짐 → 덧 벌에서 되살림 · 배너 · 깨진 글은 옆 칸(byeot/save/broken)
     ㉸ 주 벌이 빔(CDP 로 밖에서 지움 — 브라우저가 비운 꼴) → 덧 벌에서 되살림
     ㉹ [저장 지우고 처음부터](localStorage.clear) 뒤 → 안 되살림(Day 0)
     ㉺ 자 꼴 localStorage.clear() 뒤 → 안 되살림(Day 0)
   PART=c 저장 막힌 브라우저(localStorage · indexedDB 접근이 SecurityError)
     ㉻ 게임이 선다 · 저장 줄 «⚠ 저장 못 함 · …» · [저장 옮기기] 글 복사는 된다(옮겨서 살릴 길)
   예외 0 */
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9451', OUT = process.env.OUT || null;
const SAVE = process.env.SAVE || 'C:/Users/pc/byeot-core-keep/runs/f2r1/d2/big_g/big_g_d16.json';
const STORE = process.env.STORE || 'C:/Users/pc/Desktop/빛식물/lux-plant-sim/src/game/save_store.js';
const W = Number(process.env.W || 390), PART = process.env.PART || 'a';
if (OUT) fs.mkdirSync(OUT, { recursive: true });
const ST = await import(pathToFileURL(STORE).href);
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d ? '  → ' + d : ''}`); if (!c) bad++; return c; };
const exc = [];
const t00 = Date.now();
const T16 = fs.readFileSync(SAVE, 'utf8'), D16 = JSON.parse(T16).state.day;
const page = await launch({ width: W, height: 844, dpr: 2 });
page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0]); });
await page.send('Runtime.enable');
const cons = []; page.on((method, p) => { if (method === 'Runtime.consoleAPICalled' && (p.type === 'error' || p.type === 'warning')) cons.push(p.type[0] + ' ' + (p.args || []).map(x => x.value ?? x.description ?? '').join(' ').slice(0, 200)); });
const BLOCK = `(()=>{ const blk = () => { throw new DOMException('막힘(시험)', 'SecurityError'); };
  try { Object.defineProperty(window, 'localStorage', { get: blk, configurable: true }); } catch (e) {}
  try { Object.defineProperty(window, 'indexedDB', { get: blk, configurable: true }); } catch (e) {} })();`;
const NOGZ = `(()=>{ for (const k of ['CompressionStream','DecompressionStream']) { try { Object.defineProperty(window, k, { value: undefined, configurable: true, writable: true }); } catch (e) {} } })();`;
await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__byeotSkipDayAnim=true;` + (PART === 'c' ? BLOCK : '') + (PART === 'd' ? NOGZ : '') });
const J = async (js) => JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify(await (${js})); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true, 120000));
const mev = (type, x, y, buttons) => page.send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', buttons, clickCount: 1 });
const tapEl = async (sel) => { const r = await J(`(()=>{ const e=${sel}; if(!e) return null; e.scrollIntoView({block:'nearest'}); const b=e.getBoundingClientRect(); return {x:b.left+b.width/2, y:b.top+b.height/2, w:b.width}; })()`);
  if (!r || !r.w) return false; await mev('mouseMoved', r.x, r.y, 0); await mev('mousePressed', r.x, r.y, 1); await sleep(70); await mev('mouseReleased', r.x, r.y, 0); return true; };
const talk = async (max = 160) => { for (let i = 0; i < max; i++) { const t = await J(`document.getElementById('stage').classList.contains('talking')`); if (t !== true) return i;
  await page.eval(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`, false); await sleep(220); } return max; };
const pops = async () => { for (let k = 0; k < 6; k++) { const p = await J(`(()=>{ const p=document.querySelector('.pop.on, #detail.on'); if(!p) return null; if (p.id==='xferPanel') return null; const b=p.querySelector('.go,button.primary,#dClose'); if(b){ b.click(); return p.id; } return p.id; })()`); if (!p) return k; await sleep(500); } return 6; };
const boot = async (ms = 240000) => { await page.waitFor('window.__byeotBooted === true', ms, 500); await page.waitFor('!!window.__rv', ms, 500); await sleep(3000); };
const state = `(()=>{ const S=window.__S(); let ls=null; try { const t=localStorage.getItem('byeot/save/1'); ls = t ? JSON.parse(t).state.day : null; } catch (e) { ls = '탈'; } return { day: S.day, lsDay: ls }; })()`;
const banner = async (re, ms = 9000) => { const t0 = Date.now(); let t = ''; while (Date.now() - t0 < ms) { t = await J(`(document.getElementById('event')||{}).textContent||''`); if (re.test(t)) return t; await sleep(300); } return t; };
let has = false; const hasNow = async () => { has = (await J(`typeof window.__byeotSave === 'object'`)) === true; return has; };
const pasteJs = (txt) => `(()=>{ const ta=document.getElementById('xfIn'); const dt=new DataTransfer(); dt.setData('text/plain', ${JSON.stringify(txt)});
  ta.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); return 1; })()`;
const XF = `(()=>{ const g=id=>document.getElementById(id); const p=g('xferPanel'); if(!p) return { none: true };
  const c=p.querySelector('.popcard').getBoundingClientRect();
  return { on: p.classList.contains('on'), title: g('xfTitle').textContent, notes: [...p.querySelectorAll('.xfNote')].map(n=>n.textContent),
    btns: [...p.querySelectorAll('button')].filter(b=>!b.closest('[hidden]') && !b.hidden).map(b=>b.textContent), ph: g('xfIn').placeholder, inV: g('xfIn').value,
    say: g('xfSay').textContent, err: g('xfErr').textContent, ask: !g('xfAsk').hidden, a1: g('xfAsk1').textContent, a2: g('xfAsk2').textContent, yes: g('xfYes').textContent,
    back: g('xfBack').hidden ? null : g('xfBack').textContent, cardB: Math.round(c.bottom), cardT: Math.round(c.top), vh: innerHeight }; })()`;

if (PART === 'c') {
  await page.goto(`${BASE}/game.html`);
  let booted = true; try { await boot(60000); } catch (e) { booted = false; console.log(`  · 부팅 탈 ${e.message}`); }
  await hasNow();
  await sleep(2500);
  const s = await J(`(()=>{ const S=window.__S && window.__S(); return { day: S ? S.day : null, rv: !!window.__rv, info: window.__byeotSave ? window.__byeotSave.info() : null }; })()`);
  console.log(`  · 막힌 판 ${JSON.stringify(s)}`);
  if (!booted || !s.rv) { console.log('  · 콘솔(경고 · 오류 앞 12) ' + JSON.stringify(cons.slice(0, 12), null, 0));
    console.log('  · 화면 ' + JSON.stringify(await J(`(()=>({ booted: window.__byeotBooted, err: ((document.getElementById('errBox')||{}).textContent||'').slice(0,300), boot: ((document.getElementById('bootMsg')||document.getElementById('bootProgress')||{}).textContent||'').slice(0,200) }))()`))); }
  ok(booted && s.rv && s.day === 0, `㉻ 저장 막힌 브라우저에서 게임이 선다(Day 0 · 방)`, JSON.stringify({ booted, rv: s.rv, day: s.day }));
  ok(s.info && s.info.last && s.info.last.ok === false && /^⚠ 저장 못 함 · 오[전후] \d{1,2}:\d\d$/.test(s.info.line), `㉻ 저장 줄 «⚠ 저장 못 함 · 시각»`, JSON.stringify(s.info && s.info.line));
  if (has) {
    await J(`(()=>{ window.__byeotSave.open(); return 1; })()`); await sleep(600);
    await J(`window.__byeotSave.outReady()`);
    await tapEl(`document.getElementById('xfCopy')`); await sleep(900);
    const x = await J(XF);
    const dec = await J(`(async()=>{ const ST=await import('/src/game/save_store.js'); const d=await ST.decodeTransfer(window.__byeotSave.lastOut()); return { ok: d.ok, day: d.ok ? JSON.parse(d.text).state.day : null }; })()`);
    if (OUT) await page.shot(`${OUT}/${W}_blocked_xfer.png`);
    ok(/^(복사했습니다 — 옮길 곳에서 붙여 넣으세요|복사가 막혔습니다 — \[파일로 받기\]를 쓰세요)$/.test(x.say) && dec.ok && dec.day === 0, `㉻ 막힌 판에서도 [글 복사] 글이 선다(옮겨 살릴 길)`, JSON.stringify({ say: x.say, dec }));
  } else ok(false, `㉻ 저장 옮기기 손잡이(__byeotSave) 있음`);
} else {
  await page.goto(`${BASE}/data/balance/homes.json`);
  await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(T16)}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
  await page.goto(`${BASE}/game.html`); await boot(); await hasNow();
  await talk(); await pops(); await talk();
  console.log(`판 ${W}×844 PART=${PART} · ${((Date.now() - t00) / 1000).toFixed(1)}초 · ${JSON.stringify(await J(state))} · 손잡이 ${has}`);
  if (!has) ok(false, `A9 손잡이(__byeotSave) 있음 — 없으면 아래 줄은 못 잰다`);
}

if (PART === 'a') {
  /* 지금 판 = Day 17 */
  for (let i = 0; i < 3; i++) { const s = await J(state); if (s.day > D16) break; await talk(); await pops();
    await J(`(()=>{ const n=document.getElementById('next'); if (n && !n.disabled) n.click(); return 1; })()`); await sleep(2500); await talk(); await pops(); await talk(); await sleep(600); }
  const s0 = await J(state); const D17 = s0.day;
  console.log(`  · 지금 판 ${JSON.stringify(s0)}`);
  const p0 = has ? (await J(`window.__byeotSave.info()`)).persist : '손잡이 없음';
  /* ㉮ · ㉯ [나] — 진짜 마우스 */
  await tapEl(`document.getElementById('meChip')`); await sleep(1200);
  const me = await J(`(()=>{ const g=id=>document.getElementById(id); const d=g('detail'); const b1=[...document.querySelectorAll('#dBtns button')]; const b2=[...document.querySelectorAll('#dBtns2 button')];
    const r1=g('dBtns').getBoundingClientRect(), r2=g('dBtns2') ? g('dBtns2').getBoundingClientRect() : null, n2=g('dNote2');
    return { on: d.classList.contains('on'), b1: b1.map(b=>b.textContent), b2: b2.map(b=>b.textContent), note2: n2 ? n2.textContent : null,
      below: r2 ? Math.round(r2.top - r1.bottom) : null, b2Bot: b2[0] ? Math.round(b2[0].getBoundingClientRect().bottom) : null, vh: innerHeight,
      persist: window.__byeotSave ? window.__byeotSave.info().persist : null }; })()`);
  console.log(`  · [나] ${JSON.stringify(me)}`);
  if (OUT) await page.shot(`${OUT}/${W}_me.png`);
  ok(p0 === null && ['asked', 'yes', 'no', 'none'].includes(me.persist), `㉮ 첫 진짜 누름 뒤 persist() 한 번`, JSON.stringify({ 앞: p0, 뒤: me.persist }));
  ok(me.on && me.b1.length === 4 && /업적/.test(me.b1[3] || '') && me.b2.length === 1 && me.b2[0] === '💾 저장 옮기기' && me.below >= 0, `㉯ [나] 🏅 업적 아래 [💾 저장 옮기기] 한 줄(위 넷 그대로)`, JSON.stringify({ b1: me.b1, b2: me.b2, below: me.below }));
  ok(/^저장됨 · 오[전후] \d{1,2}:\d\d$/.test(me.note2 || ''), `㉯ 저장 줄 «저장됨 · 시각»(12시간)`, JSON.stringify(me.note2));
  ok(me.b2Bot != null && me.b2Bot <= me.vh, `㉯ 단추가 화면 안(아래 ${me.b2Bot} ≤ ${me.vh})`);
  /* ㉰ 덧 벌 */
  const mir = has ? await J(`(async()=>{ await window.__byeotSave.flush(); const r = await window.__byeotSave.idbRec(); const ls = localStorage.getItem('byeot/save/1'); return { same: !!r && r.text === ls, ahead: r ? r.ahead : null, len: ls.length }; })()`) : {};
  ok(mir.same === true && mir.ahead === false, `㉰ 덧 벌(IndexedDB) 글 = 주 벌 글`, JSON.stringify(mir));
  /* ㉱ 창 · 글 복사 */
  await tapEl(`[...document.querySelectorAll('#dBtns2 button')][0]`); await sleep(1000);
  const x0 = await J(XF);
  console.log(`  · 창 ${JSON.stringify(x0)}`);
  if (OUT) await page.shot(`${OUT}/${W}_xfer.png`);
  ok(x0.on && x0.title === '저장 옮기기' && x0.notes.join('|') === '이 판을 다른 폰 · 다른 앱으로 옮깁니다.|카톡과 크롬은 저장이 따로입니다.' && x0.ph === '복사한 글을 여기에 붙여 넣으세요'
     && ['글 복사', '파일로 받기', '붙여 넣기', '파일 열기'].every(t => x0.btns.includes(t)) && x0.back === null && x0.cardT >= 0 && x0.cardB <= x0.vh,
     `㉱ 창 낱말(plan §0) · 남긴 판 없으면 되돌리기 없음 · 화면 안`, JSON.stringify({ btns: x0.btns, back: x0.back, t: x0.cardT, b: x0.cardB }));
  await J(`window.__byeotSave ? window.__byeotSave.outReady() : null`);
  await tapEl(`document.getElementById('xfCopy')`); await sleep(1000);
  const x1 = await J(XF);
  const rt = await J(`(async()=>{ const ST=await import('/src/game/save_store.js'); const ls=localStorage.getItem('byeot/save/1');
    const z=await ST.encodeTransfer(ls), j=await ST.encodeTransfer(ls,{compress:false}); const dz=await ST.decodeTransfer(z), dj=await ST.decodeTransfer(j);
    const out = window.__byeotSave.lastOut(); const d = await ST.decodeTransfer(out);
    return { z: dz.ok && dz.text === ls, j: dj.ok && dj.text === ls, zLen: z.length, gz: ST.canGzip(), out: out ? out.slice(0, 9) : null, outDay: d.ok ? JSON.parse(d.text).state.day : null }; })()`);
  ok(/^(복사했습니다 — 옮길 곳에서 붙여 넣으세요|복사가 막혔습니다 — \[파일로 받기\]를 쓰세요)$/.test(x1.say) && rt.out === 'BYEOT1:z:' && rt.outDay === D17, `㉱ [글 복사] 낱말 · 복사한 글 = 압축 BYEOT1 · Day ${D17} 로 풀림`, JSON.stringify({ say: x1.say, out: rt.out, day: rt.outDay }));
  ok(rt.z && rt.j && rt.gz, `㉱ 브라우저 압축 왕복 바이트 같음(z ${rt.zLen}자 · j)`, JSON.stringify(rt));
  /* ㉲ 파일로 받기 — 내려받기는 막아 둔다(디스크에 안 씀) */
  try { await page.send('Page.setDownloadBehavior', { behavior: 'deny' }); } catch (e) { console.log('  · 내려받기 막기 탈 ' + e.message); }
  await tapEl(`document.getElementById('xfFile')`); await sleep(900);
  const x2 = await J(XF);
  const fl = await J(`(async()=>{ const ST=await import('/src/game/save_store.js'); const f=window.__byeotSave.lastFile(); const d=await ST.decodeTransfer(f); return { head: f ? f.slice(0, 9) : null, day: d.ok ? JSON.parse(d.text).state.day : null }; })()`);
  ok(x2.say === '파일이 안 보이면 [글 복사]를 쓰세요' && fl.head === 'BYEOT1:j:' && fl.day === D17, `㉲ [파일로 받기] 낱말(단정 안 함) · 파일 글은 압축 없는 BYEOT1:j`, JSON.stringify({ say: x2.say, fl }));
  /* ㉳ 못 읽는 글 · 잘린 글 · 더 새 판 */
  const z16 = await ST.encodeTransfer(T16), j16 = await ST.encodeTransfer(T16, { compress: false });
  const newer = await ST.encodeTransfer(JSON.stringify({ ...JSON.parse(T16), saveSchema: 'game_save/2' }));
  const cases = [['못 읽음', '안녕하세요 몬스테라 BYEOT', '읽을 수 없는 글입니다 — 다시 복사해 주세요'],
                 ['잘림', z16.slice(0, Math.floor(z16.length * 0.6)), '글이 잘렸습니다 — 끝까지 다시 복사해 주세요'],
                 ['더 새 판', newer, '더 새 게임에서 만든 저장입니다\n페이지를 새로 고친 뒤 다시 해 주세요']];
  for (const [name, txt, want] of cases) {
    await J(pasteJs(txt)); await sleep(700);
    const x = await J(XF), s = await J(state);
    if (OUT && name === '잘림') await page.shot(`${OUT}/${W}_xfer_cut.png`);
    ok(x.err === want && x.say === '' && !x.ask && s.day === D17 && s.lsDay === D17, `㉳ ${name} → plan 낱말 · 위 줄 비움(plan 10:39) · 지금 판 그대로(Day ${D17})`, JSON.stringify({ err: x.err, say: x.say, ask: x.ask, s }));
  }
  /* ㉴ 붙여 넣기 → 머리만 · 확인 두 줄 · [그만두기] */
  await J(pasteJs(z16)); await sleep(900);
  const x3 = await J(XF);
  if (OUT) await page.shot(`${OUT}/${W}_xfer_ask.png`);
  ok(x3.inV === `BYEOT1: · Day ${D16} 판` && x3.ask && x3.a1 === `지금 판(Day ${D17})은 한 벌 남겨 둡니다.` && x3.a2 === `Day ${D16} 판으로 바꿀까요?` && x3.yes === '바꾸기' && x3.err === '' && x3.cardB <= x3.vh,
     `㉴ 붙여 넣으면 칸에 머리만 · 바꾸기 확인 두 줄(plan §0) · 화면 안`, JSON.stringify({ inV: x3.inV, a1: x3.a1, a2: x3.a2, yes: x3.yes, b: x3.cardB }));
  await tapEl(`document.getElementById('xfNo')`); await sleep(600);
  const x4 = await J(XF), s4 = await J(state);
  ok(!x4.ask && x4.inV === '' && s4.day === D17, `㉴ [그만두기] → 확인 닫힘 · 지금 판 그대로`, JSON.stringify({ ask: x4.ask, inV: x4.inV, s4 }));
  /* ㉵ 파일 열기 → [바꾸기] */
  const fpath = (OUT || 'C:/Users/pc/byeot-core-keep/runs/b10') + `/a9_day${D16}_${W}.txt`;
  fs.writeFileSync(fpath, j16);
  const doc = await page.send('DOM.getDocument', { depth: 0 });
  const q = await page.send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '#xfPick' });
  let setOk = true; try { await page.send('DOM.setFileInputFiles', { nodeId: q.nodeId, files: [fpath.replace(/\//g, '\\')] }); } catch (e) { setOk = false; console.log('  · 파일 넣기 탈 ' + e.message); }
  await sleep(1200);
  const x5 = await J(XF);
  ok(setOk && x5.ask && x5.inV === `BYEOT1: · Day ${D16} 판` && x5.a2 === `Day ${D16} 판으로 바꿀까요?`, `㉵ [파일 열기](압축 없는 글) → 바꾸기 확인`, JSON.stringify({ setOk, ask: x5.ask, inV: x5.inV }));
  await tapEl(`document.getElementById('xfYes')`);
  await sleep(1500); await boot();
  const bn = await banner(/💾/);
  const s5 = await J(state), b5 = has ? await J(`window.__byeotSave.info().boot`) : null;
  if (OUT) await page.shot(`${OUT}/${W}_swap_banner.png`);
  ok(s5.day === D16 && s5.lsDay === D16, `㉵ [바꾸기] → Day ${D16} 판으로 열림`, JSON.stringify({ s5, boot: b5 }));
  ok(bn.includes(`💾 Day ${D16} 판을 되살렸습니다`) && bn.includes(`앞 판(Day ${D17})은 [저장 옮기기]에 있습니다`), `㉵ 바꾼 뒤 배너 두 줄(plan §0)`, JSON.stringify(bn));
  await talk(); await pops(); await talk();
  /* ㉶ 되돌리기(맞바꿈) */
  await tapEl(`document.getElementById('meChip')`); await sleep(1200);
  await tapEl(`[...document.querySelectorAll('#dBtns2 button')][0]`); await sleep(1000);
  const x6 = await J(XF);
  ok(x6.back === `↩ 앞 판(Day ${D17})으로 되돌리기`, `㉶ 남긴 판이 있으면 창 맨 밑 [↩ 앞 판(Day ${D17})으로 되돌리기]`, JSON.stringify(x6.back));
  await tapEl(`document.getElementById('xfBack')`); await sleep(700);
  const x7 = await J(XF);
  if (OUT) await page.shot(`${OUT}/${W}_xfer_back.png`);
  ok(x7.ask && x7.a1 === `지금 판(Day ${D16})도 한 벌 남겨 둡니다.` && x7.a2 === `Day ${D17} 판으로 되돌릴까요?` && x7.yes === '되돌리기', `㉶ 되돌리기 확인 두 줄(plan §0)`, JSON.stringify({ a1: x7.a1, a2: x7.a2, yes: x7.yes }));
  await tapEl(`document.getElementById('xfYes')`);
  await sleep(1500); await boot();
  const bn2 = await banner(/💾/);
  const s8 = await J(state);
  await J(`(()=>{ window.__byeotSave.open(); return 1; })()`); await sleep(700);
  const x8 = await J(XF);
  ok(s8.day === D17 && bn2.includes(`💾 Day ${D17} 판으로 되돌렸습니다`), `㉶ 되돌린 판 Day ${D17} · 배너`, JSON.stringify({ s8, bn2 }));
  ok(x8.back === `↩ 앞 판(Day ${D16})으로 되돌리기`, `㉶ 맞바꿈 — 남은 판은 Day ${D16} 한 벌`, JSON.stringify(x8.back));
}

if (PART === 'd') {
  /* ㉼ 압축 못 푸는 브라우저 — 보낸 쪽(이 node)이 압축 글(z)을 만들어 붙인다 */
  const z = await ST.encodeTransfer(T16);
  const s0 = await J(state);
  if (has) { await J(`(()=>{ window.__byeotSave.open(); return 1; })()`); await sleep(600); }
  const gz = await J(`typeof DecompressionStream`);
  await page.eval(pasteJs(z), false); await sleep(1200);
  const x = await J(XF), s1 = await J(state);
  console.log(`  · 압축 못 푸는 판 ${JSON.stringify({ gz, zHead: z.slice(0, 9), say: x.say, err: x.err, ask: x.ask, s0, s1 })}`);
  if (OUT) await page.shot(`${OUT}/${W}_nogzip.png`);
  ok(gz === 'undefined' && z.startsWith('BYEOT1:z:'), `㉼ 판 — 이 브라우저는 압축을 못 푼다 · 붙인 글은 압축(z)`, JSON.stringify({ gz, head: z.slice(0, 9) }));
  ok(x.say === '이 브라우저는 압축 글을 못 엽니다\n보낸 쪽에서 [파일로 받기]를 써 주세요' && x.err === '' && !x.ask, `㉼ #xfSay 노란 두 줄(plan 09:48 ②) · #xfErr 빔 · 바꾸기 확인 없음`, JSON.stringify({ say: x.say, err: x.err, ask: x.ask }));
  ok(s1.day === s0.day && s1.lsDay === s0.lsDay, `㉼ 지금 판 그대로(Day ${s1.day})`, JSON.stringify({ s0, s1 }));
}

if (PART === 'b' && has) {
  /* ⚠ 주 벌을 깨거나 지우는 손은 게임 밖(homes.json · 같은 출처)에서 한다 — 게임 화면에서 하면 나가는 순간(pagehide) 게임이 지금 판을 다시 적는다(작업 전부터 같은 길 · 자들이 homes.json 으로 비켜 넣는 까닭) */
  const offGame = () => page.goto(`${BASE}/data/balance/homes.json`);
  const flush = () => J(`(async()=>{ await window.__byeotSave.flush(); const r = await window.__byeotSave.idbRec(); return r ? JSON.parse(r.text).state.day : null; })()`);
  const f0 = await flush();
  ok(f0 === D16, `덧 벌에 Day ${D16}`, String(f0));
  /* ㉷ 주 벌이 깨짐 */
  await offGame(); await page.eval(`(()=>{ localStorage.setItem('byeot/save/1', '{broken'); return 1; })()`, false);
  await page.goto(`${BASE}/game.html`); await boot();
  const bnA = await banner(/💾/);
  const sA = await J(state), bA = await J(`window.__byeotSave.info().boot`), brk = await J(`localStorage.getItem('byeot/save/broken')`);
  if (OUT) await page.shot(`${OUT}/${W}_idb_back.png`);
  ok(sA.day === D16 && sA.lsDay === D16 && bA.use === 'idb' && bA.why === 'ls_broken' && brk === '{broken', `㉷ 주 벌 깨짐 → 덧 벌에서 Day ${D16} · 깨진 글은 옆 칸`, JSON.stringify({ sA, bA, brk }));
  const bnW = await J(`(()=>{ const i=document.querySelector('#event i'); if(!i) return null; const r=document.createRange(); r.selectNodeContents(i); return r.getClientRects().length; })()`);
  ok(bnA.includes(`💾 Day ${D16} 판을 되살렸습니다`) && bnA.includes('기본 저장 대신 예비로 열었습니다') && bnW === 1, `㉷ 되살린 배너 두 줄(plan 10:39 · 아래 줄 한 줄로 섬)`, JSON.stringify({ bnA, 아래줄: bnW }));
  await talk(); await pops();
  /* ㉸ 주 벌이 빔(게임 밖에서 · 브라우저가 비운 꼴) */
  await flush();
  await offGame(); await page.eval(`(()=>{ localStorage.removeItem('byeot/save/1'); return 1; })()`, false);
  const gone = await J(`localStorage.getItem('byeot/save/1') === null`);
  await page.goto(`${BASE}/game.html`); await boot();
  const sB = await J(state), bB = await J(`window.__byeotSave.info().boot`);
  ok(gone && sB.day === D16 && bB.use === 'idb' && bB.why === 'ls_empty', `㉸ 주 벌 빔(밖에서) → 덧 벌에서 Day ${D16}`, JSON.stringify({ gone, sB, bB }));
  await talk(); await pops();
  /* ㉹ [저장 지우고 처음부터] */
  await flush();
  await page.eval(`(()=>{ document.getElementById('hardReset').click(); return 1; })()`, false);
  await sleep(2500); await boot();
  const sC = await J(state), bC = await J(`window.__byeotSave.info().boot`);
  const bnC = await J(`(document.getElementById('event')||{}).textContent||''`);
  ok(sC.day === 0 && bC.use === 'none' && !/💾/.test(bnC), `㉹ [저장 지우고 처음부터] 뒤 → 안 되살림(Day 0)`, JSON.stringify({ sC, bC }));
  /* ㉺-1 밖에서 넣은 판(옛 저장 시각)이 더 늦게 적힌 덧 벌(Day 0)을 이긴다 — 자 352개가 이 길(하네스 세이브 넣기) */
  await flush();
  await offGame(); await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(T16)}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
  await page.goto(`${BASE}/game.html`); await boot();
  const sD = await J(state), bD = await J(`window.__byeotSave.info().boot`);
  ok(sD.day === D16 && bD.use === 'ls' && bD.idbDay === 0, `㉺ 밖에서 넣은 판 Day ${D16} 이 더 늦은 덧 벌(Day 0)을 이김`, JSON.stringify({ sD, bD }));
  await talk(); await pops();
  /* ㉺-2 게임 안 localStorage.clear() → 지운 때 두 곳 · 덧 벌 세이브 지움 */
  await flush();
  const w0 = await J(`window.__byeotSave.info().wipes`);
  await page.eval(`(()=>{ localStorage.clear(); return 1; })()`, false); await sleep(800);
  const wz = await J(`(async()=>{ const r = await window.__byeotSave.idbRec(); return { wipes: window.__byeotSave.info().wipes, rec: r ? '있음' : null, mark: Number(localStorage.getItem('byeot/save/wipedAt')) > 0 }; })()`);
  ok(wz.wipes === w0 + 1 && wz.rec === null && wz.mark, `㉺ 게임 안 clear() → 지운 때 표지 · 덧 벌 세이브 지움`, JSON.stringify({ w0, wz }));
  /* ㉺-3 지운 때보다 앞에 적힌 덧 벌은 안 되살림 — 덧 벌 지우기가 못 닿은 꼴(옛 판 글을 손으로 넣음) */
  await offGame();
  const put = await J(`new Promise(res => { const rq = indexedDB.open('byeot', 1); rq.onsuccess = () => { const db = rq.result; const tx = db.transaction('kv', 'readwrite');
    tx.objectStore('kv').put({ text: ${JSON.stringify(T16)}, ahead: false }, 'save'); tx.oncomplete = () => { db.close(); res('ok'); }; tx.onerror = () => res('탈'); }; rq.onerror = () => res('못 엶'); })`);
  await page.eval(`(()=>{ localStorage.removeItem('byeot/save/1'); return 1; })()`, false);
  await page.goto(`${BASE}/game.html`); await boot();
  const sE = await J(state), bE = await J(`window.__byeotSave.info().boot`);
  ok(put === 'ok' && sE.day === 0 && bE.use === 'none' && bE.why === 'wiped', `㉺ 지운 때보다 앞에 적힌 덧 벌(Day ${D16})은 안 되살림 → Day 0`, JSON.stringify({ put, sE, bE }));
}

const ex = exc.filter(e => !/ResizeObserver/.test(e));
ok(ex.length === 0, `예외 0`, ex.slice(0, 4).join(' | '));
console.log(`probe_save_a9 PART=${PART} ${W}: ${bad ? '빨강 ' + bad : '다 통과'} · ${((Date.now() - t00) / 1000).toFixed(1)}초`);
process.exit(bad ? 1 : 0);
