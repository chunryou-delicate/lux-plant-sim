/* ★ 12-26 y8 — 아낀 식비 고비 · 잎 날 · 몬스테라 물 남은 날(game.html 의 그 함수를 그대로 떼어 돌린다 · 크롬 없음)
   node tools/test_saved_say.mjs */
import fs from 'node:fs';
const H = fs.readFileSync(new URL('../game.html', import.meta.url), 'utf8');
let bad = 0, n = 0; const ok = (c, t, m = '') => { n++; if (!c) bad++; console.log(`${c ? 'PASS' : 'FAIL'} ${t}${m ? ' → ' + m : ''}`); };
const fn = name => { const i = H.indexOf(`function ${name}(`); if (i < 0) throw new Error('없음 ' + name); let d = 0, k = H.indexOf('{', H.indexOf(')', i));
  for (let j = k; j < H.length; j++) { if (H[j] === '{') d++; else if (H[j] === '}' && --d === 0) return H.slice(i, j + 1); } throw new Error('끝 없음 ' + name); };
const goals = JSON.parse(/const SAVED_GOALS = Object\.freeze\((\[[^\]]+\])\)/.exec(H)[1]);
ok(JSON.stringify(goals) === JSON.stringify([10000, 30000, 50000, 100000, 200000, 300000, 400000, 500000]), '고비 표 여덟', goals.join(' '));
const goalOf = (S, a, b, Y8 = true) => new Function('S', 'Y8', 'SAVED_GOALS', fn('savedGoalOf') + '; return savedGoalOf(' + a + ',' + b + ');')(S, Y8, goals);
const banji = { tutorial: { movedOut: false, rules: { rentWon: 200000 } } }, one = { tutorial: { movedOut: true, rules: { rentWon: 200000 } } };
{ const got = []; for (let w = 0; w < 600000; w += 2180) { const g = goalOf(banji, w, w + 2180); if (g) got.push(g.title); }
  ok(got.join('|') === ['1만 원', '3만 원', '5만 원', '10만 원', '20만 원', '30만 원', '40만 원', '50만 원'].map(x => '아낀 식비 ' + x).join('|'), '하루 2,180원씩 60만 원까지 — 고비마다 꼭 한 번', got.length + '번'); }
ok(goalOf(banji, 9000, 31000).title === '아낀 식비 3만 원', '하루에 둘을 넘으면 큰 것 하나');
ok(goalOf(banji, 10000, 12000) === null, '이미 넘긴 판(껐다 켬)에서는 다시 안 선다');
ok(/한 달 월세만큼/.test(goalOf(banji, 199000, 201000).sub) && !/월세/.test(goalOf(one, 199000, 201000).sub), '«한 달 월세만큼»은 반지하에서만');
ok(goalOf(one, 399000, 401000)?.title === '아낀 식비 40만 원' && goalOf(one, 399000, 401000, false) === null, '이사 뒤에도 고비가 선다(?y8=0 은 예전 그대로)');
ok([banji, one].every(S => goals.every(g => { const x = goalOf(S, g - 1, g); return x && !/\d일|Day/.test(x.title + x.sub); })), '고비 글에 날수가 없다');
const leaf = (turn, before, unf) => new Function('t', 'b', 'u', fn('leafMorning') + '; return leafMorning(t, b, u);')(turn, before, unf);
const row = (ph, more) => ({ plants: [{ potId: 'a', growthPhase: { phaseId: ph }, ...more }] }), was = ph => new Map([['a', ph]]);
ok(leaf(row('spear_furled'), was('axis_rising')) && leaf(row('leaf_young'), was('spear_opening')) && leaf({ events: [{ id: 'cutting_leaf' }] }, null), '새순 · 새 잎(모주 · 삽수) 날은 쉰다');
ok(leaf({ tutorial: { events: [{ id: 'varie_lucky' }] } }, null) && leaf({}, null, true), '무늬가 난 날 · 드러난 날은 쉰다');
ok(!leaf(row('leaf_mid'), was('leaf_mid')) && !leaf(row('leaf_mature'), was('leaf_mid')) && !leaf(row('leaf_young'), new Map()) && !leaf(row('leaf_young', { inBag: true }), was('spear_opening')), '그대로인 날 · 모르는 날 · 가방 그루는 아니다');
const next = ws => new Function('S', 'potWaterNow', 'potWaterWaitDays', fn('potWaterNextDays') + '; return potWaterNextDays();')({ pots: ws.map((w, i) => ({ id: i, slotId: w.bag ? null : 's' + i, w })) }, p => p.w, w => Math.max(1, w.leftDays - 2));
ok(next([{ leftDays: 8 }, { leftDays: 4 }, { leftDays: 1, bag: true }]) === 2, '물 남은 날 = 놓인 그루 가운데 제일 이른 것(가방은 안 셈)');
ok(next([{ leftDays: 8 }, { leftDays: 1, canWater: true }]) === null && next([]) === null, '지금 줄 수 있으면 · 그루가 없으면 줄이 없다');
console.log(`통과 ${n - bad} · 실패 ${bad}`); process.exit(bad ? 1 : 0);
