# [growth] F2 자취 일기 — 사람 판에서 일기 줄이 어떻게 서나 (67354916 · 2026-12-15)

총괄 12-15 청 · **재기만**(게임 값 · 게임 코드 0).
하네스는 한 군데 고쳤다 — 잎 줄 부름(341d57cf · 아래 «판»). 다른 숫자는 바이트까지 같다.
일기 줄은 src/game/diary.js 를 그대로 부른다(loop.js 의 부름 넷을 하네스도 탄다). 글 · 무리 · 차례는 모두 모듈의 것이다.

## 한눈에

```
                          가장 잦은 한 글          거둠 + 팔기   새 일(1~6 무리)이 선 날          7~9 무리만 이어진 최장(가운데 · 폭)     하늘 줄(9)
사람 22판(게임 손 · 700일)  «콩나물을 거뒀다.»       87.2%        반지하 15.8% · 원룸 2.9%          반지하 29(20~34) · 원룸 80(61~135)       원룸 0 / 5,440날
                           판마다 67~72%(가운데 70)
진로 44판(게임 손 · 1300일) «콩나물을 거뒀다.»       92.8%        반지하 15.8% · 원룸 3.8%          반지하 29 · 원룸 75(48~87)               원룸 0 / 9,744날
                           판마다 61~77%(가운데 75)              · 투룸 1.6%                       · 투룸 214(144~397)                      투룸 279 / 34,344날(0.8% · 두 판만)
사람 22판(하네스 손)        70.0% · 거둠 + 팔기 86.8% · 원룸 하늘 0 — 게임 손과 거의 같다
```

- **일기는 거둠 일지다.** 가장 잦은 한 글은 66판 모두 «콩나물을 거뒀다.»다. 반지하만 봐도 판마다 60~65%다.
- **닷새 되풀이.** Day 16 무렵부터 판 끝까지(사건 · 단계 · 이사 날만 빼고) «남는 채소를 팔았다.»(7 무리) 하루 + «콩나물을 거뒀다.»(8 무리) 나흘이 되풀이된다.
  - 파는 날이 거둠 줄을 끊어서 **거둠 줄 연속 최장은 66판 모두 4일**이다.
  - 그래서 «거둠 줄 연속»보다 «거둠 · 팔기만 이어진 날»이 지루함의 자다(위 표 «7~9 무리만 이어진 최장»).
- **사진(Day 77~90 반지하)의 4/7 은 판 그대로다.**
  - humanQ g · guide g 두 쪽(Day 77~83 · 84~90) 모두 거둠 4/7 이다.
  - 반지하 꽉 찬 쪽(한 주) 가운데 같은 글이 넷 이상인 쪽: 사람 348/442(79%) · 진로 716/904.
- **한 쪽(한 주)에 다른 글이 몇 가지:** 반지하 가운데 3(2~5) · 원룸 2(2~4) · 투룸 2(2~5). 두 가지 이하인 쪽은 반지하 24% · 원룸 65% · 투룸 81%.
- **하늘 줄은 원룸에서 한 번도 안 선다.** 원룸부터는 날마다 시루를 거두거나 남는 채소를 판다. 그래서 9 무리까지 내려오는 날이 없다.
  - 투룸(내 집) 279줄(0.8%)도 **두 판에서만** 섰다 — breedR 10 140 · careR 10 139. 진로 44판 중 42판은 하늘 줄 0 이다.
  - 두 판은 투룸에서 거둠이 쉬는 날이 있는 판이다(투룸 732줄 중 거둠 56~58% · 맑음 9.6% · 흐림 6.4~6.6%). 왜 쉬는지는 이 판으로 안 가렸다.
- **반지하 빈 날 줄(quiet)은 첫 세 주만 선다.**
  - Day 0~5 엿새 연속(첫 거둠 Day 6 전)이 66판 모두 최장이다.
  - Day 12(humanQ) · Day 20(guide) 뒤로는 한 번도 안 선다.
  - a/b 는 짝 · 홀 날 그대로 반반이다(사람 22판 a 121 · b 121).

## 셈 (게임 손)

### (가) 무리 비율(줄 수)

```
                1 이사·집·진로  2 사건   3 무늬   4 첫 기록  6 새 종·단계  7 판매    8 거둠    9 하늘·빈 날
사람 22  전체     0.3%          3.3%     0.5%     1.2%       2.3%          19.3%     70.2%     2.8%
         반지하   —             9.0%     1.1%     2.4%       3.2%          14.3%     62.2%     7.7%
         원룸     0.4%          —        0.2%     0.5%       1.8%          22.2%     74.9%     0
진로 44  전체     0.5%          1.1%     0.2%     0.5%       1.8%          19.9%     74.5%     1.6%
         반지하   —             8.8%     1.3%     2.4%       3.4%          13.5%     62.4%     8.2%
         원룸     0.5%          —        0.1%     0.5%       2.8%          21.8%     74.4%     0
         투룸     0.5%          —        0.0%     0.1%       1.2%          20.6%     76.8%     0.8%
```
- 5 무리(생일 · 백일)는 0 이다. 하네스 사람은 그루에 이름을 안 붙인다.
- 줄 없는 날 0 · 한 날 여러 줄은 진로 판 엔딩 날만 44번(집 계약 · 내 집 이사 · 진로가 한 날 · plan 0d9e6176 C 그대로)이다.

### (가) 열쇠별 줄 수

```
열쇠                    사람 22(판당)        진로 44
harvest:beansprout      6,015(273)          37,696
sell_crop               1,450(66)           9,300
sale:cutting            204                 778
quiet:a · quiet:b       121 · 121           264 · 264
phase:axis_rising       103                 298
phase:spear_opening     77                  271
phase:leaf_mature       19                  96
species:arrive          0                   244
sky:clear·cloudy·rain   0                   140 · 95 · 44
ev:side_dish            44(판마다 둘)        88
leaf:shown              42(프롤로그)         84
leaf:open               4(F1 💠 4 와 같음)   12(F1 💠 12 와 같음)
사건 줄 열(cat1·cat2·parcel·truck·kids1·chuseok 의 a · cat3 · kids2 · grandma · kimchi)   22씩 · 44씩
첫 기록 넷(first:harvest · count:harvest30 · first:spear · first:root)                     22씩 · 44씩
ev:neighbor_order       18                  36
first:sale              15                  28
move:oneroom            22                  44
home:buy · move:home    0(판이 끝남)         44 · 44
career:shop·care·breed  —                   22 · 18 · 17(switchW 가 바꿈)
career_end:shop·care·breed —                15 · 17 · 11
first:care_return · first:breed_name —      18 · 12
```
- **한 번도 안 선 열쇠(66판)**
  - `ev:*:b` 여섯: 하네스 사람은 사건 카드 첫 단추를 고른다(`--ev-choice=b` 판은 안 돌림).
  - `first:delivery`: 아래 «처음 줄이 지는 날».
  - `bday:*` · `day100:*`: 이름 붙인 그루가 없다.
  - `sale:pot`: 하네스 사람은 화분을 안 판다(삽수 · 새 종만).
- 프롤로그 잎 줄은 44 중 42 다. 씨앗 5 두 판은 둘 중 하나가 안 섰다 — 같은 날 앞선 줄에 진 것으로 읽힌다(이 판은 고른 줄만 남겨 어느 줄인지 못 가림).

### (나) 지루함 자리

- quiet 연속 최장은 66판 모두 6일(Day 0~5)이다. 이것은 지루함 자리가 아니다 — 첫 거둠 전이다.
- 지루함은 «거둠 · 팔기 · 빈 날 · 하늘(7~9 무리)만 이어진 날»에서 선다.
  - 반지하: 가운데 29일(20~34). 사건 카드(6일 사이)와 단계 줄이 끊어 준다.
  - 원룸: 가운데 80일(사람 61~135) · 75일(진로 48~87). 원룸엔 사건 카드가 없다.
  - 투룸: 가운데 214일(144~397).
- 새 일(1~6 무리)이 선 날: 반지하 15.8% · 원룸 2.9~3.8% · 투룸 1.6%.

### (다) 같은 글이 이레 안에 두 번

- 앞 6일 안에 같은 글이 섰던 줄: 사람 87.4% · 진로 93.1%.
  - 거둠 99.5% · 팔기 87.4% · quiet b 82% · a 73%(Day 0~5 몰림) · ev:side_dish 50%(추석 음식 이틀 · 명세대로).
  - 진로 투룸: species:arrive 36% · sky:clear 49% · sky:cloudy 39%.
- 한 쪽(한 주)에 같은 글 넷 이상: 사람 1,115/1,232쪽(90.5%) · 진로 6,904/7,233. 한 쪽 최다는 6(파는 날 하나만 다름)이다.

### (라) 하늘 줄 비율

- 원룸: 사람 0/5,440날 · 진로 0/9,744날.
- 투룸: 279/34,344날(0.8%) — 맑음 140 · 흐림 95 · 비 44. 모두 breedR 10 · careR 10 두 판이다(42판 0).
- 반지하: 0(설계대로 · diary §9 반지하는 quiet).

### ★ 총괄 덧 둘 — 판마다

```
                    가장 잦은 한 글(판 전체)        반지하만                   원룸만         거둠 줄 연속 최장
사람 22(게임 손)     가운데 70.2% · 67.1~72.3%     가운데 62.4% · 60.0~64.7%   가운데 74.9%   4일(22/22 · Day 16 부터)
진로 44(게임 손)     가운데 75.2% · 60.5~76.8%     가운데 62.7% · 60.0~65.0%   가운데 74.1%   4일(44/44)
사람 22(하네스 손)   가운데 70.0% · 67.2~72.5%     가운데 62.1% · 60.0~64.1%   가운데 74.7%   4일(22/22)
```
- 진로 판에서 낮은 둘(breedR 10 60.5% · careR 10 61.6%)은 투룸에서 거둠이 쉬는 날이 있어 하늘 줄이 16% 선 판이다(위 (라)).

## 처음 줄이 지는 날(읽을 거리 · 가름은 plan · 총괄)

- `first:*` 는 한 번뿐이다(diary §first · once). 그날 표에서 더 앞선 줄에 지면 «지나간 것»으로 적혀 다시 안 선다(모듈 머리말 그대로).
- **`first:delivery` 0/22(가게 판 shop71 · switchW).**
  - 예: shop71 g 는 Day 445 가 집 계약 · 내 집 이사 · 가게 열기 한 날(1 무리 셋)이다.
  - 그 뒤 30일 줄에 first:delivery 가 없고, 첫 달 납품은 5 다.
  - 그래서 첫 납품이 연 날 안에 나 1 무리 날에 진 것으로 읽힌다. 1 무리 날엔 1 무리 줄만 적는다(diary §diaryCloseDay).
- **`first:sale` 15/22(사람 판).** 빠진 7판의 첫 sale:cutting 줄은 Day 146~152 이다. 그 앞에 이사(1) · 첫 뿌리(4 · 표에서 first:sale 보다 위) 날이 있다. 어느 줄에 졌는지는 이 판으로 못 가린다.
- 게임에서도 사람이 가게를 연 날 바로 납품하면 같은 일이 난다 — 엔진 규칙이라 하네스 탓은 아니다.

## 판

```
고정 복사본  C:/Users/pc/AppData/Local/Temp/byeot-pin-f2-67354916        원본(git archive 67354916)
            …-67354916-d   원본 + 일기 잎 부름(저장소 341d57cf 와 바이트 같음)
            …-67354916-dq  -d + 장비 깃발(EQ_GAMEWATER · EQ_GAMEHAND · 11-03 patch_equip 의 probe_branches 몫만 · 고정 복사본 전용)
잎 줄       하네스 348(첫 화분 assignPotLeafGrades · 게임 §notePotLeafGrades 와 같은 자리 · 같은 턴 띠) 의 assigned 마다 diary §diaryNoteLeaf
            프롤로그 = 'leaf:shown' · 그 밖 = 'leaf:open'(게임 기본 «펼치기 켬»에서 그날 💠 를 누른 꼴 · 안 누르면 이튿날 'leaf:shown')
            «처음 보는 무늬»(f)는 shop §leafCardOf 카드 꼴이 그 판에서 처음인가 — 하네스 몫 칸에서만(S.album 안 건드림) · 무리 · 차례엔 안 닿음
            빼고 셀 수도 있었으나 3 무리는 거둠 · 판매보다 앞 차례라 빠지면 그날 다른 줄이 대신 서서 분포가 틀어진다 → 더함
무해        --one 결과 JSON: 원본 ↔ -d 22/22 바이트 같음(diary 칸 뺌) · 원본 ↔ -dq 22/22 같음(diary · staDaily 칸 뺌)
판          사람 22 = humanQ · guide × g,1-10 · 700일 · --targets 5000000 (500만에 닿는 날 판이 끝남 → 집 계약 · 내 집 줄은 진로 판에서만)
            진로 44 = shop71 · careR · breedR · switchW × g,1-10 · 1300일
            게임 손 = EQ_GAMEWATER=1 EQ_GAMEHAND=1(-dq) · 하네스 손 = 깃발 없음(-dq · -d 둘 다 같은 일기)
            node 판 하나씩(--one · 병렬 0 · 판마다 3~15초) · 크롬과 겹쳐 돌았음(총괄 12:57 가름) · 판마다 시작 · 끝 시각
            C:/Users/pc/AppData/Local/Temp/byeot-pin-f2-runs/status.txt (12-15 13:01~13:29 · 탈 0)
셈          하루 대표 줄 = 그날 S.diary 첫 줄 · 방 = move:oneroom · move:home 줄 날로 가름(내 집 = 진로 판 투룸)
            글 = diary §diaryTextOf · 무리 = §diaryGroupOf(모듈 그대로)
```

## 안 잰 것

- 사건 카드 둘째 단추 줄(`ev:*:b`) — 하네스는 첫 단추다.
- 💠 를 안 누른 날(이튿날 'leaf:shown') — 날이 하루 밀릴 뿐 무리 · 차례는 같다.
- 둘째 화분 · 씨앗 그루 잎 줄 — 하네스는 첫 화분만 잎 등급을 본다(F1 과 같은 한계).
- 생일 · 백일 — 이름 붙이는 손이 없다.
- 화면(일기 창을 연 횟수 · 쪽 넘김) — 크롬 판 · core probe_f2_diary 몫.

## 다시 재기 (F2-b 뒤 같은 판 · 총괄 12-15 13:34 청)

도구는 Temp 밖 `C:/Users/pc/byeot-growth-keep/f2-diary-20261215/` 에 있다(Temp 는 쓸린다). 아래 `K` 가 그 폴더, `H` 가 잴 해시다.
판은 이번과 같다: 사람 22 · 진로 44(게임 손) + 사람 22(하네스 손) · --one 하나씩 · 병렬 0.

```
K=C:/Users/pc/byeot-growth-keep/f2-diary-20261215 ; T=C:/Users/pc/AppData/Local/Temp ; P=$T/byeot-pin-f2b-<H>     # 새 이름(있으면 다른 이름 · 지우지 않음)

# 1 고정 복사본(⚠ docs 두 파일도 — 빠지면 doctor 같은 판이 ENOENT 로 깨진다)
mkdir $P && git archive <H> -- src tools data vendor '*.html' docs/handoff/house-d90-banjiha-rows.json docs/handoff/growth-tworoom-shop.json | tar -x -C $P

# 2 게임 손 장비 깃발(EQ_GAMEWATER · EQ_GAMEHAND — 시루마다 harvestCrop(potIds:[id]) · 고정 복사본에만)
node $K/patch_equip_pb.cjs $P && node --check $P/tools/probe_branches.mjs
#   341d57cf 뒤 하네스에 붙이면 이번 판(-dq)과 바이트 같음(12-15 확인) · 닻이 안 맞으면 «patched … 7 · appended» 가 안 나온다 → 멈추고 닻부터

# 3 목록(88판) → 지킴이(빈 커밋 ≥ 5.0GB 일 때만 뜸 · 판마다 시작·끝 시각 · 다 된 판은 건너뜀)
node $K/mk_list_f2.mjs $P $T/byeot-f2b-runs-<H>/list.tsv          # 폴더는 먼저 mkdir · --no-harness 면 66판
powershell -NoProfile -ExecutionPolicy Bypass -File $K/guard_batch2.ps1 -List $T/byeot-f2b-runs-<H>/list.tsv -OutDir $T/byeot-f2b-runs-<H> -Status $T/byeot-f2b-runs-<H>/status.txt
#   판 하나 = node tools/probe_branches.mjs --one '{"name":"humanQ","seed":"g","targets":[5000000],"days":700,"noprologue":false,"nodoor":false,"diary":true}'
#   (cwd = $P · 게임 손 판만 env EQ_GAMEWATER=1 EQ_GAMEHAND=1 · 진로는 shop71·careR·breedR·switchW 에 days 1300) → 결과 JSON 의 .diary

# 4 셈(글 · 무리는 복사본의 src/game/diary.js 를 읽음)
R=$T/byeot-f2b-runs-<H>
node $K/cmp_f2b.mjs $R "B_g_humanQ_,B_g_guide_" $P --json $R/f2b_human_game.json     # 사람 22 게임 손
node $K/cmp_f2b.mjs $R "B_gc_" $P --json $R/f2b_career_game.json                     # 진로 44
node $K/cmp_f2b.mjs $R "B_h_" $P                                                     # 사람 22 하네스 손
node $K/page_kinds.mjs $R "B_g_" $P                                                  # 쪽마다 다른 글 수 · 사진 주(Day 77~90)
```
- plan §6 목표(3eb34bed): 판마다 가장 잦은 글 ≤ 25% → «★ 가장 잦은 한 글» 폭 · 한 쪽 다른 글 가운데 ≥ 4 → page_kinds · 원룸 하늘 줄 > 0 → «(라)» · first:delivery 가게 판 22/22 · first:sale 사람 판 22/22 → «열쇠별 줄 수».
- 저장소 하네스만으로도 된다(하네스 손 · 장비 깃발 없이): `node tools/probe_branches.mjs --persona humanQ,guide --seeds g,1-10 --days 700 --targets 5000000 --diary --jobs 1` → `tools/_out/branches.json` 의 `results[].diary`. ⚠ 저장소 안에서 돌리면 `tools/_out/branches.json` 을 덮는다 — 고정 복사본에서.
