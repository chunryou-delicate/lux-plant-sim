/* ★★ 12-16 도감 첫 묶음 — 기록(S.dogam) · plan-dogam-20261216 §1 · §2 · §4 · 총괄 c3985654 닫음
   ═══════════════════════════════════════════════════════════════════════
   칸 마흔(밥상 14 · 몬스테라 7 · 무늬 19). 보상 없이 «키워서 본 것»만 찬다(사거나 받기만 한 그루 · 잎은 안 찬다).
   세이브 칸 하나:
     S.dogam = { 열쇠: { d: 처음 날 | 'unknown', pot: 그루 · 시루 · 삽수 id | null, who: 마지막 이름 | null, n: 횟수, nw?: 1 } }
       nw — 아직 도감에서 안 본 새 칸(«새» 띠 · [나] 점 «📖 새 칸 n»). 본 뒤 지운다 · 옛 세이브 채움은 안 단다.
       칸이 하나도 없으면 세이브에 안 싣는다(옛 세이브와 바이트 같음).
   찍는 자리(화면이 부른다 · 하네스는 안 부른다 — 하네스 세이브 · 숫자는 그대로):
     ① 작물 꼴   §dogamSweep — 방이 그리는 꼴 s · m · l(room_view 2335 · 2416 문턱과 같은 §cropStageOf) · 놓이고 심은 판만
     ② 거둠 품질 §dogamHarvest — 거둠 결과 perPot[].quality(두 작물을 한 번에 거두면 각자 품질)
     ③ 시루 수   §dogamSweep — 방에 놓인 콩나물 시루 수(quest.js siru8 `done` 과 같은 셈)가 5 · 8 이상
     ④ 내 몬스테라 §dogamSweep — monsteraHomed(fp.monstera.guide.moved)
     ⑤ 잎 단계   §dogamPhase — 모주 phaseId 가 «어제와 견줘 바뀐» 날만(도착 날 leaf_young 은 안 셈 · Growth 757a8510 §7)
     ⑥ 다 자란 잎 §dogamLeaves — 내 손에서 처음 다 자란 잎(leafState matured) → 성숙잎 · 무지면 «무늬 없는 잎»
     ⑦ 무늬 꼴   §dogamCard — 화분 잎은 드러난 순간(album 과 같은 자리) · 삽수 잎은 §dogamCuttingLeaf(shop §bestLeafCardOf 셈)
   어제 값(⑤ 단계 · ⑥ 다 자란 잎)은 메모리에 둔다 — 화면이 불러온 직후 지금 값을 «prime» 으로 먼저 적어 두므로
     다시 연 판의 첫날에도 바뀜을 놓치지 않는다. 처음 보는 그루(산 그루 · 받은 그루)는 prime 만 하고 안 센다.
   옛 세이브(칸 없음 · Day > 0) §dogamEnsure — 지금 참인 것을 'unknown' 으로 채운다(배너 · 새 띠 없음 · 지어내지 않는다).
   ⛔ 값 · 돈 · 자람은 건드리지 않는다. 이 모듈은 읽기만 하고 S.dogam · S.album 만 쓴다. */
import { leafCardOf, leafSkinsFor } from './shop.js';
import { cropQualityOf, cropKindOf } from './first_play.js';

/* 쪽 셋 · 줄 · 칸(차례가 곧 화면 차례) — img 는 그림 자리(없으면 화면이 회색 네모 + 이름 · §6 «그림이 늦으면») */
const DG = 'assets/illust/dogam/';
const CARD = 'assets/illust/cards/';
export const DOGAM_TABS = Object.freeze([
  Object.freeze({ id: 'table', ko: '밥상', rows: Object.freeze([
    Object.freeze({ ko: '콩나물 자람', keys: Object.freeze(['bean:s', 'bean:m', 'bean:l']) }),
    Object.freeze({ ko: '콩나물 맛', keys: Object.freeze(['bean:crisp_white', 'bean:slightly_green', 'bean:green_bitter']) }),
    Object.freeze({ ko: '무순 자람', keys: Object.freeze(['musun:s', 'musun:m', 'musun:l']) }),
    Object.freeze({ ko: '무순 맛', keys: Object.freeze(['musun:green_crisp', 'musun:pale_green', 'musun:leggy_bland']) }),
    Object.freeze({ ko: '시루', keys: Object.freeze(['siru:5', 'siru:8']) })
  ]) }),
  Object.freeze({ id: 'monstera', ko: '몬스테라', rows: Object.freeze([
    Object.freeze({ ko: null, keys: Object.freeze(['mon:home', 'leaf:axis', 'leaf:opening', 'leaf:young', 'leaf:mid', 'leaf:mature', 'card_mon_plain']) })
  ]) }),
  Object.freeze({ id: 'varie', ko: '무늬', rows: Object.freeze([
    Object.freeze({ ko: '산반', keys: Object.freeze(['card_mon_speckle_greencream', 'card_mon_zebra', 'card_mon_star_greenwhite', 'card_mon_star_greenyellow',
                                                    'card_mon_star_palegreen', 'card_mon_green_yellow', 'card_mon_green_lemonpatch', 'card_mon_neon_lime']) }),
    Object.freeze({ ko: '하프문', keys: Object.freeze(['card_mon_halfmoon_greenwhite', 'card_mon_halfmoon_greencream', 'card_mon_galaxy_tealgold',
                                                     'card_mon_galaxy_darkteal', 'card_mon_star_pinkmint']) }),
    Object.freeze({ ko: '풀문', keys: Object.freeze(['card_mon_variegata_pink', 'card_mon_variegata_gold', 'card_mon_rose_pink', 'card_mon_mauve',
                                                   'card_mon_fullalbo', 'card_mon_charcoal']) })
  ]) })
]);
/* 칸 이름(plan §2 · §2-2 무늬 이름 표 · 7자 안) — varie_grades `ko`(작업 이름)는 그대로 두고 도감 이름은 여기 한 곳 */
export const DOGAM_NAME_KO = Object.freeze({
  'bean:s': '노란 머리', 'bean:m': '길어진 줄기', 'bean:l': '다 자람',
  'bean:crisp_white': '하얗고 아삭', 'bean:slightly_green': '살짝 초록', 'bean:green_bitter': '초록·쓴맛',
  'musun:s': '드문드문 싹', 'musun:m': '촘촘한 떡잎', 'musun:l': '판 가득',
  'musun:green_crisp': '파릇하고 알싸', 'musun:pale_green': '덜 파랗다', 'musun:leggy_bland': '웃자라 밍밍',
  'siru:5': '시루 다섯 판', 'siru:8': '시루 여덟 판',
  'mon:home': '내 몬스테라', 'leaf:axis': '말린 새순', 'leaf:opening': '펴지는 잎', 'leaf:young': '어린잎', 'leaf:mid': '중간잎', 'leaf:mature': '성숙잎',
  card_mon_plain: '무늬 없는 잎',
  card_mon_speckle_greencream: '크림 대리석', card_mon_zebra: '얼룩말 무늬', card_mon_star_greenwhite: '흰 눈밭', card_mon_star_greenyellow: '햇살 줄무늬',
  card_mon_star_palegreen: '별 뿌린 잎', card_mon_green_yellow: '연두 얼룩', card_mon_green_lemonpatch: '레몬 한 조각', card_mon_neon_lime: '형광 연두',
  card_mon_halfmoon_greenwhite: '하얀 반달', card_mon_halfmoon_greencream: '크림 반달', card_mon_galaxy_tealgold: '금빛 은하',
  card_mon_galaxy_darkteal: '밤하늘', card_mon_star_pinkmint: '딸기 민트',
  card_mon_variegata_pink: '분홍 물결', card_mon_variegata_gold: '황금 반쪽', card_mon_rose_pink: '장밋빛 별', card_mon_mauve: '보랏빛 저녁',
  card_mon_fullalbo: '새하얀 잎', card_mon_charcoal: '숯빛'
});
export const DOGAM_KEYS = Object.freeze(DOGAM_TABS.flatMap(t => t.rows.flatMap(r => r.keys)));
const KEYSET = new Set(DOGAM_KEYS);
export const DOGAM_TAB_OF = Object.freeze(Object.fromEntries(DOGAM_TABS.flatMap(t => t.rows.flatMap(r => r.keys.map(k => [k, t.id])))));
/* 그림 자리 — 무늬 · 무지는 카드 그림 · 잎 단계는 ev_leaf_stage 를 뗀 것 · 나머지는 Asset 이 낼 dogam/<열쇠>.webp(`:` → `_`) */
export function dogamImgOf(key) {
  if (!KEYSET.has(key)) return null;
  if (key.startsWith('card_')) return `${CARD}${key}.webp`;
  return `${DG}${key.replace(':', '_')}.webp`;
}
/* 무늬 칸 위 작은 등급 글(쪽 줄 이름과 같다) */
export function dogamGradeKoOf(key) {
  const row = DOGAM_TABS[2].rows.find(r => r.keys.includes(key));
  return row ? row.ko : null;
}

/* ① 방이 그리는 작물 꼴 — room_view §buildBeansprout · §buildMusun 의 `p01 < 0.34 ? 's' : p01 < 0.7 ? 'm' : 'l'` 과 같은 문턱
   (game.html §시루 그림 p01 = 나이 ÷ harvestDays · 0~1 로 자름). tools/test_dogam.mjs 가 room_view 글과 한 글자도 안 다른지 본다 */
export const CROP_STAGE_CUT = Object.freeze([0.34, 0.7]);
export function cropStageOf(p01) {
  const p = Number.isFinite(+p01) ? Math.max(0, Math.min(1, +p01)) : 0;
  return p < CROP_STAGE_CUT[0] ? 's' : p < CROP_STAGE_CUT[1] ? 'm' : 'l';
}
const CROP_HEAD = Object.freeze({ beansprout: 'bean', musun: 'musun' });
/* ⑤ 잎 단계 — 모주 phaseId → 칸(그림 짝은 game.html statusPhase* 그대로) · leaf_mature 는 안 쓴다(⑥ 성숙잎은 다 자란 잎으로 셈) */
export const PHASE_CELL = Object.freeze({ axis_rising: 'leaf:axis', spear_opening: 'leaf:opening', leaf_young: 'leaf:young', leaf_mid: 'leaf:mid' });

const isDay = v => Number.isInteger(v) && v >= 0;
const dayOf = S => (S && Number.isInteger(S.day) && S.day >= 0) ? S.day : 0;
function bookOf(S) {
  if (!S.dogam || typeof S.dogam !== 'object' || Array.isArray(S.dogam)) S.dogam = {};
  return S.dogam;
}
/* 한 칸 적기 — 처음이면 'new'(nw 를 단다) · 이미 있으면 'more'(count 면 n 을 늘린다) · 모르는 열쇠는 null
   opt: { pot, who, count(기본 참), day(기본 S.day) } */
export function dogamNote(S, key, opt = {}) {
  if (!S || !KEYSET.has(key)) return null;
  const B = bookOf(S), e = B[key];
  if (e) {
    if (opt.count !== false) e.n = (Number.isInteger(e.n) && e.n > 0 ? e.n : 0) + 1;
    return 'more';
  }
  const d = isDay(opt.day) ? opt.day : dayOf(S);
  B[key] = { d, pot: opt.pot != null ? String(opt.pot) : null, who: typeof opt.who === 'string' && opt.who ? opt.who : null, n: 1, nw: 1 };
  if (Number.isInteger(opt.no) && opt.no > 0) B[key].no = opt.no;   /* 잎 칸 — 그 그루 · 삽수의 몇 번째 잎(§4 «누구 · n번째 잎») */
  return 'new';
}
function noteUnknown(B, key) {
  if (!KEYSET.has(key) || B[key]) return;
  B[key] = { d: 'unknown', pot: null, who: null, n: 0 };
}

/* ─ 어제 값(메모리 · 세이브 밖) ─ */
const MEMO = { phase: new Map(), mat: new Map() };
/* 새 판 · 다른 세이브를 연 때 비운다(화면 §resetStageMemo 와 같은 때) */
export function dogamMemoReset() { MEMO.phase.clear(); MEMO.mat.clear(); }

/* ⑤ 모주 단계 — 어제와 견줘 바뀐 날만 센다. prime: 지금 값만 적는다(불러온 직후 · 새 그루). 돌려줌 새 열쇠 | null */
export function dogamPhase(S, potId, phaseId, opt = {}) {
  if (!S || potId == null || typeof phaseId !== 'string' || !phaseId) return null;
  const id = String(potId), prev = MEMO.phase.get(id);
  MEMO.phase.set(id, phaseId);
  if (opt.prime || prev === undefined || prev === phaseId) return null;
  const key = PHASE_CELL[phaseId];
  if (!key) return null;
  return dogamNote(S, key, { pot: id, who: opt.who }) === 'new' ? key : null;
}

/* ⑥ 다 자란 잎 — rows = growth.leafState()(그 그루를 꽂은 채로 읽은 것). 처음 보는 그루 · prime 이면 지금 다 자란 잎을 적기만.
   돌려줌 새로 찬 열쇠들. backfill(옛 세이브 채움 중)이면 다 자란 잎이 있으면 'unknown' */
export function dogamLeaves(S, pot, rows, opt = {}) {
  const got = [];
  if (!S || !pot || pot.id == null || !Array.isArray(rows)) return got;
  const id = String(pot.id), mat = rows.filter(r => r && r.matured && !r.dropped && Number.isFinite(r.leafBirth));
  const had = MEMO.mat.get(id);
  MEMO.mat.set(id, new Set(mat.map(r => r.leafBirth)));
  if (opt.backfill) {
    const B = bookOf(S);
    if (mat.length) noteUnknown(B, 'leaf:mature');
    if (mat.some(r => !r.varie)) noteUnknown(B, 'card_mon_plain');
    return got;
  }
  if (opt.prime || had === undefined) return got;
  for (const r of mat) {
    if (had.has(r.leafBirth)) continue;
    if (dogamNote(S, 'leaf:mature', { pot: id, who: opt.who }) === 'new') got.push('leaf:mature');
    if (!r.varie) {
      if (dogamNote(S, 'card_mon_plain', { pot: id, who: opt.who }) === 'new') got.push('card_mon_plain');
      albumNote(S, 'card_mon_plain');
    }
  }
  return got;
}
function albumNote(S, card) {
  if (!S.album || typeof S.album !== 'object' || Array.isArray(S.album)) S.album = {};
  if (S.album[card] == null) S.album[card] = dayOf(S);
}

/* ⑦ 무늬 꼴 한 장 — 화분 잎이 드러난 순간 · 삽수 잎(처음 보는 꼴은 화면이 💠 로 미룬 뒤 그 순간). 돌려줌 'new' | 'more' | null */
export function dogamCard(S, card, opt = {}) {
  if (!card || !KEYSET.has(card) || !String(card).startsWith('card_')) return null;
  return dogamNote(S, card, opt);
}
/* 삽수 잎 꼴 — shop §bestLeafCardOf 와 같은 셈(등급 · 판 씨앗 · 삽수 id · 잎 차례 → 성숙 그림 → 카드). 무늬가 아니면 null */
export function cuttingLeafCardOf(S, c, idx, grade) {
  if (!c || c.id == null || !grade || !Number.isInteger(idx) || idx < 0) return null;
  const seed = (S && S.sim && S.sim.seed) || 0;
  const mat = (leafSkinsFor(grade, seed, c.id, idx) || {}).matSkin || null;
  const card = leafCardOf({ grade, matSkin: mat });
  return card && card !== 'card_mon_plain' && KEYSET.has(card) ? card : null;
}
/* 하루가 낸 삽수 잎 사건(propagation §cutting_leaf) → [{ cuttingId, idx, grade, card, first }] · 적지는 않는다(처음 보는 꼴은 화면이 💠 뒤에 §dogamCard).
   잎 차례: 그 삽수 leafGrade 의 끝에서부터(한 턴에 한 삽수가 여러 장이면 뒤엣것이 마지막 칸) */
export function cuttingLeafCardsOf(S, events) {
  const out = [];
  const evs = (Array.isArray(events) ? events : []).filter(e => e && e.id === 'cutting_leaf' && e.grade);
  const byCut = new Map();
  for (const e of evs) { const a = byCut.get(e.cuttingId) || []; a.push(e); byCut.set(e.cuttingId, a); }
  const seenNow = new Set();
  for (const [cid, list] of byCut) {
    const c = ((S && S.cuttings) || []).find(x => x && x.id === cid);
    if (!c || !Array.isArray(c.leafGrade)) continue;
    const L = c.leafGrade.length;
    list.forEach((e, j) => {
      const idx = L - list.length + j;
      if (idx < 0 || c.leafGrade[idx] !== e.grade) return;
      const card = cuttingLeafCardOf(S, c, idx, e.grade);
      if (!card) return;
      const first = !(S.dogam && S.dogam[card]) && !seenNow.has(card);
      seenNow.add(card);
      out.push({ cuttingId: cid, idx, grade: e.grade, card, first });
    });
  }
  return out;
}

/* ①③④ 지금 상태로 훑기 — rows = first_play §cropPotList(S.firstPlay, S.day) · homed = monsteraHomed · homePot = 그 그루 id.
   몇 번 불러도 같은 값(이미 찬 칸은 안 늘린다). 돌려줌 새로 찬 열쇠들 */
export function dogamSweep(S, rows, opt = {}) {
  const got = [];
  if (!S) return got;
  const list = Array.isArray(rows) ? rows : [];
  for (const r of list) {
    const head = r && CROP_HEAD[r.kind];
    if (!head || !r.placed || r.sown === false || r.harvested) continue;
    const p01 = (r.ageDays || 0) / Math.max(1, r.harvestDays || 1);
    const key = `${head}:${cropStageOf(p01)}`;
    if (dogamNote(S, key, { pot: r.id, count: false }) === 'new') got.push(key);
  }
  const sirus = list.filter(r => r && r.kind === 'beansprout' && r.placed).length;
  for (const [need, key] of [[5, 'siru:5'], [8, 'siru:8']])
    if (sirus >= need && dogamNote(S, key, { count: false }) === 'new') got.push(key);
  if (opt.homed && dogamNote(S, 'mon:home', { pot: opt.homePot, who: opt.homeWho, count: false }) === 'new') got.push('mon:home');
  return got;
}
/* ② 거둠 — r = 거둠 결과(perPot[] 의 kind · quality · id). 돌려줌 새로 찬 열쇠들(차례 = perPot 차례) */
export function dogamHarvest(S, r) {
  const got = [];
  for (const p of ((r && r.perPot) || [])) {
    const head = p && CROP_HEAD[p.kind];
    if (!head || !p.quality) continue;
    const key = `${head}:${p.quality}`;
    if (dogamNote(S, key, { pot: p.id }) === 'new') got.push(key);
  }
  return got;
}

/* 옛 세이브 채움 — 칸이 없고 Day > 0 일 때 한 번(배너 · 새 띠 없음). ctx: { cropPots(시루 · 판 장부 전부), homed, firstSpear(날) }
   ⚠ 다 자란 잎은 그루를 꽂아야 읽혀서 화면이 §dogamLeaves(backfill) 로 따로 부른다 */
export function dogamEnsure(S, ctx = {}) {
  if (!S) throw new TypeError('[도감] 상태가 없습니다');
  if (S.dogam && typeof S.dogam === 'object' && !Array.isArray(S.dogam)) return { book: S.dogam, backfill: false };
  const B = S.dogam = {};
  if (dayOf(S) <= 0) return { book: B, backfill: false };
  const pots = Array.isArray(ctx.cropPots) ? ctx.cropPots : [];
  for (const [kind, head] of Object.entries(CROP_HEAD)) {
    const mine = pots.filter(p => p && p.kind === kind);
    if (mine.some(p => (p.harvestCount || 0) >= 1 || p.harvested)) for (const s of ['s', 'm', 'l']) noteUnknown(B, `${head}:${s}`);
    for (const p of mine) if (p.quality) noteUnknown(B, `${head}:${p.quality}`);
  }
  const placedSiru = pots.filter(p => p && p.kind === 'beansprout' && p.placed).length;
  if (placedSiru >= 5) noteUnknown(B, 'siru:5');
  if (placedSiru >= 8) noteUnknown(B, 'siru:8');
  if (ctx.homed) noteUnknown(B, 'mon:home');
  if (isDay(ctx.firstSpear)) B['leaf:axis'] = { d: ctx.firstSpear, pot: null, who: null, n: 1 };   /* 업적 first:spear 의 날(plan §2 «그 날») */
  else if (ctx.firstSpear === 'unknown') noteUnknown(B, 'leaf:axis');
  for (const [card, d] of Object.entries((S.album && typeof S.album === 'object' && !Array.isArray(S.album)) ? S.album : {}))
    if (KEYSET.has(card) && !B[card]) B[card] = { d: isDay(d) ? d : 'unknown', pot: null, who: null, n: 1 };
  for (const c of (Array.isArray(S.cuttings) ? S.cuttings : [])) {
    (Array.isArray(c && c.leafGrade) ? c.leafGrade : []).forEach((g, i) => { const card = g ? cuttingLeafCardOf(S, c, i, g) : null; if (card) noteUnknown(B, card); });
  }
  return { book: B, backfill: true };
}

/* 이름 — 그루가 장부에 있으면 지금 이름(nameOf(pot) 이 문자열)을 who 에 덮는다 · 없으면(팔림 · 남김) 마지막 이름 그대로.
   화면이 세이브 직전 · 이름 바꾼 뒤 부른다(§1 «이름은 굳히지 않는다» · who 는 그루가 없을 때만 보인다) */
export function dogamTouchWho(S, nameOf) {
  if (!S || !S.dogam || typeof nameOf !== 'function') return 0;
  let n = 0;
  for (const e of Object.values(S.dogam)) {
    if (!e || e.pot == null) continue;
    let w = null; try { w = nameOf(e.pot); } catch { w = null; }
    if (typeof w === 'string' && w && e.who !== w) { e.who = w; n++; }
  }
  return n;
}

/* 수 — 쪽마다 찬 칸 · 모두 · 새 칸 */
export function dogamCountOf(S, tabId = null) {
  const B = (S && S.dogam) || {};
  const keys = tabId ? DOGAM_KEYS.filter(k => DOGAM_TAB_OF[k] === tabId) : DOGAM_KEYS;
  return { got: keys.filter(k => B[k]).length, all: keys.length };
}
/* ★★ 12-25 x4 — «다음 목표» 한 칸과 칸마다 «어떻게 하면 볼 수 있나» 한 줄.
     ★ 그림자 칸의 이름은 안 말한다(이름은 ??? 그대로) — 길만 말한다. 운이 드는 무늬 칸은 «나올 때 찹니다»까지만(어느 무늬라고 약속하지 않는다) */
export const DOGAM_HOW_KO = Object.freeze({
  'bean:s': '시루를 놓고 콩을 심으면 볼 수 있습니다',
  'bean:m': '심은 콩나물에 물을 주고 며칠 키우면 볼 수 있습니다',
  'bean:l': '콩나물이 다 자랄 무렵 볼 수 있습니다',
  'bean:crisp_white': '어두운 자리에서 키운 콩나물을 거두면 볼 수 있습니다',
  'bean:slightly_green': '시루 하나를 조금 밝은 자리에서 키워 거두면 볼 수 있습니다',
  'bean:green_bitter': '시루 하나를 볕이 잘 드는 자리에서 키워 거두면 볼 수 있습니다. 먹을 몫은 줄어듭니다',
  'musun:s': '새싹 재배판을 놓고 무 씨앗을 심으면 볼 수 있습니다',
  'musun:m': '심은 무순에 물을 주고 며칠 키우면 볼 수 있습니다',
  'musun:l': '무순이 다 자랄 무렵 볼 수 있습니다',
  'musun:green_crisp': '밝은 자리에서 키운 무순을 거두면 볼 수 있습니다',
  'musun:pale_green': '조금 어두운 자리에서 키운 무순을 거두면 볼 수 있습니다',
  'musun:leggy_bland': '아주 어두운 자리에서 키운 무순을 거두면 볼 수 있습니다. 먹을 몫은 줄어듭니다',
  'siru:5': '콩나물 시루를 다섯 개 놓으면 볼 수 있습니다',
  'siru:8': '콩나물 시루를 여덟 개 놓으면 볼 수 있습니다',
  'mon:home': '집에 온 몬스테라를 다른 자리로 옮겨 주면 볼 수 있습니다',
  'leaf:axis': '몬스테라에 새순이 올라오면 볼 수 있습니다',
  'leaf:opening': '몬스테라의 새순이 펴지기 시작하면 볼 수 있습니다',
  'leaf:young': '몬스테라의 새순이 다 펴지면 볼 수 있습니다',
  'leaf:mid': '몬스테라의 어린잎이 더 자라면 볼 수 있습니다',
  'leaf:mature': '몬스테라 잎이 다 자라면 볼 수 있습니다',
  card_mon_plain: '무늬 없이 난 잎이 다 자라면 볼 수 있습니다'
});
export const DOGAM_LUCK_KO = '키우다 보면 새 잎에 무늬가 나올 때가 있습니다. 어떤 무늬일지는 펴져 봐야 압니다';
export function dogamHowOf(key) { return KEYSET.has(key) ? (DOGAM_HOW_KO[key] || DOGAM_LUCK_KO) : null; }
const KIND_KO = Object.freeze({ beansprout: '콩나물', musun: '무순' });
/* 지금 할 수 있는 빈 칸 가운데 가장 가까운 것 — { key, how, n, kindKo } | null. 읽기만 하고 아무것도 안 적는다.
     rows = first_play §cropPotList · opt = { homed, arrived, plant(그루나 삽수가 있나), phase(모주 phaseId), banjiha, bag:{ beansprout, musun }(가방의 빈 용기 수),
       cash, siruWon(시루 한 개 값), musunWon(재배판 + 씨앗 값), musunOpen(상점에 무순이 보이나),
       ahead(줄, n) → 그 시루가 지금 자리에서 앞으로 n일 동안 날마다 받을 빛 [n개] | null,
       spots(작물, 자라는 날) → 지금 이 방의 칸들이 낼 수 있는 맛 id 들(★ 12-26 y2b · 없으면 반지하에서만 여섯을 다 낸다) }
     가까움 = 어림한 날수(안 보이는 수 · 화면에는 자라는 작물의 남은 날만 말한다):
       크는 작물 · 다 자란 작물 → 놓기 · 심기 · 몬스테라 옮기기 → 자리를 바꿔 한 번 더 키우기 → 시루 · 재배판 사기 → 잎 단계 → 다 자란 잎 → 무늬
     ⛔ 못 하는 것은 안 고른다: 용기가 없으면 심기를, 돈이 모자라면 사기를, 몬스테라가 안 왔으면 잎을 내지 않는다.
        «자리를 바꿔 키우기»는 그 맛이 날 칸이 이 방에 있을 때만(§spots) · 시루 다섯 · 여덟은 반지하에서만 */
/* ★ 12-26 y2 — 거둘 때의 평균 빛 = 지금까지 받은 빛 + 남은 날마다 지금 자리가 줄 빛(first_play §거둠과 같은 평균).
     자라는 도중 자리를 옮기면 지금까지의 평균과 거둘 때의 평균이 다른 맛이 된다. 앞날의 빛을 못 읽으면 null(그 칸은 권하지 않는다) */
export function cropDliAtHarvest(r, ahead) {
  const age = r.ageDays || 0, left = r.ready ? 0 : Math.max(0, Math.max(1, r.harvestDays || 1) - age);
  if (age > 0 && !Number.isFinite(r.dliSoFar)) return null;
  if (!left) return age > 0 ? r.dliSoFar : null;
  let next = null; try { next = typeof ahead === 'function' ? ahead(r, left) : null; } catch { next = null; }
  if (!Array.isArray(next) || next.length !== left || !next.every(v => Number.isFinite(v) && v >= 0)) return null;
  return ((age > 0 ? r.dliSoFar * age : 0) + next.reduce((a, v) => a + v, 0)) / (age + left);
}
export function dogamGoal(S, rows, opt = {}) {
  const B = (S && S.dogam) || {}, lack = k => KEYSET.has(k) && !B[k];
  const list = (Array.isArray(rows) ? rows : []).filter(Boolean), out = [];
  const add = (key, days, how, x = {}) => { if (lack(key)) out.push({ key, days, how, ...x }); };
  const cash = Number.isFinite(opt.cash) ? opt.cash : 0, bag = opt.bag || {};
  for (const [kind, head] of Object.entries(CROP_HEAD)) {
    const mine = list.filter(r => r.kind === kind && !r.moveBox), put = mine.filter(r => r.placed), kindKo = KIND_KO[kind];
    const quals = kind === 'beansprout' ? ['slightly_green', 'crisp_white', 'green_bitter'] : ['green_crisp', 'pale_green', 'leggy_bland'];
    for (const r of put) {
      if (r.harvested || !r.started) continue;
      const hd = Math.max(1, r.harvestDays || 1), age = r.ageDays || 0, left = r.ready ? 0 : Math.max(0, hd - age);
      [['s', 0], ['m', CROP_STAGE_CUT[0]], ['l', CROP_STAGE_CUT[1]]].forEach(([st, cut]) => {
        const n = Math.ceil(cut * hd - 1e-9) - age;
        if (n > 0) add(`${head}:${st}`, n, 'grow', { n, kindKo });
      });
      const dli = cropDliAtHarvest(r, opt.ahead);
      if (dli != null) add(`${head}:${cropQualityOf(kind, dli).id}`, left, left > 0 ? 'keep' : 'reap', { n: left, kindKo });
    }
    const has = mine.length > 0 || (bag[kind] || 0) > 0;
    const buy = !has && kind === 'musun' && !!opt.musunOpen && Number.isFinite(opt.musunWon) && cash >= opt.musunWon;
    if (!has && !buy) continue;
    const base = has ? 0 : 3;   /* 사서 오는 날 */
    ['s', 'm', 'l'].forEach((st, i) => add(`${head}:${st}`, base + 0.5 + i * 2, 'sow', { kindKo }));
    let can = opt.banjiha ? quals : [];
    if (typeof opt.spots === 'function') { try { can = opt.spots(kind, cropKindOf(kind).harvestDays) || []; } catch { can = []; } }
    quals.forEach((q, i) => { if (can.includes(q)) add(`${head}:${q}`, base + 5 + i * 0.1, 'spot', { kindKo }); });
  }
  if (opt.banjiha) {
    const n = list.filter(r => r.kind === 'beansprout' && r.placed).length, b = bag.beansprout || 0;
    for (const need of [5, 8]) {
      const k = need - n; if (k <= 0) continue;
      if (b >= k) add(`siru:${need}`, 0.6, 'put', { n: k });
      else if ((opt.coming || 0) >= k - b) continue;   /* x7 — 오는 시루로 찬다 */
      else if (Number.isFinite(opt.siruWon) && cash >= opt.siruWon * (k - b - (opt.coming || 0))) add(`siru:${need}`, 2 + k, 'buy', { n: k - b - (opt.coming || 0), has: b });
    }
  }
  if (opt.arrived && !opt.homed) add('mon:home', 0.4, 'move');
  if (opt.arrived && opt.plant) {
    const PH = ['axis_rising', 'spear_opening', 'leaf_young', 'leaf_mid', 'leaf_mature'], cur = PH.indexOf(opt.phase);
    PH.slice(0, 4).forEach((p, i) => { const step = (i - cur + 5) % 5 || 5; add(PHASE_CELL[p], 8 * (cur < 0 ? i + 1 : step), 'leaf'); });
    add('leaf:mature', 45, 'leaf'); add('card_mon_plain', 46, 'leaf');
    for (const r of DOGAM_TABS[2].rows) for (const k of r.keys) add(k, 60, 'luck');
  }
  let best = null;
  for (const g of out) if (!best || g.days < best.days || (g.days === best.days && DOGAM_KEYS.indexOf(g.key) < DOGAM_KEYS.indexOf(best.key))) best = g;
  return best;
}
/* 목표 한 줄 — 남은 날을 아는 것(크는 작물)과 개수를 아는 것(시루)만 수를 말하고, 나머지는 칸의 길(§dogamHowOf) 그대로 */
export function dogamGoalKo(g) {
  if (!g) return '';
  if (g.how === 'grow') return `지금 크는 ${g.kindKo}이 ${g.n === 1 ? '내일이면' : `${g.n}일 뒤면`} 이 모습입니다`;
  if (g.how === 'reap') return `다 자란 ${g.kindKo}을 거두면 볼 수 있습니다`;
  if (g.how === 'keep') return `지금 크는 ${g.kindKo}을 그 자리에 두고 ${g.n === 1 ? '내일' : `${g.n}일 뒤`} 거두면 볼 수 있습니다`;
  if (g.how === 'put') return `가방의 시루를 ${g.n}개 더 놓으면 볼 수 있습니다`;
  if (g.how === 'buy') return g.has > 0 ? `시루를 ${g.n}개 더 사서 가방의 시루와 함께 놓으면 볼 수 있습니다` : `시루를 ${g.n}개 더 사서 놓으면 볼 수 있습니다`;
  return dogamHowOf(g.key) || '';
}
export function dogamNewKeys(S) {
  const B = (S && S.dogam) || {};
  return DOGAM_KEYS.filter(k => B[k] && B[k].nw);
}
export function dogamSeen(S, keys) {
  const B = (S && S.dogam) || {};
  let n = 0;
  for (const k of (Array.isArray(keys) ? keys : [keys])) if (B[k] && B[k].nw) { delete B[k].nw; n++; }
  return n;
}

/* 도감 창 칸(S.dogamUi) — o: 처음 연 날 · m: 몬스테라 쪽 처음 봄(1) · v: 무늬 쪽 처음 봄(1 · ★ 12-17 ④) · 없으면 null */
export function packDogamUi(U) {
  if (!U || typeof U !== 'object' || Array.isArray(U)) return null;
  const out = {};
  if (isDay(U.o)) out.o = U.o;
  if (U.m) out.m = 1;
  if (U.v) out.v = 1;
  return Object.keys(out).length ? out : null;
}
/* 세이브 — 모르는 열쇠 · 잘못된 값은 버린다 · 칸이 하나도 없으면 null(안 싣는다) */
export function packDogam(B) {
  if (!B || typeof B !== 'object' || Array.isArray(B)) return null;
  const out = {};
  for (const k of DOGAM_KEYS) {
    const e = B[k];
    if (!e || typeof e !== 'object') continue;
    const d = isDay(e.d) ? e.d : e.d === 'unknown' ? 'unknown' : null;
    if (d == null) continue;
    const row = { d, pot: typeof e.pot === 'string' && e.pot ? e.pot : null, who: typeof e.who === 'string' && e.who ? e.who : null,
                  n: Number.isInteger(e.n) && e.n >= 0 ? e.n : 0 };
    if (e.nw) row.nw = 1;
    if (Number.isInteger(e.no) && e.no > 0) row.no = e.no;
    out[k] = row;
  }
  return Object.keys(out).length ? out : null;
}
