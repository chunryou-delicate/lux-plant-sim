/* tools/probe_m2_tray.mjs — 비판 10 m2(총괄 12-16): 가방의 새싹 재배판(무순)을 누르면 «어둠 — 무순엔 안 맞음» 자리에 서고 손가락이 [확인]을 짚었다(A · Day 17 · tray1 · tray3 · tray4)
   판: SAVE(기본 big_g_d16 · 반지하 Day 16 · 재배판 하나 책상 · 세이브 읽기만) → 상점 창으로 재배판 1개 주문(사람 손 그대로) → [다음 날]로 받을 때까지 → 가방 재배판 칸을 누름
   ㉮ 누른 뒤 고른 자리의 빛 낱말이 «안 맞음»(tone bad)이 아니다 — 맞는 빈 이름 자리가 있는 판(손잡이 __byeotCropBandSlot 이 있으면 «있다»도 단언)
   ㉯ «안 맞음» 자리면 손가락이 [확인](#placeOk)을 안 짚는다 — [다시 옮기기]로 바닥 구석(어두운 데)까지 진짜 마우스로 끌어 놓고 잰다
   ㉰ 맞는 자리에서는 손가락이 [확인]을 짚는다(예전 길 그대로)
   예외 0 */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9451', OUT = process.env.OUT || null;
const SAVE = process.env.SAVE || 'C:/Users/pc/byeot-core-keep/runs/f2r1/d2/big_g/big_g_d16.json';
const W = Number(process.env.W || 390);
if (OUT) fs.mkdirSync(OUT, { recursive: true });
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d ? '  → ' + d : ''}`); if (!c) bad++; return c; };
const exc = [];
const t00 = Date.now();
const page = await launch({ width: W, height: 844, dpr: 2 });
page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0].slice(0, 200)); });
await page.send('Runtime.enable');
await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__byeotSkipDayAnim=true;` });
const J = async (js) => JSON.parse(await page.eval(`(async()=>{ try { return JSON.stringify(await (${js})); } catch(e) { return JSON.stringify({탈:e.message}); } })()`, true, 120000));
await page.goto(`${BASE}/data/balance/homes.json`);
await page.eval(`(()=>{ localStorage.clear(); localStorage.setItem('byeot/save/1', ${JSON.stringify(fs.readFileSync(SAVE, 'utf8'))}); localStorage.setItem('byeot.guideSeen','1'); return 1; })()`, false);
await page.goto(`${BASE}/game.html`); await page.waitFor('window.__byeotBooted === true', 300000, 500); await page.waitFor('!!window.__rv', 240000, 500); await sleep(4000);
const talk = async (max = 160) => { for (let i = 0; i < max; i++) { const t = await J(`document.getElementById('stage').classList.contains('talking')`); if (t !== true) return i;
  await page.eval(`(()=>{ const b=document.getElementById('dlgBox'); if(b) b.click(); return 1; })()`, false); await sleep(220); } return max; };
const pops = async () => { for (let k = 0; k < 6; k++) { const p = await J(`(()=>{ const p=document.querySelector('.pop.on, #detail.on'); if(!p) return null; const b=p.querySelector('.go,button.primary') || p.querySelector('#dClose,button'); if(b) b.click(); return p.id; })()`); if (!p) return k; await sleep(700); await talk(); } return 6; };
await talk(); await pops(); await talk();
const SHOP = `(()=>{ const S=window.__S(), s=S.shop||{}; return { day: S.day, room: S.home && S.home.room, tray: (s.stock||{}).sprout_tray || 0, orders: (s.orders||[]).map(o=>o.itemId+'×'+o.qty+'@'+o.arrivesOnDay) }; })()`;
console.log(`판 ${W}×844 · ${((Date.now() - t00) / 1000).toFixed(1)}초 · ${JSON.stringify(await J(SHOP))}`);
/* 재배판 1개 주문(상점 창 · 사람 손 그대로) */
await J(`(()=>{ window.__byeotSheet.open('shop'); return 1; })()`); await sleep(1400);
const op = await J(`(()=>{ const b=document.querySelector('#shopList [data-buy="sprout_tray"]'); if(!b) return 'no-row'; if (b.disabled) return 'off'; b.scrollIntoView({block:'nearest'}); b.click(); return 'ok'; })()`); await sleep(1300);
if (op === 'ok') { await J(`(()=>{ document.getElementById('buyGo').click(); return 1; })()`); await sleep(1300); await talk(); }
await J(`(()=>{ try { window.__byeotSheet.close(); } catch {} return 1; })()`); await sleep(800);
console.log(`  · 주문 ${op} · ${JSON.stringify(await J(SHOP))}`);
for (let d = 0; d < 4; d++) {
  const s = await J(SHOP); if (s.tray >= 1) break;
  await talk(); await pops();
  await J(`(()=>{ const n=document.getElementById('next'); if (n && !n.disabled) n.click(); return 1; })()`); await sleep(2500);
  await talk(); await pops(); await talk(); await sleep(800);
}
const s1 = await J(SHOP); console.log(`  · 받은 뒤 ${JSON.stringify(s1)}`);
const CB = `(()=>{ const st=document.getElementById('stage'), t=document.querySelector('.hintTarget'), h=document.getElementById('hint');
  const f=document.getElementById('placeConfirmFit'), w=document.getElementById('placeConfirmWarn'), pk=window.__picked||{};
  let band = null; try { band = typeof window.__byeotCropBandSlot === 'function' ? window.__byeotCropBandSlot('musun') : '손잡이 없음'; } catch (e) { band = '탈 ' + e.message; }
  return { confirming: st.classList.contains('confirming'), moving: st.classList.contains('moving'), slot: pk.slotId || null,
    fit: f && f.style.display !== 'none' ? (f.textContent||'').trim() : null, fitBad: !!(f && f.classList.contains('bad') && f.style.display !== 'none'),
    warn: w && w.style.display !== 'none' ? (w.textContent||'').trim() : null,
    finger: h && h.classList.contains('on') && t ? (t.id || t.className || t.tagName) : null, say: (window.__hintLast||{}).say || null, band }; })()`;
const waitHint = async () => { await sleep(1800); return J(CB); };
/* 가방 재배판 칸을 누른다(칸의 빈 곳 = 누르기 길 · §bagslot[data-place]) */
await J(`(()=>{ window.__byeotSheet.open('bag'); return 1; })()`); await sleep(1400);
const tap = await J(`(()=>{ const c=document.querySelector('.bagslot[data-place="musun"]'); if(!c) return 'no-cell'; c.scrollIntoView({block:'nearest'}); c.click(); return 'ok'; })()`);
const a = await waitHint();
console.log(`  · 가방 재배판 누름 ${tap} → ${JSON.stringify(a)}`);
if (OUT) await page.shot(`${OUT}/${W}_tray_tap.png`);
ok(s1.tray >= 1 && tap === 'ok' && a.confirming, `판 섬: 재배판 받음 · 칸 누름 · 확인 바 섬`, JSON.stringify({ tray: s1.tray, tap, confirming: a.confirming }));
const bandOk = a.band === '손잡이 없음' ? null : !!a.band;
ok(a.confirming && !a.fitBad && !/무순엔 안 맞음/.test(a.fit || ''), `㉮ 가방에서 누른 재배판이 «안 맞음» 자리에 안 선다${bandOk === null ? '(손잡이 없음 — 있다 단언 못 함)' : bandOk ? '(맞는 빈 자리 있음)' : '(맞는 빈 자리 없음)'}`, JSON.stringify({ slot: a.slot, fit: a.fit, band: a.band }));
if (!a.fitBad) ok(a.finger === 'placeOk', `㉰ 맞는 자리에서는 손가락이 [확인]`, JSON.stringify({ finger: a.finger, say: a.say }));
/* ㉯ «안 맞음» 자리 — 지금 자리가 맞으면 [다시 옮기기]로 바닥 구석(왼쪽 아래 · §provisionalSpot ① 첫 점)까지 끈다(상대 끌기 · 진짜 마우스) */
let b = a;
if (a.confirming && !a.fitBad) {
  const mev = (type, x, y, buttons) => page.send('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', buttons, clickCount: 1 });
  /* [다시 옮기기]는 진짜 마우스로 — 손가락이 [확인]을 짚는 동안은 울타리가 세 번째 누름에 풀어 준다(사람 손 그대로) */
  let go = null;
  for (let k = 1; k <= 4 && !go; k++) {
    const r = await J(`(()=>{ const g=document.getElementById('placeAgain'); if(!g) return null; const q=g.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2, w: q.width }; })()`);
    if (!r || !r.w) break;
    await mev('mouseMoved', r.x, r.y, 0); await mev('mousePressed', r.x, r.y, 1); await sleep(50); await mev('mouseReleased', r.x, r.y, 0); await sleep(700);
    if (await J(`document.getElementById('stage').classList.contains('moving')`)) go = k;
  }
  console.log(`  · [다시 옮기기] 누름 ${go ? go + '번째에 옮기기 섬' : '안 섬'}`);
  const pts = await J(`(()=>{ const c=document.getElementById('roomCanvas').getBoundingClientRect(); const pk=window.__picked; const p=window.__rv.screenPosOf(pk.slotId);
    return { from: { x: c.left + p.x, y: c.top + p.y }, c: { l: c.left, t: c.top, w: c.width, h: c.height } }; })()`);
  if (go && pts && pts.from) {
    /* 끌기는 손가락(터치) — 옮기기 끌기는 터치로 잰 자들과 같은 손(probe_bagdrag_commit) */
    try { await page.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 }); } catch (e) { console.log('  · 터치 흉내 탈 ' + e.message); }
    const { from } = pts; const tp = (x, y) => [{ x: Math.round(x), y: Math.round(y), radiusX: 12, radiusY: 12, force: 1, id: 1 }];
    await page.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: tp(from.x, from.y) }); await sleep(80);
    /* 바닥 구석 후보(§provisionalSpot ① 네 점 + 둘레) 차례로 — 받는 점(__drag.best.ok)이 서면 거기서 뗀다 */
    let cur = { ...from }, hitAt = null;
    for (const [fx, fy] of [[0.20, 0.80], [0.80, 0.80], [0.28, 0.70], [0.72, 0.70], [0.35, 0.85], [0.65, 0.85], [0.50, 0.78], [0.25, 0.62]]) {
      const tg = { x: pts.c.l + pts.c.w * fx, y: pts.c.t + pts.c.h * fy };
      for (let i = 1; i <= 8; i++) { await page.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: tp(cur.x + (tg.x - cur.x) * i / 8, cur.y + (tg.y - cur.y) * i / 8) }); await sleep(35); }
      cur = tg; await sleep(150);
      const bs = await J(`(()=>{ const b=window.__drag.best; return b ? { ok: !!b.ok, on: b.onUid || null } : null; })()`);
      if (bs && bs.ok && !bs.on) { hitAt = { fx, fy, ...bs }; break; }
    }
    console.log(`  · 끌어 받는 점 ${JSON.stringify(hitAt)}`);
    await page.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  b = await waitHint();
  console.log(`  · [다시 옮기기] → 바닥 구석으로 끔 ${JSON.stringify(pts)} → ${JSON.stringify(b)}`);
  if (OUT) await page.shot(`${OUT}/${W}_tray_dark.png`);
}
ok(b.confirming && b.fitBad, `㉯ 판 섬: «안 맞음» 자리 확인 바`, JSON.stringify({ confirming: b.confirming, fit: b.fit }));
if (b.fitBad) ok(b.finger !== 'placeOk', `㉯ «안 맞음» 자리에서 손가락이 [확인]을 안 짚는다(${b.finger})`, JSON.stringify({ finger: b.finger, say: b.say, fit: b.fit }));
ok(exc.length === 0, `처리 안 된 예외 0(${exc.length})`, exc.slice(0, 3).join(' / '));
console.log(`  · 걸린 시간 ${((Date.now() - t00) / 1000).toFixed(1)}초`);
try { await page.close(); } catch (e) { void e; }
console.log(`probe_m2_tray: ${bad ? '빨강 ' + bad : '다 통과'}`);
process.exit(bad ? 1 : 0);
