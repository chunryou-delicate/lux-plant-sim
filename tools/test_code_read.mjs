/* tools/test_code_read.mjs — 12-26 y22 코드 읽기에서 나온 고장 넷 · node 만 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DOGAM_TABS } from '../src/game/dogam.js';
const H = fs.readFileSync(new URL('../game.html', import.meta.url), 'utf8').replace(/\r/g, ''), D = fs.readFileSync(new URL('../src/game/dialogue.js', import.meta.url), 'utf8');
let bad = 0; const ok = (m, f) => { try { f(); console.log('OK  ', m); } catch (e) { bad++; console.log('FAIL', m, String(e.message).slice(0, 200)); } };
const cut = name => { const i = H.indexOf(`function ${name}(`); return H.slice(i, H.indexOf('\n}', i) + 2); };
ok('하루 넘김 연출 동안 업적 · 아낀 식비 알림을 안 세운다(진짜 표 #dayAnim.on)', () => {
  assert.ok(cut('recordsPoll').includes("$('dayAnim').classList.contains('on')")); assert.ok(cut('savedSayQuiet').includes('#dayAnim.on')); assert.ok(!H.includes('#stage.dayanim')); assert.ok(H.includes('<div id="dayAnim"')); });
ok('넓은 화면에서는 시트에 open 표를 안 붙인다([다음 날]이 남는다)', () => {
  const o = H.slice(H.indexOf('  function openSheet('), H.indexOf('  function closeSheet('));
  assert.ok(/if \(!\(DOCK_MQ && DOCK_MQ\.matches\)\) \{\n\s*sheet\.classList\.add\('open'\)/.test(o)); assert.ok(H.includes("const DOCK_MQ = (() => { try { return matchMedia('(min-width:1000px) and (min-aspect-ratio:13/10)')")); });
ok('쉬게 한 재촉은 «난 말»에 안 들어간다(다시 켜도 안 뜬다)', () => assert.ok(/const rest = nudgeRests\(n, day, lastDay\); if \(!rest\) history\.push\(n\); note\(\[n\], day\)/.test(D)));
ok('하프문을 먼저 본 판만 «저번 건 하프문»', () => {
  const f = (album) => new Function('DOGAM', 'S', cut('halfSeenFirst') + '\nreturn halfSeenFirst();')({ DOGAM_TABS }, { album });
  const row = ko => DOGAM_TABS.find(t => t.id === 'varie').rows.find(r => r.ko === ko).keys, s = row('산반')[0], h = row('하프문')[1];
  assert.equal(f({ [h]: 50, [s]: 67 }), true); assert.equal(f({ [s]: 50, [h]: 67 }), false); assert.equal(f({ [h]: 50 }), false); assert.equal(f({ [s]: 50 }), false); assert.equal(f({ [s]: 50, [h]: 50 }), false); assert.equal(f(undefined), false); });
console.log(bad ? `\ntest_code_read: 빨강 ${bad}` : '\ntest_code_read: 모두 초록'); process.exit(bad ? 1 : 0);
