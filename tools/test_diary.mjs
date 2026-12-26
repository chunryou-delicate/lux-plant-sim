/* tools/test_diary.mjs — F2 자취 일기(src/game/diary.js · core 12-15 · plan-ui-fun §F2 «F2 글 표») · node 만
   ㉠ 글 표 — DIARY_KO 가 plan «F2 글 표» 글자 그대로(열쇠 · 글 · 차례 · 무리) — plan 문서를 읽어 대조한다
   ㉡ 하루 닫기 — 날마다 한 줄 · 같은 날 두 번 안 적음 · 빈 날 줄은 돌려 쓰기(quiet:a → b · F2-b 짝홀 걷음)
   ㉢ 고르는 차례 — 무리 1 > 2 > 3 > 4 … > 9 · 같은 무리는 표의 위 줄 · 같은 열쇠 둘이면 먼저 난 것(거둠 · 잎)
   ㉣ 참인 조건 — 단추 둘 카드를 안 고른 날 ev 줄 0 · 고른 단추대로 · 단추 하나는 뜬 날 · 뒷일 배너(김치) · 반찬가게
   ㉤ 처음은 한 번 — first:harvest 다음 거둠은 harvest:* · 첫 판매는 sale:* 를 이긴다 · 진 날도 «처음»은 지나감
   ㉥ 날씨 — 반지하 날씨 줄 0(skyOf 를 줘도) · 원룸은 skyFor 날씨 · 하루 중간에 연 판(part)은 날씨 · 빈 날 줄 0
   ㉦ 세이브 왕복 — serialize · deserialize 뒤 S.diary · S.diaryWork 같음
   ㉧ 옛 세이브 — 일기 칸 없는 세이브는 빈 일기 · «처음»을 지금 상태로 미리 채움(거짓 «처음» 0) · 그날은 part
   ㉨ 조사 · 값 — {종}{을/를} · {작물}{을/를} · 값이 비면 글이 안 선다 · 잎 첫 꼴 덧
   ㉩ 단계 · 생일 — 밤사이 단계가 바뀐 그루만(처음 본 그루는 적기만) · 이름 붙인 그루 생일 · 백일(이름 없는 그루 0)
   ㉫ F2-b 되풀이 거름(plan 3eb34bed §1 · §7) — R 쉼 7일 · 다 쉼 → 가장 오래전 · 1 · 4 무리 다 적기 · R 은 4 무리에 짐 · 조용한 날은 R 만일 때 · 방 안 가림
   ㉬ F2-b 새 열쇠 넷 — first:crop · count:harvest · room:harvest(이사 전 0 · 옛 세이브 0) · best:harvest(옛 세이브 0 · n ≥ 3 · 최고보다 많을 때만) · 일기 칸 왕복
   ㉭ F2-c 삽수 줄 다섯 — first:repot · first:cut_leaf(4) · cutleaf:varie(3) · cut:root · cut:repot(6 · R) · 밤사이 새 날 · «또»는 처음 뒤만 · 옛 세이브 · F2-b 칸 · 가방 삽수 0
   빨강 먼저: 작업 전 판(465d9d63)에는 src/game/diary.js 가 없다 — 모듈을 못 읽어 모두 빨강 · ㉫ ㉬ 는 F2 판(67354916)에서 빨강 */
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
    keys.forEach((k, j) => rows.push({ grp, k, t: texts.length === 1 ? texts[0] : texts[j], ...(keys.length === 1 && texts.length > 1 ? { alt: texts.slice(1) } : {}) }));
  }
  assert.ok(rows.length >= 50, `표 줄이 너무 적음 ${rows.length}`);
  const bad = rows.filter(r => D.DIARY_KO[r.k] !== r.t).map(r => `${r.k}: 표 «${r.t}» · 코드 «${D.DIARY_KO[r.k]}»`);
  assert.deepEqual(bad, [], bad.join(' / '));
  /* ★ 12-23 — 한 열쇠 줄에 글이 여럿이면 첫 글이 DIARY_KO · 나머지가 DIARY_ALT(번호 차례) */
  const altBad = rows.filter(r => r.alt).filter(r => JSON.stringify(r.alt) !== JSON.stringify([...(D.DIARY_ALT[r.k] || [])])).map(r => `${r.k}: 표 ${r.alt.join(' · ')} / 코드 ${(D.DIARY_ALT[r.k] || []).join(' · ')}`);
  assert.deepEqual(altBad, [], altBad.join(' / '));
  assert.deepEqual(Object.keys(D.DIARY_ALT).filter(k => !rows.some(r => r.k === k && r.alt)), [], '표에 없는 다른 꼴');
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
await check('㉡ 하루 닫기 — 날마다 한 줄 · 같은 날 두 번 안 적음 · 반지하 빈 날 돌려 쓰기 a → b', () => {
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
  for (const [c, key, n] of [[0, 'ev:cat3:a', '볕이'], [1, 'ev:cat3:b', '식빵이']]) { B.choice.cat3 = c; k = cand(S, {}); assert.ok(k.includes(key) && !k.includes('ev:cat3') && D.DIARY_KO[key].includes(n), '고른 이름 ' + k); }   /* 12-26 y11 */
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
await check('㉪ 엔딩 날 셋 + 그날 «처음» 차례대로 · career_end 문턱 날 · 새 종 판매 = 첫 판매 · 고친 글 둘', () => {
  const S = St({ story: { ending: { doneOnDay: 40 }, homeOnDay: 40, job: { id: 'shop', since: 40 } } }); openDay(S);
  S.shop.earnedBy.pot = 1000;   /* 같은 날 첫 판매(4) — F2-b: 1 무리 다 + 4 무리 다(plan §2 ㉣ ㉯ · 예전엔 1 무리만이라 «처음»이 사라졌다) */
  const l = D.diaryCloseDay(S, {});
  assert.equal(l && l.k, 'home:buy', '돌려준 첫 줄');
  assert.deepEqual(S.diary.map(e => [e.d, e.k]), [[40, 'home:buy'], [40, 'move:home'], [40, 'career:shop'], [40, 'first:sale']], '1 무리 셋 + 4 무리 차례대로');
  assert.equal(S.diary.map(e => D.diaryTextOf(e)).join(' '), '집을 계약했다. 내 집으로 이사했다. 가게를 열었다. 처음으로 식물이 팔렸다.');
  assert.deepEqual(D.diaryPagesOf(S.diary).map(p => p.rows.length), [4], '한 쪽에 넷');
  S.day = 41; S.tutorial.homeOwned = true; assert.equal((D.diaryCloseDay(S, {}) || {}).k, 'quiet:a', '다음 날 1 무리 0 · 내 집 빈 날도 조용한 날 줄(F2-b §1-4 방 안 가림 · skyOf 없으면 날씨 줄 0)');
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
  /* ★ 12-16 F2-d — 새 판 Day 0 은 «몬이를 처음 만났다.»(4 무리)가 빈 날 줄을 이긴다(plan-friend-b §3) · Day 1 이 첫 빈 날 */
  /* ★ 12-16 총괄 03:03 — 시루를 안 놓은 Day 0 은 «처음 심음» 0(가방 속 빈 시루의 sown:true 는 안 센다) */
  assert.deepEqual(S2.diary, [{ d: 0, k: 'first:moni' }, { d: 1, k: 'quiet:a' }], JSON.stringify(S2.diary));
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
  assert.equal(t('bday:cut', { i: '콩이', n: 1 }), '콩이 생일이다. 자른 지 1년.');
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

/* ㉫ F2-b 되풀이 거름 */
await check('㉫ F2-b 되풀이 거름 — R 쉼 7일 · 다 쉼 → 가장 오래전 · 1 · 4 무리 다 적기 · R 은 4 무리에 짐 · 조용한 날은 R 만일 때', () => {
  assert.equal(D.DIARY_REST_DAYS, 7, '쉬는 날 수(plan §2 ㉠ 고른 것)');
  /* 원룸 · 날마다 콩나물 거둠 · 늘 맑음 — 후보가 모두 R(거둠 · 하늘 · 조용한 날) */
  const pot = { id: 's1', harvestCount: 10 };   /* 고비(50)를 안 넘게 */
  const S = St({ tutorial: { movedOut: true }, bean: [pot] }); openDay(S);
  const sky = { skyOf: () => ({ weather: 'clear' }) };
  const seq = [];
  for (let d = 40; d <= 48; d++) { S.day = d; pot.harvestCount += 1; D.diaryNote(S, 'harvest:beansprout', { c: '콩나물' }); const l = D.diaryCloseDay(S, sky); seq.push(l && l.k); }
  assert.deepEqual(seq, ['harvest:beansprout', 'sky:clear', 'quiet:a', 'quiet:b', 'harvest:beansprout', 'sky:clear', 'quiet:a', 'quiet:b', 'harvest:beansprout'],
    '쉬지 않는 것 표 차례 → 다 쉬면 가장 오래전에 선 줄 ' + seq.join(','));
  /* 같은 열쇠가 7일 안에 두 번 서는 날 = 그날 후보가 모두 쉰 날뿐(plan §7 ㉲) */
  for (const e of S.diary) {
    const again = S.diary.find(x => x !== e && x.k === e.k && x.d < e.d && x.d >= e.d - 7);
    if (!again) continue;
    const recentKs = new Set(S.diary.filter(x => x.d < e.d && x.d >= e.d - 7).map(x => x.k));
    assert.ok(['harvest:beansprout', 'sky:clear', 'quiet:a', 'quiet:b'].every(k => recentKs.has(k)), `Day ${e.d} ${e.k} — 쉬지 않은 후보가 있었다`);
  }
  /* 조용한 날 줄은 R 밖 후보가 0 일 때만(plan §7 ㉯) — 화분 판매(7 · R 밖)가 이긴다 */
  S.day = 49; pot.harvestCount += 1; D.diaryNote(S, 'harvest:beansprout', { c: '콩나물' }); S.shop.earnedBy.pot = 50000; S.diaryWork.once['first:sale'] = -1;
  assert.equal(D.diaryCloseDay(S, sky).k, 'sale:pot', 'R 밖 후보가 이김');
  /* 4 무리 날 — 고른 줄이 R 이면 뺀다(첫 뿌리 + 거둠) · R 밖(사건)이면 둘 다 */
  const S2 = St({ tutorial: { bjEvents: bj() }, bean: [{ id: 's1', harvestCount: 5 }] }); openDay(S2);
  S2.diaryWork.once['first:harvest'] = -1;
  S2.firstPlay.beansprout.pots[0].harvestCount = 6; D.diaryNote(S2, 'harvest:beansprout', { c: '콩나물' });
  S2.cuttings = [{ id: 'c1', status: 'rooted', rootedOnDay: 40 }];
  D.diaryCloseDay(S2, {});
  assert.deepEqual(S2.diary.map(e => [e.d, e.k]), [[40, 'first:root']], '4 무리 날 R(거둠 · 조용한 날)은 빠짐');
  S2.day = 41; S2.tutorial.bjEvents.seen.cat3 = 41; S2.shop.earnedBy.cutting = 9000;
  D.diaryCloseDay(S2, {});
  assert.deepEqual(S2.diary.filter(e => e.d === 41).map(e => e.k), ['ev:cat3', 'first:sale'], '사건(2) + 첫 판매(4) — 둘 다 · 표 차례');
  assert.deepEqual(D.diaryPagesOf(S2.diary).map(p => p.rows.map(e => e.d)), [[40, 41, 41]], '한 쪽 · 날 차례');
  /* 첫 판매 날은 4 무리가 이긴다(글 표 sale:* 줄) — sale:* 를 또 적지 않음 */
  const S7 = St(); openDay(S7); S7.shop.earnedBy.cutting = 9000;
  D.diaryCloseDay(S7, {}); assert.deepEqual(S7.diary.map(e => e.k), ['first:sale'], '첫 판매 날 sale:cutting 0');
  S7.day = 41; S7.shop.earnedBy.cutting = 18000; D.diaryCloseDay(S7, {}); assert.deepEqual(S7.diary.map(e => e.k), ['first:sale', 'sale:cutting'], '두 번째 판매');
  /* 쉬는 셈은 S.diary 에서만(새 칸 0) — 다시 켜기 뒤 같은 고름(plan §7 ㉴) */
  const S3 = fresh(); S3.day = 0; D.diaryEnsure(S3);
  for (let d = 0; d < 3; d++) { S3.day = d; D.diaryCloseDay(S3, {}); }
  S3.day = 3; const S4 = SV.deserialize(SV.serialize(S3), { firstPlayRules: H.RULES });
  assert.equal((D.diaryCloseDay(S3, {}) || {}).k, (D.diaryCloseDay(S4, {}) || {}).k, '왕복 뒤 같은 줄');
});

/* ㉬ F2-b 새 열쇠 넷 */
await check('㉬ F2-b 새 열쇠 넷 — first:crop · count:harvest · room:harvest · best:harvest · 일기 칸 왕복', () => {
  const t = (k, a) => D.diaryTextOf({ d: 1, k, a });
  assert.equal(t('first:crop', { c: '무순' }), '처음으로 무순을 거뒀다.');
  assert.equal(t('count:harvest', { c: '콩나물', n: 1000 }), '콩나물을 1000번째 거뒀다.');
  assert.equal(t('room:harvest', { m: '내 집', c: '콩나물' }), '내 집에서 처음 콩나물을 거뒀다.');
  assert.equal(t('best:harvest', { n: 12 }), '하루에 12번 거뒀다. 가장 많이 거둔 날이다.');
  assert.deepEqual([D.diaryGroupOf('first:crop'), D.diaryGroupOf('count:harvest'), D.diaryGroupOf('room:harvest'), D.diaryGroupOf('best:harvest')], [4, 4, 6, 6], '무리');
  assert.ok(!D.diaryIsRepeat('room:harvest') && !D.diaryIsRepeat('best:harvest') && D.diaryIsRepeat('harvest:musun'), 'R 가름');
  assert.deepEqual([D.diaryHarvestMarkIn(49, 50), D.diaryHarvestMarkIn(50, 51), D.diaryHarvestMarkIn(480, 520), D.diaryHarvestMarkIn(999, 1001), D.diaryHarvestMarkIn(1400, 1500), D.diaryHarvestMarkIn(29, 30)], [50, 0, 500, 1000, 1500, 0], '고비');
  const fam = ['first:crop', 'count:harvest', 'room:harvest', 'best:harvest'].map(k => D.DIARY_KO[k]).filter(x => /고아|엄마|집에 전화/.test(x));
  assert.deepEqual(fam, [], '고아 캐논');
  /* first:crop — 무순 처음 · 한 번 · 같은 날 거둠 줄은 빠짐 */
  const bp = { id: 's1', harvestCount: 3 }, mp = { id: 'm1', harvestCount: 0 };
  const S = St({ bean: [bp], crops: [{ kind: 'musun', pots: [mp] }] }); openDay(S); S.diaryWork.once['first:harvest'] = -1;
  mp.harvestCount = 1; D.diaryNote(S, 'harvest:musun', { c: '무순' });
  D.diaryCloseDay(S, {});
  assert.deepEqual(S.diary.map(e => [e.k, D.diaryTextOf(e)]), [['first:crop', '처음으로 무순을 거뒀다.']], 'first:crop');
  S.day = 41; mp.harvestCount = 2; D.diaryNote(S, 'harvest:musun', { c: '무순' });
  assert.equal(D.diaryCloseDay(S, {}).k, 'harvest:musun', '두 번째 무순');
  /* count:harvest — 49 → 50 · 4 무리라 다 적힘 */
  S.day = 42; bp.harvestCount = 49; S.diaryWork.wip.snap = D.diarySnapOf(S); bp.harvestCount = 50; mp.harvestCount = 100; S.diaryWork.wip.snap.hk.musun = 99;
  D.diaryCloseDay(S, {});
  assert.deepEqual(S.diary.filter(e => e.d === 42).map(e => D.diaryTextOf(e)), ['콩나물을 50번째 거뒀다.', '무순을 100번째 거뒀다.'], 'count:harvest 둘');
  /* 옛 세이브 — 무순을 거둔 적 있으면 first:crop 지나감 */
  const So = St({ crops: [{ kind: 'musun', pots: [{ id: 'm1', harvestCount: 4 }] }] }); D.diaryEnsure(So);
  assert.equal(So.diaryWork.once['first:crop'], -1, '옛 세이브 first:crop 지나감');
  /* room:harvest — 반지하 0 · 이사 뒤 첫 거둠 · 다음 0 · 내 집 처음 · 이사 날(1 무리)엔 짐 */
  const p2 = { id: 's1', harvestCount: 10 };
  const R = St({ bean: [p2] }); openDay(R); R.diaryWork.once['first:harvest'] = -1;
  p2.harvestCount = 11; D.diaryCloseDay(R, {});
  assert.ok(!R.diary.some(e => e.k === 'room:harvest'), '반지하 room:harvest 0');
  R.day = 41; R.tutorial.movedOut = true; R.story.movedInOnDay = 41; p2.harvestCount = 12; D.diaryCloseDay(R, {});
  assert.deepEqual(R.diary.filter(e => e.d === 41).map(e => e.k), ['move:oneroom'], '이사 날 1 무리');
  assert.deepEqual(R.diaryWork.rooms.oneroom, ['beansprout'], '이사 날 거둠도 «원룸 처음» 지나감');
  R.day = 42; p2.harvestCount = 13; assert.notEqual(D.diaryCloseDay(R, {}).k, 'room:harvest', '원룸 두 번째');
  R.day = 43; R.tutorial.homeOwned = true; p2.harvestCount = 14; D.diaryCloseDay(R, {});
  assert.deepEqual(R.diary.filter(e => e.d === 43).map(e => D.diaryTextOf(e)), ['내 집에서 처음 콩나물을 거뒀다.'], '내 집 처음');
  /* 옛 세이브(원룸에서 연 판) — 그 방 작물 미리 채움 · 그날 room:harvest 0 */
  const p3 = { id: 's1', harvestCount: 50 };
  const Ro = St({ tutorial: { movedOut: true }, bean: [p3] }); D.diaryEnsure(Ro);
  assert.deepEqual(Ro.diaryWork.rooms, { oneroom: ['beansprout', 'musun'] }, '미리 채움');
  p3.harvestCount = 51; assert.ok(!cand(Ro, {}).includes('room:harvest'), '옛 세이브 room:harvest 0');
  /* best:harvest — Day 0 부터 센 일기만 · n ≥ 3 · 최고보다 많을 때만 */
  const pots = [0, 1, 2, 3].map(i => ({ id: `s${i}`, harvestCount: 5 }));
  const B = St({ bean: pots }); openDay(B); B.diaryWork.once['first:harvest'] = -1;
  assert.equal(B.diaryWork.full, 0, 'Day 40 에 처음 선 칸은 full 0');
  pots.forEach(q => { q.harvestCount += 1; }); assert.ok(!cand(B, {}).includes('best:harvest'), '옛 세이브(full 0) best 0');
  D.diaryCloseDay(B, {}); assert.equal(B.diaryWork.best, 4, '최고는 새로 셈');
  B.diaryWork.full = 1; B.diaryWork.best = 2;
  B.day = 41; pots.slice(0, 3).forEach(q => { q.harvestCount += 1; });
  D.diaryCloseDay(B, {}); assert.deepEqual(B.diary.filter(e => e.d === 41).map(e => D.diaryTextOf(e)), ['하루에 3번 거뒀다. 가장 많이 거둔 날이다.'], 'n 3 > 최고 2');
  B.day = 42; pots.slice(0, 3).forEach(q => { q.harvestCount += 1; });
  assert.ok(!cand(B, {}).includes('best:harvest'), '최고와 같으면 0');
  B.diaryWork.wip.part = 1; pots.forEach(q => { q.harvestCount += 1; });
  assert.ok(!cand(B, {}).includes('best:harvest'), '하루 중간에 연 날 0');
  const N0 = fresh(); N0.day = 0; D.diaryEnsure(N0); assert.equal(N0.diaryWork.full, 1, 'Day 0 새 판 full 1');
  /* 일기 칸 왕복 — rooms · best · full */
  const S5 = fresh(); S5.day = 0; D.diaryEnsure(S5); S5.diaryWork.rooms = { oneroom: ['musun'] }; S5.diaryWork.best = 7;
  const S6 = SV.deserialize(SV.serialize(S5), { firstPlayRules: H.RULES });
  assert.deepEqual([S6.diaryWork.rooms, S6.diaryWork.best, S6.diaryWork.full], [{ oneroom: ['musun'] }, 7, 1], '왕복');
  const pk = D.packDiaryWork({ wip: { d: 3, part: 0, snap: null, notes: [] }, once: {}, ph: {} });
  assert.ok(!('rooms' in pk) && pk.best === 0 && pk.full === 0, 'F2 칸(rooms 없음) — 안 지어냄 ' + JSON.stringify(pk));
});

/* ㉭ F2-c 삽수 줄 다섯(plan 11a1fcc0 §4-7) */
await check('㉭ F2-c 삽수 줄 다섯 — 글 · 무리 · R · 밤사이 새 날 · 분갈이 그날 · «또»는 처음 뒤만 · 등급 없으면 무늬 줄 0 · 옛 세이브 · F2-b 칸 · R 7일 쉼 · 쪽지 왕복 · 가방 삽수 사건 0', async () => {
  const t = (k, a) => D.diaryTextOf({ d: 1, k, a });
  assert.equal(t('first:repot'), '처음으로 삽수를 분갈이했다.');
  assert.equal(t('first:cut_leaf'), '삽수에 처음 새 잎이 났다.');
  assert.equal(t('cutleaf:varie', { r: '하프문' }), '삽수에 무늬 잎이 났다. 하프문이다.');
  assert.equal(t('cut:root'), '삽수가 또 뿌리를 내렸다.');
  assert.equal(t('cut:repot'), '삽수를 또 분갈이했다.');
  const K5 = ['first:repot', 'first:cut_leaf', 'cutleaf:varie', 'cut:root', 'cut:repot'];
  assert.deepEqual(K5.map(k => D.diaryGroupOf(k)), [4, 4, 3, 6, 6], '무리');
  assert.deepEqual(K5.map(k => D.diaryIsRepeat(k)), [false, false, false, true, true], 'R');
  assert.deepEqual(K5.map(k => D.DIARY_KO[k]).filter(x => /고아|엄마|집에 전화/.test(x)), [], '고아 캐논');
  const LEAF = (id, v, g) => ({ plants: [], events: [{ id: 'cutting_leaf', cuttingId: id, variegated: v, grade: g }] });
  const day = (S, d) => S.diary.filter(e => e.d === d).map(e => e.k);
  /* 밤사이 첫 잎(무지) — 새 날 줄 · 무늬 줄 0 → 둘째 잎 무늬 — 무늬 줄만 */
  const c1 = { id: 'c1', status: 'established', potted: true, grewLeaves: 0, rootedOnDay: 30 };
  const S = St({ cuttings: [c1] }); openDay(S);
  D.diaryCloseDay(S, {});
  S.day = 41; c1.grewLeaves = 1; D.diaryTurn(S, LEAF('c1', false, null)); D.diaryCloseDay(S, {});
  assert.deepEqual(day(S, 41), ['first:cut_leaf'], '첫 잎 — 새 날(41) · 무지는 무늬 줄 0');
  S.day = 42; c1.grewLeaves = 2; D.diaryTurn(S, LEAF('c1', true, 'halfmoon')); D.diaryCloseDay(S, {});
  assert.deepEqual(S.diary.filter(e => e.d === 42).map(e => D.diaryTextOf(e)), ['삽수에 무늬 잎이 났다. 하프문이다.'], '무늬 잎 줄 · 첫 잎 줄 다시 0');
  S.day = 43; c1.grewLeaves = 3; D.diaryTurn(S, LEAF('c1', true, null));
  assert.ok(!cand(S, {}).includes('cutleaf:varie'), '등급 null 이면 무늬 줄 0');
  S.diaryWork.wip.notes = []; D.diaryTurn(S, LEAF('c1', false, 'plain'));
  assert.ok(!cand(S, {}).includes('cutleaf:varie'), 'plain 이면 무늬 줄 0');
  /* 첫 잎이 무늬면 둘 다(3 · 4) */
  const c2 = { id: 'c2', status: 'established', potted: true, grewLeaves: 0 };
  const V = St({ cuttings: [c2] }); openDay(V); D.diaryCloseDay(V, {});
  V.day = 41; c2.grewLeaves = 1; D.diaryTurn(V, LEAF('c2', true, 'fullmoon')); D.diaryCloseDay(V, {});
  assert.deepEqual(day(V, 41), ['cutleaf:varie', 'first:cut_leaf'], '첫 잎이 무늬 — 둘 다(표 차례)');
  /* 분갈이 — 그날 · 둘째 뿌리 «또»(밤사이 새 날) · 둘째 분갈이 «또» · R 7일 쉼 */
  const r1 = { id: 'r1', status: 'rooted', method: 'water', potted: false, rootedOnDay: 35 }, r2 = { id: 'r2', status: 'rooting', method: 'water', potted: false };
  const P = St({ cuttings: [r1, r2] }); openDay(P);
  assert.ok(P.diaryWork.once['first:repot'] == null, '분갈이 전 판 — first:repot 안 지나감');
  r1.status = 'established'; r1.potted = true; r1.pottedOnDay = 40; D.diaryCloseDay(P, {});
  assert.deepEqual(day(P, 40), ['first:repot'], '첫 분갈이 — 그날(40)');
  P.day = 41; r2.status = 'rooted'; r2.rootedOnDay = 41; D.diaryCloseDay(P, {});
  assert.deepEqual(day(P, 41), ['cut:root'], '둘째 뿌리 — «또» 새 날');
  P.day = 42; r2.status = 'established'; r2.potted = true; r2.pottedOnDay = 42; D.diaryCloseDay(P, {});
  assert.deepEqual(day(P, 42), ['cut:repot'], '둘째 분갈이 — «또» 그날');
  const r3 = { id: 'r3', status: 'rooted', method: 'water', potted: false, rootedOnDay: 30 }; P.cuttings.push(r3);
  P.day = 43; r3.status = 'established'; r3.potted = true; r3.pottedOnDay = 43;
  assert.ok(cand(P, {}).includes('cut:repot'), '43 후보엔 섬');
  D.diaryCloseDay(P, {});
  assert.ok(day(P, 43).length === 1 && !day(P, 43).includes('cut:repot'), 'R 7일 쉼 — 이레 안 «또 분갈이»는 쉼 ' + JSON.stringify(day(P, 43)));
  /* first:root 날엔 cut:root 0(한 밤에 둘이 뿌리내려도) */
  const Q = St({ cuttings: [{ id: 'q1', status: 'rooting', method: 'water', potted: false }, { id: 'q2', status: 'rooting', method: 'water', potted: false }] }); openDay(Q);
  D.diaryCloseDay(Q, {}); Q.day = 41; Q.cuttings.forEach(c => { c.status = 'rooted'; c.rootedOnDay = 41; });
  assert.deepEqual(cand(Q, {}).filter(k => /root/.test(k)), ['first:root'], 'first:root 날 cut:root 0');
  /* 옛 세이브 — potted · 잎 난 삽수면 두 «처음» 지나감 */
  const O = St({ cuttings: [{ id: 'o1', status: 'established', potted: true, grewLeaves: 2 }] }); D.diaryEnsure(O);
  assert.deepEqual([O.diaryWork.once['first:repot'], O.diaryWork.once['first:cut_leaf']], [-1, -1], '옛 세이브 seedOnce');
  /* F2 · F2-b 칸(새 열쇠 없음) — 전에 분갈이 · 잎 흔적이 보이면 «처음» 0 · «또 분갈이»는 섬 */
  const w1 = { id: 'w1', status: 'established', potted: true, pottedOnDay: 20, grewLeaves: 3 }, w2 = { id: 'w2', status: 'rooted', method: 'water', potted: false, rootedOnDay: 39 };
  const W2 = St({ cuttings: [w1, w2] }); openDay(W2); delete W2.diaryWork.once['first:repot']; delete W2.diaryWork.once['first:cut_leaf'];
  w2.status = 'established'; w2.potted = true; w2.pottedOnDay = 40; w1.grewLeaves = 4; D.diaryNote(W2, 'first:cut_leaf', { n: 1 });
  const k2 = cand(W2, {});
  assert.ok(!k2.includes('first:repot') && !k2.includes('first:cut_leaf') && k2.includes('cut:repot'), 'F2 · F2-b 칸 — «처음» 0 · «또 분갈이» ' + JSON.stringify(k2));
  /* 쪽지 · once 왕복 */
  const pk = D.packDiaryWork({ wip: { d: 5, part: 0, snap: null, notes: [{ k: 'first:cut_leaf', a: { n: 2 } }, { k: 'cutleaf:varie', a: { r: '풀문', x: 'fullmoon' } }] }, once: { 'first:repot': 3, 'first:cut_leaf': -1 }, ph: {} });
  assert.deepEqual([pk.wip.notes, pk.once], [[{ k: 'first:cut_leaf', a: { n: 2 } }, { k: 'cutleaf:varie', a: { r: '풀문', x: 'fullmoon' } }], { 'first:repot': 3, 'first:cut_leaf': -1 }], '쪽지 · once 왕복');
  /* 가방 · 방 밖 삽수 — 하루가 안 가 사건 0(propagation §stepCuttings 2028 · 2034) ⇒ 일기 쪽지 0 */
  const PR = await import('../src/game/propagation.js');
  const Sb = { day: 40, sim: { seed: 7, mode: 'novice' }, cuttings: [{ id: 'b1', status: 'bag', method: null }, { id: 'b2', status: 'rooting', method: 'water', days: 200, at: null, slotId: null }] };
  const rb = PR.stepCuttings(Sb, {});
  assert.deepEqual(rb.events.map(e => e.id), [], '가방 · 방 밖 삽수 사건 0');
});

/* ㉯ 12-16 A4(총괄 12-15) — 삽수를 판 판은 first:cut_leaf 를 지난 것으로(판 삽수에 잎이 났을 수 있다) */
await check('A4 cut_leaf 문 — 삽수 판 판은 «처음 새 잎» 0 · 안 판 판은 그대로', async () => {
  const LEAF = id => ({ plants: [], events: [{ id: 'cutting_leaf', cuttingId: id, variegated: false, grade: null }] });
  const day = (S, d) => S.diary.filter(e => e.d === d).map(e => e.k);
  /* 옛 세이브(일기 칸 없음) — 판 삽수가 있으면 seedOnce 가 지난 것으로 */
  const O = St({ cuttings: [{ id: 'o1', status: 'established', potted: true, grewLeaves: 0 }], earnedBy: { cutting: 12000 } }); D.diaryEnsure(O);
  assert.equal(O.diaryWork.once['first:cut_leaf'], -1, 'seedOnce — eb.cut > 0 이면 지난 것');
  /* 판 중에 삽수를 팔고(40) 남은 삽수가 첫 잎(41) — «처음» 0 */
  const c1 = { id: 'c1', status: 'established', potted: true, grewLeaves: 0, rootedOnDay: 30 };
  const S = St({ cuttings: [c1] }); openDay(S);
  assert.ok(S.diaryWork.once['first:cut_leaf'] == null, '판 앞 — 안 지나감');
  S.shop.earnedBy.cutting = 9000; D.diaryCloseDay(S, {});
  S.day = 41; c1.grewLeaves = 1; D.diaryTurn(S, LEAF('c1')); D.diaryCloseDay(S, {});
  assert.ok(!day(S, 41).includes('first:cut_leaf'), '판 뒤 첫 잎 — «처음» 0 ' + JSON.stringify(day(S, 41)));
  /* 대조 — 안 판 판은 그대로 «처음» */
  const c2 = { id: 'c2', status: 'established', potted: true, grewLeaves: 0, rootedOnDay: 30 };
  const T = St({ cuttings: [c2] }); openDay(T); D.diaryCloseDay(T, {});
  T.day = 41; c2.grewLeaves = 1; D.diaryTurn(T, LEAF('c2')); D.diaryCloseDay(T, {});
  assert.deepEqual(day(T, 41), ['first:cut_leaf'], '안 판 판 — 첫 잎 «처음» 그대로');
});

/* ★ 12-16 F2-d 반지하 «처음» 열하나(plan-friend-b §3 · §6 ㉮ ㉯) */
await check('㉰ F2-d 새 판 — Day 0 몬이 · 시루 · 심음 · 1 월세 · 2 주문 · 4 시루 둘 · 9 몬스테라 · 11 이름 · 13 무 씨앗 · 20 한 상 · 44 등 · 그날 빈 날 줄 0', () => {
  const S = St({ bean: [{ id: 'b1', sown: false }] });
  S.day = 0; S.stamina = { questsTaken: [] }; S.tutorial.rent = { paidCount: 0 }; S.tutorial.lamp = { placed: 0 }; S.shop.seq = 0; S.firstPlay.monstera = { arrived: false };
  S.firstPlay.crops = [{ kind: 'musun', pots: [{ id: 'm1', sown: false }] }];
  D.diaryEnsure(S);
  const day = (n, act) => { S.day = n; if (S.diaryWork.wip.d !== n) { S.diaryWork.wip.d = n; } act(); D.diaryCloseDay(S, {}); return S.diary.filter(e => e.d === n).map(e => D.diaryTextOf(e)); };
  const L = {};
  L[0] = day(0, () => { S.firstPlay.beansprout.pots[0].slotId = 'banjiha-floor:0'; S.stamina.questsTaken.push('place_siru'); S.firstPlay.beansprout.pots[0].sown = true; });
  L[1] = day(1, () => { S.tutorial.rent.paidCount = 1; });
  L[2] = day(2, () => { S.shop.seq = 1; });
  L[3] = day(3, () => { });
  L[4] = day(4, () => { S.firstPlay.beansprout.pots.push({ id: 'b2', slotId: 'banjiha-floor:1', sown: false }); });
  for (const n of [5, 6, 7, 8]) day(n, () => { });
  L[9] = day(9, () => { S.firstPlay.monstera.arrived = true; });
  L[10] = day(10, () => { });
  L[11] = day(11, () => { S.pots = [{ id: 'pot_01', nick: '초록이' }]; D.diaryNote(S, 'first:nick', { i: '초록이' }); });
  L[12] = day(12, () => { });
  L[13] = day(13, () => { const m = S.firstPlay.crops[0].pots[0]; m.slotId = 'banjiha-floor:2'; m.sown = true; });   /* 놓였고 심은 무순 판(총괄 03:03 자) */
  L[20] = day(20, () => { S.stamina.questsTaken.push('crop_mix'); });
  L[44] = day(44, () => { S.tutorial.lamp.placed = 1; });
  const want = { 0: ['몬이를 처음 만났다.', '처음으로 시루를 방에 놓았다.', '처음으로 콩 씨앗을 심었다.'], 1: ['처음으로 월세가 나갔다.'], 2: ['처음으로 상점에 주문했다.'],
                 4: ['시루가 둘이 됐다.'], 9: ['몬스테라가 왔다.'], 11: ['처음으로 이름을 붙였다 — 초록이.'], 13: ['처음으로 무 씨앗을 심었다.'],
                 20: ['처음으로 한 상에 두 가지를 올렸다.'], 44: ['처음으로 식물등을 달았다.'] };
  for (const [n, w] of Object.entries(want)) assert.deepEqual(L[n], w, `Day ${n}: ${JSON.stringify(L[n])}`);
  assert.ok(/^(별일 없는|조용히)/.test((L[3] || [])[0] || ''), 'Day 3 빈 날 줄 ' + JSON.stringify(L[3]));
  const firsts = S.diary.filter(e => /^first:/.test(e.k)).map(e => e.k);
  assert.equal(new Set(firsts).size, firsts.length, '«처음»이 두 번 ' + firsts.join(','));
});
await check('㉱ F2-d 옛 세이브 — 칸 선 판(f 없는 사진 · Day 30 · 흔적 다 있음)은 새 열쇠 «처음» 0 · 칸 없는 판은 지난 것으로 채움', () => {
  const mk = () => { const S = St({ bean: [{ id: 'b1', slotId: 'a', harvestCount: 3 }, { id: 'b2', slotId: 'b', sown: true }] }); S.day = 30;
    S.stamina = { questsTaken: ['place_siru', 'crop_mix'] }; S.tutorial.rent = { paidCount: 1 }; S.tutorial.lamp = { placed: 1 }; S.shop.seq = 4; S.firstPlay.monstera = { arrived: true };
    S.firstPlay.crops = [{ kind: 'musun', pots: [{ id: 'm1', slotId: 'c', sown: true }] }]; S.pots = [{ id: 'pot_01', nick: '초록이' }]; return S; };   /* 심긴 무순 판은 놓여 있다(총괄 03:03 자 · 가방 속 sown:true 는 빈 판) */
  const NEW = ['first:moni', 'first:siru', 'first:sow:beansprout', 'first:rent', 'first:order', 'first:siru2', 'first:monstera', 'first:nick', 'first:sow:musun', 'first:mix', 'first:lamp'];
  const A = mk(); const W = D.diaryEnsure(A); W.once = { 'first:harvest': -1 }; W.wip.part = 0; const snap = D.diarySnapOf(A); delete snap.f; W.wip.snap = snap;
  A.pots.push({ id: 'pot_02', nick: '새이름' }); D.diaryNote(A, 'first:nick', { i: '새이름' });   /* 오늘 둘째 그루에 이름(화면은 이름 없던 것에만 쪽지) */
  D.diaryCloseDay(A, {});
  const got = A.diary.filter(e => NEW.includes(e.k)).map(e => e.k);
  assert.deepEqual(got, [], '칸 선 판에 새 «처음» ' + got.join(','));
  assert.ok(NEW.every(k => A.diaryWork.once[k] === -1), '지난 것으로 안 찬 열쇠 ' + NEW.filter(k => A.diaryWork.once[k] !== -1).join(','));
  const B = mk(); const W2 = D.diaryEnsure(B);
  assert.ok(NEW.every(k => W2.once[k] === -1), '칸 없는 판 seedOnce 가 안 채운 열쇠 ' + NEW.filter(k => W2.once[k] !== -1).join(','));
});
await check('㉲ F2-d 첫 이름 — 이미 이름 붙은 그루가 있으면 둘째 이름은 «처음» 아님 · 지운 뒤 다시 붙여도 한 번', () => {
  const S = St(); S.day = 20; S.pots = [{ id: 'p1', nick: '하나' }, { id: 'p2' }];
  const W = D.diaryEnsure(S); W.once = {}; W.wip.part = 0; W.wip.snap = D.diarySnapOf(S);
  S.pots[1].nick = '둘'; D.diaryNote(S, 'first:nick', { i: '둘' });
  D.diaryCloseDay(S, {});
  assert.ok(!S.diary.some(e => e.k === 'first:nick'), '둘째 이름이 «처음» ' + JSON.stringify(S.diary));
  const T = St(); T.day = 20; T.pots = [{ id: 'p1' }]; const W3 = D.diaryEnsure(T); W3.once = {}; W3.wip.part = 0; W3.wip.snap = D.diarySnapOf(T);
  T.pots[0].nick = '하나'; D.diaryNote(T, 'first:nick', { i: '하나' }); D.diaryCloseDay(T, {});
  T.day = 21; delete T.pots[0].nick; T.pots[0].nick = '다시'; D.diaryNote(T, 'first:nick', { i: '다시' }); D.diaryCloseDay(T, {});
  assert.deepEqual(T.diary.filter(e => e.k === 'first:nick').map(e => [e.d, D.diaryTextOf(e)]), [[20, '처음으로 이름을 붙였다 — 하나.']]);
});
await check('㉳ F2-d 세이브 왕복 — 앞머리 사진 f 가 packDiaryWork · unpack 을 지나도 같다', () => {
  const S = St({ bean: [{ id: 'b1', slotId: 'a', sown: true }] }); S.day = 3; S.stamina = { questsTaken: ['place_siru'] }; S.shop.seq = 1;
  const W = D.diaryEnsure(S); W.wip.snap = D.diarySnapOf(S);
  const back = D.unpackDiaryWork(JSON.parse(JSON.stringify(D.packDiaryWork(W))));
  assert.deepEqual(back.wip.snap.f, W.wip.snap.f);
  assert.equal(back.wip.snap.f.seq, 1);
});

await check('㉰-2 F2-d 새 판 실제 첫 판(총괄 03:03) — 게임의 놓기(placeSiru sow:false) · 심기(sowCrop)로 · ① 안 놓은 Day 0 → 0 ② 놓고 안 심은 Day 0 → 0 ③ 놓고 심은 Day 0 → 선다 ④ Day 1 에 심으면 Day 1 · ⑤ 무순도 같은 자', () => {
  const FLOOR = { x: 0.6, y: 0, z: 0.6, onUid: null }, FLOOR2 = { x: 1.4, y: 0, z: 0.6, onUid: null }, SIZE = { w: 4, d: 3, h: 2.4 };
  const sowOf = (S, d) => S.diary.filter(e => e.k === 'first:sow:beansprout').map(e => e.d).concat(d === undefined ? [] : []);
  const close = (S, n) => { S.day = n; D.diaryCloseDay(S, {}); };
  /* 게임 새 판과 같은 꼴 — game.html 은 startSeeds:1(첫 시루에 넣을 콩 씨앗 한 봉지 · state.js §startSeeds) */
  const boot = () => { const S = ST.newState({ room: 'banjiha', mode: 'novice', firstPlay: true, firstPlayRules: H.RULES, tutorialRules: H.TUT_RULES, startSeeds: 1 }); S.day = 0; D.diaryEnsure(S); return S; };
  const firstPot = S => S.firstPlay.beansprout.pots[0];
  /* ① 안 놓은 Day 0 */
  const A = boot(); assert.equal(firstPot(A).sown, true, '가방 속 빈 시루는 makeCropPot 기본값 sown:true(이 판을 재는 까닭)');
  close(A, 0); assert.deepEqual(sowOf(A), [], '① 안 놓은 Day 0 ' + JSON.stringify(A.diary));
  /* ② 놓고 안 심은 Day 0 */
  const B = boot(); const rb = ST.placeSiru(B, FLOOR, { size: SIZE, kind: 'beansprout', sow: false });
  assert.equal(firstPot(B).sown, false, '놓는 순간 sown:false'); close(B, 0);
  assert.deepEqual(sowOf(B), [], '② 놓고 안 심은 Day 0 ' + JSON.stringify(B.diary));
  /* ③ 놓고 심은 Day 0 */
  const C = boot(); ST.placeSiru(C, FLOOR, { size: SIZE, kind: 'beansprout', sow: false }); ST.sowCrop(C, firstPot(C).id);
  assert.equal(firstPot(C).sown, true); close(C, 0);
  assert.deepEqual(sowOf(C), [0], '③ 놓고 심은 Day 0 ' + JSON.stringify(C.diary));
  /* ④ Day 0 놓고 · Day 1 심음 */
  const E = boot(); ST.placeSiru(E, FLOOR, { size: SIZE, kind: 'beansprout', sow: false }); close(E, 0);
  ST.sowCrop(E, firstPot(E).id); close(E, 1);
  assert.deepEqual(sowOf(E), [1], '④ Day 1 에 심으면 Day 1 ' + JSON.stringify(E.diary));
  /* ⑤ 무순 — 같은 자(놓기만 하면 0 · 심은 날 선다) */
  const M = boot(); ST.placeSiru(M, FLOOR, { size: SIZE, kind: 'beansprout', sow: false }); ST.sowCrop(M, firstPot(M).id); close(M, 0);
  M.shop.stock.sprout_tray = (M.shop.stock.sprout_tray || 0) + 1; M.shop.stock.radish_seed = (M.shop.stock.radish_seed || 0) + 1;   /* 산 것처럼(상점 재고) */
  let placedMusun = null;
  try { placedMusun = ST.placeSiru(M, FLOOR2, { size: SIZE, kind: 'musun', sow: false }); } catch (e) { placedMusun = { 탈: e.message }; }
  assert.ok(placedMusun && !placedMusun.탈, '무순 판 놓기 ' + JSON.stringify(placedMusun));
  close(M, 1);
  assert.ok(!M.diary.some(e => e.k === 'first:sow:musun'), '⑤ 무순 놓기만 한 날 0 ' + JSON.stringify(M.diary));
  const site = M.firstPlay.crops.find(c => c.kind === 'musun'); const mp = site.pots.find(p => p.slotId || p.at);
  ST.sowCrop(M, mp.id); close(M, 2);
  assert.deepEqual(M.diary.filter(e => e.k === 'first:sow:musun').map(e => e.d), [2], '⑤ 무순 심은 날 ' + JSON.stringify(M.diary));
});
await check('㉴ m14 바쁜 날 — A Day 15 꼴(놓기 3 · 심기 3 · 물 3) → busy:place_sow · 놓기만 → busy:place · 다시 심음 → busy:sow · 무순 · 12개 · 그날 quiet 0 · 쉬는 날도 바쁜 줄 · 4 무리 날은 R 뺌 · 하루 중간 판 · 옛 사진(pm 없음)', () => {
  const PAST = { 'first:moni': -1, 'first:siru': -1, 'first:siru2': -1, 'first:sow:beansprout': -1, 'first:sow:musun': -1 };
  const pot = (id, o = {}) => ({ id, slotId: 's_' + id, sown: true, ...o });
  const mk = (bean = [], musun = []) => { const S = St({ bean, crops: musun.length ? [{ kind: 'musun', pots: musun }] : [] }); S.day = 15; const W = openDay(S); W.once = { ...PAST }; return S; };
  const lineOf = S => S.diary.filter(e => e.d === S.diaryWork.wip.d - 1).map(e => [e.k, D.diaryTextOf(e)]);
  /* ① A Day 15 꼴 — 시루 셋을 새로 놓고 심고 물(startedOnDay = 15) */
  const A = mk();
  for (const id of ['b1', 'b2', 'b3']) A.firstPlay.beansprout.pots.push(pot(id, { startedOnDay: 15 }));
  const ca = cand(A); assert.ok(ca.includes('busy:place_sow') && !ca.some(k => k.startsWith('quiet:')), '① 후보 ' + ca.join(','));
  D.diaryCloseDay(A, {}); assert.deepEqual(lineOf(A), [['busy:place_sow', '시루 셋을 새로 놓고 씨앗을 심어 물을 줬다.']]);
  /* ② 놓기만 3 — busy:place · quiet 0 */
  const B = mk(); for (const id of ['b1', 'b2', 'b3']) B.firstPlay.beansprout.pots.push(pot(id, { sown: false }));
  const cb = cand(B); assert.ok(!cb.some(k => k.startsWith('quiet:')), '② quiet ' + cb.join(','));
  D.diaryCloseDay(B, {}); assert.deepEqual(lineOf(B), [['busy:place', '시루 셋을 새로 놓았다.']]);
  /* ③ 놓여 있던 시루 둘을 거둔 뒤 다시 심고 물 → busy:sow */
  const C = St({ bean: [pot('b1', { harvested: false }), pot('b2')] }); C.day = 15; const WC = openDay(C); WC.once = { ...PAST };
  C.firstPlay.beansprout.pots.forEach(p => { p.startedOnDay = 15; p.idleSinceDay = 15; });
  D.diaryCloseDay(C, {}); assert.deepEqual(lineOf(C), [['busy:sow', '시루 둘에 씨앗을 심고 물을 줬다.']]);
  /* ④ 하나만 놓고 심고 물 → 바쁜 줄 0 · ★ 12-23 plan §3 — «별일 없는 하루» 대신 one:sow */
  const E = mk(); E.firstPlay.beansprout.pots.push(pot('b1', { startedOnDay: 15, idleSinceDay: 15 }));
  D.diaryCloseDay(E, {}); assert.deepEqual(lineOf(E), [['one:sow', '시루 하나에 씨앗을 심고 물을 줬다.']], '④ ' + JSON.stringify(lineOf(E)));
  /* ⑤ 무순 판 셋(놓여 있던 것)에 심고 물 → «무순 판 셋에 씨앗을 심고 물을 줬다.»(21자) · 같은 날 시루 둘도 돌면 시루 줄이 먼저 */
  const M = St({ crops: [{ kind: 'musun', pots: [pot('m1'), pot('m2'), pot('m3')] }] }); M.day = 15; const WM = openDay(M); WM.once = { ...PAST };
  M.firstPlay.crops[0].pots.forEach(p => { p.startedOnDay = 15; p.idleSinceDay = 15; });
  D.diaryCloseDay(M, {}); assert.deepEqual(lineOf(M), [['busy:sow', '무순 판 셋에 씨앗을 심고 물을 줬다.']]);
  assert.equal([...'무순 판 셋에 씨앗을 심고 물을 줬다.'].length, 21);
  const M2 = St({ bean: [pot('b1'), pot('b2')], crops: [{ kind: 'musun', pots: [pot('m1'), pot('m2'), pot('m3')] }] }); M2.day = 15; const WM2 = openDay(M2); WM2.once = { ...PAST };
  M2.firstPlay.beansprout.pots.forEach(p => { p.startedOnDay = 15; p.idleSinceDay = 15; }); M2.firstPlay.crops[0].pots.forEach(p => { p.startedOnDay = 15; });
  D.diaryCloseDay(M2, {}); assert.deepEqual(lineOf(M2), [['busy:sow', '시루 둘에 씨앗을 심고 물을 줬다.']], '⑤ 시루 먼저');
  /* ⑥ 열둘 → «시루 12개를 새로 놓았다.» · 셈 말 */
  const T = mk(); for (let i = 0; i < 12; i++) T.firstPlay.beansprout.pots.push(pot('t' + i, { sown: false }));
  D.diaryCloseDay(T, {}); assert.deepEqual(lineOf(T), [['busy:place', '시루 12개를 새로 놓았다.']]);
  assert.deepEqual([1, 2, 3, 8, 10, 11].map(D.diaryCountWord), [null, '둘', '셋', '여덟', '열', '11개']);
  /* ⑦ 쉬는 날(어제 바쁜 줄) — 오늘 또 바쁘면 «별일 없는 하루» 대신 바쁜 줄(다 쉬면 가장 오래전) */
  const R = mk(); for (const id of ['b1', 'b2']) R.firstPlay.beansprout.pots.push(pot(id, { startedOnDay: 15 }));
  D.diaryCloseDay(R, {}); R.day = 16; for (const id of ['b3', 'b4']) R.firstPlay.beansprout.pots.push(pot(id, { startedOnDay: 16 }));
  D.diaryCloseDay(R, {}); assert.deepEqual(R.diary.map(e => [e.d, e.k]), [[15, 'busy:place_sow'], [16, 'busy:place_sow']], '⑦ ' + JSON.stringify(R.diary));
  /* ⑧ 4 무리 날(시루 둘째를 놓은 날 «시루가 둘이 됐다.») — R 은 뺀다 */
  const F = mk(); F.diaryWork.once = { 'first:moni': -1, 'first:siru': -1, 'first:sow:beansprout': -1 };
  for (const id of ['b1', 'b2']) F.firstPlay.beansprout.pots.push(pot(id, { startedOnDay: 15 }));
  D.diaryCloseDay(F, {}); assert.deepEqual(lineOf(F).map(x => x[0]), ['first:siru2'], '⑧ ' + JSON.stringify(lineOf(F)));
  /* ⑨ 하루 중간에 연 판(part) — 놓인 수는 안 셈(심고 물 준 수만) */
  const P = mk(); P.diaryWork.wip.part = 1; for (const id of ['b1', 'b2', 'b3']) P.firstPlay.beansprout.pots.push(pot(id, { startedOnDay: 15, idleSinceDay: 15 }));
  D.diaryCloseDay(P, {}); assert.deepEqual(lineOf(P), [['busy:sow', '시루 셋에 씨앗을 심고 물을 줬다.']]);
  const P2 = mk(); P2.diaryWork.wip.part = 1; for (const id of ['b1', 'b2', 'b3']) P2.firstPlay.beansprout.pots.push(pot(id, { sown: false }));
  D.diaryCloseDay(P2, {}); assert.deepEqual(lineOf(P2), [], '⑨ 하루 중간 판 놓기만 ' + JSON.stringify(P2.diary));
  /* ⑩ 옛 사진(pm 없는 f) — 놓여 있던 무순 판 셋이 «새로 놓았다»로 안 선다 · 왕복에 pm 이 실린다 */
  const O = St({ crops: [{ kind: 'musun', pots: [pot('m1', { sown: false }), pot('m2', { sown: false }), pot('m3', { sown: false })] }] }); O.day = 15;
  const WO = openDay(O); WO.once = { ...PAST }; delete WO.wip.snap.f.pm;
  const back = D.unpackDiaryWork(JSON.parse(JSON.stringify(D.packDiaryWork(WO)))); assert.ok(!('pm' in back.wip.snap.f), '옛 사진 pm 지어냄');
  O.diaryWork = back; D.diaryCloseDay(O, {}); assert.deepEqual(lineOf(O).map(x => x[0]), ['quiet:a'], '⑩ ' + JSON.stringify(lineOf(O)));
  const WN = D.diaryEnsure(St()); WN.wip.snap = D.diarySnapOf(M);
  assert.equal(D.unpackDiaryWork(JSON.parse(JSON.stringify(D.packDiaryWork(WN)))).wip.snap.f.pm, 3, '새 사진 pm 왕복');
  /* ⑪ 세이브 줄 — 판 이름(p)이 packDiary 를 지나도 글이 선다 */
  assert.deepEqual(D.packDiary([{ d: 15, k: 'busy:place', a: { p: '무순 판', n: 4 } }]).map(D.diaryTextOf), ['무순 판 넷을 새로 놓았다.']);
});
/* ★ 12-23 plan-b15-text §2 · §3 · §5-2 */
await check('㉵ b15 — busy:sow · one:sow 꼴 넷 차례 · 어제 심은 것은 1 · 3 만 · one:both · one:order · one:hand · 손 0 이면 조용한 줄 · 하루 중간 판 0 · place_sow 는 안 거둔 판만 · 왕복', () => {
  const PAST = { 'first:moni': -1, 'first:siru': -1, 'first:siru2': -1, 'first:sow:beansprout': -1, 'first:sow:musun': -1, 'first:order': -1 };
  const pot = (id, o = {}) => ({ id, slotId: 's_' + id, sown: true, harvestCount: 1, ...o });
  const mk = (bean = [], musun = []) => { const S = St({ bean, crops: musun.length ? [{ kind: 'musun', pots: musun }] : [] }); S.day = 15; const W = openDay(S); W.once = { ...PAST }; return S; };
  const next = (S, set) => { set(S); D.diaryCloseDay(S, {}); const e = S.diary[S.diary.length - 1]; S.day++; return e ? [e.k, D.diaryTextOf(e)] : null; };
  const run = d => S => S.firstPlay.beansprout.pots.forEach(p => { p.startedOnDay = S.day; p.idleSinceDay = S.day - d; });
  /* ① 바쁜 날이 이어지면 네 꼴이 차례로 · 다섯째는 다시 처음 */
  const A = mk([pot('b1'), pot('b2')]); const got = []; for (let i = 0; i < 5; i++) got.push(next(A, run(0)));
  assert.deepEqual(got.map(x => x[1]), ['시루 둘에 씨앗을 심고 물을 줬다.', '시루 둘에서 콩나물이 자라기 시작했다.', '씨앗을 시루 둘에 나눠 심고 물을 줬다.', '시루 둘을 챙기느라 손이 바빴다.', '시루 둘에 씨앗을 심고 물을 줬다.'], '① ' + JSON.stringify(got));
  assert.ok(got.every(x => x[0] === 'busy:sow'), '① 열쇠는 하나');
  /* ② 하나씩 도는 날(one:sow)도 같은 차례 · 어제 심고 오늘 물만 준 날은 1 · 3 만 */
  const B = mk([pot('b1')]); const g2 = []; for (let i = 0; i < 4; i++) g2.push(next(B, run(1)));
  assert.deepEqual(g2, [['one:sow', '시루 하나에서 콩나물이 자라기 시작했다.'], ['one:sow', '시루 하나를 챙기고 하루를 보냈다.'], ['one:sow', '시루 하나에서 콩나물이 자라기 시작했다.'], ['one:sow', '시루 하나를 챙기고 하루를 보냈다.']], '② ' + JSON.stringify(g2));
  /* ③ 시루 하나 + 무순 판 하나 — 오늘 심음 · 물만 */
  const C = mk([pot('b1')], [pot('m1')]); const both = d => S => { run(d)(S); S.firstPlay.crops[0].pots.forEach(p => { p.startedOnDay = S.day; p.idleSinceDay = S.day - d; }); };
  assert.deepEqual([next(C, both(0)), next(C, both(1))], [['one:both', '시루와 무순 판에 씨앗을 심고 물을 줬다.'], ['one:both', '시루와 무순 판에 물을 줬다.']]);
  /* ④ 주문만 · 체력만 · 아무것도 */
  const O = mk([pot('b1')]); O.shop = O.shop || {}; O.shop.seq = O.shop.seq || 0; O.diaryWork.wip.snap = D.diarySnapOf(O);
  const ord = S => { S.shop.seq++; };
  assert.deepEqual([next(O, ord), next(O, ord), next(O, ord)].map(x => x[1]), ['상점에 주문을 넣었다.', '필요한 것을 상점에서 주문했다.', '상점에 주문을 넣었다.']);
  const H = mk([pot('b1')]); H.stamina = { ...(H.stamina || {}), spentToday: 0, totalSpent: 7 }; H.diaryWork.wip.snap.f.st = 6;   /* p79 — 껐다 켠 판(spentToday 0 · 합은 6 → 7) */
  assert.equal(D.unpackDiaryWork(JSON.parse(JSON.stringify(D.packDiaryWork(H.diaryWork)))).wip.snap.f.st, 6, 'st 왕복'); assert.deepEqual(next(H, () => {}), ['one:hand', '할 일을 조금 하고 하루가 갔다.']);
  const HO = mk([pot('b1')]); HO.stamina = { ...(HO.stamina || {}), spentToday: 0 }; delete HO.diaryWork.wip.snap.f.st; HO.dogam = { 'bean:m': { d: 15 } }; assert.equal(next(HO, () => {}), null, 'p79 칸 없는 옛 사진 — 모르면 조용한 줄 · 관찰 줄도 0');
  const Q = mk([pot('b1')]); Q.stamina = { ...(Q.stamina || {}), spentToday: 0 }; assert.equal(next(Q, () => {})[0], 'quiet:a');
  /* ④-2 관찰 한 줄(plan §7) — 손을 안 쓴 날 · 그 칸이 오늘 처음 찼을 때만 · 손을 쓴 날은 그 줄 · 'unknown' · 어제 칸은 조용한 줄 */
  const V = mk([pot('b1')]); V.stamina = { ...(V.stamina || {}), spentToday: 0 }; V.dogam = { 'bean:m': { d: 15 }, 'musun:l': { d: 'unknown' }, 'bean:l': { d: 17 } };
  assert.deepEqual([next(V, () => {}), next(V, () => {})[0], next(V, () => {}), next(V, run(0))[0]], [['see:bean_m', '콩나물 줄기가 제법 길어졌다.'], 'quiet:a', ['see:bean_l', '시루가 콩나물로 빽빽해졌다.'], 'one:sow'], '④-2 ' + JSON.stringify(V.diary));
  /* ⑤ 하루 중간에 연 판 — one:* 0 */
  const P = mk([pot('b1')]); P.diaryWork.wip.part = 1; assert.equal(next(P, run(0)), null);
  /* ⑥ 새 시루 둘은 빈 채 · 옛 시루 둘에 물 → «새로 놓고 심어 물을 줬다»가 안 선다(§5-2) */
  const N = mk([pot('o1'), pot('o2')]); const n6 = next(N, S => { S.firstPlay.beansprout.pots.forEach(p => { p.startedOnDay = 15; p.idleSinceDay = 15; }); for (const id of ['n1', 'n2']) S.firstPlay.beansprout.pots.push(pot(id, { sown: false, harvestCount: 0 })); });
  assert.deepEqual(n6, ['busy:sow', '시루 둘에 씨앗을 심고 물을 줬다.'], '⑥ ' + JSON.stringify(n6));
  /* ⑥-2 p79 — 어제 놓은 새 시루 둘(안 거둠)에 물 · 오늘 새 시루 둘은 빈 채 → place_sow 0 · 어제 심었든 오늘 심었든 */
  for (const [idle, line] of [[14, '시루 둘에서 콩나물이 자라기 시작했다.'], [15, '시루 둘에 씨앗을 심고 물을 줬다.']]) {
    const N2 = mk([pot('y1', { harvestCount: 0 }), pot('y2', { harvestCount: 0 })]);
    assert.deepEqual(next(N2, S => { S.firstPlay.beansprout.pots.forEach(p => { p.startedOnDay = 15; p.idleSinceDay = idle; }); for (const id of ['n1', 'n2']) S.firstPlay.beansprout.pots.push(pot(id, { sown: false, harvestCount: 0, idleSinceDay: 15 })); }), ['busy:sow', line], '⑥-2 ' + idle);
  }
  /* ⑥-3 셋을 새로 놓고 둘만 심고 물 → 새것 셋이 곧 maybe 셋이라 «시루 둘을 새로 놓고 …»(둘 = 심고 물 준 수) */
  const N3 = mk([pot('o1', { startedOnDay: 13 })]); assert.deepEqual(next(N3, S => { for (const id of ['n1', 'n2', 'n3']) S.firstPlay.beansprout.pots.push(pot(id, { sown: id !== 'n3', harvestCount: 0, idleSinceDay: 15, ...(id !== 'n3' ? { startedOnDay: 15 } : {}) })); }), ['busy:place_sow', '시루 둘을 새로 놓고 씨앗을 심어 물을 줬다.'], '⑥-3');
  /* ⑥-4 p80 — 이삿짐: 어제 심고 물을 못 준 시루를 오늘 꺼내 놓고 물(idleSinceDay 가 오늘로 덮임) → «씨앗을 심고» 0(하나 · 둘) · 사진 bx 왕복 */
  for (const k of [1, 2]) {
    const X = St({ bean: Array.from({ length: k }, (_, i) => ({ id: 'x' + i, slotId: null, at: null, sown: true, startedOnDay: null, idleSinceDay: 14, moveBox: true, harvestCount: 0 })) }); X.day = 15; const WX = openDay(X); WX.once = { ...PAST };
    const bk = D.unpackDiaryWork(JSON.parse(JSON.stringify(D.packDiaryWork(WX)))); assert.equal(bk.wip.snap.f.bx, k, 'bx 왕복'); X.diaryWork = bk;
    const got = next(X, S => { S.firstPlay.beansprout.pots.forEach((p, i) => { delete p.moveBox; p.slotId = 's_x' + i; p.startedOnDay = 15; p.idleSinceDay = 15; }); });
    assert.deepEqual(got, k === 1 ? ['one:sow', '시루 하나에서 콩나물이 자라기 시작했다.'] : ['busy:sow', '시루 둘에서 콩나물이 자라기 시작했다.'], '⑥-4 ' + JSON.stringify(X.diary));
  }
  /* ⑦ 세이브 왕복에 번호가 실린다 · 옛 줄(번호 없음)은 첫 꼴 */
  assert.deepEqual(D.packDiary([{ d: 1, k: 'busy:sow', a: { p: '시루', n: 3, c: '콩나물', v: 2 } }, { d: 2, k: 'busy:sow', a: { p: '시루', n: 3 } }]).map(D.diaryTextOf), ['씨앗을 시루 셋에 나눠 심고 물을 줬다.', '시루 셋에 씨앗을 심고 물을 줬다.']);
});
/* ★ 12-25 mw1 — 야옹 한 줄(plan-b15-text §13-8) */
await check('㉶ 야옹 — 첫 방문 나흘 뒤 · 되풀이 줄 날만 · 판에 한 번 · 거둠 · 바쁜 날 · 처음 줄은 안 밀어냄 · 둘째 방문 · 이사 뒤 0 · 왕복', () => {
  const PAST = { 'first:moni': -1, 'first:siru': -1, 'first:siru2': -1, 'first:sow:beansprout': -1, 'first:order': -1, 'first:harvest': -1 };
  const pot = (id, o = {}) => ({ id, slotId: 's_' + id, sown: true, harvestCount: 1, ...o });
  const mk = (day, bj, n = 1) => { const S = St({ bean: Array.from({ length: n }, (_, i) => pot('b' + i)) }); S.day = day; S.stamina = { ...(S.stamina || {}), spentToday: 0 }; S.tutorial.bjEvents = bj; const W = openDay(S); W.once = { ...PAST }; return S; };
  const next = (S, set = () => {}) => { set(S); D.diaryCloseDay(S, {}); const L = S.diary.filter(e => e.d === S.day).map(e => e.k); S.day++; return L.join('+'); };
  const water = S => S.firstPlay.beansprout.pots.forEach(p => { p.startedOnDay = S.day; p.idleSinceDay = S.day; });
  const reap = S => S.firstPlay.beansprout.pots.forEach(p => { p.harvestCount++; });
  const A = mk(9, { seen: { cat1: 6 }, choice: {} });
  assert.deepEqual([next(A), next(A, water), next(A)], ['quiet:a', 'see:cat_meow', 'quiet:b'], '때 · 한 번 ' + JSON.stringify(A.diary));
  assert.equal(D.diaryTextOf(A.diary[1]), '골목에서 야옹 소리가 났다. 그 고양이였을까?');
  assert.deepEqual(D.packDiary(JSON.parse(JSON.stringify(A.diary))).map(e => e.k), ['quiet:a', 'see:cat_meow', 'quiet:b'], '왕복');
  const B = mk(12, { seen: { cat1: 6 }, choice: {} }); assert.deepEqual([next(B, reap), next(B)], ['harvest:beansprout', 'see:cat_meow'], '거둔 날');
  const C = mk(12, { seen: { cat1: 6 }, choice: {} }, 2); assert.deepEqual([next(C, water)], ['busy:sow'], '바쁜 날');
  assert.equal(next(mk(12, { seen: { cat1: 6, cat2: 11 }, choice: {} })), 'quiet:a', '둘째 방문 뒤');
  assert.equal(next(mk(12, { seen: {}, choice: {} })), 'quiet:a', '첫 방문 전'); assert.equal(next(mk(12, null)), 'quiet:a', '사건 칸 없음');
  const M = mk(12, { seen: { cat1: 6 }, choice: {} }); M.tutorial.movedOut = true; assert.ok(!next(M).includes('cat_meow'), '이사 뒤');
});
/* ★ 12-26 y4 — 첫 열흘 빈 날 줄(diary §diaryFirst10Line) */
await check('㉷ y4 첫 열흘 — 고양이 이튿날(고른 쪽으로 갈림) · 둘째 바퀴 사흘째(비 온 밤 갈림) · 밤비 · 대신한 열쇠 a.x · 둘째 수확 뒤 · 이사 뒤 0 · 왕복', () => {
  const PAST = { 'first:moni': -1, 'first:siru': -1, 'first:siru2': -1, 'first:sow:beansprout': -1, 'first:order': -1, 'first:harvest': -1 };
  const mk = (day, { hc = 1, age = 1, bj = null } = {}) => { const S = St({ bean: [{ id: 'b0', slotId: 's_b0', sown: true, harvestCount: hc }] }); S.day = day; S.firstPlay.beansprout.harvestCount = hc; S.firstPlay.beansprout.ageDays = age; S.stamina = { spentToday: 0 }; S.tutorial.bjEvents = bj; const W = openDay(S); W.once = { ...PAST }; return S; };
  const next = S => { D.diaryCloseDay(S, {}); const e = S.diary.filter(x => x.d === S.day).pop(); S.day++; return e || null; };
  const cat = c => mk(7, { bj: bj({ seen: { cat1: 6 }, choice: c == null ? {} : { cat1: c } }) });
  assert.equal(D.diaryTextOf(next(cat(0))), '멸치를 먹고 간 고양이가 자꾸 생각났다.');
  assert.equal(D.diaryTextOf(next(cat(1))), '방을 들여다보던 고양이가 자꾸 생각났다.'); assert.equal(D.diaryTextOf(next(cat(null))), '방을 들여다보던 고양이가 자꾸 생각났다.');
  assert.equal(D.diaryTextOf(next(mk(9, { age: 3 }))), '창턱에 볕이 들었다. 밤에는 빗소리가 났다.');   /* Day 10 아침 = 간밤에 비 */
  assert.equal(D.diaryTextOf(next(mk(11, { age: 3 }))), '창턱에 볕이 드는 걸 한참 봤다.');
  const N = mk(4, { hc: 0, age: 4 }), e1 = next(N); assert.deepEqual([e1.k, e1.a.x], ['see:night_rain', 'quiet:a']); assert.equal(next(N).k, 'quiet:b', '대신한 열쇠도 선 것으로 센다');
  assert.equal(next(mk(9, { hc: 2, age: 3 })).k, 'quiet:a', '둘째 수확 뒤'); assert.equal(next(mk(1, { hc: 0, age: 1 })).k, 'quiet:a', 'Day 3 앞 비');
  const M = mk(9, { age: 3 }); M.tutorial.movedOut = true; assert.ok(!/^see:(sill_sun|night_rain)$/.test((next(M) || {}).k || ''), '이사 뒤');
  const L = D.packDiary(JSON.parse(JSON.stringify([next(cat(0))]))); assert.equal(D.diaryTextOf(L[0]), '멸치를 먹고 간 고양이가 자꾸 생각났다.', '왕복');
});
/* 12-26 y11 — 깃털 줄의 고양이 이름 */
await check('㉸ 깃털 줄 — 고른 이름으로 · 이름 없이 적힌 줄은 «그 고양이» · 왕복', () => {
  const lineOf = choice => { const S = St(); S.day = 60; S.tutorial.bjEvents = { seen: { cat3: 50, catgift: 60 }, choice }; const L = D.diaryEv2Line(S, [{ k: 'quiet:a' }], 60).map(e => ({ d: 60, ...e }));
    assert.equal(L[0].k, 'ev:catgift'); assert.equal(L[0].a.x, 'quiet:a'); return D.packDiary(JSON.parse(JSON.stringify(L))).map(D.diaryTextOf)[0]; };
  assert.equal(lineOf({ cat3: 0 }), '창밖에 깃털이 하나 놓여 있었다. 볕이였을까?');
  assert.equal(lineOf({ cat3: 1 }), '창밖에 깃털이 하나 놓여 있었다. 식빵이였을까?');
  assert.equal(D.diaryTextOf({ d: 60, k: 'ev:catgift', a: { x: 'quiet:a' } }), '창밖에 깃털이 하나 놓여 있었다. 그 고양이였을까?');
});
let fail = 0;
for (const [st, name, msg] of results) { if (st === 'FAIL') fail++; console.log(`${st}  ${name}${msg ? '\n      → ' + msg : ''}`); }
console.log(fail ? `\ntest_diary: 빨강 ${fail}` : '\ntest_diary: 다 통과');
process.exit(fail ? 1 : 0);
