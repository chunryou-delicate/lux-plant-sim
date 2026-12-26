/* tools/test_spread.mjs — 12-26 y9 말이 몰린 아침 흩기(dialogue §HELD_SCRIPTS) · node 만 */
import assert from 'node:assert/strict';
import { createStoryteller, setSpreadOn, SCRIPTS } from '../src/game/dialogue.js';
let bad = 0; const ok = (n, f) => { try { f(); console.log('OK  ', n); } catch (e) { bad++; console.log('FAIL', n, '\n      →', String(e && e.message).split('\n')[0]); } };
const St = (o = {}) => ({ day: 20, tutorial: { enabled: true, movedOut: false, _moveState: 'money', bjEvents: { seen: {}, choice: {} }, learned: {}, lamp: { owned: 0, placed: 0, unlocked: false }, rent: { paidCount: 1 }, cashWon: 500000 }, stamina: { questsTaken: [], questsOpenedOn: {} }, firstPlay: null, ...o });
const SPEAR = [{ id: 'spear_furled' }, { id: 'learn_spear' }, { id: 'move_short_money' }];
const LEAF = [{ id: 'quest_done', questId: 'leaf_two' }, { id: 'quest_opened', questId: 'leaf_three' }];
const spearDay = (S, t) => { S.stamina.questsOpenedOn.leaf_three = S.day; return [...t.turn({ day: S.day, events: SPEAR }, S), ...t.events(LEAF, S)]; };
const next = (S, t, o = {}) => { S.day++; return t.turn({ day: S.day, events: [], ...o }, S); };
ok('㉠ 새순 아침은 spearFurled 한 벌 넉 줄', () => { const S = St(), t = createStoryteller(); assert.deepEqual(spearDay(S, t), ['spearFurled']); assert.equal(SCRIPTS.spearFurled.length, 4); });
ok('㉡ 이튿날 learnSpear + shortMoney · 그다음 날 questLeafThree · 그 뒤로는 다시 안 난다', () => {
  const S = St(), t = createStoryteller(); spearDay(S, t);
  assert.deepEqual(next(S, t), ['learnSpear', 'shortMoney']); assert.deepEqual(next(S, t), ['questLeafThree']);
  for (let i = 0; i < 40; i++) assert.ok(!next(S, t).some(x => ['learnSpear', 'shortMoney', 'questLeafThree'].includes(x))); });
ok('㉢ 사건이 있는 아침 · 카드 날 · 새 할 일이 열리는 아침은 넘긴다', () => {
  const S = St(), t = createStoryteller(); spearDay(S, t);
  assert.deepEqual(next(S, t, { events: [{ id: 'rent_soon' }] }), ['rentSoon']);
  assert.ok(!next(S, t, { events: [{ id: 'bj_event', key: 'cat2' }] }).includes('shortMoney'));
  assert.ok(!next(S, t, { nudgeChip: { fresh: 'crop_mix' } }).includes('shortMoney'));
  assert.deepEqual(next(S, t), ['learnSpear', 'shortMoney']); });
ok('㉣ 그사이 참이 아니게 된 말은 버린다(돈이 모였다 · 할 일을 끝냈다 · 이사했다)', () => {
  let S = St(), t = createStoryteller(); spearDay(S, t); S.tutorial._moveState = 'ready'; S.stamina.questsTaken.push('leaf_three');
  assert.deepEqual(next(S, t), ['learnSpear']); for (let i = 0; i < 5; i++) assert.ok(!next(S, t).some(x => ['shortMoney', 'questLeafThree'].includes(x)));
  S = St(); t = createStoryteller(); spearDay(S, t); S.tutorial.movedOut = true; assert.ok(!next(S, t).includes('learnSpear')); });
ok('㉤ 다시 켜도 이어진다(마지막 날만 싣는다)', () => {
  const S = St(), t = createStoryteller(); spearDay(S, t); const t2 = createStoryteller({ lastDay: t.lastDays(), recent: t.recent() });
  assert.deepEqual(next(S, t2), ['learnSpear', 'shortMoney']); const t3 = createStoryteller({ lastDay: t2.lastDays(), recent: t2.recent() }); assert.deepEqual(next(S, t3), ['questLeafThree']); });
ok('㉥ 이미 다 들은 옛 판엔 안 선다', () => {
  const S = St(), t = createStoryteller({ lastDay: { spearFurled: 20, learnSpear: 20, shortMoney: 20, questLeafThree: 20 } }); S.stamina.questsOpenedOn.leaf_three = 20;
  for (let i = 0; i < 8; i++) assert.ok(!next(S, t).some(x => ['learnSpear', 'shortMoney', 'questLeafThree'].includes(x))); });
ok('㉦ 트럭을 본 날 열린 시루 다섯은 이튿날 · 다른 날이면 그날 그대로', () => {
  const q = [{ id: 'quest_opened', questId: 'siru5_cycle5' }]; let S = St(), t = createStoryteller(); S.tutorial.bjEvents.seen.truck = 20; S.stamina.questsOpenedOn.siru5_cycle5 = 20;
  assert.deepEqual(t.events(q, S), []); assert.deepEqual(next(S, t), ['questSiru5']);
  S = St(); t = createStoryteller(); S.tutorial.bjEvents.seen.truck = 19; assert.deepEqual(t.events(q, S), ['questSiru5']); });
ok('㉧ 끄면 예전 그대로 다섯 벌', () => { setSpreadOn(false); const S = St(), t = createStoryteller(); assert.deepEqual(spearDay(S, t), ['spearFurled', 'learnSpear', 'shortMoney', 'questDoneLeafTwo', 'questLeafThree']); setSpreadOn(true); });
/* ★ 12-26 y16b — 자르기 이야기 · 집 이야기 */
const { chatterContext, CHATTER, nudgeRests } = await import('../src/game/dialogue.js');
ok('㉨ «이제 잘라도 돼?»는 자를 수 있는 날까지 두 번 안 · 이사에 자르기가 꼭 든다고 하지 않는다', () => {
  assert.ok(!/못 나가/.test(JSON.stringify(SCRIPTS.varieLucky)) && SCRIPTS.varieLucky.length <= 7 && SCRIPTS.questLeafThree.length <= 3); });
ok('㉩ 집까지 가는 길 이야기는 내 집 할 일이 열린 뒤에만', () => {
  const w = CHATTER.find(r => r.id === 'statusHomeQuarter').when, c = o => ({ movedOut: true, movedHome: false, homeTarget: 100, cashWon: 30, ...o });
  assert.equal(w(c({ homeGoalOn: false })), false); assert.equal(w(c({ homeGoalOn: true })), true); assert.equal(w(c({})), true);
  assert.equal(chatterContext({ day: 5 }, St()).homeGoalOn, false); assert.equal(chatterContext({ day: 5 }, St({ stamina: { questsTaken: [], questsOpenedOn: { oneroom_home_fund: 3 } } })).homeGoalOn, true); });
/* ★ 12-26 y16c */
const { EVENT_CARDS } = await import('../src/game/dialogue.js'); const { stepBanjihaEvents } = await import('../src/game/events_banjiha.js');
ok('㉪ 시루 재촉은 이틀 잇달아 조르지 않는다 · 넘긴 날도 한 것으로 친다', () => {
  /* 표만 본다 — 날마다 서는 꼴은 하네스 스물네 판에서 쟀다 */
  const w = (id, over) => CHATTER.filter(r => r.id === id).some(r => r.when({ nudge: { id: 'siru5_cycle5', days: 2 }, day: 16, siruBag: 0, siruIncoming: 0, ...over }));
  assert.ok(w('nudgeSiruComing', { siruIncoming: 1 }) && w('nudgeSiruBag', { siruBag: 1 }));   /* 말 자체는 살아 있다 */
  assert.equal(nudgeRests('nudgeSiruComing', 16, { nudgeSiruOffer: 15 }), true); assert.equal(nudgeRests('nudgeSiruComing', 17, { nudgeSiruOffer: 15 }), false);
  assert.equal(nudgeRests('nudgeSiruBag', 17, { nudgeSiruComing: 16, nudgeSiruOffer: 15 }), false); assert.equal(nudgeRests('nudgeAsk', 18, { nudgeSiruBag: 17 }), true);
  assert.equal(nudgeRests('nudgeAsk', 18, { nudgeMixBag: 17 }), false); assert.equal(nudgeRests('nudgeAsk', null, { nudgeSiruBag: 17 }), false); });
ok('㉫ 추석 음식 알림은 둘째 날 글이 다르다 · 돈은 두 번 그대로', () => {
  assert.ok(EVENT_CARDS.side_dish.titleLast && EVENT_CARDS.side_dish.titleLast !== EVENT_CARDS.side_dish.title);
  const S = St({ day: 60 }); Object.assign(S.tutorial.bjEvents, { pending: [{ key: 'side_dish', day: 60, won: 100 }, { key: 'side_dish', day: 61, won: 100 }, { key: 'kimchi', day: 60, won: 50 }] }); const c0 = S.tutorial.cashWon;
  const f = () => stepBanjihaEvents(S, { events: [{ id: 'rent' }] }).filter(e => e.id === 'bj_followup'), a = f(); S.day = 61; const b = f();
  assert.deepEqual([a.map(e => e.key + e.last), b.map(e => e.key + e.last)], [['side_dishfalse', 'kimchifalse'], ['side_dishtrue']]); assert.equal(S.tutorial.cashWon - c0, 250); });
/* ★ 12-26 y16d — 자르는 법은 한 곳에서만 */
const { weaveLines } = await import('../src/game/dialogue.js');
ok('㉬ 무늬 장면은 다섯 줄 안 · 자르는 법은 questFirstCut 만 · 첫 자르기를 안 배우고 이사한 판만 넉 줄을 끼운다', () => {
  const how = /잘라도 돼|죽는 거|꽂아|뿌리/, txt = id => SCRIPTS[id].map(l => l.text).join(' / ');
  for (const id of ['varieHalfMoon', 'varieHalfLate']) { assert.ok(SCRIPTS[id].length <= 5 && !how.test(txt(id)), txt(id)); assert.ok(/길이 보이네/.test(txt(id)) && /크게 벌어/.test(txt(id)), txt(id)); }
  for (const w of [/이제 잘라도 돼/, /죽는 거 아니야/, /수경병에 꽂아/, /상점에 있어/, /잎 한 장짜리/]) assert.ok(w.test(txt('questFirstCut')), String(w));
  const W = (id, movedOut, on) => weaveLines(SCRIPTS[id].map(l => ({ ...l, scriptId: id })), 0, St({ tutorial: { ...St().tutorial, movedOut }, stamina: { questsTaken: [], questsOpenedOn: on } }));
  for (const id of ['varieHalfMoon', 'varieHalfLate']) {
    assert.equal(W(id, false, {}).length, 4); assert.equal(W(id, false, { first_cut: 54 }).length, 4); assert.equal(W(id, true, { first_cut: 54 }).length, 4);
    const m = W(id, true, {}); assert.equal(m.length, 8); assert.ok(m.every(l => l.scriptId === id)); assert.deepEqual(m.slice(2, 6).map(l => l.text), SCRIPTS.varieCutHow.map(l => l.text)); assert.equal(m[7].text, SCRIPTS[id][3].text); }
  assert.equal(weaveLines(SCRIPTS.varieHalfMoon.map(l => ({ ...l, scriptId: 'varieHalfMoon' })), 0, null).length, 4); });
console.log(bad ? `\ntest_spread: 빨강 ${bad}` : '\ntest_spread: 모두 초록'); process.exit(bad ? 1 : 0);
