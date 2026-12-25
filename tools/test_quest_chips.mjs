/* tools/test_quest_chips.mjs — 12-16 friend 칩 두 자리(plan-friend-b §8-3 · growth f7d99fac 46~51 · core)
   ㉮ first_harvest 기다림 글 — 놓이고 물 받아 자라는 · 안 익은 콩나물 시루 가운데 가장 이른 남은 날(«n일 남음» · «내일») · 없으면 표 글
   ㉯ siru5_cycle5 할 일 줄 — 가방 > 0 «가방의 시루를 방에 놓으세요 · 지금 n/5» · 오는 중 «시킨 시루가 오는 중 · 지금 n/5» · 둘 다 없음 = 박사님 문안
   ㉰ 하네스 할 일 칸(questSnapshotOf)이 daysLeft · siruBag · siruIncoming 을 낸다(game.html §questSnapshotNow 와 같은 칸)
   ㉱ 칩 글 길이 — 지금 가장 긴 칩(30자)보다 길지 않다 */
import assert from 'node:assert/strict';
import { questView, questTodo, questOf, emptySnapshot } from '../src/game/quest.js';
import { createStaminaState } from '../src/game/stamina.js';
import { createFirstPlayState, placeBeansprout, waterBeansprout } from '../src/game/first_play.js';
import { questSnapshotOf, RULES } from './lib/byeot_harness.mjs';
const results = [];
const check = (name, fn) => { try { const g = fn(); results.push(['OK  ', name, g]); } catch (e) { results.push(['FAIL', name, String(e && e.message || e).split('\n')[0].slice(0, 300)]); } };
const S0 = () => { const st = createStaminaState(10); st.questsTaken = ['place_siru', 'water_siru']; return { day: 2, stamina: st }; };
const bean = (o) => ({ kind: 'beansprout', harvestCount: 0, placed: true, watered: true, growing: true, sown: true, ready: false, ...o });
const fhWait = (pots) => {
  const v = questView(S0(), { ...emptySnapshot(), day: 2, cropPots: pots }, { waitReason: id => (id === 'first_harvest' ? 'cropGrowing' : null) });
  const it = v.all.find(a => a.id === 'first_harvest');
  assert.equal(it.state, 'open', 'first_harvest 가 안 열렸다(판이 틀렸다)');
  return it.waitWhat;
};
check('㉮ 남은 4일 → «콩나물이 자라기를 · 4일 남음»', () => { const t = fhWait([bean({ daysLeft: 4 })]); assert.equal(t, '콩나물이 자라기를 · 4일 남음'); return t; });
check('㉮ 남은 1일 → «콩나물이 자라기를 · 내일»', () => { const t = fhWait([bean({ daysLeft: 1 })]); assert.equal(t, '콩나물이 자라기를 · 내일'); return t; });
check('㉮ 여럿이면 가장 이른 것(3 · 2 → 2일)', () => { const t = fhWait([bean({ daysLeft: 3 }), bean({ daysLeft: 2 })]); assert.equal(t, '콩나물이 자라기를 · 2일 남음'); return t; });
check('㉮ 가방 시루 · 물 안 받은 시루 · 익은 시루(0)는 안 센다 → 표 글', () => {
  const t = fhWait([bean({ placed: false, daysLeft: 2 }), bean({ growing: false, watered: false, daysLeft: 5 }), bean({ ready: true, daysLeft: 0 })]);
  assert.equal(t, '콩나물이 자라기를'); return t; });
check('㉮ daysLeft 칸이 없는 옛 칸 → 표 글(던지지 않음)', () => { const t = fhWait([bean({})]); assert.equal(t, '콩나물이 자라기를'); return t; });
const q5 = questOf('siru5_cycle5');
const s5 = (o) => ({ ...emptySnapshot(), cropPots: [bean({}), bean({}), bean({ placed: false })], ...o });
check('㉯ 가방 2 → «가방의 시루를 방에 놓으세요 · 지금 3/5»', () => { const t = questTodo(q5, s5({ siruBag: 2, siruIncoming: 0 })); assert.equal(t, '가방의 시루를 방에 놓으세요 · 지금 3/5'); return t; });
check('㉯ 가방 0 · 오는 중 2 → «시킨 시루가 오는 중 · 지금 3/5»', () => { const t = questTodo(q5, s5({ siruBag: 0, siruIncoming: 2 })); assert.equal(t, '시킨 시루가 오는 중 · 지금 3/5'); return t; });
check('㉯ 둘 다 0 · 모름(null) · 칸 없는 부름 → 박사님 문안', () => {
  const want = '상점에서 시루를 더 주문해 5개 이상 배치하세요';
  assert.equal(questTodo(q5, s5({ siruBag: 0, siruIncoming: 0 })), want);
  assert.equal(questTodo(q5, s5({ siruBag: null, siruIncoming: null })), want);
  assert.equal(questTodo(q5), want); return want; });
check('㉰ 하네스 할 일 칸 — daysLeft · siruBag · siruIncoming', () => {
  const fp = createFirstPlayState({ enabled: true, rules: RULES });
  placeBeansprout(fp, 'banjiha-floor:0', { at: { x: 0, y: 0, z: 0 } });
  waterBeansprout(fp, 0);
  const S = { day: 2, sim: { seed: 1 }, tutorial: { enabled: true, cashWon: 100000 }, firstPlay: fp, pots: [], cuttings: [], stamina: createStaminaState(10),
              shop: { stock: { siru: 2 }, orders: [{ itemId: 'siru', qty: 3, arrivesOnDay: 4 }], seq: 1 } };
  const s = questSnapshotOf(S, { growth: null, light: null });
  const p = (s.cropPots || [])[0] || {};
  assert.ok(Number.isInteger(p.daysLeft), 'daysLeft 없음 ' + JSON.stringify(p));
  assert.equal(s.siruBag, 2, 'siruBag ' + s.siruBag);
  assert.equal(s.siruIncoming, 3, 'siruIncoming ' + s.siruIncoming);
  return JSON.stringify({ daysLeft: p.daysLeft, siruBag: s.siruBag, siruIncoming: s.siruIncoming });
});
check('㉱ 칩 글 길이 ≤ 30(«기다리는 중 — » 포함 · 할 일 줄)', () => {
  const L = ['기다리는 중 — 콩나물이 자라기를 · 9일 남음', '기다리는 중 — 콩나물이 자라기를 · 내일', '콩나물이 자라는 중 · 9일 남음', '콩나물이 자라는 중 · 내일 거둡니다', '가방의 시루를 방에 놓으세요 · 지금 4/5', '시킨 시루가 오는 중 · 지금 4/5'].map(t => [t, [...t].length]);
  assert.ok(L.every(([, n]) => n <= 30), JSON.stringify(L)); return JSON.stringify(L.map(x => x[1])); });
let fail = 0;
for (const [st, name, msg] of results) { if (st === 'FAIL') fail++; console.log(`${st}  ${name}${msg ? '  → ' + msg : ''}`); }
console.log(fail ? `\ntest_quest_chips: 빨강 ${fail}` : '\ntest_quest_chips: 다 통과');
process.exit(fail ? 1 : 0);
