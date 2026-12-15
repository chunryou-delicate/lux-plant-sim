/* tools/probe_a2_first_load.mjs — A2 친구 시험판 첫 실행 차례(core 12-16 · friend-test-20261216 §2 A2)
   판: 새 프로필(빈 캐시) · 390×844 · 망 MBPS(기본 20Mbps · 지연 60ms) · 사람 손 없음(보기만)
   A 새 판(세이브 없음)
     ㉮ 첫 대사는 방과 주인공이 선 뒤에 보인다(작업 전: 방 없이 덮개 위에 먼저 떴다)
     ㉯ 방이 서기 전에 첫날 안 쓰는 것을 안 받는다 — 몬스테라 GLB · plant_grow.html · 사건/엔딩 그림 · 굶음 그림 · 초상(나 칩 얼굴 빼고)
     ㉰ 불러오기 막대는 줄지 않는다(작업 전: 6% → 4%)
     ㉱ 정착 뒤 늦은 짐이 온다 — 생장 계약이 서서 [다음 날]이 열리고(40초 안) 엔딩 그림 · plant_grow 를 받는다
     ㉲ 대사 차례는 그대로 — 처음 보이는 줄이 서막 «…불도 잘 안 드는 방이네.»
   B 주인공 GLB 가 안 온다(Fetch 로 붙잡음) — ㉳ 덮개가 묶이지 않는다: 방이 선 뒤 25초 안에 덮개가 걷히고 대사가 보인다
   C 모듈 하나가 안 온다(src/game/dialogue.js 붙잡음) — ㉴ 40초 안에 [다시 받기] 단추가 보인다
   D 화분 있는 이어하기 판(SAVE_POT) — ㉵ 생장 창을 방보다 먼저 싣고(예전 그대로) 정착 때 방에 식물이 서 있다
   예외 0(A · D)
   환경: BYEOT_URL · MBPS · SAVE_POT(기본 byeot-core-keep/f2/human_g_d91.json) · ONLY(A B C D 중 고름) */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9451';
const MBPS = Number(process.env.MBPS || 20);
const SAVE_POT = process.env.SAVE_POT || 'C:/Users/pc/byeot-core-keep/f2/human_g_d91.json';
const ONLY = process.env.ONLY || 'ABCD';
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d ? '  → ' + d : ''}`); if (!c) bad++; return c; };
const LATE = [/\/assets\/monstera\//, /plant_grow\.html/, /\/assets\/illust\//, /\/assets\/ui\/gameover\//, /\/portraits\/(?!portrait_jachwi_neutral\.)/];
const POLL = `(()=>{ const st=document.getElementById('stage'), d=document.getElementById('dlg'), bar=document.querySelector('#bootBar>i'), f=document.getElementById('growth'), n=document.getElementById('next'), rb=document.getElementById('bootRetry');
  let ch=null; try { ch = window.__rv && window.__rv.characters ? window.__rv.characters().map(c=>c.id) : null } catch(e) { ch=['ERR'] }
  let pl=null; try { pl = window.__rv && window.__rv.plants ? (window.__rv.plants()||[]).length : null } catch(e) { pl=-1 }
  return JSON.stringify({ t: Math.round(performance.now()), ok: !!(st&&st.classList.contains('room-ok')), loading: !!(st&&st.classList.contains('room-loading')),
    dlg: !!(d && getComputedStyle(d).display!=='none'), text: ((document.getElementById('dlgText')||{}).textContent||'').slice(0,40),
    bar: bar ? parseFloat(bar.style.width) : null, ch, pl, gsrc: f ? (f.getAttribute('src')||'') : null, next: n ? !n.disabled : null,
    retry: !!(rb && getComputedStyle(rb).display!=='none') }) })()`;

async function run(tag, { save = null, hold = null, waitMs = 70000, until = null } = {}) {
  const page = await launch({ width: 390, height: 844, dpr: 2 });
  const exc = [], req = [], t0 = Date.now(); let bytes = 0;
  page.on((method, p) => {
    if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0].slice(0, 200));
    if (method === 'Network.requestWillBeSent') req.push({ url: p.request.url.replace(/^https?:\/\/[^/]+/, ''), at: Date.now() - t0 });
    if (method === 'Network.loadingFinished') bytes += p.encodedDataLength || 0;
    if (method === 'Fetch.requestPaused') { /* 붙잡는다 — 답하지 않는다(안 오는 파일) */ }
  });
  await page.send('Runtime.enable'); await page.send('Network.enable');
  await page.goto(`${BASE}/data/balance/homes.json`);
  await page.eval(`(()=>{ localStorage.clear(); ${save ? `localStorage.setItem('byeot/save/1', ${JSON.stringify(save)});` : ''} return 1; })()`, false);
  if (MBPS) await page.send('Network.emulateNetworkConditions', { offline: false, latency: 60, downloadThroughput: MBPS * 125000, uploadThroughput: 1e6 });
  if (hold) await page.send('Fetch.enable', { patterns: [{ urlPattern: hold, requestStage: 'Request' }] });
  const t1 = Date.now(); req.length = 0;
  page.send('Page.navigate', { url: `${BASE}/game.html` }).catch(() => { });
  const S = []; let first = {};
  const mark = (k, v) => { if (first[k] == null) first[k] = { t: +((Date.now() - t1) / 1000).toFixed(1), MB: +(bytes / 1e6).toFixed(1), ...(v || {}) }; };
  while (Date.now() - t1 < waitMs) {
    let v = null; try { v = JSON.parse(await page.eval(POLL, false)); } catch (e) { void e; }
    if (v) {
      v.at = Date.now() - t1; S.push(v);
      if (v.ok) mark('room');
      if (v.ch && v.ch.includes('jachwi')) mark('hero');
      if (v.dlg) mark('dlg', { ok: v.ok, hero: !!(v.ch && v.ch.includes('jachwi')), text: v.text });
      if (v.ok && !v.loading) mark('overlayGone');
      if (v.gsrc) mark('growthSrc');
      if (v.next) mark('nextOpen');
      if (v.retry) mark('retry');
      if (until && until(first, v)) break;
    }
    await sleep(150);
  }
  const roomAt = first.room ? first.room.t * 1000 : Infinity;
  const early = req.filter(r => r.at - (t1 - t0) < roomAt && LATE.some(re => re.test(r.url)));
  const late = req.filter(r => LATE.some(re => re.test(r.url)));
  console.log(`  [${tag}] 때`, JSON.stringify(first));
  console.log(`  [${tag}] 방 전 받은 «늦출 것» ${early.length}개`, early.slice(0, 6).map(r => r.url).join(' · '));
  try { await page.close(); } catch (e) { void e; }
  return { first, S, early, late, exc };
}

if (ONLY.includes('A')) {
  const A = await run('A', { until: (f, v) => !!(f.nextOpen && f.dlg && f.room && f.hero && f.overlayGone) && v.at / 1000 > Math.max(f.nextOpen.t, f.dlg.t, f.hero.t) + 5 });
  const f = A.first;
  ok(!!f.dlg && !!f.room && !!f.hero && f.dlg.ok === true && f.dlg.hero === true, '㉮ 첫 대사는 방과 주인공이 선 뒤에 보인다', JSON.stringify({ dlg: f.dlg, room: f.room, hero: f.hero }));
  ok(A.early.length === 0, '㉯ 방이 서기 전에 첫날 안 쓰는 것(몬스테라 GLB · plant_grow · 사건 그림 · 굶음 그림 · 초상)을 안 받는다', `${A.early.length}개 ${A.early.slice(0, 4).map(r => r.url).join(' · ')}`);
  const bars = A.S.filter(s => s.loading && s.bar != null).map(s => s.bar); let drop = null;
  for (let i = 1; i < bars.length; i++) if (bars[i] < bars[i - 1] - 0.05) { drop = [bars[i - 1], bars[i]]; break; }
  ok(bars.length > 3 && !drop, '㉰ 불러오기 막대는 줄지 않는다', JSON.stringify({ n: bars.length, drop, first: bars[0], last: bars[bars.length - 1] }));
  const lateGot = ['ev_first_story_end', 'plant_grow.html'].map(k => A.late.some(r => r.url.includes(k)));
  ok(!!f.nextOpen && f.nextOpen.t <= 40 && lateGot.every(Boolean), '㉱ 정착 뒤 늦은 짐이 온다 — [다음 날]이 40초 안에 열리고 엔딩 그림 · plant_grow 를 받는다', JSON.stringify({ nextOpen: f.nextOpen, lateGot }));
  ok(!!f.dlg && /불도 잘 안 드는 방이네/.test(f.dlg.text || ''), '㉲ 처음 보이는 대사는 서막 «…불도 잘 안 드는 방이네.»', JSON.stringify(f.dlg));
  ok(A.exc.length === 0, `[A] 처리 안 된 예외 0(${A.exc.length})`, A.exc.slice(0, 3).join(' / '));
}
if (ONLY.includes('B')) {
  const B = await run('B', { hold: '*hero2*.glb*', waitMs: 75000, until: (f) => f.overlayGone && f.dlg });
  const f = B.first;
  ok(!!f.room && !!f.overlayGone && !!f.dlg && (f.overlayGone.t - f.room.t) <= 25, '㉳ 주인공 GLB 가 안 와도 방이 선 뒤 25초 안에 덮개가 걷히고 대사가 보인다', JSON.stringify({ room: f.room, overlayGone: f.overlayGone, dlg: f.dlg, hero: f.hero || null }));
}
if (ONLY.includes('C')) {
  const C = await run('C', { hold: '*src/game/dialogue.js*', waitMs: 45000, until: (f) => f.retry });
  ok(!!C.first.retry && C.first.retry.t <= 40, '㉴ 모듈 하나가 안 와도 40초 안에 [다시 받기] 단추가 보인다', JSON.stringify({ retry: C.first.retry || null }));
}
if (ONLY.includes('D')) {
  const raw = fs.readFileSync(SAVE_POT, 'utf8');
  const D = await run('D', { save: raw, waitMs: 90000, until: (f) => f.overlayGone && f.room });
  const f = D.first;
  const atSettle = D.S.find(s => s.ok && !s.loading) || {};
  ok(!!f.growthSrc && !!f.room && f.growthSrc.t <= f.room.t && atSettle.pl >= 1, '㉵ 화분 있는 이어하기 판 — 생장 창을 방보다 먼저 싣고 정착 때 방에 식물이 서 있다', JSON.stringify({ growthSrc: f.growthSrc, room: f.room, plantsAtSettle: atSettle.pl }));
  ok(D.exc.length === 0, `[D] 처리 안 된 예외 0(${D.exc.length})`, D.exc.slice(0, 3).join(' / '));
}
console.log(`probe_a2_first_load: ${bad ? '빨강 ' + bad : '다 통과'}`);
process.exit(bad ? 1 : 0);
