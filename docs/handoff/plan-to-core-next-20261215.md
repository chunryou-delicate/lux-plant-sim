# plan → core: F2 뒤 덩이 미리 대조 — U2 나머지 · U7 · U8 · U4 · U16 · U17 · C 첫 묶음 (2026-12-15)

총괄 12-15 09:02 청 — F2 다음 core 차례 덩이의 글과 엔진 칸을 F2 때(0d9e6176)처럼 짓기 전에 대 둔다.
코드는 HEAD 0d9e6176(core 코드는 465d9d63 과 같음)에서 읽었다. 값 0 · 문턱 0. 줄 번호는 이 해시의 것이다.
덩이마다 (가) core 가 짓는 데 필요한 글이 다 서 있나 (나) «참인 조건» · 엔진 칸이 지금 코드 이름 · 자리와 맞나 (다) 업적 열쇠가 F2 일기 열쇠와 같나 (라) 고아 캐논 grep 을 본다.

## 총괄 12-15 09:21 가름 (이 파일 아래 권함이 그대로 정해짐)

- ㉮ C 무늬 셋: 업적 표가 배너 아래 줄을 갖는다 — `처음으로 무늬 잎을 봤다.` · `처음으로 하프문 잎이 나왔다.` · `처음으로 풀문 잎이 나왔다.`(새). 업적 배너에만 서고 일기에는 안 선다(F2 걷음 그대로).
  - «풀문» · «하프문»은 등급 이름(varie_grades.json ko · job_shop.js 59 GRADE_KO)과 같다(grep). «하프문 잎»은 화면 글에 이미 있다(game.html · quest.js 셋) · «풀문 잎»은 같은 꼴이다.
- ㉯ `first:double` 은 첫 묶음에서 뺀다 → 업적 열셋 · 화면 «🏅 업적 n/13». 엔진 신호를 새로 세우는 일은 C 둘째 묶음 후보(plan-ui-fun «C 둘째 묶음 후보»).
- ㉰ U17 ㉣ 은 이번에 안 넣는다(11-04 가름 ㉠ ㉡ ㉢ · 1941 주석 그대로). 후보로 남김(줄 둘 · propagation.js 1453 · 643).
- U2 나머지 ② 거래 확인 창은 늘 noFinger(이름 그루 팔기 창과 같음 · 11-04 «판다 확인 창 손가락 쉼» 큐와 같은 일). ① knock 꼬리표는 core 가 길을 고른다.
- packAlbum 'unknown' 버림은 C 덩이에서 core 가 고친다(§7 그대로).
- plan-ui-fun C 명세(열쇠 표 · 화면 · 참인 조건)와 U17 절에도 같은 가름을 적었다.

## 0. 한눈에

| 덩이 | (가) 글 | (나) 엔진 칸 | 총괄 가름 청 |
|---|---|---|---|
| U2 나머지 | 글 없음(자리 · 손가락만) | 이름 있음 | ② 거래 창 늘 noFinger(정함) |
| U7 | 넷 중 둘([원룸으로 이사] · [분갈이])은 이미 까닭을 말한다 · 둘([납품] · [돌려준다])은 글이 없어 새로 씀 | 이름 있음 | — |
| U8 | 점 까닭 셋 · 기한 배너가 없어 새로 씀 | [상점] 점은 이미 있다(잉여 · 중고 거래 연락) | — |
| U4 | 표 줄 단위가 틀려 고침 · 새로 씀 | 이름 있음 | — |
| U16 | 서 있음(plan-ui-fun U16 단서 표) | 이름 다 있음 · 줄 번호만 밀림 | — |
| U17 | ㉠ ㉡ ㉢ 서 있음 | 이름 다 있음 · 줄 번호만 밀림 | ㉣ 안 넣음(정함 · 후보로 남김) |
| C 첫 묶음 | 업적 배너 아래 줄 셋 — 업적 표가 가짐(정함) | 칸 여섯 고침 · 옛 세이브 채움 둘 거짓 · 세이브 묶음 하나 | ㉮ ㉯ 정함 · 열셋 |

- (라) 고아 캐논: 이 파일의 새 글 · plan-ui-fun U 표 · U16 · U17 · C 절에서 grep 고아|엄마|집에 전화 0(규칙 줄 «대사 글은 grep 고아|엄마 를 먼저 한다» 하나 뺌).

## 1. U2 나머지 (글 0)

총괄 11-04 기록(master-campaign 267)에서 «U2 나머지»로 넘긴 둘이다.

- ① 손가락 튐(#hint.knock) 꼬리표가 화면 왼쪽 밖으로 나간다(HINT_OOB L −11~−22 · red86~89 probe_u11_u6 · HEAD 에도).
  - 자리: game.html 1359 @keyframes hintKnock(30% 에 translate(-50%, -10px) scale(1.12)) · #hint 는 translate(-50%, 0) · §knock 4724.
  - 참인 조건: 튀는 0.3초 동안에도 #hint 상자 왼쪽 ≥ 0 · 오른쪽 ≤ 화면 폭. 고치는 길(튐 크기 · 자리 당김)은 core 가 고른다. 글은 안 바뀐다.
  - 잴 차례: ㉮ probe_u11_u6 knock 판에서 HINT_OOB 0 · 360 · 390.
- ② 거래 확인 창 손가락. 원천 0 경고 창(warn)일 때만 물러서고, 보통 거래 창은 손가락이 [판다]를 짚을 수 있다(game.html 22994~23002 · showVarieAsk({ warn: gone0 }) · §updateHint 7169~7174).
  - 후보 · 고른 것 · 까닭
    - ㉠ 거래 창도 늘 noFinger: true(이름 붙인 그루 팔기 창 19399 과 같은 꼴) — 고름. 창 제목이 «{ko} — {won}원에 팝니다. 되돌릴 수 없습니다.»(SELL_ASK_KO.deal)라 «여기를 눌러 보세요»가 창 뜻(한 번 멈춤)과 엇갈린다. 거래로 데려오는 손가락은 창 밖 [거래하기]에서 끝난다.
    - ㉡ 그대로(버림): 같은 꼴 두 창(이름 그루 팔기 · 거래)이 손가락을 달리 한다.
  - 참인 조건: 창이 떠 있는 동안 #hint 가 안 선다. 창을 닫으면 손가락 차례가 그대로 돈다.
  - 잴 차례: ㉯ 중고 거래 연락이 온 판에서 [거래하기] → 창 동안 손가락 0 · [아직] 뒤 손가락이 다시 선다.

## 2. U7 회색 단추

- 이미 섬(짓지 않음)
  - [원룸으로 이사]: game.html 23328 §moveOut — 못 가면 banner(moveMoneyLineKo() || '아직 이사할 수 없습니다'). 단추는 disabled 가 아니라 .dim + aria-disabled 다(B1 ⑤ #9 · D97 · 8146~8148).
  - [분갈이]: 9290 — 포트가 없으면 줄 밑 cutWhy 에 repotNoPotKo() 한 줄이 늘 선다(plan §12 ㉦). 같은 말을 배너로 또 내면 한 화면에 같은 말이 둘이라 안 더한다.
- 새로: [납품](12540 shopOrderRowsHtml · disabled title «맞는 것이 아직 없습니다») · [돌려준다](12737 careRowsHtml · disabled title «아직 낫지 않았습니다»). title 은 폰에서 안 보인다.
  - 꼴: [원룸으로 이사]처럼 disabled 대신 .dim + aria-disabled="true" 로 두고, 누르면 배너 하나를 낸다. 판정 · 값 · 손님 셈은 그대로다.

| 단추 | 갈래 | 제목 | 아래 줄 | 참인 조건 |
|---|---|---|---|---|
| [납품] | ㉮ 맞는 것 없음 | `아직 못 냅니다` | `주문 줄에 맞는 것이 아직 없습니다` | JOB.candidatesFor(S, o).length === 0 이고 ㉯ 가 아님 |
| [납품] | ㉯ 맞는 것을 내놓음 | `아직 못 냅니다` | `맞는 것은 내놓은 중입니다 — [내리기] 뒤에 냅니다` | candidatesFor 가 내놓은 것(c.listing · q.listing — job_shop.js 527 · 557)을 빼서 0 이고, 그 거르개만 풀어 세면 1 이상 |
| [돌려준다] | — | `아직 못 돌려줍니다` | `아직 낫지 않았습니다 — 나으면 단추가 켜집니다` | r.savedOn == null(job_care.js 249 careHealed 가 아직 거짓) |

- 폭(맑은 고딕 굵게 · 놀이 중 배너 글 폭 360 157px · 390 187px)
  - 제목 «아직 못 냅니다» 8자 128px · 네 폭 한 줄. «아직 못 돌려줍니다» 10자 166px · 360 두 줄(Noto 한 줄) · 390 한 줄.
  - 아래 줄(12px 굵게): ㉮ 19자 188px · ㉯ 29자 276px · [돌려준다] 26자 264px · 모두 두 줄.
- 후보 · 고른 것 · 까닭
  - 지금 title 글 «맞는 것이 아직 없습니다»를 제목으로(버림): 13자 211px 이라 360 · 390 모두 두 줄이다. 같은 낱말은 아래 줄로 옮겼다(«맞는 것이 아직 없습니다» · «아직 낫지 않았습니다»).
  - [돌려준다] 아래 줄에 낫는 법(care_problems.json teaches)을 쓰기(버림): 돌봄은 고장을 맞히는 놀이다(clue · teaches). 회색 단추가 답을 말하면 놀이가 사라진다. 실마리는 몬이 care_stuck 이 이미 준다(job_care.js 250).
  - ㉯ 를 안 가르기(버림): 맞는 삽수를 중고 거래에 올려 둔 사람에게 «아직 없습니다»는 거짓으로 읽힌다(눈앞에 있는데). 맡은 그루(care)는 내 것이 아니라 ㉮ 그대로 참이다.
- 잴 차례: ㉰ 진로 가게 판 · 맞는 것 0 인 주문에서 [납품] 누름 → ㉮ 배너 · 판정 그대로 ㉱ 맞는 삽수를 내놓은 판 → ㉯ ㉲ 돌봄 판 · 나음 전 [돌려준다] → 배너 · 나은 날 단추 초록 ㉳ 360 · 390 TLINES(critic8_i 꼴).

## 3. U8 새 일 알림

- 지금 있는 것: [상점] 점(navShop data-dot · §syncNavDots game.html 15088). 잉여 채소 · 중고 거래 연락을 이미 말한다(U 표 «연락 1건»은 5판 뒤 사라짐). 주문판 #orderBoard 은 [상점] 판 안(2962)이라 점 자리는 그대로 navShop 이다.
- 더할 것 — 점은 하나 그대로, 까닭만 는다(§syncNavDots 머리말 «점을 늘린 것이 아니라 같은 점이 까닭을 하나 더 받는 것» · «저기에 할 일이 있다»).

| 까닭 | 조건 | title 글(점 · 폰에선 안 보임) |
|---|---|---|
| 낼 수 있는 주문 | S.jobShop.orders 가운데 JOB.candidatesFor(S, o).length > 0 인 주문 수 n > 0 (쉬는 판 주문 포함) | `납품할 수 있는 주문 {n}건` |
| 돌려줄 수 있는 화분 | S.jobCare.requests 가운데 savedOn != null 인 수 n > 0 | `돌려줄 수 있는 화분 {n}개` |
| 새 주문 · 새 맡김 | 그날 턴에 order_new · care_new 가 섰고 그 뒤 [상점]을 아직 안 열었음(할 일 점 questNewSeen 꼴 · 세이브 안 함 · 불러온 뒤엔 꺼짐) | `새 주문 {n}건` · `새 맡김 {n}건` |

- 기한: 사건 order_expired(job_shop.js 446 · 쉬는 판 474)가 선 날 배너 하나. 지금은 기록 줄 «⌛ {손님}의 주문 기한이 지났습니다»(loop.js 1335)뿐이라 8판 «말없이 사라짐».

| 갈래 | 제목 | 아래 줄 | 참인 조건 |
|---|---|---|---|
| 하나 | `⌛ 기한이 지났습니다` | `{손님} 주문 · {찾던 것}` | 그날 order_expired 하나. {손님} = 사건 customerId 의 ko · {찾던 것} = orderWantKo({ kind, need })(사건에 kind · need 가 실림) |
| 둘 이상 | `⌛ 기한이 지났습니다` | `주문 {n}건 — 손님마다 기록에 적혔습니다` | 그날 order_expired n ≥ 2 |

  - 폭: 제목 11자 179px · 360 두 줄(Noto 한 줄) · 390 한 줄. 아래 줄 예 «옆집 대학생 주문 · 잎 5장 이상 삽수»는 두 줄 안.
  - «기한이 지났습니다»는 기록 줄과 같은 낱말이다.
- 두는 것 · 까닭
  - 돌봄 기한(care_expired): 맡김판 줄 «n일 남음»과 몬이 care_stuck 이 먼저 말하고, 비판 판이 걸린 것은 주문이다(8판). 다음 판에 본다.
  - 기한 하루 전 알림: 낼 수 있으면 위 «낼 수 있는 주문» 점이 이미 선다. 낼 수 없으면 할 일이 없다(점 규율).
- 잴 차례: ㉮ 주문 도착 날 [상점]을 안 열면 점이 남고 열면 «새 주문» 까닭만 꺼짐 ㉯ 맞는 그루가 생긴 날 점 ㉰ 나음 날 점 · 돌려준 뒤 꺼짐 ㉱ 기한 지난 날 배너 하나(둘이면 둘째 줄) ㉲ 잉여 · 연락 까닭은 그대로.

## 4. U4 씨앗 남은 몫

- 표 줄 고침: «2일 치 남음 · 하루 치는 지금 심긴 시루가 한 회전에 쓰는 수로 센다»는 단위가 틀렸다. 한 회전은 콩나물 5일 · 무순 7일(first_play.js 123 · 215 harvestDays)이고, 시루 하나가 한 회전에 한 봉지를 쓴다(§resowCrop · seedsUsed = 심은 시루 수). 그 셈으로 «2일 치»라 쓰면 실제로는 10~14일 남은 판에서 거짓이다.
- 글: 가방 씨앗 칸(§drawBag BAG_GROUPS · bagSlotHTML · game.html 9902~) 아래 .boxline 꼴 한 줄.

| 갈래 | 글 | 참인 조건 |
|---|---|---|
| n ≥ 1 | `{n}번 심을 만큼` | P = 그 씨앗의 작물이 놓인 시루 · 판 수(cropPotList(S.firstPlay, S.day) 의 kind 같고 placed) > 0 · n = floor(가진 씨앗 ÷ P) |
| n = 0 | `한 번 심기에 모자람` | 0 < 가진 씨앗 < P |
| P = 0 | (줄 없음) | 그 작물 시루가 방에 없음 |

  - 씨앗 ↔ 작물: cropKindOf(kind).seedItemId(bean_seed · radish_seed · game.html 11753 과 같은 길).
  - n ≤ 1 이면 글 색 var(--gold)(.eta 와 같음). 주문이 하루 걸린다(7748 주석).
  - 폭(9.5px 보통 · 맑은 고딕): «2번 심을 만큼» 64px · «12번 심을 만큼» 70px · «한 번 심기에 모자람» 92px. 칸 안 폭은 사진으로 잰다(㉯ · 넘으면 keep-all 로 두 줄 — 이삿짐 줄 «{n}개 · 놓으면 이어서 자랍니다»도 여러 줄이다).
- 후보 · 고른 것 · 까닭
  - «{n}번 심을 만큼»(고름): 회전 수는 날 가정이 없어 늘 참이다.
  - «약 {d}일 치»(버림): 시차 판(거둔 날이 시루마다 다름)과 거둔 날 안 심는 판에서 날 수가 거짓이 된다.
  - «{n}일 치»(버림): 위 단위 틀림.
- 잴 차례: ㉮ 콩나물 시루 3 · 씨앗 7 → «2번 심을 만큼» · 씨앗 2 → «한 번 심기에 모자람»(금색) ㉯ 360 · 390 칸 사진 ㉰ 무순 판도 같은 셈.

## 5. U16 (가) 서 있음 · (나) 이름 다 있음

| 명세 칸 | 지금 자리(0d9e6176) |
|---|---|
| §bandOfPot · game.html 13065 | 13236 |
| §waterSeasonNow | 13267 |
| 밤 턴 waterBand · loop.js 996~1002 | 974 · 996 · 1070(턴에 실음) |
| potDry 글 «흙이 말랐습니다 — {n}일째입니다 (주기 {m}일)» | loop.js 1072 |
| 물 준 기록 «(다음은 {주기}일 뒤)» · state.js §waterPot | state.js 1343 |
| 💡 «받는 빛이 늘었습니다» · game.html 15350 | 15604 |
| [자세히] «밝고 더운 자리일수록 빨리 마른다» · 5884 | 6020 · «지금 막힌 것» 5988 |
| 💧 «물을 줬습니다 / 흙이 촉촉해졌습니다 — 다시 자랍니다» | 하나 22464 · 묶음 22499(runBatch · 명세 «묶음이면 마른 그루가 다 potDryWhy 일 때만»과 맞음) |
| 그루 기억 «_lastDry 꼴» | loop.js 1561 은 기록 «바뀔 때만» 기억이다. 지난 턴 waterBand 는 새 칸(이름은 core) |
| WATER_INTERVAL_BY_BAND · BAND_RANK | state.js 1263 · game.html 15427 |
| TLINES | tools/probe_critic8_i.mjs |

## 6. U17 (가) 서 있음 · (나) 이름 다 있음

| 명세 칸 | 지금 자리 |
|---|---|
| PLACE_DARK_KO.varieDim 넷 | game.html 20273~20278 |
| §varieDimWarn step | 20457 · step = varieLightStepOfBand(here.band) |
| cuttingVarieMid | dialogue.js 1946 · 주석 1941(«어두움 20% · 중간 50% · 밝음 80%» → 40 / 90 / 90) |
| 삽수 [자세히] «밝을수록 무늬가 잘 난다» · 5802 | game.html 5937 |
| MON_LIGHT_KO.bright | 10836 |

- ㉣(자를 때 기록 «새 잎 무늬율 … 20% · 50% · 80%»)은 총괄 11-04 가름(㉠ ㉡ ㉢ + 1941 주석) 밖이다. 넣을지 총괄 가름을 청한다. 넣으면 줄이 둘이다: propagation.js 1453(자를 때 기록 · VARIE_LIGHT) · 643(자르기 미리 보기 «놓는 자리가 정합니다(lightTable …)»). 명세는 1452 하나만 셌다.

## 7. C 첫 묶음

### (다) 업적 열쇠 ↔ F2 일기 열쇠

- F2 표(0d9e6176)에 없는 업적 열쇠 넷: `first:varie` · `first:halfmoon`(F2 에서 걷음) · `first:fullmoon`(처음부터 F2 에 없음) · `first:double`(걷음).
- ㉮ 무늬 셋(`first:varie` · `first:halfmoon` · `first:fullmoon`)
  - F2 에서 걷은 까닭(같은 날 leaf:* 에 늘 짐)은 일기 차례 다툼이라, 업적에는 없다. 업적으로는 산다(보상 자리 — 돋보기 · 온습도계).
  - 걸리는 것: C 화면 «찍히는 날 배너 아래 줄 = 같은 열쇠의 F2 일기 글 · 새 글을 안 만든다»가 이 셋에서 빈다.
  - 후보 · 고른 것 · 까닭
    - ㉠ 업적 표가 이 셋의 아래 줄을 갖는다(권함): 옛 F2 글 둘을 되살리고 하나를 더한다 — `처음으로 무늬 잎을 봤다.` · `처음으로 하프문 잎이 나왔다.` · `처음으로 풀문 잎이 나왔다.`(새 · 15자). 셋 다 찍힌 일 그대로라 참이고, 배너가 다음 날로 밀려도 참이다(날을 안 말함).
    - ㉡ 그날 leaf:* 일기 줄을 아래 줄로(새 글 0): 업적 배너가 «하루 하나»로 이튿날 밀리면 «{그루} {n}번째 잎을 펼쳐 봤다.»가 어제 일이라 거짓이다.
    - ㉢ C 에서도 뺀다: 보상 표의 돋보기(first:varie) · 온습도계(first:halfmoon) 자리를 잃는다.
  - 일기 쪽: 그날 일기는 leaf:* 줄이 같은 일을 말한다. «업적 날 일기 줄도 같은 열쇠» 규칙은 이 셋만 «같은 날 leaf:* 줄»로 읽는다.
- ㉯ `first:double`
  - 엔진 신호가 없고(F2 0d9e6176 B) 화면에 «쌍혹» 낱말이 0 이다. C 명세 «참인 조건»이 이미 «못 재면 첫 묶음에서 뺀다»고 정해 두었다.
  - 권함: 첫 묶음에서 뺀다. 열넷 → 열셋 · 화면 «🏅 업적 n/13». 보상 표에는 안 걸려 있다.
- 나머지 열 개(first:harvest · first:spear · first:root · first:sale · move:oneroom · home:buy · first:delivery · first:care_return · first:breed_name · count:harvest30)는 F2 열쇠와 이름이 같다. 셈도 F2 와 같게 맞춘다(아래 (나) first:sale · first:care_return · move:oneroom).

### (나) 엔진 칸

| 열쇠 | 명세 칸 | 지금 코드 |
|---|---|---|
| `first:varie` · `first:halfmoon` · `first:fullmoon` | §notePotLeafGrades 의 `assigned` | 등급은 잎이 날 때 정해지고(§assignPotLeafGrades) 펼치기가 켜져 있으면 드러남은 뒤다. `assigned` 로 세면 명세 «참인 조건» «드러난 날로 센다 · 펼치기 전에 찍히면 등급을 먼저 말해 버린다»와 어긋난다. 드러난 날 = F2 leaf:* 와 같은 자리(§revealUnfurl tap · §flushUnfurl · 펼치기 끔 · 프롤로그는 §notePotLeafGrades 곧장 배너 길 · game.html 3985~4032) |
| `first:root` | propagation.js 2056 | 2063(사건 cutting_rooted) |
| `first:sale` | plant_sold · cutting_sold(shop.js 2680) | §dealListing 2629 · 사건 2692 + 새 종 [💰 팔기](game.html §sellSpeciesNow · shop.js §creditSpeciesSale 533 · 사건 id 없음). F2 first:sale 과 같은 셈이다 |
| `first:sale` 옛 세이브 | 팔린 게시글(status)의 contactedOnDay | 거짓 — 팔리면 게시글이 걷힌다(shop.js 2668 listings.filter). shop.earnedBy 의 pot · cutting · species 합 > 0 이거나 tutorial.varieSale.count > 0 이면 'unknown' |
| `move:oneroom` | 사건 moved_out(tutorial.js 1233) | 1237. 날은 F2 와 같이 story.movedInOnDay(oneroom.js 252 · 같은 이사 손) |
| `first:care_return` | job_care.js §returnCare(292) 첫 날 | 사건 care_return(job_care.js §settle 276~278) — 손으로 돌려줌 · 기한 날 저절로(auto) 둘 다 · 사건에 first: J.saved === 1 이 이미 실린다. 옛 세이브: S.jobCare.saved ≥ 1 이면 'unknown' |
| `first:delivery` | §deliverOrder(577) | 그대로(사건 order_done 593) |
| `first:breed_name` | 272 · J.varieties | 그대로(J.varieties[i].day · 272 · 사건 breed_register 274) |
| `first:harvest` · `first:spear` · `home:buy` · `count:harvest30` | — | 그대로(first_play.js 2428 · loop.js 904 · tutorial.js 884 · ending.js 202 · dialogue statusHarvest30 4376 `>= 30`) |
| 화면 · 도감 | .qrow.done 743 · §leafCardOf · §potLeafSkinsOf | game.html 741 · shop.js 2084 · 2129 · leafGradesSeen 은 shop.js 1858(그루 칸) |

- 세이브 묶음: save.js §packAlbum(1024)은 수(Number.isFinite)만 싣는다. 옛 세이브 채움 'unknown' 이 저장 · 불러오기에서 빠진다. S.album · S.records 둘 다 'unknown' 을 받게 묶음을 고쳐야 명세 «날 모름»이 선다.
- F1 §unfurlAlbumNote(3894)는 S.album[card] != null 이면 «처음 보는 무늬다»를 안 붙인다. 채움 뒤에는 이미 본 꼴에 안 붙는다(참).

### 잴 차례(C 명세 ㉮~㉲에 더함)

- ㉳ 펼치기 켠 판: 하프문 잎이 난 날이 아니라 💠 로 펼친 날(또는 이튿날 아침)에 «첫 하프문»이 찍힌다.
- ㉴ 옛 세이브(판매 있음) → first:sale «날 모름» · 저장 뒤 다시 불러도 «날 모름»(packAlbum · records).
- ㉵ 기한 날 저절로 돌려준 판에서 «첫 돌려줌»이 그날 찍힌다.
