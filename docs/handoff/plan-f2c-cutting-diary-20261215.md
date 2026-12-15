# F2-c 삽수 일기 줄 — 명세 (plan → core · growth · 2026-12-15)

- 맡김: 총괄 12-15 15:31. «삽수 뿌리 · 삽수 잎 … F2-c 로 세워 주세요(값 0 · 💠 Q31 과 따로). 범위: 일기 줄만 먼저.»
  - 넷: 삽수 뿌리 내림(첫 한 번 · 그 뒤는 F2-b 되풀이 거름 따름) · 삽수 첫 잎 · 삽수 무늬 잎 · 화분으로 옮김.
  - 배너는 «판 전체에서 처음 뿌리 내린 날» 한 번만 후보로 둔다.
- 코드 기준: HEAD e041d43a. `src/game/diary.js` · `src/game/propagation.js` · `src/game/loop.js` 는 67354916(F2)과 같다(`git diff --stat` 빈 줄). 줄 번호는 모두 이 커밋 기준이다.
- core 차례(총괄 15:31): L1-② 뒤. F2-b(plan-f2b-diary-repeat-20261215) 위에 얹는다. 고르기 규칙(A · F · N · R 7일 쉼)은 F2-b 그대로 쓴다.
- 값 0. 돈 · 체력 · 씨앗 · 빛 · 자람 · 삽수 시계 · 할 일 · 대사 차례를 안 건드린다. 바뀌는 것은 일기 열쇠 · 고르기 후보 · 일기 칸뿐이다. 게임(game.html) · 하네스 손은 0 이다.
- Q33(e041d43a) §2 의 «삽수 뿌리는 일기 0» 은 거짓이었다. 이 커밋에서 그 칸을 고친다. 삽수 뿌리는 판에서 처음 한 번 `first:root`(diary.js 67 · 271)로 이미 적힌다.

## 0. 한 줄로

- 판에서 처음 하는 분갈이 · 삽수 첫 잎은 «처음» 줄(무리 4)로 그날 늘 적는다.
- 삽수에 무늬 잎이 나면 등급과 함께 적는다(무리 3 · 화분 잎 드러남과 같은 낱말).
- 둘째 뿌리 · 둘째 분갈이부터는 «또» 줄(무리 6)로 적되 F2-b 되풀이 거름(이레에 한 번)을 따른다.
- 배너는 새로 두지 않는다. 판 처음 뿌리 날에는 할 일 끝 대사가 이미 선다.

## 1. 엔진 대조 — 삽수가 바뀌는 자리

| 일 | 엔진 자리(propagation.js) | 남는 칸 · 사건 | 하루의 어느 때 | 게임 손 · 하네스 손 | 지금 화면 |
|---|---|---|---|---|---|
| 뿌리 내림 | `stepCuttings` 2011 · 2052~2073 — `rooting` 이 `rootDays` 를 채우면 물꽂이는 `rooted`(2062), 화분 직삽은 곧 `established`(2067) | `rootedOnDay = S.day`(2053) · 사건 `cutting_rooted`(2063) · `cutting_established`(2069) | 밤사이. loop `nextDay` 가 일기를 닫고(1168) `S.day++`(1169) 뒤 삽수를 돌린다(1332) → 새 날 몫 | 둘 다 `nextDay` 한 길(probe_branches 44 · 339) | 판 처음 한 번만: 일기 `first:root`(diary.js 67 · 271) · 할 일 끝 대사(아래 §3 ㉣). 둘째부터 0 |
| 분갈이(물꽂이 → 흙) | `repotCutting` 2200~2276 | `pottedOnDay = S.day`(2266) · `status = 'established'` · 사건 없음(로그만) | 그날 손 → 그날 몫 | 게임 `reallyRepot` game.html 9236~9240(배너 «삽수를 분갈이했습니다») · 하네스 probe_branches 473 · 573(혹 난 삽수) | 배너뿐 · 일기 0 |
| 새 잎 | `stepCuttings` 2086~2126 — `established` 이고 빛 든 날만 · 20일마다(`CUTTING_LEAF_DAYS` 1008 = 물꽂이 `nodeDays`) | 무늬 굴림 2099 · 등급 2110(무늬가 아니거나 빛을 못 재면 `null`) · `grewLeaves` 2115 · 사건 `cutting_leaf { variegated, grade }` 2119 | 밤사이 → 새 날 몫 | 둘 다 `nextDay` 한 길 | 0(game.html · dialogue.js · diary.js 에 `cutting_leaf` 받는 줄 0) |
| (덧) 가방 · 방 밖 | 하루가 안 간다(2028 · 2034) | — | — | — | 위 셋이 안 선다 |
| (덧) 다시 담기 | `putCuttingIn` 1739 · `takeCuttingOut` 1829 이 `rootedOnDay = null` | 다시 뿌리내리면 `rootedOnDay` 가 다시 선다 | — | — | — |

- 사건은 loop `attachEvents` 880 이 `turn.events` 에 싣고, loop 1590 이 그 turn 으로 `diaryTurn(S, done)` 을 부른다. 그래서 일기는 게임 · 하네스가 같은 자리에서 받는다.
- `rootedOnDay` · `pottedOnDay` 는 세이브에 실린다(save.js 467 · 469). `grewLeaves` 도 삽수 칸이다.
- 하네스는 같은 판으로 다시 잴 수 있다. 일기 기록은 F2 판과 같은 길(growth `patch_diary` · `-dq`)을 쓴다.

## 2. 열쇠 · 글 표

일기 글자는 13px(game.html 591 `#diaryRows p`)다. 줄 폭은 `.pop` 좌우 12px · `.popcard` 좌우 14px · 테 1px 를 뺀 어림 306(360) · 336(390)이다. 폭은 맑은 고딕 PIL 로 쟀다(scratchpad f2c_meas.py).

| 열쇠 | 무리 | 그날 일어난 일(엔진) | 글 | len · 13px 폭 · 줄(360/390) |
|---|---|---|---|---|
| `first:root`(그대로) | 4 | 삽수 하나라도 `rootedOnDay === d`(diary.js 271) | 삽수가 처음 뿌리를 내렸다. | 15 · 161 · 1/1 |
| `first:repot` | 4 | 삽수 하나라도 `pottedOnDay === d`. 처음 한 번(once) | 처음으로 삽수를 분갈이했다. | 15 · 169 · 1/1 |
| `first:cut_leaf` | 4 | 그 밤 `cutting_leaf` 가 하나라도 섰다(무늬 · 무지 가리지 않음). 처음 한 번 | 삽수에 처음 새 잎이 났다. | 15 · 153 · 1/1 |
| `cutleaf:varie` | 3 | 그 밤 `cutting_leaf` 가운데 `variegated` 이고 `GRADE_KO[grade]`(job_shop.js 59 — 산반 · 하프문 · 풀문)가 있는 것. 여럿이면 먼저 난 것 하나 | 삽수에 무늬 잎이 났다. {등급}이다. | «… 하프문이다.» 20 · 208 · 1/1 (산반 · 풀문 19 · 195) |
| `cut:root` | 6 · R | 삽수 하나라도 `rootedOnDay === d`이고, `first:root` 가 그 전에 섰다(once 가 d 가 아님 · −1 포함) | 삽수가 또 뿌리를 내렸다. | 14 · 148 · 1/1 |
| `cut:repot` | 6 · R | 삽수 하나라도 `pottedOnDay === d`이고, `first:repot` 가 그 전에 섰다 | 삽수를 또 분갈이했다. | 12 · 130 · 1/1 |

- 표 차례(DIARY_ORDER · F2-b 가 선 뒤 그 표 위에서)
  - 무리 3: `leaf:open` · `leaf:shown` · **`cutleaf:varie`**
  - 무리 4: `first:root` 바로 뒤에 **`first:repot` · `first:cut_leaf`**(뿌리 → 분갈이 → 첫 잎, 삽수가 지나는 차례)
  - 무리 6: F2-b 의 `room:harvest` · `best:harvest` 뒤(무리 6 끝)에 **`cut:root` · `cut:repot`**
- 무리 표(DIARY_GROUP): `cut: 6` · `cutleaf: 3` 를 더한다. 앞말이 무리를 정하므로(diary.js 107) 무늬 잎은 `cut:` 가 아닌 `cutleaf:` 로 짓는다.
- R(F2-b §1-3 되풀이 열쇠)에 `cut:root` · `cut:repot` 를 더한다. 최근 7일 S.diary 에 섰으면 그날 쉰다.
- 같은 날 무늬 첫 잎이면 `first:cut_leaf`(F · 늘 적음)와 `cutleaf:varie`(N)가 둘 다 선다. 둘 다 참이다.
- 고아 캐논: 새 글 다섯에 가족 낱말 0. 일기는 자취 줄이라 누구에게 쓰는 글이 아니다(diary.js 21).

## 3. 후보 · 고른 것 · 까닭

### ㉠ 무리

- `first:repot` · `first:cut_leaf` → 무리 4(고름).
  - 까닭: «처음» 줄이다. `first:root` 와 같은 무리다. F2-b 가 무리 4 를 그날 다 적으므로 다른 줄에 져서 사라지지 않는다.
- 무늬 잎 → 무리 3(고름). R 밖이다.
  - 까닭: 화분 잎 드러남(`leaf:*`)과 같은 등급 낱말 · 같은 무게다. 무늬가 이 판 값의 뼈다.
  - 드물다: 사람 22판 원룸 합 59 · 판마다 가운데 2, 진로 44판 가운데 5.5 · 최대 59(growth-f1-unfurl-20261104 «삽수 무늬 잎에 💠 를 둔다면»). 쉬게 할 만큼 잦지 않다.
  - 버린 것: 무리 6(단계 줄과 같은 무게). 사건 · 생일 줄에 져서 등급 기록이 사라진다.
- 둘째 뿌리 · 둘째 분갈이 → 무리 6 + R(고름).
  - 까닭: 자를 때마다 서는 식물 변화라 단계 줄과 같은 무리다. 총괄 «그 뒤는 F2-b 되풀이 거름 따름»대로 R 에 넣어 이레에 한 번만 선다.
  - 버린 것: R 밖 무리 6. 육종 판은 삽수가 잦아 거둠 줄처럼 일기를 채운다.
  - 버린 것: 무리 7 · 8. 팔기 · 거둠 줄 밑이면 거둠이 쉬지 않는 날마다 진다.

### ㉡ 낱말 — 지금 화면 글과 같게

- «분갈이»(고름). 화면이 그렇게 말한다: 배너 «삽수를 분갈이했습니다»(game.html 9240) · 단추 «분갈이»(9383) · 경고 «분갈이를 기다리는 삽수»(9437) · 할 일 칩 «🪴 분갈이»(13614).
  - 버린 것: «화분에 옮겨 심었다». 화면에 없는 말이다. 엔진 그릇 이름도 «검은 모종포트»(propagation.js 180)라 «화분»과 어긋난다.
- «병»은 새 글에 안 쓴다. 화면이 «유리병»(9240) · 그릇 이름 «유리 수경병»(171) · «물꽂이 트레이»(176)로 갈린다. 그릇을 말하면 트레이 삽수에 거짓이 된다.
- «삽수»(고름). 화면 낱말 그대로다. 그루 이름(F3)이나 속 이름(`cut_02`)은 안 쓴다. 속 이름은 화면에 안 낸다(11-03 plan §12 ㉦). 이름은 일부 삽수에만 있으므로 «삽수»가 늘 참이다.
- «또»: `first:*` 가 그 전에 섰을 때(once 날 · −1)만 후보라 늘 참이다.
- 등급 낱말: `GRADE_KO`(job_shop.js 59)다. `leaf:*` 가 쓰는 것(diary.js 204)과 같은 표라 화분 잎 줄과 한 낱말이다. 무지(`plain`) · `null` 은 표에 없어 줄이 안 선다(무지 잎에 «무늬 잎»은 거짓).

### ㉢ 무지 새 잎(둘째부터)

- 안 적음(고름). 삽수마다 20일에 한 장씩 서서 되풀이다. 총괄 범위(첫 잎 · 무늬 잎) 밖이다.

### ㉣ 배너 — «판 전체에서 처음 뿌리 내린 날»

| 후보 | 그날 화면 | 판단 |
|---|---|---|
| ㉮ 안 둠 | 일기 `first:root` + 할 일 끝 대사 | **고름** |
| ㉯ 판 처음 뿌리 날 늘 한 번 | 대사 + 배너가 같은 아침에 겹친다 | 버림 |
| ㉰ 할 일 끝 대사가 안 선 판만 | 배너가 대사 빈자리만 채운다 | 잴 차례 뒤 다시 |

- 까닭(㉮): 판 처음 뿌리 날에는 거의 늘 할 일 끝 대사가 선다.
  - 반지하: `first_cut` 끝(quest.js 767 · 물꽂이 삽수가 뿌리내림) → «뿌리가 났어. 진짜로.»(dialogue.js 1151~1155). 무늬 삽수면 `varie_bright` 끝(quest.js 844) → «뿌리를 냈네.»(1207~1211).
  - 원룸: `oneroom_root_bright` 끝(quest.js 1059~1060) → «뿌리냈네. 밝은 데서 낸 것일수록 값이 돼.»(1267~1269).
  - 자르기 문(무늬 다 자란 잎 2)과 `first_cut` 이 여는 문이 같은 수다(quest.js 766 · cutBlockedReason). 그래서 첫 삽수는 그 할 일이 열린 뒤에만 생긴다.
  - 배너를 더하면 같은 아침에 #event 차례만 늘어난다.
- 빈틈: 첫 삽수를 화분 직삽(잎 여러 장 · 24일)으로만 꽂은 판이다. `first_cut` 은 물꽂이만 셈(767)이라 그날 대사가 없을 수 있다. 일기 `first:root` 는 선다. 판 수는 아래 잴 차례 ㉯ 다.

## 4. core 손 (diary.js 안에서만)

1. `DIARY_KO` 에 열쇠 다섯을 §2 표 차례 자리에 넣는다. `DIARY_GROUP` 에 `cut: 6` · `cutleaf: 3`.
2. `diaryTurn(S, turn)`(diary.js 213): `turn.events` 의 `cutting_leaf` 를 읽어 쪽지를 적는다.
   - 그 밤 하나라도 있으면 `first:cut_leaf` 표지 쪽지 한 장(그 밤 한 번 · 쪽지는 32장까지라 잎마다 적지 않는다).
   - `variegated` 이고 `GRADE_KO[grade]` 가 있으면 `cutleaf:varie` 쪽지 `{ r: GRADE_KO[grade], x: grade }`(첫 하나). `r` · `x` 는 `cleanArgs`(354) 가 싣는 칸이다.
3. `diaryCandidatesOf`(231)
   - 무리 3: 쪽지의 `cutleaf:varie` 첫 하나를 `leaf:*` 뒤에 add.
   - 무리 4: `first('first:repot', cuts.some(c => c && c.pottedOnDay === d), cuts.some(c => c && Number.isInteger(c.pottedOnDay)))` · `first('first:cut_leaf', 쪽지에 first:cut_leaf, cuts.some(c => c && (c.grewLeaves || 0) > 0))`.
   - 무리 6: `once['first:root'] != null && once['first:root'] !== d && cuts.some(c => c && c.rootedOnDay === d)` 이면 `cut:root`. `cut:repot` 도 같은 꼴(`first:repot` · `pottedOnDay`). 무리 4 의 `first()` 가 먼저 돌아야 once 가 찬다(지금 코드 차례 그대로 4 → 6).
4. `seedOnce`(160 · 옛 세이브): 어느 삽수든 `potted` 면 `first:repot` 지난 것 · `grewLeaves > 0` 이면 `first:cut_leaf` 지난 것.
   - 옛 판에서 화분 직삽과 분갈이를 못 가르므로 `potted` 로 넓게 잡는다. 줄을 하나 잃는 쪽이다(거짓 «처음» 대신).
5. F2-b 의 R 에 `cut:root` · `cut:repot` 를 더한다.
6. plan-ui-fun «#### F2 글 표»에 다섯 줄을 같은 커밋으로 옮긴다(test_diary ㉠ 이 표와 `DIARY_KO` 를 글자째 견줌 · F2-b 와 같은 손). plan 은 core 가 짓기 전에 그 표를 안 고친다.
7. test_diary 에 넣을 것
   - 다섯 열쇠의 선 날: 밤사이 둘(뿌리 · 잎)은 새 날 · 분갈이는 그날.
   - `cut:root` 는 `first:root` 날엔 안 섬.
   - 가방 삽수는 안 섬.
   - 등급 `null` · `plain` 이면 `cutleaf:varie` 안 섬(`first:cut_leaf` 는 섬).
   - 옛 세이브 `seedOnce`.
   - R 7일 쉼.

## 5. 참인 조건

- 몬스테라 삽수(`S.cuttings`)만 다룬다. 새 종 삽수(스킨답서스 `sc_rooted` 등 · species 모듈)는 따로 대사가 있고(dialogue.js 2062 · 3470) 이 명세 밖이다.
- 뿌리 · 잎은 밤사이 일이라 아침에 사람이 보는 날 줄에 든다(diary.js 13 규칙 그대로). 분갈이는 사람 손이라 그날 줄이다.
- 그날 팔린 삽수는 상태에서 빠져 `cut:*` 줄이 안 설 수 있다. 빠지는 쪽이라 거짓은 아니다.
- 수를 안 쓴다(몇 번째 · 몇 개 없음). «또»는 한 번 이상이면 참이다.
- 화면 · 배너 · 대사 · 할 일 · 체력 · 시계 손 0. 일기 창은 그대로다.

## 6. Q33 바로잡음 (같은 커밋)

- `docs/handoff/ask-doctor-q33-empty-days-20261215.md` §2 «식물 변화» 칸과 그 밑 읽는 법 한 줄을 고친다.
  - 옛: «삽수 뿌리 · 삽수 잎은 받는 대사 · 배너 · 일기 줄이 없다».
  - 새: «삽수 뿌리는 판에서 처음 한 번만 적힌다(일기 `first:root` · 할 일 끝 대사) · 둘째 뿌리부터 · 삽수 잎 · 분갈이는 일기 줄이 없다 → F2-c».
  - 까닭: 사건 id(`cutting_rooted`)로만 grep 하고 `rootedOnDay` 로 거는 `first:root` 를 놓쳤다(plan 15:35 총괄에게 알림).

## 7. 잴 차례

- ㉮ growth: F2-c 가 지어진 뒤 F2 와 같은 66판.
  - 새 줄 다섯이 선 날 수.
  - Q33 뜻 원룸 «새 일 있는 날» % · 빈 날 최장(`first:repot` · `first:cut_leaf` 는 «처음 열쇠»에 든다).
  - 한 쪽 같은 글 · R 쉼.
- ㉯ growth: 판 처음 뿌리 날(`first:root` 날)에 할 일 끝 대사(`first_cut` · `varie_bright` · `oneroom_root_bright`)가 안 선 판 수. 0 이 아니면 배너 ㉰ 를 다시 올린다.
- ㉰ core: test_diary §4-7.
- ㉱ plan: 지은 뒤 F2 글 표와 `DIARY_KO` 를 대조한다(③ verify).
