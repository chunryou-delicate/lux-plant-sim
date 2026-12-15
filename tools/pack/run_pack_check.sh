#!/bin/bash
# tools/pack/run_pack_check.sh — 친구 판 «게임 파일만» 한 바퀴 ([빛식물] Asset · 2026-12-16 · 총괄)
#   ① 목록   python tools/pack/game_files.py                      → _out/friend_pack/game_files-<때>.json · .md
#   ② 맞대기 저장소를 켜서 받은 것이 목록에 다 있나(판 다섯)       → _out/friend_pack/net-repo-<때>.json   (빨강이면 여기서 멈춤)
#   ③ 복사   목록만 C:/Users/pc/byeot-friend-pack/<때>/ 로(새 폴더) → PACK_FILES.json
#   ④ 404    꾸러미를 켜서 404 가 0 인가(판 다섯)                  → _out/friend_pack/net-pack-<때>.json
# 크롬 잠금(byeot-chrome-lock.sh)은 ②~④ 동안만 잡는다. 지우는 것 없음 — 모든 출력은 새 이름.
# 쓰기: bash tools/pack/run_pack_check.sh            (SCEN=new,banjiha 처럼 판을 줄일 수 있다)
set -u
cd "$(dirname "$0")/../.." || exit 2
export MSYS_NO_PATHCONV=1
SCEN="${SCEN:-play,new,banjiha,oneroom,tworoom}"
PY=python
echo "== ① 목록 $(date +%H:%M:%S)"
OUT1=$($PY tools/pack/game_files.py) || { echo "⛔ 목록 실패"; exit 2; }
echo "$OUT1" | sed -n '1,3p'
LIST=$(echo "$OUT1" | sed -n 's/^★ 목록: //p' | tr -d '\r' | tr '\\' '/')
[ -f "$LIST" ] || { echo "⛔ 목록 파일을 못 찾음: $LIST"; exit 2; }
TAG=$(basename "$LIST" .json | sed 's/^game_files-//')
LOCK=/c/Users/pc/AppData/Local/Temp/byeot-chrome-lock.sh
if [ -f "$LOCK" ]; then . "$LOCK"; lock_take "asset" "친구 판 파일 목록 $TAG" || { echo "⛔ 크롬 잠금 실패"; exit 3; }; HAVE_LOCK=1
else echo "⚠ 크롬 잠금 스크립트가 없습니다($LOCK) — 잠금 없이 돕니다"; HAVE_LOCK=0; fi
give() { [ "$HAVE_LOCK" = 1 ] && lock_give "asset"; }
echo "== ② 저장소 판 맞대기 $(date +%H:%M:%S)"
node tools/pack/game_files_net.mjs --list "$LIST" --out "_out/friend_pack/net-repo-$TAG.json" --scenarios "$SCEN"; R2=$?
if [ $R2 -ne 0 ]; then echo "⛔ 저장소 판 rc=$R2 — 목록부터 고칠 것(빨강 · 판 안 섬)"; give; exit $R2; fi
echo "== ③ 복사 $(date +%H:%M:%S)"
OUT3=$($PY tools/pack/pack_copy.py "$LIST") || { echo "⛔ 복사 실패"; give; exit 2; }
echo "$OUT3"
PACKDIR=$(echo "$OUT3" | sed -n 's/^★ 꾸러미: //p' | tr -d '\r')
echo "== ④ 꾸러미 판 404 $(date +%H:%M:%S)"
node tools/pack/game_files_net.mjs --root "$PACKDIR" --pack --list "$LIST" --out "_out/friend_pack/net-pack-$TAG.json" --scenarios "$SCEN"; R4=$?
give
echo "== 끝 $(date +%H:%M:%S) · 저장소 rc=$R2 · 꾸러미 rc=$R4 · 목록 $LIST · 꾸러미 $PACKDIR"
exit $R4
