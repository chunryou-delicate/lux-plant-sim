"""tools/artrev/art_review_board.py — 그림 열 개 판 ([빛식물] Asset · 2026-12-17 · 총괄 «사람 눈 한 번» · master-video-reflect §3-3)

 줄마다 «게임 안 크기(390 화면 1배)» · «크게 본 것» 나란히. 새 생성 0 · 이미 있는 사진 · 파일만.
python tools/artrev/art_review_board.py <낼 폴더(새 이름)>
사진은 저장소 밖 폴더(byeot-critic10 · byeot-core-keep)에서 읽는다 — 그 폴더가 없는 컴퓨터에선 안 돈다.
결과: docs/handoff/img/art-review-20261218/ (01~10.jpg · board.jpg)
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont

R = 'C:/Users/pc/Desktop/빛식물/lux-plant-sim/'
A = 'C:/Users/pc/byeot-critic10/shots/A/'
C8 = 'C:/Users/pc/byeot-core-keep/runs/b10all217/shots/probe_critic8_g/'
ART = 'C:/Users/pc/byeot-core-keep/runs/b10/shots_art_post/'
FT = R + 'docs/handoff/img/friend-test-20261216/'
F = lambda n, b=False: ImageFont.truetype('C:/Windows/Fonts/malgunbd.ttf' if b else 'C:/Windows/Fonts/malgun.ttf', n)

# 그림 하나: (파일, 자를 칸(원본 화소) 또는 None, 배율 또는 'fit', 밑글)
#   390 화면 사진은 780×1688(2배) — 배율 0.5 = 폰에서 보이는 1배 크기
ROWS = [
  dict(n=1, title='주인공 — 서 있기 · 앉기', where='방 화면 내내(반지하 · 원룸 · 투룸) · 걷기 · 물주기 · 앉기 · 자기',
       flaw='방 시점에선 키 약 70~100px · 위 뒤에서 내려다봐 거의 머리카락 덩이(뒤통수)로 보인다 — 얼굴은 대화창 초상이 맡음',
       game=[(A+'mon3.png', (450, 760, 580, 1010), 0.5, '서 있기 · Day 11'), (A+'sit1.png', (510, 890, 660, 1070), 0.5, '앉기 · Day 10')],
       big=[(FT+'hair_a1d_states8_before_after.jpg', (1, 788, 229, 993), 'fit', '걷기 앞(r9)'),
            (FT+'hair_a1d_states8_before_after.jpg', (1175, 788, 1364, 993), 'fit', '걷기 몸(r9)'),
            (FT+'hair_a1d_states8_before_after.jpg', (1175, 3311, 1364, 3509), 'fit', '앉기 몸(r9)')]),
  dict(n=2, title='몬이 — 방의 3D 몬이 · 대화창 초상', where='방 바닥(3D) · 대화창 왼쪽 위(초상) · 튜토리얼 말 대부분',
       flaw='3D 몬이는 잎을 팔처럼 앞으로 펼치고 초상은 잎이 화분 옆에 있다 — 꼴이 조금 다르다(눈으로 본 것)',
       game=[(A+'mon3.png', (340, 870, 450, 1000), 0.5, '방 3D · Day 11'), (A+'d12a.png', (40, 1020, 340, 1260), 0.5, '대화창 초상 · Day 12')],
       big=[(FT+'moni_a1b_check.jpg', (490, 0, 970, 480), 'fit', '3D 가까이(게임 방향)'),
            (R+'assets/characters/portraits/portrait_moni_neutral.webp', None, 'fit', '초상 neutral')]),
  dict(n=3, title='몬스테라 — 도착 그루 · 확대창 · 큰 그루', where='방 창가(작게) · [식물] 확대창(크게) · 투룸 받침대(다 자람)',
       flaw='화분 색이 곳마다 다르게 보인다: 확대창 크림 · 방 베이지 · 도감 칸 mon_home 테라코타(도감 렌더가 선형 출력이라 짙음 — Asset 이 고칠 수 있음)',
       game=[(A+'d16z.png', (470, 745, 570, 845), 0.5, '방 창가 · Day 16'), (A+'det1.png', (120, 560, 660, 1290), 0.5, '확대창 · Day 13'),
             (C8+'390_c8g_tworoom_placed.png', (230, 780, 450, 1040), 0.5, '투룸 · Day 445')],
       big=[(A+'det1.png', (240, 640, 560, 1160), 'fit', '확대창 2배'), (C8+'390_c8g_tworoom_placed.png', (230, 780, 450, 1040), 'fit', '투룸 다 자람 2배'),
            (R+'assets/illust/dogam/mon_home.webp', None, 'fit', '도감 칸 mon_home')]),
  dict(n=4, title='콩나물 시루', where='방 바닥 · 가장 자주 손대는 것(심기 · 물 · 거두기)',
       flaw='게임 안에서 시루가 아주 작고 자람 표지(2/5 같은 것)에 많이 가린다 — 시루 자체는 거의 안 보임',
       game=[(A+'tray7.png', (300, 970, 620, 1210), 0.5, '시루 다섯 · Day 17')],
       big=[(R+'assets/crops/thumbs/container_siru_open.png', None, 'fit', '시루 섬네일'), (R+'assets/illust/dogam/bean_l.webp', None, 'fit', '도감 칸 bean_l')]),
  dict(n=5, title='무순 재배판', where='방 바닥 · 무 씨앗 심기 뒤',
       flaw='시루와 같이 작고 표지에 가린다 · 판 색이 마루와 비슷해 묻힌다(보임)',
       game=[(A+'tray7.png', (480, 820, 690, 960), 0.5, '재배판 · Day 17')],
       big=[(R+'assets/crops/thumbs/container_tray_s.png', None, 'fit', '재배판 섬네일'), (R+'assets/illust/dogam/musun_l.webp', None, 'fit', '도감 칸 musun_l')]),
  dict(n=6, title='반지하 방 전체', where='게임 첫 장 — 1~수십 일 내내 보는 화면',
       flaw='알려진 그림 흠 없음 · 새벽 · 밤엔 어둡다(밝기 손잡이 있음)',
       game=[(A+'d16z.png', None, 0.32, '폰 화면 전체(×0.64 줄임) · Day 16')],
       big=[(A+'d16z.png', (0, 560, 780, 1300), 'fit', '방 부분 2배')]),
  dict(n=7, title='원룸 방 전체', where='둘째 장(이사 뒤)',
       flaw='알려진 그림 흠 없음 · 시루 · 판 자람 표지가 여러 개 떠서 방을 덮는다(사진: 12-16 b10all217 critic8_g)',
       game=[(C8+'390_c8g_oneroom_placed.png', None, 0.32, '폰 화면 전체(×0.64 줄임) · Day 97')],
       big=[(C8+'390_c8g_oneroom_placed.png', (0, 460, 780, 1260), 'fit', '방 부분 2배')]),
  dict(n=8, title='초상 — 대화창 주인공 얼굴', where='대화 때마다(하루 여러 번) · 표정 19가지',
       flaw='알려진 흠 없음 · 대화창에선 가슴 위까지만 보인다',
       game=[(A+'mon3.png', (50, 950, 360, 1370), 0.5, '대화창 · Day 11')],
       big=[(R+'assets/characters/portraits/portrait_jachwi_neutral.webp', None, 'fit', 'neutral'),
            (R+'assets/characters/portraits/portrait_jachwi_happy.webp', None, 'fit', 'happy'),
            (R+'assets/characters/portraits/portrait_jachwi_worry.webp', None, 'fit', 'worry')]),
  dict(n=9, title='사건 그림 — 몬스테라가 온 날', where='Day 11 · 모든 판이 한 번 본다(첫 큰 사건)',
       flaw='그림 속 그루는 줄기 하나에 크게 갈라진 잎 한 장 — 게임의 도착 그루(유효 45일)는 작은 민잎 하나라 잎 꼴이 다르다',
       game=[(ART+'390_monstera_arrive_line3.png', (60, 690, 730, 1350), 0.5, '대화 중 · Day 11')],
       big=[(R+'assets/illust/ev_monstera_arrive_v2.png', None, 'fit', 'ev_monstera_arrive_v2')]),
  dict(n=10, title='앱 아이콘 — 볕 드는 몬이', where='브라우저 탭(16 · 32) · 홈 화면 · apk(48 · 192 · 512)',
       flaw='16px 은 얼굴만 보인다 · 매니페스트는 뜻한 대로 첫 쪽(play/)에만 둔다 — game.html 엔 아이콘 줄만(7b811a49)',
       game=[(R+'assets/icon/favicon-16.png', None, 1, '탭 16'), (R+'assets/icon/favicon-32.png', None, 1, '탭 32'),
             (R+'assets/icon/icon-48.png', None, 1, '홈 48'), (R+'assets/icon/icon-192.png', None, 0.5, '홈 96(192 의 ½)')],
       big=[(R+'assets/icon/icon-512.png', None, 'fit', '512'), (R+'assets/icon/maskable-512.png', None, 'fit', 'maskable 512')]),
]

W, BIGH, PAD = 1700, 300, 16
BG, CARD, INK, SUB = (24, 22, 30), (36, 34, 44), (236, 234, 240), (170, 166, 184)


def load(p, box):
    im = Image.open(p).convert('RGBA')
    return im.crop(box) if box else im


def tile(im, cap, bgc=CARD):
    cw = round(ImageDraw.Draw(Image.new('RGB', (1, 1))).textlength(cap, font=F(13))) + 6
    t = Image.new('RGB', (max(im.width, cw), im.height + 22), bgc)
    t.paste(im, (0, 0), im if im.mode == 'RGBA' else None)
    ImageDraw.Draw(t).text((2, im.height + 3), cap, fill=SUB, font=F(13))
    return t


def row_img(r):
    games = []
    for p, box, k, cap in r['game']:
        im = load(p, box)
        im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
        bgc = Image.new('RGBA', im.size, (20, 16, 28, 255)); bgc.alpha_composite(im)
        games.append(tile(bgc, cap))
    bigs = []
    for p, box, k, cap in r['big']:
        im = load(p, box)
        kk = BIGH / im.height
        im = im.resize((round(im.width * kk), BIGH), Image.LANCZOS)
        bgc = Image.new('RGBA', im.size, (52, 50, 62, 255)); bgc.alpha_composite(im)
        bigs.append(tile(bgc, cap))
    gh = max(g.height for g in games); bh = max(b.height for b in bigs)
    body_h = max(gh, bh)
    H = 96 + body_h + PAD
    out = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(out)
    d.rounded_rectangle((8, 8, W - 8, H - 4), 14, fill=(30, 28, 38))
    d.text((24, 10), str(r['n']), fill=(255, 214, 110), font=F(56, True))
    d.text((110, 16), r['title'], fill=INK, font=F(26, True))
    d.text((110, 52), '보임: ' + r['where'], fill=SUB, font=F(16))
    d.text((110, 72), '흠: ' + r['flaw'], fill=(255, 170, 150) if '없음' not in r['flaw'][:12] else SUB, font=F(16))
    x = 110; y = 100
    d.text((x, y - 2), '게임 안 크기(390 화면 1배)', fill=(150, 200, 160), font=F(13))
    x0 = x
    for g in games:
        out.paste(g, (x, y + 16)); x += g.width + 12
    x = max(x + 30, 110 + 470)
    d.line((x - 16, y, x - 16, y + body_h), fill=(70, 66, 84), width=2)
    d.text((x, y - 2), '크게 본 것', fill=(150, 200, 160), font=F(13))
    for b in bigs:
        if x + b.width > W - 16: break
        out.paste(b, (x, y + 16)); x += b.width + 12
    return out.crop((0, 0, W, y + 16 + body_h + PAD))


def main():
    out = sys.argv[1]; os.makedirs(out)
    imgs = []
    for r in ROWS:
        im = row_img(r); imgs.append(im)
        with open(os.path.join(out, f"{r['n']:02d}.jpg"), 'xb') as fh: im.save(fh, 'JPEG', quality=88)
    H = sum(i.height for i in imgs) + 80
    board = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(board)
    d.text((24, 18), '볕 — 가장 많이 보이는 그림 열 개 · 박사님 «됐다 / 고쳐»', fill=INK, font=F(30, True))
    y = 80
    for im in imgs: board.paste(im, (0, y)); y += im.height
    with open(os.path.join(out, 'board.jpg'), 'xb') as fh: board.save(fh, 'JPEG', quality=85)
    print('ok', board.size)


if __name__ == '__main__':
    main()
