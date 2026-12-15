/* tools/test_diary.mjs — F2 자취 일기(src/game/diary.js · core 12-15 · plan-ui-fun §F2 «F2 글 표») · node 만
   ㉠ 글 표 — DIARY_KO 가 plan «F2 글 표» 글자 그대로(열쇠 · 글 · 차례 · 무리) — plan 문서를 읽어 대조한다
   ㉡ 하루 닫기 — 날마다 한 줄 · 같은 날 두 번 안 적음 · 반지하 빈 날은 짝 · 홀(quiet:a · b)
   ㉢ 고르는 차례 — 무리 1 > 2 > 3 > 4 … > 9 · 같은 무리는 표의 위 줄 · 같은 열쇠 둘이면 먼저 난 것(거둠 · 잎)
   ㉣ 참인 조건 — 단추 둘 카드를 안 고른 날 ev 줄 0 · 고른 단추대로 · 단추 하나는 뜬 날 · 뒷일 배너(김치) · 반찬가게
   ㉤ 처음은 한 번 — first:harvest 다음 거둠은 harvest:* · 첫 판매는 sale:* 를 이긴다 · 진 날도 «처음»은 지나감
   ㉥ 날씨 — 반지하 날씨 줄 0(skyOf 를 줘도) · 원룸은 skyFor 날씨 · 하루 중간에 연 판(part)은 날씨 · 빈 날 줄 0
   ㉦ 세이브 왕복 — serialize · deserialize 뒤 S.diary · S.diaryWork 같음
   ㉧ 옛 세이브 — 일기 칸 없는 세이브는 빈 일기 · «처음»을 지금 상태로 미리 채움(거짓 «처음» 0) · 그날은 part
   ㉨ 조사 · 값 — {종}{을/를} · {작물}{을/를} · 값이 비면 글이 안 선다 · 잎 첫 꼴 덧
   ㉩ 단계 · 생일 — 밤사이 단계가 바뀐 그루만(처음 본 그루는 적기만) · 이름 붙인 그루 생일 · 백일(이름 없는 그루 0)
   빨강 먼저: 작업 전 판(465d9d63)에는 src/game/diary.js 가 없다 — 모듈을 못 읽어 모두 빨강 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const results = [];
const check = async (name, fn) => { try { await fn(); results.push(['OK  ', name]); } catch (e) { results.push(['FAIL', name, (e && e.message || String(e)).split('\n')[0].slice(0, 300)]); } };
let D = null, SV = null, ST = null, H = null;
await check('모듈 읽기 — src/game/diary.js · save.js · state.js', async () => {
  D = await import('../src/game/diary.js');
  SV = await import('../src/game/save.js');
  ST = await import('../src/game/state.js');
  H = await import('./lib/byeot_harness.mjs');
});
if (!D) { for (const [st, name, msg] of results) console.log(`${st}  ${name}${msg ? '\n      → ' + msg : ''}`); console.log('\ntest_diary: 빨강 1 (모듈 없음)'); process.exit(1); }

/* ── 작은 판 ── */
const St = (o = {}) => ({
  day: 40, sim: { seed: 7 },
  tutorial: { enabled: true, movedOut: false, homeOwned: false, learned: {}, bjEvents: null, ...(o.tutorial || {}) },
  story: { ...(o.story || {}) }, pots: o.pots || [], cuttings: o.cuttings || [],
  shop: { earnedBy: { ...(o.earnedBy || {}) } },
  firstPlay: { beansprout: { pots: o.bean || [] }, crops: o.crops || [] },
  ...(o.extra || {})
});
/* 그날 칸을 «하루 앞머리»로 세운다(part 0) */
const openDay = S => { const W = D.diaryEnsure(S); W.wip.part = 0; W.wip.snap = D.diarySnapOf(S); W.wip.notes = []; return W; };
const keysOf = S => S.diary.map(e => e.k);
const cand = (S, opt) => D.diaryCandidatesOf(S, S.diaryWork.wip, { ...S.diaryWork.once }, opt).map(c => c.k);
const bj = (o = {}) => ({ open: 1, next: null, last: null, streak: 0, seen: {}, choice: {}, card: null, cat: { due: null }, kids: { due: null }, pending: [], ...o });

/* ㉠ 글 표 */
await check('㉠ 글 표 — DIARY_KO = plan «F2 글 표» 글자 그대로 · 차례 · 무리', () => {
  const md = fs.readFileSync(path.join(ROOT, 'docs/handoff/plan-ui-fun-20261103.md'), 'utf8').split(/\r?\n/);
  const i0 = md.findIndex(l => l.startsWith('#### F2 글 표')); assert.ok(i0 > 0, 'plan 에 «#### F2 글 표»가 없음');
  const rows = [];
  for (let i = i0 + 1; i < md.length && !md[i].startsWith('- 참인 조건'); i++) {
    const l = md[i]; if (!l.startsWith('| ') || /^\|\s*차례/.test(l) || /^\|---/.test(l)) continue;
    const c = l.split('|').map(s => s.trim());
    const grp = Number(c[1]), raw = [...c[2].matchAll(/`([^`]+)`/g)].map(m => m[1]);
    if (!raw.length || raw.some(k => k.includes('*'))) continue;   /* (덧) leaf:* 첫 꼴 — 아래 따로 */
    let pre = ''; const keys = raw.map(k => { if (k.includes(':')) { pre = k.slice(0, k.indexOf(':') + 1); return k === 'harvest:{작물}' ? 'harvest' : k; } return pre + k; });
    const texts = c[4].split(' · ').map(s => s.trim());
    keys.forEach((k, j) => rows.push({ grp, k, t: texts.length === 1 ? texts[0] : texts[j] }));
  }
  assert.ok(rows.length >= 50, `표 줄이 너무 적음 ${rows.length}`);
  const bad = rows.filter(r => D.DIARY_KO[r.k] !== r.t).map(r => `${r.k}: 표 «${r.t}» · 코드 «${D.DIARY_KO[r.k]}»`);
  assert.deepEqual(bad, [], bad.join(' / '));
  const extra = Object.keys(D.DIARY_KO).filter(k => !rows.some(r => r.k === k));
  assert.deepEqual(extra, [], '표에 없는 열쇠 ' + extra.join(','));
  assert.deepEqual([...D.DIARY_ORDER], rows.map(r => r.k), '차례(표 위 → 아래)');
  const gbad = rows.filter(r => D.diaryGroupOf(r.k) !== r.grp).map(r => `${r.k} 표 ${r.grp} 코드 ${D.diaryGroupOf(r.k)}`);
  assert.deepEqual(gbad, [], gbad.join(' / '));
  const add = md.slice(i0).find(l => l.includes('`leaf:*` 의 첫 꼴')) || '';
  assert.ok(add.includes(`«${D.DIARY_FIRST_SEEN}»`), `덧 글 «${D.DIARY_FIRST_SEEN}» 가 표 줄에 없음: ${add.slice(0, 120)}`);
  const fam = Object.values(D.DIARY_KO).filter(t => /엄마|아빠|부모|가족|집에 전화/.test(t));
  assert.deepEqual(fam, [], '가족 낱말(고아 캐논)');
});

/* ㉡ 하루 닫기 */
await check('㉡ 하루 닫기 — 날마다 한 줄 · 같은 날 두 번 안 적음 · 반지하 빈 날 짝 a · 홀 b', () => {
  const S = St(); openDay(S);
  const l40 = D.diaryCloseDay(S, {}); assert.equal(l40 && l40.k, 'quiet:a', JSON.stringify(l40));
  assert.equal(S.diaryWork.wip.d, 41, '다음 날 칸');
  S.day = 41; assert.equal((D.diaryCloseDay(S, {}) || {}).k, 'quiet:b');
  S.day = 42; S.diaryWork.wip.d = 41;   /* 되감긴 판 — 41 을 다시 닫으려 함 */
  S.day = 41; const again = D.diaryCloseDay(S, {}); assert.equal(again, null, '같은 날 두 번');
  assert.deepEqual(S.diary.map(e => [e.d, e.k]), [[40, 'quiet:a'], [41, 'quiet:b']]);
});

/* ㉢ 고르는 차례 */
await check('㉢ 고르는 차례 — 이사 > 사건 > 잎 > 첫 기록 > … > 거둠 > 날씨 · 같은 무리는 표 위 줄 · 같은 열쇠는 먼저 난 것', () => {
  const S = St({ tutorial: { bjEvents: bj() } }); openDay(S);
  D.diaryNote(S, 'harvest:musun', { c: '무순' }); D.diaryNote(S, 'harvest:beansprout', { c: '콩나물' });
  D.diaryNote(S, 'leaf:open', { g: '몬스테라', n: 4, r: '산반', x: 'sanban' }); D.diaryNote(S, 'leaf:shown', { g: '몬스테라 2', n: 3, r: '하프문', x: 'halfmoon' });
  S.tutorial.bjEvents.seen.cat1 = 40; S.tutorial.bjEvents.choice.cat1 = 0;
  assert.equal(D.diaryPick(D.diaryCandidatesOf(S, S.diaryWork.wip, {}, {})).k, 'ev:cat1:a', '사건(2) > 잎(3)');
  delete S.tutorial.bjEvents.seen.cat1;
  const c2 = D.diaryCandidatesOf(S, S.diaryWork.wip, {}, {});
  assert.equal(D.diaryPick(c2).k, 'leaf:open', '잎 펼침이 표 위 줄(leaf:open > leaf:shown)');
  S.diaryWork.wip.notes = S.diaryWork.wip.notes.filter(n => !n.k.startsWith('leaf:'));
  const c3 = D.diaryCandidatesOf(S, S.diaryWork.wip, { 'first:harvest': -1 }, {});
  assert.equal(D.diaryPick(c3).k, 'harvest:musun', '먼저 거둔 것(무순)');
  S.tutorial.movedOut = true; S.story.movedInOnDay = 40; assert.equal(D.diaryPick(D.diaryCandidatesOf(S, S.diaryWork.wip, { 'first:harvest': -1 }, {})).k, 'move:oneroom', '이사(1) — 원룸에 온 날 story.movedInOnDay');
});

/* ㉣ 참인 조건 */
await check('㉣ 참인 조건 — 안 고른 단추 둘 카드 0 · 고른 단추 · 단추 하나 · 김치 · 반찬가게', () => {
  const S = St({ tutorial: { bjEvents: bj({ pending: [{ key: 'kimchi', day: 40, won: 2500 }] }) } }); openDay(S);
  const B = S.tutorial.bjEvents;
  B.seen.parcel = 40;   /* 떴는데 안 고름 */
  B.pending = [];       /* 김치가 오늘 아침 치러짐 */
  let k = cand(S, {}); assert.ok(!k.some(x => x.startsWith('ev:parcel')), '안 고른 택배 ' + k); assert.ok(k.includes('ev:kimchi'), '김치 ' + k);
  B.choice.parcel = 1; k = cand(S, {}); assert.ok(k.includes('ev:parcel:b'), '고른 둘째 단추 ' + k);
  B.seen.cat3 = 40; k = cand(S, {}); assert.ok(k.includes('ev:cat3'), '단추 하나 ' + k);
  B.seen.grandma = 39; k = cand(S, {}); assert.ok(!k.includes('ev:grandma'), '어제 뜬 카드 ' + k);
  S.tutorial.neighborOrderDay = 40; k = cand(S, {}); assert.ok(k.includes('ev:neighbor_order'), '반찬가게 ' + k);
  /* 김치가 아직 내일이면 안 섬 */
  const S2 = St({ tutorial: { bjEvents: bj({ pending: [{ key: 'kimchi', day: 41, won: 2500 }] }) } }); openDay(S2);
  assert.ok(!cand(S2, {}).includes('ev:kimchi'), '아직 안 온 김치');
});

/* ㉤ 처음은 한 번 */
await check('㉤ 처음은 한 번 — 첫 거둠 뒤엔 harvest:* · 첫 판매 > sale:* · 진 날도 «처음»은 지나감', () => {
  const pot = { id: 's1', harvestCount: 0 };
  const S = St({ bean: [pot] }); openDay(S);
  pot.harvestCount = 1; D.diaryNote(S, 'harvest:beansprout', { c: '콩나물' });
  assert.equal(D.diaryCloseDay(S, {}).k, 'first:harvest');
  S.day = 41; pot.harvestCount = 2; D.diaryNote(S, 'harvest:beansprout', { c: '콩나물' });
  const l41 = D.diaryCloseDay(S, {}); assert.equal(l41.k, 'harvest:beansprout'); assert.equal(D.diaryTextOf(l41), '콩나물을 거뒀다.');
  S.day = 42; S.shop.earnedBy.pot = 90000;
  assert.equal(D.diaryCloseDay(S, {}).k, 'first:sale', '첫 판매(4) > sale:pot(7)');
  S.day = 43; S.shop.earnedBy.pot = 150000;
  assert.equal(D.diaryCloseDay(S, {}).k, 'sale:pot');
  /* 진 날 — 이사 날 첫 뿌리 → 다음 뿌리 날엔 first:root 안 섬 */
  S.day = 44; S.tutorial.movedOut = true; S.story.movedInOnDay = 44; S.cuttings = [{ id: 'c1', status: 'rooted', rootedOnDay: 44 }];
  assert.equal(D.diaryCloseDay(S, {}).k, 'move:oneroom');
  assert.equal(S.diaryWork.once['first:root'], 44, '진 날도 «처음» 지나감');
  S.day = 45; S.cuttings.push({ id: 'c2', status: 'rooted', rootedOnDay: 45 });
  assert.ok(!cand(S, {}).includes('first:root'), '두 번째 뿌리');
});

/* ㉥ 날씨 */
await check('㉥ 날씨 — 반지하 0 · 원룸 skyFor 날씨 · 하루 중간에 연 판은 날씨 · 빈 날 줄 0', () => {
  const sky = { skyOf: () => ({ season: 'winter', weather: 'rain' }) };
  const S = St(); openDay(S);
  assert.ok(!cand(S, sky).some(k => k.startsWith('sky:')), '반지하 날씨 줄');
  S.tutorial.movedOut = true; S.diaryWork.wip.snap.mo = true;
  assert.equal(D.diaryPick(D.diaryCandidatesOf(S, S.diaryWork.wip, {}, sky)).k, 'sky:rain');
  assert.equal(D.diaryTextOf({ k: 'sky:rain' }), '비가 왔다.');
  S.diaryWork.wip.part = 1;
  assert.equal(D.diaryPick(D.diaryCandidatesOf(S, S.diaryWork.wip, {}, sky)), null, 'part 날 날씨');
  const S2 = St(); D.diaryEnsure(S2); assert.equal(S2.diaryWork.wip.part, 1, 'Day 40 에 처음 세운 칸은 part');
  assert.equal(D.diaryCloseDay(S2, {}), null, 'part 반지하 빈 날 줄 0');
  const S3 = St(); S3.day = 0; D.diaryEnsure(S3); assert.equal(S3.diaryWork.wip.part, 0, 'Day 0 새 판은 part 아님');
});

/* ㉪ plan 0d9e6176 — 엔딩 날 1 무리 다 적기 · 진로 끝 = 문턱 날 · 새 종 판매도 첫 판매 · 글 고침 둘 */
await check('㉪ 엔딩 날 셋 차례대로 · career_end 문턱 날 · 새 종 판매 = 첫 판매 · 고친 글 둘', () => {
  const S = St({ story: { ending: { doneOnDay: 40 }, homeOnDay: 40, job: { id: 'shop', since: 40 } } }); openDay(S);
  S.shop.earnedBy.pot = 1000;   /* 같은 날 첫 판매(4)도 있어도 1 무리만 */
  const l = D.diaryCloseDay(S, {});
  assert.equal(l && l.k, 'home:buy', '돌려준 첫 줄');
  assert.deepEqual(S.diary.map(e => [e.d, e.k]), [[40, 'home:buy'], [40, 'move:home'], [40, 'career:shop']], '셋 차례대로');
  assert.equal(S.diary.map(e => D.diaryTextOf(e)).join(' '), '집을 계약했다. 내 집으로 이사했다. 가게를 열었다.');
  assert.deepEqual(D.diaryPagesOf(S.diary).map(p => p.rows.length), [3], '한 쪽에 셋');
  S.day = 41; S.tutorial.homeOwned = true; assert.equal(D.diaryCloseDay(S, {}), null, '다음 날 1 무리 0 · 내 집 빈 날(skyOf 없으면 날씨 줄도 0)');
  /* 진로 끝 — milestones 문턱 날(endedOn 은 이튿날이라 안 씀) */
  const S2 = St({ story: { jobs: { shop: { endedOn: 41 } } }, extra: { jobShop: { milestones: { 10: 30, 30: 40 } }, jobCare: { milestones: { 30: 39 } }, jobBreed: { milestones: { 3: 40 } } } }); openDay(S2);
  const k2 = cand(S2, {});
  assert.ok(k2.includes('career_end:shop') && k2.includes('career_end:breed') && !k2.includes('career_end:care'), '문턱 날 ' + k2);
  S2.day = 41; S2.diaryWork.wip.d = 41; assert.ok(!cand(S2, {}).some(x => x.startsWith('career_end')), 'endedOn 날은 안 섬');
  /* 새 종을 먼저 판 판 — 첫 판매는 그날 · 뒤 삽수 판매 날 «처음으로» 0 */
  const S3 = St(); openDay(S3);
  S3.shop.earnedBy.species = 30000; assert.equal(D.diaryCloseDay(S3, {}).k, 'first:sale', '새 종 판매 = 첫 판매');
  S3.day = 41; S3.shop.earnedBy.cutting = 9000; assert.equal(D.diaryCloseDay(S3, {}).k, 'sale:cutting', '뒤 삽수 판매');
  const S4 = St({ earnedBy: { species: 30000 } }); D.diaryEnsure(S4); assert.equal(S4.diaryWork.once['first:sale'], -1, '옛 세이브 새 종 판 돈 → 지나감');
  assert.equal(D.diaryTextOf({ k: 'ev:parcel:b' }), '윗집 택배가 잘못 와서 문에 쪽지를 붙였다.');
  assert.equal(D.diaryTextOf({ k: 'ev:neighbor_order' }), '아랫길 반찬가게 사장님이 우리 채소를 사 가셨다.');
});

/* ㉦ 세이브 왕복 · ㉧ 옛 세이브 */
const fresh = () => ST.newState({ room: 'banjiha', mode: 'novice', firstPlay: true, firstPlayRules: H.RULES, tutorialRules: H.TUT_RULES });
await check('㉦ 세이브 왕복 — serialize · deserialize 뒤 일기 · 그날 칸 같음', () => {
  const S = fresh(); S.day = 0; D.diaryEnsure(S); D.diaryCloseDay(S, {}); S.day = 1; D.diaryCloseDay(S, {}); S.day = 2;
  D.diaryNote(S, 'leaf:open', { g: '콩이', n: 2, r: '산반', f: 1, x: 'sanban' });
  S.diary.push({ d: 5, k: 'nope:key' });   /* 모르는 열쇠는 버린다 */
  const raw = SV.serialize(S);
  const S2 = SV.deserialize(raw, { firstPlayRules: H.RULES });
  assert.deepEqual(S2.diary, [{ d: 0, k: 'quiet:a' }, { d: 1, k: 'quiet:b' }], JSON.stringify(S2.diary));
  assert.equal(S2.diaryWork.wip.d, 2); assert.equal(S2.diaryWork.wip.part, 0);
  assert.deepEqual(S2.diaryWork.wip.notes, [{ k: 'leaf:open', a: { g: '콩이', n: 2, r: '산반', f: 1, x: 'sanban' } }]);
  assert.deepEqual(S2.diaryWork.wip.snap, S.diaryWork.wip.snap);
  const j = o => JSON.stringify(o).replace(/"savedAt":"[^"]*"/, '');
  const raw2 = SV.serialize(S2);
  assert.equal(j(raw2.state.diary), j(raw.state.diary).replace(/,\{"d":5,"k":"nope:key"\}/, ''), '두 번째 왕복 — 일기 같은 글');
  assert.equal(j(raw2.state.diaryWork), j(raw.state.diaryWork), '두 번째 왕복 — 그날 칸 같은 글');
});
await check('㉧ 옛 세이브 — 일기 칸 없음 → 빈 일기 · «처음» 미리 채움 · 그날 part', () => {
  const S = fresh(); S.day = 37;
  const bp = S.firstPlay && S.firstPlay.beansprout && S.firstPlay.beansprout.pots && S.firstPlay.beansprout.pots[0];
  assert.ok(bp, '콩나물 시루 칸'); bp.harvestCount = 3;
  S.tutorial.learned = { ...(S.tutorial.learned || {}), spear: true };
  const env = JSON.parse(JSON.stringify(SV.serialize(S))); delete env.state.diary; delete env.state.diaryWork;
  const S2 = SV.deserialize(JSON.stringify(env), { firstPlayRules: H.RULES });
  assert.equal(S2.diary, undefined, '풀 때 칸을 안 세움'); assert.equal(S2.diaryWork, undefined);
  const W = D.diaryEnsure(S2);
  assert.deepEqual(S2.diary, [], '빈 일기');
  assert.equal(W.wip.part, 1, '그날은 part');
  assert.equal(W.once['first:harvest'], -1); assert.equal(W.once['first:spear'], -1);
  bp.harvestCount = 4;   /* (S 가 아니라 S2 의 시루를 늘려야) */
  S2.firstPlay.beansprout.pots[0].harvestCount = 4;
  const k = cand(S2, {}); assert.ok(!k.includes('first:harvest'), '거짓 첫 거둠 ' + k);
  assert.equal(D.diaryCloseDay(S2, {}).k, 'harvest:beansprout');
  const keep = process.env.OLD_SAVE || 'C:/Users/pc/byeot-core-keep/u2e/moved_8aa170ce.json';
  if (fs.existsSync(keep)) {
    const S3 = SV.deserialize(fs.readFileSync(keep, 'utf8'), { firstPlayRules: H.RULES, allowMissingGrowth: true });   /* 형태는 안 봄 — 일기 칸 · «처음»만 */
    assert.equal(S3.diary, undefined, '옛 판(keep) 일기 칸');
    const W3 = D.diaryEnsure(S3); assert.deepEqual(S3.diary, []); assert.equal(W3.wip.part, 1);
    assert.equal(W3.once['first:harvest'], -1, 'keep 판 거둔 적 있음');
  }
});

/* ㉨ 조사 · 값 */
await check('㉨ 조사 · 값 — {종}{을/를} · {작물}{을/를} · 빈 값이면 글 없음 · 잎 첫 꼴 덧', () => {
  const t = (k, a) => D.diaryTextOf({ d: 1, k, a });
  assert.equal(t('species:arrive', { s: '핑크프린세스' }), '핑크프린세스를 들였다.');
  assert.equal(t('species:arrive', { s: '칼라테아' }), '칼라테아를 들였다.');
  assert.equal(t('harvest:musun', { c: '무순' }), '무순을 거뒀다.');
  assert.equal(t('leaf:open', { g: '콩이', n: 3, r: '하프문', f: 1 }), '콩이 3번째 잎을 펼쳐 봤다. 하프문이다. 처음 보는 무늬다.');
  assert.equal(t('leaf:shown', { g: '몬스테라', n: 2, r: '산반' }), '몬스테라 2번째 잎의 무늬가 드러났다. 산반이다.');
  assert.equal(t('leaf:shown', { n: 2, r: '산반' }), '', '그루 이름 없으면 글 없음');
  assert.equal(t('phase:axis_rising', { g: '몬스테라 2' }), '몬스테라 2에 새 줄기가 올라오기 시작했다.');
  assert.equal(t('bday:cut', { i: '콩이', n: 1 }), '오늘은 콩이 생일이다. 자른 지 1년.');
  assert.equal(t('harvest', { c: '콩나물' }), '', '열쇠 harvest(작물 없음)는 안 받음');
  /* 잎 드러남 손(게임 · 하네스 같은 함수) — 이름은 nick §potNameOf · 등급 글 · 첫 무늬 · 첫 하프문 */
  const S = St({ pots: [{ id: 'p1', nick: '콩이' }, { id: 'p2' }] }); openDay(S);
  D.diaryNoteLeaf(S, 'leaf:open', S.pots[1], 3, 'halfmoon', true);
  D.diaryNoteLeaf(S, 'leaf:shown', S.pots[0], 2, 'sanban', false);
  D.diaryNoteLeaf(S, 'leaf:shown', null, 4, 'sanban', false);
  assert.deepEqual(S.diaryWork.wip.notes.map(n => D.diaryTextOf(n)),
    ['몬스테라 2 3번째 잎을 펼쳐 봤다. 하프문이다. 처음 보는 무늬다.', '콩이 2번째 잎의 무늬가 드러났다. 산반이다.', '']);
  const k = D.diaryCandidatesOf(S, S.diaryWork.wip, {}, {}).map(c => c.k);
  assert.ok(!k.some(x => /^first:(varie|halfmoon|double)$/.test(x)), '걷은 줄 셋(plan 0d9e6176 B) ' + k);
  /* 무지 잎(plain · 등급 없음)은 안 적는다 — «무늬가 드러났다» 거짓(plan 0d9e6176 D) */
  const n0 = S.diaryWork.wip.notes.length;
  assert.equal(D.diaryNoteLeaf(S, 'leaf:shown', S.pots[0], 5, 'plain', false), null, '무지 잎');
  assert.equal(D.diaryNoteLeaf(S, 'leaf:open', S.pots[0], 6, null, false), null, '등급 없음');
  assert.equal(S.diaryWork.wip.notes.length, n0, '무지 · 등급 없음 적은 것 0');
});

/* ㉩ 단계 · 생일 */
await check('㉩ 단계 · 생일 — 바뀐 그루만 · 처음 본 그루는 적기만 · 이름 붙인 그루 생일 · 백일', () => {
  const p1 = { id: 'pot_01' }, p2 = { id: 'pot_02', nick: '콩이' };
  const S = St({ pots: [p1, p2] }); openDay(S);
  D.diaryTurn(S, { plants: [{ potId: 'pot_01', growthPhase: { phaseId: 'spear_furled' } }] });
  assert.equal(S.diaryWork.wip.notes.length, 0, '처음 본 그루');
  D.diaryTurn(S, { plants: [{ potId: 'pot_01', growthPhase: { phaseId: 'spear_opening' } }, { potId: 'pot_02', growthPhase: { phaseId: 'leaf_mature' } }] });
  assert.deepEqual(S.diaryWork.wip.notes.map(n => [n.k, n.a.g]), [['phase:spear_opening', '몬스테라 1']]);
  D.diaryTurn(S, { plants: [{ potId: 'pot_02', growthPhase: { phaseId: 'axis_rising' } }] });
  assert.equal(D.diaryTextOf(S.diaryWork.wip.notes[1]), '콩이에 새 줄기가 올라오기 시작했다.');
  p2.arrivedOnDay = 40 - 360; p1.arrivedOnDay = 40 - 720;
  let k = D.diaryCandidatesOf(S, S.diaryWork.wip, {}, {});
  assert.deepEqual(k.filter(c => c.k.startsWith('bday')), [{ k: 'bday:pot', a: { i: '콩이', n: 1 } }], '이름 없는 그루 생일 0');
  p2.arrivedOnDay = 40 - 100; S.cuttings = [{ id: 'c1', nick: '새싹', cutOnDay: 40 - 100, status: 'rooted' }];
  k = D.diaryCandidatesOf(S, S.diaryWork.wip, {}, {}).map(c => c.k);
  assert.ok(k.includes('day100:pot') && k.includes('day100:cut'), '백일 ' + k);
  assert.equal(D.diaryPick(D.diaryCandidatesOf(S, S.diaryWork.wip, {}, {})).k, 'day100:pot', '생일(5) > 단계(6)');
});

let fail = 0;
for (const [st, name, msg] of results) { if (st === 'FAIL') fail++; console.log(`${st}  ${name}${msg ? '\n      → ' + msg : ''}`); }
console.log(fail ? `\ntest_diary: 빨강 ${fail}` : '\ntest_diary: 다 통과');
process.exit(fail ? 1 : 0);
