#!/bin/bash
# tools/pack/run_pack_check.sh — 친구 판 «게임 파일만» 한 바퀴 ([빛식물] Asset · 2026-12-16 · 총괄)
#   커밋 하나에 못 박는다(총괄 12-16 03:30): 목록 · 복사 · 관문이 다 그 커밋의 나무 · 블롭에서 읽는다.
#   작업 트리의 남 미완료 · 줄끝 바꿈(core.autocrlf=true) · 도는 사이 들어온 커밋이 꾸러미에 안 섞인다.
#   ① 목록      python tools/pack/game_files.py --rev <커밋>          → _out/friend_pack/game_files-<때>-<해시8>.json · .md
#   ② 복사+관문 python tools/pack/pack_copy.py <목록> --rev <커밋>     → C:/Users/pc/byeot-friend-pack/<판 번호>_<해시8>_<때>/ · PACK_FILES.json
#               관문(pack_verify.py): 꾸러미 모든 파일 = 커밋 블롭(바이트) · 목록 밖 · 빠짐 · 판 번호 — 빨강이면 여기서 멈춤
#   ③ 404       꾸러미를 크롬으로 켜서 판 다섯에서 404 가 0 인가        → _out/friend_pack/net-pack-<때>-<해시8>.json
#   (옛 «저장소 판 맞대기»는 뺐다 — 작업 트리는 그 커밋과 다를 수 있다. 꾸러미 404 가 «받은 것 ⊆ 목록»을 함께 잰다)
# 크롬 잠금(byeot-chrome-lock.sh)은 ③ 동안만 잡는다. 지우는 것 없음 — 모든 출력은 새 이름.
# 쓰기: REV=<해시> bash tools/pack/run_pack_check.sh      (REV 를 안 주면 시작할 때의 HEAD 를 해시로 못 박는다)
#       CHROME=0 이면 ①② 만(크롬 없이) · SCEN=new,banjiha 처럼 판을 줄일 수 있다
set -u
cd "$(dirname "$0")/../.." || exit 2
export MSYS_NO_PATHCONV=1 PYTHONIOENCODING=utf-8
SCEN="${SCEN:-play,new,banjiha,oneroom,tworoom}"
CHROME="${CHROME:-1}"
PY=python
REVH=$(git rev-parse --verify --quiet "${REV:-HEAD}^{commit}") || { echo "⛔ 커밋을 못 찾음: ${REV:-HEAD}"; exit 2; }
echo "== 커밋 $REVH (REV=${REV:-없음 → 시작 때 HEAD})"
echo "== ① 목록 $(date +%H:%M:%S)"
OUT1=$($PY tools/pack/game_files.py --rev "$REVH") || { echo "⛔ 목록 실패"; exit 2; }
echo "$OUT1" | sed -n '1,3p'
LIST=$(echo "$OUT1" | sed -n 's/^★ 목록: //p' | tr -d '\r' | tr '\\' '/')
[ -f "$LIST" ] || { echo "⛔ 목록 파일을 못 찾음: $LIST"; exit 2; }
TAG=$(basename "$LIST" .json | sed 's/^game_files-//')
echo "== ② 복사 + 관문 $(date +%H:%M:%S)"
OUT2=$($PY tools/pack/pack_copy.py "$LIST" --rev "$REVH"); R2=$?
echo "$OUT2"
PACKDIR=$(echo "$OUT2" | sed -n 's/^★ 꾸러미: //p' | tr -d '\r')
if [ $R2 -ne 0 ]; then echo "⛔ 복사 · 관문 rc=$R2 — 꾸러미 ${PACKDIR:-없음}(지우지 않음) · 친구에게 보내지 말 것"; exit $R2; fi
if [ "$CHROME" = 0 ]; then
  echo "== 끝 $(date +%H:%M:%S) · 관문 초록 · 크롬 404 는 건너뜀(CHROME=0) · 커밋 $REVH · 목록 $LIST · 꾸러미 $PACKDIR"; exit 0
fi
LOCK=/c/Users/pc/AppData/Local/Temp/byeot-chrome-lock.sh
if [ -f "$LOCK" ]; then . "$LOCK"; lock_take "asset" "친구 판 404 $TAG" || { echo "⛔ 크롬 잠금 실패"; exit 3; }; HAVE_LOCK=1
else echo "⚠ 크롬 잠금 스크립트가 없습니다($LOCK) — 잠금 없이 돕니다"; HAVE_LOCK=0; fi
give() { [ "$HAVE_LOCK" = 1 ] && lock_give "asset"; }
echo "== ③ 꾸러미 판 404 $(date +%H:%M:%S)"
node tools/pack/game_files_net.mjs --root "$PACKDIR" --pack --list "$LIST" --out "_out/friend_pack/net-pack-$TAG.json" --scenarios "$SCEN"; R3=$?
give
echo "== 끝 $(date +%H:%M:%S) · 관문 초록 · 꾸러미 404 rc=$R3 · 커밋 $REVH · 목록 $LIST · 꾸러미 $PACKDIR"
exit $R3
