"""tools/icon/app_icon.py — 앱 아이콘 «볕 드는 몬이» 크기별 · maskable · site.webmanifest ([빛식물] Asset · 2026-12-16 · 총괄 D 안)

  python tools/icon/app_icon.py <낼 폴더(새 이름)>
    → icon-512.png · icon-192.png · apple-touch-icon.png(180) · icon-48.png · favicon-32.png · favicon-16.png
      maskable-512.png · maskable-192.png · site.webmanifest · _sheet.png(견줌 · assets 에는 안 옮김)
  새 생성 0 — 재료는 assets/characters/portraits/portrait_moni_neutral.webp 하나. 볕줄기 · 바탕은 그라디언트(코드).

꼴
  · 바탕 #14101c(게임 색) — 가운데가 살짝 밝은 둥근 빛.
  · 볕줄기: 왼쪽 위에서 몬이 쪽으로 드는 따뜻한 노랑. «스크린» 섞기라 어두운 바탕 위에서도 갈색으로 죽지 않는다(12-16 1판은 알파 덮기라 갈색).
  · 몬이에도 같은 볕을 스크린으로 얹어 왼쪽 볼 · 잎이 환해진다.
  · 보통 판(512 · 192 · 180 · 48): 몬이 폭이 칸의 88%.
  · 16 · 32: 얼굴(머리 · 손)만 크게 자른 판 — 작은 칸에서 잎이 뭉개져서.
  · maskable: 몬이의 모든 화소가 가운데 원(지름 66%) 안에 들게 줄인 판(안드로이드 적응형이 가장자리를 둥글게 자른다).
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'assets', 'characters', 'portraits', 'portrait_moni_neutral.webp')
BG = np.array([0x14, 0x10, 0x1c], float) / 255
GLOW = np.array([0x2e, 0x24, 0x3c], float) / 255
SUN = np.array([1.0, 0.89, 0.46])            # 볕 빛깔(따뜻한 노랑)
S = 1024                                      # 그리는 판 — 512 · 작은 판은 여기서 줄인다
SAFE = 0.66


def moni():
    im = Image.open(SRC).convert('RGBA')
    return im.crop(im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())


def screen(base, col, m):
    """base(H,W,3) 위에 col 빛을 세기 m(H,W) 로 스크린 섞기 — 밝게만 하고 어둡게는 안 한다"""
    return 1 - (1 - base) * (1 - col[None, None, :] * m[..., None])


def beam_mask(n, x0, x1, tilt):
    """왼쪽 위에서 오른쪽 아래로 드는 볕줄기 세기(0..1) — 위가 세고 아래로 옅어진다"""
    L = Image.new('L', (n, n), 0)
    ImageDraw.Draw(L).polygon([(x0 * n, -0.05 * n), (x1 * n, -0.05 * n),
                               ((x1 + tilt) * n, 1.05 * n), ((x0 + tilt) * n, 1.05 * n)], fill=255)
    m = np.asarray(L.filter(ImageFilter.GaussianBlur(n * 0.06)), float) / 255
    fall = np.linspace(1.0, 0.62, n)[:, None]
    return m * fall


def background(n):
    y, x = np.mgrid[0:n, 0:n]
    d = np.sqrt((x - n / 2) ** 2 + (y - n / 2) ** 2) / (n * 0.6)
    k = np.clip(1 - d, 0, 1) ** 1.5
    return BG[None, None, :] * (1 - k[..., None]) + GLOW[None, None, :] * k[..., None]


def compose(sprite, n, cx, cy, beam=(0.0, 0.30, 0.40), beam_k=1.0, cheek_k=0.58):
    """sprite(RGBA) 를 (cx, cy) 가운데에 놓고 볕을 얹는다. sprite 는 이미 그 크기."""
    base = background(n)
    m = beam_mask(n, *beam)
    rgb = screen(base, SUN, m * beam_k)
    lay = np.zeros((n, n, 4))
    ox, oy = round(cx - sprite.width / 2), round(cy - sprite.height / 2)
    sp = np.asarray(sprite, float) / 255
    x0, y0 = max(0, ox), max(0, oy); x1, y1 = min(n, ox + sprite.width), min(n, oy + sprite.height)
    lay[y0:y1, x0:x1] = sp[y0 - oy:y1 - oy, x0 - ox:x1 - ox]
    a = lay[..., 3:4]
    lit = screen(lay[..., :3], SUN, m * cheek_k)            # 몬이에 닿은 볕 — 왼쪽 볼 · 잎
    out = rgb * (1 - a) + lit * a
    return Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGB')


def scaled(sp, k):
    return sp.resize((max(1, round(sp.width * k)), max(1, round(sp.height * k))), Image.LANCZOS)


def max_radius(sp):
    a = np.asarray(sp.getchannel('A')) > 8
    ys, xs = np.nonzero(a)
    return float(np.sqrt((xs - sp.width / 2) ** 2 + (ys - sp.height / 2) ** 2).max())


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else None
    if not out: print(__doc__); sys.exit(2)
    os.makedirs(out)                                   # 새 폴더만
    sp = moni()
    # 보통 판 — 폭 88%
    big = compose(scaled(sp, 0.88 * S / sp.width), S, S / 2, S * 0.53)
    # maskable — 모든 화소가 지름 66% 원 안(가장 먼 화소까지 반지름 ≤ 0.33)
    k = (SAFE / 2 * S) / max_radius(sp)
    mask = compose(scaled(sp, k), S, S / 2, S / 2)
    # 얼굴 판(16 · 32) — 머리 · 손 · 화분 윗단까지 정사각(원본 자른 꼴 기준 비율)
    fw = sp.width * 0.48; fx = sp.width / 2 - fw / 2; fy = -sp.height * 0.03
    face = sp.crop((round(fx), round(fy), round(fx + fw), round(fy + fw)))
    face_img = compose(scaled(face, 0.96 * S / face.width), S, S / 2, S * 0.52, beam=(-0.04, 0.26, 0.40), beam_k=1.0, cheek_k=0.55)

    def save(img, name, n):
        p = os.path.join(out, name)
        with open(p, 'xb') as fh: img.resize((n, n), Image.LANCZOS).save(fh, 'PNG', optimize=True)
        return p
    made = [save(big, 'icon-512.png', 512), save(big, 'icon-192.png', 192), save(big, 'apple-touch-icon.png', 180),
            save(big, 'icon-48.png', 48), save(face_img, 'favicon-32.png', 32), save(face_img, 'favicon-16.png', 16),
            save(mask, 'maskable-512.png', 512), save(mask, 'maskable-192.png', 192)]
    # 매니페스트 — 경로는 이 파일 자리(assets/icon/) 기준 상대. Pages(/lux-plant-sim/) · 친구 꾸러미(/) 둘 다 맞는다.
    man = {
        'name': '볕', 'short_name': '볕',
        'start_url': '../../game.html', 'scope': '../../',
        'display': 'standalone', 'orientation': 'portrait',
        'background_color': '#14101c', 'theme_color': '#14101c',
        'icons': [
            {'src': 'icon-192.png', 'sizes': '192x192', 'type': 'image/png', 'purpose': 'any'},
            {'src': 'icon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any'},
            {'src': 'maskable-192.png', 'sizes': '192x192', 'type': 'image/png', 'purpose': 'maskable'},
            {'src': 'maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'},
        ],
    }
    with open(os.path.join(out, 'site.webmanifest'), 'x', encoding='utf-8', newline='\n') as fh:
        json.dump(man, fh, ensure_ascii=False, indent=2); fh.write('\n')
    # 견줌 표(assets 에는 안 옮김): 512 · 192 · 48 · 32 · 16(1배 · 4배) · maskable 둥근 자르기 · 안전 원
    bgc = (36, 36, 40); f = ImageFont.truetype('C:/Windows/Fonts/malgun.ttf', 13)
    sh = Image.new('RGB', (1500, 330), bgc); d = ImageDraw.Draw(sh)
    x = 12
    def put(img, label, w=None):
        nonlocal x
        sh.paste(img, (x, 30)); d.text((x, 8), label, fill=(225, 225, 225), font=f); x += (w or img.width) + 14
    put(big.resize((256, 256), Image.LANCZOS), '512(½)')
    put(big.resize((192, 192), Image.LANCZOS), '192')
    put(big.resize((48, 48), Image.LANCZOS), '48')
    s32 = face_img.resize((32, 32), Image.LANCZOS); s16 = face_img.resize((16, 16), Image.LANCZOS)
    put(s32, '32'); put(s16, '16')
    put(s32.resize((128, 128), Image.NEAREST), '32 ×4'); put(s16.resize((64, 64), Image.NEAREST), '16 ×4')
    m2 = mask.resize((256, 256), Image.LANCZOS); circ = Image.new('L', (256, 256), 0)
    z = m2.crop((43, 43, 213, 213)).resize((256, 256), Image.LANCZOS)
    ImageDraw.Draw(circ).ellipse((0, 0, 255, 255), fill=255)
    t = Image.new('RGB', (256, 256), bgc); t.paste(z, (0, 0), circ); put(t, 'maskable 적응형 원')
    g = m2.copy(); ImageDraw.Draw(g).ellipse((128 - 84, 128 - 84, 128 + 84, 128 + 84), outline=(255, 80, 80), width=2); put(g, 'maskable 안전 66%')
    with open(os.path.join(out, '_sheet.png'), 'xb') as fh: sh.crop((0, 0, x, 300)).save(fh, 'PNG')
    for p in made: print(os.path.basename(p), os.path.getsize(p), 'B')
    print('★', out)


if __name__ == '__main__':
    main()
