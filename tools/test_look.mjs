/* tools/test_look.mjs — 12-26 y7 볼 곳 표(game.html §EV_LOOK · §lineLookFrom) · node 만 */
import fs from 'node:fs';
import { SCRIPTS, EVENT_CARDS } from '../src/game/dialogue.js';
const H = fs.readFileSync(new URL('../game.html', import.meta.url), 'utf8'); let bad = 0;
const ok = (c, m, d) => { if (!c) bad++; console.log(c ? 'OK  ' : 'FAIL', m, d === undefined ? '' : JSON.stringify(d)); };
const cut = (a, b) => { const i = H.indexOf(a), j = H.indexOf(b, i); return i < 0 || j < 0 ? '' : H.slice(i, j); };
const F = cut('function lineLookFrom(id) {', 'default: return null;'), ids = [...F.matchAll(/case '(\w+)'/g)].map(m => m[1]);
const later = /^(varieGuess|varieHalfLate|nickLeaf)/;   /* y12 · y13 이 넣는 대본 — 없는 판이면 안 불릴 뿐 */
ok(ids.length >= 10, '볼 곳을 정한 대본', ids.length);
ok(ids.every(k => SCRIPTS[k] || later.test(k)), '표의 이름이 모두 있는 대본', ids.filter(k => !SCRIPTS[k]));
ok(['spearFurled', 'varieSeen'].every(k => SCRIPTS[k].length >= 2 && SCRIPTS[k][0].text !== SCRIPTS[k][1].text), '첫 줄만 그림인 대본은 두 줄이 넘고 첫 줄이 다르다');
const E = cut('const EV_LOOK = Object.freeze({', '});'), keys = [...E.matchAll(/'?([a-z0-9]+)(?::([ab]))?'?: '(mon|siru|win|leaf)'/g)];
ok(['cat1:a', 'cat1:b', 'cat2:a', 'cat2:b', 'cat3', 'cat3:a', 'cat3:b', 'kids1:a', 'kids1:b', 'kids2', 'truck:b'].every(k => keys.some(m => m[1] + (m[2] ? ':' + m[2] : '') === k && m[3] === 'win')), '창에 온 것은 창을 본다');
ok(keys.every(m => EVENT_CARDS[m[1]]), '표의 카드가 모두 있다', keys.filter(m => !EVENT_CARDS[m[1]]).map(m => m[1]));
console.log(bad ? `\ntest_look: 빨강 ${bad}` : '\ntest_look: 모두 초록'); process.exit(bad ? 1 : 0);
