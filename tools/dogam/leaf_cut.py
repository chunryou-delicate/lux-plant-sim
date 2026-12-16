"""tools/dogam/leaf_cut.py — 잎 단계 원화(ev_leaf_stage_*.png · 1024² RGB)의 바탕을 떼어 투명 PNG 로 ([빛식물] Asset · 2026-12-16 · Plan 도감 §7 ⑥)

  python tools/dogam/leaf_cut.py <낼 폴더(새 이름)>
    → <폴더>/leaf_<axis|opening|young|mid|mature>.png (1024² RGBA) · sheet.png(어두운 바탕 · 그림자 줄)
  새 생성 0 · 원본은 안 바꾼다. 쓰는 것: opencv GrabCut(pip opencv-python-headless).

어떻게(512 로 줄여 가른 뒤 알파만 1024 로 키워 원본 색에 얹는다):
  ① 씨앗: 진한 초록(색상 25~95 · 채도>90) 또는 먹선(명도<70) 가운데 또렷한 곳(라플라시안 윗 40%) → «잎일 듯»
     테두리 10px 띠(밑변은 씨앗 자리 빼고)는 «바탕 확정». 흐린 창가 녹색은 덜 또렷해서 씨앗에서 빠진다.
  ② GrabCut 6번 → 가장 큰 덩이와 그 15% 넘는 덩이만.
  ③ 가는 줄기 되살림: 씨앗 덩이 가운데 잎에 닿고 «밑변까지 이어진» 것(줄기)을 더한다(young 줄기가 GrabCut 에서 빠졌다).
  ④ 속 구멍 메움: 테두리에 안 닿는 바탕 덩이 — 아주 작은 것(<30px)은 늘 메움.
     천공이 없는 잎(opening · young · mid)은 반짝임 · 말린 틈이라 다 메운다(순백 · 400px 밑).
     천공이 나는 잎(axis · mature · HOLES_REAL)은 30px 넘는 구멍을 투명으로 둔다 — 순백이어도(진짜 구멍에 흰 바탕이 비침).
  ⑤ 가장자리: 한 화소 깎아 크림 테를 없애고, 전체의 1% 밑 부스러기는 버린다.
"""
import os, sys
import cv2, numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
NAMES = ['axis', 'opening', 'young', 'mid', 'mature']


HOLES_REAL = {'axis', 'mature'}   # 잎 구멍(천공)은 다 자란 잎에만 난다 — 이 둘은 순백 구멍도 투명으로 둔다


def cut(bgr, real_holes=False):
    s = 512
    img = cv2.resize(bgr, (s, s), interpolation=cv2.INTER_AREA)
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV); h, S, V = [hsv[..., i].astype(int) for i in range(3)]
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32)
    sharp = cv2.GaussianBlur(np.abs(cv2.Laplacian(cv2.GaussianBlur(g, (3, 3), 0), cv2.CV_32F)), (0, 0), 4)
    leafish = ((h >= 25) & (h <= 95) & (S > 90)) | (V < 70)
    seed = cv2.morphologyEx((leafish & (sharp > np.percentile(sharp, 60))).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    mask = np.full((s, s), cv2.GC_PR_BGD, np.uint8); mask[seed > 0] = cv2.GC_PR_FGD
    b = 10; mask[:b, :] = cv2.GC_BGD; mask[:, :b] = cv2.GC_BGD; mask[:, -b:] = cv2.GC_BGD
    bot = mask[-b:, :]; bot[seed[-b:, :] == 0] = cv2.GC_BGD
    cv2.grabCut(img, mask, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
    a = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
    nl, lab, st, _ = cv2.connectedComponentsWithStats(a, 8)
    keep = np.zeros_like(a)
    if nl > 1:
        big = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])
        for i in range(1, nl):
            if st[i, cv2.CC_STAT_AREA] >= 0.15 * st[big, cv2.CC_STAT_AREA]: keep[lab == i] = 255
    sd = cv2.dilate(seed, np.ones((5, 5), np.uint8))
    _, lab2, _, _ = cv2.connectedComponentsWithStats(sd, 8)
    stems = 0
    for t in set(np.unique(lab2[(cv2.dilate(keep, np.ones((5, 5), np.uint8)) > 0) & (sd > 0)])) - {0}:
        comp = lab2 == t
        if comp[-3:, :].any(): keep[comp] = 255; stems += 1
    inv = (keep == 0).astype(np.uint8); nl3, lab3, st3, _ = cv2.connectedComponentsWithStats(inv, 4)
    filled = kept = 0
    for i in range(1, nl3):
        x, y, w, hh, area = st3[i]
        if not (x > 0 and y > 0 and x + w < s and y + hh < s): continue
        m = lab3 == i
        if area < 30 or (not real_holes and np.median(S[m]) < 10) or (not real_holes and area < 400): keep[m] = 255; filled += 1
        else: kept += 1
    # ④-2 천공 잎: GrabCut 이 잎 쪽에 넣은 흰 · 크림 덩이(구멍으로 비친 바탕)를 연다
    opened = 0
    if real_holes:
        wh = ((keep > 0) & (V > 225) & (S < 45)).astype(np.uint8)
        nlw, labw, stw, _ = cv2.connectedComponentsWithStats(wh, 8)
        for i in range(1, nlw):
            if stw[i, cv2.CC_STAT_AREA] < 20: continue
            blob = (labw == i).astype(np.uint8)
            ring = (cv2.dilate(blob, np.ones((3, 3), np.uint8), iterations=2) > 0) & (blob == 0)
            # 구멍 · 틈이다: 둘레가 다 잎이거나(속 구멍) · 둘레 잎이 어둡거나(짙은 잎의 좁은 틈에 낀 크림 줄)
            # 밝은 새순의 흰 결(둘레가 밝음 · 가장자리에 닿음)은 열지 않는다(6판에서 새순이 뜯김)
            rk = ring & (keep > 0)
            if (keep[ring] > 0).mean() >= 0.98 or (rk.any() and np.median(V[rk]) < 170): keep[blob > 0] = 0; opened += 1
    # ⑤ 가장자리 크림 테 — 깎아 먹선이 가장자리가 되게(천공 잎은 틈이 좁아 한 화소 더) · 작은 부스러기(전체의 1% 밑) 버림
    keep = cv2.erode(keep, np.ones((5, 5) if real_holes else (3, 3), np.uint8))
    nl4, lab4, st4, _ = cv2.connectedComponentsWithStats(keep, 8)
    tot = max(1, int((keep > 0).sum())); crumbs = 0
    for i in range(1, nl4):
        if st4[i, cv2.CC_STAT_AREA] < 0.01 * tot: keep[lab4 == i] = 0; crumbs += 1
    return keep, dict(stems=stems, filled=filled, holes_kept=kept, holes_opened=opened, crumbs=crumbs)


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else None
    if not out: print(__doc__); sys.exit(2)
    os.makedirs(out)          # 새 폴더만(있으면 멈춤)
    tiles = []
    for n in NAMES:
        # ⚠ cv2.imread 는 한글 든 절대 경로를 못 읽는다(빛식물) — 바이트로 읽어 푼다
        bgr = cv2.imdecode(np.fromfile(os.path.join(ROOT, 'assets', 'illust', f'ev_leaf_stage_{n}.png'), np.uint8), cv2.IMREAD_COLOR)
        keep, info = cut(bgr, real_holes=n in HOLES_REAL)
        A = cv2.GaussianBlur(cv2.resize(keep, (bgr.shape[1], bgr.shape[0]), interpolation=cv2.INTER_LINEAR), (3, 3), 0)
        rgba = cv2.cvtColor(bgr, cv2.COLOR_BGR2BGRA); rgba[..., 3] = A
        ok, buf = cv2.imencode('.png', rgba)
        with open(os.path.join(out, f'leaf_{n}.png'), 'xb') as fh: fh.write(buf.tobytes())
        al = cv2.resize(A, (256, 256))[..., None] / 255.0; c = cv2.resize(bgr, (256, 256)); dark = np.full((256, 256, 3), (52, 46, 43), np.uint8)
        tiles.append(np.vstack([(c * al + dark * (1 - al)).astype(np.uint8), (dark * (1 - al)).astype(np.uint8)]))
        print(n, info)
    ok, buf = cv2.imencode('.png', np.hstack(tiles))
    with open(os.path.join(out, 'sheet.png'), 'xb') as fh: fh.write(buf.tobytes())


if __name__ == '__main__':
    main()
