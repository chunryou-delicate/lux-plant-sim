/* ============================================================
   game/loop.js — 턴 진행 (core 소유)
   ------------------------------------------------------------
   이 파일만 읽으면 하루에 무슨 일이 일어나는지 다 보이게 둔다.

   nextDay(S):
     1. S.day++
     2. 날씨·계절            skyFor(day, mode)        ← weather.js (코어가 따로 굴리지 않는다)
     3. 조도 계산            buildDailyLight(...)     ← house
     4. ★ 계약 검증          NaN·음수·밴드            ← 지시 5-3
     5. 개체별 빛 전달       setDailyLight(dli)       ← growth · null 도 반드시 넘긴다
     6. 하루 진행            advanceTo(달력+1)         ← growth · 형태는 빛이 될 때만 쌓인다
     7. 화면 갱신            (ui.js)

   ★ 없는 단계: 고사·수확·지출.
     고사·활력은 **취소·보류**다(2026-08-02). 코어는 판정도 표시도 하지 않는다.
     band === 'critical' 로 죽이는 코드는 절대 넣지 않는다 —
     반지하 산세는 맑음↔흐림으로 밴드를 매일 오가므로 하루로 죽이면 운으로 죽는다.

   ★★ 이 파일은 UI를 모른다 (밸런스 자동 시뮬 대비, 2026-08-01)
     document·window·DOM을 쓰지 않는다. 화면 갱신은 호출부(game.html)가 한다.
     바깥과 닿는 곳은 인자 `io` 두 개뿐이다 — 이걸 바꿔 끼우면 헤드리스로 돈다.

       io.light  { daily(day, S) -> {report, sky, check},  room, thresholdsOf(), dliOfSlot() }
                   브라우저: light_adapter (buildHouse + THREE)
                   헤드리스: room_profile.createProfileLight (THREE 없음)
       io.growth { setDailyLight(dli), advanceTo(day), calendarDay(), growthDays(), growthBlocked() }
                   ⚠ setGrowth(점프)는 개체 도착 때 1회뿐 — 일일 루프에서 부르지 않는다
                   브라우저: growth_adapter (plant_grow.html iframe)
                   헤드리스: sim.nullGrowth — ⚠ 진짜 생장이 아니다(sim.js 주석 참고)

     S는 제자리에서 바뀌고 그대로 반환된다. 호출부는 반환값을 쓰면 된다.
============================================================ */
import { givePlant, pot0, rehomePot, reseatAllOnSlots, pushLog,
         potWaterStatus, waterPot,
         /* ★ 여러 그루 (2026-08-15) — 화분 ↔ 생장 창의 그루를 잇는 이름과 화분별 빛 이력 */
         growthIdOf, MAIN_GROWTH_ID, potHist, syncPotLead, selectLeadPlant,
         monsteraPaceOf } from './state.js';   /* ★ 12-16 몬스테라 배수(state §몬스테라 배수) */
import {
  advanceBeansproutDay,
  beansproutHarvestStatus,
  beansproutReady,
  beansproutWaterStatus,
  harvestBeansprout,
  waterBeansprout,
  eatFromPantry,
  /* ★ 2026-08-16 · 그램 표기는 한 곳에서만 만든다 (first_play §그램) */
  formatGram,
  cropDliFromReport,
  cropKindOf,
  cropSites,
  FIRST_PLAY_ASSETS,
  FIRST_PLAY_COMPLETE_PHASE_ID,
  firstPlayEventsOf,
  firstPlayNextEvent,
  firstPlaySnapshot,
  markMonsteraArrived,
  markMonsteraPhase,
  monsteraArrivalDue,
  /* ★ 「방에 선 시루」를 묻는 유일한 창구 — 자리 사본(site.slotId)을 판단에 쓰지 않기 위한 것 */
  placedCropPots,
  slotFitsDiameter
} from './first_play.js';
import { canMoveOut, createTutorialState, LEARNING, tutorialDay, noteLearning,
         stepVarieGrant ,
         /* ★ 2026-08-24 — 무늬 잎을 낸 적(이사 둘째 축) */
         noteVarieLeaf,
         /* ★ 2026-10-31 총괄 D90 ③ — 이레 지갑 */
         walletWeekStep } from './tutorial.js';
import { dliFromContract } from './growth_adapter.js';
import { headroomCheck, PLANT_POT_D_REF } from './headroom.js';
import { rehomeCuttings, stepCuttings, cuttableNow, cutBlockedReason } from './propagation.js';
import { stepShop, stepMarket } from './shop.js';
import { isProloguePot } from './shop.js';   /* ★ 12-26 y12 — §bjVarieWaitOf */
import { stepSpecies, speciesKnown, speciesRules } from './species.js';   /* ★ 2026-10-09 D45 — 새 두 종의 하루(§stepSpeciesOfTurn) */
import { stepShopJob } from './job_shop.js';   /* ★ 2026-10-10 D59 — 식물 가게 하루(주문 · 기한) */
import { stepCareJob } from './job_care.js';   /* ★ 2026-10-24 B — 식물 돌봄 하루(맡김 · 나음 · 기한) */
import { stepBreedJob } from './job_breed.js';   /* ★ 2026-10-24 C — 무늬 육종 하루(표본 · 재현 · 끝맺음) */
import { creditShopOrder } from './shop.js';
/* ★ 2026-10-08 [plan] 지도 13 — turn.cropNow(콩 씨앗 재고 · 빈 시루)를 짓는 데 쓴다(§attachEvents) */
import { stockOf as shopStockOf } from './shop.js';
import { cropPotList as cropPotListNow } from './first_play.js';
import { pantryLotsOf } from './first_play.js';   /* ★ D35 — 반찬가게가 가져갈 곳간 꾸러미(§neighborOrderStep) */
/* 체력 — 하루에 돌볼 수 있는 양. 규칙은 전부 그쪽 모듈이 갖는다(docs/stamina.md) */
import { resetDay, spend as spendStamina, canAct as canActStamina,
         staminaView, staminaError } from './stamina.js';
import { weekStats, WEATHER_P } from '../engine/weather.js';
import { judgeDLI } from '../engine/daily_light.js';
/* ★ 퀘스트가 아는 문턱을 읽으려고 부른다(§cropEnough). quest.js 는 loop 을 안 부르므로 순환이 아니다 */
import { QUESTS } from './quest.js';
/* ★ 2026-10-08 — 둘째 잎 기다림 «상태 줄»의 칸([plan] plan-leafwait ③ · turn.leafWait) */
import { readLeafNow, stepLeafWatch } from './leaf_wait.js';
import { stepBanjihaEvents } from './events_banjiha.js';   /* ★ 2026-10-31 D96 반지하 사건 첫 묶음 */
import { diaryCloseDay, diaryTurn, diaryHarvestCounts, diaryNoteHarvest } from './diary.js';   /* ★ 12-15 F2 자취 일기(하루 한 줄 · 값 0) */

/* ══ 걷는 속도 — 밝기가 「품질」만이 아니라 「속도」도 정한다 (2026-08-05 박사님 확정) ══
   ------------------------------------------------------------------------------
   그 전까지 밝기는 **켜짐/꺼짐 두 값**이었다. 7일평균이 min(3.0) 위면 달력 하루가 그대로
   생장 하루였고 아래면 0 이었다. 그래서 DLI 3.77 과 12.0 이 **둘 다 잎당 72일**이었고,
   식물등 25,000원이 사는 것은 잔액 −25,000원뿐이었다(test_balance_routes ①-1).

   ★★ 전역 생장 곡선은 **한 글자도 안 건드린다.**
     plant_grow.html 의 `GROWTH +1` · 143 · 146 · `spawnStep` · `matSpan` · `timeCurve` 는 정본이고
     첫 플레이 재현이 거기 걸려 있다. 여기서 바꾸는 것은 **그 곡선 위를 걷는 속도**뿐이다 —
     "달력 하루가 생장일 몇 일어치인가". 곡선은 그대로 두고 걷는 사람만 빨라진다.

   ★ 왜 이 자리인가
     ① `advanceTo(달력+1)` 를 부르는 곳이 여기 하나뿐이다. 다른 자리에서 속도를 걸면
        누가 하루를 늘렸는지 코어 밖에서는 못 읽는다.
     ② `setDailyLight` → `S.dliHist.push` 가 여기서 **1:1** 로 쌓인다. 그 짝이 곧
        세이브 재생(save.restoreGrowth)의 입력이라, 여기서 늘리면 재생도 같이 늘어난다.

   ★★★ 왜 **빠르게** 하고 느리게 하지 않았나 — 이게 이 설계의 핵심이고, 되돌리기 쉬운 자리다.
     처음엔 반대로 만들었다: `best` 를 1.0 에 두고 `slow` 를 0.7 로 내려 **어두우면 하루를 거른다.**
     실측에서 두 가지가 깨졌다.
       ① **세이브가 안 맞는다.** `save.restoreGrowth` 는 `dliHist` 를 한 칸당 `advanceTo` 한 번으로
          되밟는다(save.js §growth). 코어가 하루를 걸러도 재생은 안 거르므로,
          **저장 53일 → 복원 57일** 이 된다(test_save H). 거르는 쪽은 코어가 삼킨 하루를
          이력에 남길 방법이 없다 — 늘리는 쪽은 `setDailyLight` 를 한 번 더 부르는 것이
          곧 이력 한 칸이라 **재생이 저절로 같아진다.**
       ② **A 경로(등 없이)가 죽는다.** slow 0.7 로 반지하 창턱(=slow 밴드)을 늦추면
          이사 성공률이 78% → 21% 로 떨어진다(test_banjiha_routes G-2b). 창턱이 곧 첫 플레이
          자리라 튜토 전체가 같이 느려진다. story_arc §2 가 A 를 "표준"이라 부르는 한 이건 못 쓴다.
     그래서 **기준선을 slow 에 둔다** — 지금까지의 속도가 곧 "겨우 자라는 속도"였다고 읽고,
     밝은 자리에서 그보다 빨라지게 한다. A 는 한 걸음도 안 바뀌고 B 만 빨라진다.

   ★ 그래서 계수는 **1.0 이 바닥**이다. 1 아래 값은 안 받는다(`source:'unsupported'` 로 알린다) —
     받으려면 save.js 의 재생도 같은 규칙을 알아야 하고, 그 파일은 이 창 소유가 아니다.
   ⚠ 알려진 흠 — 빠른 날은 `dliHist` 가 하루에 두 칸 쌓여서 `hist.length !== daysPlanted` 가 된다.
     `save.restoreGrowth` 는 그걸 "중간에 깨진 턴"으로 읽고 경고를 한 줄 남긴다. 재생 자체는
     정확하다(칸마다 하루씩 되밟으므로). 그 한 줄은 save.js 소유라 여기서 못 고친다 —
     docs/handoff/growthspeed-to-plan.md 에 넘겨 뒀다.

   ★ 숫자는 여기 없다. 정본은 `data/growth_tuning.json` 의 `growth_speed.by_band` 다.
     못 읽으면 **1.0(=예전 그대로)** 으로 돈다. 조용히 다른 밸런스로 굴리지 않으려고
     그 사실을 `turn.growthSpeed.source` 에 실어 보낸다(화면·검사가 읽는다).

   ★ 밴드는 **베끼지 않는다.** 경계 판정은 조도 정본인 `judgeDLI`(engine/daily_light.js)를 그대로 쓴다.
     plant_grow 의 `bandOf` 와 같은 표라야 하고(그쪽 주석도 그렇게 적혀 있다),
     `tools/test_growth_speed.mjs` 가 두 함수의 답이 같은지 매번 확인한다.
     ⚠ `io.growth.bandOf` 를 안 쓰는 이유 — 헤드리스 하네스들이 그 창구를 안 낸다.
       있으면 쓰고 없으면 딴 길로 가면, **게임과 검사가 서로 다른 규칙으로 도는** 상태가 된다.
============================================================================== */
let GROWTH_SPEED = null;
try {
  const m = await import('../../data/growth_tuning.json', { with: { type: 'json' } });
  GROWTH_SPEED = (m && m.default && m.default.growth_speed) || null;
} catch { GROWTH_SPEED = null; }     // file:// · 옛 런타임 — 1.0 으로 돈다(아래 source 로 알린다)

/* 하루에 걸을 수 있는 생장일의 천장. 곡선을 두 배 넘게 건너뛰면 그건 '속도'가 아니라
   '다른 곡선'이다 — 성숙 굴림·잎 건강도 그만큼 몰아서 돈다. 늘리기 전에 반드시 재 볼 것. */
export const GROWTH_STEPS_MAX = 2;

/* 오늘의 걷는 속도. **판정만** 한다 — 상태를 안 건드린다(검사가 이 함수만 따로 부를 수 있게).
   dli7 은 growth 가 실제로 쓴 7일 평균이다. 오늘 값이 아니라 평균을 보는 이유는
   정지 판정(growthBlockReason)·갈라짐(calcMatureProb)이 전부 7일 평균을 보기 때문이다 —
   축이 둘이면 "왜 오늘은 자랐는데 갈라지진 않지"가 설명이 안 된다.

   source 는 **왜 그 값이 됐는가**다. 조용히 1.0 으로 돌아가는 경우를 화면·검사가 구분해야 한다.
     tuning      정본 표에서 읽었다
     default     표가 없거나(못 읽음) 그 밴드에 값이 없다 — 예전 그대로 돈다
     unknown     빛·임계값을 못 읽었다 — 모르는 것으로 벌하지 않는다
     unsupported 표에 1 미만이 적혀 있다. 세이브 재생이 못 따라오므로 안 받는다(위 §왜 빠르게) */
/* ★ 12-16 몬스테라 배수(state §몬스테라 배수) — `pace` 를 표 값에 곱하고 천장도 GROWTH_STEPS_MAX × pace.
     표에서 못 읽은 날(default · unknown · unsupported — 0 인 정지 밴드 포함)은 곱하지 않는다(growth 재기 patch_pace 와 같은 셈).
     ⚠ pace 1 이면 m×1 = m · 2×1 = 2 — 예전과 한 글자도 안 다른 값이다 */
export function growthSpeedOf(dli7, th, pace = 1) {
  const k = monsteraPaceOf(pace);
  const table = GROWTH_SPEED && GROWTH_SPEED.by_band;
  if (!table) return { band: null, mult: 1, source: 'default' };
  if (!th || typeof dli7 !== 'number' || !isFinite(dli7))
    return { band: null, mult: 1, source: 'unknown' };
  const band = judgeDLI(dli7, th).band;
  const m = table[band];
  if (typeof m !== 'number' || !isFinite(m)) return { band, mult: 1, source: 'default' };
  if (m < 1) return { band, mult: 1, source: 'unsupported' };
  return { band, mult: Math.min(m * k, GROWTH_STEPS_MAX * k), source: 'tuning' };
}

/* 오늘 몇 걸음인가. 소수점은 `S._growthCredit` 에 쌓아 두고 1 이 모이는 날 한 걸음 더 간다.
   ⚠ `_` 로 시작한다 = **세이브에 안 남는다**(save.js 화이트리스트와 같은 규칙).
     다시 켜면 0 부터 모으므로 최대 한 걸음이 늦어질 뿐 어긋나지는 않는다. */
/* ★ 적립통은 **그루마다**다 (2026-08-15 다개체). 예전엔 `S._growthCredit` 하나였는데,
   그러면 밝은 그루가 모은 소수점으로 **어두운 그루가 한 걸음 더 가는** 일이 난다.
   한 그루짜리 판에서는 값이 놓인 자리만 바뀔 뿐 계산은 한 글자도 안 달라진다. */
function growthStepsOf(holder, mult, cap = GROWTH_STEPS_MAX) {   /* ★ 12-16 — cap = 천장 × 몬스테라 배수 */
  const S = holder;                       // 적립통을 든 것(화분). 옛 호출부는 S 를 넘겼다
  const credit = (S._growthCredit || 0) + mult;
  const steps = Math.min(cap, Math.floor(credit + 1e-9));
  S._growthCredit = credit - steps;
  return Math.max(1, steps);         // 자랄 수 있는 날은 최소 한 걸음. 코어는 하루를 삼키지 않는다
}

/* ============================================================
   ★ 단계 스키마 검증 (2026-08-02 신설)
   ------------------------------------------------------------
   예전엔 `growthPhase()` 가 **무엇을 돌려주든** 그대로 실어 보냈다. 던질 때만 막았다.
   그래서 `null` 을 돌려주면 아무도 안 막고 Day 4 수확·도착이 그대로 확정된 다음,
   `markMonsteraPhase` 가 `!phase` 에서 조용히 no-op 해서
   **monstera.growthPhase === null · completed === false** 인 회차가 남았다 —
   "말린 새순을 못 봤다"가 아니라 **"봤는지 아무도 모른다"** 가 된다.
   화면에도 '단계 정보 없음'만 뜨고 오류는 어디에도 없다. 그 유형을 여기서 끊는다.

   ★ 무엇을 **안** 보는가 — `phaseId` 가 **무슨 값인지는 보지 않는다.**
     단계 이름·개수·순서·경계는 growth 소유다(plant_grow.html `phaseAt`).
     코어가 허용 목록을 들면 growth 가 단계를 하나 늘리는 순간 **오류 없이 틀린 판정**이 난다 —
     first_play.js 의 phaseKo 주석과 똑같은 이유다. 여기서 보는 건 **모양뿐**이다.
     `phaseKo`·`nextPhaseId` 도 안 본다: 옛 growth 는 안 내고(=정보 없음),
     markMonsteraPhase 가 키로 대체한다. 없다고 진행을 무를 값이 아니다.

   보는 것은 세 가지 — 이게 없으면 **읽었다고 말할 수 없는** 최소치다.
     ① 단계 객체인가            (null·배열·문자열·숫자 전부 실패)
     ② phaseId 가 빈 문자열이 아닌 문자열인가   (완료 판정의 열쇠)
     ③ progress01 이 0..1 안의 유한한 숫자인가  (게이지·"형태가 올랐나" 판정의 축)
============================================================ */
function showVal(v) {
  if (typeof v === 'string') return `"${v}"`;
  if (v === null || v === undefined || typeof v === 'number' ||
      typeof v === 'boolean' || typeof v === 'bigint') return String(v);
  if (Array.isArray(v)) return '배열';
  return typeof v === 'function' ? '함수' : Object.prototype.toString.call(v);
}

/* 모양이 맞으면 null, 틀리면 **사람이 읽을 수 있는 사유**를 돌려준다.
   사유에 실제 값을 넣는다 — "스키마 위반"만 뜨면 growth 쪽에서 뭘 고칠지 모른다. */
export function phaseSchemaError(phase) {
  if (phase === null || typeof phase !== 'object' || Array.isArray(phase))
    return `growthPhase() 가 단계 객체를 내지 않았습니다 — ${showVal(phase)}`;
  if (typeof phase.phaseId !== 'string' || phase.phaseId.trim() === '')
    return `growthPhase().phaseId 가 비어 있지 않은 문자열이 아닙니다 — ${showVal(phase.phaseId)}`;
  if (typeof phase.progress01 !== 'number' || !Number.isFinite(phase.progress01))
    return `growthPhase().progress01 이 유한한 숫자가 아닙니다 — ${showVal(phase.progress01)}`;
  if (phase.progress01 < 0 || phase.progress01 > 1)
    return `growthPhase().progress01 이 0..1 밖입니다 — ${phase.progress01}`;
  return null;
}

/* 단계 표시를 읽는 유일한 창구. **표시 계약**이라 실패해도 진행을 무르지 않는다 —
   다만 조용히 null 로 숨기지 않고 사유를 같이 낸다(호출부가 라벨을 띄운다).
   growth 가 phaseKo 를 안 내는 옛 버전이면 markMonsteraPhase 가 키를 그대로 쓴다.

   ★ 던진 예외와 **모양이 틀린 반환값**을 같은 등급으로 다룬다 (2026-08-02).
     호출부는 `error` 만 보면 된다 — "던졌나 / 이상한 걸 돌려줬나"를 나눠 물을 필요가 없다. */
export function phaseOf(io, S) {
  if (!io.growth || typeof io.growth.growthPhase !== 'function')
    return { phase: null, error: null };            // 계약 자체가 없는 경우는 '정보 없음'
  let phase;
  try { phase = io.growth.growthPhase(); }
  catch (e) { return { phase: null, error: e.message }; }
  const bad = phaseSchemaError(phase);
  /* ★ 모양이 틀리면 값을 **버린다.** 반쪽짜리 단계를 실어 보내면 markMonsteraPhase 가
     phaseId 만 보고 완료를 찍거나, UI 가 NaN% 게이지를 그린다 — 둘 다 조용히 틀린다. */
  return bad ? { phase: null, error: bad } : { phase, error: null };
}

/* ══ 반지하 튜토리얼 (2026-08-03) ═══════════════════════════════════════
   첫 플레이가 끝난 뒤부터 원룸 이사까지. 규칙은 tutorial.js 가 갖고, 여기서는
   **턴 결과를 그 규칙에 넘겨주기만** 한다 — 코어가 살림 규칙을 또 갖지 않게.
   ★조용히 실패하지 않는다. 튜토가 터져도 하루는 이미 갔으므로 turn 에 실어 보낸다. */
/* "자라기 시작하는 최소 빛". 코어가 숫자를 갖지 않는다 — 임계값 정본은 growth·house 소유다. */
function minDliOf(io) {
  try {
    const t = io.light && io.light.thresholdsOf ? io.light.thresholdsOf() : null;
    if (t && typeof t.min === 'number') return t.min;
  } catch { /* 정본을 못 읽으면 판정을 안 한다 — 지어낸 값으로 배웠다고 하면 안 된다 */ }
  return null;
}
/* ══ 머리공간 정지 (2026-08-03 신설) ══════════════════════════════════
   ★ 박사님 확정: "단수가 낮은 곳에서는 어느 크기 되면 더이상 안자라게 해서,
     위가 뚫린 방바닥이나 단수 높이가 큰 곳으로 가거나 해야 자라도록 하자.
     그리고 그게 싫으면 삽수를 하는 형태로."

   규칙과 기하는 headroom.js 가 갖는다(docs/headroom.md 가 정본). 여기서는
   **오늘 진행을 걸지 말지만** 정한다 — 루프가 기하를 또 갖지 않게.

   ★ 빛 부족 정지와 **다른 사유**다. 섞으면 처방이 정반대가 된다 —
     빛 부족은 "등을 켜라", 머리공간은 "자리를 옮기거나 삽수를 해라".
     그래서 turn 에도 따로 실린다(growthBlocked ≠ headroomBlocked).
   ★ 못 재면 막지 않는다. 정적 프로파일 경로(room_profile)에는 방 치수·차폐체가 없다 —
     근거 없이 멈추면 아무도 못 고치는 진행 불가가 된다(headroom.blockedBy known:false). */
function headroomOfTurn(S, io, p) {
  if (!p || !p.at) return null;                       // 좌표를 모르는 옛 화분은 판정하지 않는다
  const room = (io.light && io.light.room) || null;
  if (!room) return null;
  /* 화분 지름은 자리 한도 안에서 정해진다 — room_view 의 `min(MONSTERA_POT_D, 자리한도)` 와 같다.
     지름이 작아지면 그루 전체가 같이 작아지므로 머리공간 판정도 같이 느슨해져야 한다. */
  const slot = (room.slots || []).find(s => s.slotId === p.slotId);
  const lim = slot && Number.isFinite(slot.maxPotD) ? slot.maxPotD : PLANT_POT_D_REF;
  try {
    return headroomCheck(p.at, io.growth.growthDays(), {
      size: room.size,
      occluders: (room.built && room.built.occluders) || [],
      slots: room.slots || [],
      potD: Math.min(PLANT_POT_D_REF, lim)
    });
  } catch (e) {
    pushLog(S, '⚠ 머리공간을 재지 못했습니다 — ' + e.message);
    return null;
  }
}

/* ══ 삽수 (2026-08-03) ═════════════════════════════════════════════════
   규칙과 수치는 propagation.js 가 갖는다(docs/propagation.md 가 정본). 여기서는
   **하루를 한 번 넘겨주기만** 한다 — 루프가 번식 규칙을 또 갖지 않게.
   ★ 삽수는 growth 를 안 쓴다. 형태 계약(setDailyLight·advanceTo)을 타지 않으므로
     생장 창이 죽어 있어도 삽수는 정상으로 돈다 — 그게 맞다(뿌리내림은 빛과 무관).
   ★조용히 실패하지 않는다. 삽수가 터져도 하루는 이미 갔으므로 turn 에 실어 보낸다. */
/* ★ 삽수 자리의 빛 — **판정은 코어가 안 한다** (2026-08-04 삽수 생장).
   그 자리 DLI 는 조도 계약이 갖고, "그 빛이면 자라나"는 growth 의 밴드가 갖는다.
   코어는 둘을 이어 주기만 한다. 밴드 이름을 코어가 베끼면 growth 가 문턱을 바꾸는 날
   **오류 없이 틀린 판정**이 된다(삽수만 조용히 안 자란다).
   ⚠ 못 재면 `null` 을 낸다 — 0 으로도 "자란다"로도 메꾸지 않는다. 모르면 안 자란다.

   ★★ 2026-08-17 — **이 밴드가 하는 일이 하나 늘었다.** 예전에는 「오늘 잎이 자라나」만
     정했는데, 이제 **무늬 삽수의 새 잎 무늬율(20/50/80%)도 이 밴드가 정한다**
     (`propagation.js §③` · `VARIE_LIGHT_BANDS`). 판정은 여전히 저쪽이 하고 여기는 밴드만
     넘긴다 — 코어가 문턱을 베끼지 않는다는 규칙은 그대로다.
   ★ 아래 `NO_GROW_BANDS` 세 이름이 그쪽 「어두움」과 **같은 묶음**이다. 새 문턱을 안 만들려고
     일부러 같은 금을 썼다. ⚠ 여기를 고치면 무늬 확률도 같이 움직인다. */
export const NO_GROW_BANDS = new Set(['critical', 'poor', 'stagnant']);   /* ★ 2026-10-08 export — 화면의 «놓는 순간 빛 경고»(game.html §darkPlaceWarn)가 같은 자를 쓴다 */

/* ══════════════════════════════════════════════════════════════════════════
   ★★★ **자리의 밝기를 물을 때 넘기는 것** — 한 곳에서 짓는다 (2026-08-09)
   ------------------------------------------------------------
   ⚠⚠ 이게 없어서 사고가 났다. `io.light.dliOfSlot(ref, opt)` 는 `opt` 에서
     **날씨·계절·등 개수·켜 둔 시간**을 받는다. 화분 쪽은 네 개를 다 넘겼는데
     삽수 쪽은 `{}` 를 넘겼다(이 함수가 생기기 전 `loop.js:285`).
     ⇒ **삽수와 그걸로 키운 새 모주는 식물등 빛을 아예 못 받았다.**
       등 밑 선반(`banjiha-etagere:7`)이 DLI 11.82 인데 삽수한테는 0.48 로 재졌다 — **25배**.
       몸스테라 최소 DLI 가 3 이니 등 밑에 두고도 영영 안 자랏다.

   ★ 그래서 베끼지 않고 **한 곳에서 짓는다.** 두 부르는 데가 서로 다른 일을 하므로
     (하나는 「오늘」, 하나는 「그 날씨라면」) 함수를 통째로 묶을 수는 없고,
     **옵션을 짓는 일**을 묶는다. 날씨·계절만 밖에서 넣고 등은 상태가 넣는다.
   ⚠ 칸을 하나 더 받게 되면 **여기만** 고치면 둔 곳이 같이 따라온다. 그것이 이 함수의 전부다. */
export function lightOptsOf(S, sky) {
  return {
    weather: sky && sky.weather,
    season: sky && sky.season,
    lampCount: (S && S.lamps && S.lamps.count) || 0,
    litHours: (S && S.lamps && S.lamps.litHours) || 0
  };
}
function cuttingLightOf(S, io, report) {
  return (c) => {
    const key = c.at ? c : c.slotId;
    if (!key) return null;                       // 자리가 없는 삽수 — 빛을 잴 데가 없다
    let dli = null;
    try {
      /* ★ 2026-08-09 — 화분과 **같은 것을** 넘긴다(§lightOptsOf).
         예전엔 `{}` 를 넘겨 등·날씨·계절이 통째로 빠졌다.
         ⚠ 오늘의 날씨·계절은 **오늘 계약이 쓴 그것**을 그대로 쓴다(`report.sky`) —
           여기서 다시 굴리면 같은 하루에 날씨가 둘이 된다. */
      dli = c.at && io.light && typeof io.light.dliOfSlot === 'function'
        ? io.light.dliOfSlot(c, lightOptsOf(S, report && report.sky))
        : dliFromContract(report, c.slotId);
    } catch { return null; }
    if (typeof dli !== 'number' || !isFinite(dli)) return null;
    let band = null;
    try { const b = io.growth && io.growth.bandOf ? io.growth.bandOf(dli, !!c.variegated) : null;
          band = b && b.band; } catch { band = null; }
    if (!band) return null;                      // growth 가 밴드를 못 내면 판정하지 않는다
    return { dli, band, grows: !NO_GROW_BANDS.has(band) };
  };
}

/* ★ 2026-10-09 D45 — 새 두 종(PP · AL)의 하루. 놓인 그루만 · 빛은 삽수와 같은 길(그 자리 · 오늘 계약의 하늘 · lightOptsOf).
     ⚠ 못 잰 날은 그 그루를 건너뛴다(growth: 0 으로 넘기면 AL 이 «어둠 21일»로 잠든다) — 기록을 남긴다.
     PP 교환 물음도 여기서 난다(대답은 화면 · species §answerPPTrade). 반환 { events, alDormantNow, stepped } | null */
function stepSpeciesOfTurn(S, io, report) {
  try {
    const sky = report && report.sky;
    const season = sky && sky.season;
    if (!season) return null;
    let missed = 0;
    const r = stepSpecies(S, {
      day: S.day, season,
      doneIds: (S.stamina && S.stamina.questsTaken) || [],
      lightOf: (q) => {
        let dli = null;
        try {
          dli = io.light && typeof io.light.dliOfSlot === 'function'
            ? io.light.dliOfSlot(q.at ? q : q.slotId, lightOptsOf(S, sky)) : null;
        } catch { dli = null; }
        if (!(typeof dli === 'number' && isFinite(dli) && dli >= 0)) { missed += 1; return null; }
        return dli;
      },
      /* ★ 2026-10-23 D71 — 자라는 스킨답서스의 받침 높이(growth dropM · 줄기 상한) */
      dropOf: (q) => speciesDropOf(io, q),
      /* ★ D78 — 이 방에 높은 자리가 하나라도 있나(turn.scLowDays · 없으면 귀띔이 할 말이 없다) */
      roomHasHigh: roomHasHighSpot(io)
    });
    if (missed) pushLog(S, `⚠ 새 식물 ${missed}그루의 자리 빛을 못 쟀습니다 — 오늘은 건너뜁니다`);
    if (r.missedDrop) pushLog(S, `⚠ 스킨답서스 ${r.missedDrop}그루의 받침 높이를 못 쟀습니다 — 오늘은 건너뜁니다`);
    for (const e of r.events) if (e && e.ko && e.id !== 'pp_trade_offer') pushLog(S, '🌿 ' + e.ko);
    return r;
  } catch (e) {
    pushLog(S, '⚠ 새 식물 진행 실패 — ' + e.message);
    return { error: e.message, events: [], alDormantNow: false, stepped: 0 };
  }
}

/* ★ 2026-10-23 D71 — 그 자리에서 «늘어지는 줄기가 떨어질 높이»(m · growth dropM) = house 가 자리마다 낸 dropM
     (화분 자리에서 판 끝까지 나가 아래 첫 면 — 없으면 바닥 — 까지 · house.js dropBelow · 2b6cfc5a).
     ⚠ 받침 높이(y)가 아니다 — 투룸 진열대 윗단은 y 0.815 인데 바로 아랫단에 닿아 0.25 만 늘어진다(house 짚음).
     추천 자리면 그 자리 칸(io.light.room.slots[].dropM) · 자유 좌표면 io.light.dropAt(at). 못 찾으면 null(조용히 y 나 0 으로 안 메꾼다) */
export function speciesDropOf(io, q) {
  const d = speciesDropInfoOf(io, q);
  return d ? d.dropM : null;
}
/* 같은 자의 세 칸 — { dropM, edgeM(화분 가운데 → 판 끝 m), dir([dx, dz] · 늘어지는 쪽 월드 방향) } · 그림(growth hang)이 쓴다 */
export function speciesDropInfoOf(io, q) {
  const L = io && io.light;
  const slots = (q && q.slotId && L && L.room && L.room.slots) || [];
  const sl = slots.find(x => x && x.slotId === q.slotId);
  if (sl && Number.isFinite(sl.dropM)) return { dropM: sl.dropM, edgeM: Number.isFinite(sl.dropEdgeM) ? sl.dropEdgeM : null, dir: Array.isArray(sl.dropDir) ? sl.dropDir : null };
  if (q && q.at && L && typeof L.dropAt === 'function') {
    const d = L.dropAt(q.at);
    if (d && Number.isFinite(d.dropM)) return { dropM: d.dropM, edgeM: Number.isFinite(d.edgeM) ? d.edgeM : null, dir: Array.isArray(d.dir) ? d.dir : null };
  }
  return null;
}
/* ★ D78 — 이 방 자리 가운데 «높은 자리»(house dropM ≥ growth high_spot_min_m)가 있나. 규칙이 스킨답서스를 모르거나 자리 높이를 못 세면 false */
function roomHasHighSpot(io) {
  const slots = (io && io.light && io.light.room && io.light.room.slots) || [];
  if (!speciesKnown('scindapsus')) return false;
  const R = speciesRules();
  return typeof R.isHighSpot === 'function' && slots.some(x => x && Number.isFinite(x.dropM) && R.isHighSpot(x.dropM));
}
/* ★ D71 — 오늘 방 자리 [{ slotId, dropM, dli }] — 가게 주문 가드(«높은 자리» · «칼라테아 알맞은 자리» · 줄기 상한 · job_shop §species2Sources).
     빛은 그루와 같은 자(lightOptsOf · 오늘 하늘). 못 세면 null — 그러면 길이·칼라테아 주문을 안 낸다 */
function shopSpotsOf(S, io, sky) {
  const L = io && io.light;
  const slots = (L && L.room && L.room.slots) || [];
  if (!sky || !slots.length || !L || typeof L.dliOfSlot !== 'function') return null;
  const o = lightOptsOf(S, sky);
  return slots.filter(x => x && Number.isFinite(x.dropM)).map(x => {   /* dropM 이 없는 자리는 «모른다» — 셈에 안 넣는다 */
    let dli = null;
    try { dli = L.dliOfSlot(x.slotId, o); } catch { dli = null; }
    return { slotId: x.slotId, dropM: x.dropM, dli: Number.isFinite(dli) ? dli : null };
  });
}

/* ★ 2026-10-24 D82 ③ — 모주(첫 화분 · 자르는 그루)에서 «오늘 자를 수 있는 무늬 마디»가 있나(가게 원천 varieSource · 어려움 무늬 삽수 주문).
     예전 칸(화분 variegated)은 광량 문턱 스위치라 늘 거짓이었다. «무늬 잎이 있기만»으로 열면(10-24 하네스 shop71h 씨앗 10) 어려움 주문이
     1 → 10 건으로 늘고 그중 8 건이 기한을 넘겼다 — 모주의 무늬 잎은 대개 프롤로그 잎(이미 잘렸거나 문에 막힘)이라 «지금 자를 수 있는가»로 잰다.
     자는 cutOpenCountOf 와 같은 손(cuttableNow + cutBlockedReason) · 그중 무늬 잎이 딸린 마디. 첫 화분이 가방에 있거나 못 읽으면 false */
function motherVarieOf(S, io) {
  const p = pot0(S);
  if (!p || (!p.slotId && !p.at) || !io || !io.growth || typeof io.growth.cuttableNodes !== 'function') return false;
  try {
    selectLeadPlant(S, io.growth);
    const nodes = io.growth.cuttableNodes();
    if (!Array.isArray(nodes)) return false;
    let vm = null;
    try { const ls = io.growth.leafState && io.growth.leafState(); if (Array.isArray(ls)) vm = ls.filter(r => r && r.varie && r.matured && !r.dropped).length; }
    catch (e) { vm = null; pushLog(S, '⚠ 모주 잎 상태를 못 읽었습니다 — ' + ((e && e.message) || e)); }
    const opt = { potId: p.id, ...(Number.isInteger(vm) ? { varieMaturedLeaves: vm } : {}) };
    return cuttableNow(S, nodes, { potId: p.id }).some(n => (n.variegatedLeaves || 0) > 0 && !cutBlockedReason(S, nodes, n.nodeId, opt));
  } catch (e) { pushLog(S, '⚠ 모주 무늬 마디를 못 셌습니다 — ' + ((e && e.message) || e)); return false; }
}

/* plan §11 «등 n개» = 등 자리에 «켜진» 식물등 — 빛 계산(light_adapter §rigsOn)과 같은 자: 세운 수를 방 등 자리 수에서 자른다(가게 · 돌봄 같은 자).
   못 세면 세운 수 그대로 + 기록 줄(삼키지 않는다 · 10-24) */
function lampsOnOf(S, io) {
  let n = (S.lamps && S.lamps.count) || 0;
  if (io && io.light && typeof io.light.growLampCount === 'function') {
    try { const rigs = io.light.growLampCount(); if (Number.isFinite(rigs)) n = Math.min(n, rigs); }
    catch (e) { pushLog(S, '⚠ 등 자리 수를 못 셌습니다 — ' + ((e && e.message) || e)); }
  }
  return n;
}

/* ★ 11-03 plan §13 ㉦ — 가게 · 돌봄 원천 ctx 한 곳. 하루 굴림(§nextDay)과 빈 판 글(화면 §boardEmptyKo)이 같은 손으로 센다 — 다르면 «곧»과 «없습니다»가 엇갈린다.
     자리는 getter(쓸 때만 · 한 번) · 등 수는 §lampsOnOf · 모주 무늬 마디는 §motherVarieOf(첫 화분을 꽂은 채 끝남 · state §selectLeadPlant 규약) */
export function shopSourceCtxOf(S, io, sky) {
  const lampsOn = lampsOnOf(S, io);
  let spotsMemo;
  return { cutOpen: (S.cutOpenToday && S.cutOpenToday.n) || 0, lamps: lampsOn, motherVarie: motherVarieOf(S, io),
           get spots() { if (spotsMemo === undefined) spotsMemo = shopSpotsOf(S, io, sky); return spotsMemo; } };
}
export function careSourceCtxOf(S, io) {
  let spots7Memo;
  return { lamps: lampsOnOf(S, io), get spots7() { if (spots7Memo === undefined) spots7Memo = careSpotsOf(S, io); return spots7Memo; } };
}

/* ★ 2026-10-24 B(총괄 D80 ①) — 방 자리 [{ slotId, dropM, dli }] · dli = 그 자리 «오늘부터 7일» 평균(같은 날씨 달력 skyFor · 규칙 avg7 과 같은 자 —
     growth 1584판: 그날 DLI 면 맡김 헛열림 20 · 놓침 174 → 7일 평균 6 · 66). 맡김 굴리는 날에만 센다(getter). 못 세면 null */
export function careSpotsOf(S, io) {
  const L = io && io.light;
  const slots = (L && L.room && L.room.slots) || [];
  if (!slots.length || !L || typeof L.dliOfSlot !== 'function' || typeof L.skyFor !== 'function') return null;
  const opts = [];
  for (let k = 0; k < 7; k++) { let sky = null; try { sky = L.skyFor((S.day ?? 0) + k, S.sim); } catch { sky = null; } if (sky) opts.push(lightOptsOf(S, sky)); }
  if (!opts.length) return null;
  return slots.map(x => {
    let sum = 0, n = 0;
    for (const o of opts) { let d = null; try { d = L.dliOfSlot(x.slotId, o); } catch { d = null; } if (Number.isFinite(d)) { sum += d; n++; } }
    return { slotId: x.slotId, dropM: Number.isFinite(x.dropM) ? x.dropM : null, dli: n ? sum / n : null };
  });
}

function stepCuttingsOfTurn(S, io, report) {
  if (!S.cuttings || !S.cuttings.length) return null;
  try {
    return stepCuttings(S, { log: m => pushLog(S, m),
                             lightOf: report ? cuttingLightOf(S, io, report) : null });
  } catch (e) {
    pushLog(S, '⚠ 삽수 진행 실패 — ' + e.message);
    return { error: e.message, events: [], died: [], warnings: [] };
  }
}

/* ★ 튜토 확정 무늬 — 하루에 한 번 (2026-08-03). 규칙은 tutorial.js 가 갖는다.
   여기서는 **growth 가 낸 값을 그대로 넘겨주기만** 한다 — 루프가 무늬 규칙을 또 갖지 않게.
   ⚠ growth 가 접근자를 안 내면(옛 plant_grow · sim.nullGrowth) 아무것도 안 한다.
     코어가 마디를 지어내면 그 순간 "실제 자란 것을 자른다"가 거짓이 된다. */
/* ★ 프롤로그 보장이 붙은 그 날 딱 한 번 사건을 낸다. 없으면 null.
   ★ 상태를 안 만든다 — growth 가 `leafBirth` 를 들고 있으므로 코어는 「이미 말했나」 한 칸만 든다
     (`S._varieLuckySaid` · `S._growthCredit` 와 같은 코어 임시 칸이다).
   ⚠ 접근자가 없는 옛 plant_grow·헤드리스 하네스에서는 조용히 아무 일도 안 한다 —
     확정 무늬(cuttableNodes)와 같은 규약이다. 지어내지 않는다. */
/* ★★ 2026-08-15 — 보장이 **두 장**이 되면서 이 함수도 여러 장을 낸다(박사님 확정).
   ★ 한 장만 나면 어느 쪽으로 가도 막힌다: 모주에 두면 탈출이 안 열리고, 떼면 모주가 0 이 된다.
     두 장이라야 「한 장은 잘라 꽂고 한 장은 남긴다」가 성립한다 — 그래서 **두 번째 장이
     보이는 날은 다른 사건**이다. 같은 말을 두 번 하면 몬이가 두 번 놀라 어색하다.
   ⚠ 코어는 **이미 말한 잎**만 기억한다(`S._varieLuckySaid` = leafBirth 목록).
     「몇 장이 났나」는 growth 가 안다 — 여기서 다시 세지 않는다. */
function prologueVarieEvents(S, io, stats) {
  if (!S) return [];
  const f = io && io.growth && io.growth.prologueVarie;
  if (typeof f !== 'function') return [];
  let g = null;
  try { g = f.call(io.growth); } catch { return []; }
  if (!g) return [];
  /* 옛 growth 는 `leaves` 를 안 낸다 — 그때는 옛 칸(첫 장)으로 떨어진다. 지어내지 않는다. */
  const leaves = Array.isArray(g.leaves) && g.leaves.length
    ? g.leaves
    : (g.leafBirth == null ? []
       : [{ leafNo: g.leafNo, leafBirth: g.leafBirth,
            shown: ('shown' in g ? g.shown
                    : !!(stats && (stats.variegatedLeaves || 0) > 0)) }]);
  if (!leaves.length) return [];
  if (!Array.isArray(S._varieLuckySaid)) S._varieLuckySaid = [];
  const said = S._varieLuckySaid;
  const out = [];
  for (const l of leaves) {
    if (!l || l.leafBirth == null) continue;
  /* ★★ **무늬가 화면에 보이는 날**을 기다린다 (2026-08-13 · 두 번 재서 고쳤다).
       ① 보장이 붙는 순간은 그 잎의 무늬가 **정해지는** 때(생장점이 생길 때)라
          실측 seed 7 에서 **14일 앞서** 말했다(정해진 날 26 · 잎이 난 날 40).
       ② 잎이 세어지는 날(leafStats)도 아직 이르다 — 그때는 **말린 새순**이라 무늬가
          안 보인다. 실측(seed 92158 · DLI 4.8): 세어지는 유효 70 → 무늬 스킨이 붙는 유효 90.
     ⇒ growth 가 `shown` 으로 그 순간을 낸다(plant_grow §프롤로그 보장). 코어가 성숙도를
       다시 세지 않는다 — 0.22 라는 문턱은 `drawLeafStage` 의 것이고 growth 소유다.
     ⚠ `shown` 을 안 내는 옛 growth 면 잎이 세어진 날로 떨어진다(조용히 안 말하지는 않는다). */
    if ('shown' in l ? !l.shown : !(stats && (stats.variegatedLeaves || 0) > 0)) continue;
    if (said.includes(l.leafBirth)) continue;
    said.push(l.leafBirth);
    /* ★ 첫 장은 「운이 좋았다」, 둘째 장은 **「이제 자를 수 있다」**다.
       둘째 장에서 또 놀라면 어색하고, 무엇보다 그 순간에 달라진 것은 운이 아니라
       **할 수 있는 일**이다 — 한 장은 잘라 꽂고 한 장은 그루에 남는다. */
    if (said.length === 1) {
      /* ⚠ 「흰」을 여기 되돌리지 말 것 (2026-08-30 · 박사님 「무늬가 섞였다로 멘트 바꿔」).
         무늬는 흰 것만이 아니다 — 핑크·오로레아·모브·차콜도 무늬다. 값도 흰 것이 제일
         비싸지 않다(`shop.js` 풀문 여섯 중 흰 계열은 하나다). 대사는 이미 「무늬」인데
         이 기록만 「흰」이면 한 화면에서 둘이 어긋난다. */
      pushLog(S, '✨ 새로 난 잎에 무늬가 섞였습니다 — ' +
                 '무늬 그루를 잘라 물에 꽂으면 그 삽수도 무늬를 물려받습니다');
      out.push({ id: 'varie_lucky', ko: '두 번째 잎에 무늬가 났습니다', leafBirth: l.leafBirth });
    } else if (said.length === 2) {
      pushLog(S, '✨ 무늬 잎이 두 장이 됐습니다 — ' +
                 '한 장은 잘라서 꽂고 한 장은 그루에 남길 수 있습니다');
      out.push({ id: 'varie_lucky2', ko: '무늬 잎이 두 장이 됐습니다', leafBirth: l.leafBirth });
    }
    /* 셋째 장부터는 **말하지 않는다** — 보장은 두 장까지고, 그 뒤는 캐논의 20% 라
       「특별한 일」이 아니다. 화면이 매번 놀라면 그 놀람이 값을 잃는다. */
  }
  return out;
}

function stepVarieGrantOfTurn(S, io) {
  const ts = S.tutorial;
  if (!ts || !ts.enabled || ts.movedOut) return null;
  let nodes = null, stats = null;
  try {
    if (io.growth && typeof io.growth.cuttableNodes === 'function') nodes = io.growth.cuttableNodes();
    if (io.growth && typeof io.growth.leafStats === 'function') stats = io.growth.leafStats();
  } catch (e) {
    pushLog(S, '⚠ 마디·잎 집계를 읽지 못했습니다 — ' + e.message);
    return { error: e.message };
  }
  try {
    /* ★ **지금 실제로 자를 수 있는 마디**에만 붙인다. growth 목록에는 이미 잘라낸 자리도
       그대로 남아 있어서(propagation.js §유한성), 안 거르면 못 자르는 마디에 무늬가 붙어
       "무늬는 났는데 팔 수가 없는" 막다른 길이 생긴다. */
    /* ★ **지금 모주에 실제로 달려 있는** 마디에만 붙인다(cuttableNow 가 총량으로 거른다).
       "지금 자를 수 있나"까지는 안 본다 — 잎이 한 장뿐이라 초보 규칙(모주가 끝나는 자르기)에
       막히는 개체도 있는데, 그 경우에도 **그루째 팔면 같은 값**이다(잎1·v=1 = 732,000원).
       여기서 더 좁히면 잎 두 장짜리 도착 개체가 통째로 막다른 길이 된다(재현에서 실제로 그랬다). */
    const usable = nodes ? cuttableNow(S, nodes) : null;
    const r = stepVarieGrant(S, { nodes: usable, stats });
    if (r.granted) {
      pushLog(S, `✨ 새 잎 한 장이 무늬로 나왔습니다 — ${r.nodeId} (잘라서 뿌리내리면 팔 수 있습니다)`);
      r.events = [{ id: 'varie_granted', ko: '무늬 잎이 나왔습니다', nodeId: r.nodeId }];
    }
    /* ★★ 프롤로그 보장(두 번째 잎)이 실제로 붙은 날을 **말하게** 한다 (2026-08-13).
       ⚠ 위 `varie_granted` 와 **다른 사건**이다. 저쪽은 코어 장부(tutorial.varieGrant)이고,
         이쪽은 growth 안에서 그 잎이 **진짜로 무늬로 난 것**이라 코어는 물어보기만 한다
         (growth_adapter.prologueVarie → plant_grow §프롤로그 보장).
       ★ 여기서 규칙을 다시 짜지 않는다 — 「줬나 안 줬나」는 growth 가 이미 알고 있고
         코어가 세면 두 곳에서 세는 것이 된다(이 파일 §확정 무늬와 같은 규칙). */
    const lucky = prologueVarieEvents(S, io, stats);
    if (lucky.length) r.events = [...(r.events || []), ...lucky];
    return r;
  } catch (e) {
    pushLog(S, '⚠ 확정 무늬 판정 실패 — ' + e.message);
    return { error: e.message };
  }
}

/* ══ 서사 신호 (2026-08-03 신설) ═══════════════════════════════════════
   ★왜 여기인가 — 살림 신호(월세·계절·식물등)는 tutorial.js 가, 첫 플레이 신호는
     first_play.js 가 이미 낸다. 남은 셋은 **둘 다 알아야 나오는 것**이라 여기가 유일한 자리다:
       ① 배움 넷이 하나씩 처음 켜지는 순간   (튜토 상태 × 그날 턴)
       ② 형태가 며칠째 멈췄나 · 다시 오르나   (growth 가 낸 blocked × 날수)
       ③ 이사 조건 두 축 중 무엇이 모자란가   (돈 × 배움)

   ★상태를 거의 안 늘린다. 늘린 것은 `_`로 시작하는 두 칸뿐이고 **세이브에 안 남는다**
     (save.js 의 packTutorial 이 화이트리스트다). 다시 켜면 대사 이력도 같이 비므로
     한 번 더 나오는 것이 자연스럽고, 어긋나지 않는다. */

/* 며칠 멈춰 있어야 말을 거나. 하루 멈췄다고 말하면 흐린 날마다 잔소리가 된다 —
   7일 이동평균이라 저광 전환 뒤 사흘은 관성으로 더 자란다(STATUS growth 판단필요). */
const STALL_DAYS = 4;
/* ★한 번 짚고 끝내지 않는다 (진단에서 나온 것) — 어두운 자리에 방치한 판은
   Day 8 에 한 번 말하고 그 뒤 190일이 통째로 조용했다. 열흘마다 다시 짚는다.
   대신 대사는 갈린다(plantStalled → plantStalledAgain) — 같은 말을 반복하지 않는다. */
const STALL_REPEAT_DAYS = 10;

/* 방금 처음 켜진 배움만 사건으로 — ★두 곳이 쓴다 (2026-08-04).
   턴 안(narrativeEvents)과 **턴 밖**(harvestCrop)이다. 수확이 손 동작이 되면서
   배움 ①·②가 턴 밖에서 켜지게 됐는데, 그때 사건을 안 내면 화면은 아무 말도 안 한다. */
function learnEventsOf(ts, before) {
  const out = [];
  if (!ts || !ts.enabled || !before) return out;
  for (const k of Object.keys(ts.learned))
    if (ts.learned[k] && !before[k])
      out.push({ id: 'learn_' + k, ko: (LEARNING[k] || {}).ko || k, key: k });
  return out;
}

function narrativeEvents(S, turn, ts, learnedBefore, day) {
  const ev = [];
  const season = day && day.season ? day.season : null;

  /* ① 배움 — 처음 켜진 것만. 넷을 한 줄씩 짚어 주면 체크리스트가 화면 밖에서도 산다. */
  ev.push(...learnEventsOf(ts, learnedBefore));

  /* ② 형태 정지 — ★"자리를 옮겨라"가 아니라 "며칠째 그대로다"를 낸다.
     정답 자리를 코어가 알면 방이 바뀔 때 조용히 틀린다(first_play.js markMonsteraPhase 주석). */
  if (S.pots.length) {
    const blocked = !!turn.growthBlocked;
    const run = blocked ? (S._stallDays || 0) + 1 : 0;
    S._stallDays = run;
    if (run === STALL_DAYS || (run > STALL_DAYS && (run - STALL_DAYS) % STALL_REPEAT_DAYS === 0)) {
      ts._stallCount = (ts._stallCount || 0) + 1;
      /* ★겨울은 자리 탓만이 아니다 — 같은 "멈춤"이라도 짚는 말이 달라야 한다.
         겨울에 "옮겨 보자"만 하면 옮길 데가 없는 플레이어를 몰아세우는 말이 된다. */
      const id = season === 'winter' ? 'plant_stalled_winter'
               : ts._stallCount > 1 ? 'plant_stalled_again'
               : 'plant_stalled';
      ev.push({ id, ko: `${run}일째 형태가 그대로입니다`, days: run, season });
    }
    /* 다시 오르기 시작한 순간 — 멈춰 본 적이 있어야 의미가 있다 */
    if (!blocked && ts._stalledOnce && !ts._resumedNoted) {
      ts._resumedNoted = true;
      ev.push({ id: 'plant_resumed', ko: '다시 자랍니다' });
    }
    if (run >= STALL_DAYS) { ts._stalledOnce = true; ts._resumedNoted = false; }
  }

  /* ③ 이사 두 축 — ★모자란 쪽이 바뀔 때만 말한다. 매일 말하면 잔소리다.
     ══ ★★ 2026-08-13 — 둘째 축이 **배움 넷 → 무늬 삽수 판매**로 바뀌었다 ═══════════
     박사님 확정: *"탈출 조건을 2개로 하지. 돈이랑 무늬 삽수 팔기."*
     규칙과 사유 문구는 전부 `tutorial.canMoveOut` 이 갖는다 — 여기서 다시 짓지 않는다.
     ⚠ 그래서 판정도 `c.learningLeft` 가 아니라 **`c.varie`** 를 본다. 배움은 이제
       조건이 아니다(안내로만 남는다 — tutorial.js §두 축).

     ⚠⚠ **사건 id 는 `move_short_learn` 그대로 둔다.** 뜻은 바뀌었는데 이름이 안 바뀐
       자리라 적어 둔다 — `src/game/dialogue.js` 는 이번 창의 쓰기 영역이 아니고, id 를
       갈면 그 파일의 대사표(`EVENT_SCRIPT` · `EVENT_ORDER`)에 없는 id 가 되어
       **사건은 나는데 화면이 조용해진다**(START-HERE §2 가 경고한 그 모양이다).
       ★ 다행히 대사(`shortLearn`)의 첫 줄이 *"돈은 됐는데, 아직 안 해 본 게 있어"* 라
         새 뜻에도 그대로 맞는다. 전용 대사가 필요하면 escapecut-to-plan §화면 에
         `move_short_varie` 로 갈 때의 dialogue.js 패치를 코드째 적어 두었다.
       ⇒ 그때까지 **무엇이 모자란지는 `axis` 가 말한다** — 화면·검사는 그 칸을 본다. */
  const c = canMoveOut(ts);
  const state = ts.movedOut ? 'done'
              : c.ok ? 'ready'
              : c.varie ? 'money'              // 삽수는 팔았고 돈만 남았다
              /* ══ ★★★ 2026-08-23 — **둘 다 멀 때 게임이 침묵하고 있었다** ═══════════════
                 옛 줄은 여기가 `null` 이었다 — *"둘 다 멀었다. 아직 할 말이 없다."*
                 그런데 **제일 막막한 순간이 바로 그때다.** 실측(plan)으로 200일을 굴려도
                 `move_short_*` 가 **0건**인 판이 있었고, 못 나간 24판 중 3~4판이 그 꼴이다.
                 ⇒ 갈래를 비워 두면 **조용히** 빠진다. 던지지도 빨갛지도 않고 말만 안 나온다.
                 ★ **돈을 먼저 말한다** — 무늬는 기다리면 온다(가을 확정 무늬). 돈은 안 그렇다.
                   그리고 무늬를 얻으려 해도 빛이 필요하고, 빛은 등이고, 등은 돈이다.
                 ★ 갈래가 둘인 까닭 — 시루가 적으면 **살림**을 말하고, 이미 넉넉하면
                   그 말이 헛말이라 **빛**을 말한다. 둘 다 채워져 있어 침묵이 안 생긴다.
                 ⚠ 문턱을 여기서 짓지 않는다 — 퀘스트가 이미 아는 값(`siru5_cycle5.need.sirus`)을
                   읽는다. 숫자를 두 군데 적으면 한쪽이 낡는다(§2.8). */
              : c.money ? 'varie'
              : (cropEnough(S) ? 'both:light' : 'both:crop');
  if (state && state !== ts._moveState) {
    ts._moveState = state;
    if (state === 'money') ev.push({ id: 'move_short_money', ko: '이사 자금이 모자랍니다',
                                     axis: 'money', shortWon: c.shortWon });
    if (state === 'varie') ev.push({ id: 'move_short_learn', ko: '무늬 잎을 아직 못 봤습니다',   /* [plan] 지도 8 — 조건대로 */
                                     axis: 'varie', why: c.why, left: c.learningLeft });
    if (state === 'ready') ev.push({ id: 'move_ready', ko: '원룸으로 이사할 수 있습니다' });
    /* 둘 다 먼 판 — 무엇부터 할지를 말한다. `axis:'both'` 는 화면·검사가 보는 칸이다 */
    if (state === 'both:crop')
      ev.push({ id: 'move_short_both_crop', ko: '돈도 무늬도 멉니다 — 먼저 살림을 늘립니다',
                axis: 'both', shortWon: c.shortWon, sirus: cropPotCount(S) });
    if (state === 'both:light')
      ev.push({ id: 'move_short_both_light', ko: '돈도 무늬도 멉니다 — 이제 빛을 봅니다',
                axis: 'both', shortWon: c.shortWon, sirus: cropPotCount(S) });
  } else if (state) ts._moveState = state;

  return ev;
}

/* 지금 돌리고 있는 시루 수 — 못 세면 **0 이 아니라 null 로 두지 않는다**:
   여기서는 「적다」 쪽으로 떨어지는 것이 맞다(모르면 살림부터 말하는 것이 덜 해롭다). */
function cropPotCount(S) {
  const b = S && S.firstPlay && S.firstPlay.beansprout;
  if (!b) return 0;
  if (Array.isArray(b.pots)) return b.pots.length;
  return Number.isInteger(b.sirus) ? b.sirus : 0;
}
/* 살림이 이미 넉넉한가 — 문턱은 **퀘스트가 아는 값**이다(§2.8). 못 읽으면 「적다」로 둔다. */
function cropEnough(S) {
  let need = null;
  try { const q = QUESTS.find(x => x.id === 'siru5_cycle5'); need = q && q.need && q.need.sirus; }
  catch { }
  if (!Number.isInteger(need)) return false;
  return cropPotCount(S) >= need;
}

function stepTutorial(S, turn, io) {
  const ts = S.tutorial;
  if (!ts || !ts.enabled) return null;
  const fp = S.firstPlay;
  try {
    /* ══ ★★ 2026-08-24 — **무늬 잎을 낸 적**을 적는다 (이사 둘째 축 · tutorial §noteVarieLeaf)
       ------------------------------------------------------------
       ⚠ **왜 여기인가.** 턴이 지나는 목이 여기 하나뿐이다 — `noteLeafGrades` 가 화면에
         붙은 것과 같은 판단인데, 이건 **판정에 쓰이는 값**이라 코어가 들고 있어야 한다.
       ⚠ **모주만 보지 않는다.** [Plan] 확정 ㉡ — 어디서 났든 친다. 삽수가 달고 있는
         무늬 잎도 같이 센다(`syncCuttingLeaves` 가 그 칸을 맞춰 둔다).
       ⚠ 못 물으면 **아무것도 안 적는다.** 0 으로 메꾸면 「안 났다」가 아니라 「못 물었다」인데
         둘이 같은 모양이 된다. `noteVarieLeaf` 는 이미 서 있으면 아무 일도 안 한다. */
    try {
      let mom = 0;
      try { const ls = io.growth.leafStats && io.growth.leafStats();
            if (ls && Number.isFinite(ls.variegatedLeaves)) mom = ls.variegatedLeaves; } catch { }
      let cut = 0;
      for (const c of (S.cuttings || []))
        if (c && Number.isInteger(c.variegatedLeaves)) cut += c.variegatedLeaves;
      if (mom >= 1 || cut >= 1) noteVarieLeaf(ts, { motherVarieLeaves: mom, cuttingVarieLeaves: cut });
    } catch (e) { /* 잎을 못 재는 판(계약 없음)에서는 안 적는다 */ }

    /* 배운 것부터 적는다 — 이사 판정이 이 값을 본다 */
    const learnedBefore = { ...ts.learned };
    const ev = turn.firstPlayEvent || {};
    noteLearning(ts, {
      /* ★ 배움 ①·② (수확·어두운 자리)는 **여기서 안 켜진다** (2026-08-04).
         수확이 손 동작이 되면서 그 둘의 증거가 턴 밖에서 난다 — `harvestCrop` 이 켠다.
         여기서도 켜려고 `harvested: fp.beansprout.harvested` 같은 것을 쓰면, 거둔 그 날에
         바로 다시 심은 판(avgDli 가 null 로 초기화된다)에서 배움이 통째로 사라진다.
         증거가 나는 그 자리에서 켜는 것이 유일하게 안 새는 배선이다. */
      foodSavedWon: ev.foodSavedWon,
      /* ★자리 이름이 아니라 DLI 로 본다. 다른 방·다른 슬롯에서도 성립해야 한다.
         growth 가 실제로 쓴 7일평균을 먼저 본다 — 코어가 센 값과 어긋나면 배선이 틀린 것이라
         판정은 growth 쪽을 따르는 게 맞다(둘 다 없으면 코어 이력으로 뒤늦게라도 센다). */
      plantDli7: turn.dli7Growth != null ? turn.dli7Growth : rollingAvg(S.dliHist, 7),
      plantMinDli: minDliOf(io),
      spearFurled: !!(fp && fp.completed)
    });
    const r = tutorialDay(ts, {
      firstPlayDone: !!(fp && fp.completed),
      /* ★ 절감은 **원**으로 넘긴다 (2026-08-04). 예전에는 끼니를 넘기고 살림이 2,500원을
         곱했는데, 한 회전 절감이 3,000원이라 끼니 단위로 안 떨어진다(first_play.js §작물 종류).
         두 단위가 섞이면 반올림이 어디서 나는지 아무도 모른다 — 값의 정본은 원 하나다. */
      savedWon: (ev && ev.foodSavedWon) || 0,
      /* ★ **실제로 켠 것**을 넘긴다 (2026-08-06 · tutorial §lampElectricityWon).
         예전에는 살림이 `ts.lamp.owned`·`ts.lamp.litHours` 만 봤는데 화면이 켜는 것은
         `S.lamps` 다. 둘을 아무도 안 맞춰서 **끄든 켜든 요금이 같았고**,
         24시간을 틀어도 요금이 안 올랐다 — 전기세가 밸런스 손잡이가 될 수 없던 이유다. */
      lampCount: (S.lamps && S.lamps.count) || 0,
      lampHours: (S.lamps && S.lamps.litHours)
    });
    /* ★ D35 — 반찬가게 주문의 마지막 날(창 끝날까지 안 거뒀으면 곳간의 가장 최근 몫으로 · §neighborOrderStep) */
    if (r && !r.error) { const no = neighborOrderStep(S, { lastDay: true }); if (no) r.events = [...(r.events || []), no]; }
    /* ★ 2026-10-31 총괄 D90 ③ — 이레 지갑(tutorial §walletWeekStep): 오늘 살림이 끝난 지갑을 적고 지난 이레 변화를 턴에 싣는다
         (dialogue §statusWallet «돈은 매일 줄고»는 이 값이 < 0 일 때만 · 처음 > 0 이면 사건 wallet_week_up 한 번) */
    if (r && !r.error) { const ww = walletWeekStep(ts); turn.walletWeekDelta = ww.delta; if (ww.event) r.events = [...(r.events || []), ww.event]; }
    if (r && r.events) for (const e of r.events) pushLog(S, '📅 ' + e.ko);
    /* ★확정 무늬는 **배움·돈이 오늘 값이 된 뒤에** 본다 — 조건 ②·④가 오늘 값이라야 맞다 */
    const vg = stepVarieGrantOfTurn(S, io);
    turn.varieGrant = vg;
    if (r && vg && vg.events) r.events = [...(r.events || []), ...vg.events];
    /* ★서사 신호는 살림이 돈 **뒤에** 낸다 — 계절·돈이 오늘 값이어야 판정이 맞다 */
    if (r) r.storyEvents = narrativeEvents(S, turn, ts, learnedBefore, r);
    return r;
  } catch (e) {
    pushLog(S, '⚠ 튜토리얼 진행 실패 — ' + e.message);
    return { error: e.message };
  }
}

/* ══ ★★ 2026-10-09 D35 — 반찬가게 주문 (총괄 · plan «반찬가게 주문» · 값 TUTORIAL_RULES.neighborOrderWon) ═══════════
   언제: 게임 Day(S.day) neighborOrderDays[0]~[1] · 반지하(!movedOut) · 무늬 삽수를 판 적 없음(varieSale.count 0) · 한 판에 한 번.
     ① opt.harvested — 창 안의 수확(harvestCrop 끝) — 그날 거둔 곳간 꾸러미(day === 오늘)를 가져간다
     ② opt.lastDay   — 창 끝날 하루 결산 — 그때까지 안 났고 곳간이 있으면 가장 최근 날의 꾸러미를 가져간다
   한 일: 그 꾸러미를 곳간에서 빼고(pantryWon 도 · 값은 안 받는다 — 사 간 값은 정한 금액 하나다) 지갑에 금액을 넣는다.
   반환: 사건 { id:'neighbor_order', ko, won, takenWon, day } 또는 null. 대사는 dialogue §neighborOrder(EVENT_SCRIPT) · 배너는 화면.
   ⚠ 가져갈 꾸러미가 없으면 안 난다(오늘 거둔 것이 0 이면 다음 수확을 기다린다) — 빈손으로 돈만 주지 않는다. */
export function neighborOrderStep(S, opt = {}) {
  const ts = S && S.tutorial && S.tutorial.enabled ? S.tutorial : null;
  const fp = S && S.firstPlay;
  if (!ts || !fp || !fp.food) return null;
  if (ts.movedOut || ts.neighborOrderDay != null) return null;
  const R = ts.rules || {};
  const won = R.neighborOrderWon, win = R.neighborOrderDays;
  if (!Number.isFinite(won) || won <= 0 || !Array.isArray(win) || win.length < 2) return null;
  const day = S.day;
  if (!Number.isInteger(day) || day < win[0] || day > win[1]) return null;
  if (((ts.varieSale && ts.varieSale.count) || 0) > 0) return null;
  const lots = pantryLotsOf(fp);
  let take = [];
  if (opt.harvested) take = lots.filter(l => l.day === day);
  else if (opt.lastDay && day === win[1]) {
    const dated = lots.filter(l => Number.isInteger(l.day));
    const last = dated.length ? Math.max(...dated.map(l => l.day)) : null;
    take = last == null ? lots.slice(-1) : lots.filter(l => l.day === last);
  }
  if (!take.length) return null;
  const takenWon = take.reduce((a, l) => a + (l.won || 0), 0);
  fp.food.pantryLots = lots.filter(l => !take.includes(l));
  fp.food.pantryWon = Math.max(0, Math.round((fp.food.pantryWon || 0) - takenWon));
  ts.cashWon += won;
  ts.neighborOrderDay = day;
  /* ★ 2026-11-02 [plan] §17(비판 6판 넷째) — 사 가는 길이 셋(하나씩 · 묶음 · Day 110 결산)이라 «오늘 거둔 것을»은 묶음(셋 다로 읽힘) · 결산(창 앞 날의 것)에서 거짓이었다.
       ⇒ 한 글: «반찬가게에 채소를 팔았습니다 — {언제} 거둔 {n}판 · +{won}원» · 언제 = 결산 길이면 «가장 최근에» · 아니면 «오늘» · n = 가져간 꾸러미 수
       사건에 takenLots · lastDay 두 칸을 더한다(화면 배너가 같은 말을 짓는다 §neighborOrderBannerOf) · 값 · 문 · 가져가는 것은 그대로 */
  const when = opt.lastDay ? '가장 최근에' : '오늘';
  const ko = `반찬가게에 채소를 팔았습니다 — ${when} 거둔 ${take.length}판 · +${won.toLocaleString()}원`;
  if (opt.harvested) pushLog(S, '🧺 ' + ko);   /* 결산 길(lastDay)은 stepTutorial 이 사건마다 «📅» 로그를 남긴다 — 두 번 안 적는다 */
  return { id: 'neighbor_order', ko, won, takenWon, day, takenLots: take.length, lastDay: !!opt.lastDay };
}

/* ══ turn.events — 이 턴에 난 일 **한 목록** (2026-08-03 신설) ═══════════
   ★왜 필요한가 — 세 곳이 각자 신호를 내고 있었다(first_play · tutorial · 위 서사).
     화면은 그중 첫 플레이 셋만 읽고 있어서, 월세도 가을도 식물등도 **아무도 말을 안 했다**
     (진단: 반지하 43일 연속 무음). 대사를 붙이려면 먼저 목록이 하나여야 한다.

   ★코어는 대사를 모른다. 여기서 내는 것은 **사건 목록**뿐이고,
     그것을 무슨 말로 옮길지는 `dialogue.scriptsForEvents` 가 정한다. */
function attachEvents(S, turn, fpBefore) {
  const out = [];
  const push = list => { for (const e of list || []) if (e && e.id) out.push(e); };
  /* ★ 2026-10-24 [core] — 첫 플레이 사건은 «여기서 한 번»만 센다(turn.firstPlayEvents 로 남김). firstPlayEventsOf 는 유도 «들려준 순간»(guide.hinted)을
       적는 자리라(08-29) 두 번 부르면 둘째 부름엔 그 사건이 안 나온다 — 빨리 감기가 그렇게 불러 «새순이 안 납니다» 유도에서 못 섰다(test_fastforward ⑵) */
  const fpEvents = firstPlayEventsOf(fpBefore, S.firstPlay);
  turn.firstPlayEvents = fpEvents;
  push(fpEvents);
  /* 상점 도착도 사건이다 — 안 실으면 "시켰는데 왔는지 아무도 말 안 하는" 날이 생긴다 */
  if (turn.shop) push(turn.shop.events);
  /* ★ 중고 거래 연락도 같은 자리다 — **올린 뒤 화면이 조용하면 「아무 일도 없다」가 된다**
     (`quiet-to-plan §1` — 사건은 배너). 게시글이 내려간 것도 여기로 나간다. */
  if (turn.market) push(turn.market.events);
  /* ★ 2026-10-08 ([plan] 갈래 지도 ① · 5·6) — **삽수 사건도 같은 목록에 싣는다.** 뿌리냄·자리 잡음·혹·시듦 경고·죽음·빛 띠가
       turn.cuttings 에만 있어 로그 말고는 아무도 못 봤다(대사·배너 0). 대사를 무엇으로 붙일지는 dialogue 몫이다(모르는 id 는 조용히 지나간다) */
  if (turn.cuttings && !turn.cuttings.error) push(turn.cuttings.events);
  /* ★ 2026-10-09 D45 — 새 두 종 사건(pp_* · al_*) · 대사는 plan dialogue EVENT_SCRIPT */
  if (turn.species && !turn.species.error) push(turn.species.events);
  /* ★ 2026-10-10 D59 — 가게 사건(shop_open · order_new · order_expired · …) · 대사는 plan dialogue(이름 그대로) */
  if (turn.jobShop && !turn.jobShop.error) push(turn.jobShop.events);
  if (turn.jobCare && !turn.jobCare.error) push(turn.jobCare.events);   /* B 돌봄 */
  if (turn.jobBreed && !turn.jobBreed.error) push(turn.jobBreed.events);   /* C 육종 */
  const t = turn.tutorial;
  if (t && !t.error) { push(t.events); push(t.storyEvents); }
  turn.events = out;
  /* ★ 2026-10-23 D71 [plan] 대사 맥락 칸 — 방에 놓인 칼라테아 수 · 그중 «너무 밝은»(avg7 > hi) 것이 있나. 새 종 하루가 안 돈 날은 null(모른다) */
  { const sp = turn.species && !turn.species.error ? turn.species : null;
    turn.caPlants = sp && Number.isFinite(sp.caPlants) ? sp.caPlants : null;
    turn.caTooBright = sp && typeof sp.caTooBright === 'boolean' ? sp.caTooBright : null;
    turn.scLowDays = sp && Number.isFinite(sp.scLowDays) ? sp.scLowDays : null; }   /* D78 hintScHang */
  /* ★ D79 [plan] 주문 가뭄 — 가게를 연 판에서 열린 주문이 0건인 날이 며칠째 잇달았나(가게 판이 아니면 null) */
  turn.shopOrderDryDays = turn.jobShop && !turn.jobShop.error && Number.isFinite(turn.jobShop.dryDays) ? turn.jobShop.dryDays : null;
  /* ★ 2026-10-08 [plan] 지도 13 — 오늘의 작물 손 상태 두 칸. order_seed 독촉이 재고가 있는 날 «씨앗이 떨어졌어» 대신
       «씨앗이 있는데 빈 시루가 있어. 심어 줘.»를 고르는 근거다. 이른 턴(몬스테라 전)도 이 함수를 지나므로 여기서 채운다.
       emptySiru — 방에 놓였는데 콩이 안 들었거나(안 심음) 거둔 뒤 빈 콩나물 시루가 있나. 못 세면 null(대사가 예전 그대로) */
  try {
    const rows = (S.firstPlay ? cropPotListNow(S.firstPlay, S.day) : []) || [];
    /* ★ 2026-10-09 [plan] 재미 점검 — 콩나물을 지금까지 몇 번 거뒀나(시루마다 거둔 횟수의 합 · first_play §harvestCount).
         수확 이정표 두 줄(열 번째 · 서른 번째)이 이 값으로 선다. 콩나물 자리가 없으면 null(못 센다 — 0 으로 안 메꾼다) */
    const bs = S.firstPlay && S.firstPlay.beansprout;
    const harvestTotal = bs && Array.isArray(bs.pots) ? bs.pots.reduce((a, p) => a + ((p && p.harvestCount) || 0), 0) : null;
    turn.cropNow = {
      seedStock: shopStockOf(S, 'bean_seed'),
      emptySiru: rows.some(r => r && (r.kind || 'beansprout') === 'beansprout' && r.placed && (!r.sown || r.harvested)),
      harvestTotal
    };
  } catch { turn.cropNow = null; }
  /* ★ 2026-10-09 D29 ([plan] 19358f22) — 가방에 든(방에 안 놓인) 안 죽은 삽수 수. 가방 속 삽수는 하루가 안 간다(propagation §stepCuttings) —
       몬이 «가방에 든 삽수는 하루가 안 가. 방에 놓아 줘.»가 이 값 > 0 일 때 선다. 못 세면 null */
  try {
    turn.bagCuttings = (Array.isArray(S.cuttings) ? S.cuttings : [])
      .filter(c => c && c.status !== 'dead' && c.method && !c.at && !c.slotId).length;
  } catch { turn.bagCuttings = null; }
  return turn;
}

/* ============================================================
   ★★★ 여러 그루 — 화분 하나의 하루               (2026-08-15)
   ------------------------------------------------------------
   설계 정본: docs/handoff/growth-multiplant-design.md

   예전에는 이 코드가 `nextDay` 안에 그냥 펼쳐져 있었다 — 화분이 하나뿐이라 그럴 수 있었다.
   화분이 여럿이 되면서 **그루마다 한 번씩** 돌아야 하므로 그대로 들어냈다.

   ⚠ **규칙은 한 줄도 안 바꿨다.** 바뀐 것은 「무엇에 대고 하느냐」뿐이다:
       S.dliHist        → 그 화분의 빛 이력      (potHist)
       S._growthCredit  → 그 화분의 적립통       (밝기 속도의 소수점)
       S._lastHeadBlock · _lastDry · _lastBlock → 그 화분의 「바뀔 때만」 기억
     이 넷을 옛 자리에 두면 그루끼리 서로의 값을 덮어쓴다 — 조용히 틀리는 유형이다.

   반환 { pot, growthId, error, calBefore, calAfter, lightInputRecorded, fields }
     fields  turn 에 실릴 이 그루의 칸들(옛 turn 의 그 이름 그대로)
============================================================ */
function stepPlantDay(S, io, p, ctx) {
  const { report, sky, check } = ctx;
  /* ★ **제일 먼저 그루를 꽂는다.** 안 꽂으면 아래의 setDailyLight·advanceTo·leafStats 가
     통째로 옆 그루의 것이 된다 — 오류가 안 나므로 아무도 모른다. */
  const growthId = selectPlantFor(S, io, p);

  const slot = (report.slots || []).find(s => s.slotId === p.slotId) || null;
  const dli = check.badSlots.has(p.slotId)
    ? null
    : dliFromContract(report, p.slotId, m => pushLog(S, '⚠ ' + m));
  /* ★ 빛 이력의 정본은 **화분마다**다(state §syncPotLead). 첫 화분의 것이 곧 `S.dliHist` 다. */
  const hist = potHist(S, p);

  /* ★ 오늘 빛은 **매일 반드시** 넘긴다 — null 도 넘긴다 (2026-08-02).
     예전처럼 `if (dli != null)` 로 건너뛰면 growth 안의 PLANT_DLI 에 어제 값이 남아
     "빛이 없는데 어제 빛으로 자라는" 상태가 된다. 조용히 틀리는 유형이라 호출을 생략하지 않는다. */
  /* ★ 여기서부터는 **코어 혼자 되감을 수 없는** 구간이다 (2026-08-02 정정).
     `advanceTo` 안에서 growth 가 `CAL_DAY`·`GROWTH` 를 먼저 올리고 그다음 `buildPlant()` 를 부른다.
     렌더에서 터지면 **growth 는 이미 하루 간 상태로 예외만 나온다.** 그때 코어가 날짜를 되감으면
     오히려 두 쪽이 어긋난다(코어 N일 / growth N+1일).
     그래서 되감기 전에 **growth 에게 어디까지 갔는지 물어본다.** */
  /* ★ 머리공간 — advanceTo 를 부르기 **전에** 본다 (2026-08-03).
     오늘 키가 이미 그 자리 천장을 채웠으면 형태를 하루도 더 안 올린다. 죽지는 않는다. */
  const headroom = headroomOfTurn(S, io, p);
  const headBlocked = !!(headroom && headroom.blocked);

  const calBefore = io.growth.calendarDay();
  const pace = monsteraPaceOf(S.sim && S.sim.monsteraPace);   /* ★ 12-16 몬스테라 배수 — 판 하나에 하나(없으면 1) */
  let step;
  let lightInputRecorded = false;
  let speed = { band: null, mult: 1, source: 'default' };
  /* ★ 물 — **오늘이 하루로 세어지나** (2026-08-07 · state.js §몬스테라 물주기).
     빛 부족(growthBlocked)·머리공간(headroomBlocked)과 **다른 칸**이다. 셋을 섞으면
     처방이 뒤섞인다: 등을 켜라 / 자리를 옮겨라 / **물을 줘라**.
     ⚠ 주기가 밴드에 걸려 있어(밝을수록 빨리 마른다) 오늘 빛을 넣은 **뒤에** 잰다. */
  let water = null;
  /* 물 주기를 정한 밴드 — **밝기 속도(speed)와 다른 값일 수 있다.** 이쪽은 오늘 빛을
     넣기 *전*(어제까지의 7일평균)이고, 마른 날에는 speed 가 아예 안 잰다. */
  let waterBand = null;
  let dryBlocked = false;
  /* 오늘 growth 에게 실제로 넘긴 하루의 수. **이 화분의 이력에 이만큼 쌓인다** — 그 짝이
     세이브 재생의 입력이라(save.js §growth) 여기서 어긋나면 복원한 형태가 조용히 달라진다. */
  let fedDays = 0;
  const th = io.light && typeof io.light.thresholdsOf === 'function'
    ? io.light.thresholdsOf(p.plantId, p.variegated) : null;
  try {
    /* ★★ 흙이 말랐나 — **먹이기 전에** 판정한다 (2026-08-07).
       밴드(밝기)와 계절이 주기를 정한다. 6일(여름·창가) ~ 15일(겨울·구석).

       ⚠⚠ **왜 먹인 뒤가 아니라 먹기 전인가** — 처음에 뒤에 뒀다가 세이브가 깨졌다.
         `dliHist` 한 칸 = `advanceTo` 한 번이 세이브 재생의 계약이다(save.js §growth).
         먹인 뒤에 막으면 이력에는 한 칸이 쌓이는데 걸음은 안 걸어서, 복원한 개체가
         **저장 때보다 더 자란 채로 선다.** `test_save` H 가 정확히 그것을 잡았다.
       ⇒ 마른 날은 growth 에게 **하루를 통째로 안 넘긴다.**
       ★ 밴드는 **어제까지의 7일평균**으로 잰다(오늘을 아직 안 넣었다). */
    /* ★★ 2026-08-17 — **이 밴드를 턴에 실어 보낸다.** 마른 날에는 아래 §speed 가 아예
       안 돌아 `growthSpeed.band` 가 `null` 로 남는데, 주기를 정한 것은 **여기 이 밴드**다.
       화면이 그것을 못 보면 주기를 다시 세게 되고, 다시 세면 다른 값이 나온다 —
       실측에서 카드가 「주기 7일」이라 적었다(창턱 그루 값). 정작 그 그루는 11일이었다.
       ⇒ **쓴 값을 그대로 내놓는다.** 화면이 짐작할 일을 남기지 않는다(§2.8). */
    waterBand = growthSpeedOf(typeof io.growth.dli7 === 'function' ? io.growth.dli7() : null, th).band;
    water = potWaterStatus(S, {
      pot: p,
      band: waterBand,
      season: sky && sky.season
    });
    dryBlocked = !!(water && water.dry);

    if (!dryBlocked) {
    /* ★ 빛은 막혔어도 넘긴다 — DLI 이력은 사실이어야 한다. 안 넘기면 growth 의 7일평균이
       코어와 갈라지고, 자리를 옮긴 뒤 "왜 아직 안 자라지"가 된다. */
    io.growth.setDailyLight(dli);
    lightInputRecorded = true;
    fedDays = 1;

    /* ★ 걷는 속도는 **오늘 빛을 넣은 뒤에** 잰다 — dli7 에 오늘이 들어가야 엔진과 같은 값이 된다 */
    speed = growthSpeedOf(
      typeof io.growth.dli7 === 'function' ? io.growth.dli7() : null, th, pace);   /* ★ 12-16 몬스테라 배수 */

    /* ★ 하루 진행은 advanceTo 만 쓴다. setGrowth(점프)는 도착 때 한 번뿐이다.
       ★ 머리공간이 막혔으면 **아예 안 부른다.**
       ★★ 밝기 속도 — 밝은 자리는 **한 걸음 더 간다**(§걷는 속도). 소수점은 적립해 두고,
         1 이 모인 날 `setDailyLight` + `advanceTo` 를 **한 벌 더** 돈다.
         ⚠ 적립통은 **화분의 것**이다 — S 에 두면 밝은 그루가 모은 소수점으로
           어두운 그루가 한 걸음 더 간다. */
    if (!headBlocked) {
      const engineBlocked = !!(typeof io.growth.growthBlocked === 'function' && io.growth.growthBlocked());
      const steps = engineBlocked ? 1 : growthStepsOf(p, speed.mult, GROWTH_STEPS_MAX * pace);
      for (let i = 0; i < steps; i++) {
        if (i > 0) { io.growth.setDailyLight(dli); fedDays++; }   // 한 벌 = 빛 한 칸 + 하루 한 걸음
        step = io.growth.advanceTo(calBefore + i + 1);
      }
    }
    }   /* ← if (!dryBlocked) */
  } catch (e) {
    let calAfter = null;
    try { calAfter = io.growth.calendarDay(); } catch { /* 계약까지 끊긴 경우 */ }
    /* ★ 여기서 던지지 않는다 — **나머지 화분도 하루를 가야 하기 때문**이다(nextDay §실패 판정).
       판정과 되감기는 모든 화분을 돈 뒤에 한 곳에서 한다. */
    return { pot: p, growthId, error: e, calBefore, calAfter, lightInputRecorded,
             fields: { slot, dli } };
  }
  p.daysPlanted++;                                   // 플레이어가 돌본 날 (형태와 별개 축)

  /* ★ null 을 0으로 바꾸지 않는다 (2026-08-02).
     0은 "쟀더니 암흑"이고 null 은 "못 쟀다"다. */
  /* ★★ growth 에게 넘긴 만큼 쌓는다 — **1:1 이 계약이다**(save.js §growth). */
  /* ★ 마른 날은 **0 이다** — growth 에게 하루를 안 넘겼으므로 이력에도 안 쌓는다. */
  const fedToday = dryBlocked ? 0 : Math.max(1, fedDays);
  for (let i = 0; i < fedToday; i++) hist.push(dli);
  /* ★★ **먹인 날을 따로 센다** (2026-08-05 · save.js §fedDays). `dliHist` 와 1:1 인 값이다.
     이 줄과 위 push 는 **같이 움직여야 한다.** */
  p.fedDays = (Number.isInteger(p.fedDays) ? p.fedDays : 0) + fedToday;

  const phaseAfter = phaseOf(io, S);          // ★ 한 번만 읽는다 (지금 꽂힌 그루의 것)
  return {
    pot: p, growthId, error: null, calBefore,
    calAfter: step ? step.calDay : calBefore, lightInputRecorded,
    fields: {
      slot, dli,
      daysPlanted: p.daysPlanted,
      /* ★ 실제 growth 상태 — 빈 값으로 숨기지 않는다 */
      growthCalendarDay: step ? step.calDay : io.growth.calendarDay(),
      effectiveGrowthDays: step ? step.growth : io.growth.growthDays(),
      grew: (headBlocked || dryBlocked) ? false : (step ? step.grew : null),
      growthBlocked: step ? step.blocked : io.growth.growthBlocked(),
      /* ★ 밝기 속도 — 빛 부족 정지·머리공간과 **다른 칸**이다. 아무것도 막힌 상태가 아니다. */
      growthSpeed: speed,
      growthSteps: fedDays,
      /* ★ 머리공간 정지 — 빛 부족(growthBlocked)과 **다른 칸**이다. */
      headroom,
      headroomBlocked: headBlocked ? headroom.reason : null,
      /* ★ 물 — 빛 부족·머리공간과 **다른 칸**이다(위 §water). */
      potWater: water,
      waterBand,          /* ★ 그 주기를 정한 밴드 — 화면이 되세지 않게 그대로 낸다 */
      potDry: dryBlocked
        ? `흙이 말랐습니다 — ${water.dryDays}일째입니다 (주기 ${water.interval}일)`
        : null,
      growthAge: io.growth.ageOf ? io.growth.ageOf(step ? step.growth : 0) : null,
      dli7Growth: io.growth.dli7(),      // growth가 실제로 쓴 7일 평균
      dli7Core: avg(hist, 7),            // 코어가 센 값 — 둘이 어긋나면 배선이 틀린 것
      sample: sample(hist, 7),           // 표본 상태(결측 며칠인지)
      cv: io.growth.dliCV(),
      /* growth 렌더 신호 — 옛 growth 는 안 내므로 undefined 다(= 정보 없음, 실패 아님). */
      drawn: step ? step.drawn : undefined,
      drawError: step ? (step.drawError ?? null) : null,
      hudError: step ? (step.hudError ?? null) : null,
      growthPhase: phaseAfter.phase,
      growthPhaseError: phaseAfter.error
    }
  };
}

/* ★ 기록 문구 앞에 붙일 그루 이름. **한 그루뿐이면 빈 문자열이다** —
   옛 판의 기록이 한 글자도 안 달라져야 하기 때문이다(이 일의 첫째 규칙). */
function potTag(S, p) {
  return (S.pots.length > 1 && p) ? `[${p.id}] ` : '';
}

/* ★★ 이 화분의 그루를 생장 창에 꽂는다.
   ------------------------------------------------------------
   ★ 화분이 하나뿐이고 그것이 기본 그루면 **아무것도 안 부른다.** 옛 판은 이 함수를
     지나가기만 하고 예전 길 그대로 돈다(다개체 장치가 잠들어 있는 것과 같은 사정).
   ⚠ 옛 생장 창(selectPlant 이 없는 것)에 화분 둘을 물리면 **던진다.** 조용히 넘어가면
     두 화분이 같은 형태를 공유하는, 제일 늦게 발견되는 사고가 난다. */
export function selectPlantFor(S, io, p) {   /* 10-24 D82 ④ — 화면(noteLeafGrades)이 화분마다 잎 장부를 적을 때도 같은 손 */
  const id = growthIdOf(p);
  if (S.pots.length <= 1 && id === MAIN_GROWTH_ID) return id;
  if (!io.growth || typeof io.growth.multi !== 'function' || !io.growth.multi())
    throw new Error(
      `[생장] 이 생장 창은 그루를 하나만 굴립니다 — 화분 ${S.pots.length}개를 열 수 없습니다. ` +
      `plant_grow 에 selectPlant/addPlant 가 있는지 확인해 주세요`);
  io.growth.select(id);
  return id;
}

/* ★★★ 2026-10-08 — 하루는 화분마다 그루를 갈아 꽂는다(§selectPlantFor). 끝날 때 **첫 화분을 다시 꽂는다**
   (state §selectLeadPlant · [leaf] 0639ec14 둘째 화분 심기 잠김의 같은 뿌리). 던져도 되돌린다 — finally. */
export function nextDay(S, io) {
  try { return nextDayBody(S, io); }
  finally { try { selectLeadPlant(S, io && io.growth); } catch { } }
}
function nextDayBody(S, io) {
  const p = pot0(S);
  /* ★첫 플레이 신호는 **앞뒤 스냅샷의 차이**로 낸다(first_play.js 주석 참고).
     하루가 시작하기 전에 한 장 떠 둔다 — 되감기(catch)로 무른 턴은 아래 attachEvents
     자체가 안 불리므로 유령 이벤트가 안 남는다. */
  const fpBefore = firstPlaySnapshot(S.firstPlay);

  /* ★★ 2026-08-04 새 규칙 — 물은 **회전 시작**이라 하루 진행이 "오늘 줬나"를 안 본다
     (first_play.js §물주기). 물을 준 시루는 그날부터 `startedOnDay` 를 갖고, 하루는
     **시작한 시루만** 나이를 먹인다. 그래서 예전의 `cropWatered` 계산이 통째로 사라졌다.
     표시용으로만 남긴다 — 화면이 "오늘 시작한 시루가 있나"를 읽는다. */
  const cropWatered = !!(S.firstPlay && S.firstPlay.enabled && S.firstPlay.beansprout &&
                         (S.firstPlay.beansprout.pots || [])
                           .some(p => p && p.startedOnDay === S.day));

  /* ★ 상태를 건드리기 전에 계약부터 확인한다 (2026-08-02).
     iframe 을 새로고침하면 ready() 를 통과했던 계약이 사라진다. 그대로 진행하면
     달력만 가고 형태는 그대로인 **반쯤 진행된 턴**이 조용히 남는다.
     여기서 던지면 S 는 손도 안 댄 상태다 — 날짜조차 안 올라간다. */
  /* ★ 첫 플레이는 **Day 1 부터** 검사한다 (2026-08-02 정정).
     예전엔 화분이 있을 때만 봐서, 몬스테라가 오기 전 3일이 계약이 죽은 채로 지나갔다 —
     Day 4 선물에서야 막히고 그때까지 쌓인 콩나물 상태는 근거가 없어진다. */
  const needsGrowth = !!p || !!(S.firstPlay && S.firstPlay.enabled);
  if (needsGrowth && io.growth.assertContract) {
    try { io.growth.assertContract(); }
    catch (e) { e.turnState = 'not_started'; throw e; }
  }
  /* ★ 단계 읽기도 **하루를 시작하기 전에** 확인한다 (2026-08-02 정정).
     끝난 뒤에야 알면 "진행은 됐는데 말린 새순 경계를 못 본" 회차가 생긴다 —
     첫 플레이가 증명하려는 게 딱 그 경계라 조용히 건너뛰면 안 된다. */
  /* ★ 여러 그루면 **전부** 물어본다 (2026-08-15). 하나라도 못 읽으면 오늘을 시작하지 않는다 —
     한 그루만 보고 열면 나머지가 못 읽는 채로 하루를 가고, 그 사실을 아무도 모른다. */
  if (p && io.growth.growthPhase) {
    for (const pot of S.pots) {
      selectPlantFor(S, io, pot);
      const pre = phaseOf(io, S);
      if (pre.error) {
        const e = new Error(`[생장] ${potTag(S, pot)}단계를 읽을 수 없어 오늘을 시작하지 않았습니다 — ${pre.error}`);
        e.turnState = 'not_started';
        throw e;
      }
    }
  }
  /* ★ 빛 이력의 대표 칸을 첫 화분에 다시 맞춘다(state §syncPotLead) — 옛 세이브·판매로
     화분 목록이 바뀌어 있어도 `S.dliHist` 가 늘 첫 화분의 그것을 가리키게 한다. */
  syncPotLead(S);

  /* ★ 12-15 F2 자취 일기 — 날짜를 올리기 «바로 앞»에 그날 한 줄을 적는다(diary §diaryCloseDay · 하네스도 같은 길).
       앞 검사(계약 · 단계)가 던지면 여기 안 온다 — 안 간 하루에 줄이 서지 않는다. 일기가 던져도 하루는 간다(로그만) */
  try { diaryCloseDay(S, { skyOf: d => io.light.skyFor(d, S.sim) }); } catch (e) { pushLog(S, `⚠ 일기 — ${(e && e.message) || e}`); }
  S.day++;
  /* ★ 하루가 갔으니 체력이 **가득 찬다** (2026-08-05 · docs/stamina.md §4).
     이월도 누적도 없다 — 쌓이게 두면 "며칠 참았다가 한꺼번에"가 최적해가 되어
     하루의 리듬이 통째로 사라진다.
     ⚠ 여기가 유일한 회복 자리다. 빨리감기는 이 함수를 날마다 부르므로 저절로 따라온다. */
  resetDay(S, S.day);

  /* 방을 바꿨거나 가구가 사라졌으면 화분을 회수한다(5-4).
     ★ 방(room)까지 넘긴다 — 자유 좌표 화분은 슬롯 목록으로 판단할 수 없다.
       "받치던 가구가 사라졌나 · 그 좌표가 지금 방 밖인가"를 봐야 한다(state.rehomePot).
       옛 세이브(slotId 만)의 좌표 채우기도 여기서 같이 일어난다. */
  /* ★ 가구가 움직였으면 그 위에 얹힌 것들의 좌표를 먼저 맞춘다 (2026-08-06 · 베타테스터 신고).
     자리는 가구를 따라가는데 물건의 `at` 은 안 따라가서, 둘이 어긋나면 조도 계약이 던지고
     그 예외는 hardLock 이라 **판이 통째로 잠긴다**(state.js §reseatOnSlot).
     ⚠ 회수(rehomePot)보다 **먼저** 돈다 — 회수는 "자리가 사라졌나"를 보는데,
       좌표가 어긋난 것은 사라진 것이 아니라 옮겨진 것이라 회수로는 안 고쳐진다. */
  const reseated = reseatAllOnSlots(S, io.light.room.slots);
  if (reseated) pushLog(S, `🪴 가구를 따라 ${reseated}개의 자리를 맞췄습니다`);
  if (p) rehomePot(S, io.light.room.slots, m => pushLog(S, m), io.light.room);
  /* 삽수도 같은 검사를 받는다 — 안 하면 방을 옮긴 뒤 삽수가 방 밖 좌표로 남아
     매일 계약이 던지거나 화면에 없는데 상태에는 사는 유령이 된다. */
  if (S.cuttings && S.cuttings.length) rehomeCuttings(S, io.light.room, m => pushLog(S, '🔧 ' + m));

  const { report, sky, check } = io.light.daily(S.day, S);
  if (!check.ok) pushLog(S, '⚠ 계약 이상 — ' + check.problems.slice(0, 3).join(' / '));

  /* 첫 4일은 열린 시루 하나만 돈다. 몬스테라 엔진과 섞지 않고, 시루가 놓인 방 슬롯의
     DLI를 그대로 모아 4일째 3/2/1끼를 판정한다. 계약 누락은 암흑으로 보완하지 않는다. */
  /* ★ 상점 배송 — **날짜를 올린 뒤에** 받는다. 그래야 "하루 뒤 도착"이 다음 날 아침이 된다.
     조도·생장보다 먼저 두는 이유는 그날 도착한 씨앗을 그날 심을 수 있어야 하기 때문이다. */
  const shop = stepShop(S, { log: m => pushLog(S, m) });
  /* ★ 중고 거래 — **연락이 온다** (2026-08-17 · shop.js §⑦-1).
     배송 바로 뒤에 둔다: 둘 다 「날짜가 오르면 저절로 일어나는 바깥일」이고,
     둘 다 그날 안에 손을 쓸 수 있어야 한다(온 씨앗은 그날 심고, 온 연락은 그날 거래한다).
     ⚠ 이 한 줄이 없으면 올린 물건이 **영영 연락을 안 받는다** — 조용히 그렇게 된다.
       그래서 `tools/test_market.mjs §G` 가 이 배선을 못 박는다. */
  const market = stepMarket(S, { log: m => pushLog(S, m) });

  let firstPlayEvent = null;
  /* ★ 2026-08-04 — **여기서 거두지 않는다.** 하루가 하는 일은 "자라게 하는 것"까지고,
     거두는 것은 `harvestCrop(S, io)`(=[수확하기] 버튼)이다(first_play.js §수확).
     그래서 몬스테라 선물도 이 블록에서 사라졌다 — 선물은 수확에 붙어 있고, 수확이 옮겨 갔다. */
  /* ★★ 시루가 여럿이 되면서 조건이 바뀌었다 (2026-08-04) — 예전 `!beansprout.harvested` 는
     "하나라도 거뒀나"라서, 시차 판에서 **첫 시루를 거두는 순간 나머지가 통째로 멈췄다.**
     이제 조건은 자리를 정했나 하나뿐이고, 어느 시루가 오늘 자라는지는 안에서 가른다. */
  /* ★★★ 2026-08-10 — 여기가 **콩나물 자리 사본 하나**로 작물 전체를 가르고 있었다.
     `beansprout.slotId` 는 대표 시루의 읽기용 사본일 뿐이다(first_play §makeCropSite).
       ① 사본이 빈 채로 하루가 가면 방에 선 작물이 **하나도 안 자란다**(조용히).
       ② **무순만 놓은 판은 무순이 영영 안 자란다** — 콩나물 사본이 null 이라 블록째 건너뛴다.
     ⇒ 묻는 것은 「콩나물 자리가 정해졌나」가 아니라 **「방에 선 시루가 하나라도 있나」**다. */
  const anyCropPlaced = !!(S.firstPlay && S.firstPlay.enabled &&
                           cropSites(S.firstPlay).some(s => placedCropPots(s).length > 0));
  if (anyCropPlaced) {
    const before = structuredClone(S.firstPlay);
    const logLengthBefore = S.log.length;
    try {
      /* ★★ 2026-08-05 — 작물 자리가 **종류마다 하나**라 DLI 도 자리마다 따로 잰다
         (first_play §작물 자리 — 콩나물은 어두워야 하고 무순은 밝아야 해서 한 자리에 못 선다).
         ⚠ 안 놓은 자리는 빼고 넘긴다. 표에 없는 열쇠를 넘기면 advance 가 던진다. */
      /* ★★★ 2026-08-09 — 이제 자리는 **시루마다**다(first_play §자리는 시루마다 따로다).
         그래서 값도 시루마다 뽑는다. 자리 대표값(`cropDli`)은 옛 호출부·옛 검사가 읽으므로
         그대로 같이 낸다 — 둘이 같은 계약에서 나오므로 어긋날 수 없다.
         ⚠ **조도를 새로 재지 않는다.** `cropDliFromReport` 가 하루치 계약에서 꺼내 올 뿐이고,
           그 계약은 `state.placedItems(S)` 가 시루 하나하나를 실어 만든 것이다.
           조도 엔진(light_adapter · data/profiles)은 한 줄도 안 건드렸다. */
      const cropDli = {}, cropDliBySlot = {};
      for (const site of cropSites(S.firstPlay)) {
        for (const p of (site.pots || [])) {
          if (!p || !p.slotId) continue;
          if (check.badSlots && check.badSlots.has(p.slotId))
            throw new Error(`[첫 플레이] ${cropKindOf(site.kind || 'beansprout').ko} 자리 ` +
                            `${p.slotId}의 조도 계약이 잘못됐습니다`);
          cropDliBySlot[p.slotId] = cropDliFromReport(report, p.slotId);
        }
        /* ★ 2026-08-10 — 자리 대표값도 **사본에 기대지 않는다.** 사본(`site.slotId`)이 비었거나
           낡았으면 방에 선 첫 시루의 자리를 대표로 쓴다. 그러지 않으면 위 문지기를 고친 뒤
           advance 가 「자리의 DLI가 올바르지 않습니다」로 던져 판이 그대로 멈춘다.
           ⚠ 사본이 멀쩡한 보통의 판에서는 예전과 **한 글자도 다르지 않다**(첫 가지로 떨어진다). */
        const lead = (site.slotId && cropDliBySlot[site.slotId] != null) ? site.slotId
                   : ((site.pots || []).find(p => p && p.slotId) || {}).slotId || site.slotId;
        if (!lead) continue;
        if (check.badSlots && check.badSlots.has(lead))
          throw new Error(`[첫 플레이] ${cropKindOf(site.kind || 'beansprout').ko} 자리 ` +
                          `${lead}의 조도 계약이 잘못됐습니다`);
        cropDli[site.kind || 'beansprout'] = cropDliBySlot[lead] != null
          ? cropDliBySlot[lead] : cropDliFromReport(report, lead);
      }
      firstPlayEvent = advanceBeansproutDay(S.firstPlay, cropDli, { dliBySlot: cropDliBySlot });

      /* ★★ 마른 날 알림이 사라졌다 (2026-08-04 새 규칙). 그 개념 자체가 없다 —
         물을 안 준 시루는 **아직 시작을 안 한 것**이지 벌을 받는 것이 아니다.
         그래도 잊은 플레이어가 영영 멈춰 있으면 안 되므로 **바뀔 때 한 번** 알린다:
         자라는 시루가 하나도 없는데 대기만 있는 날 = "아무 일도 안 나는 날"이다.
         매일 찍지 않는다(형태 정지·머리공간과 같은 처리다). */
      const stalled = firstPlayEvent.idle > 0 && firstPlayEvent.grew === 0 &&
                      !firstPlayEvent.ready;
      if (stalled !== S._lastCropStall) {
        if (stalled)
          /* ★ 2026-08-10 — 「콩나물」을 뺐다. 무순만 놓은 판이 이제 실제로 도는데(위 §문지기)
             그 판에서 이 줄은 거짓말이었다. 종류를 세는 줄이 아니므로 종류를 안 적는다. */
          pushLog(S, `💧 물을 줘야 자라기 시작합니다 — 시루 ${firstPlayEvent.idle}개가 ` +
                     `기다리고 있습니다 (물을 준 날이 0일차입니다)`);
        S._lastCropStall = stalled;
      }

      /* ★ 다 자란 날은 **바뀔 때만** 남긴다. 안 거두면 이 상태가 며칠이고 이어지는데
         매일 찍으면 기록이 그 줄로 덮인다. 안 거둬도 벌은 없다 — 회전이 멈출 뿐이다. */
      if (firstPlayEvent.justReady)
        /* ★ 2026-08-10 — 여기도 「콩나물」을 뺐다. `justReadyCount` 는 **종류를 가리지 않고**
           센 값이라(advanceBeansproutDay), 무순만 놓은 판에서 콩나물이라 부르면 거짓말이다. */
        pushLog(S, `🥬 ${firstPlayEvent.justReadyCount}시루를 거둘 때가 됐습니다 — ` +
                   `[수확하기]를 눌러 주세요 (거두기 전에는 그 시루의 다음 회전이 시작되지 않습니다)`);

      /* ══ ★★★ **한날에 몰려 익어 손이 모자란 날** (2026-08-27 · [Plan] ⑤) ═══════════
         ------------------------------------------------------------
         ⚠ [Plan] 이 처음 겨눈 자리는 `beansprout_harvest_again` 이었다. 그런데 그 사건은
           **날마다** 나고, `dialogue.js:1684` 가 **「일부러 대사를 안 붙였다」**고 적어 뒀다 —
           *"회전이 5일이라 한 판에 «스무 번 넘게» 난다"*. ⇒ 붙이면 잔소리가 된다.
         ⇒ ★ 그래서 겨눈 것을 다시 보니 **「거뒀나」가 아니라 「손이 모자랄 만큼 몰렸나」**였다.
           ⇒ ⇒ **그 날은 드물다.** 그러면 위 주석이 걱정한 것이 안 일어난다.

         ★★ **새 수를 안 만든다.** 이미 있는 둘에서 읽어 나온다:
```
           시루 한 바퀴에 손 «둘» — 거두기 1 + 다시 심기 1 (ACT_COST)
           ⇒ 오늘 익은 것을 «다 다시 심으면» 드는 손 = justReadyCount × 2
           ⇒ ★ 그것이 «오늘 남은 손»보다 크면 오늘 안에 못 돈다
```
         ⇒ ⚠ 그러니 손 밑천이 바뀌면 이 문턱도 **저절로 따라간다.** 박은 수가 하나도 없다.
         ★ 실측이 이 자리를 가리켰다 — `sowThrew 24`(손이 모자라 못 심은 횟수) ·
           d94·d101·d109 에 여덟 시루가 한날에 익어 그날 손 16 이 필요했다(밑천 14). */
      try {
        const stv = staminaView(S);
        const need = (firstPlayEvent.justReadyCount || 0) * 2;
        if (stv && Number.isFinite(stv.left) && need > 0 && need > stv.left)
          ev.push({ id: 'crop_hands_short', ko: '오늘 거둘 것이 몰렸습니다' });
      } catch { /* 체력을 못 읽으면 말하지 않는다 — 지어내지 않는다 */ }
    } catch (e) {
      /* 콩나물 하루가 터졌으면 날짜·상태를 통째로 되돌려 그날을 다시 밟을 수 있게 한다.
         ★ 이 블록은 이제 growth 를 안 건드린다(선물이 harvestCrop 으로 갔다) — 되돌릴 수 없는
           바깥 상태가 없으므로 되감기가 언제나 완전하다. */
      S.firstPlay = before;
      S.log.length = logLengthBefore;
      S.day--;
      e.coreRolledBack = true;
      e.turnState = 'core_rolled_back';
      throw e;
    }
  }
  /* ★ 밥은 **매일** 먹는다 (2026-08-03 신설 · 2026-08-04 거둔 날까지 포함).
     한 회전 절감(3,000원)을 회전 일수로 고르게 나눠 먹는 것이 "5일 주기로 3,000원"의 모양이다.
     ★ 거둔 날에도 부른다 — 수확이 곳간에 넣고 이 줄이 그날 몫을 꺼낸다. 예전처럼 수확일만
       따로 계산하면 규칙이 둘로 갈린다(그래서 `usedMeals`/`mealsUsed` 이름 어긋남이 났었다).
     ★ 다음 시루가 자라는 중이어도 부른다. 곳간에 남은 것은 그 사이에도 먹는다 —
       이 줄이 위 블록 **안**에 있으면 재파종한 다음 날부터 절감이 통째로 끊긴다. */
  if (S.firstPlay && S.firstPlay.enabled) {
    const ate = eatFromPantry(S.firstPlay);
    firstPlayEvent = firstPlayEvent ? { ...firstPlayEvent, ...ate } : ate;
  }

  /* ★ 삽수는 **여기서 한 번** 돈다 (2026-08-03). 반환구가 둘(도착 전/후)로 갈리기 전이라
     양쪽이 같은 하루를 받는다 — stepTutorial 을 한쪽에만 붙였다가 "수확했는데 안 배웠다"가
     났던 것과 같은 함정을 여기서는 처음부터 피한다.
     ★ 위 첫 플레이 되감기(catch)는 이 줄 **위에서** 끝난다 — 되감긴 턴은 삽수도 안 돈다. */
  const cuttings = stepCuttingsOfTurn(S, io, report);
  const species = stepSpeciesOfTurn(S, io, report);   /* ★ D45 — 삽수 바로 뒤 · 두 반환구가 같은 하루를 받는다 */
  /* ★ 2026-10-10 D59 — 가게(진로 shop · 산 집)의 하루: 기한 지난 주문 · 새 주문 — 손님 이름이 드는 줄은 기록 줄(plan) */
  let jobShop = null;
  try {
    /* ★ D71 — 방 자리는 주문을 굴리는 날에만 센다(getter · 하루 한 번) · ★ 11-03 ctx 는 §shopSourceCtxOf 한 곳(빈 주문판 글과 같은 손) */
    jobShop = stepShopJob(S, shopSourceCtxOf(S, io, report && report.sky));
    for (const e of (jobShop && jobShop.events) || []) if (e && e.ko && (e.id === 'order_new' || e.id === 'order_expired' || e.id === 'shop_open' || e.id === 'shop_ending'))
      pushLog(S, (e.id === 'order_new' ? '📋 ' : e.id === 'order_expired' ? '⌛ ' : e.id === 'shop_ending' ? '🏅 ' : '🪧 ') + e.ko + (e.want ? ` — ${e.want}` : ''));
  } catch (e) { pushLog(S, '⚠ 가게 하루 실패 — ' + e.message); jobShop = { error: e.message, events: [] }; }
  /* ★ 2026-10-24 B 판 «식물 돌봄»(plan-care-career-spec · 총괄 D73 · D80) — 맡김 · 나음 · 기한 · 손님 말은 기록 줄 */
  let jobCare = null;
  try {
    jobCare = stepCareJob(S, careSourceCtxOf(S, io));   /* ★ 11-03 ctx 한 곳(§careSourceCtxOf · 빈 맡김판 글과 같은 손) */
    for (const e of (jobCare && jobCare.events) || []) {
      if (e && e.id === 'care_return' && e.auto && e.won > 0) creditShopOrder(S, e.won, { ko: '돌봄 수고비', log: m => pushLog(S, m) });   /* 기한 날 손님이 수고비를 내고 받아 감 */
      if (e && e.ko && ['care_open', 'care_new', 'care_saved', 'care_return', 'care_expired', 'care_ending'].includes(e.id))
        pushLog(S, (e.id === 'care_new' ? '🩺 ' : e.id === 'care_saved' ? '🌱 ' : e.id === 'care_return' ? '🤝 ' : e.id === 'care_ending' ? '🏅 ' : '🪧 ') + e.ko);
    }
  } catch (e) { pushLog(S, '⚠ 돌봄 하루 실패 — ' + e.message); jobCare = { error: e.message, events: [] }; }
  /* ★ 2026-10-24 C 판 «무늬 육종»(plan-breed-career-spec · 총괄 D74 · D83) — 삽수·새 종의 하루가 돈 뒤 새로 굴려진 것만 표본으로 · 등록은 이름 입력 뒤(registerBreed) */
  let jobBreed = null;
  try {
    jobBreed = stepBreedJob(S);
    for (const e of (jobBreed && jobBreed.events) || []) {
      if (e && e.ko && e.id === 'breed_sample') pushLog(S, '📒 ' + e.ko);
      else if (e && e.ko && (e.id === 'breed_candidate' || e.id === 'breed_ending')) pushLog(S, (e.id === 'breed_ending' ? '🏅 ' : '🔎 ') + e.ko);
    }
  } catch (e) { pushLog(S, '⚠ 육종 하루 실패 — ' + e.message); jobBreed = { error: e.message, events: [] }; }

  /* 몬스테라가 아직 도착하지 않았으면 콩나물만 진행하고 끝낸다.
     ★ 2026-08-04 — 도착은 이제 **턴 안에서 안 일어난다**(harvestCrop 이 준다). 그래서 이 경로에
       화분이 생겨 있는 일이 없다 — `plantArrived` 는 늘 false 다. 칸을 지우지는 않는다:
       화면·재현이 그 이름을 읽고 있고, "이 턴에 도착했나"라는 질문 자체는 여전히 유효하다. */
  if (!p) {
    const earlyTurn = {
      day: S.day, sky, report, slot: null, dli: null, check,
      noPlant: true, plantArrived: false, firstPlayEvent,
      daysPlanted: null,
      growthCalendarDay: null,
      effectiveGrowthDays: null,
      growthPhase: null,
      growthPhaseError: null,
      /* ★ 물주기 (2026-08-04) — 형태 정지(growthBlocked)·머리공간(headroomBlocked)과 **다른 칸**이다.
         셋을 한 칸에 섞으면 처방이 뒤섞인다(등을 켜라 / 자리를 옮겨라 / 물을 줘라).
         ★★ `cropDry`(마른 날)가 **`cropIdle`(시작 대기)로 바뀌었다** — 물이 회전 시작이 되면서
           "빼먹었다"가 아니라 "아직 시작을 안 했다"가 됐다(first_play.js §물주기). */
      /* ★ 몬스테라 물 — 이 경로엔 화분이 없으므로 늘 null 이다. **칸은 반드시 둔다** —
         반환구가 둘인데 한쪽에만 칸이 있으면 화면이 `undefined` 를 읽는다(§809 의 오랜 함정). */
      potWater: null, potDry: null,
      cropWatered, cropIdle: (firstPlayEvent && firstPlayEvent.idle) || 0,
      /* ★ 수확 (2026-08-04) — 물주기와 **다른 칸**이다. 같은 칸에 섞으면 화면이
         "물을 주세요"와 "거두세요"를 못 가른다(둘은 서로를 배제한다 — §수확). */
      cropReady: beansproutReady(S.firstPlay),
      cropJustReady: !!(firstPlayEvent && firstPlayEvent.justReady),
      cropHarvest: beansproutHarvestStatus(S.firstPlay),
      cropWater: beansproutWaterStatus(S.firstPlay, S.day),
      cuttings, shop, market,
      species, alDormantNow: !!(species && species.alDormantNow), jobShop, jobCare, jobBreed,
      breedAlCormWaitDays: (jobBreed && Number.isFinite(jobBreed.alCormWaitDays)) ? jobBreed.alCormWaitDays : null,   /* C — plan f1dd0c27 */
      breedAlNoMotherDays: (jobBreed && Number.isFinite(jobBreed.alNoMotherDays)) ? jobBreed.alNoMotherDays : null   /* D87 — plan(상점 구근 귀띔 hintBreedAlShopCorm) */
    };
    /* ★이 경로도 튜토리얼을 돌려야 한다 (2026-08-03).
       몬스테라가 오기 전(그리고 도착하는 그 날)은 여기서 일찍 반환된다 —
       **수확이 있는 Day 4 가 바로 이 경로**다. 마지막 반환에만 붙였더니
       "수확했는데 배웠다고 안 적히는" 회차가 났다. 하루에 반환구가 둘이면
       둘 다 챙겨야 한다. */
    earlyTurn.tutorial = stepTutorial(S, earlyTurn, io);
    const earlyDone = attachEvents(S, earlyTurn, fpBefore);
    /* ★ 12-16 Plan 01:41 가)(총괄 00:04 «cat1 은 첫 수확 다음 아침부터» · 00:17 ㉮ 되풀이 시계 열림 전에도) — 이 이른 길도 반지하 사건 칸을 부른다.
         ⛔ 전엔 몬스테라 화분이 놓이기 전(둘째 수확 · Day 9~11) 사건 칸이 아예 안 돌아 cat1 이 Day 13 에야 섰다(core f5chips2 · S.tutorial.bjEvents Day 0~11 null).
         아래 마지막 반환(§1588)과 같은 자리 · 같은 꼴(다른 사건이 다 실린 뒤) · 트럭은 onSill 문이라 몬스테라 전엔 안 선다 */
    try { stepBanjihaEvents(S, earlyDone); } catch (e) { earlyDone.bjError = (e && e.message) || String(e); pushLog(S, `⚠ 반지하 사건 — ${earlyDone.bjError}`); }
    return { S, turn: earlyDone };
  }

  /* ★★★ 여러 그루 (2026-08-15) — **화분마다 제 자리의 빛으로 제 하루를 간다.**
     ------------------------------------------------------------
     예전에는 이 자리에 `pot0` 한 그루의 코드가 그대로 펼쳐져 있었다. 그루가 여럿이 되면서
     `stepPlantDay` 로 들어냈고, 여기서는 **돌기만 한다.**
     ⚠ 하루가 안 가는 유령을 만들지 않는다 — 중간에서 멈추지 않고 **모든 화분을 돈 뒤에**
       실패를 판정한다. 한 그루가 터졌다고 나머지가 하루를 안 가면 그 판은 영영 어긋난다
       (`promoteToPot` 이 둘째 화분을 막고 있던 이유가 정확히 이것이다). */
  /* ★★★ 2026-08-17 — **가방에 있는 그루는 하루를 안 간다** (박사님: *"가방으로 회수되면
       성장은 멈춰있는 것으로"*).
     ⚠ 「가방에 있다」는 **자리도 좌표도 없는 것**이다(state §rehomePot `placedOnce`).
       빛을 못 받는 곳에 있으니 자라지 않는 것이 맞고, 무엇보다 **자리가 없으면 조도를
       못 잰다** — 억지로 재면 0 을 넣게 되고 그건 「어두운 자리에 있다」는 딴말이 된다.
     ⚠ 하루가 **통째로 안 세어진다**(유효 생장일도 물 시계도 안 움직인다). 그것이
       「멈춰 있다」의 뜻이다 — 마른 흙과 같은 결이다(§dryBlocked).
     ⚠ 그루가 **전부** 가방에 있어도 하루는 간다. 판이 멎으면 되돌릴 길이 없다. */
  const inBag = (p) => !!(p && p.placedOnce === false && !p.slotId && !p.at);
  const plants = [];
  /* ★ 2026-10-08 — 첫 그루의 잎은 «그 그루가 꽂힌 그 순간»에 읽는다(turn.leafWait · leaf_wait.js).
     루프가 끝나면 마지막 그루가 꽂혀 있어 첫 그루의 잎을 못 읽는다(그루가 여럿일 때). */
  let leafNow = null;
  for (const pot of S.pots) {
    if (inBag(pot)) continue;
    plants.push(stepPlantDay(S, io, pot, { report, sky, check }));
    if (pot === p) leafNow = readLeafNow(io);
  }
  /* 첫 그루가 가방에 있으면 안 돌았다 — 그루가 하나뿐일 때만 그대로 읽는다(꽂을 것이 그것뿐이다) */
  if (!leafNow && p && S.pots.length <= 1) {
    try { selectPlantFor(S, io, p); leafNow = readLeafNow(io); } catch { leafNow = null; }
  }
  /* ★★★ 2026-10-08 — 그루마다 돈 뒤에는 **마지막 화분이 꽂혀 있다.** 이 아래(실패 판정 · stepTutorial 의 leafStats ·
     무늬 축)는 «첫 화분»을 읽어야 하므로 여기서 첫 화분을 다시 꽂는다(state §selectLeadPlant) */
  try { selectLeadPlant(S, io.growth); } catch { }

  /* 전기요금은 **하루에 한 번**이다 — 그루 수와 무관하다(그루마다 더하면 두 배가 된다) */
  S.ledger.electricityWon += (report.energy && report.energy.won) || 0;   // 표시만. 차감 없음

  /* ── 실패 판정 ────────────────────────────────────────────────────────
     ★ 되감기는 **아무 그루도 달력을 안 옮겼을 때만** 할 수 있다. 하나라도 갔으면
       코어만 되감는 것이 오히려 어긋남을 만든다(2026-08-02 정정의 그 사정 그대로). */
  const failed = plants.filter(r => r.error);
  if (failed.length) {
    const advancedAny = plants.some(r => r.calAfter != null && r.calAfter > r.calBefore);
    const first = failed[0];
    const e = first.error;
    const recorded = failed.some(r => r.lightInputRecorded);
    if (!advancedAny && first.calAfter === first.calBefore) {
      S.day--;
      e.coreRolledBack = true;
      e.turnState = recorded ? 'growth_input_recorded' : 'core_rolled_back';
      if (recorded) {
        S.desync = { coreDay: S.day, growthCalendar: first.calAfter, reason: e.message,
                     note: '달력은 되감았지만 오늘 DLI 입력은 growth 이력에 남았을 수 있음' };
      }
    } else if (first.calAfter != null && first.calAfter > first.calBefore &&
               first.calAfter <= first.calBefore + GROWTH_STEPS_MAX * monsteraPaceOf(S.sim && S.sim.monsteraPace)) {   /* ★ 12-16 천장 × 배수 */
      /* growth 는 갔는데 예외만 나왔다(렌더 오류 등). 되감지 않는다 — 날짜는 맞춰 두고,
         이 턴의 결과를 못 받았다는 사실을 상태에 남긴다. */
      S.desync = { coreDay: S.day, growthCalendar: first.calAfter, reason: e.message };
      pushLog(S, `⚠ 이 턴의 결과를 못 받았습니다 — growth 달력 ${first.calAfter}, 코어 ${S.day}일. ` +
                 `날짜는 맞췄지만 형태 결과는 화면에 반영되지 않았습니다`);
      e.coreRolledBack = false;
      e.turnState = 'growth_advanced';
    } else {
      /* null·역행·2일 이상 점프는 진행 여부를 확정할 근거가 없다. 거짓으로 되감거나
         "날짜를 맞췄다"고 하지 않고 잠근 뒤 불확정 상태를 그대로 남긴다. */
      S.desync = { coreDay: S.day, growthCalendar: first.calAfter, reason: e.message,
                   note: 'growth 달력을 확인할 수 없거나 예상한 하루 범위를 벗어남' };
      e.coreRolledBack = false;
      e.turnState = 'unknown';
    }
    throw e;
  }

  /* ── 턴 ──────────────────────────────────────────────────────────────
     ★ 옛 칸은 **첫 화분의 것**이다. 화면·검사·세이브가 전부 그 이름을 읽고 있고,
       한 그루짜리 판에서는 그것이 곧 그 판의 전부다. 그루마다의 값은 `turn.plants` 에 있다. */
  /* ⚠ 그루가 **전부 가방에** 있으면 `plants` 가 빈다 — 옛 칸(`...lead.fields`)이 없어도
     하루는 가야 한다. 그때는 옛 칸을 안 싣는다(「모른다」이지 0 이 아니다). */
  const lead = plants[0] || null;
  const turn = {
    day: S.day, sky, report,
    check,
    ...(lead ? lead.fields : {}),
    /* ★★ 그루마다의 하루 — 여기가 다개체의 정본이다. 첫 칸은 위 옛 칸들과 **같은 값**이다. */
    plants: plants.map(r => ({ potId: r.pot.id, growthId: r.growthId, ...r.fields })),
    firstPlayEvent,
    /* ★ 물주기·수확 — earlyTurn 과 같은 칸. 반환구가 둘이면 둘 다 챙긴다(이 파일의 오랜 함정). */
    cropWatered, cropIdle: (firstPlayEvent && firstPlayEvent.idle) || 0,
    cropReady: beansproutReady(S.firstPlay),
    cropJustReady: !!(firstPlayEvent && firstPlayEvent.justReady),
    cropHarvest: beansproutHarvestStatus(S.firstPlay),
    cropWater: beansproutWaterStatus(S.firstPlay, S.day),
    cuttings, shop, market,
    species, alDormantNow: !!(species && species.alDormantNow), jobShop, jobCare, jobBreed,
    breedAlCormWaitDays: (jobBreed && Number.isFinite(jobBreed.alCormWaitDays)) ? jobBreed.alCormWaitDays : null,   /* C — plan f1dd0c27 */
    breedAlNoMotherDays: (jobBreed && Number.isFinite(jobBreed.alNoMotherDays)) ? jobBreed.alNoMotherDays : null   /* D87 — plan(상점 구근 귀띔 hintBreedAlShopCorm) */
  };
  /* ★ 2026-10-08 — 둘째 잎 기다림 «상태 줄»의 칸([plan] plan-leafwait ③). 실패 판정(위) «뒤»라 무른 턴은 안 센다.
     ⚠ 이 경로(몬스테라가 온 뒤)에만 있다 — 앞 반환구(earlyTurn)는 몬스테라 전이라 칸이 없다(= 모른다 · 줄이 안 뜬다). */
  try {
    const row0 = plants.find(r => r && r.pot === p);
    turn.leafWait = stepLeafWatch(S, { pot: p, row: row0 ? row0.fields : null, leaf: leafNow });
  } catch (e) { turn.leafWait = null; console.warn('[잎 기다림]', e && e.message); }

  /* ★ 순서가 계약이다 (2026-08-02 정정).
     ① 그림이 죽었으면 **단계를 반영하기 전에** 멈춘다 — 안 그러면 화면엔 아무 변화가 없는데
        completed=true 가 되어 "말린 새순을 봤다"가 거짓이 된다.
     ② 단계를 못 읽었으면 그것도 fail-loud — 조용히 경계를 건너뛰지 않는다.
     둘 다 논리 진행(달력·유효 생장·이력·돌본 날)은 이미 기록했고 되감지 않는다.
     ★ 여러 그루면 **먼저 난 것 하나**로 멈춘다 — 하루는 모두가 이미 갔다(위 §실패 판정). */
  for (const r of plants) {
    const f = r.fields, tag = potTag(S, r.pot);
    if (f.drawn === false) {
      S.desync = { coreDay: S.day, growthCalendar: f.growthCalendarDay,
                   reason: f.drawError || '3D 그리기 실패',
                   note: '논리 진행은 양쪽 모두 하루 갔다. 화면의 식물만 낡았다' };
      pushLog(S, `⛔ ${tag}화면을 다시 그리지 못했습니다 — ${f.drawError || '사유 미상'} ` +
                 `(유효 ${f.effectiveGrowthDays}일까지 진행은 됐습니다)`);
      const err = new Error(`[생장] ${tag}3D 를 다시 그리지 못했습니다 — ${f.drawError || '사유 미상'}. ` +
                            `하루는 진행됐고 화면만 낡았습니다`);
      err.turnState = 'growth_advanced';
      err.coreRolledBack = false;
      err.turn = turn;
      throw err;
    }
    if (f.growthPhaseError) {
      S.desync = { coreDay: S.day, growthCalendar: f.growthCalendarDay,
                   reason: f.growthPhaseError,
                   note: '하루는 진행됐지만 단계를 읽지 못해 경계를 확인할 수 없다' };
      pushLog(S, `⛔ ${tag}단계를 읽지 못했습니다 — ${f.growthPhaseError} (하루 진행은 됐습니다)`);
      const err = new Error(`[생장] ${tag}단계를 읽지 못했습니다 — ${f.growthPhaseError}. ` +
                            `하루는 진행됐고 말린 새순 경계를 확인하지 못했습니다`);
      err.turnState = 'growth_advanced';
      err.coreRolledBack = false;
      err.turn = turn;
      throw err;
    }
  }
  /* ★ 첫 플레이가 보는 것은 **선물로 온 그 그루**다(첫 화분). 씨앗으로 심은 그루가
     프롤로그 경계를 대신 넘어 주면 안 된다 — 그 판의 이야기가 딴 그루에서 끝난다. */
  if (S.firstPlay && S.firstPlay.enabled && turn.growthPhase) markMonsteraPhase(S.firstPlay, turn.growthPhase);

  for (const r of plants) {
    const f = r.fields, q = r.pot, tag = potTag(S, q);
    /* ★ HUD 실패는 3D 실패와 등급이 다르다 — 형태는 그려졌고 growth 쪽 숫자판만 죽은 것이라 경고만 한다. */
    if (f.hudError) {
      console.warn(`[생장] growth HUD 갱신 실패(3D 는 그려짐) — ${f.hudError}`);
      pushLog(S, `⚠ ${tag}growth HUD 갱신 실패 — ${f.hudError} (형태는 그려졌습니다)`);
    }
    /* ★ 머리공간 정지·경고도 **바뀔 때만** 남긴다. 문구에 '빛'이라는 말을 넣지 않는다 —
       플레이어가 처방을 헷갈리면 이 규칙은 그냥 "안 자라는 버그"가 된다.
       ⚠ 「바뀔 때만」의 기억은 **그루마다**다. 한 칸으로 두면 두 그루가 번갈아 막힐 때
         서로의 기록을 지워 아무 말도 안 하는 날이 생긴다. */
    const headMsg = f.headroomBlocked || (f.headroom && f.headroom.warn ? f.headroom.reason : null);
    if (headMsg !== q._lastHeadBlock) {
      if (headMsg) pushLog(S, `📏 ${tag}${headMsg}`);
      else if (q._lastHeadBlock !== undefined && q._lastHeadBlock !== null)
        pushLog(S, `▶ ${tag}위가 트였습니다 — 다시 자랍니다`);
      q._lastHeadBlock = headMsg;
    }
    /* ★ 마름 정지 — 머리공간과 **같은 모양**으로 바뀔 때만 남긴다.
       문구에 '빛'을 넣지 않는다: 처방이 「물을 줘라」지 「등을 켜라」가 아니다. */
    if (f.potDry !== q._lastDry) {
      if (f.potDry) pushLog(S, `⏸ ${tag}${f.potDry} — 물을 주면 다시 자랍니다`);
      else if (q._lastDry !== undefined && q._lastDry !== null)
        pushLog(S, `▶ ${tag}흙이 촉촉합니다 — 다시 자랍니다`);
      q._lastDry = f.potDry;
    }
    /* 정지 사유는 바뀔 때만 남긴다 — 매일 찍으면 기록이 같은 줄로 덮인다 */
    const blockHead = v => v ? String(v).split(' — ')[0] : v;   /* ★ 12-25 w3 — 글 속 평균 수는 날마다 다르다. 까닭 이름으로 견준다 */
    if (blockHead(f.growthBlocked) !== blockHead(q._lastBlock)) {
      if (f.growthBlocked) pushLog(S, `⏸ ${tag}자라기를 멈췄습니다 — ${blockHead(f.growthBlocked)}`);
      else if (q._lastBlock !== undefined) pushLog(S, `▶ ${tag}다시 자랍니다`);
    }
    q._lastBlock = f.growthBlocked;
  }

  turn.tutorial = stepTutorial(S, turn, io);
  /* ★ 2026-10-09 [plan] — 오늘 «문에 안 막힌» 모주 자를 마디 수. 화면 자르기 목록과 같은 자다(cuttableNow + cutBlockedReason ·
       무늬 다 자란 잎 수까지 = game.html §drawCuttings). nudge_wait §first_cut 이 읽는다 — 0 이면 사람이 할 것이 없다(독촉 안 함).
       S.cutOpenToday 는 세이브 안 함(하루짜리) · 못 세면 null */
  turn.cutOpenNow = cutOpenCountOf(S, io);
  S.cutOpenToday = { day: S.day, n: turn.cutOpenNow };
  const done = attachEvents(S, turn, fpBefore);
  /* ★ 2026-10-31 총괄 D96 — 반지하 사건(events_banjiha) · 다른 사건이 다 실린 «뒤»에 부른다(그날 사건 대사 · 월세 · 굶음이 섰으면 카드를 미룬다) ·
       카드 하나와 예약된 뒷일(김치 · 반찬 택배)이 같은 turn.events 에 실린다 · 하네스도 같은 길 · ?ev=0 · --ev=0 이면 끔 */
  try { stepBanjihaEvents(S, done, { ctx: bjLeafCtxOf(S, done, io) }); } catch (e) { done.bjError = (e && e.message) || String(e); pushLog(S, `⚠ 반지하 사건 — ${done.bjError}`); }
  /* ★ 12-15 F2 — 밤사이 그루 단계가 바뀐 것을 새 날 일기 몫으로(diary §diaryTurn) */
  try { diaryTurn(S, done); } catch (e) { pushLog(S, `⚠ 일기 — ${(e && e.message) || e}`); }
  return { S, turn: done };
}

/* ★ 12-25 x1 — 새 사건(photo1 · photo2)이 볼 잎: 온 뒤에 난 잎 가운데 «펴진» 것의 수 · 맨 새 잎이 펴져 있나. 못 세면 거짓(카드가 안 선다) */
function bjLeafCtxOf(S, turn, io) {
  try {
    const p = pot0(S), id = turn && turn.growthPhase && turn.growthPhase.phaseId;
    /* 12-26 y1 — photo2 가 볼 것: 첫 화분에 새 잎이 난 날 · 밤사이 첫 화분이 바뀌었나(그날은 새 잎을 못 세어 newLeafToday 가 null · leaf_wait §stepLeafWatch) · 자리에 있나(가방이면 단계를 못 읽어 바로 아래서 돌아간다 — 그날도 바뀐 것은 알린다) */
    const w = S.firstPlay && S.firstPlay.monstera && S.firstPlay.monstera.watch, mine = !!(p && w && w.potId === p.id && w.day === S.day);
    const lead = { leafUp: mine && Number.isInteger(w.upDay) ? w.upDay : null, leafHome: !!(p && (p.slotId || p.at)),
                   leafSwap: mine && w.upDay === S.day && !!turn.leafWait && turn.leafWait.newLeafToday === null };
    lead.varieWait = bjVarieWaitOf(S, turn, p, io);   /* ★ 12-26 y12 */
    if (!p || typeof id !== 'string' || !io.growth || typeof io.growth.leafState !== 'function') return { leafNew: 0, leafOpen: false, ...lead };
    const open = /^leaf_/.test(id), from = Number.isFinite(p.arrivalGrowthDays) ? p.arrivalGrowthDays : Infinity;
    const born = (io.growth.leafState() || []).filter(r => r && !r.dropped && r.leafBirth > from).length;
    return { leafNew: Math.max(0, open ? born : born - 1), leafOpen: open, leafFresh: /^leaf_(young|mid)$/.test(id), ...lead };
  } catch { return { leafNew: 0, leafOpen: false }; }
}

/* ★ 12-26 y12 — 무늬 맞히기 카드가 설 판인가: 첫 화분이 튜토 모그루 · 무늬 잎이 하나라도 났다고 말했고(어제까지 — 오늘 말하는 날은 아니다) · 아직 하나도 안 드러났다.
     ⚠ 카드는 드러내기(shop §assignPotLeafGrades)보다 먼저 정해진다 → 오늘 다 자란 무늬 잎이 있으면 안 세운다. 못 세면 거짓 */
function bjVarieWaitOf(S, turn, p, io) {
  try {
    if (!p || !(p.slotId || p.at) || !isProloguePot(S, p) || Object.keys(p.leafGradesSeen || {}).length) return false;
    if (((turn && turn.tutorial && turn.tutorial.events) || []).some(e => e && e.id === 'varie_lucky')) return false;
    const born = (((io.growth.prologueVarie() || {}).leaves) || []).filter(l => l && l.shown && l.leafBirth != null).map(l => l.leafBirth);
    const rows = io.growth.leafState() || [];
    return rows.some(r => r && r.varie && !r.dropped && born.includes(r.leafBirth)) && !rows.some(r => r && r.varie && r.matured);
  } catch { return false; }
}

function cutOpenCountOf(S, io) {
  try {
    const p = pot0(S);
    if (!p || !io || !io.growth || typeof io.growth.cuttableNodes !== 'function') return null;
    const nodes = io.growth.cuttableNodes();
    if (!Array.isArray(nodes)) return null;
    let vm = null;
    try { const ls = io.growth.leafState && io.growth.leafState(); if (Array.isArray(ls)) vm = ls.filter(r => r && r.varie && r.matured && !r.dropped).length; } catch { vm = null; }
    const opt = { potId: p.id, ...(Number.isInteger(vm) ? { varieMaturedLeaves: vm } : {}) };
    return cuttableNow(S, nodes, { potId: p.id }).filter(n => !cutBlockedReason(S, nodes, n.nodeId, opt)).length;
  } catch { return null; }
}

/* ============================================================
   ★★ 수확 — **게임 화면의 [수확하기] 버튼이 부르는 유일한 함수** (2026-08-04 신설)
   ------------------------------------------------------------
   박사님 지시: *"수확하기를 해야 반영되도록 하자."*

   ★ 규칙 자체는 `first_play.js §수확` 이 갖는다. 여기 있는 이유는 **`io` 가 필요해서**다 —
     첫 수확에는 몬스테라 선물이 딸려 오고, 그건 `io.growth`(setGrowth)와 `io.light`(자리 고르기)를
     쓴다. `state.waterCrop` 이 state 에 있는 것과 같은 판단이다: 그 함수는 `S.day` 만 필요했다.

   ★★ 원자적이다. 선물이 실패하면 **수확도 안 난 것으로 되돌린다.**
     예전에는 이 원자성이 `nextDay` 의 Day 4 되감기였다(날짜까지 되돌렸다). 이제는 날짜가
     이미 확정된 뒤라 되돌릴 것이 **수확 하나뿐**이고, 그래서 오히려 더 완전하다 —
     플레이어는 growth 를 고친 뒤 [수확하기]를 다시 누르면 된다.

   ★★ 배움도 여기서 켠다(learnEventsOf). 배움 ①(첫 수확·식비 절감)·②(어두운 자리)의 증거는
     **거두는 순간**에만 온전하다. 다음 턴으로 미루면 "거두고 바로 다시 심은" 판에서
     `avgDli` 가 초기화되어 배움이 조용히 사라진다.

   ★ 곳간에서 **먹지는 않는다.** 절감은 다음 [다음 날] 부터 하루 600원씩 나간다
     (first_play.js §harvestBeansprout 의 ⚠ — 같은 날 두 번 먹는 것을 막는다).

   반환 { ...수확 결과, arrived, growthPhase, events }
     events 는 `turn.events` 와 **같은 모양**이라 그대로 `dialogue.scriptsForEvents` 에 넣으면 된다:
       beansprout_harvest → learn_harvest → learn_cropDark → monstera_arrived (EVENT_ORDER 가 정렬한다)
============================================================ */
/* ★★ 2026-08-09 — `opt.potIds` 를 주면 **그 시루만** 거둔다(박사님 "각개 수확").
   안 주면 예전 그대로 익은 것을 다 거둔다 — 빨리감기·자동수확이 그 뜻으로 부른다. */
export function harvestCrop(S, io, opt = {}) {
  const fp = S && S.firstPlay;
  if (!fp || !fp.enabled || !fp.beansprout)
    throw new Error('[수확] 첫 플레이 상태가 없습니다 — 거둘 시루가 없습니다');
  if (!io || !io.light || !io.growth)
    throw new Error('[수확] 조도·생장 계약이 필요합니다 — nextDay 와 같은 io 를 넘겨 주세요');
  const b = fp.beansprout;
  let diaryHk0 = null;   /* ★ 12-15 F2 — 거두기 전 작물마다 거둔 횟수(일기 «먼저 거둔 것») */
  try { diaryHk0 = diaryHarvestCounts(S); } catch (e) { diaryHk0 = null; pushLog(S, `⚠ 일기 — ${(e && e.message) || e}`); }
  /* ★ 2026-08-10 — 사본이 아니라 **방에 선 시루**로 묻는다(first_play.harvestBeansprout 과 같은 판정).
     여기가 사본을 보면 무순만 선 판에서 [수확하기]가 통째로 막힌다. */
  if (!cropSites(fp).some(s => placedCropPots(s).length)) {
    const e = new Error('[수확] 시루를 먼저 방 안에 놓아 주세요');
    e.tutorialInput = true; throw e;
  }
  /* ★ 체력 — 오늘 손이 남았나 (2026-08-05 · docs/stamina.md).
     ⚠ **아무것도 바꾸기 전에** 묻는다. 반쯤 거두고 멈추면 그 회전이 통째로 어긋난다.
     ⚠ `tutorialInput` 을 붙인다 — 이건 고장이 아니라 안내다(game.html isRecoverable). */
  {
    const st = canActStamina(S, 'harvest');
    if (!st.ok) throw staminaError('[수확]', '거두기', st);   /* ★ D93 ⑤ m9 */
  }
  /* ★★ 2026-08-04 — `b.harvested`(하나라도 거뒀나)로 막지 않는다. 시차 판에서는 거의 늘 true 라
     **둘째 시루가 익어도 못 거두게 된다.** 판정은 언제나 "익은 시루가 있나"다(first_play.js). */
  if (!beansproutReady(fp)) {
    const st = beansproutHarvestStatus(fp);
    const e = new Error(
      st && st.nextReadyInDays != null
        ? `[수확] 아직 ${st.nextReadyInDays}일 더 자라야 합니다 (${b.ageDays}/${b.harvestDays}일)`
        : (st && st.idleCount
            ? `[수확] 아직 물을 안 준 시루가 ${st.idleCount}개 있습니다 — 물을 줘야 자라기 시작합니다`
            : '[수확] 이미 거둔 시루입니다 — 다시 심어야 또 거둡니다'));
    e.tutorialInput = true; throw e;
  }

  const fpBefore = firstPlaySnapshot(fp);
  const rollback = structuredClone(fp);
  const logLengthBefore = S.log.length;
  const ts = S.tutorial && S.tutorial.enabled ? S.tutorial : null;
  const learnedBefore = ts ? { ...ts.learned } : null;

  let r = null, arrived = null, arrivalPhase = null;
  try {
    r = harvestBeansprout(fp, { day: S.day, potIds: opt.potIds });
    /* 실제로 거뒀으니 손을 쓴다. **던진 뒤가 아니라 성공한 뒤**에 깎는다 —
       실패한 동작에 체력을 물리면 "아무 일도 안 났는데 오늘이 끝났다"가 된다. */
    spendStamina(S, 'harvest');
    /* ★ 2026-08-05 — 종류가 늘어 "콩나물 수확"이 늘 맞는 말이 아니다. 거둔 것을 그대로 적는다 */
    const what = (r.byKind || []).map(g => `${g.kindKo} ${g.pots}개`).join(' · ') ||
                 `시루 ${r.harvestedPots}개`;
    /* ★ 2026-08-16 — **거둔 양을 g 으로 적는다**(first_play §그램). 「3,000원」만 적으면
       거둔 것이 물건이 아니라 돈으로 읽힌다 — 가방·상점·밥상 창이 전부 g 으로 말한다.
       ⚠ g 은 `perPot` 이 낸 낱개를 더한다. 총액을 한 번에 나누면 화면 곳곳의 낱개 합과 갈린다. */
    const harvestG = (r.perPot || []).reduce((a, x) => a + (x.grams || 0), 0);
    /* ★ 2026-10-30 [plan] D90 ⑤ — 꼬리 «밥값 N원어치»(물건 값 10원/g)를 걷었다. 밥상은 한 몫 2,500원이라 같은 채소가 두 값으로 읽혔다 */
    pushLog(S, `🥣 수확 — ${what} · ${r.qualityKo} · ${formatGram(harvestG)}`);
    /* ★★ 겹침 (2026-08-04 · first_play.js §겹침) — 예전 "시루를 늘려도 안 는다"를 대신한다.
       손해의 이유가 시루 수가 아니라 **거두는 때가 겹친 것**이라, 처방도 달라진다:
       "사지 마라"가 아니라 **"물을 날을 달리해 줘라"** 다. */
    /* ★★ 2026-08-15 — **「못 받았습니다」로 끝나면 손해만 남는다.**
       ------------------------------------------------------------
       이 줄은 손해와 처방(날을 달리해라)까지만 말하고 끝났다. 그런데 2026-08-15 밤에
       **못 받은 몫을 파는 자리가 생겼다**(상점 [잉여 채소 넘기기] · pantrysale-to-plan).
       그 자리가 생긴 것을 아는 화면이 [상점] 탭 하나뿐이라, 겹쳐 거둔 사람은 자기가
       손해 본 줄만 알고 **되찾을 길이 있다는 것을 모른 채** 지나갔다(guideaudit §1-8 ①).
       ⚠ **얼마에 넘어가는지는 여기 안 적는다.** 값(85%)은 `cropSurplusQuote` 가 정본이고
         상점이 그때그때 읽어 말한다 — 여기에 베끼면 낡은 숫자가 하나 더 생긴다. */
    const sellTail = ' 못 받은 몫은 **[상점]에서 넘길 수 있습니다**';
    /* ⚠⚠⚠ 2026-08-17 — **이 줄도 닿을 수 없는 자리가 됐다.**
       ------------------------------------------------------------
       박사님이 겹침의 벌을 걷으셨다(*"하루 수확량을 개수에 따라 조절하라는 게 아니었는데…
       식량으로 사용할 수 있는 G수를 조절하란 거지"*  · first_play §겹침 2026-08-17).
       ⇒ `r.overlapLostWon` 은 이제 **늘 0** 이라 이 줄은 안 뜬다.
       ★ 바로 아래 「곳간이 넘쳐 쉬었습니다」와 **같은 처지·같은 처분**이다 — 지우지 않는다.
         `rules.cropOverlapTiredEnabled` 문이 열리면 그대로 살아나고(§겹침), 그때 이 문구가
         말하는 것(「덜 챙겼다 · 날을 달리해라」)이 다시 참이 된다.
       ⚠ 대신 **화면이 조용해진 것은 사실이다.** 이제 같은 날 몰아 거둬도 화면이 아무 말도
         안 한다 — 실제로 손해가 없기 때문이다. 남은 손해는 「하루 300g 을 넘겨 판 만큼
         15% 를 덜 받는다」 하나이고, 그건 밥상 창과 상점이 말한다.
       ⚠ 2026-08-16 — 그 전에도 한 번 고쳤다: 「곳간이 안 비어 있어」는 곳간 한도가 없어지면서
         이미 틀린 까닭이 되어 **질림**으로 바꿔 놓았다. 그 뜻도 이번에 같이 잠긴다. */
    if (r.overlapLostWon > 0)
      pushLog(S, `🥱 같은 것을 같은 날 거듭 거둬 ${formatGram(r.lostGrams || 0)}` +
                 `(밥값 ${r.overlapLostWon.toLocaleString()}원어치)을 덜 챙겼습니다 ` +
                 `(시루 ${r.overlapCount}개가 겹쳤습니다) — 물을 **날을 달리해** 주면 ` +
                 `거두는 날이 어긋나 온전히 받습니다.` + sellTail);
    /* ⚠⚠ 2026-08-16 — 「곳간이 넘쳐 쉬었습니다」 줄은 **닿을 수 없는 자리**가 됐다.
       박사님이 곳간 한도를 걷으셨다(*"남는 거 팔아먹든 하는 거"* · first_play §pantryCapWon)
       — `spoiledWon` 은 이제 늘 0 이다. **줄을 지우지 않고 남긴다**: 한도가 다시 생기는
       날(캐릭터별 냉장고 크기 같은 것) 이 줄이 그대로 살아난다. 지금은 안 뜬다. */
    if (r.spoiledWon > 0)
      pushLog(S, `🗑 보유 채소가 넘쳐 ${r.spoiledWon.toLocaleString()}원어치가 쉬었습니다.` +
                 (r.overlapLostWon > 0 ? '' : sellTail));

    /* ── 선물은 **콩나물을 충분히 겪은 뒤** 한 번만 온다 (2026-08-04) ──
       예전에는 `!fp.monstera.arrived` 하나였다 = **첫 수확**. 박사님이 뒤로 미루셨다:
       *"몬스테라는 좀 더 뒤에 줘야겠다. 먹는 거 재배 좀 더 알려줘야 될 듯."*
       때의 정본은 first_play.monsteraArrivalDue 다 — 여기에 회전 수를 베끼지 않는다.
       ★ `!arrived` 는 그대로 남는다. 조건을 만족한 뒤에도 수확은 계속 나므로,
         이게 없으면 둘째·셋째 수확에서 몬스테라가 또 온다. */
    if (!fp.monstera.arrived && monsteraArrivalDue(fp)) {
      /* 처음부터 정답 창턱에 놓지 않는다 — 도착 후 플레이어가 창가 높은 자리로 옮기는 것이
         두 번째 학습이다. 그래서 **안 자라는 자리**(빛이 최소 미만인 곳)에 내려놓는다.
         ★★ 2026-08-10 — 그 자리를 「가장 어두운 자리」로 골랐더니 반지하에서 **서랍장**
           (`banjiha-dresser:0` · DLI 0.08)이 나왔다. 박사님 설계는 **책상**이다
           (원문: *"몬스테라 책상에 주고 한 10일 정도 지나면…"*).
           ⇒ 규칙에 **예외를 하나 얹는다**: 방에 책상이 있으면 책상, 없으면 예전대로 가장 어두운 곳.
           ⚠ 위 의도는 그대로다 — 반지하 책상은 0.61 이고 서랍장은 0.08 이라 **둘 다 최소 3 미만**,
             즉 「도착 자리에서는 안 자란다 → 옮겨야 한다」는 유도가 한 글자도 안 바뀐다.
           ⚠ 책상이 여럿이면 **첫 칸**(`…-desk:0`)이다. 책상이 없는 방·검사용 가짜 방에서는
             예외가 안 걸리고 예전 규칙이 그대로 돈다. */
      const { report } = io.light.daily(S.day, S);
      const roomSlots = (io.light.room && io.light.room.slots) || [];
      const potDiameter = FIRST_PLAY_ASSETS.monsteraPotDiameterM;
      /* ★ 치수가 숫자로 확인된 자리만 후보다. 폴백 금지 (2026-08-02 정정).
         예전엔 후보가 0칸이면 제약을 통째로 껐다 — 화분이 물리적으로 안 올라가는 자리에
         조용히 놓였다. 0칸이면 그건 데이터 문제이므로 숨기지 않고 던진다. */
      const canHoldPot = new Set(roomSlots
        .filter(s => slotFitsDiameter(s, potDiameter))
        .map(s => s.slotId));
      if (!canHoldPot.size)
        throw new Error(`[첫 플레이] 지름 ${potDiameter}m 화분이 올라가는 자리가 이 방에 없습니다 ` +
                        `(maxPotD 가 숫자로 있는 슬롯 0칸) — 방 데이터를 확인해 주세요`);
      /* ★ 2026-08-05 — 작물 자리가 **전부** 후보에서 빠진다. 예전에는 콩나물 자리 하나만
         뺐는데, 그러면 무순 판 위에 몬스테라가 내려앉는다(자리가 겹친다). */
      /* ★ 2026-08-10 — 시루 자리도 **시루마다**라(§자리는 시루마다 따로다) 사본만 빼면
         자리 사본이 빈 판에서 시루 위에 몬스테라가 내려앉는다. 시루 하나하나를 뺀다. */
      const cropSlotIds = new Set(cropSites(fp)
        .flatMap(s => [s.slotId, ...(s.pots || []).map(p => p && p.slotId)])
        .filter(Boolean));
      const cands = [...(report.slots || [])]
        .filter(s => s && !cropSlotIds.has(s.slotId) && canHoldPot.has(s.slotId) &&
                     typeof s.dli === 'number' && isFinite(s.dli));
      /* 책상 칸 — 가구 uid 는 `{방}-desk` 이고 슬롯 열쇠는 `{uid}:{칸}` 이다(house_rooms.json).
         프로파일이 `owner:"desk"` 를 실어 주면 그것도 같이 본다. */
      const isDesk = (slotId) => {
        const uid = String(slotId).slice(0, String(slotId).lastIndexOf(':'));
        if (uid.endsWith('-desk') || uid === 'desk') return true;
        const rs = roomSlots.find(s => s && s.slotId === slotId);
        return !!(rs && rs.owner === 'desk');
      };
      const desks = cands.filter(s => isDesk(s.slotId))
                         .sort((x, y) => String(x.slotId).localeCompare(String(y.slotId)));
      const spot = desks[0] || cands.sort((x, y) => x.dli - y.dli)[0];
      /* ══ ★★★ 2026-08-23 — **자리를 다 채우면 판이 잠기던 것** (하네스가 잡았다) ═══════
         ------------------------------------------------------------
         옛 줄: `if (!spot) throw …` — `spot` 은 **작물 자리를 뺀 뒤**의 후보다.
         그래서 퀘스트가 시키는 대로 시루를 늘려 **자리를 다 채운 판**에서, 첫 수확 때
         이 줄이 던졌다. `harvestCrop` 이 화면의 `guard()` 안에서 도는지라
         **판이 통째로 잠겼다**(`hardLock=1` · [다음 날]이 영영 안 눌린다).
         ⇒ 실측: `night_play --play guided` 가 **Day 8 에 그렇게 죽었다.**
           안내를 무시한 판(시루 하나)은 안 죽는다 — **시키는 대로 한 사람만 죽는다.**

         ★ 문지기가 **두 가지를 못 가르고 있었다:**
           ㉠ 이 방에 화분이 올라갈 자리가 **원래 없다**   → 방 데이터 문제. 던지는 게 맞다
           ㉡ 지금 작물이 **다 차지하고 있다**             → 판의 형편. 던지면 안 된다
         ⇒ ㉠ 은 바로 위 `canHoldPot.size` 가 이미 본다. 여기서는 ㉡ 만 걸리고 있었다.
         ⇒ ★ 그리고 **화분은 어차피 `slotId: null` 로 가방에 온다**(2026-08-17 §선물은 가방으로).
           자리가 필요 없어졌는데 자리를 요구하는 문지기만 남아 있던 것이다.

         ⇒ 그래서 **작물을 뺀 후보가 비어도 안 던진다.** 대신 「이 방에 놓을 수 있는 칸이
           빛 보고까지 서 있나」만 본다 — 그것이 ㉠ 이다.
         ⚠ `spot` 셈은 그대로 둔다. 지우면 「어느 자리가 좋은가」를 다시 셀 때 근거가 사라진다. */
      const roomHasSpot = (report.slots || []).some(s => s && canHoldPot.has(s.slotId) &&
                            typeof s.dli === 'number' && isFinite(s.dli));
      if (!roomHasSpot)
        throw new Error('[첫 플레이] 몬스테라가 도착할 화분 자리를 찾지 못했습니다 — ' +
                        '이 방에는 화분이 올라갈 칸이 없습니다(방 데이터를 확인해 주세요)');

      /* ★★★ 2026-08-17 — **선물은 가방으로 온다** (박사님: *"처음에 몬스테라 주는 거
           인벤에 줘서 드래그해서 배치하거나 누르면 좌측이나 우측 바닥에 배치되도록 해
           (기존 배치된 거 피해서)"*)
         ══════════════════════════════════════════════════════════════
         ⚠ 예전에는 **책상 칸에 저절로 놓였다.** 그러면 「어디에 둘까」라는 이 게임의 첫
           물음이 통째로 건너뛰어지고, 플레이어는 자기가 안 고른 자리에서 시작한다.
           (그 자리를 고르느라 위 `desks[0] || 제일 어두운 칸` 이라는 셈까지 있었다.)
         ⇒ **자리를 안 준다.** `slotId: null` 이면 화분은 「아직 아무 데도 안 놓은」 상태로
           남고(§syncRoom 이 그 상태를 이미 안다 — 방에 부탁하지 않는다), 가방 칸으로 서서
           끌거나 눌러서 놓는다. 누르면 바닥 구석에 선다(§provisionalSpot).
         ⚠ 위 `spot` 셈은 **안 지웠다** — 못 놓을 자리뿐인 방을 가려내는 문지기로 아직 쓴다.
           자리가 하나도 없으면 여기서 던지는 것이 맞다(방이 잘못된 것이다). */
      arrived = givePlant(S, io, { slotId: null });
      /* ★ 도착은 setGrowth 가 그려졌고 **단계까지 읽힌 뒤에만** 완성된다 (2026-08-02 정정).
         ★ 도착에서는 **'정보 없음'도 실패다** — 일일 루프와 등급이 다르다. 단계 없이 열면
           monstera.growthPhase 가 null 로 굳고, markMonsteraPhase 가 매번 조용히 no-op 해서
           **completed 가 영영 false** 인 개체가 남는다. 근거 없이 문을 열지 않는다. */
      const gp = phaseOf(io, S);
      const gpError = gp.error ||
        (gp.phase ? null : 'growth 가 growthPhase() 를 내지 않습니다 — 단계 계약이 없습니다');
      if (gpError) {
        S.pots.length = 0;                    // 되돌리기 전에 방금 만든 화분을 거둔다
        const err = new Error(`[첫 플레이] 도착한 몬스테라의 단계를 읽지 못했습니다 — ${gpError}`);
        /* ★ growth 쪽은 **코어가 못 되감는다** — setGrowth(도착 진행도) 는 이미 적용됐다.
           ⚠ 그래도 잠그지 않는다: setGrowth 는 절대값 점프라 [수확하기]를 다시 누르면
             같은 자리에 다시 꽂혀 두 쪽이 맞는다. 재시도가 정답인 상태다. */
        err.growthJumpApplied = arrived.arrivalGrowthDays;
        throw err;
      }
      /* ★ 화분을 통째로 넘긴다 — slotId 만 넘기면 좌표가 사본에서 빠진다. */
      markMonsteraArrived(fp, arrived);
      markMonsteraPhase(fp, gp.phase);
      arrivalPhase = gp.phase;
      /* ★ 문구가 바뀐 이유 — **오는 물건이 바뀌었다** (2026-08-04).
         이제 줄기 하나짜리 어린 포기가 온다(state.ARRIVAL = 유효 45일).
         "이건 좀 더 어려울 거야"는 이미 자란 포기를 받을 때의 말이라 화면과 어긋난다. */
      pushLog(S, '🌱 “콩나물을 잘 키웠구나. 작은 걸 하나 줄 테니 키워 봐라.”');
    }
  } catch (e) {
    /* givePlant 는 setGrowth 성공 뒤에만 화분을 만들고, 위에서 실패하면 바로 거둔다.
       그래서 여기서 화분이 없으면 바깥 상태도 커밋되지 않았다 — 수확을 통째로 무른다. */
    if (!pot0(S)) {
      S.firstPlay = rollback;
      S.log.length = logLengthBefore;
      e.harvestRolledBack = true;
      /* ★ 무른 것은 **코어뿐**이다 — growth 는 이미 점프한 뒤일 수 있다.
         로그를 자른 **뒤에** 남긴다(먼저 남기면 위 truncate 에 같이 잘린다). */
      if (e.growthJumpApplied != null)
        pushLog(S, `⚠ 수확은 물렀지만 growth 는 이미 유효 ${e.growthJumpApplied}일로 ` +
                   `점프한 뒤입니다 — 옆 창의 몬스테라는 남아 있습니다. ` +
                   `[수확하기]를 다시 누르면 같은 값으로 다시 맞춰집니다`);
    } else {
      e.harvestRolledBack = false;
    }
    throw e;
  }

  /* ── 사건 · 배움 ─────────────────────────────────────────────
     ★ 순서는 여기서 안 정한다 — `dialogue.EVENT_ORDER` 가 정본이다(수확 → 배움 → 도착). */
  const events = firstPlayEventsOf(fpBefore, fp);
  if (ts) {
    /* ★ 증거는 **이 회전이 실제로 식비를 덜었나**(cycleSavedWon)다 — tutorial.noteLearning 참고.
       예전 증거(`foodSavedWon` = 그날 곳간에서 꺼낸 돈)는 이제 수확과 **다른 날**에 난다. */
    noteLearning(ts, { harvested: true, cycleSavedWon: r.cycleSavedWon, cropAvgDli: r.avgDli });
    events.push(...learnEventsOf(ts, learnedBefore));
  }
  /* ★ D35 — 반찬가게 주문(창 안의 첫 수확이면 그날 거둔 몫을 사 간다 · §neighborOrderStep) */
  { const no = neighborOrderStep(S, { harvested: true }); if (no) events.push(no); }
  if (diaryHk0) { try { diaryNoteHarvest(S, diaryHk0); } catch (e) { pushLog(S, `⚠ 일기 — ${(e && e.message) || e}`); } }   /* ★ 12-15 F2 */
  return { ...r, arrived, growthPhase: arrivalPhase, events };
}

export function runDays(S, io, n, onTurn) {
  const turns = [];
  for (let i = 0; i < n; i++) {
    const { turn } = nextDay(S, io);
    turns.push(turn);
    if (onTurn) onTurn(turn);
  }
  return { S, turns };
}

/* ============================================================
   ★ 빨리감기 · 이벤트 점핑 (2026-08-03 신설)
   ------------------------------------------------------------
   박사님 확정(2026-08-03):
     "약간 빠른 진행으로 빨리감기 형태로 해서, 집 전경으로 봐도 식물이 쪼끔 자라는 게 보이고"
     "점점 자라는 모습을 보여주면서 점핑하게 해주면 될 것 같은데"

   ★★ 순간이동이 아니다. **하루씩 진짜로 돈다.**
     `nextDay` 를 msPerDay 간격으로 반복해서 부를 뿐이고, 지름길은 **하나도 없다** —
     계약 검증 · setDailyLight(null 포함) · advanceTo 를 전부 그대로 지난다.
     그래서 어두운 자리에 둔 채 감으면 **날짜만 가고 형태는 그대로**다. 그게 이 게임의 핵심이라
     빨리감기에서 깨지면 안 된다(docs/first_play.md — "자리가 결과를 바꾼다").
     식물 게임에서 자라는 장면 자체가 볼 것이므로, 건너뛰어서 그걸 없애지 않는다.

   ★ 이 파일은 여전히 UI를 모른다.
     그리는 것은 `onDay(turn, info)` 를 받은 쪽 몫이다. document·window·DOM 을 안 쓴다.
     타이머조차 갈아 끼울 수 있게 열어 뒀다(opt.timers) — 헤드리스 재현이 실제 시간을 안 기다린다.

   ★ 이벤트 정지 목록은 docs/time_modes.md §이벤트 정지 목록이고,
     신호는 **first_play.js 가 이미 내던 것**을 쓴다(firstPlayEventsOf). 새 체계를 만들지 않았다.
     형태 단계 전환만 여기서 본다 — 그건 first_play 상태가 아니라 growth 가 낸 turn.growthPhase 다.

   ⚠ 정지 목록에 **`growthBlocked`(빛 부족)는 넣지 않았다.** 의도적이다.
     time_modes.md 는 "밴드가 나빠짐"을 정지 사유로 적어 두었지만, 첫 플레이에서 그러면
     **어두운 자리에 두자마자 첫 턴에 멈춘다** — "며칠이 지나도 안 자란다"를 볼 수가 없다.
     배속 모드의 처방(§"정지 대신 알림")대로 **알림으로만** 낸다: onDay 의 info.blocked 로 매일 나가고,
     정지가 필요하면 호출부가 `stopOnBlock:true` 로 켠다(기본 꺼짐).

   ══ ★★ 물주기와 어떻게 맞물리나 (2026-08-04 새 규칙으로 다시 정함) ═══════════
   ★ 물이 **회전 시작**이 되면서(first_play.js §물주기) 이 자리의 질문이 바뀌었다.
     예전 질문: "매일 눌러야 하는데 빨리감기 중에는 못 누른다 — 어떡하나."
     지금 질문: **"물을 줄 수 있는데 안 준 시루가 있으면 서는 게 맞나."**

     jump (반지하 튜토 = 첫 플레이 진행 중)   시작 대기가 **생기면 선다**  `stopOnIdle` 기본 켜짐
     fast (그 뒤 · 본편)                      물을 **같이 준다**           `autoWater` 기본 켜짐

   ★★ 왜 점핑은 서나 — **안 서면 헛돈다.** 새 규칙에서 물을 안 준 시루는 자라지 않으므로
     수확 이벤트가 **영영 안 온다.** 그대로 두면 60일 한도까지 감고 화면은 이유를 말할 창구가
     없다. 서면 정지 사유가 곧 답이다("물을 줘야 시작합니다"). 이 근거는 옛 규칙과 같다.
   ★★ 그런데 **매일 서지는 않는다.** 마른 날은 매일 왔지만 시작 대기는 **생기는 순간이 있다** —
     게임을 시작할 때와 다시 심은 뒤다. 그래서 **전환에서만** 선다(`turn.cropIdle` 이 0에서
     올라간 턴). 매일 서면 [다음 날]과 같아지고, 안 서면 헛돈다 — 전환이 그 사이다.
   ★ 왜 배속은 주나 — **배속에서 서면 배속이 하루짜리가 되어 기능이 사라진다.**
     그리고 이것은 **지름길이 아니다**: 배속의 자동 급수는 **하루에 한 시루씩**이라
     손으로 매일 [물 주기]를 누른 것과 한 글자도 다르지 않다.
     ⚠ 그래서 배속은 **저절로 시차를 만든다** — 그것도 손과 같은 결과다. 한꺼번에 시작하고
       싶으면 그것이 오히려 손으로만 되는 일(`waterCrop(S, {all:true})`)이다.
     ⚠ 그 대신 **배속은 튜토 이후 전용**이라(timeModeOf) 배우는 구간으로는 새지 않는다.

   ★ 둘 다 호출부가 명시로 뒤집을 수 있다(`stopOnIdle` · `autoWater`). 조용한 기본값이 아니라
     **모드에서 유도한 기본값**이라, 모드가 바뀌면 같이 바뀐다.
     옛 이름 `stopOnDry` 도 받는다 — 화면·재현이 아직 그 이름으로 부를 수 있다.
   ★ 시루를 아직 안 놓았거나 전부 자라는 중이면 대기가 없다 — 두 규칙 다 아무 일도 안 한다.

   ══ ★★ 수확과 어떻게 맞물리나 (2026-08-04) ═══════════════════════════════
   ★★ **두 모드가 다 선다.** 물과 달리 여기서는 답이 갈리지 않는다 — `stopOnReady` 기본 켜짐.

     jump (첫 플레이)  거둘 수 있게 되면 **선다.** 박사님 확정 —
                       "첫 수확은 이 구간이 가르치는 것이다."
                       ⚠ 안 서면 더 나쁘다: 수확이 손 동작이 된 뒤로 **거두기 전에는
                         다음 이벤트가 영영 안 온다.** 안 서면 60일 한도까지 헛돈다.
     fast (튜토 이후)  **선다.** 물과 같은 논리가 서는지 재 봤고, **한 곳에서 안 선다:**

       물을 세우면 배속이 죽는가?  죽는다. 마른 날은 **매일** 오므로 30일 배속이 1일이 된다(-97%).
       수확을 세우면?              안 죽는다. 거둘 날은 회전당 한 번이고, 배속은 **재파종을
                                   대신 안 하므로** 한 번 거두면 다음 회전이 시작되지 않는다.
                                   ⇒ 한 번 감는 동안 **최대 한 번** 선다.
       "결과가 손과 같은가"는 수확도 참이다(품질은 dliHist 로 이미 확정됐고 거두는 시각이
       그 값을 못 바꾼다). 그러나 **정지 비용이 물과 두 자릿수 다르다** — 물은 자동으로 줄
       이유가 그 비용이었지, 논리가 성립한다는 것만으로는 자동이 되지 않는다.

     ★ 그리고 자동수확은 박사님이 **나중 보상**으로 확정했다(아이템·특수보상·업적).
       배속에서 지금 켜면 그 보상이 미리 새어 나간다 — 배속은 튜토 이후 **전 구간**이다.

   ★ 정지는 **전환(`beansprout_ready` 사건 · `turn.cropJustReady`)** 에서만 난다.
     "지금 거둘 수 있다"로 세우면 안 거둔 채로 다시 감을 때마다 첫날에 또 서서 못 돈다.

   ★★ 자동수확 자리 — `S.perks.autoHarvest` (state.js §perks). **지금은 늘 꺼져 있다.**
     켜지면 여기서 이렇게 돈다: `stopOnReady` 기본값이 false 가 되고, tick 이 `autoWater` 와
     같은 자리에서 `harvestCrop(S, io)` 를 부른다(첫 수확 선물까지 같은 함수가 처리한다).
============================================================ */

/* 한 번에 갈 수 있는 최대 일수. 이벤트가 영영 안 오는 경우(어두운 자리)에도 반드시 선다. */
export const JUMP_MAX_DAYS = 60;
/* ★ 튜토 이후에는 이벤트 점핑이 없다(time_modes.md §"점핑은 튜토 전용으로 잠근다").
   배속은 남지만 **한 번에 이만큼까지**다 — 상한이 없으면 배속이 사실상 점핑이 된다. */
export const FAST_MODE_MAX_DAYS = 30;
export const DEFAULT_MS_PER_DAY = 120;

/* ★ 시간 모드는 상태에서 유도한다. 호출부가 고를 수 있게 두면 잠금이 아니다.
     jump  반지하 튜토리얼 진행 중 — 이벤트까지 점핑할 수 있다
     fast  그 외(튜토 완료·본편) — 배속만. 박사님 확정: "초보 이후부터는 스킵은 없어" */
export function timeModeOf(S) {
  const fp = S && S.firstPlay;
  return (fp && fp.enabled && !fp.completed) ? 'jump' : 'fast';
}

/* 다음에 멈출 이벤트가 무엇인지 미리 — 버튼 문구용. 튜토가 아니면 null(점핑 자체가 없다). */
export function nextEventPreview(S) {
  const fp = S && S.firstPlay;
  if (!fp || !fp.enabled) return null;
  return firstPlayNextEvent(fp);
}

const STOP_KO = {
  event: '이벤트 도달',
  maxDays: '한도 도달',
  stopped: '중단',
  error: '오류',
  drawError: '그리기 실패',
  hudError: 'HUD 실패',
  desync: '어긋남',
  callbackError: '화면 갱신 중 오류',
  blocked: '형태 정지',
  idle: '물을 줘야 시작합니다',
  dry: '물을 줘야 시작합니다',        // 옛 이름 — 화면이 아직 이 열쇠를 알 수 있다
  ready: '거둘 때가 됐습니다'
};

/* 자동수확 보상을 가졌나 — **지금은 늘 false** 다(state.js §perks). 켜고 끌 자리만 둔다.
   여기 한 곳에서만 읽는다: 자리를 여러 곳에서 읽기 시작하면 나중에 켤 때 반씩 켜진다. */
export function hasAutoHarvest(S) {
  return !!(S && S.perks && S.perks.autoHarvest);
}

/* ★ 한 번에 하나만 돈다. 모듈 단일 상태인 이유는 계약이 `stopFastForward()` 라서다 —
   핸들을 안 들고도 멈출 수 있어야 페이지 이탈·오류에서 유령 턴이 안 남는다. */
let RUN = null;

export function isFastForwarding() { return !!RUN; }

/* 사용자가 중단. 돌고 있지 않으면 아무 일도 안 하고 false 를 낸다(두 번 눌러도 안전). */
export function stopFastForward(reason = 'stopped') {
  if (!RUN) return false;
  RUN.finish(reason, {});
  return true;
}

/* ══════════════════════════════════════════════════════════════════════════
   ⚠⚠⚠ **화면은 이것을 안 부른다. 재현·측정 전용이다.** (2026-08-09 박사님 확정)
   ------------------------------------------------------------
   박사님: *"빨리감기는 없애. 하루넘기기만 살리자."*
   그래서 `game.html` 에서 [빨리감기] 버튼과 그 배선을 통째로 걷어냈다.
   플레이어가 날을 건너뛰는 손은 이제 **[다음 날] 하나뿐**이다.

   ★ 그런데 **이 함수는 안 지웠다.** 지우면 같이 죽는 것이 있다:
     ① `tools/test_fastforward.mjs` 20항목 — 「이벤트에서 선다 · 저광은 날짜만 간다 ·
        중단하면 그 날에 선다 · 오류 턴에서 즉시 멈춘다 · 타이머가 안 남는다」.
        그 다섯은 화면이 안 부른다고 없어지는 약속이 아니다 — **하루 루프의 계약**이다.
     ② 밸런스 측정이 이 길로 돈다(90일치 경제를 재는 재현이 지금 그렇게 돈다).
     ③ `test_balance_routes` · `test_oneroom` · `probe_tutorial_length` 이
        `FAST_MODE_MAX_DAYS` · `JUMP_MAX_DAYS` · `timeModeOf` 를 상수로 빌려 쓴다.

   ⇒ **화면에 다시 붙이지 마라.** 붙이면 「플레이어가 날을 건너뛴다」가 되살아나고,
     그건 박사님이 없애라고 하신 바로 그것이다.
   ══════════════════════════════════════════════════════════════════════════ */
export function startFastForward(S, io, opt = {}) {
  if (RUN) throw new Error('[빨리감기] 이미 돌고 있습니다 — 먼저 멈춰 주세요');

  const mode = timeModeOf(S);
  const untilEvent = opt.untilEvent === undefined ? (mode === 'jump') : !!opt.untilEvent;

  /* ④ 튜토 전용 잠금 — 조용히 false 로 낮추지 않는다. 낮추면 호출부는 점핑한 줄 안다. */
  if (untilEvent && mode !== 'jump')
    throw new Error('[빨리감기] 이벤트 점핑은 반지하 튜토리얼 전용입니다 — ' +
                    '이후에는 배속만 됩니다(maxDays 를 정해 주세요)');

  let maxDays = opt.maxDays;
  if (mode === 'jump') {
    maxDays = Number.isFinite(maxDays) ? Math.min(Math.floor(maxDays), JUMP_MAX_DAYS) : JUMP_MAX_DAYS;
  } else {
    if (!Number.isFinite(maxDays))
      throw new Error('[빨리감기] 배속에는 maxDays 가 필요합니다 — 무한 진행은 없습니다');
    maxDays = Math.floor(maxDays);
    if (maxDays > FAST_MODE_MAX_DAYS)
      throw new Error(`[빨리감기] 배속은 한 번에 ${FAST_MODE_MAX_DAYS}일까지입니다 — ${maxDays}일은 점핑입니다`);
  }
  if (maxDays < 1) throw new Error('[빨리감기] maxDays 는 1 이상이어야 합니다');

  /* 시작하기 전에 막을 수 있는 입력 실수는 여기서 막는다 — 첫 턴에 예외로 터지면
     "빨리감기를 눌렀는데 오류만 떴다"가 된다. 고쳐서 다시 누를 수 있는 안내다. */
  const fp = S.firstPlay;
  /* ★ 2026-08-10 — 같은 문지기다. 자리 사본(`beansprout.slotId`) 대신 **방에 선 시루**를 센다
     (위 §하루 진행과 같은 판정). 화면의 [빨리감기]는 걷혔지만 헤드리스 재현·밸런스 측정이
     이 길로 돌기 때문에, 여기만 옛 사본을 보면 재는 자가 또 틀린다. */
  if (fp && fp.enabled && !cropSites(fp).some(s => placedCropPots(s).length > 0)) {
    const e = new Error('[빨리감기] 열린 시루를 먼저 방 안에 놓아 주세요');
    e.firstPlayInput = true;
    throw e;
  }

  const msPerDay = Number.isFinite(opt.msPerDay) ? Math.max(0, opt.msPerDay) : DEFAULT_MS_PER_DAY;
  /* 타이머 주입구. 기본은 전역이고, 재현에서는 가짜 시계를 넣어 **실제 시간을 안 기다린다**.
     ★ 여기서 window 를 뒤지지 않는다 — 이 파일은 UI를 모른다(맨 위 주석). */
  const timers = opt.timers || {
    setTimeout: (fn, ms) => setTimeout(fn, ms),
    clearTimeout: (id) => clearTimeout(id)
  };
  const stopOnBlock = !!opt.stopOnBlock;
  /* ★ 물주기 — **모드에서 유도한다**(위 §물주기와 어떻게 맞물리나). 지어낸 기본값이 아니다.
     둘이 동시에 켜지는 일은 없다: 자동으로 주면 마를 날이 없고, 마르면 안 준 것이다. */
  /* 옛 이름(`stopOnDry`)도 받는다 — 뜻이 "물 때문에 선다"로 같아서 갈아타는 동안 안 깨진다 */
  const idleOpt = opt.stopOnIdle === undefined ? opt.stopOnDry : opt.stopOnIdle;
  const stopOnIdle = idleOpt === undefined ? (mode === 'jump') : !!idleOpt;
  const autoWater = opt.autoWater === undefined ? (mode === 'fast') : !!opt.autoWater;
  /* ★ 수확 — **두 모드가 다 선다**(위 §수확과 어떻게 맞물리나). 모드에서 유도하지 않는 이유는
     둘의 답이 같기 때문이다. 유일하게 이 값을 끄는 것은 **자동수확 보상**이고, 지금은 늘 꺼져 있다. */
  const stopOnReady = opt.stopOnReady === undefined ? !hasAutoHarvest(S) : !!opt.stopOnReady;
  const onDay = typeof opt.onDay === 'function' ? opt.onDay : null;
  const onStop = typeof opt.onStop === 'function' ? opt.onStop : null;

  const startDay = S.day;
  const run = {
    mode, untilEvent, maxDays, msPerDay, stopOnBlock, stopOnReady,
    days: 0, timerId: null, done: false,
    /* null = 아직 한 턴도 안 돌았다 — 첫 턴의 판단이 그 뒤와 다르다(아래 tick 참고) */
    lastIdle: null,
    lastPhaseId: (fp && fp.monstera && fp.monstera.growthPhase)
      ? fp.monstera.growthPhase.phaseId : null,
    lastBlocked: S._lastBlock === undefined ? null : S._lastBlock,
    finish
  };

  /* ⑤ 타이머는 **여기 한 곳에서만** 만들고 지운다. 여러 곳에서 만들면 반드시 하나가 남는다. */
  function schedule() {
    if (run.done) return;
    run.timerId = timers.setTimeout(tick, msPerDay);
  }
  function clear() {
    if (run.timerId == null) return;
    const id = run.timerId;
    run.timerId = null;
    try { timers.clearTimeout(id); } catch { /* 시계가 이미 사라졌으면 남길 것도 없다 */ }
  }

  /* 정확히 한 번만 끝난다. RUN 을 먼저 비우므로 onStop 안에서 다시 시작해도 안전하다. */
  function finish(reason, info) {
    if (run.done) return;
    run.done = true;
    clear();
    if (RUN === run) RUN = null;
    pushLog(S, `⏩ 빨리감기 종료 — ${STOP_KO[reason] || reason} · ${run.days}일 진행 ` +
               `(Day ${startDay} → ${S.day})`);
    if (onStop) {
      /* ★ onStop 이 던져도 타이머는 이미 지웠다. 여기서 삼키지 않으면 호출부의 UI 오류가
         빨리감기 정리 실패로 번진다 — 로그로 남기고 넘어간다. */
      try { onStop(reason, { ...info, reason, days: run.days, day: S.day, startDay, mode }); }
      catch (e) { console.error('[빨리감기] onStop 처리 중 오류', e); }
    }
  }

  function tick() {
    run.timerId = null;
    if (run.done) return;

    const fpBefore = firstPlaySnapshot(S.firstPlay);
    const desyncBefore = S.desync;

    /* ★ 배속은 물을 같이 준다 — 손으로 [물 주기]를 누른 것과 **같은 함수·같은 결과**다
       (위 §물주기와 어떻게 맞물리나). 놓지 않았거나 이미 거둔 시루면 아무 일도 안 한다. */
    /* ★ **하루에 한 시루씩**이다 — 손으로 매일 [물 주기]를 누른 것과 같은 결과다.
       `{all:true}` 로 주면 손보다 빨라져 그것이 지름길이 된다. 여기서는 안 준다. */
    if (autoWater) {
      const b = S.firstPlay && S.firstPlay.enabled ? S.firstPlay.beansprout : null;
      /* ★ 2026-08-10 — 여기도 사본이 아니라 방에 선 시루로 묻는다 */
      if (b && placedCropPots(b).length) waterBeansprout(S.firstPlay, S.day);
      /* ★ 몬스테라도 **같은 표에 얹는다**(위 §물주기와 어떻게 맞물리나). 새 갈래를 만들면
         두 벌이 되고 두 벌은 어긋난다.
         ★ 밴드는 **어제 것**을 쓴다 — 오늘 빛은 아직 안 넣었다. 주기가 하루 어긋날 수는 있으나
           물은 「줄 때가 됐나」만 보므로 그 하루가 결과를 안 바꾼다(마르기 2일 전부터 든다).
         ★ `free` — 체력을 안 쓴다. 콩나물 배속이 `waterBeansprout` 을 직접 부르는 것과 같다.
         ⚠ 던지지 않게 감싼다: 화분이 아직 없거나 안 놓인 판에서 배속이 통째로 죽으면 안 된다. */
      try { if (pot0(S)) waterPot(S, { band: run.lastBand || null,
                                       season: run.lastSeason || null, free: true }); }
      catch { /* 아직 못 주는 상태 — 배속을 세울 일이 아니다 */ }
    }

    /* ★ 지름길 없음 — 평소 [다음 날] 과 **같은 함수**다. */
    let turn;
    try { turn = nextDay(S, io).turn; }
    catch (e) { finish('error', { error: e, turn: e.turn || null }); return; }
    run.days++;

    /* ── 이벤트 수집 ─────────────────────────────────────────── */
    /* ★ 10-24 — 하루 결산이 이미 센 첫 플레이 사건을 쓴다(다시 부르면 유도 «들려줌»이 적힌 뒤라 그 사건이 빠진다 · §attachEvents) */
    const events = Array.isArray(turn.firstPlayEvents) ? [...turn.firstPlayEvents] : firstPlayEventsOf(fpBefore, S.firstPlay);
    const phaseId = turn.growthPhase ? turn.growthPhase.phaseId : null;
    if (phaseId && run.lastPhaseId && phaseId !== run.lastPhaseId &&
        !events.some(e => e.id === FIRST_PLAY_COMPLETE_PHASE_ID))
      events.push({ id: 'phase_change', ko: `형태 단계 전환 — ${turn.growthPhase.phaseKo || phaseId}`,
                    phaseId, fromPhaseId: run.lastPhaseId });
    if (phaseId) run.lastPhaseId = phaseId;

    const blockedNow = turn.growthBlocked === undefined ? null : turn.growthBlocked;
    const blockWorsened = !run.lastBlocked && !!blockedNow;
    run.lastBlocked = blockedNow;
    /* ★ 다음 턴의 자동 급수가 읽을 값 — 물 주기가 밝기·계절에 걸려 있어서다(위 §autoWater) */
    run.lastBand = (turn.growthSpeed && turn.growthSpeed.band) || run.lastBand || null;
    run.lastSeason = (turn.sky && turn.sky.season) || run.lastSeason || null;

    /* ── 화면 갱신 — 하루하루 그려야 "자라는 게 보인다" ────────── */
    if (onDay) {
      try {
        onDay(turn, { day: S.day, index: run.days, days: run.days, maxDays,
                      mode, events, blocked: blockedNow, blockWorsened });
      } catch (e) { finish('callbackError', { error: e, turn }); return; }
    }

    /* ── ③ 사고는 즉시 정지. 조용히 계속 돌지 않는다 ──────────── */
    if (turn.hudError) { finish('hudError', { turn, error: new Error(turn.hudError), events }); return; }
    if (turn.drawError) { finish('drawError', { turn, error: new Error(turn.drawError), events }); return; }
    if (S.desync && S.desync !== desyncBefore) { finish('desync', { turn, events }); return; }

    /* ── ② 이벤트에서 멈춘다(점핑일 때만. 배속은 알림으로 지난다) ── */
    if (untilEvent && events.length) { finish('event', { turn, events }); return; }
    /* ★ 거둘 때가 됐다 — **배속도 선다**(위 §수확과 어떻게 맞물리나).
       점핑은 위 ②에서 `beansprout_ready` 사건으로 이미 섰다. 여기 걸리는 것은 배속뿐이다.
       ★ 전환에서만 본다(`cropJustReady`) — "지금 거둘 수 있다"로 세우면 안 거둔 채로
         다시 감을 때마다 첫날에 또 서서 배속이 못 돈다. */
    if (stopOnReady && turn.cropJustReady) { finish('ready', { turn, events }); return; }
    /* ★★ 시작 대기 — 이벤트보다 뒤에 본다. 수확한 턴이면 그 이벤트가 먼저 서야 맞다.
       ★ **전환에서만** 선다(위 §물주기와 어떻게 맞물리나). 대기가 0에서 올라간 턴이다 —
         "지금 대기가 있다"로 세우면 물을 줄 때까지 매일 서서 빨리감기가 못 돈다.
       ⚠ 첫 턴은 비교 대상이 없다(`lastIdle === null`). 그때는 **대기가 있으면 선다** —
         물을 안 준 채로 감기 시작한 판이 60일을 헛도는 것을 막는 자리다. */
    const idleNow = turn.cropIdle || 0;
    const idleAppeared = run.lastIdle === null ? idleNow > 0 : (idleNow > 0 && !run.lastIdle);
    run.lastIdle = idleNow;
    if (stopOnIdle && idleAppeared) { finish('idle', { turn, events }); return; }
    if (stopOnBlock && blockWorsened) { finish('blocked', { turn, events }); return; }
    if (run.days >= maxDays) { finish('maxDays', { turn, events }); return; }

    schedule();
  }

  const preview = nextEventPreview(S);
  RUN = run;
  pushLog(S, `⏩ 빨리감기 시작 — ${mode === 'jump' ? '이벤트까지' : '배속'} · ` +
             `최대 ${maxDays}일 · ${msPerDay}ms/일` +
             (untilEvent && preview ? ` · 다음: ${preview.ko}` : ''));
  schedule();

  /* 핸들도 돌려준다 — 계약(stopFastForward)만으로도 되지만, 시작 직후 무엇이 정해졌는지
     호출부가 버튼 문구에 그대로 쓸 수 있어야 한다. */
  return { mode, untilEvent, maxDays, msPerDay, preview, stop: () => stopFastForward('stopped') };
}

/* ---------------------------------------------------------------
   검수 지표
--------------------------------------------------------------- */
/* ============================================================
   ★ 이동평균의 정본 의미 — **"최근 n개의 유효 관측값"** (2026-08-02 통일)
   ------------------------------------------------------------
   달력 n일 창이 **아니다.** 못 잰 날(null)은 자리를 차지하지 않고, 그 전 유효값이 계속 쓰인다.
   growth 의 `dliAvg` 와 같은 뜻이다 — growth 도 유효한 값만 `DLI_HIST` 에 쌓고 마지막 n개로 낸다.
   0으로 메우면 계약 누락이 '암흑'이 되어 판정이 아래로 끌린다.

   화면에서 이렇게 보인다:
     하루선   결측일에서 **끊긴다**   (못 잰 날은 그릴 값이 없다)
     평균선   결측일에도 **이어진다** (직전 유효 n개로 낸 값이 그날의 판정값이다)

   ★ 코어 안에서 이 창을 다시 짜지 않는다. loop·HUD 그래프·fenDayOf 가 전부 이 두 함수를 쓴다.
============================================================ */

/* 각 날짜 시점의 판정값(그날 growth 가 봤을 dliAvg(n))을 하루씩 되짚어 낸다. */
export function rollingAvg(hist, n = 7) {
  const out = [], v = [];
  for (const x of hist || []) {
    if (typeof x === 'number' && isFinite(x)) { v.push(x); if (v.length > n) v.shift(); }
    out.push(v.length ? v.reduce((a, b) => a + b, 0) / v.length : null);
  }
  return out;
}

/* 지금 시점의 판정값 = rollingAvg 의 마지막 값 */
export function avg(arr, n) {
  const r = rollingAvg(arr, n);
  return r.length ? r[r.length - 1] : null;
}

/* 표본 상태까지 같이 낸다 — 화면이 "평균 2.9"만 보여주면 그게 7일치인지 2일치인지 모른다. */
export function sample(arr, n = 7) {
  const win = (arr || []).slice(-n);
  const valid = win.filter(x => typeof x === 'number' && isFinite(x));
  return { avg: avg(arr, n), days: win.length, valid: valid.length,
           missing: win.length - valid.length, complete: win.length === n && valid.length === n };
}

/* ★ 되돌릴 수 없는 사건(갈라짐·무늬 발현·잎 손실)은 평균으로 보면 안 된다.
   "몇 %의 주가 문턱을 넘나"가 맞는 지표다 — 최고주는 오래 굴리면 항상 peak라 무의미하다.
   여기서는 실제로 굴린 며칠의 롤링 주를 센다(표본이 작으니 아래 expectedWeekPct 와 같이 본다). */
export function weekOverPct(hist, over, win = 7) {
  if (over == null || !hist || hist.length < win) return null;
  let n = 0, hit = 0, skipped = 0;
  for (let i = 0; i + win <= hist.length; i++) {
    const w = hist.slice(i, i + win);
    /* ★ 결측이 낀 주는 세지 않는다 — 0으로 메우면 "안 넘은 주"가 되어 비율이 낮게 나오고,
       빼고 세면 표본이 준다. 어느 쪽이든 **몇 주를 뺐는지 같이 낸다.** */
    if (w.some(x => typeof x !== 'number' || !isFinite(x))) { skipped++; continue; }
    n++; if (w.reduce((a, b) => a + b, 0) / win >= over) hit++;
  }
  return n ? { pct: +(hit / n * 100).toFixed(1), weeks: n, skipped } : { pct: null, weeks: 0, skipped };
}

/* 20년치 기대 분포 — house의 measured.fenWeekPct 와 같은 방식으로 낸다.
   판정 단위는 '계절별' 7일 평균이다. 연평균으로 자르면 결론이 뒤집힌다
   (data/balance/weather.json · judgement_unit). */
export function expectedWeekStats(S, io, { season = 'summer', over = null, years = 20 } = {}) {
  const p = pot0(S);
  if (!p || !p.slotId) return { mean: null, p10: null, p50: null, p90: null, weeks: 0, overPct: null };
  /* ★ 자유 좌표 화분은 slotId 만으로 못 찾는다(방 슬롯 목록에 없는 이름이다).
     그럴 때는 화분 자체를 넘긴다 — 조도 포트가 `at` 을 보고 그 좌표로 계산한다. */
  /* ★ 2026-08-09 — 삽수와 **같은 짓기**를 쓴다(§lightOptsOf).
     여기는 「그 날씨라면」을 묻는 자리라 날씨·계절을 밖에서 넣는다. 등은 상태가 넣는다. */
  const dliOf = (weather, s) => io.light.dliOfSlot(p.at ? p : p.slotId,
                                                  lightOptsOf(S, { weather, season: s }));
  const st = weekStats(dliOf, { season, over, years, seed: S.sim.seed });

  /* ★ 평균은 코어가 다시 낸다. (2026-08-01 현재도 유효)
     weekStats.mean 은 `맑은날값 × E[날씨계수]` 라 dliOf 가 날씨에 선형일 때만 맞다.
     식물등 DLI는 날씨와 무관해서 같이 깎인다 — 등 1개에서 mean 7.14 < p10 8.46 이 나왔다.

     house가 경고와 rolledMean 을 추가했고 "등은 weekStats 밖에서 더하라"고 처방했는데,
     ★ 그 처방은 mean 에만 통한다. p10/p50/p90 과 overPct(문턱 넘는 주)는
     **등을 포함한 하루 값**으로 세야 맞다 — 자연광만 넘기면 "등을 켜도 안 갈라진다"가 된다.
     그래서 dliOf 는 등 포함으로 넘기고, mean 만 여기서 확률 가중으로 정확히 낸다.
     (weekStats 안에서 Σ p_w·dliOf(w) 로 내면 둘 다 해결된다 — core-to-house 에 적었다) */
  const pw = WEATHER_P[season] || WEATHER_P.summer;
  let mean = 0;
  for (const w of ['clear', 'cloudy', 'rain']) mean += (pw[w] || 0) * dliOf(w, season);
  return { ...st, mean: +mean.toFixed(3), meanEngine: st.mean };
}
