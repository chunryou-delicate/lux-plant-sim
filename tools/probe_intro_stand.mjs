/* tools/probe_intro_stand.mjs — 새 판 첫 대사 때 주인공 · 몬이가 초상 · 대사 창 · 할 일 칩 · 손가락에 안 가리나(core 12-16 · 총괄 03:44 P1)
   판: 새 프로필(세이브 없음 · 인트로가 서는 판) · W×H(기본 390×844) · 망 흉내 없음 · 사람 손 없음(보기만)
   ㉮ 첫 대사 «…불도 잘 안 드는 방이네.»가 선 뒤 카메라가 멎으면 주인공 몸(발~1.6m) · 몬이(발~0.62m)가 화면 안 · 대사 창 위
   ㉯ 둘 다 초상(#dlgFace) · 대사 창(#dlgBox) · 할 일 칩(#questChip) · 손가락(#hint) · 코치(#coach)와 안 겹친다
   ㉰ 몬이가 주인공 몸에 절반 넘게 안 가린다
   ㉱ 예외 0
   PICK=1 이면 판정 대신 후보 자리를 적는다(§endingStandRule 같은 자 · window.__byeotEndingStandCands pts) — 옛 자리에서 2.9m(=2초×1.45m/s) 안만
   환경: BYEOT_URL · W · H · OUT(사진 폴더) · PICK */
import fs from 'node:fs';
import { launch, sleep } from './test_cdp.mjs';
const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9451';
const W = Number(process.env.W || 390), H = Number(process.env.H || (W <= 360 ? 800 : 844));
const OUT = process.env.OUT || null, PICK = !!process.env.PICK;
let bad = 0; const ok = (c, m, d = '') => { console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d ? '  → ' + d : ''}`); if (!c) bad++; return c; };
const page = await launch({ width: W, height: H, dpr: 2 });
const exc = [];
page.on((method, p) => { if (method === 'Runtime.exceptionThrown') exc.push(((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0].slice(0, 200)); });
await page.send('Runtime.enable');
await page.goto(`${BASE}/data/balance/homes.json`);
await page.eval(`(()=>{ localStorage.clear(); return 1; })()`, false);
page.send('Page.navigate', { url: `${BASE}/game.html` }).catch(() => { });
/* 화면 재기 — 캔버스 좌표(§endingStandRule 과 같은 꼴) */
const MEASURE = `(()=>{ const rv = window.__rv; if (!rv || !rv.worldToScreen || !rv.characters) return JSON.stringify({ no: 'rv' });
  const cvEl = document.getElementById('roomCanvas'); const cv = cvEl.getBoundingClientRect();
  const vis = el => el && getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden' && +getComputedStyle(el).opacity > 0.05;
  const rectIn = el => { if (!vis(el)) return null; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 ? { l: r.left - cv.left, r: r.right - cv.left, t: r.top - cv.top, b: r.bottom - cv.top } : null; };
  const box = (x0, y0, z0, x1, y1, z1) => { let l = 1e9, r = -1e9, t = 1e9, b = -1e9, n = 0;
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) { const q = rv.worldToScreen(x, y, z); if (!q) continue; n++; l = Math.min(l, q.x); r = Math.max(r, q.x); t = Math.min(t, q.y); b = Math.max(b, q.y); }
    return n ? { l: Math.round(l), r: Math.round(r), t: Math.round(t), b: Math.round(b) } : null; };
  const bodyOf = (x, z) => { const a = rv.worldToScreen(x, 0, z), b = rv.worldToScreen(x, 1.6, z); if (!a || !b) return null; const h = Math.max(1, a.y - b.y), w = h * 0.55;
    return { l: Math.round(a.x - w / 2), r: Math.round(a.x + w / 2), t: Math.round(b.y), b: Math.round(a.y) }; };
  const ch = rv.characters() || []; const me = ch.find(c => c.id === 'jachwi'), mo = ch.find(c => c.id === 'moni');
  const dlgEl = document.getElementById('dlg');
  return JSON.stringify({ cw: Math.round(cv.width), ch: Math.round(cv.height),
    dlg: vis(dlgEl), text: ((document.getElementById('dlgText') || {}).textContent || '').slice(0, 30),
    face: rectIn(document.getElementById('dlgFace')), dlgBox: rectIn(document.getElementById('dlgBox')),
    chip: rectIn(document.getElementById('questChip')), hint: rectIn(document.getElementById('hint')), coach: rectIn(document.getElementById('coach')),
    me: me ? { x: +me.pos.x.toFixed(2), z: +me.pos.z.toFixed(2), walking: me.walking, body: bodyOf(me.pos.x, me.pos.z) } : null,
    mo: mo ? { x: +mo.pos.x.toFixed(2), z: +mo.pos.z.toFixed(2), body: box(mo.pos.x - 0.17, 0, mo.pos.z - 0.17, mo.pos.x + 0.17, 0.62, mo.pos.z + 0.17) } : null,
    stand: window.__byeotIntroStand || null }); })()`;
/* 첫 대사가 서고 카메라 · 사람이 1.5초 멎을 때까지 */
const t0 = Date.now(); let v = null, last = null, still = 0;
while (Date.now() - t0 < 90000) {
  try { v = JSON.parse(await page.eval(MEASURE, false)); } catch (e) { v = null; }
  if (v && v.dlg && /불도/.test(v.text || '') && v.me && v.mo && v.me.body && v.mo.body) {
    const k = JSON.stringify([v.me.body, v.mo.body, v.face, v.dlgBox]);
    if (k === last) { still += 300; if (still >= 1500) break; } else { still = 0; last = k; }
  }
  await sleep(300);
}
const secs = ((Date.now() - t0) / 1000).toFixed(1);
console.log(`판 ${W}×${H} · ${secs}초 · 대사 «${v && v.text}» · 주인공 ${JSON.stringify(v && v.me)} · 몬이 ${JSON.stringify(v && v.mo)} · 자리값 ${JSON.stringify(v && v.stand)}`);
console.log(`   초상 ${JSON.stringify(v && v.face)} · 대사 창 ${JSON.stringify(v && v.dlgBox)} · 칩 ${JSON.stringify(v && v.chip)} · 손가락 ${JSON.stringify(v && v.hint)} · 코치 ${JSON.stringify(v && v.coach)}`);
if (OUT) { try { fs.mkdirSync(OUT, { recursive: true }); const r = await page.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${OUT}/intro_${W}.png`, Buffer.from(r.data, 'base64')); console.log(`   사진 ${OUT}/intro_${W}.png`); } catch (e) { console.log('   사진 탈 ' + e.message); } }
const hit = (a, b) => !!(a && b && a.r > b.l && a.l < b.r && a.b > b.t && a.t < b.b);
const area = a => a ? Math.max(0, a.r - a.l) * Math.max(0, a.b - a.t) : 0;
const inter = (a, b) => (a && b) ? Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t)) : 0;
const blockers = v ? [['초상', v.face], ['대사 창', v.dlgBox], ['할 일 칩', v.chip], ['손가락', v.hint], ['코치', v.coach]] : [];
const judge = (bd, dlgTop) => { if (!bd) return { view: false, hits: ['없음'] };
  return { view: bd.l >= 0 && bd.r <= v.cw && bd.t >= 0 && bd.b <= dlgTop - 2, hits: blockers.filter(([, r]) => hit(bd, r)).map(([n]) => n) }; };
if (PICK) {
  const cands = JSON.parse(await page.eval(`JSON.stringify(window.__byeotEndingStandCands ? window.__byeotEndingStandCands({ pts: 1 }) : null)`, false) || 'null');
  const dlgTop = v && v.dlgBox ? v.dlgBox.t : v.ch;
  const me0 = v && v.me ? v.me : { x: 0, z: 0 };
  const pts = ((cands && cands.pts) || []).filter(p => p.view).map(p => ({ ...p, d0: +Math.hypot(p.wx - me0.x, p.wz - me0.z).toFixed(2) })).filter(p => p.d0 <= 2.9);
  const scored = [];
  for (const p of pts) {
    const bd = JSON.parse(await page.eval(`(()=>{ const rv = window.__rv; const a = rv.worldToScreen(${p.wx}, 0, ${p.wz}), b = rv.worldToScreen(${p.wx}, 1.6, ${p.wz}); if (!a || !b) return 'null';
      const h = Math.max(1, a.y - b.y), w = h * 0.55; return JSON.stringify({ l: Math.round(a.x - w / 2), r: Math.round(a.x + w / 2), t: Math.round(b.y), b: Math.round(a.y) }); })()`, false));
    const j = judge(bd, dlgTop);
    if (!j.view || j.hits.length) continue;
    const gapTo = (r) => r ? Math.max(r.l - bd.r, bd.l - r.r, r.t - bd.b, bd.t - r.b) : 999;
    const margin = Math.min(...blockers.filter(([, r]) => r).map(([, r]) => gapTo(r)), dlgTop - 2 - bd.b);
    scored.push({ wx: p.wx, wz: p.wz, d0: p.d0, clear: p.clear, margin, hits: p.hits, body: bd });
  }
  scored.sort((a, b) => b.margin - a.margin);
  console.log(`후보(화면 안 · 가림 0 · 옛 자리 ${JSON.stringify({ x: me0.x, z: me0.z })} 에서 2.9m 안) ${scored.length}개 — 넉넉한 차례 열둘`);
  for (const s of scored.slice(0, 12)) console.log('   ' + JSON.stringify(s));
  if (OUT) fs.writeFileSync(`${OUT}/intro_cands_${W}.json`, JSON.stringify({ W, H, me0, scored }, null, 1));
} else {
  const dlgTop = v && v.dlgBox ? v.dlgBox.t : (v ? v.ch : 0);
  const jm = judge(v && v.me && v.me.body, dlgTop), jo = judge(v && v.mo && v.mo.body, dlgTop);
  ok(!!(v && v.dlg && /불도/.test(v.text || '')), `㉮ 첫 대사가 섰다(${W})`, v && v.text);
  ok(jm.view, `㉮ 주인공 온몸이 화면 안 · 대사 창 위(${W})`, JSON.stringify(v && v.me && v.me.body));
  ok(jo.view, `㉮ 몬이가 화면 안 · 대사 창 위(${W})`, JSON.stringify(v && v.mo && v.mo.body));
  ok(!jm.hits.length, `㉯ 주인공이 초상 · 대사 창 · 칩 · 손가락 · 코치와 안 겹친다(${W})`, jm.hits.join(',') || '0');
  ok(!jo.hits.length, `㉯ 몬이가 초상 · 대사 창 · 칩 · 손가락 · 코치와 안 겹친다(${W})`, jo.hits.join(',') || '0');
  const cover = v && v.mo && v.me ? inter(v.mo.body, v.me.body) / Math.max(1, area(v.mo.body)) : 1;
  ok(cover <= 0.5, `㉰ 몬이가 주인공 몸에 절반 넘게 안 가린다(${W})`, (cover * 100).toFixed(0) + '%');
}
ok(exc.length === 0, '㉱ 예외 0', exc.slice(0, 3).join(' | '));
console.log(bad ? `\nprobe_intro_stand: 빨강 ${bad}` : '\nprobe_intro_stand: 다 통과');
await page.close?.();
process.exit(bad ? 1 : 0);
