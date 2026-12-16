/* ============================================================
   tools/test_monstera_pace.mjs — ★ 12-16 몬스테라 배수 칸(총괄 · growth-monstera-pace-20261216 §1)
   ------------------------------------------------------------
   판마다 하나 `S.sim.monsteraPace`(state §몬스테라 배수) — 몬스테라 화분의 «달력 하루 = 생장 며칠»에 곱한다.
   지금은 배수 1(MONSTERA_PACE_NEW) 이라 게임이 한 글자도 안 달라야 한다.

     A 새 판 상수는 한 곳 · 1 이면 칸이 없다(상태 · 세이브 꼴이 작업 전과 같다)
     B 깨진 값(글자 · 음수 · 1 미만 · 너무 큼 · NaN)은 1
     C growthSpeedOf — 배수 1 은 예전 셈과 0~20 DLI 전수 같다 · 배수 k 는 표 값 × k · 천장 GROWTH_STEPS_MAX × k · 정지 밴드는 안 곱한다
     D 배수 1 판 — 하루 걸음 ≤ GROWTH_STEPS_MAX · 세이브에 칸 없음
     E ★배수 3 판 저장 → 다시 열기 — 배수 · 유효 생장일 · 잎 수 · 단계가 같다 · 다음 날도 배수를 탄다
     F 옛 세이브(칸 없음) — 건너뛰지 않는다(다음 날 한 걸음~두 걸음 · Day +1)
     G 깨진 값이 든 세이브 — 던지지 않고 1 로 연다 · 다시 저장해도 칸이 없다
   ⚠ «배수 1 이면 작업 전과 같은 바이트»는 이 자가 아니라 작업 전·뒤 두 복사본에서 같은 판을 굴려 sha 를 견준다(keep/b10/dump_pace1.mjs).
   ⛔ 값(밸런스)은 하나도 안 바꾼다 — 표(growth_tuning.json)를 읽기만 한다.

     node tools/test_monstera_pace.mjs
============================================================ */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createProfileLight } from '../src/game/room_profile.js';
import { newState, ARRIVAL, MONSTERA_PACE_NEW, MONSTERA_PACE_MAX, monsteraPaceOf } from '../src/game/state.js';
import { nextDay, growthSpeedOf, GROWTH_STEPS_MAX } from '../src/game/loop.js';
import { serialize, deserialize } from '../src/game/save.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const J = p => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
const results = [];
const check = (n, f) => { try { f(); results.push(['PASS', n]); } catch (e) { results.push(['FAIL', n, e.message]); } };
const info = m => results.push(['INFO', '  ' + m]);

const TUNING = J('../data/growth_tuning.json');
const SPEED = TUNING.growth_speed && TUNING.growth_speed.by_band;
const TH = J('../data/balance/light_thresholds.json');
const light = createProfileLight(J('../data/profiles/room_profile.banjiha.json'),
                                { lightTh: TH, weatherBalance: J('../data/balance/weather.json') });
const SILL = 'banjiha-sill:0';
const th = light.thresholdsOf('monstera_deliciosa', false);

/* ══ 헤드리스 생장 엔진 — test_balance_routes.mjs 와 같은 하네스 ══════════ */
function makeThree() {
  class V3 {
    constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
    set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
    clone() { return new V3(this.x, this.y, this.z); }
    copy(v) { return this.set(v.x, v.y, v.z); }
    add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }
    sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }
    addScaledVector(v, s) { this.x += v.x * s; this.y += v.y * s; this.z += v.z * s; return this; }
    multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }
    lengthSq() { return this.x ** 2 + this.y ** 2 + this.z ** 2; }
    length() { return Math.sqrt(this.lengthSq()); }
    normalize() { const l = this.length() || 1; return this.multiplyScalar(1 / l); }
    crossVectors(a, b) { return this.set(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x); }
    lerp(v, t) { this.x += (v.x - this.x) * t; this.y += (v.y - this.y) * t; this.z += (v.z - this.z) * t; return this; }
    applyAxisAngle() { return this; }
    distanceTo(v) { return this.clone().sub(v).length(); }
  }
  const nop = function () { return new Proxy({}, handler); };
  const handler = {
    get(t, k) {
      if (k === 'then') return undefined;
      if (k === Symbol.toPrimitive) return () => 0;
      if (!(k in t)) t[k] = new Proxy(nop, handler);
      return t[k];
    },
    apply() { return new Proxy({}, handler); },
    construct() { return new Proxy({ position: new V3(), rotation: new V3(), scale: new V3(1, 1, 1) }, handler); }
  };
  return new Proxy({ Vector3: V3, Vector2: V3 }, handler);
}
function loadGrowth() {
  const html = fs.readFileSync(path.join(ROOT, 'plant_grow.html'), 'utf8');
  const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  const main = blocks[blocks.length - 1];
  assert.ok(main && main.length > 20000, 'plant_grow.html 본문 스크립트를 못 찾았습니다');
  const src = main.replace(/\n\s*init\(\);\s*updateCam\(\);\s*$/, '\n/* init() 제거(헤드리스) */\n');
  assert.notEqual(src, main, 'init() 호출부를 못 찾았습니다');
  const tuning = fs.readFileSync(path.join(ROOT, 'data', 'growth_tuning.json'), 'utf8');
  const el = () => ({
    value: '', textContent: '', checked: false, dataset: {}, style: {}, classList: { add() {}, remove() {}, toggle() {} },
    appendChild() {}, addEventListener() {}, removeEventListener() {}, setAttribute() {}, getAttribute() { return null; },
    querySelector() { return null; }, querySelectorAll() { return []; }, insertAdjacentHTML() {}, focus() {}, remove() {}
  });
  const ctx = {
    THREE: makeThree(), console: { log() {}, warn() {}, error() {} },
    document: { getElementById() { return null; }, createElement: el, querySelector() { return null; },
      querySelectorAll() { return []; }, addEventListener() {}, body: el(), documentElement: el() },
    location: { search: '', href: 'http://localhost/plant_grow.html' },
    localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
    requestAnimationFrame() { return 0; }, cancelAnimationFrame() {},
    setTimeout, clearTimeout, setInterval() { return 0; }, clearInterval() {},
    fetch: () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(JSON.parse(tuning)) }),
    Math, JSON, Date, Object, Array, Number, String, Boolean, Map, Set, Error, isFinite, isNaN, parseFloat, parseInt
  };
  ctx.window = ctx; ctx.globalThis = ctx; ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(src, ctx, { filename: 'plant_grow.html' });
  return ctx;
}
const G = loadGrowth();
for (let i = 0; i < 200 && !G.thLoaded(); i++) await new Promise(r => setImmediate(r));
assert.ok(G.thLoaded(), '임계값 정본(data/growth_tuning.json)이 안 실렸습니다');

/* growth 계약 — 부른 것을 다 적는다(G 검사가 그 목록을 본다) */
function stand(seed = 1) {
  try { G.plantSeed(seed); } catch { /* 3D 무대 없음 */ }
  G.matResetAll(); G.resetDailyLight(); G.setGrowth(ARRIVAL.growthDays);
  const calls = [];
  return {
    calls,
    assertContract: () => true,
    setDailyLight(d) { calls.push(['setDailyLight', d]); return G.setDailyLight(d); },
    advanceTo(d) { calls.push(['advanceTo', d]); const r = G.advanceTo(d); return { ...r, drawn: true, drawError: null }; },
    setGrowth(d) { calls.push(['setGrowth', d]); const r = G.setGrowth(d); return { ...r, drawn: true, drawError: null }; },
    calendarDay: () => G.calendarDay(), growthDays: () => G.growthDays(),
    growthBlocked: () => G.growthBlocked(), growthPhase: () => G.growthPhase(),
    dli7: () => G.dli7(), dliCV: () => G.dliCV(), ageOf: d => G.ageOf(d)
  };
}
/* 창턱 자리의 DLI 를 원하는 값으로 못 박은 조도 계약. 나머지는 전부 진짜다 —
   밴드만 골라 보려는 것이지 조도 엔진을 흉내 내려는 것이 아니다. */
function lightAt(dli) {
  return {
    daily(day, S) {
      const r = light.daily(day, S);
      for (const s of r.report.slots) if (s.slotId === SILL) s.dli = dli;
      return r;
    },
    skyFor: (...a) => light.skyFor(...a),
    dliOfSlot: (...a) => light.dliOfSlot(...a),
    clearCache: () => light.clearCache(),
    thresholdsOf: (...a) => light.thresholdsOf(...a),
    get room() { return light.room; },
    growLampCount: () => light.growLampCount(),
    rooms: () => light.rooms(), profile: () => light.profile()
  };
}

const NOW = new Date('2026-12-16T00:00:00Z');
function game(dli, pace, seed = 1) {
  const io = { light: lightAt(dli), growth: stand(seed) };
  const S = newState({ room: 'banjiha', mode: 'novice', ...(pace === undefined ? {} : { monsteraPace: pace }) });
  S.pots.push({ id: 'pot_01', slotId: SILL, plantId: 'monstera_deliciosa', variegated: false,
                daysPlanted: 0, arrivalGrowthDays: ARRIVAL.growthDays, arrivedOnDay: 0, at: null });
  return { S, io };
}
function run(dli, n, pace, seed = 1) {
  const { S, io } = game(dli, pace, seed);
  const turns = [];
  for (let i = 0; i < n; i++) turns.push(nextDay(S, io).turn);
  return { S, io, turns };
}
const SAMPLE = {
  critical: th.die / 2, poor: (th.die + th.survive) / 2, stagnant: (th.survive + th.min) / 2,
  slow: (th.min + th.best_lo) / 2, best: (th.best_lo + th.best_hi) / 2,
  good: (th.best_hi + th.max) / 2, over: th.max + 2
};
const look = () => ({ growthDays: G.growthDays(), leaves: G.leafStats().leaves, phase: G.growthPhase().phaseId });
const saveText = S => JSON.stringify(serialize(S, { now: NOW }));
/* 세이브를 열 때의 조도 창 — 자리 이름만 낸다(test_save_roundtrip §stubLight 와 같은 꼴 · 값은 안 쓴다) */
function stubLight(slotIds) {
  const slots = slotIds.map((id, i) => ({ slotId: id, x: i * 0.3, y: 1.0, z: 0, maxPotD: 0.4 }));
  const room = () => ({ id: 'banjiha', slots, size: { w: 6, d: 5, h: 2.5 },
                        surfaces: new Set(slotIds.map(s => String(s).split(':')[0])) });
  return { build() { return room(); }, clearCache() {}, setFurnitureOverrides() {},
           setFurnitureEdits() {}, setLampAims() {}, lampList() { return []; },
           furnitureList() { return []; }, get room() { return room(); } };
}
const open = (txt) => { const g2 = stand(1); const rep = []; const S2 = deserialize(txt, { light: stubLight([SILL]), growth: g2, report: rep }); return { S2, g2, rep: rep[0] }; };
const simOf = txt => JSON.parse(txt).state.sim;

/* ══ A ══ */
check('A 새 판 상수 MONSTERA_PACE_NEW = 1(한 곳) · 1 이면 S.sim 에 칸이 없다(작업 전과 같은 꼴)', () => {
  assert.equal(MONSTERA_PACE_NEW, 1, `지금 새 판 배수는 1 이어야 합니다(박사님 답 전) — ${MONSTERA_PACE_NEW}`);
  const S = newState({ room: 'banjiha', mode: 'novice' });
  assert.deepEqual(Object.keys(S.sim), ['mode', 'seed', 'weatherK', 'seasonK', 'yearDay0'], `S.sim 칸: ${Object.keys(S.sim)}`);
  assert.equal('monsteraPace' in simOf(saveText(S)), false, '배수 1 인데 세이브에 칸이 섰습니다');
  const S3 = newState({ room: 'banjiha', mode: 'novice', monsteraPace: 3 });
  assert.equal(S3.sim.monsteraPace, 3, '하네스 손잡이 newState({ monsteraPace }) 가 안 먹습니다');
  info(`새 판 배수 ${MONSTERA_PACE_NEW} · 받는 범위 1~${MONSTERA_PACE_MAX} · 하네스는 newState 로 같은 상수를 읽는다(따로 주려면 newState({ monsteraPace: k }))`);
});

/* ══ B ══ */
check('B 깨진 배수는 1 — 글자 · 음수 · 1 미만 · 너무 큼 · NaN · 무한 · null · 객체', () => {
  for (const v of ['3', 'abc', -1, -3, 0, 0.5, 0.999, MONSTERA_PACE_MAX + 0.01, 99, 1e9, NaN, Infinity, -Infinity, null, undefined, {}, [], true])
    assert.equal(monsteraPaceOf(v), 1, `${JSON.stringify(v)} → ${monsteraPaceOf(v)}`);
  for (const v of [1, 1.5, 2, 3, 3.5, 4, MONSTERA_PACE_MAX]) assert.equal(monsteraPaceOf(v), v, `${v} 를 못 받습니다`);
});

/* ══ C ══ */
check('C growthSpeedOf — 배수 1 = 예전 셈(0~20 DLI 전수) · 배수 k = 표 × k · 천장 2k · 정지 밴드는 안 곱함', () => {
  let n = 0;
  for (let d = 0; d <= 20.0001; d += 0.05) {
    const dli = +d.toFixed(2);
    assert.deepEqual(growthSpeedOf(dli, th, 1), growthSpeedOf(dli, th), `DLI ${dli} 배수 1 이 예전과 다릅니다`);
    assert.deepEqual(growthSpeedOf(dli, th, 'abc'), growthSpeedOf(dli, th), `DLI ${dli} 깨진 배수가 1 로 안 떨어집니다`);
    const one = growthSpeedOf(dli, th), three = growthSpeedOf(dli, th, 3);
    assert.equal(three.band, one.band); assert.equal(three.source, one.source);
    if (one.source === 'tuning') assert.equal(three.mult, Math.min(SPEED[one.band] * 3, GROWTH_STEPS_MAX * 3), `DLI ${dli} ${one.band} 배수 3`);
    else assert.equal(three.mult, 1, `DLI ${dli} ${one.band}(${one.source}) 는 안 곱해야 합니다`);
    n++;
  }
  assert.equal(growthSpeedOf(SAMPLE.slow, th, 3).mult, SPEED.slow * 3);
  assert.equal(growthSpeedOf(SAMPLE.best, th, 3).mult, SPEED.best * 3);
  assert.equal(growthSpeedOf(SAMPLE.stagnant, th, 3).mult, 1);
  info(`${n}점 · 배수 3 — slow ${growthSpeedOf(SAMPLE.slow, th, 3).mult} · best ${growthSpeedOf(SAMPLE.best, th, 3).mult} · stagnant ${growthSpeedOf(SAMPLE.stagnant, th, 3).mult}(${growthSpeedOf(SAMPLE.stagnant, th, 3).source})`);
});

/* ══ D ══ */
check('D 배수 1 판 30일(밝은 자리) — 하루 걸음 ≤ 2 · 세이브에 칸 없음', () => {
  const r = run(SAMPLE.best, 30);
  assert.ok(r.turns.every(t => t.growthSteps >= 1 && t.growthSteps <= GROWTH_STEPS_MAX), `걸음 ${r.turns.map(t => t.growthSteps)}`);
  assert.equal('monsteraPace' in simOf(saveText(r.S)), false);
  info(`배수 1 · 30일 — 걸음 합 ${r.turns.reduce((a, t) => a + t.growthSteps, 0)} · ${JSON.stringify(look())}`);
});

/* ══ E ══ */
let SAVE3 = null;
check('E ★배수 3 판 30일 → 저장 → 다시 열기: 배수 · 유효 생장일 · 잎 수 · 단계가 같다 · 다음 날도 배수를 탄다', () => {
  const r = run(SAMPLE.best, 30, 3);
  const steps = r.turns.map(t => t.growthSteps);
  assert.ok(steps.every(s => s === 3 || s === 4), `best × 3 = 3.75 — 하루 3~4 걸음이어야 합니다: ${steps}`);
  const fed = steps.reduce((a, s) => a + s, 0);
  assert.equal(r.S.dliHist.length, fed, `빛 이력 ${r.S.dliHist.length} ≠ 걸음 합 ${fed}`);
  assert.equal(r.S.pots[0].fedDays, fed, `fedDays ${r.S.pots[0].fedDays} ≠ ${fed}`);
  const before = look();
  SAVE3 = saveText(r.S);
  assert.equal(simOf(SAVE3).monsteraPace, 3, '세이브에 배수 3 이 안 실렸습니다');
  const { S2, rep } = open(SAVE3);
  assert.equal(S2.sim.monsteraPace, 3, '다시 연 판의 배수가 3 이 아닙니다');
  const after = look();
  assert.deepEqual(after, before, `다시 연 그루가 다릅니다 — 앞 ${JSON.stringify(before)} · 뒤 ${JSON.stringify(after)}`);
  assert.deepEqual((rep && rep.growth && rep.growth.warnings) || [], [], `복원 경고: ${JSON.stringify(rep && rep.growth && rep.growth.warnings)}`);
  assert.equal(simOf(saveText(S2)).monsteraPace, 3, '다시 저장하면 배수가 사라집니다');
  /* 다시 연 판으로 하루 더 — 엔진(G)을 새로 세워 다시 연다 */
  const g3 = open(SAVE3);
  const t = nextDay(g3.S2, { light: lightAt(SAMPLE.best), growth: g3.g2 }).turn;
  assert.ok(t.growthSteps === 3 || t.growthSteps === 4, `다시 연 판의 다음 날 걸음 ${t.growthSteps} — 배수를 안 탔습니다`);
  info(`배수 3 · 30일 — 걸음 합 ${fed} · ${JSON.stringify(before)} → 다시 열어 ${JSON.stringify(after)} · 다음 날 ${t.growthSteps}걸음`);
});

/* ══ F ══ */
check('F 옛 세이브(칸 없음) — 그대로 열고 건너뛰지 않는다(Day +1 · 한~두 걸음 · 배수 1)', () => {
  const r = run(SAMPLE.best, 20);
  const old = saveText(r.S);
  assert.equal('monsteraPace' in simOf(old), false);
  const before = look();
  const { S2, g2 } = open(old);
  assert.equal('monsteraPace' in S2.sim, false, '옛 세이브에 칸이 생겼습니다');
  assert.deepEqual(look(), before, '옛 세이브를 연 그루가 다릅니다');
  const d0 = S2.day;
  const t = nextDay(S2, { light: lightAt(SAMPLE.best), growth: g2 }).turn;
  assert.equal(S2.day, d0 + 1, `Day ${d0} → ${S2.day}`);
  assert.ok(t.growthSteps >= 1 && t.growthSteps <= GROWTH_STEPS_MAX, `옛 세이브 다음 날 걸음 ${t.growthSteps}`);
  /* 배수 3 세이브에서 칸만 뺀 글도 옛 세이브처럼 연다 */
  const j = JSON.parse(SAVE3); delete j.state.sim.monsteraPace;
  const o2 = open(JSON.stringify(j));
  assert.equal('monsteraPace' in o2.S2.sim, false);
  const t2 = nextDay(o2.S2, { light: lightAt(SAMPLE.best), growth: o2.g2 }).turn;
  assert.ok(t2.growthSteps >= 1 && t2.growthSteps <= GROWTH_STEPS_MAX, `칸 뺀 배수 3 세이브 다음 날 걸음 ${t2.growthSteps}`);
  info(`옛 세이브 Day ${d0} → ${S2.day} · ${t.growthSteps}걸음 · 칸 뺀 배수 3 세이브 ${t2.growthSteps}걸음`);
});

/* ══ G ══ */
check('G 깨진 배수가 든 세이브 — 던지지 않고 배수 1 로 연다 · 다시 저장해도 칸 없음', () => {
  for (const v of ['abc', '3', -1, 0, 0.5, 99, 1e9, null, true, [3], { k: 3 }]) {
    const j = JSON.parse(SAVE3); j.state.sim.monsteraPace = v;
    let o = null;
    assert.doesNotThrow(() => { o = open(JSON.stringify(j)); }, `${JSON.stringify(v)} 에서 던졌습니다`);
    assert.equal('monsteraPace' in o.S2.sim, false, `${JSON.stringify(v)} 가 칸으로 남았습니다: ${o.S2.sim.monsteraPace}`);
    assert.equal('monsteraPace' in simOf(saveText(o.S2)), false, `${JSON.stringify(v)} 다시 저장에 칸`);
    const t = nextDay(o.S2, { light: lightAt(SAMPLE.best), growth: o.g2 }).turn;
    assert.ok(t.growthSteps <= GROWTH_STEPS_MAX, `${JSON.stringify(v)} 다음 날 ${t.growthSteps}걸음`);
  }
  /* 돌던 상태가 깨져도(손으로 넣은 글자) 세이브에 안 적는다 */
  const S = newState({ room: 'banjiha', mode: 'novice' }); S.sim.monsteraPace = 'x';
  assert.equal('monsteraPace' in simOf(saveText(S)), false);
});

/* ── 출력 ── */
let fails = 0;
for (const r of results) {
  if (r[0] === 'INFO') { console.log(r[1]); continue; }
  if (r[0] === 'FAIL') fails++;
  console.log(`${r[0]}  ${r[1]}${r[2] ? '\n      → ' + r[2] : ''}`);
}
console.log(`\nmonstera_pace: ${fails ? `FAIL (${fails}건)` : 'PASS'}`);
process.exit(fails ? 1 : 0);
