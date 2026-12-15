# F2 자취 일기 기획 대조 — 67354916 (plan → core · 총괄 · 2026-12-15)

- 맡김: 총괄 12-15 ③ · 12:50 «F2 가 올라왔습니다 — 67354916 … ③ byeot-plan-verify 로 F2 대조를 먼저». core 12:48 «F2 자취 일기를 올렸습니다».
- 대조 기준
  - plan-ui-fun-20261103.md §F2 와 «F2 글 표». 67354916 판의 글이고 0d9e6176 과 같다.
  - plan-to-core-f2-20261215.md(0d9e6176) A~F
  - 총괄 가름 다섯: 엔딩 날 1 무리 다 적기 · 쪽 머리 철 seasonAt · parcel b «문에 쪽지» · neighbor_order = 대사 1891 줄 · first:varie/halfmoon/double 없음
- 뜬 판
  - `git show 67354916:<파일>` 로 game.html · src/game/diary.js · loop.js · save.js · tools/test_diary.mjs · tools/probe_f2_diary.mjs 를 떠서 읽었다.
  - src 의 다른 파일(oneroom · job_* · events_banjiha · propagation · shop · data/balance/varie_grades.json)도 같은 해시에서 읽었다.
  - 작업 트리는 안 봤다.
- 사진 · 기록(core 12:57 이 알려 줌 · keep 폴더)
  - 사진: `C:/Users/pc/byeot-core-keep/runs/f2r1/shots/probe_f2_diary/` 다섯 장 가운데 넷을 열었다(me_btn · diary_open · diary_prev · me_btn_empty).
  - 기록: `C:/Users/pc/byeot-core-keep/runs/f2r1/probe_f2_diary_1215_092339.log`(회귀 판 · «다 통과»).

## 0. 결과

- **어긋남 0.** 글 · 자리 · 갈래 · 자 · 사진을 다 댔다.
- 덧 셋(어긋남 아님 · §6): 일기 창 손가락 · 진로 문턱을 손으로 박음 · 구근 판매도 «식물이 팔렸다»를 켬.
- 총괄이 사진에서 본 것(«거뒀다» 넷 · 추석 음식 이틀)은 명세대로이고 참이다(§5).

## 1. 글

- 글 표: diary.js `DIARY_KO`(31~95) 54 열쇠를 plan «F2 글 표»와 기계로 댔다.
  - 표를 python 으로 읽어 열쇠 · 글을 갈라 비교했다. core 의 test_diary ㉠ 과 따로 짰다.
  - 글자 · 띄어쓰기 · 문장부호가 다른 줄 0. 코드에만 있는 열쇠 0. 표에만 있는 열쇠 0.
  - 차례(DIARY_ORDER = 표 위에서 아래)가 같다. 무리 번호(DIARY_GROUP 101~104)도 표의 «차례» 칸과 같다.
  - 덧 한 줄 `DIARY_FIRST_SEEN`(97) «처음 보는 무늬다.»가 같다. 붙는 꼴은 «{잎 줄} 처음 보는 무늬다.»(124)다.
- 총괄 가름 글 둘
  - `ev:parcel:b`(49): «윗집 택배가 잘못 와서 문에 쪽지를 붙였다.» = plan D.
  - `ev:neighbor_order`(60): «아랫길 반찬가게 사장님이 우리 채소를 사 가셨다.» = dialogue.js 1891 neighborOrder 첫 줄 글자 그대로.
- 걷은 줄 셋(`first:varie` · `first:halfmoon` · `first:double`)은 코드에 0 이다(64 주석뿐).
- 고아 캐논: 표 안 grep 고아|엄마|집에 전화 0.
- 화면 글 넷(plan-to-core-f2 F)

| 자리 | plan 글 | 게임(67354916) |
|---|---|---|
| ① 창 제목 | `일기` | game.html 2598 `일기` · `DIARY_UI.title`(8867) |
| ② 넘기기 | `‹ 이전 주` · `{n} / {m}` · `다음 주 ›` · 쪽이 둘 이상일 때만 · 끝 쪽 회색 | 2602~ · 8886 `pages.length > 1` · 8888~8890 `${diaryAt + 1} / ${pages.length}` · 첫 · 끝 쪽 disabled |
| ③ 빈 일기 한 줄 | `하루를 넘기면 그날 일이 한 줄 적힙니다 — 그때부터 여기서 넘겨 볼 수 있습니다` · 줄 0 일 때만 · 회색 단추 아래 | `DIARY_UI.empty`(8867~8868) 글자 같음 · 5653 `diaryPages().length ? '' : …` · #dNote(2389)는 단추 줄 #dBtns(2388) 바로 밑 |
| ④ 닫기 | `알겠습니다` · ✕(aria «닫기») | 2607 · 2597 `aria-label="닫기"` |
| [나] 단추 | `📔 일기` · 줄 0 이면 회색 | 5654 `DIARY_UI.open` · `off: !diaryPages().length` |

- 쪽 머리 `Day {n} · {철}`(8883): `SEASON_KO[seasonAt(ts, e.d)] || '여름'`. [나] «오늘» 줄 5627 과 같은 식이다(남는 값 '여름'까지 같음).

## 2. 갈래 · 자 — 열쇠마다 엔진 칸

| 열쇠 | plan 엔진 칸 | 코드(diary.js · 67354916) | 엔진에서 확인한 것 |
|---|---|---|---|
| `move:oneroom` | story.movedInOnDay | 243 `st.movedInOnDay === d` | oneroom.js 252 `story.movedInOnDay = S.day` |
| `home:buy` | story.ending.doneOnDay | 244 | — |
| `move:home` | story.homeOnDay | 245 | oneroom.js 347 |
| `career:*` | story.job.since(처음 · 바꾼 날) | 246 `career:${st.job.id}` · `since === d` | id 가 'shop' · 'care' · 'breed' 그대로다(job_shop 95 · job_care 73 · job_breed 74). job_switch 65 `{ id: toId, since: day }` |
| `career_end:*` | milestones[30] · [30] · [3] | 248 `J.milestones[n] === d` · n = 30 · 30 · 3 | 문턱 = SHOP_JOB.ending.regulars 30(job_shop 43) · CARE_JOB.ending.saved 30(job_care 43) · BREED_JOB.ending.varieties 3(job_breed 48). 셋 다 milestones 목록에 든다(36 · 41 · 46) |
| `ev:{카드}` | 카드 · 고른 단추 · 단추 하나는 뜬 날 | 251~255 `B.seen[key] === d` · 둘이면 `B.choice` 0/1 | events_banjiha 184 `B.seen[card] = day`(아침 걸음) · 235 `B.choice[key] = choice` · 210 미룬 카드는 seen 을 지움 → 줄 없음 |
| `ev:kimchi` · `ev:side_dish` | bj_followup 이 선 날 | 257~262 앞머리 pending 가운데 오늘까지 치러져 빠진 것 | 기록 Day 80 chuseok:a → Day 82 · 83 side_dish(§5) |
| `ev:neighbor_order` | 사건 neighbor_order(두 길) | 263 `ts.neighborOrderDay === d` | loop.js 848 `ts.neighborOrderDay = day` 한 곳 · 수확 길 1870 · 결산 길 799 가 같은 함수를 부름. 기록 Day 91 줄이 이 글 |
| `leaf:open` · `leaf:shown` | 💠 누름 · 저절로 · 펼치기 끔 · 프롤로그 · 무늬 등급만 | 202~205 `GRADE_KO` 에 있는 등급만 · 265~266 | 부르는 곳 둘: game.html 3946(revealUnfurl · tap → open · 아니면 shown · 첫 꼴 = unfurlAlbumNote) · 4076(펼치기 끔 · 프롤로그 → shown · a.grade). 등급 id 넷(varie_grades.json plain · sanban · halfmoon · fullmoon) 가운데 무늬 셋이 GRADE_KO(job_shop 59) 이름과 같다 → 무지 잎은 줄 0 |
| (덧) 첫 꼴 | S.album 에 처음 든 꼴 | 124 `a.f` | 3945 `first = unfurlAlbumNote(u.card)` |
| `first:harvest` | 콩나물 harvestTotal 이 처음 1 이상 | 268 `ht`(콩나물 시루 harvestCount 합 · 142) | 무순을 먼저 거둬도 안 켜진다 |
| `first:spear` | ts.learned.spear | 269 | — |
| `first:root` | cutting_rooted | 271 `rootedOnDay === d` | propagation.js 2053 `c.rootedOnDay = S.day` · 2063 같은 자리에서 사건 |
| `first:sale` | plant_sold · cutting_sold · 새 종 판매 | 272~273 earnedBy pot + cutting + species | SALE_KINDS(shop.js 843~) 에서 돌봄 수고비 · 납품은 `order`(loop.js 1347 · creditShopOrder 524)라 안 든다. 덧 ③ 참고 |
| 진로 첫 일 셋 | order_done · care_return · breed_register | 275~277 done · saved · varieties 수 | job_shop 589 `J.done += 1` → 593 order_done · job_care settle 276 `J.saved += 1` → 277 care_return(돌려줄 때마다 늘 · 갈래 없음) · job_breed 272 push → 274 breed_register |
| `bday:*` · `day100:*` | 이름 붙인 그루 · 온 날 · 자른 날 | 279~288 `nickOf` · 360일 · 100일 | 한 해 360일(철 90 × 4) |
| `species:arrive` | origin shop · trade 의 gotDay · 맡은 그루 빼고 | 290 | — |
| `phase:*` | 몬스테라 그루 단계가 바뀐 날 | 213~227 diaryTurn · 처음 본 그루는 적기만 | S.pots(몬스테라)에서만 이름을 찾는다 → 새 종 그루는 줄 0 |
| `sale:*` · `sell_crop` | cutting_sold · plant_sold · 남는 채소 판매 | 293~295 earnedBy cut · pot · crop + cropPantry | — |
| `harvest:{작물}` | 먼저 거둔 것 | 297~299 손이 적은 차례 → 작물 표 차례 | loop.js harvestCrop(1634~) 안 1642 앞 · 1871 뒤 |
| `sky:*` | 원룸부터 · skyFor(S.day, S.sim).weather | 301~306 `movedOut ∨ homeOwned` · `opt.skyOf(d)` | loop.js 1168 `skyOf: d => io.light.skyFor(d, S.sim)` |
| `quiet:a` · `quiet:b` | 반지하 빈 날 · 짝 a 홀 b | 306 `d % 2 === 0 ? a : b` | 표 맨 아래 차례라 다른 후보가 있으면 안 선다 |

- 고르기
  - 1 무리는 그날 선 줄을 표 차례대로 다 적는다(330~334 · 총괄 가름 ㉠).
  - 나머지는 표 차례가 가장 앞선 한 줄이다(diaryPick 311~319 · 글이 안 서는 후보는 건너뜀).
- 하루 닫기 자리
  - loop.js 1168 `diaryCloseDay` → 1169 `S.day++`. 그날 줄은 날을 올리기 바로 앞에 적는다.
  - 밤사이 일은 날이 오른 뒤에 일어나 새 날 줄에 든다: 사건 카드 1588 · 그루 단계 1590 · 뿌리 · 결산.
  - plan-to-core-f2 E-1 과 같다.
- 세이브: save.js 칸 둘(diary · diaryWork). 칸이 없으면 null 이라 옛 세이브는 빈 일기로 열린다. «처음»은 지금 상태로 미리 채운다(diary.js 160~175).
  - 기록 ㉳ Day 151 옛 세이브: part 1 · first:harvest −1 · 회색 단추 · 한 줄.
  - 기록 ㉴: 연 날(151) 줄 0 · 다음 날(152) «하루 종일 맑았다.».

## 3. 총괄 가름 다섯

| 가름 | 코드 | 판 |
|---|---|---|
| 엔딩 날 1 무리 다 적기 | 330~334 | node 자 test_diary(core 기록 f2r1_node) · 판 기록에는 엔딩 날이 없다 |
| 쪽 머리 철 = seasonAt | game.html 8883 | 기록 ㉶ «Day 91 · 가을» = [나] «오늘» «Day 91 · 가을» · 사진 Day 77~90 머리 다 «가을»(반지하 Day 45 넘음 · 위 띠와 같음) |
| parcel b «문에 쪽지» | diary.js 49 | — |
| neighbor_order = 대사 1891 줄 | diary.js 60 | 기록 Day 91 줄 |
| first:varie · halfmoon · double 없음 | 0(64 주석뿐) | — |

## 4. 사진(f2r1 회귀 판 · 390)

- `390_f2_diary_open`
  - 제목 «일기»
  - Day 84~90 일곱 줄 · 머리 «Day n · 가을» · 한 줄씩 꺾임 없음
  - [‹ 이전 주] · [13 / 13] · [다음 주 ›] 회색 · [알겠습니다] · ✕
- `390_f2_diary_prev`: 12 / 13 · Day 77~83 · [다음 주 ›] 켜짐.
  - 가장 긴 줄 «윗집 할머니가 추석 음식을 갖다주신다고 했다.»가 390 에서 한 줄이다.
- `390_f2_me_btn`: Day 91 반지하 [📔 일기] 켜짐 · [몬이는 누구?] 옆.
- `390_f2_me_btn_empty`: Day 151 원룸 옛 세이브 [📔 일기] 회색 · 단추 줄 밑 한 줄 «하루를 넘기면 … 넘겨 볼 수 있습니다»가 390 에서 한 줄.
- 같은 화면 다른 글과 다른 말: 없음.

## 5. 총괄이 사진에서 본 것 — 명세대로인가

| 본 것 | 기록(f2r1) | 명세 | 참인가 |
|---|---|---|---|
| 한 주 일곱 줄 중 «콩나물을 거뒀다.» 넷(Day 84~90) | 84 · 87 · 88 · 89 거둠 · 85 · 90 남는 채소 팔기 · 86 kids2 | 고르는 차례 «… 새 잎 > 거둠 > 날씨»(§F2) · 표 무리 8 이 무리 9(quiet a/b) 위. 반지하 빈 날에 거둔 날이면 거둠이 선다. 명세 뜻 그대로다 | 참 — 그날 거뒀다 |
| 앞 주(Day 77~83)도 거둠 넷 | 77 · 78 · 79 · 81 | 위와 같음 | 참 |
| «할머니가 준 추석 음식을 먹었다.» 이틀 내리 | 80 chuseok:a → 82 · 83 side_dish | 표 `ev:side_dish` «chuseok a 뒤 이틀 · 사흘(두 번)» · 뒷일 배너가 두 번 선다 | 참 — 그날 배너가 섰다 |

- 그래서 고칠 것은 «거짓»이 아니라 «되풀이»다. 재미 몫이고, 글은 총괄 말대로 growth 숫자(growth-f2-diary) 뒤에 세운다.
- 그때 쓸 수 있는 사실 둘(후보만 · 지금 고르지 않음)
  - 거둔 수: plan 은 «그날 거둔 판 수를 턴이 따로 안 낸다»고 `{n}판` 을 버렸다. 이제 diary.js 가 하루 앞머리에 작물마다 거둔 횟수(`hk` · 129~137)를 사진 찍으므로 그날 거둔 시루 수를 셀 수 있다. 다만 «판»(곳간 꾸러미)과 «시루 거둔 횟수»가 같은 수인지는 growth 숫자로 먼저 잰다.
  - 추석 음식 둘째 날: 두 뒷일은 pending 의 날만 다르다. 둘째 날 글을 따로 두려면 «몇 번째 뒷일인가»를 가를 칸이 필요하다(값 0 · 새 칸).

## 6. 덧 (어긋남 아님)

- ① 일기 창 손가락 — 사진 `diary_open` · `diary_prev`
  - 지금: 일기 창이 열린 동안 손가락이 [알겠습니다]를 «여기를 눌러 보세요»로 짚는다. 열린 창 공통 갈래(game.html 7216~ · `.go` 를 짚음)를 탄다.
  - 비슷한 창: 할 일 창은 «읽는 창»이라 손가락을 거두었다(C11 #13 · 7224~7226). 일기 창도 사람이 열어 읽는 창이다(창 머리 주석 2592 «읽는 창이다»).
  - 거짓 글은 아니다. 거두려면 #diaryPanel 에 `data-nofinger="1"`(7223 갈래) 한 줄이면 된다. 값 0.
  - 고칠 쪽: 총괄 가름 → core.
  - 반지하 손가락이 서는 판(두 바퀴 규율 안)에서만 보인다.
- ② 진로 문턱을 손으로 박음 — diary.js 248 `30 · 30 · 3`
  - 지금 엔진 문턱(SHOP_JOB · CARE_JOB · BREED_JOB `.ending`)과 같다. plan 표도 «milestones[30]»으로 적었다.
  - 문턱이 바뀌면 일기만 남는다. `SHOP_JOB.ending.regulars` 꼴로 읽으면 한 곳이 된다.
  - 글 «서른 · 셋»도 같이 바뀌어야 하므로, 문턱을 바꿀 때 plan 글과 함께 본다.
- ③ 구근 판매도 `first:sale` 을 켠다
  - game.html 19530 sellCormNow 가 creditSpeciesSale(`species` 칸)로 들어가, 첫 판매가 알로카시아 구근이면 «처음으로 식물이 팔렸다.»가 선다.
  - plan 표는 새 종 [💰 팔기](19509)만 적었다. 구근은 심으면 그루가 되는 식물 몸이라 거짓은 아니다. plan 이 받는다(글 0).

## 7. 본 것 · 못 본 것

- 본 것: 위 §1~§6. node 자(test_diary)는 core 기록 이름만 봤고 다시 돌리지 않았다. 크롬은 안 띄웠다.
- 못 본 것
  - 사진 `390_f2_me_btn_after`(기록 ㉵ 로 대신 봄)
  - 엔딩 날 쪽(㉲)
  - 무지 잎 펼친 날(㉴ plan 잴 차례)
  - 새 종을 먼저 판 판(㉶ plan 잴 차례)
  - 이 셋은 판 기록에 없다. 코드로는 §2 · §3 에서 갈래를 봤다.
