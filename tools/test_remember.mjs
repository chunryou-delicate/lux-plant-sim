/* tools/test_remember.mjs — 12-26 y21 고른 것을 기억하는 글(dialogue §weaveLines) · node 만 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SCRIPTS, EVENT_CARDS, weaveLines } from '../src/game/dialogue.js';
let bad = 0; const ok = (m, f) => { try { f(); console.log('OK  ', m); } catch (e) { bad++; console.log('FAIL', m, e.message.slice(0, 200)); } };
const S = choice => ({ tutorial: { bjEvents: { seen: {}, choice } } }), say = (id, choice) => weaveLines(SCRIPTS[id].map(l => ({ ...l, scriptId: id })), 0, S(choice)).map(l => l.text);
ok('맞혀 둔 판만 첫 줄이 바뀐다(두 단추) · 줄 수와 둘째 줄은 그대로', () => {
  for (const k of [0, 1]) { const a = say('statusVarieWait', { varieguess: k }); assert.equal(a[0], '내가 고른 무늬, 진짜 나올까?'); assert.equal(a.length, SCRIPTS.statusVarieWait.length); assert.equal(a[1], SCRIPTS.statusVarieWait[1].text); }
  for (const c of [{}, { varieguess: -1 }, { varieguess: null }]) assert.equal(say('statusVarieWait', c)[0], SCRIPTS.statusVarieWait[0].text); });
ok('박스를 주워 온 판만 작별 둘째 줄이 바뀐다 · 줄 수 그대로', () => {
  const a = say('movedOut', { mvbox: 0 }), b = say('movedOut', { mvbox: 1 }), c = say('movedOut', {});
  assert.ok(a.includes('박스 네 개. 하나는 그때 주워 온 거.')); assert.equal(a.length, c.length); assert.deepEqual(b, c); assert.ok(c.includes('박스 네 개. 여기서 산 날이 꽤 되는데.')); });
ok('새 글이 스물네 자 안(카드 줄은 스물두 자 안)', () => {
  for (const id of ['evPhotoeye', 'evCatnose', 'varieHalfLate']) for (const l of SCRIPTS[id]) assert.ok([...l.text.replaceAll('**', '').replaceAll('{고양이}', '식빵이')].length <= 24, l.text);
  for (const l of EVENT_CARDS.varieguess.text.split('\n')) assert.ok([...l].length <= 22, l); });
ok('화면: 이름이 몬이면 본디 글 · 체력이 없으면 거두자고 안 한다', () => {
  const H = fs.readFileSync(new URL('../game.html', import.meta.url), 'utf8');
  assert.ok(/name === '몬이' && !line\.scriptId\.startsWith\('backCat'\)\) return null/.test(H)); assert.ok(/r\.ready\) && !\(S\.stamina && S\.stamina\.left < 1\)/.test(H)); });
console.log(bad ? `\ntest_remember: 빨강 ${bad}` : '\ntest_remember: 모두 초록'); process.exit(bad ? 1 : 0);
