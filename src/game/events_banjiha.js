/* ============================================================
   src/game/events_banjiha.js — **반지하 «사건» 첫 묶음**(2026-10-31 총괄 D96 · plan 9f1282e7 docs/handoff/plan-events-banjiha-d96.md §2 · §3)
   ------------------------------------------------------------
   박사님(10-31 20시쯤): *"재밌게 반지하에서는 이벤트를 좀 넣어도 될 것 같아. 너무 삭막할 것 같기도 해."*

   ★ 순수 모듈이다 — 화면 · 생장 창(io)을 모른다. 아침 차례(loop §nextDay 끝)가 `stepBanjihaEvents(S, turn)` 를 불러
     오늘 사건 카드 하나(있으면)와 예약된 뒷일(김치 · 반찬 택배)을 `turn.events` 에 싣는다. 하네스도 같은 길을 탄다.
     고르기는 화면(사건 카드의 단추) · 하네스(첫 단추가 기본)가 `applyBjChoice(S, key, k)` 로 한다.
   ★ 결정적 — `u01(S.sim.seed ^ SALT, day, k)`(job_shop · job_care 와 같은 꼴). 같은 씨앗 · 같은 손 → 같은 날 같은 사건.
   ★ 글은 여기 없다 — 카드 글 · 뒤 대사 · 뒷일 배너는 plan 몫(dialogue.js EVENT_CARDS · SCRIPTS.ev_*). 여기는 id · 갈래에 쓸 맥락(ctx)만 낸다.

   첫 묶음(총괄 D96 · E5 정전은 «그날 등 수» 읽는 자리가 한 함수로 안 모여 둘째 묶음 · 대신 E8):
     key        plan    단추  조건(그날)                                  고른 뒤
     cat1       E1      2     열린 뒤 아무 날                              a 내민다 → cat2 가 8~14일 뒤 · b(또는 안 고름) → 15~25일 뒤
     cat2       E1 둘째 2     자기 시계(cat.due)                           같은 꼴로 cat3
     cat3       E1 셋째 2     자기 시계                                    a 볕이 · b 식빵이(이름 · dialogue §catNameOf)
     parcel     E3      2     Day ≤ 65                                    a 올려다 드림(체력 1) → 이튿날 아침 김치(밥 한 몫 아낌) · b 쪽지
     truck      E2      2     창턱에 그루나 시루가 있다                     a 빛 지도를 켠다(화면 손) · b 그냥
     grandma    E4      1     73 ≤ Day ≤ 120 · 콩나물 시루가 놓여 있다      —(ctx.pale: 놓인 콩나물 시루 가운데 «하얗고 아삭»이 아닌 빛이 있나)
     kids1      E9      2     창턱에 그루나 시루가 있다                     a 손을 흔든다 → kids2 가 10~20일 뒤 · b 모른 척
     kids2      E9 둘째 1     자기 시계(흔든 판만)                          —
     chuseok    E8      2     55 ≤ Day ≤ 80                               a 받는다 → 이틀 뒤 · 사흘 뒤 아침 밥 한 몫씩 아낌 · b 괜찮다

   ★★ 12-16 friend ㉢(plan-friend-b §8-1 · 총괄 12-16 00:04 · 00:17 ㉮) — 첫 두 장은 큰 차례가 열리기 전으로 당긴다(새 세이브 칸 0):
       cat1  첫 수확이 끝난 뒤(fp.beansprout.harvestCount ≥ 1) 첫 아침
       truck monstera_home 이 끝났고 · 창턱에 그루나 시루(onSill) · cat1 뒤 쉼(MIN_GAP)이 지난 첫 아침
       막힌 날 · 미룬 날(§deferBjCard)은 하루씩 민다. 되풀이 시계(cat2 · cat3 · kids2)도 열림 전에 돈다. 큰 차례(넷)만 아래 «열림» 뒤다.
       큰 차례가 열릴 때까지 못 선 것(창턱이 빈 판의 truck)은 큰 차례 후보로 남는다.
   ★ 언제부터(plan §2 ㉠) — 할 일 siru16 이 끝난 다음 아침. 못 닿은 판도 첫 플레이가 끝나고 몬스테라가 왔으면 Day 35 에 연다.
     ⚠ 실제(growth 43e9bda6 · 총괄 D98 ㉰): siru16 은 Day 25 께 열려 49 께 끝나는 긴 일이라 거의 모든 판이 «Day 35» 길로 연다 —
       siru16 이 열린 동안에도 Day 35 부터 뜬다(박사님 «반지하가 삭막하다»). 튜토 보호는 첫 수확 · 몬스테라 자리까지다.
       그 사이 시루 재촉(nudgeSiruPush)이 선 날 · 할 일이 끝난 날은 카드를 이튿날로 민다(§deferBjCard · D98 ㉮).
     ⛔ 원룸(이사 뒤)엔 아예 안 뜬다.
   ★ 간격 — 카드 사이 6~10일(씨앗). 사건마다 한 판에 한 번(고양이 셋 · 아이들 둘은 제 시계). 조건 맞는 것 가운데 아직 안 본 것을 씨앗으로.
   ★ 막는 날 — 그날 아침 사건 대사 · 월세 · 굶음 · 이사가 섰으면 안 뜬다(다음 날로 밀림 · 큰 차례는 사흘 내리 막히면 건너뜀 · 되풀이 시계는 다음 빈 날).
   ★ 값 — 체력 1(택배) · 밥 한 몫(2,500원 · tutorial rules.mealCostWon — 밥상 «한 몫 아낌»과 같은 값) × 1(김치) / × 2(반찬 택배). 그 밖은 0.
   ⚠ 몬이는 수를 말하지 않는다 — 수는 배너(뒷일 won)가 말한다.
============================================================ */
import { u01 } from '../growth/species_growth.js';
import { cropPotList, cropQualityOf, monsteraArrivalLeft } from './first_play.js';
import { canAct as canActStamina, spend as spendStamina } from './stamina.js';
import { seasonAt, seasonDayAt } from './tutorial.js';
import { EVENT_SCRIPT } from './dialogue.js';   /* 그날 «대사가 서는» 사건(막는 날 가르기) — 대사 표가 정본 */
import { catNameOf } from './dialogue.js';      /* 12-26 y11 — 고양이 이름(cat3 단추) */
import { nightDrawOn } from './dialogue.js';    /* 12-26 n1 — 몬이의 밤 그림(?night=0 이면 거짓) */

const SALT = 0xb5e7;
const MIN_GAP = 6;   /* 카드와 카드 사이 적어도 이만큼(되풀이 · 큰 차례 모두) · ★ D98 ㉯ 4 → 6(plan «6~10일» · growth: 첫 단추 판 176곳 중 62곳이 딱 4일 — 되풀이 시계가 쉼 끝나자마자 붙음) */
/* ?ev=0 · 하네스 --ev=0 — 사건을 통째로 끈다(growth 가 «끔 대 켬»을 잰다). 모듈 한 벌 · 프로세스마다 */
let EV_ON = true;
export function setBanjihaEventsOn(on) { EV_ON = !!on; }
export function banjihaEventsOn() { return EV_ON; }

/* 큰 차례로 뽑는 사건(되풀이 둘째 · 셋째는 제 시계 — 아래 §stepBanjihaEvents) */
export const BJ_EVENTS = Object.freeze([
  Object.freeze({ key: 'cat1',    plan: 'E1', choices: 2, when: c => true }),
  Object.freeze({ key: 'parcel',  plan: 'E3', choices: 2, until: 65, when: c => c.day <= 65 }),
  Object.freeze({ key: 'truck',   plan: 'E2', choices: 2, when: c => c.onSill }),
  Object.freeze({ key: 'grandma', plan: 'E4', choices: 1, until: 120, when: c => c.day >= 73 && c.day <= 120 && c.hasBeansprout }),
  Object.freeze({ key: 'kids1',   plan: 'E9', choices: 2, when: c => c.onSill }),
  Object.freeze({ key: 'chuseok', plan: 'E8', choices: 2, until: 80, when: c => c.day >= 55 && c.day <= 80 })
]);
const REPEAT = Object.freeze({ cat2: 2, cat3: 2, kids2: 1 });   /* 되풀이 카드의 단추 수 */

/* ══ ★★ 12-25 x1 — 새 사건 열한 장(박사님 «이벤트를 많이 늘려라 · 매일 쏟아내 정신없게 하지 마라») ══
   ★ 있던 카드의 날은 한 날도 안 바뀐다 — 있던 차례를 다 정한 «뒤» 빈 날에만 선다. B.last · B.next · cat.due · kids.due 를 읽기만 한다.
   ★ 완급 — Day 16 부터 · 어느 카드든 앞 카드와 나흘 이상(판에 따라 4~6일) · 곧 설 수 있는 있던 카드와 사흘 이상 · 하루 한 장 · 막는 날 규칙 그대로.
   ★ 비 — 반지하의 빛은 맑음에 못박혀 있다(state SIM_MODES.novice). 비는 방 소리의 밤비(ambience §rainyNight)를 읽는다 → 소리와 글이 맞는다.
   ★ 판마다 다르게 — 게임의 sim.seed 는 늘 0 이고 밤비 날도 모든 판이 같다. 첫 고양이 · 트럭의 날과 고른 것(세이브에 있는 값)을 섞어 가른다.
   ★ 새 세이브 칸 0 — 본 날 · 고른 것은 있던 seen · choice 에 담는다(옛 판은 모르는 열쇠를 버릴 뿐이다). 끄기 ?ev2=0 · --ev2=0 */
let EV2_ON = true;
export function setBanjihaEvents2On(on) { EV2_ON = !!on; }
export function banjihaEvents2On() { return EV2_ON; }
const NEW_CHOICES = Object.freeze({ mvbox: 2, mvwall: 2, photoeye: 1, catnose: 1, kidsagain: 2, varieguess: 2, barefoot: 2, photo1: 2, photo2: 1, trygreen: 2, trygreen2: 1, rain1: 2, snail1: 2, snail2: 1, twin: 1, catgift: 1, coldwind: 2, firstlight: 1 });
export const BJ_NEW_KEYS = Object.freeze(Object.keys(NEW_CHOICES));
const isNewKey = k => Object.prototype.hasOwnProperty.call(NEW_CHOICES, k);
/* ★ 12-26 n1 — 자기 전 하나(밤 물음). 카드가 아니다: BJ_KEYS · 카드 간격 · 여섯 장 셈에 안 든다(있던 카드의 날이 하루도 안 바뀐다) */
export const NIGHT_KEYS = Object.freeze(['ntwish', 'ntdream', 'ntface']);
const cardDays = B => Object.entries(B.seen).filter(([k, d]) => !NIGHT_KEYS.includes(k) && Number.isInteger(d)).map(([, d]) => d);
const NEW_FROM = 16, NEW_GAP = 4, NEW_AHEAD = 3, NEW_EARLY = 60, NEW_EARLY_MAX = 6;   /* Day 60 앞에는 새 카드 여섯 장까지 — 뒤(이사 전)에도 남긴다(총괄 21:18) */
/* 간밤에 비 소리가 났나 — ambience.js §rainyNight(day-1) 과 같은 식(Growth 12-25 · 2,999일 견줌) · 0.45 = AMB.rain.chance */
export function rainedLastNight(day) {
  if (!(day >= 1)) return false;
  let s = ((0x9e3779b1 ^ ((day - 1) * 2654435761 >>> 0)) >>> 0) || 1;
  s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
  return (s >>> 0) / 4294967296 < 0.45;
}

export const BJ_KEYS = Object.freeze([...BJ_EVENTS.map(e => e.key), ...Object.keys(REPEAT), ...BJ_NEW_KEYS]);
export function bjChoicesOf(key) {
  if (isNewKey(key)) return EV2_ON ? NEW_CHOICES[key] : 0;
  const e = BJ_EVENTS.find(x => x.key === key);
  return e ? e.choices : (REPEAT[key] || 0);
}
/* 체력을 쓰는 단추 — 화면이 체력 0 이면 흐리게(첫 단추) · 하네스는 둘째로 */
export const BJ_STAMINA_CHOICE = Object.freeze({ parcel: 0 });

/* 그날 사건 대사 · 월세 · 굶음 · 이사가 선 날은 카드를 미룬다(plan §2 «카드가 안 뜨는 날»).
   ★ «대사가 서는 사건»은 대사 표(dialogue §EVENT_SCRIPT)가 정본이다 — 거기 있는 id 가 하나라도 오늘 섰으면 막는다.
     ⛔ 첫 판은 «첫 플레이 사건이 하나라도 있으면» 막았다 — 그런데 beansprout_ready(익음 · 대사 없음)가 날마다 서서 카드가 한 번도 안 떴다(core 하네스 잼 · humanQ Day 36~70 전부 막힘).
   더해 대사 표 밖이어도 막는 날: 월세 날 · 굶어 쓰러짐 · 바닥남 · 구호금 · 이사 · 철 바뀜 · 등 열림 · 가구점 · 튜토 끝 장면 */
const BLOCK_IDS = new Set(['rent', 'starved', 'broke', 'relief', 'moved_out', 'season', 'lamp_unlocked', 'furniture_shop_open', 'done', 'ready', 'money']);
export function bjBlockedBy(turn) {
  if (!turn) return false;
  const talk = id => !!(id && (BLOCK_IDS.has(id) || Object.prototype.hasOwnProperty.call(EVENT_SCRIPT, id)));
  const t = turn.tutorial;
  if (t && Array.isArray(t.storyEvents) && t.storyEvents.some(e => e && talk(e.id))) return true;
  return (turn.events || []).some(e => e && talk(e.id));
}

/* 저장 칸 — S.tutorial.bjEvents · 옛 세이브는 없다 → 처음 부를 때 만든다(열린 날 · 다음 날은 그때 정한다) */
export function createBjEvents() {
  return { open: null, next: null, last: null, streak: 0, seen: {}, choice: {}, card: null, cat: { due: null }, kids: { due: null }, pending: [] };
}
/* 세이브 왕복(save.js packTutorial) — 모르는 칸 · 잘못된 값은 버린다(지어내지 않는다) · 없으면 null */
export function bjEventsSnapshot(x) {
  if (!x || typeof x !== 'object') return null;
  const int = v => (Number.isInteger(v) ? v : null);
  const keyOk = k => BJ_KEYS.includes(k) || NIGHT_KEYS.includes(k);   /* 12-26 n1 — 밤 물음도 같은 칸(seen · choice)에 산다 */
  const seen = {}, choice = {};
  for (const [k, d] of Object.entries(x.seen || {})) if (keyOk(k) && Number.isInteger(d)) seen[k] = d;
  for (const [k, c] of Object.entries(x.choice || {})) if (keyOk(k) && (c === 0 || c === 1)) choice[k] = c;
  const card = x.card && keyOk(x.card.key) && Number.isInteger(x.card.day) ? { key: x.card.key, day: x.card.day } : null;
  const pending = (Array.isArray(x.pending) ? x.pending : [])
    .filter(p => p && (p.key === 'kimchi' || p.key === 'side_dish') && Number.isInteger(p.day) && Number.isFinite(p.won))
    .map(p => ({ key: p.key, day: p.day, won: Math.round(p.won) })).slice(0, 8);
  return { open: int(x.open), next: int(x.next), last: int(x.last), streak: int(x.streak) || 0, seen, choice, card,
           cat: { due: int(x.cat && x.cat.due) }, kids: { due: int(x.kids && x.kids.due) }, pending };
}
function bjOf(S) {
  const ts = S && S.tutorial;
  if (!ts) return null;
  if (!ts.bjEvents || typeof ts.bjEvents !== 'object') ts.bjEvents = createBjEvents();
  return ts.bjEvents;
}
const gapOf = (S, day, k, lo, hi) => lo + Math.floor(u01(((S.sim && S.sim.seed) >>> 0) ^ SALT, day, k) * (hi - lo + 1));

/* 그날 맥락 — 조건 · 갈래(plan 대사)에 쓴다. 못 세면 거짓(안 뜸 쪽) */
export function bjContextOf(S) {
  const day = S.day;
  const isSill = o => !!o && (/sill/i.test(String(o.slotId || '')) || /sill/i.test(String((o.at && o.at.onUid) || '')));
  let rows = [];
  try { rows = (S.firstPlay ? cropPotList(S.firstPlay, day) : []) || []; } catch { rows = []; }
  const placedRows = rows.filter(r => r && r.placed);
  const onSill = (S.pots || []).some(p => p && (p.slotId || p.at) && isSill(p)) || placedRows.some(isSill);
  const bean = placedRows.filter(r => (r.kind || 'beansprout') === 'beansprout');
  let pale = false;
  try { pale = bean.some(r => Number.isFinite(r.dliSoFar) && ((cropQualityOf('beansprout', r.dliSoFar) || {}).meals || 3) < 3); } catch { pale = false; }
  const sillCrop = placedRows.some(isSill), sillPot = (S.pots || []).some(p => p && isSill(p));
  return { day, onSill, sillCrop, sillPot, hasBeansprout: bean.length > 0, pale,
           monHome: (S.pots || []).some(p => p && (p.slotId || p.at)),
           beanGrowing: bean.some(r => r.growing && Number.isInteger(r.startedOnDay) && day - r.startedOnDay >= 2),
           staminaLeft: S.stamina ? S.stamina.left : null };
}

/* 열린 판인가 — siru16 이 끝났거나(그 다음 아침) · 첫 플레이가 끝나고 몬스테라가 온 판은 Day 35 */
function shouldOpen(S) {
  const taken = (S.stamina && Array.isArray(S.stamina.questsTaken)) ? S.stamina.questsTaken : [];
  if (taken.includes('siru16')) return true;
  const fp = S.firstPlay;
  return S.day >= 35 && !!(fp && (fp.completed || !fp.enabled) && fp.monstera && fp.monstera.arrived);
}

/* ★ 12-16 friend ㉢ — 큰 차례가 열리기 전 당겨 오는 두 장(머리말 ★★). 오늘 설 key 또는 null(쉼 · 막힘은 부르는 쪽이 본다) */
function earlyCardOf(S, B, c) {
  if (B.seen.cat1 == null) {
    const b = S.firstPlay && S.firstPlay.beansprout;
    return ((b && b.harvestCount) || 0) >= 1 ? 'cat1' : null;   /* 시루 전부의 합(§syncCropLead) — 줄지 않는다 */
  }
  if (B.seen.truck == null && c.onSill) {
    const taken = (S.stamina && Array.isArray(S.stamina.questsTaken)) ? S.stamina.questsTaken : [];
    if (taken.includes('monstera_home')) return 'truck';
  }
  return null;
}

/* ── 12-25 x1 새 사건 ── */
/* 판을 가르는 수 — 세이브에 있는 값만(다시 켜도 같다) */
function mixOf(S, B) {
  const n = v => (Number.isInteger(v) ? v + 1 : 0);
  return ((((S.sim && S.sim.seed) >>> 0) ^ SALT ^ 0x25d1) + n(B.seen.cat1) * 7919 + n(B.choice.cat1) * 104729 + n(B.seen.truck) * 1299709 + n(B.choice.truck) * 15485863) >>> 0;
}
/* 있던 카드가 day 다음 d 날에 설 «수» 있나(막는 날은 모른 채로 · 넉넉히) */
function oldCardMayStand(S, B, c, d) {
  if (Number.isInteger(B.last) && d - B.last < MIN_GAP) return false;
  const cd = { ...c, day: d };
  let next = B.next, open = B.open != null;
  if (!open && d >= 35) { const fp = S.firstPlay; if (fp && (fp.completed || !fp.enabled) && fp.monstera && fp.monstera.arrived) { open = true; next = 35 + gapOf(S, 35, 1, 1, 3); } }
  if (!open && earlyCardOf(S, B, cd)) return true;
  if (B.seen.cat1 != null && B.seen.cat3 == null && Number.isInteger(B.cat.due) && d >= B.cat.due) return true;
  if (B.seen.kids1 != null && B.seen.kids2 == null && Number.isInteger(B.kids.due) && d >= B.kids.due) return true;
  return open && Number.isInteger(next) && d >= next && BJ_EVENTS.some(e => B.seen[e.key] == null && e.when(cd));
}
/* 콩나물을 거둔 횟수(시루 전부의 합 · 줄지 않는다) */
const beanHarvests = S => { const b = S.firstPlay && S.firstPlay.beansprout; return (b && b.harvestCount) || 0; };
const greenCells = S => ['bean:slightly_green', 'bean:green_bitter'].map(k => (S.dogam && typeof S.dogam === 'object') ? S.dogam[k] : null).filter(Boolean);
/* ★ 12-26 y15 — 이사 앞 한두 달의 두 장(Day 91~이사에 카드가 두 장도 안 섰다)
     mvbox   지갑이 이사비의 3/4 을 넘은 뒤 첫 빈 아침 · 간밤에 비가 안 온 날(젖은 박스를 «튼튼하다»고 하지 않게)
     mvwall  mvbox 가 선 지 여드레 뒤부터 · 몬스테라가 놓여 있을 때(mvbox 를 안 고르고 지난 판도 선다 · 월세로 돈이 다시 줄어도 선다 — 글이 돈을 말하지 않는다)
     ★ 다른 카드의 날을 안 민다 — 오늘 설 다른 카드가 없을 때만 불리고(§newCardsOf 맨 끝), 엿새(나흘 ~ 엿새를 쉬는 규칙의 끝) 안에 설 수 있는 새 카드가 있어도 비킨다. 있던 카드 사흘 앞은 §newCardOf 가 본다 */
const MV_SHARE = 0.75, MV_WALL_AFTER = 8, MV_AHEAD = 6;
/* 엿새 안에 다른 새 카드가 설 수 없나 — 이사 앞 두 장(y15) · 둘째 단추의 뒷이야기(y14r)가 같이 쓴다 */
function roomAhead(S, B, c, mix, peek = 'all') {
  const day = c.day;
  /* twin 은 «거둔 횟수»로 날이 정해진다 → 놓인 시루를 익는 날 거둔다고 보고 앞날의 횟수를 센다(한 바퀴가 닷새라 엿새 안에 두 번 익지 않는다) */
  let rows = []; try { rows = (S.firstPlay ? cropPotList(S.firstPlay, day) : []) || []; } catch { rows = []; }
  rows = rows.filter(r => r && r.placed && (r.kind || 'beansprout') === 'beansprout');
  for (let d = day + 1; d < day + MV_AHEAD; d++) {
    const more = rows.filter(r => r.ready || (r.growing && Number.isFinite(r.daysLeft) && day + r.daysLeft < d)).length;
    const fp = S.firstPlay, S2 = fp && fp.beansprout ? { ...S, firstPlay: { ...fp, beansprout: { ...fp.beansprout, harvestCount: beanHarvests(S) + more } } } : S;
    if (newCardsOf(S2, B, { ...c, day: d, beanGrowing: c.hasBeansprout, peek }, mix).length) return false;
  }
  return true;
}
function moveCardsOf(S, B, c, mix) {
  const day = c.day, ts = S.tutorial, need = ts.rules && ts.rules.moveOutCostWon;
  let key = null;
  if (B.seen.mvbox == null) { if (need > 0 && ts.cashWon >= need * MV_SHARE && ts.cashWon < need && !rainedLastNight(day)) key = 'mvbox';   /* 12-26 y21 — 다 모은 아침엔 «아직.»이 곧 거짓이 된다 */ }
  else if (B.seen.mvwall == null && day - B.seen.mvbox >= MV_WALL_AFTER && c.monHome) key = 'mvwall';
  if (!key) return [];
  return roomAhead(S, B, c, mix) ? [key] : [];
}
/* 오늘 조건이 맞는 새 카드들 — 앞에 적은 것이 먼저(뒷이야기 · 창이 좁은 것) · 끝의 셋은 판에 따라 고른다 */
function newCardsOf(S, B, c, mix) {
  const day = c.day, seen = B.seen, ch = B.choice, ts = S.tutorial, out = [], late = [];   /* late — 둘째 단추의 뒷이야기(12-26 y14r) */
  const no = k => seen[k] == null, rain = rainedLastNight(day), half = k => u01(mix, day, k) < 0.5;
  const photo = no('photo1') && c.monHome && c.leafOpen && c.leafFresh !== false && c.leafNew >= 1;
  if (no('trygreen2') && ch.trygreen === 0 && greenCells(S).some(e => Number.isInteger(e.d) && e.d >= seen.trygreen && e.d < day)) out.push('trygreen2');
  if (no('coldwind') && c.monHome) { let k = null; try { k = seasonAt(ts, day) === 'autumn' ? seasonDayAt(ts, day) : null; } catch { k = null; } if ( k >= 1 && k <= 12) out.push('coldwind'); }
  if (photo && day < 30) out.push('photo1');
  if (no('trygreen') && day >= 22 && day <= 48 && c.hasBeansprout && greenCells(S).length === 0) out.push('trygreen');
  if (no('photo2') && ch.photo1 !== 1 && ch.photo2 === 1 && day - seen.photo1 >= 10 && c.monHome && c.leafHome !== false) out.push('photo2');   /* 사진을 찍은 그 화분에 새 잎이 펴진 뒤(§photoWatch) */
  if (no('catgift') && seen.cat3 != null && catNameOf(S) && (ch.cat1 === 0 || ch.cat2 === 0) && day - seen.cat3 >= 5) out.push('catgift');
  if (no('snail2') && Number.isInteger(ch.snail1) && rain && c.monHome) (ch.snail1 === 1 ? late : out).push('snail2');   /* 12-26 y14r — 지켜본 판은 비켜서 선다 */
  if (photo && day >= 30) out.push('photo1');
  if (no('firstlight') && !rain && rainedLastNight(day - 1) && rainedLastNight(day - 2)) out.push('firstlight');
  /* ★ 12-26 y14 — 둘째 단추의 뒷이야기 셋. 맨 뒤에 둔다(같은 날이면 있던 카드가 먼저) · 고르지 않고 지난 판은 셋 다 안 선다 */
  if (no('photoeye') && ch.photo1 === 1 && ch.photo2 === 1 && !(day < c.eyeFrom) && day - seen.photo1 >= 10 && c.monHome && c.leafHome !== false) late.push('photoeye');   /* photo2 와 같은 조건 · 새 잎이 펴진 이튿날부터(§photoWatch) */
  if (no('catnose') && seen.cat3 != null && ch.cat3 != null && ch.cat1 !== 0 && ch.cat2 !== 0 && day - seen.cat3 >= 5) late.push('catnose');   /* 멸치를 한 번도 안 준 판 */
  if (no('kidsagain') && ch.kids1 === 1 && day - seen.kids1 >= 10) late.push('kidsagain');   /* 모른 척한 판(kids2 는 흔든 판만) */
  if (out.length) return out;
  const some = [];
  if (no('rain1') && rain && half(21)) some.push('rain1');
  if (no('snail1') && rain && c.monHome && half(22)) some.push('snail1');
  if (no('twin') && beanHarvests(S) >= 3 && c.beanGrowing && u01((mix + beanHarvests(S) * 31) >>> 0, day, 23) < 0.05) some.push('twin');
  if (!some.length && c.peek === 'all') return late;   /* 이사 앞 두 장은 뒷이야기한테도 비킨다 */
  if (!some.length && !c.peek) return late.length && roomAhead(S, B, c, mix, true) ? late : moveCardsOf(S, B, c, mix);   /* ★ 12-26 y15 — 이사 앞 두 장은 맨 끝 */
  return some.length > 1 ? [some[Math.floor(u01(mix, day, 24) * some.length) % some.length]] : some;
}
/* ★ 12-26 y1 — 사진을 찍은 화분을 아침마다 지켜본다(카드를 고르기 «앞»에 부른다 — 새 잎이 펴진 그 아침부터 설 수 있다 · 막는 날 · 다른 카드가 선 날에도 적어 둔다).
     사진은 첫 화분을 찍은 것이다(photo1 의 잎 = loop §bjLeafCtxOf). 적는 곳은 있던 choice.photo2 — photo2 는 단추가 하나라 고르기 전엔 비어 있다:
       1 = 사진 뒤에 난 잎이 펴졌다 · 0 = 첫 화분이 바뀌었다(사진 속 화분이 떠났다 → 이 판엔 안 선다)
     ⛔ 일기 줄로 세지 않는다 — 다른 몬스테라의 새순도 같은 열쇠로 적히고, 더 높은 줄이 있는 날은 새순 줄이 빠진다 */
function photoWatch(B, c) {
  if (B.choice.photo1 === 1 && B.choice.photo2 !== 1) c.eyeFrom = c.day + 1;   /* 12-26 y14 — 눈에 담은 판(photo1 b)도 같은 잎을 지켜본다 → photoeye 가 읽는다. 오늘 알게 되면 내일부터 선다(다른 카드가 하루 앞을 내다볼 수 있게) */
  if (!EV2_ON || B.seen.photo1 == null || !Number.isInteger(B.choice.photo1) || B.seen.photo2 != null || B.choice.photo2 === 0) return;
  if (c.leafSwap) B.choice.photo2 = 0;
  else if (c.leafOpen && Number.isInteger(c.leafUp) && c.leafUp > B.seen.photo1) B.choice.photo2 = 1;
}
/* ★ 12-26 y4c — 첫 카드 barefoot: 첫 콩나물을 기다리는 둘째 빈 아침(걸음 Day 3 · 첫 수확 전 · 고양이를 보기 전).
     말이 난 마지막 날(심은 날 · 월세를 처음 말한 Day 1 가운데 늦은 날)부터 이틀째 = min(day − 1, 자란 날) 2. 사흘째 아침은 «하얀 게 올라왔어»(chatCrop2) 자리라
     그날로 안 민다(막힌 날이면 지나간다). B.last · B.next 는 안 건드리고 Day 60 앞 여섯 장 셈에서도 뺀다 */
function barefootCardOf(S, B, c, blocked) {
  if (!EV2_ON || blocked || B.card || B.seen.barefoot != null || B.seen.cat1 != null) return null;
  const fp = S.firstPlay, b = fp && fp.beansprout;
  return b && fp.enabled !== false && !fp.completed && beanHarvests(S) === 0 && c.beanGrowing && Math.min(S.day - 1, b.ageDays) === 2 ? 'barefoot' : null;
}
/* ★ 12-26 y12 — 무늬 맞히기 varieguess: 무늬 잎이 났는데 아직 하나도 안 드러난 사이의 빈 아침에 한 번(c.varieWait = loop §bjVarieWaitOf).
     다른 카드가 다 비켜 간 날에만 — 앞 카드와 이틀 이상 · 지난 열흘에 두 장까지 · 있던 카드나 새 카드가 이틀 안에 설 수 있으면 그쪽이 먼저다.
     ⛔ 있던 새 카드의 날을 안 민다 — newCardOf 는 이 카드를 못 본 셈 친다(§withoutGuess · 쉬는 날과 Day 60 앞 여섯 장 셈). 기다리는 창이 짧아 자리를 다투면 다른 카드가 하나 사라진다 */
const GUESS_GAP = 2;
function withoutGuess(B) {
  if (B.seen.varieguess == null) return B;
  const seen = { ...B.seen }; delete seen.varieguess;
  return { ...B, seen };
}
function guessCardOf(S, B, c, blocked) {
  if (!EV2_ON || blocked || B.card || B.seen.varieguess != null || c.varieWait !== true || c.day < NEW_FROM) return null;
  const back = cardDays(B).map(d => c.day - d);
  if (back.some(n => n < GUESS_GAP) || back.filter(n => n < 10).length >= 3) return null;   /* 지난 열흘에 석 장이 섰으면 쉰다 */
  for (let d = c.day + 1; d < c.day + NEW_AHEAD; d++) if (oldCardMayStand(S, B, c, d) || newCardOf(S, B, { ...c, day: d }, false)) return null;
  return 'varieguess';
}
/* 답 — 드러난 잎의 등급만으로 가린다(다시 켜도 같다 · 새 칸 0). before = 그 앞에 드러난 등급들 · today = 오늘 드러난 등급들 · left = 맞힌 쪽 잎이 정말 남아 있나
     'hit' 맨 먼저 드러난 무늬가 고른 쪽 · 'miss' 다른 쪽이고 고른 쪽이 아직 남았다 · 'paid' 뒤늦게 고른 쪽이 처음 나왔다 · 그 밖(풀문 · 안 고른 판 · 끈 판)은 null */
const GUESS_GRADES = Object.freeze(['sanban', 'halfmoon']);   /* 단추 차례 — 점점이 · 반으로 */
export function varieGuessAnswer(S, { before = [], today = [], left = false } = {}) {
  const B = S && S.tutorial && S.tutorial.bjEvents, k = B && B.seen && B.seen.varieguess != null && B.choice ? B.choice.varieguess : null;
  if (!EV2_ON || (k !== 0 && k !== 1)) return null;
  const mine = GUESS_GRADES[k], what = before.includes(mine) ? null
    : today.includes(mine) ? (before.length ? 'paid' : 'hit')
    : !before.length && left && today.includes(GUESS_GRADES[1 - k]) ? 'miss' : null;
  return what ? { what, pick: k === 0 ? 'dot' : 'half' } : null;
}
/* 12-26 y14r — 둘째 단추의 뒷이야기는 Day 60 앞 여섯 장 셈에 안 든다(들면 rain1 · snail1 이 Day 60 뒤로 밀린다) */
const secondStory = (B, k) => k === 'photoeye' || k === 'catnose' || k === 'kidsagain' || (k === 'snail2' && B.choice.snail1 === 1);
function newCardOf(S, B, c, blocked) {
  const day = c.day;
  if (!EV2_ON || blocked || B.card || day < NEW_FROM) return null;
  B = withoutGuess(B);   /* ★ 12-26 y12 — 무늬 맞히기는 못 본 셈(있던 새 카드의 날이 안 밀린다) */
  if (day < NEW_EARLY && BJ_NEW_KEYS.filter(k => B.seen[k] != null && !secondStory(B, k)).length - (B.seen.barefoot != null ? 1 : 0) >= NEW_EARLY_MAX) return null;
  if (B.open == null && B.seen.cat1 != null && B.seen.truck == null && day <= 20) return null;   /* x6 — 화분을 창턱에 놓는 순간 트럭 카드가 이튿날 설 수 있다 */
  const mix = mixOf(S, B);
  const lastAny = cardDays(B).reduce((a, d) => (d > a ? d : a), -99);
  const list = newCardsOf(S, B, c, mix); if (!list.length) return null;
  const key = list[0];
  /* 창이 좁거나 뒷이야기인 것은 나흘이면 서고, 나머지는 판에 따라 나흘~엿새를 쉰다(조용한 날) */
  const calm = ['rain1', 'snail1', 'twin', 'firstlight'].includes(key) ? NEW_GAP + Math.floor(u01(mix, lastAny + 200, 25) * 3) : NEW_GAP;
  if (day - lastAny < calm) return null;
  for (let d = day + 1; d < day + NEW_AHEAD; d++) if (oldCardMayStand(S, B, c, d)) return null;
  return key;
}

/* ══ ★★ 12-26 n1 — 자기 전 하나(몬이의 밤 그림) · 박사님 «응넣어» ══
     [다음 날]을 누른 밤, 몬이가 하나 묻는다 → 고르고 자면 아침에 크레용 그림이 와 있다 → 며칠 뒤 그 그림이 진짜가 된다.
     ★ 날짜 · 돈 · 자람 · 카드의 날은 하나도 안 바뀐다. 새 저장 칸 0 — seen[열쇠] = 물은 날 · choice[열쇠] = 0 | 1([그냥 잔다]는 seen 만).
     ★ 비키는 밤 — 오늘 카드를 안 고른 날 · 내일 카드가 설 수 있는 날 · 앞 밤 물음과 닷새 안 · 밥상 창을 방금 닫은 밤
     맨발 그림은 물음이 없다 — Day 3 카드에서 고른 것이 이튿날 그림이 된다(§nightMorningOf) */
/* 창(첫 날 · 끝 날) — plan y-20261226/plan-night-picture 가 88판에서 «이튿날 아침이 가장 빈 밤»으로 골랐다: 손가락 판 6 · 15 · 27. 셋째 수(없으면 끝 날)부터는 밥상 창을 닫은 밤에도 묻는다 */
const NIGHT_WINDOW = Object.freeze({
  /* 첫 고양이 카드가 선 날 밤 ~ Day 12(밥상 창은 Day 8 까지만 비킨다 — 밤마다 창을 보는 사람은 12 에만 물어 트럭 뒷말과 한 아침에 겹쳤다) · 몬스테라가 온 날과 그 앞날은 비킨다(그 아침은 말이 많다) */
  ntwish: (S, B, day) => (B.seen.cat1 == null || monsteraDayNear(S, day) ? null : [B.seen.cat1, 12, 9]),
  /* 트럭 카드 이튿날 밤부터 · 첫 새순 전 · 몬스테라가 방에 놓여 있을 때. 끝을 + 4 로 — 보통 3배의 첫 새순이 트럭 + 7 이라 + 6 이면 밤마다 밥상 창을 보는 사람은 그림과 새순이 같은 아침에 겹쳤다 */
  ntdream: (S, B, day, c) => (B.seen.truck == null || (S.tutorial.learned && S.tutorial.learned.spear) || !c.monHome ? null : [B.seen.truck + 1, B.seen.truck + 4]),
  /* 둘째 월세 나흘 앞(못 물었으면 사흘 · 이틀) */
  ntface: (S) => { const r = S.tutorial.rent; return r && r.paidCount === 1 && Number.isInteger(r.nextDueDay) ? [r.nextDueDay - 4, r.nextDueDay - 2] : null; }
});
function monsteraDayNear(S, day) {
  const fp = S.firstPlay; if (!fp || !fp.monstera || fp.enabled === false) return false;
  if (fp.monstera.arrived) { const p = (S.pots || [])[0]; return !!p && p.arrivedOnDay === day; }
  const left = monsteraArrivalLeft(fp); if (left && left.harvestsLeft > 1) return false;
  let rows = []; try { rows = cropPotList(fp, day) || []; } catch { rows = []; }
  return rows.some(r => r && r.placed && (r.kind || 'beansprout') === 'beansprout' && (r.ready || (r.growing && Number.isFinite(r.daysLeft) && r.daysLeft <= 1)));   /* 내일 거두면 온다 */
}
const NIGHT_GAP = 5;   /* 밤 물음끼리 */
export function nightKeyOf(S, { meal = false } = {}) {
  const ts = S && S.tutorial, B = ts && ts.bjEvents;
  if (!nightDrawOn() || !EV_ON || !EV2_ON || !B || !B.seen || !ts.enabled || ts.movedOut || ts.homeOwned || B.card) return null;   /* B.card — 오늘 카드를 아직 안 골랐다 */
  const day = S.day;
  if (NIGHT_KEYS.some(k => B.seen[k] != null && day - B.seen[k] < NIGHT_GAP)) return null;
  const c = bjContextOf(S);
  for (const k of NIGHT_KEYS) {
    const w = B.seen[k] != null ? null : NIGHT_WINDOW[k](S, B, day, c);
    if (!w || day < w[0] || day > w[1] || (meal && day < (w[2] ?? w[1]))) continue;
    /* 내일 카드가 설 수 있으면 다음 밤으로(월세 앞 그림만 그대로 — 뒤로 밀수록 아침이 더 붐빈다. 그림 먼저 · 카드 다음으로 선다) */
    if (k !== 'ntface' && day < w[1] && (oldCardMayStand(S, B, c, day + 1) || newCardOf(S, B, { ...c, day: day + 1 }, false))) return null;
    return k;
  }
  return null;
}
/* 고른다 — k = 0 | 1 · 그 밖은 [그냥 잔다](물은 날만 적는다). 카드 · 간격 · 되풀이 시계는 안 건드린다 */
export function pickNight(S, key, k) {
  const B = bjOf(S);
  if (!B || !NIGHT_KEYS.includes(key) || B.seen[key] != null) return false;
  B.seen[key] = S.day;
  if (k === 0 || k === 1) B.choice[key] = k;
  return true;
}
/* 오늘 아침에 설 그림 대본 — 없으면 null */
const NIGHT_MORNING = Object.freeze({ ntwish: ['nightWishA', 'nightWishB', 'nightWishZ'], ntdream: ['nightDreamA', 'nightDreamB', null], ntface: ['nightFaceA', 'nightFaceB', null] });
export function nightMorningOf(S) {
  const ts = S && S.tutorial, B = ts && ts.bjEvents;
  if (!nightDrawOn() || !EV_ON || !EV2_ON || !B || !B.seen || !ts.enabled || ts.movedOut || ts.homeOwned) return null;
  const y = S.day - 1, of = k => (B.choice && (B.choice[k] === 0 || B.choice[k] === 1) ? B.choice[k] : 2);
  if (B.seen.barefoot === y && of('barefoot') < 2) return of('barefoot') === 0 ? 'nightFootA' : 'nightFootB';
  const k = NIGHT_KEYS.find(q => B.seen[q] === y);
  return k ? NIGHT_MORNING[k][of(k)] : null;
}

/* ★ 아침 한 번 — 뒷일(김치 · 반찬)을 치르고, 오늘 카드 하나를 고른다. turn.events 에 싣고 그 사건들을 돌려준다.
   opt.ctx — 검사용 맥락 덮어쓰기 */
export function stepBanjihaEvents(S, turn, opt = {}) {
  const out = [];
  const ts = S && S.tutorial;
  if (!EV_ON || !ts || !ts.enabled || ts.movedOut || ts.homeOwned) return out;
  const B = bjOf(S); if (!B) return out;
  const day = S.day;
  /* ① 예약된 뒷일 — 그날 아침에 치른다(막는 날이어도 치른다 · 배너만) */
  const due = B.pending.filter(p => p.day <= day);
  if (due.length) {
    B.pending = B.pending.filter(p => p.day > day);
    for (const p of due) {
      ts.cashWon = Math.round((ts.cashWon || 0) + p.won);
      out.push({ id: 'bj_followup', key: p.key, won: p.won, day, last: p.key === 'side_dish' && !B.pending.some(q => q.key === p.key) });   /* 12-26 y16c — last: 추석 음식 둘째 날(§titleLast) */
    }
  }
  /* ② 어제 안 고른 카드는 «안 고름»으로 닫는다(되풀이 시계는 이미 b 쪽으로 걸어 둠) */
  if (B.card && B.card.day < day) B.card = null;
  /* ③ 열기 */
  if (B.open == null) {
    if (shouldOpen(S)) { B.open = day; B.next = day + gapOf(S, day, 1, 1, 3); }
  }
  /* ★ 12-16 friend ㉢ — 열림 전에도 돈다: 당김 두 장(③-2) · 되풀이 시계(④). 큰 차례(⑤)만 열린 뒤(총괄 00:17 ㉮) */
  const opened = B.open != null && day >= B.open;
  const blocked = bjBlockedBy(turn);
  const c = { ...bjContextOf(S), ...(opt.ctx || {}) };
  let card = null;
  /* ★ 카드끼리 적어도 나흘(MIN_GAP) — 되풀이 시계가 큰 차례 바로 다음 날에 붙던 것(core 하네스 잼 · 62 · 63 / 73 · 74). 쉬는 동안 되풀이는 기다리고 큰 차례는 미뤄진다 */
  const cooled = !Number.isInteger(B.last) || day - B.last >= MIN_GAP;
  /* ★ D98 ㉯ 덧 — 기한이 열흘 안인 큰 차례가 오늘 설 수 있으면 되풀이는 하루 기다린다(쉼 6일에 되풀이가 빈 칸을 먼저 차지해 추석 창이 지나감 · humanQ g) */
  const soonBig = opened && cooled && !blocked && Number.isInteger(B.next) && day >= B.next
    && BJ_EVENTS.some(e => B.seen[e.key] == null && Number.isInteger(e.until) && e.until - day <= 10 && e.when(c));
  /* ③-2 당김 두 장 — 큰 차례가 열리기 전에만(막히면 · 쉬는 중이면 다음 날 · 열린 뒤 안 본 것은 ⑤ 후보) */
  if (!opened && !B.card && cooled && !blocked) card = earlyCardOf(S, B, c);
  /* ④ 되풀이 — 제 시계(막히면 다음 빈 날) · 열림 전에도 */
  if (!card && !B.card && cooled && !soonBig) {
    const catKey = !B.seen.cat2 ? 'cat2' : (!B.seen.cat3 ? 'cat3' : null);
    if (catKey && B.seen.cat1 != null && Number.isInteger(B.cat.due) && day >= B.cat.due && !blocked) card = catKey;
    else if (!B.seen.kids2 && B.seen.kids1 != null && Number.isInteger(B.kids.due) && day >= B.kids.due && !blocked) card = 'kids2';
  }
  /* ⑤ 큰 차례 — 다음 날이 왔고 안 막혔으면 조건 맞고 안 본 것 가운데 씨앗으로 */
  if (!card && opened && !B.card && cooled && Number.isInteger(B.next) && day >= B.next) {
    if (blocked) {
      B.streak = (B.streak || 0) + 1;
      if (B.streak >= 3) { B.streak = 0; B.next = day + gapOf(S, day, 2, 6, 10); }
    } else {
      B.streak = 0;
      const all = BJ_EVENTS.filter(e => B.seen[e.key] == null && e.when(c));
      /* 끝나는 날(until)이 열흘 안인 것을 먼저 — 창이 좁은 사건(택배 ≤ 65 · 추석 55~80)이 씨앗 운으로 지나가 버리던 것(core 하네스 잼 · g 판 택배 · 2 판 추석 0) */
      const soon = all.filter(e => Number.isInteger(e.until) && e.until - day <= 10);
      const cands = soon.length ? soon : all;
      if (cands.length) {
        card = cands[Math.floor(u01(((S.sim && S.sim.seed) >>> 0) ^ SALT, day, 3) * cands.length) % cands.length].key;
        B.next = day + gapOf(S, day, 4, 6, 10);
      }
    }
  }
  photoWatch(B, c);
  if (card) {
    B.seen[card] = day;
    B.last = day;
    B.card = { key: card, day };
    /* 안 고른 판의 되풀이 시계(고르면 §applyBjChoice 가 바꾼다) */
    if (card === 'cat1' || card === 'cat2') B.cat.due = day + gapOf(S, day, 5, 15, 25);
    const choices = bjChoicesOf(card);
    out.push({ id: 'bj_event', key: card, choices, day,
               /* 갈래 맥락(plan 대사 · 카드 글) */
               onSill: c.onSill, sillCrop: c.sillCrop, sillPot: c.sillPot, pale: c.pale,
               staminaShort: (BJ_STAMINA_CHOICE[card] != null) && Number.isFinite(c.staminaLeft) ? c.staminaLeft < 1 : false });
  } else {
    /* ⑥ 12-25 x1 — 있던 차례가 아무것도 안 낸 날에만 · B.last · B.next 는 안 건드린다 */
    const nk = barefootCardOf(S, B, c, blocked) || newCardOf(S, B, c, blocked);
    if (nk) {
      B.seen[nk] = day; B.card = { key: nk, day };
      out.push({ id: 'bj_event', key: nk, choices: bjChoicesOf(nk), day,
                 onSill: c.onSill, sillCrop: c.sillCrop, sillPot: c.sillPot, pale: c.pale, staminaShort: false });
    }
    /* ⑦ ★ 12-26 y12 — 새 카드도 없는 날에만 무늬 맞히기 */
    const gk = nk ? null : guessCardOf(S, B, c, blocked);
    if (gk) {
      B.seen[gk] = day; B.card = { key: gk, day };
      out.push({ id: 'bj_event', key: gk, choices: bjChoicesOf(gk), day, onSill: c.onSill, sillCrop: c.sillCrop, sillPot: c.sillPot, pale: c.pale, staminaShort: false });
    }
  }
  return finish(turn, out);
}
function finish(turn, out) {
  if (turn && out.length) turn.events = [...(turn.events || []), ...out];
  return out;
}

/* ★★ 2026-10-31 총괄 D98 ㉮ — 막는 날 덧: 그날 아침 «할 일이 끝났거나»(quest_done) · «시루 재촉(nudgeSiruPush)»이 섰으면 오늘 카드를 이튿날로 민다.
     할 일 끝 · 재촉 대사는 nextDay «밖»(화면 §checkQuests · story.turn / 하네스 아침 미리 보기)에서 정해지므로 그 뒤에 부른다.
     ⛔ growth 43e9bda6: Day 76 leaf_three 끝 날 grandma · cat2 가 판마다 두 장 · siru16 열린 동안(36~48) 22판 합 14장이 nudgeSiruPush 와 같은 날.
   ⇒ 안 본 것으로 되돌린다(내일 다시 고름 · 큰 차례 다음 날 = 내일 · 되풀이 시계 = 내일). 고른 뒤에는 못 민다. 돌려줌: 민 key 또는 null */
export function deferBjCard(S) {
  const ts = S && S.tutorial, B = ts && ts.bjEvents;
  if (!B || !B.card || B.card.day !== S.day) return null;
  const key = B.card.key;
  delete B.seen[key];
  B.card = null;
  if (isNewKey(key)) return key;       /* 12-25 x1 — 새 카드는 있던 시계를 안 건드린다(내일 조건이 맞으면 다시) */
  B.last = null;                       /* 오늘 카드는 쉼(MIN_GAP)을 지나 섰다 — 그 앞 카드는 이미 그만큼 멀다 */
  if (BJ_EVENTS.some(e => e.key === key)) B.next = S.day + 1;
  if (key === 'cat1') B.cat.due = null;
  if (key === 'cat2' || key === 'cat3') B.cat.due = S.day + 1;
  if (key === 'kids2') B.kids.due = S.day + 1;
  return key;
}

/* ★ 고른다 — k = 0(첫 단추 · a) | 1(둘째 · b). 화면 · 하네스가 같은 손을 쓴다.
   돌려줌 { ok, key, choice, events:[{ id:'ev_<key>_<a|b>' 또는 'ev_<key>', … }], err }
   ⚠ 그날 뜬 그 카드에만(B.card) · 두 번 못 고른다 */
export function applyBjChoice(S, key, k = 0) {
  const ts = S && S.tutorial;
  const B = ts && ts.bjEvents;
  if (!B || !B.card || B.card.key !== key) return { ok: false, key, err: '그 사건 카드가 지금 없습니다' };
  const n = bjChoicesOf(key);
  const choice = n >= 2 ? (k === 1 ? 1 : 0) : 0;
  const day = S.day;
  if (BJ_STAMINA_CHOICE[key] === choice) {
    const st = canActStamina(S, 'carry');
    if (!st.ok) return { ok: false, key, choice, err: '체력이 없습니다', stamina: true };
    spendStamina(S, 'carry');
  }
  B.choice[key] = choice;
  B.card = null;
  const meal = Math.round((ts.rules && ts.rules.mealCostWon) || 0);
  if (key === 'parcel' && choice === 0 && meal > 0) B.pending.push({ key: 'kimchi', day: day + 1, won: meal });
  if (key === 'chuseok' && choice === 0 && meal > 0) { B.pending.push({ key: 'side_dish', day: day + 2, won: meal }); B.pending.push({ key: 'side_dish', day: day + 3, won: meal }); }
  if ((key === 'cat1' || key === 'cat2') && choice === 0) B.cat.due = day + gapOf(S, day, 6, 8, 14);
  if (key === 'kids1' && choice === 0) B.kids.due = day + gapOf(S, day, 7, 10, 20);
  const id = n >= 2 ? `ev_${key}_${choice === 0 ? 'a' : 'b'}` : `ev_${key}`;
  if (key === 'cat1' && B.choice.barefoot != null) return { ok: true, key, choice, events: [{ id, key, choice, day, bare: true }] };   /* ★ 12-26 y4c — 맨발 카드를 정말 고른 판만(띄우기 전에 넘긴 판은 못 봤다) */
  return { ok: true, key, choice, events: [{ id, key, choice, day }] };
}
