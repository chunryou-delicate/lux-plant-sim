[12월 16일 00:52] Asset → 총괄 · 친구 판 «게임이 실제로 부르는 파일 목록» (총괄 12-16 00:3x 지시 · Core 에서 옮겨 옴)

# 친구 판 게임 파일 목록 — 도구와 첫 결과 (2026-12-16)

## 결론

- 게임이 부를 수 있는 파일은 **754개 · 261.4MB**다. 저장소 추적 파일 6,530개 · 6.79GB 의 3.8% 다.
- 형식으로 나누면 GLB 371개 162.1MB · PNG 147개 86.4MB · JS 71개 4.6MB · WebP 131개 2.9MB · HTML 3개 2.3MB · JPG 8개 1.8MB · JSON 23개 1.1MB 다.
- 목록만 `C:/Users/pc/byeot-friend-pack/20261216-004007/` 에 복사해 127.0.0.1 로 켰다. 다섯 판(play · 새 판 · 반지하 · 원룸 · 투룸)이 다 섰고, **404 는 0 이다**. `favicon.ico` 는 브라우저가 저절로 묻는 것이라 따로 센다. 저장소에도 없다.
- 같은 다섯 판을 저장소에서 켜서 받은 196개도 목록에 다 들어 있다(빨강 0). JS 오류도 0 이다.
- 지금 코드는 사건 그림 · 초상 · 잎 카드 · 굶음 그림을 아직 `.png` 로 부른다. 그래서 목록에도 png 가 든다. Core 가 이름을 바꾸면(`asset-slim-20261216.json` 의 rename 줄) 다시 돌린 목록은 어림 **207.7MB** 가 된다.
- 다섯 판이 실제로 받은 것은 195개 · 38.7MB 다. 친구가 받는 양은 부른 파일뿐이라, 꾸러미가 넉넉해도 친구 쪽 짐은 늘지 않는다.
- 하지 않은 것: 새 저장소 · 올리기 · 복사 배포. 박사님 답을 기다린다.

## 도구 (`tools/pack/`)

| 파일 | 하는 일 |
|---|---|
| `game_files.py` | 코드와 data 를 읽어 목록을 낸다(크롬 없음 · 4초). 출력은 `_out/friend_pack/game_files-<때>.json · .md` 이고 늘 새 이름으로 쓴다. `--why <경로>` 를 주면 그 파일이 든 까닭을 보여 준다 |
| `game_files_net.mjs` | 제 정적 서버를 띄우고 게임을 판마다 켠다. 서버가 받은 요청을 목록과 맞댄다. 목록에 없는 것을 받으면 빨강(끝 1)이다. `--pack` 이면 404 도 빨강이다. 판이 안 서면 끝 3 이다 |
| `pack_copy.py` | 목록에 든 파일만 새 폴더에 복사한다. 이미 있는 폴더면 멈춘다. 맨 위에 `PACK_FILES.json` 을 둔다 |
| `run_pack_check.sh` | 위 셋을 한 바퀴 돌린다: 목록 → 저장소 판 맞대기 → 복사 → 꾸러미 판 404. 크롬 잠금을 잡는다. 4분쯤 걸린다 |

다시 돌리기: `bash tools/pack/run_pack_check.sh`. 판을 줄이려면 `SCEN=new,banjiha bash tools/pack/run_pack_check.sh` 로 돌린다. 다른 창이 이름을 바꾸면 다시 돌리기만 하면 된다. 손으로 적은 표는 없다.

### 읽는 길 (`game_files.py`)

- 출발점은 `play/index.html` · `game.html` 이다. 거기서 닿는 html · js · css · json 을 차례로 읽는다. 97개를 읽었다.
- JS 는 주석을 빼고 낱말로 나눈 뒤 셋을 본다.
  - 문자열 경로 그대로.
  - `+` 로 이어 붙인 식과 템플릿 `${…}`. 모르는 몫은 와일드카드로 둔다. 같은 파일의 `const X = '…'` 는 값으로 바꿔 넣는다. `${CHAR_MESH}/char_mascot_sprout.glb` · `SCENE_ART_DIR + name + '.png'` 가 이 길로 잡힌다.
  - 뒤가 와일드카드로 끝나는 식(`'../../assets/v2/' + p`)은 «바탕 폴더»로 둔다. 코드와 data 의 이름(`'furniture/bed.glb'`)을 그 폴더로 푼다.
- JSON 은 코드가 이름을 부른 것만 읽는다. `_` 로 시작하는 칸, 메모 칸, 원화 출처 칸(`painted_from` · `render_kept`)은 건너뛴다. `furn/index.json` 의 원화 4MB 짜리가 그 칸에서 딸려 왔었다.
- `assets/manifest.json` 은 저장소 에셋 전부의 표라 통째로 읽지 않는다. 게임이 읽는 시루 항목(`kind: 'siru'` 의 `source_2d`)만 고른다.
- 넓은 틀은 이름 낱말로 가른다. 마지막 칸이 확장자뿐인 틀(`cards/*.png` · `illust/*.png` · `monstera/*.glb`)이 그렇다. 그 파일의 이름이나 와일드카드 몫이 코드 · data 에 보이면 넣는다. 하나도 안 보이면 다 넣는다.
  - 뺀 것은 79개 · 131.2MB 다. 카드 후보 `_a` · `_b` 56개, 사건 그림 옛 판(`_r2` · `a2` · `meshy1` …) 16개, 몬스테라 `_v1` · `_v2` · `leaf_sheath` 7개다. 목록은 `.md` 의 «뺀 것» 칸에 있다.

### 켜서 맞대기 (`game_files_net.mjs`)

| 판 | 세우는 법 | 저장소 판 | 꾸러미 판 |
|---|---|---|---|
| play | `play/index.html` | 3개 · 0.2MB | 404 0 |
| new | localStorage 빈 채로 `game.html` | 172개 · 34.0MB · 방 banjiha | 404 0 |
| banjiha | `docs/handoff/saves/_leaf_fullmoon.json`(Day 44) | 180개 · 34.9MB | 404 0 |
| oneroom | 반지하 세이브 → 게임 함수 `moveIntoOneroom`(이사 자금만 채움) → 저장 → 다시 켬 | 185개 · 35.5MB · 다시 켠 방 oneroom | 404 0 |
| tworoom | 반지하 세이브 → `story.ending.doneOnDay` 만 적고 `moveIntoOwnedHome` → 저장 → 다시 켬 | 192개 · 38.3MB · 다시 켠 방 tworoom | 404 0 |

- 처음 두 판(new · banjiha)을 켰을 때는 빨강이 다섯이었다. 마스코트 `char_mascot_sprout.glb` · 콩나물 `beansprout_s/m/l.glb` · 시루 그림 `container_siru_closed.png` 였다. 원인은 둘이었다: 부르기 괄호 안 템플릿을 안 읽었고, manifest 시루 항목을 안 읽었다. 고친 뒤 다섯 판이 다 초록이다. 맞대기가 빠진 길을 실제로 잡는다는 것을 이것으로 보았다.
- 판마다 방이 선 뒤 요청이 6초 멎을 때까지 기다렸다. 상점 · 옷 갈아입기 · 엔딩처럼 손으로 여는 화면은 켜지 않았다. 그 길은 읽는 길(코드 · data)이 잡는다. 옷 여섯 · 카드 · 초상 · 스킨이 다 목록에 들었다.

## 갈래별 크기 (HEAD cff199a2 · 12-16 00:40)

| 갈래 | 파일 | MB |
|---|---:|---:|
| assets/illust | 31 | 57.04 |
| assets/characters/3d | 145 | 55.05 |
| assets/monstera/skins | 100 | 32.96 |
| assets/pots | 9 | 25.89 |
| assets/v2/furniture | 42 | 15.41 |
| assets/characters/portraits | 53 | 14.27 |
| assets/v2/char | 9 | 10.78 |
| assets/v2/props | 9 | 8.55 |
| assets/illust/cards | 27 | 6.47 |
| assets/house/textures | 6 | 6.08 |
| assets/plants/pink_princess | 11 | 4.10 |
| assets/monstera | 15 | 4.08 |
| assets/plants/alocasia | 8 | 3.61 |
| src/game | 39 | 3.22 |
| assets/v2/textures | 28 | 2.48 |
| (맨 위) | 2 | 2.30 |
| assets/plants/scindapsus | 5 | 1.15 |
| assets/plants/calathea | 4 | 1.07 |
| vendor/three | 8 | 0.77 |
| assets/manifest.json | 1 | 0.75 |
| assets/ui/gameover | 1 | 0.74 |
| assets/pots/thumbs | 5 | 0.66 |
| assets/props | 1 | 0.57 |
| assets/v2/house | 3 | 0.57 |
| src/render3d | 18 | 0.57 |
| assets/v2/thumbs | 104 | 0.47 |
| assets/ui | 11 | 0.42 |
| assets/derived/char_clips | 8 | 0.29 |
| data | 9 | 0.25 |
| play | 2 | 0.16 |
| assets/textures | 1 | 0.14 |
| assets/ui/relief | 1 | 0.12 |
| assets/crops/thumbs | 8 | 0.11 |
| data/balance | 11 | 0.09 |
| assets/crops | 8 | 0.06 |
| src/engine | 5 | 0.05 |
| src/growth | 1 | 0.04 |
| assets/furniture | 4 | 0.02 |
| data/profiles | 1 | 0.01 |

## 알아 둘 것

- **넉넉히 든 것**:
  - 옛 캐릭터 `assets/characters/3d/lq` · `anim` 145개 55MB. v2 몸을 못 받을 때(`?v2=0` · 받기 실패) 물러나는 길과 감정 클립(`CHAR_ANIM`) 길이 코드에 살아 있어서 든다. 빼려면 Core 가 그 길을 끊고 다시 돌리면 된다.
  - 초상 53장 전부. `portrait_${…}` 이름을 함수가 짓기 때문이다.
  - 몬스테라 스킨 100개. `plant_grow.html` 표에 다 적혀 있다.
  - 화분 `_c1` · `_c2`. `shop.js` 표에 있고, 하나에 3.7~4.8MB 다(House 몫 다이어트 후보).
- **바깥 주소**: Pretendard css(jsdelivr) · Google Fonts(Jua · Noto Sans KR) · three.js CDN 예비. 친구 판도 이것은 인터넷에서 받는다.
- 소리 파일은 없다. `sfx.js` · `music.js` 는 소리를 그 자리에서 만든다.
- 크롬 프로필은 Temp 에 `byeot-pack-prof-*` 로 남기고 지우지 않았다(파일 삭제 금지). 첫 판 12개가 970MB 였다. 그 뒤 캐시 끄는 깃발을 넣어 한 판 89 → 45MB 로 줄였다.
- 이 문서와 함께 둔 `friend-pack-files-20261216.json` 은 위에서 확인한 판의 목록 사본이다(파일마다 들어온 까닭 · 뺀 것 · 바탕 폴더). 다음 판은 도구를 다시 돌려 새로 낸다.
