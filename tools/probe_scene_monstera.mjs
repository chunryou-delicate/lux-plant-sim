/* tools/probe_scene_monstera.mjs — 총괄 12-16 «하나 확인»: 몬스테라 도착 대사(monsteraArrived)에 그림 ev_monstera_arrive_v2 가 390 · 360 에서 정말 뜨나(core · 읽기만)
   판: 반지하 Day 0(8b2c_banjiha · 세이브 읽기만) → 코드 놓기 손잡이로 시루 하나 → 손가락이 짚는 것(.hintTarget)을 코드로 눌러 첫 수확까지 걷는다
       (바닥 단추 거두기 · 심기 · 물을 먼저 · 손가락이 점을 짚거나 없으면 [다음 날] · 창(.pop)은 주 단추 · 대사는 넘긴다 — 몬스테라 대사는 줄마다 그림을 적고 사진)
   ㉮ 몬스테라 도착 대사가 섰다(그림 src 가 ev_monstera_arrive_v2.jpg)
   ㉯ 그 첫 줄에 그림 카드가 켜져 있다(#sceneArt.on) · 그림을 실제로 받았다(naturalWidth > 0 · onerror 없음)
   ㉰ 그림 카드가 화면 안 · 크기 120px 넘음 · 대사 상자와 안 겹침
   ── 12-16 총괄 «초상이 그림을 안 가린다 · [건너뛰기]가 맨 위»(monsteraArrived 첫째 · 셋째 줄 + varieSeen 첫 줄 · varieSeen 은 진단 손잡이 __dlgOpen)
   ㉱ 그림이 켜진 줄에서 큰 초상(#dlgFace)이 그림과 겹치는 넓이 0(감췄거나 비킴)
   ㉲ 그 줄에서 [건너뛰기]가 화면 안 · 다섯 점(가운데 · 네 귀) 다 맨 위
   ㉳ [건너뛰기]를 진짜 마우스로 한 번 누르면 그림 대사가 닫힌다
   ㉴ 그림 없는 대사(큰 초상이 선 첫 줄): 초상이 선다 · [건너뛰기] 맨 위 — 자리 수는 앞뒤 판 기록과 사진으로 견준다
   ㉵ 그림을 못 받은 판(onerror)에서 그림이 꺼지고 초상이 돌아온다
   예외 0 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9451', OUT = process.env.OUT || null;
const SAVE = process.env.SAVE || 'C:/Users/pc/byeot-core-keep/runs/f2r1/old/8b2c_banjiha.json';
const W = Number(process.env.W || 390), MAXSTEP = Number(process.env.MAXSTEP || 160);
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d ? '  → ' + d : ''}`); if (!c) bad++; return c; };
const exc = [];
const t00 = Date.now();
const page = await launch({ width: W, height: 844, dpr: 2 });
page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0].slice(0, 200)); });
await page.send('Runtime.enable');
await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__byeotSkipDayAnim=true;` });
const J = async (js) => JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify(await (${js})); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true, 120000));
const raw = fs.readFileSync(SAVE, 'utf8');
await page.goto(`${BASE}/data/balance/homes.json`);
await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(raw)}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
await page.goto(`${BASE}/game.html`); await page.waitFor('window.__byeotBooted === true', 300000, 500); await page.waitFor('!!window.__rv', 240000, 500); await sleep(4000);
const build = await J(`(document.querySelector('meta[name="byeot-build"]')||{}).content || null`);
console.log(`판 ${W}×844 · 도장 ${build} · ${((Date.now() - t00) / 1000).toFixed(1)}초`);
const ART = `(()=>{ const b=document.getElementById('sceneArt'), i=document.getElementById('sceneArtImg'), d=document.getElementById('dlgBox'), t=document.getElementById('dlgText');
  const r = b ? b.getBoundingClientRect() : null, dr = d ? d.getBoundingClientRect() : null, cs = b ? getComputedStyle(b) : null;
  return { talking: document.getElementById('stage').classList.contains('talking'), text: t ? (t.textContent||'').trim().slice(0, 40) : null,
    on: !!(b && b.classList.contains('on')), src: i ? i.dataset.src || null : null, bad: i ? i.dataset.bad || '' : '', nw: i ? i.naturalWidth : 0, done: i ? i.complete : null,
    opacity: cs ? Number(cs.opacity) : null, rect: r ? { l: Math.round(r.left), t: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } : null,
    dlg: dr ? { t: Math.round(dr.top), b: Math.round(dr.bottom) } : null, vw: innerWidth, vh: innerHeight, day: window.__S().day }; })()`;
/* ★ 12-16 총괄 «초상이 그림을 안 가린다 · [건너뛰기]가 맨 위» — 그림 · 얼굴은 손짓을 안 먹으므로(pointer-events:none) 잠깐 먹게 하고 [건너뛰기] 자리 다섯 점의 맨 위를 본다 */
const COVER = `(()=>{ const art=document.getElementById('sceneArt'), f=document.getElementById('dlgFace'), sk=document.getElementById('dlgSkip'), box=document.getElementById('dlgBox');
  const R = e => { const r=e.getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) }; };
  const on = !!(art && art.classList.contains('on')), fc = f ? getComputedStyle(f) : null;
  const faceVis = !!(f && fc.display !== 'none' && fc.visibility !== 'hidden' && Number(fc.opacity) > 0.05 && f.getBoundingClientRect().width > 0 && fc.backgroundImage && fc.backgroundImage !== 'none');
  const noface = !!(box && box.classList.contains('noface'));
  const ar = art ? R(art) : null, fr = f ? R(f) : null, sr = sk ? R(sk) : null;
  const inter = (a, b) => a && b ? Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t)) : 0;
  const faceOverArt = on && faceVis && !noface ? inter(fr, ar) : 0;
  const keep = [art ? art.style.pointerEvents : '', f ? f.style.pointerEvents : ''];
  const artLive = on && Number(getComputedStyle(art).opacity) > 0.5;   /* 꺼진 그림(opacity 0)은 안 보이므로 맨 위 셈에서 뺀다 */
  if (artLive) art.style.pointerEvents = 'auto'; if (f) f.style.pointerEvents = 'auto';
  const pts = sr && sr.w > 0 ? [[(sr.l + sr.r) / 2, (sr.t + sr.b) / 2], [sr.l + 6, sr.t + 6], [sr.r - 6, sr.t + 6], [sr.l + 6, sr.b - 6], [sr.r - 6, sr.b - 6]] : [];
  const top = pts.map(([x, y]) => { const e = document.elementFromPoint(x, y); return !!(e && e.closest && e.closest('#dlgSkip')); });
  if (art) art.style.pointerEvents = keep[0]; if (f) f.style.pointerEvents = keep[1];
  const skVis = !!(sk && getComputedStyle(sk).display !== 'none' && getComputedStyle(sk).visibility !== 'hidden');
  return { on, faceVis, noface, faceOverArt, face: fr, art: ar, skip: sr, skVis, skipTop: top, skipIn: !!(sr && sr.l >= 0 && sr.t >= 0 && sr.r <= innerWidth && sr.b <= innerHeight),
    text: ((document.getElementById('dlgText') || {}).textContent || '').trim().slice(0, 24) }; })()`;
const covers = [];   /* [이름, COVER] — 그림 줄 */
let noart = null;    /* 그림 없는 대사 첫 줄(큰 초상이 있는 줄) */
/* 첫 시루 — 코드 놓기 손잡이(첫 판은 시루가 놓여야 [다음 날]이 선다) */
{ const r = await J(`(async()=>{ const S=window.__S(); const tries=[]; for (const id of ['banjiha-dresser:1','banjiha-dresser:0','banjiha-desk:0']) { const q=window.__byeotCommitPlace('beansprout', id); tries.push([id, q && q.ok]); if (q && q.ok) break; } await new Promise(res=>setTimeout(res, 800)); return tries; })()`);
  console.log(`  · 코드 시루 놓기 ${JSON.stringify(r)}`); }
const seen = [];
let first = null, lines = 0, step = 0, lastDay = -1;
for (; step < MAXSTEP; step++) {
  const a = await J(ART);
  if (a.day !== lastDay) { console.log(`  · Day ${a.day} (걸음 ${step} · ${((Date.now() - t00) / 1000).toFixed(0)}초)`); lastDay = a.day; }
  if (a.talking) {
    if (/ev_monstera_arrive/.test(a.src || '') || (first && lines < 12)) {
      if (!first) { await sleep(900); const b = await J(ART); first = b; if (OUT) await page.shot(`${OUT}/${W}_monstera_arrive_line1.png`); console.log(`  · 몬스테라 대사 첫 줄 ${JSON.stringify(b)}`);
        const c = await J(COVER); covers.push(['monsteraArrived 첫 줄', c]); console.log(`  · 첫 줄 가림 ${JSON.stringify(c)}`); }
      else if (lines === 2) { await sleep(700); const c = await J(COVER); covers.push(['monsteraArrived 셋째 줄', c]); if (OUT) await page.shot(`${OUT}/${W}_monstera_arrive_line3.png`); console.log(`  · 셋째 줄 가림 ${JSON.stringify(c)}`); }
      seen.push({ text: a.text, on: a.on, src: a.src }); lines++;
    } else if (first) break;
    else if (!noart && !a.on) {   /* 그림 없는 대사 — 큰 초상이 선 첫 줄을 앞뒤 견줌 사진으로 */
      await sleep(700); const c = await J(COVER);
      if (!c.on && c.faceVis && !c.noface) { noart = c; if (OUT) await page.shot(`${OUT}/${W}_noart_line.png`); console.log(`  · 그림 없는 줄 «${c.text}» 얼굴 ${JSON.stringify(c.face)} · 건너뛰기 ${JSON.stringify(c.skip)} · 맨 위 ${JSON.stringify(c.skipTop)}`); }
    }
    await page.eval(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`, false); await sleep(450);
    continue;
  }
  if (first) break;
  const pop = await J(`(()=>{ const p=document.querySelector('.pop.on, #detail.on'); if(!p) return null; const b=p.querySelector('.go,button.primary') || p.querySelector('#dClose,button'); if(b) b.click(); return p.id + ':' + (b ? (b.textContent||'').trim().slice(0,12) : '-'); })()`);
  if (pop) { await sleep(700); continue; }
  const act = await J(`(()=>{ const vis = id => { const e=document.getElementById(id); if (!e || e.disabled) return null; const r=e.getBoundingClientRect(); return (r.width>0 && r.height>0 && getComputedStyle(e).display!=='none' && getComputedStyle(e).visibility!=='hidden') ? e : null; };
    for (const id of ['harvestCrop','resow','waterCrop']) { const e = vis(id); if (e) { e.click(); return 'btn:' + id; } }   /* 바닥 단추(거두기 · 심기 · 물) — 방 말풍선은 점 손가락이라 .hintTarget 이 없다 */
    const t=document.querySelector('.hintTarget'); const h=document.getElementById('hint');
    if (t && h && h.classList.contains('on')) { t.click(); return 'finger:' + (t.id || (t.textContent||'').trim().slice(0,14)); }
    const n=document.getElementById('next'); if (n && !n.disabled) { n.click(); return 'next'; } return null; })()`);
  if (step % 10 === 0 || /finger|btn/.test(act || '')) console.log(`    걸음 ${step}: ${act}`);
  await sleep(900);
}
console.log(`  · 몬스테라 대사 줄 ${seen.length}: ${JSON.stringify(seen.slice(0, 8))}`);
ok(!!first, `㉮ 몬스테라 도착 대사가 섰다(그림 src ev_monstera_arrive_v2)`, first ? first.src : `걸음 ${step} · Day ${lastDay}`);
if (first) {
  ok(first.on && first.opacity > 0.9 && !first.bad && first.nw > 0 && /ev_monstera_arrive_v2\.jpg$/.test(first.src || ''), `㉯ 첫 줄에 그림 카드가 켜져 있고 그림을 받았다(naturalWidth ${first.nw})`, JSON.stringify({ on: first.on, opacity: first.opacity, bad: first.bad, nw: first.nw, src: first.src }));
  const r = first.rect || {};
  ok(r.w > 120 && r.h > 120 && r.l >= 0 && r.t >= 0 && r.l + r.w <= first.vw && (!first.dlg || r.t + r.h <= first.dlg.t + 12), `㉰ 그림 카드가 화면 안 · 120px 넘음 · 대사 상자 위`, JSON.stringify({ rect: r, dlg: first.dlg, vw: first.vw }));
  ok(seen.every(x => x.on), `㉯ 몬스테라 대사 줄마다 그림이 켜져 있다(${seen.length}줄)`, JSON.stringify(seen.filter(x => !x.on).slice(0, 3)));
}
/* ② 다른 그림 대본(varieSeen · 진단 손잡이 __dlgOpen) — 가림 · [건너뛰기] 진짜 마우스 한 번 · 그림을 못 받은 판(onerror) */
const talkEnd = async (max = 40) => { for (let i = 0; i < max; i++) { const t = await J(`document.getElementById('stage').classList.contains('talking')`); if (t !== true) return i;
  await page.eval(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`, false); await sleep(350); } return max; };
const mev = (type, x, y, buttons) => page.send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', buttons, clickCount: 1 });
let skipTap = null, errC = null, o2 = null;
if (first) {
  console.log(`  · 남은 대사 넘김 ${await talkEnd()}`); await sleep(800);
  const o1 = await J(`window.__dlgOpen('varieSeen')`);
  try { await page.waitFor(`/ev_first_varie/.test((window.__sceneArt()||{}).src||'') && window.__sceneArt().on && document.getElementById('sceneArtImg').naturalWidth > 0`, 15000, 300); }
  catch (e) { console.log(`  · varieSeen 그림 기다림 탈 ${e.message}`); }
  await sleep(800);
  const vs = await J(COVER); covers.push(['varieSeen 첫 줄', vs]);
  console.log(`  · varieSeen 열기 ${JSON.stringify(o1)} · 그림 ${JSON.stringify(await J(`window.__sceneArt()`))} · 가림 ${JSON.stringify(vs)}`);
  if (OUT) await page.shot(`${OUT}/${W}_varie_line1.png`);
  if (vs.skip && vs.skip.w > 0) {
    const x = (vs.skip.l + vs.skip.r) / 2, y = (vs.skip.t + vs.skip.b) / 2;
    await mev('mouseMoved', x, y, 0); await mev('mousePressed', x, y, 1); await sleep(60); await mev('mouseReleased', x, y, 0); await sleep(1200);
    skipTap = await J(`({ talking: document.getElementById('stage').classList.contains('talking'), art: window.__sceneArt(), text: ((document.getElementById('dlgText')||{}).textContent||'').trim().slice(0,24) })`);
    console.log(`  · [건너뛰기] 한 번 누른 뒤 ${JSON.stringify(skipTap)}`);
  }
  /* 그림을 못 받은 판 — 다시 열고 그림 주소를 없는 것으로 바꿔 onerror 를 일으킨다 */
  await talkEnd(); await sleep(600);
  /* 같은 대본은 다시 안 열린다(dlgOpen → false · 실측) — 그림이 걸리는 다른 대본을 차례로 열어 본다 */
  for (const id of ['neighborOrder', 'shopOpen', 'ppTradeDone', 'alAsleepCorms']) {
    const r = await J(`window.__dlgOpen('${id}')`); await sleep(1200);
    const st = await J(`({ talking: document.getElementById('stage').classList.contains('talking'), art: window.__sceneArt() })`);
    console.log(`  · 다른 그림 대본 열기 ${id} → ${JSON.stringify(r)} · ${JSON.stringify(st)}`);
    if (st.talking && st.art && st.art.on) { o2 = id; break; }
    await talkEnd();
  }
  if (o2) { const pre2 = await J(COVER); console.log(`  · ${o2} 첫 줄 ${JSON.stringify({ on: pre2.on, faceVis: pre2.faceVis, noface: pre2.noface, face: pre2.face, text: pre2.text })}`); }
  await J(`(()=>{ const i=document.getElementById('sceneArtImg'); i.src = './assets/illust/__probe_none__.jpg'; return 1; })()`); await sleep(1500);
  errC = await J(COVER); console.log(`  · 그림 못 받은 뒤 ${JSON.stringify({ on: errC.on, faceVis: errC.faceVis, noface: errC.noface, text: errC.text })}`);
  if (OUT) await page.shot(`${OUT}/${W}_onerror_${o2}.png`);
  await talkEnd();
}
ok(covers.length === 3, `그림 줄 셋을 쟀다(monsteraArrived 첫째 · 셋째 · varieSeen 첫 줄 · ${covers.length})`);
for (const [n, c] of covers) ok(!c.탈 && c.on && c.faceOverArt === 0, `㉱ ${n}: 큰 초상이 그림을 안 가린다`, JSON.stringify({ on: c.on, faceVis: c.faceVis, 겹침px: c.faceOverArt, face: c.face, art: c.art, 탈: c.탈 }));
for (const [n, c] of covers) ok(!c.탈 && c.skVis && c.skipIn && c.skipTop.length === 5 && c.skipTop.every(Boolean), `㉲ ${n}: [건너뛰기]가 화면 안 · 다섯 점 다 맨 위`, JSON.stringify({ skip: c.skip, top: c.skipTop }));
ok(!!skipTap && !skipTap.탈 && (!skipTap.talking || !skipTap.art.on), `㉳ [건너뛰기] 진짜 누름 한 번에 그림 대사가 닫힌다`, JSON.stringify(skipTap));
ok(!!noart && noart.faceVis && !noart.on && noart.skipTop.every(Boolean), `㉴ 그림 없는 대사: 큰 초상이 선다 · [건너뛰기] 맨 위(자리 수는 앞뒤 판 기록으로 견줌)`, JSON.stringify(noart && { text: noart.text, face: noart.face, skip: noart.skip }));
ok(!!o2 && !!errC && !errC.탈 && !errC.on && errC.faceVis && !errC.noface, `㉵ 그림을 못 받으면(onerror) 그림이 꺼지고 큰 초상이 돌아온다(${o2})`, JSON.stringify(errC && { on: errC.on, faceVis: errC.faceVis, noface: errC.noface, face: errC.face, 탈: errC.탈 }));
ok(exc.length === 0, `처리 안 된 예외 0(${exc.length})`, exc.slice(0, 3).join(' / '));
console.log(`  · 걸린 시간 ${((Date.now() - t00) / 1000).toFixed(1)}초`);
try { await page.close(); } catch (e) { void e; }
console.log(`probe_scene_monstera: ${bad ? '빨강 ' + bad : '다 통과'}`);
process.exit(bad ? 1 : 0);
