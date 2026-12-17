# [12월 17일 23:36] [growth] m14 바쁜 날 일기 재기 — 20140c62 대 b2902f7a · 사람 22판 (2026-12-17)

총괄 12-17 21:37 청 · Core 23:20 해시(b2902f7a = m14 바쁜 날 일기). **재기만** 했다(게임 값 · 게임 코드 · 저장소 하네스 0).
F2-d 재기(`growth-f2d-diary-20261216.md`)와 같은 22판이다: B_g_humanQ_{g,1..10} · B_g_guide_{g,1..10} · 게임 손 · 700일 · `"diary":true,"emptymap":true` · `--one` 하나씩.

## 한눈에

- **거짓 줄은 0 이다.**
  - 참값으로 바쁜 날(그날 돌기 시작한 놓인 판이 둘 이상)은 22판 합 6,410일이다(반지하 2,215).
  - 그 날에 조용한 줄(quiet:a · b)이 선 날: 앞 판 2,091일(반지하 863) → m14 **0**.
  - busy 줄 1,540 가운데 그날 참이 아닌 것 0 · 수(둘 · 셋 …)가 참과 다른 것 0.
- **«별일 없는 하루였다.»(quiet:a)는 반지하 19.0% → 7.4% 다.**

| 구간(일기 선 날 가운데) | 앞 판 quiet:a | m14 quiet:a | m14 조용한 줄(a · b) | m14 busy 줄 |
|---|---|---|---|---|
| Day 0~15 | 25.0% | 25.0% | 43.8% | 0% |
| Day 16~35 | 15.0% | 4.5% | 9.5% | 20.0% |
| Day 36~이사 | 18.8% | 5.4% | 6.9% | 25.0% |
| 이사 뒤 | 13.8% | 6.3% | 7.6% | 15.4% |

- **되풀이**
  - 7일 안에 같은 글이 다시 선 줄: 앞 판 41.2% → m14 36.2%.
  - 같은 글이 이어 선 가장 긴 날: Day 0~15 는 1 → 1, 반지하 전체는 2 → 2 로 그대로다.
- **busy 줄은 busy:sow 하나만 섰다(1,540).**
  - 하네스는 하루에 판을 둘 이상 놓는 날이 22판 모두 0 이다(참값 «놓인 수 +2» 0일). 그래서 busy:place · busy:place_sow 는 이 판으로 못 잰다. test_diary ㉴ 와 Core 걸음의 몫이다.
  - 많이 선 글: «시루 셋에 씨앗을 심고 물을 줬다.» 736 · «시루 다섯에 …» 338 · «시루 넷에 …» 322 · «시루 16개에 …» 86 · «무순 판 둘에 …» 25.
- **busy 줄끼리의 되풀이**
  - busy 줄 다음 busy 줄이 7일 안에 다시 선 것이 82.4% 다. 사이는 가운데 5일이고, 이어진 날은 0 이다.
  - 같은 글(같은 수)이 7일 안에 다시 선 것은 36.2% 다.
  - 반지하에서 busy 줄은 일기 선 날의 21.6% 다. 앞 판 quiet:a(19.0%) 자리를 거의 그대로 갈아 끼운 셈이다.
- **Day 0~15 는 그대로다.**
  - 참값 바쁜 날은 판마다 둘(첫 날 하네스 Day 6 · 22판 합 44일)이다. 그 날은 모두 다른 줄(거둠 · 처음 줄 등)이 섰다.
  - 그 구간 quiet:a 25% 는 참으로 바쁘지 않은 날이다.
  - Plan 비평의 «A Day 15 · 18»(시루 셋 · 여덟을 한날 놓고 심음)은 Core 걸음 날이다. 하네스는 한날 여러 판을 놓지 않아 이 판에서는 다시 안 나온다.
- **일기 밖 칸은 22/22 판이 앞 판과 같다.** diary · emCands · emDays · emChipKo 만 빼고 바이트로 견줬다. 참값 판의 일기도 m14 판과 22/22 같다.

## m14 바쁜 날에 선 줄(참값 바쁜 날 6,410일 · 22판 합)

- busy:* 1,540 · 하늘(sky:*) 1,515 · harvest:beansprout 1,423 · harvest:musun 705 · sale:cutting 145 · cut:root 141 · count:harvest 140 · sell_crop 121 · 나머지는 처음 줄 · 사건 · 단계 줄이다.
- 조용한 줄(quiet:*)은 0 이다.

## 판

- 고정 복사본(git archive · assets 는 빼고 풀어 `byeot-pin-cards-17ecfbc3/assets` 에 junction · 그 뒤 assets 에서 바뀐 것은 그림 · glb · site.webmanifest 뿐)
  - `C:/Users/pc/AppData/Local/Temp/byeot-pin-cards-b2902f7a`(m14) · `byeot-pin-cards-20140c62`(앞 판) · `byeot-pin-gt-b2902f7a`(참값)
  - 셋 모두 patch_equip_pb · patch_emptymap 을 붙였다. 참값 판에만 patch_gt 와 patch_gt_busy(작물마다 «오늘 돌기 시작한 놓인 판 수» st)를 더했다.
  - 복사본 하나가 460MB 다(docs 441MB). 다음에는 src · tools · vendor · data · game.html · docs/handoff 두 json 만 푼다.
- 판 폴더: `C:/Users/pc/AppData/Local/Temp/byeot-cards-runs-b2902f7a/` · `byeot-cards-runs-20140c62/` · `byeot-gt-runs-b2902f7a/`
- 자 · 결과: `C:/Users/pc/byeot-growth-keep/f2d-diary-20261216/`
  - 자: ana_m14.mjs · ana_m14b.mjs · patch_gt_busy.py · run_m14.sh
  - 결과: run-20261217/m14.txt · m14b.txt
- 다시 재기: `node ana_m14.mjs <m14 판> <앞 판> <참값 판> <m14 복사본>`
- 실패 판 0 · 묶음은 node 하나씩 · 크롬 0 · 시작 전 C: 남은 자리 47GB.
