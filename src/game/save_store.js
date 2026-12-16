/* src/game/save_store.js — ★ 12-16 A9 저장 튼튼히(총괄 08:4x · plan-dogam-20261216 §0 · 박사님 «세이브 이런게 뭔가 휘발성느낌이야»)
   ------------------------------------------------------------------
   여기는 «글»만 다룬다 — 저장소(localStorage · IndexedDB)는 직접 안 만진다(save.js 와 같은 결 · node 로 시험한다).
   ① 옮기는 글 — `BYEOT1:<m>:<len>:<crc>:<payload>:END`
        m       z = gzip + base64(글 복사 · 4~7천 자) · j = base64 그대로(파일 · 압축 못 하는 브라우저)
        len     원글(UTF-8) 바이트 수 · crc = 원글 CRC-32(16진 8자)
        :END    끝 표 — 없으면 «잘렸다»(카톡이 긴 글을 자른다 · 총괄 08:5x)
      ⚠ 받는 쪽은 사이 빈칸 · 줄바꿈을 다 지우고 읽는다(메신저가 긴 글을 줄로 꺾는다 · base64 · 머리에는 빈칸이 없다)
   ② 켤 때 두 벌 고르기 — localStorage(주) · IndexedDB(덧) 중 «믿을 판»(§chooseBoot)
   값 0 — 돈 · 체력 · 자람 숫자는 아무것도 안 바뀐다 */

export const XFER_HEAD = 'BYEOT1:';
export const XFER_TAIL = ':END';

/* CRC-32(IEEE) — 글이 다 왔는지 · 안 바뀌었는지(잘림은 :END 로, 깨짐은 이것으로 가른다) */
let CRC_T = null;
export function crc32(u8) {
  if (!CRC_T) { CRC_T = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); CRC_T[n] = c >>> 0; } }
  let c = 0xFFFFFFFF;
  for (let i = 0; i < u8.length; i++) c = CRC_T[(c ^ u8[i]) & 0xFF] ^ (c >>> 8);
  return ((c ^ 0xFFFFFFFF) >>> 0).toString(16).padStart(8, '0');
}
function toB64(u8) { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); }
function fromB64(b64) { const s = atob(b64); const u8 = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u8[i] = s.charCodeAt(i); return u8; }
export function canGzip() { return typeof CompressionStream === 'function' && typeof DecompressionStream === 'function'; }
async function pipe(u8, stream) { const out = await new Response(new Blob([u8]).stream().pipeThrough(stream)).arrayBuffer(); return new Uint8Array(out); }

/* 저장 글(JSON 문자열) → 옮기는 글. compress 가 참이어도 브라우저가 못 하면 j 로 간다 */
export async function encodeTransfer(text, { compress = true } = {}) {
  if (typeof text !== 'string' || !text) throw new Error('옮길 저장 글이 비었습니다');
  const raw = new TextEncoder().encode(text);
  let m = 'j', body = raw;
  if (compress && canGzip()) { try { body = await pipe(raw, new CompressionStream('gzip')); m = 'z'; } catch { m = 'j'; body = raw; } }
  return `${XFER_HEAD}${m}:${raw.length}:${crc32(raw)}:${toB64(body)}${XFER_TAIL}`;
}

/* 옮기는 글 → 저장 글. 까닭(reason): empty(빈 칸) · bad(머리표 없음 · 풀기 실패 · 맞춤 수 다름) · cut(끝 표 없음) · nogzip(압축 글인데 이 브라우저가 못 풂)
   ⚠ 저장 글이 «게임 세이브»인지는 여기서 안 본다 — 부르는 쪽이 save.describe 로 본다(더 새 판 · 모르는 판) */
export async function decodeTransfer(input) {
  const s = String(input == null ? '' : input).replace(/\s+/g, '');
  if (!s) return { ok: false, reason: 'empty' };
  const at = s.indexOf(XFER_HEAD);
  if (at < 0) return { ok: false, reason: 'bad' };
  const t = s.slice(at + XFER_HEAD.length);
  if (!t.endsWith(XFER_TAIL)) return { ok: false, reason: 'cut' };
  const parts = t.slice(0, -XFER_TAIL.length).split(':');
  if (parts.length !== 4) return { ok: false, reason: 'bad' };
  const [m, lenS, crc, payload] = parts;
  const len = Number(lenS);
  if (!(m === 'z' || m === 'j') || !Number.isInteger(len) || len <= 0 || !/^[0-9a-f]{8}$/.test(crc) || !payload) return { ok: false, reason: 'bad' };
  if (m === 'z' && !canGzip()) return { ok: false, reason: 'nogzip' };
  let body; try { body = fromB64(payload); } catch { return { ok: false, reason: 'bad' }; }
  let raw = body;
  if (m === 'z') { try { raw = await pipe(body, new DecompressionStream('gzip')); } catch { return { ok: false, reason: 'bad' }; } }
  if (raw.length !== len || crc32(raw) !== crc) return { ok: false, reason: 'bad' };
  let text; try { text = new TextDecoder('utf-8', { fatal: true }).decode(raw); } catch { return { ok: false, reason: 'bad' }; }
  return { ok: true, text, mode: m, bytes: len };
}

/* 저장 판 번호 — 'game_save/1' → 1 · 모르면 null (더 새 판 가르기) */
export function saveSchemaNo(s) { const m = /^game_save\/(\d+)$/.exec(String(s || '')); return m ? Number(m[1]) : null; }
/* 붙여 넣은 저장 글을 «게임이 읽을 수 있나»로 가른다. describe = save.describe · supported = save.SUPPORTED_SAVE_SCHEMAS
   반환 { ok, day, savedAtMs } | { ok:false, reason: 'newer' | 'bad' } */
/* ★ 12-16 덧일 1(총괄 10:11) — 옮기기 문. id · 종류 · 방 · 그림 칸에 < > " ' 가 들면 그 글을 안 받는다(돌려준 길 = 첫 칸 경로 · 없으면 null).
   ⚠ **옮기기 길(judgeSaveText)에만** 둔다 — 보통 읽기(save.js · 켤 때)에서 거절하면 멀쩡한 판을 잃을 길이 생긴다(총괄).
   ⚠ 사람이 쓰는 글 칸(이름 · 일지 · 일기 · 펼침 제목/부제 · 단계 이름)은 안 본다 — 따옴표가 들 수 있다. 그 칸은 그리는 자리 esc 가 맡는다.
   칸 이름이 ID_KEY 이면 그 값(글 · 글 배열 · 글 값을 든 표)과 표의 키를 본다. 멀쩡한 세이브엔 이 글자가 없다(test_save_store — 하네스 세이브 여럿). */
const ID_KEY = /^(id|uid|kind|room|img|card|method|container|status|stem|phase|potAsset|leafKeys|leafGrade|leafGrades|questsTaken|album|where|lineage|listing|quality|mode)$|(Id|Uid|Ids)$/;
const ID_BAD = /[<>"']/;
export function unsafeIdPath(v, path = 'state', key = null, depth = 0) {
  if (v == null || depth > 60) return null;
  const idKey = key != null && ID_KEY.test(key);
  if (typeof v === 'string') return idKey && ID_BAD.test(v) ? path : null;
  if (typeof v !== 'object') return null;
  if (Array.isArray(v)) {
    for (let i = 0; i < v.length; i++) { const r = unsafeIdPath(v[i], `${path}[${i}]`, (v[i] && typeof v[i] === 'object') ? null : key, depth + 1); if (r) return r; }
    return null;
  }
  for (const [k, x] of Object.entries(v)) {
    if (idKey && ID_BAD.test(k)) return `${path}{${k}}`;
    const r = unsafeIdPath(x, `${path}.${k}`, (idKey && (x == null || typeof x !== 'object')) ? key : k, depth + 1);
    if (r) return r;
  }
  return null;
}
export function judgeSaveText(text, describe, supported) {
  let env = null; try { env = JSON.parse(text); } catch { return { ok: false, reason: 'bad' }; }
  if (!env || typeof env !== 'object') return { ok: false, reason: 'bad' };
  if (unsafeIdPath(env.state)) return { ok: false, reason: 'bad' };   /* ★ 12-16 덧일 1 — 옮기기 문 */
  const no = saveSchemaNo(env.saveSchema), top = Math.max(0, ...(supported || []).map(saveSchemaNo).filter(Number.isFinite));
  if (no != null && no > top) return { ok: false, reason: 'newer' };
  const d = describe(text);
  if (!d || !d.ok) return { ok: false, reason: 'bad' };
  if (!Number.isFinite(d.day)) return { ok: false, reason: 'bad' };
  return { ok: true, day: d.day, savedAtMs: d.savedAtMs ?? null };
}

/* 켤 때 두 벌 중 무엇을 믿나(총괄 08:4x ②).
   ls  { text, head }   head = save.describe(text) · 없으면 ls = null
   idb { text, head, ahead }   IndexedDB 덧 벌 · 없으면 null
        ahead  주 벌(localStorage) 쓰기가 실패한 채 덧 벌만 적혔다(용량 · 막힘) — 이때만 «늦게 적힌 쪽»이 덧 벌일 수 있다.
        ⚠ 주 벌은 저장마다 같은 글을 먼저 적으므로 늘 덧 벌과 같거나 늦다. 주 벌이 성한데 덧 벌이 늦다면 주 벌을 밖에서 바꾼 것이다
          (자(probe)가 하네스 세이브를 넣음 · 옛 판 붙여 넣기) — 그때 덧 벌을 고르면 넣은 판 대신 앞 판이 뜬다(core 12-16 · 자 352개가 이 길)
   wipedAt  [끝내기] · 새 판으로 지운 때(ms · 없으면 null) — 그보다 앞에 적힌 덧 벌은 안 되살린다(지운 판이 살아나면 안 된다)
   lsWins   붙여 넣기 · 되돌리기로 방금 바꾼 판(이번 한 번은 localStorage 가 이긴다 — 다른 폰 판은 저장 시각이 더 이를 수 있다)
   반환 { use: 'ls' | 'idb' | 'none', why } */
export function chooseBoot({ ls = null, idb = null, wipedAt = null, lsWins = false } = {}) {
  const lsOk = !!(ls && ls.head && ls.head.ok);
  let idbOk = !!(idb && idb.head && idb.head.ok);
  const idbAt = idbOk ? Number(idb.head.savedAtMs) || 0 : 0, lsAt = lsOk ? Number(ls.head.savedAtMs) || 0 : 0;
  if (lsWins && lsOk) return { use: 'ls', why: 'pin' };
  if (idbOk && Number.isFinite(wipedAt) && idbAt <= wipedAt) idbOk = false;
  if (lsOk && idbOk) return (idb.ahead && idbAt > lsAt) ? { use: 'idb', why: 'newer' } : { use: 'ls', why: 'same_or_newer' };
  if (lsOk) return { use: 'ls', why: 'only' };
  if (idbOk) return { use: 'idb', why: ls && ls.text ? 'ls_broken' : 'ls_empty' };
  return { use: 'none', why: (idb && idb.head && idb.head.ok) ? 'wiped' : 'nothing' };
}

/* «저장됨 · 오전 8:41» 시각 꼴(12시간) */
export function clockKo(ms) {
  const d = new Date(ms); if (Number.isNaN(d.getTime())) return '';
  const h = d.getHours(), m = d.getMinutes();
  return `${h < 12 ? '오전' : '오후'} ${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')}`;
}
