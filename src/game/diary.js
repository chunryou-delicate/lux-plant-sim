/* ============================================================
   src/game/diary.js — F2 자취 일기(plan-ui-fun-20261103 §F2 · «F2 글 표» 11-03 · 총괄 12-15 가름)
   ------------------------------------------------------------
   사람이 하는 일: [나] 창 [📔 일기]를 눌러 지난 날을 넘겨 본다. 하루가 넘어갈 때 한 줄이 저절로 쌓인다.

   ★ 순수 모듈이다 — DOM · 생장 창(io)을 모른다. 게임(game.html)과 하네스가 같은 함수를 부른다(총괄 12-15 덧).
     하루 닫기   loop §nextDay 가 날짜를 올리기 «바로 앞»에 `diaryCloseDay(S, { skyOf })` — 그날(S.day) 한 줄을 S.diary 에 적는다
     밤사이 일   loop §nextDay 끝에 `diaryTurn(S, turn)` — 그루 단계가 바뀐 것을 새 날 몫으로 적어 둔다
     거둠        loop §harvestCrop 이 `diaryHarvestCounts(S)` 앞 · 뒤로 `diaryNoteHarvest(S, before)` — 먼저 거둔 작물 차례
     잎 드러남   화면(💠 누름 · 아침 저절로 · 펼치기 끔 · 프롤로그)이 `diaryNoteLeaf(S, 'leaf:open' | 'leaf:shown', pot, leafNo, grade, first)`
                 (하네스가 잎 줄을 세려면 등급이 드러나는 자리에서 같은 함수를 부른다 — 게임 «펼치기 끔» 길이면 'leaf:shown')
   ★ 그날 일어난 일 = (하루 앞머리 상태 사진 wip.snap 과 지금 상태의 차이) + (날짜가 박힌 칸이 오늘인 것) + (손이 적어 둔 notes).
     밤사이 일(새 잎 · 단계 · 아침 사건 · 뒷일 배너 · 뿌리)은 다음 날 줄에 든다 — 아침에 사람이 보는 날이 그날이다.
   ★ 세이브 칸 둘(처음 쓸 때 선다 · newState 칸 아님 — save §KNOWN_STATE_KEYS 에 안 든다)
     S.diary      = [{ d, k, a }]  열쇠로 적는다(글이 아니라) · a 는 글에 넣을 값(그루 이름 · 번째 · 등급 …)
     S.diaryWork  = { wip: { d, part, snap, notes }, once: { 'first:*': 날 | -1 }, ph: { 화분 id: 단계 id }, rooms, best, full }   (rooms · best · full — F2-b)
       once — «처음»은 한 번뿐이다. 그날 더 높은 줄에 져도 지나간 것으로 적는다. -1 = 지난 일(날 모름 · 옛 세이브에서 미리 채움)
       part — 하루 중간에 연 판(옛 세이브 · 되감긴 판). 그날 앞쪽 일을 모르므로 날씨 · 빈 날 줄(9)을 안 쓴다(지어내지 않는다)
   ★ 옛 세이브는 빈 일기로 연다 — 지난 날을 지어내지 않는다. «처음»은 지금 상태로 이미 지난 것을 미리 채워 거짓 «처음»을 막는다.
   ★ 12-15 F2-b 되풀이 거름(plan 3eb34bed · growth d05f0332 — 66판 모두 가장 잦은 글 «콩나물을 거뒀다.» 70%+ · 한 쪽 같은 글 넷+ 90%)
     고르기(§diaryPickDay): 1 무리(이사 · 내 집 · 진로)가 있으면 1 다 + 4 무리(처음 · 고비) 다 · 없으면 나머지에서 한 줄 + 4 무리 다
       나머지 한 줄 — 되풀이 열쇠(R: harvest:* · sell_crop · sky:* · quiet:*)는 최근 7일(d−7 … d−1)에 섰으면 쉰다 · 다 쉬면 가장 오래전에 선 줄
       고른 줄이 R 이고 4 무리가 있으면 R 은 뺀다(날마다 하는 일로 «처음» 날을 채우지 않는다) · 조용한 날 줄은 방을 안 가린다(짝홀 걷음 · 돌려 쓴다)
     새 열쇠 넷 — first:crop(콩나물 아닌 작물 처음) · count:harvest(작물마다 50 · 100 · 200 · 300 · 500 · 그 뒤 500마다) · room:harvest(이사 온 방에서 그 작물 처음) · best:harvest(하루 최고 · Day 0 부터 센 일기만)
     일기 칸 더함 셋(S.diaryWork) — rooms { oneroom | home: [작물 id] } · best(하루 최고 거둔 수) · full(Day 0 부터 셌나 1 | 0)
   ★ 12-15 F2-c 삽수 줄(plan 11a1fcc0 · 몬스테라 삽수 S.cuttings 만 · 배너 없음)
     first:repot(처음 분갈이 · pottedOnDay — 그날 손) · first:cut_leaf(삽수 첫 새 잎 · 밤사이 cutting_leaf) — 4 무리
     cutleaf:varie(삽수 무늬 잎 · 등급 GRADE_KO) — 3 무리 · cut:root · cut:repot(둘째부터 «또») — 6 무리 R(이레에 한 번)
     밤사이 잎은 §diaryTurn 이 turn.events 의 cutting_leaf 를 새 날 쪽지로 적는다(게임 · 하네스 같은 nextDay 한 길)
   ★ 값 0 — 아무 수도 안 바꾼다. 화면에 안 열면 그만이다(쌓기는 늘 한다).
   ⚠ 자취 줄(who: 'jachwi')이다 — 수를 말해도 된다. 고아 캐논: 가족 낱말 0(누구에게 쓰는 글이 아니다).
============================================================ */
import { cropSites, CROP_KINDS, cropPotPlaced } from './first_play.js';
import { josa } from './josa.js';
import { potNameOf, nickOf } from './nick.js';
import { SPECIES_KO } from './species.js';
import { BJ_KEYS, NIGHT_KEYS, bjChoicesOf, rainedLastNight } from './events_banjiha.js';
import { nightDrawOn } from './dialogue.js';
import { GRADE_KO } from './job_shop.js';
import { catNameOf, CAT_UNNAMED } from './dialogue.js';   /* 12-26 y11 — 고양이 이름 */

/* ── 글 표(plan «F2 글 표» 글자 그대로 · plan 이 대조한다) ─────────────── */
export const DIARY_KO = Object.freeze({
  /* 1 이사 · 내 집 · 진로 */
  'move:oneroom': '반지하를 나와 원룸으로 이사했다.',
  'home:buy': '집을 계약했다.',
  'move:home': '내 집으로 이사했다.',
  'career:shop': '가게를 열었다.',
  'career:care': '돌봄 일을 시작했다.',
  'career:breed': '육종을 시작했다.',
  'career_end:shop': '단골이 서른이 됐다.',
  'career_end:care': '살린 화분이 서른이 됐다.',
  'career_end:breed': '이름 붙인 품종이 셋이 됐다.',
  /* 2 사건 카드 · 뒷일 */
  'ev:cat1:a': '창밖 고양이에게 멸치를 조금 줬다.',
  'ev:cat1:b': '창밖 고양이를 가만히 봤다.',
  'ev:cat2:a': '그 고양이가 또 왔다. 멸치를 줬다.',
  'ev:cat2:b': '그 고양이가 또 왔다. 가만히 봤다.',
  'ev:cat3': '고양이가 창 앞 햇볕에 길게 누워 있었다.',   /* 12-26 y11 — 옛 줄 · 이름을 안 고르고 넘긴 날 */
  'ev:cat3:a': '고양이에게 이름을 지어 줬다. 볕이.',
  'ev:cat3:b': '고양이에게 이름을 지어 줬다. 식빵이.',
  'ev:parcel:a': '윗집 택배를 올려다 드렸다.',
  'ev:parcel:b': '윗집 택배가 잘못 와서 문에 쪽지를 붙였다.',   /* plan 0d9e6176 D — 카드 단추 «문에 쪽지» */
  'ev:truck:a': '창 앞에 트럭이 섰다. 빛 분포를 켜 봤다.',
  'ev:truck:b': '창 앞에 트럭이 섰다.',
  'ev:grandma': '윗집 할머니가 콩나물은 어둡게 키워야 하얗다고 하셨다.',
  'ev:kids1:a': '등굣길 아이들에게 손을 흔들었다.',
  'ev:kids1:b': '등굣길 아이들이 창 앞에 앉았다 갔다.',
  'ev:kids2': '그 아이들이 또 와서 인사했다.',
  'ev:chuseok:a': '윗집 할머니가 추석 음식을 갖다주신다고 했다.',
  'ev:chuseok:b': '윗집 할머니의 추석 음식을 사양했다.',
  /* ★ 12-25 x2d 새 사건 열한 장 — 되풀이 줄이 설 날에만 대신 선다(§diaryEv2Line) */
  'ev:mvbox:a': '창밖에 쌓인 박스를 하나 주워 왔다.',   /* 12-26 y15 */
  'ev:mvbox:b': '창밖에 쌓인 박스를 구경했다.',   /* 12-26 y15 */
  'ev:mvwall:a': '몬스테라 옆 벽에 작게 금을 그었다.',   /* 12-26 y15 */
  'ev:mvwall:b': '몬스테라가 얼마나 컸는지 눈으로 재 봤다.',   /* 12-26 y15 */
  'ev:photo1:a': '몬스테라 새 잎을 사진으로 남겼다.',
  'ev:photo1:b': '몬스테라 새 잎을 한참 들여다봤다.',
  'ev:photo2': '그날 사진을 찾았다. 몬스테라가 그새 많이 컸다.',
  'ev:varieguess:a': '첫 무늬는 점점이일 거라고 몬이에게 말했다.',
  'ev:varieguess:b': '첫 무늬는 반으로 갈릴 거라고 몬이에게 말했다.',
  'ev:trygreen:a': '시루 하나는 초록으로 키워 보기로 했다.',
  'ev:trygreen:b': '콩나물은 하던 대로 키우기로 했다.',
  'ev:trygreen2': '해 보자던 초록 콩나물을 정말 키워 냈다.',
  'ev:rain1:a': '비 그친 아침에 창을 조금 열었다.',
  'ev:rain1:b': '창에 맺힌 물방울을 한참 들여다봤다.',
  'ev:snail1:a': '화분에 붙은 달팽이를 풀잎에 놓아줬다.',
  'ev:snail1:b': '달팽이가 한 뼘 가는 걸 지켜봤다.',
  'ev:snail2': '창 유리에 달팽이가 지나간 길이 있었다.',
  'ev:photoeye': '그날 눈에 담은 몬스테라 새 잎을 떠올렸다.',
  'ev:catnose': '창 유리에 고양이 코 자국이 찍혀 있었다.',
  'ev:kidsagain:a': '그 아이들이 또 왔다. 이번엔 손을 흔들었다.',
  'ev:kidsagain:b': '그 아이들이 또 왔다. 고개로 인사했다.',
  'ev:twin': '한 콩에서 줄기가 둘 난 콩나물을 봤다.',
  'ev:catgift': '창밖에 깃털이 하나 놓여 있었다. {고양이}였을까?',
  'ev:coldwind:a': '가을바람이 들어와 창틈을 막았다.',
  'ev:coldwind:b': '창틈으로 드는 가을바람을 쐬었다.',
  'ev:firstlight': '창으로 아침 볕이 곧게 들어왔다.',
  'ev:barefoot:a': '창에 바짝 붙어 맨발의 주인을 찾았다.',   /* 12-26 y4 */
  'ev:barefoot:b': '맨발의 발소리에 가만히 귀를 기울였다.',
  'ev:ntwish:a': '몬이 그림에는 벽보다 큰 창이 있었다.',   /* 12-26 n1 — 몬이의 밤 그림. 고른 날이 아니라 그림이 온 날에 적는다(§diaryEv2Line) */
  'ev:ntwish:b': '몬이가 그린 식구는 다 몬이였다.',
  'ev:ntdream:a': '몬스테라가 높이 올라가는 꿈 그림을 받았다.',
  'ev:ntdream:b': '몬스테라가 물을 실컷 먹는 꿈 그림을 받았다.',
  'ev:ntface:a': '그림 속의 나는 활짝 웃고 있었다.',
  'ev:ntface:b': '그림 속의 몬이는 방보다 컸다.',
  'ev:kimchi': '윗집 할머니가 김치를 주셨다.',
  'ev:side_dish': '할머니가 준 추석 음식을 먹었다.',
  'ev:side_dish2': '할머니가 준 추석 음식을 마저 먹었다.',   /* 12-26 y16c — 둘째 날 */
  'ev:neighbor_order': '아랫길 반찬가게 사장님이 우리 채소를 사 가셨다.',   /* plan 0d9e6176 D — 결산 길 «오늘» 거짓 · 대사 neighborOrder 첫 줄 */
  /* 3 무늬 드러남(F1) */
  'leaf:open': '{그루} {n}번째 잎을 펼쳐 봤다. {등급}이다.',
  'leaf:shown': '{그루} {n}번째 잎의 무늬가 드러났다. {등급}이다.',
  'cutleaf:varie': '삽수에 무늬 잎이 났다. {등급}이다.',   /* F2-c — 그 밤 무늬 등급 잎(첫 하나) · 3 무리(R 밖) */
  /* 4 첫 기록 — first:varie · first:halfmoon · first:double 은 걷음(plan 0d9e6176 B: 첫 둘은 같은 드러남의 leaf:* 에 늘 짐 · 쌍혹은 엔진 신호 없음) */
  /* ★ 12-16 F2-d 반지하 «처음»(plan-friend-b §3 · 4 무리 · 판에 한 번) — first:harvest 앞뒤(서는 날 차례 · 같은 날 여럿이면 이 차례로 다 적힘) */
  'first:moni': '몬이를 처음 만났다.',
  'first:siru': '처음으로 시루를 방에 놓았다.',
  'first:sow:beansprout': '처음으로 콩 씨앗을 심었다.',
  'first:rent': '처음으로 월세가 나갔다.',
  'first:harvest': '처음으로 콩나물을 거뒀다.',   /* ★ 12-25 core p91 — 주문보다 먼저(거둔 날 저녁에 주문한다) */
  'first:order': '처음으로 상점에 주문했다.',
  'first:siru2': '시루가 둘이 됐다.',
  'first:monstera': '몬스테라가 왔다.',
  'first:nick': '처음으로 이름을 붙였다 — {이름}.',   /* 이름은 붙인 그대로(조사 없음) · 화면 §commitNick 쪽지 */
  'first:sow:musun': '처음으로 무 씨앗을 심었다.',
  'first:mix': '처음으로 한 상에 두 가지를 올렸다.',
  'first:lamp': '처음으로 식물등을 달았다.',
  'first:crop': '처음으로 {작물}{을/를} 거뒀다.',   /* F2-b — 콩나물 아닌 작물(무순) 처음 · 콩나물은 first:harvest */
  'first:spear': '몬스테라에 처음 새순이 올라왔다.',
  'first:root': '삽수가 처음 뿌리를 내렸다.',
  'first:repot': '처음으로 삽수를 분갈이했다.',   /* F2-c — pottedOnDay(§repotCutting · 그날 손) */
  'first:cut_leaf': '삽수에 처음 새 잎이 났다.',   /* F2-c — 밤사이 cutting_leaf(무늬 · 무지 가리지 않음) */
  'first:sale': '처음으로 식물이 팔렸다.',
  'count:harvest30': '콩나물을 서른 번 거뒀다.',
  'count:harvest': '{작물}{을/를} {n}번째 거뒀다.',   /* F2-b — 작물마다 고비(50 · 100 · 200 · 300 · 500 · 그 뒤 500마다) · 콩나물 30 은 위 줄 */
  'first:delivery': '처음으로 주문을 납품했다.',
  'first:care_return': '처음으로 맡은 화분을 돌려줬다.',
  'first:breed_name': '처음으로 품종 이름을 지었다.',
  /* 5 생일 · 백일(F3 · 이름 붙인 그루만) */
  'bday:pot': '{이름} 생일이다. 온 지 {n}년.',
  'bday:cut': '{이름} 생일이다. 자른 지 {n}년.',
  'day100:pot': '{이름} 백일이다.',
  'day100:cut': '{이름} 백일이다.',
  /* 6 새 종 · 단계 */
  'species:arrive': '{종}{을/를} 들였다.',
  'phase:spear_opening': '{그루} 새순이 펴지기 시작했다.',
  'phase:leaf_mature': '{그루} 잎 하나가 다 자랐다.',
  'phase:axis_rising': '{그루}에 새 줄기가 올라오기 시작했다.',
  'room:harvest': '{방}에서 처음 {작물}{을/를} 거뒀다.',   /* F2-b — 이사 온 방(원룸 · 내 집)에서 그 작물 처음 · 열쇠가 harvest: 로 시작하면 8 무리로 읽힌다 */
  'best:harvest': '하루에 {n}번 거뒀다. 가장 많이 거둔 날이다.',   /* F2-b — 하루 거둔 수 ≥ 3 · 이 일기가 센 하루 최고보다 많음 · Day 0 부터 센 일기만 */
  'cut:root': '삽수가 또 뿌리를 내렸다.',   /* F2-c — first:root 가 그 전에 선 뒤 · R */
  'cut:repot': '삽수를 또 분갈이했다.',   /* F2-c — first:repot 가 그 전에 선 뒤 · R */
  /* 7 판매 */
  'sale:cutting': '삽수가 팔렸다.',
  'sale:pot': '몬스테라 화분이 팔렸다.',
  'sell_crop': '남는 채소를 팔았다.',
  /* 8 거둠 — 열쇠는 harvest:{작물 id} */
  'harvest': '{작물}{을/를} 거뒀다.',
  /* 8 바쁜 날(m14 · 12-17 · plan-critic10-text §2) — 놓기 · 심기 · 물 · {판} = 시루 | 무순 판 · {n} = 둘 … 열 · 열하나부터 «{n}개»(§diaryCountWord) · R */
  'busy:place_sow': '{판} {n}{을/를} 새로 놓고 씨앗을 심어 물을 줬다.',
  'busy:sow': '{판} {n}에 씨앗을 심고 물을 줬다.',
  'busy:place': '{판} {n}{을/를} 새로 놓았다.',
  /* 9 날씨(원룸부터만) · 반지하 빈 날 */
  'sky:clear': '하루 종일 맑았다.',
  'sky:cloudy': '하루 종일 흐렸다.',
  'sky:rain': '비가 왔다.',
  /* 9 손을 쓴 날(12-23 · plan-b15-text §3) — 한 가지라도 한 날엔 «별일 없는 하루»가 안 선다 · 한 날 하나 · R · 꼴은 DIARY_ALT(번호 a.v) */
  'one:sow': '{판} 하나에 씨앗을 심고 물을 줬다.',
  'one:both': '시루와 무순 판에 씨앗을 심고 물을 줬다.',
  'one:order': '상점에 주문을 넣었다.',
  'one:hand': '할 일을 조금 하고 하루가 갔다.',
  /* 9 관찰(12-23 · plan-b15-text §7) — 손을 안 쓴 날이 도감 자람 칸이 처음 찬 날(S.dogam[…].d === 오늘 · 'unknown' 은 안 섬) · R */
  'see:bean_m': '콩나물 줄기가 제법 길어졌다.',
  'see:bean_l': '시루가 콩나물로 빽빽해졌다.',
  'see:musun_m': '무순 떡잎이 촘촘하게 올라왔다.',
  'see:musun_l': '무순이 판을 가득 채웠다.',
  /* 9 고양이 소식(12-25 mw1 · plan-b15-text §13-8) — 첫 방문 나흘 뒤부터 둘째 방문 전까지 · 판에 한 번 · 되풀이 줄(one:* · quiet:*)이 설 날에만 갈아 끼운다(§diaryCatLine) */
  'see:cat_meow': '골목에서 야옹 소리가 났다. 그 고양이였을까?',
  /* 9 첫 열흘과 밤비(12-26 y4) — quiet:* 가 설 날에만 갈아 끼운다(§diaryFirst10Line · 대신한 열쇠는 a.x) */
  'see:cat_think': '방을 들여다보던 고양이가 자꾸 생각났다.',
  'see:sill_sun': '창턱에 볕이 드는 걸 한참 봤다.',
  'see:night_rain': '자려고 누웠는데 빗소리가 들렸다.',
  'quiet:a': '별일 없는 하루였다.',
  'quiet:b': '조용히 지나간 하루였다.'
});
/* ★ 12-23 plan-b15-text §2 · §3 — 같은 열쇠의 다른 꼴(번호 1부터 · 0 은 위 DIARY_KO). 번호는 줄 값 a.v 로 싣는다(옛 줄은 번호 없음 = 0).
     ⛔ 열쇠를 가르지 않는다 — 가르면 7일 쉼이 풀려 바쁜 줄이 더 자주 선다 */
export const DIARY_ALT = Object.freeze({
  'busy:sow': Object.freeze(['{판} {n}에서 {작물}{이/가} 자라기 시작했다.', '씨앗을 {판} {n}에 나눠 심고 물을 줬다.', '{판} {n}{을/를} 챙기느라 손이 바빴다.']),
  'one:sow': Object.freeze(['{판} 하나에서 {작물}{이/가} 자라기 시작했다.', '{판}에 씨앗을 심었다. 물도 잊지 않았다.', '{판} 하나를 챙기고 하루를 보냈다.']),
  'one:both': Object.freeze(['시루와 무순 판에 물을 줬다.']),
  'one:order': Object.freeze(['필요한 것을 상점에서 주문했다.']),
  'see:cat_think': Object.freeze(['멸치를 먹고 간 고양이가 자꾸 생각났다.']),   /* y4 — 1 = 멸치를 준 판 */
  'see:sill_sun': Object.freeze(['창턱에 볕이 들었다. 밤에는 빗소리가 났다.'])   /* y4 — 1 = 그 밤에 비가 온 날 */
});
const SOW_KEYS = new Set(['busy:sow', 'one:sow']);
/* ★ 12-25 x2d — 새 사건 열한 장(ev2) · 그 줄이 대신한 되풀이 열쇠는 a.x(있던 저장 칸)에 산다 */
const EV2_KEYS = Object.freeze(['mvbox', 'mvwall', 'photoeye', 'catnose', 'kidsagain', 'varieguess', 'photo1', 'photo2', 'trygreen', 'trygreen2', 'rain1', 'snail1', 'snail2', 'twin', 'catgift', 'coldwind', 'firstlight', 'barefoot', 'ntwish', 'ntdream', 'ntface']);
const FIRST10_KEYS = Object.freeze(['see:cat_think', 'see:sill_sun', 'see:night_rain']);   /* 12-26 y4 */
const ev2Hid = e => (e && typeof e.k === 'string' && ((EV2_KEYS.includes(e.k.split(':')[1]) && e.k.startsWith('ev:')) || FIRST10_KEYS.includes(e.k)) && e.a && typeof e.a.x === 'string') ? e.a.x : null;
/* 오늘 심은 것이라야 참인 꼴(«씨앗을 심고 …») — 0 · 2 · 나머지 1 · 3 은 어제 심고 오늘 물만 준 날에도 참이다 */
const SOW_NEEDS_TODAY = Object.freeze([true, false, true, false]);
const lastVariantOf = (log, keys) => { for (let i = (log || []).length - 1; i >= 0; i--) { const e = log[i]; if (e && (keys.has(e.k) || keys.has(ev2Hid(e)))) return (e.a && Number.isInteger(e.a.v)) ? e.a.v : 0; } return null; };
/* busy:sow · one:sow 가 «같이» 쓰는 차례 — 앞 줄의 다음 번호 · 오늘 심은 것이 아니면 1 · 3 만 */
export function diarySowVariant(log, sownToday) {
  const last = lastVariantOf(log, SOW_KEYS); let v = last == null ? 0 : (last + 1) % 4;
  for (let i = 0; i < 4 && !sownToday && SOW_NEEDS_TODAY[v]; i++) v = (v + 1) % 4;
  return v;
}
/* (덧) leaf:* 줄이 S.album 에 처음 든 꼴이면 뒤에 붙인다 */
export const DIARY_FIRST_SEEN = '처음 보는 무늬다.';

/* ── 고르는 차례 — 표 위에서 아래(무리 1~9 · 같은 무리 안은 표의 위 줄) ─────────────── */
export const DIARY_ORDER = Object.freeze(Object.keys(DIARY_KO));
export const DIARY_GROUP = Object.freeze({
  move: 1, home: 1, career: 1, career_end: 1, ev: 2, leaf: 3, first: 4, count: 4,
  bday: 5, day100: 5, species: 6, phase: 6, room: 6, best: 6, cut: 6, cutleaf: 3, sale: 7, sell_crop: 7, harvest: 8, busy: 8, sky: 9, one: 9, see: 9, quiet: 9
});
const baseKey = k => (String(k).startsWith('harvest:') ? 'harvest' : String(k));
export function diaryRankOf(k) { const i = DIARY_ORDER.indexOf(baseKey(k)); return i < 0 ? Infinity : i; }
export function diaryGroupOf(k) { return DIARY_GROUP[String(k).split(':')[0]] || null; }
const HARVEST_KEYS = new Set(CROP_KINDS.map(c => `harvest:${c.id}`));
export function diaryKnownKey(k) { return typeof k === 'string' && (k === 'harvest' ? false : (!!DIARY_KO[k] || HARVEST_KEYS.has(k))); }
const PHASE_IDS = Object.freeze(['spear_opening', 'leaf_mature', 'axis_rising']);
const LEAF_KEYS = new Set(['leaf:open', 'leaf:shown']);
/* F2-b — 되풀이 열쇠(R) · 쉬는 날 수 · 방 이름 */
export const DIARY_REST_DAYS = 7;
export function diaryIsRepeat(k) { const x = String(k); return x.startsWith('harvest:') || x === 'sell_crop' || x.startsWith('sky:') || x.startsWith('quiet:') || x === 'cut:root' || x === 'cut:repot' || x.startsWith('busy:') || x.startsWith('one:') || x.startsWith('see:'); }   /* F2-c — 둘째 뿌리 · 분갈이 */
const ROOM_KO = Object.freeze({ oneroom: '원룸', home: '내 집' });
/* 지금 사는 이사 온 방 — 내 집 > 원룸 · 반지하는 null(F2-b room:harvest) */
export function diaryRoomOf(S) { const ts = (S && S.tutorial) || {}; return ts.homeOwned ? 'home' : ts.movedOut ? 'oneroom' : null; }
/* 작물마다 거둔 횟수 고비 — 앞머리 수 < n ≤ 지금 수 가운데 가장 큰 것(없으면 0) */
const HARVEST_MARKS = Object.freeze([50, 100, 200, 300, 500]);
export function diaryHarvestMarkIn(a0, a1) {
  let m = 0;
  for (const n of HARVEST_MARKS) if (a0 < n && n <= a1) m = n;
  for (let n = 1000; n <= a1; n += 500) if (a0 < n) m = n;
  return m;
}

/* ── 글 짓기 — 값이 하나라도 비면 빈 글(거짓 줄 대신 안 씀) ─────────────── */
/* m14 — 바쁜 날 줄의 셈 말(plan-critic10-text §2) · 둘 … 열(모두 받침 · «을») · 열하나부터 «{n}개»(«시루 12개를») · 하나 이하는 줄이 안 선다 */
const COUNT_WORD = Object.freeze(['', '', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열']);
export function diaryCountWord(n) { return Number.isInteger(n) && n >= 2 ? (n <= 10 ? COUNT_WORD[n] : `${n}개`) : null; }
export function diaryTextOf(e) {
  if (!e || !diaryKnownKey(e.k)) return '';
  const a = (e.a && typeof e.a === 'object') ? e.a : {};
  const alt = DIARY_ALT[baseKey(e.k)], t = (alt && a.v > 0 && alt[a.v - 1]) || DIARY_KO[baseKey(e.k)];   /* ★ 12-23 — 꼴 번호 */
  const busy = String(e.k).startsWith('busy:');
  const val = { '그루': a.g, 'n': busy ? diaryCountWord(a.n) : a.n, '등급': a.r, '이름': a.i, '종': a.s, '작물': a.c, '방': a.m, '판': a.p };
  let miss = false;
  const get = w => { const v = val[w]; if (v == null || v === '') { miss = true; return ''; } return String(v); };
  let s = t.replace(/\{(종|작물|n)\}\{을\/를\}/g, (_, w) => josa(get(w), '을', '를'));
  s = s.replace(/\{작물\}\{이\/가\}/g, () => josa(get('작물'), '이', '가'));   /* ★ 12-23 */
  s = s.replace(/\{(그루|n|등급|이름|종|작물|방|판)\}/g, (_, w) => get(w));
  s = s.replace('{고양이}', a.i || CAT_UNNAMED);   /* 12-26 y11 — 이름 없이 적힌 줄은 «그 고양이» */
  if (miss) return '';
  if (LEAF_KEYS.has(e.k) && a.f) s += ` ${DIARY_FIRST_SEEN}`;
  return s;
}

/* ── 하루 앞머리 상태 사진 — 차이로 «오늘 일어난 일»을 센다 ─────────────── */
export function diaryHarvestCounts(S) {
  const hk = {};
  for (const site of cropSites(S && S.firstPlay)) {
    const k = (site && site.kind) || 'beansprout';
    const pots = site && Array.isArray(site.pots) ? site.pots : [];
    hk[k] = (hk[k] || 0) + pots.reduce((a, p) => a + ((p && Number.isFinite(p.harvestCount)) ? p.harvestCount : 0), 0);
  }
  return hk;
}
export function diarySnapOf(S) {
  const ts = (S && S.tutorial) || {};
  const bs = S && S.firstPlay && S.firstPlay.beansprout;
  /* 콩나물 시루 거둔 횟수 합 — loop §attachEvents turn.cropNow.harvestTotal 과 같은 셈 */
  const ht = bs && Array.isArray(bs.pots) ? bs.pots.reduce((a, p) => a + ((p && p.harvestCount) || 0), 0) : 0;
  const eb = (S && S.shop && S.shop.earnedBy) || {};
  const B = ts.bjEvents;
  return {
    mo: !!ts.movedOut,
    sp: !!(ts.learned && ts.learned.spear),
    ht,
    hk: diaryHarvestCounts(S),
    eb: { pot: +eb.pot || 0, cut: +eb.cutting || 0, spc: +eb.species || 0, crop: (+eb.crop || 0) + (+eb.cropPantry || 0) },   /* spc — 새 종 [💰 팔기] · 구근(shop §creditSpeciesSale) */
    pend: (B && Array.isArray(B.pending) ? B.pending : []).filter(p => p && typeof p.key === 'string' && Number.isInteger(p.day)).map(p => [p.key, p.day]),
    done: (S && S.jobShop && +S.jobShop.done) || 0,
    saved: (S && S.jobCare && +S.jobCare.saved) || 0,
    vars: (S && S.jobBreed && Array.isArray(S.jobBreed.varieties)) ? S.jobBreed.varieties.length : 0,
    f: diaryFirstSnapOf(S)   /* ★ 12-16 F2-d */
  };
}
/* ★ 12-16 F2-d — 반지하 «처음» 칸. 하루 앞머리 사진(f)과 지금의 차로 «오늘»을 센다 · 앞머리에 f 가 없는 옛 사진은 오늘로 안 센다(흔적이 보이면 지난 것 · 거짓 «처음» 0)
     ps place_siru 끝 · pb 놓인 콩나물 시루 · sb/sm 지금 심겼거나 도는 콩나물 시루/무순 판(거둔 흔적 ht · hk 는 «전에 했나»에만) · rent 월세 낸 횟수 · seq 상점 주문 번호 · ma 몬스테라 옴 · mix crop_mix 끝 · lp 단 등 */
function diaryFirstSnapOf(S) {
  const ts = (S && S.tutorial) || {}, fp = (S && S.firstPlay) || null;
  const taken = (S && S.stamina && Array.isArray(S.stamina.questsTaken)) ? S.stamina.questsTaken : [];
  let pb = 0, sb = 0, sm = 0, pm = 0;   /* pm — 놓인 무순 판(m14 busy:* · 12-17) */
  for (const site of cropSites(fp)) {
    const k = (site && site.kind) || 'beansprout';
    for (const p of (site && Array.isArray(site.pots)) ? site.pots : []) {
      if (!p) continue;
      /* 심음 · 물 신호만(거둔 흔적은 «전에 했나» 쪽 — 거둔 날이 «처음 심은 날»로 잡히지 않게)
         ★ 12-16 총괄 03:03 — **놓였고**(cropPotPlaced · placedCropPots 와 같은 자) 심은 것만 센다. 가방 속 빈 시루는 makeCropPot 기본값으로 sown:true 이고
           놓는 순간 sown:false 가 된다(state.js §placeSiru) — 안 놓은 것까지 세면 첫 판 앞머리가 «이미 심음»이 되어 그날 [심기] 줄이 안 서고, 덮으면 안 놓은 판에 거짓 줄이 선다 */
      const live = cropPotPlaced(p) && (p.sown === true || p.startedOnDay != null);
      if (k === 'beansprout') { if (cropPotPlaced(p)) pb++; if (live) sb++; }
      else if (k === 'musun') { if (cropPotPlaced(p)) pm++; if (live) sm++; }
    }
  }
  const n0 = v => (Number.isInteger(v) && v >= 0 ? v : 0);
  return { ps: taken.includes('place_siru') ? 1 : 0, pb, sb, sm, pm, rent: n0(ts.rent && ts.rent.paidCount), seq: n0(S && S.shop && S.shop.seq),
           ma: (fp && fp.monstera && fp.monstera.arrived) ? 1 : 0, mix: taken.includes('crop_mix') ? 1 : 0, lp: n0(ts.lamp && ts.lamp.placed),
           bx: cropSites(fp).reduce((a, s) => a + ((s && Array.isArray(s.pots)) ? s.pots : []).filter(p => p && p.moveBox).length, 0),   /* ★ p80 — 아직 안 푼 이삿짐 판 */
           st: n0(S && S.stamina && S.stamina.totalSpent) };   /* ★ 12-23 p79 — 쓴 체력 합(오늘 쓴 것 spentToday 는 세이브에 안 실려 껐다 켜면 0) */
}
/* 이름 붙은 그루 · 새 종 · 삽수 수(F2-d first:nick · 옛 판 «지난 것») */
function diaryNamedCountOf(S) {
  const sp = (S && S.species && Array.isArray(S.species.pots)) ? S.species.pots : [];
  return [...((S && Array.isArray(S.pots)) ? S.pots : []), ...sp, ...((S && Array.isArray(S.cuttings)) ? S.cuttings : [])].filter(o => o && nickOf(o)).length;
}
const EMPTY_SNAP = Object.freeze({ mo: false, sp: false, ht: 0, hk: {}, eb: { pot: 0, cut: 0, spc: 0, crop: 0 }, pend: [], done: 0, saved: 0, vars: 0 });

/* «처음»을 이미 지난 것 — 옛 세이브를 열 때(일기 칸이 없는 판) 지금 상태에서 미리 채운다. 새 판은 아무것도 안 걸린다 */
function seedOnce(S) {
  const o = {}, past = k => { o[k] = -1; };
  const s = diarySnapOf(S), ts = (S && S.tutorial) || {};
  if (s.ht > 0) past('first:harvest');
  if (s.ht >= 30) past('count:harvest30');
  if (CROP_KINDS.some(c => c.id !== 'beansprout' && (s.hk[c.id] || 0) > 0)) past('first:crop');   /* F2-b */
  if (s.sp) past('first:spear');
  const cuts = (S && Array.isArray(S.cuttings)) ? S.cuttings : [];
  if (cuts.some(c => c && (c.rootedOnDay != null || c.status === 'rooted' || c.status === 'established')) || s.eb.cut > 0) past('first:root');
  /* F2-c — 옛 판은 화분 직삽과 분갈이를 못 가른다 ⇒ potted 면 넓게 지난 것(거짓 «처음» 대신 줄 하나를 잃는 쪽) */
  if (cuts.some(c => c && (c.potted || Number.isInteger(c.pottedOnDay)))) past('first:repot');
  /* 12-16 A4(총괄 12-15) — 삽수를 판 적이 있으면(eb.cut > 0) 판 삽수에 잎이 났을 수 있다 ⇒ 지난 것(거짓 «처음» 대신 줄 하나를 잃는 쪽 · first:root 와 같은 자) */
  if (cuts.some(c => c && (c.grewLeaves || 0) > 0) || s.eb.cut > 0) past('first:cut_leaf');
  const eb = (S && S.shop && S.shop.earnedBy) || {};
  if (s.eb.pot + s.eb.cut + s.eb.spc > 0 || (+eb.unknown || 0) > 0) past('first:sale');
  if (s.done > 0) past('first:delivery');
  if (s.saved > 0) past('first:care_return');
  if (s.vars > 0) past('first:breed_name');
  if (((ts.varieSale && ts.varieSale.count) || 0) > 0) past('first:sale');
  /* ★ 12-16 F2-d — 흔적이 있으면 지난 것(plan-friend-b §3 «옛 세이브» 칸) */
  const f = s.f;
  if ((Number.isInteger(S && S.day) ? S.day : 0) > 0) past('first:moni');
  if (f.ps || f.pb > 0) past('first:siru');
  if (f.sb > 0 || s.ht > 0) past('first:sow:beansprout');
  if (f.rent >= 1) past('first:rent');
  if (f.seq >= 1) past('first:order');
  if (f.pb >= 2) past('first:siru2');
  if (f.ma) past('first:monstera');
  if (diaryNamedCountOf(S) > 0) past('first:nick');
  if (f.sm > 0 || (s.hk.musun || 0) > 0) past('first:sow:musun');
  if (f.mix) past('first:mix');
  if (f.lp >= 1) past('first:lamp');
  return o;
}

/* 일기 칸을 세운다(처음 쓸 때 · 부팅 때 화면이 한 번 부른다). 하루 중간에 연 판은 part */
export function diaryEnsure(S) {
  if (!S) throw new TypeError('[일기] 상태가 없습니다');
  if (!Array.isArray(S.diary)) S.diary = [];
  let W = S.diaryWork;
  const day = Number.isInteger(S.day) ? S.day : 0;
  /* full — 이 일기가 Day 0(새 판)부터 셌나. 옛 세이브 · F2 세이브(칸 없음)는 0(best:harvest «가장 많이»를 지어내지 않는다) */
  if (!W || typeof W !== 'object') W = S.diaryWork = { wip: null, once: seedOnce(S), ph: {}, full: day === 0 ? 1 : 0 };
  if (!W.once || typeof W.once !== 'object') W.once = {};
  if (!W.ph || typeof W.ph !== 'object') W.ph = {};
  if (W.full !== 1) W.full = 0;
  if (!Number.isInteger(W.best) || W.best < 0) W.best = 0;
  /* rooms — 칸이 그 방에 들어온 뒤 생겼으면(옛 세이브 · F2 세이브 · 하루 중간에 연 판) 그 방의 작물은 «이미 거둔 것»(전에 거뒀는지 모른다 — 거짓 «처음» 0) */
  if (!W.rooms || typeof W.rooms !== 'object' || Array.isArray(W.rooms)) { W.rooms = {}; const r = diaryRoomOf(S); if (r) W.rooms[r] = CROP_KINDS.map(c => c.id); }
  if (!W.wip || W.wip.d !== day) W.wip = { d: day, part: day > 0 ? 1 : 0, snap: diarySnapOf(S), notes: [] };
  if (!Array.isArray(W.wip.notes)) W.wip.notes = [];
  return W;
}

/* 손이 적어 두는 그날 일(잎 드러남 · 거둠 · 단계) — 오늘(S.day) 몫 */
export function diaryNote(S, k, a = null) {
  const W = diaryEnsure(S);
  const n = { k: String(k) };
  if (a && typeof a === 'object') n.a = { ...a };
  W.wip.notes.push(n);
  return n;
}
/* 잎 드러남 — 게임(game.html §revealUnfurl · §notePotLeafGrades)과 하네스가 같은 손으로 적는다.
   k = 'leaf:open'(💠 누름) | 'leaf:shown'(아침 저절로 · 펼치기 끔 · 프롤로그) · grade = 그 잎 장부 등급 id · first = S.album 에 처음 든 꼴
   그루 이름은 nick §potNameOf(화면 §potNameKo 와 같은 한 곳) · 그루가 없으면(팔림) 이름을 몰라 글이 안 선다 */
export function diaryNoteLeaf(S, k, pot, leafNo, grade, first = false) {
  if (!grade || !GRADE_KO[grade]) return null;   /* 무늬 등급(산반 · 하프문 · 풀문)만 — 무지 잎에 «무늬가 드러났다»는 거짓(plan 0d9e6176 D) */
  return diaryNote(S, k, { g: pot ? potNameOf((S && S.pots) || [], pot) : null, n: leafNo, r: (grade && GRADE_KO[grade]) || null, f: first ? 1 : 0, x: grade || null });
}
/* 거둠 — before = 거두기 전 diaryHarvestCounts(S) · 늘어난 작물을 작물 표 차례로 적는다(한 손에 여럿이면 표 차례 · 여러 손이면 먼저 거둔 것이 먼저) */
export function diaryNoteHarvest(S, before) {
  const now = diaryHarvestCounts(S), out = [];
  for (const c of CROP_KINDS) if ((now[c.id] || 0) > ((before && before[c.id]) || 0)) out.push(diaryNote(S, `harvest:${c.id}`, { c: c.ko }));
  return out;
}
/* 밤사이 단계 — turn.plants 줄마다 단계 id 가 바뀌었으면 새 날 몫으로 적는다(처음 보는 그루는 적기만 · 앞 단계를 모르면 안 씀) */
export function diaryTurn(S, turn) {
  const W = diaryEnsure(S);
  const pots = (S && Array.isArray(S.pots)) ? S.pots : [];
  for (const r of (turn && Array.isArray(turn.plants)) ? turn.plants : []) {
    const id = r && r.growthPhase && r.growthPhase.phaseId;
    if (!r || !r.potId || typeof id !== 'string') continue;
    const prev = W.ph[r.potId];
    if (prev && prev !== id && PHASE_IDS.includes(id)) {
      const p = pots.find(x => x && x.id === r.potId);
      if (p) diaryNote(S, `phase:${id}`, { g: potNameOf(pots, p) });
    }
    W.ph[r.potId] = id;
  }
  for (const k of Object.keys(W.ph)) if (!pots.some(p => p && p.id === k)) delete W.ph[k];
  /* F2-c — 밤사이 삽수 새 잎(propagation §stepCuttings 사건 cutting_leaf) · 새 날 쪽지(그 밤 한 장 · 쪽지는 32장까지라 잎마다 안 적음)
       first:cut_leaf 쪽지 n = 그 밤 난 잎 수(§diaryCandidatesOf 가 «그 전에 난 잎이 없었나»를 가른다) · 무늬 등급 잎은 첫 하나만 */
  const leaves = ((turn && Array.isArray(turn.events)) ? turn.events : []).filter(e => e && e.id === 'cutting_leaf');
  if (leaves.length) {
    diaryNote(S, 'first:cut_leaf', { n: leaves.length });
    const v = leaves.find(e => e.variegated && e.grade && GRADE_KO[e.grade]);
    if (v) diaryNote(S, 'cutleaf:varie', { r: GRADE_KO[v.grade], x: v.grade });
  }
}

/* ── 그날 일어난 일 목록(후보) — 고르기 전 · node 자가 바로 잰다 ───────────────
   wip = 그날 칸({ d, part, snap, notes }) · once = «처음» 칸(여기서 적는다) · opt.skyOf(d) → { weather } */
export function diaryCandidatesOf(S, wip, once = {}, opt = {}) {
  const d = wip.d, prev = wip.snap || EMPTY_SNAP, now = diarySnapOf(S);
  const ts = (S && S.tutorial) || {}, st = (S && S.story) || {};
  const notes = Array.isArray(wip.notes) ? wip.notes : [];
  const out = [];
  const add = (k, a) => { if (diaryKnownKey(k)) out.push(a ? { k, a } : { k }); };
  /* 처음 — 오늘 났으면 줄 후보 · 오늘이 아니어도 지난 것이 보이면 지난 것으로(-1) */
  const first = (k, today, past, a = null) => {
    if (once[k] != null) return;
    if (today) { once[k] = d; add(k, a); } else if (past) once[k] = -1;
  };
  /* 1 이사 · 내 집 · 진로 */
  if (st.movedInOnDay === d) add('move:oneroom');   /* plan 0d9e6176 A — 원룸에 온 날(oneroom §moveIntoOneroom) */
  if (st.ending && st.ending.doneOnDay === d) add('home:buy');
  if (st.homeOnDay === d) add('move:home');
  if (st.job && st.job.id && st.job.since === d) add(`career:${st.job.id}`);
  /* 끝맺음 — 문턱에 닿은 날(가게 단골 30 · 돌봄 살린 30 · 육종 품종 3 · job_* §ending) · 카드 날(story.jobs[id].endedOn)은 그 이튿날이라 안 씀(plan 0d9e6176 A) */
  for (const [j, J, n] of [['shop', S && S.jobShop, 30], ['care', S && S.jobCare, 30], ['breed', S && S.jobBreed, 3]]) if (J && J.milestones && J.milestones[n] === d) add(`career_end:${j}`);
  /* 2 사건 카드 — 단추 둘이면 고른 단추가 있어야(안 고르고 넘긴 날은 글이 거짓) · 단추 하나는 뜬 날 */
  const B = ts.bjEvents;
  if (B && B.seen) for (const key of BJ_KEYS) {
    if (B.seen[key] !== d || EV2_KEYS.includes(key)) continue;   /* x2d — 새 열한 장은 §diaryEv2Line */
    if (bjChoicesOf(key) >= 2) { const c = B.choice && B.choice[key]; if (c === 0 || c === 1) add(`ev:${key}:${c === 0 ? 'a' : 'b'}`); }
    else add(`ev:${key}`);
    if (key === 'cat3' && !catNameOf(S)) add('ev:cat3');   /* 12-26 y11 — 안 고른 날도 누워 있던 것은 참이다 */
  }
  /* 뒷일 배너(김치 · 반찬 택배) — 앞머리에 예약돼 있던 것이 오늘까지 치러져 빠졌으면 */
  { const left = (now.pend || []).map(([k, pd]) => `${k}@${pd}`);
    for (const [k, pd] of prev.pend || []) {
      const i = left.indexOf(`${k}@${pd}`);
      if (i >= 0) { left.splice(i, 1); continue; }
      if (pd <= d && (k === 'kimchi' || k === 'side_dish')) add(k === 'side_dish' && !(now.pend || []).some(([q]) => q === k) ? 'ev:side_dish2' : `ev:${k}`);   /* 12-26 y16c */
    } }
  if (ts.neighborOrderDay === d) add('ev:neighbor_order');
  /* 3 무늬 드러남 */
  const leafNotes = notes.filter(n => n && LEAF_KEYS.has(n.k) && n.a);
  for (const n of leafNotes) add(n.k, { g: n.a.g, n: n.a.n, r: n.a.r, ...(n.a.f ? { f: 1 } : {}) });
  /* F2-c — 삽수 무늬 잎(그 밤 첫 하나) */
  { const cv = notes.find(n => n && n.k === 'cutleaf:varie' && n.a && n.a.r); if (cv) add('cutleaf:varie', { r: cv.a.r }); }
  /* 4 첫 기록 */
  /* ★ 12-16 F2-d 반지하 «처음»(plan-friend-b §3) — 오늘 = 앞머리 f 와 지금 f 의 차(앞머리에 f 가 없으면 오늘 아님) · 지난 것 = 지금 흔적 */
  { const pf = prev.f || null, nf = now.f;
    const up = (was, is) => !!pf && !was(pf) && is(nf);
    const sowedB = (x, sn) => x.sb > 0 || ((sn && sn.ht) || 0) > 0, sowedM = (x, sn) => x.sm > 0 || ((sn && sn.hk && sn.hk.musun) || 0) > 0;
    first('first:moni', d === 0 && !wip.part, d > 0);
    first('first:siru', up(x => !!x.ps, x => !!x.ps), !!(nf.ps || nf.pb > 0));
    first('first:sow:beansprout', !!pf && !sowedB(pf, prev) && nf.sb > 0, sowedB(nf, now));
    first('first:rent', up(x => x.rent >= 1, x => x.rent >= 1), nf.rent >= 1);
    first('first:order', up(x => x.seq >= 1, x => x.seq >= 1), nf.seq >= 1);
    first('first:siru2', up(x => x.pb >= 2, x => x.pb >= 2), nf.pb >= 2);
    first('first:monstera', up(x => !!x.ma, x => !!x.ma), !!nf.ma);
    /* 첫 이름 — 화면(§commitNick)이 이름 없던 것에 새 이름을 붙인 그 순간 쪽지 · 오늘 붙인 것 말고 이름 붙은 것이 없을 때만(옛 판의 «처음» 거짓 0) · 지운 뒤 다시 붙인 것은 once 가 막는다 */
    const nn = notes.filter(n => n && n.k === 'first:nick' && n.a && typeof n.a.i === 'string' && n.a.i);
    const named = diaryNamedCountOf(S);
    first('first:nick', nn.length > 0 && named <= nn.length, named > 0 || nn.length > 0, nn.length ? { i: nn[0].a.i } : null);
    first('first:sow:musun', !!pf && !sowedM(pf, prev) && nf.sm > 0, sowedM(nf, now));
    first('first:mix', up(x => !!x.mix, x => !!x.mix), !!nf.mix);
    first('first:lamp', up(x => x.lp >= 1, x => x.lp >= 1), nf.lp >= 1); }
  first('first:harvest', now.ht > prev.ht && now.ht > 0, now.ht > 0);
  /* F2-b — 콩나물 아닌 작물을 처음 거둔 날(그 작물 수 0 → 1 이상 · 한 번) */
  { const ph = prev.hk || {}, others = CROP_KINDS.filter(c => c.id !== 'beansprout');
    const c = others.find(k => !(ph[k.id] || 0) && (now.hk[k.id] || 0) > 0);
    first('first:crop', !!c, others.some(k => (now.hk[k.id] || 0) > 0), c ? { c: c.ko } : null); }
  first('first:spear', now.sp && !prev.sp, now.sp);
  const cuts = (S && Array.isArray(S.cuttings)) ? S.cuttings : [];
  first('first:root', cuts.some(c => c && c.rootedOnDay === d), cuts.some(c => c && (c.rootedOnDay != null || c.status === 'rooted' || c.status === 'established')));
  /* F2-c — 처음 분갈이 · 처음 삽수 잎(뿌리 → 분갈이 → 첫 잎 차례)
       ⚠ 칸이 이미 선 판(F2 · F2-b 세이브)은 새 열쇠를 seedOnce 로 못 채운다 ⇒ «처음»은 그 전 흔적이 없을 때만(전에 분갈이한 삽수 · 전에 난 잎이 보이면 지난 것) */
  { const potDays = cuts.filter(c => c && Number.isInteger(c.pottedOnDay)).map(c => c.pottedOnDay);
    first('first:repot', potDays.includes(d) && !potDays.some(x => x < d), potDays.length > 0); }
  { const ln = notes.find(n => n && n.k === 'first:cut_leaf'), grew = cuts.reduce((a, c) => a + ((c && c.grewLeaves) || 0), 0);
    const tonight = (ln && ln.a && Number.isInteger(ln.a.n)) ? ln.a.n : (ln ? 1 : 0);
    const soldCut = (now.eb.cut || 0) > 0;   /* 12-16 A4 — 판 삽수가 있으면 «처음»을 못 가린다 ⇒ 지난 것(seedOnce 와 같은 자) */
    first('first:cut_leaf', !!ln && grew <= tonight && !soldCut, grew > 0 || soldCut); }
  const sold = s => (s.eb.pot || 0) + (s.eb.cut || 0) + (s.eb.spc || 0);   /* 식물 = 화분 · 삽수 · 새 종(plan 0d9e6176 A) */
  first('first:sale', sold(now) > sold(prev), sold(now) > 0);
  first('count:harvest30', prev.ht < 30 && now.ht >= 30, now.ht >= 30);
  /* F2-b — 작물마다 고비를 넘은 날(앞머리와 지금의 차로만 · 옛 세이브라도 넘은 날이 그날이면 참) */
  for (const c of CROP_KINDS) { const n = diaryHarvestMarkIn((prev.hk && prev.hk[c.id]) || 0, now.hk[c.id] || 0); if (n) add('count:harvest', { c: c.ko, n }); }
  first('first:delivery', now.done > prev.done, now.done > 0);
  first('first:care_return', now.saved > prev.saved, now.saved > 0);
  first('first:breed_name', now.vars > prev.vars, now.vars > 0);
  /* 5 생일 · 백일 — 이름 붙인 그루만 · 날짜를 아는 것만(온 날 · 자른 날 + 360 × k · + 100) */
  const sp = (S && S.species && Array.isArray(S.species.pots)) ? S.species.pots : [];
  const born = [];
  for (const p of (S && Array.isArray(S.pots)) ? S.pots : []) if (p && nickOf(p) && Number.isInteger(p.arrivedOnDay)) born.push(['pot', nickOf(p), p.arrivedOnDay]);
  for (const q of sp) if (q && !q.care && nickOf(q) && Number.isInteger(q.gotDay)) born.push(['pot', nickOf(q), q.gotDay]);
  for (const c of cuts) if (c && c.status !== 'dead' && nickOf(c) && Number.isInteger(c.cutOnDay)) born.push(['cut', nickOf(c), c.cutOnDay]);
  for (const [w, nm, b] of born) {
    const age = d - b;
    if (age > 0 && age % 360 === 0) add(`bday:${w}`, { i: nm, n: age / 360 });
    if (age === 100) add(`day100:${w}`, { i: nm });
  }
  /* 6 새 종(상점 · 맞바꿈으로 온 것 · 맡은 그루 · 자른 윗부분은 아님) · 단계 */
  for (const q of sp) if (q && !q.care && q.gotDay === d && (q.origin === 'shop' || q.origin === 'trade') && SPECIES_KO[q.species]) add('species:arrive', { s: SPECIES_KO[q.species] });
  for (const n of notes) if (n && typeof n.k === 'string' && n.k.startsWith('phase:')) add(n.k, n.a);
  /* F2-b — 이사 온 방에서 그 작물 처음(일기 칸 rooms) · 하루 최고(full 일기 · 하루 앞머리부터 센 날만 · ≥ 3 · 센 최고보다 많음) */
  { const W = (S && S.diaryWork) || {}, room = diaryRoomOf(S);
    const got = room ? ((W.rooms && Array.isArray(W.rooms[room])) ? W.rooms[room] : []) : null;
    let dayN = 0;
    for (const c of CROP_KINDS) {
      const dn = Math.max(0, (now.hk[c.id] || 0) - ((prev.hk && prev.hk[c.id]) || 0)); dayN += dn;
      if (dn > 0 && got && !got.includes(c.id)) add('room:harvest', { m: ROOM_KO[room], c: c.ko });
    }
    if (W.full === 1 && !wip.part && dayN >= 3 && dayN > (Number.isInteger(W.best) ? W.best : 0)) add('best:harvest', { n: dayN }); }
  /* F2-c — 둘째부터(«또») · first:* 가 그 전에 섰을 때만(once 가 오늘이 아님 · −1 포함) · 위 4 무리 first() 가 먼저 돌아 once 가 찬다 */
  if (once['first:root'] != null && once['first:root'] !== d && cuts.some(c => c && c.rootedOnDay === d)) add('cut:root');
  if (once['first:repot'] != null && once['first:repot'] !== d && cuts.some(c => c && c.pottedOnDay === d)) add('cut:repot');
  /* 7 판매 */
  if (now.eb.cut > prev.eb.cut) add('sale:cutting');
  if (now.eb.pot > prev.eb.pot) add('sale:pot');
  if (now.eb.crop > prev.eb.crop) add('sell_crop');
  /* 8 거둠 — 손이 적은 차례(먼저 거둔 것) · 손 밖에서 는 것은 작물 표 차례로 */
  { const got = new Set();
    for (const n of notes) if (n && HARVEST_KEYS.has(n.k) && !got.has(n.k)) { got.add(n.k); add(n.k, n.a); }
    for (const c of CROP_KINDS) { const k = `harvest:${c.id}`; if (!got.has(k) && (now.hk[c.id] || 0) > ((prev.hk && prev.hk[c.id]) || 0)) add(k, { c: c.ko }); } }
  /* ★ m14 바쁜 날(12-17 · plan-critic10-text §2) — A Day 15(시루 셋 놓고 심고 물) · Day 18(시루 여덟)이 «별일 없는 하루»였다
       놓인 수 = 앞머리 f 와 지금 f 의 차(f 없는 사진 · 하루 중간에 연 판은 0 — 앞쪽 일을 모르면 수를 지어내지 않는다)
       돌기 시작한 수 = 놓인 판 가운데 startedOnDay = 오늘(거둔 뒤 다시 심어 물 준 것도 든다)
       콩나물 시루가 먼저 · 안 서면 무순 판 · 한 날 한 줄 · 선 날은 빈 날 줄(quiet:*)을 안 넣는다(거짓 «별일 없는 하루» 0 · 쉬는 날엔 «다 쉬면 가장 오래전» 규칙으로 선다) */
  /* ★ 12-23 §5-2(plan · 총괄) — «새로 놓고 씨앗을 심어 물을 줬다»의 심은 수는 한 번도 안 거둔 판(harvestCount 0)만 센다: 화분마다 «놓은 날» 칸이 없다.
       ★ p79 — 어제 놓은 새 시루(안 거둠)에 오늘 물 준 것과도 가른다(§maybe) · 못 가르면 busy:sow
       ⛔ 새 시루 둘을 빈 채로 놓고 옛 시루 둘에 물을 주면 «시루 둘을 새로 놓고 씨앗을 심어 물을 줬다.»(거짓)가 섰다 */
  let busy = false, started2 = null;
  { const pf = (!wip.part && prev.f) || null, nf = now.f || {};
    /* n 오늘 돌기 시작한 놓인 판 · fresh 그 가운데 한 번도 안 거둔 것 · sown 모두 오늘 심었나(심은 날 칸 idleSinceDay · first_play §sowCropPot · §resowBeansprout) */
    /* maybe — «새것일 수 있는 판»: 한 번도 안 거뒀고 아직 안 돌거나 오늘 돌기 시작한 놓인 판. 이 수가 오늘 새로 놓은 수와 같으면 그것들이 바로 새것이다(p79 · 총괄 셈) */
    const unboxed = !!(prev.f && prev.f.bx > (nf.bx || 0)) || prev.mo !== now.mo || st.homeOnDay === d;   /* ★ p80 — 오늘 이삿짐에서 꺼냄 · 오늘 이사 → 심은 날을 모름(놓을 때 idleSinceDay 가 오늘로 덮인다) */
    const startedOf = kind => { let n = 0, fresh = 0, maybe = 0, sown = !unboxed;
      for (const site of cropSites(S && S.firstPlay)) { if (((site && site.kind) || 'beansprout') !== kind) continue;
        for (const p of (site && Array.isArray(site.pots)) ? site.pots : []) { if (!p || !cropPotPlaced(p)) continue; const on = p.startedOnDay === d, virgin = !(p.harvestCount > 0); if (virgin && (on || p.startedOnDay == null)) maybe++; if (on) { n++; if (virgin) fresh++; if (p.idleSinceDay !== d) sown = false; } } }
      return { n, fresh, maybe, sown: n > 0 && sown }; };
    started2 = { bean: startedOf('beansprout'), musun: startedOf('musun') };
    for (const [kind, ko, pk, crop, st0] of [['beansprout', '시루', 'pb', '콩나물', started2.bean], ['musun', '무순 판', 'pm', '무순', started2.musun]]) {
      const placed = (pf && Number.isInteger(pf[pk]) && Number.isInteger(nf[pk])) ? Math.max(0, nf[pk] - pf[pk]) : 0;
      const started = st0.n;
      const k = (placed >= 2 && st0.fresh >= 2 && st0.maybe === placed && !unboxed) ? 'busy:place_sow' : started >= 2 ? 'busy:sow' : placed >= 2 ? 'busy:place' : null;
      if (!k) continue;
      if (k === 'busy:sow') { const v = diarySowVariant(S.diary, st0.sown); add(k, { p: ko, n: started, c: crop, ...(v ? { v } : {}) }); }
      else add(k, { p: ko, n: k === 'busy:place_sow' ? Math.min(placed, st0.fresh) : placed });
      busy = true; break;
    } }
  /* 9 날씨(원룸부터 · skyFor 의 그날 날씨) · 반지하 빈 날 — 하루 중간에 연 판은 안 씀 */
  if (!wip.part) {
    if (ts.movedOut || ts.homeOwned) {
      let w = null;
      try { const sky = typeof opt.skyOf === 'function' ? opt.skyOf(d) : null; w = sky && sky.weather; } catch (e) { w = null; void e; }
      if (w === 'clear' || w === 'cloudy' || w === 'rain') add(`sky:${w}`);
    }
    /* F2-b §1-4 — 조용한 날 줄은 방을 안 가린다 · 짝홀 걷음(§diaryPickDay 가 쉬는 셈으로 돌려 쓴다) · R 밖 후보가 있으면 늘 진다 */
    /* ★ 12-23 plan-b15-text §3 — 한 가지라도 손을 쓴 날은 그 줄(하나만 · 위가 먼저) · 선 날은 빈 날 줄을 안 넣는다(«별일 없는 하루» = 체력도 주문도 안 쓴 날) */
    let one = false;
    if (!busy && started2) {
      const b = started2.bean, m = started2.musun, pf = prev.f || null, nf = now.f || {};
      if (b.n + m.n === 1) { const t = b.n ? b : m, v = diarySowVariant(S.diary, t.sown); add('one:sow', { p: b.n ? '시루' : '무순 판', c: b.n ? '콩나물' : '무순', ...(v ? { v } : {}) }); one = true; }
      else if (b.n === 1 && m.n === 1) { add('one:both', (b.sown && m.sown) ? null : { v: 1 }); one = true; }
      else if (pf && Number.isInteger(pf.seq) && Number.isInteger(nf.seq) && nf.seq > pf.seq) { const l = lastVariantOf(S.diary, new Set(['one:order'])), v = l == null ? 0 : (l + 1) % 2; add('one:order', v ? { v } : null); one = true; }
      else if ((pf && Number.isInteger(pf.st)) ? nf.st > pf.st : (S.stamina && S.stamina.spentToday > 0)) { add('one:hand'); one = true; }   /* ★ p79 — 합의 차(껐다 켜도 맞음) */
      else if (!(pf && Number.isInteger(pf.st))) one = null;   /* ★ p79 — 칸 없는 옛 사진: 오늘 손을 썼는지 모름 → 관찰 · 조용한 줄도 안 쓴다(지어내지 않음) */
    }
    /* ★ 12-23 plan §7 — 손을 안 쓴 날의 관찰 한 줄(콩나물 먼저 · 다 자람이 먼저) */
    let see = false;
    if (!busy && one === false) for (const [key, k] of [['bean:l', 'see:bean_l'], ['bean:m', 'see:bean_m'], ['musun:l', 'see:musun_l'], ['musun:m', 'see:musun_m']]) {
      const q = S.dogam && typeof S.dogam === 'object' ? S.dogam[key] : null; if (q && q.d === d) { add(k); see = true; }
    }
    if (!busy && one === false && !see) { add('quiet:a'); add('quiet:b'); }   /* m14 — 바쁜 날은 빈 날 줄 0 */
  }
  return out;
}
/* 후보 가운데 한 줄 — 표 차례가 가장 앞선 것 · 같으면 먼저 난 것. 글이 안 서는 후보는 건너뜀 */
export function diaryPick(cands) {
  let best = null, br = Infinity;
  for (const c of cands || []) {
    if (!c || !diaryTextOf(c)) continue;
    const r = diaryRankOf(c.k);
    if (r < br) { best = c; br = r; }
  }
  return best;
}

/* ★ F2-b — 최근 쉬는 날(d−7 … d−1)에 선 열쇠 → 마지막으로 선 날 · S.diary 끝에서 거슬러 읽는다(새 세이브 칸 0) */
function diaryRecentKeys(log, d, days = DIARY_REST_DAYS) {
  const m = new Map();
  const L = Array.isArray(log) ? log : [];
  for (let i = L.length - 1; i >= 0; i--) {
    const e = L[i];
    if (!e || !Number.isInteger(e.d)) continue;
    if (e.d < d - days) break;
    if (e.d < d && !(m.get(e.k) >= e.d)) m.set(e.k, e.d);
    const h = ev2Hid(e); if (h && e.d < d && !(m.get(h) >= e.d)) m.set(h, e.d);   /* x2d */
  }
  return m;
}
/* ★ F2-b 그날 줄 고르기(plan §1) — 돌려줌: 적을 줄 목록(표 차례) · 빈 목록이면 안 적음
   A = 1 무리 · F = 4 무리 · N = 나머지. A 가 있으면 A 다 + F 다. 없으면 N 한 줄 + F 다
   N 한 줄: R 은 최근 7일에 섰으면 쉼 · 쉬지 않는 것 가운데 표 차례 · 다 쉬면 가장 오래전에 선 줄(같으면 표 차례) · 고른 줄이 R 이고 F 가 있으면 뺌
   (덧 · core 12-15) 첫 판매 날 고른 줄이 sale:* 면 뺌 — 글 표 «첫 판매 날은 4가 이긴다» · 한 판(사람 g)에서 Day 178 «처음으로 식물이 팔렸다.» + «삽수가 팔렸다.»가 함께 섰다 */
export function diaryPickDay(cands, log, d) {
  const live = (cands || []).filter(c => c && diaryTextOf(c));
  const byRank = (a, b) => diaryRankOf(a.k) - diaryRankOf(b.k);
  const A = [], F = [], N = [], seenA = new Set(), seenF = new Set();
  for (const c of live) {
    const g = diaryGroupOf(c.k);
    if (g === 1) { if (!seenA.has(c.k)) { seenA.add(c.k); A.push(c); } }
    else if (g === 4) { const id = c.k + '|' + JSON.stringify(c.a || null); if (!seenF.has(id)) { seenF.add(id); F.push(c); } }
    else N.push(c);
  }
  if (A.length) return [...A, ...F].sort(byRank);
  let pick = null;
  if (N.length) {
    const recent = diaryRecentKeys(log, d);
    const rested = c => diaryIsRepeat(c.k) && recent.has(c.k);
    const awake = N.filter(c => !rested(c));
    if (awake.length) pick = diaryPick(awake);
    else {
      let bl = Infinity, br = Infinity;
      for (const c of N) { const l = recent.has(c.k) ? recent.get(c.k) : -Infinity, r = diaryRankOf(c.k); if (l < bl || (l === bl && r < br)) { pick = c; bl = l; br = r; } }
    }
    if (pick && diaryIsRepeat(pick.k) && F.length) pick = null;
    /* 첫 판매 날은 4 무리가 이긴다(글 표 sale:* 줄) — «처음으로 식물이 팔렸다.» 밑에 «삽수가 팔렸다.»를 또 적지 않는다(같은 일 두 번) */
    if (pick && String(pick.k).startsWith('sale:') && F.some(c => c.k === 'first:sale')) pick = null;
  }
  /* ★ 12-26 y10 — 처음 드러난 무늬 잎은 그날 사건에 밀리지 않는다(일기에 잎 줄이 하나도 없을 때 한 번). 밀어낸 사건 줄은 둘째 줄로 남긴다 */
  const leaf = N.length && !(log || []).some(e => e && LEAF_KEYS.has(e.k)) ? diaryPick(N.filter(c => LEAF_KEYS.has(c.k))) : null;
  if (leaf && leaf !== pick) return [leaf, ...[...(pick && diaryGroupOf(pick.k) === 2 ? [pick] : []), ...F].sort(byRank)];
  return [...(pick ? [pick] : []), ...F].sort(byRank);
}
/* F2-b — 하루를 닫을 때 일기 칸을 센다(방마다 거둔 작물 · 하루 최고) · 줄을 썼든 안 썼든(«처음»은 진 날도 지나감) */
function diaryCountDay(S, W, prev, now) {
  const room = diaryRoomOf(S);
  let n = 0;
  for (const c of CROP_KINDS) {
    const dn = Math.max(0, (now.hk[c.id] || 0) - ((prev.hk && prev.hk[c.id]) || 0)); n += dn;
    if (dn > 0 && room) { const L = Array.isArray(W.rooms[room]) ? W.rooms[room] : (W.rooms[room] = []); if (!L.includes(c.id)) L.push(c.id); }
  }
  if (n > W.best) W.best = n;   /* 하루 중간에 연 날은 아래로 잡힌 수 — 최고를 낮추지 않으니 «가장 많이»를 지어내지 않는다 */
}

/* ★ 12-25 mw1 — 첫 고양이에게 «또 올까?»라고 묻고 둘째 방문까지 13~14일 답이 없던 사이의 한 줄.
     고른 줄(picks)이 되풀이 줄 하나일 때만 바꾼다 — 거둠 · 사건 · 처음 · 바쁜 날 줄은 안 밀어낸다. «한 번»은 일기 줄 자신이 기억한다(새 세이브 칸 0) */
export function diaryCatLine(S, picks, d) {
  const ts = (S && S.tutorial) || {}, seen = (ts.bjEvents && ts.bjEvents.seen) || {};
  if (!Number.isInteger(seen.cat1) || seen.cat2 != null || d - seen.cat1 < 4 || ts.movedOut || ts.homeOwned) return picks;
  if (picks.length !== 1 || !/^(one|quiet):/.test(picks[0].k)) return picks;
  if ((S.diary || []).some(e => e && e.k === 'see:cat_meow')) return picks;
  return [{ k: 'see:cat_meow' }];
}

/* ★ 12-26 y4 — 첫 열이틀 가운데 여드레가 «별일 없는 하루 · 조용히 지나간 하루»였고, 그 줄이 이튿날 아침 화면의 «어제 ·» 띠에 그대로 나왔다.
     그날 고른 줄이 quiet:* 하나일 때만 · 둘째 수확 앞(거둔 횟수 ≤ 1)에서만 바꾼다(밤비 소리는 반지하에만 있다). 대신한 열쇠는 a.x 에 남겨 다음 날 줄이 그대로 선다. 새 저장 칸 0
     ① 첫 고양이 이튿날 ② 둘째 바퀴 사흘째(몬스테라가 오기 앞) ③ 그 밤에 비가 오는 날 — 비 줄은 두 이레에 한 번 · Day 3 부터. 그 밖의 빈 날은 그대로 «별일 없는 하루»다 */
export function diaryFirst10Line(S, picks, d) {
  const ts = (S && S.tutorial) || {}, fp = S && S.firstPlay, b = fp && fp.beansprout, B = ts.bjEvents;
  if (!ts.enabled || ts.movedOut || ts.homeOwned || !(b && b.harvestCount <= 1) || picks.length !== 1 || !/^quiet:/.test(picks[0].k)) return picks;
  const x = picks[0].k, log = S.diary || [], has = (k, from) => log.some(e => e && e.k === k && e.d >= from), rain = rainedLastNight(d + 1);
  if (B && B.seen && B.seen.cat1 === d - 1 && !has('see:cat_think', 0)) return [{ k: 'see:cat_think', a: { x, ...(B.choice && B.choice.cat1 === 0 ? { v: 1 } : {}) } }];
  if (b && b.harvestCount === 1 && b.ageDays === 3 && !(fp.monstera && fp.monstera.arrived) && !has('see:sill_sun', 0)) return [{ k: 'see:sill_sun', a: { x, ...(rain ? { v: 1 } : {}) } }];
  if (rain && d >= 3 && !has('see:night_rain', d - 13) && !log.some(e => e && e.k === 'see:sill_sun' && e.a && e.a.v === 1 && e.d >= d - 13)) return [{ k: 'see:night_rain', a: { x } }];
  return picks;
}

/* ★ 12-25 x2d — 새 사건이 선 날, 고른 줄이 되풀이 줄 하나뿐이면 사건 줄로 바꾼다(처음 · 고비 · 무늬 · 관찰 줄은 안 밀어낸다).
     단추 둘은 고른 판만 · 대신한 열쇠와 꼴 번호를 a 에 남겨 다음 날 줄이 그대로 선다 */
export function diaryEv2Line(S, picks, d) {
  const B = S && S.tutorial && S.tutorial.bjEvents;
  if (!B || !B.seen || picks.length !== 1 || !/^(one|quiet|busy|harvest|sky):|^sell_crop$/.test(picks[0].k)) return picks;
  const key = EV2_KEYS.find(k => !NIGHT_KEYS.includes(k) && B.seen[k] === d) || (nightDrawOn() ? NIGHT_KEYS.find(k => B.seen[k] === d - 1) : null); if (!key) return picks;   /* 12-26 n1 — 밤 그림은 이튿날 줄 */
  const c0 = B.choice && B.choice[key], c = key === 'ntwish' && c0 == null ? 1 : c0,   /* [그냥 잔다]에도 식구 그림이 온다 */ k = DIARY_KO[`ev:${key}`] ? `ev:${key}` : (c === 0 || c === 1) ? `ev:${key}:${c === 0 ? 'a' : 'b'}` : null;
  if (!k) return picks;
  const v = picks[0].a && picks[0].a.v;
  return [{ k, a: { x: picks[0].k, ...(v > 0 ? { v } : {}), ...(key === 'catgift' && catNameOf(S) ? { i: catNameOf(S) } : {}) } }];
}

/* ★ 하루 닫기 — 그날(S.day) 한 줄을 적고 다음 날 칸을 연다. loop §nextDay 가 날짜를 올리기 바로 앞에 부른다.
   돌려줌: 적은 (첫) 줄 { d, k, a? } 또는 null(그날 줄이 이미 있음 · 쓸 줄 없음) · 1 무리가 여럿이면 S.diary 에 같은 d 로 여럿 */
export function diaryCloseDay(S, opt = {}) {
  const W = diaryEnsure(S);
  const d = W.wip.d;
  const prev = W.wip.snap || EMPTY_SNAP, now = diarySnapOf(S);
  const cands = diaryCandidatesOf(S, W.wip, W.once, opt);
  let line = null;
  if (!S.diary.some(e => e && e.d === d)) {
    /* 1 무리(이사 · 내 집 · 진로)는 그날 선 줄을 표 차례대로 다 적는다 — 엔딩 날은 진로를 고를 때까지 날이 잠겨 셋이 늘 한 날(plan 0d9e6176 C) · 같은 d 줄 여럿
       ★ F2-b — 4 무리(처음 · 고비)도 그날 다 적는다 · 나머지는 되풀이 거름으로 한 줄(§diaryPickDay) */
    const picks = diaryFirst10Line(S, diaryEv2Line(S, diaryCatLine(S, diaryPickDay(cands, S.diary, d), d), d), d);
    for (const c of picks) { const e = { d, k: c.k }; if (c.a) e.a = { ...c.a }; S.diary.push(e); }
    line = picks.length ? S.diary[S.diary.length - picks.length] : null;
  }
  diaryCountDay(S, W, prev, now);
  W.wip = { d: d + 1, part: 0, snap: now, notes: [] };
  return line;
}

/* ── 화면 — 한 쪽 = 한 주(Day 7k ~ 7k+6) · 줄이 있는 주만 · 오래된 쪽부터 ─────────────── */
export function diaryPagesOf(log) {
  const m = new Map();
  for (const e of Array.isArray(log) ? log : []) {
    if (!e || !Number.isInteger(e.d) || !diaryTextOf(e)) continue;
    const w = Math.floor(e.d / 7);
    if (!m.has(w)) m.set(w, []);
    m.get(w).push(e);
  }
  return [...m.keys()].sort((a, b) => a - b).map(w => ({ week: w, from: w * 7, to: w * 7 + 6, rows: m.get(w).slice().sort((a, b) => a.d - b.d) }));
}

/* ── 세이브 칸 — 모르는 열쇠 · 깨진 값은 버린다(지어내지 않는다) · 없으면 null ─────────────── */
const ARG_KEYS = Object.freeze(['g', 'n', 'r', 'i', 's', 'c', 'f', 'x', 'm', 'p', 'v']);   /* v — 꼴 번호(12-23 busy:sow · one:*) */   /* m — 방(F2-b room:harvest) · p — 판(m14 busy:* 시루 | 무순 판) */
function cleanArgs(a) {
  if (!a || typeof a !== 'object' || Array.isArray(a)) return null;
  const o = {};
  for (const k of ARG_KEYS) {
    const v = a[k];
    if (typeof v === 'string' && v.length <= 40) o[k] = v;
    else if (Number.isInteger(v) && v >= 0) o[k] = v;
  }
  return Object.keys(o).length ? o : null;
}
function cleanEntry(e) {
  if (!e || !Number.isInteger(e.d) || e.d < 0 || !diaryKnownKey(e.k)) return null;
  const x = { d: e.d, k: e.k }, a = cleanArgs(e.a);
  if (a) x.a = a;
  return diaryTextOf(x) ? x : null;
}
export function packDiary(log) {
  if (!Array.isArray(log)) return null;
  const out = [];
  for (const e of log) { const x = cleanEntry(e); if (x) out.push(x); }
  return out;
}
const int0 = v => (Number.isInteger(v) && v >= 0 ? v : 0);
function cleanSnap(s) {
  if (!s || typeof s !== 'object') return null;
  const hk = {};
  for (const [k, v] of Object.entries(s.hk || {})) if (typeof k === 'string' && Number.isFinite(v)) hk[k] = Math.max(0, Math.round(v));
  const eb = s.eb || {};
  return {
    mo: !!s.mo, sp: !!s.sp, ht: int0(s.ht), hk,
    eb: { pot: Math.max(0, +eb.pot || 0), cut: Math.max(0, +eb.cut || 0), spc: Math.max(0, +eb.spc || 0), crop: Math.max(0, +eb.crop || 0) },
    pend: (Array.isArray(s.pend) ? s.pend : []).filter(p => Array.isArray(p) && typeof p[0] === 'string' && Number.isInteger(p[1])).map(p => [p[0], p[1]]).slice(0, 8),
    done: int0(s.done), saved: int0(s.saved), vars: int0(s.vars),
    /* ★ 12-16 F2-d — f 가 있는 사진만(없으면 안 싣는다 → 그날은 «오늘»로 안 셈) */
    ...((s.f && typeof s.f === 'object') ? { f: { ps: s.f.ps ? 1 : 0, pb: int0(s.f.pb), sb: int0(s.f.sb), sm: int0(s.f.sm), rent: int0(s.f.rent), seq: int0(s.f.seq),
                                                ma: s.f.ma ? 1 : 0, mix: s.f.mix ? 1 : 0, lp: int0(s.f.lp),
                                                ...(Number.isInteger(s.f.pm) ? { pm: int0(s.f.pm) } : {}), ...(Number.isInteger(s.f.st) ? { st: int0(s.f.st) } : {}), ...(Number.isInteger(s.f.bx) ? { bx: int0(s.f.bx) } : {}) } } : {})   /* m14 — pm 없는 옛 사진은 안 싣는다(그날 무순 «새로 놓음» 셈 0) */
  };
}
export function packDiaryWork(W) {
  if (!W || typeof W !== 'object' || !W.wip || !Number.isInteger(W.wip.d)) return null;
  const notes = (Array.isArray(W.wip.notes) ? W.wip.notes : [])
    .filter(n => n && typeof n.k === 'string' && (diaryKnownKey(n.k)))
    .map(n => { const a = cleanArgs(n.a); return a ? { k: n.k, a } : { k: n.k }; }).slice(0, 32);
  const once = {};
  for (const [k, v] of Object.entries(W.once || {})) if (DIARY_KO[k] && Number.isInteger(v) && v >= -1) once[k] = v;
  const ph = {};
  for (const [k, v] of Object.entries(W.ph || {})) if (typeof k === 'string' && typeof v === 'string' && v.length <= 40) ph[k] = v;
  /* F2-b — rooms 는 칸이 있을 때만 싣는다(없으면 다음에 diaryEnsure 가 그 방을 미리 채운다) · best · full 은 늘 */
  const crops = new Set(CROP_KINDS.map(c => c.id));
  let rooms = null;
  if (W.rooms && typeof W.rooms === 'object' && !Array.isArray(W.rooms)) {
    rooms = {};
    for (const r of Object.keys(ROOM_KO)) if (Array.isArray(W.rooms[r])) rooms[r] = W.rooms[r].filter(id => crops.has(id));
  }
  return { wip: { d: W.wip.d, part: W.wip.part ? 1 : 0, snap: cleanSnap(W.wip.snap), notes }, once, ph,
           ...(rooms ? { rooms } : {}), best: int0(W.best), full: W.full === 1 ? 1 : 0 };
}
/* 풀기 — 칸 없는 판(옛 세이브)은 null 을 돌려준다 → 부르는 쪽이 칸을 안 세운다(처음 쓸 때 diaryEnsure 가 «처음»을 미리 채워 세운다) */
export function unpackDiary(log) { return Array.isArray(log) ? packDiary(log) : null; }
export function unpackDiaryWork(W) { return packDiaryWork(W); }
