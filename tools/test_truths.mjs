/* tools/test_truths.mjs — 12-26 y10 작은 거짓말 고치기 · node 만 */
import assert from 'node:assert/strict';
import { createStoryteller, scriptsForEvents, pickNudge, SCRIPTS, CHATTER } from '../src/game/dialogue.js';
import { diaryPickDay } from '../src/game/diary.js';
let bad = 0; const ok = (n, f) => { try { f(); console.log('OK  ', n); } catch (e) { bad++; console.log('FAIL', n, '\n      →', String(e && e.message).split('\n')[0]); } };
ok('#15 월세와 바닥남이 한 아침이면 «월세를 냈다» 벌 · 따로면 그대로', () => {
  assert.deepEqual(scriptsForEvents([{ id: 'rent', first: false, count: 5 }, { id: 'broke', first: true }]).filter(x => /^rent|^broke/.test(x)).sort(), ['brokeTalk', 'rentAgain2']);
  assert.ok(scriptsForEvents([{ id: 'rent', first: false, count: 5 }, { id: 'broke', first: false }]).includes('rentAgain2'));
  assert.deepEqual(scriptsForEvents([{ id: 'rent', first: false, count: 5 }]), ['rentAgain']);
  assert.ok(!SCRIPTS.brokeTalk.some(l => /남은 게 없다/.test(l.text))); });
const LEAF = { k: 'leaf:shown', a: { g: '몬이', n: 2, r: '산반' } }, EV = { k: 'ev:cat2:a' }, HV = { k: 'harvest:beansprout', a: { c: '콩나물' } };
ok('#32 첫 무늬 잎 줄이 사건 줄보다 먼저 · 사건 줄도 남는다', () => assert.deepEqual(diaryPickDay([EV, LEAF, HV], [], 50).map(c => c.k), ['leaf:shown', 'ev:cat2:a']));
ok('#32 둘째 무늬부터는 예전 차례', () => assert.deepEqual(diaryPickDay([EV, LEAF, HV], [{ d: 40, k: 'leaf:shown', a: LEAF.a }], 50).map(c => c.k), ['ev:cat2:a']));
ok('#32 사건이 없는 첫 무늬 날은 예전과 같은 한 줄 · 무늬 없는 날도 그대로', () => {
  assert.deepEqual(diaryPickDay([LEAF, HV], [], 50).map(c => c.k), ['leaf:shown']); assert.deepEqual(diaryPickDay([EV, HV], [], 50).map(c => c.k), ['ev:cat2:a']); });
ok('#35 #36 수 · 말린 잎이 빠졌다', () => { assert.ok(!/둘이니까/.test(JSON.stringify(SCRIPTS.statusLandlordPlant))); assert.ok(!/말린 잎/.test(JSON.stringify(SCRIPTS.varieLucky))); });
ok('#39 «잘라 둬»는 서른 날에 한 번 · 이레 뒤 까닭 한 줄', () => {
  const last = {}, got = []; for (let day = 150; day < 220; day++) { const id = pickNudge({ day, recutOn: last.nudgeRecutPush ?? null, nudge: { id: 'oneroom_recut', days: day - 130 } }, last); if (id) { last[id] = day; if (/Recut/.test(id)) got.push([id, day]); } }
  const push = got.filter(x => x[0] === 'nudgeRecutPush').map(x => x[1]), soil = got.filter(x => x[0] === 'nudgeRecutSoil').map(x => x[1]);
  assert.ok(push.length >= 2 && push.every((d, i) => !i || d - push[i - 1] >= 30), 'push ' + push); assert.ok(soil.length >= 2 && soil[0] - push[0] >= 7 && soil.every((d, i) => !i || d - soil[i - 1] >= 30), 'soil ' + soil); });
console.log(bad ? `\ntest_truths: 빨강 ${bad}` : '\ntest_truths: 모두 초록'); process.exit(bad ? 1 : 0);
