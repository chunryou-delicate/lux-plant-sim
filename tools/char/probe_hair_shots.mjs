/* char A1(친구 시험판 · 12-16) — 주인공 머리 «게임 안» 사진.
   node tools/char/probe_hair_shots.mjs <출력폴더> <접두> [깃발 「hair=0」 꼴 · 없으면 기본 판] [방=banjiha]
   방뷰 데모(tools/room_view_demo.html)에서 실제 게임과 같은 room_view.js · v2_hero.js 를 거친 몸을 찍는다
   (fixBackHair · 몸짓 무게 · 머리 뼈 · 발 맞춤 다 거친 꼴).
   상태마다 일곱 칸 —
     h0 h40 h90 h180 h270  머리 둘레 다섯 방향(머리·얼굴 정점 상자에 맞춤 · 몸만 그림)
     body                  몸 전체 앞 40°(몸만)
     game                  게임 카메라 그대로(방 · 가구 · 빛 그대로) 사람 둘레를 잘라 낸 것
   상태: stand · walk · water · sow(숙이기) · cheer · wave · sit · sleep
   찍는 순간에는 방을 멈춘다(setPaused) — 클립이 그 자리에 선다. 찍고 나면 푼다.
   사진은 렌더 타깃에 따로 그려 픽셀을 받는다(캔버스 CSS 크기에 안 흔들림 · render-check-equal-scale).
   ⚠ 크롬 공용 잠금은 부르는 쪽이 잡는다(byeot-chrome-lock.sh). */
import { launch, sleep } from '../test_cdp.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';

const BASE = process.env.BYEOT_URL || 'http://127.0.0.1:9356';
const [OUTDIR, PFX, FLAGS = '', ROOM = 'banjiha'] = process.argv.slice(2);
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
mkdirSync(OUTDIR, { recursive: true });
const page = await launch({ width: 390, height: 844, dpr: 2, mobile: false });
const q = `room=${ROOM}` + (FLAGS ? '&' + FLAGS : '');
await page.goto(`${BASE}/tools/room_view_demo.html?${q}`);
await page.waitFor('!!window.view', 180000, 200);
await page.eval(`window.view.setContinuous(true)`);
await page.eval(`window.view.setCharacter('jachwi').then(()=>1)`);
await sleep(2500);
/* 옷 — OUTFIT=spring 꼴(눕기는 room_view 가 pajama 로 갈아입힌다) */
if (process.env.OUTFIT) {
  console.log('옷:', await page.eval(`window.view.setHeroOutfit(${JSON.stringify(process.env.OUTFIT)})`));
  await sleep(1500);
  console.log('입은 옷:', await page.eval(`window.view.heroOutfit()`));
}
/* 찍기 전 한 줄(시험용) — EVAL='…' 꼴. 12-16 정수리 띠 «빛 반사냐 그림이냐» 가르기(재질 거칠기 바꿔 보기)에 씀 */
if (process.env.EVAL) { console.log('EVAL:', await page.eval(process.env.EVAL)); await sleep(500); }

const HELP = `(() => {
  const V = window.view, T = V.three, THREE = window.THREE;
  let root = null;
  T.scene.traverse(o => { if (!root && o.userData && o.userData.isCharacterPick && o.parent && o.parent.userData.charKind === 'person') root = o.parent; });
  if (!root) return 0;
  const meshes = []; root.traverse(o => { if (o.isSkinnedMesh) meshes.push(o); });
  /* 머리·얼굴 정점 — 바인드에서 Head(또는 Hair*) 무게가 0.5 넘는 정점. 한 번 골라 둔다 */
  const headIdx = new Map();
  for (const m of meshes) {
    const names = m.skeleton.bones.map(b => b.name);
    const isH = names.map(n => n === 'Head' || /^Hair/.test(n));
    const SI = m.geometry.attributes.skinIndex, SW = m.geometry.attributes.skinWeight, out = [];
    for (let i = 0; i < SI.count; i++) {
      let w = 0;
      for (const [k, g] of [[SI.getX(i), SW.getX(i)], [SI.getY(i), SW.getY(i)], [SI.getZ(i), SW.getZ(i)], [SI.getW(i), SW.getW(i)]]) if (isH[k]) w += g;
      if (w > 0.5) out.push(i);
    }
    headIdx.set(m, out);
  }
  const v = new THREE.Vector3();
  const box = (pick) => { root.updateMatrixWorld(true); const b = new THREE.Box3();
    for (const m of meshes) { m.skeleton.update(); const P = m.geometry.attributes.position;
      const list = pick === 'head' ? headIdx.get(m) : null; const n = list ? list.length : P.count;
      for (let j = 0; j < n; j++) { const i = list ? list[j] : j; m.boneTransform(i, v); v.applyMatrix4(m.matrixWorld); b.expandByPoint(v); } }
    return b; };
  /* 몸만 그리기 — 층 5 를 사람·빛에만 잠깐 켠다(빛도 층을 본다 · r128) */
  const solo = (on) => {
    if (on) { window.__S.saved = []; T.scene.traverse(o => { if (o.isLight) { window.__S.saved.push([o, o.layers.mask]); o.layers.enable(5); } });
      root.traverse(o => { window.__S.saved.push([o, o.layers.mask]); o.layers.enable(5); }); }
    else { for (const [o, m] of window.__S.saved) o.layers.mask = m; window.__S.saved = []; }
  };
  const grab = (cam, W, H, crop) => {
    const rt = new THREE.WebGLRenderTarget(W, H);
    rt.texture.encoding = T.renderer.outputEncoding;
    const bg = T.scene.background;
    T.renderer.setRenderTarget(rt); T.renderer.render(T.scene, cam);
    const buf = new Uint8Array(W * H * 4);
    T.renderer.readRenderTargetPixels(rt, 0, 0, W, H, buf);
    T.renderer.setRenderTarget(null); rt.dispose();
    const [cx, cy, cw, ch] = crop || [0, 0, W, H];
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const g = c.getContext('2d'), img = g.createImageData(cw, ch);
    for (let y = 0; y < ch; y++) {
      const sy = H - 1 - (cy + y);
      if (sy < 0 || sy >= H) continue;
      for (let x = 0; x < cw; x++) { const sx = cx + x; if (sx < 0 || sx >= W) continue;
        const s = (sy * W + sx) * 4, d = (y * cw + x) * 4;
        img.data[d] = buf[s]; img.data[d + 1] = buf[s + 1]; img.data[d + 2] = buf[s + 2]; img.data[d + 3] = 255; }
    }
    g.putImageData(img, 0, 0);
    return c.toDataURL('image/png');
  };
  window.__S = { root, meshes, box, solo, grab, saved: [],
    /* 일곱 칸 */
    shots() {
      const out = {}, yaw = root.rotation.y + (root.parent ? 0 : 0);
      const wq = new THREE.Quaternion(); root.getWorldQuaternion(wq);
      const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(wq); fwd.y = 0; fwd.normalize();
      const base = Math.atan2(fwd.x, fwd.z);
      const ring = (b, deg, pitch, W, H, fov) => {
        const c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3());
        const r = 0.5 * Math.hypot(s.x, s.y, s.z) * 1.08;
        const d = r / Math.sin(THREE.MathUtils.degToRad(fov / 2));
        const a = base + THREE.MathUtils.degToRad(deg), p = THREE.MathUtils.degToRad(pitch);
        const cam = new THREE.PerspectiveCamera(fov, W / H, Math.max(0.02, d - r * 1.3), d + r * 1.3 + 0.5);
        cam.position.set(c.x + d * Math.cos(p) * Math.sin(a), c.y + d * Math.sin(p), c.z + d * Math.cos(p) * Math.cos(a));
        cam.lookAt(c); cam.updateMatrixWorld(true);
        return cam;
      };
      const hb = box('head'), bb = box('all');
      solo(true);
      const cam5 = new THREE.PerspectiveCamera(); cam5.layers.set(5);
      for (const deg of [0, 40, 90, 180, 270]) { const cam = ring(hb, deg, 12, 360, 360, 26); cam.layers.set(5); out['h' + deg] = grab(cam, 360, 360); }
      { const cam = ring(bb, 40, 14, 300, 360, 26); cam.layers.set(5); out.body = grab(cam, 300, 360); }
      solo(false);
      /* 게임 카메라 — 몸 상자를 화면에 비춰 그 둘레만 */
      const sz = T.renderer.getDrawingBufferSize(new THREE.Vector2()), W = sz.x, H = sz.y;
      const cam = T.cam; cam.updateMatrixWorld(true);
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const X of [bb.min.x, bb.max.x]) for (const Y of [bb.min.y, bb.max.y]) for (const Z of [bb.min.z, bb.max.z]) {
        const p = new THREE.Vector3(X, Y, Z).project(cam);
        const px = (p.x + 1) / 2 * W, py = (1 - p.y) / 2 * H;
        x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
      const m = 0.25 * Math.max(x1 - x0, y1 - y0), side = Math.ceil(Math.max(x1 - x0, y1 - y0) + 2 * m);
      const cx = Math.round((x0 + x1) / 2 - side / 2), cy = Math.round((y0 + y1) / 2 - side / 2);
      out.game = grab(cam, W, H, [cx, cy, side, side]);
      out.gamePx = side;
      out.meta = { headBox: [hb.min.toArray().map(v => +v.toFixed(3)), hb.max.toArray().map(v => +v.toFixed(3))],
                   bodyBox: [bb.min.toArray().map(v => +v.toFixed(3)), bb.max.toArray().map(v => +v.toFixed(3))] };
      return out;
    }
  };
  return 1; })()`;
if (!(await page.eval(HELP))) { console.log('사람을 못 찾았습니다'); await page.close(); process.exit(1); }
const info = JSON.parse(await page.eval(`JSON.stringify({ file: (performance.getEntriesByType('resource').map(r=>r.name).filter(n=>/assets\\/v2\\/char\\/[^/]+\\.glb/.test(n)).pop()||'').replace(/^.*\\/assets\\//,''),
  clips: (window.view.characters().find(c=>c.id==='jachwi')||{}).ground ? 1 : 0,
  furn: window.view.furniture().map(f => [f.uid, f.preset || f.kind || f.name || ''].join(':')) })`));
console.log('몸 파일:', info.file, '· 가구:', info.furn.join(' '));

const save = (state, o) => {
  for (const k of ['h0', 'h40', 'h90', 'h180', 'h270', 'body', 'game'])
    writeFileSync(`${OUTDIR}/${PFX}_${state}_${k}.png`, Buffer.from(o[k].split(',')[1], 'base64'));
  console.log(`${state} — 게임 칸 ${o.gamePx}px · 머리 상자 ${JSON.stringify(o.meta.headBox)}`);
};
const shoot = async (state) => {
  if (ONLY.length && !ONLY.includes(state)) return;
  const o = JSON.parse(await page.eval(`JSON.stringify(window.__S.shots())`));
  save(state, o);
};
const want = s => !ONLY.length || ONLY.includes(s);
const pauseWhen = (cond, ms = 20000) => page.eval(`new Promise(res => { const V = window.view, t0 = performance.now();
  const tick = () => { let ok = false; try { ok = (${cond}); } catch (e) { ok = false; }
    if (ok) { V.setPaused(true); res(1); return; } if (performance.now() - t0 > ${ms}) { res(0); return; } requestAnimationFrame(tick); };
  tick(); })`);
const unpause = () => page.eval(`window.view.setPaused(false); 1`);

/* ① 서기 */
await shoot('stand');

/* ② 걷기 — 먼 자리로 보내고 0.7초 뒤 */
if (want('walk')) {
  const ok = await page.eval(`(() => { const V = window.view, P = window.__S.root.position;
    const r = document.getElementById('roomCanvas').getBoundingClientRect(), f = V.characterScreenPos('jachwi'); let best = null;
    for (let a = 0; a < 24; a++) for (const R of [120, 170, 220]) {
      const x = r.left + f.x + Math.cos(a / 24 * 6.283) * R, y = r.top + f.y + Math.sin(a / 24 * 6.283) * R * 0.6;
      const t = V.previewWalk('jachwi', x, y);
      if (t && t.ok) { const d = Math.hypot(t.x - P.x, t.z - P.z); if (!best || d > best.d) best = { x, y, d }; } }
    V.previewWalk('jachwi', null, null);
    if (!best) return 0; window.__W0 = performance.now(); return V.walkTo('jachwi', best.x, best.y).ok ? 1 : 0; })()`);
  if (ok && await pauseWhen(`performance.now() - window.__W0 > 700 && V.isWalking('jachwi')`)) { await shoot('walk'); await unpause(); }
  else console.log('walk — 못 찍음');
  await page.waitFor(`!window.view.isWalking('jachwi')`, 20000, 200).catch(() => 0);
  await sleep(800);
}

/* ③ 물주기 · ④ 숙이기(심기) — 빈 자리에 그루를 놓고 */
const SLOT = await page.eval(`(()=>{ const s = window.view.slots().find(v => !v.occupied); return s ? s.slotId : null; })()`);
if (SLOT) await page.eval(`window.view.setPlant(${JSON.stringify(SLOT)}, {kind:'beansprout', progress01:0.5, band:'good'}) && 1`);
for (const [kind, p] of [['water', 0.55], ['sow', 0.85]]) {
  if (!want(kind) || !SLOT) continue;
  await page.eval(`(() => { window.__AR = null; window.view.actAt(${JSON.stringify(SLOT)}, '${kind}', {}).then(r => window.__AR = r, e => window.__AR = { err: String(e) }); return 1; })()`);
  if (await pauseWhen(`(() => { const s = V.actState(); return s && s.phase === 'act' && s.p01 >= ${p}; })()`, 30000)) { await shoot(kind); await unpause(); }
  else console.log(kind + ' — 못 찍음');
  await page.waitFor(`!!window.__AR`, 30000, 200).catch(() => 0);
  await sleep(1200);
}

/* ⑤ 몸짓 — cheer 1.2초 · wave 2.7초 */
for (const [kind, at] of [['cheer', 1200], ['wave', 2700]]) {
  if (!want(kind)) continue;
  await page.eval(`(() => { window.__E0 = performance.now(); window.view.emote('jachwi', '${kind}'); return 1; })()`);
  if (await pauseWhen(`performance.now() - window.__E0 > ${at}`)) { await shoot(kind); await unpause(); }
  await sleep(5500);
}

/* ⑥ 앉기 · ⑦ 자기 */
const furn = await page.eval(`JSON.stringify(window.view.furniture())`).then(JSON.parse);
const find = re => (furn.find(f => re.test(JSON.stringify(f))) || {}).uid;
const seat = find(/chair|stool|sofa|bench|의자|cushion|방석/) || find(/bed|침대|mattress|매트/);
const bed = find(/bed|침대|mattress|매트/);
for (const [kind, uid] of [['sit', seat], ['sleep', bed]]) {
  if (!want(kind)) continue;
  if (!uid) { console.log(kind + ' — 가구 없음'); continue; }
  await page.eval(`(() => { window.__AR = null; window.view.actAt(${JSON.stringify(uid)}, '${kind}', {}).then(r => window.__AR = r, e => window.__AR = { err: String(e) }); return 1; })()`);
  await page.waitFor(`!!window.__AR`, 30000, 200).catch(() => 0);
  await sleep(2500);
  const r = await page.eval(`JSON.stringify(window.__AR)`);
  await page.eval(`window.view.setPaused(true); 1`);
  await shoot(kind);
  await unpause();
  console.log(`${kind} ← ${uid} ${r}`);
  await page.eval(`window.view.standUp('사진'); 1`);
  await sleep(2500);
}
await page.close();
process.exit(0);
