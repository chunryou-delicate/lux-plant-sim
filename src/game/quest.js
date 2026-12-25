/* ══════════════════════════════════════════════════════════════════════════
   퀘스트 — **「지금 뭘 하지?」에 답하는 다섯 줄** (2026-08-17 신설)

   ★★ 왜 생겼나 — 재서 나온 것 하나
     ------------------------------------------------------------
     반지하 한 판을 실제로 굴려 **날마다 무슨 말이 나오는지 전부 받아 적었다**
     (`docs/handoff/quest2-to-plan.md §실측`). 나온 결론이 예상과 달랐다:

       **말은 이틀에 한 번 꼬박꼬박 나온다. 조용한 구간이 없다(최장 2일).**
       **그런데 「지금 뭘 해라」를 말하는 줄은 첫 33일에 몰려 있고 그 뒤로 0 이다.**

     Day 33 부터 Day 77 까지 **44일 동안** 나온 말이 전부 작은 말이었다 —
     「반지하는 여름에 덥고」·「집주인 아저씨가」·「몬이는 왜 몬이야?」.
     ⇒ 「조용해서」가 아니라 **「할 말은 있는데 시킬 일이 없어서」** 목적성이 없었다.
     ⇒ 그래서 이 계통은 **대사를 늘리는 것이 아니라 「할 일」을 늘린다.**

   ★★★ 퀘스트는 **「할 일」이지 「보상」이 아니다.**
     옛 `siru5_cycle5` 는 다 하고 나서야 배너로 알려 주는 **보상 갈고리**였다.
     여기서는 **열리는 순간에 말을 걸고**, 여는 동안 아래 한 줄이 그 일을 말한다.

   ── 왜 다섯인가 (재서 정했다 · 되묻지 말 것) ─────────────────────────────
     ① **가르쳐야 하는데 아무 데서도 안 가르치는 것이 여덟**이었다(2026-08-17 확정문 셋).
        그 여덟을 겹치지 않게 묶으니 **정확히 다섯 덩이**가 된다(아래 표 §가르치는 것).
     ② 빈 구간이 실측으로 **Day 33~77(44일)** 과 **Day 93~끝(107일)** 둘이다.
        다섯이면 평균 **30일에 하나** — 월세 주기와 같은 박자라 새 눈금을 안 만든다.
     ③ ~~**첫 33일에는 안 넣는다.**~~ ⇒ ⚠⚠ **박사님이 이 줄을 물리셨다. 아래 §초반 사슬을 봐라.**
     ⇒ 넷이면 44일을 못 메우고, 여섯이면 첫 플레이 구간을 침범한다.

   ══ ★★★ §초반 사슬 — **위 ③ 이 틀렸다** (2026-08-16 박사님 지시로 뒤집힘) ═══════
     박사님 원문: *"퀘스트랑 가이드 추가도 병렬로 잘 보강해줘. **잎 3개 날 때까지 너무
     이벤트가 없더라.** 퀘스트가 **단계별로 풀려야** 되는데 지금 몇 개 없잖아..
     그리고 **한 번에 보여주고**... **단계적 목표로 가이드랑 연계해서.**"*

     ## 재서 확인한 구멍 — **처음 33일에 퀘스트가 한 줄도 안 열렸다**
     아래 여덟 줄 중 여섯이 `firstPlayDone` 이거나 그 뒤에 사슬로 걸려 있고, 첫 플레이는
     **실측 Day 33** 에 끝난다. 나머지 둘(`first_cut`·`varie_bright`)도 모주 잎·무늬가
     나야 열리므로 더 뒤다. ⇒ **첫 33일은 통째로 빈칸**이었다.
     ⚠ 위 ③ 은 *"거기는 이미 꽉 차 있다(첫 플레이 대사·안내·말풍선)"* 고 적었는데,
       **꽉 찬 것은 「말」이고 비어 있던 것은 「할 일」이다.** 이 파일 맨 위가 바로 그 구분을
       적어 두었다 — *"「조용해서」가 아니라 「할 말은 있는데 시킬 일이 없어서」"*.
       그 진단을 첫 33일에는 적용하지 않은 것이 ③ 의 잘못이다.

     ## 그래서 **여덟 줄을 앞에 붙였다** (`FIRST_PLAY_CHAIN`)
     지어낸 단계가 아니라 **`first_play.js` 가 실제로 갖는 걸음**을 그대로 따라간다:
       놓기(`placeCrop`) → 물(`waterBeansprout`) → 첫 수확(`harvestBeansprout`) →
       다시 심기(`resowBeansprout`) → 시루 늘리기(`addCropPot`) →
       몬스테라 자리(`markMonsteraArrived`→`moveMonstera`) → 잎 2장 → 잎 3장
     ⚠⚠ **2026-08-17 에 이 여덟이 일곱 + 둘로 갈렸다.** 아래 §긴 줄 을 읽어라 —
       잎 두 줄이 사슬에서 빠지고(`SLOW_QUESTS`), 그 자리에 「씨앗을 주문한다」가 들어왔다.
     ⚠ **「씨앗 심기」는 따로 안 넣었다** — 첫 시루는 `createFirstPlayState` 가
       `sown: true` 로 만들어 준다(`makeCropPot` 기본값). 심기 손짓은 **둘째 시루부터**
       생기므로 그것은 ④「다시 심는다」가 가르친다.
     ⚠ **「무순 알기」도 따로 안 넣었다** — ⑨`crop_mix` 가 이미 그 줄이고, 무순은
       첫 플레이가 끝나야 상점에 뜬다(`game.html §musunOpen`). 두 줄로 만들면
       `teaches` 가 겹쳐 검사가 깨진다(§가르치는 것은 겹치지 않는다).

     ## ★ 한 줄이 **하나씩만** 열린다
     앞 줄을 끝내야 다음 줄이 열린다(`opens` 가 `ctx.doneIds` 를 본다 — `siru8`·`siru16`
     이 이미 쓰던 그 길이다). 몇 줄은 거기에 **「그 일이 실제로 가능해졌나」를 더 걸었다**
     (⑥ 은 몬스테라가 와야 열린다) — 없는 일을 시키지 않으려는 것이고, 사슬은 더 좁아질 뿐
     안 넓어진다.

     ## ★★ 사슬은 **배선이 안 붙어도 안 끊긴다** (아래 §안전 폴백)
     ①②⑥ 은 화면이 새로 채워 줘야 하는 칸을 본다(`placed`·`watered`·`monsteraArrived`·
     `monsteraHomed`). 그 칸이 **아직 안 붙은 판에서도** 사슬이 굴러가도록, 이미 있는 사실로
     **함의**를 걸어 두었다: *거뒀다 ⇒ 놓았고 물을 줬다* · *잎이 둘이다 ⇒ 자리를 잡았다*.
     ⚠ 이것은 「모르면 지어내기」가 **아니다.** 지어내는 것은 없는 사실을 참으로 치는 것이고,
       여기 것은 **강한 사실이 약한 사실을 논리적으로 함의**하는 것이다. 거둔 시루는
       놓여 있었고 물을 받았다 — 그 길 말고는 수확이 없다(`advanceBeansproutDay`).

     ## ✅ 이 여덟 줄은 **말을 한다** (`speaks: true` · 2026-08-16 밤에 붙였다)
     ⚠ 붙기 전에는 여덟 줄이 전부 `speaks: false` 였다 — `dialogue.js` 가 그 창의 쓰기 영역
       밖이었기 때문이다. 그래서 **열리고 끝나도 몬이가 한 마디도 안 했다**(박사님이
       *"이벤트가 없다"* 고 하신 것의 나머지 절반). 지금은 `dialogue.js §5.5-a` 에
       **열여섯 줄**(줄마다 열림·완료)이 들어가 있고 두 지도가 이 여덟 id 를 그대로 부른다.
     ⇒ 이 줄들이 내는 것은 넷이다 — **대사 · 할 일 창의 줄 · 아래 한 줄 · [할 일] 단추의 점.**
     ⚠ `speaks` 와 두 지도는 **같이** 움직여야 한다. `tools/test_quest.mjs ⑴` 이 양쪽을
       한 자리에서 대조한다 — 「말하기로 한 줄에 대사가 있나」와 「조용하기로 한 줄이 정말
       조용한가」를 둘 다 묻는다. 한쪽만 고치면 거기서 깨진다.

     ## ⚠ 보상은 **체력이 아니다**
     ⚠⚠ **2026-08-17 정정** — 여기 *"여덟 줄이 `STAMINA_RULES.quests` 에 없어서 전부 0"*
       이라 적혀 있었는데 **낡았다.** 그 사이 다른 창이 `26f5431` 로 **굵은 마디 셋**에
       +1 을 넣었다(`first_harvest`·`siru_two`·`monstera_home`). 지금 0 인 것은 나머지다.
       ⇒ 값은 여기서 읽지 말고 **`stamina.rulesOf(S).quests[id]`** 에서 읽어라(§2.8).
     ★ 새로 든 `order_seed` 는 그 표에 **없다**(`stamina.json` 이 이 창의 쓰기 영역 밖).
       `grantStaminaQuest` 가 없는 id 를 **0 으로 읽고 안 던진다**(확인함). 대신
       **세상이 주는 것**을 `reward` 에 적었다 — 「시루가 안 끊기고 돕니다」.
     ⇒ **체력을 줄지는 박사님 판단이다**(인계 §판단필요).

   ══ ★★★ §긴 줄 — **잎 두 줄이 짧은 줄을 막고 있었다** (2026-08-17) ═══════════
     박사님 원문: *"**잎 두 장·잎 세 장 퀘스트 앞에 「한 상에 두 가지」 등 퀘가 배치돼야
     될 듯?** 잎 두 장·잎 세 장은 **엄청 오래 걸리니까.**"*

     ## 먼저 — 무엇이 막고 있었나. **사슬이 아니라 「지금 할 일」 한 줄이었다**
     `leaf_two`·`leaf_three` 뒤에 걸린 줄은 **하나도 없다**(`crop_mix` 는 `after` 가 없고
     `siru5_cycle5` 는 `crop_mix` 만 본다). 즉 사슬은 안 막혀 있었다.
     막힌 것은 **`questView` 가 고르는 「지금 하나」**다 — `next = open[0]` 이고 그 `open` 은
     **정의 순서**라서, 정의가 앞인 잎 줄이 열려 있는 동안 뒤엣것은 **영영 「지금 할 일」이
     못 된다.** 화면 아래 한 줄과 할 일 창 머리가 그 하나를 그린다.
     ⇒ 그래서 「잎이 2장이 될 때까지 키우세요」가 **수십 일 동안 안 바뀐 채로** 서 있었다.

     ## ★ 재서 확인한 것 둘 (이 두 값이 아래 고침의 근거다)
     ① **첫 플레이는 잎 2장보다 먼저 끝난다.** 끝 판정은 `spear_furled` 한 단계이고
        (`first_play.FIRST_PLAY_COMPLETE_PHASE_ID`), 그 단계가 서는 유효 생장일은
        **14 · 61 · 146 · 249** 다(`docs/handoff/growth-to-core.md §단계 경계`).
        몬스테라는 **유효 45일 · 잎 1장**에 온다(START-HERE §6 확정값) — 도착 뒤 처음
        만나는 문턱이 **61** 이고, 잎 2장은 그보다 뒤다(같은 표의 `leaf_young` 78).
        ⇒ **`crop_mix` 를 잎 줄 앞에 두는 것이 원리적으로 가능하다.** 못 하는 일이 아니다.
     ② ★★ **무순은 「첫 플레이 끝」이 아니라 「몬스테라 도착」에 상점에 뜬다.**
        `game.html:5431` — `musunOpen = !(fp && fp.enabled) || !!(fp.monstera && fp.monstera.arrived)`.
        ⚠ 이 파일 §초반 사슬 이 *"무순은 첫 플레이가 끝나야 상점에 뜬다"* 고 적어 두었는데
          **그 줄이 틀렸다**(그래서 위에서 고쳐 적었다). 상점 문이 퀘스트 문보다 **먼저**
          열려 있었고, 그 사이에는 *살 수 있는데 아무도 말해 주지 않는* 구간이 있었다.

     ## 그래서 고친 것 셋
     ㉠ **`crop_mix` 를 「무순을 살 수 있게 된 때」에도 연다** — `firstPlayDone` **또는**
        `monsteraArrived`. ⚠ `||` 인 것이 중요하다. `firstPlayDone` 쪽을 지우면
        `monsteraArrived` 를 안 채우는 판(검사·옛 세이브)에서 이 줄이 **영영 안 열린다.**
        ★ 회귀도 이 `||` 가 지킨다 — 옛 걸음표는 `firstPlayDone` 만 세우므로 값이 그대로다.
     ㉡ **잎 두 줄을 사슬에서 빼서 맨 뒤로 옮겼다**(`SLOW_QUESTS`). 여는 조건(`after`)은
        **한 글자도 안 바꿨다** — `leaf_two` 는 여전히 `monstera_home` 뒤에 열리고
        `leaf_three` 는 `leaf_two` 뒤에 열린다. 바뀐 것은 **정의 순서뿐**이고, 그 순서가
        곧 「지금 하나」의 우선순위다. ⇒ **다른 줄이 하나라도 열려 있으면 그것이 먼저 온다.
        아무것도 안 열려 있을 때만 잎 줄이 「지금 할 일」이 된다.**
        ★ 그래서 **어느 줄도 안 열리는 일이 없다** — 잎 줄은 여전히 열리고 여전히 끝나며,
          다만 **줄을 서지 않는다.**
     ㉢ 잎 두 줄이 사슬에서 빠지면서 `stage`·`chain` 이 **사실에 맞게** 됐다. 예전에는
        첫 플레이가 끝난 지 한참 뒤까지 `stage === 'first_play'` 였다(위 ① 이 그 까닭이다).

     ## ⚠ 안 고친 것 — `upcoming` 의 셈
     `upcoming` 은 여전히 「지금 하나 **뒤**의 안 끝난 줄」이다. 잎 줄이 맨 뒤로 갔으므로
     **늘 그 안에 들어온다**(꼬리에). 화면이 앞 둘만 펼치므로 잎 줄은 「그 뒤로 N가지」로
     접히는데, 그것이 맞다 — 지금 손이 갈 곳이 아니기 때문이다.

   ══ ★★ §씨앗 주문 — **「심을 게 없다」에서 멈추던 자리** (2026-08-17) ═══════════
     박사님 원문: *"그리고 **상점 구매도 상세 가이드** 해 줘. **초반에 씨앗 바로 필요하잖아?**"*

     ## 재서 확인한 것 — **씨앗이 바닥나는 순간이 정확히 어디인가**
       · 새 판은 콩 씨앗 **한 봉지**로 시작한다(`state.js §shop` 의 `opt.startSeeds` —
         화면이 새 판을 세울 때만 1 을 넘긴다. 기본값은 0 이다)
       · 첫 시루는 이미 심겨서 온다(`createFirstPlayState` 의 `sown: true`)
       ⇒ 그 한 봉지는 **첫 수확 뒤 다시 심을 때** 나간다. 그 다음 회전을 거두는 순간
         (= ④`resow_siru` 가 끝나는 순간) **재고가 0 이 된다.**
     ⇒ 그래서 ⑤ 를 **바로 그 자리**에 놓았다. 「시루가 비는 그때」가 실측으로 여기다.

     ## 판정을 무엇으로 하나 — ⚠ **주문한 것을 볼 창구가 없다**
     스냅샷에 재고도 배송 중인 주문도 없다(`game.html §questSnapshotNow`). 그 파일은
     이 창의 쓰기 영역 밖이라 칸을 못 늘린다. 새 칸을 지어 걸면 **`undefined` = 「모른다」**
     라 그 줄이 **영영 안 끝난다** — 사슬이 거기서 죽는다(§계약).
     ⇒ 그래서 **이미 보이는 사실**로 잰다: **총 회전이 셋**. 갖고 있던 한 봉지로는
       두 바퀴가 끝이므로, **세 바퀴째는 산 씨앗이 아니면 못 돈다.** 지어낸 판정이 아니라
       ①②⑥ 이 쓰는 것과 같은 **함의**다(§안전 폴백).
     ⚠ 문턱이 셋인 것이 우연이 아니다 — ④가 「한 시루 두 바퀴」라 그보다 반드시 뒤다.

     ## 대사가 **숫자를 안 갖는다**
     배송일·값은 `shop.catalogList()` 것이다. `dialogue.js §5.5-b` 가 그 표를 **읽어서**
     문장을 짓는다 — 여기에도 저기에도 숫자를 안 적는다(§2.8).

   ── 보상 — **있는 것만 쓴다** ────────────────────────────────────────
     새 보상 계통을 안 만들었다. 쓰는 것은 둘뿐이다:
       ㉠ **최대체력 +1** — `stamina.grantStaminaQuest` 가 이미 하던 일.
          값은 `data/balance/stamina.json` 의 `quests` 표가 갖는다(코드에 안 박는다).
       ㉡ ★ **세상이 이미 주는 것** — `varie_bright` 는 무늬 등급이 오르고
          (산반 35만 → 풀문 115만), `sell_varie` 는 **이사가 열린다.**
          이 둘에 체력을 또 얹으면 진짜 보상이 가려진다. 그래서 **0 이다.**
     ⇒ 체력을 주는 것은 셋(5 → 8). 자연 레벨업으로 5→8 은 45회(≈9일)라
       **판을 뒤집는 크기가 아니다.**

   ── 상태를 안 늘린다 ────────────────────────────────────────────────
     ★★ **세이브에 새 칸을 하나도 안 만들었다**(`save.js` 는 이 창의 쓰기 영역 밖이고,
       칸을 늘리면 옛 판이 조용히 어긋난다). 그래서:
         **끝낸 것** = `S.stamina.questsTaken` — 이미 저장된다(save.js §packStamina)
         **열린 것** = **스냅샷에서 그때그때 계산한다.** 기억하지 않는다
       ⇒ 다시 켜면 열린 목록을 다시 센다. 값이 같으므로 어긋날 것이 없다.
     ⚠ 「방금 열렸다」만 한 판 안에서 기억한다(`S._questOpen`). `_` 로 시작하는 칸은
       세이브에 안 실린다 — `loop.js §ts._moveState` 가 쓰는 그 수법 그대로다.
       다시 켜면 열린 대사가 한 번 더 날 수 있고, 그게 자연스럽다(그쪽 주석과 같은 근거).

   ── ⚠ 이 파일은 **순수하다** ────────────────────────────────────────
     DOM 도 코어 API 도 안 부른다. 판정에 필요한 사실은 **부르는 쪽이 스냅샷으로 넘긴다**
     (§questSnapshot 계약). 그래야 헤드리스에서 다섯 줄을 다 검증할 수 있고,
     화면이 어느 함수로 그 사실을 읽는지가 바뀌어도 여기가 안 깨진다.
   ══════════════════════════════════════════════════════════════════════════ */

export const QUEST_SCHEMA = 'quest/1';

/* ══ 스냅샷 계약 ═══════════════════════════════════════════════════════
   부르는 쪽이 채워 넘기는 사실. **없는 칸은 「모른다」이고, 모르면 안 연다/안 끝낸다.**
   ⚠ 지어내지 않는다 — 0 과 null 은 다른 말이다.

     day                 게임 일자
     firstPlayDone       첫 플레이가 끝났나           (fp.completed)
     cropHarvestTotal    지금까지 거둔 회전의 총합    (cropSites 합)
     cropPots            [{ kind, harvestCount, placed?, watered? }] 작물 용기 전부
     mealKinds           ★ 오늘 밥상에 오른 작물 id 들 (eatFromPantry / mealPlanQuote 의 portions)
     motherLeaves        모주가 지금 달고 있는 잎 수
     motherVarieLeaves   그중 무늬 잎 수
     cuttings            [{ method, status, varieFromCut, varieLightBand }]
     varieSaleCount      무늬 삽수를 판 횟수          (ts.varieSale.count)
     lampUnlocked        식물등을 살 수 있게 됐나     (ts.lamp.unlocked · 가을 진입)
     lampOwned           갖고 있는 식물등 개수        (ts.lamp.owned)
     lampPlaced          ★ 10-08 방에 «단» 식물등 개수 (ts.lamp.placed) — null = 「모른다」(배선 전) ⇒ buy_lamp 는 예전처럼 lampOwned 로 본다
     monsteraGrowing     ★ 10-08 갈래 지도 4 — 첫 그루 자리 밴드가 «자람»인가(가방이면 false · 못 재면 null · [core] 06667391)
     motherVarieMatured  ★ 10-08 D25 모주의 «무늬이면서 다 자란» 잎 수 — 자르기 문(propagation.cutBlockedReason opt.varieMaturedLeaves)과
                         «같은 자»(game.html varieMaturedLeavesNow). null = 「모른다」(배선 전) ⇒ first_cut 은 motherVarieLeaves 로 어림한다
     pantrySoldCount     ★ 10-30 D90 ④ 보유 채소(곳간)를 판 횟수 — 잉여 넘김 포함 · 삽수·그루 판매는 안 셈. null = 「모른다」 ⇒ sell_surplus 안 열림
     pantryOverKeepGrams ★ 10-30 D90 ④ 곳간 g − 이레치 밥상 몫 g(이레는 core 가 정함). null = 「모른다」
                         ★ 10-31 D93 ① 이레치 밥상 몫 = 작물마다 하루 한 몫(mealPortionGrams) × 이레 · 새 꾸러미부터 판째로 남김(plan-to-core-d93 §1)
     pantryLastSoldDay   ★ 10-31 D93 m5 곳간(보유 채소)을 마지막으로 판 날 — 잉여 넘김 포함(pantrySoldCount 와 같은 셈). null = 「모른다」 ⇒ sell_surplus 끝은 예전 그대로

   ══ ★★ 2026-08-16 신설 — **초반 사슬이 보는 칸 넷** (§초반 사슬) ══════════
     cropPots[].placed   그 용기가 방에 서 있나       (`first_play.cropPotPlaced(p)`)
     cropPots[].watered  그 용기가 물을 받아 회전이 돌기 시작했나 (`p.startedOnDay != null`)
     monsteraArrived     몬스테라가 왔나              (`fp.monstera.arrived`)
     monsteraHomed       도착 자리에서 **한 번이라도 옮겼나** (`fp.monstera.guide.moved`)
   ⚠ 넷 다 **`true` 라야 참**이다. `null`·없음 = 「모른다」이고 `false` = 「아니다」다 —
     둘을 한 칸에 섞으면 배선이 안 붙은 판과 실제로 아닌 판을 못 가른다.
   ★ 그래서 이 넷이 **안 붙어도 사슬은 굴러간다** — §안전 폴백 을 봐라.
   ══════════════════════════════════════════════════════════════════════ */
export function emptySnapshot() {
  return { day: null, firstPlayDone: false, cropHarvestTotal: 0, cropPots: [],
           mealKinds: [], motherLeaves: 0, motherVarieLeaves: 0,
           cuttings: [], varieSaleCount: 0,
           lampUnlocked: false, lampOwned: 0,
           /* ★ 2026-10-08 [plan] — 단 등. null = 「모른다」(§buy_lamp done) */
           lampPlaced: null,
           brightFree: null,   /* ★ D99 ⑤ — 무늬 삽수 밝은 빈자리가 있나(game §varieBrightFreeNow) · 모르면 null */
           lampsAllBought: null, clipLampPlaced: null,   /* ★ plan 65ab329e — 더 살 등 없나 · 단 집게형 등 수 · 모르면 null */
           /* ★ 2026-10-08 D25 — 자르기 문과 같은 자(§first_cut). null = 「모른다」 */
           motherVarieMatured: null,
           /* ★ 2026-10-30 D90 ④ — 남는 건 판다(§sell_surplus). [core] 곳간 팔기 횟수(잉여 넘김 포함 · 삽수·그루 판매 안 셈) ·
              곳간 − 이레치 밥상 몫(g). null = 「모른다」 → 줄이 안 열린다 / 넘었나는 안 본다 */
           pantrySoldCount: null, pantryOverKeepGrams: null,
           /* ★ 2026-10-31 D93 m5 — 곳간을 마지막으로 판 날([core]). null = 「모른다」 → sell_surplus 끝은 판 횟수만 본다(예전 그대로) */
           pantryLastSoldDay: null,
           /* ★ 2026-10-08 갈래 지도 4 — 자라는 자리에 놓였나(§monstera_home done). null = 「모른다」 */
           monsteraGrowing: null,
           /* ★ 2026-10-09 D43 — 가방에 든(자리 없는) 안 죽은 삽수 수([core] turn.bagCuttings 와 같은 자). null = 「모른다」 */
           bagCuttings: null,
           /* ★ 2026-10-31 D92 — 가방에 든 몬스테라 화분 수([core] · bagPlants 의 pots 와 같은 자 — 자리 · 좌표 없음). null = 「모른다」 */
           bagPots: null,
           /* ★ 2026-10-31 총괄 D94 ㉠ — 가방에 든 그루 · 삽수 · 새 종 수([core] · 작물 빼고). 투룸 짐 풀기(home/care/breed_unpack)의 끝 · null = 「모른다」 → 예전 bagPlants 로 */
           bagGrowers: null,
           /* ★ 2026-10-09 D45 — 새 종([core] · null = 「모른다」 → 그 줄은 안 열리고 안 끝난다)
              ppPlants 살아 있는 핑크프린세스 그루 수 · ppPinkHoldCuts «산반·하프문 잎이 난 마디 바로 위»에서 자른 번 수(분홍 잎 마디는 안 침)
              alDormantNow 알로카시아 한 그루라도 자나(잎이 다 졌나) · alWokeCount 잠에서 깬 번 수 · alCormsFound 잠들 때 흙 속에서 찾은 구근 수(누적 · D52)
              alFoundCormsPlanted 그 «찾은» 구근을 심은 수(상점에서 산 구근은 안 침 — 사서 심은 것으로 이 줄이 열리자마자 끝나지 않게) */
           ppPlants: null, ppPinkHoldCuts: null,
           /* ★ 2026-10-10 D59 식물 가게([core] · null = 모른다) — movedHome 산 투룸으로 옮김 · job 진로 id · shopDone 맞춘 주문 수 ·
              shopRegulars 단골 수(맞춘 서로 다른 손님) · shopOpenOrders 열린 주문 수 · shopDueSoonest 가장 급한 주문의 남은 날 */
           movedHome: null, job: null, shopDone: null, shopRegulars: null, shopOpenOrders: null, shopDueSoonest: null,
           /* ★ 2026-10-23 D71(박사님 «추천대로») 새 두 종([core] · null = 모른다) — scPlants 놓인 스킨답서스 그루 수 ·
              scLongVine «높은 자리에서만 닿는 길이»에 닿은 줄기 수(문턱은 growth 줄기 상한 규칙에서 core 가 센다 — plan 은 수를 안 박는다) ·
              caCareOpen 맡은 칼라테아가 있고 아직 안 펴짐 · caSaved 맡은 칼라테아 잎이 다 펴졌다 */
           scPlants: null, scLongVine: null, caCareOpen: null, caSaved: null,
           /* ★ 2026-10-23 [plan] D72 B «식물 돌봄»([core] · null = 모른다) — careOpen 열린 맡김 수 · careReady 나아서 돌려줄 수 있는 수 ·
              careSaved 살린 수(돌려준 것) · careKinds 살려 본 고장 갈래 수 · careDueSoonest 가장 급한 맡김 남은 날 */
           careOpen: null, careReady: null, careSaved: null, careKinds: null, careDueSoonest: null,
           /* ★ 2026-10-24 [plan] D72 C «무늬 육종»([core] · null = 모른다) — breedSamples 적은 표본 수 · breedLines 표본이 있는 줄 수(0~3) ·
              breedVarieties 등록한 품종 수 · breedBest { slot, ko, n } 등록 안 된 칸 중 같은 조건이 가장 많이 쌓인 것(n 0~2 · 칩 글) */
           breedSamples: null, breedLines: null, breedVarieties: null, breedBest: null,
           /* ★ 2026-10-24 [plan] D72 D 나머지 «바꾸기»([core] jobShopSnapshot · null = 모른다) — jobsEnded { shop, care, breed } 진로마다 끝맺음 날(안 봤으면 null) ·
              jobActive 지금 진로 id(job 과 같은 자). 옮겨 들어간 판(§switchedIn)은 짐 풀기 줄을 건너뛰고 · 내려놓은 진로의 열렸던 줄은 «쉬는 중»(§questView resting) */
           jobsEnded: null, jobActive: null,
           /* ★ 2026-10-24 [plan] 총괄 D85 ③ 간판 한 자리([core] house hang_spots §signOf({ shop: jobShop.signOnDay, care: jobCare.signOnDay }).by · null = 모른다/안 섬) —
              'shop' | 'care' 먼저 선 간판의 진로. 다른 진로의 간판이 이미 서 있으면 간판 줄(shop_sign · care_sign)의 글이 «몫도 한다»로 바뀐다(§keptOf) */
           signBy: null,
           alDormantNow: null, alWokeCount: null, alCormsFound: null, alFoundCormsPlanted: null,
           /* ★ null = 「모른다」. false 로 두면 「아직 배선이 없다」와 「아니다」가 같아진다 */
           monsteraArrived: null, monsteraHomed: null,
           /* ★ 2026-09-02 — 옮긴 뒤 지난 날 · 한 번 자랐나 (둘 다 firstPlay.monstera.guide 의 칸) */
           monsteraHomedDays: 0, monsteraGrewOnce: null,
           /* ★★ 2026-10-07 — 원룸 칸(§원룸 다섯 줄). 전부 null = 「모른다」 — 배선 전에는 원룸 줄이 안 열리고
              반지하 줄은 예전 그대로 산다(§questRoomOk). 뜻은 docs/handoff/plan-oneroom-quests-v2.md §2 */
           movedOut: null, movedInOnDay: null, bagPlants: null, varieSalesSinceMove: null,
           cashWon: null, targetWon: null };
}
function snapOf(s) { return { ...emptySnapshot(), ...(s && typeof s === 'object' ? s : {}) }; }

const arr = v => (Array.isArray(v) ? v : []);
const num = v => (Number.isFinite(v) ? v : 0);
/* ★ 12-16 S1 — «세 번째 수확까지»의 수 낱말(order_seed need.cycles 에서 짓는다 · 없는 수는 «N번째») */
const ORDINAL_KO = Object.freeze({ 1: '첫', 2: '두 번째', 3: '세 번째', 4: '네 번째', 5: '다섯 번째' });
/* ★ 2026-11-02 총괄 C4 · [plan] 507ba40d P1 §1-1 — 자르기 문 조각(propagation §CUT_DOOR_KO 와 같은 글 · 이 파일은 가져오기가 없어 제 줄에 둔다 · test_quest 가 둘이 같은지 본다) */
export const CUT_DOOR_KO_Q = '다 자란 무늬 잎 {need}장 · 지금 {n}/{need}';
const cutDoorKoQ = (n, need) => CUT_DOOR_KO_Q.replace(/\{need\}/g, String(need)).replace('{n}', String(Math.min(num(n), need)));
/* ★ 「참」은 **`true` 하나뿐**이다 — `null`(모른다)·`undefined`(칸이 없다)를 참으로 안 읽는다.
   ⚠ `!!v` 를 쓰면 안 되는 자리다. 셋을 가르는 것이 §초반 사슬 의 안전 폴백을 성립시킨다. */
const yes = v => v === true;
/* 그 종류의 용기들 */
const potsOfKind = (s, kind) => arr(s.cropPots).filter(p => p && p.kind === kind);

/* ══ ★★ 방 — 반지하 줄 · 원룸 줄 (2026-10-07 · [plan] · 판 master-campaign-20261007) ══════════
   줄에 `room` 이 있으면 그 방에서만 산다. 없으면 어느 방에서나 산다(예전 그대로).
     room: 'banjiha'  이사 «전»에만 — 콩나물 시루 다섯·여덟·열여섯. 원룸은 콩나물 자리가 한 칸뿐이고(story_arc §4-1 표)
                      바닥 시루도 안 연다(D16) ⇒ 따라오면 «영영 못 끝나는» 줄이 매일 독촉한다
     room: 'oneroom'  이사 «뒤»에만 — 아래 §원룸 다섯 줄
   ⚠ `movedOut === null`(모른다 · 배선 전)은 «반지하»로 읽는다 — 옛 판·옛 자가 그대로 돈다.
   ⚠ 끝낸 줄은 방이 바뀌어도 «끝낸 것»으로 남는다(기록은 안 지운다). 거르는 것은 «여는 것»뿐이다. */
export function questRoomOk(q, s) {
  const d = typeof q === 'string' ? QUESTS.find(x => x.id === q) : q;
  if (!d || !d.room) return true;
  const m = s ? s.movedOut : null;
  /* ★ 2026-10-10 [plan] 식물 가게(D59) — «산 집(투룸)으로 옮김»(movedHome · [core]). 원룸 줄은 산 집에선 잠긴다(D48 결 — 지난 방 줄이 칩을 안 쥔다).
     'afterBanjiha' = 반지하를 떠난 뒤 어디서나(새 종 곁줄 — PP·AL 은 투룸에서도 자란다). */
  const home = s ? s.movedHome === true : false;
  if (d.room === 'oneroom') return m === true && !home;
  if (d.room === 'banjiha') return m !== true;
  if (d.room === 'tworoom') return home;
  if (d.room === 'afterBanjiha') return m === true;
  return true;
}

/* 뿌리를 낸 삽수인가 — 상태 이름은 `propagation.CUTTING_STATUS_KO` 소유다.
   ⚠ 여기서 새 이름을 짓지 않는다. 'rooted' 와 'potted'(흙으로 옮긴 것) 둘 다 뿌리를 낸 것이다. */
const ROOTED = ['rooted', 'potted'];
const isRooted = c => !!c && ROOTED.includes(c.status);

/* ══ 다섯 줄 ═══════════════════════════════════════════════════════════
   각 줄이 갖는 것:
     ko      이름 — 화면 배너·기록이 쓴다
     reward  ★ **세상이 주는 보상**의 이름 (2026-08-18 신설 · 할 일 창이 쓴다).
             ⚠ 체력은 **여기 안 적는다** — 값이 `data/balance/stamina.json` 것이라
               여기 적으면 수가 두 벌이 되고 한쪽이 반드시 낡는다(§2.8).
               체력을 주는 셋은 이 칸이 **없고**, 화면이 `stamina.rulesOf(S).quests[id]`
               에서 읽어 「체력 +N」을 짓는다. 이 칸이 있는 것은 **체력이 0 인 둘**뿐이다.
     todo    ★ **아래 한 줄이 그대로 쓸 「지금 할 일」.** 28자 이하다
             (`docs/player_guide.md §0` 실측 — 폰 360px 에서 한 줄이 26자)
     why     몬이가 말하지 않는 「왜」. 안내판·기록이 쓴다
     teaches 이 줄이 가르치는 것 (문서와 검사가 대조한다)
     opens   언제 열리나 (스냅샷 → boolean)
     done    언제 끝나나  (스냅샷 → boolean)
     after   ★ 2026-08-16 신설 — **앞 줄의 id.** 「이것이 끝나야 열린다」를 표에 적은 것이다.
             ⚠ **판정은 여전히 `opens` 가 한다.** 이 칸은 읽히는 칸이 아니라 **적힌 칸**이고,
               그래서 두 벌이 될 위험이 있다(§2.8). 그 위험을 검사가 막는다 —
               `tools/test_quest.mjs ⑶` 이 **`after` 를 지운 판에서 `opens` 가 정말 거짓이 되는지**
               를 물어 둘이 같은 말을 하는지 매번 대조한다.
             ★ 왜 굳이 적나 — 사슬은 여기서 **눈으로 읽혀야** 한다. 열 줄의 `opens` 안을
               하나씩 열어 봐야 사슬이 보이면, 사슬이 끊긴 것도 눈에 안 띈다.
     speaks  ★ 2026-08-16 신설 — **이 줄이 대사를 갖나.** `false` 면 `dialogue.js` 의
             두 지도에 **일부러** 안 넣은 줄이다. 없으면 `true` 로 본다 — 옛 여덟 줄이 그대로 산다.
             ⚠ 지금 `false` 인 줄은 **하나도 없다**(2026-08-16 밤 · 열여섯 줄을 다 붙였다).
               새 줄을 넣으면서 대사를 못 쓸 때만 `false` 를 쓴다 — 그러면 화면이 조용히
               지나가고(`dialogue.js §scriptOf`), 검사가 그 조용함을 못 박아 준다.
   ⚠ **여기 숫자를 박지 않는다.** 세는 수(시루 5개·5바퀴)는 `need` 에 두고
     `todo` 는 그 값을 읽어 짓는다 — 값이 움직여도 문구가 안 낡는다(§2.8 의 반대). */

/* ══ ★★★ 초반 사슬 — **첫 플레이가 도는 동안 굴러가는 줄** (2026-08-16) ═══
   ⚠ 줄 수를 여기 안 적는다 — 2026-08-16 에 「여덟」이라 적었다가 2026-08-17 에 일곱이 됐고
     (잎 두 줄이 `SLOW_QUESTS` 로 가고 `order_seed` 가 들어왔다) 그 한 마디만 낡을 뻔했다.
     세는 것은 `FIRST_PLAY_CHAIN_IDS.length` 하나다(§2.8).
   왜 생겼나 · 무엇을 따라가나 · 왜 조용한가는 맨 위 §초반 사슬 에 다 적었다.
   여기서는 **줄과 판정만** 적는다.

   ── §안전 폴백 ─────────────────────────────────────────────────────────
   ①②⑥ 의 `done` 에는 `||` 가 하나씩 붙어 있다. 그것이 **함의**다:
     ① 놓았나  ← *거둔 적이 있다면 놓여 있었다* (`placedCropPots` 만 자란다)
     ② 물 줬나 ← *거둔 적이 있다면 물을 받았다* (`startedOnDay` 없이는 안 자란다)
     ⑥ 자리 잡았나 ← *잎이 둘이 됐다면 자라는 자리에 있다* (도착 자리 DLI 0.61 로는 안 난다)
   ⚠ 이 `||` 를 지우면 화면 배선이 붙기 전까지 **사슬이 첫 줄에서 멎는다.**
     그러면 뒤 열다섯 줄이 통째로 못 열린다 — 지금 고치려는 그 구멍이 더 커진다.
   ★ 반대로 배선이 붙으면 왼쪽 항이 **먼저** 참이 되므로 폴백은 쓰이지 않는다.
     즉 폴백은 판정을 느슨하게 하는 것이 아니라 **늦게라도 반드시 참이 되게** 한다. */
const FIRST_PLAY_CHAIN = Object.freeze([

  /* ① ★★★ **첫날에 열리는 단 하나의 줄.** 조건이 없는 유일한 줄이다 —
     게임을 켠 것이 곧 조건이다.
     ⚠ 이것이 이번 변경의 핵심이다. 예전에는 첫 스냅샷에서 열린 줄이 **0** 이었다
       (`tools/test_questui.mjs B-3` 이 그 0 을 **정상으로 못 박고 있었다** —
        START-HERE §2 가 *"제일 위험하다"* 고 적은 그 모양이다. 그 검사도 같이 고쳤다).
     ⚠ 「놓기 = 심기」가 아니다(2026-08-11 박사님 순서 바꿈). 다만 **첫 시루만은**
       `createFirstPlayState` 가 이미 심어서 준다 — 그래서 이 줄 다음이 바로 물이다. */
  Object.freeze({
    id: 'place_siru',
    ko: '시루를 방에 놓는다',
    speaks: true,
    reward: '콩나물이 앉을 자리가 생깁니다',
    teaches: ['가방 안에서는 아무것도 안 자란다'],
    /* ★ 2026-10-08 [plan] #13 — 「빛을 못 받습니다」는 콩나물(차광해서 키움)에겐 거짓이었다. 빛 이야기는 몬스테라 줄에서 한다 */
    why: '콩나물은 어두운 데서 하얗게 자랍니다. 방에 놓아야 그 자리에서 날짜를 셉니다.',
    todo: () => '시루를 방 안에 놓아 보세요',
    /* ★ 조건이 없다 — 켠 순간이 조건이다(위 ①) */
    opens: () => true,
    done:  s => arr(s.cropPots).some(p => yes(p && p.placed)) || num(s.cropHarvestTotal) >= 1
  }),

  /* ② ★ **놓는 것과 시작하는 것은 다른 동작이다**(`first_play.js §물주기`).
     *"놓는다고 물이 주어지지 않는다"* · *"물을 준 날이 0일차다"* 가 그 파일의 계약인데
     그것을 말하는 데가 아래 한 줄뿐이었다. */
  Object.freeze({
    id: 'water_siru',
    /* ★ 2026-10-08 [plan] #13 — 목록에 「심기」 줄이 없었다. 줄을 새로 세우면 첫 플레이 진행 칩(1/5)이 바뀌므로 «이름»에 심기를 넣는다 */
    ko: '씨앗을 심고 물을 준다',
    speaks: true,
    /* ★ 2026-09-25 [plan] #2 — 「회전」은 아직 안 배운 낱말이다(첫 수확 뒤에 배운다). 보이는 말로 */
    reward: '콩나물이 자라기 시작합니다',
    teaches: ['물을 준 날이 0일차다'],
    why: '놓아 두기만 하면 날짜만 갑니다. 물을 준 날부터 자라는 날을 셉니다.',
    after: 'place_siru',
    opens: (s, ctx) => !!(ctx && ctx.doneIds.includes('place_siru')),
    /* ★★★★ 2026-08-30 — **걸음이 «하나 늘었는데» 이 줄만 옛말을 하고 있었다.**
       ══════════════════════════════════════════════════════════════════
       2026-08-16 에 박사님이 순서를 바꾸셨다: 「놓기 → ★ «심기» → 물 주기」.
       ⇒ 그런데 이 할 일은 놓자마자 「물을 주세요」라고 말했고, 게임은 그 손을 막으며
         「아직 안 심었습니다 — [🌱 심기] 먼저」라고 답했다.
       ⇒ ⇒ ★ **시키는 대로 하면 막히는 판**이 됐다(총괄이 처음부터 눌러 보다 걸렸다).
       ★ 그래서 「지금 무엇을 해야 하나」를 «상태에 묻는다» — 안 심었으면 심으라고 말한다.
       ⚠ 걸음(quest)을 하나 더 세우지는 «않았다». 그건 뜻이라 [Plan] 몫이다 —
         여기서는 **거짓말을 멈추는 것**까지만 한다. */
    todo: (d, s) => (arr(s && s.cropPots).some(p => yes(p && p.placed) && !yes(p && p.sown)
                                                    && !yes(p && p.watered))
      /* ★ 2026-10-08 [plan] 튜토 마찰 #7 — 배너·알약·손가락과 «같은 길»을 말한다(내 캐릭터 → 시루까지 걷기 → 🌱).
         「[🌱 심기]」 단추는 닫힌 시트 안이라 화면에 없다(plan-friction-7-8-14-20261008.md) */
      ? '시루까지 걸어가 씨앗을 심으세요'
      : '놓은 시루에 물을 주세요'),
    done:  s => arr(s.cropPots).some(p => yes(p && p.watered)) || num(s.cropHarvestTotal) >= 1
  }),

  /* ③ ★ **안 거두면 아무 일도 안 난다** — `firstPlayNextEvent` 가
     *"거두기 전에는 다음 회전이 시작되지 않습니다"* 라고 적어 둔 그것이다.
     ★ 보상이 지어낸 말이 아니다 — `harvestBeansprout` 이 첫 수확에서
       `phase = 'monstera_gift'` 로 **문을 연다**(같은 파일 2349행). */
  Object.freeze({
    id: 'first_harvest',
    ko: '첫 수확',
    speaks: true,
    reward: '몬스테라가 옵니다',
    teaches: ['거둬야 다음 회전이 돈다'],
    why: '다 자라도 거두기 전에는 다시 심을 수 없습니다. 거두는 데도 체력이 듭니다.',
    after: 'water_siru',
    opens: (s, ctx) => !!(ctx && ctx.doneIds.includes('water_siru')),
    /* ★ 2026-09-25 [plan] #2 — 이 줄은 물 준 그 순간(D0)에 열린다. 그날부터 D4 까지 「다 자란 콩나물을
       거두세요」는 **없는 것을 시켰다**(거둘 게 없다). 익은 용기가 있을 때만 거두라 하고, 아니면 날을 넘기라 한다.
       ⚠ `ready` 는 화면(questSnapshotNow)이 코어 `cropPotList` 의 그 칸을 옮겨 준다 — 여기서 날짜를 다시 안 센다.
       ⚠ 스냅샷이 없으면(검사가 `questTodo(q)` 로 부를 때) «자라는 중» 갈래다 — 그 줄도 28자 안이다. */
    todo: (d, s) => (arr(s && s.cropPots).some(p => yes(p && p.ready))
      ? '다 자란 콩나물을 거두세요'
      : '콩나물이 자라는 중 — [다음 날]로 넘기세요'),
    /* ★ 12-16 friend 칩(plan-friend-b §8-3 ①) — 기다림 글에 남은 날: 놓이고 물 받아 자라는 · 안 익은 콩나물 시루 가운데 가장 이른 것
         (daysLeft = core cropPotList 의 그 칸 · 할 일 칸이 옮겨 준다) · 그런 시루가 없으면 표 글(«시루가 익기를») 그대로 */
    waitWhatOf: (q, s) => {
      const ds = potsOfKind(s, 'beansprout').filter(p => yes(p.placed) && yes(p.growing) && Number.isInteger(p.daysLeft) && p.daysLeft >= 1).map(p => p.daysLeft);
      if (!ds.length) return null;
      const d = Math.min(...ds);
      return `${QUEST_WAIT_WHAT.cropGrowing} · ${d === 1 ? '내일' : d + '일 남음'}`;
    },
    /* ★ 12-25 mw2(총괄) — 칩은 «기다리는 중 — 시루가 익기를 · 3일 남음»(두 줄 · 말이 끊김)이었다. 남은 날을 알면 한 줄로 바로 말한다 · 모르면 null(표 글 그대로) */
    waitDoOf: (q, s, key) => {
      if (key !== 'cropGrowing') return null;
      const ds = potsOfKind(s, 'beansprout').filter(p => yes(p.placed) && yes(p.growing) && Number.isInteger(p.daysLeft) && p.daysLeft >= 1).map(p => p.daysLeft);
      if (!ds.length) return null;
      const d = Math.min(...ds);
      return d === 1 ? '콩나물이 자라는 중 · 내일 거둡니다' : `콩나물이 자라는 중 · ${d}일 남음`;
    },
    done:  s => num(s.cropHarvestTotal) >= 1
  }),

  /* ④ ★★ **씨앗은 사야 있다.** 거둔 시루는 비어 있고, 다시 심어야 회전이 돈다
     (`resowBeansprout` — 씨앗을 빼는 것은 호출부다).
     ⚠ 판정을 「총 수확이 둘」로 하지 않았다. 시루를 하나 더 사서 거둬도 총합은 둘이 되는데
       그건 **다시 심은 것이 아니다.** **한 시루가 두 바퀴**라야 반드시 다시 심은 것이다. */

  /* ④-b ★★★ **씨앗을 주문한다** — 2026-08-17 박사님 지시로 생긴 줄이다.
     ------------------------------------------------------------
     박사님: *"**상점 구매도 상세 가이드** 해 줘. **초반에 씨앗 바로 필요하잖아?**"*
     까닭·문턱의 근거는 맨 위 §씨앗 주문 에 다 적었다. 여기서는 줄만 적는다.
     ⚠ **④와 겹치지 않는다.** ④가 가르치는 것은 *다시 심어야 돈다* 이고,
       이 줄이 가르치는 것은 *주문한 것은 그날 안 온다* 다 — 손짓이 다르다.
     ⚠ 배송일·값을 여기 안 적는다 — `shop.catalogList()` 것이고 대사가 읽어서 짓는다. */
  Object.freeze({
    id: 'order_seed',
    ko: '씨앗을 주문한다',
    speaks: true,
    reward: '시루가 안 끊기고 돕니다',
    teaches: ['주문한 것은 그날 안 온다', '떨어지기 전에 시켜 둔다'],
    why: '주문한 것은 그날 오지 않습니다. 시루가 비기 전에 시켜 둬야 바로 다시 심을 수 있습니다.',
    /* ★ 세 바퀴 — 갖고 있던 한 봉지로는 두 바퀴가 끝이다(§씨앗 주문). 산 씨앗이라야 돈다 */
    need: Object.freeze({ cycles: 3 }),
    /* ⚠ 이 줄은 **세 바퀴가 찰 때까지** 서 있는다. 그 사이에 주문은 이미 끝나 있을 수
       있으므로, 시킨 뒤에는 「시켜라」가 아니라 **다음에 할 것**을 말한다. */
    todo: (d, s) => (s && (s.seedOrdered || s.seedStock > 0
                           || arr(s.cropPots).some(p => yes(p && (p.growing || p.sown)))))
      ? '주문한 씨앗으로 한 바퀴 더 돌리세요'
      : '상점에서 콩 씨앗을 주문하세요',
    /* ★ 2026-09-02 — 앞 줄 `resow_siru`(「한 시루를 2바퀴째」)를 «없앴다»(박사님 「1바퀴 더 돌리는 퀘는 없애」).
       첫 수확 «바로 뒤»가 씨앗 주문이다 — 사슬은 안 끊긴다(plan-quest-reframe ⓑ). */
    /* ★ 2026-11-02 총괄 C9(비판 6판 #12 · d06_006 · d11_010) · [plan] 171798ae §15 — 주문 · 도착 · 심기를 다 했는데 «기다리는 중 — 시루가 익기를»이라 «했는데 멎은 줄»로 읽혔다.
         ⇒ 씨앗이 오는 중 · 시루가 익는 중이면 정본 수(cropHarvestTotal · 끝 규칙과 같은 수) 그대로 진행 줄 · 익은 시루가 있으면 null(«익은 시루부터 거두세요» 그대로) */
    waitDoOf: (q, s, key) => (key === 'seedComing' || key === 'cropGrowing')
      /* ★ 12-16 S1(plan cff199a2 §4) — «거둔 횟수»는 제목(씨앗 주문)과 다른 것을 세는 줄로 읽혔다(비판 9) ⇒ 끝 규칙(cropHarvestTotal ≥ cycles)을 그대로 말한다 · 수 낱말은 cycles 에서 */
      ? `${ORDINAL_KO[q.need.cycles] || `${q.need.cycles}번째`} 수확까지 ${Math.min(num(s && s.cropHarvestTotal), q.need.cycles)}/${q.need.cycles} — ${key === 'seedComing' ? '씨앗이 오는 중' : '콩나물이 자라는 중'}`
      : null,
    after: 'first_harvest',
    opens: (s, ctx) => !!(ctx && ctx.doneIds.includes('first_harvest')),
    done:  (s, ctx) => num(s.cropHarvestTotal) >= ctx.q.need.cycles
  }),

  /* ⑤ ★★ **시루는 하나씩 따로 산다**(2026-08-09 박사님 *"하나씩 따로따로 설치"*).
     ⚠ 여기서 가르치는 것은 「많이 사면 많이 번다」가 **아니다** — 그건 `siru8`·`siru16` 것이다.
       여기 것은 **시차**다: 시루마다 회전이 따로 도니까 거두는 날을 엇갈리게 짤 수 있다
       (`first_play.js §겹침` — *"더 번다"가 아니라 "끊기지 않는다"*).
     ★ 그래서 문턱이 **둘**이다. 둘이라야 「엇갈린다」는 말이 성립한다. */

  /* ⑥ ★★★ **몬스테라 자리** — 도착은 사건이고 **자리를 잡아 주는 것이 할 일**이다.
     그래서 「도착」과 「자리」를 두 줄로 안 갈랐다. 도착은 플레이어가 하는 일이 아니다.
     ⚠ **몬스테라가 온 뒤에야 열린다** — `opens` 에 `monsteraArrived` 를 같이 걸었다.
       앞 줄만 보고 열면 「없는 화분을 옮기세요」가 된다.
     ★ 도착 자리는 책상(`banjiha-desk:0` · DLI 0.61)이고 몬스테라 최소는 3 이라
       **그 자리에서는 새순이 안 난다**(START-HERE §6 · `first_play.js §몬스테라 유도`).
       옮기는 것이 곧 자라기 시작하는 것이라 보상을 그렇게 적었다. */
  Object.freeze({
    id: 'monstera_home',
    ko: '몬스테라 자리를 잡아 준다',
    speaks: true,
    reward: '새순이 나기 시작합니다',
    teaches: ['몬스테라는 밝은 자리라야 자란다'],
    /* ★ 2026-09-25 [plan] #6 — 그루는 이제 가방으로 온다(「온 자리」가 없다). 「7일 평균」·「나흘」은 엔진의 수라 안 읊는다 */
    why: '가방 안이나 어두운 자리에서는 자라지 않습니다. 밝은 자리에 두면 며칠 뒤부터 달라집니다.',
    todo: () => '몬스테라를 밝은 자리로 옮기세요',
    /* ★ 2026-09-02 ㉱([plan]) — 열쇠에서 「siru_two 끝」을 뗀다. 그루는 「콩나물 두 바퀴」로 사슬 «밖»에서 오므로
       그 열쇠로는 창턱에 서고도 이 줄이 영영 안 떴다(뜬 날·열쇠 표가 찍은 병). 도착이 곧 열쇠다. */
    after: null,
    /* ⚠ 「잎 ≥ 1」은 «왔다»는 뜻이다 — 새 칸(monsteraArrived)을 안 채운 옛 세이브·검사 판에서도 사슬이 굴러가게
       이미 있는 사실로 «같이» 연다(맨 위 §64 규율). 열쇠를 넓힌 것이 아니다. */
    opens: s => yes(s.monsteraArrived) || num(s.motherLeaves) >= 1,
    /* ★★ 2026-10-08 [plan] 갈래 지도 4 — «옮겼나»가 아니라 **«자라는 자리에 놓였나»**로 끝난다.
       있던 완료(monsteraHomed — 도착 자리에서 한 번이라도 옮겼나)는 어두운 데 → 다른 어두운 데로 옮겨도 끝났다(거짓 완료).
       칸(monsteraGrowing · [core])이 없으면 예전 그대로 옮김으로 본다. 잎 둘이면(자랐다는 뜻) 어느 쪽이든 끝. */
    done:  s => (s.monsteraGrowing != null ? yes(s.monsteraGrowing) : yes(s.monsteraHomed)) || num(s.motherLeaves) >= 2
  }),

  /* ⚠⚠ 2026-08-17 — 여기 있던 ⑦`leaf_two`·⑧`leaf_three` 를 **아래 `SLOW_QUESTS` 로
     옮겼다**(§긴 줄). 여는 조건은 한 글자도 안 바꿨다 — 옮긴 것은 **정의 순서**뿐이다.
     ★ 그리고 그것이 사실에도 맞다: 첫 플레이는 `spear_furled`(유효 61)에 끝나고
       잎 2장은 그보다 뒤라(유효 78), 이 둘은 애초에 **첫 플레이 구간의 줄이 아니었다.** */
]);

/* ══ 본 줄기 여덟 — **첫 플레이가 끝난 뒤부터** (2026-08-17~18) ═══════════
   ⚠ 이 여덟은 **한 글자도 안 바꿨다.** 여는 조건도 끝나는 조건도 예전 그대로다 —
     `tools/probe_questchain.mjs §회귀` 가 그것을 스냅샷으로 못 박는다. */
const MAIN_QUESTS = Object.freeze([

  /* ① ★ 빈 구간의 **첫날**에 열린다 — 첫 플레이가 끝나는 그 순간이다(실측 Day 33).
     가르치는 것 셋을 한 줄이 다 진다: 콩나물은 어두운 데 · 무순은 밝은 데 ·
     **섞어 먹어야 밥이 이득**(확정문 `plan-2026-08-17-crop-balance §3`).
     ⚠ 판정은 「무순을 샀다」가 아니라 **「한 상에 둘이 올랐다」**다. 사는 것은 수단이고
       배워야 하는 것은 **같이 먹는 것**이라서다 — 둘째 몫은 다른 작물이라야 2,500원이다. */
  Object.freeze({
    id: 'crop_mix',
    ko: '한 상에 두 가지',
    teaches: ['콩나물은 어두운 자리', '무순은 밝은 자리', '섞어 먹어야 밥이 이득'],
    why: '같은 것을 두 몫 먹으면 둘째 몫이 반값이 됩니다. 다른 작물이라야 온값입니다.',
    todo: () => '무순을 길러 콩나물과 한 상에 올리세요',
    /* ══ ★★★ 2026-08-17 — **「무순을 살 수 있게 된 때」에도 연다** (§긴 줄 ㉠) ══════════
       예전에는 `firstPlayDone` 하나였다. 그런데 상점이 무순을 여는 문턱은 그것이 아니라
       **몬스테라 도착**이다(`game.html:5431` 실측). 즉 살 수 있게 된 뒤로도 한참 동안
       아무도 그 말을 안 하는 구간이 있었고, 그 구간이 잎 줄만 서 있던 자리와 겹친다.
       ⚠ `||` 인 것이 핵심이다. `firstPlayDone` 쪽을 지우면 `monsteraArrived` 를 안 채우는
         판(옛 세이브·손으로 적은 스냅샷)에서 이 줄이 **영영 안 열린다** — 그러면 뒤에
         걸린 `siru5_cycle5`·`siru8`·`siru16` 이 통째로 죽는다.
       ★ 회귀도 이 `||` 가 지킨다 — 옛 걸음표는 `firstPlayDone` 만 세우므로 값이 그대로다
         (`probe_questchain §E`). */
    /* ★★★★ 2026-09-02 — **「왔나」가 아니라 「집을 «잡았나»」** (박사님: *"몬스테라 받고 나서
         무순 이야기가 바로 이어지는데 ⇒ 창턱까지 배치하고 설명이 끝난 다음에 무순 이야기를 하든지"*).
       ⛔ `monsteraArrived` 로 열면 선물이 «오는 그 순간» 무순 줄이 선다 — 창턱으로 옮기는 것과
         무순 사기가 «같은 날 둘»이 된다(plan-one-thing-a-day: 한 날에 하나만).
       ★ 임자를 «새로 안 짓는다» — 「도착 자리에서 옮겼나」(`monsteraHomed` · `monstera_home` 의 done 이
         이미 쓰는 그 칸)로 연다. 창턱에 서면 «다음 날 맨 앞»에 저절로 서고, «말 없이» 미뤄진다.
       ⚠ `|| firstPlayDone` 은 그대로 둔다 — 옛 세이브·검사 스냅샷에서 이 줄이 영영 안 열리면
         뒤의 siru5_cycle5·siru8·siru16 이 통째로 죽는다(위 ㉠). */
    /* ★ 그리고 «다음 날»부터다 — 창턱에 세운 «그날»은 몬스테라 설명이 서는 날이라 무순까지 얹으면
       「한 날에 둘」이다(plan-one-thing-a-day: 미룬 것은 «다음 날 맨 앞»). 임자는 새로 안 짓는다 —
       `guide.movedDays`(옮긴 뒤 지난 날)와 `guide.grewOnce`(한 번 자랐나 = 유도 끝)가 이미 있다.
       movedDays 는 형태가 오르면 0 으로 돌아가므로 grewOnce 를 «같이» 본다 — 그러면 한 번 열린 것이 안 닫힌다. */
    /* ★ 2026-09-02 ㉱([plan] ⓓ) — 「무순을 처음 만나는 자리」 = 시루 다섯 «뒤». 세 자(한 날에 하나 · 겪어야 가르친다 ·
       층)가 같은 답을 냈다. 앞의 「집 잡은 다음 날」 셈은 같은 날 ⑥ 전에 세웠던 것이라 여기서 물린다. */
    after: 'siru5_cycle5',
    opens: (s, ctx) => !!(ctx && ctx.doneIds.includes('siru5_cycle5')),
    done:  s => new Set(arr(s.mealKinds).filter(Boolean)).size >= 2
  }),

  /* ② ★ **이미 있던 것**이다(`stamina.STAMINA_RULES.quests.siru5_cycle5` · 2026-08-11).
     값도 판정도 안 바꿨다 — **말을 붙였을 뿐**이다.
     ⚠ 「분배로」는 이름에서 뺐다. 세이브에 「혼자 거뒀나」를 적는 칸이 없어서
       재지 못하는 말이었다(`quest-to-plan §판단필요 1`). 재는 대신 **체력이 강요한다** —
       실측: 띄엄 29일 · 몰아 49일(같은 문서 §근거).
     ★ 그래서 이 줄이 「물은 한 번에 하나」와 「체력이 천장이다」를 가르친다. */
  Object.freeze({
    id: 'siru5_cycle5',
    room: 'banjiha',   // ★ 2026-10-07 — 이사 «전»에만(§questRoomOk). 원룸은 콩나물 자리가 한 칸이다
    /* ★ 2026-09-02 ㉱([plan] ⓕ) — 「바퀴」를 뗀다. 박사님 「5개 사기」가 곧 done 이다. 「체력이 천장」은 말이 아니라
       손이 다 되는 날 몬이가 가르친다(§crop_hands_short). */
    ko: '시루 다섯',
    teaches: ['물은 한 번에 하나', '체력이 천장이다'],
    why: '시루가 늘면 하루에 다 못 돌봅니다. 그 상한이 체력입니다.',
    need: Object.freeze({ sirus: 5 }),
    /* ★ 2026-09-02 — 문안 ㉯([plan]): 「바퀴」를 뗐다. 다섯이면 «개수»만으로 체력 천장에 닿는다(ⓕ) —
       「엇갈리게」는 그때 막힌 «순간»에 몬이가 말한다(§crop_hands_short). 여기서는 수만 말한다. */
    /* ★ 2026-09-06 아침 — 박사님이 걸어 보시고 직접 내신 문안([plan] 정본): 어디서·어떻게가 있고 수는 칸(need.sirus)에서 */
    /* ★ 12-16 friend 칩(plan-friend-b §8-3 ②) — 시킨 뒤 · 온 뒤는 셈을 보인다(n = 끝 규칙과 같은 수 · 5/5 가 되는 날 줄이 끝난다).
         처음 보는 상태(가방 0 · 오는 것 0)와 칸이 없는 부름(questTodo(q))은 박사님 문안 그대로 */
    todo: (q, s) => {
      const n = s ? potsOfKind(s, 'beansprout').length : null, need = q.need.sirus;
      if (s && num(s.siruBag) > 0) return `가방의 시루를 방에 놓으세요 · 지금 ${n}/${need}`;
      if (s && num(s.siruIncoming) > 0) return `시킨 시루가 오는 중 · 지금 ${n}/${need}`;
      return `상점에서 시루를 더 주문해 ${need}개 이상 배치하세요`;
    },   /* [plan] ⓑ — 박사님 낱말(상점·더·주문·N개 이상·배치) 살리고 28자 계약 안(26자) */
    /* ★ ①을 끝낸 뒤에 연다. 둘을 같이 열면 첫날에 할 일이 둘이 되어 어느 쪽도 안 읽힌다 */
    /* ★ ㉱ ⓒ — 「crop_mix 끝」을 뗀다. 그 열쇠가 141일 파산의 자물쇠였다(무순을 안 사면 뒤가 영영 안 열렸다).
       「세팅 끝」은 무순 없이 열린다 = 박사님 「5개 사기로 «바로»」. */
    /* ★★ 2026-09-04 ㉲([plan] · 93a35e1) — 열쇠를 「첫 플레이 끝」에서 «뗀다». 그 칸은 «새순 말림»(spear_furled)이라
       박사님 「세팅」이 아니었고(실측: Day 17 너머), 「빛이 쌓여 나오는 것」에 문을 매면 141일 자물쇠와 «같은 꼴»이다.
       ★ 「세팅 끝」 = 콩나물 시루 «둘» 놓임 && 몬스테라 «창턱»(도착 자리에서 옮겼나 = monstera_home 의 그 칸).
         둘 다 강제 가이드가 «끄는» 걸음이라 반드시 일어난다 — 문이 안 잠긴다. ⛔ 새 칸 없음.
       ⚠ 「놓임」이다 — 가방에 든 시루는 안 센다(placed). 손가락이 「놓으세요」를 말하는 동안 이 줄이 먼저 서면 안 된다. */
    after: null,
    opens: s => potsOfKind(s, 'beansprout').filter(p => p && p.placed === true).length >= 2 && yes(s.monsteraHomed),
    done:  (s, ctx) => potsOfKind(s, 'beansprout').length >= ctx.q.need.sirus
  }),

  /* ══ ②-a ★★★ **무순 다섯** (2026-08-24 박사님 확정 · [Plan] plan-radish-guide-and-quest) ══
     박사님: *"콩나물 5개 퀘 이후 **무순 5개 퀘**도 만들고"*

     ★ **가르치는 것이 앞 줄과 다르다.**
       `siru5_cycle5`  「체력이 천장이다」   — 한계가 **내 손**에 있다
       ★ 이 줄        「방이 천장이다」     — 한계가 **내 손 밖**에 있다
     ⇒ 콩나물은 어두우면 **된다**. 반지하는 어두운 자리가 남아돈다 — 자리가 축이 아니다.
       무순은 **최상 문턱 0.35**(first_play §CROP_KINDS)를 넘어야 하고,
       ★ 반지하에서 **창턱을 빼고 그 문턱을 넘는 자리가 정확히 다섯**이다([Plan] 실측:
       desk:0 0.56 · etagere:6 0.51 · etagere:7 0.48 · etagere:8 0.48 · nightstand:0 0.44).
     ⇒ ★★ **다섯을 채우는 순간 방의 밝은 자리가 바닥난다. 그것이 이 줄이 가르치는 것이다.**
     ⇒ ⛔ 여섯째를 어떻게 하라고는 **안 말한다.** 그때 등과 이사가 스스로 떠오르는 것이 이 줄의 끝이다.

     ★ **개수다. 회전이 아니다**([Plan] 판단 셋):
       ① 회전으로 하면 앞 줄과 뜻이 겹친다(또 부지런함이 된다)
       ② 무순은 7일이라 다섯 바퀴면 35일 — **시간 줄**이 되어 버린다
       ③ 이 줄이 가르치는 것은 **자리**이고, 자리는 **놓는 순간** 정해진다
     ★ 그래서 **놓인 것만 센다** — 가방에 다섯을 넣고 닫히면 뜻이 통째로 없어진다.
       콩나물 줄(`siru8`·`siru16`)보다 여기가 더 심하다.

     ⚠ **`siru8` 을 이 줄 뒤로 잠그지 않았다.** 정의 순서만 앞에 둔다(`questView` 가
       `open[0]` 하나를 보여 주므로 **먼저 보이는 것**이 곧 먼저 배우는 것이다).
       잠그면 무순을 지나친 판에서 살림 사슬이 통째로 막힌다 — 어젯밤 `crop_mix` 가
       그렇게 잠갔고 실측으로 141일 파산이 났다. **같은 병을 새로 심지 않는다.**
     ⚠ 값(다섯)은 박사님 것이다. 문턱 0.35 도 `first_play` 것이다 — 여기서 안 짓는다. */
  Object.freeze({
    id: 'radish5',
    ko: '무순 다섯',
    teaches: ['무순은 밝은 자리라야 한다', '이 방에 밝은 자리는 몇 개 없다'],
    why: '무순은 빛을 봐야 파래집니다. 이 방에서 그런 자리는 손에 꼽습니다.',
    /* ★ 체력이 아니라 **세상이 주는 것**이다(§reward 는 문장이다 — 숫자를 안 짓는다).
       판 다섯이면 7일 회전이 겹쳐 무순이 안 끊긴다 ⇒ 밥상에 두 가지가 늘 오른다. */
    reward: '무순이 안 끊겨 밥상에 두 가지가 늘 오릅니다',
    need: Object.freeze({ pots: 5 }),
    todo: q => `무순 재배판을 ${q.need.pots}개까지 늘리세요`,
    /* ★ ㉱ ⓔ — crop_mix 와 같은 날 열리므로 하나 미룬다(자 ②: 무순 «하나»가 싸다) — 「만난 뒤 다섯」 */
    after: 'crop_mix',
    opens: (s, ctx) => !!(ctx && ctx.doneIds.includes('crop_mix')),
    /* ★ 놓인 것만 센다 — 이 줄은 **자리가 전부**다 */
    done:  (s, ctx) => arr(s.cropPots)
      .filter(p => p && p.kind === 'musun' && yes(p.placed)).length >= ctx.q.need.pots
  }),

  /* ②-b ★★★ **시루를 늘린다** (2026-08-16 박사님 확정) ═══════════════════════════
     박사님: *"100일째 정도 되니 **돈이 0원** 되어 버리네."* →
            *"퀘스트로 만들어야 될 듯. 그 개수 달성하도록 (**체력도 1 주고**)"*

     ★ **문턱을 재서 정했다.** 반지하 수확량 ×2 에서(§first_play 수확량 배수):
         하루 지출 16,667원 · 밥으로 아낄 최대 4,867원 ⇒ 나머지는 파는 수밖에 없다
         시루  8개 → 10,047원/일 (−6,620)
         시루 12개 → 13,687원/일 (−2,980)
         ★ 시루 **16개** → **17,327원/일 (+660)** ← 여기서 본전을 넘는다
     ⇒ 그래서 **여덟과 열여섯**이다. 여덟은 「늘리면 는다」를 느끼는 자리고,
       열여섯은 **살림이 실제로 흑자로 도는 자리**다. 지어낸 수가 아니다.
     ⚠ 무순은 **개수가 아니라 있고 없고**다 — 밥 상한(4,867원)을 채우는 몫이라
       한두 판이면 족하고, 그건 ①「한 상에 두 가지」가 이미 가르친다.
     ⚠ 체력은 여기 안 적는다 — 값은 `data/balance/stamina.json` 것이다(§2.8). */
  Object.freeze({
    id: 'siru8',
    room: 'banjiha',   // ★ 2026-10-07 — 이사 «전»에만(§questRoomOk). 원룸은 콩나물 자리가 한 칸이다
    ko: '여덟까지 늘린다',
    teaches: ['시루를 늘리면 하루가 는다'],
    why: '시루 하나가 하루 900원쯤을 만듭니다. 늘린 만큼 그대로 늘어납니다.',
    need: Object.freeze({ sirus: 8 }),
    todo: q => `콩나물 시루를 ${q.need.sirus}개까지 늘리세요`,
    /* ★ ②를 끝낸 뒤에 연다 — 다섯 바퀴를 돌려 봐야 「늘린다」가 무슨 뜻인지 안다 */
    after: 'siru5_cycle5',
    /* ★ 2026-09-06 ([plan] plan-after-setup-steps ⓒ①) — siru5 가 끝나면 crop_mix 와 «같은 날» 열렸다. 「한 번에 하나」:
       crop_mix(층 · 새것)가 먼저, 이 줄은 crop_mix 가 «열린 날을 거친 뒤»(다음 날부터). 값이 아니라 차례다.
       ⚠ 열린 날을 안 적는 판(옛 세이브 · 검사 판 · 걸음 모형)에서는 예전대로 같은 날 연다 — 문이 안 잠긴다. */
    opens: (s, ctx) => {
      if (!(ctx && ctx.doneIds.includes('siru5_cycle5'))) return false;
      const on = ctx.S && ctx.S.stamina && ctx.S.stamina.questsOpenedOn;
      if (!on || !Number.isFinite(on.crop_mix)) return true;
      return num(s.day) > on.crop_mix;
    },
    /* ★★ 2026-08-24 박사님 확정: **"놓인것만 센다."**
       예전에는 `cropPots` 를 그냥 셌다 — **가방에 쟁여 두기만 해도 줄이 닫혔다.**
       이 줄이 가르치는 것은 「늘리면 하루가 는다」인데, **가방에 있는 시루는 아무것도 안 낸다.**
       사 두기만 하고 배운 것이 되면 그건 가르친 것이 아니라 세어 준 것이다.
       ⚠ `placed` 는 스냅샷이 이미 낸다(`first_play.cropPotPlaced`) — 새 칸이 아니다.
       ⚠ 값은 한 톨도 안 건드렸다(여덟·열여섯 그대로). **세는 방식만** 바뀐다. */
    done:  (s, ctx) => arr(s.cropPots)
      .filter(p => p && p.kind === 'beansprout' && yes(p.placed)).length >= ctx.q.need.sirus
  }),

  /* ②-c ★★★ 2026-10-30 [plan] 총괄 D90 ④ · D91 — **남는 건 판다**(siru8 → 이 줄 → siru16 · 늘리기 → 팔기 → 더 늘리기).
     까닭(plan 답안 e8c818e2 §0-2): 반지하에서 들어온 돈의 98% 가 «남는 채소를 판 돈»이다 — 안 팔면 시루가 몇이든 지갑이 준다
       (비판 판: 시루 16 · 한 달 27kg 중 21kg 남음). 그래서 «판다»를 한 줄로 가르친다.
     ⚠ D90 ④(f4352942)에서는 이 줄이 siru16 을 «대신»했다 — 근거 «시루 5 와 16 의 이사 날이 같다(136)»가 자르기 문을 안 지킨 옛 하네스 값이었다.
       문을 지킨 판(growth 83b1e728 §3·§4): 할 일만 따라 시루 8 에서 멈춘 사람은 7/11 이 700일 안에 못 나가고(채소 판 돈 중앙 513만),
       시루 16 이면 5/5 · 중앙 120일(833만). ⇒ D91(총괄): siru16 을 되살리고 이 줄은 그 앞에 둔다. 체력 +1 은 siru16 하나(원래 값) · 이 줄은 체력 없음.
     ⚠ 칸(pantrySoldCount · [core] 곳간 팔기 횟수 — 잉여 넘김 포함 · 삽수·그루 판매는 안 셈)이 null(배선 전)이면 안 열린다 — 열고 영영 안 끝나는 것보다 낫다.
     ⚠ 곳간이 이레치 밥상 몫을 넘었나(pantryOverKeepGrams · [core])를 알면 넘은 날에 연다(«쌓이네»가 참). 모르면 siru8 끝으로만.
     ⚠ 수(이레 · 몫 g)를 여기 안 적는다 — 이레는 core 가 하네스 PANTRY_KEEP 과 맞춰 정한다(D90 ⑤ ⚖).
     ★★ 2026-10-31 [plan] 총괄 D93 ① 파는 말 한 규칙(plan-to-core-d93 §1) — «작물마다 이레치 밥상 몫(하루 한 몫 × 이레)은 남기고, 그 위로 쌓인 것은 판다.»
       옛 teaches · why «하루 밥상 몫은 먹고 · 하루치뿐»은 «오늘 몫 말고는 판다»로 읽혀 밥상 판 «남은 700g은 파는 편이 낫습니다»와 같은 병을 냈다
       (비판 둘째 판 M3 ① — 그 700g 은 다음 이틀 밥상이다). 참: 밥상에는 작물마다 하루 한 몫(first_play §cropMealPlan — 같은 작물 둘째 몫은 파는 값보다 낮아 안 먹음) ·
       이레 ≥ 같은 작물 다음 수확(무순 한 바퀴 7일 · 콩나물 5일) — 이레치를 남기면 다음 수확 전에 밥상이 안 빈다.
     ★ D93 m5 — 끝은 «줄이 열린 뒤에» 판 것만 친다(칸 pantryLastSoldDay · [core] · 열린 날은 stamina.questsOpenedOn — 끝 판정보다 먼저 적힌다 §questProgress).
       옛 끝(판 횟수 ≥ 1)은 줄이 열리기 전에 판 사람에게 «열리는 그 걸음»에 끝나, 끝 대사 «팔았다. 지갑이 늘었어.»가 아무것도 안 판 날
       (비판 둘째 판 Day 24 · 무순 거둔 날)에 떴다 — 그 판은 Day 18 · 22 에 팔았다. 칸이나 열린 날을 모르면 예전 그대로(판 횟수만). */
  Object.freeze({
    id: 'sell_surplus',
    room: 'banjiha',   // 이사 «전»에만 — 원룸은 콩나물 자리가 한 칸이다(siru16 과 같음)
    ko: '남는 건 판다',
    teaches: ['다음 수확까지 먹을 몫은 남기고, 그 위로 쌓이는 것은 판다', '반지하에서 돈이 들어오는 길은 채소다'],
    why: '밥상에는 작물마다 하루 한 몫이 오릅니다. 이레치 밥상 몫을 넘게 쌓인 채소는 팔아야 돈이 됩니다.',
    /* ★ D91 — 체력은 안 준다(총괄 · 체력 총량은 첫 플레이 뒤). 보상은 들어온 돈 그 자체 — 참: 곳간을 팔면 판 값이 지갑에 든다 */
    reward: '판 돈이 지갑에 듭니다',
    todo: () => '남는 채소를 상점에서 팔아 보세요',
    after: 'siru8',
    opens: (s, ctx) => !!(ctx && ctx.doneIds.includes('siru8')) && s.pantrySoldCount != null
                       && (!(Number.isFinite(s.pantryOverKeepGrams) && s.pantryOverKeepGrams <= 0) || wasOpened(ctx, 'sell_surplus')),
    done:  (s, ctx) => {
      if (!(s.pantrySoldCount != null && num(s.pantrySoldCount) >= 1)) return false;
      const on = ctx && ctx.S && ctx.S.stamina && ctx.S.stamina.questsOpenedOn;
      const openedOn = on && Number.isFinite(on.sell_surplus) ? on.sell_surplus : null;
      if (openedOn == null || !Number.isFinite(s.pantryLastSoldDay)) return true;   /* 모르면 예전 그대로 */
      return s.pantryLastSoldDay >= openedOn;
    }
  }),

  /* ②-d ★★★ 2026-10-30 [plan] 총괄 D91 — **열여섯까지 늘린다**(siru16 되살림 · 박사님 08-16 «그 개수 달성하도록 (체력도 1 주고)» 그대로 — 수 · 체력 +1).
     까닭(growth 83b1e728 §4): 자르기 문을 지킨 판에서 반지하 이사비는 채소 판 돈이 채운다 — 시루 수가 곧 이사 날이다(16 → 5/5 · 120일 · 8 → 7/11 못 감).
     ⚠ 글은 08-16 의 «본전»(«열여섯이 살림의 본전이다» · «여기서부터 하루가 마이너스에서 플러스로») · «줄지 않는다»를 되살리지 않는다 —
       본전은 «파나»에 걸려 있고(§sell_surplus), «줄지 않는다»는 일어난 날의 사건(walletWeekUp)이 말한다. why 는 총괄 D91 글.
     ⚠ 열쇠: sell_surplus 를 끝낸 뒤. 단 sell_surplus 칸(pantrySoldCount)이 아직 없는 판(core 배선 전)은 그 줄이 안 열리므로
       siru8 끝으로 연다 — 칸이 없다고 열여섯 길까지 막히면 D90 ④ 의 그 병이 도로 난다.
     ⚠ «놓인 것만 센다»(박사님 08-24)는 그대로. */
  Object.freeze({
    id: 'siru16',
    room: 'banjiha',   // ★ 2026-10-07 — 이사 «전»에만(§questRoomOk). 원룸은 콩나물 자리가 한 칸이다
    ko: '열여섯까지 늘린다',
    teaches: ['시루가 많을수록 채소 돈이 빨리 모인다'],
    why: '채소 판 돈이 이 방을 나가는 돈입니다. 시루가 많을수록 빨리 모입니다.',
    need: Object.freeze({ sirus: 16 }),
    todo: q => `콩나물 시루를 ${q.need.sirus}개까지 늘리세요`,
    after: 'sell_surplus',
    opens: (s, ctx) => !!(ctx && (ctx.doneIds.includes('sell_surplus')
                                  || (ctx.doneIds.includes('siru8') && s.pantrySoldCount == null))),
    done:  (s, ctx) => arr(s.cropPots)
      .filter(p => p && p.kind === 'beansprout' && yes(p.placed)).length >= ctx.q.need.sirus
  }),

  /* ③ ★ **자를 수 있게 된 순간**에 열린다 — 모주 잎이 둘이 된 날이다.
     한 장뿐일 때 자르면 그루에 잎이 안 남는다(`varieSecond` 가 말하는 그것).
     가르치는 것: **잎 1장이라야 물꽂이**(확정문 `plan-2026-08-17-cutting §2-②`).
     ⚠ 「잘랐다」가 아니라 **「뿌리를 냈다」**로 끝난다. 자르고 방치하면 죽는데,
       그건 배운 것이 아니라 시킨 것만 한 것이다. */
  Object.freeze({
    id: 'first_cut',
    /* ★ 2026-10-09 [plan] D48(총괄 · 값 0) — **이사 뒤엔 반지하 줄이 칩을 쥐지 않는다.** 표지가 없어 이사 «뒤»에 무늬 잎이 다 자라면
       (D25 · motherVarieMatured ≥ 2) 여기서 열려 원룸 사슬보다 앞서 칩을 쥐었다 — [core] 갈래 판 trace(사람 아홉 × 씨앗 셋 · 330일):
       안내대로 판 원룸 11~26일 · 자르지 않는 사람 원룸 내내(186일). 원룸에서 자르기는 원룸 줄(② 뿌리내리기 · ⑥ 다시 자르기)이 가르친다.
       후보 ㉠ 표지만(택함) · ㉡ 칩 차례에서 core 가 반지하 줄을 건너뜀(같은 뜻을 두 곳에) · ㉢ first_cut 을 원룸에서도 «끝»으로 침 */
    room: 'banjiha',
    ko: '물에 꽂아 본다',
    teaches: ['잎 1장까지 쪼개야 물꽂이', '자르는 것이 늘리는 길이다'],
    why: '잎이 한 장이라야 물에 꽂힙니다. 여러 장은 화분에만 심습니다.',
    /* ★ 2026-12-16 [plan] 총괄 채택(삽수 세 곳 ①) — 자른 삽수는 가방으로 간다(game.html §cutPlaceOpt at:null) · 가방에선 하루가 안 가
       뿌리를 안 낸다(D29). 예전 글은 자른 뒤에도 «잘라 물에 꽂으세요» 그대로라 «했다»고 여긴 사람이 말없이 멎었다.
       가방 삽수(칸 bagCuttings · questSnapshotNow) → 놓기 · 놓인 물꽂이가 뿌리내리는 중 → 기다림 · 그 밖 → 예전 글. 칸이 없으면(questTodo(q)) 예전 글 */
    todo: (q, s) => (s && num(s.bagCuttings) > 0) ? '가방의 삽수를 방에 놓으세요'
      : (s && arr(s.cuttings).some(c => c && c.method === 'water' && c.status === 'rooting')) ? '물꽂이 삽수가 뿌리내리길 기다리세요'
      : '잎 1장짜리 마디를 잘라 물에 꽂으세요',
    /* ★★ 2026-10-08 D25(총괄 · 박사님 규칙에 맞춤) — **자를 수 있는 날에 연다.**
       있던 열쇠 「모주 잎 ≥ 2」(Day 37)는 박사님 확정 규칙(2026-08-24 · propagation.cutBlockedReason —
       «삽수 버튼은 3번째 하프문 무늬잎이 나와 성숙잎이 됐을 때» = 무늬이면서 다 자란 잎 ≥ 2)보다 80일 남짓 일렀다.
       칩·대사·독촉이 «자르라»는데 [병에]는 「아직 이릅니다」로 잠긴 날이 이어졌다(자르는 봇 60일 0번 · growth ✂ 중앙 118일).
       후보: 가. 퀘스트·대사를 규칙에 맞춤 · 나. 일찍 열되 «기다림» 문구 · 다. 규칙을 바꿈(박사님 몫) ⇒ 고른 것 가(총괄 D25).
       ⚠ 자는 cutBlockedReason 과 «같은» 수(motherVarieMatured)다 — 두 벌로 재면 하루라도 어긋난다.
       ⚠ 칸이 아직 없으면(null · [core] 배선 전) 무늬 잎 수(motherVarieLeaves ≥ 2)로 어림한다 — 다 자랐는지는 모르지만
         「잎 두 장」보다 규칙에 훨씬 가깝다(셋째 잎이 «난» 날 · 다 자라기 전). 배선되면 그 칸이 이긴다.
       ⚠ 값 아님 — 여는 «때»다. 문안의 «기다림»은 dialogue.js §questLeafThree(D25) 가 말한다. */
    opens: s => (s.motherVarieMatured != null ? num(s.motherVarieMatured) : num(s.motherVarieLeaves)) >= 2,
    done:  s => arr(s.cuttings).some(c => c && c.method === 'water' && isRooted(c))
  }),

  /* ④ ★★★ **등을 산다** — 2026-08-16 박사님 확정으로 생긴 줄이다.
     ------------------------------------------------------------
     ★ 왜 퀘스트라야 하나. 재는 자를 고치고 이사 성공률을 다시 쟀더니(`bcd29d7`)
       **A 등 없이 38% · B 등 사고 60% · C 늦게 100%** 였다. A 로 못 나간 25판은 **전부 파산**이다.
       박사님 확정: *"지금 좋은 거 같어, **등은 지금 확정이잖아**. 퀘스트든 가이드든으로"*
       ⇒ **A 를 이길 수 있게 값을 고치지 않는다.** 등은 선택지가 아니라 **길**이고,
         못 사서 파산하는 것은 밸런스 사고가 아니라 **안 배운 결과**다.
     ⚠ 그런데 지금 등을 알려 주는 것은 `tutorial.js §LAMP_NUDGE_DAY` 하나뿐이고,
       그건 **가을 이레째에 한 번 지나가는 말**이다. 놓치면 영영 모른다.
       이 줄이 그 자리를 맡는다 — 살 때까지 「지금 할 일」에 남는다.
     ★ 보상이 체력이 아니다. **밝은 자리가 생기는 것**이 보상이다 —
       그리고 그 밝은 자리가 있어야 다음 줄(⑤ 밝은 데서 뿌리내리기)이 성립한다.
       ⇒ ⑤ 앞에 두는 까닭이 그것이다. 순서가 곧 배우는 순서다.
     ⚠ 「가을」·「등값」을 여기 적지 않는다 — 둘 다 `tutorial.js` 것이라
       여기 적으면 수가 두 벌이 되고 한쪽이 반드시 낡는다(§2.8).
     ⚠⚠ 2026-08-23 — **이 줄에 「25,000원」이라 적혀 있었다.** 「적지 마라」고 이르면서
       그 자리에 낡은 수를 적어 둔 셈이다(지금 첫 등은 120,000원). 수를 걷었다.
       ⇒ ★ 「적지 마라」는 말에도 수를 안 적어야 낡지 않는다. */
  Object.freeze({
    id: 'buy_lamp',
    /* ★ 2026-10-09 [plan] D48 — 같은 까닭으로 반지하 줄. 원룸에서 등은 «길»이 아니라 «속도»다(plan-oneroom-quests-v2 §0 · 「등 자리에 불을 켠다」 줄을 안 둔 까닭).
       그런데 등을 안 놓고 이사한 판(갈래 판 nolamp)은 이 줄이 원룸에서 213~221일 칩을 쥐어 원룸 사슬이 한 번도 칩에 안 섰다. */
    room: 'banjiha',
    /* ★ 2026-09-25 [plan] #3 — 첫 등은 공짜로 가방에 온다(game.html L.owned=1). 「사 온다」가 아니라 「들인다」.
       ⚠ id·열쇠·done·보상은 그대로다 — 이름과 할 일 글자만 바꿨다. */
    ko: '볕을 들인다',
    /* ★ 체력이 0 인 까닭이 곧 이 이름이다 — 보상은 **밝은 자리 그 자체**다 */
    reward: '밝은 자리가 생깁니다',
    teaches: ['등이 곧 밝은 자리다', '반지하는 등 없이 못 나간다'],
    why: '반지하에는 밝은 칸이 거의 없습니다. 등을 켜야 그 자리가 생깁니다.',
    todo: () => '식물등을 달아 밝은 자리를 만드세요',
    /* ⚠ 「살 수 있게 된 순간」에 연다 — `ts.lamp.unlocked` 가 정본이다(가을 진입).
       그 전에 열면 살 수 없는 것을 시키는 꼴이 된다. */
    opens: s => !!s.lampUnlocked,
    /* ★★ 2026-10-08 [plan] — **«달 때» 끝난다.** 첫 등은 가방에 «공짜로» 오므로(game.html L.owned=1) «가진 수»로 끝내면
       받는 그 순간 끝난다 — 중반 검토(0~60일): 「볕을 들인다」가 할 일에 «0번» 뜨고, 「달아라」를 시키는 줄이 없었다(검토 8번).
       후보: ㉠ 그대로(owned) · ㉡ 단 등(placed) · ㉢ 켠 등 ⇒ 고른 것 ㉡. 까닭: 할 일 글자(「식물등을 달아…」)·보상(「밝은 자리가 생깁니다」)이
       이미 «단» 것을 말한다 — 끝나는 자리를 말에 맞췄다. 켜기는 따로 세지 않는다(단 등은 켜진다 · game.html §doBuyLamp «세운 수»).
       ⚠ 칸이 아직 없으면(lampPlaced null — [core] 배선 전) 예전 그대로 owned 로 본다 — 사슬이 멎지 않게.
       ⚠ 값 아님 — 끝나는 «자리»다. 체력 보상 0 그대로. */
    done:  s => (s.lampPlaced == null ? num(s.lampOwned) : num(s.lampPlaced)) >= 1
  }),

  /* ⑤ ★★ **무늬가 난 뒤**에 열린다. 가르치는 것은 하나인데 이 게임의 뼈대다 —
     **빛이 등급을 정한다**(확정문 `plan-2026-08-17-varie-grade §3` · `-cutting §2-③`).
     ⚠ 보상이 체력이 아니다. **등급 자체가 보상**이다(산반 35만 → 풀문 115만).
       체력을 얹으면 진짜 보상이 가려진다.
     ⚠ 「밝음」이라는 이름은 `propagation.VARIE_LIGHT_BANDS` 소유다. 여기서 문턱을
       새로 짓지 않는다 — 삽수가 뿌리내린 날 그 자리의 밴드가 그대로 실린다. */
  Object.freeze({
    id: 'varie_bright',
    /* ★ 2026-10-09 [plan] — 반지하 줄이다(원룸엔 oneroom_root_bright 가 따로 있다). 표지가 없어 이사 뒤에도 열린 채 남아
       원룸에서 반지하 독촉을 했다([core] 6ebd882e 갈래 판 · 원룸 후반 13달). §questRoomOk — 안 끝내고 이사하면 «잠김»으로 남는다. */
    room: 'banjiha',
    /* ★★ 2026-11-01 총괄 D99 ⑤ · plan-to-core-d99 §4 — 어디서든 뿌리내리면 끝(비판 넷째 판: 창턱을 몬스테라가 차지해 밝은 빈자리가 없어 19일 멈춤).
         어두운 데서 냈으면 뒤 대사(cuttingVarieDark)가 «무늬가 잘 안 난다»를 가르친다 · 밝은 빈자리가 없는 동안 손가락은 식물등(§updateHint) */
    ko: '무늬 삽수 뿌리내리기',
    /* ★ 체력이 0 인 까닭이 곧 이 이름이다 — 보상은 **등급 자체**다(위 ⚠) */
    reward: '뿌리낸 자리 빛이 무늬 등급을 정합니다',
    teaches: ['빛이 무늬 등급을 정한다'],
    why: '뿌리는 어디서든 납니다. 어두운 자리는 산반이 흔하고, 밝은 자리는 하프문·풀문이 잘 납니다.',
    /* brightFree — 무늬 삽수가 놓일 수 있는 빈 칸 가운데 무늬 띠 bright 가 있나(game §varieBrightFreeNow) · null = 모름(첫 줄) · 등이 안 열린 판도 첫 줄 */
    /* ★ 2026-11-01 plan 65ab329e(D99 §4 덧) — 다 사고 다 단 판: 집게형이 있으면 «옮기세요» · 없으면 «그래도 뿌리는 납니다»(살 수 없는 것을 안 시킨다) */
    todo: (q, s) => {
      if (!(s && s.brightFree === false && yes(s.lampUnlocked))) return '무늬 삽수를 밝은 자리에서 뿌리내리세요';
      const bagLamp = num(s.lampOwned) > num(s.lampPlaced);
      if (bagLamp || s.lampsAllBought !== true) return num(s.lampPlaced) >= 1 ? '밝은 빈자리가 없습니다 — 식물등을 더 다세요' : '밝은 빈자리가 없습니다 — 식물등을 다세요';
      return num(s.clipLampPlaced) >= 1 ? '밝은 빈자리가 없습니다 — 집게형 식물등을 옮기세요' : '밝은 빈자리가 없어도 뿌리는 납니다';
    },
    /* ★ 2026-10-09 [plan] 재미 점검 — **자를 수 있는 날에 연다(first_cut 과 같은 자 · D25).** 무늬 잎이 하나만 나도 열려
       자르기 문(박사님 «지금 규칙 유지»)이 열리기 석 달 전부터 «뿌리내리세요»를 시켰다 — 할 수 없는 일([core]·총괄 봇 cut1008c Day 48~165).
       칸(motherVarieMatured)이 없으면 무늬 잎 수 ≥ 2 로 어림(first_cut 과 같음). */
    opens: s => (s.motherVarieMatured != null ? num(s.motherVarieMatured) : num(s.motherVarieLeaves)) >= 2,
    /* ★ D99 ⑤ — 띠가 정해졌다 = 뿌리냈다(어느 띠든) · 할 일 끝은 열린 뒤 사건만(rootedOnDay ≥ 연 날 · 모르면 센다) */
    done:  (s, ctx) => { const on = ctx && ctx.S && ctx.S.stamina && ctx.S.stamina.questsOpenedOn; const d0 = on && on.varie_bright;
                         return arr(s.cuttings).some(c => c && c.varieFromCut && c.varieLightBand != null
                                                      && !(Number.isInteger(d0) && Number.isInteger(c.rootedOnDay) && c.rootedOnDay < d0)); }
  }),

  /* ⑥ ★★★ **탈출의 둘째 축이다.** 이것을 안 가르치면 영영 모른다.
     ------------------------------------------------------------
     `tutorial.canMoveOut` 은 **돈 200만 × 무늬 삽수를 판 적**을 본다(escapecut 확정).
     그런데 실측으로, **둘 중 하나도 못 찬 판에서는 그 말이 한 번도 안 나온다** —
     `loop.js §③` 이 `state = c.varie ? 'money' : c.money ? 'varie' : null` 이라
     **둘 다 멀면 `null`(할 말이 없다)** 이기 때문이다. 아래 한 줄(`tutorialGoal`)만이
     그것을 말하는데, 그 줄은 **무엇을 하라만 말하고 어떻게는 안 말한다.**
     ⇒ 이 줄이 그 자리를 맡는다. 열리는 순간 몬이가 **길을 통째로** 한 번 말한다.
     ⚠ 보상은 체력이 아니다 — **이사가 열리는 것**이 보상이다. */
  Object.freeze({
    id: 'sell_varie',
    /* ★ 2026-10-09 [plan] — 반지하 줄이다(«이사비»를 위한 판매 · 원룸엔 oneroom_sell). 표지가 없어 이사 뒤에도 열린 채 남아
       원룸에서 「무늬를 팔아야 이사비가 모여」(nudgeSellPush)를 판당 스무 번 했다 — 이미 이사한 사람에게 거짓([core] 6ebd882e). */
    room: 'banjiha',
    ko: '무늬를 값으로 만든다',
    /* ★ 이것이 이 게임의 마지막 문이다. 체력을 얹으면 그 사실이 가려진다 */
    reward: '무늬 값이 지갑에 들어옵니다',
    /* ⚠⚠ 2026-08-24 — 여기 있던 말이 **옛 조건**이었다(박사님 확정으로 바뀐 뒤 안 따라왔다).
         있던 말: `teaches: ['탈출 = 돈 + 무늬 삽수를 판 적']`
                  `why: '… 이사비, 그리고 무늬 삽수를 판 적이 있는 것.'`
       ★ 지금 정본은 `tutorial.canMoveOut` 이고 그 줄은 이것이다 —
         `const varie = hasEverVarieLeaf(ts) || hasSoldVarieCutting(ts)`
       ⇒ ★★ **「낸 적 «또는» 판 적」이다.** 파는 것은 둘 중 «한 길»이지 유일한 길이 아니다.
     ⛔ 그렇다고 이 줄을 지우지 않는다 — `ko`·`reward` 는 **여전히 참**이다.
       ㉠ 파는 것도 문을 연다(`||` 의 오른쪽) ㉡ 그리고 **이 줄이 「팔아라」를 가르치는
         게임의 몇 안 되는 자리다.** 지우면 「팔기를 아무도 안 가르친다」가 더 나빠진다.
     ⚠ 「무늬 잎」 쪽은 `leaf_three` 가 이미 가르친다 — 여기서 그 말을 또 하지 않는다.
       여기서는 **「파는 것도 문을 연다」**만 말한다(§2.8 — 수도 말도 두 벌이면 한쪽이 낡는다). */
    /* ★★ 2026-10-10 [plan] 총괄 ⓐ — **무늬 삽수가 «둘 이상»일 때 연다 · «하나는 남기고 판다».**
       까닭: 이 줄과 그 열림 대사가 «무늬 삽수를 팔아 본 적 = 이 방의 마지막 문»이라 했는데 거짓이었다 — 이사 둘째 축은
         2026-08-24 부터 «무늬 잎을 낸 적 ∨ 판 적»(tutorial §canMoveOut)이고 프롤로그가 잎 2 무늬를 보장한다. 그 말을 믿은 사람이
         하나뿐인 무늬 삽수를 팔고 빈손으로 원룸에 가서 ③ 이 한참 늦었다([core] 판 · 들고 간 판 21일 vs 안 들고 간 판 2/10).
       ⇒ 파는 배움은 남긴다(값이 매겨져 봐야 값) — 다만 «둘이면 하나». 남은 하나는 원룸 밑천(D41 · sell_keep_one 과 같은 말).
       후보: ㉠ 그대로(거짓이 남음) · ㉡ 둘 이상일 때 열고 «하나는 남기고»(택함 · 총괄 ⓐ) · ㉢ 줄을 지움(파는 것을 아무도 안 가르침) */
    teaches: ['무늬 삽수는 값이 나간다', '하나는 남기고 판다'],
    why: '무늬 삽수가 둘이면 하나를 팔아 봅니다. 값이 매겨져 봐야 그게 값입니다. 남은 하나는 다음 방으로 들고 갑니다.',
    todo: () => '무늬 삽수가 둘이면 하나를 팔아 보세요',
    /* ⚠ «또는 이미 판 적» — 하나를 팔면 둘이 하나가 되어 앞 조건이 거짓이 된다. stepQuests 는 «열린» 줄만 끝을 보므로 그것이 없으면 판 순간 영영 안 끝난다(test_quest 가 잡음) */
    opens: s => arr(s.cuttings).filter(c => c && c.varieFromCut && c.status !== 'dead').length >= 2 || num(s.varieSaleCount) >= 1,
    done:  s => num(s.varieSaleCount) >= 1
  })
]);

/* ══ ★★★ 느린 줄 둘 — **빛이 쌓여야 끝나는 줄** (2026-08-17 · §긴 줄) ═══════════
   왜 여기로 왔는지는 맨 위 §긴 줄 에 다 적었다. 한 줄로 줄이면 이것이다:

     **이 둘은 「할 일」이 아니라 「기다림」이다.** 나머지 열다섯 줄은 전부 손짓으로 끝나는데
     (놓고·주고·거두고·주문하고·옮기고·자르고·팔고) 이 둘만은 **아무것도 안 해도 끝나고,
     아무리 해도 어두우면 안 끝난다.** 그런 줄이 「지금 할 일」 자리를 차지하면 화면이
     수십 일 동안 같은 말을 한다 — 박사님이 짚으신 것이 그 구간이다.

   ⇒ 그래서 **맨 뒤**에 둔다. `questView` 가 「지금 하나」를 **정의 순서에서 첫째**로 고르므로,
     맨 뒤에 있으면 **다른 줄이 하나라도 열려 있는 동안은 안 뽑힌다.**
     아무것도 안 열려 있을 때 비로소 「지금 할 일」이 되는데, 그때는 그것이 참말이다 —
     정말로 기다리는 것 말고 할 일이 없는 날이라서.

   ⚠ **여는 조건을 한 글자도 안 바꿨다.** `after` 도 `opens` 도 `done` 도 예전 그대로다.
     그래서 **안 열리는 일이 없다** — `monstera_home` 이 끝나면 `leaf_two` 가 열리고,
     `leaf_two` 가 끝나면 `leaf_three` 가 열린다. 줄을 안 설 뿐 사슬은 그대로다.
   ⚠ `stageOfQuest` 는 이 둘을 이제 `'main'` 으로 본다(사슬 목록에서 빠졌으므로).
     그것도 사실에 맞다 — 첫 플레이는 잎 2장보다 **먼저** 끝난다(§긴 줄 ①). */
/* ★ 2026-10-30 D90 ③ — 이 줄을 전에 연 적이 있나(_questOpen · 세이브에 실리는 questsOpenedOn). wait_varie 의 «처음 열 때만» 문에 쓴다 */
const wasOpened = (ctx, id) => {
  try {
    const S = ctx && ctx.S;
    return !!S && ((Array.isArray(S._questOpen) && S._questOpen.includes(id))
                   || !!(S.stamina && S.stamina.questsOpenedOn && S.stamina.questsOpenedOn[id] != null));
  } catch { return false; }
};
const SLOW_QUESTS = Object.freeze([

  /* ★★ **잎 두 장** — 박사님이 짚으신 그 구간의 앞끝이다.
     ★ 보상이 지어낸 말이 아니다: `first_cut` 이 **정확히 `motherLeaves >= 2`** 에서 열린다.
     ⚠ 잎 간격은 여기 안 적는다 — `30·40·50·70·100·150·200·300` 은 생장 엔진 것이다(§2.8). */
  Object.freeze({
    id: 'leaf_two',
    ko: '잎 두 장',
    speaks: true,
    /* ★ 2026-11-02 총괄 C4 · [plan] P1 §1-4 — «자를 수 있게»는 거짓(자르기 = 다 자란 무늬 잎 2장 · wait_varie) · 둘째 잎이 첫 무늬 자리(leaf_three «무늬가 날 자리가 늘어납니다»와 짝) */
    reward: '무늬가 날 자리가 생깁니다',
    teaches: ['잎은 유효 생장일로 난다'],
    why: '잎은 날짜가 아니라 빛이 쌓인 만큼 납니다. 어두운 자리에서는 날짜만 갑니다.',
    need: Object.freeze({ leaves: 2 }),
    todo: q => `잎이 ${q.need.leaves}장이 될 때까지 키우세요`,
    after: 'monstera_home',
    opens: (s, ctx) => !!(ctx && ctx.doneIds.includes('monstera_home')),
    done:  (s, ctx) => num(s.motherLeaves) >= ctx.q.need.leaves
  }),

  /* ★★★ **잎 세 장** — 박사님이 *"잎 3개 날 때까지"* 라고 하신 그 끝이다. */
  Object.freeze({
    id: 'leaf_three',
    ko: '잎 세 장',
    speaks: true,
    reward: '무늬가 날 자리가 늘어납니다',
    teaches: ['어두우면 날짜만 간다'],
    why: '잎이 늘수록 무늬가 날 자리도 늘어납니다. 무늬 잎이 이 방을 나가는 열쇠입니다.',
    need: Object.freeze({ leaves: 3 }),
    todo: q => `잎이 ${q.need.leaves}장이 될 때까지 키우세요`,
    after: 'leaf_two',
    opens: (s, ctx) => !!(ctx && ctx.doneIds.includes('leaf_two')),
    done:  (s, ctx) => num(s.motherLeaves) >= ctx.q.need.leaves
  })
]);

/* ★ 2026-10-30 [plan] — 느린 줄(SLOW_QUESTS)과 따로 둔다: «느린 줄»은 첫 플레이 둘레에 끝나는 잎 줄이고(probe_questchain C·D 가
   첫 플레이를 실제로 굴려 «다 열리고 다 끝나나»를 센다), 자르기까지는 76~130일 줄이라 그 걸음에 안 닿는다. 표 차례는 느린 줄 바로 뒤. */
const CUT_WAIT_QUESTS = Object.freeze([
  /* ★★ 2026-10-30 [plan] 총괄 D90 ③ — **자르기까지**(기다림이 «보이게»).
     까닭: leaf_three 가 끝나고 first_cut 이 열리기까지 할 일 칩이 비었다 — plan 하네스(guide · 씨앗 11 · e8c818e2 답안 §②)
       D77–129 53일 chip null. 사람은 «언제 자르나»를 볼 곳이 없었다(문 글 «아직 이릅니다 — 무늬 잎이 다 자라야…»에 수가 없다).
     ★ 자르기 문은 그대로다(무늬이면서 다 자란 잎 ≥ 2 · propagation.cutBlockedReason · 박사님 08-24). 이 줄은 «셈을 보여 주기»만 한다.
     ⚠ 끝 = first_cut 이 열리는 자(motherVarieMatured — quest.js §first_cut opens)와 «같은 수». 두 벌로 재면 하루라도 어긋난다.
     ⚠ 칸이 null(모른다 · 배선 전)이면 안 열린다. 이미 다 자란 판(옛 세이브 · first_cut 이 먼저 열린 판)은 건너뛴다(skips) —
       열리자마자 끝나며 «아직»을 말하는 거짓을 안 낸다.
     ⚠ 기다림 줄이다(사람 손으로 할 것이 없다) — nudge_wait §NUDGE_ALWAYS_WAIT 와 짝(독촉 안 함 · 칩은 «기다리는 중 — …»).
     후보: ㉠ 할 일 줄(택함 · 칩·할 일 창이 같은 셈) ㉡ 확대창 글만 ㉢ 몬이 잡담만 — 까닭: 빈 칩 53일을 채우는 것이 목적이라 칩에 서야 한다. */
  Object.freeze({
    id: 'wait_varie',
    room: 'banjiha',
    ko: '무늬 잎이 다 자란다',
    speaks: true,
    reward: '자를 수 있게 됩니다',
    teaches: ['무늬 잎이 다 자라야 자른다'],
    why: '무늬 잎이 다 자라야 하나를 잘라도 그루에 하나가 남습니다.',
    need: Object.freeze({ varieMatured: 2 }),
    /* ★ 2026-11-02 총괄 C4 · [plan] P1 §1-1 — 문 한 조각 «다 자란 무늬 잎 {need}장 · 지금 {n}/{need}»(propagation CUT_DOOR_KO 와 같은 글 · test_quest 가 견줌) */
    todo: (q, s) => `자르기 — ${cutDoorKoQ(num(s && s.motherVarieMatured), q.need.varieMatured)}`,
    /* ★ 기다림 글(칩 «기다리는 중 — …»)에도 셈을 싣는다(§questView waitWhatOf) */
    waitWhatOf: (q, s) => cutDoorKoQ(num(s && s.motherVarieMatured), q.need.varieMatured),
    after: 'leaf_three',
    /* ⚠ stepQuests 는 «여는 조건이 참인 줄»만 끝났는지 본다 — 그래서 «< 2»는 처음 열 때만 걸고, 한 번 연 줄은 계속 연 채로 본다
         (안 그러면 둘이 되는 날 여는 조건이 거짓이 되어 영영 안 끝난다 · test_quest ⑵ 에서 잡힘) */
    opens: (s, ctx) => !!(ctx && ctx.doneIds.includes('leaf_three')) && s.motherVarieMatured != null
                       && (num(s.motherVarieMatured) < ctx.q.need.varieMatured || wasOpened(ctx, 'wait_varie')),
    skips: s => s.motherVarieMatured != null && num(s.motherVarieMatured) >= 2,
    done:  (s, ctx) => s.motherVarieMatured != null && num(s.motherVarieMatured) >= ctx.q.need.varieMatured
  })
]);

/* ══ ★★★ 원룸 다섯 줄 (2026-10-07 · [plan] · 명세 docs/handoff/plan-oneroom-quests-v2.md) ══════════
   줄기 — story_arc §4-1 「받는 것에서 만드는 것으로」. 반지하에서 무늬를 «받았고», 원룸에서는 그 무늬를 «늘린다».
   ⚠ «빛으로 새 무늬를 만든다»가 «아니다» — [growth] 실측(probe_timetable_oneroom · real · 후보 D · 540일 · 20판):
     원룸에서 한 그루가 새로 내는 무늬 잎은 등1 에서도 «중앙값 0장». ⇒ 원룸의 무늬는 «삽수가 물려받는» 것이다.
   ⇒ 그래서 「짐을 푼다 → 무늬 삽수를 밝은 데서 뿌리내린다 → 흙에 자리 잡힌다 → 이 방의 무늬를 판다 → 집 자금」.
   ⚠ 08-23 명세(plan-oneroom-questline)의 다섯 줄(물꽂이·혹·두 그루·급전·밝은 데)은 그 뒤 반지하 사슬이
     자르기·뿌리·팔기를 다 가르치게 돼 «두 번 가르치는» 꼴이라 다시 짰다.
   ⚠ 칸이 null(모른다)이면 안 열리고 안 끝난다(§스냅샷 계약) — 배선 전에는 원룸 줄이 «조용히 안 뜬다».
   ⚠ 체력 보상이 없다(stamina.json quests 표에 없음) — 그래서 다섯 다 `reward` 를 갖는다.
   ⚠ 「그루째 판다」로 온 판(그루도 무늬 삽수도 없음)은 ③에서 막힌다 — 갈래 명세 §3 의 열린 물음이다. */
/* ★ 2026-10-09 [plan] D51 — 내 집 자금 «마디»(현금 ÷ 목표). 칩 글(§oneroom_home_fund todo)과 몬이 줄(dialogue §statusHome*)이 같은 문턱을 읽는다.
   near 0.85 는 예전 statusHomeNear 문턱 그대로다. 보상 없음 — 말만 바뀐다. */
export const HOME_MARKS = Object.freeze({ quarter: 0.25, half: 0.5, threeQuarter: 0.75, near: 0.85 });

const ONEROOM_QUESTS = Object.freeze([
  /* ⛔ 「등 자리에 불을 켠다」 줄은 «안 둔다»(2026-10-07 · 넣었다가 뺐다).
     까닭 — 원룸 창턱은 여름엔 이미 «밝음»이라([growth] 브리핑) 이사한 날 등이 «꼭» 필요하지 않다.
     억지로 켜게 하면 「겪지 않은 어려움은 못 가르친다」(§2.9 ㊾)에 걸리고, 원룸 잡담(chatOneroomLamp 「안 켜도 돼」)과도 어긋난다.
     원룸에서 등은 «길»이 아니라 «속도»다(plan-oneroom-first-scene ⓒ⑤ · story_arc §4-1). 겨울에 창턱이 모자라는 날
     등이 말할 자리는 사건·잡담이다 — 그 말은 ③ 의 why 에 한 줄로 둔다. 등 자리 둘(D6-가)은 그대로 쓰인다. */
  /* ★★ 2026-10-09 [plan] D41 차례 — 짐 풀기 → 뿌리내리기 → ③ 흙에 옮겨 키우기 → 다시 자르기 → 집 자금 · (곁줄) 팔기.
     배열 차례가 곧 «지금 할 일» 칩 차례다 — 원룸에서 칩이 먼저 «키워서 늘리기»를 가리키게. */
  Object.freeze({
    id: 'oneroom_unpack',
    room: 'oneroom',
    ko: '짐을 푼다',
    reward: '원룸이 내 방이 됩니다',
    teaches: ['원룸은 자리를 «만드는» 방이다', '가방 안은 아무 자리도 아니다'],
    why: '들고 온 것은 가방에서 아무 일도 안 합니다. 놓아야 빛을 받습니다.',
    /* ★ 2026-10-09 [plan] D43 — 들고 온 삽수가 가방에 있으면 할 일 머리를 «삽수부터»로(가방 삽수는 하루가 안 감 · D29). 칸 bagCuttings 는 [core] — 없으면 예전 글
       ★ 2026-10-31 [plan] 총괄 D92 ㉠ — 첫날 차례 «삽수 · 몬스테라 → 창턱», «가구 → 채소». 이사 순간 작물은 다 이삿짐(가방 · 안 자람)이고 창턱 넷은 비어 있다.
         몬스테라 화분 칸 bagPots 는 [core](가방에 든 화분 수 — bagPlants 의 pots 와 같은 자) — 모르면(null) 그 갈래를 건너뛴다.
         이삿짐 = cropPots 중 안 놓였고(placed 거짓) 돌던 것(growing) — 빈 용기는 안 센다. «가구 위»: 원룸 이름 자리는 창턱뿐이고 나머지는 가구 윗면(house 2e6a5723) */
    todo: (q, s) => (s && Number.isFinite(s.bagCuttings) && s.bagCuttings > 0) ? '들고 온 삽수부터 창가에 놓으세요'
      : (s && Number.isFinite(s.bagPots) && s.bagPots > 0) ? '몬스테라를 창가에 놓으세요'
      : arr(s && s.cropPots).some(p => p && !yes(p.placed) && yes(p.growing)) ? '들고 온 채소를 가구 위에 올리세요'
      : '가방의 식물을 원룸에 놓으세요',
    opens: s => yes(s.movedOut),
    /* bagPlants — 가방에 든 그루·삽수·시루 수(가구는 안 센다 · 원룸 첫 장면의 «끝»과 같은 말)
       ★★ 2026-10-31 비판 셋째 판 B2 ③(총괄 D97) — **이삿짐(시루 · 재배판)을 다 못 풀어도 영원히 묶이지 않는다.**
         ⛔ 재배판 넷을 놓을 자리가 없던 판에서 이 할 일이 Day 135~165 내내 그대로였고(«할 일이 며칠째 그대로야») 그 뒤 줄이 다 막혔다.
         ⇒ 그루 · 삽수 · 새 종(bagGrowers)을 다 놓았으면, 연 지 사흘(questsOpenedOn) 뒤엔 작물이 가방에 남아도 넘어간다
           (가방에 든 채소는 상태 줄 statusBagCrops 가 계속 말한다 · D92) · 칸을 모르면(null) 예전 그대로 */
    done:  (s, ctx) => yes(s.movedOut) && Number.isFinite(s.bagPlants) && (s.bagPlants === 0 || (Number.isFinite(s.bagGrowers) && s.bagGrowers === 0
             && Number.isInteger(s.day) && (() => { const on = ctx && ctx.S && ctx.S.stamina && ctx.S.stamina.questsOpenedOn; const d0 = on && on.oneroom_unpack;
                                                     return Number.isInteger(d0) && s.day - d0 >= 3; })()))
  }),
  Object.freeze({
    id: 'oneroom_root_bright',
    room: 'oneroom',
    /* ★★ 2026-10-08 [plan] 갈래 지도 — **밝기와 상관없이 «이사 뒤 무늬 삽수를 뿌리냄»으로 끝난다.**
       [core] 갈래 판(694724c6): 원룸에서 무늬 삽수가 «밝음» 띠를 받는 자리는 «등을 단 봄·여름 창턱»뿐 — 등 0 이면 어디에도 없고
       겨울은 등 둘이어도 없다(등1 sill:0 봄 7.5 · 여름 9.2 · 가을 6.9=중간). 옛 완료(«밝음으로 뿌리냄»)는 36판 중 15판을 수백 일 막았고,
       이 줄이 ③④⑤(집 자금 줄까지)의 앞이라 엔딩 목표 줄도 같이 막혔다.
       후보: ㉠ 이 줄을 사슬 밖 곁줄로 뺌 — ③ 대사(「이제는 기다리는 거야. 혹이 나면…」)가 안 자른 사람에게 먼저 나와 거짓 ·
             ㉡ 완료를 «어떤 밝기든»으로 · 밝음은 «값의 차이»로 가르침 · ㉢ 그대로 + 겨울 기다림(수백 일 막힘 그대로)  ⇒ 고른 것 ㉡.
       ⚠ «빛이 무늬 등급을 매긴다»는 그대로 가르친다 — why·대사(「밝은 데로 가」)·뿌리낸 날 밴드(값)로. 막는 문으로 가르치지 않는다.
       ⚠ 값 아님 — 끝나는 «자리»다. id 는 그대로(세이브·대사 지도가 안다) · 이름만 뜻에 맞췄다. */
    ko: '무늬를 잘라 뿌리내린다',
    reward: '값이 매겨지는 무늬가 생깁니다',
    teaches: ['빛이 무늬 등급을 매긴다', '무늬는 잘라도 물려받는다'],
    why: '무늬 마디를 잘라 뿌리내리면 삽수가 무늬를 물려받습니다. 밝은 데서 뿌리낼수록 좋은 등급이 납니다 — 원룸에서 가장 밝은 자리는 등을 단 창턱이고, 겨울에는 그마저 «중간»입니다.',
    todo: () => '무늬 마디를 잘라 뿌리내리세요',   /* 28자 상한(test_quest ⑷) — 밝기는 why 가 말한다 */
    after: 'oneroom_unpack',
    opens: (s, ctx) => yes(s.movedOut) && !!(ctx && ctx.doneIds.includes('oneroom_unpack')),
    /* ★★ 2026-10-09 [plan] D41 뒤 — **살아 있는 무늬 삽수가 뿌리를 냈으면(언제든 · 반지하에서 들고 온 것 포함) 끝난다.**
       있던 조건 «이사 뒤에 뿌리낸 것만»은 «들고 와서 열리자마자 끝나면 아무것도 안 가르친다»였는데, [core] 갈래 판(259ff3cc 뒤)에서
       안내대로 판 9/10 이 여기서 막혔다 — 원룸 모주는 새 무늬를 거의 안 내고(한 달 0.01장), 들고 온 무늬 삽수는 이 조건에 안 걸렸다.
       ⇒ 들고 왔으면 이 단계는 «이미 한 것»이다. «원룸에서 새로 자르기»는 이제 ⑥ oneroom_recut(키운 그루에서 다시 자른다)이 가르친다.
       후보: ㉠ 그대로(9/10 막힘) · ㉡ 들고 온 것도 침(택함) · ㉢ 이 줄을 빼고 ③ 부터 */
    done:  s => yes(s.movedOut) &&
                arr(s.cuttings).some(c => c && c.varieFromCut && c.varieLightBand != null && c.status !== 'dead')
  }),
  Object.freeze({
    id: 'oneroom_settle_cutting',
    room: 'oneroom',
    ko: '한 그루가 둘이 된다',
    reward: '자를 수 있는 그루가 하나 더 생깁니다',
    teaches: ['늘리는 길은 자르기다', '혹이 나면 흙으로 — 자리를 잡으면 그루다'],
    why: '뿌리낸 무늬 삽수에 혹이 나면 흙에 옮겨 심습니다. 자리를 잡으면 그 그루에서 또 자를 수 있습니다.',
    /* ★ 2026-10-09 [plan] D41 — 뿌리낸 무늬 삽수를 다 판 사람에겐 «하나는 키우라»가 할 일이다(옮길 것이 없으니) */
    todo: (q, s) => arr(s && s.cuttings).some(c => c && c.varieFromCut && (c.status === 'rooted' || c.status === 'node'))
      ? '무늬 삽수에 혹이 나면 흙에 옮겨 심으세요' : '무늬 삽수 하나는 팔지 말고 키우세요',
    after: 'oneroom_root_bright',
    opens: (s, ctx) => yes(s.movedOut) && !!(ctx && ctx.doneIds.includes('oneroom_root_bright')),
    /* ★★ 2026-10-10 [plan] — **들고 온 무늬 삽수를 흙에 옮겨도 끝난다**(언제 뿌리냈든 · D41 ② 와 같은 결).
       있던 조건 «이사 뒤에 뿌리낸 것만»은 D41 의 줄기(«들고 온 것 하나는 팔지 말고 키우자» · 할 일 «혹이 나면 흙에 옮겨 심으세요»)와
       어긋났다 — 시키는 대로 들고 온 삽수를 흙에 옮겨도 이 줄이 안 끝났다(숨은 막다른 길 · 갈래 판 37판: ③ 끝 7판 — 다시 자른 사람뿐).
       후보: ㉠ 그대로 · ㉡ 언제 뿌리냈든 흙에 자리 잡으면(택함) · ㉢ «이사 뒤 흙에 옮긴 것만»(칸 establishedOnDay 가 없다 — core 칸이 필요) */
    done:  s => yes(s.movedOut) &&
                arr(s.cuttings).some(c => c && c.varieFromCut && c.status === 'established')
  }),
  /* ★★ 2026-10-09 [plan] D41(총괄 · 값 0) — **원룸의 안내 줄기는 «키워서 늘리기»다.** 흙에 자리 잡은 삽수(③)도 그루다 —
     그 그루에서 무늬 마디를 다시 잘라(삽수 [병에]·[흙에] · core 4e70d1e9) 뿌리내리면 무늬 그루가 하나씩 는다. «내 화분대가 커지는 맛».
     완료 = 삽수에서 자른 삽수(gen ≥ 2)가 하나라도 있음. ⚠ 칸 cuttings[].gen 은 [core] 스냅샷 — 없으면 이 줄은 «안 열린다»(칩을 붙잡지 않게). */
  Object.freeze({
    id: 'oneroom_recut',
    room: 'oneroom',
    ko: '키운 그루에서 다시 자른다',
    reward: '무늬 그루가 하나 더 늡니다',
    teaches: ['키운 그루가 늘수록 무늬가 는다', '팔지 않고 키운 것이 밭이 된다'],
    why: '흙에 자리 잡은 삽수도 그루입니다. 그 그루에서 무늬 마디를 잘라 다시 뿌리내리면 무늬 그루가 하나씩 늘어납니다.',
    todo: () => '키운 삽수에서 무늬 마디를 잘라 보세요',
    after: 'oneroom_settle_cutting',
    opens: (s, ctx) => yes(s.movedOut) && !!(ctx && ctx.doneIds.includes('oneroom_settle_cutting')) &&
                       arr(s.cuttings).some(c => c && Number.isFinite(c.gen)),
    done:  s => yes(s.movedOut) && arr(s.cuttings).some(c => c && Number.isFinite(c.gen) && c.gen >= 2)
  }),
  /* ★★ 2026-11-01 총괄 D100 ③ · [plan] plan-to-core-d100 §4-2 — **씨앗부터 다시 키운다.** 원룸에 무늬 원천 0 · 몬스테라 화분 0 으로 온 판(모그루를 팔고 이사)의
       «실제로 할 수 있는 길» — 몬스테라 씨앗을 빈 화분에 심는다(state.plantMonsteraSeed · [식물] 판 빈 화분 줄 · 방 🌱 말풍선).
       ⛔ 비판 다섯째 판: 원룸 할 일이 «무늬를 잘라 뿌리내린다»에 Day 96~110 고정 — 자를 그루도 삽수도 없었다.
       ★ 여는 조건이 «화분 0»이라 심는 순간 거짓이 된다 → 한 번 열린 줄(열린 날이 적힘)은 계속 열린 셈으로 두어 «끝»을 같은 걸음에 본다(sell_varie 와 같은 꼴).
       ⚠ 칸(monsteraPots 등)이 없으면(null) 안 열린다 — 안전 폴백. 글은 plan(§4-2 todo 다섯 갈래 · ≤ 28자) */
  Object.freeze({
    id: 'oneroom_seed_restart',
    room: 'oneroom',
    ko: '씨앗부터 다시 키운다',
    reward: '새 몬스테라 그루가 생깁니다',
    teaches: ['씨앗 그루도 아주 가끔 무늬를 낸다'],
    why: '몬스테라 씨앗을 빈 화분에 심으면 새 그루가 됩니다. 무늬는 아주 가끔 나고, 다 자란 무늬 잎이 둘이 되면 다시 자를 수 있습니다.',
    speaks: false,
    todo: (q, s) => {
      const seeds = num(s && s.monsteraSeeds), bagPots = num(s && s.emptyPotItems), placed = num(s && s.emptyPotsPlaced);
      if (placed > 0 && seeds > 0) return '빈 화분의 🌱 을 눌러 씨앗을 심으세요';
      if (bagPots > 0) return '빈 화분을 방에 놓으세요';
      /* ★ 2026-11-01 [plan] — 놓은 빈 화분 · 씨앗 0 · 주문해 오는 중이면 «사세요»는 거짓(두 번 사게 함) · 배너(game.html §emptyPotSubKo)와 같은 말 */
      if (seeds === 0 && placed > 0 && num(s && s.monsteraSeedsComing) > 0) return '몬스테라 씨앗이 오면 🌱 을 눌러 심으세요';
      /* ★ 11-03 7C9(총괄 가름 · 비판 7판 MINOR #13) — 빈 화분이 오는 중이면 «화분을 사세요»는 거짓(두 번 사게 함) · 씨앗이 있거나 오는 중이면 기다림 · 씨앗도 없으면 씨앗만 사라 */
      const potsComing = num(s && s.emptyPotsComing);
      if (placed === 0 && bagPots === 0 && potsComing > 0) {
        if (seeds > 0 || num(s && s.monsteraSeedsComing) > 0) { const d = num(s && s.emptyPotsComingDays); return d > 0 ? `화분이 오는 중 — ${d}일 뒤` : '화분이 오는 중'; }
        return '상점에서 몬스테라 씨앗을 사세요';
      }
      if (seeds === 0 && placed === 0) return '상점에서 몬스테라 씨앗과 화분을 사세요';
      if (seeds === 0) return '상점에서 몬스테라 씨앗을 사세요';
      return '상점에서 화분을 사세요';
    },
    opens: (s, ctx) => yes(s.movedOut) && (
      (Number.isFinite(s.varieSourceN) && s.varieSourceN === 0 && Number.isFinite(s.monsteraPots) && s.monsteraPots === 0) ||
      !!(ctx && ctx.S && ctx.S.stamina && ctx.S.stamina.questsOpenedOn && ctx.S.stamina.questsOpenedOn.oneroom_seed_restart != null)),
    done:  s => yes(s.movedOut) && Number.isFinite(s.monsteraPots) && s.monsteraPots >= 1
  }),
  Object.freeze({
    id: 'oneroom_home_fund',
    room: 'oneroom',
    ko: '내 집 자금을 모은다',
    reward: '내 집으로 갑니다',
    teaches: ['무늬를 늘려 팔면 집이 된다'],
    /* ★ 2026-11-02 총괄 · [plan] 507ba40d P2 — 무늬 원천 0 으로 간 판(s.varieSourceN === 0)은 그 판에서 하는 돈 길(남는 채소 · 씨앗에서 키운 그루 내놓기) · 모르면(null) · 원천이 남은 판은 지금 글 */
    why: (q, s) => (s && s.varieSourceN === 0)
      ? '남는 채소를 팔고, 씨앗에서 키운 그루를 내놓아 팔면 그 돈이 내 집 자금이 됩니다.'
      : '무늬 삽수와 그루를 내놓아 팔면 그 돈이 내 집 자금이 됩니다.',
    /* ★ 수는 박지 않는다 — 목표 금액은 ending.js ENDING_RULES.targetWon(정본 · 아직 null · D9 로 잰다) */
    /* ★★ 2026-10-09 [plan] D51(총괄 · 값 0) — 칩 글이 «날마다» 바뀐다: 남은 돈 · 목표를 한 줄에. ¼·½·¾·거의 네 마디는 말머리만 바뀐다(보상 없음).
       까닭: D50 뒤 원룸 칩의 3분의 2를 이 줄이 쥐었고 글은 «내 집 자금 5,000,000원을 모으세요» 한 줄로 몇 달 그대로였다.
       ⚠ 칩은 28자 안(§test_quest TODO_MAX) — 그래서 만 원 단위(올림 · 덜 남은 척을 안 한다). 원 단위 줄은 할 일 탭 머리(game.html §homeGoalHtml)가 그대로 낸다.
       마디 문턱은 HOME_MARKS 하나(dialogue §statusHome* 가 같은 것을 읽는다). 현금을 모르면 예전 글. */
    todo: (q, s) => {
      const T = (s && Number.isFinite(s.targetWon) && s.targetWon > 0) ? s.targetWon : null;
      if (!T) return '내 집 자금을 모으세요';
      if (!Number.isFinite(s.cashWon)) return `내 집 자금 ${T.toLocaleString('ko-KR')}원을 모으세요`;
      const man = w => `${Math.ceil(Math.max(0, w) / 10000).toLocaleString('ko-KR')}만`;
      const f = s.cashWon / T;
      const head = f >= HOME_MARKS.near ? '거의 왔어요 — ' : f >= HOME_MARKS.threeQuarter ? '¾ 왔어요 — '
                 : f >= HOME_MARKS.half ? '반 왔어요 — ' : f >= HOME_MARKS.quarter ? '¼ 왔어요 — ' : '내 집까지 ';
      return `${head}앞으로 ${man(T - s.cashWon)} · 목표 ${man(T)}`;
    },
    /* ★ 2026-10-09 [plan] D41 — 팔기(곁줄)에 묶지 않는다. «뿌리내리기»(②) 뒤면 연다 — 엔딩 목표는 늘 보여야 한다 */
    after: 'oneroom_root_bright',
    /* ★ 목표 금액이 «없으면»(null) 안 연다 — 엔딩 화면이 숨는 것과 같은 말이다(D9) */
    opens: (s, ctx) => yes(s.movedOut) && Number.isFinite(s.targetWon) && s.targetWon > 0 &&
                       !!(ctx && ctx.doneIds.includes('oneroom_root_bright')),
    done:  s => yes(s.movedOut) && Number.isFinite(s.targetWon) && s.targetWon > 0 &&
                Number.isFinite(s.cashWon) && s.cashWon >= s.targetWon
  }),
  /* ★ 2026-10-09 [plan] D41 — 팔기는 «곁줄»(배열 맨 뒤). 원룸 안내의 줄기는 ③ 키우기 → 다시 자르기이고, 판매는 그 곁에서 언제든 한다.
     ⚠ 열림은 그대로 ② 뒤(바로 파는 사람의 사슬이 막히지 않게 · 10-09 오전 결정) — 차례(칩)만 뒤로 갔다. */
  Object.freeze({
    id: 'oneroom_sell',
    room: 'oneroom',
    ko: '이 방의 무늬를 판다',
    reward: '무늬 값이 통장에 들어옵니다',
    teaches: ['밝게 뿌리낸 무늬가 더 비싸다', '늘린 것을 팔아야 돈이 된다'],
    /* ★ 2026-11-01 plan-to-core-d99 §1-1 — 한 규칙(남길 건 남기고 늘어난 것부터 판다) · 뿌리낸 무늬 삽수 수로 가른다 */
    why: '뿌리낸 무늬 삽수는 하나 남겨 키우고, 늘어난 것을 내놓아 팝니다. 밝은 데서 뿌리낸 것일수록 비싼 무늬가 잘 납니다.',
    todo: (q, s) => arr(s && s.cuttings).filter(c => c && c.varieFromCut && (c.status === 'rooted' || c.status === 'node' || c.status === 'established')).length >= 2
      ? '뿌리낸 무늬 삽수 하나는 남기고 파세요'
      : '뿌리낸 무늬 삽수가 둘이 되면 하나를 파세요',
    /* ★★ 2026-10-09 [plan] — ② 뒤에 바로 선다(③ 흙에 옮기기는 곁줄). 뿌리낸 삽수를 «바로 파는» 사람은 ③ 을 영영 안 끝내고,
       예전엔 ③ 이 이 줄과 ⑤ 집 자금 줄을 막아 엔딩 목표 퀘스트가 안 열렸다([core] 갈래 판 «안내대로» — ③ 이 판당 264일 열림).
       후보: ㉠ ③ 을 기다림으로만 둠(사슬은 그대로 막힘) · ㉡ ④ 를 ② 뒤로(택함) · ㉢ ③ 완료를 «판 것도 침»(뜻이 바뀜). */
    after: 'oneroom_root_bright',
    opens: (s, ctx) => yes(s.movedOut) && !!(ctx && ctx.doneIds.includes('oneroom_root_bright')),
    /* varieSalesSinceMove — 이사 «뒤»에 판 무늬 삽수·그루 수(ts.varieSale.count − 이사 날의 값) */
    done:  s => yes(s.movedOut) && Number.isFinite(s.varieSalesSinceMove) && s.varieSalesSinceMove >= 1
  })
]);

/* ══ ★★ 2026-10-10 [plan] D59(총괄) — 진로 «식물 가게» 사슬 (명세 docs/handoff/plan-shop-spec-20261010.md §5) ══════
   짐 풀기(투룸) → 첫 납품 → 단골 셋 → 간판(단골 열) → 동네 식물 가게(단골 서른). 보상은 돈이 아니다(이정표 · 간판 = 외관).
   칩 글(D51 결 · 날마다 바뀜): 열린 주문이 있으면 «주문 n건 · 가장 급한 것 d일 남음», 없으면 «단골 r명 — {다음 이정표}까지 k명».
   ⚠ 칸이 null 이면(배선 전) 안 열린다. 새 종 곁줄보다 «앞»이다 — 산 집에선 가게가 줄기다. */
const shopChipTodo = (s, goal, label) => {
  if (s && Number.isFinite(s.shopOpenOrders) && s.shopOpenOrders > 0 && Number.isFinite(s.shopDueSoonest))
    return `주문 ${s.shopOpenOrders}건 · 가장 급한 것 ${Math.max(0, s.shopDueSoonest)}일 남음`;
  const r = (s && Number.isFinite(s.shopRegulars)) ? s.shopRegulars : 0;
  return `단골 ${r}명 — ${label}까지 ${Math.max(0, goal - r)}명`;
};
/* ★ 2026-10-24 [plan] D72 D 나머지(명세 plan-career-endings-spec §2 · §5 · §11 · 총괄 D75) — **옮겨 들어간 판**: 지금 진로가 아닌 진로에 끝맺음 날이 있다
   (바꾸기는 지금 진로의 끝맺음 뒤에만 — 첫 진로 판에선 늘 거짓). 그 판에선 짐 풀기 줄(home_unpack · care_unpack · breed_unpack)을 건너뛰고
   둘째 줄이 바로 열린다 — 이사가 없어 «짐 풀기»가 할 일이 아니고, 가방이 비어 있으면 그 자리에서 끝나며 «…네 가게야» 같은 첫 진로 말이 다시 난다.
   ⚠ jobsEnded 가 null(배선 전 · 옛 세이브)이면 거짓 — 예전 그대로. */
const switchedIn = s => !!s && typeof s.job === 'string' && !!s.jobsEnded && typeof s.jobsEnded === 'object' &&
  Object.entries(s.jobsEnded).some(([k, v]) => k !== s.job && Number.isFinite(v));
const isShop = s => !!s && s.movedHome === true && s.job === 'shop';
/* ★★ 2026-10-31 총괄 D94 ㉠ — **투룸 짐 풀기는 그루 · 삽수 · 새 종만 센다**(bagGrowers · [core]).
     ⛔ D92 뒤로 투룸 이사도 작물을 이삿짐으로 가방에 넣어(oneroom §clearPlacements), bagPlants(시루 · 재배판까지)로 끝을 걸면
       진로 첫 할 일이 시루 · 재배판 스무 개 남짓을 하나씩 놓을 때까지 안 끝났다(fe78bb38 진로 걸음).
     ⇒ 작물은 가방 «이삿짐» 칸 · 상태 줄(dialogue statusBagCrops)이 말한다. 칸을 모르면(null · 옛 판) 예전 bagPlants 그대로.
     ⚠ 원룸 oneroom_unpack 은 그대로 bagPlants(plan 채소 갈래) */
const trUnpacked = s => Number.isFinite(s.bagGrowers) ? s.bagGrowers === 0 : (Number.isFinite(s.bagPlants) && s.bagPlants === 0);
/* ★ 2026-10-24 [plan] 총괄 D85 ③(house signOf · 끝맺음 명세 §2-3) — **간판 한 자리**: 가게 입간판(단골 10)과 돌봄 칠판 간판(살린 10)은 한 모형·한 자리라
   먼저 선 진로의 간판이 남고, 뒤에 10 에 닿은 진로의 보상은 글 배너다. 그 판에서 «간판을 단다 · 가게 간판이 섭니다»는 거짓 —
   간판 줄은 `kept`(ko · reward · why)로 바꿔 말하고 사건에 kept 를 싣는다(dialogue QUEST_*_KEPT_SCRIPT). signBy 가 null 이면 예전 그대로. */
const signKept = (s, job) => !!s && typeof s.signBy === 'string' && s.signBy !== job;
const SHOP_QUESTS = Object.freeze([
  Object.freeze({
    id: 'home_unpack',
    room: 'tworoom',
    ko: '새 집에 짐을 푼다',
    reward: '투룸이 내 가게가 됩니다',
    teaches: ['내 집도 자리부터'],
    why: '들고 온 것은 가방에서 아무 일도 안 합니다. 새 집 창가부터 자리를 정해 놓으세요.',
    todo: (q, s) => (s && Number.isFinite(s.bagCuttings) && s.bagCuttings > 0)
      ? '들고 온 삽수부터 창가에 놓으세요' : '가방의 식물을 새 집에 놓으세요',
    opens: s => isShop(s) && !switchedIn(s),
    skips: s => isShop(s) && switchedIn(s),      /* ★ D 나머지 — 옮겨 들어간 판은 건너뜀(§switchedIn) */
    done:  s => isShop(s) && trUnpacked(s)
  }),
  Object.freeze({
    id: 'shop_first_order',
    room: 'tworoom',
    ko: '첫 주문을 맞춘다',
    reward: '손님이 단골이 됩니다',
    teaches: ['주문은 기한 안에 맞춘다'],
    why: '주문판에 손님이 원하는 것이 붙습니다. 기한 안에 맞춰 납품하면 시세보다 더 받습니다.',
    todo: (q, s) => (s && Number.isFinite(s.shopOpenOrders) && s.shopOpenOrders > 0)
      ? '주문판의 주문 하나를 맞춰 납품하세요' : '주문판에 주문이 붙기를 기다리세요',
    after: 'home_unpack',
    opens: (s, ctx) => isShop(s) && !!(ctx && (ctx.doneIds.includes('home_unpack') || switchedIn(s))),
    done:  s => isShop(s) && Number.isFinite(s.shopDone) && s.shopDone >= 1
  }),
  Object.freeze({
    id: 'shop_regulars3',
    room: 'tworoom',
    ko: '단골 셋',
    reward: '가게다운 가게가 됩니다',
    teaches: ['맞춘 손님이 단골이 된다'],
    why: '주문을 맞춘 손님은 단골이 됩니다. 단골이 늘면 가게가 자리를 잡습니다.',
    need: Object.freeze({ regulars: 3 }),
    todo: (q, s) => shopChipTodo(s, q.need.regulars, '셋'),
    after: 'shop_first_order',
    opens: (s, ctx) => isShop(s) && !!(ctx && ctx.doneIds.includes('shop_first_order')),
    done:  (s, ctx) => isShop(s) && Number.isFinite(s.shopRegulars) && s.shopRegulars >= ctx.q.need.regulars
  }),
  Object.freeze({
    id: 'shop_sign',
    room: 'tworoom',
    ko: '간판을 단다',
    reward: '가게 간판이 섭니다',
    teaches: ['단골이 가게를 만든다'],
    why: '단골이 열이면 동네가 이 가게를 압니다. 간판을 답니다.',
    /* ★ D85 ③ — 돌봄 간판이 이미 서 있는 판(§signKept). reward = data/balance/career_switch.json sign.shop.log(test_dialogue_coverage) */
    kept: Object.freeze({ ko: '간판이 가게 몫도 한다', reward: '진열대 옆 간판이 이제 가게 간판 몫도 합니다',
                          why: '단골이 열이면 동네가 이 가게를 압니다. 간판은 이미 서 있으니 그 간판이 가게 몫도 합니다.' }),
    keptWhen: s => signKept(s, 'shop'),
    need: Object.freeze({ regulars: 10 }),
    todo: (q, s) => shopChipTodo(s, q.need.regulars, signKept(s, 'shop') ? '열' : '간판'),
    after: 'shop_regulars3',
    opens: (s, ctx) => isShop(s) && !!(ctx && ctx.doneIds.includes('shop_regulars3')),
    done:  (s, ctx) => isShop(s) && Number.isFinite(s.shopRegulars) && s.shopRegulars >= ctx.q.need.regulars
  }),
  Object.freeze({
    id: 'shop_town',
    room: 'tworoom',
    ko: '동네 식물 가게',
    reward: '동네 식물 가게라고 불립니다',
    teaches: ['오래 맞추면 이름이 된다'],
    why: '단골이 서른이면 동네에서 식물 하면 이 가게를 떠올립니다.',
    need: Object.freeze({ regulars: 30 }),
    todo: (q, s) => shopChipTodo(s, q.need.regulars, '서른'),
    after: 'shop_sign',
    opens: (s, ctx) => isShop(s) && !!(ctx && ctx.doneIds.includes('shop_sign')),
    done:  (s, ctx) => isShop(s) && Number.isFinite(s.shopRegulars) && s.shopRegulars >= ctx.q.need.regulars
  })
]);

/* ══ ★★ 2026-10-23 [plan] D72 B 판 «식물 돌봄» 사슬 (명세 docs/handoff/plan-care-career-spec-20261023.md §5 · 총괄 D73) ══
   짐 풀기 → 첫 돌봄(살린 1) → 여러 고장(갈래 3) → 칠판 간판(살린 10 · 가게 간판 모형 — 글자 없는 바닥 칠판 · house 0ddf6061) → 동네 식물 의사(살린 30) · 느린 곁줄 «고장 여덟 다 고쳐 봄»(갈래 8).
   ★ 짐 풀기는 가게 home_unpack 을 안 건드리고 따로 둔다 — 그 줄의 보상 글·끝 대사(«…네 가게야»)가 가게 말이라서(plan 판단).
   칩 글(D51 결): 돌려줄 화분이 있으면 «돌려줄 화분 k» · 맡은 화분이 있으면 «맡은 화분 n · 가장 급한 것 d일 남음» · 없으면 «살린 화분 r — {다음}까지 k».
   ⚠ 칸이 null 이면(배선 전) 안 열린다. 진로는 한 판에 하나(D73) — job === 'care' 일 때만. */
const isCare = s => !!s && s.movedHome === true && s.job === 'care';
const careChipTodo = (s, goal, label, field) => {
  if (s && Number.isFinite(s.careReady) && s.careReady > 0) return `돌려줄 화분 ${s.careReady}`;
  if (s && Number.isFinite(s.careOpen) && s.careOpen > 0 && Number.isFinite(s.careDueSoonest))
    return `맡은 화분 ${s.careOpen} · 가장 급한 것 ${Math.max(0, s.careDueSoonest)}일 남음`;
  const r = (s && Number.isFinite(s[field])) ? s[field] : 0;
  return field === 'careKinds' ? `고쳐 본 고장 ${r} — ${label}까지 ${Math.max(0, goal - r)}` : `살린 화분 ${r} — ${label}까지 ${Math.max(0, goal - r)}`;
};
const CARE_QUESTS = Object.freeze([
  Object.freeze({
    id: 'care_unpack',
    room: 'tworoom',
    ko: '짐을 풀고 자리를 잡는다',
    reward: '투룸이 돌봄 자리가 됩니다',
    /* ★ 11-03 plan §13 ㉠ — 첫 맡김은 §openCare 가 그 손에서 이미 가방에 넣는다 · 맡김 기한은 가방에 있어도 간다(job_care §careRequestsStep) */
    teaches: ['손님 화분도 자리부터'],
    why: '들고 온 것은 가방에서 아무 일도 안 합니다. 첫 손님 화분도 벌써 가방에 있고, 가방에 있어도 맡김 기한은 갑니다 — 다 같이 자리를 잡습니다.',
    todo: (q, s) => (s && Number.isFinite(s.bagCuttings) && s.bagCuttings > 0)
      ? '들고 온 삽수부터 창가에 놓으세요' : '가방의 식물을 새 집에 놓으세요',
    opens: s => isCare(s) && !switchedIn(s),
    skips: s => isCare(s) && switchedIn(s),      /* ★ D 나머지 — 옮겨 들어간 판은 건너뜀(§switchedIn) */
    done:  s => isCare(s) && trUnpacked(s)
  }),
  Object.freeze({
    id: 'care_first',
    room: 'tworoom',
    ko: '첫 화분을 살린다',
    reward: '손님이 화분을 받아 갑니다',
    teaches: ['어디가 아픈지는 어디 있었는지에 있다'],
    why: '맡김판에 아픈 화분이 옵니다. 손님 말에 실마리가 있습니다. 알맞은 자리에 두거나 손을 쓰면 낫습니다.',
    todo: (q, s) => (s && Number.isFinite(s.careReady) && s.careReady > 0) ? '나은 화분을 돌려주세요'
      : (s && Number.isFinite(s.careOpen) && s.careOpen > 0) ? '맡은 화분이 어디가 아픈지 보세요' : '맡김판에 화분이 오기를 기다리세요',
    after: 'care_unpack',
    opens: (s, ctx) => isCare(s) && !!(ctx && (ctx.doneIds.includes('care_unpack') || switchedIn(s))),
    done:  s => isCare(s) && Number.isFinite(s.careSaved) && s.careSaved >= 1
  }),
  Object.freeze({
    id: 'care_kinds3',
    room: 'tworoom',
    ko: '여러 고장을 고친다',
    reward: '돌봄이 손에 익습니다',
    teaches: ['아픈 데마다 고치는 손이 다르다'],
    why: '너무 밝음 · 너무 어두움 · 가위 · 높이 · 기다림 — 고장마다 고치는 손이 다릅니다.',
    need: Object.freeze({ kinds: 3 }),
    todo: (q, s) => careChipTodo(s, q.need.kinds, '셋', 'careKinds'),
    after: 'care_first',
    opens: (s, ctx) => isCare(s) && !!(ctx && ctx.doneIds.includes('care_first')),
    done:  (s, ctx) => isCare(s) && Number.isFinite(s.careKinds) && s.careKinds >= ctx.q.need.kinds
  }),
  Object.freeze({
    id: 'care_sign',
    room: 'tworoom',
    ko: '칠판 간판을 세운다',
    reward: '진열대 옆에 칠판 간판이 섭니다',
    teaches: ['살린 화분이 이름을 만든다'],
    why: '열 화분을 살리면 동네가 이 집을 압니다. 진열대 옆에 칠판 간판을 세웁니다.',
    /* ★ D85 ③ — 가게 간판이 이미 서 있는 판(§signKept). reward = career_switch.json sign.care.log */
    kept: Object.freeze({ ko: '간판이 돌봄 몫도 한다', reward: '진열대 옆 간판이 이제 돌봄 간판 몫도 합니다',
                          why: '열 화분을 살리면 동네가 이 집을 압니다. 간판은 이미 서 있으니 그 간판이 돌봄 몫도 합니다.' }),
    keptWhen: s => signKept(s, 'care'),
    need: Object.freeze({ saved: 10 }),
    todo: (q, s) => careChipTodo(s, q.need.saved, signKept(s, 'care') ? '열' : '간판', 'careSaved'),
    after: 'care_kinds3',
    opens: (s, ctx) => isCare(s) && !!(ctx && ctx.doneIds.includes('care_kinds3')),
    done:  (s, ctx) => isCare(s) && Number.isFinite(s.careSaved) && s.careSaved >= ctx.q.need.saved
  }),
  Object.freeze({
    id: 'care_town',
    room: 'tworoom',
    ko: '동네 식물 의사',
    reward: '동네 식물 의사라고 불립니다',
    teaches: ['오래 살리면 이름이 된다'],
    why: '서른 화분을 살리면 동네에서 식물이 아프면 이 집을 떠올립니다.',
    need: Object.freeze({ saved: 30 }),
    todo: (q, s) => careChipTodo(s, q.need.saved, '서른', 'careSaved'),
    after: 'care_sign',
    opens: (s, ctx) => isCare(s) && !!(ctx && ctx.doneIds.includes('care_sign')),
    done:  (s, ctx) => isCare(s) && Number.isFinite(s.careSaved) && s.careSaved >= ctx.q.need.saved
  }),
  /* 느린 곁줄 — 배움이 다 쓰였는가(D73 ② · D 판 끝맺음이 이 칸을 쓸 수 있다). 사슬 뒤라 칩을 안 쥔다 */
  Object.freeze({
    id: 'care_all_kinds',
    room: 'tworoom',
    ko: '고장 여덟을 다 고쳐 본다',
    reward: '어디가 아파도 압니다',
    teaches: ['자리 · 가위 · 높이 · 기다림'],
    why: '여덟 가지 고장을 한 번씩 다 고쳐 보면, 그동안 배운 손이 다 쓰인 것입니다.',
    need: Object.freeze({ kinds: 8 }),
    todo: (q, s) => careChipTodo(s, q.need.kinds, '여덟', 'careKinds'),
    after: 'care_kinds3',
    opens: (s, ctx) => isCare(s) && !!(ctx && ctx.doneIds.includes('care_kinds3')),
    done:  (s, ctx) => isCare(s) && Number.isFinite(s.careKinds) && s.careKinds >= ctx.q.need.kinds
  })
]);

/* ══ ★★ 2026-10-24 [plan] D72 C 판 «무늬 육종» 사슬 (명세 docs/handoff/plan-breed-career-spec-20261023.md §5 · 총괄 D74) ══
   짐 풀기 → 첫 표본 → 첫 품종 → 품종 셋(끝맺음 자리 · «무늬 육종가») · 곁줄 «세 줄을 다 적는다»(환경·유전·선발) · 느린 곁줄 «다섯 칸».
   ★ 명세 §5 의 «세 줄»을 사슬 «안»이 아니라 곁줄로 뺐다(plan 판단) — 알로카시아·핑크프린세스가 없는 판도 몬스테라만으로 품종을 낼 수 있는데,
     사슬에 두면 그 판의 사슬이 «구근·PP 를 사 오라»에 막힌다. 곁줄은 사슬 뒤라 칩을 안 쥔다.
   칩 글(D51 결): 가장 가까운 칸이 있으면 «{칸} 같은 조건 n/3» · 없으면 «품종 r — {다음}까지 k». 몬이는 수를 안 말한다 — 수는 칩·화면 글만.
   ⚠ 칸이 null 이면(배선 전) 안 열린다. 진로는 한 판에 하나(D73) — job === 'breed' 일 때만. */
const isBreed = s => !!s && s.movedHome === true && s.job === 'breed';
const breedChipTodo = (s, goal, label) => {
  const b = s && s.breedBest;
  if (b && typeof b.ko === 'string' && Number.isFinite(b.n) && b.n >= 1) return `${b.ko} 같은 조건 ${b.n}/3`;
  const r = (s && Number.isFinite(s.breedVarieties)) ? s.breedVarieties : 0;
  return `품종 ${r} — ${label}까지 ${Math.max(0, goal - r)}`;
};
const BREED_QUESTS = Object.freeze([
  Object.freeze({
    id: 'breed_unpack',
    room: 'tworoom',
    ko: '짐을 풀고 기록장을 편다',
    reward: '투룸이 육종 자리가 됩니다',
    teaches: ['기록도 자리에서 시작한다'],
    why: '들고 온 것은 가방에서 아무 일도 안 합니다. 자리를 잡아야 새 잎이 나고, 새 잎이 나야 적을 것이 생깁니다.',
    todo: (q, s) => (s && Number.isFinite(s.bagCuttings) && s.bagCuttings > 0)
      ? '들고 온 삽수부터 창가에 놓으세요' : '가방의 식물을 새 집에 놓으세요',
    opens: s => isBreed(s) && !switchedIn(s),
    skips: s => isBreed(s) && switchedIn(s),     /* ★ D 나머지 — 옮겨 들어간 판은 건너뜀(§switchedIn) */
    done:  s => isBreed(s) && trUnpacked(s)
  }),
  Object.freeze({
    id: 'breed_first_sample',
    room: 'tworoom',
    ko: '첫 표본을 적는다',
    reward: '기록장에 첫 줄이 섭니다',
    teaches: ['하나 나온 건 우연이다'],
    why: '무늬 마디 삽수의 새 잎 · 구근의 싹 · 핑크프린세스의 새 잎이 나면 기록장에 저절로 적힙니다.',
    todo: () => '무늬 삽수·핑크프린세스 잎·구근 싹이 적힙니다',   /* ★ 11-03 plan §13 ㉧ — 적히는 것은 셋뿐(job_breed §freshSamples) */
    after: 'breed_unpack',
    opens: (s, ctx) => isBreed(s) && !!(ctx && (ctx.doneIds.includes('breed_unpack') || switchedIn(s))),
    done:  s => isBreed(s) && Number.isFinite(s.breedSamples) && s.breedSamples >= 1
  }),
  Object.freeze({
    id: 'breed_first_variety',
    room: 'tworoom',
    ko: '첫 품종을 등록한다',
    reward: '내 이름이 붙은 품종이 생깁니다',
    teaches: ['같은 조건에서 거듭 나야 내 것이다'],
    why: '같은 조건에서 같은 무늬가 세 번 나면 우연이 아니라 품종입니다. 이름을 붙여 등록합니다.',
    need: Object.freeze({ varieties: 1 }),
    todo: (q, s) => breedChipTodo(s, q.need.varieties, '첫 품종'),
    after: 'breed_first_sample',
    opens: (s, ctx) => isBreed(s) && !!(ctx && ctx.doneIds.includes('breed_first_sample')),
    done:  (s, ctx) => isBreed(s) && Number.isFinite(s.breedVarieties) && s.breedVarieties >= ctx.q.need.varieties
  }),
  Object.freeze({
    id: 'breed_three',
    room: 'tworoom',
    ko: '무늬 육종가',
    reward: '무늬 육종가라고 불립니다',
    teaches: ['기록이 쌓이면 이름이 된다'],
    why: '품종이 셋이면 무늬 육종가라고 해도 됩니다.',
    need: Object.freeze({ varieties: 3 }),
    todo: (q, s) => breedChipTodo(s, q.need.varieties, '셋'),
    after: 'breed_first_variety',
    opens: (s, ctx) => isBreed(s) && !!(ctx && ctx.doneIds.includes('breed_first_variety')),
    done:  (s, ctx) => isBreed(s) && Number.isFinite(s.breedVarieties) && s.breedVarieties >= ctx.q.need.varieties
  }),
  /* 곁줄 — 확률의 꼴 셋(환경 · 유전 · 선발)을 다 본다. 사슬 뒤라 칩을 안 쥔다 */
  Object.freeze({
    id: 'breed_three_lines',
    room: 'tworoom',
    ko: '세 줄을 다 적는다',
    reward: '환경 · 유전 · 선발을 다 봅니다',
    teaches: ['확률에는 꼴이 여럿 있다'],
    why: '몬스테라는 뿌리 낸 자리가, 알로카시아는 어미가, 핑크프린세스는 자르는 손이 무늬를 정합니다.',
    need: Object.freeze({ lines: 3 }),
    todo: (q, s) => `표본 줄 ${(s && Number.isFinite(s.breedLines)) ? s.breedLines : 0}/3 — 세 종을 다 적어 보세요`,
    after: 'breed_first_sample',
    opens: (s, ctx) => isBreed(s) && !!(ctx && ctx.doneIds.includes('breed_first_sample')),
    done:  (s, ctx) => isBreed(s) && Number.isFinite(s.breedLines) && s.breedLines >= ctx.q.need.lines
  }),
  /* 느린 곁줄 — 기록장 칸 다섯(D74 ①) */
  Object.freeze({
    id: 'breed_all',
    room: 'tworoom',
    ko: '다섯 칸을 다 채운다',
    reward: '기록장이 다 찹니다',
    teaches: ['자리도 어미도 가위도 내 손에'],
    why: '하프문·풀문 몬스테라 · 마블·반달 알로카시아 · 분홍 많은 핑크프린세스 — 다섯 칸을 다 등록합니다.',
    need: Object.freeze({ varieties: 5 }),
    todo: (q, s) => breedChipTodo(s, q.need.varieties, '다섯'),
    after: 'breed_three',
    opens: (s, ctx) => isBreed(s) && !!(ctx && ctx.doneIds.includes('breed_three')),
    done:  (s, ctx) => isBreed(s) && Number.isFinite(s.breedVarieties) && s.breedVarieties >= ctx.q.need.varieties
  })
]);

/* ══ ★★ 2026-10-09 [plan] D45(총괄) — 새 식물 두 종의 곁줄 셋 (명세 docs/handoff/plan-newspecies-20261009.md) ══
   몬스테라 «자리» · 핑크프린세스 «가위» · 알로카시아 «철». 셋 다 곁줄이다 — 원룸 사슬(배열 앞)이 열려 있는 동안
   「지금 할 일」 칩을 안 잡는다(questView 는 정의 순서에서 첫째를 뽑는다 · 이 묶음은 맨 끝).
   ⚠ 칸이 null 이면(배선 전) 안 열린다. 여는 때(PP ③ 끝 + 원룸 30일 · AL 원룸 60일)는 «종이 들어오는 때»라 [core] 사건·상점이 맡고,
     이 줄들은 «그루가 있으면» 연다. 겨울잠과 깸은 사건 대신 al_keep_winter 의 열림·끝 대사가 싣는다(core 사건 수를 줄임). */
/* ══ ★★ 2026-10-23 [plan] D71(박사님 «추천대로» · 명세 docs/handoff/plan-species2-shop-spec-20261010.md §5) — 새 두 종 곁줄 둘 ══
   스킨답서스 «높이»(늘어지는 덩굴 — 높이 둘수록 길게) · 칼라테아 «가운데»(너무 밝아도 탈). 곁줄이다(가게 사슬 뒤 · 칩을 안 쥔다).
   ⚠ 칸이 null 이면(배선 전) 안 열린다. 들이는 때(단골 5 · 8)는 [core] 사건(sc_ask · ca_care)이 맡고, 이 줄들은 «그루가 있으면» 연다. */
const SPECIES2_QUESTS = Object.freeze([
  Object.freeze({
    id: 'sc_hang',
    room: 'tworoom',
    ko: '늘어뜨려 키운다',
    reward: '줄기가 길수록 자를 마디가 늡니다',
    teaches: ['덩굴은 높이 둘수록 길게 자란다'],
    why: '스킨답서스는 아래로 늘어지며 자랍니다. 낮은 데선 바닥에 닿아 멈추고, 선반 윗단이나 벽에 걸면 길게 자랍니다.',
    todo: () => '선반 윗단이나 벽에 걸어 늘어뜨려 보세요',
    opens: s => Number.isFinite(s.scPlants) && s.scPlants >= 1,
    done:  s => Number.isFinite(s.scLongVine) && s.scLongVine >= 1
  }),
  Object.freeze({
    id: 'ca_unfurl',
    room: 'tworoom',
    ko: '말린 잎을 편다',
    reward: '칼라테아가 가게에 남습니다',
    teaches: ['너무 밝아도 탈이다'],
    why: '칼라테아는 해를 조금 덜 좋아합니다. 너무 밝으면 잎을 말고, 너무 어두우면 느립니다. 가운데를 찾아 주면 잎이 펴집니다.',
    todo: () => '칼라테아를 너무 밝지 않은 데 두세요',
    opens: s => s.caCareOpen === true || s.caSaved === true,
    done:  s => s.caSaved === true
  })
]);

const SPECIES_QUESTS = Object.freeze([
  Object.freeze({
    id: 'pp_hold_pink',
    room: 'afterBanjiha',
    ko: '분홍을 붙잡는다',
    reward: '분홍 줄이 그 마디에서 다시 이어집니다',
    teaches: ['가위가 무늬를 붙잡는다', '온통 분홍인 잎은 예쁘지만 못 자란다'],
    why: '핑크프린세스의 분홍은 잎마다 흘러갑니다. 분홍이 고운 마디 바로 위에서 자르면 거기서 다시 납니다.',
    todo: () => '분홍이 섞인 마디 위에서 잘라 보세요',
    opens: s => Number.isFinite(s.ppPlants) && s.ppPlants >= 1,
    done:  s => Number.isFinite(s.ppPinkHoldCuts) && s.ppPinkHoldCuts >= 1
  }),
  Object.freeze({
    id: 'al_keep_winter',
    room: 'afterBanjiha',
    ko: '겨울잠을 지킨다',
    /* ★ 2026-10-09 D52 — 구근은 «잠들 때» 찾는다(봄에 심은 그루는 봄 깸이 원룸 끝 무렵이라 열어 보기를 못 보던 판). 깸은 «다시 깼다»만 */
    reward: '봄에 다시 잎이 납니다',
    teaches: ['쉬는 철이 있다', '빈 화분이 죽은 화분은 아니다'],
    why: '알로카시아는 겨울에 잎을 다 떨구고 잡니다. 흙 속 알뿌리는 살아 있어 봄에 다시 깹니다.',
    todo: () => '잠든 알로카시아를 봄까지 두세요',
    /* 처음 잠드는 날 열린다(이미 깨 본 판은 그 뒤 잠에 다시 안 연다 — 한 번 배운 것) */
    opens: s => s.alDormantNow === true || (Number.isFinite(s.alWokeCount) && s.alWokeCount >= 1),
    done:  s => Number.isFinite(s.alWokeCount) && s.alWokeCount >= 1
  }),
  Object.freeze({
    id: 'al_plant_corm',
    room: 'afterBanjiha',
    ko: '구근을 심는다',
    reward: '새 그루가 하나 늡니다',
    teaches: ['알로카시아는 구근으로 는다', '무늬는 싹이 나야 안다'],
    why: '잠들 때 흙 속에서 찾은 구근 하나가 새 그루가 됩니다. 무늬 모주의 구근이라도 무늬가 날지는 싹이 나야 압니다.',
    todo: () => '찾은 구근을 화분에 심으세요',
    /* ★ D52 — 구근을 찾는 날(잠드는 날)에 연다 · 깸을 안 기다린다(겨울에 심은 구근은 잠들어 있다가 봄 깸 때 싹 · D49) */
    opens: s => Number.isFinite(s.alCormsFound) && s.alCormsFound >= 1,
    done:  s => Number.isFinite(s.alFoundCormsPlanted) && s.alFoundCormsPlanted >= 1
  })
]);

/* ★★★ **이 배열의 차례가 곧 「지금 할 일」의 우선순위다** — `questView` 가 열린 것 중
   **정의 순서에서 첫째**를 뽑는다(§questView). 그러니 여기 차례를 바꾸는 것은
   그리는 차례를 바꾸는 것이 아니라 **무엇을 시킬지를 바꾸는 것**이다.

     ① 초반 사슬  — 첫 플레이의 걸음. 손짓 하나에 한 줄씩 끝난다
     ② 본 줄기    — 살림과 삽수. 여전히 손짓으로 끝난다
     ③ 느린 줄    — ★ 2026-08-17 신설. **빛이 쌓여야 끝나는 둘**(§긴 줄)

   ⚠ ③ 이 맨 뒤인 것이 이번 변경의 전부다. 앞에 두면 그 둘이 열려 있는 수십 일 동안
     ①②의 어떤 줄도 「지금 할 일」이 못 된다 — 박사님이 짚으신 그 구멍이 거기서 났다. */
/* ★ 2026-10-07 — 원룸 다섯 줄은 «느린 줄 앞»이다. 맨 뒤면 잎 줄이 영영 안 끝나는 판(그루째 판 판)에서
     원룸 줄이 「지금 할 일」이 못 된다 — 위 ③ 을 맨 뒤로 옮긴 것과 같은 까닭이다. 반지하에서는 방이 걸러 안 보인다. */
export const QUESTS = Object.freeze([...FIRST_PLAY_CHAIN, ...MAIN_QUESTS, ...ONEROOM_QUESTS, ...SLOW_QUESTS, ...CUT_WAIT_QUESTS, ...SHOP_QUESTS, ...CARE_QUESTS, ...BREED_QUESTS, ...SPECIES_QUESTS, ...SPECIES2_QUESTS]);
/* ★ 2026-10-24 [plan] D72 C — 육종 사슬(§BREED_QUESTS) */
export const BREED_QUEST_IDS = Object.freeze(BREED_QUESTS.map(q => q.id));
/* ★ 2026-10-23 [plan] D72 B — 돌봄 사슬(§CARE_QUESTS) */
export const CARE_QUEST_IDS = Object.freeze(CARE_QUESTS.map(q => q.id));
/* ★ 2026-10-23 D71 — 새 두 종 곁줄(§SPECIES2_QUESTS) */
export const SPECIES2_QUEST_IDS = Object.freeze(SPECIES2_QUESTS.map(q => q.id));
/* ★ 2026-10-10 D59 — 식물 가게 사슬(§SHOP_QUESTS) */
export const SHOP_QUEST_IDS = Object.freeze(SHOP_QUESTS.map(q => q.id));
/* ★ 2026-10-24 [plan] D72 D 나머지 — 진로마다 줄(쉬는 중을 가르는 자) · 쉬는 중 할 일 글(≤ 28자 · 진로 이름은 data/balance/career_switch.json jobs.ro 와 같다 — test_dialogue_coverage) */
export const JOB_QUEST_IDS = Object.freeze({ shop: SHOP_QUEST_IDS, care: CARE_QUEST_IDS, breed: BREED_QUEST_IDS });
export const JOB_REST_TODO = Object.freeze({
  shop:  '쉬는 중 — 식물 가게로 돌아가면 이어집니다',
  care:  '쉬는 중 — 식물 돌봄으로 돌아가면 이어집니다',
  breed: '쉬는 중 — 무늬 육종으로 돌아가면 이어집니다'
});
export function jobOfQuest(id) { for (const [j, ids] of Object.entries(JOB_QUEST_IDS)) if (ids.includes(id)) return j; return null; }
/* ★ 2026-10-24 [plan] 총괄 D85 ③ — 이 줄을 지금 «몫도 한다» 글로 말하나(간판 한 자리 · §signKept). 판정이 던지면 예전 글 */
export function keptOf(q, s) {
  const d = typeof q === 'string' ? questOf(q) : q;
  if (!d || !d.kept || typeof d.keptWhen !== 'function') return false;
  try { return !!d.keptWhen(snapOf(s)); } catch { return false; }
}
/* ★ 2026-10-09 D45 — 새 종 곁줄(§SPECIES_QUESTS) */
export const SPECIES_QUEST_IDS = Object.freeze(SPECIES_QUESTS.map(q => q.id));
export const ONEROOM_QUEST_IDS = Object.freeze(ONEROOM_QUESTS.map(q => q.id));

export const QUEST_IDS = Object.freeze(QUESTS.map(q => q.id));
/* ★ 어느 마디의 줄인가 — 화면이 「초반 사슬을 도는 중인가」를 이걸로 안다 */
export const FIRST_PLAY_CHAIN_IDS = Object.freeze(FIRST_PLAY_CHAIN.map(q => q.id));
/* ★ 느린 줄 — 검사가 「이 둘은 줄을 안 선다」를 재는 데 쓴다(§긴 줄) */
export const SLOW_QUEST_IDS = Object.freeze(SLOW_QUESTS.map(q => q.id));
export const STAGE_FIRST_PLAY = 'first_play';
export const STAGE_MAIN = 'main';
export const STAGE_CLEAR = 'clear';
export function stageOfQuest(q) {
  const id = typeof q === 'string' ? q : (q && q.id);
  return FIRST_PLAY_CHAIN_IDS.includes(id) ? STAGE_FIRST_PLAY : STAGE_MAIN;
}
/* ★ 이 줄이 대사를 갖나 — 없으면 **가진 것으로** 본다(옛 여덟 줄이 그대로 산다) */
export function questSpeaks(q) {
  const d = questOf(typeof q === 'string' ? q : (q && q.id)) || q;
  return !d || d.speaks !== false;
}
/* ★ **다음에 올 것을 몇 줄까지 보여 줄까** — 권장값이다. 화면이 `upcoming.slice(0, 이 수)` 를 쓴다.
   ⚠ 코어가 잘라서 주지 않는다. 몇 줄이 들어가는지는 폭이 정하는 것이라 화면의 일이다 —
     여기서 자르면 넓은 화면에서도 셋만 보인다. */
export const QUEST_PREVIEW = 3;
/* ★ 물러난 줄 — 표에서는 뺐지만 «이름»은 남긴다. 옛 세이브의 questsTaken 과 「옛 표 vs 새 표」를 재는 자
   (probe_questorder)가 이 이름을 붙잡고 있다. 열리지도 뜨지도 않는다 — 정본은 QUESTS 뿐이다. */
export const RETIRED_QUESTS = Object.freeze([
  /* ★ 2026-09-02 ㉱ — siru_two 도 물러난다(박사님 「2개째는 «강제 가이드»로」). 문안 ㉮는 가이드 할 일로 옮겼다(game.html §siruNeed) */
  Object.freeze({
    id: 'siru_two',
    ko: '시루를 하나 더',
    speaks: true,
    reward: '거두는 날을 엇갈리게 짤 수 있습니다',
    teaches: ['시루마다 회전이 따로 돈다'],
    why: '시루가 둘이면 물 주는 날을 어긋나게 할 수 있습니다. 그래야 수확이 안 끊깁니다.',
    need: Object.freeze({ sirus: 2 }),
    /* ★ 2026-09-02 — 문안 ㉮([plan] plan-quest-reframe): 「2개」는 «수»고 「하나 더」는 «몸짓»이다 —
       따라할 것은 몸짓이다. 「엇갈림」은 «까닭»이라 둘에서는 가르칠 수 없다(ⓚ) — 한 글자도 안 쓴다. */
    todo: () => '시루를 하나 더 사서 놓으세요',
    /* ⚠ 2026-08-17 — 앞 줄이 ④`resow_siru` 에서 ④-b`order_seed` 로 바뀌었다(§씨앗 주문).
       시루를 늘리면 씨앗이 그만큼 더 드는데, 주문을 안 배운 채로 늘리면 그 자리에서 멎는다 */
    after: 'order_seed',
    opens: (s, ctx) => !!(ctx && ctx.doneIds.includes('order_seed')),
    done:  (s, ctx) => potsOfKind(s, 'beansprout').length >= ctx.q.need.sirus
  }),
  Object.freeze({
    id: 'resow_siru',
    ko: '씨앗을 사서 다시 심는다',
    speaks: true,
    reward: '시루가 다시 돌기 시작합니다',
    teaches: ['씨앗은 상점에서 산다', '거둔 시루는 다시 심어야 돈다'],
    why: '한 번 거둔 시루는 빈 그릇입니다. 씨앗을 사서 다시 심어야 다음 회전이 돕니다.',
    need: Object.freeze({ cycles: 2 }),
    todo: q => `한 시루를 ${q.need.cycles}바퀴째 돌려 보세요`,
    after: 'first_harvest',
    opens: (s, ctx) => !!(ctx && ctx.doneIds.includes('first_harvest')),
    done:  (s, ctx) => arr(s.cropPots).some(p => p && num(p.harvestCount) >= ctx.q.need.cycles)
  }),
]);
export function questOf(id) { return QUESTS.find(q => q.id === id) || RETIRED_QUESTS.find(q => q.id === id) || null; }

/* 「지금 할 일」 한 줄. ⚠ `todo` 가 함수인 것은 **수를 정의에서 읽게** 하려는 것이다 */
export function questTodo(q, s) {
  const d = questOf(typeof q === 'string' ? q : (q && q.id)) || q;
  if (!d || typeof d.todo !== 'function') return null;
  /* ★ 2026-08-17 — 둘째 인자는 **지금 상태**다(없어도 된다). 「이미 한 일을 하라고
     시키는 줄」을 없애려면 그 줄이 지금을 볼 수 있어야 한다 — 끝나는 조건은 안 건드린다. */
  try { return d.todo(d, s); } catch { return null; }
}

/* ── 판정 ───────────────────────────────────────────────────────────── */

/* 끝낸 것 — **`stamina.questsTaken` 이 정본이다.** 여기서 따로 안 센다.
   ⚠ 「받았다」와 「끝냈다」가 같은 칸인 것이 맞다: 보상을 받는 순간이 곧 끝낸 순간이고,
     둘을 갈라 두면 반드시 한쪽이 낡는다(이 저장소가 열여섯 번 밟은 그 모양). */
export function doneIdsOf(S) {
  const t = S && S.stamina && Array.isArray(S.stamina.questsTaken) ? S.stamina.questsTaken : [];
  return t.filter(id => QUEST_IDS.includes(id));
}
/* ★★ 2026-11-01 총괄 D100 ③ · [plan] plan-to-core-d100 §4-1 — **닫힘.** 원룸에서 무늬 원천(이사 창과 같은 자 · 스냅숏 varieSourceN)이 0 인 날,
     무늬를 늘리는 원룸 줄 넷 가운데 안 끝난 것을 닫는다 — 사슬에선 «끝난 셈»(questsTaken 에 넣어 home_fund 가 열림)·보상 없음(quest_done 을 안 낸다)·
     칩 · 할 일 판 «지금»에서 빠짐 · 판 꼬리 «닫힘 — …»(stamina.questsClosed · 세이브에 실림). 다시 열지 않는다(plan §4-1 ㉠).
     ⛔ 비판 다섯째 판: 모그루를 팔고 원룸에 가자 «무늬를 잘라 뿌리내린다»가 Day 96~110 고정 · 그 뒤 원룸 줄 셋과 home_fund 가 못 열렸다.
     ⚠ 칸이 없으면(null · 옛 하네스) 안 닫는다 — 안전 폴백 */
export const VARIE_CLOSE_IDS = Object.freeze(['oneroom_root_bright', 'oneroom_settle_cutting', 'oneroom_recut', 'oneroom_sell']);
export function closedIdsOf(S) {
  const t = S && S.stamina && Array.isArray(S.stamina.questsClosed) ? S.stamina.questsClosed : [];
  return t.filter(id => QUEST_IDS.includes(id));
}
function closeVarieQuests(S, s) {
  if (!yes(s.movedOut) || !Number.isFinite(s.varieSourceN) || s.varieSourceN !== 0) return [];
  const st = S && S.stamina; if (!st) return [];
  if (!Array.isArray(st.questsTaken)) st.questsTaken = [];
  if (!Array.isArray(st.questsClosed)) st.questsClosed = [];
  const out = [];
  for (const id of VARIE_CLOSE_IDS) {
    const q = questOf(id); if (!q || !questRoomOk(q, s)) continue;
    if (st.questsTaken.includes(id)) continue;
    st.questsTaken.push(id); st.questsClosed.push(id); out.push(id);
  }
  if (out.length && Array.isArray(S._questOpen)) S._questOpen = S._questOpen.filter(x => !out.includes(x));
  return out;
}

/* 지금 이 판의 퀘스트 상태. **기억하지 않는다 — 스냅샷에서 매번 센다.**

   ══ ★★★ 화면 계약 (2026-08-16 · 박사님 *"한 번에 보여주고… 단계적 목표로"*) ═══
   ⚠ **예전 칸은 하나도 안 없앴다.** `game.html` 이 `v.next.todo`·`v.all`·`v.done` 을
     읽고 있고 `test_quest`·`test_questui` 가 그것을 못 박는다. 아래는 **더 낸 것**이다.

     done        끝낸 id 들            (예전 그대로)
     open        지금 열린 id 들        (예전 그대로)
     next        지금 할 **하나**       (예전 그대로 · null 가능)
     all         모든 줄               (예전 그대로 + 아래 세 칸이 늘었다)
   ── 새로 내는 것 ───────────────────────────────────────────────────────
     current     `next` 와 **같은 객체**. 이름이 뜻을 말하라고 둔 것뿐이다
     upcoming    ★ **다음에 올 줄들**(아직 안 끝난 것 중 `current` 뒤 전부 · 정의 순서).
                 화면이 `slice(0, QUEST_PREVIEW)` 해서 **잠긴 채로** 그린다.
                 ⚠ 코어가 안 자른다 — 몇 줄이 들어가나는 폭의 일이다
     counts      { total, done, open, locked }
     stage       'first_play' | 'main' | 'clear' — **지금 어느 마디인가**
                 초반 사슬에 안 끝난 줄이 하나라도 있으면 'first_play'
     chain       { index, total } — 초반 사슬의 **몇째/여덟**. 사슬이 끝났으면 null
   ── `all[]` 한 줄이 갖는 것 ────────────────────────────────────────────
     id · ko · todo · why · teaches · reward · state('done'|'open'|'locked')  (예전 그대로)
     stage       'first_play' | 'main'
     index       정의 순서(0부터)
     ★ 2026-10-24 [plan] D72 D 나머지 — 잠긴 줄에만 붙는 두 칸(보기에도 restingIds · skippedIds):
     resting     내려놓은 진로의 줄인데 전에 열렸던 것(열린 날이 적힘) — todo 가 «쉬는 중 — {진로}로 돌아가면 이어집니다»(JOB_REST_TODO)로 바뀐다.
                 칩은 원래 안 쥔다(opens 가 job 으로 막힌다) · 그 진로로 돌아가면 다시 열린다(열린 날이 있어 하루 몫을 안 씀 · D78)
     skipped     옮겨 들어간 판의 짐 풀기 줄(§switchedIn) — 영영 안 열리므로 «다음에 올 것»(upcoming)에서 뺀다
     kept        ★ D85 ③ 간판 한 자리 — 다른 진로 간판이 이미 선 판의 간판 줄. ko · reward · why 가 «몫도 한다» 글(§keptOf)
     speaks      이 줄이 대사를 갖나 (2026-08-16 밤부터 **열여섯 줄 전부 true**)
   ══════════════════════════════════════════════════════════════════════ */
/* ══ ★★ 2026-10-09 [plan] D50(총괄 · 값 0) — **칩은 «기다림» 줄을 건너뛰고 지금 할 수 있는 줄을 보인다** ══════════
   까닭: D48 뒤 원룸 칩의 절반을 ③ 흙에 옮기기가 쥐었다(갈래 판 37판 · 4270일) — 그 대부분이 «혹이 나기를»·«뿌리낸 무늬 삽수 0» 같은
     사람 손으로 할 것이 없는 날이다. 같은 칩이 몇 달 그대로 서 있는 것이 원룸의 지루함이다.
   ★ «기다림» 판정은 여기 없다 — [core] nudge_wait.js §nudgeWaiting 하나다(같은 뜻을 두 곳에 두지 않는다). 이 파일은 아무것도 import 하지
     않으므로 부르는 쪽이 넘긴다:  questView(S, snap, { isWaiting: id => nudgeWaiting(S, id) })
     또는 «무엇을» 기다리나까지:   questView(S, snap, { waitReason: id => nudgeWaitReason(S, id) })   ← 열쇠는 아래 QUEST_WAIT_WHAT
   ★ 낸다: 줄마다 `waiting`(열린 줄만) · `waitWhat`(「기다리는 중 — {waitWhat}」의 뒷말) · 보기 `chip` · `waitingIds`.
     `chip` = 정의 순서에서 «기다리지 않는» 첫 열린 줄. 열린 줄이 다 기다림이면 첫 열린 줄을 `waiting: true` 로(화면은 그때 «기다리는 중 — …»).
     ⚠ `current`·`next` 는 그대로다(할 일 창 머리 · 기존 검사 · 다른 부름이 안 흔들리게). 칩만 `chip` 을 쓴다.
     옵션이 없으면 `chip` = `current` · 기다림 없음 — 옛 부름은 예전 그대로다.
   후보: ㉠ 다 기다림이면 칩을 숨김 · ㉡ 첫 줄을 «기다리는 중 — …»으로(택함 — 할 것이 없다는 것도 알려 줄 말이다) · ㉢ 예전 할 일 글 그대로 */
export const QUEST_WAIT_WHAT = Object.freeze({
  leaf:          '새 잎이 나기를',
  cropGrowing:   '콩나물이 자라기를',
  cropReady:     '다 자란 콩나물을 거둔 뒤에',
  seedComing:    '씨앗이 오기를',
  cutRooting:    '꽂은 삽수가 뿌리내리기를',
  cutClosed:     '자를 마디가 나기를',
  noRootedVarie: '뿌리낸 무늬 삽수가 생기기를',
  node:          '무늬 삽수에 혹이 나기를',
  noVarieSource: '무늬 잎이 나기를',
  recutNode:     '키운 그루에 무늬 마디가 나기를',
  varieMature:   '무늬 잎이 다 자라기를',          /* ★ 2026-10-30 D90 ③ wait_varie(줄의 waitWhatOf 가 셈을 붙인다) */
  /* ★ 2026-10-31 [plan] D93 m5 — crop_mix «한 상에 두 가지»(nudge_wait §crop_mix): 방에 놓은 무순 판이 도는 중 · 거둔 무순이 다음 밥상을 기다림 */
  musunGrowing:  '무순이 자라기를',
  musunMeal:     '거둔 무순이 밥상에 오르기를',
  grow:          '식물이 자라기를'
});
/* ★ 2026-10-09 [plan] D50 뒤(core 956eb6f5 걸어 봄) — «기다림»이지만 사람에게 «먼저 할 일»이 있는 열쇠. 이 줄 자체는 기다리지만
   (order_seed 는 익은 시루가 있으면 씨앗 주문을 미룬다) 칩이 «기다리는 중»이라 말하면 손가락([거두기])과 어긋난다.
   ⇒ 칩·할 일 줄은 `waitDo` 가 있으면 «기다리는 중 — …» 대신 이 글을 그대로 쓴다(기울이지 않는다). */
export const QUEST_WAIT_DO = Object.freeze({
  cropReady: '다 자란 콩나물부터 거두세요'
});
/* 참/거짓만 받았을 때(isWaiting) 쓰는 열쇠 — nudge_wait 에서 까닭이 하나뿐인 줄만. 까닭이 둘 이상인 줄(order_seed · first_cut ·
   oneroom_settle_cutting)은 `grow` — 정확한 말은 [core] 가 waitReason 을 낼 때 선다 */
const WAIT_ONE_REASON = Object.freeze({
  leaf_two: 'leaf', leaf_three: 'leaf', first_harvest: 'cropGrowing', oneroom_root_bright: 'cutRooting',
  varie_bright: 'noVarieSource', oneroom_recut: 'recutNode', wait_varie: 'varieMature'
});

export function questView(S, snapshot, opt = {}) {
  const s = snapOf(snapshot);
  const doneIds = doneIdsOf(S);
  const closedIds = closedIdsOf(S);   /* ★ D100 ③ 닫힌 줄 — done 안에 들어 있다(사슬) · 판 꼬리 · counts.closed */
  const ctx = { doneIds, S };
  const open = [], all = [];
  const openedOnAll = (S && S.stamina && S.stamina.questsOpenedOn) || {};   /* ★ D 나머지 — 쉬는 줄(전에 열렸던 줄) */
  /* ★ D50 — 열린 줄의 기다림 열쇠(없으면 null = 할 수 있다 · 판정이 던지면 «할 수 있다» 쪽 — nudge_wait 의 안전한 쪽과 같다) */
  const waitKeyOf = id => {
    if (opt && typeof opt.waitReason === 'function') { try { const k = opt.waitReason(id); return k ? String(k) : null; } catch { return null; } }
    if (opt && typeof opt.isWaiting === 'function') { try { return opt.isWaiting(id) ? (WAIT_ONE_REASON[id] || 'grow') : null; } catch { return null; } }
    return null;
  };
  QUESTS.forEach((q, i) => {
    const isDone = doneIds.includes(q.id);
    /* ★ 2026-10-07 — 다른 방의 안 끝낸 줄은 «안 열린다»(§questRoomOk) — 목록에는 «잠김»으로 남는다(셈이 안 어긋나게).
       「다음에 올 것」에서는 뺀다(아래 upcoming) — 반지하에서 원룸 줄을 미리 보이면 안 되고, 원룸에서 반지하 줄이 남으면 안 된다. */
    const roomOk = isDone || questRoomOk(q, s);
    let isOpen = false;
    if (!isDone && roomOk) { try { isOpen = !!q.opens(s, { ...ctx, q }); } catch { isOpen = false; } }
    if (isOpen) open.push(q.id);
    all.push({ id: q.id, ko: q.ko, todo: questTodo(q, s), why: (typeof q.why === 'function' ? q.why(q, s) : q.why), teaches: q.teaches,   /* ★ 11-02 P2 — why 가 판에 따라 갈리는 줄(oneroom_home_fund) */
               /* ★ 2026-08-23 — **목표 수를 그대로 실어 준다.** 보기에는 `todo` 문장만 있어서
                  밖에서 「몇 개까지 늘리라는 것인가」를 알려면 **문장을 파싱**해야 했다.
                  숫자를 글에서 캐내는 것은 문구가 바뀌는 날 조용히 깨진다(§2.8 의 뒷면이다).
                  ⚠ 없는 줄은 `null` 이다 — 0 으로 메꾸지 않는다. */
               need: q.need || null,
               /* ★ 체력이 아닌 보상의 이름. 없으면 화면이 stamina 에서 「체력 +N」을 짓는다 */
               reward: q.reward || null,
               stage: stageOfQuest(q), index: i, speaks: q.speaks !== false, roomOk,
               state: isDone ? 'done' : isOpen ? 'open' : 'locked' });
    /* ★ D50 — 열린 줄만 기다림을 본다 */
    const w = isOpen ? waitKeyOf(q.id) : null;
    const it = all[all.length - 1];
    it.waiting = !!w;
    it.waitWhat = w ? (QUEST_WAIT_WHAT[w] || QUEST_WAIT_WHAT.grow) : null;
    /* ★ 2026-10-30 D90 ③ — 줄이 셈을 가진 기다림 글을 내면 그것(wait_varie «무늬 잎이 다 자라기를 · n/2») · 던지면 표 글 그대로 */
    if (w && typeof q.waitWhatOf === 'function') { try { const t = q.waitWhatOf(q, s); if (t) it.waitWhat = String(t); } catch { } }
    it.waitDo = w ? (QUEST_WAIT_DO[w] || null) : null;
    /* ★ 2026-11-02 총괄 C9 · [plan] 171798ae §15 — 줄이 «기다리는 중 —» 대신 낼 글(waitDoOf(q, s, 열쇠) · null 이면 표 글 QUEST_WAIT_DO 그대로) */
    if (w && typeof q.waitDoOf === 'function') { try { const t = q.waitDoOf(q, s, w); if (t) { it.waitDo = String(t); it.waitProgress = true; } } catch { } }   /* ★ 11-02 [plan] 18405b99 — 진행 줄(손이 아님)은 표(waitProgress) */
    /* ★ 2026-10-24 [plan] D72 D 나머지 — 쉬는 줄 · 건너뛴 줄(잠긴 줄에만 · 열린 줄·끝낸 줄은 그대로) */
    const qJob = !isDone && !isOpen ? jobOfQuest(q.id) : null;
    it.resting = !!qJob && typeof s.job === 'string' && qJob !== s.job && openedOnAll[q.id] != null;
    if (it.resting) it.todo = JOB_REST_TODO[qJob];
    let skip = false;
    if (!isDone && !isOpen && typeof q.skips === 'function') { try { skip = !!q.skips(s); } catch { skip = false; } }
    it.skipped = skip;
    it.closed = isDone && closedIds.includes(q.id);   /* ★ D100 ③ 닫힘(끝난 셈 · 보상 없음) — 판이 꼬리 «닫힘 — …»를 단다 */
    /* ★ D85 ③ — 간판 한 자리(끝낸 줄도 — 이름이 그 판의 사실을 말하게) */
    it.kept = keptOf(q, s);
    if (it.kept) { it.ko = q.kept.ko; it.reward = q.kept.reward; it.why = q.kept.why; }
  });
  /* ★ 「지금 할 일」은 **하나만** 보여 준다. 목록을 내면 심부름 목록이 된다.
     고르는 자는 정의 순서다 — 그 순서가 곧 배우는 순서라서. */
  const nextId = open[0] || null;
  const next = nextId ? all.find(a => a.id === nextId) : null;
  /* ★ 「다음에 올 것」 — 지금 하나 **뒤**의 안 끝난 줄 전부다.
     ⚠ 끝낸 줄은 안 낸다(그건 `all` 의 'done' 이 갖는다). 잠긴 줄만이 아니라 **열린 줄도**
       들어간다 — 한 판에 둘이 같이 열리는 자리가 있고(예: `first_cut`+`buy_lamp`),
       그때 뒤엣것을 안 보여 주면 「다음에 올 것」이 거짓이 된다. */
  const from = next ? next.index + 1 : 0;
  const upcoming = all.filter(a => a.index >= from && a.state !== 'done' && a.roomOk && !a.skipped);   // ★ 10-24 D 나머지 — 건너뛴 짐 풀기 줄은 안 온다   // ★ 10-07 다른 방 줄은 «다음에 올 것»이 아니다
  const doneN = doneIds.length;
  const closedN = all.filter(a => a.closed).length;   /* ★ D100 ③ — «끝낸» 수에서 닫힌 줄은 뺀다(판 머리 «끝낸 할 일») */
  const counts = { total: all.length, done: doneN - closedN, closed: closedN, open: open.length,
                   locked: all.length - doneN - open.length };
  /* ★ 마디 — 초반 사슬에 안 끝난 줄이 하나라도 남아 있으면 아직 첫 마디다 */
  const chainLeft = FIRST_PLAY_CHAIN_IDS.filter(id => !doneIds.includes(id));
  const stage = chainLeft.length ? STAGE_FIRST_PLAY
              : (doneN >= all.length ? STAGE_CLEAR : STAGE_MAIN);
  const chain = chainLeft.length
    ? { index: FIRST_PLAY_CHAIN_IDS.length - chainLeft.length + 1,
        total: FIRST_PLAY_CHAIN_IDS.length }
    : null;
  /* ★★ 2026-10-08 [plan] P3 — **새로 열린 줄(48시간).** 사슬이 앞에서 멎어도 «달력으로 오는» 줄(가을의 등 · Day 45~46)은
     할 일에 보여야 한다 — 중반 검토(0~60일): 「씨앗 주문」에 54일 멎은 판에서 「볕을 들인다」가 «0번» 떴다(current 는 늘 정의 순서 첫 줄이라).
     후보: ㉠ current 를 바꾼다 · ㉡ 칩 첫 줄을 48시간 내준다 · ㉢ 둘째 줄로만 ⇒ 고른 것 ㉡ — 그러나 «고르는 것»은 화면 몫이라
       여기서는 **칸만 낸다**(current·upcoming 은 그대로 — 가르치는 순서와 기존 검사가 안 흔들리게).
     fresh = 열린 줄 중 current 가 «아닌» 것으로, 열린 날(stamina.questsOpenedOn)이 오늘이거나 어제인 것 · 늦게 열린 것부터.
     ⚠ 열린 날을 모르면(옛 세이브) 안 낸다 — 「새로」를 지어내지 않는다. 화면 쓰는 법: plan-d19-d21-20261008.md §P3 */
  const openedOn = (S && S.stamina && S.stamina.questsOpenedOn) || {};
  const today = Number.isFinite(s.day) ? s.day : (S && Number.isFinite(S.day) ? S.day : null);
  const fresh = today == null ? [] : open
    .filter(id => id !== nextId && Number.isFinite(openedOn[id]) && today - openedOn[id] <= 1 && today >= openedOn[id])
    .sort((x, y) => openedOn[y] - openedOn[x])
    .map(id => ({ ...all.find(a => a.id === id), openedOn: openedOn[id] }));
  /* ★ D50 — 칩: 기다리지 않는 첫 열린 줄 · 다 기다림이면 첫 열린 줄(waiting: true) */
  const waitingIds = open.filter(id => (all.find(a => a.id === id) || {}).waiting);
  const chipId = open.find(id => !waitingIds.includes(id)) || open[0] || null;
  const chip = chipId ? all.find(a => a.id === chipId) : null;
  return { schema: QUEST_SCHEMA, done: doneIds, open, next, all,
           current: next, upcoming, counts, stage, chain, fresh, chip, waitingIds,
           restingIds: all.filter(a => a.resting).map(a => a.id), skippedIds: all.filter(a => a.skipped).map(a => a.id) };
}

/* 하루(또는 한 동작) 뒤에 판을 다시 본다. **사건을 낸다 — 보상은 안 준다.**
   ★ 보상은 부르는 쪽이 `stamina.grantStaminaQuest(S, id)` 로 준다.
     여기서 주면 이 파일이 stamina 를 알게 되고, 그러면 헤드리스에서 판정만 재는 길이 막힌다.

   반환 `{ opened: [id…], finished: [id…], events: [ev…] }`
     ev = { id: 'quest_opened'|'quest_done', questId, ko, todo }
   ⚠ **두 번 불러도 안전하다.** `finished` 는 아직 `questsTaken` 에 없는 것만 낸다. */
/* ★ 2026-10-31 총괄 D98 ㉮ — «지금 한 걸음 보면 끝나는 줄» 미리 보기 · 상태를 안 바꾼다(stepQuests 가 바꾸는 둘 — _questOpen · stamina.questsOpenedOn — 을 베껴서 돈다).
     하네스는 할 일을 하루 한 번(손일 뒤) 재므로, 화면이 아침에 §checkQuests 로 보는 «아침에 끝난 할 일»을 이것으로 센다(반지하 사건 카드 미루기 · events_banjiha §deferBjCard) */
/* 미리 보기 판 — stepQuests 가 바꾸는 것(_questOpen · stamina.questsOpenedOn · 닫기의 questsTaken · questsClosed)만 베낀다 */
function questPreviewState(S) {
  const st = S.stamina || {};
  return { ...S, _questOpen: Array.isArray(S._questOpen) ? [...S._questOpen] : [],
           stamina: { ...st, questsOpenedOn: { ...(st.questsOpenedOn || {}) },
                      /* ★ D100 ③ — 닫기(§closeVarieQuests)가 장부 둘을 바꾸므로 베낀다(미리 보기가 진짜 판을 닫지 않게) */
                      questsTaken: Array.isArray(st.questsTaken) ? [...st.questsTaken] : [],
                      questsClosed: Array.isArray(st.questsClosed) ? [...st.questsClosed] : [] } };
}
export function questsFinishingNow(S, snapshot) {
  if (!S) return [];
  const S2 = questPreviewState(S);
  try { return (stepQuests(S2, snapshot).finished || []).slice(); } catch { return []; }
}
/* ★★ 2026-11-04 U2-f([plan] plan-nudge-u2f-20261104 8a44c714 · 총괄) — **화면 칩 미리 보기**(§checkQuests 뒤 칩) · 상태를 안 바꾼다.
     화면 차례는 nextDay → 하루 대사(story.turn) → checkQuests → 그리기라, 사람이 대사를 읽을 때 보는 칩은 «checkQuests 뒤» 칩이다.
     ⇒ 베낀 판에서 한 걸음(stepQuests) 돌리고 끝난 줄을 끝난 것으로 친 뒤(화면 grantStaminaQuest 의 questsTaken 몫) questView 를 본다 —
       그날 아침 끝날 줄은 빠지고, 그날 아침 열릴 줄은 «열린 날 = 오늘»인 새 줄(fresh)로 잡힌다(끝난 줄 뒤로 사슬이 이어 열리는 것까지).
     opt 는 questView 의 것(waitReason) — 화면 §questViewNow 와 같은 것을 넘긴다.
     반환 { chip: 칩 줄 id(기다림 아님) | null · chipAny: 칩 줄 id(기다림이어도) | null · fresh: 새 줄 fresh[0] id(기다림 아님) | null ·
            screen: 화면 칩(fresh || chipAny · 화면 §questChipLineOf 의 pick 과 같은 자) | null · live: 기다림 아닌 화면 칩(fresh || chip) | null } */
export function questChipAfterCheck(S, snapshot, opt) {
  const none = { chip: null, chipAny: null, fresh: null, screen: null, live: null };
  if (!S) return none;
  const S2 = questPreviewState(S);
  try {
    const r = stepQuests(S2, snapshot);
    for (const id of (r && r.finished) || []) if (!S2.stamina.questsTaken.includes(id)) S2.stamina.questsTaken.push(id);
  } catch { }
  let v = null;
  try { v = questView(S2, snapshot, opt); } catch { return none; }
  const c = v && v.chip;
  const f = v && Array.isArray(v.fresh) && v.fresh[0] && !v.fresh[0].waiting ? v.fresh[0] : null;
  const chip = c && !c.waiting ? c.id : null, chipAny = c ? c.id : null, fresh = f ? f.id : null;
  return { chip, chipAny, fresh, screen: fresh || chipAny, live: fresh || chip };
}
export function stepQuests(S, snapshot) {
  const s = snapOf(snapshot);
  const doneIds = doneIdsOf(S);
  const ctx = { doneIds, S };
  /* 「이미 열렸다고 말한 것」 — `_` 라 세이브에 안 실린다(§상태를 안 늘린다) */
  if (!Array.isArray(S._questOpen)) S._questOpen = [];
  const opened = [], finished = [], events = [];
  /* ★★ 2026-11-01 총괄 D100 ③ — 닫힘 먼저(§closeVarieQuests) · 닫은 날 한 번 사건(plan 대사 oneroomVarieClosed · pots 0 이면 씨앗 길 갈래) */
  const closedNow = closeVarieQuests(S, s);
  if (closedNow.length) { for (const id of closedNow) doneIds.push(id);
    events.push({ id: 'oneroom_varie_closed', pots: Number.isFinite(s.monsteraPots) ? s.monsteraPots : null, closed: closedNow.slice() }); }
  /* ★★★ 2026-08-17 — **이미 해 놓은 줄은 그 자리에서 끝난다** (박사님: *"퀘스트 나오기 전
       이미 달성했으면 자동 완료되게 해줘 (예를 들면 시루 8개 늘리기)"*)
     ══════════════════════════════════════════════════════════════════
     ⚠ 여는 것과 끝내는 것은 원래도 **한 걸음 안에서** 다 봤다. 문제는 **사슬**이었다:
       ⓑ 는 ⓐ 가 끝나야 열리는데, `doneIds` 를 맨 위에서 **한 번만** 읽으므로 ⓐ 가
       이번 걸음에 끝나도 ⓑ 는 **다음 걸음**에야 열린다. 걸음은 하루에 한 번이다.
       ⇒ 시루를 여덟 개까지 늘려 놓고 뒤늦게 사슬에 닿으면 **하루에 한 줄씩** 풀렸다.
     ⇒ **더 안 바뀔 때까지 돈다.** 이번 걸음에 끝난 것을 「끝난 것」으로 치고 다시 본다.
     ⚠ 천장을 둔다 — 규칙이 서로를 여는 고리를 만들면 여기서 영영 돈다. 줄 수만큼이면
       충분하고(한 바퀴에 적어도 하나는 끝나야 다음 바퀴가 있다), 넘으면 그건 고장이다.
     ⚠ 사람이 보는 순서는 안 바뀐다 — 「열렸다」가 먼저 실리고 「끝났다」가 뒤에 실린다. */
  const doneNow = new Set(doneIds);
  /* ★★ 2026-09-06 ([plan] plan-after-setup-steps ⓒ · 「한 번에 하나」) — **한 걸음(하루)에 새로 여는 줄은 하나다.**
     실측(probe_longwalk 80일): d45 에 first_cut·buy_lamp·varie_bright·leaf_three «넷»이 한 날 떴다(잎 두 장 = 가을 진입).
     ⇒ 첫 플레이 사슬(FIRST_PLAY_CHAIN_IDS · 놓기→물→첫 수확→… 가르침의 걸음)은 예외로 같은 날 잇고, 그 밖의 새 열림은
       하루 하나 — 차례는 OPEN_PRIORITY(등이 곧 길 → 잎 2 → 잎 3 → 무늬), 나머지는 정의 순서. 미뤄진 줄은 opens 가 참인 채
       남으므로 «다음 걸음»에 저절로 선다. 열린 날(questsOpenedOn)도 그날로 적힌다. 값 아님 — 차례. */
  const OPEN_PRIORITY = ['buy_lamp', 'first_cut', 'leaf_three', 'varie_bright'];
  const rankOf = id => { const i = OPEN_PRIORITY.indexOf(id); return i < 0 ? OPEN_PRIORITY.length + QUESTS.findIndex(x => x.id === id) : i; };
  /* ★ 실측(6판): d44 에 first_cut·varie_bright·leaf_three 셋이 «같은 날» 떴다 — stepQuests 는 하루에 «여러 번» 불리므로(놓기·거두기 뒤마다)
     «부름»이 아니라 «날»로 세야 한다. 오늘 이미 연 사슬 밖 줄(questsOpenedOn == 오늘)을 먼저 센다. */
  let openedFree = (() => { try {
    const on = (S.stamina && S.stamina.questsOpenedOn) || {};
    return Object.entries(on).filter(([id, d]) => d === s.day && !FIRST_PLAY_CHAIN_IDS.includes(id)).length;
  } catch { return 0; } })();
  const deferred = new Set();               // 이 걸음에 미룬 줄 — 같은 걸음의 다음 바퀴에서도 안 연다
  /* ★ 2026-10-23 [plan] D78(core 실측) — **이미 열렸던 줄을 «다시 여는» 것은 하루 몫을 안 쓴다.**
       `_questOpen` 은 세이브에 안 실려 다시 켜면 빈다 → 전에 열린 곁줄이 «새 열림» 후보로 하루 하나 몫을 다퉜고,
       그날 다른 줄이 먼저 열리면 미뤄져 «끝» 판정까지 하루씩 밀렸다(ca_unfurl 끝 2일 · __questSnap caSaved true 인데 finished [] ·
       그날 shop_town 이 열려 openedFree 1). 같은 날 다시 켜면 오늘 연 줄이 «오늘 연 수»에 이미 들어 있어 제 몫에 밀려 사라지기도 했다.
     ⇒ 열린 날(stamina.questsOpenedOn · 세이브에 실림)이 적힌 줄은 «다시 여는 것» — 몫을 안 쓰고 안 미룬다(차례는 처음 열 때 이미 지켰다).
       «새로 여는» 줄의 하루 하나는 그대로다. */
  const openedBefore = id => { try { const on = S.stamina && S.stamina.questsOpenedOn; return !!on && on[id] != null; } catch { return false; } };
  for (let round = 0; round <= QUESTS.length; round++) {
    let changed = false;
    const ctx2 = { doneIds: [...doneNow], S };
    /* 이 바퀴에 «새로 열릴 수 있는» 줄을 먼저 모아 차례를 매긴다 — 정의 순서대로 열면 차례가 못 선다 */
    const cands = [];
    for (const q of QUESTS) {
      if (doneNow.has(q.id) || S._questOpen.includes(q.id) || deferred.has(q.id)) continue;
      if (!questRoomOk(q, s)) continue;          /* ★ 2026-10-07 — 다른 방의 줄은 안 연다 */
      let isOpen = false;
      try { isOpen = !!q.opens(s, { ...ctx2, q }); } catch { isOpen = false; }
      if (isOpen) cands.push(q);
    }
    cands.sort((a, b) => rankOf(a.id) - rankOf(b.id));
    const allowed = new Set();
    for (const q of cands) {
      if (FIRST_PLAY_CHAIN_IDS.includes(q.id) || openedBefore(q.id)) { allowed.add(q.id); continue; }
      if (openedFree < 1) { allowed.add(q.id); openedFree++; } else deferred.add(q.id);
    }
    for (const q of QUESTS) {
      if (doneNow.has(q.id)) continue;
      if (!questRoomOk(q, s)) continue;          /* ★ 2026-10-07 — 다른 방의 줄은 안 열고 안 끝낸다 */
      let isOpen = false;
      try { isOpen = !!q.opens(s, { ...ctx2, q }); } catch { isOpen = false; }
      if (!isOpen) continue;
      if (!S._questOpen.includes(q.id) && !allowed.has(q.id)) continue;   /* ★ 미룬 줄 — 이 걸음엔 안 연다(끝남 판정도 다음 걸음) */
      if (!S._questOpen.includes(q.id)) {
        S._questOpen.push(q.id);
        /* ★ 2026-09-02 — «열린 날»을 적는다(stamina.questsOpenedOn · 세이브에 실린다). 한 번 적으면 안 바꾼다 —
           다시 켜서 _questOpen 이 비어도 «처음 열린 날»이 남아야 독촉이 「며칠째」를 안 잊는다. */
        try {
          if (S.stamina && Number.isFinite(s.day)) {
            if (!S.stamina.questsOpenedOn || typeof S.stamina.questsOpenedOn !== 'object') S.stamina.questsOpenedOn = {};
            if (S.stamina.questsOpenedOn[q.id] == null) S.stamina.questsOpenedOn[q.id] = s.day;
          }
        } catch { }
        opened.push(q.id);
        { const k = keptOf(q, s);   /* ★ D85 ③ — 간판 한 자리면 «몫도 한다» 글 · 사건에 kept */
          /* ★ 12-16 A6 ㉠(plan 45c35fa1 §1) — order_seed 는 열리는 그 순간의 콩 씨앗(가진 것 · 오는 것)을 싣는다 — 여는 대사가 «봉지가 비었어»를 거짓으로 안 말하게(dialogue §scriptOf) */
          const seed = q.id !== 'order_seed' ? null : ((+s.seedStock || 0) > 0 ? 'have' : s.seedOrdered ? 'coming' : null);
          events.push({ id: 'quest_opened', questId: q.id, ko: k ? q.kept.ko : q.ko, todo: questTodo(q, s), ...(k ? { kept: true } : {}), ...(seed ? { seed } : {}) }); }
        changed = true;
      }
      let isDone = false;
      try { isDone = !!q.done(s, { ...ctx2, q }); } catch { isDone = false; }
      if (isDone) {
        doneNow.add(q.id);
        finished.push(q.id);
        { const k = keptOf(q, s);
          events.push({ id: 'quest_done', questId: q.id, ko: k ? q.kept.ko : q.ko, todo: questTodo(q, s), ...(k ? { kept: true } : {}) }); }
        changed = true;
      }
    }
    if (!changed) break;
  }
  return { opened, finished, events };
}
