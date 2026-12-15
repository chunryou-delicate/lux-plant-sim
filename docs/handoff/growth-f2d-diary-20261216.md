# [12월 16일 06:38] [growth] F2-d 일기 다시 재기 — 6588826f 대 17ecfbc3 · 사람 22판 (2026-12-16)

총괄 12-16 06:28 청 · core 06:27 해시(17ecfbc3 = F2-d 8c471bcf 포함). **재기만**(게임 값 · 게임 코드 · 저장소 하네스 0).
카드 재기(`growth-cards-early-20261216.md` · b43be34e)와 같은 22판이다: B_g_humanQ_{g,1..10} · B_g_guide_{g,1..10} · 게임 손 · 700일 · `"diary":true,"emptymap":true` · `--one` 하나씩.

## 한눈에

- **거짓 줄은 0 이다.** 새 «처음» 줄이 선 날마다 그날 닫을 때의 상태를 따로 적어 견줬다(아래 «참값»). 줄이 선 날에 그 일이 없었던 것은 0, 앞날에 이미 있었던 것(늦음)도 0 이다.
- 열하나 가운데 아홉이 22/22 판에 섰다. 남은 둘은 서지 않았다.
  - first:nick 0/22: 하네스는 이름을 안 붙인다. node 시험(test_diary ㉲) 몫이다.
  - first:siru · first:sow:beansprout 0/22: **하네스 탓으로 빠진 것이다(거짓 아님).** 하네스는 첫 판을 세우자마자 시루를 놓고(`probe_branches.mjs` `placeBeansprout`), 가방 속 시루는 처음부터 sown:true 다. 그래서 일기 칸이 처음 설 때 이미 «놓고 심은» 상태라 둘이 «지난 것»으로 접힌다.
    - 게임은 부팅에서 `diaryEnsure` 로 Day 0 앞머리 사진을 먼저 뜬다. 또 놓는 순간 sown:false(state.js §placeSiru)다. core force5 걸음과 test_diary ㉰-2 ③ 에서 Day 0 에 둘 다 섰다.
- «별일 없는 하루였다.»가 Day 0~15 에서 34.4% → 25.0% 로 줄었다. 뒤 두 구간은 거의 그대로다.
- Day 0~15 에 조용한 줄(a · b)만 이어 선 날이 6일 → 2일이다.
- 일기 밖 칸은 22/22 판이 앞 판과 같다(돈 · 손 · 체력 · 사건 · 이사 날 · 칩). 다른 것은 몬이 잡담 차례(emDays.said · talk.ids)뿐이다. 이것은 사이에 든 plan 대사 커밋 둘(2ae7b4c8 · 0ad2588c) 몫이다.

## ① «별일 없는 하루였다.»(quiet:a) — 반지하 구간마다 선 날

```
구간           날(22판 합)   6588826f(앞)                     17ecfbc3(뒤)
Day 0~15        352         34.4%  (a 또는 b 65.6%)          25.0%  (a 또는 b 43.8%)
Day 16~35       440         15.9%  (32.0%)                   15.0%  (30.2%)
Day 36~이사     2,372       19.2%  (38.3%)                   18.8%  (37.9%)
반지하 전체      3,164       20.4%  (40.5%)                   19.0%  (37.5%)
```
- 판마다 폭: Day 0~15 는 22판 모두 25.0%(16일 중 4일)다. Day 36~이사는 17.9~20.2% 다.
- Day 0~15 일기(humanQ_g · 뒤는 22판 모두 같은 꼴 · 앞은 두 갈래):
  - 앞: `0 a · 1 b · 2 a · 3 b · 4 a · 5 b · 6 첫 수확 · 7 고양이 · 8 콩나물 · 9 a · 10 b · 11 콩나물 · 12 a · 13 b · 14 트럭 · 15 채소 팖`
  - 뒤: `0 몬이 · 1 월세+주문 · 2 a · 3 시루 둘 · 4 b · 5 a · 6 첫 수확 · 7 고양이 · 8 몬스테라 · 9 b · 10 a · 11 콩나물 · 12 b · 13 a · 14 트럭 · 15 무 씨앗`
  - 게임 손에서는 Day 0 에 «시루를 놓았다» · «콩 씨앗을 심었다»가 더 선다. Day 0 은 이미 몬이 줄이 있는 날이라 % 는 그대로다.

## ② Day 0~15 같은 글이 이어 선 가장 긴 날 수

```
                               앞(6588826f)     뒤(17ecfbc3)
같은 글 그대로 이어 섬            1일(22판 모두)    1일(22판 모두)
조용한 a · b 만 선 날이 이어짐     6일(Day 0~5)      2일(Day 4~5 · 9~10 · 12~13)
```
- 조용한 a · b 는 번갈아 선다(되풀이 거름 ㉲). 그래서 같은 글이 이틀 잇달아 서는 날은 앞뒤 모두 없다. 그 대신 «조용한 날만 이어진 날 수»를 같이 적었다.

## ③ 새 «처음» 열하나

```
열쇠                     선 판    날          참값 견줌
first:moni              22/22    Day 0       맞음
first:siru               0/22    —           빠짐 22(하네스가 Day 0 앞에 놓음 · 위)
first:sow:beansprout     0/22    —           빠짐 22(같은 까닭)
first:rent              22/22    Day 1       맞음
first:order             22/22    Day 1       맞음
first:siru2             22/22    Day 3       맞음
first:monstera          22/22    Day 8       맞음
first:nick               0/22    —           하네스는 이름을 안 붙임(참도 0)
first:sow:musun         22/22    Day 15      맞음
first:mix               22/22    Day 23      맞음
first:lamp              22/22    Day 45      맞음(humanQ 판은 공짜 등 받은 날 freeLampDay 45 와 같다)
```
- 새 줄이 서는 날은 22판 모두 같다. Day 0~35 의 돈 · 손 · 체력이 판마다 같기 때문이다(카드 재기에서 잰 그대로). 판마다 다른 것은 고양이 셋째 카드 날(Day 28~34)뿐이다.
- 한 판에 두 번 선 줄은 0 이다.
- **참값**: 고정 복사본에만 diary §diaryCloseDay 에 한 줄을 더했다(`patch_gt.mjs`). 일기 사진(diaryFirstSnapOf)을 부르지 않고, 닫을 때마다 상태를 날것으로 적는다.
  - 적는 것: 놓인 · 심긴 시루(작물마다) · 월세 낸 수 · 상점 주문 번호 · 몬스테라 옴 · questsTaken(place_siru · crop_mix) · 단 등 · 이름 붙은 그루.
  - 이 판은 gtDays 를 빼면 본 판과 22/22 한 글자도 같다.

## 판

- 고정 복사본: `C:/Users/pc/AppData/Local/Temp/byeot-pin-cards-17ecfbc3`(본 판) · `byeot-pin-gt-17ecfbc3`(참값).
  - 둘 다 git archive 17ecfbc3 + patch_equip_pb · patch_emptymap 이다. 참값 판에만 patch_gt 를 더했다.
- 판 폴더: `C:/Users/pc/AppData/Local/Temp/byeot-cards-runs-17ecfbc3/` · `byeot-gt-runs-17ecfbc3/`. 앞 판은 `byeot-cards-runs-6588826f/`(카드 재기 판)이다.
- 자 · 결과: `C:/Users/pc/byeot-growth-keep/f2d-diary-20261216/`
  - 자: ana_f2d.mjs · cmp_nondiary.mjs · patch_gt.mjs
  - 결과: run-20261216/ana_{6588826f,17ecfbc3}.txt
- 다시 재기: `node ana_f2d.mjs <판 폴더> "B_g_humanQ_,B_g_guide_" <복사본> [--gt]`
