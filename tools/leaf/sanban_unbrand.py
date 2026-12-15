"""tools/leaf/sanban_unbrand.py — 사건 그림 ev_first_varie_sanban 의 «남의 것 닮은 자리»를 손으로 지운다 ([빛식물] Asset · 2026-12-16 · 총괄)

공개 주소로 돌리는 판이라 바꾼다(House 가 찾음):
  ① 노트북 화면 — 검색 사이트 첫 화면 꼴(파란 «G» · 검색창) → 글자 없는 은은한 빛
  ② 벽 포스터 «BLUE THAN» 글씨 → 글자 없이(포스터 그림은 그대로)
  ③ 오른쪽 노란 포스터 «BES…» · 아래 작은 글씨 · 위 흐린 글씨 → 글자 없이
  ④ 캔의 «GS» 꼴 둥근 표 → 무늬 없는 캔
  ⑤ 맨 아래 선반 초록 상자의 글자 꼴 획 → 글자 없이(31장 훑기에서 더 찾음)
칠하는 법: 그 자리를 둘레 값에서 매끄럽게 메운다(라플라스 방정식 · 희소 행렬로 풂) + 둘레 잔결만큼 옅은 결.
새 생성 없음. 주인공 · 무늬 잎 · 빛 자리는 마스크 밖이라 픽셀이 그대로다(아래 자가 확인).
원본: assets/illust/ev_first_varie_sanban.png (그대로 둔다) → 고친 PNG 와 JPEG(q88 · 4:4:4 아님 — e10c2d23 img_slim.py jpg 와 같은 설정)를 낸다.

  python tools/leaf/sanban_unbrand.py <나갈 폴더>      → <폴더>/ev_first_varie_sanban.png · .jpg · _mask.png (새 이름으로만)
"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.sparse import lil_matrix
from scipy.sparse.linalg import splu

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'assets', 'illust', 'ev_first_varie_sanban.png')
GRAIN = float(os.environ.get('GRAIN', '0'))   # 메운 자리 옅은 결의 세기(둘레 잔결 × GRAIN)


def harmonic_fill(a, mask, bg_like=None):
    """mask 안 픽셀을 둘레 값으로 메운다(라플라스 = 0). 그림 밖 이웃은 없는 셈(노이만).
       bg_like(L) 를 주면 둘레 가운데 바탕 같지 않은 픽셀(테두리 선 · 남은 글씨 · 옆 띠)을 바탕 중앙값으로 바꿔 놓고 푼다 — 번짐 막기."""
    H, W, _ = a.shape
    src = a                                   # 결과는 원본에서 — 바꿔 놓은 둘레는 풀 때만 쓴다
    if bg_like is not None:
        ring = dilate(mask, 1) & ~mask
        L = a.mean(-1); ok = ring & bg_like(L)
        med = np.median(a[ok], 0)
        a = a.copy(); a[ring & ~ok] = med
    ys, xs = np.nonzero(mask)
    idx = -np.ones((H, W), int); idx[ys, xs] = np.arange(len(ys))
    n = len(ys); A = lil_matrix((n, n)); b = np.zeros((n, 3))
    for i, (y, x) in enumerate(zip(ys, xs)):
        k = 0
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            yy, xx = y + dy, x + dx
            if not (0 <= yy < H and 0 <= xx < W): continue
            k += 1
            if mask[yy, xx]: A[i, idx[yy, xx]] = -1
            else: b[i] += a[yy, xx]
        A[i, i] = k
    lu = splu(A.tocsc())
    out = src.copy()
    for c in range(3): out[ys, xs, c] = lu.solve(b[:, c])
    return out


def grain_like(a, mask, ring_px=4, k=0.7, seed=7):
    """둘레 ring 의 잔결(3×3 평균을 뺀 것) 표준편차만큼 옅은 결 — 메운 자리가 너무 반질하지 않게"""
    m = Image.fromarray((mask * 255).astype(np.uint8))
    ring = np.asarray(m.filter(ImageFilter.MaxFilter(2 * ring_px + 1))) > 0
    ring &= ~mask
    img = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    blur = np.asarray(img.filter(ImageFilter.BoxBlur(1))).astype(float)
    r = (a - blur)[ring]
    sd = (1.4826 * np.median(np.abs(r - np.median(r, 0)), 0)) if ring.any() else np.zeros(3)   # 중앙 절대 편차 — 테두리 선에 안 끌려간다
    rng = np.random.default_rng(seed)
    g = rng.normal(0, 1, a.shape[:2])
    g = np.asarray(Image.fromarray(((g * 30) + 128).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))).astype(float) - 128
    g = g / (g[mask].std() + 1e-6)
    out = a.copy()
    out[mask] += g[mask][:, None] * sd[None, :] * k
    return out


def poly_mask(shape, pts):
    m = Image.new('L', (shape[1], shape[0]), 0); ImageDraw.Draw(m).polygon(pts, fill=255)
    return np.asarray(m) > 0


def dilate(mask, r=1):
    return np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * r + 1))) > 0


# 둘레에서 «바탕»으로 칠 픽셀(밝기) — 이름별
BG_LIKE = {
    'poster_blue': lambda L: (L > 60) & (L < 90),           # 짙은 회색 바탕(70~78) — 테두리 선 · 글씨 뺌
    'poster_yellow_text': lambda L: L > 182,                 # 크림(188~197) — 초록 띠 · 글씨 · 테두리 뺌
    'poster_yellow_top': lambda L: (L > 140) & (L < 166),    # 옅은 파랑(150~160) — 흐린 글씨 · 테두리 뺌
    'box_bottom': lambda L: L > 88,                          # 옅은 초록 상자 면(90~110) — 윗선 · 갈색 띠 · 획 · 그늘(25~85) 뺌
    'can': lambda L: L > 85,                                 # 주황 캔(그늘 띠 91~101 포함) — 테두리(26~45) · 표 획(55~79) 뺌
}


def build_masks(a):
    H, W, _ = a.shape
    L = a.mean(-1)
    yy, xx = np.mgrid[0:H, 0:W]
    M = {}
    # ② 파란 포스터 글씨 — 윗변(어두운 줄 y=244−0.41(x−472)) 아래 사선 띠 안의 밝은 획(바탕 70~78 · 글씨 100~140)
    yb = 244 - 0.41 * (xx - 472)          # 윗테두리 선(두께 ~2px) — 글씨 윗머리는 선 아래 5~7px · 아랫발은 선 아래 ~22px
    M['poster_blue'] = (xx >= 474) & (xx <= 525) & (yy > yb + 2.5) & (yy < yb + 23) & (yy <= 264)   # 오른 테두리 x≈527 · 아래 그림 y≥265 앞에서 멈춤
    # ③ 노란 포스터 — 크림 띠의 어두운 획(바탕 188~197 · 글씨 114~150) + 위 파란 띠 흐린 글씨(사각 통째)
    yb = 308 + 0.57 * (xx - 996)              # 아랫변
    cream = (xx >= 998) & (yy >= 285) & (yy < yb - 2)
    M['poster_yellow_text'] = cream                                                      # 크림 띠 통째(글씨 · 작은 글씨)
    M['poster_yellow_top'] = (xx >= 1001) & (yy >= 195 + 0.5 * (xx - 998) + 4) & (yy <= 232)   # 윗변 y=195+0.5(x−998) 아래 · 레몬 윗선 y≈234 앞에서 멈춤
    # ④ 캔 둥근 표(오른쪽 획까지 · 캔 그늘 띠 x=922 · 테두리 x=923 앞에서 멈춤)
    M['can'] = ((xx - 910) / 11.5) ** 2 + ((yy - 437.5) / 9.6) ** 2 <= 1
    # ⑤ 맨 아래 선반 초록 상자 — 뜻 없는 글자 꼴 획(31장 훑기에서 찾음) · 윗선 y=991−0.5(x−572) 와 갈색 띠 y=1015−0.375(x−572) 사이
    yl = 991 - 0.5 * (xx - 572); ys = 1015 - 0.375 * (xx - 572)
    M['box_bottom'] = (xx >= 569) & (xx <= 594) & (yy > yl + 2) & (yy < ys - 1.5)
    return M


# ① 노트북 화면 — 둘레에서 메우면 어두운 테두리가 번진다 → 화면 색으로 직접 칠한다(윗띠 옅은 파랑 → 흰 몸 · 가운데 조금 더 밝게)
SCREEN = [(957, 387.5), (1023, 413.5), (1023, 487.5), (1010, 484.5), (990, 475.5), (970, 466.5), (950, 457.5),
          (943, 456), (944.5, 445), (950.5, 420), (956.5, 395)]          # 밝기로 잰 안쪽 경계(윗변 y=398+0.4(x−988))에서 1.5px 안


def paint_screen(a):
    H, W, _ = a.shape
    yy, xx = np.mgrid[0:H, 0:W].astype(float)
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(SCREEN, fill=255)
    alpha = np.asarray(m.filter(ImageFilter.GaussianBlur(0.7))).astype(float) / 255
    hard = np.asarray(m) > 0
    top_col = np.array([200, 228, 238.]); body = np.array([247, 245, 238.])
    t = np.clip((yy - (398 + 0.4 * (xx - 988))) / 30.0, 0, 1); t = t * t * (3 - 2 * t)
    col = top_col[None, None] * (1 - t[..., None]) + body[None, None] * t[..., None]
    cx, cy = 990, 445                                    # 가운데 은은한 빛
    glow = np.exp(-(((xx - cx) / 38) ** 2 + ((yy - cy) / 26) ** 2))
    col = col + glow[..., None] * np.array([6, 6, 4.])
    out = a * (1 - alpha[..., None]) + col * alpha[..., None]
    return out, alpha > 0.001


def main():
    try: sys.stdout.reconfigure(encoding='utf-8')
    except Exception: pass
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, '_out', 'sanban_unbrand')
    os.makedirs(out_dir, exist_ok=True)
    src = Image.open(SRC).convert('RGB'); a = np.asarray(src).astype(float)
    M = build_masks(a)
    out, scr = paint_screen(a); allm = scr.copy()
    out = grain_like(out, scr & ~dilate(~scr, 1), k=GRAIN * 0.5) if GRAIN else out
    print(f'{"laptop":20s} 픽셀 {int(scr.sum()):5d}')
    for k, m in M.items():
        out = harmonic_fill(out, m, BG_LIKE.get(k))
        if GRAIN: out = grain_like(out, m, k=GRAIN)
        allm |= m
        print(f'{k:20s} 픽셀 {int(m.sum()):5d}')
    res = np.clip(np.rint(out), 0, 255).astype(np.uint8)
    # 자가 확인: 마스크 밖은 한 픽셀도 안 바뀌었다
    same = (res == np.asarray(src))[~allm].all()
    print('마스크 밖 그대로', bool(same), '· 바뀐 픽셀', int(allm.sum()), f'({allm.mean()*100:.2f}%)')
    if not same: sys.exit(3)
    im = Image.fromarray(res)
    with open(os.path.join(out_dir, 'ev_first_varie_sanban.png'), 'xb') as f: im.save(f, 'PNG', optimize=True)
    with open(os.path.join(out_dir, 'ev_first_varie_sanban.jpg'), 'xb') as f: im.save(f, 'JPEG', quality=88, progressive=True, optimize=True)
    with open(os.path.join(out_dir, 'ev_first_varie_sanban_mask.png'), 'xb') as f: Image.fromarray((allm * 255).astype(np.uint8)).save(f, 'PNG')
    print('★ 나감:', out_dir)


if __name__ == '__main__':
    main()
