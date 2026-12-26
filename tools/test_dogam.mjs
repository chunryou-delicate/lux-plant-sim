/* ============================================================
   tools/test_dogam.mjs — ★ 12-16 도감 기록(S.dogam · src/game/dogam.js · plan-dogam-20261216 §1 · §2 · §4)
   ------------------------------------------------------------
     A 칸 표 — 마흔(밥상 14 · 몬스테라 7 · 무늬 19) · 이름 마흔 · 카드 칸 = cards/card_mon_*.webp 스물 · 무늬 셈이 내는 카드는 다 칸 안
     B 작물 꼴 문턱 — room_view 의 두 줄(`p01 < 0.34 ? 's' : p01 < 0.7 ? 'm' : 'l'`)과 cropStageOf 가 같다
     C 적기 — 처음 'new'(nw) · 다음 'more'(n+1) · count:false 면 n 그대로 · 모르는 열쇠 null
     D 훑기 — 놓이고 심은 판만 꼴 · 가방 · 안 심음 · 거둔 판은 안 셈 · 놓인 시루 5 · 8 · 내 몬스테라
     E 거둠 — 두 작물을 한 번에 거두면 각자 품질 · 같은 품질은 n
     F 단계 — prime 뒤 바뀐 날만 · 도착(처음 보는 그루)의 leaf_young 은 안 셈 · leaf_mature 는 칸이 아니다
     G 다 자란 잎 — 처음 보는 그루 · prime 은 안 셈 · 새로 다 자란 무늬 잎 → 성숙잎만 · 무지 → 무늬 없는 잎 + album · backfill → unknown
     H 삽수 잎 — 사건 → 카드가 shop §bestLeafCardOf 와 같은 셈 · 처음 보는 꼴 표시
     I 옛 세이브 채움 — Day 0 은 빈 칸 · 칸이 있으면 안 건드림 · 거둔 판 → 꼴 셋 unknown · 품질 · 시루 · 내 몬스테라 · 첫 새순 날 · album · 삽수 잎
     J 이름 — 장부에 있는 그루는 지금 이름으로 덮고 없으면 마지막 이름 그대로
     K 세이브 — 칸 없는 판은 «dogam» 키가 글에 없다 · 있으면 싣고 모르는 열쇠 · 깨진 값은 버린다 · nw 도 싣는다
     L 다음 목표(12-25 x4) — 지금 할 수 있는 것 가운데 가장 가까운 칸 · 못 하는 것은 안 고름 · 아무것도 안 적음
     L-2 자라는 도중 옮긴 시루(12-26 y2) — 말한 맛 = 정말 거둔 맛(게임 하루 셈으로 끝까지 키워 견줌) · 앞날의 빛을 못 읽으면 안 권한다
     L-3 맛 칸은 지금 이 방에 그 맛이 날 칸이 있을 때만(12-26 y2b)
     M 칸 마흔 어디를 눌러도 «어떻게 하면 볼 수 있나» 한 줄 · 이름은 안 새고 · 무늬 칸은 약속하지 않는다
     N 어떤 판이든 목표가 가리키는 칸은 빈 칸이고, 목표를 채우면 다음 목표로 넘어간다
     node tools/test_dogam.mjs
============================================================ */
import fs from 'node:fs';
import { DOGAM_TABS, DOGAM_KEYS, DOGAM_NAME_KO, DOGAM_TAB_OF, cropStageOf, dogamNote, dogamSweep, dogamHarvest, dogamPhase, dogamLeaves,
         dogamMemoReset, cuttingLeafCardsOf, cuttingLeafCardOf, dogamEnsure, dogamTouchWho, packDogam, dogamCountOf, dogamNewKeys, dogamSeen, dogamImgOf,
         dogamGoal, dogamGoalKo, dogamHowOf, cropDliAtHarvest, DOGAM_LUCK_KO } from '../src/game/dogam.js';
import { createFirstPlayState, placeCrop, waterBeansprout, advanceBeansproutDay, harvestBeansprout, cropPotList, cropQualityOf, firstPlayRulesFromBalance } from '../src/game/first_play.js';
import { leafCardOf, leafSkinsFor, bestLeafCardOf } from '../src/game/shop.js';
import { newState } from '../src/game/state.js';
import { serialize } from '../src/game/save.js';

const results = [];
const check = (n, f) => { try { f(); results.push(['PASS', n]); } catch (e) { results.push(['FAIL', n, e && e.message]); } };
const eq = (a, b, m) => { const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) throw new Error(`${m || ''} 기대 ${y} · 실제 ${x}`); };
const ok = (v, m) => { if (!v) throw new Error(m || '거짓'); };
const ST = (day = 3) => ({ day, sim: { seed: 92158 } });

check('A 칸 표 — 마흔 · 쪽 14 · 7 · 19 · 이름 · 그림 자리', () => {
  eq(DOGAM_KEYS.length, 40, '칸 수');
  eq(new Set(DOGAM_KEYS).size, 40, '겹침');
  eq(DOGAM_TABS.map(t => t.rows.reduce((a, r) => a + r.keys.length, 0)), [14, 7, 19], '쪽');
  for (const k of DOGAM_KEYS) { ok(DOGAM_NAME_KO[k] && [...DOGAM_NAME_KO[k]].length <= 7, `이름 ${k}`); ok(DOGAM_TAB_OF[k], `쪽 ${k}`); ok(dogamImgOf(k), `그림 ${k}`); }
  const cards = fs.readdirSync(new URL('../assets/illust/cards/', import.meta.url)).filter(f => /^card_mon_[a-z_]+\.webp$/.test(f) && !/_[ab]\.webp$/.test(f)).map(f => f.replace('.webp', '')).sort();
  eq(DOGAM_KEYS.filter(k => k.startsWith('card_')).sort(), cards, '카드 칸 = 카드 그림');
});
check('A 무늬 셈이 내는 카드는 다 칸 안(등급 셋 × 씨앗 40 × 잎 24)', () => {
  const K = new Set(DOGAM_KEYS), got = new Set();
  for (const g of ['sanban', 'halfmoon', 'fullmoon']) for (let s = 1; s <= 40; s++) for (let lb = 0; lb < 24; lb++) {
    const c = leafCardOf({ grade: g, matSkin: (leafSkinsFor(g, s * 7919, `pot_0${1 + (s % 3)}`, lb) || {}).matSkin || null });
    ok(K.has(c), `칸 밖 카드 ${c}(${g})`); got.add(c);
  }
  ok(got.size >= 17, `나온 카드 ${got.size}`);
  results.push(['INFO', `  나온 무늬 카드 ${got.size}/19`]);
});
check('B 작물 꼴 문턱 = room_view 두 줄', () => {
  const rv = fs.readFileSync(new URL('../src/game/room_view.js', import.meta.url), 'utf8');
  eq(rv.split("const stage = p01 < 0.34 ? 's' : p01 < 0.7 ? 'm' : 'l';").length - 1, 2, 'room_view 문턱 줄');
  for (const [p, w] of [[0, 's'], [0.2, 's'], [0.3399, 's'], [0.34, 'm'], [0.6999, 'm'], [0.7, 'l'], [1, 'l'], [NaN, 's'], [-1, 's'], [3, 'l']]) eq(cropStageOf(p), w, `p01 ${p}`);
});
check('C 적기 — new · more · count:false · 모르는 열쇠', () => {
  const S = ST(5);
  eq(dogamNote(S, 'bean:crisp_white', { pot: 'crop_01' }), 'new');
  eq(S.dogam['bean:crisp_white'], { d: 5, pot: 'crop_01', who: null, n: 1, nw: 1 });
  eq(dogamNote(S, 'bean:crisp_white'), 'more'); eq(S.dogam['bean:crisp_white'].n, 2);
  eq(dogamNote(S, 'bean:crisp_white', { count: false }), 'more'); eq(S.dogam['bean:crisp_white'].n, 2);
  eq(dogamNote(S, 'bean:nope'), null); eq(dogamNote(S, 'radish:s'), null);
  eq(dogamNewKeys(S), ['bean:crisp_white']); eq(dogamSeen(S, ['bean:crisp_white']), 1); eq(dogamNewKeys(S), []);
  eq(dogamCountOf(S), { got: 1, all: 40 }); eq(dogamCountOf(S, 'table'), { got: 1, all: 14 });
});
check('D 훑기 — 놓이고 심은 판만 꼴 · 시루 수 · 내 몬스테라', () => {
  const S = ST(4);
  const row = (id, kind, age, o = {}) => ({ id, kind, placed: true, sown: true, harvested: false, ageDays: age, harvestDays: kind === 'musun' ? 6 : 5, ...o });
  const rows = [row('c1', 'beansprout', 0), row('c2', 'beansprout', 2), row('c3', 'beansprout', 4, { placed: false }),
                row('c4', 'beansprout', 4, { sown: false }), row('c5', 'beansprout', 4, { harvested: true }), row('m1', 'musun', 5)];
  eq(dogamSweep(S, rows), ['bean:s', 'bean:m', 'musun:l'], '꼴');
  eq(dogamSweep(S, rows), [], '두 번째는 같은 값');
  eq(S.dogam['bean:s'].n, 1, '훑기는 n 을 안 늘린다');
  const five = [1, 2, 3, 4, 5].map(i => row('s' + i, 'beansprout', 9, { harvested: true }));
  eq(dogamSweep(S, five.slice(0, 4)), [], '넷'); eq(dogamSweep(S, five), ['siru:5']);
  eq(dogamSweep(S, [...five, row('b1', 'beansprout', 0, { placed: false }), row('b2', 'beansprout', 0, { placed: false }), row('b3', 'beansprout', 0, { placed: false })]), [], '가방 셋은 안 셈');
  eq(dogamSweep(S, [], { homed: false }), []); eq(dogamSweep(S, [], { homed: true, homePot: 'pot_01', homeWho: '몬스테라' }), ['mon:home']);
  eq(S.dogam['mon:home'].pot, 'pot_01');
});
check('E 거둠 — 각자 품질 · n', () => {
  const S = ST(5);
  eq(dogamHarvest(S, { perPot: [{ id: 'c1', kind: 'beansprout', quality: 'crisp_white' }, { id: 'm1', kind: 'musun', quality: 'leggy_bland' }] }), ['bean:crisp_white', 'musun:leggy_bland']);
  eq(dogamHarvest(S, { perPot: [{ id: 'c2', kind: 'beansprout', quality: 'crisp_white' }] }), []);
  eq(S.dogam['bean:crisp_white'].n, 2); eq(S.dogam['bean:crisp_white'].pot, 'c1');
  eq(dogamHarvest(S, null), []); eq(dogamHarvest(S, { perPot: [{ kind: 'radish', quality: 'x' }] }), []);
});
check('F 단계 — 바뀐 날만 · 도착 leaf_young 안 셈 · leaf_mature 칸 아님', () => {
  dogamMemoReset(); const S = ST(11);
  eq(dogamPhase(S, 'pot_01', 'leaf_young'), null, '처음 보는 그루(도착)');
  eq(dogamPhase(S, 'pot_01', 'leaf_young'), null, '그대로');
  S.day = 15; eq(dogamPhase(S, 'pot_01', 'leaf_mid'), 'leaf:mid');
  S.day = 30; eq(dogamPhase(S, 'pot_01', 'axis_rising'), 'leaf:axis');
  S.day = 41; eq(dogamPhase(S, 'pot_01', 'spear_opening'), 'leaf:opening');
  S.day = 47; eq(dogamPhase(S, 'pot_01', 'leaf_young'), 'leaf:young', '둘째 잎의 어린잎');
  S.day = 60; eq(dogamPhase(S, 'pot_01', 'leaf_mature'), null, 'leaf_mature');
  eq(S.dogam['leaf:mid'].d, 15); eq(S.dogam['leaf:young'].d, 47);
  dogamMemoReset(); eq(dogamPhase(S, 'pot_01', 'axis_rising', { prime: true }), null, 'prime');
  S.day = 70; eq(dogamPhase(S, 'pot_01', 'spear_opening'), null, '이미 찬 칸'); eq(S.dogam['leaf:opening'].n, 2, '두 번째 펴짐은 n');
});
check('G 다 자란 잎 — prime · 새 그루 안 셈 · 무늬 → 성숙잎 · 무지 → 무늬 없는 잎 + album · backfill', () => {
  dogamMemoReset(); const S = ST(50), pot = { id: 'pot_01' };
  const L = (...a) => a.map(([lb, m, v]) => ({ leafBirth: lb, matured: m, varie: v, dropped: false }));
  eq(dogamLeaves(S, pot, L([1, true, false], [2, false, true]), { prime: true }), [], 'prime');
  eq(dogamLeaves(S, pot, L([1, true, false], [2, false, true])), [], '그대로');
  S.day = 56; eq(dogamLeaves(S, pot, L([1, true, false], [2, true, true])), ['leaf:mature'], '무늬 잎 다 자람');
  S.day = 60; eq(dogamLeaves(S, pot, L([1, true, false], [2, true, true], [3, true, false])), ['card_mon_plain'], '무지 잎');
  eq(S.album.card_mon_plain, 60); eq(S.dogam['leaf:mature'].n, 2);
  const bought = { id: 'pot_02' };
  eq(dogamLeaves(S, bought, L([1, true, false], [2, true, true])), [], '산 그루 첫 관찰');
  const B = ST(80); dogamMemoReset();
  eq(dogamLeaves(B, pot, L([1, true, false]), { backfill: true }), []);
  eq(B.dogam['leaf:mature'].d, 'unknown'); eq(B.dogam.card_mon_plain.d, 'unknown'); ok(!B.dogam['leaf:mature'].nw, 'backfill 은 새 띠 없음');
});
check('H 삽수 잎 — 카드 셈 = shop §bestLeafCardOf · 처음 보는 꼴', () => {
  for (const g of ['sanban', 'halfmoon', 'fullmoon']) for (let i = 0; i < 6; i++) {
    const c = { id: `cut_0${i + 1}`, leafGrade: [null, null, g] };
    const S = { day: 30, sim: { seed: 92158 + i * 31 }, cuttings: [c] };
    const best = bestLeafCardOf(S, 'cutting', c.id);
    eq(cuttingLeafCardOf(S, c, 2, g), best && best.card, `${g} ${i}`);
    const got = cuttingLeafCardsOf(S, [{ id: 'cutting_leaf', cuttingId: c.id, variegated: true, grade: g }, { id: 'cutting_leaf', cuttingId: c.id, variegated: false, grade: null }]);
    eq(got.map(x => [x.idx, x.card, x.first]), [[2, best.card, true]]);
  }
  const c = { id: 'cut_01', leafGrade: ['sanban'] }, S = { day: 30, sim: { seed: 1 }, cuttings: [c], dogam: {} };
  const card = cuttingLeafCardOf(S, c, 0, 'sanban'); S.dogam[card] = { d: 3, pot: null, who: null, n: 1 };
  eq(cuttingLeafCardsOf(S, [{ id: 'cutting_leaf', cuttingId: 'cut_01', grade: 'sanban' }]).map(x => x.first), [false], '이미 본 꼴');
  eq(cuttingLeafCardsOf(S, [{ id: 'cutting_leaf', cuttingId: 'cut_09', grade: 'sanban' }]), [], '없는 삽수');
});
check('I 옛 세이브 채움', () => {
  const S0 = ST(0); eq(dogamEnsure(S0).backfill, false); eq(S0.dogam, {});
  const S1 = { day: 9, dogam: { 'bean:s': { d: 0, pot: null, who: null, n: 1 } } }; eq(dogamEnsure(S1, { homed: true }).backfill, false); eq(Object.keys(S1.dogam), ['bean:s']);
  const c = { id: 'cut_01', leafGrade: ['halfmoon'] };
  const S = { day: 40, sim: { seed: 92158 }, album: { card_mon_zebra: 33, card_nope: 1 }, cuttings: [c] };
  const r = dogamEnsure(S, { homed: true, firstSpear: 27, cropPots: [
    { kind: 'beansprout', harvestCount: 2, quality: 'crisp_white', placed: true }, { kind: 'beansprout', harvestCount: 1, quality: 'slightly_green', placed: true },
    { kind: 'beansprout', placed: true }, { kind: 'beansprout', placed: true }, { kind: 'beansprout', placed: true }, { kind: 'musun', placed: true } ] });
  eq(r.backfill, true);
  const B = S.dogam, U = k => B[k] && B[k].d;
  eq(['bean:s', 'bean:m', 'bean:l', 'bean:crisp_white', 'bean:slightly_green', 'siru:5', 'mon:home'].map(U), Array(7).fill('unknown'));
  eq(['bean:green_bitter', 'musun:s', 'siru:8'].map(k => B[k]), [undefined, undefined, undefined], '안 된 것은 비움');
  eq(B['leaf:axis'].d, 27, '첫 새순 날'); eq(B.card_mon_zebra.d, 33, 'album 날'); ok(!B.card_nope, '모르는 카드');
  eq(B[cuttingLeafCardOf(S, c, 0, 'halfmoon')].d, 'unknown', '삽수 잎');
  ok(Object.values(B).every(e => !e.nw), '새 띠 없음');
  const Su = { day: 5, records: {} }; dogamEnsure(Su, { firstSpear: 'unknown' }); eq(Su.dogam['leaf:axis'].d, 'unknown');
});
check('J 이름 — 있는 그루는 지금 이름 · 없으면 마지막 이름', () => {
  const S = ST(9); dogamNote(S, 'mon:home', { pot: 'pot_01', who: '몬스테라' }); dogamNote(S, 'leaf:mid', { pot: 'pot_02', who: '초록이' });
  const names = { pot_01: '봄이' };
  eq(dogamTouchWho(S, id => names[id] || null), 1);
  eq([S.dogam['mon:home'].who, S.dogam['leaf:mid'].who], ['봄이', '초록이']);
});
check('K 세이브 — 칸 없으면 키 없음 · 있으면 싣고 거른다', () => {
  const S = newState({});
  const txt = st => { const o = serialize(st); delete o.savedAt; delete o.savedAtMs; return JSON.stringify(o); };   /* 저장 시각은 매번 다르다 */
  const t0 = txt(S);
  ok(!t0.includes('"dogam"'), '칸 없는 판에 dogam 키');
  S.dogam = {}; ok(!txt(S).includes('"dogam"'), '빈 칸도 안 싣는다');
  eq(txt(S), t0, '빈 칸 = 칸 없음과 같은 글');
  S.dogam = { 'bean:s': { d: 0, pot: 'crop_01', who: null, n: 1, nw: 1 }, 'leaf:mature': { d: 'unknown', pot: null, who: null, n: 0 },
              'radish:s': { d: 1 }, 'bean:m': { d: -3 }, 'bean:l': { d: 2, pot: 5, who: '', n: 'x' } };
  const st = serialize(S).state || serialize(S);
  eq(st.dogam, { 'bean:s': { d: 0, pot: 'crop_01', who: null, n: 1, nw: 1 }, 'bean:l': { d: 2, pot: null, who: null, n: 0 },
                 'leaf:mature': { d: 'unknown', pot: null, who: null, n: 0 } });
  eq(packDogam(null), null); eq(packDogam([]), null); eq(packDogam({}), null);
});

const GR = (id, kind, age, o = {}) => { const hd = kind === 'musun' ? 7 : 5;
  return { id, kind, placed: true, sown: true, started: true, harvested: false, ageDays: age, harvestDays: hd, ready: age >= hd, dliSoFar: null, ...o }; };
const STAY = (r, n) => Array(n).fill(r.dliSoFar == null ? 0.1 : r.dliSoFar);   /* 안 옮긴 시루 — 앞으로도 지금까지와 같은 빛 */
const BOOK = (...ks) => Object.fromEntries(ks.map(k => [k, { d: 1, pot: null, who: null, n: 1 }]));
const BEAN6 = ['bean:s', 'bean:m', 'bean:l', 'bean:crisp_white', 'bean:slightly_green', 'bean:green_bitter'];
const pick = (book, rows, opt) => { const S = { ...ST(20), dogam: BOOK(...book) }, a = JSON.stringify(S), g = dogamGoal(S, rows, opt); eq(JSON.stringify(S), a, '읽기만'); return g; };
check('L 다음 목표 — 크는 작물 · 거둘 작물 · 자리 바꾸기 · 시루 사기 · 몬스테라 차례', () => {
  const R = { banjiha: true, cash: 100000, siruWon: 5000, ahead: STAY };
  let g = pick(['bean:s'], [GR('c1', 'beansprout', 1)], R);
  eq([g.key, g.how, g.n], ['bean:m', 'grow', 1]); eq(dogamGoalKo(g), '지금 크는 콩나물이 내일이면 이 모습입니다');
  g = pick(['bean:s', 'bean:m', 'bean:l'], [GR('c1', 'beansprout', 5, { dliSoFar: 0.1 })], R);
  eq([g.key, g.how], ['bean:crisp_white', 'reap'], '다 자란 시루를 거두면 나올 품질');
  g = pick(['bean:s', 'bean:m', 'bean:l', 'bean:crisp_white'], [GR('c1', 'beansprout', 3, { dliSoFar: 0.5 })], R);
  eq([g.key, g.how, g.n], ['bean:slightly_green', 'keep', 2]); eq(dogamGoalKo(g), '지금 크는 콩나물을 그 자리에 두고 2일 뒤 거두면 볼 수 있습니다'); eq(dogamGoalKo({ ...g, n: 1 }), '지금 크는 콩나물을 그 자리에 두고 내일 거두면 볼 수 있습니다');
  g = pick(['bean:s', 'bean:m', 'bean:l', 'bean:crisp_white', 'siru:5', 'siru:8'], [GR('c1', 'beansprout', 3, { dliSoFar: 0.1 })], R);
  eq([g.key, g.how], ['bean:slightly_green', 'spot'], '시루가 있고 살짝 초록이 비면 그것');
  g = pick(BEAN6, [1, 2, 3].map(i => GR('c' + i, 'beansprout', 1)), { ...R, bag: { beansprout: 2 } }); eq([g.key, g.how, g.n], ['siru:5', 'put', 2]);
  g = pick(BEAN6, [1, 2, 3].map(i => GR('c' + i, 'beansprout', 1)), { ...R, bag: { beansprout: 1 } }); eq([g.key, g.how, g.n], ['siru:5', 'buy', 1]); eq(dogamGoalKo(g), '시루를 1개 더 사서 가방의 시루와 함께 놓으면 볼 수 있습니다');
  eq(pick(BEAN6, [1, 2, 3].map(i => GR('c' + i, 'beansprout', 1)), { ...R, cash: 14999, coming: 2 }), null, 'x7 오는 시루 둘이면 다섯은 안 권한다(여덟은 돈이 모자람)');
  g = pick([...BEAN6, 'siru:5', 'siru:8'], [GR('c1', 'beansprout', 1)], { ...R, arrived: true, homed: false, plant: true, phase: 'leaf_young' }); eq(g.key, 'mon:home');
  g = pick([...BEAN6, 'siru:5', 'siru:8', 'mon:home'], [GR('c1', 'beansprout', 1)], { ...R, arrived: true, homed: true, plant: true, phase: 'leaf_mid' }); eq([g.key, g.how], ['leaf:axis', 'leaf']);
});
check('L-2 자라는 도중 옮긴 시루 — 말한 맛 = 거둔 맛(물 준 날 0~5일째에 옮김 × 어두움 · 조금 밝음 · 볕) · 옛 셈은 틀린다', () => {
  const RULES = firstPlayRulesFromBalance(JSON.parse(fs.readFileSync(new URL('../data/balance/characters.json', import.meta.url), 'utf8')));
  const V = { dark: 0.1, mid: 0.55, sill: 4.8 }, HAVE = ['bean:s', 'bean:m', 'bean:l'];
  let seen = 0, oldWrong = 0;
  for (const a of Object.keys(V)) for (const b of Object.keys(V)) for (let at = 0; at <= RULES.harvestDays; at++) {
    const fp = createFirstPlayState({ enabled: true, rules: RULES }), day = n => { for (let i = 0; i < n; i++) advanceBeansproutDay(fp, V[fp.beansprout.pots[0].slotId], { dliBySlot: V }); };
    const id = fp.beansprout.pots[0].id;
    placeCrop(fp, 'beansprout', a, { potId: id }); waterBeansprout(fp, 1); day(at);
    placeCrop(fp, 'beansprout', b, { potId: id });
    const row = cropPotList(fp, 1 + at)[0], ahead = (r, n) => Array(n).fill(V[r.slotId]);
    eq([row.ageDays, row.started], [at, true], '세운 판');
    const g = pick(HAVE, [row], { ahead });
    ok(g && (g.how === 'keep' || g.how === 'reap'), `목표 없음 ${a}→${b} ${at}`); eq(g.n, RULES.harvestDays - at);
    const old = row.dliSoFar == null ? null : `bean:${cropQualityOf('beansprout', row.dliSoFar).id}`;
    day(RULES.harvestDays - at);
    const r = harvestBeansprout(fp, 1 + RULES.harvestDays), real = `bean:${r.perPot[0].quality}`;
    eq(g.key, real, `${a}→${b} ${at}일째 옮김`); seen++; if (old && old !== real) oldWrong++;
  }
  eq(seen, 54, '갈래 수'); ok(oldWrong >= 5, `옛 셈이 틀린 갈래 ${oldWrong}`);
});
check('L-2 앞날의 빛을 못 읽으면 그 칸을 안 권한다 · 다 자란 것은 앞날이 필요 없다', () => {
  const r = GR('c1', 'beansprout', 3, { dliSoFar: 0.1 }), H = ['bean:s', 'bean:m', 'bean:l'];
  for (const ahead of [undefined, () => null, () => [0.1], () => [0.1, NaN], () => { throw new Error('x'); }]) { eq(cropDliAtHarvest(r, ahead), null); eq(pick(H, [r], { ahead }), null); }
  eq(cropDliAtHarvest(GR('c1', 'beansprout', 5, { dliSoFar: 0.1 })), 0.1); eq(pick(H, [GR('c1', 'beansprout', 5, { dliSoFar: 0.1 })], {}).how, 'reap');
});
check('L-3 맛 칸은 그 맛이 날 칸이 있을 때만 — 반지하 · 원룸 같은 규칙(12-26 y2b)', () => {
  const three = [1, 2, 3].map(i => GR('c' + i, 'beansprout', 1)), H = [...BEAN6.slice(0, 4), 'siru:5', 'siru:8', 'musun:s', 'musun:m', 'musun:l', 'musun:green_crisp'];
  const sp = (bean, musun) => (kind, days) => { eq(days, kind === 'musun' ? 7 : 5, '회전 날수'); return kind === 'musun' ? musun : bean; };
  for (const banjiha of [true, false]) {
    const o = { banjiha, cash: 0 };
    eq(pick(H, three, { ...o, spots: sp(['crisp_white', 'slightly_green'], []) }).key, 'bean:slightly_green');
    eq(pick([...H, 'bean:slightly_green'], three, { ...o, spots: sp(['crisp_white', 'slightly_green'], []) }), null, '볕 드는 칸이 없으면 초록 · 쓴맛을 안 낸다');
    eq(pick([...H, 'bean:slightly_green'], three, { ...o, spots: sp(['green_bitter'], []) }).key, 'bean:green_bitter');
    eq(pick([...H, 'bean:slightly_green'], [...three, GR('m1', 'musun', 1)], { ...o, spots: sp(['slightly_green'], ['leggy_bland']) }).key, 'musun:leggy_bland', '못 하는 초록 · 쓴맛 뒤에 갇히지 않는다');
    eq(pick(H, three, { ...o, spots: () => { throw new Error('x'); } }), null);
  }
});
check('L 못 하는 것은 안 고른다 — 돈 · 용기 · 상점 · 몬스테라 · 방', () => {
  const three = [1, 2, 3].map(i => GR('c' + i, 'beansprout', 1));
  eq(pick(BEAN6, three, { banjiha: true, cash: 9999, siruWon: 5000 }), null, '시루 둘 값이 없다');
  eq(pick(BEAN6, three, { banjiha: false, cash: 999999, siruWon: 5000 }), null, '원룸에서는 시루 다섯을 안 낸다');
  eq(pick(BEAN6.slice(0, 4), three, { banjiha: false, cash: 999999, siruWon: 5000 }), null, '원룸에서는 자리 바꾸기를 안 낸다');
  eq(pick([], [], { banjiha: true, cash: 999999, siruWon: null }), null, '용기도 상점도 없다');
  eq(pick(BEAN6, [], { banjiha: true, cash: 999999, musunOpen: false, musunWon: 5000 }), null, '무순이 아직 상점에 없다');
  eq(pick(BEAN6, [], { banjiha: true, cash: 4000, musunOpen: true, musunWon: 5000 }), null, '무순 살 돈이 없다');
  eq(pick(BEAN6, [], { banjiha: true, cash: 5000, musunOpen: true, musunWon: 5000 }).key, 'musun:s');
  eq(pick([...BEAN6, 'siru:5', 'siru:8'], three, { banjiha: true, arrived: false, plant: true, phase: 'leaf_young' }), null, '몬스테라가 안 왔다');
  eq(pick([...BEAN6, 'siru:5', 'siru:8', 'mon:home'], three, { banjiha: true, arrived: true, homed: true, plant: false }), null, '그루가 없다');
  eq(pick(DOGAM_KEYS, three, { banjiha: true, arrived: true, plant: true, cash: 1e6, siruWon: 5000 }), null, '다 모음');
  eq(dogamGoalKo(null), '');
});
check('M 칸 마흔마다 길 한 줄 · 이름이 안 샌다 · 무늬는 약속하지 않는다', () => {
  for (const k of DOGAM_KEYS) { const h = dogamHowOf(k); ok(h && [...h].length <= 52, `길 ${k}`); ok(!h.includes(DOGAM_NAME_KO[k]), `이름이 샘 ${k}`); }
  for (const r of DOGAM_TABS[2].rows) for (const k of r.keys) eq(dogamHowOf(k), DOGAM_LUCK_KO, k);
  eq(dogamHowOf('radish:s'), null);
});
check('N 목표는 늘 빈 칸 · 채우면 다음 칸으로 · 마흔에서 끝난다', () => {
  const S = ST(30); S.dogam = {};
  const rows = [GR('c1', 'beansprout', 2, { dliSoFar: 0.1 }), GR('m1', 'musun', 2, { dliSoFar: 0.5 })];
  const opt = { banjiha: true, cash: 1e6, siruWon: 5000, musunWon: 5000, musunOpen: true, arrived: true, homed: false, plant: true, phase: 'leaf_young' };
  const seen = [];
  for (let g; (g = dogamGoal(S, rows, opt)); ) { ok(!S.dogam[g.key], `이미 찬 칸 ${g.key}`); ok(dogamGoalKo(g), `빈 글 ${g.key}`); seen.push(g.key); dogamNote(S, g.key); ok(seen.length <= 40, '안 끝남'); }
  eq(seen.length, 40, '마흔을 다 돈다'); ok(seen.indexOf('bean:slightly_green') < seen.indexOf('leaf:mature'), '가까운 것 먼저');
});

let fail = 0;
for (const r of results) { if (r[0] === 'FAIL') fail++; console.log(r[0] === 'INFO' ? r[1] : `${r[0]}  ${r[1]}${r[2] ? '  → ' + r[2] : ''}`); }
console.log(`\n${results.filter(r => r[0] === 'PASS').length} PASS · ${fail} FAIL`);
process.exit(fail ? 1 : 0);
