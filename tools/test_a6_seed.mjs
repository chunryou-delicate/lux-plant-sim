/* tools/test_a6_seed.mjs — A6 ㉠ order_seed 가 열리는 순간의 콩 씨앗을 사건에 싣는다(core 12-16 · plan 45c35fa1 §1 · 대사 갈래는 Plan 몫 dialogue.js)
   ㉮ 가진 것 0 · 오는 것 없음 → ev.seed 없음(지금 대사 «봉지가 비었어» 그대로)
   ㉯ 가진 씨앗 > 0 → 'have'(오는 것이 있어도 가진 것이 먼저)
   ㉰ 가진 것 0 · 오는 중 → 'coming'
   ㉱ 다른 줄의 quest_opened 에는 seed 칸이 없다 */
import assert from 'node:assert/strict';
import { stepQuests, emptySnapshot } from '../src/game/quest.js';
import { STAMINA_RULES, createStaminaState } from '../src/game/stamina.js';
const results = [];
const check = (name, fn) => { try { fn(); results.push(['OK  ', name]); } catch (e) { results.push(['FAIL', name, String(e && e.message || e).split('\n')[0].slice(0, 300)]); } };
const opened = (o) => {
  const b = { stamina: createStaminaState(STAMINA_RULES) };
  b.stamina.questsTaken = ['place_siru', 'water_siru', 'first_harvest'];
  const r = stepQuests(b, { ...emptySnapshot(), day: 5, firstPlayDone: false, cropHarvestTotal: 1, ...o });
  return { ev: (r.events || []).find(e => e && e.id === 'quest_opened' && e.questId === 'order_seed') || null, all: (r.events || []).filter(e => e && e.id === 'quest_opened') };
};
check('㉮ 가진 것 0 · 오는 것 없음 → seed 없음', () => { const { ev } = opened({ seedStock: 0, seedOrdered: false }); assert.ok(ev, 'order_seed 가 안 열렸다'); assert.equal(ev.seed, undefined); });
check('㉯ 가진 씨앗 2 → have(오는 것이 있어도)', () => { assert.equal(opened({ seedStock: 2, seedOrdered: false }).ev.seed, 'have'); assert.equal(opened({ seedStock: 1, seedOrdered: true }).ev.seed, 'have'); });
check('㉰ 가진 것 0 · 오는 중 → coming', () => { assert.equal(opened({ seedStock: 0, seedOrdered: true }).ev.seed, 'coming'); });
check('㉱ 다른 줄 열림에는 seed 칸 없음', () => {
  const b = { stamina: createStaminaState(STAMINA_RULES) };
  const r = stepQuests(b, { ...emptySnapshot(), day: 0, seedStock: 3, seedOrdered: true });
  const others = (r.events || []).filter(e => e && e.id === 'quest_opened' && e.questId !== 'order_seed');
  assert.ok(others.length > 0, '다른 줄이 안 열렸다(판이 틀렸다)');
  assert.ok(others.every(e => !('seed' in e)), JSON.stringify(others.map(e => [e.questId, e.seed])));
});
let fail = 0;
for (const [st, name, msg] of results) { if (st === 'FAIL') fail++; console.log(`${st}  ${name}${msg ? '\n      → ' + msg : ''}`); }
console.log(fail ? `\ntest_a6_seed: 빨강 ${fail}` : '\ntest_a6_seed: 다 통과');
process.exit(fail ? 1 : 0);
