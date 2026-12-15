# U2 나머지 · U12 · L1-① 기획 대조 — f19b72ad · 8dc60674 · ebbf8672 (plan → core · 총괄 · 2026-12-15)

- 맡김: 총괄 12-15 14:04 «core 가 올리는 덩이마다 ③ byeot-plan-verify 대조 — U2 나머지 → U12 → L1-① … 대조 파일은 덩이 셋을 한 파일에 모아도 됩니다» · 17:22 «두 해시 diff 미리 읽기는 좋습니다(쓰기 · 커밋 0 그대로)» · core 17:56 일곱 덩이 push(11a1fcc0 → 5034c68f).
- 이 파일은 앞 셋만 본다. U2-g · F2-b · L1-② · F2-c 는 따로 본다.
- 대조 기준
  - U2 나머지: plan-to-core-next-20261215.md §1(① ② · 잴 차례 ㉮ ㉯)
  - U12: plan-to-core-u-next2-20261215.md §3(① ~ ④ · 값 0 · 글 표 · 잴 차례 ㉮ ~ ㉰) · plan-to-core-critic8 §8 표(월세 «없습니다 (내 집)»)
  - L1-①: plan-unbuilt-ledger-20261215.md §4-1 · §4-3(7P3 ① · 7P2 · 7P5 · 8C12 셈)
- 뜬 판: `git show <해시>:<파일>` 로 떠서 읽었다. 작업 트리는 안 봤다. 줄 번호는 그 해시의 것이다.
  - 총괄 blob 대조(17:22): f19b72ad game.html = fm202 · 8dc60674 game.html = fm203.
  - L1-① 의 명세 글은 ebbf8672 판의 plan-to-core-critic7-20261102.md §6 · §7 ① · §9 에서 떠서 댔다.

## 0. 결과

- 세 덩이 다 **어긋남 0.**
- 덧(어긋남 아님): §1 ㉠ ㉡ · §2 ㉢ ㉣ · §3 ㉤.
- 장부 8C12 덧 한 줄(총괄 17:19)을 이 커밋에 함께 올린다(§2 ㉣).

## 1. U2 나머지 — f19b72ad

| 명세 | 게임(f19b72ad) | 맞음 |
|---|---|---|
| ① 튀는 동안 꼬리표가 화면 밖으로 안 나감 · 고치는 길은 core 몫 · 글 0 | g 1373~1377 @keyframes hintKnock 이 `transform`(translate(-50%,·) scale(1.12)) 대신 개별 속성 `translate` 로 위아래만 움직인다(0 → −10px → 2px → 0). 커짐이 빠져 상자 폭이 안 는다. #hint(1378) `translate(-50%,0)` · #hint.side(1406) `translate(0,-50%)` 는 그대로 두고 겹쳐 쌓인다 | ✓ |
| ② 거래 확인 창 늘 noFinger · 닫으면 손가락 차례 그대로 | dealTap 23106 `noFinger: true` → showVarieAsk 23074 `dataset.nofinger = '1'` → updateHint 7225 `hintAt(null, null)`. closeVarieAsk 23078 이 nofinger 를 비운다 | ✓ |

- 글: 바뀐 줄은 keyframes 넷 · noFinger 한 줄 · 주석이다. 화면 글 0.
- 자(커밋 글로 봄 · 기록은 안 열었다)
  - ㉯ = tools/probe_u2_deal_finger.mjs(새 · 390 · 작업 전 빨강 1 → 고친 판 다 통과).
  - ㉮ = probe_u11_u6 HINT_OOB 벗어남 1 → 0 · 모은 판 fm206 회귀 HINT_OOB 벗어남 0. 명세 ㉮ 의 «360 · 390» 가운데 360 판은 커밋 글에 따로 없다.
  - probe_critic8_i ㉸ 단언을 «360 두 줄 이하»로 바꾼 것은 총괄 12-15 가름이다(커밋 글).
- 덧 ㉠: 옛 keyframes 는 `transform` 을 통째로 써서, 옆 손가락(#hint.side)이 튀는 0.3초 동안 `translate(-50%,·)` 로 덮여 옆으로 밀렸다. 이제 옆 손가락도 제자리에서 위아래만 튄다. 명세 밖이나 같은 뿌리다.
- 덧 ㉡: 튐에서 커짐(1.12배)이 빠졌다. 말풍선 깜빡(hintSayBlink 1370)은 그대로다. 고르는 길은 core 몫이라 어긋남이 아니다.

## 2. U12 — 8dc60674

| 번 | 명세 | 게임(8dc60674) | 맞음 |
|---|---|---|---|
| ① | 산 판(endingDoneNow ∨ homeOwned)이면 월세 0 이라 «월세가 먼저»가 안 선다 · 원룸이면 원룸 월세 · 새 글 0 | §rentNowWon 12627~12631: endingDoneNow → 0 · 아니면 tutorial §rentWonOf(624~629 · homeOwned → 0 · movedOut ∧ oneroomRentWon != null → 원룸 월세 · 아니면 rentWon) · 못 읽으면 null. drawPantrySale 22770 `rentWon = rentNowWon()` → lowCash(22772)는 rentWon > 0 일 때만 참 | ✓ |
| ② | [나] 창 월세 줄도 ①과 같은 한 셈 | 5639 rentNowWon · 0 이면 «없습니다 (내 집)» · null 이면 줄 안 그림. 글자는 critic8 §8 표(362)와 가계부 월세 줄(8769)과 같다 | ✓ |
| ③ | movedOut 이면 «잎이 {MARKET_MIN_LEAVES}장이 되면 열린다.»만 · 반지하는 그대로 | 5843~5847 `S.tutorial.movedOut` 갈래 · 수는 MARKET_MIN_LEAVES 로 채움 · 반지하 갈래 글 그대로 | ✓ |
| ④ | «살던 방에서 자라던 채로 싸 온 짐이다. …»(뒤 그대로) | 5770 | ✓ |

- 글 표: ③ 이사 뒤 글 · ④ 바꾼 글을 python 으로 명세 표 칸과 댔다. 두 줄 다 글자 같음(③ 은 MARKET_MIN_LEAVES = 3 으로 채워 댐).
- 값 0
  - drawPantrySale 에서 바뀐 줄은 rentWon 한 줄이다. lowCash 를 읽는 곳(글 셋)은 그대로다. 판 수 · [−][+] 막힘 · pantrySaleStatus · 월세 날 셈은 안 바뀌었다.
  - 이사 창의 월세 셈(23321 · 23327 · 23348 · 23412)은 손대지 않았다. src/game/tutorial.js 는 안 바뀌었다(rentWonOf 를 가져다 씀).
- 잴 차례
  - ㉮ ㉰ = tools/probe_u12_stale.mjs(작업 전 fm202 빨강 6 → 고친 판 10 통과 · 커밋 글).
  - ㉯ 원룸 «N할»: oneroomRentWon 이 null(tutorial.js 99)이라 rentWonOf 가 반지하 월세를 낸다. 두 값이 같아 수로는 못 가른다. core 자 머리(4줄)도 그렇게 적었다. 코드로 읽어 맞음.
- 덧 ㉢: drawPantrySale 머리 주석 22765 «월세는 `ts.rules.rentWon` 이 정본이다»가 낡았다. 정본은 이제 §rentNowWon → §rentWonOf 다. 값은 안 바뀐다. 다음에 그 자리를 손댈 때 고치면 된다.
- 덧 ㉣: 장부 8C12 덧 한 줄(총괄 17:19 · core L1-① 자 ㉲ 에서 찾음)을 이 커밋에 함께 올린다 — «가방에 이삿짐 N개 남음»은 끌어 놓기 길에만 서고 누른 뒤 [확인] 길에는 작업 전부터 없다(빠진 알림 · U9 · U10 때 같이 봄).
  - plan 이 05726379 · 11a1fcc0 두 판에서 코드로 확인했다. boxPlacedBanner 를 부르는 곳은 끌기 길 셋뿐이고, placeConfirmOk 에는 없다.

## 3. L1-① — ebbf8672

| 줄 | 명세 | 게임(ebbf8672) | 맞음 |
|---|---|---|---|
| 7P2 | critic7 §6: 연락 옴 «연락이 왔습니다. 위 중고 거래 칸에서 거래하세요» · 기다림 «{marketWaitKo} (위 중고 거래 칸에서 내릴 수 있습니다)» · 참인 조건은 #marketBox 가 #shopBox 위 | drawShop 10561~10562 · #marketBox 2946 이 #shopBox 2955 위 | ✓ |
| 7P3 ① | §7 ①: 짚는 칸이 #musunThumb 이면 «재배판을 놓고 씨앗을 심으세요 — 처음처럼» · 문 말은 남은 용기대로 «시루를 / 재배판을 / 시루 · 재배판을 놓으세요» · 섞임 «가방에 남은 것을 마저 놓으세요» | updateHint 7456 · 7462 · 7465 · 수는 §unpackCountsNow(siruN · trayN) | ✓ |
| 7P5 | §9: 첫 줄 «남는 채소부터, 먼저 거둔 것부터 나갑니다» · 옛 차례 깃발이면 옛 글 · 새 줄 «한 판 = {box} 하나를 한 번 거둔 몫 · 무게는 판마다 다릅니다» · {box} 콩나물 시루 · 무순 재배판 · 갈래 없음 둘 다 | 2417 · 2419(처음 글) · drawPantrySale 22828~22830 · pantryLegacyRule(first_play.js 3177) · pantrySaleOrder(3213)는 그대로 | ✓ |
| 8C12 셈 | 장부 §4-1 · §4-3: 콩 · 무순 이삿짐을 다 센다 · 배너 수만 바뀌고 가방 · 이삿짐은 그대로 | boxPlacedBanner 9686 · §unpackCountsNow boxN(19732)과 같은 셈 | ✓ |

- 글: 열한 글을 python 으로 명세 칸(critic7 §6 ~ §9 의 `…`)과 게임 글자에 댔다. 다 같다.
  - 옛 글 셋(«아래에서 거래하세요» · «(아래에서 내릴 수 있습니다)» · «이제 식물과 시루를 놓으세요»)은 화면 글에서 사라졌다. 셋째는 4535 주석에만 남았다.
  - 새 글 grep 고아|엄마 0.
- 값 0: 바뀐 것은 글과 배너 수 셈뿐이다. 파는 차례(pantrySaleOrder) · 판 수 · 가방 · 이삿짐은 그대로다.
- 자(커밋 글로 봄): tools/probe_l1_false_text.mjs(새) — 작업 전 fm203 빨강(7P2 ㉮ ㉯ · 7P5 ㉰ ㉱ · 7P3 ① ㉳ ㉴ · 8C12 ㉲) → 모은 판 fm206 다 통과.
  - 손질 판 둘(O · M)은 메모리 안에서만 바꿨고, 사람 길로 닿는 꼴(oneroom.js 411 §boxCropPot)이라고 커밋 글이 적었다. plan 은 그 줄을 따로 안 읽었다.
  - 8C12 ㉲ 는 끌어 놓기로 쟀다. [확인] 길은 배너가 없어 못 잰다(§2 ㉣).
- 화면 폭: 명세 §9 에 줄 수 칸이 없어 안 쟀다.
- 덧 ㉤: 7P5 새 줄의 그릇 낱말은 «재배판»이다. 다른 화면의 그릇 이름은 «새싹 재배판»(containerKo)이다. 명세 낱말 그대로이고 core 주석(22829)도 그렇게 적었다. 어긋남이 아니다.
