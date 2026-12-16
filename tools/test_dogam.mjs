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
     node tools/test_dogam.mjs
============================================================ */
import fs from 'node:fs';
import { DOGAM_TABS, DOGAM_KEYS, DOGAM_NAME_KO, DOGAM_TAB_OF, cropStageOf, dogamNote, dogamSweep, dogamHarvest, dogamPhase, dogamLeaves,
         dogamMemoReset, cuttingLeafCardsOf, cuttingLeafCardOf, dogamEnsure, dogamTouchWho, packDogam, dogamCountOf, dogamNewKeys, dogamSeen, dogamImgOf } from '../src/game/dogam.js';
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

let fail = 0;
for (const r of results) { if (r[0] === 'FAIL') fail++; console.log(r[0] === 'INFO' ? r[1] : `${r[0]}  ${r[1]}${r[2] ? '  → ' + r[2] : ''}`); }
console.log(`\n${results.filter(r => r[0] === 'PASS').length} PASS · ${fail} FAIL`);
process.exit(fail ? 1 : 0);
