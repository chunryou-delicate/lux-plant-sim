/* tools/test_records.mjs — C 첫 묶음 업적(src/game/records.js · core 12-16 · plan-ui-fun §C «C 첫 묶음 명세») · node 만
   ㉠ 글 — 열쇠 열여섯(plan 표 차례 · first:double 0) · 화면 이름 = plan 표 «화면 이름» 그대로(문서를 읽어 대조) · 아래 줄 = F2 일기 글(무늬 셋 · 첫 이름만 업적 표 글)
   ㉡ 새 판 — Day 0 칸은 빔 · 주문하면 그날 «첫 주문» · 한 번만 찍힘 · 배너 차례에 하나
   ㉢ 배너 — 하루 하나 · 같은 날 둘이면 나머지는 다음 날 · 막은 날은 다음 날 · 배너 글 = «🏅 {이름}» · 아래 줄
   ㉣ 옛 세이브(칸 없음 · Day > 0) — 지금 참인 것을 채움(이사 · 내 집 · 품종은 그 날 · 나머지 'unknown') · 배너 차례 0 · 거짓 찍힘 0
   ㉤ 무늬 셋 — 등급이 정해진 것만으론 안 찍힘 · 그날 드러난 쪽지(leaf:open · leaf:shown)로 찍힘 · 하프문이면 첫 무늬 잎 + 첫 하프문 · 어제 쪽지는 안 셈
   ㉥ 세이브 왕복 — serialize · deserialize 뒤 records('unknown' 포함) · recordsWork 같음 · 모르는 열쇠 · 잘못된 값 버림 · 칸 없는 세이브는 칸 없음
   ㉦ 안 지움 — 그루를 팔아(pots 비움) 다시 찍어도 찍힌 것 그대로 · 날 안 바뀜
   ㉧ 첫 판 실제 판(createFirstPlayState · 하네스 손) — 심고 · 물 · 거둠 → «첫 거둠» 그날 · 거둠 30번 «거둠 서른 번»
   빨강 먼저: 작업 전 판에는 src/game/records.js 가 없다 — 모듈을 못 읽어 빨강 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const results = [];
const check = async (name, fn) => { try { await fn(); results.push(['OK  ', name]); } catch (e) { results.push(['FAIL', name, (e && e.message || String(e)).split('\n')[0].slice(0, 300)]); } };
let R = null, D = null, SV = null, ST = null, H = null;
await check('모듈 읽기 — src/game/records.js · diary.js · save.js · state.js', async () => {
  R = await import('../src/game/records.js');
  D = await import('../src/game/diary.js');
  SV = await import('../src/game/save.js');
  ST = await import('../src/game/state.js');
  H = await import('./lib/byeot_harness.mjs');
});
if (!R) { for (const [st, name, msg] of results) console.log(`${st}  ${name}${msg ? '\n      → ' + msg : ''}`); console.log('\ntest_records: 빨강 1 (모듈 없음)'); process.exit(1); }

const St = (o = {}) => ({
  day: 40, sim: { seed: 7 },
  tutorial: { enabled: true, movedOut: false, homeOwned: false, learned: {}, bjEvents: null, ...(o.tutorial || {}) },
  story: { ...(o.story || {}) }, pots: o.pots || [], cuttings: o.cuttings || [],
  shop: { seq: 0, earnedBy: { ...(o.earnedBy || {}) }, ...(o.shop || {}) },
  firstPlay: { beansprout: { pots: o.bean || [] }, crops: o.crops || [] },
  ...(o.extra || {})
});
const fresh = () => ST.newState({ room: 'banjiha', mode: 'novice', firstPlay: true, firstPlayRules: H.RULES, tutorialRules: H.TUT_RULES });

await check('㉠ 글 — 열여섯 · plan 표 «화면 이름» 그대로 · 차례 · first:double 0 · 아래 줄', () => {
  const md = fs.readFileSync(path.join(ROOT, 'docs/handoff/plan-ui-fun-20261103.md'), 'utf8').split(/\r?\n/);
  const j0 = md.findIndex(l => l.startsWith('#### 업적 열쇠 (첫 묶음'));
  assert.ok(j0 > 0, 'plan-ui-fun 에 «#### 업적 열쇠 (첫 묶음» 이 없음');
  const rows = [];
  for (let i = j0 + 1; i < md.length && !md[i].startsWith('#### '); i++) {
    const c = md[i].split('|').map(x => x.trim()); if (!/^`[a-z_]+:[a-z_:0-9]+`$/.test(c[1] || '')) continue;
    if (/첫 묶음에서 뺌/.test(c[3] || '')) continue;
    rows.push({ k: c[1].replace(/`/g, ''), name: c[2] });
  }
  assert.equal(rows.length, 16, '표 줄 ' + rows.length);
  assert.deepEqual([...R.RECORD_KEYS], rows.map(r => r.k), '열쇠 · 차례');
  for (const r of rows) assert.equal(R.recordNameOf(r.k), r.name, r.k);
  assert.ok(!R.RECORD_KEYS.includes('first:double'), 'first:double 뺌');
  for (const k of R.RECORD_KEYS) {
    const sub = R.recordSubOf(k);
    assert.ok(sub && !/[{}]/.test(sub), `${k} 아래 줄 «${sub}»`);
    if (!['first:varie', 'first:halfmoon', 'first:fullmoon', 'first:nick'].includes(k)) assert.equal(sub, D.DIARY_KO[k], `${k} 아래 줄 = F2 일기 글`);
    assert.ok(R.recordNameOf(k).length <= 7, `${k} 이름 길이`);   /* 배너 제목 «🏅 거둠 서른 번» 이 가장 김(plan 상자 201px 한 줄) */
    assert.ok(sub.length <= 18, `${k} 아래 줄 길이 ${sub.length}`);
    assert.ok(!/고아|엄마|집에 전화/.test(sub), '고아 캐논');
  }
  assert.equal(R.recordSubOf('first:varie'), '처음으로 무늬 잎을 봤다.');
  assert.equal(R.recordSubOf('first:halfmoon'), '처음으로 하프문 잎이 나왔다.');
  assert.equal(R.recordSubOf('first:fullmoon'), '처음으로 풀문 잎이 나왔다.');
  assert.equal(R.recordSubOf('first:nick'), '처음으로 식물에 이름을 붙였다.');
});

await check('㉡ 새 판 — Day 0 빈 칸 · 주문한 날 «첫 주문» · 한 번만 · 배너 차례 하나', () => {
  const S = fresh(); S.day = 0;
  R.recordsEnsure(S);
  assert.deepEqual(S.records, {}, JSON.stringify(S.records));
  assert.deepEqual(R.recordsTick(S), [], '아무것도 안 함');
  S.day = 2; S.shop.seq = 1;
  assert.deepEqual(R.recordsTick(S), ['first:order']);
  assert.equal(S.records['first:order'], 2);
  S.day = 3; S.shop.seq = 2;
  assert.deepEqual(R.recordsTick(S), [], '두 번째 주문은 안 찍힘');
  assert.equal(S.records['first:order'], 2, '날 안 바뀜');
  assert.deepEqual(S.recordsWork.q, ['first:order']);
  assert.equal(R.recordsCountOf(S), 1);
});

await check('㉢ 배너 — 하루 하나 · 둘째는 다음 날 · 막은 날은 다음 날 · 글', () => {
  const S = fresh(); S.day = 0; R.recordsEnsure(S);
  S.day = 5; S.shop.seq = 1; S.firstPlay.beansprout.pots[0].harvestCount = 1;
  const got = R.recordsTick(S);
  assert.deepEqual(got, ['first:order', 'first:harvest'], JSON.stringify(got));
  const b1 = R.recordsBannerTake(S);
  assert.deepEqual(b1, { key: 'first:order', title: '🏅 첫 주문', sub: '처음으로 상점에 주문했다.' });
  assert.equal(R.recordsBannerTake(S), null, '같은 날 둘째 0');
  S.day = 6; R.recordsBlockToday(S);
  assert.equal(R.recordsBannerTake(S), null, '막은 날 0');
  S.day = 7;
  const b2 = R.recordsBannerTake(S);
  assert.equal(b2 && b2.key, 'first:harvest'); assert.equal(b2.title, '🏅 첫 거둠'); assert.equal(b2.sub, '처음으로 콩나물을 거뒀다.');
  assert.equal(S.records['first:harvest'], 5, '찍힌 날은 일이 난 날(배너가 밀려도)');
  assert.equal(R.recordsBannerTake(S), null, '차례 빔');
});

await check('㉣ 옛 세이브 — 지금 참인 것만 채움 · 이사 · 내 집 · 품종은 그 날 · 나머지 날 모름 · 배너 0', () => {
  const S = St({ bean: [{ id: 's1', harvestCount: 31 }], tutorial: { movedOut: true, learned: { spear: true } },
    story: { movedInOnDay: 25, ending: { doneOnDay: 300 } }, earnedBy: { pot: 9000 }, shop: { seq: 4 },
    cuttings: [{ id: 'c1', status: 'rooted', rootedOnDay: 31 }],
    extra: { day: 320, jobBreed: { varieties: [{ slot: 'a', day: 310, name: '하늘' }] }, jobCare: { saved: 0 }, jobShop: { done: 2 } } });
  S.firstPlay.monstera = { arrived: true };
  S.pots = [{ id: 'pot_01', nick: '콩이', leafGrades: { 3: 'halfmoon', 4: 'sanban', 5: 'fullmoon' }, leafGradesSeen: { 3: true, 4: true } }];
  R.recordsEnsure(S);
  const want = { 'first:order': 'unknown', 'first:harvest': 'unknown', 'first:monstera': 'unknown', 'first:nick': 'unknown', 'first:spear': 'unknown',
    'first:varie': 'unknown', 'first:halfmoon': 'unknown', 'first:root': 'unknown', 'first:sale': 'unknown', 'move:oneroom': 25, 'home:buy': 300,
    'first:delivery': 'unknown', 'first:breed_name': 310, 'count:harvest30': 'unknown' };
  assert.deepEqual(S.records, want, JSON.stringify(S.records));
  assert.ok(!('first:fullmoon' in S.records), '안 드러난 풀문은 안 찍힘(등급만 정해짐)');
  assert.ok(!('first:care_return' in S.records), '돌려준 적 없음');
  assert.deepEqual(S.recordsWork.q, [], '옛 세이브 채움은 배너 0');
  assert.deepEqual(R.recordsTick(S), [], '채운 뒤 새로 찍힐 것 0');
  const rows = R.recordsRowsOf(S);
  assert.equal(rows.find(r => r.key === 'move:oneroom').day, 25);
  assert.ok(rows.find(r => r.key === 'first:order').unknown);
  assert.equal(rows.find(r => r.key === 'first:fullmoon').name, '?', '안 찍힌 줄은 이름 안 보임');
  /* 새 판(Day 0 · 아무것도 없음)은 채움 0 */
  const N = fresh(); N.day = 0; R.recordsEnsure(N); assert.deepEqual(N.records, {});
});

await check('㉤ 무늬 셋 — 등급만으론 0 · 그날 드러난 쪽지로 찍힘 · 하프문이면 둘 · 어제 쪽지 안 셈', () => {
  const S = fresh(); S.day = 0; R.recordsEnsure(S); D.diaryEnsure(S);
  S.pots = [{ id: 'pot_01', leafGrades: { 3: 'halfmoon' } }];
  S.day = 12; D.diaryCloseDay(S, {}); S.day = 13;
  assert.deepEqual(R.recordsTick(S), [], '등급만 정해짐');
  D.diaryNoteLeaf(S, 'leaf:open', S.pots[0], 3, 'halfmoon', true);
  assert.equal(S.diaryWork.wip.d, 13, '그날 쪽지');
  assert.deepEqual(R.recordsTick(S), ['first:varie', 'first:halfmoon']);
  assert.equal(S.records['first:halfmoon'], 13);
  /* 산반 쪽지가 어제 것이면 안 셈 */
  const T = fresh(); T.day = 0; R.recordsEnsure(T); D.diaryEnsure(T);
  T.day = 20; D.diaryCloseDay(T, {}); T.day = 21;
  D.diaryNoteLeaf(T, 'leaf:shown', { id: 'p' }, 2, 'sanban', false);
  T.day = 22;   /* wip 는 21 그대로 — 화면이 하루를 닫기 전에 부르면 21 로 찍힌다(이 판은 안 부름) */
  assert.deepEqual(R.recordsTick(T), [], '어제 쪽지');
  /* 민무늬 쪽지는 diaryNoteLeaf 가 안 적는다 */
  const U = fresh(); U.day = 0; R.recordsEnsure(U); D.diaryEnsure(U); U.day = 1; D.diaryCloseDay(U, {}); U.day = 2;
  D.diaryNoteLeaf(U, 'leaf:open', { id: 'p' }, 2, 'plain', false);
  assert.deepEqual(R.recordsTick(U), []);
});

await check('㉥ 세이브 왕복 — records(날 · unknown) · recordsWork 같음 · 모르는 열쇠 버림 · 칸 없으면 없음', () => {
  const S = fresh(); S.day = 0; R.recordsEnsure(S);
  S.day = 4; S.shop.seq = 1; R.recordsTick(S);
  S.records['first:sale'] = 'unknown';
  S.records['nope:key'] = 3; S.records['first:root'] = -2;
  R.recordsBlockToday(S);
  const S2 = SV.deserialize(SV.serialize(S), { firstPlayRules: H.RULES });
  assert.deepEqual(S2.records, { 'first:order': 4, 'first:sale': 'unknown' }, JSON.stringify(S2.records));
  assert.deepEqual(S2.recordsWork, { q: ['first:order'], shown: null, blk: 4 });
  const O = fresh(); O.day = 9; delete O.records; delete O.recordsWork;
  const O2 = SV.deserialize(SV.serialize(O), { firstPlayRules: H.RULES });
  assert.ok(O2.records == null && O2.recordsWork == null, '칸 없는 판은 칸 없음(열 때 recordsEnsure 가 채움)');
});

await check('㉦ 안 지움 — 그루를 팔아도 · 다시 찍어도 그대로', () => {
  const S = fresh(); S.day = 0; R.recordsEnsure(S);
  S.day = 8; S.pots = [{ id: 'pot_01', nick: '콩이' }];
  assert.deepEqual(R.recordsTick(S), ['first:nick']);
  S.pots = []; S.day = 9;
  assert.deepEqual(R.recordsTick(S), []);
  assert.equal(S.records['first:nick'], 8);
  assert.equal(R.recordsCountOf(S), 1);
});

await check('㉧ 첫 판 실제 판 — 심고 · 물 · 거둠 → 그날 «첫 거둠» · 서른 번', async () => {
  const FP = await import('../src/game/first_play.js');
  const S = fresh(); S.day = 0; R.recordsEnsure(S);
  const b = S.firstPlay.beansprout;
  assert.ok(b && Array.isArray(b.pots) && b.pots.length >= 1, '첫 시루');
  b.pots[0].harvestCount = 1; S.day = 5;
  assert.ok(R.recordsTick(S).includes('first:harvest'));
  assert.equal(S.records['first:harvest'], 5);
  b.pots[0].harvestCount = 30; S.day = 61;
  assert.deepEqual(R.recordsTick(S), ['count:harvest30']);
  assert.equal(S.records['count:harvest30'], 61);
  void FP;
});

await check('㉨ 12-26 y17 — 손의 알림에 붙은 업적은 줄에서 빠지고 «하루 하나»는 안 쓴다 · 이틀 늦은 소식만 날을 붙인다', () => {
  const S = fresh(); S.day = 5; S.shop.seq = 0; R.recordsEnsure(S); S.records = {}; S.recordsWork = { q: ['first:harvest', 'first:order'], shown: null, blk: 5 };
  S.records['first:harvest'] = 5; S.records['first:order'] = 5;
  assert.equal(R.recordsLineTake(S, 'first:harvest'), '🏅 첫 거둠'); assert.equal(R.recordsLineTake(S, 'first:harvest'), null);
  assert.deepEqual(S.recordsWork, { q: ['first:order'], shown: null, blk: 5 });
  const at = (d, o) => { S.recordsWork = { q: ['first:order'], shown: null, blk: null }; S.day = d; return R.recordsBannerTake(S, o).sub; };
  const base = R.recordSubOf('first:order');
  assert.equal(at(5, { dayWhenLate: true }), base); assert.equal(at(6, { dayWhenLate: true }), base);
  assert.equal(at(7, { dayWhenLate: true }), 'Day 5 · ' + base); assert.equal(at(9), base);
});

await check('㉩ 12-26 y17b — 글만 물으면 줄에 그대로 남는다 · 없는 것은 null', () => {
  const S = fresh(); S.day = 11; R.recordsEnsure(S); S.records = { 'first:monstera': 11 }; S.recordsWork = { q: ['first:monstera'], shown: null, blk: null };
  assert.equal(R.recordsLineOf(S, 'first:monstera'), '🏅 첫 몬스테라'); assert.equal(R.recordsLineOf(S, 'first:order'), null);
  assert.deepEqual(S.recordsWork.q, ['first:monstera']);
  assert.equal(R.recordsLineTake(S, 'first:monstera'), '🏅 첫 몬스테라'); assert.deepEqual(S.recordsWork.q, []);
});

let fail = 0;
for (const [st, name, msg] of results) { if (st === 'FAIL') fail++; console.log(`${st}  ${name}${msg ? '\n      → ' + msg : ''}`); }
console.log(fail ? `\ntest_records: 빨강 ${fail}` : '\ntest_records: 다 통과');
process.exit(fail ? 1 : 0);
