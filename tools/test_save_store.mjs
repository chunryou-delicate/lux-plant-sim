/* tools/test_save_store.mjs — ★ 12-16 A9 저장 튼튼히(src/game/save_store.js) 시험 · node 만(크롬 없음)
   ① 옮기는 글 왕복 바이트 같음(압축 z · 그대로 j · 사이 줄바꿈) ② 잘림 · 깨짐 · 빈 글 · 압축 못 푸는 브라우저 ③ 더 새 판 · 모르는 글
   ④ 켤 때 두 벌 고르기(한쪽만 · 둘 다 · [끝내기] 뒤 · 방금 바꾼 판) ⑤ 시각 꼴
   세이브: SAVES(쉼표) — 없으면 keep 의 하네스 세이브 둘(Day 16 · Day 128) · 읽기만 */
import fs from 'node:fs';
import * as ST from '../src/game/save_store.js';
import * as save from '../src/game/save.js';
let bad = 0, n = 0; const ok = (c, m, d = '') => { n++; console.log(`${c ? '  OK' : 'FAIL'}  ${m}${d ? '  → ' + d : ''}`); if (!c) bad++; };
const SAVES = (process.env.SAVES || 'C:/Users/pc/byeot-core-keep/runs/f2r1/d2/big_g/big_g_d16.json,C:/Users/pc/byeot-core-keep/runs/f2r1/d2/hq_1/humanQ_1_d128.json').split(',');
const texts = SAVES.filter(p => fs.existsSync(p)).map(p => [p.split(/[\\/]/).pop(), fs.readFileSync(p, 'utf8')]);
ok(texts.length === SAVES.length, `세이브 ${texts.length}/${SAVES.length} 읽음`);
for (const [name, text] of texts) {
  const z = await ST.encodeTransfer(text), j = await ST.encodeTransfer(text, { compress: false });
  const dz = await ST.decodeTransfer(z), dj = await ST.decodeTransfer(j);
  ok(z.startsWith('BYEOT1:z:') && z.endsWith(':END') && dz.ok && dz.text === text, `① ${name} 압축 왕복 바이트 같음(글 ${Buffer.byteLength(text)}B → ${z.length}자)`, JSON.stringify({ ok: dz.ok, reason: dz.reason }));
  ok(z.length < 8000, `① ${name} 압축 글 8천 자 아래(${z.length})`);
  ok(j.startsWith('BYEOT1:j:') && dj.ok && dj.text === text, `① ${name} 그대로(j) 왕복 바이트 같음(${j.length}자)`);
  const wrapped = z.replace(/(.{97})/g, '$1\n ');   /* 메신저가 줄로 꺾고 빈칸을 끼운 꼴 */
  const dw = await ST.decodeTransfer('  ' + wrapped + '\n');
  ok(dw.ok && dw.text === text, `① ${name} 줄바꿈 · 빈칸이 끼어도 읽음`);
  const cut1 = await ST.decodeTransfer(z.slice(0, Math.floor(z.length * 0.6)));
  const cut2 = await ST.decodeTransfer(z.slice(0, -4));
  ok(cut1.reason === 'cut' && cut2.reason === 'cut', `② ${name} 잘린 글 = cut(앞 60% · 끝 표만 빠짐)`, JSON.stringify([cut1.reason, cut2.reason]));
  const mid = Math.floor(z.length / 2), flip = z.slice(0, mid) + (z[mid] === 'A' ? 'B' : 'A') + z.slice(mid + 1);
  const df = await ST.decodeTransfer(flip);
  ok(!df.ok && df.reason === 'bad', `② ${name} 가운데 한 자 바뀜 = bad`, JSON.stringify(df.reason));
  const jv = ST.judgeSaveText(dz.text, save.describe, save.SUPPORTED_SAVE_SCHEMAS);
  const day = JSON.parse(text).state.day;
  ok(jv.ok && jv.day === day, `③ ${name} 게임 세이브로 읽힘 · Day ${jv.day}`, JSON.stringify(jv));
  const newer = JSON.stringify({ ...JSON.parse(text), saveSchema: 'game_save/2' });
  ok(ST.judgeSaveText(newer, save.describe, save.SUPPORTED_SAVE_SCHEMAS).reason === 'newer', `③ ${name} 더 새 판(game_save/2) = newer`);
}
ok((await ST.decodeTransfer('')).reason === 'empty' && (await ST.decodeTransfer('  \n ')).reason === 'empty', `② 빈 글 = empty`);
ok((await ST.decodeTransfer('안녕하세요 몬스테라')).reason === 'bad', `② 머리표 없는 글 = bad`);
ok((await ST.decodeTransfer('BYEOT1:q:10:00000000:AAAA:END')).reason === 'bad', `② 모르는 꼴(q) = bad`);
ok(ST.judgeSaveText('{"a":1}', save.describe, save.SUPPORTED_SAVE_SCHEMAS).reason === 'bad' && ST.judgeSaveText('{{', save.describe, save.SUPPORTED_SAVE_SCHEMAS).reason === 'bad', `③ 세이브 아닌 JSON · 깨진 JSON = bad`);
{ /* 압축 못 푸는 브라우저 — 압축 글은 nogzip · 그대로 글은 읽음 */
  const t = texts[0][1], z = await ST.encodeTransfer(t), j = await ST.encodeTransfer(t, { compress: false });
  const keepC = globalThis.CompressionStream, keepD = globalThis.DecompressionStream;
  globalThis.DecompressionStream = undefined; globalThis.CompressionStream = undefined;
  const a = await ST.decodeTransfer(z), b = await ST.decodeTransfer(j), c = await ST.encodeTransfer(t);
  globalThis.CompressionStream = keepC; globalThis.DecompressionStream = keepD;
  ok(a.reason === 'nogzip' && b.ok && b.text === t && c.startsWith('BYEOT1:j:'), `② 압축 못 하는 브라우저: 압축 글 = nogzip · 그대로 글 읽음 · 보낼 땐 j 로`, JSON.stringify([a.reason, b.ok, c.slice(0, 9)]));
}
{ /* ④ 두 벌 고르기 */
  const H = (ms, okk = true) => ({ text: 'x', head: okk ? { ok: true, savedAtMs: ms, day: 1 } : { ok: false } });
  const C = (o) => ST.chooseBoot(o).use;
  ok(C({ ls: H(100), idb: null }) === 'ls', `④ localStorage 만 = ls`);
  ok(C({ ls: null, idb: H(100) }) === 'idb', `④ localStorage 빔 · 덧 벌 있음 = idb(되살림)`);
  ok(C({ ls: H(0, false), idb: H(100) }) === 'idb', `④ localStorage 깨짐 · 덧 벌 있음 = idb`);
  const A = (ms) => ({ ...H(ms), ahead: true });
  ok(C({ ls: H(200), idb: A(100) }) === 'ls' && C({ ls: H(100), idb: A(200) }) === 'idb' && C({ ls: H(100), idb: A(100) }) === 'ls', `④ 둘 다(주 벌 쓰기 실패 뒤 덧 벌) = 늦게 적힌 쪽(같으면 ls)`);
  ok(C({ ls: H(100), idb: H(200) }) === 'ls', `④ 둘 다 · 주 벌이 성함 = ls(밖에서 넣은 판을 앞 판이 덮지 않는다)`);
  ok(C({ ls: null, idb: H(100), wipedAt: 150 }) === 'none', `④ [끝내기] 뒤(덧 벌이 지운 때보다 앞) = 안 되살림`);
  ok(C({ ls: null, idb: H(200), wipedAt: 150 }) === 'idb', `④ [끝내기] 뒤 새로 한 판의 덧 벌 = 되살림`);
  ok(C({ ls: H(50), idb: H(900), lsWins: true }) === 'ls', `④ 방금 바꾼 판(붙여 넣기 · 되돌리기) = ls`);
  ok(C({ ls: null, idb: null }) === 'none' && C({}) === 'none', `④ 둘 다 없음 = none`);
}
{ const at = (h, m) => new Date(2026, 11, 16, h, m).getTime();
  ok(ST.clockKo(at(8, 41)) === '오전 8:41' && ST.clockKo(at(0, 5)) === '오전 12:05' && ST.clockKo(at(12, 0)) === '오후 12:00' && ST.clockKo(at(13, 7)) === '오후 1:07', `⑤ 시각 꼴(12시간)`, [ST.clockKo(at(8, 41)), ST.clockKo(at(0, 5)), ST.clockKo(at(12, 0)), ST.clockKo(at(13, 7))].join(' · ')); }
/* ⑥ ★ 12-16 덧일 1 — 옮기기 문(judgeSaveText 만): id · 종류 · 방 · 그림 칸에 < > " ' 가 들면 bad · 사람 글 칸은 안 본다
     멀쩡한 하네스 세이브(반지하 · 원룸 · 투룸 · 진로 셋)는 다 지난다 — GATE_DIRS(쉼표) 아래 *.json(세이브 꼴만) */
{
  const P = `'"><img src=x onerror=__x(1)>`;
  const base = JSON.parse(texts[texts.length - 1][1]);
  const J = (f) => { const j = JSON.parse(JSON.stringify(base)); f(j.state); return ST.judgeSaveText(JSON.stringify(j), save.describe, save.SUPPORTED_SAVE_SCHEMAS); };
  const refuse = [
    ['cuttings[].container', s => { s.cuttings[0].container = P; }], ['cuttings[].status', s => { s.cuttings[0].status = P; }],
    ['cuttings[].method', s => { s.cuttings[0].method = P; }], ['pantryLots[].kind', s => { s.firstPlay.food.pantryLots[0].kind = P; }],
    ['shop.orders[].itemId', s => { s.shop.orders.push({ orderId: 'o1', itemId: P, qty: 1, arrivesOnDay: s.day + 1 }); }],
    ['home.room', s => { s.home.room = P; }], ['unfurl[].img', s => { s.unfurl = [{ potId: 'pot_01', leafBirth: 1, day: 1, leafNo: 1, title: 't', sub: 's', img: P, card: 'card_mon_zebra' }]; }],
    ['album{키}', s => { s.album = { [P]: 1 }; }], ['pots[].leafGrades{값}', s => { s.pots[0].leafGrades = { 136: P }; }],
    ['questsTaken[]', s => { s.stamina.questsTaken = [P]; }], ['pots[].id', s => { s.pots[0].id = `pot"x`; }], ['cuttings[].motherPotId', s => { s.cuttings[0].motherPotId = `a'b`; }]
  ];
  for (const [nm, f] of refuse) { const r = J(f); ok(!r.ok && r.reason === 'bad', `⑥ 문 — ${nm} 에 꺾쇠 · 따옴표 = bad`, JSON.stringify(r)); }
  const pass = [
    ['log[].msg', s => { s.log[0].msg = P; }], ['desync.reason', s => { s.desync = { coreDay: s.day, growthCalendar: 1, reason: P }; }],
    ['unfurl[].title · sub', s => { s.unfurl = [{ potId: 'pot_01', leafBirth: 1, day: 1, leafNo: 1, title: P, sub: P, img: './assets/illust/cards/card_mon_zebra.webp', card: 'card_mon_zebra' }]; }],
    ['growthPhase.phaseKo', s => { s.firstPlay.monstera.growthPhase.phaseKo = `"새" 잎`; }], ['pots[].nick', s => { s.pots[0].nick = `초록'이`; }]
  ];
  for (const [nm, f] of pass) { const r = J(f); ok(r.ok, `⑥ 문 — 사람 글 칸 ${nm} 은 안 본다(지남 · 그리는 자리가 esc)`, JSON.stringify(r)); }
  ok(ST.unsafeIdPath({ cuttings: [{ container: '<x' }] }) === 'state.cuttings[0].container', `⑥ 문 — 걸린 칸 경로를 낸다`, String(ST.unsafeIdPath({ cuttings: [{ container: '<x' }] })));
  const DIRS = (process.env.GATE_DIRS || 'C:/Users/pc/byeot-core-keep/runs/f2r1/d,C:/Users/pc/byeot-core-keep/runs/f2r1/d2,C:/Users/pc/byeot-core-keep/runs/f2r1/c6d,C:/Users/pc/byeot-master-keep/critic8_saves').split(',');
  const files = [];
  const walk = (d, k = 0) => { if (k > 3 || !fs.existsSync(d)) return; for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = d + '/' + e.name; if (e.isDirectory()) walk(p, k + 1); else if (e.name.endsWith('.json')) files.push(p); } };
  for (const d of DIRS) walk(d);
  let seen = 0, okN = 0; const rooms = new Set(), jobs = new Set(); const badF = [];
  for (const f of files) {
    let t = null, j = null; try { t = fs.readFileSync(f, 'utf8'); j = JSON.parse(t); } catch { continue; }
    if (!j || j.saveSchema == null || !j.state) continue;
    seen++;
    const r = ST.judgeSaveText(t, save.describe, save.SUPPORTED_SAVE_SCHEMAS);
    if (r.ok) { okN++; rooms.add(j.state.home && j.state.home.room); for (const k of ['jobShop', 'jobCare', 'jobBreed']) if (j.state[k]) jobs.add(k); }
    else badF.push(f.split('/').slice(-2).join('/') + ' ' + r.reason + ' ' + (ST.unsafeIdPath(j.state) || ''));
  }
  ok(seen >= 20 && okN === seen, `⑥ 문 — 멀쩡한 하네스 세이브 ${okN}/${seen} 지남 · 방 ${[...rooms].join(' · ')} · 진로 ${[...jobs].join(' · ')}`, badF.slice(0, 4).join(' | '));
  ok(['banjiha', 'oneroom', 'tworoom'].every(r => rooms.has(r)) && jobs.size === 3, `⑥ 문 — 반지하 · 원룸 · 투룸 · 진로 셋이 다 들었다`, JSON.stringify({ rooms: [...rooms], jobs: [...jobs] }));
}
console.log(`test_save_store: ${n - bad}/${n}${bad ? ' · 빨강 ' + bad : ' 다 통과'}`);
process.exit(bad ? 1 : 0);
