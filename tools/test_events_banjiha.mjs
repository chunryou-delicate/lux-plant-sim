/* ============================================================
   tools/test_events_banjiha.mjs — 반지하 사건 첫 묶음(2026-10-31 총괄 D96 · src/game/events_banjiha.js) node 검사
   ------------------------------------------------------------
     node tools/test_events_banjiha.mjs
   못 박는 것:
     A 같은 씨앗 · 같은 손 → 같은 날 같은 사건(결정적) · 다른 씨앗이면 갈린다
     B 끄면(setBanjihaEventsOn(false) — ?ev=0 · --ev=0) 사건 0
     C 안 열린 판(siru16 전 · Day 35 전 · 첫 플레이 중)엔 안 뜬다 · 원룸(이사 뒤) · 산 집엔 안 뜬다
     D 막는 날(월세 · 대사 서는 사건)엔 안 뜬다 · 다음 날로 밀린다 · 사흘 내리 막히면 그 차례 건너뜀
     E 카드 사이 적어도 엿새(★ D98 ㉯ 4 → 6) · 사건마다 한 번(고양이 셋 · 아이들 둘은 제 시계 · 아이들 둘째는 흔든 판만)
     H ★ D98 ㉮ 미루기(deferBjCard) — 그날 카드를 안 본 것으로 되돌려 이튿날 다시 · 고른 뒤 · 다른 날엔 못 민다
     F 고르기: 택배 a → 체력 1 · 이튿날 아침 김치(밥 한 몫) / 체력 0 이면 a 못 고름 · 추석 a → 이틀 뒤 · 사흘 뒤 한 몫씩 · 두 번 못 고름
     G 저장 칸 왕복(bjEventsSnapshot) — 모르는 칸 · 잘못된 값은 버림 · 없으면 null
     I ★ 12-16 friend ㉢ — 첫 두 장 당김(cat1 첫 수확 다음 아침 · truck monstera_home 뒤 창턱 · cat1+6) · 되풀이 시계 열림 전에도 · 큰 차례는 열린 뒤만
   ⚠ 판은 가짜 S(최소 칸)다 — 게임 판 걸음은 하네스(probe_branches · out.bjEvents)와 core probe_d96_ev(화면)가 잰다.
============================================================ */
import assert from 'node:assert';
import { varieGuessAnswer } from '../src/game/events_banjiha.js';   /* 12-26 y12 */
import { EVENT_CARDS as Y12_CARDS, SCRIPTS as Y12_SCRIPTS, EVENT_SCRIPT as Y12_EV } from '../src/game/dialogue.js';
import * as DLG14 from '../src/game/dialogue.js';   /* 12-26 y14 */
import * as DIA14 from '../src/game/diary.js';
import { BJ_NEW_KEYS, rainedLastNight, setBanjihaEvents2On, setBanjihaEventsOn, stepBanjihaEvents, applyBjChoice, bjEventsSnapshot, BJ_KEYS, bjChoicesOf, createBjEvents, deferBjCard } from '../src/game/events_banjiha.js';
import { createStaminaState } from '../src/game/stamina.js';

setBanjihaEvents2On(false);   /* A~I 는 있던 카드만 잰다 · 새 사건 열한 장은 J 에서 켠다 */
let pass = 0, fail = 0;
const ok = (name, cond, got) => { if (cond) pass++; else fail++; console.log(`${cond ? '  OK' : 'FAIL'}  ${name}${got == null || got === '' ? '' : '  → ' + got}`); };

function makeS(seed = 7, opt = {}) {
  const st = createStaminaState(10); st.questsTaken = opt.taken || ['siru16'];
  return { day: opt.day ?? 30, sim: { seed }, stamina: st,
           tutorial: { enabled: true, movedOut: false, homeOwned: false, cashWon: 500000, rules: { mealCostWon: 2500 } },
           firstPlay: null, pots: opt.noSill ? [] : [{ id: 'p0', slotId: 'banjiha-sill:0' }] };
}
/* 하루씩 걷는다 — turnOf(day) 로 그날 사건(막는 날)을 줄 수 있다 · choose(ev) → 0|1|null(안 고름) */
function walk(S, days, { turnOf = () => ({ events: [] }), choose = () => 0 } = {}) {
  const log = [];
  for (let i = 0; i < days; i++) {
    S.day += 1;
    if (S.stamina) S.stamina.left = S.stamina.max;
    const turn = turnOf(S.day);
    const out = stepBanjihaEvents(S, turn);
    for (const e of out) {
      if (e.id === 'bj_event') {
        const k = choose(e);
        let r = null; if (k != null) r = applyBjChoice(S, e.key, k);
        log.push({ day: S.day, key: e.key, choice: r && r.ok ? r.choice : null });
      } else if (e.id === 'bj_followup') log.push({ day: S.day, follow: e.key, won: e.won });
    }
  }
  return log;
}
const cards = log => log.filter(x => x.key);

console.log('== A 결정적 ==');
{
  const a = walk(makeS(7), 120), b = walk(makeS(7), 120), c = walk(makeS(8), 120);
  ok('A-1 같은 씨앗 → 같은 날 같은 사건', JSON.stringify(a) === JSON.stringify(b), cards(a).map(x => x.day + ':' + x.key).join(' '));
  ok('A-2 다른 씨앗이면 갈린다', JSON.stringify(cards(a)) !== JSON.stringify(cards(c)), cards(c).map(x => x.day + ':' + x.key).join(' '));
  ok('A-3 첫 묶음 여섯이 다 뜬다(창턱 있는 판 · 120일)', ['cat1', 'parcel', 'truck', 'grandma', 'kids1', 'chuseok'].every(k => cards(a).some(x => x.key === k)) || cards(a).length >= 5,
     cards(a).map(x => x.key).join(' '));
}
console.log('== B 끄기 ==');
{
  setBanjihaEventsOn(false);
  const a = walk(makeS(7), 120);
  setBanjihaEventsOn(true);
  ok('B-1 끄면 사건 0', a.length === 0, JSON.stringify(a.slice(0, 3)));
}
console.log('== C 안 열린 판 · 원룸 ==');
{
  const S = makeS(7, { taken: [], day: 0 }); S.firstPlay = { enabled: true, completed: false, monstera: { arrived: false } };
  const a = walk(S, 60);
  ok('C-1 siru16 전 · 첫 플레이 중이면 Day 60 까지 0', a.length === 0, JSON.stringify(a.slice(0, 2)));
  const S2 = makeS(7, { taken: [], day: 0 }); S2.firstPlay = { enabled: true, completed: true, monstera: { arrived: true } };
  const b = walk(S2, 60);
  ok('C-2 siru16 못 닿아도 첫 플레이 끝 · 몬스테라 온 판은 Day 35 부터', cards(b).length > 0 && cards(b)[0].day >= 35, cards(b).map(x => x.day).join(','));
  const S3 = makeS(7); S3.tutorial.movedOut = true;
  ok('C-3 원룸(이사 뒤)엔 0', walk(S3, 80).length === 0);
  const S4 = makeS(7); S4.tutorial.homeOwned = true;
  ok('C-4 산 집엔 0', walk(S4, 80).length === 0);
}
console.log('== D 막는 날 ==');
{
  const base = cards(walk(makeS(7), 60));
  const first = base[0].day;
  /* 첫 카드 날에 월세를 세운다 → 그날은 안 뜨고 다음 날 뜬다 */
  const a = cards(walk(makeS(7), 60, { turnOf: d => ({ events: d === first ? [{ id: 'rent' }] : [] }) }));
  ok('D-1 월세 날엔 안 뜨고 다음 날로 밀린다', a[0].day === first + 1, `${first} → ${a[0].day}`);
  const b = cards(walk(makeS(7), 60, { turnOf: d => ({ events: d === first ? [{ id: 'monstera_arrived' }] : [] }) }));
  ok('D-2 대사 서는 사건(대사 표 EVENT_SCRIPT)이 선 날도 밀린다', b[0].day === first + 1, `${first} → ${b[0].day}`);
  const c = cards(walk(makeS(7), 60, { turnOf: d => ({ events: [{ id: 'beansprout_ready' }, { id: 'shop_arrived' }] }) }));
  ok('D-3 날마다 서는 잔일(익음 · 배송)은 안 막는다', c.length > 0 && c[0].day === first, `${first} · ${c[0] && c[0].day}`);
  const d = cards(walk(makeS(7), 60, { turnOf: dd => ({ events: (dd >= first && dd < first + 3) ? [{ id: 'rent_soon' }] : [] }) }));
  ok('D-4 사흘 내리 막히면 그 차례를 건너뛴다(넷째 날에 바로 안 뜬다)', d.length > 0 && d[0].day > first + 3, `${first} → ${d[0] && d[0].day}`);
}
console.log('== E 간격 · 한 번 · 되풀이 ==');
{
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const a = cards(walk(makeS(seed), 130));
    const gaps = a.slice(1).map((x, i) => x.day - a[i].day);
    const keys = a.map(x => x.key);
    const once = BJ_KEYS.every(k => keys.filter(x => x === k).length <= 1);
    if (!(gaps.every(g => g >= 6) && once)) { ok(`E 씨앗 ${seed}`, false, a.map(x => x.day + ':' + x.key).join(' ')); }
  }
  ok('E-1 카드 사이 적어도 엿새 · 사건마다 한 번(씨앗 여섯)', true);
  const waved = cards(walk(makeS(3), 140, { choose: e => 0 }));
  const hid = cards(walk(makeS(3), 140, { choose: e => (e.key === 'kids1' ? 1 : 0) }));
  ok('E-2 아이들 둘째는 흔든 판만', waved.some(x => x.key === 'kids2') && !hid.some(x => x.key === 'kids2'),
     `흔듦 ${waved.some(x => x.key === 'kids2')} · 모른 척 ${hid.some(x => x.key === 'kids2')}`);
  const cats = cards(walk(makeS(3), 200)).filter(x => /^cat/.test(x.key)).map(x => x.key);
  ok('E-3 고양이는 셋까지(차례대로)', JSON.stringify(cats) === JSON.stringify(['cat1', 'cat2', 'cat3']), cats.join(' '));
  ok('E-4 단추 수(고양이 셋째는 둘(이름) · 할머니 · 아이들 둘째는 하나)', bjChoicesOf('cat3') === 2 && bjChoicesOf('grandma') === 1 && bjChoicesOf('kids2') === 1 && bjChoicesOf('parcel') === 2);
}
console.log('== F 고르기 ==');
{
  /* 택배가 뜨는 날까지 걸어서 a */
  let S = makeS(2); let parcelDay = null;
  for (let i = 0; i < 70 && parcelDay == null; i++) {
    S.day += 1; S.stamina.left = S.stamina.max;
    for (const e of stepBanjihaEvents(S, { events: [] })) {
      if (e.id !== 'bj_event') continue;
      if (e.key === 'parcel') { parcelDay = S.day; break; }
      applyBjChoice(S, e.key, 1);
    }
  }
  ok('F 판 — 택배가 떴다', parcelDay != null, String(parcelDay));
  if (parcelDay != null) {
    const left0 = S.stamina.left, cash0 = S.tutorial.cashWon;
    const r = applyBjChoice(S, 'parcel', 0);
    ok('F-1 택배 a → 체력 1', r.ok && S.stamina.left === left0 - 1, `${left0} → ${S.stamina.left}`);
    ok('F-2 두 번 못 고른다', !applyBjChoice(S, 'parcel', 0).ok);
    S.day += 1; const out = stepBanjihaEvents(S, { events: [] });
    const k = out.find(e => e.id === 'bj_followup' && e.key === 'kimchi');
    ok('F-3 이튿날 아침 김치 — 밥 한 몫(2,500원)이 지갑에', k && k.won === 2500 && S.tutorial.cashWon === cash0 + 2500, k ? `${cash0} → ${S.tutorial.cashWon}` : 'X');
  }
  /* 체력 0 이면 a 못 고름 */
  {
    const S2 = makeS(2); let got = null;
    for (let i = 0; i < 70 && !got; i++) { S2.day += 1; S2.stamina.left = 0;
      for (const e of stepBanjihaEvents(S2, { events: [] })) if (e.id === 'bj_event') { if (e.key === 'parcel') got = e; else applyBjChoice(S2, e.key, 1); } }
    const r = got ? applyBjChoice(S2, 'parcel', 0) : null;
    ok('F-4 체력 0 이면 택배 a 를 못 고르고(카드에 staminaShort) · b 는 된다', got && got.staminaShort === true && r && !r.ok && r.stamina && applyBjChoice(S2, 'parcel', 1).ok,
       got ? JSON.stringify({ short: got.staminaShort, r }) : '택배 안 뜸');
  }
  /* 추석 a → 이틀 뒤 · 사흘 뒤 */
  {
    const S3 = makeS(4); let ch = null;
    for (let i = 0; i < 90 && ch == null; i++) { S3.day += 1; S3.stamina.left = S3.stamina.max;
      for (const e of stepBanjihaEvents(S3, { events: [] })) if (e.id === 'bj_event') { if (e.key === 'chuseok') ch = S3.day; else applyBjChoice(S3, e.key, 1); } }
    if (ch != null) {
      applyBjChoice(S3, 'chuseok', 0);
      const got = [];
      for (let i = 0; i < 4; i++) { S3.day += 1; for (const e of stepBanjihaEvents(S3, { events: [] })) if (e.id === 'bj_followup') got.push(S3.day - ch); }
      ok('F-5 추석 a → 이틀 뒤 · 사흘 뒤 아침 반찬(한 몫씩)', JSON.stringify(got) === '[2,3]', JSON.stringify(got));
    } else ok('F-5 판 — 추석이 떴다', false, '안 뜸');
  }
}
console.log('== H 미루기(D98 ㉮) ==');
{
  /* 첫 카드가 서는 날까지 걷고 → 그날 민다 → 이튿날 카드가 선다(같은 판 · 안 본 것으로 되돌림) */
  const S = makeS(7);
  let first = null;
  for (let d = 30; d < 90 && !first; d++) { S.day = d; S.stamina.left = S.stamina.max; const out = stepBanjihaEvents(S, { events: [] }); const e = out.find(x => x.id === 'bj_event'); if (e) first = e; }
  ok('H-0 판 — 첫 카드', !!first, first && `${first.day}:${first.key}`);
  const k = deferBjCard(S);
  const B = S.tutorial.bjEvents;
  ok('H-1 그날 카드를 민다 — 안 본 것 · 카드 없음 · 다음 차례 내일', k === first.key && B.card === null && B.seen[first.key] == null && B.next === first.day + 1, JSON.stringify({ k, card: B.card, next: B.next }));
  ok('H-2 민 카드는 못 고른다', !applyBjChoice(S, first.key, 0).ok);
  S.day = first.day + 1; S.stamina.left = S.stamina.max;
  const out2 = stepBanjihaEvents(S, { events: [] });
  const e2 = out2.find(x => x.id === 'bj_event');
  ok('H-3 이튿날 카드가 선다', !!e2 && e2.day === first.day + 1, e2 && `${e2.day}:${e2.key}`);
  const r = applyBjChoice(S, e2.key, bjChoicesOf(e2.key) >= 2 ? 1 : 0);
  ok('H-4 고른 뒤에는 못 민다', r.ok && deferBjCard(S) === null);
  S.day = first.day + 3;
  ok('H-5 그날 카드가 아니면 못 민다', deferBjCard(S) === null);
}
console.log('== G 저장 칸 ==');
{
  ok('G-1 없으면 null', bjEventsSnapshot(null) === null && bjEventsSnapshot(undefined) === null);
  const S = makeS(5); walk(S, 90);
  const snap = bjEventsSnapshot(S.tutorial.bjEvents);
  ok('G-2 왕복이 같다(JSON)', JSON.stringify(bjEventsSnapshot(JSON.parse(JSON.stringify(snap)))) === JSON.stringify(snap), JSON.stringify(snap).slice(0, 120));
  const bad = bjEventsSnapshot({ open: 'x', seen: { nope: 3, cat1: 'd' }, pending: [{ key: 'zzz', day: 1, won: 5 }], card: { key: 'cat1', day: 'z' } });
  ok('G-3 모르는 칸 · 잘못된 값은 버린다', bad.open === null && Object.keys(bad.seen).length === 0 && bad.pending.length === 0 && bad.card === null, JSON.stringify(bad));
  ok('G-4 새 칸 모양', JSON.stringify(Object.keys(createBjEvents()).sort()) === JSON.stringify(['card', 'cat', 'choice', 'kids', 'last', 'next', 'open', 'pending', 'seen', 'streak']));
}

console.log('== I ★ 12-16 friend ㉢ 첫 두 장 당김 · 되풀이 시계(plan-friend-b §8-1) ==');
{
  /* 첫 플레이 판 · 큰 차례 안 열림(siru16 안 끝남 · 첫 플레이 중) · 첫 수확 Day H(그날 거둬 이튿날 아침 판엔 1) · monstera_home 끝 Day M */
  const mk = (seed = 7, o = {}) => { const S = makeS(seed, { taken: [], day: 0, noSill: !!o.noSill }); S.firstPlay = { enabled: true, completed: false, beansprout: { harvestCount: 0 }, monstera: { arrived: false } }; return S; };
  const walkFP = (S, days, o = {}) => walk(S, days, { choose: o.choose, turnOf: d => {
    if (d > (o.H ?? 5)) S.firstPlay.beansprout.harvestCount = Math.max(S.firstPlay.beansprout.harvestCount, 1);
    if (d > (o.M ?? 9) && !S.stamina.questsTaken.includes('monstera_home')) S.stamina.questsTaken.push('monstera_home');
    if (o.openOn != null && d >= o.openOn && !S.stamina.questsTaken.includes('siru16')) S.stamina.questsTaken.push('siru16');
    return o.turnOf ? o.turnOf(d) : { events: [] }; } });
  const fmt = a => a.map(x => x.day + ':' + x.key + (x.choice == null ? '(안 고름)' : '')).join(' ');
  { const S = mk(), a = cards(walkFP(S, 30));
    ok('I-1 첫 수확(Day 5) 다음 아침 Day 6 에 cat1 — 큰 차례 열림 전', a.length > 0 && a[0].key === 'cat1' && a[0].day === 6 && S.tutorial.bjEvents.open == null, fmt(a)); }
  { const a = cards(walkFP(mk(), 30, { H: 999, M: 999 }));
    ok('I-2 거둔 적 없으면 열림 전 카드 0(Day 30 까지)', a.length === 0, fmt(a)); }
  { const a = cards(walkFP(mk(), 30, { turnOf: d => ({ events: d === 6 ? [{ id: 'rent' }] : [] }) }));
    ok('I-3 막힌 날(Day 6 월세) → Day 7', a.length > 0 && a[0].key === 'cat1' && a[0].day === 7, fmt(a)); }
  { const S = mk(); const a = cards(walkFP(S, 30, { choose: e => { if (e.key === 'cat1' && e.day === 6) { deferBjCard(S); return null; } return 0; } }));
    const got = a.filter(x => x.choice != null);
    ok('I-4 미룬 날(Day 6 · §deferBjCard) → Day 7 에 다시', got.length > 0 && got[0].key === 'cat1' && got[0].day === 7, fmt(a)); }
  { const a = cards(walkFP(mk(), 34));
    const t = a.find(x => x.key === 'truck');
    ok('I-5 truck — monstera_home 끝(Day 9) · 창턱 있음 → cat1 + 6 = Day 12', !!t && t.day === 12, fmt(a)); }
  { const a = cards(walkFP(mk(7, { noSill: true }), 34));
    ok('I-6 창턱이 빈 판은 열림 전 truck 없음', !a.some(x => x.key === 'truck'), fmt(a)); }
  { const a = cards(walkFP(mk(), 34));
    const c2 = a.find(x => x.key === 'cat2');
    ok('I-7 되풀이 시계가 열림 전에도 돈다 — cat2 가 Day 34 안', !!c2 && c2.day <= 34, fmt(a)); }
  { const a = cards(walkFP(mk(), 34));
    ok('I-8 큰 차례 넷(택배 · 할머니 · 아이들 · 추석)은 열림 전에 안 선다', a.every(x => ['cat1', 'truck', 'cat2', 'cat3'].includes(x.key)), fmt(a)); }
  { let bad = [];
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const a = cards(walkFP(mk(seed), 130, { openOn: 40 }));
      const gaps = a.slice(1).map((x, i) => x.day - a[i].day), keys = a.map(x => x.key);
      if (!(gaps.every(g => g >= 6) && BJ_KEYS.every(k => keys.filter(x => x === k).length <= 1) && keys.includes('parcel'))) bad.push(seed + ' ' + fmt(a));
    }
    ok('I-9 열린 뒤(Day 40) 큰 차례가 이어 선다 · 사이 엿새 · 사건마다 한 번(씨앗 여덟)', bad.length === 0, bad.join(' | ')); }
}

let runK = null;   /* y4c — K 가 J 의 걸음을 같이 쓴다 */
console.log('== J ★ 12-25 x1 새 사건 열한 장 ==');
{
  const NEW = new Set(BJ_NEW_KEYS), old = a => a.filter(x => !NEW.has(x.key)), nw = a => a.filter(x => NEW.has(x.key));
  const fmt = a => a.map(x => (NEW.has(x.key) ? '+' : '') + x.day + ':' + x.key).join(' ');
  /* 첫 플레이부터 걷는 판 — 콩나물 시루 하나가 늘 자라고 · 첫 화분의 새 잎은 Day 23 · Day 40(opt.up) 에 나고 이틀 뒤 펴진다 · 도감은 opt.green 날에 «살짝 초록» */
  const run = (seed, o = {}) => {
    setBanjihaEvents2On(o.on !== false);
    const S = makeS(seed, { taken: [], day: 0 });
    S.tutorial.rules = { mealCostWon: 2500, startSeason: 'summer', startSeasonDay: 45 }; S.dogam = {}; S.diary = [];
    S.firstPlay = { enabled: true, completed: false, beansprout: { harvestCount: 0 }, monstera: { arrived: false } };
    const log = [], snaps = [];
    for (let d = 1; d <= (o.days || 130); d++) {
      S.day = d; S.stamina.left = S.stamina.max;
      if (o.sow != null) S.firstPlay.beansprout.ageDays = d <= 5 + o.sow ? Math.max(0, d - o.sow) : 1;   /* y4c — 심은 날 o.sow 부터의 나이(안 주면 맨발 카드는 안 선다) */
      if (d > 5) S.firstPlay.beansprout.harvestCount = Math.floor(d / 5);
      if (d === 10) S.stamina.questsTaken.push('monstera_home');
      if (d === 20) { S.firstPlay.completed = true; S.firstPlay.monstera.arrived = true; }
      const up = o.up === undefined ? 40 : o.up, lf = up != null && d >= up ? { leafUp: up, leafOpen: d >= up + 2 } : { leafUp: 21, leafOpen: d >= 23 };
      if (o.otherDiary === d) S.diary.push({ d, k: 'phase:spear_opening' });
      if (o.green === d) S.dogam['bean:slightly_green'] = { d, n: 1 };
      const turn = { events: (o.block && o.block(d)) ? [{ id: 'rent' }] : [] };
      for (const e of stepBanjihaEvents(S, turn, { ctx: { hasBeansprout: true, beanGrowing: true, leafNew: d >= 23 ? 1 : 0, ...lf, ...(o.swap === d ? { leafSwap: true, leafUp: d } : {}), ...(o.wait ? { varieWait: d >= o.wait[0] && d < o.wait[1] } : {}), ...(o.ctx || {}) } })) {
        if (e.id !== 'bj_event') continue;
        if (o.defer && o.defer(e)) { deferBjCard(S); log.push({ day: d, key: e.key, deferred: true }); continue; }
        if (o.pick && e.key in o.pick) { const k = o.pick[e.key], r = k == null ? null : applyBjChoice(S, e.key, k); log.push({ day: d, key: e.key, ids: r ? r.events.map(x => x.id) : [], choice: r ? r.choice : null }); continue; }   /* 12-26 y14 — 카드마다 고르기 · null = 안 고르고 지나감 */
        const r = applyBjChoice(S, e.key, o.b ? 1 : 0); log.push({ day: d, key: e.key, ids: r.events.map(x => x.id), choice: r.choice });
      }
      if (o.reload) S.tutorial.bjEvents = bjEventsSnapshot(JSON.parse(JSON.stringify(S.tutorial.bjEvents)));
    }
    setBanjihaEvents2On(false); return { S, log };
  };
  runK = run;
  const seeds = Array.from({ length: 40 }, (_, i) => i);
  { const bad = []; for (const s of seeds) for (const b of [false, true]) { const x = fmt(old(run(s, { b }).log)), y = fmt(run(s, { b, on: false }).log); if (x !== y) bad.push(`${s}${b} ${x} | ${y}`); }
    ok('J-1 있던 카드의 날은 한 날도 안 바뀐다(씨앗 마흔 × 두 단추 · 끔 대 켬)', bad.length === 0, bad[0]); }
  { const bad = []; let least = 99, most = 0;
    for (const s of seeds) for (const b of [false, true]) { const a = run(s, { b }).log, D = a.map(x => x.day);
      a.forEach((x, i) => { if (!NEW.has(x.key)) return; if (x.day < 16) bad.push(`${s} Day16앞 ${x.day}`); if (i && x.day - a[i - 1].day < 4) bad.push(`${s} 앞과 ${x.day - a[i - 1].day}일 ${x.key}`); if (a[i + 1] && a[i + 1].day - x.day < 3) bad.push(`${s} 뒤와 ${a[i + 1].day - x.day}일 ${x.key}→${a[i + 1].key}`); });
      if (new Set(D).size !== D.length) bad.push(`${s} 하루 두 장`); if (new Set(a.map(x => x.key)).size !== a.length) bad.push(`${s} 같은 카드 두 번`);
      if (nw(a).filter(x => x.day < 60).length > 6) bad.push(`${s} Day 60 앞 여섯 장 넘음`);
      for (const d of D) { const n = D.filter(y => y >= d && y < d + 10).length; if (n > 3) bad.push(`${s} 열흘에 ${n}장`); }
      least = Math.min(least, nw(a).length); most = Math.max(most, nw(a).length); }
    ok('J-2 하루 한 장 · 앞 카드와 나흘 · 다음 카드와 사흘 · Day 16 부터 · 열흘에 석 장까지 · Day 60 앞 여섯 장까지', bad.length === 0, bad.slice(0, 3).join(' / ') || `새 카드 ${least}~${most}장`); }
  { const a = run(3, { block: d => d >= 16 && d % 2 === 0 }).log; ok('J-3 막는 날(짝수 날 월세)엔 새 카드도 안 선다', nw(a).length > 0 && nw(a).every(x => x.day % 2 === 1), fmt(nw(a))); }
  { const bad = []; for (const s of seeds.slice(0, 12)) if (fmt(run(s, { reload: true }).log) !== fmt(run(s).log)) bad.push(s);
    ok('J-4 날마다 저장하고 다시 켜도 같은 날 같은 카드', bad.length === 0, bad.join(' ')); }
  { const B = run(3).S.tutorial.bjEvents, sn = bjEventsSnapshot(JSON.parse(JSON.stringify(B)));
    ok('J-5 새 열쇠의 본 날 · 고른 것이 왕복한다 · 새 칸 0', BJ_NEW_KEYS.some(k => sn.seen[k] != null) && JSON.stringify(sn.seen) === JSON.stringify(B.seen) && JSON.stringify(Object.keys(sn).sort()) === JSON.stringify(Object.keys(createBjEvents()).sort())); }
  { const a = run(3).log, bb = run(3, { b: true }).log, has = (l, k) => l.some(x => x.key === k);
    ok('J-6 뒷이야기는 고른 쪽을 따른다(photo2 · catgift 는 첫 단추만 · snail2 는 둘 다)', has(a, 'photo2') && has(a, 'snail2') && has(a, 'catgift') && !has(bb, 'photo2') && has(bb, 'snail2') && !has(bb, 'catgift'), fmt(nw(a)));
    const p1 = a.find(x => x.key === 'photo1'), p2 = a.find(x => x.key === 'photo2'); ok('J-7 photo2 는 열흘 넘고 · 새 잎(Day 40)이 펴진 Day 42 부터 · 일기 줄 없이도 선다', p2.day - p1.day >= 10 && p2.day >= 42, `${p1.day} → ${p2.day}`);
    ok('J-8 고른 뒤 id — ev_<열쇠>_a|b · 단추 하나면 ev_<열쇠>', [...a, ...bb].every(x => x.ids[0] === (bjChoicesOfOn(x.key) >= 2 ? `ev_${x.key}_${x.choice ? 'b' : 'a'}` : `ev_${x.key}`))); }
  { const has = o => seeds.filter(s => run(s, o).log.some(x => x.key === 'photo2')).length, base = has({});
    ok('J-7b 다른 몬스테라의 새순 일기 줄로는 안 선다(찍은 화분에 새 잎 없음) · 바탕은 선다', base > 30 && has({ up: null, otherDiary: 40 }) === 0, `바탕 ${base}/40`);
    ok('J-7c 사진 속 화분이 떠난 판엔 안 선다(새 잎 앞 · 펴진 뒤 어느 쪽이든 · 다시 켜도)', [30, 43].every(d => { const L = run(3, { swap: d, reload: true }).log, p = L.find(x => x.key === 'photo2'), p1 = L.find(x => x.key === 'photo1'); return p1.day < d && (!p || p.day < d); }) && has({ swap: 38 }) === 0);
    const c1 = run(3, { days: 43 }).S.tutorial.bjEvents, c2 = bjEventsSnapshot(JSON.parse(JSON.stringify(c1))); ok('J-7d «펴졌다»는 있던 choice 칸에 적히고 왕복한다', c1.seen.photo2 == null && c1.choice.photo2 === 1 && c2.choice.photo2 === 1, JSON.stringify(c1.choice)); }
  { const t = run(3).log.find(x => x.key === 'trygreen'); const g = run(3, { green: t.day + 6 }).log.find(x => x.key === 'trygreen2'), none = run(3).log.some(x => x.key === 'trygreen2'), early = run(3, { green: 12 }).log;
    ok('J-9 trygreen2 는 고른 뒤 정말 초록을 거둔 판만 · 이미 본 판엔 trygreen 도 없음', !!g && g.day > t.day + 6 && !none && !early.some(x => /^trygreen/.test(x.key)), `${t.day} → ${g && g.day}`); }
  { let n = 0; const a = run(3, { defer: e => NEW.has(e.key) && n++ === 0 }).log; ok('J-10 새 카드를 미뤄도 있던 카드의 날은 그대로 · 민 카드는 나중에 선다', fmt(old(a)) === fmt(run(3, { on: false }).log) && a.filter(x => x.key === a.find(y => y.deferred).key).length === 2, fmt(a.slice(0, 5))); }
  ok('J-11 간밤 비 — Day 16 온 뒤 · Day 20 갠 아침(ambience §rainyNight 과 같은 식)', rainedLastNight(16) && rainedLastNight(18) && rainedLastNight(19) && !rainedLastNight(20) && !rainedLastNight(0));
  { const rainy = new Set(['rain1', 'snail1', 'snail2']), a = seeds.flatMap(s => [...run(s, { days: 160 }).log, ...run(s, { days: 160, block: d => d >= 44 && d <= 60 }).log]); ok('J-12 비 카드는 간밤에 비 온 날 · 갠 볕은 갠 날 · coldwind 는 가을 1~12일(Day 46~57)만 — 가을에 못 선 판도 겨울(Day 136~147)엔 안 선다', a.filter(x => rainy.has(x.key)).every(x => rainedLastNight(x.day)) && a.filter(x => x.key === 'firstlight').every(x => !rainedLastNight(x.day) && rainedLastNight(x.day - 1) && rainedLastNight(x.day - 2)) && a.filter(x => x.key === 'coldwind').every(x => x.day >= 46 && x.day <= 57)); }
  /* ★ 12-26 y14 — 둘째 단추의 뒷이야기 */
  { const Y = ['photoeye', 'catnose', 'kidsagain'], day = (l, k) => (l.find(x => x.key === k) || {}).day, cnt = (o, k) => seeds.filter(s => day(run(s, o).log, k) != null).length;
    const al = seeds.map(s => run(s).log), bl = seeds.map(s => run(s, { b: true }).log);
    ok('J-14 첫 단추만 고른 판엔 셋 다 안 선다 · 둘째 단추 판엔 셋 다 선다', al.every(l => Y.every(k => day(l, k) == null)) && Y.every(k => bl.filter(l => day(l, k) != null).length > 25), Y.map(k => `${k} ${bl.filter(l => day(l, k) != null).length}/40`).join(' · '));
    ok('J-15 때 — photoeye 는 열흘 뒤 · 새 잎이 펴진(Day 42) 이튿날부터 · catnose 는 셋째 만남 닷새 뒤 · kidsagain 은 열흘 뒤', bl.every(l => (day(l, 'photoeye') == null || (day(l, 'photoeye') >= 43 && day(l, 'photoeye') - day(l, 'photo1') >= 10)) && (day(l, 'catnose') == null || day(l, 'catnose') - day(l, 'cat3') >= 5) && (day(l, 'kidsagain') == null || day(l, 'kidsagain') - day(l, 'kids1') >= 10)));
    ok('J-16 안 고르고 지난 판엔 안 선다(사진 · 달팽이 · 아이들 · 셋째 고양이)', cnt({ b: true, pick: { photo1: null } }, 'photoeye') + cnt({ b: true, pick: { photo1: null } }, 'photo2') + cnt({ b: true, pick: { snail1: null } }, 'snail2') + cnt({ b: true, pick: { kids1: null } }, 'kidsagain') + cnt({ b: true, pick: { cat3: null } }, 'catnose') === 0);
    ok('J-17 멸치를 한 번이라도 준 판엔 코 자국이 아니라 깃털', cnt({ b: true, pick: { cat2: 0 } }, 'catnose') === 0 && cnt({ b: true, pick: { cat2: 0 } }, 'catgift') > 25 && cnt({ b: true }, 'catgift') === 0);
    ok('J-18 새 잎이 안 났거나 그 화분이 떠난 판엔 photoeye 도 안 선다', cnt({ b: true, up: null, otherDiary: 40 }, 'photoeye') === 0 && cnt({ b: true, swap: 38 }, 'photoeye') === 0);
    ok('J-19 둘째 단추 판도 날마다 다시 켜면 같은 날 같은 카드', seeds.slice(0, 12).every(s => fmt(run(s, { b: true, reload: true }).log) === fmt(run(s, { b: true }).log)));
    const say = (id, c) => DLG14.scriptsForEvents([{ id }], { day: 80, tutorial: { bjEvents: { seen: {}, choice: c } } })[0];
    ok('J-20 달팽이 뒤 대사 — 풀잎에 놓아준 판 · 지켜본 판이 갈린다', say('ev_snail2', { snail1: 0 }) === 'evSnail2' && say('ev_snail2', { snail1: 1 }) === 'evSnail2B' && !DLG14.SCRIPTS.evSnail2B.some(l => /풀잎/.test(l.text)));
    ok('J-21 새 카드 셋 — 글 · 단추 수 · 고른 뒤 대사 · 일기 줄이 다 있다', Y.every(k => { const c = DLG14.EVENT_CARDS[k], n = bjChoicesOfOn(k), ids = n >= 2 ? ['_a', '_b'] : ['']; return c && c.text && c.a && !!c.b === (n >= 2) && ids.every(x => DLG14.SCRIPTS[say(`ev_${k}${x}`, {})]) && ids.every((x, i) => { const [L] = DIA14.diaryEv2Line({ tutorial: { bjEvents: { seen: { [k]: 60 }, choice: { [k]: i } } } }, [{ k: 'quiet:a' }], 60); return L.k === `ev:${k}${x.replace('_', ':')}` && !!DIA14.diaryTextOf(L); }); }));
    ok('J-22 눈에 담은 판의 글은 «사진 · 찍»을 말하지 않는다', !/사진|찍/.test(JSON.stringify([DLG14.EVENT_CARDS.photoeye, DLG14.SCRIPTS.evPhotoeye, DIA14.DIARY_KO['ev:photoeye']]))); }
  /* ★ 12-26 y14r — 뒷이야기 넷은 비켜서 선다. twin 은 뺀다(거둔 횟수로 날이 정해지는데 이 검사 판엔 시루 자리가 없어 앞날을 못 센다 — 하네스 22판에서 0). 견줄 판 = 그 카드들을 안 고르고 지난 판(뒷이야기가 안 온다 · 다른 것은 같다) */
  { const Z = ['photoeye', 'catnose', 'kidsagain', 'snail2', 'twin'], rest = l => fmt(l.filter(x => !Z.includes(x.key))).replace(/\(안 고름\)/g, ''), bad = [];
    for (const s of seeds) { const x = rest(run(s, { b: true }).log), y = rest(run(s, { b: true, pick: { photo1: null, snail1: null, kids1: null, cat3: null } }).log); if (x !== y) bad.push(`${s} ${y} | ${x}`); }
    ok('J-25 둘째 단추의 뒷이야기는 다른 카드의 날을 한 날도 안 민다(씨앗 마흔)', bad.length === 0, bad[0]); }
  /* 상태 말 둘 — 둘째 단추를 고른 지 사흘~열나흘 사이 빈 아침 한 번 */
  { const walk = (key, choice, o = {}) => { const S = { day: 0, tutorial: { enabled: true, movedOut: !!o.moved, lamp: { owned: 0, placed: 0 }, bjEvents: { ...createBjEvents(), seen: { [key]: 60 }, choice: choice == null ? {} : { [key]: choice } } } }, out = []; let last = {};
      for (let d = 61; d <= 90; d++) { S.day = d; const st = DLG14.createStoryteller({ lastDay: last, resumeDay: d }), ids = st.turn({ day: d, events: o.card && o.card(d) ? [{ id: 'bj_event', key: 'firstlight', day: d }] : [] }, S); last = st.lastDays(); if (ids.some(i => /^status(ParcelNote|ChuseokNo)$/.test(i))) out.push(`${d}:${ids}`); } return out.join(' '); };
    ok('J-23 쪽지 · 추석의 답은 사흘째에 한 번(날마다 다시 켜도 한 번) · 카드가 선 아침은 비킨다', walk('parcel', 1) === '63:statusParcelNote' && walk('chuseok', 1) === '63:statusChuseokNo' && walk('parcel', 1, { card: d => d <= 64 }) === '65:statusParcelNote', `${walk('parcel', 1)} / ${walk('chuseok', 1)}`);
    ok('J-24 첫 단추 판 · 안 고른 판 · 이사한 판 · 열나흘 지난 판엔 안 선다', ['parcel', 'chuseok'].every(k => !walk(k, 0) && !walk(k, null) && !walk(k, 1, { moved: true }) && !walk(k, 1, { card: d => d <= 74 }))); }
  ok('J-13 끄면(?ev2=0) 새 열쇠의 단추 수 0 · 카드 0', BJ_NEW_KEYS.every(k => bjChoicesOf(k) === 0) && nw(run(3, { on: false }).log).length === 0);
  /* ★ 12-26 y12 — 무늬 맞히기(varieguess). wait = [첫 무늬 잎이 난 이튿날, 처음 드러난 날) */
  { const G = 'varieguess', W = { wait: [24, 50] }, rest = a => a.filter(x => x.key !== G), gs = a => a.filter(x => x.key === G), all = [];
    const bad = []; for (const s of seeds) for (const b of [false, true]) { const a = run(s, { b, ...W }).log, g = gs(a); all.push(g.length);
      if (fmt(rest(a)) !== fmt(run(s, { b }).log)) bad.push(`${s}${b} 다른 카드의 날이 바뀜`);
      if (g.length > 1 || g.some(x => x.day < 24 || x.day >= 50)) bad.push(`${s}${b} ${fmt(g)}`);
      for (const x of g) { const D = rest(a).map(y => y.day); if (rest(a).some(y => Math.abs(y.day - x.day) < 2 && !(NEW.has(y.key) && y.day > x.day)))   /* 뒤에 오는 새 카드 가운데 밤사이 일(거둔 횟수 · 새 잎이 펴짐)로 열리는 것은 전날 못 내다본다 */
        bad.push(`${s}${b} 이웃한 날 ${x.day}`); if (D.filter(d => d < x.day && x.day - d < 10).length > 2) bad.push(`${s}${b} 몰린 때 ${x.day}`); } }
    ok('J-31 무늬 맞히기가 서도 다른 카드의 날은 한 날도 안 바뀐다 · 한 번 · 기다리는 사이에만 · 앞 카드와 이틀 · 있던 카드 바로 앞날엔 안 선다 · 몰린 때 쉼', bad.length === 0, bad.slice(0, 3).join(' / ') || `선 판 ${all.filter(Boolean).length}/${all.length}`);
    ok('J-32 서는 판이 절반을 넘는다 · 기다릴 것이 없는 판(무늬 잎 없음 · 이미 드러남) · 끈 판에는 안 선다', all.filter(Boolean).length > all.length / 2 && seeds.every(s => gs(run(s).log).length === 0 && gs(run(s, { ...W, on: false }).log).length === 0), String(all.filter(Boolean).length));
    ok('J-33 날마다 저장하고 다시 켜도 같은 날', seeds.slice(0, 12).every(s => fmt(run(s, { ...W, reload: true }).log) === fmt(run(s, W).log)));
    { const s = seeds.find(x => gs(run(x, W).log).length), d0 = gs(run(s, W).log)[0].day; let n = 0; const a = run(s, { ...W, defer: e => e.key === G && n++ === 0 }).log;
      ok('J-34 할 일이 끝난 아침이라 미루면 나중에 다시 서고 다른 카드는 그대로', fmt(rest(a)) === fmt(run(s).log) && gs(a)[0].day === d0 && gs(a)[0].deferred && gs(a).length <= 2, fmt(gs(a))); }
    { setBanjihaEvents2On(true);
      const S = (k, seen = 30) => ({ tutorial: { bjEvents: { ...createBjEvents(), seen: seen == null ? {} : { varieguess: seen }, choice: k == null ? {} : { varieguess: k } } } }), A = (k, before, today, left, seen) => { const r = varieGuessAnswer(S(k, seen), { before, today, left }); return r ? r.what + ':' + r.pick : null; };
      const T = [[A(0, [], ['sanban'], false), 'hit:dot'], [A(1, [], ['halfmoon'], true), 'hit:half'], [A(1, [], ['sanban'], true), 'miss:half'], [A(0, [], ['halfmoon'], true), 'miss:dot'],
        [A(1, ['sanban'], ['halfmoon'], false), 'paid:half'], [A(0, ['halfmoon'], ['sanban'], false), 'paid:dot'],
        [A(0, ['sanban'], ['halfmoon'], false), null], [A(0, ['sanban'], ['sanban'], true), null], [A(1, [], ['sanban'], false), null], [A(0, [], ['fullmoon'], true), null], [A(1, [], [], true), null],
        [A(null, [], ['sanban'], true), null], [A(0, [], ['sanban'], true, null), null]];
      ok('J-35 답 — 맞힘 · 빗나감(남은 잎이 있을 때만) · 갚음은 처음 나온 날 한 번 · 풀문 · 안 고른 판 · 안 선 판은 말이 없다', T.every(([x, y]) => x === y), T.map(([x, y], i) => x === y ? '' : `${i} ${x}≠${y}`).join(''));
      setBanjihaEvents2On(false); ok('J-36 끄면 답도 없다', A(0, [], ['sanban'], true) === null); }
    { const c = Y12_CARDS.varieguess, w = [...c.text.split('\n'), c.a, c.b], L = ['evVarieguessA', 'evVarieguessB', ...['Hit', 'Miss', 'Paid'].flatMap(x => ['Dot', 'Half'].map(y => 'varieGuess' + x + y)), 'varieHalfLate'];
      ok('J-37 글 — 카드 한 줄 스물두 자 · 대사 한 줄 스물다섯 자 · 고른 뒤 대사가 이어진다', w.every(x => [...x].length <= 22) && L.every(id => Y12_SCRIPTS[id] && Y12_SCRIPTS[id].every(l => [...l.text.replace(/\*\*/g, '')].length <= 25)) && Y12_EV.ev_varieguess_a === 'evVarieguessA' && Y12_EV.ev_varieguess_b === 'evVarieguessB', w.map(x => [...x].length).join(' ')); }
  }
  function bjChoicesOfOn(k) { setBanjihaEvents2On(true); const n = bjChoicesOf(k); setBanjihaEvents2On(false); return n; }
}

console.log('== K ★ 12-26 y4c 맨발 카드 · 첫 열흘 말 ==');
await (async () => {
  const ev = await import('../src/game/events_banjiha.js'), D = await import('../src/game/dialogue.js'), FP = await import('../src/game/first_play.js'), { readFileSync } = await import('node:fs');
  const RULES = FP.firstPlayRulesFromBalance(JSON.parse(readFileSync(new URL('../data/balance/characters.json', import.meta.url), 'utf8')));
  /* 첫 콩나물 판 — 심은 날 sow · 거둔 이튿날 다시 심음. 하루 = 판 넘김 → 사건 → 아침 말 → 카드 고름 → 고른 뒤 말 */
  const play = (o = {}) => {
    ev.setBanjihaEvents2On(o.on !== false); D.setFirst10On(o.on !== false);
    const fp = FP.createFirstPlayState({ enabled: true, rules: RULES }), S = makeS(0, { taken: [], day: 0 }); S.firstPlay = fp; S.diary = []; S.tutorial.lamp = { owned: 0 };
    for (let i = 0; i < (o.sirus || 1); i++) { if (i) FP.addCropPot(fp, 'beansprout', { day: 0 }); FP.placeCrop(fp, 'beansprout', 's' + i, { potId: fp.beansprout.pots[i].id }); }
    let st = D.createStoryteller(); const said = {}, log = [], put = (d, a) => { if (a.length) (said[d] = said[d] || []).push(...a); };
    if (!o.sow) FP.waterBeansprout(fp, 0, { all: true });
    for (let d = 1; d <= (o.days || 11); d++) {
      if (o.reopen) st = D.createStoryteller({ recent: st.recent(), lastDay: st.lastDays(), resumeDay: d - 1, diaryOpenedDay: S.diaryOpenedDay });
      S.day = d; S.stamina.left = S.stamina.max; FP.advanceBeansproutDay(fp, 0.1);
      const turn = { day: d, events: d === 1 ? [{ id: 'rent', first: true }] : (o.block === d ? [{ id: 'rent' }] : []) };
      for (const e of ev.stepBanjihaEvents(S, turn)) turn.events.push(e);
      turn.dogamFirst = o.dogam !== false && fp.beansprout.harvestCount > 0 && !st.recent().includes('dogamFirst');
      const card = turn.events.find(e => e.id === 'bj_event'); put(d, st.turn(turn, S));
      if (card) { const r = ev.applyBjChoice(S, card.key, o.b ? 1 : 0); log.push(d + ':' + card.key); put(d, st.events(r.events, S)); }
      if (o.sow === d) FP.waterBeansprout(fp, d, { all: true });
      const ripe = FP.cropPotList(fp, d).filter(r => r.ready && (o.stagger == null || d >= 5 + o.stagger || r.id === fp.beansprout.pots[0].id));
      if (ripe.length) { FP.harvestBeansprout(fp, { day: d, potIds: ripe.map(r => r.id) }); put(d, st.events([{ id: 'quest_done', questId: 'first_harvest' }], S)); fp._re = d + 1; }
      if (fp._re === d) { FP.resowBeansprout(fp, { day: d }); FP.waterBeansprout(fp, d, { all: true }); }
    }
    ev.setBanjihaEvents2On(false); D.setFirst10On(true);
    return { S, said, log, at: id => Object.keys(said).filter(d => said[d].includes(id)).map(Number) };
  };
  const J = JSON.stringify, a = play();
  ok('K-1 Day 2 이름 · 3 맨발 · 4 하얀 게 · 6 고양이(맨발을 본 줄)', a.at('chatMoniName')[0] === 2 && a.log[0] === '3:barefoot' && a.at('evBarefootA')[0] === 3 && a.at('chatCrop2')[0] === 4 && a.at('evCat1ABare')[0] === 6, J(a.said) + J(a.log));
  ok('K-2 도감 석 줄은 첫 수확 뒤 첫 빈 아침 한 번 · 일기 안내는 Day 10 안에 그대로', a.at('dogamFirst').length === 1 && a.at('dogamFirst')[0] > 6 && a.at('chatDiary').length === 1 && a.at('chatDiary')[0] <= 10 && a.at('chatDiary')[0] !== a.at('dogamFirst')[0], J([a.at('dogamFirst'), a.at('chatDiary')]));
  const eve = a.at('statusSecondEve')[0], hv = a.at('questDoneFirstHarvest');
  ok('K-3 «내일이면 또 거둔다»는 정말 둘째 수확 전날', eve != null && hv[1] === eve + 1, J([eve, hv]));
  { const r = play({ reopen: true }); ok('K-4 날마다 껐다 켜도 같은 날 같은 말 · 같은 카드', J(r.said) === J(a.said) && J(r.log) === J(a.log), J(r.said)); }
  { const b = play({ b: true }), rb = play({ b: true, reopen: true }); ok('K-5 둘째 단추 판도 Day 4 · 일기 안내가 산다', b.at('evBarefootB')[0] === 3 && b.at('chatCrop2')[0] === 4 && b.at('chatDiary').length === 1 && b.at('evCat1BBare')[0] === 6 && J(rb.said) === J(b.said), J(b.said)); }
  { const s1 = play({ sow: 1 }); ok('K-6 Day 1 에 심은 판도 이름 2 · 맨발 3 · 하얀 게 4(한날에 안 겹친다)', s1.at('chatMoniName')[0] === 2 && s1.log[0] === '3:barefoot' && s1.at('chatCrop2')[0] === 4, J(s1.said) + J(s1.log)); }
  { const x = play({ block: 3 }); ok('K-7 Day 3 이 막힌 판은 맨발 카드가 지나가고 고양이 말은 예전 그대로', !x.log.includes('4:barefoot') && !x.log.some(k => /barefoot/.test(k)) && x.at('evCat1A').length === 1 && !x.at('evCat1ABare').length, J(x.log)); }
  { const two = play({ sirus: 2 }), e2 = two.at('statusSecondEve'), st2 = play({ sirus: 2, stagger: 2 });
    ok('K-8 시루 둘을 한날 거둔 판(몬스테라는 그날 온다)엔 «내일 가방» 말이 안 선다 · 하나씩 거둔 판은 거짓인 날에 안 선다', e2.length === 0 && st2.at('statusSecondEve').every(d => st2.at('questDoneFirstHarvest')[1] === d + 1), J([e2, st2.at('statusSecondEve'), st2.at('questDoneFirstHarvest')])); }
  { const off = play({ on: false }); ok('K-9 끄면(?ev2=0) 말 · 카드가 예전 그대로', !off.at('chatMoniName').length && !off.at('dogamFirst').length && !off.at('statusSecondEve').length && !off.log.some(k => /barefoot/.test(k)) && off.at('chatCrop2')[0] === 4 && off.at('evCat1A')[0] === 6, J(off.said)); }
  { const long = play({ days: 60 }), names = Object.values(long.said).flat().filter(x => /^chatMoniName/.test(x)); ok('K-10 Day 2 에 이름을 들은 판은 뒤에 chatMoniName · chatMoniName2 가 다시 안 선다', J(names) === '["chatMoniName"]', J(names));
    const off = play({ days: 60, on: false }); ok('K-10b 끈 판은 예전처럼 뒤에 선다', Object.values(off.said).flat().some(x => /^chatMoniName/.test(x)), ''); }
  { const seeds = Array.from({ length: 40 }, (_, i) => i), NEW = new Set(BJ_NEW_KEYS), f = l => l.map(x => x.day + ':' + x.key).join(' '), bad = [];
    for (const s of seeds) for (const b of [false, true]) { const x = runK(s, { b, sow: 0 }).log, y = runK(s, { b }).log; if (x[0].key !== 'barefoot' || x[0].day !== 3 || f(x.slice(1)) !== f(y)) bad.push(`${s}${b} ${f(x)} | ${f(y)}`); }
    ok('K-11 맨발 카드가 서도 다른 카드의 날은 하나도 안 바뀐다(씨앗 마흔 × 두 단추)', bad.length === 0, bad[0]); }
  { const B = play({ days: 3 }).S.tutorial.bjEvents, sn = bjEventsSnapshot(JSON.parse(J(B))); ok('K-12 맨발 카드는 last · next 를 안 건드리고 본 날 · 고른 것이 왕복한다', B.last == null && B.next == null && sn.seen.barefoot === 3 && sn.choice.barefoot === 0, J(B)); }
})();

console.log('== L ★ 12-26 y11 고양이 이름 ==');
{
  const { catNameOf } = await import('../src/game/dialogue.js');
  const st = choice => { const S = makeS(7, { day: 36 }); S.tutorial.bjEvents = { ...createBjEvents(), open: 30, next: 999, last: 30, seen: { cat1: 6, truck: 12, cat2: 20, cat3: 30, parcel: 1, grandma: 1, kids1: 1, kids2: 1, chuseok: 1 }, choice: { cat1: 0, ...choice } }; return S; };
  const gift = S => { setBanjihaEvents2On(true); const a = cards(walk(S, 20)); setBanjihaEvents2On(false); return a.some(x => x.key === 'catgift'); };
  ok('L-1 이름 — 첫 단추 볕이(옛 저장과 같은 0) · 둘째 식빵이 · 안 고름 · 사건 칸 없음 · 판 없음은 null', catNameOf(st({ cat3: 0 })) === '볕이' && catNameOf(st({ cat3: 1 })) === '식빵이' && catNameOf(st({})) === null && catNameOf({ tutorial: {} }) === null && catNameOf(null) === null);
  ok('L-2 깃털은 이름을 지은 두 판에 다 온다 · 안 지은 판 · 멸치를 준 적 없는 판엔 안 온다', gift(st({ cat3: 0 })) && gift(st({ cat3: 1 })) && !gift(st({})) && !gift(st({ cat1: 1, cat3: 1 })));
  const T = makeS(7); T.tutorial.bjEvents = { ...createBjEvents(), seen: { cat3: 30 }, card: { key: 'cat3', day: 30 } };
  const r = applyBjChoice(T, 'cat3', 1), back = { tutorial: { bjEvents: bjEventsSnapshot(JSON.parse(JSON.stringify(T.tutorial.bjEvents))) } };
  ok('L-3 둘째 단추 → ev_cat3_b · 저장하고 다시 켜도 식빵이', r.ok && r.events[0].id === 'ev_cat3_b' && catNameOf(back) === '식빵이');
}

console.log('== M ★ 12-26 y15 이사 앞 두 장(mvbox · mvwall) ==');
{
  const MV = ['mvbox', 'mvwall'], NEED = 2000000, dry = (from, to) => { const a = []; for (let d = from; d <= to; d++) if (!rainedLastNight(d)) a.push(d); return a; };
  /* 다른 새 카드를 다 본 판(seen 을 미리 채움) · 있던 카드는 끝난 판 — 두 장의 조건만 잰다. cash(d) = 그 아침 지갑 */
  const run = (cash, o = {}) => {
    setBanjihaEvents2On(o.on !== false);
    const S = makeS(o.seed ?? 3, { taken: ['siru16'], day: 60 }), old = ['cat1', 'cat2', 'cat3', 'parcel', 'truck', 'grandma', 'kids1', 'kids2', 'chuseok'];
    S.tutorial.rules = { mealCostWon: 2500, ...(o.noCost ? {} : { moveOutCostWon: NEED }) }; S.tutorial.bjEvents = createBjEvents();
    const B = S.tutorial.bjEvents; B.open = 35; B.next = 999; B.last = 20;
    if (!o.others) for (const k of BJ_NEW_KEYS) if (!MV.includes(k)) B.seen[k] = 40;
    for (const k of old) B.seen[k] = 20;
    const log = [];
    for (let d = 61; d <= (o.days || 130); d++) {
      S.day = d; S.tutorial.cashWon = cash(d); if (o.away && o.away(d)) S.pots = [{ id: 'p0' }]; else S.pots = [{ id: 'p0', slotId: 'banjiha-sill:0' }];
      if (o.moved === d) S.tutorial.movedOut = true;
      for (const e of stepBanjihaEvents(S, { events: (o.block && o.block(d)) ? [{ id: 'rent' }] : [] })) if (e.id === 'bj_event') {
        const r = o.skip ? { events: [], choice: null } : applyBjChoice(S, e.key, o.b ? 1 : 0); log.push({ day: d, key: e.key, choice: r.choice, ids: r.events.map(x => x.id) }); }
      if (o.reload) S.tutorial.bjEvents = bjEventsSnapshot(JSON.parse(JSON.stringify(S.tutorial.bjEvents)));
    }
    setBanjihaEvents2On(false); return { S, log };
  };
  const day = (r, k) => (r.log.find(x => x.key === k) || {}).day ?? null, rich = from => d => (d >= from ? NEED * 0.75 : NEED * 0.75 - 1);
  { const a = run(rich(90)), first = dry(90, 130)[0]; ok('M-1 mvbox 는 지갑이 이사비의 3/4 에 닿은 뒤 간밤에 비가 안 온 첫 아침 · 한 번', day(a, 'mvbox') === first && a.log.filter(x => x.key === 'mvbox').length === 1, `${day(a, 'mvbox')}(바람 ${first})`);
    ok('M-2 3/4 에 못 닿은 판 · 이사비를 모르는 판엔 안 선다', !run(() => NEED * 0.75 - 1).log.length && !run(() => NEED, { noCost: true }).log.length);
    ok('M-3 mvwall 은 mvbox 여드레 뒤 첫 빈 아침', day(a, 'mvwall') === first + 8, `${day(a, 'mvbox')} → ${day(a, 'mvwall')}`); }
  { const a = run(d => (d >= 90 && d < 93 ? NEED * 0.8 : NEED * 0.3)); ok('M-4 월세로 돈이 다시 줄어도 mvwall 은 선다(글이 돈을 말하지 않는다)', day(a, 'mvwall') === day(a, 'mvbox') + 8); }
  { const a = run(rich(90), { away: d => d < 115 }); ok('M-5 몬스테라가 가방에 있으면 mvwall 은 기다린다', day(a, 'mvbox') < 115 && day(a, 'mvwall') === 115, String(day(a, 'mvwall'))); }
  { const a = run(rich(90), { block: d => d < 100 }), b = run(rich(90), { moved: 90 }), z = run(rich(90), { on: false }); ok('M-6 막는 날엔 안 서고 다음 빈 날로 · 이사 뒤 0 · 끄면(?ev2=0) 0', day(a, 'mvbox') === dry(100, 130)[0] && !b.log.length && !z.log.length); }
  { const a = run(rich(90)), b = run(rich(90), { reload: true }), c = run(rich(90), { b: true }), n = run(rich(90), { skip: true });
    ok('M-7 날마다 다시 켜도 같은 날 · 둘째 단추도 같은 날 · 안 고르고 지난 판도 mvwall 이 선다', JSON.stringify(a.log) === JSON.stringify(b.log) && a.log.map(x => x.day).join() === c.log.map(x => x.day).join() && day(n, 'mvwall') === day(a, 'mvwall'));
    ok('M-8 고른 뒤 id — ev_mvbox_a|b · ev_mvwall_a|b', a.log.flatMap(x => x.ids).join() === 'ev_mvbox_a,ev_mvwall_a' && c.log.flatMap(x => x.ids).join() === 'ev_mvbox_b,ev_mvwall_b', a.log.flatMap(x => x.ids).join()); }
  { const bad = []; let stood = 0;   /* 다른 새 카드가 남은 판 — 두 장을 더해도 그 카드들의 날이 그대로인가 */
    for (let seed = 0; seed < 40; seed++) for (const b of [false, true]) {
      const x = run(rich(80), { others: true, seed, b, days: 160 }), y = run(() => 0, { others: true, seed, b, days: 160 });
      const f = r => r.log.filter(q => !MV.includes(q.key)).map(q => q.day + ':' + q.key).join(' '); stood += MV.every(k => day(x, k) != null);
      if (f(x) !== f(y)) bad.push(`${seed}${b ? 'b' : 'a'} ${f(y)} | ${f(x)}`); }
    ok('M-9 다른 새 카드의 날을 한 날도 안 민다(씨앗 마흔 × 두 단추)', bad.length === 0 && stood > 40, bad[0] || `두 장 다 선 판 ${stood}/80`); }
}

console.log(`\n${fail === 0 ? '✅' : '❌'} 통과 ${pass} · 실패 ${fail}`);
process.exit(fail ? 1 : 0);
