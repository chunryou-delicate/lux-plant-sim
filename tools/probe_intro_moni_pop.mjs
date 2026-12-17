/* tools/probe_intro_moni_pop.mjs — 새 판 인트로에서 방 안 몬이가 «— 뿅!» 줄에 나타나나(core 12-16 · 총괄 04:27 P1)
   판: 새 프로필(세이브 없음 · 인트로가 서는 판) · W×H(기본 390×844) · 사람 손은 대사 넘기기 · [건너뛰기] · 새로 고침뿐
   ㉮ 첫 줄 «…불도 잘 안 드는 방이네.»: 방 안 몬이가 안 보인다(몬이가 있고 root.visible 거짓)
   ㉯ «— 뿅!» 줄: 몬이가 보이고 0.25초 안팎 톡 커진다(누른 직후 크기 < 1 · 0.6초 뒤 1) · 주인공 곁(1m 안) · 화면 안 · 대사 창 위
   ㉰ «— 뿅!» 뒤 줄과 인트로 끝: 늘 보인다
   ㉱ [건너뛰기] 판(첫 줄에서 누름): 몬이가 보인다
   ㉲ 새로 고침 판(첫 줄에서 다시 읽음): 몬이가 보인다(인트로가 다시 서면 «뿅» 앞이라 숨는 것은 괜찮다 — 그 판은 적고 «뿅»에서 보이나 잰다)
   ㉳ 움직임 줄이기(prefers-reduced-motion) 판: «— 뿅!» 누른 직후 크기 1
   ㉴ 예외 0
   환경: BYEOT_URL · W · H · OUT(사진 폴더) */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9451';
const W = Number(process.env.W || 390), H = Number(process.env.H || (W <= 360 ? 800 : 844));
const OUT = process.env.OUT || null;
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d ? '  → ' + d : ''}`); if (!c) bad++; return c; };
const page = await launch({ width: W, height: H, dpr: 2 });
const exc = [];
page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0].slice(0, 200)); });
await page.send('Runtime.enable');
const ST = `(()=>{ const rv = window.__rv; const t = ((document.getElementById('dlgText') || {}).textContent || '').slice(0, 30);
  const dlgEl = document.getElementById('dlg'); const dlgOn = !!(dlgEl && getComputedStyle(dlgEl).display !== 'none') && document.getElementById('stage').classList.contains('talking');
  const im = window.__byeotIntroMoni ? window.__byeotIntroMoni() : null;
  let mo = null, me = null, body = null, dlgTop = null, cw = null;
  try { const ch = (rv && rv.characters && rv.characters()) || []; const a = ch.find(c => c.id === 'moni'), b = ch.find(c => c.id === 'jachwi');
    if (a) mo = { x: +a.pos.x.toFixed(2), z: +a.pos.z.toFixed(2) }; if (b) me = { x: +b.pos.x.toFixed(2), z: +b.pos.z.toFixed(2), walking: b.walking };
    const cv = document.getElementById('roomCanvas').getBoundingClientRect(); cw = Math.round(cv.width);
    const db = document.getElementById('dlgBox').getBoundingClientRect(); dlgTop = db.height > 0 ? Math.round(db.top - cv.top) : Math.round(cv.height);
    if (a && rv.worldToScreen) { let l = 1e9, r = -1e9, tt = 1e9, bb = -1e9;
      for (const x of [a.pos.x - 0.17, a.pos.x + 0.17]) for (const y of [0, 0.62]) for (const z of [a.pos.z - 0.17, a.pos.z + 0.17]) { const q = rv.worldToScreen(x, y, z); if (!q) continue; l = Math.min(l, q.x); r = Math.max(r, q.x); tt = Math.min(tt, q.y); bb = Math.max(bb, q.y); }
      body = { l: Math.round(l), r: Math.round(r), t: Math.round(tt), b: Math.round(bb) }; } } catch (e) { }
  return JSON.stringify({ t, dlgOn, im, mo, me, body, dlgTop, cw, seen: (window.__dlgLog || []).map(x => x.id).slice(0, 6) }); })()`;
const st = async () => { try { return JSON.parse(await page.eval(ST, false)); } catch (e) { return { err: String(e && e.message || e) }; } };
const shot = async (name) => { if (!OUT) return; try { fs.mkdirSync(OUT, { recursive: true }); const r = await page.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${OUT}/${name}_${W}.png`, Buffer.from(r.data, 'base64')); console.log(`   사진 ${OUT}/${name}_${W}.png`); } catch (e) { console.log('   사진 탈 ' + e.message); } };
const waitFor = async (pred, ms = 90000, stillMs = 1200) => { const t0 = Date.now(); let v = null, last = null, still = 0;
  while (Date.now() - t0 < ms) { v = await st(); if (pred(v)) { const k = JSON.stringify([v.t, v.mo, v.me, v.im && v.im.rv && v.im.rv.visible]); if (k === last) { still += 250; if (still >= stillMs) return v; } else { still = 0; last = k; } } await sleep(250); }
  return v; };
const tapBox = async () => { await page.eval(`(()=>{ document.getElementById('dlgBox').click(); return 1; })()`, false); };
const vis = v => !!(v && v.im && v.im.rv && v.im.rv.exists && v.im.rv.visible);
const fresh = async (rm) => {
  await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: rm ? 'reduce' : 'no-preference' }] }).catch(() => { });
  await page.goto(`${BASE}/data/balance/homes.json`);
  await page.eval(`(()=>{ localStorage.clear(); return 1; })()`, false);
  /* ★ 12-18 core(총괄 01:5x · b11all253 ㉳ 빨강) — A9(4f8880ba) 뒤로 게임 밖 localStorage.clear() 는 덧 벌(IndexedDB 'byeot'/'kv' 'save')을 못 지운다(§wrapSaveWipes 는 게임 쪽에만)
       ⇒ 같은 크롬 둘째 새 판(㉳)이 앞 판을 되살려 인트로가 안 열렸다 · 덧 벌 'save' 칸 하나를 비운다(§saveWipeMark 가 덧 벌에 하는 것과 같음 · test_monthly p50 과 같은 손) */
  await page.eval(`new Promise(res => { let rq; try { rq = indexedDB.open('byeot', 1); } catch (e) { res(0); return; }
    rq.onupgradeneeded = () => { try { rq.transaction.abort(); } catch (e) { void e; } };
    rq.onerror = () => res(0);
    rq.onsuccess = () => { const db = rq.result; if (!db.objectStoreNames.contains('kv')) { db.close(); res(0); return; }
      const tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').delete('save'); tx.oncomplete = () => { db.close(); res(1); }; tx.onerror = () => { db.close(); res(0); }; }; })`, true);
  page.send('Page.navigate', { url: `${BASE}/game.html` }).catch(() => { });
  return waitFor(v => v && v.dlgOn && /불도/.test(v.t || '') && v.im && v.im.rv && v.im.rv.exists && v.mo && v.me, 90000, 1500);
};
/* ① 첫 줄 → «뿅» → 그 뒤 → 끝 */
let v = await fresh(false);
console.log(`판 ${W}×${H} · 첫 줄 «${v && v.t}» · ${JSON.stringify(v && v.im)} · 주인공 ${JSON.stringify(v && v.me)} · 몬이 ${JSON.stringify(v && v.mo)}`);
await shot('moni_line1');
ok(!!(v && /불도/.test(v.t || '')), `㉮ 첫 줄이 섰다(${W})`, v && v.t);
ok(!!(v && v.im && v.im.rv && v.im.rv.exists && !v.im.rv.visible), `㉮ 첫 줄: 방 안 몬이가 안 보인다(${W})`, JSON.stringify(v && v.im));
let popScale = null, guard = 0;
while (guard++ < 6) { v = await st(); if (/뿅/.test(v.t || '')) break;
  ok(!vis(v), `㉮ «뿅» 앞 줄 «${(v.t || '').slice(0, 14)}»: 몬이가 안 보인다(${W})`, JSON.stringify(v.im && v.im.rv));
  await tapBox(); await sleep(60); v = await st(); if (/뿅/.test(v.t || '')) { popScale = v.im && v.im.rv ? v.im.rv.scale : null; break; } await sleep(500); }
const atPop = await waitFor(x => /뿅/.test(x.t || '') && vis(x), 8000, 600);
console.log(`   «뿅» 줄 · 누른 직후 크기 ${popScale} · 멎은 뒤 ${JSON.stringify(atPop && atPop.im)} · 몬이 ${JSON.stringify(atPop && atPop.mo)} · 화면 ${JSON.stringify(atPop && atPop.body)}`);
await shot('moni_pop');
ok(!!(atPop && /뿅/.test(atPop.t || '')), `㉯ «— 뿅!» 줄이 섰다(${W})`, atPop && atPop.t);
ok(vis(atPop), `㉯ «— 뿅!» 줄: 몬이가 보인다(${W})`, JSON.stringify(atPop && atPop.im));
ok(popScale != null && popScale < 0.999, `㉯ 나타날 때 톡 커진다(누른 직후 크기 < 1)(${W})`, String(popScale));
ok(!!(atPop && atPop.im && atPop.im.rv && atPop.im.rv.scale === 1), `㉯ 0.6초 뒤 크기 1(${W})`, String(atPop && atPop.im && atPop.im.rv && atPop.im.rv.scale));
const dd = atPop && atPop.mo && atPop.me ? Math.hypot(atPop.mo.x - atPop.me.x, atPop.mo.z - atPop.me.z) : 99;
ok(dd <= 1.0, `㉯ 주인공 곁(1m 안)(${W})`, dd.toFixed(2) + 'm');
const b = atPop && atPop.body;
ok(!!(b && b.l >= 0 && b.r <= atPop.cw && b.t >= 0 && b.b <= atPop.dlgTop - 2), `㉯ 몬이가 화면 안 · 대사 창 위(${W})`, JSON.stringify(b));
await tapBox(); await sleep(700); v = await st();
ok(vis(v), `㉰ «뿅» 다음 줄 «${(v.t || '').slice(0, 12)}»: 보인다(${W})`, JSON.stringify(v.im));
await page.eval(`(()=>{ document.getElementById('dlgSkip').click(); return 1; })()`, false);
const end1 = await waitFor(x => !x.dlgOn || !/^(…뭐야|놀랐지|\\*|식물신|있어)/.test(x.t || ''), 8000, 800);
ok(vis(end1), `㉰ 인트로 끝: 보인다(${W})`, JSON.stringify(end1 && end1.im));
/* ② [건너뛰기] 판 */
v = await fresh(false);
await page.eval(`(()=>{ document.getElementById('dlgSkip').click(); return 1; })()`, false);
const sk = await waitFor(x => !/불도|엄마|어떻게 살지/.test(x.t || '') || !x.dlgOn, 10000, 1200);
console.log(`   건너뛰기 뒤 · 대사 «${sk && sk.dlgOn ? sk.t : '(닫힘)'}» · ${JSON.stringify(sk && sk.im)}`);
await shot('moni_skip');
ok(vis(sk), `㉱ [건너뛰기] 판: 몬이가 보인다(${W})`, JSON.stringify(sk && sk.im));
/* ③ 새로 고침 판 */
v = await fresh(false);
await page.eval(`(()=>{ try { window.dispatchEvent(new Event('pagehide')); } catch (e) { } return 1; })()`, false);
await sleep(300);
page.send('Page.reload', {}).catch(() => { });
await sleep(1500);
const rl = await waitFor(x => x.im && x.im.rv && x.im.rv.exists && x.mo && x.me, 90000, 2000);
console.log(`   새로 고침 뒤 · 대사 ${rl && rl.dlgOn ? '«' + rl.t + '»' : '(없음)'} · ${JSON.stringify(rl && rl.im)}`);
await shot('moni_reload');
if (rl && rl.dlgOn && rl.im && rl.im.phase === 'hidden') {
  console.log('   (새로 고침 판에 인트로가 다시 섰다 — «뿅» 앞이라 숨는다 · «뿅»까지 넘겨 잰다)');
  let g = 0; while (g++ < 6) { const x = await st(); if (/뿅/.test(x.t || '')) break; await tapBox(); await sleep(600); }
  const rp = await waitFor(x => /뿅/.test(x.t || '') && vis(x), 8000, 600);
  ok(vis(rp), `㉲ 새로 고침 판(인트로 다시 섬): «뿅»에서 보인다(${W})`, JSON.stringify(rp && rp.im));
} else ok(vis(rl), `㉲ 새로 고침 판: 몬이가 보인다(${W})`, JSON.stringify(rl && rl.im));
/* ④ 움직임 줄이기 판 */
v = await fresh(true);
let rmScale = null; guard = 0;
while (guard++ < 6) { await tapBox(); await sleep(60); v = await st(); if (/뿅/.test(v.t || '')) { rmScale = v.im && v.im.rv ? v.im.rv.scale : null; break; } await sleep(500); }
ok(rmScale === 1 && vis(v), `㉳ 움직임 줄이기 판: «뿅» 누른 직후 크기 1 · 보인다(${W})`, String(rmScale) + ' · ' + JSON.stringify(v && v.im));
ok(exc.length === 0, '㉴ 예외 0', exc.slice(0, 3).join(' | '));
console.log(bad ? `\nprobe_intro_moni_pop: 빨강 ${bad}` : '\nprobe_intro_moni_pop: 다 통과');
await page.close?.();
process.exit(bad ? 1 : 0);
