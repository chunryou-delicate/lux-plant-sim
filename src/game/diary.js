/* ============================================================
   src/game/diary.js — F2 자취 일기(plan-ui-fun-20261103 §F2 · «F2 글 표» 11-03 · 총괄 12-15 가름)
   ------------------------------------------------------------
   사람이 하는 일: [나] 창 [📔 일기]를 눌러 지난 날을 넘겨 본다. 하루가 넘어갈 때 한 줄이 저절로 쌓인다.

   ★ 순수 모듈이다 — DOM · 생장 창(io)을 모른다. 게임(game.html)과 하네스가 같은 함수를 부른다(총괄 12-15 덧).
     하루 닫기   loop §nextDay 가 날짜를 올리기 «바로 앞»에 `diaryCloseDay(S, { skyOf })` — 그날(S.day) 한 줄을 S.diary 에 적는다
     밤사이 일   loop §nextDay 끝에 `diaryTurn(S, turn)` — 그루 단계가 바뀐 것을 새 날 몫으로 적어 둔다
     거둠        loop §harvestCrop 이 `diaryHarvestCounts(S)` 앞 · 뒤로 `diaryNoteHarvest(S, before)` — 먼저 거둔 작물 차례
     잎 드러남   화면(💠 누름 · 아침 저절로 · 펼치기 끔 · 프롤로그)이 `diaryNoteLeaf(S, 'leaf:open' | 'leaf:shown', pot, leafNo, grade, first)`
                 (하네스가 잎 줄을 세려면 등급이 드러나는 자리에서 같은 함수를 부른다 — 게임 «펼치기 끔» 길이면 'leaf:shown')
   ★ 그날 일어난 일 = (하루 앞머리 상태 사진 wip.snap 과 지금 상태의 차이) + (날짜가 박힌 칸이 오늘인 것) + (손이 적어 둔 notes).
     밤사이 일(새 잎 · 단계 · 아침 사건 · 뒷일 배너 · 뿌리)은 다음 날 줄에 든다 — 아침에 사람이 보는 날이 그날이다.
   ★ 세이브 칸 둘(처음 쓸 때 선다 · newState 칸 아님 — save §KNOWN_STATE_KEYS 에 안 든다)
     S.diary      = [{ d, k, a }]  열쇠로 적는다(글이 아니라) · a 는 글에 넣을 값(그루 이름 · 번째 · 등급 …)
     S.diaryWork  = { wip: { d, part, snap, notes }, once: { 'first:*': 날 | -1 }, ph: { 화분 id: 단계 id } }
       once — «처음»은 한 번뿐이다. 그날 더 높은 줄에 져도 지나간 것으로 적는다. -1 = 지난 일(날 모름 · 옛 세이브에서 미리 채움)
       part — 하루 중간에 연 판(옛 세이브 · 되감긴 판). 그날 앞쪽 일을 모르므로 날씨 · 빈 날 줄(9)을 안 쓴다(지어내지 않는다)
   ★ 옛 세이브는 빈 일기로 연다 — 지난 날을 지어내지 않는다. «처음»은 지금 상태로 이미 지난 것을 미리 채워 거짓 «처음»을 막는다.
   ★ 값 0 — 아무 수도 안 바꾼다. 화면에 안 열면 그만이다(쌓기는 늘 한다).
   ⚠ 자취 줄(who: 'jachwi')이다 — 수를 말해도 된다. 고아 캐논: 가족 낱말 0(누구에게 쓰는 글이 아니다).
============================================================ */
import { cropSites, CROP_KINDS } from './first_play.js';
import { josa } from './josa.js';
import { potNameOf, nickOf } from './nick.js';
import { SPECIES_KO } from './species.js';
import { BJ_KEYS, bjChoicesOf } from './events_banjiha.js';
import { GRADE_KO } from './job_shop.js';

/* ── 글 표(plan «F2 글 표» 글자 그대로 · plan 이 대조한다) ─────────────── */
export const DIARY_KO = Object.freeze({
  /* 1 이사 · 내 집 · 진로 */
  'move:oneroom': '반지하를 나와 원룸으로 이사했다.',
  'home:buy': '집을 계약했다.',
  'move:home': '내 집으로 이사했다.',
  'career:shop': '가게를 열었다.',
  'career:care': '돌봄 일을 시작했다.',
  'career:breed': '육종을 시작했다.',
  'career_end:shop': '단골이 서른이 됐다.',
  'career_end:care': '살린 화분이 서른이 됐다.',
  'career_end:breed': '이름 붙인 품종이 셋이 됐다.',
  /* 2 사건 카드 · 뒷일 */
  'ev:cat1:a': '창밖 고양이에게 멸치를 조금 줬다.',
  'ev:cat1:b': '창밖 고양이를 가만히 봤다.',
  'ev:cat2:a': '그 고양이가 또 왔다. 멸치를 줬다.',
  'ev:cat2:b': '그 고양이가 또 왔다. 가만히 봤다.',
  'ev:cat3': '고양이가 창 앞 햇볕에 길게 누워 있었다.',
  'ev:parcel:a': '윗집 택배를 올려다 드렸다.',
  'ev:parcel:b': '윗집 택배가 잘못 와서 문에 쪽지를 붙였다.',   /* plan 0d9e6176 D — 카드 단추 «문에 쪽지» */
  'ev:truck:a': '창 앞에 트럭이 섰다. 빛 분포를 켜 봤다.',
  'ev:truck:b': '창 앞에 트럭이 섰다.',
  'ev:grandma': '윗집 할머니가 콩나물은 어둡게 키워야 하얗다고 하셨다.',
  'ev:kids1:a': '등굣길 아이들에게 손을 흔들었다.',
  'ev:kids1:b': '등굣길 아이들이 창 앞에 앉았다 갔다.',
  'ev:kids2': '그 아이들이 또 와서 인사했다.',
  'ev:chuseok:a': '윗집 할머니가 추석 음식을 갖다주신다고 했다.',
  'ev:chuseok:b': '윗집 할머니의 추석 음식을 사양했다.',
  'ev:kimchi': '윗집 할머니가 김치를 주셨다.',
  'ev:side_dish': '할머니가 준 추석 음식을 먹었다.',
  'ev:neighbor_order': '아랫길 반찬가게 사장님이 우리 채소를 사 가셨다.',   /* plan 0d9e6176 D — 결산 길 «오늘» 거짓 · 대사 neighborOrder 첫 줄 */
  /* 3 무늬 드러남(F1) */
  'leaf:open': '{그루} {n}번째 잎을 펼쳐 봤다. {등급}이다.',
  'leaf:shown': '{그루} {n}번째 잎의 무늬가 드러났다. {등급}이다.',
  /* 4 첫 기록 — first:varie · first:halfmoon · first:double 은 걷음(plan 0d9e6176 B: 첫 둘은 같은 드러남의 leaf:* 에 늘 짐 · 쌍혹은 엔진 신호 없음) */
  'first:harvest': '처음으로 콩나물을 거뒀다.',
  'first:spear': '몬스테라에 처음 새순이 올라왔다.',
  'first:root': '삽수가 처음 뿌리를 내렸다.',
  'first:sale': '처음으로 식물이 팔렸다.',
  'count:harvest30': '콩나물을 서른 번 거뒀다.',
  'first:delivery': '처음으로 주문을 납품했다.',
  'first:care_return': '처음으로 맡은 화분을 돌려줬다.',
  'first:breed_name': '처음으로 품종 이름을 지었다.',
  /* 5 생일 · 백일(F3 · 이름 붙인 그루만) */
  'bday:pot': '오늘은 {이름} 생일이다. 온 지 {n}년.',
  'bday:cut': '오늘은 {이름} 생일이다. 자른 지 {n}년.',
  'day100:pot': '오늘은 {이름} 백일이다.',
  'day100:cut': '오늘은 {이름} 백일이다.',
  /* 6 새 종 · 단계 */
  'species:arrive': '{종}{을/를} 들였다.',
  'phase:spear_opening': '{그루} 새순이 펴지기 시작했다.',
  'phase:leaf_mature': '{그루} 잎 하나가 다 자랐다.',
  'phase:axis_rising': '{그루}에 새 줄기가 올라오기 시작했다.',
  /* 7 판매 */
  'sale:cutting': '삽수가 팔렸다.',
  'sale:pot': '몬스테라 화분이 팔렸다.',
  'sell_crop': '남는 채소를 팔았다.',
  /* 8 거둠 — 열쇠는 harvest:{작물 id} */
  'harvest': '{작물}{을/를} 거뒀다.',
  /* 9 날씨(원룸부터만) · 반지하 빈 날 */
  'sky:clear': '하루 종일 맑았다.',
  'sky:cloudy': '하루 종일 흐렸다.',
  'sky:rain': '비가 왔다.',
  'quiet:a': '별일 없는 하루였다.',
  'quiet:b': '조용히 지나간 하루였다.'
});
/* (덧) leaf:* 줄이 S.album 에 처음 든 꼴이면 뒤에 붙인다 */
export const DIARY_FIRST_SEEN = '처음 보는 무늬다.';

/* ── 고르는 차례 — 표 위에서 아래(무리 1~9 · 같은 무리 안은 표의 위 줄) ─────────────── */
export const DIARY_ORDER = Object.freeze(Object.keys(DIARY_KO));
export const DIARY_GROUP = Object.freeze({
  move: 1, home: 1, career: 1, career_end: 1, ev: 2, leaf: 3, first: 4, count: 4,
  bday: 5, day100: 5, species: 6, phase: 6, sale: 7, sell_crop: 7, harvest: 8, sky: 9, quiet: 9
});
const baseKey = k => (String(k).startsWith('harvest:') ? 'harvest' : String(k));
export function diaryRankOf(k) { const i = DIARY_ORDER.indexOf(baseKey(k)); return i < 0 ? Infinity : i; }
export function diaryGroupOf(k) { return DIARY_GROUP[String(k).split(':')[0]] || null; }
const HARVEST_KEYS = new Set(CROP_KINDS.map(c => `harvest:${c.id}`));
export function diaryKnownKey(k) { return typeof k === 'string' && (k === 'harvest' ? false : (!!DIARY_KO[k] || HARVEST_KEYS.has(k))); }
const PHASE_IDS = Object.freeze(['spear_opening', 'leaf_mature', 'axis_rising']);
const LEAF_KEYS = new Set(['leaf:open', 'leaf:shown']);

/* ── 글 짓기 — 값이 하나라도 비면 빈 글(거짓 줄 대신 안 씀) ─────────────── */
export function diaryTextOf(e) {
  if (!e || !diaryKnownKey(e.k)) return '';
  const t = DIARY_KO[baseKey(e.k)];
  const a = (e.a && typeof e.a === 'object') ? e.a : {};
  const val = { '그루': a.g, 'n': a.n, '등급': a.r, '이름': a.i, '종': a.s, '작물': a.c };
  let miss = false;
  const get = w => { const v = val[w]; if (v == null || v === '') { miss = true; return ''; } return String(v); };
  let s = t.replace(/\{(종|작물)\}\{을\/를\}/g, (_, w) => josa(get(w), '을', '를'));
  s = s.replace(/\{(그루|n|등급|이름|종|작물)\}/g, (_, w) => get(w));
  if (miss) return '';
  if (LEAF_KEYS.has(e.k) && a.f) s += ` ${DIARY_FIRST_SEEN}`;
  return s;
}

/* ── 하루 앞머리 상태 사진 — 차이로 «오늘 일어난 일»을 센다 ─────────────── */
export function diaryHarvestCounts(S) {
  const hk = {};
  for (const site of cropSites(S && S.firstPlay)) {
    const k = (site && site.kind) || 'beansprout';
    const pots = site && Array.isArray(site.pots) ? site.pots : [];
    hk[k] = (hk[k] || 0) + pots.reduce((a, p) => a + ((p && Number.isFinite(p.harvestCount)) ? p.harvestCount : 0), 0);
  }
  return hk;
}
export function diarySnapOf(S) {
  const ts = (S && S.tutorial) || {};
  const bs = S && S.firstPlay && S.firstPlay.beansprout;
  /* 콩나물 시루 거둔 횟수 합 — loop §attachEvents turn.cropNow.harvestTotal 과 같은 셈 */
  const ht = bs && Array.isArray(bs.pots) ? bs.pots.reduce((a, p) => a + ((p && p.harvestCount) || 0), 0) : 0;
  const eb = (S && S.shop && S.shop.earnedBy) || {};
  const B = ts.bjEvents;
  return {
    mo: !!ts.movedOut,
    sp: !!(ts.learned && ts.learned.spear),
    ht,
    hk: diaryHarvestCounts(S),
    eb: { pot: +eb.pot || 0, cut: +eb.cutting || 0, spc: +eb.species || 0, crop: (+eb.crop || 0) + (+eb.cropPantry || 0) },   /* spc — 새 종 [💰 팔기] · 구근(shop §creditSpeciesSale) */
    pend: (B && Array.isArray(B.pending) ? B.pending : []).filter(p => p && typeof p.key === 'string' && Number.isInteger(p.day)).map(p => [p.key, p.day]),
    done: (S && S.jobShop && +S.jobShop.done) || 0,
    saved: (S && S.jobCare && +S.jobCare.saved) || 0,
    vars: (S && S.jobBreed && Array.isArray(S.jobBreed.varieties)) ? S.jobBreed.varieties.length : 0
  };
}
const EMPTY_SNAP = Object.freeze({ mo: false, sp: false, ht: 0, hk: {}, eb: { pot: 0, cut: 0, spc: 0, crop: 0 }, pend: [], done: 0, saved: 0, vars: 0 });

/* «처음»을 이미 지난 것 — 옛 세이브를 열 때(일기 칸이 없는 판) 지금 상태에서 미리 채운다. 새 판은 아무것도 안 걸린다 */
function seedOnce(S) {
  const o = {}, past = k => { o[k] = -1; };
  const s = diarySnapOf(S), ts = (S && S.tutorial) || {};
  if (s.ht > 0) past('first:harvest');
  if (s.ht >= 30) past('count:harvest30');
  if (s.sp) past('first:spear');
  const cuts = (S && Array.isArray(S.cuttings)) ? S.cuttings : [];
  if (cuts.some(c => c && (c.rootedOnDay != null || c.status === 'rooted' || c.status === 'established')) || s.eb.cut > 0) past('first:root');
  const eb = (S && S.shop && S.shop.earnedBy) || {};
  if (s.eb.pot + s.eb.cut + s.eb.spc > 0 || (+eb.unknown || 0) > 0) past('first:sale');
  if (s.done > 0) past('first:delivery');
  if (s.saved > 0) past('first:care_return');
  if (s.vars > 0) past('first:breed_name');
  if (((ts.varieSale && ts.varieSale.count) || 0) > 0) past('first:sale');
  return o;
}

/* 일기 칸을 세운다(처음 쓸 때 · 부팅 때 화면이 한 번 부른다). 하루 중간에 연 판은 part */
export function diaryEnsure(S) {
  if (!S) throw new TypeError('[일기] 상태가 없습니다');
  if (!Array.isArray(S.diary)) S.diary = [];
  let W = S.diaryWork;
  if (!W || typeof W !== 'object') W = S.diaryWork = { wip: null, once: seedOnce(S), ph: {} };
  if (!W.once || typeof W.once !== 'object') W.once = {};
  if (!W.ph || typeof W.ph !== 'object') W.ph = {};
  const day = Number.isInteger(S.day) ? S.day : 0;
  if (!W.wip || W.wip.d !== day) W.wip = { d: day, part: day > 0 ? 1 : 0, snap: diarySnapOf(S), notes: [] };
  if (!Array.isArray(W.wip.notes)) W.wip.notes = [];
  return W;
}

/* 손이 적어 두는 그날 일(잎 드러남 · 거둠 · 단계) — 오늘(S.day) 몫 */
export function diaryNote(S, k, a = null) {
  const W = diaryEnsure(S);
  const n = { k: String(k) };
  if (a && typeof a === 'object') n.a = { ...a };
  W.wip.notes.push(n);
  return n;
}
/* 잎 드러남 — 게임(game.html §revealUnfurl · §notePotLeafGrades)과 하네스가 같은 손으로 적는다.
   k = 'leaf:open'(💠 누름) | 'leaf:shown'(아침 저절로 · 펼치기 끔 · 프롤로그) · grade = 그 잎 장부 등급 id · first = S.album 에 처음 든 꼴
   그루 이름은 nick §potNameOf(화면 §potNameKo 와 같은 한 곳) · 그루가 없으면(팔림) 이름을 몰라 글이 안 선다 */
export function diaryNoteLeaf(S, k, pot, leafNo, grade, first = false) {
  if (!grade || !GRADE_KO[grade]) return null;   /* 무늬 등급(산반 · 하프문 · 풀문)만 — 무지 잎에 «무늬가 드러났다»는 거짓(plan 0d9e6176 D) */
  return diaryNote(S, k, { g: pot ? potNameOf((S && S.pots) || [], pot) : null, n: leafNo, r: (grade && GRADE_KO[grade]) || null, f: first ? 1 : 0, x: grade || null });
}
/* 거둠 — before = 거두기 전 diaryHarvestCounts(S) · 늘어난 작물을 작물 표 차례로 적는다(한 손에 여럿이면 표 차례 · 여러 손이면 먼저 거둔 것이 먼저) */
export function diaryNoteHarvest(S, before) {
  const now = diaryHarvestCounts(S), out = [];
  for (const c of CROP_KINDS) if ((now[c.id] || 0) > ((before && before[c.id]) || 0)) out.push(diaryNote(S, `harvest:${c.id}`, { c: c.ko }));
  return out;
}
/* 밤사이 단계 — turn.plants 줄마다 단계 id 가 바뀌었으면 새 날 몫으로 적는다(처음 보는 그루는 적기만 · 앞 단계를 모르면 안 씀) */
export function diaryTurn(S, turn) {
  const W = diaryEnsure(S);
  const pots = (S && Array.isArray(S.pots)) ? S.pots : [];
  for (const r of (turn && Array.isArray(turn.plants)) ? turn.plants : []) {
    const id = r && r.growthPhase && r.growthPhase.phaseId;
    if (!r || !r.potId || typeof id !== 'string') continue;
    const prev = W.ph[r.potId];
    if (prev && prev !== id && PHASE_IDS.includes(id)) {
      const p = pots.find(x => x && x.id === r.potId);
      if (p) diaryNote(S, `phase:${id}`, { g: potNameOf(pots, p) });
    }
    W.ph[r.potId] = id;
  }
  for (const k of Object.keys(W.ph)) if (!pots.some(p => p && p.id === k)) delete W.ph[k];
}

/* ── 그날 일어난 일 목록(후보) — 고르기 전 · node 자가 바로 잰다 ───────────────
   wip = 그날 칸({ d, part, snap, notes }) · once = «처음» 칸(여기서 적는다) · opt.skyOf(d) → { weather } */
export function diaryCandidatesOf(S, wip, once = {}, opt = {}) {
  const d = wip.d, prev = wip.snap || EMPTY_SNAP, now = diarySnapOf(S);
  const ts = (S && S.tutorial) || {}, st = (S && S.story) || {};
  const notes = Array.isArray(wip.notes) ? wip.notes : [];
  const out = [];
  const add = (k, a) => { if (diaryKnownKey(k)) out.push(a ? { k, a } : { k }); };
  /* 처음 — 오늘 났으면 줄 후보 · 오늘이 아니어도 지난 것이 보이면 지난 것으로(-1) */
  const first = (k, today, past) => {
    if (once[k] != null) return;
    if (today) { once[k] = d; add(k); } else if (past) once[k] = -1;
  };
  /* 1 이사 · 내 집 · 진로 */
  if (st.movedInOnDay === d) add('move:oneroom');   /* plan 0d9e6176 A — 원룸에 온 날(oneroom §moveIntoOneroom) */
  if (st.ending && st.ending.doneOnDay === d) add('home:buy');
  if (st.homeOnDay === d) add('move:home');
  if (st.job && st.job.id && st.job.since === d) add(`career:${st.job.id}`);
  /* 끝맺음 — 문턱에 닿은 날(가게 단골 30 · 돌봄 살린 30 · 육종 품종 3 · job_* §ending) · 카드 날(story.jobs[id].endedOn)은 그 이튿날이라 안 씀(plan 0d9e6176 A) */
  for (const [j, J, n] of [['shop', S && S.jobShop, 30], ['care', S && S.jobCare, 30], ['breed', S && S.jobBreed, 3]]) if (J && J.milestones && J.milestones[n] === d) add(`career_end:${j}`);
  /* 2 사건 카드 — 단추 둘이면 고른 단추가 있어야(안 고르고 넘긴 날은 글이 거짓) · 단추 하나는 뜬 날 */
  const B = ts.bjEvents;
  if (B && B.seen) for (const key of BJ_KEYS) {
    if (B.seen[key] !== d) continue;
    if (bjChoicesOf(key) >= 2) { const c = B.choice && B.choice[key]; if (c === 0 || c === 1) add(`ev:${key}:${c === 0 ? 'a' : 'b'}`); }
    else add(`ev:${key}`);
  }
  /* 뒷일 배너(김치 · 반찬 택배) — 앞머리에 예약돼 있던 것이 오늘까지 치러져 빠졌으면 */
  { const left = (now.pend || []).map(([k, pd]) => `${k}@${pd}`);
    for (const [k, pd] of prev.pend || []) {
      const i = left.indexOf(`${k}@${pd}`);
      if (i >= 0) { left.splice(i, 1); continue; }
      if (pd <= d && (k === 'kimchi' || k === 'side_dish')) add(`ev:${k}`);
    } }
  if (ts.neighborOrderDay === d) add('ev:neighbor_order');
  /* 3 무늬 드러남 */
  const leafNotes = notes.filter(n => n && LEAF_KEYS.has(n.k) && n.a);
  for (const n of leafNotes) add(n.k, { g: n.a.g, n: n.a.n, r: n.a.r, ...(n.a.f ? { f: 1 } : {}) });
  /* 4 첫 기록 */
  first('first:harvest', now.ht > prev.ht && now.ht > 0, now.ht > 0);
  first('first:spear', now.sp && !prev.sp, now.sp);
  const cuts = (S && Array.isArray(S.cuttings)) ? S.cuttings : [];
  first('first:root', cuts.some(c => c && c.rootedOnDay === d), cuts.some(c => c && (c.rootedOnDay != null || c.status === 'rooted' || c.status === 'established')));
  const sold = s => (s.eb.pot || 0) + (s.eb.cut || 0) + (s.eb.spc || 0);   /* 식물 = 화분 · 삽수 · 새 종(plan 0d9e6176 A) */
  first('first:sale', sold(now) > sold(prev), sold(now) > 0);
  first('count:harvest30', prev.ht < 30 && now.ht >= 30, now.ht >= 30);
  first('first:delivery', now.done > prev.done, now.done > 0);
  first('first:care_return', now.saved > prev.saved, now.saved > 0);
  first('first:breed_name', now.vars > prev.vars, now.vars > 0);
  /* 5 생일 · 백일 — 이름 붙인 그루만 · 날짜를 아는 것만(온 날 · 자른 날 + 360 × k · + 100) */
  const sp = (S && S.species && Array.isArray(S.species.pots)) ? S.species.pots : [];
  const born = [];
  for (const p of (S && Array.isArray(S.pots)) ? S.pots : []) if (p && nickOf(p) && Number.isInteger(p.arrivedOnDay)) born.push(['pot', nickOf(p), p.arrivedOnDay]);
  for (const q of sp) if (q && !q.care && nickOf(q) && Number.isInteger(q.gotDay)) born.push(['pot', nickOf(q), q.gotDay]);
  for (const c of cuts) if (c && c.status !== 'dead' && nickOf(c) && Number.isInteger(c.cutOnDay)) born.push(['cut', nickOf(c), c.cutOnDay]);
  for (const [w, nm, b] of born) {
    const age = d - b;
    if (age > 0 && age % 360 === 0) add(`bday:${w}`, { i: nm, n: age / 360 });
    if (age === 100) add(`day100:${w}`, { i: nm });
  }
  /* 6 새 종(상점 · 맞바꿈으로 온 것 · 맡은 그루 · 자른 윗부분은 아님) · 단계 */
  for (const q of sp) if (q && !q.care && q.gotDay === d && (q.origin === 'shop' || q.origin === 'trade') && SPECIES_KO[q.species]) add('species:arrive', { s: SPECIES_KO[q.species] });
  for (const n of notes) if (n && typeof n.k === 'string' && n.k.startsWith('phase:')) add(n.k, n.a);
  /* 7 판매 */
  if (now.eb.cut > prev.eb.cut) add('sale:cutting');
  if (now.eb.pot > prev.eb.pot) add('sale:pot');
  if (now.eb.crop > prev.eb.crop) add('sell_crop');
  /* 8 거둠 — 손이 적은 차례(먼저 거둔 것) · 손 밖에서 는 것은 작물 표 차례로 */
  { const got = new Set();
    for (const n of notes) if (n && HARVEST_KEYS.has(n.k) && !got.has(n.k)) { got.add(n.k); add(n.k, n.a); }
    for (const c of CROP_KINDS) { const k = `harvest:${c.id}`; if (!got.has(k) && (now.hk[c.id] || 0) > ((prev.hk && prev.hk[c.id]) || 0)) add(k, { c: c.ko }); } }
  /* 9 날씨(원룸부터 · skyFor 의 그날 날씨) · 반지하 빈 날 — 하루 중간에 연 판은 안 씀 */
  if (!wip.part) {
    if (ts.movedOut || ts.homeOwned) {
      let w = null;
      try { const sky = typeof opt.skyOf === 'function' ? opt.skyOf(d) : null; w = sky && sky.weather; } catch (e) { w = null; void e; }
      if (w === 'clear' || w === 'cloudy' || w === 'rain') add(`sky:${w}`);
    } else add(d % 2 === 0 ? 'quiet:a' : 'quiet:b');
  }
  return out;
}
/* 후보 가운데 한 줄 — 표 차례가 가장 앞선 것 · 같으면 먼저 난 것. 글이 안 서는 후보는 건너뜀 */
export function diaryPick(cands) {
  let best = null, br = Infinity;
  for (const c of cands || []) {
    if (!c || !diaryTextOf(c)) continue;
    const r = diaryRankOf(c.k);
    if (r < br) { best = c; br = r; }
  }
  return best;
}

/* ★ 하루 닫기 — 그날(S.day) 한 줄을 적고 다음 날 칸을 연다. loop §nextDay 가 날짜를 올리기 바로 앞에 부른다.
   돌려줌: 적은 (첫) 줄 { d, k, a? } 또는 null(그날 줄이 이미 있음 · 쓸 줄 없음) · 1 무리가 여럿이면 S.diary 에 같은 d 로 여럿 */
export function diaryCloseDay(S, opt = {}) {
  const W = diaryEnsure(S);
  const d = W.wip.d;
  const cands = diaryCandidatesOf(S, W.wip, W.once, opt);
  let line = null;
  if (!S.diary.some(e => e && e.d === d)) {
    /* 1 무리(이사 · 내 집 · 진로)는 그날 선 줄을 표 차례대로 다 적는다 — 엔딩 날은 진로를 고를 때까지 날이 잠겨 셋이 늘 한 날(plan 0d9e6176 C) · 같은 d 줄 여럿 */
    const g1 = [];
    for (const c of cands) if (c && diaryGroupOf(c.k) === 1 && diaryTextOf(c) && !g1.some(x => x.k === c.k)) g1.push(c);
    g1.sort((a, b) => diaryRankOf(a.k) - diaryRankOf(b.k));
    const picks = g1.length ? g1 : [diaryPick(cands)].filter(Boolean);
    for (const c of picks) { const e = { d, k: c.k }; if (c.a) e.a = { ...c.a }; S.diary.push(e); }
    line = picks.length ? S.diary[S.diary.length - picks.length] : null;
  }
  W.wip = { d: d + 1, part: 0, snap: diarySnapOf(S), notes: [] };
  return line;
}

/* ── 화면 — 한 쪽 = 한 주(Day 7k ~ 7k+6) · 줄이 있는 주만 · 오래된 쪽부터 ─────────────── */
export function diaryPagesOf(log) {
  const m = new Map();
  for (const e of Array.isArray(log) ? log : []) {
    if (!e || !Number.isInteger(e.d) || !diaryTextOf(e)) continue;
    const w = Math.floor(e.d / 7);
    if (!m.has(w)) m.set(w, []);
    m.get(w).push(e);
  }
  return [...m.keys()].sort((a, b) => a - b).map(w => ({ week: w, from: w * 7, to: w * 7 + 6, rows: m.get(w).slice().sort((a, b) => a.d - b.d) }));
}

/* ── 세이브 칸 — 모르는 열쇠 · 깨진 값은 버린다(지어내지 않는다) · 없으면 null ─────────────── */
const ARG_KEYS = Object.freeze(['g', 'n', 'r', 'i', 's', 'c', 'f', 'x']);
function cleanArgs(a) {
  if (!a || typeof a !== 'object' || Array.isArray(a)) return null;
  const o = {};
  for (const k of ARG_KEYS) {
    const v = a[k];
    if (typeof v === 'string' && v.length <= 40) o[k] = v;
    else if (Number.isInteger(v) && v >= 0) o[k] = v;
  }
  return Object.keys(o).length ? o : null;
}
function cleanEntry(e) {
  if (!e || !Number.isInteger(e.d) || e.d < 0 || !diaryKnownKey(e.k)) return null;
  const x = { d: e.d, k: e.k }, a = cleanArgs(e.a);
  if (a) x.a = a;
  return diaryTextOf(x) ? x : null;
}
export function packDiary(log) {
  if (!Array.isArray(log)) return null;
  const out = [];
  for (const e of log) { const x = cleanEntry(e); if (x) out.push(x); }
  return out;
}
const int0 = v => (Number.isInteger(v) && v >= 0 ? v : 0);
function cleanSnap(s) {
  if (!s || typeof s !== 'object') return null;
  const hk = {};
  for (const [k, v] of Object.entries(s.hk || {})) if (typeof k === 'string' && Number.isFinite(v)) hk[k] = Math.max(0, Math.round(v));
  const eb = s.eb || {};
  return {
    mo: !!s.mo, sp: !!s.sp, ht: int0(s.ht), hk,
    eb: { pot: Math.max(0, +eb.pot || 0), cut: Math.max(0, +eb.cut || 0), spc: Math.max(0, +eb.spc || 0), crop: Math.max(0, +eb.crop || 0) },
    pend: (Array.isArray(s.pend) ? s.pend : []).filter(p => Array.isArray(p) && typeof p[0] === 'string' && Number.isInteger(p[1])).map(p => [p[0], p[1]]).slice(0, 8),
    done: int0(s.done), saved: int0(s.saved), vars: int0(s.vars)
  };
}
export function packDiaryWork(W) {
  if (!W || typeof W !== 'object' || !W.wip || !Number.isInteger(W.wip.d)) return null;
  const notes = (Array.isArray(W.wip.notes) ? W.wip.notes : [])
    .filter(n => n && typeof n.k === 'string' && (diaryKnownKey(n.k)))
    .map(n => { const a = cleanArgs(n.a); return a ? { k: n.k, a } : { k: n.k }; }).slice(0, 32);
  const once = {};
  for (const [k, v] of Object.entries(W.once || {})) if (DIARY_KO[k] && Number.isInteger(v) && v >= -1) once[k] = v;
  const ph = {};
  for (const [k, v] of Object.entries(W.ph || {})) if (typeof k === 'string' && typeof v === 'string' && v.length <= 40) ph[k] = v;
  return { wip: { d: W.wip.d, part: W.wip.part ? 1 : 0, snap: cleanSnap(W.wip.snap), notes }, once, ph };
}
/* 풀기 — 칸 없는 판(옛 세이브)은 null 을 돌려준다 → 부르는 쪽이 칸을 안 세운다(처음 쓸 때 diaryEnsure 가 «처음»을 미리 채워 세운다) */
export function unpackDiary(log) { return Array.isArray(log) ? packDiary(log) : null; }
export function unpackDiaryWork(W) { return packDiaryWork(W); }
