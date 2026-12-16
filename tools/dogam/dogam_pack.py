"""tools/dogam/dogam_pack.py — 도감 칸 그림 스물한 장을 256² 투명 webp 로 묶고 한 장 표를 만든다 ([빛식물] Asset · 2026-12-16 · Plan 도감 §7)

  python tools/dogam/dogam_pack.py <원판 폴더(dogam_shots.mjs)> <잎 폴더(leaf_cut.py)> <낼 폴더(새 이름)>
  원판은 tools/dogam/dogam_recipes.json 을 dogam_shots.mjs 로 찍은 것.
  radish 는 없다 — 게임에 무 작물이 없음(CROP_KINDS 는 콩나물 · 무순 · «무 씨앗»은 무순 씨앗 · 총괄 12-16).
    → <낼 폴더>/<열쇠>.webp(256² · 투명) · sheet.png(어두운 바탕 · 그림자 줄 · 무늬 카드 둘을 크기 견줌으로)
  열쇠의 ':' 는 '_'(윈도 파일 이름). 낸 것을 assets/illust/dogam/ 에 옮기는 것은 따로(총괄이 표를 본 뒤).
맞춤: 알파 경계(>8)로 자르고 긴 변을 FIT(244 = 256 의 95%)에 맞춰 가운데 — 무늬 카드가 칸을 92~100% 채운다(재서 정함).
webp: 손실 q90 · method 6 · 알파 무손실(PIL 기본).
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SIZE, FIT = 256, 244
# 열쇠 → (원판 종류, 이름) · shots = dogam_shots.mjs 원판 · leaf = leaf_cut.py · repo = 저장소 파일 그대로
SRC = {
    'bean_s': ('shots', 'bean_s'), 'bean_m': ('shots', 'bean_m'), 'bean_l': ('shots', 'bean_l'),
    'musun_s': ('shots', 'musun_s'), 'musun_m': ('shots', 'musun_m'), 'musun_l': ('shots', 'musun_l'),
    'bean_crisp_white': ('shots', 'bean_crisp_white'), 'bean_slightly_green': ('shots', 'bean_slightly_green'),
    'bean_green_bitter': ('shots', 'bean_green_bitter'),
    'musun_green_crisp': ('shots', 'musun_green_crisp'), 'musun_pale_green': ('shots', 'musun_pale_green'),
    'musun_leggy_bland': ('shots', 'musun_leggy_bland'),
    'leaf_axis': ('leaf', 'leaf_axis'), 'leaf_opening': ('leaf', 'leaf_opening'), 'leaf_young': ('leaf', 'leaf_young'),
    'leaf_mid': ('leaf', 'leaf_mid'), 'leaf_mature': ('leaf', 'leaf_mature'),
    'siru_5': ('shots', 'siru_5'), 'siru_8': ('shots', 'siru_8'),
    # mon_home = 도착 그루(state.ARRIVAL.growthDays 45 · 씨앗 92158 = 게임 첫 그루) — 방과 같은 조립기(plant_assemble)로 찍음
    'mon_home': ('shots', 'mon_home'),
}
ROWS = [
    ['bean_s', 'bean_m', 'bean_l', 'musun_s', 'musun_m', 'musun_l', 'siru_5', 'siru_8'],
    ['bean_crisp_white', 'bean_slightly_green', 'bean_green_bitter', 'musun_green_crisp', 'musun_pale_green', 'musun_leggy_bland', 'mon_home'],
    ['leaf_axis', 'leaf_opening', 'leaf_young', 'leaf_mid', 'leaf_mature', '@card_mon_plain', '@card_mon_green_yellow'],
]


def fit(im):
    im = im.convert('RGBA')
    bb = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    im = im.crop(bb)
    k = FIT / max(im.size)
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    out = Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0))
    out.alpha_composite(im, ((SIZE - im.width) // 2, (SIZE - im.height) // 2))
    return out


def main():
    if len(sys.argv) < 4: print(__doc__); sys.exit(2)
    shots, leaf, out = sys.argv[1:4]
    os.makedirs(out)                       # 새 폴더만
    made = {}
    for key, (kind, name) in SRC.items():
        p = {'shots': os.path.join(shots, name + '.png'), 'leaf': os.path.join(leaf, name + '.png'),
             'repo': os.path.join(ROOT, name)}[kind]
        im = fit(Image.open(p))
        dst = os.path.join(out, key + '.webp')
        with open(dst, 'xb') as fh: im.save(fh, 'WEBP', quality=90, method=6)
        made[key] = Image.open(dst).convert('RGBA')
        print(f'{key:22s} {os.path.getsize(dst)/1024:5.1f}KB ← {kind}:{name}')
    # 한 장 표 — 칸 120px · 색 줄 위 · 그림자 줄(CSS brightness(0) 꼴 · 검정 0.85) 아래
    T, PAD, LAB = 120, 10, 16
    bg = (43, 46, 52)
    f = ImageFont.truetype('C:/Windows/Fonts/malgun.ttf', 11)
    W = max(len(r) for r in ROWS) * (T + PAD) + PAD
    H = len(ROWS) * (2 * T + LAB + 3 * PAD) + PAD
    sh = Image.new('RGB', (W, H), bg); d = ImageDraw.Draw(sh)
    y = PAD
    for row in ROWS:
        for i, key in enumerate(row):
            x = PAD + i * (T + PAD)
            if key.startswith('@'):
                im = Image.open(os.path.join(ROOT, 'assets', 'illust', 'cards', key[1:] + '.webp')).convert('RGBA').resize((SIZE, SIZE), Image.LANCZOS)
                lab = key[1:] + ' (견줌)'
            else:
                im = made[key]; lab = key
            t = im.resize((T, T), Image.LANCZOS)
            tile = Image.new('RGBA', (T, T), bg + (255,)); tile.alpha_composite(t); sh.paste(tile.convert('RGB'), (x, y))
            a = t.getchannel('A').point(lambda v: int(v * 0.85))
            blk = Image.new('RGBA', (T, T), (0, 0, 0, 0)); blk.putalpha(a)
            tile2 = Image.new('RGBA', (T, T), bg + (255,)); tile2.alpha_composite(blk); sh.paste(tile2.convert('RGB'), (x, y + T + PAD))
            d.text((x, y + 2 * T + PAD + 2), lab, fill=(215, 215, 215), font=f)
        y += 2 * T + LAB + 3 * PAD
    with open(os.path.join(out, 'sheet.png'), 'xb') as fh: sh.save(fh, 'PNG')
    print('★ 표:', os.path.join(out, 'sheet.png'))


if __name__ == '__main__':
    main()
