# plan → core: F2 자취 일기 — 글 표 엔진 대조 · 화면 글 넷 (2026-12-15)

총괄 12-15 청 ②(core 가 짓기 전에 표의 «그날 일어난 일(엔진)» 칸을 지금 코드와 줄마다 대 본다) · core 12-15 청(화면 글 넷 · 가른 것 일곱).
정본은 [plan-ui-fun-20261103.md](plan-ui-fun-20261103.md) «F2 글 표»다. 이 파일은 바뀐 것만 모은다. 코드는 HEAD 959d92f5(core 코드는 465d9d63 과 같음)에서 읽었다.
값 0. 글은 거짓 줄 둘만 고쳤다(아래 D).

## A. 엔진 칸 — 이름 · 자리가 달라 고친 줄

| 열쇠 | 표의 옛 칸 | 지금 코드 |
|---|---|---|
| `move:oneroom` | tutorial.movedOut 이 선 날 | story.movedInOnDay(oneroom.js 252). movedOut 은 참 · 거짓뿐이라 날이 없다 |
| `career:*` | 진로를 고른 날 | story.job.since. 처음은 job_* §start*Job(game.html §startShopNow 꼴 — 같은 손에서 moveIntoOwnedHome), 바꾼 날은 job_switch §switchJob |
| `career_end:*` | game.html shopEndSub 와 같은 조건 | 문턱에 닿은 날 = jobShop.milestones[30] · jobCare.milestones[30] · jobBreed.milestones[3](SHOP_JOB · CARE_JOB · BREED_JOB .ending). shopEndSub 는 끝맺음 카드 부제(JOB_GOAL_KO)다. 카드 날(story.jobs[id].endedOn)은 그 이튿날 아침이라 «서른이 됐다»는 문턱 날에 적는다 |
| `ev:kimchi` · `ev:side_dish` | 뒷일 배너가 선 날 | turn.events 의 { id: 'bj_followup', key }(events_banjiha §stepBanjihaEvents ①). kimchi 는 parcel a 이튿날 아침, side_dish 는 chuseok a 뒤 이틀 · 사흘 |
| `ev:neighbor_order` | 반찬가게 사건 날 | 사건 neighbor_order(loop.js §neighborOrderStep). 수확 길 · Day 110 결산 길(lastDay) 둘 다 |
| `leaf:open` | F1 💠 를 눌러 펼친 날 | §revealUnfurl(u, { tap: true }) · 무늬 등급(varie: true)만 |
| `leaf:shown` | 저절로 드러난 날 | §flushUnfurl → §revealUnfurl(tap 없음) · 펼치기 끔 · 프롤로그(§assignPotLeafGrades 곧장 배너 길) · 무늬 등급만 |
| (덧) 첫 꼴 | S.album 에 처음 든 꼴 | §unfurlAlbumNote 가 참(꼴 카드 id 로 셈 · 무지는 카드 없음) |
| `first:harvest` | 처음 거둔 날 | turn.cropNow.harvestTotal 이 처음 1 이상(콩나물). ts.learned.harvest 는 작물을 안 가려 무순이 먼저면 «콩나물» 글이 거짓 |
| `first:root` | 처음 뿌리 | 사건 cutting_rooted(propagation.js 2063) |
| `first:sale` | 식물(삽수 · 화분)이 처음 팔린 날 | plant_sold · cutting_sold(shop.js §dealListing) · 새 종 [💰 팔기](game.html §sellSpeciesNow → SPC.takeSpeciesForSale · 사건 id 없음 — 셀 자리 하나 필요). 새 종을 빼면 새 종을 먼저 판 판에서 뒤 삽수 판매 날 «처음으로»가 거짓 |
| 진로 첫 일 셋 | 첫 납품 · 첫 돌려줌 · 첫 품종 이름 | order_done(job_shop.js 593) · care_return(job_care.js 277) · breed_register(job_breed.js 274) |
| `species:arrive` | 새 종을 들인 날 | origin shop · trade 의 gotDay(species.js 398 · 429~431). care · cut · corm 은 안 셈 |
| `phase:*` | 그 그루 단계 | 몬스테라 그루 turn.plants[].growthPhase.phaseId(plant_grow §phaseAt · 가장 새 잎). leaf_mature 는 성숙 굴림이 붙은 잎만 |
| `sale:*` · `sell_crop` | 팔린 날 · 판 날 | cutting_sold · plant_sold / crop_surplus_sold · pantry_crop_sold(state.js §sellCropSurplus · §sellPantryCrop) |

- 있음 · 이름 같음(그대로): BJ_KEYS 아홉 · 단추 수(bjChoicesOf — 둘: cat1 · cat2 · parcel · truck · kids1 · chuseok / 하나: cat3 · grandma · kids2) · story.homeOnDay · story.ending.doneOnDay · ts.learned.spear(tutorial.js 884) · harvestTotal(loop.js 904) · 단계 열쇠 셋 · skyFor(.weather clear · cloudy · rain) · potNameKo · josa.js.

## B. 걷은 줄 셋

- `first:varie` · `first:halfmoon`
  - 첫 드러남 날에 같은 드러남의 `leaf:*`(무리 3)가 늘 이긴다. core 가름대로 «처음»을 지나간 것으로 적으면 한 번도 안 선다.
  - varieSeen · varieHalfMoon 장면은 튜토 모그루 프롤로그에만 선다(game.html 4033 · 4034).
  - 처음 본 날은 `leaf:*` 뒤 «처음 보는 무늬다.»(S.album)가 말한다.
- `first:double`
  - 쌍혹을 알리는 사건 · 칸이 엔진에 없다(growth_adapter 의 twins 는 잎 지우기용).
  - «쌍혹» 낱말이 게임 화면에 한 번도 안 서서, 일기에서 처음 보는 낱말이 된다.

## C. 고르는 차례 고침 둘

- 1 무리 예외: 그날 선 1 무리 줄을 표 차례대로 다 적는다.
  - 후보: 위 것 하나만(지금 표) · 다 적기 · 셋 중 둘을 걷기.
  - 고른 것: 다 적기.
  - 까닭: 엔딩 뒤 진로를 고를 때까지 날이 잠긴다(game.html §endingLockedNow · 칩 «진로를 골라야 다음 날»). 그래서 `home:buy` · `move:home` · 첫 `career:*` 가 늘 한 날이고, 위 것만 쓰면 뒤 둘은 한 번도 안 선다. 셋 다 그날 참이고 판에 한 번뿐이다.
  - 그 쪽: «집을 계약했다. 내 집으로 이사했다. 가게를 열었다.»(저장 꼴은 core 가 가름 — 같은 d 줄 여럿 · 한 열쇠).
- 쪽 머리 «Day {n} · {철}»의 {철} = SEASON_KO[seasonAt(ts, d)]([나] 창 «오늘» 줄 · game.html 5581).
  - skyFor 의 season 은 반지하(novice 모드 · state.js SIM_MODES)에서 여름 고정이다. 쓰면 위 띠(tutSeason)가 «가을»인 날 쪽 머리가 «여름»이다.

## D. 글 고침 둘 (거짓 줄)

| 열쇠 | 옛 글 | 새 글 | 까닭 |
|---|---|---|---|
| `ev:parcel:b` | 윗집 택배에 쪽지를 붙였다. | 윗집 택배가 잘못 와서 문에 쪽지를 붙였다. | 카드 단추는 «문에 쪽지를 붙인다»다(dialogue.js EVENT_CARDS parcel). 쪽지 자리가 틀렸다. 새 글은 카드 글 «잘못 와 있다» · 단추 «문에 쪽지»만 옮겼다 |
| `ev:neighbor_order` | 반찬가게 사장님이 오늘 거둔 걸 사 가셨다. | 아랫길 반찬가게 사장님이 우리 채소를 사 가셨다. | 결산 길은 «가장 최근에» 거둔 것을 가져간다(plan §17 에서 배너를 고친 자리). 새 글은 게임 대사 neighborOrder 첫 줄 그대로다 |

- 무늬 등급만(`leaf:*`): 펼침 줄에는 무지 잎도 든다. 무지 잎에 «무늬가 드러났다»는 거짓이다. 산반 · 하프문 · 풀문은 모두 받침으로 끝나 «{등급}이다»가 늘 맞는다.
- 고아 캐논: 표 안 grep 고아|엄마|집에 전화 0. 새 글 둘에도 없다.

## E. core 가른 일곱 — 모두 받음

1. 하루 한 줄은 nextDay 앞머리에 그날(S.day) 것을 적는다. 밤사이 일은 다음 날 줄. 받음 — 표 «그날»과 같다(아침 카드 · 뒷일 · 아침 저절로 드러남이 그날 줄에 든다).
2. 단추 둘인 카드를 안 고른 날은 ev 줄 없음 · 단추 하나 카드는 뜬 날. 받음 — 고른 단추가 없으면 a · b 글이 거짓이다.
3. first:* «처음» 칸(S.diaryWork.once) · 져도 지나감 · 옛 세이브 미리 채움. 받음 — 그래서 위 B 의 둘을 걷었다.
4. first:varie · first:halfmoon 을 드러난 때로 셈. 받음 — 다만 B 로 걷는다.
5. bday · day100 은 날짜 그대로. 받음 — F3 생일 몬이 줄이 들어오면 그때 맞춘다.
6. species:arrive 는 shop · trade 만. 받음 — 맡은 그루는 손님 것이고, 자른 윗부분 · 심은 구근은 새로 «들인» 것이 아니다.
7. harvest:{작물} 여럿이면 먼저 거둔 것. 받음 — 표 그대로다.

## F. 화면 글 넷 (core 청 · 가계부 §monthNav · §ledgerBack 꼴)

| 자리 | 글 | 참인 조건 |
|---|---|---|
| ① 창 제목 | `일기` | 가계부 제목(«첫 달 가계부»)처럼 그림 글자 없이. 그림 글자는 [나] 창 단추 «📔 일기»에만 |
| ② 넘기기 | `‹ 이전 주` · `{n} / {m}` · `다음 주 ›` | 쪽이 둘 이상일 때만 선다(가계부와 같은 규칙). 첫 쪽 · 끝 쪽에서 그쪽 단추는 회색 |
| ③ 빈 일기 — 회색 단추 아래 한 줄 | `하루를 넘기면 그날 일이 한 줄 적힙니다 — 그때부터 여기서 넘겨 볼 수 있습니다` | 적힌 줄이 0 일 때만. 줄은 하루를 넘길 때 적힌다(E-1)라 참이다. 가계부 한 줄과 같은 꼴 · 길이(45자) |
| ④ 닫기 | `알겠습니다` · ✕(aria «닫기») | core 임시 그대로 받음 |

## 잴 차례 (표의 ㉮~㉱에 더함)

- ㉲ 엔딩 날 쪽에 home:buy · move:home · career 세 줄이 차례대로 선다.
- ㉳ 반지하 Day 45 넘은 날 쪽 머리 철이 위 띠(tutSeason)와 같다.
- ㉴ 무지 잎을 펼친 날 leaf:* 줄이 없다.
- ㉵ Day 110 결산 길 반찬가게 날에 새 글이 선다.
- ㉶ 새 종을 먼저 판 판에서 뒤 삽수 판매 날 «처음으로 식물이 팔렸다»가 안 선다.
- ㉷ 빈 일기(새 판 Day 0 · 옛 세이브)에서 ③ 한 줄 · 회색 단추 · 하루 넘긴 뒤 첫 줄과 함께 ③ 이 사라진다.
