/* tools/lib/byeot_harness.mjs — **브라우저 없이 한 판을 굴리는 하네스** (2026-10-08 · core)
   ------------------------------------------------------------------
   tools/test_ending_flow.mjs · probe_oneroom_econ.mjs 에 같은 꼴로 들어 있던 것을 한 벌로 뗐다(갈래 판 probe_branches 가 쓴다):
     makeGrowth(seed)       plant_grow.html 본문을 vm 으로 돌린 생장 창(진짜 생장 수) — 판마다 새 그루
     makeSwitchingLight()   방을 바꿀 수 있는 조도 창(game.html buildRoom 자리) · 프로필 room_profile.<방>.json
     questSnapshotOf(S, io) quest.js §스냅샷 계약 — game.html questSnapshotNow 와 같은 칸을 S·생장에서 읽는다(지어내지 않는다 · 모르면 null)
   ⚠ 값·규칙은 하나도 안 바꾼다. data/** 는 읽기만(⛔ data/profiles 쓰기). */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';   /* D71 — 자리 높이 표(tools/lib/drop_table) */
import { ARRIVAL, pot0, hasPlant, sowCrop } from '../../src/game/state.js';
import { firstPlayRulesFromBalance, cropSites, cropPotList, pantryKeepStatus, pantrySoldCountOf,
         idleCropPots, placeCrop, syncCropLead } from '../../src/game/first_play.js';   /* ★ D92 — §unpackCropsAfterMove */
import { createProfileLight } from '../../src/game/room_profile.js';
import { cuttingsOf } from '../../src/game/propagation.js';
import { storyOf, tutorialRulesFromHomes } from '../../src/game/oneroom.js';
import { PROLOGUE_VARIE_LEAVES } from '../../src/game/growth_adapter.js';
import { speciesSnapshot, speciesPotsOf, speciesPlaced } from '../../src/game/species.js';   /* ★ D94 — bagGrowers 의 새 종 */   /* D45 — 새 두 종 곁줄 칸 */
import { jobShopSnapshot } from '../../src/game/job_shop.js';   /* D59 — 가게 칸 */
import { stockOf, incomingOf, POT_KINDS } from '../../src/game/shop.js';   /* ★ D100 ③ — 씨앗 길 칸(가방 씨앗 · 화분 품목) */
import { jobCareSnapshot } from '../../src/game/job_care.js';   /* B — 돌봄 칸 */
import { jobBreedSnapshot } from '../../src/game/job_breed.js';   /* C — 육종 칸 */

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const readJSON = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
export const RULES = firstPlayRulesFromBalance(readJSON('data/balance/characters.json'));
/* ★ 2026-10-09 D8 — 살림 규칙 한 벌(game.html §TUT_RULES 와 같게 · 원룸 월세 · 원룸 관리비) — newState({ tutorialRules: TUT_RULES }) */
export const TUT_RULES = tutorialRulesFromHomes(readJSON('data/balance/homes.json'),
  { dailyFoodWon: readJSON('data/balance/characters.json')._meta.dailyFoodPerPerson });

function makeThree() {
  class V3 {
    constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
    set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
    clone() { return new V3(this.x, this.y, this.z); } copy(v) { return this.set(v.x, v.y, v.z); }
    add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; } sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }
    addScaledVector(v, s) { this.x += v.x * s; this.y += v.y * s; this.z += v.z * s; return this; }
    multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }
    lengthSq() { return this.x ** 2 + this.y ** 2 + this.z ** 2; } length() { return Math.sqrt(this.lengthSq()); }
    normalize() { const l = this.length() || 1; return this.multiplyScalar(1 / l); }
    crossVectors(a, b) { return this.set(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x); }
    lerp(v, t) { this.x += (v.x - this.x) * t; this.y += (v.y - this.y) * t; this.z += (v.z - this.z) * t; return this; }
    applyAxisAngle() { return this; } distanceTo(v) { return this.clone().sub(v).length(); }
  }
  const nop = function () { return new Proxy({}, handler); };
  const handler = {
    get(t, k) { if (k === 'then') return undefined; if (k === Symbol.toPrimitive) return () => 0;
                if (!(k in t)) t[k] = new Proxy(nop, handler); return t[k]; },
    apply() { return new Proxy({}, handler); },
    construct() { return new Proxy({ position: new V3(), rotation: new V3(), scale: new V3(1, 1, 1) }, handler); }
  };
  return new Proxy({ Vector3: V3, Vector2: V3 }, handler);
}
let G = null;
/* ★ 2026-10-09 D40 — 재는 판만 생장 정본의 칸을 덮어쓴다(예: { varie_boost: {...} } · 모주 plant_grow 쪽 배율). 첫 makeGrowth 전에 불러야 먹는다(G 는 프로세스에 한 벌) */
let TUNING_PATCH = null;
export function setGrowthTuningPatch(p) { if (G) throw new Error('setGrowthTuningPatch — 생장 창이 이미 섰다(첫 makeGrowth 전에 부를 것)'); TUNING_PATCH = p || null; }
async function growthCtx() {
  if (G) return G;
  const html = fs.readFileSync(path.join(ROOT, 'plant_grow.html'), 'utf8');
  const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  const main = blocks[blocks.length - 1];
  const src = main.replace(/\n\s*init\(\);\s*updateCam\(\);\s*$/, '\n/* init() 제거(헤드리스) */\n');
  if (src === main) throw new Error('plant_grow.html 의 init() 호출부를 못 찾았습니다');
  const tuningRaw = fs.readFileSync(path.join(ROOT, 'data', 'growth_tuning.json'), 'utf8');
  const tuning = TUNING_PATCH ? JSON.stringify({ ...JSON.parse(tuningRaw), ...TUNING_PATCH }) : tuningRaw;
  const el = () => ({ value: '', textContent: '', checked: false, dataset: {}, style: {}, classList: { add() {}, remove() {}, toggle() {} },
    appendChild() {}, addEventListener() {}, removeEventListener() {}, setAttribute() {}, getAttribute() { return null; },
    querySelector() { return null; }, querySelectorAll() { return []; }, insertAdjacentHTML() {}, focus() {}, remove() {} });
  const ctx = { THREE: makeThree(), console: { log() {}, warn() {}, error() {} },
    document: { getElementById() { return null; }, createElement: el, querySelector() { return null; }, querySelectorAll() { return []; },
                addEventListener() {}, body: el(), documentElement: el() },
    location: { search: '', href: 'http://localhost/plant_grow.html' },
    localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
    requestAnimationFrame() { return 0; }, cancelAnimationFrame() {}, setTimeout, clearTimeout, setInterval() { return 0; }, clearInterval() {},
    fetch: () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(JSON.parse(tuning)) }),
    Math, JSON, Date, Object, Array, Number, String, Boolean, Map, Set, Error, isFinite, isNaN, parseFloat, parseInt };
  ctx.window = ctx; ctx.globalThis = ctx; ctx.self = ctx;
  vm.createContext(ctx); vm.runInContext(src, ctx, { filename: 'plant_grow.html' });
  for (let i = 0; i < 400 && !ctx.thLoaded(); i++) await new Promise(r => setImmediate(r));
  if (!ctx.thLoaded()) throw new Error('임계값 정본(data/growth_tuning.json)이 안 실렸습니다');
  G = ctx;
  return G;
}
/* 판마다 새 그루(씨앗) — 생장 창은 한 벌을 돌려 쓴다(test_ending_flow §standGrowth 와 같다) */
export async function makeGrowth(seed, opt = {}) {
  const g = await growthCtx();
  try { g.plantSeed(seed); } catch { }
  g.matResetAll(); g.resetDailyLight(); g.setGrowth(ARRIVAL.growthDays);
  /* ★★ 2026-10-08 — **프롤로그 무늬 보장(잎 2·3)을 태운다.** 게임은 growth_adapter.setGrowth 가 첫 부름 «뒤에» 스스로 켠다(§prologueArmed).
       이 자가 그것을 빠뜨려 갈래 판이 «게임보다 어려운 판»이 됐다(실측 · 게임 그루 92158: 660일 동안 무늬 잎 1장 ⇒ 자르기 문 «다 자란 무늬 둘» 영영 안 열림 · 이사 212일).
       자리도 게임과 같다 — setGrowth(도착) 바로 뒤(잎 1 은 굴림이 끝나 민무늬 · test_banjiha_routes §프롤로그 와 같은 줄).
       opt.prologue === false 면 끈다(씨앗으로 새로 심은 그루 · «축복 없는 판» 견주기) */
  try { g.setPrologueVarieLeaf(opt.prologue === false ? 0 : PROLOGUE_VARIE_LEAVES.slice()); } catch { }
  return { assertContract: () => true, setDailyLight: d => g.setDailyLight(d),
    advanceTo(d) { const r = g.advanceTo(d); return { ...r, drawn: true, drawError: null }; },
    setGrowth(d) { const r = g.setGrowth(d); return { ...r, drawn: true, drawError: null }; },
    calendarDay: () => g.calendarDay(), growthDays: () => g.growthDays(), growthBlocked: () => g.growthBlocked(),
    growthPhase: () => g.growthPhase(), dli7: () => g.dli7(), dliCV: () => g.dliCV(), ageOf: d => g.ageOf(d),
    cuttableNodes: () => g.cuttableNodes(), leafStats: () => g.leafStats(),
    /* ★ 2026-12-25 growth(총괄 15:58) — `leafOnPlant` 가 빠져 있었다. 없으면 leaf_wait §readLeafNow 가 막내 잎(birthTop)을 몰라 새 잎이 나도 «잎을 기다린 날»이 0 으로 안 돌아갔다
         (하네스에서만 statusWallet Day 28 · 게임은 117 뒤). growth_adapter §leafOnPlant 와 같은 창구(leafOnPlantAll)를 그대로 잇는다 — 돈 · 날 · 사건은 안 바뀐다 */
    leafOnPlant: () => { const r = typeof g.leafOnPlantAll === 'function' ? g.leafOnPlantAll() : null; return Array.isArray(r) ? r : null; },
    /* ★★ 2026-10-08 — **`bandOf` 가 빠져 있었다**(test_banjiha_routes 가 08-18 에 겪은 그 구멍 그대로).
         loop.cuttingLightOf 는 io.growth.bandOf 로 삽수 자리의 띠를 묻고, 못 얻으면 null ⇒ stepCuttings 의 빛이 늘 null ⇒
         · 뿌리내린 무늬 삽수의 빛 띠(varieLightBand)가 영영 미정 ⇒ varie_bright · oneroom_root_bright 가 «못 끝나는 줄»로 보였다
         · 삽수에 새 잎이 안 난다 ⇒ 삽수에서 다시 자르기 · 흙에 자리 잡기를 잴 수 없었다
       ★ 지어낸 함수가 아니다 — growth_adapter 가 내주는 창구(fn('bandOf'))를 그대로 잇는다. prologueVarie 도 같다(사건만 낸다) */
    bandOf: (dli, varie) => g.bandOf(dli, varie),
    prologueVarie: () => (typeof g.prologueVarieState === 'function' ? g.prologueVarieState() : null),
    /* growth_adapter §leafState 와 같은 합치기(varieStateAll · matStateAll · leafHealthAll 을 leafBirth 로) */
    leafState: () => {
      const out = new Map(); const row = lb => { if (!Number.isFinite(lb)) return null; let r = out.get(lb);
        if (!r) { r = { leafBirth: lb, varie: false, matured: false, fade: 0, dropped: false }; out.set(lb, r); } return r; };
      try { for (const v of (g.varieStateAll ? g.varieStateAll() : [])) { const r = row(v && v.leafBirth); if (r) r.varie = !!v.varie; } } catch { }
      try { for (const m of (g.matStateAll ? g.matStateAll() : [])) { const r = row(m && m.leafBirth); if (r) r.matured = !!m.matured; } } catch { }
      try { for (const h of (g.leafHealthAll ? g.leafHealthAll() : [])) { const r = row(h && h.leafBirth); if (r) { r.fade = Number.isFinite(h.fade) ? h.fade : 0; r.dropped = !!h.dropped; } } } catch { }
      return out.size ? [...out.values()].sort((a, b) => a.leafBirth - b.leafBirth) : null;
    } };
}

const LIGHT_DATA = { lightTh: readJSON('data/balance/light_thresholds.json'), weatherBalance: readJSON('data/balance/weather.json') };
const PROFILES = {};
export function profileOf(id) {
  if (!PROFILES[id]) {
    const p = readJSON(`data/profiles/room_profile.${id}.json`);
    const warn = console.warn; console.warn = () => { };
    try { PROFILES[id] = { p, light: createProfileLight(p.uidStable === true ? p : { ...p, uidStable: true }, LIGHT_DATA) }; }
    finally { console.warn = warn; }
  }
  return PROFILES[id];
}
/* ★ 2026-10-23 D71 — 자리마다 «늘어지는 줄기가 떨어질 높이»(house dropM · high). 프로필 표엔 없어 같은 house 코드로 그 방을 한 번 지어 뽑는다
     (자식 프로세스 tools/lib/drop_table.mjs — THREE·document 흉내를 이 프로세스에 안 남긴다). 게임은 io.light.room.slots 가 같은 칸을 든다.
     스킨답서스는 가게(투룸)에서만 만나므로 투룸만 붙인다 */
const DROPS = {};
export function dropTableOf(roomId) {
  if (!(roomId in DROPS)) {
    const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'lib', 'drop_table.mjs'), roomId], { encoding: 'utf8', timeout: 180000 });
    let t = null;
    try { t = JSON.parse(String(r.stdout || '').trim().split('\n').pop()).slots; } catch { t = null; }
    if (!t) throw new Error(`[하네스] ${roomId} 자리 높이(dropM)를 못 뽑았다 — ${String(r.stderr || r.error || '').slice(0, 200)}`);
    DROPS[roomId] = t;
  }
  return DROPS[roomId];
}
const DROP_ROOMS = new Set(['tworoom']);
/* ★ D71(총괄 «② 화분걸이 + 등 3 길도 걸어라») — 가구를 더해 생긴 자리 하나를 그 방 프로필 표에 붙인다.
     줄(row)은 진짜 엔진이 잰 프로필 줄 꼴 그대로(growth probe_tworoom_shop · docs/handoff/growth-tworoom-shop.json d71.planter.row — ratio · ppfd[등 수]).
     ⚠ 하네스 몫 — 게임은 가구를 놓으면 조도 엔진이 자리를 스스로 낸다(house built.plantSlots). 부른 뒤 light.build(roomId) 로 다시 잡을 것 */
export function addProfileSlot(roomId, row, drop) {
  const base = readJSON(`data/profiles/room_profile.${roomId}.json`);
  const p = { ...base, slots: [...base.slots.filter(s => s.slotId !== row.slotId), row] };
  const warn = console.warn; console.warn = () => { };
  try { PROFILES[roomId] = { p, light: createProfileLight(p.uidStable === true ? p : { ...p, uidStable: true }, LIGHT_DATA) }; }
  finally { console.warn = warn; }
  if (drop) { dropTableOf(roomId)[row.slotId] = { dropM: drop.dropM, high: drop.high === true, y: row.point && row.point.y }; }
  return PROFILES[roomId];
}
/* ★ 2026-10-30 D90 #10(growth) — 줄 여럿을 «한 번에» 붙인다. addProfileSlot 은 부를 때마다 원본 표에서 다시 시작하므로
     셋을 하나씩 붙이면 마지막 하나만 남는다(박사님식 banjiha-stack:0·1 이 «makeAt: {x,y,z} 가 필요합니다»로 못 앉던 까닭 · core 230ee4f6 메모).
     addProfileSlot 의 뜻은 그대로 둔다(부르는 쪽이 «한 줄 = 원본 + 그 줄»을 믿는다) */
export function addProfileSlots(roomId, rows) {
  const base = readJSON(`data/profiles/room_profile.${roomId}.json`);
  const ids = new Set((rows || []).map(r => r && r.slotId));
  const p = { ...base, slots: [...base.slots.filter(s => !ids.has(s.slotId)), ...(rows || []).filter(Boolean)] };
  const warn = console.warn; console.warn = () => { };
  try { PROFILES[roomId] = { p, light: createProfileLight(p.uidStable === true ? p : { ...p, uidStable: true }, LIGHT_DATA) }; }
  finally { console.warn = warn; }
  return PROFILES[roomId];
}
export function makeSwitchingLight(start = 'banjiha') {
  let cur = profileOf(start).light;
  /* ★ 2026-10-08 — 정적 표는 자유 좌표(at)를 «모른다고 던진다»(계약 D · room_profile §dliOfSlot). 게임의 삽수는 언제나 at 을 들고 있어
       loop.cuttingLightOf 가 늘 null 이 됐다(빛 띠 미정 · 새 잎 0). ⇒ **그 at 이 바로 그 자리의 좌표일 때만**(1 mm 안) 자리 표를 읽는다.
       자리를 벗어난 좌표는 그대로 던진다 — 모르는 것을 지어내지 않는다. 이 자의 사람은 삽수를 자리 좌표(atOf)에만 놓는다 */
  const withDrop = (r) => {
    if (r && DROP_ROOMS.has(r.id)) { const t = dropTableOf(r.id); for (const s of r.slots || []) { const d = t[s.slotId]; if (d) { s.dropM = d.dropM; s.high = d.high; } } }
    return r;
  };
  const dliOfSlot = (ref, o) => {
    try { return cur.dliOfSlot(ref, o); }
    catch (e) {
      const sid = ref && typeof ref === 'object' ? ref.slotId : null;
      const s = sid != null && !String(sid).startsWith('free:') ? (cur.room.slots || []).find(x => x.slotId === sid) : null;
      if (s && ref.at && Math.hypot(ref.at.x - s.x, ref.at.y - s.y, ref.at.z - s.z) < 1e-3) return cur.dliOfSlot(sid, o);
      throw e;
    }
  };
  return { daily: (day, S) => cur.daily(day, S), skyFor: (day, sim) => cur.skyFor(day, sim), dliOfSlot,
           clearCache: () => cur.clearCache(), thresholdsOf: (p, v) => cur.thresholdsOf(p, v), growLampCount: () => cur.growLampCount(),
           get room() { return withDrop(cur.room); }, build(roomId) { cur = profileOf(roomId).light; return withDrop(cur.room); } };
}
export const atOf = (light, id) => { const s = (light.room.slots || []).find(x => x.slotId === id); return s ? { x: s.x, y: s.y, z: s.z } : null; };

/* ══ ★ 2026-10-31 총괄 D92 ㉰ — 이사 뒤 «짐 풀기»(하네스의 사람 손) ══════════════════════
   게임은 이사 순간 방에 서 있던 시루·재배판을 가방 «이삿짐»에 넣는다(oneroom §clearPlacements · first_play §boxCropPot) —
   돌던 것은 놓을 때까지 멈추고 · 거둔 것은 빈 용기가 된다 · 사람이 가구를 놓고 꺼내 놓는다.
   하네스엔 그 손이 없어 원룸 채소가 영영 가방에 남는다(이사 뒤 채소 돈 0) ⇒ 이 손이 푼다(총괄 ㉰ — 기본 ㉮ · legacy ㉯):
     ㉮ 콩나물은 beanAt(기본 banjiha-dresser:1 — 원룸 프로필 기준 배치 D 의 서랍장 · 하네스 resowCrop 이 날마다 쓰는 그 칸) ·
        무순은 musunAt(기본 banjiha-desk:0 — 하네스 MUSUN_AT) · 빈 용기(거둔 채 이사한 것)는 씨앗이 있으면 심는다(사람의 [🌱 심기])
     ㉯ opt.legacy — 옛 oneroom §reseatCrops 그대로 room.slots[0] 한 점(창턱 sill:0 · 옛 숫자와 견주기용 · probe_branches --legacy-seat)
   ⚠ 한 칸에 무리로 앉히는 것은 하네스의 옛 모형 그대로다(resowCrop at — 자리 하나에 시루 전부) — 게임의 각개 자리는 안 흉내 낸다.
   ⚠ 그 이름이 방에 없으면 room.slots[0] 으로 물러나고 fallback 에 적는다(지어내지 않는다).
   반환 { placed, sown, left, at: {종류: 자리}, fallback: [...] } */
export function unpackCropsAfterMove(S, light, opt = {}) {
  const fp = S && S.firstPlay;
  const out = { placed: 0, sown: 0, left: 0, at: {}, fallback: [] };
  if (!fp || !fp.enabled) return out;
  const slots = (light && light.room && light.room.slots) || [];
  const has = id => slots.some(s => s && s.slotId === id);
  const first = slots[0] ? slots[0].slotId : null;
  for (const site of cropSites(fp)) {
    const kind = site.kind || 'beansprout';
    const want = opt.legacy ? first : kind === 'musun' ? (opt.musunAt || 'banjiha-desk:0') : (opt.beanAt || 'banjiha-dresser:1');
    const at = want && has(want) ? want : first;
    if (at !== want) out.fallback.push(`${kind}:${want}→${at}`);
    if (!at) continue;
    for (const p of idleCropPots(site)) {
      try { placeCrop(fp, kind, at, { slots, potId: p.id, day: S.day }); out.placed++; out.at[kind] = at; }
      catch { out.left++; continue; }
      if (p.sown === false && !p.harvested && p.startedOnDay == null) { try { sowCrop(S, p.id, { kind }); out.sown++; } catch { } }
    }
    syncCropLead(site);
  }
  return out;
}

/* ══ 퀘스트 스냅샷 — game.html §questSnapshotNow 와 같은 칸(quest.js §스냅샷 계약) ══════════
   ⚠ mealKinds 는 턴(firstPlayEvent.portions)에서 · 모르면 [] · cash/target 은 부르는 쪽이 준다 */
export function questSnapshotOf(S, io, opt = {}) {
  const fp = S.firstPlay || {};
  const ts = S.tutorial || {};
  let cropPots = [];
  try { cropPots = (cropPotList(fp, S.day) || []).map(r => ({ kind: r.kind || 'beansprout', harvestCount: r.harvestCount || 0,
                                                               placed: !!r.placed, watered: r.startedOnDay != null || !!r.growing || !!r.ready || !!r.harvested,
                                                               /* ★ 2026-10-31 plan — game.html §questSnapshotNow 와 같은 자(돌던 것 · 놓였나와 무관 — oneroom_unpack 채소 갈래) */
                                                               growing: !!(r.started && !r.harvested),
                                                               daysLeft: Number.isInteger(r.daysLeft) ? r.daysLeft : null })); } catch { cropPots = []; }   /* ★ 12-16 friend 칩 — game §questSnapshotNow 와 같은 칸 */
  let motherLeaves = 0, motherVarieLeaves = 0, motherVarieMatured = 0;
  if (hasPlant(S)) {
    try { const st = io.growth.leafStats(); motherLeaves = (st && st.leaves) || 0; motherVarieLeaves = (st && st.variegatedLeaves) || 0; } catch { }
    try { const ls = io.growth.leafState ? io.growth.leafState() : null; motherVarieMatured = Array.isArray(ls) ? ls.filter(r => r && r.varie && r.matured && !r.dropped).length : null; } catch { motherVarieMatured = null; }
  }
  /* ★ 2026-11-01 총괄 D100 §2 끝 — game.html §questSnapshotNow 와 같은 자: 몬스테라가 온 뒤 첫 화분이 없으면(그루째 팜) null(wait_varie 가 없는 그루를 안 기다림) */
  if (!hasPlant(S) && fp.monstera && fp.monstera.arrived && !pot0(S)) motherVarieMatured = null;
  const cuts = (cuttingsOf(S) || []).map(c => ({ method: c.method, status: c.status, varieFromCut: !!c.varieFromCut,
                                                 varieLightBand: c.varieLightBand || null, rootedOnDay: Number.isInteger(c.rootedOnDay) ? c.rootedOnDay : null,
                                                 gen: Number.isInteger(c.gen) ? c.gen : null }));   /* D41 — game.html §questSnapshotNow 와 같게 */
  let story = null; try { story = storyOf(S); } catch { story = null; }
  const movedOut = !!ts.movedOut;
  /* ★★ 2026-11-01 총괄 D100 ③ — game.html §questSnapshotNow 와 같은 자(이사 창 varieSourcesNow: 첫 화분은 지금 잎 · 다른 화분은 p.variegated · 삽수는 varieFromCut ∧ 안 죽음) */
  const p0h = (S.pots || [])[0] || null;
  const varieSourceN = (p0h && motherVarieLeaves > 0 ? 1 : 0) + (S.pots || []).filter(p => p && p !== p0h && p.variegated).length
                     + (S.cuttings || []).filter(c => c && c.varieFromCut && c.status !== 'dead').length;
  return {
    varieSourceN, monsteraPots: Array.isArray(S.pots) ? S.pots.length : null,
    monsteraSeeds: (() => { try { return stockOf(S, 'monstera_seed') || 0; } catch { return null; } })(),
    emptyPotItems: (() => { try { return Object.values(POT_KINDS).reduce((a, k) => a + ((k && k.itemId) ? (stockOf(S, k.itemId) || 0) : 0), 0); } catch { return null; } })(),
    emptyPotsPlaced: Array.isArray(S.emptyPots) ? S.emptyPots.length : 0,
    day: S.day, firstPlayDone: !!fp.completed,
    cropHarvestTotal: (() => { try { return cropSites(fp).reduce((a, s) => a + (s.harvestCount || 0), 0); } catch { return 0; } })(),
    cropPots, mealKinds: opt.mealKinds || [], motherLeaves, motherVarieLeaves, motherVarieMatured,
    cuttings: cuts, varieSaleCount: (ts.varieSale && ts.varieSale.count) || 0,
    lampUnlocked: !!(ts.lamp && ts.lamp.unlocked), lampOwned: (ts.lamp && ts.lamp.owned) || 0,
    lampPlaced: ts.lamp && Number.isInteger(ts.lamp.placed) ? ts.lamp.placed : null,
    monsteraArrived: !!(fp.monstera && fp.monstera.arrived), monsteraHomed: !!(fp.monstera && fp.monstera.guide && fp.monstera.guide.moved),
    /* ★ 2026-10-30 D90 ④ — game.html §questSnapshotNow 와 같은 함수(곳간 판 횟수 · 이레치 밥상 몫 넘친 g) */
    pantrySoldCount: (() => { try { return pantrySoldCountOf(fp); } catch { return null; } })(),
    pantryOverKeepGrams: (() => { try { return pantryKeepStatus(fp).overKeepGrams; } catch { return null; } })(),
    /* ★ 2026-10-31 D93 ⑤ — game.html §questSnapshotNow 와 같은 칸(곳간을 마지막으로 판 날 · first_play §noteLastSold) */
    pantryLastSoldDay: (() => { const d = fp && fp.food && fp.food.pantryLastSoldDay; return Number.isInteger(d) ? d : null; })(),
    /* ★ 2026-10-08 — game.html questSnapshotNow §monsteraGrowing 과 같은 자(그날 하늘 · 자리 표 · bandOf · 안 자람 셋 아님). real 판의 날씨 기댓값은 화면만 쓴다 */
    monsteraGrowing: (() => { const p0 = pot0(S); if (!p0 || !p0.slotId) return false;
      try { const sky = io.light.skyFor(S.day, S.sim); const d = io.light.dliOfSlot(p0.at ? p0 : p0.slotId, { weather: sky.weather, season: sky.season, lampCount: (S.lamps && S.lamps.count) || 0, litHours: (S.lamps && S.lamps.litHours) || 0 });
            const b = io.growth.bandOf ? io.growth.bandOf(d, false) : null; return b ? !['critical', 'poor', 'stagnant'].includes(b.band) : null; } catch { return null; } })(),
    movedOut, movedInOnDay: story && Number.isInteger(story.movedInOnDay) ? story.movedInOnDay : null,
    /* ⚠ 2026-10-09 — game.html §questSnapshotNow 와 같게(그루 + 삽수 + 시루 · 예전엔 그루만 셌다) */
    bagPlants: (() => { try {
      const pots = (S.pots || []).filter(p => p && !p.slotId && !p.at).length;
      const cutsInBag = (cuttingsOf(S) || []).filter(c => c && !c.slotId && !c.at).length;
      const crops = (cropPotList(fp, S.day) || []).filter(r => r && r.inBag).length;
      return pots + cutsInBag + crops; } catch { return null; } })(),
    bagCuttings: (() => { try { return (cuttingsOf(S) || []).filter(c => c && c.status !== 'dead' && c.method && !c.slotId && !c.at).length   /* loop §turn.bagCuttings 와 같은 기준 · 지금 상태(놓자마자 바뀐다) */; } catch { return null; } })(),
    /* ★ 2026-10-31 총괄 D92 — game.html §questSnapshotNow 와 같게(가방에 든 몬스테라 화분 수 · oneroom_unpack 둘째 갈래) */
    bagPots: (() => { try { return (S.pots || []).filter(p => p && !p.slotId && !p.at).length; } catch { return null; } })(),
    /* ★ 2026-10-31 총괄 D94 ㉠ — game.html §questSnapshotNow 와 같은 칸(가방에 든 그루 · 삽수 · 새 종 · 작물 빼고 · 투룸 짐 풀기의 끝) */
    bagGrowers: (() => { try {
      const pots = (S.pots || []).filter(p => p && !p.slotId && !p.at).length;
      const cutsInBag = (cuttingsOf(S) || []).filter(c => c && !c.slotId && !c.at).length;
      const sp = speciesPotsOf(S).filter(q => q && !speciesPlaced(q)).length;
      return pots + cutsInBag + sp; } catch { return null; } })(),
    varieSalesSinceMove: (movedOut && story && Number.isInteger(story.varieSaleAtMove)) ? Math.max(0, ((ts.varieSale && ts.varieSale.count) || 0) - story.varieSaleAtMove) : (movedOut ? null : 0),
    cashWon: Number.isFinite(ts.cashWon) ? ts.cashWon : null,
    targetWon: Number.isFinite(opt.targetWon) ? opt.targetWon : null,
    /* ★ 12-16 friend 칩 — game.html §questSnapshotNow 와 같은 칸(가방의 빈 시루 · 오는 시루) */
    siruBag: (() => { try { return stockOf(S, 'siru') + (cropPotList(fp, S.day) || []).filter(r => r && r.kind === 'beansprout' && r.inBag).length; } catch { return null; } })(),
    siruIncoming: (() => { try { return incomingOf(S, 'siru'); } catch { return null; } })(),
    /* ★ 2026-10-09 D45 — game.html §questSnapshotNow 와 같게(새 두 종 곁줄 칸) */
    ...speciesSnapshot(S),
    ...jobShopSnapshot(S),   /* D59 */
    ...jobCareSnapshot(S),   /* B · game.html §questSnapshotNow 와 같게 */
    ...jobBreedSnapshot(S)   /* C */
  };
}
export { pot0 };

/* ★ 2026-10-09 (총괄 D30 «먼저 확인») — 자를 마디의 무늬 잎 등급을 모주 장부(pot.leafGrades)에서 읽어 takeCutting 에 넘긴다.
   ⚠ game.html §cutLeafGradesOf 그대로다(화면 함수라 import 를 못 한다) — 저쪽을 고치면 여기도 같이.
   이것이 없으면 헤드리스 판의 무늬 삽수는 등급을 몰라 값을 매길 때 legacy 산반(35만)으로만 떨어진다(프롤로그 잎 3 하프문 75만도). */
export function cutLeafGradesOf(p, n) {
  const led = (p && p.leafGrades && typeof p.leafGrades === 'object') ? p.leafGrades : null;
  const births = Array.isArray(n && n.leafBirths) ? n.leafBirths : null;
  if (!led || !births || !Number.isInteger(n.leaves) || births.length !== n.leaves) return null;
  const v = n.variegatedLeaves || 0;
  if (v < 1) return null;
  const got = births.map(Number).filter(lb => Number.isFinite(lb) && led[lb])
                    .sort((a, b) => a - b).map(lb => led[lb]);
  if (!got.length) return null;
  const take = got.slice(-Math.min(v, n.leaves));
  const out = new Array(n.leaves).fill(null);
  for (let i = 0; i < take.length; i++) out[n.leaves - take.length + i] = take[i];
  return out;
}
