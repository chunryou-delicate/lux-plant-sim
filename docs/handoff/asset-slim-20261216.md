# 몬스테라 GLB · 사건 그림 · 초상 가볍게 (Asset · 2026-12-16)

- 맡긴 곳: 총괄 12-15 23:47 «친구 시험판에 쓸 몬스테라 GLB 와 그림 가볍게» · 정본 [friend-test-20261216.md](friend-test-20261216.md) §1 · A2(Core 첫 실행 차례)를 돕는다.
- 기계가 읽는 표: [asset-slim-20261216.json](asset-slim-20261216.json) — 줄마다 `old` · `new` · `original` · `bytes_old` · `bytes_new` · `rename`.
- 도구: `tools/leaf/glb_slim.py`(GLB 텍스처만) · `tools/leaf/img_slim.py`(그림) · `tools/leaf/glb_ab.html` + `tools/leaf/_shot_slim.mjs`(같은 카메라 앞뒤 사진).

## 1. 무엇을 했나

| 묶음 | 개수 | 앞 | 뒤 | 이름 | 원본은 |
|---|---|---|---|---|---|
| 몬스테라 GLB(게임 첫 그루 12 + 가게 화분 pot_c1 · pot_c2) | 14 | 19.36MB | 4.08MB (79% 줄음) | 그대로 | `assets/monstera/_src2k/<같은 이름>.glb` |
| 사건 그림 ev_*(게임이 부르는 29장 전부) | 29 | 42.18MB | 6.23MB (85% 줄음) | `.png` → `.jpg` | 옛 `.png` 그대로 그 자리 |
| 초상(자취생 여 · 남 · 몬이 · 손님 53장 전부) | 53 | 14.27MB | 2.19MB (85% 줄음) | `.png` → `.webp` | 옛 `.png` 그대로 그 자리 |

- **GLB**: 텍스처만 바꿨다. 2048² 세 장(색 · 노멀 · 거칠기/금속 PNG)을 1024² JPEG(q90 · 4:4:4)로. 메시 · 노드 · 피벗 · 재질 값 · 자람 크기는 **바이트까지 그대로**다(도구가 이미지 밖 bufferView 전부를 바이트 비교하고 JSON 칸을 하나씩 견줘 스스로 확인). 면 수는 손대지 않았다(그루 하나가 2~5천 면이라 무게 대부분이 텍스처였다). 게임이 부르는 12개만 보면 14.40MB → 3.31MB.
- **사건 그림**: 29장 모두 투명이 없는 1024² 라 크기 그대로 JPEG(q88 · progressive).
- **초상**: RGBA(큰 것 31장)는 WebP 손실 q90 · 예전 팔레트 PNG(작은 것 22장)는 WebP **무손실**(보이는 픽셀이 똑같다 · 셈으로 확인). 투명(알파)은 53장 모두 한 값도 안 바뀌었다.
- ⚠ 처음엔 초상을 «같은 이름 · 256색 팔레트 PNG»(예전 derive3 의 FASTOCTREE)로 줄였다 — 이름이 안 바뀌어 Core 일이 없는 길. 그런데 **2배로 키워 보니 남주 bulb · 손님 커플의 볼 홍조가 지워지고 입술 색이 바뀌었다**(숫자 p99 15 로는 안 잡혔다). 그 길은 버리고 WebP 로 갔다. 사진 `_out/slim_cmp/zoom2x_gradients.png`(팔레트 · 버림) · `zoom2x_portrait_webp.png`(WebP · 씀).

## 2. 눈으로 본 것 (같은 크기 · 같은 카메라)

- GLB: `glb_ab.html`(확대창과 같은 빛 · 상자로 틀 · 두 판의 상자 크기가 같은 것도 찍음)로 14개 × (3q · 앞) × (raw = 맵 전부 · tint = 게임 민잎처럼 map 뺌 · keep = 혹 줄기처럼 map 남김) × (1000px · 320px) = 앞뒤 200장. 헤드리스 크롬 d3d11(기본 GL).
  - 픽셀 차이(물체 위): 평균 0.07~0.67 · 99% 값 ≤ 3(255 중) · 16 넘는 픽셀 0.02% 이하. 성숙잎 tint 는 차이 0(성숙잎은 색 맵 한 장뿐이고 게임은 그걸 빼고 칠한다).
  - 눈: 잎 구멍 · 갈라짐 · 잎자루 · 혹 줄기의 빨간 눈 · 화분 흙과 돌까지 가를 수 없다. 시트 `_out/slim_cmp/<이름>.jpg`(줄 = 각 · 모드 · 칸 = 원본 | 가벼운 판 | 차이×6 | 원본 1:1 | 가벼운 판 1:1 · 1:1 은 차이가 가장 큰 곳).
- 사건 그림: 원본 | jpg | 차이×6 | 1:1 둘. 99% 값 9~22 · 평균 1.7~5.7. 2배 확대(하늘 · 얼굴 홍조 · 무늬 점 · 머리결) 같다. 시트 `_out/slim_cmp/illust_01~08.jpg` · `zoom2x_illust_jpg.png`.
- 초상(WebP): 밝은 바탕 · 어두운 바탕 둘 위에서 99% 값 7~20 · 2배 확대 같다. 시트는 `zoom2x_portrait_webp.png`.
- 게임 안: 아래 §4.

## 3. Core 가 고칠 곳 — 옛 이름 → 새 이름

- **GLB 는 이름이 안 바뀐다** — 고칠 것 없음. (`plant_grow.html` ASSET_FILES · `room_view.js` CUT_LEAF_URL · `shop.js` 화분 그대로)
- 사건 그림: `assets/illust/ev_<이름>.png` → `assets/illust/ev_<이름>.jpg` (29장 전부 · 표는 json `kind:"illust"`)
  - `game.html:2060` `#chapterEndArt` src · `:2157` `#homeArt` src · `:12546` homeArt `+ '.png'` · `:13053` chapterEndArt `+ '.png'` · `:16527` `SCENE_ART_DIR + name + '.png'`
  - 잎 카드 `assets/illust/cards/card_*.png`(`:4074` · `:23177`)는 처음엔 두었다가 §7 에서 `.webp` 로 줄였다.
- 초상: `assets/characters/portraits/portrait_<이름>.png` → `.webp` (폴더의 53장 **전부** — 그래서 «.png 를 .webp 로» 한 번에 바꿔도 빠지는 얼굴이 없다)
  - `game.html:2085` `#meFace` · `:5667` 몬이 art · `:12656` 손님 `portrait_npc_${g}.png` · `:16459` heroFaceSrc · `:16579~16580` 배경 url 두 겹
  - `src/game/dialogue.js:4823~4826` 표정 파일 자가검사(auditFacePortraits) — 부팅 때 초상을 다 물어 받는 자리라 A2 와 같이 볼 곳.
  - `src/game/hero_branch.js:56~65` 는 주석 · 경고 글에만 `.png` 가 있다.
- 옛 `.png` 는 지우지 않았다 — 하나를 빠뜨려도 옛 그림이 그대로 뜬다(무겁기만 하다).
- 아이폰 사파리 · 카카오톡 안 브라우저: WebP 는 iOS 14(2020) 부터 된다. 이 컴퓨터로는 못 잰다.

## 4. 게임 안 앞뒤

- 길: 같은 세이브(`docs/handoff/saves/_leaf_fullmoon.json` · Day 44 반지하)를 넣고 game.html 을 두 번 켰다. A 판은 크롬 요청 가로채기(CDP Fetch)로 `assets/monstera/` 의 14 GLB 요청을 `_src2k/`(원본)로 돌렸고 B 판은 그대로(가벼운 판). 작업 트리는 안 바꿨다. 390×844 · dpr 2 · d3d11.
- 둘 다 GLB 31건을 받았다(A 는 31건 모두 `_src2k/` 에서 · 로그로 확인) · `load fail` 0 · 그루가 선다.
- 몬스테라(`free:pot_01`)에 카메라를 붙인 사진 앞뒤: 99% 값 2(그루) · 5(가까이) · 방 전체 4. 눈으로 같다.
- ⚠ 이 세이브의 그루는 어린잎 하나라 게임 안에서는 성숙잎 · 혹 줄기를 못 봤다 — 그 부품은 §2 `glb_ab` 사진으로 봤다.

## 5. 사진

- 저장소: `docs/handoff/img/friend-test-20261216/`
  - `asset_slim_glb_ab.jpg` — 성숙잎 · 중기잎 · 혹 줄기 · 화분(3q · raw/tint/keep · 원본 | 가벼운 판 | 차이×6 | 1:1 둘)
  - `asset_slim_illust_ab.jpg` — 사건 그림 가운데 차이가 가장 큰 넷(집 이정표 셋 · 원룸 가득)
  - `asset_slim_portrait_pal_vs_webp.jpg` — 왼쪽 팔레트(버림 · 홍조 · 입술 무너짐) · 오른쪽 WebP(씀)
  - `asset_slim_ingame_close_ab.jpg` — 게임 안 몬스테라 가까이 A(원본) | B(가벼운 판)
- 이 컴퓨터(깃 밖): `_out/slim_cmp/`(GLB 14 시트 · 그림 시트 16 · 2배 확대 셋) · `_out/slim_shots/`(GLB 앞뒤 200장) · `_out/slim_ingame*/`(게임 안 12장)

## 6. 손대지 않은 것 · 다음 후보

- `assets/monstera/skins/`(무늬 잎 · 쓸 때만 받는다) · `leaf_sheath.glb` · `stem_knob.glb`(작다).
- ~~잎 카드~~ · ~~굶음 그림~~ → §7 에서 했다.
- `assets/manifest.json` 의 `bytes` 칸은 고치지 않았다(성숙잎 줄은 이미 옛 값 1562128 이었다 · 아무도 안 읽는 칸).

## 7. 덧붙임 (총괄 12-16 00:05 «이어서»)

| 묶음 | 개수 | 앞 | 뒤 | 이름 | 원본은 |
|---|---|---|---|---|---|
| 게임오버 그림(굶음 · 집) | 2 | 2.09MB | 0.26MB | `.png` → `.jpg` | 옛 `.png` 그대로 |
| 잎 카드 `card_<이름>.png`(`_a` · `_b` 후보 뺀 27장 전부) | 27 | 6.47MB | 1.45MB | `.png` → `.webp`(q90 · 알파 그대로) | 옛 `.png` 그대로 |
| 줄기 결 `assets/textures/stem_surface_tile.png` | 1 | 0.21MB | 0.14MB | **그대로**(회색조 PNG · 픽셀 같음 · 셈으로 확인) | `assets/textures/_src/` |

- 게임오버: 둘 다 투명 없는 그림이라 JPEG q88. 99% 11 · 2배 확대 같다. ⚠ `gameover_home.png` 는 게임 코드가 부르지 않는다(grep 0) — 만들어만 두었다.
- 잎 카드: 상점 «내놓은 것» 목록(`game.html:23177` · `.lcard` 34px)에 줄마다 한 장씩 **여러 장이 한 번에** 뜬다 → 줄였다. 💠 펼침(`:4074`)은 한 장. 2배 확대 같다(사진 `_out/slim_cmp/zoom2x_cards_webp.png`).
- 원본 그림 186장 모두 색 프로필 · gamma 칸이 없다 → 형식을 바꿔도 브라우저 색 관리 차이가 없다.
- ✗ 몬스테라 텍스처 512: 12개 합 3.31 → 1.93MB 가 되지만 1:1 가까이에서 **혹 줄기 잘린 면 테두리가 뭉개지고 봉오리 겉에 줄무늬가 보였다** → 안 썼다(1024 그대로). 사진 `_out/slim_cmp512/`.
- 안 고친 것: `assets/manifest.json` 0.76MB 는 글이라 Pages 에서 gzip 57K · 부팅에 읽는 곳은 `game.html:3805`(첫 플레이) 하나라 bytes 칸은 안 읽는다 → 그대로.

Core 가 더 고칠 곳(§3 에 덧붙임):
- `game.html:2074` `#gameOverArt` src `gameover_starved.png` → `.jpg`
- 잎 카드 `game.html:4074` · `:23177` 의 `cards/${…}.png` → `.webp`

첫 실행 앞뒤(12-16 00:20 · 로컬 `tools/serve.py` 127.0.0.1 · 총괄 `load_measure.mjs` 사본 · 20Mbps · 390×844 dpr2 · 40초 · 새 프로필 · d3d11).
⚠ serve.py 는 캐시를 막아(no-store) 몬스테라 GLB · three.js 를 두 번 받는다 — «같은 주소 한 번만» 칸이 Pages 에 가깝다. 글(js · html · json)은 gzip 이 안 걸린 크기다.
앞 · 뒤 판은 작업 트리를 안 바꾸고 크롬 요청 가로채기로 흉내 냈다(앞 = GLB · 줄기 결을 `_src2k/` · `_src/` 원본으로 · 뒤 = 표의 `rename:true` 35건을 새 이름으로).

| 판 | 전체 | 같은 주소 한 번만 | 마지막 파일 |
|---|---|---|---|
| 첫 커밋 전(원본) | 65.3MB · 220건 | 49.4MB · 194개 | 27.9초 |
| e10c2d23 뒤(GLB 만) | 43.1MB | 38.3MB | 21.5초 |
| Core 가 이름을 바꾼 뒤(흉내) | 34.0MB | 29.3MB | 18.0초 |

- 뒤 판에서 Asset 몫(crops · items · ui · textures · monstera · illust · portraits)으로 0.15MB 넘는 것은 몬스테라 GLB 12개(0.23~0.37MB · 1024 · 512 는 위에서 버림)와 `ev_first_story_end.jpg` 0.21 · `ev_home_ending.jpg` 0.20 뿐이다. GLB 는 A2(첫날 안 쓰는 것은 방이 선 뒤)로 미룰 것.
- 남은 큰 것은 다른 창 몫: `assets/v2/char/hero2_hair.glb` 3.19MB(Char) · `assets/v2/props/heater.glb` 3.02 · `drying_rack` 1.77 · `plush_clock` 1.18 …(House).
