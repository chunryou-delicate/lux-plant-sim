/* tools/test_morning_calm.mjs — 12-26 y19 원룸 첫 아침 말은 지갑이 바닥난 아침을 비킨다 · node 만 */
import assert from 'node:assert/strict';
import { createStoryteller } from '../src/game/dialogue.js';
let bad = 0; const ok = (n, f) => { try { f(); console.log('OK  ', n); } catch (e) { bad++; console.log('FAIL', n, '\n      →', String(e && e.message).split('\n')[0]); } };
const S = day => ({ day, story: { movedInOnDay: 120 }, sim: { mode: 'real' }, stamina: { questsTaken: [], questsOpenedOn: {} }, pots: [], cuttings: [],
  tutorial: { enabled: true, movedOut: true, homeOwned: false, cashWon: 0, lamp: { owned: 0, placed: 0 }, crop: {}, rent: { paidCount: 4 } } });
const T = (day, events = [], weather = 'clear') => ({ day, events, sky: { weather, season: 'autumn' } }), M = 'chatOneroomMorning';
const BROKE = [{ id: 'broke', first: true }, { id: 'relief' }];
ok('㉠ 바닥난 아침엔 안 서고 다음 맑은 아침에 맨 먼저 선다', () => { const st = createStoryteller(); const a = st.turn(T(121, BROKE), S(121)); assert.ok(a.includes('brokeTalk') && !a.includes(M), a.join());
  assert.ok(!st.turn(T(122, [], 'rain'), S(122)).includes(M)); assert.equal(st.turn(T(123), S(123))[0], M); assert.ok(!st.turn(T(124), S(124)).includes(M)); });
ok('㉡ 월세만 낸 아침은 그대로 앞에 선다', () => assert.equal(createStoryteller().turn(T(121, [{ id: 'rent', count: 2 }]), S(121))[0], M));
console.log(bad ? `\ntest_morning_calm: 빨강 ${bad}` : '\ntest_morning_calm: 모두 초록'); process.exit(bad ? 1 : 0);
