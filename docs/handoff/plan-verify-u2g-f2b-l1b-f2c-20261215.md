# U2-g · F2-b · L1-② · F2-c 기획 대조 — 935beb26 · 4d6f1423 · 5c5ecd98 · 5034c68f (plan → core · 총괄 · 2026-12-15)

- 맡김: 총괄 12-15 14:04 «core 가 올리는 덩이마다 ③ byeot-plan-verify 대조» · core 17:56 일곱 덩이 push(11a1fcc0 → 5034c68f). 앞 셋(U2 나머지 · U12 · L1-①)은 plan-verify-u2-u12-l1-20261215.md(57e8dad6)다.
- 대조 기준
  - U2-g: 총괄 12-15 13:02 · 13:04 가름(«읽는 창» 손가락 쉼) · plan-verify-f2-20261215.md §6 ①(일기 창 손가락 덧)
  - F2-b: plan-f2b-diary-repeat-20261215.md(3eb34bed) §1 · §2 ㉡ · §3 · §4 · §5
  - L1-②: plan-unbuilt-ledger-20261215.md §7-1 · §7-2 · §7-3
  - F2-c: plan-f2c-cutting-diary-20261215.md(11a1fcc0) §2 · §4 · §5
- 뜬 판: `git show <해시>:<파일>` 로 떠서 읽었다. 작업 트리는 안 봤다. 줄 번호는 그 해시의 것이다.

## 0. 결과

- 네 덩이 다 **어긋남 0.**
- 명세 밖 덧 둘(F2-b 첫 판매 날 · F2-c 칸이 선 세이브의 «처음»)은 plan 이 보기에도 맞다(§2 · §4).
- plan 이 이 커밋에서 고친 것 하나: «F2 글 표» quiet 줄 설명(core 17:56 알림 · §2).
- plan 명세가 틀린 곳 하나: L1-② 7-1 잴 차례 ㉯ 의 전제(§3).

## 1. U2-g — 935beb26

| 명세 | 게임(935beb26) | 맞음 |
|---|---|---|
| 읽는 창(고를 것 없이 닫기 · 쪽 넘김만)이 떠 있는 동안 손가락이 닫기 단추를 짚지 않는다 · 닫으면 제 차례 | #monthPanel 2567 · #diaryPanel 2599 · #questPanel 2686 에 `data-read="1"` · updateHint 7242 `pop.dataset.read === '1'` 이면 `hintAt(null, null)` | ✓ |
| 할 일 창의 살아 있는 [내 집 마련하기]는 그대로 짚는다(8C3) | 그 갈래(7237~7239)가 7242 보다 먼저 | ✓ |

- 값 0 · 글 0.
- 자(커밋 글로 봄): tools/probe_u2g_read_finger.mjs(새 · 작업 전 fm203 빨강 6 → fm206 통과).
- 덧: Day 1 저절로 뜨는 첫 달 가계부도 이제 손가락이 없다. 총괄 가름대로다. 비판 9판(67354916 · U2-g 전)은 Day 1 가계부를 «목표와 시계가 첫날에 생긴다»로 잘 읽었다(② · A_013). 손가락 없이도 읽히는지는 다음 비판 판에서 본다.

## 2. F2-b — 4d6f1423

| 명세 | 게임(4d6f1423 · src/game/diary.js) | 맞음 |
|---|---|---|
| §1 A(1 무리)가 있으면 A 다 + F(4 무리) 다 · 없으면 N 한 줄 + F 다 | §diaryPickDay | ✓ |
| §1-3 R = harvest:* · sell_crop · sky:* · quiet:* · 최근 7일(d−7 … d−1)에 섰으면 쉼 · 다 쉬면 가장 오래전(같으면 표 차례) · 고른 줄이 R 이고 F 가 있으면 뺌 | diaryIsRepeat · DIARY_REST_DAYS 7 · diaryRecentKeys(S.diary 끝에서 거슬러 읽음 · 새 세이브 칸 0) | ✓ |
| §1-4 조용한 날 줄은 방을 안 가림 · 짝홀 걷음 | 9 무리 갈래에서 `quiet:a` · `quiet:b` 둘 다 후보 · 돌려 쓰기는 §diaryPickDay | ✓ |
| §2 ㉡ 새 열쇠 넷(글 · 무리 · 차례) | DIARY_KO · DIARY_GROUP(room 6 · best 6 · first · count 4) | ✓ |
| ㉡ count:harvest 고비 50 · 100 · 200 · 300 · 500 · 그 뒤 500마다 · 콩나물 30 은 count:harvest30 | HARVEST_MARKS · diaryHarvestMarkIn | ✓ |
| ㉡ room:harvest 방 = homeOwned 면 내 집 · movedOut 면 원룸 · 칸이 그 방에 들어온 뒤 생겼으면 그 방 작물을 미리 채움 | diaryRoomOf · diaryEnsure rooms · diaryCountDay | ✓ |
| ㉡ best:harvest full 일기 · 하루 중간 판 아님 · 하루 ≥ 3 · 센 최고보다 많음 · 최고는 새로 세되 줄은 안 씀 | `W.full === 1 && !wip.part && dayN >= 3 && dayN > W.best` · diaryCountDay 가 최고를 늘 셈 | ✓ |
| ㉡ 일기 칸 셋을 세이브가 싣는다 | packDiaryWork 가 rooms(있을 때) · best · full 을 싣고 unpack 도 같은 함수 | ✓ |
| §3 같은 날 줄이 여럿이면 쪽 머리 한 번 | game.html drawDiaryPanel `rows[i - 1].d === e.d` 면 머리 0 | ✓ |
| §5 «F2 글 표»에 새 넷을 글자 그대로 · 표 차례 자리에 | plan-ui-fun-20261103.md 새 줄 넷 | ✓ |

- 글 표 대조: «F2 글 표»에서 열쇠 하나짜리 줄을 python 으로 읽어 diary.js DIARY_KO 와 댔다(4d6f1423 26줄 · 5034c68f 31줄). 새 아홉(F2-b 넷 · F2-c 다섯)을 포함해 글자 · 차례 · 무리가 다 같다. 열쇠 여럿 줄은 이번에 안 바뀌어 plan-verify-f2 대조 그대로다.
- 값 0 · 고아 캐논: 새 글 넷 grep 고아|엄마 0.
- 명세 밖 덧(core · 총괄 14:09 받음): 첫 판매 날 고른 줄이 sale:* 면 뺀다.
  - plan 판단: 맞다. F2 글 표 sale:* 줄의 «첫 판매 날은 4가 이긴다»를 F2-b 뒤에도 지킨다. 안 그러면 «처음으로 식물이 팔렸다.» 밑에 «삽수가 팔렸다.»가 같은 일을 또 적는다.
  - 다른 줄을 잃지 않는다. sale:* 보다 차례가 낮은 후보는 R(거둠 · 팔기 · 하늘 · 조용) 뿐이고, F 가 있는 날이라 어차피 빠진다.
- plan 이 이 커밋에서 고친 것: «F2 글 표» quiet 줄 설명(plan-ui-fun 473). 옛 «반지하 · 짝수 날 a · 홀수 날 b» → «그날 후보가 모두 되풀이 열쇠인 날 · 방을 안 가림 · 둘을 돌려 씀». 글 칸은 그대로라 test_diary ㉠ 이 읽는 몫은 안 바뀐다. 고친 표로 `node tools/test_diary.mjs` exit=0(다 통과)을 봤다.
- 비판 9판(67354916 · F2-b 전) ⑤-1 과 닿는 곳: F2-b 뒤에도 반지하 앞날처럼 후보가 조용한 날 둘뿐인 날은 a · b 가 번갈아 선다. 규칙대로이고 총괄 14:09 «조용한 날 두 줄 몫은 그대로»와 같다. 반지하 «처음» 줄을 넓히는 일은 비판 9 가름에서 따로 낸다.
- growth 다시 재기(커밋 글 · growth-f2-diary «다시 재기»)가 §6 목표 수(가장 잦은 글 ≤ 25% · 한 쪽 다른 글 ≥ 4 · 원룸 하늘 > 0)를 본다. plan 은 수를 안 쟀다.

## 3. L1-② — 5c5ecd98

| 줄 | 명세 | 게임(5c5ecd98) | 맞음 |
|---|---|---|---|
| 7-1 | 육종 시작 배너 밑 «기록장은 [상점]에 있습니다» | startBreedNow banners sub | ✓ |
| 7-2 ㉠ | 화분 줄(HTML 그대로) | 가방 안내 lines.push(9953~9954) | ✓ |
| 7-2 ㉡ | 첫 플레이 막힘이면 «화분 칸은 몬스테라가 온 뒤에 놓을 수 있습니다 — …» · 문은 `fp.enabled && !fp.monstera.arrived` | potBlocked(9946) | ✓ |
| 7-2 ㉢ | 시루 줄은 `spare ∨ trays ∨ boxed` 만 · trays 는 spareContainerOf('musun') | `!lines.length` 걷음 · trays 셈 바뀜 | ✓ |
| 7-2 차례 | 시루 → 몬스테라 · 삽수 → 화분 → 식물등 | 몬스테라 · 삽수 push → 화분 push → 식물등 push → 시루 unshift | ✓ |
| 7-3 | 칼라테아 [자세히] «… 너무 어두워도 멈춥니다 — 자라는 빛은 7일 평균 {min}~{max}이고, 그 안이면 잎이 펴집니다.» · 수는 thresholdsOf · 못 읽으면 앞 두 마디 | detail 칼라테아 갈래 · `SPC.speciesRules().thresholdsOf(q.plant)` · 못 읽으면 두 마디 | ✓ |

- 글: 보이는 글이 명세 칸과 같다. 7-3 은 «2~8이고,»를 `white-space:nowrap` 한 덩이로 묶었다(꺾임만 · 글 같음 · core 주석 ㉲).
- 줄 수(core 잼): 화분 줄 3 · 3 · 시루 줄 2(390) · 3(360) · 칼라테아 문단 2(390) · 3(360). 명세 ㉳ «화분 줄 수가 시루 줄과 같거나 하나 많다»에 맞다. 칼라테아는 plan 어림(3 · 3)보다 390 에서 한 줄 짧다.
- 값 0 · 새 글 grep 고아|엄마 0.
- 자(커밋 글로 봄): tools/probe_l1b_text.mjs(새 · 390 · 360 · 작업 전 fm206 빨강 24 → fm207 통과). F 판 손질(화분 재고 +1)은 사람이 [상점]에서 화분을 사는 길과 같은 꼴이라고 커밋 글이 적었다.
- plan 명세가 틀린 곳: 7-1 잴 차례 ㉯ «진로를 바꿔 육종으로 온 판: 같은 배너». 그 길은 career_switch.json 배너를 쓴다(core 커밋 글). 그래서 그 판에는 «기록장은 [상점]에 있습니다»가 없다. 거짓은 아니고 빠진 안내다. 기록장 찾기는 U8 · U15 몫으로 둔다.

## 4. F2-c — 5034c68f

| 명세 | 게임(5034c68f · src/game/diary.js) | 맞음 |
|---|---|---|
| §2 글 다섯 · 무리(first:repot · first:cut_leaf 4 · cutleaf:varie 3 · cut:root · cut:repot 6) · R 에 cut:root · cut:repot | DIARY_KO 74 · 80 · 81 · 100 · 101 · DIARY_GROUP cut 6 · cutleaf 3 · diaryIsRepeat | ✓ |
| §2 차례: cutleaf:varie 는 leaf:shown 뒤 · first:repot · first:cut_leaf 는 first:root 바로 뒤 · cut:* 는 room · best:harvest 뒤 | 73~74 · 79~81 · 98~101 | ✓ |
| §4 first:repot = 그날 분갈이(pottedOnDay) | `potDays.includes(d) && !potDays.some(x => x < d)` · pottedOnDay 는 repotCutting(propagation.js 2266) 한 곳에서만 선다 — 화분 직삽 삽수에는 안 선다 | ✓ |
| §4 first:cut_leaf · cutleaf:varie = §diaryTurn 이 밤사이 cutting_leaf 를 새 날 쪽지로 · 무늬는 GRADE_KO 등급만 · 등급 없으면 줄 0 | diaryTurn 쪽지 `first:cut_leaf {n}` · `cutleaf:varie {r, x}` · 후보는 r 만 | ✓ |
| §4 «또»는 first:* 가 그 전에 선 뒤만 | `once[...] != null && once[...] !== d` | ✓ |
| §4 seedOnce: 화분에 든 삽수가 있으면 first:repot 지난 것 · grewLeaves > 0 이면 first:cut_leaf 지난 것 | seedOnce 두 줄 | ✓ |
| §2 «F2 글 표»에 다섯 줄 | plan-ui-fun 새 줄 다섯(§2 표 대조 · 위) | ✓ |

- 값 0 · 배너 0(명세 §3 ㉮) · 새 글 grep 고아|엄마 0(명세 때 셈).
- 명세 밖 덧(core): 칸이 이미 선 F2 · F2-b 세이브는 새 열쇠를 seedOnce 로 못 채운다. 그래서 «처음»은 그 전 흔적이 없을 때만 적는다(전에 분갈이한 삽수 · 그 밤 난 수보다 많은 삽수 잎). plan 판단: 맞다. 거짓 «처음» 대신 줄 하나를 잃는 쪽이고, 명세 §5 «거짓 0» 그대로다.
- 덧(확신 낮음 · 고칠지는 core): first:cut_leaf 의 «그 전 잎» 셈(grew)은 지금 S.cuttings 만 본다. 칸이 선 옛 세이브에서 잎 난 삽수를 이미 팔았다면, 다음 삽수 첫 잎 날 «처음»이 설 수 있다. 판다고 한 일이 F2-c 전에 있어야 하는 드문 꼴이다. 막으려면 first:root 의 seedOnce 처럼 판 삽수 수(eb.cut > 0)도 «지난 것»으로 볼 수 있다.
- 하네스 한 판(core · humanQ g 410일): first:root 172 · first:repot 180 · first:cut_leaf 224 · cutleaf:varie 224(산반) · cut:root 7 · cut:repot 0. 명세 잴 차례 ㉮ ~ ㉱ 의 판 수 몫(첫 뿌리 날 대사 없는 판 수 등)은 growth 다시 재기 몫이다.

## 5. 확신이 낮은 줄

- 네 덩이 모두 판에서 걷지 않았다. 자 · 회귀 결과는 커밋 글로만 봤고 기록 파일은 안 열었다.
- F2-b · F2-c 의 판 수(가장 잦은 글 · 하늘 줄 · 삽수 줄 빈도)는 growth 다시 재기를 기다린다.
- U2-g 덧(첫 가계부 손가락 0)은 사람이 어떻게 읽는지 안 쟀다.
