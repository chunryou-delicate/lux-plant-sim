# -*- coding: utf-8 -*-
"""잠옷 그림 → 잘 때 그림(pajama_sleep.jpg). 크레딧 0 · 손으로 칠한다.

12-16 총괄(친구 시험판 A1 뒤): «자는데 눈을 뜨고 있다» · «잠옷 차림인데 검은 신발을 신고 침대에 있다».
잠옷은 «침대에 누워 자리를 잡은 동안»에만 입힌다(room_view.js applyHeroOutfit — heroSleeping ? 'pajama' : 낮 옷)
⇒ 잠옷 그림 하나에 «감은 눈 + 양말»을 그리면 코드 없이 잘 때만 그렇게 보인다(옷 여섯 벌 어느 것을 입다 자도 잘 때는 잠옷).

UV 가 Meshy 자동이라 눈·발이 여러 섬에 흩어져 있다 ⇒ 그림 칸(텍셀)마다 3D 자리(바인드 · 모델 m)를 되짚어 3D 에서 칠한다.
  ① 발: 3D 높이 y < FOOT_Y(발목 맨살 0.08~0.12 아래 — 회색 슬리퍼 + 검은 밑창) → 양말색. 원래 명암 비는 조금 남긴다.
  ② 눈: 눈 타원 안(정면 · 앞 겉면만) → 둘레 살색으로 덮고, 아래로 휜 감은 눈꺼풀 선 + 바깥 끝 속눈썹 하나.
  ③ 빈칸: 임자 없는 텍셀(섬 테 · 섬 밖 · hero2_hair 에서 죽은 머리 섬)을 가장 가까운 임자 텍셀 색으로 채운다
     (멀리서 «긁힌 얼굴» — 12-16 총괄) · 단색 머리 점 둘레는 그대로 · 이 그림은 hero2_hair 짝.
  ④ 이마: 앞머리 높이 위 이마를 머리색으로(가닥 틈으로 비치던 «살색 가시»).
쓰기: python tools/char/pajama_sleep_tex.py [--out=<jpg|png>] [--preview=<png>] [--hair-glb=<glb>] [--no-fore]   — 이미 있으면 덮지 않는다.
"""
import os, sys
import numpy as np
from PIL import Image

R = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, R)
from strip_stray_parts import read_glb, acc_array

ROOT = os.path.dirname(os.path.dirname(R))
GLB = os.path.join(ROOT, 'assets', 'v2', 'char', 'hero2.glb')
HAIR_GLB = os.path.join(ROOT, 'assets', 'v2', 'char', 'hero2_hair.glb')   # 이 그림의 짝 — 머리 섬 면은 단색 머리 점만 읽는다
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

# ③ 빈칸 채우기(12-16 총괄 «긁힌 얼굴»): 섬 밖 텍셀(그림의 ~45%)이 머리색 갈색(96,80,80)이라, 멀리서 밉맵이 섞이면
#    얼굴 섬 가장자리마다 검은 점 · 가는 선이 된다 ⇒ 섬 밖 텍셀은 «가장 가까운 섬 텍셀»의 색으로 채운다(보통 굽기의 테 넓히기).
#    단 단색 머리 점(hair_rig uv_fix 가 고른 자리 · hero2_hair 의 머리 · 받침막이 모두 이 한 점을 읽는다)은 섬 밖에 있으니 둘레를 그대로 둔다.
#    — hair_rig 를 다시 돌려도 이 점의 9x9 가 그대로라 같은 점이 다시 골린다(다른 후보만 줄어든다).
KEEP_UV, KEEP_R = (0.95654, 0.00635), 24
SMALL_PX = 1.0
FORE_Y0, FORE_F, FORE_Z = 1.040, 0.008, 0.0   # 이마 머리색: 이 높이부터 · 섞는 폭 · 앞쪽(z>)만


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


def hair_faces(hair_glb, F):
    """머리 섬 면: hero2_hair 에서 UV 가 단색 머리 점 하나로 옮겨진 면 — 게임에서 제 섬 텍셀을 안 읽는다(죽은 텍셀 · 아틀라스의 44%).
    그 텍셀은 «임자 없음»으로 보고 칠하기 · 빈칸 채우기에 쓴다 ⇒ 채운 그림은 hero2_hair 짝(옛 hero2 는 v2_hero 가 옛 그림을 쓴다).
    outfit_fill.py 도 이 함수를 쓴다."""
    js2, bn2 = read_glb(hair_glb)
    pr2 = js2['meshes'][0]['primitives'][0]
    if not np.array_equal(acc_array(js2, bn2, pr2['indices']).reshape(-1, 3), F):
        raise SystemExit('⛔ hero2_hair 와 hero2 의 면 차례가 다르다')
    UV2 = acc_array(js2, bn2, pr2['attributes']['TEXCOORD_0']).astype(np.float64)
    u_, c_ = np.unique(np.round(UV2, 5), axis=0, return_counts=True)
    if np.abs(u_[c_.argmax()] - np.array(KEEP_UV)).max() > 1e-4:
        raise SystemExit('⛔ hero2_hair 의 단색 머리 점 %s 가 KEEP_UV %s 와 다르다 — KEEP_UV 를 고친다' % (u_[c_.argmax()], KEEP_UV))
    return np.abs(UV2[F] - np.array(KEEP_UV)).max(axis=(1, 2)) < 1e-4


def texel_owner(UV, F, hairf, W, H):
    """텍셀 임자 = 텍셀 한가운데를 품은 면(머리 섬 면 빼고). 한가운데를 하나도 못 품는 작은 면 — Meshy 가 섬 밖 칸에 1텍셀²도 안 되게
    구운 면 — 은 제 둘레 SMALL_PX 안 빈 텍셀을 임자로 준다. 첫 판은 이걸 몰라 넘쳐 칠하며 남의 작은 면 582개를 덮었다(12-16 둘째 판).
    임자 없는 텍셀(섬 테 · 빈칸 · 죽은 머리 섬)은 fill_empty 가 가장 가까운 임자 텍셀 색으로 채운다 ⇒ 칠하기는 제 임자 텍셀만.
    돌려줌: (own[H,W] 면 번호 또는 −1, 작은 면 수)"""
    own = -np.ones((H, W), np.int64)
    for fi, f in enumerate(F):
        if hairf[fi]:
            continue
        r = tri_texels(UV[f], W, H)
        if r is not None:
            own[r[1], r[0]] = fi
    cnt = np.bincount(own[own >= 0], minlength=len(F))
    small = np.where((cnt == 0) & ~hairf)[0]
    for fi in small:
        r = tri_texels(UV[F[fi]], W, H, grow_px=SMALL_PX)
        if r is not None:
            k = own[r[1], r[0]] < 0
            own[r[1][k], r[0][k]] = fi
    return own, len(small)


FAR_D, FAR_SIG = 12.0, 6.0   # 섬에서 FAR_D 텍셀까지는 가까운 섬 색 그대로 · FAR_D→2×FAR_D 사이 흐린 채움으로 섞고 · 그 밖은 흐린 채움


def fill_empty(out, own):
    """③ 빈칸 채우기 — 임자 없는 텍셀을 가장 가까운 임자 텍셀 색으로(제자리 바꿈). 단색 머리 점 둘레(KEEP_R)는 그대로.
    먼 빈칸(섬에서 FAR_D 넘게)은 흐린 채움으로 바꾼다 — 가까운 색 채우기는 섬 사이 한가운데에 모서리를 만들어
    JPEG 가 18% 까지 커졌다(12-16 낮 옷 · 가을). 밉맵 ⅛ 단(8텍셀)까지 읽는 자리는 FAR_D(12) 안이라 순수 채움 그대로다.
    돌려줌: (채운 칸 표, 머리 점 둘레 표)"""
    from scipy.ndimage import distance_transform_edt, gaussian_filter
    H, W = own.shape
    empty = own < 0
    dist, (iy, ix) = distance_transform_edt(empty, return_distances=True, return_indices=True)
    yy, xx = np.mgrid[0:H, 0:W]
    keep = (xx - (KEEP_UV[0] * W - 0.5)) ** 2 + (yy - (KEEP_UV[1] * H - 0.5)) ** 2 <= KEEP_R ** 2
    fill = empty & ~keep
    out[fill] = out[iy[fill], ix[fill]]
    blur = np.stack([gaussian_filter(out[..., c], FAR_SIG) for c in range(3)], -1)
    t = (np.clip((dist - FAR_D) / FAR_D, 0, 1) * fill)[..., None]
    out[:] = out * (1 - t) + blur * t
    return fill, empty & keep


def main():
    o = dict(x[2:].split('=', 1) for x in sys.argv[1:] if x.startswith('--') and '=' in x)
    o.update({x[2:]: True for x in sys.argv[1:] if x.startswith('--') and '=' not in x})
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
    hairf = hair_faces(o.get('hair-glb', HAIR_GLB), F)
    print('■ 머리 점으로 옮긴 면 %d(이 면들의 텍셀은 죽은 텍셀)' % hairf.sum())
    own, nsmall = texel_owner(UV, F, hairf, W, H)
    print('■ 임자 텍셀 %.1f%% · 한가운데 못 품은 작은 면 %d(둘레 %.1f텍셀을 줌)' % ((own >= 0).mean() * 100, nsmall, SMALL_PX))

    feet = np.where(P[F][:, :, 1].min(1) < FOOT_Y + FOOT_FEATHER)[0]
    cand = np.where((np.abs(np.abs(C[:, 0]) - 0.125) < EA + 0.03) & (np.abs(C[:, 1] - 0.967) < EB + 0.03) & (C[:, 2] > 0.05))[0]
    painted = np.zeros(len(F), bool); painted[feet] = True; painted[cand] = True

    # ① 발 — 양말
    lum0 = []
    jobs = []
    for fi in feet:
        r = tri_texels(UV[F[fi]], W, H, grow_px=GROW_PX)
        if r is None:
            continue
        gx, gy, b = r
        k = own[gy, gx] == fi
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
    neye = 0
    for fi in cand:
        r = tri_texels(UV[F[fi]], W, H, grow_px=GROW_PX)
        if r is None:
            continue
        gx, gy, b = r
        k = own[gy, gx] == fi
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
            # 타원 끝(rr 1)까지 꽉 덮고 밖으로 옅어진다 — 첫 판은 안쪽(rr 0.87~1)부터 옅어져 옛 윗 속눈썹이 고리로 남았다(12-16 둘째 판)
            cover = np.clip((1.0 + EFEATHER / EA - rr) * (EA / EFEATHER), 0, 1) * front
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

    # ④ 앞머리 뒤 이마 — 머리색. 가닥과 이마 깊이가 거의 같아(z 0.287 · 0.289) 가닥 틈으로 이마가 길게 비쳐 «살색 가시»가 됐다
    #    (12-16 총괄 · 원본에도 있음). 앞머리 끝 높이(FORE_Y0) 위 머리 아닌 면을 단색 머리 점 색으로 · 가닥 끝 아래는 살색 그대로.
    HAIR = img[int(KEEP_UV[1] * H - 0.5), int(KEEP_UV[0] * W - 0.5)]
    fore = np.where(~hairf & (P[F][:, :, 1].max(1) > FORE_Y0) & (C[:, 2] > FORE_Z))[0] if 'no-fore' not in o else np.zeros(0, int)
    nfore = 0
    for fi in fore:
        r = tri_texels(UV[F[fi]], W, H, grow_px=GROW_PX)
        if r is None:
            continue
        gx, gy, b = r
        k = own[gy, gx] == fi
        gx, gy, b = gx[k], gy[k], b[k]
        y = b @ P[F[fi], 1]
        t = np.clip((y - FORE_Y0) / FORE_F, 0, 1)[:, None]
        out[gy, gx] = out[gy, gx] * (1 - t) + HAIR * t
        nfore += int((t > 0).sum())
    painted[fore] = True
    print('■ 이마 면 %d · 머리색 %s 칠한 텍셀 %d' % (len(fore), HAIR.astype(int), nfore))

    # ③ 빈칸 채우기 — 칠한 뒤에(칠한 눈꺼풀 선도 같이 번진다)
    fill, kept = fill_empty(out, own)
    print('■ 빈칸 채움 텍셀 %d(%.1f%%) · 머리 점 둘레 그대로 %d' % (fill.sum(), fill.mean() * 100, kept.sum()))
    # 관문 — 안 칠한 면(눈 · 발 · 이마 · 머리 섬 빼고)의 «임자 텍셀»은 하나도 안 바뀐다(칠하기는 제 임자 텍셀만 · 채우기는 임자 없는 텍셀만).
    #   첫 판 사고(넘쳐 칠하다 남의 작은 면 142 를 통째로 덮음)는 이 관문에 걸린다.
    #   알림: 섬 테를 채우면 테를 같이 읽던 아주 작은 면(임자 텍셀 1~2)은 원본 크기 색이 «제 색»에서 조금 멀어지거나 가까워진다.
    pe = np.append(painted, True)                 # own −1 → 맨 끝 칸(임자 없음 = 걸지 않음)
    moved = ~pe[own] & (np.abs(out - img).max(2) > 0.5)
    sel = ~painted & ~hairf
    o_ = own.ravel(); k_ = o_ >= 0
    n_ = np.bincount(o_[k_], minlength=len(F)).astype(float)
    mine = np.stack([np.bincount(o_[k_], weights=img.reshape(-1, 3)[k_, c], minlength=len(F)) for c in range(3)], 1) / np.maximum(n_, 1)[:, None]
    sel &= n_ > 0
    s_old, fsel = sample_faces(img, UV, F, sel)
    s_new, _ = sample_faces(out, UV, F, sel)
    away = (np.abs(s_new - mine[fsel]) - np.abs(s_old - mine[fsel])).max(1)
    a3 = np.linalg.norm(np.cross(P[F[fsel, 1]] - P[F[fsel, 0]], P[F[fsel, 2]] - P[F[fsel, 0]]), axis=1) / 2 * 1e4
    print('■ 관문 — 안 칠한 면의 임자 텍셀 바뀜 %d(0 이어야) · 알림: 원본 크기 색이 제 색에서 12 넘게 멀어진 면 %d(%.1fcm²) · 6 넘게 가까워진 면 %d' % (
        int(moved.sum()), int((away > 12).sum()), a3[away > 12].sum(), int((away < -6).sum())))
    if moved.any():
        raise SystemExit('⛔ 관문 — 칠하지 않은 면의 임자 텍셀을 덮었다')

    im8 = Image.fromarray(np.clip(out + 0.5, 0, 255).astype(np.uint8))
    if DST.lower().endswith('.png'):
        im8.save(DST)                                          # 견주기용(손실 없음)
    else:
        im8.save(DST, quality=int(o.get('q', 92)), subsampling=int(o.get('sub', 2)))
    print('■ 씀 %s (%d 바이트)' % (DST, os.path.getsize(DST)))
    if o.get('preview'):
        prev = preview(P, F, UV, out)
        prev.save(o['preview']); print('■ 미리보기', o['preview'])


def sample_faces(t, UV, F, sel, n=24):
    """면마다 무게중심 표본 n 점(변 가까이 포함)을 쌍선형(원본 크기)으로 읽은 평균 색 · 고른 면 번호."""
    H, W = t.shape[:2]
    rng = np.random.default_rng(3)
    b = rng.dirichlet((0.6, 0.6, 0.6), n)
    fi = np.where(sel)[0]
    uv = np.einsum('sk,fkc->fsc', b, UV[F[fi]]).reshape(-1, 2) % 1.0
    x = uv[:, 0] * W - 0.5; y = uv[:, 1] * H - 0.5
    x0 = np.floor(x).astype(int); y0 = np.floor(y).astype(int); ax = (x - x0)[:, None]; ay = (y - y0)[:, None]
    g = lambda yy, xx: t[np.clip(yy, 0, H - 1), np.clip(xx, 0, W - 1)]
    c = (g(y0, x0) * (1 - ax) + g(y0, x0 + 1) * ax) * (1 - ay) + (g(y0 + 1, x0) * (1 - ax) + g(y0 + 1, x0 + 1) * ax) * ay
    return c.reshape(len(fi), n, 3).mean(1), fi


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
