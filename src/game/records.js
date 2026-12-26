/* ★★ 12-16 C 첫 묶음 — 업적 «첫 기록»(plan-ui-fun §C «C 첫 묶음 명세» · 열여섯 · 보상 없이 찍기만)
   ═══════════════════════════════════════════════════════════════════════════════
   총괄 가름: 11-03(첫 묶음 그대로) · 12-15 ㉮ 무늬 셋 배너 아래 줄 · ㉯ first:double 뺌 · 12-16 ㉣ 첫 주문 · 몬스테라가 옴 · 첫 이름 더함.
   칸 둘(세이브):
     S.records     = { 열쇠: 날(0 이상 정수) | 'unknown' } — 한 번 적히면 안 지운다(그루를 팔거나 잎을 잘라도 남는다)
     S.recordsWork = { q: [열쇠…](배너 차례) , shown: 배너 낸 날 | null , blk: 배너를 막은 날 | null }
   찍는 셈은 «지금 상태»로 한다 — F2 일기 §diarySnapOf · 옛 세이브 채움(diary §seedOnce)과 같은 자. 손마다 갈고리를 따로 안 단다.
     ⚠ 무늬 셋만 상태로 못 센다(등급은 잎이 날 때 정해지고 사람이 아는 것은 드러난 날 · plan-to-core-next §7 (나))
       → 그날 일기 쪽지(leaf:open · leaf:shown 의 x = 등급 id · diary §diaryNoteLeaf)를 읽는다. F2 leaf:* 와 같은 자리다.
   찍는 날: 원룸 이사(story.movedInOnDay) · 내 집(story.ending.doneOnDay) · 첫 품종(jobBreed.varieties[0].day)은 그 날 · 나머지는 찍은 그날(S.day).
   옛 세이브(칸 없음 · Day > 0): 지금 참인 것을 그 날 또는 'unknown' 으로 채우고 배너는 안 띄운다(한꺼번에 여럿이 서지 않게 · 지어내지 않는다).
   배너: 하루 하나 · 같은 날 둘이면 나머지는 다음 날 · 막은 날(그날 아침 사건 대사 · 이사 · 월세 · 사건 카드 · 끝맺음 장면 — 화면이 §recordsBlockToday)은 다음 날.
   ⛔ 보상(장비 · 가구)은 없다 — E · D 가 선 뒤(plan «보상 표») */
import { diarySnapOf, DIARY_KO } from './diary.js';
import { nickOf } from './nick.js';

export const RECORD_KEYS = Object.freeze(['first:order', 'first:harvest', 'first:monstera', 'first:nick', 'first:spear',
  'first:varie', 'first:halfmoon', 'first:fullmoon', 'first:root', 'first:sale', 'move:oneroom', 'home:buy',
  'first:delivery', 'first:care_return', 'first:breed_name', 'count:harvest30']);
/* 화면 글 — plan-ui-fun §C 열쇠 표 «화면 이름» 그대로 · 아래 줄은 같은 열쇠의 F2 일기 글(DIARY_KO) · 무늬 셋과 첫 이름만 업적 표가 갖는다 */
export const RECORD_KO = Object.freeze({
  name: Object.freeze({ 'first:order': '첫 주문', 'first:harvest': '첫 거둠', 'first:monstera': '첫 몬스테라', 'first:nick': '첫 이름',
    'first:spear': '첫 새순', 'first:varie': '첫 무늬 잎', 'first:halfmoon': '첫 하프문', 'first:fullmoon': '첫 풀문', 'first:root': '첫 뿌리',
    'first:sale': '첫 판매', 'move:oneroom': '원룸 이사', 'home:buy': '내 집', 'first:delivery': '첫 납품', 'first:care_return': '첫 돌려줌',
    'first:breed_name': '첫 품종', 'count:harvest30': '거둠 서른 번' }),
  sub: Object.freeze({ 'first:nick': '처음으로 식물에 이름을 붙였다.',   /* F3 «대사 · 배너에는 첫 판에 안 넣는다» — 일기 줄의 이름을 뺀 꼴(plan 12-16 ㉣) */
    'first:varie': '처음으로 무늬 잎을 봤다.', 'first:halfmoon': '처음으로 하프문 잎이 나왔다.', 'first:fullmoon': '처음으로 풀문 잎이 나왔다.' }),
  btn: '🏅 업적 {n}/{m}', title: '업적', head: '해낸 것 {n} / {m}', unknown: '날 모름', hidden: '?', bannerIcon: '🏅'
});
const KEYSET = new Set(RECORD_KEYS);
const VARIE = Object.freeze({ sanban: 1, halfmoon: 1, fullmoon: 1 });
const isDay = v => Number.isInteger(v) && v >= 0;

export function recordNameOf(k) { return RECORD_KO.name[k] || null; }
export function recordSubOf(k) { return RECORD_KO.sub[k] || DIARY_KO[k] || ''; }

/* 무늬 셋 — 드러난 잎 등급들(옛 세이브 채움 · 지금 그루의 드러난 장부 + F1 도감 칸) */
function varieSeenNowOf(S) {
  const g = new Set();
  for (const p of (S && Array.isArray(S.pots)) ? S.pots : []) {
    const seen = p && p.leafGradesSeen, led = p && p.leafGrades;
    if (!seen || !led || typeof seen !== 'object' || typeof led !== 'object') continue;
    for (const lb of Object.keys(seen)) if (seen[lb] && VARIE[led[lb]]) g.add(led[lb]);
  }
  const al = S && S.album;
  if (al && typeof al === 'object') for (const id of Object.keys(al)) { const m = /^card_mon_(sanban|halfmoon|fullmoon)_/.exec(id); if (m) g.add(m[1]); }
  return g;
}
/* 무늬 셋 — 오늘 드러난 잎(그날 일기 쪽지 · wip 가 오늘 것일 때만) */
function varieRevealedTodayOf(S) {
  const g = new Set(), W = S && S.diaryWork, wip = W && W.wip;
  if (!wip || wip.d !== (S && S.day) || !Array.isArray(wip.notes)) return g;
  for (const n of wip.notes) { const x = n && /^leaf:/.test(String(n.k)) && n.a && n.a.x; if (x && VARIE[x]) g.add(x); }
  return g;
}
function namedCountOf(S) {
  const sp = (S && S.species && Array.isArray(S.species.pots)) ? S.species.pots : [];
  return [...((S && Array.isArray(S.pots)) ? S.pots : []), ...sp, ...((S && Array.isArray(S.cuttings)) ? S.cuttings : [])].filter(o => o && nickOf(o)).length;
}
/* 지금 참인 열쇠 → 아는 날(정수) | null(날은 상태로 모름). varie = 무늬 등급 모음(옛 세이브 · 드러난 장부) 또는 오늘 드러난 것 */
export function recordsNowOf(S, opt = {}) {
  const out = {};
  if (!S) return out;
  const s = diarySnapOf(S), f = s.f || {}, ts = S.tutorial || {}, st = S.story || {};
  const eb = (S.shop && S.shop.earnedBy) || {};
  const put = (k, ok, day = null) => { if (ok) out[k] = isDay(day) ? day : null; };
  put('first:order', f.seq >= 1);
  put('first:harvest', s.ht > 0);
  put('first:monstera', !!f.ma);
  put('first:nick', namedCountOf(S) > 0);
  put('first:spear', !!s.sp);
  const vg = opt.seed ? varieSeenNowOf(S) : varieRevealedTodayOf(S);
  put('first:varie', vg.size > 0);
  put('first:halfmoon', vg.has('halfmoon'));
  put('first:fullmoon', vg.has('fullmoon'));
  const cuts = Array.isArray(S.cuttings) ? S.cuttings : [];
  put('first:root', cuts.some(c => c && (c.rootedOnDay != null || c.status === 'rooted' || c.status === 'established')) || s.eb.cut > 0);
  put('first:sale', s.eb.pot + s.eb.cut + s.eb.spc > 0 || (+eb.unknown || 0) > 0 || ((ts.varieSale && ts.varieSale.count) || 0) > 0);
  put('move:oneroom', !!ts.movedOut, st.movedInOnDay);
  const end = st.ending || {};
  put('home:buy', isDay(end.doneOnDay), end.doneOnDay);   /* F2 home:buy 와 같은 자(ending §202 · 계약한 날) */
  put('first:delivery', s.done > 0);
  put('first:care_return', s.saved > 0);
  const vars = (S.jobBreed && Array.isArray(S.jobBreed.varieties)) ? S.jobBreed.varieties : [];
  put('first:breed_name', vars.length > 0, vars[0] && vars[0].day);
  put('count:harvest30', s.ht >= 30);
  return out;
}

/* 칸을 세운다 — 부팅 · 새 판 · 세이브를 연 뒤 화면이 한 번 부른다. 칸이 없고 Day > 0 이면 옛 세이브 채움(배너 0) */
export function recordsEnsure(S) {
  if (!S) throw new TypeError('[업적] 상태가 없습니다');
  if (!S.records || typeof S.records !== 'object' || Array.isArray(S.records)) {
    const R = {};
    if ((Number.isInteger(S.day) ? S.day : 0) > 0) {
      const now = recordsNowOf(S, { seed: true });
      for (const k of RECORD_KEYS) if (k in now) R[k] = isDay(now[k]) ? now[k] : 'unknown';
    }
    S.records = R;
  }
  let W = S.recordsWork;
  if (!W || typeof W !== 'object') W = S.recordsWork = { q: [], shown: null, blk: null };
  if (!Array.isArray(W.q)) W.q = [];
  W.q = W.q.filter(k => KEYSET.has(k));
  if (!isDay(W.shown)) W.shown = null;
  if (!isDay(W.blk)) W.blk = null;
  return S.records;
}

/* 지금 상태로 찍는다 — 새로 찍힌 열쇠들(배너 차례에 줄 선다). 화면 손 · 하루 넘기기 앞뒤 · 짧은 틈마다 불러도 같은 값(한 번만 찍힘) */
export function recordsTick(S) {
  recordsEnsure(S);
  const R = S.records, W = S.recordsWork, now = recordsNowOf(S), got = [];
  for (const k of RECORD_KEYS) {
    if (R[k] != null || !(k in now)) continue;
    R[k] = isDay(now[k]) && now[k] <= (S.day | 0) ? now[k] : (S.day | 0);
    got.push(k);
    if (!W.q.includes(k)) W.q.push(k);
  }
  return got;
}
/* 오늘 배너를 막는다(그날 아침 대사 · 사건 카드 · 끝맺음 장면 — 화면이 고른다) */
export function recordsBlockToday(S) { recordsEnsure(S); S.recordsWork.blk = S.day | 0; }
/* 오늘 낼 배너 하나 — 없으면 null. 낸 것으로 적는다(하루 하나) */
export function recordsBannerTake(S, opt = {}) {
  recordsEnsure(S);
  const W = S.recordsWork, d = S.day | 0;
  if (!W.q.length || W.shown === d || W.blk === d) return null;
  const k = W.q.shift();
  W.shown = d;
  const on = S.records[k], late = opt.dayWhenLate === true && isDay(on) && d - on >= 2;   /* ★ 12-26 y17 — 이틀 넘게 늦은 소식은 그 날을 붙인다 */
  return { key: k, title: `${RECORD_KO.bannerIcon} ${recordNameOf(k)}`, sub: (late ? `Day ${on} · ` : '') + recordSubOf(k) };
}
/* ★ 12-26 y17 — 방금 손으로 해낸 업적을 그 손의 알림 아래 한 줄로 낸다: 줄에서 빼고 글을 준다(없으면 null).
     하루 하나(shown) · 막은 날(blk)은 «따로 서는 알림»의 규칙이라 안 건드린다 */
/* ★ 12-26 y17b — 글만 준다(줄에서 안 뺀다). 빼는 것은 사람이 볼 수 있게 서 있던 뒤다 */
export function recordsLineOf(S, key) {
  recordsEnsure(S);
  return S.recordsWork.q.includes(key) ? `${RECORD_KO.bannerIcon} ${recordNameOf(key)}` : null;
}
export function recordsLineTake(S, key) {
  recordsEnsure(S);
  const W = S.recordsWork;
  if (!W.q.includes(key)) return null;
  W.q = W.q.filter(k => k !== key);
  return `${RECORD_KO.bannerIcon} ${recordNameOf(key)}`;
}
/* 화면 줄 — 찍힌 것은 이름 · 날 · 안 찍힌 것은 «?»(이름을 안 보인다 — 업적은 «해낸 것» · 목표 목록이 되지 않게) */
export function recordsRowsOf(S) {
  const R = (S && S.records && typeof S.records === 'object') ? S.records : {};
  return RECORD_KEYS.map(k => {
    const v = R[k], done = v != null;
    return { key: k, done, name: done ? recordNameOf(k) : RECORD_KO.hidden, day: isDay(v) ? v : null, unknown: v === 'unknown' };
  });
}
export function recordsCountOf(S) { return recordsRowsOf(S).filter(r => r.done).length; }

/* 세이브 묶음 — 모르는 열쇠 · 잘못된 값은 버린다 · 칸 없는 판은 null(안 세운다 · 열 때 §recordsEnsure 가 채운다) */
export function packRecords(R) {
  if (!R || typeof R !== 'object' || Array.isArray(R)) return null;
  const out = {};
  for (const k of RECORD_KEYS) { const v = R[k]; if (isDay(v) || v === 'unknown') out[k] = v; }
  return out;
}
export function packRecordsWork(W) {
  if (!W || typeof W !== 'object' || Array.isArray(W)) return null;
  const q = (Array.isArray(W.q) ? W.q : []).filter(k => KEYSET.has(k));
  return { q: [...new Set(q)].slice(0, RECORD_KEYS.length), shown: isDay(W.shown) ? W.shown : null, blk: isDay(W.blk) ? W.blk : null };
}
