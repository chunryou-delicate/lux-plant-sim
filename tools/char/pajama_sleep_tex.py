# -*- coding: utf-8 -*-
"""잠옷 그림 → 잘 때 그림(pajama_sleep.jpg). 크레딧 0 · 손으로 칠한다.

12-16 총괄(친구 시험판 A1 뒤): «자는데 눈을 뜨고 있다» · «잠옷 차림인데 검은 신발을 신고 침대에 있다».
잠옷은 «침대에 누워 자리를 잡은 동안»에만 입힌다(room_view.js applyHeroOutfit — heroSleeping ? 'pajama' : 낮 옷)
⇒ 잠옷 그림 하나에 «감은 눈 + 양말»을 그리면 코드 없이 잘 때만 그렇게 보인다(옷 여섯 벌 어느 것을 입다 자도 잘 때는 잠옷).

UV 가 Meshy 자동이라 눈·발이 여러 섬에 흩어져 있다 ⇒ 그림 칸(텍셀)마다 3D 자리(바인드 · 모델 m)를 되짚어 3D 에서 칠한다.
  ① 발: 3D 높이 y < FOOT_Y(발목 맨살 0.08~0.12 아래 — 회색 슬리퍼 + 검은 밑창) → 양말색. 원래 명암 비는 조금 남긴다.
  ② 눈: 눈 타원 안(정면 · 앞 겉면만) → 둘레 살색으로 덮고, 아래로 휜 감은 눈꺼풀 선 + 바깥 끝 속눈썹 하나.
쓰기: python tools/char/pajama_sleep_tex.py [--out=<jpg>] [--preview=<png>]   — 이미 있으면 덮지 않는다.
"""
import os, sys
import numpy as np
from PIL import Image

R = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, R)
from strip_stray_parts import read_glb, acc_array

ROOT = os.path.dirname(os.path.dirname(R))
GLB = os.path.join(ROOT, 'assets', 'v2', 'char', 'hero2.glb')
SRC = os.path.join(ROOT, 'assets', 'v2', 'char', 'outfit', 'pajama.jpg')
DST_DEFAULT = os.path.join(ROOT, 'assets', 'v2', 'char', 'outfit', 'pajama_sleep.jpg')

FOOT_Y, FOOT_FEATHER = 0.083, 0.006       # 이 아래가 발(슬리퍼) · 위로 이만큼 섞는다
SOCK = np.array([238.0, 232.0, 226.0])     # 크림빛 양말
SOLE = np.array([214.0, 206.0, 200.0])     # 양말 바닥(조금 어둡게)
SOLE_Y = 0.018

EYES = [(-0.125, 0.967), (0.125, 0.967)]   # 눈 중심(x, y) — 정면 정사영에서 읽음(front_ortho · 12-16)
EA, EB = 0.074, 0.060                       # 눈 덮개 타원 반지름(x, y)
EFEATHER = 0.010                            # 덮개 가장자리 섞임
LID_Y, LID_SAG, LID_HW, LID_T = 0.958, 0.011, 0.060, 0.0042   # 감은 눈꺼풀 선: 끝 높이 · 가운데 처짐 · 반폭 · 굵기
LASH = np.array([62.0, 36.0, 34.0])


GROW_PX = 2.5                               # 섬 가장자리 너머 이만큼(텍셀) 더 칠한다 — 밉맵·선형 걸러짐이 섬 밖 텍셀을 섞는다


def tri_texels(uv_tri, W, H, grow=0.0, grow_px=0.0):
    """UV 삼각형 하나가 덮는 텍셀 (x, y, 무게중심 b0 b1 b2).
    grow_px>0 이면 변에서 그 텍셀 거리까지 넘어 칠한다(무게중심은 밖으로 늘인 값 — 3D 자리도 늘여 짚는다)."""
    xs = uv_tri[:, 0] * W - 0.5; ys = uv_tri[:, 1] * H - 0.5
    pad = 1 + int(np.ceil(grow_px))
    mx, Mx = int(max(0, np.floor(xs.min() - pad))), int(min(W - 1, np.ceil(xs.max() + pad)))
    my, My = int(max(0, np.floor(ys.min() - pad))), int(min(H - 1, np.ceil(ys.max() + pad)))
    if mx > Mx or my > My:
        return None
    d = (ys[1] - ys[2]) * (xs[0] - xs[2]) + (xs[2] - xs[1]) * (ys[0] - ys[2])
    if abs(d) < 1e-12:
        return None
    gx, gy = np.meshgrid(np.arange(mx, Mx + 1), np.arange(my, My + 1))
    a0 = ((ys[1] - ys[2]) * (gx - xs[2]) + (xs[2] - xs[1]) * (gy - ys[2])) / d
    a1 = ((ys[2] - ys[0]) * (gx - xs[2]) + (xs[0] - xs[2]) * (gy - ys[2])) / d
    a2 = 1 - a0 - a1
    if grow_px > 0:
        # 변 i 까지의 거리(텍셀) = a_i × 2넓이 / 변 길이 — 맞은편 변
        A2 = abs(d)
        L = [np.hypot(xs[1] - xs[2], ys[1] - ys[2]), np.hypot(xs[2] - xs[0], ys[2] - ys[0]), np.hypot(xs[0] - xs[1], ys[0] - ys[1])]
        m = (a0 * A2 / max(L[0], 1e-9) >= -grow_px) & (a1 * A2 / max(L[1], 1e-9) >= -grow_px) & (a2 * A2 / max(L[2], 1e-9) >= -grow_px)
    else:
        m = (a0 >= -grow) & (a1 >= -grow) & (a2 >= -grow)
    if not m.any():
        return None
    return gx[m], gy[m], np.stack([a0[m], a1[m], a2[m]], 1)


def main():
    o = dict(x[2:].split('=', 1) for x in sys.argv[1:] if x.startswith('--') and '=' in x)
    DST = o.get('out', DST_DEFAULT)
    if os.path.exists(DST):
        raise SystemExit('⛔ 이미 있다(덮지 않는다): ' + DST)
    js, bn = read_glb(GLB)
    pr = js['meshes'][0]['primitives'][0]; A = pr['attributes']
    P = acc_array(js, bn, A['POSITION']).astype(np.float64)
    UV = acc_array(js, bn, A['TEXCOORD_0']).astype(np.float64)
    F = acc_array(js, bn, pr['indices']).reshape(-1, 3).astype(np.int64)
    N = acc_array(js, bn, A['NORMAL']).astype(np.float64)
    img = np.asarray(Image.open(SRC).convert('RGB'), np.float64)
    H, W = img.shape[:2]
    out = img.copy()
    C = P[F].mean(1)
    # 텍셀 임자(여유 0으로 덮는 면) — 넘쳐 칠하기는 «빈 틈» 텍셀이나 칠할 면들 자신의 텍셀에만
    own = -np.ones((H, W), np.int64)
    for fi, f in enumerate(F):
        r = tri_texels(UV[f], W, H)
        if r is not None:
            own[r[1], r[0]] = fi

    # ① 발 — 양말
    feet = np.where(P[F][:, :, 1].min(1) < FOOT_Y + FOOT_FEATHER)[0]
    okf = np.zeros(len(F) + 1, bool); okf[feet] = True; okf[-1] = True      # own −1 → 맨 끝 칸
    lum0 = []
    jobs = []
    for fi in feet:
        r = tri_texels(UV[F[fi]], W, H, grow_px=GROW_PX)
        if r is None:
            continue
        gx, gy, b = r
        k = okf[own[gy, gx]]
        gx, gy, b = gx[k], gy[k], b[k]
        y = b @ P[F[fi], 1]
        jobs.append((gx, gy, y)); lum0.append(img[gy, gx].mean(1)[y < FOOT_Y])
    ref = float(np.median(np.concatenate(lum0)))
    nfoot = 0
    for gx, gy, y in jobs:
        t = np.clip((FOOT_Y + FOOT_FEATHER - y) / FOOT_FEATHER, 0, 1)[:, None]    # 1 = 발 · 0 = 발목 위
        base = np.where((y < SOLE_Y)[:, None], SOLE, SOCK)
        ratio = np.clip(img[gy, gx].mean(1) / ref, 0.86, 1.06)[:, None]
        sock = np.clip(base * ratio, 0, 255)
        out[gy, gx] = out[gy, gx] * (1 - t) + sock * t
        nfoot += int((t > 0).sum())
    print('■ 발 면 %d · 칠한 텍셀 %d · 슬리퍼 밝기 기준 %.0f' % (len(feet), nfoot, ref))

    # ② 눈 — 살색 덮개 + 감은 눈꺼풀
    # 앞머리 끝(y≈1.031)은 덮개 타원 윗단(1.027) 위라 안 칠해진다. 속눈썹은 머리카락 색이지만 덮어야 하니 후보에 남긴다(ps5).
    nf = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])
    FN = nf / np.maximum(np.linalg.norm(nf, axis=1, keepdims=True), 1e-12)
    skin_s = []
    for ex, ey in EYES:
        # 둘레 살색: 눈 위(앞머리 아래) · 두 눈 사이 띠 — 정면 면에서 표본
        m = (np.abs(C[:, 0] - ex) < 0.05) & (C[:, 1] > ey + EB + 0.004) & (C[:, 1] < ey + EB + 0.02) & (N[F].mean(1)[:, 2] > 0.3)
        m |= (np.abs(C[:, 0] - np.sign(ex) * 0.035) < 0.015) & (np.abs(C[:, 1] - ey) < 0.03) & (N[F].mean(1)[:, 2] > 0.3)
        for fi in np.where(m)[0]:
            r = tri_texels(UV[F[fi]], W, H)
            if r is not None:
                skin_s.append(img[r[1], r[0]])
    skin_s = np.concatenate(skin_s)
    lum = skin_s.mean(1)
    skin_s = skin_s[(lum > np.percentile(lum, 30)) & (skin_s[:, 0] > skin_s[:, 2] + 15)]
    SKIN = np.median(skin_s, 0)
    print('■ 둘레 살색 %s (표본 %d)' % (np.round(SKIN).astype(int), len(skin_s)))
    cand = np.where((np.abs(np.abs(C[:, 0]) - 0.125) < EA + 0.03) & (np.abs(C[:, 1] - 0.967) < EB + 0.03) & (C[:, 2] > 0.05))[0]
    neye = 0
    oke = np.zeros(len(F) + 1, bool); oke[cand] = True; oke[-1] = True
    for fi in cand:
        r = tri_texels(UV[F[fi]], W, H, grow_px=GROW_PX)
        if r is None:
            continue
        gx, gy, b = r
        k = oke[own[gy, gx]]
        gx, gy, b = gx[k], gy[k], b[k]
        if not len(gx):
            continue
        p = b @ P[F[fi]]
        # «앞 겉면» 검사는 안 쓴다 — 2mm 칸 최댓값이 움푹한 눈(z 0.20)과 도톰한 눈꺼풀 테(z 0.25↑)를 섞어 눈 면 절반을 «뒤»로 걸렀다(ps4~6).
        # 후보가 이미 얼굴 앞(z>0.05 · 눈 상자)이라 뒤통수는 안 들어온다. 뒤를 보는 면(머리 속)만 거른다 — 칠해도 안 보이지만.
        front = np.full(len(p), FN[fi, 2] > -0.2)
        for ex, ey in EYES:
            dx = (p[:, 0] - ex) / EA; dy = (p[:, 1] - ey) / EB
            rr = np.sqrt(dx * dx + dy * dy)
            cover = np.clip((1.0 - rr) * (EA / EFEATHER), 0, 1) * front
            if not cover.any():
                continue
            # 눈꺼풀 선 — 바깥 끝(x 부호 쪽)이 조금 더 길게 · 아래로 휜 호
            u = (p[:, 0] - ex) / LID_HW
            ycur = LID_Y - LID_SAG * (1 - np.clip(u, -1, 1) ** 2)
            dist = np.abs(p[:, 1] - ycur)
            inx = np.clip((1.0 - np.abs(u)) * 8, 0, 1)
            line = np.clip((LID_T - dist) / (LID_T * 0.8), 0, 1) * inx
            # 바깥 끝 속눈썹 하나: 끝에서 바깥 아래로 짧게
            s = np.sign(ex)
            qx = (p[:, 0] - (ex + s * LID_HW * 0.98)) * s; qy = p[:, 1] - LID_Y
            along = qx * 0.8 - qy * 0.6; across = np.abs(qx * 0.6 + qy * 0.8)
            lash = np.clip((LID_T * 0.8 - across) / (LID_T * 0.4), 0, 1) * ((along > 0) & (along < 0.016))
            line = np.maximum(line, lash) * front
            col = out[gy, gx] * (1 - cover[:, None]) + SKIN * cover[:, None]
            col = col * (1 - line[:, None]) + LASH * line[:, None]
            out[gy, gx] = col
            neye += int((cover > 0).sum())
    print('■ 눈 후보 면 %d · 덮은 텍셀 %d' % (len(cand), neye))

    Image.fromarray(np.clip(out + 0.5, 0, 255).astype(np.uint8)).save(DST, quality=92)
    print('■ 씀 %s (%d 바이트)' % (DST, os.path.getsize(DST)))
    if o.get('preview'):
        prev = preview(P, F, UV, out)
        prev.save(o['preview']); print('■ 미리보기', o['preview'])


def preview(P, F, UV, tex):
    """정면 얼굴 · 발 정사영 두 칸."""
    H, W = tex.shape[:2]
    cells = []
    for (x0, x1, y0, y1, S, ax) in ((-0.25, 0.25, 0.85, 1.20, 1200, 2), (-0.25, 0.25, -0.01, 0.20, 1200, 2)):
        w, h = int((x1 - x0) * S), int((y1 - y0) * S)
        X = (P[:, 0] - x0) * S; Y = (y1 - P[:, 1]) * S; Z = P[:, ax]
        zb = np.full((h, w), -1e9); img = np.full((h, w, 3), 200.0)
        for f in F:
            xs, ys = X[f], Y[f]
            if xs.max() < 0 or ys.max() < 0 or xs.min() >= w or ys.min() >= h:
                continue
            mx, Mx = int(max(0, np.floor(xs.min()))), int(min(w - 1, np.ceil(xs.max())))
            my, My = int(max(0, np.floor(ys.min()))), int(min(h - 1, np.ceil(ys.max())))
            d = (ys[1] - ys[2]) * (xs[0] - xs[2]) + (xs[2] - xs[1]) * (ys[0] - ys[2])
            if abs(d) < 1e-12:
                continue
            gx, gy = np.meshgrid(np.arange(mx, Mx + 1) + 0.5, np.arange(my, My + 1) + 0.5)
            a0 = ((ys[1] - ys[2]) * (gx - xs[2]) + (xs[2] - xs[1]) * (gy - ys[2])) / d
            a1 = ((ys[2] - ys[0]) * (gx - xs[2]) + (xs[0] - xs[2]) * (gy - ys[2])) / d
            a2 = 1 - a0 - a1
            m = (a0 >= -1e-3) & (a1 >= -1e-3) & (a2 >= -1e-3)
            if not m.any():
                continue
            z = a0 * Z[f[0]] + a1 * Z[f[1]] + a2 * Z[f[2]]
            sub = zb[my:My + 1, mx:Mx + 1]; m &= z > sub
            if not m.any():
                continue
            sub[m] = z[m]
            u = (a0 * UV[f[0], 0] + a1 * UV[f[1], 0] + a2 * UV[f[2], 0])[m]
            v = (a0 * UV[f[0], 1] + a1 * UV[f[1], 1] + a2 * UV[f[2], 1])[m]
            img[my:My + 1, mx:Mx + 1][m] = tex[np.clip((v % 1) * H, 0, H - 1).astype(int), np.clip((u % 1) * W, 0, W - 1).astype(int)]
        cells.append(Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)))
    o = Image.new('RGB', (sum(c.width for c in cells) + 8, max(c.height for c in cells)), (0, 0, 0))
    x = 0
    for c in cells:
        o.paste(c, (x, 0)); x += c.width + 8
    return o


if __name__ == '__main__':
    main()
